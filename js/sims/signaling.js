// js/sims/signaling.js — Módulo 3: sinalização e informação assimétrica (feirão de carros usados).

import { h, simHeader, shuffle, wait, put, add } from "../ui/dom.js";

export function mount(el, { config, store, complete }) {
  const body = h("div", { class: "sim-body" });
  add(el, simHeader("🚗", config.title, config.intro), body);

  let cars;
  let k;
  let money;
  let correct;
  let log;

  function start() {
    cars = shuffle(config.cars);
    k = 0;
    money = 0;
    correct = 0;
    log = [];
    show();
  }

  const signalChip = (id) => {
    const s = config.signals[id];
    return h("li", { class: "signal" }, h("span", { "aria-hidden": "true" }, s.icon), s.label);
  };

  function show(last) {
    const car = cars[k];
    put(body, 
      h("div", { class: "scoreboard" },
        h("div", null, h("small", null, "Anúncio"), h("strong", null, `${k + 1}/${cars.length}`)),
        h("div", null, h("small", null, "Seu saldo"), h("strong", { class: money >= 0 ? "tag-ok" : "tag-bad" }, `${money >= 0 ? "+" : ""}${money}`))
      ),
      h("p", { class: "muted small" }, `Comprar um carro bom: +${config.payoffs.buyGood} · comprar uma bomba: ${config.payoffs.buyBad} · passar: ${config.payoffs.pass}.`),
      last && h("div", { class: `round-result ${last.ok ? "is-ok" : "is-bad"}`, "aria-live": "polite" }, last.text),
      h("article", { class: "ad-card" },
        h("div", { class: "ad-head" }, h("span", { class: "ad-icon", "aria-hidden": "true" }, "🚘"), h("div", null, h("h4", null, car.name), h("span", { class: "muted" }, car.price))),
        h("p", { class: "small muted" }, "O que o anúncio oferece:"),
        h("ul", { class: "signals" }, car.signals.map(signalChip))
      ),
      h("div", { class: "btn-row btn-row--big" },
        h("button", { type: "button", class: "btn btn--big btn--coop", onClick: () => decide(true) }, "✅ Comprar"),
        h("button", { type: "button", class: "btn btn--big btn--ghost", onClick: () => decide(false) }, "🚶 Passar")
      )
    );
  }

  async function decide(buy) {
    body.querySelectorAll(".btn--big").forEach((b) => (b.disabled = true));
    const car = cars[k];
    const gain = buy ? (car.good ? config.payoffs.buyGood : config.payoffs.buyBad) : config.payoffs.pass;
    const ok = buy === car.good;
    money += gain;
    if (ok) correct++;
    log.push({ car, buy, ok });
    await wait(300);
    const text = car.good
      ? buy ? `Ótima compra! O ${car.name} estava impecável (+${gain}).` : `Você deixou passar um carro bom. Nada perdido, mas nada ganho.`
      : buy ? `Era uma bomba! O ${car.name} escondia defeitos (${gain}).` : `Boa! O ${car.name} era uma bomba, e você escapou.`;
    k++;
    k >= cars.length ? finish({ ok, text }) : show({ ok, text });
  }

  function finish(last) {
    const ids = Object.keys(config.signals);
    const stats = ids.map((id) => ({
      id,
      ...config.signals[id],
      good: config.cars.filter((c) => c.good && c.signals.includes(id)).length,
      bad: config.cars.filter((c) => !c.good && c.signals.includes(id)).length
    }));
    if (correct >= config.badgeThreshold) store.unlockAchievement("detector-de-blefe");

    put(body, 
      h("div", { class: `round-result ${last.ok ? "is-ok" : "is-bad"}` }, last.text),
      h("div", { class: "result-banner" },
        h("p", { class: "result-big" }, `Você acertou ${correct} de ${cars.length} decisões · saldo ${money >= 0 ? "+" : ""}${money}`),
        h("p", null, "Veja agora em quais carros cada sinal apareceu:")
      ),
      h("table", { class: "history-table signal-table" },
        h("thead", null, h("tr", null, h("th", null, "Sinal"), h("th", null, "Tipo"), h("th", null, "Em carros bons"), h("th", null, "Em bombas"))),
        h("tbody", null,
          stats.map((s) =>
            h("tr", null,
              h("td", null, `${s.icon} ${s.label}`),
              h("td", null, h("span", { class: `chip ${s.costly ? "chip--ok" : "chip--bad"}` }, s.costly ? "caro" : "barato")),
              h("td", null, String(s.good)),
              h("td", null, String(s.bad))
            )
          )
        )
      ),
      h("div", { class: "insight", html: config.lesson }),
      h("div", { class: "btn-row" }, h("button", { type: "button", class: "btn btn--ghost", onClick: start }, "Jogar de novo"))
    );
    complete({ correct, money });
  }

  start();
}
