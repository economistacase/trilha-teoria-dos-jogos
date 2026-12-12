// js/ui/quiz.js
// Quiz com feedback imediato para TODAS as alternativas e pontuação.
// Usa o formato de data/quizzes.js: { id, context, question, correctId, options: [{ id, text, feedback }] }

import { h, put, add } from "./dom.js";
import { store } from "../core/store.js";

export function createQuiz(questions, { title = "Quiz", onComplete } = {}) {
  const root = h("section", { class: "quiz" });
  let session = {}; // respostas da tentativa atual (refazer sem pontos)
  let index = Math.max(0, questions.findIndex((q) => !store.getQuizAnswer(q.id)));
  const allAnswered = () => questions.every((q) => store.getQuizAnswer(q.id));
  let showingSummary = allAnswered();

  let retrying = false; // ao refazer, ignora as respostas salvas na exibição
  const answerOf = (q) => session[q.id] ?? (retrying ? null : store.getQuizAnswer(q.id));

  function render() {
    put(root, showingSummary ? summary() : question(questions[index]));
  }

  function progressDots() {
    return h(
      "ol",
      { class: "quiz-dots", "aria-label": "Progresso do quiz" },
      questions.map((q, k) => {
        const a = answerOf(q);
        return h("li", {
          class: `quiz-dot ${k === index ? "is-current" : ""} ${a ? (a.correct ? "is-ok" : "is-bad") : ""}`,
          "aria-label": `Pergunta ${k + 1}${a ? (a.correct ? ": correta" : ": incorreta") : ""}`
        });
      })
    );
  }

  function question(q) {
    const answered = answerOf(q);
    const letters = "ABCDEFG";
    const list = h("div", { class: "quiz-options", role: "list" });

    q.options.forEach((opt, k) => {
      const isCorrect = opt.id === q.correctId;
      const isChosen = answered?.chosen === opt.id;
      const state = !answered ? "" : isCorrect ? "is-correct" : isChosen ? "is-wrong" : "is-dim";
      add(list, 
        h(
          "div",
          { class: `quiz-option ${state} ${isChosen ? "is-chosen" : ""}`, role: "listitem" },
          h(
            "button",
            {
              type: "button",
              class: "quiz-option-btn",
              disabled: Boolean(answered),
              onClick: () => choose(q, opt)
            },
            h("span", { class: "quiz-letter", "aria-hidden": "true" }, letters[k]),
            h("span", { class: "quiz-text" }, opt.text),
            answered && h("span", { class: "quiz-mark", "aria-hidden": "true" }, isCorrect ? "✓" : isChosen ? "✗" : "")
          ),
          answered &&
            h(
              "p",
              { class: "quiz-feedback" },
              h("strong", null, isCorrect ? "Correta. " : isChosen ? "Sua resposta. " : "Por que não: "),
              opt.feedback
            )
        )
      );
    });

    const last = index === questions.length - 1;
    return h(
      "div",
      { class: "quiz-card" },
      h(
        "div",
        { class: "quiz-top" },
        h("span", { class: "quiz-count" }, `${title} · Pergunta ${index + 1} de ${questions.length}`),
        progressDots()
      ),
      q.context && h("span", { class: "chip chip--soft" }, q.context),
      h("h3", { class: "quiz-question" }, q.question),
      list,
      answered &&
        h(
          "div",
          { class: `quiz-result ${answered.correct ? "is-ok" : "is-bad"}`, "aria-live": "polite" },
          h("span", null, answered.correct ? "🎉 Acertou!" : "💡 Não foi dessa vez — leia as explicações acima."),
          h(
            "button",
            { type: "button", class: "btn btn--primary", onClick: () => (last ? finish() : go(index + 1)) },
            last ? "Ver resultado" : "Próxima pergunta →"
          )
        )
    );
  }

  function choose(q, opt) {
    if (answerOf(q)) return;
    const correct = opt.id === q.correctId;
    session[q.id] = { chosen: opt.id, correct };
    store.answerQuiz(q.id, opt.id, correct);
    render();
    root.querySelector(".quiz-result button")?.focus({ preventScroll: true });
  }

  function go(k) {
    index = k;
    render();
    root.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function finish() {
    showingSummary = true;
    render();
    if (allAnswered()) {
      if (questions.every((q) => store.getQuizAnswer(q.id).firstTry)) store.unlockAchievement("quiz-perfeito");
      onComplete?.();
    }
  }

  function summary() {
    const firstTry = questions.filter((q) => store.getQuizAnswer(q.id)?.firstTry).length;
    const ratio = firstTry / questions.length;
    const msg =
      ratio === 1 ? "Gabaritou de primeira! 🏆" : ratio >= 0.6 ? "Mandou bem! Revise as que errou." : "Bom começo — revise as explicações e tente de novo.";
    return h(
      "div",
      { class: "quiz-card quiz-summary" },
      h("div", { class: "quiz-score", style: { "--ratio": ratio } }, h("strong", null, `${firstTry}/${questions.length}`), h("span", null, "acertos de primeira")),
      h("h3", null, msg),
      h("p", { class: "muted" }, "Os pontos contam só a primeira tentativa de cada pergunta."),
      h(
        "div",
        { class: "btn-row" },
        h("button", { type: "button", class: "btn btn--ghost", onClick: () => { showingSummary = false; session = {}; retrying = false; go(0); } }, "Revisar respostas"),
        h("button", { type: "button", class: "btn btn--secondary", onClick: () => { showingSummary = false; session = {}; retrying = true; go(0); } }, "Refazer quiz")
      )
    );
  }

  render();
  return { el: root, isDone: allAnswered };
}
