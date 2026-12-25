// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// L'APP A SEZIONI (docs/DIRETTA.md, «Tutto SocialBot in una finestra»). In un
// browser vero, col ponte dell'app finto: la barra porta a ogni sezione, una
// volta sola; la diretta resta sott'occhio anche dalle altre schede; la ricerca
// propone quello che serve adesso; e la finestra staccata dal sito resta la sola regia
// (la barra sul sito la prova verifica-sito-app).
//
// Uso: node scripts/verifica-app-sezioni.mjs             (esce 1 se una promessa non tiene)
//      node scripts/verifica-app-sezioni.mjs --selftest  (rimette i difetti e li vuole tutti rossi)
import './_dati-usa-e-getta.mjs';
import { apriSito, apriBrowser } from './_sito.mjs';
import { apriStudio, autoprova, CON_DISPOSITIVI, promesse } from './_studio.mjs';

const DIFETTI = [
  ['/js/app-guscio.js', 'voci = [studio, ...e.mie, ...e.su, ...e.fondo];', 'voci = [studio, ...e.mie, ...e.su];', "l'account non si apre dalla barra", /porta a tutte le sezioni/],
  ['/js/app-guscio.js', "doc.addEventListener('keydown', tasti);", '', 'le scorciatoie non fanno niente', /scorciatoie/],
  ['/app-guscio.css', 'min-height: 0; overflow: hidden auto;', 'min-height: 0; overflow: hidden;', 'nella finestra piccola le voci in fondo non si raggiungono', /finestra piccola/],
  ['/js/app-guscio.js', "m.classList.toggle('giu', c.giu); barra.querySelector('.ga-giu').hidden = !c.giu;", '', 'niente dice che sotto c’è altro', /finestra piccola/, 2],
  ['/js/app-guscio.js', 'v[0]?.[1] >= 3 &&', 'v[0]?.[1] >= 300 &&', 'la scheda di solito dopo non viene proposta', /di solito vai dopo/],
  ['/js/app-guscio.js', "const d = azioni.dati(), si = !!(d.live || d.rec) && qui !== 'studio' && !miniVia;", 'const d = azioni.dati(), si = false;', 'in diretta, dalle altre schede non si vede più niente', /resta sott'occhio/, 4],
  ['/js/app-guscio.js', "mini.addEventListener('pointerdown', trascina);", '', 'il riquadro della diretta non si sposta', /si trascina/],
  ['/js/studio-finestre.js', "'studio-obs', 'obs-fuori-corpo'", "'obs-fuori-corpo'", 'il pannello staccato si spoglia cambiando scheda', /staccato resta/],
  ['/app-guscio.css', 'body.app-sezioni .sv-barra { bottom: calc(var(--stato-h) + 12px); }', '', 'la barra che salva copre quella di stato', /barra che salva/],
  ['/app.js', "ev.preventDefault(); window.open(u.href, '_blank', 'noopener');", '', "una pagina del sito prende il posto dell'app", /altre pagine/],
  ['/app.js', 'if (!APP_SEZIONI || GUSCIO) return GUSCIO;', 'if (GUSCIO) return GUSCIO;', 'la barra dell\'app compare anche nella finestra staccata', /finestra staccata/, 2],
  ['/js/app-guscio.js', "corpo.classList.toggle('studio-obs', azioni.inRegia(id));", "corpo.classList.toggle('studio-obs', true);", 'le altre schede restano vestite da Studio', /ogni scheda si apre/, 2],
  ['/app.js', '  GUSCIO?.cambia(id);\n', '', 'la barra si accorge della scheda solo dopo', /nello stesso istante/, 3],
  ['/js/app-guscio.js', "alti.forEach((y, k) => { if (y <= riga) i = k; });", '', "l'indice resta fermo sulla prima voce", /indice segue/, 4],
  ['/js/app-guscio.js', 'carte.length === nuove.length && carte.every((x, i) => x.t === nuove[i].t)', 'carte.length > 0', "l'indice resta quello della scheda di prima", /indice elenca/, 5],
  ['/app-guscio.css', 'width: calc(100% - var(--indice)); margin-left', 'margin-left', "l'indice spinge la pagina fuori dal bordo", /indice elenca/, 6],
  ['/js/app-guscio.js', "if (k !== detto) { detto = k; cornice.vivo(x); }", '', "l'icona vicino all'orologio non sa niente", /cornice/, 5],
];
const rotti = autoprova(DIFETTI);
const b = await apriBrowser(CON_DISPOSITIVI);
if (!b) { console.log('Chromium o Playwright non ci sono su questa macchina: collaudo saltato.'); process.exit(0); }
const { base, chiudi } = await apriSito(), { ok, rossi } = promesse(), errori = [];
const ctx = await b.newContext({ serviceWorkers: 'block' }), p = await apriStudio(ctx, base, { app: true, rotti, errori });
await p.waitForFunction(() => !!GUSCIO, null, { timeout: 15_000 });
const aspetta = (ms) => p.waitForTimeout(ms), finche = (fai, arg) => p.waitForFunction(fai, arg, { timeout: 6000 }).then(() => true, () => false);
const vai = (id) => p.evaluate((x) => { vaiAScheda(x); }, id).then(() => finche((x) => schedaAttiva === x, id));

const visti = await p.evaluate(() => { const v = (q) => [...document.querySelectorAll(q)].some((e) => e.getClientRects().length && getComputedStyle(e).visibility === 'visible'); return { barra: v('#app-barra'), stato: v('#app-stato'), sito: v('.topbar') || v('#drawer') }; });
ok("l'app ha la sua barra, e non quella del sito", visti.barra && visti.stato && !visti.sito, JSON.stringify(visti));

const PORTA = 'la barra porta a tutte le sezioni, e nessuna compare due volte', PRONTA = 'la barra risponde nello stesso istante del clic', INTERA = 'ogni scheda si apre intera, accanto alla barra e senza scorrere di lato';
if (rotti.serve(PORTA, PRONTA, INTERA)) {
  const giro = await p.evaluate(async () => {
    const dorme = (ms) => new Promise((si) => setTimeout(si, ms)), m = menuMio(), attese = ['studio', ...m.gruppi.flatMap((g) => g.schede.map((s) => s[0]))], trovate = ['studio'], male = [], lente = [];
    const premi = (q) => { document.querySelector(q).click(); if (!document.querySelector(q).classList.contains('on')) lente.push(q); };
    const aperta = async (id) => { for (let i = 0; i < 80 && document.querySelector('.pannello-scheda.visibile')?.id !== 'scheda-' + id; i++) await dorme(25); await dorme(30); };
    for (const k of [...document.querySelectorAll('#app-barra [data-ga^="g-"]')].map((x) => x.dataset.ga)) {
      premi(`#app-barra [data-ga="${k}"]`);
      const schede = [...document.querySelectorAll('#app-schede [data-ga-scheda]')].map((x) => x.dataset.gaScheda);
      for (const id of schede) {
        trovate.push(id);
        if (document.querySelector(`#app-schede [data-ga-scheda="${id}"]`).classList.contains('bloccata')) continue;
        premi(`#app-schede [data-ga-scheda="${id}"]`); await aperta(id);
        const s = document.querySelector('.pannello-scheda.visibile'), r = s?.getBoundingClientRect();
        if (s?.id !== 'scheda-' + id || !r.width || document.body.classList.contains('studio-obs') || document.documentElement.scrollWidth > innerWidth + 1 || r.left < document.getElementById('app-barra').getBoundingClientRect().right - 1) male.push(id);
      }
    }
    return { mancano: attese.filter((x) => !trovate.includes(x)), doppie: trovate.filter((x, i) => trovate.indexOf(x) !== i), male, lente, quante: trovate.length };
  });
  ok(PORTA, giro.quante > 25 && !giro.mancano.length && !giro.doppie.length, JSON.stringify(giro));
  ok(PRONTA, !giro.lente.length, giro.lente.slice(0, 5).join());
  ok(INTERA, !giro.male.length, giro.male.join());
}

await vai('studio'); await vai('moduli'); await vai('statistiche');
await p.keyboard.press('Alt+ArrowLeft'); const s1 = await finche(() => schedaAttiva === 'moduli');
await p.keyboard.press('Alt+ArrowLeft'); const s2 = await finche(() => schedaAttiva === 'studio');
await p.keyboard.press('Alt+ArrowRight'); const s3 = await finche(() => schedaAttiva === 'moduli');
await p.keyboard.press('Control+1'); const s4 = await finche(() => schedaAttiva === 'studio');
ok('le scorciatoie portano avanti, indietro e alla voce col suo numero', s1 && s2 && s3 && s4, [s1, s2, s3, s4].join());

await vai('stato'); for (let i = 0; i < 3; i++) { await vai('sondaggi'); await vai('stato'); }
await p.keyboard.press('Control+k'); await finche(() => !!document.querySelector('#cerca-overlay [role="option"], .cerca-voce')); await aspetta(200);
const primo = await p.evaluate(() => document.querySelector('#cerca-overlay [role="option"], .cerca-voce')?.textContent || '');
await p.keyboard.press('Enter'); const portato = await finche(() => schedaAttiva === 'sondaggi');
ok('la ricerca mette per prima la scheda dove di solito vai dopo', /Sondaggi/.test(primo) && portato, primo.slice(0, 80));

await vai('moduli'); await p.evaluate(() => { STUDIO.live = true; STUDIO.startedAt = Date.now() - 65_000; GUSCIO.vedi(); });
const m = await p.evaluate(() => { const e = document.getElementById('app-mini'), r = e.getBoundingClientRect(), s = document.getElementById('app-stato').getBoundingClientRect(); return { vista: !e.hidden && r.width > 200 && r.bottom <= s.top, tempo: e.querySelector('.ga-mini-tempo')?.textContent || '', onda: !!document.querySelector('.ga-voce.in-onda') }; });
const mini = () => p.evaluate(() => { const r = document.getElementById('app-mini').getBoundingClientRect(); return { x: r.left, y: r.top, sotto: innerHeight - r.bottom, larga: r.width, barra: document.getElementById('app-barra').getBoundingClientRect().right }; });
const tira = async (x, y) => { const q = await mini(); await p.mouse.move(q.x + 100, q.y + 60); await p.mouse.down(); await p.mouse.move(q.x + 60, q.y + 40, { steps: 3 }); await p.mouse.move(x, y, { steps: 6 }); await p.mouse.up(); await aspetta(80); return mini(); };
if (m.vista) {
  const q1 = await tira(260, 200), ferma = await p.evaluate(() => schedaAttiva), q2 = await tira(1300, 700);
  ok("il riquadro della diretta si trascina nell'angolo che vuoi, ci resta e non copre la barra", q1.x > q1.barra && q1.x < 200 && q1.y < 120 && ferma === 'moduli' && q2.x > 900 && q2.sotto > 20 && q2.sotto < 80 && await p.evaluate(() => JSON.parse(localStorage.getItem('andrybot-app-gusti:' + studioChi())).mini === 'giu-dx'), JSON.stringify([q1, q2, ferma]));
  await p.click('#app-mini .ga-mini-tela', { timeout: 2000 }).catch(() => {});
}
ok("in diretta l'anteprima resta sott'occhio nelle altre schede, e con un clic torni allo Studio", m.vista && /LIVE.*1:0/.test(m.tempo) && m.onda && await finche(() => schedaAttiva === 'studio' && document.getElementById('app-mini').hidden), JSON.stringify(m));
await p.evaluate(() => { STUDIO.live = false; GUSCIO.vedi(); }); await vai('studio');

const [fuori] = await Promise.all([p.waitForEvent('popup', { timeout: 8000 }), p.evaluate(() => { STUDIO.regia.stacca('ctrl'); })]);
await fuori.waitForFunction(() => { const m = document.querySelector('main.obs-fuori'); return !!m?.firstElementChild && getComputedStyle(m).visibility === 'visible' && [...document.querySelectorAll('link[rel=stylesheet]')].every((l) => l.sheet); }).catch(() => {});
const veste = () => fuori.evaluate(() => [document.body, ...document.querySelectorAll('main.obs-fuori .btn')].map((e) => { const s = getComputedStyle(e); return [e.offsetHeight, s.backgroundColor, s.padding, s.fontSize, s.fontFamily.slice(0, 12)].join(); }).join(' | '));
await aspetta(300); const v1 = await veste(); await vai('moduli'); await p.evaluate(() => document.body.classList.add('con-salva')); await aspetta(300); const v2 = await veste();
ok('un pannello staccato resta com\'è anche quando apri un\'altra scheda', v1 === v2 && !/Times/.test(v1) && await fuori.evaluate(() => !document.body.classList.contains('con-salva')), `${v1.slice(0, 160)} → ${v2.slice(0, 160)}`);
await p.evaluate(() => { document.body.classList.remove('con-salva'); STUDIO.regia.riattacca('ctrl'); });

const sv = await p.evaluate(async () => { _mostraBarraSalva(true); await new Promise((si) => setTimeout(si, 700)); const r = document.getElementById('barra-salva').getBoundingClientRect(), s = document.getElementById('app-stato').getBoundingClientRect(); _mostraBarraSalva(false); return { giu: Math.round(r.bottom), stato: Math.round(s.top), alta: Math.round(r.height) }; });
ok('la barra che salva sta sopra quella di stato', sv.alta > 20 && sv.giu <= sv.stato, JSON.stringify(sv));

const link = await p.evaluate(async () => { const aperti = [], vero = window.open; window.open = (u) => { aperti.push(new URL(u).pathname); }; const a = Object.assign(document.createElement('a'), { href: '/privacy', textContent: 'x' }); document.body.append(a); addEventListener('click', (ev) => { if (ev.target === a) ev.preventDefault(); }, { once: true }); a.click(); a.remove(); window.open = vero; return aperti.join(); });
ok('le altre pagine del sito si aprono nel browser, non al posto dell\'app', link === '/privacy', link);

await p.setViewportSize({ width: 900, height: 600 }); await aspetta(400);
const menu = () => p.evaluate(() => {
  const b = document.getElementById('app-barra'), m = b.querySelector('.ga-mezzo'), z = m.getBoundingClientRect(), voci = [...m.querySelectorAll('.ga-voce')], r = voci.at(-1).getBoundingClientRect();
  return { ultima: r.height > 30 && r.top >= z.top - 1 && r.bottom <= z.bottom + 1, freccia: b.querySelector('.ga-giu').checkVisibility(), su: m.classList.contains('su'), x: z.x + z.width / 2, y: z.y + z.height / 2,
    tagliati: voci.map((x) => x.querySelector('span')).filter((n) => n.clientWidth < 10 || n.scrollWidth > n.clientWidth + 1).map((n) => n.textContent), lato: document.documentElement.scrollWidth - innerWidth };
});
const m0 = await menu(); await p.mouse.move(m0.x, m0.y); await p.mouse.wheel(0, 3000); await aspetta(300); const m1 = await menu();
await p.mouse.wheel(0, -3000); await aspetta(300); for (let i = 0; i < 6 && (await menu()).freccia; i++) { await p.click('#app-barra .ga-giu', { timeout: 1500 }).catch(() => {}); await aspetta(450); } const m2 = await menu();
await p.mouse.wheel(0, -3000); await aspetta(200);
ok('nella finestra piccola il menu scorre fino all\'ultima voce, e dice che sotto c\'è altro', !m0.ultima && m0.freccia && [m1, m2].every((x) => x.ultima && !x.freccia && x.su) && !m0.tagliati.length && m0.lato <= 0, JSON.stringify([m0, m1, m2]));

const INDICE = "l'indice elenca le parti della scheda aperta", SEGUE = "l'indice segue quello che si legge, e ci porta", CORNICE = 'la cornice dice al computer se sei in diretta, e i suoi tasti si premono';
if (rotti.serve(INDICE, SEGUE)) {
  await p.setViewportSize({ width: 1440, height: 860 }); await vai('moduli'); await aspetta(500); await vai('account'); await aspetta(700);
  const voci = await p.evaluate(() => { const n = document.getElementById('app-indice'), t = (e) => e.textContent.trim().replace(/\s+/g, ' '); return { indice: [...n.querySelectorAll('button')].map(t), carte: [...document.querySelectorAll('.pannello-scheda.visibile > .carta h2:first-of-type')].filter((x) => x.checkVisibility()).map(t), vede: n.checkVisibility() }; });
  await p.setViewportSize({ width: 1200, height: 860 }); await aspetta(200);
  voci.fuori = await p.evaluate(() => Math.round(Math.max(...[...document.querySelectorAll('.pannello-scheda.visibile > .carta')].map((x) => x.getBoundingClientRect().right)) - document.documentElement.clientWidth)); await p.setViewportSize({ width: 1440, height: 860 }); await aspetta(200);
  ok(INDICE, voci.vede && voci.fuori < 0 && voci.indice.length > 5 && voci.indice.every((x) => voci.carte.some((c) => c.startsWith(x))), JSON.stringify(voci));
  await p.click('#app-indice button:nth-child(4)'); await aspetta(900);
  const quarta = await p.evaluate(() => { const o = document.querySelector('#app-indice .on'), r = document.activeElement.getBoundingClientRect(); return { on: o?.textContent.trim(), attesa: document.querySelector('#app-indice button:nth-child(4)').textContent.trim(), alto: r.top, sotto: document.getElementById('app-schede').getBoundingClientRect().bottom }; });
  await p.evaluate(() => scrollTo({ top: 1e6, behavior: 'instant' })); await aspetta(300);
  const fondo = await p.evaluate(() => document.querySelector('#app-indice button:last-of-type').classList.contains('on'));
  await vai('studio'); await aspetta(300);
  const via = !(await p.evaluate(() => document.getElementById('app-indice').checkVisibility()));
  ok(SEGUE, quarta.on === quarta.attesa && quarta.alto >= quarta.sotto - 1 && quarta.alto < 400 && fondo && via, JSON.stringify({ ...quarta, fondo, via }));
}
if (rotti.serve(CORNICE)) {
  const c = await apriStudio(await b.newContext({ serviceWorkers: 'block' }), base, { app: true, cornice: 'win', rotti, errori }); await c.waitForTimeout(600);
  const v = await c.evaluate(async () => {
    const r = document.getElementById('app-cornice').getBoundingClientRect(), tasti = [...document.querySelectorAll('#app-cornice button')], prende = tasti.every((x) => getComputedStyle(x).webkitAppRegion === 'no-drag' || getComputedStyle(x).getPropertyValue('-webkit-app-region') === 'no-drag');
    document.querySelector('#app-cornice [data-ga="menu"]').click();
    const f = STUDIO.live; STUDIO.live = { da: Date.now() - 65_000 }; await new Promise((si) => setTimeout(si, 1500)); const live = window.__ponte.vivo?.live; STUDIO.live = f;
    return { alta: r.height, su: r.top, prende, menu: window.__ponte.chieste.some((x) => /^menu \d+ \d+$/.test(x)), live, cerca: document.querySelectorAll('[data-ga="cerca"]').length };
  });
  ok(CORNICE, v.alta === 40 && v.su === 0 && v.prende && v.menu && /^\d+:\d\d/.test(v.live || '') && v.cerca === 1, JSON.stringify(v));
  await c.close();
}

const q = await apriStudio(await b.newContext({ serviceWorkers: 'block' }), base, { rotti, errori }); await q.waitForTimeout(400);
ok('la finestra staccata dal sito resta la sola regia, senza la barra dell\'app', !(await q.evaluate(() => !!document.getElementById('app-barra') || document.body.classList.contains('app-sezioni'))));
ok('nessun errore di pagina', !errori.length, errori.slice(0, 3).join(' | '));

await b.close(); await chiudi?.();
console.log(rossi() ? `\n${rossi()} promesse non tengono. ✗` : "\nL'app a sezioni mantiene quel che promette. ✓");
process.exit(rossi() ? 1 : 0);
