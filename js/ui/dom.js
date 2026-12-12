// js/ui/dom.js
// Utilitário mínimo para criar elementos sem framework.
//   h("button", { class: "btn", onClick: fn }, "Texto")
// A prop `html` usa innerHTML: use apenas com textos dos arquivos de /data (conteúdo próprio).

export function h(tag, props, ...children) {
  if (props == null || typeof props !== "object" || props instanceof Node || Array.isArray(props)) {
    children.unshift(props);
    props = {};
  }
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value == null || value === false) continue;
    if (key === "class") el.className = value;
    else if (key === "html") el.innerHTML = value;
    else if (key === "style" && typeof value === "object") {
      for (const [prop, v] of Object.entries(value)) {
        if (v == null) continue;
        if (prop.startsWith("--")) el.style.setProperty(prop, String(v)); // variáveis CSS
        else el.style[prop] = v;
      }
    }
    else if (key === "dataset") Object.assign(el.dataset, value);
    else if (key.startsWith("on") && typeof value === "function") el.addEventListener(key.slice(2).toLowerCase(), value);
    else if (value === true) el.setAttribute(key, "");
    else el.setAttribute(key, value);
  }
  for (const child of children.flat(Infinity)) {
    if (child == null || child === false) continue;
    el.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return el;
}

export function clear(el) {
  el.replaceChildren();
  return el;
}

const kids = (list) => list.flat(Infinity).filter((c) => c != null && c !== false && c !== "");

/** Como el.replaceChildren(), mas ignora null/undefined/false (permite `cond && h(...)`). */
export function put(el, ...children) {
  el.replaceChildren(...kids(children));
  return el;
}

/** Como el.append(), mas ignora null/undefined/false. */
export function add(el, ...children) {
  el.append(...kids(children));
  return el;
}

/** Substitui {chaves} num texto. */
export function fill(template, values) {
  return template.replace(/\{(\w+)\}/g, (_, k) => (values[k] ?? `{${k}}`));
}

export const pct = (x, digits = 0) => `${(x * 100).toFixed(digits)}%`;

export function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const prefersReducedMotion = () =>
  globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

/** Espera curta para animações (instantânea se o usuário prefere menos movimento). */
export const wait = (ms) => new Promise((r) => setTimeout(r, prefersReducedMotion() ? 0 : ms));

/** Cabeçalho padrão de uma simulação. */
export function simHeader(icon, title, subtitle) {
  return h(
    "header",
    { class: "sim-header" },
    h("span", { class: "sim-icon", "aria-hidden": "true" }, icon),
    h("div", null, h("h3", { class: "sim-title" }, title), subtitle && h("p", { class: "sim-subtitle", html: subtitle }))
  );
}
