// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// CHI SE NE VA NON LASCIA SOCIALBOT AUTORIZZATO. Prima di cancellare i token in
// casa, si chiede a Twitch, Kick e Google di ritirarli: cosi' nelle loro
// impostazioni l'app sparisce da sola, invece di restare autorizzata a nome di
// nessuno. E' fatica in piu', non una condizione: se una piattaforma non
// risponde entro ATTESA_MS si va avanti lo stesso (i token in casa si cancellano
// comunque) e l'esito lo dice, cosi' la conferma puo' dire dove resta da fare a mano.
import { config } from '../config.js';
import { tokens } from '../db.js';

export const ATTESA_MS = 5000;
export const DOVE = {
  twitch: 'https://id.twitch.tv/oauth2/revoke',
  kick: 'https://id.kick.com/oauth/revoke',
  youtube: 'https://oauth2.googleapis.com/revoke',
};
// Dove sta il token di ogni piattaforma (tabella tokens, per tipo).
const TIPO = { twitch: 'broadcaster', kick: 'kick', youtube: 'youtube' };

async function chiama(fetchImpl, url, corpo) {
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), ATTESA_MS);
  try {
    const r = await fetchImpl(url, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(corpo), signal: ac.signal });
    return r.ok;
  } catch { return false; } finally { clearTimeout(t); }
}

// Un token di una piattaforma: true se la piattaforma l'ha ritirato.
export function ritira(piattaforma, token, { fetchImpl = fetch } = {}) {
  if (!token) return Promise.resolve(false);
  if (piattaforma === 'twitch') return chiama(fetchImpl, DOVE.twitch, { client_id: config.twitchClientId || '', token });
  if (piattaforma === 'kick') return chiama(fetchImpl, DOVE.kick + '?' + new URLSearchParams({ token, token_hint_type: 'refresh_token' }), {});
  if (piattaforma === 'youtube') return chiama(fetchImpl, DOVE.youtube, { token });
  return Promise.resolve(false);
}

// Tutte le piattaforme collegate al canale, in parallelo. Per ognuna:
// 'ritirato' | 'non risponde' | assente (non era collegata). Il refresh token
// ritira tutta l'autorizzazione (Google, Kick); Twitch ritira l'access token,
// e col refresh si prova anche quello.
export async function ritiraTutto(login, { fetchImpl = fetch, leggi = (tipo, l) => tokens.get(tipo, l), solo = null } = {}) {
  const l = String(login || '').toLowerCase();
  const esito = {};
  await Promise.all(Object.entries(TIPO).filter(([p]) => !solo || solo.includes(p)).map(async ([p, tipo]) => {
    const t = leggi(tipo, l);
    if (!t?.accessToken && !t?.refreshToken) return;
    const prove = p === 'twitch' ? [t.accessToken, t.refreshToken].filter(Boolean) : [t.refreshToken || t.accessToken];
    const fatti = await Promise.all(prove.map((x) => ritira(p, x, { fetchImpl })));
    esito[p] = fatti.some(Boolean) ? 'ritirato' : 'non risponde';
  }));
  return esito;
}
