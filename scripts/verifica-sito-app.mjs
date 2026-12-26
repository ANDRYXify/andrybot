// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// IL SITO FA L'APP (docs/MENU.md, «La barra di icone»). Il pannello nel browser
// ha lo stesso guscio di SocialBot Studio: barra a sinistra, schede del gruppo
// in alto, e lo Studio che e' la regia intera. Sul telefono il titolo sta nella
// barra e le schede del gruppo si scorrono. Chi preferisce l'elenco lo riprende.
//
//   node scripts/verifica-sito-app.mjs [--foto=cartella] [--selftest | --rompi=N]
import './_dati-usa-e-getta.mjs';
import { apriBrowser, apriSito } from './_sito.mjs';
import { autoprova, CON_DISPOSITIVI, promesse } from './_studio.mjs';

const DIFETTI = [
  ['/app-guscio.css', '--rail: 86px; --lato: var(--rail);', '--rail: 86px; --lato: 0px;', 'la barra copre le pagine', /ogni scheda si apre intera/],
  ['/js/app-guscio.js', 'if (si) { io.append(conto); disegna(); rifaiIndice(); return; }', 'if (si) { disegna(); rifaiIndice(); return; }', 'lingua, tema e uscita non si trovano più', /il menù «Tu»/],
  ['/js/app-guscio.js', '    if (campana) alto.insertBefore', '    if (0) alto.insertBefore', 'tornando all’elenco la campanella sparisce', /l’elenco torna/],
  ['/js/app-guscio.js', "const conStudio = azioni.puoStudio()", 'const conStudio = true', 'lo Studio compare anche a chi non può', /senza il permesso/],
  ['/style.css', 'padding: 0 .8rem; border: 0; background: none; color: var(--testo-2); font: inherit; white-space: nowrap; }', 'padding: 0 .8rem; border: 0; background: none; color: var(--testo-2); font: inherit; white-space: nowrap; display: none; }', 'sul telefono non si passa da una scheda all’altra', /si passa alle altre schede/],
  ['/app.js', "if ((STUDIO_FINESTRA || (guscioAcceso() && studioVero())) && !STUDIO.mobile) await studioRegia();", 'if (STUDIO_FINESTRA && !STUDIO.mobile) await studioRegia();', 'lo Studio torna una carta nella pagina', /lo Studio è la regia/, 2],
  ['/js/app-guscio.js', '    if (!sito) {\n', '    {\n', 'il sito si prende le scorciatoie del browser', /scorciatoie/, 2],
  ['/app.js', "&& (menuMio().forma === 'barra' || studioVero())", "&& menuMio().forma === 'barra'", 'con l’elenco lo Studio resta spoglio', /con l’elenco lo Studio/, 3],
  ['/app.js', "id === 'studio' && stato?.studio?.attivo !== false", "id === 'studio'", 'chi non è nella prova trova lo Studio spoglio', /non è nella prova/, 4],
  ['/app.js', 'const sitoLargo = () => !STUDIO_FINESTRA && document', 'const sitoLargo = () => !STUDIO_FINESTRA && !studioTelefono() && document', 'sul telefono girato resta il menù di prima', /largo quanto un computer/, 4],
  ['/app-guscio.css', '  body.sito-app .area-principale { margin-left: var(--rail); }', '', 'sul telefono girato la barra copre la pagina', /telefono piccolo girato/, 5],
  ['/app.js', 'if (ev.matches) chiudiMenuMobile(); guscioSito();', 'guscioSito();', 'girando il telefono il menu resta aperto sotto la barra', /col menu aperto/, 6],
  ['/vetrina.css', '.vt-mappa { position: fixed; inset: auto 0 0;', '.vt-mappa {', 'sulla home da telefono la barra in basso non c’è', /pagina iniziale, telefono/, 4],
  ['/vetrina.css', 'position: fixed; inset: 0 0 auto; z-index: 60; height: 58px;', 'height: 58px;', 'la barra della home scappa scorrendo', /pagina iniziale, computer/, 4],
  ['/app.js', "  window.matchMedia(BARRA_DI_LATO).addEventListener('change', (ev) => { if (ev.matches) chiudiMenuMobile(); guscioSito(); });\n", '', 'stringendo la finestra resta la barra', /finestra stretta/, 3],
];
const rotti = autoprova(DIFETTI);
const b = await apriBrowser(CON_DISPOSITIVI);
if (!b) { console.log('Chromium o Playwright non ci sono su questa macchina: collaudo saltato.'); process.exit(0); }
const foto = process.argv.find((a) => a.startsWith('--foto='))?.slice(7);
const { base, chiudi } = await apriSito(), { ok, rossi } = promesse(), errori = [];

async function apri({ w = 1440, h = 900, tel = false, dopo = '' } = {}) {
  const ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: w, height: h }, isMobile: tel, hasTouch: tel, reducedMotion: 'reduce', deviceScaleFactor: foto ? 2 : 1 });
  const p = await ctx.newPage(); p.on('pageerror', (e) => errori.push(e.message)); p.setDefaultTimeout(8000);
  if (rotti.size) await ctx.route((u) => rotti.has(u.pathname), async (r) => r.fulfill({ response: await r.fetch(), body: rotti.get(new URL(r.request().url()).pathname) }));
  await p.addInitScript(() => localStorage.setItem('sb-giro', JSON.stringify({ viste: {}, mai: true })));
  await p.goto(`${base}/?demo=1&studio=1&lang=it${dopo}#stato`, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => typeof CAMPANA !== 'undefined' && CAMPANA.d && document.getElementById('campana'), null, { timeout: 25_000 });
  await p.evaluate(() => { document.getElementById('cookie-banner')?.remove(); document.querySelectorAll('.toast').forEach((t) => t.remove()); });
  return p;
}
const finche = (p, fai, arg) => p.waitForFunction(fai, arg, { timeout: 6000 }).then(() => true, () => false);
const vai = (p, id) => p.evaluate((x) => { vaiAScheda(x); }, id).then(() => finche(p, (x) => document.querySelector('.pannello-scheda.visibile')?.id === 'scheda-' + x, id));
const visti = (p) => p.evaluate(() => { const v = (q) => [...document.querySelectorAll(q)].some((e) => e.getClientRects().length && getComputedStyle(e).visibility === 'visible'); return { barra: v('#app-barra'), schede: v('#app-schede'), alto: v('#barra-top'), elenco: v('#drawer'), campana: v('#campana'), sotto: v('#barra-giu') }; });
const scatta = async (p, nome) => { if (foto) { await p.waitForTimeout(700); await p.screenshot({ path: `${foto}/${nome}.png` }); } };
const regia = (p) => finche(p, () => !!STUDIO.regia && !!document.querySelector('.obs-corpo'));
const intera = (p) => p.evaluate(() => {
  const c = document.querySelector('.obs-corpo')?.getBoundingClientRect(), t = document.getElementById('studio-tele')?.getBoundingClientRect();
  return !!c && !!t && c.width > innerWidth - 130 && c.height > innerHeight * .8 && t.top < innerHeight / 3 && document.documentElement.scrollHeight <= innerHeight + 1 && document.body.classList.contains('studio-obs');
});

async function computer() {
  const p = await apri(), v = await visti(p);
  ok('sul computer c’è la barra dell’app, e non quella del sito', v.barra && v.schede && v.campana && !v.alto && !v.elenco, JSON.stringify(v));
  await scatta(p, 'stato');

  const INTERE = 'ogni scheda si apre intera, accanto alla barra e senza scorrere di lato';
  if (rotti.serve(INTERE)) {
    const male = await p.evaluate(async () => {
      const dorme = (ms) => new Promise((si) => setTimeout(si, ms)), male = [], b = document.getElementById('app-barra').getBoundingClientRect();
      for (const g of menuMio().gruppi) for (const [id] of g.schede) {
        if (id === 'studio') continue;
        vaiAScheda(id);
        for (let i = 0; i < 80 && document.querySelector('.pannello-scheda.visibile')?.id !== 'scheda-' + id; i++) await dorme(25);
        await dorme(20);
        const s = document.querySelector('.pannello-scheda.visibile'), r = s?.getBoundingClientRect();
        const accesa = document.querySelector('#app-barra .on')?.dataset.ga, inAlto = document.querySelector('#app-schede .ga-scheda.on')?.dataset.gaScheda;
        if (s?.id !== 'scheda-' + id || !r.width || r.left < b.right || document.documentElement.scrollWidth > innerWidth + 1 || accesa !== (g.id === 'account' ? 'io' : 'g-' + g.id) || inAlto !== voceMenuDi(id)) male.push([id, accesa, inAlto, Math.round(r?.left || 0)].join(' '));
      }
      return male;
    });
    ok(INTERE, !male.length, male.slice(0, 5).join(' · '));
  }

  const TU = 'il menù «Tu» ha account, canali, aiuto, lingua, tema e uscita, e sta nello schermo';
  if (rotti.serve(TU)) {
    await vai(p, 'stato'); await p.click('[data-ga="io"]'); await finche(p, () => document.getElementById('app-io').matches(':popover-open'));
    const m = await p.$eval('#app-io', (x) => { const r = x.getBoundingClientRect(), c = (q) => [...x.querySelectorAll(q)].filter((e) => e.getClientRects().length).length; return { schede: c('.ga-conto [data-ga-scheda]'), canali: c('[data-canale]'), lingua: c('[data-lang], .lang button, .lingua button, button[lang]'), esci: c('a[href="/auth/logout"]'), testo: x.innerText, dentro: r.top >= 0 && r.bottom <= innerHeight && r.right <= innerWidth && x.scrollWidth <= x.clientWidth + 1 }; });
    ok(TU, m.schede >= 2 && m.canali === 2 && m.esci === 1 && /IT\s*EN\s*ES/.test(m.testo) && /Guide/.test(m.testo) && m.dentro, JSON.stringify(m));
    await scatta(p, 'tu');
    await p.keyboard.press('Escape'); const chiuso = await finche(p, () => !document.getElementById('app-io').matches(':popover-open'));
    await p.click('[data-ga="io"]'); await p.click('#app-io [data-ga-scheda="account"]');
    ok('il menù «Tu» si chiude con Esc, e scegliendo una voce ci porta', chiuso && await finche(p, () => schedaAttiva === 'account' && !document.getElementById('app-io').matches(':popover-open')));
    await p.click('#app-barra #campana');
    ok('la campanella nella barra apre le notifiche', await finche(p, () => !!document.querySelector('.ntf-finestra[open]')));
    await p.keyboard.press('Escape');
  }

  const STUDIO_E = 'lo Studio è la regia intera, come nell’app';
  if (rotti.serve(STUDIO_E)) {
    await p.click('[data-ga="studio"]'); const si = await regia(p); await p.waitForTimeout(400);
    ok(STUDIO_E, si && await intera(p)); await scatta(p, 'studio');
    await vai(p, 'moduli');
    ok('uscendo dallo Studio le pagine tornano a scorrere', await p.evaluate(() => !document.body.classList.contains('studio-obs') && document.documentElement.scrollHeight > innerHeight));
    await p.evaluate(() => { STUDIO.live = true; STUDIO.startedAt = Date.now() - 65_000; GUSCIO.vedi(); });
    ok('in diretta, dalle altre schede si vede cosa va in onda', await finche(p, () => /LIVE 1:0|LIVE 0?1:0/.test(document.getElementById('app-mini')?.innerText || '')));
    await p.evaluate(() => { STUDIO.live = false; GUSCIO.vedi(); });
  }

  const TASTI = 'le scorciatoie del browser restano del browser';
  if (rotti.serve(TASTI)) {
    const prese = await p.evaluate(() => [{ key: '2', ctrlKey: true }, { key: 'ArrowLeft', altKey: true }].filter((k) => !document.dispatchEvent(new KeyboardEvent('keydown', { ...k, bubbles: true, cancelable: true }))).length);
    ok(TASTI, !prese && !await p.evaluate(() => document.querySelector('#app-barra [data-tasto*="2"]')));
  }

  const DESTRA = 'col menù a destra la barra passa di là e non copre niente';
  if (rotti.serve(DESTRA)) {
    await vai(p, 'moduli');
    const d = await p.evaluate(() => { document.body.classList.add('menu-destra'); const b = document.getElementById('app-barra').getBoundingClientRect(), a = document.querySelector('.area-principale').getBoundingClientRect(), t = document.getElementById('app-schede').getBoundingClientRect(); document.body.classList.remove('menu-destra'); return { b: [Math.round(b.left), Math.round(b.right)], a: [Math.round(a.left), Math.round(a.right)], t: [Math.round(t.left), Math.round(t.right)], w: innerWidth }; });
    ok(DESTRA, d.b[1] === d.w && d.a[0] < 40 && d.a[1] <= d.b[0] + 1 && d.t[0] < 40 && d.t[1] <= d.b[0] + 1, JSON.stringify(d));
  }

  const SENZA = 'senza il permesso dello streamer lo Studio non compare';
  if (rotti.serve(SENZA)) {
    await vai(p, 'stato');
    ok(SENZA, await p.evaluate(async () => { stato.permessi = { ...Object.fromEntries(PERMESSI_AREE.map(([id]) => [id, 1])), studio: 0 }; await ridisegna(); return !document.querySelector('#app-barra [data-ga="studio"]') && !!document.querySelector('#app-barra [data-ga="g-inizio"]'); }));
  }
  await p.context().close();
}

async function forme() {
  const p = await apri(), ELENCO = 'l’elenco torna quando lo si sceglie, con la campanella e il conto al loro posto';
  await p.evaluate(() => apriMenuMisura?.()); await p.waitForSelector('#menu-forma', { state: 'attached' });
  await p.evaluate(() => { const s = document.getElementById('menu-forma'); s.value = 'elenco'; s.dispatchEvent(new Event('change', { bubbles: true })); });
  await vai(p, 'moduli'); const v = await visti(p);
  ok(ELENCO, v.elenco && v.alto && v.campana && !v.barra && !v.schede && await p.evaluate(() => !!document.querySelector('#drawer #area-utente-mob') && !!document.querySelector('#barra-top #campana')), JSON.stringify(v));
  await scatta(p, 'elenco');
  await vai(p, 'studio');
  ok('con l’elenco lo Studio è comunque la regia intera', await regia(p) && await intera(p));
  await vai(p, 'stato'); const w = await visti(p);
  ok('e uscendo l’elenco torna', w.elenco && w.alto && !w.barra, JSON.stringify(w));
  await p.context().close();

  const PROVA = 'chi non è nella prova dello Studio trova una pagina normale, col titolo e che scorre';
  if (rotti.serve(PROVA)) {
    const f = await apri({ dopo: '&fuori=1' });
    await f.evaluate(async () => { stato.studio.attivo = false; await ridisegna(); }); await vai(f, 'studio');
    ok(PROVA, await f.evaluate(() => !document.body.classList.contains('studio-obs') && !document.body.classList.contains('in-studio') && document.getElementById('app-schede').innerText.trim().length > 3 && !!document.querySelector('#studio-beta-riga') && document.body.classList.contains('app-sezioni')));
    await scatta(f, 'prova'); await f.context().close();
  }

  const q = await apri(), STRETTA = 'in una finestra stretta torna la barra del sito, e allargandola quella dell’app';
  await q.setViewportSize({ width: 860, height: 800 }); await q.waitForTimeout(300); const s = await visti(q);
  await q.setViewportSize({ width: 1440, height: 900 }); await q.waitForTimeout(300); const l = await visti(q);
  ok(STRETTA, s.alto && !s.barra && l.barra && !l.alto && l.campana, JSON.stringify([s, l]));
  await q.context().close();
}

const GIRANDO = 'girando il telefono col menu aperto arriva la barra e il menu si chiude';
async function telefono() {
  const p = await apri({ w: 390, h: 800, tel: true }), v = await visti(p);
  ok('sul telefono resta la barra in basso', v.sotto && v.alto && !v.barra, JSON.stringify(v));
  await vai(p, 'giochi');
  const m = await p.evaluate(() => {
    const t = document.getElementById('bt-sezione'), s = document.querySelector('.pt-gruppo'), on = s?.querySelector('.on')?.getBoundingClientRect();
    return { titolo: t.textContent, siVede: t.getBoundingClientRect().width > 20 && getComputedStyle(t).opacity === '1', schede: [...(s?.children || [])].filter((x) => x.getClientRects().length).map((x) => x.dataset.scheda), alti: [...(s?.children || [])].every((x) => x.getBoundingClientRect().height >= 44), acceso: !!on && on.left >= 0 && on.right <= innerWidth, largo: document.documentElement.scrollWidth <= innerWidth + 1, h1: document.querySelector('#pagina-testata h1')?.getAttribute('aria-label') };
  });
  ok('il titolo della scheda sta nella barra in alto', m.titolo === 'Giochi' && m.siVede && m.h1 === 'Giochi', JSON.stringify(m));
  ok('dalla striscia si passa alle altre schede del gruppo', m.schede.includes('monete') && m.schede.length > 3 && m.alti && m.acceso && m.largo, JSON.stringify(m));
  await scatta(p, 'telefono');
  if (m.schede.includes('monete')) { await p.click('.pt-gruppo [data-scheda="monete"]'); ok('e ci si arriva con un tocco', await finche(p, () => schedaAttiva === 'monete' && document.getElementById('bt-sezione').textContent === 'Monete')); }
  await p.evaluate(() => document.body.classList.add('menu-aperto'));
  await p.setViewportSize({ width: 832, height: 340 });
  ok(GIRANDO, await finche(p, () => document.body.classList.contains('app-sezioni') && !document.body.classList.contains('menu-aperto')), await p.evaluate(() => document.body.className));
  await p.context().close();

  const GIRATO = 'su uno schermo da toccare largo quanto un computer c’è la barra di icone, con voci da dito';
  for (const [nome, w, h] of [['telefono girato', 832, 340], ['telefono piccolo girato', 724, 330], ['tablet', 1180, 760]]) {
    const g = await apri({ w, h, tel: true }); await finche(g, () => document.body.classList.contains('app-sezioni'));
    const v = await visti(g), t = await g.evaluate(() => {
      const b = document.getElementById('app-barra')?.getBoundingClientRect(); if (!b) return { quante: 0 };
      const voci = [...document.querySelectorAll('#app-barra :is(.ga-voce, .campana)')].filter((x) => x.getClientRects().length), ferme = voci.filter((x) => !x.closest('.ga-mezzo'));
      const carta = document.querySelector('.area-principale').getBoundingClientRect(), mezzo = document.querySelector('.ga-mezzo').clientHeight, cerca = [...document.querySelectorAll('#cerca-lancia, .ga-voce[data-ga="cerca"]')].filter((x) => x.getClientRects().length).length;
      return { coperto: carta.left < b.right - 1, mezzo, cerca, basse: voci.filter((x) => x.offsetHeight < 44).length, fuori: ferme.filter((x) => x.getBoundingClientRect().bottom > innerHeight + 1).length, quante: voci.length, lato: document.documentElement.scrollWidth - innerWidth, largo: b.width };
    });
    ok(`${GIRATO} (${nome})`, v.barra && v.schede && !v.alto && !v.sotto && !v.elenco && t.quante > 5 && !t.basse && !t.coperto && t.mezzo >= 110 && t.cerca === 1 && !t.fuori && t.lato <= 0, JSON.stringify([v, t]));
    await scatta(g, nome.replaceAll(' ', '-'));
    await vai(g, 'studio'); await g.waitForTimeout(500);
    ok(`e lo Studio resta quello del telefono, senza la regia da computer (${nome})`, await g.evaluate(() => !STUDIO.regia && !document.body.classList.contains('studio-obs') && !document.body.classList.contains('in-studio')));
    await scatta(g, nome.replaceAll(' ', '-') + '-studio'); await g.context().close();
  }
}

async function casa() {
  for (const [nome, w, h, tel] of [['computer', 1280, 800, false], ['telefono', 390, 800, true]]) {
    const COSA = `pagina iniziale, ${nome}: la barra resta a portata mentre si scorre, e alla fine non copre niente`;
    if (!rotti.serve(COSA)) continue;
    const ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: w, height: h }, isMobile: tel, hasTouch: tel, reducedMotion: 'reduce' });
    if (rotti.size) await ctx.route((u) => rotti.has(u.pathname), async (r) => r.fulfill({ response: await r.fetch(), body: rotti.get(new URL(r.request().url()).pathname) }));
    const p = await ctx.newPage(); p.on('pageerror', (e) => errori.push(e.message));
    await p.goto(`${base}/?lang=it`, { waitUntil: 'load' });
    await p.evaluate(() => { document.getElementById('cookie-banner')?.remove(); scrollTo(0, document.documentElement.scrollHeight); }); await p.waitForTimeout(300);
    const m = await p.evaluate(() => { const r = (q) => { const x = document.querySelector(q).getBoundingClientRect(); return [x.top, x.bottom].map(Math.round); }; const pie = [...document.querySelectorAll('.pie a')].filter((x) => x.getClientRects().length).at(-1).getBoundingClientRect(); return { alto: r('.vt-barra'), mappa: r('.vt-mappa'), pie: Math.round(pie.bottom), voci: [...document.querySelectorAll('.vt-mappa a')].map((x) => Math.round(x.getBoundingClientRect().height)), h: innerHeight, largo: document.documentElement.scrollWidth - innerWidth }; });
    ok(COSA, m.alto[0] === 0 && m.largo <= 0 && m.voci.length === 5 && (tel ? m.mappa[1] === m.h && m.mappa[0] > m.h - 90 && m.pie <= m.mappa[0] && m.voci.every((x) => x >= 44) : m.mappa[1] <= m.alto[1]), JSON.stringify(m));
    await scatta(p, 'casa-' + nome); await ctx.close();
  }
}

await Promise.all([computer(), forme(), telefono(), casa()]);
ok('nessun errore in pagina', !errori.length, errori.slice(0, 3).join(' | '));
await b.close(); await chiudi?.();
console.log(rossi() ? `\n${rossi()} cose non tornano.` : '\nIl sito fa l’app: tutto torna.');
process.exit(rossi() ? 1 : 0);
