// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LE NOTIFICHE DEL PANNELLO (docs/NOTIFICHE.md).
//
// Tre cose diverse finivano in tre posti: quello che e' successo (Telegram e
// mail, e chi non li aveva non lo sapeva), quello che aspetta una risposta
// (nella sua scheda, e bisognava passarci) e quello che e' cambiato (una
// finestra in mezzo allo schermo a ogni ingresso). Qui stanno insieme, in
// ordine di quanto ti riguardano:
//
//  · ASPETTANO TE: non sono messaggi, sono domande aperte. Non si salvano: si
//    guarda se ci sono adesso, e quando rispondi spariscono da sole;
//  · quello che e' SUCCESSO: lo scrive il recapito, una riga per cosa. La
//    stessa cosa che torna non fa un'altra riga: conta quante volte, e risale.
//    Quella che si aggiusta da sola se ne va (`risolvi`);
//  · le NOVITA': restano in NOVITA.md, qui non se ne fa una copia.
import { notificheDb, managers, walkon, negozio, bolle, contiDonazioni, contiSatispay } from '../db.js';

// Cosa puo' scegliere lo streamer, per genere: 'subito' accende la campanella,
// 'zitta' le raccoglie in silenzio, 'mai' non le tiene. I soldi e l'account
// non si spengono: chi non ha Telegram ne' mail non avrebbe altro modo di saperlo.
export const COME = ['subito', 'zitta', 'mai'];
const DI_SERIE = { attese: 'subito', canale: 'subito', conto: 'subito', novita: 'subito', piccole: 'zitta', server: 'subito' };
const SEMPRE = new Set(['conto']);
export const GENERI = Object.keys(DI_SERIE);

export function normScelte(s, prima = {}) {
  const v = { ...(prima || {}), ...(s && typeof s === 'object' ? s : {}) };
  const out = Object.fromEntries(GENERI.map((g) => [g, COME.includes(v[g]) && !SEMPRE.has(g) ? v[g] : DI_SERIE[g]]));
  out.striscia = v.striscia !== false;
  out.versioni = v.versioni !== false;
  if (COME.includes(v.studio)) out.studio = v.studio;
  return out;
}

// Le novita' dello Studio e della sua app, che sono in beta: chi la usa le trova
// fra le altre, chi no in una sezione sua che non si accende. Finche' non sceglie
// lui, segue quello che fa: per questo `studio` non ha un valore di serie.
export const comeStudio = (s, laUsa) => (COME.includes(s?.studio) ? s.studio : laUsa ? 'subito' : 'zitta');

// Quello che e' successo. `gruppo` e' la cosa («spotify», «chat»): e' lui a
// decidere se e' una riga nuova o la stessa. `chiave` e' la volta: la stessa
// volta ridetta non conta due.
export function registra(login, { genere = 'canale', gruppo, titolo, testo, vai = '', chiave = '' } = {}, { scelte, ora = Date.now() } = {}) {
  const l = String(login || '').toLowerCase();
  if (!l || !gruppo || !GENERI.includes(genere) || genere === 'attese') return false;
  if (normScelte(scelte)[genere] === 'mai') return false;
  notificheDb.segna(l, { genere, gruppo: String(gruppo).slice(0, 60), titolo, testo, vai: String(vai || '').slice(0, 200), chiave: String(chiave || '').slice(0, 120), ora });
  return true;
}

export const risolvi = (login, gruppo) => notificheDb.risolvi(String(login || '').toLowerCase(), gruppo);

// La bolla si richiude a ogni aggiornamento del server, e finche' non serve non
// e' una notizia: `calma` la tiene nell'elenco senza accendere la campanella.
// Conta come domanda aperta solo quando ferma le donazioni.
function laBolla(l, proponi) {
  if (bolle.aperta(l)) return null;
  if (!bolle.di(l)) return proponi ? { tipo: 'bolla-nuova', calma: true } : null;
  const ferme = !!(contiDonazioni.get(l)?.chiusa || contiSatispay.get(l)?.chiusa);
  return ferme ? { tipo: 'bolla-donazioni' } : { tipo: 'bolla', calma: true };
}

// Le domande aperte adesso. Un moderatore vede quelle a cui puo' rispondere:
// chi entra nella squadra lo decide solo il proprietario.
export function attese(login, { proprietario = true, permesso = null, gruppo = 0, rapporti = 0, attacchi = 0, proponiBolla = false, fermi = [] } = {}) {
  const l = String(login || '').toLowerCase(), out = [];
  // quello che e' fermo viene prima di tutto, e lo rimette in moto solo il proprietario
  if (proprietario) for (const f of fermi) out.push({ tipo: 'fermo', quante: 1, ...f });
  if (permesso) out.push({ tipo: 'permesso', ...permesso });
  const dentro = (tipo, vai, elenco) => { if (elenco.length) out.push({ tipo, vai, quante: elenco.length, da: elenco[0] || '' }); };
  if (proprietario) dentro('moderatore', 'account', managers.richiesteByChannel(l).map((r) => r.display || r.login));
  dentro('consegna', 'negozio', negozio.coda(l).map((o) => o.display || o.user || ''));
  const wo = walkon.inAttesa(l);
  if (wo) out.push({ tipo: 'walkon', vai: 'walkon', quante: wo, da: '' });
  if (gruppo) out.push({ tipo: 'gruppo', vai: 'telegram', quante: gruppo, da: '' });
  // queste non chiedono niente, ma si spengono allo stesso modo: aprendo la scheda
  if (attacchi) out.push({ tipo: 'attacco', vai: 'attacchi', quante: attacchi, da: '' });
  if (rapporti) out.push({ tipo: 'rapporto', vai: 'dirette', quante: rapporti, da: '' });
  const b = proprietario ? laBolla(l, proponiBolla) : null;
  if (b) out.push({ vai: 'account', quante: 1, da: '', ...b });
  return out;
}

// Il simbolo in testa serve su Telegram, dove una riga vale l'altra: qui c'e' gia' l'icona.
const SIMBOLO = /^[\p{Extended_Pictographic}\uFE0F\s]+/u;
const inLingua = (t, l) => { try { const o = JSON.parse(t); return String((typeof o === 'string' ? o : o?.[l] || o?.it) || '').replace(SIMBOLO, ''); } catch { return ''; } };

export function elenco(login, { proprietario = true, lingua = 'it' } = {}) {
  return notificheDb.elenco(String(login || '').toLowerCase())
    .filter((r) => proprietario || r.genere !== 'conto')
    .map((r) => ({ id: r.id, genere: r.genere, titolo: inLingua(r.titolo, lingua), testo: inLingua(r.testo, lingua), vai: r.vai, quante: r.quante, ts: r.ts, letta: r.letta > 0 }));
}
