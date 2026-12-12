// js/core/gameTheory.js
// Cálculos de Teoria dos Jogos usados pelos componentes. Sem DOM.
// Matrizes seguem o formato de data/matrices.js: cells[linha][coluna] = { payoffA, payoffB }.

const range = (n) => [...Array(n).keys()];

/** Para cada coluna j (escolha de B), as linhas que maximizam o payoff de A. */
export function bestResponsesA(matrix) {
  const rows = matrix.cells.length;
  const cols = matrix.cells[0].length;
  return range(cols).map((j) => {
    const max = Math.max(...range(rows).map((i) => matrix.cells[i][j].payoffA));
    return new Set(range(rows).filter((i) => matrix.cells[i][j].payoffA === max));
  });
}

/** Para cada linha i (escolha de A), as colunas que maximizam o payoff de B. */
export function bestResponsesB(matrix) {
  const cols = matrix.cells[0].length;
  return matrix.cells.map((row) => {
    const max = Math.max(...row.map((c) => c.payoffB));
    return new Set(range(cols).filter((j) => row[j].payoffB === max));
  });
}

/** Células que são Equilíbrio de Nash em estratégias puras: [{ row, col }]. */
export function nashCells(matrix) {
  const brA = bestResponsesA(matrix);
  const brB = bestResponsesB(matrix);
  const out = [];
  matrix.cells.forEach((row, i) =>
    row.forEach((_, j) => {
      if (brA[j].has(i) && brB[i].has(j)) out.push({ row: i, col: j });
    })
  );
  return out;
}

/** Índice da estratégia estritamente dominante de um jogador ("A" ou "B"), ou null. */
export function dominantStrategy(matrix, player) {
  const cells = matrix.cells;
  const rows = cells.length;
  const cols = cells[0].length;
  if (player === "A") {
    return (
      range(rows).find((i) =>
        range(rows).every((k) => k === i || range(cols).every((j) => cells[i][j].payoffA > cells[k][j].payoffA))
      ) ?? null
    );
  }
  return (
    range(cols).find((j) =>
      range(cols).every((k) => k === j || range(rows).every((i) => cells[i][j].payoffB > cells[i][k].payoffB))
    ) ?? null
  );
}

/** Resolve Ax = b por eliminação de Gauss. Retorna null se o sistema for singular. */
function solveLinear(A, b) {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let c = 0; c < n; c++) {
    let pivot = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[pivot][c])) pivot = r;
    if (Math.abs(M[pivot][c]) < 1e-12) return null;
    [M[c], M[pivot]] = [M[pivot], M[c]];
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = M[r][c] / M[c][c];
      for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
    }
  }
  return M.map((row, i) => row[n] / row[i]);
}

/**
 * Equilíbrio em estratégias mistas com suporte completo (matriz quadrada).
 * Retorna { pA, pB, valueA, valueB } ou null se não existir com todas as opções em uso.
 *  - pA: probabilidades de cada linha (A mistura para deixar B indiferente)
 *  - pB: probabilidades de cada coluna
 */
export function mixedEquilibrium(matrix) {
  const n = matrix.cells.length;
  if (n !== matrix.cells[0].length) return null;
  const A = matrix.cells.map((r) => r.map((c) => c.payoffA));
  const B = matrix.cells.map((r) => r.map((c) => c.payoffB));

  // pA: para cada coluna j>0, Σ_i p_i (B[i][j] − B[i][0]) = 0 ; Σ p_i = 1
  const sysA = range(n - 1).map((j) => range(n).map((i) => B[i][j + 1] - B[i][0]));
  sysA.push(range(n).map(() => 1));
  const pA = solveLinear(sysA, [...range(n - 1).map(() => 0), 1]);

  // pB: para cada linha i>0, Σ_j q_j (A[i][j] − A[0][j]) = 0 ; Σ q_j = 1
  const sysB = range(n - 1).map((i) => range(n).map((j) => A[i + 1][j] - A[0][j]));
  sysB.push(range(n).map(() => 1));
  const pB = solveLinear(sysB, [...range(n - 1).map(() => 0), 1]);

  if (!pA || !pB || [...pA, ...pB].some((p) => p < -1e-9)) return null;
  let valueA = 0;
  let valueB = 0;
  for (const i of range(n))
    for (const j of range(n)) {
      valueA += pA[i] * pB[j] * A[i][j];
      valueB += pA[i] * pB[j] * B[i][j];
    }
  return { pA, pB, valueA, valueB };
}

/** Compara o campo `isNash` dos dados com o cálculo real e avisa no console. */
export function validateMatrix(matrix) {
  const computed = new Set(nashCells(matrix).map(({ row, col }) => `${row},${col}`));
  const problems = [];
  matrix.cells.forEach((row, i) =>
    row.forEach((cell, j) => {
      if (Boolean(cell.isNash) !== computed.has(`${i},${j}`)) problems.push(`[${i},${j}]`);
    })
  );
  if (problems.length) {
    console.warn(
      `[matriz ${matrix.id}] O campo isNash não bate com o cálculo nas células ${problems.join(", ")}. ` +
        "A interface usa o cálculo; revise data/matrices.js."
    );
  }
  return problems.length === 0;
}

/**
 * Indução reversa numa árvore sequencial.
 * Nó: { player: 0|1, label, children: [{ action, payoff?: [p0, p1], node?: Nó }] }
 * Retorna { payoff, best: Map(caminho → índice do filho escolhido), order: caminhos do fundo para a raiz }.
 * Caminho = índices dos filhos separados por "." ("" = raiz, "1" = 2º filho da raiz...).
 */
export function solveTree(node, path = "", acc = { best: new Map(), order: [] }) {
  let bestIdx = 0;
  let bestPayoff = null;
  node.children.forEach((child, idx) => {
    const childPath = path === "" ? String(idx) : `${path}.${idx}`;
    const payoff = child.payoff || solveTree(child.node, childPath, acc).payoff;
    if (!bestPayoff || payoff[node.player] > bestPayoff[node.player]) {
      bestPayoff = payoff;
      bestIdx = idx;
    }
  });
  acc.best.set(path, bestIdx);
  acc.order.push(path);
  return { payoff: bestPayoff, best: acc.best, order: acc.order };
}

/** Caminho de equilíbrio (lista de caminhos de arestas escolhidas) a partir da raiz. */
export function equilibriumPath(tree, best) {
  const edges = [];
  let node = tree;
  let path = "";
  while (node) {
    const idx = best.get(path);
    const edge = path === "" ? String(idx) : `${path}.${idx}`;
    edges.push(edge);
    const child = node.children[idx];
    node = child.node || null;
    path = edge;
  }
  return edges;
}

/** Sorteia uma opção a partir de pesos { id: prob }. */
export function weightedPick(weights, rnd = Math.random) {
  const entries = Object.entries(weights);
  const total = entries.reduce((s, [, w]) => s + w, 0);
  let r = rnd() * total;
  for (const [k, w] of entries) {
    if ((r -= w) <= 0) return k;
  }
  return entries[entries.length - 1][0];
}
