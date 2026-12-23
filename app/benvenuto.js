// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Le schermate che non vengono dal sito: collegare il canale, niente rete, e la
// scelta dello schermo o della finestra da mostrare.
/* global benvenuto */
const { lingua, fai, quando } = window.benvenuto;
const L = (it, en, es) => ({ en, es })[lingua] || it;
document.documentElement.lang = lingua;
const qui = document.getElementById('qui');
const el = (tag, attr = {}, ...dentro) => { const e = Object.assign(document.createElement(tag), attr); e.append(...dentro); return e; };
const tasto = (testo, cosa, dato, primo = false) => { const b = el('button', { type: 'button', textContent: testo, className: primo ? 'primo' : '' }); b.addEventListener('click', () => fai(cosa, dato)); return b; };
const marchio = () => el('img', { className: 'marchio', src: 'icona.png', alt: 'SocialBot' });

const ERRORI = {
  no: L('Hai risposto di no, e va bene. Se cambi idea, riprova da qui.', 'You said no, and that is fine. If you change your mind, try again from here.', 'Has dicho que no, y está bien. Si cambias de idea, inténtalo desde aquí.'),
  tempo: L('È passato troppo tempo. Riprova.', 'It took too long. Try again.', 'Ha pasado demasiado tiempo. Inténtalo otra vez.'),
  rete: L('Non riesco a parlare con SocialBot. Controlla la connessione e riprova.', 'I can’t reach SocialBot. Check your connection and try again.', 'No consigo hablar con SocialBot. Revisa la conexión e inténtalo de nuevo.'),
  scollegata: L('Questo computer non è più collegato. Ricollegalo per continuare.', 'This computer is no longer linked. Link it again to carry on.', 'Este ordenador ya no está vinculado. Vuelve a vincularlo para continuar.'),
};
const SCHERMATE = {
  collega: ({ errore }) => [marchio(), el('h1', { textContent: L('Colleghiamo il tuo canale', 'Let’s link your channel', 'Vinculemos tu canal') }),
    el('p', { textContent: errore ? ERRORI[errore] || ERRORI.rete : L('Si apre il browser: lì dici di sì, e torni qui.', 'Your browser opens: say yes there, then come back here.', 'Se abre el navegador: allí dices que sí y vuelves aquí.') }),
    tasto(L('Collega il canale', 'Link your channel', 'Vincular el canal'), 'collega', null, true)],
  attesa: () => [marchio(), el('h1', { textContent: L('Rispondi nel browser', 'Answer in your browser', 'Responde en el navegador') }),
    el('p', { textContent: L('Se non si è aperto, premi di nuovo.', 'If it did not open, press again.', 'Si no se ha abierto, pulsa otra vez.') }),
    tasto(L('Apri di nuovo', 'Open again', 'Abrir otra vez'), 'collega')],
  rete: () => [marchio(), el('h1', { textContent: L('SocialBot non risponde', 'SocialBot is not responding', 'SocialBot no responde') }), el('p', { textContent: ERRORI.rete }), tasto(L('Riprova', 'Try again', 'Reintentar'), 'riprova', null, true)],
  scegli: ({ fonti }) => {
    const gruppo = (titolo, voci) => (voci.length ? [el('h1', { textContent: titolo }), el('div', { className: 'griglia' }, ...voci.map((f) => { const b = tasto('', 'scelto', f.id); b.title = f.nome; b.append(el('img', { src: f.foto, alt: '' }), el('span', { textContent: f.nome })); return b; }))] : []);
    qui.className = 'largo';
    return [...gruppo(L('Schermi', 'Screens', 'Pantallas'), fonti.filter((f) => f.id.startsWith('screen'))), ...gruppo(L('Finestre', 'Windows', 'Ventanas'), fonti.filter((f) => !f.id.startsWith('screen'))), tasto(L('Annulla', 'Cancel', 'Cancelar'), 'scelto', '')];
  },
};
quando(({ cosa, ...dati }) => { qui.className = ''; qui.replaceChildren(...SCHERMATE[cosa](dati)); qui.querySelector('button')?.focus(); });
fai('pronta');
