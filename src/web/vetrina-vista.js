// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// La vetrina, in un posto solo.
//
// Prima ce n'erano DUE, e non erano due copie della stessa pagina: erano due
// pagine diverse sullo stesso indirizzo. Dentro `index.html` stava un blocco
// scritto a mano — 4357 caratteri, solo in italiano, con quattro sezioni sue —
// e `app.js` ci scriveva sopra la vetrina vera, in tre lingue e con altre
// parole. Quindi il motore di ricerca indicizzava un testo che nessun
// visitatore leggeva mai, e la persona ne leggeva un altro. Lo scarto fra le
// due si misurava anche in CLS: 0.195, cioe' letteralmente lo scambio di una
// pagina con l'altra a meta' caricamento.
//
// Adesso la pagina e' UNA: la disegna il server dentro i gusci per lingua che
// gia' esistevano (`gusciaDi` in server.js), e il browser non la ridisegna piu'
// — aggancia i comportamenti su quello che trova.
//
// Sta in `src/web/` e non in `public/` perche' NON deve arrivare al browser: il
// browser riceve la vetrina gia' disegnata, il generatore gli sarebbe peso
// morto. Le icone e i nomi dei pacchetti qui sotto esistono anche in `app.js`
// (che e' uno script classico e non puo' importare): un contratto li confronta
// uno per uno, perche' due copie non sorvegliate vanno alla deriva in silenzio.

import { guideIn, urlGuida, mappaSito, demoVia, VIE, INSTAGRAM } from './guide.js';

export { demoVia };
import { manualiIn } from './manuali.js';
import './public/spunta-forma.js';
// LA SPUNTA A MANO, la stessa del pannello (docs/DISEGNO.md, «Le spunte»). La
// geometria sta in un file solo, `public/spunta-forma.js`: il pannello lo
// carica nel browser e la home lo esegue qui, sul server, e ne scrive il
// risultato nella pagina. Due copie a mano erano andate alla deriva: la casella
// della home era fatta di bordi CSS e la «v» un disegno a parte, che per giunta
// la regola generale `svg { max-width: 100% }` stringeva a 14 pixel, piccola e
// spostata a sinistra della casella.
//
// La casella del configuratore e' la casella del pannello alla stessa misura
// (1,05rem, con 0,3rem di disegno tutto intorno): il riquadro a matita e la «v»
// di pennino, che si scopre a scatti da sinistra, nell'ordine della penna. Negli
// elenchi dei piani c'e' la sola «v», con la scatola stretta attorno al suo
// inchiostro. Ogni spunta ha la sua forma, dal suo seme, come nel pannello:
// nessuna e' uguale a un'altra. I tracciati si scrivono a passi relativi
// (`compatto`): dieci disegni unici pesano un terzo in meno.
const SPF = globalThis.SB_SPUNTA;
const CASELLA_HOME = (seme) => {
  const p = SPF.forma('checkbox', seme);
  return `<svg viewBox="0 0 20 20" aria-hidden="true"><path class="vt-sp-c" stroke-width="${p.tratto}" d="${SPF.compatto(p.fondo)}"/>` +
    (p.ripasso ? `<path class="vt-sp-r" stroke-width="${Math.round(p.tratto * 70) / 100}" d="${SPF.compatto(p.ripasso)}"/>` : '') +
    `<path class="vt-sp-v" stroke-width="${SPF.ORLO}" d="${SPF.compatto(SPF.inchiostro(p.v, 1))}"/></svg>`;
};
const SPUNTA = (seme) => {
  const v = SPF.sola(seme);
  return `<svg viewBox="${v.scatola}" fill="currentColor" stroke="currentColor" stroke-width="${SPF.ORLO}" stroke-linejoin="round" aria-hidden="true"><path d="${v.d}"/></svg>`;
};

const ICO = {
  chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  scudo: '<path d="M12 3.2 19 6v5c0 4.8-3.4 7.8-7 8.8-3.6-1-7-4-7-8.8V6z"/>',
  moduli: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
  monitor: '<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>',
  musica: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
};

const _hIco = (d) => `<svg class="h-ico" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

function esc(s) {
  return String(s ?? '')
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

export const LINGUE = ['it', 'en', 'es'];
export const SITO = 'https://socialbot.live';

// Le lingue erano PULSANTI che ridisegnavano la pagina in JS: un crawler non li
// puo' premere, e chi cambiava lingua restava sullo stesso indirizzo. Qui sono
// LINK ai tre indirizzi che sitemap e hreflang dichiarano gia'.
//
// La lingua e' un pezzo dell'indirizzo, non un parametro (docs/LINGUE.md): ogni
// pagina ha il suo indirizzo, e `?lang=` resta al pannello. `/en` e non `/en/`:
// la pagina chiama le sue risorse con indirizzi relativi, e da `/en` si
// risolvono sulla radice.
export const VIA_LINGUA = { it: '/', en: '/en', es: '/es' };

// Dove va una richiesta della pagina iniziale di chi non e' entrato. Un
// indirizzo solo per pagina: `/?lang=en` e `/en/` rimandano a `/en`, e
// `?lang=` con una lingua che non c'e' rimanda alla radice. Il resto
// dell'indirizzo (una campagna, un riferimento) viaggia col rimando. Lo usano
// il server e il sito dei collaudi: la regola e' una.
export function indirizzoHome(percorso, cerca = '') {
  const p = String(percorso || '/');
  const q = new URLSearchParams(cerca);
  const dalPercorso = { '/': 'it', '/index.html': 'it', '/en': 'en', '/es': 'es', '/en/': 'en', '/es/': 'es' }[p];
  if (!dalPercorso) return null;
  const chiesta = q.has('lang') ? String(q.get('lang') || '').toLowerCase() : null;
  const lingua = chiesta !== null && dalPercorso === 'it' ? (LINGUE.includes(chiesta) ? chiesta : 'it') : dalPercorso;
  q.delete('lang');
  const resto = q.toString();
  const pulito = VIA_LINGUA[lingua];
  if (chiesta !== null || p.endsWith('/') && p !== '/') return { lingua, rimanda: pulito + (resto ? '?' + resto : '') };
  return { lingua, rimanda: null };
}

// La demo nella lingua della pagina da cui la si apre: chi arriva in inglese
// non deve ritrovarsi il pannello in italiano.

// La testa della pagina iniziale, lingua per lingua: titolo, descrizione,
// anteprime per i social. La leggono il server che compone i gusci e i dati
// strutturati qui sotto: una fonte sola.
export const META_VETRINA = {
  it: {
    html: 'it', ogLocale: 'it_IT', url: SITO + VIA_LINGUA.it, inLanguage: 'it-IT',
    titolo: 'SocialBot: il bot per Twitch e Kick in italiano | socialbot.live',
    desc: 'Il bot per Twitch e Kick in italiano che in chat scrive col tuo nome, con overlay, moderazione, grafiche social e pagina link nello stesso pannello. Gratis.',
    ogTitolo: 'Il bot che in chat scrive con il tuo nome',
    ogDesc: 'Uno spettatore scrive !social e in chat risponde il tuo account, non un bot. Nello stesso pannello hai overlay, moderazione, clip, grafiche social e pagina link, su Twitch e Kick. Gratis, con demo.',
    twTitolo: 'Il bot che in chat scrive con il tuo nome',
    twDesc: 'In chat risponde il tuo account, non un bot. Nello stesso pannello hai overlay, moderazione, grafiche social e pagina link. Su Twitch e Kick, gratis.',
    immagine: `${SITO}/icons/og.png?v=10`,
    immagineAlt: 'SocialBot, il bot che in chat scrive con il tuo nome, per Twitch e Kick',
    sottocategoria: 'Bot per Twitch e Kick',
    distinto: 'Bot per la chat di Twitch e Kick, con il pannello per la diretta e i social dello streamer, di andryxify. Non è un prodotto di social media marketing né un chatbot per Messenger.',
  },
  en: {
    html: 'en', ogLocale: 'en_GB', url: SITO + VIA_LINGUA.en, inLanguage: 'en-GB',
    titolo: 'SocialBot: the Twitch and Kick bot that writes under your name',
    desc: 'The Twitch and Kick bot that writes in chat under your own name, with overlay, moderation, social graphics and a link page in the same panel. Free.',
    ogTitolo: 'The bot that writes in chat under your own name',
    ogDesc: 'A viewer types !social and the reply comes from your account, not from a bot. The same panel has overlay, moderation, clips, social graphics and a link page, on Twitch and Kick. Free, with a demo.',
    twTitolo: 'The bot that writes in chat under your own name',
    twDesc: 'The reply in chat comes from your account, not from a bot. The same panel has overlay, moderation, social graphics and a link page. On Twitch and Kick, free.',
    immagine: `${SITO}/icons/og-en.png?v=10`,
    immagineAlt: 'SocialBot, the bot that writes in chat under your own name, for Twitch and Kick',
    sottocategoria: 'Twitch and Kick bot',
    distinto: 'A chat bot for Twitch and Kick, with a panel for the streamer\u2019s stream and socials, by andryxify. It is not a social media marketing product or a Messenger chatbot.',
  },
  es: {
    html: 'es', ogLocale: 'es_ES', url: SITO + VIA_LINGUA.es, inLanguage: 'es-ES',
    titolo: 'SocialBot: el bot de Twitch y Kick que escribe con tu nombre',
    desc: 'El bot de Twitch y Kick que escribe en el chat con tu nombre, con overlay, moderación, gráficas sociales y página de enlaces en el mismo panel. Gratis.',
    ogTitolo: 'El bot que en el chat escribe con tu nombre',
    ogDesc: 'Un espectador escribe !social y en el chat responde tu cuenta, no un bot. En el mismo panel tienes overlay, moderación, clips, gráficas sociales y página de enlaces, en Twitch y Kick. Gratis, con demo.',
    twTitolo: 'El bot que en el chat escribe con tu nombre',
    twDesc: 'En el chat responde tu cuenta, no un bot. En el mismo panel tienes overlay, moderación, gráficas sociales y página de enlaces. En Twitch y Kick, gratis.',
    immagine: `${SITO}/icons/og-es.png?v=10`,
    immagineAlt: 'SocialBot, el bot que en el chat escribe con tu nombre, para Twitch y Kick',
    sottocategoria: 'Bot para Twitch y Kick',
    distinto: 'Bot para el chat de Twitch y Kick, con el panel para el directo y las redes del streamer, de andryxify. No es un producto de marketing en redes sociales ni un chatbot para Messenger.',
  },
};
const selettoreLingua = (attiva, L) =>
  `<div class="lingua-sel" role="group" aria-label="${esc(L('Lingua', 'Language', 'Idioma'))}">${LINGUE.map((x) =>
    `<a class="lingua-btn${x === attiva ? ' on' : ''}" href="${VIA_LINGUA[x]}" hreflang="${x}"${x === attiva ? ' aria-current="true"' : ''}>${x.toUpperCase()}</a>`).join('')}</div><button type="button" class="scrittura-tasto breve" data-scrittura-toggle aria-pressed="false" aria-label="${esc(L('Usa un carattere più semplice', 'Use a simpler font', 'Usar una letra más sencilla'))}">Aa</button>`;

const NOME_ADDON = {
  base: ['Base', 'Base', 'Base'],
  giochi: ['Giochi & Classifiche', 'Giochi & Classifiche', 'Giochi & Classifiche'],
  musica: ['Richieste Musicali', 'Richieste Musicali', 'Richieste Musicali'],
  voce: ['Comandi Vocali', 'Comandi Vocali', 'Comandi Vocali'],
  notifiche: ['Social & Notifiche', 'Social & Notifiche', 'Social & Notifiche'],
  effetti: ['Effetti & Punti canale', 'Effetti & Punti canale', 'Effetti & Punti canale'],
  clip: ['Clip Automatiche', 'Clip Automatiche', 'Clip Automatiche'],
  squadra: ['Squadra', 'Squadra', 'Squadra'],
};

const CAPACITA = [
  { ico: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>', area: ['Chat e comandi', 'Chat and commands', 'Chat y comandos'], voci: [
    { scheda: 'stato', pacc: 'free', t: ['Scrive col tuo account', 'Writes with your account', 'Escribe con tu cuenta'], d: ['In chat compare il tuo nome, non un bot anonimo.', 'Your name appears in chat, not an anonymous bot.', 'En el chat aparece tu nombre, no un bot anónimo.'] },
    { scheda: 'moduli', pacc: 'free', t: ['Comandi e automazioni illimitati', 'Unlimited commands and automations', 'Comandos y automatizaciones ilimitados'], d: ['Un follow accende una GIF, «!oggi» risponde con la scaletta, un timer ricorda i social: li scrivi tu, quanti vuoi. Arrivi da un altro bot? Porti qui comandi, timer e punti del pubblico, e prima di importare vedi come escono.', 'A follow fires a GIF, «!today» answers with the schedule, a timer reminds people of your socials: you write them, as many as you like. Coming from another bot? Bring over your commands, timers and viewers’ points, and see how they come out before you import.', 'Un follow lanza un GIF, «!hoy» responde con el horario, un temporizador recuerda tus redes: los escribes tú, tantos como quieras. ¿Vienes de otro bot? Traes aquí comandos, temporizadores y puntos del público, y antes de importar ves cómo quedan.'] },
    { scheda: 'moduli', pacc: 'free', t: ['Chi mette di più ottiene di più', 'The bigger the stake, the bigger the payoff', 'Quien pone más obtiene más'], d: ['Un cheer da 100 Bit e uno da 5000 non possono fare la stessa cosa. Dai una fascia a ogni automazione e la scala si scrive da sé: la risposta cresce con la posta, e chi resta fuori dalla fascia non paga niente e non consuma la pausa. Vale anche per gli spettatori di un raid e per i mesi di un abbonamento.', 'A 100-bit cheer and a 5,000-bit one cannot do the same thing. Give each automation a band and the ladder writes itself: the answer grows with the stake, and whoever falls outside the band pays nothing and burns no cooldown. It works for raid viewers and subscription months too.', 'Un cheer de 100 bits y uno de 5000 no pueden hacer lo mismo. Da una franja a cada automatización y la escala se escribe sola: la respuesta crece con la apuesta, y quien queda fuera de la franja no paga nada ni consume la pausa. Vale también para los espectadores de un raid y los meses de una suscripción.'] },
    { scheda: 'moduli', pacc: 'free', t: ['La classifica dei Bit, in chat e in scena', 'The Bits leaderboard, in chat and on screen', 'La clasificación de Bits, en el chat y en escena'], d: ['Chi ha messo più Bit oggi, questa settimana, questo mese o da sempre, anche in un angolo dell’overlay. E a chi non è sul podio il bot dice in chat a che posto è: è quella riga che fa la gara. I numeri sono quelli di Twitch e si aggiornano da soli a ogni cheer.', 'Who cheered the most Bits today, this week, this month or all time, in a corner of your overlay too. And whoever is off the podium hears in chat where they stand: that line is what makes the race. The numbers are Twitch’s own and refresh by themselves with every cheer.', 'Quién ha puesto más Bits hoy, esta semana, este mes o desde siempre, también en una esquina del overlay. Y a quien no está en el podio el bot le dice en el chat en qué puesto está: esa línea es la que hace la carrera. Los números son los de Twitch y se actualizan solos con cada cheer.'] },
    { scheda: 'regole', pacc: 'free', t: ['Moderazione e antispam', 'Moderation and anti-spam', 'Moderación y antispam'], d: ['Filtra link, maiuscole, ripetizioni, menzioni, ASCII-art/zalgo, muri di testo ed emoji a raffica, e dà timeout a chi insiste.', 'Filters links, caps, repetition, mentions, ASCII art/zalgo, text walls and emoji floods, and times out those who insist.', 'Filtra enlaces, mayúsculas, repeticiones, menciones, ASCII-art/zalgo, muros de texto y ráfagas de emojis, y da timeout a quien insiste.'] },
    { scheda: 'scudo', pacc: 'free', t: ['Scudo anti-bot e anti-raid', 'Anti-bot & anti-raid shield', 'Escudo anti-bot y anti-raid'], d: ['Ferma le raffiche di follow-bot, riconosce i bot noti (lista aggiornata da sola) e trattiene i messaggi degli account appena creati per mod e streamer.', 'Stops follow-bot waves, recognizes known bots (self-updating list) and holds brand-new accounts’ messages for mods and streamer.', 'Frena las oleadas de follow-bots, reconoce los bots conocidos (lista que se actualiza sola) y retiene los mensajes de cuentas recién creadas para mods y streamer.'] },
    { scheda: 'moduli', pacc: 'free', t: ['Contatori, coi comandi che decidi tu', 'Counters, with the commands you decide', 'Contadores, con los comandos que decides tú'], d: ['Tipo !morti: il numero compare nell’overlay. Per ognuno scegli tu con quali parole sale, scende, torna a zero o si mostra, e anche chi può farlo: tutti, i sub, i VIP o solo mod e streamer.', 'Like !deaths: the number shows in the overlay. For each one you pick the words that make it go up, down, back to zero or appear, and also who can do it: everyone, subs, VIPs or mods and streamer only.', 'Tipo !muertes: el número aparece en el overlay. Para cada uno eliges tú con qué palabras sube, baja, vuelve a cero o se muestra, y también quién puede: todos, los subs, los VIP o solo mods y streamer.'] },
    { scheda: 'moduli', pacc: 'free', t: ['La regia dai comandi e dagli eventi', 'Your program from commands and events', 'La realización desde comandos y eventos'], d: ['Un comando, la voce o un raid cambiano scena o mutano il microfono nel programma con cui mandi in onda. Lo esegue il pannello aperto sul computer della regia.', 'A command, your voice or a raid switch scene or mute the mic in your broadcast program. The panel open on the streaming computer carries it out.', 'Un comando, la voz o un raid cambian de escena o silencian el micro en tu programa de emisión. Lo ejecuta el panel abierto en el ordenador del directo.'] },
    { scheda: 'personalita', pacc: 'free', t: ['Personalità e tono', 'Personality and tone', 'Personalidad y tono'], d: ['Decidi come parla e quanto interviene da solo. Parla quando c’è un motivo, non a caso: risponde a chi è rimasto senza risposta se sa la cosa, rilancia la chat che si ferma, sale sull’onda quando esplode. E vedi cosa ha detto di sua iniziativa, con l’ora e il motivo.', 'You decide how it speaks and how often it chimes in. It speaks when there is a reason, not at random: it answers whoever was left unanswered if it knows, revives a chat that goes quiet, rides the wave when it bursts. And you see what it said on its own, with time and reason.', 'Decides cómo habla y cuánto interviene solo. Habla cuando hay un motivo, no al azar: responde a quien se quedó sin respuesta si lo sabe, reanima el chat que se para, sube a la ola cuando explota. Y ves qué dijo por su cuenta, con la hora y el motivo.'] },
    { scheda: 'conoscenza', pacc: 'free', t: ['Cosa dire su di te', 'What to say about you', 'Qué decir sobre ti'], d: ['Social, orari, PC, regole: gli insegni le risposte una volta.', 'Socials, schedule, PC, rules: you teach it the answers once.', 'Redes, horarios, PC, reglas: le enseñas las respuestas una vez.'] },
    { scheda: 'memoria', pacc: 'free', t: ['Si ricorda chi c’era', 'It remembers who was there', 'Recuerda quién estaba'], d: ['Le statistiche della chat, chi c’è sempre e quello che il bot ricorda dei tuoi spettatori. Saluta chi scrive per la prima volta e chi torna dopo settimane, con le parole che scegli tu.', 'Chat stats, who is always there and what the bot remembers about your viewers. It greets whoever writes for the first time and whoever comes back after weeks, with the words you choose.', 'Las estadísticas del chat, quién está siempre y lo que el bot recuerda de tus espectadores. Saluda a quien escribe por primera vez y a quien vuelve tras semanas, con las palabras que elijas.'] },
    { scheda: 'presenza', pacc: 'free', t: ['Serie di presenze', 'Attendance streaks', 'Rachas de presencia'], d: ['Chi resta dieci minuti è presente a quella diretta; diretta dopo diretta la serie cresce, con un bonus in monete che cresce con lei e il bot che lo dice ai traguardi.', 'Whoever stays ten minutes is present at that stream; stream after stream the streak grows, with a coin bonus that grows with it and the bot announcing the milestones.', 'Quien se queda diez minutos está presente en ese directo; directo tras directo la racha crece, con un bono en monedas que crece con ella y el bot que lo dice en las metas.'] },
    { scheda: 'attacchi', pacc: 'free', t: ['Il rapporto di ogni attacco', 'A report for every attack', 'El informe de cada ataque'], d: ['Quando è cominciato, fin dove è salito, i follow minuto per minuto, chi c’era e cosa ha fatto lo scudo. E un avviso in privato quando si alza.', 'When it started, how high it went, follows minute by minute, who was there and what the shield did. And a private alert when it rises.', 'Cuándo empezó, hasta dónde subió, los follows minuto a minuto, quién estaba y qué hizo el escudo. Y un aviso en privado cuando sube.'] },
    { scheda: 'follower', pacc: 'free', t: ['Tutti i tuoi follower, e i bot fra loro', 'All your followers, and the bots among them', 'Todos tus seguidores, y los bots entre ellos'], d: ['La lista intera da Twitch, chi sembra un bot e perché, e la pulizia in massa che non tocca mai abbonati, VIP, moderatori e chi è di casa.', 'The full list from Twitch, who looks like a bot and why, and a bulk cleanup that never touches subscribers, VIPs, moderators and regulars.', 'La lista completa de Twitch, quién parece un bot y por qué, y una limpieza en masa que nunca toca suscriptores, VIP, moderadores ni habituales.'] },
    { scheda: 'registro', pacc: 'free', t: ['Registro di cosa è successo', 'A log of what happened', 'Registro de lo que ha pasado'], d: ['Ogni intervento e i casi da rivedere, con le prove: sai sempre perché qualcuno è stato fermato.', 'Every action and the cases to review, with the evidence: you always know why someone was stopped.', 'Cada intervención y los casos por revisar, con las pruebas: siempre sabes por qué se paró a alguien.'] },
    { scheda: 'sottoscrizione', pacc: 'squadra', t: ['Fino a 10 moderatori', 'Up to 10 moderators', 'Hasta 10 moderadores'], d: ['I tuoi mod entrano nella dashboard e gestiscono il canale con te.', 'Your mods get into the dashboard and manage the channel with you.', 'Tus mods entran en el panel y gestionan el canal contigo.'] },
  ] },
  { ico: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/>', area: ['Overlay per la diretta', 'stream overlay', 'Overlay para el directo'], voci: [
    { scheda: 'alert', pacc: 'free', t: ['Overlay Studio', 'Overlay Studio', 'Overlay Studio'], d: ['Chat a schermo, widget e temi: colori, font, posizione e dimensione, con riquadri che danno la forma agli elementi, livelli che si bloccano, guide, zoom e un\'immagine di riferimento sotto la tela. Più overlay, ognuno col suo link segreto, che rinnovi con un tasto se ti scappa.', 'On-screen chat, widgets and themes: colors, fonts, position and size, with frames that shape the elements, lockable layers, guides, zoom and a reference image under the canvas. Multiple overlays, each with its own secret link, renewed with one key if it leaks.', 'Chat en pantalla, widgets y temas: colores, fuentes, posición y tamaño, con recuadros que dan forma a los elementos, capas que se bloquean, guías, zoom y una imagen de referencia bajo el lienzo. Varios overlays, cada uno con su enlace secreto, que renuevas con una tecla si se te escapa.'] },
    { scheda: 'alert', pacc: 'free', t: ['Un contatore si crea dov’è la scena', 'A counter is made where the scene is', 'Un contador se crea donde está la escena'], d: ['Nel banco di regia premi «Aggiungi», gli dai un comando e il contatore compare sulla tela: non ti manda in un’altra pagina e non perdi quello che stavi facendo. Se lo vuoi provare senza toccare l’overlay che hai in OBS, te ne fa una copia della scena col contatore acceso solo lì.', 'In the control desk you press «Add», give it a command and the counter shows up on the canvas: it does not send you to another page and you do not lose what you were doing. If you want to try it without touching the overlay you have in OBS, it makes you a copy of the scene with the counter on only there.', 'En la mesa de realización pulsas «Añadir», le das un comando y el contador aparece en la tela: no te manda a otra página y no pierdes lo que estabas haciendo. Si quieres probarlo sin tocar el overlay que tienes en OBS, te hace una copia de la escena con el contador encendido solo ahí.'] },
    { scheda: 'alert', pacc: 'free', t: ['Le sere che non sono come le altre', 'The nights that are not like the others', 'Las noches que no son como las demás'], d: ['Gli overlay di sempre restano quelli. Per il subathon, la pausa o il compleanno accendi un\'occasione: compaiono le cose che servono stasera, e quando la spegni torna tutto com\'era. Una alla volta, e in OBS non tocchi niente.', 'Your everyday overlays stay as they are. For a subathon, a break or a birthday you turn on an occasion: tonight\'s extras show up, and when you turn it off everything is back as it was. One at a time, and nothing to touch in OBS.', 'Tus overlays de siempre siguen igual. Para el subathon, la pausa o el cumpleaños enciendes una ocasión: aparecen las cosas de esta noche, y al apagarla todo vuelve como estaba. Una cada vez, y en OBS no tocas nada.'] },
    { scheda: 'emote', pacc: 'free', t: ['Emote 7TV', '7TV emotes', 'Emotes 7TV'], d: ['Aggiungi, rinomina e togli le emote del canale dal pannello.', 'Add, rename and remove your channel’s emotes from the panel.', 'Añade, renombra y quita las emotes del canal desde el panel.'] },
    { scheda: 'colpi', pacc: 'free', t: ['Pewpewify', 'Pewpewify', 'Pewpewify'], d: ['La chat mira un punto della diretta e ci fa comparire un tuo effetto: euro, punti o Bit, e se non compare si rimborsa.', 'Chat aims at a spot on your stream and makes one of your effects appear there: euros, points or Bits, refunded if it does not show.', 'El chat apunta a un punto del directo y hace aparecer ahí uno de tus efectos: euros, puntos o Bits, y si no aparece se reembolsa.'] },
    { scheda: 'alert', pacc: 'free', t: ['Il muro delle emote', 'The emote wall', 'El muro de emotes'], d: ['Le emote che la chat scrive volano sulla scena con dieci movimenti, e la stessa ripetuta cresce fino a esplodere. Eventi, premi e !esplodi fanno esplodere figure intere.', 'The emotes chat types fly across your scene with ten different movements, and the same one repeated grows until it bursts. Events, rewards and !esplodi burst whole shapes.', 'Las emotes que escribe el chat vuelan por la escena con diez movimientos, y la misma repetida crece hasta explotar. Eventos, recompensas y !esplodi hacen explotar figuras enteras.'] },
    { scheda: 'walkon', pacc: 'free', t: ['Walk-on', 'Walk-on', 'Walk-on'], d: ['I sub scelgono la loro entrata; tu la approvi.', 'Subs pick their entrance; you approve it.', 'Los subs eligen su entrada; tú la apruebas.'] },
    { scheda: 'subathon', pacc: 'free', t: ['Subathon', 'Subathon', 'Subathon'], d: ['La diretta dura quanto dice l\'orologio: sub, bit, donazioni, Kicks, follow e raid lo allungano quanto decidi tu, con tetto, ora felice e traguardi. Un evento perso lo aggiungi a mano, e ogni mossa resta scritta.', 'The stream lasts as long as the clock says: subs, bits, donations, Kicks, follows and raids stretch it as much as you decide, with a cap, happy hour and milestones. Add a missed event by hand; every move stays written.', 'El directo dura lo que diga el reloj: subs, bits, donaciones, Kicks, follows y raids lo alargan lo que tú decidas, con tope, hora feliz y metas. Un evento perdido lo añades a mano, y cada movimiento queda escrito.'] },
    { scheda: 'alert', pacc: 'free', t: ['Scritte e immagini tue in scena', 'Your own words and images on scene', 'Textos e imágenes tuyas en escena'], d: ['Il titolo della serata, le regole della chat, il tuo logo, un «torno subito»: lo scrivi o lo scegli, lo trascini dove vuoi e resta lì. Fino a otto, e ogni scena decide quali mostrare.', 'Tonight’s title, the chat rules, your logo, a «be right back»: you write it or pick it, drag it where you want and it stays. Up to eight, and each scene decides which ones to show.', 'El título de la noche, las reglas del chat, tu logo, un «vuelvo enseguida»: lo escribes o lo eliges, lo arrastras donde quieras y se queda. Hasta ocho, y cada escena decide cuáles mostrar.'] },
    { scheda: 'alert', pacc: 'free', t: ['Hype train a schermo', 'Hype train on screen', 'Hype train en pantalla'], d: ['Livello, barra, quanto manca e chi sta spingendo di più, presi da Twitch mentre il treno corre. E in chat il bot lo dice quando parte, quando manca poco al livello dopo (con i punti che mancano), quando ci arriva e quando finisce.', 'Level, bar, time left and who is pushing the hardest, taken from Twitch while the train runs. And in chat the bot says it when it starts, when the next level is close (with the points still missing), when it gets there and when it ends.', 'Nivel, barra, lo que falta y quién empuja más, tomados de Twitch mientras el tren corre. Y en el chat el bot lo dice cuando sale, cuando falta poco para el nivel siguiente (con los puntos que faltan), cuando llega y cuando acaba.'] },
    { scheda: 'alert', pacc: 'free', t: ['Due chat, come le vuoi tu', 'Two chats, the way you want', 'Dos chats, como los quieras'], d: ['Trasmetti su due piattaforme? Scegli quali chat vanno a schermo, e se stanno insieme o in due riquadri separati, uno per fonte. Quando stanno insieme, ogni riga puo\' portare un segno che dice da dove arriva. E se una chat non la vuoi in diretta, la togli dallo schermo senza spegnerla: il bot continua a leggerla e a rispondere.', 'Streaming on two platforms? Pick which chats go on screen, and whether they sit together or in two separate boxes, one per source. When they sit together, each line can carry a mark saying where it comes from. And if you don\'t want a chat on stream, take it off the screen without turning it off: the bot keeps reading it and replying.', '\u00bfTransmites en dos plataformas? Elige qu\u00e9 chats van en pantalla, y si van juntos o en dos recuadros separados, uno por fuente. Cuando van juntos, cada l\u00ednea puede llevar una marca que dice de d\u00f3nde llega. Y si un chat no lo quieres en directo, lo quitas de la pantalla sin apagarlo: el bot sigue ley\u00e9ndolo y respondiendo.'] },
    { scheda: 'alert', pacc: 'free', t: ['Player musica su misura', 'Music player, your way', 'Reproductor a tu medida'], d: ['Copertina, righe, tempi, barra e onde: ogni pezzo con la sua misura e il suo colore. Sei temi che si muovono ed entrano ed escono come l\'oggetto vero: il vinile frena e rientra nella custodia, il CD chiude la custodia, la cassetta viene espulsa. E con la disposizione libera trascini ogni pezzo dove vuoi. Un tuo video in loop può fare da sfondo sfocato o stare in chiaro al posto della copertina. Uguale in anteprima e in diretta.', 'Cover, lines, times, bar and waves: each part with its own size and color. Six themes that move, and come and go like the real object: the vinyl brakes and slides back into its sleeve, the CD closes its case, the cassette is ejected. With the free layout you drag each part where you want it. A looping video of yours can be the blurred background or sit in the clear instead of the cover. The same in the preview and on air.', 'Portada, líneas, tiempos, barra y ondas: cada pieza con su medida y su color. Seis temas que se mueven y entran y salen como el objeto real: el vinilo frena y vuelve a su funda, el CD cierra su caja, el casete se expulsa. Con la disposición libre arrastras cada pieza donde quieras. Un vídeo tuyo en bucle puede ser el fondo difuminado o ir nítido en lugar de la portada. Igual en la vista previa y en directo.'] },
    { scheda: 'alert', pacc: 'free', t: ['Alert follow, sub, bit, raid e donazioni', 'Follow, sub, bit, raid and donation alerts', 'Alertas de follow, sub, bits, raid y donaciones'], d: ['Con immagini o video, e suoni tuoi o pronti.', 'With images or video, and your own or ready-made sounds.', 'Con imágenes o vídeo, y sonidos tuyos o listos.'] },
    { scheda: 'effetti', pacc: 'free', t: ['Effetti a schermo', 'On-screen effects', 'Efectos en pantalla'], d: ['Un follow, dei bit, un raid, un obiettivo raggiunto, un premio a punti canale o un comando lancia un suono, un’immagine o un video, anche a tutto schermo. Otto effetti pronti disegnati da noi, dai coriandoli alla neve, anche a livelli per gli eventi, e dai video togli uno sfondo a tinta unita come con un green screen.', 'A follow, some bits, a raid, a goal reached, a channel-point reward or a command fires a sound, an image or a video, full screen too. Eight ready-made effects drawn by us, from confetti to snow, by levels for events too, and you can strip a solid-color background from videos, like a green screen.', 'Un follow, unos bits, un raid, un objetivo alcanzado, una recompensa de puntos de canal o un comando lanza un sonido, una imagen o un vídeo, también a pantalla completa. Ocho efectos listos dibujados por nosotros, del confeti a la nieve, también por niveles para los eventos, y a los vídeos les quitas un fondo de color liso, como con un croma.'] },
    { scheda: 'penitenze', pacc: 'free', t: ['Penitenze a tempo', 'Timed forfeits', 'Penitencias cronometradas'], d: ['La chat ti vieta una parola, oppure ti obbliga a dire solo quella. Se sbagli, penitenza.', 'Chat bans a word for you, or forces you to say only that one. Slip up and you owe a forfeit.', 'El chat te prohíbe una palabra, o te obliga a decir solo esa. Si fallas, penitencia.'] },
  ] },
  { ico: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m22 8-6 4 6 4V8Z"/>', area: ['La tua diretta', 'Your stream', 'Tu directo'], voci: [
    { scheda: 'regia', pacc: 'free', t: ['Quando parte la pubblicit\u00e0, la chat non resta sola', 'When ads roll, chat is not left alone', 'Cuando entra la publicidad, el chat no se queda solo'], d: ['Tre righe evidenziate: fra poco parte, adesso e per quanto, sono tornato. Le scrivi tu, e ognuna si spegne per conto suo. Per la fine Twitch non manda niente, quindi conto i secondi che mi ha detto: se mi riavvio nel mezzo sto zitta invece di salutarti in ritardo.', 'Three highlighted lines: it starts soon, it is on now and for how long, I am back. You write them, and each one switches off on its own. Twitch sends nothing for the end, so I count the seconds it told me: if I restart in the middle I keep quiet instead of greeting you late.', 'Tres l\u00edneas destacadas: empieza pronto, est\u00e1 en marcha y cu\u00e1nto dura, ya he vuelto. Las escribes t\u00fa, y cada una se apaga por su cuenta. Para el final Twitch no manda nada, as\u00ed que cuento los segundos que me dijo: si me reinicio en medio me callo en vez de saludarte tarde.'] },
    { scheda: 'regia', pacc: 'free', t: ['Regia della diretta', 'Stream control room', 'Realización del directo'], d: ['Titolo, categoria, tag, marker, pubblicità e raid dal pannello.', 'Title, category, tags, markers, ads and raids from the panel.', 'Título, categoría, etiquetas, marcadores, anuncios y raids desde el panel.'] },
    { scheda: 'moduli', pacc: 'free', t: ['Le morti si contano da sole', 'Deaths count themselves', 'Las muertes se cuentan solas'], d: ['La schermata di morte di un gioco è sempre la stessa immagine: la trovi già pronta nella libreria che gli streamer riempiono insieme, o la insegni tu una volta, e il contatore in overlay sale da solo. L’immagine dello schermo resta sul tuo computer. Counter-Strike e Dota il numero lo dicono da sé, con un file nella cartella del gioco.', 'A game’s death screen is always the same image: you find it ready in the library streamers fill together, or you teach it once, and the overlay counter goes up by itself. The screenshot stays on your computer. Counter-Strike and Dota report the number themselves, with a file in the game folder.', 'La pantalla de muerte de un juego es siempre la misma imagen: la encuentras lista en la biblioteca que los streamers llenan juntos, o la enseñas tú una vez, y el contador del overlay sube solo. La captura se queda en tu ordenador. Counter-Strike y Dota dicen el número ellos mismos, con un archivo en la carpeta del juego.'] },
    { scheda: 'stato', pacc: 'free', t: ['Come va, adesso', 'How it’s going, right now', 'Cómo va, ahora'], d: ['Apri il pannello e vedi se sei in onda, da quanto, chi ti guarda e cosa succede in chat. Fuori onda, quando è la prossima e com’è andata l’ultima.', 'Open the panel and see whether you’re live, for how long, who’s watching and what’s happening in chat. Offline, when the next stream is and how the last one went.', 'Abre el panel y ves si estás en directo, desde cuándo, quién te ve y qué pasa en el chat. Fuera de directo, cuándo es el próximo y cómo fue el último.'] },
    { scheda: 'dirette', pacc: 'free', t: ['Il rapporto di ogni diretta', 'A report for every stream', 'El informe de cada directo'], d: ['Appena chiudi: durata, picco di spettatori, chat e chi ha scritto di più, nuovi follower e sub, raid, Bit, presenti, clip e donazioni. Resta nel pannello e, se vuoi, ti arriva su Telegram o via mail.', 'As soon as you end: duration, viewer peak, chat and top chatters, new followers and subs, raids, Bits, attendees, clips and donations. It stays in the panel and, if you want, reaches you on Telegram or by email.', 'En cuanto cierras: duración, pico de espectadores, chat y quién más ha escrito, nuevos seguidores y subs, raids, Bits, presentes, clips y donaciones. Se queda en el panel y, si quieres, te llega en Telegram o por correo.'] },
    { scheda: 'statistiche', pacc: 'free', t: ['I numeri del canale, in un posto solo', 'Your channel numbers, in one place', 'Los números del canal, en un solo sitio'], d: ['Dirette, ore in onda, picco di spettatori, chat, follower e donazioni, per sette giorni, trenta o da sempre. Con le classifiche di chi c’è sempre, di chi scrive e di chi guarda.', 'Streams, hours on air, viewer peak, chat, followers and donations, over seven days, thirty or all time. With the leaderboards of who is always there, who writes and who watches.', 'Directos, horas en antena, pico de espectadores, chat, seguidores y donaciones, en siete días, treinta o desde siempre. Con las clasificaciones de quién está siempre, quién escribe y quién mira.'] },
    { scheda: 'pagina', pacc: 'free', t: ['La tua diretta in prima pagina', 'Your stream on the front page', 'Tu directo en portada'], d: ['Quando sei in onda il tuo canale pu\u00f2 comparire fra le dirette sulla pagina iniziale di SocialBot, con il titolo e cosa stai giocando. Lo accendi tu e lo spegni quando vuoi: se non lo accendi, non compari.', 'When you are live your channel can show up among the streams on the SocialBot home page, with the title and what you are playing. You turn it on and off whenever you want: if you do not turn it on, you do not appear.', 'Cuando est\u00e1s en directo tu canal puede aparecer entre los directos de la p\u00e1gina de inicio de SocialBot, con el t\u00edtulo y a qu\u00e9 juegas. Lo enciendes y lo apagas cuando quieras: si no lo enciendes, no apareces.'] },
    { scheda: 'personalizza', pacc: 'free', t: ['Il pannello vestito come vuoi tu', 'The panel dressed the way you like', 'El panel vestido como tú quieras'], d: ['Tema, lingua, colori, caratteri e menù in una pagina sola: quindici vesti pronte o i tuoi colori, che restano sempre leggibili. Ognuno ha i suoi, anche i tuoi moderatori.', 'Theme, language, colours, typefaces and menu on a single page: fifteen ready-made looks or your own colours, always kept readable. Everyone has their own, your moderators too.', 'Tema, idioma, colores, tipografías y menú en una sola página: quince aspectos ya hechos o tus colores, siempre legibles. Cada uno tiene los suyos, también tus moderadores.'] },
    { scheda: 'account', pacc: 'free', t: ['Le nostre mail si riconoscono', 'Our mails can be told apart', 'Nuestros correos se reconocen'], d: ['In fondo a ogni mail che ti mandiamo c’è un codice che cambia ogni lunedì e lo trovi solo dentro al tuo pannello. Se non combacia, quella mail non l’abbiamo scritta noi.', 'At the bottom of every mail we send you there is a code that changes every Monday and lives only inside your panel. If it does not match, we did not write that mail.', 'Al final de cada correo que te enviamos hay un código que cambia cada lunes y solo está dentro de tu panel. Si no coincide, ese correo no lo hemos escrito nosotros.'] },

    { scheda: 'consolify', pacc: 'free', t: ['CONSOLify: i tasti del tuo canale', 'CONSOLify: your channel’s keys', 'CONSOLify: las teclas de tu canal'], d: ['Una plancia di tasti sul telefono, sul tablet o su una tastiera fisica. Ogni tasto fa una fila di cose: manda un suono o un video, dice una frase, cambia scena.', 'A board of keys on your phone, tablet or a physical key pad. Each key runs a row of steps: play a sound or a video, say a line, change scene.', 'Un panel de teclas en el móvil, la tablet o un teclado físico. Cada tecla hace una fila de cosas: lanza un sonido o un vídeo, dice una frase, cambia de escena.'] },
    { scheda: 'consolify', pacc: 'free', t: ['Collegato al programma della diretta', 'Wired to your broadcast program', 'Conectado al programa del directo'], d: ['Cambi scena, lanci una transizione o muti una fonte da un tasto. La password resta nel tuo browser: non passa da noi.', 'Change scene, fire a transition or mute a source from a key. The password stays in your browser: it never passes through us.', 'Cambias de escena, lanzas una transición o silencias una fuente desde una tecla. La contraseña se queda en tu navegador: no pasa por nosotros.'] },
    { scheda: 'clip', pacc: 'clip', t: ['Clip automatiche', 'Automatic clips', 'Clips automáticos'], d: ['Quando la chat si accende il bot clippa da solo.', 'When chat lights up the bot clips on its own.', 'Cuando el chat se enciende el bot clipea solo.'] },
    { scheda: 'ascolto', pacc: 'voce', t: ['Comandi a voce', 'Voice commands', 'Comandos por voz'], d: ['Cambi titolo e gioco, fai una clip o dai il VIP parlando. Il gioco lo riconosce come lo dici, anche «gta 5» o «diablo quattro». L’audio non lascia il tuo PC.', 'Change the title and game, make a clip or grant VIP by speaking. It recognizes the game the way you say it, even «gta 5» or «diablo four». The audio never leaves your PC.', 'Cambias el título y el juego, haces un clip o das el VIP hablando. Reconoce el juego como lo dices, también «gta 5» o «diablo cuatro». El audio no sale de tu PC.'] },
  ] },
  { ico: '<line x1="6" x2="10" y1="11" y2="11"/><line x1="8" x2="8" y1="9" y2="13"/><line x1="15" x2="15.01" y1="12" y2="12"/><line x1="18" x2="18.01" y1="10" y2="10"/><path d="M17.3 5H6.7a4 4 0 0 0-4 3.6C2.6 9.4 2 14.5 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.4-1.4a2 2 0 0 1 1.4-.6h4.4a2 2 0 0 1 1.4.6L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.5-.6-6.6-.7-7.3A4 4 0 0 0 17.3 5z"/>', area: ['Far divertire la chat', 'Entertaining your chat', 'Divertir al chat'], voci: [
    { scheda: 'giochi', pacc: 'free', t: ['Minigiochi e monete', 'Minigames and coins', 'Minijuegos y monedas'], d: ['Slot, roulette, pesca, trivia, blackjack, il wordle della chat, duelli con la posta e il boss da battere tutti insieme: si gioca con la moneta del canale, con le regole e le attese che decidi tu.', 'Slots, roulette, fishing, trivia, blackjack, chat wordle, duels with a stake and a boss to beat together: people play with your channel coin, by the rules and cooldowns you set.', 'Tragaperras, ruleta, pesca, trivia, blackjack, el wordle del chat, duelos con apuesta y el jefe que se vence entre todos: se juega con la moneda del canal, con las reglas y las esperas que decides tú.'] },
    { scheda: 'monete', pacc: 'free', t: ['Classifiche e VIP automatico', 'Leaderboards and automatic VIP', 'Clasificaciones y VIP automático'], d: ['Due gare che vanno avanti insieme: chi ha più monete e chi mette più Bit. Per ogni posizione decidi il nome (re, principe, cavaliere) e quante DIRETTE dura il VIP: se salti una settimana, il premio aspetta te.', 'Two races running side by side: who has the most coins and who puts in the most Bits. For each place you pick the name (king, prince, knight) and how many STREAMS the VIP lasts: skip a week and the prize waits for you.', 'Dos carreras que van a la vez: quien tiene más monedas y quien pone más Bits. Para cada puesto eliges el nombre (rey, príncipe, caballero) y cuántos DIRECTOS dura el VIP: si te saltas una semana, el premio te espera.'] },
    { scheda: 'sondaggi', pacc: 'free', t: ['Sondaggi e predizioni', 'Polls and predictions', 'Encuestas y predicciones'], d: ['Lanci sondaggi e predizioni Twitch dal pannello, senza aprire Twitch.', 'Launch Twitch polls and predictions from the panel, without opening Twitch.', 'Lanzas encuestas y predicciones de Twitch desde el panel, sin abrir Twitch.'] },
    { scheda: 'giveaway', pacc: 'free', t: ['Giveaway', 'Giveaways', 'Sorteos'], d: ['Estrazioni a premi: entrano con !join, con probabilità regolabili (più chance a sub/VIP), biglietti bonus e più vincitori in un colpo.', 'Prize draws: they join with !join, with adjustable odds (better chances for subs/VIPs), bonus tickets and multiple winners at once.', 'Sorteos: entran con !join, con probabilidades ajustables (más chances para subs/VIPs), boletos extra y varios ganadores a la vez.'] },
    { scheda: 'partite', pacc: 'free', t: ['Partite con la chat', 'Matches with your chat', 'Partidas con el chat'], d: ['Giochi con la chat: chi vuole entra in fila con !gioco, tu scegli chi gioca ogni manche (in fila, a caso o a mano), dici com\'è andata e le monete arrivano da sole, con la classifica della serata.', 'Play with your chat: whoever wants joins the queue with !gioco, you pick who plays each round (in order, at random or by hand), say how it went and the coins arrive by themselves, with the night\'s leaderboard.', 'Juega con tu chat: quien quiere entra en la fila con !gioco, tú eliges quién juega cada ronda (en orden, al azar o a mano), dices cómo fue y las monedas llegan solas, con la clasificación de la noche.'] },
    { scheda: 'negozio', pacc: 'free', t: ['Il negozio del canale', 'The channel shop', 'La tienda del canal'], d: ['Chi guarda spende le monete che si è guadagnato stando in chat: un effetto a schermo, il VIP per una diretta, un ruolo su Discord, una canzone, un oggetto da tenere. Tu scegli prezzi, scorte e chi può comprare.', 'Viewers spend the coins they earned by being in chat: an on-screen effect, VIP for a stream, a Discord role, a song, an item to keep. You choose prices, stock and who can buy.', 'Quien mira gasta las monedas que ganó estando en el chat: un efecto en pantalla, el VIP para un directo, un rol en Discord, una canción, un objeto para guardar. Tú eliges precios, existencias y quién puede comprar.'] },
    { scheda: 'musica', pacc: 'free', t: ['Richieste musicali', 'Music requests', 'Peticiones musicales'], d: ['Canzoni in coda su Spotify con !sr: libero o a bit, monete o punti canale.', 'Songs queued on Spotify with !sr: free or via bits, coins or channel points.', 'Canciones en cola en Spotify con !sr: libre o con bits, monedas o puntos de canal.'] },
  ] },
  { ico: '<path d="M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"/><path d="M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14"/>', area: ['Farti trovare', 'Getting you found', 'Que te encuentren'], voci: [
    { scheda: 'notifiche', pacc: 'notifiche', t: ['Avviso quando vai in diretta', 'Alert when you go live', 'Aviso cuando estás en directo'], d: ['Avvisa il tuo gruppo Telegram e il tuo server Discord.', 'Alerts your Telegram group and your Discord server.', 'Avisa a tu grupo de Telegram y a tu servidor de Discord.'] },
    { scheda: 'dcavvisi', pacc: 'notifiche', t: ['Un canale per ogni avviso, sul tuo Discord', 'A channel per alert, on your Discord', 'Un canal por aviso, en tu Discord'], d: ['Le tue dirette in un canale, quelle degli amici in un altro, i post nuovi dove vuoi. Per ognuno scegli di chi, scrivi il testo con parole tue e decidi chi chiamare: sveglia quel ruolo e basta, mai tutto il server per sbaglio. E quando la diretta finisce, l\'avviso si toglie da solo.', 'Your streams in one channel, your friends\' in another, new posts wherever you like. For each one you choose whose, write the text in your own words and decide who gets pinged: that role and no one else, never the whole server by mistake. And when the stream ends, the alert removes itself.', 'Tus directos en un canal, los de tus amigos en otro, los posts nuevos donde quieras. Para cada uno eliges de quién, escribes el texto con tus palabras y decides a quién llamar: ese rol y nadie más, nunca todo el servidor por error. Y cuando el directo termina, el aviso se quita solo.'] },
    { scheda: 'notifiche', pacc: 'notifiche', t: ['Avviso dei nuovi post', 'New-post alerts', 'Aviso de nuevos posts'], d: ['Quando pubblichi su TikTok, YouTube o Instagram lo dice alla community. Instagram si collega con un tasto.', 'When you post on TikTok, YouTube or Instagram it tells your community. Instagram connects with one button.', 'Cuando publicas en TikTok, YouTube o Instagram se lo dice a tu comunidad. Instagram se conecta con un botón.'] },
    { scheda: 'telegram', pacc: 'notifiche', t: ['Compleanni in chat', 'Birthdays in chat', 'Cumplea\u00f1os en el chat'], d: ['Chi ti guarda si segna il compleanno da solo con un comando, e il giorno giusto il bot gli fa gli auguri al suo primo messaggio, con un effetto in sovraimpressione se lo vuoi. In chat la mezzanotte non serve a niente: gli auguri si fanno a chi c\'\u00e8.', 'Your viewers set their own birthday with a command, and on the day the bot wishes them at their first message, with an on-screen effect if you want one. Midnight is useless in chat: wishes go to whoever is there.', 'Quien te ve apunta su cumplea\u00f1os con un comando, y el d\u00eda justo el bot le felicita en su primer mensaje, con un efecto en pantalla si lo quieres. En el chat la medianoche no sirve: se felicita a quien est\u00e1.'] },
    { scheda: 'telegram', pacc: 'notifiche', t: ['Il portiere del gruppo', 'The group\'s doorman', 'El portero del grupo'], d: ['Un gruppo aperto si riempie di account che entrano, spammano e spariscono. Chi entra non può scrivere finché non preme un tasto: un bot non lo preme, perché non sa che c\'è. Chi passa riprende i permessi del gruppo, quelli di tutti gli altri; chi non risponde in tempo esce e può rientrare.', 'An open group fills up with accounts that join, spam and vanish. Whoever joins cannot write until they press a button: a bot does not press it, because it does not know it is there. Whoever passes gets the group\'s own permissions back, the same as everyone else; whoever does not answer in time leaves, and can come back.', 'Un grupo abierto se llena de cuentas que entran, spamean y desaparecen. Quien entra no puede escribir hasta que pulse un botón: un bot no lo pulsa, porque no sabe que está. Quien pasa recupera los permisos del grupo, los de todos los demás; quien no responde a tiempo sale y puede volver.'] },
    { scheda: 'ruoli', pacc: 'free', t: ['I ruoli del tuo Discord, dati da quello che fanno in chat', 'Your Discord roles, given by what they do in chat', 'Los roles de tu Discord, dados por lo que hacen en el chat'], d: ['Discord i sub di Twitch se li sincronizza da solo. Tutto il resto no: chi ti segue, chi è VIP, chi è moderatore, quante ore ti ha guardato, quante monete ha, da quante dirette di fila c’è. Lo colleghi con un tasto: scegli il server dall’elenco di Discord e sei a posto. Poi scrivi la regola, cioè una condizione e il ruolo che le tocca, e il bot ci pensa. Tocca solo chi si è collegato e solo i ruoli che nomini tu: quelli che dai a mano non li guarda nemmeno. E se Twitch per un momento non risponde, non conclude che «allora non è abbonato»: quella condizione, per quel giro, non vale. Chi ti guarda entra da un indirizzo tuo: lo apre, dice a Discord che è lui, e si ritrova dentro il server senza andare a cercare un invito. E quello che il bot risponde in chat lo scrivi tu, parola per parola.', 'Discord syncs your Twitch subs by itself. Everything else it does not: who follows you, who is a VIP, who is a moderator, how many hours they watched, how many coins they have, how long their streak is. You connect it with one button: pick the server from Discord’s own list and you are set. Then write the rule, a condition and the role it earns, and the bot handles it. It only touches people who linked up and only the roles you name: the ones you give by hand it does not even look at. And if Twitch goes quiet for a moment, it does not conclude «then they are not subscribed»: that condition, for that round, does not count. Your viewers come in through an address of yours: they open it, tell Discord it is them, and end up inside the server without hunting for an invite. And what the bot says back in chat, you write yourself, word for word.', 'Discord sincroniza los subs de Twitch solo. Todo lo demás no: quién te sigue, quién es VIP, quién es moderador, cuántas horas te ha visto, cuántas monedas tiene, cuántos directos seguidos lleva. Lo conectas con un botón: eliges el servidor de la lista de Discord y ya está. Luego escribe la regla, una condición y el rol que le toca, y el bot se encarga. Solo toca a quien se ha vinculado y solo los roles que nombras tú: los que das a mano ni los mira. Y si Twitch calla un momento, no concluye «entonces no está suscrito»: esa condición, en esa vuelta, no cuenta. Quien te ve entra por una dirección tuya: la abre, le dice a Discord que es él, y se encuentra dentro del servidor sin buscar una invitación. Y lo que el bot responde en el chat lo escribes tú, palabra por palabra.'] },
    { scheda: 'dcserver', pacc: 'free', t: ['Il tuo server Discord lo costruisci da qui', 'You build your Discord server from here', 'Construyes tu servidor de Discord desde aquí'], d: ['Categorie, canali, di cosa si parla in ognuno e chi può fare cosa: lo descrivi una volta e lo mette su lui. Parti da una delle quattro tracce: un server nuovo, uno intorno alle dirette, uno per giocare insieme, uno per quando siete in tanti. Oppure gli fai leggere il server che hai già e lo cambi da lì. Prima di toccare niente ti fa vedere l’elenco esatto di quello che farebbe, e di suo va solo in avanti: quello che c’è e la traccia non prevede te lo dice, con da quanto tempo è fermo, e lo lascia dov’è. Se invece vuoi che il server diventi esattamente la traccia, c’è una modalità apposta che accendi tu: dura dieci minuti e si spegne da sola, la pagina cambia colore così sai sempre dove sei, e quando stai per perdere qualcosa in cui si parlava ancora ti chiede di scrivere il nome del server. Di quello che è sparito restano i nomi, scritti da qualche parte. Ci sono anche i ruoli: chi è chi, di che colore, chi può cacciare o mettere in pausa. E vanno a chi spettano: «Streamer» a te, gli altri a chi modera, ai VIP e agli abbonati. Applicarlo due volte non crea doppioni, e un canale trascinato fuori dalla sua categoria non viene rifatto: viene rimesso a posto, con dentro tutto quello che vi eravate detti.', 'Categories, channels, what each one is about and who can do what: you describe it once and it sets it up. Start from one of four tracks: a brand new server, one around your streams, one for playing together, one for when there are a lot of you. Or have it read the server you already have and change it from there. Before touching anything it shows you the exact list of what it would do, and on its own it only goes forward: whatever you have that the track does not cover, it tells you, with how long it has been quiet, and leaves it where it is. If instead you want the server to become exactly the track, there is a mode for that and you turn it on yourself: it lasts ten minutes and goes out by itself, the page changes color so you always know where you are, and when you are about to lose something people were still talking in, it asks you to type the name of the server. Of what is gone, the names stay written down somewhere. Roles are in there too: who is who, in what color, who can kick or time someone out. And they go to whoever they belong to: «Streamer» to you, the others to your mods, VIPs and subscribers. Applying it twice creates no duplicates, and a channel dragged out of its category is not rebuilt: it is put back, with everything you said in it.', 'Categorías, canales, de qué se habla en cada uno y quién puede hacer qué: lo describes una vez y él lo monta. Empieza desde una de las cuatro plantillas: un servidor nuevo, uno alrededor de los directos, uno para jugar juntos, uno para cuando sois muchos. O hazle leer el servidor que ya tienes y cámbialo desde ahí. Antes de tocar nada te enseña la lista exacta de lo que haría, y de suyo solo va hacia adelante: lo que tienes y la plantilla no contempla te lo dice, con cuánto tiempo lleva parado, y lo deja donde está. Si en cambio quieres que el servidor sea exactamente la plantilla, hay un modo para eso y lo enciendes tú: dura diez minutos y se apaga solo, la página cambia de color para que sepas siempre dónde estás, y cuando estás a punto de perder algo en lo que todavía se hablaba te pide escribir el nombre del servidor. De lo que ha desaparecido quedan los nombres, escritos en algún sitio. También están los roles: quién es quién, de qué color, quién puede expulsar o silenciar. Y van a quien les toca: «Streamer» a ti, los demás a tus moderadores, VIP y suscriptores. Aplicarlo dos veces no crea duplicados, y un canal arrastrado fuera de su categoría no se rehace: se devuelve a su sitio, con todo lo que os habíais dicho dentro.'] },
    { scheda: 'dcserver', pacc: 'free', t: ['I ruoli come li vedi su Discord', 'Roles the way you see them on Discord', 'Los roles como los ves en Discord'], d: ['Ogni ruolo ha il suo segno accanto al nome, un\u2019emoji o la tua immagine, e la tinta che vuoi: un colore, una sfumatura, o l\u2019olografico. Quello che il tuo server non pu\u00f2 ancora fare te lo dico prima, invece di fartelo scoprire da un rifiuto. L\u2019immagine che scegli non la tengo: te la rimpicciolisco, la mando a Discord e la scordo.', 'Every role gets its sign next to the name, an emoji or your own image, and the color you want: flat, a gradient, or holographic. Whatever your server cannot do yet I tell you up front, instead of letting you find out from a refusal. The image you pick I do not keep: I shrink it, send it to Discord and forget it.', 'Cada rol tiene su se\u00f1al junto al nombre, un emoji o tu imagen, y el color que quieras: liso, un degradado, o el hologr\u00e1fico. Lo que tu servidor todav\u00eda no puede hacer te lo digo antes, en vez de que lo descubras por un rechazo. La imagen que eliges no la guardo: la reduzco, la mando a Discord y la olvido.'] },
    { scheda: 'dcavvisi', pacc: 'notifiche', t: ['La tua settimana sul calendario di Discord', 'Your week on the Discord calendar', 'Tu semana en el calendario de Discord'], d: ['La programmazione che hai già scritto diventa appuntamenti sul server: chi ti segue vede quando torni e si mette il promemoria da solo. Cambi il palinsesto o arriva l\'ora legale, e si rimettono a posto senza che tu tocchi niente. Quelli che scrivi a mano tu restano tuoi: non li tocco.', 'The schedule you have already written turns into events on your server: your followers see when you are back and set their own reminder. Change the schedule or move the clocks, and they fix themselves without you touching anything. The ones you write by hand stay yours: I leave them alone.', 'La programación que ya has escrito se convierte en citas en el servidor: quien te sigue ve cuando vuelves y se pone el recordatorio solo. Cambias el horario o llega el cambio de hora, y se arreglan sin que toques nada. Los que escribes a mano siguen siendo tuyos: no los toco.'] },
    { scheda: 'dcentra', pacc: 'free', t: ['La porta del tuo server Discord', 'The door to your Discord server', 'La puerta de tu servidor de Discord'], d: ['Chi arriva su un server nuovo trova quaranta canali e non sa dove andare, oppure trova una porta. Qui la scrivi: quanto deve aspettare prima di poter scrivere, la riga che legge aprendolo, i cinque canali che gli metti davanti, e le domande a cui risponde: ogni risposta gli apre i canali che gli interessano e gli dà il ruolo che gli spetta. I canali si scelgono per nome, anche quelli che ancora non esistono: se la traccia sta per crearli, la porta li trova già pronti quando serve. E se Discord non l’accetterebbe, perché il server non è di tipo Community o perché i canali non bastano, te lo dice prima, non dopo. Chi aveva già risposto non ricomincia da capo: si rifanno solo le domande che hai cambiato.', 'Whoever lands on a new server finds forty channels and no idea where to go, or finds a door. Here you write it: how long before they can write, the line they read as they open it, the five channels you put in front of them, and the questions they answer: each answer opens the channels they care about and hands them the role that fits. Channels are picked by name, even ones that do not exist yet: if the track is about to create them, the door finds them ready when it needs them. And if Discord would not take it, because the server is not a Community server or there are not enough channels, you are told before, not after. People who already answered do not start over: only the questions you changed get asked again.', 'Quien llega a un servidor nuevo encuentra cuarenta canales y ninguna idea de adónde ir, o encuentra una puerta. Aquí la escribes: cuánto debe esperar antes de poder escribir, la línea que lee al abrirlo, los cinco canales que le pones delante, y las preguntas que responde: cada respuesta le abre los canales que le interesan y le da el rol que le toca. Los canales se eligen por nombre, incluso los que aún no existen: si la plantilla va a crearlos, la puerta los encuentra listos cuando hacen falta. Y si Discord no lo aceptaría, porque el servidor no es de tipo Comunidad o porque los canales no bastan, te lo dice antes, no después. Quien ya había respondido no empieza de cero: solo se rehacen las preguntas que has cambiado.'] },
    { scheda: 'dcfiltro', pacc: 'free', t: ['Cosa sul tuo Discord non si scrive', 'What does not get written on your Discord', 'Lo que no se escribe en tu Discord'], d: ['Le tue parole da fermare, le liste che Discord tiene aggiornate da sé in tutte le lingue, lo spam e chi entra e sveglia mezzo server con una menzione. Lo ferma Discord prima che il messaggio esista: un bot che legge lo vedrebbe dopo, e cancellarlo è un’altra cosa. Per ogni regola decidi cosa succede quando scatta: ferma e basta, avvisa in un canale tuo, o mette in pausa; e chi non tocca, perché i tuoi moderatori passano sempre. I canali e i ruoli si scelgono per nome, anche quelli che devono ancora nascere.', 'Your own words to stop, the lists Discord keeps updated by itself in every language, spam, and whoever joins and wakes half the server with one mention. Discord stops it before the message exists: a bot that reads would see it afterwards, and deleting it is another thing. For each rule you decide what happens when it fires: just stop it, warn in a channel of yours, or time them out; and who it leaves alone, because your moderators always get through. Channels and roles are picked by name, even ones that do not exist yet.', 'Tus palabras que parar, las listas que Discord mantiene solo en todos los idiomas, el spam y quien entra y despierta a medio servidor con una mención. Lo para Discord antes de que el mensaje exista: un bot que lee lo vería después, y borrarlo es otra cosa. Para cada regla decides qué pasa cuando salta: parar y ya, avisar en un canal tuyo, o silenciar; y a quién no toca, porque tus moderadores siempre pasan. Los canales y roles se eligen por nombre, incluso los que aún no existen.'] },
    { scheda: 'telegram', pacc: 'notifiche', t: ['Bot su Telegram', 'Telegram bot', 'Bot en Telegram'], d: ['Gestisci SocialBot dal telefono, fai gli auguri di compleanno al gruppo e ricevi in privato il rapporto della serata.', 'Manage SocialBot from your phone, send birthday wishes to the group and get the night’s report in private.', 'Gestiona SocialBot desde el móvil, felicita los cumpleaños al grupo y recibe en privado el informe de la noche.'] },
    { scheda: 'settimana', pacc: 'free', t: ['La tua settimana, scritta una volta', 'Your week, written once', 'Tu semana, escrita una vez'], d: ['Scrivi quando vai in onda e cosa fai: finisce sulla grafica, sul calendario del tuo server Discord e nel Programma del tuo canale Twitch, e si rimette in pari da sola. Con un tasto la mandi anche su Telegram, nei canali di Discord e nella storia di Instagram.', 'Write when you go live and what you do: it lands on the graphic, on your Discord server calendar and in your Twitch channel Schedule, and it keeps itself up to date. One button also sends it to Telegram, to your Discord channels and to your Instagram story.', 'Escribe cuándo sales en directo y qué haces: acaba en la gráfica, en el calendario de tu servidor de Discord y en el Programa de tu canal de Twitch, y se pone al día sola. Con un botón la mandas también a Telegram, a los canales de Discord y a la historia de Instagram.'] },
    { scheda: 'grafiche', pacc: 'free', t: ['Grafiche pronte da pubblicare', 'Ready-to-post graphics', 'Gráficas listas para publicar'], d: ['La programmazione della settimana e l’annuncio della diretta: scegli un tema, cambi quello che vuoi e scarichi il PNG. Con Instagram collegato le storie escono da sole: «Stasera alle…» prima della diretta, «Live ora» quando parti.', 'Your weekly schedule and the going-live announcement: pick a theme, change what you want and download the PNG. With Instagram connected the stories go out by themselves: «Tonight at…» before the stream, «Live now» when you start.', 'La programación de la semana y el anuncio del directo: eliges un tema, cambias lo que quieras y descargas el PNG. Con Instagram conectado las historias salen solas: «Esta noche a las…» antes del directo, «En directo» cuando empiezas.'] },
    { scheda: 'pagina', pacc: 'free', t: ['La tua pagina link', 'Your link page', 'Tu página de enlaces'], d: ['Una pagina con tutti i tuoi social su socialbot.live/u/iltuonome. Quando la incolli in una chat, l\'anteprima è una card coi tuoi colori, che puoi rifare come vuoi.', 'A page with all your socials at socialbot.live/u/yourname. When you paste it in a chat, the preview is a card in your colors, which you can redo as you like.', 'Una página con todas tus redes en socialbot.live/u/tunombre. Cuando la pegas en un chat, la vista previa es una tarjeta con tus colores, que puedes rehacer como quieras.'] },
    { scheda: 'donazioni', pacc: 'free', t: ['Donazioni sul tuo conto', 'Donations on your own account', 'Donaciones en tu propia cuenta'], d: ['Colleghi Stripe, Satispay o la tua pagina Ko-fi, tuoi e gestiti da te, e chi ti segue dona dalla tua pagina link o da una pagina tutta per le donazioni, con le offerte che accendono i tuoi effetti: i soldi arrivano a te, l\'avviso parte in overlay e in chat, e un obiettivo sale anche sulla pagina. Da una cifra in su chi dona può allegare un\'immagine o una GIF che va in onda come un effetto: la vedi prima tu e la mandi con un tasto, o la lasci partire da sola. Se preferisci PayPal o un altro servizio, il tasto porta lì.', 'Connect Stripe, Satispay or your Ko-fi page, yours and run by you, and people donate from your link page or from a page just for donations, with offers that fire your effects: the money goes to you, the alert fires in the overlay and in chat, and a goal grows on the page too. From an amount upwards, donors can attach an image or a GIF that goes on air as an effect: you see it first and send it with a button, or let it start on its own. If you prefer PayPal or another service, the button goes there.', 'Conectas Stripe, Satispay o tu página de Ko-fi, tuyos y gestionados por ti, y quien te sigue dona desde tu página de enlaces o desde una página solo para donaciones, con ofertas que encienden tus efectos: el dinero te llega a ti, el aviso sale en el overlay y en el chat, y un objetivo sube también en la página. A partir de un importe, quien dona puede adjuntar una imagen o un GIF que sale en directo como un efecto: la ves antes tú y la envías con un botón, o dejas que salga sola. Si prefieres PayPal u otro servicio, el botón lleva allí.'] },
  ] },
  { ico: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>', area: ['Strumenti', 'Tools', 'Herramientas'], voci: [
    { scheda: 'qr', pacc: 'free', t: ['QR su misura, che si legge davvero', 'Custom QR codes that really scan', 'QR a medida que se leen de verdad'], d: ['Forme, colori e il tuo logo al centro. Lo rileggiamo prima che tu lo scarichi, e va anche nelle tue Grafiche social.', 'Shapes, colors and your logo in the middle. We read it back before you download it, and it goes into your social graphics too.', 'Formas, colores y tu logo en el centro. Lo releemos antes de que lo descargues, y va también en tus gráficas sociales.'] },
    { scheda: 'misure', pacc: 'free', t: ['Emote e badge alle misure di Twitch', 'Emotes and badges at Twitch sizes', 'Emotes y badges a los tamaños de Twitch'], d: ['Da un’immagine sola le tre misure, rimpicciolite senza sporcare i bordi, con l’anteprima nella chat chiara e scura.', 'One image, all three sizes, shrunk without muddy edges, with a preview in the light and dark chat.', 'De una sola imagen los tres tamaños, reducidos sin ensuciar los bordes, con la vista previa en el chat claro y oscuro.'] },
    { scheda: 'kit', pacc: 'free', t: ['Media kit coi numeri veri', 'Media kit with real numbers', 'Media kit con números reales'], d: ['Come un curriculum per i marchi: lavori, offerte, contatti e i numeri delle tue dirette, che non si cambiano a mano. In PDF coi link che si aprono.', 'Like a résumé for brands: past work, offers, contacts and the numbers of your streams, which cannot be edited. As a PDF with links that open.', 'Como un currículum para las marcas: trabajos, ofertas, contactos y los números de tus directos, que no se cambian a mano. En PDF con enlaces que se abren.'] },
    { scheda: 'pannelli', pacc: 'free', t: ['Pannelli del canale', 'Channel panels', 'Paneles del canal'], d: ['I pannelli di Twitch in uno stile solo, con link e descrizioni già scritti da quello che hai, e una pagina dietro ognuno per quello che non ci sta.', 'Your Twitch panels in one style, with links and descriptions already written from what you have, and a page behind each one for what does not fit.', 'Los paneles de Twitch con un solo estilo, con enlaces y descripciones ya escritos con lo que tienes, y una página detrás de cada uno para lo que no cabe.'] },
  ] },
];

function capacitaHtml(L) {
  const etichetta = (pacc) => {
    if (pacc === 'free') return null;
    const na = NOME_ADDON[pacc];
    return { testo: na ? na[0] : pacc, cls: pacc === 'base' ? 'base' : 'addon' };
  };
  const aree = CAPACITA.map((g, i) => {
    const righe = g.voci.map((v) => {
      const e = etichetta(v.pacc);
      return `<li class="cap-voce"><div class="cap-testo"><strong>${esc(L(v.t[0], v.t[1], v.t[2]))}</strong><span>${esc(L(v.d[0], v.d[1], v.d[2]))}</span></div>${e ? `<span class="cap-pacc ${e.cls}">${esc(e.testo)}</span>` : ''}</li>`;
    }).join('');
    const ico = g.ico ? `<span class="cap-ico"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${g.ico}</svg></span>` : '';
    return `<details class="cap-area"${i === 0 ? ' open' : ''}><summary>${ico}${esc(L(g.area[0], g.area[1], g.area[2]))} <span class="cap-quante">${g.voci.length}</span></summary><ul class="cap-elenco">${righe}</ul></details>`;
  }).join('');
  const nFree = CAPACITA.reduce((n, g) => n + g.voci.filter((v) => v.pacc === 'free').length, 0);
  const nTot = CAPACITA.reduce((n, g) => n + g.voci.length, 0);
  return `<div class="vt-cap">
    <p class="vt-cap-conta">
      <b>${nTot}</b> ${L('funzioni in tutto', 'features in total', 'funciones en total')}
      <span aria-hidden="true">·</span>
      <b>${nFree}</b> ${L('già tue con l’Essenziale gratis', 'already yours with the free Essenziale', 'ya tuyas con el Essenziale gratis')}
    </p>
    ${aree}
  </div>`;
}

// La diretta finta dell'anteprima e' disegnata, come il resto: un gioco di
// piattaforme e chi lo gioca, a tinte piatte e contorno nero. I colori sono
// quelli del gioco e non cambiano col tema. Al telefono il quadro si stringe a
// 4:3 (si vede da x=120 a x=840): quello che conta sta li' dentro.
const GIOCO = `<svg class="vt-gioco" viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice"><defs><pattern id="vt-punti" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="2.1"/></pattern></defs><path fill="#f7c3d6" d="M0 0h960v540H0z"/><path fill="url(#vt-punti)" opacity=".13" d="M0 0h960v250H0z"/><g stroke="#150910" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><circle cx="668" cy="196" r="78" fill="#fff3d6"/><path fill="#fffdf8" d="M196 186c-22 1-31-25-10-34 0-27 36-32 45-12 17-14 41-1 37 18 22 2 21 28 1 28zM806 128c-16 0-22-18-8-25 1-19 26-22 33-8 12-10 30 0 27 13 16 1 15 20 1 20z"/><path fill="#d9689f" d="M-9 372c70-92 128-120 196-52 62-88 150-104 222-6 66-60 128-58 188 14 74-94 160-98 226-18 60-44 104-30 146 22v220H-9z"/><path fill="#8c2f69" d="M-9 456c98-62 176-58 262-14 104-58 208-52 300-4 112-54 246-50 416 6v106H-9z"/><path fill="#5aa27c" d="M356 356l250-3 2 30-254 2zM712 288l154-2 1 28-154 2z"/><path fill="#6d3a2c" d="M366 385l230-2-22 46-46-10-38 22-52-20-48 12zM724 316l132-2-22 34-40-8-44 12z"/><path fill="#ffc83d" d="M786 206l10 22 24 3-18 16 5 24-21-12-21 12 5-24-18-16 24-3z"/><path fill="none" d="M452 330c18-54 56-86 104-88M470 338c10-30 26-52 48-66"/><g transform="rotate(9 590 262)"><path fill="none" d="M590 212v-20"/><circle cx="590" cy="186" r="7" fill="#ffc83d"/><path fill="#ff3fb0" d="M552 215q38-6 77 0 6 34 0 68-38 6-77 0-6-34 0-68z"/><path fill="#fffdf8" d="M563 229q27-4 55 0 3 17 0 34-27 4-55 0-3-17 0-34z"/><path fill="none" d="M579 240v7M602 240v7M580 254q10 8 21 0M552 250l-22-14M629 246l24-18M574 286l-14 18-14-4M606 286l10 20 16-2"/></g></g></svg>`;
const CAM = `<svg class="vt-cam" viewBox="0 0 240 180"><path fill="#3c1c4a" d="M0 0h240v180H0z"/><g stroke="#150910" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path fill="#ffc83d" d="M18 26l46-3 2 40-47 2z"/><path fill="#6ec1c9" d="M190 0l3 74 34-2V0z"/><path fill="#c0007a" d="M44 190c2-42 28-56 76-56s76 14 78 56z"/><path fill="#f3c3a0" d="M104 122h32v20q-16 12-32 0zM82 78q0-40 38-40t38 40q0 50-38 50t-38-50z"/><path fill="#3a1d16" d="M80 80q-8-54 42-54 46 0 38 52-10-22-26-26-22 16-46 8-6 8-8 20z"/><path fill="none" d="M74 84q-4-64 46-64t46 64M104 84v5M136 84v5M108 104q12 11 25-1"/><path fill="#ff3fb0" d="M66 78q14-3 17 2v28q-6 5-17 1zM174 78q-14-3-17 2v28q6 5 17 1z"/></g></svg>`;

// IL FILM, per chi arriva e non e' iscritto. E' un collegamento al video vero:
// senza script si apre lo stesso. Con lo script parte al suo posto, con l'audio,
// e solo quando lo si tocca: prima di allora si scarica la sola copertina
// (`nofollow` lo tiene fuori anche dal prefetch dei collegamenti).
export const FILE_FILM = ['film-larga.webp', 'film-alta.webp', 'storia-larga.mp4', 'storia-alta.mp4'].map((f) => 'img/versione/' + f);
function filmHtml(L) {
  return `<div class="vt-film">
    <h2 class="vt-tit">${L('Com’è nato', 'How it came to be', 'Cómo nació')}</h2>
    <a class="vt-film-qui" rel="nofollow" href="/img/versione/storia-larga.mp4" data-alta="/img/versione/storia-alta.mp4">
      <picture><source media="(max-width: 640px) and (orientation: portrait)" srcset="/img/versione/film-alta.webp" width="720" height="1280"><img src="/img/versione/film-larga.webp" alt="" width="1280" height="720" loading="lazy" decoding="async"></picture>
      <span class="vt-film-tasto"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg><b>${L('Guarda il film', 'Watch the film', 'Mira la película')}</b> <small>${L('28 secondi', '28 seconds', '28 segundos')}</small></span>
    </a>
  </div>`;
}

function heroAnteprima(L) {
  const stella = '<svg class="vt-stella" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2 15.09 8.26 22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/></svg>';
  const riga = (cls, nome, testo) => `<li><b class="${cls}">${esc(nome)}</b> ${esc(testo)}</li>`;
  return `<figure class="vt-vetro" aria-hidden="true">
    <div class="vt-schermo">
      ${GIOCO}
      <span class="vt-etichetta vt-live"><i class="vivo"></i>Live</span>
      <span class="vt-etichetta vt-spett"><i></i>&nbsp;${L('spettatori', 'watching', 'viendo')}</span>
      <div class="vt-alert">${stella}<span><b>${L('Nuovo follower!', 'New follower!', '¡Nuevo follower!')}</b> MarioRossi</span></div>
      <ul class="vt-chat">
        ${riga('n1', 'lucaplays', L('ciao a tutti!', 'hi everyone!', '¡hola a todos!'))}
        ${riga('n2', 'giada_ttv', '!social')}
        <li class="bot"><b>${esc(L('il tuo canale', 'your channel', 'tu canal'))}</b> ${esc(L('Mi trovi su socialbot.live/u/luca', 'Find me at socialbot.live/u/luca', 'Me encuentras en socialbot.live/u/luca'))}</li>
        ${riga('n3', 'marco99', 'GG!')}
        ${riga('n4', 'sara_v', L('che bella diretta', 'great stream', 'qué buen directo'))}
      </ul>
      ${CAM}
    </div>
    <figcaption class="vt-didascalia">${L('Avvisi, chat a schermo e widget vanno sopra al tuo gioco. Li sposti e li vesti come vuoi.', 'Alerts, on-screen chat and widgets sit on top of your game. Move them and style them your way.', 'Avisos, chat en pantalla y widgets van encima de tu juego. Los mueves y los vistes como quieras.')}</figcaption>
  </figure>`;
}


// LE RECENSIONI, sotto l'anteprima dell'overlay e sotto le dirette in onda,
// prima della serata col bot acceso (docs/RECENSIONI.md). Arrivano
// gia' pronte da features/recensioni.js: `null` vuol dire che quelle con testo
// sono meno di tre, e allora non c'e' niente, nemmeno il titolo. Ogni recensione
// resta nella lingua in cui e' stata scritta, col suo `lang`. Il nastro c'e' due
// volte per scorrere senza strappi; la seconda volta e' nascosta ai lettori di
// schermo, che la prima l'hanno gia' letta.
function recensioniHtml(L, l, rec) {
  if (!rec || !rec.voci.length) return '';
  const cifra = (n) => n.toLocaleString(l === 'en' ? 'en-GB' : l === 'es' ? 'es-ES' : 'it-IT', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const voto = (n, eti) => `<span class="vt-voto"${eti ? ` role="img" aria-label="${esc(eti)}"` : ' aria-hidden="true"'}>${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span>`;
  const chi = (r) => r.nome
    ? `${esc(r.nome)} · ${esc(r.piattaforma)}`
    : L(`uno streamer su ${esc(r.piattaforma)}`, `a streamer on ${esc(r.piattaforma)}`, `un streamer en ${esc(r.piattaforma)}`);
  const carta = (r, nascosta) => `<li class="vt-rec" lang="${esc(r.lingua)}"${nascosta ? ' aria-hidden="true"' : ''}>
        ${voto(r.stelle, r.stelle === 1 ? L('1 stella su 5', '1 star out of 5', '1 estrella de 5') : L(`${r.stelle} stelle su 5`, `${r.stelle} stars out of 5`, `${r.stelle} estrellas de 5`))}
        <blockquote>${esc(r.testo)}</blockquote>
        <p class="vt-rec-chi">${chi(r)}</p>
      </li>`;
  return `<section class="vt-recensioni" aria-labelledby="vt-rec-tit">
    <div class="vt-rec-testa">
      <h2 class="vt-rec-tit" id="vt-rec-tit">${L('Cosa ne dicono gli streamer', 'What streamers say', 'Lo que dicen los streamers')}</h2>
      <p class="vt-rec-media">${voto(Math.round(rec.media), '')}<b>${cifra(rec.media)}</b> ${L('su 5', 'out of 5', 'de 5')} · ${rec.quanti} ${L('streamer', rec.quanti === 1 ? 'streamer' : 'streamers', rec.quanti === 1 ? 'streamer' : 'streamers')}</p>
    </div>
    <div class="vt-rec-finestra">
      <ul class="vt-rec-nastro" data-n="${rec.voci.length}">
      ${rec.voci.map((r) => carta(r, false)).join('')}
      ${rec.voci.map((r) => carta(r, true)).join('')}
      </ul>
    </div>
  </section>`;
}

// LA FASCIA DELLE DIRETTE. Se non c'e' nessuno in onda non torna una fascia
// vuota: non torna niente. «Nessuno in diretta ora» su una home e' una casa con
// le luci spente, e si vede piu' di una casa che non c'e'. La disegna il server
// dentro al primo HTML, non il browser dopo: una fascia che compare a pagina
// gia' disegnata sposterebbe in giu' tutto il resto, ed e' esattamente lo scarto
// che questa home ha passato mesi a togliere.
function fasciaLive(L, l, dirette) {
  if (!Array.isArray(dirette) || !dirette.length) return '';
  const carte = dirette.map((d) => {
    const conta = Number(d.spettatori) > 0
      ? `${Number(d.spettatori).toLocaleString(l === 'en' ? 'en-GB' : l === 'es' ? 'es-ES' : 'it-IT')} ${L('spettatori', 'watching', 'viendo')}`
      : L('in onda', 'on air', 'en directo');
    return `<a class="vt-dirette-carta" href="${esc(d.url)}" rel="noopener">
      <span class="vt-dirette-nome">${esc(d.nome)}</span>
      ${d.categoria ? `<span class="vt-dirette-cat">${esc(d.categoria)}</span>` : ''}
      ${d.titolo ? `<span class="vt-dirette-tt">${esc(d.titolo)}</span>` : ''}
      <span class="vt-dirette-pie"><i class="vivo"></i>${esc(conta)}</span>
    </a>`;
  }).join('');
  return `<section class="vt-dirette">
    <h2 class="vt-dirette-tit">${L('In diretta adesso', 'Live right now', 'En directo ahora')}</h2>
    <p class="vt-dirette-sotto">${L('Canali che usano SocialBot e hanno scelto di comparire qui.', 'Channels using SocialBot that chose to appear here.', 'Canales que usan SocialBot y han elegido aparecer aquí.')}</p>
    <div class="vt-dirette-griglia">${carte}</div>
  </section>`;
}

// IL LISTINO LO DISEGNA IL SERVER.
//
// Lo disegnava app.js: la home apriva un buco vuoto (`#vetrina-piani`),
// chiedeva `/api/abbonamento/piani`, e a risposta arrivata ci scriveva dentro
// tre schede, i pacchetti e il configuratore. Due prezzi da pagare: un giro di
// rete in piu' su una pagina che non ha bisogno di nessuno, e un pezzo di
// pagina che compare dopo, spingendo in giu' quello che c'e' sotto mentre uno
// legge. Ma soprattutto: per disegnarlo serviva TUTTO il pannello: 434 kB di
// app.js su una pagina che e' un volantino.
//
// I prezzi il server li ha gia' in mano. Quindi il listino entra nei gusci
// insieme al resto della vetrina, e al browser resta solo il conto del
// configuratore — le caselle da spuntare e il totale che cambia.
const eur = (n) => '€' + Number(n || 0).toFixed(2).replace('.', ',');
const tre = (o, campo, L) => {
  const t = o && o[campo + '3'];
  return (Array.isArray(t) && t.length === 3) ? L(t[0], t[1], t[2]) : ((o && o[campo]) || '');
};

// Il conto che il browser rifa' a ogni spunta: prezzi, pacchetti e le frasi
// gia' scritte nella lingua del guscio, con i buchi da riempire. Cosi' in
// `vetrina-app.js` non c'e' una parola di copia — solo l'aritmetica.
function datiConto(L, piani) {
  const prezzi = {};
  for (const a of piani.addon || []) prezzi[a.id] = Number(a.prezzo || 0);
  return {
    base: Number(piani.base.prezzo || 0),
    prezzi,
    bundle: (piani.bundle || []).map((b) => ({ id: b.id, nome: b.nome, addon: b.addon, prezzo: Number(b.prezzo || 0) })),
    testi: {
      uno: L('extra', 'extra', 'extra'),
      tanti: L('extra', 'extras', 'extras'),
      conta: L('Base + {n} {parola}', 'Base + {n} {parola}', 'Base + {n} {parola}'),
      niente: L('solo il canone Base', 'Base fee only', 'solo la cuota Base'),
      risparmio: L('Col pacchetto «{nome}» paghi {prezzo} invece di {somma}: applicato.',
        'With the «{nome}» pack you pay {prezzo} instead of {somma}: applied.',
        'Con el paquete «{nome}» pagas {prezzo} en vez de {somma}: aplicado.'),
    },
  };
}

// IL RIQUADRO «SOLO DISCORD», subito dopo «Una serata, con il bot acceso».
//
// Stava sotto ai tasti di registrazione. Li' rubava l'apertura a chi arriva
// per la strada principale (registrarsi, provare la demo, vedere cosa si
// importa), che e' quasi tutti. Ora viene dopo il racconto della serata: il
// primo punto della pagina in cui chi cerca un bot solo per il suo Discord si
// chiede «e io?». E' un riquadro a se' e non un tasto in fila perche' non e'
// la stessa cosa degli altri: gli altri ti registrano come streamer, questo
// apre un prodotto piu' stretto.
function soloDiscordHtml(L) {
  return `<div class="vt-dcbox">
    <span class="vt-dcbox-eti">${L('Solo Discord', 'Discord only', 'Solo Discord')}</span>
    <div class="vt-dcbox-corpo">
      <strong>${L('Ti serve un bot per il tuo Discord, e delle dirette non ti importa?', 'Need a bot for your Discord, and streaming is not your thing?', '¿Necesitas un bot para tu Discord y los directos no te interesan?')}</strong>
      <span>${L('Entra con Discord e basta: costruisci il server, sistemi canali, ruoli e permessi da qui e tutto quello che parla di dirette non lo vedi nemmeno. Gratis.', 'Log in with Discord alone: build the server, sort out channels, roles and permissions from here, and everything about streaming you do not even see. Free.', 'Entra solo con Discord: construyes el servidor, arreglas canales, roles y permisos desde aquí, y todo lo que habla de directos ni lo ves. Gratis.')}</span>
    </div>
    <a class="vt-btn vt-btn-primo vt-dcbox-btn" href="/accedi/discord">${L('Entra con Discord', 'Log in with Discord', 'Entra con Discord')}</a>
  </div>`;
}

function configuratoreHtml(L, piani) {
  const disponibili = piani.addon || [];
  if (!disponibili.length) return '';
  const righe = disponibili.map((a) => `
    <label class="vt-extra">
      <input type="checkbox" value="${esc(a.id)}">
      <span class="vt-spunta">${CASELLA_HOME(`extra:${a.id}`)}</span>
      <span class="vt-extra-corpo">
        <strong>${esc(tre(a, 'nome', L))}</strong>
        <span>${esc(tre(a, 'sommario', L))}</span>
      </span>
      <span class="vt-extra-prezzo">+${esc(eur(a.prezzo))}</span>
    </label>`).join('');
  return `<div class="vt-comp" data-comp data-conto="${esc(JSON.stringify(datiConto(L, piani)))}">
    <h3 class="vt-comp-tit">${L('Aggiungi i super-poteri', 'Add the super-powers', 'Añade los súper-poderes')}</h3>
    <p class="vt-testo">${L('Spunta cosa ti serve. Il canone Base è compreso nel totale, e puoi cambiare idea quando vuoi.', 'Tick what you need. The Base fee is included in the total, and you can change your mind anytime.', 'Marca lo que necesitas. La cuota Base está incluida en el total, y puedes cambiar de idea cuando quieras.')}</p>
    <div class="vt-comp-griglia">${righe}</div>
    <div class="vt-conto">
      <span class="vt-conto-tot"><b data-tot>${esc(eur(piani.base.prezzo))}</b><span>${L('/mese', '/month', '/mes')}</span></span>
      <span class="vt-conto-nota" data-nota>${L('solo il canone Base', 'Base fee only', 'solo la cuota Base')}</span>
      ${piani.pagamenti === false
        ? `<button type="button" class="vt-btn vt-btn-primo" disabled aria-describedby="vt-presto">${L('Presto', 'Soon', 'Pronto')}</button>
      <span class="vt-conto-nota" id="vt-presto">${L('Intanto l’Essenziale è gratis.', 'Meanwhile Essenziale is free.', 'Mientras tanto Essenziale es gratis.')}</span>`
        : `<button type="button" class="vt-btn vt-btn-primo" data-vai>${L('Attiva', 'Activate', 'Activar')}</button>`}
      <span class="vt-risparmio" data-risp hidden></span>
    </div>
  </div>`;
}

// Le porte davvero aperte su QUESTO server, nell'ordine in cui si mostrano.
// Twitch c'e' sempre; le altre solo dove ci sono le credenziali, perche' un
// tasto che porta a un 503 e' peggio di un tasto che non c'e'.
export function porteAperte(kick, youtube) {
  const p = ['twitch'];
  if (kick) p.push('kick');
  if (youtube) p.push('youtube');
  return p;
}
// Le stesse porte dette a parole: «Twitch», «Twitch e Kick», «Twitch, Kick e YouTube».
export function porteAParole(porte, L) {
  const nomi = { twitch: 'Twitch', kick: 'Kick', youtube: 'YouTube' };
  const n = porte.map((p) => nomi[p]).filter(Boolean);
  const e = L(' e ', ' and ', ' y ');
  return n.length < 2 ? n.join('') : n.slice(0, -1).join(', ') + e + n[n.length - 1];
}

// CON QUALE ACCOUNT. Il conto lo paga la persona, ma il bot lavora su un
// canale: quale, si chiede in un riquadro piccolo, e la domanda e' la stessa
// per «Inizia gratis» e per «Attiva» — due tasti che portano allo stesso bivio
// non possono chiederlo in due modi diversi.
//
// Il riquadro sta in pagina UNA volta sola, spento. Con una porta sola non si
// disegna nemmeno: non c'e' niente da scegliere, e il tasto va dritto.
function porteHtml(L, porte) {
  const nomi = { twitch: 'Twitch', kick: 'Kick', youtube: 'YouTube' };
  const aperte = (porte || []).filter((p) => nomi[p]);
  if (aperte.length < 2) return '';
  // Le classi sono SUE, non prese in prestito dal pannello: la vetrina non
  // carica `anime.css`, e riusarne una qui vorrebbe dire farglielo caricare —
  // cioe' far pagare a chi guarda la home il conto del cruscotto.
  return `<div class="vt-velo" data-chiedi hidden>
    <div class="vt-velo-carta" role="dialog" aria-modal="true" aria-labelledby="vt-chiedi-tit">
      <h2 id="vt-chiedi-tit">${L('Con quale account?', 'With which account?', '\u00bfCon qu\u00e9 cuenta?')}</h2>
      <p>${L('\u00c8 il canale su cui accendo il bot. Lo cambi quando vuoi.', 'It is the channel I switch the bot on for. You can change it whenever you like.', 'Es el canal en el que enciendo el bot. Lo cambias cuando quieras.')}</p>
      <div class="vt-velo-azioni">
        ${aperte.map((p) => `<button type="button" class="vt-btn vt-btn-primo" data-porta="${esc(p)}">${esc(nomi[p])}</button>`).join('')}
        <button type="button" class="vt-velo-no" data-chiudi>${L('Annulla', 'Cancel', 'Cancelar')}</button>
      </div>
    </div>
  </div>`;
}

function avvisiHtml(L) {
  const parole = {
    errore: {
      access_denied: L('Hai annullato l’accesso su Twitch.', 'You canceled the Twitch login.', 'Has cancelado el acceso con Twitch.'),
      state: L('Sessione di accesso scaduta, riprova.', 'Login session expired, please try again.', 'Sesión de acceso caducada, inténtalo de nuevo.'),
      validazione: L('Twitch non ha confermato il tuo accesso, riprova.', 'Twitch didn’t confirm your login, please try again.', 'Twitch no confirmó tu acceso, inténtalo de nuevo.'),
      'account-diverso': L('Hai autorizzato un account diverso da quello con cui sei loggato: usa lo stesso account.', 'You authorized a different account than the one you’re logged in with: use the same account.', 'Has autorizado una cuenta distinta a la de tu sesión: usa la misma cuenta.'),
    },
    altro: L('Errore di accesso: ', 'Login error: ', 'Error de acceso: '),
    pagato: L('Pagamento ricevuto: il tuo piano è attivo. Entra con il tuo account e lo trovi acceso.', 'Payment received: your plan is active. Log in with your account and you will find it on.', 'Pago recibido: tu plan está activo. Entra con tu cuenta y lo encontrarás activo.'),
    attesa: L('Pagamento in corso: appena Stripe conferma, il piano si accende da solo.', 'Payment in progress: as soon as Stripe confirms, the plan switches on by itself.', 'Pago en curso: en cuanto Stripe confirme, el plan se enciende solo.'),
    senzaPagamento: L('Non risulta nessun pagamento. Se hai pagato, scrivici da /contatti.', 'No payment found. If you did pay, write to us at /contatti.', 'No consta ningún pago. Si has pagado, escríbenos desde /contatti.'),
    annullato: L('Pagamento annullato: nessun addebito.', 'Payment canceled: no charge.', 'Pago cancelado: sin cargo.'),
    spenti: L('I pagamenti aprono presto: intanto l’Essenziale è gratis.', 'Payments open soon: meanwhile Essenziale is free.', 'Los pagos abren pronto: mientras tanto Essenziale es gratis.'),
    sospeso: L('C’è un pagamento non riuscito: sistemalo dal pannello.', 'A payment failed: sort it out from the panel.', 'Un pago ha fallado: arréglalo desde el panel.'),
    erroreAcquisto: L('Il pagamento non si apre: riprova fra poco.', 'Payment won’t open: try again soon.', 'El pago no se abre: inténtalo pronto.'),
    abbonati: L('Scegli un piano qui sotto: lo paghi con il conto che hai già.', 'Pick a plan below: you pay with the account you already have.', 'Elige un plan abajo: lo pagas con la cuenta que ya tienes.'),
  };
  return '<div class="vt-avvisi" data-avvisi="' + esc(JSON.stringify(parole)) + '"></div>';
}

// Le due carte del listino come dati: le disegna listinoHtml e le ripetono
// le offerte dei dati strutturati, parola per parola.
function carteListino(L, piani) {
  return {
    free: {
      nome: tre(piani.free, 'nome', L) || 'Essenziale',
      testo: L('Basta registrarsi. Nessuna carta, nessuna scadenza.', 'Just sign up. No card, no expiry.', 'Solo regístrate. Sin tarjeta, sin caducidad.'),
      voci: [
        L('Comandi e moduli illimitati', 'Unlimited commands and modules', 'Comandos y módulos ilimitados'),
        L('Moderazione con scudo anti-bot', 'Moderation with anti-bot shield', 'Moderación con escudo anti-bot'),
        L('Overlay per la diretta e contatori a schermo', 'Stream overlay and on-screen counters', 'Overlay para el directo y contadores'),
      ],
    },
    base: {
      nome: tre(piani.base, 'nome', L) || 'Base',
      testo: tre(piani.base, 'sommario', L),
      voci: [
        L('Tutto l’Essenziale', 'Everything in Essenziale', 'Todo lo de Essenziale'),
        L('Avvisi live su Telegram e Discord', 'Live alerts on Telegram and Discord', 'Avisos en directo en Telegram y Discord'),
        L('Avvisi dei nuovi post sui social', 'Alerts for new social posts', 'Avisos de nuevas publicaciones'),
        L('Un moderatore incluso', 'One moderator included', 'Un moderador incluido'),
      ],
    },
  };
}

function listinoHtml(L, piani) {
  if (!piani || !piani.base || !piani.free) return '';
  const perMese = L('/mese', '/month', '/mes');
  const { free: cartaFree, base: cartaBase } = carteListino(L, piani);
  const piano = ({ nome, prezzo, sotto, testo, voci, punta, azione }) => `
    <article class="vt-piano${punta ? ' punta' : ''}">
      ${punta ? `<span class="vt-piano-tag">${L('Il passo dopo', 'The next step', 'El siguiente paso')}</span>` : ''}
      <h3>${esc(nome)}</h3>
      <div class="vt-prezzo"><b>${prezzo}</b><span>${sotto}</span></div>
      <p>${esc(testo)}</p>
      <ul class="vt-elenco">${voci.map((v) => `<li>${SPUNTA(`voce:${nome}:${v}`)}${esc(v)}</li>`).join('')}</ul>
      ${azione}
    </article>`;

  const bundle = piani.bundle || [];
  return `<div class="vetrina-piani" id="vetrina-piani">
    <div class="vt-store">
      ${piano({
        nome: cartaFree.nome,
        prezzo: L('Gratis', 'Free', 'Gratis'),
        sotto: L('per sempre', 'forever', 'para siempre'),
        testo: cartaFree.testo,
        voci: cartaFree.voci,
        punta: false,
        azione: `<a class="vt-btn" href="/entra?nuovo=1">${L('Inizia gratis', 'Start free', 'Empieza gratis')}</a>`,
      })}
      ${piano({
        nome: cartaBase.nome,
        prezzo: eur(piani.base.prezzo),
        sotto: perMese,
        testo: cartaBase.testo,
        voci: cartaBase.voci,
        punta: true,
        azione: `<button type="button" class="vt-btn" data-vai-comp>${L('Componi il tuo', 'Build yours', 'Compón el tuyo')}</button>`,
      })}
    </div>

    ${bundle.length ? `
    <div class="vt-pacchi">
      <p class="vt-pacchi-tit">${L('Pacchetti pronti', 'Ready-made packs', 'Packs listos')} <span>${L('un clic e ti riempio la lista qui sotto', 'one click and I fill in the list below', 'un clic y te relleno la lista de abajo')}</span></p>
      <div class="vt-griglia">
        ${bundle.map((b) => {
          const risp = b.prezzoPieno > b.prezzo;
          return `<button type="button" class="vt-carta vt-pacco" data-pacco="${esc(b.id)}" aria-pressed="false">
            ${risp ? `<span class="vt-pacco-sconto">−${Math.round(b.sconto * 100)}%</span>` : ''}
            <h3>${esc(b.nome)}</h3>
            <p>${esc(tre(b, 'sommario', L))}</p>
            <span class="vt-pacco-prezzo">${risp ? `<s>+${eur(b.prezzoPieno)}</s>` : ''}<b>+${eur(b.prezzo)}</b><i>${perMese}</i></span>
          </button>`;
        }).join('')}
      </div>
    </div>` : ''}

    <div class="vt-comp-guscio" id="vt-comp-guscio">${configuratoreHtml(L, piani)}</div>

    <p class="vt-community">${L('<strong>Sei già un membro abilitato della community di <a href="https://andryxify.it">andryxify.it</a>?</strong> SocialBot è <strong>gratis e completo</strong> per te: non ti serve nessun piano.', '<strong>Already an enabled member of the <a href="https://andryxify.it">andryxify.it</a> community?</strong> SocialBot is <strong>free and complete</strong> for you: no plan needed.', '<strong>¿Ya eres miembro habilitado de la comunidad de <a href="https://andryxify.it">andryxify.it</a>?</strong> SocialBot es <strong>gratis y completo</strong> para ti: no necesitas ningún plan.')}</p>
  </div>`;
}

// LE DOMANDE della pagina iniziale. Le legge la pagina e le leggono i dati
// strutturati: la FAQPage e' questa sezione, parola per parola, e non un
// blocco scritto a parte che poteva dire altro.
function faqVetrina(L, l) {
  return [
    [L('Con quale account scrive in chat?', 'Which account does it write with?', '¿Con qué cuenta escribe en el chat?'),
      L('Con il tuo. In chat compare il tuo nome, e puoi spegnerlo o correggerlo in qualsiasi momento dal pannello.', 'Yours. Your name is what shows up in chat, and you can switch it off or correct it any time from the panel.', 'Con la tuya. En el chat aparece tu nombre, y puedes apagarlo o corregirlo cuando quieras desde el panel.')],
    [L('Posso provarlo senza registrarmi?', 'Can I try it without signing up?', '¿Puedo probarlo sin registrarme?'),
      L(`Sì: la <a href="${demoVia(l)}">demo</a> è il pannello vero con dati d’esempio, senza accesso.`, `Yes: the <a href="${demoVia(l)}">demo</a> is the real panel with sample data, no login.`, `Sí: la <a href="${demoVia(l)}">demo</a> es el panel real con datos de ejemplo, sin acceso.`)],
    [L('In che lingua parla?', 'What language does it speak?', '¿En qué idioma habla?'),
      L('Il pannello è in italiano, inglese e spagnolo. Quello che il bot scrive in chat lo scrivi tu, nella lingua che vuoi.', 'The panel comes in Italian, English and Spanish. What the bot says in chat is written by you, in whatever language you like.', 'El panel está en italiano, inglés y español. Lo que el bot escribe en el chat lo escribes tú, en el idioma que quieras.')],
    [L('Sono nella community di andryxify.it: cambia qualcosa?', 'I am in the andryxify.it community: does that change anything?', 'Estoy en la comunidad de andryxify.it: ¿cambia algo?'),
      L('Sì: se sei un membro abilitato hai tutto compreso. Entri con lo stesso account e il pannello è già completo.', 'Yes: enabled members get everything included. You log in with the same account and the panel is already complete.', 'Sí: si eres miembro habilitado lo tienes todo incluido. Entras con la misma cuenta y el panel ya está completo.')],
  ];
}

// IN ARRIVO: due cose dette per quello che sono oggi. Lo Studio non si usa
// ancora (docs/DIRETTA.md) e OSify e' una pre-alpha: lo stato sta scritto sopra
// il titolo, e il collaudo (studio-spento) tiene fermo che lo Studio si nomini
// nella vetrina solo qui dentro, con lo stato accanto.
function inArrivoHtml(L, l) {
  const inItaliano = l === 'it' ? '' : ` <span class="vt-lingua">(${L('', 'in Italian', 'en italiano')})</span>`;
  return `
    <section class="vt-sez" id="in-arrivo">
      <div class="vt-testa">
        <h2 class="vt-tit">${L('In arrivo', 'Coming up', 'Lo que viene')}</h2>
        <p class="vt-testo">${L('Due cose a cui stiamo lavorando, dette per quello che sono oggi.', 'Two things we are working on, described as they are today.', 'Dos cosas en las que estamos trabajando, contadas tal como están hoy.')}</p>
      </div>
      <div class="vt-arrivo">
        <article data-stato="beta">
          <span class="vt-stato">Beta</span>
          <h3>${L('Lo Studio della diretta', 'The live Studio', 'El Estudio del directo')}</h3>
          <p>${L('In diretta dal sito, senza OBS: le scene dell’Overlay Studio, su Twitch, Kick e YouTube insieme. Il video lo comprime il tuo pc, con Chrome o Edge su computer. È in beta: può ancora bloccarsi o non partire. Provalo dal pannello, e per le serate importanti tieni OBS.', 'Go live from the site, without OBS: your Overlay Studio scenes, on Twitch, Kick and YouTube at once. Your own computer compresses the video, with Chrome or Edge on a computer. It is in beta: it can still freeze or fail to start. Try it from the panel, and keep OBS for the nights that matter.', 'En directo desde el sitio, sin OBS: las escenas del Overlay Studio, en Twitch, Kick y YouTube a la vez. El vídeo lo comprime tu ordenador, con Chrome o Edge en un ordenador. Está en beta: todavía puede congelarse o no arrancar. Pruébalo desde el panel, y para las noches importantes quédate con OBS.')}</p>
          <a href="/guide/diretta-dal-sito">${L('Come funziona', 'How it works', 'Cómo funciona')}</a>${inItaliano}
        </article>
        <article data-stato="pre-alpha">
          <span class="vt-stato">Pre-alpha</span>
          <h3>OSify</h3>
          <p>${L('Il sistema operativo pensato per giocare e andare in diretta, anche sui pc vecchi. Gratis e aperto. È all’inizio: provalo da una chiavetta, non sul pc di tutti i giorni.', 'The operating system designed for gaming and streaming, old computers included. Free and open. It is at an early stage: try it from a USB stick, not on your everyday computer.', 'El sistema operativo pensado para jugar y emitir en directo, también en ordenadores viejos. Gratis y abierto. Está empezando: pruébalo desde un USB, no en el ordenador de cada día.')}</p>
          <a href="/guide/osify-sistema-per-lo-streaming">${L('Cos’è e come provarlo', 'What it is and how to try it', 'Qué es y cómo probarlo')}</a>${inItaliano}
          <span aria-hidden="true"> · </span><a href="https://github.com/ANDRYXify/OSify" rel="noopener">GitHub</a>
        </article>
      </div>
    </section>`;
}

function corpo(L, l, kick, youtube, dirette, piani, recensioni, film) {
  // con chi ci si registra: Twitch sempre, Kick e YouTube quando la porta e' aperta.
  // L'invito in fondo deve dire le stesse cose dell'apertura: una lista sola.
  const conChi = (o) => { const p = ['Twitch', kick ? 'Kick' : null, youtube ? 'YouTube' : null].filter(Boolean); return p.length > 1 ? p.slice(0, -1).join(', ') + o + p[p.length - 1] : p[0]; };

  // Una serata vera, momento per momento: ogni riga e' una cosa che il bot fa
  // davvero e che nel pannello ha la sua scheda. Niente elenco di parole chiave.
  const SERATA = [
    ['20:58', L('Vai in diretta. Il gruppo Telegram e il server Discord lo sanno da soli, con il titolo di stasera.', 'You go live. Your Telegram group and Discord server find out on their own, with tonight’s title.', 'Sales en directo. Tu grupo de Telegram y tu servidor de Discord se enteran solos, con el título de esta noche.')],
    ['21:03', L('Quaranta follow in dieci secondi. Lo scudo li riconosce come bot e li ferma: la chat non se ne accorge nemmeno.', 'Forty follows in ten seconds. The shield spots them as bots and stops them: chat does not even notice.', 'Cuarenta follows en diez segundos. El escudo los reconoce como bots y los para: el chat ni se entera.')],
    ['21:20', L('Qualcuno scrive <strong>!sr</strong> con una canzone: va in coda su Spotify, e sulla scena compaiono copertina e titolo, con la tua veste.', 'Someone types <strong>!sr</strong> with a song: it queues on Spotify, and cover and title show up on your scene, in your style.', 'Alguien escribe <strong>!sr</strong> con una canción: entra en la cola de Spotify, y en la escena aparecen portada y título, con tu estilo.')],
    ['21:41', L('La chat si ferma per qualche minuto. Il bot rilancia con una domanda, con il tono che gli hai dato, e riparte.', 'Chat goes quiet for a few minutes. The bot picks it back up with a question, in the tone you gave it, and it moves again.', 'El chat se queda callado unos minutos. El bot lo reactiva con una pregunta, con el tono que le diste, y vuelve a arrancar.')],
    ['22:15', L('Arriva un raid. L’alert va in scena con il tuo video e il tuo suono. Un mod chiede perché un tale è stato fermato: lo trova nel registro, con le prove.', 'A raid comes in. The alert plays on your scene with your video and your sound. A mod asks why someone got stopped: it is in the log, with the evidence.', 'Llega un raid. El aviso sale en escena con tu vídeo y tu sonido. Un mod pregunta por qué pararon a alguien: lo encuentra en el registro, con las pruebas.')],
    ['23:30', L('Chiudi. Le ore guardate sono già contate, e il VIP del mese lo prende chi c’era sempre, senza che tu debba ricordartene.', 'You sign off. Watch hours are already counted, and the VIP of the month goes to whoever was always there, without you having to remember.', 'Cierras. Las horas vistas ya están contadas, y el VIP del mes se lo lleva quien siempre estuvo, sin que tengas que acordarte.')],
  ];

  return `
    ${avvisiHtml(L)}
    ${porteHtml(L, porteAperte(kick, youtube))}
    <header class="vt-barra">
      <a class="vt-marchio" href="/" aria-label="SocialBot"><img src="/icons/logo-barra.png?v=10" alt="SocialBot" width="80" height="30"></a>
      ${mappaSito(l)}
      <div class="vt-strumenti">${selettoreLingua(l, L)}</div>
    </header>
    <section class="vt-scena">
      <p class="vt-occhiello">${L('Per ', 'For ', 'Para ')}${porteAParole(porteAperte(kick, youtube), L)}${youtube ? '' : L(', presto anche YouTube', ', YouTube coming soon', ', pronto también YouTube')}</p>
      <h1 class="vt-titolo">${L('Il bot che in chat scrive', 'The bot that writes in chat', 'El bot que en el chat escribe')} <em>${L('con il tuo nome', 'under your own name', 'con tu nombre')}</em></h1>
      <p class="vt-frase">${L('Chat, alert, donazioni e pagina link in un posto solo, con un accesso solo.', 'Chat, alerts, donations and your link page in one place, with one login.', 'Chat, avisos, donaciones y página de enlaces en un solo sitio, con un solo acceso.')}</p>
      <p class="vt-nota">${L('Scrivere col tuo nome si sceglie dal pannello e si spegne quando vuoi; il bot fa solo quello che i permessi che gli dai consentono.', 'Writing under your name is chosen in the panel and switched off whenever you like; the bot only does what the permissions you give it allow.', 'Escribir con tu nombre se elige en el panel y se apaga cuando quieras; el bot solo hace lo que permiten los permisos que le das.')}</p>
      <div class="vt-azioni">
        <a class="vt-btn vt-btn-primo" href="/entra?nuovo=1">${L('Registrati con Twitch', 'Sign up with Twitch', 'Regístrate con Twitch')}</a>
        ${kick ? `<a class="vt-btn" href="/accedi/kick">${L('Registrati con Kick', 'Sign up with Kick', 'Regístrate con Kick')}</a>` : ''}
        ${youtube ? `<a class="vt-btn" href="/accedi/youtube">${L('Registrati con YouTube', 'Sign up with YouTube', 'Regístrate con YouTube')}</a>` : ''}
      </div>
      <p class="vt-sotto">${L('L’<b>Essenziale è gratis per sempre</b>, senza carta. Hai già un account?', 'The <b>Essenziale plan is free forever</b>, no card needed. Already have an account?', 'El <b>plan Essenziale es gratis para siempre</b>, sin tarjeta. ¿Ya tienes cuenta?')} <a href="/ingresso">${L('Accedi', 'Log in', 'Entra')}</a></p>
      <div class="vt-prova">
        <a class="vt-btn" href="${demoVia(l)}">${L('Prova la demo', 'Try the demo', 'Prueba la demo')}</a>
        <p>${L('Senza account. Arrivi da Nightbot, StreamElements o Fossabot?', 'No account needed. Coming from Nightbot, StreamElements or Fossabot?', 'Sin cuenta. ¿Vienes de Nightbot, StreamElements o Fossabot?')} <a href="/manuale/moduli#porta-qui-quello-che-hai-gia">${L('Guarda cosa puoi importare', 'See what you can import', 'Mira qué puedes importar')}</a>${l === 'it' ? '' : ` <span class="vt-lingua">(${L('', 'in Italian', 'en italiano')})</span>`}</p>
      </div>
      ${heroAnteprima(L)}
      ${film ? filmHtml(L) : ''}
      ${fasciaLive(L, l, dirette)}
      ${recensioniHtml(L, l, recensioni)}
    </section>

    <section class="vt-sez">
      <div class="vt-testa">
        <h2 class="vt-tit">${L('Una serata, con il bot acceso', 'One evening, with the bot on', 'Una noche, con el bot encendido')}</h2>
      </div>
      <ol class="vt-serata">
        ${SERATA.map(([t, testo]) => `<li><time>${t}</time><p>${testo}</p></li>`).join('')}
      </ol>
    </section>

    <section class="vt-sez vt-sez-dc">
      ${soloDiscordHtml(L)}
    </section>

    <section class="vt-sez">
      <div class="vt-testa">
        <h2 class="vt-tit">${L('Cosa c’è dentro', 'What is inside', 'Qué hay dentro')}</h2>
        <p class="vt-testo">${L('Con l’etichetta accanto sono pacchetti in più. Senza, sono già tue.', 'The ones with a label are extra packages. The rest are already yours.', 'Las que llevan etiqueta son paquetes extra. Las demás ya son tuyas.')}</p>
      </div>
      ${capacitaHtml(L)}
    </section>

    ${inArrivoHtml(L, l)}

    <section class="vt-sez" id="listino">
      <div class="vt-testa centro">
        <h2 class="vt-tit">${L('Quanto costa', 'What it costs', 'Cuánto cuesta')}</h2>
        <p class="vt-testo">${L('L’Essenziale è gratis e resta gratis. Il resto si aggiunge un pacchetto alla volta, dal pannello, e si toglie allo stesso modo. Se un rinnovo non passa, l’Essenziale resta: si spengono solo le funzioni in più.', 'Essenziale is free and stays free. The rest is added one package at a time, from the panel, and removed the same way. If a renewal fails, Essenziale stays: only the extra features switch off.', 'Essenziale es gratis y sigue siéndolo. Lo demás se añade de paquete en paquete, desde el panel, y se quita igual. Si una renovación falla, Essenziale se queda: solo se apagan las funciones extra.')}</p>
      </div>
      ${listinoHtml(L, piani)}
    </section>

    <section class="vt-sez">
      <div class="vt-testa">
        <h2 class="vt-tit">${L('Domande', 'Questions', 'Preguntas')}</h2>
      </div>
      <div class="vt-faq">
        ${faqVetrina(L, l).map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}
      </div>
    </section>

    <section class="vt-fine" id="comincia">
      <h2 class="vt-tit">${L('Per cominciare', 'To get started', 'Para empezar')}</h2>
      <p class="vt-testo">${L(`Serve solo l’account con cui streammi, su ${conChi(' o ')}. Entri, il piano Essenziale è già attivo, e quello che ti manca lo aggiungi quando ti manca davvero.`, `All you need is the account you stream with, on ${conChi(' or ')}. You log in, the Essenziale plan is already on, and whatever you are missing you add when you actually miss it.`, `Solo hace falta la cuenta con la que haces directo, en ${conChi(' o ')}. Entras, el plan Essenziale ya está activo, y lo que te falte lo añades cuando te falte de verdad.`)}</p>
      <div class="vt-azioni">
        <a class="vt-btn vt-btn-primo" href="/entra?nuovo=1">${L('Registrati con Twitch', 'Sign up with Twitch', 'Regístrate con Twitch')}</a>
        ${kick ? `<a class="vt-btn" href="/accedi/kick">${L('Registrati con Kick', 'Sign up with Kick', 'Regístrate con Kick')}</a>` : ''}
        ${youtube ? `<a class="vt-btn" href="/accedi/youtube">${L('Registrati con YouTube', 'Sign up with YouTube', 'Regístrate con YouTube')}</a>` : ''}
      </div>
      <p class="vt-sotto">${L('Entri in un altro modo?', 'Another way in?', '¿Entras de otra forma?')} <a href="/sblocca">${L('Passkey', 'Passkey', 'Passkey')}</a>${L(' o ', ' or ', ' o ')}<a href="/mod">${L('accesso moderatore', 'moderator access', 'acceso de moderador')}</a></p>
    </section>`;
}

// Il markup della vetrina nella lingua chiesta. Funzione PURA: nessun DOM,
// nessuna richiesta, nessuna data — cosi' i gusci si precalcolano una volta
// all'avvio e si servono senza rifare niente.
export function vetrinaHtml(lingua = 'it', { kick = false, youtube = false, dirette = [], piani = null, recensioni = null, film = true } = {}) {
  const l = LINGUE.includes(lingua) ? lingua : 'it';
  const L = (it, en, es) => (l === 'en' ? en : l === 'es' ? es : it);
  return corpo(L, l, kick, youtube, dirette, piani, recensioni, film);
}

export { ICO as ICONE_VETRINA, NOME_ADDON as PACCHETTI_VETRINA, CAPACITA as FUNZIONI_VETRINA };

// ── I DATI STRUTTURATI DELLA PAGINA INIZIALE ────────────────────────────────
//
// Stavano in index.html, scritti a mano in italiano e ricopiati uguali nelle
// tre lingue: la pagina inglese dichiarava ai motori «SocialBot e' in
// italiano? Si': sia il bot sia il pannello», e domande che la pagina non
// mostrava. Un dato strutturato che descrive una cosa diversa dalla pagina e'
// un errore, e scritto a parte lo diventa da solo alla prima modifica.
//
// Qui si ricavano da quello che la pagina mostra, nella sua lingua: le
// domande sono la sezione «Domande», le funzioni sono le voci di «Cosa c'e'
// dentro», i prezzi sono il listino, le recensioni sono la striscia. Le parti
// che non cambiano con la lingua (chi lo fa, di chi e') restano uguali.
// Le recensioni nei dati strutturati: arrivano gia' calcolate da vetrinaDi
// (features/recensioni.js), le stesse che la striscia mostra. `review` porta
// solo quelle con un autore: le anonime contano nella media, che il riepilogo
// visibile dichiara, ma un autore senza nome non e' un autore.
export function datiRecensioni(v) {
  if (!v) return null;
  const [peggiore, migliore] = v.scala;
  const fuori = {
    aggregateRating: { '@type': 'AggregateRating', ratingValue: v.media, ratingCount: v.quanti, bestRating: migliore, worstRating: peggiore },
  };
  const firmate = v.voci.filter((r) => r.nome);
  if (firmate.length) {
    fuori.review = firmate.map((r) => ({
      '@type': 'Review',
      author: { '@type': 'Person', name: r.nome },
      reviewRating: { '@type': 'Rating', ratingValue: r.stelle, bestRating: migliore, worstRating: peggiore },
      reviewBody: r.testo,
      inLanguage: r.lingua,
    }));
  }
  return fuori;
}

// JSON dentro un <script>: un «</script>» nel testo di una recensione non deve
// poter chiudere il blocco.
export function jsonSicuro(o) {
  return JSON.stringify(o).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

const ENTITA = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" };
const testoPiano = (h) => String(h).replace(/<[^>]*>/g, '').replace(/&(amp|lt|gt|quot|#39);/g, (e) => ENTITA[e]).replace(/\s+/g, ' ').trim();

function offerte(L, piani, url) {
  if (!piani || !piani.base || !piani.free) return null;
  const mese = L('al mese', 'per month', 'al mes');
  const offerta = (nome, prezzo, descrizione) => ({
    '@type': 'Offer', name: nome, price: Number(Number(prezzo || 0).toFixed(2)), priceCurrency: 'EUR',
    availability: 'https://schema.org/InStock', url: url + '#listino', description: descrizione,
  });
  const carta = (c) => [c.testo, ...c.voci].filter(Boolean).join(' · ');
  const { free, base: cb } = carteListino(L, piani);
  const extra = [...(piani.bundle || []), ...(piani.addon || [])]
    .map((a) => offerta(tre(a, 'nome', L), a.prezzo, [tre(a, 'sommario', L), `+${eur(a.prezzo)} ${mese}`].filter(Boolean).join(' · ')));
  const base = offerta(cb.nome, piani.base.prezzo, carta(cb));
  if (extra.length) base.addOn = extra;
  return [offerta(free.nome, 0, carta(free)), base];
}

export function datiStrutturatiVetrina(lingua = 'it', { piani = null, recensioni = null } = {}) {
  const l = LINGUE.includes(lingua) ? lingua : 'it';
  const n = LINGUE.indexOf(l);
  const L = (...t) => t[n];
  const m = META_VETRINA[l];
  const autore = { '@id': `${SITO}/#autore` };
  const app = {
    '@type': 'SoftwareApplication',
    '@id': `${SITO}/#app`,
    name: 'SocialBot',
    author: autore,
    copyrightHolder: autore,
    alternateName: ['SocialBot Twitch', 'SocialBot by andryxify', 'socialbot.live'],
    disambiguatingDescription: m.distinto,
    sameAs: [`${SITO}/`, INSTAGRAM, 'https://andryxify.it'],
    availableLanguage: [
      { '@type': 'Language', name: 'Italian', alternateName: 'it' },
      { '@type': 'Language', name: 'English', alternateName: 'en' },
      { '@type': 'Language', name: 'Spanish', alternateName: 'es' },
    ],
    inLanguage: m.inLanguage,
    applicationCategory: 'MultimediaApplication',
    applicationSubCategory: m.sottocategoria,
    operatingSystem: 'Web',
    url: m.url,
    description: m.desc,
    featureList: CAPACITA.flatMap((g) => g.voci.map((v) => v.t[n])),
    publisher: { '@id': `${SITO}/#org` },
  };
  const prezzi = offerte(L, piani, m.url);
  if (prezzi) app.offers = prezzi;
  Object.assign(app, datiRecensioni(recensioni) || {});
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': `${SITO}/#website`, url: `${SITO}/`, name: 'SocialBot', inLanguage: m.inLanguage,
        publisher: { '@id': `${SITO}/#org` }, copyrightHolder: autore, copyrightYear: 2024 },
      { '@type': 'WebPage', '@id': `${m.url}#webpage`, url: m.url, name: `SocialBot · ${m.ogTitolo}`, description: m.desc,
        inLanguage: m.inLanguage, isPartOf: { '@id': `${SITO}/#website` }, about: { '@id': `${SITO}/#app` },
        primaryImageOfPage: `${SITO}/icons/og.png?v=10` },
      { '@type': 'Organization', '@id': `${SITO}/#org`, name: 'andryxify.it', url: 'https://andryxify.it', logo: `${SITO}/icons/icon-512.png?v=10` },
      { '@type': 'Person', '@id': `${SITO}/#autore`, name: 'Andrea Taliento', alternateName: 'ANDRYXify', url: 'https://andryxify.it' },
      app,
      { '@type': 'FAQPage', '@id': `${m.url}#faq`, inLanguage: m.inLanguage,
        mainEntity: faqVetrina(L, l).map(([q, a]) => ({ '@type': 'Question', name: testoPiano(q), acceptedAnswer: { '@type': 'Answer', text: testoPiano(a) } })) },
    ],
  };
}

// Il punto in cui la vetrina entra nel guscio. Sta qui, e non a fianco di chi
// serve la pagina, perche' lo usano in due — il server e il collaudo che prova
// che la pagina e' una sola — e due copie di un ancoraggio sono due occasioni
// di sbagliarlo. Se l'ancoraggio non c'e' si alza un errore: meglio un server
// che non parte di una home che esce vuota senza dirlo a nessuno.
export const ANCORA_VETRINA = '<div id="app"></div>';

export function inserisciVetrina(guscio, lingua, opzioni) {
  if (!guscio.includes(ANCORA_VETRINA)) {
    throw new Error(`vetrina: non trovo ${ANCORA_VETRINA} in index.html`);
  }
  return guscio.replace(ANCORA_VETRINA, `<div id="app">${vetrinaHtml(lingua, opzioni)}</div>`);
}

// ── IL GUSCIO DELLA VETRINA NON E' IL GUSCIO DEL PANNELLO ───────────────────
//
// `index.html` e' uno solo, ed e' giusto cosi': e' la stessa pagina, con la
// stessa testata, lo stesso pie' e la stessa filigrana. Ma i due che ci
// abitano dentro non si somigliano per niente. Il pannello e' un programma —
// lo Studio, l'editor, la ricerca, il ponte con la regia. La vetrina e' un
// volantino: si legge, e c'e' un conto da fare in fondo.
//
// Finora pagavano lo stesso conto: 434 kB di `app.js` piu' mezzo megabyte di
// contorno arrivavano anche a chi era passato solo a leggere — e la vetrina che
// il server aveva gia' scritto restava sotto il velo di caricamento finche'
// quel megabyte non aveva finito di girare.
//
// Il verso giusto e' l'elenco corto, non quello lungo: la vetrina tiene SOLO
// quello che nomina qui sotto, e tutto il resto e' del pannello per
// definizione. Uno script nuovo aggiunto domani alla pagina non arriva alla
// vetrina perche' nessuno si e' ricordato di escluderlo: non ci arriva perche'
// non e' in questo elenco. Il contrario — un elenco di cose da togliere — ha
// gia' fallito altrove, e non poteva fare altro.
export const RISORSE_VETRINA = [
  'tema.js',          // il tema prima del primo disegno, o la pagina lampeggia
  'font.css', 'tema.css', 'vetrina.css',
  // STYLE.CSS, SOLO LE REGOLE CHE LA TOCCANO. Stessa storia di anime.css: la
  // vetrina ne usa 142 regole su 1374. La copia la scrive scripts/copia-vetrina.mjs,
  // parola per parola e nello stesso ordine, e sta nello stesso punto della
  // catena in cui stava style.css; il cancello della dieta la sorveglia.
  'style-vetrina.css',
  // LE ANIMAZIONI, SOLO LA PARTE CHE LE TOCCA. `anime.css` sono novecento regole
  // e la vetrina ne usa quarantacinque: il resto e' lo Studio, la ricerca, le
  // tabelle. La sua parte sta in un file suo, nello stesso punto della catena in
  // cui stava prima, cosi' l'ordine con cui le regole si sovrascrivono non
  // cambia di una virgola. Le regole sono le stesse, scritte due volte: a
  // tenerle uguali ci pensa il cancello della dieta, che rimette `anime.css`
  // sulla vetrina e pretende che non cambi niente.
  'anime-vetrina.css',
  'splash.js',        // toglie il velo
  'cookie.js',        // la striscia del cookie tecnico
  'cinema.js',        // lo sfondo animato e la modalita' leggera
  'disegno.js',       // le carte si disegnano a matita e china quando entrano
  'vetrina-app.js',   // il velo via subito, il conto del configuratore
];

// Quel che carica SOLO la vetrina: il guscio del pannello se lo toglie di
// dosso, perche' li' non serve a niente (le sue regole ce le ha gia' in
// anime.css, e lo script della vetrina non ha nessuna vetrina da agganciare).
export const SOLO_VETRINA = [
  '<script src="vetrina-app.js" defer></script>',
  '<link rel="stylesheet" href="anime-vetrina.css">',
  '<link rel="stylesheet" href="style-vetrina.css">',
];
export const SCRIPT_VETRINA = SOLO_VETRINA[0];

const _nudo = (via) => String(via || '').split('?')[0].replace(/^\.?\//, '');

// Toglie dal guscio ogni script e ogni foglio di stile che la vetrina non
// nomina. Gli script scritti dentro la pagina (i dati strutturati, le regole di
// prefetch, lo stile del velo) restano: non pesano e non si scaricano.
function soloRisorseVetrina(h) {
  const tieni = new Set(RISORSE_VETRINA.map(_nudo));
  const via = [];
  h = h.replace(/[ \t]*<script\b[^>]*\bsrc="([^"]+)"[^>]*>\s*<\/script>\n?/g, (tutto, src) => {
    if (tieni.has(_nudo(src))) return tutto;
    via.push(_nudo(src));
    return '';
  });
  h = h.replace(/[ \t]*<link\b[^>]*\brel="stylesheet"[^>]*>\n?/g, (tutto) => {
    const m = /\bhref="([^"]+)"/.exec(tutto);
    if (m && tieni.has(_nudo(m[1]))) return tutto;
    via.push(m ? _nudo(m[1]) : '?');
    return '';
  });
  if (!via.length) throw new Error('vetrina: il guscio non porta nessuna risorsa del pannello, qualcosa non torna');
  return h;
}

// IL RIENTRO DEL SORGENTE NON SI SPEDISCE. La pagina nasce da template
// scritti col loro rientro: a capo e otto spazi davanti a ogni riga, byte che
// non disegnano niente (225 compressi sulla home, il 27 settembre). Si tolgono
// gli spazi e le tabulazioni attorno a ogni a capo, e l'a capo resta, uno per
// uno: fra due tag uno spazio bianco resta uno spazio bianco, e un elemento
// che rispetta gli a capo (`white-space: pre-line`, le recensioni) li ritrova
// tutti, perche' gli spazi attorno a un a capo li butta lui stesso.
// Restano intatti script, stili, `pre` e `textarea`, dove lo spazio e' testo.
const INTOCCABILI = /(<(script|style|pre|textarea)\b[\s\S]*?<\/\2\s*>)/gi;
export function senzaRientro(h) {
  return String(h).split(INTOCCABILI)
    .map((p, i) => (i % 3 === 0 ? p.replace(/[ \t]*\n[ \t]*/g, '\n') : (i % 3 === 1 ? p : '')))
    .join('');
}

// IL PIEDE DELLA HOME, NELLA LINGUA DELLA PAGINA. index.html lo porta in
// italiano; per /en e /es si riscrive qui, coi collegamenti alle guide e ai
// manuali che in quella lingua esistono davvero (un collegamento a una
// traduzione che non c'e' non si scrive). Le etichette corte delle guide sono
// scelte per il piede: il titolo intero sta nella guida.
const PIE_GUIDE = [
  ['come-mettere-un-bot-su-twitch', 'How to add a bot to Twitch', 'Cómo poner un bot en Twitch'],
  ['follow-bot-e-hate-raid', 'Stopping follow-bots and hate raids', 'Frenar follow-bots y hate raids'],
  ['comandi-chat-twitch', 'Chat commands', 'Comandos del chat'],
  ['overlay-obs-per-twitch', 'Stream overlays', 'Overlays para el directo'],
  ['bot-per-twitch-italiano', 'Choosing a Twitch bot', 'Elegir un bot para Twitch'],
];
const PIE_MANUALI = [['giochi', 'Games manual', 'Manual de juegos'], ['moduli', 'Commands manual', 'Manual de comandos']];
const PIE_TESTI = {
  en: {
    mano: '<p><strong>I write SocialBot myself</strong>, and almost everything it does stays free. If it helps you and you feel like giving me a hand, you can: whatever amount you like, just once.</p>\n<a class="btn secondario" href="/sostieni">Give a hand</a>',
    voce: '<p>SocialBot talks in your chat <strong>with your own account</strong>, and you stay in control.</p>',
    guide: 'Guides', tutte: 'All guides', leggere: 'Read more', manuali: 'All manuals', novita: 'What’s new', privacy: 'Privacy &amp; security', termini: 'Terms of service', contatti: 'Contact',
    cookie: 'We only use a <strong>technical cookie</strong> to keep you signed in.\nNo tracking, no ads.', dettagli: 'Details', ok: 'Got it',
  },
  es: {
    mano: '<p><strong>SocialBot lo escribo yo</strong>, y casi todo lo que hace sigue siendo gratis. Si te sirve y te apetece echarme una mano, puedes: lo que quieras, una sola vez.</p>\n<a class="btn secondario" href="/sostieni">Echar una mano</a>',
    voce: '<p>SocialBot habla en tu chat <strong>con tu propia cuenta</strong>, y el control siempre es tuyo.</p>',
    guide: 'Guías', tutte: 'Todas las guías', leggere: 'Para leer', manuali: 'Todos los manuales', novita: 'Novedades', privacy: 'Privacidad y seguridad', termini: 'Términos del servicio', contatti: 'Contacto',
    cookie: 'Solo usamos una <strong>cookie técnica</strong> para mantener tu sesión abierta.\nNada de rastreo ni publicidad.', dettagli: 'Detalles', ok: 'Entendido',
  },
};
function pieDi(l) {
  const t = PIE_TESTI[l], v = VIE[l], k = l === 'en' ? 1 : 2;
  const a = (href, testo) => `<a href="${href}">${testo}</a>`;
  const guide = guideIn(l), manuali = manualiIn(l);
  const colonna = (titolo, voci) => `<div><strong>${titolo}</strong>${voci.join('')}</div>`;
  const lette = guide.length ? [a(v.guide, t.tutte)] : [], daLeggere = [a(v.novita, t.novita)];
  for (const g of PIE_GUIDE) { const x = guide.find((y) => y.id === g[0]); if (x) lette.push(a(new URL(urlGuida(l, x.slug)).pathname, g[k])); }
  if (manuali.length) daLeggere.push(a(v.manuali, t.manuali));
  for (const m of PIE_MANUALI) { const x = manuali.find((y) => y.id === m[0]); if (x) daLeggere.push(a(`${v.manuali}/${x.slug}`, m[k])); }
  const casa = [a(v.privacy, t.privacy), a(v.termini, t.termini), a('/contatti', t.contatti), `<a href="${INSTAGRAM}" rel="noopener">Instagram</a>`, '<a href="https://andryxify.it" rel="noopener">andryxify.it</a>'];
  return {
    mano: `<aside class="pie-mano">\n${t.mano}\n</aside>`,
    pie: `<footer class="pie">\n${t.voce}\n<nav class="pie-guide" aria-label="SocialBot">${lette.length ? colonna(t.guide, lette) : ''}${colonna(t.leggere, daLeggere)}${colonna('SocialBot', casa)}</nav>\n</footer>`,
    cookie: `<p>${t.cookie} <a href="${v.privacy}">${t.dettagli}</a></p>\n<button type="button" id="cookie-ok" class="btn">${t.ok}</button>`,
  };
}

// Il guscio di chi non e' entrato: la vetrina gia' disegnata, la larghezza
// giusta al primo disegno (`body.vetrina`, vedi docs/VELOCITA.md) e solo le sue
// risorse.
//
// La testa si scrive nella lingua del guscio. Ogni sostituzione e' verificata:
// se index.html cambia e un ancoraggio non c'e' piu', il server non parte,
// invece di servire in silenzio una pagina inglese col canonical italiano.
export function guscioVetrina(guscio, lingua, opzioni = {}) {
  const l = LINGUE.includes(lingua) ? lingua : 'it';
  const m = META_VETRINA[l], base = META_VETRINA.it;
  let h = inserisciVetrina(guscio, l, opzioni);
  const cambia = (da, a) => {
    if (!h.includes(da)) throw new Error(`guscio ${l}: non trovo in index.html → ${da.slice(0, 90)}`);
    h = h.replace(da, a);
  };
  cambia('<body>', '<body class="vetrina">');
  // Il menù del pannello, dalla barra al cassetto, resta al pannello: qui era
  // vuoto e nascosto, e si pagava lo stesso.
  for (const re of [/<header class="barra-top"[\s\S]*?<aside class="drawer"[\s\S]*?<\/aside>/, /<header class="pagina-testata"[^>]*><\/header>/]) cambia((h.match(re) || [String(re)])[0], '');
  if (l !== 'it') {
    const p = pieDi(l);
    const blocco = (re, a) => { const m = h.match(re); if (!m) throw new Error(`guscio ${l}: non trovo in index.html → ${re}`); h = h.replace(m[0], () => a(m)); };
    blocco(/<aside class="pie-mano">[\s\S]*?<\/aside>/, () => p.mano);
    blocco(/<footer class="pie">[\s\S]*?<\/footer>/, () => p.pie);
    blocco(/(<div id="cookie-banner"[^>]*>)[\s\S]*?(<\/div>)/, (m) => `${m[1]}\n${p.cookie}\n${m[2]}`);
  }
  cambia('</head>', `  <script type="application/ld+json">${jsonSicuro(datiStrutturatiVetrina(l, opzioni))}</script>\n</head>`);
  cambia('<html lang="it">', `<html lang="${m.html}">`);
  cambia(`<title>${base.titolo}</title>`, `<title>${m.titolo}</title>`);
  cambia(`<meta name="description" content="${base.desc}">`, `<meta name="description" content="${m.desc}">`);
  cambia(`<link rel="canonical" href="${base.url}">`, `<link rel="canonical" href="${m.url}">`);
  cambia('<meta property="og:locale" content="it_IT">', `<meta property="og:locale" content="${m.ogLocale}">`);
  cambia(`<meta property="og:url" content="${base.url}">`, `<meta property="og:url" content="${m.url}">`);
  cambia(`<meta property="og:title" content="${base.ogTitolo}">`, `<meta property="og:title" content="${m.ogTitolo}">`);
  cambia(`<meta property="og:description" content="${base.ogDesc}">`, `<meta property="og:description" content="${m.ogDesc}">`);
  cambia(`<meta name="twitter:title" content="${base.twTitolo}">`, `<meta name="twitter:title" content="${m.twTitolo}">`);
  cambia(`<meta name="twitter:description" content="${base.twDesc}">`, `<meta name="twitter:description" content="${m.twDesc}">`);
  cambia(`<meta property="og:image" content="${base.immagine}">`, `<meta property="og:image" content="${m.immagine}">`);
  cambia(`<meta name="twitter:image" content="${base.immagine}">`, `<meta name="twitter:image" content="${m.immagine}">`);
  cambia(`<meta property="og:image:alt" content="${base.immagineAlt}">`, `<meta property="og:image:alt" content="${m.immagineAlt}">`);
  cambia(`<meta name="twitter:image:alt" content="${base.immagineAlt}">`, `<meta name="twitter:image:alt" content="${m.immagineAlt}">`);
  return senzaRientro(soloRisorseVetrina(h));
}

// Il guscio di chi e' entrato (e della demo): tutto il pannello, senza lo
// script della vetrina che li' non ha niente da fare.
//
// Il pannello sceglie la lingua nel browser, quindi il piede in inglese e in
// spagnolo viaggia accanto a quello italiano, in un <template> per lingua fatto
// da pieDi: app.js lo mette al posto dell'italiano quando la lingua cambia.
export function guscioPannello(guscio) {
  let h = guscio;
  for (const riga of SOLO_VETRINA) {
    if (!h.includes(riga)) throw new Error(`pannello: non trovo ${riga} in index.html`);
    h = h.replace('  ' + riga + '\n', '').replace(riga, '');
  }
  const piedi = ['en', 'es'].map((l) => { const p = pieDi(l); return `<template id="pie-${l}">${p.mano}${p.pie}<div class="cookie-testo">${p.cookie}</div></template>`; }).join('');
  if (!h.includes('</body>')) throw new Error('pannello: non trovo </body> in index.html');
  return h.replace('</body>', `${piedi}\n</body>`);
}
