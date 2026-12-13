// js/pages/profile.js — Conquistas, pontuação, perfil estratégico e ajustes.

import { h, pct, put } from "../ui/dom.js";
import { achievements, ranks } from "../../data/achievements.js";
import { modules } from "../../data/modules.js";
import { getCaseById } from "../../data/cases.js";
import { store } from "../core/store.js";
import { moduleProgress, overallProgress, currentRank } from "../core/trail.js";
import { toast } from "../ui/toast.js";
import { getProfile, forgetProfile, hasCloudSync, loginAvailable, flushSync } from "../core/registration.js";
import { createRegistrationForm, createLoginForm } from "./register.js";

export function renderProfile(navigate) {
  const { rank, next } = currentRank();
  const overall = overallProgress();
  const final = store.getSim("final-challenge")?.result;
  const profile = final && getCaseById("acordo-climatico").profiles.find((p) => p.id === final.profileId);
  const pts = store.state.points;
  const toNext = next ? (pts - rank.min) / (next.min - rank.min) : 1;

  return h("div", { class: "page page--profile" },
    h("h1", null, "Suas conquistas"),
    h("section", { class: "profile-grid" },
      h("div", { class: "panel" },
        h("small", { class: "eyebrow" }, "Nível"),
        h("h2", null, rank.title),
        h("p", { class: "muted" }, `${pts} pontos${next ? ` · faltam ${next.min - pts} para ${next.title}` : " · nível máximo!"}`),
        h("div", { class: "progress" }, h("i", { style: { width: pct(toNext) } })),
        h("ol", { class: "rank-list" }, ranks.map((r) => h("li", { class: pts >= r.min ? "is-done" : "" }, `${r.title} (${r.min}+)`)))
      ),
      h("div", { class: "panel" },
        h("small", { class: "eyebrow" }, "Progresso"),
        h("h2", null, pct(overall.ratio)),
        h("ul", { class: "module-progress" },
          modules.map((m) => {
            const p = moduleProgress(m);
            return h("li", null, h("span", null, `${m.icon} Módulo ${m.number}`), h("div", { class: "progress", style: { "--mc": m.color } }, h("i", { style: { width: pct(p.ratio) } })), h("small", null, `${p.done}/${p.total}`));
          })
        )
      ),
      h("div", { class: "panel" },
        h("small", { class: "eyebrow" }, "Perfil Estratégico"),
        profile
          ? [h("h2", null, `${profile.icon} ${profile.title}`), h("p", { class: "muted" }, profile.description)]
          : [h("h2", null, "—"), h("p", { class: "muted" }, "Complete o Desafio Final do Módulo 3 para descobrir o seu.")]
      )
    ),
    h("h2", { class: "section-title" }, `Medalhas (${Object.keys(store.state.achievements).length}/${achievements.length})`),
    h("ul", { class: "medal-grid" },
      achievements.map((a) => {
        const got = store.hasAchievement(a.id);
        return h("li", { class: `medal ${got ? "is-got" : ""}` },
          h("span", { class: "medal-icon", "aria-hidden": "true" }, got ? a.icon : "🔒"),
          h("strong", null, a.title),
          h("small", null, a.description),
          got && h("span", { class: "chip chip--ok" }, new Date(store.state.achievements[a.id]).toLocaleDateString("pt-BR"))
        );
      })
    ),
    h("h2", { class: "section-title" }, "Seu cadastro"),
    profilePanel(navigate),
    h("h2", { class: "section-title" }, "Ajustes"),
    h("div", { class: "panel settings" },
      h("label", { class: "switch" },
        h("input", {
          type: "checkbox",
          checked: store.state.settings.unlockAll,
          onChange: (e) => {
            store.setSetting("unlockAll", e.target.checked);
            toast({ icon: e.target.checked ? "🔓" : "🔒", title: e.target.checked ? "Modo livre ativado" : "Modo livre desativado", text: e.target.checked ? "Todas as etapas estão liberadas." : "As etapas voltam a abrir em sequência." });
          }
        }),
        h("span", null, h("strong", null, "Modo livre"), h("small", null, "Libera todos os módulos e etapas (útil para professores e revisão)."))
      ),
      h("button", {
        type: "button",
        class: "btn btn--danger",
        onClick: async () => {
          if (!confirm(hasCloudSync() ? "Apagar todo o progresso, pontos e medalhas? Isso vale também para a sua conta (outros aparelhos)." : "Apagar todo o progresso, pontos e medalhas deste navegador?")) return;
          await store.reset();
          toast({ icon: "🧹", title: "Progresso apagado" });
          navigate("#/");
        }
      }, "Apagar meu progresso")
    )
  );
}

function profilePanel(navigate) {
  const p = getProfile();
  const panel = h("div", { class: "panel" });
  if (!p) return h("p", { class: "muted" }, "Cadastro não exigido nesta versão.");

  const row = (label, value) => value && h("div", { class: "data-row" }, h("dt", null, label), h("dd", null, value));
  const cloud = hasCloudSync();
  const canLogin = loginAvailable();

  const logout = async () => {
    const msg = cloud
      ? "Sair desta conta neste navegador?\n\nSeu progresso continua salvo na sua conta. Para voltar, use “Já tenho cadastro” e o código enviado ao seu e-mail."
      : canLogin
        ? "Atenção: seu progresso ainda NÃO está salvo na sua conta e será apagado deste navegador.\n\nPara não perdê-lo, cancele e clique em “Confirmar e-mail”. Sair mesmo assim?"
        : "Sair deste navegador? O cadastro e o progresso salvos aqui serão apagados.";
    if (!confirm(msg)) return;
    if (cloud) {
      const r = await flushSync({ state: store.state });
      if (!r.ok && !confirm("Não conseguimos salvar seus últimos passos na conta (sem conexão?). Sair mesmo assim?")) return;
    }
    await forgetProfile();
    await store.reset();
    navigate("#/");
  };

  const view = () => {
    put(panel,
      h("p", { class: `sync-status ${cloud ? "is-on" : "is-off"}` },
        cloud
          ? ["☁️ ", h("strong", null, "Progresso salvo na sua conta."), " Entre em outro aparelho com seu e-mail para continuar de onde parou."]
          : canLogin
            ? ["💻 ", h("strong", null, "Progresso salvo só neste navegador."), " Confirme seu e-mail para salvá-lo na sua conta e usar em outros aparelhos."]
            : ["💻 Progresso salvo neste navegador."]
      ),
      h("dl", { class: "data-list" },
        [row("Nome", p.nome), row("E-mail", p.email), row("Formação", p.formacao), row("Área", p.area), row("Ocupação", p.ocupacao),
         row("Instituição", p.instituicao), row("Cidade/UF", p.cidade), row("Novidades por e-mail", p.novidades ? "Sim" : "Não")].filter(Boolean)
      ),
      h("div", { class: "btn-row" },
        !cloud && canLogin && h("button", { type: "button", class: "btn btn--primary", onClick: confirmEmail }, "Confirmar e-mail"),
        h("button", { type: "button", class: "btn btn--secondary", onClick: edit }, "Editar cadastro"),
        h("button", { type: "button", class: "btn btn--ghost", onClick: logout }, "Sair")
      )
    );
  };

  const confirmEmail = () => {
    put(panel,
      h("h3", null, "Confirmar e-mail"),
      createLoginForm({
        email: p.email,
        onDone: () => {
          toast({ icon: "☁️", title: "E-mail confirmado", text: "Seu progresso agora fica salvo na sua conta." });
          navigate("#/conquistas");
        }
      }),
      h("button", { type: "button", class: "btn btn--ghost", onClick: view }, "Cancelar")
    );
  };
  const edit = () => {
    panel.replaceChildren(
      createRegistrationForm({
        update: true,
        onSaved: () => {
          toast({ icon: "✅", title: "Cadastro atualizado" });
          navigate("#/conquistas");
        }
      })
    );
  };
  view();
  return panel;
}
