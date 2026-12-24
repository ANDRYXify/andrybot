// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// QUELLO CHE E' FERMO SI VEDE (docs/NOTIFICHE.md, «Quello che è fermo»). Una
// difesa accesa che non puo' lavorare non si deve andare a cercare. Nel pannello
// vero, da telefono e da computer:
//  · la striscia sta in cima a OGNI scheda, sopra il titolo, subito, e si legge;
//  · il tasto rimedia: porta dove si concede, non a una spiegazione;
//  · la campanella lo conta, con lo stesso tasto;
//  · «va bene cosi'» lo toglie da tutti e due, e il server lo sa;
//  · quando la cosa si sistema, sparisce da se'.
//
//   node scripts/verifica-fermi.mjs [--foto=cartella] [--selftest | --rompi=N]
import './_dati-usa-e-getta.mjs';
import { apriBrowser, apriSito, chromiumQui } from './_sito.mjs';
import { autoprova } from './_studio.mjs';

const DIFETTI = [
  ['/style.css', '.fermi { display: grid;', '.contenuto { display: flex; flex-direction: column; } .fermi { order: 5; display: grid;', 'finisce sotto il titolo', /in ogni scheda/, 2],
  ['/app.js', '  schedaAttiva = id;\n  disegnaFermi();\n', "  schedaAttiva = id;\n  if (id !== 'stato') document.getElementById('fermi').hidden = true;\n", 'si vede solo nella prima scheda', /in ogni scheda/, 1],
  ['/style.css', '.fermi .fermo { padding: .85rem 1rem;', '.fermi .fermo { opacity: .25; font-size: 9px; padding: .85rem 1rem;', 'è scritta in piccolo e sbiadita', /si legge/, 2],
  ['/app.js', "via: '/auth/kick?mod=1', lascia:", "via: '/auth/kick', lascia:", 'il tasto non chiede la moderazione', /chiede la moderazione/, 1],
  ['/app.js', "  if (a.tipo === 'fermo') return FERMI_DICE(a.id) ?", "  if (a.tipo === 'fermo') return false ?", 'la campanella non lo dice', /nella campanella c'e'/, 1],
  ['/app.js', "    await api('/api/streamer/avvisi', { method: 'POST', body: { id, come: 'mai' } });\n", '', 'il server non sa che va bene così', /il server lo sa/, 1],
  ['/app.js', '  disegnaCampana(); disegnaFermi();\n  clearTimeout', '  disegnaCampana();\n  clearTimeout', 'sistemata la cosa, resta lì', /sparisce/, 3],
  ['/app.js', "&& !(stato.kick?.collegato && !stato.kick.moderazione) ?", '?', 'lo Scudo dice di avere tutti i permessi', /lo Scudo non dice/, 1],
];
const rotti = autoprova(DIFETTI);
if (!await chromiumQui()) { console.log('Chromium o Playwright non ci sono su questa macchina: collaudo saltato.'); process.exit(0); }
const foto = process.argv.find((a) => a.startsWith('--foto='))?.slice(7);
let rossi = 0;
const dice = (si, cosa, perche = '') => { if (!si) rossi++; console.log(`  ${si ? '✓' : '✗'} ${cosa}${si || !perche ? '' : ` — ${perche}`}`); };
const b = await apriBrowser(), { base, chiudi } = await apriSito();
const guarda = (p) => p.evaluate(() => {
  const c = document.querySelector('#fermi:not([hidden]) .fermo'); if (!c) return null;
  const r = c.getBoundingClientRect(), t = c.querySelector('p'), s = getComputedStyle(t);
  let velo = 1; for (let e = t; e; e = e.parentElement) velo *= Number(getComputedStyle(e).opacity);
  const tit = document.getElementById('pagina-testata').getBoundingClientRect(), di = document.elementFromPoint(r.left + r.width / 2, r.top + 14);
  return { coperta: !c.contains(di) || /(^| )dg-/.test(c.className + ' ' + c.parentElement.className), titolo: tit.top + scrollY, su: r.top + scrollY, alto: r.height, sx: r.left, dx: r.right, w: innerWidth, h: innerHeight, corpo: parseFloat(s.fontSize), velo };
});
for (const [nome, w, h, tel, tema] of [['computer', 1360, 820, false, 'light'], ['telefono', 390, 800, true, 'dark']]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: tel, hasTouch: tel, serviceWorkers: 'block', colorScheme: tema, reducedMotion: 'reduce' }), p = await ctx.newPage(), errori = [];
  p.on('pageerror', (e) => errori.push(e.message));
  if (rotti.size) await ctx.route((u) => rotti.has(u.pathname), async (r) => r.fulfill({ response: await r.fetch(), body: rotti.get(new URL(r.request().url()).pathname) }));
  await p.addInitScript(() => localStorage.setItem('sb-giro', JSON.stringify({ viste: {}, mai: true })));
  await p.goto(`${base}/?demo=1&lang=it`, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => typeof CAMPANA !== 'undefined' && CAMPANA.d && document.getElementById('campana'), null, { timeout: 20_000 });
  // una difesa accesa su Kick, senza il permesso: come lo dice il server
  await p.evaluate(async () => {
    document.getElementById('cookie-banner')?.remove();
    window.detto = []; window.fermo = true; const vera = api;
    api = async (via, o) => {
      if (o?.method === 'POST') detto.push([via, o.body]);
      const r = await vera(via, o);
      if (via.startsWith('/api/notifiche?')) return { ...r, attese: [...(fermo ? [{ tipo: 'fermo', quante: 1, id: 'difesa-kick', lascia: true }] : []), ...r.attese.filter((a) => a.tipo !== 'fermo')] };
      return r;
    };
    stato.kick = { collegato: true, moderazione: false };
    window.prima = notificheInOrdine().accese;
    await caricaNotifiche();
  });
  const male = [], piccole = [];
  for (const id of ['stato', 'regole', 'scudo', 'alert', 'personalita']) {
    await p.evaluate((x) => { vaiAScheda(x); }, id);
    await p.evaluate(() => { scrollTo(0, 0); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); });
    const m = await guarda(p);
    if (!m || m.su + m.alto > m.titolo || m.coperta || m.su + m.alto > m.h || m.sx < 0 || m.dx > m.w + 1) male.push(`${id} ${JSON.stringify(m)}`);
    if (m && (m.corpo < 14 || m.velo < 0.95)) piccole.push(`${id}: ${m.corpo}px, velo ${m.velo}`);
    if (foto && (id === 'stato' || id === 'regole')) await p.screenshot({ path: `${foto}/fermi-${nome}-${id}.png` });
  }
  dice(!male.length, `${nome}: in ogni scheda sta in cima, sopra il titolo, subito`, male.join('; '));
  dice(!piccole.length, `${nome}: e si legge`, piccole.join('; '));
  dice(await p.evaluate(() => document.querySelector('#fermi .fermo-fai a')?.getAttribute('href') === '/auth/kick?mod=1'), `${nome}: il tasto chiede la moderazione a Kick`);
  dice(await p.evaluate(() => { const c = document.createElement('div'); c.innerHTML = scudoPermessi({ attivo: true, moderazioneOk: true, senzaPermesso: [] }); return !/tutti i permessi/.test(c.textContent); }), `${nome}: lo Scudo non dice di avere tutto`);
  dice(await p.evaluate(() => notificheInOrdine().accese === prima + 1), `${nome}: la campanella lo conta`);
  await p.evaluate(() => apriNotifiche());
  dice(!!await p.$('#finestra-notifiche [data-fermo="difesa-kick"] a[href="/auth/kick?mod=1"]'), `${nome}: e nella campanella c'e' lo stesso tasto`);
  if (foto) await p.screenshot({ path: `${foto}/fermi-${nome}-campanella.png` });
  await p.evaluate(() => document.getElementById('finestra-notifiche')?.close());
  await p.evaluate(async () => { fermo = false; await caricaNotifiche(); });
  dice(!await p.$('#fermi:not([hidden])'), `${nome}: dato il permesso, sparisce da se'`);
  await p.evaluate(async () => { fermo = true; await caricaNotifiche(); disegnaFermi(); });
  await p.click('#fermi [data-fermo-lascia]');
  await p.waitForTimeout(300);
  dice(!await p.$('#fermi:not([hidden])') && await p.evaluate(() => !notificheInOrdine().attese.some((a) => a.tipo === 'fermo')), `${nome}: «va bene cosi'» lo toglie da tutti e due i posti`);
  dice(await p.evaluate(() => detto.some(([via, c]) => via === '/api/streamer/avvisi' && c.id === 'difesa-kick' && c.come === 'mai')), `${nome}: e il server lo sa`);
  dice(!errori.length, `${nome}: nessun errore`, errori[0]);
  await ctx.close();
}
await b.close(); await chiudi();
console.log(rossi ? `\n${rossi} promesse non tengono. ✗` : '\nQuello che e\' fermo si vede da ogni scheda, col tasto per rimediare. ✓');
process.exit(rossi ? 1 : 0);
