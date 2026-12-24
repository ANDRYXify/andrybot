// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live

(function () {
  var B = document.getElementById('cp');
  if (!B) return;
  var login = B.getAttribute('data-login') || '';
  var lingua = B.getAttribute('data-lingua') || 'it';
  var canale = B.getAttribute('data-canale') || login;
  function leggiJson(k, d) { try { return JSON.parse(B.getAttribute(k) || '') || d; } catch (e) { return d; } }
  var T = leggiJson('data-t', {});
  var P = leggiJson('data-parola', {});
  var io = leggiJson('data-io', null);
  var accesso = B.getAttribute('data-accesso') === '1';
  var accessoKick = B.getAttribute('data-accesso-kick') === '1';
  var base = '/u/' + encodeURIComponent(login) + '/colpo';
  var memo = 'sb-colpo:' + login;
  var QUADRO_L = 1920, QUADRO_A = 1080;
  function $(id) { return document.getElementById(id); }
  var strato = $('cp-mira');

  var dati = null, scheda = 'compra', scelta = null, azione = '', buonoSel = 0, punto = null, mira = null;
  var giro = null, conto = null, attesaFino = 0, filtro = '';
  var saldoBit = null, saldoMonete = null, scadonoBit = null, zainoMio = null;
  var misure = {};

  function riempi(s, v) {
    var x = {}, k;
    for (k in P) x[k] = P[k];
    for (k in (v || {})) x[k] = v[k];
    return String(s || '').replace(/\{(\w+)\}/g, function (m, c) { return c in x ? x[c] : m; });
  }
  function el(tag, cls, testo) { var x = document.createElement(tag); if (cls) x.className = cls; if (testo != null) x.textContent = testo; return x; }
  function tasto(testo, cls, fare) { var b = el('button', 'cp-b' + (cls ? ' ' + cls : ''), testo); b.type = 'button'; if (fare) b.onclick = fare; return b; }
  function vd() { return io && io.piattaforma === 'kick' ? 'kicks' : 'bit'; }
  function tv(k, bitKey) { return vd() === 'kicks' ? (T.k || {})[k] : T[bitKey]; }
  function pewOn() { return !!(dati && (vd() === 'kicks' ? dati.kicksPew : dati.bitPew)); }
  function moneta() { return (dati && dati.moneta) || ''; }
  function numero(n) { try { return new Intl.NumberFormat(lingua).format(n); } catch (e) { return String(n); } }
  function prezzo(cent) {
    var v = (dati && dati.valuta) || 'EUR';
    try { return new Intl.NumberFormat(lingua, { style: 'currency', currency: v }).format(cent / 100); } catch (e) { return (cent / 100).toFixed(2) + ' ' + v; }
  }
  function chiedi(via, corpo) {
    var o = { headers: { Accept: 'application/json' }, credentials: 'same-origin' };
    if (corpo) { o.method = 'POST'; o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(corpo); }
    return fetch(base + via, o).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j._stato = r.status; return j; }); });
  }
  function ricorda(id) { try { if (id) sessionStorage.setItem(memo, id); else sessionStorage.removeItem(memo); } catch (e) { return; } }
  function motivo(r) {
    var m = (T.motivi || {})[r && (r.motivo || r.errore)] || (T.motivi || {}).codice || '';
    return riempi(m, { n: r && r.fraSec ? r.fraSec : '', saldo: numero((r && r.saldo) || 0), serve: numero((r && r.serve) || 0), massimo: numero((r && r.massimo) || 0) });
  }
  function voceDi(id) {
    var v = null;
    ((dati && dati.voci) || []).forEach(function (x) { if (x.id === id) v = x; });
    return v;
  }
  function inVista(x) {
    if (!x) return;
    var r = x.getBoundingClientRect();
    if (r.top >= 0 && r.bottom <= innerHeight) return;
    var ridotto = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    x.scrollIntoView({ block: 'nearest', behavior: ridotto ? 'auto' : 'smooth' });
  }

  var detto = { testo: '', tipo: '' };
  function dice(testo, tipo) { detto = { testo: testo || '', tipo: tipo || '' }; scriviDetto(); }
  function scriviDetto() {
    var d = $('cp-dice');
    var t = detto.testo || istruzione();
    d.textContent = t;
    d.className = 'cp-dice' + (detto.testo && detto.tipo ? ' ' + detto.tipo : '') + (!detto.testo && perche() ? ' ko' : '');
  }

  function quanti(voce) {
    var n = 0;
    (zainoMio || []).forEach(function (x) { if (x.voce === voce && !x.buono) n = x.quanti; });
    return n;
  }
  function puntiDi(v) { return ((v && v.buono) || {})[vd() === 'kicks' ? 'puntiKick' : 'punti'] || 0; }
  function copre(buono, v) { var p = puntiDi(v); return buono > 0 && p > 0 && p <= buono; }
  function buoniPer(v) {
    var n = 0;
    (zainoMio || []).forEach(function (x) { if (x.buono && copre(x.buono, v)) n += x.quanti; });
    return n;
  }
  function posseduti(v) { return quanti(v.id) + (buonoSel ? buoniPer(v) : 0); }
  function totaleMiei() { var n = 0; (zainoMio || []).forEach(function (x) { n += x.quanti; }); return n; }
  function zainoVisibile() { return !!(io && zainoMio); }
  function perDopo(v) { return !!(io && dati && dati.zaino && v && v.zaino && dati.flusso === 'zaino'); }

  function etichettaPrezzo(v) {
    var pz = (v && v.prezzi) || {}, w = vd();
    if (io && pz[w] > 0 && pewOn()) return riempi(w === 'kicks' ? (T.k || {}).prezzoN : T.bitN, { n: numero(pz[w]) });
    if (io && pz.monete > 0 && saldoMonete !== null) return riempi(T.moneteN, { n: numero(pz.monete), moneta: moneta() });
    if (pz.euro > 0 && (dati.mezzi || []).length) return prezzo(pz.euro);
    if (pz.monete > 0) return riempi(T.moneteN, { n: numero(pz.monete), moneta: moneta() });
    if (pz.bit > 0) return riempi(T.bitN, { n: numero(pz.bit) });
    if (pz.punti > 0) return riempi(T.puntiN, { n: numero(pz.punti) });
    if (pz.kicks > 0) return riempi((T.k || {}).prezzoN, { n: numero(pz.kicks) });
    if (pz.puntiKick > 0) return riempi((T.k || {}).puntiN, { n: numero(pz.puntiKick) });
    var m = (v.misti || [])[0];
    return m ? riempi(m.modo === 'bit' ? T.mistoBit : m.modo === 'kicks' ? (T.k || {}).misto : T.mistoPunti, { monete: numero(m.monete), moneta: moneta(), resto: numero(m.resto) }) : '';
  }

  function saldiPagabili(v, perComprare) {
    var pz = (v && v.prezzi) || {}, modi = [], w = vd();
    var con = perComprare ? ((dati.zaino && dati.zaino.con) || {}) : null;
    var puo = function (k) { return !con || !!con[k]; };
    if (puo(w) && pz[w] > 0 && pewOn() && saldoBit !== null) modi.push({ con: w, prezzo: riempi(w === 'kicks' ? (T.k || {}).prezzoN : T.bitN, { n: numero(pz[w]) }), basta: saldoBit >= pz[w], manca: riempi(w === 'kicks' ? (T.k || {}).prezzoN : T.bitN, { n: numero(Math.max(0, pz[w] - saldoBit)) }) });
    if (puo('monete') && pz.monete > 0 && saldoMonete !== null) modi.push({ con: 'monete', prezzo: riempi(T.moneteN, { n: numero(pz.monete), moneta: moneta() }), basta: saldoMonete >= pz.monete, manca: riempi(T.moneteN, { n: numero(Math.max(0, pz.monete - saldoMonete)), moneta: moneta() }) });
    (v.misti || []).forEach(function (x) {
      if (puo('misto') && x.modo === w && pewOn() && saldoBit !== null && saldoMonete !== null) {
        modi.push({ con: 'misto-' + w, prezzo: riempi(w === 'kicks' ? (T.k || {}).misto : T.mistoBit, { monete: numero(x.monete), moneta: moneta(), resto: numero(x.resto) }), basta: saldoMonete >= x.monete && saldoBit >= x.resto, manca: '' });
      }
    });
    return modi;
  }
  function altriModi(v, perComprare) {
    var pz = (v && v.prezzi) || {};
    var c = perComprare ? ((dati.zaino && dati.zaino.con) || {}) : { cheer: 1, regalo: 1, punti: 1, euro: 1, misto: 1, monete: 1 };
    return !!((c.cheer && pz.bit > 0) || (c.regalo && pz.kicks > 0) || (c.punti && ((pz.punti > 0 && v.premio) || (pz.puntiKick > 0 && v.premioKick))) || (c.euro && pz.euro > 0 && (dati.mezzi || []).length)
      || (c.misto && (v.misti || []).length) || (!perComprare && pz.monete > 0 && !io));
  }

  function puoComparire() { return !!(dati && dati.live && dati.overlay && !dati.pausa); }
  function protetto(x, y) { return ((dati && dati.zone) || []).some(function (z) { return x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h; }); }
  function perche() {
    if (!dati || !scelta || mira) return '';
    if (dati.pausa) return riempi((T.motivi || {}).pausa);
    if (azione === 'compra') return '';
    if (!dati.live) return riempi((T.motivi || {}).offline);
    if (!dati.overlay) return riempi((T.motivi || {}).overlay);
    if (punto && protetto(punto.x, punto.y)) return riempi((T.motivi || {}).protetta);
    if (attesaFino > Date.now()) return riempi(T.attendi, { n: Math.ceil((attesaFino - Date.now()) / 1000) });
    return '';
  }
  function istruzione() {
    if (!dati) return T.carico;
    if (!scelta) return riempi(T.scegli);
    var p = perche();
    if (p) return p;
    if (azione === 'compra') return riempi(T.perDopo);
    if (!punto) return T.tocca;
    return '';
  }
  function pronto() { return !!(azione !== 'compra' && scelta && punto && !perche() && !mira); }

  function stato() {
    var s = $('cp-stato');
    var vivo = dati && dati.live && dati.overlay;
    s.textContent = !dati ? T.carico : dati.pausa ? T.pausaStato : vivo ? T.inOnda : dati.live ? riempi(T.nonRiceve) : T.spenta;
    s.classList.toggle('vivo', !!vivo && !dati.pausa);
  }

  function media(v, cls) {
    var m;
    if (v.tipo === 'video') {
      m = document.createElement('video');
      m.muted = true; m.loop = true; m.autoplay = true; m.playsInline = true; m.preload = 'metadata';
      m.addEventListener('loadedmetadata', function () { misure[v.id] = { l: m.videoWidth, a: m.videoHeight }; ombra(); });
    } else {
      m = document.createElement('img');
      m.alt = ''; m.loading = 'lazy'; m.decoding = 'async';
      m.addEventListener('load', function () { misure[v.id] = { l: m.naturalWidth, a: m.naturalHeight }; ombra(); });
    }
    if (cls) m.className = cls;
    m.src = v.anteprima;
    return m;
  }

  function schede() {
    var miei = $('cp-tab-miei'), compra = $('cp-tab-compra');
    var n = totaleMiei();
    $('cp-miei-n').textContent = zainoVisibile() && n ? numero(n) : '';
    miei.hidden = !zainoVisibile() && !(dati && dati.zaino && (accesso || accessoKick));
    compra.setAttribute('aria-selected', scheda === 'compra' ? 'true' : 'false');
    miei.setAttribute('aria-selected', scheda === 'miei' ? 'true' : 'false');
    if (miei.hidden && scheda === 'miei') { scheda = 'compra'; schede(); }
  }
  $('cp-tab-compra').onclick = function () { scheda = 'compra'; buonoSel = 0; schede(); voci(); };
  $('cp-tab-miei').onclick = function () { scheda = 'miei'; schede(); voci(); };

  function categorie() {
    var box = $('cp-cat');
    var cat = (dati && dati.categorie) || [];
    if (filtro && !cat.some(function (c) { return c.id === filtro; })) filtro = '';
    box.textContent = '';
    box.hidden = cat.length < 2 || scheda !== 'compra';
    if (box.hidden) return;
    [{ id: '', nome: T.tutti }].concat(cat).forEach(function (c) {
      var b = el('button', '', c.nome || (T.cat || {})[c.id] || c.id);
      b.type = 'button';
      b.setAttribute('data-cat', c.id);
      b.setAttribute('aria-pressed', filtro === c.id ? 'true' : 'false');
      b.onclick = function () { filtro = c.id; voci(); };
      box.appendChild(b);
    });
  }

  function riquadro(v, miei) {
    var scatola = el('div', 'cp-voce-box');
    scatola.setAttribute('data-cat', v.categoria || '');
    scatola.setAttribute('data-voce', v.id);
    var b = el('button', 'cp-voce');
    b.type = 'button';
    b.setAttribute('data-voce', v.id);
    b.setAttribute('aria-pressed', scelta && scelta.id === v.id && (azione === 'zaino') === miei ? 'true' : 'false');
    var a = el('span', 'cp-anteprima');
    a.appendChild(media(v));
    b.appendChild(a);
    b.appendChild(el('b', '', v.nome));
    if (!miei) b.appendChild(el('span', 'cp-prezzo', etichettaPrezzo(v)));
    b.onclick = function () { scegli(v, miei); };
    scatola.appendChild(b);
    var n = miei ? posseduti(v) : quanti(v.id);
    if (n > 0) scatola.appendChild(el('span', 'cp-ne', '×' + numero(n)));
    if (v.prova && !miei) {
      var g = el('button', 'cp-vedi');
      g.type = 'button';
      g.setAttribute('data-vedi', v.id);
      g.setAttribute('aria-label', riempi(T.vediCome, { nome: v.nome }));
      g.title = T.vedi;
      g.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>';
      g.onclick = function () { prova(v, null); };
      scatola.appendChild(g);
    }
    return scatola;
  }

  function voci() {
    var box = $('cp-voci'), vuoto = $('cp-vuoto'), bx = $('cp-buono');
    box.textContent = '';
    bx.textContent = '';
    bx.hidden = true;
    categorie();
    if (!dati) return;
    var elenco = [];
    if (scheda === 'compra') {
      elenco = dati.voci.filter(function (v) { return !filtro || v.categoria === filtro; });
      vuoto.textContent = riempi(T.nessuno, { canale: canale });
      vuoto.hidden = dati.voci.length > 0;
      elenco.forEach(function (v) { box.appendChild(riquadro(v, false)); });
      return;
    }
    if (buonoSel) {
      bx.hidden = false;
      bx.appendChild(el('span', '', riempi(T.buonoScegli, { n: numero(buonoSel) })));
      bx.appendChild(tasto(T.buonoTutti, 'due piccolo', function () { buonoSel = 0; voci(); }));
      dati.voci.filter(function (v) { return copre(buonoSel, v); }).forEach(function (v) { box.appendChild(riquadro(v, true)); });
      vuoto.hidden = true;
      return;
    }
    (zainoMio || []).forEach(function (x) {
      if (x.buono) {
        var s = el('div', 'cp-voce-box');
        s.setAttribute('data-buono', String(x.buono));
        var b = el('button', 'cp-voce');
        b.type = 'button';
        b.appendChild(el('b', '', riempi(T.buono, { n: numero(x.buono) })));
        b.appendChild(el('small', 'cp-nota', riempi(T.buonoNota, { n: numero(x.buono) })));
        b.onclick = function () { buonoSel = x.buono; voci(); };
        s.appendChild(b);
        s.appendChild(el('span', 'cp-ne', '×' + numero(x.quanti)));
        box.appendChild(s);
        return;
      }
      var v = voceDi(x.voce);
      if (v) box.appendChild(riquadro(v, true));
    });
    vuoto.textContent = io ? riempi(T.mieiVuoto) : riempi(T.mieiAccedi);
    vuoto.hidden = !!box.children.length;
  }

  function scegli(v, miei) {
    if (mira && (mira.stato === 'attesa' || mira.stato === 'pagata')) { inVista($('cp-barra')); return; }
    if (mira) daCapo(true);
    scelta = v;
    azione = miei ? 'zaino' : perDopo(v) ? 'compra' : 'subito';
    if (fermaProva) fermaProva();
    detto = { testo: '', tipo: '' };
    mirare(azione !== 'compra');
    voci();
    barra();
    inVista(azione !== 'compra' ? $('cp-palco') : $('cp-barra'));
  }
  function togli() {
    scelta = null; azione = ''; punto = null; buonoSel = 0;
    mirare(false);
    pulisciMira();
    detto = { testo: '', tipo: '' };
    voci();
    barra();
  }
  function mirare(si) {
    strato.classList.toggle('attiva', !!si);
    strato.tabIndex = si ? 0 : -1;
    if (!si) pulisciMira();
    else if (punto) disegna();
    ritocco();
  }
  function pulisciMira() {
    var x = strato.querySelectorAll('.cp-mirino, .cp-ombra');
    for (var i = 0; i < x.length; i++) x[i].remove();
  }

  function barra() {
    B.classList.toggle('scelto', !!scelta || !!mira);
    var sel = $('cp-sel'), az = $('cp-azioni');
    sel.textContent = '';
    az.textContent = '';
    var v = scelta || (mira && voceDi(mira.voce));
    if (v) {
      var a = el('span', 'cp-anteprima');
      a.appendChild(media(v));
      sel.appendChild(a);
      var t = el('div', '');
      t.appendChild(el('b', '', v.nome));
      var n = azione === 'zaino' ? posseduti(v) : quanti(v.id);
      var sotto = azione === 'zaino' || n > 0 ? riempi(T.ne, { n: numero(n) }) : etichettaPrezzo(v);
      var fino = '';
      (zainoMio || []).forEach(function (x) { if (x.voce === v.id && x.quando && azione === 'zaino') fino = riempi(T.fino, { quando: x.quando }); });
      t.appendChild(el('small', '', sotto + (fino ? ' · ' + fino : '')));
      sel.appendChild(t);
      if (!mira || mira.stato !== 'attesa') sel.appendChild(tasto(T.togli, 'due piccolo', function () { daCapo(true); togli(); }));
    }
    $('cp-nome-l').hidden = !(scelta && azione === 'subito' && !io && dati && dati.conNome && !mira);
    var c = $('cp-in-chat');
    c.hidden = !(scelta && scelta.chat && dati && !mira);
    if (!c.hidden) c.textContent = riempi(T.inChat, { comando: '!' + (dati.comando || 'pew') + ' ' + scelta.chat });
    if (scelta && !mira) azioni(az);
    scriviDetto();
    margine();
  }

  function mancaPer(modi, ora) {
    var m = modi.filter(function (x) { return !x.basta && x.manca; })[0];
    if (!m || !ora || detto.testo || (modi[0].basta && istruzione())) return;
    detto = { testo: riempi(T.manca, { n: m.manca }), tipo: 'ko' };
  }
  function azioni(az) {
    var v = scelta, prima = true;
    var aggiungi = function (b, principale) { if (principale && prima) { b.classList.add('grande'); prima = false; } else if (!principale) b.classList.add('due'); az.appendChild(b); };
    if (azione === 'zaino') {
      var bz = tasto(T.lanciaQui, '', function () { lancia('zaino', bz); });
      bz.setAttribute('data-lancia', 'zaino');
      bz.disabled = !pronto();
      aggiungi(bz, true);
    } else if (azione === 'compra') {
      var modi = saldiPagabili(v, true);
      var ordinati = modi.filter(function (m) { return m.basta; }).concat(modi.filter(function (m) { return !m.basta; }));
      ordinati.forEach(function (m, i) {
        var b = tasto(riempi(T.compraPrezzo, { prezzo: m.prezzo }), '', function () { compra(m.con, b); });
        b.setAttribute('data-dopo', m.con);
        b.disabled = !m.basta || !!dati.pausa;
        if (!m.basta && m.manca) b.title = riempi(T.manca, { n: m.manca });
        aggiungi(b, i === 0);
      });
      mancaPer(ordinati, !dati.pausa);
      if (altriModi(v, true)) { var ab = tasto(T.altriModi, '', function () { codice(true, ab); }); ab.setAttribute('data-dopo', 'altri'); ab.disabled = !!dati.pausa; aggiungi(ab, !ordinati.length); }
    } else {
      if (io) {
        var subito = saldiPagabili(v, false);
        subito = subito.filter(function (m) { return m.basta; }).concat(subito.filter(function (m) { return !m.basta; }));
        mancaPer(subito, pronto());
        subito.forEach(function (m, i) {
          var b = tasto(riempi(T.lanciaPrezzo, { prezzo: m.prezzo }), '', function () { lancia(m.con, b); });
          b.setAttribute('data-lancia', m.con);
          b.setAttribute('data-basta', m.basta ? '1' : '');
          b.disabled = !pronto() || !m.basta;
          aggiungi(b, i === 0);
        });
      }
      if (altriModi(v, false) || !io) {
        var cb = tasto(az.children.length ? T.altriModi : T.pagaLancia, '', function () { codice(false, cb); });
        cb.setAttribute('data-codice', '1');
        cb.disabled = !pronto();
        aggiungi(cb, !az.children.length);
      }
      if (!io && (accesso || accessoKick)) az.appendChild(el('p', 'cp-nota', riempi(T.conAccesso)));
      if (!v.zaino && io && dati.zaino && dati.flusso === 'zaino') az.appendChild(el('p', 'cp-nota', riempi(T.soloSubito)));
    }
    if (v.prova && azione !== 'compra') {
      var pq = tasto(T.prova, '', function () { if (punto) prova(v, punto); });
      pq.id = 'cp-prova-qui';
      pq.disabled = !(punto && !protetto(punto.x, punto.y));
      aggiungi(pq, false);
    }
  }

  var osservato = null;
  function margine() {
    var su = B.classList.contains('scelto') && window.matchMedia && matchMedia('(max-width: 900px)').matches;
    var fa = $('fascia'), fh = fa && !fa.hidden ? fa.offsetHeight : 0;
    var h = (su ? $('cp-barra').offsetHeight + 24 : 0) + fh;
    $('cp-barra').style.bottom = su && fh ? (fh + 8) + 'px' : '';
    document.body.style.paddingBottom = h ? h + 'px' : '';
    if (!osservato && window.ResizeObserver) {
      osservato = new ResizeObserver(function () { margine(); });
      osservato.observe($('cp-barra'));
      if (fa) osservato.observe(fa);
    }
  }
  addEventListener('resize', function () { margine(); if (mira || punto) disegna(); });

  function compra(con, b) {
    var bb = $('cp-azioni').querySelectorAll('button');
    for (var i = 0; i < bb.length; i++) bb[i].disabled = true;
    var v = scelta;
    chiedi('/lancia', { voce: v.id, con: con, dopo: true }).then(function (r) {
      if (!r.ok) { esito(r); return; }
      saldi().then(function () { scheda = 'miei'; schede(); scegli(v, true); dice(riempi(T.comprato), 'ok'); });
    }, function () { dice((T.motivi || {}).rete, 'ko'); barra(); });
  }
  function esito(r) {
    if (r.motivo === 'accesso' || r._stato === 401) { io = null; accedi(); scriviSi(); }
    if (r.motivo === 'attesa' && r.fraSec) attesaFino = Date.now() + r.fraSec * 1000;
    dice(motivo(r), 'ko');
    saldi();
    barra();
  }
  function lancia(con, b) {
    if (!pronto()) return;
    var bb = $('cp-azioni').querySelectorAll('button');
    for (var i = 0; i < bb.length; i++) bb[i].disabled = true;
    chiedi('/lancia', { voce: scelta.id, x: punto.x, y: punto.y, con: con }).then(function (r) {
      if (!r.ok) { esito(r); return; }
      mira = r.mira;
      ricorda(mira.id);
      mostra();
      dice(riempi(T.lanciato), 'ok');
      saldi();
    }, function () { dice((T.motivi || {}).rete, 'ko'); barra(); });
  }
  function codice(dopo, b) {
    if (b) b.disabled = true;
    var corpo = dopo ? { voce: scelta.id, dopo: true } : { voce: scelta.id, x: punto.x, y: punto.y, chi: dati.conNome && !io ? $('cp-nome').value : '' };
    chiedi('/mira', corpo).then(function (r) {
      if (!r.ok) { esito(r); return; }
      mira = r.mira;
      ricorda(mira.id);
      mostra();
    }, function () { dice((T.motivi || {}).rete, 'ko'); barra(); });
  }

  function accedi() {
    var box = $('cp-io');
    box.textContent = '';
    if (!accesso && !accessoKick) { box.hidden = true; return; }
    box.hidden = false;
    if (io) {
      box.appendChild(el('p', '', riempi(T.sei, { nome: io.nome || io.login })));
      if (saldoBit !== null && pewOn()) box.appendChild(el('p', 'cp-saldo', riempi(tv('saldo', 'saldoBit'), { n: numero(saldoBit) })));
      if (saldoMonete !== null) box.appendChild(el('p', 'cp-saldo', riempi(T.saldoMonete, { n: numero(saldoMonete), moneta: moneta() })));
      if (saldoBit && scadonoBit && pewOn()) box.appendChild(el('p', 'cp-nota', riempi(tv('scadono', 'scadonoBit'), { n: numero(scadonoBit.quanti), quando: scadonoBit.quando })));
      box.appendChild(tasto(T.esci, 'due piccolo', function () { chiedi('/esci', {}).then(function () { io = null; zainoMio = null; accedi(); scriviSi(); schede(); voci(); barra(); }); }));
    } else {
      var tasti = el('div', 'cp-righe-b');
      if (accesso) { var a = el('a', 'cp-b', T.accedi); a.href = base + '/accedi'; tasti.appendChild(a); }
      if (accessoKick) { var ak = el('a', 'cp-b cp-kick', (T.k || {}).accedi); ak.href = base + '/accedi-kick'; tasti.appendChild(ak); }
      box.appendChild(tasti);
      box.appendChild(el('p', 'cp-nota', accesso ? T.accediPerche : (T.k || {}).accediPerche));
      if (accesso && dati && dati.bitPew) box.appendChild(el('p', 'cp-nota', T.bitPewAccedi));
      if (accessoKick && dati && dati.kicksPew) box.appendChild(el('p', 'cp-nota', (T.k || {}).pewAccedi));
    }
  }

  function saldi() {
    if (!io || !dati) { saldoBit = null; saldoMonete = null; zainoMio = null; return Promise.resolve(); }
    return chiedi('/saldi').then(function (r) {
      if (r._stato === 401) { io = null; saldoBit = null; saldoMonete = null; zainoMio = null; accedi(); scriviSi(); schede(); voci(); barra(); return; }
      var prima = JSON.stringify([saldoBit, saldoMonete, scadonoBit, zainoMio]);
      saldoBit = typeof r.daSpendere === 'number' ? r.daSpendere : null;
      saldoMonete = typeof r.monete === 'number' ? r.monete : null;
      scadonoBit = r.scadono && r.scadono.quanti > 0 ? r.scadono : null;
      zainoMio = Array.isArray(r.zaino) ? r.zaino : null;
      if (prima === JSON.stringify([saldoBit, saldoMonete, scadonoBit, zainoMio])) return;
      accedi(); schede();
      if (azione === 'zaino' && scelta && !posseduti(scelta) && !mira) togli(); else { voci(); barra(); }
    }, function () { return; });
  }

  function riga(m) {
    var li = el('li', '');
    li.dataset.mid = m.id || ''; li.dataset.chi = m.u || '';
    var chi = el('b', '', m.chi || '');
    if (m.colore) chi.style.color = m.colore;
    li.appendChild(chi);
    li.appendChild(document.createTextNode(': '));
    String(m.testo || '').split(/(\s+)/).forEach(function (p) {
      var u = m.emote && Object.prototype.hasOwnProperty.call(m.emote, p) ? m.emote[p] : '';
      if (u && /^https:\/\//.test(u)) { var im = el('img', ''); im.src = u; im.alt = p; im.title = p; im.loading = 'lazy'; li.appendChild(im); }
      else li.appendChild(document.createTextNode(p));
    });
    return li;
  }
  function chatViva() {
    if (!window.EventSource || !window.SB_FLUSSO) return;
    var lista = $('cp-righe');
    window.SB_FLUSSO.apri(base + '/chat', { silenzio: 75000, suRitorno: function () {
      lista.querySelectorAll('li[data-mid]').forEach(function (li) { li.remove(); });
    }, suMessaggio: function (e) {
      var m = null;
      try { m = JSON.parse(e.data); } catch (x) { return; }
      if (!m || m.tipo === 'battito') return;
      if (m.tipo === 'chat_tolta') {
        lista.querySelectorAll('li[data-mid]').forEach(function (li) { if (window.SB_FLUSSO.tolta(m, li.dataset)) li.remove(); });
        return;
      }
      var vuota = lista.querySelector('.cp-vuota');
      if (vuota) vuota.remove();
      var giu = lista.scrollHeight - lista.scrollTop - lista.clientHeight < 40;
      lista.appendChild(riga(m));
      while (lista.children.length > 80) lista.removeChild(lista.firstChild);
      if (giu) lista.scrollTop = lista.scrollHeight;
    } });
  }
  function scriviSi() {
    $('cp-scrivi').hidden = !io;
    $('cp-chat-fuori').hidden = !!io || !accesso;
  }
  $('cp-scrivi').addEventListener('submit', function (e) {
    e.preventDefault();
    var campo = $('cp-testo');
    var testo = campo.value.trim();
    if (!testo) return;
    campo.disabled = true;
    chiedi('/chat', { testo: testo }).then(function (r) {
      campo.disabled = false;
      if (r._stato === 401) { io = null; accedi(); scriviSi(); return; }
      if (r.ok) { campo.value = ''; campo.focus(); return; }
      campo.setCustomValidity(r.errore === 'troppi' ? riempi((T.motivi || {}).troppi) : riempi(io && io.piattaforma === 'kick' ? T.k.chatNonInviato : T.chatNonInviato, { motivo: r.motivo || '' }));
      campo.reportValidity();
      setTimeout(function () { campo.setCustomValidity(''); }, 4000);
    }, function () { campo.disabled = false; });
  });

  function zone() {
    var vecchie = strato.querySelectorAll('.cp-zona');
    for (var i = 0; i < vecchie.length; i++) vecchie[i].remove();
    ((dati && dati.zone) || []).forEach(function (z) {
      var d = el('div', 'cp-zona');
      d.style.left = z.x + '%'; d.style.top = z.y + '%'; d.style.width = z.w + '%'; d.style.height = z.h + '%';
      strato.insertBefore(d, strato.firstChild);
    });
  }
  function quadro() {
    var q = dati && dati.quadro;
    if (!q || !(q.l > 0) || !(q.a > 0)) return;
    QUADRO_L = q.l; QUADRO_A = q.a;
    var p = $('cp-palco');
    p.style.aspectRatio = q.l + ' / ' + q.a;
    p.style.width = 'min(100%, calc(78vh * ' + (q.l / q.a).toFixed(4) + '))';
  }

  var fermaProva = null;
  function nomeFirma() {
    if (!dati || !dati.conNome) return '';
    var n = io ? (io.nome || io.login) : String($('cp-nome').value || '').trim();
    return (n || T.tuoNome || '').slice(0, 25);
  }
  function firma(palco, p) {
    var chi = nomeFirma();
    if (!chi) return function () { return; };
    var f = el('div', 'cp-firma', chi);
    f.style.left = p.x + '%'; f.style.top = p.y + '%';
    f.style.fontSize = Math.max(8, palco.clientWidth * 30 / QUADRO_L) + 'px';
    palco.appendChild(f);
    requestAnimationFrame(function () { f.classList.add('dentro'); });
    return function () { f.remove(); };
  }
  function prova(v, p) {
    if (fermaProva) fermaProva();
    if (!v || !v.prova) return;
    var palco = $('cp-prova');
    var pp = p || { x: 50, y: 50 };
    var pr = v.prova;
    var vol = pr.volume == null ? 1 : Math.max(0, Math.min(1, Number(pr.volume) / 100));
    var suoni = [], via = [], finita = false;
    var suona = function (url) { if (!url) return; try { var a = new Audio(url); a.volume = vol; suoni.push(a); a.play().catch(function () { return; }); } catch (e) { return; } };
    var fine = function () {
      if (finita) return;
      finita = true;
      via.forEach(function (f) { try { f(); } catch (e) { return; } });
      suoni.forEach(function (a) { try { a.pause(); } catch (e) { return; } });
      strato.classList.remove('in-prova');
      $('cp-solo-tu').hidden = true;
      if (fermaProva === fine) fermaProva = null;
    };
    fermaProva = fine;
    inVista(palco);
    strato.classList.add('in-prova');
    $('cp-solo-tu').hidden = false;
    if (pr.lancio) {
      if (!window.SB_LANCI) { fine(); return; }
      var s = Math.max(5, palco.clientWidth / QUADRO_L * (v.scala || 100));
      var ferma = window.SB_LANCI.lancia(palco, { comando: v.id, lancio: pr.lancio, posizione: { x: pp.x, y: pp.y, s: s, centro: true } },
        { suona: suona, colpito: function () { via.push(firma(palco, pp)); }, fine: fine });
      via.push(ferma);
      return;
    }
    var m, tela = null;
    if (v.tipo === 'video') {
      m = document.createElement('video');
      m.playsInline = true; m.volume = vol; m.src = v.anteprima;
      if (pr.chroma && window.SB_SCONTORNO) {
        tela = document.createElement('canvas');
        via.push(window.SB_SCONTORNO.scontorna(m, pr.chroma, tela));
      }
      m.addEventListener('ended', fine);
      m.addEventListener('error', fine);
    } else {
      m = document.createElement('img');
      m.alt = ''; m.src = v.anteprima;
    }
    var vista = tela || m;
    vista.className = 'cp-media';
    vista.style.left = pp.x + '%'; vista.style.top = pp.y + '%';
    var grande = (v.scala || 100) / 100;
    var misura = function (l, a) {
      if (!l || !a) return;
      misure[v.id] = { l: l, a: a };
      vista.style.width = (l * Math.min(a, QUADRO_A * 0.92) / a * grande / QUADRO_L * 100) + '%';
    };
    if (misure[v.id]) misura(misure[v.id].l, misure[v.id].a);
    if (v.tipo === 'video') m.addEventListener('loadedmetadata', function () { misura(m.videoWidth, m.videoHeight); });
    else m.addEventListener('load', function () { misura(m.naturalWidth, m.naturalHeight); });
    palco.appendChild(vista);
    via.push(function () { try { if (m.pause) m.pause(); } catch (e) { return; } vista.remove(); });
    via.push(firma(palco, pp));
    requestAnimationFrame(function () { vista.classList.add('dentro'); });
    suona(pr.suono);
    if (v.tipo === 'video') { var gioca = m.play(); if (gioca && gioca.catch) gioca.catch(function () { return; }); }
    var dura = Number(pr.durata) > 0 ? Number(pr.durata) : (v.tipo === 'video' ? 8000 : 5000);
    var t = setTimeout(fine, v.tipo === 'video' ? dura + 600 : dura);
    via.push(function () { clearTimeout(t); });
  }

  function mirino() {
    var m = strato.querySelector('.cp-mirino');
    if (!m) { m = el('div', 'cp-mirino'); strato.appendChild(m); }
    return m;
  }
  function ombra() {
    var v = mira ? voceDi(mira.voce) : scelta;
    var p = mira && !mira.dopo ? { x: mira.x, y: mira.y } : punto;
    var o = strato.querySelector('.cp-ombra');
    if (!v || !p || azione === 'compra') { if (o) o.remove(); return; }
    if (!o || o.getAttribute('data-voce') !== v.id) {
      if (o) o.remove();
      o = media(v, 'cp-ombra');
      o.setAttribute('data-voce', v.id);
      strato.insertBefore(o, strato.querySelector('.cp-mirino'));
    }
    var d = misure[v.id];
    o.style.left = p.x + '%'; o.style.top = p.y + '%';
    if (d && d.l && d.a) {
      var alto = Math.min(d.a, QUADRO_A * 0.92);
      o.style.width = (d.l * alto / d.a * ((v.scala || 100) / 100) / QUADRO_L * 100) + '%';
    }
  }
  function disegna() {
    var p = mira && !mira.dopo ? { x: mira.x, y: mira.y } : punto;
    if (!p || azione === 'compra' || (mira && mira.dopo)) return;
    var m = mirino();
    m.style.left = p.x + '%'; m.style.top = p.y + '%';
    m.classList.toggle('no', !mira && protetto(p.x, p.y));
    ombra();
  }
  function punta(x, y) {
    if (mira || !scelta || azione === 'compra') return;
    punto = { x: Math.round(Math.max(0, Math.min(100, x)) * 100) / 100, y: Math.round(Math.max(0, Math.min(100, y)) * 100) / 100 };
    detto = { testo: '', tipo: '' };
    disegna();
    ritocco();
    barra();
  }
  function pixel(p) { return { x: Math.round(p.x * QUADRO_L / 100), y: Math.round(p.y * QUADRO_A / 100) }; }
  function sposta(dx, dy) {
    var q = pixel(punto || { x: 50, y: 50 });
    punta((q.x + dx) / QUADRO_L * 100, (q.y + dy) / QUADRO_A * 100);
  }
  var tocco = null;
  function dove(e) {
    var r = strato.getBoundingClientRect();
    if (r.width && r.height) punta((e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100);
  }
  strato.addEventListener('pointerdown', function (e) {
    if (mira || !scelta || azione === 'compra' || e.button > 0) return;
    tocco = e.pointerId;
    try { strato.setPointerCapture(e.pointerId); } catch (x) { return; }
    dove(e);
  });
  strato.addEventListener('pointermove', function (e) { if (tocco === e.pointerId) dove(e); });
  function lascia(e) { if (tocco === e.pointerId) { tocco = null; inVista($('cp-barra')); } }
  strato.addEventListener('pointerup', lascia);
  strato.addEventListener('pointercancel', lascia);
  strato.addEventListener('keydown', function (e) {
    if (mira || !scelta || azione === 'compra') return;
    var k = e.key, d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k];
    if (d) {
      var p = punto || { x: 50, y: 50 };
      if (e.shiftKey) punta(p.x + d[0], p.y + d[1]);
      else sposta(d[0], d[1]);
    } else if (k === 'Enter') {
      var pr = $('cp-azioni').querySelector('.cp-b.grande:not([disabled])');
      if (pr) pr.click();
    } else return;
    e.preventDefault();
  });
  (function () {
    var bb = document.querySelectorAll('#cp-ritocco [data-d]');
    for (var i = 0; i < bb.length; i++) (function (b) {
      var d = b.getAttribute('data-d').split(',').map(Number), t = null;
      function ferma() { clearTimeout(t); t = null; }
      function ripeti(attesa) { sposta(d[0], d[1]); t = setTimeout(function () { ripeti(40); }, attesa); }
      b.addEventListener('pointerdown', function (e) { if (e.button > 0) return; e.preventDefault(); ferma(); ripeti(380); });
      b.addEventListener('pointerup', ferma);
      b.addEventListener('pointerleave', ferma);
      b.addEventListener('pointercancel', ferma);
      b.addEventListener('click', function (e) { if (!e.detail) sposta(d[0], d[1]); });
    })(bb[i]);
  })();
  function ritocco() {
    var r = $('cp-ritocco'), su = !!(scelta && azione !== 'compra' && !mira && punto);
    r.hidden = !su;
    if (su) {
      var q = pixel(punto);
      $('cp-coord').textContent = riempi(T.coord, { x: numero(q.x), y: numero(q.y), l: numero(QUADRO_L), a: numero(QUADRO_A) });
    }
  }

  function chatTwitch() {
    var a = el('a', 'cp-b due piccolo', T.apriChat);
    a.href = 'https://www.twitch.tv/popout/' + encodeURIComponent(login) + '/chat';
    a.target = '_blank'; a.rel = 'noopener';
    return a;
  }
  function paga(mezzo, b) {
    b.disabled = true;
    chiedi('/paga/' + mira.id, { mezzo: mezzo }).then(function (r) {
      if (r.url) { location.assign(r.url); return; }
      b.disabled = false;
      dice(r.errore === 'scaduta' ? T.scaduta : motivo({ motivo: r.errore || 'pagamento' }), 'ko');
      leggi();
    }, function () { b.disabled = false; dice((T.motivi || {}).rete, 'ko'); });
  }
  function pagaDaQui(b, corpo) {
    b.disabled = true;
    chiedi('/paga/' + mira.id, corpo).then(function (r) {
      if (r.ok) { saldi(); leggi(); return; }
      b.disabled = false;
      if (r.errore === 'accesso') { io = null; accedi(); scriviSi(); }
      dice(motivo({ motivo: r.errore || 'pagamento', saldo: r.saldo, serve: r.serve }), 'ko');
      saldi();
    }, function () { b.disabled = false; dice((T.motivi || {}).rete, 'ko'); });
  }

  function modiCodice(box) {
    var v = voceDi(mira.voce) || { nome: mira.nome, premio: '', misti: [] };
    var pz = mira.prezzi || {};
    var zc = mira.dopo ? ((dati.zaino && dati.zaino.con) || {}) : null;
    var puo = function (k) { return !zc || !!zc[k]; };
    var blocchi = [], spenti = [];
    var conCodice = mira.pagabile && !mira.inPagamento && !mira.acconto;
    var aggiungi = function (nodo, spento) { (spento ? spenti : blocchi).push(nodo); };
    if (puo('euro') && pz.euro > 0 && conCodice && (dati.mezzi || []).length) {
      var r = el('div', 'cp-modo');
      var riga = el('div', 'cp-righe-b');
      dati.mezzi.forEach(function (m) {
        var b = tasto(riempi(T.euro, { prezzo: prezzo(pz.euro) }) + (dati.mezzi.length > 1 ? ' · ' + (m === 'satispay' ? T.satispay : T.carta) : ''), 'cp-paga-b', function () { paga(m, b); });
        riga.appendChild(b);
      });
      r.appendChild(riga);
      aggiungi(r);
    }
    var vv = vd(), resaV = vv === 'kicks' ? ((pz.k || {}).resa || 0) : (pz.resa || 0);
    var raccolto = mira.versati > 0 ? (mira.valuta || 'bit') : '';
    var restoBit = raccolto && raccolto !== vv ? 0 : mira.acconto ? (mira.acconto.modo === vv ? mira.acconto.resto : 0) : (pz[vv] || 0);
    var mancaBit = Math.max(0, restoBit - (mira.versati || 0));
    if (io && pewOn() && puo(mira.acconto ? 'misto' : vv) && resaV > 0 && mancaBit > 0 && mira.pagabile && !mira.inPagamento) {
      var bp = el('div', 'cp-modo');
      var pbit = tasto(riempi(tv('pewIo', 'bitPewIo'), { n: numero(mancaBit) }), 'cp-paga-b', function () { pagaDaQui(pbit, { mezzo: 'bitpew' }); });
      pbit.setAttribute('data-paga', 'bitpew');
      pbit.disabled = saldoBit !== null && saldoBit < mancaBit;
      bp.appendChild(pbit);
      if (saldoBit !== null) bp.appendChild(el('p', 'cp-nota', riempi(tv('pewNota', 'bitPewNota'), { saldo: numero(saldoBit) })));
      aggiungi(bp, pbit.disabled);
    }
    if (conCodice && puo('monete') && pz.monete > 0) {
      var mm = el('div', 'cp-modo');
      if (io) {
        var pm = tasto(riempi(T.moneteIo, { n: numero(pz.monete), moneta: moneta() }), 'cp-paga-b', function () { pagaDaQui(pm, { mezzo: 'monete', modo: '' }); });
        pm.setAttribute('data-paga', 'monete');
        mm.appendChild(pm);
      } else {
        mm.appendChild(el('p', '', riempi(T.monete, { n: numero(pz.monete), moneta: moneta(), comando: (dati && dati.comando) || 'pew', codice: mira.codice })));
        if (accesso) mm.appendChild(el('p', 'cp-nota', T.moneteAccedi));
      }
      aggiungi(mm);
    }
    if (conCodice && puo('punti') && pz.punti > 0 && v.premio) { var pp = el('div', 'cp-modo'); pp.appendChild(el('p', '', riempi(mira.mia ? T.puntiIo : T.punti, { premio: v.premio, n: numero(pz.punti), codice: mira.codice }))); aggiungi(pp); }
    if (conCodice && puo('punti') && pz.puntiKick > 0 && v.premioKick) { var pk = el('div', 'cp-modo'); pk.appendChild(el('p', '', riempi(mira.mia && vd() === 'kicks' ? (T.k || {}).puntiIo : (T.k || {}).punti, { premio: v.premioKick, n: numero(pz.puntiKick), codice: mira.codice }))); aggiungi(pk); }
    if (conCodice && puo('cheer') && pz.bit > 0 && raccolto !== 'kicks') { var bb = el('div', 'cp-modo'); bb.appendChild(el('p', '', riempi(mira.mia && vd() === 'bit' ? T.bitIo : T.bit, { n: Math.max(0, pz.bit - (raccolto ? mira.versati : 0)), codice: mira.codice }))); bb.appendChild(chatTwitch()); aggiungi(bb); }
    if (conCodice && puo('regalo') && pz.kicks > 0 && raccolto !== 'bit') { var kb = el('div', 'cp-modo'); kb.appendChild(el('p', '', riempi(mira.mia && vd() === 'kicks' ? (T.k || {}).regaloIo : (T.k || {}).regalo, { n: Math.max(0, pz.kicks - (raccolto ? mira.versati : 0)), codice: mira.codice }))); aggiungi(kb); }
    if (mira.acconto && mira.stato === 'attesa') {
      var ac = el('div', 'cp-modo');
      var mv = (v.misti || []).filter(function (x) { return x.modo === mira.acconto.modo; })[0] || {};
      ac.appendChild(el('p', '', riempi(mira.acconto.modo === 'punti' ? T.accontoPunti : mira.acconto.modo === 'kicks' ? (T.k || {}).mistoDopo : T.accontoBit, { monete: numero(mira.acconto.monete), moneta: moneta(), resto: numero(mira.acconto.resto), codice: mira.codice, premio: mv.premio || '' })));
      ac.appendChild(chatTwitch());
      aggiungi(ac);
    }
    if (conCodice && puo('misto')) {
      (v.misti || []).forEach(function (x) {
        var md = el('div', 'cp-modo');
        var val = { monete: numero(x.monete), moneta: moneta(), resto: numero(x.resto), codice: mira.codice, comando: (dati && dati.comando) || 'pew', premio: x.premio || '' };
        if (io) {
          md.appendChild(el('p', '', riempi(x.modo === 'bit' ? T.mistoBit : x.modo === 'kicks' ? (T.k || {}).misto : T.mistoPunti, val)));
          var pb = tasto(riempi(T.mistoIo, val), 'cp-paga-b', function () { pagaDaQui(pb, { mezzo: 'monete', modo: x.modo }); });
          pb.setAttribute('data-paga', 'misto-' + x.modo);
          md.appendChild(pb);
          md.appendChild(el('p', 'cp-nota', riempi(x.modo === 'bit' ? T.mistoDopoBit : x.modo === 'kicks' ? (T.k || {}).mistoDopo : T.mistoDopoPunti, val)));
        } else {
          md.appendChild(el('p', '', riempi(x.modo === 'bit' ? T.mistoChatBit : x.modo === 'kicks' ? (T.k || {}).mistoChat : T.mistoChatPunti, val)));
        }
        aggiungi(md);
      });
    }
    blocchi = blocchi.concat(spenti);
    if (!blocchi.length) return;
    box.appendChild(blocchi[0]);
    if (blocchi.length > 1) {
      var det = el('details', 'cp-modi');
      det.appendChild(el('summary', '', T.altriModi));
      var dentro = el('div', '');
      blocchi.slice(1).forEach(function (n) { dentro.appendChild(n); });
      det.appendChild(dentro);
      box.appendChild(det);
    }
  }

  function mostra() {
    var box = $('cp-paga');
    box.textContent = '';
    if (!scelta && mira) { scelta = voceDi(mira.voce); azione = mira.dopo ? 'compra' : 'subito'; }
    mirare(false);
    disegna();
    box.hidden = !(mira && mira.stato === 'attesa' && mira.metodo !== 'zaino');
    if (!box.hidden) {
      var c = el('div', 'cp-codice');
      c.appendChild(el('span', '', T.codice));
      c.appendChild(el('output', '', mira.codice));
      var sc = el('small', '');
      sc.id = 'cp-scade';
      c.appendChild(sc);
      box.appendChild(c);
      modiCodice(box);
      var fine = el('div', 'cp-righe-b');
      var v = voceDi(mira.voce);
      if (v && v.prova && !mira.dopo) { var pq = tasto(T.prova, 'due piccolo', function () { prova(v, { x: mira.x, y: mira.y }); }); pq.setAttribute('data-prova', 'mira'); fine.appendChild(pq); }
      fine.appendChild(tasto(T.togli, 'due piccolo', function () { daCapo(); }));
      box.appendChild(fine);
    }
    barra();
    racconta();
    segui();
    inVista($('cp-barra'));
  }

  function racconta() {
    if (!mira) return;
    var m = mira;
    if (m.stato === 'zaino') dice(riempi(T.comprato), 'ok');
    else if (m.stato === 'sparata') dice(riempi(T.partito), 'ok');
    else if (m.stato === 'pagata') dice(riempi(T.pagata));
    else if (m.stato === 'rimborsata') dice(riempi(T.rimborsata), 'ko');
    else if (m.stato === 'scaduta') dice(T.scaduta, 'ko');
    else if (m.inPagamento) dice(T.attesa);
    else if (!m.pagabile) dice(riempi(T.fermo, { motivo: riempi((T.motivi || {})[m.fermo] || '') }), 'ko');
    else if (m.versati > 0) dice(riempi(m.valuta === 'kicks' ? (T.k || {}).versati : T.versati, { n: numero(m.versati), m: numero(Math.max(0, (m.prezzi[m.valuta === 'kicks' ? 'kicks' : 'bit'] || 0) - m.versati)) }));
    var sc = $('cp-scade');
    if (sc) {
      var resta = Math.max(0, Math.round((m.scade - Date.now()) / 1000));
      sc.textContent = m.inPagamento || m.versati > 0 || m.stato !== 'attesa' || !m.pagabile ? '' : riempi(T.scade, { n: Math.floor(resta / 60) + ':' + ('0' + resta % 60).slice(-2) });
    }
  }

  function segui() {
    clearInterval(giro); clearInterval(conto);
    if (!mira || (mira.stato !== 'attesa' && mira.stato !== 'pagata')) { ricorda(''); if (mira) fine(); return; }
    giro = setInterval(leggi, 3000);
    conto = setInterval(racconta, 1000);
  }
  function fine() {
    var m = mira, v = m && voceDi(m.voce);
    if (!m) return;
    if (m.stato === 'zaino' && v) { mira = null; saldi().then(function () { scheda = 'miei'; schede(); scegli(v, true); dice(riempi(T.comprato), 'ok'); }); return; }
    var ancora = v && m.metodo === 'zaino' && (quanti(v.id) + buoniPer(v)) > 0;
    var testo = detto.testo, tipo = detto.tipo;
    mira = null;
    punto = null;
    pulisciMira();
    $('cp-paga').hidden = true;
    if (v && (ancora || m.metodo !== 'zaino')) { scelta = v; azione = m.metodo === 'zaino' ? 'zaino' : perDopo(v) ? 'compra' : 'subito'; mirare(azione !== 'compra'); }
    else { scelta = null; azione = ''; mirare(false); }
    detto = { testo: testo, tipo: tipo };
    voci();
    barra();
  }

  function leggi() {
    if (!mira) return;
    chiedi('/stato/' + mira.id).then(function (r) {
      if (!r.id) return;
      var cambiato = r.stato !== mira.stato || r.inPagamento !== mira.inPagamento || r.pagabile !== mira.pagabile || !!r.acconto !== !!mira.acconto || r.versati !== mira.versati;
      mira = r;
      if (cambiato) { mostra(); saldi(); } else racconta();
    }, function () { return; });
  }

  function daCapo(zitto) {
    if (fermaProva) fermaProva();
    clearInterval(giro); clearInterval(conto);
    mira = null; punto = null;
    ricorda('');
    pulisciMira();
    $('cp-paga').textContent = '';
    $('cp-paga').hidden = true;
    if (!zitto) { detto = { testo: '', tipo: '' }; if (scelta) { mirare(azione !== 'compra'); barra(); } else togli(); }
  }

  function carica(primo) {
    return chiedi('/dati').then(function (r) {
      if (!r.voci) return;
      var prima = dati ? JSON.stringify([dati.voci, dati.live, dati.overlay, dati.pausa, dati.zaino, dati.flusso]) : '';
      dati = r;
      quadro();
      stato();
      zone();
      if (scelta && !voceDi(scelta.id) && !mira) togli();
      if (primo || prima !== JSON.stringify([dati.voci, dati.live, dati.overlay, dati.pausa, dati.zaino, dati.flusso])) { schede(); voci(); barra(); }
    }, function () { return; });
  }

  accedi();
  scriviSi();
  chatViva();
  carica(true).then(function () {
    return saldi();
  }).then(function () {
    accedi(); schede(); voci(); barra();
    var id = B.getAttribute('data-mira') || '';
    if (!id) { try { id = sessionStorage.getItem(memo) || ''; } catch (e) { id = ''; } }
    if (!id || !dati) return;
    chiedi('/stato/' + id).then(function (r) {
      if (!r.id || r.stato === 'scaduta') { ricorda(''); return; }
      if (r.stato === 'sparata' && !B.getAttribute('data-mira')) { ricorda(''); return; }
      mira = r;
      scelta = voceDi(r.voce);
      azione = r.metodo === 'zaino' ? 'zaino' : r.dopo ? 'compra' : 'subito';
      mostra();
    }, function () { return; });
  });
  setInterval(function () { carica(false); }, 15000);
  setInterval(function () { saldi(); }, 15000);
  setInterval(function () { if (attesaFino && attesaFino > Date.now() - 1500 && scelta && !mira) barra(); }, 1000);
})();
