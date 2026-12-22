// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// VALE LA PENA PARLARE? Quando nessuno chiama il bot e una riga passa in chat.
//
// Prima lo diceva un dado: una probabilita' presa dal cursore, e un numero a
// caso. Due righe uguali avevano due sorti diverse e nessuno sapeva dire perche'.
// Una persona invece pesa: quanto serve quello che direi, quanto rischio di dirlo
// male, quanto disturbo. Qui si fa lo stesso conto:
//
//     guadagno = P·utile − (1 − P)·2·danno        parla se guadagno > disturbo
//
// P e' quanto ci si aspetta di cogliere nel segno. Il danno pesa il doppio
// dell'utile, come pesa alle persone: una risposta sbagliata resta piu' impressa
// di una giusta. Il disturbo cala col cursore e col tempo passato dall'ultima
// risposta. E la percentuale del cursore e' una quota della chat: a 5% gli altri
// scrivono almeno venti righe fra una sua e l'altra, se no in una chat vuota il
// tempo passa lo stesso e lui parla da solo. Quindi, per come e' fatto il conto: stessa situazione, stessa scelta;
// alzare il cursore o aspettare di piu' non trasforma mai un si' in un no.
//
// Puro: niente database e niente orologio, i dati arrivano da fuori.
import { chiedeLaDurata, chiedeIlGioco } from './destinatario.js';

export const DOSE_MAX = 0.5;
const PESO_DANNO = 2;

// Righe degli altri fra una sua e l'altra. Oltre ottanta non si contano: a
// quel punto la chat c'e', qualunque sia il cursore.
export const RIGHE_MAX = 80;
export const righeFraDue = (dose) => (Number(dose) > 0 ? Math.min(RIGHE_MAX, Math.ceil(1 / Math.min(DOSE_MAX, Number(dose)) - 1e-9)) : Infinity);

export const TIPI = {
  sa: { motivo: 'domande', p: 0.9, utile: 1, danno: 0.5 },
  nonsa: { motivo: 'domande', p: 0.65, utile: 0.8, danno: 0.5 },
  filo: { motivo: 'filo', p: 0.85, utile: 1, danno: 0.4 },
  saluto: { motivo: 'saluti', p: 0.8, utile: 0.6, danno: 0.3 },
  emozione: { motivo: 'emozioni', p: 0.65, utile: 0.8, danno: 0.5 },
};
// Quanto ci tiene lo streamer, motivo per motivo: moltiplica l'utile.
export const VOGLIE = { mai: 0, normale: 1, volentieri: 1.5 };
export const MOTIVI = ['domande', 'filo', 'saluti', 'emozioni'];
export const normMotivi = (m) => Object.fromEntries(MOTIVI.map((k) => [k, Object.hasOwn(VOGLIE, m?.[k]) ? m[k] : 'normale']));

const SALUTI = /come va\b|come stai|come butta|come procede|come andiamo|chi sei|cosa sei|cosa sai fare|come funzioni|che bot sei|presentati|(^|[^a-z])(ciao|ehi|hey|buongiorno|buonasera|buond[iì]|salve|weil[aà]|hola|grazie|bravo|brava|bravissim[oa])([^a-z]|$)/;
const EMOZIONI = /(^|[^a-z])(trist|gi[uù]\b|piango|piange|depress|ansi|paura|spavent|angosc|arrabbi|incazz|frustrat|felic|content|emozionat|orgoglios|delus|ti voglio bene|mi manchi|mi sento)/;

// Che riga e'. `sa(testo)` dice se il bot ha gia' la risposta: si chiede solo
// davanti a una domanda. null: una chiacchiera, e non c'e' niente da aggiungere.
export function tipoDi(testo, { filo = false, sa = () => false } = {}) {
  const t = String(testo || '').toLowerCase().trim();
  if (!t) return null;
  const domanda = t.includes('?') || chiedeLaDurata(t) || chiedeIlGioco(t);
  if (filo && (domanda || SALUTI.test(t) || EMOZIONI.test(t) || t.split(/\s+/).length >= 3)) return 'filo';
  if (chiedeLaDurata(t) || chiedeIlGioco(t)) return 'sa';
  if (SALUTI.test(t)) return 'saluto';
  if (domanda) return sa(t) ? 'sa' : 'nonsa';
  if (EMOZIONI.test(t)) return 'emozione';
  return null;
}

// Quanto pesa farsi avanti adesso. Con la stessa persona non conta da quanto si
// e' parlato, conta da quante battute si va avanti: a un certo punto si smette.
export function disturbo({ dose, daUltimaMs = 0, ritmo = 0, turni = 0, filo = false }) {
  const d = Math.min(DOSE_MAX, Math.max(0, Number(dose) || 0)) / DOSE_MAX;
  const pazienza = (4 + 26 * (1 - d)) * 60_000;
  const fresco = filo ? 0.1 * turni : 0.6 * Math.exp(-Math.max(0, daUltimaMs) / pazienza);
  return 0.15 + 0.35 * (1 - d) + fresco + (ritmo > 30 ? 0.1 : 0);
}

// { parla, tipo, perche }. perche: 'vale' | 'mai' (l'ha spento lo streamer) |
// 'vuota' (dall'ultima sua gli altri hanno scritto poco) | 'presto' (fra un po'
// varrebbe) | 'poco' (non varrebbe nemmeno dopo).
export function valeLaPena({ tipo, dose, motivi, amico = false, daUltimaMs = Infinity, righe = Infinity, ritmo = 0, turni = 0 }) {
  const c = TIPI[tipo];
  if (!c || !(Number(dose) > 0)) return { parla: false, tipo: tipo || null, perche: 'poco' };
  const voglia = VOGLIE[normMotivi(motivi)[c.motivo]];
  if (!voglia) return { parla: false, tipo, perche: 'mai' };
  const guadagno = c.p * c.utile * voglia - (1 - c.p) * PESO_DANNO * c.danno + (amico ? 0.15 : 0);
  const filo = tipo === 'filo';
  if (filo) return guadagno > disturbo({ dose, turni, ritmo, filo }) ? { parla: true, tipo, perche: 'vale' } : { parla: false, tipo, perche: 'poco' };
  if (guadagno <= disturbo({ dose, daUltimaMs: Infinity, ritmo })) return { parla: false, tipo, perche: 'poco' };
  if (righe < righeFraDue(dose)) return { parla: false, tipo, perche: 'vuota' };
  if (guadagno <= disturbo({ dose, daUltimaMs, ritmo })) return { parla: false, tipo, perche: 'presto' };
  return { parla: true, tipo, perche: 'vale' };
}
