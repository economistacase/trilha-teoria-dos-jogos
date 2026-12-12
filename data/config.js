// data/config.js
// Configurações gerais do site.

export const config = {
  registration: {
    // Exigir cadastro antes de liberar a trilha.
    required: true,

    // URL do "App da Web" do Google Apps Script que grava na sua planilha.
    // Passo a passo no README (seção "Cadastro de usuários").
    // Enquanto estiver vazia, o cadastro funciona só no navegador e NADA é enviado.
    endpoint: "https://script.google.com/macros/s/AKfycbxbp5h2VopFyCeNRFLDFiC1NYWdDs23lyOIAlPooNKGyJZQ26lq3ERqZ7n9NLvrCoNMxA/exec",

    // Registrar marcos de progresso (módulo concluído e perfil do Desafio Final).
    trackProgress: true,

    // E-mail (opcional) exibido no aviso de privacidade para pedidos de exclusão de dados.
    contactEmail: "economistacase@gmail.com"
  }
};

// Opções dos campos de seleção do formulário de cadastro.
export const registrationOptions = {
  formacao: [
    "Ensino fundamental",
    "Ensino médio",
    "Ensino técnico",
    "Graduação em andamento",
    "Graduação completa",
    "Especialização / MBA",
    "Mestrado",
    "Doutorado"
  ],
  area: [
    "Economia",
    "Administração / Negócios",
    "Contabilidade / Finanças",
    "Direito",
    "Engenharia / Tecnologia",
    "Ciências Sociais / Política",
    "Saúde",
    "Educação",
    "Comunicação / Marketing",
    "Exatas (Matemática, Física, Estatística)",
    "Outra"
  ],
  ocupacao: [
    "Estudante",
    "Professor(a) / Pesquisador(a)",
    "Profissional do setor privado",
    "Servidor(a) público(a)",
    "Empreendedor(a) / Autônomo(a)",
    "Em busca de oportunidade",
    "Aposentado(a)",
    "Outra"
  ],
  origem: [
    "Indicação de amigo/colega",
    "Professor(a) / aula",
    "Instagram",
    "LinkedIn",
    "WhatsApp",
    "YouTube",
    "Busca no Google",
    "Outro"
  ]
};
