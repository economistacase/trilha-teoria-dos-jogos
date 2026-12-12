// js/sims/repeatedGame.js — Módulo 3: jogos repetidos contra perfis de IA + torneio estilo Axelrod.

import { h, simHeader, wait, put, add } from "../ui/dom.js";

/** Próxima jogada de cada perfil, dado o histórico de jogadas do OPONENTE. */
export function botMove(id, oppMoves) {
  switch (id) {
    case "cooperador":
      return "C";
    case "traidor":
      return "D";
    case "olho-por-olho":
      return oppMoves.length ? oppMoves[oppMoves.length - 1] : "C";
    case "rancoroso":
      return oppMoves.includes("D") ? "D" : "C";
    default:
      return Math.random() < 0.5 ? "C" : "D";
  }
}

export function mount(el, { config, store, complete }) {
  const body = h("div", { class: "sim-body" });
  add(el, 
    simHeader("🔁", "O jogo que não acaba hoje", "Cada partida dura um número <strong>desconhecido</strong> de rodadas. Cooperar ou trair — e o que isso faz com a sua reputação?"),
    body
  );

  const P = config.payoffs;
  const bots = config.bots;
  const saved = () => store.getSim("repeated-game") || {};
  let m; // partida atual

  function lobby(message) {
    const faced = new Set(saved().faced || []);
    put(body, 
      message && h("div", { class: "round-result" }, message),
      h("p", { class: "sim-prompt" }, "Escolha um adversário:"),
      h("div", { class: "choice-grid choice-grid--3" },
        bots.map((b) =>
          h("button", { type: "button", class: `choice-card choice-card--compact ${faced.has(b.id) ? "is-done" : ""}`, onClick: () => start(b, false) },
            h("span", { class: "choice-icon" }, b.icon),
            h("strong", null, b.name),
            h("span", { class: "muted" }, b.description),
            faced.has(b.id) && h("span", { class: "chip chip--ok" }, "✓ enfrentado")
          )
        ),
        h("button", { type: "button", class: "choice-card choice-card--compact choice-card--mystery", onClick: () => start(bots[Math.floor(Math.random() * bots.length)], true) },
          h("span", { class: "choice-icon" }, "🎭"),
          h("strong", null, "Oponente misterioso"),
          h("span", { class: "muted" }, "Descubra o perfil pelo comportamento.")
        )
      ),
      h("div", { class: "btn-row" },
        h("button", { type: "button", class: "btn btn--secondary", onClick: tournament }, "🏆 Ver torneio entre as IAs")
      )
    );
  }

  function start(bot, hidden) {
    const len = config.minRounds + Math.floor(Math.random() * (config.maxRounds - config.minRounds + 1));
    m = { bot, hidden, len, me: [], ai: [], myScore: 0, aiScore: 0 };
    turn();
  }

  function ribbon() {
    const row = (label, moves, cls) =>
      h("div", { class: "ribbon-row" },
        h("span", { class: `ribbon-label ${cls}` }, label),
        h("div", { class: "ribbon" }, moves.map((mv) => h("span", { class: `move move--${mv}`, title: mv === "C" ? config.cooperate : config.defect }, mv === "C" ? "🤝" : "🗡️")))
      );
    return h("div", { class: "ribbons" }, row("Você", m.me, "tag-a"), row(m.hidden ? "???" : m.bot.name, m.ai, "tag-b"));
  }

  function turn(last) {
    put(body, 
      h("div", { class: "scoreboard" },
        h("div", null, h("small", null, "Rodada"), h("strong", null, String(m.me.length + 1))),
        h("div", null, h("small", null, "Você"), h("strong", { class: "tag-a" }, String(m.myScore))),
        h("div", null, h("small", null, m.hidden ? "Oponente misterioso" : `${m.bot.icon} ${m.bot.name}`), h("strong", { class: "tag-b" }, String(m.aiScore)))
      ),
      h("p", { class: "muted small" }, `Pontos por rodada — ambos cooperam: ${P.CC[0]} cada · você trai e o outro coopera: ${P.DC[0]} para você e ${P.DC[1]} para ele · ambos traem: ${P.DD[0]} cada.`),
      last && h("div", { class: "round-result", "aria-live": "polite" }, last),
      ribbon(),
      h("p", { class: "sim-prompt" }, "O jogo pode acabar a qualquer momento. Sua jogada:"),
      h("div", { class: "btn-row btn-row--big" },
        h("button", { type: "button", class: "btn btn--big btn--coop", onClick: () => play("C") }, "🤝 ", config.cooperate),
        h("button", { type: "button", class: "btn btn--big btn--defect", onClick: () => play("D") }, "🗡️ ", config.defect)
      )
    );
  }

  async function play(mv) {
    body.querySelectorAll(".btn--big").forEach((b) => (b.disabled = true));
    const aiMv = botMove(m.bot.id, m.me);
    m.me.push(mv);
    m.ai.push(aiMv);
    const [a, b] = P[mv + aiMv];
    m.myScore += a;
    m.aiScore += b;
    await wait(250);
    const who = m.hidden ? "O oponente" : m.bot.name;
    const last = `${who} escolheu ${aiMv === "C" ? "cooperar 🤝" : "trair 🗡️"}. Você ganhou ${a}, ${m.hidden ? "ele" : "a IA"} ganhou ${b}.`;
    m.me.length >= m.len ? finish() : turn(last);
  }

  function finish() {
    const prev = saved();
    const faced = new Set(prev.faced || []);
    faced.add(m.bot.id);
    const matches = (prev.matches || 0) + 1;
    store.updateSim("repeated-game", { faced: [...faced], matches });
    if (faced.size >= bots.length) store.unlockAchievement("diplomata-axelrod");

    const coopBoth = m.len * P.CC[0];
    put(body, 
      h("div", { class: "result-banner" },
        h("p", { class: "result-big" }, `🔔 O jogo acabou depois de ${m.len} rodadas!`),
        h("p", null, `Você fez ${m.myScore} pontos; o adversário, ${m.aiScore}. Se os dois tivessem cooperado sempre, cada um teria ${coopBoth}.`)
      ),
      ribbon(),
      h("div", { class: "insight" },
        h("p", null, h("strong", null, `${m.hidden ? "Revelação: era o " : ""}${m.bot.icon} ${m.bot.name}. `), m.bot.description),
        h("p", null, m.bot.lesson)
      ),
      matches < config.matchesToComplete && h("p", { class: "muted" }, `Jogue mais ${config.matchesToComplete - matches} partida(s) para concluir a atividade. Enfrentados: ${faced.size}/${bots.length} perfis.`),
      h("div", { class: "btn-row" },
        h("button", { type: "button", class: "btn btn--primary", onClick: () => lobby() }, "Escolher outro adversário"),
        h("button", { type: "button", class: "btn btn--ghost", onClick: () => start(m.bot, m.hidden) }, "Revanche")
      )
    );
    if (matches >= config.matchesToComplete) complete({ matches, faced: faced.size });
  }

  function tournament() {
    const n = config.tournamentRounds;
    const totals = Object.fromEntries(bots.map((b) => [b.id, 0]));
    for (let i = 0; i < bots.length; i++)
      for (let j = i; j < bots.length; j++) {
        const A = [];
        const B = [];
        let sa = 0;
        let sb = 0;
        for (let r = 0; r < n; r++) {
          const ma = botMove(bots[i].id, B);
          const mb = botMove(bots[j].id, A);
          A.push(ma);
          B.push(mb);
          sa += P[ma + mb][0];
          sb += P[ma + mb][1];
        }
        totals[bots[i].id] += sa;
        totals[bots[j].id] += i === j ? 0 : sb; // em auto-confronto, conta uma vez só
      }
    const ranking = bots.map((b) => ({ ...b, score: totals[b.id] })).sort((a, b) => b.score - a.score);
    const max = ranking[0].score;
    put(body, 
      h("h4", { class: "sim-section-title" }, "🏆 Torneio: todos contra todos"),
      h("p", { class: "muted" }, `Cada perfil enfrenta todos os outros (e uma cópia de si mesmo) por ${n} rodadas. Inspirado nos torneios de Robert Axelrod (1980). Como o “Imprevisível” sorteia jogadas, o resultado muda um pouco a cada execução.`),
      h("ol", { class: "ranking" },
        ranking.map((b, k) =>
          h("li", { class: "ranking-row" },
            h("span", { class: "ranking-pos" }, `${k + 1}º`),
            h("span", { class: "ranking-name" }, `${b.icon} ${b.name}`),
            h("div", { class: "crowd-bar" }, h("i", { style: { width: `${(b.score / max) * 100}%` } })),
            h("strong", { class: "ranking-score" }, String(b.score))
          )
        )
      ),
      h("div", { class: "insight", html: config.lesson }),
      h("div", { class: "btn-row" },
        h("button", { type: "button", class: "btn btn--ghost", onClick: tournament }, "Rodar de novo"),
        h("button", { type: "button", class: "btn btn--primary", onClick: () => lobby() }, "Voltar a jogar")
      )
    );
  }

  lobby();
}
