// data/simulations.js
// Textos, regras e números das simulações. A lógica fica em js/sims/.
// Para ajustar a dificuldade ou trocar um exemplo, edite aqui.

export const simulations = {
  // ---------------------------------------------------------------- Módulo 0
  "opening-dilemma": {
    title: "A conta do restaurante",
    story:
      "Você vai jantar com um amigo. Vocês combinaram de <strong>dividir a conta meio a meio</strong>. No cardápio, há duas opções:",
    options: [
      { id: "simples", label: "Prato simples", price: 40, icon: "🥗", taste: "Gostoso e honesto." },
      { id: "caro", label: "Prato caro", price: 100, icon: "🦞", taste: "Um pouco mais gostoso." }
    ],
    friendName: "Seu amigo",
    // Probabilidade de o amigo (IA) pedir o prato caro.
    friendExpensiveChance: 0.65,
    reveal:
      "Repare: <strong>quanto você pagou não dependeu só de você</strong>. Dependeu também da escolha do seu amigo, e a dele, da sua. Situações assim são exatamente o que a Teoria dos Jogos estuda.",
    insight:
      "Como a conta é dividida, cada real a mais no <em>seu</em> prato custa só 50 centavos para você. Isso empurra os dois para o prato caro, mesmo que ambos preferissem uma conta menor."
  },

  // ---------------------------------------------------------------- Módulo 1
  "prisoners-dilemma": {
    rounds: 5,
    // Chance de o oponente (um desconhecido diferente a cada rodada) escolher "trair".
    opponentDefectChance: 0.6,
    scenarios: [
      {
        id: "delacao",
        tag: "Justiça",
        title: "Delação premiada",
        intro:
          "Você e um comparsa foram presos e estão em salas separadas. O promotor oferece um acordo: quem delatar sai com pena menor.",
        you: "Você",
        other: "Comparsa",
        newOther: "um novo comparsa",
        cooperate: "Ficar calado",
        defect: "Delatar",
        unit: "anos",
        lowerIsBetter: true,
        // [seu resultado, resultado do outro]
        payoffs: { CC: [1, 1], CD: [10, 0], DC: [0, 10], DD: [5, 5] },
        texts: {
          CC: "Os dois ficaram calados. Sem provas fortes, cada um pega só 1 ano.",
          CD: "Você ficou calado, mas foi delatado. Pegou 10 anos; o comparsa saiu livre.",
          DC: "Você delatou e o comparsa ficou calado. Você saiu livre; ele pegou 10 anos.",
          DD: "Os dois delataram. Cada um pega 5 anos."
        }
      },
      {
        id: "precos",
        tag: "Comércio",
        title: "Guerra de preços entre padarias",
        intro:
          "Sua padaria e a rival ficam na mesma rua. Toda semana, cada uma decide se mantém o preço do pão ou faz promoção.",
        you: "Sua padaria",
        other: "Padaria rival",
        newOther: "uma nova padaria rival",
        cooperate: "Manter preço",
        defect: "Fazer promoção",
        unit: "mil R$",
        lowerIsBetter: false,
        payoffs: { CC: [10, 10], CD: [3, 14], DC: [14, 3], DD: [6, 6] },
        texts: {
          CC: "As duas mantiveram o preço e dividiram os clientes com boa margem.",
          CD: "Você manteve o preço, mas a rival fez promoção e levou sua clientela.",
          DC: "Você fez promoção sozinho e roubou a clientela da rival.",
          DD: "As duas fizeram promoção. Clientes divididos e margens espremidas."
        }
      }
    ],
    lesson:
      "Compare as linhas acima: <strong>em todas as situações</strong>, escolher “{defect}” deu um resultado melhor para você do que “{cooperate}”. Isso é uma <strong>estratégia dominante</strong>. O problema: se os dois pensarem assim, ambos terminam pior do que se tivessem cooperado."
  },

  coordination: {
    scenarios: [
      {
        id: "encontro",
        title: "Encontro sem celular",
        icon: "📍",
        story:
          "Você e um amigo combinaram de se encontrar no centro da cidade às 15h, mas esqueceram de dizer onde. A bateria dos dois acabou. Onde você vai?",
        // `crowd` = probabilidade de o outro escolher cada opção (o "senso comum").
        options: [
          { id: "praca", label: "Praça central", icon: "⛲", crowd: 0.6 },
          { id: "shopping", label: "Entrada do shopping", icon: "🛍️", crowd: 0.25 },
          { id: "rodoviaria", label: "Rodoviária", icon: "🚌", crowd: 0.15 }
        ],
        lesson:
          "Sem comunicação, as pessoas tendem a escolher o lugar mais “óbvio”. O economista Thomas Schelling chamou isso de <strong>ponto focal</strong>: a escolha que se destaca e que todos esperam que os outros façam."
      },
      {
        id: "estrada",
        title: "Que lado da estrada?",
        icon: "🚗",
        story:
          "Você aluga um carro numa ilha onde não há placas. Quase todos os carros que você viu no porto vinham pela direita. Por qual lado você dirige?",
        options: [
          { id: "direita", label: "Pela direita", icon: "➡️", crowd: 0.92 },
          { id: "esquerda", label: "Pela esquerda", icon: "⬅️", crowd: 0.08 }
        ],
        lesson:
          "Nenhum lado é melhor por natureza. O que importa é a <strong>convenção</strong>: quando quase todos seguem uma regra, segui-la passa a ser a melhor resposta de cada um."
      },
      {
        id: "app",
        title: "Qual aplicativo?",
        icon: "💬",
        story:
          "Seu grupo de amigos vai organizar uma viagem. Surgiu um aplicativo novo com recursos melhores, mas quase todos ainda usam o popular. Onde você cria o grupo?",
        options: [
          { id: "popular", label: "App popular", icon: "📱", crowd: 0.85 },
          { id: "novo", label: "App novo", icon: "✨", crowd: 0.15 }
        ],
        lesson:
          "O valor de um app de mensagens depende de quem está nele (<strong>efeito de rede</strong>). Mesmo que o novo seja melhor, sair sozinho não adianta: a mudança só funciona se todos migrarem juntos."
      }
    ]
  },

  // ---------------------------------------------------------------- Módulo 2
  "penalty-kick": {
    matrixId: "m2-mat-1",
    kicks: 10,
    // Com que frequência a IA tenta explorar o seu padrão (o resto é aleatório).
    exploitChance: 0.7,
    zones: ["Esquerda", "Centro", "Direita"],
    goalsForBadge: 7,
    savesForBadge: 4,
    lesson:
      "No equilíbrio desta matriz, o batedor chuta mais ou menos {pA} e o goleiro pula {pB}, e a bola entra em cerca de {value} das cobranças. O segredo não é a porcentagem exata, e sim <strong>não deixar nenhum padrão para o adversário explorar</strong>."
  },

  "sequential-entry": {
    players: [
      { name: "Padaria Nova", short: "Nova", side: "A" },
      { name: "Rede Grande", short: "Rede", side: "B" }
    ],
    threat: "“Se você abrir aqui, eu baixo o preço do pão até você quebrar!”",
    // Árvore: player 0 = Padaria Nova, player 1 = Rede Grande. payoff = [Nova, Rede] em lucro mensal (mil R$).
    tree: {
      player: 0,
      label: "Padaria Nova decide",
      children: [
        { action: "Não abrir", payoff: [0, 10] },
        {
          action: "Abrir a loja",
          node: {
            player: 1,
            label: "Rede Grande reage",
            children: [
              { action: "Aceitar a concorrência", payoff: [4, 6] },
              { action: "Guerra de preços", payoff: [-2, 2] }
            ]
          }
        }
      ]
    },
    unit: "mil R$/mês",
    lesson:
      "Olhando de trás para frente: <strong>depois</strong> que a Padaria Nova abre, a guerra de preços dá à Rede só 2, contra 6 se aceitar a concorrência. Uma Rede racional não cumpre a ameaça. Sabendo disso, a Nova abre a loja. A ameaça era um <strong>blefe</strong> ou, no jargão, <strong>não era crível</strong>.",
    simultaneousNote:
      "Se as duas decidissem ao mesmo tempo, sem ver a jogada da outra, a ameaça poderia até assustar. No jogo sequencial, o que conta é o que será racional fazer <em>depois</em>."
  },

  commons: {
    seasons: 8,
    capacity: 100,
    initialStock: 80,
    growthRate: 0.8, // crescimento logístico: r · S · (1 − S/K)
    fishers: [
      { name: "Você", you: true },
      { name: "Dona Lúcia", style: "consciente" },
      { name: "Seu Jorge", style: "imitador" },
      { name: "Rafa", style: "oportunista" }
    ],
    options: [
      { id: "pouco", label: "Pescar pouco", amount: 3 },
      { id: "moderado", label: "Pescar o justo", amount: 5 },
      { id: "muito", label: "Pescar muito", amount: 10 }
    ],
    quota: { label: "Cota com fiscalização", maxAmount: 5 },
    healthyStock: 50,
    lesson:
      "Cada peixe a mais que você tira é só seu; o prejuízo de um lago menor é dividido por todos. Por isso cada pescador sente que “pescar muito” compensa e, juntos, eles esvaziam o lago. Esse é o conflito entre <strong>interesse individual</strong> e <strong>bem-estar coletivo</strong>."
  },

  // ---------------------------------------------------------------- Módulo 3
  "repeated-game": {
    // Pontos por rodada: [seus pontos, pontos do outro]
    payoffs: { CC: [3, 3], CD: [0, 5], DC: [5, 0], DD: [1, 1] },
    cooperate: "Cooperar",
    defect: "Trair",
    minRounds: 7,
    maxRounds: 12,
    matchesToComplete: 2,
    tournamentRounds: 50,
    bots: [
      {
        id: "cooperador",
        name: "Cooperador",
        icon: "🕊️",
        description: "Coopera sempre, aconteça o que acontecer.",
        lesson: "Bonzinho demais: é fácil de explorar. Em jogos repetidos, cooperar sem reagir às traições convida o abuso."
      },
      {
        id: "traidor",
        name: "Traidor",
        icon: "🦂",
        description: "Trai sempre.",
        lesson: "Ganha de quem é ingênuo, mas contra quem reage ele trava todo mundo no pior resultado (1 ponto por rodada)."
      },
      {
        id: "olho-por-olho",
        name: "Olho por Olho",
        icon: "🪞",
        description: "Começa cooperando e depois repete a sua última jogada.",
        lesson: "Gentil (nunca trai primeiro), firme (pune na hora) e capaz de perdoar (volta a cooperar se você voltar). Venceu os famosos torneios de Robert Axelrod."
      },
      {
        id: "rancoroso",
        name: "Rancoroso",
        icon: "🐘",
        description: "Coopera até ser traído uma única vez. Depois, trai para sempre.",
        lesson: "Muito firme, mas não perdoa: um único erro destrói a relação para sempre. Bom para dissuadir, ruim quando há mal-entendidos."
      },
      {
        id: "aleatorio",
        name: "Imprevisível",
        icon: "🎲",
        description: "Joga cara ou coroa a cada rodada.",
        lesson: "Sem padrão não há reputação: é impossível construir confiança com quem age ao acaso."
      }
    ],
    lesson:
      "Quando o jogo se repete e ninguém sabe quando vai acabar, a sombra do futuro muda tudo: a traição de hoje custa a cooperação de amanhã. As estratégias que vão bem costumam ser <strong>gentis</strong> (não traem primeiro), <strong>firmes</strong> (reagem à traição) e <strong>claras</strong> (fáceis de entender)."
  },

  signaling: {
    title: "Feirão de carros usados",
    intro:
      "Você tem dinheiro para comprar carros usados e revendê-los. Alguns são ótimos; outros são “bombas” que escondem defeitos. Só os vendedores sabem a verdade. Olhe os <strong>sinais</strong> de cada anúncio e decida.",
    payoffs: { buyGood: 10, buyBad: -8, pass: 0 },
    badgeThreshold: 5,
    signals: {
      garantia: { label: "Garantia de 1 ano no motor", costly: true, icon: "🛡️" },
      laudo: { label: "Laudo de vistoria independente", costly: true, icon: "📋" },
      historico: { label: "Histórico de revisões na concessionária", costly: true, icon: "🧾" },
      jura: { label: "“Nunca deu problema, juro!”", costly: false, icon: "🤞" },
      fotos: { label: "Fotos lindas, com filtro", costly: false, icon: "📸" },
      urgente: { label: "“Preciso vender hoje, oportunidade única!”", costly: false, icon: "⏰" },
      dono: { label: "“Único dono, carro de vovô”", costly: false, icon: "👵" }
    },
    cars: [
      { name: "Sedã prata 2018", price: "R$ 52 mil", good: true, signals: ["garantia", "historico"] },
      { name: "Hatch vermelho 2016", price: "R$ 31 mil", good: false, signals: ["jura", "fotos", "urgente"] },
      { name: "SUV preto 2019", price: "R$ 78 mil", good: true, signals: ["laudo", "garantia", "fotos"] },
      { name: "Picape branca 2015", price: "R$ 44 mil", good: false, signals: ["dono", "jura"] },
      { name: "Compacto azul 2017", price: "R$ 29 mil", good: true, signals: ["laudo"] },
      { name: "Sedã grafite 2017", price: "R$ 39 mil", good: false, signals: ["fotos", "dono", "urgente", "jura"] }
    ],
    lesson:
      "Sinais <strong>caros</strong> (garantia, laudo, histórico) só aparecem nos carros bons porque, para quem vende uma bomba, oferecê-los sairia caro demais. Sinais <strong>baratos</strong> (juras, fotos, pressa) qualquer um pode dar. Por isso não informam nada. O mesmo vale para diplomas, certificações e garantias de produtos."
  },

  commitment: {
    players: [
      { name: "Padaria Nova", short: "Nova", side: "A" },
      { name: "Rede Grande (você)", short: "Rede", side: "B" }
    ],
    // payoff = [Nova, Rede]
    tree: {
      player: 1,
      label: "Rede Grande decide antes",
      children: [
        {
          action: "Só fazer ameaças",
          node: {
            player: 0,
            label: "Padaria Nova decide",
            children: [
              { action: "Não abrir", payoff: [0, 10] },
              {
                action: "Abrir a loja",
                node: {
                  player: 1,
                  label: "Rede reage",
                  children: [
                    { action: "Aceitar a concorrência", payoff: [4, 6] },
                    { action: "Guerra de preços", payoff: [-2, 2] }
                  ]
                }
              }
            ]
          }
        },
        {
          action: "Queimar os navios (contrato de preço garantido)",
          node: {
            player: 0,
            label: "Padaria Nova decide",
            children: [
              { action: "Não abrir", payoff: [0, 9] },
              {
                action: "Abrir a loja",
                node: {
                  player: 1,
                  label: "Rede reage",
                  children: [
                    { action: "Aceitar a concorrência", payoff: [4, 3] },
                    { action: "Guerra de preços", payoff: [-2, 4] }
                  ]
                }
              }
            ]
          }
        }
      ]
    },
    unit: "mil R$/mês",
    commitmentExplainer:
      "O “contrato de preço garantido” é uma promessa pública e com multa: se um concorrente abrir, a Rede é <strong>obrigada</strong> a cobrir qualquer preço. Custa caro manter (o lucro cai de 10 para 9 mesmo sem rival), mas muda o que é racional fazer depois.",
    lesson:
      "Sem compromisso, a ameaça era blefe: depois da entrada, a Rede preferiria aceitar (6 &gt; 2), e a Nova sabia disso. Com o contrato, a guerra de preços passa a ser a melhor resposta da Rede (4 &gt; 3). A Nova antecipa e desiste. <strong>Limitar as próprias opções, de forma visível e irreversível, tornou a ameaça crível</strong> e rendeu 9 em vez de 6."
  },

  "final-challenge": { caseId: "acordo-climatico" }
};

export function getSimConfig(id) {
  return simulations[id] || null;
}
