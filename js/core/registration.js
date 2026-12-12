// js/core/registration.js
// Cadastro do usuário e envio de eventos para a planilha Google. Sem DOM.
//
// Envio: POST "text/plain" com mode "no-cors" (o Google Apps Script não responde
// a pré-verificações CORS). A resposta é opaca, então só detectamos falhas de rede;
// nesse caso o evento fica numa fila local e é reenviado na próxima visita.

import { storage, KEYS } from "./storage.js";
import { config } from "../../data/config.js";

const cfg = config.registration;
let profile = null;

const newId = () =>
  globalThis.crypto?.randomUUID?.() ?? `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export async function initRegistration() {
  profile = await storage.load(KEYS.profile);
  flushOutbox();
  return profile;
}

export const getProfile = () => profile;
export const isRegistered = () => !cfg.required || Boolean(profile?.email);
export const firstName = () => (profile?.nome || "").trim().split(/\s+/)[0] || "";

/** Valida os campos obrigatórios. Retorna { campo: mensagem } (vazio = ok). */
export function validate(data) {
  const errors = {};
  if (!data.nome || data.nome.trim().length < 3) errors.nome = "Informe seu nome completo.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email || "")) errors.email = "Informe um e-mail válido.";
  for (const f of ["formacao", "area", "ocupacao"]) if (!data[f]) errors[f] = "Escolha uma opção.";
  if (!data.consentimento) errors.consentimento = "É preciso concordar para continuar.";
  return errors;
}

/** Salva o cadastro no navegador e envia para a planilha. */
export async function register(data, { update = false } = {}) {
  const now = new Date().toISOString();
  profile = {
    ...data,
    nome: data.nome.trim(),
    email: data.email.trim().toLowerCase(),
    id: profile?.id || newId(),
    criadoEm: profile?.criadoEm || now,
    atualizadoEm: now
  };
  await storage.save(profile, KEYS.profile);
  await send({ type: update ? "atualizacao_cadastro" : "cadastro", ...profile });
  return profile;
}

/** Remove o cadastro deste navegador (não apaga o que já está na planilha). */
export async function forgetProfile() {
  profile = null;
  await storage.clear(KEYS.profile);
}

/** Registra um marco de progresso (módulo concluído, perfil final...). */
export function track(evento, detalhe = "", pontos = "") {
  if (!cfg.trackProgress || !profile) return;
  send({
    type: "progresso",
    id: profile.id,
    nome: profile.nome,
    email: profile.email,
    evento,
    detalhe,
    pontos
  });
}

async function send(payload) {
  const item = { ...payload, enviadoEm: new Date().toISOString() };
  if (!cfg.endpoint) {
    console.info("[cadastro] Sem endpoint configurado em data/config.js — evento mantido só no navegador:", item.type);
    return false;
  }
  try {
    await post(item);
    return true;
  } catch {
    await enqueue(item);
    return false;
  }
}

function post(item) {
  return fetch(cfg.endpoint, {
    method: "POST",
    mode: "no-cors",
    keepalive: true,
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
      await post(item);
    } catch {
      failed.push(item);
    }
  }
  await storage.save(failed, KEYS.outbox);
}
