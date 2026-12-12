// data/matrices.js

export const matricesByModule = {
  modulo0: [
    {
      id: "m0-mat-1",
      title: "A Conta do Restaurante",
      theme: "Cotidiano",
      concept: "Interdependência Estratégica",
      size: "2x2",
      description:
        "Dois amigos combinam de dividir a conta igualmente no final. Os valores representam a satisfação líquida (prazer do prato menos o peso no bolso).",
      playerA: {
        name: "Você",
        color: "#2563eb",
        strategies: ["Prato Simples", "Prato Caro"]
      },
      playerB: {
        name: "Amigo",
        color: "#db2777",
        strategies: ["Prato Simples", "Prato Caro"]
      },
      cells: [
        [
          {
            payoffA: 8,
            payoffB: 8,
            labelA: "8 pts",
            labelB: "8 pts",
            isNash: false,
            explanation:
              "Ambos comem bem e pagam uma conta justa. É o melhor resultado coletivo, mas exige confiança mútua."
          },
          {
            payoffA: 2,
            payoffB: 10,
            labelA: "2 pts",
            labelB: "10 pts",
            isNash: false,
            explanation:
              "Você pede simples, mas acaba subsidiando metade do prato caro do seu amigo. Ótimo para ele, péssimo para você."
          }
        ],
        [
          {
            payoffA: 10,
            payoffB: 2,
            labelA: "10 pts",
            labelB: "2 pts",
            isNash: false,
            explanation:
              "Você aproveita o prato caro pagando apenas metade do custo extra, enquanto seu amigo arca com a diferença."
          },
          {
            payoffA: 4,
            payoffB: 4,
            labelA: "4 pts",
            labelB: "4 pts",
            isNash: true,
            explanation:
              "Equilíbrio de Nash: com medo de subsidiar o outro, ambos pedem caro e saem com uma conta salgada demais."
          }
        ]
      ]
    }
  ],

  modulo1: [
    {
      id: "m1-mat-1",
      title: "Guerra de Preços entre Postos",
      theme: "Comércio",
      concept: "Dilema do Prisioneiro e Estratégia Dominante",
      size: "2x2",
      description:
        "Dois postos na mesma avenida decidem o preço da gasolina na semana. Os valores representam o lucro semanal em milhares de reais.",
      playerA: {
        name: "Posto Alfa",
        color: "#2563eb",
        strategies: ["Manter Preço", "Fazer Promoção"]
      },
      playerB: {
        name: "Posto Beta",
        color: "#db2777",
        strategies: ["Manter Preço", "Fazer Promoção"]
      },
      cells: [
        [
          {
            payoffA: 10,
            payoffB: 10,
            labelA: "R$ 10 mil",
            labelB: "R$ 10 mil",
            isNash: false,
            explanation:
              "Ambos preservam a margem de lucro e dividem os clientes. Porém, cada um tem a tentação de baixar o preço para roubar o mercado."
          },
          {
            payoffA: 3,
            payoffB: 14,
            labelA: "R$ 3 mil",
            labelB: "R$ 14 mil",
            isNash: false,
            explanation:
              "O Posto Beta faz promoção sozinho e captura quase toda a avenida, deixando o Posto Alfa no prejuízo."
          }
        ],
        [
          {
            payoffA: 14,
            payoffB: 3,
            labelA: "R$ 14 mil",
            labelB: "R$ 3 mil",
            isNash: false,
            explanation:
              "O Posto Alfa rouba a clientela do rival e maximiza o lucro da semana."
          },
          {
            payoffA: 6,
            payoffB: 6,
            labelA: "R$ 6 mil",
            labelB: "R$ 6 mil",
            isNash: true,
            explanation:
              "Equilíbrio de Nash: 'Fazer Promoção' é estratégia dominante para ambos. Os dois entram em guerra de preços e lucram menos do que se mantivessem o preço."
          }
        ]
      ]
    },
    {
      id: "m1-mat-2",
      title: "Qual Aplicativo de Mensagens Usar?",
      theme: "Cotidiano e Tecnologia",
      concept: "Jogo de Coordenação",
      size: "2x2",
      description:
        "Você e seus contatos decidem qual aplicativo usar. O valor do app depende de estarem no mesmo lugar.",
      playerA: {
        name: "Você",
        color: "#2563eb",
        strategies: ["App Popular", "App Novo"]
      },
      playerB: {
        name: "Seus Contatos",
        color: "#db2777",
        strategies: ["App Popular", "App Novo"]
      },
      cells: [
        [
          {
            payoffA: 10,
            payoffB: 10,
            labelA: "10 pts",
            labelB: "10 pts",
            isNash: true,
            explanation:
              "Equilíbrio de Nash: todos estão no mesmo aplicativo e conseguem conversar sem atrito."
          },
          {
            payoffA: 0,
            payoffB: 0,
            labelA: "0 pts",
            labelB: "0 pts",
            isNash: false,
            explanation:
              "Descoordenação total: você envia mensagens onde ninguém está lendo."
          }
        ],
        [
          {
            payoffA: 0,
            payoffB: 0,
            labelA: "0 pts",
            labelB: "0 pts",
            isNash: false,
            explanation:
              "Mesmo que o App Novo tenha ótimos recursos, ele não serve de nada se seus contatos não migrarem juntos."
          },
          {
            payoffA: 12,
            payoffB: 12,
            labelA: "12 pts",
            labelB: "12 pts",
            isNash: true,
            explanation:
              "Equilíbrio de Nash: se todos migrarem juntos para o App Novo, todos ganham recursos melhores. O difícil é coordenar a virada."
          }
        ]
      ]
    }
  ],

  modulo2: [
    {
      id: "m2-mat-1",
      title: "Cobrança de Pênalti",
      theme: "Esportes",
      concept: "Equilíbrio de Nash em Estratégias Mistas (3x3)",
      size: "3x3",
      description:
        "Batedor e Goleiro escolhem simultaneamente o canto. Os valores mostram a chance (%) de gol para o Batedor e de defesa para o Goleiro. Não existe escolha fixa invencível!",
      playerA: {
        name: "Batedor",
        color: "#2563eb",
        strategies: ["Chutar Esquerda", "Chutar Centro", "Chutar Direita"]
      },
      playerB: {
        name: "Goleiro",
        color: "#db2777",
        strategies: ["Pular Esquerda", "Ficar no Centro", "Pular Direita"]
      },
      cells: [
        [
          {
            payoffA: 30,
            payoffB: 70,
            labelA: "30% gol",
            labelB: "70% defesa",
            isNash: false,
            explanation:
              "O goleiro acertou o canto esquerdo! Grande vantagem para a defesa."
          },
          {
            payoffA: 90,
            payoffB: 10,
            labelA: "90% gol",
            labelB: "10% defesa",
            isNash: false,
            explanation:
              "O goleiro ficou parado no centro enquanto a bola foi no canto esquerdo. Quase certeza de gol."
          },
          {
            payoffA: 95,
            payoffB: 5,
            labelA: "95% gol",
            labelB: "5% defesa",
            isNash: false,
            explanation:
              "Goleiro deslocado para o lado oposto. Gol praticamente garantido."
          }
        ],
        [
          {
            payoffA: 85,
            payoffB: 15,
            labelA: "85% gol",
            labelB: "15% defesa",
            isNash: false,
            explanation:
              "O goleiro pulou para a esquerda e deixou o meio aberto."
          },
          {
            payoffA: 10,
            payoffB: 90,
            labelA: "10% gol",
            labelB: "90% defesa",
            isNash: false,
            explanation:
              "O goleiro não caiu na finta e defendeu facilmente no meio do gol."
          },
          {
            payoffA: 85,
            payoffB: 15,
            labelA: "85% gol",
            labelB: "15% defesa",
            isNash: false,
            explanation:
              "O goleiro pulou para a direita e a bola entrou limpa no centro."
          }
        ],
        [
          {
            payoffA: 95,
            payoffB: 5,
            labelA: "95% gol",
            labelB: "5% defesa",
            isNash: false,
            explanation:
              "Goleiro pulou para a esquerda; chute firme na direita sem chance de defesa."
          },
          {
            payoffA: 90,
            payoffB: 10,
            labelA: "90% gol",
            labelB: "10% defesa",
            isNash: false,
            explanation:
              "Goleiro parado no centro não alcança o chute no canto direito."
          },
          {
            payoffA: 25,
            payoffB: 75,
            labelA: "25% gol",
            labelB: "75% defesa",
            isNash: false,
            explanation:
              "O goleiro leu o chute na direita e fez uma grande defesa. Como nenhuma célula é estável, ambos precisam variar (estratégia mista)."
          }
        ]
      ]
    },
    {
      id: "m2-mat-2",
      title: "Vacinar ou Pegar Carona?",
      theme: "Saúde Pública",
      concept: "Carona (free-rider) e Múltiplos Equilíbrios",
      size: "2x2",
      description:
        "Dois vizinhos decidem se tomam uma vacina que tem um pequeno incômodo (fila, dor no braço). Se um vacina, o risco de contágio cai também para o outro. Os valores representam bem-estar.",
      playerA: {
        name: "Vizinho A",
        color: "#2563eb",
        strategies: ["Vacinar", "Não Vacinar"]
      },
      playerB: {
        name: "Vizinho B",
        color: "#db2777",
        strategies: ["Vacinar", "Não Vacinar"]
      },
      cells: [
        [
          {
            payoffA: 8,
            payoffB: 8,
            labelA: "8 pts",
            labelB: "8 pts",
            isNash: false,
            explanation:
              "Os dois protegidos. Ótimo para o coletivo — mas cada um sente a tentação de pular o incômodo e 'pegar carona' na proteção do outro."
          },
          {
            payoffA: 7,
            payoffB: 9,
            labelA: "7 pts",
            labelB: "9 pts",
            isNash: true,
            explanation:
              "Equilíbrio de Nash: A vacinou e, com isso, também protege B. B pega carona sem o incômodo. Nenhum dos dois ganha mudando sozinho."
          }
        ],
        [
          {
            payoffA: 9,
            payoffB: 7,
            labelA: "9 pts",
            labelB: "7 pts",
            isNash: true,
            explanation:
              "Equilíbrio de Nash: agora é A quem pega carona na vacina de B. Mesmo raciocínio, papéis invertidos."
          },
          {
            payoffA: 1,
            payoffB: 1,
            labelA: "1 pt",
            labelB: "1 pt",
            isNash: false,
            explanation:
              "Ninguém se protege e a doença circula. Aqui, qualquer um dos dois ganharia muito vacinando — por isso essa célula não é estável."
          }
        ]
      ]
    }
  ],

  modulo3: [
    {
      id: "m3-mat-1",
      title: "Acordo Climático Internacional",
      theme: "Geopolítica",
      concept: "Jogos Repetidos e Compromisso Crível",
      size: "2x2",
      description:
        "Dois blocos econômicos decidem se cumprem metas caras de redução de carbono ou se continuam poluindo para crescer mais rápido no curto prazo.",
      playerA: {
        name: "Bloco A",
        color: "#2563eb",
        strategies: ["Cumprir Meta", "Manter Poluição"]
      },
      playerB: {
        name: "Bloco B",
        color: "#db2777",
        strategies: ["Cumprir Meta", "Manter Poluição"]
      },
      cells: [
        [
          {
            payoffA: 10,
            payoffB: 10,
            labelA: "+10",
            labelB: "+10",
            isNash: false,
            explanation:
              "Clima estabilizado e transição verde equilibrada. Em jogos repetidos com sanções comerciais, essa cooperação pode se sustentar."
          },
          {
            payoffA: 2,
            payoffB: 12,
            labelA: "+2",
            labelB: "+12",
            isNash: false,
            explanation:
              "O Bloco A arca com o custo ambiental sozinho enquanto o Bloco B pega carona nos ganhos climáticos sem frear sua indústria."
          }
        ],
        [
          {
            payoffA: 12,
            payoffB: 2,
            labelA: "+12",
            labelB: "+2",
            isNash: false,
            explanation:
              "O Bloco A cresce rápido no curto prazo às custas do esforço ambiental do Bloco B."
          },
          {
            payoffA: 4,
            payoffB: 4,
            labelA: "+4",
            labelB: "+4",
            isNash: true,
            explanation:
              "Equilíbrio de Nash (em rodada única): sem mecanismos de punição ou reputação em jogos repetidos, ambos poluem e sofrem com a crise climática."
          }
        ]
      ]
    }
  ]
};

/**
 * Busca uma matriz específica pelo ID em qualquer módulo.
 */
export function getMatrixById(matrixId) {
  for (const moduleMatrices of Object.values(matricesByModule)) {
    const found = moduleMatrices.find((m) => m.id === matrixId);
    if (found) return found;
  }
  return null;
}