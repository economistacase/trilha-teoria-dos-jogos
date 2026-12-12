// js/sims/treeHelpers.js — utilidades compartilhadas pelas simulações de árvore (sequencial e compromisso).

import { h } from "../ui/dom.js";
import { solveTree } from "../core/gameTheory.js";

export const childValue = (child) => child.payoff || solveTree(child.node).payoff;

/** Frase explicando a escolha racional num nó, para a narração da indução reversa. */
export function narrateStep(players, node, bestIdx) {
  const who = players[node.player].short || players[node.player].name;
  const parts = node.children.map((c, k) => {
    const v = childValue(c)[node.player];
    return k === bestIdx ? h("strong", null, `“${c.action}” (${v})`) : `“${c.action}” (${v})`;
  });
  const joined = parts.flatMap((p, k) => (k ? [" vs. ", p] : [p]));
  return h("li", null, h("span", { class: `tag-${players[node.player].side === "B" ? "b" : "a"}` }, who), ": compara ", ...joined, " → escolhe a melhor para si.");
}

export function getEdgeChild(tree, edgePath) {
  let node = tree;
  const idxs = edgePath.split(".").map(Number);
  let child;
  for (const idx of idxs) {
    child = node.children[idx];
    node = child.node;
  }
  return child;
}

export const parentPath = (edgePath) => (edgePath.includes(".") ? edgePath.slice(0, edgePath.lastIndexOf(".")) : "");
