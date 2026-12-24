// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LE PAROLE CHE SI MUOVONO, PROVATE COI GESTI (docs/PAROLE.md).
//
// Si apre il pannello, si fa quello che fa una persona e si guarda il risultato.
// L'orologio delle animazioni si ferma negli istanti che contano: niente attese
// a occhio.
//
//   · un interruttore acceso fa cadere カチッ, spento sta zitto;
//   · la parola si vede intera: nessuno la ritaglia o la nasconde mentre cade;
//   · la parola tocca il tasto e lo piega; alla fine non resta niente in giro,
//     e il tasto e' tornato com'era;
//   · il cursore del volume si scrive: piu' alto, piu' lunga la parola, e non
//     supera il pomello;
//   · piu' cose hai salvato, piu' e' grande; un salvataggio andato male tace;
//   · la barra del salvataggio va giu' col colpo, e poi sparisce davvero;
//   · «Spente» tace, «Lettere nostre» cambia scrittura, le parole tue valgono;
//   · nell'app, di serie, tutto fermo e zitto;
//   · con «riduci movimento» la parola sta ferma e il tasto pure;
//   · i lettori di schermo non la leggono, il mouse ci passa attraverso, la
//     pagina non scorre di lato.
//
// Uso: node scripts/verifica-parole.mjs [--foto <cartella>] [--rompi=N] [--selftest]
import './_dati-usa-e-getta.mjs';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { apriSito, apriBrowser } from './_sito.mjs';

const PUB = join(dirname(fileURLToPath(import.meta.url)), '../src/web/public');
const FOTO = process.argv.includes('--foto') ? process.argv[process.argv.indexOf('--foto') + 1] : '';

const ROTTURE = [
  ['anche spegnere fa rumore', 'parole.js', "t.type === 'checkbox' && t.checked", "t.type === 'checkbox'"],
  ['la parola resta appesa', 'parole.js', 'box.remove(); if (vive.get(el) === una)', 'if (vive.get(el) === una)'],
  ['il tasto non sente la botta', 'parole.js', 'if (!s.textContent.trim()) return;', 'return;'],
  ['il tasto resta storto', 'parole.js', '{ ...a(0.13), offset: 0.68 }, a(0)],\n      { duration: 420, delay,', "{ ...a(0.13), offset: 0.68 }, a(1)],\n      { duration: 420, delay, fill: 'forwards',"],
  ['la parola esce dallo schermo', 'parole.js', 'r.width / 2 - w / 2, 8, Math.max(8, innerWidth - w - 8))', 'r.width / 2 - w / 2, -999, 9999)'],
  ['la parola cade lontano dal tasto', 'parole.js', 'r.top - h * 0.86', 'r.top - h * 2.4'],
  ['il volume ha una parola di misura fissa', 'parole.js', 'lunga.repeat(quante)', 'lunga'],
  ['ogni salvataggio pesa uguale', 'app.js', 'Math.min(1, (f.quante || 1) / 8)', '.4'],
  ['la barra cade con altre modifiche da salvare', 'app.js', "    b.classList.remove('colpita'); b.removeAttribute('data-dg-no');\n", ''],
  ['festeggia un salvataggio andato male', 'app.js', 'if (salvato) _parolaSalvato(f);', '_parolaSalvato(f);'],
  ['la barra colpita non cade', 'anime.css', 'animation: sv-colpita', 'animation: sv-ferma'],
  ['«Spente» non spegne', 'parole.js', "scelte.parole === 'spente' ||", ''],
  ['le lettere nostre restano giapponesi', 'parole.js', "scelte.scritte === 'nostre' ? VOCI[m].nostra", "scelte.scritte === 'nostra' ? VOCI[m].nostra"],
  ['le parole tue si perdono', 'aspetto.js', 'if (d) out.dette[m] = d;', ''],
  ['parla anche nell\'app', 'parole.js', "(scelte.parole === 'serie' && inApp())", 'false'],
  ['non rispetta «riduci movimento»', 'parole.js', "calma.matches || document.body.classList.contains('leggero')", 'false'],
  ['il motore del disegno la ritaglia', 'parole.js', " box.setAttribute('data-dg-no', '');", ''],
  ['i lettori di schermo la leggono', 'parole.js', "box.setAttribute('aria-hidden', 'true');", ''],
  ['copre il tasto al mouse', 'anime.css', 'pointer-events: none; user-select: none; -webkit-user-select: none; white-space: pre;', 'user-select: none; white-space: pre;'],
  ['il carattere giapponese non arriva', 'anime.css', '/vendor/font/parole-kana.woff2', '/vendor/font/parole-manca.woff2'],
];

const br = await apriBrowser();
if (!br) { console.log('Playwright non c\'e\': salto.'); process.exit(0); }

async function giro(rottura, dice) {
  const guai = [], chiedi = (ok, t) => { if (!ok) guai.push(t); dice(!!ok, t); };
  let rotto = null;
  if (rottura) {
    const testo = readFileSync(join(PUB, rottura[1]), 'utf8');
    if (testo.split(rottura[2]).length !== 2) return ['ANCORA: la rottura non trova il suo testo'];
    rotto = { via: '/' + rottura[1], testo: testo.replace(rottura[2], () => rottura[3]) };
  }
  const sito = await apriSito({ rotte: (req, res, q) => {
    if (!rotto || q !== rotto.via) return false;
    res.writeHead(200, { 'content-type': (q.endsWith('.css') ? 'text/css' : 'text/javascript') + '; charset=utf-8', 'cache-control': 'no-store' }); res.end(rotto.testo); return true;
  } });
  const apri = async (vista, reducedMotion = 'no-preference') => {
    const pg = await (await br.newContext({ viewport: vista, reducedMotion })).newPage();
    pg.setDefaultTimeout(6000);
    pg.on('pageerror', (e) => guai.push('pageerror: ' + e.message));
    await pg.goto(sito.base + '/?demo=1&lang=it', { waitUntil: 'networkidle' });
    await pg.addStyleTag({ content: '.giro-velo,.giro-fumetto,.giro-carta,#cookie-banner,.striscia-notifiche{display:none!important}' });
    await pg.evaluate(() => {
      // un orologio solo: le animazioni delle parole nascono ferme e le muove la prova
      const vera = Element.prototype.animate;
      window.__a = [];
      Element.prototype.animate = function (k, o) { const a = vera.call(this, k, o); if (this.closest('.parola-viva') || o?.composite === 'add') { a.pause(); window.__a.push(a); } return a; };
      window.__presa = '';
      new MutationObserver((l) => { for (const m of l) if (m.target.closest?.('.parola-viva') && /\bdg-/.test(m.target.className)) window.__presa = m.target.className; }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
      window.__a_t = (t) => window.__a.forEach((a) => { a.currentTime = t; });
      window.__fine = async () => { window.__a.forEach((a) => a.finish()); window.__a = []; await new Promise((k) => setTimeout(k, 30)); };
    });
    return pg;
  };
  const stato = (pg, chi) => pg.evaluate((chi) => {
    const p = document.querySelector('.parola-viva'), e = document.querySelector(chi), r = e?.getBoundingClientRect(), q = p?.getBoundingClientRect();
    const m = e ? new DOMMatrix(getComputedStyle(e).transform) : null;
    return { testo: p?.textContent || '', quante: document.querySelectorAll('.parola-viva').length, corpo: p ? parseFloat(getComputedStyle(p).fontSize) : 0, muto: p?.getAttribute('aria-hidden'), passa: p ? getComputedStyle(p).pointerEvents : '',
      stacco: p && r ? Math.max(r.top - q.bottom, q.top - r.bottom) : null, mosso: m ? Math.abs(m.f) + Math.abs(m.b) * 100 : 0, largo: document.documentElement.scrollWidth - innerWidth };
  }, chi);
  const via = async (pg, scheda, chi) => {
    await pg.evaluate(async ([scheda, chi]) => {
      window.SB_APP.vai(scheda);
      for (let i = 0; i < 40 && !document.querySelector(chi)?.closest('.pannello-scheda.visibile'); i++) await new Promise((k) => setTimeout(k, 50));
      await new Promise((k) => setTimeout(k, 500));
      document.querySelector('#scheda-alert .ovl-liv[data-liv="alert"]')?.click();
      const e = document.querySelector(chi);
      for (let d = e.closest('details'); d; d = d.parentElement.closest('details')) d.open = true;
      for (let c = e.closest('.carta'); c; c = c.parentElement.closest('.carta')) c.classList.remove('chiusa');
      e.scrollIntoView({ block: 'center', behavior: 'instant' });
    }, [scheda, chi]);
    await pg.waitForTimeout(350);
  };
  const scegli = (pg, s) => pg.evaluate((s) => SB_PAROLE.imposta(SB_ASPETTO.pulisci(s)), s);
  const foto = async (pg, nome) => { if (FOTO && !rottura) { await pg.waitForTimeout(90); await pg.screenshot({ path: join(FOTO, nome + '.png') }); } };

  const pg = await apri({ width: 1280, height: 800 });
  await via(pg, 'alert', '#scheda-alert .al-attivo');
  const LEVA = '#scheda-alert .alert-blocco .levetta', leva = pg.locator(LEVA).first(), era = await pg.locator('#scheda-alert .al-attivo').first().isChecked();
  if (era) { await leva.click(); chiedi((await stato(pg, LEVA)).quante === 0, 'spegnere un interruttore non fa rumore'); }
  await leva.click(); await pg.evaluate(() => __a_t(200));
  let s = await stato(pg, LEVA);
  chiedi(s.testo === 'カチッ', `accendere fa カチッ (${s.testo || 'niente'})`);
  chiedi(s.stacco !== null && s.stacco < 6, `la parola tocca la levetta (stacco ${Math.round(s.stacco)} px)`);
  chiedi(s.mosso > 0.4, `la levetta sente la botta (${s.mosso.toFixed(2)})`);
  chiedi(s.muto === 'true' && s.passa === 'none', 'i lettori di schermo la saltano e il mouse ci passa attraverso');
  chiedi(s.largo <= 0, 'la pagina non scorre di lato');
  chiedi(await pg.evaluate(async () => { try { return (await document.fonts.load('20px Parole', 'ドン')).length === 1; } catch { return false; } }), 'il carattere giapponese arriva');
  await foto(pg, 'interruttore');
  // Intera davvero: i pixel che la parola accende, contro quelli che accende senza maschere e ritagli.
  const inchiostro = async () => {
    const q = await pg.evaluate(() => { const b = document.querySelector('.parola-viva').getBoundingClientRect(); return { x: Math.max(0, b.x - 12), y: Math.max(0, b.y - 14), width: b.width + 24, height: b.height + 28 }; });
    const una = (await pg.screenshot({ clip: q })).toString('base64');
    await pg.evaluate(() => { document.querySelector('.parola-viva').style.visibility = 'hidden'; }); const senza = (await pg.screenshot({ clip: q })).toString('base64');
    await pg.evaluate(() => { document.querySelector('.parola-viva').style.visibility = ''; });
    return pg.evaluate(async ([a, b]) => {
      const d = await Promise.all([a, b].map(async (x) => { const i = new Image(); i.src = 'data:image/png;base64,' + x; await i.decode(); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data; }));
      let n = 0; for (let i = 0; i < d[0].length; i += 4) if (Math.abs(d[0][i] - d[1][i]) + Math.abs(d[0][i + 1] - d[1][i + 1]) + Math.abs(d[0][i + 2] - d[1][i + 2]) > 60) n++; return n;
    }, [una, senza]);
  };
  await pg.waitForTimeout(250);
  const presa = await pg.evaluate(() => window.__presa);
  chiedi(!presa, `il motore del disegno non la tocca${presa ? ` (${presa})` : ''}`);
  const subito = await inchiostro();
  await pg.evaluate(() => { const p = document.querySelector('.parola-viva'); for (const a of p.getAnimations()) a.cancel(); p.className = 'parola-viva'; p.style.cssText += ';clip-path:none!important;mask:none!important;animation:none!important'; });
  const intera = await inchiostro();
  chiedi(intera > 60 && subito > intera * 0.97, `la parola si vede intera (${subito} di ${intera} punti)`);
  await pg.evaluate(() => __fine()); s = await stato(pg, LEVA);
  chiedi(s.quante === 0, 'finita la scena non resta niente in giro'); chiedi(s.mosso < 0.01, 'la levetta e\' tornata com\'era');

  await via(pg, 'alert', '#scheda-alert .al-vol');
  const v = pg.locator('#scheda-alert .al-vol').first(), r = await v.boundingBox(), lunghe = [];
  await pg.mouse.move(r.x + r.width * 0.25, r.y + r.height / 2); await pg.mouse.down();
  for (const k of [0.3, 0.85]) {
    await pg.mouse.move(r.x + r.width * k, r.y + r.height / 2, { steps: 4 });
    lunghe.push(await pg.evaluate(() => { const p = document.querySelector('.parola-lunga')?.getBoundingClientRect(), c = document.querySelector('#scheda-alert .al-vol'), b = c.getBoundingClientRect(); return p ? { w: p.width, oltre: p.right - (b.left + b.width * c.valueAsNumber / 100), t: document.querySelector('.parola-lunga').textContent } : null; }));
  }
  await foto(pg, 'volume');
  await pg.mouse.up(); await pg.evaluate(() => __fine());
  chiedi(lunghe[0] && lunghe[1] && lunghe[1].w > lunghe[0].w * 1.8, `il volume si scrive e si allunga (${lunghe.map((x) => x?.t).join(' → ')})`);
  chiedi(lunghe.every((x) => x && x.oltre < 24), `la parola non scappa oltre il pomello (${lunghe.map((x) => Math.round(x?.oltre)).join(', ')} px)`);
  chiedi((await stato(pg, LEVA)).quante === 0, 'mollato il cursore la parola se ne va');

  // Il salvataggio: la strada vera (_chiudiFilo) con una regione e un esito finti.
  const salva = (quante, ok) => pg.evaluate(async ([quante, ok]) => {
    const R = document.createElement('div'); document.body.append(R); _salvaBarra.classList.remove('esce', 'colpita'); _mostraBarraSalva(true);
    const f = { R, r: {}, ora: null, quante, scritte: [Promise.resolve(ok)], legato: true, chiuso: false, risolvi() {} };
    const p = _chiudiFilo(f, true); await p; __a_t(300);
    const box = document.querySelector('.parola-viva');
    const o = { testo: box?.textContent || '', corpo: box ? parseFloat(getComputedStyle(box).fontSize) : 0, colpita: _salvaBarra.classList.contains('colpita'), cade: getComputedStyle(_salvaBarra).animationName, cadeVera: [...document.styleSheets].some((x) => { try { return [...x.cssRules].some((q) => q.type === 7 && q.name === getComputedStyle(_salvaBarra).animationName); } catch { return false; } }) };
    R.remove(); return o;
  }, [quante, ok]);
  // restano altre modifiche: la botta si', ma la barra non se ne va
  const resta = await salva(2, true); await pg.evaluate(() => __fine());
  chiedi(resta.testo === 'ドン!' && !resta.colpita, 'se restano altre modifiche la barra prende la botta e resta');
  await pg.evaluate(() => azzeraBarraSalva()); await pg.waitForTimeout(420);
  const poco = await salva(1, true); await foto(pg, 'salvato'); await pg.evaluate(() => __fine());
  await pg.waitForTimeout(560);
  chiedi(poco.testo === 'ドン!', `salvare fa ドン! (${poco.testo || 'niente'})`);
  chiedi(poco.colpita && poco.cadeVera, `la barra va giu' col colpo (${poco.cade})`);
  chiedi(await pg.evaluate(() => !_salvaBarra.classList.contains('dentro') && !_salvaBarra.classList.contains('colpita')), 'e poi sparisce, pulita');
  const tanto = await salva(9, true); await pg.evaluate(() => __fine()); await pg.waitForTimeout(560);
  chiedi(tanto.corpo > poco.corpo * 1.4, `piu' cose salvi, piu' pesa (${Math.round(poco.corpo)} → ${Math.round(tanto.corpo)} px)`);
  const male = await salva(3, false); await pg.evaluate(() => __fine());
  chiedi(!male.testo, 'un salvataggio andato male tace');

  const con = (s) => pg.evaluate(async (s) => { SB_PAROLE.imposta(SB_ASPETTO.pulisci(s)); SB_PAROLE.di('salva', document.getElementById('contenuto'), .4); const t = document.querySelector('.parola-viva')?.textContent || ''; await __fine(); return t; }, s);
  chiedi(await con({ parole: 'spente' }) === '', '«Spente» tace');
  chiedi(await con({ scritte: 'nostre' }) === 'TUM!', '«Lettere nostre» cambia scrittura');
  chiedi(await con({ dette: { salva: 'GOAL!' } }) === 'GOAL!', 'le parole tue valgono');
  await pg.evaluate(() => document.body.classList.add('app-sobria'));
  chiedi(await con({}) === '' && await con({ parole: 'forte' }) === 'ドン!', 'nell\'app di serie tace, e chi la vuole la accende');
  await scegli(pg, {}); await pg.context().close();

  const calmo = await apri({ width: 390, height: 780 }, 'reduce');
  s = await calmo.evaluate(async () => {
    const b = document.getElementById('barra-top'); SB_PAROLE.di('avviso', b, .8); __a_t(200);
    const o = { lettere: [...document.querySelectorAll('.parola-viva > span')].map((x) => getComputedStyle(x).transform), barra: getComputedStyle(b).transform, largo: document.documentElement.scrollWidth - innerWidth }; await __fine(); return o;
  });
  chiedi(s.lettere.length > 0 && s.lettere.every((x) => x === 'none') && ['none', 'matrix(1, 0, 0, 1, 0, 0)'].includes(s.barra), 'con «riduci movimento» si legge ma non si muove niente');
  chiedi(s.largo <= 0, 'sul telefono la pagina non scorre di lato');
  const orli = await calmo.evaluate(async () => {
    const o = [];
    for (const lato of ['left', 'right']) {
      const t = Object.assign(document.createElement('button'), { type: 'button' });
      t.style.cssText = `position:fixed;top:300px;${lato}:0;width:16px;height:16px`; document.body.append(t);
      SB_PAROLE.di('avviso', t, 1); const r = [...document.querySelectorAll('.parola-viva > span')].map((x) => x.getBoundingClientRect());
      o.push(r.length && Math.min(...r.map((x) => x.left), ...r.map((x) => innerWidth - x.right))); await __fine(); t.remove();
    }
    return o;
  });
  chiedi(orli.every((x) => x > 0), `accanto al bordo la parola resta tutta nello schermo (${orli.map((x) => Math.round(x)).join(', ')} px)`);
  await calmo.context().close(); await sito.chiudi?.();
  return guai;
}

const solo = Number((process.argv.find((a) => a.startsWith('--rompi=')) || '').slice(8));
if (solo) { const guai = await giro(ROTTURE[solo - 1], () => {}); console.log(ROTTURE[solo - 1][0], '→', guai.slice(0, 2).join(' · ') || 'nessuno se ne accorge'); await br.close(); process.exit(guai.length && !guai[0].startsWith('ANCORA') ? 1 : 0); }
if (process.argv.includes('--selftest')) {
  const sfuggite = [];
  for (let i = 0; i < ROTTURE.length; i += 3) {
    await Promise.all(ROTTURE.slice(i, i + 3).map(async (r) => {
      const guai = await giro(r, () => {}).catch((e) => ['si ferma: ' + e.message.split('\n')[0]]), presa = guai.length && !guai[0].startsWith('ANCORA');
      console.log(`${presa ? '✓' : '✗'} ${r[0]}${guai[0] ? ` — ${guai[0]}` : ' — nessuno se ne accorge'}`); if (!presa) sfuggite.push(r[0]);
    }));
  }
  await br.close(); console.log(sfuggite.length ? `\n${sfuggite.length} difetti sfuggiti.` : `\nTutti e ${ROTTURE.length} i difetti visti.`); process.exit(sfuggite.length ? 1 : 0);
}
const guai = await giro(null, (ok, t) => console.log(`${ok ? '  ✓' : '  ✗'} ${t}`));
await br.close(); console.log(guai.length ? `\n${guai.length} cose non tornano.` : '\nLe parole fanno il loro lavoro.'); process.exit(guai.length ? 1 : 0);
