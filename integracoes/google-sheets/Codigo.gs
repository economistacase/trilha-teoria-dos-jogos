/**
 * Trilha de Teoria dos Jogos — cadastros, login por código e progresso (Google Apps Script)
 * Autoria: Raimundo Casé - Economista
 *
 * COMO USAR (passo a passo completo no README, seção "Cadastro de usuários"):
 *  1. Planilha → Extensões → Apps Script → cole ESTE arquivo inteiro e salve.
 *  2. Rode uma vez a função autorizarEmail() (autoriza o envio dos códigos de acesso).
 *  3. Implantar → Gerenciar implantações → Editar → Versão: "Nova versão" → Implantar.
 *     (Na primeira vez: Implantar → Nova implantação → App da Web,
 *      Executar como: Eu | Quem pode acessar: Qualquer pessoa.)
 *
 * Abas (criadas automaticamente):
 *  - Cadastros : uma linha por pessoa (e-mail).
 *  - Progresso : marcos (módulo concluído, Desafio Final...).
 *  - Contas    : chave de acesso e progresso salvo de cada pessoa (usado pelo login).
 *                Não edite à mão — mas pode consultar.
 *
 * Para juntar cadastros duplicados antigos, rode uma vez mesclarDuplicados().
 */

const ABA_CADASTROS = "Cadastros";
const ABA_PROGRESSO = "Progresso";
const ABA_CONTAS = "Contas";

const COLUNAS_CADASTRO = [
  "Data/hora", "Tipo", "ID", "Nome", "E-mail", "Formação", "Área", "Ocupação",
  "Instituição", "Cidade/UF", "Como conheceu", "Aceita novidades", "Consentimento LGPD",
  "Última atualização", "Nº de envios", "Outros IDs"
];
const COLUNAS_PROGRESSO = ["Data/hora", "ID", "Nome", "E-mail", "Evento", "Detalhe", "Pontos"];
const COLUNAS_CONTAS = ["E-mail", "Chave de acesso", "Progresso salvo (JSON)", "Atualizado em", "Último login"];

// Posições (1 = coluna A).
const COL = { tipo: 2, id: 3, nome: 4, email: 5, dados: 4, ultima: 14, envios: 15, outrosIds: 16 };
const CONTA = { email: 1, chave: 2, progresso: 3, atualizado: 4, login: 5 };

// Login por código
const CODIGO_VALIDADE_SEG = 600; // 10 minutos
const CODIGO_MAX_TENTATIVAS = 5;
const CODIGO_INTERVALO_SEG = 60; // espera mínima entre pedidos
const CODIGO_MAX_POR_HORA = 5;
const NOME_REMETENTE = "Trilha de Teoria dos Jogos";
const LIMITE_PROGRESSO = 45000; // caracteres por célula

// ============================================================ Entrada

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const d = JSON.parse(e.postData.contents);
    const planilha = SpreadsheetApp.getActiveSpreadsheet();
    const agora = new Date();

    switch (d.type) {
      case "cadastro":
        return resposta(novoCadastro(planilha, d, agora));
      case "atualizacao_cadastro":
        return resposta(atualizarCadastro(planilha, d, agora));
      case "solicitar_codigo":
        return resposta(solicitarCodigo(planilha, d));
      case "verificar_codigo":
        return resposta(verificarCodigo(planilha, d, agora));
      case "salvar_progresso":
        return resposta(salvarProgresso(planilha, d, agora));
      case "progresso":
        aba(planilha, ABA_PROGRESSO, COLUNAS_PROGRESSO).appendRow([
          agora, limpar(d.id), limpar(d.nome), limpar(d.email), limpar(d.evento), limpar(d.detalhe), limpar(d.pontos)
        ]);
        return resposta({ ok: true });
      default:
        return resposta({ ok: true });
    }
  } catch (err) {
    return resposta({ ok: false, erro: "interno", detalhe: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/** Permite testar a URL no navegador. */
function doGet() {
  return resposta({ ok: true, servico: "Trilha de Teoria dos Jogos", login: true });
}

// ============================================================ Cadastro

/** Primeiro acesso. Se o e-mail já existir, NÃO altera nada: a pessoa deve entrar com código. */
function novoCadastro(planilha, d, agora) {
  const email = normalizarEmail(d.email);
  if (!emailValido(email)) return { ok: false, erro: "email_invalido" };
  const sh = aba(planilha, ABA_CADASTROS, COLUNAS_CADASTRO);
  if (encontrarLinha(sh, COL.email, email)) return { ok: false, erro: "ja_cadastrado" };

  sh.appendRow([agora, "Novo", limpar(d.id)].concat(dadosCadastro(d, email), [agora, 1, ""]));
  const chave = novaChave();
  aba(planilha, ABA_CONTAS, COLUNAS_CONTAS).appendRow([email, chave, "", agora, agora]);
  return { ok: true, chave: chave };
}

/** Edição de dados: exige a chave de acesso da pessoa. */
function atualizarCadastro(planilha, d, agora) {
  const email = normalizarEmail(d.email);
  if (!contaValida(planilha, email, d.chave)) return { ok: false, erro: "nao_autorizado" };
  const sh = aba(planilha, ABA_CADASTROS, COLUNAS_CADASTRO);
  const linha = encontrarLinha(sh, COL.email, email);
  if (!linha) {
    sh.appendRow([agora, "Atualização", limpar(d.id)].concat(dadosCadastro(d, email), [agora, 1, ""]));
    return { ok: true };
  }
  const atual = sh.getRange(linha, 1, 1, COLUNAS_CADASTRO.length).getValues()[0];
  const envios = (Number(atual[COL.envios - 1]) || 1) + 1;
  const ids = juntarIds(atual[COL.outrosIds - 1], atual[COL.id - 1], d.id);
  sh.getRange(linha, COL.tipo).setValue("Atualização");
  sh.getRange(linha, COL.dados, 1, 10).setValues([dadosCadastro(d, email)]);
  sh.getRange(linha, COL.ultima, 1, 3).setValues([[agora, envios, ids]]);
  return { ok: true };
}

function dadosCadastro(d, email) {
  return [
    limpar(d.nome), limpar(email), limpar(d.formacao), limpar(d.area), limpar(d.ocupacao),
    limpar(d.instituicao), limpar(d.cidade), limpar(d.origem),
    d.novidades ? "Sim" : "Não", d.consentimento ? "Sim" : "Não"
  ];
}

// ============================================================ Login por código

function solicitarCodigo(planilha, d) {
  const email = normalizarEmail(d.email);
  if (!emailValido(email)) return { ok: false, erro: "email_invalido" };
  const cad = aba(planilha, ABA_CADASTROS, COLUNAS_CADASTRO);
  const linha = encontrarLinha(cad, COL.email, email);
  if (!linha) return { ok: false, erro: "nao_cadastrado" };

  const cache = CacheService.getScriptCache();
  if (cache.get("espera:" + email)) return { ok: false, erro: "aguarde", segundos: CODIGO_INTERVALO_SEG };
  const porHora = Number(cache.get("hora:" + email) || 0);
  if (porHora >= CODIGO_MAX_POR_HORA) return { ok: false, erro: "muitos_pedidos" };
  if (MailApp.getRemainingDailyQuota() < 1) return { ok: false, erro: "limite_diario" };

  const codigo = String(Math.floor(100000 + Math.random() * 900000));
  cache.put("cod:" + email, JSON.stringify({ h: hash(codigo, email), t: 0 }), CODIGO_VALIDADE_SEG);
  cache.put("espera:" + email, "1", CODIGO_INTERVALO_SEG);
  cache.put("hora:" + email, String(porHora + 1), 3600);

  const nome = String(cad.getRange(linha, COL.nome).getValue() || "").split(" ")[0];
  MailApp.sendEmail({
    to: email,
    name: NOME_REMETENTE,
    subject: "Seu código de acesso: " + codigo,
    body:
      "Olá" + (nome ? ", " + nome : "") + "!\n\nSeu código para entrar na Trilha de Teoria dos Jogos é: " + codigo +
      "\n\nEle vale por 10 minutos. Se você não pediu este código, pode ignorar este e-mail.",
    htmlBody:
      '<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#1d1a2e">' +
      '<h2 style="color:#5b21b6">Trilha de Teoria dos Jogos</h2>' +
      "<p>Olá" + (nome ? ", " + escaparHtml(nome) : "") + "!</p>" +
      "<p>Seu código de acesso é:</p>" +
      '<p style="font-size:32px;font-weight:bold;letter-spacing:6px;background:#ede9fe;padding:12px 20px;border-radius:10px;display:inline-block">' + codigo + "</p>" +
      "<p>Ele vale por <b>10 minutos</b>.</p>" +
      '<p style="color:#625e7a;font-size:13px">Se você não pediu este código, pode ignorar este e-mail.</p></div>'
  });
  return { ok: true, validadeMin: CODIGO_VALIDADE_SEG / 60 };
}

function verificarCodigo(planilha, d, agora) {
  const email = normalizarEmail(d.email);
  const cache = CacheService.getScriptCache();
  const salvo = cache.get("cod:" + email);
  if (!salvo) return { ok: false, erro: "codigo_expirado" };
  const info = JSON.parse(salvo);
  if (info.t >= CODIGO_MAX_TENTATIVAS) {
    cache.remove("cod:" + email);
    return { ok: false, erro: "muitas_tentativas" };
  }
  if (hash(String(d.codigo || "").replace(/\D/g, ""), email) !== info.h) {
    info.t++;
    if (info.t >= CODIGO_MAX_TENTATIVAS) {
      cache.remove("cod:" + email);
      return { ok: false, erro: "muitas_tentativas" };
    }
    cache.put("cod:" + email, JSON.stringify(info), CODIGO_VALIDADE_SEG);
    return { ok: false, erro: "codigo_invalido", restantes: CODIGO_MAX_TENTATIVAS - info.t };
  }
  cache.remove("cod:" + email);

  // Perfil
  const cad = aba(planilha, ABA_CADASTROS, COLUNAS_CADASTRO);
  const linha = encontrarLinha(cad, COL.email, email);
  if (!linha) return { ok: false, erro: "nao_cadastrado" };
  const r = cad.getRange(linha, 1, 1, COLUNAS_CADASTRO.length).getValues()[0];
  const perfil = {
    id: texto(r[COL.id - 1]),
    nome: texto(r[3]), email: email, formacao: texto(r[5]), area: texto(r[6]), ocupacao: texto(r[7]),
    instituicao: texto(r[8]), cidade: texto(r[9]), origem: texto(r[10]),
    novidades: r[11] === "Sim", consentimento: r[12] === "Sim"
  };

  // Conta (chave + progresso). Cadastros antigos ganham uma conta agora.
  const contas = aba(planilha, ABA_CONTAS, COLUNAS_CONTAS);
  let lc = encontrarLinha(contas, CONTA.email, email);
  if (!lc) {
    contas.appendRow([email, novaChave(), "", agora, agora]);
    lc = contas.getLastRow();
  } else {
    contas.getRange(lc, CONTA.login).setValue(agora);
  }
  const conta = contas.getRange(lc, 1, 1, COLUNAS_CONTAS.length).getValues()[0];
  let progresso = null;
  try {
    progresso = conta[CONTA.progresso - 1] ? JSON.parse(conta[CONTA.progresso - 1]) : null;
  } catch (err) {
    progresso = null;
  }
  return { ok: true, chave: texto(conta[CONTA.chave - 1]), perfil: perfil, progresso: progresso };
}

function salvarProgresso(planilha, d, agora) {
  const email = normalizarEmail(d.email);
  const lc = contaValida(planilha, email, d.chave);
  if (!lc) return { ok: false, erro: "nao_autorizado" };
  const json = JSON.stringify(d.progresso || null);
  if (json.length > LIMITE_PROGRESSO) return { ok: false, erro: "progresso_grande" };
  aba(planilha, ABA_CONTAS, COLUNAS_CONTAS).getRange(lc, CONTA.progresso, 1, 2).setValues([[json, agora]]);
  return { ok: true };
}

/** Linha da conta se a chave conferir; senão 0. */
function contaValida(planilha, email, chave) {
  if (!email || !chave) return 0;
  const contas = aba(planilha, ABA_CONTAS, COLUNAS_CONTAS);
  const lc = encontrarLinha(contas, CONTA.email, email);
  if (!lc) return 0;
  return texto(contas.getRange(lc, CONTA.chave).getValue()) === String(chave) ? lc : 0;
}

/** Rode uma vez pelo editor para autorizar o envio de e-mails (manda um teste para você). */
function autorizarEmail() {
  const eu = Session.getActiveUser().getEmail();
  MailApp.sendEmail(eu, "Trilha de Teoria dos Jogos — envio de códigos autorizado",
    "Tudo certo! Restam " + MailApp.getRemainingDailyQuota() + " envios de e-mail hoje.");
}

// ============================================================ Duplicados antigos

/**
 * Rode UMA vez pelo editor para juntar cadastros duplicados antigos (mesmo e-mail).
 * Mantém a primeira linha de cada pessoa, com os dados do envio mais recente.
 */
function mesclarDuplicados() {
  const sh = aba(SpreadsheetApp.getActiveSpreadsheet(), ABA_CADASTROS, COLUNAS_CADASTRO);
  const total = sh.getLastRow() - 1;
  if (total < 2) return;
  const linhas = sh.getRange(2, 1, total, COLUNAS_CADASTRO.length).getValues();
  const primeira = {};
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
    for (let c = COL.dados - 1; c < COL.dados - 1 + 10; c++) alvo[c] = row[c];
    alvo[COL.email - 1] = email;
    alvo[COL.tipo - 1] = "Recadastro";
    alvo[COL.ultima - 1] = row[0];
    alvo[COL.envios - 1] = (Number(alvo[COL.envios - 1]) || 1) + (Number(row[COL.envios - 1]) || 1);
    alvo[COL.outrosIds - 1] = juntarIds(alvo[COL.outrosIds - 1], alvo[COL.id - 1], row[COL.id - 1], row[COL.outrosIds - 1]);
    apagar.push(i + 2);
  });

  if (!apagar.length) return;
  sh.getRange(2, 1, total, COLUNAS_CADASTRO.length).setValues(linhas);
  apagar.reverse().forEach(function (r) { sh.deleteRow(r); });
}

// ============================================================ Utilidades

function aba(planilha, nome, colunas) {
  let sh = planilha.getSheetByName(nome);
  if (!sh) {
    sh = planilha.insertSheet(nome);
    sh.appendRow(colunas);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, colunas.length).setFontWeight("bold").setBackground("#ede9fe");
  }
  if (sh.getLastColumn() < colunas.length) {
    sh.getRange(1, 1, 1, colunas.length).setValues([colunas]).setFontWeight("bold").setBackground("#ede9fe");
  }
  return sh;
}

/** Número da linha (2, 3, ...) cujo e-mail na coluna `col` confere, ou 0. */
function encontrarLinha(sh, col, email) {
  const total = sh.getLastRow() - 1;
  if (total < 1) return 0;
  const valores = sh.getRange(2, col, total, 1).getValues();
  for (let i = 0; i < valores.length; i++) {
    if (normalizarEmail(valores[i][0]) === email) return i + 2;
  }
  return 0;
}

/** Junta IDs numa lista "a, b, c" sem repetir e sem incluir o ID principal (2º argumento). */
function juntarIds(lista, principal) {
  const ids = String(lista || "").split(",").map(function (x) { return x.trim(); }).filter(String);
  for (let i = 2; i < arguments.length; i++) {
    String(arguments[i] || "").split(",").forEach(function (id) {
      id = id.trim();
      if (id && id !== String(principal) && ids.indexOf(id) === -1) ids.push(id);
    });
  }
  return ids.join(", ");
}

function normalizarEmail(valor) {
  return String(valor || "").trim().toLowerCase();
}

function emailValido(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function novaChave() {
  return (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, "");
}

function hash(codigo, email) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, codigo + "|" + email);
  return Utilities.base64Encode(bytes);
}

/** Limita o tamanho e neutraliza fórmulas (texto começando com = + - @). */
function limpar(valor) {
  if (valor === undefined || valor === null) return "";
  let s = String(valor).slice(0, 300);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function texto(valor) {
  return valor === undefined || valor === null ? "" : String(valor);
}

function escaparHtml(s) {
  return String(s).replace(/[&<>"]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
  });
}

function resposta(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
