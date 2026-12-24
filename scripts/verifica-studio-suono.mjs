// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// I FILTRI DELL'AUDIO (docs/DIRETTA.md, «Filtri dell'audio»). In un browser vero,
// con un microfono finto: un tono a 1000 Hz per la voce, un fruscio per la stanza,
// e Spotify a 440 Hz. Si misura il suono sul punto da cui parte la diretta, non
// quello che c'è scritto nella finestra.
//
// Uso: node scripts/verifica-studio-suono.mjs             (esce 1 se una promessa non tiene)
//      node scripts/verifica-studio-suono.mjs --selftest  (rimette i difetti e li vuole tutti rossi)
import './_dati-usa-e-getta.mjs';
import { apriSito, apriBrowser } from './_sito.mjs';
import { CON_DISPOSITIVI, apriStudio, autoprova, avvisi, promesse } from './_studio.mjs';

const DIFETTI = [
  ['/app.js', "A.micNode.connect(A.giro.entra('mic', A.gMic)); }", 'A.micNode.connect(A.gMic); }', 'il microfono salta i filtri', /il livello scelto/],
  ['/js/studio-suono.js', "metti(fx, 'toni.' + preso.n, db);", "metti(fx, 'toni.aria', db);", 'trascini un punto e se ne muove un altro', /la curva si trascina/, 2],
  ['/js/studio-voce-giro.js', 'f.gain.setValueAtTime(dentro ? 1 : 0, t);', 'f.gain.setValueAtTime(dentro ? 1 : 0, t + .02);', 'un buco fra una strada e l’altra', /né buchi né schiocchi/],
  ['/app.js', 'vie.voci.connect(A.giro.voci);', '', 'la musica non sa quando parli', /si abbassa quando parli/, 2],
  ['/app.js', 'g.connect(vie.voci);', 'A.giro.entra(k, g).connect(vie.voci);', 'anche da muto la musica si abbassa', /col microfono muto/, 3],
  ['/js/studio-suono.js', 'consiglia({ silenzio: regola.silenzio, voce: regola.voci })', 'consiglia({ silenzio: regola.voci, voce: regola.voci })', 'scambia la voce per rumore', /misura la stanza e la voce/],
  ['/app.js', 'A.giro.prova(k, si ? A.gCuffia : null)', 'A.giro.prova(k, si ? A.gMaster : null)', 'ascoltarsi va in onda', /ascoltarsi in cuffia/, 2],
  ['/js/studio-riquadro.js', 'if (annulla && (ev.ctrlKey', 'if (false && (ev.ctrlKey', 'Ctrl+Z non fa niente', /Ctrl\+Z/],
  ['/app.js', 'if (STUDIO.cap.micStream) conErrore(() => studioCambiaMic(STUDIO.dev.micId)); }', '}', 'la scelta sul browser non arriva al microfono', /quello che il browser fa da sé/],
  ['/app.js', 'if (STUDIO.filtriFermi) return; STUDIO.filtriFermi = true;', '', 'lo ripete a ogni canale', /se i filtri non partono/],
  ['/app.js', "if (S.k.startsWith('aud:') && !studioTraccia(S.k)) S.chiudi(); else S.rileggi(", 'S.rileggi(', 'la finestra resta su una traccia che non c’è più', /tolta la traccia/, 2],
  ['/app.js', 'prova: STUDIO.mobile ? null :', 'prova:', 'sul telefono ci si ascolta dalle casse', /sul telefono/],
  ['/app.js', "if (azione === 'filtri') return conErrore(() => studioFiltri('mic'));", '', 'dal telefono il tasto dei filtri non fa niente', /dalla regia del telefono/, 2],
  ['/js/studio-riquadro.js', '(torna?.isConnected && torna !== document.body ? torna : ritrova())?.focus();', '', 'chiusa la finestra il fuoco si perde', /chiudendo si torna lì/],
];
const rotti = autoprova(DIFETTI);
const b = await apriBrowser([...CON_DISPOSITIVI, '--autoplay-policy=no-user-gesture-required']);
if (!b) { console.log('Chromium o Playwright non ci sono su questa macchina: collaudo saltato.'); process.exit(0); }

// Il microfono finto e gli strumenti per misurare.
function banco() {
  const V = window.__voce = { forte: .1, rumore: 0, parla: true, chiesto: [] };
  addEventListener('DOMContentLoaded', () => {
    navigator.mediaDevices.getUserMedia = async (v) => {
      V.chiesto.push(v.audio);
      const ac = new AudioContext(), d = ac.createMediaStreamDestination(), o = ac.createOscillator(), g = ac.createGain(), s = ac.createBufferSource(), gs = ac.createGain(), giro = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), x = giro.getChannelData(0);
      let n = 7; for (let i = 0; i < x.length; i++) { n = n * 16807 % 2147483647; x[i] = n / 1073741823 - 1; }
      o.frequency.value = 1000; s.buffer = giro; s.loop = true; o.connect(g).connect(d); s.connect(gs).connect(d); o.start(); s.start();
      const passo = () => { g.gain.setTargetAtTime(V.parla ? V.forte : 0, ac.currentTime, .01); gs.gain.setTargetAtTime(V.rumore, ac.currentTime, .01); }; passo(); setInterval(passo, 40);
      return d.stream;
    };
  });
  const db = (x) => Math.round(200 * Math.log10(Math.max(1e-7, x))) / 10;
  // Quanto è forte un tono in un pezzo di suono.
  const tono = (x, hz, rate) => { let a = 0, c = 0; for (let i = 0; i < x.length; i++) { const w = 2 * Math.PI * hz * i / rate, h = .5 - .5 * Math.cos(2 * Math.PI * i / (x.length - 1)); a += x[i] * h * Math.cos(w); c += x[i] * h * Math.sin(w); } return 4 * Math.hypot(a, c) / x.length; };
  // Il nastro lo registra lo stesso pezzo che cattura il suono della diretta.
  window.__apriNastro = async () => {
    const A = STUDIO.audio; await A.ac.audioWorklet.addModule('/js/diretta-cattura.js'); const muto = A.ac.createGain(); muto.gain.value = 0; muto.connect(A.ac.destination); window.__nastri = {};
    for (const k of ['gMaster', 'gCuffia']) {
      const n = new AudioWorkletNode(A.ac, 'diretta-cattura', { processorOptions: { fps: 30 } }), t = window.__nastri[k] = { pezzi: [], quanti: 0 }; A[k].connect(n); n.connect(muto);
      n.port.onmessage = ({ data: { pcm } }) => { if (!pcm) return; t.pezzi.push(pcm[0]); t.quanti += 1024; while (t.quanti > A.ac.sampleRate * 3) { t.pezzi.shift(); t.quanti -= 1024; } };
    }
  };
  window.__ultimi = (k, s) => { const t = window.__nastri[k], n = Math.round(s * STUDIO.audio.ac.sampleRate), x = new Float32Array(n); let i = n; for (let j = t.pezzi.length - 1; j >= 0 && i > 0; j--) { const p = t.pezzi[j]; i -= p.length; if (i >= 0) x.set(p, i); else x.set(p.subarray(-i), 0); } return x; };
  window.__quanto = (hz, k = 'gMaster') => db(tono(__ultimi(k, .25), hz, STUDIO.audio.ac.sampleRate));
}

const { base, chiudi } = await apriSito(), { ok, rossi } = promesse(), errori = [];
async function apri({ microfono = true, guasto = false, ...o } = {}) {
  const ctx = await b.newContext({ serviceWorkers: 'block' });
  if (guasto) await ctx.addInitScript(() => { const vero = AudioWorklet.prototype.addModule; AudioWorklet.prototype.addModule = function (u, ...x) { return /voce/.test(u) ? Promise.reject(new Error('manca')) : vero.call(this, u, ...x); }; });
  const p = await apriStudio(ctx, base, { app: true, rotti, errori, prima: banco, ...o });
  if (microfono) { await p.evaluate(() => studioCapMic(true)); await p.waitForFunction(() => STUDIO.audio?.micNode); await p.evaluate(() => __apriNastro()); await quando(p, 1000, (v) => Math.abs(v + 20) < 1.5); }
  return p;
}
// Aspetta che il tono arrivi dove deve, e dice dov'era all'ultimo.
async function quando(p, hz, va, ms = 5000, k = 'gMaster') { let v; for (const fine = Date.now() + ms; Date.now() < fine;) { v = await p.evaluate(([hz, k]) => __quanto(hz, k), [hz, k]); if (va(v)) return v; await p.waitForTimeout(60); } return v; }
const cursore = (p, via, v) => p.evaluate(([via, v]) => { const x = document.querySelector(`[data-fx="${via}"]`); x.value = v; x.dispatchEvent(new Event('input', { bubbles: true })); }, [via, v]);
const vicino = (a, b, d = 1.2) => Math.abs(a - b) <= d;
const scheda = (p, k) => p.click('#fx-t-' + k);

async function regolare() {
  const p = await apri();
  await p.focus('[data-filtri="mic"]'); await p.keyboard.press('Enter'); await p.waitForSelector('.fx-suono.mdl-carta');
  await p.waitForFunction(() => document.activeElement?.id === 'fx-t-ricette'); await p.keyboard.press('ArrowRight');
  const dentro = await p.evaluate(() => document.activeElement.id); for (let i = 0; i < 30; i++) await p.keyboard.press('Tab');
  const resta = await p.evaluate(() => !!document.activeElement.closest('.fx-suono'));
  await scheda(p, 'volume'); await cursore(p, 'livello', 9); const su = await quando(p, 1000, (v) => vicino(v, -11));
  ok('il livello scelto nella finestra è quello che va in onda', vicino(su, -11), `da −20 a ${su} dB invece di −11`);

  await p.keyboard.press('Control+z'); const giu = await quando(p, 1000, (v) => vicino(v, -20)), scritto = await p.inputValue('[data-fx="livello"]');
  ok('Ctrl+Z nella finestra annulla l’ultimo ritocco, e il suono torna com’era', vicino(giu, -20) && scritto === '0', `${giu} dB, cursore a ${scritto}`);

  await scheda(p, 'toni'); await p.waitForTimeout(120);
  const { x, y, width: w, height: h } = await p.locator('.fx-vista canvas').boundingBox(), px = x + w * Math.log(3200 / 40) / Math.log(16000 / 40);
  await p.mouse.move(px, y + h / 2); await p.mouse.down(); await p.mouse.move(px, y + h / 2 - h * 6 / 36, { steps: 4 }); await p.mouse.up();
  const toni = await p.evaluate(() => STUDIO.M.filtriDi(STUDIO.doc.scelte, 'mic')?.toni), atteso = await p.evaluate(async () => (await import('/js/studio-voce-conti.js')).curva(STUDIO.M.filtriDi(STUDIO.doc.scelte, 'mic') || STUDIO.VO.vuota(), 1000)), t1 = await quando(p, 1000, (v) => vicino(v, -20 + atteso, .8));
  ok('la curva si trascina, e sul suono vero sale solo quella fascia', vicino(toni?.presenza, 6, .6) && !toni.bassi && !toni.aria && atteso > .3 && vicino(t1, -20 + atteso, .8), JSON.stringify({ toni, atteso, t1 }));

  await p.click('[data-fx-senti]'); const cuffia = await quando(p, 1000, (v) => v > -30, 3000, 'gCuffia'), onda = await p.evaluate(() => __quanto(1000));
  await p.evaluate(() => { const v = structuredClone(STUDIO.M.filtriDi(STUDIO.doc.scelte, 'mic')); v.livello = 9; STUDIO.M.mettiFiltri(STUDIO.doc.scelte, 'mic', v); applicaMix(); renderStudioMixer(); });
  const dopo = await quando(p, 1000, (v) => v > -13, 3000, 'gCuffia'); await p.hover('[data-fx-prima]'); await p.mouse.down(); const prima = await quando(p, 1000, (v) => vicino(v, -20), 3000, 'gCuffia'), diretta = await p.evaluate(() => __quanto(1000)); await p.mouse.move(5, 5); await p.mouse.up();
  const torna = await quando(p, 1000, (v) => v > -13, 3000, 'gCuffia');
  ok('ascoltarsi in cuffia, prima e dopo, non cambia quello che va in onda', cuffia > -30 && vicino(onda, t1) && dopo > -13 && vicino(prima, -20) && diretta > -13 && torna > -13, JSON.stringify({ cuffia, onda, t1, dopo, prima, diretta, torna }));

  await avvisi(p); await scheda(p, 'volume'); const chiesti = await p.evaluate(() => __voce.chiesto.length); await p.click('[data-fx-browser="auto"]'); await p.waitForFunction((n) => __voce.chiesto.length > n, chiesti, { timeout: 4000 }).catch(() => {});
  const v = await p.evaluate(() => __voce.chiesto.at(-1)), ancora = await quando(p, 1000, (x) => x > -13);
  ok('quello che il browser fa da sé si spegne dalla finestra, e il microfono si riapre così', v.autoGainControl === false && v.noiseSuppression === true && v.echoCancellation === true && ancora > -13, JSON.stringify({ v, ancora }));
  await p.keyboard.press('Escape'); await p.waitForSelector('.fx-suono', { state: 'detached' });
  const fine = await p.evaluate(() => [document.activeElement?.dataset?.filtri, document.querySelector('[data-filtri="mic"]').classList.contains('on')]);
  ok('il tasto fx apre i filtri di quel canale, da tastiera ci si muove dentro e chiudendo si torna lì', dentro === 'fx-t-rumore' && resta && fine[0] === 'mic' && fine[1], JSON.stringify({ dentro, resta, fine }));
  await p.context().close();
}

async function musica() {
  const p = await apri();
  await p.evaluate(async () => { const c = { id: 'sp', tipo: 'app', nome: 'Spotify', dispositivo: 'spotify', file: null, giro: true }; STUDIO.doc.scelte.audio.canali.push(c); await studioTracciaApri(c); collegaTracce(); __voce.parla = false; renderStudioMixer(); });
  const sola = await quando(p, 440, (v) => vicino(v, -10.5, 1.5)); await quando(p, 1000, (v) => v < -60);
  await p.click('[data-filtri="mic"]'); await scheda(p, 'parli'); await p.click('[data-fx-cede="aud:sp"]'); await cursore(p, 'verso:aud:sp', 20); await p.waitForTimeout(600);
  const zitto = await p.evaluate(() => __quanto(440)); await p.evaluate(() => { __voce.parla = true; });
  const parlando = await quando(p, 440, (v) => vicino(v, sola - 20, 1.5)); await p.evaluate(() => { __voce.parla = false; }); const poi = await quando(p, 440, (v) => vicino(v, sola, 1.5), 7000);
  ok('la musica scelta si abbassa quando parli e torna su quando smetti', vicino(zitto, sola) && vicino(parlando, sola - 20, 1.5) && vicino(poi, sola, 1.5), JSON.stringify({ sola, zitto, parlando, poi }));
  await p.evaluate(() => { STUDIO.mix.mic.mute = true; applicaMix(); }); await quando(p, 440, (v) => vicino(v, sola)); await p.evaluate(() => { __voce.parla = true; }); let minimo = 0; for (let i = 0; i < 12; i++) { await p.waitForTimeout(90); minimo = Math.min(minimo, await p.evaluate(() => __quanto(440))); }
  ok('col microfono muto la musica resta dov’è', vicino(minimo, sola, 1.5), `${minimo} dB invece di ${sola}`);
  await p.keyboard.press('Escape'); await p.waitForSelector('.fx-suono', { state: 'detached' });

  await p.click('[data-filtri="aud:sp"]'); await p.waitForSelector('.fx-suono.mdl-carta'); await p.evaluate(() => studioTracciaTogli('sp')); await p.waitForSelector('.fx-suono', { state: 'detached', timeout: 2500 }).catch(() => {});
  const tolta = await p.evaluate(() => ({ aperta: !!document.querySelector('.fx-suono'), filtri: Object.keys(STUDIO.M.normalizza(STUDIO.doc).scelte.audio.filtri), giro: STUDIO.audio.giro.dentro('aud:sp') }));
  ok('tolta la traccia, i suoi filtri se ne vanno e la finestra si chiude', !tolta.aperta && !tolta.filtri.length && !tolta.giro, JSON.stringify(tolta));

  // Un tono nato dentro lo Studio: qui ogni campione è contato, e un buco o uno scalino si vedono.
  const salti = await p.evaluate(async () => {
    const A = STUDIO.audio, o = A.ac.createOscillator(), g = A.ac.createGain(), aspetta = (ms) => new Promise((ok) => { setTimeout(ok, ms); }); STUDIO.mix.mic.mute = false; A.micNode.disconnect(); g.gain.value = .1; o.frequency.value = 200; o.connect(g).connect(A.giro.entra('mic', A.gMic)); o.start(); applicaMix(); await aspetta(400);
    const metti = (v) => { STUDIO.M.mettiFiltri(STUDIO.doc.scelte, 'mic', v); applicaMix(); };
    metti({ limite: { acceso: true } }); await aspetta(500); const dentro = A.giro.dentro('mic'); metti({ livello: 3, limite: { acceso: true } }); await aspetta(250); metti(null); await aspetta(700);
    const x = __ultimi('gMaster', 1.8); let salto = 0, fermo = 0, buco = 0; for (let i = 1; i < x.length; i++) { salto = Math.max(salto, Math.abs(x[i] - x[i - 1])); fermo = Math.abs(x[i]) < 1e-5 ? fermo + 1 : 0; buco = Math.max(buco, fermo); }
    return { dentro, fuori: !A.giro.dentro('mic'), salto, passo: .1 * 10 ** (3 / 20) * 2 * Math.PI * 200 / A.ac.sampleRate, buco };
  });
  ok('accendere, ritoccare e togliere i filtri non lascia né buchi né schiocchi', salti.dentro && salti.fuori && salti.salto < salti.passo * 1.15 && salti.buco < 4, JSON.stringify(salti));
  await p.context().close();
}

async function regolaSola() {
  const p = await apri(); await p.evaluate(() => { __voce.parla = false; __voce.rumore = .006; __voce.forte = .04; });
  await p.click('[data-filtri="mic"]'); await p.waitForTimeout(400); await p.click('[data-fx-regola]');
  await p.waitForFunction(() => /parla come in diretta/.test(document.querySelector('.fx-regola [role="status"]').textContent)); await p.evaluate(() => { __voce.parla = true; });
  await p.waitForFunction(() => /Fatto|Riprova|riprova|controlla/.test(document.querySelector('.fx-regola [role="status"]').textContent), null, { timeout: 15000 }).catch(() => {});
  const detto = await p.textContent('.fx-regola [role="status"]'), voce = await quando(p, 1000, (v) => v > -23), fx = await p.evaluate(() => STUDIO.M.filtriDi(STUDIO.doc.scelte, 'mic'));
  await p.evaluate(() => { __voce.parla = false; }); await p.waitForFunction(() => { const x = __ultimi('gMaster', .25); let q = 0; for (const v of x) q = Math.max(q, Math.abs(v)); window.__picco = q; return q < .004; }, null, { timeout: 5000 }).catch(() => {});
  const pausa = await p.evaluate(() => __picco); await scheda(p, 'rumore'); await p.waitForTimeout(500); const nota = await p.textContent('.fx-nota');
  ok('«Regola sul mio microfono» misura la stanza e la voce, e il rumore sparisce nelle pause', /Fatto: voce alzata/.test(detto) && voce > -23 && voce < -12 && fx?.cancello.acceso && pausa < .004 && /Chiuso/.test(nota), JSON.stringify({ detto, voce, pausa, soglia: fx?.cancello.soglia, livello: fx?.livello, nota }));
  await p.context().close();
}

async function altrove() {
  const p = await apri({ guasto: true }); await p.evaluate(() => { for (const k of ['mic', 'desk', 'sfx']) STUDIO.M.mettiFiltri(STUDIO.doc.scelte, k, { livello: 6 }); applicaMix(); }); await p.waitForTimeout(700);
  const vivo = await quando(p, 1000, (v) => vicino(v, -20)), detti = await p.evaluate(() => [...document.querySelectorAll('.toast')].filter((x) => /filtri/.test(x.textContent)).length);
  ok('se i filtri non partono il suono va avanti lo stesso, e lo si dice una volta sola', vicino(vivo, -20) && detti === 1, `${vivo} dB, ${detti} avvisi`);
  await p.context().close();
  const q = await apri(); await q.setViewportSize({ width: 390, height: 844 }); await q.waitForFunction(() => STUDIO.mobile);
  await q.evaluate(() => { if (!STUDIO.tel?.aperta) studioTelApri(); studioTelFoglio('altro'); });
  const via = await q.locator('[data-tel="filtri"]').click({ timeout: 4000 }).then(() => q.waitForSelector('.fx-suono.mdl-carta', { timeout: 4000 })).then(() => q.evaluate(() => !!document.elementFromPoint(195, 420)?.closest('.fx-suono')), () => false);
  ok('dalla regia del telefono si arriva ai filtri della voce', via);
  await q.evaluate(() => studioFiltri('mic')); await q.waitForSelector('.fx-suono.mdl-carta'); await q.waitForTimeout(500);
  const m = []; for (const k of ['ricette', 'rumore', 'toni', 'volume', 'parli']) { await scheda(q, k); m.push(await q.evaluate((k) => { const c = document.querySelector('.fx-suono'), r = c.getBoundingClientRect(); return { k, lato: Math.round(r.right - innerWidth), dentro: c.scrollWidth - c.clientWidth, senti: !!c.querySelector('[data-fx-senti]'), strette: [...c.querySelectorAll('.fx-riga')].filter((x) => x.querySelector('input').getBoundingClientRect().width < 90).length }; }, k)); }
  ok('sul telefono la finestra ci sta tutta, e non offre di ascoltarsi dalle casse', m.every((x) => x.lato <= 0 && x.dentro <= 1 && !x.senti && !x.strette), JSON.stringify(m.filter((x) => x.lato > 0 || x.dentro > 1 || x.senti || x.strette)));
  await q.context().close();
}

const fatti = await Promise.allSettled([regolare(), musica(), regolaSola().then(altrove)]);
for (const f of fatti) if (f.status === 'rejected') ok('ogni prova arriva in fondo', false, String(f.reason?.message || f.reason).split('\n')[0]);
ok('nessun errore di pagina', !errori.length, errori.slice(0, 3).join(' | '));
await b.close(); await chiudi?.();
console.log(rossi() ? `\n${rossi()} promesse non tengono. ✗` : '\nI filtri si sentono dove devono, e solo lì. ✓');
process.exit(rossi() ? 1 : 0);
