/**
 * Trilha de Teoria dos Jogos — receptor de cadastros e progresso (Google Apps Script)
 * Autoria: Raimundo Casé - Economista
 *
 * COMO USAR (resumo — passo a passo completo no README):
 *  1. Crie uma planilha no Google Sheets.
 *  2. Menu Extensões → Apps Script. Apague o conteúdo e cole ESTE arquivo inteiro.
 *  3. Implantar → Nova implantação → tipo "App da Web"
 *       Executar como: Eu   |   Quem pode acessar: Qualquer pessoa
 *  4. Autorize o acesso e copie a URL que termina em /exec.
 *  5. Cole essa URL em data/config.js → registration.endpoint
 *
 * As abas "Cadastros" e "Progresso" são criadas automaticamente no primeiro envio.
 *
 * SEM DUPLICADOS: cada e-mail ocupa UMA linha na aba "Cadastros". Se a mesma pessoa
 * se cadastrar de novo (após sair, ou em outro aparelho), a linha dela é atualizada.
 * Para juntar duplicados antigos, rode uma vez a função mesclarDuplicados()
 * (no editor: escolha a função no topo e clique em "Executar").
 */

const ABA_CADASTROS = "Cadastros";
const ABA_PROGRESSO = "Progresso";

const COLUNAS_CADASTRO = [
  "Data/hora", "Tipo", "ID", "Nome", "E-mail", "Formação", "Área", "Ocupação",
  "Instituição", "Cidade/UF", "Como conheceu", "Aceita novidades", "Consentimento LGPD",
  "Última atualização", "Nº de envios", "Outros IDs"
];
// Posições (1 = coluna A) usadas na atualização da linha existente.
const COL = { tipo: 2, id: 3, email: 5, dados: 4, ultima: 14, envios: 15, outrosIds: 16 };
const COLUNAS_PROGRESSO = ["Data/hora", "ID", "Nome", "E-mail", "Evento", "Detalhe", "Pontos"];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    const planilha = SpreadsheetApp.getActiveSpreadsheet();
    const agora = new Date();

    if (d.type === "cadastro" || d.type === "atualizacao_cadastro") {
      salvarCadastro(aba(planilha, ABA_CADASTROS, COLUNAS_CADASTRO), d, agora);
    } else if (d.type === "progresso") {
      aba(planilha, ABA_PROGRESSO, COLUNAS_PROGRESSO).appendRow([
        agora, limpar(d.id), limpar(d.nome), limpar(d.email), limpar(d.evento), limpar(d.detalhe), limpar(d.pontos)
      ]);
    }
    return resposta({ ok: true });
  } catch (err) {
    return resposta({ ok: false, erro: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/** Insere a pessoa ou, se o e-mail já existir, atualiza a linha dela. */
function salvarCadastro(sh, d, agora) {
  const email = normalizarEmail(d.email);
  const dados = [
    limpar(d.nome), limpar(email), limpar(d.formacao), limpar(d.area), limpar(d.ocupacao),
    limpar(d.instituicao), limpar(d.cidade), limpar(d.origem),
    d.novidades ? "Sim" : "Não", d.consentimento ? "Sim" : "Não"
  ];
  const linha = encontrarLinha(sh, email);

  if (!linha) {
    sh.appendRow([agora, d.type === "cadastro" ? "Novo" : "Atualização", limpar(d.id)].concat(dados, [agora, 1, ""]));
    return;
  }

  const atual = sh.getRange(linha, 1, 1, COLUNAS_CADASTRO.length).getValues()[0];
  const envios = (Number(atual[COL.envios - 1]) || 1) + 1;
  const ids = String(atual[COL.outrosIds - 1] || "").split(",").map(function (x) { return x.trim(); }).filter(String);
  const novoId = limpar(d.id);
  if (novoId && novoId !== String(atual[COL.id - 1]) && ids.indexOf(novoId) === -1) ids.push(novoId);

  sh.getRange(linha, COL.tipo).setValue(d.type === "cadastro" ? "Recadastro" : "Atualização");
  sh.getRange(linha, COL.dados, 1, dados.length).setValues([dados]);
  sh.getRange(linha, COL.ultima, 1, 3).setValues([[agora, envios, ids.join(", ")]]);
}

/** Número da linha (2, 3, ...) com esse e-mail, ou 0 se não existir. */
function encontrarLinha(sh, email) {
  const total = sh.getLastRow() - 1;
  if (total < 1) return 0;
  const emails = sh.getRange(2, COL.email, total, 1).getValues();
  for (let i = 0; i < emails.length; i++) {
    if (normalizarEmail(emails[i][0]) === email) return i + 2;
  }
  return 0;
}

function normalizarEmail(valor) {
  return String(valor || "").trim().toLowerCase();
}

/**
 * Rode UMA vez pelo editor para juntar cadastros duplicados antigos (mesmo e-mail).
 * Mantém a primeira linha de cada pessoa, com os dados do envio mais recente.
 */
function mesclarDuplicados() {
  const sh = aba(SpreadsheetApp.getActiveSpreadsheet(), ABA_CADASTROS, COLUNAS_CADASTRO);
  const total = sh.getLastRow() - 1;
  if (total < 2) return;
  const linhas = sh.getRange(2, 1, total, COLUNAS_CADASTRO.length).getValues();
  const primeira = {}; // e-mail → índice em `linhas`
  const apagar = [];

  linhas.forEach(function (row, i) {
    const email = normalizarEmail(row[COL.email - 1]);
    if (!email) return;
    if (primeira[email] === undefined) {
      primeira[email] = i;
      row[COL.email - 1] = email;
      if (!row[COL.envios - 1]) row[COL.envios - 1] = 1;
      return;
    }
    const alvo = linhas[primeira[email]];
    for (let c = COL.dados - 1; c < COL.dados - 1 + 10; c++) alvo[c] = row[c]; // dados mais recentes
    alvo[COL.email - 1] = email;
    alvo[COL.tipo - 1] = "Recadastro";
    alvo[COL.ultima - 1] = row[0];
    alvo[COL.envios - 1] = (Number(alvo[COL.envios - 1]) || 1) + (Number(row[COL.envios - 1]) || 1);
    const ids = String(alvo[COL.outrosIds - 1] || "").split(",").map(function (x) { return x.trim(); }).filter(String);
    [row[COL.id - 1]].concat(String(row[COL.outrosIds - 1] || "").split(",")).forEach(function (id) {
      id = String(id || "").trim();
      if (id && id !== String(alvo[COL.id - 1]) && ids.indexOf(id) === -1) ids.push(id);
    });
    alvo[COL.outrosIds - 1] = ids.join(", ");
    apagar.push(i + 2);
  });

  if (!apagar.length) return;
  sh.getRange(2, 1, total, COLUNAS_CADASTRO.length).setValues(linhas);
  apagar.reverse().forEach(function (r) { sh.deleteRow(r); });
}

/** Permite testar a URL no navegador. */
function doGet() {
  return resposta({ ok: true, servico: "Trilha de Teoria dos Jogos" });
}

function aba(planilha, nome, colunas) {
  let sh = planilha.getSheetByName(nome);
  if (!sh) {
    sh = planilha.insertSheet(nome);
    sh.appendRow(colunas);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, colunas.length).setFontWeight("bold").setBackground("#ede9fe");
  }
  // Planilhas criadas pela versão anterior: acrescenta as colunas novas no cabeçalho.
  if (sh.getLastColumn() < colunas.length) {
    sh.getRange(1, 1, 1, colunas.length).setValues([colunas]).setFontWeight("bold").setBackground("#ede9fe");
  }
  return sh;
}

/** Limita o tamanho e neutraliza fórmulas (texto começando com = + - @). */
function limpar(valor) {
  if (valor === undefined || valor === null) return "";
  let s = String(valor).slice(0, 300);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function resposta(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
