// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// La finestra dello Studio per i collaudi: si apre in demo, con il ponte
// dell'app finto se serve (le applicazioni aperte, i permessi e quello che si
// cattura li decide la prova), e con i difetti dell'autoprova già dentro.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { PUB } from './_sito.mjs';

export const CON_DISPOSITIVI = ['--autoplay-policy=no-user-gesture-required', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'];

// [file, testo buono, testo rotto, cosa si rompe, la promessa che deve accorgersene, giro]
// I difetti che si nasconderebbero a vicenda stanno in giri diversi.
export function autoprova(difetti) {
  const giroDi = (d) => d[5] || 1;
  if (process.argv.includes('--selftest')) {
    const giri = [...new Set(difetti.map(giroDi))], sfuggiti = [];
    for (const n of giri) {
      const g = spawnSync(process.execPath, [process.argv[1], `--rompi=${n}`], { encoding: 'utf8', env: process.env, timeout: 300_000 });
      if (/collaudo saltato/.test(g.stdout)) { console.log('Chromium o Playwright non ci sono su questa macchina: autoprova saltata.'); process.exit(0); }
      const rossi = (g.stdout || '').split('\n').filter((l) => l.trim().startsWith('✗'));
      const persi = difetti.filter((d) => giroDi(d) === n && !rossi.some((l) => d[4].test(l))).map((d) => d[3]);
      if (persi.length) { sfuggiti.push(...persi); console.log(`${(g.stdout || '').slice(-1800)}${(g.stderr || '').slice(-500)}`); }
    }
    console.log(sfuggiti.length ? `Autoprova ROSSA: non si accorge di: ${sfuggiti.join('; ')}.` : `Autoprova: tutti e ${difetti.length} i difetti rimessi sono stati visti. ✓`);
    process.exit(sfuggiti.length ? 1 : 0);
  }
  const rotti = new Map(), giro = Number(process.argv.find((a) => a.startsWith('--rompi='))?.slice(8));
  if (giro) for (const [via, da, a] of difetti.filter((d) => giroDi(d) === giro)) {
    const t = rotti.get(via) ?? fs.readFileSync(path.join(PUB, via.slice(1)), 'utf8');
    if (t.split(da).length !== 2) { console.log(`Autoprova: «${da}» non si trova una volta sola in ${via}.`); process.exit(1); }
    rotti.set(via, t.replace(da, () => a));
  }
  // Rimettendo i difetti si rifanno solo le prove che devono accorgersene.
  rotti.serve = (...detti) => !giro || difetti.some((d) => giroDi(d) === giro && detti.some((x) => d[4].test(x)));
  return rotti;
}

export function ponteFinto() {
  const P = window.__ponte = { chieste: [], pronta: null, ultimo: null, permesso: true, file: [], byte: 0, chiusi: 0, agg: { fase: 'pari', nuova: '', parte: 0, perche: '', appena: '', versione: '9.9.9', come: 'sola' }, aperte: [['spotify', 'Spotify'], ['discord', 'Discord'], ['cs2', 'Counter-Strike 2']] };
  const e = async (x) => x;
  window.socialbotApp = {
    versione: '9.9.9', sa: ['vod', 'schermo', 'audio-app', 'audio-computer', 'permessi', 'aggiorna'], diretto: () => true, usaDiretto: () => e(true), diretta: () => e({ stato: 404, dati: {} }),
    racconta: () => e(), comando: (f) => { P.comanda = f; }, tasti: () => e([]), misure: () => e({ cpu: 12.3, libero: 50e9 }),
    registra(c, d) { if (c === 'apri') P.file.push(d); if (c === 'pezzo') P.byte += d.length; if (c === 'chiudi') P.chiusi++; return e({ ok: true, nome: 'prova.' + d, cartella: '/video' }); },
    permessi: (c) => { P.chieste.push('permessi ' + c); return e(); },
    aggiorna: (c, d) => { if (c !== 'stato') P.chieste.push(`aggiorna ${c} ${d || ''}`.trim()); if (c === 'come') P.agg.come = d; return e({ ...P.agg }); },
    quandoAggiorna: (f) => { P.aggiorna = (x) => { Object.assign(P.agg, x); f({ ...P.agg }); }; },
    audio(cosa, k) {
      P.chieste.push(`${cosa} ${k || ''}`.trim());
      if (cosa === 'elenco') return e({ computer: true, app: P.aperte.map(([chiave, nome]) => ({ chiave, nome })) });
      if (cosa !== 'prendi') return e({ ok: true });
      const c = k === 'computer' || P.aperte.some((x) => x[0] === k); P.pronta = c ? k : null;
      return e(c ? { ok: true, nome: k } : { ok: false, motivo: 'chiusa' });
    },
    schermo(cosa, q) { P.chieste.push('schermo ' + cosa); if (cosa === 'ultimo') { const u = P.ultimo; P.ultimo = null; return e(u); } P.pronta = 'schermo'; return e({ ok: true, quale: q }); },
  };
  // Quello che si cattura: un quadro fermo e un tono, vivi finché non si staccano.
  addEventListener('DOMContentLoaded', () => { navigator.mediaDevices.getDisplayMedia = async () => {
    const k = P.pronta || 'schermo'; P.pronta = null;
    const c = document.createElement('canvas'); c.width = 640; c.height = 360; c.getContext('2d').fillRect(0, 0, 640, 360);
    const ac = new AudioContext(), g = ac.createGain(), d = ac.createMediaStreamDestination(), o = ac.createOscillator(); g.gain.value = .3; o.connect(g).connect(d); o.start();
    if (k === 'schermo') P.ultimo = { tipo: 'schermo', id: '1', nome: 'Schermo 1', audio: 'tutto', tutto: true };
    if (!P.permesso) d.stream.getAudioTracks()[0].stop();
    return new MediaStream([...c.captureStream(5).getVideoTracks(), ...d.stream.getAudioTracks()]);
  }; });
}

export async function apriStudio(ctx, base, { width = 1440, height = 900, app = false, cornice = '', rotti = new Map(), errori = [], prima = null } = {}) {
  const p = await ctx.newPage();
  await p.setViewportSize({ width, height });
  p.setDefaultTimeout(8000);
  p.on('pageerror', (e) => errori.push(e.message));
  if (rotti.size) await ctx.route((u) => rotti.has(u.pathname), async (r) => r.fulfill({ response: await r.fetch(), body: rotti.get(new URL(r.request().url()).pathname) }));
  await p.addInitScript(() => localStorage.setItem('sb-giro', JSON.stringify({ viste: {}, mai: true })));
  if (app) await p.addInitScript(ponteFinto);
  if (app && cornice) await p.addInitScript((c) => Object.assign(window.socialbotApp, { cornice: c, menu: (x, y) => window.__ponte.chieste.push(`menu ${x} ${y}`), vivo: (x) => { window.__ponte.vivo = x; }, abitudini: async (x) => Object.assign(window.__ponte.ab ||= { resta: c === 'mac', icona: true, avvio: false, sistema: c }, x || {}) }), cornice);
  if (prima) await p.addInitScript(prima);
  await entraStudio(p, base);
  return p;
}
export async function entraStudio(p, base) {
  await p.goto(`${base}/?demo=1&studio=1&lang=it&finestra=studio`, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => typeof STUDIO !== 'undefined' && !!STUDIO.doc && !!STUDIO.regia && !!document.querySelector('.obs-corpo'), null, { timeout: 30_000 });
  await p.evaluate(() => { document.getElementById('cookie-banner')?.remove(); document.querySelectorAll('.toast').forEach((t) => t.remove()); });
  await p.waitForTimeout(500);
}
// Quello che è scritto negli avvisi, che poi si tolgono.
export const avvisi = (p) => p.evaluate(() => [...document.querySelectorAll('.toast')].map((x) => { x.remove(); return x.textContent.trim(); }).join(' / '));

export function promesse() {
  let rossi = 0;
  return { ok(cosa, vero, dett = '') { if (!vero) rossi++; console.log(`  ${vero ? '✓' : '✗'} ${cosa}${!vero && dett ? ' (' + dett + ')' : ''}`); }, rossi: () => rossi };
}
