// js/core/store.js
// Estado do progresso do usuário, sem nenhuma dependência de DOM.
// Emite eventos: "change" (qualquer alteração) e "achievement" (medalha nova).

import { storage } from "./storage.js";
import { points as POINTS, getAchievement } from "../../data/achievements.js";

const VERSION = 1;

const freshState = () => ({
  version: VERSION,
  completedSteps: {}, // stepId -> timestamp
  awards: {}, // chave única -> pontos (evita pontuar duas vezes a mesma coisa)
  points: 0,
  quiz: {}, // questionId -> { chosen, correct, firstTry }
  sims: {}, // simId -> dados livres da simulação (resultado, histórico...)
  achievements: {}, // achievementId -> timestamp
  settings: { unlockAll: false },
  lastVisited: null, // { moduleId, stepIndex }
  owner: null // e-mail de quem fez este progresso (evita misturar pessoas no mesmo navegador)
});

const earliest = (a, b) => (a && b ? Math.min(a, b) : a || b);

class ProgressStore extends EventTarget {
  constructor() {
    super();
    this.state = freshState();
  }

  async init() {
    const saved = await storage.load();
    if (saved && saved.version === VERSION) {
      this.state = { ...freshState(), ...saved, settings: { ...freshState().settings, ...saved.settings } };
    }
    return this.state;
  }

  _commit() {
    storage.save(this.state);
    this.dispatchEvent(new CustomEvent("change", { detail: this.state }));
  }

  /** Soma pontos uma única vez por `key`. Retorna true se pontuou. */
  award(key, amount) {
    if (this.state.awards[key] !== undefined) return false;
    this.state.awards[key] = amount;
    this.state.points += amount;
    this._commit();
    return true;
  }

  isStepComplete(stepId) {
    return Boolean(this.state.completedSteps[stepId]);
  }

  completeStep(stepId) {
    if (this.isStepComplete(stepId)) return false;
    this.state.completedSteps[stepId] = Date.now();
    this.award(`step:${stepId}`, POINTS.step);
    this._commit();
    return true;
  }

  getQuizAnswer(questionId) {
    return this.state.quiz[questionId] || null;
  }

  /** Registra uma resposta. Só a primeira tentativa vale pontos. */
  answerQuiz(questionId, chosen, correct) {
    const prev = this.state.quiz[questionId];
    const firstTry = prev ? prev.firstTry : correct;
    this.state.quiz[questionId] = { chosen, correct, firstTry };
    if (!prev && correct) this.award(`quiz:${questionId}`, POINTS.quizCorrect);
    this._commit();
  }

  getSim(simId) {
    return this.state.sims[simId] || null;
  }

  /** Mescla dados na memória da simulação. */
  updateSim(simId, patch) {
    this.state.sims[simId] = { ...(this.state.sims[simId] || {}), ...patch };
    this._commit();
  }

  completeSim(simId, result = {}) {
    this.updateSim(simId, { completed: true, result, completedAt: Date.now() });
    this.award(`sim:${simId}`, POINTS.sim);
  }

  isSimComplete(simId) {
    return Boolean(this.state.sims[simId]?.completed);
  }

  hasAchievement(id) {
    return Boolean(this.state.achievements[id]);
  }

  unlockAchievement(id) {
    if (this.hasAchievement(id)) return false;
    const meta = getAchievement(id);
    if (!meta) {
      console.warn(`[store] Medalha desconhecida: ${id}`);
      return false;
    }
    this.state.achievements[id] = Date.now();
    this.award(`ach:${id}`, POINTS.achievement);
    this._commit();
    this.dispatchEvent(new CustomEvent("achievement", { detail: meta }));
    return true;
  }

  setLastVisited(moduleId, stepIndex) {
    this.state.lastVisited = { moduleId, stepIndex };
    storage.save(this.state); // sem evento: não muda nada visível
  }

  setSetting(key, value) {
    this.state.settings[key] = value;
    this._commit();
  }

  /** Marca de quem é o progresso deste navegador. */
  setOwner(email) {
    if (this.state.owner === email) return;
    this.state.owner = email;
    this._commit();
  }

  /**
   * Junta o progresso salvo na conta (outro aparelho) com o deste navegador.
   * Nada se perde: etapas, medalhas, respostas e simulações são unidas, e os pontos
   * são recalculados a partir das pontuações únicas. Se este navegador tinha o
   * progresso de OUTRA pessoa, ele é substituído.
   */
  mergeRemote(remote, owner) {
    const local = this.state.owner && this.state.owner !== owner ? freshState() : this.state;
    const r = remote && remote.version === VERSION ? remote : freshState();
    const merged = freshState();

    for (const key of ["completedSteps", "achievements"]) {
      const ids = new Set([...Object.keys(local[key] || {}), ...Object.keys(r[key] || {})]);
      for (const id of ids) merged[key][id] = earliest(local[key]?.[id], r[key]?.[id]);
    }
    merged.awards = { ...(r.awards || {}), ...(local.awards || {}) };
    merged.points = Object.values(merged.awards).reduce((s, v) => s + (Number(v) || 0), 0);
    merged.quiz = { ...(r.quiz || {}), ...(local.quiz || {}) };
    const sims = new Set([...Object.keys(local.sims || {}), ...Object.keys(r.sims || {})]);
    for (const id of sims) {
      const a = local.sims?.[id];
      const b = r.sims?.[id];
      merged.sims[id] = a?.completed || !b?.completed ? { ...(b || {}), ...(a || {}) } : { ...(a || {}), ...b };
    }
    merged.settings = { ...merged.settings, ...(r.settings || {}), ...(local === this.state ? this.state.settings : {}) };
    merged.lastVisited = local.lastVisited || r.lastVisited || null;
    merged.owner = owner;

    this.state = merged;
    this._commit();
    return merged;
  }

  async reset() {
    this.state = freshState();
    await storage.clear();
    this._commit();
  }
}

export const store = new ProgressStore();
