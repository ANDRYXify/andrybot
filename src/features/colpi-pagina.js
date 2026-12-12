// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA PAGINA DEI COLPI (docs/COLPI.md, «La pagina»): la diretta del canale, uno
// strato di mira grande come il quadro dell'overlay, il listino e i tre modi di
// pagare. Il server disegna il guscio vestito come la pagina link dello
// streamer; i dati vivi (listino, zone, stato della mira) li chiede la pagina
// (/pagina-colpo.js). Le parole sono nella lingua di chi la apre, fra le tre
// del sito, e arrivano alla pagina in un attributo: niente script in linea.
import { renderLinkPage, domini, conParent } from './linkpagina.js';

export const LINGUE = ['it', 'en', 'es'];
export const linguaDi = (acceptLanguage) => String(acceptLanguage || '').toLowerCase().split(',').map((x) => x.trim().slice(0, 2)).find((x) => LINGUE.includes(x)) || 'it';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Le parole. {nome}, {n}, {codice}, {premio}, {canale} si riempiono in pagina.
export const T = {
  it: {
    carico: 'Un attimo…', pausaStato: 'In pausa', nonRiceve: 'Non riceve {tanti} adesso',
    schedaCompra: 'Compra', schedaMiei: 'I tuoi {tanti}', ne: 'ne hai {n}', fino: 'il primo vale fino al {quando}',
    mieiVuoto: 'Non hai ancora {tanti}. Comprane {uno_pron} in «Compra»: resta tu{o} finché non l{o} lanci.', mieiAccedi: 'Accedi per comprare {tanti} e lanciarli quando vuoi.',
    buono: '{uno} da {n} punti', buonoNota: 'vale per {un_uno} che costa fino a {n} punti', buonoScegli: 'Scegli quale lanciare col tuo {uno} da {n} punti.', buonoTutti: 'Mostra tutti',
    scegli: 'Scegli {un_uno} dall’elenco.', tocca: 'Tocca la diretta dove vuoi che compaia.', lanciaQui: 'Lancia', lanciaPrezzo: 'Lancia · {prezzo}', compraPrezzo: 'Compra · {prezzo}', altriModi: 'Altri modi di pagare', pagaLancia: 'Paga e lancia', togli: 'Cambia',
    perDopo: 'Resta tu{o}: l{o} lanci quando vuoi, anche più tardi.', soloSubito: '{Quest_uno} non si tiene: si paga e parte subito.', conAccesso: 'Accedi: paghi col tuo saldo e tieni {i_tanti} per dopo.',
    comprato: 'Comprat{o}! Ora tocca la diretta e lancial{o}.', lanciato: 'Lanciat{o}! Compare fra qualche secondo.', manca: 'Ti mancano {n}.', attendi: 'Puoi lanciare di nuovo fra {n} s.',
    slogan: 'Perché pewpew is the new ka-chow',
    titolo: 'Colpisci la diretta di {canale}', dida: 'Scegli un effetto, mira un punto della diretta di {canale} e fallo comparire lì, col tuo nome.', didaSenzaNome: 'Scegli un effetto, mira un punto della diretta di {canale} e fallo comparire lì.',
    inOnda: 'In onda', spenta: 'Diretta spenta', 
    
    
    ritocco: 'Ritocca il punto', su: 'Su di un pixel', giu: 'Giù di un pixel', sx: 'A sinistra di un pixel', dx: 'A destra di un pixel', coord: 'X {x} · Y {y} px su {l}×{a}', ritoccoNota: 'Ogni tocco sposta di un pixel della diretta; tieni premuto per scorrere. Puoi anche trascinare il dito sul quadro.', inChat: 'Dalla chat: «{comando}» lo lancia nel punto scelto dallo streamer.',
    nome: 'Il tuo nome accanto {al_uno}', nomePh: 'come ti chiamano in chat',
    
    ritardo: 'La diretta che vedi arriva qualche secondo dopo: {il_uno} cade nel punto del quadro che hai scelto.',
    guarda: 'Guarda la diretta', guardaTesto: 'La diretta è su Twitch: caricandola, Twitch può usare cookie.',
    codice: 'Il tuo codice', scade: 'vale ancora {n}',
    euro: 'Paga {prezzo}', carta: 'Carta', satispay: 'Satispay',
    punti: 'Con i punti canale: su Twitch riscatta «{premio}» ({n} punti) e scrivi il codice {codice}.',
    bit: 'Con i Bit: in chat fai un Cheer di {n} Bit con il codice nel messaggio, per esempio «Cheer{n} {codice}». Il cheer si vede in chat: è Twitch.',
    apriChat: 'Apri la chat', puntiN: '{n} punti', bitN: '{n} Bit', ricomincia: 'Ancora',
    vedi: 'Guarda', vediCome: 'Guarda come compare: {nome}', prova: 'Prova qui', soloTu: 'Anteprima: la vedi solo tu', tuoNome: 'Il tuo nome',
    moneteN: '{n} {moneta}', moneteIo: 'Paga {n} {moneta}', monete: 'Con le {moneta}: in chat scrivi «!{comando} {codice}». Te ne servono {n}.', moneteAccedi: 'Oppure accedi con Twitch e paga da qui.',
    tutti: 'Tutti', categorie: 'Categorie', cat: { lanci: 'Lanci', adesivi: 'Adesivi', spaventi: 'Spaventi', media: 'Immagini e video' },
    mistoBit: '{monete} {moneta} + {resto} Bit', mistoPunti: '{monete} {moneta} + {resto} punti', mistoIo: 'Paga {monete} {moneta}, poi il resto',
    mistoChatBit: 'Con {monete} {moneta} + {resto} Bit: in chat scrivi «!{comando} {codice} bit», poi fai un Cheer di {resto} Bit col codice.',
    mistoChatPunti: 'Con {monete} {moneta} + {resto} punti: in chat scrivi «!{comando} {codice} punti», poi su Twitch riscatta «{premio}» col codice.',
    mistoDopoBit: 'Poi un Cheer di {resto} Bit col codice {codice}.', mistoDopoPunti: 'Poi su Twitch riscatta «{premio}» ({resto} punti) col codice {codice}.',
    accontoBit: 'Acconto pagato: {monete} {moneta}. Ora fai un Cheer di {resto} Bit nella chat di Twitch col codice {codice}. Se non arriva in tempo, l’acconto ti torna.',
    accontoPunti: 'Acconto pagato: {monete} {moneta}. Ora su Twitch riscatta «{premio}» ({resto} punti) e scrivi il codice {codice}. Se non arriva in tempo, l’acconto ti torna.',
    chat: 'Chat', chatVuota: 'La chat è tranquilla: i messaggi nuovi compaiono qui.', chatScrivi: 'Scrivi in chat', chatInvia: 'Invia',
    chatFuori: 'La chat si legge da qui. Per scrivere, fai l\'accesso.', chatNonInviato: 'Twitch non ha mandato il messaggio: {motivo}',
    k: { saldo: 'Hai {n} Kicks da spendere qui.', scadono: '{n} di questi Kicks valgono fino al {quando}.', pewIo: 'Paga {n} Kicks dal tuo saldo', pewNota: 'Sono i Kicks che hai regalato al canale senza pagarci {un_uno}: ne hai {saldo}.', pewAccedi: 'Accedi con Kick: i Kicks che regali al canale si spendono anche qui.',
      prezzoN: '{n} Kicks', misto: '{monete} {moneta} + {resto} Kicks', regalo: 'Con i Kicks: su Kick regala {n} Kicks con il codice nel messaggio, per esempio «{codice}».', regaloIo: 'Con i Kicks: hai fatto l\'accesso con Kick, il tuo prossimo regalo da almeno {n} Kicks paga {quest_uno}, senza codice. Per pagarlo a pezzi, scrivi il codice {codice} in ogni regalo.',
      mistoChat: 'Con {monete} {moneta} + {resto} Kicks: in chat scrivi «!{comando} {codice} kicks», poi regala {resto} Kicks col codice nel messaggio.', mistoDopo: 'Poi regala {resto} Kicks col codice {codice} nel messaggio.', versati: 'Arrivati {n} Kicks: ne mancano {m}.',
      accedi: 'Accedi con Kick', puntiN: '{n} punti Kick', punti: 'Con i punti del canale su Kick: riscatta «{premio}» ({n} punti) e scrivi il codice {codice}.', puntiIo: 'Con i punti del canale su Kick: riscatta «{premio}» ({n} punti). Hai fatto l\'accesso con Kick: nel riscatto scrivi quello che vuoi, {il_uno} è tu{o}.', bitNonQui: 'I Bit e i punti di Twitch si spendono solo su Twitch, i Kicks si regalano su Kick: sono le piattaforme a non lasciarli usare da altri siti. Monete, Bit e Kicks da spendere invece sono di questa pagina.', guardaTwitch: 'Guarda su Twitch', chatNonInviato: 'Kick non ha mandato il messaggio: {motivo}', guarda: 'Guarda su Kick', guardaTesto: 'La diretta è su Twitch e su Kick: caricandola, quella piattaforma può usare cookie.', accediPerche: 'Kick ti chiede di sapere chi sei e di scrivere in chat a nome tuo. Con l\'accesso paghi coi tuoi Kicks da spendere, con le monete e dallo zaino.' },
    accedi: 'Accedi con Twitch', esci: 'Esci', sei: 'Sei {nome}',
    saldoBit: 'Hai {n} Bit da spendere qui.', saldoMonete: 'Hai {n} {moneta}.', scadonoBit: '{n} di questi Bit valgono fino al {quando}.', bitPewIo: 'Paga {n} Bit dal tuo saldo', bitPewNota: 'Sono i Bit che hai mandato al canale senza pagarci {un_uno}: ne hai {saldo}.', bitPewAccedi: 'Accedi con Twitch: i Bit che mandi al canale si spendono anche qui.',
    accediPerche: 'Twitch ti chiede un solo permesso: scrivere in chat a nome tuo. Con l\'accesso non serve il codice: paga il tuo cheer o il tuo riscatto.',
    puntiIo: 'Con i punti canale: su Twitch riscatta «{premio}» ({n} punti). Hai fatto l\'accesso: nel riscatto scrivi quello che vuoi, {il_uno} è tu{o}.',
    bitIo: 'Con i Bit: fai un Cheer di almeno {n} Bit nella chat di Twitch. Hai fatto l\'accesso: il tuo prossimo cheer da {n} Bit paga {quest_uno}, senza codice. Per pagarlo a pezzi, scrivi il codice {codice} in ogni cheer.',
    bitNonQui: 'I Bit e i punti di Twitch si spendono solo su Twitch, col cheer e col premio: è Twitch a non lasciarli usare da altri siti. Monete e Bit da spendere invece sono di questa pagina.',
    attesa: 'Aspetto il pagamento…', partito: '{Il_uno} è compars{o} nella diretta: l{o} vedi fra qualche secondo.',
    pagata: 'Partit{o}: {il_uno} sta per comparire. Se entro 10 minuti non compare, quello che hai speso ti torna da solo.',
    rimborsata: '{Il_uno} non è potut{o} comparire: ti è stato restituito tutto.',
    fermo: 'Adesso {il_uno} non può comparire: {motivo} Non pagare finché non torna possibile.',
    scaduta: 'Questa mira è scaduta: prendine una nuova.', versati: 'Arrivati {n} Bit: ne mancano {m}.',
    nessuno: 'Per ora {canale} non ha {tanti} da mandare.', pausa: '{I_tanti} sono in pausa: riprova fra poco.',
    motivi: {
      spento: '{I_tanti} sono spent{i}.', pausa: '{I_tanti} sono in pausa: riprova fra poco.', offline: 'La diretta è spenta: {i_tanti} partono solo in onda.',
      overlay: 'Lo streamer adesso non riceve {tanti}: riprova fra poco.', voce: '{Quest_uno} non c’è più.', effetto: '{Quest_uno} non si può mirare.',
      protetta: 'Quel punto è protetto: scegline un altro.', punto: 'Quel punto è fuori dalla diretta.', attesa: 'Hai appena mirato: riprova fra {n} s.',
      troppi: 'Troppi {tanti} in questo minuto: riprova fra poco.', codice: 'Qualcosa non ha funzionato: riprova.', rete: 'La connessione non risponde: riprova.',
      pagamento: 'Il pagamento non si apre in questo momento: riprova fra poco.', gia: 'Il pagamento di questa mira è già aperto.',
      pochi: 'Non ti bastano: ne hai {saldo}, ne servono {serve}.', accesso: 'Per pagare con il tuo saldo accedi.', 'zaino-pieno': 'Ne hai già il massimo: {massimo}. Lancia quell{i} che hai e fai spazio.', vuoto: 'Non ne hai {uno_pron} così.', mezzo: 'Per dopo {quest_uno} non si compra in questo modo.', zaino: '{Quest_uno} non si compra per dopo.',
    },
    piede: 'I pagamenti vanno a {canale}.', privacy: 'Privacy',
  },
  en: {
    carico: 'One moment…', pausaStato: 'Paused', nonRiceve: 'Not taking {tanti} right now',
    schedaCompra: 'Buy', schedaMiei: 'Your {tanti}', ne: 'you have {n}', fino: 'the first lasts until {quando}',
    mieiVuoto: 'You have no {tanti} yet. Buy one in «Buy»: it stays yours until you launch it.', mieiAccedi: 'Log in to buy {tanti} and launch them whenever you want.',
    buono: '{n}-point {uno}', buonoNota: 'good for a {uno} that costs up to {n} points', buonoScegli: 'Pick which one to launch with your {n}-point {uno}.', buonoTutti: 'Show all',
    scegli: 'Pick a {uno} from the list.', tocca: 'Tap the spot on the stream where you want it to appear.', lanciaQui: 'Launch', lanciaPrezzo: 'Launch · {prezzo}', compraPrezzo: 'Buy · {prezzo}', altriModi: 'Other ways to pay', pagaLancia: 'Pay and launch', togli: 'Change',
    perDopo: 'It stays yours: launch it whenever you want, even later.', soloSubito: 'This {uno} can’t be kept: you pay and it goes off right away.', conAccesso: 'Log in: pay from your balance and keep {tanti} for later.',
    comprato: 'Bought! Now tap the stream and launch it.', lanciato: 'Launched! It shows up in a few seconds.', manca: 'You are {n} short.', attendi: 'You can launch again in {n} s.',
    slogan: 'Because pewpew è il nuovo ka-chow',
    titolo: 'Hit {canale}\'s stream', dida: 'Pick an effect, aim at a spot on {canale}\'s stream and make it appear there, with your name.', didaSenzaNome: 'Pick an effect, aim at a spot on {canale}\'s stream and make it appear there.',
    inOnda: 'Live', spenta: 'Offline', 
    
    
    ritocco: 'Fine-tune the spot', su: 'Up one pixel', giu: 'Down one pixel', sx: 'Left one pixel', dx: 'Right one pixel', coord: 'X {x} · Y {y} px of {l}×{a}', ritoccoNota: 'Each tap moves one stream pixel; hold to keep going. You can also drag your finger on the frame.', inChat: 'From chat: «{comando}» launches it at the streamer\'s chosen spot.',
    nome: 'Your name next to the {uno}', nomePh: 'your name in chat',
    
    ritardo: 'The stream you see runs a few seconds behind: the {uno} lands on the spot of the frame you picked.',
    guarda: 'Watch the stream', guardaTesto: 'The stream is on Twitch: loading it lets Twitch use cookies.',
    codice: 'Your code', scade: 'valid for {n}',
    euro: 'Pay {prezzo}', carta: 'Card', satispay: 'Satispay',
    punti: 'With channel points: on Twitch redeem «{premio}» ({n} points) and type the code {codice}.',
    bit: 'With Bits: cheer {n} Bits in chat with the code in the message, for example «Cheer{n} {codice}». The cheer shows in chat: that\'s Twitch.',
    apriChat: 'Open chat', puntiN: '{n} points', bitN: '{n} Bits', ricomincia: 'Again',
    vedi: 'Watch', vediCome: 'Watch how it shows up: {nome}', prova: 'Try it here', soloTu: 'Preview: only you can see it', tuoNome: 'Your name',
    moneteN: '{n} {moneta}', moneteIo: 'Pay {n} {moneta}', monete: 'With {moneta}: type «!{comando} {codice}» in chat. You need {n}.', moneteAccedi: 'Or log in with Twitch and pay from here.',
    tutti: 'All', categorie: 'Categories', cat: { lanci: 'Throws', adesivi: 'Stickers', spaventi: 'Jumpscares', media: 'Images and videos' },
    mistoBit: '{monete} {moneta} + {resto} Bits', mistoPunti: '{monete} {moneta} + {resto} points', mistoIo: 'Pay {monete} {moneta}, then the rest',
    mistoChatBit: 'With {monete} {moneta} + {resto} Bits: type «!{comando} {codice} bit» in chat, then Cheer {resto} Bits with the code.',
    mistoChatPunti: 'With {monete} {moneta} + {resto} points: type «!{comando} {codice} punti» in chat, then redeem «{premio}» on Twitch with the code.',
    mistoDopoBit: 'Then a Cheer of {resto} Bits with the code {codice}.', mistoDopoPunti: 'Then redeem «{premio}» ({resto} points) on Twitch with the code {codice}.',
    accontoBit: 'Deposit paid: {monete} {moneta}. Now Cheer {resto} Bits in the Twitch chat with the code {codice}. If it doesn’t arrive in time, the deposit comes back.',
    accontoPunti: 'Deposit paid: {monete} {moneta}. Now redeem «{premio}» ({resto} points) on Twitch and type the code {codice}. If it doesn’t arrive in time, the deposit comes back.',
    chat: 'Chat', chatVuota: 'Chat is quiet: new messages show up here.', chatScrivi: 'Write in chat', chatInvia: 'Send',
    chatFuori: 'You can read the chat here. To write, log in.', chatNonInviato: 'Twitch did not send the message: {motivo}',
    k: { saldo: 'You have {n} Kicks to spend here.', scadono: '{n} of these Kicks last until {quando}.', pewIo: 'Pay {n} Kicks from your balance', pewNota: 'These are the Kicks you gifted to the channel without paying for a {uno}: you have {saldo}.', pewAccedi: 'Log in with Kick: the Kicks you gift to the channel can be spent here too.',
      prezzoN: '{n} Kicks', misto: '{monete} {moneta} + {resto} Kicks', regalo: 'With Kicks: on Kick gift {n} Kicks with the code in the message, for example «{codice}».', regaloIo: 'With Kicks: you logged in with Kick, your next gift of at least {n} Kicks pays this {uno}, no code. To pay in pieces, write the code {codice} in every gift.',
      mistoChat: 'With {monete} {moneta} + {resto} Kicks: in chat type «!{comando} {codice} kicks», then gift {resto} Kicks with the code in the message.', mistoDopo: 'Then gift {resto} Kicks with the code {codice} in the message.', versati: '{n} Kicks received: {m} to go.',
      accedi: 'Log in with Kick', puntiN: '{n} Kick points', punti: 'With Kick channel points: redeem «{premio}» ({n} points) and type the code {codice}.', puntiIo: 'With Kick channel points: redeem «{premio}» ({n} points). You logged in with Kick: type anything in the redemption, the {uno} is yours.', bitNonQui: 'Twitch Bits and points are spent only on Twitch, Kicks are gifted on Kick: the platforms don’t let other sites use them. Coins, Bits and Kicks to spend are of this page instead.', guardaTwitch: 'Watch on Twitch', chatNonInviato: 'Kick did not send the message: {motivo}', guarda: 'Watch on Kick', guardaTesto: 'The stream is on Twitch and Kick: loading it lets that platform use cookies.', accediPerche: 'Kick asks to know who you are and to write in chat as you. Once logged in you pay with your Kicks to spend, coins and the backpack.' },
    accedi: 'Log in with Twitch', esci: 'Log out', sei: 'You are {nome}',
    saldoBit: 'You have {n} Bits to spend here.', saldoMonete: 'You have {n} {moneta}.', scadonoBit: '{n} of these Bits last until {quando}.', bitPewIo: 'Pay {n} Bits from your balance', bitPewNota: 'These are the Bits you sent to the channel without paying for a {uno}: you have {saldo}.', bitPewAccedi: 'Log in with Twitch: the Bits you send to the channel can be spent here too.',
    accediPerche: 'Twitch asks you for one permission only: writing in chat as you. Once logged in no code is needed: your own cheer or redemption pays.',
    puntiIo: 'With channel points: on Twitch redeem «{premio}» ({n} points). You are logged in: write anything in the redemption, the {uno} is yours.',
    bitIo: 'With Bits: cheer at least {n} Bits in the Twitch chat. You are logged in: your next cheer of {n} Bits pays for this {uno}, no code needed. To pay it in parts, write the code {codice} in every cheer.',
    bitNonQui: 'Twitch Bits and points can only be spent on Twitch, with a cheer and the reward: Twitch does not let other sites use them. Coins and Bits to spend belong to this page instead.',
    attesa: 'Waiting for the payment…', partito: 'Your {uno} showed up on the stream: you\'ll see it in a few seconds.',
    pagata: 'On its way: the {uno} is about to show. If it doesn\'t within 10 minutes, what you spent comes back by itself.',
    rimborsata: 'The {uno} couldn\'t show: everything has been returned to you.',
    fermo: 'The {uno} can\'t show right now: {motivo} Don\'t pay until it\'s possible again.',
    scaduta: 'This aim has expired: take a new one.', versati: '{n} Bits received: {m} to go.',
    nessuno: '{canale} has no {tanti} to send for now.', pausa: '{Tanti} are paused: try again shortly.',
    motivi: {
      spento: '{Tanti} are off.', pausa: '{Tanti} are paused: try again shortly.', offline: 'The stream is offline: {tanti} only fire while live.',
      overlay: 'The streamer isn\'t taking {tanti} right now: try again shortly.', voce: 'This {uno} is no longer available.', effetto: 'This {uno} can\'t be aimed.',
      protetta: 'That spot is protected: pick another one.', punto: 'That spot is outside the stream.', attesa: 'You just aimed: try again in {n} s.',
      troppi: 'Too many {tanti} this minute: try again shortly.', codice: 'Something went wrong: try again.', rete: 'The connection isn\'t answering: try again.',
      pagamento: 'The payment won\'t open right now: try again shortly.', gia: 'The payment for this aim is already open.',
      pochi: 'Not enough: you have {saldo}, it takes {serve}.', accesso: 'To pay from your balance, log in.', 'zaino-pieno': 'You already have the most you can: {massimo}. Launch the ones you have to make room.', vuoto: 'You don’t have one like that.', mezzo: 'This {uno} can’t be bought for later this way.', zaino: 'This {uno} can’t be bought for later.',
    },
    piede: 'Payments go to {canale}.', privacy: 'Privacy',
  },
  es: {
    carico: 'Un momento…', pausaStato: 'En pausa', nonRiceve: 'No recibe {tanti} ahora',
    schedaCompra: 'Comprar', schedaMiei: 'Tus {tanti}', ne: 'tienes {n}', fino: 'el primero vale hasta el {quando}',
    mieiVuoto: 'Aún no tienes {tanti}. Compra {uno_pron} en «Comprar»: es tuy{o} hasta que l{o} lances.', mieiAccedi: 'Entra para comprar {tanti} y lanzarl{o}s cuando quieras.',
    buono: '{uno} de {n} puntos', buonoNota: 'vale para {un_uno} que cuesta hasta {n} puntos', buonoScegli: 'Elige cuál lanzar con tu {uno} de {n} puntos.', buonoTutti: 'Mostrar todos',
    scegli: 'Elige {un_uno} de la lista.', tocca: 'Toca el punto del directo donde quieres que aparezca.', lanciaQui: 'Lanzar', lanciaPrezzo: 'Lanzar · {prezzo}', compraPrezzo: 'Comprar · {prezzo}', altriModi: 'Otras formas de pagar', pagaLancia: 'Pagar y lanzar', togli: 'Cambiar',
    perDopo: 'Es tuy{o}: l{o} lanzas cuando quieras, también más tarde.', soloSubito: '{Quest_uno} no se guarda: se paga y sale enseguida.', conAccesso: 'Entra: pagas con tu saldo y guardas {i_tanti} para después.',
    comprato: '¡Comprad{o}! Ahora toca el directo y lánzal{o}.', lanciato: '¡Lanzad{o}! Aparece en unos segundos.', manca: 'Te faltan {n}.', attendi: 'Puedes lanzar otra vez en {n} s.',
    slogan: 'Porque pewpew is the new ka-chow',
    titolo: 'Golpea el directo de {canale}', dida: 'Elige un efecto, apunta a un punto del directo de {canale} y haz que aparezca ahí, con tu nombre.', didaSenzaNome: 'Elige un efecto, apunta a un punto del directo de {canale} y haz que aparezca ahí.',
    inOnda: 'En directo', spenta: 'Directo apagado', 
    
    
    ritocco: 'Ajusta el punto', su: 'Arriba un píxel', giu: 'Abajo un píxel', sx: 'A la izquierda un píxel', dx: 'A la derecha un píxel', coord: 'X {x} · Y {y} px de {l}×{a}', ritoccoNota: 'Cada toque mueve un píxel del directo; mantén pulsado para seguir. También puedes arrastrar el dedo por el cuadro.', inChat: 'Desde el chat: «{comando}» lo lanza en el punto elegido por el streamer.',
    nome: 'Tu nombre junto {al_uno}', nomePh: 'como te llaman en el chat',
    
    ritardo: 'El directo que ves llega unos segundos tarde: {il_uno} cae en el punto del cuadro que elegiste.',
    guarda: 'Ver el directo', guardaTesto: 'El directo está en Twitch: al cargarlo, Twitch puede usar cookies.',
    codice: 'Tu código', scade: 'vale {n} más',
    euro: 'Paga {prezzo}', carta: 'Tarjeta', satispay: 'Satispay',
    punti: 'Con puntos del canal: en Twitch canjea «{premio}» ({n} puntos) y escribe el código {codice}.',
    bit: 'Con Bits: en el chat haz un Cheer de {n} Bits con el código en el mensaje, por ejemplo «Cheer{n} {codice}». El cheer se ve en el chat: es Twitch.',
    apriChat: 'Abrir el chat', puntiN: '{n} puntos', bitN: '{n} Bits', ricomincia: 'Otra vez',
    vedi: 'Ver', vediCome: 'Mira cómo aparece: {nome}', prova: 'Pruébalo aquí', soloTu: 'Vista previa: solo la ves tú', tuoNome: 'Tu nombre',
    moneteN: '{n} {moneta}', moneteIo: 'Paga {n} {moneta}', monete: 'Con {moneta}: escribe «!{comando} {codice}» en el chat. Te hacen falta {n}.', moneteAccedi: 'O entra con Twitch y paga desde aquí.',
    tutti: 'Todos', categorie: 'Categorías', cat: { lanci: 'Lanzamientos', adesivi: 'Pegatinas', spaventi: 'Sustos', media: 'Imágenes y vídeos' },
    mistoBit: '{monete} {moneta} + {resto} Bits', mistoPunti: '{monete} {moneta} + {resto} puntos', mistoIo: 'Paga {monete} {moneta}, luego el resto',
    mistoChatBit: 'Con {monete} {moneta} + {resto} Bits: escribe «!{comando} {codice} bit» en el chat, luego haz un Cheer de {resto} Bits con el código.',
    mistoChatPunti: 'Con {monete} {moneta} + {resto} puntos: escribe «!{comando} {codice} punti» en el chat, luego canjea «{premio}» en Twitch con el código.',
    mistoDopoBit: 'Luego un Cheer de {resto} Bits con el código {codice}.', mistoDopoPunti: 'Luego canjea «{premio}» ({resto} puntos) en Twitch con el código {codice}.',
    accontoBit: 'Anticipo pagado: {monete} {moneta}. Ahora haz un Cheer de {resto} Bits en el chat de Twitch con el código {codice}. Si no llega a tiempo, el anticipo te vuelve.',
    accontoPunti: 'Anticipo pagado: {monete} {moneta}. Ahora canjea «{premio}» ({resto} puntos) en Twitch y escribe el código {codice}. Si no llega a tiempo, el anticipo te vuelve.',
    chat: 'Chat', chatVuota: 'El chat está tranquilo: los mensajes nuevos aparecen aquí.', chatScrivi: 'Escribe en el chat', chatInvia: 'Enviar',
    chatFuori: 'El chat se lee desde aquí. Para escribir, entra con tu cuenta.', chatNonInviato: 'Twitch no envió el mensaje: {motivo}',
    k: { saldo: 'Tienes {n} Kicks para gastar aquí.', scadono: '{n} de estos Kicks valen hasta el {quando}.', pewIo: 'Paga {n} Kicks de tu saldo', pewNota: 'Son los Kicks que regalaste al canal sin pagar {un_uno}: tienes {saldo}.', pewAccedi: 'Entra con Kick: los Kicks que regalas al canal también se gastan aquí.',
      prezzoN: '{n} Kicks', misto: '{monete} {moneta} + {resto} Kicks', regalo: 'Con Kicks: en Kick regala {n} Kicks con el código en el mensaje, por ejemplo «{codice}».', regaloIo: 'Con Kicks: entraste con Kick, tu próximo regalo de al menos {n} Kicks paga {quest_uno}, sin código. Para pagarlo a trozos, escribe el código {codice} en cada regalo.',
      mistoChat: 'Con {monete} {moneta} + {resto} Kicks: en el chat escribe «!{comando} {codice} kicks», luego regala {resto} Kicks con el código en el mensaje.', mistoDopo: 'Luego regala {resto} Kicks con el código {codice} en el mensaje.', versati: 'Llegaron {n} Kicks: faltan {m}.',
      accedi: 'Entra con Kick', puntiN: '{n} puntos Kick', punti: 'Con los puntos del canal en Kick: canjea «{premio}» ({n} puntos) y escribe el código {codice}.', puntiIo: 'Con los puntos del canal en Kick: canjea «{premio}» ({n} puntos). Entraste con Kick: en el canje escribe lo que quieras, {il_uno} es tuy{o}.', bitNonQui: 'Los Bits y los puntos de Twitch se gastan solo en Twitch, los Kicks se regalan en Kick: son las plataformas las que no dejan usarlos en otros sitios. Monedas, Bits y Kicks para gastar en cambio son de esta página.', guardaTwitch: 'Ver en Twitch', chatNonInviato: 'Kick no envió el mensaje: {motivo}', guarda: 'Ver en Kick', guardaTesto: 'El directo está en Twitch y en Kick: al cargarlo, esa plataforma puede usar cookies.', accediPerche: 'Kick te pide saber quién eres y escribir en el chat en tu nombre. Con el acceso pagas con tus Kicks para gastar, las monedas y la mochila.' },
    accedi: 'Accede con Twitch', esci: 'Salir', sei: 'Eres {nome}',
    saldoBit: 'Tienes {n} Bits para gastar aquí.', saldoMonete: 'Tienes {n} {moneta}.', scadonoBit: '{n} de estos Bits valen hasta el {quando}.', bitPewIo: 'Paga {n} Bits de tu saldo', bitPewNota: 'Son los Bits que mandaste al canal sin pagar {un_uno}: tienes {saldo}.', bitPewAccedi: 'Entra con Twitch: los Bits que mandas al canal también se gastan aquí.',
    accediPerche: 'Twitch te pide un solo permiso: escribir en el chat en tu nombre. Con el acceso no hace falta el código: paga tu cheer o tu canje.',
    puntiIo: 'Con puntos del canal: en Twitch canjea «{premio}» ({n} puntos). Has accedido: en el canje escribe lo que quieras, {il_uno} es tuy{o}.',
    bitIo: 'Con Bits: haz un Cheer de al menos {n} Bits en el chat de Twitch. Has accedido: tu próximo cheer de {n} Bits paga {quest_uno}, sin código. Para pagarlo por partes, escribe el código {codice} en cada cheer.',
    bitNonQui: 'Los Bits y los puntos de Twitch solo se gastan en Twitch, con el cheer y la recompensa: es Twitch quien no deja usarlos a otros sitios. Las monedas y los Bits para gastar, en cambio, son de esta página.',
    attesa: 'Esperando el pago…', partito: '{Il_uno} apareció en el directo: l{o} ves en unos segundos.',
    pagata: 'En camino: {il_uno} está por aparecer. Si en 10 minutos no aparece, lo que gastaste te vuelve solo.',
    rimborsata: '{Il_uno} no pudo aparecer: se te ha devuelto todo.',
    fermo: 'Ahora {il_uno} no puede aparecer: {motivo} No pagues hasta que vuelva a ser posible.',
    scaduta: 'Este punto ha caducado: elige uno nuevo.', versati: 'Recibidos {n} Bits: faltan {m}.',
    nessuno: 'Por ahora {canale} no tiene {tanti} para mandar.', pausa: '{I_tanti} están en pausa: vuelve a intentarlo pronto.',
    motivi: {
      spento: '{I_tanti} están apagad{o}s.', pausa: '{I_tanti} están en pausa: vuelve a intentarlo pronto.', offline: 'El directo está apagado: {i_tanti} solo salen en directo.',
      overlay: 'El streamer ahora no recibe {tanti}: vuelve a intentarlo pronto.', voce: '{Quest_uno} ya no está.', effetto: '{Quest_uno} no se puede apuntar.',
      protetta: 'Ese punto está protegido: elige otro.', punto: 'Ese punto está fuera del directo.', attesa: 'Acabas de apuntar: vuelve a intentarlo en {n} s.',
      troppi: 'Demasiados {tanti} este minuto: vuelve a intentarlo pronto.', codice: 'Algo ha fallado: vuelve a intentarlo.', rete: 'La conexión no responde: vuelve a intentarlo.',
      pagamento: 'El pago no se abre ahora: vuelve a intentarlo pronto.', gia: 'El pago de este punto ya está abierto.',
      pochi: 'No te alcanza: tienes {saldo}, hacen falta {serve}.', accesso: 'Para pagar con tu saldo, entra.', 'zaino-pieno': 'Ya tienes el máximo: {massimo}. Lanza l{o}s que tienes para hacer sitio.', vuoto: 'No tienes {uno_pron} así.', mezzo: '{Quest_uno} no se compra para después de esta forma.', zaino: '{Quest_uno} no se compra para después.',
    },
    piede: 'Los pagos van a {canale}.', privacy: 'Privacidad',
  },
};

const riempi = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));

// LA PAROLA DELLO STREAMER (docs/COLPI.md, «La parola»): da singolare, plurale
// e genere escono gli articoli e gli accordi che i testi usano, nella lingua di
// chi legge. Senza parola, quella di serie della lingua.
const DI_SERIE = { it: ['colpo', 'colpi', 'm'], en: ['hit', 'hits', 'm'], es: ['golpe', 'golpes', 'm'] };
const vocale = (w) => /^[aeiouàèéìòùh]/i.test(w);
const impura = (w) => /^(s[^aeiouàèéìòù]|z|gn|ps|pn|x|y)/i.test(w);
const su = (w) => w.charAt(0).toUpperCase() + w.slice(1);
export function parole(lingua, parola = {}) {
  const l = LINGUE.includes(lingua) ? lingua : 'it';
  const propria = String(parola?.uno || '').trim();
  const [uno, tanti, genere] = propria ? [propria, String(parola.tanti || '').trim() || propria, parola.genere === 'f' ? 'f' : 'm'] : DI_SERIE[l];
  const f = genere === 'f';
  let v;
  if (l === 'it') {
    const il = f ? (vocale(uno) ? "l'" : 'la ') : vocale(uno) ? "l'" : impura(uno) ? 'lo ' : 'il ';
    const un = f ? (vocale(uno) ? "un'" : 'una ') : impura(uno) ? 'uno ' : 'un ';
    const i = f ? 'le ' : vocale(tanti) || impura(tanti) ? 'gli ' : 'i ';
    const quest = f ? (vocale(uno) ? "quest'" : 'questa ') : vocale(uno) ? "quest'" : 'questo ';
    const al = { 'il ': 'al ', 'lo ': 'allo ', 'la ': 'alla ', "l'": "all'" }[il];
    v = { il_uno: il + uno, al_uno: al + uno, un_uno: un + uno, i_tanti: i + tanti, quest_uno: quest + uno, o: f ? 'a' : 'o', i: f ? 'e' : 'i', uno_pron: f ? 'una' : 'uno' };
  } else if (l === 'es') {
    v = { il_uno: (f ? 'la ' : 'el ') + uno, al_uno: (f ? 'a la ' : 'al ') + uno, un_uno: (f ? 'una ' : 'un ') + uno, i_tanti: (f ? 'las ' : 'los ') + tanti, quest_uno: (f ? 'esta ' : 'este ') + uno, o: f ? 'a' : 'o', i: f ? 'as' : 'os', uno_pron: f ? 'una' : 'uno' };
  } else {
    v = { il_uno: 'the ' + uno, al_uno: 'to the ' + uno, un_uno: (/^[aeiou]/i.test(uno) ? 'an ' : 'a ') + uno, i_tanti: 'the ' + tanti, quest_uno: 'this ' + uno, o: '', i: '', uno_pron: 'one' };
  }
  return { uno, tanti, Uno: su(uno), Tanti: su(tanti), ...v, Il_uno: su(v.il_uno), I_tanti: su(v.i_tanti), Quest_uno: su(v.quest_uno) };
}

// LA PAGINA, VESTITA COME LE ALTRE DELLO STREAMER. Passa da renderLinkPage con
// `fuori`, come la porta del gruppo Telegram: sfondo, caratteri, carte, bottoni,
// testa, piede e consenso ai contenuti di altri siti sono quelli della sua
// pagina link (aspettoDi), per costruzione. Qui ci sono solo i pezzi suoi: la
// diretta con lo strato di mira, la chat, il listino e i modi di pagare.
// `io` e' lo spettatore che ha fatto l'accesso con Twitch ({ login, nome }),
// `accesso` dice se l'accesso c'e' su questo server.
// `url` e' l'indirizzo con cui si presenta (urlPaginaColpo) e `corto` il nome
// pew.<dominio> se e' acceso: il lettore di Twitch lo vuole tra i `parent`.
// `accessoKick` e `kick` (lo slug del canale su Kick): l'accesso e il lettore di Kick, se il canale e' anche li'.
export function htmlPaginaColpo({ login, display, avatar = '', pagina, baseUrl, url = '', corto = '', lingua = 'it', mira = '', privacy = '', io = null, accesso = false, accessoKick = false, kick = '', testi = {} }) {
  const l = LINGUE.includes(lingua) ? lingua : 'it';
  const t = T[l];
  const nome = display || login;
  const player = conParent(`https://player.twitch.tv/?channel=${encodeURIComponent(login)}&muted=true&autoplay=true`, corto ? [...domini(baseUrl), corto] : domini(baseUrl));
  const slugKick = /^[a-z0-9_-]{1,40}$/.test(String(kick || '')) ? String(kick) : '';
  const playerKick = slugKick ? `https://player.kick.com/${slugKick}?muted=true&autoplay=true` : '';
  const titolo = String(testi.titolo || '').trim() || riempi(t.titolo, { canale: nome });
  const dida = String(testi.dida || '').trim() || riempi(testi.conNome === false ? t.didaSenzaNome : t.dida, { canale: nome });
  const slogan = testi.sloganAcceso === false ? '' : String(testi.slogan || '').trim() || t.slogan;
  const base = pagina || {};
  const p = { template: base.template, tema: base.tema, headline: titolo, tagline: dida, avatar: base.avatar,
    blocchi: [{ tipo: 'intestazione' }, { tipo: 'colpo' }] };
  const pv = parole(l, testi.parola);
  const dati = (k, v) => `data-${k}="${esc(typeof v === 'string' ? v : JSON.stringify(v))}"`;
  const blocco = (b, { ritardo }) => {
    if (b.tipo !== 'colpo') return null;
    return `<section class="cp" id="cp" ${ritardo} ${dati('login', login)} ${dati('lingua', l)} ${dati('canale', nome)} ${dati('mira', mira)} ${dati('t', t)} ${dati('parola', pv)} ${dati('io', io || '')} ${dati('accesso', accesso ? '1' : '')} ${dati('accesso-kick', accessoKick ? '1' : '')}>
${slogan ? `<p class="cp-slogan">${esc(slogan)}</p>` : ''}<div class="cp-scena">
<div class="cp-cima"><span class="cp-stato" id="cp-stato" role="status">${esc(t.carico)}</span><p class="cp-ritardo">${esc(riempi(t.ritardo, pv))}</p></div>
<div class="cp-palco" id="cp-palco">
<div class="chiedi"><p class="chiedi-t">${playerKick ? 'Twitch · Kick' : 'Twitch'}</p><p class="chiedi-p">${esc(playerKick ? t.k.guardaTesto : t.guardaTesto)}</p><div class="cp-righe-b"><button type="button" class="chiedi-b" data-src="${esc(player)}" data-t="Twitch">${esc(playerKick ? t.k.guardaTwitch : t.guarda)}</button>${playerKick ? `<button type="button" class="chiedi-b" data-src="${esc(playerKick)}" data-t="Kick">${esc(t.k.guarda)}</button>` : ''}</div></div>
<div class="cp-prova" id="cp-prova" aria-hidden="true"></div>
<div class="cp-mira" id="cp-mira" tabindex="-1" aria-label="${esc(t.tocca)}"></div>
<p class="cp-solo-tu" id="cp-solo-tu" role="status" hidden>${esc(t.soloTu)}</p>
</div>
<section class="cp-barra" id="cp-barra" aria-label="${esc(t.lanciaQui)}">
<div class="cp-sel" id="cp-sel"></div>
<p class="cp-dice" id="cp-dice" role="status" aria-live="polite">${esc(riempi(t.scegli, pv))}</p>
<label class="cp-campo" id="cp-nome-l" hidden>${esc(riempi(t.nome, pv))}<input id="cp-nome" maxlength="25" autocomplete="nickname" placeholder="${esc(t.nomePh)}"></label>
<div class="cp-azioni" id="cp-azioni"></div>
<div class="cp-paga" id="cp-paga" hidden></div>
<p class="cp-nota" id="cp-in-chat" hidden></p>
</section>
<div class="cp-ritocco" id="cp-ritocco" hidden><div class="cp-frecce" role="group" aria-label="${esc(t.ritocco)}"><button type="button" class="cp-f su" data-d="0,-1" aria-label="${esc(t.su)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6l7 9H5z"/></svg></button><button type="button" class="cp-f sx" data-d="-1,0" aria-label="${esc(t.sx)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12l9-7v14z"/></svg></button><button type="button" class="cp-f dx" data-d="1,0" aria-label="${esc(t.dx)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 12l-9 7V5z"/></svg></button><button type="button" class="cp-f giu" data-d="0,1" aria-label="${esc(t.giu)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 18l-7-9h14z"/></svg></button></div><div><p class="cp-coord" id="cp-coord" aria-live="polite"></p><p class="cp-nota">${esc(t.ritoccoNota)}</p></div></div>
</div>
<aside class="cp-lato">
<section class="cp-carta cp-io" id="cp-io"></section>
<section class="cp-carta cp-scaffale">
<div class="cp-schede" role="tablist"><button type="button" role="tab" class="cp-scheda" id="cp-tab-compra" data-scheda="compra" aria-selected="true">${esc(t.schedaCompra)}</button><button type="button" role="tab" class="cp-scheda" id="cp-tab-miei" data-scheda="miei" aria-selected="false">${esc(riempi(t.schedaMiei, pv))} <b id="cp-miei-n"></b></button></div>
<div class="cp-buono" id="cp-buono" hidden></div>
<div class="cp-cat" id="cp-cat" role="group" aria-label="${esc(t.categorie)}" hidden></div>
<div class="cp-voci" id="cp-voci" role="tabpanel"></div>
<p class="cp-nota" id="cp-vuoto" hidden></p>
</section>
<p class="cp-nota">${esc(playerKick ? t.k.bitNonQui : t.bitNonQui)}</p>
</aside>
<section class="cp-carta cp-chat" aria-labelledby="cp-chat-t">
<h2 class="cp-t" id="cp-chat-t">${esc(t.chat)}</h2>
<ol class="cp-righe" id="cp-righe" aria-live="polite"><li class="cp-vuota">${esc(t.chatVuota)}</li></ol>
<form class="cp-scrivi" id="cp-scrivi" hidden><label class="solo-lettori" for="cp-testo">${esc(t.chatScrivi)}</label><input id="cp-testo" maxlength="500" autocomplete="off" placeholder="${esc(t.chatScrivi)}"><button type="submit" class="cp-b">${esc(t.chatInvia)}</button></form>
<p class="cp-nota" id="cp-chat-fuori">${esc(t.chatFuori)}</p>
</section>
</section>`;
  };
  const css = ({ stileBtn, ombra }) => `
  .solo-lettori{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
  .telo{max-width:min(76rem,100%)}
  .testa-b{display:flex;flex-direction:column;align-items:center;text-align:center;gap:.3rem;width:100%;margin-bottom:.6rem}
  .cp{--ko:#e5484d;--ok:#2fbf71;display:grid;grid-template-columns:minmax(0,1fr) 22rem;grid-template-areas:"slogan slogan" "scena lato" "chat lato";gap:1rem;width:100%;align-items:start;text-align:left}
  .cp-slogan{grid-area:slogan}.cp-scena{grid-area:scena}.cp-lato{grid-area:lato}.cp-chat{grid-area:chat}
  @media (max-width:900px){.cp{grid-template-columns:minmax(0,1fr);grid-template-areas:"slogan" "scena" "lato" "chat"}}
  .cp-scena{display:grid;gap:.7rem;min-width:0}
  .cp-carta{padding:1rem 1.1rem;border-radius:var(--r);${stileBtn};${ombra};color:var(--btxt)}
  .cp-t{display:flex;align-items:center;gap:.5rem;font-family:var(--fd);font-weight:var(--pm);font-size:1.1rem;letter-spacing:-.01em;margin:0 0 .6rem}
  .cp-palco{position:relative;aspect-ratio:16/9;background:#000;border-radius:calc(var(--r) * .8);overflow:hidden;margin-inline:auto;width:100%;${ombra}}
  .cp-palco iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
  .cp-palco .chiedi{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:.5rem;padding:1rem;text-align:center;color:#eee;background:radial-gradient(circle at 50% 40%,#1b1b24,#000)}
  .cp-palco .chiedi-p{color:#bbb}
  .cp-mira{position:absolute;inset:0;pointer-events:none;touch-action:manipulation}
  .cp-mira.attiva{pointer-events:auto;cursor:crosshair;touch-action:none}
  .cp-barra{display:grid;gap:.55rem;padding:.8rem 1rem;border-radius:var(--r);${stileBtn};${ombra};color:var(--btxt)}
  .cp-barra .cp-dice{margin:0;font-weight:600}
  .cp-barra .cp-dice.ko{color:var(--ko)}
  .cp-barra .cp-dice.ok{color:var(--ok)}
  .cp-sel{display:flex;align-items:center;gap:.7rem;min-width:0}
  .cp-sel:empty{display:none}
  .cp-sel .cp-anteprima{width:3.2rem;flex:none}
  .cp-sel b{font-size:1rem;overflow-wrap:anywhere}
  .cp-sel small{display:block;color:var(--tenue);font-size:.82rem}
  .cp-sel .cp-b{margin-left:auto;flex:none}
  .cp-azioni{display:flex;flex-wrap:wrap;gap:.5rem}
  .cp-azioni:empty{display:none}
  .cp-azioni .cp-b.grande{flex:1 1 12rem;font-size:1.05rem;min-height:3.1rem}
  @media (max-width:900px){.cp.scelto .cp-barra{position:fixed;left:.5rem;right:.5rem;bottom:.5rem;z-index:30;max-height:62vh;overflow-y:auto;box-shadow:0 8px 30px rgba(0,0,0,.35)}}
  .cp-ritocco{display:flex;gap:.8rem;align-items:center}
  .cp-ritocco[hidden]{display:none}
  .cp-frecce{display:grid;grid-template-columns:repeat(3,2.6rem);grid-template-rows:repeat(3,2.6rem);gap:.2rem;flex:none}
  .cp-f{display:grid;place-items:center;border:1px solid color-mix(in srgb,var(--btxt,currentColor) 22%,transparent);background:color-mix(in srgb,var(--btxt,currentColor) 7%,transparent);color:inherit;border-radius:calc(var(--r) * .4);cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;padding:0}
  .cp-f svg{width:1.1rem;height:1.1rem;fill:currentColor}
  .cp-f:active{background:var(--acc);color:var(--suacc)}
  .cp-f:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
  .cp-f.su{grid-area:1/2}.cp-f.sx{grid-area:2/1}.cp-f.dx{grid-area:2/3}.cp-f.giu{grid-area:3/2}
  .cp-coord{margin:0;font-variant-numeric:tabular-nums;font-weight:700}
  .cp-prova{position:absolute;inset:0;pointer-events:none;overflow:hidden}
  .cp-prova .cp-media{position:absolute;transform:translate(-50%,-50%);max-width:none;opacity:0;transition:opacity .3s}
  .cp-prova .cp-media.dentro{opacity:1}
  .cp-firma{position:absolute;transform:translate(-50%,1.6em);padding:.2em .6em;border-radius:999px;background:rgba(0,0,0,.72);color:#fff;font-weight:700;line-height:1.2;font-family:system-ui,sans-serif;white-space:nowrap;opacity:0;transition:opacity .3s;pointer-events:none;z-index:3}
  .cp-firma.dentro{opacity:1}
  .cp-mira.in-prova .cp-ombra{opacity:0}
  .cp-palco:has(.cp-mira.in-prova) .chiedi>*{opacity:.2;transition:opacity .2s}
  .cp-solo-tu{position:absolute;left:.6rem;top:.6rem;margin:0;padding:.2rem .6rem;border-radius:999px;background:rgba(0,0,0,.72);color:#fff;font-size:.8rem;pointer-events:none}
  .cp-zona{position:absolute;border:1px dashed rgba(255,255,255,.7);background:repeating-linear-gradient(135deg,rgba(255,255,255,.18) 0 6px,rgba(0,0,0,.18) 6px 12px);opacity:0;transition:opacity .2s}
  .cp-mira.attiva .cp-zona{opacity:1}
  .cp-ombra{position:absolute;transform:translate(-50%,-50%);opacity:.8;pointer-events:none;max-width:none;filter:drop-shadow(0 2px 6px rgba(0,0,0,.6))}
  .cp-mirino{position:absolute;width:34px;height:34px;transform:translate(-50%,-50%);pointer-events:none;border:2px solid #fff;border-radius:50%;box-shadow:0 0 0 2px rgba(0,0,0,.55)}
  .cp-mirino::before,.cp-mirino::after{content:"";position:absolute;background:#fff;box-shadow:0 0 0 1px rgba(0,0,0,.55)}
  .cp-mirino::before{left:50%;top:-10px;bottom:-10px;width:2px;transform:translateX(-50%)}
  .cp-mirino::after{top:50%;left:-10px;right:-10px;height:2px;transform:translateY(-50%)}
  .cp-mirino.no{border-color:var(--ko)}
  .cp-ritardo,.cp-nota{font-size:.85rem;color:var(--tenue)}
  .cp-slogan{margin:0 0 .2rem;text-align:center;font-style:italic;font-weight:600;color:var(--acc);letter-spacing:.01em}
  .cp-cima{display:flex;flex-wrap:wrap;align-items:center;gap:.4rem .8rem}
  .cp-cima .cp-ritardo{margin:0;flex:1 1 14rem}
  .cp-stato{flex:none;display:inline-flex;align-items:center;gap:.4rem;padding:.25rem .7rem;border-radius:999px;${stileBtn};color:var(--btxt);font-size:.8rem;font-weight:600;white-space:nowrap}
  .cp-stato::before{content:"";width:.55rem;height:.55rem;border-radius:50%;background:currentColor;opacity:.45}
  .cp-stato.vivo::before{background:var(--ko);opacity:1;box-shadow:0 0 0 3px color-mix(in srgb,var(--ko) 30%,transparent)}
  .cp-lato{display:grid;gap:.8rem;min-width:0}
  .cp-schede{display:grid;grid-template-columns:1fr 1fr;gap:.3rem;margin:0 0 .8rem;padding:.25rem;border-radius:999px;background:rgba(127,127,127,.15)}
  .cp-scheda{min-height:2.75rem;border:0;border-radius:999px;background:transparent;color:inherit;font:inherit;font-weight:700;cursor:pointer;padding:.3rem .6rem}
  .cp-scheda[aria-selected="true"]{background:var(--acc);color:var(--suacc)}
  .cp-scheda:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
  .cp-scheda b:empty{display:none}
  .cp-scheda b{display:inline-grid;place-items:center;min-width:1.5rem;height:1.5rem;padding:0 .35rem;margin-left:.2rem;border-radius:999px;background:var(--suacc);color:var(--acc);font-size:.8rem}
  .cp-scheda[aria-selected="false"] b{background:var(--acc);color:var(--suacc)}
  .cp-voci{display:grid;grid-template-columns:repeat(auto-fill,minmax(6.6rem,1fr));gap:.5rem}
  .cp-cat{display:flex;flex-wrap:wrap;gap:.35rem;margin:0 0 .6rem}
  .cp-cat[hidden]{display:none}
  .cp-cat button{min-height:2.75rem;padding:.3rem .9rem;border-radius:999px;border:1px solid currentColor;background:transparent;color:inherit;font:inherit;font-size:.88rem;cursor:pointer}
  .cp-cat button[aria-pressed="true"]{background:var(--acc);color:var(--suacc);border-color:var(--acc)}
  .cp-cat button:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
  .cp-voce-box[hidden]{display:none}
  .cp-voce-box{position:relative;display:grid}
  .cp-vedi{position:absolute;top:.5rem;left:.5rem;display:inline-grid;place-items:center;width:2.4rem;height:2.4rem;border-radius:50%;border:0;background:rgba(0,0,0,.66);color:#fff;cursor:pointer;padding:0}
  .cp-vedi svg{width:1rem;height:1rem;fill:currentColor;margin-left:.15rem}
  .cp-vedi:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
  .cp-voce{display:grid;align-content:start;justify-items:center;gap:.25rem;padding:.45rem;border-radius:calc(var(--r) * .7);border:var(--bw) solid currentColor;background:transparent;color:inherit;font:inherit;cursor:pointer;text-align:center}
  .cp-voce[aria-pressed="true"]{border-color:var(--acc);box-shadow:0 0 0 3px var(--acc)}
  .cp-anteprima{aspect-ratio:1;width:100%;border-radius:calc(var(--r) * .5);background:rgba(127,127,127,.15);overflow:hidden;display:grid;place-items:center}
  .cp-anteprima img,.cp-anteprima video{width:100%;height:100%;object-fit:contain}
  .cp-voce b{font-size:.86rem;line-height:1.2;overflow-wrap:anywhere}
  .cp-prezzo{font-size:.8rem;font-weight:700;font-variant-numeric:tabular-nums;padding:.05rem .5rem;border-radius:999px;background:rgba(127,127,127,.18)}
  .cp-ne{position:absolute;top:.4rem;right:.4rem;min-width:1.7rem;height:1.7rem;display:inline-grid;place-items:center;padding:0 .4rem;border-radius:999px;background:var(--acc);color:var(--suacc);font-weight:700;font-size:.82rem;pointer-events:none}
  .cp-campo{display:grid;gap:.25rem;font-size:.88rem}
  .cp input{font:inherit;color:inherit;padding:.55rem .7rem;border-radius:calc(var(--r) * .6);border:1px solid currentColor;background:transparent;min-height:2.75rem;width:100%}
  .cp-righe-b{display:flex;flex-wrap:wrap;gap:.5rem}
  .cp-b{display:inline-flex;align-items:center;justify-content:center;gap:.4rem;min-height:2.75rem;padding:.55rem 1.1rem;border-radius:calc(var(--r) * .8);border:0;background:var(--acc);color:var(--suacc);font:inherit;font-weight:var(--pf);cursor:pointer;text-decoration:none}
  .cp-b:focus-visible{filter:brightness(1.08);outline:2px solid var(--acc);outline-offset:2px}
  @media (hover:hover){.cp-b:hover{filter:brightness(1.08)}}
  .cp-b[disabled]{opacity:.5;cursor:not-allowed;filter:none}
  .cp-b.due{background:transparent;color:inherit;border:1px solid currentColor}
  .cp-b.piccolo{min-height:2.2rem;padding:.3rem .8rem;font-size:.85rem;white-space:nowrap;flex:none}
  .cp-paga{display:grid;gap:.5rem;border-top:1px solid rgba(127,127,127,.35);padding-top:.6rem}
  .cp-codice{display:flex;align-items:baseline;flex-wrap:wrap;gap:.6rem}
  .cp-codice output{font:700 1.6rem/1.1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.12em;user-select:all;-webkit-user-select:all}
  .cp-codice small{color:var(--tenue);font-variant-numeric:tabular-nums}
  .cp-modo{display:grid;gap:.4rem;justify-items:start}
  .cp-modo p{margin:0;font-size:.92rem}
  .cp-modi summary{cursor:pointer;font-weight:600;min-height:2.75rem;display:flex;align-items:center}
  .cp-modi[open]>summary{margin-bottom:.4rem}
  .cp-modi>div{display:grid;gap:.7rem}
  .cp-chat{display:grid;gap:.5rem}
  .cp-righe{list-style:none;display:grid;gap:.2rem;max-height:16rem;overflow-y:auto;padding:0;margin:0;font-size:.92rem;overscroll-behavior:contain}
  .cp-righe li{overflow-wrap:anywhere;line-height:1.35}
  .cp-righe b{font-weight:700}
  .cp-righe img{height:1.6em;width:auto;vertical-align:middle;margin:0 .1em}
  .cp-vuota{color:var(--tenue)}
  .cp-scrivi{display:flex;gap:.5rem;align-items:stretch}
  .cp-scrivi input{flex:1;min-width:0}
  .cp-scrivi .cp-b{flex:none;white-space:nowrap}
  .cp-io{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.4rem .8rem}
  .cp-io p{font-size:.92rem;margin:0}
  .cp-io .cp-nota{flex-basis:100%;font-size:.85rem}
  .cp-io .cp-saldo{font-weight:700;font-variant-numeric:tabular-nums}
  .cp-buono{display:flex;flex-wrap:wrap;align-items:center;gap:.4rem .8rem;margin:0 0 .6rem;font-size:.92rem}
  [hidden]{display:none!important}
  @media (prefers-reduced-motion:reduce){.cp *{transition:none!important;animation:none!important}}`;
  const fuori = {
    lingua: l,
    url: url || `${baseUrl}/u/${login}/colpo`,
    privacy: privacy || `/u/${login}/privacy`,
    // il titolo della scheda del browser: «Colpisci la diretta di … · Pewpewify»
    testi: { titolo: 'Pewpewify', descrizione: dida, vuota: '', creata: riempi(t.piede, { canale: nome }), privacy: t.privacy },
    blocco,
    css,
    script: () => '<script src="/flusso.js" defer></script><script src="/vendor/lottie/lottie_light.min.js" defer></script><script src="/lanci.js" defer></script><script src="/scontorno.js" defer></script><script src="/pagina-colpo.js?v=5" defer></script>',
  };
  return renderLinkPage(p, { login, display: nome, avatar, baseUrl, fuori });
}
