// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
export const MISURE = Object.freeze({
  livello: [-12, 30, 0],
  taglio: [0, 240, 0],
  ritardo: [0, 500, 0],
  toni: Object.freeze({ bassi: [-12, 12, 0], corpo: [-12, 12, 0], presenza: [-12, 12, 0], aria: [-12, 12, 0] }),
  cancello: Object.freeze({ soglia: [-70, -20, -48], tiene: [50, 1000, 250], chiude: [40, 1000, 220], fondo: [-60, -6, -36] }),
  volume: Object.freeze({ soglia: [-50, 0, -24], rapporto: [1, 12, 3], attacco: [1, 100, 8], rilascio: [30, 800, 160], recupero: [0, 18, 4] }),
  limite: Object.freeze({ tetto: [-12, 0, -1.5] }),
  cede: Object.freeze({ quanto: [3, 30, 14], soglia: [-60, -20, -42], rientro: [200, 3000, 900] }),
});
export const ACCESI = Object.freeze(['cancello', 'volume', 'limite', 'cede']);
export const FASCE = Object.freeze({ bassi: ['basso', 120, .7], corpo: ['campana', 320, 1], presenza: ['campana', 3200, .9], aria: ['alto', 9000, .7] });
export const RICETTE = Object.freeze({
  naturale: { taglio: 80, volume: { acceso: true, soglia: -22, rapporto: 2.2, recupero: 3 }, limite: { acceso: true } },
  rumorosa: { taglio: 110, cancello: { acceso: true, soglia: -42 }, volume: { acceso: true, soglia: -24, rapporto: 3, recupero: 4 }, limite: { acceso: true } },
  radio: { taglio: 90, toni: { bassi: 3, corpo: -2.5, presenza: 2.5, aria: 2 }, volume: { acceso: true, soglia: -28, rapporto: 4, recupero: 7 }, limite: { acceso: true } },
  cuffie: { taglio: 130, toni: { corpo: -3, presenza: 2, aria: 3 }, cancello: { acceso: true, soglia: -46 }, volume: { acceso: true, soglia: -24, rapporto: 3, recupero: 5 }, limite: { acceso: true } },
  sottofondo: { toni: { corpo: -2, presenza: -5 }, cede: { acceso: true, quanto: 10 } },
  livellato: { volume: { acceso: true, soglia: -26, rapporto: 4, attacco: 5, rilascio: 250, recupero: 3 }, limite: { acceso: true } },
});
export const ricettePer = (voce) => (voce ? ['naturale', 'rumorosa', 'radio', 'cuffie'] : ['sottofondo', 'livellato']);

const fra = (v, [a, b, d]) => { const n = Number(v); return v === null || v === undefined || v === '' || !Number.isFinite(n) ? d : Math.round(Math.min(b, Math.max(a, n)) * 100) / 100; };
const gruppo = (g, q) => Object.fromEntries(Object.entries(MISURE[g]).map(([k, m]) => [k, fra(q?.[k], m)]));

export function vuota() { return porta({}); }
function porta(v) {
  const r = { acceso: v.acceso !== false, livello: fra(v.livello, MISURE.livello), taglio: fra(v.taglio, MISURE.taglio), ritardo: fra(v.ritardo, MISURE.ritardo), toni: gruppo('toni', v.toni) };
  if (r.taglio < 20) r.taglio = 0;
  for (const g of ACCESI) r[g] = { acceso: v[g]?.acceso === true, ...gruppo(g, v[g]) };
  return r;
}
export const eVoce = (k) => k === 'mic' || String(k).startsWith('rem:');
export function normalizzaVoce(v, canale = 'mic', voce = eVoce(canale)) {
  if (!v || typeof v !== 'object') return null;
  const r = porta(v);
  if (voce || eVoce(canale)) r.cede = porta({}).cede;
  return JSON.stringify({ ...r, acceso: true }) === JSON.stringify(vuota()) ? null : r;
}
export const serveCatena = (v) => !!v && v.acceso && (!!v.livello || !!v.taglio || !!v.ritardo || Object.values(v.toni).some(Boolean) || ACCESI.some((g) => v[g].acceso));
export const conta = (v) => (v?.acceso ? [!!v.livello, !!v.taglio, !!v.ritardo, Object.values(v.toni).some(Boolean), ...ACCESI.map((g) => v[g].acceso)].filter(Boolean).length : 0);
export const ricetta = (nome, ora) => porta({ ...RICETTE[nome], livello: ora?.livello, ritardo: ora?.ritardo });
export const nellaRicetta = (nome, ora) => JSON.stringify(ricetta(nome, ora)) === JSON.stringify(ora);

export const inDb = (x) => (x > 1e-6 ? 20 * Math.log10(x) : -120);
const quantile = (v, q) => { const o = [...v].sort((a, b) => a - b); return o[Math.min(o.length - 1, Math.max(0, Math.round((o.length - 1) * q)))]; };

export function consiglia({ silenzio = [], voce = [] }) {
  if (silenzio.length < 12 || voce.length < 24) return { perche: 'poco' };
  const rumore = quantile(silenzio, .9), parla = voce.filter((x) => x > rumore + 6);
  if (parla.length < voce.length * .25) return { perche: rumore > -30 ? 'rumore' : 'muto' };
  const forte = quantile(parla, .75), piano = quantile(parla, .15);
  const livello = fra(Math.min(-20 - forte, -46 - rumore > 0 ? 30 : Math.max(0, -34 - rumore)), MISURE.livello);
  const distacco = piano - rumore, cancello = distacco > 8 && rumore + livello > -66;
  const soglia = fra(rumore + livello + Math.min(distacco * .55, 14), MISURE.cancello.soglia);
  return {
    rumore: Math.round(rumore), voce: Math.round(forte), stretto: distacco <= 8,
    fx: normalizzaVoce({ ...RICETTE[rumore + livello > -52 ? 'rumorosa' : 'naturale'], livello, cancello: { acceso: cancello, soglia } }),
  };
}
