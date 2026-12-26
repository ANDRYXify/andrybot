// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import { creaCameraRemota } from '/js/studio-camera-remota.js';
import { creaDeposito, segretoBuono, tunnelTelefono } from '/js/tunnel.js';
import { creaPressione, creaTratto } from '/js/grafica-pennello.js';
import { creaColpo, creaSbava, ritoccata } from '/js/grafica-pittura.js';
import { ICO_ARNESI, segno } from '/js/grafica-icone.js';

const LINGUA = (() => { const l = String(new URLSearchParams(location.search).get('lang') || navigator.language || 'it').slice(0, 2).toLowerCase(); return ['it', 'en', 'es'].includes(l) ? l : 'en'; })();
const L = (it, en, es) => (LINGUA === 'en' ? en : LINGUA === 'es' ? es : it);
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ICO = {
  annulla: segno('<path d="M8 5 3.5 9.5 8 14M4 9.5h10a5.5 5.5 0 0 1 0 11h-3"/>'), rifai: segno('<path d="m16 5 4.5 4.5L16 14M20 9.5H10a5.5 5.5 0 0 0 0 11h3"/>'),
  adatta: segno('<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>'), esci: segno('<path d="M6 6l12 12M18 6 6 18"/>'),
};
const TITOLI = { pennello: L('Pennello', 'Brush', 'Pincel'), gomma: L('Gomma', 'Eraser', 'Goma'), secchio: L('Secchiello', 'Fill', 'Cubo'), pipetta: L('Contagocce', 'Color picker', 'Cuentagotas'), cerotto: L('Cerotto', 'Healing', 'Tirita'), ritocco: L('Ritocco', 'Retouch', 'Retoque') };
const VOCI = {
  pennello: { penna: L('Penna', 'Pen', 'Pluma'), matita: L('Matita', 'Pencil', 'Lápiz'), pennarello: L('Pennarello', 'Marker', 'Rotulador'), setole: L('Setole', 'Bristle', 'Cerdas'), aerografo: L('Aerografo', 'Airbrush', 'Aerógrafo'), spruzzo: L('Spruzzo', 'Spray', 'Espray'), evidenziatore: L('Evidenziatore', 'Highlighter', 'Subrayador') },
  ritocco: { chiaro: L('Schiarisci', 'Lighten', 'Aclarar'), scuro: L('Scurisci', 'Darken', 'Oscurecer'), sfoca: L('Sfoca', 'Blur', 'Desenfocar'), nitido: L('Più nitido', 'Sharpen', 'Más nítido'), vivo: L('Colori più vivi', 'More color', 'Más color'), spento: L('Togli il colore', 'Remove color', 'Quitar color'), sbava: L('Sbava', 'Smudge', 'Difuminar') },
};
const A_TOCCO = ['secchio', 'pipetta'], MEMO = 'sb-tavoletta';
const pezzi = location.pathname.split('/').filter(Boolean), TOKEN = pezzi[1] ? decodeURIComponent(pezzi[1]) : '';
const SEGRETO = (() => { const k = new URLSearchParams(location.hash.slice(1)).get('k'); return segretoBuono(k) ? k : ''; })();

const S = { io: null, rete: 'attesa', regia: false, segreto: SEGRETO, camera: null, flusso: null, stato: null, foglio: null, k: 1, vista: { x: 0, y: 0, z: 1, adatta: true }, pannello: '', penna: false, n: 0 };
const memoria = () => { try { return JSON.parse(localStorage.getItem(MEMO)) || {}; } catch { return {}; } };
const ricorda = (m) => { try { localStorage.setItem(MEMO, JSON.stringify(m)); } catch (e) { void e; } };

async function api(via, corpo) {
  const r = await fetch('/api/tavoletta/' + via, { method: 'POST', credentials: 'same-origin', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) }), d = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(r.status === 404 ? L('Questo codice è scaduto o è già stato usato: fanne uno nuovo dall’editor.', 'This code has expired or was already used: make a new one from the editor.', 'Este código ha caducado o ya se ha usado: crea uno nuevo desde el editor.') : L('Non riesco a collegarmi: riprova.', 'Can’t connect: try again.', 'No consigo conectarme: inténtalo de nuevo.')); e.stato = r.status; throw e; }
  return d;
}
const chi = () => ({ canale: S.io.canale, id: S.io.id, chiave: S.io.chiave });

const dici = (testo, male) => { $('msg').className = 'msg' + (male ? ' err' : ''); $('msg').textContent = testo || ''; };
let spegni = 0;
function avviso(testo) { $('avviso').textContent = testo; $('avviso').hidden = !testo; clearTimeout(spegni); if (testo) spegni = setTimeout(() => { $('avviso').hidden = true; }, 3500); }
const diSerie = () => (/iPad|Tablet/i.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1) ? 'Tablet' : /iPhone|Android/i.test(navigator.userAgent) ? L('Telefono', 'Phone', 'Teléfono') : 'Computer');

function porta(testo = '') {
  document.documentElement.lang = LINGUA; document.title = L('Tavoletta grafica', 'Drawing tablet', 'Tableta gráfica') + ' | SocialBot';
  $('titolo').textContent = L('Disegna da qui', 'Draw from here', 'Dibuja desde aquí');
  $('intro').textContent = L('Questo dispositivo diventa la tavoletta dell’editor grafico aperto nell’app sul computer.', 'This device becomes the drawing tablet for the graphics editor open in the app on your computer.', 'Este dispositivo se convierte en la tableta del editor gráfico abierto en la app del ordenador.');
  $('t-codice').textContent = L('Il codice che vedi sul computer', 'The code you see on the computer', 'El código que ves en el ordenador'); $('t-nome').textContent = L('Come si chiama questo dispositivo', 'What this device is called', 'Cómo se llama este dispositivo');
  $('collega').textContent = L('Collega', 'Connect', 'Conectar'); $('a-privacy').textContent = L('Privacy e sicurezza', 'Privacy and security', 'Privacidad y seguridad');
  $('t-privacy').textContent = L('I tratti vanno dritti al computer, cifrati: noi non possiamo vederli.', 'Your strokes go straight to the computer, encrypted: we cannot see them.', 'Los trazos van directos al ordenador, cifrados: nosotros no podemos verlos.');
  $('nome').value ||= memoria().nome || diSerie(); $('campo-codice').hidden = !!TOKEN && !testo && location.pathname !== '/tavoletta';
  $('tav').hidden = true; $('entra').hidden = false; document.body.className = 'centrata'; dici(testo, !!testo);
}
async function entra() {
  const nome = $('nome').value.trim() || diSerie(), codice = $('codice').value.replace(/\D/g, ''), col = $('campo-codice').hidden;
  if (!col && codice.length !== 6) { dici(L('Il codice ha sei cifre.', 'The code has six digits.', 'El código tiene seis cifras.'), true); $('codice').focus(); return; }
  $('collega').disabled = true; dici(L('Collego…', 'Connecting…', 'Conectando…'));
  try {
    S.io = { ...await api('entra', { nome, ...(col ? { token: TOKEN } : { codice }) }), nome }; ricorda({ ...memoria(), ...S.io, nome });
    if (!col) S.segreto = ''; history.replaceState(null, '', '/tavoletta' + location.search); await avvia();
  } catch (e) { if (e.stato === 404 && col) { $('campo-codice').hidden = false; history.replaceState(null, '', '/tavoletta' + location.search); } dici(e.message, true); }
  $('collega').disabled = false;
}

async function avvia() {
  $('entra').hidden = true; $('tav').hidden = false; document.body.className = 'in-tav'; dici('');
  const tunnel = tunnelTelefono({ deposito: creaDeposito(), canale: S.io.canale, id: S.io.id });
  if (S.segreto) { await tunnel.impara({ segreto: S.segreto, via: 'qr' }); S.segreto = ''; }
  S.camera = creaCameraRemota({
    soloDati: true, tunnel, chiediIce: () => api('ice', chi()), trasporto: { manda: (tipo, dati) => api('segnale', { ...chi(), tipo, dati }).catch(() => {}) }, suMessaggio,
    suStato: (st) => { const era = S.canale; S.rete = st.rete; S.canale = st.canale; if (st.canale && !era) { S.attese = []; lascia(); manda({ t: 'info' }); } vesti(); },
  });
  vesti(); ascolta(); sveglio();
}
function ascolta() {
  S.flusso?.chiudi();
  S.flusso = window.SB_FLUSSO.apri(async () => { try { return '/api/tavoletta/eventi?b=' + encodeURIComponent((await api('biglietto', chi())).biglietto); } catch (e) { if (e.stato === 401) dimenticato(); throw e; } }, {
    silenzio: 75000,
    suMessaggio: (m) => {
      let x; try { x = JSON.parse(m.data); } catch { return; } const d = x.d || {};
      if (x.e === 'pronto') { S.regia = !!d.regia; S.camera.regiaPresente(S.regia, d.giro); vesti(); } else if (x.e === 'regia') { S.regia = !!d.c; S.camera.regiaPresente(S.regia, d.giro); vesti(); }
      else if (x.e === 'segnale') S.camera.segnale(d); else if (x.e === 'tolto') dimenticato(true);
      else if (x.e === 'altrove') fuori(L('La tavoletta è aperta in un’altra scheda di questo dispositivo.', 'The drawing tablet is open in another tab on this device.', 'La tableta está abierta en otra pestaña de este dispositivo.'));
      else if (x.e === 'troppi') fuori(L('All’editor ci sono già tutti i dispositivi che può tenere: staccane uno dal computer.', 'The editor already has as many devices as it can hold: disconnect one from the computer.', 'El editor ya tiene todos los dispositivos que admite: desconecta uno desde el ordenador.'));
    },
  });
}
function fuori(testo) { S.flusso?.chiudi(); S.flusso = null; S.camera?.chiudi(); S.camera = null; S.canale = false; S.stato = S.foglio = null; porta(testo); }
function dimenticato(subito) {
  if (!subito && S.canale) { S.flusso?.chiudi(); S.flusso = null; return; }
  const { nome } = memoria(); ricorda({ nome }); fuori(L('Questo dispositivo è stato staccato: inquadra di nuovo il QR nell’editor, o scrivi il codice.', 'This device was disconnected: scan the editor’s QR code again, or type the code.', 'Este dispositivo se ha desconectado: vuelve a escanear el QR del editor o escribe el código.'));
}
async function sveglio() { try { if (document.visibilityState === 'visible') S.luce = await navigator.wakeLock?.request('screen'); } catch (e) { void e; } }
document.addEventListener('visibilitychange', () => { if (S.camera) sveglio(); });

const manda = (m) => !!S.camera?.manda(m);
let arrivo = null;
async function suMessaggio(m) {
  if (m.t === 'avviso') avviso(String(m.testo || ''));
  else if (m.t === 'stato') { const w = S.stato?.w, h = S.stato?.h; S.stato = m.aperto ? m : null; if (!m.aperto) S.foglio = null; else if (m.w !== w || m.h !== h) { S.vista.adatta = true; } vesti(); disegna(); }
  else if (m.t === 'foglio') {
    if (m.i === 0) arrivo = { id: m.id, dati: [] }; if (arrivo?.id !== m.id || arrivo.dati.length !== m.i) { arrivo = null; return; }
    arrivo.dati.push(m.dati); if (arrivo.dati.length < m.quanti) return;
    const b = atob(arrivo.dati.join('')), u = new Uint8Array(b.length); arrivo = null; for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    const img = await createImageBitmap(new Blob([u], { type: 'image/webp' })); S.nuovo?.img.close(); S.nuovo = { img, fatto: m.fatto, w: m.w, h: m.h }; if (!vivo) cambiaFoglio();
  }
}

const tela = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const butta = (...c) => { for (const x of c) if (x) x.width = x.height = 0; };
function cambiaFoglio() {
  const u = S.nuovo; if (!u) return; S.nuovo = null; const c = tela(u.img.width, u.img.height); c.getContext('2d').drawImage(u.img, 0, 0); u.img.close(); butta(S.foglio);
  S.foglio = c; S.k = c.width / u.w; S.attese = S.attese.filter((t) => t.n > u.fatto); for (const t of S.attese) { const v = apri(t.con); if (v) { for (const p of t.punti) v.va(...p); v.chiudi(); } }
  if (S.vista.adatta) adatta(); vesti(); disegna();
}
S.attese = [];

function apri(con) {
  const b = S.foglio; if (!b || !con?.px) return null; const k = S.k, forza = con.forza / 100, m = con.px * k; let fonte = null, colpo;
  if (con.arnese === 'pennello') colpo = creaColpo({ base: b, modo: 'colore', pennello: con.pennello, colore: con.colore, forza, morbido: con.morbido });
  else if (con.arnese === 'gomma') colpo = creaColpo({ base: b, modo: 'gomma', pennello: 'pennarello', forza, morbido: con.morbido });
  else if (con.arnese === 'cerotto') colpo = creaColpo({ base: b, modo: 'colore', pennello: 'pennarello', colore: '#ff4fa3', forza: .5, chiuso: true });
  else if (con.arnese !== 'ritocco') return null;
  else if (con.ritocco === 'sbava') colpo = creaSbava({ base: b, misura: m, forza: .35 + forza * .6 });
  else colpo = creaColpo({ base: b, modo: 'sorgente', sorgente: fonte = ritoccata(b, con.ritocco), pennello: 'aerografo', forza: Math.min(1, forza * 1.4), chiuso: true });
  const filo = creaTratto({ misura: m, pennello: con.arnese === 'pennello' ? con.pennello : con.arnese === 'ritocco' && con.ritocco !== 'sbava' ? 'aerografo' : 'pennarello' }), dai = (l) => { if (l.length) colpo.timbra(l); };
  return { esito: colpo.esito, va: (x, y, f) => dai(filo.va(x * k, y * k, f)), chiudi() { dai(filo.fine()); butta(colpo.strato, fonte, b); S.foglio = colpo.esito; }, lascia: () => butta(colpo.strato, fonte, colpo.esito) };
}

const scena = $('scena'), quadro = $('quadro');
let giro = 0, sopra = null, scacchi = null;
function adatta() { const d = S.stato; if (!d) return; const w = scena.clientWidth, h = scena.clientHeight, z = Math.min((w - 24) / d.w, (h - 24) / d.h); S.vista = { x: (w - d.w * z) / 2, y: (h - d.h * z) / 2, z, adatta: true }; }
const disegna = () => { giro ||= requestAnimationFrame(dipingi); };
function dipingi() {
  giro = 0; const d = S.stato, r = devicePixelRatio || 1, W = Math.round(scena.clientWidth * r), H = Math.round(scena.clientHeight * r), x = quadro.getContext('2d'); if (!W || !H) return;
  if (quadro.width !== W || quadro.height !== H) { quadro.width = W; quadro.height = H; } else x.clearRect(0, 0, W, H);
  if (!d || !S.foglio) return; const v = S.vista, q = [v.x, v.y, d.w * v.z, d.h * v.z]; x.setTransform(r, 0, 0, r, 0, 0);
  if (!scacchi) { scacchi = tela(16, 16); const s = scacchi.getContext('2d'); s.fillStyle = '#fff'; s.fillRect(0, 0, 16, 16); s.fillStyle = '#e3e0da'; s.fillRect(0, 0, 8, 8); s.fillRect(8, 8, 8, 8); }
  x.fillStyle = x.createPattern(scacchi, 'repeat'); x.fillRect(...q); x.imageSmoothingEnabled = v.z * r < 3; x.imageSmoothingQuality = 'high'; x.drawImage(vivo?.v?.esito || S.foglio, ...q);
  if (sopra && d.px) { x.beginPath(); x.arc(sopra[0], sopra[1], Math.max(2, d.px * v.z / 2), 0, Math.PI * 2); x.lineWidth = 3; x.strokeStyle = '#ffffffb0'; x.stroke(); x.lineWidth = 1.2; x.strokeStyle = '#000000c0'; x.stroke(); }
}
new ResizeObserver(() => { if (S.vista.adatta) adatta(); disegna(); }).observe(scena);

let vivo = null, gesto = null, coda = [], invio = 0;
const dita = new Map();
const qui = (ev) => { const r = quadro.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
const sulFoglio = ([x, y]) => [(x - S.vista.x) / S.vista.z, (y - S.vista.y) / S.vista.z].map((n) => Math.round(n * 100) / 100);
function spedisci() { invio = 0; if (!vivo || !coda.length) return; manda({ t: 'tratto', f: vivo.detto ? 'va' : 'giu', n: vivo.n, p: coda }); vivo.detto = true; coda = []; }
function passa(ev, d) { const f = Math.round(vivo.preme({ tipo: ev.pointerType, forza: ev.pressure, x: ev.clientX, y: ev.clientY, t: ev.timeStamp, pennello: d.arnese === 'pennello' ? d.pennello : '' }) * 1000) / 1000, p = [...sulFoglio(qui(ev)), f]; vivo.punti.push(p); coda.push(p); vivo.v?.va(...p); invio ||= requestAnimationFrame(spedisci); }
function comincia(ev) { const con = S.stato; vivo = { id: ev.pointerId, n: ++S.n, con, preme: creaPressione(), punti: [], v: apri(con), detto: false }; passa(ev, con); disegna(); }
function finisci() { const t = vivo; spedisci(); manda({ t: 'tratto', f: 'su', n: t.n }); t.v?.chiudi(); vivo = null; S.attese.push({ n: t.n, con: t.con, punti: t.punti }); if (S.nuovo) cambiaFoglio(); disegna(); }
function lascia() { if (!vivo) return; if (vivo.detto) manda({ t: 'tratto', f: 'no', n: vivo.n }); vivo.v?.lascia(); vivo = null; coda = []; if (S.nuovo) cambiaFoglio(); disegna(); }
const centro = () => { const p = [...dita.values()], x = p.reduce((s, q) => s + q[0], 0) / p.length, y = p.reduce((s, q) => s + q[1], 0) / p.length; return { x, y, l: p.length > 1 ? p.reduce((s, q) => s + Math.hypot(q[0] - x, q[1] - y), 0) / p.length : 0 }; };
const prendi = () => { gesto = { ...(gesto || { da: performance.now(), mosso: 0, massimo: 0 }), c: centro() }; gesto.massimo = Math.max(gesto.massimo, dita.size); };

quadro.addEventListener('pointerdown', (ev) => {
  if (!S.stato || !S.foglio || !S.canale) return; ev.preventDefault(); chiudiScelte(); quadro.setPointerCapture(ev.pointerId); const p = qui(ev);
  if (ev.pointerType === 'touch') {
    dita.set(ev.pointerId, p); if (vivo?.tipo === 'pen') return;
    if (S.penna || dita.size > 1 || gesto) { lascia(); S.tocca = null; prendi(); return; }
  } else if (ev.button > 0) return;
  else if (ev.pointerType === 'pen') { if (!S.penna) { S.penna = true; ricorda({ ...memoria(), penna: true }); } lascia(); gesto = null; }
  if (A_TOCCO.includes(S.stato.arnese)) { S.tocca = { id: ev.pointerId, p }; return; }
  if (!vivo) { comincia(ev); vivo.tipo = ev.pointerType; }
});
quadro.addEventListener('pointermove', (ev) => {
  const p = qui(ev); if (dita.has(ev.pointerId)) dita.set(ev.pointerId, p);
  if (ev.pointerType !== 'touch') { sopra = p; disegna(); }
  if (vivo?.id === ev.pointerId) { const l = ev.getCoalescedEvents?.() || []; for (const e of l.length ? l : [ev]) passa(e, vivo.con); disegna(); return; }
  if (!gesto || !dita.has(ev.pointerId) || vivo) return;
  const a = gesto.c, b = centro(), v = S.vista, z = a.l && b.l ? Math.min(32, Math.max(.02, v.z * b.l / a.l)) : v.z, k = z / v.z; gesto.mosso += Math.hypot(b.x - a.x, b.y - a.y) + Math.abs(b.l - a.l); gesto.c = b;
  if (gesto.mosso > 8) { S.vista = { x: b.x - (a.x - v.x) * k, y: b.y - (a.y - v.y) * k, z, adatta: false }; disegna(); }
});
function alza(ev) {
  const annullato = ev.type === 'pointercancel'; dita.delete(ev.pointerId); if (ev.pointerType !== 'touch') { sopra = null; disegna(); }
  if (vivo?.id === ev.pointerId) { if (annullato) lascia(); else finisci(); return; }
  if (S.tocca?.id === ev.pointerId) { const { p } = S.tocca; S.tocca = null; if (!annullato) manda({ t: 'tocca', p: [[...sulFoglio(p), 1]] }); return; }
  if (!gesto) return; if (dita.size) { gesto.c = centro(); return; }
  const g = gesto; gesto = null; if (!annullato && g.mosso < 12 && performance.now() - g.da < 350) { if (g.massimo === 2) manda({ t: 'fai', v: 'annulla' }); else if (g.massimo === 3) manda({ t: 'fai', v: 'rifai' }); }
}
quadro.addEventListener('pointerup', alza); quadro.addEventListener('pointercancel', alza);
quadro.addEventListener('pointerleave', (ev) => { if (ev.pointerType !== 'touch') { sopra = null; disegna(); } });
for (const gesti of ['touchstart', 'touchmove', 'gesturestart', 'dblclick', 'contextmenu']) quadro.addEventListener(gesti, (ev) => ev.preventDefault(), { passive: false });
quadro.addEventListener('wheel', (ev) => { ev.preventDefault(); const [x, y] = qui(ev), v = S.vista, z = Math.min(32, Math.max(.02, v.z * Math.exp(-ev.deltaY * .002))), k = z / v.z; S.vista = { x: x - (x - v.x) * k, y: y - (y - v.y) * k, z, adatta: false }; disegna(); }, { passive: false });

const scritto = new WeakMap(), metti = (el, h) => { if (scritto.get(el) !== h) { scritto.set(el, h); el.innerHTML = h; } };
const tasto = (dati, nome, dentro, extra = '') => `<button type="button" ${dati} aria-label="${esc(nome)}" title="${esc(nome)}"${extra}>${dentro}</button>`;
let tiene = '';
function vesti() {
  const d = S.stato;
  $('velo').textContent = ['daconfermare', 'sconosciuta'].includes(S.rete) ? L('Il computer non riconosce più questo dispositivo. Staccalo con la X e inquadra di nuovo il QR.', 'The computer no longer recognizes this device. Disconnect it with the X and scan the QR code again.', 'El ordenador ya no reconoce este dispositivo. Desconéctalo con la X y vuelve a escanear el QR.')
    : S.canale ? (d ? (S.foglio ? '' : L('Arriva il foglio…', 'The canvas is on its way…', 'Llega el lienzo…')) : L('Apri una grafica nell’app, sul computer: compare qui.', 'Open a design in the app on your computer: it shows up here.', 'Abre un diseño en la app del ordenador: aparece aquí.'))
      : !S.regia ? L('Apri l’editor grafico nell’app, sul computer.', 'Open the graphics editor in the app on your computer.', 'Abre el editor gráfico en la app del ordenador.')
        : S.rete === 'bloccata' ? L('Non trovo il computer. Controlla che i due dispositivi siano sulla stessa Wi-Fi.', 'Can’t find the computer. Check that both devices are on the same Wi-Fi.', 'No encuentro el ordenador. Comprueba que los dos dispositivos estén en la misma Wi-Fi.') : L('Mi collego al computer…', 'Connecting to the computer…', 'Conectando con el ordenador…');
  metti($('testa'), tasto('data-fai="annulla"', L('Annulla', 'Undo', 'Deshacer'), ICO.annulla, d?.annulla ? '' : ' disabled') + tasto('data-fai="rifai"', L('Rifai', 'Redo', 'Rehacer'), ICO.rifai, d?.rifai ? '' : ' disabled') + `<b>${esc(d?.nome || '')}</b>` + tasto('data-qui="adatta"', L('Tutto il foglio', 'Whole canvas', 'Todo el lienzo'), ICO.adatta, d ? '' : ' disabled') + tasto('data-qui="esci"', L('Stacca questo dispositivo', 'Disconnect this device', 'Desconectar este dispositivo'), ICO.esci));
  metti($('arnesi'), d ? Object.entries(TITOLI).map(([k, n]) => tasto(`data-arnese="${k}"`, n, ICO_ARNESI[k], ` aria-pressed="${d.arnese === k}"`)).join('') + `<button type="button" class="tav-tinta" data-qui="colore" style="--c:${esc(d.colore)}" aria-label="${L('Colore', 'Color', 'Color')}" aria-expanded="${S.pannello === 'colore'}"></button>` : '');
  if (!tiene) metti($('corse'), d ? [['misura', L('Grandezza', 'Size', 'Tamaño'), d.misura, `${Math.round(d.px)} px`], ['forza', L('Forza', 'Strength', 'Fuerza'), d.forza, d.forza + '%']].filter((c) => c[2] !== null && c[2] !== undefined).map(([k, n, v, dice]) => `<label><span>${n}</span><output>${dice}</output><input type="range" data-opz="${k}" min="${k === 'forza' ? 1 : 0}" max="100" value="${v}"></label>`).join('') : '');
  else { const c = $('corse').querySelector(`[data-opz="${tiene}"]`); if (c && d) c.previousElementSibling.textContent = tiene === 'misura' ? `${Math.round(d.px)} px` : d.forza + '%'; }
  const p = d && S.pannello, s = $('scelte'); s.hidden = !p; if (!p) return;
  if (p === 'colore') { if (!s.querySelector('input:focus')) { metti(s, `<div class="tav-tinte">${[...new Set([d.colore, ...d.colori])].slice(0, 18).map((c) => `<button type="button" class="tav-tinta" data-tinta="${esc(c)}" style="--c:${esc(c)}" aria-label="${esc(c)}" aria-pressed="${c === d.colore}"></button>`).join('')}</div><label class="tav-altro"><span>${L('Un altro colore', 'Another color', 'Otro color')}</span><input type="color" data-opz="colore" value="${esc(d.colore)}"></label>`); s.querySelector('input').value = d.colore; } }
  else metti(s, `<div class="tav-voci">${Object.entries(VOCI[p]).map(([k, n]) => `<button type="button" data-voce="${k}" aria-pressed="${d[p] === k}">${n}</button>`).join('')}</div>`);
}
function chiudiScelte() { if (S.pannello) { S.pannello = ''; vesti(); } }
$('tav').addEventListener('click', async (ev) => {
  const b = ev.target.closest('button'); if (!b) return; const { fai, qui: cosa, arnese, voce, tinta } = b.dataset;
  if (fai) manda({ t: 'fai', v: fai });
  else if (arnese) { const gia = S.stato.arnese === arnese; S.pannello = gia && VOCI[arnese] && S.pannello !== arnese ? arnese : ''; if (!gia) manda({ t: 'arnese', v: arnese }); vesti(); }
  else if (voce) { manda({ t: 'opz', k: S.pannello, v: voce }); chiudiScelte(); }
  else if (tinta) { manda({ t: 'opz', k: 'colore', v: tinta }); chiudiScelte(); }
  else if (cosa === 'colore') { S.pannello = S.pannello === 'colore' ? '' : 'colore'; vesti(); }
  else if (cosa === 'adatta') { adatta(); disegna(); }
  else if (cosa === 'esci') { const c = chi(), { nome } = memoria(); ricorda({ nome }); fuori(''); $('campo-codice').hidden = false; api('esci', c).catch(() => {}); }
});
$('tav').addEventListener('input', (ev) => { const k = ev.target.dataset.opz; if (!k) return; if (k !== 'colore') tiene = k; manda({ t: 'opz', k, v: k === 'colore' ? ev.target.value : Number(ev.target.value) }); });
$('tav').addEventListener('change', (ev) => { if (tiene) { tiene = ''; setTimeout(vesti, 150); } });
$('collega').addEventListener('click', entra);
for (const c of [$('codice'), $('nome')]) c.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') entra(); });

const m = memoria(); S.penna = !!m.penna;
if (!TOKEN && m.id) { S.io = m; porta(); avvia(); } else porta();
window.SB_VERSIONE?.registra({ modo: 'pannello', fonte: '/api/cam/versione', lingua: () => document.documentElement.lang, posto: () => 'sopra', inUso: () => !!S.canale });
export const prova = { S, manda };
