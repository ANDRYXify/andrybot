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
const marchio = () => el('img', { className: 'marchio', src: 'tramite/marchio.png', alt: 'SocialBot' });

const ERRORI = {
  no: L('Hai risposto di no, e va bene. Se cambi idea, riprova da qui.', 'You said no, and that is fine. If you change your mind, try again from here.', 'Has dicho que no, y está bien. Si cambias de idea, inténtalo desde aquí.'),
  tempo: L('È passato troppo tempo. Riprova.', 'It took too long. Try again.', 'Ha pasado demasiado tiempo. Inténtalo otra vez.'),
  rete: L('Non riesco a parlare con SocialBot. Controlla la connessione e riprova.', 'I can’t reach SocialBot. Check your connection and try again.', 'No consigo hablar con SocialBot. Revisa la conexión e inténtalo de nuevo.'),
  iscrizione: L('L’app è in prova: compila il modulo nella scheda Studio del sito, poi torna qui.', 'The app is being tested: fill in the form in the site’s Studio tab, then come back here.', 'La app está en pruebas: rellena el formulario en la pestaña Estudio del sitio y vuelve aquí.'),
  conto: L('Questo conto non ha un canale suo. Entra con quello del canale.', 'This account has no channel of its own. Sign in with the channel’s one.', 'Esta cuenta no tiene canal propio. Entra con la del canal.'),
  scollegata: L('Questo computer non è più collegato. Entra di nuovo per continuare.', 'This computer is no longer linked. Sign in again to carry on.', 'Este ordenador ya no está vinculado. Vuelve a entrar para continuar.'),
};
const SCHERMATE = {
  collega: ({ errore }) => [marchio(), el('h1', { textContent: errore === 'iscrizione' ? L('Manca l’iscrizione alla beta', 'You need to join the beta', 'Falta apuntarse a la beta') : L('Entra in SocialBot', 'Sign in to SocialBot', 'Entra en SocialBot') }),
    el('p', { textContent: ERRORI[errore] || ERRORI.rete }),
    ...(errore === 'iscrizione' ? [tasto(L('Apri il modulo', 'Open the form', 'Abrir el formulario'), 'modulo', null, true), tasto(L('Fatto', 'Done', 'Listo'), 'entra')] : [tasto(L('Entra', 'Sign in', 'Entrar'), errore === 'conto' ? 'altro-conto' : 'entra', null, true)])],
  attesa: () => [marchio(), el('h1', { textContent: L('Rispondi nel browser', 'Answer in your browser', 'Responde en el navegador') }),
    el('p', { textContent: L('Se non si è aperto, premi di nuovo.', 'If it did not open, press again.', 'Si no se ha abierto, pulsa otra vez.') }),
    tasto(L('Apri di nuovo', 'Open again', 'Abrir otra vez'), 'collega'), tasto(L('Entra in un altro modo', 'Sign in another way', 'Entrar de otra forma'), 'entra')],
  rete: () => [marchio(), el('h1', { textContent: L('SocialBot non risponde', 'SocialBot is not responding', 'SocialBot no responde') }), el('p', { textContent: ERRORI.rete }), tasto(L('Riprova', 'Try again', 'Reintentar'), 'riprova', null, true)],
  scegli: ({ fonti }) => {
    const gruppo = (titolo, voci) => (voci.length ? [el('h1', { textContent: titolo }), el('div', { className: 'griglia' }, ...voci.map((f) => { const b = tasto('', 'scelto', f.id); b.title = f.nome; b.append(el('img', { src: f.foto, alt: '' }), el('span', { textContent: f.nome })); return b; }))] : []);
    qui.className = 'largo';
    return [...gruppo(L('Schermi', 'Screens', 'Pantallas'), fonti.filter((f) => f.id.startsWith('screen'))), ...gruppo(L('Finestre', 'Windows', 'Ventanas'), fonti.filter((f) => !f.id.startsWith('screen'))), tasto(L('Annulla', 'Cancel', 'Cancelar'), 'scelto', '')];
  },
};
quando(({ cosa, ...dati }) => { qui.className = ''; qui.replaceChildren(...SCHERMATE[cosa](dati)); qui.querySelector('button')?.focus(); });
fai('pronta');
