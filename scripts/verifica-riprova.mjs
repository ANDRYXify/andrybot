// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// «SEI PROPRIO TU?» (docs/ACCESSO-SICURO.md, «Cambiare come si entra»). Il server
// chiede una prova recente e il pannello la fa dare senza perdere quello che la
// persona stava facendo. Nel pannello vero, da telefono e da computer:
//  · escono solo le prove che la persona ha, coi tasti da toccare grandi;
//  · la prova giusta rifà da sola il salvataggio di prima, una volta;
//  · quella sbagliata lo dice e ci riprova, senza salvare;
//  · «Lascia stare» ed Esc non cambiano niente, e lo si legge;
//  · la password si scrive coperta.
//
//   node scripts/verifica-riprova.mjs [--foto=cartella] [--selftest | --rompi=N]
import './_dati-usa-e-getta.mjs';
import { apriBrowser, apriSito, chromiumQui } from './_sito.mjs';
import { autoprova } from './_studio.mjs';

const DIFETTI = [
  ['/app.js', "if (await riprovaChiSei()) return apiServer(percorso, opzioni);", "if (await riprovaChiSei()) return dati;", 'dopo la prova non rifà il salvataggio', /una volta sola/],
  ['/app.js', "      f.totp && { id: 'totp',", "      { id: 'totp',", 'offre una prova che la persona non ha', /solo le prove che ha/],
  ['/app.js', "max: 128, tipo: 'password', completa", "max: 128, completa", 'la password si legge', /coperta/],
  ['/app.js', "      if (!via || via === 'no') return false;", "      if (!via || via === 'no') return true;", 'lasciar stare va avanti lo stesso', /Lascia stare/],
  ['/app.js', "            : L('Non torna. Riprova o scegli un’altra strada.'", "            : L('', '', '') || ((x) => x)('Ok'", 'sbagliando non dice niente', /sbagliata/],
];
const rotti = autoprova(DIFETTI);
if (!await chromiumQui()) { console.log('Chromium o Playwright non ci sono su questa macchina: collaudo saltato.'); process.exit(0); }
const foto = process.argv.find((a) => a.startsWith('--foto='))?.slice(7);
let rossi = 0;
const dice = (si, cosa, perche = '') => { if (!si) rossi++; console.log(`  ${si ? '✓' : '✗'} ${cosa}${si || !perche ? '' : ` — ${perche}`}`); };
const b = await apriBrowser(), { base, chiudi } = await apriSito();

for (const [nome, w, h, tel, tema] of [['computer', 1360, 820, false, 'light'], ['telefono', 390, 800, true, 'dark']]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: tel, hasTouch: tel, serviceWorkers: 'block', colorScheme: tema, reducedMotion: 'reduce', deviceScaleFactor: foto ? 2 : 1 });
  const p = await ctx.newPage(), errori = [];
  p.on('pageerror', (e) => errori.push(e.message));
  if (rotti.size) await ctx.route((u) => rotti.has(u.pathname), async (r) => r.fulfill({ response: await r.fetch(), body: rotti.get(new URL(r.request().url()).pathname) }));
  // il server: 403 finche' non c'e' la prova, come `fresca`
  let provato = false, salvati = 0;
  const rispondi = (r, status, dati) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(dati) });
  await ctx.route('**/api/ingresso/riprova', (r) => rispondi(r, 200, { fattori: { passkey: 0, totp: false, mail: 'an***@esempio.it', password: true, riserve: 8 }, posta: true }));
  await ctx.route('**/api/ingresso/prova/mail/manda', (r) => rispondi(r, 200, { ok: true }));
  await ctx.route(/\/api\/ingresso\/prova\/(password|mail\/verifica)$/, (r) => {
    const c = r.request().postDataJSON();
    provato = c.password === 'la frase giusta' || c.codice === '123456';
    return provato ? rispondi(r, 200, { ok: true }) : rispondi(r, 400, { errore: 'sbagliato', codice: 'sbagliato' });
  });
  await ctx.route('**/api/sicurezza/password', (r) => (provato ? (salvati++, rispondi(r, 200, { ok: true })) : rispondi(r, 403, { errore: 'conferma', codice: 'riprova' })));
  await p.addInitScript(() => localStorage.setItem('sb-giro', JSON.stringify({ viste: {}, mai: true })));
  await p.goto(`${base}/?demo=1&lang=it`, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => typeof CAMPANA !== 'undefined' && CAMPANA.d && document.getElementById('campana'), null, { timeout: 20_000 });
  await p.evaluate(() => { document.getElementById('cookie-banner')?.remove(); const vera = api; api = (via, o) => (/ingresso|sicurezza/.test(via) ? apiServer(via, o) : vera(via, o)); });

  const salva = () => p.evaluate(() => { window.esito = null; api('/api/sicurezza/password', { method: 'POST', body: { nuova: 'x' } }).then(() => { esito = 'fatto'; }, (e) => { esito = e.message; }); });
  const carta = '.mdl-chiedi.dentro:last-of-type';
  const finestra = (sel) => p.waitForSelector(`${carta} ${sel}`, { timeout: 5000 });
  const esito = () => p.waitForFunction(() => window.esito, null, { timeout: 5000 }).then((x) => x.jsonValue(), () => '');
  const premi = (id) => p.click(`${carta} [data-mdl="${id}"]`);

  await salva(); await finestra('[data-mdl="password"]');
  const vie = await p.$$eval(`${carta} [data-mdl]`, (t) => t.map((x) => ({ id: x.dataset.mdl, alto: x.getBoundingClientRect().height, dentro: x.scrollWidth <= x.clientWidth + 1 })));
  dice(vie.map((v) => v.id).join() === 'mail,password,riserva,no', `${nome}: solo le prove che ha`, vie.map((v) => v.id).join());
  dice(vie.every((v) => v.alto >= 44 && v.dentro), `${nome}: tasti grandi e parole intere`, JSON.stringify(vie));
  if (foto) await p.waitForTimeout(1500);
  if (foto) await p.screenshot({ path: `${foto}/riprova-${nome}.png` });

  await premi('no');
  dice(/Non ho cambiato niente/.test(await esito()) && !salvati, `${nome}: «Lascia stare» non cambia niente e lo dice`);
  await salva(); await finestra('[data-mdl="password"]'); await p.keyboard.press('Escape');
  dice(/Non ho cambiato niente/.test(await esito()) && !salvati, `${nome}: Esc fa lo stesso`);

  await salva(); await finestra('[data-mdl="password"]'); await premi('password'); await finestra('.mdl-campo');
  dice(await p.$eval(`${carta} .mdl-campo`, (c) => c.type === 'password' && c.autocomplete === 'current-password' && c.getAttribute('aria-label')), `${nome}: la password si scrive coperta`);
  if (foto) await p.waitForTimeout(1500);
  if (foto) await p.screenshot({ path: `${foto}/riprova-password-${nome}.png` });
  await p.fill(`${carta} .mdl-campo`, 'sbagliata'); await premi('ok');
  const detto = await p.waitForFunction(() => /Non torna/.test(document.body.innerText), null, { timeout: 3000 }).then(() => true, () => false);
  dice(detto && !salvati, `${nome}: se è sbagliata lo dice e non salva`);
  await finestra('[data-mdl="mail"]'); await premi('mail'); await finestra('.mdl-campo');
  dice(/an\*\*\*@esempio\.it/.test(await p.$eval(carta, (c) => c.innerText)), `${nome}: dice a che mail è andato il codice`);
  await p.fill(`${carta} .mdl-campo`, '123456'); await p.keyboard.press('Enter');
  dice(await esito() === 'fatto' && salvati === 1, `${nome}: con quella giusta rifà il salvataggio, una volta sola`, `salvati ${salvati}`);
  dice(!errori.length, `${nome}: nessun errore`, errori.join(' | '));
  await ctx.close();
}
await b.close(); await chiudi();
console.log(rossi ? `\n${rossi} cose non vanno.` : '\n«Sei proprio tu?» funziona. ✓');
process.exit(rossi ? 1 : 0);
