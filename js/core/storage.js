// js/core/storage.js
// Adaptador de persistência. Hoje usa localStorage; para empacotar como app
// (ex.: Capacitor), basta trocar a implementação por @capacitor/preferences —
// a interface já é assíncrona (load/save/clear retornam Promises).

export const KEYS = {
  progress: "tdj-trilha:progress",
  profile: "tdj-trilha:profile",
  outbox: "tdj-trilha:outbox"
};

export const storage = {
  async load(key = KEYS.progress) {
    try {
      const raw = globalThis.localStorage?.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      console.warn("[storage] Não foi possível ler dados salvos:", err);
      return null;
    }
  },

  async save(data, key = KEYS.progress) {
    try {
      globalThis.localStorage?.setItem(key, JSON.stringify(data));
    } catch (err) {
      console.warn("[storage] Não foi possível salvar:", err);
    }
  },

  async clear(key = KEYS.progress) {
    try {
      globalThis.localStorage?.removeItem(key);
    } catch {
      /* sem armazenamento disponível */
    }
  }
};
