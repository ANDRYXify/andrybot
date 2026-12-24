// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// La finestra torna dov'era e com'era, se quello schermo c'e' ancora.
export function posto(prima, schermi, { minW = 900, minH = 600 } = {}) {
  const n = (x) => (Number.isFinite(x) ? Math.round(x) : null), p = prima || {}, [x, y, w, h] = [p.x, p.y, p.width, p.height].map(n);
  if (w === null || h === null) return null;
  const width = Math.max(minW, w), height = Math.max(minH, h);
  // Si deve poter prendere dalla barra: un pezzo del bordo alto dentro uno schermo.
  const visto = x !== null && y !== null && schermi.some(({ workArea: a }) => x + width > a.x + 80 && x < a.x + a.width - 80 && y >= a.y - 8 && y < a.y + a.height - 60);
  return { ...(visto ? { x, y } : {}), width, height, pieno: p.pieno === true };
}
