// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Le schermate che non vengono dal sito: collegare il canale, niente rete, i
// permessi del computer, e la scelta dello schermo o della finestra da mostrare.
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

// ── I PERMESSI ───────────────────────────────────────────────────────────
const VOCI = {
  camera: [L('Fotocamera', 'Camera', 'Cámara'), L('per farti vedere', 'so people can see you', 'para que te vean')],
  microfono: [L('Microfono', 'Microphone', 'Micrófono'), L('per farti sentire', 'so people can hear you', 'para que te oigan')],
  audio: [L('Audio del computer', 'Computer audio', 'Audio del ordenador'), L('per far sentire gioco e musica', 'so people hear your game and music', 'para que se oigan juego y música')],
  schermo: [L('Registrare lo schermo', 'Screen recording', 'Grabar la pantalla'), L('per mostrare giochi e finestre', 'to show games and windows', 'para mostrar juegos y ventanas')],
};
let chiesti = false, chiedo = false;
// La domanda del Mac resta aperta un minuto, e fino ad allora l'audio aspetta.
// Chi non risponde non ha detto di no: si potra' richiedere.
async function provaAudio() {
  await fai('permesso-audio');
  const da = performance.now(), prova = navigator.mediaDevices.getDisplayMedia({ video: true, audio: { restrictOwnAudio: true } });
  let ok = null, tardi = false;
  prova.then((s) => { if (tardi) s.getTracks().forEach((t) => t.stop()); }, () => {});
  try {
    const s = await Promise.race([prova, new Promise((_, no) => setTimeout(() => { tardi = true; no(new Error('tempo')); }, 65_000))]);
    await new Promise((x) => setTimeout(x, 500));
    ok = s.getAudioTracks()[0]?.readyState === 'live';
    s.getTracks().forEach((t) => t.stop());
  } catch { if (performance.now() - da < 55_000) ok = false; }
  if (ok !== null) await fai('permesso-audio-esito', ok);
}
// Lo schermo per ultimo: e' l'unico che vuole il riavvio.
async function chiediTutti(stati) {
  if (chiedo) return;
  chiedo = true;
  try {
    for (const k of Object.keys(stati)) {
      if (stati[k] !== 'chiedi') continue;
      if (k === 'audio') await provaAudio(); else await fai('permesso', k);
    }
    chiesti = true;
  } finally { chiedo = false; }
  aggiornaPermessi();
}
const aggiornaPermessi = async () => mostra(await fai('permesso-stato'));
window.addEventListener('focus', () => { if (cosaMostro === 'permessi' && !chiedo) aggiornaPermessi(); });
function permessi({ stati, mac, dopo }) {
  const chiavi = Object.keys(stati), tutti = chiavi.every((k) => stati[k] === 'si'), daChiedere = chiavi.some((k) => stati[k] === 'chiedi'), negati = chiavi.some((k) => stati[k] === 'no');
  const righe = chiavi.map((k) => {
    const st = stati[k], schermo = k === 'schermo' && st !== 'si' && chiesti;
    const dice = schermo ? L('Accendi SocialBot Studio nell’elenco che si è aperto, poi riavvia l’app.', 'Turn SocialBot Studio on in the list that opened, then restart the app.', 'Activa SocialBot Studio en la lista que se ha abierto y reinicia la app.') : VOCI[k][1];
    const li = el('li', { className: st }, el('span', { className: 'segno', ariaHidden: 'true', textContent: st === 'si' ? '✓' : st === 'no' ? '✕' : '?' }), el('div', {}, el('strong', { textContent: VOCI[k][0] }), el('p', { textContent: dice })));
    if (st === 'si') li.append(el('em', { textContent: L('Dato', 'Allowed', 'Concedido') }));
    else if (st === 'no' || schermo) li.append(tasto(L('Apri le impostazioni', 'Open settings', 'Abrir ajustes'), 'permesso-impostazioni', k));
    return li;
  });
  const chiediOra = el('button', { type: 'button', className: 'primo', textContent: L('Chiedi tutto adesso', 'Ask for everything now', 'Pedir todo ahora') });
  chiediOra.addEventListener('click', () => { chiediOra.disabled = true; if (mac) chiediOra.textContent = L('Rispondi alle finestre del Mac', 'Answer the Mac’s windows', 'Responde a las ventanas del Mac'); chiediTutti(stati); });
  const azzera = el('button', { type: 'button', className: 'testo', textContent: L('Avevi già detto di sì e non funziona? Azzera e richiedi', 'Already said yes and it does not work? Reset and ask again', '¿Ya habías dicho que sí y no funciona? Reinicia y pide otra vez') });
  azzera.addEventListener('click', async () => { azzera.disabled = true; chiesti = false; mostra(await fai('permesso-azzera')); });
  return [
    el('h1', { textContent: tutti ? L('Permessi a posto', 'Permissions all set', 'Permisos listos') : mac ? L('Prima di cominciare, i permessi', 'Before you start: permissions', 'Antes de empezar, los permisos') : L('Windows sta bloccando qualcosa', 'Windows is blocking something', 'Windows está bloqueando algo') }),
    el('p', { textContent: tutti ? L('Puoi andare in diretta senza finestre che spuntano a metà.', 'You can go live without windows popping up halfway through.', 'Puedes emitir sin ventanas que salten a mitad.')
      : mac ? L('Il Mac li chiede uno alla volta, spesso a live già partita. Meglio darli tutti adesso.', 'The Mac asks for them one at a time, often once you are already live. Better to give them all now.', 'El Mac los pide de uno en uno, a menudo ya en directo. Mejor darlos todos ahora.')
        : L('Nelle impostazioni della privacy accendi «Consenti alle app desktop di accedere».', 'In the privacy settings turn on “Let desktop apps access”.', 'En los ajustes de privacidad activa «Permitir que las aplicaciones de escritorio accedan».') }),
    el('ul', { className: 'permessi' }, ...righe),
    ...(mac && daChiedere ? [chiediOra] : []),
    ...(mac && chiesti && stati.schermo && stati.schermo !== 'si' ? [tasto(L('Riavvia l’app', 'Restart the app', 'Reiniciar la app'), 'riavvia', null, !daChiedere)] : []),
    tasto(dopo === 'chiudi' ? L('Chiudi', 'Close', 'Cerrar') : tutti ? L('Entra', 'Come in', 'Entrar') : L('Più tardi', 'Later', 'Más tarde'), 'avanti', null, tutti),
    ...(mac && negati ? [el('p', { className: 'piccolo' }, azzera)] : []),
    ...(mac && !tutti ? [el('p', { className: 'piccolo', textContent: L('Finché l’app non ha il certificato di Apple, a ogni nuova versione il Mac può richiederli.', 'Until the app has Apple’s certificate, the Mac may ask again with each new version.', 'Hasta que la app tenga el certificado de Apple, el Mac puede volver a pedirlos con cada versión.') })] : []),
  ];
}

const SCHERMATE = {
  avvio: ({ chiave }) => {
    requestAnimationFrame(() => setTimeout(() => fai('avviato'), 60));
    return [marchio(), el('h1', { textContent: L('Un attimo, apro lo Studio', 'One moment, opening the Studio', 'Un momento, abro el Studio') }),
      ...(chiave ? [el('p', { textContent: L('Se il Mac chiede la password, premi «Sempre»: serve a riaprire il tuo accesso, e fino al prossimo aggiornamento non la chiede più.', 'If your Mac asks for the password, press “Always Allow”: it reopens your sign-in, and it won’t ask again until the next update.', 'Si el Mac pide la contraseña, pulsa «Permitir siempre»: sirve para abrir tu acceso, y no la pide más hasta la próxima actualización.') })] : [])];
  },
  permessi: (x) => { qui.className = 'permessi'; return permessi(x); },
  collega: ({ errore }) => [marchio(), el('h1', { textContent: errore === 'iscrizione' ? L('Manca l’iscrizione alla beta', 'You need to join the beta', 'Falta apuntarse a la beta') : L('Entra in SocialBot', 'Sign in to SocialBot', 'Entra en SocialBot') }),
    el('p', { textContent: ERRORI[errore] || ERRORI.rete }),
    ...(errore === 'iscrizione' ? [tasto(L('Apri il modulo', 'Open the form', 'Abrir el formulario'), 'modulo', null, true), tasto(L('Fatto', 'Done', 'Listo'), 'entra')] : [tasto(L('Entra', 'Sign in', 'Entrar'), errore === 'conto' ? 'altro-conto' : 'entra', null, true)])],
  attesa: () => [marchio(), el('h1', { textContent: L('Rispondi nel browser', 'Answer in your browser', 'Responde en el navegador') }),
    el('p', { textContent: L('Se non si è aperto, premi di nuovo.', 'If it did not open, press again.', 'Si no se ha abierto, pulsa otra vez.') }),
    tasto(L('Apri di nuovo', 'Open again', 'Abrir otra vez'), 'collega'), tasto(L('Entra in un altro modo', 'Sign in another way', 'Entrar de otra forma'), 'entra')],
  rete: () => [marchio(), el('h1', { textContent: L('SocialBot non risponde', 'SocialBot is not responding', 'SocialBot no responde') }), el('p', { textContent: ERRORI.rete }), tasto(L('Riprova', 'Try again', 'Reintentar'), 'riprova', null, true)],
  scegli: ({ fonti, suoni, suono }) => {
    const NOMI = { tutto: L('Tutto il computer', 'Whole computer', 'Todo el ordenador'), finestra: L('Solo quella finestra', 'That window only', 'Solo esa ventana'), niente: L('Niente', 'None', 'Nada') };
    const audio = suoni.map((k) => el('label', {}, el('input', { type: 'radio', name: 'suono', value: k, checked: k === suono }), NOMI[k]));
    const scelto = (id) => fai('scelto', { id, suono: qui.querySelector('input:checked')?.value });
    const bottone = (f) => { const b = el('button', { type: 'button', title: f.nome }, el('img', { src: f.foto, alt: '' }), el('span', { textContent: f.nome })); b.addEventListener('click', () => scelto(f.id)); return b; };
    const gruppo = (titolo, voci) => (voci.length ? [el('h1', { textContent: titolo }), el('div', { className: 'griglia' }, ...voci.map(bottone))] : []);
    qui.className = 'largo';
    if (!fonti.length) return [el('h1', { textContent: L('Non vedo nessuno schermo', 'I cannot see any screen', 'No veo ninguna pantalla') }), el('p', { textContent: L('Di solito manca il permesso di mostrare lo schermo.', 'Usually the permission to show the screen is missing.', 'Normalmente falta el permiso para mostrar la pantalla.') }), tasto(L('Guarda i permessi', 'Check permissions', 'Ver los permisos'), 'permessi', null, true), tasto(L('Annulla', 'Cancel', 'Cancelar'), 'scelto', {})];
    return [
      ...(audio.length ? [el('fieldset', {}, el('legend', { textContent: L('Audio', 'Audio', 'Audio') }), ...audio)] : []),
      ...gruppo(L('Schermi', 'Screens', 'Pantallas'), fonti.filter((f) => f.id.startsWith('screen'))),
      ...gruppo(L('Finestre', 'Windows', 'Ventanas'), fonti.filter((f) => !f.id.startsWith('screen'))),
      tasto(L('Annulla', 'Cancel', 'Cancelar'), 'scelto', {}),
    ];
  },
};
let cosaMostro = '';
function mostra({ cosa, ...dati }) {
  const prima = cosaMostro === cosa ? document.activeElement?.textContent : null;
  cosaMostro = cosa;
  qui.className = '';
  qui.replaceChildren(...SCHERMATE[cosa](dati));
  const tasti = [...qui.querySelectorAll('button')];
  (tasti.find((b) => b.textContent === prima) || tasti.find((b) => b.className === 'primo') || tasti[0])?.focus();
}
quando(mostra);
fai('pronta');
