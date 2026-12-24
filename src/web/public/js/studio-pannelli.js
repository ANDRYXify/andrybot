// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
const MINUTO = 60000;
export const COSE = ['follow', 'sub', 'regalo', 'bit', 'kicks', 'raid', 'dono'];
export const NUMERI = ['tempo', 'messaggi', 'persone', 'follow', 'sub', 'bit', 'kicks', 'raid', 'clip', 'donazioni'];
export const AZIONI = ['momento', 'clip', 'pubblicita', 'raid', 'emote', 'prova'];

export const nascosti = (v) => [...new Set((Array.isArray(v) ? v : []).filter((x) => typeof x === 'string' && /^[a-z]{2,3}:[a-z]{1,12}$/.test(x)))].slice(0, 40);

export function raggruppa(voci, via = []) {
  const out = [];
  for (const v of Array.isArray(voci) ? voci : []) {
    if (!COSE.includes(v?.cosa) || via.includes('at:' + v.cosa)) continue;
    const p = out.at(-1);
    if (v.cosa === 'follow' && p?.cosa === 'follow' && p.ultimo - v.ts < 2 * MINUTO) { p.altri++; p.ultimo = v.ts; if (p.nomi.length < 12) p.nomi.push(v.chi); continue; }
    out.push({ ...v, altri: 0, ultimo: v.ts, nomi: [v.chi] });
  }
  return out;
}

export function avanzamento(g, conti) {
  const ora = Math.round(((Number(g?.partenza) || 0) + (Number(conti?.[g?.id]) || 0)) * 100) / 100, meta = Math.max(0, Number(g?.obiettivo) || 0);
  return { ora, meta, parte: meta ? Math.max(0, Math.min(1, ora / meta)) : 0, fatto: meta > 0 && ora >= meta };
}

export function daQuanto(ms, L) {
  const m = Math.floor(Math.max(0, ms) / MINUTO);
  if (m < 1) return L('ora', 'now', 'ahora');
  if (m < 60) return m + ' min';
  if (m < 1440) return Math.floor(m / 60) + ' h';
  return Math.floor(m / 1440) + L(' g', ' d', ' d');
}
export const durata = (ms) => { const m = Math.floor(Math.max(0, ms) / MINUTO); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };

export function creaPannelli({ L, esc, ico, api, avvisa, soldi, numero, scegli, chiedi, conferma, vai, nuovo, scelte, salva, tasti, proprietario }) {
  const box = {};
  let voci = null, adesso = null, traguardi = null, pagina = 0, rilegge = null, occupato = '';
  const via = () => nascosti(scelte()?.pannelli);
  const N = (n) => numero(n);

  const parole = (v) => {
    const chi = v.chi ? `<b>${esc(v.chi)}</b>` : `<b>${esc(L('Qualcuno', 'Someone', 'Alguien'))}</b>`, q = v.quanto;
    if (v.cosa === 'follow') return v.altri ? L(`${chi} e altri ${N(v.altri)} ti seguono`, `${chi} and ${N(v.altri)} more followed`, `${chi} y ${N(v.altri)} más te siguen`) : L(`${chi} ti segue`, `${chi} followed`, `${chi} te sigue`);
    if (v.cosa === 'sub') return q > 1 ? L(`${chi} rinnova, ${q} mesi`, `${chi} resubscribed, ${q} months`, `${chi} renueva, ${q} meses`) : L(`${chi} si abbona`, `${chi} subscribed`, `${chi} se suscribe`);
    if (v.cosa === 'regalo') return q === 1 ? L(`${chi} regala un abbonamento`, `${chi} gifted a sub`, `${chi} regala una suscripción`) : L(`${chi} regala ${N(q)} abbonamenti`, `${chi} gifted ${N(q)} subs`, `${chi} regala ${N(q)} suscripciones`);
    if (v.cosa === 'bit') return `${chi} ${L('lancia', 'cheered', 'lanza')} ${N(q)} Bit`;
    if (v.cosa === 'kicks') return `${chi} ${L('manda', 'sent', 'manda')} ${N(q)} Kicks`;
    if (v.cosa === 'raid') return L(`${chi} arriva in raid con ${N(q)}`, `${chi} raided with ${N(q)}`, `${chi} llega en raid con ${N(q)}`);
    return `${chi} ${L('dona', 'donated', 'dona')} ${esc(soldi(q, v.valuta))}`;
  };
  const vuoto = (t, dove, testo) => `<p class="suggerimento pan-vuoto">${t}</p>${dove ? `<p><button type="button" class="btn secondario mini" data-pan-vai="${dove}">${esc(testo)}</button></p>` : ''}`;

  const disegni = {
    attivita(b) {
      if (!voci) return '';
      const righe = raggruppa(voci, via()), ora = Date.now();
      if (!righe.length) return vuoto(voci.length ? L('Quello che è successo l’hai nascosto dal menù qui sopra.', 'You hid what happened from the menu above.', 'Has ocultado lo que ha pasado desde el menú de arriba.') : L('Follow, abbonamenti, Bit, raid e donazioni compaiono qui appena arrivano.', 'Follows, subs, Bits, raids and donations show up here as they arrive.', 'Follows, suscripciones, Bits, raids y donaciones aparecen aquí en cuanto llegan.'));
      const su = b.scrollTop;
      queueMicrotask(() => { b.scrollTop = su; });
      return `<ul class="pan-lista">${righe.map((v) => `<li class="pan-v pan-${v.cosa}"${v.altri ? ` title="${esc(v.nomi.filter(Boolean).join(', '))}"` : ''}>
        <span class="pan-che">${parole(v)}${v.testo ? `<q>${esc(v.testo)}</q>` : ''}</span>
        <time datetime="${new Date(v.ts).toISOString()}">${esc(daQuanto(ora - v.ts, L))}</time>
        ${v.altri ? '' : `<button type="button" class="pan-ico" data-pan-rimanda="${esc(v.id)}" title="${esc(L('Rimanda l’avviso in scena', 'Show the alert again', 'Volver a mostrar el aviso'))}" aria-label="${esc(L(`Rimanda l’avviso di ${v.chi || 'qualcuno'}`, `Show the alert for ${v.chi || 'someone'} again`, `Volver a mostrar el aviso de ${v.chi || 'alguien'}`))}">${ico('aggiorna')}</button>`}</li>`).join('')}</ul>`;
    },
    numeri() {
      const a = adesso; if (!a) return '';
      const nomi = nomiNumeri(), v = via(), live = a.live, dati = live ? { ...a.stasera } : a.ultima;
      if (!live && !dati) return vuoto(L('Alla prima diretta qui trovi spettatori, messaggi e nuovi arrivati.', 'Once you go live, viewers, messages and newcomers show up here.', 'En tu primer directo aquí verás espectadores, mensajes y recién llegados.'));
      const tempo = live ? Date.now() - live.dal : dati.durataMs;
      const testa = live
        ? `<p class="pan-su"><b>${live.spettatori == null ? '–' : N(live.spettatori)}</b> ${esc(live.spettatori === 1 ? L('spettatore', 'viewer', 'espectador') : L('spettatori', 'viewers', 'espectadores'))}${live.picco ? ` <span>${esc(L('massimo', 'peak', 'máximo'))} ${N(live.picco)}</span>` : ''}</p>`
        : `<p class="pan-su"><b>${N(dati.picco)}</b> ${esc(L('al massimo, l’ultima volta', 'at peak, last time', 'como máximo, la última vez'))}</p>`;
      const righe = NUMERI.filter((k) => !v.includes('nu:' + k) && (k === 'tempo' || Number.isFinite(dati[k])))
        .filter((k) => k !== 'kicks' && k !== 'donazioni' || dati[k] > 0)
        .map((k) => `<div><dt>${esc(nomi[k])}</dt><dd>${k === 'tempo' ? durata(tempo) : N(dati[k])}</dd></div>`);
      return testa + `<dl class="pan-numeri">${righe.join('')}</dl>`;
    },
    obiettivi() {
      if (!traguardi) return '';
      const g = traguardi.goals.filter((x) => x.attivo !== false);
      if (!g.length) return vuoto(L('Metti un obiettivo di follower, abbonamenti, Bit o donazioni: qui e in scena vedi quanto manca.', 'Set a follower, sub, Bits or donation goal: here and on screen you see how far off it is.', 'Pon un objetivo de seguidores, suscripciones, Bits o donaciones: aquí y en pantalla ves cuánto falta.'), 'alert', L('Crea un obiettivo', 'Create a goal', 'Crear un objetivo'));
      const tipi = { follower: L('Follower', 'Followers', 'Seguidores'), sub: L('Abbonamenti', 'Subs', 'Suscripciones'), bit: 'Bit', euro: L('Donazioni', 'Donations', 'Donaciones') };
      return `<ul class="pan-lista">${g.map((x) => {
        const s = avanzamento(x, traguardi.conti), q = (n) => (x.tipo === 'euro' ? esc(soldi(n, traguardi.valuta)) : N(n)), nome = x.titolo || tipi[x.tipo] || '';
        return `<li class="pan-ob${s.fatto ? ' fatto' : ''}"><span>${esc(nome)}</span><b>${q(s.ora)}<small> / ${q(s.meta)}</small></b><progress max="1" value="${s.parte}" aria-label="${esc(nome)}"></progress></li>`;
      }).join('')}</ul>`;
    },
    azioni() {
      const n = nomiAzioni(), v = via(), buone = AZIONI.filter((k) => !v.includes('az:' + k));
      if (!buone.length) return vuoto(L('Le hai nascoste tutte: riaccendile dal menù qui sopra.', 'You hid them all: turn them back on from the menu above.', 'Las has ocultado todas: vuelve a activarlas en el menú de arriba.'));
      return `<div class="pan-tasti">${buone.map((k) => `<button type="button" class="btn secondario" data-pan-az="${k}"${occupato === k ? ' disabled' : ''}>${ico(n[k][1])}<span>${esc(n[k][0])}</span></button>`).join('')}</div>`;
    },
    tasti() {
      const p = tasti.plancia(); if (!p) return '';
      const pagine = p.pagine || [], ora = pagine[pagina] || pagine[0], pieni = (ora?.tasti || []).map((t, i) => [t, i]);
      if (!pagine.some((x) => x.tasti?.length)) return vuoto(L('I tasti che crei in CONSOLify arrivano anche qui: suoni, frasi, video, cambi di scena.', 'The keys you make in CONSOLify land here too: sounds, lines, videos, scene changes.', 'Las teclas que creas en CONSOLify llegan también aquí: sonidos, frases, vídeos, cambios de escena.'), 'consolify', L('Crea i tuoi tasti', 'Make your keys', 'Crea tus teclas'));
      const linguette = pagine.length > 1 ? `<div class="pan-pagine" role="group" aria-label="${esc(L('Pagine', 'Pages', 'Páginas'))}">${pagine.map((x, i) => `<button type="button" data-pan-pagina="${i}" aria-pressed="${x === ora}">${esc(x.nome || '#' + (i + 1))}</button>`).join('')}</div>` : '';
      return linguette + `<div class="pan-plancia">${pieni.map(([t, i]) => `<button type="button" class="pan-tasto" data-pan-tasto="${i}"${t.colore ? ` style="--tinta:${esc(t.colore)}"` : ''} title="${esc(tasti.nome(t))}">${tasti.icona(t)}<span>${esc(tasti.nome(t))}</span></button>`).join('')}</div>`;
    },
  };
  const nomiNumeri = () => ({ tempo: L('In onda da', 'On air for', 'En directo desde hace'), messaggi: L('Messaggi', 'Messages', 'Mensajes'), persone: L('Persone in chat', 'People chatting', 'Personas en el chat'), follow: L('Nuovi follower', 'New followers', 'Nuevos seguidores'),
    sub: L('Abbonamenti', 'Subs', 'Suscripciones'), bit: 'Bit', kicks: 'Kicks', raid: 'Raid', clip: 'Clip', donazioni: L('Donazioni', 'Donations', 'Donaciones') });
  const nomiAzioni = () => ({ momento: [L('Segna il momento', 'Mark the moment', 'Marcar el momento'), 'segnaposto'], clip: [L('Fai una clip', 'Make a clip', 'Hacer un clip'), 'clip'], pubblicita: [L('Pubblicità', 'Ad break', 'Anuncios'), 'orologio'],
    raid: [L('Manda un raid', 'Start a raid', 'Lanzar un raid'), 'rocket'], emote: [L('Solo emote, 2 min', 'Emote-only, 2 min', 'Solo emotes, 2 min'), 'faccina'], prova: [L('Prova un avviso', 'Test an alert', 'Probar un aviso'), 'megafono'] });
  const nomiCose = () => ({ follow: L('Follow', 'Follows', 'Follows'), sub: L('Abbonamenti', 'Subs', 'Suscripciones'), regalo: L('Abbonamenti regalati', 'Gifted subs', 'Suscripciones regaladas'), bit: 'Bit', kicks: 'Kicks', raid: 'Raid', dono: L('Donazioni', 'Donations', 'Donaciones') });

  function disegna(k) {
    const b = box[k]; if (!b) return;
    const fuoco = b.contains(b.ownerDocument.activeElement) ? [...b.querySelectorAll('button')].indexOf(b.ownerDocument.activeElement) : -1;
    b.innerHTML = disegni[k](b);
    if (fuoco >= 0) (b.querySelectorAll('button')[fuoco] || b.querySelector('button'))?.focus();
  }
  async function leggi(k) {
    try {
      if (k === 'attivita') {
        const prima = voci?.[0], r = await api('/api/streamer/attivita');
        voci = r.voci || [];
        if (prima && voci[0] && voci[0].id !== prima.id && !via().includes('at:' + voci[0].cosa)) nuovo('attivita');
      }
      if (k === 'numeri') adesso = await api('/api/streamer/adesso');
      if (k === 'obiettivi') traguardi = { goals: [], conti: {}, ...await api('/api/streamer/obiettivi') };
      if (k === 'tasti') await tasti.leggi();
      disegna(k);
    } catch (e) { const b = box[k]; if (b && !b.firstElementChild) b.innerHTML = vuoto(esc(e.message)) + `<p><button type="button" class="btn secondario mini" data-pan-riprova="${k}">${esc(L('Riprova', 'Try again', 'Reintentar'))}</button></p>`; }
  }

  async function fai(k) {
    if (k === 'momento') { await api('/api/streamer/regia/marker', { method: 'POST', body: {} }); return avvisa(L('Momento segnato nel video della diretta.', 'Moment marked in the stream’s video.', 'Momento marcado en el vídeo del directo.'), 'ok'); }
    if (k === 'clip') { const r = await api('/api/streamer/regia/clip', { method: 'POST' }); if (r.url) avvisa(L('Clip fatta: la trovi fra le ultime clip.', 'Clip made: it’s among your latest clips.', 'Clip hecho: está entre tus últimos clips.'), 'ok'); return null; }
    if (k === 'pubblicita') {
      const s = await scegli({ titolo: L('Quanta pubblicità mando?', 'How long an ad break?', '¿Cuántos anuncios pongo?'), testo: L('Parte subito, e chi guarda non ti vede finché dura.', 'It starts right away, and viewers can’t see you while it lasts.', 'Empieza ya, y mientras dura no te ven.'), scelte: [30, 60, 90, 120, 180].map((n) => ({ id: String(n), nome: n < 60 ? n + ' s' : n % 60 ? '1 min 30 s' : n / 60 + ' min' })) });
      if (!s) return null;
      await api('/api/streamer/regia/pubblicita', { method: 'POST', body: { durata: Number(s), fra: 0 } });
      return avvisa(L('Pubblicità in onda.', 'Ads running.', 'Anuncios en marcha.'), 'ok');
    }
    if (k === 'raid') {
      const canale = await chiedi({ titolo: L('A chi porti la tua chat?', 'Who gets your viewers?', '¿A quién llevas tu chat?'), ok: L('Prepara il raid', 'Start the raid', 'Preparar el raid') });
      if (!canale) return null;
      const r = await api('/api/streamer/regia/raid', { method: 'POST', body: { canale } });
      return avvisa(L(`Raid verso ${r.target || canale} in partenza.`, `Raid to ${r.target || canale} starting.`, `Raid a ${r.target || canale} en marcha.`), 'ok');
    }
    if (k === 'emote') { const r = await api('/api/streamer/regia/solo-emote', { method: 'POST', body: { secondi: 120 } }); return avvisa(r.esito === 'gia' ? L('La chat era già in solo emote.', 'Chat was already emote-only.', 'El chat ya estaba en solo emotes.') : L('Chat in solo emote: torna normale da sola.', 'Chat is emote-only: it goes back by itself.', 'Chat en solo emotes: vuelve sola a la normalidad.'), 'ok'); }
    const n = nomiCose(), s = await scegli({ titolo: L('Quale avviso provo?', 'Which alert should I test?', '¿Qué aviso pruebo?'), scelte: [['follow', n.follow], ['sub', n.sub], ['cheer', 'Bit'], ['raid', 'Raid'], ['donazione', n.dono]].map(([id, nome]) => ({ id, nome })) });
    if (s) await api('/api/alert/prova', { method: 'POST', body: { kind: s } });
    return null;
  }

  async function clic(ev) {
    const b = ev.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.panVai) vai(d.panVai);
    if (d.panRiprova) leggi(d.panRiprova);
    if (d.panPagina) { pagina = Number(d.panPagina); disegna('tasti'); }
    if (d.panRimanda) {
      b.disabled = true;
      try {
        const r = await api('/api/streamer/attivita/rimanda', { method: 'POST', body: { id: d.panRimanda } });
        if (!r.ok) avvisa(r.motivo === 'overlay' ? L('Nessun overlay aperto: l’avviso non avrebbe dove comparire.', 'No overlay is open: the alert would have nowhere to show.', 'No hay ningún overlay abierto: el aviso no tendría dónde aparecer.') : L('Questo avviso è spento in Overlay Studio.', 'This alert is off in Overlay Studio.', 'Este aviso está apagado en Overlay Studio.'), 'errore');
      } catch (e) { avvisa(e.message, 'errore'); }
      b.disabled = false;
    }
    if (d.panAz && !occupato) {
      occupato = d.panAz; b.disabled = true;
      try { await fai(d.panAz); } catch (e) { avvisa(e.message, 'errore'); }
      occupato = ''; disegna('azioni');
    }
    if (d.panTasto) {
      const p = tasti.plancia(), t = (p.pagine[pagina] || p.pagine[0]).tasti[Number(d.panTasto)]; if (!t || b.disabled) return;
      if (t.conferma && !(await conferma(tasti.nome(t)))) return;
      b.disabled = true;
      let r; try { r = await tasti.premi(t); } catch (e) { r = { ok: false, mostra: e.message }; }
      b.disabled = false; b.classList.add(r.ok ? 'bene' : 'male'); setTimeout(() => b.classList.remove('bene', 'male'), 900);
      if (!r.ok) avvisa(`${tasti.nome(t)}: ${r.mostra || L('non riuscito', 'failed', 'falló')}`, 'errore');
    }
  }

  return {
    monta(k, el) { if (box[k] === el) return; box[k] = el; el.addEventListener('click', clic); leggi(k); if (k === 'azioni') disegna(k); },
    cenno() { if (!rilegge) rilegge = setTimeout(() => { rilegge = null; leggi('attivita'); }, 700); },
    traguardi(d) { traguardi = { ...traguardi, goals: Array.isArray(d.goals) ? d.goals : traguardi?.goals || [], conti: d.conti || {} }; disegna('obiettivi'); },
    rileggi(k) { for (const x of k ? [k] : Object.keys(box)) if (box[x]?.isConnected && x !== 'azioni') leggi(x); },
    tic() { for (const k of ['attivita', 'numeri']) if (box[k]?.checkVisibility?.() && !box[k].contains(box[k].ownerDocument.activeElement)) disegna(k); },
    voci(k) {
      const quali = { attivita: ['at', COSE.filter((x) => x !== 'dono' || proprietario()), nomiCose()], numeri: ['nu', NUMERI, nomiNumeri()], azioni: ['az', AZIONI, Object.fromEntries(Object.entries(nomiAzioni()).map(([a, b]) => [a, b[0]]))] }[k];
      if (!quali) return [];
      const [p, elenco, nomi] = quali;
      return [...elenco.map((x) => ({ testo: nomi[x], resta: true, acceso: () => !via().includes(`${p}:${x}`), fai: () => { const id = `${p}:${x}`, v = via(); scelte().pannelli = v.includes(id) ? v.filter((y) => y !== id) : [...v, id]; salva(); disegna(k); } })), '-'];
    },
  };
}
