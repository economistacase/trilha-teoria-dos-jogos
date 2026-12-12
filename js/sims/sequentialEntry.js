// js/sims/sequentialEntry.js — Módulo 2: jogo sequencial (entrada no mercado) + indução reversa.

import { h, simHeader, wait, put, add } from "../ui/dom.js";
import { createGameTree } from "../ui/gameTree.js";
import { solveTree } from "../core/gameTheory.js";
import { narrateStep, getEdgeChild } from "./treeHelpers.js";

export function mount(el, { config, store, complete }) {
  const { players, tree } = config;
  const body = h("div", { class: "sim-body" });
  add(el, 
    simHeader("🥖", "Abrir ou não abrir a padaria?", `Você é a <span class="tag-a">${players[0].name}</span>. A <span class="tag-b">${players[1].name}</span> já domina o bairro.`),
    body
  );

  let view;
  let analysed = false;

  function start() {
    view = createGameTree(tree, players, { unit: config.unit, onEdge });
    const status = h("div", { class: "tree-status", "aria-live": "polite" },
      h("p", null, "Clique em um ramo azul para decidir.")
    );
    put(body, 
      h("blockquote", { class: "threat" }, h("span", { class: "tag-b" }, `${players[1].name}: `), config.threat),
      view.el,
      status
    );
    view.setClickable("");
  }

  async function onEdge(edgePath) {
    view.setClickable(null);
    view.mark(edgePath, "is-chosen");
    const status = body.querySelector(".tree-status");
    const child = getEdgeChild(tree, edgePath);
    let final = child.payoff;

    if (!final) {
      put(status, h("p", { class: "sim-thinking" }, `A ${players[1].name} está decidindo como reagir…`));
      await wait(1000);
      const { best } = solveTree(child.node);
      const idx = best.get("");
      view.mark(`${edgePath}.${idx}`, "is-chosen");
      final = child.node.children[idx].payoff;
      put(status, 
        h("p", null, h("strong", { class: "tag-b" }, `${players[1].name}: `), `“${child.node.children[idx].action}”. Apesar da ameaça, ela não cumpriu.`)
      );
    } else {
      put(status, h("p", null, "Você preferiu não arriscar."));
    }

    add(status, 
      h("p", { class: "result-big" }, `Resultado: ${players[0].short} ${final[0] > 0 ? "+" : ""}${final[0]} · ${players[1].short} +${final[1]}`),
      h("div", { class: "btn-row" },
        h("button", { type: "button", class: "btn btn--primary", onClick: analyse }, "🔍 Analisar de trás para frente"),
        h("button", { type: "button", class: "btn btn--ghost", onClick: start }, "Jogar de novo")
      )
    );
  }

  async function analyse() {
    const status = body.querySelector(".tree-status");
    status.querySelectorAll("button").forEach((b) => (b.disabled = true));
    view.clearMarks();
    const steps = h("ol", { class: "bi-steps" });
    put(status, h("p", null, h("strong", null, "Indução reversa: "), "começamos pela última decisão e voltamos até a primeira."), steps);
    await view.animateBackwardInduction((path, bestIdx, node) => add(steps, narrateStep(players, node, bestIdx)));
    add(status, 
      h("div", { class: "insight", html: config.lesson }),
      h("div", { class: "insight insight--soft", html: config.simultaneousNote }),
      h("div", { class: "btn-row" }, h("button", { type: "button", class: "btn btn--ghost", onClick: start }, "Jogar de novo"))
    );
    if (!analysed) {
      analysed = true;
      store.unlockAchievement("pensa-de-tras-pra-frente");
      complete({ analysed: true });
    }
  }

  start();
}
