// js/ui/blocks.js
// Converte os blocos de data/modules.js em elementos de interface.
// `req(key, initiallyDone)` registra uma atividade obrigatória e devolve a função que a marca como feita.

import { h, put, add } from "./dom.js";
import { createPayoffMatrix } from "./payoffMatrix.js";
import { createQuiz } from "./quiz.js";
import { createVideoList } from "./videoCard.js";
import { store } from "../core/store.js";
import { track } from "../core/registration.js";
import { loadSim } from "../sims/index.js";
import { getMatrixById } from "../../data/matrices.js";
import { quizzesByModule } from "../../data/quizzes.js";
import { videosByModule } from "../../data/videos.js";
import { getSimConfig } from "../../data/simulations.js";
import { getCaseById } from "../../data/cases.js";

const noop = () => {};

export function renderBlock(block, req) {
  const required = block.required ? req : () => noop;

  switch (block.type) {
    case "lead":
      return h("p", { class: "lead", html: block.html });

    case "text":
      return h("p", { class: "prose", html: block.html });

    case "callout":
      return h(
        "aside",
        { class: `callout callout--${block.tone || "tip"}` },
        block.title && h("p", { class: "callout-title" }, block.title),
        h("p", { html: block.html })
      );

    case "concepts":
      return h(
        "div",
        { class: "concept-grid" },
        block.items.map((c) =>
          h("article", { class: "concept-card" },
            h("span", { class: "concept-icon", "aria-hidden": "true" }, c.icon),
            h("h4", null, c.title),
            h("p", { html: c.text })
          )
        )
      );

    case "examples":
      return h(
        "div",
        { class: "example-grid" },
        block.items.map((e) =>
          h("article", { class: "example-card" }, h("span", { class: "chip" }, e.tag), h("h4", null, e.title), h("p", null, e.text))
        )
      );

    case "matrix": {
      const matrix = getMatrixById(block.id);
      if (!matrix) return missing(`matriz "${block.id}"`);
      const key = `matrix:${block.id}`;
      const done = required(key, store.isSimComplete(key));
      return h("div", { class: "block-card" },
        createPayoffMatrix(matrix, {
          mode: block.mode || "explore",
          onComplete: (res) => {
            if (res?.found) store.unlockAchievement("cacador-de-equilibrios");
            store.completeSim(key);
            done();
          }
        }).el
      );
    }

    case "sim": {
      const config = getSimConfig(block.id);
      if (!config) return missing(`simulação "${block.id}"`);
      const done = required(`sim:${block.id}`, store.isSimComplete(block.id));
      const el = h("section", { class: "block-card sim", "data-sim": block.id }, h("p", { class: "muted" }, "Carregando simulação…"));
      loadSim(block.id)
        .then((mod) => {
          put(el);
          mod.mount(el, {
            config,
            store,
            complete: (result) => {
              store.completeSim(block.id, result);
              if (block.id === "final-challenge" && result?.profileTitle) track("desafio_final", result.profileTitle, store.state.points);
              done();
            }
          });
        })
        .catch((err) => {
          console.error(err);
          put(el, missing(`simulação "${block.id}" (erro ao carregar)`));
        });
      return el;
    }

    case "case":
      return renderCase(block, required);

    case "videos":
      return createVideoList(videosByModule[block.module]);

    case "quiz": {
      const questions = quizzesByModule[block.module];
      if (!questions?.length) return missing(`quiz "${block.module}"`);
      const doneInitially = questions.every((q) => store.getQuizAnswer(q.id));
      const done = required(`quiz:${block.module}`, doneInitially);
      return h("div", { class: "block-card" }, createQuiz(questions, { title: "Quiz", onComplete: done }).el);
    }

    default:
      return missing(`bloco do tipo "${block.type}"`);
  }
}

function renderCase(block, required) {
  const c = getCaseById(block.id);
  if (!c) return missing(`estudo de caso "${block.id}"`);
  const matrixKey = `matrix:${c.matrixId}:find`;
  const matrixDone = required(matrixKey, store.isSimComplete(matrixKey));
  const quizDone = required(`case:${c.id}`, c.questions.every((q) => store.getQuizAnswer(q.id)));

  const after = h("div", { class: "insight", html: c.after, hidden: !store.isSimComplete(matrixKey) });
  return h(
    "section",
    { class: "case" },
    h("span", { class: "chip" }, c.tag),
    h("h3", { class: "case-title" }, c.title),
    h("p", { class: "prose", html: c.context }),
    h("div", { class: "callout callout--example" }, h("p", { html: c.matrixTask })),
    h("div", { class: "block-card" },
      createPayoffMatrix(getMatrixById(c.matrixId), {
        mode: "findNash",
        onComplete: () => {
          store.unlockAchievement("cacador-de-equilibrios");
          store.completeSim(matrixKey);
          after.hidden = false;
          matrixDone();
        }
      }).el
    ),
    after,
    h("h4", { class: "sim-section-title" }, "Perguntas do caso"),
    h("div", { class: "block-card" }, createQuiz(c.questions, { title: "Estudo de caso", onComplete: quizDone }).el)
  );
}

function missing(what) {
  console.warn(`[blocos] Conteúdo não encontrado: ${what}`);
  return h("p", { class: "callout callout--warning" }, `Conteúdo não encontrado: ${what}. Verifique os arquivos em /data.`);
}
