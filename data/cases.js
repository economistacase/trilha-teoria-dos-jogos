// data/cases.js
// Estudos de caso e o Desafio Final (case integrador do Módulo 3).
// As perguntas usam o MESMO formato de data/quizzes.js.

export const cases = {
  vacinacao: {
    id: "vacinacao",
    tag: "Saúde Pública",
    title: "Vacinar ou pegar carona?",
    context:
      "Durante uma campanha de vacinação, a prefeitura percebeu algo curioso: nos bairros onde quase todo mundo já tinha se vacinado, <strong>a procura pela vacina caía</strong>. Por quê? Quando os vizinhos estão protegidos, o risco de pegar a doença diminui para todos — inclusive para quem não vacinou. Abaixo, o mesmo dilema resumido entre dois vizinhos.",
    matrixId: "m2-mat-2",
    matrixTask:
      "<strong>Desafio de leitura:</strong> marque na matriz <em>todas</em> as células que você acha que são Equilíbrios de Nash e clique em “Verificar”. Dica: em cada célula, pergunte “algum dos dois ganharia mudando sozinho?”",
    after:
      "Com milhares de pessoas, o efeito se amplia: quanto mais gente vacinada, maior a tentação de pegar carona. Por isso políticas públicas de vacinação não dependem só de boa vontade — elas <strong>mudam os payoffs</strong>: levam a vacina até a escola, ampliam horários dos postos, fazem campanhas e, em alguns casos, exigem o comprovante.",
    questions: [
      {
        id: "case-vac-q1",
        context: "Lendo a matriz",
        question: "Por que “Ninguém vacina” (1, 1) não é um Equilíbrio de Nash?",
        correctId: "b",
        options: [
          {
            id: "a",
            text: "Porque a soma dos pontos é baixa.",
            feedback:
              "Equilíbrio não tem a ver com a soma ser alta ou baixa — o Dilema do Prisioneiro tem um equilíbrio com soma baixa. A pergunta é se alguém ganha mudando sozinho."
          },
          {
            id: "b",
            text: "Porque qualquer um dos vizinhos ganharia mudando sozinho para “Vacinar” (de 1 para 7).",
            feedback:
              "Isso mesmo! Se alguém tem incentivo para mudar sozinho, a célula não é estável — logo, não é equilíbrio."
          },
          {
            id: "c",
            text: "Porque a prefeitura proíbe essa combinação.",
            feedback:
              "A matriz não tem regras externas: o equilíbrio surge só dos incentivos dos próprios jogadores."
          }
        ]
      },
      {
        id: "case-vac-q2",
        context: "Políticas públicas",
        question:
          "Numa cidade com 90% de vacinados, qual medida combate melhor a “brecha da carona”?",
        correctId: "c",
        options: [
          {
            id: "a",
            text: "Divulgar que quase todo mundo já se vacinou e que o risco agora é baixo.",
            feedback:
              "Cuidado: isso pode aumentar a tentação de pegar carona, justamente porque reforça que os outros já estão protegendo você."
          },
          {
            id: "b",
            text: "Não fazer nada: cada um decide sozinho e o equilíbrio se ajusta.",
            feedback:
              "O equilíbrio “sozinho” deixa gente sem vacina. Quando há efeitos sobre terceiros, deixar como está tende a gerar menos proteção do que o ideal."
          },
          {
            id: "c",
            text: "Reduzir o incômodo e aumentar o benefício de vacinar (postos perto de casa, vacinação nas escolas, comprovante exigido).",
            feedback:
              "Exato! Mudar os payoffs muda o equilíbrio: se vacinar fica mais fácil (ou não vacinar fica mais caro), a carona deixa de compensar."
          }
        ]
      }
    ]
  },

  "acordo-climatico": {
    id: "acordo-climatico",
    tag: "Geopolítica",
    title: "Desafio Final: a cúpula do clima",
    intro:
      "Você chefia a delegação do <strong>Bloco A</strong> numa negociação climática com o <strong>Bloco B</strong>. Cumprir as metas de carbono custa caro hoje; poluir faz crescer mais rápido, mas, se os dois poluírem, ambos sofrem com a crise climática. Você tomará <strong>3 decisões encadeadas</strong>. No fim, receberá o diagnóstico do seu <strong>Perfil Estratégico</strong>.",
    matrixId: "m3-mat-1",
    dimensions: {
      coop: { label: "Cooperação", color: "#16a34a" },
      firm: { label: "Firmeza", color: "#2563eb" },
      cred: { label: "Credibilidade", color: "#7c3aed" },
      opp: { label: "Oportunismo", color: "#dc2626" }
    },
    decisions: [
      {
        id: "d1",
        title: "Ano 1 — A primeira jogada",
        story:
          "A cúpula começou. Use a matriz abaixo para lembrar os incentivos de cada lado: numa rodada isolada, poluir é tentador. Mas este acordo vai durar décadas.",
        showMatrix: true,
        question: "O que o Bloco A faz no primeiro ano?",
        options: [
          {
            id: "cumprir",
            label: "Cumprir a meta integralmente",
            scores: { coop: 2, cred: 1 },
            points: 10,
            outcome:
              "O Bloco B também cumpre. Os dois ficam com +10. Você mostrou boa-fé logo de cara — isso vale reputação."
          },
          {
            id: "metade",
            label: "Cumprir pela metade e esperar o Bloco B",
            scores: { coop: 1, firm: 1 },
            points: 6,
            outcome:
              "O Bloco B percebe a hesitação e também cumpre só pela metade. Ninguém se expõe, mas a confiança não decola."
          },
          {
            id: "poluir",
            label: "Manter a poluição e crescer mais rápido",
            scores: { opp: 2 },
            points: 12,
            outcome:
              "Você ganha +12 no curto prazo, enquanto o Bloco B arca com o custo sozinho. Lá dentro, a delegação de B já fala em retaliação."
          }
        ]
      },
      {
        id: "d2",
        title: "Ano 2 — O rival escorregou",
        story:
          "Relatórios independentes mostram que o Bloco B descumpriu 30% da própria meta neste ano, alegando uma crise energética. A imprensa cobra uma reação.",
        question: "Como o Bloco A responde?",
        options: [
          {
            id: "ignorar",
            label: "Ignorar e seguir cumprindo tudo, para dar o exemplo",
            scores: { coop: 2, firm: -1 },
            points: 2,
            outcome:
              "O Bloco B agradece… e descumpre de novo no ano seguinte. Sem custo para a traição, ela tende a se repetir."
          },
          {
            id: "sancao",
            label: "Tarifa proporcional sobre B, retirada assim que B voltar a cumprir",
            scores: { firm: 2, coop: 1, cred: 1 },
            points: 8,
            outcome:
              "Uma resposta à la “Olho por Olho”: firme, proporcional e com porta aberta. O Bloco B corrige o rumo em poucos meses."
          },
          {
            id: "romper",
            label: "Romper: abandonar as metas também",
            scores: { opp: 1, firm: 1, coop: -1 },
            points: 4,
            outcome:
              "Os dois voltam a poluir. Vocês caem na célula (+4, +4): o pior equilíbrio para ambos."
          }
        ]
      },
      {
        id: "d3",
        title: "Ano 3 — O acordo definitivo",
        story:
          "Chegou a hora de assinar o tratado de longo prazo. A pergunta central: como garantir que as promessas sejam cumpridas daqui a 20 anos?",
        question: "Que desenho de acordo o Bloco A defende?",
        options: [
          {
            id: "voluntario",
            label: "Metas voluntárias, sem fiscalização — confiança acima de tudo",
            scores: { coop: 1, cred: -1, firm: -1 },
            points: 3,
            outcome:
              "Fácil de assinar, difícil de cumprir. Sem verificação, cada bloco volta a sentir a tentação de pegar carona."
          },
          {
            id: "verificacao",
            label: "Verificação independente + sanções automáticas + fundo para quem estiver em crise",
            scores: { cred: 2, coop: 1, firm: 1 },
            points: 10,
            outcome:
              "Um compromisso crível: as punições não dependem de humor político, e o fundo evita que uma crise vire desculpa para trair. A cooperação passa a ser o equilíbrio."
          },
          {
            id: "sair",
            label: "Sair do acordo e negociar caso a caso",
            scores: { opp: 2, coop: -1 },
            points: 5,
            outcome:
              "Liberdade total… para os dois lados. Sem regras comuns, o jogo volta a ser um Dilema do Prisioneiro de rodada única."
          }
        ]
      }
    ],
    // Perfil = maior soma de (peso × pontuação da dimensão).
    profiles: [
      {
        id: "cooperador-estrategico",
        title: "Cooperador Estratégico",
        icon: "🤝",
        weights: { coop: 1, firm: 1, cred: 1.5, opp: -2 },
        description:
          "Você coopera, mas não é ingênuo: reage a traições de forma proporcional e aposta em regras que tornam as promessas críveis. É o perfil que sustenta acordos duradouros.",
        tip: "Continue desenhando incentivos — não dependa só da boa vontade dos outros."
      },
      {
        id: "linha-dura",
        title: "Negociador Linha-Dura",
        icon: "🛡️",
        weights: { firm: 2, coop: -1, opp: 0.5 },
        description:
          "Você não aceita ser explorado e responde com força. Isso dissuade abusos, mas pode transformar um escorregão do outro numa guerra sem volta.",
        tip: "Firmeza funciona melhor com uma porta aberta: puna, mas ofereça um caminho de volta à cooperação."
      },
      {
        id: "oportunista",
        title: "Oportunista de Curto Prazo",
        icon: "🦊",
        weights: { opp: 2.5, coop: -1 },
        description:
          "Você aproveita as brechas para ganhar hoje. Em jogos de uma rodada isso até funciona, mas em relações repetidas a sua reputação vira um custo.",
        tip: "Pergunte-se: “vou encontrar esse jogador de novo?”. Se a resposta for sim, a traição de hoje tem preço amanhã."
      },
      {
        id: "pacificador",
        title: "Pacificador Otimista",
        icon: "🕊️",
        weights: { coop: 1.5, firm: -2, cred: -1 },
        description:
          "Você acredita na cooperação e dá o exemplo — uma qualidade valiosa. O risco é ser explorado por quem percebe que a traição não terá consequências.",
        tip: "Gentileza com firmeza: cooperar primeiro, sim; tolerar traições repetidas, não."
      }
    ]
  }
};

export function getCaseById(id) {
  return cases[id] || null;
}
