// js/sims/index.js
// Registro das simulações. Cada módulo exporta `mount(el, ctx)`, onde
//   ctx = { config, store, complete(result) }
// e pode retornar uma função de limpeza. Os módulos são carregados sob demanda.

const registry = {
  "opening-dilemma": () => import("./openingDilemma.js"),
  "prisoners-dilemma": () => import("./prisonersDilemma.js"),
  coordination: () => import("./coordination.js"),
  "penalty-kick": () => import("./penaltyKick.js"),
  "sequential-entry": () => import("./sequentialEntry.js"),
  commons: () => import("./commons.js"),
  "repeated-game": () => import("./repeatedGame.js"),
  signaling: () => import("./signaling.js"),
  commitment: () => import("./commitment.js"),
  "final-challenge": () => import("./finalChallenge.js")
};

export async function loadSim(id) {
  const loader = registry[id];
  if (!loader) throw new Error(`Simulação desconhecida: ${id}`);
  return loader();
}
