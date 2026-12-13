// js/router.js — Rotas por hash (funcionam no GitHub Pages sem configuração).
//   #/                     → trilha
//   #/modulo/:id           → próxima etapa do módulo
//   #/modulo/:id/:n        → etapa n (1, 2, 3…)
//   #/modulo/:id/fim       → módulo concluído
//   #/conquistas           → conquistas e ajustes
//   #/privacidade          → Política de Privacidade (sem exigir cadastro)

import { renderHome } from "./pages/home.js";
import { renderModule } from "./pages/module.js";
import { renderProfile } from "./pages/profile.js";
import { renderRegister } from "./pages/register.js";
import { renderPrivacy } from "./pages/privacy.js";
import { isRegistered, firstName } from "./core/registration.js";
import { toast } from "./ui/toast.js";

export function createRouter(outlet, { onRoute } = {}) {
  let lastPath = null;

  function navigate(hash, replace = false) {
    if (replace) {
      history.replaceState(null, "", hash);
      render();
    } else if (location.hash === hash) {
      render();
    } else {
      location.hash = hash;
    }
  }

  function render() {
    const path = location.hash.replace(/^#/, "") || "/";
    const parts = path.split("/").filter(Boolean);
    let view;
    try {
      if (parts[0] === "privacidade") view = renderPrivacy(); // aberta a todos, mesmo sem cadastro
      else if (!isRegistered()) {
        // Portão de cadastro: qualquer rota mostra o formulário; depois segue para a rota pedida.
        view = renderRegister((tipo) => {
          toast(tipo === "login"
            ? { icon: "👋", title: `Bem-vindo(a) de volta, ${firstName()}!`, text: "Seu progresso foi recuperado." }
            : { icon: "👋", title: `Bem-vindo(a), ${firstName()}!`, text: "Cadastro concluído. Boa trilha!" });
          lastPath = null;
          render();
        });
      } else if (parts[0] === "modulo" && parts[1]) view = renderModule(parts[1], parts[2], navigate);
      else if (parts[0] === "conquistas") view = renderProfile(navigate);
      else view = renderHome();
    } catch (err) {
      console.error(err);
      view = document.createElement("p");
      view.className = "callout callout--warning";
      view.textContent = "Algo deu errado ao abrir esta página. Volte para a trilha e tente novamente.";
    }
    if (!view) return; // a página redirecionou
    outlet.replaceChildren(view);
    if (path !== lastPath) {
      window.scrollTo({ top: 0 });
      outlet.focus({ preventScroll: true });
    }
    lastPath = path;
    onRoute?.(parts);
  }

  window.addEventListener("hashchange", render);
  return { navigate, render, refresh: render };
}
