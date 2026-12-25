// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
export const AZIONI = ['diretta', 'registra', 'mic', 'desk', 'trans', ...Array.from({ length: 9 }, (_, i) => 'scena' + (i + 1))];
export const POSTO = /^posto-([a-z0-9]{1,24})-([a-z0-9]{1,24})$/;
const nomi = (m) => [...AZIONI, ...Object.keys(m || {}).filter((a) => POSTO.test(a)).slice(0, 60)];
const MOD = ['Ctrl', 'Alt', 'Shift', 'Super'];
const DEL_SISTEMA = new Set(['Ctrl+A', 'Ctrl+C', 'Ctrl+V', 'Ctrl+X', 'Ctrl+Z', 'Ctrl+S', 'Super+A', 'Super+C', 'Super+V', 'Super+X', 'Super+Z', 'Super+S', 'Super+Q', 'Super+W', 'Alt+F4', 'Super+L']);

export function valido(c) {
  const p = String(c || '').split('+'), t = p.pop();
  if (!/^(F([1-9]|1\d|2[0-4])|[A-Z0-9]|num\d)$/.test(t) || p.some((m, i) => !MOD.includes(m) || p.indexOf(m) !== i)) return false;
  if (DEL_SISTEMA.has(c)) return false;
  return /^(F\d+|num\d)$/.test(t) || p.some((m) => m !== 'Shift');
}
export function daEvento(ev) {
  const k = String(ev.code || ''), t = /^Key([A-Z])$/.exec(k)?.[1] || /^Digit(\d)$/.exec(k)?.[1] || (/^Numpad(\d)$/.test(k) ? 'num' + k.at(-1) : '') || (/^F([1-9]|1\d|2[0-4])$/.test(k) ? k : '');
  if (!t) return '';
  return [ev.ctrlKey && 'Ctrl', ev.altKey && 'Alt', ev.shiftKey && 'Shift', ev.metaKey && 'Super', t].filter(Boolean).join('+');
}
export function normalizza(m) {
  const out = {}, visti = new Set();
  if (!m || typeof m !== 'object') return out;
  for (const a of nomi(m)) { const c = m[a]; if (valido(c) && !visti.has(c)) { visti.add(c); out[a] = c; } }
  return out;
}
const MAC = { Ctrl: '⌃', Alt: '⌥', Shift: '⇧', Super: '⌘' };
export const mostra = (c, mac) => String(c || '').split('+').map((p) => (mac ? MAC[p] : p === 'Super' && 'Win') || p.replace('num', 'Num ')).join(mac ? '' : '+');
export const trova = (m, c) => (c ? nomi(m).find((a) => m[a] === c) || '' : '');
