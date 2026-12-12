// data/achievements.js
// Medalhas, níveis e regras de pontuação.

export const points = {
  step: 10, // concluir uma etapa
  quizCorrect: 10, // acertar uma pergunta na primeira tentativa
  sim: 20, // concluir uma simulação pela primeira vez
  achievement: 25 // bônus por medalha
};

export const achievements = [
  { id: "primeiro-passo", icon: "👣", title: "Primeiro Passo", description: "Concluiu a primeira etapa da trilha." },
  { id: "modulo0", icon: "🎲", title: "Curiosidade Despertada", description: "Concluiu o Módulo 0." },
  { id: "modulo1", icon: "♟️", title: "Conhece as Regras", description: "Concluiu o Módulo 1." },
  { id: "modulo2", icon: "⚽", title: "Antecipa o Outro", description: "Concluiu o Módulo 2." },
  { id: "modulo3", icon: "🌍", title: "Estrategista do Mundo Real", description: "Concluiu o Módulo 3." },
  { id: "quiz-perfeito", icon: "🎯", title: "Quiz Perfeito", description: "Acertou todas as perguntas de um quiz de primeira." },
  { id: "detetive-dominancia", icon: "🔎", title: "Detetive da Dominância", description: "Jogou o Dilema do Prisioneiro até o fim e descobriu a estratégia dominante." },
  { id: "cacador-de-equilibrios", icon: "⚖️", title: "Caçador de Equilíbrios", description: "Encontrou corretamente todos os Equilíbrios de Nash de uma matriz." },
  { id: "imprevisivel", icon: "🥅", title: "Imprevisível", description: "Marcou 7+ gols como batedor ou fez 4+ defesas como goleiro." },
  { id: "guardiao-do-lago", icon: "🐟", title: "Guardião do Lago", description: "Terminou a pesca com o lago saudável (50+ peixes)." },
  { id: "pensa-de-tras-pra-frente", icon: "🌳", title: "Pensa de Trás pra Frente", description: "Analisou uma árvore de decisão com indução reversa." },
  { id: "diplomata-axelrod", icon: "🪞", title: "Diplomata de Axelrod", description: "Enfrentou todos os perfis de IA nos jogos repetidos." },
  { id: "detector-de-blefe", icon: "🕵️", title: "Detector de Blefe", description: "Acertou 5+ decisões no feirão de carros usados." },
  { id: "estrategista-cooperativo", icon: "🤝", title: "Cooperador Estratégico", description: "Recebeu o perfil Cooperador Estratégico no Desafio Final." },
  { id: "mestre-dos-jogos", icon: "👑", title: "Mestre dos Jogos", description: "Concluiu a trilha inteira." }
];

// Níveis por pontuação (ordem crescente).
export const ranks = [
  { min: 0, title: "Curioso" },
  { min: 150, title: "Aprendiz" },
  { min: 400, title: "Estrategista" },
  { min: 700, title: "Mestre dos Jogos" }
];

export function getAchievement(id) {
  return achievements.find((a) => a.id === id) || null;
}
