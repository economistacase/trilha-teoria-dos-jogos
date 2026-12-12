// js/core/trail.js
// Regras da trilha: desbloqueio, progresso por módulo e geral, medalhas de módulo.
// Funções puras sobre (modules, store) — reutilizáveis em qualquer interface.

import { modules } from "../../data/modules.js";
import { ranks } from "../../data/achievements.js";
import { store } from "./store.js";
import { track } from "./registration.js";

export function moduleIndex(moduleId) {
  return modules.findIndex((m) => m.id === moduleId);
}

export function isModuleComplete(mod) {
  return mod.steps.every((s) => store.isStepComplete(s.id));
}

export function isModuleUnlocked(mod) {
  if (store.state.settings.unlockAll) return true;
  const i = moduleIndex(mod.id);
  return i <= 0 || isModuleComplete(modules[i - 1]);
}

export function isStepUnlocked(mod, stepIndex) {
  if (!isModuleUnlocked(mod)) return false;
  if (store.state.settings.unlockAll || stepIndex === 0) return true;
  const prev = mod.steps[stepIndex - 1];
  return store.isStepComplete(prev.id) || store.isStepComplete(mod.steps[stepIndex].id);
}

export function moduleProgress(mod) {
  const done = mod.steps.filter((s) => store.isStepComplete(s.id)).length;
  return { done, total: mod.steps.length, ratio: done / mod.steps.length };
}

export function overallProgress() {
  let done = 0;
  let total = 0;
  for (const m of modules) {
    const p = moduleProgress(m);
    done += p.done;
    total += p.total;
  }
  return { done, total, ratio: total ? done / total : 0 };
}

/** Primeira etapa não concluída da trilha (para o botão "Continuar"). */
export function nextStep() {
  for (const m of modules) {
    if (!isModuleUnlocked(m)) break;
    const i = m.steps.findIndex((s) => !store.isStepComplete(s.id));
    if (i !== -1) return { module: m, stepIndex: i };
  }
  return null;
}

export function currentRank(points = store.state.points) {
  let rank = ranks[0];
  let next = null;
  for (const r of ranks) {
    if (points >= r.min) rank = r;
    else {
      next = r;
      break;
    }
  }
  return { rank, next };
}

/**
 * Conclui uma etapa e dispara as medalhas derivadas.
 * Retorna { moduleJustCompleted, trailJustCompleted }.
 */
export function completeStep(mod, stepIndex) {
  const step = mod.steps[stepIndex];
  const wasModuleComplete = isModuleComplete(mod);
  store.completeStep(step.id);
  store.unlockAchievement("primeiro-passo");

  const moduleJustCompleted = !wasModuleComplete && isModuleComplete(mod);
  if (moduleJustCompleted) {
    store.unlockAchievement(mod.id);
    track("modulo_concluido", `Módulo ${mod.number}: ${mod.title}`, store.state.points);
  }

  const trailComplete = modules.every(isModuleComplete);
  if (trailComplete && store.unlockAchievement("mestre-dos-jogos")) {
    track("trilha_concluida", "Todos os módulos", store.state.points);
  }

  return { moduleJustCompleted, trailJustCompleted: moduleJustCompleted && trailComplete };
}
