// js/core/storage.js
// Adaptador de persistência. Hoje usa localStorage; para empacotar como app
// (ex.: Capacitor), basta trocar a implementação por @capacitor/preferences —
// a interface já é assíncrona (load/save/clear retornam Promises).

const KEY = "tdj-trilha:progress";

export const storage = {
  async load() {
    try {
      const raw = globalThis.localStorage?.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      console.warn("[storage] Não foi possível ler o progresso salvo:", err);
      return null;
    }
  },

  async save(data) {
    try {
      globalThis.localStorage?.setItem(KEY, JSON.stringify(data));
    } catch (err) {
      console.warn("[storage] Não foi possível salvar o progresso:", err);
    }
  },

  async clear() {
    try {
      globalThis.localStorage?.removeItem(KEY);
    } catch {
      /* sem armazenamento disponível */
    }
  }
};
