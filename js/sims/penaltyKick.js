// js/sims/penaltyKick.js — Módulo 2: cobrança de pênalti contra uma IA que aprende seus padrões.

import { h, simHeader, pct, fill, wait, put, add } from "../ui/dom.js";
import { getMatrixById } from "../../data/matrices.js";
import { mixedEquilibrium } from "../core/gameTheory.js";

const ZONE_X = ["17%", "50%", "83%"];

export function mount(el, { config, store, complete }) {
  const matrix = getMatrixById(config.matrixId);
  const G = matrix.cells.map((row) => row.map((c) => c.payoffA)); // % de gol [chute][pulo]
  const eq = mixedEquilibrium(matrix);
  const zones = config.zones;

  const body = h("div", { class: "sim-body" });
  add(el, simHeader("⚽", "Cobrança de pênalti", `${config.kicks} cobranças. A IA observa o seu histórico e tenta explorar qualquer padrão.`), body);

  let role; // "kicker" | "keeper"
  let log; // [{ me, ai, scored }]
  let counts;

  function chooseRole() {
    put(body, 
      h("div", { class: "choice-grid choice-grid--2" },
        h("button", { type: "button", class: "choice-card", onClick: () => start("kicker") },
          h("span", { class: "choice-icon" }, "🦵"), h("strong", null, "Ser o batedor"), h("span", { class: "muted" }, "Você escolhe o canto; a IA é o goleiro.")),
        h("button", { type: "button", class: "choice-card", onClick: () => start("keeper") },
          h("span", { class: "choice-icon" }, "🧤"), h("strong", null, "Ser o goleiro"), h("span", { class: "muted" }, "Você escolhe para onde pular; a IA bate."))
      )
    );
  }

  function start(r) {
    role = r;
    log = [];
    counts = [0, 0, 0];
    turn();
  }

  // Distribuição estimada do usuário: contagem + 1 (prior), com peso dobrado nas últimas 4 jogadas.
  function predicted() {
    const w = [1, 1, 1];
    log.forEach((r, k) => (w[r.me] += k >= log.length - 4 ? 2 : 1));
    const t = w.reduce((a, b) => a + b, 0);
    return w.map((x) => x / t);
  }

  function aiMove() {
    const exploit = Math.random() < config.exploitChance && log.length >= 2;
    const p = predicted();
    if (role === "kicker") {
      // IA goleiro: escolhe o pulo que minimiza a chance de gol esperada contra o seu padrão.
      if (exploit) return argBest([0, 1, 2].map((j) => p.reduce((s, pi, i) => s + pi * G[i][j], 0)), (a, b) => a < b);
      return sample(eq?.pB || [1 / 3, 1 / 3, 1 / 3]);
    }
    // IA batedor: escolhe o canto que maximiza a chance de gol contra o seu padrão de pulo.
    if (exploit) return argBest([0, 1, 2].map((i) => p.reduce((s, pj, j) => s + pj * G[i][j], 0)), (a, b) => a > b);
    return sample(eq?.pA || [1 / 3, 1 / 3, 1 / 3]);
  }

  const argBest = (vals, cmp) => vals.reduce((best, v, k) => (cmp(v, vals[best]) ? k : best), 0);
  const sample = (probs) => {
    let r = Math.random();
    for (let k = 0; k < probs.length; k++) if ((r -= probs[k]) <= 0) return k;
    return probs.length - 1;
  };

  function goalView(kick, dive, scored) {
    const view = h("div", { class: "goal" },
      h("div", { class: "goal-net" }, zones.map((z) => h("span", { class: "goal-zone" }, z))),
      h("span", { class: "goal-keeper", "aria-hidden": "true", style: { left: "50%" } }, "🧤"),
      h("span", { class: "goal-ball", "aria-hidden": "true", style: { left: "50%" } }, "⚽")
    );
    if (kick != null) {
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          view.querySelector(".goal-keeper").style.left = ZONE_X[dive];
          const ball = view.querySelector(".goal-ball");
          ball.style.left = ZONE_X[kick];
          ball.classList.add("is-shot");
          view.classList.add(scored ? "is-goal" : "is-save");
        })
      );
    }
    return view;
  }

  function stats() {
    const goals = log.filter((r) => r.scored).length;
    const n = log.length || 1;
    const maxShare = Math.max(...counts) / n;
    return h("div", { class: "penalty-stats" },
      h("div", { class: "scoreboard" },
        h("div", null, h("small", null, "Cobrança"), h("strong", null, `${Math.min(log.length + 1, config.kicks)}/${config.kicks}`)),
        h("div", null, h("small", null, role === "kicker" ? "Seus gols" : "Suas defesas"), h("strong", { class: "tag-a" }, String(role === "kicker" ? goals : log.length - goals))),
        h("div", null, h("small", null, "Previsibilidade"), h("strong", { class: maxShare > 0.55 && log.length >= 3 ? "tag-bad" : "tag-ok" }, log.length ? pct(maxShare) : "—"))
      ),
      h("div", { class: "crowd" },
        h("p", { class: "muted" }, role === "kicker" ? "Para onde você chutou:" : "Para onde você pulou:"),
        zones.map((z, k) => h("div", { class: "crowd-row" },
          h("span", { class: "crowd-label" }, z),
          h("div", { class: "crowd-bar crowd-bar--a" }, h("i", { style: { width: pct(counts[k] / n) } })),
          h("span", { class: "crowd-val" }, String(counts[k]))
        ))
      )
    );
  }

  function turn(lastLine, lastView) {
    put(body, 
      lastView || goalView(),
      lastLine && h("div", { class: `round-result ${lastLine.ok ? "is-ok" : "is-bad"}`, "aria-live": "polite" }, lastLine.text),
      h("p", { class: "sim-prompt" }, role === "kicker" ? "Onde você chuta?" : "Para onde você pula?"),
      h("div", { class: "btn-row btn-row--big" },
        zones.map((z, k) => h("button", { type: "button", class: "btn btn--big btn--zone", onClick: () => shoot(k) }, z))
      ),
      stats()
    );
  }

  async function shoot(me) {
    body.querySelectorAll(".btn--zone").forEach((b) => (b.disabled = true));
    const ai = aiMove();
    const kick = role === "kicker" ? me : ai;
    const dive = role === "kicker" ? ai : me;
    const scored = Math.random() * 100 < G[kick][dive];
    log.push({ me, ai, scored });
    counts[me]++;
    const view = goalView(kick, dive, scored);
    put(body, view, stats());
    await wait(1100);

    const youWin = role === "kicker" ? scored : !scored;
    const text = role === "kicker"
      ? `${scored ? "⚽ GOL!" : "🧤 Defendeu!"} Você chutou no ${zones[kick].toLowerCase()} e o goleiro foi no ${zones[dive].toLowerCase()} (chance de gol nessa combinação: ${G[kick][dive]}%).`
      : `${scored ? "⚽ Gol da IA." : "🧤 DEFESAÇA!"} A IA chutou no ${zones[kick].toLowerCase()} e você foi no ${zones[dive].toLowerCase()} (chance de gol: ${G[kick][dive]}%).`;
    const line = { ok: youWin, text };
    log.length >= config.kicks ? finish(line, view) : turn(line, view);
  }

  function finish(line, view) {
    const goals = log.filter((r) => r.scored).length;
    const mine = role === "kicker" ? goals : config.kicks - goals;
    const badge = role === "kicker" ? goals >= config.goalsForBadge : mine >= config.savesForBadge;
    if (badge) store.unlockAchievement("imprevisivel");
    const maxShare = Math.max(...counts) / config.kicks;

    const mixText = (probs, verb) =>
      probs.map((p, k) => `${pct(p)} ${verb} ${zones[k].toLowerCase() === "centro" ? "no centro" : `na ${zones[k].toLowerCase()}`}`).join(", ");
    const lesson = eq
      ? fill(config.lesson, {
          pA: mixText(eq.pA, ""),
          pB: mixText(eq.pB, ""),
          value: pct(eq.valueA / 100)
        }).replace(/ {2}/g, " ")
      : "";

    put(body, 
      view,
      h("div", { class: `round-result ${line.ok ? "is-ok" : "is-bad"}` }, line.text),
      h("div", { class: "result-banner" },
        h("p", { class: "result-big" }, role === "kicker" ? `Você marcou ${goals} de ${config.kicks}.` : `Você defendeu ${mine} de ${config.kicks}.`),
        h("p", null, maxShare > 0.55
          ? "Você repetiu bastante o mesmo canto, e a IA percebeu e passou a se antecipar. Previsibilidade custa caro!"
          : "Você variou bem: sem um padrão claro, a IA não conseguiu se antecipar.")
      ),
      stats(),
      lesson && h("div", { class: "insight", html: lesson }),
      h("div", { class: "btn-row" },
        h("button", { type: "button", class: "btn btn--ghost", onClick: () => start(role) }, "Jogar de novo"),
        h("button", { type: "button", class: "btn btn--ghost", onClick: chooseRole }, role === "kicker" ? "Agora ser o goleiro" : "Agora ser o batedor")
      )
    );
    complete({ role, goals });
  }

  chooseRole();
}
