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
      language: "EN (legendas PT-BR)",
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
      title: "Estratégia Mista vs. Pura: Cobrança de Pênaltis",
      channel: "Economics in Many Lessons",
      youtubeId: "k8x5Gmgrnp8",
      duration: "6 min",
      language: "EN (legendas PT-BR)",
      summary:
        "Explica visualmente por que batedores e goleiros precisam ser imprevisíveis e como nasce o Equilíbrio de Nash em estratégias mistas."
    },
    {
      id: "m2-vid-2",
      title: "A Tragédia dos Comuns: como evitá-la?",
      channel: "EconClips",
      youtubeId: "tLnA0AO2lXA",
      duration: "6 min",
      language: "EN (legendas PT-BR)",
      summary:
        "Animação objetiva sobre o esgotamento de recursos compartilhados (como trânsito, pesca e meio ambiente) e quais regras ajudam a resolver o problema."
    }
  ],

  modulo3: [
    {
      id: "m3-vid-1",
      title: "O Que a Teoria dos Jogos Revela Sobre a Vida, o Universo e Tudo Mais",
      channel: "Veritasium em Português",
      youtubeId: "SUbZjsgBAIE",
      duration: "27 min (Bônus)",
      language: "PT-BR (Dublado)",
      summary:
        "Vídeo de encerramento sobre jogos repetidos, reputação e o famoso Torneio de Axelrod — mostrando por que a estratégia 'Olho por Olho' (Tit-for-Tat) vence no longo prazo."
    }
  ]
};

/**
 * Retorna a URL pronta para uso no atributo `src` de um <iframe>.
 * Funciona tanto para vídeos tradicionais quanto para YouTube Shorts.
 */
export function getEmbedUrl(youtubeId) {
  return `https://www.youtube.com/embed/${youtubeId}?rel=0&modestbranding=1`;
}