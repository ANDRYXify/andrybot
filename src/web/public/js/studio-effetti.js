// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import { CON_PERSONA, FORME, MISURE, RICETTE, coloreDaPunti, normalizzaFiltri, vuoti } from './studio-filtri.js';
import { creaRiquadro, finchePremi, metti, prendi } from './studio-riquadro.js';

const TELI = ['#00d23c', '#0a46ff'];

export function apriEffetti({ L, esc, durata, fonte, misure, disegna, cambia, taglio, luce, persona, tavola }) {
  const tipo = fonte.tipo;
  let fx = structuredClone(fonte.fx || vuoti()), prima = false, pesca = false;
  const ricette = {
    naturale: L('Naturale', 'Natural', 'Natural'), viva: L('Viva', 'Vivid', 'Viva'), calda: L('Calda', 'Warm', 'Cálida'), fredda: L('Fredda', 'Cool', 'Fría'),
    morbida: L('Morbida', 'Soft', 'Suave'), cinema: 'Cinema', bianconero: L('Bianco e nero', 'Black and white', 'Blanco y negro'), notte: L('Poca luce', 'Low light', 'Poca luz'),
  };
  const dice = (via, v) => (via === 'forma.giro' ? `${Math.round(v)}°` : via === 'forma.bordo' ? `${Math.round(v)} px` : `${v > 0 && misura(via)[0] < 0 ? '+' : ''}${Math.round(v * 100)}%`);
  const misura = (via) => (via === 'lut.forza' ? [0, 1, 1] : prendi(MISURE, via));
  const pagine = {
    sfondo: () => {
      const s = fx.sfondo, chi = CON_PERSONA.includes(tipo), qui = L('Riconosce la persona sul tuo dispositivo: l’immagine non esce da qui.', 'It recognises the person on your own device: the picture never leaves it.', 'Reconoce a la persona en tu dispositivo: la imagen no sale de aquí.');
      return scelta('sfondo', 'no', L('Lascialo com’è', 'Leave it as it is', 'Déjalo como está'), '', s)
        + scelta('sfondo', 'chiave', L('Togli un colore', 'Remove a colour', 'Quitar un color'), L('Se hai un telo verde o blu alle spalle.', 'If you have a green or blue screen behind you.', 'Si tienes una tela verde o azul detrás.'), s)
        + (s === 'chiave' ? `<div class="fx-gruppo"><div class="fx-telo"><input type="color" data-fx-tinta="chiave.colore" value="${fx.chiave.colore}" aria-label="${L('Colore da togliere', 'Colour to remove', 'Color que quitar')}">
            ${TELI.map((t, i) => `<button type="button" class="fx-tinta" data-fx-telo="${t}" style="--t:${t}" aria-label="${i ? L('Blu', 'Blue', 'Azul') : L('Verde', 'Green', 'Verde')}"></button>`).join('')}
            <button type="button" class="btn secondario mini" data-fx-pesca aria-pressed="${pesca}">${L('Prendilo dal video', 'Pick it from the video', 'Tómalo del vídeo')}</button></div>
            ${riga('chiave.simile', L('Quanto toglie', 'How much to remove', 'Cuánto quita'))}${riga('chiave.morbido', L('Bordi morbidi', 'Soft edges', 'Bordes suaves'))}${riga('chiave.riflesso', L('Pulisci i riflessi', 'Clean the reflections', 'Limpia los reflejos'))}</div>` : '')
        + (chi ? scelta('sfondo', 'via', L('Togli lo sfondo, senza telo', 'Remove the background, no screen needed', 'Quitar el fondo, sin tela'), qui, s) : '')
        + (s === 'via' ? `<div class="fx-gruppo">${riga('persona.bordo', L('Bordi morbidi', 'Soft edges', 'Bordes suaves'))}</div>` : '')
        + (chi ? scelta('sfondo', 'sfocato', L('Sfoca lo sfondo', 'Blur the background', 'Desenfocar el fondo'), L('Tu resti a fuoco, la stanza no.', 'You stay sharp, the room does not.', 'Tú sigues nítido, la habitación no.'), s) : '')
        + (s === 'sfocato' ? `<div class="fx-gruppo">${riga('persona.forza', L('Quanto', 'How much', 'Cuánto'))}${riga('persona.bordo', L('Bordi morbidi', 'Soft edges', 'Bordes suaves'))}</div>` : '');
    },
    colore: () => `<div class="fx-ricette">${Object.keys(RICETTE).map((k) => `<button type="button" data-fx-ricetta="${k}" aria-pressed="${JSON.stringify(normalizzaFiltri({ colore: RICETTE[k] }, tipo)?.colore || vuoti().colore) === JSON.stringify(fx.colore)}"><canvas width="96" height="54" aria-hidden="true"></canvas><span>${ricette[k]}</span></button>`).join('')}</div>
      ${riga('colore.luce', L('Luminosità', 'Brightness', 'Brillo'))}${riga('colore.contrasto', L('Contrasto', 'Contrast', 'Contraste'))}${riga('colore.colori', L('Colori', 'Saturation', 'Saturación'))}
      ${riga('colore.caldo', L('Freddo o caldo', 'Cool or warm', 'Frío o cálido'))}${riga('colore.tinta', L('Verde o magenta', 'Green or magenta', 'Verde o magenta'))}${riga('colore.nitido', L('Nitidezza', 'Sharpness', 'Nitidez'))}${riga('colore.sfoca', L('Sfocatura', 'Blur', 'Desenfoque'))}
      <div class="fx-lut">${fx.lut ? `<p>${esc(fx.lut.nome)} <button type="button" class="btn secondario mini" data-fx-lut-via>${L('Togli', 'Remove', 'Quitar')}</button></p>${riga('lut.forza', L('Quanto si sente', 'Strength', 'Intensidad'))}` : `<label class="btn secondario mini">${L('Usa una tabella colori (.cube)…', 'Use a colour table (.cube)…', 'Usar una tabla de color (.cube)…')}<input type="file" accept=".cube" data-fx-lut hidden></label>`}</div>`,
    forma: () => `<div class="fx-forme">${FORME.map((k) => scelta('forma', k, { riquadro: L('Riquadro', 'Rectangle', 'Rectángulo'), angoli: L('Angoli tondi', 'Rounded corners', 'Esquinas redondas'), cerchio: L('Cerchio', 'Circle', 'Círculo') }[k], '', fx.forma.tipo)).join('')}</div>
      ${fx.forma.tipo === 'angoli' ? riga('forma.angoli', L('Quanto tondi', 'How round', 'Cuánto')) : ''}
      ${riga('forma.bordo', L('Bordo', 'Border', 'Borde'))}${fx.forma.bordo ? `<div class="fx-riga"><label for="fx-tinta-bordo">${L('Colore del bordo', 'Border colour', 'Color del borde')}</label><input type="color" id="fx-tinta-bordo" data-fx-tinta="forma.tintaBordo" value="${fx.forma.tintaBordo}"></div>` : ''}
      ${riga('forma.ombra', L('Ombra', 'Shadow', 'Sombra'))}${riga('forma.opaco', L('Opacità', 'Opacity', 'Opacidad'))}${riga('forma.giro', L('Rotazione', 'Rotation', 'Rotación'))}
      <label class="riga-check"><input type="checkbox" data-fx-specchio${fx.forma.specchio ? ' checked' : ''}> ${L('Specchiata', 'Mirrored', 'En espejo')}</label>`,
    taglio: () => {
      const t = taglio() || fx.taglio, uno = (k, nome) => riga('taglio.' + k, nome, Math.round(t[k] * 100) / 100);
      return `${uno('su', L('Sopra', 'Top', 'Arriba'))}${uno('giu', L('Sotto', 'Bottom', 'Abajo'))}${uno('sx', L('A sinistra', 'Left', 'Izquierda'))}${uno('dx', L('A destra', 'Right', 'Derecha'))}
      <p class="suggerimento">${L('Sulla tela fai prima: tieni premuto Alt e trascina un angolo della fonte.', 'It is quicker on the canvas: hold Alt and drag a corner of the source.', 'En el lienzo es más rápido: mantén Alt y arrastra una esquina de la fuente.')}</p>`;
    },
  };

  const R = creaRiquadro({
    L, durata, pagine, titolo: `${L('Effetti di', 'Effects on', 'Efectos de')} «${esc(fonte.nome)}»`,
    vista: `<canvas aria-hidden="true"></canvas>
        <button type="button" class="btn secondario mini" data-fx-prima>${L('Tieni premuto: com’era prima', 'Press and hold: how it was', 'Mantén pulsado: cómo era')}</button>
        <p class="fx-nota" role="status"></p><button type="button" class="btn secondario mini" data-fx-riprova hidden>${L('Riprova', 'Try again', 'Reintentar')}</button>`,
    schede: { sfondo: L('Sfondo', 'Background', 'Fondo'), colore: L('Colori', 'Colours', 'Colores'), forma: L('Forma', 'Shape', 'Forma'), taglio: L('Ritaglio', 'Crop', 'Recorte') },
    svuota: { testo: L('Togli tutti gli effetti', 'Remove all effects', 'Quitar todos los efectos'), fai: () => { fx = vuoti(); applica(); } },
    acceso: () => fx.acceso, accendi: (si) => { fx.acceso = si; applica(); },
    regola: { valore: (via) => prendi(fx, via), misura, passo: (via) => (misura(via)[1] > 2 ? 1 : .01), dice, muovi },
    entrata: (k) => { if (k === 'colore') provini(); }, giro, ritrova: () => document.querySelector('[data-effetti]'),
    indietro: () => { const si = pesca; pesca = false; R.carta.classList.remove('fx-pesca'); return si; },
  });
  const { carta, pagina, riga, scelta } = R, tela = carta.querySelector('canvas'), c = tela.getContext('2d'), nota = carta.querySelector('.fx-nota');

  function provini() {
    for (const b of pagina.querySelectorAll('[data-fx-ricetta]')) { const t = b.firstElementChild; t.getContext('2d').clearRect(0, 0, t.width, t.height); disegna(t.getContext('2d'), t.width, t.height, { modo: 'provino', fx: normalizzaFiltri({ sfondo: fx.sfondo, chiave: fx.chiave, persona: fx.persona, colore: RICETTE[b.dataset.fxRicetta] }, tipo), chiave: b.dataset.fxRicetta }); }
  }
  function applica(rifai) { cambia(normalizzaFiltri(fx, tipo)); if (rifai) R.disegna(); }
  function giro() {
    const intera = R.scheda() === 'taglio' && !prima, q = misure(intera), g = 28, r = Math.min(1, 1280 / Math.max(q.w, q.h)), w = Math.round(q.w * r), h = Math.round(q.h * r);
    if (tela.width !== w + g * 2 || tela.height !== h + g * 2) { tela.width = w + g * 2; tela.height = h + g * 2; }
    const a = fx.acceso && !prima && !pesca && !intera ? fx.forma.giro * Math.PI / 180 : 0, cs = Math.abs(Math.cos(a)), sn = Math.abs(Math.sin(a)), k = r * Math.min(1, q.w / (q.w * cs + q.h * sn), q.h / (q.w * sn + q.h * cs));
    c.clearRect(0, 0, tela.width, tela.height); c.save(); c.translate(g + (w - q.w * k) / 2, g + (h - q.h * k) / 2); c.scale(k, k);
    const viva = disegna(c, q.w, q.h, { modo: prima || pesca ? 'prima' : intera ? 'intera' : 'dopo' }); c.restore();
    if (viva && intera) { const t = taglio() || fx.taglio; c.fillStyle = 'rgba(0,0,0,.62)'; c.fillRect(g, g, w, h * t.su); c.fillRect(g, g + h * (1 - t.giu), w, h * t.giu); c.fillRect(g, g + h * t.su, w * t.sx, h * (1 - t.su - t.giu)); c.fillRect(g + w * (1 - t.dx), g + h * t.su, w * t.dx, h * (1 - t.su - t.giu)); }
    const p = persona.stato(), spenta = luce().guasto, serve = fx.acceso && (fx.sfondo === 'via' || fx.sfondo === 'sfocato'), rotta = serve && p.stato === 'guasto';
    const testo = pesca ? L('Clicca sul telo, nel punto più uniforme.', 'Click on the screen, where it is most even.', 'Haz clic en la tela, donde sea más uniforme.')
      : !viva ? L('La fonte è spenta: gli effetti si preparano lo stesso, li vedrai quando si accende.', 'The source is off: you can set the effects anyway, you will see them when it turns on.', 'La fuente está apagada: puedes preparar los efectos igualmente, los verás cuando se encienda.')
        : spenta ? L('Qui la scheda video non è disponibile: sfondo e colori non funzionano, forma e ritaglio sì. Di solito basta riaccendere l’accelerazione grafica del browser.', 'The graphics card is not available here: background and colours do not work, shape and crop do. Turning the browser’s graphics acceleration back on usually fixes it.', 'Aquí la tarjeta gráfica no está disponible: fondo y colores no funcionan, forma y recorte sí. Suele bastar con reactivar la aceleración gráfica del navegador.')
          : rotta ? L('Qui non riesco a riconoscerti. La stanza resta coperta, e tu con lei: riprova, o scegli un altro sfondo.', 'I cannot recognise you here. The room stays covered, and so do you: try again, or choose another background.', 'Aquí no consigo reconocerte. La habitación queda cubierta, y tú con ella: reintenta o elige otro fondo.')
            : serve && (p.stato !== 'pronta' || !p.ms) ? L('Sto imparando a riconoscerti: la prima volta ci vuole qualche secondo.', 'Learning to recognise you: the first time takes a few seconds.', 'Estoy aprendiendo a reconocerte: la primera vez tarda unos segundos.')
              : serve && p.ms > 60 ? L(`Qui riconoscerti prende ${p.ms} millesimi: l’immagine andrà a scatti. Con un telo verde è immediato.`, `Here recognising you takes ${p.ms} ms: the picture will stutter. With a green screen it is instant.`, `Aquí reconocerte tarda ${p.ms} ms: la imagen irá a saltos. Con una tela verde es inmediato.`)
                : serve ? L(`Ti riconosco in ${p.ms} millesimi di secondo.`, `Recognising you in ${p.ms} thousandths of a second.`, `Te reconozco en ${p.ms} milésimas de segundo.`) : '';
    const rifai = carta.querySelector('[data-fx-riprova]'); if (rifai.hidden === rotta) rifai.hidden = !rotta;
    if (nota.textContent !== testo && (!serve || p.stato !== 'pronta' || performance.now() - (nota.quando || 0) > 1000)) { nota.textContent = testo; nota.quando = performance.now(); }
  }

  function muovi(via, v, x) {
    const taglia = R.scheda() === 'taglio';
    if (taglia) fx.taglio = { ...(taglio() || fx.taglio) };
    metti(fx, via, v); applica(via === 'forma.bordo' && !!pagina.querySelector('#fx-tinta-bordo') !== v > 0);
    if (R.scheda() === 'colore') for (const b of pagina.querySelectorAll('[data-fx-ricetta]')) b.setAttribute('aria-pressed', 'false');
    const ora = taglia && taglio();
    if (ora) for (const y of pagina.querySelectorAll('[data-fx]')) if (y !== x) R.scrivi(y, Math.round(ora[y.dataset.fx.slice(7)] * 100) / 100);
  }
  carta.addEventListener('input', (ev) => {
    const t = ev.target, torna = () => pagina.querySelector(`[value="${t.value}"]`)?.focus();
    if (t.dataset.fxTinta) { metti(fx, t.dataset.fxTinta, t.value); applica(); }
    if (t.name === 'fx-sfondo') { fx.sfondo = t.value; pesca = false; applica(true); torna(); }
    if (t.name === 'fx-forma') { fx.forma.tipo = t.value; applica(true); torna(); }
    if (t.dataset.fxSpecchio !== undefined) { fx.forma.specchio = t.checked; applica(); }
    if (t.dataset.fxLut !== undefined && t.files?.[0]) tavola(t.files[0]).then((l) => { if (l && R.aperto()) { fx.lut = { ...l, forza: 1 }; applica(true); } });
  });
  carta.addEventListener('click', (ev) => {
    const t = ev.target.closest('button'); if (!t) return;
    if (t.dataset.fxTelo) { fx.chiave.colore = t.dataset.fxTelo; pesca = false; applica(true); }
    if (t.dataset.fxPesca !== undefined) { pesca = !pesca; t.setAttribute('aria-pressed', pesca); carta.classList.toggle('fx-pesca', pesca); }
    if (t.dataset.fxRicetta) { fx.colore = { ...vuoti().colore, ...RICETTE[t.dataset.fxRicetta] }; applica(true); }
    if (t.dataset.fxLutVia !== undefined) { delete fx.lut; applica(true); }
    if (t.dataset.fxRiprova !== undefined) persona.riprova();
  });
  finchePremi(carta, '[data-fx-prima]', (si) => { prima = si; });
  tela.addEventListener('click', (ev) => {
    if (!pesca) return;
    const r = tela.getBoundingClientRect(), x = Math.round((ev.clientX - r.left) / r.width * tela.width), y = Math.round((ev.clientY - r.top) / r.height * tela.height);
    const colore = coloreDaPunti(c.getImageData(Math.max(0, x - 4), Math.max(0, y - 4), 9, 9).data); if (!colore) return;
    fx.chiave.colore = colore; pesca = false; carta.classList.remove('fx-pesca'); applica(true); pagina.querySelector('[data-fx-pesca]')?.focus();
  });
  R.apri();
  return {
    chiudi: R.chiudi, aperto: R.aperto, id: fonte.id,
    rileggi(f) {
      if (!f) return R.chiudi();
      if (JSON.stringify(f.fx ?? null) === JSON.stringify(normalizzaFiltri(fx, tipo))) return;
      fx = structuredClone(f.fx || vuoti()); pesca = false; R.disegna();
    },
  };
}
