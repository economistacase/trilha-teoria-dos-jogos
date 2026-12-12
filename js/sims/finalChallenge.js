// js/sims/finalChallenge.js — Módulo 3: Desafio Final (3 decisões encadeadas → Perfil Estratégico).

import { h, simHeader, put, add } from "../ui/dom.js";
import { getCaseById } from "../../data/cases.js";
import { getMatrixById } from "../../data/matrices.js";
import { createPayoffMatrix } from "../ui/payoffMatrix.js";

/** Escolhe o perfil com maior soma ponderada das dimensões. Função pura (reutilizável). */
export function computeProfile(profiles, dims) {
  let best = null;
  let bestScore = -Infinity;
  for (const p of profiles) {
    const score = Object.entries(p.weights).reduce((s, [k, w]) => s + w * (dims[k] || 0), 0);
    if (score > bestScore) {
      bestScore = score;
      best = p;
    }
  }
  return best;
}

export function mount(el, { config, store, complete }) {
  const data = getCaseById(config.caseId);
  const body = h("div", { class: "sim-body" });
  add(el, simHeader("🌍", data.title, data.intro), body);

  let step;
  let choices;

  function begin() {
    step = 0;
    choices = [];
    decision();
  }

  function decision(outcome) {
    const d = data.decisions[step];
    put(body, 
      h("ol", { class: "stepper" },
        data.decisions.map((x, k) => h("li", { class: k < step ? "is-done" : k === step ? "is-current" : "" }, h("span", null, k + 1), x.title.split("—")[0].trim()))
      ),
      outcome,
      h("h4", { class: "sim-section-title" }, d.title),
      h("p", null, d.story),
      d.showMatrix && createPayoffMatrix(getMatrixById(data.matrixId), { showHeader: true }).el,
      h("p", { class: "sim-prompt" }, d.question),
      h("div", { class: "option-list" },
        d.options.map((o) => h("button", { type: "button", class: "option-card", onClick: () => choose(d, o) }, o.label))
      )
    );
  }

  function choose(d, o) {
    choices.push({ decision: d.id, option: o.id });
    const outcome = h("div", { class: "round-result", "aria-live": "polite" }, h("p", null, h("strong", null, `Você: ${o.label}. `), o.outcome));
    step++;
    if (step < data.decisions.length) {
      decision(outcome);
      body.scrollIntoView({ behavior: "smooth", block: "start" });
    } else finish(outcome);
  }

  function finish(outcome) {
    const dims = Object.fromEntries(Object.keys(data.dimensions).map((k) => [k, 0]));
    let total = 0;
    choices.forEach((c) => {
      const o = data.decisions.find((d) => d.id === c.decision).options.find((x) => x.id === c.option);
      Object.entries(o.scores).forEach(([k, v]) => (dims[k] += v));
      total += o.points || 0;
    });
    const profile = computeProfile(data.profiles, dims);
    if (profile.id === "cooperador-estrategico") store.unlockAchievement("estrategista-cooperativo");
    complete({ profileId: profile.id, profileTitle: profile.title, dims, total, choices });
    showResult(profile, dims, total, outcome);
  }

  function showResult(profile, dims, total, outcome) {
    const maxAbs = Math.max(4, ...Object.values(dims).map(Math.abs));
    put(body, 
      outcome,
      h("div", { class: "profile-card" },
        h("span", { class: "profile-icon", "aria-hidden": "true" }, profile.icon),
        h("div", null,
          h("small", null, "Seu Perfil Estratégico"),
          h("h3", null, profile.title),
          h("p", null, profile.description),
          h("p", { class: "profile-tip" }, "💡 ", profile.tip)
        )
      ),
      h("div", { class: "dims" },
        Object.entries(data.dimensions).map(([k, meta]) =>
          h("div", { class: "dim-row" },
            h("span", { class: "dim-label" }, meta.label),
            h("div", { class: "dim-track" },
              h("i", { class: dims[k] < 0 ? "is-neg" : "", style: { width: `${(Math.abs(dims[k]) / maxAbs) * 50}%`, background: meta.color } })
            ),
            h("strong", { class: "dim-val" }, String(dims[k]))
          )
        )
      ),
      total != null && h("p", { class: "muted" }, `Ganho acumulado do Bloco A nas três rodadas: +${total}.`),
      h("div", { class: "btn-row" }, h("button", { type: "button", class: "btn btn--ghost", onClick: begin }, "Refazer o desafio"))
    );
  }

  const previous = store.getSim("final-challenge")?.result;
  const prevProfile = previous && data.profiles.find((p) => p.id === previous.profileId);
  if (prevProfile) {
    showResult(prevProfile, previous.dims, previous.total, h("p", { class: "muted" }, "Este é o resultado da sua última tentativa."));
  } else begin();
}
