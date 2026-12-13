// js/pages/module.js — Página de etapa de um módulo + tela de módulo concluído.

import { h, pct } from "../ui/dom.js";
import { renderBlock } from "../ui/blocks.js";
import { toast } from "../ui/toast.js";
import { modules, getModuleById } from "../../data/modules.js";
import { store } from "../core/store.js";
import { isModuleUnlocked, isStepUnlocked, isModuleComplete, moduleProgress, completeStep, moduleIndex } from "../core/trail.js";

export function renderModule(moduleId, stepParam, navigate) {
  const mod = getModuleById(moduleId);
  if (!mod) return navigate("#/");

  if (!isModuleUnlocked(mod)) {
    toast({ icon: "🔒", title: "Módulo bloqueado", text: "Conclua o módulo anterior para liberar este." });
    return navigate("#/", true);
  }

  if (stepParam === "fim") return renderModuleDone(mod);

  let stepIndex = Number(stepParam) - 1;
  if (!stepParam || Number.isNaN(stepIndex)) {
    const first = mod.steps.findIndex((s) => !store.isStepComplete(s.id));
    return navigate(`#/modulo/${mod.id}/${(first === -1 ? 0 : first) + 1}`, true);
  }
  stepIndex = Math.min(Math.max(stepIndex, 0), mod.steps.length - 1);
  if (!isStepUnlocked(mod, stepIndex)) {
    toast({ icon: "🔒", title: "Etapa bloqueada", text: "Conclua a etapa anterior primeiro." });
    const first = mod.steps.findIndex((s) => !store.isStepComplete(s.id));
    return navigate(`#/modulo/${mod.id}/${first + 1}`, true);
  }

  const step = mod.steps[stepIndex];
  store.setLastVisited(mod.id, stepIndex);
  const alreadyDone = store.isStepComplete(step.id);

  // ---- Requisitos (atividades obrigatórias da etapa)
  const reqs = new Map();
  const nextBtn = h("button", { type: "button", class: "btn btn--primary btn--lg", onClick: finishStep });
  const reqHint = h("p", { class: "req-hint small muted", "aria-live": "polite" });
  const req = (key, initiallyDone) => {
    reqs.set(key, Boolean(initiallyDone));
    return () => {
      reqs.set(key, true);
      updateNav();
    };
  };
  const ready = () => alreadyDone || [...reqs.values()].every(Boolean);

  function updateNav() {
    const isLast = stepIndex === mod.steps.length - 1;
    nextBtn.textContent = isLast ? "Concluir módulo 🎉" : alreadyDone ? "Próxima etapa →" : "Concluir etapa →";
    nextBtn.disabled = !ready();
    const pending = [...reqs.values()].filter((v) => !v).length;
    reqHint.textContent = ready() ? "" : `Complete a atividade desta etapa para avançar (${pending} pendente${pending > 1 ? "s" : ""}).`;
  }

  function finishStep() {
    if (!ready()) return;
    const { moduleJustCompleted } = completeStep(mod, stepIndex);
    if (stepIndex === mod.steps.length - 1) navigate(`#/modulo/${mod.id}/fim`);
    else {
      if (moduleJustCompleted) return navigate(`#/modulo/${mod.id}/fim`);
      navigate(`#/modulo/${mod.id}/${stepIndex + 2}`);
    }
  }

  const blocks = step.blocks.map((b) => renderBlock(b, req));
  updateNav();

  const prog = moduleProgress(mod);
  const sidebar = h("aside", { class: "steps-nav", "aria-label": `Etapas do Módulo ${mod.number}` },
    h("a", { class: "back-link", href: "#/" }, "← Trilha"),
    h("div", { class: "steps-nav-head" },
      h("span", { class: "chip chip--module" }, `Módulo ${mod.number} · ${mod.level}`),
      h("h2", null, mod.title),
      h("div", { class: "progress" }, h("i", { style: { width: pct(prog.ratio) } })),
      h("span", { class: "small muted" }, `${prog.done}/${prog.total} etapas concluídas`)
    ),
    h("ol", { class: "steps-list" },
      mod.steps.map((s, si) => {
        const done = store.isStepComplete(s.id);
        const open = isStepUnlocked(mod, si);
        const cls = `steps-item ${si === stepIndex ? "is-current" : ""} ${done ? "is-done" : ""} ${open ? "" : "is-locked"}`;
        const inner = [
          h("span", { class: "steps-num", "aria-hidden": "true" }, done ? "✓" : open ? String(si + 1) : "🔒"),
          h("span", { class: "steps-text" }, h("strong", null, s.title), h("small", null, `${s.kind} · ${s.minutes} min`))
        ];
        return h("li", null,
          open
            ? h("a", { class: cls, href: `#/modulo/${mod.id}/${si + 1}`, "aria-current": si === stepIndex ? "step" : null }, inner)
            : h("span", { class: cls }, inner)
        );
      })
    )
  );

  const prevHref = stepIndex > 0 ? `#/modulo/${mod.id}/${stepIndex}` : "#/";
  const article = h("article", { class: "step", style: { "--mc": mod.color } },
    h("header", { class: "step-head" },
      h("p", { class: "eyebrow" }, `Etapa ${stepIndex + 1} de ${mod.steps.length} · ${step.kind} · ${step.minutes} min`),
      h("h1", null, step.title)
    ),
    h("div", { class: "step-body" }, blocks),
    h("footer", { class: "step-foot" },
      h("a", { class: "btn btn--ghost", href: prevHref }, stepIndex > 0 ? "← Anterior" : "← Trilha"),
      h("div", { class: "step-foot-next" }, reqHint, nextBtn)
    )
  );

  return h("div", { class: "page page--module", style: { "--mc": mod.color } }, sidebar, article);
}

function renderModuleDone(mod) {
  if (!isModuleComplete(mod)) return h("div", { class: "page" }, h("p", null, "Este módulo ainda não foi concluído."), h("a", { class: "btn btn--primary", href: `#/modulo/${mod.id}` }, "Voltar ao módulo"));
  const i = moduleIndex(mod.id);
  const next = modules[i + 1];
  const last = !next;
  return h("div", { class: "page page--done", style: { "--mc": mod.color } },
    h("div", { class: "done-card" },
      h("div", { class: "confetti", "aria-hidden": "true" }, "🎉"),
      h("span", { class: "chip chip--module" }, `Módulo ${mod.number} concluído`),
      h("h1", null, last ? "Você concluiu a trilha inteira!" : `${mod.title}: concluído!`),
      h("p", { class: "hero-sub" },
        last
          ? "Agora você enxerga jogos estratégicos por toda parte: no trânsito, no mercado, na política e nas suas negociações do dia a dia."
          : `Próximo passo: ${next.title} (${next.subtitle.toLowerCase()}).`
      ),
      h("p", null, h("strong", null, `${store.state.points} pontos`), ` · ${Object.keys(store.state.achievements).length} medalhas`),
      h("div", { class: "btn-row btn-row--center" },
        next ? h("a", { class: "btn btn--primary btn--lg", href: `#/modulo/${next.id}` }, `Ir para o Módulo ${next.number} →`) : h("a", { class: "btn btn--primary btn--lg", href: "#/conquistas" }, "Ver minhas conquistas"),
        h("a", { class: "btn btn--ghost", href: "#/" }, "Voltar à trilha")
      )
    )
  );
}
