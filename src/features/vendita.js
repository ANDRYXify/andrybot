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
// il maiuscoletto dei generatori di scritte strane, e le lettere bianche nel
// quadrato o nel cerchio (🅰, 🅥): NFKC non le riporta alle lettere
[...'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘʀꜱᴛᴜᴠᴡʏᴢ'].forEach((c, i) => { SOSIA[c] = 'abcdefghijklmnoprstuvwyz'[i]; });
for (let i = 0; i < 26; i++) for (const base of [0x1F150, 0x1F170]) SOSIA[String.fromCodePoint(base + i)] = String.fromCharCode(97 + i);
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

// LE PAROLE DELLA MERCE SCRITTE STORTE: «v1ewers», «f0llowers», «vieewers»,
// «v.i.e.w.e.r.s». Si raddrizza solo la parola che, tolti cifre, segni in mezzo
// e doppie, e' proprio una di queste: il resto della frase non si tocca.
const DRITTE = ['viewer', 'viewers', 'follower', 'followers', 'cheap', 'spettatori', 'visualizzazioni', 'seguidores', 'espectadores', 'viewbot', 'viewbots'];
const CIFRE = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', $: 's', '@': 'a', '!': 'i', l: 'i' };
const ossatura = (p) => p.replace(/[._*|~-]/g, '').replace(/[013457$@!l]/g, (c) => CIFRE[c]).replace(/(.)\1+/g, '$1');
const OSSATURE = new Map(DRITTE.map((p) => [ossatura(p), p]));
const CIFRATA = /\b[a-z]+(?:[01345]+[a-z]+)+\b/g;
// una cifra dentro una parola capita (un nome, «mp3ha»); in due parole e' un modo di scrivere
const raddrizza = (t) => ((t.match(CIFRATA) || []).length >= 2 ? t.replace(CIFRATA, (p) => p.replace(/[01345]/g, (c) => CIFRE[c])) : t)
  .replace(/[a-z][a-z0-9$@!._*|~-]{3,40}[a-z0-9$]/g, (p) => OSSATURE.get(ossatura(p)) || p);

// I servizi che vendono viewer, follower e chat finti: il nome basta (con un
// discorso di vendita intorno, e' certo). «Viewbot» non e' un servizio: e' la
// parola con cui tutti ne parlano, e sta fra le cose vendute (COSA).
export const SERVIZI = /\b(streamb(?:oo|00)|bigfollows|streamrise|hitfollow|followerclub|viewerlabs|dogehype|streamboost|twitchboost|nezhna|streamlabz|smmpanel|smm ?panel|growtwitch|buyviewers|twitchviewers)\b/;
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
const COSA = /\b(viewers?|viewer ?bots?|viewbots?|follow ?bots?|followers?|follows|spettator[ei]|seguaci|seguidores|espectadores|iscritti|prime subs?|twitch prime|views|visualizzazioni|chatters|chat ?bots?|live viewers|real viewers)\b/;
// L'offerta in due misure. Vendere (compra, prezzo, sconto, «100% reali») e'
// gia' un'offerta; crescere (crescere, promuovere, boost) lo dice anche uno
// streamer piccolo che cerca amici, e da solo col suo Discord non e' vendita.
// (non «sale», che in italiano e' «il livello sale»)
const VENDE = /\b(buy|cheap|cheapest|price|prices|pricing|discount|offer|sell|selling|compra(re|te)?|economic[oi]|prezz[oi]|scont[oi]|offert[ae]|comprar|barat[oa]s?|precios?|ofertas?|100 ?% ?(real|reali|reales|safe)|real (and|&) active|guaranteed|garantit[oaie]|(?:instant|fast) delivery|consegna (?:immediata|rapida|veloce)|entrega (?:inmediata|rapida))\b/;
const SPINGE = /\b(promo|promotion|promote|promoting|boost|boosting|grow|growth|gain|promozione|promuov\w*|crescere|crescita|aumentare|promocion|crecer)\b/;
// CHI OFFRE PUBBLICO. Non serve la parola «compra»: chi vende spettatori parla in
// prima persona a chi trasmette («ti porto 100 viewer», «we can get you»), o
// mette in mostra la merce («real kick viewers fast»). Chi porta gente davvero la
// porta con un raid, e lo dice.
const OFFRE = /\b(?:i|we) (?:can |could |will |do |'?ll )?(?:help you|get you|bring you|give you|boost|grow|promote|offer|provide|sell|deliver)\b|\b(?:ti|vi|te|os) (?:porto|portiamo|offro|offriamo|garantisco|garantiamo|procuro|traigo|traemos|ofrezco|ofrecemos|garantizo|consigo)\b|\b(?:ti|te) (?:faccio|facciamo|aiutiamo a|hago|hacemos|ayudamos a) (?:crescere|arrivare|avere|crecer|llegar|tener)\b|\b(?:offriamo|vendiamo|forniamo|ofrecemos|vendemos)\b|\b(?:get|real|organic|active) (?:(?:real|live|active|more|kick|twitch) ){0,3}(?:viewers|followers|chatters)\b/;
// «se arrivi a 1000 follower ti offro una pizza»: una scommessa, non una vendita
const SCOMMESSA = /\b(?:se|quando|appena) (?:arriv|raggiung|fai|super|tocch)\w*|\b(?:if|when) (?:you|we) (?:hit|reach|win|pass)\b|\bsi (?:llegas|pasas)\b/;
const RAID = /\braid(?:s|o|iamo|are)?\b/;
// un prezzo scritto e' un'offerta quanto la parola «prezzo»
const COSTA = /(?:\b\d+(?:[.,]\d+)? ?(?:€|euro?s?\b|\$|usd\b|dollar[iso]*\b)|[€$] ?\d)/;
const CONTATTO = /\b(dm me|dm|(?:message|text|write|contact|add|reach) (?:me|us)|scriv(?:imi|ici|eteci)|contatta(?:mi|ci|teci)|chiedimi|mandami un messaggio|aggiungimi|escrib(?:eme|enos)|contacta(?:me|nos)|discord|telegram|whatsapp|wa\.me|t\.me|my bio|in bio|nel mio profilo|check my profile|my profile)\b/;
const COPIONE = /\b(i (just )?(noticed|came across|found|saw) your (channel|stream|content)|your (stream|channel|content) (is|looks) (great|awesome|amazing|nice)|you have (a lot of |great )?potential|small streamers?|ho notato il tuo canale|ho visto il tuo canale|hai (del |molto )?potenziale|tu canal tiene potencial|vi tu canal|(wanna|want to) (become|be) famous|vuoi diventare famos[oa]|quieres ser famos[oa])\b/;

// IL CARTELLO. Chi spamma non fa un discorso: scrive un'insegna («Cheap viewers
// on u.to/abc», «vendo visualizzazioni kick», «500 viewers = 10$»). Qui conta
// come stanno vicine le parole, non quali ci sono: «compri i follower?» ha le
// stesse e non e' un'insegna.
const MERCE = '(?:viewers?|viewer ?bots?|viewbots?|followers?|spettatori|seguaci|seguidores|espectadores|iscritti|subscribers|views|visualizzazioni|visualizaciones|chatters|chat ?bots?)';
// quello che puo' stare fra l'aggettivo e la merce, o fra una merce e l'altra
const FRA = `(?:(?:kick|twitch|youtube|live|real|reali|active|attivi|chat|bots?|online|and|e|y|di|de|for|per|para|,|&|\\+|/|${MERCE}) ?){0,4}`;
const PREZZO = '(?:\\d+(?:[.,]\\d+)? ?(?:€|euro?s?\\b|\\$|usd\\b|dollar[iso]*\\b)|[€$] ?\\d)';
const ECONOMICO = '(?:(?:very |so )?cheap(?:est)?|low ?cost|low prices?|economic[ohei]+|scontat[oaie]|barat[oa]s?|a (?:poco|basso|buon) prezzo|a prezz[oi] bass[oi]|prezzi bassi|a pagamento|for sale|on sale|in vendita|en venta|-? ?\\d+ ?%)';
const CARTELLO = new RegExp([
  `\\b(?:cheap(?:est)?|low ?cost|economic[ohei]+|scontat[oaie]|barat[oa]s?) ${FRA}${MERCE}\\b`,
  `\\b${MERCE} ${FRA}${ECONOMICO}`,
  `\\b(?:vendo|vendiamo|vendemos|(?:i|we) sell|(?:i'?m |we'?re )?selling) ${FRA}${MERCE}\\b`,
  `\\b(?:servizi[oa]?|servicio|service|pann?ello|panel|pacchett[oi]|packages?|packs?|paquetes?) (?:(?:di|da|de|of|con|with) )?(?:\\d+ )?${FRA}${MERCE}\\b`,
  `\\b${FRA}${MERCE} (?:services?|servizio|panel|packages?|packs?)\\b`,
  `\\b(?:best|top) (?:place|site|website|shop|service) (?:for|to (?:get|buy)) ${FRA}${MERCE}\\b`,
  `\\b(?:free|gratis|gratuit[oaie]) ${FRA}${MERCE}\\b|\\b${MERCE}\\b[^.!?]{0,30}\\b(?:trial|free test|prova gratuita|prueba gratis)\\b|\\b(?:free (?:trial|test)|prova gratuita|prueba gratis)\\b[^.!?]{0,30}\\b${MERCE}\\b`,
].join('|'));
// e quella col prezzo, che in una chat ha anche il torneo o il gioco da regalare
const PREZZATA = new RegExp([
  `\\d ?k? ${FRA}${MERCE} ?(?:[=:x-]|a partire da|starting at|for|per|por|at|a|da|from|solo|only)? ?(?:only |solo )?${PREZZO}`,
  `\\b${MERCE} ${FRA}(?:(?:tuo|tua|your|tu|la|il|live|diretta|canale|channel|stream|directo) ){0,3}(?:a partire |starting |a partir )?(?:da|from|de|desde|only|solo) ${PREZZO}`,
  `${PREZZO} ?(?:=|for|per|por|x) ?\\d+ ?k? ${FRA}${MERCE}\\b`,
].join('|'));
const ALTRI_SOLDI = /\b(?:torneo|estrazion\w*|concorso|montepremi|giveaway|premi\w*|tournament|skin|key|gioc\w*|games?|merch|pass|pizza|regal\w*|tier|subs?|abbona\w*|bits?|dona\w*|1v1)\b/;
// la merce lodata o offerta: da sola la dice chiunque («best viewers ever»), con
// un posto dove andare no
const LODATA = new RegExp(`\\b(?:best|top|real|genuine|quality|instant|fast|active|organic|get|buy|buying|compra|migliori|mejores) (?:some |more |your )?${FRA}${MERCE}\\b|\\b${MERCE} ${FRA}(?:reali|veri|reales)\\b`);
const AGGANCIO = new RegExp(`\\b(?:need|want|tired of|(?:hai|have|tienes|got) (?:poch[ie]|few|low|pocos)|looking for|hai bisogno di|ti servono|vuoi|volete|cerchi|cercate|necesitas|quieres|buscas) (?:(?:more|some|to get|to have|piu|altri|mas|di|dei) ){0,3}${FRA}${MERCE}\\b`);
// «vuoi viewer per la partita? aggiungimi»: cerca compagni di gioco
const GIOCO = /\b(?:gioc\w+|play\w*|partit[ae]|squadra|team|insieme|together|match|jugar|amici|friends)\b/;
const PER_TE = new RegExp(`\\b(?:for|per|para) (?:(?:your|small|kick|twitch|la tua|il tuo|tu) )?(?:kick|twitch|streams?|streamers?|channels?|live|diretta|canale?|directo)\\b|\\b(?:kick|twitch) ${FRA}${MERCE}\\b|\\b${MERCE} (?:bots? )?(?:kick|twitch)\\b`);
const TRAGUARDO = /\b(?:reach|get|become|hit|raggiung\w+|divent\w+|affiliate in \d|partner in \d|for|program|arriv\w+)\b.{0,20}\b(?:affiliat\w*|partner(?:ship)?|homepage|(?:front|first) page|prima pagina)\b|\b(?:affiliat\w*|partner) (?:program|in \d|fast)\b/;
// I segni di chi ha qualcosa da piazzare. Uno lo dice chiunque; due, accanto alla
// merce, in una riga di uno sconosciuto che non parla di se', fanno un annuncio.
const PIAZZA = [
  new RegExp(PREZZO),
  /\b(?:free|gratis|gratuit[oaie]|trial|discount|sconto|descuento|coupon|promo(?:zione)?|order|ordine)\b/,
  /\b(?:al (?:mese|giorno|mes|dia)|(?:per|a|\/) ?(?:month|day|hour)|all'ora|\d+ (?:hours?|ore?|minut\w+) (?:free|gratis)|attivazione|activation|24 ?\/ ?7|daily)\b/,
  new RegExp(`\\+ ?\\d+ ${FRA}${MERCE}\\b|\\b\\d+ ?\\+ ${FRA}${MERCE}\\b`),
];
const DI_SE = /\b(?:io|i|i'?m|my|me|mi|mio|mia|ho|sono|siamo|faccio|facciamo|hai|sei|you(?:'?re)?|our stream|stasera|tonight|oggi|today)\b/;
// chi parla per una ditta («aumentiamo i tuoi spettatori»)
const DITTA = /\b(?:aumentiamo|incrementiamo|potenziamo|moltiplichiamo|aumentamos|subimos|we (?:increase|raise|multiply)) (?:i |il |la |le )?(?:tuoi|tuo|tua|tue|vostri|tus?|your)\b/;
const PER = new RegExp('\\b(?:for|per|para) (?:(?:your|small|la tua|il tuo|tu) )?(?:kick|twitch)\\b|\\b(?:for your|per la tua|per il tuo|para tu) \\w+');
const NOI = /\b(?:we (?:can )?help|(?:our|we have) (?:real |live |active )?viewers|abbiamo (?:viewer|spettatori) (?:attivi|reali|veri)|con noi|i nostri (?:viewer|spettatori)|possiamo aiutarti|te ayudamos)\b/;

// DOVE MANDA. Un indirizzo vero non e' travestito, e finche' si guardavano solo
// quelli travestiti il piu' semplice passava. I siti di tutti (le piattaforme,
// chi conta gli spettatori) non sono una destinazione, e una chat nemmeno.
const LINK = /(?:https?:\/\/|www\.)\S+|\b(?:[a-z0-9][a-z0-9-]{0,62}\.){1,5}(?:(?:com|net|org|ru|tv|gg|xyz|shop|store|site|online|top|pro|club|info|biz|cc|ga|ly|to)\b(?:\/\S*)?|[a-z]{2,10}\/\S+)|\b[a-z0-9-]*(?:view|follow|smm|grow|boost|kick|twitch)[a-z0-9-]*\.[a-z]{2,10}\b/g;
const DI_TUTTI = /(?:^|\.)(?:twitch\.tv|kick\.com|youtube\.com|youtu\.be|twitchtracker\.com|streamscharts\.com|sullygnome\.com|socialblade\.com|kicktracker\.\w+|kickstats\.\w+|viewerstats\.com|streamelements\.com|streamlabs\.com|instagram\.com|tiktok\.com|facebook\.com|x\.com|twitter\.com|reddit\.com|google\.\w+|wikipedia\.org|steampowered\.com|spotify\.com|discord\.(?:gg|com)|t\.me|wa\.me|socialbot\.live|andryxify\.it)$/;
const CHAT_DI = /\b(?:discord\.gg|discord\.com\/invite|t\.me|wa\.me)\b/;
const ACCORCIATO = /^(?:u\.to|bit\.ly|t\.ly|tinyurl\.com|cutt\.ly|is\.gd|goo\.su|clck\.ru|rb\.gy|shorturl\.at|linktr\.ee|vk\.cc)$/;
const hostDi = (l) => l.replace(/^https?:\/\//, '').replace(/^www\./, '').split(/[/?#:]/)[0].replace(/\.+$/, '');
// il nome del negozio dice da solo cosa vende («kickviews», «viewerz», «smmkings»)
const NEGOZIO = /(?<!re|pre|inter|over)view|follow|smm|spettator|seguidor|(?:boost|grow).*(?:kick|twitch|stream|gram)|(?:kick|twitch|stream).*(?:boost|grow)/;
// un indirizzo col solo punto staccato («streamhub .shop»)
const STACCATO = /\b[a-z0-9][a-z0-9-]{3,} \.(?:shop|store|site|online|top|pro|live|club|info|io|gg|me|tv)\b/;
const INSEGNA = /(?:^|[^a-z])(?:(?:kick|twitch|stream|viewers?|buy|cheap|get|ez|my|top|boost)-?(?:boost(?:er)?|views?|viewz|viewers?|grow(?:th)?|rise|hype|follows?|followers?)[a-z]{0,3}|view(?:er)?z|smm[a-z]{3,})(?![a-z])/;

// CHI NE PARLA NON VENDE: racconta, si lamenta, ci ride, chiede. «Not a scam» e
// «no bots» invece li scrive proprio chi vende, e non contano come lamentela.
const GARANZIA = /\b(?:no|not|non|zero|without|senza|sin|100%)(?: (?:a|e|sono|un[ao]?|es))? (?:scam|bots?|fakes?|spam|ban|truffa|finti|estafa)\b/g;
const NE_PARLA = /\b(?:spam\w*|scam\w*|truff\w*|estafa\w*|report\w*|segnal\w*|ban|bann\w*|fake|fint[ioae]|falsos?|odi[oa]|hate|schif\w*|assurd\w*|trist\w*|ridicol\w*|vergogn\w*|sfigat\w*|illegal\w*|contro|against|basta|stop|sti|ste|those|these|ogni volta|donat\w*|dono|they|he|she|someone|somebody|qualcuno|tizio|quell[ioa]|chi (?:compra|vende|usa)|mi (?:ha|hanno|scriv\w+|arriv\w+|offr\w+)|ti (?:danno|vendono|offrono)|i saw (?!your)|ho visto (?!il tuo|la tua|che)|(?:non|mai|never|don'?t|nunca) (?:\w+ ){0,2}(?:vend\w*|sell\w*|compr\w*|buy\w*))\b|\b(?:a?(?:ha){2,}h?|l+o+l+|lmao|xd+|(?:ja){2,}|kek\w*|lul)\b|[😂🤣]/u;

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

const neParla = (t) => NE_PARLA.test(t.replace(GARANZIA, ' '));

// Il cartello di chi vende pubblico: due segni diversi vicini alla merce, mai uno
// solo. Certo da chi e' appena arrivato; da chi c'era gia' si toglie e basta.
// L'insegna da sola («cheap viewers», senza dire dove) e' un sospetto, e una
// domanda non lo e' mai.
function cartello(t, { primo, cosa: detta, vende, spinge, offre, contatto, senzaPunto, dominio }) {
  if (RAID.test(t) || neParla(t)) return null;
  const link = (t.match(LINK) || []).map(hostDi).filter((h) => h && !DI_TUTTI.test(h));
  const nome = INSEGNA.exec(t)?.[0] || '';
  const negozio = !!nome || link.some((h) => NEGOZIO.test(h) || ACCORCIATO.test(h));
  // il nome del negozio puo' essere tutta la merce che dice: «kickviewers .pro»
  const cosa = detta || /viewers?|followers?/.test(link.join(' ') + (STACCATO.test(t) ? nome : ''));
  const chat = contatto || CHAT_DI.test(t);
  const dove = link.length > 0 || dominio || senzaPunto || !!nome || STACCATO.test(t);
  const aggancio = AGGANCIO.test(t) && !GIOCO.test(t);
  const traguardo = TRAGUARDO.test(t), noi = offre || NOI.test(t);
  if (!cosa) return primo && traguardo && noi && chat ? { livello: 'probabile', motivi: ['promette l\'affiliazione'] } : null;
  const insegna = CARTELLO.test(t) || (PREZZATA.test(t) && !ALTRI_SOLDI.test(t)), lodata = LODATA.test(t), perTe = PER_TE.test(t);
  const motivi = [insegna && 'insegna di chi vende pubblico', dove && 'manda su un altro sito', (insegna || aggancio || noi) && chat && 'lascia il contatto'].filter(Boolean);
  const forte = (insegna && (dove || chat || perTe || spinge))
    || (dove && (vende || spinge || offre || (lodata && negozio)))
    || (negozio && perTe)
    || (aggancio && dove)
    || (noi && chat && (aggancio || traguardo || perTe));
  if (forte) return { livello: primo ? 'certo' : 'probabile', motivi };
  const segni = PIAZZA.filter((r) => r.test(t)).length + [link.length || nome, chat, vende, spinge, perTe].filter(Boolean).length;
  // l'esca senza dire che vende: si toglie, e il castigo arriva se insiste
  if (aggancio && chat) return { livello: 'probabile', motivi };
  if (!primo || t.includes('?')) return null;
  if (insegna || negozio || DITTA.test(t) || (offre && vende) || (segni >= 2 && !DI_SE.test(t.replace(LINK, ' ')) && !ALTRI_SOLDI.test(t)) || (lodata && (link.length || PER.test(t))) || (vende && perTe) || (traguardo && (noi || vende || (lodata && perTe)))) {
    return { livello: 'probabile', motivi: motivi.length ? motivi : ['offre pubblico'] };
  }
  return null;
}

// → { punti, motivi, livello: 'certo' | 'probabile' | '', tipo?: 'viewer' | 'pubblicita' }
// `primo`: chi scrive e' appena arrivato nel canale; `prima`: le sue righe di
// prima (features/esordienti.js); `servizi`: i nomi in piu' dello streamer, che
// valgono come quelli dell'elenco.
export function giudicaVendita(testo, { primo = false, servizi = [], prima = [] } = {}) {
  const t = raddrizza(senzaTravestimento(testo));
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
  const offre = cosa && OFFRE.test(t) && !RAID.test(t) && !SCOMMESSA.test(t), costa = offre && COSTA.test(t);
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
  //  · il cartello (sopra): «cheap viewers on u.to/abc», «500 viewers = 10$».
  const forti = dominio + servizio + spazi;
  const indirizzo = forti > 0 || senzaPunto;
  const pubblicita = (annuncio && (indirizzo || disdetta)) || (disdetta && (offerta || indirizzo)) ? 'certo'
    : disdetta || (annuncio && (sempre || etichetta)) ? 'probabile' : '';
  const insegna = cartello(t, { primo, cosa, vende, spinge, offre, contatto, senzaPunto: qui.senzaPunto, dominio });
  if (insegna) { punti += insegna.livello === 'certo' ? 60 : 40; motivi.push(...insegna.motivi); }
  // «streamboo vende viewer finti» e' un racconto: da chi e' di casa resta, da
  // uno sconosciuto si toglie senza castigo. Come la domanda di chi e' di casa,
  // se l'indirizzo travestito non c'e'.
  const racconto = neParla(t) || (!primo && !dominio && t.includes('?'));
  const livello = insegna?.livello === 'certo' || pubblicita === 'certo' || (forti && discorso.length && !racconto) || (cosa && vende && contatto && (copione || primo)) || (offre && (contatto || costa) && primo) || (cosa && spinge && contatto && copione) ? 'certo'
    : insegna || pubblicita || (forti >= 2 && !racconto) || (forti && discorso.length && primo) || (cosa && vende && contatto) || (offre && (contatto || costa || (spinge && primo))) || (cosa && spinge && contatto && primo) || (contatto && copione && (cosa || offerta)) ? 'probabile' : '';
  return { punti, motivi, livello, ...(livello ? { tipo: cosa || servizio ? 'viewer' : 'pubblicita' } : {}) };
}
