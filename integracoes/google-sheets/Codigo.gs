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
 */

const ABA_CADASTROS = "Cadastros";
const ABA_PROGRESSO = "Progresso";

const COLUNAS_CADASTRO = [
  "Data/hora", "Tipo", "ID", "Nome", "E-mail", "Formação", "Área", "Ocupação",
  "Instituição", "Cidade/UF", "Como conheceu", "Aceita novidades", "Consentimento LGPD"
];
const COLUNAS_PROGRESSO = ["Data/hora", "ID", "Nome", "E-mail", "Evento", "Detalhe", "Pontos"];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    const planilha = SpreadsheetApp.getActiveSpreadsheet();
    const agora = new Date();

    if (d.type === "cadastro" || d.type === "atualizacao_cadastro") {
      aba(planilha, ABA_CADASTROS, COLUNAS_CADASTRO).appendRow([
        agora,
        d.type === "cadastro" ? "Novo" : "Atualização",
        limpar(d.id), limpar(d.nome), limpar(d.email), limpar(d.formacao), limpar(d.area),
        limpar(d.ocupacao), limpar(d.instituicao), limpar(d.cidade), limpar(d.origem),
        d.novidades ? "Sim" : "Não",
        d.consentimento ? "Sim" : "Não"
      ]);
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
