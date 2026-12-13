// js/core/registration.js
// Cadastro, login por código e sincronização do progresso com a planilha Google. Sem DOM.
//
// Envio: POST "text/plain" (sem pré-verificação CORS). O Google Apps Script responde
// com Access-Control-Allow-Origin: *, então conseguimos ler o JSON de resposta.
//
// Conta: no primeiro cadastro (ou no primeiro login por código) o servidor devolve uma
// "chave" privada, guardada só neste navegador. Ela autoriza salvar o progresso e
// editar o cadastro. Em outro aparelho, a pessoa recebe um código por e-mail e ganha
// a mesma chave de volta.

import { storage, KEYS } from "./storage.js";
import { config } from "../../data/config.js";

const cfg = config.registration;
const SYNC_DELAY = 4000;
let profile = null;
let syncTimer = null;
let pendingState = null;

const newId = () =>
  globalThis.crypto?.randomUUID?.() ?? `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export async function initRegistration() {
  profile = await storage.load(KEYS.profile);
  flushOutbox();
  globalThis.addEventListener?.("pagehide", () => flushSync({ keepalive: true }));
  return profile;
}

export const getProfile = () => profile;
export const isRegistered = () => !cfg.required || Boolean(profile?.email);
export const firstName = () => (profile?.nome || "").trim().split(/\s+/)[0] || "";
/** Login por código só existe quando há uma planilha conectada. */
export const loginAvailable = () => Boolean(cfg.endpoint);
/** O progresso desta pessoa está sendo salvo na planilha? */
export const hasCloudSync = () => Boolean(profile?.chave);
export const normalizeEmail = (e) => String(e || "").trim().toLowerCase();
export const isValidEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizeEmail(e));

/** Valida os campos obrigatórios. Retorna { campo: mensagem } (vazio = ok). */
export function validate(data) {
  const errors = {};
  if (!data.nome || data.nome.trim().length < 3) errors.nome = "Informe seu nome completo.";
  if (!isValidEmail(data.email)) errors.email = "Informe um e-mail válido.";
  for (const f of ["formacao", "area", "ocupacao"]) if (!data[f]) errors[f] = "Escolha uma opção.";
  if (!data.consentimento) errors.consentimento = "É preciso concordar para continuar.";
  return errors;
}

/**
 * Primeiro cadastro (ou edição, com `update`).
 * Retorna { ok: true, profile } ou { ok: false, erro } — erro "ja_cadastrado" quando o
 * e-mail já existe (a interface deve oferecer o login por código).
 */
export async function register(data, { update = false } = {}) {
  const now = new Date().toISOString();
  const next = {
    ...data,
    nome: data.nome.trim(),
    email: update && profile?.chave ? profile.email : normalizeEmail(data.email),
    id: profile?.id || newId(),
    chave: profile?.chave,
    criadoEm: profile?.criadoEm || now,
    atualizadoEm: now
  };

  if (!cfg.endpoint) return saveProfile(next);

  if (update) {
    // Sem chave o servidor recusaria a edição: fica só neste navegador até confirmar o e-mail.
    if (next.chave) {
      const r = await api("atualizacao_cadastro", strip(next));
      if (r.erro === "nao_autorizado") delete next.chave;
    }
    return saveProfile(next);
  }

  const r = await api("cadastro", strip(next));
  if (r.ok) return saveProfile({ ...next, chave: r.chave });
  if (r.erro === "rede") {
    // Sem conexão: entra mesmo assim e reenviamos o cadastro depois.
    await enqueue({ type: "cadastro", ...strip(next) });
    return saveProfile(next);
  }
  return r; // ja_cadastrado, email_invalido, interno
}

/** Pede um código de acesso por e-mail. Retorna { ok } ou { ok:false, erro, segundos? }. */
export async function requestCode(email) {
  const r = await api("solicitar_codigo", { email: normalizeEmail(email) });
  // Script antigo (sem login) responde só { ok: true }: trata como indisponível.
  return r.ok && !r.validadeMin ? { ok: false, erro: "interno" } : r;
}

/**
 * Confere o código. Se der certo, a pessoa fica conectada neste navegador.
 * Retorna { ok: true, profile, progresso } ou { ok: false, erro, restantes? }.
 */
export async function verifyCode(email, codigo) {
  const r = await api("verificar_codigo", { email: normalizeEmail(email), codigo: String(codigo).replace(/\D/g, "") });
  if (!r.ok) return r;
  if (!r.chave || !r.perfil) return { ok: false, erro: "interno" };
  const now = new Date().toISOString();
  const saved = await saveProfile({
    ...r.perfil,
    id: r.perfil?.id || profile?.id || newId(),
    email: normalizeEmail(email),
    chave: r.chave,
    criadoEm: profile?.criadoEm || now,
    atualizadoEm: now
  });
  return { ...saved, progresso: r.progresso || null };
}

/** Remove o cadastro deste navegador (não apaga o que já está na planilha). */
export async function forgetProfile() {
  clearTimeout(syncTimer);
  pendingState = null;
  profile = null;
  await storage.clear(KEYS.profile);
  await storage.clear(KEYS.outbox);
}

// ---------------------------------------------------------------- Progresso na nuvem

/** Agenda o envio do progresso (vários cliques viram um envio só). */
export function scheduleSync(state) {
  if (!profile?.chave || !cfg.endpoint) return;
  pendingState = state;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => flushSync(), SYNC_DELAY);
}

/** Envia agora o progresso pendente (usado ao sair e ao fechar a página). */
export async function flushSync({ keepalive = false, state } = {}) {
  clearTimeout(syncTimer);
  const data = state || pendingState;
  pendingState = null;
  if (!data || !profile?.chave || !cfg.endpoint) return { ok: true };
  const r = await api("salvar_progresso", { email: profile.email, chave: profile.chave, progresso: data }, { keepalive });
  if (r.erro === "nao_autorizado") {
    // A chave deixou de valer (ex.: conta apagada na planilha): pede para confirmar o e-mail de novo.
    const { chave, ...rest } = profile;
    await saveProfile(rest);
  }
  return r;
}

// ---------------------------------------------------------------- Marcos

/** Registra um marco de progresso (módulo concluído, perfil final...). */
export function track(evento, detalhe = "", pontos = "") {
  if (!cfg.trackProgress || !profile) return;
  send({ type: "progresso", id: profile.id, nome: profile.nome, email: profile.email, evento, detalhe, pontos });
}

// ---------------------------------------------------------------- Transporte

async function saveProfile(next) {
  profile = next;
  if (!profile.chave) delete profile.chave;
  await storage.save(profile, KEYS.profile);
  return { ok: true, profile };
}

/** Remove campos que só interessam a este navegador. */
function strip(p) {
  const { criadoEm, atualizadoEm, ...rest } = p;
  return rest;
}

/** Chamada à planilha. Nunca lança: falha de conexão vira { ok:false, erro:"rede" }. */
async function api(type, payload, { keepalive = false } = {}) {
  if (!cfg.endpoint) return { ok: false, erro: "sem_endpoint" };
  try {
    const res = await post({ ...payload, type, enviadoEm: new Date().toISOString() }, keepalive);
    if (!res.ok) return { ok: false, erro: "rede" };
    return await res.json();
  } catch {
    return { ok: false, erro: "rede" };
  }
}

async function send(payload) {
  const item = { ...payload, enviadoEm: new Date().toISOString() };
  if (!cfg.endpoint) {
    console.info("[cadastro] Sem endpoint configurado em data/config.js — evento mantido só no navegador:", item.type);
    return false;
  }
  try {
    await post(item, true);
    return true;
  } catch {
    await enqueue(item);
    return false;
  }
}

function post(item, keepalive = false) {
  return fetch(cfg.endpoint, {
    method: "POST",
    keepalive,
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(item)
  });
}

async function enqueue(item) {
  const box = (await storage.load(KEYS.outbox)) || [];
  box.push(item);
  await storage.save(box.slice(-50), KEYS.outbox);
}

async function flushOutbox() {
  if (!cfg.endpoint) return;
  const box = (await storage.load(KEYS.outbox)) || [];
  if (!box.length) return;
  const failed = [];
  for (const item of box) {
    try {
      const res = await post(item);
      const r = await res.json().catch(() => ({}));
      // Cadastro pendente que deu certo: guarda a chave recebida.
      if (item.type === "cadastro" && r.ok && r.chave && profile && normalizeEmail(profile.email) === normalizeEmail(item.email)) {
        await saveProfile({ ...profile, chave: r.chave });
      }
    } catch {
      failed.push(item);
    }
  }
  await storage.save(failed, KEYS.outbox);
}
