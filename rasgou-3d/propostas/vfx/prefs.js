// Rasgou VFX — preferências do usuário (Som, Turbo) guardadas no navegador.
// Se o armazenamento estiver bloqueado, vale o padrão e nada quebra.

export function pref(key, fallback) {
  try { const v = localStorage.getItem('rasgou-' + key); return v === null ? fallback : v === '1'; } catch { return fallback; }
}
export function savePref(key, value) {
  try { localStorage.setItem('rasgou-' + key, value ? '1' : '0'); } catch {}
}
