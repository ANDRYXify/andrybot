// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import { MISURE, RICETTE, consiglia, eVoce, inDb, nellaRicetta, normalizzaVoce, ricetta, ricettePer, vuota } from './studio-voce.js';
import { curva } from './studio-voce-conti.js';
import { creaRiquadro, finchePremi, metti, prendi } from './studio-riquadro.js';

const BASSO = -66, HZ = [40, 16000];
const TASTI = Object.freeze({ bassi: 120, corpo: 320, presenza: 3200, aria: 9000 });

export function apriFiltri({ L, esc, durata, k, nome, tipo, fx: suoi, cambia, ascolta, prova, avviso, muto, spettro, voce, mettiVoce, altri, cedeDi, pulizia, pulisci, ora = () => performance.now() }) {
  let fx = structuredClone(suoi || vuota()), senti = null, regola = null, ultimo = null, scritto = 0, detto = { che: '', testo: '', t: 0 };
  const storia = [], passi = { ora: JSON.stringify(fx), prima: [], dopo: [], quando: 0 }, parla = eVoce(k) || tipo === 'ingresso', pronte = [...(parla ? ricettePer(true) : []), ...(eVoce(k) ? [] : ricettePer(false))];
  const nomi = {
    naturale: [L('Naturale', 'Natural', 'Natural'), L('Pulita e pari, senza che si senta il trucco.', 'Clean and even, without hearing the trick.', 'Limpia y pareja, sin que se note el truco.')],
    rumorosa: [L('Stanza rumorosa', 'Noisy room', 'Habitación ruidosa'), L('Ventole e tastiera spariscono quando non parli.', 'Fans and keyboard go away when you are not talking.', 'Ventiladores y teclado desaparecen cuando no hablas.')],
    radio: [L('Da radio', 'Radio voice', 'De radio'), L('Piena e vicina, come in uno studio.', 'Full and close, like in a studio.', 'Llena y cercana, como en un estudio.')],
    cuffie: [L('Microfono delle cuffie', 'Headset microphone', 'Micrófono de los cascos'), L('Toglie il suono di scatola e lo rende più chiaro.', 'Removes the boxy sound and makes it clearer.', 'Quita el sonido a caja y lo aclara.')],
    sottofondo: [L('Sotto la voce', 'Under the voice', 'Debajo de la voz'), L('Lascia spazio a chi parla e si abbassa da sola.', 'Leaves room for whoever is talking and lowers itself.', 'Deja sitio a quien habla y baja sola.')],
    livellato: [L('Senza sbalzi', 'No jumps', 'Sin sobresaltos'), L('I pezzi forti e quelli piano si avvicinano.', 'Loud and quiet parts come closer.', 'Las partes fuertes y las suaves se acercan.')],
  };
  const num = (v) => String(Math.round(Math.abs(v) * 10) / 10).replace('.', L(',', '.', ',')), dB = (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${num(v)} dB`, tempo = (v) => (v >= 1000 ? `${num(v / 1000)} s` : `${Math.round(v)} ms`);
  const dice = (via, v) => (via === 'taglio' ? (v ? `${Math.round(v)} Hz` : L('no', 'off', 'no')) : via === 'ritardo' ? (v ? `${Math.round(v)} ms` : L('no', 'off', 'no')) : /attacco|rilascio|tiene|chiude|rientro/.test(via) ? tempo(v)
    : via === 'volume.rapporto' ? `${num(v)} : 1` : /quanto|^verso/.test(via) ? `−${Math.round(v)} dB` : dB(v));
  const passo = (via) => (/attacco/.test(via) ? 1 : /rilascio|tiene|chiude|rientro|taglio|ritardo/.test(via) ? 10 : via === 'volume.rapporto' ? .5 : via.startsWith('toni') || via === 'limite.tetto' ? .5 : 1);
  const interruttore = (g, testo, sotto) => `<label class="aa-voce"><input type="checkbox" data-fx-si="${g}"${fx[g].acceso ? ' checked' : ''}><span>${testo}</span><small>${sotto}</small></label>`;

  const delBrowser = (g, testo, sotto) => (pulizia ? `<label class="aa-voce"><input type="checkbox" data-fx-browser="${g}"${pulizia()[g] ? ' checked' : ''}><span>${testo}</span><small>${sotto}</small></label>` : '');

  const pagine = {
    ricette: () => `${pronte.map((r) => `<label class="aa-voce"><input type="radio" name="fx-ricetta" value="${r}"${nellaRicetta(r, fx) ? ' checked' : ''}><span>${nomi[r][0]}</span><small>${nomi[r][1]}</small></label>`).join('')}
      ${parla ? `<div class="fx-regola"><button type="button" class="btn secondario" data-fx-regola>${L('Regola sul mio microfono', 'Set it up for my microphone', 'Ajustar a mi micrófono')}</button><p class="suggerimento" role="status">${L('Dieci secondi: un po’ di silenzio e poi parli come in diretta.', 'Ten seconds: a little silence, then talk as you do live.', 'Diez segundos: un poco de silencio y luego hablas como en directo.')}</p><progress max="1" value="0" hidden></progress></div>` : ''}`,
    rumore: () => `${delBrowser('rumore', L('Il browser toglie il fruscio', 'The browser removes the hiss', 'El navegador quita el siseo'), L('Con un buon microfono prova a spegnerlo: la voce torna più piena.', 'With a good microphone try turning it off: the voice gets fuller.', 'Con un buen micrófono prueba a apagarlo: la voz vuelve a sonar más llena.'))}${delBrowser('eco', L('Il browser toglie l’eco', 'The browser removes the echo', 'El navegador quita el eco'), L('Serve se senti gioco e musica dalle casse. Con le cuffie si può spegnere.', 'Needed if you hear game and music from the speakers. With headphones you can turn it off.', 'Hace falta si oyes juego y música por los altavoces. Con auriculares se puede apagar.'))}
      ${riga('taglio', L('Togli i rimbombi', 'Remove the rumble', 'Quitar los retumbos'))}
      <p class="suggerimento">${L('Sotto quel punto ci sono solo colpi sulla scrivania, ventole e traffico.', 'Below that point there are only desk bumps, fans and traffic.', 'Por debajo solo hay golpes en la mesa, ventiladores y tráfico.')}</p>
      ${interruttore('cancello', L('Zitto quando non arriva niente', 'Silent when nothing comes in', 'En silencio cuando no llega nada'), L('Chiude il canale nelle pause e lo riapre appena c’è suono.', 'Closes the channel in the pauses and opens it as soon as there is sound.', 'Cierra el canal en las pausas y lo abre en cuanto hay sonido.'))}
      ${fx.cancello.acceso ? `<div class="fx-gruppo">${riga('cancello.soglia', L('Si apre sopra', 'Opens above', 'Se abre por encima'))}${riga('cancello.tiene', L('Resta aperto', 'Stays open', 'Sigue abierto'))}${riga('cancello.chiude', L('Si chiude in', 'Closes in', 'Se cierra en'))}${riga('cancello.fondo', L('Da chiuso', 'When closed', 'Cerrado'))}</div>` : ''}`,
    toni: () => `${riga('toni.bassi', L('Bassi', 'Bass', 'Graves'))}${riga('toni.corpo', L('Corpo', 'Body', 'Cuerpo'))}${riga('toni.presenza', L('Presenza', 'Presence', 'Presencia'))}${riga('toni.aria', L('Aria', 'Air', 'Aire'))}
      <p class="suggerimento">${L('Puoi anche trascinare i punti sulla curva. Se la voce è impastata togli un po’ di corpo, se non si capisce aggiungi presenza.', 'You can also drag the dots on the curve. If the voice is muddy take off some body, if it is hard to understand add presence.', 'También puedes arrastrar los puntos de la curva. Si la voz suena pastosa quita cuerpo, si no se entiende añade presencia.')}</p>`,
    volume: () => `${delBrowser('auto', L('Il browser regola il volume da sé', 'The browser adjusts the volume by itself', 'El navegador ajusta el volumen solo'), L('Spegnilo se preferisci decidere tu il livello.', 'Turn it off if you would rather set the level yourself.', 'Apágalo si prefieres decidir tú el nivel.'))}
      ${riga('livello', L('Livello', 'Level', 'Nivel'))}
      ${interruttore('volume', L('Volume pari', 'Even volume', 'Volumen parejo'), L('Abbassa i picchi: chi sussurra e chi urla si sentono quasi uguali.', 'Lowers the peaks: a whisper and a shout come out almost the same.', 'Baja los picos: un susurro y un grito se oyen casi igual.'))}
      ${fx.volume.acceso ? `<div class="fx-gruppo">${riga('volume.soglia', L('Lavora sopra', 'Works above', 'Actúa por encima'))}${riga('volume.rapporto', L('Quanto', 'How much', 'Cuánto'))}${riga('volume.recupero', L('Poi rialza di', 'Then raises by', 'Luego sube'))}${riga('volume.attacco', L('Interviene in', 'Kicks in within', 'Interviene en'))}${riga('volume.rilascio', L('Lascia in', 'Lets go in', 'Suelta en'))}</div>` : ''}
      ${interruttore('limite', L('Mai oltre il limite', 'Never over the limit', 'Nunca por encima del límite'), L('Un urlo non gracchia nelle orecchie di chi guarda.', 'A shout does not crackle in the viewers’ ears.', 'Un grito no chirría en los oídos de quien mira.'))}
      ${fx.limite.acceso ? `<div class="fx-gruppo">${riga('limite.tetto', L('Limite', 'Limit', 'Límite'))}</div>` : ''}
      ${riga('ritardo', L('Ritardo', 'Delay', 'Retraso'))}<p class="suggerimento">${L('Se il suono arriva prima delle labbra, alzalo finché tornano insieme.', 'If the sound comes before the lips, raise it until they match.', 'Si el sonido llega antes que los labios, súbelo hasta que coincidan.')}</p>`,
    parli: () => (eVoce(k) || voce() ? quandoParlo() : `${interruttore('cede', L('Si abbassa quando parli', 'Goes down when you talk', 'Baja cuando hablas'), L('E torna su da solo quando hai finito.', 'And comes back up by itself when you are done.', 'Y vuelve a subir solo cuando terminas.'))}
      ${fx.cede.acceso ? `<div class="fx-gruppo">${riga('cede.quanto', L('Di quanto', 'By how much', 'Cuánto'))}${riga('cede.soglia', L('Parlando sopra', 'Talking above', 'Hablando por encima de'))}${riga('cede.rientro', L('Torna in', 'Comes back in', 'Vuelve en'))}</div>` : ''}${eChiParla()}`),
  };
  const eChiParla = () => (eVoce(k) ? '' : tipo === 'ingresso' ? `<label class="aa-voce"><input type="checkbox" data-fx-voce${voce() ? ' checked' : ''}><span>${L('Qui dentro parla qualcuno', 'Someone talks in here', 'Aquí dentro habla alguien')}</span><small>${L('La musica si abbassa anche per questa voce, non solo per la tua.', 'Music goes down for this voice too, not only for yours.', 'La música baja también por esta voz, no solo por la tuya.')}</small></label>` : '');
  function quandoParlo() {
    const q = altri();
    return `${eVoce(k) ? `<label class="aa-voce"><input type="checkbox" data-fx-voce${voce() ? ' checked' : ''}><span>${L('Quando parlo qui, gli altri si abbassano', 'When I talk here, the others go down', 'Cuando hablo aquí, los demás bajan')}</span><small>${L('Solo quelli che scegli qui sotto.', 'Only the ones you choose below.', 'Solo los que elijas aquí abajo.')}</small></label>` : eChiParla()}
      <div class="fx-gruppo"${voce() ? '' : ' inert'}>${q.length ? q.map((x) => `<label class="riga-check"><input type="checkbox" data-fx-cede="${esc(x.k)}"${x.cede ? ' checked' : ''}> ${esc(x.nome)}</label>${x.cede ? riga('verso:' + x.k, L('Di quanto', 'By how much', 'Cuánto')) : ''}`).join('') : `<p class="suggerimento">${L('Non c’è ancora musica o altro da abbassare.', 'There is no music or anything else to lower yet.', 'Todavía no hay música ni nada que bajar.')}</p>`}</div>`;
  }

  const R = creaRiquadro({
    L, durata, classe: 'fx-suono', pagine, titolo: `${L('Filtri di', 'Filters on', 'Filtros de')} «${esc(nome)}»`,
    vista: `<canvas width="560" height="300" role="img"></canvas>
        ${prova ? `<div class="fx-prove"><button type="button" class="btn secondario mini" data-fx-senti aria-pressed="false">${parla ? L('Ascoltati in cuffia', 'Hear yourself in the headphones', 'Escúchate en los auriculares') : L('Ascolta in cuffia', 'Listen in the headphones', 'Escuchar en los auriculares')}</button>
        <button type="button" class="btn secondario mini" data-fx-prima disabled>${L('Tieni premuto: senza filtri', 'Press and hold: without filters', 'Mantén pulsado: sin filtros')}</button></div>` : ''}
        <p class="fx-nota"></p>`,
    schede: { ricette: L('Pronti', 'Ready-made', 'Listos'), rumore: L('Rumore', 'Noise', 'Ruido'), toni: L('Toni', 'Tone', 'Tonos'), volume: L('Volume', 'Volume', 'Volumen'), parli: L('Se parli', 'Talking', 'Al hablar') },
    svuota: { testo: L('Togli tutti i filtri', 'Remove all filters', 'Quitar todos los filtros'), fai: () => { fx = vuota(); applica(); } },
    acceso: () => fx.acceso, accendi: (si) => { fx.acceso = si; applica(); },
    regola: {
      valore: (via) => (via.startsWith('verso:') ? altri().find((x) => 'verso:' + x.k === via).quanto : prendi(fx, via)), misura: (via) => (via.startsWith('verso:') ? MISURE.cede.quanto : prendi(MISURE, via)), passo, dice,
      muovi: (via, v) => { if (via.startsWith('verso:')) return cedeDi(via.slice(6), { quanto: v }); metti(fx, via, v); applica(); },
    },
    annulla, ritrova: () => document.querySelector(`[data-filtri="${CSS.escape(k)}"]`), entrata: () => { if (regola) fermaRegola(); }, giro, uscita: () => { fermaRegola(); smetti(); if (senti) prova(false); },
  });
  const { carta, pagina, riga } = R, tela = carta.querySelector('canvas'), c = tela.getContext('2d'), nota = carta.querySelector('.fx-nota');
  const smetti = ascolta((v) => {
    ultimo = v; const t = ora(); storia.push({ t, ...v }); while (storia.length && t - storia[0].t > 6200) storia.shift();
    if (regola) regola.voci.push(inDb(v.crudo));
  });

  function applica(rifai) {
    const s = JSON.stringify(fx), t = ora();
    if (s !== passi.ora) { if (t - passi.quando > 700) passi.prima.push(passi.ora); Object.assign(passi, { ora: s, dopo: [], quando: t }); }
    cambia(normalizzaVoce(fx, k, voce())); if (rifai) R.disegna();
  }
  function annulla(avanti) {
    const [da, a] = avanti ? [passi.dopo, passi.prima] : [passi.prima, passi.dopo]; if (!da.length) return;
    a.push(passi.ora); passi.ora = da.pop(); passi.quando = 0; fx = JSON.parse(passi.ora); cambia(normalizzaVoce(fx, k, voce())); R.disegna();
  }

  function fermaRegola() { regola = null; }
  function avviaRegola() {
    regola = { fase: 'silenzio', da: ora(), voci: [], silenzio: [] };
    const b = pagina.querySelector('[data-fx-regola]'), p = pagina.querySelector('progress'); b.setAttribute('aria-disabled', 'true'); p.hidden = false;
  }
  function giraRegola() {
    const p = pagina.querySelector('.fx-regola progress'), s = pagina.querySelector('.fx-regola [role="status"]'); if (!p) return fermaRegola();
    const { fase, da } = regola, t = ora() - da, tutto = fase === 'silenzio' ? 3000 : 7000; p.value = Math.min(1, t / tutto);
    const testo = fase === 'silenzio' ? L('Silenzio, ascolto la stanza…', 'Silence, listening to the room…', 'Silencio, escucho la habitación…') : L('Adesso parla come in diretta…', 'Now talk as you do live…', 'Ahora habla como en directo…');
    if (s.textContent !== testo) s.textContent = testo;
    if (t < tutto) return;
    if (fase === 'silenzio') { regola = { ...regola, fase: 'voce', da: ora(), silenzio: regola.voci, voci: [] }; return; }
    const esito = consiglia({ silenzio: regola.silenzio, voce: regola.voci }); fermaRegola();
    if (esito.fx) { fx = { ...esito.fx, ritardo: fx.ritardo, toni: fx.toni }; applica(true); }
    const detto = esito.fx ? `${L('Fatto', 'Done', 'Listo')}: ${esito.fx.livello > 0 ? L(`voce alzata di ${Math.round(esito.fx.livello)} dB`, `voice raised by ${Math.round(esito.fx.livello)} dB`, `voz subida ${Math.round(esito.fx.livello)} dB`) : esito.fx.livello < 0 ? L(`voce abbassata di ${Math.round(-esito.fx.livello)} dB`, `voice lowered by ${Math.round(-esito.fx.livello)} dB`, `voz bajada ${Math.round(-esito.fx.livello)} dB`) : L('il livello andava già bene', 'the level was already fine', 'el nivel ya estaba bien')}${esito.stretto ? L('. La stanza è quasi forte quanto te: avvicinati al microfono.', '. The room is almost as loud as you: get closer to the microphone.', '. La habitación suena casi tanto como tú: acércate al micrófono.') : L(' e rumore tolto nelle pause.', ' and noise removed in the pauses.', ' y ruido quitado en las pausas.')}`
      : { poco: L('Non ho sentito abbastanza. Riprova.', 'I did not hear enough. Try again.', 'No he oído bastante. Inténtalo otra vez.'), muto: L('Non arriva nessuna voce: controlla che il microfono sia acceso e sia quello giusto.', 'No voice is coming in: check that the microphone is on and is the right one.', 'No llega ninguna voz: comprueba que el micrófono esté encendido y sea el correcto.'), rumore: L('La stanza è forte quanto la voce: abbassa quello che suona e riprova.', 'The room is as loud as the voice: turn down what is playing and try again.', 'La habitación suena tanto como la voz: baja lo que esté sonando y prueba otra vez.') }[esito.perche];
    const s2 = pagina.querySelector('.fx-regola [role="status"]'); if (s2) s2.textContent = detto;
    const b = pagina.querySelector('[data-fx-regola]'), q = pagina.querySelector('progress'); if (b) { b.removeAttribute('aria-disabled'); b.focus(); } if (q) q.hidden = true;
  }

  const altezza = (db) => tela.height * Math.min(1, Math.max(0, db / BASSO)), ics = (hz) => tela.width * Math.log(hz / HZ[0]) / Math.log(HZ[1] / HZ[0]), hz = (x) => HZ[0] * (HZ[1] / HZ[0]) ** (x / tela.width);
  const su = (db) => tela.height * (.5 - db / 36);
  let colori = null;
  function leggiColori() { const s = getComputedStyle(carta), t = (n) => s.getPropertyValue(n).trim(); colori = { acc: t('--acc'), testo: t('--testo'), tenue: t('--testo-3'), riga: t('--border'), ambra: t('--ambra'), font: s.fontFamily }; }
  function scritta(testo, x, y, lato = 'left') { c.fillStyle = colori.tenue; c.textAlign = lato; c.fillText(testo, x, y); }
  function giro() {
    if (regola) giraRegola();
    const r = tela.getBoundingClientRect(), q = Math.min(2, window.devicePixelRatio || 1), W = Math.round(r.width * q), H = Math.round(r.height * q);
    if (W && H && (tela.width !== W || tela.height !== H)) { tela.width = W; tela.height = H; }
    if (!colori) leggiColori();
    c.clearRect(0, 0, tela.width, tela.height); c.font = `${11 * q}px ${colori.font}`; c.lineWidth = q;
    (R.scheda() === 'toni' ? disegnaToni : disegnaSuono)(q);
    const t = ora(); if (t - scritto < 250) return; scritto = t; leggiColori();
    const [che, testo] = stato(ultimo);
    if (che !== detto.che || (testo !== detto.testo && t - detto.t > 1200)) { detto = { che, testo, t }; nota.textContent = testo; }
    const v = ultimo, a = v && Math.round(inDb(v.crudo)), b = v && Math.round(inDb(v.esce));
    tela.setAttribute('aria-label', v ? L(`Entra a ${a} dB, esce a ${b} dB`, `Coming in at ${a} dB, going out at ${b} dB`, `Entra a ${a} dB, sale a ${b} dB`) : L('Livello del suono', 'Sound level', 'Nivel del sonido'));
  }
  function stato(v) {
    const zitto = muto(); if (zitto) return ['muto', zitto];
    if (!v || v.crudo < .0008) return ['niente', L('Non arriva nessun suono.', 'No sound is coming in.', 'No llega ningún sonido.')];
    const giu = Math.round(-v.cede), tolti = Math.round(-v.toglie);
    if (giu > 1) return ['cede', L(`Adesso è più basso di ${giu} dB: qualcuno sta parlando.`, `Now it is ${giu} dB lower: someone is talking.`, `Ahora está ${giu} dB más bajo: alguien está hablando.`)];
    if (v.esce > .97) return ['forte', L('Troppo forte: gracchia. Abbassa il livello o accendi il limite.', 'Too loud: it crackles. Lower the level or turn on the limit.', 'Demasiado fuerte: chirría. Baja el nivel o activa el límite.')];
    if (!v.aperto) return ['chiuso', L('Chiuso: sotto la riga non passa niente.', 'Closed: nothing gets through below the line.', 'Cerrado: por debajo de la línea no pasa nada.')];
    return tolti > 1 ? ['toglie', L(`Sta togliendo ${tolti} dB ai picchi.`, `Taking ${tolti} dB off the peaks.`, `Está quitando ${tolti} dB a los picos.`)] : ['', ''];
  }
  function disegnaSuono(q) {
    const t = ora(), x = (s) => tela.width * (1 - (t - s.t) / 6000);
    c.strokeStyle = colori.riga; for (const db of [-12, -24, -36, -48, -60]) { const y = altezza(db); c.beginPath(); c.moveTo(0, y); c.lineTo(tela.width, y); c.stroke(); scritta(db, 4 * q, y - 3 * q); }
    const linea = (quale) => { c.beginPath(); storia.forEach((v, i) => { const y = altezza(inDb(quale(v))); if (i) c.lineTo(x(v), y); else c.moveTo(x(v), y); }); };
    const velo = (colore, opaco) => { c.lineTo(x(storia.at(-1)), tela.height); c.lineTo(x(storia[0]), tela.height); c.globalAlpha = opaco; c.fillStyle = colore; c.fill(); c.globalAlpha = 1; };
    if (storia.length > 1) { linea((v) => v.crudo); velo(colori.tenue, .28); linea((v) => v.esce); velo(colori.acc, .16); linea((v) => v.esce); c.strokeStyle = colori.acc; c.lineWidth = 2 * q; c.lineJoin = 'round'; c.stroke(); }
    const soglia = fx.acceso && ({ rumore: fx.cancello.acceso && fx.cancello.soglia, volume: fx.volume.acceso && fx.volume.soglia })[R.scheda()];
    if (typeof soglia === 'number') { const y = altezza(soglia); c.strokeStyle = colori.ambra; c.lineWidth = 2 * q; c.setLineDash([6 * q, 5 * q]); c.beginPath(); c.moveTo(0, y); c.lineTo(tela.width, y); c.stroke(); c.setLineDash([]); }
  }
  function disegnaToni(q) {
    c.strokeStyle = colori.riga; for (const db of [-12, 0, 12]) { const y = su(db); c.beginPath(); c.moveTo(0, y); c.lineTo(tela.width, y); c.stroke(); scritta(`${db > 0 ? '+' : ''}${db}`, 4 * q, y - 3 * q); }
    for (const [f, t] of [[100, '100 Hz'], [1000, '1 kHz'], [10000, '10 kHz']]) scritta(t, ics(f), tela.height - 5 * q, 'center');
    const s = spettro();
    if (s) { c.globalAlpha = .3; c.fillStyle = colori.tenue; c.beginPath(); c.moveTo(0, tela.height); for (let i = 0; i <= 96; i++) { const px = tela.width * i / 96; c.lineTo(px, tela.height * Math.min(1, Math.max(0, (s.db[Math.round(hz(px) / s.passo)] ?? -120) / -110))); } c.lineTo(tela.width, tela.height); c.fill(); c.globalAlpha = 1; }
    const v = fx.acceso ? fx : vuota(); c.strokeStyle = colori.acc; c.lineWidth = 2.5 * q; c.beginPath(); for (let i = 0; i <= 160; i++) { const px = tela.width * i / 160, y = su(Math.max(-20, curva(v, hz(px)))); if (i) c.lineTo(px, y); else c.moveTo(px, y); } c.stroke();
    for (const [n, f] of Object.entries(TASTI)) { c.fillStyle = preso?.n === n ? colori.testo : colori.acc; c.beginPath(); c.arc(ics(f), su(curva(v, f)), (preso?.n === n ? 8 : 6) * q, 0, 7); c.fill(); }
  }
  let preso = null;
  const dove = (ev) => { const r = tela.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width * tela.width, (ev.clientY - r.top) / r.height * tela.height]; };
  tela.addEventListener('pointerdown', (ev) => {
    if (R.scheda() !== 'toni' || !fx.acceso) return;
    const [x, y] = dove(ev), [n] = Object.entries(TASTI).sort((a, b) => Math.abs(ics(a[1]) - x) - Math.abs(ics(b[1]) - x))[0];
    preso = { n, y, da: fx.toni[n] }; tela.setPointerCapture(ev.pointerId);
  });
  function trascina(ev) {
    const [, y] = dove(ev), db = Math.round(Math.min(12, Math.max(-12, preso.da + (preso.y - y) / tela.height * 36)) * 2) / 2, x = pagina.querySelector(`[data-fx="toni.${preso.n}"]`);
    if (fx.toni[preso.n] === db) return; metti(fx, 'toni.' + preso.n, db); if (x) R.scrivi(x, db); applica();
  }
  tela.addEventListener('pointermove', (ev) => { if (preso) trascina(ev); });
  for (const e of ['pointerup', 'pointercancel', 'lostpointercapture']) tela.addEventListener(e, () => { preso = null; });

  carta.addEventListener('input', (ev) => {
    const t = ev.target, d = t.dataset;
    if (t.name === 'fx-ricetta') { fx = ricetta(t.value, fx); applica(); }
    if (d.fxBrowser) pulisci(d.fxBrowser, t.checked);
    if (d.fxSi) { fx[d.fxSi].acceso = t.checked; applica(true); pagina.querySelector(`[data-fx-si="${d.fxSi}"]`)?.focus(); }
    if (d.fxVoce !== undefined) { mettiVoce(t.checked); if (t.checked) fx.cede.acceso = false; applica(true); pagina.querySelector('[data-fx-voce]')?.focus(); }
    if (d.fxCede) { cedeDi(d.fxCede, { acceso: t.checked }); R.disegna(); pagina.querySelector(`[data-fx-cede="${CSS.escape(d.fxCede)}"]`)?.focus(); }
  });
  carta.addEventListener('click', (ev) => {
    const t = ev.target.closest('button'); if (!t) return;
    if (t.dataset.fxRegola !== undefined && !regola) avviaRegola();
    if (t.dataset.fxSenti !== undefined) { senti = prova(!senti); t.setAttribute('aria-pressed', !!senti); carta.querySelector('[data-fx-prima]').disabled = !senti; if (senti) avviso(); }
  });
  finchePremi(carta, '[data-fx-prima]', (si) => { senti?.(si); });
  tela.style.touchAction = 'none';
  R.apri();
  return { chiudi: R.chiudi, aperto: R.aperto, k, rileggi(nuovi) { if (JSON.stringify(nuovi || null) === JSON.stringify(normalizzaVoce(fx, k, voce()))) return; fx = structuredClone(nuovi || vuota()); R.disegna(); } };
}
