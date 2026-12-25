// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import { creaRiquadro, metti, prendi } from './studio-riquadro.js';

const FERMO_PRIMA = 350, FERMO_DOPO = 650;

export function apriPassaggi({ L, esc, durata, P, fermo, W, H, nomi, max, guasto, scelta, mie, scegli, sagoma, cambia, togli, nuovoId, dura, disegna }) {
  let quale = scelta(), o = structuredClone(P.risolvi(quale, mie()) || P.PRONTE.dissolvenza), corre = !fermo, da = performance.now(), qui = 0, mette = false, rifaiProvini = 'pronte', attesa = 0, sicuro = 0;
  const mia = () => (/^m:/.test(quale) ? mie().find((x) => 'm:' + x.id === quale) : null);
  const forme = {
    tutto: L('Tutto insieme', 'All together', 'Todo a la vez'), tendina: L('Tendina', 'Wipe', 'Cortinilla'), cerchio: L('Cerchio', 'Circle', 'Círculo'), orologio: L('Orologio', 'Clock', 'Reloj'), strisce: L('Strisce', 'Stripes', 'Franjas'),
    quadri: L('Quadretti', 'Squares', 'Cuadros'), inchiostro: L('Inchiostro', 'Ink', 'Tinta'), retino: L('Retino', 'Dots', 'Trama'), luce: L('Dal buio alla luce', 'Dark to light', 'De oscuro a claro'), immagine: L('Una tua immagine', 'An image of yours', 'Una imagen tuya'),
  };
  const moti = {
    fermo: L('Ferme', 'Still', 'Quietas'), spinge: L('Si spingono', 'Push', 'Se empujan'), copre: L('La nuova copre', 'New one covers', 'La nueva cubre'), zoom: L('Zoom', 'Zoom', 'Zoom'), gira: L('Vortice', 'Vortex', 'Vórtice'),
    sfoca: L('Sfocate', 'Blurred', 'Borrosas'), disturbo: L('Disturbo', 'Glitch', 'Interferencia'), colpo: L('Colpo', 'Impact', 'Golpe'),
  };
  const curve = { dolce: L('Morbida', 'Smooth', 'Suave'), lineare: L('Costante', 'Steady', 'Constante'), accelera: L('Accelera', 'Speeds up', 'Acelera'), frena: L('Frena alla fine', 'Slows at the end', 'Frena al final'), rimbalzo: L('Con rimbalzo', 'With a bounce', 'Con rebote') };
  const gesti = {
    niente: L('Insieme alla scena', 'Together with the scene', 'Junto con la escena'), dissolve: L('Dissolvono', 'Fade in', 'Se funden'), scivola: L('Scivolano dentro', 'Slide in', 'Se deslizan'), cresce: L('Crescono', 'Grow', 'Crecen'),
    cade: L('Cadono dall’alto', 'Drop from above', 'Caen desde arriba'), gira: L('Girano', 'Spin in', 'Giran'), sfoca: L('Arrivano sfocati', 'Come out of a blur', 'Llegan borrosos'), subito: L('Di colpo', 'All at once', 'De golpe'),
  };
  const s = (ms) => `${(ms / 1000).toLocaleString(document.documentElement.lang || 'it', { maximumFractionDigits: 2 })} s`;
  const dice = (via, v) => (/ms$|passo$|dopo$/.test(via) ? s(v) : /verso$/.test(via) ? `${Math.round(v)}°` : via === 'grana' ? String(Math.round(v)) : `${Math.round(v * 100)}%`);
  const provini = (chi, ora) => `<div class="fx-ricette">${Object.entries(chi).map(([k, n]) => `<button type="button" data-pa="${esc(k)}" aria-pressed="${k === ora}"><canvas width="${W > H ? 160 : 90}" height="${W > H ? 90 : 160}" aria-hidden="true"></canvas>${esc(n)}</button>`).join('')}</div>`;
  const elenco = (nome, via, chi, ora) => `<div class="fx-riga lunga"><label for="pa-${via.replace('.', '-')}">${nome}</label><select id="pa-${via.replace('.', '-')}" data-pa-via="${via}">${Object.entries(chi).map(([k, n]) => `<option value="${k}"${k === ora ? ' selected' : ''}>${n}</option>`).join('')}</select></div>`;
  const verso = (via) => `${riga(via, L('Direzione', 'Direction', 'Dirección'))}<div class="fx-versi">${[0, 45, 90, 135, 180, 225, 270, 315].map((g) => `<button type="button" class="btn secondario mini" data-pa-verso="${via}:${g}" style="--g:${g}deg" aria-label="${g}°"><span aria-hidden="true">➜</span></button>`).join('')}</div>`;

  const pagine = {
    pronte: () => {
      const m = mia(), tue = Object.fromEntries(mie().map((x) => ['m:' + x.id, x.nome]));
      return `${m ? `<div class="fx-riga lunga"><label for="pa-nome">${L('Nome', 'Name', 'Nombre')}</label><input type="text" id="pa-nome" maxlength="40" value="${esc(m.nome)}"></div>` : ''}
        ${mie().length ? `<h3>${L('Le tue', 'Yours', 'Las tuyas')}</h3>${provini(tue, quale)}` : ''}
        <h3>${L('Pronte', 'Ready made', 'Listas')}</h3>${provini({ taglio: L('Taglio', 'Cut', 'Corte'), dissolvenza: nomi.dissolvenza, ...Object.fromEntries(Object.keys(P.PRONTE).filter((k) => k !== 'dissolvenza').map((k) => ['p:' + k, nomi[k]])) }, quale)}
        <p class="suggerimento">${L('Parti da quella che ti piace e cambiala: la tua versione si salva da sola fra «Le tue».', 'Start from one you like and change it: your version saves itself under “Yours”.', 'Parte de la que te guste y cámbiala: tu versión se guarda sola en «Las tuyas».')}</p>`;
    },
    forma: () => `${provini(forme, o.forma)}
      ${o.forma === 'immagine' ? `<div class="fx-lut"><p>${o.immagine ? esc(o.immagine.nome) : L('Scegli un’immagine: dove è scura la scena nuova arriva prima.', 'Choose an image: the new scene comes in first where it is dark.', 'Elige una imagen: la escena nueva llega antes donde es oscura.')}</p><label class="btn secondario mini">${L('Scegli l’immagine', 'Choose the image', 'Elige la imagen')}<input type="file" accept="image/*" data-pa-sagoma class="solo-lettori"></label></div>` : ''}
      ${P.CON_CENTRO.includes(o.forma) ? `<p class="suggerimento">${L('Premi sull’anteprima per scegliere da dove parte.', 'Press on the preview to choose where it starts from.', 'Pulsa en la vista previa para elegir desde dónde empieza.')}</p>` : ''}
      ${P.CON_VERSO.includes(o.forma) ? verso('verso') : ''}
      ${P.CON_GRANA.includes(o.forma) ? riga('grana', o.forma === 'inchiostro' ? L('Macchie più fitte', 'Finer blots', 'Manchas más finas') : L('Quanti', 'How many', 'Cuántos')) : ''}
      ${o.forma === 'tutto' ? '' : `${riga('morbido', L('Bordo morbido', 'Soft edge', 'Borde suave'))}<label class="riga-check"><input type="checkbox" data-pa-si="contrario"${o.contrario ? ' checked' : ''}> ${L('Al contrario', 'Reversed', 'Al revés')}</label>`}`,
    moto: () => `${provini(moti, o.moto)}
      ${['spinge', 'copre'].includes(o.moto) ? verso('verso') : ''}${['fermo', 'spinge', 'copre'].includes(o.moto) ? '' : riga('forza', L('Quanto forte', 'How strong', 'Con cuánta fuerza'))}
      ${['zoom', 'gira'].includes(o.moto) ? `<p class="suggerimento">${L('Premi sull’anteprima per scegliere il centro.', 'Press on the preview to choose the centre.', 'Pulsa en la vista previa para elegir el centro.')}</p>` : ''}
      ${riga('ms', L('Durata', 'Duration', 'Duración'))}${elenco(L('Andatura', 'Pace', 'Ritmo'), 'curva', curve, o.curva)}`,
    luce: () => `<div class="fx-riga"><label for="pa-tinta">${L('Colore', 'Colour', 'Color')}</label><input type="color" id="pa-tinta" value="${o.tinta}"></div>
      ${o.forma === 'tutto' ? `<p class="suggerimento">${L('Il bordo acceso serve una forma: scegline una in «Forma».', 'A glowing edge needs a shape: pick one under “Shape”.', 'El borde encendido necesita una forma: elige una en «Forma».')}</p>` : riga('bordo', L('Bordo acceso', 'Glowing edge', 'Borde encendido'))}
      ${riga('lampo', L('Lampo a metà', 'Flash halfway', 'Destello a la mitad'))}
      ${o.lampo > .5 ? `<p class="suggerimento">${L('Un lampo pieno su tutto lo schermo dà fastidio a chi è sensibile alla luce: se cambi scena spesso, tienilo basso.', 'A full-screen flash bothers people sensitive to light: if you change scene often, keep it low.', 'Un destello a pantalla completa molesta a quien es sensible a la luz: si cambias de escena a menudo, mantenlo bajo.')}</p>` : ''}`,
    pezzi: () => `<label class="riga-check"><input type="checkbox" data-pa-si="resta"${o.resta ? ' checked' : ''}> ${L('Chi c’è in tutte e due le scene non sparisce: si sposta al posto nuovo', 'Whatever is in both scenes does not vanish: it moves to its new place', 'Lo que está en las dos escenas no desaparece: se mueve a su sitio nuevo')}</label>
      <p class="suggerimento">${L('La webcam scivola dov’è nella scena nuova, e l’overlay resta fermo mentre cambia tutto il resto.', 'The webcam glides to where it sits in the new scene, and the overlay stays put while everything else changes.', 'La webcam se desliza a donde está en la escena nueva, y el overlay se queda quieto mientras cambia todo lo demás.')}</p>
      ${elenco(L('Gli altri pezzi', 'The other pieces', 'Las demás piezas'), 'pezzi.gesto', gesti, o.pezzi.gesto)}
      ${o.pezzi.gesto === 'niente' ? '' : `${o.pezzi.gesto === 'scivola' ? verso('pezzi.verso') : ''}${riga('pezzi.dopo', L('Il primo parte dopo', 'The first starts after', 'El primero empieza tras'))}${riga('pezzi.passo', L('Uno ogni', 'One every', 'Uno cada'))}${o.pezzi.gesto === 'subito' ? '' : riga('pezzi.ms', L('Ognuno dura', 'Each lasts', 'Cada uno dura'))}`}
      <p class="suggerimento">${L('Vuoi decidere una fonte sola? Sceglila nello Studio e apri «Come entra e come esce» nelle sue proprietà: vince lei.', 'Want to decide for one source only? Pick it in the Studio and open “How it comes in and out” in its properties: that one wins.', '¿Quieres decidir solo una fuente? Elígela en el Estudio y abre «Cómo entra y cómo sale» en sus propiedades: gana ella.')}</p>`,
  };

  const R = creaRiquadro({
    L, durata, pagine, classe: 'fx-passaggi', titolo: L('La tua transizione', 'Your transition', 'Tu transición'),
    vista: `<canvas width="${W > H ? 720 : 360}" height="${W > H ? 405 : 640}" aria-hidden="true"></canvas>
      <div class="fx-tempo"><button type="button" class="btn secondario mini" data-pa-corre></button><input type="range" id="pa-tempo" min="0" max="1000" value="0" aria-label="${L('Punto della transizione', 'Point of the transition', 'Punto de la transición')}"><output></output></div>
      <p class="fx-nota" role="status"></p>`,
    schede: { pronte: L('Scegli', 'Choose', 'Elige'), forma: L('Forma', 'Shape', 'Forma'), moto: L('Movimento', 'Movement', 'Movimiento'), luce: L('Luce', 'Light', 'Luz'), pezzi: L('Pezzi', 'Pieces', 'Piezas') },
    svuota: { testo: L('Elimina questa', 'Delete this one', 'Eliminar esta'), fai: () => {
      const m = mia(); if (!m) return;
      if (!sicuro) { sicuro = setTimeout(calma, 4000); via.textContent = L('Premi ancora per eliminarla', 'Press again to delete it', 'Pulsa otra vez para eliminarla'); return; }
      calma(); togli(m.id); prendiQuale(scelta());
    } },
    nomeAcceso: L('Animata', 'Animated', 'Animada'), acceso: () => quale !== 'taglio', accendi: (si) => prendiQuale(si ? 'dissolvenza' : 'taglio', true),
    regola: { valore: (via) => prendi(o, via), misura: (via) => P.MISURE[via], passo: (via) => (/ms$|passo$|dopo$/.test(via) ? 50 : P.MISURE[via][1] > 2 ? 1 : .01), dice, muovi: (via, v) => tocca(via, v) },
    entrata: (k) => { rifaiProvini = k; stato(); }, giro, ritrova: () => document.getElementById('studio-trans-crea'), uscita: () => { clearTimeout(sicuro); if (attesa) { clearTimeout(attesa); nomina(); } },
  });
  const { carta, pagina, riga } = R, tela = carta.querySelector('.fx-vista canvas'), tempo = carta.querySelector('#pa-tempo'), avvia = carta.querySelector('[data-pa-corre]'), nota = carta.querySelector('.fx-nota'), via = carta.querySelector('[data-fx-via]');

  function prendiQuale(q, dillo) {
    quale = q; const x = P.risolvi(q, mie()); if (x) o = structuredClone(x);
    if (dillo) scegli(q);
    riparti();
  }
  function nomina() { attesa = 0; const m = mia(), x = pagina.querySelector('#pa-nome'); if (m && x) cambia({ ...m, nome: x.value }); }
  function calma() { clearTimeout(sicuro); sicuro = 0; via.textContent = L('Elimina questa', 'Delete this one', 'Eliminar esta'); }
  function riparti() { qui = 0; da = performance.now(); if (!fermo) corre = true; stato(); }
  function stato() {
    avvia.textContent = corre ? L('Ferma', 'Pause', 'Pausa') : L('Riproduci', 'Play', 'Reproducir');
    via.hidden = !mia();
    nota.textContent = guasto() ? L('Qui la scheda video non risponde: in onda va una dissolvenza semplice.', 'The graphics card is not responding here: a plain fade goes on air.', 'Aquí la tarjeta gráfica no responde: en el aire sale un fundido simple.') : quale === 'taglio' ? L('Col taglio la scena cambia di colpo.', 'With a cut the scene changes at once.', 'Con el corte la escena cambia de golpe.') : '';
  }
  function salva() {
    let m = mia();
    if (!m) {
      if (mie().length >= max) { nota.textContent = L(`Ne hai già ${max}: eliminane una per farne un’altra.`, `You already have ${max}: delete one to make another.`, `Ya tienes ${max}: elimina una para hacer otra.`); return; }
      m = { id: nuovoId(), nome: `${nomi[quale.replace(/^p:/, '')] || nomi.dissolvenza} (${L('mia', 'mine', 'mía')})` };
    }
    quale = 'm:' + m.id; cambia({ ...o, id: m.id, nome: m.nome }); stato();
  }
  function tocca(dove, v, rifai) { metti(o, dove, v); o = { ...o, ...P.normalizzaPassaggio(o) }; salva(); if (rifai) R.disegna(); }
  const chi = () => ({ pronte: (k) => P.risolvi(k, mie()), forma: (k) => ({ ...o, forma: k, moto: 'fermo', lampo: 0 }), moto: (k) => ({ ...o, moto: k }) })[R.scheda()];
  function provino() {
    const b = pagina.querySelector('[data-pa]:not([data-fatto])'); if (!b) { rifaiProvini = ''; return; }
    b.dataset.fatto = '1'; const x = chi()?.(b.dataset.pa), t = b.firstElementChild;
    disegna(t, x || P.PRONTE.dissolvenza, x ? dura(x) * .45 : 0);
  }
  function giro() {
    if (rifaiProvini) provino();
    const x = quale === 'taglio' ? null : o, T = x ? dura(x) : 0, tutto = FERMO_PRIMA + T + FERMO_DOPO;
    if (corre) { qui = (performance.now() - da) % tutto; if (document.activeElement !== tempo) tempo.value = T ? Math.min(1, Math.max(0, qui - FERMO_PRIMA) / T) * 1000 : 0; }
    const ms = corre ? Math.max(0, qui - FERMO_PRIMA) : tempo.value / 1000 * T;
    tempo.nextElementSibling.textContent = s(Math.min(T, ms));
    disegna(tela, x || { ...P.PRONTE.dissolvenza, ms: 1 }, x ? ms : ms > 0 ? 1e6 : 0);
  }

  carta.addEventListener('click', (ev) => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b === avvia) { corre = !corre; da = performance.now() - tempo.value / 1000 * dura(o) - FERMO_PRIMA; stato(); }
    if (b.dataset.pa) { const k = b.dataset.pa, dove = R.scheda(); if (dove === 'pronte') { prendiQuale(k, true); R.disegna(); } else { tocca(dove, k, true); riparti(); } pagina.querySelector(`[data-pa="${CSS.escape(k)}"]`)?.focus(); }
    if (b.dataset.paVerso) { const [dove, g] = b.dataset.paVerso.split(':'); tocca(dove, Number(g), true); pagina.querySelector(`[data-pa-verso="${b.dataset.paVerso}"]`)?.focus(); }
  });
  carta.addEventListener('input', (ev) => {
    const x = ev.target;
    if (x === tempo) { corre = false; stato(); }
    if (x.id === 'pa-tinta') tocca('tinta', x.value);
    if (x.id === 'pa-nome') { if (mia()) { clearTimeout(attesa); attesa = setTimeout(nomina, 250); } }
  });
  carta.addEventListener('change', async (ev) => {
    const x = ev.target;
    if (x.dataset.paVia) { tocca(x.dataset.paVia, x.value, true); riparti(); carta.querySelector('#' + x.id)?.focus(); }
    if (x.dataset.paSi) { tocca(x.dataset.paSi, x.checked); if (x.dataset.paSi === 'contrario') pagina.querySelectorAll('[data-fatto]').forEach((b) => delete b.dataset.fatto), rifaiProvini = 'forma'; }
    if (x.dataset.paSagoma !== undefined && x.files[0]) { const im = await sagoma(x.files[0]); if (im && R.aperto()) { tocca('immagine', im, true); riparti(); } }
    if (x.dataset.fx && R.scheda() !== 'pronte') { pagina.querySelectorAll('[data-fatto]').forEach((b) => delete b.dataset.fatto); rifaiProvini = R.scheda(); if (x.dataset.fx === 'lampo') R.disegna(); }
  });
  const centro = (ev) => {
    if (!P.CON_CENTRO.includes(o.forma) && !['zoom', 'gira'].includes(o.moto)) return;
    const r = tela.getBoundingClientRect(), k = (v) => Math.round(Math.min(1, Math.max(0, v)) * 100) / 100;
    metti(o, 'x', k((ev.clientX - r.left) / r.width)); tocca('y', k((ev.clientY - r.top) / r.height));
  };
  tela.addEventListener('pointerdown', (ev) => { mette = true; tela.setPointerCapture(ev.pointerId); centro(ev); });
  tela.addEventListener('pointermove', (ev) => { if (mette) centro(ev); });
  for (const e of ['pointerup', 'pointercancel']) tela.addEventListener(e, () => { mette = false; });
  R.apri(); stato();
  return { ...R, rileggi: stato };
}
