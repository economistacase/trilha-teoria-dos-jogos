// data/videos.js

export const videosByModule = {
  modulo0: [
    {
      id: "m0-vid-1",
      title: "O Dilema do Prisioneiro (#shorts)",
      channel: "Ciência Todo Dia",
      youtubeId: "AltnwpraC9c",
      duration: "1 min",
      language: "PT-BR",
      summary:
        "Introdução relâmpago para fisgar a atenção logo na abertura, mostrando como a melhor escolha individual pode gerar um resultado pior para todos."
    },
    {
      id: "m0-vid-2",
      title: "Como vencer o Dilema do Prisioneiro",
      channel: "TED-Ed",
      youtubeId: "emyi4z-O0ls",
      duration: "5 min",
      language: "EN (com legendas em português)",
      subtitles: true, // abre com a legenda em português ligada
      summary:
        "Animação leve e intuitiva que apresenta a ideia de interdependência estratégica usando um cenário simples, sem nenhuma fórmula matemática."
    }
  ],

  modulo1: [
    {
      id: "m1-vid-1",
      title: "Delação Premiada e Teoria dos Jogos",
      channel: "Nerdologia",
      youtubeId: "EvjdS4vWdc8",
      duration: "9 min",
      language: "PT-BR",
      summary:
        "Mostra como o Dilema do Prisioneiro e a estratégia dominante funcionam na prática dentro do sistema de justiça brasileiro."
    }
  ],

  modulo2: [
    {
      id: "m2-vid-1",
      title: "O Gênio Louco que Descobriu Por Que Você Sempre Perde",
      channel: "Paralaxe do Poder",
      youtubeId: "L3LAGN0rwQA",
      duration: "12 min",
      language: "PT-BR",
      summary:
        "A história de John Nash (o matemático de Uma Mente Brilhante) e uma explicação simples de como funciona o Equilíbrio de Nash. Complementa a simulação do pênalti: lá, o equilíbrio aparece quando ninguém consegue tirar vantagem sendo previsível."
    },
    {
      id: "m2-vid-2",
      title: "Recursos comuns: entenda esse conceito",
      channel: "Canal do Por Quê? (Economia Animada)",
      youtubeId: "Jn0YJgu7iDI",
      duration: "5 min",
      language: "PT-BR",
      summary:
        "Animação curta sobre recursos que são de todos, como o ar e a água de rios e lagos: por que tendem a ser usados em excesso e o que fazer para incentivar o bom uso."
    }
  ],

  modulo3: [
    {
      id: "m3-vid-1",
      title: "Cooperação: Teoria dos Jogos",
      channel: "Finanças 101",
      youtubeId: "gKiwFTCxHZw",
      duration: "9 min",
      language: "PT-BR",
      summary:
        "Vídeo de encerramento sobre jogos repetidos: o que favorece e o que atrapalha a cooperação entre concorrentes, como histórico, reputação e punição. É a mesma lógica do jogo repetido da primeira etapa deste módulo."
    }
  ]
};

/**
 * Retorna a URL pronta para uso no atributo `src` de um <iframe>.
 * Funciona tanto para vídeos tradicionais quanto para YouTube Shorts.
 */
export function getEmbedUrl(youtubeId, { subtitles = false } = {}) {
  // hl e cc_lang_pref: interface e legendas em português sempre que o vídeo tiver.
  // subtitles: true (vídeos em outro idioma) já abre com a legenda ligada.
  return `https://www.youtube.com/embed/${youtubeId}?rel=0&modestbranding=1&hl=pt-BR&cc_lang_pref=pt-BR${subtitles ? "&cc_load_policy=1" : ""}`;
}