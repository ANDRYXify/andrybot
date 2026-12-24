// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// IL BOT DEI CONSIGLI (docs/SCUDO.md, «Il bot dei consigli: chi vende viewer e
// follower»). Puro: un testo e il suo contesto → un punteggio coi motivi.
//
// Il bot dei consigli scrive messaggi puliti per la forma (niente link vero,
// niente maiuscole, niente flood): quello che lo tradisce e' il CONTENUTO. Gli
// indizi da soli non bastano — «quanti viewer fai?» e' una domanda normale —,
// insieme si'. Prima si toglie il travestimento, poi si contano.

// Lettere di altri alfabeti che a occhio sembrano latine: il travestimento
// classico per far passare «vіewers» (con la і ucraina) da un filtro di parole.
const SOSIA = {
  а: 'a', в: 'b', е: 'e', ё: 'e', к: 'k', м: 'm', н: 'h', о: 'o', р: 'p', с: 'c', т: 't', у: 'y', х: 'x', і: 'i', ї: 'i', ј: 'j', ѕ: 's', ԁ: 'd', ɡ: 'g', ʏ: 'y',
  α: 'a', ε: 'e', ι: 'i', κ: 'k', ν: 'v', ο: 'o', ρ: 'p', τ: 't', υ: 'u', χ: 'x',
};
// Il testo come lo leggerebbe una persona: minuscolo, senza accenti, senza
// invisibili, coi sosia rimessi a posto e le lettere staccate riattaccate
// («s t r e a m b o o» → «streamboo»).
export function senzaTravestimento(testo) {
  let t = String(testo || '').normalize('NFKC').toLowerCase();
  t = t.replace(/[​-‏⁠-⁤﻿­]/g, '');
  t = [...t].map((c) => SOSIA[c] || c).join('');
  t = t.normalize('NFD').replace(/[̀-ͯ]/g, '');
  t = t.replace(/\b(?:[a-z0-9] ){4,}[a-z0-9]\b/g, (m) => m.replace(/ /g, ''));
  return t.replace(/\s+/g, ' ').trim();
}

// I servizi che vendono viewer, follower e chat finti: il nome basta (con un
// discorso di vendita intorno, e' certo).
export const SERVIZI = /\b(streamboo|bigfollows|streamrise|hitfollow|followerclub|viewerlabs|dogehype|streamboost|twitchboost|viewbot(?:ting)?|viewerbot|followbot|nezhna|streamlabz|smmpanel|smm ?panel|growtwitch|buyviewers|twitchviewers)\b/;
// Un dominio travestito: il punto scritto in un altro modo, o con spazi
// intorno, che e' l'unico modo di far passare un indirizzo da un filtro dei link.
// Col punto scritto a parole o fra parentesi vale ogni finale; col punto vero
// staccato da uno spazio solo i finali che in una frase non ci sono: «finito.
// com'e'?», «basta. io vado», «che partita. gg» sono punteggiatura, non indirizzi.
const FINALI = 'com|net|org|ru|xyz|shop|store|site|online|top|pro|io|gg|me|cc|biz|tv|live|club|vip|fun|space|website|app';
const FINALI_NETTI = 'com|net|org|ru|xyz|cc|biz';
const DOPO = "(?![a-z0-9'’])";
const TRAVESTITO = new RegExp(`\\b[a-z0-9][a-z0-9-]{2,}(?:\\s*(?:\\(\\s*(?:\\.|dot|punto)\\s*\\)|\\[\\s*(?:\\.|dot|punto)\\s*\\]|\\{\\s*(?:\\.|dot)\\s*\\})\\s*|\\s(?:dot|punto|punkt)\\s|\\s*。\\s*)(?:${FINALI})${DOPO}|\\b[a-z0-9][a-z0-9-]{2,}(?:\\s\\.\\s?|\\.\\s)(?:${FINALI_NETTI})${DOPO}`);
// «.it» staccato vale solo in fondo: in inglese «that stream . it was» e' una frase.
const IT_IN_FONDO = /\b[a-z0-9][a-z0-9-]{2,}\s\.\s?it(?=\s*(?:$|[/)!]))/;
const TOGLI_SPAZI = /\b(remove|delete|without|no) (the )?spaces?\b|\btogli(endo)? (gli |lo )?spazi\b|\bsenza (gli )?spazi\b|\b(quita|sin) (los )?espacios\b/;

// Le parti di un discorso di vendita, in italiano, inglese e spagnolo.
// (non «prime» da solo, che in italiano e' «le prime volte»)
const COSA = /\b(viewers?|viewer ?bots?|followers?|follows|spettator[ei]|seguaci|seguidores|espectadores|iscritti|prime subs?|twitch prime|views|visualizzazioni|chatters|chat ?bots?|live viewers|real viewers)\b/;
// L'offerta in due misure. Vendere (compra, prezzo, sconto, «100% reali») e'
// gia' un'offerta; crescere (crescere, promuovere, boost) lo dice anche uno
// streamer piccolo che cerca amici, e da solo col suo Discord non e' vendita.
// (non «sale», che in italiano e' «il livello sale»)
const VENDE = /\b(buy|cheap|cheapest|price|prices|pricing|discount|offer|sell|selling|compra(re|te)?|economic[oi]|prezz[oi]|scont[oi]|offert[ae]|comprar|barat[oa]s?|precios?|ofertas?|100 ?% ?(real|reali|reales|safe)|real (and|&) active|guaranteed|garantit[oi])\b/;
const SPINGE = /\b(promo|promotion|promote|promoting|boost|boosting|grow|growth|gain|promozione|promuov\w*|crescere|crescita|aumentare|promocion|crecer)\b/;
// CHI OFFRE PUBBLICO. Non serve la parola «compra»: chi vende spettatori parla in
// prima persona a chi trasmette («ti porto 100 viewer», «we can get you»), o
// mette in mostra la merce («real kick viewers fast»). Chi porta gente davvero la
// porta con un raid, e lo dice.
const OFFRE = /\b(?:i|we) (?:can |could |will |do |'?ll )?(?:help you|get you|bring you|give you|boost|grow|promote|offer|provide|sell|deliver)\b|\b(?:ti|vi|te|os) (?:porto|portiamo|offro|offriamo|garantisco|garantiamo|procuro|traigo|traemos|ofrezco|ofrecemos|garantizo|consigo)\b|\b(?:ti|te) (?:faccio|facciamo|aiutiamo a|hago|hacemos|ayudamos a) (?:crescere|arrivare|avere|crecer|llegar|tener)\b|\b(?:offriamo|vendiamo|forniamo|ofrecemos|vendemos)\b|\b(?:get|real|organic|active) (?:(?:real|live|active|more|kick|twitch) ){0,3}(?:viewers|followers|chatters)\b/;
const RAID = /\braid(?:s|o|iamo|are)?\b/;
// un prezzo scritto e' un'offerta quanto la parola «prezzo»
const COSTA = /(?:\b\d+(?:[.,]\d+)? ?(?:€|euro?s?\b|\$|usd\b|dollar[iso]*\b)|[€$] ?\d)/;
const CONTATTO = /\b(dm me|dm|message me|text me|write me|contact me|add me|reach me|scrivimi|contattami|mandami un messaggio|aggiungimi|escribeme|contactame|discord|telegram|whatsapp|wa\.me|t\.me|my bio|in bio|nel mio profilo|check my profile|my profile)\b/;
const COPIONE = /\b(i (just )?(noticed|came across|found|saw) your (channel|stream|content)|your (stream|channel|content) (is|looks) (great|awesome|amazing|nice)|you have (a lot of |great )?potential|small streamers?|ho notato il tuo canale|ho visto il tuo canale|hai (del |molto )?potenziale|tu canal tiene potencial|vi tu canal|(wanna|want to) (become|be) famous|vuoi diventare famos[oa]|quieres ser famos[oa])\b/;

// LA PUBBLICITA' DI UN SERVIZIO. Non vende viewer: propone un altro bot, un'IA,
// «la tua chat viva 24 ore su 24». Le parole sono quelle di tutti, quindi
// contano solo da chi e' appena arrivato (`primo`), e qui si guarda come parla:
//  · la disdetta («per non ricevere piu' messaggi scrivi X»): la scrive chi
//    manda messaggi in serie, mai una persona che chiacchiera;
//  · l'annuncio: «il nostro servizio… la tua chat», «rendi la tua live … con X»;
//  · l'indirizzo senza punto, fra virgolette o dopo «con»: «"Bot Tale com"».
const DI_COSA = '(?:messag|messaggi|mensaj|ads?\\b|advert|promo|notif|receiv|spam|pubblicit|publicidad|annunc|anunci)';
const SCRIVI = '(?:type|write|send|say|reply|text|scrivi|digita|rispondi|invia|manda|escribe|envia|responde|teclea)';
const SMETTI = '(?:to (?:stop|disable|turn off|no longer|not)|per (?:non (?:piu )?ricever\\w*|smettere|disattivar\\w*|bloccar\\w*|fermar\\w*)|para (?:no (?:mas )?recibir|dejar de|desactivar|cancelar|parar))';
const LASCIA = '(?:to (?:unsubscribe|opt[- ]?out)|per disiscriver\\w*|para (?:darte|darse) de baja)';
// dentro la stessa frase; un «!» attaccato a una parola e' un comando, non la fine
const F = '(?:[^.!?]|!(?=[a-z0-9]))';
const DISDETTA = new RegExp(`\\b${SMETTI}\\b${F}{0,40}${DI_COSA}${F}{0,30}\\b${SCRIVI}\\b|\\b${SCRIVI}\\b${F}{0,30}\\b${SMETTI}\\b${F}{0,40}${DI_COSA}|\\b${LASCIA}\\b${F}{0,30}\\b${SCRIVI}\\b|\\b${SCRIVI}\\b${F}{0,30}\\b${LASCIA}\\b`);
const NOSTRO = /\bour (?:[a-z0-9-]+ ){0,3}(?:service|bot|tool|platform|software|agency|team|system|app)s?\b|\bil nostro (?:[a-z0-9-]+ ){0,2}(?:servizio|bot|strumento|sistema|software|team)\b|\bla nostra (?:[a-z0-9-]+ ){0,2}(?:piattaforma|app|agenzia|ia)\b|\bnuestr[oa] (?:[a-z0-9-]+ ){0,2}(?:servicio|bot|herramienta|plataforma|sistema|app|agencia|equipo|ia)\b/;
const TUO = /\byour (?:[a-z0-9-]+ ){0,2}(?:streams?|chat|channel|viewers|audience|community|live|content)\b|\b(?:la|il|nella|nel|alla|al|della|del) tu[ao] (?:[a-z0-9-]+ ){0,2}(?:live|diretta|chat|canale|stream|pubblico|community)\b|\btu (?:[a-z0-9-]+ ){0,2}(?:directo|chat|canal|stream|comunidad|audiencia)\b/;
const SLANCIO = /\b(?:make|take|turn|bring|keep|upgrade|level up|power|supercharge) your (?:stream|chat|channel|live|content|community)\b[^.!?]{0,40}\b(?:with|using|on|at)\b|\b(?:rendi|porta|trasforma|fai|accendi|potenzia) (?:la tua (?:live|diretta|chat|community)|il tuo (?:canale|stream))\b[^.!?]{0,40}\bcon\b|\b(?:haz|lleva|convierte|potencia|mejora) tu (?:directo|chat|canal|stream|comunidad)\b[^.!?]{0,40}\bcon\b/;
// (prima di «com» sta un nome, mai un articolo: «gli amici del com» non e' un indirizzo)
const SENZA_PUNTO = /["'«“”*_`]\s*[a-z0-9][a-z0-9-]*(?: [a-z0-9-]+){0,3}(?<! (?:il|lo|la|i|di|del|dal|al|sul|nel|un|the|a|an|of|my|your|el|los|de|mi|tu)) (?:com|net|org|ru|xyz|cc|biz)\s*["'»“”*_`]|\b(?:with|on|at|via|visit|try|use|from|su|con|usa|prova|visita|en|desde) (?:[a-z0-9-]+ ){0,2}(?!(?:il|lo|la|i|di|del|dal|al|sul|nel|un|the|a|an|of|my|your|el|los|de|mi|tu) )[a-z0-9-]+ (?:com|net|org|xyz)(?=\s*(?:$|[.!?,)]|@[0-9a-f]{6}\b))/;
const SEMPRE = /\b24 ?\/ ?7\b|\b24 ?h\b|\b24 ore su 24\b|\b24 horas\b|\balways (?:online|active|alive)\b|\bsempre (?:online|attiv[oaie])\b|\bsiempre (?:activ[oa]s?|online)\b/;
// una menzione fatta di cifre e lettere a caso: serve a sembrare ogni volta un messaggio nuovo
const ETICHETTA = /@(?=[0-9a-f]*[0-9])(?=[0-9a-f]*[a-f])[0-9a-f]{6}\b/;

// I nomi che aggiunge lo streamer (ne nascono di nuovi ogni mese): lettere,
// cifre e trattini, letti come il testo, cioe' senza travestimento. Nient'altro
// passa, quindi il nome entra in un'espressione cosi' com'e'.
export const nomeServizio = (n) => senzaTravestimento(n).replace(/[^a-z0-9-]/g, '');
const SERVIZIO_MIN = 3, SERVIZIO_MAX = 40;
export const servizioValido = (n) => n.length >= SERVIZIO_MIN && n.length <= SERVIZIO_MAX;

// Gli indizi di pubblicita' di UNA riga. Si cercano riga per riga anche quando
// si giudica un discorso: due mezze frasi di due messaggi non fanno una frase.
const annunci = (t) => ({
  disdetta: DISDETTA.test(t), annuncio: SLANCIO.test(t) || (NOSTRO.test(t) && TUO.test(t)),
  senzaPunto: SENZA_PUNTO.test(t), sempre: SEMPRE.test(t), etichetta: ETICHETTA.test(t),
});

// → { punti, motivi, livello: 'certo' | 'probabile' | '', tipo?: 'viewer' | 'pubblicita' }
// `primo`: chi scrive e' appena arrivato nel canale; `prima`: le sue righe di
// prima (features/esordienti.js); `servizi`: i nomi in piu' dello streamer, che
// valgono come quelli dell'elenco.
export function giudicaVendita(testo, { primo = false, servizi = [], prima = [] } = {}) {
  const t = senzaTravestimento(testo);
  const motivi = [];
  let punti = 0;
  const suoi = (Array.isArray(servizi) ? servizi : []).map(nomeServizio).filter(servizioValido);
  // gli indizi di pubblicita', se questa riga ne porta uno: con quelli delle
  // sue righe di prima
  const qui = annunci(t), porta = primo && (qui.disdetta || qui.annuncio || qui.senzaPunto);
  const righe = porta ? [qui, ...prima.map((r) => annunci(senzaTravestimento(r)))] : [];
  const una = (...k) => righe.some((r) => k.every((x) => r[x]));
  const disdetta = una('disdetta'), annuncio = una('annuncio'), senzaPunto = una('senzaPunto');
  // questi due, da soli, li scrive chiunque: valgono solo nella riga dell'annuncio
  const sempre = una('annuncio', 'sempre'), etichetta = una('annuncio', 'etichetta');
  const dominio = TRAVESTITO.test(t) || IT_IN_FONDO.test(t), spazi = TOGLI_SPAZI.test(t);
  const servizio = SERVIZI.test(t) || suoi.some((n) => new RegExp(`(?<![a-z0-9])${n}(?![a-z0-9])`).test(t));
  const cosa = COSA.test(t), vende = VENDE.test(t), spinge = SPINGE.test(t), contatto = CONTATTO.test(t), copione = COPIONE.test(t);
  const offre = cosa && OFFRE.test(t) && !RAID.test(t), costa = offre && COSTA.test(t);
  const offerta = vende || spinge || offre;
  if (dominio) { punti += 60; motivi.push('indirizzo travestito'); }
  if (spazi) { punti += 40; motivi.push('«togli gli spazi»'); }
  if (servizio) { punti += 60; motivi.push('servizio che vende viewer'); }
  const discorso = [cosa && 'cosa vende', offerta && 'offerta', contatto && 'contatto'].filter(Boolean);
  if (cosa && vende) punti += 40; else if (cosa && spinge) punti += 20;
  if (offre) { punti += costa ? 45 : 25; motivi.push(costa ? 'offre pubblico a pagamento' : 'offre pubblico'); }
  if (cosa && contatto) punti += 30;
  if (offerta && contatto) punti += 25;
  if (discorso.length >= 2) motivi.push('discorso di vendita (' + discorso.join(', ') + ')');
  if (copione && discorso.length) { punti += 15; motivi.push('complimenti da copione'); }
  if (disdetta) { punti += 60; motivi.push('«per non ricevere più messaggi scrivi…»'); }
  if (annuncio) { punti += 40; motivi.push('annuncio di un servizio'); }
  if (annuncio && senzaPunto) { punti += 40; motivi.push('indirizzo scritto senza il punto'); }
  if (annuncio && sempre) { punti += 10; motivi.push('«sempre acceso»'); }
  if (annuncio && etichetta) { punti += 10; motivi.push('etichetta da macchina'); }
  if (primo && punti > 0) { punti += 15; motivi.push('appena arrivato nel canale'); }
  // La decisione non e' una somma (i punti servono al registro): sono
  // combinazioni scritte, ognuna con la sua ragione.
  //  · certo: un indizio forte (dominio travestito, servizio noto, «togli gli
  //    spazi») dentro un discorso di vendita; o chi vende qualcosa, lascia il
  //    contatto e arriva col copione o al primo messaggio; o chi spinge a
  //    crescere, lascia il contatto e recita il copione.
  //  · probabile (si toglie, nessun castigo): due indizi forti senza discorso
  //    (un indirizzo travestito di un servizio noto e' una pubblicita'); chi
  //    vende e lascia il contatto; chi spinge e lascia il contatto al primo
  //    messaggio; contatto e copione con un pezzo di discorso.
  //  · chi offre pubblico in prima persona: certo se e' appena arrivato e lascia
  //    il contatto o dice quanto costa; probabile da chi c'era gia', o se al primo
  //    messaggio promette solo di far crescere il canale.
  //  · la pubblicita' di un servizio, solo da chi e' appena arrivato e sommando
  //    le sue righe: certa se l'annuncio ha un indirizzo o la disdetta, o se la
  //    disdetta sta accanto a un'offerta; probabile la disdetta da sola, o
  //    l'annuncio di qualcosa di sempre acceso. A far scattare e' una riga che
  //    porta un indizio, mai quella innocua scritta dopo.
  //  · niente: un indizio forte da solo («lol. com si fa?» e' scritto male,
  //    non e' un indirizzo da togliere con un'accusa di vendita), e ogni
  //    domanda: «come faccio a crescere di follower?», «quanti viewer fai?».
  const forti = dominio + servizio + spazi;
  const indirizzo = forti > 0 || senzaPunto;
  const pubblicita = (annuncio && (indirizzo || disdetta)) || (disdetta && (offerta || indirizzo)) ? 'certo'
    : disdetta || (annuncio && (sempre || etichetta)) ? 'probabile' : '';
  const livello = pubblicita === 'certo' || (forti && discorso.length) || (cosa && vende && contatto && (copione || primo)) || (offre && (contatto || costa) && primo) || (cosa && spinge && contatto && copione) ? 'certo'
    : pubblicita || forti >= 2 || (cosa && vende && contatto) || (offre && (contatto || costa || (spinge && primo))) || (cosa && spinge && contatto && primo) || (contatto && copione && (cosa || offerta)) ? 'probabile' : '';
  return { punti, motivi, livello, ...(livello ? { tipo: cosa || servizio ? 'viewer' : 'pubblicita' } : {}) };
}
