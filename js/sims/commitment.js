// js/sims/commitment.js — Módulo 3: compromisso crível ("queimar os navios").

import { h, simHeader, wait, put, add } from "../ui/dom.js";
import { createGameTree } from "../ui/gameTree.js";
import { solveTree } from "../core/gameTheory.js";
import { narrateStep, getEdgeChild, parentPath } from "./treeHelpers.js";

export function mount(el, { config, store, complete }) {
  const { players, tree } = config;
  const body = h("div", { class: "sim-body" });
  add(el, 
    simHeader("🔥", "Queimar os navios?", `Agora você é a <span class="tag-b">${players[1].name.replace(" (você)", "")}</span>. Antes de a Padaria Nova decidir, você pode só ameaçar… ou se amarrar a um compromisso.`),
    body
  );

  const tried = {}; // índice da escolha inicial → resultado da Rede
  let view;
  let status;
  let done = false;

  function start() {
    view = createGameTree(tree, players, { unit: config.unit, onEdge });
    status = h("div", { class: "tree-status", "aria-live": "polite" }, h("p", null, "Clique em um ramo rosa para fazer a primeira jogada."));
    put(body, h("div", { class: "insight insight--soft", html: config.commitmentExplainer }), view.el, status);
    view.setClickable("");
  }

  async function onEdge(edgePath) {
    view.setClickable(null);
    view.mark(edgePath, "is-chosen");
    const child = getEdgeChild(tree, edgePath);

    // Decisão da Rede depois da entrada (nó do usuário, 3º nível)?
    if (child.payoff) return result(edgePath, child.payoff);

    // Primeira jogada da Rede → a Nova responde pensando de trás para frente.
    put(status, h("p", { class: "sim-thinking" }, "A Padaria Nova está pensando no que você faria depois…"));
    await wait(1100);
    const { best } = solveTree(child.node);
    const idx = best.get("");
    const novaEdge = `${edgePath}.${idx}`;
    view.mark(novaEdge, "is-chosen");
    const novaChild = child.node.children[idx];

    if (novaChild.payoff) {
      put(status, h("p", null, h("strong", { class: "tag-a" }, "Padaria Nova: "), `“${novaChild.action}”. Ela concluiu que a sua ameaça é para valer.`));
      return result(novaEdge, novaChild.payoff);
    }
    put(status, 
      h("p", null, h("strong", { class: "tag-a" }, "Padaria Nova: "), `“${novaChild.action}”! Ela aposta que você não vai cumprir a ameaça.`),
      h("p", { class: "sim-prompt" }, "E agora, Rede? Escolha sua reação na árvore (ramos rosa).")
    );
    view.setClickable(novaEdge);
  }

  function result(edgePath, payoff) {
    const rootIdx = Number(edgePath.split(".")[0]);
    tried[rootIdx] = payoff[1];
    const triedBoth = Object.keys(tried).length === tree.children.length;
    const reacted = edgePath.split(".").length === 3 ? getEdgeChild(tree, edgePath).action : null;
    const temptation =
      reacted && rootIdx === 0 && payoff[1] === Math.max(...getEdgeChild(tree, parentPath(edgePath)).node.children.map((c) => c.payoff[1]));

    add(status, 
      h("p", { class: "result-big" }, `Resultado: Nova ${payoff[0] > 0 ? "+" : ""}${payoff[0]} · Rede +${payoff[1]}`),
      temptation && h("p", { class: "muted" }, "Repare: na hora H, você mesmo preferiu não cumprir a ameaça. A Nova já sabia disso."),
      !triedBoth && h("p", { class: "muted" }, "Agora experimente a outra jogada inicial e compare."),
      triedBoth &&
        h("div", { class: "compare-grid" },
          tree.children.map((c, k) => h("div", { class: `compare-card ${tried[k] === Math.max(...Object.values(tried)) ? "is-best" : ""}` }, h("small", null, c.action), h("strong", null, `Rede +${tried[k]}`)))
        ),
      h("div", { class: "btn-row" },
        h("button", { type: "button", class: "btn btn--primary", onClick: analyse }, "🔍 Ver a análise completa"),
        h("button", { type: "button", class: "btn btn--ghost", onClick: start }, triedBoth ? "Jogar de novo" : "Tentar a outra jogada")
      )
    );
  }

  async function analyse() {
    status.querySelectorAll("button").forEach((b) => (b.disabled = true));
    view.clearMarks();
    view.setClickable(null);
    const steps = h("ol", { class: "bi-steps" });
    put(status, h("p", null, h("strong", null, "Indução reversa: "), "da última decisão para a primeira."), steps);
    await view.animateBackwardInduction((path, bestIdx, node) => add(steps, narrateStep(players, node, bestIdx)));
    add(status, 
      h("div", { class: "insight", html: config.lesson }),
      h("div", { class: "btn-row" }, h("button", { type: "button", class: "btn btn--ghost", onClick: start }, "Jogar de novo"))
    );
    if (!done) {
      done = true;
      store.unlockAchievement("pensa-de-tras-pra-frente");
      complete({ analysed: true });
    }
  }

  start();
}
