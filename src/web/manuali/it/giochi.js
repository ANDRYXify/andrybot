// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Manuale: Manuale dei giochi e delle monete. La forma dei manuali e il perche' stanno in
// src/web/manuali.js; le lingue in docs/LINGUE.md.
import { DI_SERIE, RESA, CIFRA, ATTESE, ATTESA, SLOT, righeRegole, righePesca, presenzaOraria, MANCHE_TIPI, PRESENZA_IN_SILENZIO, DIRETTA_DI_SERIE } from '../numeri.js';

// Le attese di un gioco dentro le tabelle: «nessuna» al posto del trattino.
const ATT = (id) => { const t = ATTESE(id); return t === '\u2014' ? 'nessuna' : t; };

export default {
  slug: 'giochi',
  schede: ['presenza', 'monete', 'giochi'],
  titolo: 'Manuale dei giochi e delle monete | SocialBot',
  h1: 'Manuale dei giochi e delle monete',
  desc: 'Le monete della chat, ogni carta delle schede Presenza, Monete e Giochi, i comandi di gioco con costi e premi veri, le manche e i giochi da creare.',
  aggiornata: '2026-10-29',
  corpo: [
    { p: [
      'La chat ha una <strong>moneta</strong>: si guadagna guardando e scrivendo, si spende nei giochi. Il nome lo scegli tu, di base sono «monete».',
      'Si regola da tre schede del gruppo «Intrattenimento» del menù, nell\'ordine in cui le cose succedono a chi guarda: «Presenza» (ci sei), «Monete» (ne guadagni e ne perdi) e «Giochi» (le spendi). Qui trovi prima ogni carta delle tre schede, poi i comandi in chat, come funziona ogni gioco e le manche.',
    ] },

    { h2: 'Presenza', scheda: 'presenza', p: [
      'Chi è presente, in due modi diversi. La scheda è nel piano Essenziale e vale anche con i Pew spenti e con i giochi chiusi: è una regola del canale.',
      '<strong>La presenza dichiarata</strong>: chi scrive in chat la tua frase (di serie <code>!presente</code>) è presente a questa diretta, sulla sua piattaforma. La frase si confronta intera: maiuscole e spazi non contano, «ciao !presente» non vale. Chi aveva la vecchia di serie, <code>!pew presente</code>, passa alla nuova; una frase scritta da te resta tua.',
      '<strong>La serie</strong>: in «Monete per gradino» scrivi le monete di ogni presenza di fila, separate da virgole (per esempio 1, 5, 10, 15). La prima presenza vale il primo gradino, la seconda di fila il secondo; dopo l\'ultimo si resta lì o si ricomincia. Chi salta una diretta riparte dal primo. Le monete arrivano una volta per diretta e solo mentre sei in onda; fuori diretta la presenza vale per la porta, ma la serie non si muove. Una riga sotto rilegge la serie coi numeri.',
      '<strong>La porta</strong>, accesa di serie: chi non ha scritto la frase in questa diretta non guadagna monete dai messaggi e dal tempo guardato, non mette Bit (o Kicks) nel salvadanaio da spendere e non gioca. Ogni pezzo si spegne da solo. Le monete degli eventi restano, un cheer arriva sempre a te, e restano liberi <code>!giochi</code>, <code>!monete</code>, <code>!classifica</code>, <code>!regala</code>, <code>!sblocca</code> e i comandi dello staff. Tu non passi dalla porta. Chi la trova chiusa se lo sente ricordare, una volta per diretta, con il ricordo di serie o con il tuo ({nome}, {frase}, {cosa}).',
      '<strong>La risposta in chat</strong>: il bot risponde una volta per diretta a chi si presenta. Con la risposta della serie quando ci sono monete o quando l\'hai scritta tu ({nome}, {serie}, {monete}, {moneta}), se no con la conferma «presente» ({nome}). Ognuna si spegne da sola.',
      'Se vuoi che chi si presenta compaia anche in diretta, col suo nome sotto un tuo effetto, quello è un effetto dei Pew: il tasto «L\'effetto a schermo» porta alla scheda Pew, carta «La presenza a schermo».',
      'Premi «Salva la presenza». Più sotto c\'è l\'altra presenza, quella che si conta da sola.',
    ] },

    { h3: 'Presenze e saluti' },
    { p: [
      'Questa presenza non si scrive: si conta da sola, ed è diversa da quella dichiarata qui sopra.',
      'Chi resta in chat almeno dieci minuti è <strong>presente</strong> a quella diretta, anche in silenzio; su Kick basta un messaggio durante la diretta. Presente anche alla diretta dopo, la sua <strong>serie</strong> sale a due. Chi ne salta una riparte da uno, e il record resta.',
      'A ogni diretta contata arriva un bonus: <strong>bonus × serie</strong>, fino al tetto. Con i valori di base sono 10 monete alla prima diretta, 30 alla terza di fila, 100 dalla decima in poi.',
      'Una diretta è una sessione: se il bot o Twitch cadono e tornano entro mezz\'ora, è ancora la stessa. Ognuno vede la sua serie con <code>!serie</code>, e la classifica con <code>!classificaserie</code>, che in fondo dice anche a che punto è chi l\'ha chiesta.',
    ] },
    { tabella: [
      ['Controllo', 'Di base', 'Limiti', 'Cosa fa'],
      ['«Conta le presenze e le serie»', 'acceso', 'acceso o spento', 'Spento: niente serie, niente bonus, niente saluti, e <code>!serie</code> non risponde.'],
      ['«Bonus per diretta di fila»', '10', '0–100.000', 'Il bonus base, moltiplicato per la serie.'],
      ['«Il bonus smette di crescere a»', '10', '1–365', 'Oltre questa serie il bonus resta fermo.'],
      ['«Ai traguardi il bot lo dice in chat»', 'acceso', 'acceso o spento', 'A 3, 5, 10, 25, 50 e 100 dirette di fila il bot lo annuncia, al massimo una volta al minuto.'],
    ] },
    { p: ['Sotto «Il bot che ti riconosce» ci sono i saluti. Al primo messaggio di una persona nuova, e a chi torna dopo un po\', il bot scrive una frase.'] },
    { tabella: [
      ['Controllo', 'Di base', 'Limiti', 'Cosa fa'],
      ['«Saluta chi arriva e chi torna»', 'acceso', 'acceso o spento', 'Accende i saluti. Funziona solo con «Conta le presenze e le serie» acceso.'],
      ['«Alla prima volta»', '«Ciao {user}, è la tua prima volta qui: fai come a casa tua.»', 'fino a 200 caratteri', 'Il saluto a chi scrive per la prima volta. Vuoto: nessun saluto.'],
      ['«A chi torna»', '«Ehi {user}, sono passati {giorni} giorni: che bello rivederti.»', 'fino a 200 caratteri', 'Il saluto a chi torna dopo un\'assenza. Vuoto: nessun saluto.'],
      ['«Dopo quanti giorni di assenza»', '21', '2–365', 'Dopo quanti giorni senza farsi vedere una persona «torna».'],
      ['«Solo mentre sei in diretta»', 'acceso', 'acceso o spento', 'Spento: il bot saluta anche a canale spento.'],
    ] },
    { p: [
      'Nei testi puoi usare <code>{user}</code>, <code>{giorni}</code>, <code>{serie}</code> e <code>{dirette}</code>.',
      'Su Twitch la prima volta la segnala Twitch stesso. Se il primo messaggio di una persona è un comando, il saluto non parte. Il bot non saluta a raffica: al massimo un saluto ogni 45 secondi e sei ogni dieci minuti, così un raid non diventa una pioggia di benvenuti.',
      'Se ti sei costruito un Modulo sul primo messaggio, vince il tuo e il bot non dice il saluto della prima volta.',
      'Premi «Salva presenze e saluti».',
    ] },

    { h2: 'Monete', scheda: 'monete', p: [
      'Le monete del canale in un posto solo: si guadagnano guardando, scrivendo e presentandosi, e si spendono nei giochi, nel negozio e nei Pew. La scheda è nel piano dei giochi, l\'Essenziale.',
      'Solo il proprietario vede la riga per aggiustare le monete a mano e il rimando per portare qui i punti da un altro bot. Il tasto «Chi conta come presente» porta alla scheda Presenza, dove sta la porta.',
    ] },

    { h3: 'Il nome delle monete' },
    { p: [
      'In «Come si chiamano le monete» scrivi il nome della moneta, fino a 20 caratteri. Il bot lo usa in tutti i messaggi dei giochi. Premi «Salva il nome».',
      'Sotto, in «Come se ne parla in chat», vedi quattro frasi già scritte col tuo nome: «le tue Semi di girasole», «i tuoi Semi di girasole», «la tua…», «il tuo…». Scegli quella che suona giusta, e il bot accorda così le parole intorno al nome, per esempio in !giochi. Finché non scegli vale quella segnata «di base»: per «monete» è «le tue», per un nome tuo dipende da come finisce la prima parola. Se cambi nome e non scegli di nuovo, torna la base del nome nuovo. Con la chat in inglese la scelta non c\'è: lì le parole intorno non cambiano.',
    ] },

    { h3: 'Punti & classifica' },
    { p: ['Qui decidi come si guadagnano le monete, a chi non arrivano e quando smettono di arrivare. Ci sono tre entrate che arrivano da sole, e si sommano.'] },
    { tabella: [
      ['Entrata', 'A chi', 'Quando', 'Di base'],
      ['Messaggio', 'a chi scrive', 'al massimo una volta ogni 60 secondi a testa, anche a canale spento', '2 monete'],
      ['Presenza', 'a chi è in chat, anche in silenzio (su Kick a chi scrive)', 'ogni 5 minuti, solo in diretta', '5 monete'],
      ['In più, a chi scrive', 'a chi ha scritto in quei 5 minuti', 'ogni 5 minuti, solo in diretta', '5 monete'],
    ] },
    { p: [
      'Tutto quello che arriva da solo passa da una porta sola, con le regole sempre nello stesso ordine: chi è, se l\'entrata è accesa, se il messaggio conta, il silenzio, i moltiplicatori, i tetti. Anche il bonus delle serie di presenze passa di lì. Giochi, negozio e Moduli invece no: sono scambi che decide qualcuno, e non hanno tetti.',
      '«Arrivano anche da sole: coi messaggi, con la presenza e con le serie» spegne tutte e tre le entrate insieme: le monete si guadagnano solo giocando, coi Moduli e con quello che dai tu.',
    ] },
    { tabella: [
      ['Controllo', 'Di base', 'Limiti', 'Cosa fa'],
      ['«Quanti in classifica»', '5', '3–10', 'Quante righe mostra <code>!classifica</code>.'],
      ['«Arrivano anche da sole: coi messaggi, con la presenza e con le serie»', 'acceso', '', 'Spento, niente cresce da sé.'],
      ['«Punti per messaggio»', '2', '0–1000', 'Monete a chi scrive. A 0 questa entrata si spegne.'],
      ['«…ogni quanti secondi»', '60', '5–3600', 'Ogni quanto una persona può riprendere le monete per messaggio.'],
      ['«Lettere minime perché conti»', '0', '0–100', 'Un messaggio più corto non conta. A 0 conta tutto.'],
      ['«Anche a canale spento, se il bot è in chat»', 'acceso', '', 'Spento, le monete per messaggio arrivano solo in diretta.'],
      ['«I comandi (!slot, !monete…) non contano»', 'spento', '', 'Un messaggio che comincia con ! non conta.'],
      ['«Lo stesso messaggio ripetuto non conta»', 'spento', '', 'Lo stesso testo di prima, spazi e maiuscole a parte, non conta.'],
      ['«Presenza, a tutti quelli in chat»', '5', '0–10.000', 'Monete ogni 5 minuti a chi è in chat, anche a chi guarda e basta.'],
      ['«In più, a chi ha scritto»', '5', '0–10.000', 'In più, a chi in quei 5 minuti ha scritto un messaggio che conta.'],
      ['«Abbonati: quante volte tanto»', '1,5', '1–10', 'Moltiplica la presenza e la parte in più di un abbonato.'],
      ['«VIP: quante volte tanto»', '1,25', '1–10', 'Moltiplica la presenza e la parte in più di un VIP.'],
      ['«Presenza intera per i primi (minuti)»', '0', '0–600', 'Per quanti minuti di silenzio la presenza resta intera.'],
      ['«Poi ogni 5 minuti cala di (% della presenza)»', '15%', '0–100%', 'Quanta presenza perde ogni 5 minuti chi resta zitto.'],
      ['«Ma non sotto il (% della presenza)»', '35%', '0–100%', 'La presenza più piccola di chi resta zitto.'],
      ['«Dopo tanti minuti, più niente (0 = mai)»', '0', '0–1440', 'Dopo tanti minuti di silenzio la presenza non vale più niente, finché non scrive.'],
      ['«Al massimo in una diretta, a testa (0 = nessun tetto)»', '0', '', 'Quante monete automatiche può prendere una persona in una diretta. A canale spento, in una giornata.'],
      ['«Non arrivano più da sole a chi ne ha (0 = nessun tetto)»', '0', '', 'Oltre questo saldo le monete automatiche non arrivano più. Le vincite sì.'],
      ['«Escludi anche (nomi separati da spazi o virgole)»', 'nessuno', 'fino a 200 nomi', 'Chi non riceve mai monete automatiche, per esempio un tuo secondo account.'],
    ] },
    { p: [
      'Sotto ogni gruppo di caselle il pannello <strong>rilegge le regole coi numeri</strong>, mentre le cambi: quanto prende ogni 5 minuti chi scrive (e un abbonato, un VIP), cosa succede minuto dopo minuto a chi guarda senza scrivere, e fin dove arrivano i tetti. Subito sotto, «In una diretta di due ore» fa i conti: quanto prende chi scrive spesso, chi ogni tanto e chi guarda in silenzio. Sono i conti del bot, arrotondamenti compresi, non una stima a parte: con 1 di presenza, per esempio, la riga ti dice da che minuto chi sta zitto non prende più niente. Premi «Salva punti».',
      `Un messaggio che <strong>non conta</strong> non porta monete, non vale come partecipazione e non interrompe il silenzio: chi scrive <code>!monete</code> ogni cinque minuti non torna a quota piena. I moltiplicatori si leggono dai distintivi dei messaggi: chi non ha mai scritto non li ha. Chi è abbonato e VIP prende quello degli abbonati. Con i valori di base, presenza e partecipazione danno 10 monete ogni cinque minuti a chi guarda e scrive (${CIFRA(presenzaOraria({}))} all'ora), 15 a un abbonato, 13 a un VIP.`,
      'Chi resta in silenzio continua a guadagnare, ma <strong>gradualmente meno</strong>: un gradino ogni 5 minuti senza scrivere, fino alla presenza più piccola, e se lo scegli si ferma del tutto dopo tanti minuti. Chi torna a scrivere <strong>risale subito a quota piena</strong>. Chi esce dalla chat e rientra riparte da capo. Il conto sta nel database: un riavvio del bot non lo azzera. Con i valori di base:',
    ] },
    { tabella: [
      ['Minuti senza scrivere', '0', '5', '10', '15', '20', '25 e oltre'],
      ['Monete di presenza', ...[0, 1, 2, 3, 4, 5].map((g) => String(PRESENZA_IN_SILENZIO(g)))],
    ] },
    { p: [
      `In una diretta di due ore, con i valori di base, chi scrive spesso prende ${CIFRA(DIRETTA_DI_SERIE().spesso)} monete, chi scrive ogni tanto ${CIFRA(DIRETTA_DI_SERIE().ogniTanto)}, chi guarda in silenzio ${CIFRA(DIRETTA_DI_SERIE().silenzio)}.`,
      '<strong>I bot non prendono mai monete</strong>, e non è una scelta: quelli di servizio, quelli che lo scudo conosce e quelli della tua lista «Blocca sempre». Non salgono in classifica e non vincono premi. Lo stesso vale per le ore guardate e le serie di presenze. Se lo scudo prende per bot una persona, mettila fra gli esentati dello scudo e torna a ricevere.',
      '<strong>L\'ora doppia</strong>: per un tempo che scegli, tutto quello che arriva da solo vale due volte (o fino a cinque). La accendi qui con «Accendi l\'ora doppia», o in chat un moderatore scrive <code>!doppio 30</code> per mezz\'ora, <code>!doppio 60 3</code> per un\'ora al triplo, <code>!doppio stop</code> per finire. Salvare le regole non la spegne, e un riavvio non la allunga.',
      'La lista di chi è in chat la dà Twitch ogni 5 minuti: serve il permesso «ore guardate», che vedi nella scheda «Stato». Kick una lista così non la dà: lì conta chi scrive, e un messaggio vale dieci minuti. Chi sta su Twitch e su Kick con lo stesso nome conta una volta.',
    ] },

    { h3: 'Quanto durano le monete' },
    { p: [
      'Nella carta «Punti & classifica», sotto «Quanto durano», scegli per ogni modo di guadagnare quanto valgono le monete: stando in chat, giocando (quello che un gioco dà in più della posta, e i premi), da premi e Moduli, date da te o dallo staff (anche quelle importate da un altro bot). Di base non scadono: se non tocchi niente, non cambia niente.',
      'Le scelte: non scadono, dopo una settimana, un mese, tre mesi, un anno, oppure a fine settimana, mese, stagione (marzo, giugno, settembre, dicembre) o anno. «Dopo» conta i giorni da quando si guadagnano, «a fine» è la stessa data per tutti. Si scade a mezzanotte, nel fuso del canale. Accanto a ogni scelta il pannello dice fino a quando varrebbe una moneta guadagnata adesso.',
      'Una moneta prende la sua scadenza quando nasce, e la tiene anche quando passa di mano: puntarla, regalarla o farsela rubare non la allunga. <strong>Si spendono prima quelle che scadono prima</strong>, nel negozio come nei giochi, e una vincita restituisce la posta con le sue date: solo la parte in più nasce «giocando». Un rimborso del negozio rimette proprio le monete che erano state spese.',
      'Le monete che c\'erano prima non scadono, perché sono state guadagnate con regole che dicevano così. Se vuoi una data anche per quelle, il pannello ti dice quante sono e di quante persone, e con «Fai scadere anche queste» dai a tutte la stessa scadenza. Non si torna indietro.',
      'In chat <code>!monete</code> dice anche quante ne scadono per prime e quando: «20 scadono domenica». Una moneta scaduta non si spende e non conta in classifica, dallo scoccare della mezzanotte.',
    ] },

    { h3: 'Dagli eventi di Twitch' },
    { p: [
      'Le monete che dai a chi ti segue la prima volta, a chi si abbona o rinnova (una cifra per ogni tier), a chi regala abbonamenti (per ognuno), ogni cento Bit, a chi porta un raid e al primo messaggio di sempre di una persona. Tutto a zero di serie.',
      'Valgono anche con «Arrivano anche da sole» spento e non hanno tetti: le scegli tu. Un abbonamento regalato le dà a chi regala, non a chi lo riceve; chi resta anonimo non riceve niente; un follow durante un attacco di bot non vale. I bot e chi hai escluso non ne prendono.',
    ] },

    { h3: 'Come si perdono' },
    { p: [
      '<strong>La moderazione</strong>: un timeout può togliere una parte (in percentuale) o un numero fisso, un ban una parte o tutto, un messaggio cancellato un numero fisso. Vale per quello che fai tu, i moderatori e il bot: il bot lo vede dalla chat di Twitch. Un timeout di un secondo cancella i messaggi e basta, e conta come un messaggio cancellato. Tu non perdi mai.',
      '<strong>L\'assenza</strong>: chi non si vede da tanti giorni perde una parte delle sue monete ogni settimana, e dopo altri giorni, se vuoi, le perde tutte. Vedersi vuol dire scrivere in chat o esserci mentre sei in diretta. Il conto parte da quando accendi la regola.',
      '<strong>Le stagioni</strong>: ogni mese o ogni tre mesi le monete ripartono da zero o da una parte di quelle che si avevano. La classifica finale resta nel registro, e se vuoi il bot dice in chat i primi tre. Cambiare da «ogni mese» a «ogni tre mesi» non chiude una stagione.',
      'Sotto le regole una riga dice coi numeri cosa succede a chi ha 1.000 monete. Tutto è spento di serie.',
    ] },

    { h3: 'Il registro delle monete' },
    { p: [
      'Le monete date e tolte dalle regole e dallo staff: moderazione, assenze, stagioni, eventi, quelle date a mano dal pannello e quelle in chat con <code>!monete dai @nome 100</code>, <code>!monete togli @nome 100</code> e <code>!monete imposta @nome 500</code>, che può usare solo lo staff. Per ognuna: quando, chi, quante, perché e chi l\'ha deciso. Si tiene novanta giorni.',
      '«Annulla» rimette esattamente quello che è stato tolto, con le stesse scadenze (una moneta scaduta nel frattempo non torna), o riprende quello che è stato dato, quanto ce n\'è ancora. Si annulla una volta sola.',
      'In cima, le monete in circolazione: quante ce ne sono, quante persone ne hanno, quante ne sono nate e sparite negli ultimi sette giorni. Un regalo o un furto passano monete da una persona all\'altra e non cambiano niente; una puntata conta solo quello che si vince o si perde. Sotto, le stagioni passate coi loro primi tre.',
    ] },

    { h3: 'Per giocare bisogna esserci' },
    { p: [
      'Le attese dicono quanto spesso si gioca, non chi gioca. Con «Un gioco ogni quanti messaggi» una partita costa qualche messaggio scritto in chat: chi viene solo per i giochi prima deve parlare con te. A zero la regola è spenta, ed è così di base.',
      'Valgono i messaggi che contano per le monete (le lettere minime e i messaggi ripetuti li decidi sopra), ma mai i comandi: scrivere <code>!slot</code> non è parlare. Se ne mettono da parte al massimo per i giochi che scegli in «Giochi messi da parte»: chi chiacchiera per un\'ora non si ritrova cento partite pronte.',
      'Paga chi apre una partita o ci entra: i giochi da solo, le sfide, quelli di tutti insieme e quelli con la webcam. Non costano niente le mosse di una partita già aperta (<code>!accetta</code>, <code>!carta</code>, <code>!passa</code>), il saldo, la classifica, abbracci e cinque. Tu e i moderatori giocate sempre. Si paga quando si gioca davvero: un comando scritto male, o un gioco in attesa, non costano niente.',
      'Chi non ha abbastanza messaggi se lo sente dire una volta, con quanti ne mancano, e di nuovo solo dopo che ha scritto ancora. La frase la trovi nella Personalità, fra quelle dei giochi. Il conto sta nel database: un riavvio del bot non lo azzera.',
    ] },

    { h3: 'Classifica & VIP' },
    { p: [
      'Il premio in VIP. Sono <strong>due gare</strong> indipendenti: «Chi ti segue sempre», cioè chi ha più monete nella classifica del pubblico, e «Chi mette i Bit», cioè la classifica dei Bit di Twitch. Puoi accenderne una, l\'altra o tutt\'e due.',
      'Se in cima alla carta vedi «Per assegnare i VIP serve un permesso in più», premi «Concedi i permessi»: senza, il bot non può dare il VIP.',
    ] },
    { tabella: [
      ['Controllo', 'Di base', 'Limiti', 'Cosa fa'],
      ['Interruttore della gara', 'spento', 'acceso o spento', 'Accende la gara.'],
      ['«Si premia ogni»', 'settimana per le monete, mese per i Bit', 'settimana o mese', 'Il premio si assegna sette o trenta giorni dopo il precedente.'],
      ['Posizioni', 'monete: una da 3 dirette; Bit: re 4, principe 2, cavaliere 1', 'da 1 a 5', '«Aggiungi una posizione» ne aggiunge una, «Togli» la toglie.'],
      ['Nome della posizione («come lo chiami»)', 'vuoto per le monete', 'fino a 24 caratteri', 'La parola che esce in chat. Vuoto: «1° posto», «2° posto».'],
      ['«VIP per» … «dirette»', 'vedi le posizioni', '1–60', 'Quante dirette dura il VIP di quella posizione.'],
      ['«Salta chi ha già il VIP per sempre (il premio scorre al successivo)»', 'acceso', 'acceso o spento', 'Chi ha già il VIP per sempre non viene premiato: il posto va al successivo.'],
      ['«Quando il re torna a scrivere» (solo Bit)', '«{user} è il re dei Bit, con {bit} Bit. Bentornato.»', 'fino a 200 caratteri', 'La frase per il primo dei Bit quando torna a scrivere. Segnaposto <code>{user}</code>, <code>{bit}</code> e <code>{titolo}</code>. Vuoto: il bot non dice niente.'],
    ] },
    { p: [
      'Premi «Salva premio». Il bot controlla ogni ora se è passato il periodo, e allora dà il VIP ai primi della gara.',
      '<strong>Dirette, non giorni.</strong> Il conto scende quando una diretta <em>finisce</em>: se salti una settimana, il premio ti aspetta. Se il bot è giù proprio alla fine di una diretta, quel giro non si conta e il premio dura una sera in più.',
      'Né il tuo staff né tu entrate fra i candidati: Twitch non dà il VIP a un moderatore, quindi il posto scorre a chi può riceverlo. Chi vince il primo posto dei Bit porta una corona accanto al nome nella chat a schermo fino al premio dopo. Se Twitch non risponde con la classifica dei Bit, il premio non salta: il bot riprova più tardi.',
      'Il VIP si dà anche a voce («vip a nome», scheda «Comandi vocali») o in chat con <code>!vip @nome</code>: quelli durano un tempo, di base una settimana, non delle dirette.',
      'Solo il proprietario vede la riga per aggiustare le monete. Scrivi il «nome utente» e quante monete, col meno per toglierle («es. 100 o -50»), poi premi «Aggiusta» seguito dal nome della moneta. Il pannello mostra il saldo nuovo. Il saldo non scende mai sotto zero, e ogni volta si muovono al massimo un milione di monete. Serve a riparare un errore senza farlo vedere in chat; la ricetta «Dai monete (mod)» invece la vedono tutti.',
      'Se manca il nome o il numero, il pannello scrive «Scrivi il nome e quante monete (con il meno per toglierle).». Il nome va scritto come su Twitch, da 2 a 30 caratteri fra lettere, cifre e trattino basso.',
      'Sotto, il proprietario trova anche il rimando per chi arriva da un altro bot: i punti che il tuo pubblico ha là si portano qui dalla scheda «Comandi», carta «Porta qui quello che hai già». Il tasto «Vai a Comandi» ti porta lì. I punti si sommano alle monete una volta sola: importare di nuovo lo stesso elenco non li raddoppia. Come si fa è spiegato nel <a href="/manuale/moduli">manuale dei comandi</a>.',
      'Le classifiche delle monete stanno nella scheda «Statistiche»: ci arrivi con «Vedi le classifiche».',
      'In fondo, «VIP a tempo attivi» elenca i VIP dati dal bot: per quelli del premio vedi quante dirette restano («ancora 3 dirette»), per gli altri fino a quando durano, o «per sempre». Accanto c\'è da dove vengono: «premio», «dal comando in chat» o «a voce».',
    ] },

    { h2: 'Giochi', scheda: 'giochi', p: [
      'Minigiochi per la chat. Giochi, monete, classifiche e premio in VIP sono nel piano Essenziale, quello gratuito.',
      'La scheda la usano il proprietario del canale e i moderatori del pannello.',
      'La scheda ha tre parti, che scegli con le linguette sotto il titolo: «I giochi» (ogni gioco, chi aspetta di più, i giochi tuoi e quelli del sito), «Giochi automatici» e «Citazioni e battute». Le monete hanno una scheda loro, «Monete»: il tasto «Da dove vengono le monete» ti porta lì. Il pannello si ricorda l\'ultima che hai aperto. La ricerca, il giro guidato e i link dalle altre schede aprono da soli la parte giusta.',
      'Ogni carta ha il suo tasto per salvare. Se cambi qualcosa e il tasto non è in vista, in basso compare il riquadro «Modifiche non salvate» con il nome della carta: da lì la mostri, salvi o annulli. Se rimetti a mano com\'era, il riquadro sparisce. Resta anche se passi a un\'altra parte della scheda senza salvare, così non perdi quello che hai lasciato indietro.',
    ] },

    { h3: 'Minigiochi' },
    { p: [
      'È l\'interruttore generale. La spunta «Attiva i minigiochi in chat» è accesa di base.',
      'Da spenta, i comandi dei giochi e dei giveaway non rispondono, le monete per messaggio, presenza e partecipazione non arrivano, le manche e il boss non partono e un giveaway non si apre. Monete, classifiche e regole restano salvate.',
      'Il link «Manuale dei giochi e delle monete» apre questa pagina.',
    ] },

    { h3: 'Gioco per gioco' },
    { p: [
      'Ogni gioco in un posto solo: se è acceso, come si chiama e chi lo può usare, quanto costa e quanto paga, quanto si aspetta e cosa risponde il bot. I giochi sono divisi come li vede la chat con <code>!giochi</code>: «Da solo», «Contro qualcuno», «Tutti insieme», «Coccole», «Le monete», «Con la webcam» e «Per lo staff». In fondo ci sono «Gli altri comandi»: l\'elenco <code>!giochi</code>, i comandi del giveaway e quello dei giochi del sito.',
      'Ogni gioco è una riga con l\'interruttore, il nome, il comando che lo chiama e, se il gioco ha regole, quanto rende coi valori che hai scelto. Un clic sul nome lo apre, e si apre un gioco alla volta: aprendone un altro quello di prima si chiude, e il nome che hai toccato resta dove l\'hai lasciato. L\'interruttore funziona anche a gioco chiuso.',
      '«Cerca un gioco o un comando» filtra l\'elenco mentre scrivi, anche per nome del comando: <code>!carta</code> trova il blackjack. Scrivere lì non conta come una modifica da salvare.',
      'Dentro, dall\'alto: cosa fa il gioco, «Il comando» (o «I comandi», quando ne ha più d\'uno: il blackjack ha anche <code>!carta</code> e <code>!stai</code>, il boss <code>!colpisci</code>), «Il gioco» con costi e premi, «Le attese», una riga che dice coi numeri cosa succede davvero, e gli elenchi di frasi. La trivia non ha regole sue: per premi e attese segue la manche, e il suo foglio te lo dice con un link alla manche.',
    ] },
    { tabella: [
      ['Controllo', 'Cosa fa'],
      ['Interruttore', 'Spegne il comando: non risponde più e sparisce da <code>!giochi</code>. Monete, classifiche e regole restano. Quello del gioco sta accanto al nome, quelli dei comandi in più accanto a ognuno. <code>!giochi</code> e <code>!nococcole</code> sono sempre accesi: al posto dell\'interruttore hanno un punto.'],
      ['«nome tuo»', 'Il nome con cui lo chiami tu, fino a 20 caratteri fra lettere senza accenti e cifre. Con un nome tuo <strong>i nomi di serie smettono di rispondere</strong>, alias compresi. <code>!join</code> mostra «non si rinomina»: la parola d\'ingresso del giveaway si sceglie quando lo apri.'],
      ['«chi può»', '«tutti», «abbonati», «VIP» o «moderatori». Chi non ci arriva riceve una risposta che glielo dice, per esempio «!slot qui è riservato ai VIP.». Vale a salire: «abbonati» fa entrare anche VIP e moderatori, «VIP» anche i moderatori.'],
      ['«La risposta in chat»', 'La frase del bot per quel comando. Vuota, il bot usa la sua, quella che vedi in grigio, nella lingua della chat. Sotto ci sono i segnaposto che puoi usare.'],
    ] },
    { p: [
      'Un comando che di serie è dei moderatori, come <code>!boss</code> o <code>!estrai</code>, resta dei moderatori: puoi solo restringere un comando, mai aprirlo a più persone.',
      'Una famiglia spenta zittisce tutti i suoi comandi, anche quelli accesi, e il gioco lo dice appena lo apri. «Giochi in chat» e «Sorteggi» si accendono con «Attiva i minigiochi in chat», i giochi con la webcam e il puzzle nella scheda «Effetti e suoni», i giochi del sito nella carta «Giochi del sito andryxify.it».',
      'Gli stessi comandi, insieme a tutti gli altri comandi pronti del bot, stanno anche nella scheda «Comandi».',
      'Accanto al nome vedi quanto rende il gioco con i valori che hai scelto, e cambia mentre li muovi. La scritta diventa rossa quando un gioco a puntata comincia a creare monete, cioè ne restituisce più di 100 ogni 100 giocate, o quando la pesca, il boss o l\'arena automatici rendono più della presenza: in quel caso la scritta lo dice, con quanto dà la presenza.',
      'Dentro ogni gioco una riga dice coi numeri cosa succede davvero: quanto paga ogni tris della slot, quanto aspetta chi ha giocato, e quanto in più chi insiste, volta per volta. Cambia mentre scrivi.',
      `Di serie nessun gioco a puntata crea monete: contro il banco il banco vince un po', la morra è alla pari. Un gioco gratis non rende più della presenza: in un'ora di presenza e partecipazione si prendono ${CIFRA(presenzaOraria({}))} monete, e la pesca al ritmo massimo ne dà ${CIFRA(RESA('pesca').perOra)}.`,
      'Ogni gioco ha due attese. <strong>A testa</strong>: dopo che una persona ha giocato, aspetta lei. <strong>Per tutti</strong>: dopo che qualcuno ha giocato, aspetta tutto il canale. Zero vuol dire nessuna attesa. L\'attesa parte quando si gioca davvero: un comando scritto male non la consuma. Chi la trova se lo sente dire una volta, con quanto manca, poi il bot tace fino alla fine. Per <code>!colpisci</code> tace sempre, perché si scrive a raffica.',
      '<strong>Le stesse attese in tutti i giochi.</strong> In cima alla carta, «Usa le stesse attese in tutti i giochi» ti fa scrivere una volta sola l\'attesa per chi ha giocato, quella per tutto il canale, quanto aspetta in più chi insiste e dopo quante insistenze è fuori. Quello che lasci vuoto resta deciso in ogni gioco: puoi per esempio far valere per tutti solo «chi insiste aspetta 30 secondi in più» e lasciare a ogni gioco le sue attese. Sotto le caselle una riga dice la regola coi numeri, e quali giochi fanno a modo loro.',
      'Un gioco che la segue lo dice aprendolo, e le sue caselle delle attese spariscono. Con «Attese sue per questo gioco» torna a usare le sue: la pesca, per esempio, che ha senso lenta. Abbracci, bacini, cinque e lo sblocco della chat non sono giochi e tengono sempre le loro attese, e così i colpi al boss, che si danno a raffica. Spegnendo la regola per tutti ogni gioco riprende le sue, che restano salvate.',
      '<strong>Chi insiste aspetta di più.</strong> Se nelle regole di un gioco (o in quelle uguali per tutti) metti un tempo in «Chi insiste prima del tempo aspetta in più», chi riscrive il comando mentre per lui il gioco è in attesa aspetta quel tempo in più. La seconda volta il doppio, la terza il doppio ancora: con 30 secondi sono 30, poi 60, poi 120 in più. Dopo le volte che scegli (di base 5) per lui quel gioco è chiuso fino alla fine della diretta, a canale spento fino a domani. Ogni volta il bot gli dice l\'attesa nuova, e quando il gioco si chiude lo dice una volta sola. Chi poi gioca dopo aver aspettato senza insistere scende di un gradino. Vale per una persona su quel gioco, per quella diretta: la diretta dopo si riparte da zero, e un riavvio del bot non lo azzera. Tu e i moderatori non siete mai castigati. Le frasi le trovi nella Personalità, fra quelle dei giochi.',
      '<strong>I giochi di gruppo aperti da te, dai moderatori o dai giochi automatici sono un invito.</strong> Chi entra in una corsa o in un colpo aperti così non sta insistendo: il castigo non lo tiene fuori, non sale e non scende, perché quella partita non conta. Resta solo l\'attesa a testa del gioco, se l\'hai messa. Nelle partite aperte da uno spettatore vale la regola di sempre. Nelle manche, nella catena, nella conta, nell\'arena e col boss si partecipa rispondendo o colpendo, e lì il castigo non c\'entra mai.',
      '<strong>Il perdono.</strong> La carta «Chi aspetta di più» elenca chi è castigato in questa diretta, su quale gioco, a che gradino e fino a quando, con «Perdona» accanto a ognuno. In chat lo staff scrive <code>!perdona @nome</code> per tutti i giochi, o <code>!perdona @nome slot</code> per uno solo. Il perdono toglie il castigo intero, non l\'attesa normale del gioco: chi ha appena giocato aspetta comunque la sua. Le risposte del comando le cambi aprendo «Togli un castigo», fra «Per lo staff».',
      'Negli elenchi va una frase per riga. Sotto ogni elenco il pannello scrive quali segnaposto puoi usare, per esempio <code>{a}</code> e <code>{b}</code>. Una riga con un segnaposto che quel gioco non conosce non si salva: dopo il salvataggio sparisce. Nella tabella della pesca ogni riga è <code>nome | monete | rarità</code>. La rarità è un peso da 1 a 1000: 30 esce il doppio di 15.',
      'Un numero fuori dai limiti viene portato al limite più vicino. Un elenco che resterebbe vuoto non si salva: resta quello di prima.',
      'Premi «Salva i giochi»: salva insieme i comandi e le regole. Due comandi non possono avere lo stesso nome: in quel caso non salva niente e ti dice quale nome è già preso. I valori nuovi valgono dalla giocata successiva, non da quella in corso.',
      'Tutte le impostazioni, con il valore di base e i limiti:',
    ] },
    { tabella: righeRegole() },

    { h3: 'I giochi automatici' },
    { p: ['Il bot lancia da solo, ogni tanto, un gioco per tutta la chat: una manche di uno dei suoi tipi, il boss, l\'arena, la catena di parole, la conta o la corsa. Un orologio solo li fa partire tutti, così non cadono mai uno sopra l\'altro.'] },
    { tabella: [
      ['Controllo', 'Di base', 'Limiti', 'Cosa fa'],
      ['«Accendi i giochi automatici»', 'spento', 'acceso o spento', 'Accende i giochi a sorpresa.'],
      ['«Un gioco ogni almeno (minuti)»', '15', '1–360', 'Il tempo minimo fra due giochi automatici, di qualunque tipo.'],
      ['«…al massimo (minuti)»', '45', '1–360', 'Il tempo massimo. Se lo metti sotto il minimo, vale il minimo.'],
      ['«Chat viva: almeno tanti messaggi al minuto»', '1', '0–30', 'Sotto questo ritmo non parte niente. A zero parte anche con la chat ferma, per svegliarla.'],
      ['«Solo mentre sono in diretta»', 'spento', 'acceso o spento', 'Acceso: a canale spento non parte niente. Il boss e l\'arena partono comunque solo in diretta.'],
      ['«Peso», per ogni gioco', '10 per le manche, 0 per gli altri', '0–100', 'Quanto esce quel gioco rispetto agli altri: con 30 esce tre volte più di uno con 10. A zero non parte mai da solo. Accanto il pannello scrive quanti su 100.'],
      ['«Al massimo uno ogni», per ogni gioco', '0', '0–1440 minuti', 'Un limite tutto suo: il boss una volta all\'ora anche se il giro scatta ogni dieci minuti. A zero vale solo il giro.'],
    ] },
    { p: [
      'Fra uno scatto e l\'altro il bot sceglie un tempo a caso fra il minimo e il massimo. Quando scatta, sceglie un gioco fra quelli che possono partire adesso, ognuno col suo peso: niente di aperto in chat, la sua distanza passata, e quello che il gioco chiede (il boss solo se <code>!colpisci</code> risponde, una «domanda tua» solo se hai scritto delle domande). Se nessuno può, riprova al minuto dopo.',
      'Le ultime partenze di ogni gioco restano salvate: un riavvio del bot non fa arrivare il boss due volte nella stessa ora. Sotto i pesi il pannello dice quanti giochi automatici arrivano in un\'ora (o, se il giro è più lento di un\'ora, ogni quanti minuti), e quanto spesso al massimo il boss.',
      'Se prima avevi le manche automatiche, il boss o l\'arena «ogni tanti minuti», li ritrovi qui con le stesse frequenze in media, e il boss e l\'arena non più spesso di prima. Il boss e l\'arena che arrivano con un raid restano nelle loro regole.',
      'In chat <code>!manche</code> ne lancia una al volo, scelta con gli stessi pesi. Premi «Salva i giochi automatici».',
    ] },

    { h3: 'I tuoi giochi' },
    { p: [
      'Qui crei un gioco tuo. Prima scegli <strong>chi lo lancia</strong>, con uno dei due tasti: «Ci pensa il bot» o «Lo scrive uno spettatore».',
      '<strong>«Ci pensa il bot»</strong> fa una manche con il tuo materiale. Scegli il tipo nel menù a tendina, dai un nome nel campo «Nome del gioco» (fino a 60 caratteri) e riempi il riquadro che compare.',
    ] },
    { tabella: [
      ['Tipo nel menù', 'Cosa scrivi', 'Limiti'],
      ['«Quiz (domande & risposte)»', 'In «Domande», una per riga: <code>domanda | risposta1, risposta2</code>.', 'fino a 200 domande, 10 risposte ciascuna'],
      ['«Parola veloce (reflex)»', 'In «Parole», una per riga.', 'fino a 300 parole'],
      ['«Anagramma (lettere mescolate)»', 'In «Parole», parole di almeno quattro lettere, una per riga.', 'fino a 300 parole'],
      ['«Sequenza di simboli»', 'In «Simboli», i simboli separati da uno spazio, e «Quanti simboli per sequenza».', 'da 3 a 24 simboli; sequenze da 3 a 8, di base 4'],
      ['«Domanda tua (una sola)»', '«La domanda», le «Risposte accettate» separate da virgola e i «Secondi per rispondere».', 'domanda fino a 240 caratteri, 10 risposte, da 10 a 300 secondi, di base 45'],
      ['«Rebus con le emoji»', 'In «Rebus», uno per riga: <code>emoji | risposta1, risposta2</code>.', 'fino a 200 rebus'],
      ['«Impiccato (parole da scoprire)»', 'In «Parole», parole sole, senza spazi, fra 4 e 20 lettere.', 'fino a 300 parole'],
      ['«Wordle (parole di cinque lettere)»', 'In «Parole», parole di cinque lettere, senza spazi.', 'fino a 300 parole'],
    ] },
    { p: [
      'Premi «Crea gioco»: il pannello scrive «Gioco creato!». Puoi avere fino a 50 giochi così. Se manca il materiale, o per anagramma, impiccato e wordle non c\'è nemmeno una parola della misura giusta, il gioco non si crea e il pannello dice cosa manca.',
      'Il gioco nuovo entra nelle manche del suo tipo: parte a sorpresa se i giochi automatici sono accesi e quel tipo ha un peso, e con <code>!manche</code> seguito dal tipo ne apri una quando vuoi. Come il tuo materiale si mescola con quello di serie è spiegato più sotto, in «Le manche».',
      '<strong>«Lo scrive uno spettatore»</strong> fa un comando che costa monete, tira il dado e paga, o no. In «Da cosa parti» scegli una delle sei ricette, o «Parti da zero». Si apre l\'editor dei Moduli dentro questa scheda: inneschi, condizioni e azioni sono quelli del <a href="/manuale/moduli">manuale dei comandi</a>.',
    ] },
    { tabella: [
      ['Ricetta', 'Cosa fa', 'Cosa cambi di solito'],
      ['Macchinetta a monete', 'Costa una cifra fissa, e una volta su N paga. Parte col nome <code>!slot</code>.', 'costo, premio, probabilità'],
      ['Scommessa', 'Punti quanto vuoi tu: <code>!scommetti 100</code>. Se va bene raddoppi.', 'probabilità e vincita'],
      ['Furto', 'Ruba qualche moneta a qualcuno a caso. Se va male, torni a mani vuote. Parte col nome <code>!furto</code>.', 'quanto si ruba, la probabilità'],
      ['Regala monete', 'Passa monete a qualcun altro. Parte col nome <code>!regala</code>.', 'il testo'],
      ['Quante monete ho', 'Risponde con il saldo e la posizione. Parte col nome <code>!monete</code>.', 'il testo'],
      ['Dai monete (mod)', 'Un moderatore accredita monete a mano, davanti a tutta la chat: <code>!dai</code>.', 'chi può usarlo'],
    ] },
    { p: [
      'Quattro ricette partono col nome di un gioco di serie. Un comando tuo con lo stesso nome vince sempre su quello pronto: se vuoi tenerli tutti e due, cambia il nome nell\'editor.',
      'Le due cose che fanno un gioco stanno nelle condizioni: il <strong>costo</strong>, fisso o quello scritto da chi gioca con <code>$arg1</code>, e la <strong>probabilità</strong>, con il ramo <strong>«altrimenti»</strong> per quando va male.',
      'Il link «parole magiche dei giochi» apre le variabili utili a un gioco: le monete, il caso, i numeri, chi scrive. Con <code>$mossa</code> (quante monete si sono mosse davvero) e <code>$bersaglio</code> (su chi) il messaggio dice la verità anche quando a qualcuno restano meno monete di quelle in palio.',
      'Sotto, in «I giochi che hai fatto», ci sono tutti e due i tipi. Le manche hanno l\'etichetta «a sorpresa» e i tasti «Pausa», poi «Riattiva», ed «Elimina»: una manche in pausa porta l\'etichetta «in pausa» e non esce finché non la riattivi. I comandi hanno l\'etichetta «su comando» e il tasto «Modifica». Una manche non si modifica: la elimini e la rifai. «Elimina» chiede conferma, e non si torna indietro.',
    ] },

    { h3: 'Giochi del sito andryxify.it' },
    { p: [
      'I giochi di andryxify.it, come AGENTify, girano anche nella tua chat: gli spettatori scrivono <code>!ag</code> (o <code>!agentify</code>) seguito dal comando del gioco, e il bot risponde. Non c\'è niente da installare.',
      'Il collegamento si attiva da solo quando entri nel pannello passando da andryxify.it. Finché non è attivo vedi «non ancora collegato» e la spunta è bloccata. Da collegato vedi «✓ collegato al sito».',
      'Accendi «Fai giocare la chat ai giochi del sito» e premi «Salva».',
    ] },

    { h3: 'Citazioni' },
    { p: [
      'Le frasi memorabili della chat, numerate. Scrivi la frase nel campo (fino a 400 caratteri) e premi «Aggiungi»: il pannello ti dice il numero che ha preso.',
      'Nell\'elenco ogni citazione ha il numero, il testo e il tasto «Rimuovi». Quelle importate con autore e data li mostrano accanto al testo.',
    ] },
    { tabella: [
      ['In chat', 'Chi', 'Cosa fa'],
      ['<code>!cita</code>', 'tutti', 'Una citazione a caso.'],
      ['<code>!cita 12</code>', 'tutti', 'La citazione numero 12.'],
      ['<code>!cita aggiungi testo</code>', 'mod e streamer', 'Salva una citazione nuova.'],
      ['<code>!cita rimuovi 12</code>', 'mod e streamer', 'Toglie la numero 12.'],
    ] },
    { p: ['Per portarle da x.la apri «Importa citazioni (da x.la)». x.la disegna le frasi con JavaScript, e copiare la pagina alla cieca prende solo il guscio vuoto. Ci sono due modi che funzionano.'] },
    { passi: [
      { t: 'Bottone magico. ', d: 'Trascina «Prendi le quote da x.la» nella barra dei preferiti del browser, o premi «copia il codice» e incollalo come indirizzo di un preferito. Apri la tua pagina x.la, aspetta che compaiano le frasi scorrendo fino in fondo, e clicca il preferito: copia tutto da solo. Torna qui e incolla nel riquadro.' },
      { t: 'A mano. ', d: 'Sulla pagina x.la già caricata seleziona le frasi col mouse e incollale nel riquadro. Il pannello riconosce nome utente e data, nel formato frase, a capo, <code>autore | data</code>.' },
    ] },
    { p: [
      'Premi «Riconosci e importa»: il pannello dice quante citazioni ha importato, quante con autore e quante con data, e salta i doppioni. Se incolli il guscio di x.la al posto delle frasi, lo riconosce e ti spiega cosa fare.',
      'Per altri siti incolla il link nel campo «…oppure incolla un link (per altre fonti)» e premi «Estrai dal link». Le frasi trovate finiscono nel riquadro: controllale, poi importale.',
    ] },

    { h3: 'Battute' },
    { p: [
      'Le battute che funzionano nel tuo canale. Scrivi la battuta (fino a 300 caratteri) e premi «Aggiungi». Una battuta già presente, o più corta di tre caratteri, non entra.',
      'Il bot le dice con <code>!battuta</code>, e <code>!battuta 3</code> dice la numero 3. Con «Ogni tanto ne dice una da solo» acceso le dice anche di sua iniziativa. Serve la chat autonoma accesa nella scheda «Personalità» (vedi il <a href="/manuale/bot">manuale del bot</a>): senza, la spunta è bloccata e il pannello lo spiega.',
      'Esce sempre la battuta meno detta di recente, e quelle che fanno ridere escono più spesso: dopo ogni battuta il bot conta quante persone ridono davvero in chat. Nell\'elenco vedi «risate» (risate su volte detta), «mai detta» per quelle nuove, «inventata» per quelle che il bot si è inventato con l\'IA, e il tasto «Rimuovi».',
      'In chat <code>!battuta aggiungi testo</code> e <code>!battuta togli 3</code> li usano mod e streamer.',
    ] },

    { h2: 'I comandi dei giochi in chat' },
    { p: [
      'Funzionano appena i minigiochi sono accesi, senza configurare niente. <code>!giochi</code> risponde a chi lo chiede con i giochi accesi che <strong>lui</strong> può usare, coi nomi che hai scelto tu: un gioco riservato ai moderatori non compare a chi non lo è.',
      'L\'elenco è diviso per come si gioca: «Da solo», «Contro qualcuno», «Tutti insieme», «Coccole», «Le tue monete» (col nome della tua moneta) e «Con la webcam». Accanto a ogni gioco c\'è cosa scrivere dopo il nome, per esempio <code>!duello @nome posta</code>, e in fondo come chiedere le regole di un gioco.',
      'Con <code>!giochi</code> e il nome di un gioco, per esempio <code>!giochi slot</code>, il bot spiega come si gioca, coi nomi e i numeri del tuo canale: per esempio quanto costa una giocata della slot o quanti secondi ha la chat per battere il boss. Funziona anche con una mossa: <code>!giochi carta</code> spiega il blackjack. Se il gioco è riservato a qualcuno lo aggiunge, e se è spento o non esiste lo dice e rimanda a <code>!giochi</code>.',
      'Le risposte a chi chiede qualcosa, come l\'elenco, il saldo, la classifica o quanto aspettare, su Twitch e Kick si agganciano al suo messaggio. Su YouTube cominciano col suo nome.',
    ] },
    { tabella: [
      ['Comando', 'Anche', 'Cosa fa', 'Attesa'],
      ['<code>!giochi</code>', 'nessuno', 'Elenca i giochi accesi che può usare chi lo chiede. <code>!giochi slot</code> spiega quel gioco.', 'nessuna'],
      ['<code>!dado</code>', '<code>!roll</code>', 'Tira un dado. <code>!dado 2d20</code> per tirarne altri.', ATT('dado')],
      ['<code>!moneta</code>', '<code>!coin</code>', 'Testa o croce.', ATT('moneta')],
      ['<code>!8ball</code>', '<code>!palla8</code>', 'Risponde a una domanda. Serve la domanda.', ATT('8ball')],
      ['<code>!monete</code>', '<code>!punti</code> <code>!bilancio</code>', 'Quante ne hai, e se alcune scadono quante e quando.', 'nessuna'],
      ['<code>!perdona @nome</code>', '<code>!perdono</code> <code>!pardon</code>', 'Toglie il castigo a chi ha insistito troppo in un gioco. Col nome del gioco dopo (<code>!perdona @nome slot</code>) solo su quello. L\'attesa normale del gioco resta. Solo mod e streamer.', 'nessuna'],
      ['<code>!doppio 30</code>', '<code>!doppie</code>', 'L\'ora doppia per mezz\'ora: quello che arriva da solo vale di più. <code>!doppio 60 3</code> per un\'ora al triplo, <code>!doppio stop</code> per finire. Solo mod e streamer.', 'nessuna'],
      ['<code>!classifica</code>', '<code>!top</code>', 'I primi del pubblico, e dove sei tu.', 'nessuna'],
      ['<code>!classifica mod</code>', '<code>!classificamod</code> <code>!classificastaff</code> <code>!topmod</code>', 'I primi dello staff.', 'nessuna'],
      ['<code>!slot</code>', 'nessuno', 'Macchinetta: paghi, giri, forse vinci.', ATT('slot')],
      ['<code>!duello @nome</code>', '<code>!duel</code>', 'Sfida chi è in chat. Vince uno dei due.', ATT('duello')],
      ['<code>!trivia</code>', '<code>!quiz</code>', 'Apre una domanda per tutti.', ATT('manche')],
      ['<code>!manche</code>', '<code>!gioca</code>', 'Apre una manche a caso fra quelle del giro. <code>!manche impiccato</code> per sceglierla.', ATT('manche')],
      ['<code>!pesca</code>', '<code>!fish</code>', 'Cala la canna. Può uscire di tutto.', ATT('pesca')],
      ['<code>!roulette</code>', '<code>!rul</code>', 'Punti su rosso, nero, verde o un numero.', ATT('roulette')],
      ['<code>!furto @nome</code>', '<code>!rapina</code>', 'Provi a rubare. Se ti beccano, paghi.', ATT('furto')],
      ['<code>!conta</code>', '<code>!count</code>', 'Apre la conta: la chat scrive 1, 2, 3, un numero a testa e mai due di fila.', ATT('conta')],
      ['<code>!catena</code>', '<code>!parole</code>', 'Apre la catena di parole: ogni parola comincia con le ultime due lettere della precedente.', ATT('catena')],
      ['<code>!colpo</code>', '<code>!heist</code>', 'Organizzi un colpo, o entri nella banda. <code>!colpo 100</code> per scegliere la posta.', ATT('colpo')],
      ['<code>!boss</code>', 'nessuno', 'Fa arrivare un boss da battere insieme. Solo mod e streamer.', 'nessuna'],
      ['<code>!colpisci</code>', '<code>!attacca</code> <code>!hit</code>', 'Colpisci il boss di turno.', ATT('boss')],
      ['<code>!arena</code>', 'nessuno', 'Apre le iscrizioni all\'arena delle emote. <code>!arena ferma</code> la annulla. Solo mod e streamer.', ATT('arena')],
      ['<code>!combatti</code>', '<code>!fight</code>', 'Entri nell\'arena, quando si entra col comando.', 'nessuna'],
      ['<code>!emote Kappa</code>', 'nessuno', 'Scegli l\'emote con cui combatti nell\'arena. Senza emote ti dice quella che hai.', '5s a testa'],
      ['<code>!blackjack 50</code>', '<code>!bj</code> <code>!21</code>', 'Una mano contro il banco: due carte a te e due a lui, una coperta.', ATT('blackjack')],
      ['<code>!carta</code>', 'nessuno', 'Un\'altra carta nella tua mano di blackjack.', 'nessuna'],
      ['<code>!stai</code>', '<code>!stand</code>', 'Ti fermi: gioca il banco, e si vede chi vince.', 'nessuna'],
      ['<code>!corsa 2 50</code>', '<code>!race</code>', 'Punti su un corridore, col numero o col nome. <code>!corsa</code> da solo apre le puntate.', ATT('corsa')],
      ['<code>!patata</code>', '<code>!potato</code>', 'Lanci la patata bollente: ce l\'hai in mano tu.', ATT('patata')],
      ['<code>!passa @nome</code>', '<code>!pass</code>', 'Passi la patata a chi è in chat. Senza nome va a qualcuno a caso.', 'nessuna'],
      ['<code>!regala @nome 50</code>', '<code>!dona</code>', 'Passi monete a qualcun altro.', 'nessuna'],
      ['<code>!duello @nome 50</code>', 'nessuno', 'Un duello con la posta: l\'altro accetta o rifiuta, e chi vince prende la posta dell\'altro.', `${ATTESA(DI_SERIE('duello').scadenza)} per rispondere`],
      ['<code>!accetta</code>', 'nessuno', 'Accetti la sfida con posta che ti hanno fatto.', 'nessuna'],
      ['<code>!rifiuta</code>', 'nessuno', 'Dici di no, e nessuno perde niente.', 'nessuna'],
      ['<code>!morra carta</code>', '<code>!rps</code>', 'Sasso, carta o forbice contro il bot. <code>!morra carta 20</code> per giocarci delle monete.', ATT('morra')],
      ['<code>!sblocca</code>', 'nessuno', `Spendi monete per mettere la chat in solo emote per ${DI_SERIE('sblocca').minuti} minuti. <code>!sblocca 5</code> per cinque.`, ATT('sblocca')],
      ['<code>!abbraccio @nome</code>', '<code>!abbraccia</code> <code>!hug</code>', 'Abbracci chi è in chat. Senza nome, tutta la chat.', ATT('abbraccio')],
      ['<code>!bacio @nome</code>', '<code>!bacino</code> <code>!kiss</code>', 'Un bacino a chi è in chat. Senza nome, a tutta la chat.', ATT('bacio')],
      ['<code>!cinque @nome</code>', '<code>!highfive</code> <code>!hi5</code>', 'Alzi la mano per qualcuno, o per chiunque senza nome. Chi risponde con <code>!cinque</code> la batte.', ATT('cinque')],
      ['<code>!nococcole</code>', 'nessuno', 'Niente abbracci, bacini e cinque verso di te. Riscrivilo per tornare.', 'nessuna'],
      ['<code>!serie</code>', '<code>!presenze</code> <code>!streak</code>', 'A quante dirette di fila sei stato presente, e a quante in tutto. Con un nome, di quella persona.', 'nessuna'],
      ['<code>!classificaserie</code>', '<code>!serietop</code> <code>!topserie</code>', 'Chi è venuto a più dirette di fila.', 'nessuna'],
    ] },
    { h3: 'Webcam, puzzle, giveaway e giochi del sito' },
    { p: ['Anche loro stanno in «Gioco per gioco»: i giochi con la webcam e il puzzle fra «Con la webcam», il giveaway e i giochi del sito fra «Gli altri comandi».'] },
    { tabella: [
      ['Comando', 'Anche', 'Chi', 'Cosa fa'],
      ['<code>!mima</code>', '<code>!mimo</code>', 'mod e streamer', 'Avvia il gioco della mimica nell\'overlay della webcam.'],
      ['<code>!nonridere</code>', '<code>!nonrido</code>', 'mod e streamer', 'Avvia la sfida «non ridere» nell\'overlay della webcam.'],
      ['<code>!reaction</code>', '<code>!reactionrush</code> <code>!rush</code>', 'mod e streamer', 'Avvia la prova di reazione nell\'overlay della webcam.'],
      ['<code>!battaglia</code>', '<code>!battle</code>', 'mod e streamer', 'Avvia la battaglia: la chat ti sfida con i gesti.'],
      ['<code>!sfida</code>', 'nessuno', 'tutti', 'Durante la battaglia manda un gesto da imitare.'],
      ['<code>!puzzle</code>', 'nessuno', 'mod e streamer', 'Avvia il puzzle nell\'overlay della webcam.'],
      ['<code>!puzzlestop</code>', 'nessuno', 'mod e streamer', 'Ferma il puzzle in corso.'],
      ['<code>!giveaway</code> <code>!join</code> <code>!biglietti</code> <code>!estrai</code>', 'vedi il manuale', 'vedi il manuale', 'I comandi del giveaway.'],
      ['<code>!ag</code>', '<code>!agentify</code>', 'tutti', 'Manda il comando ai giochi di andryxify.it.'],
    ] },
    { p: [
      'I giochi con la webcam (ci stiamo lavorando: funzionano, ma possono cambiare) vogliono il tracking: nella scheda «Effetti e suoni», carta «Effetti dai gesti (webcam)», accendi «Attiva il tracking webcam» e «Minigiochi con la webcam (gesti ed espressioni)». Il puzzle vuole anche «Puzzle con le mani (pizzica e trascina)». Il tracking è spiegato nel <a href="/manuale/effetti">manuale di Effetti e suoni</a>.',
      'I comandi del giveaway sono spiegati nel <a href="/manuale/interazione">manuale di sondaggi, giveaway e penitenze</a>.',
    ] },

    { h2: 'Come funziona ogni gioco' },
    { h3: 'Slot' },
    { p: [`Paghi il costo (${CIFRA(DI_SERIE('slot').costo)} di base) e girano tre simboli. I tris si scalano tutti dal tris di 💎 (${CIFRA(DI_SERIE('slot').jackpot)} di base):`] },
    { tabella: [
      ['Esito', 'Vinci', 'Con i valori di base'],
      ['Tris di 💎', 'il tris pieno', CIFRA(DI_SERIE('slot').jackpot)],
      ['Tris di 7️⃣', SLOT.sette.parte, CIFRA(Math.round(DI_SERIE('slot').jackpot * SLOT.sette.fattore))],
      ['Qualsiasi altro tris', SLOT.altri.parte, CIFRA(Math.round(DI_SERIE('slot').jackpot * SLOT.altri.fattore))],
      ['Due uguali', 'la coppia', CIFRA(DI_SERIE('slot').coppia)],
      ['Niente', 'niente', 'perdi il costo'],
    ] },
    { p: [`Su 100 monete giocate, di serie, ne tornano in media ${CIFRA(RESA('slot').perCento)}: il banco vince un po', come deve. Se non hai abbastanza monete il bot te lo dice e non ti fa giocare.`] },

    { h3: 'Roulette' },
    { p: [
      'Si scrive <code>!roulette 50 rosso</code> o <code>!roulette 50 17</code>. Vanno bene anche <em>nero</em>, <em>verde</em> e i nomi inglesi.',
      `È una roulette europea: 37 caselle, lo zero è verde. Su rosso, nero o un numero tornano in media ${CIFRA(RESA('roulette').perCento)} monete ogni 100 puntate. Il verde paga tanto ma esce una volta su 37: è la puntata che rende meno.`,
    ] },
    { tabella: [
      ['Punti su', 'Se esce', 'Ti torna'],
      ['Un numero (0–36)', 'quel numero', '36 volte la puntata'],
      ['Rosso o nero', 'quel colore', '2 volte la puntata'],
      ['Verde', 'lo zero', '14 volte la puntata'],
    ] },

    { h3: 'Pesca' },
    { p: [`Una volta ogni ${ATTESA(DI_SERIE('pesca').attesaTesta)} a testa. Non è a caso puro: ogni preda ha il suo peso, e più vale meno esce. In media un lancio vale ${CIFRA(RESA('pesca').media)} monete, cioè fino a ${CIFRA(RESA('pesca').perOra)} in un'ora: quanto la presenza, non di più. Cosa si pesca lo scrivi tu, nelle regole della pesca.`] },
    { tabella: righePesca() },

    { h3: 'Duello' },
    { p: [
      'Si sfida <strong>solo chi è in chat</strong>: chi ha scritto negli ultimi trenta minuti o risulta fra chi sta guardando. Un nome inventato non si può sfidare.',
      `Vince uno dei due a testa o croce. Di serie il duello senza posta si gioca per l'onore e non dà monete: un premio che nasce dal nulla a ogni sfida gonfierebbe l'economia. Se vuoi, glielo dai nelle regole del duello. Un duello alla volta per canale, uno ogni ${ATTESA(DI_SERIE('duello').attesaTutti)}.`,
    ] },

    { h3: 'Duello con la posta' },
    { p: [
      `Con <code>!duello @nome 50</code> la sfida vale delle monete: l'altro ha ${ATTESA(DI_SERIE('duello').scadenza)} per scrivere <code>!accetta</code> o <code>!rifiuta</code>. Se accetta, chi vince prende la posta dell'altro: le monete passano di tasca, non se ne creano.`,
      'Le monete non si mettono da parte mentre si aspetta: si controlla chi le ha nel momento in cui l\'altro accetta. Se il bot si riavvia nel mezzo la sfida salta, e nessuno perde niente. Una sfida alla volta a testa.',
    ] },

    { h3: 'Morra cinese' },
    { p: [
      `<code>!morra sasso</code>, <code>carta</code> o <code>forbice</code> contro il bot. Senza puntata è solo per ridere. Con la puntata (<code>!morra carta 20</code>) se vinci ti torna ${CIFRA(DI_SERIE('morra').vincita / 100)} volte la puntata, se fai pari ti torna la puntata, se perdi la perdi. Di serie su 100 monete giocate ne tornano in media ${CIFRA(RESA('morra').perCento)}: è una sfida alla pari. Nelle regole decidi quanto paga la vittoria.`,
    ] },

    { h3: 'Conta insieme' },
    { p: [
      'Con <code>!conta</code> la chat conta insieme: 1, poi 2, poi 3, un numero a messaggio e mai due di fila la stessa persona. Chi scrive il numero sbagliato, o conta due volte di fila, fa ricominciare tutti da uno. Mentre si conta giusto il bot tace: il gioco è la chat.',
      `Non si vincono monete: si batte il record del canale, che resta anche quando il bot si riavvia, e quando lo si supera il bot lo dice. Ogni ${DI_SERIE('conta').traguardo} numeri applaude, e se per ${ATTESA(DI_SERIE('conta').pausa)} nessuno conta la conta si chiude da sola.`,
    ] },

    { h3: 'La catena di parole' },
    { p: [
      'Con <code>!catena</code> il bot dice una parola, e la chat continua: ogni parola comincia con le ultime due lettere della precedente, casa, sasso, sole, leone. Conta solo un messaggio fatto di una parola che comincia con le due lettere giuste: il resto è chiacchiera e non tocca niente. Gli accenti non contano. A ogni parola buona il bot risponde con le due lettere da cui si riparte, per esempio «🔗 SOLE, 2 parole. Avanti con LE!».',
      `La catena si rompe se una parola era già stata detta o se la stessa persona ne scrive due di fila: il bot dice perché e riparte da una parola nuova. Si batte il record del canale, che resta anche quando il bot si riavvia. Ogni ${DI_SERIE('catena').traguardo} parole il bot applaude, e se per ${ATTESA(DI_SERIE('catena').pausa)} nessuno trova la parola la catena si chiude. Le parole da cui si parte le scegli tu, nelle regole.`,
      'Manche, conta e catena leggono tutte la chat, quindi ne gira una alla volta: finché una è aperta, le altre aspettano, e il bot lo dice.',
    ] },

    { h3: 'Colpo di gruppo' },
    { p: [
      `Chi scrive <code>!colpo</code> organizza un colpo con ${CIFRA(DI_SERIE('colpo').posta)} monete di posta, o quante ne scrive (<code>!colpo 100</code>). Per ${ATTESA(DI_SERIE('colpo').raccolta)} chiunque può entrare nella banda allo stesso modo. Gli ingressi il bot li dice insieme, una riga ogni tanto, non uno per uno.`,
      `Si parte se la banda è di almeno ${DI_SERIE('colpo').minimo} persone. Da soli si scappa ${DI_SERIE('colpo').riuscita} volte su 100, e ogni persona in più ne aggiunge ${DI_SERIE('colpo').perPersona}, fino a ${DI_SERIE('colpo').riuscitaMax}. Ognuno tira per sé: chi scappa riprende la posta e ${DI_SERIE('colpo').vincita - 100} su 100 in più, chi è preso la perde. Con la banda più grande, su 100 monete di posta ne tornano in media ${CIFRA(RESA('colpo').perCento)}.`,
      'Le monete si muovono solo alla fine: entrare non toglie niente, e chi alla partenza non ha più la sua posta resta fuori senza perdere niente. Se il bot si riavvia nel mezzo il colpo salta, e nessuno ci rimette.',
    ] },

    { h3: 'Il boss da battere insieme' },
    { p: [
      `Un boss arriva quando un mod scrive <code>!boss</code>, con un raid di almeno ${DI_SERIE('boss').dopoRaid} persone, e da solo, mentre sei in diretta, se gli dai un peso nei giochi automatici. Ha ${DI_SERIE('boss').vitaPerPersona} punti vita per ogni persona che ha scritto in chat negli ultimi dieci minuti, contando almeno ${DI_SERIE('boss').minimo} persone: chi guarda in silenzio non conta, così il boss è alla portata di chi c'è davvero.`,
      `La chat lo colpisce con <code>!colpisci</code>, un colpo ogni ${ATTESA(DI_SERIE('boss').attesaTesta)} a testa, da ${DI_SERIE('boss').dannoMin} a ${DI_SERIE('boss').dannoMax} di danno. Ha ${ATTESA(DI_SERIE('boss').durata)} prima di scappare. Se cade, il bottino va a chi l'ha colpito in proporzione al danno: se tutti colpiscono uguale ognuno prende ${CIFRA(DI_SERIE('boss').bottino)}, e chi colpisce di più prende di più, fino a ${CIFRA(RESA('boss').massimo)} a testa. Se scappa non prende niente nessuno, e nessuno perde niente.`,
      'Il bot non risponde a ogni colpo: poco dopo il primo, e poi al massimo ogni venti secondi, scrive chi ha colpito e quanto, la vita che resta e i secondi che mancano. Quando il boss arriva a metà vita e a un quarto lo dice subito.',
      'Nell\'overlay, con gli effetti accesi, compare la carta del boss: nome, vita che scende a ogni colpo, tempo che resta, chi colpisce e quanto. È un elemento dello Studio: la sposti, la ingrandisci e la vesti lì, e la spegni per overlay. Nelle regole scegli anche una festa: se il boss cade, la chat va in solo emote per qualche minuto e poi torna com\'era.',
    ] },

    { h3: 'L\'arena delle emote' },
    { p: [
      `Un mod scrive <code>!arena</code> e si aprono le iscrizioni: per ${ATTESA(DI_SERIE('arena').iscrizioni)} chi scrive in chat entra nell'arena con la sua emote. Nelle regole puoi volere il comando <code>!combatti</code> invece di un messaggio qualunque, lasciare entrare solo abbonati, VIP o moderatori, far pagare l'ingresso e fermare i posti a un massimo, di serie ${DI_SERIE('arena').massimo}. Il bot e i bot noti non entrano, e ognuno entra una volta sola.`,
      'Per le chat grandi c\'è la probabilità: chi scrive entra tante volte su cento. Si tira una volta a persona, al suo primo messaggio: scrivere di più non dà un altro tiro.',
      'L\'ingresso si paga entrando. Se l\'arena si annulla o il bot si riavvia a metà, torna a chi l\'aveva pagato, e quando il bot rientra in chat lo dice.',
      'L\'emote di un combattente è quella scelta con <code>!emote</code>, che il bot ricorda da una partita all\'altra. Se non l\'ha scelta, è la prima emote del messaggio con cui è entrato, di Twitch o del canale su 7TV. Se non ne ha scritte, è una delle emote del canale, sempre la stessa per la stessa persona. Se il canale non ne ha, nel cerchio c\'è l\'iniziale del nome.',
      `Alla fine delle iscrizioni si combatte, se i combattenti sono almeno due; se no l'arena si annulla e l'ingresso torna indietro. I combattenti si muovono da soli, prendono gli oggetti che cadono ogni ${ATTESA(DI_SERIE('arena').ogniOggetto)} e si scontrano: a ogni urto perdono vita, e chi la finisce è eliminato. La spada fa più danno, lo scudo ne fa subire meno, il cuore ridà vita, gli stivali fanno correre di più.`,
      'Con un oggetto per l\'arena comprato nel negozio si parte già armati: entrando, il bot toglie dalla borsa il primo comprato, uno a partita. Alla partenza una riga in chat dice chi entra con cosa. Se la partita non si gioca, l\'oggetto torna nella borsa insieme all\'ingresso. Si spegne con «Gli oggetti comprati nel negozio valgono» nelle regole dell\'arena.',
      `Dopo ${ATTESA(DI_SERIE('arena').strettaDopo)} l'arena comincia a stringersi, e in ${ATTESA(DI_SERIE('arena').strettaDurata)} arriva a ${DI_SERIE('arena').strettaMin} su 100 della misura: la partita finisce sempre. Non scende mai sotto due combattenti affiancati, e gli oggetti rimasti fuori dai muri spariscono. Se dopo ${ATTESA(DI_SERIE('arena').durataMax)} sono ancora in piedi in più di uno, vince chi ha più vita.`,
      `La partita è decisa appena comincia: il bot sa subito chi vince, ma lo dice in chat e paga solo quando l'overlay arriva alla fine. Il vincitore prende ${CIFRA(DI_SERIE('arena').premioVincitore)} monete, ogni eliminazione vale ${CIFRA(DI_SERIE('arena').premioEliminazione)}, e chi porta la corona, cioè ha eliminato di più, prende ${CIFRA(DI_SERIE('arena').premioCorona)}. Chi vince con la corona eliminando tutti arriva a ${CIFRA(RESA('arena').massimo)} monete.`,
      'L\'arena si apre anche da sola in diretta, se le dai un peso nei giochi automatici, o con un raid di almeno tante persone, se lo scegli nelle sue regole: di serie succede solo con <code>!arena</code>. Nell\'overlay è un elemento dello Studio, «Arena delle emote»: la sposti, la ingrandisci e la vesti lì.',
    ] },

    { h3: 'Blackjack' },
    { p: [
      `Con <code>!bj 50</code> punti 50 monete: due carte a te e due al banco, di cui una coperta. Poi <code>!carta</code> per un'altra o <code>!stai</code> per fermarti. Arrivato a 21 stai da solo, e se per ${ATTESA(DI_SERIE('blackjack').tempo)} non scrivi niente, stai lo stesso. Il banco gioca dopo di te e sta su ogni 17. Una mano alla volta a testa.`,
      `Vince chi va più vicino a 21 senza passarlo: la vittoria ti rende il doppio della puntata, il pari te la rende, e il blackjack servito (asso e una figura o un dieci) ne rende ${CIFRA(DI_SERIE('blackjack').vincitaBJ / 100)} volte, cioè 3 a 2. Se il banco ha blackjack lo dice subito, e la mano finisce lì.`,
      'Alla fine il bot dice il conto per intero: quanto ti torna, cosa c\'è dentro e quante monete hai adesso. Per esempio «Ti tornano 100 monete: la puntata più 50. Ora ne hai 420.», oppure «Ti torna la puntata.», oppure «La puntata va al banco.».',
      `Di serie, giocando al meglio, su 100 monete puntate ne tornano in media ${CIFRA(RESA('blackjack').perCento)}: il banco vince un po', come al tavolo vero, e chi gioca a caso perde di più. Nelle regole scegli quanto paga il blackjack, la puntata massima e il tempo per decidere.`,
      'La puntata esce appena si aprono le carte. Se il bot si riavvia con una mano aperta, la puntata torna a chi l\'aveva messa, e quando il bot rientra in chat glielo dice con quante monete gli ha reso.',
    ] },

    { h3: 'La corsa' },
    { p: [
      `Con <code>!corsa</code> si aprono le puntate per ${ATTESA(DI_SERIE('corsa').raccolta)}: il bot scrive i corridori, dal favorito al più lento, ognuno con quanto paga. Si punta con <code>!corsa 2 50</code> (il secondo corridore, 50 monete) o col nome, <code>!corsa lepre 50</code>; senza cifra la puntata è di ${CIFRA(DI_SERIE('corsa').posta)}. Una puntata a testa. Poi si parte, e qualche secondo dopo il bot dice il podio e chi ha vinto quanto.`,
      `Il favorito vince spesso e paga poco, l'ultimo vince di rado e paga tanto, e le quote sono fatte perché ogni corridore renda uguale: di serie, su 100 monete puntate ne tornano in media ${CIFRA(RESA('corsa').perCento)}, qualunque corridore si scelga. Nelle regole scegli quanto rende, i nomi dei corridori (da 2 a 8) e la puntata massima.`,
      'Le monete si muovono solo all\'arrivo, e fra la partenza e l\'arrivo il bot non dice come va. Se il bot si riavvia nel mezzo la corsa salta, e nessuno perde niente.',
    ] },

    { h3: 'La patata bollente' },
    { p: [
      `Con <code>!patata</code> la lanci, e ce l'hai in mano tu. Chi ce l'ha la passa con <code>!passa @nome</code>, o con <code>!passa</code> e va a qualcuno a caso fra chi è in chat. Scoppia dopo un tempo che nessuno conosce, di serie fra ${ATTESA(DI_SERIE('patata').miccia)} e ${ATTESA(DI_SERIE('patata').micciaMax)}, deciso quando la lanci: passarla non lo cambia.`,
      'Si passa solo a una persona in chat: non a te, non a chi non c\'è, non a un bot, che non potrebbe ripassarla. Di serie non costa niente a nessuno. Se vuoi, nelle regole metti una multa: chi resta con la patata ne dà tante a chi gliel\'ha passata, ma solo se aveva già giocato, cioè l\'aveva lanciata o passata. Chi la riceve senza averla mai toccata si brucia e basta.',
    ] },

    { h3: 'Abbracci, bacini e il cinque perfetto' },
    { p: [
      'Non costano e non fanno vincere niente: servono a stare insieme. Si abbraccia e si bacia solo chi è in chat adesso, e chi scrive <code>!nococcole</code> non ne riceve più finché non lo riscrive.',
      `Il cinque vuole due persone. <code>!cinque @nome</code> alza la mano per qualcuno, <code>!cinque</code> da solo per chiunque; chi risponde con <code>!cinque</code> la batte. Ogni tanto, a sorpresa, viene un <strong>cinque perfetto</strong> (di serie ${DI_SERIE('cinque').perfetti} volte su 100). Se nessuno risponde in ${ATTESA(DI_SERIE('cinque').scadenza)} la mano resta a mezz'aria.`,
      'Nelle regole cambi quanto spesso viene perfetto, i tempi e tutte le frasi.',
    ] },

    { h3: 'Furto' },
    { p: [
      `Una prova ogni ${ATTESA(DI_SERIE('furto').attesaTesta)} a testa, e solo su chi ha almeno 20 monete. Va a buon fine <strong>${DI_SERIE('furto').riuscita} volte su 100</strong>: prendi fra 10 e ${CIFRA(DI_SERIE('furto').bottino)} monete, mai più di quante ne ha la vittima.`,
      `Se ti beccano paghi una multa fino a ${CIFRA(DI_SERIE('furto').multa)} monete, <strong>alla vittima</strong>: il furto passa monete di tasca, non ne crea.`,
    ] },

    { h3: 'Sbloccare la chat' },
    { p: [
      `Con <code>!sblocca</code> chi ha le monete mette la chat in solo emote per ${DI_SERIE('sblocca').minuti} minuti, o per quanti ne scrive (<code>!sblocca 5</code>, fino a ${DI_SERIE('sblocca').massimo}). Costa ${CIFRA(DI_SERIE('sblocca').costoMinuto)} monete al minuto, e dopo uno sblocco il canale aspetta ${ATTESA(DI_SERIE('sblocca').attesaTutti)} prima del prossimo. Nelle regole scegli cosa si sblocca (solo emote o messaggi unici), il costo e i tempi.`,
      'Si paga solo se la chat cambia davvero: se la modalità è già accesa da un mod non costa niente, e se Twitch dice di no le monete restano tue. Alla fine la chat torna com\'era da sola, anche se nel frattempo il bot si riavvia. Le monete spese così escono dall\'economia invece di girare.',
    ] },

    { h2: 'Le manche' },
    { p: [
      `Una manche è una domanda aperta a tutta la chat: chi risponde giusto per primo prende il premio della manche (${CIFRA(DI_SERIE('manche').premio)} di base). Partono da sole coi giochi automatici, o a mano con <code>!manche</code>, che ne sceglie una coi pesi dei giochi automatici (fra tutte, se nessuna ha un peso).`,
      'Per sceglierne una scrivi anche il tipo: <code>!manche impiccato</code>, <code>!manche più o meno</code>, <code>!manche quiz</code>. Spazi e accenti non contano, quindi va bene anche <code>!manche piuomeno</code>. Se il tipo non esiste, il bot li elenca. <code>!trivia</code> apre sempre un Quiz.',
      `I tipi sono ${MANCHE_TIPI.length}. Nei giochi automatici dai a ognuno il suo peso, e il bot pesca un tipo che riesca a costruire:`,
    ] },
    { tabella: [
      ['Tipo', 'Come funziona', 'Tempo', 'Materiale tuo'],
      ['Quiz', 'Una domanda, si risponde in chat.', '45s', 'le tue domande'],
      ['Reflex', 'Il primo che scrive la parola vince.', '30s', 'le tue parole'],
      ['Numero', 'Il bot ha pensato un numero da 1 a 50: indovinatelo.', '40s', 'nessuno'],
      ['Anagramma', 'Lettere mescolate da rimettere a posto.', '45s', 'le tue parole'],
      ['Sequenza', 'Una sequenza di simboli da ricopiare esatta.', '30s', 'i tuoi simboli'],
      ['Domanda tua', 'Domanda e risposte scritte da te.', 'da 10s a 5 min', 'domanda e risposte'],
      ['Calcolo veloce', 'Un conto da fare di corsa, nuovo ogni volta: 7 × 8 + 3.', '30s', 'nessuno'],
      ['Rebus', 'Emoji da leggere: 🕷️🧑 è Spiderman. Film, giochi e cartoni di serie.', '45s', 'i tuoi rebus'],
      ['Più o meno', 'Un numero da 1 a 100. Chi scrive un numero stringe l\'intervallo per tutti, e il bot lo dice ogni pochi secondi.', '90s', 'nessuno'],
      ['Impiccato', 'Una parola da scoprire una lettera alla volta, o tutta insieme. Sei lettere sbagliate e vince l\'impiccato.', '2 min', 'le tue parole'],
      ['Wordle', 'Una parola di cinque lettere. Ogni parola di cinque lettere scritta in chat è un tentativo, e il bot risponde coi quadratini: 🟩 al posto giusto, 🟨 c\'è ma altrove, ⬛ non c\'è. Venti tentativi per tutta la chat.', '3 min', 'le tue parole'],
    ] },
    { p: [
      'Nel più o meno, nell\'impiccato e nel wordle il bot non risponde a ogni messaggio: raccoglie i tentativi e dice come sta la partita al massimo ogni quattro secondi.',
      'Il materiale tuo lo aggiungi nella carta «I tuoi giochi». Nel Quiz e nel Rebus si mescola con quello di serie: quando ce n\'è di tuo, il bot lo pesca circa due volte su tre. Nel Reflex, nell\'Anagramma, nell\'Impiccato e nel Wordle le tue parole prendono il posto di quelle di serie. La Sequenza usa i tuoi simboli e la tua lunghezza. La Domanda tua esce solo se ne hai creata una.',
      'Un gioco messo in pausa non esce finché non lo riattivi.',
    ] },

    { h2: 'Le modalità della chat a tempo' },
    { p: [
      'Twitch ha le modalità della chat ma non il tempo: si accendono e restano lì finché qualcuno si ricorda di spegnerle. Qui si accendono <strong>per un tempo</strong>, e si spengono da sole. Funzionano sui canali Twitch.',
      'I mod le accendono in chat. Senza durata sono due minuti, con una durata è quella, da 10 secondi a un\'ora: <code>5m</code>, <code>90s</code>, <code>10</code> (minuti), <code>1h</code>. Con <code>off</code> finiscono subito.',
    ] },
    { tabella: [
      ['Comando', 'Cosa fa'],
      ['<code>!soloemote</code>', 'Solo emote. <code>!soloemote 5m</code> per cinque minuti.'],
      ['<code>!messaggiunici</code>', 'Nessuno può ripetere un messaggio già scritto.'],
      ['<code>!soloabbonati</code>', 'Scrivono solo gli abbonati.'],
    ] },
    { p: [
      'Le stesse modalità le accende un Modulo, con l\'azione «Modalità della chat a tempo»: un premio a punti canale, un evento come un hype train o un raid, un comando tuo come <code>!festa $arg1</code>. La chat ci arriva da sola con <code>!sblocca</code>, pagando in monete.',
      'Per un premio a punti canale c\'è anche una strada più corta: nella carta «Premi a tempo», in «Effetti e suoni», apri il premio e in «Cosa dura» scegli la modalità. Il premio la accende per il suo tempo, e se un mod l\'aveva già accesa i punti tornano a chi l\'ha riscattato (<a href="/manuale/effetti">manuale degli effetti</a>). Con <code>!tempi</code> chiunque vede quanto manca.',
      'Se la modalità era già accesa da un mod, il bot non la tocca e alla fine non la spegne; con <code>off</code> ti dice che si spegne dalle impostazioni della chat di Twitch. Se la accendi di nuovo mentre corre, dura fino alla fine più lontana delle due. La fine resta segnata anche se il bot si riavvia.',
      'Chat lenta e soli follower non ci sono: le usa lo scudo, e uno sblocco per gioco non deve riaprirle in mezzo a un raid.',
      'I tre comandi stanno nella scheda «Comandi», nella famiglia «Modalità della chat a tempo»: lì li spegni, li rinomini o li riservi.',
    ] },

    { h2: 'Le classifiche' },
    { p: [
      'Sono <strong>due</strong>, separate: <code>!classifica</code> è quella del pubblico, <code>!classifica mod</code> quella dello staff. Senza la divisione i moderatori, che stanno in chat tutto il giorno, occuperebbero i primi posti. <code>!classifica tutti</code> le mostra insieme.',
      'In fondo alla classifica il bot dice dove sei tu: il tuo posto, o quante monete hai se sei fuori dai primi.',
      'Chi è staff lo dice Twitch: se promuovi qualcuno, le sue monete passano nella classifica giusta. Nel pannello le classifiche stanno nella scheda «Statistiche», spiegata nel <a href="/manuale/diretta">manuale della diretta</a>.',
      'Se la classifica dello staff è vuota e il pannello chiede un permesso in più, concedilo: finché manca, i moderatori restano nella classifica del pubblico.',
    ] },

    { h2: 'Quando qualcosa non va' },
    { ul: [
      '<strong>Le monete non salgono.</strong> Controlla «Attiva i minigiochi in chat» e, in «Punti & classifica», «Arrivano anche da sole». Presenza e partecipazione arrivano solo in diretta e vogliono il permesso «ore guardate»: se nella scheda «Stato» è rosso, premi «Aggiorna i permessi». Se salgono per qualcuno e non per una persona, guarda i tetti, il silenzio che si ferma, i messaggi che non contano e «Escludi anche»; e se lo scudo la prende per un bot, mettila fra i suoi esentati.',
      '<strong>Un comando non risponde.</strong> Cercalo in «Gioco per gioco»: può essere spento, o può essere spenta la sua famiglia, e in quel caso il gioco lo dice appena lo apri. Se hai un comando tuo con lo stesso nome nella scheda «Comandi», risponde il tuo.',
      '<strong>Il bot risponde «qui è riservato…».</strong> Quel comando ha un livello in «chi può»: abbassalo a «tutti», se il comando di serie lo permette.',
      '<strong>Il bot risponde «non è in chat».</strong> Duello, patata, abbracci, bacini e cinque valgono solo su chi è in chat adesso: un nome inventato non passa.',
      '<strong>Ho cambiato un premio e non cambia niente.</strong> Controlla di aver premuto «Salva i giochi». I valori nuovi valgono dalla giocata successiva, non da quella in corso.',
      '<strong>Una frase delle regole è sparita dopo il salvataggio.</strong> Aveva un segnaposto che quel gioco non conosce. Usa quelli scritti sotto l\'elenco.',
      '<strong>Il premio in VIP non arriva.</strong> Serve il permesso VIP: se la carta «Classifica & VIP» lo chiede, premi «Concedi i permessi». Staff, proprietario e chi ha già il VIP per sempre vengono saltati.',
      '<strong>Una manche non parte mai.</strong> Controlla che i giochi automatici siano accesi, che quel tipo abbia un peso più di zero e che la chat scriva quanto chiede «Chat viva». Con «Solo mentre sono in diretta» acceso, a canale spento non ne parte nessuna. Se c\'è un altro gioco aperto, si aspetta che finisca.',
    ] },
  ],
  faq: [
    { d: 'Posso spegnere solo un gioco?', r: 'Sì: in «Gioco per gioco» ogni gioco ha il suo interruttore, accanto al nome. Aprendolo lo puoi anche rinominare o riservare ad abbonati, VIP o moderatori. Premi «Salva i giochi».' },
    { d: 'Come tolgo monete a qualcuno?', r: 'Nella carta «Classifica & VIP» scrivi il nome e un numero col meno, per esempio -50, e premi «Aggiusta». Lo può fare solo il proprietario del canale, e in chat non si vede.' },
    { d: 'Come si chiama la moneta?', r: 'Come vuoi tu: fino a venti caratteri, in «Come si chiamano le monete» nella carta «Minigiochi». Il bot usa quel nome ovunque, anche nei messaggi dei giochi pronti, e accorda le parole intorno con la frase che scegli in «Come se ne parla in chat».' },
    { d: 'Un gioco regala troppe monete. Cosa faccio?', r: 'Apri il gioco in «Gioco per gioco»: se la scritta accanto al nome è rossa, crea monete. Abbassa il premio o alza il costo finché torna normale, poi premi «Salva i giochi».' },
    { d: 'Perché il bot dice che devo aspettare?', r: 'Ogni gioco ha un\'attesa a testa e una per tutti. Le cambi nelle regole di quel gioco: zero vuol dire nessuna attesa.' },
    { d: 'Gli spettatori non sanno a cosa giocare.', r: 'Diglielo con <code>!giochi</code>: il bot risponde a ognuno con i giochi che può usare e cosa scrivere. Con <code>!giochi</code> e il nome di un gioco spiega le regole del tuo canale.' },
    { d: 'Posso portare qui i punti che il pubblico ha su un altro bot?', r: 'Sì, dalla scheda «Comandi», carta «Porta qui quello che hai già»: i punti diventano monete e si sommano a quelle che ognuno ha già, una volta sola. Lo fa solo il proprietario del canale.' },
    { d: 'I moderatori del pannello possono cambiare i giochi?', r: 'Sì, tutta la scheda. Solo la riga per aggiustare le monete a mano, e l\'importazione dei punti, restano al proprietario.' },
  ],
};
