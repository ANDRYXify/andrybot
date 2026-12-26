// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import { creaRegiaRemota } from './studio-remoti.js';
import { creaDeposito, segretoNuovo, tunnelRegia } from './tunnel.js';

const PEZZO = 48000, LATO = 2048, ARNESI = ['pennello', 'gomma', 'secchio', 'pipetta', 'cerotto', 'ritocco'], A_TOCCO = ['secchio', 'pipetta'];
const JSONE = { 'Content-Type': 'application/json' };

export function creaTavoletta({ L, esc, chi, qr, arnesi, disegna, doc, colori, puo, volta, suCambio }) {
  let regia = null, tunnel = null, flusso = null, nome = '', invito = null, riquadro = null, orologio = 0, tratto = null, visto = null, detto = '', giro = 0, manda = false;
  const fatti = new Map(), segna = (v, m) => { fatti.set(v.id, n(m.n, 0, 1e9)); visto = null; aggiorna(); };
  const pronti = () => [...(regia?.remoti.values() || [])].filter((v) => v.stato === 'collegato' && v.dc?.readyState === 'open');
  const chiedi = async (via, corpo) => { const r = await fetch('/api/tavolo/' + via, { method: corpo ? 'POST' : 'GET', credentials: 'same-origin', cache: 'no-store', headers: corpo ? JSONE : {}, body: corpo && JSON.stringify(corpo) }), d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.errore || L('Non riesco a collegarmi al sito. Riprova.', 'Can’t reach the site. Try again.', 'No consigo conectarme al sitio. Inténtalo de nuevo.')); return d; };

  function ascolta() {
    if (flusso) return;
    tunnel ||= tunnelRegia({ deposito: creaDeposito(), canale: chi() });
    nome ||= [...crypto.getRandomValues(new Uint8Array(12))].map((b) => (b % 36).toString(36)).join('');
    regia ||= creaRegiaRemota({ tunnel, ponte: () => false, chiediIce: () => chiedi('ice'), trasporto: { manda: (a, tipo, dati) => chiedi('segnale', { r: nome, a, tipo, dati }).catch(() => {}) }, suMessaggio, suCambio: cambiato });
    flusso = window.SB_FLUSSO.apri(() => `/api/tavolo/eventi?r=${nome}`, { silenzio: 75000, suMessaggio: (m) => { let x; try { x = JSON.parse(m.data); } catch { return; } const d = x.d || {}; if (x.e === 'presenza') { regia.presenza(d); if (d.collegato && invito) { invito = null; } mostra(); } else if (x.e === 'segnale') regia.segnale(d); else if (x.e === 'altrove') stacca(); } });
  }
  function stacca() { flusso?.chiudi(); flusso = null; regia?.chiudi?.(); regia = null; tratto = null; mostra(); suCambio(); }
  let erano = 0;
  function cambiato() { const n = pronti().length; if (n !== erano) { if (n > erano) { visto = null; detto = ''; if (!ARNESI.includes(arnesi.ora()) && doc()) arnesi.prendi('pennello'); aggiorna(); } erano = n; suCambio(); } mostra(); }

  const n = (v, a, b) => (Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : a);
  function suMessaggio(v, m) {
    const d = doc(); if (m.t === 'info') { fatti.delete(v.id); visto = null; detto = ''; aggiorna(); return; } if (!d) return;
    const punti = () => (Array.isArray(m.p) ? m.p.slice(0, 600) : []).filter(Array.isArray).map(([x, y, f]) => [n(x, -d.w * 2, d.w * 3), n(y, -d.h * 2, d.h * 3), n(f, 0, 1)]);
    if (m.t === 'tratto') {
      if (m.f === 'giu') { if (tratto) arnesi.penna.alza(tratto.v); const p = punti(); tratto = null; if (!p.length) return; if (!ARNESI.includes(arnesi.ora())) arnesi.prendi('pennello'); const colpo = arnesi.penna.parti(...p[0]); if (colpo) { tratto = { id: v.id, v: colpo }; for (const x of p.slice(1)) colpo.va(...x); } else segna(v, m); }
      else if (tratto?.id !== v.id) { if (m.f === 'su') segna(v, m); }
      else if (m.f === 'va') for (const x of punti()) tratto.v.va(...x);
      else { const t = tratto.v; tratto = null; if (m.f === 'su') arnesi.penna.alza(t); else arnesi.penna.annulla(); segna(v, m); }
    } else if (tratto) return;
    else if (m.t === 'arnese' && ARNESI.includes(m.v)) arnesi.prendi(m.v);
    else if (m.t === 'opz') arnesi.penna.imposta(String(m.k), m.v);
    else if (m.t === 'tocca' && A_TOCCO.includes(arnesi.ora())) { const [p] = punti(); if (p) arnesi.penna.tocca(p[0], p[1]); }
    else if (m.t === 'fai' && (m.v === 'annulla' || m.v === 'rifai')) volta(m.v);
    aggiorna();
  }

  function aggiorna() { if (!giro && pronti().length) giro = setTimeout(passa, 30); }
  async function passa() {
    giro = 0; const chi = pronti(), d = doc(); if (!chi.length) return;
    const p = d && arnesi.penna.stato(), s = JSON.stringify({ t: 'stato', aperto: !!d, ...(d ? { w: d.w, h: d.h, nome: d.nome, colori: colori(), ...puo(), ...p } : {}) });
    if (s !== detto) { detto = s; for (const v of chi) regia.manda(v.id, JSON.parse(s)); }
    if (!d || manda || tratto || visto === d) return;
    if (chi.some((v) => v.dc.bufferedAmount > 2e6)) { giro = setTimeout(passa, 80); return; }
    manda = true; visto = d; const fino = new Map(fatti);
    try {
      const c = document.createElement('canvas'); disegna(c, Math.min(2, LATO / Math.max(d.w, d.h)));
      const b = await new Promise((ok) => c.toBlob(ok, 'image/webp', .9)), dati = await new Promise((ok) => { const l = new FileReader(); l.onload = () => ok(String(l.result).split(',')[1]); l.readAsDataURL(b); }), quanti = Math.ceil(dati.length / PEZZO), id = ++fogli;
      for (let i = 0; i < quanti; i++) for (const v of pronti()) regia.manda(v.id, { t: 'foglio', id, i, quanti, fatto: fino.get(v.id) || 0, w: d.w, h: d.h, dati: dati.slice(i * PEZZO, (i + 1) * PEZZO) });
    } finally { manda = false; } if (doc() !== visto) aggiorna();
  }
  let fogli = 0;

  async function invita() {
    ascolta(); const segreto = segretoNuovo(); await tunnel.aspetta(segreto); const i = await chiedi('invito', {}); invito = { ...i, url: `${i.url}#k=${segreto}` };
    clearInterval(orologio); orologio = setInterval(() => { if (!invito || invito.scade <= Date.now()) { invito = null; clearInterval(orologio); mostra(); } }, 5000);
  }
  function mostra(errore = '') {
    if (!riquadro?.matches?.(':popover-open')) return; const chi = [...(regia?.remoti.values() || [])].filter((v) => v.collegato || v.stato === 'collegato');
    riquadro.innerHTML = `<h2>${L('Disegna da iPad, tablet o telefono', 'Draw from an iPad, tablet or phone', 'Dibuja desde un iPad, una tableta o un teléfono')}</h2>`
      + chi.map((v) => `<p class="tv-dispositivo"><span>${esc(v.nome)}</span><small>${v.stato === 'collegato' ? L('collegato', 'connected', 'conectado') : L('si collega…', 'connecting…', 'conectando…')}</small><button type="button" class="btn secondario mini" data-stacca="${esc(v.id)}">${L('Stacca', 'Disconnect', 'Desconectar')}</button></p>`).join('')
      + (errore ? `<p role="alert">${esc(errore)}</p>` : '')
      + (invito ? `<div class="tv-qr" role="img" aria-label="${L('Codice QR per collegare il dispositivo', 'QR code to connect the device', 'Código QR para conectar el dispositivo')}">${qr(invito.url)}</div><p>${L('Inquadralo con la fotocamera del dispositivo. Dev’essere sulla stessa <span>Wi-Fi</span> di questo computer.', 'Scan it with the device’s camera. It must be on the same <span>Wi-Fi</span> as this computer.', 'Escanéalo con la cámara del dispositivo. Tiene que estar en la misma <span>Wi-Fi</span> que este ordenador.')}</p><p class="tv-nota">${L('Senza fotocamera apri', 'No camera? Open', 'Sin cámara, abre')} <b>${esc(location.host)}/tavoletta</b> ${L('e scrivi', 'and type', 'y escribe')} <b class="tv-codice">${esc(invito.codice.slice(0, 3))} ${esc(invito.codice.slice(3))}</b></p>`
        : `<div class="tv-fila"><button type="button" class="btn ${chi.length ? 'secondario ' : ''}mini" data-invita>${chi.length ? L('Collega un altro', 'Connect another', 'Conectar otro') : L('Mostra il QR', 'Show the QR', 'Mostrar el QR')}</button></div>`);
  }
  return {
    collegati: () => pronti().length, cambiato: () => aggiorna(), avvisa(testo) { for (const v of pronti()) regia.manda(v.id, { t: 'avviso', testo: String(testo) }); },
    async apri(tasto) {
      if (!riquadro?.isConnected) {
        riquadro = Object.assign(document.createElement('div'), { className: 'tv-tavoletta', popover: 'auto' }); tasto.closest('.tv').append(riquadro);
        riquadro.addEventListener('click', async (ev) => { const b = ev.target.closest('button'); if (!b) return; try { if (b.dataset.stacca) { await chiedi('togli/' + b.dataset.stacca, {}); regia?.togli(b.dataset.stacca); cambiato(); } else await invita(); mostra(); } catch (e) { mostra(e.message); } });
      }
      const r = tasto.getBoundingClientRect(); riquadro.style.top = r.bottom + 6 + 'px'; riquadro.style.right = Math.max(8, innerWidth - r.right) + 'px'; riquadro.togglePopover(); if (!riquadro.matches(':popover-open')) return;
      if (!pronti().length && !invito) { mostra(); try { await invita(); } catch (e) { mostra(e.message); return; } } mostra();
    },
    prova: { pronti, invito: () => invito },
  };
}
