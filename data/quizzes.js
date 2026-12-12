// data/quizzes.js

export const quizzesByModule = {
  modulo0: [
    {
      id: "m0-q1",
      context: "Conceito Fundamental",
      question:
        "Na Teoria dos Jogos, o que define se uma situação cotidiana pode ser analisada como um 'jogo'?",
      correctId: "b",
      options: [
        {
          id: "a",
          text: "Existir um tabuleiro, cartas ou um sistema oficial de pontuação.",
          feedback:
            "Não precisa de tabuleiro nem placar. Um 'jogo' aqui é qualquer interação estratégica da vida real."
        },
        {
          id: "b",
          text: "O seu resultado depender não apenas da sua escolha, mas também da escolha dos outros.",
          feedback:
            "Exato! Essa interdependência é o coração da Teoria dos Jogos: a melhor jogada depende do que o outro faz."
        },
        {
          id: "c",
          text: "Haver sempre um vencedor absoluto e um perdedor que sai sem nada.",
          feedback:
            "Nem sempre. Em muitos jogos (como acordos comerciais ou trânsito), todos podem ganhar ou todos podem perder juntos."
        }
      ]
    },
    {
      id: "m0-q2",
      context: "Comércio (Lei de Hotelling)",
      question:
        "Dois carrinhos de sorvete rivais disputam clientes em uma praia reta. Por que eles costumam estacionar bem no meio da praia, um ao lado do outro?",
      correctId: "c",
      options: [
        {
          id: "a",
          text: "Porque combinaram de dividir os custos de aluguel do espaço.",
          feedback:
            "Mesmo sem combinar nada — e sendo rivais — eles acabam indo para o centro por puro incentivo estratégico."
        },
        {
          id: "b",
          text: "Para facilitar a caminhada de quem está nas pontas da praia.",
          feedback:
            "Na verdade, ficar no centro piora a caminhada para quem está nas pontas. A escolha visa capturar clientes, não conforto geral."
        },
        {
          id: "c",
          text: "Porque, se um ficar no meio e o outro na ponta, quem está no meio captura a maior fatia da praia.",
          feedback:
            "Correto! Cada vendedor se move para o centro para não perder território para o rival — o mesmo vale para farmácias e postos de gasolina."
        }
      ]
    },
    {
      id: "m0-q3",
      context: "Cotidiano (A Conta do Restaurante)",
      question:
        "Um grupo de 6 amigos combina de dividir a conta do jantar igualmente no final. Qual incentivo estratégico isso cria?",
      correctId: "a",
      options: [
        {
          id: "a",
          text: "Cada pessoa tende a pedir pratos mais caros, já que paga apenas 1/6 do próprio pedido.",
          feedback:
            "Isso mesmo! Como o custo extra é diluído entre todos, mas o prazer do prato é só seu, a conta total dispara para todo mundo."
        },
        {
          id: "b",
          text: "Todos pedem os pratos mais baratos por solidariedade ao grupo.",
          feedback:
            "Na prática, o incentivo vai na direção oposta: se você pedir salada e os outros pedirem lagosta, você subsidia o jantar deles."
        },
        {
          id: "c",
          text: "Não muda nada, pois as pessoas escolhem comida apenas pelo gosto.",
          feedback:
            "As regras de divisão mudam o comportamento. Quando cada um paga o seu, o valor médio da conta costuma ser bem menor."
        }
      ]
    }
  ],

  modulo1: [
    {
      id: "m1-q1",
      context: "Justiça (Delação Premiada)",
      question:
        "No Dilema do Prisioneiro clássico, por que dois suspeitos que ficariam melhor em silêncio acabam frequentemente confessando?",
      correctId: "b",
      options: [
        {
          id: "a",
          text: "Porque eles não entendem as regras da proposta feita pela justiça.",
          feedback:
            "Eles entendem perfeitamente — o problema não é falta de informação, mas a estrutura de incentivos."
        },
        {
          id: "b",
          text: "Porque confessar é a melhor resposta individual, independentemente do que o comparsa fizer.",
          feedback:
            "Perfeito! Confessar é uma 'estratégia dominante': protege você se o outro trair e reduz sua pena se o outro ficar calado."
        },
        {
          id: "c",
          text: "Porque a soma das penas sempre é menor quando ambos confessam.",
          feedback:
            "Pelo contrário: a soma das penas seria menor se ambos cooperassem (ficassem calados). O dilema é justamente o conflito entre o individual e o coletivo."
        }
      ]
    },
    {
      id: "m1-q2",
      context: "Comércio (Guerra de Preços)",
      question:
        "Dois postos de combustível na mesma avenida decidem entre 'Manter Preço' ou 'Fazer Promoção'. Se 'Fazer Promoção' dá mais lucro individual qualquer que seja a ação do rival, como chamamos essa escolha?",
      correctId: "a",
      options: [
        {
          id: "a",
          text: "Estratégia Dominante.",
          feedback:
            "Correto! Uma estratégia é dominante quando supera todas as outras opções, não importa o que o adversário decida."
        },
        {
          id: "b",
          text: "Jogo de Coordenação.",
          feedback:
            "Em jogos de coordenação, o melhor para você muda conforme o que o outro escolhe (ex.: dirigir na direita ou na esquerda)."
        },
        {
          id: "c",
          text: "Estratégia Mista.",
          feedback:
            "Estratégia mista envolve sortear ou variar escolhas para ser imprevisível. Aqui há uma escolha claramente superior em todos os cenários."
        }
      ]
    },
    {
      id: "m1-q3",
      context: "Cotidiano (Jogos de Coordenação)",
      question:
        "Por que a maioria das pessoas continua usando o mesmo aplicativo de mensagens, mesmo quando surge um concorrente com mais recursos?",
      correctId: "c",
      options: [
        {
          id: "a",
          text: "Porque mudar de aplicativo é um Dilema do Prisioneiro clássico.",
          feedback:
            "Não há conflito de interesse aqui: todos querem estar no mesmo lugar. O desafio é coordenar a mudança ao mesmo tempo."
        },
        {
          id: "b",
          text: "Porque os usuários não valorizam novos recursos tecnológicos.",
          feedback:
            "Mesmo valorizando, um aplicativo de mensagens sem seus contatos tem valor próximo de zero."
        },
        {
          id: "c",
          text: "Porque se trata de um Jogo de Coordenação: o benefício depende de escolher o mesmo padrão que os outros.",
          feedback:
            "Exato! Assim como a mão de direção no trânsito, o valor está em todos estarem alinhados no mesmo equilíbrio."
        }
      ]
    }
  ],

  modulo2: [
    {
      id: "m2-q1",
      context: "Esportes (Equilíbrio de Nash)",
      question:
        "Na cobrança de pênalti no futebol, por que um batedor de elite não chuta sempre no seu canto favorito, mesmo sendo o chute mais preciso dele?",
      correctId: "b",
      options: [
        {
          id: "a",
          text: "Porque as regras do futebol proíbem repetir o mesmo canto.",
          feedback:
            "Não existe essa regra. A mudança de canto é puramente estratégica."
        },
        {
          id: "b",
          text: "Porque, se ele for previsível, o goleiro se antecipa e defende; variar mantém o equilíbrio.",
          feedback:
            "Na mosca! Essa é a intuição da estratégia mista no Equilíbrio de Nash: ser imprevisível impede que o adversário explore um padrão."
        },
        {
          id: "c",
          text: "Porque chutar no meio do gol sempre garante 100% de aproveitamento.",
          feedback:
            "Se o batedor sempre chutasse no meio, o goleiro simplesmente ficaria parado e defenderia todas."
        }
      ]
    },
    {
      id: "m2-q2",
      context: "Políticas Públicas (Tragédia dos Comuns)",
      question:
        "Em uma cidade com trânsito congestionado, cada morador prefere ir de carro por ser mais rápido individualmente, mas o resultado final é um engarrafamento para todos. O que isso ilustra?",
      correctId: "a",
      options: [
        {
          id: "a",
          text: "Tragédia dos Comuns: o uso individual racional sobrecarrega um recurso compartilhado.",
          feedback:
            "Correto! Cada motorista colhe o conforto do carro sozinho, mas divide o custo do congestionamento com toda a cidade."
        },
        {
          id: "b",
          text: "Sinalização de mercado: motoristas mostram poder aquisitivo.",
          feedback:
            "O foco aqui não é transmitir informação sobre qualidade, mas sim o esgotamento de um recurso público de livre acesso (as vias)."
        },
        {
          id: "c",
          text: "Jogo sequencial com informação perfeita.",
          feedback:
            "No trânsito diário, milhares de pessoas decidem simultaneamente, criando um problema clássico de ação coletiva."
        }
      ]
    },
    {
      id: "m2-q3",
      context: "Negócios (Jogos Sequenciais)",
      question:
        "Uma pequena padaria avalia abrir perto de uma grande rede. A rede ameaça: 'Se você abrir, vou vender pão abaixo do custo para te quebrar'. Como a árvore de decisão ajuda a pequena padaria?",
      correctId: "c",
      options: [
        {
          id: "a",
          text: "Mostra que a pequena padaria nunca deve enfrentar uma empresa maior.",
          feedback:
            "Nem sempre! O tamanho da rival não torna automaticamente a ameaça lucrativa para ela."
        },
        {
          id: "b",
          text: "Ignora o futuro e olha apenas quem tem mais dinheiro hoje.",
          feedback:
            "Pelo contrário: jogos sequenciais olham de trás para frente, analisando o que será racional fazer *depois* da entrada."
        },
        {
          id: "c",
          text: "Permite avaliar se cumprir a ameaça realmente vale a pena para a grande rede ou se é apenas blefe.",
          feedback:
            "Exato! Se vender abaixo do custo der um prejuízo enorme à rede depois que a rival já abriu, a ameaça não é crível."
        }
      ]
    }
  ],

  modulo3: [
    {
      id: "m3-q1",
      context: "Comércio e Geopolítica (Jogos Repetidos)",
      question:
        "No famoso Torneio de Axelrod, por que a estratégia 'Olho por Olho' (Tit-for-Tat) — começar cooperando e depois copiar a última jogada do rival — teve tanto sucesso?",
      correctId: "b",
      options: [
        {
          id: "a",
          text: "Porque ela trai o adversário logo na primeira rodada para abrir vantagem.",
          feedback:
            "Não! Uma das forças do 'Olho por Olho' é ser gentil no início: nunca é a primeira a trair."
        },
        {
          id: "b",
          text: "Porque é cooperativa no início, pune traições imediatamente e perdoa se o outro voltar a cooperar.",
          feedback:
            "Perfeito! Em jogos repetidos, clareza, firmeza e capacidade de perdão constroem cooperação duradoura."
        },
        {
          id: "c",
          text: "Porque ela ignora o que o adversário faz e coopera sempre.",
          feedback:
            "Cooperar sempre sem reagir a traições faz o jogador ser explorado por rivais oportunistas."
        }
      ]
    },
    {
      id: "m3-q2",
      context: "Consumo (Sinalização)",
      question:
        "Por que uma montadora de carros confiável oferece 5 anos de garantia total, enquanto uma marca de baixa qualidade evita fazer o mesmo?",
      correctId: "a",
      options: [
        {
          id: "a",
          text: "Porque a garantia funciona como um sinal crível: para a marca ruim, copiar essa promessa custaria caro demais em consertos.",
          feedback:
            "Exato! Um bom sinal estratégico é barato para quem tem qualidade real e proibitivo para quem está blefando."
        },
        {
          id: "b",
          text: "Porque os consumidores não ligam para o preço, apenas para o tempo de garantia.",
          feedback:
            "Consumidores olham preço e qualidade; a garantia resolve a dúvida sobre a qualidade oculta (informação assimétrica)."
        },
        {
          id: "c",
          text: "Porque a lei obriga todas as marcas boas a darem 5 anos de garantia.",
          feedback:
            "A garantia estendida é uma decisão estratégica voluntária justamente para se diferenciar no mercado."
        }
      ]
    },
    {
      id: "m3-q3",
      context: "Geopolítica e Negociação (Compromisso Crível)",
      question:
        "Na metáfora estratégica de 'queimar os próprios navios' ao chegar a um território inimigo, por que eliminar a própria rota de fuga pode fortalecer um jogador?",
      correctId: "c",
      options: [
        {
          id: "a",
          text: "Porque reduz os custos de manutenção da frota.",
          feedback:
            "O objetivo não é financeiro, mas sim alterar as expectativas do adversário."
        },
        {
          id: "b",
          text: "Porque esconde do adversário quantos soldados existem.",
          feedback:
            "Na verdade, o compromisso crível só funciona quando o adversário *vê* claramente que você não pode mais recuar."
        },
        {
          id: "c",
          text: "Porque convence o adversário de que você não vai recuar, mudando o cálculo estratégico dele.",
          feedback:
            "Correto! Limitar as próprias opções de forma visível e irreversível transforma uma promessa ou ameaça em compromisso crível."
        }
      ]
    }
  ]
};