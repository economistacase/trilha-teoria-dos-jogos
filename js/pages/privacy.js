// js/pages/privacy.js — Política de Privacidade (aberta a todos, mesmo sem cadastro).
// Para alterar o texto, edite os blocos abaixo. Atualize também a data de "Última atualização".

import { h } from "../ui/dom.js";
import { config } from "../../data/config.js";

const UPDATED = "12 de dezembro de 2026";
const CONTACT = config.registration.contactEmail;

const mail = () => (CONTACT ? h("a", { href: `mailto:${CONTACT}` }, CONTACT) : "o contato do autor");

export function renderPrivacy() {
  const section = (title, ...body) => h("section", { class: "policy-section" }, h("h2", null, title), ...body);
  const list = (...items) => h("ul", null, items.map((i) => h("li", null, i)));

  return h("div", { class: "page page--policy" },
    h("a", { href: "#/", class: "back-link" }, "← Voltar para a trilha"),
    h("article", { class: "panel policy" },
      h("span", { class: "eyebrow" }, "Trilha de Teoria dos Jogos"),
      h("h1", null, "Política de Privacidade"),
      h("p", { class: "muted small" }, `Última atualização: ${UPDATED}`),
      h("p", null, "Esta política explica, de forma simples, quais dados a Trilha de Teoria dos Jogos coleta, para que eles servem e como você pode controlá-los, de acordo com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018 — LGPD)."),

      section("Quem é o responsável",
        h("p", null, "A trilha é um projeto educativo independente criado por ", h("strong", null, "Raimundo Casé — Economista"), ", responsável pelo tratamento dos dados. Contato: ", mail(), ".")
      ),

      section("Quais dados coletamos",
        list(
          [h("strong", null, "Cadastro: "), "nome, e-mail, formação, área, ocupação e, se você quiser informar, instituição, cidade/UF e como conheceu a trilha. Também registramos se você aceita receber novidades e o seu consentimento."],
          [h("strong", null, "Progresso: "), "etapas concluídas, respostas dos quizzes, resultados das simulações, pontos, medalhas e o Perfil Estratégico do Desafio Final."],
          [h("strong", null, "Acesso: "), "data do cadastro, das atualizações e do último login."]
        ),
        h("p", null, "Não coletamos documentos, senhas, dados de pagamento, localização precisa nem dados sensíveis. Não usamos cookies de publicidade nem ferramentas de rastreamento.")
      ),

      section("Para que usamos",
        list(
          "Permitir o seu acesso à trilha e salvar o seu progresso, inclusive para continuar em outro aparelho.",
          "Enviar o código de acesso de 6 dígitos quando você entra com “Já tenho cadastro”.",
          "Conhecer o público da trilha e acompanhar, de forma agregada, quantas pessoas concluem cada módulo — para melhorar o conteúdo.",
          "Enviar novidades e novos conteúdos, somente se você marcou essa opção."
        ),
        h("p", null, "Seus dados ", h("strong", null, "não são vendidos"), " nem compartilhados com terceiros para fins comerciais.")
      ),

      section("Base legal",
        h("p", null, "O tratamento é feito com base no seu ", h("strong", null, "consentimento"), " (art. 7º, I, da LGPD), dado ao marcar a caixa de concordância no cadastro. Você pode revogá-lo a qualquer momento.")
      ),

      section("Onde os dados ficam",
        list(
          ["Numa ", h("strong", null, "planilha privada do Google"), " (Google Sheets), na conta do responsável, com acesso restrito. O envio dos códigos usa o serviço de e-mail do Google. Por isso, os dados são processados pela infraestrutura do Google, que pode estar fora do Brasil."],
          ["Uma cópia do cadastro e do progresso fica ", h("strong", null, "no seu navegador"), " (armazenamento local), para a trilha funcionar mais rápido. Ao clicar em “Sair”, essa cópia é apagada."]
        ),
        h("p", null, "Os códigos de acesso são guardados apenas de forma cifrada (hash) e expiram em 10 minutos. Os vídeos são incorporados do YouTube; ao reproduzi-los, valem também as políticas do Google/YouTube.")
      ),

      section("Por quanto tempo",
        h("p", null, "Os dados são mantidos enquanto a trilha estiver ativa ou até você pedir a exclusão — o que acontecer primeiro.")
      ),

      section("Seus direitos",
        h("p", null, "Você pode, a qualquer momento:"),
        list(
          "confirmar se tratamos seus dados e ter acesso a eles;",
          ["corrigir dados incompletos ou desatualizados — também direto na página ", h("a", { href: "#/conquistas" }, "Conquistas → Seu cadastro"), ";"],
          "pedir a exclusão dos seus dados e do seu progresso;",
          "revogar o consentimento e deixar de receber novidades."
        ),
        h("p", null, "Para exercer esses direitos, escreva para ", mail(), ". Os pedidos são atendidos em até 15 dias.")
      ),

      section("Segurança",
        h("p", null, "Adotamos medidas razoáveis para um projeto deste porte: planilha com acesso restrito, código de uso único para entrar, limite de tentativas e chave de acesso individual para salvar o progresso. Nenhum sistema é totalmente imune a falhas; se houver um incidente relevante, os afetados serão avisados.")
      ),

      section("Conteúdo educativo",
        h("p", null, "Os casos e simulações são simplificados para fins didáticos e não constituem recomendação econômica, financeira, jurídica ou política. Os vídeos incorporados pertencem aos seus respectivos autores e canais.")
      ),

      section("Mudanças nesta política",
        h("p", null, "Esta política pode ser atualizada. A data no topo indica a versão em vigor. Mudanças importantes serão avisadas na própria trilha.")
      )
    )
  );
}
