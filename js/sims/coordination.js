// js/sims/coordination.js — Módulo 1: jogos de coordenação (ponto focal e convenções).

import { h, simHeader, pct, wait, put, add } from "../ui/dom.js";
import { weightedPick } from "../core/gameTheory.js";

export function mount(el, { config, complete }) {
  const body = h("div", { class: "sim-body" });
  add(el, simHeader("🤝", "Será que vocês se acertam?", "Três situações rápidas. Você ganha quando faz a <strong>mesma escolha</strong> que o outro."), body);

  let idx = 0;
  let hits = 0;

  function scene() {
    const sc = config.scenarios[idx];
    put(body, 
      h("div", { class: "scoreboard" },
        h("div", null, h("small", null, "Situação"), h("strong", null, `${idx + 1}/${config.scenarios.length}`)),
        h("div", null, h("small", null, "Coordenações"), h("strong", { class: "tag-ok" }, String(hits)))
      ),
      h("h4", { class: "sim-section-title" }, `${sc.icon} ${sc.title}`),
      h("p", { class: "sim-prompt" }, sc.story),
      h(
        "div",
        { class: `choice-grid choice-grid--${sc.options.length}` },
        sc.options.map((opt) =>
          h("button", { type: "button", class: "choice-card choice-card--compact", onClick: () => answer(sc, opt) },
            h("span", { class: "choice-icon", "aria-hidden": "true" }, opt.icon),
            h("strong", null, opt.label)
          )
        )
      )
    );
  }

  async function answer(sc, mine) {
    body.querySelectorAll(".choice-card").forEach((b) => (b.disabled = true));
    const otherId = weightedPick(Object.fromEntries(sc.options.map((o) => [o.id, o.crowd])));
    const other = sc.options.find((o) => o.id === otherId);
    const ok = other.id === mine.id;
    if (ok) hits++;
    await wait(500);

    const last = idx === config.scenarios.length - 1;
    add(body, 
      h(
        "div",
        { class: `round-result ${ok ? "is-ok" : "is-bad"}`, "aria-live": "polite" },
        h("p", null, h("strong", null, ok ? "✅ Coordenaram! " : "❌ Desencontro! "), `Você: ${mine.label}. O outro: ${other.label}.`)
      ),
      h(
        "div",
        { class: "crowd" },
        h("p", { class: "muted" }, "O que a maioria das pessoas costuma escolher:"),
        sc.options.map((o) =>
          h("div", { class: "crowd-row" },
            h("span", { class: "crowd-label" }, `${o.icon} ${o.label}`),
            h("div", { class: "crowd-bar" }, h("i", { style: { width: pct(o.crowd) } })),
            h("span", { class: "crowd-val" }, pct(o.crowd))
          )
        )
      ),
      h("div", { class: "insight", html: sc.lesson }),
      h("div", { class: "btn-row" },
        h("button", { type: "button", class: "btn btn--primary", onClick: () => (last ? finish() : (idx++, scene())) }, last ? "Ver resultado" : "Próxima situação →")
      )
    );
  }

  function finish() {
    put(body, 
      h("div", { class: "result-banner" },
        h("p", { class: "result-big" }, `Você se coordenou em ${hits} de ${config.scenarios.length} situações.`),
        h("p", null, "Em jogos de coordenação, não existe a escolha “certa” em si: o que vale é acertar o que os outros vão fazer. Por isso convenções, costumes e pontos focais são tão poderosos.")
      ),
      h("div", { class: "btn-row" }, h("button", { type: "button", class: "btn btn--ghost", onClick: () => { idx = 0; hits = 0; scene(); } }, "Jogar de novo"))
    );
    complete({ hits });
  }

  scene();
}
