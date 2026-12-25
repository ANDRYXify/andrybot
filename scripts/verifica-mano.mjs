// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// CON COSA LO USI (docs/CONTROLLER.md, «Dita, mouse o controller»). Il pannello
// si misura su quello che la persona sta usando davvero: dita, mouse, controller.
// Cambia da solo, mai mentre si preme, e si puo' fissare.
//
//   node scripts/verifica-mano.mjs [--foto=cartella] [--selftest | --rompi=N]
import './_dati-usa-e-getta.mjs';
import { apriBrowser, apriSito } from './_sito.mjs';
import { autoprova, promesse } from './_studio.mjs';

const DIFETTI = [
  ['/mano.js', "if (m === 'mouse') { usa(m); return; }", "if (m === 'mouse') return;", 'il mouse attaccato all’iPad non si vede', /col mouse sul tablet/],
  ['/mano.js', 'if (r.media.mediaText !== t) r.media.mediaText = t;', '', 'cambia solo il menù, i tasti restano piccoli', /toccando lo schermo/],
  ['/mano.js', "var nuova = scelta === 'auto' ? vista : scelta;", 'var nuova = vista;', 'l’automatico non si spegne', /fissata/],
  ['/mano.js', '}, 350);', '}, 0);', 'il menù si sposta mentre si preme', /mentre si preme/, 1],
  ['/app-guscio.css', 'min-height: 0; overflow: hidden auto;', 'min-height: 0; overflow: hidden;', 'il menù non scorre', /toccando lo schermo/],
  ['/pilota.js', 'return document.hasFocus() && ', 'return ', 'chi gioca clicca sul pannello che ha dietro', /finestra dietro/, 2],
  ['/pilota.js', 'polso = M.creaPolso();', 'polso = function () { return true; };', 'un controller appoggiato si prende la pagina', /appoggiato/, 2],
  ['/app-guscio.css', 'bottom: calc(var(--stato-h) + 10px); width: fit-content;', 'bottom: 0; left: 0 !important; right: 0 !important; max-width: none !important; width: 100%;', 'la legenda copre il menù', /legenda/, 2],
];
const rotti = autoprova(DIFETTI);
const b = await apriBrowser();
if (!b) { console.log('Chromium o Playwright non ci sono su questa macchina: collaudo saltato.'); process.exit(0); }
const foto = process.argv.find((a) => a.startsWith('--foto='))?.slice(7);
const { base, chiudi } = await apriSito(), { ok, rossi } = promesse(), errori = [];

async function apri({ w = 1280, h = 600, mobile = false, pad = false, prima } = {}) {
  const ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce', deviceScaleFactor: foto ? 2 : 1 });
  const p = await ctx.newPage(); p.on('pageerror', (e) => errori.push(e.message)); p.setDefaultTimeout(8000);
  if (rotti.size) await ctx.route((u) => rotti.has(u.pathname), async (r) => r.fulfill({ response: await r.fetch(), body: rotti.get(new URL(r.request().url()).pathname) }));
  await p.addInitScript((conPad) => {
    localStorage.setItem('sb-giro', JSON.stringify({ viste: {}, mai: true })); localStorage.setItem('andrybot-cookie', '1');
    if (!conPad) return;
    globalThis.PAD = { id: 'prova', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    globalThis.FUOCO = true;
    navigator.getGamepads = () => [globalThis.PAD]; document.hasFocus = () => globalThis.FUOCO;
  }, pad);
  if (prima) await p.addInitScript(prima);
  await p.goto(`${base}/?demo=1&studio=1&lang=it#stato`, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => document.querySelector('.ga-mezzo .ga-voce') && document.getElementById('campana'), null, { timeout: 25_000 });
  await p.evaluate(() => document.getElementById('cookie-banner')?.remove());
  return p;
}
const finche = (p, fai, arg) => p.waitForFunction(fai, arg, { timeout: 4000 }).then(() => true, () => false);
const com = (p) => p.evaluate(() => {
  const m = document.querySelector('.ga-mezzo'), voci = [...m.querySelectorAll('.ga-voce')].filter((x) => x.getClientRects().length), alto = (e) => e.offsetHeight;
  return { mano: document.documentElement.dataset.mano, voci: Math.min(...voci.map(alto)), nomi: !document.body.classList.contains('ga-icone'), scorre: getComputedStyle(m).overflowY === 'auto', tasto: Math.min(...[...document.querySelectorAll('.pannello-scheda.visibile .btn:not(.mini)')].filter((x) => x.getClientRects().length).map(alto)), fuori: document.documentElement.scrollWidth > innerWidth };
});
const daDito = (c) => c.mano === 'dito' && c.voci >= 44 && c.nomi && c.scorre && c.tasto >= 44 && !c.fuori;
const daMouse = (c) => c.mano === 'mouse' && c.nomi && c.scorre && c.tasto < 44 && !c.fuori;
// Il tocco su un computer con lo schermo da toccare: senza «hasTouch», che direbbe al browser d'essere un tablet.
const tocca = async (p, x, y) => {
  p.cdp ??= await p.context().newCDPSession(p);
  await p.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await p.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
};
const muovi = async (p) => { await p.mouse.move(400, 300); await p.mouse.move(640, 380, { steps: 12 }); };
const scatta = async (p, nome) => { if (foto) { await p.waitForTimeout(600); await p.screenshot({ path: `${foto}/${nome}.png` }); } };

async function manoCheCambia() {
  const p = await apri(), prima = await com(p);
  ok('sul computer parte da mouse, raccolto', daMouse(prima), JSON.stringify(prima)); await scatta(p, 'mouse');

  const PREMO = 'il menù non si sposta mentre si preme: la voce toccata è quella che si apre';
  const v = await p.evaluate(() => { const x = document.querySelector('.ga-mezzo .ga-voce:nth-of-type(3)'), r = x.getBoundingClientRect(); addEventListener('click', () => { globalThis.AL_CLIC = document.documentElement.dataset.mano; }, { capture: true, once: true });
    const vero = globalThis.setTimeout, mano = () => document.documentElement.dataset.mano;   // quanto aspetta, chiesto al timer: il cronometro segna anche il carico della macchina
    globalThis.setTimeout = (fai, quanto = 0, ...a) => vero(() => { const prima = mano(); fai(...a); if (mano() !== prima) { globalThis.DOPO = quanto; globalThis.setTimeout = vero; } }, quanto);
    return { ga: x.dataset.ga, x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await tocca(p, v.x, v.y); const aperta = await finche(p, (ga) => document.querySelector('#app-barra .on')?.dataset.ga === ga, v.ga); await finche(p, () => globalThis.DOPO !== undefined);
  const [alClic, dopo] = await p.evaluate(() => [globalThis.AL_CLIC, globalThis.DOPO]);
  ok(PREMO, aperta && alClic === 'mouse' && dopo >= 200, `${alClic} ${dopo}`);

  await finche(p, () => document.documentElement.dataset.mano === 'dito'); await p.evaluate(() => vaiAScheda('stato')); await p.waitForTimeout(250);
  const d = await com(p), avviso = await p.evaluate(() => document.getElementById('toast-box').innerText);
  ok('toccando lo schermo diventa da dita: tasti grandi, nomi, menù che scorre', daDito(d), JSON.stringify(d));
  ok('la prima volta lo dice, e dice dove si fissa', /dita/.test(avviso) && /Personalizzazione/.test(avviso), avviso); await scatta(p, 'dito');
  await muovi(p); await finche(p, () => document.documentElement.dataset.mano === 'mouse');
  const m = await com(p); ok('riprendendo il mouse torna raccolto', daMouse(m) && m.voci === prima.voci && m.tasto === prima.tasto, JSON.stringify(m));

  const FISSA = 'fissata su «mouse» non cambia più, neanche riaprendo; e l’automatico si riprende';
  await p.evaluate(() => apriMenuMisura()); await p.waitForSelector('#menu-mano', { state: 'attached' });
  const scegli = (x) => p.evaluate((val) => { const s = document.getElementById('menu-mano'); s.value = val; s.dispatchEvent(new Event('change', { bubbles: true })); }, x);
  await scegli('mouse'); await tocca(p, 700, 300); await p.waitForTimeout(500);
  const f1 = await p.evaluate(() => document.documentElement.dataset.mano);
  await p.reload(); await p.waitForFunction(() => document.querySelector('.ga-mezzo .ga-voce'), null, { timeout: 25_000 });
  await tocca(p, 700, 300); await p.waitForTimeout(500);
  const f2 = await p.evaluate(() => document.documentElement.dataset.mano);
  await p.evaluate(() => apriMenuMisura()); await p.waitForSelector('#menu-mano', { state: 'attached' });
  await scegli('dito'); const f3 = await p.evaluate(() => [document.documentElement.dataset.mano, document.getElementById('menu-mano-ora').textContent]);
  await scegli('auto'); await muovi(p);
  ok(FISSA, f1 === 'mouse' && f2 === 'mouse' && f3[0] === 'dito' && /dita/.test(f3[1]) && await finche(p, () => document.documentElement.dataset.mano === 'mouse'), [f1, f2, ...f3].join(' · '));
  await p.context().close();

  const t = await apri({ w: 1106, h: 440, mobile: true }), t1 = await com(t);
  ok('sul telefono girato parte da dita', daDito(t1), JSON.stringify(t1)); await scatta(t, 'telefono');
  await muovi(t); await finche(t, () => document.documentElement.dataset.mano === 'mouse'); const t2 = await com(t);
  ok('col mouse sul tablet o sul telefono si raccoglie', daMouse(t2), JSON.stringify(t2)); await scatta(t, 'telefono-mouse');
  await t.context().close();
}

async function controller() {
  const p = await apri({ h: 800, pad: true });
  const mano = () => p.evaluate(() => document.documentElement.dataset.mano);
  const premi = async (i) => { await p.evaluate((n) => { PAD.buttons[n].pressed = true; }, i); await p.waitForTimeout(90); await p.evaluate((n) => { PAD.buttons[n].pressed = false; }, i); await p.waitForTimeout(90); };
  await p.evaluate(() => { PAD.axes = [0, 0, -1, -1]; dispatchEvent(new Event('gamepadconnected')); }); await p.waitForTimeout(300);
  ok('un controller appoggiato, coi grilletti che segnano, non si prende la pagina', await mano() === 'mouse');
  await p.evaluate(() => { FUOCO = false; }); await premi(13); await premi(0);
  ok('con la finestra dietro (stai giocando) il controller non fa niente', await mano() === 'mouse' && await p.evaluate(() => schedaAttiva === 'stato' && document.getElementById('plancia-overlay').hidden));
  await p.evaluate(() => { FUOCO = true; PAD.axes = [0, 0, 0, 0]; }); await p.waitForTimeout(150); await premi(13);
  const si = await finche(p, () => document.documentElement.dataset.mano === 'pad');
  await premi(13);
  ok('usandolo diventa da controller, col fuoco che si vede e senza aprire la Plancia', si && await p.evaluate(() => document.body.classList.contains('nav-indiretta') && document.activeElement !== document.body && document.getElementById('plancia-overlay').hidden));
  const l = await p.evaluate(() => {
    const r = document.getElementById('pil-legenda').getBoundingClientRect(), avviso = document.querySelector('.toast')?.getBoundingClientRect(), b = document.getElementById('app-barra').getBoundingClientRect(), tu = document.querySelector('.ga-tu').getBoundingClientRect(), sotto = document.elementFromPoint(tu.left + tu.width / 2, tu.top + tu.height / 2);
    return { vista: r.width > 100 && r.bottom <= innerHeight, sinistra: r.left >= b.right, avviso: !avviso || avviso.bottom <= r.top + 1, tu: !!sotto?.closest('.ga-tu'), nomi: !document.body.classList.contains('ga-icone') };
  });
  ok('la legenda dei tasti si vede e non copre il menù', Object.values(l).every(Boolean), JSON.stringify(l)); await scatta(p, 'controller');
  const prima = await p.evaluate(() => schedaAttiva); await premi(5); await p.waitForTimeout(400);
  ok('RB cambia pagina e il fuoco va nella pagina', await p.evaluate((x) => schedaAttiva !== x && !!document.activeElement.closest('.pannello-scheda.visibile'), prima));
  await p.evaluate(() => document.getElementById('app-io').showPopover()); await premi(1);
  ok('B chiude quello che è aperto', await p.evaluate(() => !document.getElementById('app-io').matches(':popover-open') && document.getElementById('plancia-overlay').hidden));
  await muovi(p);
  ok('riprendendo il mouse la legenda se ne va', await finche(p, () => document.documentElement.dataset.mano === 'mouse' && !document.getElementById('pil-legenda').getClientRects().length));
  await p.evaluate(() => SB_MANO.scegli('mouse')); await premi(13); await premi(5);
  ok('fissata su «mouse», il controller è spento', await mano() === 'mouse' && await p.evaluate(() => !document.body.classList.contains('pad-vivo')));
  await p.context().close();
}

const giri = [manoCheCambia, controller];
for (let i = 0; i < giri.length; i++) if (!rotti.giro || rotti.giro === i + 1) await giri[i]();
ok('nessun errore nella pagina', !errori.length, errori.slice(0, 3).join(' | '));
await b.close(); await chiudi();
process.exit(rossi() ? 1 : 0);
