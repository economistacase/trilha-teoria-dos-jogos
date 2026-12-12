// data/modules.js
// Estrutura da trilha: módulos → etapas → blocos de conteúdo.
// Edite textos à vontade; a interface lê tudo daqui.
//
// Tipos de bloco suportados (campo `type`):
//   lead      → parágrafo de abertura em destaque        { html }
//   text      → parágrafo(s) comuns (aceita HTML simples) { html }
//   concepts  → cards de conceitos                       { items: [{ icon, title, text }] }
//   examples  → cards de exemplos do mundo real          { items: [{ tag, title, text }] }
//   callout   → caixa de destaque                        { tone: "tip"|"example"|"warning", title, html }
//   matrix    → matriz de payoff interativa              { id, mode: "explore"|"findNash", required }
//   sim       → simulação jogável (ver data/simulations.js) { id, required }
//   case      → estudo de caso (ver data/cases.js)       { id, required }
//   videos    → cards de vídeo do módulo                 { module }
//   quiz      → quiz do módulo                           { module, required }
//
// `required: true` faz o botão "Concluir etapa" só liberar depois que a atividade for feita.

export const modules = [
  {
    id: "modulo0",
    number: 0,
    level: "Abertura",
    title: "O que é Teoria dos Jogos?",
    subtitle: "Despertando a curiosidade",
    description:
      "Descubra por que quase toda decisão importante da sua vida é, na verdade, um jogo estratégico.",
    icon: "🎲",
    color: "#7c3aed",
    estimatedTime: "10 min",
    steps: [
      {
        id: "m0-s1",
        title: "Desafio relâmpago",
        kind: "Desafio",
        minutes: 1,
        blocks: [
          {
            type: "lead",
            html: "Antes de qualquer explicação, uma decisão rápida. Não pense demais — escolha como você escolheria na vida real."
          },
          { type: "sim", id: "opening-dilemma", required: true }
        ]
      },
      {
        id: "m0-s2",
        title: "Afinal, o que é um jogo?",
        kind: "Leitura",
        minutes: 2,
        blocks: [
          {
            type: "lead",
            html: "Para a Teoria dos Jogos, <strong>jogo</strong> é qualquer situação em que <strong>o seu resultado depende também da escolha dos outros</strong>."
          },
          {
            type: "text",
            html: "Não precisa de tabuleiro, bola ou cartas. Dividir a conta do restaurante, escolher o preço do seu produto, decidir se vacina, cobrar um pênalti ou negociar um acordo entre países: tudo isso é jogo. Em todos eles, a pergunta certa não é só <em>“o que eu quero?”</em>, mas <em>“o que é melhor para mim, considerando o que o outro provavelmente vai fazer?”</em>"
          },
          {
            type: "concepts",
            items: [
              { icon: "👥", title: "Jogadores", text: "Quem decide. Pode ser uma pessoa, uma empresa, um time ou um país." },
              { icon: "🧭", title: "Estratégias", text: "As opções de cada jogador: baixar o preço, chutar no canto, cumprir o acordo…" },
              { icon: "🏆", title: "Recompensas (Payoffs)", text: "O que cada um ganha ou perde em cada combinação de escolhas: lucro, tempo, gols, bem-estar." },
              { icon: "🔗", title: "Interdependência", text: "O ponto-chave: o seu resultado depende da sua escolha <em>e</em> da escolha dos outros." }
            ]
          },
          {
            type: "examples",
            items: [
              { tag: "Futebol", title: "Cobrança de pênalti", text: "Batedor e goleiro decidem ao mesmo tempo. Ser previsível é fatal." },
              { tag: "Comércio", title: "Guerra de preços", text: "Duas padarias na mesma rua: baixar o preço atrai clientes… até a outra baixar também." },
              { tag: "Justiça", title: "Delação premiada", text: "Cada suspeito decide se colabora sem saber o que o outro vai dizer." },
              { tag: "Geopolítica", title: "Acordos climáticos", text: "Todos ganham se todos cortarem emissões, mas cada país prefere que os outros paguem a conta." }
            ]
          },
          {
            type: "callout",
            tone: "tip",
            title: "A pergunta de ouro",
            html: "Ao longo da trilha, você vai treinar um único hábito mental: <strong>colocar-se no lugar do outro antes de decidir</strong>."
          }
        ]
      },
      {
        id: "m0-s3",
        title: "Sua primeira matriz",
        kind: "Interativo",
        minutes: 3,
        blocks: [
          {
            type: "text",
            html: "Uma <strong>matriz de payoff</strong> é só uma tabela que resume o jogo. As <span class=\"tag-a\">linhas</span> são as opções do Jogador A; as <span class=\"tag-b\">colunas</span> são as opções do Jogador B. Em cada célula aparecem os dois resultados: o <span class=\"tag-a\">azul</span> é de A e o <span class=\"tag-b\">rosa</span> é de B."
          },
          {
            type: "callout",
            tone: "example",
            title: "Experimente",
            html: "Clique nas células para ler o que acontece em cada caso. Depois use os botões para ver a <strong>melhor resposta</strong> de cada jogador e revelar o <strong>equilíbrio</strong> — o resultado onde o jogo tende a parar."
          },
          { type: "matrix", id: "m0-mat-1", mode: "explore", required: true }
        ]
      },
      {
        id: "m0-s4",
        title: "Para assistir",
        kind: "Vídeo",
        minutes: 6,
        blocks: [
          { type: "text", html: "Dois vídeos curtos para fixar a ideia de interdependência. Assista quando quiser — eles não bloqueiam seu avanço." },
          { type: "videos", module: "modulo0" }
        ]
      },
      {
        id: "m0-s5",
        title: "Quiz de abertura",
        kind: "Quiz",
        minutes: 2,
        blocks: [{ type: "quiz", module: "modulo0", required: true }]
      }
    ]
  },

  {
    id: "modulo1",
    number: 1,
    level: "Básico",
    title: "As Regras do Jogo",
    subtitle: "Dilemas, estratégias dominantes e coordenação",
    description:
      "Jogue o Dilema do Prisioneiro, aprenda a identificar a escolha que vence sempre e entenda por que todos dirigem do mesmo lado da rua.",
    icon: "♟️",
    color: "#2563eb",
    estimatedTime: "15 min",
    steps: [
      {
        id: "m1-s1",
        title: "O Dilema do Prisioneiro",
        kind: "Simulação",
        minutes: 4,
        blocks: [
          {
            type: "lead",
            html: "O jogo mais famoso da Teoria dos Jogos mostra como pessoas racionais podem acabar num resultado ruim para todos."
          },
          {
            type: "text",
            html: "Escolha um cenário e jogue 5 rodadas. Atenção: em cada rodada você enfrenta <strong>alguém diferente</strong>, que você nunca mais vai encontrar. Ninguém sabe o que o outro vai fazer."
          },
          { type: "sim", id: "prisoners-dilemma", required: true }
        ]
      },
      {
        id: "m1-s2",
        title: "Estratégia dominante",
        kind: "Interativo",
        minutes: 3,
        blocks: [
          {
            type: "lead",
            html: "Uma estratégia é <strong>dominante</strong> quando é a melhor escolha <strong>não importa o que o outro faça</strong>."
          },
          {
            type: "text",
            html: "Truque prático: cubra mentalmente uma coluna de cada vez. Se o Posto Beta mantiver o preço, o que é melhor para o Alfa? E se o Beta fizer promoção? Se a resposta for a mesma nos dois casos, você encontrou uma estratégia dominante."
          },
          { type: "matrix", id: "m1-mat-1", mode: "explore", required: true },
          {
            type: "callout",
            tone: "warning",
            title: "O paradoxo",
            html: "Os dois postos seguem sua estratégia dominante e terminam com R$ 6 mil cada — menos do que os R$ 10 mil que teriam se ambos mantivessem o preço. Agir de forma individualmente racional pode gerar um resultado coletivamente ruim. Esse é o coração do Dilema do Prisioneiro."
          }
        ]
      },
      {
        id: "m1-s3",
        title: "Jogos de coordenação",
        kind: "Simulação",
        minutes: 4,
        blocks: [
          {
            type: "lead",
            html: "Nem todo jogo é conflito. Às vezes, todos querem a mesma coisa: <strong>estar alinhados</strong>."
          },
          {
            type: "text",
            html: "Dirigir pela direita ou pela esquerda tanto faz — desde que todo mundo escolha o mesmo lado. Em 1967, a Suécia trocou da esquerda para a direita num único dia (o <em>Dagen H</em>): o país inteiro precisou mudar junto, no mesmo minuto. Isso é um <strong>jogo de coordenação</strong>: existem vários bons resultados possíveis, e o desafio é todos acertarem o mesmo."
          },
          { type: "sim", id: "coordination", required: true },
          {
            type: "text",
            html: "Agora veja a mesma lógica numa matriz. Repare que existem <strong>dois equilíbrios</strong>: o jogo não diz qual vai acontecer, só que ficar desalinhado é ruim para todos."
          },
          { type: "matrix", id: "m1-mat-2", mode: "explore" }
        ]
      },
      {
        id: "m1-s4",
        title: "Para assistir",
        kind: "Vídeo",
        minutes: 9,
        blocks: [{ type: "videos", module: "modulo1" }]
      },
      {
        id: "m1-s5",
        title: "Quiz do Módulo 1",
        kind: "Quiz",
        minutes: 2,
        blocks: [{ type: "quiz", module: "modulo1", required: true }]
      }
    ]
  },

  {
    id: "modulo2",
    number: 2,
    level: "Intermediário",
    title: "Antecipando o Outro",
    subtitle: "Equilíbrio de Nash, jogos sequenciais e recursos comuns",
    description:
      "Cobre pênaltis contra uma IA que aprende seus padrões, pense de trás para frente numa árvore de decisão e tente salvar um lago da pesca predatória.",
    icon: "⚽",
    color: "#059669",
    estimatedTime: "20 min",
    steps: [
      {
        id: "m2-s1",
        title: "Equilíbrio de Nash",
        kind: "Interativo",
        minutes: 3,
        blocks: [
          {
            type: "lead",
            html: "Um <strong>Equilíbrio de Nash</strong> é uma combinação de escolhas em que <strong>ninguém se arrepende sozinho</strong>: dado o que o outro fez, nenhum jogador ganharia mudando a própria decisão."
          },
          {
            type: "text",
            html: "Na matriz, é a célula onde a melhor resposta de A e a melhor resposta de B se encontram. Na guerra de preços entre os postos, era “ambos fazem promoção”. Mas e quando <strong>nenhuma célula</strong> é estável? Explore a cobrança de pênalti abaixo."
          },
          { type: "matrix", id: "m2-mat-1", mode: "explore", required: true },
          {
            type: "callout",
            tone: "tip",
            title: "Estratégia mista",
            html: "Quando não há célula estável, o equilíbrio está em <strong>variar de forma imprevisível</strong>. O goleiro não pode “adivinhar” um padrão porque não existe padrão. Isso se chama <strong>estratégia mista</strong>."
          }
        ]
      },
      {
        id: "m2-s2",
        title: "Simulador de pênalti",
        kind: "Simulação",
        minutes: 4,
        blocks: [
          {
            type: "text",
            html: "Hora de testar na prática. O goleiro (ou batedor) controlado pela IA <strong>observa o seu histórico</strong> e tenta explorar qualquer padrão. Você consegue ser imprevisível?"
          },
          { type: "sim", id: "penalty-kick", required: true },
          {
            type: "callout",
            tone: "example",
            title: "Isso acontece no futebol de verdade",
            html: "Pesquisadores que analisaram milhares de pênaltis de ligas profissionais encontraram jogadores misturando cantos em proporções muito próximas das previstas pelo Equilíbrio de Nash — sem nunca terem estudado Teoria dos Jogos."
          }
        ]
      },
      {
        id: "m2-s3",
        title: "Jogos sequenciais",
        kind: "Simulação",
        minutes: 4,
        blocks: [
          {
            type: "lead",
            html: "Até aqui, todos decidiam <strong>ao mesmo tempo</strong>. Mas e quando um jogador age primeiro e o outro <strong>responde depois de ver</strong>?"
          },
          {
            type: "text",
            html: "Jogos em sequência são desenhados como uma <strong>árvore de decisão</strong>. A regra de ouro é <strong>pensar de trás para frente</strong>: antes de agir, pergunte o que o outro fará <em>depois</em> da sua jogada — e não o que ele <em>diz</em> que fará."
          },
          { type: "sim", id: "sequential-entry", required: true }
        ]
      },
      {
        id: "m2-s4",
        title: "A Tragédia dos Comuns",
        kind: "Simulação",
        minutes: 5,
        blocks: [
          {
            type: "lead",
            html: "Quando um recurso é de todos — um lago, uma avenida, o clima —, cada um tem incentivo para usar um pouco mais. Somados, esses “pouquinhos” podem destruir o recurso."
          },
          {
            type: "text",
            html: "Você e mais três pescadores dividem um lago. Os peixes se reproduzem, mas só se sobrar gente suficiente na água. Tente lucrar <em>e</em> manter o lago vivo por 8 temporadas."
          },
          { type: "sim", id: "commons", required: true },
          {
            type: "callout",
            tone: "example",
            title: "Existe saída",
            html: "A cientista política Elinor Ostrom ganhou o Nobel de Economia em 2009 mostrando que comunidades reais (pescadores, agricultores, vilarejos) evitam a tragédia criando <strong>regras próprias, fiscalização e punições graduais</strong>. Mudar as regras muda o jogo."
          }
        ]
      },
      {
        id: "m2-s5",
        title: "Estudo de caso: vacinação",
        kind: "Atividade",
        minutes: 4,
        blocks: [{ type: "case", id: "vacinacao", required: true }]
      },
      {
        id: "m2-s6",
        title: "Para assistir",
        kind: "Vídeo",
        minutes: 12,
        blocks: [{ type: "videos", module: "modulo2" }]
      },
      {
        id: "m2-s7",
        title: "Quiz do Módulo 2",
        kind: "Quiz",
        minutes: 2,
        blocks: [{ type: "quiz", module: "modulo2", required: true }]
      }
    ]
  },

  {
    id: "modulo3",
    number: 3,
    level: "Avançado Aplicado",
    title: "Estratégia no Mundo Real",
    subtitle: "Reputação, sinais, compromissos e o Desafio Final",
    description:
      "Enfrente perfis de IA em jogos repetidos, aprenda a separar qualidade real de blefe e conduza uma negociação climática internacional.",
    icon: "🌍",
    color: "#d97706",
    estimatedTime: "25 min",
    steps: [
      {
        id: "m3-s1",
        title: "Jogos repetidos e reputação",
        kind: "Simulação",
        minutes: 6,
        blocks: [
          {
            type: "lead",
            html: "No Dilema do Prisioneiro de uma rodada só, trair compensa. Mas quase nada na vida acontece uma única vez."
          },
          {
            type: "text",
            html: "Fornecedores, vizinhos, países parceiros: quando você <strong>vai encontrar o outro de novo</strong>, a traição de hoje tem preço amanhã. A reputação vira um ativo. Jogue contra diferentes perfis de IA — você não sabe quantas rodadas cada partida vai durar."
          },
          { type: "sim", id: "repeated-game", required: true }
        ]
      },
      {
        id: "m3-s2",
        title: "Sinalização e informação assimétrica",
        kind: "Simulação",
        minutes: 5,
        blocks: [
          {
            type: "lead",
            html: "Quando um lado sabe mais do que o outro (o vendedor conhece o carro, o candidato conhece a própria competência), como separar <strong>qualidade real</strong> de <strong>promessa vazia</strong>?"
          },
          {
            type: "text",
            html: "A resposta está nos <strong>sinais caros</strong>: coisas que só valem a pena para quem realmente tem qualidade. Uma garantia longa é barata para quem vende um bom produto e caríssima para quem vende um ruim. Já “confia em mim, está novinho” não custa nada para ninguém."
          },
          { type: "sim", id: "signaling", required: true }
        ]
      },
      {
        id: "m3-s3",
        title: "Compromisso crível e ameaças",
        kind: "Simulação",
        minutes: 5,
        blocks: [
          {
            type: "lead",
            html: "Conta a história que alguns comandantes, ao desembarcar, mandavam <strong>queimar os próprios navios</strong>. Sem rota de fuga, a ameaça de lutar até o fim ficava totalmente crível."
          },
          {
            type: "text",
            html: "Parece loucura abrir mão de opções, mas às vezes é a jogada mais inteligente. Volte ao duelo entre a Rede Grande e a Padaria Nova — só que agora <strong>você é a Rede</strong> e pode se comprometer antes de a rival decidir."
          },
          { type: "sim", id: "commitment", required: true }
        ]
      },
      {
        id: "m3-s4",
        title: "Desafio Final: acordo climático",
        kind: "Desafio Final",
        minutes: 6,
        blocks: [{ type: "sim", id: "final-challenge", required: true }]
      },
      {
        id: "m3-s5",
        title: "Para assistir",
        kind: "Vídeo",
        minutes: 27,
        blocks: [{ type: "videos", module: "modulo3" }]
      },
      {
        id: "m3-s6",
        title: "Quiz final",
        kind: "Quiz",
        minutes: 2,
        blocks: [{ type: "quiz", module: "modulo3", required: true }]
      }
    ]
  }
];

export function getModuleById(id) {
  return modules.find((m) => m.id === id) || null;
}
