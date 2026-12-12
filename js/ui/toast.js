// js/ui/toast.js
// Avisos flutuantes (medalhas, mensagens rápidas).

import { h } from "./dom.js";

let region;

function ensureRegion() {
  if (!region) {
    region = h("div", { class: "toast-region", role: "status", "aria-live": "polite" });
    document.body.append(region);
  }
  return region;
}

export function toast({ icon = "✨", title, text = "", tone = "default", duration = 4200 }) {
  const el = h(
    "div",
    { class: `toast toast--${tone}` },
    h("span", { class: "toast-icon", "aria-hidden": "true" }, icon),
    h("div", null, h("strong", null, title), text && h("p", null, text))
  );
  ensureRegion().append(el);
  requestAnimationFrame(() => el.classList.add("is-visible"));
  setTimeout(() => {
    el.classList.remove("is-visible");
    setTimeout(() => el.remove(), 400);
  }, duration);
}

export function achievementToast(meta) {
  toast({ icon: meta.icon, title: `Medalha desbloqueada: ${meta.title}`, text: meta.description, tone: "gold" });
}
