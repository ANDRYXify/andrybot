// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// CHI SI SENTE, E DOVE (docs/DIRETTA.md, «Tracce audio e VOD» e «L'audio di una
// sola applicazione»). In un browser vero, con il ponte dell'app finto: la
// musica di Spotify va in live e non nel VOD senza che lo si chieda, il
// consiglio sui diritti c'è solo quando serve e decide lo streamer, quello che
// si stacca torna da solo, e niente resta acceso se nessuna scena lo usa.
//
// Uso: node scripts/verifica-studio-audio.mjs             (esce 1 se una promessa non tiene)
//      node scripts/verifica-studio-audio.mjs --selftest  (rimette i difetti e li vuole tutti rossi)
import './_dati-usa-e-getta.mjs';
import { apriSito, apriBrowser } from './_sito.mjs';
import { apriStudio, entraStudio, autoprova, avvisi, promesse, CON_DISPOSITIVI } from './_studio.mjs';

const DIFETTI = [
  ['/js/studio-audio.js', "[name=\"vie\"][value=\"${protetta ? 'live' : 'vod'}\"]", '[name="vie"][value="vod"]', 'la musica finisce nel VOD di serie', /Spotify è già scelta/],
  ['/js/studio-audio.js', "consiglio.textContent = campo('vie').value === 'vod' ?", "consiglio.textContent = campo('vie').value !== 'vod' ?", 'il consiglio sui diritti esce quando non serve', /il consiglio sui diritti/],
  ['/app.js', 'for (const via in vie) vie[via].gain.value = studioVaIn(via, k) ? 1 : 0;', 'for (const via in vie) vie[via].gain.value = 1;', 'tutto finisce dappertutto', /in live si sente e nel VOD no/],
  ['/app.js', "t.perche = c && studioSaAudio(c) ? 'chiusa' : 'mano';", "t.perche = 'mano';", 'un\'applicazione chiusa sembra da rimettere a mano', /si chiude/],
  ['/app.js', 'if ((await studioTracciaApri(c)).stream) nuove++; } catch (e) {  } }\n  if (nuove) { collegaTracce(); renderStudioMixer(); }\n  if (STUDIO.cap.scrPerso', 'nuove += 0; } catch (e) {  } }\n  if (nuove) { collegaTracce(); renderStudioMixer(); }\n  if (STUDIO.cap.scrPerso', 'un\'applicazione riaperta resta muta', /si ricollega da sola/],
  ['/app.js', "if (!k || !app.length) return null;", 'return null;', 'l\'audio doppio passa sotto silenzio', /si sente due volte/],
  ['/app.js', "g.gain.value = onda.has(imp) ? 1 : 0;", 'g.gain.value = 1;', 'un video fuori onda si sente', /un video/],
  ['/app.js', 'C.camStream?.getTracks().forEach((t) => t.stop()); C.camEl.srcObject = null; C.camEl = C.camStream = null; C.camPersa = false; C.camTolta', 'C.camEl = C.camStream = null; C.camPersa = false; C.camTolta', 'la fotocamera resta accesa', /si spegne/],
  ['/app.js', 'studioSpegniInutili(); studioRiprendiTolte();', '', 'annullando, la fotocamera resta spenta', /annullando/],
  ['/app.js', 'if (r.no) return;', '', 'la casella «riaccendi» non conta', /se lo streamer non vuole/],
  ['/app.js', '.catch(() => studioAudioRiparti());', '.catch(() => {});', 'le cuffie staccate fermano la registrazione', /cuffie che non ci sono/],
  ['/app.js', 'if (STUDIO.audio?.senza) studioCuffiaEsce();', '', 'ricollegate, le cuffie restano mute', /ricollegate/],
];
const rotti = autoprova(DIFETTI);
const b = await apriBrowser(CON_DISPOSITIVI);
if (!b) { console.log('Chromium o Playwright non ci sono su questa macchina: collaudo saltato.'); process.exit(0); }
const { base, chiudi } = await apriSito(), { ok, rossi } = promesse(), errori = [];
const ctx = await b.newContext({ serviceWorkers: 'block', permissions: ['camera', 'microphone'] });
const p = await apriStudio(ctx, base, { app: true, rotti, errori });

const livelli = () => p.evaluate(async () => {
  const A = STUDIO.audio, d = new Float32Array(1024), picco = (an) => { an.getFloatTimeDomainData(d); return Math.max(...d); };
  await new Promise((fatto) => setTimeout(fatto, 350));
  return { live: picco(A.an.master), vod: picco(A.an.vod) };
});
const riga = (nome) => p.evaluate((n) => [...document.querySelectorAll('#studio-mixer .mix-canale')].find((r) => r.querySelector('.mix-nome').textContent === n)?.innerText || '', nome);
const guai = () => p.evaluate(() => [...document.querySelectorAll('.mix-guaio')].map((x) => x.textContent.replace(/\s+/g, ' ').trim()).join(' / '));

await p.click('[data-audio-aggiungi]'); await p.waitForSelector('.aa .aa-voce:has-text("Spotify")'); await p.waitForTimeout(150);
const scelta = await p.evaluate(() => { const f = document.querySelector('.aa'); return { da: f.querySelector('[name="da"]:checked')?.dataset.nome, via: f.elements.vie.value, dice: f.querySelector('.aa-consiglio').textContent }; });
ok('Spotify è già scelta, e va «Solo live»', scelta.da === 'Spotify' && scelta.via === 'live', JSON.stringify(scelta));
await p.click('.aa [name="vie"][value="vod"]');
const nelVod = await p.textContent('.aa-consiglio');
await p.click('.aa [name="vie"][value="live"]');
ok('il consiglio sui diritti c\'è solo se la musica resta nel VOD, e lascia decidere', !scelta.dice && /Spotify/.test(nelVod) && /decidi tu/.test(nelVod) && !(await p.textContent('.aa-consiglio')), JSON.stringify({ ...scelta, nelVod }));
await p.click('.aa .btn'); await p.waitForFunction(() => [...STUDIO.tracce.values()].some((t) => t.stream));
let l = await livelli();
ok('la musica in live si sente e nel VOD no', l.live > .1 && l.vod < .02, JSON.stringify(l));

await p.click('.mix-canale:has-text("Spotify") [data-canale-menu]'); await p.click('.obs-menu button:has-text("Nel VOD")'); await p.keyboard.press('Escape');
l = await livelli();
const detto = await avvisi(p);
ok('dal menu del canale si mette anche nel VOD, col consiglio e senza fermarti', l.vod > .1 && /diritti/.test(detto), JSON.stringify({ ...l, detto }));

await p.evaluate(() => { const P = window.__ponte; P.aperte.shift(); P.comanda('audio-sparito:spotify'); }); await p.waitForTimeout(150);
const chiusa = await guai();
await p.evaluate(async () => { window.__ponte.aperte.unshift(['spotify', 'Spotify']); await studioAppRiprova(); });
l = await livelli();
ok('se Spotify si chiude il mixer lo dice e tiene il suo posto', /si ricollega da sola/.test(chiusa) && /Spotify/.test(await riga('Spotify')), chiusa);
ok('riaperta, si ricollega da sola', l.live > .1 && !(await guai()), JSON.stringify({ ...l, guai: await guai() }));

await p.evaluate(async () => { await studioCapSchermo(); renderStudioTutto(); }); await p.waitForTimeout(200);
ok('se Spotify è anche nell\'audio dello schermo, il mixer dice che si sente due volte', /Spotify/.test(await guai()), await guai());
await p.evaluate(() => { studioSchermoVia(); renderStudioTutto(); window.__ponte.permesso = false; });
await p.click('[data-audio-aggiungi]'); await p.click('.aa-voce:has-text("Discord")'); await p.click('.aa .btn'); await p.waitForTimeout(500);
const senza = await guai();
await p.click('.mix-guaio [data-permessi], .mix-guaio button').catch(() => {});
ok('senza permesso la traccia resta lì, col tasto che apre i permessi', /Discord/.test(await riga('Discord')) && /permess/i.test(senza) && (await p.evaluate(() => window.__ponte.chieste.includes('permessi apri'))), senza);
await p.evaluate(() => { window.__ponte.permesso = true; });

// Un video con l'audio in una scena che non è in onda.
const video = await p.evaluate(async () => {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 64; c.height = 36; const giro = setInterval(() => x.fillRect(0, 0, 64, 36), 40);
  const ac = new AudioContext(), o = ac.createOscillator(), d = ac.createMediaStreamDestination(); o.connect(d); o.start();
  const r = new MediaRecorder(new MediaStream([...c.captureStream(25).getTracks(), ...d.stream.getTracks()]), { mimeType: 'video/webm' }), pezzi = []; r.ondataavailable = (e) => pezzi.push(e.data);
  r.start(); await new Promise((fatto) => setTimeout(fatto, 1500)); await new Promise((fatto) => { r.onstop = fatto; r.stop(); }); clearInterval(giro);
  const prima = STUDIO.doc.inOnda; if (STUDIO.doc.scene.length < 2) studioNuovaScena('Fuori onda');
  const altra = STUDIO.doc.scene.find((s) => s.id !== prima).id;
  studioVaiInOnda(altra); if (STUDIO.trans) studioFineTransizione(); await studioFileArrivati([new File(pezzi, 'clip.webm', { type: 'video/webm' })]);
  await new Promise((fatto) => setTimeout(fatto, 900)); studioAudioSveglia(); collegaAudioMedia(); applicaMix();
  const forza = () => [...STUDIO.audio.mediaConnessi.values()].map((g) => g.gain.value).join();
  const dentro = forza(); studioVaiInOnda(prima); if (STUDIO.trans) studioFineTransizione(); renderStudioTutto(); applicaMix();
  return { dentro, fuori: forza() };
});
ok('un video si sente quando la sua scena è in onda, e tace quando non c\'è', video.dentro === '1' && video.fuori === '0', JSON.stringify(video));

// Le cuffie staccate: il browser ferma il motore audio, e con lui tutto quello che va in onda.
const cuffie = await p.evaluate(async () => {
  const P = AudioContext.prototype, vera = P.setSinkId, dov = Object.getOwnPropertyDescriptor(P, 'sinkId'), dorme = (n) => new Promise((fatto) => setTimeout(fatto, n)); let ci = false, dove = '';
  Object.defineProperty(P, 'sinkId', { configurable: true, get: () => dove });
  P.setSinkId = async function (d) { if (d?.type !== 'none' && !ci) { await this.suspend(); throw new DOMException('non c’è', 'NotFoundError'); } await vera.call(this, { type: 'none' }); dove = d; };
  if (!STUDIO.audio) studioAudioInit();
  const ac = STUDIO.audio.ac; for (const v of STUDIO.audio.invii.values()) v.cuffia.gain.value = 1;
  studioCuffiaEsce('cuffie-usb'); await dorme(700); const t = ac.currentTime; await dorme(500);
  const senza = { stato: ac.state, avanza: ac.currentTime > t + .3, avviso: [...document.querySelectorAll('.toast')].some((x) => /cuffie/.test(x.textContent)) };
  await studioPopolaDispositivi(); ci = true; navigator.mediaDevices.dispatchEvent(new Event('devicechange')); await dorme(500);
  const r = { senza, con: { stato: ac.state, dove } }; studioCuffiaEsce(''); await dorme(100); P.setSinkId = vera; Object.defineProperty(P, 'sinkId', dov); document.querySelectorAll('.toast').forEach((x) => x.remove());
  return r;
});
ok('con le cuffie che non ci sono più, audio, diretta e registrazione vanno avanti, e lo Studio lo dice', cuffie.senza.stato === 'running' && cuffie.senza.avanza && cuffie.senza.avviso, JSON.stringify(cuffie));
ok('ricollegate, le cuffie tornano da sole', cuffie.con.stato === 'running' && cuffie.con.dove === 'cuffie-usb', JSON.stringify(cuffie));

// Fotocamera: accesa finché serve, e annullando torna.
const cam = await p.evaluate(async () => {
  const s = studioSceneAttiva(), f = STUDIO.M.nuovaFonte('webcam', {}); s.fonti.push(f); studioRicordaPasso(); renderStudioTutto(); await studioCapWebcam(true); studioRicordaPasso(); await new Promise((fatto) => setTimeout(fatto, 800));
  const t = STUDIO.cap.camStream.getTracks()[0], accesa = t.readyState; studioRimuoviFonte(f.id); studioRicordaPasso();
  const tolta = t.readyState + ' ' + !!STUDIO.cap.camEl; studioAnnulla(); await new Promise((fatto) => setTimeout(fatto, 900));
  return { accesa, tolta, tornata: STUDIO.cap.camStream?.getTracks()[0]?.readyState || '' };
});
ok('tolta dall\'ultima scena, la fotocamera si spegne davvero', cam.accesa === 'live' && cam.tolta === 'ended false', JSON.stringify(cam));
ok('annullando, la fotocamera torna accesa', cam.tornata === 'live', JSON.stringify(cam));

// Riaprire l'app ritrova tutto com'era; se lo streamer non vuole, niente.
await p.evaluate(async () => { await studioCapMic(true); });
const doc = await p.evaluate(() => JSON.stringify(STUDIO.doc)), riapri = async (no) => {
  await entraStudio(p, base);
  return p.evaluate(async ([doc, no]) => { studioAccesoSegna({ cam: true, mic: true, no }); STUDIO.doc = JSON.parse(doc); await studioRiaccendi(); return { cam: !!STUDIO.cap.camEl, mic: !!STUDIO.cap.micStream, app: [...STUDIO.tracce.values()].filter((t) => t.stream).length }; }, [doc, no]);
};
const si = await riapri(false), no = await riapri(true);
ok('riaprendo l\'app, fotocamera, microfono e applicazioni si riaccendono', si.cam && si.mic && si.app >= 1, JSON.stringify(si));
ok('se lo streamer non vuole, riaprendo resta tutto spento', !no.cam && !no.mic, JSON.stringify(no));
ok('nessun errore di pagina', !errori.length, errori.join(' | '));
await b.close(); await chiudi();
console.log(rossi() ? `\n${rossi()} promesse non tengono.` : '\nChi si sente e dove, lo decide lo streamer. ✓');
process.exit(rossi() ? 1 : 0);
