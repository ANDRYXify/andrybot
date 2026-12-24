// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// COSA PUO' FARE CHI MODERA, nel pannello vero (docs/MODERATORI.md). Le guardie
// del server le prova test/contratto/permessi-mod.test.mjs; qui si guarda che
// il pannello dica la stessa cosa, da computer e da telefono:
//  · lo streamer decide dalla finestra, coi tasti che si toccano bene, e parte
//    al server quello che ha scelto; Esc e «Lascia stare» non mandano niente;
//  · invitare e accettare passano di li': nessuno entra senza una scelta;
//  · chi modera vede nel menu solo le schede che puo' aprire, e nessuna di
//    quelle chiama una porta che gli risponderebbe di no.
//
//   node scripts/verifica-permessi.mjs [--foto=cartella] [--selftest | --rompi=N]
import './_dati-usa-e-getta.mjs';
import { readFileSync, readdirSync } from 'node:fs';
import { apriBrowser, apriSito, chromiumQui } from './_sito.mjs';
import { autoprova } from './_studio.mjs';
import { AREE, areaDi, normalizza, puo } from '../src/features/permessi-mod.js';

const DIFETTI = [
  ['/app.js', "attacchi: ['moderazione', 2]", "attacchi: ['moderazione', 1]", 'il menu offre una scheda che il server rifiuta', /porta chiusa/, 2],
  ['/app.js', "g.schede.filter(([id]) => schedaPermessa(id))", 'g.schede', 'il menu mostra tutto', /il menu mostra solo/, 3],
  ['/app.js', "    if (!permessi) return;\n    const r = await api('/api/moderatori'", "    const r = await api('/api/moderatori'", 'lasciar stare invita lo stesso', /Lascia stare/, 4],
  ['/app.js', "return via(fine.dataset.pmFine === 'si' ? p : null);", "return via(fine.dataset.pmFine === 'si' ? _permessiPronti('tutto') : null);", 'salva altro da quello scelto', /manda quello/],
  ['/style.css', 'max-height: calc(100dvh - 2.5rem); overflow-y: auto;', '', 'le righe spuntano sotto i tasti', /tasti in fondo/],
  ['/app.js', "+ (p[id] === 2 && PERMESSI_DELICATI[id] ?", '+ (false ?', 'non avverte quando si danno le donazioni', /dove arrivano i soldi/],
];
const rotti = autoprova(DIFETTI);
if (!await chromiumQui()) { console.log('Chromium o Playwright non ci sono su questa macchina: collaudo saltato.'); process.exit(0); }
const foto = process.argv.find((a) => a.startsWith('--foto='))?.slice(7);
let rossi = 0;
const dice = (si, cosa, perche = '') => { if (!si) rossi++; console.log(`  ${si ? '✓' : '✗'} ${cosa}${si || !perche ? '' : ` — ${perche}`}`); };

const web = new URL('../src/web/', import.meta.url);
const PORTE = readdirSync(web).filter((f) => f.endsWith('.js')).flatMap((f) => [...readFileSync(new URL(f, web), 'utf8')
  .matchAll(/app\.(get|post|put|patch|delete)\(\s*'([^']+)',\s*(?:\.\.\.)?(requireLogin|requireOwner|cancelliRegia)\b/g)]
  .map((m) => ({ metodo: m[1].toUpperCase(), via: m[2], livello: m[3] === 'requireLogin' ? 1 : 2, come: new RegExp('^' + m[2].replace(/[.]/g, '\\.').replace(/:[a-zA-Z]+/g, '[^/]+') + '$') })));
const chiuse = (chiamate, p) => [...new Set(chiamate.map((c) => {
  const [metodo, via] = c.split(' '), porta = PORTE.find((x) => x.metodo === metodo && x.come.test(via.split('?')[0]));
  return porta && !puo(p, areaDi(metodo, porta.via), porta.livello) ? c : '';
}).filter(Boolean))];
const TOLTO = Object.fromEntries(AREE.map((a) => [a.id, 0]));
const PROFILI = { 'aiutante': normalizza(''), 'solo chat': { ...TOLTO, chat: 1, moderazione: 2 }, 'guarda e basta': Object.fromEntries(AREE.map((a) => [a.id, 1])), 'niente': TOLTO, 'tutto': Object.fromEntries(AREE.map((a) => [a.id, 2])) };

const b = await apriBrowser(), { base, chiudi } = await apriSito();
await Promise.all([['computer', 1360, 860, false, 'light'], ['telefono', 390, 800, true, 'dark']].map(async ([nome, w, h, tel, tema]) => {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: tel, hasTouch: tel, serviceWorkers: 'block', colorScheme: tema, reducedMotion: 'reduce', deviceScaleFactor: foto ? 2 : 1 });
  const p = await ctx.newPage(), errori = [];
  p.on('pageerror', (e) => errori.push(e.message));
  if (rotti.size) await ctx.route((u) => rotti.has(u.pathname), async (r) => r.fulfill({ response: await r.fetch(), body: rotti.get(new URL(r.request().url()).pathname) }));
  await p.addInitScript(() => localStorage.setItem('sb-giro', JSON.stringify({ viste: {}, mai: true })));
  await p.goto(`${base}/?demo=1&lang=it#account`, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => typeof CAMPANA !== 'undefined' && CAMPANA.d && document.querySelector('[data-mod-permessi]'), null, { timeout: 20_000 });
  await p.evaluate(() => {
    document.getElementById('cookie-banner')?.remove();
    window.mandate = [];
    const vera = api;
    api = (via, o = {}) => { mandate.push({ via: `${(o.method || 'GET').toUpperCase()} ${via}`, body: o.body }); return vera(via, o); };
  });
  const carta = '.mdl-chiedi.dentro .pm-carta';
  const mandata = (via) => p.evaluate((v) => mandate.filter((m) => m.via.startsWith(v)).map((m) => m.body), via);
  const chiusa = () => p.waitForFunction(() => !document.querySelector('.pm-carta'), null, { timeout: 4000 }).then(() => true, () => false);
  const scatta = async (come) => { if (foto) { await p.waitForTimeout(900); await p.screenshot({ path: `${foto}/${come}-${nome}.png` }); } };

  await scatta('elenco');
  await p.click('[data-mod-permessi]'); await p.waitForSelector(carta);
  const m = await p.$$eval(`${carta} .pm-gradi label, ${carta} button`, (t) => t.map((x) => { const r = x.getBoundingClientRect(); return { cosa: x.textContent.trim(), alto: Math.round(r.height), dentro: x.scrollWidth <= x.clientWidth + 1 && r.right <= innerWidth }; }));
  dice(m.every((x) => x.dentro && x.alto >= (tel ? 40 : 30)), `${nome}: ogni tasto è intero e si prende bene`, JSON.stringify(m.filter((x) => !x.dentro || x.alto < (tel ? 40 : 30)).slice(0, 4)));
  dice(await p.$eval(carta, (c) => { const a = c.querySelector('.bv-azioni').getBoundingClientRect(), r = c.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && Math.abs(a.bottom - r.bottom) < 4; }), `${nome}: la finestra sta nello schermo, coi tasti in fondo`);
  await scatta('finestra');
  await p.keyboard.press('Escape');
  dice(await chiusa() && !(await mandata('POST /api/moderatori')).length, `${nome}: Esc non cambia niente`);

  await p.click('[data-mod-permessi]'); await p.waitForSelector(carta);
  await p.click(`${carta} [data-pm-area="soldi"] input[value="2"]`);
  dice(/dove arrivano i soldi/.test(await p.$eval(`${carta} [data-pm-area="soldi"]`, (x) => x.innerText)), `${nome}: dando le donazioni dice che potrà cambiare dove arrivano i soldi`);
  await p.click(`${carta} [data-pm-area="chat"] input[value="0"]`);
  await p.click(`${carta} [data-pm-fine="si"]`); await chiusa();
  const salvato = (await mandata('POST /api/moderatori/1/permessi'))[0]?.permessi;
  dice(salvato?.soldi === 2 && salvato.chat === 0 && salvato.gioco === 1, `${nome}: «Salva» manda quello che si è scelto`, JSON.stringify(salvato));
  await p.waitForFunction(() => /su misura/.test(document.getElementById('lista-moderatori').innerText), null, { timeout: 4000 }).then(() => dice(true, `${nome}: l’elenco dice cosa può fare`), () => dice(false, `${nome}: l’elenco dice cosa può fare`));

  await p.fill('#inp-mod-login', 'nuovomod'); await p.click('#btn-invita-mod'); await p.waitForSelector(carta);
  await p.click(`${carta} [data-pm-fine="no"]`); await chiusa(); await p.waitForTimeout(150);
  dice(!(await p.evaluate(() => mandate.filter((x) => x.via === 'POST /api/moderatori').length)), `${nome}: «Lascia stare» non crea l’invito`);
  await p.click('#btn-invita-mod'); await p.waitForSelector(carta); await p.click(`${carta} [data-pm-pronto="tutto"]`); await p.click(`${carta} [data-pm-fine="si"]`); await chiusa(); await p.waitForTimeout(150);
  const invito = await p.evaluate(() => mandate.find((x) => x.via === 'POST /api/moderatori')?.body);
  dice(invito?.nome === 'nuovomod' && Object.values(invito.permessi || {}).every((x) => x === 2), `${nome}: l’invito parte coi permessi scelti`, JSON.stringify(invito));
  await p.click('[data-mod-si]'); await p.waitForSelector(carta); await p.click(`${carta} [data-pm-pronto="chat"]`); await p.click(`${carta} [data-pm-fine="si"]`); await chiusa(); await p.waitForTimeout(150);
  const accolto = (await mandata('POST /api/moderatori/2/accetta'))[0]?.permessi;
  dice(accolto?.chat === 1 && accolto.gioco === 0, `${nome}: anche accettare una richiesta chiede prima cosa può fare`, JSON.stringify(accolto));

  // Le schede caricano le stesse cose sul telefono e sul computer: i profili si dividono.
  for (const [profilo, permessi] of Object.entries(PROFILI).filter((_, i) => (i % 2 === 1) === tel)) {
    const r = await p.evaluate(async (permessi) => {
      _demoCanale = 'lucaplays'; stato = await api('/api/me'); stato.permessi = permessi; schedaAttiva = 'stato'; await ridisegna();
      const schede = elencoGruppi().flatMap((g) => g.schede.map(([id]) => id)).flatMap((id) => FAMIGLIE.find((f) => f.parti[0] === id)?.parti || [id]);
      const no = GRUPPI.flatMap((g) => g.schede.map(([id]) => id)).filter((id) => !schedaPermessa(id));
      mandate.length = 0;
      for (const id of schede) { if (id === 'studio') continue; vaiAScheda(id); for (let i = 0; i < 80 && document.querySelector('.pannello-scheda.visibile')?.id !== 'scheda-' + id; i++) await new Promise((f) => setTimeout(f, 25)); await new Promise((f) => setTimeout(f, 40)); }
      const chiamate = mandate.map((m) => m.via);
      if (no[0]) vaiAScheda(no[0]);
      return { schede, no, chiamate, dopoNo: no[0] ? schedaAttiva : 'stato', nelMenu: [...document.querySelectorAll('#menu [data-scheda], .menu-laterale [data-scheda]')].map((x) => x.dataset.scheda) };
    }, permessi);
    const troppo = chiuse(r.chiamate, permessi);
    dice(!troppo.length, `${nome}, ${profilo}: nessuna scheda bussa a una porta chiusa`, troppo.slice(0, 6).join(' · '));
    dice(!r.schede.some((id) => r.no.includes(id)) && !r.nelMenu.some((id) => r.no.includes(id)) && r.dopoNo === 'stato', `${nome}, ${profilo}: il menu mostra solo quello che può fare (${r.schede.length} schede)`, JSON.stringify([r.no.filter((x) => r.schede.includes(x)), r.dopoNo]));
    if (profilo === 'solo chat') { await p.evaluate(() => vaiAScheda('stato')); await scatta('moderatore'); }
  }
  dice(!errori.length, `${nome}: nessun errore in pagina`, errori.slice(0, 3).join(' | '));
  await ctx.close();
}));
await b.close(); await chiudi?.();
console.log(rossi ? `\n${rossi} cose non tornano.` : '\nI permessi di chi modera: tutto torna.');
process.exit(rossi ? 1 : 0);
