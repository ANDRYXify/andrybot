// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Collaudo del MENU — gira in un browser vero.
//
// Il menu e' uno solo, l'elenco del cassetto, e si mostra in tre modi a seconda
// dello spazio: la barra in basso sul telefono, l'hamburger fino a 1023 px, il
// menu fermo di lato da 1024 px. Il ragionamento sta in docs/MOBILE.md («Il
// menu: uno solo, due modi di mostrarlo»).
//
// Qui, per ogni larghezza, lingua e ruolo, si pretende che:
//  · il menu si raggiunga in UN modo solo: mai nessuno, mai due insieme;
//  · nella barra in alto il logo e gli strumenti non si tocchino;
//  · il menu di lato non copra il contenuto, niente esca dai suoi bordi, e
//    l'ultima voce si raggiunga scorrendo, anche coi gruppi tutti aperti;
//  · la voce accesa stia in un gruppo aperto, e una novita' in un gruppo
//    chiuso si veda sulla sua didascalia;
//  · una voce sola sia accesa (`aria-current`), ed e' quella della scheda;
//  · dove c'e' il cassetto, niente ne esca e si chiuda cliccando fuori;
//  · allargando la finestra col cassetto aperto, il cassetto si chiuda da solo.
//
// Uso: node scripts/verifica-barra.mjs   (esce 1 se qualcosa non torna)

import './_dati-usa-e-getta.mjs';
import { apriSito, chromiumQui } from './_sito.mjs';

const CHROMIUM = chromiumQui();
const PLAYWRIGHT = process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright/index.mjs';

let chromium;
if (!CHROMIUM) { console.log('Chromium non c\'e\' su questa macchina: collaudo saltato.'); process.exit(0); }
try { ({ chromium } = await import(PLAYWRIGHT)); }
catch {
  console.log('Playwright non c\'e\' su questa macchina: collaudo saltato.');
  console.log('(serve un browser vero; su un altro computer: PLAYWRIGHT=... CHROMIUM=... node scripts/verifica-barra.mjs)');
  process.exit(0);
}

const { porta: PORTA, chiudi: chiudiSito } = await apriSito();

const MISURA = `(() => {
  const vede = (el) => !!el && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().width > 0;
  const box = (el) => el && el.getBoundingClientRect();
  const tocca = (a, c) => a && c && a.left < c.right - 0.5 && c.left < a.right - 0.5 && a.top < c.bottom - 0.5 && c.top < a.bottom - 0.5;
  const drawer = document.querySelector('.drawer');
  // Il cassetto chiuso non sta piu' spostato fuori dallo schermo: sta al suo
  // posto, nascosto (docs/DISEGNO.md, «Il cassetto del telefono»). Di lato e'
  // quello che si vede senza che nessuno l'abbia aperto; la prima misura lo
  // riconosceva da «transform: none», che adesso vale anche per quello chiuso.
  const lato = vede(drawer) && getComputedStyle(drawer).visibility !== 'hidden' && !document.body.classList.contains('menu-aperto');
  const modi = { giu: vede(document.querySelector('.barra-giu')), hamburger: vede(document.querySelector('.apri-menu')), lato };
  const coll = [];
  const strumenti = document.querySelector('.top-strumenti');
  if (vede(strumenti) && tocca(box(document.querySelector('.marchio')), box(strumenti))) coll.push('logo/strumenti');
  if (vede(strumenti) && strumenti.getBoundingClientRect().right > innerWidth + 0.5) coll.push('strumenti fuori dallo schermo');
  const accese = [...document.querySelectorAll('#nav-drawer [aria-current="page"]')].map((b) => b.dataset.scheda);
  // Coi gruppi che si chiudono: la voce accesa sta sempre in un gruppo aperto,
  // e una novita' dentro un gruppo chiuso si vede sulla sua didascalia.
  const accesaNascosta = [...document.querySelectorAll('#nav-drawer [aria-current="page"]')].some((b) => !!b.closest('[hidden]'));
  const novitaNascoste = [...document.querySelectorAll('#nav-drawer .drawer-grp.chiuso')]
    .filter((g) => g.querySelector('.drawer-grp-voci .voce-nuovo') && !vede(g.querySelector('.drawer-grp-tit .grp-nuovo'))).length;
  const perLato = {};
  if (lato) {
    // I gruppi si chiudono: la misura si prende nel caso peggiore, tutti
    // aperti, col menu lungo quanto puo' essere. Si aprono col clic vero sulle
    // didascalie e si richiudono dopo, come li aveva lasciati chi guarda.
    const chiusi = [...drawer.querySelectorAll('.drawer-grp.chiuso > .drawer-grp-tit')];
    chiusi.forEach((t) => t.click());
    const d = box(drawer);
    const main = box(document.querySelector('.area-principale'));
    perLato.copre = main.left < d.right - 0.5;
    perLato.sbordano = [...drawer.querySelectorAll('*')].filter((el) => {
      const st = getComputedStyle(el);
      if (st.display === 'none' || st.visibility === 'hidden') return false;
      const b = el.getBoundingClientRect();
      return b.width && b.height && (b.left < d.left - 0.5 || b.right > d.right + 0.5);
    }).map((el) => String(el.className || el.tagName)).slice(0, 3);
    drawer.scrollTop = drawer.scrollHeight;
    const voci = drawer.querySelectorAll('#nav-drawer .drawer-voce');
    const ultima = voci[voci.length - 1];
    const u = box(ultima);
    // scrollTop sposta anche un elemento che la persona non puo' scorrere
    // (overflow: hidden): se il menu e' piu' lungo dello spazio, deve scorrere.
    const scorre = drawer.scrollHeight <= drawer.clientHeight + 1 || ['auto', 'scroll'].includes(getComputedStyle(drawer).overflowY);
    perLato.ultimaSiVede = scorre && !!ultima && u.bottom <= d.bottom + 0.5 && u.top >= d.top - 0.5;
    drawer.scrollTop = 0;
    chiusi.forEach((t) => t.click());
  }
  return { modi, coll, accese, accesaNascosta, novitaNascoste, scheda: typeof schedaAttiva === 'string' ? schedaAttiva : '', ...perLato };
})()`;

const LARGHEZZE = [390, 720, 721, 768, 900, 1023, 1024, 1180, 1280, 1366, 1440, 1600, 1920, 2560];
const b = await chromium.launch({ executablePath: CHROMIUM,
  args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox', '--disable-dev-shm-usage'] });

const esiti = [];
const cassetti = [];
const allargati = [];
for (const admin of [false, true]) {
  for (const lang of ['it', 'en', 'es']) {
    const p = await b.newPage({ viewport: { width: 1366, height: 800 } });
    // I giri guidati si aprono da soli in ogni scheda nuova, a un tempo loro:
    // senza questa scelta («non mostrarli piu'») coprirebbero un tasto a caso
    // quando la pagina arriva in fretta. Qui non si prova il giro.
    await p.addInitScript(() => { try { localStorage.setItem('sb-giro', JSON.stringify({ viste: {}, mai: true })); } catch {} });
    await p.goto(`http://127.0.0.1:${PORTA}/?demo=1&menu=elenco&lang=${lang}`, { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => document.querySelector('#nav-drawer .drawer-voce'), null, { timeout: 15000 }).catch(() => {});
    if (admin) await p.evaluate(() => { stato = { ...stato, isAdmin: true }; render(); });
    // Una scheda di una famiglia: la voce accesa dev'essere quella della famiglia.
    await p.evaluate(() => { if (typeof vaiAScheda === 'function') vaiAScheda('conoscenza'); });
    for (const w of LARGHEZZE) {
      await p.setViewportSize({ width: w, height: 800 });
      await p.waitForTimeout(260);
      const r = await p.evaluate(MISURA);
      const quanti = Object.values(r.modi).filter(Boolean).length;
      const accesaGiusta = r.accese.length === 1
        && await p.evaluate(([v, s]) => voceAttiva(v, s), [r.accese[0], r.scheda]);
      const guai = [];
      if (quanti !== 1) {
        guai.push(quanti
          ? `il menu si raggiunge in ${quanti} modi insieme (${Object.keys(r.modi).filter((k) => r.modi[k]).join(', ')})`
          : 'nessun modo di raggiungere il menu');
      }
      guai.push(...r.coll);
      if (!accesaGiusta) guai.push(`voci accese: ${r.accese.join(', ') || 'nessuna'} (la scheda e' ${r.scheda})`);
      if (r.accesaNascosta) guai.push('la voce accesa sta in un gruppo chiuso');
      if (r.novitaNascoste) guai.push(r.novitaNascoste === 1 ? 'un gruppo chiuso nasconde una novita\'' : `${r.novitaNascoste} gruppi chiusi nascondono una novita'`);
      if (r.modi.lato) {
        if (r.copre) guai.push('il menu di lato copre il contenuto');
        if (r.sbordano?.length) guai.push('esce dal menu di lato: ' + r.sbordano.join(', '));
        if (!r.ultimaSiVede) guai.push('l\'ultima voce del menu non si raggiunge');
      }
      if (r.modi.lato !== (w >= 1024)) guai.push(r.modi.lato ? 'menu di lato dove non ci sta' : 'niente menu di lato dove ci sta');
      esiti.push({ admin, lang, w, guai });

      if (r.modi.hamburger || r.modi.giu) {
        await p.evaluate(() => { document.body.classList.add('menu-aperto'); });
        // La misura si prende a cassetto FERMO, e fermo vuol dire che dentro
        // non si muove piu' niente: non solo il cassetto, che ha un rimbalzo,
        // ma anche le voci, che entrano scivolando di 12px una dopo l'altra.
        // Aspettare solo il cassetto misurava le voci a meta' strada quando la
        // macchina era carica, e le dava «fuori dal cassetto».
        await p.evaluate(() => Promise.all(document.querySelector('.drawer').getAnimations({ subtree: true }).map((a) => a.finished.catch(() => {}))));
        const sbordano = await p.evaluate(() => {
          const d = document.querySelector('.drawer');
          const r = d.getBoundingClientRect();
          const male = [];
          for (const el of d.querySelectorAll('*')) {
            const st = getComputedStyle(el);
            if (st.display === 'none' || st.visibility === 'hidden') continue;
            const x = el.getBoundingClientRect();
            if (!x.width || !x.height) continue;
            if (x.left < r.left - 0.5 || x.right > r.right + 0.5) male.push(String(el.className || el.tagName));
          }
          return [...new Set(male)].slice(0, 3);
        });
        await p.mouse.click(12, 400);              // fuori dal cassetto, che sta a destra
        await p.waitForTimeout(360);
        const siChiude = await p.evaluate(() => !document.body.classList.contains('menu-aperto'));
        if (!siChiude) await p.evaluate(() => document.body.classList.remove('menu-aperto'));
        cassetti.push({ admin, lang, w, siChiude, sbordano });
      }
    }
    // Allargando col cassetto aperto, di lato il cassetto non puo' restare «aperto».
    await p.setViewportSize({ width: 800, height: 800 });
    await p.waitForTimeout(200);
    await p.click('.apri-menu').catch(() => {});
    await p.waitForTimeout(200);
    const aperto = await p.evaluate(() => document.body.classList.contains('menu-aperto'));
    await p.setViewportSize({ width: 1366, height: 800 });
    await p.waitForTimeout(300);
    const resta = await p.evaluate(() => document.body.classList.contains('menu-aperto'));
    allargati.push({ admin, lang, ok: aperto && !resta, aperto, resta });
    await p.close();
  }
}
await b.close();
chiudiSito();

const rossi = esiti.filter((e) => e.guai.length);
for (const e of rossi) console.log(`  ✗ ${e.lang} ${String(e.w).padStart(5)}px${e.admin ? ' (admin)' : ''} — ${e.guai.join(' · ')}`);
console.log(`  ${rossi.length ? '✗' : '✓'} ${esiti.length} combinazioni di larghezza, lingua e ruolo: un menu solo, niente che si tocca, la voce giusta accesa`);

const cassettiRossi = cassetti.filter((e) => !e.siChiude || e.sbordano.length);
for (const e of cassettiRossi) {
  console.log(`  ✗ ${e.lang} ${String(e.w).padStart(5)}px${e.admin ? ' (admin)' : ''} — ${!e.siChiude ? 'il cassetto non si chiude cliccando fuori' : 'esce dal cassetto: ' + e.sbordano.join(', ')}`);
}
console.log(`  ${cassettiRossi.length ? '✗' : '✓'} ${cassetti.length} volte il cassetto non taglia niente e si chiude cliccando fuori`);

const allargatiRossi = allargati.filter((e) => !e.ok);
for (const e of allargatiRossi) {
  console.log(`  ✗ ${e.lang}${e.admin ? ' (admin)' : ''} — ${!e.aperto ? 'l\'hamburger non apre il cassetto' : 'allargando, il cassetto resta aperto'}`);
}
console.log(`  ${allargatiRossi.length ? '✗' : '✓'} ${allargati.length} volte, allargando la finestra, il cassetto aperto si chiude da solo`);

const tot = rossi.length + cassettiRossi.length + allargatiRossi.length;
console.log(tot ? `\n${tot} cose non tornano.` : '\nIl menu si raggiunge sempre in un modo solo, non copre niente e si chiude quando deve. ✓');
process.exit(tot ? 1 : 0);
