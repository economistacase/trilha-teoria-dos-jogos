// js/pages/register.js — Tela de cadastro/login (obrigatória antes da trilha) e formulários reutilizáveis.

import { h, put } from "../ui/dom.js";
import { config, registrationOptions as OPT } from "../../data/config.js";
import { store } from "../core/store.js";
import {
  validate, register, getProfile, requestCode, verifyCode, loginAvailable, isValidEmail, normalizeEmail
} from "../core/registration.js";

const CONTACT = config.registration.contactEmail;
const RESEND_SECONDS = 60;

const LOGIN_ERRORS = {
  email_invalido: "Informe um e-mail válido.",
  nao_cadastrado: "Não encontramos cadastro com este e-mail. Confira a digitação ou faça o primeiro acesso.",
  aguarde: "Acabamos de enviar um código. Aguarde um minuto para pedir outro.",
  muitos_pedidos: "Muitos pedidos de código para este e-mail. Tente novamente em uma hora.",
  limite_diario: "O envio de códigos atingiu o limite de hoje. Tente novamente amanhã.",
  codigo_expirado: "Este código expirou. Peça um novo.",
  codigo_invalido: "Código incorreto.",
  muitas_tentativas: "Muitas tentativas erradas. Peça um novo código.",
  rede: "Sem conexão com o servidor. Verifique sua internet e tente de novo.",
  interno: "O servidor teve um problema. Tente de novo em instantes."
};
const loginError = (r) =>
  (LOGIN_ERRORS[r.erro] || LOGIN_ERRORS.interno) +
  (r.erro === "codigo_invalido" && r.restantes ? ` Restam ${r.restantes} tentativa${r.restantes > 1 ? "s" : ""}.` : "");

function field(label, control, { hint, optional, name } = {}) {
  return h(
    "div",
    { class: "field", "data-field": name },
    h("label", { for: `f-${name}` }, label, optional && h("span", { class: "field-opt" }, " (opcional)")),
    control,
    hint && h("small", { class: "field-hint" }, hint),
    h("small", { class: "field-error", id: `e-${name}`, "aria-live": "polite" })
  );
}

const input = (name, type, attrs = {}) =>
  h("input", { id: `f-${name}`, name, type, "aria-describedby": `e-${name}`, ...attrs });

function select(name, options, { required = true, placeholder = "Selecione…" } = {}) {
  return h(
    "select",
    { id: `f-${name}`, name, required, "aria-describedby": `e-${name}` },
    h("option", { value: "" }, placeholder),
    options.map((o) => h("option", { value: o }, o))
  );
}

/**
 * Formulário de cadastro. `onSaved(profile)` é chamado após salvar.
 * `onExisting(email)` é chamado se o e-mail já tiver cadastro (para oferecer o login).
 */
export function createRegistrationForm({ onSaved, onExisting, update = false } = {}) {
  const initial = getProfile() || {};
  const lockEmail = update && Boolean(initial.chave);
  const submit = h("button", { type: "submit", class: "btn btn--primary btn--lg" }, update ? "Salvar alterações" : "Começar a trilha →");
  const status = h("p", { class: "form-status", role: "status" });

  const form = h(
    "form",
    { class: "reg-form", novalidate: true },
    h("div", { class: "form-grid" },
      field("Nome completo", input("nome", "text", { autocomplete: "name", required: true, maxlength: 120 }), { name: "nome" }),
      field("E-mail", input("email", "email", { autocomplete: "email", required: true, maxlength: 160, inputmode: "email", readonly: lockEmail }),
        { name: "email", hint: lockEmail ? "O e-mail identifica sua conta. Para trocá-lo, fale com o autor." : null }),
      field("Formação (escolaridade)", select("formacao", OPT.formacao), { name: "formacao" }),
      field("Área de formação ou atuação", select("area", OPT.area), { name: "area" }),
      field("Ocupação", select("ocupacao", OPT.ocupacao), { name: "ocupacao" }),
      field("Instituição ou empresa", input("instituicao", "text", { autocomplete: "organization", maxlength: 120 }), { name: "instituicao", optional: true }),
      field("Cidade / UF", input("cidade", "text", { maxlength: 80, placeholder: "Ex.: Recife / PE" }), { name: "cidade", optional: true }),
      field("Como conheceu a trilha?", select("origem", OPT.origem, { required: false }), { name: "origem", optional: true })
    ),
    h("label", { class: "check" },
      h("input", { type: "checkbox", name: "novidades" }),
      h("span", null, "Quero receber novidades e novos conteúdos por e-mail.")
    ),
    h("div", { class: "field", "data-field": "consentimento" },
      h("label", { class: "check" },
        h("input", { type: "checkbox", name: "consentimento", required: true, "aria-describedby": "e-consentimento" }),
        h("span", null, "Li e concordo com o ", h("strong", null, "aviso de privacidade"), " abaixo.")
      ),
      h("small", { class: "field-error", id: "e-consentimento", "aria-live": "polite" })
    ),
    h("details", { class: "privacy" },
      h("summary", null, "Aviso de privacidade (LGPD)"),
      h("p", null, "Os dados informados são usados apenas para o autor conhecer o público da trilha e acompanhar o progresso de forma agregada (módulos concluídos e perfil do Desafio Final). Eles não são vendidos nem compartilhados com terceiros."),
      h("p", null, "Os dados ficam armazenados numa planilha privada do autor e uma cópia fica salva neste navegador. Seu progresso (etapas, pontos e medalhas) também é guardado nessa planilha, para você continuar em outro aparelho. Você pode pedir a correção ou exclusão dos seus dados a qualquer momento", CONTACT ? [" pelo e-mail ", h("a", { href: `mailto:${CONTACT}` }, CONTACT), "."] : " entrando em contato com o autor."),
      h("p", null, "Base legal: consentimento (art. 7º, I, da Lei 13.709/2018)."),
      h("p", null, h("a", { href: "#/privacidade", target: "_blank", rel: "noopener" }, "Ler a Política de Privacidade completa ↗"))
    ),
    h("div", { class: "form-actions" }, submit, status)
  );

  // Preenche com os dados existentes (edição).
  for (const [k, v] of Object.entries(initial)) {
    const el = form.elements.namedItem(k);
    if (!el || el instanceof RadioNodeList) continue;
    if (el.type === "checkbox") el.checked = Boolean(v);
    else el.value = v ?? "";
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const data = {
      nome: (fd.get("nome") || "").toString(),
      email: (fd.get("email") || "").toString(),
      formacao: fd.get("formacao") || "",
      area: fd.get("area") || "",
      ocupacao: fd.get("ocupacao") || "",
      instituicao: (fd.get("instituicao") || "").toString().trim(),
      cidade: (fd.get("cidade") || "").toString().trim(),
      origem: fd.get("origem") || "",
      novidades: fd.get("novidades") === "on",
      consentimento: fd.get("consentimento") === "on"
    };
    const errors = validate(data);
    form.querySelectorAll("[data-field]").forEach((f) => {
      const name = f.dataset.field;
      f.classList.toggle("has-error", Boolean(errors[name]));
      const msg = f.querySelector(".field-error");
      if (msg) msg.textContent = errors[name] || "";
    });
    if (Object.keys(errors).length) {
      form.querySelector(".has-error input, .has-error select")?.focus();
      status.textContent = "Confira os campos destacados.";
      return;
    }
    submit.disabled = true;
    status.textContent = "Salvando…";
    const r = await register(data, { update });
    submit.disabled = false;
    if (r.ok) {
      status.textContent = "";
      store.setOwner(r.profile.email);
      onSaved?.(r.profile);
    } else if (r.erro === "ja_cadastrado") {
      status.textContent = "";
      onExisting?.(normalizeEmail(data.email));
    } else {
      status.textContent = r.erro === "email_invalido" ? "Confira o e-mail informado." : LOGIN_ERRORS[r.erro] || LOGIN_ERRORS.interno;
    }
  });

  return form;
}

/**
 * Login por e-mail + código de 6 dígitos.
 * `onDone(profile)` é chamado depois de entrar e juntar o progresso salvo na conta.
 */
export function createLoginForm({ email = "", notice = "", onDone } = {}) {
  const wrap = h("div", { class: "login" });
  let currentEmail = normalizeEmail(email);
  let timer = null;

  const status = (text, kind = "") => h("p", { class: `form-status ${kind ? `is-${kind}` : ""}`, role: "status" }, text);

  function stepEmail(message = notice, kind = "info") {
    clearInterval(timer);
    const emailInput = h("input", {
      id: "l-email", name: "email", type: "email", required: true, autocomplete: "email",
      inputmode: "email", maxlength: 160, value: currentEmail
    });
    const send = h("button", { type: "submit", class: "btn btn--primary btn--lg" }, "Enviar código");
    const st = status(message, message ? kind : "");
    const form = h("form", { class: "reg-form login-form", novalidate: true },
      h("p", { class: "muted" }, "Digite o e-mail do seu cadastro. Vamos enviar um código de 6 dígitos para você entrar — sem senha."),
      h("div", { class: "field" }, h("label", { for: "l-email" }, "E-mail"), emailInput),
      h("div", { class: "form-actions" }, send, st)
    );
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!isValidEmail(emailInput.value)) {
        st.className = "form-status is-error";
        st.textContent = LOGIN_ERRORS.email_invalido;
        emailInput.focus();
        return;
      }
      currentEmail = normalizeEmail(emailInput.value);
      send.disabled = true;
      st.className = "form-status";
      st.textContent = "Enviando…";
      const r = await requestCode(currentEmail);
      send.disabled = false;
      if (r.ok || r.erro === "aguarde") stepCode(r.ok ? "" : LOGIN_ERRORS.aguarde);
      else {
        st.className = "form-status is-error";
        st.textContent = loginError(r);
      }
    });
    put(wrap, form);
    if (!currentEmail) emailInput.focus?.();
  }

  function stepCode(message = "") {
    const codeInput = h("input", {
      id: "l-code", name: "codigo", type: "text", required: true, inputmode: "numeric",
      autocomplete: "one-time-code", pattern: "[0-9]*", maxlength: 6, class: "code-input", placeholder: "000000"
    });
    const enter = h("button", { type: "submit", class: "btn btn--primary btn--lg" }, "Entrar");
    const resend = h("button", { type: "button", class: "btn btn--ghost", disabled: true });
    const change = h("button", { type: "button", class: "btn btn--ghost", onClick: () => stepEmail("") }, "Trocar e-mail");
    const st = status(message, message ? "info" : "");

    let left = RESEND_SECONDS;
    const tick = () => {
      resend.disabled = left > 0;
      resend.textContent = left > 0 ? `Reenviar código (${left}s)` : "Reenviar código";
      left--;
      if (left < -1) clearInterval(timer);
    };
    clearInterval(timer);
    tick();
    timer = setInterval(() => (wrap.isConnected ? tick() : clearInterval(timer)), 1000);

    resend.addEventListener("click", async () => {
      resend.disabled = true;
      st.className = "form-status";
      st.textContent = "Enviando…";
      const r = await requestCode(currentEmail);
      st.className = `form-status ${r.ok ? "is-ok" : "is-error"}`;
      st.textContent = r.ok ? "Novo código enviado." : loginError(r);
      left = r.ok || r.erro === "aguarde" ? RESEND_SECONDS : 0;
      tick();
    });

    codeInput.addEventListener("input", () => {
      codeInput.value = codeInput.value.replace(/\D/g, "").slice(0, 6);
    });

    const form = h("form", { class: "reg-form login-form", novalidate: true },
      h("p", null, "Enviamos um código para ", h("strong", null, currentEmail), ". Ele vale por 10 minutos."),
      h("p", { class: "small muted" }, "Não chegou? Confira a caixa de spam ou promoções."),
      h("div", { class: "field" }, h("label", { for: "l-code" }, "Código de 6 dígitos"), codeInput),
      h("div", { class: "form-actions" }, enter, st),
      h("div", { class: "btn-row" }, resend, change)
    );
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (codeInput.value.length !== 6) {
        st.className = "form-status is-error";
        st.textContent = "Digite os 6 números do código.";
        codeInput.focus();
        return;
      }
      enter.disabled = true;
      st.className = "form-status";
      st.textContent = "Conferindo…";
      const r = await verifyCode(currentEmail, codeInput.value);
      enter.disabled = false;
      if (!r.ok) {
        st.className = "form-status is-error";
        st.textContent = loginError(r);
        if (r.erro === "codigo_invalido") codeInput.select();
        return;
      }
      clearInterval(timer);
      store.mergeRemote(r.progresso, r.profile.email);
      onDone?.(r.profile);
    });
    put(wrap, form);
    codeInput.focus?.();
  }

  stepEmail();
  return wrap;
}

/** Página de cadastro exibida antes de liberar a trilha. */
export function renderRegister(onDone) {
  return h("div", { class: "page page--register" },
    h("section", { class: "register-intro" },
      h("span", { class: "eyebrow" }, "Trilha interativa · sem fórmulas"),
      h("h1", null, "Pense como um ", h("span", { class: "hl" }, "estrategista"), "."),
      h("p", { class: "hero-sub" }, "Aprenda Teoria dos Jogos jogando: dilemas, pênaltis, guerras de preço, lagos compartilhados e acordos entre países."),
      h("ul", { class: "register-perks" },
        h("li", null, "🎮 10 simulações jogáveis"),
        h("li", null, "🧮 Matrizes interativas e quizzes com feedback"),
        h("li", null, "🏅 Pontos, medalhas e seu Perfil Estratégico"),
        h("li", null, "⏱ 4 módulos curtos — cerca de 70 minutos no total")
      ),
      h("p", { class: "small muted" }, "Criado por Raimundo Casé — Economista")
    ),
    registerCard(onDone)
  );
}

/** Cartão com as abas "Primeiro acesso" e "Já tenho cadastro". `onDone(tipo)`: "cadastro" | "login". */
function registerCard(onDone) {
  const card = h("section", { class: "register-card" });
  const body = h("div", { class: "register-body" });
  const hasLogin = loginAvailable();

  const tab = (id, label) =>
    h("button", { type: "button", role: "tab", id: `tab-${id}`, class: "reg-tab", "aria-controls": "reg-panel", onClick: () => show(id) }, label);
  const tabs = { signup: tab("signup", "Primeiro acesso"), login: tab("login", "Já tenho cadastro") };

  function show(id, opts = {}) {
    for (const [k, b] of Object.entries(tabs)) {
      b.classList.toggle("is-active", k === id);
      b.setAttribute("aria-selected", String(k === id));
    }
    body.setAttribute("aria-labelledby", `tab-${id}`);
    if (id === "login") {
      put(body,
        h("h2", null, "Entrar com seu e-mail"),
        createLoginForm({ email: opts.email, notice: opts.notice, onDone: () => onDone("login") })
      );
    } else {
      put(body,
        h("h2", null, "Faça seu cadastro para começar"),
        h("p", { class: "muted" }, hasLogin
          ? "Leva menos de um minuto. Seu progresso fica salvo na sua conta — dá para continuar em outro aparelho."
          : "Leva menos de um minuto. Seu progresso fica salvo neste navegador."),
        createRegistrationForm({
          onSaved: () => onDone("cadastro"),
          onExisting: (email) =>
            show("login", { email, notice: "Este e-mail já tem cadastro. Clique em “Enviar código” para entrar e recuperar seu progresso." })
        })
      );
    }
  }

  body.id = "reg-panel";
  body.setAttribute("role", "tabpanel");
  put(card, hasLogin && h("div", { class: "reg-tabs", role: "tablist", "aria-label": "Acesso" }, tabs.signup, tabs.login), body);
  show("signup");
  return card;
}

export function renderEditProfile(onDone) {
  const wrap = h("div", { class: "panel" });
  put(wrap, h("h2", null, "Editar cadastro"), createRegistrationForm({ onSaved: onDone, update: true }));
  return wrap;
}
