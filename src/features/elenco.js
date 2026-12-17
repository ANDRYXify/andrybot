// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// L'ELENCO DI CHI SEGUI (docs/ELENCO.md): sulla radice di ogni sottodominio,
// dopo l'accesso con Twitch, gli streamer che segui e che quel servizio ce
// l'hanno acceso. Senza accesso non si vede nessun nome.
//
// La lista dei seguiti la si legge una volta, col permesso user:read:follows, e
// il token si ritira subito. Resta in memoria per qualche ora e basta: niente
// disco, niente database.
import { randomBytes } from 'node:crypto';

export const SERVIZI = ['pew', 'telegram', 'negozio', 'discord', 'dona'];
export const PERMESSO = 'user:read:follows';
export const DURATA_MS = 6 * 3600_000;
const MAX_LISTE = 5000;
const MAX_PAGINE = 25;          // Twitch ferma i follow a 2000: 25 pagine da 100 bastano
const LINGUE = ['it', 'en', 'es'];

export const eServizio = (s) => SERVIZI.includes(s);

export function lingua(acceptLanguage) {
  const voci = String(acceptLanguage || '').toLowerCase().split(',').map((x) => x.trim().slice(0, 2));
  return voci.find((x) => LINGUE.includes(x)) || 'it';
}

// Lo streamer puo' togliersi da un elenco; chi non ha mai toccato niente c'e'.
export const visibile = (settings, servizio) => settings?.elenchi?.[servizio] !== false;

export function conVisibile(settings, servizio, si) {
  const elenchi = { ...(settings?.elenchi || {}) };
  if (si) delete elenchi[servizio]; else elenchi[servizio] = false;
  return { ...(settings || {}), elenchi };
}

// Tutte le pagine di /channels/followed. `chiama(query)` e' la GET di Helix col
// token dello spettatore.
export async function leggiSeguiti(userId, chiama) {
  const fuori = [];
  let dopo = '';
  for (let i = 0; i < MAX_PAGINE; i++) {
    const j = await chiama({ user_id: String(userId), first: '100', ...(dopo ? { after: dopo } : {}) });
    for (const c of j?.data || []) {
      const login = String(c.broadcaster_login || '').toLowerCase();
      if (login) fuori.push({ login, nome: String(c.broadcaster_name || login) });
    }
    dopo = j?.pagination?.cursor || '';
    if (!dopo) break;
  }
  return fuori;
}

// Chi segui, incrociato con chi ha il servizio acceso e non si e' tolto.
export function incrocia(seguiti, servizio, { esiste, settingsDi, attivo }) {
  const visti = new Set();
  return (seguiti || []).filter((s) => {
    if (visti.has(s.login)) return false;
    visti.add(s.login);
    return esiste(s.login) && visibile(settingsDi(s.login), servizio) && attivo(servizio, s.login);
  }).sort((a, b) => a.nome.localeCompare(b.nome, 'it', { sensitivity: 'base' }));
}

export function creaListe({ ora = () => Date.now() } = {}) {
  const liste = new Map();   // chiave -> { login, nome, seguiti, scade }
  const pulisci = () => { const t = ora(); for (const [k, v] of liste) if (v.scade <= t) liste.delete(k); };
  return {
    metti({ login, nome, seguiti }) {
      pulisci();
      while (liste.size >= MAX_LISTE) liste.delete(liste.keys().next().value);
      const k = randomBytes(24).toString('base64url');
      liste.set(k, { login: String(login), nome: String(nome || login), seguiti: seguiti || [], scade: ora() + DURATA_MS });
      return k;
    },
    chi(k) {
      const v = typeof k === 'string' ? liste.get(k) : null;
      if (!v) return null;
      if (v.scade <= ora()) { liste.delete(k); return null; }
      return v;
    },
    togli(k) { if (typeof k === 'string') liste.delete(k); },
    quante: () => liste.size,
  };
}
