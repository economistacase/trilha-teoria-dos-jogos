// js/pages/register.js — Tela de cadastro (obrigatória antes da trilha) e formulário reutilizável.

import { h, put } from "../ui/dom.js";
import { config, registrationOptions as OPT } from "../../data/config.js";
import { validate, register, getProfile } from "../core/registration.js";

const CONTACT = config.registration.contactEmail;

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

/** Formulário de cadastro. `onSaved(profile)` é chamado após salvar. */
export function createRegistrationForm({ onSaved, update = false } = {}) {
  const initial = getProfile() || {};
  const submit = h("button", { type: "submit", class: "btn btn--primary btn--lg" }, update ? "Salvar alterações" : "Começar a trilha →");
  const status = h("p", { class: "form-status", role: "status" });

  const form = h(
    "form",
    { class: "reg-form", novalidate: true },
    h("div", { class: "form-grid" },
      field("Nome completo", input("nome", "text", { autocomplete: "name", required: true, maxlength: 120 }), { name: "nome" }),
      field("E-mail", input("email", "email", { autocomplete: "email", required: true, maxlength: 160, inputmode: "email" }), { name: "email" }),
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
      h("p", null, "Os dados ficam armazenados numa planilha privada do autor e uma cópia fica salva neste navegador. Você pode pedir a correção ou exclusão dos seus dados a qualquer momento", CONTACT ? [" pelo e-mail ", h("a", { href: `mailto:${CONTACT}` }, CONTACT), "."] : " entrando em contato com o autor."),
      h("p", null, "Base legal: consentimento (art. 7º, I, da Lei 13.709/2018).")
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
    const saved = await register(data, { update });
    status.textContent = "";
    submit.disabled = false;
    onSaved?.(saved);
  });

  return form;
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
    h("section", { class: "register-card" },
      h("h2", null, "Faça seu cadastro para começar"),
      h("p", { class: "muted" }, "Leva menos de um minuto. Seu progresso fica salvo neste navegador."),
      createRegistrationForm({ onSaved: onDone })
    )
  );
}

export function renderEditProfile(onDone) {
  const wrap = h("div", { class: "panel" });
  put(wrap, h("h2", null, "Editar cadastro"), createRegistrationForm({ onSaved: onDone, update: true }));
  return wrap;
}
