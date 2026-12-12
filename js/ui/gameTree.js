// js/ui/gameTree.js
// Árvore de decisão para jogos sequenciais (desenhada só com HTML/CSS).
// Caminhos: "" = raiz; "1" = 2º ramo da raiz; "1.0" = 1º ramo do nó seguinte...

import { h, wait, put, add } from "./dom.js";
import { solveTree } from "../core/gameTheory.js";

export function createGameTree(tree, players, { unit = "", onEdge } = {}) {
  const edges = new Map(); // caminho do ramo → { li, btn }
  const nodes = new Map(); // caminho do nó → card
  const sideOf = (p) => (players[p].side === "B" ? "b" : "a");

  function renderNode(node, path) {
    const card = h(
      "div",
      { class: `gt-node gt-node--${sideOf(node.player)}` },
      h("span", { class: "gt-node-player" }, players[node.player].short || players[node.player].name),
      h("span", { class: "gt-node-label" }, node.label)
    );
    nodes.set(path, card);
    const list = h("ul", null);
    node.children.forEach((child, idx) => {
      const edgePath = path === "" ? String(idx) : `${path}.${idx}`;
      const btn = h(
        "button",
        { type: "button", class: `gt-edge gt-edge--${sideOf(node.player)}`, disabled: true, onClick: () => onEdge?.(edgePath) },
        child.action
      );
      const li = h("li", { class: "gt-branch" }, btn, child.payoff ? leaf(child.payoff) : renderNode(child.node, edgePath));
      edges.set(edgePath, { li, btn });
      add(list, li);
    });
    return h("div", { class: "gt-sub" }, card, list);
  }

  function leaf(payoff) {
    return h(
      "div",
      { class: "gt-leaf" },
      payoff.map((v, p) =>
        h(
          "span",
          { class: `gt-pay gt-pay--${sideOf(p)}` },
          h("small", null, players[p].short || players[p].name),
          h("strong", null, v > 0 ? `+${v}` : String(v))
        )
      )
    );
  }

  const el = h(
    "div",
    { class: "gt" },
    h("div", { class: "gt-scroll" }, h("div", { class: "gt-tree" }, renderNode(tree, ""))),
    unit && h("p", { class: "gt-unit" }, `Resultados em ${unit}: ${players.map((p) => p.short || p.name).join(" / ")}.`)
  );

  /** Deixa clicáveis apenas os ramos do nó em `path` (ou nenhum, se null). */
  function setClickable(path) {
    for (const [edgePath, { btn }] of edges) {
      const parent = edgePath.includes(".") ? edgePath.slice(0, edgePath.lastIndexOf(".")) : "";
      btn.disabled = path === null || parent !== path;
    }
    for (const [p, card] of nodes) card.classList.toggle("is-active", p === path);
  }

  function mark(edgePath, cls, on = true) {
    edges.get(edgePath)?.li.classList.toggle(cls, on);
  }

  function clearMarks() {
    for (const { li } of edges.values()) li.classList.remove("is-chosen", "is-best", "is-pruned");
    for (const card of nodes.values()) card.classList.remove("is-solving", "is-active");
  }

  /** Animação da indução reversa: resolve de baixo para cima, podando os ramos não escolhidos. */
  async function animateBackwardInduction(onStep) {
    const { best, order } = solveTree(tree);
    for (const path of order) {
      const node = nodes.get(path);
      node.classList.add("is-solving");
      await wait(500);
      const bestIdx = best.get(path);
      const nodeData = getNode(path);
      nodeData.children.forEach((_, idx) => {
        const ep = path === "" ? String(idx) : `${path}.${idx}`;
        mark(ep, idx === bestIdx ? "is-best" : "is-pruned");
      });
      onStep?.(path, bestIdx, nodeData);
      await wait(700);
      node.classList.remove("is-solving");
    }
    return solveTree(tree);
  }

  function getNode(path) {
    let node = tree;
    if (path === "") return node;
    for (const idx of path.split(".").map(Number)) node = node.children[idx].node;
    return node;
  }

  return { el, setClickable, mark, clearMarks, animateBackwardInduction, getNode };
}
