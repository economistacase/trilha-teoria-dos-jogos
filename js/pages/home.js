// js/pages/home.js — Mapa da trilha.

import { h, pct } from "../ui/dom.js";
import { modules } from "../../data/modules.js";
import { achievements } from "../../data/achievements.js";
import { store } from "../core/store.js";
import { isModuleUnlocked, isModuleComplete, isStepUnlocked, moduleProgress, overallProgress, nextStep, currentRank } from "../core/trail.js";

export function renderHome() {
  const overall = overallProgress();
  const next = nextStep();
  const { rank, next: nextRank } = currentRank();
  const medals = Object.keys(store.state.achievements).length;
  const started = overall.done > 0;

  const cta = next
    ? h("a", { class: "btn btn--primary btn--lg", href: `#/modulo/${next.module.id}/${next.stepIndex + 1}` },
        started ? `Continuar: ${next.module.steps[next.stepIndex].title} →` : "Começar a trilha →")
    : h("a", { class: "btn btn--primary btn--lg", href: "#/conquistas" }, "🏆 Trilha concluída! Ver conquistas");

  const hero = h("section", { class: "hero" },
    h("div", { class: "hero-text" },
      h("span", { class: "eyebrow" }, "Trilha interativa · sem fórmulas"),
      h("h1", null, "Pense como um ", h("span", { class: "hl" }, "estrategista"), "."),
      h("p", { class: "hero-sub" }, "Aprenda Teoria dos Jogos jogando: dilemas, pênaltis, guerras de preço, lagos compartilhados e acordos entre países. Quatro módulos curtos, do zero ao mundo real."),
      h("div", { class: "btn-row" }, cta)
    ),
    h("div", { class: "hero-stats" },
      h("div", { class: "ring", style: { "--p": overall.ratio }, role: "img", "aria-label": `Progresso geral: ${pct(overall.ratio)}` },
        h("strong", null, pct(overall.ratio)), h("span", null, "da trilha")
      ),
      h("ul", { class: "stat-list" },
        h("li", null, h("strong", null, String(store.state.points)), h("span", null, "pontos")),
        h("li", null, h("strong", null, rank.title), h("span", null, nextRank ? `faltam ${nextRank.min - store.state.points} p/ ${nextRank.title}` : "nível máximo")),
        h("li", null, h("strong", null, `${medals}/${achievements.length}`), h("span", null, "medalhas"))
      )
    )
  );

  const path = h("ol", { class: "trail" },
    modules.map((m, mi) => {
      const unlocked = isModuleUnlocked(m);
      const complete = isModuleComplete(m);
      const prog = moduleProgress(m);
      const state = complete ? "is-complete" : unlocked ? "is-open" : "is-locked";
      return h("li", { class: `trail-item ${state}`, style: { "--mc": m.color } },
        h("div", { class: "trail-node", "aria-hidden": "true" }, complete ? "✓" : unlocked ? m.icon : "🔒"),
        h("article", { class: "module-card" },
          h("div", { class: "module-card-top" },
            h("span", { class: "chip chip--module" }, `Módulo ${m.number} · ${m.level}`),
            h("span", { class: "muted small" }, `⏱ ${m.estimatedTime}`)
          ),
          h("h2", null, m.title),
          h("p", { class: "muted" }, m.description),
          h("div", { class: "progress", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": String(prog.total), "aria-valuenow": String(prog.done), "aria-label": `Progresso do módulo ${m.number}` },
            h("i", { style: { width: pct(prog.ratio) } })
          ),
          h("ol", { class: "step-dots" },
            m.steps.map((s, si) => {
              const done = store.isStepComplete(s.id);
              const open = isStepUnlocked(m, si);
              const label = `${si + 1}. ${s.title}${done ? " (concluída)" : open ? "" : " (bloqueada)"}`;
              return h("li", null,
                open
                  ? h("a", { class: `step-dot ${done ? "is-done" : ""}`, href: `#/modulo/${m.id}/${si + 1}`, title: label, "aria-label": label }, done ? "✓" : String(si + 1))
                  : h("span", { class: "step-dot is-locked", title: label, "aria-label": label }, String(si + 1))
              );
            })
          ),
          h("div", { class: "module-card-foot" },
            h("span", { class: "small muted" }, `${prog.done}/${prog.total} etapas`),
            unlocked
              ? h("a", { class: `btn ${complete ? "btn--ghost" : "btn--primary"}`, href: `#/modulo/${m.id}` }, complete ? "Revisar" : prog.done ? "Continuar" : "Começar")
              : h("span", { class: "small muted" }, `Conclua o Módulo ${mi - 1} para desbloquear`)
          )
        )
      );
    })
  );

  return h("div", { class: "page page--home" }, hero, h("h2", { class: "section-title" }, "Sua trilha"), path);
}
