// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Il sito servito in locale, per i collaudi che hanno bisogno di un browser.
//
// Ce n'erano nove copie, una per collaudo, e non era un dettaglio: da quando la
// home la compone il SERVER (ci inserisce la vetrina nella lingua giusta, vedi
// src/web/vetrina-vista.js) una copia che serve `index.html` grezzo mostra una
// pagina col buco al posto della vetrina — e il collaudo che ci gira sopra
// misura una pagina che nessuno vedra' mai. E' successo davvero: il cancello
// del contrasto e' diventato rosso perche' cercava un titolo che, nel suo
// finto sito, non c'era piu'.
//
// Qui la home si compone con la STESSA funzione del server. Un posto solo.

import './_dati-usa-e-getta.mjs';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { guscioVetrina, guscioPannello, indirizzoHome } from '../src/web/vetrina-vista.js';
import { disegnoPerIlBrowser, CARATTERI_AMMESSI, CARTELLA_CARATTERI } from '../src/features/carta-servita.js';
import { regolePerIlBrowser, giroPerIlBrowser, comuniPerIlBrowser, importPerIlBrowser } from '../src/features/economia-servita.js';
import { catalogoPubblico } from '../src/features/lanci.js';
import { serieSmart, provaSmart } from '../src/features/avvisi-smart.js';
import { tmpdir } from 'node:os';

const RAD = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const PUB = path.join(RAD, 'src/web/public');

const TIPI = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.webmanifest': 'application/manifest+json', '.json': 'application/json', '.woff2': 'font/woff2',
  '.webp': 'image/webp', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8', '.ogg': 'audio/ogg', '.md': 'text/markdown; charset=utf-8' };

// Il guscio come lo manda il server: vetrina dentro, lingua dichiarata,
// `body.vetrina` gia' messo (che e' quel che tiene ferma la larghezza) e solo
// le risorse della vetrina.
function guscio(lingua, kick, youtube, piani) {
  const base = fs.readFileSync(path.join(PUB, 'index.html'), 'utf8');
  return guscioVetrina(base, lingua, { kick, youtube, piani });
}

// Il guscio della demo come lo manda il server a chi e' entrato: il pannello,
// senza quel che serve solo alla vetrina. Servirgli la home vorrebbe dire
// misurare la demo con fogli di stile che la demo vera non carica.
function pannello() {
  return guscioPannello(fs.readFileSync(path.join(PUB, 'index.html'), 'utf8'));
}

// Un finto bot per la PAGINA dell'overlay (overlay.html + overlay-app.js), da
// passare ad apriSito come `overlay`. Serve la pagina, il tema (`tema()`), il
// brano in corso (`musica()`) e il flusso SSE, con quel che serve a un collaudo:
// `manda(ev)` spinge un evento a chi e' collegato, `cadi()` butta giu' i socket,
// `st.giu` fa rispondere 502 come il proxy durante un riavvio (a tutto: flusso,
// tema e il resto), e `st` conta cosa la pagina ha chiesto (tema, guai,
// connessioni, e in `chieste` ogni altra strada, per nome).
//
// Fa quello che fa il server vero, perche' una pagina che si regge solo sul
// finto non si regge in diretta: il tema porta l'ora del server (`ora`, che un
// collaudo puo' togliere mettendo `ora: undefined` nel suo tema); alla
// connessione il flusso manda subito il primo battito con l'ora e lo stato
// dell'arena (`arena()`, di serie nessuna). `rispondi(sotto)` decide le altre
// strade (es. '/badges', '/timer/parti'): torna { stato, corpo, ritardo } o
// null per la risposta vuota di serie (`ritardo` in ms: la risposta e' letta
// alla richiesta e consegnata dopo).
//
// Due guasti a parte, che in diretta capitano: `st.temaGiu` fa rispondere 500
// solo al tema (una lettura che fallisce mentre il flusso c'e'), e
// `attesaFlusso` (ms) fa aprire il flusso in ritardo (un proxy lento), cosi'
// che la pagina abbia il tema prima del primo battito.
//
// Il numero d'ordine, come il server (features/effects.js, seqOra): ogni
// evento mandato ne porta uno nuovo, il tema e la classifica dei Bit quello di
// quando lo stato e' stato letto. `st.ritardoTema` (ms) consegna il tema in
// ritardo, letto pero' alla richiesta: e' il tema che parte prima di un evento
// e arriva dopo.
export function overlayFinto({ login = 'prova', tema = () => ({}), musica = () => ({ stato: 'niente' }), arena = () => null, ora = () => Date.now(), rispondi = () => null, attesaFlusso = 0 } = {}) {
  const st = { giu: false, temaGiu: false, ritardoTema: 0, seq: Date.now() * 1000, stream: [], socket: new Set(), tema: 0, musica: 0, guai: [], connessioni: 0, chieste: {} };
  const base = '/overlay/' + login;
  const json = (res, o) => { res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify(o)); };
  return {
    st,
    manda(ev) { const riga = 'data: ' + JSON.stringify({ ...ev, seq: ++st.seq }) + '\n\n'; for (const r of st.stream) r.write(riga); },
    cadi() { for (const s of st.socket) s.destroy(); },
    gestisci(req, res, q) {
      if (q !== base && !q.startsWith(base + '/')) return false;
      if (q === base + '/stream') {
        st.connessioni++;
        if (st.giu) { res.writeHead(502, { 'content-type': 'text/html' }); res.end('bad gateway'); return true; }
        const apri = () => {
          if (res.destroyed) return;
          res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache' });
          res.write(': connesso\n\n');
          const a = arena();
          res.write('data: ' + JSON.stringify({ tipo: 'battito', ora: ora() }) + '\n\n');
          res.write('data: ' + JSON.stringify(a ? { tipo: 'arena', azione: 'stato', ...a } : { tipo: 'arena', azione: 'nessuna' }) + '\n\n');
          st.stream.push(res); st.socket.add(res.socket);
        };
        req.on('close', () => { st.stream = st.stream.filter((r) => r !== res); st.socket.delete(res.socket); });
        if (attesaFlusso > 0) setTimeout(apri, attesaFlusso); else apri();
        return true;
      }
      if (q === base) { res.writeHead(200, { 'content-type': TIPI['.html'] }); res.end(fs.readFileSync(path.join(PUB, 'overlay.html'))); return true; }
      const sotto = q.slice(base.length);
      st.chieste[sotto] = (st.chieste[sotto] || 0) + 1;
      if (sotto === '/tema') st.tema++;
      if (sotto === '/musica') st.musica++;
      // `st.guai` e' quello che la pagina ha DETTO, anche quando il proxy non
      // lo lasciava passare: durante un riavvio il server non sente niente, e
      // quello che si misura e' quante volte la pagina ci prova.
      if (sotto === '/guaio') {
        let b = '';
        req.on('data', (c) => { b += c; });
        req.on('end', () => {
          try { st.guai.push(JSON.parse(b).dove); } catch { /* niente */ }
          if (st.giu) { res.writeHead(502, { 'content-type': 'text/html' }); res.end('bad gateway'); } else json(res, { ok: true });
        });
        return true;
      }
      if (st.giu) { res.writeHead(502, { 'content-type': 'text/html' }); res.end('bad gateway'); return true; }
      if (sotto === '/tema' && st.temaGiu) { res.writeHead(500, { 'content-type': 'application/json' }); res.end('{"error":"guasto"}'); return true; }
      if (sotto === '/tema') {
        const corpo = { ora: ora(), seq: st.seq, ...tema() };
        if (st.ritardoTema > 0) setTimeout(() => json(res, corpo), st.ritardoTema); else json(res, corpo);
        return true;
      }
      if (sotto === '/musica') { json(res, musica()); return true; }
      const r = rispondi(sotto, req);
      if (r) {
        const corpo = sotto === '/bit' && r.corpo && typeof r.corpo === 'object' ? { seq: st.seq, ...r.corpo } : (r.corpo ?? {});
        const via = () => { res.writeHead(r.stato || 200, { 'content-type': 'application/json' }); res.end(JSON.stringify(corpo)); };
        if (r.ritardo > 0) setTimeout(via, r.ritardo); else via();
        return true;
      }
      json(res, {});
      return true;
    },
  };
}

// L'anteprima delle pagine nella demo, con la STESSA funzione del server
// (src/web/anteprima-pagine.js, docs/DEMO.md). Quel modulo porta con se' il
// database per le sue pulizie: si apre in una cartella usa e getta, e solo la
// prima volta che una pagina la chiede.
let _anteprima = null;
function anteprimaDemo() {
  if (!_anteprima) {
    _anteprima = import('../src/web/anteprima-pagine.js');
  }
  return _anteprima;
}
function rispondiAnteprima(req, res) {
  let corpo = '';
  req.on('data', (c) => { corpo += c; });
  req.on('end', async () => {
    let r;
    try { r = (await anteprimaDemo()).anteprimaDemo(JSON.parse(corpo || '{}'), { baseUrl: 'http://127.0.0.1' }); } catch (e) { r = { errore: String(e?.message || e) }; }
    res.writeHead(r.errore ? 400 : 200, { 'content-type': 'application/json' });
    res.end(JSON.stringify(r.errore ? { errore: r.errore } : { html: r.html }));
  });
}

// Apre il sito su una porta libera. `api` risponde a /api/* (per finta, o come
// gli si dice); `kick` accende la porta di Kick nella vetrina; `overlay` e' un
// overlayFinto(); `rotte(req, res, q)` serve quel che un collaudo vuole in piu'
// (torna true se ha risposto).
export async function apriSito({ api = () => ({}), kick = true, youtube = false, piani = null, overlay = null, rotte = null } = {}) {
  const srv = http.createServer((req, res) => {
    const via = new URL(req.url, 'http://x');
    const q = decodeURIComponent(via.pathname);
    if (rotte && rotte(req, res, q)) return;
    if (overlay && overlay.gestisci(req, res, q)) return;
    if (q === '/api/demo/anteprima' && req.method === 'POST') return rispondiAnteprima(req, res);
    if (q === '/api/cam/versione') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end('{"v":""}'); }
    if (q === '/api/lanci') {
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify(catalogoPubblico()));
    }
    // gli avvisi che leggono la diretta: le stesse funzioni del server vero
    if (q === '/api/avvisi-smart/serie') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify(serieSmart())); }
    if (q === '/api/avvisi-smart/prova' && req.method === 'POST') {
      let corpo = '';
      req.on('data', (c) => { corpo += c; });
      req.on('end', () => { let b = {}; try { b = JSON.parse(corpo || '{}'); } catch { b = {}; } res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify(provaSmart(b))); });
      return;
    }
    if (q.startsWith('/api/')) {
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify(api(q, via) ?? {}));
    }
    // Le due cose che il server vero serve da fuori `public/`. Senza, il sito
    // dei collaudi risponderebbe con la HOME al posto di un modulo — e
    // l'editor, che quel modulo lo importa, non partirebbe: un collaudo che
    // fallisce per colpa del banco di prova, non del prodotto.
    if (q === '/overlay/prova.socialbot') {
      res.writeHead(200, { 'content-type': TIPI['.html'] });
      return res.end(fs.readFileSync(path.join(PUB, 'overlay.html')));
    }
    if (q === '/js/carta-disegno.js') {
      res.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8' });
      return res.end(disegnoPerIlBrowser());
    }
    if (q === '/js/economia-regole.js') {
      res.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8' });
      return res.end(regolePerIlBrowser());
    }
    if (q === '/js/giro-regole.js') {
      res.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8' });
      return res.end(giroPerIlBrowser());
    }
    if (q === '/js/importacomandi.js') {
      res.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8' });
      return res.end(importPerIlBrowser());
    }
    if (q === '/js/regole-comuni.js') {
      res.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8' });
      return res.end(comuniPerIlBrowser());
    }
    if (q.startsWith('/font/')) {
      const nome = q.slice(6);
      if (!CARATTERI_AMMESSI.has(nome)) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'content-type': 'font/ttf' });
      return res.end(fs.readFileSync(path.join(CARTELLA_CARATTERI, nome)));
    }
    const f = path.join(PUB, q === '/' ? 'index.html' : q);
    const home = !!indirizzoHome(q) || !f.startsWith(PUB) || !fs.existsSync(f) || fs.statSync(f).isDirectory();
    if (home) {
      const dove = indirizzoHome(q, via.search) || { lingua: 'it', rimanda: null };
      if (via.searchParams.get('demo') === '1') {
        res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
        return res.end(pannello());
      }
      if (dove.rimanda) { res.writeHead(301, { location: dove.rimanda }); return res.end(); }
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      return res.end(guscio(dove.lingua, kick, youtube, piani));
    }
    res.writeHead(200, { 'content-type': TIPI[path.extname(f)] || 'application/octet-stream' });
    res.end(fs.readFileSync(f));
  });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const porta = srv.address().port;
  return { porta, base: `http://127.0.0.1:${porta}`, chiudi: () => srv.close() };
}

// Dove sta Chromium, o null se su questa macchina non c'e'. Sul server non
// c'e': li' i collaudi col browser si saltano, e l'aggiornamento deve passare lo
// stesso. Un collaudo che lancia Chromium da se' passa di qui, come apriBrowser:
// verifica-battito lo lanciava senza guardare e, sul server, faceva fallire
// tutto l'aggiornamento con un ENOENT.
export function chromiumQui() {
  const via = process.env.CHROMIUM || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
  return fs.existsSync(via) ? via : null;
}

// Chromium con le opzioni che servono su questa macchina. Restituisce null se
// Playwright o Chromium non ci sono: il collaudo si salta invece di fallire.
export async function apriBrowser(altri = []) {
  const PLAYWRIGHT = process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright/index.mjs';
  const CHROMIUM = chromiumQui();
  if (!CHROMIUM) return null;
  let chromium;
  try { ({ chromium } = await import(PLAYWRIGHT)); } catch { return null; }
  return chromium.launch({ executablePath: CHROMIUM,
    args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox', '--disable-dev-shm-usage', ...altri] });
}
