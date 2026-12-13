// js/sims/prisonersDilemma.js — Módulo 1: Dilema do Prisioneiro contra a máquina, com placar.

import { h, simHeader, fill, wait, put, add } from "../ui/dom.js";
import { createPayoffMatrix } from "../ui/payoffMatrix.js";

export function mount(el, { config, store, complete }) {
  const body = h("div", { class: "sim-body" });
  add(el, simHeader("⚖️", "Dilema do Prisioneiro", "Escolha um cenário. A estrutura é a mesma; só muda a história."), body);

  let sc; // cenário escolhido
  let history = [];

  const fmt = (v) => (sc.unit === "anos" ? (v === 0 ? "livre" : `${v} ${v === 1 ? "ano" : "anos"}`) : `R$ ${v} mil`);
  const better = (a, b) => (sc.lowerIsBetter ? a < b : a > b);

  function pickScenario() {
    put(body, 
      h(
        "div",
        { class: "choice-grid choice-grid--2" },
        config.scenarios.map((s) =>
          h(
            "button",
            { type: "button", class: "choice-card", onClick: () => start(s) },
            h("span", { class: "chip" }, s.tag),
            h("strong", null, s.title),
            h("span", { class: "muted" }, s.intro)
          )
        )
      )
    );
  }

  function start(s) {
    sc = s;
    history = [];
    round();
  }

  function scoreboard() {
    const total = history.reduce((sum, r) => sum + r.mine, 0);
    return h(
      "div",
      { class: "scoreboard" },
      h("div", null, h("small", null, "Rodada"), h("strong", null, `${Math.min(history.length + 1, config.rounds)}/${config.rounds}`)),
      h("div", null, h("small", null, sc.lowerIsBetter ? "Sua pena acumulada" : "Seu lucro acumulado"), h("strong", { class: "tag-a" }, fmt(total)))
    );
  }

  function historyTable() {
    if (!history.length) return null;
    return h(
      "table",
      { class: "history-table" },
      h("thead", null, h("tr", null, h("th", null, "#"), h("th", null, "Você"), h("th", null, "Outro"), h("th", null, "Seu resultado"))),
      h(
        "tbody",
        null,
        history.map((r, k) =>
          h(
            "tr",
            null,
            h("td", null, k + 1),
            h("td", null, r.me === "C" ? sc.cooperate : sc.defect),
            h("td", null, r.other === "C" ? sc.cooperate : sc.defect),
            h("td", { class: "tag-a" }, fmt(r.mine))
          )
        )
      )
    );
  }

  function round(lastText) {
    const n = history.length + 1;
    put(body, 
      scoreboard(),
      lastText && h("div", { class: "round-result", "aria-live": "polite" }, lastText),
      h("p", { class: "sim-prompt" }, h("strong", null, `Rodada ${n}: `), `do outro lado está ${sc.newOther || `um novo ${sc.other.toLowerCase()}`}. Vocês nunca se viram e nunca mais vão se ver. O que você faz?`),
      h(
        "div",
        { class: "btn-row btn-row--big" },
        h("button", { type: "button", class: "btn btn--big btn--coop", onClick: () => play("C") }, "🤝 ", sc.cooperate),
        h("button", { type: "button", class: "btn btn--big btn--defect", onClick: () => play("D") }, "🗡️ ", sc.defect)
      ),
      historyTable()
    );
  }

  async function play(me) {
    body.querySelectorAll("button").forEach((b) => (b.disabled = true));
    const other = Math.random() < config.opponentDefectChance ? "D" : "C";
    const key = me + other;
    const [mine] = sc.payoffs[key];
    history.push({ me, other, mine });
    await wait(350);
    const text = h(
      "p",
      null,
      h("strong", null, `${sc.other} escolheu “${other === "C" ? sc.cooperate : sc.defect}”. `),
      sc.texts[key],
      " ",
      h("span", { class: "tag-a" }, `(${fmt(mine)} para você)`)
    );
    history.length >= config.rounds ? finish(text) : round(text);
  }

  function finish(lastText) {
    const total = history.reduce((s, r) => s + r.mine, 0);
    const always = (m) => history.reduce((s, r) => s + sc.payoffs[m + r.other][0], 0);
    const allC = always("C");
    const allD = always("D");
    const dominates = better(allD, allC) || allD === allC;

    const matrix = {
      id: `pd-${sc.id}`,
      title: `${sc.title}: a matriz`,
      theme: sc.tag,
      concept: "Estratégia dominante",
      description: sc.lowerIsBetter ? "Os números são anos de prisão: quanto menor, melhor." : "Os números são lucro semanal.",
      playerA: { name: sc.you, color: "#2563eb", strategies: [sc.cooperate, sc.defect] },
      playerB: { name: sc.other, color: "#db2777", strategies: [sc.cooperate, sc.defect] },
      cells: [
        ["CC", "CD"],
        ["DC", "DD"]
      ].map((row) =>
        row.map((k) => {
          const [a, b] = sc.payoffs[k];
          const s = sc.lowerIsBetter ? -1 : 1;
          return { payoffA: s * a, payoffB: s * b, labelA: fmt(a), labelB: fmt(b), isNash: k === "DD", explanation: sc.texts[k] };
        })
      )
    };

    put(body, 
      lastText && h("div", { class: "round-result" }, lastText),
      h(
        "div",
        { class: "result-banner" },
        h("p", { class: "result-big" }, `Resultado final: ${fmt(total)}`),
        h("p", null, "Agora, a pergunta que um estrategista faria: e se você tivesse escolhido sempre a mesma coisa, contra esses mesmos oponentes?")
      ),
      h(
        "div",
        { class: "compare-grid" },
        h("div", { class: `compare-card ${!dominates ? "is-best" : ""}` }, h("small", null, `Sempre “${sc.cooperate}”`), h("strong", null, fmt(allC))),
        h("div", { class: `compare-card ${dominates ? "is-best" : ""}` }, h("small", null, `Sempre “${sc.defect}”`), h("strong", null, fmt(allD))),
        h("div", { class: "compare-card compare-card--you" }, h("small", null, "O que você fez"), h("strong", null, fmt(total)))
      ),
      h("div", { class: "insight", html: fill(config.lesson, { defect: sc.defect, cooperate: sc.cooperate }) }),
      historyTable(),
      h("h4", { class: "sim-section-title" }, "Confira na matriz"),
      createPayoffMatrix(matrix, { showHeader: false }).el,
      h(
        "div",
        { class: "btn-row" },
        h("button", { type: "button", class: "btn btn--ghost", onClick: () => start(sc) }, "Jogar de novo"),
        h("button", { type: "button", class: "btn btn--ghost", onClick: pickScenario }, "Trocar cenário")
      )
    );
    store.unlockAchievement("detetive-dominancia");
    complete({ scenario: sc.id, total });
  }

  pickScenario();
}
