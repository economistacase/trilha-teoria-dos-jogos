// js/ui/payoffMatrix.js
// Matriz de payoff interativa (2x2 ou 3x3), baseada em clique/toque — nada depende de hover.
//
//   createPayoffMatrix(matrix, { mode, onComplete, showHeader })
//     mode "explore"  → clicar nas células, ver melhores respostas e revelar o equilíbrio
//     mode "findNash" → o usuário marca as células que acha que são equilíbrio e verifica
//   onComplete() é chamado quando o equilíbrio é revelado (explore) ou acertado (findNash).

import { h, pct, put, add } from "./dom.js";
import { bestResponsesA, bestResponsesB, nashCells, mixedEquilibrium, validateMatrix } from "../core/gameTheory.js";

const listNames = (names) =>
  names.length <= 1 ? names.join("") : `${names.slice(0, -1).join(", ")} ou ${names[names.length - 1]}`;

export function createPayoffMatrix(matrix, { mode = "explore", onComplete, showHeader = true } = {}) {
  validateMatrix(matrix);

  const A = matrix.playerA;
  const B = matrix.playerB;
  const rows = matrix.cells.length;
  const cols = matrix.cells[0].length;
  const brA = bestResponsesA(matrix);
  const brB = bestResponsesB(matrix);
  const nash = nashCells(matrix);
  const nashSet = new Set(nash.map(({ row, col }) => `${row},${col}`));

  const ui = { showA: false, showB: false, showNash: false, selected: null, marked: new Set(), solved: false };

  const root = h("section", {
    class: `pm pm--${rows}x${cols}`,
    style: { "--pa": A.color || "var(--a)", "--pb": B.color || "var(--b)" }
  });

  // ---------- Cabeçalho
  if (showHeader) {
    add(root, 
      h(
        "header",
        { class: "pm-head" },
        h(
          "div",
          { class: "pm-tags" },
          matrix.theme && h("span", { class: "chip" }, matrix.theme),
          matrix.concept && h("span", { class: "chip chip--soft" }, matrix.concept)
        ),
        h("h3", { class: "pm-title" }, matrix.title),
        matrix.description && h("p", { class: "pm-desc" }, matrix.description)
      )
    );
  }

  // ---------- Legenda
  add(root, 
    h(
      "div",
      { class: "pm-legend" },
      h("span", { class: "legend legend--a" }, h("i", { "aria-hidden": "true" }), `${A.name} (linhas)`),
      h("span", { class: "legend legend--b" }, h("i", { "aria-hidden": "true" }), `${B.name} (colunas)`)
    )
  );

  // ---------- Grade
  const grid = h("div", {
    class: "pm-grid",
    role: "group",
    "aria-label": `Matriz de payoff: ${matrix.title}`,
    style: { gridTemplateColumns: `minmax(5.5rem, auto) repeat(${cols}, minmax(0, 1fr))` }
  });
  add(grid, 
    h(
      "div",
      { class: "pm-corner", "aria-hidden": "true" },
      h("span", { class: "pm-corner-b" }, `${B.name} →`),
      h("span", { class: "pm-corner-a" }, `${A.name} ↓`)
    )
  );
  B.strategies.forEach((s) => add(grid, h("div", { class: "pm-colhead" }, s)));

  const cellButtons = [];
  matrix.cells.forEach((row, i) => {
    add(grid, h("div", { class: "pm-rowhead" }, A.strategies[i]));
    cellButtons[i] = [];
    row.forEach((cell, j) => {
      const btn = h(
        "button",
        {
          type: "button",
          class: "pm-cell",
          "aria-label": `${A.name}: ${A.strategies[i]}, ${B.name}: ${B.strategies[j]}. ${A.name} ${cell.labelA}, ${B.name} ${cell.labelB}.`,
          onClick: () => onCellClick(i, j)
        },
        h("span", { class: "pm-pay pm-pay--a" }, cell.labelA ?? cell.payoffA),
        h("span", { class: "pm-pay pm-pay--b" }, cell.labelB ?? cell.payoffB),
        h("span", { class: "pm-badge", "aria-hidden": "true" })
      );
      cellButtons[i][j] = btn;
      add(grid, btn);
    });
  });
  add(root, h("div", { class: "pm-scroll" }, grid));

  // ---------- Ferramentas
  const tools = h("div", { class: "pm-tools" });
  const explain = h("div", { class: "pm-explain", "aria-live": "polite" });
  add(root, tools, explain);

  const toggle = (label, cls, key) => {
    const b = h(
      "button",
      { type: "button", class: `btn btn--toggle ${cls}`, "aria-pressed": "false", onClick: () => {
        ui[key] = !ui[key];
        b.setAttribute("aria-pressed", String(ui[key]));
        render();
        if (key === "showNash" && ui.showNash) revealNash();
      } },
      label
    );
    return b;
  };

  if (mode === "explore") {
    add(tools, 
      toggle(`Melhor resposta: ${A.name}`, "btn--a", "showA"),
      toggle(`Melhor resposta: ${B.name}`, "btn--b", "showB"),
      toggle("Revelar Equilíbrio de Nash", "btn--nash", "showNash")
    );
    add(explain, hint("Clique (ou toque) em uma célula para ver a explicação."));
  } else {
    const check = h("button", { type: "button", class: "btn btn--primary", onClick: verify }, "Verificar");
    const reset = h("button", { type: "button", class: "btn btn--ghost", onClick: () => { ui.marked.clear(); ui.selected = null; render(); put(explain, hint("Marque as células e clique em Verificar.")); } }, "Limpar");
    add(tools, check, reset);
    add(explain, hint("Clique nas células para marcá-las como equilíbrio. Clique de novo para desmarcar."));
  }

  function hint(text) {
    return h("p", { class: "pm-hint" }, text);
  }

  function onCellClick(i, j) {
    if (mode === "findNash" && !ui.solved) {
      const key = `${i},${j}`;
      ui.marked.has(key) ? ui.marked.delete(key) : ui.marked.add(key);
    }
    ui.selected = { row: i, col: j };
    render();
    if (mode === "explore" || ui.solved) explainCell(i, j);
  }

  function explainCell(i, j) {
    const cell = matrix.cells[i][j];
    const bestRowsForCol = [...brA[j]].map((r) => A.strategies[r]);
    const bestColsForRow = [...brB[i]].map((c) => B.strategies[c]);
    const isNash = nashSet.has(`${i},${j}`);

    const deviations = [];
    if (!brA[j].has(i)) {
      const r = [...brA[j]][0];
      deviations.push(`${A.name} ganharia trocando para “${A.strategies[r]}” (${cell.labelA} → ${matrix.cells[r][j].labelA}).`);
    }
    if (!brB[i].has(j)) {
      const c = [...brB[i]][0];
      deviations.push(`${B.name} ganharia trocando para “${B.strategies[c]}” (${cell.labelB} → ${matrix.cells[i][c].labelB}).`);
    }

    put(explain, 
      h(
        "div",
        { class: "pm-explain-card" },
        h(
          "p",
          { class: "pm-explain-title" },
          h("span", { class: "tag-a" }, A.strategies[i]),
          " × ",
          h("span", { class: "tag-b" }, B.strategies[j])
        ),
        h("p", null, cell.explanation || ""),
        h(
          "ul",
          { class: "pm-reasoning" },
          h("li", null, `Se ${B.name} escolher “${B.strategies[j]}”, a melhor resposta de ${A.name} é `, h("strong", { class: "tag-a" }, listNames(bestRowsForCol)), "."),
          h("li", null, `Se ${A.name} escolher “${A.strategies[i]}”, a melhor resposta de ${B.name} é `, h("strong", { class: "tag-b" }, listNames(bestColsForRow)), ".")
        ),
        isNash
          ? h("p", { class: "pm-verdict pm-verdict--nash" }, "⚖️ Equilíbrio de Nash: ninguém ganha mudando sozinho.")
          : h("p", { class: "pm-verdict" }, "↔️ Não é equilíbrio: ", deviations.join(" "))
      )
    );
  }

  function revealNash() {
    if (nash.length) {
      const names = nash.map(({ row, col }) => `“${A.strategies[row]} × ${B.strategies[col]}”`);
      put(explain, 
        h(
          "div",
          { class: "pm-explain-card pm-explain-card--nash" },
          h("p", { class: "pm-explain-title" }, nash.length > 1 ? `⚖️ ${nash.length} Equilíbrios de Nash` : "⚖️ Equilíbrio de Nash"),
          h("p", null, `${listNames(names)}: ${nash.length > 1 ? "nessas células" : "nessa célula"}, as melhores respostas dos dois jogadores se encontram. Ninguém se arrepende sozinho.`),
          nash.length > 1 && h("p", null, "Quando há mais de um equilíbrio, a teoria não diz qual vai acontecer — costumes, comunicação e expectativas decidem.")
        )
      );
    } else {
      const mixed = mixedEquilibrium(matrix);
      put(explain, 
        h(
          "div",
          { class: "pm-explain-card pm-explain-card--nash" },
          h("p", { class: "pm-explain-title" }, "🔄 Nenhuma célula é estável!"),
          h("p", null, "Em toda célula, pelo menos um jogador ganharia mudando sozinho. O equilíbrio aqui está em variar as escolhas de forma imprevisível: uma estratégia mista."),
          mixed &&
            h(
              "div",
              { class: "pm-mixed" },
              mixRow(A, mixed.pA, "a"),
              mixRow(B, mixed.pB, "b")
            )
        )
      );
    }
    onComplete?.();
  }

  function mixRow(player, probs, side) {
    return h(
      "div",
      { class: `pm-mix pm-mix--${side}` },
      h("span", { class: "pm-mix-name" }, player.name),
      h(
        "div",
        { class: "pm-mix-bars" },
        player.strategies.map((s, k) =>
          h("div", { class: "pm-mix-bar", style: { flexGrow: String(Math.max(probs[k], 0.02)) }, title: `${s}: ${pct(probs[k])}` }, pct(probs[k]))
        )
      ),
      h("span", { class: "pm-mix-legend" }, player.strategies.map((s, k) => `${s} ${pct(probs[k])}`).join(" · "))
    );
  }

  function verify() {
    const correct = ui.marked.size === nashSet.size && [...ui.marked].every((k) => nashSet.has(k));
    if (correct) {
      ui.solved = true;
      ui.showNash = true;
      render();
      put(explain, 
        h(
          "div",
          { class: "pm-explain-card pm-explain-card--ok" },
          h("p", { class: "pm-explain-title" }, "✅ Perfeito!"),
          h("p", null, nash.length === 1 ? "Você encontrou o único equilíbrio." : `Você encontrou os ${nash.length} equilíbrios.`, " Agora clique em qualquer célula para revisar o raciocínio.")
        )
      );
      onComplete?.({ found: true });
      return;
    }
    const missing = [...nashSet].filter((k) => !ui.marked.has(k)).length;
    const extra = [...ui.marked].filter((k) => !nashSet.has(k)).length;
    const parts = [];
    if (extra) parts.push(`${extra} ${extra > 1 ? "células marcadas não são equilíbrio" : "célula marcada não é equilíbrio"}`);
    if (missing) parts.push(`${missing > 1 ? `faltam ${missing} equilíbrios` : "falta 1 equilíbrio"}`);
    put(explain, 
      h(
        "div",
        { class: "pm-explain-card pm-explain-card--bad" },
        h("p", { class: "pm-explain-title" }, "Quase!"),
        h("p", null, `${parts.join(" e ")}. Para cada célula, pergunte: algum jogador ganharia mudando sozinho? Se sim, não é equilíbrio.`)
      )
    );
  }

  function render() {
    for (let i = 0; i < rows; i++)
      for (let j = 0; j < cols; j++) {
        const btn = cellButtons[i][j];
        const key = `${i},${j}`;
        const isSel = ui.selected && ui.selected.row === i && ui.selected.col === j;
        btn.classList.toggle("is-selected", Boolean(isSel));
        btn.classList.toggle("is-br-a", ui.showA && brA[j].has(i));
        btn.classList.toggle("is-br-b", ui.showB && brB[i].has(j));
        btn.classList.toggle("is-nash", ui.showNash && nashSet.has(key));
        btn.classList.toggle("is-marked", mode === "findNash" && ui.marked.has(key));
        btn.setAttribute("aria-pressed", String(mode === "findNash" ? ui.marked.has(key) : Boolean(isSel)));
      }
  }

  render();
  return { el: root };
}
