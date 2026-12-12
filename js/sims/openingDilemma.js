// js/sims/openingDilemma.js — Módulo 0: mini-desafio de abertura (a conta do restaurante).

import { h, simHeader, wait, put, add } from "../ui/dom.js";

const money = (v) => `R$ ${v.toFixed(0)}`;

export function mount(el, { config, complete }) {
  const body = h("div", { class: "sim-body" });
  add(el, simHeader("🍽️", config.title, config.story), body);

  function choose() {
    put(body, 
      h(
        "div",
        { class: "choice-grid choice-grid--2" },
        config.options.map((opt) =>
          h(
            "button",
            { type: "button", class: "choice-card", onClick: () => reveal(opt) },
            h("span", { class: "choice-icon", "aria-hidden": "true" }, opt.icon),
            h("strong", null, opt.label),
            h("span", { class: "choice-price" }, money(opt.price)),
            h("span", { class: "muted" }, opt.taste)
          )
        )
      )
    );
  }

  async function reveal(mine) {
    const friendOpt =
      Math.random() < config.friendExpensiveChance
        ? config.options.find((o) => o.id === "caro")
        : config.options.find((o) => o.id === "simples");
    put(body, h("p", { class: "sim-thinking" }, `${config.friendName} está escolhendo…`));
    await wait(900);

    const each = (mine.price + friendOpt.price) / 2;
    const diff = each - mine.price;
    const diffText =
      diff > 0
        ? `Você pagou ${money(diff)} a mais do que o seu próprio prato custou.`
        : diff < 0
          ? `Você pagou ${money(-diff)} a menos do que o seu próprio prato custou.`
          : "Você pagou exatamente o valor do seu prato.";

    put(body, 
      h(
        "div",
        { class: "reveal-row" },
        h("div", { class: "reveal-card reveal-card--a" }, h("small", null, "Você pediu"), h("span", { class: "choice-icon" }, mine.icon), h("strong", null, mine.label)),
        h("div", { class: "reveal-vs", "aria-hidden": "true" }, "+"),
        h("div", { class: "reveal-card reveal-card--b" }, h("small", null, `${config.friendName} pediu`), h("span", { class: "choice-icon" }, friendOpt.icon), h("strong", null, friendOpt.label))
      ),
      h(
        "div",
        { class: "result-banner" },
        h("p", { class: "result-big" }, `Conta total: ${money(mine.price + friendOpt.price)} → cada um paga ${money(each)}`),
        h("p", null, diffText)
      ),
      h("div", { class: "insight", html: config.reveal }),
      h("div", { class: "insight insight--soft", html: config.insight }),
      h("div", { class: "btn-row" }, h("button", { type: "button", class: "btn btn--ghost", onClick: choose }, "Jogar de novo"))
    );
    complete({ choice: mine.id, friend: friendOpt.id });
  }

  choose();
}
