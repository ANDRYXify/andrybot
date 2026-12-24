// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Il banco di PIU' DISPOSITIVI, UNA REGIA (docs/DIRETTA.md): una finestra e' lo
// Studio sul computer, le altre sono telefoni con la fotocamera finta di Chromium.
// Le rotte sono quelle vere, col salotto vero e l'archivio vero. La sessione del
// proprietario e' un biscotto del collaudo: e' l'unica cosa finta, ed e'
// esattamente quello che il server vero controlla con requireOwner.
import './_dati-usa-e-getta.mjs';
import path from 'node:path';
import { apriBrowser, apriSito, PUB } from './_sito.mjs';
import { CON_DISPOSITIVI } from './_studio.mjs';

export const LOGIN = 'prova';
const PER_LE_ROTTE = /^\/(cam(\/|$)|api\/cam\/|api\/passkey(\/|$)|api\/studio\/dispositivi|api\/studio\/regia\/)/;

export const aspetta = async (p, f, arg, ms = 20000) => { try { await p.waitForFunction(f, arg, { timeout: ms, polling: 100 }); return true; } catch { return false; } };
export const collegatoAllaRegia = (p, id, ms = 20000) => aspetta(p, (i) => { const v = i ? STUDIO.rem.regia?.remoti.get(i) : [...(STUDIO.rem.regia?.remoti.values() || [])].find((x) => x.stato === 'collegato'); return !!v && v.stato === 'collegato' && v.video?.videoWidth > 0; }, id, ms);
export const fotogrammi = (p, id) => p.evaluate((i) => STUDIO.rem.regia.remoti.get(i)?.video?.getVideoPlaybackQuality?.().totalVideoFrames || 0, id);

// Lo Studio e' uno per browser: se un'altra finestra ce l'ha, questa mostra il
// cartello «Lo Studio e' aperto in un'altra scheda» e lo prende solo a richiesta.
async function prendiLaRegia(p) {
  await p.waitForFunction(() => typeof STUDIO !== 'undefined' && (!!STUDIO.doc || !document.getElementById('studio-fuori')?.hidden), null, { timeout: 20000 });
  if (await p.evaluate(() => !STUDIO.doc)) await p.click('#studio-fuori [data-fin="qui"]');
  await p.waitForFunction(() => !!STUDIO.doc && !!STUDIO.tele.o, null, { timeout: 20000 });
  // In demo la regia dei dispositivi non parte da sola (non c'e' un account):
  // qui c'e', e la si avvia come fa lo Studio vero all'apertura.
  // Le transizioni le prova il collaudo dello Studio: qui il taglio, perche'
  // ogni cambio di scena si possa leggere subito.
  await p.evaluate(() => { STUDIO.doc.scelte.transizione.tipo = 'taglio'; stato.user.login = 'prova'; studioRemotiAvvia(); });
  await p.waitForFunction(() => STUDIO.rem.stato === 'regia', null, { timeout: 10000 });
  await p.evaluate(() => document.getElementById('studio-palco-prog')?.scrollIntoView({ block: 'center' }));
}

// `rotti`: i file serviti coi difetti dell'autoprova. `turn`: il ponte, come lo
// vuole il salotto. `prima`: da eseguire in ogni pagina prima del nostro codice.
// `inMezzo.tocca(req)`: il server che ficca il naso nei segnali che passa.
export async function bancoDispositivi({ rotti = new Map(), turn = null, prima = null } = {}) {
  let express;
  try { ({ default: express } = await import('express')); } catch { return null; }
  const b = await apriBrowser([...CON_DISPOSITIVI, '--disable-features=WebRtcHideLocalIpsWithMdns']);
  if (!b) return null;
  const { creaSalotto } = await import('../src/features/studio-dispositivi.js');
  const { montaDispositivi } = await import('../src/web/rotte-dispositivi.js');
  const { studioDispositivi } = await import('../src/db.js');

  const aperti = { cam: new Set(), regia: new Set() }, errori = [], rotte = express();
  rotte.use(express.json({ limit: '2mb' }));
  rotte.use((req, res, next) => {
    const k = req.path === '/api/cam/eventi' ? 'cam' : (req.path === '/api/studio/regia/eventi' ? 'regia' : '');
    if (k) { aperti[k].add(res); res.on('close', () => aperti[k].delete(res)); }
    next();
  });
  const inMezzo = { tocca: null };
  rotte.use((req, res, next) => { inMezzo.tocca?.(req); next(); });
  rotte.post('/api/passkey/login/inizio', (req, res) => res.json({ challenge: 'AAAA', rpId: '127.0.0.1' }));
  rotte.post('/api/passkey/login/fine', (req, res) => res.cookie('sb-prova', '1').json({ ok: true }));
  rotte.get('/api/passkey', (req, res) => res.json([{ id: 'cGFzc2tleQ' }]));
  const sessione = (req, res, next) => (/(?:^|;\s*)sb-prova=1(?:;|$)/.test(String(req.headers.cookie || '')) ? next() : res.status(401).json({ errore: 'serve la sessione' }));
  const { porta, base, chiudi: chiudiSito } = await apriSito({ rotte: (req, res, q) => { if (!PER_LE_ROTTE.test(q)) return false; rotte(req, res); return true; } });
  montaDispositivi(rotte, {
    salotto: creaSalotto({ archivio: studioDispositivi, turn }), cancelliRegia: [sessione], loginDi: () => LOGIN, studioPerMe: () => true, eLoginNostro: (l) => l === LOGIN,
    camHtml: path.join(PUB, 'cam.html'), baseUrl: base, turnAcceso: !!turn,
  });

  async function pagina(ctx, nome) {
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errori.push(`${nome}: ${e.message}`));
    if (prima) await p.addInitScript(prima);
    if (rotti.size) {
      await p.route((u) => u.host === `127.0.0.1:${porta}` && rotti.has(u.pathname), async (route) => {
        const r = await route.fetch();
        await route.fulfill({ response: r, body: rotti.get(new URL(route.request().url()).pathname) });
      });
    }
    return p;
  }
  async function contesto({ telefono = false, sessione: conSessione = false, w = 390, h = 844 } = {}) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: telefono, hasTouch: telefono, serviceWorkers: 'block', permissions: ['camera', 'microphone'] });
    if (conSessione) await ctx.addCookies([{ name: 'sb-prova', value: '1', url: base }]);
    return ctx;
  }
  async function apriRegia(ctx) {
    const p = await pagina(ctx, 'regia');
    await p.addInitScript(() => { try { localStorage.setItem('sb-giro', JSON.stringify({ viste: {}, mai: true })); } catch {} });
    await p.goto(`${base}/?demo=1&studio=1&lang=it`, { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => window.SB_APP, null, { timeout: 20000 });
    await p.evaluate(() => { document.getElementById('cookie-banner')?.remove(); window.SB_APP.vai('studio'); });
    await prendiLaRegia(p);
    return p;
  }
  return {
    b, base, errori, inMezzo, pagina, contesto, apriRegia, prendiLaRegia,
    // I socket aperti cadono di colpo, come quando il server riparte.
    taglia(k) { for (const r of [...aperti[k]]) { try { r.socket?.destroy(); } catch { /* gia' chiuso */ } } },
    async chiudi() { await b.close().catch(() => {}); chiudiSito(); },
  };
}
