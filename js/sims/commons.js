// js/sims/commons.js — Módulo 2: Tragédia dos Comuns (pesca num lago compartilhado).

import { h, simHeader, wait, put, add } from "../ui/dom.js";

export function mount(el, { config, store, complete }) {
  const body = h("div", { class: "sim-body" });
  add(el, 
    simHeader("🎣", "O lago de todos", `${config.seasons} temporadas, ${config.fishers.length} pescadores. O estoque cresce sozinho — mas só se sobrar peixe na água.`),
    body
  );

  let s; // estado da partida

  const opt = (id) => config.options.find((o) => o.id === id);
  const round1 = (x) => Math.round(x * 10) / 10;
  const grow = (S) => round1(Math.min(config.capacity, S + config.growthRate * S * (1 - S / config.capacity)));

  function newGame(quota = false) {
    s = {
      quota,
      season: 1,
      stock: config.initialStock,
      stockHistory: [config.initialStock],
      totals: config.fishers.map(() => 0),
      last: config.fishers.map(() => null),
      lastUserChoice: "moderado"
    };
    turn();
  }

  function aiChoice(style) {
    let id;
    if (style === "consciente") id = s.stock < 40 ? "pouco" : Math.random() < 0.85 ? "moderado" : "pouco";
    else if (style === "imitador") id = s.lastUserChoice;
    else id = s.stock > 40 && Math.random() < 0.6 ? "muito" : "moderado";
    return id;
  }

  const capped = (amount) => (s.quota ? Math.min(amount, config.quota.maxAmount) : amount);

  function lake() {
    const fish = Math.round(s.stock / 5);
    const health = s.stock / config.capacity;
    return h(
      "div",
      { class: `lake ${health < 0.3 ? "is-critical" : health < config.healthyStock / config.capacity ? "is-warning" : ""}` },
      h("div", { class: "lake-water", "aria-hidden": "true" }, "🐟".repeat(fish) || "🫧"),
      h("div", { class: "lake-meta" },
        h("strong", null, `${Math.round(s.stock)} caixas de peixe no lago`),
        h("span", { class: "muted" }, `Capacidade máxima: ${config.capacity}. Crescimento mais rápido perto de ${config.capacity / 2}.`)
      ),
      h("div", { class: "spark", "aria-label": "Histórico do estoque" },
        s.stockHistory.map((v) => h("i", { style: { height: `${Math.max(4, (v / config.capacity) * 100)}%` }, title: String(Math.round(v)) }))
      )
    );
  }

  function table() {
    return h(
      "table",
      { class: "history-table" },
      h("thead", null, h("tr", null, h("th", null, "Pescador"), h("th", null, "Última temporada"), h("th", null, "Total pescado"))),
      h("tbody", null,
        config.fishers.map((f, k) =>
          h("tr", { class: f.you ? "is-you" : "" },
            h("td", null, f.name),
            h("td", null, s.last[k] == null ? "—" : `${round1(s.last[k])}`),
            h("td", null, h("strong", null, String(round1(s.totals[k]))))
          )
        )
      )
    );
  }

  function turn(message) {
    put(body, 
      h("div", { class: "scoreboard" },
        h("div", null, h("small", null, "Temporada"), h("strong", null, `${s.season}/${config.seasons}`)),
        h("div", null, h("small", null, "Seu total"), h("strong", { class: "tag-a" }, String(round1(s.totals[0])))),
        s.quota && h("div", null, h("small", null, "Regra"), h("strong", { class: "tag-ok" }, config.quota.label))
      ),
      lake(),
      message && h("div", { class: "round-result", "aria-live": "polite" }, message),
      h("p", { class: "sim-prompt" }, "Quanto você pesca nesta temporada?"),
      h("div", { class: "btn-row btn-row--big" },
        config.options.map((o) => {
          const blocked = s.quota && o.amount > config.quota.maxAmount;
          return h("button", { type: "button", class: "btn btn--big btn--fish", disabled: blocked, title: blocked ? "Proibido pela cota" : null, onClick: () => fish(o.id) },
            o.label, h("small", null, blocked ? "proibido pela cota" : `${o.amount} caixas`));
        })
      ),
      table()
    );
  }

  async function fish(userId) {
    body.querySelectorAll(".btn--fish").forEach((b) => (b.disabled = true));
    const choices = config.fishers.map((f) => (f.you ? userId : aiChoice(f.style)));
    const demand = choices.map((id) => capped(opt(id).amount));
    const total = demand.reduce((a, b) => a + b, 0);
    const factor = total > s.stock ? s.stock / total : 1;
    const got = demand.map((d) => d * factor);
    got.forEach((g, k) => (s.totals[k] += g));
    s.last = got;
    s.lastUserChoice = userId;
    const before = s.stock;
    s.stock = round1(Math.max(0, s.stock - total * factor));
    const afterHarvest = s.stock;
    s.stock = grow(s.stock);
    s.stockHistory.push(s.stock);

    const others = config.fishers
      .slice(1)
      .map((f, k) => `${f.name}: ${opt(choices[k + 1]).label.toLowerCase()}`)
      .join(" · ");
    const msg = h("div", null,
      h("p", null, h("strong", null, `Temporada ${s.season}: `), `foram retiradas ${round1(before - afterHarvest)} caixas; o lago se recuperou até ${Math.round(s.stock)}.`),
      factor < 1 && h("p", { class: "tag-bad" }, "Faltou peixe para todo mundo: cada um pescou menos do que queria."),
      h("p", { class: "muted" }, others)
    );

    await wait(300);
    s.season++;
    if (s.season > config.seasons || s.stock < 1) finish(msg);
    else turn(msg);
  }

  function baseline() {
    // Contrafactual: todos pescam "o justo" desde o início.
    let S = config.initialStock;
    let each = 0;
    const amt = opt("moderado").amount;
    for (let k = 0; k < config.seasons; k++) {
      const total = amt * config.fishers.length;
      const f = total > S ? S / total : 1;
      each += amt * f;
      S = grow(Math.max(0, S - total * f));
    }
    return { each: round1(each), stock: Math.round(S) };
  }

  function finish(lastMsg) {
    const base = baseline();
    const healthy = s.stock >= config.healthyStock;
    if (healthy) store.unlockAchievement("guardiao-do-lago");
    const collapsed = s.stock < 1;

    put(body, 
      lake(),
      h("div", { class: "round-result" }, lastMsg),
      h("div", { class: "result-banner" },
        h("p", { class: "result-big" },
          collapsed ? "😢 O lago foi esgotado." : healthy ? "🐟 O lago sobreviveu e está saudável!" : "⚠️ O lago sobreviveu, mas está fraco."),
        h("p", null, `Você pescou ${round1(s.totals[0])} caixas. Todos juntos: ${round1(s.totals.reduce((a, b) => a + b, 0))}.`)
      ),
      h("div", { class: "compare-grid" },
        h("div", { class: "compare-card compare-card--you" }, h("small", null, "Seu total"), h("strong", null, String(round1(s.totals[0]))), h("span", { class: "muted" }, `lago final: ${Math.round(s.stock)}`)),
        h("div", { class: "compare-card is-best" }, h("small", null, "Se todos pescassem “o justo”"), h("strong", null, `${base.each} cada`), h("span", { class: "muted" }, `lago final: ${base.stock}`))
      ),
      table(),
      h("div", { class: "insight", html: config.lesson }),
      !s.quota && h("div", { class: "insight insight--soft" }, "E se houvesse uma regra comum? Jogue de novo com uma ", h("strong", null, "cota de pesca fiscalizada"), " e compare."),
      h("div", { class: "btn-row" },
        h("button", { type: "button", class: "btn btn--primary", onClick: () => newGame(true) }, "Jogar com cota fiscalizada"),
        h("button", { type: "button", class: "btn btn--ghost", onClick: () => newGame(false) }, "Jogar sem regras")
      )
    );
    complete({ total: round1(s.totals[0]), finalStock: Math.round(s.stock), quota: s.quota });
  }

  newGame(false);
}
