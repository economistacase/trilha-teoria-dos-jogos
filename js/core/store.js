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
  lastVisited: null // { moduleId, stepIndex }
});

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

  async reset() {
    this.state = freshState();
    await storage.clear();
    this._commit();
  }
}

export const store = new ProgressStore();
