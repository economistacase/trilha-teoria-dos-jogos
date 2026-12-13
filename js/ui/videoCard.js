// js/ui/videoCard.js
// Card de vídeo responsivo (16:9). Mostra a miniatura e só carrega o iframe
// do YouTube ao clicar — a página fica leve e sem cookies até o usuário escolher assistir.

import { h, put, add } from "./dom.js";
import { getEmbedUrl } from "../../data/videos.js";

const isPlaceholder = (id) => !id || /^(SEU_|COLE_|TODO|XXX)/i.test(id);

export function createVideoCard(video) {
  const meta = h(
    "div",
    { class: "video-meta" },
    h("h4", { class: "video-title" }, video.title),
    h(
      "p",
      { class: "video-info" },
      [video.channel, video.duration && `⏱ ${video.duration}`, video.language].filter(Boolean).join(" · ")
    ),
    video.summary && h("p", { class: "video-summary" }, video.summary)
  );

  if (isPlaceholder(video.youtubeId)) {
    return h(
      "article",
      { class: "video-card" },
      h("div", { class: "video-frame video-frame--empty" }, h("span", null, "🎬 Vídeo em breve")),
      meta
    );
  }

  const frame = h("div", { class: "video-frame" });
  const play = h(
    "button",
    { type: "button", class: "video-play", "aria-label": `Assistir: ${video.title}` },
    h("img", {
      src: `https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`,
      alt: "",
      loading: "lazy",
      decoding: "async"
    }),
    h("span", { class: "video-play-icon", "aria-hidden": "true" }, "▶")
  );
  play.addEventListener("click", () => {
    const sep = getEmbedUrl(video.youtubeId, { subtitles: video.subtitles }).includes("?") ? "&" : "?";
    put(frame, 
      h("iframe", {
        src: `${getEmbedUrl(video.youtubeId, { subtitles: video.subtitles })}${sep}autoplay=1`,
        title: video.title,
        allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
        allowfullscreen: true,
        referrerpolicy: "strict-origin-when-cross-origin"
      })
    );
  });
  add(frame, play);

  return h("article", { class: "video-card" }, frame, meta);
}

export function createVideoList(videos = []) {
  if (!videos.length) return h("p", { class: "muted" }, "Nenhum vídeo cadastrado para este módulo ainda.");
  return h("div", { class: "video-grid" }, videos.map(createVideoCard));
}
