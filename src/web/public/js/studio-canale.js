// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
export const LIMITI = { titolo: 140, categoria: 100, tag: 10, lungoTag: 25, recenti: 6 };
const NOMI = { twitch: 'Twitch', kick: 'Kick' };
const testo = (s, n) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const uguali = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

export function tagDi(v) {
  const visti = new Set(), out = [];
  for (const x of Array.isArray(v) ? v : String(v ?? '').split(',')) {
    const t = String(x).replace(/[\s#]/g, '').slice(0, LIMITI.lungoTag), k = t.toLowerCase();
    if (t && !visti.has(k) && out.length < LIMITI.tag) { visti.add(k); out.push(t); }
  }
  return out;
}
export const voce = (v) => ({ titolo: testo(v?.titolo, LIMITI.titolo), categoria: testo(v?.categoria, LIMITI.categoria), tag: tagDi(v?.tag) });

export function leggi(r) {
  const tw = r?.piattaforme?.twitch?.collegato === true, k = r?.piattaforme?.kick, dove = [];
  if (tw) dove.push({ id: 'twitch', puo: !!r.permessi?.broadcast, azione: '/auth/permessi' });
  if (k?.collegato) dove.push({ id: 'kick', puo: !!k.canale, azione: k.azione || '/auth/kick', titolo: testo(k.titolo, LIMITI.titolo) });
  return { ...voce({ titolo: r?.canale?.title, categoria: r?.canale?.gameName, tag: r?.canale?.tags }), dove };
}

export function cosaCambia(ora, nuovo) {
  const n = voce(nuovo), corpo = {};
  if (n.titolo && n.titolo !== ora.titolo) corpo.titolo = n.titolo;
  if (n.categoria && n.categoria !== ora.categoria) corpo.giocoNome = n.categoria;
  if (ora.dove?.some((d) => d.id === 'twitch') && !uguali(n.tag, ora.tag)) corpo.tags = n.tag;
  return Object.keys(corpo).length ? corpo : null;
}

export const kickDiverso = (ora) => { const k = ora?.dove?.find((d) => d.id === 'kick'); return ora?.dove?.length > 1 && k.puo && k.titolo && ora.titolo && k.titolo !== ora.titolo ? k.titolo : ''; };

export function recenti(v) {
  const visti = new Set(), out = [];
  for (const x of Array.isArray(v) ? v : []) {
    const n = voce(x), k = (n.titolo + '\n' + n.categoria).toLowerCase();
    if (n.titolo && !visti.has(k) && out.length < LIMITI.recenti) { visti.add(k); out.push(n); }
  }
  return out;
}

export function vaChiesto({ chiedi, dest, ora, fresco }) {
  return chiedi !== false && !fresco && !!ora?.dove.some((d) => d.puo && dest.includes(d.id));
}

export function creaCanale({ L, esc, ico, api, cercaCategorie, esiti, avvisa, scelte, salva, ascolta }) {
  const doc = document, viste = new Set();
  let ora = null, bozza = null, letto = 0, errore = '', manda = false, aggiornato = 0, leggendo = null, finestra = null, n = 0;
  const cambio = () => (ora && bozza ? cosaCambia(ora, bozza) : null);
  const puo = () => !!ora?.dove.some((d) => d.puo);

  function leggiCanale(forza) {
    if (leggendo) return leggendo;
    if (!forza && Date.now() - letto < 45e3) return Promise.resolve();
    leggendo = (async () => {
      try {
        const nuovo = leggi(await api('/api/streamer/regia')), toccata = cambio();
        ora = nuovo; errore = ''; letto = Date.now();
        if (!toccata || !bozza) bozza = voce(ora);
      } catch (e) { errore = e.message; }
      leggendo = null; disegna();
    })();
    return leggendo;
  }

  const usate = () => recenti(scelte()?.titoli);
  function ricorda(v) { const s = scelte(); if (!s || !v.titolo) return; s.titoli = recenti([v, ...usate()]); salva(); }

  async function spedisci(corpo) {
    if (manda) return false;
    manda = true; disegna();
    const v = voce(bozza);
    try {
      const r = await api('/api/streamer/regia/canale', { method: 'POST', body: corpo }), e = r.esiti || [];
      const bene = (cosa) => e.some((x) => x.cosa === cosa && x.ok);
      if (corpo.titolo && bene('titolo')) { ora.titolo = v.titolo; for (const x of e) if (x.cosa === 'titolo' && x.ok && x.dove === 'kick') { const k = ora.dove.find((d) => d.id === 'kick'); if (k) k.titolo = v.titolo; } }
      if (corpo.giocoNome && bene('categoria')) ora.categoria = v.categoria;
      if (corpo.tags && bene('tag')) ora.tag = v.tag;
      const tutto = e.length > 0 && e.every((x) => x.ok);
      avvisa(esiti(e), tutto ? 'ok' : 'errore');
      if (r.ok) { aggiornato = Date.now(); ricorda(voce(ora)); }
      return tutto;
    } catch (e) { avvisa(e.message, 'errore'); return false; }
    finally { manda = false; disegna(); }
  }
  const aggiorna = () => { const c = cambio(); return c ? spedisci(c) : Promise.resolve(true); };

  const nomi = () => ora.dove.filter((d) => d.puo).map((d) => NOMI[d.id]).join(L(' e ', ' and ', ' y '));
  function note() {
    const righe = [];
    for (const d of ora.dove) if (!d.puo) righe.push(`${esc(L(`Su ${NOMI[d.id]} manca il permesso.`, `The permission is missing on ${NOMI[d.id]}.`, `Falta el permiso en ${NOMI[d.id]}.`))} <a href="${esc(d.azione)}" target="_blank" rel="noopener">${esc(L('Dallo adesso', 'Grant it now', 'Dalo ahora'))}</a>`);
    const k = kickDiverso(ora);
    if (k) righe.push(`${esc(L(`Su Kick c’è un altro titolo: «${k}».`, `Kick has a different title: “${k}”.`, `En Kick hay otro título: «${k}».`))} <button type="button" class="btn testo mini" data-can="allinea">${esc(L('Metti questo anche lì', 'Use this one there too', 'Pon este también allí'))}</button>`);
    return righe.map((r) => `<p class="suggerimento">${r}</p>`).join('');
  }
  function monta(el) {
    const k = 'can' + (++n), v = { el };
    el.classList.add('can');
    el.innerHTML = `<div class="can-attesa" aria-live="polite"></div>
      <div class="can-campi" hidden>
        <label class="campo" for="${k}-t">${esc(L('Titolo', 'Title', 'Título'))} <span class="can-conta" aria-hidden="true"></span></label>
        <textarea id="${k}-t" data-campo="titolo" rows="2" maxlength="${LIMITI.titolo}" data-non-salva placeholder="${esc(L('Cosa fai stasera?', 'What are you up to tonight?', '¿Qué haces esta noche?'))}"></textarea>
        <label class="campo" for="${k}-c">${esc(L('Categoria', 'Category', 'Categoría'))}</label>
        <div class="cat-cerca"><input type="text" id="${k}-c" data-campo="categoria" maxlength="${LIMITI.categoria}" data-non-salva placeholder="${esc(L('Cerca un gioco o una categoria', 'Search a game or category', 'Busca un juego o una categoría'))}"><div class="cat-lista" id="${k}-l" hidden></div></div>
        <div class="can-tag"><label class="campo" for="${k}-g">${esc(L('Tag di Twitch', 'Twitch tags', 'Etiquetas de Twitch'))}</label>
        <input type="text" id="${k}-g" data-campo="tag" data-non-salva autocomplete="off" placeholder="${esc(L('italiano, chill, ranked', 'english, chill, ranked', 'español, chill, ranked'))}"></div>
        <div class="can-note"></div>
        <div class="can-usate" hidden><span class="campo">${esc(L('Usati di recente', 'Used recently', 'Usados hace poco'))}</span><ul></ul></div>
        <div class="can-piede"><button type="button" class="btn mini" data-can="aggiorna"></button><button type="button" class="btn testo mini" data-can="annulla">${esc(L('Rimetti com’era', 'Undo changes', 'Deshacer cambios'))}</button></div>
      </div>`;
    const q = (s) => el.querySelector(s);
    el.addEventListener('input', (ev) => {
      const c = ev.target.dataset.campo; if (!c || !bozza) return;
      bozza[c] = c === 'tag' ? tagDi(ev.target.value) : ev.target.value;
      if (c === 'titolo' && /\n/.test(ev.target.value)) { bozza.titolo = ev.target.value = ev.target.value.replace(/\s*\n\s*/g, ' '); }
      disegna(ev.target);
    });
    el.addEventListener('keydown', (ev) => {
      if (ev.key !== 'Enter' || ev.isComposing || !ev.target.dataset.campo || ev.defaultPrevented) return;
      ev.preventDefault();
      if (v.invio) v.invio(); else aggiorna();
    });
    el.addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-can]'); if (!b) return;
      const c = b.dataset.can, i = Number(b.dataset.i);
      if (c === 'aggiorna') aggiorna();
      if (c === 'annulla') { bozza = voce(ora); disegna(); q('textarea').focus(); }
      if (c === 'allinea') { const g = voce(bozza); spedisci({ titolo: g.titolo, ...(g.categoria ? { giocoNome: g.categoria } : {}) }); }
      if (c === 'riprova') leggiCanale(true);
      if (c === 'usa') { bozza = { ...usate()[i] }; disegna(); q('textarea').focus(); }
      if (c === 'togli') { const s = scelte(); s.titoli = usate().filter((_, j) => j !== i); salva(); disegna(); (q('.can-usate button') || q('textarea')).focus(); }
    });
    cercaCategorie(q('[data-campo="categoria"]'), q('.cat-lista'), { alScegli: (g) => { bozza.categoria = String(g.name); disegna(); }, dilloSeVuoto: true });
    ascolta?.(el);
    viste.add(v); disegnaVista(v);
    leggiCanale();
    return v;
  }
  function disegnaVista(v, tranne) {
    const { el } = v, q = (s) => el.querySelector(s), pronta = ora?.dove.length && bozza;
    q('.can-campi').hidden = !pronta;
    q('.can-attesa').innerHTML = pronta ? '' : !ora && !errore ? `<p class="suggerimento">${esc(L('Leggo titolo e categoria…', 'Reading title and category…', 'Leyendo título y categoría…'))}</p>`
      : errore && !ora ? `<p class="suggerimento">${esc(errore)}</p><button type="button" class="btn secondario mini" data-can="riprova">${esc(L('Riprova', 'Try again', 'Reintentar'))}</button>`
        : `<p class="suggerimento">${esc(L('Collega Twitch o Kick a SocialBot e cambi titolo e categoria da qui.', 'Connect Twitch or Kick to SocialBot and you can change title and category from here.', 'Conecta Twitch o Kick a SocialBot y cambias título y categoría desde aquí.'))}</p>`;
    if (!pronta) return;
    for (const c of el.querySelectorAll('[data-campo]')) {
      const val = c.dataset.campo === 'tag' ? bozza.tag.join(', ') : bozza[c.dataset.campo];
      if (c !== tranne && c.value !== val) c.value = val;
      c.disabled = !puo();
    }
    q('.can-conta').textContent = bozza.titolo.length > LIMITI.titolo - 40 ? `${bozza.titolo.length}/${LIMITI.titolo}` : '';
    q('.can-tag').hidden = !ora.dove.some((d) => d.id === 'twitch');
    const nt = note(); if (q('.can-note').innerHTML !== nt) q('.can-note').innerHTML = nt;
    const lista = usate().map((x, i) => ({ x, i })).filter(({ x }) => x.titolo !== bozza.titolo || x.categoria !== bozza.categoria);
    q('.can-usate').hidden = !lista.length || !puo();
    const righe = lista.map(({ x, i }) => `<li><button type="button" class="can-usa" data-can="usa" data-i="${i}"><span>${esc(x.titolo)}</span>${x.categoria ? `<small>${esc(x.categoria)}</small>` : ''}</button><button type="button" class="sf-btn sf-rim" data-can="togli" data-i="${i}" aria-label="${esc(L('Togli dai recenti: ', 'Remove from recent: ', 'Quitar de recientes: ') + x.titolo)}">${ico('chiudi')}</button></li>`).join('');
    if (v.righe !== righe) { v.righe = righe; q('.can-usate ul').innerHTML = righe; }
    const c = cambio(), b = q('[data-can="aggiorna"]');
    q('.can-piede').hidden = !!v.invio;
    b.disabled = !c || manda || !testo(bozza.titolo, LIMITI.titolo) || !puo();
    b.textContent = manda ? L('Aggiorno…', 'Updating…', 'Actualizando…') : L(`Aggiorna su ${nomi()}`, `Update on ${nomi()}`, `Actualizar en ${nomi()}`);
    q('[data-can="annulla"]').hidden = !c || manda;
    v.dopo?.();
  }
  function disegna(tranne) {
    for (const v of [...viste]) { if (!v.el.isConnected) { viste.delete(v); continue; } disegnaVista(v, tranne); }
    barra();
  }
  function barra() {
    const b = doc.getElementById('studio-canale'); if (!b) return;
    b.hidden = !ora?.dove.length;
    if (b.hidden) return;
    const html = `${ico('scrivi')}<span class="can-b-t">${esc(ora.titolo || L('Metti un titolo', 'Add a title', 'Pon un título'))}</span>${ora.categoria ? `<span class="can-b-c">${esc(ora.categoria)}</span>` : ''}`;
    if (b.innerHTML !== html) b.innerHTML = html;
    b.title = L('Cambia titolo e categoria', 'Change title and category', 'Cambiar título y categoría');
  }

  function apri(perLive) {
    if (finestra) return finestra.promessa;
    const f = doc.createElement('dialog'), v0 = {}; let risposta = false;
    f.className = 'nov-finestra can-finestra';
    f.setAttribute('aria-labelledby', 'can-tit');
    f.innerHTML = `<div class="nov-testa"><h2 id="can-tit">${esc(perLive ? L('Vai in diretta così?', 'Go live like this?', '¿Sales en directo así?') : L('Titolo e categoria', 'Title and category', 'Título y categoría'))}</h2></div>
      <div class="nov-corpo">${perLive ? `<p class="can-intro">${esc(L('È rimasto quello dell’ultima diretta. Se oggi fai altro, cambialo qui: si aggiorna mentre parti.', 'This is what your last stream had. Doing something else today? Change it here: it updates as you go live.', 'Es lo que tenía tu último directo. Si hoy haces otra cosa, cámbialo aquí: se actualiza al salir.'))}</p>` : ''}<div class="can-casa"></div>
      ${perLive ? `<label class="riga-check"><input type="checkbox" id="can-mai"> ${esc(L('Le prossime volte parti senza chiedermelo', 'Next time go live without asking me', 'Las próximas veces sal sin preguntarme'))}</label>` : ''}</div>
      <div class="nov-piede"><button type="button" class="btn secondario" data-esci>${esc(perLive ? L('Non ancora', 'Not yet', 'Todavía no') : L('Chiudi', 'Close', 'Cerrar'))}</button> <button type="button" class="btn" data-vai></button></div>`;
    const vai = f.querySelector('[data-vai]');
    const promessa = new Promise((risolvi) => {
      const fine = async () => {
        if (manda) return;
        const c = cambio();
        if (c && testo(bozza.titolo, LIMITI.titolo)) { const tutto = await spedisci(c); if (!tutto && !perLive) return; }
        if (perLive) {
          if (f.querySelector('#can-mai').checked) { const s = scelte(); if (s) { s.chiediCanale = false; salva(); } }
          if (!c) ricorda(voce(ora));
        }
        risposta = true; f.close();
      };
      vai.addEventListener('click', fine);
      f.querySelector('[data-esci]').addEventListener('click', () => f.close());
      f.addEventListener('close', () => { viste.delete(v0.v); f.remove(); finestra = null; if (!risposta && ora) bozza = voce(ora); disegna(); risolvi(risposta); });
      doc.body.append(f); f.showModal();
      const v = v0.v = monta(f.querySelector('.can-casa'));
      v.invio = fine;
      v.dopo = () => { vai.disabled = manda || (!perLive && !cambio()); vai.innerHTML = perLive ? `${ico('onda')}${esc(L('Vai live', 'Go live', 'Salir en directo'))}` : esc(manda ? L('Aggiorno…', 'Updating…', 'Actualizando…') : L('Aggiorna', 'Update', 'Actualizar')); };
      disegna();
      if (perLive) vai.focus(); else f.querySelector('textarea').select();
    });
    finestra = { promessa };
    return promessa;
  }

  async function primaDiAndare(dest) {
    if (scelte()?.chiediCanale === false) return true;
    await Promise.race([leggiCanale(true), new Promise((r) => setTimeout(r, 4000))]);
    const fresco = Date.now() - aggiornato < 60 * 60e3;
    return vaChiesto({ chiedi: true, dest, ora, fresco }) ? apri(true) : true;
  }

  return { monta, leggi: leggiCanale, apri, primaDiAndare, barra, inCorso: () => !!finestra };
}
