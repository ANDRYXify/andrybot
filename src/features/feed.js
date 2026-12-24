// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
//
// Lettore di FEED generici: RSS 2.0, Atom e JSON Feed.
//
// A cosa serve. Instagram non ha un modo onesto e stabile di sapere "e uscito un
// post nuovo" senza la Graph API: qualunque scraper si rompe. Invece di fingere
// il contrario, qui c'e una PRESA: lo streamer incolla l'indirizzo di un feed
// (RSSHub, RSS-Bridge, un ponte suo, o qualunque servizio che gliene dia uno) e
// noi lo leggiamo. Vale per Instagram come per qualunque altra cosa.
//
// Sicurezza. L'indirizzo lo scrive l'utente, quindi il server diventerebbe un
// "fetcher" di URL arbitrari: senza guardia si potrebbe farlo bussare a indirizzi
// interni (SSRF). Percio passa dalla porta unica, porta-fuori.js.

import dns from 'node:dns/promises';
import { makeLog } from '../logger.js';
import { apri, indirizzoLetto } from './porta-fuori.js';
import { ipPubblico } from './diretta-destinazioni.js';

const log = makeLog('feed');
const TIMEOUT_MS = 12000;
const MAX_BYTE = 2_000_000;
const UA = 'SocialBot/1.0 (+https://socialbot.live)';

// Il controllo mentre si scrive l'indirizzo: dice subito cosa non va. Quello che
// conta e' dentro la connessione, in porta-fuori.js.
export async function indirizzoAmmesso(url) {
  try {
    const u = indirizzoLetto(url);
    const trovati = await dns.lookup(u.hostname.replace(/^\[|\]$/g, ''), { all: true }).catch(() => []);
    if (!trovati.length) return { ok: false, errore: 'nome non risolto' };
    if (!trovati.every((x) => ipPubblico(x.address))) return { ok: false, errore: 'indirizzo interno non ammesso' };
    return { ok: true, url: u.toString() };
  } catch (e) { return { ok: false, errore: e.message }; }
}

async function scarica(url) {
  try {
    const r = await apri(url, { tempo: TIMEOUT_MS, max: MAX_BYTE, rimandi: 1,
      intestazioni: { 'User-Agent': UA, Accept: 'application/rss+xml, application/atom+xml, application/json, text/xml, */*' } });
    return r.stato < 300 ? { ok: true, testo: r.testo } : { ok: false, errore: `il sito risponde ${r.stato}` };
  } catch (e) { return { ok: false, errore: e?.message || 'errore di rete' }; }
}

const ent = (s) => String(s || '')
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&#0?39;|&apos;/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
  .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

const dentro = (blocco, tag) => {
  const m = blocco.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'i'));
  return m ? ent(m[1]) : '';
};

function daXml(testo) {
  const voci = [];
  const pezzi = testo.split(/<item[\s>]/i).slice(1);
  if (pezzi.length) {
    for (const p of pezzi.slice(0, 12)) {
      const titolo = dentro(p, 'title');
      const url = dentro(p, 'link') || (p.match(/<link[^>]*href="([^"]+)"/i) || [])[1] || '';
      const id = dentro(p, 'guid') || url || titolo;
      if (id) voci.push({ id, titolo, url, data: dentro(p, 'pubDate') });
    }
    return voci;
  }
  for (const p of testo.split(/<entry[\s>]/i).slice(1).slice(0, 12)) {
    const titolo = dentro(p, 'title');
    const url = (p.match(/<link[^>]*rel="alternate"[^>]*href="([^"]+)"/i) || p.match(/<link[^>]*href="([^"]+)"/i) || [])[1] || '';
    const id = dentro(p, 'id') || url || titolo;
    if (id) voci.push({ id, titolo, url, data: dentro(p, 'published') || dentro(p, 'updated') });
  }
  return voci;
}

function daJson(testo) {
  try {
    const d = JSON.parse(testo);
    const items = Array.isArray(d.items) ? d.items : (Array.isArray(d) ? d : []);
    return items.slice(0, 12).map((i) => ({
      id: String(i.id || i.guid || i.url || i.link || i.title || ''),
      titolo: ent(i.title || i.content_text || i.summary || ''),
      url: String(i.url || i.external_url || i.link || ''),
      data: String(i.date_published || i.published || i.date || ''),
    })).filter((v) => v.id);
  } catch { return []; }
}

// Legge un feed e restituisce le voci, dalla piu recente. Non decide nulla:
// chi chiama confronta con l'ultima vista e decide se avvisare.
export async function leggi(url) {
  const r = await scarica(url);
  if (!r.ok) return { ok: false, errore: r.errore };
  const t = (r.testo || '').trim();
  if (!t) return { ok: false, errore: 'risposta vuota' };
  const voci = /^[[{]/.test(t) ? daJson(t) : daXml(t);
  if (!voci.length) return { ok: false, errore: 'non ho trovato voci: e davvero un feed RSS, Atom o JSON?' };
  return { ok: true, voci };
}

export async function prova(url) {
  const r = await leggi(url);
  if (!r.ok) return r;
  log.debug(`feed ok: ${r.voci.length} voci da ${url}`);
  return { ok: true, quante: r.voci.length, prima: r.voci[0] };
}
