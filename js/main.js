// js/main.js — Ponto de entrada: carrega o progresso, monta o cabeçalho e inicia as rotas.

import { h, pct } from "./ui/dom.js";
import { achievementToast } from "./ui/toast.js";
import { store } from "./core/store.js";
import { overallProgress, currentRank } from "./core/trail.js";
import { achievements } from "../data/achievements.js";
import { createRouter } from "./router.js";
import { initRegistration, firstName, scheduleSync } from "./core/registration.js";

function buildHeader() {
  const points = h("strong", null, "0");
  const medals = h("strong", null, "0");
  const rank = h("span", { class: "pill-rank" });
  const hello = h("span", { class: "pill pill-hello" });
  const bar = h("i");
  const navLinks = {
    trail: h("a", { href: "#/", class: "nav-link" }, "Trilha"),
    profile: h("a", { href: "#/conquistas", class: "nav-link" }, "Conquistas")
  };

  const header = h("header", { class: "app-header" },
    h("div", { class: "app-header-inner" },
      h("a", { class: "brand", href: "#/" },
        h("span", { class: "brand-mark", "aria-hidden": "true" }, "♞"),
        h("span", { class: "brand-text" }, h("strong", null, "Trilha"), " Teoria dos Jogos")
      ),
      h("nav", { class: "app-nav", "aria-label": "Principal" }, navLinks.trail, navLinks.profile),
      h("a", { class: "pills", href: "#/conquistas", "aria-label": "Pontos e medalhas" },
        hello,
        h("span", { class: "pill" }, "⭐ ", points),
        h("span", { class: "pill" }, "🏅 ", medals),
        rank
      )
    ),
    h("div", { class: "app-progress", role: "progressbar", "aria-label": "Progresso geral da trilha", "aria-valuemin": "0", "aria-valuemax": "100" }, bar)
  );

  function update() {
    const o = overallProgress();
    points.textContent = String(store.state.points);
    medals.textContent = `${Object.keys(store.state.achievements).length}/${achievements.length}`;
    rank.textContent = currentRank().rank.title;
    const name = firstName();
    hello.textContent = name ? `👋 ${name}` : "";
    hello.hidden = !name;
    bar.style.width = pct(o.ratio);
    header.querySelector(".app-progress").setAttribute("aria-valuenow", String(Math.round(o.ratio * 100)));
  }

  function setActive(parts) {
    update();
    navLinks.trail.classList.toggle("is-active", parts[0] !== "conquistas");
    navLinks.profile.classList.toggle("is-active", parts[0] === "conquistas");
  }

  return { header, update, setActive };
}

async function boot() {
  await Promise.all([store.init(), initRegistration()]);
  const ui = buildHeader();
  const outlet = document.getElementById("app");
  document.body.prepend(ui.header);
  ui.update();

  store.addEventListener("change", ui.update);
  store.addEventListener("change", () => scheduleSync(store.state)); // salva na conta (se houver)
  store.addEventListener("achievement", (e) => achievementToast(e.detail));

  const router = createRouter(outlet, { onRoute: ui.setActive });
  router.render();
}

boot().catch((err) => {
  console.error(err);
  document.getElementById("app").textContent = "Não foi possível iniciar a trilha. Recarregue a página.";
});
