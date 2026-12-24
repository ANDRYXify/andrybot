// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// I PANNELLI DI CHI STA IN ONDA (docs/DIRETTA.md). In un browser vero: i
// pannelli stanno insieme a schede e si compongono trascinandoli, l'attivita'
// arriva da sola, i tasti di CONSOLify comandano le scene dello Studio, e ogni
// cosa si nasconde o si salva come la vuole chi trasmette.
//
// Uso: node scripts/verifica-studio-pannelli.mjs             (esce 1 se una promessa non tiene)
//      node scripts/verifica-studio-pannelli.mjs --selftest  (rimette i difetti e li vuole tutti rossi)
import './_dati-usa-e-getta.mjs';
import { apriSito, apriBrowser } from './_sito.mjs';
import { apriStudio, autoprova, promesse, CON_DISPOSITIVI } from './_studio.mjs';

const O = '/js/studio-obs.js', M = '/js/studio-pannelli.js', APP = '/app.js';
const DIFETTI = [
  [O, "cambia(meta.con ? unisci(stato, d, meta.con) : sposta(", "cambia(sposta(", 'lasciato sull’intestazione non si unisce', /si uniscono/],
  [O, "    nuovi.add(d); doc", "    doc", 'il segno di novità sparisce al primo ridisegno', /si segna finché/, 2],
  [O, "tieni([...altre, { nome, vista: { ...stato, fuori: {} } }]);", "tieni([{ nome, vista: { ...stato, fuori: {} } }]);", 'salvarne una cancella le altre', /salvi due disposizioni/],
  [M, "scelte().pannelli = v.includes(id) ? v.filter((y) => y !== id) : [...v, id]; salva();", "scelte().pannelli = v.includes(id) ? v.filter((y) => y !== id) : [...v, id];", 'quello che nascondi non si salva', /nascosta resta/],
  [M, "if (t.conferma && !(await conferma(tasti.nome(t)))) return;", '', 'un tasto che chiede conferma parte da solo', /chiede prima/, 2],
  [M, "body: { id: d.panRimanda } });", "body: {} });", 'rimanda senza dire quale', /si rimanda/, 2],
  [M, "p.ultimo - v.ts < 2 * MINUTO", 'false', 'trenta follow sono trenta righe', /raffica/, 2],
  [M, "for (const k of ['attivita', 'numeri']) if", "for (const k of []) if", 'i minuti restano fermi', /minuti passano/, 2],
  [APP, "studioVaiInOnda(s.id); return { ok: true, mostra: s.nome };", 'return { ok: true, mostra: s.nome };', 'il tasto dice fatto ma la scena non cambia', /cambia scena/, 2],
  [APP, "else if (d.tipo === 'attivita') STUDIO.pannelli?.cenno();", '', 'l’attività non arriva da sola', /arriva da sola/, 3],
];
const rotti = autoprova(DIFETTI);
const b = await apriBrowser(CON_DISPOSITIVI);
if (!b) { console.log('Chromium o Playwright non ci sono su questa macchina: collaudo saltato.'); process.exit(0); }
const { base, chiudi } = await apriSito(), { ok, rossi } = promesse(), errori = [];

// Le risposte del bot le decide la prova; `window.__mandati` dice cosa e' partito.
const prepara = (p) => p.evaluate(async () => {
  const vera = api, ora = Date.now(), f = (n, s) => ({ id: 'e' + n, ts: ora - s * 1000, cosa: 'follow', chi: 'bot' + n, quanto: 0 });
  window.__mandati = []; window.__voci = [{ id: 'e90', ts: ora - 5000, cosa: 'raid', chi: 'Nott', quanto: 23 }, ...Array.from({ length: 30 }, (_, i) => f(i, 60 + i))];
  api = (via, o) => {
    if (o?.method === 'POST' && /attivita|regia\/|alert\/prova/.test(via)) { window.__mandati.push([via, o.body]); return Promise.resolve({ ok: true }); }
    if (via === '/api/streamer/attivita') return Promise.resolve({ voci: structuredClone(window.__voci) });
    if (via === '/api/streamer/console') return Promise.resolve({ base: location.origin + '/api/console/prova', chiave: 'x', azioni: [], limiti: {} });
    if (via === '/api/streamer/console/plancia') return Promise.resolve({ plancia: { pagine: [{ nome: 'Principale', tasti: [
      { id: 't1', nome: 'Pausa', passi: [{ tipo: 'scena', scena: 'seconda' }] }, { id: 't2', nome: 'Torno', conferma: true, passi: [{ tipo: 'scena', scena: 'Scena 1' }] }] }, { nome: 'Suoni', tasti: [] }] } });
    return vera(via, o);
  };
  if (STUDIO.doc.scene.length < 2) studioNuovaScena('Seconda');
  STUDIO.pannelli.rileggi(); await new Promise((r) => setTimeout(r, 250));
});
const vista = (p) => p.evaluate(() => structuredClone(STUDIO.regia.vista()));
const gruppo = (p, d) => p.evaluate((x) => [...(document.querySelector(`[data-obs-scheda="${x}"]`)?.parentElement.children || [])].map((e) => e.dataset.obsScheda + (e.getAttribute('aria-selected') === 'true' ? '*' : '')).join(' '), d);
const visibile = (p, d) => p.evaluate((x) => !!document.querySelector(`[data-pan="${x}"]`)?.checkVisibility(), d);
const menu = async (p, da, voce) => { await p.click(da); await p.click(`.obs-menu button:has-text("${voce}")`); await p.waitForTimeout(150); };
const apri = async () => { const p = await apriStudio(await b.newContext({ serviceWorkers: 'block' }), base, { width: 1440, height: 860, rotti, errori }); await prepara(p); return p; };

const giri = [
  async () => {
    const p = await apri();
    ok('di serie la chat ha dietro attività e numeri, e si passa con un tocco o con le frecce', await (async () => {
      const prima = await gruppo(p, 'attivita');
      await p.click('[data-obs-scheda="attivita"]'); const tocco = await visibile(p, 'attivita');
      await p.keyboard.press('ArrowRight'); const freccia = await visibile(p, 'numeri') && !(await visibile(p, 'attivita')) && await p.evaluate(() => document.activeElement?.dataset.obsScheda === 'numeri');
      return prima === 'chat* attivita numeri' && tocco && freccia;
    })(), await gruppo(p, 'attivita'));
    const tira = async (da, a) => {
      const [x, y] = await p.evaluate(([da, a]) => [da, a].map((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x + Math.min(30, r.width / 2), r.y + 12]; }), [da, a]);
      await p.mouse.move(...x); await p.mouse.down(); await p.mouse.move(x[0] + 20, x[1] + 6, { steps: 3 }); await p.mouse.move(...y, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(150);
    };
    await tira('[data-obs-scheda="numeri"]', '.obs-dock[data-dock="fonti"] .obs-testa');
    const unito = await gruppo(p, 'numeri');
    ok('trascinati sull’intestazione di un altro, si uniscono', unito === 'fonti numeri*', unito);
    await menu(p, '[data-obs-dock="numeri"]', 'Mettilo da solo');
    const sola = await vista(p);
    ok('e dal menù si torna ognuno per sé', sola.giu.includes('numeri') && !sola.sotto.fonti, JSON.stringify([sola.giu, sola.sotto]));
    const salva = async (nome) => { await menu(p, '[data-obs="pannelli"]', 'Le tue disposizioni'); await p.click('.obs-menu button:has-text("Salva questa")'); await p.fill('.mdl-chiedi input', nome); await p.keyboard.press('Enter'); await p.waitForTimeout(250); };
    await salva('Gioco'); await p.evaluate(() => STUDIO.regia.commuta('mixer')); await salva('Chiacchiere');
    await p.evaluate(() => STUDIO.regia.diSerie());
    await menu(p, '[data-obs="pannelli"]', 'Le tue disposizioni');
    const mie = await p.evaluate(() => [...document.querySelectorAll('.obs-menu button')].map((x) => x.textContent.trim()));
    await p.click('.obs-menu button:has-text("Gioco")').catch(() => {}); await p.waitForTimeout(200);
    const tornata = await vista(p);
    ok('salvi due disposizioni e le ritrovi tutte e due', mie.includes('Gioco') && mie.includes('Chiacchiere') && tornata.giu.includes('numeri') && tornata.giu.includes('mixer'), JSON.stringify([mie, tornata.giu]));
    await p.evaluate(() => { STUDIO.regia.diSerie(); clearTimeout(STUDIO.salvo.timer); STUDIO.salvo.timer = 0; });
    await p.click('[data-obs-scheda="attivita"]');
    const salvati = await p.evaluate(() => { const c = STUDIO.pannelli.voci('attivita').find((x) => /raid/i.test(x.testo)); c.fai(); return { via: STUDIO.doc.scelte.pannelli, sporco: !!STUDIO.salvo.timer, testo: document.querySelector('[data-pan="attivita"]').textContent }; });
    ok('una cosa nascosta resta nascosta, e si salva', salvati.via.includes('at:raid') && !/Nott/.test(salvati.testo) && salvati.sporco, JSON.stringify(salvati));
    await p.close();
  },
  async () => {
    const p = await apri();
    await p.click('[data-obs-scheda="attivita"]'); await p.waitForTimeout(300);
    const righe = await p.evaluate(() => [...document.querySelectorAll('.pan-v .pan-che')].map((x) => x.textContent.trim()));
    ok('una raffica di trenta follow è una riga, col raid ancora in cima', righe.length === 2 && /Nott.*23/.test(righe[0]) && /altri 29/.test(righe[1]), JSON.stringify(righe.slice(0, 4)));
    await p.click('[data-pan-rimanda="e90"]'); await p.waitForTimeout(150);
    ok('un avviso si rimanda con un tocco, e si sa quale', JSON.stringify(await p.evaluate(() => window.__mandati)) === JSON.stringify([['/api/streamer/attivita/rimanda', { id: 'e90' }]]), JSON.stringify(await p.evaluate(() => window.__mandati)));
    const t = await p.evaluate(async () => { document.activeElement?.blur(); const q = () => document.querySelector('.pan-v time').textContent, prima = q(), vero = Date.now; Date.now = () => vero() + 7 * 60000; STUDIO.pannelli.tic(); const dopo = q(); Date.now = vero; return [prima, dopo]; });
    ok('i minuti passano senza ricaricare', t[0] === 'ora' && t[1] === '7 min', t.join(' → '));
    await p.click('[data-obs-scheda="chat"]');
    await p.evaluate(async () => { window.__voci.unshift({ id: 'e91', ts: Date.now(), cosa: 'sub', chi: 'Marco', quanto: 1 }); STUDIO.pannelli.cenno(); await new Promise((r) => setTimeout(r, 1000)); STUDIO.regia.commuta('obiettivi'); });
    const segno = () => p.evaluate(() => document.querySelector('[data-obs-scheda="attivita"]').classList.contains('nuovo'));
    const acceso = await segno(); await p.click('[data-obs-scheda="attivita"]');
    ok('qualcosa di nuovo in una scheda dietro si segna finché non la guardi', acceso && !(await segno()), String(acceso));
    await p.click('[data-obs-scheda="tasti"]'); await p.waitForSelector('.pan-tasto');
    await p.click('.pan-tasto >> nth=0'); await p.waitForTimeout(700);
    const onda = () => p.evaluate(() => STUDIO.doc.scene.find((s) => s.id === STUDIO.doc.inOnda).nome);
    const prima = await onda();
    ok('un tasto di CONSOLify cambia scena nello Studio', prima === 'Seconda', prima);
    await p.evaluate(() => studioVaiInOnda(STUDIO.doc.scene.find((s) => s.nome === 'Seconda').id)); await p.waitForTimeout(600);
    await p.click('.pan-tasto >> nth=1'); await p.waitForTimeout(700);
    const chiesto = await p.evaluate(() => !!document.querySelector('.mdl-chiedi')), ferma = await onda();
    if (chiesto) { await p.click('.mdl-chiedi [data-mdl="si"], .mdl-chiedi .btn:has-text("Fallo partire")'); await p.waitForTimeout(700); }
    ok('un tasto che chiede prima, chiede prima', chiesto && ferma === 'Seconda' && await onda() === 'Scena 1', JSON.stringify([chiesto, ferma, await onda()]));
    await p.close();
  },
  async () => {
    const p = await apri();
    const arriva = await p.evaluate(async () => {
      let suMessaggio; const vero = window.SB_FLUSSO.apri; window.SB_FLUSSO.apri = (u, o) => { suMessaggio = o.suMessaggio; return { chiudi() {} }; };
      studioSSE('/x'); window.SB_FLUSSO.apri = vero;
      window.__voci.unshift({ id: 'e92', ts: Date.now(), cosa: 'bit', chi: 'Luca', quanto: 500 });
      suMessaggio({ data: '{"tipo":"attivita"}' }); suMessaggio({ data: '{"tipo":"goal","goals":[{"id":"g","tipo":"bit","obiettivo":1000}],"conti":{"g":500}}' });
      await new Promise((r) => setTimeout(r, 1000));
      return [document.querySelector('[data-pan="attivita"]').textContent, document.querySelector('[data-pan="obiettivi"]').textContent.replace(/\s+/g, ' ')];
    });
    ok('l’attività arriva da sola', /Luca.*500 Bit/.test(arriva[0]), arriva[0].slice(0, 80));
    ok('e gli obiettivi salgono con lei', /500 ?\/ ?1\.?000/.test(arriva[1]), arriva[1]);
    await p.setViewportSize({ width: 1000, height: 640 }); await p.waitForTimeout(300);
    const st = await p.evaluate(() => [...document.querySelectorAll('.obs-lista')].map((l) => ({ sta: l.scrollWidth <= l.clientWidth + 1, nomi: [...l.children].every((b) => b.getAttribute('aria-label')), larghi: [...l.children].every((b) => b.getBoundingClientRect().width >= 24) })));
    ok('in una finestra stretta le schede ci stanno tutte, e hanno ancora un nome', st.length > 1 && st.every((x) => x.sta && x.nomi && x.larghi), JSON.stringify(st));
    await p.close();
  },
];
const solo = Number(process.argv.find((a) => a.startsWith('--rompi='))?.slice(8));
await Promise.all(giri.filter((_, i) => !solo || i === solo - 1).map((g) => g()));
ok('nessun errore nella pagina', !errori.length, errori.slice(0, 2).join(' | '));
await b.close(); await chiudi();
console.log(rossi() ? `\n${rossi()} promesse non tengono. ✗` : '\nI pannelli si compongono come vuole chi trasmette. ✓');
process.exit(rossi() ? 1 : 0);
