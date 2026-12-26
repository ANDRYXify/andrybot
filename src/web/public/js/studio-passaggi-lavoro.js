// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import { metti, prendi } from './studio-riquadro.js';

const PRIMA = 350, DOPO = 700, STORIA = 60;
const CENTRO = ['sciame', 'acqua', 'vetro'], VERSO = ['diorama', 'telo'];
const GRANA = ['sciame', 'acqua', 'vetro', 'mano'], FORZA = ['sciame', 'acqua', 'vetro', 'telo', 'diorama'];

export function apriPassaggi({ L, esc, durata, P, fermo, W, H, nomi, max, guasto, scelta, mie, scegli, sagoma, cambia, togli, nuovoId, dura, disegna, scene, coppia, accoppia }) {
  const torna = document.activeElement, velo = document.createElement('div'), largo = W > H, fatte = [], rifatte = [];
  let quale = scelta(), o = structuredClone(P.risolvi(quale, mie()) || P.PRONTE.dissolvenza), sel = { t: 'tratto', i: 0 }, lato = 'pezzo', corre = !fermo, da = performance.now(), chiuso = false, quadro = 0, sicuro = 0, attesa = 0, tira = null, ultimo = { via: '', quando: 0 }, vivo = null;
  const mia = () => (/^m:/.test(quale) ? mie().find((x) => 'm:' + x.id === quale) : null);

  const effetti = {
    sciame: L('Sciame', 'Swarm', 'Enjambre'), dentro: L('Dentro la webcam', 'Into the webcam', 'Dentro de la cámara'), diorama: L('Diorama', 'Diorama', 'Diorama'), acqua: L('Acqua', 'Water', 'Agua'),
    vetro: L('Vetro rotto', 'Broken glass', 'Cristal roto'), telo: L('Telo che vola', 'Flying cloth', 'Tela al viento'), tratto: L('Ridisegnata', 'Redrawn', 'Redibujada'), mano: L('Pennellata', 'Brush stroke', 'Pincelada'), '': L('Classica', 'Classic', 'Clásica'),
  };
  const dicono = {
    sciame: L('La scena si sbriciola in migliaia di granelli, e gli stessi granelli compongono quella nuova.', 'The scene crumbles into thousands of grains, and the same grains build the new one.', 'La escena se deshace en miles de granos, y los mismos granos componen la nueva.'),
    dentro: L('Ci si tuffa nella webcam e si esce da quella della scena nuova.', 'You dive into the webcam and come out of the one in the new scene.', 'Te zambulles en la cámara y sales por la de la escena nueva.'),
    diorama: L('Le fonti si staccano una dall’altra e la telecamera ci passa in mezzo.', 'The sources come apart and the camera flies through them.', 'Las fuentes se separan y la cámara pasa entre ellas.'),
    acqua: L('Una goccia cade sulla scena, e sotto le onde c’è quella nuova.', 'A drop falls on the scene, and under the ripples is the new one.', 'Una gota cae sobre la escena, y bajo las ondas está la nueva.'),
    vetro: L('Un colpo, la scena si crepa e cade a pezzi.', 'One hit, the scene cracks and falls apart.', 'Un golpe, la escena se agrieta y cae a trozos.'),
    telo: L('La scena era un telo: qualcuno lo tira via.', 'The scene was a cloth: someone pulls it off.', 'La escena era una tela: alguien tira de ella.'),
    tratto: L('La scena torna un disegno a penna, si ridisegna e riprende colore.', 'The scene turns back into a pen drawing, is redrawn and gets its colour back.', 'La escena vuelve a ser un dibujo a pluma, se redibuja y recupera el color.'),
    mano: L('La scena nuova si dipinge sopra. La strada del pennello la disegni tu, sull’anteprima.', 'The new scene is painted over. You draw the brush’s path, on the preview.', 'La escena nueva se pinta encima. El camino del pincel lo dibujas tú, en la vista previa.'),
  };
  const forme = {
    tutto: L('Tutto insieme', 'All together', 'Todo a la vez'), tendina: L('Tendina', 'Wipe', 'Cortinilla'), cerchio: L('Cerchio', 'Circle', 'Círculo'), orologio: L('Orologio', 'Clock', 'Reloj'), strisce: L('Strisce', 'Stripes', 'Franjas'),
    quadri: L('Quadretti', 'Squares', 'Cuadros'), inchiostro: L('Inchiostro', 'Ink', 'Tinta'), retino: L('Retino', 'Dots', 'Trama'), luce: L('Dal buio alla luce', 'Dark to light', 'De oscuro a claro'), immagine: L('Una tua immagine', 'An image of yours', 'Una imagen tuya'),
  };
  const moti = {
    fermo: L('Ferme', 'Still', 'Quietas'), spinge: L('Si spingono', 'Push', 'Se empujan'), copre: L('La nuova copre', 'New one covers', 'La nueva cubre'), zoom: L('Zoom', 'Zoom', 'Zoom'), gira: L('Vortice', 'Vortex', 'Vórtice'),
    sfoca: L('Sfocate', 'Blurred', 'Borrosas'), disturbo: L('Disturbo', 'Glitch', 'Interferencia'), colpo: L('Colpo', 'Impact', 'Golpe'),
  };
  const curve = { lineare: L('Costante', 'Steady', 'Constante'), dolce: L('Morbida', 'Smooth', 'Suave'), accelera: L('Accelera', 'Speeds up', 'Acelera'), frena: L('Frena alla fine', 'Slows at the end', 'Frena al final'), rimbalzo: L('Con rimbalzo', 'With a bounce', 'Con rebote') };
  const gesti = {
    niente: L('Insieme alla scena', 'Together with the scene', 'Junto con la escena'), dissolve: L('Dissolvono', 'Fade in', 'Se funden'), scivola: L('Scivolano dentro', 'Slide in', 'Se deslizan'), cresce: L('Crescono', 'Grow', 'Crecen'),
    cade: L('Cadono dall’alto', 'Drop from above', 'Caen desde arriba'), gira: L('Girano', 'Spin in', 'Giran'), sfoca: L('Arrivano sfocati', 'Come out of a blur', 'Llegan borrosos'), subito: L('Di colpo', 'All at once', 'De golpe'),
  };
  const s = (ms) => `${(ms / 1000).toLocaleString(document.documentElement.lang || 'it', { maximumFractionDigits: 2 })} s`;
  const dice = (via, v) => (/(ms|passo|dopo|sosta)$/.test(via) ? s(v) : /verso$/.test(via) ? `${Math.round(v)}°` : /grana$/.test(via) ? String(Math.round(v)) : `${Math.round(v * 100)}%`);
  const misura = (via) => P.MISURE[via] || P.MISURE[via.split('.').at(-1)];
  const passo = (via) => (/(ms|passo|dopo|sosta)$/.test(via) ? 50 : misura(via)[1] > 2 ? 1 : .01);

  const base = () => (sel.t === 'tratto' && sel.i ? `tappe.${sel.i - 1}.poi.` : sel.t === 'tappa' ? `tappe.${sel.i}.` : '');
  const tratto = () => P.tratti(o)[sel.t === 'tratto' ? sel.i : 0];
  const idDi = (via) => 'tx-' + via.replaceAll('.', '-');
  const riga = (via, nome) => `<div class="tx-riga"><label for="${idDi(via)}">${nome}</label><input type="range" id="${idDi(via)}" data-tx="${via}" min="${misura(via)[0]}" max="${misura(via)[1]}" step="${passo(via)}" value="${prendi(o, via)}"><output>${dice(via, prendi(o, via))}</output></div>`;
  const elenco = (via, nome, chi) => `<div class="tx-riga due"><label for="${idDi(via)}">${nome}</label><select id="${idDi(via)}" data-tx-via="${via}">${Object.entries(chi).map(([k, n]) => `<option value="${k}"${k === prendi(o, via) ? ' selected' : ''}>${n}</option>`).join('')}</select></div>`;
  const tinta = (via, nome) => `<div class="tx-riga due"><label for="${idDi(via)}">${nome}</label><input type="color" id="${idDi(via)}" data-tx-tinta="${via}" value="${prendi(o, via)}"></div>`;
  const spunta = (via, nome) => `<label class="riga-check"><input type="checkbox" data-tx-si="${via}"${prendi(o, via) ? ' checked' : ''}> ${nome}</label>`;
  const nota = (t) => `<p class="suggerimento">${t}</p>`;
  const provini = (chi, ora, gruppo) => `<div class="tx-provini">${Object.entries(chi).map(([k, n]) => `<button type="button" data-tx-prova="${esc(gruppo + '|' + k)}" aria-pressed="${k === ora}"><canvas width="${largo ? 176 : 90}" height="${largo ? 99 : 160}" aria-hidden="true"></canvas><span>${esc(n)}</span></button>`).join('')}</div>`;
  const foto = (via) => { const im = prendi(o, via); return `<div class="tx-foto">${im ? `<span>${esc(im.nome)}</span><button type="button" class="btn secondario mini" data-tx-via-foto="${via}">${L('Togli', 'Remove', 'Quitar')}</button>` : ''}<label class="btn secondario mini">${im ? L('Cambia', 'Change', 'Cambiar') : L('Scegli un’immagine', 'Choose an image', 'Elige una imagen')}<input type="file" accept="image/*" data-tx-sagoma="${via}" class="solo-lettori"></label></div>`; };

  function pezzo() {
    const b = base(), x = tratto();
    if (sel.t === 'tappa') {
      return `<h3>${L('La tappa', 'The stop', 'La parada')}</h3>${nota(L('Quello che si vede a metà strada, prima di arrivare alla scena nuova.', 'What shows halfway, before the new scene.', 'Lo que se ve a mitad de camino, antes de la escena nueva.'))}
        <label class="campo" for="tx-testo">${L('Scritta', 'Text', 'Texto')}</label><input type="text" id="tx-testo" maxlength="60" data-tx-testo="${b}testo" value="${esc(prendi(o, b + 'testo'))}">
        <button type="button" class="btn secondario mini" data-tx-nome-scena>${L('Metti il nome della scena', 'Use the scene’s name', 'Pon el nombre de la escena')}</button>
        ${/\{scena\}/.test(prendi(o, b + 'testo')) ? nota(L('{scena} diventa il nome della scena che entra.', '{scena} becomes the name of the scene coming in.', '{scena} se convierte en el nombre de la escena que entra.')) : ''}
        ${tinta(b + 'fondo', L('Sfondo', 'Background', 'Fondo'))}${tinta(b + 'inchiostro', L('Colore della scritta', 'Text colour', 'Color del texto'))}${riga(b + 'grande', L('Grandezza', 'Size', 'Tamaño'))}${riga(b + 'sosta', L('Resta per', 'Stays for', 'Se queda'))}
        ${spunta(b + 'retino', L('Puntini da fumetto ai bordi', 'Comic dots around the edges', 'Puntos de cómic en los bordes'))}${spunta(b + 'semplice', L('Carattere semplice', 'Plain font', 'Letra sencilla'))}
        <h4>${L('Immagine', 'Image', 'Imagen')}</h4>${foto(b + 'immagine')}${prendi(o, b + 'immagine') ? spunta(b + 'intera', L('Intera, senza riempire lo schermo', 'Whole, without filling the screen', 'Entera, sin llenar la pantalla')) : ''}
        <button type="button" class="btn secondario tx-toglie" data-tx-via-tappa="${sel.i}">${L('Togli questa tappa', 'Remove this stop', 'Quitar esta parada')}</button>`;
    }
    const e = x.effetto, nomeGrana = { sciame: L('Quanti granelli', 'How many grains', 'Cuántos granos'), acqua: L('Quante gocce', 'How many drops', 'Cuántas gotas'), vetro: L('Quante schegge', 'How many shards', 'Cuántas esquirlas'), mano: L('Pennello largo', 'Brush width', 'Ancho del pincel') }[e];
    const nomeForza = { sciame: L('Quanto volano', 'How far they fly', 'Cuánto vuelan'), acqua: L('Onde alte', 'Wave height', 'Altura de las ondas'), vetro: L('Forza del colpo', 'Force of the hit', 'Fuerza del golpe'), telo: L('Pieghe', 'Folds', 'Pliegues'), diorama: L('Profondità', 'Depth', 'Profundidad') }[e];
    const suoi = e ? `${nota(dicono[e])}
      ${GRANA.includes(e) ? riga(b + 'grana', nomeGrana) : ''}${FORZA.includes(e) ? riga(b + 'forza', nomeForza) : ''}
      ${CENTRO.includes(e) ? nota(L('Tocca l’anteprima per scegliere da dove parte.', 'Tap the preview to choose where it starts.', 'Toca la vista previa para elegir dónde empieza.')) : ''}${VERSO.includes(e) ? `${riga(b + 'verso', L('Direzione', 'Direction', 'Dirección'))}${nota(L('Oppure trascina sull’anteprima verso dove deve andare.', 'Or drag on the preview to where it should go.', 'O arrastra en la vista previa hacia donde debe ir.'))}` : ''}
      ${e === 'mano' ? nota(L('Disegna sull’anteprima: il pennello rifà la tua strada, e alla fine riempie quello che resta.', 'Draw on the preview: the brush follows your path, then fills in the rest.', 'Dibuja en la vista previa: el pincel sigue tu camino y al final rellena lo que queda.')) + (x.traccia.length ? `<button type="button" class="btn secondario mini" data-tx-strada>${L('Rimetti la strada di partenza', 'Back to the original path', 'Volver al camino original')}</button>` : '') : ''}
      ${e === 'dentro' ? elenco(b + 'porta', L('Dove ci si tuffa', 'Where to dive', 'Dónde te zambulles'), { webcam: L('Nella webcam', 'Into the webcam', 'En la cámara'), punto: L('In un punto scelto da te', 'Into a point you choose', 'En un punto que eliges') }) + nota(x.porta === 'punto' ? L('Tocca l’anteprima per scegliere il punto.', 'Tap the preview to choose the point.', 'Toca la vista previa para elegir el punto.') : L('Se nella scena la webcam non c’è, ci si tuffa al centro.', 'If the scene has no webcam, it dives into the centre.', 'Si en la escena no hay cámara, se va al centro.')) : ''}
      ${['sciame', 'diorama', 'telo', 'tratto'].includes(e) ? tinta(b + 'tinta', { tratto: L('Inchiostro', 'Ink', 'Tinta'), telo: L('Il rovescio', 'The back', 'El reverso') }[e] || L('Luce sul fondo', 'Light behind', 'Luz del fondo')) : ''}`
      : `<h4>${L('Forma', 'Shape', 'Forma')}</h4>${provini(forme, x.forma, 'forma')}
        ${x.forma === 'immagine' ? nota(L('Dove l’immagine è scura, la scena nuova arriva prima.', 'Where the image is dark, the new scene comes first.', 'Donde la imagen es oscura, la escena nueva llega antes.')) + foto(b + 'immagine') : ''}
        ${P.CON_GRANA.includes(x.forma) ? riga(b + 'grana', L('Quanti', 'How many', 'Cuántos')) : ''}${x.forma === 'tutto' ? '' : riga(b + 'morbido', L('Bordo morbido', 'Soft edge', 'Borde suave')) + riga(b + 'bordo', L('Bordo acceso', 'Glowing edge', 'Borde encendido')) + spunta(b + 'contrario', L('Al contrario', 'Reversed', 'Al revés'))}
        <h4>${L('Movimento', 'Movement', 'Movimiento')}</h4>${provini(moti, x.moto, 'moto')}${['fermo', 'spinge', 'copre'].includes(x.moto) ? '' : riga(b + 'forza', L('Quanto forte', 'How strong', 'Con cuánta fuerza'))}
        ${P.CON_VERSO.includes(x.forma) || ['spinge', 'copre'].includes(x.moto) ? riga(b + 'verso', L('Direzione', 'Direction', 'Dirección')) : ''}
        <h4>${L('Luce', 'Light', 'Luz')}</h4>${tinta(b + 'tinta', L('Colore', 'Colour', 'Color'))}${riga(b + 'lampo', L('Lampo a metà', 'Flash halfway', 'Destello a la mitad'))}${x.lampo > .5 ? nota(L('Un lampo pieno dà fastidio a chi è sensibile alla luce: se cambi scena spesso, tienilo basso.', 'A full flash bothers people sensitive to light: if you change scene often, keep it low.', 'Un destello pleno molesta a quien es sensible a la luz: si cambias de escena a menudo, mantenlo bajo.')) : ''}`;
    return `<h3>${L('Effetto', 'Effect', 'Efecto')}</h3>${provini(effetti, e, 'effetto')}${suoi}
      <h4>${L('Tempo', 'Timing', 'Tiempo')}</h4>${riga(b + 'ms', L('Durata', 'Duration', 'Duración'))}${elenco(b + 'curva', L('Andatura', 'Pace', 'Ritmo'), curve)}`;
  }
  const fonti = () => `<h3>${L('Le fonti', 'The sources', 'Las fuentes')}</h3>${spunta('resta', L('Chi c’è in tutte e due le scene resta, e si sposta al suo posto nuovo', 'Whatever is in both scenes stays, and moves to its new place', 'Lo que está en las dos escenas se queda, y se mueve a su sitio nuevo'))}
    ${elenco('pezzi.gesto', L('Le altre', 'The others', 'Las demás'), gesti)}
    ${o.pezzi.gesto === 'niente' ? '' : `${o.pezzi.gesto === 'scivola' ? riga('pezzi.verso', L('Da che parte', 'From which side', 'Desde qué lado')) : ''}${riga('pezzi.dopo', L('La prima parte dopo', 'The first starts after', 'La primera empieza tras'))}${riga('pezzi.passo', L('Una ogni', 'One every', 'Una cada'))}${o.pezzi.gesto === 'subito' ? '' : riga('pezzi.ms', L('Ognuna dura', 'Each lasts', 'Cada una dura'))}`}
    ${nota(L('Per decidere una fonte sola, sceglila nello Studio e apri «Come entra e come esce»: vince lei.', 'To decide for one source only, pick it in the Studio and open “How it comes in and out”: that one wins.', 'Para decidir solo una fuente, elígela en el Estudio y abre «Cómo entra y cómo sale»: gana ella.'))}`;

  velo.className = 'bv-velo mdl-chiedi tx-velo';
  velo.innerHTML = `<div class="bv-carta mdl-carta tx${largo ? '' : ' alta'}" role="dialog" aria-modal="true" aria-label="${L('Editor delle transizioni', 'Transition editor', 'Editor de transiciones')}">
    <header><div class="tx-nome"></div>
      <button type="button" class="btn secondario mini" data-tx-storia="-1">${L('Annulla', 'Undo', 'Deshacer')}</button><button type="button" class="btn secondario mini" data-tx-storia="1">${L('Rifai', 'Redo', 'Rehacer')}</button>
      <button type="button" class="btn secondario mini" data-tx-elimina>${L('Elimina', 'Delete', 'Eliminar')}</button><button type="button" class="btn" data-tx-chiudi>${L('Fatto', 'Done', 'Listo')}</button></header>
    <nav class="tx-scaffale" aria-label="${L('Le transizioni', 'Transitions', 'Las transiciones')}"></nav>
    <div class="tx-banco">
      <div class="tx-tela"><canvas width="${largo ? 960 : 432}" height="${largo ? 540 : 768}" aria-label="${L('Anteprima', 'Preview', 'Vista previa')}"></canvas><svg viewBox="0 0 ${W} ${H}" aria-hidden="true"></svg></div>
      <p class="tx-nota" role="status"></p>
      <div class="tx-tempo"><button type="button" class="btn secondario mini" data-tx-corre></button><input type="range" id="tx-tempo" min="0" max="1000" value="0" aria-label="${L('Punto della transizione', 'Point of the transition', 'Punto de la transición')}"><output></output></div>
      <div class="tx-striscia" role="group" aria-label="${L('La striscia del tempo', 'The timeline', 'La línea de tiempo')}"></div>
    </div>
    <aside class="tx-lato"><div class="tx-schede" role="tablist"><button type="button" role="tab" id="tx-t-pezzo" data-tx-lato="pezzo" aria-controls="tx-cose">${L('Questo pezzo', 'This piece', 'Esta pieza')}</button><button type="button" role="tab" id="tx-t-fonti" data-tx-lato="fonti" aria-controls="tx-cose">${L('Le fonti', 'The sources', 'Las fuentes')}</button></div><div id="tx-cose" role="tabpanel" tabindex="-1"></div></aside>
  </div>`;
  const carta = velo.firstElementChild, $ = (q) => carta.querySelector(q), tela = $('.tx-tela canvas'), segni = $('.tx-tela svg'), tempo = $('#tx-tempo'), avvia = $('[data-tx-corre]'), cose = $('#tx-cose'), striscia = $('.tx-striscia'), scaffale = $('.tx-scaffale'), via = $('[data-tx-elimina]'), detta = $('.tx-nota');
  const tutto = () => (quale === 'taglio' ? 0 : dura(o));

  function riscrivi(dove, html) {
    const prima = new Map([...dove.querySelectorAll('[data-tx-prova][data-fatto]')].map((b) => [b.dataset.txProva, b.firstElementChild]));
    dove.innerHTML = html;
    for (const b of dove.querySelectorAll('[data-tx-prova]')) { const c = prima.get(b.dataset.txProva); if (c) { b.firstElementChild.replaceWith(c); if (/^quale\|(p:|taglio|dissolvenza)/.test(b.dataset.txProva)) b.dataset.fatto = '1'; } }
  }
  function mostraScaffale() {
    const nuove = Object.fromEntries(Object.entries(P.PRONTE).filter(([, x]) => x.effetto).map(([k]) => ['p:' + k, nomi[k]])), vecchie = { taglio: L('Taglio', 'Cut', 'Corte'), dissolvenza: nomi.dissolvenza, ...Object.fromEntries(Object.entries(P.PRONTE).filter(([k, x]) => !x.effetto && k !== 'dissolvenza').map(([k]) => ['p:' + k, nomi[k]])) };
    const tue = Object.fromEntries(mie().map((x) => ['m:' + x.id, x.nome]));
    riscrivi(scaffale, `<button type="button" class="btn secondario tx-nuova" data-tx-nuova>${L('Nuova da zero', 'New from scratch', 'Nueva desde cero')}</button>${mie().length ? `<h3>${L('Le tue', 'Yours', 'Las tuyas')}</h3>${provini(tue, quale, 'quale')}` : ''}<h3>${L('Da provare', 'Try these', 'Para probar')}</h3>${provini(nuove, quale, 'quale')}<h3>${L('Classiche', 'Classic', 'Clásicas')}</h3>${provini(vecchie, quale, 'quale')}`);
  }
  function mostraNome() {
    const m = mia(), qui = $('.tx-nome');
    qui.innerHTML = m ? `<label class="solo-lettori" for="tx-nome">${L('Nome', 'Name', 'Nombre')}</label><input type="text" id="tx-nome" maxlength="40" value="${esc(m.nome)}">` : `<h2>${esc(nomi[quale.replace(/^p:/, '')] || L('Taglio', 'Cut', 'Corte'))}</h2>`;
  }
  function mostraCose() {
    for (const b of carta.querySelectorAll('[data-tx-lato]')) { const si = b.dataset.txLato === lato; b.setAttribute('aria-selected', si); b.tabIndex = si ? 0 : -1; }
    cose.setAttribute('aria-labelledby', 'tx-t-' + lato);
    riscrivi(cose, quale === 'taglio' ? nota(L('Col taglio la scena cambia di colpo: non c’è niente da regolare. Scegline un’altra a sinistra, o parti da zero.', 'With a cut the scene changes at once: nothing to set. Pick another one on the left, or start from scratch.', 'Con el corte la escena cambia de golpe: no hay nada que ajustar. Elige otra a la izquierda, o empieza desde cero.')) : lato === 'fonti' ? fonti() : pezzo());
    mostraSegni();
  }
  function mostraStriscia() {
    const q = coppia(), capo = (k, dove) => `<label class="tx-capo"><small>${dove}</small><select data-tx-capo="${k}">${scene().map((x) => `<option value="${esc(x.id)}"${x.id === q[k] ? ' selected' : ''}>${esc(x.nome)}</option>`).join('')}</select></label>`;
    const pieno = quale !== 'taglio', scelto = (t, i) => sel.t === t && sel.i === i && lato === 'pezzo';
    const blocchi = !pieno ? '' : P.tratti(o).map((x, i) => {
      const t = o.tappe[i], piu = o.tappe.length < P.TAPPE ? `<button type="button" class="tx-piu" data-tx-piu="${i}" title="${L('Metti una tappa qui', 'Add a stop here', 'Pon una parada aquí')}" aria-label="${L('Metti una tappa qui', 'Add a stop here', 'Pon una parada aquí')}">+</button>` : '';
      return `<div class="tx-blocco" style="flex-grow:${x.ms}"><button type="button" data-tx-sel="tratto:${i}" aria-pressed="${scelto('tratto', i)}"><b>${x.effetto ? effetti[x.effetto] : x.forma === 'tutto' && x.moto !== 'fermo' ? moti[x.moto] : x.forma === 'tutto' ? nomi.dissolvenza : forme[x.forma]}</b><small>${s(x.ms)}</small></button><i data-tx-tira="${i ? `tappe.${i - 1}.poi.` : ''}ms"></i></div>${piu}
        ${t ? `<div class="tx-blocco tappa" style="flex-grow:${Math.max(200, t.sosta)};--fondo:${t.fondo};--inchiostro:${t.inchiostro}"><button type="button" data-tx-sel="tappa:${i}" aria-pressed="${scelto('tappa', i)}"><b>${esc(t.testo.replaceAll('{scena}', scene().find((y) => y.id === q.a)?.nome || '') || L('Tappa', 'Stop', 'Parada'))}</b><small>${s(t.sosta)}</small></button><i data-tx-tira="tappe.${i}.sosta"></i></div>` : ''}`;
    }).join('');
    striscia.innerHTML = `${capo('da', L('Da', 'From', 'De'))}<div class="tx-mezzo"><span class="tx-ago" hidden></span>${blocchi || `<span class="tx-vuota">${L('Di colpo', 'All at once', 'De golpe')}</span>`}</div>${capo('a', L('A', 'To', 'A'))}`;
  }
  const tieneStrada = () => sel.t === 'tratto' && lato === 'pezzo' && tratto().effetto === 'mano';
  const tieneCentro = () => { const x = tratto(); return sel.t === 'tratto' && lato === 'pezzo' && quale !== 'taglio' && (x.effetto ? CENTRO.includes(x.effetto) || (x.effetto === 'dentro' && x.porta === 'punto') : P.CON_CENTRO.includes(x.forma) || ['zoom', 'gira'].includes(x.moto)); };
  const tieneVerso = () => { const x = tratto(); return sel.t === 'tratto' && lato === 'pezzo' && quale !== 'taglio' && !tieneCentro() && (x.effetto ? VERSO.includes(x.effetto) : P.CON_VERSO.includes(x.forma) || ['spinge', 'copre'].includes(x.moto)); };
  function mostraSegni() {
    const x = tratto(), u = Math.min(W, H) / 100; let d = '';
    if (tieneCentro()) d = `<circle cx="${x.x * W}" cy="${x.y * H}" r="${u * 4}"/><path d="M${x.x * W - u * 7} ${x.y * H}h${u * 14}M${x.x * W} ${x.y * H - u * 7}v${u * 14}"/>`;
    if (tieneVerso()) { const a = x.verso * Math.PI / 180, l = u * 26, X = W / 2 + Math.cos(a) * l, Y = H / 2 + Math.sin(a) * l, p = (g) => `${X - Math.cos(a + g) * u * 6} ${Y - Math.sin(a + g) * u * 6}`; d = `<path d="M${W / 2} ${H / 2}L${X} ${Y}M${p(.6)}L${X} ${Y}L${p(-.6)}"/>`; }
    if (tieneStrada() && x.traccia.length) d = `<path d="M${x.traccia.map((q) => `${q[0] * W} ${q[1] * H}`).join('L')}"/>`;
    segni.innerHTML = d && `<g class="sotto">${d}</g><g>${d}</g>`;
    tela.dataset.mano = tieneStrada() ? 'penna' : tieneCentro() ? 'punto' : tieneVerso() ? 'freccia' : '';
  }
  function stato() {
    carta.classList.toggle('corre', corre); avvia.textContent = corre ? L('Ferma', 'Pause', 'Pausa') : L('Riproduci', 'Play', 'Reproducir'); via.hidden = !mia();
    $('[data-tx-storia="-1"]').disabled = !fatte.length; $('[data-tx-storia="1"]').disabled = !rifatte.length;
    detta.textContent = guasto() ? L('Qui la scheda video non risponde: in onda va una dissolvenza semplice.', 'The graphics card is not responding here: a plain fade goes on air.', 'Aquí la tarjeta gráfica no responde: en el aire sale un fundido simple.') : '';
  }
  function tuttoNuovo() { mostraNome(); mostraScaffale(); mostraStriscia(); mostraCose(); stato(); }
  const riparti = () => { da = performance.now(); if (!fermo) corre = true; stato(); };

  function prendiQuale(q, dillo) {
    quale = q; const x = P.risolvi(q, mie()); if (x) o = P.normalizzaPassaggio(x);
    sel = { t: 'tratto', i: 0 }; fatte.length = rifatte.length = 0; ultimo.via = ''; if (dillo) scegli(q);
    mostraNome(); mostraStriscia(); mostraCose(); for (const b of scaffale.querySelectorAll('[data-tx-prova]')) b.setAttribute('aria-pressed', b.dataset.txProva === 'quale|' + q);
    riparti();
  }
  function salva() {
    let m = mia(), nata = false;
    if (!m) {
      if (mie().length >= max) { detta.textContent = L(`Ne hai già ${max}: eliminane una per farne un’altra.`, `You already have ${max}: delete one to make another.`, `Ya tienes ${max}: elimina una para hacer otra.`); return false; }
      m = { id: nuovoId(), nome: `${nomi[quale.replace(/^p:/, '')] || L('Transizione', 'Transition', 'Transición')} (${L('mia', 'mine', 'mía')})` }; nata = true;
    }
    quale = 'm:' + m.id; cambia({ ...o, id: m.id, nome: m.nome });
    if (nata) { mostraNome(); mostraScaffale(); }
    stato(); return true;
  }
  function ricorda(dove) {
    const ora = performance.now(); if (dove && ultimo.via === dove && ora - ultimo.quando < 900) { ultimo.quando = ora; return; }
    ultimo = { via: dove, quando: ora }; fatte.push(structuredClone(o)); if (fatte.length > STORIA) fatte.shift(); rifatte.length = 0;
  }
  function tocca(dove, v, rifai) {
    ricorda(rifai ? '' : dove); metti(o, dove, v); o = P.normalizzaPassaggio(o); salva();
    if (rifai) mostraCose(); else mostraSegni();
    mostraStriscia();
  }
  function storia(verso) {
    const [a, b] = verso < 0 ? [fatte, rifatte] : [rifatte, fatte]; if (!a.length) return;
    b.push(structuredClone(o)); o = a.pop(); ultimo.via = ''; if (sel.i > o.tappe.length - (sel.t === 'tappa' ? 1 : 0)) sel = { t: 'tratto', i: 0 };
    salva(); mostraStriscia(); mostraCose(); stato();
  }
  function calma() { clearTimeout(sicuro); sicuro = 0; via.textContent = L('Elimina', 'Delete', 'Eliminar'); }
  function elimina() {
    const m = mia(); if (!m) return;
    if (!sicuro) { sicuro = setTimeout(calma, 4000); via.textContent = L('Premi ancora per eliminarla', 'Press again to delete it', 'Pulsa otra vez para eliminarla'); return; }
    calma(); togli(m.id); prendiQuale(scelta()); mostraScaffale();
  }
  const diProva = (b) => {
    const [g, k] = b.dataset.txProva.split('|'), x = tratto();
    if (g === 'quale') return k === 'taglio' ? null : P.risolvi(k, mie());
    const y = g === 'effetto' ? (k ? { ...x, ...serie(k) } : { ...P.PRONTE.inchiostro }) : g === 'forma' ? { ...x, forma: k, moto: 'fermo', lampo: 0 } : { ...x, moto: k };
    return P.normalizzaPassaggio({ ...y, tappe: [], pezzi: null, resta: false });
  };
  const serie = (e) => { const x = Object.values(P.PRONTE).find((y) => y.effetto === e && !y.tappe.length); return { effetto: e, ms: x.ms, grana: x.grana, forza: x.forza, tinta: x.tinta, verso: x.verso, curva: x.curva, traccia: [] }; };
  function provino(b, quando) { const x = diProva(b); disegna(b.firstElementChild, x || P.PRONTE.dissolvenza, x ? dura(x) * quando : 0); }

  function dovAgo(ms) {
    const pezzi = P.tratti(o).flatMap((x, i) => [x.ms, ...(o.tappe[i] ? [o.tappe[i].sosta] : [])]), b = striscia.querySelectorAll('.tx-blocco'); let i = 0;
    while (i < pezzi.length - 1 && ms > pezzi[i]) ms -= pezzi[i++];
    return b[i] ? b[i].offsetLeft + b[i].offsetWidth * (pezzi[i] ? Math.min(1, ms / pezzi[i]) : 0) : 0;
  }
  function giro() {
    const b = carta.querySelector('[data-tx-prova]:not([data-fatto])'); if (b) { b.dataset.fatto = '1'; provino(b, .47); }
    else if (vivo && !fermo) { if (!vivo.b.isConnected) vivo = null; else provino(vivo.b, ((performance.now() - vivo.da) / 1800) % 1); }
    const T = tutto(), giroIntero = PRIMA + T + DOPO, x = quale === 'taglio' ? null : o;
    if (corre) { const qui = (performance.now() - da) % giroIntero; tempo.value = T ? Math.min(1, Math.max(0, qui - PRIMA) / T) * 1000 : qui > PRIMA ? 1000 : 0; }
    const ms = tempo.value / 1000 * T, ago = striscia.querySelector('.tx-ago');
    tempo.nextElementSibling.textContent = s(ms); if (ago) { ago.hidden = !x; if (x) ago.style.left = `${dovAgo(ms)}px`; }
    disegna(tela, x || P.PRONTE.dissolvenza, x ? ms : tempo.value > 0 ? 1e6 : 0);
  }
  function chiudi() {
    if (chiuso) return; chiuso = true; cancelAnimationFrame(quadro); clearTimeout(sicuro); if (attesa) { clearTimeout(attesa); nomina(); }
    document.removeEventListener('keydown', tasti, true); velo.classList.remove('dentro'); setTimeout(() => velo.remove(), durata + 20); (torna?.isConnected && torna !== document.body ? torna : document.getElementById('studio-trans-crea'))?.focus();
  }
  function nomina() { attesa = 0; const m = mia(), x = $('#tx-nome'); if (!m || !x) return; cambia({ ...m, nome: x.value }); const q = scaffale.querySelector(`[data-tx-prova="${CSS.escape('quale|m:' + m.id)}"] span`); if (q) q.textContent = mia().nome; }
  function tasti(ev) {
    const scrive = /^(text)$/.test(ev.target.type || '');
    if (ev.key === 'Escape' && carta.querySelector('.tendina-btn[aria-expanded="true"]')) return;
    if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); return chiudi(); }
    if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && /^[zy]$/i.test(ev.key) && !scrive) { ev.preventDefault(); ev.stopPropagation(); return storia(ev.shiftKey || /y/i.test(ev.key) ? 1 : -1); }
    if (ev.key === ' ' && ev.target === carta) { ev.preventDefault(); avvia.click(); }
    if (!carta.contains(ev.target)) ev.stopPropagation();
    if (ev.key !== 'Tab') return;
    const q = [...carta.querySelectorAll('input, button, select, [tabindex="0"]')].filter((x) => !x.disabled && x.offsetParent && x.tabIndex >= 0), ora = q.indexOf(document.activeElement);
    if (!carta.contains(document.activeElement) || (ev.shiftKey ? ora <= 0 : ora === q.length - 1)) { ev.preventDefault(); q.at(ev.shiftKey ? -1 : 0)?.focus(); }
  }
  const rifocus = (q) => carta.querySelector(q)?.focus({ preventScroll: true });

  carta.addEventListener('click', (ev) => {
    const b = ev.target.closest('button'); if (!b) return; const d = b.dataset;
    if (b === avvia) { corre = !corre; da = performance.now() - tempo.value / 1000 * tutto() - PRIMA; stato(); }
    if (d.txChiudi !== undefined) chiudi();
    if (d.txElimina !== undefined) elimina();
    if (d.txStoria) storia(Number(d.txStoria));
    if (d.txLato) { lato = d.txLato; mostraCose(); mostraStriscia(); }
    if (d.txNuova !== undefined) { quale = 'dissolvenza'; o = P.normalizzaPassaggio({ ...P.PRONTE.sciame }); sel = { t: 'tratto', i: 0 }; lato = 'pezzo'; fatte.length = rifatte.length = 0; const n = nomi.dissolvenza; nomi.dissolvenza = L('Nuova', 'New', 'Nueva'); salva(); nomi.dissolvenza = n; mostraStriscia(); mostraCose(); riparti(); $('#tx-nome')?.select(); }
    if (d.txProva) {
      const [g, k] = d.txProva.split('|');
      if (g === 'quale') prendiQuale(k, true);
      else {
        const b2 = base(); if (g === 'effetto' && k === tratto().effetto) return;
        ricorda(''); if (g === 'effetto') for (const [c, v] of Object.entries(k ? serie(k) : { effetto: '', ms: 1100, forma: 'inchiostro', moto: 'fermo', morbido: .08, grana: 9, bordo: .5, tinta: '#101014', curva: 'dolce' })) metti(o, b2 + c, v); else metti(o, b2 + g, k);
        o = P.normalizzaPassaggio(o); salva(); mostraCose(); mostraStriscia(); riparti();
      }
      rifocus(`[data-tx-prova="${CSS.escape(d.txProva)}"]`);
    }
    if (d.txSel) { const [t, i] = d.txSel.split(':'); sel = { t, i: Number(i) }; lato = 'pezzo'; mostraCose(); mostraStriscia(); rifocus(`[data-tx-sel="${d.txSel}"]`); }
    if (d.txPiu) { const i = Number(d.txPiu), t = P.tratti(o)[i]; ricorda(''); o.tappe.splice(i, 0, P.normalizzaTappa({ testo: '{scena}', poi: { ...t } })); o = P.normalizzaPassaggio(o); sel = { t: 'tappa', i }; lato = 'pezzo'; salva(); mostraStriscia(); mostraCose(); riparti(); $('#tx-testo')?.focus(); }
    if (d.txViaTappa) { const i = Number(d.txViaTappa); ricorda(''); o.tappe.splice(i, 1); sel = { t: 'tratto', i: 0 }; salva(); mostraStriscia(); mostraCose(); riparti(); }
    if (d.txNomeScena !== undefined) tocca(base() + 'testo', '{scena}', true);
    if (d.txStrada !== undefined) { tocca(base() + 'traccia', [], true); riparti(); }
    if (d.txViaFoto) tocca(d.txViaFoto, null, true);
  });
  carta.addEventListener('input', (ev) => {
    const x = ev.target, d = x.dataset;
    if (x === tempo) { corre = false; stato(); }
    if (d.tx) { x.nextElementSibling.textContent = dice(d.tx, Number(x.value)); tocca(d.tx, Number(x.value)); }
    if (d.txTinta) tocca(d.txTinta, x.value);
    if (d.txTesto) tocca(d.txTesto, x.value);
    if (x.id === 'tx-nome') { clearTimeout(attesa); attesa = setTimeout(nomina, 250); }
  });
  carta.addEventListener('change', async (ev) => {
    const x = ev.target, d = x.dataset;
    if (d.txVia) { tocca(d.txVia, x.value, true); riparti(); rifocus('#' + x.id); }
    if (d.txSi) { tocca(d.txSi, x.checked); riparti(); }
    if (d.txCapo) { accoppia(d.txCapo, x.value); for (const b of carta.querySelectorAll('[data-fatto]')) delete b.dataset.fatto; mostraStriscia(); riparti(); rifocus(`[data-tx-capo="${d.txCapo}"]`); }
    if (d.txSagoma !== undefined && x.files[0]) { const im = await sagoma(x.files[0]); if (im && !chiuso) { tocca(d.txSagoma, im, true); riparti(); } }
  });
  carta.addEventListener('dblclick', (ev) => { const x = ev.target; if (!x.dataset?.tx) return; const v = misura(x.dataset.tx)[2]; x.value = v; x.nextElementSibling.textContent = dice(x.dataset.tx, v); tocca(x.dataset.tx, v); });
  carta.addEventListener('pointerover', (ev) => { const b = ev.target.closest('[data-tx-prova]'); if (b && vivo?.b !== b && ev.pointerType !== 'touch') { if (vivo?.b.isConnected) provino(vivo.b, .47); vivo = { b, da: performance.now() }; } else if (!b && vivo) { if (vivo.b.isConnected) provino(vivo.b, .47); vivo = null; } });

  const punto = (ev) => { const r = tela.getBoundingClientRect(), k = (v) => Math.round(Math.min(1, Math.max(0, v)) * 1000) / 1000; return [k((ev.clientX - r.left) / r.width), k((ev.clientY - r.top) / r.height)]; };
  const sposta = (ev) => {
    const q = punto(ev), b = base();
    if (tira.che === 'centro') { ricorda(b + 'x'); metti(o, b + 'x', q[0]); metti(o, b + 'y', q[1]); }
    if (tira.che === 'verso') { const x = (q[0] - tira.da[0]) * W, y = (q[1] - tira.da[1]) * H; if (Math.hypot(x, y) < Math.min(W, H) * .04) return; ricorda(b + 'verso'); metti(o, b + 'verso', Math.round((Math.atan2(y, x) * 180 / Math.PI + 360) % 360)); }
    if (tira.che === 'strada') { const u = tira.punti.at(-1); if (Math.hypot((q[0] - u[0]) * W, (q[1] - u[1]) * H) < Math.min(W, H) * .02) return; tira.punti.push(q); segni.innerHTML = `<g class="sotto"><path d="M${tira.punti.map((p) => `${p[0] * W} ${p[1] * H}`).join('L')}"/></g><g><path d="M${tira.punti.map((p) => `${p[0] * W} ${p[1] * H}`).join('L')}"/></g>`; return; }
    mostraSegni(); const r = cose.querySelector(`[data-tx="${b}verso"]`); if (r) { r.value = prendi(o, b + 'verso'); r.nextElementSibling.textContent = dice('verso', r.value); }
  };
  const rada = (l) => { if (l.length <= P.PUNTI) return l; const k = (l.length - 1) / (P.PUNTI - 1); return Array.from({ length: P.PUNTI }, (_, i) => l[Math.round(i * k)]); };
  tela.addEventListener('pointerdown', (ev) => {
    const che = tieneStrada() ? 'strada' : tieneCentro() ? 'centro' : tieneVerso() ? 'verso' : ''; if (!che) return;
    tira = { che, da: punto(ev), punti: [punto(ev)] }; tela.setPointerCapture(ev.pointerId); if (che === 'strada') { corre = false; tempo.value = 0; stato(); } else sposta(ev);
  });
  tela.addEventListener('pointermove', (ev) => { if (tira) sposta(ev); });
  tela.addEventListener('pointerup', () => { if (!tira) return; const t = tira; tira = null; if (t.che === 'strada') { if (t.punti.length > 2) tocca(base() + 'traccia', rada(t.punti), true); else mostraSegni(); } else { o = P.normalizzaPassaggio(o); salva(); } riparti(); });
  tela.addEventListener('pointercancel', () => { tira = null; mostraSegni(); });

  striscia.addEventListener('pointerdown', (ev) => {
    const m = ev.target.closest('[data-tx-tira]'); if (!m) return; ev.preventDefault();
    const dove = m.dataset.txTira, parte = prendi(o, dove), x0 = ev.clientX, largo2 = striscia.querySelector('.tx-mezzo').clientWidth, per = P.durataTutta(o) / largo2, [a, b] = misura(dove), fine = new AbortController(), blocco = m.parentElement;
    window.addEventListener('pointermove', (e) => { const v = Math.min(b, Math.max(a, Math.round((parte + (e.clientX - x0) * per) / 50) * 50)); ricorda(dove); metti(o, dove, v); blocco.querySelector('small').textContent = s(v); blocco.style.flexGrow = Math.max(200, v); const r = cose.querySelector(`[data-tx="${dove}"]`); if (r) { r.value = v; r.nextElementSibling.textContent = s(v); } }, { signal: fine.signal });
    for (const e of ['pointerup', 'pointercancel']) window.addEventListener(e, () => { fine.abort(); salva(); mostraStriscia(); riparti(); }, { signal: fine.signal });
  });
  $('.tx-schede').addEventListener('keydown', (ev) => { if (!/^Arrow(Left|Right)$/.test(ev.key)) return; ev.preventDefault(); lato = lato === 'pezzo' ? 'fonti' : 'pezzo'; mostraCose(); mostraStriscia(); rifocus('#tx-t-' + lato); });
  velo.addEventListener('pointerdown', (ev) => { if (ev.target === velo) chiudi(); });
  document.addEventListener('keydown', tasti, true);

  document.body.append(velo); tuttoNuovo(); carta.tabIndex = -1;
  (function passoDopo() { if (chiuso) return; quadro = requestAnimationFrame(passoDopo); giro(); })();
  requestAnimationFrame(() => { velo.classList.add('dentro'); carta.focus(); });
  return { carta, chiudi, aperto: () => !chiuso, rileggi: stato };
}
