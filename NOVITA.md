<!-- © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live -->
<!-- Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live -->
# Novità

Cosa è cambiato in SocialBot, in ordine di tempo. Una riga per cosa, scritta per chi
lo usa: se non si vede da fuori, qui non ci va.

Una riga che comincia con `[importante]` è una **capacità nuova**: una funzione,
un gioco, un collegamento che prima non c'era e che cambia cosa puoi fare. Non
lo sono le correzioni e le rifiniture, anche quando sono tante. Le importanti
escono per prime nella finestra delle novità e in cima alla loro giornata qui
sotto, in un riquadro loro. Si scrive nello stesso commit della riga, in fondo
alla giornata di oggi come tutte le altre.

Una riga che comincia con `[privato]` resta in casa: non arriva alla pagina
pubblica, all'API aperta né alla sitemap, e la vede solo il proprietario nel suo
pannello. Un giorno fatto di sole righe private non compare nemmeno come giorno:
la data, da sola, direbbe che è successo qualcosa.

Ci vanno **tutte le cose interne del cervello privato**: il suo computer, il suo schermo, il
suo browser, come ragiona, come cresce. Non riguardano chi usa il bot, e questa
pagina è pubblica e indicizzata. Se una riga descrive invece una funzione che lo
streamer *usa*, si riscrive senza nominarla: la funzione resta documentata e il
nome resta in casa. Non è una cosa da ricordarsi:
`scripts/verifica-novita.mjs` boccia una riga pubblica che la nomina.

Ogni riga pubblica si scrive **nelle tre lingue del sito**, nello stesso commit:
sotto la riga italiana, rientrate, la stessa riga in inglese e in spagnolo. Chi
usa la pagina o il pannello in inglese o in spagnolo la legge nella sua lingua.

    - Il testo in italiano. [vai: account]
      en: The text in English.
      es: El texto en español.

Un'importante porta anche titolo e perché nelle altre due lingue, dopo quelli
italiani: `en>` ed `es>`, la prima riga il titolo e le altre il perché. Il
`[vai: x]` sta solo sulla riga italiana e vale per tutte; le righe `[privato]`
non si traducono. Inglese americano e spagnolo neutro, brevi come l'italiano,
con i nomi di schede e tasti come li mostra il pannello in quella lingua. Anche
questa non è una cosa da ricordarsi: il cancello boccia una riga pubblica senza
traduzione, una traduzione staccata dalla sua riga, o una che dice numeri e
comandi diversi da quelli della riga italiana.

## 2026-12-26

- [anteprima] [importante] SocialBot è alla 1.0, e SocialBot Studio con lui. Al primo ingresso parte il filmato di com’è nato, poi scegli un mondo vivo da tenere dietro al pannello. [vai: personalizza]
  > Scegli il mondo dietro al pannello
  > La 1.0 si presenta una volta sola: scegli, entri, e il pannello resta così.
  en: SocialBot has reached 1.0, and SocialBot Studio with it. Your first visit opens with a short film of how it began, then you pick a living world for your panel.
  en> Pick the world behind your panel
  en> 1.0 introduces itself just once: choose, come in, and your panel stays that way.
  es: SocialBot llega a la 1.0, y SocialBot Studio con él. Tu primera entrada empieza con el vídeo de cómo nació, y luego eliges un mundo vivo para tu panel.
  es> Elige el mundo detrás de tu panel
  es> La 1.0 se presenta una sola vez: eliges, entras y el panel se queda así.
- Il pulsante tondo col controller non sta più sopra le pagine. La modalità gaming si apre da Personalizzazione, con Ctrl+G (⌘G su Mac) o dal tasto menù del controller. [vai: personalizza]
  en: The round controller button no longer sits on top of your pages. Open gaming mode from Personalization, with Ctrl+G (⌘G on Mac) or the controller’s menu button.
  es: El botón redondo del mando ya no tapa las páginas. El modo gaming se abre desde Personalización, con Ctrl+G (⌘G en Mac) o con el botón de menú del mando.
- [App] Nel menù c’è Produzione, con l’editor grafico gratis: copertine, post, miniature e pannelli a livelli, con modelli già coi tuoi colori. Togli lo sfondo a una foto con un tasto. [vai: studio]
  en: [App] The menu now has Production, with a free graphics editor: covers, posts, thumbnails and panels in layers, with templates in your colors. Remove a photo’s background in one press.
  es: [App] En el menú está Producción, con un editor gráfico gratis: portadas, posts, miniaturas y paneles por capas, con plantillas en tus colores. Quita el fondo a una foto con un botón.
- [App] Nell’editor si disegna e si ritocca: sette pennelli, gomma che si disfa, secchiello, selezioni, ritaglio, timbro e cerotto per i difetti. La penna sente quanto premi. [vai: studio]
  en: [App] You can draw and retouch in the editor: seven brushes, an eraser you can undo, fill, selections, crop, clone stamp and healing. The pen feels how hard you press.
  es: [App] En el editor se dibuja y se retoca: siete pinceles, goma que se deshace, cubo, selecciones, recorte, tampón y tirita para los defectos. El lápiz nota cuánto aprietas.
- [App] iPad, tablet e telefono diventano la tavoletta dell’editor grafico: inquadri il QR e disegni lì, con la pressione della penna. Il tratto compare subito anche sul computer. [vai: studio]
  en: [App] Your iPad, tablet or phone becomes the graphics editor’s drawing tablet: scan the QR code and draw there, with pen pressure. Your strokes show up on the computer right away.
  es: [App] El iPad, la tableta o el teléfono se convierten en la tableta gráfica del editor: escaneas el QR y dibujas ahí, con la presión del lápiz. El trazo aparece enseguida en el ordenador.
- Sul sito il tema è uno: aprendo lo Studio, colori, scritte e menù restano quelli che hai scelto tu. [vai: personalizza]
  en: The site has one theme: when you open the Studio, colors, lettering and menu stay the ones you chose.
  es: La web tiene un solo tema: al abrir el Estudio, colores, letras y menú siguen siendo los que elegiste.
- [importante] [Studio] Transizioni mai viste: la scena si sbriciola e si ricompone, si tuffa nella tua webcam, va in frantumi, vola via come un telo o torna un disegno a penna. Sono dieci, già pronte. [vai: studio]
  > Cambia scena come nessun altro
  > Scegli quella che ti piace e la vedi subito con le tue scene, prima di mandarla in onda
  en: [Studio] Transitions you haven’t seen before: the scene crumbles and rebuilds, dives into your webcam, shatters, flies off like a cloth or turns into a pen drawing. There are ten, ready to use.
  en> Change scene like nobody else
  en> Pick one and see it straight away on your own scenes, before it goes on air
  es: [Studio] Transiciones nunca vistas: la escena se deshace y se recompone, se zambulle en tu cámara, se rompe, vuela como una tela o vuelve a ser un dibujo a pluma. Son diez, ya listas.
  es> Cambia de escena como nadie
  es> Elige la que te guste y la ves enseguida con tus escenas, antes de emitirla
- [Studio] L’editor delle transizioni è rifatto: lavori sull’anteprima, disegni la strada del pennello, allunghi i pezzi sulla striscia e metti in mezzo un cartello con scritta o immagine. C’è anche Annulla. [vai: studio]
  en: [Studio] The transition editor is all new: work on the preview, draw the brush’s path, stretch the pieces on the timeline and add a card with text or an image in between. There’s Undo too.
  es: [Studio] El editor de transiciones es nuevo: trabajas en la vista previa, dibujas el camino del pincel, alargas las piezas en la línea de tiempo y pones un cartel con texto o imagen. También hay Deshacer.

## 2026-12-25

- [App] Sul Mac la bolla di sicurezza si apre anche con la passkey: confermi nel browser e l’app va avanti da sola. Dalla volta dopo basta un tasto. [vai: studio]
  en: On Mac the security bubble now unlocks with your passkey too: confirm in the browser and the app carries on by itself. From then on one button is enough.
  es: En Mac la burbuja de seguridad se abre también con la passkey: confirmas en el navegador y la app sigue sola. Desde la siguiente vez basta un botón.
- [importante] Il menù è in ordine di serata: prima quello che serve mentre trasmetti, poi la chat, poi quello che resta fuori dalla diretta. [vai: stato]
  > Ogni scheda dove la cerchi
  > Monete, giochi, negozio e pew ora stanno insieme. Le grafiche hanno un gruppo loro, e i sondaggi e i giveaway sono con la chat. Se avevi messo i gruppi in ordine tu, resta il tuo.
  en: The menu follows your night: first what you need while streaming, then chat, then what lives outside the stream.
  en> Every tab where you look for it
  en> Coins, games, shop and pew now sit together. Graphics have their own group, and polls and giveaways are with chat. If you had put the groups in your own order, it stays.
  es: El menú sigue tu noche: primero lo que necesitas mientras emites, luego el chat, luego lo que queda fuera del directo.
  es> Cada pestaña donde la buscas
  es> Monedas, juegos, tienda y pew ahora están juntos. Los gráficos tienen su grupo, y las encuestas y sorteos van con el chat. Si habías ordenado tú los grupos, se queda así.
- Nelle schede lunghe c’è un indice a sinistra: ti dice dove sei e ti porta alla parte che cerchi con un tocco solo.
  en: Long tabs now have an index on the left: it shows where you are and takes you to the part you need in one go.
  es: Las pestañas largas tienen un índice a la izquierda: te dice dónde estás y te lleva a la parte que buscas de una vez.
- [Studio] La diretta da SocialBot passa da pre-alpha a beta. La nota che lo spiega non si copre più da sola. [vai: studio]
  en: [Studio] Streaming from SocialBot moves from pre-alpha to beta. The note explaining it no longer overlaps itself.
  es: [Studio] El directo desde SocialBot pasa de pre-alpha a beta. La nota que lo explica ya no se tapa a sí misma.
- [importante] [vai: studio] [Studio] Transizioni tutte tue: scegli la forma, il verso, la curva, la luce e i pezzi, o parti da diciotto pronte. Ogni scena può avere la sua.
  > Crea la tua transizione
  > Da una scena all'altra come vuoi tu, e ogni fonte può entrare, uscire e spostarsi a modo suo
  en: [Studio] Transitions all your own: pick shape, direction, curve, light and pieces, or start from eighteen ready-made ones. Each scene can have its own.
  en> Make your own transition
  en> From one scene to the next your way, and each source can enter, leave and move as you like
  es: [Studio] Transiciones a tu manera: elige forma, dirección, curva, luz y piezas, o parte de dieciocho ya hechas. Cada escena puede tener la suya.
  es> Crea tu transición
  es> De una escena a otra como quieras, y cada fuente puede entrar, salir y moverse a su manera
- [vai: studio] [Studio] Le fonti si muovono: salvi i posti, per esempio «piccola in basso» e «a tutto schermo», e ci passi con un tocco o un tasto. Possono anche galleggiare, pulsare o dondolare.
  en: [Studio] Sources can move: save places, such as “small at the bottom” and “full screen”, and switch with a press or a key. They can also float, pulse or sway.
  es: [Studio] Las fuentes se mueven: guarda sitios, como «pequeña abajo» y «a pantalla completa», y pasa de uno a otro con un toque o una tecla. También flotan, laten o se balancean.
- Il lato del menù che hai scelto vale appena apri la pagina. Prima si spostava solo al primo ritocco, per esempio togliendo una stella.
  en: The side you chose for the menu applies as soon as the page opens. Before, it only moved at the first change, such as removing a star.
  es: El lado que elegiste para el menú vale nada más abrir la página. Antes solo se movía al primer cambio, por ejemplo al quitar una estrella.
- [importante] Sette temi con un mondo vivo dietro la pagina: città di notte, pianeta, abisso, manga, lanterne, aurora e pioggia. Quando vai in diretta, si accendono. [vai: personalizza]
  en: Seven themes with a living world behind the page: night city, planet, the deep, manga, lanterns, aurora and rain. When you go live, they light up.
  es: Siete temas con un mundo vivo detrás de la página: ciudad de noche, planeta, abismo, manga, farolillos, aurora y lluvia. Cuando entras en directo, se encienden.
  > Un mondo dietro il tuo pannello
  > Le scritte restano leggibili con qualunque colore, e in diretta il fondale sta fermo per lasciare la scheda video al gioco
  en> A world behind your panel
  en> Text stays readable with any colour, and while you are live the backdrop holds still to leave the graphics card to your game
  es> Un mundo detrás de tu panel
  es> El texto se lee con cualquier color y, en directo, el fondo se queda quieto para dejar la tarjeta gráfica al juego
- [App] Adesso si comporta da programma: finestra con la sua cornice, icona vicino all’orologio, menù col tasto destro. Se la chiudi mentre trasmetti, resta in onda. [vai: studio]
  en: The app now behaves like a real program: its own window frame, an icon near the clock, a right-click menu. Close it while streaming and you stay on air.
  es: Ahora se comporta como un programa: ventana con su propio marco, icono junto al reloj y menú con el botón derecho. Si la cierras mientras emites, sigues en directo.
- Sul telefono le schede dello stesso gruppo compaiono una volta sola, in alto. Prima c’erano due file uguali.
  en: On phones, the tabs of a group now show once, at the top. There used to be two identical rows.
  es: En el móvil, las pestañas de un grupo aparecen una sola vez, arriba. Antes había dos filas iguales.
- [Studio] L’app mostra subito la finestra, anche se il Mac sta aspettando la password per il tuo accesso. [vai: studio]
  en: [Studio] The app shows its window right away, even while your Mac is waiting for the password to your sign-in.
  es: [Studio] La app muestra la ventana enseguida, aunque el Mac esté esperando la contraseña de tu acceso.
- Lo Studio si apre molto prima, sul sito e nell'app: i suoi pezzi partono insieme e dalla seconda volta sono già lì. Se la connessione cade a metà lo dice, con «Riprova». [vai: studio]
  en: The Studio opens much sooner, on the site and in the app: its parts load together and from the second time they are already there. If the connection drops halfway it says so, with “Try again”.
  es: El Estudio se abre mucho antes, en la web y en la app: sus piezas cargan juntas y desde la segunda vez ya están ahí. Si la conexión se corta a mitad lo dice, con «Reintentar».
- Le pagine del pannello ora riempiono la finestra: i riquadri si mettono su due o tre colonne secondo lo spazio. Aprirne uno sposta solo quelli sotto di lui. [vai: stato]
  en: Panel pages now fill the window: cards settle into two or three columns depending on the space. Opening one only moves the ones below it.
  es: Las páginas del panel llenan la ventana: las tarjetas van en dos o tres columnas según el espacio. Al abrir una solo se mueven las de abajo.
- Il menù di lato scorre fino in fondo anche quando la finestra è bassa, coi nomi per intero. Una freccia ti dice se sotto c’è altro.
  en: The side menu scrolls all the way down even in a short window, with full names. An arrow tells you when there is more below.
  es: El menú lateral se desplaza hasta el final también en una ventana baja, con los nombres completos. Una flecha avisa si hay más abajo.
- Passare da una scheda all’altra è immediato, e «Come funziona» si apre solo quando lo chiedi, sopra la pagina invece che al suo posto.
  en: Moving between tabs is now instant, and “How it works” opens only when you ask, over the page rather than instead of it.
  es: Cambiar de pestaña es inmediato, y «Cómo funciona» se abre solo cuando lo pides, encima de la página y no en su lugar.

## 2026-12-24

- [Studio] Quando premi «Ferma diretta», Twitch capisce che hai finito tu: prima poteva crederla una caduta e tenerti il canale acceso con la sua schermata.
  en: [Studio] When you press “Stop stream”, Twitch knows you are done: before, it could take it for a drop and keep your channel on with its own screen.
  es: [Studio] Cuando pulsas «Detener directo», Twitch entiende que has acabado tú: antes podía creer que era una caída y dejar el canal encendido con su pantalla.
- [App] Chiudendo l'app in diretta la finestra sparisce subito, e le piattaforme sentono la fine anche se la linea ci mette qualche secondo.
  en: [App] Closing the app while live hides the window at once, and the platforms still hear the end even if your line needs a few seconds.
  es: [App] Si cierras la app en directo la ventana desaparece enseguida, y las plataformas reciben el final aunque tu línea tarde unos segundos.
- [importante] Nell'app ora c'è tutto SocialBot: a sinistra lo Studio e tutte le altre sezioni, e la diretta resta accesa mentre ci lavori. [vai: studio]
  > Tutto SocialBot in una finestra
  > Mentre sistemi alert, giochi o grafiche vedi la diretta in piccolo, col tempo e il microfono. La ricerca ti propone la scheda dove di solito vai e quello che puoi fare in quel momento.
  en: The app now holds all of SocialBot: the Studio and every other section on the left, and your stream stays on while you work in them.
  en> All of SocialBot in one window
  en> While you set up alerts, games or graphics you see your stream in small, with its time and microphone. Search suggests the tab you usually go to and what you can do right then.
  es: En la app ahora está todo SocialBot: a la izquierda el Estudio y todas las demás secciones, y el directo sigue encendido mientras trabajas.
  es> Todo SocialBot en una ventana
  es> Mientras preparas alertas, juegos o gráficos ves el directo en pequeño, con el tiempo y el micrófono. El buscador te propone la pestaña a la que sueles ir y lo que puedes hacer en ese momento.
- [importante] Studio: via lo sfondo dalla webcam, col telo verde o senza. Ci sono anche colori, forme, bordi e ritaglio: tasto destro sulla fonte, «Effetti…». [vai: studio]
  > Via lo sfondo, anche senza telo
  > Chi sei tu e cos'è stanza lo riconosce il tuo computer: nessuna immagine esce da lì. Se non ci riesce, al posto della stanza c'è il vuoto, mai casa tua.
  en: Studio: take the background off your webcam, with or without a green screen. There are colours, shapes, borders and cropping too: right-click the source, “Effects…”.
  en> No background, no green screen needed
  en> Your computer tells you apart from the room: no picture leaves it. When it can't, there is an empty space where the room was, never your home.
  es: Estudio: quita el fondo de la webcam, con o sin tela verde. También hay colores, formas, bordes y recorte: botón derecho en la fuente, «Efectos…».
  es> Sin fondo, y sin tela verde
  es> Tu ordenador distingue entre tú y la habitación: ninguna imagen sale de él. Si no lo consigue, donde estaba la habitación queda el vacío, nunca tu casa.
- Il microfono ha i suoi filtri, anche sul telefono: tasto «fx» nel mixer, «Regola sul mio microfono», dieci secondi e toglie rumore e sbalzi. La musica può abbassarsi da sola quando parli.
  en: Your microphone has its own filters, on your phone too: “fx” in the mixer, “Set it up for my microphone”, ten seconds and noise and volume jumps are gone. Music can lower itself while you talk.
  es: El micrófono tiene sus filtros, también en el móvil: botón «fx» del mezclador, «Ajustar a mi micrófono», diez segundos y quita ruido y saltos de volumen. La música puede bajar sola cuando hablas.
- Dalla chat dello Studio si modera: un clic sul nome per togliere il messaggio, mettere in pausa o bannare, su Twitch e su Kick. E ora ogni nome si legge, di qualunque colore sia.
  en: You can moderate from the Studio chat: click a name to remove the message, time out or ban, on Twitch and on Kick. And every name is now readable, whatever its colour.
  es: Desde el chat del Estudio se modera: un clic en el nombre para quitar el mensaje, poner en pausa o banear, en Twitch y en Kick. Y ahora cada nombre se lee, sea del color que sea.
- [App] App 0.4: menù «Vai» con le scorciatoie per passare da una sezione all'altra, e le altre pagine del sito si aprono nel browser.
  en: App 0.4: a “Go” menu with shortcuts to move between sections, and the site's other pages open in your browser.
  es: App 0.4: menú «Ir» con atajos para pasar de una sección a otra, y las demás páginas del sitio se abren en el navegador.
- In Grafiche, QR e Il bot alcuni bottoni avevano ancora il carattere del browser: ora sono scritti come tutto il resto.
  en: In Graphics, QR and The bot some buttons still used the browser's font: now they are written like everything else.
  es: En Gráficos, QR y El bot algunos botones aún tenían la letra del navegador: ahora están escritos como todo lo demás.
- [Studio] Nel foglio «Dispositivi» lo stato dei telefoni si legge sempre: «non collegato» si scriveva in verticale, una lettera sotto l'altra.
  en: [Studio] In the “Devices” sheet every phone's status is readable: “not connected” used to be written top to bottom, one letter per line.
  es: [Studio] En la hoja «Dispositivos» el estado de los teléfonos siempre se lee: «no conectado» salía en vertical, una letra debajo de otra.
- L'informativa ora dice anche chi aiuta telefono e computer a trovarsi nello Studio: i server pubblici di Google e Cloudflare, che vedono solo l'indirizzo di rete.
  en: The privacy notice now also says who helps your phone and computer find each other in the Studio: Google's and Cloudflare's public servers, which only see the network address.
  es: La política de privacidad ahora también dice quién ayuda al teléfono y al ordenador a encontrarse en el Estudio: los servidores públicos de Google y Cloudflare, que solo ven la dirección de red.
- [importante] L'app dello Studio si aggiorna da sola: scarica la versione nuova quando non sei in diretta e la mette quando la chiudi. Puoi anche decidere tu. [vai: studio]
  > L'app si aggiorna da sola
  > Dalla 0.5 non devi più tornare sul sito: la versione nuova arriva mentre non trasmetti e si mette quando chiudi.
  en: The Studio app updates itself: it downloads the new version while you are not live and installs it when you close. You can also decide yourself.
  en> The app updates itself
  en> From 0.5 on there is no need to come back to the site: the new version arrives while you are not live and installs when you close.
  es: La app del Estudio se actualiza sola: descarga la versión nueva cuando no estás en directo y la instala al cerrarla. También puedes decidirlo tú.
  es> La app se actualiza sola
  es> Desde la 0.5 no hace falta volver al sitio: la versión nueva llega mientras no emites y se instala al cerrar.
- Le novità dello Studio in beta stanno in una sezione loro della campanella. Le trovi fra le altre solo se provi l'app, e in «Cosa vuoi sapere» cambi idea quando vuoi.
  en: News about the Studio beta now has its own section in the bell. It mixes with the rest only if you use the app, and you can change that any time.
  es: Las novedades del Estudio en beta tienen su propia sección en la campana. Se mezclan con las demás solo si usas la app, y puedes cambiarlo cuando quieras.
- La prima volta che entri, il pannello delle novità vola nella campanella e ti dice dove le trovi da ora in poi.
  en: The first time you come in, the news panel flies into the bell and shows you where to find it from now on.
  es: La primera vez que entras, el panel de novedades vuela a la campana y te enseña dónde encontrarlas desde ahora.
- Telefono e computer dello Studio ora si riconoscono con una chiave loro: basta inquadrare il QR, o usare la passkey sul tuo telefono. Noi non la vediamo, quindi nessuno può mettersi in mezzo. [vai: studio]
  en: Your phone and the Studio computer now recognise each other with a key of their own: scan the QR, or use the passkey on your phone. We never see it, so nobody can get in between.
  es: El teléfono y el ordenador del Estudio se reconocen con una clave propia: escanea el QR o usa la passkey en tu teléfono. Nosotros no la vemos, así que nadie puede meterse en medio.
- [Studio] In «Dispositivi» si vede chi è confermato, e puoi far entrare solo quelli.
  en: [Studio] “Devices” shows who is confirmed, and you can let in only those.
  es: [Studio] En «Dispositivos» se ve quién está confirmado, y puedes dejar entrar solo a esos.
- [Studio] La chat ora si legge sul telefono che fa da camera, sopra la tua inquadratura: scegli la grandezza delle scritte, e dal computer chi la vede.
  en: [Studio] Chat now shows on the phone you use as a camera, on top of your own shot: pick the text size, and choose from the computer who sees it.
  es: [Studio] El chat ahora se lee en el teléfono que hace de cámara, sobre tu plano: eliges el tamaño del texto y, desde el ordenador, quién lo ve.
- [importante] Un telefono fuori casa si collega allo Studio anche quando le due reti non si parlano: il video passa cifrato dal ponte di SocialBot. [vai: studio]
  > La seconda camera anche da fuori casa
  > Apri il link sul telefono, senza app e senza VPN. Se può il video va dritto al computer, se no passa dal ponte, che non può vederlo. Di serie è spento: lo accendi tu, solo se usi il telefono fuori casa.
  en: A phone away from home joins the Studio even when the two networks cannot reach each other: the video goes encrypted through SocialBot's bridge.
  en> A second camera, away from home too
  en> Open the link on the phone, no app and no VPN. If it can, the video goes straight to the computer; if not, it goes through the bridge, which cannot see it. It is off by default: you turn it on, only if you use the phone away from home.
  es: Un teléfono fuera de casa se conecta al Estudio aunque las dos redes no se comuniquen: el vídeo pasa cifrado por el puente de SocialBot.
  es> La segunda cámara, también fuera de casa
  es> Abre el enlace en el teléfono, sin app ni VPN. Si puede, el vídeo va directo al ordenador; si no, pasa por el puente, que no puede verlo. De serie está apagado: lo enciendes tú, solo si usas el teléfono fuera de casa.
- [importante] [vai: personalizza] Otto temi interi per il pannello: pulito, liquid glass, regia, notte fonda, lavagna, sala giochi, terminale e massimo contrasto. Un tocco, poi ritocchi quello che vuoi.
  > Otto temi pronti, dal pulito al liquid glass
  > Il disegno a mano non è per tutti: adesso scegli tu che faccia ha SocialBot, di giorno e di notte.
  en: Eight full themes for the panel: clean, liquid glass, control room, late night, chalkboard, arcade, terminal and high contrast. One tap, then adjust whatever you like.
  en> Eight ready themes, from clean to liquid glass
  en> Hand-drawn isn’t for everyone: now you choose what SocialBot looks like, day and night.
  es: Ocho temas completos para el panel: limpio, liquid glass, control, madrugada, pizarra, recreativos, terminal y máximo contraste. Un toque y luego retocas lo que quieras.
  es> Ocho temas listos, del limpio al liquid glass
  es> El dibujo a mano no es para todos: ahora eliges tú qué cara tiene SocialBot, de día y de noche.
- [Studio] L'app e lo Studio hanno un tema loro, staccato da quello del sito: nove da scegliere, tutti compatti e senza disegni.
  en: [Studio] The app and the Studio have a theme of their own, separate from the website's: nine to choose from, all compact and with no drawings.
  es: [Studio] La app y el Estudio tienen un tema propio, separado del de la web: nueve para elegir, todos compactos y sin dibujos.
- [Studio] Titolo e categoria stanno in alto nello Studio: un tocco e li cambi su Twitch e Kick, anche in diretta. Quelli che hai usato di recente li ritrovi già scritti.
  en: [Studio] Title and category sit at the top of the Studio: one tap and you change them on Twitch and Kick, even while live. The ones you used recently are ready to pick.
  es: [Studio] El título y la categoría están arriba en el Estudio: un toque y los cambias en Twitch y Kick, también en directo. Los que usaste hace poco ya están escritos.
- [Studio] Prima di andare live ti chiede se vuoi partire col titolo e la categoria dell'ultima diretta, e li cambi lì. Se non ti serve, lo spegni.
  en: [Studio] Before you go live it asks whether to start with the title and category of your last stream, and you can change them right there. Turn it off if you don't need it.
  es: [Studio] Antes de salir en directo te pregunta si quieres empezar con el título y la categoría del último directo, y los cambias ahí. Si no lo necesitas, lo apagas.
- [Studio] I pannelli ora si mettono insieme a schede: trascinane uno sull'intestazione di un altro. Le disposizioni che ti piacciono le salvi col loro nome.
  en: [Studio] Docks can now share a spot as tabs: drag one onto another's header. Layouts you like can be saved with their own name.
  es: [Studio] Los paneles ahora se juntan en pestañas: arrastra uno sobre la cabecera de otro. Las disposiciones que te gustan se guardan con su nombre.
- [Studio] Dietro la chat trovi l'attività: chi segue, si abbona, lancia Bit, fa un raid o dona. Se ti è sfuggito un avviso, lo rimandi in scena con un tocco.
  en: [Studio] Behind the chat you'll find the activity: follows, subs, Bits, raids and donations. If you missed an alert, one tap shows it again.
  es: [Studio] Detrás del chat está la actividad: follows, suscripciones, Bits, raids y donaciones. Si se te escapó un aviso, lo repites con un toque.
- [Studio] Arrivano anche i tuoi tasti di CONSOLify, che cambiano le scene dello Studio pure dal telefono, le azioni rapide, i numeri della serata e gli obiettivi.
  en: [Studio] Your CONSOLify keys are here too, and they switch Studio scenes even from your phone. So are quick actions, tonight's numbers and your goals.
  es: [Studio] También llegan tus teclas de CONSOLify, que cambian las escenas del Estudio incluso desde el móvil, las acciones rápidas, los números y los objetivos.
- [vai: personalizza] Parole da manga: salvi e cade un ドン che butta giù la barra, accendi un interruttore e fa カチッ. In Personalizzazione scegli tu le parole, la scrittura e quanto si fanno sentire.
  en: Manga words: you save and a ドン drops and knocks the bar down, you flip a switch and it goes カチッ. In Customisation you pick the words, the writing and how loud they are.
  es: Palabras de manga: guardas y cae un ドン que tira la barra, enciendes un interruptor y hace カチッ. En Personalización eliges las palabras, la escritura y cuánto se notan.
- [importante] Se qualcosa è fermo ora lo vedi subito, da ogni pagina: una striscia rossa in cima dice cosa non va, col tasto per rimediare. [vai: stato]
  > Quello che è fermo ti salta all'occhio
  > Lo spam che passa su Kick perché manca un permesso, il bot fuori dalla chat, le donazioni bloccate: lo leggi in cima e lo sistemi da lì, senza cercarlo fra le schede.
  en: If something is stuck you now see it right away, on every page: a red strip at the top says what is wrong, with a button to fix it.
  en> What is stuck jumps out at you
  en> Spam getting through on Kick because a permission is missing, the bot out of chat, donations on hold: you read it at the top and fix it from there, with no digging through tabs.
  es: Si algo está parado ahora lo ves enseguida, en cada página: una franja roja arriba dice qué falla, con el botón para arreglarlo.
  es> Lo que está parado salta a la vista
  es> El spam que pasa en Kick porque falta un permiso, el bot fuera del chat, las donaciones bloqueadas: lo lees arriba y lo arreglas desde ahí, sin buscar entre pestañas.
- Quando il bot riconosce uno spam e non può toglierlo, te lo scrive su Telegram o per mail, col link per dargli il permesso. [vai: regole]
  en: When the bot spots spam and cannot remove it, it writes to you on Telegram or by email, with the link to grant the permission.
  es: Cuando el bot reconoce un spam y no puede quitarlo, te escribe por Telegram o por correo, con el enlace para darle el permiso.
- Lo scudo riconosce anche chi offre visualizzazioni e follower parlando come una persona, senza un sito scritto storto. Vale su Twitch e su Kick. [vai: scudo]
  en: The shield now spots people offering views and followers in plain, everyday words, with no oddly spelled website. It works on Twitch and Kick.
  es: El escudo reconoce también a quien ofrece visualizaciones y seguidores hablando como una persona, sin una web mal escrita. Vale en Twitch y en Kick.
- Un moderatore non può più cambiare dove arrivano le donazioni. Lo decide solo chi ha il canale.
  en: Moderators can no longer change where donations go. Only the channel owner decides that.
  es: Un moderador ya no puede cambiar adónde van las donaciones. Eso solo lo decide quien tiene el canal.
- Per aggiungere o togliere una passkey, la password o la mail ora ti chiediamo di confermare che sei tu. Così un pannello lasciato aperto non basta per portarti via l'account. [vai: account]
  en: To add or remove a passkey, your password or your email, we now ask you to confirm it is you. A panel left open is no longer enough to take your account.
  es: Para añadir o quitar una passkey, la contraseña o el correo ahora te pedimos confirmar que eres tú. Un panel abierto ya no basta para quitarte la cuenta.
- I feed, le citazioni da un link e i webhook passano da un controllo unico e più severo. Per te non cambia niente.
  en: Feeds, quotes from a link and webhooks now go through one stricter check. Nothing changes for you.
  es: Los feeds, las citas desde un enlace y los webhooks pasan por un control único y más estricto. Para ti no cambia nada.
- [importante] [vai: account] Adesso decidi tu, moderatore per moderatore, cosa può fare nel pannello.
  > Permessi su misura per i moderatori
  > Da «Account», alla voce Moderatori, scegli per ognuno quali parti di SocialBot vede e quali gestisce, fino a tutto. Chi c'era già resta com'era.
  en: Now you decide, moderator by moderator, what they can do in the panel.
  en> Tailored permissions for moderators
  en> From “Account”, under Moderators, choose which parts of SocialBot each one sees and which they run, up to everything. Anyone already in stays as they were.
  es: Ahora decides tú, moderador por moderador, qué puede hacer en el panel.
  es> Permisos a medida para los moderadores
  es> Desde «Cuenta», en Moderadores, eliges qué partes de SocialBot ve cada uno y cuáles gestiona, hasta todo. Quien ya estaba sigue como antes.
- [vai: account] Collegare o scollegare gli account del canale, compreso il bot di Telegram, da moderatore si può solo se chi ha il canale lo permette.
  en: Moderators can link or unlink the channel's accounts, the Telegram bot included, only if the channel owner allows it.
  es: Un moderador puede conectar o desconectar las cuentas del canal, incluido el bot de Telegram, solo si quien tiene el canal lo permite.
- [importante] [vai: personalizza] SocialBot sul computer ora si usa come un'app: le sezioni a sinistra, le loro pagine in alto e tutta la finestra per quello che stai facendo.
  > Il sito ora si usa come un'app
  > Lente, notifiche e il tuo account stanno in fondo alla barra. Se preferivi il menù di prima lo rimetti da «Personalizzazione», alla voce «Il menù sul computer».
  en: On a computer SocialBot now works like an app: sections on the left, their pages on top, and the whole window for what you're doing.
  en> The site now works like an app
  en> Search, notifications and your account sit at the bottom of the bar. If you liked the old menu, bring it back in “Personalization”, under “The menu on a computer”.
  es: En el ordenador SocialBot ahora se usa como una app: las secciones a la izquierda, sus páginas arriba y toda la ventana para lo que haces.
  es> La web ahora se usa como una app
  es> La lupa, los avisos y tu cuenta están al final de la barra. Si preferías el menú de antes, lo recuperas en «Personalización», en «El menú en el ordenador».
- Dal telefono il titolo della pagina sta in alto e le altre pagine della sezione si scorrono col dito, senza passare dal menù.
  en: On your phone the page title sits at the top and the section's other pages are one swipe away, no menu needed.
  es: En el móvil el título de la página está arriba y las demás páginas de la sección se deslizan con el dedo, sin pasar por el menú.
- [Studio] Aprendo lo Studio dal sito trovi la stessa regia dell'app, a tutta finestra: anteprima, scene, fonti, mixer e chat insieme, coi pannelli da spostare o staccare.
  en: Open the Studio on the site and you get the same control room as the app, full window: preview, scenes, sources, mixer and chat together, with panels to move or detach.
  es: Al abrir el Studio en la web tienes la misma mesa de control que en la app, a toda ventana: vista previa, escenas, fuentes, mezclador y chat juntos, con paneles para mover o separar.
- Anche la pagina iniziale ha la sua barra: resta in alto mentre scorri, e dal telefono guide, novità, demo e accesso stanno in basso, sotto il pollice.
  en: The home page has its own bar too: it stays on top while you scroll, and on a phone guides, news, demo and log in sit at the bottom, under your thumb.
  es: La página de inicio también tiene su barra: se queda arriba al deslizar, y en el móvil guías, novedades, demo y acceso están abajo, bajo el pulgar.
- Guide, manuali e novità hanno la stessa barra della pagina iniziale: passando da una all'altra non cambi più sito.
  en: On the English home, Guides and Manuals led to a page that did not exist. Now the bar only shows what is there, and it is the same on every page.
  es: En la página en español, Guías y Manuales llevaban a una página que no existía. Ahora la barra solo muestra lo que hay, y es igual en todas partes.
- Il pannello capisce se usi le dita, il mouse o il controller e si adatta: menù, tasti e nomi cambiano da soli. Se lo preferisci fisso, scegli «Con cosa lo usi». [vai: personalizza]
  en: The panel notices if you use your fingers, a mouse or a controller and adapts: menu, buttons and labels change by themselves. To lock it, pick “What you use it with”.
  es: El panel nota si usas los dedos, el ratón o el mando y se adapta: menú, botones y nombres cambian solos. Para dejarlo fijo, elige «Con qué lo usas».
- Il telefono girato e il tablet hanno anche loro la barra di icone di lato.
  en: Phones held sideways and tablets now get the icon bar on the side too.
  es: El móvil en horizontal y la tableta también tienen la barra de iconos al lado.
- Se giochi col pannello aperto su un altro schermo, il controller non clicca più niente lì.
  en: If you play with the panel open on another screen, your controller no longer clicks anything there.
  es: Si juegas con el panel abierto en otra pantalla, el mando ya no pulsa nada allí.
- Sul telefono girato la barra di icone c'è anche sugli schermi più piccoli, e la pagina le sta accanto senza finirci sotto.
  en: On a rotated phone the icon bar now shows on smaller screens too, and the page sits next to it instead of under it.
  es: Con el móvil girado, la barra de iconos aparece también en pantallas más pequeñas y la página queda al lado, no debajo.
- Basta con l'avviso «C'è una versione nuova del bot» che tornava di continuo: adesso il pannello si aggiorna in silenzio.
  en: No more “A new version of the bot is ready” notice coming back all the time: the panel now updates itself quietly.
  es: Se acabó el aviso «Hay una versión nueva del bot» que volvía una y otra vez: ahora el panel se actualiza solo, sin avisar.
- Lo scudo ora ferma anche gli annunci più semplici di chi vende viewer e follower, quelli con un link vero o un prezzo e basta. Vale su Twitch e su Kick, e chi ci riprova viene fermato. [vai: scudo]
  en: The shield now also stops the plainest ads from viewer and follower sellers, the ones with just a real link or a price. It works on Twitch and Kick, and whoever tries again gets stopped.
  es: El escudo ahora también para los anuncios más simples de quien vende viewers y seguidores, los que solo llevan un enlace o un precio. Vale en Twitch y Kick, y a quien insiste se le para.

## 2026-12-23

- La bolla di sicurezza non si presenta più a ogni ingresso: sta nella campanella, in silenzio. La accende solo se è chiusa e ferma le tue donazioni.
  en: The security bubble no longer pops up every time you come in: it sits quietly in the bell. It only lights it up if it is locked and pausing your donations.
  es: La burbuja de seguridad ya no aparece cada vez que entras: está en la campanita, en silencio. Solo la enciende si está cerrada y tiene en pausa tus donaciones.
- Se vai in diretta dallo Studio con la bolla chiusa, prima di partire ti dice quali destinazioni restano fuori. Prima le saltava senza dirlo.
  en: If you go live from the Studio with the bubble locked, it tells you which destinations are left out before starting. It used to skip them without a word.
  es: Si sales en directo desde el Estudio con la burbuja cerrada, antes de empezar te dice qué destinos se quedan fuera. Antes los saltaba sin avisar.
- I riquadri con i consigli e l'invito alla recensione si fanno vedere al massimo una volta al giorno, anche se non rispondi.
  en: The boxes with tips and the review invitation show up at most once a day, even if you do not answer.
  es: Los recuadros con consejos y la invitación a dejar una reseña aparecen como mucho una vez al día, aunque no respondas.
- Studio: se trasmetti su più piattaforme e una si blocca, le altre vanno avanti senza accorgersene. Quella si ricollega da sola, e lo Studio te lo dice.
  en: Studio: if you stream to several platforms and one stalls, the others carry on as if nothing happened. That one reconnects by itself, and the Studio tells you.
  es: Estudio: si transmites a varias plataformas y una se atasca, las demás siguen como si nada. Esa se vuelve a conectar sola, y el Estudio te lo dice.
- Dopo un intoppo della tua connessione la diretta dallo Studio riprende: prima, se durava più di cinque secondi, poteva chiudersi del tutto.
  en: After a hiccup in your connection, the Studio stream picks up again: before, if it lasted more than five seconds, it could close altogether.
  es: Tras un tropiezo de tu conexión, el directo desde el Estudio continúa: antes, si duraba más de cinco segundos, podía cerrarse del todo.
- Accanto allo Studio ora c'è scritto com'è messo: pre-alpha, può bloccarsi. Per capire perché teniamo un diario tecnico di ogni diretta, senza video, chat o chiavi.
  en: The Studio now says where it stands: pre-alpha, it can freeze. To find out why, we keep a technical log of each stream, without video, chat or keys.
  es: El Estudio dice ahora cómo está: pre-alpha, puede congelarse. Para entender por qué, llevamos un diario técnico de cada directo, sin vídeo, chat ni claves.
- Finita una diretta dallo Studio ti chiediamo com'è andata: un tocco, e due parole se qualcosa non andava.
  en: When a Studio stream ends we ask how it went: one tap, and a few words if something was off.
  es: Al acabar un directo desde el Estudio te preguntamos qué tal ha ido: un toque, y dos palabras si algo fallaba.
- La campanella in alto ha lo stesso disegno degli altri tasti.
  en: The bell at the top now matches the other buttons.
  es: La campanita de arriba tiene el mismo dibujo que los demás botones.
- Una recensione da una o due stelle senza parole ora ha un seguito: ogni tanto chiediamo cosa non va. Puoi ignorarlo, e la risposta la leggiamo solo noi.
  en: A one or two star review with no words now has a follow-up: now and then we ask what is wrong. You can ignore it, and only we read the answer.
  es: Una reseña de una o dos estrellas sin palabras ahora tiene continuación: de vez en cuando preguntamos qué falla. Puedes ignorarlo, y la respuesta solo la leemos nosotros.
- «Cosa fa da solo» ora è la casa del bot, in cima alla sua scheda: una finestra per ogni permesso, accesa, socchiusa o chiusa. Vedi a colpo d'occhio cosa gli lasci fare, e ogni scelta si salva subito.
  en: “What it does on its own” is now the bot’s house, at the top of its tab: a window for each permission, lit, half-drawn or shut. You see at a glance what you let it do, and each choice saves at once.
  es: «Qué hace por su cuenta» ahora es la casa del bot, arriba en su pestaña: una ventana por permiso, encendida, entornada o cerrada. Ves de un vistazo qué le dejas hacer, y cada elección se guarda sola.
- [importante] Lo Studio diventa un'app per Windows e macOS, in beta: il video va dal tuo computer dritto a Twitch, Kick e YouTube. Il modulo e lo scarico sono nella scheda Studio. [vai: studio]
  en: The Studio becomes an app for Windows and macOS, in beta: video goes straight from your computer to Twitch, Kick and YouTube. The form and the download are in the Studio tab.
  es: El Estudio se convierte en una app para Windows y macOS, en beta: el vídeo va de tu ordenador directo a Twitch, Kick y YouTube. El formulario y la descarga están en la pestaña Estudio.
  > Lo Studio, sul tuo computer
  > È lo stesso Studio in una finestra sua, senza passare dal nostro server: meno strada, meno cose che si bloccano. Ti iscrivi con un modulo, e dopo ogni diretta ci dici com'è andata. È una beta e può avere difetti.
  en> The Studio, on your computer
  en> The same Studio in its own window, without going through our server: a shorter path, fewer things that can freeze. You join with a form, and after each stream you tell us how it went. It is a beta and may have faults.
  es> El Estudio, en tu ordenador
  es> El mismo Estudio en su propia ventana, sin pasar por nuestro servidor: menos camino, menos cosas que se cuelgan. Te apuntas con un formulario y, tras cada directo, nos cuentas qué tal ha ido. Es una beta y puede tener fallos.
- Staccato in una finestra sua, o nell'app, lo Studio ora si usa come OBS: tela al centro, pannelli da spostare, allargare o nascondere, impostazioni a schede e barra di stato in basso.
  en: In its own window, or in the app, the Studio now works like OBS: canvas in the middle, panels to move, resize or hide, tabbed settings and a status bar at the bottom.
  es: En su propia ventana, o en la app, el Estudio ahora se usa como OBS: lienzo en el centro, paneles para mover, ampliar u ocultar, ajustes por pestañas y barra de estado abajo.
- [importante] Lo Studio registra: un tasto e quello che è in onda finisce in un video sul tuo computer, anche senza andare in diretta. [vai: studio]
  en: The Studio records: one button and what is on air ends up in a video on your computer, even without going live.
  es: El Estudio graba: un botón y lo que está en antena acaba en un vídeo en tu ordenador, incluso sin salir en directo.
  > Registra dallo Studio
  > «Avvia registrazione» salva scena e audio sul tuo computer, da solo o mentre sei in diretta. Formato e qualità li scegli nelle impostazioni.
  en> Record from the Studio
  en> “Start recording” saves scene and audio to your computer, on its own or while you are live. You choose format and quality in the settings.
  es> Graba desde el Estudio
  es> «Iniciar grabación» guarda escena y audio en tu ordenador, por su cuenta o mientras estás en directo. El formato y la calidad los eliges en los ajustes.
- Le scorciatoie dello Studio ora le scegli tu, una per ogni scena, microfono, transizione, diretta e registrazione. Stanno nelle sue impostazioni.
  en: You now choose the Studio shortcuts, one each for scenes, microphone, transition, stream and recording. They are in its settings.
  es: Los atajos del Estudio ahora los eliges tú, uno por escena, micrófono, transición, directo y grabación. Están en sus ajustes.
- Entrare è più semplice: passkey, password e codice per mail sono in un foglio solo. La password può metterla chiunque abbia confermato la mail, anche chi è nato da Twitch o Kick.
  en: Signing in is simpler: passkey, password and email code are on one page. Anyone with a confirmed email can set a password, even if they started from Twitch or Kick.
  es: Entrar es más sencillo: passkey, contraseña y código por correo están en una sola página. La contraseña puede ponerla quien haya confirmado el correo, aunque empezara desde Twitch o Kick.
- La home del sito è più diretta: si entra con un tocco, la scena del gioco è disegnata a mano e i prezzi si leggono prima.
  en: The home page gets to the point: one tap to sign in, a hand-drawn game scene, and prices you can read faster.
  es: La portada va más al grano: se entra con un toque, la escena del juego está dibujada a mano y los precios se leen antes.
- Sul telefono la lente della ricerca sta nella barra in alto, accanto alla campanella: non copre più quello che leggi.
  en: On phones the search lens now sits in the top bar, next to the bell: it no longer covers what you are reading.
  es: En el móvil la lupa está en la barra de arriba, junto a la campanita: ya no tapa lo que lees.
- Nelle guide, nei manuali e in questa pagina il tasto «Usa un carattere più semplice» ora funziona, e i titoli sono più grandi.
  en: In the guides, the manuals and on this page the “Use a simpler font” button now works, and headings are bigger.
  es: En las guías, los manuales y esta página el botón «Usa una letra más sencilla» ahora funciona, y los títulos son más grandes.
- «Come funziona», in cima alle schede, va subito ai passi: prima ripeteva la frase che avevi appena letto.
  en: “How it works”, at the top of each tab, goes straight to the steps: it used to repeat the line you had just read.
  es: «Cómo funciona», arriba en cada pestaña, va directo a los pasos: antes repetía la frase que acababas de leer.
- L'app dello Studio passa alla 0.2: si entra dalla sua finestra, registra sul computer e le scorciatoie valgono anche mentre giochi. Chi ha la 0.1 trova l'avviso dentro l'app.
  en: The Studio app moves to 0.2: you sign in from its own window, it records to your computer, and shortcuts work while you play. If you have 0.1, the app tells you.
  es: La app del Estudio pasa a la 0.2: se entra desde su ventana, graba en el ordenador y los atajos valen también mientras juegas. Si tienes la 0.1, la app te avisa.
- [importante] Studio: aggiungendo una musica scegli subito se va solo in live o anche nel VOD. Nell'app, dalla 0.4, prendi l'audio di una sola applicazione, come Spotify. [vai: studio]
  > La musica dove vuoi tu
  > Così la musica si sente in diretta e il video che resta non ha guai coi diritti. Se la lasci nel VOD ti diamo un consiglio, poi decidi tu.
  en: Studio: when you add music you choose right away whether it goes to the live only or to the VOD too. In the app, from 0.4, you can take the sound of a single application, like Spotify.
  en> Music where you want it
  en> The music plays live and the video that stays has no rights trouble. If you leave it in the VOD we give you a tip, then it is up to you.
  es: Estudio: al añadir música eliges enseguida si va solo en directo o también en el VOD. En la app, desde la 0.4, coges el audio de una sola aplicación, como Spotify.
  es> La música donde tú quieras
  es> Así la música suena en directo y el vídeo que queda no tiene líos de derechos. Si la dejas en el VOD te damos un consejo, y luego decides tú.
- Ogni canale del mixer ora va dove vuoi: live, VOD, registrazione, cuffia. Se un microfono o un'applicazione si stacca, il canale resta al suo posto e si ricollega da solo.
  en: Every mixer channel now goes where you want: live, VOD, recording, headphones. If a microphone or an application drops out, the channel keeps its place and reconnects by itself.
  es: Cada canal del mezclador va ahora donde quieras: directo, VOD, grabación, auriculares. Si un micrófono o una aplicación se desconecta, el canal conserva su sitio y se reconecta solo.
- [importante] Lo Studio si usa col mouse come ti viene: tasto destro su tutto, doppio clic, file trascinati sulla tela, annulla e rifai. [vai: studio]
  > Tutto sotto il mouse
  > Un file che manca lo rimetti a posto con un doppio clic, o trascinandolo lì: torna in tutte le scene che lo usano.
  en: The Studio now works the way your mouse expects: right-click on anything, double-click, drop files on the canvas, undo and redo.
  en> Everything under your mouse
  en> A missing file goes back in place with a double-click, or by dropping it there: it returns in every scene that uses it.
  es: El Estudio se usa con el ratón como te sale: botón derecho en todo, doble clic, archivos arrastrados al lienzo, deshacer y rehacer.
  es> Todo bajo el ratón
  es> Un archivo que falta vuelve a su sitio con un doble clic, o arrastrándolo allí: aparece en todas las escenas que lo usan.
- I pannelli dello Studio si staccano: la chat o il mixer in una finestra loro, anche su un altro schermo. Chiusa la finestra tornano dov'erano.
  en: Studio docks can be detached: chat or mixer in a window of their own, on another screen if you like. Close it and they go back where they were.
  es: Los paneles del Estudio se separan: el chat o el mezclador en su propia ventana, también en otra pantalla. Al cerrarla vuelven a donde estaban.
- Prima di partire lo Studio mette alla prova il tuo computer e sceglie chi comprime meglio il video. Sul Mac non usa più il codificatore delle videochiamate.
  en: Before starting, the Studio tests your computer and picks what compresses the video best. On a Mac it no longer uses the video-call encoder.
  es: Antes de empezar, el Estudio prueba tu ordenador y elige quién comprime mejor el vídeo. En Mac ya no usa el codificador de las videollamadas.
- La bolla di sicurezza può aprirsi da sola quando vai in diretta, dai dispositivi che scegli tu. La chiave resta su quel dispositivo. [vai: account]
  en: The security bubble can open by itself when you go live, on the devices you choose. The key stays on that device.
  es: La burbuja de seguridad puede abrirse sola cuando sales en directo, en los dispositivos que elijas. La clave se queda en ese dispositivo.
- [App] App 0.4: i permessi si danno tutti insieme al primo avvio, e fotocamera, microfono e schermo si riaccendono da soli. La cartella dei video c'è da subito, con lo spazio libero vero.
  en: App 0.4: permissions are given all at once at first launch, and camera, microphone and screen turn back on by themselves. The video folder is there from the start, with the real free space.
  es: App 0.4: los permisos se dan todos juntos al primer inicio, y cámara, micrófono y pantalla se encienden solos. La carpeta de vídeos está desde el principio, con el espacio libre real.
- Dal telefono, con le notifiche, la ricerca o il menù aperti, scorre il riquadro e non più la pagina che sta sotto.
  en: On your phone, with notifications, search or the menu open, the panel scrolls and no longer the page underneath.
  es: En el móvil, con las notificaciones, el buscador o el menú abiertos, se desplaza el panel y ya no la página de debajo.
- Col tema scuro il periodo scelto nelle Statistiche si legge, e si leggono anche le parole tra parentesi nei titoli dei riquadri.
  en: In the dark theme you can read the period you picked in Statistics, and the words in brackets in the card titles too.
  es: Con el tema oscuro se lee el periodo elegido en Estadísticas, y también las palabras entre paréntesis en los títulos de los recuadros.
- Se trasmetti su due piattaforme e una va e viene, nel tuo gruppo arriva un avviso solo per piattaforma. Prima ne partiva uno a ogni riattacco.
  en: If you stream to two platforms and one drops in and out, your group gets a single announcement per platform. Before, one went out at every reconnection.
  es: Si transmites en dos plataformas y una va y viene, a tu grupo llega un solo aviso por plataforma. Antes salía uno en cada reconexión.
- Su Telegram, finita la diretta su una piattaforma, si toglie il suo avviso e non quello dell'altra ancora in onda.
  en: On Telegram, when the stream ends on one platform, its own announcement goes away, not the one for the platform still live.
  es: En Telegram, cuando acaba el directo en una plataforma se quita su aviso, y no el de la otra que sigue en directo.
- La storia automatica di Instagram non si arrende: se la prima prova va male ci riprova finché sei in onda. E se apri più dirette nella stessa sera scegli tu ogni quanto farne una. [vai: grafiche]
  en: The automatic Instagram story does not give up: if the first try fails, it keeps trying while you are live. And if you go live several times in one evening, you choose how often to post one.
  es: La historia automática de Instagram no se rinde: si el primer intento falla, lo sigue probando mientras estás en directo. Y si abres varios directos la misma noche, eliges cada cuánto sale una.
- Un messaggio tolto dalla chat sparisce subito anche dall'overlay, dal telefono e dalla pagina Pew. Nello Studio resta barrato e dice cosa è successo, e chi viene bannato non resta «Ultimo follower».
  en: A message removed from chat now disappears right away from your overlay, phone and Pew page. In the Studio it stays crossed out and says what happened, and a banned user is no longer your «Latest follower».
  es: Un mensaje quitado del chat desaparece enseguida del overlay, del móvil y de la página Pew. En el Studio queda tachado y dice qué ha pasado, y un baneado ya no es tu «Último seguidor».
- Chi scrive in chat per la prima volta aspetta tre secondi prima di comparire a schermo: lo scudo e i mod arrivano prima. Si cambia nell'elemento Chat dell'overlay. [vai: alert]
  en: Someone writing in chat for the first time waits three seconds before showing on screen, so the shield and your mods get there first. You can change it in the overlay's Chat element.
  es: Quien escribe en el chat por primera vez espera tres segundos antes de salir en pantalla, y así el escudo y los mods llegan antes. Se cambia en el elemento Chat del overlay.
- Lo scudo ferma anche i bot che fanno pubblicità un pezzo alla volta, un complimento e poi il nome di un servizio. Guarda solo chi è appena arrivato: chi è di casa può parlarne. [vai: scudo]
  en: The shield also stops bots that advertise bit by bit, a compliment first and then the name of a service. It only looks at people who have just arrived: regulars can talk about it.
  es: El escudo también para a los bots que hacen publicidad a trozos, un cumplido y luego el nombre de un servicio. Solo mira a quien acaba de llegar: los de la casa pueden hablar de ello.
- Se stacchi le cuffie o un'uscita audio sparisce mentre registri o sei in diretta dallo Studio, il suono continua. Prima poteva fermarsi tutto.
  en: If you unplug your headphones or an audio output disappears while you record or stream from the Studio, the sound keeps going. Before, everything could stop.
  es: Si desconectas los auriculares o desaparece una salida de audio mientras grabas o transmites desde el Studio, el sonido sigue. Antes podía pararse todo.
- Con l'overlay pieno la diretta dallo Studio andava a scatti, soprattutto durante gli avvisi. Ora l'overlay pesa molto meno, e se il computer arriva tardi la barra in basso lo dice. [vai: studio]
  en: With a busy overlay, streams from the Studio were choppy, especially during alerts. The overlay is now much lighter, and if your computer falls behind the bottom bar tells you.
  es: Con el overlay lleno, el directo desde el Studio iba a tirones, sobre todo durante las alertas. Ahora el overlay pesa mucho menos y, si el ordenador se queda atrás, la barra de abajo lo dice.
- Quando esce una versione nuova dello Studio per computer, il sito e l'app se ne accorgono da soli e te la propongono. [vai: studio]
  en: When a new version of the Studio for computers comes out, the site and the app notice by themselves and offer it to you.
  es: Cuando sale una versión nueva del Studio para ordenador, la web y la app se dan cuenta solas y te la proponen.
- Nell'app per computer l'overlay lo disegna la scheda video in una finestra sua, come in OBS, e al video non toglie più tempo. Se qualcosa non torna, dalle impostazioni si rimette com'era. [vai: studio]
  en: In the desktop app the graphics card draws the overlay in its own window, like OBS does, so it no longer takes time from the video. If something looks off, the settings put it back as it was.
  es: En la app de ordenador el overlay lo dibuja la tarjeta gráfica en su propia ventana, como en OBS, y ya no le quita tiempo al vídeo. Si algo no cuadra, en los ajustes vuelve a como estaba.
- In verticale, nello Studio, chat e avvisi stanno ai margini che vedi nell'editor dell'overlay. Prima finivano troppo verso il centro. [vai: studio]
  en: In vertical, inside the Studio, chat and alerts sit at the margins you see in the overlay editor. They used to end up too close to the centre.
  es: En vertical, dentro del Studio, el chat y los avisos quedan en los márgenes que ves en el editor del overlay. Antes acababan demasiado hacia el centro.
- Le impostazioni dello Studio si aprono su una scheda per volta. Prima ne comparivano tre una sotto l'altra, e i nomi erano attaccati ai campi. [vai: studio]
  en: The Studio settings open one tab at a time. Before, three showed up one below the other, with labels glued to their fields.
  es: Los ajustes del Studio se abren de una pestaña en una. Antes salían tres, una debajo de otra, con los nombres pegados a los campos.

## 2026-12-22

- SocialBot ha una faccina: la nuova icona nel browser, sul telefono e nelle pagine è il robottino del logo, lo stesso dei social.
  en: SocialBot has a face: the new icon in the browser, on your phone and on the pages is the little robot from the logo, the same as on social media.
  es: SocialBot tiene cara: el nuevo icono en el navegador, en el móvil y en las páginas es el robot del logo, el mismo de las redes.
- [importante] La campanella al posto della finestra delle novità: le notifiche del pannello, prima quello che aspetta te. [vai: stato]
  en: The bell replaces the news window: the panel’s notifications, what is waiting for you first.
  es: La campana en lugar de la ventana de novedades: las notificaciones del panel, primero lo que te espera.
  > C'è una campanella
  > In alto trovi quello che aspetta una tua risposta, quello che non va nel canale e le novità da provare, in quest'ordine. Scegli tu cosa ti avvisa, e mentre sei in diretta non esce niente.
  en> There is a bell now
  en> At the top you find what is waiting for your answer, what is not working in your channel and the news worth trying, in this order. You choose what alerts you, and while you are live nothing pops up.
  es> Hay una campana
  es> Arriba encuentras lo que espera tu respuesta, lo que no va en el canal y las novedades para probar, en este orden. Tú eliges qué te avisa, y mientras estás en directo no sale nada.
- In fondo a ogni pagina c'è il collegamento al profilo Instagram di SocialBot.
  en: At the bottom of every page there is a link to SocialBot’s Instagram profile.
  es: Al pie de cada página hay un enlace al perfil de Instagram de SocialBot.
- Quando non è sicuro di aver capito, il bot chiede «intendi il microfono?», e dalla risposta impara. In «Conoscenza» lo provi, vedi cosa ha imparato e lo spegni.
  en: When it isn’t sure it understood, the bot asks “you mean the mic?” and learns from the answer. In “Knowledge” you can try it, see what it learned and turn it off.
  es: Cuando no está seguro de haber entendido, el bot pregunta «¿dices el micrófono?» y aprende de la respuesta. En «Conocimiento» lo pruebas, ves qué aprendió y lo apagas.
- [importante] Via il cursore della chat autonoma: ora il bot osserva, e quando ha visto abbastanza ti chiede il permesso, una cosa alla volta. Quanto parlare lo impara dalla tua chat. [vai: personalita]
  en: The autonomous chatting slider is gone: the bot now watches, and once it has seen enough it asks for permission, one thing at a time. It learns how much to talk from your chat.
  es: Adiós al cursor del chat autónomo: ahora el bot observa y, cuando ha visto bastante, te pide permiso, una cosa cada vez. Cuánto hablar lo aprende de tu chat.
  > Il bot ti chiede il permesso
  > Rispondere alle domande, salutare, dire la sua, ricordare i link, dire una battuta: per ognuna scegli «Fa da solo», «Osserva, poi chiede» o «Mai». Se ridono o gli rispondono si fa avanti di più, se gli dite «zitto» di meno. Quello che faceva prima continua a farlo.
  en> The bot asks for permission
  en> Answering questions, greeting, joining in, mentioning links, telling a joke: for each, pick “Does it on its own”, “Watches, then asks” or “Never”. If chat laughs or replies it steps in more, if you tell it to “shut up” it does so less. What it did before, it still does.
  es> El bot te pide permiso
  es> Responder preguntas, saludar, participar, recordar enlaces, contar un chiste: para cada cosa eliges «Lo hace solo», «Observa y luego pregunta» o «Nunca». Si se ríen o le responden interviene más, si le decís «cállate» menos. Lo que hacía antes lo sigue haciendo.
- Quando nessuno lo chiama, il bot risponde solo se ne vale la pena, non più a caso. In «Personalità» vedi perché ha risposto o taciuto.
  en: When nobody calls it, the bot replies only if it is worth it, no longer at random. In “Personality” you can see why it replied or stayed quiet.
  es: Cuando nadie lo llama, el bot responde solo si vale la pena, ya no al azar. En «Personalidad» ves por qué respondió o calló.
- Il bot non riparte più da zero dopo un riavvio: si ricorda quando ha parlato, cosa ha detto da solo e perché ha taciuto. In «Personalità» puoi svuotare gli elenchi.
  en: The bot no longer starts from scratch after a restart: it remembers when it spoke, what it said on its own and why it stayed quiet. You can clear the lists in “Personality”.
  es: El bot ya no empieza de cero tras un reinicio: recuerda cuándo habló, qué dijo por su cuenta y por qué calló. En «Personalidad» puedes vaciar las listas.
- Se in chat qualcuno dice una cosa seria, come un lutto o un problema di salute, il bot sospende battute, promemoria e giochi automatici. In «Personalità» scegli per quanti minuti.
  en: When someone in chat says something serious, such as a loss or a health problem, the bot pauses jokes, reminders and automatic games. Pick for how many minutes in “Personality”.
  es: Si alguien dice algo serio en el chat, como un duelo o un problema de salud, el bot pausa bromas, recordatorios y juegos automáticos. En «Personalidad» eliges cuántos minutos.
- Il carattere disegnato si legge male? Il tasto «Aa» in alto lo cambia con uno più semplice, in tutto il sito, e un altro tocco lo riporta.
  en: Is the hand-drawn font hard to read? The “Aa” button at the top swaps it for a simpler one across the site, and another tap brings it back.
  es: ¿Cuesta leer la letra dibujada? El botón «Aa» de arriba la cambia por una más sencilla en todo el sitio, y otro toque la devuelve.
- Insegna al bot «che microfono usi?» e risponde anche a «mic?» o «cosa usi per la voce?»: capisce di cosa si parla. E non scambia più le cuffie per la webcam.
  en: Teach the bot “what mic do you use?” and it also answers “mic?” or “what do you use for your voice?”: it gets what you mean. And it no longer mixes up headphones and webcam.
  es: Enséñale al bot «¿qué micro usas?» y responde también a «¿mic?» o «¿qué usas para la voz?»: entiende de qué se habla. Y ya no confunde los auriculares con la webcam.
- Nella Conoscenza, le alternative separate da «/» valgono ognuna da sola, come promesso dal campo. E «solo in diretta» vale sempre, anche con l'IA accesa.
  en: In Knowledge, alternatives separated by “/” each count on their own, as the field promised. And “only while you are live” always applies, even with AI on.
  es: En Conocimiento, las alternativas separadas por «/» valen cada una por sí sola, como prometía el campo. Y «solo cuando estás en directo» vale siempre, también con la IA activa.
- Pagine più leggere: anche i fogli di stile arrivano compatti, come gli script.
  en: Lighter pages: stylesheets now arrive compact too, like the scripts.
  es: Páginas más ligeras: las hojas de estilo también llegan compactas, como los scripts.
- Le frasi pronte del bot escono a turno: prima di ripeterne una, le dice tutte.
  en: The bot’s ready-made lines now take turns: it says them all before repeating one.
  es: Las frases preparadas del bot salen por turno: las dice todas antes de repetir una.
- Lo scudo ora riconosce i bot da quando sono nati: ferma ondate irregolari, follow a goccia e insulti in serie, anche con nomi e frasi sempre diversi. E un tormentone della chat non sembra più un attacco.
  en: The shield now spots bots by when they were created: it stops irregular waves, slow drips and mass insults, even with ever-changing names and lines. And a chat catchphrase no longer looks like an attack.
  es: El escudo reconoce ahora los bots por cuándo nacieron: para oleadas irregulares, follows a cuentagotas e insultos en serie, aunque cambien nombres y frases. Y una frase de moda ya no parece un ataque.
- A scudo spento il bot tiene d'occhio lo stesso gli arrivi, senza toccare nessuno: se c'è un attacco ti avvisa, e lo accendi in quel momento. Se non lo vuoi, si spegne.
  en: With the shield off the bot still keeps an eye on arrivals, touching nobody: if there is an attack it tells you, and you turn it on right then. You can switch this off too.
  es: Con el escudo apagado el bot sigue mirando quién llega, sin tocar a nadie: si hay un ataque te avisa y lo enciendes en ese momento. Si no lo quieres, se apaga.
- Tutte le scelte dello scudo sono nel pannello, comprese le frasi che dice in chat. Finito un attacco, la chat torna come l'avevi impostata tu.
  en: Every shield choice is in the panel, including the lines it says in chat. When an attack is over, chat goes back to the way you had set it.
  es: Todas las opciones del escudo están en el panel, también las frases que dice en el chat. Cuando pasa un ataque, el chat vuelve a como lo tenías tú.

## 2026-12-17

- Sulla pagina principale di pew.socialbot.live, telegram.socialbot.live e degli altri servizi, accedendo con Twitch, vedi quali degli streamer che segui li hanno. Uno streamer può togliersi in Il tuo account.
  en: On the main page of pew.socialbot.live, telegram.socialbot.live and the other services, sign in with Twitch to see which streamers you follow have them. A streamer can opt out in Your account.
  es: En la página principal de pew.socialbot.live, telegram.socialbot.live y los demás servicios, entra con Twitch y ves cuáles de los streamers que sigues los tienen. Un streamer puede salir en Tu cuenta.
- Nuova bolla di sicurezza facoltativa: una chiave solo tua, nata dalla tua passkey, chiude le chiavi delle dirette anche a chi entrasse nel server. La trovi in Il tuo account, e il bot non si ferma mai.
  en: New optional security bubble: a key of your own, from your passkey, locks your stream keys even from someone who got into the server. Find it in Your account; the bot never stops.
  es: Nueva burbuja de seguridad opcional: una clave solo tuya, nacida de tu passkey, cierra las claves de los directos incluso a quien entrara en el servidor. Está en Tu cuenta y el bot nunca se detiene.
- La pagina Privacy spiega come i dati sono protetti anche dai computer quantistici.
  en: The Privacy page now explains how your data is protected from quantum computers too.
  es: La página de Privacidad explica cómo tus datos están protegidos también frente a los ordenadores cuánticos.

## 2026-12-16

- Il bot non ripete più la stessa frase di fila in chat, nemmeno una cortissima come «ti leggo!».
  en: The bot no longer repeats the same line in chat, not even a very short one like «I'm reading you!».
  es: El bot ya no repite la misma frase en el chat, ni siquiera una cortísima como «¡te leo!».

## 2026-12-13

- Nella scrittura a mano la z e l'1 non si scambiano più: la z ha la forma della Z, e l'1 ha perso il piede che lo faceva leggere «ł».
  en: In the handwritten font the z and the 1 no longer get mixed up: the z has the shape of the Z, and the 1 lost the foot that made it read like «ł».
  es: En la letra a mano la z y el 1 ya no se confunden: la z tiene la forma de la Z, y el 1 perdió el pie que lo hacía leer «ł».

## 2026-12-12

- [importante] Se chiudi e riapri la diretta perché qualcosa non va, il rapporto ora arriva a attività finita: uno solo, con le riprese e le pause, quando tutti i canali restano spenti per i minuti che scegli tu. [vai: dirette]
  en: If you end and restart the stream because something is wrong, the report now arrives when your activity is over: just one, with the restarts and the breaks, once all your channels stay offline for the minutes you choose.
  es: Si cierras y vuelves a empezar el directo porque algo falla, el informe ahora llega al terminar la actividad: uno solo, con los reinicios y las pausas, cuando todos tus canales se quedan apagados los minutos que elijas.
  > Una ripartenza non è una diretta nuova
  > Nella scheda Dirette scegli «A attività finita» (di base, 10 minuti di attesa) o «A ogni avvio». Chi ti segue riceve un solo «è live», le presenze contano la diretta una volta e le prove sotto i 2 minuti non fanno rapporto. Se il bot si riavvia, la diretta non si perde.
  en> A restart is not a new stream
  en> In the Streams tab choose «When your activity is over» (the default, waiting 10 minutes) or «Every time you go live». Your followers get a single live announcement, attendance counts the stream once and tests under 2 minutes leave no report. If the bot restarts, the stream is not lost.
  es> Un reinicio no es un directo nuevo
  es> En Directos eliges «Al terminar la actividad» (por defecto, 10 minutos) o «En cada inicio». Quien te sigue recibe un solo aviso, la asistencia cuenta el directo una vez y las pruebas de menos de 2 minutos no dejan informe. Si el bot se reinicia, el directo no se pierde.
- [importante] Nel negozio si vende un oggetto per l'arena: spada, scudo o stivali. Chi lo compra entra nella prossima arena già armato. [vai: negozio]
  en: The shop can sell an arena item: sword, shield or boots. Whoever buys it joins the next arena already armed.
  es: En la tienda se vende un objeto para la arena: espada, escudo o botas. Quien lo compra entra en la próxima arena ya armado.
  > Le monete hanno un motivo in più
  > L'oggetto va nella borsa e si usa entrando, uno a partita; se la partita non si gioca torna indietro. Scegli tu quali oggetti vendere, a che prezzo e quanti, e nelle regole dell'arena lo spegni quando vuoi.
  en> Coins have one more purpose
  en> The item goes into the bag and is used when joining, one per match; if the match isn't played it comes back. You choose which items to sell, at what price and how many, and you can switch it off in the arena rules.
  es> Las monedas tienen un motivo más
  es> El objeto va a la bolsa y se usa al entrar, uno por partida; si la partida no se juega vuelve. Tú eliges qué objetos vender, a qué precio y cuántos, y lo apagas en las reglas de la arena cuando quieras.
- [importante] La pagina di Pew è rifatta: chi guarda sceglie, tocca la diretta e lancia da una barra sotto il video, e quelli che ha comprato li ritrova in una scheda sua. [vai: colpi]
  en: The Pew page has been redone: viewers pick, tap the stream and launch from a bar under the video, and what they bought waits for them in a tab of its own.
  es: La página de Pew está rehecha: quien mira elige, toca el directo y lanza desde una barra bajo el vídeo, y lo que compró lo encuentra en una pestaña propia.
  > Comprare e lanciare sono due cose
  > Si compra quando si vuole, anche più di uno, e si lancia dopo con un tocco: l'attesa e il tetto al minuto valgono solo per il lancio. Sulla pagina i colpi si chiamano con la parola che scegli tu, con gli articoli giusti.
  en> Buying and launching are two things
  en> Viewers buy whenever they like, even several, and launch later with one tap: the wait and the per-minute cap only apply to launching. On the page they're called by the word you choose, with the right articles.
  es> Comprar y lanzar son dos cosas
  es> Se compra cuando se quiere, también varios, y se lanza después con un toque: la espera y el tope por minuto solo valen para lanzar. En la página se llaman con la palabra que eliges tú, con los artículos correctos.

## 2026-12-11

- In chat ci sono !coda, che dice le prossime canzoni e chi le ha chieste, e !annulla, che toglie la tua ultima richiesta e ti rende le monete.
  en: Chat now has !coda, which lists the next songs and who asked for them, and !annulla, which removes your last request and refunds your coins.
  es: En el chat están !coda, que dice las próximas canciones y quién las pidió, y !annulla, que quita tu última petición y te devuelve las monedas.
- Nella carta Sicurezza ogni accesso aperto ha il suo tasto Chiudi: non serve più chiudere tutti gli altri insieme.
  en: In the Security card every open sign-in has its own Close button: you no longer have to close all the others at once.
  es: En la tarjeta Seguridad cada acceso abierto tiene su botón Cerrar: ya no hace falta cerrar todos los demás a la vez.
- Se il bot si riavvia mentre qualcuno compra nel negozio, le monete tornano e ora lo dice anche in chat, come per blackjack e arena.
  en: If the bot restarts while someone is buying in the shop, the coins come back and it now says so in chat, as for blackjack and the arena.
  es: Si el bot se reinicia mientras alguien compra en la tienda, las monedas vuelven y ahora también lo dice en el chat, como en blackjack y la arena.
- La home dice per quali piattaforme è aperta davvero, invece di promettere sempre Twitch e Kick.
  en: The home page says which platforms are actually open, instead of always promising Twitch and Kick.
  es: La portada dice para qué plataformas está abierta de verdad, en lugar de prometer siempre Twitch y Kick.
- Tutto il sito scrive con la calligrafia di casa, anche il testo; le lettere storte sono state rimesse in riga e titoli e sottotitoli sono più spessi.
  en: The whole site now writes in the house handwriting, body text included; uneven letters are back in line, and titles and subtitles are bolder.
  es: Todo el sitio escribe con la caligrafía de la casa, también el texto; las letras torcidas vuelven a su línea y títulos y subtítulos son más gruesos.

## 2026-12-10

- [importante] Chi guarda le dirette ha la sua pagina I miei dati: entra con Twitch o Kick, vede cosa sa SocialBot di lui in tutti i canali, lo scarica e lo cancella. [vai: /miei-dati]
  en: Viewers have their own My data page: sign in with Twitch or Kick, see what SocialBot knows about you across all channels, download it and delete it.
  es: Quien mira los directos tiene su página Mis datos: entra con Twitch o Kick, ve lo que SocialBot sabe de él en todos los canales, lo descarga y lo borra.
  > I dati degli spettatori sono loro
  > Su /miei-dati uno spettatore entra con lo stesso account della chat, senza darci permessi, e vede monete, messaggi, presenze e quello che il bot ricorda di lui. Un file da scaricare, e un tasto per cancellare tutto: gli ordini e i colpi pagati restano a te, senza il suo nome.
  en> Viewers’ data belongs to them
  en> On /miei-dati a viewer signs in with the same account they chat with, giving no permissions, and sees coins, messages, attendance and what the bot remembers about them. A file to download, and a button to delete it all: orders and paid shots stay with you, without their name.
  es> Los datos de los espectadores son suyos
  es> En /miei-dati un espectador entra con la misma cuenta del chat, sin darnos permisos, y ve monedas, mensajes, asistencia y lo que el bot recuerda de él. Un archivo para descargar y un botón para borrarlo todo: los pedidos y los disparos pagados se quedan contigo, sin su nombre.
- Nella scheda Stato c’è la prova generale: un alert finto nel tuo overlay e una riga del bot in chat, per sapere prima della diretta che arriva tutto.
  en: The Status tab has a dress rehearsal: a fake alert in your overlay and a line from the bot in chat, so you know before going live that everything arrives.
  es: En la pestaña Estado está el ensayo general: una alerta falsa en tu overlay y una línea del bot en el chat, para saber antes del directo que llega todo.
- In Personalità → Il bot agisce trovi cosa ha fatto il bot per conto degli spettatori: chi l’ha chiesto, con quali parole, il comando e com’è andata.
  en: In Personality → The bot takes action you see what the bot did for viewers: who asked, in what words, the command and how it went.
  es: En Personalidad → El bot actúa ves lo que hizo el bot por los espectadores: quién lo pidió, con qué palabras, el comando y cómo fue.
- Se cancelli il tuo account, togliamo anche il permesso che avevi dato a SocialBot su Twitch, Kick e YouTube, e la conferma ti dice dove è andato a buon fine.
  en: If you delete your account, we also remove the permission you gave SocialBot on Twitch, Kick and YouTube, and the confirmation tells you where it worked.
  es: Si borras tu cuenta, también quitamos el permiso que diste a SocialBot en Twitch, Kick y YouTube, y la confirmación te dice dónde funcionó.
- La mail per confermare l’iscrizione ha anche un link: conferma da qualunque dispositivo, non solo dal browser in cui ti sei iscritto.
  en: The sign-up confirmation email also has a link: confirm from any device, not just the browser you signed up in.
  es: El correo para confirmar el registro también tiene un enlace: confirma desde cualquier dispositivo, no solo desde el navegador donde te registraste.
- [importante] In Account c’è «Torna a com’era»: ogni salvataggio del pannello si annulla con un tasto, e puoi importare le impostazioni dal file dei tuoi dati. [vai: account]
  en: In Account there’s «Go back to how it was»: every panel save can be undone with one button, and you can import settings from your data file.
  es: En Cuenta está «Volver a como estaba»: cada guardado del panel se deshace con un botón, y puedes importar los ajustes desde el archivo de tus datos.
  > Un passo indietro, quando vuoi
  > Hai cambiato qualcosa e non ti piace più? In Account → Torna a com’era trovi ogni salvataggio: un tasto e quello che aveva cambiato torna come prima, il resto non si muove. Le chiavi segrete restano quelle di adesso, e anche il ritorno si annulla.
  en> A step back, whenever you want
  en> Changed something and no longer like it? In Account → Go back to how it was you find every save: one button and what it changed goes back, nothing else moves. Secret keys stay as they are now, and the going back can be undone too.
  es> Un paso atrás, cuando quieras
  es> ¿Cambiaste algo y ya no te gusta? En Cuenta → Volver a como estaba encuentras cada guardado: un botón y lo que cambió vuelve a como estaba, lo demás no se mueve. Las claves secretas siguen como ahora, y la vuelta también se deshace.
- C’è una pagina Contatti, raggiungibile da ogni piè di pagina: scrivi una domanda, un problema o una richiesta sui tuoi dati, e ti rispondiamo a mano sul contatto che lasci.
  en: There’s a Contact page, linked from every footer: write a question, a problem or a request about your data, and we reply by hand on the contact you leave.
  es: Hay una página de Contacto, enlazada en cada pie de página: escribe una pregunta, un problema o una solicitud sobre tus datos, y te respondemos a mano en el contacto que dejes.
- Se il tuo conto viene sospeso lo sai subito, con il motivo e il tasto per scriverci. Prima trovavi solo «accesso disabilitato».
  en: If your account is suspended you know right away, with the reason and a button to write to us. Before, you only saw “access disabled”.
  es: Si tu cuenta se suspende lo sabes enseguida, con el motivo y el botón para escribirnos. Antes solo veías «acceso desactivado».
- Il richiamo a chi scrive una parola vietata è entrato nelle Frasi del bot: parla la lingua e il tono della chat, e lo riscrivi o lo spegni come le altre frasi.
  en: The call-out for whoever writes a banned word is now in Bot phrases: it speaks your chat’s language and tone, and you rewrite it or switch it off like the other phrases.
  es: El aviso a quien escribe una palabra prohibida está ahora en Frases del bot: habla el idioma y el tono del chat, y lo reescribes o lo apagas como las demás frases.
- Il benvenuto non dice più «è tutto pronto» se il bot non ha ancora il permesso di scrivere in chat: il primo passo è il tasto per darglielo.
  en: The welcome no longer says “everything is ready” when the bot can’t write in chat yet: the first step is the button to allow it.
  es: La bienvenida ya no dice «todo está listo» si el bot aún no puede escribir en el chat: el primer paso es el botón para permitirlo.
- I titoli, i bottoni e le etichette del sito sono scritti con la calligrafia di chi fa SocialBot, lettera per lettera a mano. I testi lunghi restano nel carattere di prima, per leggerli bene.
  en: Titles, buttons and labels across the site are now in the handwriting of the person who makes SocialBot, drawn letter by letter. Long text keeps the old typeface so it stays easy to read.
  es: Los títulos, botones y etiquetas del sitio están escritos con la letra de quien hace SocialBot, letra a letra a mano. Los textos largos siguen con la tipografía de antes, para leerlos bien.
- [importante] Il bot in chat fa quello che gli chiedono: scrive al posto di chi chiede i comandi che accendi tu, con i permessi di quella persona, e poi conferma. È spento finché non lo accendi. [vai: personalita]
  en: The chat bot does what it's asked: it types the commands you switch on for whoever asks, with that person's permissions, then confirms. It stays off until you switch it on.
  es: El bot del chat hace lo que le piden: escribe por quien lo pide los comandos que enciendas, con los permisos de esa persona, y luego confirma. Está apagado hasta que lo enciendas.
  > Il bot che fa, non che spiega
  > Apri Personalità → Il bot agisce, accendilo e scegli i comandi e chi può chiederli. «Metti in coda Bohemian Rhapsody» diventa la canzone in coda: il bot dice cosa fa, poi conferma. Lì scegli anche quanto sono lunghe le risposte e in che lingua.
  en> A bot that does, not explains
  en> Open Personality → The bot takes action, switch it on and pick the commands and who can ask for them. “Queue Bohemian Rhapsody” becomes the song in the queue: the bot says what it's doing, then confirms. There you also choose how long replies are and in which language.
  es> Un bot que hace, no que explica
  es> Abre Personalidad → El bot actúa, enciéndelo y elige los comandos y quién puede pedirlos. «Pon en cola Bohemian Rhapsody» se convierte en la canción en la cola: el bot dice lo que hace y luego confirma. Ahí eliges también qué tan largas son las respuestas y en qué idioma.
- Un extra si toglie dalla scheda Abbonamento con «Togli», senza passare dal portale; la parte di mese che non usi te la scala la prossima fattura. [vai: sottoscrizione]
  en: You can remove an extra from the Subscription tab with “Remove”, without going through the portal; the unused part of the month comes off your next invoice.
  es: Un extra se quita desde la pestaña Suscripción con «Quitar», sin pasar por el portal; la parte del mes que no usas se descuenta de la próxima factura.
- Entro 14 giorni dalla sottoscrizione puoi recedere dal pannello con un tasto: l'abbonamento si chiude e ti torna quello che hai pagato. [vai: sottoscrizione]
  en: Within 14 days of subscribing you can withdraw from the panel with one button: the subscription closes and you get back what you paid.
  es: En los 14 días siguientes a la suscripción puedes desistir desde el panel con un botón: la suscripción se cierra y te vuelve lo que pagaste.
- Ti avvisiamo su Telegram e per mail quando un rinnovo non riesce, quando la prova sta per finire e quando è finita.
  en: We let you know on Telegram and by email when a renewal fails, when your trial is about to end and when it has ended.
  es: Te avisamos por Telegram y por correo cuando una renovación falla, cuando la prueba está por terminar y cuando ha terminado.
- Con le richieste musicali a Bit, se la canzone non entra in coda i Bit non si perdono: valgono per la prossima richiesta, per un giorno. [vai: musica]
  en: With song requests paid in Bits, if the song doesn't make it into the queue the Bits aren't lost: they count for the next request, for a day.
  es: Con las peticiones de música pagadas en Bits, si la canción no entra en la cola los Bits no se pierden: valen para la próxima petición, durante un día.
- Un piano pagato con addebito in conto si accende quando il pagamento arriva davvero, non prima.
  en: A plan paid by bank debit switches on when the payment actually arrives, not before.
  es: Un plan pagado con adeudo bancario se activa cuando el pago llega de verdad, no antes.
- Chi si è iscritto con la mail e sceglie un abbonamento lo paga con lo stesso conto, senza rifare l'accesso da Twitch.
  en: If you signed up with email and choose a subscription, you pay for it with the same account, without logging in again through Twitch.
  es: Si te registraste con el correo y eliges una suscripción, la pagas con la misma cuenta, sin volver a entrar con Twitch.
- Con i pagamenti non ancora aperti, il listino mostra «Presto» invece di un «Attiva» che non portava da nessuna parte.
  en: While payments aren't open yet, the price list shows “Soon” instead of an “Activate” that led nowhere.
  es: Mientras los pagos aún no están abiertos, la lista de precios muestra «Pronto» en lugar de un «Activar» que no llevaba a ninguna parte.
- Se il bot riparte mentre sei in diretta, l'avviso «è in diretta» parte lo stesso, e una volta sola.
  en: If the bot restarts while you're live, the "is live" announcement still goes out, and only once.
  es: Si el bot se reinicia mientras estás en directo, el aviso «está en directo» sale igualmente, y una sola vez.
- Se il permesso Twitch scade ti avvisiamo anche per mail, e un riquadro rosso in cima al pannello ti porta a ricollegarlo. [vai: stato]
  en: If the Twitch permission expires we also tell you by email, and a red box at the top of the panel takes you to reconnect it.
  es: Si el permiso de Twitch caduca te avisamos también por correo, y un recuadro rojo arriba del panel te lleva a reconectarlo.
- Gli avvisi su Telegram che non partono al primo colpo si ritentano da soli, come su Discord. Nella scheda Dirette vedi dove ogni avviso è arrivato e dove no, con il motivo. [vai: dirette]
  en: Telegram announcements that fail on the first try now retry by themselves, like on Discord. In the Streams tab you see where each announcement arrived and where it didn't, with the reason.
  es: Los avisos de Telegram que no salen a la primera se reintentan solos, como en Discord. En la pestaña Directos ves dónde llegó cada aviso y dónde no, con el motivo.
- Ti avvisiamo quando l'antispam non riesce a cancellare lo spam e quando Spotify si scollega durante una richiesta.
  en: We let you know when the antispam can't delete spam and when Spotify disconnects during a request.
  es: Te avisamos cuando el antispam no consigue borrar el spam y cuando Spotify se desconecta durante una petición.
- Walk-on da approvare, consegne del negozio e richieste dei moderatori ti arrivano come avviso, e le loro schede hanno il puntino nel menù.
  en: Walk-ons to approve, shop deliveries and moderator requests reach you as a notice, and their tabs get a dot in the menu.
  es: Los walk-on por aprobar, las entregas de la tienda y las solicitudes de moderadores te llegan como aviso, y sus pestañas tienen el punto en el menú.
- Chi chiede di entrare in SocialBot riceve una mail quando la richiesta viene guardata.
  en: Whoever asks to join SocialBot gets an email when the request is reviewed.
  es: Quien pide entrar en SocialBot recibe un correo cuando se revisa la solicitud.
- Se l'accesso con Kick, YouTube o Discord non va a buon fine, ora il motivo si vede invece di sparire.
  en: If logging in with Kick, YouTube or Discord fails, the reason now shows up instead of disappearing.
  es: Si el acceso con Kick, YouTube o Discord falla, ahora el motivo se ve en lugar de desaparecer.

## 2026-12-09

- Nella demo, «Guarda cosa succede» mostra davvero quello che hai incollato, anche un comando solo; l'esempio si carica col tasto «Carica un esempio». Niente viene salvato. [vai: moduli]
  en: In the demo, «See what happens» now really shows what you pasted, even a single command; the example loads with «Load an example». Nothing is saved.
  es: En la demo, «Mira qué pasa» muestra de verdad lo que pegaste, aunque sea un solo comando; el ejemplo se carga con «Carga un ejemplo». No se guarda nada.
- In Comandi, «Importa da un altro bot» in cima porta dritto al riquadro dell'import; la ricerca di «importa», «migrazione» o «Nightbot» lo trova prima degli importi delle donazioni. [vai: moduli]
  en: In Commands, «Import from another bot» at the top takes you straight to the import box; searching «import», «migration» or «Nightbot» finds it before donation amounts.
  es: En Comandos, «Importa desde otro bot» arriba lleva directo al recuadro de importación; buscar «importar», «migración» o «Nightbot» lo encuentra antes que los importes de donaciones.
- Sul telefono la barra in basso porta dritta a Stato, Comandi, Regia e Overlay. Se l'hai già scelta tu in «Sistema il menù», resta la tua.
  en: On the phone the bottom bar goes straight to Status, Commands, Control room and Overlay. If you already chose your own in «Arrange the menu», yours stays.
  es: En el teléfono la barra inferior lleva directo a Estado, Comandos, Realización y Overlay. Si ya elegiste la tuya en «Ordena el menú», se queda la tuya.
- Overlay Studio sul telefono in verticale: oltre a «Gira il telefono» ora vedi la scena com'è. Per spostare gli elementi resta il telefono di lato. [vai: alert]
  en: Overlay Studio on an upright phone: besides «Turn your phone» you now see the scene as it is. Moving elements still needs the phone sideways.
  es: Overlay Studio con el teléfono en vertical: además de «Gira el teléfono» ahora ves la escena tal como está. Para mover elementos sigue haciendo falta ponerlo de lado.
- La demo resta nella lingua della pagina da cui la apri, anche cambiandola dentro, e il suo tasto porta alla registrazione.
  en: The demo stays in the language of the page you open it from, even when you switch inside it, and its button takes you to sign-up.
  es: La demo se queda en el idioma de la página desde la que la abres, aunque lo cambies dentro, y su botón lleva al registro.
- Il bot in chat resta sul pezzo: a una domanda legge solo quello che sai e che c'entra, segue il discorso di adesso e non quello di mezz'ora fa, e se rispondi a una sua riga sa di quale parli.
  en: The chat bot stays on topic: for a question it reads only what you know that is relevant, follows the current conversation, not one from half an hour ago, and knows which line you reply to.
  es: El bot del chat va al grano: ante una pregunta lee solo lo que sabes y viene al caso, sigue la conversación de ahora y no la de hace media hora, y sabe a qué línea suya respondes.

## 2026-11-23

- Gli aggiornamenti del bot ora arrivano da soli, entro un quarto d'ora, e mai durante una diretta: il server aspetta che finisca.
  en: Bot updates now arrive by themselves, within a quarter of an hour, and never during a stream: the server waits for it to end.
  es: Las actualizaciones del bot ahora llegan solas, en menos de un cuarto de hora, y nunca durante un directo: el servidor espera a que termine.
- Diretta dal browser: all'avvio non compare più una «riserva del dispositivo» che non c'era. A molte partenze il conto delle riserve segnava 1 e il primo istante di audio era di riserva, anche con la connessione perfetta.
  en: Browser streaming: a «device fallback» that never happened no longer shows up at the start. Many starts counted 1 fallback and played the first instant of audio from the fallback, even on a perfect connection.
  es: Directo desde el navegador: al empezar ya no aparece una «reserva del dispositivo» que no existía. Muchos inicios contaban 1 reserva y el primer instante de audio era de reserva, aun con conexión perfecta.

## 2026-11-13

- In Personalizzazione i colori si cambiano di nuovo: con una veste addosso i clic del pannello venivano annullati. Ora riquadri, caselle e link rispondono. [vai: personalizza]
  en: In Personalization you can change colours again: with a look applied, clicks in the panel were cancelled. Swatches, checkboxes and links now respond.
  es: En Personalización los colores se cambian de nuevo: con un aspecto puesto, los clics del panel se anulaban. Ahora muestras, casillas y enlaces responden.
- Le vesti pronte ora si leggono almeno quanto il pannello di serie: testo e testo tenue più marcati, fondi scuri più scuri. [vai: personalizza]
  en: Ready-made looks now read at least as well as the standard panel: stronger text and muted text, darker dark backgrounds.
  es: Los aspectos ya hechos ahora se leen al menos como el panel de serie: texto y texto tenue más marcados, fondos oscuros más oscuros.

## 2026-11-12

- Dall'app installata, chi non ha una passkey ora entra in un altro modo senza uscire dall'app, e sceglie lì la sua seconda prova. Prima il link portava su un altro sito. [vai: account]
  en: From the installed app, people without a passkey can now sign in another way without leaving the app, and choose their second check there. The link used to lead to another site.
  es: Desde la app instalada, quien no tiene una passkey ahora entra de otra forma sin salir de la app, y elige allí su segunda prueba. Antes el enlace llevaba a otro sitio.
- «Sistema il menù» ora è un tasto a sé in fondo alla barra del menù, staccato dall'elenco delle pagine. Sul computer resta sempre a portata, anche col menù lungo. [vai: account]
  en: «Arrange the menu» is now a button of its own at the bottom of the menu bar, apart from the list of pages. On a computer it stays within reach, even with a long menu.
  es: «Ordena el menú» ahora es un botón aparte al final de la barra del menú, separado de la lista de páginas. En el ordenador queda siempre a mano, incluso con el menú largo.
- [importante] L'aspetto di SocialBot ora lo scegli tu: quindici vesti pronte, colori, caratteri, grandezza, angoli e ombre, per il tema chiaro e per lo scuro. È solo tuo e ti segue su ogni dispositivo. [vai: personalizza]
  en: You now choose how SocialBot looks: fifteen ready-made looks, colours, typefaces, size, corners and shadows, for the light theme and the dark one. It is yours alone and follows you on every device.
  es: El aspecto de SocialBot ahora lo eliges tú: quince aspectos ya hechos, colores, tipografías, tamaño, esquinas y sombras, para el tema claro y el oscuro. Es solo tuyo y te sigue en todos tus dispositivos.
  > Un aspetto su misura
  > Apri Account → Personalizzazione, o la tavolozza in fondo al menù. Scegli una veste o i tuoi colori: se una scritta non si leggerebbe, il colore si ritocca da solo.
  en> A look of your own
  en> Open Account → Personalization, or the palette at the bottom of the menu. Pick a look or your own colours: if some text would not be readable, the colour adjusts itself.
  es> Un aspecto a medida
  es> Abre Cuenta → Personalización, o la paleta al final del menú. Elige un aspecto o tus colores: si un texto no se leería, el color se retoca solo.
- Tema, lingua, colori e menù ora stanno insieme in una pagina sola, Account → Personalizzazione. Il menù può stare anche a destra, e il tema può tornare a seguire il dispositivo. [vai: personalizza]
  en: Theme, language, colours and menu now live together on one page, Account → Personalization. The menu can also sit on the right, and the theme can go back to following the device.
  es: Tema, idioma, colores y menú ahora están juntos en una sola página, Cuenta → Personalización. El menú también puede estar a la derecha, y el tema puede volver a seguir al dispositivo.

## 2026-11-11

- [importante] Il menù del pannello ora è tuo: metti in cima le pagine che usi, nascondi le altre, cambia l'ordine e scegli la barra in basso del telefono. Ti segue su ogni dispositivo. [vai: account]
  en: The panel menu is now yours: put the pages you use at the top, hide the others, change the order and choose the phone's bottom bar. It follows you on every device.
  es: El menú del panel ahora es tuyo: pon arriba las páginas que usas, oculta las demás, cambia el orden y elige la barra inferior del móvil. Te sigue en todos tus dispositivos.
  > Un menù su misura
  > Premi la stella accanto al titolo di una pagina per averla in cima. Il resto è in «Sistema il menù», in fondo al menù: righe più fitte, gruppi aperti, pagina d'apertura.
  en> A menu of your own
  en> Press the star next to a page's title to keep it at the top. The rest is under «Arrange the menu», at the bottom of the menu: tighter rows, open groups, opening page.
  es> Un menú a medida
  es> Pulsa la estrella junto al título de una página para tenerla arriba. Lo demás está en «Ordena el menú», al final del menú: filas más juntas, grupos abiertos, página de inicio.

## 2026-11-06

- La diretta dallo Studio non va più in «torno subito» a ogni intoppo della rete: tiene un margine (di serie 3 s, da 1 a 8) e chi guarda non vede gli intoppi più corti. La barra della salute conta le riserve e il perché. [vai: studio]
  en: Streaming from the Studio no longer drops to «be right back» at every network hiccup: it keeps a buffer (3 seconds by default, 1 to 8) that hides shorter hiccups. The health bar shows how many fallbacks and why.
  es: El directo desde el Estudio ya no pasa a «vuelvo enseguida» con cada tropiezo de la red: guarda un margen (3 segundos por defecto, de 1 a 8) que oculta los más cortos. La barra de salud dice cuántas reservas y por qué.

## 2026-11-05

- Il sito ha ora anche i file che gli assistenti IA, i motori di ricerca e chi compra pubblicità cercano in cima: llm.txt, ai.txt, ads.txt e humans.txt. [vai: stato]
  en: The site now also has the files AI assistants, search engines and ad buyers look for at the top: llm.txt, ai.txt, ads.txt and humans.txt.
  es: El sitio tiene ahora también los archivos que buscan arriba los asistentes de IA, los buscadores y quien compra publicidad: llm.txt, ai.txt, ads.txt y humans.txt.
- Gli assistenti IA ora sanno tutto quello che fa SocialBot, ma nessuno può usarlo per addestrarsi. Le tue pagine pubbliche le leggono solo se lo accendi tu. [vai: pagina]
  en: AI assistants now know everything SocialBot does, but nobody can use it to train. They read your public pages only if you turn it on.
  es: Los asistentes de IA ya saben todo lo que hace SocialBot, pero nadie puede usarlo para entrenarse. Leen tus páginas públicas solo si lo enciendes tú.
- [importante] Entrare è più sicuro: dopo Twitch, Kick, YouTube o Discord ti chiediamo una seconda prova che sei tu. Vale la passkey, un codice per mail o l'app dei codici, più dieci codici di riserva. [vai: account]
  en: Signing in is safer: after Twitch, Kick, YouTube or Discord we ask for a second check that it is you. A passkey, an email code or a code app all work, plus ten backup codes.
  es: Entrar es más seguro: después de Twitch, Kick, YouTube o Discord te pedimos una segunda prueba de que eres tú. Vale la passkey, un código por correo o la app de códigos, más diez códigos de reserva.
  > Una seconda prova, in un minuto
  > Se non ne hai ancora una, al prossimo ingresso la scegli tu, un passo alla volta. Se hai già la passkey sei a posto: non devi fare niente.
  en> A second check, in a minute
  en> If you do not have one yet, you choose it next time you sign in, one step at a time. If you already have a passkey you are all set: nothing to do.
  es> Una segunda prueba, en un minuto
  es> Si aún no tienes una, la eliges tú en el próximo acceso, paso a paso. Si ya tienes la passkey estás bien: no tienes que hacer nada.
- Se lo stesso accesso arriva da un altro tipo di browser lo chiudiamo subito, e chi lo aveva rientra con un avviso; cambiare rete non ti fa uscire. Nel pannello vedi dove sei dentro e il registro. [vai: account]
  en: If the same sign-in shows up from another kind of browser we close it at once and the owner signs in again with a notice; changing network never signs you out. The panel shows where you are in and the log.
  es: Si el mismo acceso llega desde otro tipo de navegador lo cerramos enseguida y quien lo tenía vuelve a entrar con un aviso; cambiar de red no te saca. En el panel ves dónde has entrado y el registro.
- La pagina per entrare ha tutti i modi in un posto solo, e si può entrare anche con un codice per mail, se nel pannello hai la mail e un'altra prova. [vai: account]
  en: The sign-in page has every way in one place, and you can also sign in with an email code, if in the panel you have your email and another check.
  es: La página para entrar tiene todas las formas en un solo sitio, y también se puede entrar con un código por correo, si en el panel tienes el correo y otra prueba.
- [importante] Ci si può registrare anche con la mail: la confermi con un codice, scegli se vuoi una password e rispondi a sette domande che presentano il canale al bot. Il pannello si apre quando il conto è approvato. [vai: account]
  en: You can now also sign up with your email: you confirm it with a code, choose whether you want a password and answer seven questions that introduce your channel to the bot. The panel opens once the account is approved.
  es: Ahora también te puedes registrar con el correo: lo confirmas con un código, eliges si quieres una contraseña y respondes siete preguntas que presentan tu canal al bot. El panel se abre cuando la cuenta está aprobada.
  > Registrati con la mail
  > Entri con la password, con un codice per mail o con la passkey, e la seconda prova è sempre di un altro tipo. Si approva come oggi: col pass di andryxify.it o con un abbonamento.
  en> Sign up with your email
  en> You sign in with the password, an email code or a passkey, and the second check is always of another kind. Approval works as today: with an andryxify.it pass or a subscription.
  es> Regístrate con el correo
  es> Entras con la contraseña, con un código por correo o con la passkey, y la segunda prueba siempre es de otro tipo. Se aprueba como hoy: con el pase de andryxify.it o con una suscripción.
- Se non riesci a entrare c'è una pagina che ti dice cosa fare. Se non basta, chiedi aiuto: ti scriviamo su Discord, Telegram, Instagram o per mail, e ti sblocchiamo dopo aver controllato che sei tu. [vai: account]
  en: If you cannot sign in, a page tells you what to do. If that is not enough, ask for help: we write to you on Discord, Telegram, Instagram or by email, and unlock you after checking it is you.
  es: Si no puedes entrar, una página te dice qué hacer. Si no basta, pide ayuda: te escribimos por Discord, Telegram, Instagram o correo, y te desbloqueamos después de comprobar que eres tú.

## 2026-11-04

- Il tasto che fa partire il conto alla rovescia dall'overlay funziona di nuovo. [vai: alert]
  en: The button that starts the countdown from the overlay works again.
  es: El botón que inicia la cuenta atrás desde el overlay vuelve a funcionar.
- Overlay e pagine in diretta si ricollegano da sole a ogni caduta della linea, coi loro tempi, invece di restare appese. [vai: alert]
  en: Overlays and live pages reconnect on their own every time the line drops, on their own timing, instead of hanging.
  es: Los overlays y las páginas en directo se reconectan solos cada vez que se cae la línea, a su ritmo, en vez de quedarse colgados.
- [importante] Subathon, una scheda sua: sub, bit, donazioni, Kicks, follow, raid e un premio a punti allungano l'orologio, con tetto, ora felice e traguardi. Un evento perso lo aggiungi a mano, e ogni mossa resta nel libro. [vai: subathon]
  en: Subathon, its own tab: subs, bits, donations, Kicks, follows, raids and a points reward stretch the clock, with a cap, happy hour and milestones. Add a missed event by hand; every move stays in the book.
  es: Subathon, una pestaña suya: subs, bits, donaciones, Kicks, follows, raids y una recompensa de puntos alargan el reloj, con tope, hora feliz y metas. Un evento perdido lo añades a mano; todo queda en el libro.
  > Una subathon che non si rompe
  > Lo stesso evento non allunga due volte e niente si cancella: «annulla» scrive una riga. Tu e i moderatori avete «!subathon +10m», «pausa», «annulla» e gli altri comandi.
  en> A subathon that doesn't break
  en> The same event never stretches it twice and nothing is deleted: «undo» writes a line. You and your moderators have «!subathon +10m», «pausa», «annulla» and the other commands.
  es> Un subathon que no se rompe
  es> El mismo evento no alarga dos veces y nada se borra: «deshacer» escribe una línea. Tú y tus moderadores tenéis «!subathon +10m», «pausa», «annulla» y los demás comandos.
- Nell'Overlay Studio ci sono due elementi della subathon: il conto con i pezzi che vuoi e le tue immagini, e il riquadro delle regole. Nascono spenti negli overlay che hai già. [vai: alert]
  en: Overlay Studio has two subathon elements: the clock with the parts you want and your own images, and the rules box. They start off in your existing overlays.
  es: En Overlay Studio hay dos elementos del subathon: el reloj con las piezas que quieras y tus imágenes, y el recuadro de las reglas. Nacen apagados en tus overlays.
- Alert propri per la subathon: allungamenti, traguardi, pausa e fine. E le regole diventano immagini per i pannelli di Twitch. [vai: subathon]
  en: The subathon has its own alerts for extensions, milestones, pause and end, and the rules become images for your Twitch panels.
  es: El subathon tiene sus alertas para alargues, metas, pausa y final, y las reglas se vuelven imágenes para tus paneles de Twitch.
- [importante] Il regalo delle presenze: dopo il numero di «!presente» che scegli tu, un colpo dei Pew a caso finisce nello zaino di chi si presenta. Si può spegnere. [vai: presenza]
  en: The check-in gift: after the number of «!presente» you choose, a random Pew hit lands in the backpack of whoever checks in. It can be turned off.
  es: El regalo de las presencias: tras el número de «!presente» que eliges, un golpe de Pew al azar acaba en la mochila de quien se presenta. Se puede apagar.
  > Chi c'è sempre, vince
  > Ogni quante presenze, se di fila o in tutto, una volta o ogni volta, fra quali colpi e cosa dice il bot lo decidi tu. Il colpo resta nello zaino finché non lo lancia.
  en> Whoever is always there wins
  en> How many check-ins, in a row or overall, once or every time, which hits and what the bot says: you decide. The hit stays in the backpack until they throw it.
  es> Quien siempre está, gana
  es> Cada cuántas presencias, seguidas o en total, una vez o cada vez, qué golpes y qué dice el bot: lo decides tú. El golpe se queda en la mochila hasta que lo lanza.
- [importante] Walk-on: chi è sub sceglie la sua entrata in scena dalla pagina walk-on del tuo canale, fra i tuoi effetti o con un'immagine, un video, un audio suoi. Parte la prima volta che scrive in chat. [vai: walkon]
  en: Walk-on: subscribers pick their entrance on your channel's walk-on page, among your effects or with an image, a video, a sound of their own. It plays the first time they write in chat.
  es: Walk-on: quien es sub elige su entrada en escena en la página walk-on de tu canal, entre tus efectos o con una imagen, un vídeo, un audio suyo. Sale la primera vez que escribe en el chat.
  > La sua entrata, approvata da te
  > Tu o i mod approvate quello che si vede: se lo cambia torna in attesa. Una volta per diretta, uno alla volta, e chi non è più sub non entra.
  en> Their entrance, approved by you
  en> You or your mods approve what you see: if they change it, it goes back to pending. Once per stream, one at a time, and whoever is no longer subscribed stays out.
  es> Su entrada, aprobada por ti
  es> Tú o los mods aprobáis lo que se ve: si lo cambia vuelve a estar en espera. Una vez por directo, uno a la vez, y quien ya no es sub no entra.
- Nell'Overlay Studio c'è la carta del walk-on: il media, il nome e la riga di chi entra, dove vuoi e vestita come vuoi. [vai: alert]
  en: Overlay Studio has the walk-on card: the media, name and line of whoever enters, where you want it and styled as you like.
  es: En Overlay Studio está la tarjeta del walk-on: el medio, el nombre y la línea de quien entra, donde quieras y vestida como quieras.
- Sulla pagina del walk-on si può lasciare una mail per sapere l'esito: la usiamo una volta e la cancelliamo, e né tu né i mod la vedete mai. [vai: walkon]
  en: On the walk-on page people can leave an email to hear the outcome: we use it once and delete it, and neither you nor your mods ever see it.
  es: En la página del walk-on se puede dejar un correo para saber el resultado: lo usamos una vez y lo borramos, y ni tú ni los mods lo veis nunca.
- Partite: chi scrive !gioco ora sa se è entrato, con una riga per chi entra insieme o una risposta a testa, e senza partita aperta il bot lo dice. Se un tuo comando ha lo stesso nome, il pannello te lo segnala. [vai: partite]
  en: Games: whoever types !gioco now knows if they got in, with one line for those joining together or a reply each, and with no game open the bot says so. If one of your commands has the same name, the panel tells you.
  es: Partidas: quien escribe !gioco ya sabe si ha entrado, con una línea para quien entra a la vez o una respuesta a cada uno, y sin partida el bot lo dice. Si un comando tuyo se llama igual, el panel te avisa.
- La subathon ha un orologio suo: «Fai partire» non tocca più il conto alla rovescia della live. In scena compare da sola in ogni overlay mentre corre, nel primo posto libero. [vai: subathon]
  en: The subathon has a clock of its own: «Start it» no longer touches the stream countdown. On screen it shows up by itself in every overlay while it runs, in the first free spot.
  es: El subathon tiene un reloj propio: «Ponlo en marcha» ya no toca la cuenta atrás del directo. En escena aparece solo en cada overlay mientras corre, en el primer sitio libre.

## 2026-10-29

- Con i Pew accesi, il bot scrive da solo in chat il link della tua pagina: ogni tanti minuti, solo in diretta e solo se la chat si è mossa. Ogni quanto, quanti messaggi, dove e cosa dice li scegli tu. [vai: colpi]
  en: With Pew on, the bot posts your page link in chat on its own: every so many minutes, only while live and only if the chat has moved. How often, how many messages, where and what it says are up to you.
  es: Con los Pew activados, el bot escribe solo en el chat el enlace de tu página: cada tantos minutos, solo en directo y solo si el chat se ha movido. Cada cuánto, cuántos mensajes, dónde y qué dice lo eliges tú.
- La pagina Pew ha il suo slogan: «Perché pewpew is the new ka-chow». Lo puoi cambiare o spegnere. [vai: colpi]
  en: The Pew page has its slogan: «Because pewpew è il nuovo ka-chow». You can change it or turn it off.
  es: La página Pew tiene su eslogan: «Porque pewpew is the new ka-chow». Puedes cambiarlo o apagarlo.
- [importante] Pew: compri il colpo, ce l'hai nello zaino, lo lanci quando vuoi. Chi è entrato nella pagina sceglie il colpo e lo compra; per lanciarlo subito c'è il tasto a parte «Compra e lancia subito». [vai: colpi]
  en: Pew: you buy the hit, you have it in your backpack, you launch it whenever you want. Whoever logged into the page picks the hit and buys it; to launch it right away there's the separate «Buy and launch now» button.
  es: Pew: compras el golpe, lo tienes en la mochila, lo lanzas cuando quieras. Quien entró en la página elige el golpe y lo compra; para lanzarlo enseguida está el botón aparte «Comprar y lanzar ya».
  > Compro, ce l'ho, lo lancio
  > Lo zaino non va più acceso: è la strada di serie. Se preferisci com'era (mira, paga, parte) scegli «Subito» nella scheda Pew. Quello che uno ha già nello zaino resta suo.
  en> Buy it, keep it, launch it
  en> The backpack no longer needs turning on: it's the default way. If you prefer the old way (aim, pay, fire) choose «Right away» in the Pew tab. What someone already has in the backpack stays theirs.
  es> Lo compro, lo tengo, lo lanzo
  es> La mochila ya no hay que activarla: es el camino de serie. Si prefieres como era (apuntar, pagar, sale) elige «Enseguida» en la pestaña Pew. Lo que alguien ya tiene en la mochila sigue siendo suyo.
- I premi a punti canale dei Pew finiscono nello zaino di chi li riscatta, senza codice da scrivere. «Colpo da 500» diventa un colpo da 500 punti, da usare per qualunque colpo che costa fino a 500. [vai: colpi]
  en: Pew channel-point rewards go into the redeemer's backpack, with no code to type. «Colpo da 500» becomes a 500-point hit, good for any hit that costs up to 500.
  es: Las recompensas de puntos de canal de los Pew van a la mochila de quien las canjea, sin código que escribir. «Colpo da 500» se convierte en un golpe de 500 puntos, válido para cualquier golpe que cueste hasta 500.
- [importante] L'overlay dei Pew: solo i colpi e la scritta «scrivi !pew», per averli solo nelle scene che vuoi. Lo crei dalla scheda Pew e lo metto io in OBS, in una copia della scena o nella scena stessa. [vai: colpi]
  en: The Pew overlay: only the hits and the line «type !pew», to have them only in the scenes you want. You create it from the Pew tab and I put it in OBS, in a copy of the scene or the scene itself.
  es: El overlay de los Pew: solo los golpes y el texto «escribe !pew», para tenerlos solo en las escenas que quieras. Lo creas desde la pestaña Pew y lo pongo yo en OBS, en una copia de la escena o en la misma.
  > I Pew solo dove vuoi
  > Negli altri overlay i Pew restano accesi o spenti come gli effetti. La scritta si sposta, si veste e si riscrive nell'Overlay Studio, e si vede solo coi Pew accesi e non in pausa.
  en> Pew only where you want
  en> In the other overlays Pew stays on or off like the effects. The line can be moved, styled and rewritten in Overlay Studio, and shows only with Pew on and not paused.
  es> Los Pew solo donde quieras
  es> En los demás overlays los Pew siguen activados o apagados como los efectos. El texto se mueve, se viste y se reescribe en Overlay Studio, y solo se ve con los Pew activados y sin pausa.
- Il listino dei Pew nel pannello è più ordinato: prezzi, modi misti a coppie («monete + Bit»), zaino e chat in gruppi che vanno a capo bene anche sul telefono. [vai: colpi]
  en: The Pew price list in the panel is tidier: prices, mixed ways in pairs («coins + Bits»), backpack and chat in groups that wrap well on the phone too.
  es: La lista de los Pew en el panel está más ordenada: precios, modos mixtos en parejas («monedas + Bits»), mochila y chat en grupos que se ajustan bien también en el móvil.
- In chat «!pew» da solo risponde col link della pagina Pew. Il testo e l'attesa li scegli tu. [vai: colpi]
  en: In chat, «!pew» on its own replies with the Pew page link. You choose the text and the wait.
  es: En el chat, «!pew» solo responde con el enlace de la página Pew. El texto y la espera los eliges tú.
- [importante] Gli avvisi di diretta leggono la diretta: la prima riga su Telegram e Discord è una frase fatta dalla categoria e dal titolo. Con «Just Chatting» e «boh» esce «Oggi Luna parlerà, ma non ha ancora deciso cosa». [vai: notifiche]
  en: Live alerts read the stream: the first line on Telegram and Discord is a sentence made from the category and the title. With «Just Chatting» and «idk» you get «Today Luna will be chatting, but hasn't decided what yet».
  es: Los avisos de directo leen el directo: la primera línea en Telegram y Discord es una frase hecha con categoría y título. Con «Just Chatting» y «ni idea» sale «Hoy Luna va a charlar, pero todavía no ha decidido qué».
  > Un avviso che sembra scritto a mano
  > Sotto restano titolo, gioco e link. Puoi provarla con un titolo qualsiasi, cambiare le parole per ogni categoria e ogni tipo di titolo nelle tre lingue, o spegnerla.
  en> An alert that reads hand-written
  en> Title, game and link stay below. You can try it with any title, change the words for each category and each kind of title in the three languages, or turn it off.
  es> Un aviso que parece escrito a mano
  es> Debajo quedan título, juego y enlace. Puedes probarla con cualquier título, cambiar las palabras de cada categoría y cada tipo de título en los tres idiomas, o apagarla.
- Canale, lingua, «?» e tema restano in alto a destra anche quando cambi sezione: prima, al primo cambio, saltavano accanto al logo. [vai: stato]
  en: Channel, language, «?» and theme stay at the top right when you change section too: before, at the first change, they jumped next to the logo.
  es: Canal, idioma, «?» y tema se quedan arriba a la derecha también cuando cambias de sección: antes, al primer cambio, saltaban junto al logo.
- [importante] Presenza e Monete hanno una scheda loro, in Intrattenimento prima di Giochi. «!presente» non è più dentro Pew: vale anche con Pew spento e senza un effetto. [vai: presenza]
  en: Attendance and Coins have their own tab, in Entertainment before Games. «!presente» is no longer inside Pew: it counts even with Pew off and without an effect.
  es: Presencia y Monedas tienen una pestaña propia, en Entretenimiento antes de Juegos. «!presente» ya no está dentro de Pew: vale también con Pew apagado y sin un efecto.
  > Ci sei, guadagni, giochi
  > In Presenza trovi la frase, la porta, la serie e «Presenze e saluti»; in Monete il nome, come si guadagnano, il registro, la classifica e i VIP. Ai Pew resta solo l'effetto a schermo. Quello che avevi già impostato resta com'era.
  en> You're here, you earn, you play
  en> In Attendance you find the phrase, the gate, the streak and «Attendance and greetings»; in Coins the name, how they're earned, the register, the leaderboard and VIPs. Pew keeps only the on-screen effect. What you had already set up stays as it was.
  es> Estás, ganas, juegas
  es> En Presencia encuentras la frase, la puerta, la racha y «Presencias y saludos»; en Monedas el nombre, cómo se ganan, el registro, la clasificación y los VIP. A Pew le queda solo el efecto en pantalla. Lo que ya tenías configurado sigue como estaba.
- La pagina Pew torna in ordine: la diretta e la chat a sinistra, i passi a destra. Lo slogan si prendeva il posto della diretta e spostava tutto. [vai: colpi]
  en: The Pew page is back in order: the stream and chat on the left, the steps on the right. The slogan was taking the stream's place and shifting everything.
  es: La página Pew vuelve a estar en orden: el directo y el chat a la izquierda, los pasos a la derecha. El eslogan ocupaba el sitio del directo y movía todo.

## 2026-10-28

- [importante] Pewpewify su Kick, completo: nel listino il prezzo in Kicks e in punti del canale di Kick, i premi del canale su Kick creati da soli, e la scheda dei Kicks da spendere con le sue regole. [vai: colpi]
  en: Pewpewify on Kick, complete: in the price list the price in Kicks and in Kick channel points, Kick channel rewards created by themselves, and the Kicks to spend card with its own rules.
  es: Pewpewify en Kick, completo: en la lista el precio en Kicks y en puntos del canal de Kick, las recompensas del canal en Kick creadas solas, y la ficha de los Kicks para gastar con sus reglas.
  > Kick come Twitch
  > Chi guarda su Kick paga coi suoi Kicks o coi punti del canale, e il riscatto si chiude su Kick. Le colonne di Kick compaiono solo se il canale è collegato.
  en> Kick like Twitch
  en> Whoever watches on Kick pays with their Kicks or the channel points, and the redemption closes on Kick. The Kick columns show only if the channel is connected.
  es> Kick como Twitch
  es> Quien mira en Kick paga con sus Kicks o con los puntos del canal, y el canje se cierra en Kick. Las columnas de Kick aparecen solo si el canal está conectado.
- Pewpewify su Kick: sulla pagina c'è «Accedi con Kick» accanto a Twitch, la chat della pagina scrive su Kick e c'è il lettore di Kick. Chi entra con Kick paga con le monete e dallo zaino. [vai: colpi]
  en: Pewpewify on Kick: the page has «Log in with Kick» next to Twitch, the page chat writes on Kick and there's the Kick player. Whoever logs in with Kick pays with coins and from the backpack.
  es: Pewpewify en Kick: la página tiene «Entra con Kick» junto a Twitch, el chat de la página escribe en Kick y está el reproductor de Kick. Quien entra con Kick paga con monedas y desde la mochila.
- [importante] La presenza ora è una porta: chi non scrive «!presente» in diretta non guadagna monete, non mette Bit nel salvadanaio e non gioca. La frase di serie diventa «!presente». [vai: colpi]
  en: Check-in is now a gate: whoever doesn't type «!presente» during the stream earns no coins, puts no Bits in the piggy bank and can't play. The default phrase becomes «!presente».
  es: La presencia ahora es una puerta: quien no escribe «!presente» en directo no gana monedas, no mete Bits en la hucha y no juega. La frase de serie pasa a ser «!presente».
  > Prima ci si presenta
  > Conta sempre, anche con Pewpewify spento. Scegli tu cosa chiede (monete, Bit, giochi), il ricordo che riceve chi la trova chiusa, una volta per diretta, e la conferma. Le monete degli eventi restano.
  en> Check in first
  en> It always counts, even with Pewpewify off. You pick what it asks for (coins, Bits, games), the reminder whoever finds it closed gets, once per stream, and the confirmation. Event coins stay.
  es> Primero te presentas
  es> Cuenta siempre, también con Pewpewify apagado. Tú eliges qué pide (monedas, Bits, juegos), el recordatorio que recibe quien la encuentra cerrada, una vez por directo, y la confirmación. Las monedas de los eventos se quedan.
- [importante] Pewpewify: i premi a punti canale non si fermano più al limite di 50 di Twitch. Se non c'è posto per uno per colpo, ne faccio uno per prezzo, e quelli che mancano li creo da solo appena liberi un posto. [vai: colpi]
  en: Pewpewify: channel-point rewards no longer stop at Twitch's 50 limit. If there's no room for one per hit, I make one per price, and the missing ones I create by myself as soon as you free a slot.
  es: Pewpewify: las recompensas de puntos de canal ya no se paran en el límite de 50 de Twitch. Si no hay sitio para una por golpe, hago una por precio, y las que faltan las creo solo en cuanto liberas un hueco.
  > Premi sempre al loro posto
  > Twitch conta anche i premi non di Pewpewify. Ora li conto prima di crearli, e un premio «Colpo da 500» vale per tutti i colpi da 500. Puoi anche scegliere tu: uno per colpo o uno per prezzo.
  en> Rewards always in place
  en> Twitch also counts rewards that aren't Pewpewify's. Now I count them before creating, and a «Colpo da 500» reward works for every 500 hit. You can also choose: one per hit or one per price.
  es> Recompensas siempre en su sitio
  es> Twitch cuenta también las recompensas que no son de Pewpewify. Ahora las cuento antes de crearlas, y una recompensa «Colpo da 500» vale para todos los golpes de 500. También puedes elegir tú: una por golpe o una por precio.
- [importante] I bot che vendono viewer e follower in chat ora vengono bannati e il loro messaggio tolto, anche a scudo spento e anche se travestono il sito («streamboo . com», «dot com»). [vai: scudo]
  en: Bots selling viewers and followers in chat are now banned and their message removed, even with the shield off and even when they disguise the site («streamboo . com», «dot com»).
  es: Los bots que venden viewers y seguidores en el chat ahora se banean y su mensaje se quita, aunque el escudo esté apagado y aunque disfracen la web («streamboo . com», «dot com»).
  > Fuori chi vende viewer
  > Leggono il discorso, non la forma: una domanda come «come cresco di follower?» resta. Scegli tu cosa fargli, la frase in chat e altri nomi da fermare, e prova un messaggio prima.
  en> Viewer sellers are out
  en> It reads what they say, not how: a question like «how do I get followers?» stays. You choose what to do, the chat line and more names to stop, and you can test a message first.
  es> Fuera quien vende viewers
  es> Lee lo que dicen, no la forma: una pregunta como «¿cómo consigo seguidores?» se queda. Tú eliges qué hacerle, la frase en el chat y más nombres a parar, y puedes probar un mensaje antes.
- [importante] Studio: ogni piattaforma della diretta ha la sua spunta. Se una non riceve (chiave sbagliata, server giù) lo Studio te lo dice subito, col motivo, e le altre continuano. [vai: studio]
  en: Studio: every stream platform has its own check mark. If one is not receiving (wrong key, server down) the Studio tells you right away, with the reason, and the others carry on.
  es: Estudio: cada plataforma del directo tiene su marca. Si una no recibe (clave equivocada, servidor caído) el Estudio te lo dice enseguida, con el motivo, y las demás siguen.
  > Sai sempre dove stai andando in onda
  > Prima, con una piattaforma caduta, lo Studio diceva «In diretta» lo stesso. Adesso ✓ e ✗ per ognuna, e il server ti dice prima di partire se non sa una connessione che serve.
  en> You always know where you are live
  en> Before, with one platform down, the Studio still said «Live». Now ✓ and ✗ for each, and the server tells you before starting if it can't make a needed connection.
  es> Siempre sabes dónde estás en directo
  es> Antes, con una plataforma caída, el Estudio decía «En directo» igual. Ahora ✓ y ✗ para cada una, y el servidor te avisa antes de salir si no puede hacer una conexión necesaria.
- Studio: aggiungere una piattaforma è più facile. Incolla l'indirizzo intero con la chiave e si divide da solo, Facebook ha l'indirizzo già scritto, e «Prova» controlla che il server risponda senza andare in onda. [vai: studio]
  en: Studio: adding a platform is easier. Paste the whole address with the key and it splits itself, Facebook has its address prefilled, and «Test» checks the server answers without going live.
  es: Estudio: añadir una plataforma es más fácil. Pega la dirección entera con la clave y se divide sola, Facebook tiene la dirección ya escrita, y «Probar» comprueba que el servidor responde sin salir en directo.
- [importante] Pewpewify dalla chat: «!pew torta» lancia il colpo nel punto che scegli tu, pagato coi saldi di chi scrive. Sulla pagina invece si mira al pixel, anche col dito. [vai: colpi]
  en: Pewpewify from chat: «!pew cake» launches the hit at the spot you pick, paid from the sender's balances. On the page instead you aim to the pixel, even by finger.
  es: Pewpewify desde el chat: «!pew tarta» lanza el golpe en el punto que eliges, pagado con los saldos de quien escribe. En la página en cambio se apunta al píxel, también con el dedo.
  > Dalla chat, nel tuo punto
  > Scegli il punto (anche colpo per colpo), con cosa si paga in chat e in che ordine, e le risposte. Il formato della tua scena, anche verticale, vale per la pagina e per il pannello.
  en> From chat, at your spot
  en> Pick the spot (even hit by hit), what chat pays with and in which order, and the replies. Your scene format, vertical too, applies to the page and the panel.
  es> Desde el chat, en tu punto
  es> Elige el punto (incluso golpe a golpe), con qué se paga en el chat y en qué orden, y las respuestas. El formato de tu escena, también vertical, vale para la página y el panel.
- Gli effetti che tieni privati, se escono dalla diretta (anteprima dei colpi, negozio), portano la tua firma su tutto il quadro. Nell'overlay restano puliti. [vai: effetti]
  en: Effects you keep private carry your signature across the whole frame when they leave the stream (hit previews, shop). In the overlay they stay clean.
  es: Los efectos que mantienes privados llevan tu firma en todo el cuadro cuando salen del directo (vista previa de golpes, tienda). En el overlay quedan limpios.
- Ogni effetto della libreria ha il suo codice: «sb-» se condiviso, il tuo nome davanti se è solo tuo. Con un codice aggiungi un effetto, e prenderlo non occupa altro spazio. [vai: effetti]
  en: Every library effect has its own code: «sb-» if shared, your name in front if it's only yours. With a code you add an effect, and taking it uses no extra space.
  es: Cada efecto de la biblioteca tiene su código: «sb-» si es compartido, tu nombre delante si es solo tuyo. Con un código añades un efecto, y cogerlo no ocupa más espacio.
- Sul server i file dei tuoi effetti ora stanno cifrati, uno per contenuto: chi arrivasse al disco non potrebbe usarli. [vai: effetti]
  en: Your effect files are now stored encrypted on the server, one per content: anyone reaching the disk couldn't use them.
  es: Los archivos de tus efectos ahora están cifrados en el servidor, uno por contenido: quien llegara al disco no podría usarlos.
- [importante] Lo zaino di Pewpewify: chi guarda compra un colpo per dopo, anche a diretta spenta, e lo ritrova sulla tua pagina da lanciare quando vuole, con un tocco. [vai: colpi]
  en: The Pewpewify backpack: viewers buy a hit for later, even while you're offline, and find it on your page to launch whenever they want, with one tap.
  es: La mochila de Pewpewify: quien mira compra un golpe para después, incluso con el directo apagado, y lo encuentra en tu página para lanzarlo cuando quiera, con un toque.
  > Colpi da tenere da parte
  > Decidi tu con cosa si compra per dopo, quanti a testa, quando scadono, per tutti o colpo per colpo, e se alla scadenza tornano le monete. Ogni zaino è di quel canale e di quella persona.
  en> Hits to keep for later
  en> You decide what buys for later, how many each, when they expire, for all or hit by hit, and whether coins come back on expiry. Every backpack belongs to that channel and that person.
  es> Golpes para guardar
  es> Decides tú con qué se compra para después, cuántos por persona, cuándo caducan, para todos o golpe a golpe, y si al caducar vuelven las monedas. Cada mochila es de ese canal y de esa persona.
- I Bit da spendere di Pewpewify possono scadere quando vuoi: dopo ore, giorni, settimane, mesi o anni, a una data fissa del calendario o se nessuno li usa. Scegli anche minimo, tetto, avvisi e risposta in chat. [vai: colpi]
  en: Pewpewify Bits to spend can expire when you want: after hours, days, weeks, months or years, on a fixed calendar date or if nobody uses them. You also pick minimum, cap, warnings and chat reply.
  es: Los Bits para gastar de Pewpewify pueden caducar cuando quieras: tras horas, días, semanas, meses o años, en una fecha fija del calendario o si nadie los usa. Eliges también mínimo, tope, avisos y respuesta en el chat.
- Con l'accesso a Twitch la pagina di Pewpewify lancia un colpo in un tocco: scegli, tocchi il punto e paghi col tuo saldo di monete o di Bit, senza codici. [vai: colpi]
  en: Logged in with Twitch, the Pewpewify page launches a hit in one tap: pick it, tap the spot and pay from your coin or Bit balance, no codes.
  es: Con el acceso de Twitch la página de Pewpewify lanza un golpe en un toque: eliges, tocas el punto y pagas con tu saldo de monedas o de Bits, sin códigos.
- [importante] I Bit da spendere: i Bit che uno spettatore manda al canale senza pagarci un colpo diventano Bit da spendere sulla tua pagina di Pewpewify, accanto a monete e punti canale. [vai: colpi]
  en: Bits to spend: the Bits a viewer sends to your channel without paying for a hit become Bits to spend on your Pewpewify page, next to coins and channel points.
  es: Bits para gastar: los Bits que un espectador manda al canal sin pagar un golpe se convierten en Bits para gastar en tu página de Pewpewify, junto a monedas y puntos de canal.
  > I Bit diventano una valuta della pagina
  > Chi ti manda Bit li ritrova sulla pagina, alla pari o con la resa che scegli tu. Un Bit vale una volta, e se un colpo pagato a Bit non compare, i suoi Bit tornano da spendere.
  en> Bits become a currency on the page
  en> Whoever sends you Bits finds them on the page, one for one or at the rate you choose. A Bit counts once, and if a hit paid with Bits doesn't show, its Bits come back to spend.
  es> Los Bits se vuelven una moneda de la página
  es> Quien te manda Bits los encuentra en la página, a la par o con el rendimiento que eliges. Un Bit vale una vez, y si un golpe pagado con Bits no aparece, sus Bits vuelven para gastar.
- Un colpo di Pewpewify si paga anche a metà: monete del canale più Bit, o monete più punti canale, coi prezzi che scegli tu. Prima le monete, che tornano da sole se il resto non arriva. [vai: colpi]
  en: A Pewpewify hit can also be paid half and half: channel coins plus Bits, or coins plus channel points, at prices you choose. Coins first, and they come back if the rest never arrives.
  es: Un golpe de Pewpewify también se paga a medias: monedas del canal más Bits, o monedas más puntos de canal, con los precios que eliges. Primero las monedas, que vuelven solas si el resto no llega.

## 2026-10-23

- I colpi degli spettatori ora si chiamano Pewpewify, la scheda è «Pew» e la pagina ha un indirizzo corto: pew.socialbot.live e il nome del canale. Quello vecchio continua a funzionare. [vai: colpi]
  en: Viewer hits are now called Pewpewify, the tab is «Pew» and the page has a short address: pew.socialbot.live plus your channel name. The old one keeps working.
  es: Los golpes de los espectadores ahora se llaman Pewpewify, la pestaña es «Pew» y la página tiene una dirección corta: pew.socialbot.live y el nombre del canal. La antigua sigue funcionando.
- [importante] La presenza: chi scrive in chat la tua frase, di serie !pew presente, fa comparire in diretta l'effetto che scegli col suo nome. Gratis, una volta per diretta, e conta nella sua serie. [vai: colpi]
  en: Check-in: whoever types your phrase in chat, !pew presente by default, makes the effect you pick appear on stream with their name. Free, once per stream, and it counts in their streak.
  es: La presencia: quien escribe tu frase en el chat, !pew presente de serie, hace aparecer en directo el efecto que eliges con su nombre. Gratis, una vez por directo, y cuenta en su racha.
  > La presenza in diretta
  > Chi c'è lo dice in chat e si vede sullo schermo: l'effetto, il punto e la frase li scegli tu nella scheda Pew. Una volta per diretta, così un raid non copre la live.
  en> Check-in on stream
  en> Whoever is there says so in chat and shows up on screen: you pick the effect, the spot and the phrase in the Pew tab. Once per stream, so a raid doesn't cover the stream.
  es> La presencia en directo
  es> Quien está lo dice en el chat y se ve en pantalla: el efecto, el punto y la frase los eliges en la pestaña Pew. Una vez por directo, así una raid no tapa el directo.
- [importante] Le monete ora si perdono: con timeout, ban e messaggi cancellati, con l'assenza lunga e a fine stagione, tutto a tua scelta. Ogni movimento resta nel registro, e lì si annulla. [vai: giochi]
  en: Coins can now be lost: through timeouts, bans and deleted messages, long absence and season ends, all up to you. Every movement stays in the register, where it can be undone.
  es: Las monedas ahora se pierden: con timeouts, bans y mensajes borrados, con la ausencia larga y al final de temporada, todo a tu elección. Cada movimiento queda en el registro, y ahí se deshace.
  > Monete che si perdono, e un registro
  > Un'economia viva sale e scende: decidi tu quanto costano un timeout, un ban, un'assenza, e se ogni mese si riparte. Tutto resta scritto, con chi l'ha deciso, e si annulla con un tasto.
  en> Coins that can be lost, and a register
  en> A living economy goes up and down: you decide what a timeout, a ban or an absence costs, and whether everyone starts again each month. Everything is written down, with who decided it, and undone with one button.
  es> Monedas que se pierden, y un registro
  es> Una economía viva sube y baja: decides tú cuánto cuestan un timeout, un ban, una ausencia, y si cada mes se vuelve a empezar. Todo queda escrito, con quién lo decidió, y se deshace con un botón.
- Follow, abbonamenti, regali, Bit, raid e primo messaggio possono dare monete. Lo staff ne dà e ne toglie con !monete dai e !monete togli, e nel pannello vedi quante ne girano. [vai: giochi]
  en: Follows, subs, gifts, Bits, raids and first messages can give coins. Staff give and take them with !monete dai and !monete togli, and the panel shows how many are in circulation.
  es: Follows, suscripciones, regalos, Bits, raids y primer mensaje pueden dar monedas. El equipo las da y las quita con !monete dai y !monete togli, y en el panel ves cuántas circulan.
- La presenza di Pewpewify dà monete in serie: alla prima di fila quante scegli tu, poi di più a ogni diretta, finché non se ne salta una. I gradini li decidi tu. [vai: colpi]
  en: Pewpewify check-in gives coins in a streak: the first in a row gives what you choose, then more each stream, until one is missed. You decide the steps.
  es: La presencia de Pewpewify da monedas en racha: la primera seguida da lo que eliges, luego más en cada directo, hasta que se salta uno. Los escalones los decides tú.
- Il listino di Pewpewify si divide in categorie che scegli tu, e un colpo si paga anche con le monete del canale: dalla pagina o in chat con !pew e il codice. [vai: colpi]
  en: The Pewpewify price list is split into categories you choose, and a hit can also be paid with your channel coins: from the page or in chat with !pew and the code.
  es: La lista de Pewpewify se divide en categorías que eliges tú, y un golpe se paga también con las monedas del canal: desde la página o en el chat con !pew y el código.
- Sulla pagina di Pewpewify ogni colpo si guarda prima di mandarlo: al centro della diretta, o nel punto mirato con «Prova qui». L'anteprima la vede solo chi guarda. [vai: colpi]
  en: On the Pewpewify page every hit can be watched before sending it: in the middle of the stream, or at the aimed spot with «Prova qui». Only the viewer sees the preview.
  es: En la página de Pewpewify cada golpe se ve antes de mandarlo: en el centro del directo, o en el punto apuntado con «Prova qui». La vista previa solo la ve quien mira.

## 2026-10-22

- [importante] Lanci, adesivi e spaventi come in Viewer Attack: oltre ottanta, fatti da artisti veri. Ogni video caricato ha il suo green screen, e lanci e adesivi possono suonare un tuo audio. [vai: effetti]
  en: Throws, stickers and jumpscares like in Viewer Attack: over eighty, drawn and animated by real artists. Every uploaded video now has its own green screen, and throws and stickers can play your audio.
  es: Lanzamientos, pegatinas y sustos como en Viewer Attack: más de ochenta, dibujados y animados por artistas reales. Cada vídeo subido tiene ahora su croma, y lanzamientos y pegatinas pueden sonar tu audio.
  > Lanci, adesivi e spaventi pronti
  > Pomodori che si spiaccicano, ciabatte che rimbalzano, emoji animate e spaventi con l'urlo, anche dalla pagina dei colpi. Niente disegnato a macchina: Microsoft, Google e Kenney.
  en> Ready-made throws, stickers and jumpscares
  en> Tomatoes that splat, flip-flops that bounce, animated emoji and jumpscares with a scream, from the hits page too. Nothing machine-drawn: Microsoft, Google and Kenney.
  es> Lanzamientos, pegatinas y sustos listos
  es> Tomates que se aplastan, chanclas que rebotan, emoji animados y sustos con grito, también desde la página de golpes. Nada dibujado a máquina: Microsoft, Google y Kenney.
- [importante] La pagina dei colpi veste il tema della tua pagina link e ha la chat del canale. Chi entra con Twitch (un solo permesso) scrive da lì, e il suo cheer o riscatto paga il colpo senza codice. [vai: colpi]
  en: The hits page wears your link page theme and has your channel chat. Whoever logs in with Twitch (one permission) chats from there, and their cheer or redemption pays the hit with no code.
  es: La página de golpes viste el tema de tu página de enlaces y tiene el chat del canal. Quien entra con Twitch (un solo permiso) escribe desde ahí, y su cheer o canje paga el golpe sin código.
  > La pagina dei colpi ha la chat e l'accesso con Twitch
  > Ha i colori, il carattere e la foto della tua pagina link, e il titolo lo scrivi tu. Twitch chiede allo spettatore solo di poter scrivere in chat: i Bit restano su Twitch, ma il codice non serve più.
  en> The hits page has the chat and Twitch login
  en> It has the colors, font and picture of your link page, and you write its title. Twitch only asks viewers to let it write in chat: Bits stay on Twitch, but no code is needed anymore.
  es> La página de golpes tiene el chat y el acceso con Twitch
  es> Tiene los colores, la tipografía y la foto de tu página de enlaces, y el título lo escribes tú. Twitch solo pide al espectador escribir en el chat: los Bits siguen en Twitch, pero ya no hace falta el código.
- Il menù del pannello respira: i gruppi chiusi sono righe leggere, e risalta solo il gruppo aperto con la pagina dove sei. [vai: stato]
  en: The panel menu breathes: closed groups are light rows, and only the open group stands out, with the page you are on.
  es: El menú del panel respira: los grupos cerrados son filas ligeras, y solo destaca el grupo abierto con la página donde estás.
- [importante] Instagram: un post o un reel nuovo arriva su Telegram anche con dei post fissati in cima al profilo. La carta di Instagram dice com'è andato l'ultimo avviso, e ha «Controlla adesso». [vai: notifiche]
  en: Instagram: a new post or reel reaches Telegram even with posts pinned at the top of your profile. The Instagram card says how the last alert went, and has «Check now».
  es: Instagram: un post o un reel nuevo llega a Telegram aunque haya posts fijados arriba en el perfil. La tarjeta de Instagram dice cómo fue el último aviso, y tiene «Revisar ahora».
  > I post nuovi di Instagram arrivano su Telegram
  > Prima guardavo solo il primo post che Instagram mi dava: con un post fissato in cima, il reel nuovo non lo vedevo mai. Ora li ordino per data, e se un avviso non parte il pannello ti dice perché.
  en> New Instagram posts reach Telegram
  en> Before, I only looked at the first post Instagram gave me: with a pinned post on top, I never saw the new reel. Now I sort them by date, and if an alert does not go out the panel tells you why.
  es> Los posts nuevos de Instagram llegan a Telegram
  es> Antes solo miraba el primer post que me daba Instagram: con un post fijado arriba, nunca veía el reel nuevo. Ahora los ordeno por fecha, y si un aviso no sale el panel te dice por qué.
- Nello Studio della diretta il player di Spotify mostra la copertina del brano e ne prende i colori, come in OBS: prima restava un riquadro vuoto. [vai: studio]
  en: In the live Studio the Spotify player shows the song's cover and takes its colors, as in OBS: before, it stayed an empty box.
  es: En el Estudio del directo el reproductor de Spotify muestra la portada de la canción y toma sus colores, como en OBS: antes quedaba un recuadro vacío.

## 2026-10-21

- [importante] Colpi degli spettatori: da un link vedono la tua diretta, scelgono un tuo effetto, toccano il punto del quadro e, pagato in euro, punti canale o Bit, l'effetto compare lì col loro nome. Senza estensioni Twitch. [vai: colpi]
  en: Viewer hits: from a link they watch your stream, pick one of your effects, tap a spot on the frame and, once paid in euros, channel points or Bits, the effect appears there with their name. No Twitch extensions.
  es: Golpes de los espectadores: desde un enlace ven tu directo, eligen uno de tus efectos, tocan un punto del cuadro y, pagado en euros, puntos de canal o Bits, el efecto aparece ahí con su nombre. Sin extensiones de Twitch.
  > La chat colpisce la diretta, dove vuole
  > Una pagina tua con la diretta e la mira: il colpo cade proprio nel punto scelto, e si paga solo quando può comparire. Se non compare, euro e punti tornano da soli a chi ha pagato. Le zone protette, come la webcam, non si colpiscono.
  en> Chat hits your stream, right where it wants
  en> A page of yours with the stream and a crosshair: the hit lands exactly on the chosen spot, and can only be paid when it can show. If it does not show, euros and points go back to the payer by themselves. Protected areas, like your webcam, can't be hit.
  es> El chat golpea tu directo, donde quiere
  es> Una página tuya con el directo y la mira: el golpe cae justo en el punto elegido, y solo se paga cuando puede aparecer. Si no aparece, los euros y los puntos vuelven solos a quien pagó. Las zonas protegidas, como la webcam, no se golpean.
- [importante] Nello Studio della diretta l'overlay è quello di OBS, intero: timer, obiettivi, contatori, alert, chat e tutto il tuo Overlay Studio, anche quando non succede niente. [vai: studio]
  en: In the live Studio the overlay is the one OBS shows, whole: timers, goals, counters, alerts, chat and your whole Overlay Studio, even when nothing is happening.
  es: En el Estudio del directo el overlay es el de OBS, entero: temporizadores, objetivos, contadores, alertas, chat y todo tu Overlay Studio, aunque no pase nada.
  > L'overlay di OBS, intero, nello Studio
  > Prima lo Studio mostrava solo alert, chat ed effetti mentre arrivavano. Ora va in onda la tua pagina vera, con tutti i pezzi e il tuo stile.
  en> The whole OBS overlay, in the Studio
  en> Before, the Studio only showed alerts, chat and effects as they came. Now your real page goes on air, with every piece and your style.
  es> El overlay de OBS, entero, en el Estudio
  es> Antes el Estudio solo mostraba alertas, chat y efectos al llegar. Ahora sale tu página de verdad, con todas las piezas y tu estilo.
- Instagram: se il collegamento non riesce a rinnovarsi da solo, il pannello te lo dice venti giorni prima che scada, col tasto per ricollegarlo. [vai: notifiche]
  en: Instagram: if the connection cannot renew by itself, the panel tells you twenty days before it expires, with the button to reconnect it.
  es: Instagram: si la conexión no consigue renovarse sola, el panel te lo dice veinte días antes de que caduque, con el botón para reconectarla.
- Diretta dallo Studio: chi ti guarda la vede partire subito, non scatta più, e non cade su «torno subito» quando passi a un'altra scheda. [vai: studio]
  en: Live from the Studio: viewers see it start right away, it no longer stutters, and it does not fall back to «be right back» when you switch tabs.
  es: Directo desde el Estudio: quien te ve lo ve empezar enseguida, ya no da tirones y no cae en «vuelvo enseguida» cuando cambias de pestaña.
- Studio sul computer: la tela intera, «Vai live», la fotocamera in uso e le scene stanno in una schermata, e la colonna dei comandi resta accanto mentre scorri fra le fonti. [vai: studio]
  en: Studio on a computer: the whole canvas, «Go live», the camera in use and the scenes fit on one screen, and the controls column stays beside you while you scroll through sources.
  es: Estudio en el ordenador: el lienzo entero, «Emitir», la cámara en uso y las escenas caben en una pantalla, y la columna de controles queda al lado mientras recorres las fuentes.
- [importante] Lo Studio si stacca in una finestra sua, sempre a portata, mentre il resto del sito resta navigabile. Il sito se ne accorge: in alto vedi se sei in diretta e da quanto. [vai: studio]
  en: The Studio pops out into its own window, always at hand, while the rest of the site stays browsable. The site knows: at the top you see whether you are live and for how long.
  es: El Estudio se separa en su propia ventana, siempre a mano, mientras el resto del sitio sigue navegable. El sitio lo sabe: arriba ves si estás en directo y desde cuándo.
  > Lo Studio in una finestra a parte
  > Una regia sola per volta, senza fotocamere doppie né scene che si pestano. In diretta la riporti nel sito, o la stacchi, senza interruzioni sul canale.
  en> The Studio in a separate window
  en> One control room at a time, no double cameras, no scenes stepping on each other. While live you bring it back or pop it out with no break on the channel.
  es> El Estudio en una ventana aparte
  es> Un solo control a la vez, sin cámaras dobles ni escenas que se pisan. En directo lo devuelves al sitio, o lo separas, sin cortes en el canal.
- Regia dal telefono: la tela non finisce più sotto i tasti, il formato segue come tieni il telefono, il microfono dice se è attivo o muto con il suo livello, e in diretta cambi titolo e categoria. [vai: studio]
  en: Phone controls: the canvas no longer ends up under the buttons, the format follows how you hold the phone, the mic says whether it is live or muted with its level, and while live you change title and category.
  es: Control desde el teléfono: el lienzo ya no queda bajo los botones, el formato sigue cómo sujetas el teléfono, el micro dice si está activo o silenciado con su nivel, y en directo cambias título y categoría.
- La salute della diretta si legge come in OBS (Mbps, fps, fotogrammi persi, ritardo), la tela vuota si dice, e sul computer i tasti 1–9 cambiano scena, M il microfono, T la transizione. [vai: studio]
  en: Stream health reads like in OBS (Mbps, fps, dropped frames, delay), an empty canvas tells you so, and on a computer keys 1–9 switch scenes, M the mic, T the transition.
  es: La salud del directo se lee como en OBS (Mbps, fps, fotogramas perdidos, retraso), el lienzo vacío lo dice, y en el ordenador las teclas 1–9 cambian de escena, M el micro, T la transición.
- Nelle dirette verticali gli alert, la chat e gli altri pezzi dell'overlay escono una volta e mezza più grandi, leggibili sul telefono di chi guarda. [vai: studio]
  en: In vertical streams alerts, chat and the other overlay pieces come out one and a half times bigger, readable on the viewer's phone.
  es: En los directos verticales las alertas, el chat y las demás piezas del overlay salen una vez y media más grandes, legibles en el teléfono de quien mira.
- [importante] Nello Studio aggiungi tracce audio (un file di musica, un secondo microfono, una scheda audio) e scegli per ognuna «Solo live»: si sente in diretta ma non resta nel VOD di Twitch. [vai: studio]
  en: In the Studio you add audio tracks (a music file, a second microphone, an audio interface) and pick «Live only» for each: heard live but kept out of the Twitch VOD.
  es: En el Estudio añades pistas de audio (un archivo de música, un segundo micrófono, una tarjeta de audio) y eliges «Solo directo» para cada una: se oye en directo pero no queda en el VOD de Twitch.
  > Musica in diretta, non nel VOD
  > Come la traccia VOD di OBS: Twitch riceve il live e, a parte, l'audio per il VOD. Le altre piattaforme ricevono il live come sempre.
  en> Music live, not in the VOD
  en> Like the OBS VOD track: Twitch receives the live mix and, separately, the audio for the VOD. Other platforms receive the live mix as always.
  es> Música en directo, no en el VOD
  es> Como la pista VOD de OBS: Twitch recibe el directo y, aparte, el audio para el VOD. Las demás plataformas reciben el directo como siempre.

## 2026-10-15

- [importante] Il bot si aggiorna senza toglierti niente: mai in diretta, mai mentre scrivi. Quando hai finito, la versione nuova arriva da sola. [vai: studio]
  en: The bot updates without taking anything from you: never while you are live, never while you type. When you are done, the new version arrives by itself.
  es: El bot se actualiza sin quitarte nada: nunca en directo, nunca mientras escribes. Cuando terminas, la versión nueva llega sola.
  > Aggiornamenti senza perdere niente
  > Se stai usando il pannello o lo Studio, un riquadro ti dice che c'è una versione nuova e la prendi quando vuoi. Se no si aggiorna da sola, e l'overlay in OBS solo fuori diretta.
  en> Updates that lose nothing
  en> If you are using the panel or the Studio, a box tells you a new version is ready and you take it when you want. Otherwise it updates by itself, and the OBS overlay only off air.
  es> Actualizaciones sin perder nada
  es> Si estás usando el panel o el Estudio, un aviso te dice que hay una versión nueva y la tomas cuando quieras. Si no, se actualiza sola, y el overlay de OBS solo fuera de directo.
- Studio dal telefono: sulla tela leggi sempre quale fotocamera stai usando, e il suo foglio (obiettivo, zoom, inquadratura, luce) sta tutto in una schermata. [vai: studio]
  en: Studio on the phone: the canvas always shows which camera you are using, and its sheet (lens, zoom, framing, light) fits on one screen.
  es: Estudio en el teléfono: el lienzo muestra siempre qué cámara usas, y su hoja (objetivo, zoom, encuadre, luz) cabe en una pantalla.
- [importante] Più telefoni nella tua diretta: collegali allo Studio come inquadrature in più, o fanne uno il protagonista. Il computer fa la diretta e resta lui la regia. [vai: studio]
  en: More phones in your stream: connect them to the Studio as extra shots, or make one the main shot. The computer runs the stream and stays in control.
  es: Más teléfonos en tu directo: conéctalos al Estudio como planos extra, o haz de uno el protagonista. El ordenador hace el directo y lleva el control.
  > Più dispositivi, una regia
  > Per l'IRL o per cambiare stanza senza il computer: il telefono inquadra il QR e manda video e voce. Lo metti in scena o lo fai protagonista; se si perde si torna indietro, e poi a lui.
  en> More devices, one control room
  en> For IRL or moving room without the computer: the phone scans the QR and sends video and voice. Put it in a scene or make it the main shot; if it drops you fall back, then return to it.
  es> Más dispositivos, un control
  es> Para el IRL o para cambiar de cuarto sin el ordenador: el teléfono escanea el QR y manda vídeo y voz. Lo pones en escena o lo haces protagonista; si se pierde se vuelve atrás, y luego a él.
- [importante] Dal telefono la fotocamera non esce più ingrandita: si vede tutto quello che vede, e scegli obiettivo, zoom, inquadratura e specchio. [vai: studio]
  en: From the phone the camera no longer comes out zoomed in: it shows all it sees, and you pick lens, zoom, framing and mirror.
  es: Desde el teléfono la cámara ya no sale ampliada: se ve todo lo que ve, y eliges objetivo, zoom, encuadre y espejo.
  > La fotocamera del telefono, giusta e tua
  > Andando in verticale l'immagine usciva ingrandita tre volte. Ora si vede intera, e dal foglio Fotocamera scegli l'obiettivo, lo zoom (anche a tocchi o con due dita) e quale parte si vede.
  en> The phone camera, right and yours
  en> Going vertical the picture came out zoomed three times. Now it shows whole, and from the Camera sheet you pick the lens, the zoom (with taps or two fingers too) and which part shows.
  es> La cámara del teléfono, bien y a tu gusto
  es> Yendo en vertical la imagen salía ampliada tres veces. Ahora se ve entera, y desde la hoja Cámara eliges el objetivo, el zoom (también a toques o con dos dedos) y qué parte se ve.
- Nello Studio ogni webcam, schermo, video o immagine sceglie come sta nel suo riquadro: lo riempie, si vede intera con lo sfondo sfumato, o decide da sola senza tagliare più di un terzo. [vai: studio]
  en: In the Studio every webcam, screen, video or image chooses how it sits in its frame: it fills it, shows whole with a blurred background, or decides by itself without cutting more than a third.
  es: En el Estudio cada webcam, pantalla, vídeo o imagen elige cómo queda en su recuadro: lo llena, se ve entera con el fondo difuminado, o decide sola sin cortar más de un tercio.
- Nella regia dal telefono scegli il microfono (cuffie, AirPods o uno esterno), e i messaggi non coprono più i tasti né i pannelli aperti. [vai: studio]
  en: In the phone controls you pick the microphone (headphones, AirPods or an external one), and messages no longer cover the buttons or the open panels.
  es: En el control del teléfono eliges el micrófono (auriculares, AirPods o uno externo), y los mensajes ya no tapan los botones ni los paneles abiertos.

- Nello Studio ogni scena sceglie quale dei tuoi overlay usare, e cambiando scena passa da sola a quello giusto. Le scene nuove nascono con l'overlay. [vai: studio]
  en: In the Studio every scene picks which of your overlays to use, and switching scenes moves to the right one by itself. New scenes start with the overlay.
  es: En el Estudio cada escena elige cuál de tus overlays usar, y al cambiar de escena pasa sola al correcto. Las escenas nuevas nacen con el overlay.
- Lo Studio pesa molto meno: da fermo non lavora, fuori dalla sua scheda si ferma, e l'anteprima disegna alla misura dello schermo. [vai: studio]
  en: The Studio is much lighter: idle it does no work, outside its tab it stops, and the preview draws at screen size.
  es: El Estudio pesa mucho menos: en reposo no trabaja, fuera de su pestaña se para, y la vista previa dibuja al tamaño de la pantalla.
- Sul computer i menù a tendina che non rispondevano ora rispondono: per esempio overlay, fotocamera, microfono e qualità nello Studio. [vai: studio]
  en: On a computer the dropdowns that did not respond now do: for example overlay, camera, microphone and quality in the Studio.
  es: En el ordenador los menús desplegables que no respondían ahora responden: por ejemplo overlay, cámara, micrófono y calidad en el Estudio.
- [importante] Dal telefono la diretta ha la sua regia: a schermo intero, fatta per il pollice, con scenari pronti per IRL, chiacchiere, mani al lavoro e musica. [vai: studio]
  en: From the phone the stream has its own controls: full screen, built for the thumb, with ready scenarios for IRL, chatting, hands at work and music.
  es: Desde el teléfono el directo tiene su propio control: a pantalla completa, hecho para el pulgar, con escenarios listos para IRL, charlas, manos a la obra y música.
  > In diretta dal telefono, con una mano sola
  > Scegli cosa fai e le scene si preparano; cambi scena scorrendo il dito, leggi la chat grande o te la fai leggere in cuffia, e un tocco per sbaglio non chiude mai la diretta.
  en> Live from the phone, with one hand
  en> Choose what you do and the scenes get ready; swipe to switch scenes, read the chat big or have it read in your headphones, and a stray tap never ends the stream.
  es> En directo desde el teléfono, con una mano
  es> Eliges qué haces y las escenas se preparan; cambias de escena deslizando el dedo, lees el chat grande o te lo leen en los auriculares, y un toque sin querer nunca cierra el directo.
- Col solo verticale acceso le dirette partono su Kick, YouTube e gli altri senza sceglierlo una per una; Twitch, che il verticale non lo riceve, lo dice. [vai: studio]
  en: With only vertical on, streams start on Kick, YouTube and the others without picking it one by one; Twitch, which does not take vertical, says so.
  es: Con solo el vertical activo, los directos salen en Kick, YouTube y los demás sin elegirlo uno a uno; Twitch, que no recibe el vertical, lo dice.
- [importante] Lo Studio è fatto come OBS: scene, fonti, mixer, transizioni e controlli in pannelli, e la modalità studio con anteprima e programma. [vai: studio]
  en: The Studio is built like OBS: scenes, sources, mixer, transitions and controls in docks, and studio mode with preview and program.
  es: El Estudio está hecho como OBS: escenas, fuentes, mezclador, transiciones y controles en paneles, y el modo estudio con vista previa y programa.
  > Lo Studio come OBS, con anteprima e programma
  > Prepari la scena dopo senza che il pubblico la veda, e la mandi in onda con un taglio o una dissolvenza. Chi viene da OBS trova tutto dove se lo aspetta.
  en> The Studio like OBS, with preview and program
  en> You prepare the next scene without the audience seeing it, and put it on air with a cut or a fade. Anyone coming from OBS finds everything where they expect it.
  es> El Estudio como OBS, con vista previa y programa
  es> Preparas la escena siguiente sin que el público la vea, y la pones en el aire con un corte o un fundido. Quien viene de OBS encuentra todo donde lo espera.
- [importante] Dirette verticali, o verticale e orizzontale insieme: due dirette vere dalle stesse scene. Sul telefono lo Studio si semplifica. [vai: studio]
  en: Vertical streams, or vertical and horizontal together: two real streams from the same scenes. On a phone the Studio gets simpler.
  es: Directos en vertical, o vertical y horizontal a la vez: dos directos de verdad desde las mismas escenas. En el teléfono el Estudio se simplifica.
  > In verticale, o in tutti e due i formati insieme
  > TikTok e Shorts in 9:16, Twitch in 16:9, nello stesso momento: ogni fonte ha la sua posizione per formato. Dal telefono vai in diretta in verticale con pochi tocchi.
  en> Vertical, or both formats at once
  en> TikTok and Shorts in 9:16, Twitch in 16:9, at the same time: every source has its own position per format. From a phone you go live vertically in a few taps.
  es> En vertical, o en los dos formatos a la vez
  es> TikTok y Shorts en 9:16, Twitch en 16:9, al mismo tiempo: cada fuente tiene su posición por formato. Desde el teléfono emites en vertical con pocos toques.
- Le scene dello Studio si salvano da sole sul tuo account, cifrate. Immagini, GIF e video restano sul dispositivo: altrove li ricarichi una volta. [vai: studio]
  en: Studio scenes save by themselves to your account, encrypted. Images, GIFs and videos stay on the device: elsewhere you load them again once.
  es: Las escenas del Estudio se guardan solas en tu cuenta, cifradas. Imágenes, GIF y vídeos se quedan en el dispositivo: en otro sitio los cargas otra vez.
- Nello Studio Kick va in diretta da solo, come Twitch: la chiave la chiede a Kick quando parti, senza incollarla. E le scene si salvano senza che la barra chieda il server. [vai: studio]
  en: In the Studio Kick goes live by itself, like Twitch: the key is asked from Kick when you start, no pasting. And scenes save without the bar asking for the server.
  es: En el Estudio Kick emite solo, como Twitch: la clave se pide a Kick cuando empiezas, sin pegarla. Y las escenas se guardan sin que la barra pida el servidor.

## 2026-10-14

- Le storie che escono da sole hanno il tuo QR su misura, logo compreso: prima la storia «Live ora» e quelle prima della diretta uscivano col QR semplice. [vai: grafiche]
  en: Stories that go out by themselves now carry your custom QR, logo included: before, the «Live now» story and the ones before the stream went out with the plain QR.
  es: Las historias que salen solas llevan tu QR a medida, logo incluido: antes la historia «En directo» y las de antes del directo salían con el QR simple.
- Quando salvi lo stile del QR, le storie già pronte si rifanno subito e te lo dico. Se intanto è l'ora, esce quella di prima: il QR porta comunque allo stesso posto. [vai: qr]
  en: When you save the QR style, stories already prepared are redone right away and I tell you. If it is time in the meantime, the previous one goes out: the QR still leads to the same place.
  es: Cuando guardas el estilo del QR, las historias ya listas se rehacen enseguida y te lo digo. Si mientras tanto llega la hora, sale la anterior: el QR lleva igualmente al mismo sitio.
- Sotto il QR delle Grafiche leggi come esce: col tuo stile, senza logo, con forme morbide o quello di serie, e perché. Un'immagine il cui QR non si rilegge non esce. [vai: grafiche]
  en: Under the QR in Graphics you read how it comes out: with your style, without the logo, with soft shapes or the standard one, and why. An image whose QR does not read back does not go out.
  es: Bajo el QR de Gráficas lees cómo sale: con tu estilo, sin logo, con formas suaves o el estándar, y por qué. Una imagen cuyo QR no se relee no sale.
- Scarica PNG e Condividi hanno il QR nitido, disegnato alla misura vera e non ingrandito. La GIF ti avvisa se il QR viene troppo piccolo per leggersi. [vai: grafiche]
  en: Download PNG and Share have a sharp QR, drawn at its real size instead of enlarged. The GIF warns you if the QR comes out too small to be read.
  es: Descargar PNG y Compartir tienen el QR nítido, dibujado a su tamaño real y no ampliado. El GIF te avisa si el QR sale demasiado pequeño para leerse.
- La storia «Live ora» automatica parte com'è salvata, senza le modifiche non salvate. Se la grafica non è pronta si prepara da sola quando apri il pannello: non serve spegnerla e riaccenderla. [vai: grafiche]
  en: The automatic «Live now» story goes out as you saved it, without unsaved changes. If the graphic is not ready it prepares itself when you open the panel: no need to turn it off and on again.
  es: La historia «En directo» automática sale como la guardaste, sin los cambios sin guardar. Si la gráfica no está lista se prepara sola al abrir el panel: no hace falta apagarla y encenderla.
- Accanto a ogni uscita automatica pronta c'è un link, come «Guarda cosa uscirà», che apre l'immagine vera che partirà. [vai: grafiche]
  en: Next to every automatic post that is ready there is a link, like «See what will go out», that opens the real image that will be posted.
  es: Junto a cada publicación automática lista hay un enlace, como «Mira lo que saldrá», que abre la imagen real que se publicará.
- Nella scheda QR su misura c'è scritto che nelle Grafiche «Dove porta» e la frase della cornice non contano: lì il QR porta sempre all'indirizzo scritto accanto. [vai: qr]
  en: The Custom QR tab now says that in Graphics «Where it leads» and the frame line do not count: there the QR always leads to the address written next to it.
  es: La pestaña QR a medida dice que en Gráficas «A dónde lleva» y la frase del marco no cuentan: allí el QR siempre lleva a la dirección escrita al lado.
- Cancellando l'account vanno via anche la storia automatica della diretta e lo stato delle pubblicazioni automatiche, che restavano sul disco. [vai: account]
  en: Deleting your account now also removes the automatic stream story and the state of automatic posts, which stayed on disk.
  es: Al borrar tu cuenta se van también la historia automática del directo y el estado de las publicaciones automáticas, que quedaban en el disco.

- Nella chat a schermo i messaggi di Kick hanno il colore del nome, gli stemmi e le emote vere, invece del codice dell'emote. Le emote di Kick volano anche nel muro e nell'arena. [vai: alert]
  en: In the on-screen chat Kick messages now have the name color, the badges and real emotes instead of the emote code. Kick emotes also fly on the wall and in the arena.
  es: En el chat en pantalla los mensajes de Kick tienen el color del nombre, las insignias y los emotes de verdad, en vez del código del emote. Los emotes de Kick vuelan también en el muro y en la arena.
- Con «lo mostra Twitch» gli alert dei follow e dei sub di Kick sparivano: ora li mostra SocialBot, perché Twitch non li vede. [vai: alert]
  en: With "Twitch shows it", Kick follow and sub alerts no longer vanish: SocialBot shows them now, since Twitch does not see them.
  es: Con «la muestra Twitch», las alertas de follows y subs de Kick ya no desaparecen: ahora las muestra SocialBot, porque Twitch no las ve.

- L'antispam non toglie più i messaggi fatti di emote per «troppe maiuscole»: conta le parole, non i nomi delle emote, su Twitch come su Kick. [vai: regole]
  en: The antispam no longer removes emote messages for "too many capitals": it counts words, not emote names, on Twitch as on Kick.
  es: El antispam ya no quita los mensajes hechos de emotes por «demasiadas mayúsculas»: cuenta las palabras, no los nombres de los emotes, en Twitch como en Kick.

- In Regia titolo e categoria si aggiornano su Twitch e su Kick insieme, e leggi dove è andato e dove no. Chi sta solo su Kick vede la sua diretta e cerca fra le categorie di Kick. [vai: regia]
  en: In the Control room, title and category update on Twitch and Kick together, and you read where it worked and where it did not. Kick-only streamers see their own stream and search Kick categories.
  es: En Realización, título y categoría se actualizan en Twitch y en Kick a la vez, y lees dónde funcionó y dónde no. Quien está solo en Kick ve su directo y busca entre las categorías de Kick.

- Cancellando l'account durante un attacco, lo scudo smette subito: niente azioni ancora in fila, e niente torna a scrivere nel registro dopo. [vai: account]
  en: Deleting your account during an attack stops the shield right away: no actions left in line, and nothing writes to the log afterwards.
  es: Al borrar tu cuenta durante un ataque, el escudo se detiene al momento: ninguna acción queda en cola y nada vuelve a escribir en el registro después.

- [importante] Partite con la chat: chi vuole giocare si mette in fila con !gioco, tu scegli chi gioca ogni manche e dai l'esito, le monete arrivano da sole. [vai: partite]
  en: Games with chat: whoever wants to play joins the queue with !gioco, you pick who plays each round and give the result, and the coins arrive by themselves.
  es: Partidas con el chat: quien quiere jugar entra en la fila con !gioco, eliges quién juega cada ronda y das el resultado, y las monedas llegan solas.
  > Giochi con la chat, e le monete arrivano da sole
  > Una custom, un quiz, una lobby: la fila si fa da sola in chat, tu scegli chi gioca e dici com'è andata. Puoi far pagare l'ingresso, dare monete per posto e lasciare la partita anche ai moderatori.
  en> Games with chat, and the coins arrive by themselves
  en> A custom lobby, a quiz: the queue builds itself in chat, you pick who plays and say how it went. You can charge an entry fee, give coins per place and let moderators run the game too.
  es> Partidas con el chat, y las monedas llegan solas
  es> Una partida personalizada, un quiz: la fila se forma sola en el chat, eliges quién juega y dices cómo fue. Puedes cobrar la entrada, dar monedas por puesto y dejar la partida también a los moderadores.

- [importante] Il menù del pannello è riordinato: ogni cosa ha un nome solo, uguale nel menù, nel titolo e nei manuali, e in ogni pagina c'è al massimo una barra. Le Partite con la chat hanno la loro scheda. [vai: stato]
  en: The panel menu is reorganized: everything has one name, the same in the menu, the title and the manuals, and every page has at most one bar. Games with chat have their own tab.
  es: El menú del panel está reordenado: cada cosa tiene un solo nombre, igual en el menú, en el título y en los manuales, y cada página tiene como mucho una barra. Las partidas con el chat tienen su pestaña.
  > Il menù, più ordinato
  > Niente più barre una sopra l'altra né nomi diversi per la stessa cosa. I giochi, le partite, i sondaggi, il giveaway e le penitenze stanno in «Intrattenimento»; regia, clip e musica in «In diretta»; statistiche e dirette in «Numeri».
  en> The menu, tidier
  en> No more bars stacked on top of each other or different names for the same thing. Games, matches, polls, giveaways and forfeits are in «Entertainment»; control room, clips and music in «Live»; stats and streams in «Numbers».
  es> El menú, más ordenado
  es> Se acabaron las barras una encima de otra y los nombres distintos para lo mismo. Los juegos, las partidas, las encuestas, los sorteos y las penitencias están en «Entretenimiento»; realización, clips y música en «En directo»; estadísticas y directos en «Números».

- [importante] Lo scudo anti-bot lavora anche su Kick: riconosce le ondate di follow e il coro in chat, ferma i bot col ban e a scudo alzato non festeggia i follow. Nel registro le righe di Kick hanno la loro etichetta. [vai: scudo]
  en: The anti-bot shield now works on Kick too: it spots follow waves and chat choruses, stops bots with a ban and doesn't celebrate follows while it is raised. In the log, Kick rows have their own label.
  es: El escudo anti-bot ahora funciona en Kick: detecta oleadas de follows y coros en el chat, para a los bots con un baneo y no celebra follows mientras está levantado. En el registro las filas de Kick tienen su etiqueta.
  > Lo scudo arriva su Kick
  > Un'ondata di follow-bot su Kick ora alza lo scudo come su Twitch: niente alert finti a schermo, e i bot fermati col ban. Serve la moderazione di Kick; nelle liste una persona di Kick si scrive kick:nome.
  en> The shield comes to Kick
  en> A wave of follow-bots on Kick now raises the shield just like on Twitch: no fake alerts on screen, and the bots stopped with a ban. It needs Kick moderation; in the lists a Kick user is written kick:name.
  es> El escudo llega a Kick
  es> Una oleada de follow-bots en Kick ahora levanta el escudo igual que en Twitch: nada de alertas falsas en pantalla, y los bots parados con un baneo. Necesita la moderación de Kick; en las listas una persona de Kick se escribe kick:nombre.

- I caricamenti pesanti vanno uno alla volta per persona, e col server molto carico aspettano: chat, alert e storie hanno sempre la precedenza. [vai: effetti]
  en: Heavy uploads go one at a time per person, and wait when the server is very busy: chat, alerts and stories always come first.
  es: Las subidas pesadas van de una en una por persona, y esperan cuando el servidor está muy cargado: el chat, las alertas y las historias siempre van primero.

- [importante] Lo Studio per andare in diretta dal sito, senza OBS, è in beta aperta: in «In diretta», alla voce «Studio Web», premi «Voglio provarlo» ed entri subito. Serve Chrome o Edge su computer. [vai: studio]
  en: The Studio for going live from the site, without OBS, is in open beta: in «Live», under «Web Studio», press «I want to try it» and you are in. It needs Chrome or Edge on a computer.
  es: El Estudio para emitir en directo desde el sitio, sin OBS, está en beta abierta: en «En directo», en «Estudio Web», pulsa «Quiero probarlo» y entras. Necesita Chrome o Edge en un ordenador.
  > In diretta dal sito: la beta è aperta
  > Il video lo fa il tuo computer, il server lo gira a Twitch, YouTube o un server tuo. Se la rete cade, va in onda la tua immagine di riserva. Con OSify, i suoi canali audio entrano da soli nel mixer.
  en> Live from the site: the beta is open
  en> Your computer makes the video, the server passes it on to Twitch, YouTube or your own server. If the network drops, your backup image goes on air. With OSify, its audio channels join the mixer.
  es> En directo desde el sitio: la beta está abierta
  es> Tu ordenador hace el vídeo, el servidor lo pasa a Twitch, YouTube o un servidor tuyo. Si la red cae, sale tu imagen de reserva. Con OSify, sus canales de audio entran solos en el mezclador.

## 2026-10-08

- [importante] Lo scudo ha una sezione sua, Scudo e attacchi: ogni attacco ha il suo rapporto, con grafico, livelli, chi c'era e cosa gli è stato fatto, e ti avviso in privato su Telegram o per mail. [vai: attacchi]
  en: The shield has its own section, Shield & attacks: every attack has its report, with chart, levels, who was there and what was done to them, and I warn you privately on Telegram or by email.
  es: El escudo tiene su sección, Escudo y ataques: cada ataque tiene su informe, con gráfico, niveles, quién estaba y qué se le hizo, y te aviso en privado por Telegram o por correo.
  > Gli attacchi, ognuno col suo rapporto
  > Dopo un attacco restavano centinaia di righe nel registro da rimettere insieme a mano. Ora ogni attacco dice quando è cominciato, quanto è salito, chi c'era e cosa è stato fatto. Se arriva alla soglia che scegli te lo dico in privato, e a fine attacco ti mando il rapporto.
  en> Every attack with its own report
  en> After an attack, hundreds of log rows were left to piece together by hand. Now every attack tells when it started, how high it went, who was there and what was done. If it reaches the threshold you pick I tell you privately, and when it ends I send you the report.
  es> Cada ataque con su informe
  es> Tras un ataque quedaban cientos de filas en el registro que juntar a mano. Ahora cada ataque dice cuándo empezó, hasta dónde subió, quién estaba y qué se hizo. Si llega al umbral que eliges te lo digo en privado, y al terminar te mando el informe.
- Il picco di un attacco ripreso più in basso non si abbassa più, le onde lente si chiamano col loro nome, e un raid grande si scrive nel registro anche con l'avviso in chat spento. [vai: attacchi]
  en: The peak of an attack that resumes lower no longer drops, slow waves are called by their name, and a big raid is written in the log even with the chat notice off.
  es: El pico de un ataque que se reanuda más abajo ya no baja, las olas lentas se llaman por su nombre, y una raid grande se anota en el registro incluso con el aviso en el chat apagado.
- Il registro delle donazioni scaricato in CSV non fa più partire una formula scritta da chi dona, come succedeva aprendolo in un foglio di calcolo. [vai: donazioni]
  en: The donations log downloaded as CSV no longer runs a formula written by a donor, as happened when opening it in a spreadsheet.
  es: El registro de donaciones descargado en CSV ya no ejecuta una fórmula escrita por quien dona, como pasaba al abrirlo en una hoja de cálculo.
- [importante] C'è la scheda I tuoi follower: la lista intera da Twitch, i bot trovati col loro perché, e la pulizia in massa che non tocca mai abbonati, VIP, moderatori e chi è di casa. [vai: follower]
  en: There is the Your followers tab: the full list from Twitch, the bots found with their reason, and a bulk cleanup that never touches subscribers, VIPs, moderators and regulars.
  es: Está la pestaña Tus seguidores: la lista completa de Twitch, los bots encontrados con su porqué, y una limpieza en masa que nunca toca suscriptores, VIP, moderadores ni habituales.
  > La lista intera dei tuoi follower
  > Prima si guardavano solo gli ultimi cento follower, e la pulizia prendeva solo i nomi già noti. Ora leggi tutta la lista, vedi chi è nato e arrivato insieme ad altri, e togli il follow a un gruppo scrivendo il numero: blocco e sblocco, mai un ban.
  en> The full list of your followers
  en> Before, only the last hundred followers were checked, and the cleanup only took names already known. Now you read the whole list, see who was created and arrived together with others, and remove a group by typing the number: block and unblock, never a ban.
  es> La lista completa de tus seguidores
  es> Antes solo se miraban los últimos cien seguidores, y la limpieza solo tomaba nombres ya conocidos. Ahora lees toda la lista, ves quién se creó y llegó junto a otros, y quitas el follow a un grupo escribiendo el número: bloqueo y desbloqueo, nunca un baneo.
- Nel rapporto di un attacco, Sblocca e Sbanna senza i permessi di moderazione dicono dove riconcederli, invece di un errore generico. [vai: attacchi]
  en: In an attack report, Unblock and Unban without moderation permissions tell you where to grant them again, instead of a generic error.
  es: En el informe de un ataque, Desbloquear y Desbanear sin permisos de moderación dicen dónde volver a darlos, en lugar de un error genérico.

## 2026-10-07

- [importante] Dove arrivano anche le tue dirette, quelle di amici e community arrivano in sordina: senza suono, senza locandina e mai fissate su Telegram, senza ruolo chiamato su Discord. [vai: telegram]
  en: Where your streams land too, friends’ and community streams arrive quietly: no sound, no poster and never pinned on Telegram, no role ping on Discord.
  es: Donde también llegan tus directos, los de amigos y comunidad llegan en voz baja: sin sonido, sin cartel y sin fijar en Telegram, sin llamar al rol en Discord.
  > La tua diretta in primo piano
  > Con tanti streamer annunciati il gruppo suonava a ogni diretta, e l'ultimo avviso fissato si prendeva la cima anche mentre eri in onda tu. Ora la notifica che suona e il messaggio in cima sono tuoi. Dove arrivano solo gli altri restano pieni, e la levetta sta accanto alla community.
  en> Your stream comes first
  en> With many streamers announced, the group rang at every stream, and the last pinned alert took the top even while you were live. Now the notification that rings and the message at the top are yours. Where only others land they stay full, and the switch sits next to the community one.
  es> Tu directo en primer plano
  es> Con muchos streamers anunciados, el grupo sonaba con cada directo, y el último aviso fijado se quedaba arriba incluso mientras emitías tú. Ahora la notificación que suena y el mensaje de arriba son tuyos. Donde solo llegan los demás siguen completos, y el interruptor está junto al de la comunidad.
- Nei posti di Telegram e Discord l'ultima spunta di «Di chi» e «Quali avvisi» non si toglie più: prima, togliendole tutte, il posto riceveva tutto. Uno streamer tolto dalla lista resta visibile, segnato. [vai: telegram]
  en: In Telegram and Discord places the last tick of «Whose» and «Which alerts» can no longer be removed: before, removing them all made the place receive everything. A streamer taken off the list stays visible, marked.
  es: En los sitios de Telegram y Discord la última marca de «De quién» y «Qué avisos» ya no se quita: antes, quitándolas todas, el sitio lo recibía todo. Un streamer quitado de la lista sigue visible, marcado.
- Rispondere «non mostrare più» a un piccolo avviso non spegne più gli annunci della community su Discord, e spegnere la community su Telegram la spegne davvero. [vai: telegram]
  en: Answering “don’t show again” to a small notice no longer turns off community announcements on Discord, and turning off the community on Telegram really turns it off.
  es: Responder «no mostrar más» a un pequeño aviso ya no apaga los anuncios de la comunidad en Discord, y apagar la comunidad en Telegram la apaga de verdad.

## 2026-10-04

- L'azione «Timeout in chat» di un modulo, su un messaggio scritto su Kick o YouTube, non va più a Twitch: lì quell'id era un'altra persona. Allo staff il bot dice che lì non lo fa ancora. [vai: moduli]
  en: A module's “Chat timeout” action, on a message written on Kick or YouTube, no longer goes to Twitch: that id was someone else there. The bot tells the staff it does not do it there yet.
  es: La acción «Timeout en el chat» de un módulo, sobre un mensaje escrito en Kick o YouTube, ya no va a Twitch: allí ese id era otra persona. El bot le dice al staff que allí aún no lo hace.
- Su Kick e YouTube il richiamo delle parole vietate esce al massimo una volta ogni trenta secondi, come su Twitch: prima usciva a ogni parola. [vai: regole]
  en: On Kick and YouTube the banned-words reminder goes out at most once every thirty seconds, like on Twitch: before, it went out on every word.
  es: En Kick y YouTube el aviso de las palabras prohibidas sale como mucho una vez cada treinta segundos, como en Twitch: antes salía con cada palabra.
- [importante] Chi chiede di entrare nel tuo gruppo Telegram e aspetta una decisione ora compare nel pannello: con un tasto fai entrare o rifiuti, da qui o dal messaggio in privato. [vai: telegram]
  en: People asking to join your Telegram group and waiting for a decision now show up in the panel: one button lets them in or declines, from here or from the private message.
  es: Quien pide entrar en tu grupo de Telegram y espera una decisión ahora aparece en el panel: con un botón decides si entra o no, desde aquí o desde el mensaje privado.
  > Chi chiede di entrare, lo decidi tu
  > Prima la richiesta restava in coda dentro Telegram e nessuno te lo diceva. Adesso un puntino nel menù e un avviso ti portano all'elenco, e se hai collegato la chat privata del bot arriva anche lì, coi due tasti. Chi aspetta resta fuori dal gruppo e non legge niente.
  en> People asking to join: you decide
  en> Before, the request sat in a queue inside Telegram and nobody told you. Now a dot in the menu and a notice take you to the list, and if you linked the bot's private chat it reaches you there too, with the two buttons. Whoever waits stays outside the group and reads nothing.
  es> Quien pide entrar: decides tú
  es> Antes la solicitud se quedaba en cola dentro de Telegram y nadie te lo decía. Ahora un punto en el menú y un aviso te llevan a la lista, y si vinculaste el chat privado del bot te llega también allí, con los dos botones. Quien espera se queda fuera del grupo y no lee nada.
- Chi aspetta la tua decisione legge che decide chi gestisce il gruppo e che, se entra, il gruppo compare in Telegram: prima gli si prometteva una risposta che col no non arrivava. [vai: telegram]
  en: Whoever waits for your decision reads that whoever runs the group decides and that, if they get in, the group shows up in Telegram: before, they were promised an answer that never came with a no.
  es: Quien espera tu decisión lee que decide quien gestiona el grupo y que, si entra, el grupo aparece en Telegram: antes se le prometía una respuesta que con un no nunca llegaba.
- La privacy ora dice che le richieste che aspettano la tua decisione restano al massimo un mese, e che il messaggio in privato porta il nome di chi chiede. [vai: telegram]
  en: The privacy notice now says that requests waiting for your decision stay at most one month, and that the private message carries the requester's name.
  es: La privacidad ahora dice que las solicitudes que esperan tu decisión se quedan como mucho un mes, y que el mensaje privado lleva el nombre de quien la pide.
- [importante] Se trasmetti anche su Kick, la diretta su Kick entra nel rapporto della serata e nelle statistiche: Twitch e Kick insieme fanno una serata sola. [vai: dirette]
  en: If you also stream on Kick, your Kick stream goes into the evening report and the stats: Twitch and Kick together make one evening.
  es: Si también emites en Kick, tu directo en Kick entra en el informe de la noche y en las estadísticas: Twitch y Kick juntos hacen una sola noche.
  > Twitch e Kick, una serata sola
  > Il picco è quello di tutte e due insieme nello stesso momento, non la somma dei due picchi, e la media pesa ognuna sul suo tempo in onda. Il rapporto, anche su Telegram e per mail, dà pure i numeri di ognuna.
  en> Twitch and Kick, one evening
  en> The peak is both together at the same moment, not the two peaks added up, and the average weighs each one by its time on air. The report, on Telegram and by email too, also gives each one's numbers.
  es> Twitch y Kick, una sola noche
  es> El pico es el de las dos juntas en el mismo momento, no la suma de los dos picos, y la media pesa cada una por su tiempo en antena. El informe, también en Telegram y por correo, da además los números de cada una.
- Il bot guarda da sé ogni due minuti se sei in onda su Kick: un avviso di Kick perso non lascia più la diretta aperta, o chiusa, per sempre. [vai: dirette]
  en: The bot checks on its own every two minutes whether you are live on Kick: a missed Kick notice no longer leaves your stream open, or closed, forever.
  es: El bot mira por su cuenta cada dos minutos si estás en directo en Kick: un aviso de Kick perdido ya no deja tu directo abierto, o cerrado, para siempre.
- Nelle statistiche, con più piattaforme compare «Per piattaforma», e fra le ultime dirette la colonna «Dove». [vai: statistiche]
  en: In the stats, with more than one platform you get “By platform”, and the latest streams get a “Where” column.
  es: En las estadísticas, con más de una plataforma aparece «Por plataforma», y en los últimos directos la columna «Dónde».
- Nella prima pagina di SocialBot compari anche quando sei in onda solo su Kick, col collegamento al tuo canale su Kick. [vai: pagina]
  en: On the SocialBot front page you also show up when you are live only on Kick, with a link to your Kick channel.
  es: En la portada de SocialBot también apareces cuando estás en directo solo en Kick, con el enlace a tu canal de Kick.
- Gli importi delle donazioni in statistiche e rapporti seguono la lingua del pannello: in inglese €42.00, non più 42,00 €. [vai: statistiche]
  en: Donation amounts in stats and reports follow the panel language: in English €42.00, no longer 42,00 €.
  es: Los importes de las donaciones en estadísticas e informes siguen el idioma del panel: en inglés €42.00, ya no 42,00 €.
- [importante] «Prendi da Nightbot», «Prendi da Fossabot» e «Prendi da Moobot»: i comandi del tuo canale arrivano qui senza scaricare niente e senza dare nessuna password. [vai: moduli]
  en: “Fetch from Nightbot”, “Fetch from Fossabot” and “Fetch from Moobot”: your channel's commands come over without downloading anything or giving any password.
  es: «Tráelo de Nightbot», «Tráelo de Fossabot» y «Tráelo de Moobot»: los comandos de tu canal llegan aquí sin descargar nada ni dar ninguna contraseña.
  > Da Nightbot, Fossabot e Moobot, senza chiavi
  > Ogni comando entra con chi poteva usarlo, mai più largo di prima, con le attese, il conto e gli alias. Moobot non dice chi poteva usarli: i suoi comandi sono da rivedere, ed entrano solo per te finché non scegli.
  en> From Nightbot, Fossabot and Moobot, no keys
  en> Each command comes in with who could use it, never wider than before, with its cooldowns, count and aliases. Moobot does not say who could use them: its commands need review and come in for you only until you choose.
  es> Desde Nightbot, Fossabot y Moobot, sin claves
  es> Cada comando entra con quién podía usarlo, nunca más amplio que antes, con sus esperas, su contador y sus alias. Moobot no dice quién podía usarlos: sus comandos son para revisar y entran solo para ti hasta que elijas.
- Dopo «Importa» il pannello dice quanti da rivedere sono rimasti fuori, e se c'erano solo quelli spiega come portarli invece di dire «era già tutto qui». [vai: moduli]
  en: After “Import” the panel says how many to review were left out, and if those were all there was it explains how to bring them over instead of saying “it was all here already”.
  es: Tras «Importar» el panel dice cuántos para revisar se quedaron fuera, y si solo había esos explica cómo traerlos en vez de decir «ya estaba todo aquí».
- Se un comando importato non riesce a entrare, il pannello ora lo dice e dice perché: prima non lo diceva. [vai: moduli]
  en: If an imported command cannot get in, the panel now says so and says why: before, it stayed silent.
  es: Si un comando importado no consigue entrar, el panel ahora lo dice y dice por qué: antes no decía nada.
- La porta del gruppo Telegram ha la sua immagine quando condividi il link: la vedi e la rifai in «Quando condividi il link», come per la pagina link. [vai: telegram]
  en: Your Telegram group door has its own image when you share the link: see it and redo it in “When you share the link”, like your link page.
  es: La puerta de tu grupo de Telegram tiene su imagen cuando compartes el enlace: la ves y la rehaces en «Cuando compartes el enlace», como la página de enlaces.
- Nell'immagine del link di pagina link, donazioni e negozio la scritta in alto segue la lingua del canale: prima «I MIEI LINK» e «SOSTIENIMI» restavano in italiano. [vai: pagina]
  en: In the link image of your link page, donations and shop, the label at the top follows the channel language: before, “I MIEI LINK” and “SOSTIENIMI” stayed in Italian.
  es: En la imagen del enlace de tu página de enlaces, donaciones y tienda, el rótulo de arriba sigue el idioma del canal: antes «I MIEI LINK» y «SOSTIENIMI» se quedaban en italiano.
- [importante] Su Kick ora lavorano anche l'antispam e il timeout dei moduli: concedi la moderazione dalla riga di Kick e il bot toglie lo spam e mette in pausa chi insiste. [vai: regole]
  en: On Kick, antispam and the modules' timeout now work too: grant moderation from the Kick row and the bot removes spam and pauses whoever keeps at it.
  es: En Kick ahora funcionan también el antispam y el timeout de los módulos: concede la moderación desde la fila de Kick y el bot quita el spam y pausa a quien insiste.
  > Antispam e timeout anche su Kick
  > Li concedi con «Concedi la moderazione», nella riga di Kick o nella scheda Chat della moderazione. Su Kick la pausa si conta in minuti, e in chat il bot dice quella data davvero. Il link al tuo canale su Kick non è spam, e lo scudo anti-bot resta su Twitch.
  en> Antispam and timeout on Kick too
  en> You grant them with “Grant moderation”, in the Kick row or in the moderation Chat tab. On Kick a pause counts in minutes, and in chat the bot states the one actually given. A link to your Kick channel is not spam, and the anti-bot shield stays on Twitch.
  es> Antispam y timeout también en Kick
  es> Los concedes con «Concede la moderación», en la fila de Kick o en la pestaña Chat de la moderación. En Kick la pausa se cuenta en minutos, y en el chat el bot dice la que dio de verdad. Un enlace a tu canal de Kick no es spam, y el escudo anti-bot se queda en Twitch.
- Nell'Overlay Studio, togliendo un elemento dai livelli la sua riga si disfa dov'era e le altre restano ferme: prima tutte quelle sotto si ridisegnavano. [vai: alert]
  en: In the Overlay Studio, when you remove an element from the layers its row unravels where it was and the others stay still: before, every row below redrew itself.
  es: En el Overlay Studio, al quitar un elemento de las capas su fila se deshace donde estaba y las demás se quedan quietas: antes, todas las de debajo se redibujaban.
- I follow e gli abbonamenti di Kick ora contano nel rapporto della serata e nelle statistiche: prima entrava solo la diretta. [vai: statistiche]
  en: Kick follows and subscriptions now count in the evening report and the stats: before, only the stream itself got in.
  es: Los follows y las suscripciones de Kick ahora cuentan en el informe de la noche y en las estadísticas: antes solo entraba el directo.
- I moduli con «Un evento del canale» scattano anche per i follow e gli abbonamenti di Kick, rispondono nella chat di Kick e rispettano «Su quali piattaforme». [vai: moduli]
  en: Modules on “A channel event” now also fire for Kick follows and subscriptions, answer in the Kick chat and respect “On which platforms”.
  es: Los módulos con «Un evento del canal» también saltan con los follows y las suscripciones de Kick, responden en el chat de Kick y respetan «En qué plataformas».
- Su Kick chi torna a seguirti dopo mesi riceve il bentornato, come su Twitch, e un follow ripetuto non conta come nuovo. [vai: moduli]
  en: On Kick, someone who follows you again after months gets a welcome back, like on Twitch, and a repeated follow doesn't count as new.
  es: En Kick, quien vuelve a seguirte tras meses recibe la bienvenida de vuelta, como en Twitch, y un follow repetido no cuenta como nuevo.
- Quando cambi titolo o categoria su Kick, il bot lo sa subito e non dopo due minuti. [vai: dirette]
  en: When you change your title or category on Kick, the bot knows right away, not two minutes later.
  es: Cuando cambias el título o la categoría en Kick, el bot lo sabe al momento y no dos minutos después.
- Il rapporto della serata e le statistiche contano una volta sola gli abbonamenti regalati su Twitch: prima tre regali ne dicevano sei. [vai: statistiche]
  en: The evening report and the stats now count gifted subs on Twitch only once: before, three gifts showed up as six.
  es: El informe de la noche y las estadísticas cuentan una sola vez las suscripciones regaladas en Twitch: antes, tres regalos aparecían como seis.
- L'avviso delle donazioni si riapre com'era salvato: prima si mostrava spento e vuoto, e salvare un altro avviso lo spegneva davvero. [vai: alert]
  en: The donation alert reopens as you saved it: before, it showed up off and empty, and saving another alert turned it off for real.
  es: El aviso de donaciones se vuelve a abrir como lo guardaste: antes aparecía apagado y vacío, y guardar otro aviso lo apagaba de verdad.
- [importante] I Kicks di Kick hanno il loro avviso, i loro effetti, l'esplosione sul muro delle emote e un evento per i moduli, e il bot ringrazia in chat. [vai: alert]
  en: Kick's Kicks get their own alert, their own effects, an emote wall explosion and a module event, and the bot says thanks in chat.
  es: Los Kicks de Kick tienen su aviso, sus efectos, la explosión en el muro de emotes y un evento para los módulos, y el bot da las gracias en el chat.
  > I Kicks di Kick, al loro posto
  > Hanno un nome e un conto loro: non si sommano mai ai Bit. Il rapporto della serata dice quanti ne sono arrivati e chi ne ha regalati di più, e chi li manda in anonimo resta anonimo.
  en> Kick's Kicks, in their own place
  en> They have their own name and their own count: they are never added to Bits. The evening report says how many came in and who gifted the most, and anyone sending them anonymously stays anonymous.
  es> Los Kicks de Kick, en su sitio
  es> Tienen su nombre y su cuenta: nunca se suman a los Bits. El informe de la noche dice cuántos llegaron y quién regaló más, y quien los manda en anónimo sigue en anónimo.
- Nella carta del rapporto del pannello compaiono anche i Bit della serata, come nella mail e su Telegram. [vai: statistiche]
  en: The report card in the panel now also shows the evening's Bits, like the email and Telegram do.
  es: La tarjeta del informe en el panel ahora también muestra los Bits de la noche, como el correo y Telegram.
- [importante] Su Kick cambi titolo e categoria come su Twitch: con !titolo e !categoria nella chat di Kick, a voce e dal privato Telegram. [vai: account]
  en: On Kick you change title and category like on Twitch: with !titolo and !categoria in the Kick chat, by voice and from the private Telegram chat.
  es: En Kick cambias el título y la categoría como en Twitch: con !titolo y !categoria en el chat de Kick, por voz y desde el privado de Telegram.
  > Titolo e categoria anche su Kick
  > Prima si cambiavano solo su Twitch. Adesso un comando scritto nella chat di Kick cambia Kick, e la voce e Telegram cambiano la piattaforma del tuo canale. Se Kick era già collegato, premi «Aggiorna i permessi di Kick» sulla riga di Kick.
  en> Title and category on Kick too
  en> Before, they only changed on Twitch. Now a command typed in the Kick chat changes Kick, and voice and Telegram change your channel's platform. If Kick was already connected, press “Update Kick permissions” on the Kick row.
  es> Título y categoría también en Kick
  es> Antes solo se cambiaban en Twitch. Ahora un comando escrito en el chat de Kick cambia Kick, y la voz y Telegram cambian la plataforma de tu canal. Si Kick ya estaba conectado, pulsa «Actualiza los permisos de Kick» en la fila de Kick.
- Su un canale Kick la scheda dei comandi a voce non chiede più il permesso di Twitch: dice Kick, con il tasto per il permesso giusto. [vai: ascolto]
  en: On a Kick channel the voice commands tab no longer asks for Twitch's permission: it says Kick, with the button for the right permission.
  es: En un canal de Kick la pestaña de comandos por voz ya no pide el permiso de Twitch: dice Kick, con el botón para el permiso correcto.
- Su Kick la moderazione, il titolo e la categoria restano concessi anche quando Kick rinnova l'accesso del bot: non serve ricollegare. [vai: account]
  en: On Kick, moderation, title and category stay granted even when Kick renews the bot's access: no need to reconnect.
  es: En Kick la moderación, el título y la categoría siguen concedidos aunque Kick renueve el acceso del bot: no hace falta volver a conectar.
- Su un canale Kick i timer parlano nella chat di Kick, e così penitenze, contatori e tutto quello che il bot dice da solo; $titolo, $gioco e $uptime dicono la diretta su Kick. [vai: moduli]
  en: On a Kick channel, timers speak in the Kick chat, and so do penances, counters and everything the bot says on its own; $titolo, $gioco and $uptime show the Kick stream.
  es: En un canal de Kick los temporizadores hablan en el chat de Kick, y también las penitencias, los contadores y todo lo que el bot dice por su cuenta; $titolo, $gioco y $uptime dicen el directo en Kick.
- Se Kick manda due volte lo stesso evento, il bot lo conta e ci risponde una volta sola. [vai: account]
  en: If Kick sends the same event twice, the bot counts it and replies to it only once.
  es: Si Kick manda dos veces el mismo evento, el bot lo cuenta y le responde una sola vez.
- [importante] I premi del canale funzionano anche su Kick: avvisi ed effetti, richieste musicali, penitenze, contatori e muro delle emote, creati e scelti dal pannello. [vai: effetti]
  en: Channel rewards now work on Kick too: alerts and effects, song requests, penances, counters and the emote wall, created and picked from the panel.
  es: Las recompensas del canal funcionan también en Kick: avisos y efectos, peticiones musicales, penitencias, contadores y el muro de emotes, creados y elegidos desde el panel.
  > I premi del canale anche su Kick
  > Quando qualcuno riscatta un premio su Kick, il bot fa quello che hai scelto e risponde nella chat di Kick. Se Kick era già collegato, premi «Aggiorna i permessi di Kick» sulla riga di Kick. Se trasmetti anche su Twitch, nei tuoi elenchi trovi i premi di tutte e due.
  en> Channel rewards on Kick too
  en> When someone redeems a reward on Kick, the bot does what you picked and replies in the Kick chat. If Kick was already connected, press “Update Kick permissions” on the Kick row. If you also stream on Twitch, your lists show the rewards from both.
  es> Las recompensas del canal también en Kick
  es> Cuando alguien canjea una recompensa en Kick, el bot hace lo que elegiste y responde en el chat de Kick. Si Kick ya estaba conectado, pulsa «Actualiza los permisos de Kick» en la fila de Kick. Si también emites en Twitch, en tus listas encuentras las recompensas de las dos.
- «Momenti salienti» e «Effetti dai gesti» portano l'etichetta «Ci stiamo lavorando»: funzionano, ma sono parti secondarie che possono ancora cambiare. [vai: ascolto]
  en: “Highlights” and “Effects from gestures” carry the “We’re working on it” label: they work, but they are secondary parts that may still change.
  es: «Momentos destacados» y «Efectos por gestos» llevan la etiqueta «Estamos trabajando en ello»: funcionan, pero son partes secundarias que todavía pueden cambiar.
- Nella carta «Effetti dai gesti» i nomi dei gesti e delle espressioni si leggono anche in inglese e in spagnolo. [vai: effetti]
  en: In the “Effects from gestures” card, gesture and expression names now show in English and Spanish too.
  es: En la tarjeta «Efectos por gestos» los nombres de los gestos y de las expresiones se leen también en inglés y en español.
- [importante] Se trasmetti su Twitch e Kick insieme, timer, voce e Telegram cambiano titolo e categoria su tutte e due; !titolo e !categoria cambiano la piattaforma della chat in cui li scrivi. [vai: ascolto]
  en: If you stream on Twitch and Kick together, timers, voice and Telegram change title and category on both; !titolo and !categoria change the platform of the chat you type them in.
  es: Si emites en Twitch y Kick a la vez, los temporizadores, la voz y Telegram cambian el título y la categoría en las dos; !titolo y !categoria cambian la plataforma del chat donde los escribes.
  > Titolo e categoria su Twitch e Kick insieme
  > Con Kick collegato a un canale di Twitch, quello che non scrivi in chat vale per tutte e due: la categoria si cerca fra i nomi di ciascuna, e se una dice di no l'altra cambia lo stesso. Il bot ti dice dove è riuscito.
  en> Title and category on Twitch and Kick together
  en> With Kick connected to a Twitch channel, what you don't type in chat applies to both: the category is looked up among each one's names, and if one says no the other still changes. The bot tells you where it worked.
  es> Título y categoría en Twitch y Kick a la vez
  es> Con Kick conectado a un canal de Twitch, lo que no escribes en el chat vale para las dos: la categoría se busca entre los nombres de cada una, y si una dice que no, la otra cambia igual. El bot te dice dónde funcionó.
- [importante] Su Kick contano anche le ore guardate, le monete di presenza e le presenze alla diretta: lì conta chi scrive, e un messaggio vale dieci minuti. [vai: giochi]
  en: On Kick, watch time, presence coins and stream attendance count too: there, whoever chats counts, and one message is worth ten minutes.
  es: En Kick también cuentan las horas vistas, las monedas de presencia y las asistencias al directo: allí cuenta quien escribe, y un mensaje vale diez minutos.
  > Ore guardate e presenze anche su Kick
  > Kick non dice chi guarda in silenzio, quindi lì conta chi scrive. Se trasmetti su Twitch e Kick insieme la serata è una sola: chi ha lo stesso nome sulle due conta una volta, e i traguardi si leggono in tutte e due le chat.
  en> Watch time and attendance on Kick too
  en> Kick doesn't say who watches silently, so there whoever chats counts. If you stream on Twitch and Kick together it's one evening: anyone with the same name on both counts once, and milestones show up in both chats.
  es> Horas vistas y asistencias también en Kick
  es> Kick no dice quién mira en silencio, así que allí cuenta quien escribe. Si emites en Twitch y Kick a la vez la noche es una sola: quien tiene el mismo nombre en las dos cuenta una vez, y los logros se leen en los dos chats.
- In «Le frasi del bot» quattro tasti mettono lo stesso modo a tutti i momenti insieme (le nostre, le nostre e le tue, solo le tue, spento): poi rifinisci un momento alla volta. [vai: personalita]
  en: In “The bot’s lines” four buttons set the same mode for every moment at once (ours, ours and yours, only yours, off): then you fine-tune one moment at a time.
  es: En «Las frases del bot» cuatro botones ponen el mismo modo a todos los momentos a la vez (las nuestras, las nuestras y las tuyas, solo las tuyas, apagado): luego ajustas un momento cada vez.
- Le etichette sopra i gruppi di scelte, nel pannello, si leggono come le altre etichette dei campi. [vai: personalita]
  en: The labels above groups of choices in the panel now read like the other field labels.
  es: Las etiquetas sobre los grupos de opciones del panel se leen ahora como las demás etiquetas de los campos.
- Il riquadro «Modifiche non salvate» non si confonde più quando apri una parte dopo aver cambiato qualcosa: rimettendo com'era si spegne, e «Annulla» rimette tutto senza ricaricare la pagina. [vai: personalita]
  en: The “Unsaved changes” box no longer gets confused when you open a section after changing something: putting things back turns it off, and “Discard” restores everything without reloading the page.
  es: El recuadro «Cambios sin guardar» ya no se confunde cuando abres una parte después de cambiar algo: al dejarlo como estaba se apaga, y «Descartar» lo devuelve todo sin recargar la página.
- «Per tutti i momenti» mette in ogni momento la scelta che vale davvero: dove non hai frasi tue resta «Le nostre», e la carta non risulta da salvare per niente. [vai: personalita]
  en: “For every moment” gives each moment the choice that really applies: where you have no lines of your own it stays “Ours”, and the card no longer shows as unsaved for nothing.
  es: «Para todos los momentos» pone en cada momento la opción que vale de verdad: donde no tienes frases tuyas se queda «Las nuestras», y la tarjeta ya no aparece sin guardar por nada.
- [importante] I premi a punti canale che durano hanno un tempo vero: il bot lo fa partire, lo dice in chat, lo mostra sull'overlay e lo chiude da solo. [vai: effetti]
  en: Channel-point rewards that last now have a real timer: the bot starts it, says so in chat, shows it on the overlay and ends it by itself.
  es: Las recompensas de puntos de canal que duran tienen ahora un tiempo de verdad: el bot lo pone en marcha, lo dice en el chat, lo muestra en el overlay y lo cierra solo.
  > I premi a punti canale a tempo
  > Il tempo lo legge dal nome del premio, anche per quelli che hai già. Nella carta «Premi a tempo» lo cambi e scegli cosa dura: su Twitch anche la chat in solo emote o il VIP. Se non si può fare, i punti tornano.
  en> Timed channel-point rewards
  en> It reads the time from the reward name, for the rewards you already have too. In the “Timed rewards” card you change it and choose what lasts: on Twitch even emote-only chat or VIP. If it can't happen, the points go back.
  es> Las recompensas de puntos de canal con tiempo
  es> Lee el tiempo del nombre de la recompensa, también de las que ya tienes. En la tarjeta «Recompensas con tiempo» lo cambias y eliges qué dura: en Twitch también el chat en solo emotes o el VIP. Si no se puede, los puntos vuelven.
- Il pezzo «Premi a tempo» dell'Overlay Studio mostra i premi che durano mentre corrono: il nome, quanto manca, una barra e chi li ha riscattati. Ci sono anche le modalità della chat accese a tempo da un mod. [vai: alert]
  en: The “Timed rewards” piece in the Overlay Studio shows the lasting rewards while they run: the name, the time left, a bar and who redeemed them. Chat modes a mod turned on for a time show up too.
  es: La pieza «Recompensas con tiempo» del Overlay Studio muestra las recompensas que duran mientras corren: nombre, cuánto falta, una barra y quién las canjeó. También salen los modos del chat que un mod activó con tiempo.
- In chat chiunque scrive !tempi e sa quali premi a tempo stanno correndo e quanto manca; un mod li ferma con !tempi stop. [vai: moduli]
  en: In chat anyone can type !tempi to see which timed rewards are running and how long is left; a mod ends them with !tempi stop.
  es: En el chat cualquiera escribe !tempi y sabe qué recompensas con tiempo están corriendo y cuánto falta; un mod las para con !tempi stop.
- Nei Moduli c'è l'evento «Finisce il tempo di un premio», con $premio e $user, per far partire qualcosa quando il tempo di un premio finisce. [vai: moduli]
  en: Modules have a new “A timed reward runs out” event, with $premio and $user, to trigger something when a reward's time ends.
  es: En los Módulos está el evento «Termina el tiempo de una recompensa», con $premio y $user, para lanzar algo cuando termina el tiempo de una recompensa.
- Una penitenza riscattata con un premio che dice un tempo nel nome dura quel tempo, invece della durata scelta nella scheda delle penitenze. [vai: penitenze]
  en: A penance redeemed with a reward that says a time in its name lasts that long, instead of the duration set in the penances tab.
  es: Una penitencia canjeada con una recompensa que dice un tiempo en el nombre dura ese tiempo, en lugar de la duración elegida en la pestaña de penitencias.
- Il player di Spotify sull'overlay non si blocca più su una canzone: una risposta che non arriva scade, la barra non torna indietro e a fine brano il prossimo arriva subito. [vai: alert]
  en: The Spotify player on the overlay no longer gets stuck on a song: a reply that never comes times out, the bar never jumps back and the next song shows up right when one ends.
  es: El reproductor de Spotify del overlay ya no se queda atascado en una canción: una respuesta que no llega caduca, la barra no vuelve atrás y al terminar un tema el siguiente llega enseguida.
- Le scelte del muro delle emote ora restano: toccare un campo nello Studio poteva spegnere le sue emote, e i muri rotti così si riparano da soli. [vai: alert]
  en: Emote wall choices now stick: touching one field in the Studio could switch its emotes off, and walls broken that way repair themselves.
  es: Las opciones del muro de emotes ahora se quedan: tocar un campo en el Studio podía apagar sus emotes, y los muros rotos así se reparan solos.
- Boss, arena delle emote, testo a schermo e nome del comando ora mostrano nello Studio le scelte salvate: prima, dopo un ricaricamento, un salvataggio rimetteva quelle di serie. [vai: alert]
  en: The boss, emote arena, on-screen text and command name now show their saved choices in the Studio: before, after a reload, a save put the defaults back.
  es: El jefe, la arena de emotes, el texto en pantalla y el nombre del comando ahora muestran en el Studio sus opciones guardadas: antes, tras recargar, guardar volvía a las de serie.
- Il muro delle emote ha più scelte: opacità, emote che ruotano o no, grandezza delle esplosioni, quanto cresce una combo e il suo contatore. Sotto la grandezza leggi quanto misurano davvero. [vai: alert]
  en: The emote wall has more choices: opacity, spinning or not, explosion size, how much a combo grows and its counter. Under the size you read how big emotes really are.
  es: El muro de emotes tiene más opciones: opacidad, emotes que giran o no, tamaño de las explosiones, cuánto crece un combo y su contador. Bajo el tamaño lees cuánto miden de verdad.
- Sul muro le emote delle combo non restano più piantate sulla scena, e ogni emote usa l'immagine della misura giusta: grande, resta nitida. [vai: alert]
  en: On the wall, combo emotes no longer stay stuck on the scene, and every emote uses the right image size: big ones stay sharp.
  es: En el muro, los emotes de los combos ya no se quedan clavados en la escena, y cada emote usa la imagen del tamaño justo: los grandes se ven nítidos.
- Il conto alla pubblicità non sparisce più all'inizio della pausa: tornava trasparente. E segue subito un rinvio, o la prossima pausa dopo un errore di Twitch. [vai: alert]
  en: The ad countdown no longer vanishes when the break starts: it came back transparent. It also follows a snooze right away, and the next break after a Twitch error.
  es: La cuenta a la publicidad ya no desaparece al empezar la pausa: volvía transparente. Y sigue enseguida un aplazamiento, o la próxima pausa tras un error de Twitch.
- Il timer dell'overlay: «Ferma» lo toglie davvero dalla scena, e «Parte da solo» parte una volta quando apri l'overlay, non a ogni ricollegamento. [vai: alert]
  en: The overlay timer: “Stop” really takes it off the scene, and “Starts by itself” starts once when you open the overlay, not on every reconnection.
  es: El temporizador del overlay: «Parar» lo quita de verdad de la escena, y «Arranca solo» arranca una vez al abrir el overlay, no en cada reconexión.
- Riaprendo l'overlay, o quando la linea torna, contatori, boss, penitenze e arena si rivedono come sono, e quelli finiti nel frattempo se ne vanno da soli. [vai: alert]
  en: When you reopen the overlay, or the connection comes back, counters, boss, penalties and arena show up as they are, and those that ended meanwhile leave on their own.
  es: Al reabrir el overlay, o al volver la conexión, contadores, jefe, penitencias y arena se ven como están, y los que terminaron mientras tanto se van solos.
- I conti dell'overlay (timer, pubblicità, premi a tempo, treno, penitenze) seguono l'ora del server: sono giusti anche col computer di OBS avanti o indietro. [vai: alert]
  en: Overlay countdowns (timer, ads, timed rewards, train, penalties) follow the server clock: they are right even if the OBS computer clock is ahead or behind.
  es: Las cuentas del overlay (temporizador, publicidad, premios con tiempo, tren, penitencias) siguen la hora del servidor: son exactas aunque el reloj del PC de OBS vaya mal.
- Un alert o un suono a volume zero ora è muto: prima suonava al massimo. Spegnendo alert, effetti o chat in un overlay, quello che era in coda non esce più. [vai: alert]
  en: An alert or sound at zero volume is now silent: before, it played at full volume. Turning off alerts, effects or chat in an overlay, what was queued no longer shows up.
  es: Una alerta o un sonido a volumen cero ahora está en silencio: antes sonaba al máximo. Al apagar alertas, efectos o chat en un overlay, lo que estaba en cola ya no sale.
- Un follow rimasto in coda per minuti non esce più in ritardo, un nome lunghissimo va a capo dentro l'alert e una raffica di comandi o scritte non riempie lo schermo. [vai: alert]
  en: A follow stuck in the queue for minutes no longer shows up late, a very long name wraps inside the alert, and a burst of commands or texts does not fill the screen.
  es: Un follow que lleva minutos en cola ya no sale tarde, un nombre larguísimo se ajusta dentro de la alerta y una ráfaga de comandos o textos no llena la pantalla.
- Un abbonamento, un follow o dei bit non danno più un alert doppio quando Twitch rimanda lo stesso evento, e non si perdono quando Twitch sposta la connessione. [vai: alert]
  en: A sub, follow or bits no longer give a double alert when Twitch resends the same event, and they are not lost when Twitch moves the connection.
  es: Una suscripción, un follow o unos bits ya no dan una alerta doble cuando Twitch reenvía el mismo evento, y no se pierden cuando Twitch mueve la conexión.
- Un timer appena fermato, un boss appena battuto o un contatore appena cambiato non tornano più indietro quando l'overlay rilegge le sue scelte nello stesso istante. [vai: alert]
  en: A timer you just stopped, a boss just defeated or a counter just changed no longer jump back when the overlay reloads its settings at that same moment.
  es: Un temporizador recién parado, un jefe recién vencido o un contador recién cambiado ya no vuelven atrás cuando el overlay recarga sus opciones en ese mismo momento.
- [importante] In regia «Manda pubblicità» ha anche un «quando»: adesso, o fra 30 secondi, 1, 2 o 5 minuti. Con l'anticipo l'overlay conta fino alla partenza e la chat riceve l'avviso. [vai: regia]
  en: In the control room, “Run an ad” now also has a “when”: now, or in 30 seconds, 1, 2 or 5 minutes. With a delay, the overlay counts down to it and chat gets the heads-up.
  es: En la realización, «Lanzar anuncio» ahora también tiene un «cuándo»: ahora, o en 30 segundos, 1, 2 o 5 minutos. Con antelación, el overlay cuenta hasta la salida y el chat recibe el aviso.
  > Programma la pubblicità, con il conto in scena
  > Sapere quando parte la pausa ti lascia chiudere il discorso e salutare la chat. Chi guarda vede il conto alla rovescia, e puoi annullarla fino all'ultimo secondo.
  en> Schedule an ad, with the countdown on stage
  en> Knowing when the break starts lets you wrap up and say goodbye to chat. Viewers see the countdown, and you can cancel it until the last second.
  es> Programa el anuncio, con la cuenta en pantalla
  es> Saber cuándo empieza la pausa te deja cerrar lo que dices y despedirte del chat. Quien mira ve la cuenta atrás, y puedes cancelarlo hasta el último segundo.
- Una pubblicità mandata dalla regia si conta e si annuncia subito, senza aspettare Twitch, e una volta sola. Se non parte, la regia dice il perché vero invece di «devi essere in diretta» per tutto. [vai: regia]
  en: An ad run from the control room is counted and announced right away, without waiting for Twitch, and only once. If it does not start, the control room gives the real reason instead of “you must be live” for everything.
  es: Un anuncio lanzado desde la realización se cuenta y se anuncia enseguida, sin esperar a Twitch, y una sola vez. Si no empieza, la realización da el motivo real en vez de «tienes que estar en directo» para todo.
- [importante] Durante un attacco di follow-bot i follow non fanno più partire alert, suoni, effetti, ringraziamenti, muro e moduli, e non gonfiano obiettivi e rapporto. Si sceglie nello scudo. [vai: scudo]
  en: During a follow-bot attack, follows no longer trigger alerts, sounds, effects, thank-yous, the emote wall or modules, and do not inflate goals or the report. You choose it in the shield.
  es: Durante un ataque de follow-bots, los follows ya no lanzan alertas, sonidos, efectos, agradecimientos, muro ni módulos, y no inflan objetivos ni informe. Se elige en el escudo.
  > Sotto attacco, niente festa ai bot
  > Un'ondata di follow-bot erano centinaia di nomi finti, spesso insulti, sullo schermo e in chat. Ora li vede solo lo scudo, e quelli già in fila si buttano. Il prezzo: in quei minuti anche chi segue davvero non ha il suo alert.
  en> Under attack, no party for the bots
  en> A follow-bot wave meant hundreds of fake names, often insults, on screen and in chat. Now only the shield sees them, and the ones already queued are dropped. The cost: in those minutes, even real followers get no alert.
  es> Bajo ataque, nada de fiesta para los bots
  es> Una oleada de follow-bots eran cientos de nombres falsos, a menudo insultos, en pantalla y en el chat. Ahora solo los ve el escudo, y los que ya estaban en cola se descartan. El precio: en esos minutos ni quien sigue de verdad tiene su alerta.

## 2026-10-03

- [importante] Negli effetti pronti, al posto dei coriandoli, delle stelle o delle scintille puoi mettere immagini, GIF ed emote di Twitch o 7TV. Il moto resta quello dell'effetto. [vai: effetti]
  en: In ready-made effects, instead of the confetti, stars or sparks you can use images, GIFs and Twitch or 7TV emotes. The motion stays the effect's own.
  es: En los efectos listos, en lugar del confeti, las estrellas o las chispas puedes poner imágenes, GIF y emotes de Twitch o 7TV. El movimiento sigue siendo el del efecto.
  > I tuoi pezzi negli effetti pronti
  > Le stelle possono diventare le tue emote, i coriandoli il tuo logo, le scintille dei fuochi una GIF. Le animate si muovono anche dentro l'effetto, ognuna col suo ritmo, e vale anche per gli effetti degli eventi.
  en> Your own pieces in ready-made effects
  en> Stars can become your emotes, confetti your logo, firework sparks a GIF. Animated ones keep moving inside the effect, each at its own pace, and it works for event effects too.
  es> Tus piezas en los efectos listos
  es> Las estrellas pueden ser tus emotes, el confeti tu logo, las chispas de los fuegos un GIF. Los animados también se mueven dentro del efecto, cada uno a su ritmo, y vale también para los efectos de los eventos.
- Ogni effetto pronto ha la sua «Grandezza», da 25% a 300%, e i coriandoli possono partire dall'alto, a pioggia, o dal centro, in un colpo. [vai: effetti]
  en: Every ready-made effect has its own “Size”, from 25% to 300%, and confetti can start from the top, like rain, or from the center, in one burst.
  es: Cada efecto listo tiene su «Tamaño», de 25% a 300%, y el confeti puede salir desde arriba, como lluvia, o desde el centro, de golpe.
- Il suono di un effetto pronto, anche in un livello degli eventi, si carica lì con «Carica un suono tuo» o si prende dalla libreria. [vai: effetti]
  en: The sound of a ready-made effect, also in an event level, is uploaded right there with “Upload your own sound” or taken from the library.
  es: El sonido de un efecto listo, también en un nivel de los eventos, se sube ahí con «Sube un sonido tuyo» o se toma de la biblioteca.
- Dovunque scegli un effetto, nei premi a punti canale, nelle offerte delle donazioni, nei comandi e nei gesti della webcam, c'è il tasto della libreria per caricarlo lì. [vai: effetti]
  en: Wherever you choose an effect, in channel-point rewards, donation offers, commands and webcam gestures, there is the library button to upload it right there.
  es: Dondequiera que eliges un efecto, en las recompensas de puntos de canal, las ofertas de donaciones, los comandos y los gestos de la webcam, está el botón de la biblioteca para subirlo ahí.
- Nello Studio, in inglese e in spagnolo, il gruppo dei suoni che hai caricato ha il suo nome tradotto. [vai: alert]
  en: In the Studio, in English and Spanish, the group of sounds you uploaded now has its translated name.
  es: En el Estudio, en inglés y español, el grupo de sonidos que subiste ya tiene su nombre traducido.
- Il riquadro «Modifiche non salvate» dice in quale carta hai cambiato qualcosa e sparisce se rimetti a mano com'era; carta e campi cambiati hanno il bordo ambra. [vai: stato]
  en: The “Unsaved changes” box tells you which card you changed and goes away if you put things back by hand; the changed card and fields get an amber border.
  es: El recuadro «Cambios sin guardar» dice en qué tarjeta cambiaste algo y desaparece si lo dejas como estaba; la tarjeta y los campos cambiados tienen borde ámbar.
- Uscendo con qualcosa da salvare, la finestra elenca carte e campi cambiati: «Resta qui» ti porta al primo, «Salva ed esci» esce solo se il salvataggio è andato. [vai: stato]
  en: Leaving with something unsaved, the dialog lists the changed cards and fields: “Stay here” takes you to the first one, “Save and leave” only leaves if saving worked.
  es: Al salir con algo sin guardar, la ventana enumera tarjetas y campos cambiados: «Quedarme aquí» te lleva al primero, «Guardar y salir» solo sale si se guardó.
- Salvando una carta, le altre restano segnalate; e un salvataggio che non va lascia la carta da salvare, invece di farla sembrare salvata. [vai: stato]
  en: Saving one card keeps the others flagged, and a save that fails leaves the card unsaved instead of making it look saved.
  es: Al guardar una tarjeta, las demás siguen marcadas, y un guardado que falla deja la tarjeta pendiente en vez de hacerla parecer guardada.
- Le spunte che si salvano da sole, come l'interruttore del bot, non risultano più da salvare, e salvare «Personalità» non cancella le frasi del bot ancora da salvare. [vai: personalita]
  en: Switches that save on their own, like the bot switch, no longer show as unsaved, and saving “Personality” no longer wipes unsaved bot phrases.
  es: Los interruptores que se guardan solos, como el del bot, ya no salen como pendientes, y guardar «Personalidad» ya no borra las frases del bot sin guardar.
- «Annulla» nel riquadro rimette com'era anche Grafiche, Pannelli e Kit; cambiare articolo del negozio, modulo o effetto da modificare chiede prima, se resta qualcosa da salvare. [vai: stato]
  en: “Discard” in the box now also restores Graphics, Panels and Media kit; switching to another shop item, module or effect to edit asks first if something is unsaved.
  es: «Descartar» en el recuadro también devuelve Gráficas, Paneles y Media kit a como estaban; cambiar de artículo, módulo o efecto a editar pregunta antes si queda algo sin guardar.
- Nei Pannelli di Twitch aggiungere, spostare o togliere un pannello, e nel QR su misura i tasti di forma e i colori pronti, ora accendono il riquadro: prima si usciva senza avviso. [vai: pannelli]
  en: In Twitch Panels adding, moving or removing a panel, and in the custom QR the shape buttons and ready-made colors, now show the box: before, you left without a warning.
  es: En los Paneles de Twitch añadir, mover o quitar un panel, y en el QR a medida los botones de forma y los colores listos, ahora muestran el recuadro: antes salías sin aviso.
- Obiettivi e cartelli dello Studio si salvano da soli anche quando ne aggiungi o ne togli uno, come per ogni altro cambiamento. [vai: alert]
  en: Studio goals and signs now also save on their own when you add or remove one, like every other change.
  es: Los objetivos y carteles del Estudio también se guardan solos cuando añades o quitas uno, como cualquier otro cambio.
- [importante] «Emote e badge» prepara anche le emote animate: da una GIF, un WebP, un APNG o un pezzo di video escono le GIF per Twitch, 7TV e Discord, già nelle loro regole. [vai: misure]
  en: “Emotes and badges” now prepares animated emotes too: from a GIF, a WebP, an APNG or a piece of video you get GIFs for Twitch, 7TV and Discord, already within their rules.
  es: «Emotes y badges» prepara también los emotes animados: de un GIF, un WebP, un APNG o un trozo de vídeo salen los GIF para Twitch, 7TV y Discord, ya dentro de sus reglas.
  > Emote animate pronte da caricare
  > Twitch vuole al massimo 60 fotogrammi e 512 KB per misura: li teniamo noi, e il giro dura uguale. Scegli il fotogramma fermo, quello che si vede quando l'emote non si muove, e se lampeggia troppo te lo diciamo.
  en> Animated emotes ready to upload
  en> Twitch wants at most 60 frames and 512 KB per size: we keep to that, and the loop lasts the same. You pick the still frame, the one shown when the emote is not moving, and if it flashes too much we tell you.
  es> Emotes animados listos para subir
  es> Twitch quiere como máximo 60 fotogramas y 512 KB por tamaño: lo cumplimos nosotros, y la vuelta dura lo mismo. Eliges el fotograma fijo, el que se ve cuando el emote no se mueve, y si parpadea demasiado te lo decimos.
- In «Emote e badge» ci sono anche l'emote di 7TV e l'emoji di Discord, a 128 pixel, provate in chat sui loro colori. [vai: misure]
  en: “Emotes and badges” also has the 7TV emote and the Discord emoji, at 128 pixels, tried out in chat on their own colors.
  es: En «Emotes y badges» también están el emote de 7TV y el emoji de Discord, a 128 píxeles, probados en el chat con sus colores.
- La pagina «Qui non c'è un negozio» si legge in ordine: prima cosa succede, poi cosa fare (chiedere in chat); chi il negozio ce l'ha trova un riquadro suo col tasto per aprirlo. [vai: negozio]
  en: The “There’s no shop here” page reads in order: first what happened, then what to do (ask in chat); whoever owns the shop gets a box of their own with the button to open it.
  es: La página «Aquí no hay ninguna tienda» se lee en orden: primero qué pasa, luego qué hacer (preguntar en el chat); quien tiene la tienda encuentra un recuadro propio con el botón para abrirla.
- [importante] Ogni pannello di Twitch può aprire una pagina sua, che prepari con lo stesso editor della pagina link: il link del pannello lo scriviamo noi, e porta lì. [vai: pannelli]
  en: Every Twitch panel can open a page of its own, which you prepare with the same editor as the link page: we write the panel's link for you, and it leads there.
  es: Cada panel de Twitch puede abrir una página propia, que preparas con el mismo editor de la página de enlaces: el enlace del panel lo escribimos nosotros, y lleva ahí.
  > Un pannello con una pagina dentro
  > Nel pannello stanno un titolo e poche righe; dietro il clic ci sta il resto. La pagina nasce piena di quello che il pannello promette, e programma e comandi si leggono quando la apri: cambi la settimana e la pagina è già giusta.
  en> A panel with a page inside
  en> A panel holds a title and a few lines; the rest fits behind the click. The page starts filled with what the panel promises, and schedule and commands are read when it opens: change your week and the page is already right.
  es> Un panel con una página dentro
  es> En el panel caben un título y pocas líneas; detrás del clic cabe el resto. La página nace llena de lo que el panel promete, y el horario y los comandos se leen al abrirla: cambias la semana y la página ya está bien.
- Nei Pannelli di Twitch c'è il tema «I miei colori», sempre leggibile; ogni pannello può avere un sottotitolo, e una freccina segna quelli che portano da qualche parte. [vai: pannelli]
  en: Twitch Panels now have the “My colors” theme, always readable; each panel can have a subtitle, and a small arrow marks the ones that lead somewhere.
  es: Los Paneles de Twitch tienen el tema «Mis colores», siempre legible; cada panel puede tener un subtítulo, y una flechita marca los que llevan a algún sitio.
- Nella pagina link, nelle donazioni e nelle pagine dei pannelli ci sono «Il mio programma» e «I comandi della chat»: si scrivono da soli dalla tua settimana e dai comandi aperti a tutti. [vai: pagina]
  en: The link page, the donations page and panel pages now have “My schedule” and “Chat commands”: they fill in by themselves from your week and from the commands open to everyone.
  es: La página de enlaces, la de donaciones y las páginas de los paneles tienen «Mi horario» y «Los comandos del chat»: se escriben solos con tu semana y los comandos abiertos a todos.
- [importante] Nel negozio un articolo può chiedere qualcosa a chi compra, per esempio il nome Discord: il bot gli dà il link di un modulo, e l'acquisto si conferma in chat con un codice. [vai: negozio]
  en: In the shop an item can ask the buyer something, for example their Discord username: the bot gives them a form link, and the purchase is confirmed in chat with a code.
  es: En la tienda un artículo puede pedirle algo a quien compra, por ejemplo su nombre de Discord: el bot le da el enlace de un formulario, y la compra se confirma en el chat con un código.
  > Un modulo da compilare quando si compra
  > Fino a cinque domande per articolo, a risposta libera, con un numero o a scelta. Il codice lo può scrivere solo chi ha chiesto il modulo: se un altro apre il link, non può comprare al suo posto. Con una domanda sola si risponde anche in chat.
  en> A form to fill in when buying
  en> Up to five questions per item, with a free answer, a number or a choice. Only the person who asked for the form can type the code: if someone else opens the link, they cannot buy in their place. With a single question you can also answer in chat.
  es> Un formulario que rellenar al comprar
  es> Hasta cinco preguntas por artículo, de respuesta libre, con un número o de opciones. El código solo lo puede escribir quien pidió el formulario: si otro abre el enlace, no puede comprar en su lugar. Con una sola pregunta también se responde en el chat.
- In «Da consegnare» e nello storico del negozio le risposte stanno accanto alla loro domanda, ognuna col suo «Copia»; la pagina del negozio dice sotto ogni articolo cosa chiede. [vai: negozio]
  en: In «To deliver» and in the shop history the answers sit next to their question, each with its own «Copy»; the shop page says under each item what it asks for.
  es: En «Por entregar» y en el historial de la tienda las respuestas están junto a su pregunta, cada una con su «Copiar»; la página de la tienda dice bajo cada artículo lo que pide.
- [importante] Il media kit è come un curriculum: sezioni in ordine fino a tre pagine, coi lavori fatti, i marchi, cosa offri, i link e i tuoi colori. Nel PDF ogni link si apre. [vai: kit]
  en: The media kit works like a résumé: sections in order across up to three pages, with past work, brands, what you offer, links and your colors. In the PDF every link opens.
  es: El media kit es como un currículum: secciones en orden hasta tres páginas, con tus trabajos, las marcas, lo que ofreces, los enlaces y tus colores. En el PDF cada enlace se abre.
  > Il media kit come un curriculum
  > Un marchio vuole vedere cosa hai fatto, non solo quanta gente ti guarda. Ora ci sono i tuoi lavori coi loro link, i marchi, le proposte col prezzo e un secondo contatto, e le sezioni si spostano, si nascondono e si affiancano.
  en> The media kit as a résumé
  en> A brand wants to see what you have done, not only how many people watch you. Now there is your past work with its links, brands, offers with a price and a second contact, and sections move, hide and sit side by side.
  es> El media kit como un currículum
  es> Una marca quiere ver lo que has hecho, no solo cuánta gente te ve. Ahora están tus trabajos con sus enlaces, las marcas, las propuestas con precio y un segundo contacto, y las secciones se mueven, se ocultan y se ponen lado a lado.
- Nel PDF del media kit il testo si seleziona e si cerca: l'email si copia, il nome di un marchio si trova. [vai: kit]
  en: In the media kit PDF the text can be selected and searched: your email can be copied, a brand name can be found.
  es: En el PDF del media kit el texto se selecciona y se busca: el email se copia, el nombre de una marca se encuentra.
- Se il bot si aggiorna mentre lo scudo sta ancora bloccando un'ondata, i blocchi rimasti in fila non si perdono: li trovi in «Rimaste in sospeso», da riprovare. [vai: scudo]
  en: If the bot updates while the shield is still blocking a wave, the blocks left in line are not lost: you find them in «Left pending», ready to retry.
  es: Si el bot se actualiza mientras el escudo todavía bloquea una oleada, los bloqueos que quedaban en fila no se pierden: los encuentras en «Quedaron pendientes», listos para reintentar.
- Nella demo i contatori non spariscono più dopo che ne modifichi o ne crei uno, e quello nuovo nasce sulla tela dello Studio con lo sfondo e i comandi in chat di serie. [vai: alert]
  en: In the demo, counters no longer disappear after you edit or create one, and a new one appears on the Studio canvas with the default background and chat commands.
  es: En la demo los contadores ya no desaparecen después de editar o crear uno, y el nuevo aparece en el lienzo del Estudio con el fondo y los comandos de chat predeterminados.
- [importante] Lo scudo del gruppo Telegram: chi chiede di entrare fa prima una prova, un codice che si legge solo mentre i puntini si muovono. E il gruppo ha una sua porta pubblica da personalizzare. [vai: telegram]
  en: The Telegram group shield: whoever asks to join first takes a check, a code you can only read while the dots move. And the group gets its own public door page to customize.
  es: El escudo del grupo de Telegram: quien pide entrar hace antes una prueba, un código que solo se lee mientras los puntos se mueven. Y el grupo tiene su propia puerta pública para personalizar.
  > Lo scudo all'ingresso del gruppo Telegram
  > Gli account che entrano per fare spam non superano una prova che si legge solo nel movimento: uno screenshot o un programma che legge le immagini non ci vedono niente. Chi non riesce a vederla passa agli amministratori con un tasto, e la porta del gruppo la vesti come la tua pagina link.
  en> The entry shield for your Telegram group
  en> Accounts that join to spam can't pass a check you can only read in motion: a screenshot or a program that reads images sees nothing. Anyone who can't see it goes to the admins with one tap, and you style the group door like your link page.
  es> El escudo de entrada de tu grupo de Telegram
  es> Las cuentas que entran para hacer spam no superan una prueba que solo se lee en movimiento: una captura o un programa que lee imágenes no ven nada. Quien no puede verla pasa a los administradores con un toque, y la puerta del grupo la vistes como tu página de enlaces.
- [importante] Chi arriva in chat: quando entra una persona che scegli, il bot fa quello che vuoi, un saluto suo, un effetto, un gioco, un tuo comando. Una volta per diretta, al giorno o dopo un'assenza. [vai: moduli]
  en: Who arrives in chat: when someone you choose comes in, the bot does what you want, their own greeting, an effect, a game, one of your commands. Once per stream, per day or after a while away.
  es: Quién llega al chat: cuando entra una persona que eliges, el bot hace lo que quieras, su propio saludo, un efecto, un juego, uno de tus comandos. Una vez por directo, al día o tras una ausencia.
  > Un benvenuto per ogni persona
  > Arriva Tizio e c'è il suo saluto, arriva Caio e parte un gioco, i tuoi VIP hanno il loro effetto. La regola della persona batte quella del gruppo, una volta per diretta, anche se cambia nome.
  en> A welcome for every person
  en> One viewer arrives and the bot greets them their way, another arrives and a game starts, your VIPs get their own effect. The person's rule beats the group's, once per stream, even if they change their name.
  es> Una bienvenida para cada persona
  es> Llega alguien y el bot le saluda a su manera, llega otra persona y empieza un juego, tus VIP tienen su efecto. La regla de la persona gana a la del grupo, una vez por directo, aunque cambie de nombre.
- Nei moduli c'è «Per chi», per far rispondere un comando solo ad alcune persone o a tutti tranne alcune, e due azioni nuove: «Avvia un gioco» ed «Esegui un comando». [vai: moduli]
  en: Modules now have «For whom», to make a command answer only some people or everyone except some, and two new actions: «Start a game» and «Run a command».
  es: Los módulos tienen «Para quién», para que un comando responda solo a algunas personas o a todos menos algunas, y dos acciones nuevas: «Inicia un juego» y «Ejecuta un comando».
- L'editor dei giochi fatti da te, nella scheda Giochi, torna a funzionare: aggiungere un'azione, cambiare innesco e salvare si fanno anche da lì. [vai: giochi]
  en: The editor for your own games, in the Games tab, works again: adding an action, changing the trigger and saving all work from there too.
  es: El editor de tus propios juegos, en la pestaña Juegos, vuelve a funcionar: añadir una acción, cambiar el disparador y guardar también se hacen desde ahí.
- [importante] «Prendi da StreamElements»: comandi, contatori e punti del tuo canale arrivano qui senza scaricare niente e senza dare nessuna password. Prima vedi cosa succede, poi importi. [vai: moduli]
  en: «Fetch from StreamElements»: your channel's commands, counters and points come over without downloading anything or giving any password. First you see what happens, then you import.
  es: «Tráelo de StreamElements»: los comandos, contadores y puntos de tu canal llegan aquí sin descargar nada ni dar ninguna contraseña. Primero ves qué pasa, luego importas.
  > Da StreamElements, senza chiavi
  > I comandi arrivano con chi può usarli e le loro attese, i contatori col loro numero, i punti del tuo pubblico. Per timer e comandi nascosti la tua chiave resta nel tuo browser e si cancella subito.
  en> From StreamElements, no keys
  en> Commands come with who can use them and their cooldowns, counters with their number, your viewers' points. For timers and hidden commands your key stays in your browser and is erased right away.
  es> Desde StreamElements, sin claves
  es> Los comandos llegan con quién puede usarlos y sus esperas, los contadores con su número, los puntos de tu público. Para temporizadores y comandos ocultos tu clave se queda en tu navegador y se borra enseguida.
- L'import dagli altri bot porta chi può usare ogni comando, le attese, gli alias e il costo: un comando solo per i mod non diventa più di tutti. Rifallo per correggere quelli importati prima. [vai: moduli]
  en: Importing from other bots now brings who can use each command, cooldowns, aliases and cost: a mods-only command no longer becomes everyone's. Import again to fix the ones brought over before.
  es: La importación de otros bots trae quién puede usar cada comando, las esperas, los alias y el coste: un comando solo para mods ya no pasa a ser de todos. Repítela para corregir los importados antes.
- Nei comandi importati $(count) torna a contare: il numero sale a ogni uso, come nel bot di prima, e riparte da dove eri arrivato. [vai: moduli]
  en: In imported commands $(count) counts again: the number goes up with every use, as in your old bot, and picks up where you left off.
  es: En los comandos importados $(count) vuelve a contar: el número sube con cada uso, como en tu bot anterior, y sigue desde donde te quedaste.
- [importante] Il gruppo Telegram ha una pagina sola, la porta: «Entra» porta dritto nel gruppo con lo scudo spento, e con lo scudo acceso apre la prova lì, vestita come la porta. Chi la supera entra con un link tutto suo. [vai: telegram]
  en: Your Telegram group has one page, the door: «Join» goes straight in with the shield off, and with it on opens the check right there, dressed like the door. Passing it gives a link of your own.
  es: Tu grupo de Telegram tiene una sola página, la puerta: «Entrar» lleva directo al grupo con el escudo apagado, y encendido abre la prueba allí, con su aspecto. Quien la supera entra con un enlace propio.
  > Una porta sola per il tuo gruppo
  > Prima la prova stava su un'altra pagina e arrivava dopo aver chiesto di entrare. Ora è un pezzo della porta: parole, colori e grandezza li scegli nel pezzo del gruppo, e nell'anteprima la fai davvero. Chi chiede da un altro link vede la stessa pagina dentro Telegram.
  en> A single door for your group
  en> The check used to live on another page and came after asking to join. Now it is a piece of the door: you choose its words, colors and size in the group piece, and take it for real in the preview. Whoever asks from another link sees the same page inside Telegram.
  es> Una sola puerta para tu grupo
  es> Antes la prueba estaba en otra página y llegaba después de pedir entrar. Ahora es una pieza de la puerta: palabras, colores y tamaño los eliges en la pieza del grupo, y en la vista previa la haces de verdad. Quien lo pide desde otro enlace ve la misma página dentro de Telegram.

## 2026-10-02

- Chi entra in una corsa o in un colpo aperti dallo staff o dai giochi automatici non insiste: un castigo non lo tiene fuori e non cambia. [vai: giochi]
  en: Whoever joins a race or a heist opened by the staff or by automatic games isn't insisting: a penalty doesn't keep them out and doesn't change.
  es: Quien entra en una carrera o en un golpe abiertos por el staff o por los juegos automáticos no insiste: un castigo no lo deja fuera y no cambia.
- La corsa aperta dai giochi automatici accoglie chi punta anche quando l'attesa per tutti della corsa precedente non è finita. [vai: giochi]
  en: The race opened by automatic games takes bets even when the previous race's wait for everyone isn't over yet.
  es: La carrera abierta por los juegos automáticos acepta apuestas aunque la espera para todos de la carrera anterior no haya terminado.
- Le regole delle monete nella scheda Giochi si leggono meglio: nomi che dicono a chi e ogni quanto, e sotto ogni gruppo una riga che le rilegge coi numeri. [vai: giochi]
  en: Coin rules in the Games tab read better: names that say who and how often, and under each group a line that reads them back with the numbers.
  es: Las reglas de las monedas en la pestaña Juegos se leen mejor: nombres que dicen a quién y cada cuánto, y bajo cada grupo una línea que las relee con los números.
- [importante] Le stesse attese in tutti i giochi: le scrivi una volta, accese o spente, e ogni gioco può fare a modo suo. [vai: giochi]
  en: The same waits in every game: you set them once, on or off, and each game can still do its own thing.
  es: Las mismas esperas en todos los juegos: las escribes una vez, activadas o no, y cada juego puede ir a su aire.
  > Una regola sola per tutti i giochi
  > Prima le stesse quattro caselle si ripetevano in ogni gioco. Ora decidi in un posto solo attese e insistenze, lasci vuoto quello che vuoi gioco per gioco, e la pesca, se vuoi, resta lenta.
  en> One rule for every game
  en> Before, the same four boxes repeated in every game. Now you set waits and insisting in one place, leave empty what you want per game, and fishing can stay slow if you like.
  es> Una sola regla para todos los juegos
  es> Antes las mismas cuatro casillas se repetían en cada juego. Ahora decides en un solo sitio esperas e insistencias, dejas vacío lo que quieres juego por juego, y la pesca, si quieres, sigue lenta.
- Dentro ogni gioco le regole sono divise fra il gioco e le attese, con le unità, e una riga dice coi numeri cosa succede davvero. [vai: giochi]
  en: Inside each game the rules are split between the game and the waits, with units, and a line says in numbers what really happens.
  es: Dentro de cada juego las reglas están separadas entre el juego y las esperas, con unidades, y una línea dice con números lo que pasa de verdad.
- [importante] La scheda Giochi in quattro parti, e ogni gioco in un posto solo: acceso o spento, nome, chi può, costi, premi e attese insieme. [vai: giochi]
  en: The Games tab in four parts, and each game in one place: on or off, name, who can use it, costs, prizes and waits together.
  es: La pestaña Juegos en cuatro partes, y cada juego en un solo sitio: activo o no, nombre, quién puede usarlo, costes, premios y esperas juntos.
  > Meno da scorrere, tutto a portata
  > Prima la scheda era lunga trenta schermate e un gioco stava in due carte. Ora scegli la parte che ti serve, apri un gioco alla volta e lo sistemi tutto lì, salvando una volta sola.
  en> Less scrolling, everything at hand
  en> Before, the tab was thirty screens long and a game lived in two cards. Now you pick the part you need, open one game at a time and set it all up right there, saving once.
  es> Menos que desplazar, todo a mano
  es> Antes la pestaña medía treinta pantallas y un juego estaba en dos tarjetas. Ahora eliges la parte que necesitas, abres un juego a la vez y lo ajustas todo ahí, guardando una sola vez.
- Un gioco si trova anche dal nome di un comando: «!carta» trova il blackjack. Cercare non conta come una modifica da salvare. [vai: giochi]
  en: You can find a game by the name of a command too: “!carta” finds blackjack. Searching doesn't count as a change to save.
  es: Un juego se encuentra también por el nombre de un comando: «!carta» encuentra el blackjack. Buscar no cuenta como un cambio que guardar.
- Linguette sottolineate invece di pillole: in Giochi, Comandi e Negozio le parti di una scheda non si confondono più con le schede vicine. [vai: giochi]
  en: Underlined tabs instead of pills: in Games, Commands and Shop the parts of a tab no longer get mixed up with the neighboring tabs.
  es: Lengüetas subrayadas en vez de píldoras: en Juegos, Comandos y Tienda las partes de una pestaña ya no se confunden con las pestañas vecinas.
- Se passi a un'altra parte della scheda o chiudi una carta senza salvare, la barra «Hai modifiche non salvate» resta e salva anche quello che hai lasciato indietro. [vai: giochi]
  en: If you switch to another part of the tab or close a card without saving, the “You have unsaved changes” bar stays and saves what you left behind too.
  es: Si pasas a otra parte de la pestaña o cierras una tarjeta sin guardar, la barra «Tienes cambios sin guardar» se queda y guarda también lo que dejaste atrás.
- La ricerca del pannello apre la parte della scheda dove sta quello che cerchi, e te lo mette davanti: prima si fermava alla scheda. [vai: giochi]
  en: The panel search opens the part of the tab where what you're looking for is, and puts it in front of you: before, it stopped at the tab.
  es: La búsqueda del panel abre la parte de la pestaña donde está lo que buscas, y te lo pone delante: antes se quedaba en la pestaña.
- Dallo Studio, «Apri il boss nei Giochi» e «Apri l'arena nei Giochi» portano dritti al gioco, già aperto. Dai giochi automatici si arriva a premi e attese di ognuno. [vai: giochi]
  en: From the Studio, “Open the boss in Games” and “Open the arena in Games” take you straight to the game, already open. From automatic games you reach each one's prizes and waits.
  es: Desde el Estudio, «Abre el jefe en Juegos» y «Abre la arena en Juegos» llevan directo al juego, ya abierto. Desde los juegos automáticos llegas a los premios y esperas de cada uno.
- In una finestra stretta la tendina «chi può» dei comandi non esce più dalla sua riga. [vai: moduli]
  en: In a narrow window the “who can” menu of commands no longer sticks out of its row.
  es: En una ventana estrecha el desplegable «quién puede» de los comandos ya no se sale de su fila.
- Anche quando un'etichetta va a capo, le caselle di una stessa riga stanno alla stessa altezza; e al telefono peso e distanza dei giochi automatici stanno affiancati. [vai: giochi]
  en: Even when a label wraps, boxes in the same row sit at the same height; and on phones the weight and spacing of automatic games sit side by side.
  es: Aunque una etiqueta pase a otra línea, las casillas de una misma fila quedan a la misma altura; y en el móvil el peso y la distancia de los juegos automáticos van uno al lado del otro.
- [importante] Un effetto a tutto schermo per ogni evento: follow, abbonamenti, regali, bit, raid, donazioni e treno dell'hype, coi suoi colori e il suo suono, anche a livelli. [vai: effetti]
  en: A full-screen effect for every event: follows, subs, gifts, bits, raids, donations and the hype train, with its own colors and sound, by levels too.
  es: Un efecto a pantalla completa para cada evento: follows, suscripciones, regalos, bits, raids, donaciones y el tren del hype, con sus colores y su sonido, también por niveles.
  > I tuoi effetti pronti, anche per gli eventi
  > Prima coriandoli e fuochi partivano solo da un comando. Ora un follow fa partire i cuori, i bit i coriandoli e da mille in su i fuochi, anche quando l'alert lo mostra Twitch.
  en> Your ready-made effects, for events too
  en> Before, confetti and fireworks only played from a command. Now a follow plays hearts, bits play confetti and from a thousand up the fireworks, even when Twitch shows the alert.
  es> Tus efectos listos, también para los eventos
  es> Antes el confeti y los fuegos solo salían con un comando. Ahora un follow lanza corazones, los bits el confeti y desde mil los fuegos, también cuando la alerta la muestra Twitch.
- Negli effetti pronti, «Usalo per un evento» porta l'effetto che stai guardando, col suo suono, nel foglio dell'evento che scegli. [vai: effetti]
  en: In ready-made effects, “Use it for an event” takes the effect you're looking at, with its sound, into the sheet of the event you pick.
  es: En los efectos listos, «Úsalo para un evento» lleva el efecto que estás mirando, con su sonido, a la hoja del evento que eliges.
- Un'ondata di follow non riempie lo schermo: ogni evento ha una pausa fra due effetti, e per il follow sono 10 secondi di serie. [vai: effetti]
  en: A wave of follows doesn't flood the screen: every event has a pause between two effects, and for follows it's 10 seconds by default.
  es: Una ola de follows no llena la pantalla: cada evento tiene una pausa entre dos efectos, y para el follow son 10 segundos por defecto.
- Venti abbonamenti regalati in un colpo fanno partire un effetto solo; una donazione che ha già l'effetto della sua offerta non ne fa partire un secondo. [vai: effetti]
  en: Twenty subs gifted at once play a single effect; a donation that already has its offer's effect doesn't play a second one.
  es: Veinte suscripciones regaladas de golpe lanzan un solo efecto; una donación que ya tiene el efecto de su oferta no lanza un segundo.
- Nello Studio ogni alert dice quale effetto a tutto schermo parte con lui, e ti porta dove lo cambi. [vai: alert]
  en: In the Studio every alert says which full-screen effect plays with it, and takes you where you change it.
  es: En el Estudio cada alerta dice qué efecto a pantalla completa sale con ella, y te lleva a donde lo cambias.
- Effetti & suoni ora è in quattro parti: i tuoi effetti, gli eventi, i punti canale e la webcam. [vai: effetti]
  en: Effects & sounds now comes in four parts: your effects, events, channel points and the webcam.
  es: Efectos y sonidos ahora va en cuatro partes: tus efectos, los eventos, los puntos de canal y la webcam.
- Cambiando disegno fra gli effetti pronti, il suono e il volume che hai scelto restano. [vai: effetti]
  en: When you switch drawings among ready-made effects, the sound and volume you picked stay.
  es: Al cambiar de dibujo entre los efectos listos, el sonido y el volumen que elegiste se quedan.
- Gli effetti degli eventi partono anche per follow, abbonamenti e regali su Kick. [vai: effetti]
  en: Event effects also play for follows, subs and gifts on Kick.
  es: Los efectos de los eventos también salen con follows, suscripciones y regalos en Kick.
- [importante] «Prova l'evento» fa partire un evento come in diretta, col numero che scrivi: l'alert e poi l'effetto del livello giusto. Poi ti dice cosa è partito, o perché no. [vai: effetti]
  en: “Test the event” plays an event as it would live, with the number you type: the alert and then the effect of the right level. Then it tells you what played, or why not.
  es: «Probar el evento» lanza un evento como en directo, con el número que escribes: la alerta y después el efecto del nivel justo. Luego te dice qué salió, o por qué no.
  > Prova un evento senza aspettarlo
  > Per vedere cosa succede a 500 bit bisognava aspettare 500 bit. Ora il numero lo scrivi tu e parte tutto come in diretta, ma non conta negli obiettivi e non scrive in chat.
  en> Test an event without waiting for it
  en> To see what happens at 500 bits you had to wait for 500 bits. Now you type the number and everything plays as it would live, but it doesn't count toward goals or write in chat.
  es> Prueba un evento sin esperarlo
  es> Para ver qué pasa con 500 bits había que esperar 500 bits. Ahora el número lo escribes tú y todo sale como en directo, pero no cuenta en los objetivos ni escribe en el chat.
- Quando un obiettivo arriva al traguardo può partire un effetto a tutto schermo: c'è il foglio «Obiettivo raggiunto», una volta per obiettivo. [vai: effetti]
  en: When a goal is reached a full-screen effect can play: there's the “Goal reached” sheet, once per goal.
  es: Cuando un objetivo llega a la meta puede salir un efecto a pantalla completa: está la hoja «Objetivo alcanzado», una vez por objetivo.
- Ogni livello degli eventi ha «Anteprima»: lo vedi nel pannello com'è in onda, anche quando è uno dei tuoi effetti. [vai: effetti]
  en: Every event level has “Preview”: you see it in the panel as it goes on air, even when it's one of your own effects.
  es: Cada nivel de los eventos tiene «Vista previa»: lo ves en el panel como sale en directo, también cuando es uno de tus efectos.
- Dall'elenco dei tuoi effetti, «Usalo per un evento…» mette un tuo suono, immagine o video nel foglio dell'evento che scegli. [vai: effetti]
  en: From your effects list, “Use it for an event…” puts one of your sounds, images or videos into the sheet of the event you pick.
  es: Desde la lista de tus efectos, «Úsalo para un evento…» pone uno de tus sonidos, imágenes o vídeos en la hoja del evento que eliges.
- Se nessun overlay mostra «Effetti a schermo», la parte degli eventi lo dice e ti porta ad accenderlo nello Studio. [vai: effetti]
  en: If no overlay shows “On-screen effects”, the events part says so and takes you to turn it on in the Studio.
  es: Si ningún overlay muestra «Efectos en pantalla», la parte de los eventos lo dice y te lleva a activarlo en el Estudio.
- «Accendi una scelta pronta» dà un effetto agli eventi che non ne hanno: cuori ai follow, coriandoli ai bit, fuochi ai raid e agli obiettivi. Non salva da sola. [vai: effetti]
  en: “Turn on a ready-made set” gives an effect to the events that have none: hearts for follows, confetti for bits, fireworks for raids and goals. It doesn't save by itself.
  es: «Activa una selección lista» da un efecto a los eventos que no tienen: corazones a los follows, confeti a los bits, fuegos a los raids y a los objetivos. No guarda sola.
- Con «Se suona già l'alert, l'effetto parte senza suono» non suonano più due cose a un secondo di distanza. [vai: effetti]
  en: With “If the alert already plays a sound, the effect plays without sound” two sounds no longer play a second apart.
  es: Con «Si la alerta ya suena, el efecto sale sin sonido» ya no suenan dos cosas con un segundo de diferencia.
- Su un alert dello Studio, «Nessun suono» ora lo lascia davvero in silenzio: prima suonava quello di serie. Il menù mostra il suono che parte. [vai: alert]
  en: On a Studio alert, “No sound” now really keeps it silent: before, the default sound played. The menu shows the sound that plays.
  es: En una alerta del Estudio, «Sin sonido» ahora la deja de verdad en silencio: antes sonaba el que viene por defecto. El menú muestra el sonido que sale.
- Da «Apri l'alert nello Studio» il gruppo dell'alert arriva in vista nelle proprietà, col suo titolo, invece di restare più giù. [vai: alert]
  en: From “Open the alert in the Studio” the alert's group comes into view in the properties, with its title, instead of staying further down.
  es: Desde «Abrir la alerta en el Studio» el grupo de la alerta aparece a la vista en las propiedades, con su título, en vez de quedarse más abajo.

## 2026-10-01

- Le monete che arrivano da sole si possono spegnere, fermare dopo un tot di silenzio, mettere sotto un tetto e raddoppiare per un'ora; e i comandi o i messaggi ripetuti possono non contare. [vai: giochi]
  en: Coins that come by themselves can be switched off, stopped after a while of silence, capped and doubled for an hour; and commands or repeated messages can stop counting.
  es: Las monedas que llegan solas se pueden apagar, detener tras un rato de silencio, limitar con un tope y duplicar durante una hora; y los comandos o los mensajes repetidos pueden dejar de contar.
- I bot che stanno in chat a guardare non prendono più monete, ore guardate né serie di presenze, e non salgono in classifica. [vai: giochi]
  en: Bots sitting in chat to watch no longer get coins, watch time or attendance streaks, and don't climb the leaderboard.
  es: Los bots que se quedan en el chat mirando ya no reciben monedas, horas vistas ni rachas de presencia, y no suben en la clasificación.
- Nel pannello vedi quante monete prende in una diretta chi scrive spesso, chi ogni tanto e chi guarda in silenzio, con le regole che stai scegliendo. [vai: giochi]
  en: The dashboard shows how many coins someone who writes often, now and then or watches in silence gets in a stream, with the rules you are choosing.
  es: En el panel ves cuántas monedas recibe en un directo quien escribe a menudo, de vez en cuando o mira en silencio, con las reglas que estás eligiendo.
- La pagina di un negozio chiuso ha il vestito del sito, come le altre, e a chi il negozio ce l'ha dice dove aprirlo nel pannello. [vai: negozio]
  en: The page of a closed shop now wears the site's look like the others, and tells shop owners where to open it in the dashboard.
  es: La página de una tienda cerrada lleva el aspecto del sitio como las demás, y a quien tiene la tienda le dice dónde abrirla en el panel.
- Nell'anteprima dal vivo di pagina link, donazioni e negozio, «Schermo» mostra la pagina intera dentro il suo riquadro, e la vista scelta resta anche quando cambi tema. [vai: negozio]
  en: In the live preview of the link, donations and shop pages, «Desktop» shows the whole page inside its frame, and the chosen view stays when you change theme.
  es: En la vista previa en directo de las páginas de enlaces, donaciones y tienda, «Pantalla» muestra la página entera dentro de su recuadro, y la vista elegida se queda aunque cambies de tema.
- L'editor della pagina del negozio si allarga come quello della pagina link: su uno schermo largo pezzi, anteprima e comandi stanno affiancati. [vai: negozio]
  en: The shop page editor widens like the link page one: on a wide screen, pieces, preview and settings sit side by side.
  es: El editor de la página de la tienda se ensancha como el de la página de enlaces: en una pantalla ancha, piezas, vista previa y ajustes quedan lado a lado.
- L'anteprima del link non taglia più i nomi a un numero di lettere: ogni testo si misura e si rimpicciolisce quanto serve per starci intero. [vai: negozio]
  en: The link preview no longer cuts names at a number of letters: every text is measured and shrinks as much as needed to fit whole.
  es: La vista previa del enlace ya no corta los nombres a un número de letras: cada texto se mide y se reduce lo necesario para caber entero.
- Nell'editor dell'anteprima i pezzi si ridimensionano con le maniglie, il doppio clic porta a scrivere un testo e i segnaposto dicono cosa diventano. [vai: negozio]
  en: In the preview editor, pieces resize with handles, a double click takes you to write a text, and placeholders show what they turn into.
  es: En el editor de la vista previa las piezas cambian de tamaño con las asas, el doble clic lleva a escribir un texto y los marcadores dicen en qué se convierten.
- La carta del negozio mostra il nome del canale e una riga che dice cosa ci si trova, senza ripetere «il negozio» e senza buchi; e si riparte da tre vesti. [vai: negozio]
  en: The shop card shows the channel name and a line saying what you find there, without repeating «shop» or leaving gaps; and you can start over from three looks.
  es: La tarjeta de la tienda muestra el nombre del canal y una línea que dice qué se encuentra, sin repetir «la tienda» ni dejar huecos; y se puede volver a empezar desde tres estilos.
- Sulla pagina delle donazioni l'importo scelto si segna con la «v» disegnata a mano, una diversa per ogni importo, nel colore del tuo tema. [vai: donazioni]
  en: On the donations page, the chosen amount is marked with a hand-drawn check, a different one for each amount, in your theme's color.
  es: En la página de donaciones, el importe elegido se marca con una «v» dibujada a mano, distinta para cada importe, en el color de tu tema.
- Ogni casella e ogni pallino ha un disegno suo, diverso da tutti gli altri, come fatto a mano uno per uno: il riquadro un po' storto, la «v» con la sua pressione. [vai: giochi]
  en: Every checkbox and radio button has its own drawing, unlike any other, as if each were drawn by hand: a slightly crooked box, a check with its own pen pressure.
  es: Cada casilla y cada botón de opción tiene su propio dibujo, distinto de todos los demás, como hecho a mano uno a uno: el cuadro algo torcido, la «v» con su presión.
- La casella vuota è un riquadro a matita fatto d'un gesto, come lo fa una mano: con le righe incrociate agli angoli sembrava il simbolo del ritaglio. E il pallino scelto è tondo, con aria intorno. [vai: giochi]
  en: The empty checkbox is a pencil square drawn in one stroke, the way a hand does it: with lines crossing at the corners it looked like the crop symbol. And the chosen radio dot is round, with room around it.
  es: La casilla vacía es un cuadrado a lápiz hecho de un trazo, como lo hace una mano: con las líneas cruzadas en las esquinas parecía el símbolo de recortar. Y el punto elegido es redondo, con aire alrededor.
- Ogni casella sta in mezzo alla prima riga delle sue parole, anche quando la frase va a capo: in molte schede stava un po' più in alto. [vai: regole]
  en: Every checkbox sits in the middle of the first line of its words, even when the sentence wraps: in many tabs it sat a little too high.
  es: Cada casilla queda en medio de la primera línea de sus palabras, también cuando la frase salta de línea: en muchas pestañas quedaba un poco más arriba.
- Sulla home le caselle dei super-poteri hanno lo stesso disegno del pannello, e la «v» non è più piccola e spostata di lato.
  en: On the home page, the super-power checkboxes have the same drawing as the dashboard, and the check is no longer small and off to the side.
  es: En la página de inicio, las casillas de los súper-poderes tienen el mismo dibujo que el panel, y la «v» ya no es pequeña ni está desplazada.
- Caselle e pallini sono disegnati come il resto del sito: la casella a matita, la «v» a pennino nera e centrata che ne esce un po', tracciata quando spunti e disfatta quando togli. [vai: giochi]
  en: Checkboxes and radio buttons are drawn like the rest of the site: a pencil box and a black, centered pen check that pokes out of it, drawn when you tick it and undrawn when you clear it.
  es: Las casillas y los botones de opción están dibujados como el resto del sitio: la casilla a lápiz y una «v» negra a plumilla, centrada, que sale un poco, trazada al marcar y deshecha al quitar.
- Le scelte con caselle e pallini stanno ognuna sulla sua riga, con la casella accanto alle sue parole: sul telefono quelle del nome della moneta andavano a capo dove capitava. [vai: giochi]
  en: Checkbox and radio choices each sit on their own line, with the box next to its words: on phones, the coin name choices used to wrap at random.
  es: Las opciones con casillas y botones van cada una en su línea, con la casilla junto a sus palabras: en el móvil las del nombre de la moneda saltaban de línea donde caía.
- Una frase lunga accanto a una casella va a capo sotto di sé, e nella barra dell'Overlay Studio ogni spunta sta più vicina alla sua parola che a quella prima. [vai: alert]
  en: A long sentence next to a checkbox wraps under itself, and in the Overlay Studio toolbar each checkbox sits closer to its own word than to the one before.
  es: Una frase larga junto a una casilla salta de línea debajo de sí misma, y en la barra de Overlay Studio cada casilla queda más cerca de su palabra que de la anterior.
- [importante] Il negozio ha la sua pagina, negozio.socialbot.live e il nome del canale: gli articoli con immagine, prezzo, requisiti e scorte, e come si compra. [vai: negozio]
  en: Your shop has its own page, negozio.socialbot.live plus your channel name: the items with image, price, requirements and stock, and how to buy.
  es: La tienda tiene su página, negozio.socialbot.live y el nombre del canal: los artículos con imagen, precio, requisitos y existencias, y cómo se compra.
  > La vetrina del tuo negozio
  > La costruisci come la pagina link, con gli stessi temi, e la mandi a chi guarda. Ogni negozio è solo del suo canale, e da lì non si arriva agli altri.
  en> Your shop window
  en> You build it like the link page, with the same themes, and send it to your viewers. Every shop belongs to its channel only, and it never leads to the others.
  es> El escaparate de tu tienda
  es> La construyes como la página de enlaces, con los mismos temas, y se la mandas a quien te mira. Cada tienda es solo de su canal, y desde ella no se llega a las demás.
- In chat !negozio, dopo i tre articoli più comprati, scrive l'indirizzo della pagina del negozio. [vai: negozio]
  en: In chat, !negozio now writes the shop page address after the three most bought items.
  es: En el chat, !negozio escribe la dirección de la página de la tienda después de los tres artículos más comprados.
- L'informativa sulla privacy dice cosa mostra la pagina pubblica del negozio: gli articoli in vendita e l'aspetto scelto, mai chi ha comprato.
  en: The privacy notice says what the public shop page shows: the items on sale and the chosen look, never who bought what.
  es: La política de privacidad dice qué muestra la página pública de la tienda: los artículos a la venta y el aspecto elegido, nunca quién compró.
- Su Discord l'avviso della diretta si chiude anche se non hai Telegram, e anche per Kick, YouTube e TikTok; la fine di una diretta chiude solo i suoi avvisi. [vai: dcavvisi]
  en: On Discord the live alert now closes even if you don't use Telegram, and for Kick, YouTube and TikTok too; the end of a stream closes only its own alerts.
  es: En Discord el aviso del directo se cierra aunque no tengas Telegram, y también para Kick, YouTube y TikTok; el final de un directo cierra solo sus avisos.
- Una diretta appena iniziata non risulta più finita dopo un minuto: niente avviso «ha finito» seguito da un secondo «è in diretta», né rapporti vuoti. [vai: dcavvisi]
  en: A stream that has just started no longer counts as ended a minute later: no “has ended” alert followed by a second “is live”, and no empty reports.
  es: Un directo recién empezado ya no cuenta como terminado al minuto: nada de aviso «ha terminado» seguido de un segundo «está en directo», ni informes vacíos.
- L'avviso di diretta su Discord ha sempre titolo e gioco, si aggiorna con spettatori e anteprima mentre sei in onda, e se Discord non risponde si ritenta. [vai: dcavvisi]
  en: The Discord live alert always has the title and game, updates with viewers and the preview while you're on air, and is retried if Discord doesn't answer.
  es: El aviso de directo en Discord siempre tiene título y juego, se actualiza con espectadores y la vista previa mientras estás en directo, y se reintenta si Discord no responde.
- Gli avvisi dei post nuovi, su Discord e su Telegram, parlano la lingua e il tono del canale, e su Discord usano anche il messaggio che hai scritto per i post. [vai: dcavvisi]
  en: New post alerts, on Discord and Telegram, speak your channel's language and tone, and on Discord they also use the message you wrote for posts.
  es: Los avisos de posts nuevos, en Discord y en Telegram, hablan el idioma y el tono del canal, y en Discord también usan el mensaje que escribiste para los posts.
- [importante] Le monete possono scadere: per ogni modo di guadagnarle (in chat, giocando, premi, dallo staff) scegli quanto durano, da una settimana a un anno o a fine stagione. [vai: giochi]
  en: Coins can expire: for each way of earning them (chat, games, rewards, your team) you choose how long they last, from a week to a year or the end of the season.
  es: Las monedas pueden caducar: para cada forma de ganarlas (chat, juegos, premios, tu equipo) eliges cuánto duran, de una semana a un año o hasta el final de la temporada.
  > Monete che durano quanto vuoi tu
  > Col negozio, chi accumula per mesi può svuotarlo in una sera. Così decidi quanto vale ogni modo di guadagnare, e una moneta tiene la sua data anche quando passa di mano.
  en> Coins that last as long as you want
  en> With the shop, someone who saves up for months can empty it in one evening. This way you decide how long each way of earning is worth, and a coin keeps its date when it changes hands.
  es> Monedas que duran lo que tú quieras
  es> Con la tienda, quien acumula durante meses puede vaciarla en una noche. Así decides cuánto vale cada forma de ganar, y una moneda mantiene su fecha aunque cambie de manos.
- Si spendono prima le monete che scadono prima, e !monete dice quante ne scadono e quando. Quelle che ci sono già non scadono, a meno che tu non dia loro una data. [vai: giochi]
  en: The coins that expire first are spent first, and !monete says how many expire and when. The ones people already have never expire, unless you give them a date.
  es: Se gastan primero las monedas que caducan antes, y !monete dice cuántas caducan y cuándo. Las que ya existen no caducan, salvo que les pongas una fecha.
- [importante] Per giocare bisogna esserci: se lo scegli, un gioco costa qualche messaggio scritto in chat, così chi viene solo per i giochi prima parla con te. [vai: giochi]
  en: To play, you have to be here: if you want, a game costs a few chat messages, so whoever comes just for the games talks with you first.
  es: Para jugar hay que estar: si quieres, un juego cuesta algunos mensajes en el chat, así quien viene solo por los juegos primero habla contigo.
  > Prima si parla, poi si gioca
  > Le attese dicono quanto spesso si gioca, non chi gioca. Scegli ogni quanti messaggi si apre una partita: i comandi non contano, e tu e i moderatori giocate sempre.
  en> Chat first, then play
  en> Cooldowns say how often people play, not who plays. You choose how many messages open a game: commands don't count, and you and your moderators can always play.
  es> Primero se habla, luego se juega
  es> Las esperas dicen cada cuánto se juega, no quién juega. Eliges cada cuántos mensajes se abre una partida: los comandos no cuentan, y tú y los moderadores jugáis siempre.
- [importante] Chi insiste su un gioco in attesa aspetta di più, ogni volta il doppio, fino a fine diretta: lo scegli gioco per gioco nelle regole. [vai: giochi]
  en: Whoever keeps trying a game during its wait waits longer, double each time, up to the end of the stream: you choose it game by game in the rules.
  es: Quien insiste en un juego en espera espera más, el doble cada vez, hasta el final del directo: lo eliges juego por juego en las reglas.
  > Chi insiste aspetta di più
  > Come un telefono bloccato dopo troppi tentativi: la prima volta l'attesa cresce di quanto scegli, poi del doppio. Chi si calma torna indietro, e la diretta dopo si riparte da zero.
  en> Insisting means waiting longer
  en> Like a phone locked after too many tries: the first time the wait grows by the amount you choose, then by double. Whoever calms down steps back, and the next stream starts from zero.
  es> Quien insiste espera más
  es> Como un teléfono bloqueado tras demasiados intentos: la primera vez la espera crece lo que elijas, luego el doble. Quien se calma retrocede, y el siguiente directo empieza de cero.
- Lo staff può togliere il castigo a chi ha insistito: in chat con !perdona @nome, o con «Perdona» nella carta «Chi aspetta di più». L'attesa normale del gioco resta. [vai: giochi]
  en: Your team can lift the penalty from someone who kept insisting: in chat with !perdona @nome, or with «Forgive» in the «Who is waiting longer» card. The game's normal wait stays.
  es: Tu equipo puede quitar el castigo a quien insistió: en el chat con !perdona @nome, o con «Perdonar» en la tarjeta «Quién espera más». La espera normal del juego se queda.
- [importante] I giochi automatici hanno un orologio solo: manche, boss, arena, catena, conta e corsa, ognuno col suo peso e il suo «al massimo uno ogni». [vai: giochi]
  en: Automatic games share a single clock: rounds, boss, arena, word chain, count and race, each with its own weight and its own «at most one every».
  es: Los juegos automáticos tienen un solo reloj: rondas, jefe, arena, cadena, cuenta y carrera, cada uno con su peso y su «como máximo uno cada».
  > Decidi tu quale gioco e quanto spesso
  > Prima erano tre orologi che non si parlavano e potevano cadere uno sull'altro. Ora scegli quanto spesso in generale e, per ogni gioco, quanto esce rispetto agli altri: il pannello dice quanti su 100.
  en> You decide which game and how often
  en> Before, there were three clocks that ignored each other and could land on top of one another. Now you choose how often in general and, for each game, how often it comes up: the panel says how many in 100.
  es> Tú decides qué juego y cada cuánto
  es> Antes eran tres relojes que no se hablaban y podían caer uno encima del otro. Ahora eliges cada cuánto en general y, para cada juego, cuánto sale respecto a los demás: el panel dice cuántos de cada 100.
- !manche sceglie il tipo con gli stessi pesi dei giochi automatici, e ogni tipo esce davvero con la sua probabilità. [vai: giochi]
  en: !manche picks the type with the same weights as automatic games, and every type really comes up with its own probability.
  es: !manche elige el tipo con los mismos pesos que los juegos automáticos, y cada tipo sale de verdad con su probabilidad.

## 2026-09-30

- Il QR e il media kit degli Strumenti portano all'indirizzo vero del tuo canale anche su Kick e YouTube: prima su Kick ne scrivevano uno sbagliato. [vai: qr]
  en: The QR code and media kit in Tools lead to your channel’s real address on Kick and YouTube too: before, on Kick they wrote a wrong one.
  es: El QR y el media kit de Herramientas llevan a la dirección real de tu canal también en Kick y YouTube: antes, en Kick escribían una equivocada.
- I temi pronti della pagina link tengono i bottoni velati anche dopo il salvataggio: prima tornavano ai colori della base, e su un tema scuro potevano uscire bianchi. [vai: pagina]
  en: The link page’s ready-made themes keep their tinted buttons even after saving: before, they went back to the base colors, and on a dark theme they could come out white.
  es: Los temas listos de la página de enlaces mantienen los botones velados incluso después de guardar: antes volvían a los colores de base, y en un tema oscuro podían salir blancos.
- Nella settimana un canale Discord che per un momento non risponde resta fra i posti scelti, col suo perché accanto, e lo togli tu se vuoi. [vai: settimana]
  en: In your week, a Discord channel that doesn’t answer for a moment stays among the chosen places, with the reason next to it, and you remove it if you want.
  es: En la semana, un canal de Discord que por un momento no responde se queda entre los lugares elegidos, con su motivo al lado, y lo quitas tú si quieres.
- Nella pagina link la fascia che chiede il permesso per video e musica di altri siti si legge meglio, e in anteprima le parti da completare dicono cosa manca. [vai: pagina]
  en: On the link page, the strip asking permission for video and music from other sites is easier to read, and in the preview the parts still to fill in say what’s missing.
  es: En la página de enlaces, la franja que pide permiso para video y música de otros sitios se lee mejor, y en la vista previa las partes por completar dicen qué falta.
- I termini hanno un punto su piani, abbonamenti, disdetta e recesso in 14 giorni, e privacy e termini dicono con precisione con cosa ci si registra e cosa si scollega da dove.
  en: The terms have a section on plans, subscriptions, cancellation and the 14-day withdrawal right, and privacy and terms say exactly what you sign up with and what gets disconnected from where.
  es: Los términos tienen un punto sobre planes, suscripciones, cancelación y desistimiento en 14 días, y privacidad y términos dicen con precisión con qué te registras y qué se desconecta y de dónde.
- [importante] In Account c'è «I tuoi collegamenti»: tutti gli account che hai collegato, ognuno col suo «Scollega», anche se il piano ha chiuso la scheda dove stavano. [vai: account]
  en: Account has “Your connections”: every account you’ve connected, each with its own “Disconnect”, even if your plan closed the tab where it lived.
  es: En Cuenta está «Tus conexiones»: todas las cuentas que conectaste, cada una con su «Desconectar», aunque el plan haya cerrado la pestaña donde estaban.
  > Tutti i tuoi collegamenti, in un posto
  > Spotify, TikTok, Instagram, Discord, 7TV e Telegram in una carta sola, e ognuno lo scolleghi quando vuoi, con qualunque piano.
  en> All your connections in one place
  en> Spotify, TikTok, Instagram, Discord, 7TV and Telegram on a single card, and you disconnect each one whenever you want, on any plan.
  es> Todas tus conexiones en un solo lugar
  es> Spotify, TikTok, Instagram, Discord, 7TV y Telegram en una sola tarjeta, y cada una la desconectas cuando quieras, con cualquier plan.
- Spotify, TikTok, gli avvisi di Discord, 7TV e l'accesso con Telegram si scollegano con qualunque piano: prima, tornando all'Essenziale, restavano legati.
  en: Spotify, TikTok, Discord alerts, 7TV and Telegram sign-in can be disconnected on any plan: before, going back to Essenziale left them tied.
  es: Spotify, TikTok, los avisos de Discord, 7TV y el acceso con Telegram se desconectan con cualquier plan: antes, al volver a Essenziale, se quedaban vinculados.
- Un sostegno al progetto aperto e mai pagato si cancella dopo una settimana, e quelli pagati dopo dieci anni, come dice l'informativa.
  en: A support payment for the project that was started and never paid is deleted after a week, and paid ones after ten years, as the privacy notice says.
  es: Un apoyo al proyecto abierto y nunca pagado se borra al cabo de una semana, y los pagados al cabo de diez años, como dice el aviso de privacidad.
- L'azione «Timeout in chat» dei moduli mette davvero in pausa chi ha fatto scattare il modulo: prima non faceva niente. Se manca il permesso, o la persona è un moderatore o un VIP, il bot lo dice. [vai: moduli]
  en: The modules’ “Chat timeout” action really puts whoever triggered the module on pause: before, it did nothing. If the permission is missing, or the person is a mod or a VIP, the bot says so.
  es: La acción «Timeout en el chat» de los módulos pone de verdad en pausa a quien hizo saltar el módulo: antes no hacía nada. Si falta el permiso, o la persona es moderadora o VIP, el bot lo dice.
- Col pannello in inglese o in spagnolo la scheda Donazioni si chiama «Donations» e «Donaciones» anche nel menù, e nella pagina link il carattere in spagnolo è «Fuente». [vai: donazioni]
  en: With the panel in English or Spanish, the Donations tab is called “Donations” and “Donaciones” in the menu too, and on the link page the Spanish word for font is “Fuente”.
  es: Con el panel en inglés o en español, la pestaña Donaciones se llama «Donations» y «Donaciones» también en el menú, y en la página de enlaces la fuente en español es «Fuente».
- Le recensioni della pagina iniziale scorrono sotto le dirette in onda e prima della serata col bot acceso, e la pagina si apre più leggera.
  en: Reviews on the home page scroll under the live streams and before the night with the bot on, and the page opens lighter.
  es: Las reseñas de la portada pasan debajo de los directos al aire y antes de la noche con el bot encendido, y la página se abre más ligera.
- I moderatori possono rinominare e togliere le emote 7TV anche dal pannello, come già potevano aggiungerle, dopo che il proprietario ha collegato 7TV. [vai: emote]
  en: Mods can rename and remove 7TV emotes from the panel too, as they could already add them, once the owner has connected 7TV.
  es: Los moderadores pueden renombrar y quitar los emotes de 7TV también desde el panel, como ya podían añadirlos, después de que el propietario conectó 7TV.
- Nel tracciamento della webcam il suggerimento nomina il tasto giusto, «Salva impostazioni webcam». [vai: effetti]
  en: In webcam tracking, the tip names the right button, “Save webcam settings”.
  es: En el seguimiento de la webcam, la ayuda nombra el botón correcto, «Guardar ajustes de webcam».
- L'informativa sulla privacy dice cosa succede alla voce: comandi a voce e penitenze passano dal tuo browser, l'audio della diretta si misura solo per le clip, e il bot impara solo dalle tue parole.
  en: The privacy notice explains what happens to your voice: voice commands and forfeits go through your browser, stream audio is only measured for clips, and the bot learns only from your words.
  es: El aviso de privacidad dice qué pasa con la voz: los comandos por voz y las penitencias pasan por tu navegador, el audio del directo solo se mide para los clips, y el bot aprende solo de tus palabras.
- Mima, Non ridere, Reaction rush e Battaglia, i minigiochi della webcam, hanno lo stesso nome in tutto il pannello, anche in inglese e in spagnolo. [vai: effetti]
  en: Charades, Don’t laugh, Reaction rush and Battle, the webcam minigames, have the same name across the whole panel, in English and Spanish too.
  es: Mímica, No te rías, Reaction rush y Batalla, los minijuegos de la webcam, tienen el mismo nombre en todo el panel, también en inglés y en español.
- «Dai punti» a «Chi ha scritto» in un timer non paga più lo streamer: lì non ha scritto nessuno e il passo salta. E le monete vanno al nome utente, anche a chi si mostra con un nome in un altro alfabeto. [vai: moduli]
  en: “Give or take points” to “Whoever wrote” in a timer no longer pays the streamer: nobody wrote anything there, so the step is skipped. Coins go to the username, even for people who display a name in another alphabet.
  es: «Da o quita puntos» a «Quien ha escrito» en un temporizador ya no le paga al streamer: ahí nadie escribió y el paso se salta. Las monedas van al nombre de usuario, también de quien muestra un nombre en otro alfabeto.
- La moneta di base si chiama «coins» o «monedas» col pannello in inglese o in spagnolo, e l'anteprima dell'importazione dice «Timers» o «Temporizadores». [vai: moduli]
  en: The base currency is called “coins” or “monedas” with the panel in English or Spanish, and the import preview says “Timers” or “Temporizadores”.
  es: La moneda de base se llama «coins» o «monedas» con el panel en inglés o en español, y la vista previa de la importación dice «Timers» o «Temporizadores».
- Chi toglie tutti i posti degli avvisi su Telegram o su Discord non se ne ritrova uno alla lettura dopo: il gruppo o il canale collegato diventa un posto una volta sola, quando arriva.
  en: If you remove all the alert places on Telegram or Discord, you don’t find one back the next time it loads: the connected group or channel becomes a place only once, when it arrives.
  es: Quien quita todos los lugares de los avisos en Telegram o en Discord ya no se encuentra uno de nuevo en la siguiente lectura: el grupo o el canal conectado se vuelve un lugar una sola vez, cuando llega.
- [importante] Nei Giochi c'è l'arena delle emote: chi scrive in chat entra con la sua emote, i combattenti si scontrano da soli e vince l'ultimo in piedi, con premi in monete. [vai: giochi]
  en: Games has the emote arena: whoever writes in chat joins with their emote, the fighters clash on their own and the last one standing wins, with coin prizes.
  es: En Juegos está la arena de emotes: quien escribe en el chat entra con su emote, los luchadores chocan solos y gana el último en pie, con premios en monedas.
  > L'arena delle emote
  > Un gioco per tutta la chat che si guarda in diretta: la apri con !arena, ognuno combatte con la sua emote, e nell'overlay è un elemento dello Studio che sposti e vesti come gli altri.
  en> The emote arena
  en> A game for the whole chat that you watch live: you open it with !arena, everyone fights with their emote, and on the overlay it is a Studio element you move and style like the others.
  es> La arena de emotes
  es> Un juego para todo el chat que se ve en directo: la abres con !arena, cada uno lucha con su emote, y en el overlay es un elemento del Studio que mueves y vistes como los demás.
- Pannello e sito in inglese parlano americano (color, center, behavior), e i suggerimenti a voce propongono parole italiane, perché il riconoscimento è in italiano.
  en: The panel and site in English now speak American (color, center, behavior), and voice suggestions offer Italian words, because recognition is in Italian.
  es: El panel y el sitio en inglés hablan en americano (color, center, behavior), y las sugerencias de voz proponen palabras italianas, porque el reconocimiento está en italiano.
- Una cancellazione o un ban che Twitch rifiuta non risulta più fatto: resta fra le azioni da riprendere, col perché, e un permesso mancante si dice come tale. [vai: scudo]
  en: A deletion or ban that Twitch rejects no longer shows as done: it stays among the actions to retry, with the reason, and a missing permission is reported as such.
  es: Un borrado o un ban que Twitch rechaza ya no figura como hecho: queda entre las acciones por retomar, con el motivo, y un permiso que falta se dice como tal.
- Chi l'antispam ferma al primo messaggio risulta arrivato lo stesso: conta fra le prime volte del rapporto, e il giorno dopo non è di nuovo alla prima volta. [vai: dirette]
  en: People stopped by the antispam on their first message still count as arrived: they’re among the first-timers in the report, and the next day they aren’t first-timers again.
  es: Quien el antispam frena en su primer mensaje figura como llegado igual: cuenta entre las primeras veces del informe, y al día siguiente no vuelve a ser su primera vez.
- [importante] Le novità si leggono anche in inglese e in spagnolo: la finestra del pannello parla la lingua che hai scelto, e la pagina ha un indirizzo per lingua, socialbot.live/en/news e socialbot.live/es/novedades.
  en: What’s new now reads in English and Spanish too: the panel window speaks the language you picked, and the page has an address for each language, socialbot.live/en/news and socialbot.live/es/novedades.
  es: Las novedades se leen también en inglés y en español: la ventana del panel habla el idioma que elegiste, y la página tiene una dirección por idioma, socialbot.live/en/news y socialbot.live/es/novedades.
  > Le novità nella tua lingua
  > Chi usa il pannello in inglese o in spagnolo legge cosa è cambiato nella sua lingua, e cambiare lingua non fa rivedere le novità già lette.
  en> What’s new, in your language
  en> If you use the panel in English or Spanish, you read what changed in your language, and switching languages doesn’t bring back updates you’ve already read.
  es> Las novedades en tu idioma
  es> Si usas el panel en inglés o en español, lees lo que cambió en tu idioma, y cambiar de idioma no te vuelve a mostrar las novedades que ya leíste.
- [importante] In chat c'è !prossima: dice quando è la prossima diretta, con l'ora vera presa dalla tua settimana o dal Programma di Twitch, e nei Moduli c'è $prossima. [vai: moduli]
  en: Chat has !prossima: it says when your next stream is, with the real time taken from your week or from the Twitch Schedule, and Modules have $prossima.
  es: En el chat está !prossima: dice cuándo es el próximo directo, con la hora real tomada de tu semana o del Programa de Twitch, y en los Módulos está $prossima.
  > Il comando !prossima
  > Prima alla domanda «quando sei in diretta?» nessun comando sapeva rispondere con un'ora vera.
  en> The !prossima command
  en> Before, no command could answer “when are you live?” with a real time.
  es> El comando !prossima
  es> Antes, ningún comando sabía responder a «¿cuándo estás en directo?» con una hora real.
- Alla domanda «quando sei in diretta?» il bot risponde con la prossima diretta vera, presa dalla tua settimana o dal Programma di Twitch, e non da un testo scritto a mano.
  en: When asked “when are you live?”, the bot answers with your real next stream, taken from your week or from the Twitch Schedule, not from a handwritten text.
  es: A la pregunta «¿cuándo estás en directo?», el bot responde con el próximo directo real, tomado de tu semana o del Programa de Twitch, y no de un texto escrito a mano.
- [importante] In Account ci sono le «Preferenze del canale»: la lingua del bot in chat, il fuso, come si scrivono date, ore e durate, e da dove si leggono le prossime dirette. [vai: account]
  en: Account has “Channel preferences”: the bot’s language in chat, the time zone, how dates, times and durations are written, and where your next streams are read from.
  es: En Cuenta están las «Preferencias del canal»: el idioma del bot en el chat, la zona horaria, cómo se escriben fechas, horas y duraciones, y de dónde se leen los próximos directos.
  > Le preferenze del canale
  > Prima il bot scriveva le date all'italiana e con l'ora di Roma per tutti, anche per un canale inglese o spagnolo.
  en> Your channel preferences
  en> Before, the bot wrote dates the Italian way and in Rome time for everyone, even for an English or Spanish channel.
  es> Las preferencias del canal
  es> Antes el bot escribía las fechas a la italiana y con la hora de Roma para todos, incluso para un canal en inglés o en español.
- [importante] C'è !channelage, da quanto esiste il canale o quello di chi nomini, e !followage dice il tempo vero di calendario. La risposta di tutti e due la puoi riscrivere, nella lista dei comandi. [vai: moduli]
  en: There’s !channelage, how long your channel or the one you name has existed, and !followage tells the real calendar time. You can rewrite the reply of both, in the list of commands.
  es: Está !channelage, desde cuándo existe el canal o el de quien nombres, y !followage dice el tiempo real de calendario. La respuesta de los dos la puedes reescribir, en la lista de comandos.
  > !followage e !channelage a modo tuo
  > Prima la risposta dei comandi pronti era fissa, e il tempo di !followage contava i mesi da trenta giorni.
  en> !followage and !channelage your way
  en> Before, the built-in commands’ reply was fixed, and !followage’s time counted months as thirty days.
  es> !followage y !channelage a tu manera
  es> Antes la respuesta de los comandos de serie era fija, y el tiempo de !followage contaba los meses de treinta días.
- Nei Moduli $data, $ora e $giorno seguono fuso e formato del canale, e $moneta, $sino, $eta, $colore, $animale, $soldi e $altezza escono nella lingua della chat. [vai: moduli]
  en: In Modules, $data, $ora and $giorno follow your channel’s time zone and format, and $moneta, $sino, $eta, $colore, $animale, $soldi and $altezza come out in the chat’s language.
  es: En los Módulos, $data, $ora y $giorno siguen la zona horaria y el formato del canal, y $moneta, $sino, $eta, $colore, $animale, $soldi y $altezza salen en el idioma del chat.
- [importante] Nell'Overlay Studio c'è il «Conto alla pubblicità»: quanto manca alla prossima pausa di Twitch e, durante la pausa, quanto manca al tuo ritorno. Scende da solo e segue anche i rinvii. [vai: alert]
  en: Overlay Studio has the “Ad countdown”: how long until the next Twitch ad break and, during the break, how long until you’re back. It counts down by itself and follows snoozes too.
  es: En Overlay Studio está la «Cuenta atrás de anuncios»: cuánto falta para la próxima pausa de Twitch y, durante la pausa, cuánto falta para tu regreso. Baja sola y sigue también los aplazamientos.
  > Il conto alla pubblicità, in scena
  > Prima il conto c'era solo nel pannello, per te: chi guardava la diretta non sapeva quando sarebbe arrivata la pausa, né quanto sarebbe durata.
  en> The ad countdown, on screen
  en> Before, the countdown was only in the panel, for you: viewers didn’t know when the break would come or how long it would last.
  es> La cuenta atrás de anuncios, en escena
  es> Antes la cuenta estaba solo en el panel, para ti: quien miraba el directo no sabía cuándo llegaría la pausa ni cuánto duraría.
- Il pannello si apre subito: prima il server si fermava una decina di secondi quasi a ogni apertura, e la copertina finiva su «ci sta mettendo più del solito». Dalla seconda volta il browser tiene i file.
  en: The panel opens right away: before, the server stalled for about ten seconds almost every time, and the cover screen ended up on “this is taking longer than usual”. From the second visit on, the browser keeps the files.
  es: El panel se abre enseguida: antes el servidor se detenía unos diez segundos casi cada vez, y la portada acababa en «está tardando más de lo normal». Desde la segunda vez el navegador guarda los archivos.
- Accanto al nome della moneta scegli come se ne parla, «le tue», «i tuoi», «la tua» o «il tuo»: !giochi dice «I tuoi Semi di girasole», non più «Le tue Semi di girasole». [vai: giochi]
  en: Next to the coin name you choose its gender and number, so it’s spoken of correctly: in Italian, !giochi now says “I tuoi Semi di girasole”, no longer “Le tue Semi di girasole”.
  es: Junto al nombre de la moneda eliges su género y su número, así se habla bien de ella: en italiano, !giochi dice «I tuoi Semi di girasole» y ya no «Le tue Semi di girasole».
- Gli aggiornamenti di SocialBot aspettano che nessuno sia in diretta prima di riavviare il bot, e mentre si preparano non gli rubano velocità: niente chat o overlay fermi in piena serata.
  en: SocialBot updates wait until nobody is live before restarting the bot, and while they get ready they don’t slow it down: no chat or overlay freezing in the middle of a stream.
  es: Las actualizaciones de SocialBot esperan a que nadie esté en directo antes de reiniciar el bot, y mientras se preparan no le quitan velocidad: nada de chat ni overlay parados en pleno directo.
- [importante] CONTATORify conta le morti col numero dei giochi stessi: i souls dal file di DSDeaths, Minecraft Java dal suo registro, nella lingua in cui giochi. [vai: moduli]
  en: CONTATORify counts deaths with the games’ own numbers: the souls games from the DSDeaths file, Minecraft Java from its log, in the language you play in.
  es: CONTATORify cuenta las muertes con el número de los propios juegos: los souls desde el archivo de DSDeaths, Minecraft Java desde su registro, en el idioma en que juegas.
  > Le morti contate dal gioco
  > Per i souls DSDeaths legge il numero dalla memoria del gioco; per Minecraft il pannello legge il registro con le frasi di morte del tuo gioco e conta solo le tue. Scegli il file o la cartella, e in diretta il contatore sale da solo.
  en> Deaths counted by the game
  en> For the souls games DSDeaths reads the number from the game’s memory; for Minecraft the panel reads the log with your game’s death messages and counts only yours. Choose the file or the folder, and when you’re live the counter goes up by itself.
  es> Las muertes contadas por el juego
  es> Para los souls DSDeaths lee el número de la memoria del juego; para Minecraft el panel lee el registro con las frases de muerte de tu juego y cuenta solo las tuyas. Elige el archivo o la carpeta, y en directo el contador sube solo.
- Il riconoscimento della schermata di morte continua anche col pannello dietro al gioco: prima, dopo cinque minuti, Chrome lo faceva guardare una volta al minuto e le morti si perdevano. [vai: moduli]
  en: Death screen recognition keeps going with the panel behind the game: before, after five minutes Chrome let it look only once a minute, and deaths got lost.
  es: El reconocimiento de la pantalla de muerte sigue funcionando con el panel detrás del juego: antes, a los cinco minutos, Chrome lo dejaba mirar una vez por minuto y se perdían muertes.
- Col pannello aperto in due schede le morti si contano una volta sola: guarda una scheda, e se la chiudi continua l'altra. [vai: moduli]
  en: With the panel open in two tabs, deaths are counted only once: one tab watches, and if you close it the other takes over.
  es: Con el panel abierto en dos pestañas, las muertes se cuentan una sola vez: mira una pestaña, y si la cierras sigue la otra.
- La privacy dice cosa arriva al server dal contatore delle morti, strada per strada: dallo schermo solo «+1», dalle altre il numero con la partita, il nome del file o il giocatore.
  en: The privacy notice says what reaches the server from the death counter, source by source: from the screen only “+1”, from the others the number with the match, the file name or the player.
  es: La política de privacidad dice qué llega al servidor desde el contador de muertes, fuente por fuente: desde la pantalla solo «+1», desde las otras el número con la partida, el nombre del archivo o el jugador.
- Nella catena di parole ogni parola buona ha la sua risposta, con le due lettere da cui si riparte: prima passava in silenzio e sembrava che il gioco non andasse. [vai: giochi]
  en: In the word chain every valid word gets its own reply, with the two letters to continue from: before, it went by in silence and the game looked broken.
  es: En la cadena de palabras cada palabra válida tiene su respuesta, con las dos letras desde las que se sigue: antes pasaba en silencio y parecía que el juego no funcionaba.
- [importante] Nella scheda «Negozio» apri il negozio del canale: chi guarda spende le monete con !compra, per un effetto, il VIP, un ruolo su Discord, una canzone o un oggetto da tenere. [vai: negozio]
  en: In the “Shop” tab you open the channel shop: viewers spend their coins with !compra on an effect, VIP, a Discord role, a song or an item to keep.
  es: En la pestaña «Tienda» abres la tienda del canal: quien mira gasta sus monedas con !compra en un efecto, el VIP, un rol de Discord, una canción o un objeto para guardar.
  > Il negozio del canale
  > Le monete guadagnate stando in chat adesso si spendono: tu decidi cosa c'è, quanto costa e chi lo compra, e se qualcosa non parte le monete tornano.
  en> The channel shop
  en> The coins earned by being in chat can now be spent: you decide what’s there, what it costs and who can buy it, and if something doesn’t go through the coins come back.
  es> La tienda del canal
  es> Las monedas ganadas estando en el chat ahora se gastan: tú decides qué hay, cuánto cuesta y quién lo compra, y si algo no sale las monedas vuelven.
- L'informativa sulla privacy dice cosa tiene il negozio: chi ha comprato cosa e quando, per un anno, e gli oggetti nella borsa finché l'articolo resta.
  en: The privacy notice says what the shop keeps: who bought what and when, for a year, and the items in the bag for as long as the item is there.
  es: La política de privacidad dice qué guarda la tienda: quién compró qué y cuándo, durante un año, y los objetos de la bolsa mientras el artículo siga ahí.
- In chat il bot risponde a chi parla a lui: chi parla di bot, risponde a un altro spettatore o scrive il nome dello streamer non riceve più frasi a caso. [vai: personalita]
  en: In chat the bot answers whoever is talking to it: people talking about bots, replying to another viewer or writing the streamer’s name no longer get random lines.
  es: En el chat el bot responde a quien le habla a él: quien habla de bots, responde a otro espectador o escribe el nombre del streamer ya no recibe frases al azar.
- Il gioco e la durata della diretta il bot li dice a chi li chiede davvero, non a chi scrive «da quanto tempo non ci vediamo». [vai: personalita]
  en: The bot says what game it is and how long the stream has been going to people who actually ask, not to someone writing “long time no see”.
  es: El juego y la duración del directo el bot los dice a quien los pregunta de verdad, no a quien escribe «cuánto tiempo sin vernos».
- [importante] Negli alert di follow, sub, bit e raid scegli chi li mostra: SocialBot, Twitch o tutti e due. Con Twitch il nostro non parte, e widget e obiettivi contano lo stesso. [vai: alert]
  en: In follow, sub, bits and raid alerts you choose who shows them: SocialBot, Twitch or both. With Twitch ours doesn’t play, and widgets and goals still count.
  es: En las alertas de follow, sub, bits y raid eliges quién las muestra: SocialBot, Twitch o las dos. Con Twitch la nuestra no sale, y los widgets y los objetivos cuentan igual.
  > Gli alert di Twitch, i nostri o tutti e due
  > Prima chi usava già gli alert di Twitch doveva spegnere i nostri, o li vedeva due volte. Twitch non lascia cambiarli da fuori: si impostano su Twitch, e qui decidi se parte anche il nostro.
  en> Twitch’s alerts, ours, or both
  en> Before, if you already used Twitch’s alerts you had to turn ours off, or you saw them twice. Twitch doesn’t let them be changed from outside: you set them up on Twitch, and here you decide whether ours plays too.
  es> Las alertas de Twitch, las nuestras o las dos
  es> Antes, quien ya usaba las alertas de Twitch tenía que apagar las nuestras, o las veía dos veces. Twitch no deja cambiarlas desde fuera: se configuran en Twitch, y aquí decides si sale también la nuestra.
- Fra le vesti dell'overlay c'è «Stile Twitch»: niente riquadro, l'immagine grande sopra e il nome in viola, come negli alert di Twitch, e poi cambi quello che vuoi. [vai: alert]
  en: Among the overlay looks there’s “Stile Twitch”: no box, a big image on top and the name in purple, like Twitch’s alerts, and then you change whatever you want.
  es: Entre los aspectos del overlay está «Stile Twitch»: sin recuadro, la imagen grande arriba y el nombre en morado, como en las alertas de Twitch, y luego cambias lo que quieras.

- Il bot ringrazia per follow, abbonamenti, raid, Bit, shoutout e premi a punti canale nella lingua della chat e col tono scelto, con frasi che ogni canale gira a modo suo. [vai: personalita]
  en: The bot thanks people for follows, subs, raids, Bits, shoutouts and channel point rewards in the chat’s language and in the tone you picked, with lines each channel rotates its own way.
  es: El bot agradece follows, suscripciones, raids, Bits, shoutouts y premios de puntos del canal en el idioma del chat y con el tono elegido, con frases que cada canal rota a su manera.
- A diretta finita il bot saluta la chat, e dopo un rinnovo ringrazia per i mesi di abbonamento. Chi regala abbonamenti riceve il grazie una volta sola, e chi li riceve non viene più ringraziato al posto suo.
  en: When the stream ends the bot says goodbye to chat, and after a resub it thanks people for their months. Whoever gifts subs is thanked once, and those who receive them are no longer thanked in their place.
  es: Al terminar el directo el bot se despide del chat, y tras una renovación agradece los meses. Quien regala suscripciones recibe las gracias una vez, y a quien las recibe ya no se le agradece en su lugar.
- L'hype train, la pubblicità, il promemoria dei link e !treno parlano nella lingua del tuo canale: le loro frasi stanno in Personalità, e un testo che avevi cambiato resta il tuo. [vai: personalita]
  en: The hype train, ads, the links reminder and !treno speak your channel’s language: their lines live in Personality, and a text you had changed stays yours.
  es: El hype train, la publicidad, el recordatorio de enlaces y !treno hablan el idioma de tu canal: sus frases están en Personalidad, y un texto que habías cambiado sigue siendo tuyo.
- Quando fai partire un raid dalla Regia, il bot lo dice in chat col nome del canale dove state andando. [vai: regia]
  en: When you start a raid from Control room, the bot says so in chat with the name of the channel you’re heading to.
  es: Cuando inicias un raid desde Realización, el bot lo dice en el chat con el nombre del canal al que van.
- Gli avvisi di diretta su Telegram e su Discord si aprono con una frase che cambia a ogni diretta, nella lingua del canale, e il riquadro di Discord parla quella lingua. Un testo scritto da te per un posto vale ancora.
  en: Live alerts on Telegram and Discord open with a line that changes every stream, in the channel’s language, and the Discord box speaks that language. A text you wrote for a place still applies.
  es: Los avisos de directo en Telegram y Discord empiezan con una frase que cambia en cada directo, en el idioma del canal, y el recuadro de Discord habla ese idioma. Un texto que escribiste para un lugar sigue valiendo.
- [importante] In Personalità c'è «Le frasi del bot»: i momenti in cui il bot parla da solo, con le frasi che userebbe adesso, e per ognuno tieni le nostre, aggiungi le tue, usi solo le tue o lo spegni. [vai: personalita]
  en: Personality has “The bot’s lines”: the moments when the bot speaks on its own, with the lines it would use now, and for each one you keep ours, add yours, use only yours or switch it off.
  es: En Personalidad está «Las frases del bot»: los momentos en que el bot habla por su cuenta, con las frases que usaría ahora, y para cada uno te quedas con las nuestras, añades las tuyas, usas solo las tuyas o lo apagas.
  > Le frasi del bot, a modo tuo
  > Prima il bot diceva le stesse frasi in tutti i canali, in italiano anche a una chat inglese. Cambiarle voleva dire cercare caselle sparse, e per la maggior parte non c'erano.
  en> The bot’s lines, your way
  en> Before, the bot said the same lines on every channel, in Italian even to an English chat. Changing them meant hunting for scattered boxes, and for most of them there were none.
  es> Las frases del bot, a tu manera
  es> Antes el bot decía las mismas frases en todos los canales, en italiano incluso a un chat en inglés. Cambiarlas quería decir buscar casillas sueltas, y para la mayoría no había.
- Il nome della tua community lo scrivi in «Le frasi del bot», e il bot lo usa nelle frasi che parlano a tutta la chat. «Prova» mostra le prossime frasi con dati di esempio, senza consumarle. [vai: personalita]
  en: You write your community’s name in “The bot’s lines”, and the bot uses it in the lines that talk to the whole chat. “Try it” shows the next lines with sample data, without using them up.
  es: El nombre de tu comunidad lo escribes en «Las frases del bot», y el bot lo usa en las frases que hablan a todo el chat. «Probar» muestra las próximas frases con datos de ejemplo, sin gastarlas.
- Dove una frase del bot ha una faccina, esce un'emote allegra che la tua chat usa spesso, se ce n'è una: mai una triste dopo un grazie.
  en: Where a bot line has a face, a cheerful emote your chat uses often comes out, if there is one: never a sad one after a thank-you.
  es: Donde una frase del bot tiene una carita, sale un emote alegre que tu chat usa a menudo, si lo hay: nunca uno triste tras un gracias.
## 2026-09-27

- [importante] In «Strumenti» ci sono i pannelli per Twitch: tutti nello stesso stile, e già pieni dei link e delle descrizioni che il canale conosce. [vai: pannelli]
  en: “Tools” now has panels for Twitch: all in the same style, and already filled with the links and descriptions your channel knows.
  es: En «Herramientas» están los paneles para Twitch: todos con el mismo estilo, y ya llenos de los enlaces y las descripciones que el canal conoce.
  > I pannelli del canale senza riscriverli
  > Link e descrizioni vengono da quello che hai già: pagina link, social, settimana, Discord, donazioni. Scarichi tutto in un file, pronto da mettere su Twitch.
  en> Your channel panels without rewriting them
  en> Links and descriptions come from what you already have: link page, socials, week, Discord, donations. You download it all in one file, ready to put on Twitch.
  es> Los paneles del canal sin reescribirlos
  es> Enlaces y descripciones salen de lo que ya tienes: página de enlaces, redes, semana, Discord, donaciones. Lo descargas todo en un archivo, listo para poner en Twitch.
- Nel media kit il testo sulla fascia del contatto si legge con qualunque colore della pagina link: con alcuni accenti prima restava troppo tenue.
  en: In the media kit, the text on the contact band is readable with any link page color: with some accents it used to be too faint.
  es: En el media kit, el texto de la franja de contacto se lee con cualquier color de la página de enlaces: con algunos acentos antes quedaba demasiado tenue.
- Ogni scheda del pannello ha il suo manuale: Stato, Effetti e Community si aggiungono agli altri, che ora dicono le etichette e i messaggi che vedi davvero.
  en: Every tab in the panel has its own manual: Status, Effects and Community join the others, which now use the labels and messages you actually see.
  es: Cada pestaña del panel tiene su manual: Estado, Efectos y Comunidad se suman a los demás, que ahora dicen las etiquetas y los mensajes que ves de verdad.
- In chat «!bot» e «!ia» rispondono sempre, anche con i comandi base spenti: fra i comandi pronti non si spengono, non si rinominano e non si riservano più. [vai: moduli]
  en: In chat, “!bot” and “!ia” always answer, even with the basic commands turned off: among the built-in commands they can no longer be turned off, renamed or restricted.
  es: En el chat, «!bot» e «!ia» responden siempre, incluso con los comandos básicos apagados: entre los comandos de serie ya no se apagan, no se renombran y no se reservan.
- Con la gestione dei comandi dalla chat accesa, «!comando lista» lo può scrivere chiunque: aggiungere, cambiare e togliere comandi resta ai moderatori. [vai: moduli]
  en: With command management from chat turned on, anyone can type “!comando lista”: adding, changing and removing commands stays with the mods.
  es: Con la gestión de comandos desde el chat activada, «!comando lista» lo puede escribir cualquiera: añadir, cambiar y quitar comandos sigue siendo cosa de los moderadores.
- La guida dei contatori e il tasto «Accendi a schermo» non dicono più che il numero riparte da zero: si accende col numero a cui è arrivato. [vai: moduli]
  en: The counters guide and the “Show on screen” button no longer say the number starts again from zero: it turns on at the number it had reached.
  es: La guía de los contadores y el botón «Encender en pantalla» ya no dicen que el número vuelve a empezar de cero: se enciende con el número al que había llegado.
- Nell'elenco dei moduli il riassunto dell'azione «Contatore» dice se azzera o imposta il numero: prima diceva sempre che lo aumentava. [vai: moduli]
  en: In the modules list, the summary of the “Counter” action says whether it resets or sets the number: before, it always said it increased it.
  es: En la lista de módulos, el resumen de la acción «Contador» dice si pone a cero o fija el número: antes siempre decía que lo aumentaba.
- «Salva i comandi» salva le righe della sua lista: un gioco rimesso com'era di serie nella scheda Comandi non torna più come lo mostrava ancora la scheda Giochi. [vai: moduli]
  en: “Save the commands” saves the rows of its own list: a game reset to its default in the Commands tab no longer comes back the way the Games tab was still showing it.
  es: «Guardar los comandos» guarda las filas de su lista: un juego devuelto a como venía de serie en la pestaña Comandos ya no vuelve como lo seguía mostrando la pestaña Juegos.
- L'editor dei moduli e la pagina di ascolto vocale mandano nelle schede di oggi: Comandi vocali per il microfono e il permesso di gestione canale, Effetti & suoni, Musica. [vai: moduli]
  en: The module editor and the voice listening page point to today’s tabs: Voice commands for the microphone and the channel management permission, Effects & sounds, Music.
  es: El editor de módulos y la página de escucha por voz llevan a las pestañas de hoy: Comandos de voz para el micrófono y el permiso de gestión del canal, Efectos y sonidos, Música.
- Nel giro guidato di Comandi vocali il passo sul microfono indica il tasto «Apri l'ascolto vocale», non più l'interruttore dei momenti salienti. [vai: ascolto]
  en: In the Voice commands guided tour, the microphone step points to the “Open voice listening” button, no longer the highlights switch.
  es: En el recorrido guiado de Comandos de voz, el paso del micrófono señala el botón «Abre la escucha por voz», ya no el interruptor de los momentos destacados.
- L'azione «Metti una canzone in coda» e l'importazione da un altro bot non parlano più di un add-on Musica: le richieste musicali sono nel piano Essenziale. [vai: moduli]
  en: The “Queue a song” action and importing from another bot no longer mention a Music add-on: song requests are in the Essenziale plan.
  es: La acción «Pon una canción en cola» y la importación desde otro bot ya no hablan de un extra de Música: las peticiones musicales están en el plan Essenziale.
- Una donazione mandata dai Connettori avanzati senza valuta, o con una valuta sconosciuta, entra con quella del canale: prima la richiesta falliva. [vai: moduli]
  en: A donation sent through the Advanced connectors with no currency, or an unknown one, comes in with the channel’s currency: before, the request failed.
  es: Una donación enviada por los Conectores avanzados sin moneda, o con una moneda desconocida, entra con la del canal: antes la petición fallaba.
- «Salva aspetto» dei contatori non rende più nero pieno lo sfondo: resta semitrasparente come quello di serie, anche quando cambi colore. [vai: moduli]
  en: “Save look” on counters no longer turns the background solid black: it stays semi-transparent like the default one, even when you change the color.
  es: «Guardar aspecto» de los contadores ya no deja el fondo negro lleno: sigue semitransparente como el de serie, aunque cambies el color.
- Momenti salienti: la sensibilità salvata mentre il server ti sta già ascoltando vale entro un minuto, senza aspettare la diretta dopo. [vai: ascolto]
  en: Highlights: a sensitivity saved while the server is already listening to you takes effect within a minute, without waiting for the next stream.
  es: Momentos destacados: la sensibilidad guardada mientras el servidor ya te está escuchando vale en menos de un minuto, sin esperar al siguiente directo.
- Un modulo a tempo, su un evento, a voce o da Telegram con «Costa» o «Serve almeno» non toglie più monete a te né a nessuno: paga solo chi lo usa scrivendo in chat. [vai: moduli]
  en: A module run by a timer, an event, your voice or Telegram with “Cost” or “Needs at least” no longer takes coins from you or anyone: only people using it by typing in chat pay.
  es: Un módulo con temporizador, por evento, por voz o desde Telegram con «Cuesta» o «Hace falta al menos» ya no te quita monedas ni a ti ni a nadie: solo paga quien lo usa escribiendo en el chat.
- Nell'azione «Aspetta» il campo arriva a 30 secondi, quanto il bot aspetta davvero, e il testo sull'overlay resta a schermo al massimo 30 secondi, come dice il suo campo. [vai: moduli]
  en: In the “Wait” action the field goes up to 30 seconds, which is how long the bot really waits, and overlay text stays on screen for at most 30 seconds, as its field says.
  es: En la acción «Espera» el campo llega a 30 segundos, lo que el bot espera de verdad, y el texto del overlay se queda en pantalla como mucho 30 segundos, como dice su campo.
- La carta «Comando vocale» dice che l'ascolto funziona anche fuori da Chrome ed Edge, col motore locale che la prima volta scarica un modello. [vai: ascolto]
  en: The “Voice command” card says listening also works outside Chrome and Edge, with the local engine that downloads a model the first time.
  es: La tarjeta «Comando por voz» dice que la escucha funciona también fuera de Chrome y Edge, con el motor local que la primera vez descarga un modelo.
- Nell'editor dei moduli inneschi, eventi, azioni e il riassunto di ogni modulo si leggono in inglese e in spagnolo, come il resto del pannello. [vai: moduli]
  en: In the module editor, triggers, events, actions and each module’s summary read in English and Spanish, like the rest of the panel.
  es: En el editor de módulos, los disparadores, los eventos, las acciones y el resumen de cada módulo se leen en inglés y en español, como el resto del panel.
- I campi dell'editor dei moduli, i tasti Prova, Modifica ed Elimina e i Connettori avanzati si leggono anche in inglese e in spagnolo. [vai: moduli]
  en: The module editor’s fields, the Test, Edit and Delete buttons and the Advanced connectors read in English and Spanish too.
  es: Los campos del editor de módulos, los botones Probar, Editar y Eliminar y los Conectores avanzados se leen también en inglés y en español.
- La pagina di ascolto vocale si legge in inglese e in spagnolo, nella lingua del pannello, registro compreso. Il riconoscimento resta in italiano. [vai: ascolto]
  en: The voice listening page reads in English and Spanish, in the panel’s language, log included. Recognition stays in Italian.
  es: La página de escucha por voz se lee en inglés y en español, en el idioma del panel, registro incluido. El reconocimiento sigue en italiano.
- I pannelli per Twitch si scaricano tre volte più definiti: sul telefono bordi e scritte restano netti. Quelli che hai già caricato vanno riscaricati e rimessi. [vai: pannelli]
  en: Twitch panels download three times sharper: on phones, edges and text stay crisp. The ones you’ve already uploaded need to be downloaded and put back.
  es: Los paneles para Twitch se descargan con el triple de definición: en el teléfono bordes y textos quedan nítidos. Los que ya subiste hay que volver a descargarlos y ponerlos.
- Il cursore disegnato c'è anche sul selettore dei colori, su «scegli file» e nei campi dove si scrive: nel pannello non resta nessun cursore di sistema.
  en: The hand-drawn cursor now also shows on the color picker, on “choose file” and in text fields: no system cursor is left in the panel.
  es: El cursor dibujado está también en el selector de colores, en «elegir archivo» y en los campos donde se escribe: en el panel no queda ningún cursor del sistema.
- La pagina iniziale in inglese e in spagnolo ha nella sua lingua anche il piede, il riquadro per dare una mano e l'avviso dei cookie: prima restavano in italiano.
  en: The home page in English and Spanish now has its footer, the box for helping out and the cookie notice in its own language too: before, they stayed in Italian.
  es: La portada en inglés y en español tiene en su idioma también el pie, el recuadro para echar una mano y el aviso de cookies: antes se quedaban en italiano.
- Anche nel pannello il piede e l'avviso dei cookie seguono la lingua che scegli, e cambiano insieme a lei.
  en: In the panel too, the footer and the cookie notice follow the language you choose, and change along with it.
  es: También en el panel el pie y el aviso de cookies siguen el idioma que eliges, y cambian junto con él.
- Privacy e termini si leggono anche in inglese e in spagnolo, ognuno col suo indirizzo: il testo di riferimento resta quello italiano, e le traduzioni lo dicono in cima.
  en: Privacy and terms can now be read in English and Spanish too, each at its own address: the Italian text remains the reference, and the translations say so at the top.
  es: Privacidad y términos se leen también en inglés y en español, cada uno en su dirección: el texto de referencia sigue siendo el italiano, y las traducciones lo dicen arriba.
- La transizione scelta in un tasto di CONSOLify o in un Modulo resta dov'è e parte davvero: prima spariva appena salvata. [vai: consolify]
  en: The transition chosen in a CONSOLify key or a Module stays put and really plays: before, it disappeared as soon as it was saved.
  es: La transición elegida en una tecla de CONSOLify o en un Módulo se queda donde está y arranca de verdad: antes desaparecía nada más guardarla.
- Un'idea pronta di CONSOLify crea il tasto coi passi da riempire segnati «da completare», e un passo aggiunto si salva subito: prima i passi vuoti sparivano e il tasto restava lì senza fare niente. [vai: consolify]
  en: A ready-made CONSOLify idea creates the key with the steps to fill in marked “unfinished”, and a step you add is saved right away: before, empty steps vanished and the key sat there doing nothing.
  es: Una idea lista de CONSOLify crea la tecla con los pasos por llenar marcados «por completar», y un paso añadido se guarda enseguida: antes los pasos vacíos desaparecían y la tecla se quedaba sin hacer nada.
- Quando una pagina di CONSOLify ha già 48 tasti, anche «Duplica» e «Sposta nella pagina» si fermano e dicono che è piena: prima il tasto in più spariva senza avviso. [vai: consolify]
  en: When a CONSOLify page already has 48 keys, “Duplicate” and “Move to page” stop too and say it’s full: before, the extra key vanished without warning.
  es: Cuando una página de CONSOLify ya tiene 48 teclas, también «Duplicar» y «Mover a la página» se detienen y dicen que está llena: antes la tecla de más desaparecía sin avisar.
- Nel formato «libero» di CONSOLify, in modifica, c'è il «+» in fondo alla pagina: prima lì non c'era modo di creare un tasto nuovo. [vai: consolify]
  en: In CONSOLify’s “free” layout, while editing, there’s a “+” at the bottom of the page: before, there was no way to create a new key there.
  es: En el formato «libre» de CONSOLify, al editar, está el «+» al final de la página: antes ahí no había forma de crear una tecla nueva.
- Le clip fatte con «Crea clip» in Regia finiscono in «Ultime clip», nel rapporto della serata e nelle statistiche, col motivo «dalla Regia». [vai: clip]
  en: Clips made with “Create clip” in the Control room end up in “Latest clips”, in the night’s report and in the stats, with the reason “from the Control room”.
  es: Los clips hechos con «Crear clip» en Realización acaban en «Últimos clips», en el informe de la noche y en las estadísticas, con el motivo «desde Realización».
- Clip e Musica parlano tutte e tre le lingue anche nei pezzi rimasti in italiano o in inglese, e il muro delle clip automatiche dice che «non sono» nel tuo piano. [vai: clip]
  en: Clips and Music speak all three languages even in the bits that had stayed in Italian or English, and the automatic clips wall says they’re “not” in your plan.
  es: Clips y Música hablan los tres idiomas también en las partes que se habían quedado en italiano o en inglés, y el muro de los clips automáticos dice que «no están» en tu plan.
- Se nella Musica manca il permesso dei punti canale, il riquadro porta dritto a concederlo: prima rimandava a una sezione che non c'è più. [vai: musica]
  en: If Music is missing the channel points permission, the box takes you straight to granting it: before, it pointed to a section that no longer exists.
  es: Si en Música falta el permiso de los puntos de canal, el recuadro lleva directo a concederlo: antes mandaba a una sección que ya no existe.
- In inglese la Regia si chiama «Control room» anche nel menù, e la sua guida elenca le azioni rapide che ci sono davvero: clip, marker, pubblicità, raid. [vai: regia]
  en: In English, Regia is called “Control room” in the menu too, and its guide lists the quick actions that really exist: clips, markers, ads, raids.
  es: En inglés, Realización se llama «Control room» también en el menú, y su guía enumera las acciones rápidas que existen de verdad: clips, marcadores, publicidad, raids.
- «Chi guarda di più» vuota non chiede più di accendere un conteggio che è già acceso: dice che nessuna ora è stata ancora contata, e solo se l'hai spento ti dice dove riaccenderlo. [vai: statistiche]
  en: An empty “Who watches the most” no longer asks you to turn on a count that’s already on: it says no hours have been counted yet, and only if you turned it off does it tell you where to turn it back on.
  es: «Quién mira más» vacío ya no pide activar un conteo que ya está activo: dice que todavía no se contó ninguna hora, y solo si lo apagaste te dice dónde volver a encenderlo.
- Collegando la regia da CONSOLify leggi il motivo vero quando non va (password sbagliata, indirizzo di rete, programma spento), e «Oppure a mano» si prova anche senza password. [vai: consolify]
  en: When you connect the program from CONSOLify, you read the real reason when it fails (wrong password, network address, program off), and “Or by hand” can be tried without a password too.
  es: Al conectar el programa desde CONSOLify lees el motivo real cuando falla (contraseña equivocada, dirección de red, programa apagado), y «O a mano» se prueba también sin contraseña.
- Nella scheda Stato, in «Quando dev'essere attivo», restano «Sempre» e «Solo quando sei in diretta»: «Manuale» faceva lo stesso di «Sempre», e chi l'aveva scelto ora legge «Sempre». [vai: stato]
  en: In the Status tab, under “When it should be active”, “Always” and “Only when you’re live” remain: “Manual” did the same as “Always”, and whoever had picked it now sees “Always”.
  es: En la pestaña Estado, en «Cuándo debe estar activo», quedan «Siempre» y «Solo cuando estás en directo»: «Manual» hacía lo mismo que «Siempre», y quien lo había elegido ahora lee «Siempre».
- Su Kick il bot ubbidisce all'interruttore e alla modalità: spento non risponde più, e con «Solo quando sei in diretta» risponde solo mentre Kick dice che sei in onda. [vai: stato]
  en: On Kick the bot obeys the switch and the mode: when off it no longer answers, and with “Only when you’re live” it answers only while Kick says you’re on air.
  es: En Kick el bot obedece al interruptor y al modo: apagado ya no responde, y con «Solo cuando estás en directo» responde solo mientras Kick dice que estás al aire.
- Per i canali nati su YouTube la chat delle dirette parte davvero: prima la levetta restava alzata e il bot non la leggeva mai. [vai: account]
  en: For channels that started on YouTube, live chat really starts: before, the toggle stayed on and the bot never read it.
  es: En los canales nacidos en YouTube, el chat de los directos arranca de verdad: antes el interruptor seguía encendido y el bot nunca lo leía.
- La scheda Stato di un canale Kick, YouTube o Discord non chiede più i permessi di Twitch, e «in chat adesso» guarda la chat della piattaforma del canale. [vai: stato]
  en: The Status tab of a Kick, YouTube or Discord channel no longer asks for Twitch permissions, and “in chat now” looks at the chat of the channel’s platform.
  es: La pestaña Estado de un canal de Kick, YouTube o Discord ya no pide los permisos de Twitch, y «en el chat ahora» mira el chat de la plataforma del canal.
- La carta «Attiva il bot» dice il vero sui permessi: Twitch ne chiede uno per ogni funzione che li usa, e l'elenco intero lo vedi prima di confermare. [vai: stato]
  en: The “Activate the bot” card tells the truth about permissions: Twitch asks for one for each feature that uses them, and you see the full list before confirming.
  es: La tarjeta «Activa el bot» dice la verdad sobre los permisos: Twitch pide uno por cada función que los usa, y la lista entera la ves antes de confirmar.
- In «Le tue piattaforme» un canale Kick, YouTube o Discord non vede più Twitch «da sistemare»: la riga dice che Twitch è un canale a sé, e come entrarci. [vai: account]
  en: In “Your platforms”, a Kick, YouTube or Discord channel no longer sees Twitch as “needs a fix”: the row says Twitch is a separate channel, and how to get into it.
  es: En «Tus plataformas», un canal de Kick, YouTube o Discord ya no ve Twitch «hay que arreglarla»: la fila dice que Twitch es un canal aparte, y cómo entrar en él.
- Se dai i permessi entrando su Twitch con un altro account, il pannello te lo dice al ritorno e ti propone di riprovare, invece di tornare in silenzio. [vai: stato]
  en: If you grant permissions while signed in to Twitch with another account, the panel tells you when you come back and offers to try again, instead of returning in silence.
  es: Si das los permisos entrando en Twitch con otra cuenta, el panel te lo dice al volver y te propone reintentar, en lugar de volver en silencio.
- Un moderatore non vede più i tasti per pagare, aggiungere un extra o aprire il portale dei pagamenti: sono del proprietario, e prima «Attiva» faceva pagare il canale del moderatore. [vai: sottoscrizione]
  en: A moderator no longer sees the buttons for paying, adding an extra or opening the payment portal: they’re the owner’s, and before, “Activate” charged the moderator’s channel.
  es: Un moderador ya no ve los botones para pagar, añadir un extra o abrir el portal de pagos: son del propietario, y antes «Activar» le cobraba al canal del moderador.
- Chi ha già il Base e nessun extra, nella scheda Abbonamento, vede solo quanto costano gli extra che aggiunge: prima il totale contava di nuovo il canone Base. [vai: sottoscrizione]
  en: Anyone who already has Base and no extras sees, in the Subscription tab, only the cost of the extras they add: before, the total counted the Base fee again.
  es: Quien ya tiene el Base y ningún extra ve en la pestaña Suscripción solo lo que cuestan los extras que añade: antes el total volvía a contar la cuota del Base.
- In «Cosa hai acceso» della scheda Abbonamento ci sono anche «Bot su Telegram» e «Studio Web», che il Base comprende e mancavano dall'elenco. [vai: sottoscrizione]
  en: The Subscription tab’s “What you have on” now also lists “Bot on Telegram” and “Web Studio”, which Base includes and were missing from the list.
  es: En «Qué tienes activo» de la pestaña Suscripción están también «Bot en Telegram» y «Estudio Web», que el Base incluye y faltaban en la lista.
- Quando andryxify ti apre o ti chiude una funzione a mano, il pannello lo dice con il suo nome: prima scriveva «il proprietario», che sembrava voler dire te. [vai: sottoscrizione]
  en: When andryxify opens or closes a feature for you by hand, the panel says so by name: before, it wrote “the owner”, which seemed to mean you.
  es: Cuando andryxify te abre o te cierra una función a mano, el panel lo dice con su nombre: antes escribía «el propietario», que parecía querer decir tú.
- Invitando un moderatore, il pannello dice che entrerà con il suo account sulla piattaforma che hai scelto, non più «con Twitch» anche per Kick e YouTube. [vai: account]
  en: When you invite a moderator, the panel says they’ll sign in with their account on the platform you chose, no longer “with Twitch” for Kick and YouTube too.
  es: Al invitar a un moderador, el panel dice que entrará con su cuenta en la plataforma que elegiste, ya no «con Twitch» también para Kick y YouTube.
- Quando il bot perde la chat, il messaggio su Telegram nomina il tasto giusto, «Ricollega i permessi» nella scheda Stato.
  en: When the bot loses the chat, the Telegram message names the right button, “Reconnect permissions” in the Status tab.
  es: Cuando el bot pierde el chat, el mensaje de Telegram nombra el botón correcto, «Reconecta los permisos» en la pestaña Estado.
- Su un dispositivo che non gestisce le passkey il pannello dice solo che non si può, senza più aggiungere subito dopo «Passkey creata!». [vai: account]
  en: On a device that doesn’t support passkeys, the panel just says it can’t be done, without adding “Passkey created!” right after.
  es: En un dispositivo que no admite passkeys, el panel solo dice que no se puede, sin añadir justo después «¡Passkey creada!».
- Un invito da moderatore scaduto si vede come «invito scaduto», da rigenerare, invece di un «valido fino al» con una data già passata. [vai: account]
  en: An expired moderator invite shows as “invite expired”, to be regenerated, instead of “valid until” with a date already gone.
  es: Una invitación de moderador caducada se ve como «invitación caducada», para regenerar, en lugar de un «válida hasta el» con una fecha ya pasada.
- Invitando un moderatore puoi scrivere il nome come lo vedi sulla piattaforma, anche con maiuscole o punti: si legge come quando quella persona entra. [vai: account]
  en: When you invite a moderator you can type the name as you see it on the platform, even with capitals or dots: it’s read the same way as when that person signs in.
  es: Al invitar a un moderador puedes escribir el nombre como lo ves en la plataforma, incluso con mayúsculas o puntos: se lee igual que cuando esa persona entra.
- L'avviso «Spotify non è collegato» arriva solo a chi ha le richieste musicali accese: chi spegne il comando !sr non lo vede più. [vai: musica]
  en: The “Spotify is not connected” notice only goes to people with song requests turned on: if you turn off the !sr command, you no longer see it.
  es: El aviso «Spotify no está conectado» llega solo a quien tiene las peticiones musicales activadas: quien apaga el comando !sr ya no lo ve.
- L'avviso «Non hai ancora un comando tuo» non conta più i due moduli del kit di partenza lasciati com'erano: prima non compariva mai. [vai: moduli]
  en: The “You don’t have a command of your own yet” notice no longer counts the two starter-kit modules left untouched: before, it never appeared.
  es: El aviso «Todavía no tienes un comando tuyo» ya no cuenta los dos módulos del kit de inicio que quedaron como estaban: antes nunca aparecía.
- Sotto i punti della chat sparisce la casella «Solo mentre sei in diretta», che non cambiava niente: la presenza arriva solo in diretta, le monete per messaggio sempre. [vai: giochi]
  en: Under chat points, the “Only while you are live” checkbox is gone, since it changed nothing: attendance only comes while live, coins per message always.
  es: Debajo de los puntos del chat desaparece la casilla «Solo mientras estás en directo», que no cambiaba nada: la asistencia llega solo en directo, las monedas por mensaje siempre.
- Nel giveaway «Quanti» parte dal numero scelto in «Vincitori (predefinito)», e dopo «Estrai» la riga con chi ha vinto resta al suo posto. [vai: giveaway]
  en: In the giveaway, “How many” starts from the number chosen in “Winners (default)”, and after “Draw” the row with the winners stays in place.
  es: En el sorteo, «Cuántos» parte del número elegido en «Ganadores (por defecto)», y después de «Sacar» la fila con quién ganó se queda en su sitio.
- Se apri un giveaway con i minigiochi spenti, il pannello ti dice di accendere «Attiva i minigiochi in chat» invece di parlare del piano. [vai: giveaway]
  en: If you open a giveaway with minigames turned off, the panel tells you to turn on “Enable chat minigames” instead of talking about the plan.
  es: Si abres un sorteo con los minijuegos apagados, el panel te dice que actives «Activa los minijuegos en el chat» en lugar de hablar del plan.
- «VIP a tempo attivi» dice quante dirette restano a chi ha vinto il premio, invece di «per sempre», e chi rivince il premio lo rinnova a dirette. [vai: giochi]
  en: “Active timed VIPs” says how many streams the prize winner has left, instead of “forever”, and winning the prize again renews it in streams.
  es: «VIP temporales activos» dice cuántos directos le quedan a quien ganó el premio, en lugar de «para siempre», y quien vuelve a ganar el premio lo renueva en directos.
- Le citazioni importate mostrano nell'elenco il loro autore e la data, e i testi dell'elenco si leggono anche in inglese e spagnolo. [vai: giochi]
  en: Imported quotes show their author and date in the list, and the list’s texts read in English and Spanish too.
  es: Las citas importadas muestran en la lista su autor y la fecha, y los textos de la lista se leen también en inglés y en español.
- Creare un premio nelle penitenze accende anche l'interruttore nella scheda, così un «Salva» dopo non le rispegne, e «Salva» parte una volta sola. [vai: penitenze]
  en: Creating a reward in forfeits also turns on the switch in the tab, so a later “Save” doesn’t switch them off again, and “Save” fires only once.
  es: Crear un premio en las penitencias activa también el interruptor de la pestaña, así un «Guardar» después no las vuelve a apagar, y «Guardar» sale una sola vez.
- Quando manca il permesso dei punti canale, la scheda Penitenze ti dà il tasto «Aggiorna i permessi» invece di mandarti in un'altra scheda. [vai: penitenze]
  en: When the channel points permission is missing, the Forfeits tab gives you the “Update permissions” button instead of sending you to another tab.
  es: Cuando falta el permiso de los puntos de canal, la pestaña Penitencias te da el botón «Actualizar permisos» en lugar de mandarte a otra pestaña.
- Sondaggi e predizioni partono con due campi, e il tasto «+» ne aggiunge fino a 5 opzioni o 10 esiti, i limiti di Twitch. [vai: sondaggi]
  en: Polls and predictions start with two fields, and the “+” button adds up to 5 options or 10 outcomes, Twitch’s limits.
  es: Encuestas y predicciones empiezan con dos campos, y el botón «+» añade hasta 5 opciones o 10 resultados, los límites de Twitch.
- Su un canale che non è su Twitch, Sondaggi e Penitenze dicono che funzionano solo lì, invece di mostrare tasti che non fanno niente.
  en: On a channel that isn’t on Twitch, Polls and Forfeits say they only work there, instead of showing buttons that do nothing.
  es: En un canal que no está en Twitch, Encuestas y Penitencias dicen que solo funcionan ahí, en lugar de mostrar botones que no hacen nada.
- Se le regole dei giochi o l'elenco dei tuoi giochi non arrivano, la carta dice l'errore invece di restare in caricamento o dirti che non ne hai. [vai: giochi]
  en: If the game rules or the list of your games don’t load, the card shows the error instead of staying stuck loading or telling you that you have none.
  es: Si las reglas de los juegos o la lista de tus juegos no llegan, la tarjeta dice el error en lugar de quedarse cargando o decirte que no tienes ninguno.
- In «Classifica & VIP» i rimandi chiamano le schede col loro nome, «Comandi» e «Comandi vocali», e i campi dei giochi da creare hanno etichette più chiare. [vai: giochi]
  en: In “Leaderboard & VIP”, the cross-references call tabs by their names, “Commands” and “Voice commands”, and the fields for creating games have clearer labels.
  es: En «Clasificación y VIP» las referencias llaman a las pestañas por su nombre, «Comandos» y «Comandos de voz», y los campos para crear juegos tienen etiquetas más claras.
- Nel manuale dei giochi la tabella delle regole scrive «1 frase di serie» al singolare, e i premi dei tris della slot vengono dagli stessi numeri del gioco.
  en: In the games manual, the rules table uses the singular for “1 default phrase”, and the slot machine’s three-of-a-kind prizes come from the game’s own numbers.
  es: En el manual de juegos, la tabla de reglas escribe «1 frase de serie» en singular, y los premios de los tríos de la tragaperras salen de los mismos números del juego.
- In «I giochi che hai fatto» il tipo di ogni manche si legge col nome del menù, anche in inglese e spagnolo, e non con la sua sigla. [vai: giochi]
  en: In “The games you made”, the type of each round shows the name from the menu, in English and Spanish too, instead of its internal code.
  es: En «Los juegos que has hecho», el tipo de cada ronda se lee con el nombre del menú, también en inglés y en español, y no con su sigla.
- Quando a sondaggi, predizioni o penitenze manca un permesso, pannello e chat ti dicono di premere «Aggiorna i permessi» nella scheda «Stato». [vai: stato]
  en: When polls, predictions or forfeits are missing a permission, the panel and chat tell you to press “Update permissions” in the “Status” tab.
  es: Cuando a encuestas, predicciones o penitencias les falta un permiso, el panel y el chat te dicen que pulses «Actualizar permisos» en la pestaña «Estado».
- Nella Mini App di Telegram il badge «in chat adesso» guarda la chat della piattaforma del tuo canale, non più solo quella di Twitch, e se il canale una chat non ce l'ha non compare.
  en: In the Telegram Mini App, the “in chat now” badge looks at the chat of your channel’s platform, not just Twitch’s, and if the channel has no chat it doesn’t appear.
  es: En la Mini App de Telegram, la insignia «en el chat ahora» mira el chat de la plataforma de tu canal, ya no solo el de Twitch, y si el canal no tiene chat no aparece.
- Nella Mini App di Telegram il codice da collegare ti manda nel posto giusto del pannello: «Le tue community», scheda Telegram, carta «Accedi e gestisci da Telegram». [vai: telegram]
  en: In the Telegram Mini App, the linking code sends you to the right spot in the panel: “Your communities”, the Telegram tab, the “Log in & manage from Telegram” card.
  es: En la Mini App de Telegram, el código para vincular te manda al lugar correcto del panel: «Tus comunidades», pestaña Telegram, tarjeta «Accede y gestiona desde Telegram».
- La scheda Avvisi di Discord dice che gli avvisi partono col piano Base, e «Prova» chiede lo stesso piano degli avvisi veri invece di mandare un avviso che poi non arriverebbe. [vai: dcavvisi]
  en: The Discord Alerts tab says alerts come with the Base plan, and “Test” requires the same plan as real alerts instead of sending an alert that then wouldn’t arrive.
  es: La pestaña de Avisos de Discord dice que los avisos llegan con el plan Base, y «Probar» pide el mismo plan que los avisos reales en lugar de mandar un aviso que luego no llegaría.
- Negli Avvisi di Discord «Togli» chiede conferma prima di togliere un canale, come fa già Telegram coi suoi posti. [vai: dcavvisi]
  en: In Discord Alerts, “Remove” asks for confirmation before removing a channel, as Telegram already does with its places.
  es: En los Avisos de Discord, «Quitar» pide confirmación antes de quitar un canal, como ya hace Telegram con sus lugares.
- Nelle schede Telegram e Discord le spiegazioni dicono il vero: «Rileva gruppo» va anche col bot interattivo acceso, i comandi stanno in «Chat e pubblico», e nel filtro passano i ruoli che spunti. [vai: telegram]
  en: In the Telegram and Discord tabs, the explanations tell the truth: “Detect group” works with the interactive bot on too, the commands are in “Chat & audience”, and the roles you check get past the filter.
  es: En las pestañas Telegram y Discord las explicaciones dicen la verdad: «Detectar grupo» funciona también con el bot interactivo encendido, los comandos están en «Chat y público», y en el filtro pasan los roles que marcas.
- Nella scheda Telegram «Avvisa il gruppo quando vado in diretta» si accende appena c'è un posto dove mandare l'avviso, anche solo un canale, come già accettava il server. [vai: telegram]
  en: In the Telegram tab, “Alert the group when I go live” turns on as soon as there’s a place to send the alert, even just a channel, as the server already accepted.
  es: En la pestaña Telegram, «Avisa al grupo cuando voy en directo» se activa en cuanto hay un lugar adonde mandar el aviso, aunque sea solo un canal, como ya aceptaba el servidor.
- «Fissa l'avviso in cima durante la live…» vale per ogni posto che aggiungi, e a fine diretta su TikTok l'avviso si toglie solo dove era fissato, seguendo la spunta di quel posto. [vai: telegram]
  en: “Pin the alert at the top during the live…” applies to every place you add, and when a TikTok live ends the alert is removed only where it was pinned, following that place’s checkbox.
  es: «Fija el aviso arriba durante el directo…» vale para cada lugar que añades, y al terminar el directo en TikTok el aviso se quita solo donde estaba fijado, según la casilla de ese lugar.
- Nei Ruoli di Discord, «Passa adesso» con «Tieni i ruoli aggiornati» spento ti dice di accenderlo, invece di chiederti di portare nel server un bot che c'è già. [vai: ruoli]
  en: In Discord Roles, “Go round now” with “Keep the roles up to date” off tells you to turn it on, instead of asking you to bring into the server a bot that’s already there.
  es: En los Roles de Discord, «Pasa ahora» con «Mantén los roles al día» apagado te dice que lo actives, en lugar de pedirte que lleves al servidor un bot que ya está.
- Le frasi di !discord in chat, i messaggi di Telegram e Discord nel pannello e i motivi scritti nel registro del tuo server hanno gli accenti veri: «così», «più», «è» invece dell'apostrofo. [vai: ruoli]
  en: The !discord lines in chat, the Telegram and Discord messages in the panel and the reasons written in your server’s audit log now have real Italian accents: “così”, “più”, “è” instead of an apostrophe.
  es: Las frases de !discord en el chat, los mensajes de Telegram y Discord en el panel y los motivos del registro de tu servidor tienen los acentos italianos correctos: «così», «più», «è» en lugar del apóstrofo.
- Costruendo «Intorno alle dirette», il canale sono-in-onda entra negli Avvisi di Discord già acceso, e l'avviso della diretta ci arriva senza doverlo riaccendere a mano. [vai: dcavvisi]
  en: When you build “Around your streams”, the sono-in-onda channel joins Discord Alerts already on, and the go-live alert reaches it without turning it back on by hand.
  es: Al construir «Alrededor de los directos», el canal sono-in-onda entra en los Avisos de Discord ya activado, y el aviso del directo le llega sin tener que reactivarlo a mano.
- Su Discord l'avviso di un post nuovo ha parole da post, come «ha caricato un nuovo video su YouTube», e non più il testo della diretta che diceva «è in diretta». [vai: dcavvisi]
  en: On Discord, the alert for a new post uses post wording, like “uploaded a new video on YouTube”, no longer the live text that said “is live”.
  es: En Discord, el aviso de un post nuevo tiene palabras de post, como «subió un video nuevo a YouTube», y ya no el texto del directo que decía «está en directo».
- Con gli auguri accesi sia nel gruppo Telegram sia in chat, chi compie gli anni riceve anche quelli in chat al suo primo messaggio: prima quelli del gruppo li spegnevano. [vai: telegram]
  en: With birthday wishes on both in the Telegram group and in chat, the person celebrating also gets the chat ones on their first message: before, the group ones switched them off.
  es: Con las felicitaciones activadas tanto en el grupo de Telegram como en el chat, quien cumple años recibe también las del chat en su primer mensaje: antes las del grupo las apagaban.
- La carta degli auguri di compleanno si vede anche senza il bot Telegram, così accendi gli auguri in chat; la parte del gruppo ti dice di collegarlo. [vai: telegram]
  en: The birthday wishes card shows even without the Telegram bot, so you can turn on wishes in chat; the group part tells you to connect it.
  es: La tarjeta de felicitaciones de cumpleaños se ve también sin el bot de Telegram, así activas las felicitaciones en el chat; la parte del grupo te dice que lo conectes.
- La carta dei compleanni e il codice per collegare la chat privata di Telegram si leggono anche in inglese e spagnolo. [vai: telegram]
  en: The birthdays card and the code for linking your private Telegram chat read in English and Spanish too.
  es: La tarjeta de cumpleaños y el código para vincular el chat privado de Telegram se leen también en inglés y en español.
- Nel registro del tuo server Discord, il motivo della condizione sulle dirette si legge «c’è stato ad almeno N dirette», come la chiama la scheda Ruoli. [vai: ruoli]
  en: In your Discord server’s audit log, the reason for the streams condition reads “was there for at least N streams”, as the Roles tab calls it.
  es: En el registro de tu servidor de Discord, el motivo de la condición sobre los directos se lee «estuvo en al menos N directos», como la llama la pestaña Roles.
- I temi della locandina di Telegram hanno il nome anche in inglese e spagnolo, e le etichette di Telegram e Discord non usano più la lineetta lunga. [vai: telegram]
  en: The Telegram poster themes have names in English and Spanish too, and the Telegram and Discord labels no longer use the long dash.
  es: Los temas del cartel de Telegram tienen nombre también en inglés y en español, y las etiquetas de Telegram y Discord ya no usan la raya larga.
- Un moderatore che apre le schede di Discord legge che le usa solo il proprietario del canale, invece di «Non riesco a leggere la configurazione». [vai: ruoli]
  en: A moderator opening the Discord tabs reads that only the channel owner uses them, instead of “I can’t read the configuration”.
  es: Un moderador que abre las pestañas de Discord lee que solo las usa el propietario del canal, en lugar de «No consigo leer la configuración».
- Nel server Discord i tasti per aggiungere categorie, canali, ruoli e permessi si fermano al tetto e dicono quanti ne tiene la traccia, e l'anteprima scrive cosa resta fuori. [vai: dcserver]
  en: In the Discord server, the buttons for adding categories, channels, roles and permissions stop at the cap and say how many the track holds, and the preview writes what’s left out.
  es: En el servidor de Discord, los botones para añadir categorías, canales, roles y permisos se detienen en el tope y dicen cuántos admite la plantilla, y la vista previa escribe lo que queda fuera.
- Nei Ruoli di Discord «Aggiungi una regola» si ferma a 20 e lo dice, e nel filtro una regola senza parole o senza liste avvisa che così non si salva. [vai: ruoli]
  en: In Discord Roles, “Add a rule” stops at 20 and says so, and in the filter a rule with no words or lists warns that it won’t save like that.
  es: En los Roles de Discord, «Añadir una regla» se detiene en 20 y lo dice, y en el filtro una regla sin palabras o sin listas avisa de que así no se guarda.
- «Aggiungi numero» nella pagina link si ferma a sei, quanti la pagina ne mostra: prima dal settimo in poi i numeri sparivano al salvataggio senza dirlo. [vai: pagina]
  en: “Add number” on the link page stops at six, as many as the page shows: before, from the seventh on the numbers silently disappeared on save.
  es: «Añadir número» en la página de enlaces se detiene en seis, los que la página muestra: antes, a partir del séptimo los números desaparecían al guardar sin decirlo.
- Movimento, spessore e ombra dei bottoni, nell'aspetto della pagina link, mostrano quelli che la pagina usa davvero, anche dopo un tema pronto: prima il pannello diceva «Fermo», «Leggero» e «Nessuna». [vai: pagina]
  en: Button motion, thickness and shadow in the link page look now show what the page really uses, even after a ready-made theme: before, the panel said “Stopped”, “Light” and “None”.
  es: Movimiento, grosor y sombra de los botones, en el aspecto de la página de enlaces, muestran lo que la página usa de verdad, incluso después de un tema listo: antes el panel decía «Parado», «Ligero» y «Ninguna».
- «Rimborsa», nel registro delle donazioni, su una donazione arrivata con Satispay chiede conferma nominando il tuo negozio Satispay, non più il conto Stripe. [vai: donazioni]
  en: “Refund” in the donations log, on a donation that came through Satispay, asks for confirmation naming your Satispay store, no longer your Stripe account.
  es: «Reembolsar», en el registro de donaciones, sobre una donación llegada con Satispay pide confirmación nombrando tu tienda de Satispay, ya no la cuenta de Stripe.
- «Modi», nell'aspetto della pagina link, dice come va davvero il permesso per video e musica di altri siti: con «Caricali subito» chi apre la pagina trova prima una fascia che glielo chiede. [vai: pagina]
  en: “Behavior”, in the link page look, says how permission for video and music from other sites really works: with “Load them right away”, visitors first see a strip asking for it.
  es: «Modos», en el aspecto de la página de enlaces, dice cómo funciona de verdad el permiso para video y música de otros sitios: con «Cárgalos enseguida», quien abre la página ve antes una franja que se lo pide.
- «Salva la settimana» ricorda i posti che hai spuntato in «Mandala»: prima teneva quelli di prima, e la settimana automatica usciva nei posti vecchi. [vai: settimana]
  en: “Save the week” remembers the places you checked in “Send it”: before, it kept the old ones, and the automatic week went out to the old places.
  es: «Guardar la semana» recuerda los lugares que marcaste en «Mándala»: antes se quedaba con los anteriores, y la semana automática salía en los lugares viejos.
- Il primo link già pronto della pagina link porta al tuo canale anche se entri con Kick o YouTube, non più a Twitch; chi ha solo un server Discord parte senza. [vai: pagina]
  en: The first ready-made link on the link page leads to your channel even if you sign in with Kick or YouTube, no longer to Twitch; if you only have a Discord server, it starts without one.
  es: El primer enlace listo de la página de enlaces lleva a tu canal aunque entres con Kick o YouTube, ya no a Twitch; quien solo tiene un servidor de Discord empieza sin él.
- Le Grafiche portano all'indirizzo vero del tuo canale anche se entri con Kick o YouTube, e nella pagina link la foto del profilo si chiama «La tua foto» per tutti. [vai: grafiche]
  en: Graphics point to your channel’s real address even if you sign in with Kick or YouTube, and on the link page the profile photo is called “Your picture” for everyone.
  es: Las Gráficas llevan a la dirección real de tu canal aunque entres con Kick o YouTube, y en la página de enlaces la foto de perfil se llama «Tu foto» para todos.
- Nelle schede Ruoli, Il server e Il filtro di Discord le spiegazioni non usano più la lineetta lunga come pausa. [vai: dcserver]
  en: In the Discord Roles, The server and The filter tabs, the explanations no longer use the long dash as a pause.
  es: En las pestañas Roles, El servidor y El filtro de Discord las explicaciones ya no usan la raya larga como pausa.

## 2026-09-26

- Aprendo il pannello con una connessione lenta non resta più una pagina bianca col solo piede: la copertina aspetta che sia pronto, e se ci mette troppo compare «Riprova».
  en: Opening the panel on a slow connection no longer leaves a blank page with just the footer: the cover waits until it’s ready, and if it takes too long “Try again” appears.
  es: Al abrir el panel con una conexión lenta ya no queda una página en blanco con solo el pie: la portada espera a que esté listo, y si tarda demasiado aparece «Reintentar».
- Chi sostiene il progetto e torna da Stripe ritrova la pagina col suo grazie: prima il rimando al sottodominio perdeva per strada la conferma del pagamento.
  en: People supporting the project who come back from Stripe land on the page with their thank-you: before, the redirect to the subdomain lost the payment confirmation along the way.
  es: Quien apoya el proyecto y vuelve de Stripe encuentra la página con su agradecimiento: antes la redirección al subdominio perdía por el camino la confirmación del pago.
- Privacy e termini dicono il giorno in cui il loro testo è cambiato l'ultima volta, non più solo l'anno.
  en: Privacy and terms state the day their text last changed, not just the year.
  es: Privacidad y términos dicen el día en que su texto cambió por última vez, ya no solo el año.
- Nei risultati di ricerca titoli e descrizioni di home, guide, manuali, privacy e termini si leggono interi, senza tagli.
  en: In search results, the titles and descriptions of the home page, guides, manuals, privacy and terms read in full, with nothing cut off.
  es: En los resultados de búsqueda, títulos y descripciones de la portada, las guías, los manuales, la privacidad y los términos se leen enteros, sin cortes.
- Scegliendo una veste per l'overlay anche il muro delle emote la segue: l'ombra sulle emote si accende o si spegne come vuole la veste.
  en: When you pick a look for the overlay, the emote wall follows it too: the shadow on the emotes turns on or off as the look wants.
  es: Al elegir un aspecto para el overlay, el muro de emotes también lo sigue: la sombra de los emotes se enciende o se apaga según el aspecto.
- Gli effetti pronti, i tasti dell'ispettore nello Studio e quello per togliere un carattere hanno di nuovo il loro contorno a china.
  en: Ready-made effects, the inspector buttons in the Studio and the button for removing a font have their ink outline back.
  es: Los efectos listos, los botones del inspector en el Studio y el de quitar una fuente vuelven a tener su contorno de tinta.
- [importante] La mail e il messaggio su Telegram che chiedono la conferma della settimana hanno «Non pubblicare»: la fermi fino al momento dell'uscita, anche dopo averla confermata, e dal pannello lo stesso. [vai: grafiche]
  en: The email and the Telegram message asking you to confirm your week have “Don’t publish”: you can stop it right up to the moment it goes out, even after confirming, and from the panel too.
  es: El correo y el mensaje de Telegram que piden confirmar la semana tienen «No publicar»: la frenas hasta el momento de la salida, incluso después de confirmarla, y también desde el panel.
  > Non pubblicare, anche all'ultimo minuto
  > Se dopo aver confermato ti accorgi di un errore nella settimana non devi correre al computer: la fermi dalla mail, da Telegram o dal pannello, e se ci ripensi la rimetti in uscita.
  en> Don’t publish, even at the last minute
  en> If you spot a mistake in your week after confirming it, you don’t have to rush to your computer: stop it from the email, from Telegram or from the panel, and if you change your mind, put it back in line.
  es> No publicar, incluso en el último minuto
  es> Si después de confirmar ves un error en la semana no tienes que correr a la computadora: la frenas desde el correo, desde Telegram o desde el panel, y si cambias de idea la vuelves a poner en salida.
- Nella finestra delle novità le importanti hanno un titolo, due righe su perché contano e il tasto «Provala» che ti porta dove si usano. Lo stesso nella pagina delle novità.
  en: In the What’s new window, important updates have a title, two lines on why they matter and a “Try it” button that takes you where they’re used. The same goes for the What’s new page.
  es: En la ventana de novedades, las importantes tienen un título, dos líneas sobre por qué importan y el botón «Pruébala» que te lleva donde se usan. Lo mismo en la página de novedades.
- [importante] In basso a destra, un avviso alla volta ti dice cosa manca al canale per usare quello che hai: permessi, Spotify, overlay, comandi, pagina link, settimana. [vai: account]
  en: At the bottom right, one notice at a time tells you what your channel is missing to use what you have: permissions, Spotify, overlay, commands, link page, week.
  es: Abajo a la derecha, un aviso a la vez te dice qué le falta al canal para usar lo que tienes: permisos, Spotify, overlay, comandos, página de enlaces, semana.
  > Cosa manca, detto una cosa per volta
  > Se una funzione non parte perché manca un passo, lo sai senza doverlo cercare: «Fammi vedere» ti porta dove si fa, e se non è il momento lo rimandi o lo togli. Li vedi solo tu, non chi modera il canale.
  en> What’s missing, one thing at a time
  en> If a feature won’t start because a step is missing, you know without looking for it: “Show me” takes you where it’s done, and if now’s not the time you snooze it or dismiss it. Only you see them, not your mods.
  es> Lo que falta, una cosa a la vez
  es> Si una función no arranca porque falta un paso, lo sabes sin buscarlo: «Enséñamelo» te lleva adonde se hace, y si no es el momento lo pospones o lo quitas. Solo los ves tú, no quien modera el canal.
- Le emote 7TV si aggiungono, si tolgono e si rinominano per davvero: «fatto» arriva solo se 7TV conferma, e collegando l'account si controlla che il token possa cambiare il tuo set. [vai: emote]
  en: 7TV emotes really get added, removed and renamed: “done” only comes when 7TV confirms, and connecting the account checks that the token can change your set.
  es: Los emotes de 7TV se añaden, se quitan y se renombran de verdad: «hecho» llega solo si 7TV lo confirma, y al conectar la cuenta se comprueba que el token pueda cambiar tu set.
- Nella chat a schermo e nel muro le emote 7TV non spariscono più per dieci minuti quando 7TV risponde lento: resta l'ultima lista buona e si riprova entro un minuto.
  en: In the on-screen chat and on the wall, 7TV emotes no longer vanish for ten minutes when 7TV is slow to answer: the last good list stays, and it retries within a minute.
  es: En el chat en pantalla y en el muro, los emotes de 7TV ya no desaparecen diez minutos cuando 7TV responde lento: queda la última lista buena y se reintenta en menos de un minuto.
- La plancia si apre disegnandosi: tessere e tasti a matita uno dopo l'altro, e il nome della sezione che sale parola per parola, come nel resto del pannello. Chiudendola si disfa.
  en: The board opens by drawing itself: tiles and keys in pencil one after another, and the section name rising word by word, like in the rest of the panel. Closing it un-draws it.
  es: El tablero se abre dibujándose: fichas y teclas a lápiz una tras otra, y el nombre de la sección que sube palabra por palabra, como en el resto del panel. Al cerrarlo se deshace.
- Nella pagina che chiede di confermare la settimana i tasti hanno l'aspetto di quelli del sito, non quello grezzo del browser.
  en: On the page asking you to confirm your week, the buttons look like the site’s, not the browser’s raw ones.
  es: En la página que pide confirmar la semana, los botones tienen el aspecto de los del sitio, no el crudo del navegador.
- Quando al canale non manca niente, ogni qualche giorno un piccolo invito in basso a destra ti fa scoprire una funzione che non hai ancora provato, una volta sola.
  en: When your channel is missing nothing, every few days a small invitation at the bottom right shows you a feature you haven’t tried yet, just once.
  es: Cuando al canal no le falta nada, cada pocos días una pequeña invitación abajo a la derecha te hace descubrir una función que todavía no probaste, una sola vez.
- Le istruzioni per trovare il token 7TV dicono dove cliccare su Chrome, Edge e Firefox, e ricordano che senza l'accesso a 7tv.app il token non c'è. [vai: emote]
  en: The instructions for finding your 7TV token say where to click in Chrome, Edge and Firefox, and remind you that without signing in to 7tv.app there’s no token.
  es: Las instrucciones para encontrar el token de 7TV dicen dónde hacer clic en Chrome, Edge y Firefox, y recuerdan que sin iniciar sesión en 7tv.app no hay token.
- [importante] Nel menù c'è «Strumenti», e dentro «QR su misura»: forme, colori, il tuo logo e una frase, e prima di scaricarlo lo rileggiamo dai pixel. Lo stesso stile va nelle Grafiche social. [vai: qr]
  en: The menu has “Tools”, and inside it “Custom QR”: shapes, colors, your logo and a line of text, and before you download it we read it back from the pixels. The same style goes into Social graphics.
  es: En el menú está «Herramientas», y dentro «QR a medida»: formas, colores, tu logo y una frase, y antes de descargarlo lo volvemos a leer desde los píxeles. El mismo estilo va a las Gráficas sociales.
  > Un QR tuo che si legge davvero
  > Un QR personalizzato di solito si prova col telefono e si spera. Qui contrasto, margine e quanto può coprire il logo sono dentro il disegno, e se riletto non torna non si scarica.
  en> A QR of your own that actually scans
  en> A custom QR is usually tested with a phone and a prayer. Here contrast, margin and how much the logo can cover are built into the design, and if it doesn’t read back, it doesn’t download.
  es> Un QR tuyo que se lee de verdad
  es> Un QR personalizado suele probarse con el teléfono y a esperar. Aquí el contraste, el margen y cuánto puede tapar el logo están dentro del diseño, y si al releerlo no cuadra, no se descarga.
- [importante] In «Strumenti» c'è anche «Emote e badge»: da un'immagine sola escono le tre misure che chiede Twitch, rimpicciolite senza sporcare i bordi, e le vedi nella chat chiara e in quella scura. [vai: misure]
  en: “Tools” also has “Emotes and badges”: from a single image you get the three sizes Twitch asks for, shrunk without muddying the edges, and you see them in light and dark chat.
  es: En «Herramientas» está también «Emotes y badges»: de una sola imagen salen los tres tamaños que pide Twitch, reducidos sin ensuciar los bordes, y los ves en el chat claro y en el oscuro.
  > Le misure di Twitch da un'immagine sola
  > Non serve un programma di grafica per avere 112, 56 e 28 pixel: carichi l'immagine, vedi subito come sta in chat e sai se pesa troppo prima di caricarla su Twitch.
  en> Twitch sizes from a single image
  en> You don’t need a graphics program to get 112, 56 and 28 pixels: upload the image, see right away how it looks in chat, and know if it’s too heavy before uploading it to Twitch.
  es> Los tamaños de Twitch desde una sola imagen
  es> No hace falta un programa de diseño para tener 112, 56 y 28 píxeles: subes la imagen, ves enseguida cómo queda en el chat y sabes si pesa demasiado antes de subirla a Twitch.
- Nel QR su misura, sul telefono, l'anteprima resta in cima mentre scegli forme e colori, e i tasti per scaricare stanno in fondo.
  en: In Custom QR on phones, the preview stays at the top while you pick shapes and colors, and the download buttons sit at the bottom.
  es: En el QR a medida, en el teléfono, la vista previa se queda arriba mientras eliges formas y colores, y los botones para descargar están abajo.
- [importante] In «Strumenti» c'è il media kit: il foglio da mandare ai marchi, in PDF coi link cliccabili, con chi sei, cosa trasmetti e i numeri delle tue ultime dirette. [vai: kit]
  en: “Tools” has the media kit: the sheet to send to brands, as a PDF with clickable links, with who you are, what you stream and the numbers from your latest streams.
  es: En «Herramientas» está el media kit: la hoja para mandar a las marcas, en PDF con enlaces que se pueden pulsar, con quién eres, qué emites y los números de tus últimos directos.
  > I tuoi numeri, pronti per un marchio
  > I numeri li misuriamo noi dalle tue dirette, e sotto c'è scritto di quale periodo sono: chi lo legge sa che sono veri. Tu scegli cosa mostrare, non cosa dicono.
  en> Your numbers, ready for a brand
  en> We measure the numbers ourselves from your streams, and underneath it says which period they cover: whoever reads it knows they’re real. You choose what to show, not what they say.
  es> Tus números, listos para una marca
  es> Los números los medimos nosotros de tus directos, y debajo dice de qué periodo son: quien lo lee sabe que son reales. Tú eliges qué mostrar, no lo que dicen.
- [importante] Da un altro bot ora porti qui anche i timer e i punti del tuo pubblico, nella carta dei comandi: prima di importare vedi ogni timer con quando parla e ogni saldo come sarà dopo. [vai: moduli]
  en: From another bot you can now also bring over timers and your audience’s points, in the commands card: before importing, you see each timer with when it speaks and each balance as it will be afterward.
  es: Desde otro bot ahora traes también los temporizadores y los puntos de tu público, en la tarjeta de los comandos: antes de importar ves cada temporizador con cuándo habla y cada saldo como quedará.
  > Il trasloco intero da un altro bot
  > I punti si sommano alle monete di qui una volta sola, anche se importi di nuovo. E un timer che qui si comporterebbe diversamente te lo diciamo, invece di cambiarlo di nascosto.
  en> The whole move from another bot
  en> Points are added to the coins here just once, even if you import again. And if a timer would behave differently here, we tell you instead of changing it behind your back.
  es> La mudanza completa desde otro bot
  es> Los puntos se suman a las monedas de aquí una sola vez, aunque vuelvas a importar. Y si un temporizador se comportaría distinto aquí te lo decimos, en lugar de cambiarlo a escondidas.

## 2026-09-25

- La libreria sfondi delle Grafiche, quando è vuota, lo dice su tutta la riga invece di andare a capo sillaba per sillaba. Lo stesso per gli altri elenchi a griglia vuoti o in caricamento. [vai: grafiche]
  en: When the Graphics background library is empty, it says so across the whole row instead of wrapping syllable by syllable. The same goes for other grid lists that are empty or loading.
  es: La biblioteca de fondos de Gráficas, cuando está vacía, lo dice en toda la fila en lugar de partirse sílaba por sílaba. Lo mismo para las demás listas en cuadrícula vacías o cargando.
- [importante] Nell'Overlay Studio decidi chi sta davanti e chi dietro trascinando la riga nei livelli, e in diretta l'ordine è lo stesso della tela. Scegliere un elemento non lo porta più in primo piano. [vai: alert]
  en: In Overlay Studio you decide what’s in front and what’s behind by dragging the row in the layers, and live the order is the same as on the canvas. Picking an element no longer brings it to the front.
  es: En Overlay Studio decides qué va delante y qué detrás arrastrando la fila en las capas, y en directo el orden es el mismo que en el lienzo. Elegir un elemento ya no lo trae al frente.
  > Davanti e dietro, come in un programma di grafica
  > Metti la chat sopra la webcam o l'alert sopra tutto trascinando una riga, e quello che vedi nello Studio è quello che va in onda.
  en> Front and back, like in a graphics program
  en> Put the chat over the webcam or the alert over everything by dragging a row, and what you see in the Studio is what goes on air.
  es> Delante y detrás, como en un programa de diseño
  es> Pones el chat sobre la webcam o la alerta sobre todo arrastrando una fila, y lo que ves en el Studio es lo que sale al aire.
- Nello Studio un elemento spento non si porta più dietro una macchia tonda colorata, e si prende col clic in tutta la sua area.
  en: In the Studio, a turned-off element no longer drags a round colored blob along with it, and you can click it anywhere in its area.
  es: En el Studio un elemento apagado ya no arrastra una mancha redonda de color, y se selecciona con un clic en toda su área.
- [importante] Otto effetti pronti a tutto schermo disegnati da noi: coriandoli, fuochi d'artificio, cuori, neve, palloncini, bolle, stelle e lampo. Scegli colori, quantità e durata, e dagli un comando. [vai: effetti]
  en: Eight ready-made full-screen effects drawn by us: confetti, fireworks, hearts, snow, balloons, bubbles, stars and lightning. Pick colors, amount and duration, and give it a command.
  es: Ocho efectos listos a pantalla completa dibujados por nosotros: confeti, fuegos artificiales, corazones, nieve, globos, burbujas, estrellas y relámpago. Eliges colores, cantidad y duración, y le das un comando.
  > Otto effetti pronti a tutto schermo
  > Scegli un effetto, lo colori come il tuo canale e lo lanci con un comando o con un premio: niente da cercare o da caricare.
  en> Eight ready-made full-screen effects
  en> Pick an effect, color it like your channel and fire it with a command or a reward: nothing to hunt for or upload.
  es> Ocho efectos listos a pantalla completa
  es> Eliges un efecto, lo coloreas como tu canal y lo lanzas con un comando o con un premio: nada que buscar ni que subir.
- [importante] Ogni immagine o video dei tuoi effetti può andare a tutto schermo, riempito o intero, senza passare dall'area degli effetti dello Studio. [vai: effetti]
  en: Any image or video in your effects can go full screen, filled or whole, without going through the Studio’s effects area.
  es: Cada imagen o video de tus efectos puede ir a pantalla completa, rellenando o entero, sin pasar por el área de efectos del Studio.
  > I tuoi effetti a tutto schermo
  > Un video o un'immagine che hai caricato copre tutta la scena quando lo lanci, e non serve disegnargli un'area nello Studio.
  en> Your effects in full screen
  en> A video or image you uploaded covers the whole scene when you fire it, and you don’t need to draw an area for it in the Studio.
  es> Tus efectos a pantalla completa
  es> Un video o una imagen que subiste cubre toda la escena cuando lo lanzas, y no hace falta dibujarle un área en el Studio.
- I video WebM trasparenti restano trasparenti dopo il caricamento, i PNG animati restano animati e i WebP animati si caricano. Un file che non si legge dice quali formati vanno. [vai: effetti]
  en: Transparent WebM videos stay transparent after upload, animated PNGs stay animated and animated WebPs upload. A file that can’t be read tells you which formats work.
  es: Los videos WebM transparentes siguen transparentes después de subirlos, los PNG animados siguen animados y los WebP animados se suben. Un archivo que no se puede leer dice qué formatos sirven.
- [importante] Nella storia «Stasera alle…» l'immagine del gioco ha tre modi: a tutto schermo con velo e sfocatura, in un riquadro che sposti e ingrandisci, o niente per lasciare il tema. [vai: grafiche]
  en: In the “Tonight at…” story, the game image has three modes: full screen with a veil and blur, in a frame you move and enlarge, or none, to leave the theme showing.
  es: En la historia «Esta noche a las…» la imagen del juego tiene tres modos: a pantalla completa con velo y desenfoque, en un recuadro que mueves y agrandas, o nada para dejar el tema.
  > L'immagine del gioco come la vuoi tu
  > La stessa storia può avere la copertina del gioco sfocata dietro, piccola in un riquadro o niente, così si adatta al tuo stile invece del contrario.
  en> The game image the way you want it
  en> The same story can have the game’s cover blurred behind, small in a frame or not at all, so it fits your style instead of the other way around.
  es> La imagen del juego como la quieres
  es> La misma historia puede llevar la portada del juego desenfocada detrás, pequeña en un recuadro o nada, así se adapta a tu estilo y no al revés.
- Gli effetti accettano ogni video trasparente: WebM, MOV ProRes 4444 o HEVC di iPhone e Final Cut, Animation, GIF, APNG, AVIF e WebP animati. Se la trasparenza si perdesse, il caricamento si ferma e lo dice. [vai: effetti]
  en: Effects accept any transparent video: WebM, MOV ProRes 4444 or HEVC from iPhone and Final Cut, Animation, GIF, APNG, AVIF and animated WebP. If transparency would be lost, the upload stops and says so.
  es: Los efectos aceptan cualquier video transparente: WebM, MOV ProRes 4444 o HEVC de iPhone y Final Cut, Animation, GIF, APNG, AVIF y WebP animados. Si se perdiera la transparencia, la subida se detiene y lo dice.
- «Prova» su un effetto te lo fa vedere nel pannello com'è in onda, video e disegni compresi, e da lì lo mandi all'overlay. Nella libreria anche immagini e video hanno il tasto per guardarli. [vai: effetti]
  en: “Test” on an effect shows it to you in the panel as it looks on air, videos and drawings included, and from there you send it to the overlay. In the library, images and videos have a button to watch them too.
  es: «Probar» en un efecto te lo muestra en el panel como sale al aire, videos y dibujos incluidos, y desde ahí lo mandas al overlay. En la biblioteca también imágenes y videos tienen el botón para verlos.
- [importante] Caricando un effetto puoi togliere uno sfondo a tinta unita, come un green screen: lo vedi subito nell'anteprima e in onda esce proprio così. [vai: effetti]
  en: When uploading an effect you can remove a solid-color background, like a green screen: you see it right away in the preview, and on air it comes out exactly like that.
  es: Al subir un efecto puedes quitar un fondo de color liso, como una pantalla verde: lo ves enseguida en la vista previa y al aire sale exactamente así.
  > Togli lo sfondo, come un green screen
  > Un video con lo sfondo verde o nero diventa un effetto pulito sopra la scena, senza programmi di montaggio: lo vedi subito, e in onda esce identico.
  en> Remove the background, like a green screen
  en> A video with a green or black background becomes a clean effect over the scene, with no editing software: you see it right away, and on air it looks identical.
  es> Quita el fondo, como una pantalla verde
  es> Un video con fondo verde o negro se vuelve un efecto limpio sobre la escena, sin programas de edición: lo ves enseguida, y al aire sale idéntico.
- Una GIF o un PNG animato coi fotogrammi velocissimi va in onda al ritmo con cui lo vedi nel browser, non più fino a dieci volte più veloce. [vai: effetti]
  en: A GIF or animated PNG with very fast frames goes on air at the pace you see in the browser, no longer up to ten times faster.
  es: Un GIF o un PNG animado con fotogramas rapidísimos sale al aire al ritmo con que lo ves en el navegador, ya no hasta diez veces más rápido.
- Sul telefono la home non si trascina più di lato: le decorazioni della prima schermata restano dentro lo schermo, e il banner dei cookie ha di nuovo il tasto a portata di dito.
  en: On phones the home page no longer drags sideways: the decorations on the first screen stay inside the screen, and the cookie banner has its button within reach of your thumb again.
  es: En el teléfono la portada ya no se arrastra de lado: las decoraciones de la primera pantalla se quedan dentro, y el aviso de cookies vuelve a tener el botón al alcance del dedo.
- Nella tua pagina link un indirizzo lungo scritto in un testo va a capo, invece di uscire dallo schermo del telefono. [vai: pagina]
  en: On your link page, a long address written inside a text wraps onto the next line instead of running off the phone screen.
  es: En tu página de enlaces, una dirección larga escrita en un texto baja de línea en lugar de salirse de la pantalla del teléfono.
- Sul telefono il menù non scorre più: si disegna quando lo apri e si disfa quando lo chiudi, con la X, toccando fuori o scegliendo una voce.
  en: On phones the menu no longer slides: it draws itself when you open it and un-draws when you close it, with the X, by tapping outside or by picking an item.
  es: En el teléfono el menú ya no se desliza: se dibuja cuando lo abres y se deshace cuando lo cierras, con la X, tocando fuera o eligiendo una opción.
- Nel muro delle emote il numero della combo non torna più indietro quando la scena in onda è pesante: cinque persone che ripetono la stessa emote fanno sempre ×5. [vai: alert]
  en: On the emote wall the combo number no longer goes backward when the live scene is heavy: five people repeating the same emote always make ×5.
  es: En el muro de emotes el número del combo ya no retrocede cuando la escena al aire va pesada: cinco personas que repiten el mismo emote siempre hacen ×5.
- Il menù si disegna in ogni caso: quando la pagina si carica, quando allarghi o stringi la finestra, quando giri il tablet e quando togli il tutto schermo.
  en: The menu draws itself in every case: when the page loads, when you widen or narrow the window, when you rotate the tablet and when you leave full screen.
  es: El menú se dibuja en todos los casos: cuando carga la página, cuando ensanchas o estrechas la ventana, cuando giras la tablet y cuando quitas la pantalla completa.
- Con «Riduci movimento» attivo le pagine, gli avvisi, le finestre e il menù si disegnano e si disfano come per tutti, invece di comparire e sparire di colpo.
  en: With “Reduce motion” turned on, pages, notices, windows and the menu draw and un-draw like for everyone else, instead of popping in and out.
  es: Con «Reducir movimiento» activado, las páginas, los avisos, las ventanas y el menú se dibujan y se deshacen como para todos, en lugar de aparecer y desaparecer de golpe.
- Nella tua pagina link il blocco per sostenerti compare quando ci arrivi anche sui browser meno recenti, dove prima restava invisibile. [vai: pagina]
  en: On your link page, the block for supporting you appears when you scroll to it on older browsers too, where it used to stay invisible.
  es: En tu página de enlaces, el bloque para apoyarte aparece al llegar a él también en los navegadores menos recientes, donde antes quedaba invisible.
- Le tendine, le carte che ripieghi, i gruppi del menù, la ricerca, la barra delle modifiche e le finestre si disegnano quando compaiono e si disfano quando se ne vanno, invece di scivolare o sparire di colpo.
  en: Dropdowns, cards you fold, menu groups, search, the edits bar and windows draw themselves when they appear and un-draw when they leave, instead of sliding or vanishing all at once.
  es: Los desplegables, las tarjetas que pliegas, los grupos del menú, la búsqueda, la barra de cambios y las ventanas se dibujan al aparecer y se deshacen al irse, en lugar de deslizarse o desaparecer de golpe.
- Nella home la finestra per scegliere con cosa accedere si disegna e si disfa, e gli avvisi non si interrompono più a metà del loro disegno.
  en: On the home page, the window for choosing how to sign in draws and un-draws itself, and notices no longer stop halfway through being drawn.
  es: En la portada, la ventana para elegir con qué entrar se dibuja y se deshace, y los avisos ya no se interrumpen a mitad de su dibujo.
- Cambiando sezione la pagina vecchia si disfa prima che arrivi la nuova, anche fra pagine dello stesso gruppo, e con lei la testata.
  en: When you switch sections, the old page un-draws before the new one arrives, even between pages of the same group, and the header goes with it.
  es: Al cambiar de sección la página vieja se deshace antes de que llegue la nueva, también entre páginas del mismo grupo, y con ella el encabezado.
- Le righe che aggiungi o togli, come azioni, frasi, premi e livelli delle donazioni, si disegnano quando arrivano e si disfano quando le togli.
  en: Rows you add or remove, like actions, phrases, prizes and donation tiers, draw themselves when they arrive and un-draw when you remove them.
  es: Las filas que añades o quitas, como acciones, frases, premios y niveles de las donaciones, se dibujan al llegar y se deshacen al quitarlas.
- Dopo un salvataggio, un cambio di canale o di lingua la pagina si disfa e si ridisegna, invece di cambiare di colpo.
  en: After a save, or a change of channel or language, the page un-draws and redraws itself instead of switching all at once.
  es: Después de guardar, o de cambiar de canal o de idioma, la página se deshace y se vuelve a dibujar, en lugar de cambiar de golpe.
- Le bolle d'aiuto, le nuvolette e le barre in alto e in basso si disegnano quando compaiono e si disfano quando se ne vanno.
  en: Help bubbles, tooltips and the top and bottom bars draw themselves when they appear and un-draw when they leave.
  es: Las burbujas de ayuda, los globos y las barras de arriba y de abajo se dibujan al aparecer y se deshacen al irse.
- [importante] !giochi risponde a chi lo chiede con i giochi che può usare, divisi per come si gioca, e con !giochi e un nome spiega quel gioco coi nomi e le regole del tuo canale. [vai: giochi]
  en: !giochi answers whoever asks with the games they can use, grouped by how they’re played, and !giochi plus a name explains that game with your channel’s names and rules.
  es: !giochi responde a quien lo pide con los juegos que puede usar, agrupados por cómo se juegan, y con !giochi y un nombre explica ese juego con los nombres y las reglas de tu canal.
  > !giochi spiega i giochi alla chat
  > Chi arriva in chat scopre da solo a cosa può giocare e come si fa, con i nomi e le regole del tuo canale, e tu non devi ripeterlo ogni volta.
  en> !giochi explains the games to chat
  en> Newcomers find out on their own what they can play and how, with your channel’s names and rules, and you don’t have to repeat it every time.
  es> !giochi explica los juegos al chat
  es> Quien llega al chat descubre solo a qué puede jugar y cómo se hace, con los nombres y las reglas de tu canal, y tú no tienes que repetirlo cada vez.
- Chi chiede qualcosa in chat, come una classifica, come si usa un comando o quanto aspettare, riceve la risposta agganciata al suo messaggio. Le classifiche dicono anche dove sta lui.
  en: People who ask for something in chat, like a leaderboard, how a command works or how long to wait, get the answer attached to their message. Leaderboards also say where they stand.
  es: Quien pregunta algo en el chat, como una clasificación, cómo se usa un comando o cuánto esperar, recibe la respuesta enganchada a su mensaje. Las clasificaciones dicen también dónde está.
- Il blackjack dice il conto per intero: quanto ti torna, cosa c'è dentro e quante monete hai adesso. Se il bot si riavvia con una mano aperta, lo dice in chat quando rende la puntata.
  en: Blackjack spells out the whole tally: what you get back, what’s in it and how many coins you have now. If the bot restarts with a hand open, it says so in chat when it returns the bet.
  es: El blackjack dice la cuenta entera: cuánto te vuelve, qué hay dentro y cuántas monedas tienes ahora. Si el bot se reinicia con una mano abierta, lo dice en el chat cuando devuelve la apuesta.
- Fra i comandi dei giochi la pesca non porta più l'etichetta «costa monete»: non ne è mai costata.
  en: Among the game commands, fishing no longer carries the “costs coins” label: it never cost any.
  es: Entre los comandos de los juegos la pesca ya no lleva la etiqueta «cuesta monedas»: nunca costó ninguna.
- Chi toglie e rimette il follow non fa più partire avvisi, ringraziamenti e conti da follower nuovo. Chi torna a seguirti dopo tre mesi viene salutato con un bentornato.
  en: Unfollowing and following again no longer fires alerts, thank-yous and new-follower counts. Someone who follows you again after three months gets a welcome back.
  es: Quien quita y vuelve a poner el follow ya no hace saltar avisos, agradecimientos ni cuentas de seguidor nuevo. Quien vuelve a seguirte después de tres meses recibe un bienvenido de nuevo.
- Una domanda fatta a te in chat che il bot non sa resta a te: il bot tace invece di rispondere col tuo nome. Le cose da sistemare nel pannello le dice solo a te e ai tuoi mod, mai agli spettatori.
  en: A question put to you in chat that the bot doesn’t know stays yours: the bot keeps quiet instead of answering in your name. Things to fix in the panel it tells only you and your mods, never viewers.
  es: Una pregunta que te hacen en el chat y el bot no sabe queda para ti: el bot se calla en lugar de responder con tu nombre. Lo que hay que arreglar en el panel te lo dice solo a ti y a tus mods, nunca a los espectadores.
- L'elenco di !giochi dice come si gioca ognuno: il nome e quello che va scritto dopo, tipo !duello @nome posta. In fondo dice come chiedere le regole di un gioco.
  en: The !giochi list says how each game is played: the name and what to type after it, like !duello @name stake. At the end it says how to ask for a game’s rules.
  es: La lista de !giochi dice cómo se juega cada uno: el nombre y lo que va escrito después, como !duello @nombre apuesta. Al final dice cómo pedir las reglas de un juego.
- Nello Studio i pannelli che arrotoli, il riquadro delle proprietà e le righe dei livelli si disegnano e si disfano come il resto del pannello. Sul telefono di lato il tasto della guida la mostra davvero.
  en: In the Studio, panels you roll up, the properties box and the layer rows draw and un-draw like the rest of the panel. On a phone held sideways, the guide button really shows it.
  es: En el Studio los paneles que enrollas, el recuadro de propiedades y las filas de las capas se dibujan y se deshacen como el resto del panel. En el teléfono de lado, el botón de la guía la muestra de verdad.

## 2026-09-24

- Il sito si disegna: cambiando sezione la pagina vecchia si disegna all'indietro e la nuova si disegna a matita e china, come una tavola di manga. Lo stesso per avvisi, finestre e carte che arrivano.
  en: The site draws itself: when you switch sections, the old page un-draws and the new one is sketched in pencil and ink, like a manga page. The same goes for notices, windows and cards as they arrive.
  es: El sitio se dibuja: al cambiar de sección la página vieja se borra hacia atrás y la nueva se dibuja a lápiz y tinta, como una página de manga. Igual con los avisos, las ventanas y las tarjetas que llegan.
- Il tasto che premi si ripassa a china per un attimo. Prima di un gesto di cui potresti pentirti, come togliere una regola, la finestra che te lo chiede diventa una nuvoletta rossa a punte.
  en: The button you press gets inked over for a moment. Before an action you might regret, like removing a rule, the window asking you turns into a spiky red speech bubble.
  es: El botón que pulsas se repasa con tinta un instante. Antes de un gesto del que podrías arrepentirte, como quitar una regla, la ventana que te lo pregunta se vuelve un globo rojo con picos.
- Nel pannello, quando si parla di tutto il servizio adesso c'è scritto SocialBot. «Il bot» resta per quello che scrive in chat, su Discord e su Telegram.
  en: In the panel, when it’s about the whole service, it now says SocialBot. “The bot” is kept for what writes in chat, on Discord and on Telegram.
  es: En el panel, cuando se habla de todo el servicio, ahora dice SocialBot. «El bot» queda para lo que escribe en el chat, en Discord y en Telegram.
- Guide e manuali non saltano più mentre si caricano i caratteri, e due guide non portano più a una pagina che non c'era.
  en: Guides and manuals no longer jump while the fonts load, and two guides no longer link to a page that didn’t exist.
  es: Guías y manuales ya no saltan mientras cargan las fuentes, y dos guías ya no llevan a una página que no existía.
- La pagina iniziale pesa quasi un terzo in meno, e sul telefono si vede prima.
  en: The home page weighs almost a third less, and it shows up sooner on phones.
  es: La portada pesa casi un tercio menos, y en el teléfono se ve antes.
- Puoi dare un voto a SocialBot, da Il tuo account o dalla carta che compare dopo un po' che lo usi. Le recensioni scorrono nella pagina iniziale, sotto l'anteprima dell'Overlay Studio. [vai: account]
  en: You can rate SocialBot, from Your account or from the card that shows up after you’ve used it for a while. Reviews scroll on the home page, under the Overlay Studio preview.
  es: Puedes darle una puntuación a SocialBot, desde Tu cuenta o desde la tarjeta que aparece después de usarlo un tiempo. Las reseñas pasan en la portada, debajo de la vista previa de Overlay Studio.
- La pagina iniziale in inglese e in spagnolo ha il suo indirizzo, socialbot.live/en e socialbot.live/es, e la demo aperta da lì parte già nella tua lingua.
  en: The home page in English and in Spanish has its own address, socialbot.live/en and socialbot.live/es, and the demo opened from there starts in your language.
  es: La portada en inglés y en español tiene su propia dirección, socialbot.live/en y socialbot.live/es, y la demo abierta desde ahí ya arranca en tu idioma.
- Nel registro dello scudo le azioni rimaste in sospeso, e i numeri della coda, sono solo quelli del tuo canale. [vai: registro]
  en: In the shield log, pending actions and the queue numbers are only your channel’s.
  es: En el registro del escudo, las acciones pendientes y los números de la cola son solo los de tu canal.
- Cancellare l'account funziona anche per i canali Kick, YouTube e Discord, e disdice prima l'abbonamento: dopo non parte più nessun addebito. [vai: account]
  en: Deleting your account works for Kick, YouTube and Discord channels too, and it cancels your subscription first: no charges go out afterward.
  es: Borrar la cuenta funciona también para los canales de Kick, YouTube y Discord, y antes cancela la suscripción: después no sale ningún cobro.
- «Salva le regole» nei Giochi salva le regole dei giochi, e il salva delle parole vietate non tocca più le regole dei giochi. [vai: giochi]
  en: “Save the rules” in Games saves the game rules, and saving banned words no longer touches the game rules.
  es: «Guardar las reglas» en Juegos guarda las reglas de los juegos, y guardar las palabras prohibidas ya no toca las reglas de los juegos.
- Le penitenze contano davvero quello che dici: finché ce n'è una in corso, la pagina della voce manda al bot tutto il parlato, non solo i comandi. [vai: penitenze]
  en: Forfeits really count what you say: while one is running, the voice page sends the bot everything you say, not just commands.
  es: Las penitencias cuentan de verdad lo que dices: mientras hay una en curso, la página de voz le manda al bot todo lo que hablas, no solo los comandos.
- I contatori sono uno solo: l'azione «Contatore» dei comandi, $count(nome) e il contatore con !morti sono lo stesso numero, e «Incrementa (+1)» aggiunge davvero uno. [vai: moduli]
  en: There’s just one kind of counter: the commands’ “Counter” action, $count(name) and the counter with !morti are the same number, and “Increase (+1)” really adds one.
  es: Los contadores son uno solo: la acción «Contador» de los comandos, $count(nombre) y el contador con !morti son el mismo número, y «Aumenta (+1)» suma uno de verdad.
- «Salva aspetto» dei contatori salva l'aspetto invece di dare un errore. [vai: moduli]
  en: “Save look” on counters saves the look instead of throwing an error.
  es: «Guardar aspecto» de los contadores guarda el aspecto en lugar de dar un error.
- Ko-fi si collega nella carta in alto delle Donazioni, accanto a Stripe e Satispay: con la pagina e il token, chi dona trova il tasto Ko-fi fra i modi per donare. [vai: donazioni]
  en: Ko-fi connects in the top card of Donations, next to Stripe and Satispay: with the page and the token, donors find the Ko-fi button among the ways to donate.
  es: Ko-fi se conecta en la tarjeta de arriba de Donaciones, junto a Stripe y Satispay: con la página y el token, quien dona encuentra el botón de Ko-fi entre las formas de donar.
- La pagina link e la pagina delle donazioni si aprono anche per i canali di Kick, YouTube e Discord, e le donazioni da Ko-fi arrivano anche a loro. [vai: pagina]
  en: The link page and the donations page open for Kick, YouTube and Discord channels too, and Ko-fi donations reach them as well.
  es: La página de enlaces y la de donaciones se abren también para los canales de Kick, YouTube y Discord, y las donaciones de Ko-fi les llegan también.
- «Prova l'avviso» nelle Donazioni fa partire una donazione, non un follow, e l'alert Donazione accetta i tuoi suoni e le tue immagini. [vai: donazioni]
  en: “Test the alert” in Donations fires a donation, not a follow, and the Donation alert accepts your own sounds and images.
  es: «Probar el aviso» en Donaciones lanza una donación, no un follow, y la alerta Donación acepta tus sonidos y tus imágenes.
- Dalla pagina delle donazioni si dona anche quando la pagina link è spenta. [vai: donazioni]
  en: People can donate from the donations page even when the link page is turned off.
  es: Desde la página de donaciones se puede donar aunque la página de enlaces esté apagada.
- Una donazione in un'altra valuta fa partire l'avviso e il grazie, ma non conta per l'obiettivo e per le offerte, che sono nella tua valuta. [vai: donazioni]
  en: A donation in another currency fires the alert and the thank-you, but doesn’t count toward the goal or the offers, which are in your currency.
  es: Una donación en otra moneda lanza el aviso y el agradecimiento, pero no cuenta para el objetivo ni para las ofertas, que están en tu moneda.
- L'informativa della tua pagina nomina i conti che usi davvero, Ko-fi compreso, e la privacy e i termini del sito parlano anche di Ko-fi.
  en: Your page’s privacy notice names the accounts you actually use, Ko-fi included, and the site’s privacy policy and terms cover Ko-fi too.
  es: El aviso de privacidad de tu página nombra las cuentas que usas de verdad, Ko-fi incluido, y la privacidad y los términos del sitio hablan también de Ko-fi.
- Nell'Overlay Studio, nelle Grafiche, nella Pagina link e nelle Donazioni c'è «Tutto schermo»: il menù lascia il lato e la pagina prende tutta la larghezza. [vai: alert]
  en: Overlay Studio, Graphics, the Link page and Donations have “Full screen”: the menu leaves the side and the page takes the whole width.
  es: En Overlay Studio, Gráficas, la Página de enlaces y Donaciones está «Pantalla completa»: el menú deja el lateral y la página ocupa todo el ancho.
- A tutto schermo il menù aspetta sul bordo sinistro: ci arrivi col cursore e si disegna, lo lasci e si disfa. Nello Studio il menù resta di lato finché non scegli tu. [vai: alert]
  en: In full screen the menu waits at the left edge: move the cursor there and it draws itself, move away and it un-draws. In the Studio the menu stays at the side until you choose otherwise.
  es: En pantalla completa el menú espera en el borde izquierdo: llegas con el cursor y se dibuja, lo dejas y se deshace. En el Studio el menú se queda al lado hasta que elijas tú.
- I suggerimenti che compaiono passando sopra ai tasti sono più leggeri e si disegnano a matita, e dopo un clic dicono la cosa giusta.
  en: The tips that appear when you hover over buttons are lighter and drawn in pencil, and after a click they say the right thing.
  es: Las ayudas que aparecen al pasar sobre los botones son más ligeras y se dibujan a lápiz, y después de un clic dicen lo correcto.
- Chi condivide socialbot.live/en o socialbot.live/es vede l'anteprima del link in inglese o in spagnolo, come la pagina.
  en: People who share socialbot.live/en or socialbot.live/es see the link preview in English or Spanish, like the page.
  es: Quien comparte socialbot.live/en o socialbot.live/es ve la vista previa del enlace en inglés o en español, como la página.
- La tua pagina link, e la sua anteprima nelle chat, mostrano la tua foto anche se entri con Kick, YouTube o Discord, dal prossimo accesso. [vai: pagina]
  en: Your link page, and its preview in chats, show your photo even if you sign in with Kick, YouTube or Discord, starting from your next sign-in.
  es: Tu página de enlaces, y su vista previa en los chats, muestran tu foto aunque entres con Kick, YouTube o Discord, desde el próximo acceso.
- In sola osservazione lo scudo non cambia più le modalità della chat: nel registro scrive cosa avrebbe fatto, come per il resto. [vai: scudo]
  en: In observe-only mode the shield no longer changes chat modes: it writes in the log what it would have done, like for everything else.
  es: En solo observar el escudo ya no cambia los modos del chat: escribe en el registro lo que habría hecho, como con lo demás.
- «Blocca sempre» vale sempre con lo scudo acceso, anche con l'elenco dei nomi da bot spento. [vai: scudo]
  en: “Always block” always applies with the shield on, even with the list of bot names turned off.
  es: «Bloquear siempre» vale siempre con el escudo encendido, aunque la lista de nombres de bots esté apagada.
- Tolto l'interruttore «Durante un'ondata, chat ai soli follower», che non faceva niente: ai soli follower la chat ci va quando lo scudo arriva ad «attacco». [vai: scudo]
  en: The “During a wave, followers-only chat” switch is gone, since it did nothing: chat goes followers-only when the shield reaches “attack”.
  es: Se quitó el interruptor «Durante una oleada, chat solo para seguidores», que no hacía nada: el chat pasa a solo seguidores cuando el escudo llega a «ataque».
- La pulizia dopo un attacco dice quanti account toglie davvero e quanti ne lascia stare, e quando non può dice perché. [vai: registro]
  en: The cleanup after an attack says how many accounts it actually removes and how many it leaves alone, and when it can’t, it says why.
  es: La limpieza tras un ataque dice cuántas cuentas quita de verdad y cuántas deja en paz, y cuando no puede dice por qué.
- Nel registro dello scudo ogni riga ha il suo nome nella lingua del pannello, e dopo «Permetti», «Ignora» o «Blocca sempre» si aggiorna il registro. [vai: registro]
  en: In the shield log every row has its name in the panel’s language, and after “Allow”, “Dismiss” or “Always block” the log updates.
  es: En el registro del escudo cada fila tiene su nombre en el idioma del panel, y después de «Permitir», «Ignorar» o «Bloquear siempre» el registro se actualiza.
- La pulizia dei follower blocca invece di bannare, così il follow sparisce e il numero torna pulito. Se il blocco non si può fare banna e lo dice, e se mancano i permessi dice dove riconcederli. [vai: registro]
  en: The follower cleanup blocks instead of banning, so the follow disappears and the count comes back clean. If blocking isn’t possible it bans and says so, and if permissions are missing it says where to grant them again.
  es: La limpieza de seguidores bloquea en lugar de banear, así el follow desaparece y el número vuelve a estar limpio. Si no se puede bloquear, banea y lo dice, y si faltan permisos dice dónde volver a darlos.
- Quando «Blocca sempre» o «Non toccare mai» sono piene il pannello lo dice, invece di perdere il nome al salvataggio, e il caso da rivedere resta lì finché non fai spazio. [vai: scudo]
  en: When “Always block” or “Never touch” are full, the panel says so instead of losing the name on save, and the case to review stays there until you make room.
  es: Cuando «Bloquear siempre» o «Nunca tocar» están llenas, el panel lo dice en lugar de perder el nombre al guardar, y el caso por revisar se queda ahí hasta que hagas espacio.
- Con «solo mod» nei link dell'antispam un VIP non posta più link. Per tutto il resto i VIP restano liberi. [vai: regole]
  en: With “mods only” set for links in the antispam, a VIP can no longer post links. For everything else, VIPs stay free.
  es: Con «solo mods» en los enlaces del antispam, un VIP ya no publica enlaces. Para todo lo demás, los VIP siguen libres.
- Lo scudo dice giusto chi non tocca mai: tu, i mod, i VIP e gli abbonati. Seguire il canale non basta, perché il follow è un clic e i follow-bot lo fanno. [vai: scudo]
  en: The shield correctly states who it never touches: you, mods, VIPs and subscribers. Following the channel isn’t enough, because a follow is one click and follow-bots do it.
  es: El escudo dice bien a quién no toca nunca: a ti, a los mods, a los VIP y a los suscriptores. Seguir el canal no basta, porque el follow es un clic y los follow-bots lo hacen.
- Le conferme del pannello, come «salvato», «acceso» e «spento», escono nella lingua del pannello, e numeri e date si scrivono come si usa in quella lingua.
  en: Panel confirmations, like “Saved”, “On” and “Off”, come out in the panel’s language, and numbers and dates are written the way that language writes them.
  es: Las confirmaciones del panel, como «Guardado», «Encendido» y «Apagado», salen en el idioma del panel, y los números y las fechas se escriben como se usa en ese idioma.
- «Sfoglia i font» tiene la sua icona anche dopo che hai aperto e chiuso l'elenco. [vai: alert]
  en: “Browse fonts” keeps its icon even after you’ve opened and closed the list.
  es: «Explorar fuentes» mantiene su icono incluso después de abrir y cerrar la lista.
- Con il canale su YouTube o su Discord, le schede che parlano solo con Twitch sono spente e spiegate, come già su Kick, invece di mostrare pulsanti che non fanno niente.
  en: With a YouTube or Discord channel, tabs that only work with Twitch are turned off and explained, as on Kick already, instead of showing buttons that do nothing.
  es: Con el canal en YouTube o en Discord, las pestañas que solo funcionan con Twitch están apagadas y explicadas, como ya pasaba en Kick, en lugar de mostrar botones que no hacen nada.
- Aprendo un attacco nel registro dello scudo, i conti dicono certi, sospetti e legittimi nella lingua del pannello, senza un «probabile» che restava sempre a zero. [vai: registro]
  en: When you open an attack in the shield log, the counts say certain, suspect and legitimate in the panel’s language, without a “probable” that always stayed at zero.
  es: Al abrir un ataque en el registro del escudo, las cuentas dicen seguros, sospechosos y legítimos en el idioma del panel, sin un «probable» que siempre quedaba en cero.
- Il manuale della moderazione segue le tre schede, Chat, Scudo e Registro, e spiega ogni voce con il suo valore di base, i suoi limiti e i messaggi che leggi. [vai: regole]
  en: The moderation manual follows the three tabs, Chat, Shield and Log, and explains each item with its default, its limits and the messages you read.
  es: El manual de moderación sigue las tres pestañas, Chat, Escudo y Registro, y explica cada opción con su valor de base, sus límites y los mensajes que lees.
- In guide e manuali l'indice «In questa pagina» mostra anche le parti di ogni sezione, e ognuna si apre col suo collegamento.
  en: In guides and manuals, the “On this page” index also shows the parts of each section, and each one opens with its own link.
  es: En guías y manuales, el índice «En esta página» muestra también las partes de cada sección, y cada una se abre con su enlace.
- «Adatta la personalità al mio canale» fa quello che dice: spento, il bot non impara più lo stile dalla tua voce e dai tuoi messaggi, e usa solo le frasi che hai scritto tu. [vai: personalita]
  en: “Adapt the personality to my channel” does what it says: when it’s off, the bot no longer learns style from your voice and your messages, and uses only the phrases you wrote.
  es: «Adapta la personalidad a mi canal» hace lo que dice: apagado, el bot ya no aprende el estilo de tu voz ni de tus mensajes, y usa solo las frases que escribiste tú.
- Le regole della personalità sono al massimo 12 e arrivano al bot tutte. Prima dalla tredicesima in poi si salvavano, ma il bot non le vedeva. [vai: personalita]
  en: Personality rules are capped at 12 and all of them reach the bot. Before, from the thirteenth on they were saved, but the bot didn’t see them.
  es: Las reglas de la personalidad son como máximo 12 y le llegan todas al bot. Antes, de la decimotercera en adelante se guardaban, pero el bot no las veía.
- Nella Memoria ogni lezione e ogni fatto si toglie da solo con «Togli», e azzerare tutta la memoria lo può fare solo il proprietario del canale. [vai: memoria]
  en: In Memory, each lesson and each fact can be removed on its own with “Remove”, and only the channel owner can wipe the whole memory.
  es: En Memoria cada lección y cada dato se quita por separado con «Quitar», y borrar toda la memoria solo lo puede hacer el propietario del canal.
- Il promemoria dei social parte solo con la pagina link accesa, e il suggerimento sotto la spunta dice quando parte davvero. [vai: personalita]
  en: The socials reminder only runs with the link page on, and the tip under the checkbox says when it really goes out.
  es: El recordatorio de las redes sale solo con la página de enlaces encendida, y la ayuda debajo de la casilla dice cuándo sale de verdad.
- «Ri-leggi il mio profilo» dice quante cose nuove ha trovato, e se non trova niente lo dice invece di scrivere «Fatto». [vai: conoscenza]
  en: “Re-read my profile” says how many new things it found, and if it finds nothing it says so instead of writing “Done”.
  es: «Volver a leer mi perfil» dice cuántas cosas nuevas encontró, y si no encuentra nada lo dice en lugar de escribir «Hecho».
- In «Cosa sa il bot» e nella Memoria ogni voce ha un nome nella lingua del pannello, anche quelle trovate online o ricavate dai tuoi discorsi. [vai: conoscenza]
  en: In “What the bot knows” and in Memory every entry has a name in the panel’s language, including ones found online or drawn from your conversations.
  es: En «Lo que sabe el bot» y en Memoria cada entrada tiene un nombre en el idioma del panel, también las encontradas en línea o sacadas de tus conversaciones.
- Il manuale del bot segue le tre schede, Personalità, Conoscenza e Memoria, con ogni controllo, il suo valore di base e i messaggi che leggi. [vai: personalita]
  en: The bot manual follows the three tabs, Personality, Knowledge and Memory, with every control, its default and the messages you read.
  es: El manual del bot sigue las tres pestañas, Personalidad, Conocimiento y Memoria, con cada control, su valor de base y los mensajes que lees.
- Premendo «Tutto schermo» il menù di lato si disfa a matita prima di lasciare il posto, e tornando indietro si ridisegna. [vai: alert]
  en: When you press “Full screen” the side menu un-draws in pencil before making room, and when you go back it draws itself again.
  es: Al pulsar «Pantalla completa» el menú lateral se deshace a lápiz antes de dejar su sitio, y al volver se dibuja de nuevo.
- Nelle Grafiche l'anteprima resta tutta visibile mentre scorri, sotto la barra in cima. [vai: grafiche]
  en: In Graphics the preview stays fully visible while you scroll, under the top bar.
  es: En Gráficas la vista previa se queda entera a la vista mientras te desplazas, debajo de la barra de arriba.
- Nel giro guidato il riquadro attorno a quello che ti indica si disegna a matita, a ogni passo.
  en: In the guided tour, the box around what it’s pointing at is drawn in pencil at every step.
  es: En el recorrido guiado, el recuadro alrededor de lo que te señala se dibuja a lápiz en cada paso.
- [importante] Nelle Grafiche sposti ogni pezzo trascinandolo sull'anteprima, col mouse, col dito o con le frecce. Le guide mostrano margini, centri e dove Instagram copre la storia, e post e storia si spostano insieme. [vai: grafiche]
  en: In Graphics you move each piece by dragging it on the preview, with the mouse, your finger or the arrow keys. Guides show margins, centers and where Instagram covers the story, and post and story move together.
  es: En Gráficas mueves cada pieza arrastrándola sobre la vista previa, con el mouse, el dedo o las flechas. Las guías muestran márgenes, centros y dónde Instagram tapa la historia, y post e historia se mueven juntos.
  > Le Grafiche si impaginano col dito
  > Sposti titolo, orari e immagini direttamente sull'anteprima, e le guide ti dicono dove Instagram coprirebbe la storia prima che succeda.
  en> Lay out your graphics with your finger
  en> Move the title, times and images right on the preview, and the guides show where Instagram would cover the story before it happens.
  es> Las Gráficas se maquetan con el dedo
  es> Mueves título, horarios e imágenes directamente sobre la vista previa, y las guías te dicen dónde Instagram taparía la historia antes de que pase.
- [importante] Nelle Grafiche c'è «Stasera alle…»: la storia che annuncia la prossima diretta della tua Settimana, con l'ora, il tuo indirizzo e dietro la copertina del gioco. [vai: grafiche]
  en: Graphics has “Tonight at…”: the story that announces the next stream from Your week, with the time, your address and the game’s cover art behind it.
  es: En Gráficas está «Esta noche a las…»: la historia que anuncia el próximo directo de Tu semana, con la hora, tu dirección y detrás la portada del juego.
  > La storia che annuncia la prossima diretta
  > Ogni giorno in onda ha la sua storia già pronta, con l'ora giusta e la copertina del gioco: la pubblichi in un tocco invece di rifarla ogni volta.
  en> The story that announces your next stream
  en> Every day on air has its story ready, with the right time and the game’s cover art: you post it with one tap instead of making it again every time.
  es> La historia que anuncia el próximo directo
  es> Cada día al aire tiene su historia ya lista, con la hora correcta y la portada del juego: la publicas con un toque en lugar de rehacerla cada vez.
- [importante] Nella pagina link e in quella delle donazioni l'immagine di sfondo si sposta e si rimpicciolisce trascinandola sull'anteprima. Dove non arriva continuano i colori dei suoi bordi. [vai: pagina]
  en: On the link page and the donations page, the background image moves and shrinks as you drag it on the preview. Where it doesn’t reach, the colors of its edges carry on.
  es: En la página de enlaces y en la de donaciones, la imagen de fondo se mueve y se reduce arrastrándola sobre la vista previa. Donde no llega siguen los colores de sus bordes.
  > Lo sfondo della pagina link si sistema trascinando
  > Scegli tu quale parte della foto si vede e quanto è grande, e dove la foto non arriva i colori continuano senza un bordo netto.
  en> Adjust the link page background by dragging
  en> You choose which part of the photo shows and how big it is, and where the photo doesn’t reach the colors carry on without a hard edge.
  es> El fondo de la página de enlaces se ajusta arrastrando
  es> Eliges qué parte de la foto se ve y qué tan grande es, y donde la foto no llega los colores siguen sin un borde marcado.
- Il boss risponde a chi lo colpisce: poco dopo il primo colpo, e poi al massimo ogni venti secondi, il bot scrive chi ha colpito e quanto, la vita che resta e i secondi che mancano. [vai: giochi]
  en: The boss answers whoever hits it: shortly after the first hit, and then at most every twenty seconds, the bot writes who hit it and how hard, the health left and the seconds remaining.
  es: El jefe responde a quien lo golpea: poco después del primer golpe, y luego como mucho cada veinte segundos, el bot escribe quién golpeó y cuánto, la vida que queda y los segundos que faltan.
- [importante] Nelle Grafiche c'è «In automatico»: la storia «Stasera alle…» esce da sola prima di ogni diretta, e la settimana esce il giorno che scegli, dopo che l'hai confermata dalla mail o dal pannello. [vai: grafiche]
  en: Graphics has “Automatic”: the “Tonight at…” story goes out by itself before every stream, and the week goes out on the day you choose, after you’ve confirmed it by email or from the panel.
  es: En Gráficas está «Automático»: la historia «Esta noche a las…» sale sola antes de cada directo, y la semana sale el día que eliges, después de confirmarla desde el correo o el panel.
  > Le storie escono da sole
  > La storia prima della diretta e la settimana escono all'ora giusta anche se te ne dimentichi, e la settimana solo dopo che l'hai confermata.
  en> Stories that go out by themselves
  en> The pre-stream story and the week go out at the right time even if you forget, and the week only after you’ve confirmed it.
  es> Las historias salen solas
  es> La historia antes del directo y la semana salen a la hora correcta aunque te olvides, y la semana solo después de que la hayas confirmado.
- Col tutto schermo acceso, passando a una scheda che non lo usa il menù torna di lato disegnandosi, e tornando si disfa prima di sparire. Anche riaprirlo mentre si sta chiudendo lo ridisegna.
  en: With full screen on, switching to a tab that doesn’t use it brings the menu back to the side, drawing itself, and switching back un-draws it before it vanishes. Reopening it while it’s closing redraws it too.
  es: Con la pantalla completa activada, al pasar a una pestaña que no la usa el menú vuelve al lado dibujándose, y al volver se deshace antes de desaparecer. Reabrirlo mientras se cierra también lo redibuja.
- [importante] La pagina delle donazioni può avere l'aspetto della pagina link e seguirlo quando lo cambi: nell'editor, in «Aspetto», scegli «Uguale alla pagina link». [vai: donazioni]
  en: The donations page can have the link page’s look and follow it when you change it: in the editor, under “Look”, choose “Same as the link page”.
  es: La página de donaciones puede tener el aspecto de la página de enlaces y seguirlo cuando lo cambias: en el editor, en «Aspecto», eliges «Igual que la página de enlaces».
  > Donazioni e pagina link con lo stesso aspetto
  > Chi passa dalla tua pagina link a quella delle donazioni trova gli stessi colori e gli stessi caratteri, e se cambi l'una cambia anche l'altra.
  en> Donations and link page with the same look
  en> People going from your link page to your donations page find the same colors and fonts, and if you change one the other changes too.
  es> Donaciones y página de enlaces con el mismo aspecto
  es> Quien pasa de tu página de enlaces a la de donaciones encuentra los mismos colores y las mismas fuentes, y si cambias una cambia también la otra.
- Nell'editor della pagina link e di quella delle donazioni, dopo un tema pronto resti nella scheda in cui eri, e i tasti scattano una volta sola anche dopo tanti ritocchi.
  en: In the link page and donations page editor, after a ready-made theme you stay on the tab you were on, and buttons fire only once even after lots of tweaks.
  es: En el editor de la página de enlaces y de la de donaciones, después de un tema listo te quedas en la pestaña donde estabas, y los botones saltan una sola vez incluso después de muchos retoques.
- La classifica dei Bit compare davvero in diretta, e resta dove la metti in ogni overlay. I caratteri che carichi si vedono anche in OBS, non solo nello Studio. [vai: alert]
  en: The Bits leaderboard really shows up live, and stays where you put it in each overlay. Fonts you upload show in OBS too, not just in the Studio.
  es: La clasificación de Bits aparece de verdad en directo, y se queda donde la pones en cada overlay. Las fuentes que subes se ven también en OBS, no solo en el Studio.
- Il tutto schermo si ricorda per ogni scheda: acceso in Donazioni non si accende più anche in Pagina link, che resta col menù di lato finché non lo scegli lì.
  en: Full screen is remembered per tab: turned on in Donations, it no longer turns on in the Link page too, which keeps its side menu until you choose it there.
  es: La pantalla completa se recuerda por pestaña: activada en Donaciones ya no se activa también en la Página de enlaces, que mantiene el menú al lado hasta que la elijas ahí.
- [importante] Il boss è un pezzo dell'Overlay Studio: lo sposti, lo ingrandisci e lo vesti come gli altri, e lo spegni per ogni overlay. Nello Studio lo vedi com'è in onda. [vai: alert]
  en: The boss is an Overlay Studio piece: you move it, resize it and dress it like the others, and turn it off per overlay. In the Studio you see it as it looks on air.
  es: El jefe es una pieza de Overlay Studio: lo mueves, lo agrandas y lo vistes como los demás, y lo apagas en cada overlay. En el Studio lo ves como sale al aire.
  > Il boss si sistema nello Studio
  > La barra della vita del boss va dove vuoi tu, grande quanto vuoi e vestita come il resto dell'overlay, invece di stare in un angolo fisso.
  en> Set up the boss in the Studio
  en> The boss’s health bar goes where you want, as big as you want and dressed like the rest of the overlay, instead of sitting in a fixed corner.
  es> El jefe se acomoda en el Studio
  es> La barra de vida del jefe va donde quieras, del tamaño que quieras y vestida como el resto del overlay, en lugar de quedarse en una esquina fija.
- Nell'editor della pagina link e di quella delle donazioni l'anteprima resta ferma a metà schermo mentre scorri i campi. Sul telefono resta in cima, con «Salva e pubblica» sempre a portata. [vai: pagina]
  en: In the link page and donations page editor, the preview stays put in the middle of the screen while you scroll the fields. On phones it stays at the top, with “Save and publish” always within reach.
  es: En el editor de la página de enlaces y de la de donaciones, la vista previa se queda fija a media pantalla mientras recorres los campos. En el teléfono se queda arriba, con «Guardar y publicar» siempre a mano.
- Il testo che un comando mostra sull'overlay è un pezzo dello Studio: lo sposti, lo vesti (anche con un fondo) e lo spegni per ogni overlay. [vai: alert]
  en: The text a command shows on the overlay is a Studio piece: you move it, dress it (with a background too) and turn it off per overlay.
  es: El texto que un comando muestra en el overlay es una pieza del Studio: lo mueves, lo vistes (también con un fondo) y lo apagas en cada overlay.
- Anche la pastiglia col nome del comando che compare con un effetto, per esempio «!applausi», è un pezzo dello Studio: la sposti, la vesti e la spegni per ogni overlay. [vai: alert]
  en: The pill with the command name that appears with an effect, for example “!applausi”, is also a Studio piece: you move it, dress it and turn it off per overlay.
  es: También la píldora con el nombre del comando que aparece con un efecto, por ejemplo «!applausi», es una pieza del Studio: la mueves, la vistes y la apagas en cada overlay.
- Le immagini e i video degli effetti compaiono in un'area che sposti e ridimensioni nello Studio, e in un riquadro si adattano senza deformarsi. [vai: alert]
  en: Effect images and videos appear in an area you move and resize in the Studio, and inside a frame they fit without getting distorted.
  es: Las imágenes y los videos de los efectos aparecen en un área que mueves y redimensionas en el Studio, y dentro de un recuadro se adaptan sin deformarse.
- I video col green screen escono con la loro forma, invece che schiacciati a due per uno.
  en: Green screen videos come out in their own shape, instead of squashed two to one.
  es: Los videos con pantalla verde salen con su forma, en lugar de aplastados dos a uno.
- [importante] Il muro delle emote: quelle che la chat scrive volano sulla scena con dieci movimenti, la stessa ripetuta cresce e poi esplode. Eventi, premi e !esplodi fanno esplodere figure intere. [vai: alert]
  en: The emote wall: emotes that chat types fly across the scene with ten kinds of movement, and the same one repeated grows and then explodes. Events, prizes and !esplodi blow up whole shapes.
  es: El muro de emotes: los que escribe el chat vuelan por la escena con diez movimientos, y el mismo repetido crece y luego explota. Eventos, premios y !esplodi hacen explotar figuras enteras.
  > Il muro delle emote
  > Le emote che la chat scrive diventano parte della scena: chi guarda vede la sua emote volare, e un raid o un premio fanno esplodere una figura intera.
  en> The emote wall
  en> The emotes chat types become part of the scene: viewers see their emote fly, and a raid or a prize blows up a whole shape.
  es> El muro de emotes
  es> Los emotes que escribe el chat pasan a formar parte de la escena: quien mira ve volar su emote, y un raid o un premio hacen explotar una figura entera.

## 2026-09-23

- I ruoli che il costruttore crea adesso vanno a qualcuno: «Streamer» a te che hai il server, gli altri a moderatori, VIP e abbonati. [vai: dcserver]
  en: The roles the builder creates now go to someone: “Streamer” to you as the server owner, the others to mods, VIPs and subscribers.
  es: Los roles que crea el constructor ahora van a alguien: «Streamer» a ti, que tienes el servidor, y los demás a moderadores, VIP y suscriptores.
- Il giro dei ruoli non partiva per chi usa il nostro bot, e i ruoli non arrivavano mai: adesso parte. [vai: ruoli]
  en: The role round didn’t start for people using our bot, and the roles never arrived: now it starts.
  es: La ronda de roles no arrancaba para quien usa nuestro bot, y los roles nunca llegaban: ahora arranca.
- Anche gli appuntamenti sul calendario si allineano col nostro bot, e non si spengono più insieme ai ruoli. [vai: dcavvisi]
  en: Calendar events line up with our bot too, and no longer switch off together with the roles.
  es: También las citas del calendario se alinean con nuestro bot, y ya no se apagan junto con los roles.
- Ogni ruolo della traccia dice a chi va, e lo cambi tu: a te, a chi modera, ai VIP, agli abbonati, o a nessuno. [vai: dcserver]
  en: Each role in the track says who it goes to, and you can change it: to you, to your mods, to VIPs, to subscribers, or to nobody.
  es: Cada rol de la plantilla dice a quién va, y lo cambias tú: a ti, a quien modera, a los VIP, a los suscriptores o a nadie.
- Quando qualcosa non riesce, il costruttore dice su cosa: quale canale, quale regola, quale porta. [vai: dcserver]
  en: When something fails, the builder says what on: which channel, which rule, which door.
  es: Cuando algo falla, el constructor dice en qué: qué canal, qué regla, qué puerta.
- «In diretta» nasce come stanza dove si ascolta: parli tu e chi modera, gli altri ti sentono. [vai: dcserver]
  en: “Live” starts out as a room for listening: you and your mods speak, everyone else hears you.
  es: «En directo» nace como sala para escuchar: hablan tú y quien modera, los demás te oyen.
- Le tracce creano l'angolo AFK e lo impostano, se il tuo server non ne ha già uno. [vai: dcserver]
  en: Tracks create the AFK corner and set it up, if your server doesn’t already have one.
  es: Las plantillas crean el rincón AFK y lo configuran, si tu servidor no tiene ya uno.
- Scegliere un'immagine per un ruolo che c'è già non blocca più la costruzione con un falso «il server è cambiato». [vai: dcserver]
  en: Picking an image for a role that already exists no longer blocks the build with a false “the server has changed”.
  es: Elegir una imagen para un rol que ya existe ya no bloquea la construcción con un falso «el servidor ha cambiado».
- Il cambio di categoria, a voce, in chat o da Telegram, non scambia più «diablo 4» per «Diablo»: conta ogni parola che dici, e capisce numeri romani e sigle come «gta 5» o «cs2». [vai: ascolto]
  en: Changing category by voice, in chat or from Telegram no longer mistakes “diablo 4” for “Diablo”: it counts every word you say, and understands Roman numerals and abbreviations like “gta 5” or “cs2”.
  es: El cambio de categoría, por voz, en el chat o desde Telegram, ya no confunde «diablo 4» con «Diablo»: cuenta cada palabra que dices, y entiende números romanos y siglas como «gta 5» o «cs2».
- Nei Ruoli si sceglie solo un ruolo che il bot può dare davvero. Il pannello dice qual è il suo ruolo più alto e chi gli sta sopra, senza contare i ruoli degli altri bot. [vai: ruoli]
  en: In Roles you can only pick a role the bot can actually give. The panel says which is its highest role and who’s above it, not counting other bots’ roles.
  es: En Roles solo se elige un rol que el bot pueda dar de verdad. El panel dice cuál es su rol más alto y quién está por encima, sin contar los roles de otros bots.
- Il costruttore non crea più un secondo «Moderatori» accanto al tuo «moderatore»: se il ruolo c'è già e il bot non ci arriva, te lo dice. [vai: dcserver]
  en: The builder no longer creates a second “Moderators” next to your “moderator”: if the role already exists and the bot can’t reach it, it tells you.
  es: El constructor ya no crea un segundo «Moderadores» junto a tu «moderador»: si el rol ya existe y el bot no llega a él, te lo dice.
- Facendo piazza pulita, i ruoli vecchi che restano li vedi prima, ognuno col suo perché: stanno sopra il bot, oppure sono di un altro bot. [vai: dcserver]
  en: When you clear the board, you see beforehand the old roles that will stay, each with its reason: they’re above the bot, or they belong to another bot.
  es: Al hacer limpieza ves antes los roles viejos que se quedan, cada uno con su motivo: están por encima del bot, o son de otro bot.
- [importante] La settimana ha una scheda sua: scrivi una volta i giorni, gli orari e cosa fai, e da lì li prendono la grafica e i calendari. [vai: settimana]
  en: Your week has its own tab: write your days, times and what you do once, and the graphic and calendars take them from there.
  es: La semana tiene su propia pestaña: escribes una vez los días, los horarios y lo que haces, y de ahí los toman la gráfica y los calendarios.
  > La tua settimana in un posto solo
  > Scrivi una volta quando vai in onda e cosa fai: grafiche, calendari e avvisi prendono tutto da lì.
  en> Your week in one place
  en> Write once when you go live and what you do: graphics, calendars and alerts take everything from there.
  es> Tu semana en un solo lugar
  es> Escribes una vez cuándo sales al aire y qué haces: gráficas, calendarios y avisos lo toman todo de ahí.
- Con un tasto la mandi su Telegram, nei canali di Discord e nella storia di Instagram. Compaiono solo i servizi che hai collegato. [vai: settimana]
  en: With one button you send it to Telegram, to Discord channels and to your Instagram story. Only the services you’ve connected show up.
  es: Con un botón la envías a Telegram, a los canales de Discord y a la historia de Instagram. Aparecen solo los servicios que conectaste.
- Anche il Programma del tuo canale Twitch può riceverla, e si rimette in pari da solo quando cambi la settimana. [vai: settimana]
  en: Your Twitch channel’s Schedule can receive it too, and it catches up by itself when you change your week.
  es: También el Programa de tu canal de Twitch puede recibirla, y se pone al día solo cuando cambias la semana.
- Nella grafica della settimana i giorni seguono la lingua del pannello: in inglese non esce più «LUN MAR MER». [vai: grafiche]
  en: In the weekly graphic the days follow the panel’s language: in English you no longer get “LUN MAR MER”.
  es: En la gráfica de la semana los días siguen el idioma del panel: en inglés ya no sale «LUN MAR MER».
- Due tasti «Vai a…», nel calendario di Discord e negli avvisi, non portavano da nessuna parte: adesso ci portano. [vai: dcavvisi]
  en: Two “Go to…” buttons, in the Discord calendar and in the alerts, led nowhere: now they take you there.
  es: Dos botones «Ir a…», en el calendario de Discord y en los avisos, no llevaban a ninguna parte: ahora sí llevan.
- I tasti di CONSOLify funzionano davvero da una tastiera fisica, icone comprese: fino a oggi ogni pressione si perdeva per strada. [vai: consolify]
  en: CONSOLify keys really work from a physical key pad, icons included: until today every press got lost along the way.
  es: Las teclas de CONSOLify funcionan de verdad desde un teclado físico, iconos incluidos: hasta hoy cada pulsación se perdía por el camino.
- Con i giochi che dicono da soli quando muori, il contatore adesso sale davvero: il loro messaggio non arrivava fino a me. [vai: moduli]
  en: With games that report your deaths themselves, the counter now really goes up: their message wasn’t reaching me.
  es: Con los juegos que dicen solos cuándo mueres, el contador ahora sube de verdad: su mensaje no me llegaba.
- [importante] Instagram si collega con un tasto, come TikTok: scegli con che account entrare, e niente più ID e token da copiare dal sito di Meta. Serve un account professionale. [vai: notifiche]
  en: Instagram connects with one button, like TikTok: choose which account to sign in with, and no more IDs and tokens to copy from Meta’s site. You need a professional account.
  es: Instagram se conecta con un botón, como TikTok: eliges con qué cuenta entrar, y se acabaron los ID y tokens que copiar del sitio de Meta. Hace falta una cuenta profesional.
  > Instagram si collega con un tasto
  > Prima servivano codici copiati dal sito di Meta. Adesso scegli l'account e sei collegato, pronto a pubblicare storie e post dal pannello.
  en> Instagram connects with one button
  en> Before, you needed codes copied from Meta’s site. Now you pick the account and you’re connected, ready to post stories and posts from the panel.
  es> Instagram se conecta con un botón
  es> Antes hacían falta códigos copiados del sitio de Meta. Ahora eliges la cuenta y ya estás conectado, listo para publicar historias y posts desde el panel.
- Il collegamento con Instagram si rinnova da solo prima di scadere, e se togli l'app dal tuo Instagram lo cancello subito. [vai: notifiche]
  en: The Instagram connection renews itself before it expires, and if you remove the app from your Instagram I delete it right away.
  es: La conexión con Instagram se renueva sola antes de caducar, y si quitas la app de tu Instagram la borro enseguida.
- Se a Instagram o al bot di Discord manca un permesso, o un collegamento si è rotto, lo vedi subito nella sua scheda, con il tasto per rimediare. [vai: notifiche]
  en: If Instagram or the Discord bot is missing a permission, or a connection broke, you see it right away in its tab, with the button to fix it.
  es: Si a Instagram o al bot de Discord le falta un permiso, o una conexión se rompió, lo ves enseguida en su pestaña, con el botón para arreglarlo.
- Quando il pannello ti chiede una conferma o un nome, lo fa con la sua finestra e nella tua lingua: niente più finestre grigie del browser, che sul telefono sembravano un avviso di sistema.
  en: When the panel asks you for a confirmation or a name, it uses its own window, in your language: no more gray browser windows that looked like a system alert on phones.
  es: Cuando el panel te pide una confirmación o un nombre, lo hace con su propia ventana y en tu idioma: se acabaron las ventanas grises del navegador, que en el teléfono parecían un aviso del sistema.
- Le scorciatoie si leggono coi tasti del tuo computer, ⌘ sul Mac e Ctrl su Windows, e sul telefono non compaiono. L'editor dell'overlay si usa anche col dito. [vai: alert]
  en: Shortcuts show your computer’s keys, ⌘ on Mac and Ctrl on Windows, and they don’t appear on phones. The overlay editor works with your finger too.
  es: Los atajos se leen con las teclas de tu computadora, ⌘ en Mac y Ctrl en Windows, y en el teléfono no aparecen. El editor del overlay se usa también con el dedo.
- Se il browser non lascia copiare, il testo compare già selezionato, col tasto giusto per il tuo dispositivo, anche nel segnalibro delle citazioni. Prima alcune copie fallivano senza dirlo.
  en: If the browser won’t allow copying, the text appears already selected, with the right key for your device, in the quotes bookmark too. Before, some copies failed without saying so.
  es: Si el navegador no deja copiar, el texto aparece ya seleccionado, con la tecla adecuada para tu dispositivo, también en el marcador de las citas. Antes algunas copias fallaban sin decirlo.
- Il tasto che toglie l'audio a una sorgente non resta più vuoto quando l'audio è spento, e i titoli del calendario e dei ruoli hanno di nuovo la loro icona.
  en: The button that mutes a source no longer goes blank when the audio is off, and the calendar and roles titles have their icon back.
  es: El botón que silencia una fuente ya no se queda vacío cuando el audio está apagado, y los títulos del calendario y de los roles vuelven a tener su icono.
- «Avvisi» diventa «I tuoi social»: in cima i tuoi account, ognuno con il suo stato e il tasto per collegarlo, e sotto cosa annunciare quando pubblichi. Niente più riquadri ripetuti. [vai: notifiche]
  en: “Alerts” becomes “Your socials”: your accounts at the top, each with its status and a button to connect it, and below that what to announce when you post. No more repeated boxes.
  es: «Avisos» pasa a ser «Tus redes»: arriba tus cuentas, cada una con su estado y el botón para conectarla, y debajo qué anunciar cuando publicas. Se acabaron los recuadros repetidos.
- La pagina delle donazioni si modifica dalla scheda Donazioni, e la tua diretta in prima pagina si accende dalla Pagina link. [vai: donazioni]
  en: The donations page is edited from the Donations tab, and your stream on the front page is turned on from the Link page.
  es: La página de donaciones se edita desde la pestaña Donaciones, y tu directo en la portada se activa desde la Página de enlaces.
- La promo dei tuoi social in chat si accende insieme alla personalità del bot, accanto a «si fa vivo da solo». [vai: personalita]
  en: The promo for your socials in chat turns on together with the bot’s personality, next to “chimes in on its own”.
  es: La promo de tus redes en el chat se activa junto con la personalidad del bot, al lado de «interviene solo».
- «Come funziona» si apre da solo la prima volta che entri in una scheda, poi resta chiuso finché non lo apri tu.
  en: “How it works” opens by itself the first time you enter a tab, then stays closed until you open it.
  es: «Cómo funciona» se abre solo la primera vez que entras en una pestaña, y luego queda cerrado hasta que lo abras tú.
- [importante] La prima schermata del tuo server Discord si scrive da sola: ogni canale in mostra ha già la sua faccina e la sua riga, nella lingua del nome. Quelle che scrivi tu restano tue. [vai: dcentra]
  en: Your Discord server’s welcome screen writes itself: every featured channel already has its emoji and its line, in the language of its name. The ones you write stay yours.
  es: La pantalla de bienvenida de tu servidor de Discord se escribe sola: cada canal destacado ya tiene su emoji y su línea, en el idioma de su nombre. Las que escribes tú siguen siendo tuyas.
  > La prima schermata del server si scrive da sola
  > Chi entra nel tuo server trova ogni canale già spiegato in una riga, nella lingua giusta, e tu cambi solo quello che vuoi.
  en> Your server’s welcome screen writes itself
  en> Newcomers to your server find every channel already explained in one line, in the right language, and you only change what you want.
  es> La bienvenida del servidor se escribe sola
  es> Quien entra en tu servidor encuentra cada canal ya explicado en una línea, en el idioma correcto, y tú cambias solo lo que quieras.
- Nei giorni della settimana scrivi un gioco o un titolo: mentre scrivi compaiono le categorie di Twitch, e sotto ogni giorno leggi quale andrà sul Programma. [vai: settimana]
  en: In the days of your week you type a game or a title: Twitch categories appear as you type, and under each day you read which one will go on the Schedule.
  es: En los días de la semana escribes un juego o un título: mientras escribes aparecen las categorías de Twitch, y debajo de cada día lees cuál irá al Programa.
- Il synthwave delle grafiche è in prospettiva vera: il sole sorge dietro il titolo e le linee del pavimento escono da tutto l'orizzonte. [vai: grafiche]
  en: The synthwave in graphics has real perspective: the sun rises behind the title and the floor lines come out from the whole horizon.
  es: El synthwave de las gráficas tiene perspectiva real: el sol sale detrás del título y las líneas del suelo salen de todo el horizonte.
- Otto temi animati nuovi per le grafiche, fra cui vaporwave, pioggia al neon, notte di stelle, sakura e lo-fi, e tredici stili pronti con l'anteprima fatta coi tuoi testi. [vai: grafiche]
  en: Eight new animated themes for graphics, including vaporwave, neon rain, starry night, sakura and lo-fi, and thirteen ready-made styles with previews made from your texts.
  es: Ocho temas animados nuevos para las gráficas, entre ellos vaporwave, lluvia de neón, noche estrellada, sakura y lo-fi, y trece estilos listos con la vista previa hecha con tus textos.
- Nelle grafiche scegli il carattere e lo stile del titolo, la forma delle righe, e per le scene animate cosa si vede, la velocità e quanto si nota. [vai: grafiche]
  en: In graphics you choose the title’s font and style, the shape of the rows, and for animated scenes what’s shown, the speed and how noticeable it is.
  es: En las gráficas eliges la fuente y el estilo del título, la forma de las filas y, en las escenas animadas, qué se ve, la velocidad y cuánto se nota.
- Le scritte delle grafiche si leggono sempre, anche sopra le scene che si muovono, e GIF e video ricominciano senza scatti. Col QR, niente più righe coperte. [vai: grafiche]
  en: Text on graphics is always readable, even over moving scenes, and GIFs and videos loop without stutters. With the QR code, no more covered rows.
  es: Los textos de las gráficas se leen siempre, incluso sobre escenas en movimiento, y los GIF y videos vuelven a empezar sin saltos. Con el QR, se acabaron las filas tapadas.
- Nella scheda del browser la tua pagina link ha come icona la tua foto, quella che mostra in alto, invece di quella di SocialBot. [vai: pagina]
  en: In the browser tab, your link page uses your photo as its icon, the one shown at the top, instead of SocialBot’s.
  es: En la pestaña del navegador tu página de enlaces tiene como icono tu foto, la que muestra arriba, en lugar de la de SocialBot.
- Il titolo di ogni scheda si vede subito, anche al primo caricamento, e sul telefono il pannello non scivola più di lato.
  en: Each tab’s title shows right away, even on first load, and on phones the panel no longer slides sideways.
  es: El título de cada pestaña se ve enseguida, incluso en la primera carga, y en el teléfono el panel ya no se desliza de lado.
- Stato ti dice come va adesso: in diretta vedi da quanto, chi ti guarda e cosa succede in chat; fuori onda, quando è la prossima e com’è andata l’ultima. [vai: stato]
  en: Status tells you how things are going now: when live, how long you’ve been on, who’s watching and what’s happening in chat; off air, when the next stream is and how the last one went.
  es: Estado te dice cómo va ahora: en directo ves desde cuándo, quién te mira y qué pasa en el chat; fuera del aire, cuándo es el próximo y cómo fue el último.
- Piattaforme, passkey, moderatori, codici delle mail e i tuoi dati hanno una scheda loro, «Il tuo account». Il pre-addestramento sta in Conoscenza. [vai: account]
  en: Platforms, passkeys, moderators, email codes and your data have their own tab, “Your account”. Pre-training is in Knowledge.
  es: Plataformas, passkeys, moderadores, códigos de los correos y tus datos tienen su propia pestaña, «Tu cuenta». El preentrenamiento está en Conocimiento.
- Sul computer il menù sta sempre a sinistra, con tutte le schede: un clic e ci sei, e vedi sempre dove sei.
  en: On a computer the menu always sits on the left, with every tab: one click and you’re there, and you always see where you are.
  es: En la computadora el menú está siempre a la izquierda, con todas las pestañas: un clic y llegas, y siempre ves dónde estás.
- Mentre una scheda carica, al posto di «Caricamento…» vedi la forma di quello che sta arrivando.
  en: While a tab loads, instead of “Loading…” you see the shape of what’s on its way.
  es: Mientras una pestaña carga, en lugar de «Cargando…» ves la forma de lo que está llegando.
- Il pannello si apre e cambia scheda più in fretta, soprattutto sul telefono: prepara solo la scheda che stai guardando.
  en: The panel opens and switches tabs faster, especially on phones: it only prepares the tab you’re looking at.
  es: El panel se abre y cambia de pestaña más rápido, sobre todo en el teléfono: prepara solo la pestaña que estás mirando.
- Le «×» che tolgono un amico o una fonte si prendono col dito anche sul telefono.
  en: The “×” buttons that remove a friend or a source can be tapped with a finger on phones too.
  es: Las «×» que quitan a un amigo o una fuente se pulsan con el dedo también en el teléfono.
- Nello Studio un elemento si sposta di quanto lo trascini anche appena scelto: la tela non cambia più misura sotto il dito. [vai: alert]
  en: In the Studio an element moves as far as you drag it even right after you pick it: the canvas no longer changes size under your finger.
  es: En el Studio un elemento se mueve lo que lo arrastras incluso recién elegido: el lienzo ya no cambia de tamaño bajo el dedo.
- A diretta appena chiusa, Stato non dice più «in diretta»: quando Twitch risponde, vale quello che dice Twitch. [vai: stato]
  en: Right after a stream ends, Status no longer says “Live”: once Twitch answers, what Twitch says wins.
  es: Con el directo recién terminado, Estado ya no dice «En directo»: cuando Twitch responde, vale lo que dice Twitch.
- Scrivere nelle Grafiche è di nuovo fluido, anche dopo esserci entrati più volte, e «Salva» o «Scarica» partono una volta sola. [vai: grafiche]
  en: Typing in Graphics is smooth again, even after going in several times, and “Save” or “Download” fire only once.
  es: Escribir en Gráficas vuelve a ser fluido, incluso después de entrar varias veces, y «Guardar» o «Descargar» salen una sola vez.
- Le grafiche escono anche in verticale per le storie, 1080×1920: lo sfondo copre tutto lo schermo e le scritte stanno lontane dalle barre di Instagram. [vai: grafiche]
  en: Graphics now also come out vertical for stories, 1080×1920: the background covers the whole screen and the text stays clear of Instagram’s bars.
  es: Las gráficas salen también en vertical para las historias, 1080×1920: el fondo cubre toda la pantalla y los textos quedan lejos de las barras de Instagram.
- La settimana mandata nella storia di Instagram non esce più tagliata ai lati: alla storia va la versione verticale, a Telegram e Discord il post. [vai: settimana]
  en: The week sent to your Instagram story no longer comes out cropped at the sides: the story gets the vertical version, Telegram and Discord the post.
  es: La semana enviada a la historia de Instagram ya no sale cortada a los lados: a la historia va la versión vertical, y a Telegram y Discord el post.
- [importante] Nuovo nelle Grafiche: con «Metti nella storia» la grafica che vedi va nella tua storia di Instagram, già in verticale. Se Instagram non è collegato, il tasto per collegarlo è lì. [vai: grafiche]
  en: New in Graphics: with “Post to your story”, the graphic you see goes to your Instagram story, already vertical. If Instagram isn’t connected, the button to connect it is right there.
  es: Nuevo en Gráficas: con «Publicar en tu historia», la gráfica que ves va a tu historia de Instagram, ya en vertical. Si Instagram no está conectado, el botón para conectarlo está ahí.
  > Dalle Grafiche alla storia di Instagram
  > La grafica che hai appena fatto finisce nella tua storia già nel formato giusto, senza scaricarla e ricaricarla dal telefono.
  en> From Graphics to your Instagram story
  en> The graphic you just made lands in your story already in the right format, without downloading it and uploading it again from your phone.
  es> De Gráficas a tu historia de Instagram
  es> La gráfica que acabas de hacer llega a tu historia ya en el formato correcto, sin descargarla y volver a subirla desde el teléfono.
- [importante] La storia «Live ora» può partire da sola quando vai in diretta su Twitch: accendila nelle Grafiche, nel riquadro della storia, e se non parte te lo dico. [vai: grafiche]
  en: The “Live now” story can go out by itself when you go live on Twitch: turn it on in Graphics, in the story box, and if it doesn’t go out I’ll tell you.
  es: La historia «En directo» puede salir sola cuando empiezas un directo en Twitch: la activas en Gráficas, en el recuadro de la historia, y si no sale te lo digo.
  > La storia «Live ora» parte da sola
  > Quando vai in diretta chi ti segue su Instagram lo sa subito, anche se tu stai già pensando a tutt'altro.
  en> The “Live now” story goes out by itself
  en> When you go live, your Instagram followers know right away, even if your mind is already on something else.
  es> La historia «En directo» sale sola
  es> Cuando empiezas el directo, quien te sigue en Instagram lo sabe enseguida, aunque tú ya estés pensando en otra cosa.
- Settimana e «Live ora» hanno ognuna il suo titolo: quello della settimana non finisce più sulla grafica della diretta. [vai: grafiche]
  en: The week and “Live now” each have their own title: the week’s title no longer ends up on the live graphic.
  es: La semana y «En directo» tienen cada una su título: el de la semana ya no acaba en la gráfica del directo.
- Nelle Grafiche i tasti hanno di nuovo il contorno, come nel resto del pannello, e in Statistiche il periodo scelto non perde il bordo. [vai: grafiche]
  en: In Graphics the buttons have their outline back, like in the rest of the panel, and in Stats the chosen period keeps its border.
  es: En Gráficas los botones vuelven a tener contorno, como en el resto del panel, y en Estadísticas el periodo elegido no pierde el borde.
- Cambiare scheda è più svelto, soprattutto sul telefono, e nello Studio l'anteprima dal vivo riparte quando ci torni. [vai: alert]
  en: Switching tabs is quicker, especially on phones, and in the Studio the live preview restarts when you come back to it.
  es: Cambiar de pestaña es más ágil, sobre todo en el teléfono, y en el Studio la vista previa en vivo se reanuda cuando vuelves.
- Nello Studio la tela è molto più grande: il menù si apre dal tasto in alto e lascia la larghezza al lavoro, e i nomi dei livelli non si tagliano più. [vai: alert]
  en: In the Studio the canvas is much bigger: the menu opens from the button at the top and leaves the width for your work, and layer names no longer get cut off.
  es: En el Studio el lienzo es mucho más grande: el menú se abre desde el botón de arriba y deja el ancho para el trabajo, y los nombres de las capas ya no se cortan.
- Pubblicità in chat: il preavviso adesso parte davvero, «sono tornato» arriva quando la pausa finisce, e i secondi nei messaggi sono sempre quanto dura la pausa. [vai: regia]
  en: Ads in chat: the heads-up now really goes out, “I’m back” arrives when the break ends, and the seconds in the messages always match how long the break lasts.
  es: Publicidad en el chat: el aviso previo ahora sale de verdad, «ya volví» llega cuando termina la pausa, y los segundos de los mensajes son siempre lo que dura la pausa.
- Chi ha l'account nuovo non viene più cacciato dallo scudo: l'avviso esce una volta sola, e un mod lo fa scrivere con !permetti nome. Un messaggio con i Bit non viene mai trattenuto. [vai: scudo]
  en: People with new accounts are no longer kicked out by the shield: the notice goes out only once, and a mod lets them write with !permetti name. A message with Bits is never held back.
  es: Quien tiene la cuenta nueva ya no es expulsado por el escudo: el aviso sale una sola vez, y un mod lo deja escribir con !permetti nombre. Un mensaje con Bits nunca se retiene.
- [importante] Ogni gioco ha le sue regole da cambiare: costi, premi, attese, probabilità, testi e cosa si pesca, con accanto quanto rende. Di serie il banco vince sempre un po' e la pesca rende quanto la presenza. [vai: giochi]
  en: Every game has its own rules to change: costs, prizes, waits, odds, texts and what can be caught, with what it pays out alongside. By default the house always wins a little, and fishing pays as much as attendance.
  es: Cada juego tiene sus reglas para cambiar: costos, premios, esperas, probabilidades, textos y qué se pesca, con lo que rinde al lado. De serie la banca siempre gana un poco y la pesca rinde lo mismo que la asistencia.
  > Le regole di ogni gioco sono tue
  > Decidi quanto costa giocare, quanto si vince e ogni quanto, e vedi subito se il gioco regala punti o li toglie.
  en> The rules of every game are yours
  en> Decide how much it costs to play, how much you win and how often, and see right away whether the game gives points away or takes them.
  es> Las reglas de cada juego son tuyas
  es> Decides cuánto cuesta jugar, cuánto se gana y cada cuánto, y ves enseguida si el juego regala puntos o los quita.
- [importante] La chat in solo emote per due minuti, o per il tempo che dici: la accendono i mod con !soloemote 5m, un tuo Modulo o la chat con !sblocca, e poi torna com'era da sola. [vai: moduli]
  en: Emote-only chat for two minutes, or for as long as you say: mods turn it on with !soloemote 5m, one of your Modules does, or chat does with !sblocca, and then it goes back to normal by itself.
  es: El chat en solo emotes durante dos minutos, o el tiempo que digas: lo activan los mods con !soloemote 5m, un Módulo tuyo o el chat con !sblocca, y luego vuelve solo a como estaba.
  > La chat in solo emote, a tempo
  > Un momento di festa o di calma in chat dura quanto vuoi e poi finisce da solo.
  en> Emote-only chat, on a timer
  en> A moment of celebration or calm in chat lasts as long as you want and then ends on its own.
  es> El chat en solo emotes, con tiempo
  es> Un momento de fiesta o de calma en el chat dura lo que quieras y luego termina solo.
- [importante] Quattro manche nuove: impiccato, più o meno, calcolo veloce e rebus con le emoji. Scegli tu quali girano da sole, e con !manche impiccato ne apri una per nome. [vai: giochi]
  en: Four new rounds: hangman, higher or lower, quick maths and emoji rebus. You choose which ones run on their own, and with !manche impiccato you open one by name.
  es: Cuatro rondas nuevas: ahorcado, más o menos, cálculo rápido y jeroglífico con emojis. Eliges cuáles salen solas, y con !manche impiccato abres una por su nombre.
  > Quattro manche nuove in chat
  > Impiccato, più o meno, calcolo e rebus tengono viva la chat nei momenti morti, da soli o quando li chiami tu.
  en> Four new chat rounds
  en> Hangman, higher or lower, quick maths and rebus keep chat alive in the slow moments, on their own or when you call them.
  es> Cuatro rondas nuevas en el chat
  es> Ahorcado, más o menos, cálculo y jeroglífico mantienen vivo el chat en los momentos muertos, solos o cuando los llamas tú.
- [importante] Duelli con la posta: !duello @nome 50, l'altro accetta o rifiuta e chi vince prende la posta dell'altro. Arriva anche la morra cinese contro il bot, per ridere o con una puntata. [vai: giochi]
  en: Duels with stakes: !duello @name 50, the other person accepts or refuses, and the winner takes the other’s stake. Rock paper scissors against the bot arrives too, just for fun or with a bet.
  es: Duelos con apuesta: !duello @nombre 50, el otro acepta o rechaza y quien gana se lleva la apuesta del otro. Llega también piedra, papel o tijera contra el bot, por diversión o con una apuesta.
  > Duelli con la posta e morra cinese
  > Due spettatori si sfidano mettendo in gioco i propri punti, e tutta la chat sta a guardare chi vince.
  en> Duels with stakes, and rock paper scissors
  en> Two viewers challenge each other by putting their own points on the line, and the whole chat watches to see who wins.
  es> Duelos con apuesta y piedra, papel o tijera
  es> Dos espectadores se retan poniendo en juego sus propios puntos, y todo el chat mira quién gana.
- Abbracci, bacini e il batti il cinque in chat: ogni tanto, a sorpresa, viene un cinque perfetto. Chi scrive !nococcole non ne riceve. [vai: giochi]
  en: Hugs, kisses and high fives in chat: every now and then, out of nowhere, a perfect high five comes along. Anyone who types !nococcole doesn’t get any.
  es: Abrazos, besitos y choca esos cinco en el chat: de vez en cuando, por sorpresa, sale un choque perfecto. Quien escribe !nococcole no recibe ninguno.
- [importante] Due giochi da fare insieme: il colpo di gruppo, dove più siete più è facile scappare col bottino, e il boss, che la chat batte a colpi di !colpisci con la barra della vita sull'overlay. [vai: giochi]
  en: Two games to play together: the group heist, where the more of you there are the easier it is to get away with the loot, and the boss, which chat beats with !colpisci while its health bar shows on the overlay.
  es: Dos juegos para jugar juntos: el golpe en grupo, donde cuantos más son más fácil es escapar con el botín, y el jefe, que el chat vence a golpes de !colpisci con la barra de vida en el overlay.
  > Giochi da fare tutti insieme
  > Il colpo e il boss premiano la chat quando gioca unita: più gente partecipa, più è facile vincere.
  en> Games to play all together
  en> The heist and the boss reward chat for playing as one: the more people join in, the easier it is to win.
  es> Juegos para jugar todos juntos
  es> El golpe y el jefe premian al chat cuando juega unido: cuanta más gente participa, más fácil es ganar.
- La finestra delle novità non ti rimostra più le stesse righe: ognuna esce una volta. Le cose nuove più grosse stanno in cima, «In evidenza», anche nella pagina delle novità.
  en: The What’s new window no longer shows you the same lines again: each one appears once. The biggest new things sit at the top, “Featured”, on the What’s new page too.
  es: La ventana de novedades ya no te vuelve a mostrar las mismas líneas: cada una sale una vez. Las cosas nuevas más grandes están arriba, «Destacado», también en la página de novedades.
- [importante] Ogni gioco ha due attese che scegli tu, a testa e per tutti, e partono solo quando si gioca davvero. Chi le trova se lo sente dire una volta, con quanto manca. [vai: giochi]
  en: Every game has two cooldowns you choose, per person and for everyone, and they only start when someone actually plays. Whoever hits one is told once, with how long is left.
  es: Cada juego tiene dos esperas que eliges tú, por persona y para todos, y solo empiezan cuando se juega de verdad. Quien se las encuentra lo oye una vez, con cuánto falta.
  > Attese a testa e per tutti
  > Nessuno riempie la chat con lo stesso gioco, e chi deve aspettare sa quanto manca invece di riprovare a vuoto.
  en> Cooldowns per person and for everyone
  en> Nobody floods chat with the same game, and whoever has to wait knows how long is left instead of trying again in vain.
  es> Esperas por persona y para todos
  es> Nadie llena el chat con el mismo juego, y quien tiene que esperar sabe cuánto falta en lugar de volver a intentarlo en vano.
- [importante] Tre giochi nuovi: il wordle della chat coi quadratini colorati, conta insieme per battere il record del canale, e il blackjack contro il banco con !bj 50. [vai: giochi]
  en: Three new games: the chat Wordle with colored squares, count together to beat the channel record, and blackjack against the house with !bj 50.
  es: Tres juegos nuevos: el Wordle del chat con cuadraditos de colores, contar juntos para batir el récord del canal, y el blackjack contra la banca con !bj 50.
  > Wordle, conta e blackjack
  > Tre giochi diversi fra loro, uno di parole, uno da fare insieme per il record e uno a carte, così ognuno in chat trova il suo.
  en> Wordle, count together and blackjack
  en> Three very different games, one with words, one to play together for the record and one with cards, so everyone in chat finds theirs.
  es> Wordle, contar juntos y blackjack
  es> Tres juegos distintos entre sí, uno de palabras, uno para jugar juntos por el récord y uno de cartas, así cada uno en el chat encuentra el suyo.
- La corsa: !corsa apre le puntate su cinque corridori, il favorito paga poco e l'ultimo tanto, e ogni corridore rende uguale. Nomi e resa li scegli tu. [vai: giochi]
  en: The race: !corsa opens betting on five runners, the favorite pays little and the last one a lot, and every runner pays out equally over time. You choose names and payouts.
  es: La carrera: !corsa abre las apuestas sobre cinco corredores, el favorito paga poco y el último mucho, y cada corredor rinde igual. Nombres y pagos los eliges tú.
- La patata bollente: !patata la lancia, !passa la passa a chi è in chat, e scoppia quando nessuno se l'aspetta. Se vuoi, chi resta con la patata paga una multa. [vai: giochi]
  en: Hot potato: !patata throws it, !passa passes it to someone in chat, and it blows up when nobody expects it. If you like, whoever is left holding it pays a fine.
  es: La patata caliente: !patata la lanza, !passa la pasa a alguien del chat, y explota cuando nadie se lo espera. Si quieres, quien se queda con la patata paga una multa.
- La catena di parole: !catena, e ogni parola comincia con le ultime due lettere della precedente. Si batte il record del canale, e le chiacchiere non la rompono. [vai: giochi]
  en: Word chain: !catena, and each word starts with the last two letters of the one before. You go for the channel record, and small talk doesn’t break the chain.
  es: La cadena de palabras: !catena, y cada palabra empieza con las dos últimas letras de la anterior. Se bate el récord del canal, y las charlas no la rompen.
- !trivia e !manche, mentre si conta insieme, ti dicono cosa c'è in corso invece di tacere o di dire che non ci sono manche. [vai: giochi]
  en: While a count together is running, !trivia and !manche tell you what’s going on instead of staying silent or saying there are no rounds.
  es: Mientras se cuenta juntos, !trivia y !manche te dicen qué está en curso en lugar de callarse o decir que no hay rondas.
- Il menù è fatto a vignette: ogni gruppo si apre e si chiude dalla sua didascalia, e resta aperto quello della scheda in cui sei. Se dentro un gruppo chiuso c'è qualcosa di nuovo, lo vedi dal «!».
  en: The menu is made of comic panels: each group opens and closes from its caption, and the group for the tab you’re in stays open. If there’s something new inside a closed group, the “!” shows it.
  es: El menú está hecho de viñetas: cada grupo se abre y se cierra desde su texto de apoyo, y queda abierto el de la pestaña en la que estás. Si dentro de un grupo cerrado hay algo nuevo, lo ves por el «!».
- Nella Pagina link e nelle Donazioni l'anteprima non si schiaccia più accanto ai comandi: il telefono resta sempre intero, e le colonne si mettono in fila solo se c'è posto. [vai: donazioni]
  en: In the Link page and in Donations, the preview no longer gets squashed next to the controls: the phone always stays whole, and the columns only line up side by side if there’s room.
  es: En la Página de enlaces y en Donaciones la vista previa ya no se aplasta junto a los controles: el teléfono siempre queda entero, y las columnas se ponen en fila solo si hay espacio.
- Nella scheda Telegram «Auguri di compleanno», l'accesso, dove mandare gli avvisi e la carta live compaiono subito: restavano in caricamento finché non passavi da «I tuoi social». [vai: telegram]
  en: In the Telegram tab, “Birthday wishes”, sign-in, where to send alerts and the live card show up right away: they stayed loading until you went through “Your socials”.
  es: En la pestaña Telegram, «Felicitaciones de cumpleaños», el acceso, adónde mandar los avisos y la tarjeta en directo aparecen enseguida: se quedaban cargando hasta que pasabas por «Tus redes».
- Le Donazioni si aprono larghe quanto la Pagina link: l'editor è lo stesso, e adesso ha lo stesso spazio per comandi, anteprima e ispettore. [vai: donazioni]
  en: Donations opens as wide as the Link page: the editor is the same, and it now has the same room for controls, preview and inspector.
  es: Donaciones se abre tan ancha como la Página de enlaces: el editor es el mismo, y ahora tiene el mismo espacio para controles, vista previa e inspector.
- Nel menù, nel gruppo «Canale», il canale che stai guardando ha di nuovo il suo timbro: sul telefono si vedeva solo un'ombra storta.
  en: In the menu, in the “Channel” group, the channel you’re viewing has its stamp again: on phones you only saw a crooked shadow.
  es: En el menú, en el grupo «Canal», el canal que estás viendo vuelve a tener su sello: en el teléfono solo se veía una sombra torcida.
- Nella libreria degli effetti i tasti restano dentro la loro carta anche sugli schermi medi: «Non condividere» usciva dal bordo. [vai: effetti]
  en: In the effects library the buttons stay inside their card even on medium screens: “Stop sharing” used to spill over the edge.
  es: En la biblioteca de efectos los botones se quedan dentro de su tarjeta incluso en pantallas medianas: «Dejar de compartir» se salía del borde.
- Cambiando sezione le carte entrano davvero dal lato verso cui vai: finora, quasi sempre, salivano e basta.
  en: When you switch sections, cards really come in from the side you’re heading to: until now, they almost always just slid up.
  es: Al cambiar de sección las tarjetas entran de verdad por el lado hacia el que vas: hasta ahora, casi siempre, solo subían.
- Sul telefono, cambiando scheda, le carte entrano dal bordo e non più da fuori schermo, e le scritte accanto agli interruttori vanno a capo: la pagina non scivola più di lato.
  en: On phones, when you switch tabs, cards come in from the edge rather than from off screen, and the labels next to switches wrap: the page no longer slides sideways.
  es: En el teléfono, al cambiar de pestaña, las tarjetas entran desde el borde y ya no desde fuera de la pantalla, y los textos junto a los interruptores bajan de línea: la página ya no se desliza de lado.
- Cambiando sezione da una pagina scorsa in giù, la nuova si apre dall'inizio: prima compariva a metà e scivolava su da sola.
  en: When you switch sections from a page scrolled down, the new one opens at the top: before, it appeared halfway down and slid up by itself.
  es: Al cambiar de sección desde una página desplazada hacia abajo, la nueva se abre desde el principio: antes aparecía a la mitad y subía sola.

## 2026-09-19

- [importante] La tua settimana finisce sul calendario del server Discord: chi ti segue vede quando torni e mette il promemoria. [vai: dcavvisi]
  en: Your week lands on your Discord server’s calendar: your followers see when you’re back and can set a reminder.
  es: Tu semana llega al calendario del servidor de Discord: quien te sigue ve cuándo vuelves y se pone el recordatorio.
  > La tua settimana sul calendario di Discord
  > Chi ti segue su Discord vede quando torni in onda e può mettersi il promemoria.
  en> Your week on the Discord calendar
  en> Your followers on Discord see when you’re back on air and can set themselves a reminder.
  es> Tu semana en el calendario de Discord
  es> Quien te sigue en Discord ve cuándo vuelves al aire y puede ponerse el recordatorio.
- Il palinsesto non te lo richiedo: leggo quello che hai già scritto per la grafica della settimana. [vai: dcavvisi]
  en: I don’t ask you for the schedule again: I read what you already wrote for the weekly graphic.
  es: El horario no te lo vuelvo a pedir: leo lo que ya escribiste para la gráfica de la semana.
- Se cambi la programmazione, o arriva l'ora legale, gli appuntamenti si rimettono a posto da soli. [vai: dcavvisi]
  en: If you change your schedule, or daylight saving time kicks in, the events fix themselves.
  es: Si cambias la programación, o llega el horario de verano, las citas se acomodan solas.
- Gli appuntamenti che scrivi a mano tu non li tocco: Discord non me lo lascia fare, e va benissimo così. [vai: dcavvisi]
  en: Events you write by hand I leave alone: Discord doesn’t let me touch them, and that’s just fine.
  es: Las citas que escribes a mano no las toco: Discord no me deja, y está muy bien así.
- Se hai invitato il bot prima del calendario, te lo dico subito e ti dico come rimediare, invece di provarci a vuoto. [vai: dcavvisi]
  en: If you invited the bot before the calendar existed, I tell you right away and how to fix it, instead of trying in vain.
  es: Si invitaste al bot antes del calendario, te lo digo enseguida y te digo cómo arreglarlo, en lugar de intentarlo en vano.
- Da ogni scheda salti a quelle accanto senza tornare al menù: prima la barra c'era solo in alcune. [vai: effetti]
  en: From every tab you can jump to the ones next to it without going back to the menu: before, only some had the bar.
  es: Desde cada pestaña saltas a las de al lado sin volver al menú: antes la barra estaba solo en algunas.
- [importante] Quando parte la pubblicità lo dico in chat: fra poco, adesso, e quando torno. [vai: regia]
  en: When an ad break starts, I say so in chat: coming up, now, and when I’m back.
  es: Cuando empieza la publicidad lo digo en el chat: dentro de poco, ahora, y cuando vuelvo.
  > La pubblicità annunciata in chat
  > Chi guarda sa che sta per arrivare una pausa e quando finisce, e non chiude la diretta pensando che sia caduta.
  en> Ad breaks announced in chat
  en> Viewers know a break is coming and when it ends, and they don’t close the stream thinking it crashed.
  es> La publicidad anunciada en el chat
  es> Quien mira sabe que se acerca una pausa y cuándo termina, y no cierra el directo pensando que se cayó.
- Se mi mancano i permessi per farlo te lo dico subito, con il posto dove concederli. [vai: regia]
  en: If I’m missing the permissions to do it, I tell you right away, with the place to grant them.
  es: Si me faltan los permisos para hacerlo te lo digo enseguida, con el lugar donde concederlos.
- I tre messaggi li scrivi tu, e ognuno si spegne per conto suo. [vai: regia]
  en: You write the three messages, and each one can be turned off on its own.
  es: Los tres mensajes los escribes tú, y cada uno se apaga por separado.
- Per la fine Twitch non manda niente: conto i secondi che mi ha detto, e se mi riavvio nel mezzo sto zitta invece di salutarti tardi. [vai: regia]
  en: Twitch sends nothing when the break ends: I count the seconds it told me, and if I restart in the middle I stay quiet instead of welcoming you back late.
  es: Para el final Twitch no manda nada: cuento los segundos que me dijo, y si me reinicio en medio me quedo callada en lugar de saludarte tarde.
- Ogni ruolo può avere il suo segno accanto al nome: un'emoji, o un'immagine tua. [vai: dcserver]
  en: Each role can have its own mark next to the name: an emoji, or an image of your own.
  es: Cada rol puede tener su signo junto al nombre: un emoji o una imagen tuya.
- La tinta la scegli tu: un colore, una sfumatura fra due, o l'olografico. [vai: dcserver]
  en: You pick the tint: one color, a gradient between two, or holographic.
  es: El tono lo eliges tú: un color, un degradado entre dos o el holográfico.
- L'immagine che scegli non la tengo: la rimpicciolisco io, la mando a Discord e la scordo. [vai: dcserver]
  en: I don’t keep the image you choose: I shrink it, send it to Discord and forget it.
  es: La imagen que eliges no me la quedo: la reduzco, la mando a Discord y la olvido.
- Quello che il tuo server non può ancora fare te lo dico prima, invece di fartelo scoprire da un rifiuto. [vai: dcserver]
  en: Whatever your server can’t do yet, I tell you beforehand, instead of letting you find out from a rejection.
  es: Lo que tu servidor todavía no puede hacer te lo digo antes, en lugar de que lo descubras por un rechazo.
- Le tracce del server adesso arrivano con la porta d'ingresso e il filtro già scritti, sui canali che la traccia ha. [vai: dcentra]
  en: Server tracks now come with the entrance door and the filter already written, for the channels the track has.
  es: Las plantillas del servidor ahora llegan con la puerta de entrada y el filtro ya escritos, en los canales que tiene la plantilla.
- Se sei partito dal tuo server, un tasto te li scrive su misura: poi li cambi come vuoi. [vai: dcentra]
  en: If you started from your own server, one button writes them to fit: then you change them however you like.
  es: Si partiste de tu servidor, un botón te los escribe a medida: después los cambias como quieras.
- La porta nasce accesa solo dove Discord la prenderebbe, e dove non ci arriva te lo dice invece di farti scoprire il rifiuto. [vai: dcentra]
  en: The door starts switched on only where Discord would accept it, and where it can’t, it tells you instead of letting you discover the rejection.
  es: La puerta nace encendida solo donde Discord la aceptaría, y donde no llega te lo dice en lugar de dejarte descubrir el rechazo.
- [importante] Il filtro del tuo server Discord si scrive da qui: le tue parole, le liste che Discord tiene aggiornate da sé, lo spam e le raffiche di menzioni. [vai: dcfiltro]
  en: Your Discord server’s filter is written from here: your own words, the lists Discord keeps up to date by itself, spam and mention floods.
  es: El filtro de tu servidor de Discord se escribe desde aquí: tus palabras, las listas que Discord mantiene al día por su cuenta, el spam y las ráfagas de menciones.
  > Il filtro del server Discord, da qui
  > Parole vietate, spam e raffiche di menzioni si fermano prima di arrivare nei canali, e lo regoli dal pannello invece che dalle impostazioni di Discord.
  en> Your Discord server’s filter, from here
  en> Banned words, spam and mention floods are stopped before they reach your channels, and you set it from the panel instead of Discord’s settings.
  es> El filtro del servidor de Discord, desde aquí
  es> Palabras prohibidas, spam y ráfagas de menciones se frenan antes de llegar a los canales, y lo ajustas desde el panel en lugar de la configuración de Discord.
- Per ogni regola scegli cosa succede quando scatta, e chi non tocca: i tuoi moderatori passano sempre. [vai: dcfiltro]
  en: For each rule you choose what happens when it triggers, and who it leaves alone: your mods always get through.
  es: Para cada regla eliges qué pasa cuando salta y a quién no toca: tus moderadores pasan siempre.
- Le regole che hai già non te le riscrivo: te le leggo, e cambio solo quello che è diverso. [vai: dcfiltro]
  en: I don’t rewrite the rules you already have: I read them, and change only what’s different.
  es: Las reglas que ya tienes no te las reescribo: las leo y cambio solo lo que es distinto.
- Adesso i comandi rispondono anche a te: il bot scrive col tuo account, e per sbaglio scartava i messaggi tuoi come se fossero i suoi. [vai: moduli]
  en: Commands now answer you too: the bot writes with your account, and by mistake it was discarding your messages as if they were its own.
  es: Ahora los comandos te responden también a ti: el bot escribe con tu cuenta, y por error descartaba tus mensajes como si fueran suyos.
- Il tasto del Discord in chat portava a un indirizzo con i due punti attaccati dentro: adesso il link finisce dove finisce, e si apre. [vai: ruoli]
  en: The Discord button in chat led to an address with the colon stuck inside it: now the link ends where it should, and it opens.
  es: El botón de Discord en el chat llevaba a una dirección con los dos puntos pegados dentro: ahora el enlace termina donde termina, y se abre.
- [importante] Gli avvisi su Discord adesso hanno una scheda loro: quanti canali vuoi, e per ognuno quali avvisi, di chi, con che parole. [vai: dcavvisi]
  en: Discord alerts now have their own tab: as many channels as you want, and for each one which alerts, for whom, with what words.
  es: Los avisos en Discord ahora tienen su propia pestaña: tantos canales como quieras, y para cada uno qué avisos, de quién y con qué palabras.
  > Gli avvisi su Discord come li vuoi
  > Puoi avere più canali di avvisi, ognuno con le sue dirette e le sue parole, invece di un solo messaggio uguale per tutto.
  en> Discord alerts the way you want them
  en> You can have several alert channels, each with its own streams and its own words, instead of one message that’s the same for everything.
  es> Los avisos en Discord como los quieres
  es> Puedes tener varios canales de avisos, cada uno con sus directos y sus palabras, en lugar de un solo mensaje igual para todo.
- Puoi far chiamare un ruolo quando parte l'avviso: sveglia quello e nessun altro, mai il server intero per una parola scritta per sbaglio. [vai: dcavvisi]
  en: You can have a role pinged when the alert goes out: it wakes that role and nobody else, never the whole server because of a word typed by mistake.
  es: Puedes hacer que se llame a un rol cuando sale el aviso: despierta a ese y a nadie más, nunca al servidor entero por una palabra escrita por error.
- Le dirette degli amici e della community arrivano anche sul server Discord, con la levetta separata da quella di Telegram. [vai: dcavvisi]
  en: Streams from friends and the community reach your Discord server too, with a toggle separate from Telegram’s.
  es: Los directos de los amigos y de la comunidad llegan también al servidor de Discord, con un interruptor aparte del de Telegram.
- Se lo chiedi, a diretta chiusa l'avviso diventa «ha finito la diretta»: non resta un «sono in onda» appeso fino a domani. [vai: dcavvisi]
  en: If you ask for it, once the stream is over the alert changes to “finished streaming”: no “I’m live” left hanging until tomorrow.
  es: Si lo pides, con el directo terminado el aviso pasa a «terminó el directo»: no queda un «estoy en directo» colgado hasta mañana.
- I menù a tendina non vengono più tagliati dal riquadro che li contiene: si aprono interi, e scorrerli non li fa sparire. [vai: ruoli]
  en: Dropdown menus are no longer clipped by the box that holds them: they open in full, and scrolling doesn’t make them vanish.
  es: Los menús desplegables ya no los recorta el recuadro que los contiene: se abren enteros, y desplazarse no los hace desaparecer.
- La scheda Discord è in ordine: il collegamento, chi prende quale ruolo, la porta d'ingresso. Una carta, una cosa. [vai: ruoli]
  en: The Discord tab is in order: the connection, who gets which role, the entrance door. One card, one thing.
  es: La pestaña Discord está en orden: la conexión, quién recibe qué rol, la puerta de entrada. Una tarjeta, una cosa.
- Sul sito, chi cerca un bot solo per il suo Discord lo trova subito sotto ai tasti di registrazione. [vai: pagina]
  en: On the site, people looking for a bot just for their Discord find it right under the sign-up buttons.
  es: En el sitio, quien busca un bot solo para su Discord lo encuentra enseguida debajo de los botones de registro.
- Ogni ruolo dato o tolto adesso lascia scritto il perché nel registro del tuo server, invece di una riga muta. [vai: ruoli]
  en: Every role given or removed now leaves the reason in your server’s audit log, instead of a silent line.
  es: Cada rol dado o quitado ahora deja escrito el porqué en el registro de tu servidor, en lugar de una línea muda.
- Il costruttore sa fare anche canali annunci, forum con i tag, media e palco, con lentezza e durata dei fili. [vai: dcserver]
  en: The builder can also make announcement channels, forums with tags, media and stage channels, with slow mode and thread duration.
  es: El constructor sabe hacer también canales de anuncios, foros con etiquetas, multimedia y escenario, con modo lento y duración de los hilos.
- Le impostazioni del tuo server Discord si cambiano da qui: chi può scrivere appena entra, il filtro delle immagini, i canali di sistema e regole, l'angolo AFK. [vai: dcserver]
  en: Your Discord server’s settings are changed from here: who can write as soon as they join, the image filter, the system and rules channels, the AFK corner.
  es: La configuración de tu servidor de Discord se cambia desde aquí: quién puede escribir nada más entrar, el filtro de imágenes, los canales de sistema y de reglas, el rincón AFK.
- Il freno d'emergenza c'è: metti in pausa tutti gli inviti con una spunta, e li riapri quando vuoi. [vai: dcserver]
  en: There’s an emergency brake: pause all invites with one checkbox, and reopen them whenever you want.
  es: Hay un freno de emergencia: pausas todas las invitaciones con una casilla, y las reabres cuando quieras.
- Chi un canale non ce l’ha entra con Discord e basta: costruisce il suo server da qui, e di dirette e overlay non vede nemmeno le schede. [vai: dcserver]
  en: People without a channel just sign in with Discord: they build their server from here, and don’t even see the stream and overlay tabs.
  es: Quien no tiene un canal entra solo con Discord: construye su servidor desde aquí, y de directos y overlays ni siquiera ve las pestañas.
- Dalla scheda di Discord adesso copi l’indirizzo della tua porta d’ingresso e la apri, invece di leggerla dentro una frase. [vai: ruoli]
  en: From the Discord tab you now copy your entrance door’s address and open it, instead of reading it inside a sentence.
  es: Desde la pestaña Discord ahora copias la dirección de tu puerta de entrada y la abres, en lugar de leerla dentro de una frase.
- Sostenere il progetto ha un indirizzo solo, corto, e dal sito ci si arriva: prima la pagina esisteva e non ci portava nessuno.
  en: Supporting the project has a single short address, and the site links to it: before, the page existed and nothing led there.
  es: Apoyar el proyecto tiene una sola dirección, corta, y desde el sitio se llega: antes la página existía y no llevaba nadie ahí.
- Prima di mandarti su Twitch adesso ti chiedo con quale account: lo stesso riquadro per «Inizia gratis» e per «Attiva». [vai: sottoscrizione]
  en: Before sending you to Twitch, I now ask you which account: the same box for “Start for free” and for “Activate”.
  es: Antes de mandarte a Twitch ahora te pregunto con qué cuenta: el mismo recuadro para «Empieza gratis» y para «Activar».
- La pagina per collegare il Discord si apre a chiunque, anche senza account, e prima di mandarti da Discord ti dice in tre righe cosa succede. [vai: ruoli]
  en: The page for linking Discord opens for anyone, even without an account, and before sending you to Discord it tells you in three lines what happens.
  es: La página para vincular Discord se abre para cualquiera, incluso sin cuenta, y antes de mandarte a Discord te dice en tres líneas qué pasa.
- Ti serve solo la parte di Discord? Adesso c’è scritto sul sito che si può fare e che è gratis. [vai: dcserver]
  en: Only need the Discord part? The site now says you can, and that it’s free.
  es: ¿Solo te sirve la parte de Discord? Ahora el sitio dice que se puede y que es gratis.
- Adesso ti dico quali dei tuoi ruoli Discord terrei e come li chiamerei, affiancati a quelli della traccia. Rinominarli tiene dentro chi ce l’aveva, cancellarli lo toglie a tutti. [vai: dcserver]
  en: I now tell you which of your Discord roles I’d keep and what I’d call them, side by side with the track’s. Renaming keeps whoever had them, deleting takes them from everyone.
  es: Ahora te digo qué roles de tu Discord conservaría y cómo los llamaría, junto a los de la plantilla. Renombrarlos mantiene a quien los tenía, borrarlos se los quita a todos.
- Se «!discord» non risponde in chat, la scheda ti dice quale delle tre cose manca invece di lasciartelo indovinare. [vai: ruoli]
  en: If “!discord” doesn’t answer in chat, the tab tells you which of the three things is missing instead of leaving you to guess.
  es: Si «!discord» no responde en el chat, la pestaña te dice cuál de las tres cosas falta en lugar de dejártelo adivinar.
- [importante] La porta del tuo server Discord si scrive da qui: quanto si aspetta prima di poter scrivere, cosa legge chi arriva, e le domande che gli aprono i canali. [vai: dcentra]
  en: Your Discord server’s door is written from here: how long people wait before they can write, what newcomers read, and the questions that open channels for them.
  es: La puerta de tu servidor de Discord se escribe desde aquí: cuánto se espera antes de poder escribir, qué lee quien llega y las preguntas que le abren los canales.
  > La porta d'ingresso del server Discord
  > Chi arriva nel tuo server legge prima quello che conta per te, aspetta il tempo che hai scelto prima di scrivere, e le sue risposte gli aprono i canali giusti.
  en> Your Discord server’s entrance door
  en> Newcomers to your server first read what matters to you, wait the time you chose before writing, and their answers open the right channels for them.
  es> La puerta de entrada del servidor de Discord
  es> Quien llega a tu servidor lee primero lo que te importa, espera el tiempo que elegiste antes de escribir, y sus respuestas le abren los canales correctos.
- Ogni risposta apre dei canali e dà un ruolo, scegliendoli per nome: valgono anche quelli che la traccia deve ancora creare. [vai: dcentra]
  en: Each answer opens channels and gives a role, picked by name: even those the track still has to create count.
  es: Cada respuesta abre canales y da un rol, eligiéndolos por nombre: valen también los que la plantilla todavía tiene que crear.
- Se Discord la porta non la prenderebbe, te lo dico prima di scriverla: quanti canali mancano, o che al server serve il tipo Community. [vai: dcentra]
  en: If Discord wouldn’t accept the door, I tell you before writing it: how many channels are missing, or that the server needs to be a Community server.
  es: Si Discord no aceptaría la puerta, te lo digo antes de escribirla: cuántos canales faltan, o que el servidor tiene que ser de tipo Comunidad.
- Chi aveva già risposto alle domande non ricomincia da capo: si rifanno solo quelle che hai cambiato. [vai: dcentra]
  en: People who had already answered the questions don’t start over: only the ones you changed are asked again.
  es: Quien ya había respondido a las preguntas no empieza de cero: solo se repiten las que cambiaste.
- La modalità distruttiva adesso si vede anche dalla scheda della porta: fascia rossa, tasto rosso e il tempo che scorre, da tutte e due. [vai: dcentra]
  en: Destructive mode now shows on the door’s tab too: red band, red button and the time running, on both.
  es: El modo destructivo ahora se ve también desde la pestaña de la puerta: franja roja, botón rojo y el tiempo corriendo, en las dos.
- Passare fra «Il server» e «Chi entra» non chiede più di salvare: sono due metà della stessa traccia, e uscendo davvero te lo ricorda lo stesso. [vai: dcentra]
  en: Switching between “The server” and “Who joins” no longer asks you to save: they’re two halves of the same track, and when you really leave it still reminds you.
  es: Pasar de «El servidor» a «Quién entra» ya no pide guardar: son dos mitades de la misma plantilla, y cuando sales de verdad te lo recuerda igual.
- Le impostazioni del server adesso arrivano davvero al server: il pannello le scriveva nella traccia e per strada si perdevano. [vai: dcserver]
  en: Server settings now really reach the server: the panel wrote them into the track and they got lost on the way.
  es: La configuración del servidor ahora llega de verdad al servidor: el panel la escribía en la plantilla y se perdía por el camino.
- Niente più spiegazioni per cose che hai già fatto: i permessi te li chiedo solo se mancano davvero. [vai: ruoli]
  en: No more explanations for things you’ve already done: I only ask for permissions if they’re really missing.
  es: Se acabaron las explicaciones para cosas que ya hiciste: los permisos te los pido solo si de verdad faltan.
- Entrare nel tuo Discord adesso è un indirizzo solo: si apre, si dice a Discord chi si è, e si è dentro. Poi il codice in chat e i ruoli arrivano da soli. [vai: ruoli]
  en: Joining your Discord is now a single address: it opens, people tell Discord who they are, and they’re in. Then the chat code and the roles arrive by themselves.
  es: Entrar en tu Discord ahora es una sola dirección: se abre, se le dice a Discord quién eres y ya estás dentro. Luego el código en el chat y los roles llegan solos.
- Quello che il bot risponde quando gli chiedono del Discord lo scrivi tu: cinque frasi, col nome di chi scrive e il link dentro. [vai: ruoli]
  en: You write what the bot answers when people ask about the Discord: five lines, with the name of whoever’s asking and the link inside.
  es: Lo que el bot responde cuando le preguntan por el Discord lo escribes tú: cinco frases, con el nombre de quien escribe y el enlace dentro.
- Vuoi che gestisca tutto il server? C’è un tasto che lo riporta su Discord come amministratore, e prima ti dice per bene cosa comporta. [vai: ruoli]
  en: Want it to manage the whole server? There’s a button that brings it back to Discord as an administrator, and it first explains properly what that means.
  es: ¿Quieres que gestione todo el servidor? Hay un botón que lo vuelve a llevar a Discord como administrador, y antes te explica bien lo que implica.
- Accanto al tasto «Attiva» adesso scegli il canale, Twitch o Kick, e un clic basta ancora. Entri da lì e al pagamento ritrovi i pacchetti che avevi già spuntato. [vai: sottoscrizione]
  en: Next to the “Activate” button you now pick the channel, Twitch or Kick, and one click is still enough. You sign in from there, and at checkout you find the packages you had already checked.
  es: Junto al botón «Activar» ahora eliges el canal, Twitch o Kick, y sigue bastando un clic. Entras desde ahí y en el pago encuentras los paquetes que ya habías marcado.
- Apri il sito e si vede prima, soprattutto dalla seconda volta: quello che non è cambiato il browser adesso se lo tiene, invece di richiederlo tutto da capo ogni volta.
  en: The site shows up faster when you open it, especially from the second time: the browser now keeps what hasn’t changed instead of fetching it all again every time.
  es: El sitio se ve antes al abrirlo, sobre todo desde la segunda vez: lo que no cambió ahora el navegador lo guarda, en lugar de volver a pedirlo todo cada vez.
- [importante] I ruoli del tuo server Discord li dà il bot, in base a quello che succede su Twitch: chi ti segue, chi è abbonato, chi c'è sempre. Scrivi la regola, il resto lo fa lui. [vai: ruoli]
  en: The bot hands out your Discord server’s roles based on what happens on Twitch: who follows you, who’s subscribed, who’s always there. You write the rule, it does the rest.
  es: Los roles de tu servidor de Discord los da el bot según lo que pasa en Twitch: quién te sigue, quién está suscrito, quién está siempre. Escribes la regla y él hace el resto.
  > I ruoli di Discord li dà il bot
  > Chi ti segue, chi è abbonato e chi c'è sempre riceve il ruolo giusto da solo, e tu non devi più assegnarli a mano.
  en> The bot hands out Discord roles
  en> Followers, subscribers and regulars get the right role on their own, and you no longer have to assign them by hand.
  es> Los roles de Discord los da el bot
  es> Quien te sigue, quien está suscrito y quien está siempre recibe el rol correcto solo, y ya no tienes que asignarlos a mano.
- Chi ti guarda si collega da solo: scrive !discord in chat e segue due passi. Tocca solo chi si è collegato, e solo i ruoli che hai nominato tu. [vai: ruoli]
  en: Viewers link themselves: they type !discord in chat and follow two steps. It only affects people who linked, and only the roles you named.
  es: Quien te mira se vincula solo: escribe !discord en el chat y sigue dos pasos. Solo afecta a quien se vinculó, y solo a los roles que nombraste tú.
- Il rapporto di fine diretta adesso conta anche i Bit della serata e ti dice chi ne ha messi di più. Chi ha cheerato in anonimo conta nel totale e resta senza nome. [vai: dirette]
  en: The end-of-stream report now also counts the night’s Bits and tells you who gave the most. Anonymous cheers count in the total and stay nameless.
  es: El informe de fin de directo ahora cuenta también los Bits de la noche y te dice quién puso más. Quien hizo cheer en anónimo cuenta en el total y se queda sin nombre.
- Il premio VIP automatico adesso può pescare dai Bit invece che dalle monete: lo scegli tu, e vale la classifica vera di Twitch. [vai: giochi]
  en: The automatic VIP prize can now draw from Bits instead of coins: you choose, and it uses Twitch’s real leaderboard.
  es: El premio VIP automático ahora puede sacar de los Bits en lugar de las monedas: lo eliges tú, y vale la clasificación real de Twitch.
- Chi guida i Bit diventa il re: tiene una corona accanto al nome nella chat a schermo, e quando torna a scrivere il bot lo saluta con la frase che hai scritto. [vai: giochi]
  en: Whoever leads in Bits becomes the king: they keep a crown next to their name in the on-screen chat, and when they write again the bot greets them with the line you wrote.
  es: Quien lidera en Bits se vuelve el rey: lleva una corona junto al nombre en el chat en pantalla, y cuando vuelve a escribir el bot lo saluda con la frase que escribiste.
- La classifica dei Bit puoi metterla in scena: la scegli dallo Studio come ogni altro elemento, dici di quando e quante righe, e si aggiorna da sola quando arriva un cheer. [vai: alert]
  en: You can put the Bits leaderboard on screen: pick it in the Studio like any other element, say for what period and how many rows, and it updates itself when a cheer comes in.
  es: La clasificación de Bits la puedes poner en escena: la eliges desde el Studio como cualquier otro elemento, dices de cuándo y cuántas filas, y se actualiza sola cuando llega un cheer.
- [importante] Collegare Discord adesso è un tasto: ti manda a scegliere il server dall'elenco e torni a posto. Niente bot da creare, niente id da copiare. [vai: ruoli]
  en: Connecting Discord is now one button: it sends you to pick the server from the list and you’re back, all set. No bot to create, no IDs to copy.
  es: Conectar Discord ahora es un botón: te manda a elegir el servidor de la lista y vuelves listo. Nada de bots que crear ni de ids que copiar.
  > Discord si collega con un tasto
  > Scegli il server da un elenco e hai finito: niente bot da creare nel portale degli sviluppatori e niente codici da copiare.
  en> Discord connects with one button
  en> Pick the server from a list and you’re done: no bot to create in the developer portal and no codes to copy.
  es> Discord se conecta con un botón
  es> Eliges el servidor de una lista y listo: nada de bots que crear en el portal de desarrolladores ni códigos que copiar.
- Un VIP a premio adesso dura DIRETTE, non giorni: se salti una settimana ti aspetta. E le gare sono due, monete e Bit, che vanno avanti insieme. [vai: giochi]
  en: A prize VIP now lasts STREAMS, not days: if you skip a week, it waits for you. There are two races, coins and Bits, running side by side.
  es: Un VIP de premio ahora dura DIRECTOS, no días: si te saltas una semana, te espera. Las carreras son dos, monedas y Bits, que avanzan juntas.
- Ogni posizione ha il nome che le dai tu (re, principe, cavaliere) e la sua durata: al primo posto puoi dare cinque dirette e al terzo una. [vai: giochi]
  en: Each position has the name you give it (king, prince, knight) and its own duration: you can give first place five streams and third place one.
  es: Cada posición tiene el nombre que le das (rey, príncipe, caballero) y su duración: al primer puesto le puedes dar cinco directos y al tercero uno.
- [importante] Categorie e canali del tuo Discord li scegli da qui: parti da una traccia pronta o fagli leggere il server che hai già, e lui lo mette su. [vai: dcserver]
  en: You pick your Discord’s categories and channels from here: start from a ready-made track or let it read the server you already have, and it sets it up.
  es: Las categorías y los canales de tu Discord los eliges desde aquí: partes de una plantilla lista o le haces leer el servidor que ya tienes, y él lo monta.
  > Il server Discord si costruisce da qui
  > Parti da una traccia pronta o da quello che hai già, e categorie e canali si creano da soli nell'ordine giusto.
  en> Build your Discord server from here
  en> Start from a ready-made track or from what you already have, and categories and channels are created by themselves in the right order.
  es> El servidor de Discord se construye desde aquí
  es> Partes de una plantilla lista o de lo que ya tienes, y las categorías y los canales se crean solos en el orden correcto.
- Prima di toccare niente ti fa vedere l'elenco esatto di quello che farebbe. Va solo in avanti: quello che non è nella traccia resta dov'è, e te lo dice. [vai: dcserver]
  en: Before touching anything, it shows you the exact list of what it would do. It only moves forward: whatever isn’t in the track stays where it is, and it tells you so.
  es: Antes de tocar nada te muestra la lista exacta de lo que haría. Solo va hacia adelante: lo que no está en la plantilla se queda donde está, y te lo dice.
- Dentro ogni canale scrivi chi può fare cosa, con parole normali, come «tutti», «non può», «scrivere». I permessi che non nomini nessuno li tocca. [vai: dcserver]
  en: Inside each channel you write who can do what, in plain words like “everyone”, “cannot”, “write”. Permissions you don’t mention are left untouched.
  es: Dentro de cada canal escribes quién puede hacer qué, con palabras normales como «todos», «no puede», «escribir». Los permisos que no nombras no se tocan.
- Alcuni tasti comparivano quando non servivano a niente: «Scollega tutto» senza niente da scollegare, «Ferma la diretta» senza diretta. Adesso restano via finché non servono.
  en: Some buttons showed up when they served no purpose: “Disconnect everything” with nothing to disconnect, “Stop the stream” with no stream. Now they stay away until they’re needed.
  es: Algunos botones aparecían cuando no servían para nada: «Desconectar todo» sin nada que desconectar, «Parar el directo» sin directo. Ahora no aparecen hasta que hacen falta.
- Dalla privacy della pagina donazioni il tasto «Torna alla pagina» riportava alla pagina link. Adesso torna dov'eri, e quell'informativa parla della pagina giusta.
  en: From the donations page’s privacy notice, the “Back to the page” button led to the link page. Now it goes back where you were, and that notice talks about the right page.
  es: Desde la privacidad de la página de donaciones, el botón «Volver a la página» llevaba a la página de enlaces. Ahora vuelve adonde estabas, y ese aviso habla de la página correcta.
- In fondo alla pagina delle donazioni c'è il collegamento ai tuoi link: chi arriva da un link diretto trova anche il resto. [vai: donazioni]
  en: At the bottom of the donations page there’s a link to your links: people arriving from a direct link find the rest too.
  es: Al final de la página de donaciones está el enlace a tus enlaces: quien llega desde un enlace directo encuentra también el resto.
- Nel costruttore Discord una categoria non risulta più «mai usata»: quel conto non esiste, e adesso ti dice quanti canali ha dentro e da quanto tacciono. [vai: dcserver]
  en: In the Discord builder a category no longer shows as “never used”: that count doesn’t exist, and now it tells you how many channels it holds and how long they’ve been quiet.
  es: En el constructor de Discord una categoría ya no aparece como «nunca usada»: esa cuenta no existe, y ahora te dice cuántos canales tiene dentro y desde cuándo están callados.
- C'è una pagina per dare una mano al progetto, su socialbot.live/sostieni: quanto vuoi tu, una volta sola, senza iscriverti a niente.
  en: There’s a page to help out the project, at socialbot.live/sostieni: as much as you like, just once, without signing up for anything.
  es: Hay una página para echarle una mano al proyecto, en socialbot.live/sostieni: lo que quieras, una sola vez, sin suscribirte a nada.
- Vuoi che il server diventi esattamente la traccia? C'è una modalità apposta: la accendi tu, dura dieci minuti e si spegne da sola, e intanto la pagina cambia colore. [vai: dcserver]
  en: Want the server to become exactly the track? There’s a mode just for that: you turn it on, it lasts ten minutes and switches itself off, and meanwhile the page changes color.
  es: ¿Quieres que el servidor sea exactamente la plantilla? Hay un modo para eso: lo activas tú, dura diez minutos y se apaga solo, y mientras tanto la página cambia de color.
- Quando stai per cancellare un canale in cui si parlava ancora, o più di dieci cose insieme, ti chiedo di scrivere il nome del server: su Discord non tornano. [vai: dcserver]
  en: When you’re about to delete a channel where people were still talking, or more than ten things at once, I ask you to type the server’s name: on Discord they don’t come back.
  es: Cuando vas a borrar un canal donde todavía se hablaba, o más de diez cosas a la vez, te pido que escribas el nombre del servidor: en Discord no vuelven.
- Di ogni passaggio del costruttore resta scritto chi è stato e cosa ha fatto, coi nomi di quello che è sparito. È l'unico posto dove quei nomi restano. [vai: dcserver]
  en: Every pass of the builder leaves a record of who did it and what they did, with the names of whatever disappeared. It’s the only place those names survive.
  es: De cada pasada del constructor queda escrito quién fue y qué hizo, con los nombres de lo que desapareció. Es el único lugar donde esos nombres se conservan.
- Quando incolli il link della pagina per dare una mano al progetto, l'anteprima adesso parla di quella pagina invece che del bot in generale.
  en: When you paste the link to the page for helping the project, the preview now talks about that page instead of the bot in general.
  es: Cuando pegas el enlace de la página para ayudar al proyecto, la vista previa ahora habla de esa página y no del bot en general.
- La pagina per dare una mano al progetto si apriva solo a chi era già entrato: da fuori dava «non c'è niente qui». Adesso si apre a tutti.
  en: The page for helping the project only opened for people already signed in: from outside it said “nothing here”. Now it opens for everyone.
  es: La página para ayudar al proyecto solo se abría a quien ya había entrado: desde fuera decía «aquí no hay nada». Ahora se abre para todos.
- Il puntatore disegnato c'era solo sulla vetrina. Adesso è su ogni pagina del sito, 404 compreso.
  en: The hand-drawn pointer was only on the showcase. Now it’s on every page of the site, 404 included.
  es: El puntero dibujado solo estaba en el escaparate. Ahora está en todas las páginas del sitio, 404 incluida.
- Su Discord l'avviso di diretta lo scrive il bot nel canale che scegli: non devi più creare un webhook a mano. Chi ce l'ha già lo tiene. [vai: notifiche]
  en: On Discord the bot writes the go-live alert in the channel you choose: you no longer have to create a webhook by hand. If you already have one, you keep it.
  es: En Discord el aviso de directo lo escribe el bot en el canal que eliges: ya no tienes que crear un webhook a mano. Quien ya lo tiene lo conserva.
- Un canale in sola lettura non zittisce più il bot: «sono-in-onda» resta di sola lettura per le persone, e lui ci scrive. [vai: dcserver]
  en: A read-only channel no longer silences the bot: “sono-in-onda” stays read-only for people, and the bot writes in it.
  es: Un canal de solo lectura ya no calla al bot: «sono-in-onda» sigue siendo de solo lectura para las personas, y él escribe ahí.
- Il bot adesso può dare ai ruoli anche i poteri di moderazione, così «Moderatori» nasce già con i suoi: se l'avevi invitato prima, rifallo. [vai: ruoli]
  en: The bot can now give roles moderation powers too, so “Moderators” is born with its own: if you invited it earlier, do it again.
  es: Ahora el bot puede dar a los roles también los poderes de moderación, así «Moderadores» nace ya con los suyos: si lo invitaste antes, vuelve a hacerlo.
- Dal costruttore decidi anche i ruoli: nome, colore, se stanno a parte, e cosa possono fare. Le tracce ne portano già quattro. [vai: dcserver]
  en: From the builder you also decide the roles: name, color, whether they’re shown separately, and what they can do. The tracks already come with four.
  es: Desde el constructor decides también los roles: nombre, color, si van aparte y qué pueden hacer. Las plantillas ya traen cuatro.
- In piazza pulita spariscono anche i ruoli che non sono nella traccia, e si cancellano per ultimi: se qualcosa va storto non resti senza privilegi. [vai: dcserver]
  en: When you clear the board, roles that aren’t in the track disappear too, and they’re deleted last: if something goes wrong, you’re not left without privileges.
  es: Al hacer limpieza desaparecen también los roles que no están en la plantilla, y se borran al final: si algo sale mal, no te quedas sin privilegios.
- Quello che il bot non può toccare adesso te lo dice prima: i ruoli sopra di lui, e i privilegi che non ha da passare. [vai: dcserver]
  en: Whatever the bot can’t touch, it now tells you beforehand: roles above it, and privileges it doesn’t have to pass on.
  es: Lo que el bot no puede tocar ahora te lo dice antes: los roles por encima de él y los privilegios que no tiene para dar.
- Quando una cosa non riesce, il messaggio parla di quella cosa: se non è riuscito a cancellare un canale non ti manda più a guardare i ruoli.
  en: When something fails, the message talks about that thing: if it couldn’t delete a channel, it no longer sends you off to check the roles.
  es: Cuando algo falla, el mensaje habla de esa cosa: si no pudo borrar un canal, ya no te manda a mirar los roles.
- I canali che il bot non vede o non può gestire adesso restano fuori dall'elenco, e te li dice prima: non ti promette più cose che poi non riescono. [vai: dcserver]
  en: Channels the bot can’t see or manage now stay off the list, and it tells you about them beforehand: it no longer promises things that then fail.
  es: Los canales que el bot no ve o no puede gestionar ahora quedan fuera de la lista, y te los dice antes: ya no promete cosas que luego no salen.
- In fondo alla home c'è un invito a dare una mano al progetto, al posto di un link perso fra privacy e termini.
  en: At the bottom of the home page there’s an invitation to help out the project, instead of a link lost between privacy and terms.
  es: Al final de la portada hay una invitación a echarle una mano al proyecto, en lugar de un enlace perdido entre privacidad y términos.

## 2026-09-18

- Un contatore nuovo lo fai dal banco di regia, senza cambiare scheda: premi «Aggiungi», gli dai un comando e compare sulla tela già acceso. [vai: alert]
  en: You make a new counter right from the studio, without switching tabs: press “Add”, give it a command, and it appears on the canvas already on.
  es: Un contador nuevo lo creas desde la mesa del Studio, sin cambiar de pestaña: pulsas «Añadir», le das un comando y aparece en el lienzo ya encendido.
- Vuoi provarlo senza toccare l'overlay che hai già in OBS? Il banco te ne fa una copia, stesso layout e link suo, col contatore acceso solo lì. [vai: alert]
  en: Want to try it without touching the overlay you already have in OBS? The studio makes you a copy, same layout with its own link, with the counter on only there.
  es: ¿Quieres probarlo sin tocar el overlay que ya tienes en OBS? La mesa te hace una copia, mismo diseño y enlace propio, con el contador encendido solo ahí.
- L'annulla dello Studio non riporta più indietro anche l'elemento spostato un attimo prima: ogni cosa ha il suo passo. [vai: alert]
  en: Undo in the Studio no longer also reverts the element you moved a moment earlier: each thing has its own step.
  es: Deshacer en el Studio ya no revierte también el elemento que moviste un momento antes: cada cosa tiene su paso.
- Su un widget piccolo la maniglia per ingrandire finiva sotto quella del perimetro: ci cliccavi e invece di ingrandirlo gli davi una cornice. Adesso lì non c'è, e la dimensione la cambi dal pannello. [vai: alert]
  en: On a small widget the resize handle ended up under the outline handle: you clicked it and gave it a frame instead of resizing it. Now it’s not there, and you change the size from the panel.
  es: En un widget pequeño el asa para agrandar quedaba debajo de la del perímetro: hacías clic y en vez de agrandarlo le ponías un marco. Ahora ahí no está, y el tamaño lo cambias desde el panel.
- Il lucchetto tiene davvero: prima le maniglie restavano lì, e con quelle un elemento bloccato si poteva ancora ingrandire o girare. [vai: alert]
  en: The lock really holds: before, the handles stayed there, and with them a locked element could still be resized or rotated.
  es: El candado aguanta de verdad: antes las asas seguían ahí, y con ellas un elemento bloqueado todavía se podía agrandar o girar.
- Se il bot riparte mentre sei in onda la serata non si perde più: prima i numeri dicevano zero minuti, e quella diretta finiva senza lasciare il suo rapporto. [vai: statistiche]
  en: If the bot restarts while you’re live, the night is no longer lost: before, the numbers said zero minutes, and that stream ended without leaving its report.
  es: Si el bot se reinicia mientras estás al aire, la noche ya no se pierde: antes los números decían cero minutos, y ese directo terminaba sin dejar su informe.
- Quando parla di sua iniziativa non si intromette più fra due che stanno parlando: prende l'ultima cosa detta a tutti, e se non ce n'è una sta zitto. [vai: personalita]
  en: When it speaks on its own, it no longer butts in between two people talking: it picks up the last thing said to everyone, and if there isn’t one it stays quiet.
  es: Cuando habla por iniciativa propia ya no se mete entre dos que están hablando: toma lo último que se dijo a todos, y si no hay nada se calla.
- Nel rapporto di fine diretta le clip hanno il loro titolo vero, con quanto durano: prima c'era scritto solo perché il bot le aveva fatte, tipo «modulo». [vai: dirette]
  en: In the end-of-stream report, clips have their real title and length: before, it only said why the bot had made them, like “modulo”.
  es: En el informe de fin de directo los clips tienen su título real y cuánto duran: antes solo decía por qué los había hecho el bot, como «modulo».
- Parla di meno ma meglio: si aggiunge a un discorso vero fra due persone, non a una riga qualsiasi, e quando parte ha il taglio di uno della chat invece che di chi presenta la serata. [vai: personalita]
  en: It talks less but better: it joins a real conversation between two people, not just any line, and when it does, it sounds like someone in chat rather than the host of the night.
  es: Habla menos pero mejor: se suma a una conversación real entre dos personas, no a cualquier línea, y cuando lo hace suena como uno del chat y no como quien presenta la noche.
- Tutto quello che fa salire un contatore da solo sta in un posto suo: nei Comandi trovi CONTATORify, accanto ai contatori che muove. [vai: moduli]
  en: Everything that makes a counter go up by itself has its own place: in Commands you’ll find CONTATORify, next to the counters it moves.
  es: Todo lo que hace subir solo un contador tiene su propio lugar: en Comandos encuentras CONTATORify, junto a los contadores que mueve.
- Le schermate di morte adesso stanno in comune: cerchi il gioco, la prendi e non insegni niente. Se una non ti prende bene la sistemi, e la sistemi per tutti. [vai: moduli]
  en: Death screens are now shared: you search for the game, grab its screen and teach nothing. If one doesn’t catch well, you fix it, and you fix it for everyone.
  es: Las pantallas de muerte ahora son compartidas: buscas el juego, la tomas y no enseñas nada. Si una no te detecta bien la arreglas, y la arreglas para todos.
- Counter-Strike e Dota dicono loro quante volte sei morto: metti un file nella cartella del gioco e il contatore sale da se', senza riconoscere niente. [vai: moduli]
  en: Counter-Strike and Dota report themselves how many times you died: put a file in the game folder and the counter goes up on its own, with nothing to recognize.
  es: Counter-Strike y Dota dicen ellos cuántas veces moriste: pones un archivo en la carpeta del juego y el contador sube solo, sin reconocer nada.
- Muori e il numero sale da solo: fai vedere al bot la schermata di morte del gioco una volta, e poi ci pensa lui mentre giochi. L'immagine dello schermo non esce dal tuo computer. [vai: moduli]
  en: Die and the number goes up by itself: show the bot the game’s death screen once, and it takes care of it while you play. Your screen image never leaves your computer.
  es: Mueres y el número sube solo: le muestras al bot la pantalla de muerte del juego una vez, y luego se encarga él mientras juegas. La imagen de tu pantalla no sale de tu computadora.
- Mentre sei in onda le Statistiche si aggiornano da sole: la diretta di adesso conta già fra le dirette, coi suoi minuti e il suo picco, invece di comparire solo a fine serata. [vai: statistiche]
  en: While you’re live, Stats update by themselves: the current stream already counts among your streams, with its minutes and its peak, instead of showing up only at the end of the night.
  es: Mientras estás al aire, las Estadísticas se actualizan solas: el directo actual ya cuenta entre los directos, con sus minutos y su pico, en lugar de aparecer solo al final de la noche.
- Chi manda bit non viene più preso per spam: cinque «5 bit» di fila sono cinque messaggi uguali per forza, e adesso il filtro lo sa. [vai: regole]
  en: People sending bits are no longer taken for spam: five “5 bit” in a row are bound to be five identical messages, and now the filter knows it.
  es: Quien manda bits ya no se toma por spam: cinco «5 bit» seguidos son por fuerza cinco mensajes iguales, y ahora el filtro lo sabe.
- Le cose che il bot dice da solo non si accumulano più mentre la chat è ferma o la diretta è spenta: prima tornavano tutte insieme appena si riaccendeva. [vai: personalita]
  en: Things the bot says on its own no longer pile up while chat is quiet or the stream is off: before, they all came back at once as soon as it came back on.
  es: Lo que el bot dice por su cuenta ya no se acumula mientras el chat está quieto o el directo apagado: antes volvía todo junto en cuanto se reactivaba.
- Il bot non spara più una riga appena si riavvia: se non si ricorda quando ha parlato l'ultima volta, conta da adesso. Se il processo ripartiva spesso, sembrava impazzito. [vai: personalita]
  en: The bot no longer fires off a line as soon as it restarts: if it doesn’t remember when it last spoke, it counts from now. If the process restarted often, it seemed to go crazy.
  es: El bot ya no suelta una línea en cuanto se reinicia: si no recuerda cuándo habló por última vez, cuenta desde ahora. Si el proceso se reiniciaba a menudo, parecía enloquecido.
- Il bot fa il portiere del gruppo Telegram: chi entra non può scrivere finché non preme un tasto, e chi non risponde in tempo esce (e può rientrare). Lo accendi tu, ed è spento finché non lo fai. [vai: telegram]
  en: The bot works as the Telegram group’s doorkeeper: newcomers can’t write until they press a button, and anyone who doesn’t answer in time is removed (and can rejoin). You turn it on; it’s off until you do.
  es: El bot hace de portero del grupo de Telegram: quien entra no puede escribir hasta que pulsa un botón, y quien no responde a tiempo sale (y puede volver). Lo activas tú, y está apagado hasta que lo hagas.
- Per le sere diverse dalle altre ci sono le occasioni: un'aggiunta sopra l'overlay che hai già. La accendi e compare, la spegni e torna tutto com'era, e in OBS non tocchi niente. [vai: alert]
  en: For nights that aren’t like the others there are occasions: an add-on on top of the overlay you already have. Turn it on and it appears, turn it off and everything goes back to how it was, with nothing to touch in OBS.
  es: Para las noches distintas de las demás están las ocasiones: un añadido encima del overlay que ya tienes. Lo activas y aparece, lo apagas y todo vuelve a como estaba, y en OBS no tocas nada.
- Le occasioni partono da un modello che guardi prima di sceglierlo: subathon, torno subito, serata speciale, o una vuota da farsi da sé. [vai: alert]
  en: Occasions start from a template you can look at before choosing it: subathon, be right back, special night, or a blank one to make yourself.
  es: Las ocasiones parten de una plantilla que miras antes de elegirla: subathon, vuelvo enseguida, noche especial, o una vacía para armarla tú.
- Nella colonna dei livelli la posizione scritta adesso è quella vera anche appena apri lo Studio. [vai: alert]
  en: In the layers column, the position shown is now the real one even right after you open the Studio.
  es: En la columna de capas la posición escrita ahora es la real incluso nada más abrir el Studio.
- I livelli mostrano quello che c'è in questo overlay, non più la lista intera con dentro anche lo spento. Il resto sta sotto «Aggiungi», dove trovi anche cartelli e immagini. [vai: alert]
  en: Layers show what’s in this overlay, no longer the whole list including what’s turned off. The rest is under “Add”, where you’ll also find signs and images.
  es: Las capas muestran lo que hay en este overlay, ya no la lista entera con lo apagado incluido. El resto está en «Añadir», donde también encuentras carteles e imágenes.
- Lo Studio si muove più svelto: trascinare un elemento costa quasi la metà di prima. [vai: alert]
  en: The Studio moves faster: dragging an element costs almost half what it did.
  es: El Studio va más ágil: arrastrar un elemento cuesta casi la mitad que antes.

## 2026-09-17

- Le presenze si contano diretta dopo diretta: chi resta in chat almeno dieci minuti è presente, e le dirette di fila fanno una serie con un bonus in monete che cresce. Con !serie ognuno vede la sua. [vai: giochi]
  en: Attendance is counted stream after stream: anyone who stays in chat for at least ten minutes is present, and consecutive streams build a streak with a growing coin bonus. With !serie everyone sees their own.
  es: Las asistencias se cuentan directo tras directo: quien se queda en el chat al menos diez minutos está presente, y los directos seguidos forman una racha con un bono en monedas que crece. Con !serie cada uno ve la suya.
- Il bot saluta chi scrive per la prima volta e chi torna dopo settimane, con le parole che scegli tu nella scheda Giochi. Se hai già un Modulo sul primo messaggio, vince il tuo. [vai: giochi]
  en: The bot greets people writing for the first time and those coming back after weeks, with the words you choose in the Games tab. If you already have a Module on first messages, yours wins.
  es: El bot saluda a quien escribe por primera vez y a quien vuelve tras semanas, con las palabras que eliges en la pestaña Juegos. Si ya tienes un Módulo para el primer mensaje, gana el tuyo.
- Nella scheda Memoria trovi chi c'è sempre: le serie di presenze più lunghe del canale. [vai: memoria]
  en: In the Memory tab you’ll find who’s always there: the channel’s longest attendance streaks.
  es: En la pestaña Memoria encuentras a quien siempre está: las rachas de asistencia más largas del canal.
- Ogni diretta finita lascia il suo rapporto nella scheda «Dirette», con durata, picco di spettatori, chat, follower, sub, raid, presenti, clip e donazioni. Un puntino ti dice quando ce n'è uno nuovo. [vai: dirette]
  en: Every finished stream leaves its report in the “Streams” tab, with length, viewer peak, chat, followers, subs, raids, attendance, clips and donations. A dot tells you when there’s a new one.
  es: Cada directo terminado deja su informe en la pestaña «Directos», con duración, pico de espectadores, chat, seguidores, subs, raids, presentes, clips y donaciones. Un puntito te avisa cuando hay uno nuevo.
- Il rapporto può arrivarti appena chiudi, su Telegram in privato o via mail: l'indirizzo lo scrivi tu e vale dopo la conferma. [vai: dirette]
  en: The report can reach you as soon as you sign off, privately on Telegram or by email: you type the address yourself, and it works after you confirm it.
  es: El informe te puede llegar en cuanto cierras, por Telegram en privado o por correo: la dirección la escribes tú y vale después de confirmarla.
- I Moduli comandano la regia: un comando, la voce o un raid cambiano scena, mutano una fonte o la transizione nel programma con cui mandi in onda. Tre modelli pronti: torno subito, sono tornato, raid. [vai: moduli]
  en: Modules control your streaming program: a command, your voice or a raid can switch scene, mute a source or change the transition. Three ready-made templates: be right back, I’m back, raid.
  es: Los Módulos manejan el programa de emisión: un comando, la voz o un raid cambian de escena, silencian una fuente o cambian la transición. Tres plantillas listas: vuelvo enseguida, ya volví, raid.
- Il marchio adesso esiste anche in vettoriale, pronto per il giorno che i programmi di posta mostreranno il nostro logo accanto al mittente. [vai: dirette]
  en: The brand now exists as a vector file too, ready for the day email programs show our logo next to the sender.
  es: La marca ahora existe también en vectorial, lista para el día en que los programas de correo muestren nuestro logo junto al remitente.
- La pagina d’ingresso adesso pesa un settimo: chi arriva per leggere non si scarica più tutto il pannello, e il listino è già lì senza aspettare.
  en: The landing page now weighs a seventh as much: people who come to read no longer download the whole panel, and the price list is already there without waiting.
  es: La página de entrada ahora pesa una séptima parte: quien llega a leer ya no se descarga todo el panel, y la lista de precios ya está ahí sin esperar.
- L’hype train adesso sta nella scena: livello, barra, quanto manca e chi spinge di più. Il bot lo dice in chat quando parte, quando sale e quando finisce. [vai: alert]
  en: The hype train now lives in the scene: level, bar, how much is left and who’s pushing hardest. The bot announces in chat when it starts, when it levels up and when it ends.
  es: El hype train ahora está en la escena: nivel, barra, cuánto falta y quién empuja más. El bot lo dice en el chat cuando empieza, cuando sube y cuando termina.
- Puoi mettere in scena scritte e immagini tue: il titolo della serata, le regole, il logo, un «torno subito». Le trascini dove vuoi, fino a otto. [vai: alert]
  en: You can put your own text and images in the scene: the night’s title, the rules, your logo, a “be right back”. Drag them wherever you like, up to eight.
  es: Puedes poner en escena textos e imágenes tuyos: el título de la noche, las reglas, el logo, un «vuelvo enseguida». Los arrastras adonde quieras, hasta ocho.
- Un elemento con lo sfondo a zero diventava una lastra colorata invece di sparire. Adesso «senza sfondo» vuol dire davvero senza niente dietro. [vai: alert]
  en: An element with its background at zero turned into a colored slab instead of disappearing. Now “No background” really means nothing behind it.
  es: Un elemento con el fondo en cero se volvía una placa de color en lugar de desaparecer. Ahora «Sin fondo» quiere decir de verdad nada detrás.
- Il rapporto di fine diretta dice anche a che livello è arrivato l’hype train e chi l’ha spinto. [vai: dirette]
  en: The end-of-stream report also says what level the hype train reached and who pushed it.
  es: El informe de fin de directo dice también a qué nivel llegó el hype train y quién lo empujó.
- Gli eventi più lunghi venivano registrati a metà e il rapporto non riusciva più a rileggerli. Adesso ci stanno interi. [vai: dirette]
  en: Longer events were saved only halfway, and the report could no longer read them back. Now they fit whole.
  es: Los eventos más largos se guardaban a medias y el informe ya no lograba volver a leerlos. Ahora caben enteros.
- La pagina d’ingresso è scesa ancora: adesso si porta dietro solo le animazioni che usa davvero, non quelle di tutto il pannello.
  en: The landing page got lighter still: it now only carries the animations it actually uses, not those of the whole panel.
  es: La página de entrada bajó todavía más: ahora solo lleva las animaciones que usa de verdad, no las de todo el panel.
- Un’automazione può chiedere quanti Bit sono arrivati: sotto la soglia non parte, e con una fascia per scaglione scrivi una scala. Vale anche per gli spettatori di un raid e i mesi di un sub. [vai: moduli]
  en: An automation can ask how many Bits came in: below the threshold it doesn’t run, and with one band per tier you write a ladder. The same works for raid viewers and sub months.
  es: Una automatización puede preguntar cuántos Bits llegaron: por debajo del umbral no arranca, y con una franja por nivel escribes una escala. Vale también para los espectadores de un raid y los meses de un sub.
- Quando il treno è nell’ultimo quarto della salita il bot dice quanti punti mancano al livello dopo. Una volta per livello, e la frase la scrivi tu. [vai: alert]
  en: When the train is in the last quarter of its climb, the bot says how many points are left to the next level. Once per level, and you write the line.
  es: Cuando el tren está en el último cuarto de la subida, el bot dice cuántos puntos faltan para el siguiente nivel. Una vez por nivel, y la frase la escribes tú.
- «!bit» dice chi ha messo più Bit oggi, questa settimana, questo mese o da sempre. E a chi non è sul podio dice a che posto è. [vai: moduli]
  en: “!bit” says who gave the most Bits today, this week, this month or all time. To anyone not on the podium it says what place they’re in.
  es: «!bit» dice quién puso más Bits hoy, esta semana, este mes o desde siempre. A quien no está en el podio le dice en qué puesto está.
- Telegram adesso ha una scheda sua, nel gruppo nuovo «Le tue community»: era una voce dentro le notifiche, con dentro più roba di tutte le altre messe insieme. [vai: telegram]
  en: Telegram now has its own tab, in the new “Your communities” group: it was an entry inside notifications, holding more than all the others put together.
  es: Telegram ahora tiene su propia pestaña, en el grupo nuevo «Tus comunidades»: era una entrada dentro de las notificaciones, con más cosas que todas las demás juntas.
- Mostrare un contatore a schermo lo azzerava. Adesso no: il numero resta quello, e mostrare e azzerare sono due comandi diversi. [vai: moduli]
  en: Showing a counter on screen reset it to zero. Not anymore: the number stays put, and showing and resetting are two separate commands.
  es: Mostrar un contador en pantalla lo ponía a cero. Ya no: el número se queda como está, y mostrar y poner a cero son dos comandos distintos.
- Dei contatori scegli tu le parole: quale comando aggiunge, quale toglie, quale azzera, e chi può usarlo. Verbo per verbo. [vai: moduli]
  en: You choose the words for counters: which command adds, which subtracts, which resets, and who can use it. Verb by verb.
  es: Las palabras de los contadores las eliges tú: qué comando suma, cuál resta, cuál pone a cero y quién puede usarlo. Verbo por verbo.
- Il numero adesso vale attaccato o staccato: «!morti +3» e «!morti + 3» sono la stessa cosa. Prima il secondo aggiungeva uno. [vai: moduli]
  en: The number now counts with or without a space: “!morti +3” and “!morti + 3” are the same thing. Before, the second one added one.
  es: El número ahora vale pegado o separado: «!morti +3» y «!morti + 3» son lo mismo. Antes el segundo sumaba uno.
- Quando un comando è riservato, il bot lo dice invece di stare zitto. E lo dice bene: «ai moderatori e allo streamer», non «a i VIP». [vai: moduli]
  en: When a command is restricted, the bot says so instead of staying silent. It says it properly too: “ai moderatori e allo streamer”, not “a i VIP”.
  es: Cuando un comando está reservado, el bot lo dice en lugar de callarse. Lo dice bien, además: «ai moderatori e allo streamer», no «a i VIP».
- Nell’overlay c’erano due elenchi dei livelli, uno accanto alla tela e uno molto più in basso. Adesso ce n’è uno solo, quello che vedi. [vai: alert]
  en: The overlay had two layer lists, one next to the canvas and one much further down. Now there’s just one, the one you see.
  es: En el overlay había dos listas de capas, una junto al lienzo y otra mucho más abajo. Ahora hay una sola, la que ves.
- Scegli un livello e a destra compare tutto quello che lo riguarda, con la tela sempre davanti: prima dovevi scorrere via per cambiarlo. [vai: alert]
  en: Pick a layer and everything about it appears on the right, with the canvas always in front of you: before, you had to scroll away to change it.
  es: Eliges una capa y a la derecha aparece todo lo que le concierne, con el lienzo siempre delante: antes había que desplazarse para cambiarla.
- I livelli che si cambiano in un’altra scheda adesso te lo dicono, e ci si va da lì. [vai: alert]
  en: Layers that are changed in another tab now tell you so, and you can go there from them.
  es: Las capas que se cambian en otra pestaña ahora te lo dicen, y desde ahí se va.
- Nascondere un cartello in un overlay non restava nascosto dopo il salvataggio. Adesso sì. [vai: alert]
  en: Hiding a sign in an overlay didn’t stay hidden after saving. Now it does.
  es: Ocultar un cartel en un overlay no se mantenía después de guardar. Ahora sí.
- In fondo a ogni mail che ti mandiamo c'è un codice di verifica. Lo ritrovi solo nella scheda Stato: se non combacia, quella mail non è nostra. [vai: stato]
  en: At the bottom of every email we send you there’s a verification code. You’ll find it only in the Status tab: if it doesn’t match, that email isn’t from us.
  es: Al final de cada correo que te enviamos hay un código de verificación. Lo encuentras solo en la pestaña Estado: si no coincide, ese correo no es nuestro.
- Nell'elenco della posta adesso si legge il nome di chi scrive, non il pezzo prima della chiocciola. [vai: dirette]
  en: In your inbox you now see the sender’s name, not the part before the @.
  es: En la bandeja de entrada ahora se lee el nombre de quien escribe, no la parte antes de la arroba.
- C'è una scheda «Statistiche»: i numeri del canale per sette giorni, trenta o da sempre, e cinque classifiche. Prima erano sparsi fra Memoria, Giochi e Dirette. [vai: statistiche]
  en: There’s a “Stats” tab: the channel’s numbers for seven days, thirty or all time, and five leaderboards. Before, they were scattered across Memory, Games and Streams.
  es: Hay una pestaña «Estadísticas»: los números del canal de siete días, treinta o desde siempre, y cinco clasificaciones. Antes estaban repartidos entre Memoria, Juegos y Directos.
- La mail del rapporto adesso apre dicendo com'è andata, non con una tabella. In fondo trovi le clip della serata, una per una, da riaprire. [vai: dirette]
  en: The report email now opens by saying how it went, not with a table. At the bottom you’ll find the night’s clips, one by one, ready to reopen.
  es: El correo del informe ahora empieza diciendo cómo fue, no con una tabla. Al final encuentras los clips de la noche, uno por uno, para volver a abrirlos.
- Se non hai ancora messo un indirizzo, la prima volta che entri te lo chiedo una volta sola. Dici no e non te lo chiedo più. [vai: dirette]
  en: If you haven’t added an address yet, I’ll ask you for one the first time you come in, just once. Say no and I won’t ask again.
  es: Si todavía no pusiste una dirección, te la pido la primera vez que entras, una sola vez. Dices que no y no te la vuelvo a pedir.
- Basta tenere il pannello aperto sul computer della diretta: si ricollega da solo alla regia appena lo apri, e riprova quando il programma si chiude. [vai: consolify]
  en: Just keep the panel open on your streaming computer: it reconnects to the program by itself as soon as you open it, and tries again when the program closes.
  es: Basta con tener el panel abierto en la computadora del directo: se reconecta solo al programa en cuanto lo abres, y vuelve a intentarlo cuando el programa se cierra.
- Chi trasmette su due piattaforme sceglie quali chat vanno a schermo in ogni overlay. Per tenerle divise ne fai un secondo con l'altra accesa: ha un link suo. [vai: alert]
  en: If you stream on two platforms, you choose which chats go on screen in each overlay. To keep them apart, make a second one with the other chat on: it has its own link.
  es: Quien emite en dos plataformas elige qué chats salen en pantalla en cada overlay. Para tenerlos separados, haces un segundo overlay con el otro activado: tiene su propio enlace.
- Quando due chat stanno nello stesso riquadro, ogni riga può portare un segno che dice da dove arriva. Lo accendi in «Segna da dove arriva». [vai: alert]
  en: When two chats share the same box, each line can carry a mark saying where it comes from. Turn it on in “Mark where it comes from”.
  es: Cuando dos chats están en el mismo recuadro, cada línea puede llevar una marca que dice de dónde llega. Se activa en «Marca de dónde llega».
- Togliere una chat dallo schermo non la spegne: il bot continua a leggerla e a rispondere. [vai: alert]
  en: Removing a chat from the screen doesn’t turn it off: the bot keeps reading it and replying.
  es: Quitar un chat de la pantalla no lo apaga: el bot sigue leyéndolo y respondiendo.
- Sulla pagina iniziale di SocialBot c'è una fascia con chi è in diretta adesso. Ci compari se lo accendi tu, dalla scheda Stato. [vai: stato]
  en: SocialBot’s home page has a strip showing who’s live right now. You appear there if you turn it on yourself, from the Status tab.
  es: En la portada de SocialBot hay una franja con quién está en directo ahora. Apareces si lo activas tú, desde la pestaña Estado.
- Della tua diretta si vedono nome, titolo, categoria e quanta gente ti guarda: niente dei tuoi spettatori. Spegni e sparisci. [vai: stato]
  en: From your stream, people see your name, title, category and how many are watching: nothing about your viewers. Turn it off and you disappear.
  es: De tu directo se ven el nombre, el título, la categoría y cuánta gente te mira: nada de tus espectadores. Lo apagas y desapareces.
- Alla prossima apertura del pannello te lo chiedo io, una volta sola. Rispondi no e non te lo chiedo più. [vai: stato]
  en: The next time you open the panel I’ll ask you, just once. Answer no and I won’t ask again.
  es: La próxima vez que abras el panel te lo pregunto yo, una sola vez. Respondes que no y no te lo vuelvo a preguntar.
- Arriva il subathon: il conto alla rovescia dell'overlay si allunga con sub, bit e donazioni, quanto decidi tu. Si accende dallo Studio, sotto al conto. [vai: alert]
  en: Here comes the subathon: the overlay countdown gets longer with subs, bits and donations, by as much as you decide. You turn it on from the Studio, under the countdown.
  es: Llega el subathon: la cuenta atrás del overlay se alarga con subs, bits y donaciones, lo que decidas tú. Se activa desde el Studio, debajo de la cuenta.
- Metti un tetto in ore e la fine non va mai oltre: una serata fortunata non ti porta a dormire alle sette. Con !subathon la chat sa quanto manca. [vai: alert]
  en: Set a cap in hours and the end never goes past it: a lucky night won’t keep you up until seven in the morning. With !subathon, chat knows how much is left.
  es: Pones un tope en horas y el final nunca lo supera: una noche con suerte no te lleva a dormir a las siete. Con !subathon el chat sabe cuánto falta.
- Chi rinnova l'abbonamento adesso fa scattare l'alert e conta negli obiettivi. Prima il rinnovo al bot non arrivava proprio. [vai: alert]
  en: Subscription renewals now trigger the alert and count toward goals. Before, renewals never reached the bot at all.
  es: Quien renueva la suscripción ahora hace saltar la alerta y cuenta en los objetivos. Antes la renovación ni le llegaba al bot.
- Una raffica di regali conta un sub per ogni sub, non uno in più: l'annuncio della raffica serve all'alert, non al conto. [vai: alert]
  en: A burst of gifted subs counts one sub for each sub, not one extra: the burst announcement is for the alert, not the count.
  es: Una ráfaga de regalos cuenta un sub por cada sub, no uno de más: el anuncio de la ráfaga sirve para la alerta, no para la cuenta.
- Nelle classifiche del canale non ci sei più tu: ore, monete, messaggi e serie contano chi ti guarda. Il totale dei messaggi resta intero. [vai: statistiche]
  en: You’re no longer in your own channel’s leaderboards: hours, coins, messages and streaks count the people watching you. The total message count stays whole.
  es: En las clasificaciones del canal ya no estás tú: horas, monedas, mensajes y rachas cuentan a quien te mira. El total de mensajes sigue entero.
- Gli auguri di compleanno adesso arrivano anche in chat, al primo messaggio di chi li compie. Nel gruppo restano a mezzanotte, come prima. [vai: telegram]
  en: Birthday wishes now arrive in chat too, on the first message of the person celebrating. In the group they still go out at midnight, as before.
  es: Las felicitaciones de cumpleaños ahora llegan también al chat, con el primer mensaje de quien los cumple. En el grupo siguen saliendo a medianoche, como antes.
- Chi ti guarda si segna il compleanno da solo: scrive !compleanno 25/12 e tu non devi toccare niente. Con !compleanno via lo toglie. [vai: telegram]
  en: Viewers add their own birthday: they type !compleanno 25/12 and you don’t have to touch anything. With !compleanno via they remove it.
  es: Quien te mira anota su cumpleaños solo: escribe !compleanno 25/12 y tú no tienes que tocar nada. Con !compleanno via lo quita.
- Insieme agli auguri in chat può partire un effetto della tua libreria. Lo scegli dalla scheda Telegram. [vai: telegram]
  en: Along with the birthday wishes in chat, an effect from your library can go off. You choose it from the Telegram tab.
  es: Junto con las felicitaciones en el chat puede salir un efecto de tu biblioteca. Lo eliges desde la pestaña Telegram.

## 2026-09-16

- Nella scheda «Abbonamento» aggiungi gli extra da lì: spunti quello che ti manca, leggi il totale e attivi. Chi ha già il Base non lo ripaga: l'extra entra nell'abbonamento che c'è. [vai: sottoscrizione]
  en: In the “Subscription” tab you add extras right there: check what you’re missing, read the total and activate. If you already have Base you don’t pay for it again: the extra joins your current subscription.
  es: En la pestaña «Suscripción» añades los extras desde ahí: marcas lo que te falta, lees el total y activas. Quien ya tiene el Base no lo vuelve a pagar: el extra entra en la suscripción que ya tiene.
- Se un rinnovo non va a buon fine, la scheda te lo dice e il tasto porta al portale per cambiare carta: appena il pagamento passa, le funzioni tornano da sole. [vai: sottoscrizione]
  en: If a renewal doesn’t go through, the tab tells you and the button takes you to the portal to change your card: as soon as the payment clears, the features come back by themselves.
  es: Si una renovación no sale bien, la pestaña te lo dice y el botón lleva al portal para cambiar de tarjeta: en cuanto el pago pasa, las funciones vuelven solas.
- Tornando dal pagamento, il piano risulta attivo solo quando Stripe ha confermato davvero. Se l'incasso è ancora in corso lo leggi, e il piano si accende da solo dopo. [vai: sottoscrizione]
  en: When you come back from payment, the plan shows as active only once Stripe has really confirmed it. If the charge is still going through you’ll see that, and the plan turns on by itself afterward.
  es: Al volver del pago, el plan figura activo solo cuando Stripe lo ha confirmado de verdad. Si el cobro todavía está en curso lo verás, y el plan se activa solo después.
- L'Essenziale non scade mai: chi esce dalla community o disdice un abbonamento resta con il bot acceso e perde solo le funzioni in più. [vai: sottoscrizione]
  en: Essenziale never expires: anyone who leaves the community or cancels a subscription keeps the bot running and only loses the extra features.
  es: Essenziale no caduca nunca: quien sale de la comunidad o cancela una suscripción se queda con el bot encendido y solo pierde las funciones extra.
- Le donazioni passano da SocialBot: nella scheda «Donazioni» colleghi il tuo conto Stripe, tuo e gestito da te, e chi ti segue dona dalla tua pagina link. Il pagamento arriva a te. [vai: donazioni]
  en: Donations go through SocialBot: in the “Donations” tab you connect your Stripe account, yours and managed by you, and your followers donate from your link page. The payment goes to you.
  es: Las donaciones pasan por SocialBot: en la pestaña «Donaciones» conectas tu cuenta de Stripe, tuya y gestionada por ti, y quien te sigue dona desde tu página de enlaces. El pago te llega a ti.
- Anche Satispay: colleghi il tuo negozio online con il codice di attivazione, e chi ha l'app paga da lì. Con tutti e due, chi dona sceglie. [vai: donazioni]
  en: Satispay too: you connect your online store with the activation code, and people with the app pay from there. With both, donors choose.
  es: También Satispay: conectas tu tienda en línea con el código de activación, y quien tiene la app paga desde ahí. Con los dos, quien dona elige.
- Una pagina tutta per le donazioni, su dona.socialbot.live/iltuonome (o socialbot.live/dona/iltuonome): stessi strumenti della pagina link, un'altra pagina, e il tasto «Sostieni» della pagina link può portare lì. [vai: donazioni]
  en: A page just for donations, at dona.socialbot.live/yourname (or socialbot.live/dona/yourname): the same tools as the link page, a separate page, and the link page’s “Support” button can lead there.
  es: Una página solo para las donaciones, en dona.socialbot.live/tunombre (o socialbot.live/dona/tunombre): las mismas herramientas que la página de enlaces, otra página, y el botón «Apóyame» puede llevar ahí.
- Le offerte: fino a otto scaglioni con importo, nome ed effetto della tua libreria. Chi dona le vede al posto degli importi, e all'arrivo parte l'effetto dell'offerta raggiunta. [vai: donazioni]
  en: Offers: up to eight tiers with an amount, a name and an effect from your library. Donors see them instead of the amounts, and when one comes in, the effect for the tier reached plays.
  es: Las ofertas: hasta ocho niveles con importe, nombre y efecto de tu biblioteca. Quien dona las ve en lugar de los importes, y al llegar sale el efecto de la oferta alcanzada.
- Chi dona, da un importo che decidi tu in su, può allegare un'immagine o una GIF: va in onda come un effetto, dopo che l'hai vista nel registro e l'hai mandata tu con un tasto. [vai: donazioni]
  en: Donors giving above an amount you set can attach an image or a GIF: it goes on air as an effect, after you’ve seen it in the log and sent it yourself with a button.
  es: Quien dona desde un importe que decides tú puede adjuntar una imagen o un GIF: sale al aire como un efecto, después de que lo veas en el registro y lo mandes tú con un botón.
- Se preferisci, l'immagine di chi dona parte da sola appena il pagamento è confermato: lo scegli nella scheda delle donazioni, e la puoi sempre rimandare, scartare o togliere. [vai: donazioni]
  en: If you prefer, the donor’s image plays by itself as soon as the payment is confirmed: you choose this in the donations tab, and you can always replay, discard or remove it.
  es: Si lo prefieres, la imagen de quien dona sale sola en cuanto el pago se confirma: lo eliges en la pestaña de las donaciones, y siempre puedes volver a enviarla, descartarla o quitarla.
- L'indirizzo corto dona.socialbot.live/iltuonome si accende da solo: quando lo vedi nella scheda «Donazioni» al posto di quello lungo, è pronto da condividere. [vai: donazioni]
  en: The short address dona.socialbot.live/yourname turns on by itself: when you see it in the “Donations” tab instead of the long one, it’s ready to share.
  es: La dirección corta dona.socialbot.live/tunombre se activa sola: cuando la ves en la pestaña «Donaciones» en lugar de la larga, está lista para compartir.
- Il proprietario può aprirti funzioni oltre il tuo piano, o chiuderne, quando serve: lo leggi nella scheda «Il tuo bot», con la scadenza se c'è. [vai: stato]
  en: The owner can open features beyond your plan for you, or close some, when needed: you’ll read it in the “Your bot” tab, with the expiry date if there is one.
  es: El propietario puede abrirte funciones más allá de tu plan, o cerrarlas, cuando hace falta: lo lees en la pestaña «Tu bot», con la fecha de vencimiento si la hay.
- Quando incolli la pagina link o quella delle donazioni su Telegram, WhatsApp o Discord, l'anteprima è una card coi colori della tua pagina, e la rifai come vuoi con l'editor delle locandine. [vai: pagina]
  en: When you paste your link page or donations page on Telegram, WhatsApp or Discord, the preview is a card in your page’s colors, and you can redo it however you like with the poster editor.
  es: Cuando pegas la página de enlaces o la de donaciones en Telegram, WhatsApp o Discord, la vista previa es una tarjeta con los colores de tu página, y la rehaces como quieras con el editor de carteles.
- Un blocco «Chi ha donato» per la pagina link e per la pagina delle donazioni: gli ultimi sostenitori o i primi per somma, del mese o di sempre, quanti nomi vuoi. [vai: pagina]
  en: A “Who donated” block for the link page and the donations page: the latest supporters or the top ones by total, for the month or all time, as many names as you like.
  es: Un bloque «Quién donó» para la página de enlaces y la de donaciones: los últimos que apoyaron o los primeros por suma, del mes o de siempre, tantos nombres como quieras.
- Per il tasto «Sostieni» scegli l'icona fra quelle della pagina, come per ogni link; di serie è un cuore. [vai: pagina]
  en: For the “Support” button you pick the icon from the page’s set, like for any link; by default it’s a heart.
  es: Para el botón «Apóyame» eliges el icono entre los de la página, como para cualquier enlace; por defecto es un corazón.
- Sulla pagina link il puntatore disegnato resta suo anche sul blocco delle donazioni: stella sui tasti e sugli importi, penna intorno, cursore di testo solo dove si scrive. [vai: pagina]
  en: On the link page the hand-drawn pointer stays its own on the donations block too: a star on buttons and amounts, a pen around them, a text cursor only where you type.
  es: En la página de enlaces el puntero dibujado sigue siendo el suyo también en el bloque de donaciones: estrella sobre los botones y los importes, pluma alrededor, cursor de texto solo donde se escribe.
- A ogni donazione ricevuta sul conto partono da soli l'avviso in overlay, il grazie in chat e l'obiettivo in euro. Nella scheda vedi le ultime arrivate, con nome e messaggio. [vai: donazioni]
  en: For every donation received on your account, the overlay alert, the thank-you in chat and the euro goal all go off by themselves. In the tab you see the latest ones, with name and message.
  es: Con cada donación recibida en la cuenta salen solos el aviso en el overlay, el agradecimiento en el chat y el objetivo en euros. En la pestaña ves las últimas llegadas, con nombre y mensaje.
- Il minimo e il massimo per una donazione li decidi tu nella scheda «Donazioni»: il massimo parte da 500 e può arrivare a 5.000. [vai: donazioni]
  en: You set the minimum and maximum for a donation in the “Donations” tab: the maximum starts at 500 and can go up to 5,000.
  es: El mínimo y el máximo de una donación los decides tú en la pestaña «Donaciones»: el máximo empieza en 500 y puede llegar a 5.000.
- Ogni donazione finisce nel registro della scheda «Donazioni»: totali di oggi, del mese e dell'anno, ricerca, scarico in CSV; per ogni riga puoi rimandare l'avviso, rimborsare dal tuo conto o cancellarla. [vai: donazioni]
  en: Every donation lands in the “Donations” tab log: totals for today, the month and the year, search, CSV export; for each row you can replay the alert, refund from your account or delete it.
  es: Cada donación queda en el registro de la pestaña «Donaciones»: totales de hoy, del mes y del año, búsqueda, descarga en CSV; en cada fila puedes repetir el aviso, reembolsar desde tu cuenta o borrarla.
- Le voci «Donazioni» e «CONSOLify» del menù del pannello hanno la loro icona, come tutte le altre. [vai: consolify]
  en: The “Donations” and “CONSOLify” entries in the panel menu have their own icons, like all the others.
  es: Las entradas «Donaciones» y «CONSOLify» del menú del panel tienen su icono, como todas las demás.
- Nel player puoi mettere un tuo video in loop, caricato fra gli Effetti: sfocato sullo sfondo al posto della copertina, o in chiaro sulla copertina stessa. Con i temi vinile e CD la copertina resta quella del disco. [vai: alert]
  en: In the player you can put your own looping video, uploaded in Effects: blurred in the background instead of the cover art, or sharp on the cover itself. With the vinyl and CD themes the cover stays the record’s.
  es: En el reproductor puedes poner un video tuyo en bucle, subido en Efectos: desenfocado de fondo en lugar de la portada, o nítido sobre la portada misma. Con los temas vinilo y CD la portada sigue siendo la del disco.
- Donazioni: nella scheda «Donazioni» dici come si dona (sul tuo conto, oppure Ko-fi, PayPal o altro) e il tasto «Sostieni» compare sulla tua pagina link, col tuo tema. [vai: donazioni]
  en: Donations: in the “Donations” tab you say how people can donate (to your account, or Ko-fi, PayPal or something else) and the “Support” button appears on your link page, in your theme.
  es: Donaciones: en la pestaña «Donaciones» dices cómo se dona (en tu cuenta, o Ko-fi, PayPal u otro) y el botón «Apóyame» aparece en tu página de enlaces, con tu tema.
- Con il token di Ko-fi ogni mancia accende l'avviso «Donazione» in overlay, il grazie in chat e fa salire l'obiettivo in euro, che si può mostrare anche sotto il tasto «Sostieni». [vai: alert]
  en: With your Ko-fi token, every tip fires the “Donation” alert in the overlay and the thank-you in chat, and moves the euro goal up, which can also show under the “Support” button.
  es: Con el token de Ko-fi cada propina enciende el aviso «Donación» en el overlay y el agradecimiento en el chat, y hace subir el objetivo en euros, que también se puede mostrar bajo el botón «Apóyame».
- Nel player la disposizione «libera» mette ogni pezzo dove lo trascini sulla tela: copertina, righe, barra, tempi e onde, con righe e barra larghe quanto vuoi. Si parte da dove i pezzi stanno già, e in diretta è uguale. [vai: alert]
  en: In the player, the “free” layout puts each piece where you drag it on the canvas: cover art, lines, bar, times and waves, with lines and bar as wide as you like. It starts from where they are, and live is the same.
  es: En el reproductor, la disposición «libre» pone cada pieza donde la arrastras en el lienzo: portada, líneas, barra, tiempos y ondas, con líneas y barra del ancho que quieras. Parte de donde ya están y en directo es igual.
- Gli extra Clip automatiche e Squadra costano 1,99 € al mese ciascuno, i comandi a voce 0,99 €: il listino dice quello che Stripe addebita, e i tre insieme restano 3,99 € con «Tutto». [vai: sottoscrizione]
  en: The Automatic Clips and Team extras cost €1.99 a month each, and Voice Commands €0.99: the price list says what Stripe charges, and all three together stay at €3.99 with “Everything”.
  es: Los extras Clips Automáticos y Equipo cuestan 1,99 € al mes cada uno, y Comandos por Voz 0,99 €: la lista de precios dice lo que cobra Stripe, y los tres juntos siguen costando 3,99 € con «Todo».
- Giochi e monete, alert ed effetti, sondaggi e richieste musicali con il player sono nell'Essenziale, gratis: quello che gli altri bot danno gratis, qui è gratis. [vai: sottoscrizione]
  en: Games and coins, alerts and effects, polls and song requests with the player are in Essenziale, for free: what other bots give away for free is free here too.
  es: Juegos y monedas, alertas y efectos, encuestas y peticiones musicales con el reproductor están en Essenziale, gratis: lo que los otros bots dan gratis, aquí es gratis.
- Il piano vale anche mentre il bot lavora, non solo quando salvi: clip automatiche, avvisi e ascolto a voce seguono il tuo piano, e nel pannello ogni funzione a pagamento ha il suo muro con il pacchetto giusto. [vai: sottoscrizione]
  en: The plan applies while the bot is working too, not only when you save: automatic clips, alerts and voice listening follow your plan, and in the panel every paid feature has its own wall with the right package.
  es: El plan vale también mientras el bot trabaja, no solo cuando guardas: clips automáticos, avisos y escucha por voz siguen tu plan, y en el panel cada función de pago tiene su muro con el paquete correcto.

## 2026-09-12

- Il player ha due temi nuovi, CD ed esagono, e ogni tema porta la sua animazione: il vinile gira, il CD cambia riflesso, l'anello dell'esagono ruota. Scegli il tema e basta. [vai: alert]
  en: The player has two new themes, CD and hexagon, and each theme brings its own animation: the vinyl spins, the CD shimmers, the hexagon’s ring rotates. Just pick the theme.
  es: El reproductor tiene dos temas nuevos, CD y hexágono, y cada tema trae su animación: el vinilo gira, el CD cambia de reflejo, el anillo del hexágono rota. Eliges el tema y listo.
- Ogni tema del player entra ed esce come l'oggetto vero: il vinile prende giri e poi frena e rientra nella custodia, il CD esce e la custodia si chiude, la cassetta viene espulsa. [vai: alert]
  en: Each player theme comes in and goes out like the real object: the vinyl spins up, then brakes and slides back into its sleeve, the CD pops out and the case closes, the cassette gets ejected.
  es: Cada tema del reproductor entra y sale como el objeto real: el vinilo toma vueltas, luego frena y vuelve a la funda, el CD sale y la caja se cierra, el casete se expulsa.
- Nello Studio, «Rivedi l'entrata» fa uscire e rientrare il player sulla tela, per vedere il gesto del tema senza andare in diretta. [vai: alert]
  en: In the Studio, “Replay the entrance” makes the player leave and come back on the canvas, so you can see the theme’s move without going live.
  es: En el Studio, «Repetir la entrada» hace salir y volver a entrar el reproductor en el lienzo, para ver el gesto del tema sin salir en directo.
- L'entrata del player (dissolvenza, scivola, sale) in diretta ora parte davvero: prima il nodo compariva già al suo posto. [vai: alert]
  en: The player’s entrance (fade, slide, rise) now really plays live: before, it just appeared already in place.
  es: La entrada del reproductor (fundido, deslizar, subir) ahora sí arranca en directo: antes aparecía ya en su sitio.
- Nel player messo in colonna il testo sta dentro la carta e la copertina è al centro: i tempi non escono più dal bordo. [vai: alert]
  en: In the column layout of the player the text stays inside the card and the cover art is centered: the times no longer spill over the edge.
  es: En el reproductor en columna el texto queda dentro de la tarjeta y la portada está centrada: los tiempos ya no se salen del borde.
- L'anteprima del link, quando lo incolli su Telegram, WhatsApp o X, dice la stessa cosa della pagina: il bot che in chat scrive con il tuo nome, con l'immagine rifatta.
  en: The link preview, when you paste it on Telegram, WhatsApp or X, says the same thing as the page: the bot that writes in chat under your name, with a redone image.
  es: La vista previa del enlace, cuando lo pegas en Telegram, WhatsApp o X, dice lo mismo que la página: el bot que en el chat escribe con tu nombre, con la imagen rehecha.
- La pagina pubblica racconta una serata di diretta con il bot acceso, momento per momento, al posto delle schede tutte uguali; l'elenco completo delle funzioni resta, con i prezzi accanto.
  en: The public page tells the story of a stream night with the bot on, moment by moment, instead of cards that all look the same; the full list of features is still there, with prices alongside.
  es: La página pública cuenta una noche de directo con el bot encendido, momento a momento, en lugar de tarjetas todas iguales; la lista completa de funciones sigue ahí, con los precios al lado.
- Nell'invito in fondo alla pagina pubblica ci si registra anche con Kick (e con YouTube dove è aperto), come in cima alla pagina: lì era rimasto solo Twitch.
  en: In the invite at the bottom of the public page you can sign up with Kick too (and with YouTube where it’s open), like at the top of the page: only Twitch had been left there.
  es: En la invitación al final de la página pública también te puedes registrar con Kick (y con YouTube donde está abierto), como arriba: ahí solo había quedado Twitch.
- Sotto la tela dello Studio puoi mettere un'immagine di riferimento, uno screenshot della scena o una grafica: resta nel tuo browser, non va in onda, e la regoli in trasparenza. [vai: alert]
  en: Under the Studio canvas you can place a reference image, a screenshot of the scene or a graphic: it stays in your browser, never goes on air, and you adjust its transparency.
  es: Debajo del lienzo del Studio puedes poner una imagen de referencia, una captura de la escena o una gráfica: se queda en tu navegador, no sale al aire, y ajustas su transparencia.
- Nello Studio il riquadro è la scatola dell'elemento: tiri il perimetro del player e lui prende quella forma, largo, stretto o quadrato; l'altezza dà la grandezza, la larghezza lo spazio al testo. [vai: alert]
  en: In the Studio the frame is the element’s box: drag the player’s outline and it takes that shape, wide, narrow or square; the height sets the size, the width the room for text.
  es: En el Studio el recuadro es la caja del elemento: estiras el perímetro del reproductor y toma esa forma, ancha, estrecha o cuadrada; la altura da el tamaño y la anchura el espacio para el texto.
- Mentre tiri i bordi di un riquadro vedi l'elemento cambiare in tempo reale, e la chat in anteprima riempie la sua scatola con quante righe ci stanno. [vai: alert]
  en: While you drag a frame’s edges you see the element change in real time, and the chat in the preview fills its box with as many lines as fit.
  es: Mientras estiras los bordes de un recuadro ves el elemento cambiar en tiempo real, y el chat de la vista previa llena su caja con tantas líneas como caben.
- Il player musica si regola pezzo per pezzo: spazio attorno, copertina, vinile, prima e seconda riga, tempi, barra e onde hanno ognuno la sua misura e, se vuoi, il suo colore. [vai: alert]
  en: The music player can be tuned piece by piece: padding, cover art, vinyl, first and second line, times, bar and waves each have their own size and, if you like, their own color.
  es: El reproductor de música se ajusta pieza por pieza: espacio alrededor, portada, vinilo, primera y segunda línea, tiempos, barra y ondas tienen cada uno su medida y, si quieres, su color.
- Il conto alla rovescia con «parte da solo» parte appena lo accendi, senza premere «Fai partire», e il pannello lo vede contare anche quando l'ha fatto partire una sorgente. [vai: alert]
  en: The countdown set to “starts by itself” starts as soon as you turn it on, without pressing “Start it”, and the panel sees it counting even when a source started it.
  es: La cuenta atrás con «arranca sola» arranca en cuanto la activas, sin pulsar «Ponlo en marcha», y el panel la ve contar aunque la haya iniciado una fuente.
- La sfida a tempo dei punti canale compare davvero sull'overlay (l'avvio si perdeva per strada) ed è un elemento della scena: la sposti, le dai un riquadro, e sulla carta si legge quanto manca. [vai: alert]
  en: The channel points timed challenge really shows up on the overlay (the start got lost along the way) and it’s a scene element: you move it, give it a frame, and the card shows how long is left.
  es: El desafío con tiempo de los puntos de canal aparece de verdad en el overlay (el inicio se perdía por el camino) y es un elemento de la escena: lo mueves, le das un recuadro y en la tarjeta se lee cuánto falta.
- Nell'editor degli overlay ogni elemento può avere un riquadro: tiri i bordi e chat, alert, player, widget, obiettivi e contatori si adattano a quello spazio, uguale sulla tela e in diretta. [vai: alert]
  en: In the overlay editor every element can have a frame: drag the edges and chat, alerts, player, widgets, goals and counters adapt to that space, the same on the canvas and live.
  es: En el editor de overlays cada elemento puede tener un recuadro: estiras los bordes y chat, alertas, reproductor, widgets, objetivos y contadores se adaptan a ese espacio, igual en el lienzo que en directo.

## 2026-09-11

- L'editor degli overlay chiede prima di farti perdere l'aspetto non salvato, se cambi scheda, overlay o pagina; dice quando un salvataggio non riesce; e non manda più salvataggi doppi. [vai: alert]
  en: The overlay editor asks before letting you lose an unsaved look when you switch tab, overlay or page; it tells you when a save fails; and it no longer sends duplicate saves.
  es: El editor de overlays pregunta antes de hacerte perder el aspecto sin guardar, si cambias de pestaña, de overlay o de página; avisa cuando un guardado falla; y ya no envía guardados dobles.
- Nell'editor degli overlay un livello si può bloccare perché non si sposti per sbaglio, l'aggancio alle guide si spegne, con Ctrl e rotella si ingrandisce attorno al puntatore, e la griglia si toglie davvero. [vai: alert]
  en: In the overlay editor you can lock a layer so it doesn’t move by accident, turn off snapping to guides, zoom around the pointer with Ctrl and the wheel, and really hide the grid.
  es: En el editor de overlays una capa se puede bloquear para que no se mueva sin querer, el ajuste a las guías se apaga, con Ctrl y la rueda se amplía alrededor del puntero, y la cuadrícula se quita de verdad.
- In chat il bot non parla più da assistente: niente «implementazione», «non sono in grado», «funzionalità». Se una cosa non è sua lo dice come uno della chat, e una riga di quel tipo non esce e non gli torna in mente. [vai: personalita]
  en: In chat the bot no longer talks like an assistant: no “implementation”, “I’m not able to”, “functionality”. If something isn’t its thing it says so like anyone in chat, and a line like that never goes out.
  es: En el chat el bot ya no habla como un asistente: nada de «implementación», «no estoy en condiciones», «funcionalidad». Si algo no es lo suyo lo dice como uno más del chat, y una línea así no sale.
- L'overlay in OBS si ricollega da solo dopo un riavvio del bot o un salto di rete: chat, effetti e tasti di CONSOLify ripartono senza toccare la sorgente. Quelle aperte da prima di oggi vanno ricaricate una volta. [vai: alert]
  en: The overlay in OBS reconnects by itself after a bot restart or a network drop: chat, effects and CONSOLify keys come back without touching the source. Sources opened before today need one reload.
  es: El overlay en OBS se reconecta solo tras un reinicio del bot o un corte de red: chat, efectos y teclas de CONSOLify vuelven sin tocar la fuente. Las abiertas antes de hoy hay que recargarlas una vez.
- Nell'editor degli overlay la tela ha le misure della diretta: il player tiene la stessa larghezza con ogni brano, la chat si ferma alla larghezza scelta, i contatori hanno la dimensione vera. [vai: alert]
  en: In the overlay editor the canvas has the stream’s real size: the player keeps the same width with every song, the chat stops at the chosen width, and counters have their true size.
  es: En el editor de overlays el lienzo tiene las medidas del directo: el reproductor mantiene el mismo ancho con cada canción, el chat se detiene en el ancho elegido y los contadores tienen su tamaño real.
- Quando parla da solo, il bot lo fa per un motivo e non più a caso: risponde a chi è rimasto senza risposta se sa la cosa, rilancia la chat che si ferma dopo un momento vivo, sale sull'onda quando esplode. [vai: personalita]
  en: When it speaks on its own, the bot now has a reason: it answers someone left without a reply if it knows the answer, revives a chat that stalls after a lively moment, and rides the wave when it blows up.
  es: Cuando habla solo, el bot lo hace por un motivo y ya no al azar: responde a quien se quedó sin respuesta si sabe la cosa, reanima el chat que se para tras un momento vivo y se sube a la ola cuando estalla.
- Risposte e battute di sua iniziativa escono con il tempo di una persona che scrive, mai due di fila dello stesso genere, e se hai appena scritto tu lascia la chat a te. [vai: personalita]
  en: Replies and jokes on its own initiative come out at the pace of a person typing, never two of the same kind in a row, and if you just wrote something it leaves the chat to you.
  es: Las respuestas y los chistes por iniciativa propia salen con el ritmo de una persona que escribe, nunca dos seguidos del mismo tipo, y si acabas de escribir tú te deja el chat.
- Di sua iniziativa il bot non parla più due volte in sei minuti, e il promemoria dei tuoi link esce al più ogni tre quarti d'ora: prima poteva ripeterlo a tre minuti di distanza. [vai: personalita]
  en: On its own initiative the bot no longer speaks twice in six minutes, and the reminder of your links goes out at most every forty-five minutes: before, it could repeat it three minutes apart.
  es: Por iniciativa propia el bot ya no habla dos veces en seis minutos, y el recordatorio de tus enlaces sale como mucho cada tres cuartos de hora: antes podía repetirlo a tres minutos de distancia.
- Nella scheda del bot vedi cosa ha detto da solo, con l'ora e il motivo, e puoi dirgli di farlo solo mentre sei in diretta. [vai: personalita]
  en: In the bot’s tab you see what it said on its own, with the time and the reason, and you can tell it to do so only while you’re live.
  es: En la pestaña del bot ves lo que dijo por su cuenta, con la hora y el motivo, y puedes pedirle que lo haga solo mientras estás en directo.
- La chat autonoma parte a zero, come dice il cursore: prima il cursore mostrava 3%, il manuale 5% e il bot stava a zero. [vai: personalita]
  en: Autonomous chatting starts at zero, as the slider says: before, the slider showed 3%, the manual 5% and the bot sat at zero.
  es: El chat autónomo empieza en cero, como dice el control: antes el control mostraba 3%, el manual 5% y el bot estaba en cero.
- Quando la connessione alla chat muore in silenzio il bot se ne accorge e si ricollega da solo, invece di restare acceso e muto con la spia verde. [vai: stato]
  en: When the chat connection dies silently, the bot notices and reconnects by itself, instead of staying on and mute with the green light lit.
  es: Cuando la conexión con el chat muere en silencio, el bot se da cuenta y se reconecta solo, en lugar de quedarse encendido y mudo con la luz verde.
- Se il permesso di Twitch scade, prova a rinnovarlo da solo prima di chiederti di ricollegare; e una risposta rimasta ferma durante una caduta non esce in ritardo di minuti. [vai: stato]
  en: If the Twitch permission expires, it tries to renew it by itself before asking you to reconnect; and a reply stuck during an outage doesn’t go out minutes late.
  es: Si el permiso de Twitch caduca, intenta renovarlo solo antes de pedirte que vuelvas a conectar; y una respuesta que se quedó parada durante una caída no sale con minutos de retraso.
- Gli avvisi di follow, iscrizione e diretta che Twitch rifiutava per un attimo di troppo traffico ora si riattivano da soli poco dopo. [vai: alert]
  en: Follow, sub and go-live alerts that Twitch rejected for a moment because of too much traffic now reactivate by themselves shortly after.
  es: Los avisos de follow, suscripción y directo que Twitch rechazaba por un momento de demasiado tráfico ahora se reactivan solos poco después.
- Per sicurezza il link dei tuoi overlay è stato rinnovato: copialo di nuovo dal pannello e rimettilo nelle sorgenti del programma con cui mandi in onda. [vai: alert]
  en: For security, your overlays’ link has been renewed: copy it again from the panel and put it back in the sources of the program you go live with.
  es: Por seguridad, el enlace de tus overlays se renovó: cópialo de nuevo desde el panel y vuelve a ponerlo en las fuentes del programa con el que emites.
- Il link dell'overlay ora porta la chiave con sé, e accanto c'è il tasto per farne uno nuovo: se ti scappa in un video o in una chat, lo rinnovi e il vecchio muore subito. [vai: alert]
  en: The overlay link now carries its key, and next to it there’s a button to make a new one: if it slips out in a video or a chat, you renew it and the old one dies instantly.
  es: El enlace del overlay ahora lleva la clave consigo, y al lado está el botón para crear uno nuevo: si se te escapa en un video o en un chat, lo renuevas y el viejo muere al instante.
- Un'icona caricata come disegno vettoriale viene trasformata in immagine: quello che carichi resta un'immagine e basta. [vai: consolify]
  en: An icon uploaded as a vector drawing is turned into an image: what you upload stays an image and nothing more.
  es: Un icono subido como dibujo vectorial se convierte en imagen: lo que subes sigue siendo una imagen y nada más.
- Ogni canale ha un tetto di spazio sul disco per media, effetti, font e icone, e il pannello ti dice quanto ne usi: prima nessuno lo contava. [vai: effetti]
  en: Each channel has a disk space cap for media, effects, fonts and icons, and the panel tells you how much you’re using: before, nobody was counting.
  es: Cada canal tiene un tope de espacio en disco para medios, efectos, fuentes e iconos, y el panel te dice cuánto usas: antes nadie lo contaba.
- Sulla pagina pubblica ora si vede anche CONSOLify, con il collegamento al programma della diretta: prima chi non aveva un account non sapeva che esistesse. [vai: consolify]
  en: The public page now shows CONSOLify too, with the connection to your streaming program: before, people without an account didn’t know it existed.
  es: En la página pública ahora se ve también CONSOLify, con la conexión al programa del directo: antes quien no tenía cuenta no sabía que existía.
- Compaiono in vetrina anche le grafiche pronte da pubblicare, il registro della moderazione e quello che il bot ricorda dei tuoi spettatori. [vai: grafiche]
  en: The showcase now also features ready-to-post graphics, the moderation log and what the bot remembers about your viewers.
  es: En el escaparate aparecen también las gráficas listas para publicar, el registro de moderación y lo que el bot recuerda de tus espectadores.
- Ogni novità dice anche dove è successa: le righe stanno sotto il nome della sezione, e quel nome è un bottone che ti porta lì. [vai: stato]
  en: Every update also says where it happened: the lines sit under the name of the section, and that name is a button that takes you there.
  es: Cada novedad dice también dónde pasó: las líneas están bajo el nombre de la sección, y ese nombre es un botón que te lleva ahí.
- Una carta adesso si stacca dalla pagina più dei bottoni che ci stanno dentro: prima avevano la stessa ombra e sembrava tutto appiccicato sullo stesso piano.
  en: A card now stands out from the page more than the buttons inside it: before, they had the same shadow and everything looked stuck on the same level.
  es: Una tarjeta ahora se despega de la página más que los botones que tiene dentro: antes tenían la misma sombra y todo parecía pegado en el mismo plano.
- Le scritte piccole sopra le schede e nel menù laterale erano troppo chiare per leggerle bene: ora hanno il contrasto che serve, col tema chiaro e con quello scuro.
  en: The small labels above the tabs and in the side menu were too light to read well: now they have the contrast they need, in both the light and dark themes.
  es: Los textos pequeños sobre las pestañas y en el menú lateral eran demasiado claros para leerlos bien: ahora tienen el contraste necesario, con el tema claro y con el oscuro.
- Il bottone che cancella tutto aveva la scritta bianca su rosso chiaro nel tema scuro, poco leggibile proprio dove conta: adesso è scritta in nero. [vai: stato]
  en: The button that deletes everything had white text on light red in the dark theme, hard to read right where it matters: now the text is black.
  es: El botón que lo borra todo tenía el texto blanco sobre rojo claro en el tema oscuro, poco legible justo donde importa: ahora el texto es negro.

- La finestra delle novità non perde più quello che arriva a giornata iniziata: se una cosa esce dopo che l'hai vista, te la mostra lo stesso invece di darla per letta.
  en: The What’s new window no longer misses things that arrive after the day has started: if something comes out after you’ve looked, it shows it anyway instead of marking it as read.
  es: La ventana de novedades ya no pierde lo que llega con el día empezado: si algo sale después de que la viste, te lo muestra igual en lugar de darlo por leído.
- Quando le novità sono tante, la finestra ne mostra una manciata e dice quante altre ci sono, invece di rovesciarti addosso un muro di righe.
  en: When there’s a lot of news, the window shows a handful and says how many more there are, instead of dumping a wall of lines on you.
  es: Cuando hay muchas novedades, la ventana muestra unas cuantas y dice cuántas más hay, en lugar de echarte encima un muro de líneas.

## 2026-09-10

- Con la regia collegata sul computer, i tasti scena funzionano anche premuti dal telefono o da una tastiera fisica: il pannello aperto lì fa da ponte. [vai: consolify]
  en: With the program connected on your computer, scene keys work even when pressed from your phone or a physical key pad: the panel open there acts as a bridge.
  es: Con el programa conectado en la computadora, las teclas de escena funcionan también pulsadas desde el teléfono o un teclado físico: el panel abierto allí hace de puente.
- Se nessun pannello è aperto su quel computer, il tasto te lo dice invece di rispondere «fatto». [vai: consolify]
  en: If no panel is open on that computer, the key tells you so instead of answering “done”.
  es: Si no hay ningún panel abierto en esa computadora, la tecla te lo dice en lugar de responder «hecho».
- I menù con tante voci non si schiacciano più: prima con dieci scene i nomi venivano tagliati a metà, ora la lista scorre. [vai: consolify]
  en: Menus with lots of items no longer get squashed: before, with ten scenes the names were cut in half, and now the list scrolls.
  es: Los menús con muchas opciones ya no se aprietan: antes, con diez escenas los nombres se cortaban por la mitad, y ahora la lista se desplaza.
- I menù a tendina del pannello sono disegnati come il resto del sito, tutti: prima solo uno lo era e gli altri uscivano col grigio del sistema.
  en: All the panel’s dropdown menus are drawn like the rest of the site: before, only one was, and the others came out in the system’s gray.
  es: Todos los menús desplegables del panel están dibujados como el resto del sitio: antes solo uno lo estaba y los demás salían con el gris del sistema.
- Un tasto si crea da un posto libero: nasce vuoto e si apre la sua scheda, dove costruisci quello che vuoi. Non devi più scegliere un'azione da una tendina prima di poter fare niente. [vai: consolify]
  en: You create a key from an empty slot: it starts blank and its card opens, where you build whatever you want. You no longer have to pick an action from a dropdown before doing anything.
  es: Una tecla se crea desde un hueco libre: nace vacía y se abre su ficha, donde construyes lo que quieras. Ya no hace falta elegir una acción de un desplegable antes de poder hacer nada.
- Nella scheda ci sono idee pronte (manda un link, manda un suono, cambia scena, vado in pausa) che sono un punto di partenza: poi cambi tutto. [vai: consolify]
  en: The card has ready-made ideas (send a link, play a sound, switch scene, going on a break) as a starting point: then you change everything.
  es: En la ficha hay ideas listas (enviar un enlace, enviar un sonido, cambiar de escena, me voy a pausa) que son un punto de partida: luego lo cambias todo.
- Collegata la regia, ti do io scene, fonti e transizioni: nei tasti le scegli da un elenco invece di ricopiare i nomi a mano. [vai: consolify]
  en: Once the program is connected, I give you the scenes, sources and transitions: in keys you pick them from a list instead of copying the names by hand.
  es: Con el programa conectado, te doy yo escenas, fuentes y transiciones: en las teclas las eliges de una lista en lugar de copiar los nombres a mano.
- Le schede aperte si aggiornano appena il collegamento va a buon fine, invece di restare come prima. [vai: consolify]
  en: Open cards update as soon as the connection goes through, instead of staying as they were.
  es: Las fichas abiertas se actualizan en cuanto la conexión funciona, en lugar de quedarse como antes.
- Collegare il programma con cui mandi in onda è un clic: indirizzo e porta non te li chiedo, li provo io. Se lì l'autenticazione è spenta, hai finito lì. [vai: consolify]
  en: Connecting the program you go live with takes one click: I don’t ask for the address and port, I try them myself. If authentication is off there, you’re done.
  es: Conectar el programa con el que emites es un clic: la dirección y el puerto no te los pido, los pruebo yo. Si ahí la autenticación está apagada, ya terminaste.
- Se invece chiede una password, te lo dico e compare un campo solo per quella. Dalla volta dopo mi collego da solo quando apri la scheda. [vai: consolify]
  en: If it asks for a password, I tell you, and a field appears just for that. From then on I connect by myself when you open the tab.
  es: Si en cambio pide una contraseña, te lo digo y aparece un campo solo para eso. Desde la vez siguiente me conecto solo cuando abres la pestaña.
- Puoi collegare il programma con cui mandi in onda: compaiono le tue scene, le cambi da qui, e i tasti possono cambiare scena o mutare una fonte dentro una fila di passi. [vai: consolify]
  en: You can connect the program you go live with: your scenes show up, you switch them from here, and keys can switch scene or mute a source within a series of steps.
  es: Puedes conectar el programa con el que emites: aparecen tus escenas, las cambias desde aquí, y las teclas pueden cambiar de escena o silenciar una fuente dentro de una serie de pasos.
- Indirizzo e password di quel collegamento restano nel tuo browser: non arrivano al nostro server e non entrano nel database. Con «Scorda tutto» spariscono anche da lì. [vai: consolify]
  en: The address and password for that connection stay in your browser: they don’t reach our server and never go into the database. “Forget it all” removes them from there too.
  es: La dirección y la contraseña de esa conexión se quedan en tu navegador: no llegan a nuestro servidor ni entran en la base de datos. Con «Olvidar todo» desaparecen también de ahí.
- Funziona sul computer dove gira quel programma. Dal telefono i tasti del bot vanno come sempre, ma le scene no, e la scheda te lo dice prima. [vai: consolify]
  en: It works on the computer where that program runs. From your phone the bot’s keys work as always, but scenes don’t, and the tab tells you beforehand.
  es: Funciona en la computadora donde corre ese programa. Desde el teléfono las teclas del bot van como siempre, pero las escenas no, y la pestaña te lo dice antes.
- Un tasto può mandare in onda un'immagine, un video o un suono caricati lì sul tasto: non devi più farne prima un effetto con un suo comando in un'altra scheda. [vai: consolify]
  en: A key can put an image, a video or a sound on air, uploaded right there on the key: you no longer have to turn it into an effect with its own command in another tab first.
  es: Una tecla puede sacar al aire una imagen, un video o un sonido subidos ahí mismo en la tecla: ya no hace falta convertirlos antes en un efecto con su comando en otra pestaña.
- Durata e volume di quel media si cambiano dal tasto, e quando lo sostituisci il file vecchio se ne va invece di restare sul disco per sempre. [vai: consolify]
  en: That media’s duration and volume are changed from the key, and when you replace it the old file goes away instead of staying on the disk forever.
  es: La duración y el volumen de ese medio se cambian desde la tecla, y cuando lo reemplazas el archivo viejo se va en lugar de quedarse en el disco para siempre.
- Un tasto di CONSOLify può fare più cose di seguito, non una sola: dire una frase, aspettare, lanciare un effetto, mandare il risultato di un comando, nell'ordine che scegli tu. [vai: consolify]
  en: A CONSOLify key can do several things in a row, not just one: say a line, wait, fire an effect, send a command’s result, in the order you choose.
  es: Una tecla de CONSOLify puede hacer varias cosas seguidas, no una sola: decir una frase, esperar, lanzar un efecto, enviar el resultado de un comando, en el orden que elijas.
- I passi si aggiungono, si spostano e si tolgono dalla scheda del tasto, e se uno non riesce gli altri succedono lo stesso. [vai: consolify]
  en: Steps are added, moved and removed from the key’s card, and if one fails the others still happen.
  es: Los pasos se añaden, se mueven y se quitan desde la ficha de la tecla, y si uno falla los demás se ejecutan igual.
- I tasti che avevi già continuano a funzionare: diventano una fila di un passo solo, senza che tu debba rifarli. [vai: consolify]
  en: The keys you already had keep working: they become a one-step series, without you having to redo them.
  es: Las teclas que ya tenías siguen funcionando: se vuelven una serie de un solo paso, sin que tengas que rehacerlas.
- I tasti di CONSOLify creati prima di oggi ripartono: alcuni non avevano un indirizzo valido e premerli non faceva niente, ora si sistemano da soli alla prima apertura. [vai: consolify]
  en: CONSOLify keys created before today work again: some didn’t have a valid address and pressing them did nothing, and now they fix themselves the first time you open them.
  es: Las teclas de CONSOLify creadas antes de hoy vuelven a funcionar: algunas no tenían una dirección válida y pulsarlas no hacía nada, y ahora se arreglan solas al abrirlas por primera vez.
- Il conto alla rovescia può partire da solo quando si apre l'overlay: metti su la scena d'attesa e il conto è già andato, senza premere niente. [vai: alert]
  en: The countdown can start by itself when the overlay opens: put up the waiting scene and the countdown is already running, without pressing anything.
  es: La cuenta atrás puede arrancar sola cuando se abre el overlay: pones la escena de espera y la cuenta ya está en marcha, sin pulsar nada.
- Quello che metti su CONSOLify arriva a tutti i tuoi overlay: premi e parte, senza collegare niente a mano. [vai: consolify]
  en: Whatever you put on CONSOLify reaches all your overlays: press it and it goes, without connecting anything by hand.
  es: Lo que pones en CONSOLify llega a todos tus overlays: pulsas y sale, sin conectar nada a mano.
- Ogni overlay può rifiutare i tasti per conto suo, dall'elenco degli elementi, senza rifiutare anche gli effetti che gli arrivano dalla chat. [vai: effetti]
  en: Each overlay can refuse keys on its own, from the list of elements, without also refusing the effects that come from chat.
  es: Cada overlay puede rechazar las teclas por su cuenta, desde la lista de elementos, sin rechazar también los efectos que le llegan desde el chat.
- Premere un tasto di CONSOLify senza nessun overlay collegato non dice più «fatto»: l'effetto non avrebbe dove andare, e adesso te lo dice invece di farti credere che sia partito. [vai: consolify]
  en: Pressing a CONSOLify key with no overlay connected no longer says “done”: the effect would have nowhere to go, and now it tells you instead of making you think it went out.
  es: Pulsar una tecla de CONSOLify sin ningún overlay conectado ya no dice «hecho»: el efecto no tendría adónde ir, y ahora te lo dice en lugar de hacerte creer que salió.
- In cima alla plancia c'è una spia che dice se un overlay è collegato, così lo sai prima di premere e non dopo. [vai: consolify]
  en: At the top of the board there’s a light that shows whether an overlay is connected, so you know before pressing, not after.
  es: Arriba del tablero hay un indicador que dice si hay un overlay conectado, así lo sabes antes de pulsar y no después.
- I video degli effetti vanno fino in fondo: prima li chiudeva un tempo memorizzato, e se quel tempo era sbagliato il video spariva dopo un fotogramma senza mai partire. [vai: effetti]
  en: Effect videos play all the way through: before, a stored duration cut them off, and if that duration was wrong the video vanished after one frame without ever starting.
  es: Los videos de los efectos llegan hasta el final: antes los cerraba un tiempo guardado, y si ese tiempo estaba mal el video desaparecía tras un fotograma sin llegar a arrancar.
- Se il browser non dà il permesso di partire con l'audio, il video parte muto invece di restare fermo, e negli errori trovi scritto che è successo. [vai: effetti]
  en: If the browser won’t allow it to start with sound, the video starts muted instead of staying frozen, and the errors tell you it happened.
  es: Si el navegador no da permiso para arrancar con sonido, el video arranca en silencio en lugar de quedarse quieto, y en los errores queda escrito que pasó.
- Quando un overlay non riesce a far partire un suono o un video, ora lo dice invece di restare zitto: il motivo lo trovi fra gli errori, con scritto cosa non è andato. [vai: effetti]
  en: When an overlay can’t play a sound or a video, it now says so instead of staying silent: you’ll find the reason among the errors, with what went wrong.
  es: Cuando un overlay no logra reproducir un sonido o un video, ahora lo dice en lugar de callarse: el motivo lo encuentras entre los errores, con lo que no funcionó.
- I tasti di CONSOLify hanno il tratto disegnato del resto del sito, e si distinguono sia col tema chiaro sia con quello scuro; i posti liberi si vedono che sono posti, non tasti spenti. [vai: consolify]
  en: CONSOLify keys have the same hand-drawn stroke as the rest of the site and stand out in both the light and dark themes; empty slots look like slots, not switched-off keys.
  es: Las teclas de CONSOLify tienen el trazo dibujado del resto del sitio y se distinguen tanto con el tema claro como con el oscuro; los huecos libres se ven como huecos, no como teclas apagadas.
- La plancia vuota non è più una frase: i posti liberi si vedono, e sotto c'è scritto come riempirli, con il consiglio giusto a seconda che tu stia sistemando i tasti o usandoli. [vai: consolify]
  en: An empty board is no longer just a sentence: the empty slots are visible, and below them it says how to fill them, with the right tip depending on whether you’re arranging keys or using them.
  es: El tablero vacío ya no es una frase: los huecos libres se ven, y debajo dice cómo llenarlos, con el consejo adecuado según estés ordenando las teclas o usándolas.
- Ogni tasto di CONSOLify ha il suo indirizzo, e punta al tasto invece che all'azione: se domani a quel tasto cambi mestiere, nome o icona, sulla tastiera fisica non rifai niente. [vai: consolify]
  en: Each CONSOLify key has its own address, pointing at the key rather than the action: if you later change that key’s job, name or icon, you redo nothing on the physical key pad.
  es: Cada tecla de CONSOLify tiene su dirección, y apunta a la tecla y no a la acción: si mañana a esa tecla le cambias la función, el nombre o el icono, en el teclado físico no rehaces nada.
- Scegli il formato della plancia (da 3×3 a 5×8) e quanto stanno grandi i tasti: parti da una griglia vera invece che da un foglio bianco, e i posti liberi si vedono. [vai: consolify]
  en: Choose the board size (from 3×3 to 5×8) and how big the keys are: you start from a real grid instead of a blank sheet, and the empty slots are visible.
  es: Elige el formato del tablero (de 3×3 a 5×8) y qué tan grandes son las teclas: partes de una cuadrícula real en lugar de una hoja en blanco, y los huecos libres se ven.
- Sul telefono la plancia si apre di lato: in verticale i tasti sarebbero francobolli, e te lo dice invece di darteli schiacciati. [vai: consolify]
  en: On phones the board opens sideways: upright, the keys would be postage stamps, and it tells you so instead of handing them to you squashed.
  es: En el teléfono el tablero se abre de lado: en vertical las teclas serían sellos, y te lo dice en lugar de dártelas aplastadas.
- Quello che scrivi nella scheda di un tasto si salva da sé quando esci dal campo: non c'è più un «Salva» da ricordarsi, e non si perde niente scegliendo un colore.
  en: What you type in a key’s card saves itself when you leave the field: there’s no “Save” to remember anymore, and nothing gets lost when you pick a color.
  es: Lo que escribes en la ficha de una tecla se guarda solo cuando sales del campo: ya no hay un «Guardar» que recordar, y no se pierde nada al elegir un color.
- Rigenerare la chiave degli indirizzi si fa dal pannello e chiede conferma: i vecchi indirizzi smettono di funzionare subito.
  en: Regenerating the address key is done from the panel and asks for confirmation: the old addresses stop working right away.
  es: Regenerar la clave de las direcciones se hace desde el panel y pide confirmación: las direcciones viejas dejan de funcionar al instante.
- Quando entri dopo un aggiornamento una finestra si apre in mezzo allo schermo e ti dice cosa è cambiato; se ti sei perso qualche giorno, li trovi tutti in elenco.
  en: When you come in after an update, a window opens in the middle of the screen and tells you what changed; if you missed a few days, you’ll find them all in a list.
  es: Cuando entras después de una actualización, se abre una ventana en medio de la pantalla que te cuenta qué cambió; si te perdiste algunos días, los encuentras todos en una lista.
- I tasti di CONSOLify si personalizzano in tutto: nome, colore libero, conferma prima di premere, e l'icona la scegli da un elenco disegnato oppure carichi la tua immagine.
  en: CONSOLify keys can be customized in every way: name, any color, a confirmation before pressing, and an icon picked from a drawn set or your own uploaded image.
  es: Las teclas de CONSOLify se personalizan en todo: nombre, color libre, confirmación antes de pulsar, y el icono lo eliges de una lista dibujada o subes tu propia imagen.
- L'immagine che carichi ha un suo indirizzo, così la stessa faccia la puoi mettere anche sul tasto di una tastiera fisica.
  en: The image you upload gets its own address, so you can put the same face on a physical key pad’s key too.
  es: La imagen que subes tiene su propia dirección, así la misma cara la puedes poner también en la tecla de un teclado físico.
- I tasti si trascinano per ordinarli, si duplicano e si spostano fra le pagine.
  en: Keys can be dragged to reorder them, duplicated and moved between pages.
  es: Las teclas se arrastran para ordenarlas, se duplican y se mueven entre páginas.
- La chiave degli indirizzi ora sta coperta: quella scheda si apre mentre streami, e prima si leggeva a schermo.
  en: The address key is now hidden: that card is open while you stream, and before, it could be read on screen.
  es: La clave de las direcciones ahora está tapada: esa ficha se abre mientras emites, y antes se leía en pantalla.
- Nuova sezione CONSOLify: i tasti del tuo canale sotto le dita mentre streami (contatori, effetti, una battuta, una frase) sul telefono, sul tablet o su un secondo monitor.
  en: New CONSOLify section: your channel’s keys under your fingers while you stream (counters, effects, a joke, a line) on your phone, tablet or a second monitor.
  es: Nueva sección CONSOLify: las teclas de tu canal bajo los dedos mientras emites (contadores, efectos, un chiste, una frase) en el teléfono, la tablet o un segundo monitor.
- I tasti nascono da soli dai tuoi contatori e dai tuoi effetti, e ognuno mostra com'è andata: premi e leggi il numero nuovo.
  en: Keys are created automatically from your counters and your effects, and each one shows how it went: press it and read the new number.
  es: Las teclas nacen solas de tus contadores y tus efectos, y cada una muestra cómo fue: pulsas y lees el número nuevo.
- Gli stessi tasti li puoi mettere su una tastiera fisica: la scheda ti dà l'indirizzo già pronto da incollare, e icona e nome li scegli lì.
  en: You can put the same keys on a physical key pad: the card gives you the address ready to paste, and you pick the icon and name there.
  es: Las mismas teclas las puedes poner en un teclado físico: la ficha te da la dirección lista para pegar, y el icono y el nombre los eliges ahí.
- Quando il serbatoio delle battute è vuoto, il bot ne costruisce una con i numeri del tuo canale (morti, tentativi, quello che conti tu) invece di chiederne una generica.
  en: When the joke jar is empty, the bot builds one with your channel’s numbers (deaths, attempts, whatever you count) instead of asking for a generic one.
  es: Cuando el depósito de chistes está vacío, el bot arma uno con los números de tu canal (muertes, intentos, lo que cuentes tú) en lugar de pedir uno genérico.
- E impara quale modo di costruirle fa ridere lì: dopo averla detta conta chi ride davvero, e la volta dopo usa il modo che ha funzionato.
  en: It learns which way of building them gets laughs there: after telling one it counts who really laughs, and next time it uses the approach that worked.
  es: Aprende además qué forma de armarlos hace reír ahí: después de contarlo cuenta quién se ríe de verdad, y la vez siguiente usa la forma que funcionó.

## 2026-09-08

- Se la domanda tocca qualcosa che il cervello sa costruire (un calcolo, una deduzione, una catena di cause), risponde lui, e la risposta resta imparata.
  en: If the question touches something the brain knows how to build (a calculation, a deduction, a chain of causes), the brain answers, and the answer stays learned.
  es: Si la pregunta toca algo que el cerebro sabe construir (un cálculo, una deducción, una cadena de causas), responde él, y la respuesta queda aprendida.
- Il conto in chat arriva comunque: se il cervello è spento lo fa il bot, e chi guarda non vede differenza.
  en: The math reaches the chat either way: if the brain is off, the bot does it, and viewers see no difference.
  es: La cuenta llega al chat de todos modos: si el cerebro está apagado la hace el bot, y quien mira no nota la diferencia.

- Se il pannello non riesce a contattare il server, la pagina dice di chi è il software invece di mostrare solo un errore.
  en: If the panel can’t reach the server, the page says who the software belongs to instead of just showing an error.
  es: Si el panel no logra contactar con el servidor, la página dice de quién es el software en lugar de mostrar solo un error.

- Il menù per scegliere l'overlay non è più quello grigio del sistema: è disegnato come il resto del pannello, e si usa anche con la sola tastiera.
  en: The menu for picking the overlay is no longer the system’s gray one: it’s drawn like the rest of the panel, and it works with the keyboard alone too.
  es: El menú para elegir el overlay ya no es el gris del sistema: está dibujado como el resto del panel, y se usa también solo con el teclado.
- Sul telefono resta quello del sistema, perché lì la ruota è più comoda di qualunque cosa possiamo disegnare.
  en: On phones the system one stays, because there the wheel is handier than anything we could draw.
  es: En el teléfono se queda el del sistema, porque ahí la rueda es más cómoda que cualquier cosa que podamos dibujar.

- Il bot pensa una cosa per volta. Prima più richieste insieme si dimezzavano il processore a vicenda e finivano tutte fuori tempo: nessuna risposta usciva.
  en: The bot thinks about one thing at a time. Before, several requests at once halved each other’s processor time and all timed out: no answer came out.
  es: El bot piensa una cosa a la vez. Antes varias peticiones juntas se partían el procesador y acababan todas fuera de tiempo: no salía ninguna respuesta.
- Mentre qualcuno sta parlando, il bot smette di studiare per conto suo. La domanda di una persona viene prima del suo rimuginare.
  en: While someone is talking, the bot stops studying on its own. A person’s question comes before its musing.
  es: Mientras alguien está hablando, el bot deja de estudiar por su cuenta. La pregunta de una persona va antes que sus cavilaciones.

- L'interruttore delle battute automatiche si spegne da solo se la chat autonoma è spenta, e dice perché: prima si poteva accendere senza che cambiasse niente.
  en: The automatic jokes switch turns itself off if autonomous chatting is off, and says why: before, you could turn it on and nothing changed.
  es: El interruptor de los chistes automáticos se apaga solo si el chat autónomo está apagado, y dice por qué: antes se podía activar sin que cambiara nada.

- Le ricette e le domande da enciclopedia funzionano davvero: prima la ricerca non partiva mai e il bot ripiegava su «insegnamela dalla dashboard».
  en: Recipes and encyclopedia questions really work: before, the search never started and the bot fell back on “teach it to me from the dashboard”.
  es: Las recetas y las preguntas de enciclopedia funcionan de verdad: antes la búsqueda nunca arrancaba y el bot recurría a «enséñamela desde el panel».
- Il comando delle battute si può rinominare e spegnere dal pannello come tutti gli altri, e ha una sua voce fra le famiglie.
  en: The jokes command can be renamed and turned off from the panel like all the others, and it has its own entry among the families.
  es: El comando de los chistes se puede renombrar y apagar desde el panel como todos los demás, y tiene su propia entrada entre las familias.

- Se chiami il bot per nome ti risponde sempre. Prima, dopo una risposta restava muto per quarantacinque secondi anche a chi lo chiamava: sembrava morto.
  en: If you call the bot by name it always answers. Before, after one reply it went silent for forty-five seconds even for people calling it: it seemed dead.
  es: Si llamas al bot por su nombre te responde siempre. Antes, después de una respuesta se quedaba mudo cuarenta y cinco segundos incluso con quien lo llamaba: parecía muerto.
- Ogni tanto dice una battuta da solo, se lasci accesa la chat autonoma. Si spegne dalla scheda Giochi.
  en: Every now and then it tells a joke on its own, if you leave autonomous chatting on. You turn it off from the Games tab.
  es: De vez en cuando cuenta un chiste por su cuenta, si dejas activado el chat autónomo. Se apaga desde la pestaña Juegos.
- Le battute che fanno ridere escono più spesso: dopo ognuna il bot conta quante persone diverse ridono davvero.
  en: Jokes that get laughs come out more often: after each one, the bot counts how many different people actually laugh.
  es: Los chistes que hacen reír salen más a menudo: después de cada uno, el bot cuenta cuántas personas distintas se ríen de verdad.
- Le battute si gestiscono anche dalla dashboard, con quante volte sono state dette e quante hanno funzionato.
  en: Jokes can be managed from the dashboard too, with how many times each was told and how many times it worked.
  es: Los chistes también se gestionan desde el panel, con cuántas veces se contaron y cuántas funcionaron.
- Quello che il bot trova cercando se lo scrive. La stessa domanda, la seconda volta, ha risposta immediata.
  en: Whatever the bot finds by searching, it writes down. The same question the second time gets an instant answer.
  es: Lo que el bot encuentra buscando lo anota. La misma pregunta, la segunda vez, tiene respuesta inmediata.

- Nuovo comando !battuta. Il bot pesca dal serbatoio del canale, e mod e streamer lo riempiono con !battuta aggiungi.
  en: New !battuta command. The bot draws from the channel’s joke jar, and mods and the streamer fill it with !battuta aggiungi.
  es: Nuevo comando !battuta. El bot saca del depósito de chistes del canal, y los mods y el streamer lo llenan con !battuta aggiungi.
- Non ripete: esce sempre la meno detta di recente, non una a caso.
  en: It doesn’t repeat itself: it always picks the one told least recently, not a random one.
  es: No se repite: sale siempre el que menos se ha contado últimamente, no uno al azar.
- Se il serbatoio è vuoto se ne fa venire una dal cervello, con il carattere del canale addosso.
  en: If the jar is empty, it gets one from the brain, with the channel’s personality on it.
  es: Si el depósito está vacío, pide uno al cerebro, con el carácter del canal encima.
- Le ricette funzionano anche chiedendole come si chiedono davvero: «Bot mi dai la ricetta della carbonara?», non solo «ricetta carbonara».
  en: Recipes also work when you ask for them the way people really ask: “Bot mi dai la ricetta della carbonara?”, not just “ricetta carbonara”.
  es: Las recetas funcionan también pidiéndolas como se piden de verdad: «Bot mi dai la ricetta della carbonara?», no solo «ricetta carbonara».

- Il bot risponde alle domande cercando davvero. Prima restituiva l'introduzione di Wikipedia: a «capitale della Francia» rispondeva quanto è grande la Francia.
  en: The bot answers questions by really searching. Before, it returned the Wikipedia introduction: asked for the “capitale della Francia”, it answered with how big France is.
  es: El bot responde a las preguntas buscando de verdad. Antes devolvía la introducción de Wikipedia: a «capitale della Francia» respondía cuánto mide Francia.
- Le ricette arrivano dal ricettario, non dall'enciclopedia: ingredienti e una riga di preparazione, non la storia del piatto.
  en: Recipes come from the cookbook, not the encyclopedia: ingredients and a line of method, not the history of the dish.
  es: Las recetas llegan del recetario, no de la enciclopedia: ingredientes y una línea de preparación, no la historia del plato.
- Quello che trova lo dice con parole sue, nel tono che gli hai dato. Prima il testo trovato usciva grezzo, e solo quando il modello era spento.
  en: It says what it finds in its own words, in the tone you gave it. Before, the text it found came out raw, and only when the model was off.
  es: Lo que encuentra lo dice con sus propias palabras, en el tono que le diste. Antes el texto encontrado salía en bruto, y solo cuando el modelo estaba apagado.
- Nuovo campo Carattere in Personalità: scrivi con parole tue com'è fatto il bot, e vale ovunque parli.
  en: New Character field in Personality: describe the bot in your own words, and it applies everywhere it speaks.
  es: Nuevo campo Carácter en Personalidad: escribe con tus palabras cómo es el bot, y vale en todas partes donde habla.
- Se non trova niente che c'entri con la domanda, tace invece di rispondere a caso.
  en: If it finds nothing related to the question, it stays quiet instead of answering at random.
  es: Si no encuentra nada que tenga que ver con la pregunta, se calla en lugar de responder al azar.

- Il bot fa i conti: «quanto fa 4+4», «7 x 8», «20% di 90», anche con le parentesi. Il risultato lo calcola, non lo indovina, quindi è sempre giusto.
  en: The bot does math: “quanto fa 4+4”, “7 x 8”, “20% di 90”, even with parentheses. It calculates the result instead of guessing it, so it’s always right.
  es: El bot hace cuentas: «quanto fa 4+4», «7 x 8», «20% di 90», incluso con paréntesis. El resultado lo calcula, no lo adivina, así que siempre es correcto.
- Quando un numero è ambiguo tace invece di rischiare: «1.000» in italiano è mille, ma scritto in chat può essere uno virgola zero, e non c'è modo di saperlo.
  en: When a number is ambiguous it stays quiet instead of taking a chance: “1.000” in Italian is a thousand, but typed in chat it could be one point zero, and there’s no way to know.
  es: Cuando un número es ambiguo se calla en lugar de arriesgarse: «1.000» en italiano es mil, pero escrito en el chat puede ser uno coma cero, y no hay forma de saberlo.
- Se il messaggio non è un conto non risponde. Nessuna risposta a «ho 2 gatti e 3 cani».
  en: If the message isn’t a calculation, it doesn’t answer. No reply to “ho 2 gatti e 3 cani”.
  es: Si el mensaje no es una cuenta, no responde. Ninguna respuesta a «ho 2 gatti e 3 cani».

- Scegli come il bot parla di sé: femminile, maschile, o senza dirlo. Sta in Personalità, sotto il tono.
  en: Choose how the bot refers to itself: feminine, masculine, or without saying. It’s in Personality, under the tone.
  es: Elige cómo habla el bot de sí mismo: en femenino, en masculino o sin decirlo. Está en Personalidad, debajo del tono.
- Prima cambiava a ogni frase. Le battute scritte a mano erano tutte al maschile («sono apparso»), e il resto lo decideva lui volta per volta.
  en: Before, it switched with every sentence. The handwritten jokes were all masculine in Italian (“sono apparso”), and it decided the rest case by case.
  es: Antes cambiaba en cada frase. Los chistes escritos a mano estaban todos en masculino («sono apparso»), y el resto lo decidía él cada vez.
- Chi non sceglie niente non rischia: il bot gira la frase e non dichiara nessun genere, invece di darsene uno a caso.
  en: If you don’t choose, there’s no risk: the bot phrases things so it doesn’t state any gender, instead of picking one at random.
  es: Si no eliges nada no hay riesgo: el bot da la vuelta a la frase y no declara ningún género, en lugar de darse uno al azar.

- Puoi sfidare a duello lo streamer. Il bot parla con il suo account e non vede i propri messaggi, quindi lui risultava sempre «non in chat» anche mentre stava scrivendo.
  en: You can challenge the streamer to a duel. The bot speaks with the streamer’s account and doesn’t see its own messages, so the streamer always showed up as “not in chat” even while typing.
  es: Puedes retar a duelo al streamer. El bot habla con su cuenta y no ve sus propios mensajes, así que el streamer siempre aparecía «no en el chat» aunque estuviera escribiendo.
- Si può sfidare anche chi c'è e sta zitto. Prima contava solo chi aveva parlato negli ultimi trenta minuti, e metà della chat era invisibile.
  en: You can also challenge people who are there but quiet. Before, only those who had spoken in the last thirty minutes counted, and half the chat was invisible.
  es: También se puede retar a quien está pero no escribe. Antes solo contaba quien había hablado en los últimos treinta minutos, y medio chat era invisible.

- La scheda del giro guidato non sporge più dal bordo dello schermo mentre compare. Entrava salendo di quattordici pixel, e quando si appoggiava in fondo quei pixel la portavano fuori.
  en: The guided tour card no longer sticks out past the edge of the screen as it appears. It came in rising by fourteen pixels, and when it rested at the bottom those pixels pushed it out.
  es: La tarjeta del recorrido guiado ya no sobresale del borde de la pantalla al aparecer. Entraba subiendo catorce píxeles, y cuando se apoyaba abajo esos píxeles la sacaban.

- Sulla pagina link, un avatar con l'indirizzo rotto mostra l'iniziale invece dell'icona di immagine spezzata. Il ripiego c'era da tempo, ma il browser lo rifiutava e non era mai partito.
  en: On the link page, an avatar with a broken address shows the initial instead of the broken-image icon. The fallback had been there for a while, but the browser rejected it and it never kicked in.
  es: En la página de enlaces, un avatar con la dirección rota muestra la inicial en lugar del icono de imagen rota. El respaldo existía desde hacía tiempo, pero el navegador lo rechazaba y nunca se activó.

- Il tasto sotto il mouse lo segue senza scattare. Prima il movimento ripartiva da capo a ogni spostamento del puntatore e non arrivava mai a destinazione.
  en: The button under the mouse follows it without jerking. Before, the motion restarted with every pointer move and never reached its destination.
  es: El botón bajo el mouse lo sigue sin saltos. Antes el movimiento volvía a empezar con cada desplazamiento del puntero y nunca llegaba a destino.
- I tasti si sollevano davvero quando ci passi sopra: si staccano dalla pagina invece di spostarsi di un pixel, e restano davanti a quello che hanno intorno.
  en: Buttons really lift up when you hover over them: they come off the page instead of shifting by a pixel, and stay in front of what’s around them.
  es: Los botones se levantan de verdad cuando pasas por encima: se despegan de la página en lugar de moverse un píxel, y quedan delante de lo que los rodea.
- L'ombra dei tasti non viene più tagliata dal bordo della scheda che li contiene. Su Safari era tagliata sempre, perché quel browser non conosce il permesso di sfogo.
  en: Button shadows are no longer clipped by the edge of the card that holds them. On Safari they were always clipped, because that browser doesn’t support the overflow permission.
  es: La sombra de los botones ya no la recorta el borde de la tarjeta que los contiene. En Safari se recortaba siempre, porque ese navegador no conoce el permiso de desborde.
- Chi tiene acceso il movimento ridotto vede la profondità senza il movimento: l'ombra cresce lo stesso, il tasto non si sposta.
  en: People with reduced motion turned on see the depth without the motion: the shadow still grows, the button doesn’t move.
  es: Quien tiene activado el movimiento reducido ve la profundidad sin el movimiento: la sombra crece igual, el botón no se mueve.

- Il giro guidato non finisce più mezzo fuori dallo schermo. Su sette schede, sei avevano almeno un passo con la scheda dei suggerimenti tagliata dal bordo.
  en: The guided tour no longer ends up half off the screen. Out of seven tabs, six had at least one step with the tips card cut off by the edge.
  es: El recorrido guiado ya no queda medio fuera de la pantalla. De siete pestañas, seis tenían al menos un paso con la tarjeta de ayuda cortada por el borde.
- L'ultimo passo, quello che dice dove trovare il manuale, si piantava dove stava il passo prima. Adesso sta in mezzo, e in mezzo davvero.
  en: The last step, the one that says where to find the manual, got stuck where the previous step had been. Now it sits in the middle, truly in the middle.
  es: El último paso, el que dice dónde encontrar el manual, se quedaba clavado donde estaba el paso anterior. Ahora está en el centro, en el centro de verdad.
- Quando il passo indica qualcosa che sta più in basso nella pagina, il riquadro aspetta di stare dentro la finestra invece di seguirlo fuori.
  en: When a step points to something further down the page, the box waits to be inside the window instead of following it out.
  es: Cuando el paso señala algo que está más abajo en la página, el recuadro espera a estar dentro de la ventana en lugar de seguirlo fuera.
- Nella demo un link diretto a una scheda porta dove dice. Prima si atterrava sempre sulla prima.
  en: In the demo, a direct link to a tab takes you where it says. Before, you always landed on the first one.
  es: En la demo, un enlace directo a una pestaña lleva adonde dice. Antes siempre se aterrizaba en la primera.

- La pagina della moderazione è divisa in tre: Chat per i filtri sui messaggi, Scudo per la difesa dagli attacchi, Registro per quello che è successo.
  en: The moderation page is split into three: Chat for message filters, Shield for defending against attacks, Log for what happened.
  es: La página de moderación está dividida en tres: Chat para los filtros de mensajes, Escudo para la defensa contra los ataques y Registro para lo que pasó.
- Lo stato dello scudo sta dove si accende: acceso o spento, il livello di adesso, quanti follow servono per far scattare l'allarme.
  en: The shield’s status sits where you turn it on: on or off, the current level, how many follows it takes to trigger the alarm.
  es: El estado del escudo está donde se activa: encendido o apagado, el nivel actual y cuántos follows hacen falta para que salte la alarma.
- Le due liste «blocca sempre» e «non toccare mai» stavano in due posti e si cancellavano a vicenda: un nome aggiunto di qua spariva salvando di là. Ora stanno in un posto solo e si salvano da sole.
  en: The “Always block” and “Never touch” lists lived in two places and wiped each other out: a name added on one side vanished when saving on the other. Now they’re in one place and save themselves.
  es: Las listas «Bloquear siempre» y «Nunca tocar» estaban en dos lugares y se borraban entre sí: un nombre añadido en uno desaparecía al guardar en el otro. Ahora están en un solo lugar y se guardan solas.
- Sola osservazione, quanto presto reagire e la segnalazione di chi guarda molti canali: le tre caselle c'erano, il salvataggio le buttava via. Adesso restano.
  en: Observe only, how early to react and flagging people who watch many channels: the three boxes were there, but saving threw them away. Now they stick.
  es: Solo observar, qué tan pronto reaccionar y la señalización de quien mira muchos canales: las tres casillas estaban, pero al guardar se perdían. Ahora se quedan.
- Un salvataggio parziale non azzera più il resto. Soglia, timeout ed età minima restavano indietro a ogni «Salva» senza dirlo.
  en: A partial save no longer resets everything else. Threshold, timeout and minimum age were silently rolled back with every “Save”.
  es: Un guardado parcial ya no pone a cero el resto. Umbral, timeout y antigüedad mínima se quedaban atrás en cada «Guardar» sin avisar.
- Nel registro ogni attacco è una scheda che si apre: chi c'era diviso per giudizio, e la pulizia dei follower finti con il numero da riscrivere per confermare.
  en: In the log, each attack is a card that opens: who was there, sorted by verdict, and the fake-follower cleanup with the number to type back to confirm.
  es: En el registro cada ataque es una ficha que se abre: quién estaba, dividido por veredicto, y la limpieza de seguidores falsos con el número que hay que volver a escribir para confirmar.
- Le azioni che non erano riuscite adesso si vedono, e si riprendono da lì.
  en: Actions that had failed are now visible, and can be resumed from there.
  es: Las acciones que habían fallado ahora se ven, y se retoman desde ahí.

- Chi scrive nel tuo canale da mesi non finisce più nel mucchio durante un'ondata di follow finti, nemmeno con un nome che somiglia a quelli dei bot.
  en: People who have been chatting in your channel for months no longer get lumped in during a wave of fake follows, even with a name that looks like a bot’s.
  es: Quien escribe en tu canal desde hace meses ya no acaba en el montón durante una oleada de follows falsos, ni siquiera con un nombre parecido al de los bots.
- Per essere di casa servono una trentina di messaggi e un paio di mesi. Il volume da solo non basta: quattrocento righe in un'ora sono un motivo di sospetto.
  en: Being a regular takes about thirty messages and a couple of months. Volume alone isn’t enough: four hundred lines in one hour is a reason for suspicion.
  es: Para ser de la casa hacen falta unos treinta mensajes y un par de meses. El volumen solo no basta: cuatrocientas líneas en una hora son motivo de sospecha.
- Pesano anche i precedenti. Un account che lo scudo ha già fermato lì da poco parte in salita, e questo vale solo nel canale dove è successo.
  en: Track record counts too. An account the shield recently stopped there starts uphill, and that only applies in the channel where it happened.
  es: También pesan los antecedentes. Una cuenta que el escudo ya frenó ahí hace poco empieza cuesta arriba, y eso vale solo en el canal donde pasó.
- Un giudizio vecchio conta meno di uno nuovo: ogni novanta giorni vale la metà, dopo un anno non ne resta praticamente niente.
  en: An old verdict counts less than a new one: every ninety days it’s worth half, and after a year there’s practically nothing left of it.
  es: Un veredicto viejo cuenta menos que uno nuevo: cada noventa días vale la mitad, y después de un año prácticamente no queda nada.
- Essere stati lasciati stare durante un attacco non lascia alcuna traccia.
  en: Having been left alone during an attack leaves no trace at all.
  es: Haber sido dejado en paz durante un ataque no deja ningún rastro.
- La fiducia sposta il punteggio, in bene e in male, ma da sola non fa mai togliere nessuno: per agire serve sempre un fatto indipendente.
  en: Trust shifts the score, for better and for worse, but on its own it never gets anyone removed: acting always takes an independent fact.
  es: La confianza mueve la puntuación, para bien y para mal, pero por sí sola nunca hace quitar a nadie: para actuar siempre hace falta un hecho independiente.

## 2026-09-07

- Il bot risponde agganciando la risposta al messaggio di chi gli ha scritto, come fa una persona col tasto «rispondi». Vale su Twitch e su Kick.
  en: The bot answers by attaching its reply to the message of whoever wrote to it, the way a person uses the “reply” button. It works on Twitch and on Kick.
  es: El bot responde enganchando la respuesta al mensaje de quien le escribió, como hace una persona con el botón «responder». Vale en Twitch y en Kick.
- Prima di rispondere aspetta un momento, come chi legge e scrive. Adesso quel momento segue il ritmo della chat: se vola risponde subito, se è calma si prende il suo tempo.
  en: Before answering it waits a moment, like someone reading and typing. That moment now follows the pace of the chat: if it’s flying it answers right away, if it’s calm it takes its time.
  es: Antes de responder espera un momento, como quien lee y escribe. Ahora ese momento sigue el ritmo del chat: si va volando responde enseguida, si está tranquilo se toma su tiempo.
- Vede se chi gli scrive è moderatore, abbonato o VIP, e se è la prima volta che scrive da te. Non cambia cosa risponde, cambia il modo: a un nuovo arrivato non dà per scontate le cose del canale.
  en: It sees whether the person writing is a mod, a subscriber or a VIP, and whether it’s their first time in your chat. It changes how it answers, not what: with a newcomer it doesn’t take channel things for granted.
  es: Ve si quien le escribe es moderador, suscriptor o VIP, y si es la primera vez que escribe en tu canal. No cambia qué responde, cambia el modo: a quien llega nuevo no le da por sabidas las cosas del canal.
- Quando parla di sua iniziativa si aggancia a quello che vi state dicendo. L'elenco di frasi fatte non c'è più, e cadeva sempre in mezzo a discorsi che non c'entravano.
  en: When it speaks up on its own, it picks up on what you’re all talking about. The list of stock phrases is gone, and it always landed in the middle of unrelated conversations.
  es: Cuando habla por iniciativa propia se engancha a lo que están diciendo. La lista de frases hechas ya no existe, y siempre caía en medio de conversaciones que no tenían nada que ver.
- Se non ha niente di suo da dire, sta zitto.
  en: If it has nothing of its own to say, it stays quiet.
  es: Si no tiene nada propio que decir, se calla.
- Lo scudo anti-bot adesso ha sei livelli e sale un gradino alla volta. Prima guarda, poi avvisa i moderatori, poi rallenta la chat, e solo alla fine la chiude ai soli follower.
  en: The anti-bot shield now has six levels and goes up one step at a time. First it watches, then it warns the mods, then it slows the chat, and only at the end does it close it to followers only.
  es: El escudo anti-bot ahora tiene seis niveles y sube un escalón a la vez. Primero observa, luego avisa a los moderadores, luego frena el chat y solo al final lo cierra a solo seguidores.
- Una clip andata bene non fa più chiudere la chat. Tanti follow di cui non si sa niente alzano l'attenzione, non la serranda.
  en: A clip that did well no longer gets the chat closed. Lots of follows from unknown accounts raise attention, not the shutters.
  es: Un clip que funcionó bien ya no hace cerrar el chat. Muchos follows de los que no se sabe nada suben la atención, no la persiana.
- Quando l'attacco passa si scende un gradino per volta, riaprendo subito quello che non serve più.
  en: When the attack passes it steps down one level at a time, reopening right away whatever is no longer needed.
  es: Cuando el ataque pasa se baja un escalón a la vez, reabriendo enseguida lo que ya no hace falta.
- Puoi scegliere quanto presto reagire: prudente, bilanciata o aggressiva.
  en: You can choose how early it reacts: cautious, balanced or aggressive.
  es: Puedes elegir qué tan pronto reacciona: prudente, equilibrada o agresiva.
- Davanti a un'ondata di follow finti il bot riconosce quali nomi vengono dalla stessa fabbrica e toglie solo quelli. Chi era capitato lì in mezzo resta dov'è.
  en: Faced with a wave of fake follows, the bot recognizes which names come from the same factory and removes only those. Anyone who happened to be caught in the middle stays put.
  es: Ante una oleada de follows falsos, el bot reconoce qué nombres vienen de la misma fábrica y quita solo esos. Quien había caído ahí en medio se queda donde está.
- Se non riconosce nessun gruppo non se lo inventa, e tratta l'ondata come una cosa sola.
  en: If it doesn’t recognize any group, it doesn’t make one up, and it treats the wave as a single thing.
  es: Si no reconoce ningún grupo no se lo inventa, y trata la oleada como una sola cosa.
- Vengono fermati anche i follow finti che arrivano piano piano, uno ogni pochi secondi per dieci minuti. Passavano indisturbati.
  en: Fake follows that trickle in slowly, one every few seconds for ten minutes, are stopped too. They used to get through untouched.
  es: También se frenan los follows falsos que llegan despacio, uno cada pocos segundos durante diez minutos. Pasaban sin que nadie los tocara.
- Un'ondata così veloce da arrivare tutta insieme adesso si vede. Era proprio quella che scappava.
  en: A wave so fast that it arrives all at once can now be seen. That was exactly the one that slipped through.
  es: Una oleada tan rápida que llega toda junta ahora se ve. Era justamente la que se escapaba.
- Per dire che un'ondata è finta il bot aspetta di aver visto quindici follow. Con sei, un picco vero su dodici finiva scambiato per finto.
  en: To call a wave fake, the bot waits until it has seen fifteen follows. With six, one real spike in twelve was mistaken for fake.
  es: Para decir que una oleada es falsa, el bot espera a haber visto quince follows. Con seis, un pico real de cada doce se tomaba por falso.
- Convincendosi a metà ondata riprende anche i follow arrivati prima, invece di partire da quel momento.
  en: When it makes up its mind halfway through a wave, it also goes back to the follows that came before, instead of starting from that moment.
  es: Cuando se convence a mitad de la oleada, recupera también los follows llegados antes, en lugar de empezar desde ese momento.
- Il ritmo del tuo canale non si impara più da due minuti di attacco. Perché conti servono ore.
  en: Your channel’s rhythm is no longer learned from two minutes of an attack. For it to count, it takes hours.
  es: El ritmo de tu canal ya no se aprende de dos minutos de ataque. Para que cuente hacen falta horas.
- Un raid vero in cui trecento persone salutano con la stessa frase non viene più scambiato per un attacco.
  en: A real raid where three hundred people say hi with the same phrase is no longer mistaken for an attack.
  es: Un raid de verdad en el que trescientas personas saludan con la misma frase ya no se toma por un ataque.
- Una chat che ripete una frase corta tutti insieme nemmeno. Servono trenta caratteri e cinque parole, non quattordici caratteri.
  en: The same goes for a chat all repeating a short phrase together. It takes thirty characters and five words, not fourteen characters.
  es: Tampoco un chat que repite a coro una frase corta. Hacen falta treinta caracteres y cinco palabras, no catorce caracteres.
- Il rilevamento dello stesso messaggio da tanti account resta acceso anche spegnendo l'elenco dei nomi da bot.
  en: Detection of the same message from many accounts stays on even if you turn off the list of bot names.
  es: La detección del mismo mensaje desde muchas cuentas sigue activa aunque apagues la lista de nombres de bots.
- Gli attacchi si misurano sull'ora in cui sono successi, non su quella in cui arrivano al bot.
  en: Attacks are measured by the time they happened, not the time they reach the bot.
  es: Los ataques se miden por la hora en que ocurrieron, no por la hora en que le llegan al bot.
- Ogni attacco diventa una scheda sola invece di trecento righe di registro: quando è cominciato, quanto è durato, quanto forte è andato, chi c'era, cosa ha fatto il bot.
  en: Each attack becomes a single card instead of three hundred log lines: when it started, how long it lasted, how hard it hit, who was there, what the bot did.
  es: Cada ataque se vuelve una sola ficha en lugar de trescientas líneas de registro: cuándo empezó, cuánto duró, qué tan fuerte fue, quién estaba y qué hizo el bot.
- Un attacco che riprende dopo pochi minuti resta lo stesso attacco, e il conto dei danni non si spezza in dieci pezzi.
  en: An attack that resumes after a few minutes is still the same attack, and the damage count doesn’t break into ten pieces.
  es: Un ataque que se reanuda a los pocos minutos sigue siendo el mismo ataque, y la cuenta de daños no se parte en diez trozos.
- Nella scheda chi è arrivato durante l'attacco è diviso fra bot certi, sospetti e persone vere.
  en: On the card, whoever arrived during the attack is split into certain bots, suspects and real people.
  es: En la ficha, quien llegó durante el ataque está dividido entre bots seguros, sospechosos y personas reales.
- Finito l'attacco puoi ripulire i follower finti partendo da quella divisione. Le persone vere restano fuori, e per eseguire devi riscrivere quanti account stai per togliere.
  en: Once the attack is over you can clean out the fake followers starting from that split. Real people are left out, and to go ahead you have to type how many accounts you’re about to remove.
  es: Terminado el ataque puedes limpiar los seguidores falsos a partir de esa división. Las personas reales quedan fuera, y para ejecutar tienes que volver a escribir cuántas cuentas vas a quitar.
- Se il bot si riavvia mentre un attacco è in corso, la scheda si chiude e resta.
  en: If the bot restarts while an attack is under way, the card closes and stays.
  es: Si el bot se reinicia mientras hay un ataque en curso, la ficha se cierra y se conserva.
- C'è la sola osservazione: lo scudo lavora e scrive cosa avrebbe fatto, senza bannare, bloccare o cancellare niente. Serve per vedere come si comporta prima di lasciarlo agire.
  en: There’s an observe-only mode: the shield works and writes down what it would have done, without banning, blocking or deleting anything. Use it to see how it behaves before letting it act.
  es: Existe el modo solo observar: el escudo trabaja y anota lo que habría hecho, sin banear, bloquear ni borrar nada. Sirve para ver cómo se comporta antes de dejarlo actuar.
- Un'azione che non riesce non si perde. Resta in sospeso e la fai riprovare dalla console.
  en: An action that fails isn’t lost. It stays pending and you can retry it from the console.
  es: Una acción que falla no se pierde. Queda pendiente y la puedes reintentar desde la consola.
- Nel registro c'è anche cosa ha risposto Twitch, non solo se è andata.
  en: The log also shows what Twitch answered, not just whether it worked.
  es: En el registro está también lo que respondió Twitch, no solo si salió bien.
- Nella console trovi quanto ha sbagliato: chi era stato segnalato e poi ha scritto in chat era una persona.
  en: In the console you see how often it got it wrong: someone who was flagged and then wrote in chat was a person.
  es: En la consola ves cuánto se equivocó: quien había sido señalado y luego escribió en el chat era una persona.
- Lo stesso evento che arriva due volte non fa bannare due volte.
  en: The same event arriving twice doesn’t cause two bans.
  es: El mismo evento que llega dos veces no hace banear dos veces.
- La cancellazione di un messaggio di spam passa avanti alla pulizia dei follower finti, che può aspettare.
  en: Deleting a spam message now goes ahead of cleaning out fake followers, which can wait.
  es: Borrar un mensaje de spam ahora pasa por delante de la limpieza de seguidores falsos, que puede esperar.
- I canali che usano il bot si scambiano quello che scoprono. Un account bloccato durante un'ondata da una parte diventa noto anche agli altri, e la lista cresce da sola.
  en: Channels using the bot share what they discover. An account blocked during a wave in one place becomes known to the others too, and the list grows by itself.
  es: Los canales que usan el bot comparten lo que descubren. Una cuenta bloqueada durante una oleada en un lado pasa a ser conocida también por los demás, y la lista crece sola.
- Perché un nome entri in quella lista servono tre canali che lo riconoscano ciascuno per conto suo, e solo per cose misurate sul momento.
  en: For a name to get onto that list, three channels have to recognize it independently, and only for things measured at the time.
  es: Para que un nombre entre en esa lista hacen falta tres canales que lo reconozcan cada uno por su cuenta, y solo por cosas medidas en el momento.
- Un nome nella lista comune scade dopo tre mesi e si può togliere subito.
  en: A name on the shared list expires after three months and can be removed right away.
  es: Un nombre en la lista común caduca a los tres meses y se puede quitar enseguida.
- Lo scudo riconosce anche i bot che guardano e basta. Un account presente in molti canali nello stesso momento, che non scrive mai, viene segnalato: decidi tu.
  en: The shield also recognizes bots that only watch. An account present in many channels at the same moment that never writes gets flagged: you decide.
  es: El escudo reconoce también los bots que solo miran. Una cuenta presente en muchos canales al mismo tiempo, que nunca escribe, queda señalada: decides tú.
- Il giudizio su un account non somma più tre volte la stessa cosa. Un nuovo spettatore senza foto né bio prendeva lo stesso punteggio di un follow-bot vero.
  en: The verdict on an account no longer adds up the same thing three times. A new viewer with no photo or bio got the same score as a real follow-bot.
  es: El juicio sobre una cuenta ya no suma tres veces lo mismo. Un espectador nuevo sin foto ni bio sacaba la misma puntuación que un follow-bot de verdad.
- Per togliere il follow serve sempre un fatto che una persona non può produrre: il nome riconosciuto, o la presenza in molti canali. Il resto fa solo segnalare.
  en: Removing a follow always takes a fact a person can’t produce: a recognized name, or presence in many channels. Anything else only raises a flag.
  es: Para quitar el follow siempre hace falta un hecho que una persona no puede producir: el nombre reconocido o la presencia en muchos canales. Lo demás solo hace señalar.
- Se Twitch non risponde mentre lo scudo controlla l'età di un account, riprova al messaggio dopo.
  en: If Twitch doesn’t answer while the shield is checking an account’s age, it tries again on the next message.
  es: Si Twitch no responde mientras el escudo comprueba la antigüedad de una cuenta, lo reintenta en el mensaje siguiente.
- Il filtro dei link guarda il dominio del link, non il testo intorno. Bastava nominare da qualche parte un sito permesso e il filtro si spegneva.
  en: The link filter looks at the link’s domain, not the text around it. Mentioning an allowed site anywhere was enough to switch the filter off.
  es: El filtro de enlaces mira el dominio del enlace, no el texto de alrededor. Bastaba con nombrar en algún lado un sitio permitido para que el filtro se apagara.
- I messaggi normali scritti col punto attaccato, tipo «lascia stare.io ci provo», non vengono più cancellati. Su quindici frasi di chat vere ne finivano cancellate dieci.
  en: Normal messages typed with a period stuck to the next word, like “lascia stare.io ci provo”, are no longer deleted. Out of fifteen real chat lines, ten ended up deleted.
  es: Los mensajes normales escritos con el punto pegado, como «lascia stare.io ci provo», ya no se borran. De quince frases de chat reales se borraban diez.
- Una parola vietata resta vietata anche scritta con un accento.
  en: A banned word stays banned even when written with an accent.
  es: Una palabra prohibida sigue prohibida aunque se escriba con tilde.
- Nel pannello sei scritte avevano l'apostrofo al posto dell'accento, e adesso sono scritte come si deve.
  en: Six Italian labels in the panel had an apostrophe instead of an accent, and now they’re written properly.
  es: En el panel, seis textos en italiano tenían el apóstrofo en lugar del acento, y ahora están bien escritos.
- Quando la cancellazione è finita te lo dice una nuvoletta disegnata come il resto del sito, invece della finestrella grigia del browser.
  en: When the deletion is done, a bubble drawn like the rest of the site tells you, instead of the browser’s little gray window.
  es: Cuando el borrado termina te lo dice un globo dibujado como el resto del sitio, en lugar de la ventanita gris del navegador.
- Nella finestra di ricerca il Tab non esce più dietro al velo, Escape chiude da qualunque punto e chiudendo il cursore torna dove eri. Prima girava nella pagina sotto, che non si vede.
  en: In the search window, Tab no longer escapes behind the overlay, Escape closes it from anywhere, and on closing the cursor goes back where you were. Before, it wandered into the hidden page underneath.
  es: En la ventana de búsqueda, Tab ya no se escapa detrás del velo, Escape cierra desde cualquier punto y al cerrar el cursor vuelve adonde estabas. Antes daba vueltas por la página de abajo, que no se ve.
- Il bot legge e risponde nella chat delle tue dirette YouTube, con gli stessi comandi, moduli e monete di Twitch. Si accende da Stato → Le tue piattaforme.
  en: The bot reads and answers in the chat of your YouTube streams, with the same commands, modules and coins as on Twitch. Turn it on from Status → Your platforms.
  es: El bot lee y responde en el chat de tus directos de YouTube, con los mismos comandos, módulos y monedas que en Twitch. Se activa desde Estado → Tus plataformas.
- Nella sezione Andarsene si vede cosa c'è da cancellare scritto a parole (messaggi ricordati, citazioni, comandi) invece dei nomi interni del database.
  en: In the Leaving section, what there is to delete is spelled out in words (remembered messages, quotes, commands) instead of the database’s internal names.
  es: En la sección Marcharse se ve lo que hay que borrar escrito con palabras (mensajes recordados, citas, comandos) en lugar de los nombres internos de la base de datos.
- Da Stato → Andarsene puoi cancellare l'account e tutto quello che contiene, file caricati e collegamenti compresi. Non si annulla: per confermare va scritto il nome del canale.
  en: From Status → Leaving you can delete your account and everything in it, uploaded files and connections included. It can’t be undone: to confirm, you type the channel name.
  es: Desde Estado → Marcharse puedes borrar la cuenta y todo lo que contiene, archivos subidos y conexiones incluidos. No se deshace: para confirmar hay que escribir el nombre del canal.
- Se il bot si riavvia mentre un giveaway è aperto, chi era entrato resta in gara coi suoi biglietti. Prima sparivano tutti, e con loro il giveaway.
  en: If the bot restarts while a giveaway is open, everyone who entered stays in with their tickets. Before, they all vanished, and the giveaway with them.
  es: Si el bot se reinicia mientras hay un sorteo abierto, quien había entrado sigue participando con sus boletos. Antes desaparecían todos, y con ellos el sorteo.
- Anche una penitenza in corso riprende da dov'era, contatore compreso, invece di spegnersi a metà.
  en: A forfeit in progress also picks up where it left off, counter included, instead of switching off halfway.
  es: También una penitencia en curso sigue desde donde estaba, contador incluido, en lugar de apagarse a la mitad.
- Se lo scudo aveva chiuso la chat ai soli follower e il bot si riavviava, la chat restava chiusa e nessuno la riapriva. Adesso si riapre da sola al ritorno.
  en: If the shield had closed chat to followers only and the bot restarted, chat stayed closed and nobody reopened it. Now it reopens by itself when the bot comes back.
  es: Si el escudo había cerrado el chat a solo seguidores y el bot se reiniciaba, el chat se quedaba cerrado y nadie lo volvía a abrir. Ahora se reabre solo al volver.
- La ricerca trova quello che c'è scritto dentro le schede (campi, sezioni, pieghevoli, bottoni) e non solo i nomi delle schede. Cliccando ti porta sulla cosa e te la segna, aprendo da sola quello che la nascondeva.
  en: Search finds what’s written inside the tabs (fields, sections, collapsibles, buttons), not just the tab names. Clicking takes you to the thing and highlights it, opening whatever was hiding it.
  es: La búsqueda encuentra lo que está escrito dentro de las pestañas (campos, secciones, plegables, botones) y no solo sus nombres. Al hacer clic te lleva a la cosa y la marca, abriendo lo que la ocultaba.
- Dalla ricerca si arriva anche a Scudo anti-bot, Comandi vocali, Conoscenza, Penitenze, Musica e Clip: prima quelle sei sezioni non uscivano mai.
  en: Search now also reaches Anti-bot shield, Voice commands, Knowledge, Forfeits, Music and Clips: before, those six sections never came up.
  es: Desde la búsqueda se llega también a Escudo anti-bot, Comandos de voz, Conocimiento, Penitencias, Música y Clips: antes esas seis secciones no salían nunca.
- I moduli a tempo parlano solo mentre sei in diretta: prima riempivano la chat vuota tutta la notte. Dentro al modulo c'è l'interruttore per farli parlare anche a canale spento.
  en: Timed modules only talk while you’re live: before, they filled the empty chat all night. Inside the module there’s a switch to make them talk while the channel is offline too.
  es: Los módulos con temporizador solo hablan mientras estás en directo: antes llenaban el chat vacío toda la noche. Dentro del módulo está el interruptor para que hablen también con el canal apagado.
- Dopo un riavvio del bot i timer non partono più tutti insieme, perché l'ora dell'ultimo giro adesso resta salvata. E quelli che scadono nello stesso minuto escono in fila, non in un colpo.
  en: After a bot restart, timers no longer all fire at once, because the time of the last round is now saved. Timers due in the same minute go out one after another, not in one burst.
  es: Tras un reinicio del bot los temporizadores ya no salen todos juntos, porque la hora de la última vuelta ahora queda guardada. Los que vencen en el mismo minuto salen en fila, no de golpe.
- Un modulo a tempo appena creato aspetta il suo primo giro prima di parlare, invece di partire subito.
  en: A newly created timed module waits for its first round before talking, instead of starting right away.
  es: Un módulo con temporizador recién creado espera su primera vuelta antes de hablar, en lugar de arrancar enseguida.
- Ogni campo del pannello ha un nome che il lettore di schermo legge: prima 395 caselle su 916 restavano mute. Riguarda i cursori del tema, i pannelli dello Studio, gli avvisi, i compleanni e i premi.
  en: Every field in the panel has a name that screen readers read out: before, 395 fields out of 916 were silent. This covers the theme sliders, Studio panels, alerts, birthdays and prizes.
  es: Cada campo del panel tiene un nombre que lee el lector de pantalla: antes 395 casillas de 916 estaban mudas. Afecta a los controles del tema, los paneles del Studio, los avisos, los cumpleaños y los premios.
- Sui temi pronti della pagina link la nuvoletta ripeteva il nome scritto sotto al bottone, e ora non c'è più.
  en: On the link page’s ready-made themes, the tooltip repeated the name written under the button, and now it’s gone.
  es: En los temas listos de la página de enlaces, el globo repetía el nombre escrito debajo del botón, y ahora ya no está.

## 2026-09-06

- Nella locandina live compare la foto anche degli streamer che hai aggiunto tu alle notifiche: prima restava un cerchio vuoto.
  en: The live poster now shows the photo of streamers you added to notifications yourself too: before, it stayed an empty circle.
  es: El cartel del directo ahora muestra también la foto de los streamers que añadiste tú a las notificaciones: antes quedaba un círculo vacío.
- Le emote nel titolo non diventano più quadratini: vengono tolte, perché nel disegno della locandina non si possono scrivere.
  en: Emotes in the title no longer turn into little squares: they’re removed, because they can’t be written into the poster’s drawing.
  es: Los emotes del título ya no se convierten en cuadraditos: se quitan, porque en el dibujo del cartel no se pueden escribir.

- Le guide hanno lo stesso aspetto del resto: carta, contorno a inchiostro e titoli scritti a mano. Prima sembravano di un altro sito.
  en: Guides look like everything else: paper, ink outline and handwritten titles. Before, they looked like they came from another site.
  es: Las guías tienen el mismo aspecto que el resto: papel, contorno de tinta y títulos escritos a mano. Antes parecían de otro sitio.

- Due guide nuove: una su Kick, che spiega cosa cambia rispetto a Twitch e perché, e una su come moderare la chat senza cacciare le persone vere.
  en: Two new guides: one on Kick, explaining what changes compared with Twitch and why, and one on moderating chat without kicking out real people.
  es: Dos guías nuevas: una sobre Kick, que explica qué cambia respecto a Twitch y por qué, y otra sobre cómo moderar el chat sin echar a personas reales.

- Il link corto dell'overlay e la tela del tracking non finiscono più fra le pagine che Google visita: non sono pagine, girano dentro OBS.
  en: The overlay’s short link and the tracking canvas no longer end up among the pages Google visits: they aren’t pages, they run inside OBS.
  es: El enlace corto del overlay y el lienzo del tracking ya no acaban entre las páginas que visita Google: no son páginas, funcionan dentro de OBS.

- La barra dell'Overlay Studio ha le nuvolette: cosa cambia fra un overlay e l'altro, perché il link è nascosto, e cosa succede davvero a OBS se rinomini o elimini.
  en: The Overlay Studio bar has tooltips: what differs from one overlay to another, why the link is hidden, and what really happens in OBS if you rename or delete one.
  es: La barra de Overlay Studio tiene globos de ayuda: qué cambia entre un overlay y otro, por qué el enlace está oculto y qué pasa de verdad en OBS si lo renombras o lo eliminas.

- Cambiare sezione è uno stacco pulito: la pagina vecchia esce, la nuova entra dal lato da cui sei arrivato.
  en: Switching sections is a clean cut: the old page leaves, and the new one comes in from the side you came from.
  es: Cambiar de sección es un corte limpio: la página vieja sale y la nueva entra por el lado del que llegaste.
- Muoversi dentro la stessa sezione è più corto: niente lampo, i riquadri rientrano uno dopo l'altro nell'ordine in cui si leggono.
  en: Moving within the same section is shorter: no flash, the boxes come back in one after another, in reading order.
  es: Moverse dentro de la misma sección es más corto: sin destello, los recuadros vuelven a entrar uno tras otro en el orden en que se leen.
- Su un computer poco potente lo stacco non spariva più: la modalità leggera serve al carico, non al movimento.
  en: On a low-powered computer the transition no longer disappears: light mode is about load, not about motion.
  es: En una computadora poco potente la transición ya no desaparece: el modo ligero sirve para la carga, no para el movimiento.

- La pagina «non c'è niente qui» e quella di manutenzione sono diventate una vignetta, col numero 404 nell'angolo come in un fumetto.
  en: The “nothing here” page and the maintenance page are now comic panels, with the number 404 in the corner like in a comic book.
  es: La página de «aquí no hay nada» y la de mantenimiento ahora son viñetas, con el número 404 en la esquina como en un cómic.
- Nove riquadri del sito non avevano il contorno: la lente della ricerca, i campi per scegliere un file e altri. Ora ce l'hanno.
  en: Nine boxes on the site had no outline: the search magnifier, the file pickers and others. Now they do.
  es: Nueve recuadros del sitio no tenían contorno: la lupa de la búsqueda, los campos para elegir un archivo y otros. Ahora lo tienen.
- Sulle pagine di servizio i puntini del retino passavano sopra al testo e lo rendevano quasi illeggibile. Ora stanno sotto.
  en: On service pages the halftone dots ran over the text and made it almost unreadable. Now they sit underneath.
  es: En las páginas de servicio los puntos de la trama pasaban por encima del texto y lo hacían casi ilegible. Ahora quedan debajo.

- Le guide «Come funziona», le legende e i riquadri richiudibili hanno lo stesso aspetto degli altri: carta, contorno a inchiostro e titolo scritto a mano.
  en: The “How it works” guides, the legends and the collapsible boxes look like the others: paper, ink outline and a handwritten title.
  es: Las guías «Cómo funciona», las leyendas y los recuadros plegables tienen el mismo aspecto que los demás: papel, contorno de tinta y título escrito a mano.
- Otto riquadri che si aprono non mostravano nessuna freccia: sembravano testo normale. Ora ce l'hanno tutti.
  en: Eight boxes that open showed no arrow at all: they looked like plain text. Now they all have one.
  es: Ocho recuadros que se abren no mostraban ninguna flecha: parecían texto normal. Ahora la tienen todos.

- Sulle nuvolette corte la coda non sbanda più sull'angolo: resta attaccata al fondo, anche quando la bolla è larga quanto una parola.
  en: On short tooltips the tail no longer skids onto the corner: it stays attached to the bottom, even when the bubble is as wide as a single word.
  es: En los globos cortos la cola ya no se desvía hacia la esquina: sigue pegada al fondo, incluso cuando el globo es tan ancho como una palabra.
- Non supera più mezza bolla di lunghezza. Prima su una parola sola arrivava a due terzi e sembrava appesa a un filo.
  en: It’s never longer than half the bubble now. Before, on a single word it reached two thirds and looked like it was hanging by a thread.
  es: Ya no pasa de la mitad del globo. Antes, en una sola palabra llegaba a dos tercios y parecía colgada de un hilo.
- Le sezioni ancora vuote non sono più un buco bianco: sono un riquadro col retino, che dice cosa ci comparirà.
  en: Sections that are still empty are no longer a white hole: they’re a box with halftone that says what will show up there.
  es: Las secciones todavía vacías ya no son un hueco blanco: son un recuadro con trama que dice qué aparecerá ahí.

- La riga che apre ogni scheda adesso è una didascalia: un riquadro con la barra d'inchiostro e l'angolo piegato, come nei fumetti. Chi parla ha la bolla, chi racconta ha il riquadro.
  en: The line that opens each tab is now a caption: a box with an ink bar and a folded corner, like in comics. Whoever speaks gets a bubble, whoever narrates gets a box.
  es: La línea que abre cada pestaña ahora es un texto de apoyo: un recuadro con la barra de tinta y la esquina doblada, como en los cómics. Quien habla tiene globo, quien narra tiene recuadro.
- Le nuvolette corte non sono più grandi come quelle lunghe: la coda si accorcia insieme alla bolla.
  en: Short tooltips are no longer as big as long ones: the tail gets shorter along with the bubble.
  es: Los globos cortos ya no son tan grandes como los largos: la cola se acorta junto con el globo.

- Le nuvolette sono disegnate: corpo e coda sono una forma sola, quindi non si vede più la linea che tagliava la coda a metà.
  en: Tooltips are drawn: body and tail are a single shape, so the line that cut the tail in half is gone.
  es: Los globos están dibujados: cuerpo y cola son una sola forma, así que ya no se ve la línea que cortaba la cola por la mitad.
- La coda si piega verso quello che sta spiegando e si ferma prima di arrivarci, come nei fumetti veri.
  en: The tail bends toward what it’s explaining and stops just before reaching it, like in real comics.
  es: La cola se curva hacia lo que está explicando y se detiene antes de llegar, como en los cómics de verdad.

- La coda delle nuvolette si ferma a metà strada e non copre più il tasto che sta spiegando.
  en: The tooltip tail stops halfway and no longer covers the button it’s explaining.
  es: La cola de los globos se detiene a mitad de camino y ya no tapa el botón que está explicando.
- Il messaggio d'errore ha il bordo a zig-zag di un grido, e la nuvoletta che spiega un valore ha la scia di bollicine del pensiero.
  en: The error message has the zigzag edge of a shout, and the tooltip that explains a value has the bubble trail of a thought.
  es: El mensaje de error tiene el borde en zigzag de un grito, y el globo que explica un valor tiene la estela de burbujas del pensamiento.
- Gli avvisi che compaiono in basso sono didascalie, con la barra d'inchiostro e l'angolo piegato. Chi parla ha la bolla, chi racconta ha il riquadro.
  en: Notices that pop up at the bottom are captions, with an ink bar and a folded corner. Whoever speaks gets a bubble, whoever narrates gets a box.
  es: Los avisos que aparecen abajo son textos de apoyo, con la barra de tinta y la esquina doblada. Quien habla tiene globo, quien narra tiene recuadro.

- Le nuvolette respirano: più larghe che alte, con l'aria attorno al testo e le righe più distanziate. Prima erano piccole e strette e si leggevano male.
  en: Tooltips breathe: wider than they are tall, with room around the text and more space between lines. Before, they were small and cramped and hard to read.
  es: Los globos respiran: más anchos que altos, con aire alrededor del texto y las líneas más separadas. Antes eran pequeños y apretados y se leían mal.

- Le nuvolette non compaiono più spostate per poi rimettersi a posto al primo movimento del mouse, e non rallentano più il sito.
  en: Tooltips no longer appear out of place only to jump into position at the first mouse move, and they no longer slow the site down.
  es: Los globos ya no aparecen desplazados para luego acomodarse con el primer movimiento del mouse, y ya no hacen más lento el sitio.
- Stanno un po' più in alto e di lato, col becco che punta dentro al tasto, e si vede attraverso: non coprono più quello che stai leggendo.
  en: They sit a bit higher and to the side, with the beak pointing into the button, and you can see through them: they no longer cover what you’re reading.
  es: Están un poco más arriba y de lado, con el pico apuntando dentro del botón, y se ve a través: ya no tapan lo que estás leyendo.

- Le nuvolette seguono il cursore mentre lo muovi, e la coda è disegnata: curva, come nei fumetti, e punta alla cosa di cui parla anche quando la bolla è finita di lato.
  en: Tooltips follow the cursor as you move it, and the tail is drawn: curved, like in comics, and it points at what it’s talking about even when the bubble ends up to the side.
  es: Los globos siguen al cursor mientras lo mueves, y la cola está dibujada: curva, como en los cómics, y apunta a lo que habla incluso cuando el globo acaba de lado.
- Compaiono con un piccolo scatto e se ne vanno da sole dopo il tempo che serve per leggerle. Non si spengono più da sole dopo mezzo secondo.
  en: They pop in with a little snap and leave by themselves after enough time to read them. They no longer switch off on their own after half a second.
  es: Aparecen con un pequeño salto y se van solos después del tiempo necesario para leerlos. Ya no se apagan solos al medio segundo.
- Il testo dentro è centrato e le righe sono bilanciate, come nei balloon veri.
  en: The text inside is centered and the lines are balanced, like in real speech balloons.
  es: El texto de dentro está centrado y las líneas equilibradas, como en los globos de verdad.

- Le nuvolette compaiono dove sei col cursore, non al centro della cosa che stai puntando. Sulla tela dell'editor finivano lontanissime.
  en: Tooltips appear where your cursor is, not in the middle of the thing you’re pointing at. On the editor canvas they ended up miles away.
  es: Los globos aparecen donde está tu cursor, no en el centro de lo que estás señalando. En el lienzo del editor acababan lejísimos.
- Sono palloncini veri: forma tonda, becco che punta dove guardi. Prima erano rettangoli con gli angoli smussati.
  en: They’re real speech balloons: a round shape, with a beak pointing where you’re looking. Before, they were rectangles with rounded corners.
  es: Son globos de verdad: forma redonda y pico que apunta adonde miras. Antes eran rectángulos con las esquinas redondeadas.
- Passando sopra alle vesti dell'overlay adesso c'è scritto com'è fatta ognuna, invece del nome che si legge già sul tasto.
  en: Hovering over the overlay looks now tells you what each one is like, instead of the name you can already read on the button.
  es: Al pasar sobre los aspectos del overlay ahora se lee cómo es cada uno, en lugar del nombre que ya está en el botón.

- Le nuvolette col cursore sopra adesso sono di tre tipi: fumetto normale per un comando, squadrato e rosso per le cose che fanno danni, nuvola di pensiero per spiegare un valore o una parola.
  en: Hover tooltips now come in three kinds: a normal speech balloon for a control, a square red one for things that do damage, and a thought cloud to explain a value or a word.
  es: Los globos al pasar el cursor ahora son de tres tipos: globo normal para un control, cuadrado y rojo para lo que hace daño, y nube de pensamiento para explicar un valor o una palabra.
- Ce ne sono ventidue in più, sui comandi il cui nome non dice cosa succede: «Studia ora», «Crea clip», «Avvia raid», «Rileva gruppo», «Togli dal web» e altri.
  en: There are twenty-two more, on controls whose name doesn’t say what happens: “Study now”, “Create clip”, “Start raid”, “Detect group”, “Take offline” and others.
  es: Hay veintidós más, en los controles cuyo nombre no dice qué pasa: «Estudiar ahora», «Crear clip», «Iniciar raid», «Detectar grupo», «Quitar de la web» y otros.

- Le levette hanno il pallino in mezzo e dentro alla pista. Fuori dal telefono era spostato in basso a destra e sbordava.
  en: Toggles have the knob centered and inside the track. Off phones it was shifted down and to the right and spilled over.
  es: Los interruptores tienen la bolita en medio y dentro de la pista. Fuera del teléfono estaba desplazada abajo a la derecha y se salía.

- La locandina è accesa di suo: se non l'hai mai toccata, parte con il prossimo annuncio. Se l'hai spenta resta spenta, anche salvando un disegno.
  en: The poster is on by default: if you’ve never touched it, it goes out with the next announcement. If you turned it off it stays off, even when you save a design.
  es: El cartel viene activado: si nunca lo tocaste, sale con el próximo anuncio. Si lo apagaste sigue apagado, aunque guardes un diseño.
- Una diretta su Kick riceve la grafica di Kick e una su Twitch quella di Twitch, anche quando lo stesso canale trasmette su tutte e due. Prima poteva arrivare quella sbagliata.
  en: A stream on Kick gets the Kick design and one on Twitch the Twitch design, even when the same channel streams on both. Before, the wrong one could arrive.
  es: Un directo en Kick recibe el diseño de Kick y uno en Twitch el de Twitch, incluso cuando el mismo canal emite en los dos. Antes podía llegar el equivocado.
- L'indirizzo scritto in fondo alla locandina è quello della piattaforma giusta.
  en: The address written at the bottom of the poster is the one for the right platform.
  es: La dirección escrita al pie del cartel es la de la plataforma correcta.
- Se la tua immagine del profilo non si scarica in fretta, la locandina parte lo stesso invece di far aspettare l'annuncio.
  en: If your profile picture doesn’t download quickly, the poster goes out anyway instead of holding up the announcement.
  es: Si tu imagen de perfil no se descarga rápido, el cartel sale igual en lugar de hacer esperar al anuncio.

- C'è l'editor della locandina: sposti i pezzi trascinandoli, ne aggiungi, cambi caratteri e colori, e vedi il risultato mentre lo fai. Annulla e rifai con Ctrl+Z.
  en: There’s a poster editor: you move the pieces by dragging them, add more, change fonts and colors, and see the result as you go. Undo and redo with Ctrl+Z.
  es: Hay un editor del cartel: mueves las piezas arrastrándolas, añades otras, cambias fuentes y colores, y ves el resultado mientras lo haces. Deshacer y rehacer con Ctrl+Z.
- Quando parte la locandina il messaggio si accorcia: titolo e categoria sono già disegnati dentro, sotto restano il tuo nome e il link.
  en: When the poster goes out, the message gets shorter: title and category are already drawn in, and below it only your name and the link remain.
  es: Cuando sale el cartel el mensaje se acorta: título y categoría ya están dibujados dentro, y debajo quedan tu nombre y el enlace.
- La locandina arriva anche per gli streamer che hai aggiunto alle notifiche: la grafica resta la tua, dentro ci sono il loro nome, il loro titolo e la loro faccia.
  en: The poster also goes out for the streamers you added to notifications: the design stays yours, with their name, their title and their face inside.
  es: El cartel llega también para los streamers que añadiste a las notificaciones: el diseño sigue siendo el tuyo, y dentro están su nombre, su título y su cara.
- Il titolo e la categoria compaiono anche a canale spento: si prendono da quelli del canale, invece di restare vuoti.
  en: Title and category show up even when the channel is offline: they’re taken from the channel’s own, instead of staying empty.
  es: El título y la categoría aparecen también con el canal apagado: se toman de los del canal, en lugar de quedar vacíos.

- «Manda una prova» adesso manda esattamente quello che partirà davvero: se hai acceso la locandina, la prova arriva con la locandina, e te lo dice.
  en: “Send a test” now sends exactly what will really go out: if the poster is on, the test arrives with the poster, and it tells you so.
  es: «Enviar una prueba» ahora envía exactamente lo que saldrá de verdad: si activaste el cartel, la prueba llega con el cartel, y te lo dice.
- La locandina ora si disegna anche in produzione: i caratteri non finivano nel programma pubblicato.
  en: The poster is now drawn in production too: the fonts weren’t making it into the published program.
  es: El cartel ahora se dibuja también en producción: las fuentes no llegaban al programa publicado.
- I due tasti tondi in basso a destra non tremolano più quando ci passi sopra col cursore.
  en: The two round buttons at the bottom right no longer flicker when you hover over them.
  es: Los dos botones redondos de abajo a la derecha ya no parpadean cuando pasas el cursor por encima.

- Nelle notifiche Telegram c'è un riquadro per la locandina: la accendi, scegli fra la grafica di Twitch e quella di Kick, e vedi l'anteprima.
  en: Telegram notifications have a box for the poster: you turn it on, choose between the Twitch and the Kick design, and see the preview.
  es: En las notificaciones de Telegram hay un recuadro para el cartel: lo activas, eliges entre el diseño de Twitch y el de Kick, y ves la vista previa.
- L'anteprima è l'immagine vera, disegnata dal server: quello che vedi è quello che arriva nel gruppo.
  en: The preview is the real image, drawn by the server: what you see is what arrives in the group.
  es: La vista previa es la imagen real, dibujada por el servidor: lo que ves es lo que llega al grupo.

- I suggerimenti che compaiono passando il cursore adesso sono fumetti: contorno spesso, coda che punta alla cosa di cui parlano, scritti a pennarello come il resto del sito.
  en: Hover tips are now comic balloons: a thick outline, a tail pointing at what they’re about, and written in marker like the rest of the site.
  es: Las ayudas que aparecen al pasar el cursor ahora son globos de cómic: contorno grueso, cola que apunta a lo que explican y letra de marcador como el resto del sitio.
- Un tasto su cui tieni il cursore si disegna sopra a quello che ha intorno. Prima poteva capitare che il riquadro accanto gli passasse sopra l'ombra e sembrasse tagliato.
  en: A button you hover over is drawn on top of what’s around it. Before, the box next to it could cast its shadow over it and make it look cut off.
  es: Un botón sobre el que tienes el cursor se dibuja por encima de lo que lo rodea. Antes podía pasar que el recuadro de al lado le echara la sombra encima y pareciera cortado.

- Quando parte la diretta, l'annuncio su Telegram porta con sé una locandina: il tuo nome, il titolo della diretta, il gioco e la tua immagine, su una grafica diversa per Twitch e per Kick.
  en: When your stream starts, the Telegram announcement brings a poster: your name, the stream title, the game and your picture, on a different design for Twitch and for Kick.
  es: Cuando empieza el directo, el anuncio en Telegram lleva un cartel: tu nombre, el título del directo, el juego y tu imagen, con un diseño distinto para Twitch y para Kick.
- Vale per tutte le piattaforme collegate, non solo per Twitch.
  en: It works for every connected platform, not just Twitch.
  es: Vale para todas las plataformas conectadas, no solo para Twitch.
- Se il messaggio è corto diventa la didascalia della foto; se è lungo parte prima la foto e subito dopo il testo intero, che non viene mai tagliato a metà.
  en: If the message is short it becomes the photo caption; if it’s long, the photo goes first and the full text right after, never cut in half.
  es: Si el mensaje es corto se convierte en el pie de la foto; si es largo, sale primero la foto y justo después el texto entero, que nunca se corta por la mitad.
- Se la locandina non si disegna o Telegram la rifiuta, l'annuncio parte lo stesso come prima: chi ti aspetta viene avvisato comunque.
  en: If the poster can’t be drawn or Telegram rejects it, the announcement goes out anyway as before: the people waiting for you still get the alert.
  es: Si el cartel no se dibuja o Telegram lo rechaza, el anuncio sale igual que antes: quien te espera recibe el aviso de todas formas.

## 2026-09-05

- I suggerimenti che compaiono passando il cursore sopra un comando adesso li disegna il sito, col suo tema. Prima erano la scatoletta grigia del browser, che non si può cambiare.
  en: The tips that appear when you hover over a control are now drawn by the site, with its theme. Before, they were the browser’s little gray box, which can’t be changed.
  es: Las ayudas que aparecen al pasar el cursor sobre un control ahora las dibuja el sitio, con su tema. Antes eran la cajita gris del navegador, que no se puede cambiar.
- Compaiono anche arrivandoci col tasto di tabulazione: chi naviga da tastiera prima non li vedeva mai.
  en: They also appear when you reach them with the Tab key: people navigating by keyboard never saw them before.
  es: Aparecen también al llegar con la tecla de tabulación: quien navega con el teclado antes no las veía nunca.

- Il vinile che gira sull'overlay non si blocca più per ricominciare il giro da capo. Succedeva a ogni lettura del brano, e valeva anche per le onde e per il titolo che scorre.
  en: The spinning vinyl on the overlay no longer stops to restart its turn from the beginning. It happened every time the track was read, and the waves and scrolling title did it too.
  es: El vinilo que gira en el overlay ya no se detiene para empezar la vuelta de nuevo. Pasaba cada vez que se leía la canción, y también con las ondas y el título que se desplaza.

- Nel lettore musica «niente onde» adesso le toglie davvero, invece di lasciarle lì ferme. Le due impostazioni che si sovrapponevano sono diventate una sola.
  en: In the music player, “no bars” now really removes them instead of leaving them frozen there. The two settings that overlapped are now one.
  es: En el reproductor de música, «sin ondas» ahora las quita de verdad, en lugar de dejarlas ahí quietas. Los dos ajustes que se superponían ahora son uno solo.
- La copertina pulsa solo quando Spotify ci dice il tempo del brano. Quando non lo dice resta ferma, invece di pulsare a una velocità che non c'entrava niente con la canzone.
  en: The cover art pulses only when Spotify tells us the song’s tempo. When it doesn’t, it stays still instead of pulsing at a speed that had nothing to do with the song.
  es: La portada late solo cuando Spotify nos dice el tempo de la canción. Cuando no lo dice se queda quieta, en lugar de latir a una velocidad que no tenía nada que ver con la canción.
- Il titolo lungo scorre sempre, non più a volte sì e a volte no: si rimisura quando arriva il carattere, quando arriva la copertina e quando cambi la dimensione.
  en: A long title always scrolls now, not just sometimes: it’s measured again when the font arrives, when the cover art arrives and when you change the size.
  es: El título largo se desplaza siempre, ya no a veces sí y a veces no: se vuelve a medir cuando llega la fuente, cuando llega la portada y cuando cambias el tamaño.

- L'accesso con YouTube è pronto ma non ancora aperto: nella vetrina e nella scheda Piattaforme lo trovi in grigio, «in arrivo». Google deve prima approvare il permesso di leggere quale canale sei.
  en: Signing in with YouTube is ready but not open yet: on the showcase and in the Platforms tab you’ll find it grayed out, “coming soon”. Google first has to approve permission to read which channel you are.
  es: El acceso con YouTube está listo pero todavía no abierto: en el escaparate y en la pestaña Plataformas lo ves en gris, «próximamente». Google primero debe aprobar el permiso para leer qué canal eres.
- Se moderi già il canale di qualcun altro puoi chiedere tu l'accesso al suo pannello, senza aspettare che ti mandi un link. Lo trovi nella scheda Stato.
  en: If you already moderate someone else’s channel, you can ask for access to their panel yourself, without waiting for them to send you a link. You’ll find it in the Status tab.
  es: Si ya moderas el canal de otra persona, puedes pedir tú el acceso a su panel sin esperar a que te mande un enlace. Lo encuentras en la pestaña Estado.
- Su Twitch la richiesta arriva allo streamer già confermata: prima di mostrargliela chiediamo a Twitch chi modera quel canale.
  en: On Twitch the request reaches the streamer already confirmed: before showing it to them, we ask Twitch who moderates that channel.
  es: En Twitch la solicitud le llega al streamer ya confirmada: antes de mostrársela le preguntamos a Twitch quién modera ese canal.
- Chi ha il canale vede le richieste in attesa nella scheda Stato e risponde con un tasto. Finché non dice di sì, chi ha chiesto non vede niente e non occupa un posto del piano.
  en: The channel owner sees pending requests in the Status tab and answers with one button. Until they say yes, the person who asked sees nothing and doesn’t take up a spot on the plan.
  es: Quien tiene el canal ve las solicitudes pendientes en la pestaña Estado y responde con un botón. Hasta que no diga que sí, quien pidió no ve nada y no ocupa un lugar del plan.
- L'invito a un moderatore ora si manda anche a chi sta su Kick: scegli la piattaforma e scrivi il nome.
  en: Moderator invites can now go to people on Kick too: pick the platform and type the name.
  es: La invitación a un moderador ahora también se puede enviar a quien está en Kick: eliges la plataforma y escribes el nombre.
- Chi è stato invitato entra dalla sua piattaforma, non per forza da Twitch.
  en: Whoever was invited signs in from their own platform, not necessarily from Twitch.
  es: Quien fue invitado entra desde su plataforma, no necesariamente desde Twitch.

## 2026-09-04

- La chiave API del canale non si conserva più: ne resta solo un'impronta. Si vede una volta sola, quando la generi, e nemmeno noi possiamo rileggerla.
  en: The channel API key is no longer stored: only a fingerprint of it stays. You see it once, when you generate it, and not even we can read it back.
  es: La clave API del canal ya no se guarda: solo queda una huella de ella. Se ve una sola vez, cuando la generas, y ni siquiera nosotros podemos volver a leerla.
- I backup del database sono cifrati: una copia che esce di casa è rumore senza il segreto del server.
  en: Database backups are encrypted: a copy that leaves the house is just noise without the server’s secret.
  es: Las copias de seguridad de la base de datos están cifradas: una copia que sale de casa es ruido sin el secreto del servidor.
- I segreti dei collegamenti (bot Telegram, Spotify, TikTok, 7TV) non stanno più in chiaro nel database: ognuno ha la sua chiave, e quella chiave è a sua volta chiusa a chiave.
  en: Connection secrets (Telegram bot, Spotify, TikTok, 7TV) are no longer stored in plain text in the database: each one has its own key, and that key is locked away in turn.
  es: Los secretos de las conexiones (bot de Telegram, Spotify, TikTok, 7TV) ya no están en claro en la base de datos: cada uno tiene su clave, y esa clave está a su vez bajo llave.
- Ogni segreto è legato al suo posto: preso da un account e messo su un altro non si apre più.
  en: Every secret is tied to its place: taken from one account and put on another, it no longer opens.
  es: Cada secreto está atado a su lugar: tomado de una cuenta y puesto en otra, ya no se abre.
- Nell'Overlay Studio il titolo «Gira il telefono» non copre più l'icona sopra di sé.
  en: In Overlay Studio, the “Turn your phone” title no longer covers the icon above it.
  es: En Overlay Studio, el título «Gira el teléfono» ya no tapa el icono de arriba.
- I tre passi per mettere l'overlay in OBS tornano a leggersi come frasi intere, invece di spezzarsi in due colonne.
  en: The three steps for adding the overlay to OBS read as full sentences again, instead of splitting into two columns.
  es: Los tres pasos para poner el overlay en OBS vuelven a leerse como frases enteras, en lugar de partirse en dos columnas.
- Niente più schermate vuote scorrendo una scheda: alcune carte restavano spente e lasciavano al loro posto un buco alto quanto loro.
  en: No more empty screens while scrolling a tab: some cards stayed switched off and left a hole as tall as they were.
  es: Se acabaron las pantallas vacías al desplazarte por una pestaña: algunas tarjetas se quedaban apagadas y dejaban un hueco de su misma altura.
- Sul telefono il contorno non resta più acceso sull'ultimo tasto premuto: gli effetti del passaggio del mouse ora valgono solo dove un mouse c'è davvero.
  en: On phones the outline no longer stays lit on the last button you tapped: hover effects now apply only where there really is a mouse.
  es: En el teléfono el contorno ya no se queda encendido en el último botón pulsado: los efectos al pasar el mouse ahora valen solo donde hay un mouse de verdad.
- Su telefono le schede Notifiche, Moduli e Avvisi non escono più dallo schermo: il testo si tagliava a metà frase e la pagina scivolava di lato.
  en: On phones the Notifications, Modules and Alerts tabs no longer run off the screen: text was cut off mid-sentence and the page slid sideways.
  es: En el teléfono las pestañas Notificaciones, Módulos y Avisos ya no se salen de la pantalla: el texto se cortaba a media frase y la página se deslizaba de lado.
- La ricerca ha il tema del sito: contorno pieno, filtri a pastiglia e le voci che si sollevano. Prima era rimasta col disegno di prima.
  en: Search now has the site’s theme: a solid outline, pill-shaped filters and results that lift up. It had kept the old design.
  es: La búsqueda tiene el tema del sitio: contorno lleno, filtros en píldora y resultados que se elevan. Se había quedado con el diseño anterior.
- Anche gli elenchi, le schede della libreria, i blocchi della pagina link, i contatori e le spunte hanno il contorno giusto.
  en: Lists, library cards, link page blocks, counters and checkmarks have the right outline too.
  es: Las listas, las fichas de la biblioteca, los bloques de la página de enlaces, los contadores y las casillas también tienen el contorno correcto.
- Il bot legge la tua pagina link mentre risponde: titoli, testi, link, social, conti alla rovescia e soprattutto le FAQ che ci hai scritto tu.
  en: The bot reads your link page while it answers: titles, texts, links, socials, countdowns and above all the FAQs you wrote there.
  es: El bot lee tu página de enlaces mientras responde: títulos, textos, enlaces, redes, cuentas atrás y sobre todo las preguntas frecuentes que escribiste ahí.
- Cambi la pagina e cambia subito quello che sa, senza rifare niente. Se la spegni, smette di usarla.
  en: Change the page and what the bot knows changes right away, with nothing to redo. If you turn the page off, it stops using it.
  es: Cambias la página y cambia enseguida lo que sabe, sin rehacer nada. Si la apagas, deja de usarla.
- Nell'elenco «cosa sa il bot» ora compaiono anche quelle voci, marcate «dalla tua pagina link»: si cambiano sulla pagina, non da lì.
  en: The “What the bot knows” list now shows those entries too, marked “from your link page”: you change them on the page, not there.
  es: En la lista «Lo que sabe el bot» ahora aparecen también esas entradas, marcadas «de tu página de enlaces»: se cambian en la página, no ahí.
- Il manuale del bot e la guida della scheda Conoscenza sono aggiornati: scheda, quando, fissate, quaderno, parole da bloccare e pagina link.
  en: The bot manual and the guide for the Knowledge tab are up to date: profile card, when, pinned, notebook, words to block and link page.
  es: El manual del bot y la guía de la pestaña Conocimiento están al día: ficha, cuándo, fijadas, cuaderno, palabras a bloquear y página de enlaces.
- I contorni non vengono più tagliati: dentro le schede ogni bottone aveva l'ombra rasata sui quattro lati, e nelle colonne che scorrono il bordo spariva di lato.
  en: Outlines no longer get clipped: inside tabs every button had its shadow shaved off on all four sides, and in scrolling columns the edge vanished at the side.
  es: Los contornos ya no se recortan: dentro de las pestañas cada botón tenía la sombra rasurada por los cuatro lados, y en las columnas que se desplazan el borde desaparecía de lado.
- Sul tema chiaro tornano le ombre piene che mancavano: una riga di stile sbagliata le spegneva tutte, mentre sul tema scuro si sono sempre viste.
  en: The solid shadows that were missing are back in the light theme: one wrong style line turned them all off, while in the dark theme they always showed.
  es: En el tema claro vuelven las sombras llenas que faltaban: una línea de estilo equivocada las apagaba todas, mientras que en el tema oscuro siempre se vieron.
- Nella scheda puoi elencare le parole che il bot non deve mai scrivere (il cognome, la via, il nome della scuola): se una finisce in una risposta, il bot non la manda.
  en: In your profile card you can list words the bot must never write (your last name, your street, your school’s name): if one ends up in a reply, the bot doesn’t send it.
  es: En la ficha puedes enumerar las palabras que el bot nunca debe escribir (tu apellido, tu calle, el nombre de tu escuela): si una acaba en una respuesta, el bot no la envía.
- La scheda non parte più vuota: quando il bot rilegge il tuo profilo riempie chi sei, gli orari e dove ti trovano, senza toccare quello che hai scritto tu.
  en: The profile card no longer starts empty: when the bot rereads your profile it fills in who you are, your schedule and where to find you, without touching what you wrote.
  es: La ficha ya no empieza vacía: cuando el bot vuelve a leer tu perfil rellena quién eres, los horarios y dónde encontrarte, sin tocar lo que escribiste tú.
- Nella scheda Conoscenza puoi compilare la tua scheda: chi sei, cosa fai in diretta, gli orari, dove ti trovano, come deve chiamarti e cosa non deve dire di te.
  en: In the Knowledge tab you can fill in your profile card: who you are, what you do on stream, your schedule, where to find you, what to call you and what not to say about you.
  es: En la pestaña Conocimiento puedes completar tu ficha: quién eres, qué haces en directo, los horarios, dónde encontrarte, cómo debe llamarte y qué no debe decir de ti.
- Il bot sceglie le voci di conoscenza più vicine alla domanda, non le ultime che hai scritto. Puoi scriverne quante vuoi.
  en: The bot picks the knowledge entries closest to the question, not the last ones you wrote. You can write as many as you like.
  es: El bot elige las entradas de conocimiento más cercanas a la pregunta, no las últimas que escribiste. Puedes escribir tantas como quieras.
- Ogni voce può valere sempre, solo quando sei in diretta o solo quando sei offline. Puoi anche fissarla, così il bot ce l'ha davanti in ogni caso.
  en: Each entry can apply always, only when you’re live or only when you’re offline. You can also pin it, so the bot has it in front of it no matter what.
  es: Cada entrada puede valer siempre, solo cuando estás en directo o solo cuando estás desconectado. También puedes fijarla, así el bot la tiene delante en cualquier caso.
- Le frasi che scrivi in Personalità ora arrivano al bot come esempio del tuo modo di parlare. Prima restavano lì.
  en: The phrases you write in Personality now reach the bot as examples of how you talk. Before, they just sat there.
  es: Las frases que escribes en Personalidad ahora le llegan al bot como ejemplo de tu forma de hablar. Antes se quedaban ahí.
- Nel quaderno del bot scrivi come deve rispondere, e vedi anche quello che gli è già stato insegnato.
  en: In the bot’s notebook you write how it should answer, and you also see what it has already been taught.
  es: En el cuaderno del bot escribes cómo debe responder, y ves también lo que ya le han enseñado.
- Nella dashboard i menù a tendina restano in riga con i bottoni accanto, invece di andare a capo da soli.
  en: In the dashboard, dropdown menus stay in line with the buttons next to them instead of wrapping onto a new line by themselves.
  es: En el panel, los menús desplegables se quedan en línea con los botones de al lado, en lugar de saltar solos a otra línea.
- In chat pubblica risponde il bot del tuo canale: non si ricorda degli utenti e non parla di sé.
  en: In public chat, your channel’s bot is the one answering: it doesn’t remember users and doesn’t talk about itself.
  es: En el chat público responde el bot de tu canal: no recuerda a los usuarios y no habla de sí mismo.
- Le risposte salvate non escono più sempre uguali: il bot le riformula. Se contengono un link restano identiche.
  en: Saved answers no longer come out the same every time: the bot rephrases them. If they contain a link, they stay exactly as written.
  es: Las respuestas guardadas ya no salen siempre iguales: el bot las reformula. Si contienen un enlace, se quedan idénticas.
- Attorno a un video o a una musica incorporata non si vedono più gli spicchi vuoti negli angoli: li riempie il colore del bordo, così sembrano cornice.
  en: Around an embedded video or music player, the empty wedges in the corners are gone: the border color fills them, so they look like a frame.
  es: Alrededor de un video o una música incrustados ya no se ven huecos vacíos en las esquinas: los rellena el color del borde, así parecen un marco.
- Puoi scegliere il colore dietro al riquadro, per intonarlo a quello che si vede dentro al contenuto.
  en: You can pick the color behind the box, to match it to what shows inside the content.
  es: Puedes elegir el color detrás del recuadro, para combinarlo con lo que se ve dentro del contenido.
- I riquadri di video, musica e pagine incorporate, la copertina e i bottoni dell'informativa hanno lo stesso bordo e la stessa ombra del resto della pagina: prima avevano un filo sottile che non cambiava mai col tema.
  en: Boxes for embedded video, music and pages, the cover and the notice buttons have the same border and shadow as the rest of the page: before, they had a thin line that never changed with the theme.
  es: Los recuadros de video, música y páginas incrustadas, la portada y los botones del aviso tienen el mismo borde y la misma sombra que el resto de la página: antes tenían una línea fina que nunca cambiaba con el tema.
- La scritta che scorre è tornata a scorrere: si era fermata perché due cose diverse avevano lo stesso nome dentro al foglio di stile.
  en: The scrolling text scrolls again: it had stopped because two different things had the same name inside the style sheet.
  es: El texto que se desplaza vuelve a desplazarse: se había detenido porque dos cosas distintas tenían el mismo nombre en la hoja de estilo.
- La sua velocità funziona per la prima volta: «lenta», «media» e «veloce» non arrivavano mai alla pagina, andavano tutte alla stessa andatura.
  en: Its speed works for the first time: “Slow”, “Medium” and “Fast” never reached the page, and all ran at the same pace.
  es: Su velocidad funciona por primera vez: «Lenta», «Media» y «Rápida» nunca llegaban a la página, y todas iban al mismo ritmo.
- L'editor della pagina link è a tre zone come il banco dell'overlay: i pezzi a sinistra, l'anteprima al centro, i comandi del pezzo scelto a destra.
  en: The link page editor has three areas like the overlay workbench: the blocks on the left, the preview in the middle, the controls for the chosen block on the right.
  es: El editor de la página de enlaces tiene tres zonas como el banco del overlay: las piezas a la izquierda, la vista previa en el centro y los controles de la pieza elegida a la derecha.
- Scegli un pezzo (o cliccalo nell'anteprima) e i suoi comandi compaiono a destra, con scritto sopra di quale pezzo sono.
  en: Pick a block (or click it in the preview) and its controls appear on the right, labeled with which block they belong to.
  es: Elige una pieza (o haz clic en ella en la vista previa) y sus controles aparecen a la derecha, con el nombre de la pieza arriba.
- Il tutorial della pagina link parte chiuso e sta in fondo: aperto si mangiava mezza colonna e la lista dei pezzi non si vedeva.
  en: The link page tutorial starts collapsed and sits at the bottom: open, it ate half a column and you couldn’t see the list of blocks.
  es: El tutorial de la página de enlaces empieza cerrado y está al final: abierto se comía media columna y no se veía la lista de piezas.
- I pezzi della pagina link non sono più tutti spalancati insieme: una riga per pezzo, che si apre una alla volta e resta aperta anche se lo sposti o lo duplichi.
  en: Link page blocks are no longer all wide open at once: one row per block, opening one at a time and staying open even if you move or duplicate it.
  es: Las piezas de la página de enlaces ya no están todas abiertas a la vez: una fila por pieza, que se abre de una en una y sigue abierta aunque la muevas o la dupliques.
- Nel tema scuro il contorno disegnato si vede: era nero su nero, quindi non c'era, e restavano solo gli aloni rosa.
  en: In the dark theme the hand-drawn outline shows: it was black on black, so it wasn’t there, and only the pink glows were left.
  es: En el tema oscuro se ve el contorno dibujado: era negro sobre negro, así que no estaba, y solo quedaban los halos rosas.
- La barra in basso, la lente della ricerca e le icone parlano la stessa lingua del resto: contorno disegnato e ombra a timbro.
  en: The bottom bar, the search magnifier and the icons speak the same language as everything else: hand-drawn outline and stamp shadow.
  es: La barra de abajo, la lupa de la búsqueda y los iconos hablan el mismo idioma que el resto: contorno dibujado y sombra de sello.
- La barra in basso è opaca: su alcuni telefoni il testo della pagina si leggeva attraverso.
  en: The bottom bar is opaque: on some phones you could read the page text through it.
  es: La barra de abajo es opaca: en algunos teléfonos el texto de la página se leía a través.
- Le pagine link pubblicate non portano più i commenti del nostro codice: chi apriva gli strumenti del browser su una pagina qualsiasi ne trovava trentasette.
  en: Published link pages no longer carry the comments from our code: anyone opening the browser tools on any page found thirty-seven of them.
  es: Las páginas de enlaces publicadas ya no llevan los comentarios de nuestro código: quien abría las herramientas del navegador en cualquier página encontraba treinta y siete.
- La pagina link ora si allarga su tutto lo schermo come il banco dell'overlay: prima restava dentro una colonna da mille pixel e l'anteprima era piccola.
  en: The link page now spreads across the whole screen like the overlay workbench: before, it stayed inside a thousand-pixel column and the preview was small.
  es: La página de enlaces ahora ocupa toda la pantalla como el banco del overlay: antes se quedaba dentro de una columna de mil píxeles y la vista previa era pequeña.
- I titoli delle sezioni non sporgono più sopra la carta, e la freccetta che le apre è tornata una punta invece di un rombo.
  en: Section titles no longer stick out above the card, and the little arrow that opens them is a point again instead of a diamond.
  es: Los títulos de las secciones ya no sobresalen por encima de la tarjeta, y la flechita que las abre vuelve a ser una punta en lugar de un rombo.
- La pagina link ha molte più cose da cambiare: carattere dei titoli separato, maiuscolo, interlinea, aria fra i pezzi, colore del testo dei bottoni e spessore del bordo.
  en: The link page has many more things to change: a separate font for titles, uppercase, line spacing, room between blocks, button text color and border thickness.
  es: La página de enlaces tiene muchas más cosas para cambiar: fuente de títulos aparte, mayúsculas, interlineado, aire entre piezas, color del texto de los botones y grosor del borde.
- C'è una scheda «CSS» dove scrivere il tuo: arriva per ultimo, quindi vince su tutto il resto.
  en: There’s a “CSS” tab where you can write your own: it comes last, so it wins over everything else.
  es: Hay una pestaña «CSS» donde escribir el tuyo: llega al final, así que gana sobre todo lo demás.
- La pagina link: l'aspetto non è più una colonna sola da ventidue voci, ma sei schede (Temi, Impianto, Scrittura, Colori, Bottoni, Modi) con i campi affiancati.
  en: The link page look is no longer a single column of twenty-two settings, but six tabs (Themes, Layout, Type, Colors, Buttons, Behavior) with the fields side by side.
  es: El aspecto de la página de enlaces ya no es una sola columna de veintidós opciones, sino seis pestañas (Temas, Estructura, Tipografía, Colores, Botones, Modos) con los campos lado a lado.
- L'anteprima della pagina link è passata a sinistra, con i comandi a destra: si legge come il banco dell'overlay.
  en: The link page preview moved to the left, with the controls on the right: it reads like the overlay workbench.
  es: La vista previa de la página de enlaces pasó a la izquierda, con los controles a la derecha: se lee como el banco del overlay.
- Puoi cambiare la grandezza del testo della pagina link (80–130%) e il suo spessore: leggero, medio o marcato. Prima era grassetto e basta.
  en: You can change the link page’s text size (80–130%) and weight: light, medium or bold. Before, it was bold and nothing else.
  es: Puedes cambiar el tamaño del texto de la página de enlaces (80–130%) y su grosor: ligero, medio o marcado. Antes era negrita y punto.
- Il puntatore disegnato adesso resta scelto: lo salvavi e alla ricarica tornava indietro da solo.
  en: The hand-drawn pointer now stays selected: you saved it and on reload it switched back by itself.
  es: El puntero dibujado ahora se queda elegido: lo guardabas y al recargar volvía atrás solo.
- Il titolo della home usa gli stessi due colori del resto della pagina: le parole nel colore del testo, quelle in risalto nel rosa del marchio. Prima aveva un rosa tutto suo che al buio restava scuro come il fondo.
  en: The home page title uses the same two colors as the rest of the page: words in the text color, highlighted ones in the brand pink. Before, it had a pink of its own that stayed as dark as the background at night.
  es: El título de la portada usa los mismos dos colores que el resto de la página: las palabras en el color del texto y las destacadas en el rosa de la marca. Antes tenía un rosa propio que de noche era oscuro como el fondo.
- I bottoni scelti e quelli rossi hanno di nuovo il loro contorno: il bordo era dello stesso colore del riempimento, quindi spariva dentro, e restava solo l'ombra su due lati: sembravano ritagliati male.
  en: Selected and red buttons have their outline back: the border was the same color as the fill, so it vanished into it, leaving only a two-sided shadow that looked badly cut out.
  es: Los botones elegidos y los rojos vuelven a tener su contorno: el borde era del mismo color que el relleno, así que desaparecía dentro, y solo quedaba la sombra en dos lados, como mal recortados.
- I riquadri «ultimo follower» e «ultimo sub» prendono la veste come tutto il resto: prima quei bottoni non facevano niente e le due etichette restavano com'erano mentre l'overlay cambiava tema.
  en: The “Latest follower” and “Latest sub” boxes take on the look like everything else: before, those buttons did nothing and the two labels stayed the same while the overlay changed theme.
  es: Los recuadros «Último seguidor» y «Último sub» toman el aspecto como todo lo demás: antes esos botones no hacían nada y las dos etiquetas seguían igual mientras el overlay cambiaba de tema.
- «a tutto l'overlay» adesso li prende davvero tutti: prima saltava quei due, il conto alla rovescia e i contatori.
  en: “To the whole overlay” now really applies to all of them: before, it skipped those two, the countdown and the counters.
  es: «A todo el overlay» ahora sí los incluye a todos: antes se saltaba esos dos, la cuenta atrás y los contadores.
- Ai due riquadri puoi scegliere forma, materia e cornice, come agli altri pezzi.
  en: For the two boxes you can pick shape, material and frame, like the other blocks.
  es: En los dos recuadros puedes elegir forma, materia y marco, como en las demás piezas.
- L'anteprima dei due riquadri mostra quello che va davvero in onda: prima ne disegnava uno e in diretta ne arrivava un altro.
  en: The preview of the two boxes shows what really goes on air: before, it drew one and a different one arrived on stream.
  es: La vista previa de los dos recuadros muestra lo que sale de verdad al aire: antes dibujaba uno y en directo llegaba otro.
- L'alone dell'alert e quello della materia neon si accendono: c'erano da sempre e non si erano mai visti.
  en: The alert’s glow and the neon material’s glow light up: they’d always been there and had never shown.
  es: El halo de la alerta y el de la materia neón se encienden: estaban desde siempre y nunca se habían visto.
- Con la veste manga l'ombra è netta invece che sfocata, come un secondo segno d'inchiostro.
  en: With the manga look the shadow is sharp instead of blurred, like a second ink stroke.
  es: Con el aspecto manga la sombra es nítida en lugar de difuminada, como un segundo trazo de tinta.
- Il sito era irraggiungibile: la configurazione del guardiano d'ingresso non era valida e lui, per questo, non si avviava. Rimessa a posto e verificata col programma vero prima di spingerla.
  en: The site was unreachable: the gatekeeper’s configuration wasn’t valid, so it wouldn’t start. It’s fixed and was checked with the real program before going out.
  es: El sitio no se podía alcanzar: la configuración del guardián de entrada no era válida y por eso no arrancaba. Quedó arreglada y probada con el programa real antes de publicarla.
- Un elemento con la Dimensione cambiata arriva davvero al bordo dello schermo: rimpicciolito si piantava prima e sembrava bloccato lì, ingrandito usciva dalla tela.
  en: An element with a changed Size really reaches the edge of the screen: shrunk, it used to stop short and seem stuck there, and enlarged it went off the canvas.
  es: Un elemento con el Tamaño cambiado llega de verdad al borde de la pantalla: reducido se frenaba antes y parecía atascado, agrandado se salía del lienzo.
- Segue il dito com'è giusto mentre lo trascini, a qualunque Dimensione.
  en: It follows your finger properly while you drag it, at any Size.
  es: Sigue al dedo como debe mientras lo arrastras, con cualquier Tamaño.
- Le immagini e i video dei comandi finiscono in diretta dove li hai messi nell'anteprima, anche quando li rimpicciolisci.
  en: Command images and videos end up on stream where you placed them in the preview, even when you shrink them.
  es: Las imágenes y los videos de los comandos acaban en directo donde los pusiste en la vista previa, incluso cuando los reduces.
- Il player non si strizza più a seconda di dove lo metti: posato al centro o a destra si stringeva, e il titolo finiva tagliato. Ora è largo quanto gli serve, ovunque lo porti.
  en: The player no longer squeezes depending on where you put it: set in the middle or on the right it narrowed, and the title got cut off. Now it’s as wide as it needs to be, wherever you move it.
  es: El reproductor ya no se encoge según dónde lo pongas: en el centro o a la derecha se estrechaba y el título quedaba cortado. Ahora es tan ancho como necesita, lo pongas donde lo pongas.
- Il player è cresciuto: le misure partono da dove prima finivano, e c'è la misura «enorme».
  en: The player got bigger: the sizes start where they used to end, and there’s a “Huge” size.
  es: El reproductor creció: las medidas empiezan donde antes terminaban, y está la medida «Enorme».
- «Enorme» c'è per tutti i widget, non solo per la chat: player, obiettivi, ultimo follower, ultimo sub, contatori.
  en: “Huge” is there for every widget, not just chat: player, goals, latest follower, latest sub, counters.
  es: «Enorme» está para todos los widgets, no solo para el chat: reproductor, objetivos, último seguidor, último sub, contadores.
- Il player ha i temi, e un tema prende la forma dell'oggetto vero. Cassetta: titolo e artista sull'etichetta, sotto la finestrella con le due bobine che girano.
  en: The player has themes, and a theme takes the shape of the real object. Cassette: title and artist on the label, and below it the little window with two spinning reels.
  es: El reproductor tiene temas, y un tema toma la forma del objeto real. Casete: título y artista en la etiqueta, y debajo la ventanita con los dos carretes que giran.
- Vinile: il disco esce dalla busta e gira, con i solchi e l'etichetta al centro.
  en: Vinyl: the record slides out of its sleeve and spins, with grooves and the label in the middle.
  es: Vinilo: el disco sale de la funda y gira, con los surcos y la etiqueta en el centro.
- Terminale: mono, prompt e cursore che lampeggia. Manga: retino, contorno d'inchiostro e il titolo in lettering.
  en: Terminal: monospace, a prompt and a blinking cursor. Manga: halftone, ink outline and the title in lettering.
  es: Terminal: monoespaciada, prompt y cursor que parpadea. Manga: trama, contorno de tinta y el título en lettering.
- Ha il corpo: **slim** se lo vuoi sottile, **cicciotto** se lo vuoi generoso. È un asse a parte dalla dimensione: uno cambia le proporzioni, l'altro la scala.
  en: It has a build: **slim** if you want it thin, **chunky** if you want it generous. It’s a separate axis from size: one changes the proportions, the other the scale.
  es: Tiene cuerpo: **slim** si lo quieres delgado, **gordito** si lo quieres generoso. Es un eje aparte del tamaño: uno cambia las proporciones y el otro la escala.
- Le onde ballano quanto è carico il brano: una ballata si muove piano, un pezzo tirato spinge. Lo dice Spotify, non lo inventiamo noi.
  en: The waves dance as hard as the song does: a ballad moves gently, an upbeat track pushes. Spotify says so, we don’t make it up.
  es: Las ondas bailan según la energía de la canción: una balada se mueve despacio, un tema intenso empuja. Lo dice Spotify, no lo inventamos nosotros.
- Un titolo lungo non allarga più il player a mezzo schermo: la colonna del testo ha il suo tetto e il titolo scorre, come deve.
  en: A long title no longer stretches the player across half the screen: the text column has its own cap and the title scrolls, as it should.
  es: Un título largo ya no estira el reproductor a media pantalla: la columna del texto tiene su tope y el título se desplaza, como debe.
- Quel tetto lo scegli tu: «Larghezza del testo» dice quanto può allargarsi prima che il titolo si metta a scorrere. A zero decide il corpo.
  en: You choose that cap: “Text width” says how far it can grow before the title starts scrolling. At zero, the build decides.
  es: Ese tope lo eliges tú: «Ancho del texto» dice cuánto puede crecer antes de que el título empiece a desplazarse. En cero decide el cuerpo.
- «Parti da quanti ne ho adesso» adesso è una spunta che resta, non un tasto da premere ogni volta. Il numero lo tengo allineato io a quello vero di Twitch.
  en: “Start from how many I have now” is now a checkbox that stays, not a button to press every time. I keep the number in line with Twitch’s real one.
  es: «Empieza desde cuántos tengo ahora» ahora es una casilla que se queda, no un botón que pulsar cada vez. El número lo mantengo alineado con el real de Twitch.
- La Plancia è disegnata come il resto del sito: contorno d'inchiostro, angoli tirati a mano, nomi in lettering.
  en: The Deck is drawn like the rest of the site: ink outline, hand-drawn corners, names in lettering.
  es: La Consola está dibujada como el resto del sitio: contorno de tinta, esquinas hechas a mano, nombres en lettering.
- Quando scorri fra le sezioni partono le linee di concentrazione dalla scheda che stai guardando, come in una vignetta.
  en: When you scroll between sections, focus lines burst from the tab you’re looking at, like in a comic panel.
  es: Cuando te desplazas entre secciones salen líneas de concentración desde la pestaña que estás mirando, como en una viñeta.
- Il tratto disegnato adesso arriva ovunque: interruttori, campi, cartellini e tutti i pulsantini hanno il contorno d'inchiostro e gli angoli tirati a mano.
  en: The hand-drawn stroke now reaches everywhere: switches, fields, tags and all the little buttons have the ink outline and hand-drawn corners.
  es: El trazo dibujado ahora llega a todas partes: interruptores, campos, etiquetas y todos los botoncitos tienen el contorno de tinta y las esquinas hechas a mano.
- Gli interruttori sono disegnati anche loro: contorno, pallina con il suo bordo, e lo scatto a scatti invece che scivolato.
  en: Switches are hand-drawn too: outline, a knob with its own border, and a snappy click instead of a slide.
  es: Los interruptores también están dibujados: contorno, bolita con su borde, y un salto seco en lugar de deslizarse.
- Le schede sono vignette: angoli quadri, contorno spesso e il titolo in una fascia d'inchiostro in alto, come la didascalia di una tavola.
  en: Tabs are comic panels: square corners, a thick outline and the title in an ink band at the top, like a caption on a page.
  es: Las pestañas son viñetas: esquinas rectas, contorno grueso y el título en una franja de tinta arriba, como el texto de apoyo de una página.
- Il grigio pieno è sparito: le superfici secondarie sono a retino, come il mezzotono stampato.
  en: Flat gray is gone: secondary surfaces use halftone, like printed screentone.
  es: El gris liso desapareció: las superficies secundarias van con trama, como el medio tono impreso.
- Il tratto ha una gerarchia: la vignetta è più spessa del comando, il comando più del dettaglio. È così che si legge la profondità.
  en: The stroke has a hierarchy: the panel is thicker than the control, the control thicker than the detail. That’s how depth reads.
  es: El trazo tiene jerarquía: la viñeta es más gruesa que el control, el control más que el detalle. Así se lee la profundidad.
- I pulsanti sono a tinta piatta, senza sfumature: in una tavola il colore è pieno o non c'è.
  en: Buttons are flat color, with no gradients: on a comic page, color is either solid or not there at all.
  es: Los botones son de color plano, sin degradados: en una página de cómic el color es lleno o no está.
- Quando arrivi con la tastiera su un comando si vede subito dove sei: cornice d'accento netta, senza niente che copra quello che hai intorno.
  en: When you reach a control with the keyboard, you see right away where you are: a crisp accent frame, with nothing covering what’s around it.
  es: Cuando llegas a un control con el teclado se ve enseguida dónde estás: un marco de acento nítido, sin nada que tape lo que hay alrededor.
- Il tema scuro non è più bianco e nero: il fondo tira al prugna e la carta al rosa, come i colori del logo. Anche di notte è la stessa pagina stampata.
  en: The dark theme is no longer black and white: the background leans plum and the paper pink, like the logo’s colors. Even at night it’s the same printed page.
  es: El tema oscuro ya no es blanco y negro: el fondo tira a ciruela y el papel a rosa, como los colores del logo. También de noche es la misma página impresa.
- Il titolo di una scheda è una targhetta nell'angolo, con la freccetta dentro: si legge come la didascalia di una vignetta.
  en: A tab’s title is a little plate in the corner, with the arrow inside: it reads like a comic panel caption.
  es: El título de una pestaña es una plaquita en la esquina, con la flechita dentro: se lee como el texto de una viñeta.
- Il sito scarica il 16% in meno: quello che arriva al browser è compresso.
  en: The site downloads 16% less: what reaches the browser is compressed.
  es: El sitio descarga un 16% menos: lo que llega al navegador va comprimido.
- L'anteprima che compare quando incolli un link di SocialBot è ridisegnata come il sito: lettering, retino e targhetta d'inchiostro.
  en: The preview that appears when you paste a SocialBot link is redrawn like the site: lettering, halftone and an ink plate.
  es: La vista previa que aparece cuando pegas un enlace de SocialBot está redibujada como el sitio: lettering, trama y plaquita de tinta.
- La pagina delle novità torna a mostrare le novità: era vuota, e con lei l'elenco nel pannello.
  en: The What’s new page shows the news again: it was empty, and so was the list in the panel.
  es: La página de novedades vuelve a mostrar las novedades: estaba vacía, y con ella la lista del panel.
- I titoli grandi sono contornati come le lettere del logo: pieno colorato dentro, tratto nero attorno.
  en: Big titles are outlined like the logo’s letters: solid color inside, black stroke around.
  es: Los títulos grandes tienen contorno como las letras del logo: relleno de color dentro y trazo negro alrededor.
- La vetrina si apre a scaglioni, un pezzo alla volta, con lo scatto dell'animazione giapponese invece della dissolvenza sfocata.
  en: The showcase opens in stages, one piece at a time, with the snap of Japanese animation instead of a blurry fade.
  es: El escaparate se abre por partes, una pieza a la vez, con el salto de la animación japonesa en lugar del fundido borroso.
- Anche il cambio di sezione ha perso la sfocatura: adesso è uno stacco netto, come si passa da una vignetta all'altra.
  en: Switching sections has lost the blur too: now it’s a clean cut, like going from one comic panel to the next.
  es: El cambio de sección también perdió el desenfoque: ahora es un corte seco, como pasar de una viñeta a otra.
- L'avviso di errore arriva con la sua scossa: si capisce che qualcosa è andato storto anche solo da come si muove.
  en: The error notice arrives with its own jolt: you can tell something went wrong just from the way it moves.
  es: El aviso de error llega con su sacudida: se entiende que algo salió mal solo por cómo se mueve.
- Il marchio in alto trema un attimo quando ci passi sopra, come una cosa disegnata a mano.
  en: The brand at the top wobbles for a moment when you hover over it, like something drawn by hand.
  es: La marca de arriba tiembla un instante cuando pasas por encima, como algo dibujado a mano.
- Di notte si legge: il contorno nero spariva nel fondo scuro, ora ha il filo di carta attorno come nelle tavole stampate.
  en: It’s readable at night: the black outline disappeared into the dark background, and now it has a thin paper edge around it like on printed pages.
  es: De noche se lee: el contorno negro desaparecía en el fondo oscuro, y ahora tiene un filo de papel alrededor como en las páginas impresas.
- Le linee di concentrazione dietro il titolo si sono calmate: erano un fondale che copriva tutto, adesso convergono sul titolo e gli lasciano aria attorno.
  en: The focus lines behind the title have calmed down: they were a backdrop covering everything, and now they converge on the title and leave it room to breathe.
  es: Las líneas de concentración detrás del título se calmaron: eran un telón que lo tapaba todo, y ahora convergen en el título y le dejan aire alrededor.
- Il titolo grande ha il pieno del marchio, lo stesso della «b» di bot, dentro il contorno: prima era una parete di colore piatto e su telefono le lettere si gonfiavano fino a chiudersi.
  en: The big title has the brand’s fill, the same as the “b” in bot, inside the outline: before, it was a wall of flat color, and on phones the letters swelled until they closed up.
  es: El título grande tiene el relleno de la marca, el mismo de la «b» de bot, dentro del contorno: antes era una pared de color plano, y en el teléfono las letras se hinchaban hasta cerrarse.
- La home non si ricompone più sotto gli occhi mentre carica: arriva già fatta, e non balla più.
  en: The home page no longer rearranges itself before your eyes while it loads: it arrives already built, and stops jumping around.
  es: La portada ya no se recompone ante tus ojos mientras carga: llega ya hecha, y no se mueve más.
- È la stessa per tutti: prima chi cercava su Google trovava una pagina scritta a parte, solo in italiano, diversa da quella che poi si apriva davvero.
  en: It’s the same for everyone: before, people searching on Google found a separately written page, only in Italian, different from the one that actually opened.
  es: Es la misma para todos: antes quien buscaba en Google encontraba una página escrita aparte, solo en italiano, distinta de la que luego se abría de verdad.
- Le tre lingue sono diventate indirizzi veri: cambiando lingua l'indirizzo cambia con te, e lo puoi salvare o mandare a qualcuno.
  en: The three languages are now real addresses: when you switch language the address changes with you, and you can save it or send it to someone.
  es: Los tres idiomas son ahora direcciones reales: al cambiar de idioma la dirección cambia contigo, y puedes guardarla o mandársela a alguien.
- Nell'Overlay Studio la veste si sceglie sempre, non solo quando crei un overlay: in cima a ogni barra ci sono le nove vesti, e sotto cambi quello che vuoi.
  en: In Overlay Studio you can always pick the look, not just when you create an overlay: the nine looks sit at the top of every bar, and below you change whatever you like.
  es: En Overlay Studio el aspecto se elige siempre, no solo cuando creas un overlay: arriba de cada barra están los nueve aspectos, y debajo cambias lo que quieras.
- «A tutto l'overlay» le applica in un colpo a tutti gli elementi, invece di rifare le stesse undici scelte per alert, chat e ogni widget.
  en: “To the whole overlay” applies them to every element in one go, instead of redoing the same eleven choices for alerts, chat and each widget.
  es: «A todo el overlay» los aplica de una vez a todos los elementos, en lugar de repetir las mismas once elecciones para alertas, chat y cada widget.
- Adesso una veste veste davvero tutto: prima sceglievi Manga e la chat restava a metà, gli obiettivi e il player non se ne accorgevano nemmeno.
  en: A look now really dresses everything: before, you picked Manga and the chat stayed halfway, while goals and the player didn’t even notice.
  es: Ahora un aspecto viste de verdad todo: antes elegías Manga y el chat se quedaba a medias, y los objetivos y el reproductor ni se enteraban.
- Il player segue la veste: «Nastro» lo fa diventare una cassetta, «Terminale» un terminale, «Manga» il manga.
  en: The player follows the look: “Ribbon” turns it into a cassette, “Terminal” into a terminal, “Manga” into manga.
  es: El reproductor sigue el aspecto: «Cinta» lo convierte en un casete, «Terminal» en una terminal, «Manga» en manga.
- Il manga adesso c'è dappertutto: overlay, pagina link (in chiaro e di notte) e grafiche social.
  en: Manga is now everywhere: the overlay, the link page (light and at night) and social graphics.
  es: El manga ahora está en todas partes: overlay, página de enlaces (en claro y de noche) y gráficas sociales.
- La pagina link in manga è carta e inchiostro davvero: contorni neri, ombra piena spostata, titoli a pennarello.
  en: The manga link page is real paper and ink: black outlines, a solid offset shadow, titles in marker.
  es: La página de enlaces en manga es papel y tinta de verdad: contornos negros, sombra llena desplazada, títulos a marcador.
- Il carattere a pennarello lo scarica solo chi sceglie quel tema: le altre pagine link restano leggere come prima.
  en: The marker font is only downloaded by people who pick that theme: the other link pages stay as light as before.
  es: La fuente de marcador solo la descarga quien elige ese tema: las demás páginas de enlaces siguen igual de ligeras.
- L'avatar segue il tema: prima aveva un alone sfumato suo che stonava su una pagina disegnata.
  en: The avatar follows the theme: before, it had a soft glow of its own that clashed on a hand-drawn page.
  es: El avatar sigue el tema: antes tenía un halo difuminado propio que desentonaba en una página dibujada.
- Nel riquadro che chiede il consenso, «Dettagli» finiva da solo schiacciato nell'angolo in basso a destra e sembrava caduto fuori: ora sta dentro la frase che spiega, e i due pulsanti si dividono la riga.
  en: In the consent box, “Details” ended up alone, squeezed into the bottom right corner, as if it had fallen out: now it sits inside the sentence that explains, and the two buttons share the row.
  es: En el recuadro que pide el consentimiento, «Detalles» quedaba solo, aplastado en la esquina de abajo a la derecha, como caído: ahora está dentro de la frase que explica, y los dos botones comparten la fila.
- Il tema Manga adesso è disegnato davvero: retino stampato sulla carta, contorni spessi coi pieni dentro, e di notte le linee di concentrazione che convergono sul tuo nome.
  en: The Manga theme is now really drawn: halftone printed on the paper, thick outlines with solid fills, and at night focus lines converging on your name.
  es: El tema Manga ahora está dibujado de verdad: trama impresa sobre el papel, contornos gruesos con rellenos dentro y, de noche, líneas de concentración que convergen en tu nombre.
- Puoi accendere un puntatore del mouse disegnato coi colori del tuo tema: una penna, e una stella su quello che si può premere. Su telefono non cambia niente.
  en: You can turn on a hand-drawn mouse pointer in your theme’s colors: a pen, and a star over things you can press. Nothing changes on phones.
  es: Puedes activar un puntero del mouse dibujado con los colores de tu tema: una pluma, y una estrella sobre lo que se puede pulsar. En el teléfono no cambia nada.
- Chi visita la tua pagina può cambiare idea sui contenuti di altri siti: prima la scelta era per sempre e il riquadro non tornava più. Ora nel piede c'è «Contenuti di altri siti» che lo riapre.
  en: Visitors to your page can change their mind about content from other sites: before, the choice was forever and the box never came back. Now “Content from other sites” in the footer opens it again.
  es: Quien visita tu página puede cambiar de idea sobre el contenido de otros sitios: antes la elección era para siempre. Ahora en el pie está «Contenido de otros sitios», que vuelve a abrir el recuadro.
- Se dice di no dopo aver detto di sì, il no vale davvero: la pagina si ricarica, così da quei siti non parte più niente.
  en: If they say no after saying yes, the no really counts: the page reloads, so nothing loads from those sites anymore.
  es: Si dice que no después de haber dicho que sí, el no vale de verdad: la página se recarga, así que de esos sitios ya no se carga nada.
- Sulla pagina link online non funzionava niente di quello che si clicca: il riquadro del consenso non compariva, «Carica il contenuto» non rispondeva, il conto alla rovescia stava fermo. Ora funziona.
  en: Nothing clickable worked on the live link page: the consent box didn’t appear, “Load the content” didn’t respond, the countdown stood still. Now it works.
  es: En la página de enlaces publicada no funcionaba nada de lo que se pulsa: el recuadro del consentimiento no aparecía, «Cargar el contenido» no respondía y la cuenta atrás estaba parada. Ahora funciona.
- Nell'interfaccia non ci sono più emoji di sistema: dove dicevano qualcosa («bloccato», «animato», «in attesa») ora c'è il segno disegnato, con lo stesso tratto del resto.
  en: There are no system emoji in the interface anymore: where they meant something (“blocked”, “animated”, “pending”) there’s now the drawn symbol, with the same stroke as the rest.
  es: En la interfaz ya no hay emojis del sistema: donde decían algo («bloqueado», «animado», «en espera») ahora está el signo dibujado, con el mismo trazo que el resto.
- Le emoji che il bot scrive in chat restano dov'erano: quella è la sua voce.
  en: The emoji the bot writes in chat stay where they were: that’s its voice.
  es: Los emojis que el bot escribe en el chat siguen donde estaban: esa es su voz.
- Gli obiettivi si impostano in un posto solo: il traguardo vale per tutti i tuoi overlay, e non lo devi rifare scena per scena. Dove sta e come si vede lo decidi ancora sull'overlay che stai componendo.
  en: Goals are set up in one place: the target applies to all your overlays, and you don’t have to redo it scene by scene. Where it sits and how it looks you still decide on the overlay you’re building.
  es: Los objetivos se configuran en un solo lugar: la meta vale para todos tus overlays y no hay que rehacerla escena por escena. Dónde está y cómo se ve lo sigues decidiendo en el overlay que estás armando.
- La barra di un obiettivo non torna più indietro: se arrivavano follower mentre il numero vero era ancora quello di poco prima, il totale a schermo calava. Ora no.
  en: A goal’s bar no longer goes backward: if followers arrived while the real number was still the one from a moment earlier, the on-screen total dropped. Not anymore.
  es: La barra de un objetivo ya no retrocede: si llegaban seguidores mientras el número real todavía era el de un momento antes, el total en pantalla bajaba. Ya no.
- Nell'anteprima dello Studio la barra di un obiettivo era vuota anche a 662 su 1000: adesso si riempie davvero.
  en: In the Studio preview, a goal’s bar was empty even at 662 out of 1000: now it really fills up.
  es: En la vista previa del Studio la barra de un objetivo estaba vacía incluso con 662 de 1000: ahora se llena de verdad.
- L'anteprima non ti mostra più un overlay diverso da quello che va in onda: la cornice degli elementi era disegnata in un modo qui e in un altro in diretta.
  en: The preview no longer shows you a different overlay from the one that goes on air: element frames were drawn one way here and another way on stream.
  es: La vista previa ya no te muestra un overlay distinto del que sale al aire: el marco de los elementos se dibujaba de una forma aquí y de otra en directo.
- Il titolo lungo del player scorre anche nell'anteprima, invece di restare tagliato.
  en: The player’s long title scrolls in the preview too, instead of staying cut off.
  es: El título largo del reproductor también se desplaza en la vista previa, en lugar de quedarse cortado.
- Spuntare «parti da quanti ne ho adesso» non ti butta più fuori dalla scheda che stavi modificando.
  en: Checking “Start from how many I have now” no longer kicks you out of the tab you were editing.
  es: Marcar «Empieza desde cuántos tengo ahora» ya no te saca de la pestaña que estabas editando.
- I comandi delle onde del player dicono cosa fanno: uno le mostra o le nasconde, l'altro decide cosa balla a tempo.
  en: The player’s wave controls say what they do: one shows or hides them, the other decides what dances in time.
  es: Los controles de las ondas del reproductor dicen lo que hacen: uno las muestra u oculta, el otro decide qué baila al ritmo.
- Google mostrava ancora il logo vecchio: l'indirizzo da cui lo prende non cambiava mai, quindi non aveva motivo di riscaricarlo. Adesso cambia.
  en: Google was still showing the old logo: the address it gets it from never changed, so it had no reason to download it again. Now it changes.
  es: Google seguía mostrando el logo viejo: la dirección de donde lo toma nunca cambiaba, así que no tenía motivo para volver a descargarlo. Ahora cambia.

## 2026-09-03

- Nell'overlay c'è il player: quello che stai ascoltando su Spotify, a schermo. Compare quando la musica parte e sparisce quando la fermi.
  en: The overlay has a player: what you’re listening to on Spotify, on screen. It appears when the music starts and disappears when you stop it.
  es: El overlay tiene un reproductor: lo que estás escuchando en Spotify, en pantalla. Aparece cuando empieza la música y desaparece cuando la paras.
- Il player è tuo dalla copertina in giù: quadrata, tonda o un vinile che gira, avanzamento come barra o come anello attorno alla copertina, onde che ballano a tempo.
  en: The player is yours from the cover art down: square, round or a spinning vinyl, progress as a bar or a ring around the cover, and waves that dance in time.
  es: El reproductor es tuyo de la portada para abajo: cuadrada, redonda o un vinilo que gira, el avance como barra o como anillo alrededor de la portada, y ondas que bailan al ritmo.
- Ancora: lo sfondo può prendere la copertina sfocata o i colori del disco che scorrono, il titolo lungo scorre e l'entrata in scena la scegli tu.
  en: The background can use the blurred cover art or the record’s colors flowing by, long titles scroll, and you pick how it enters the scene.
  es: El fondo puede tomar la portada desenfocada o los colores del disco en movimiento, los títulos largos se desplazan y la entrada en escena la eliges tú.
- Il player va a tempo con quello che suona: le onde ballano sul battito vero del brano, e volendo pulsa anche la copertina.
  en: The player keeps time with what’s playing: the waves dance to the song’s real beat, and if you like, the cover art pulses too.
  es: El reproductor va al ritmo de lo que suena: las ondas bailan con el pulso real de la canción y, si quieres, también late la portada.
- Il player non sparisce più mentre la canzone va: un intoppo di Spotify o il vuoto fra due tracce lo spegnevano per un attimo, e poi rientrava.
  en: The player no longer disappears while the song is playing: a Spotify hiccup or the gap between two tracks switched it off for a moment, and then it came back.
  es: El reproductor ya no desaparece mientras suena la canción: un tropiezo de Spotify o el silencio entre dos pistas lo apagaban un momento, y luego volvía.
- In pausa invece sparisce davvero, se è quello che hai scelto: prima restava lì.
  en: When paused, though, it really does disappear, if that’s what you chose: before, it stayed there.
  es: En pausa, en cambio, desaparece de verdad, si es lo que elegiste: antes se quedaba ahí.
- Player e conto alla rovescia se ne vanno con una dissolvenza, non di colpo.
  en: The player and the countdown fade out instead of vanishing all at once.
  es: El reproductor y la cuenta atrás se van con un fundido, no de golpe.
- Le forme con gli angoli tagliati non lasciano più uno spigolo chiaro: l'ombra seguiva il rettangolo invece della forma.
  en: Shapes with cut corners no longer leave a light corner behind: the shadow followed the rectangle instead of the shape.
  es: Las formas con esquinas cortadas ya no dejan una esquina clara: la sombra seguía el rectángulo en lugar de la forma.
- La disposizione è tua: copertina a sinistra, a destra, sopra come un poster, o solo la copertina col cerchio che si riempie.
  en: The layout is up to you: cover art on the left, on the right, on top like a poster, or just the cover with a ring that fills up.
  es: La disposición la decides tú: portada a la izquierda, a la derecha, arriba como un póster, o solo la portada con el círculo que se llena.
- Titolo e artista possono stare su due righe, e nei testi si può usare anche il nome dell'album.
  en: Title and artist can go on two lines, and the album name can be used in the texts too.
  es: Título y artista pueden ir en dos líneas, y en los textos también se puede usar el nombre del álbum.
- C'è il conto alla rovescia di inizio diretta: scegli i minuti e parte. Sta nel canale, quindi ricaricare l'overlay o riavviare tutto non lo azzera.
  en: There’s a countdown to the start of your stream: pick the minutes and it starts. It lives in the channel, so reloading the overlay or restarting everything doesn’t reset it.
  es: Hay una cuenta atrás para el inicio del directo: eliges los minutos y arranca. Vive en el canal, así que recargar el overlay o reiniciarlo todo no la pone a cero.
- Un obiettivo può partire da dove sei già: «1000 follower» invece di «altri 1000». Il tasto «Quanti ne ho adesso» va a chiedere il numero vero a Twitch.
  en: A goal can start from where you already are: “1000 followers” instead of “1000 more”. The “How many I have now” button asks Twitch for the real number.
  es: Un objetivo puede empezar desde donde ya estás: «1000 seguidores» en lugar de «1000 más». El botón «Cuántos tengo ahora» le pide a Twitch el número real.
- Spostare le cose nello Studio non le fa più saltare: prendevi un elemento e scattava sotto il cursore, tanto più lontano quanto più era vicino a un bordo.
  en: Moving things in the Studio no longer makes them jump: you grabbed an element and it snapped under the cursor, farther away the closer it was to an edge.
  es: Mover cosas en el Studio ya no las hace saltar: agarrabas un elemento y se colocaba de golpe bajo el cursor, más lejos cuanto más cerca estaba de un borde.
- Un elemento non può più uscire dallo schermo mentre lo trascini.
  en: An element can no longer leave the screen while you drag it.
  es: Un elemento ya no puede salirse de la pantalla mientras lo arrastras.
- «Allinea a sinistra» adesso lo attacca davvero al bordo.
  en: “Align left” now really snaps it to the edge.
  es: «Alinear a la izquierda» ahora sí lo pega al borde.
- L'occhio di un livello si vede quando è chiuso: prima l'elemento spariva ma l'icona restava un occhio aperto.
  en: A layer’s eye now shows when it’s closed: before, the element disappeared but the icon stayed an open eye.
  es: El ojo de una capa se ve cuando está cerrado: antes el elemento desaparecía pero el icono seguía siendo un ojo abierto.
- Il puntino del cursore non sparisce più quando si aggancia a un pulsante: con il cursore nascosto era l'unico modo di sapere dove stavi puntando.
  en: The cursor dot no longer disappears when it locks onto a button: with the cursor hidden, it was the only way to know where you were pointing.
  es: El puntito del cursor ya no desaparece cuando se engancha a un botón: con el cursor oculto era la única forma de saber adónde apuntabas.

- Un elemento dell'overlay si modifica in un posto solo, accanto alla tela: scegli e hai davanti tutto quello che lo riguarda, senza scendere sotto e perdere di vista l'anteprima.
  en: An overlay element is edited in one place, next to the canvas: pick it and everything about it is right there, without scrolling down and losing sight of the preview.
  es: Un elemento del overlay se edita en un solo lugar, junto al lienzo: lo eliges y tienes delante todo lo que le concierne, sin bajar y perder de vista la vista previa.
- Anche i contatori hanno i loro comandi lì: cosa scrivono, colori, carattere, con o senza sfondo.
  en: Counters have their controls there too: what they say, colors, font, with or without a background.
  es: Los contadores también tienen sus controles ahí: qué escriben, colores, fuente, con o sin fondo.
- I comandi di un elemento sono raggruppati a fisarmonica: prima si scorreva per dodici schermate solo per l'alert, ora ne basta una.
  en: An element’s controls are grouped in collapsible sections: before, the alert alone took twelve screens of scrolling, now one is enough.
  es: Los controles de un elemento se agrupan en acordeón: antes había que desplazarse doce pantallas solo para la alerta, ahora basta con una.
- Il player ha la stazza di un player: la copertina era grande un francobollo perché seguiva la misura delle pastiglie.
  en: The player is now player-sized: the cover art was the size of a stamp because it followed the size of the pills.
  es: El reproductor tiene tamaño de reproductor: la portada era del tamaño de un sello porque seguía la medida de las píldoras.
- Scegliendo un elemento non compare più l'aspetto di un altro: una regola di stile teneva a schermo un blocco che era stato nascosto.
  en: Picking an element no longer shows the look settings of another one: a style rule kept a hidden block on screen.
  es: Al elegir un elemento ya no aparece el aspecto de otro: una regla de estilo mantenía en pantalla un bloque que se había ocultado.
- Anche gli obiettivi si modificano tutti dal pannello: conta, traguardo, partenza e dove stavano ancora nella carta sotto la tela. Nell'elenco resta il nome, il conteggio e i due tasti.
  en: Goals are now fully edited from the panel too: what they count, target, start and position were still in the card under the canvas. The list keeps the name, the count and the two buttons.
  es: Los objetivos también se editan por completo desde el panel: qué cuentan, meta, inicio y posición seguían en la tarjeta bajo el lienzo. En la lista quedan el nombre, la cuenta y los dos botones.
- Nello Studio la tela ha tutto: obiettivi e contatori si trascinano come gli alert, con maniglie, frecce, aggancio e annulla. Prima si potevano mettere in posizione solo scrivendo numeri in un modulo.
  en: In the Studio the canvas has everything: goals and counters drag like alerts, with handles, arrow keys, snapping and undo. Before, you could only position them by typing numbers into a form.
  es: En el Studio el lienzo lo tiene todo: objetivos y contadores se arrastran como las alertas, con asas, flechas, ajuste y deshacer. Antes solo se podían colocar escribiendo números en un formulario.
- Gli angoli della tela sono quelli veri dell'overlay: un obiettivo «in alto a destra» sta a filo dello schermo, e non usciva più dal riquadro come faceva prima.
  en: The canvas corners are the overlay’s real corners: a goal set to “top right” sits flush with the edge of the screen instead of spilling out of the frame like before.
  es: Las esquinas del lienzo son las reales del overlay: un objetivo «arriba derecha» queda al ras de la pantalla, y ya no se sale del recuadro como antes.
- Livelli e Proprietà non coprono più la tela: sono due sponde ai lati, si arrotolano per far spazio, si staccano trascinandole e si riagganciano con un doppio clic.
  en: Layers and Properties no longer cover the canvas: they’re two side panels that roll up to make room, detach when you drag them and dock back with a double click.
  es: Capas y Propiedades ya no tapan el lienzo: son dos paneles a los lados que se enrollan para dejar espacio, se sueltan arrastrándolos y se vuelven a anclar con un doble clic.
- Dimensione e Rotazione hanno un comando solo, cursore e casella insieme: erano due comandi separati che si contraddicevano, e sullo schermo si leggevano tre numeri diversi per lo stesso valore.
  en: Size and Rotation have a single control, slider and box together: they were two separate controls that contradicted each other, showing three different numbers for the same value.
  es: Tamaño y Rotación tienen un solo control, deslizador y casilla juntos: eran dos controles separados que se contradecían, y en pantalla se leían tres números distintos para el mismo valor.
- Annulla riporta indietro anche il player e il conto alla rovescia: li spostavi e Annulla li lasciava dov'erano.
  en: Undo now brings back the player and the countdown too: you moved them and Undo left them where they were.
  es: Deshacer ahora también devuelve el reproductor y la cuenta atrás: los movías y Deshacer los dejaba donde estaban.
- Nei Livelli ogni elemento dice dov'è in percentuale, come le Proprietà e la barra sotto la tela: prima un elemento appena scelto diceva «in alto a sinistra» mentre le Proprietà dicevano già 2%.
  en: In Layers every element shows where it is as a percentage, like Properties and the bar under the canvas: before, a freshly picked element said “top left” while Properties already said 2%.
  es: En Capas cada elemento dice dónde está en porcentaje, como Propiedades y la barra bajo el lienzo: antes un elemento recién elegido decía «arriba izquierda» mientras Propiedades ya decía 2%.
- La regolazione fine sopravvive al salvataggio: le frecce dello Studio spostano di un pixel, ma il salvataggio arrotondava a percentuali intere e ricaricando l'elemento tornava indietro, fino a dieci pixel.
  en: Fine adjustments survive saving: the Studio’s arrow keys move by one pixel, but saving rounded to whole percentages, so on reload the element jumped back by up to ten pixels.
  es: El ajuste fino sobrevive al guardado: las flechas del Studio mueven un píxel, pero al guardar se redondeaba a porcentajes enteros y, al recargar, el elemento retrocedía hasta diez píxeles.
- I contatori seguono le stesse regole degli altri elementi su misure, colori e caratteri: quello che imposti resta nei limiti previsti.
  en: Counters follow the same rules as the other elements for sizes, colors and fonts: whatever you set stays within the intended limits.
  es: Los contadores siguen las mismas reglas que los demás elementos en medidas, colores y fuentes: lo que configuras se mantiene dentro de los límites previstos.
- La maniglia per ruotare si raggiunge sempre: per un elemento in cima alla tela finiva tagliata fuori dal riquadro, e ora passa sotto.
  en: The rotate handle is always within reach: for an element at the top of the canvas it got cut off outside the frame, and now it moves underneath.
  es: El asa para girar siempre se alcanza: en un elemento arriba del lienzo quedaba cortada fuera del recuadro, y ahora pasa por debajo.
- L'elemento che stai modificando sta davanti agli altri: prima un vicino gli copriva le maniglie e si prendeva il clic.
  en: The element you’re editing stays in front of the others: before, a neighbor covered its handles and took the click.
  es: El elemento que estás editando queda delante de los demás: antes uno cercano le tapaba las asas y se llevaba el clic.
- Ogni overlay è una sessione di lavoro a sé: quello che sposti in uno resta lì. Prima player, conto alla rovescia, obiettivi e contatori avevano una posizione sola per tutto il canale e ti seguivano ovunque.
  en: Each overlay is its own workspace: what you move in one stays there. Before, the player, countdown, goals and counters had a single position for the whole channel and followed you everywhere.
  es: Cada overlay es un espacio de trabajo aparte: lo que mueves en uno se queda ahí. Antes reproductor, cuenta atrás, objetivos y contadores tenían una sola posición para todo el canal y te seguían a todas partes.
- Ogni overlay ha il suo Annulla: annullare in una scena non disfa quello che hai fatto in un'altra.
  en: Each overlay has its own Undo: undoing in one scene doesn’t undo what you did in another.
  es: Cada overlay tiene su propio Deshacer: deshacer en una escena no deshace lo que hiciste en otra.
- Lo Studio ha la marcia fine: tieni Ctrl (o ⌘) mentre trascini e il puntatore va a un quinto, così arrivi sotto il pixel. Prima il movimento più piccolo possibile col mouse era di due pixel e mezzo di overlay.
  en: The Studio has a fine gear: hold Ctrl (or ⌘) while dragging and the pointer moves at a fifth of the speed, so you get below a pixel. Before, the smallest mouse move was two and a half overlay pixels.
  es: El Studio tiene marcha fina: con Ctrl (o ⌘) al arrastrar, el puntero va a un quinto de velocidad y llegas por debajo del píxel. Antes el mínimo movimiento con el mouse era de dos píxeles y medio del overlay.
- Con Maiusc premuto l'elemento resta dritto sull'asse in cui l'hai avviato, senza sbandare.
  en: With Shift held down, the element stays straight on the axis you started on, without drifting.
  es: Con Mayús pulsado, el elemento sigue recto en el eje en que empezaste, sin desviarse.
- La rotellina non ridimensiona più da sola: scorrendo la pagina sopra la tela cambiavi misura all'elemento senza volerlo. Ora serve Alt per la misura e Maiusc per la rotazione.
  en: The scroll wheel no longer resizes on its own: scrolling the page over the canvas changed the element’s size by accident. Now you need Alt for size and Shift for rotation.
  es: La rueda del mouse ya no cambia el tamaño sola: al desplazar la página sobre el lienzo cambiabas el tamaño del elemento sin querer. Ahora hace falta Alt para el tamaño y Mayús para la rotación.
- Lo zoom della tela arriva al 400%, perché sotto il 227% un pixel dell'overlay non si vede nemmeno.
  en: Canvas zoom goes up to 400%, because below 227% you can’t even see a single overlay pixel.
  es: El zoom del lienzo llega al 400%, porque por debajo del 227% un píxel del overlay ni se ve.
- Il sito ha preso il tema dal marchio: la sfumatura dal magenta al vino che c'è nel logo passa ora nei titoli e nei pulsanti, e il contorno scuro che tiene insieme le lettere tiene anche i pulsanti e le pastiglie.
  en: The site took its theme from the brand: the magenta-to-wine gradient in the logo now runs through titles and buttons, and the dark outline holding the letters together holds buttons and pills too.
  es: El sitio tomó el tema de la marca: el degradado de magenta a vino del logo pasa ahora a títulos y botones, y el contorno oscuro que une las letras une también botones y píldoras.
- Vale dentro e fuori, in chiaro e in scuro: sul fondo scuro il contorno ha un filo di luce, così si legge come si legge il marchio.
  en: It applies inside and out, in light and dark: on a dark background the outline gets a thin line of light, so it reads the way the brand does.
  es: Vale dentro y fuera, en claro y en oscuro: sobre fondo oscuro el contorno tiene un hilo de luz, así se lee como se lee la marca.
- L'occhio dei Livelli toglie l'elemento dalla scena in cui stai lavorando, non da tutte: puoi avere una scena con un obiettivo e un'altra con un altro.
  en: The eye in Layers removes the element from the scene you’re working on, not from all of them: you can have one scene with one goal and another with a different one.
  es: El ojo de Capas quita el elemento de la escena en la que estás trabajando, no de todas: puedes tener una escena con un objetivo y otra con otro.
- L'interruttore di un elemento, quello nel suo pannello, resta invece valido ovunque: uno spegne l'elemento, l'altro lo toglie da una scena sola.
  en: An element’s switch, the one in its panel, still applies everywhere: one turns the element off, the other removes it from a single scene.
  es: El interruptor de un elemento, el de su panel, en cambio vale en todas partes: uno apaga el elemento, el otro lo quita de una sola escena.
- Il sito è disegnato a mano come il marchio: i titoli hanno il tratto del logo, i riquadri hanno angoli storti come tirati a penna e i pulsanti portano l'ombra piena dell'inchiostro.
  en: The site is hand-drawn like the brand: titles have the logo’s stroke, boxes have crooked corners as if drawn in pen, and buttons carry a solid ink shadow.
  es: El sitio está dibujado a mano como la marca: los títulos tienen el trazo del logo, los recuadros tienen esquinas torcidas como hechas a pluma y los botones llevan la sombra llena de la tinta.
- I pulsanti si timbrano invece di illuminarsi: premendoli scendono sull'ombra come un timbro sulla carta.
  en: Buttons stamp instead of lighting up: when you press them they sink onto their shadow like a stamp on paper.
  es: Los botones se estampan en lugar de iluminarse: al pulsarlos bajan sobre su sombra como un sello sobre el papel.
- Il carattere disegnato è ospitato sul nostro server come tutti gli altri, quindi la pagina non chiede niente a nessuno per disegnarsi.
  en: The hand-drawn font is hosted on our server like all the others, so the page doesn’t ask anyone for anything to draw itself.
  es: La fuente dibujada está alojada en nuestro servidor como todas las demás, así que la página no le pide nada a nadie para dibujarse.
- Il sito è una tavola di manga: il fondo è carta, dietro al titolo ci sono le linee che convergono e sopra passa il retino a puntini.
  en: The site is a manga page: the background is paper, speed lines converge behind the title, and a halftone dot screen runs over the top.
  es: El sitio es una página de manga: el fondo es papel, detrás del título convergen las líneas y por encima pasa la trama de puntos.
- Dentro e fuori parlano la stessa lingua: pulsanti, menù, pannelli, elenchi e perfino il cursore hanno il contorno d'inchiostro.
  en: Inside and out speak the same language: buttons, menus, panels, lists and even the cursor have the ink outline.
  es: Dentro y fuera hablan el mismo idioma: botones, menús, paneles, listas y hasta el cursor tienen el contorno de tinta.
- Le parole in risalto del titolo si colorano da sinistra a destra quando la pagina arriva, come le colorerebbe un disegnatore.
  en: The highlighted words in the title fill with color from left to right as the page loads, the way an artist would color them.
  es: Las palabras destacadas del título se colorean de izquierda a derecha cuando llega la página, como las colorearía un dibujante.
- I testi piccoli sono più scuri: su carta chiara quelli di prima si leggevano male.
  en: Small text is darker: on light paper the old one was hard to read.
  es: Los textos pequeños son más oscuros: sobre papel claro los de antes se leían mal.
- Il lettering disegnato è dei titoli, dei comandi e del marchio; il testo che si legge ha un carattere pulito, come in una tavola vera.
  en: The hand-drawn lettering is for titles, controls and the brand; the text you read has a clean font, like on a real comic page.
  es: El lettering dibujado es para los títulos, los controles y la marca; el texto que se lee tiene una fuente limpia, como en una página de verdad.
- La schermata di caricamento è una vignetta: linee che convergono sul marchio, retino e il logo che si timbra.
  en: The loading screen is a comic panel: lines converging on the brand, halftone and the logo stamping in.
  es: La pantalla de carga es una viñeta: líneas que convergen en la marca, trama y el logo que se estampa.
- Su telefono le ultime righe in fondo alla pagina non finiscono più sotto la barra dei pulsanti.
  en: On phones, the last lines at the bottom of the page no longer end up under the button bar.
  es: En el teléfono, las últimas líneas al final de la página ya no quedan debajo de la barra de botones.
- Menù, cassetto, campi e interruttori hanno il contorno d'inchiostro come tutto il resto.
  en: Menus, the drawer, fields and switches have the ink outline like everything else.
  es: Menús, cajón, campos e interruptores tienen el contorno de tinta como todo lo demás.
- Il puntatore è disegnato: una freccia con il contorno d'inchiostro, e non insegue più il mouse, quindi non resta mai indietro.
  en: The pointer is hand-drawn: an arrow with an ink outline, and it no longer chases the mouse, so it never lags behind.
  es: El puntero está dibujado: una flecha con contorno de tinta, y ya no persigue al mouse, así que nunca se queda atrás.
- Anche le guide e l'anteprima dei link sono tavole: carta, linee che convergono, retino e lettering disegnato.
  en: Guides and link previews are comic pages too: paper, converging lines, halftone and hand-drawn lettering.
  es: Las guías y la vista previa de los enlaces también son páginas de cómic: papel, líneas que convergen, trama y lettering dibujado.
- Il marchio nella schermata di caricamento è dentro la pagina stessa: non lo si chiede più alla rete, quindi non può mancare.
  en: The brand on the loading screen is built into the page itself: it’s no longer fetched from the network, so it can’t go missing.
  es: La marca de la pantalla de carga está dentro de la propia página: ya no se pide a la red, así que no puede faltar.
- Sopra le cose che si cliccano il puntatore diventa un lampo a quattro punte: cambia forma senza rincorrere il mouse, quindi non resta indietro.
  en: Over clickable things the pointer turns into a four-pointed spark: it changes shape without chasing the mouse, so it doesn’t lag behind.
  es: Sobre lo que se puede pulsar, el puntero se vuelve un destello de cuatro puntas: cambia de forma sin perseguir al mouse, así que no se queda atrás.
- Passando sopra un pulsante, attorno a lui si allarga una sagoma d'inchiostro, e la stella del puntatore ci si muove dentro.
  en: Hovering over a button spreads an ink shape around it, and the pointer’s star moves around inside it.
  es: Al pasar sobre un botón, a su alrededor se abre una silueta de tinta, y la estrella del puntero se mueve dentro.
- Il lettering del sito è il pennarello del marchio, non un carattere tondo da fumetto per bambini.
  en: The site’s lettering is the brand’s marker, not a rounded kids’ comic font.
  es: El lettering del sitio es el marcador de la marca, no una fuente redonda de cómic infantil.
- Se il sito non riesce a caricarsi resta comunque la sua pagina, vestita come tutto il resto, invece di una schermata spoglia.
  en: If the site can’t load, you still get its own page, dressed like everything else, instead of a bare screen.
  es: Si el sitio no logra cargar, queda igualmente su página, vestida como todo lo demás, en lugar de una pantalla vacía.
- Anche il carattere «manga» che puoi scegliere per l'overlay ora è un pennarello vero.
  en: The “Manga” font you can pick for the overlay is now a real marker too.
  es: La fuente «Manga» que puedes elegir para el overlay ahora también es un marcador de verdad.
- Le cose arrivano a scatti invece di scivolare, come i disegni tenuti due fotogrammi nell'animazione giapponese: si sente più veloce.
  en: Things arrive in snaps instead of sliding, like drawings held for two frames in Japanese animation: it feels faster.
  es: Las cosas llegan a saltos en lugar de deslizarse, como los dibujos que duran dos fotogramas en la animación japonesa: se siente más rápido.
- Gli avvisi entrano di slancio e quelli di errore danno una scrollata, così non passano inosservati.
  en: Notices burst in, and error notices give a shake, so they don’t go unnoticed.
  es: Los avisos entran con impulso y los de error dan una sacudida, así no pasan desapercibidos.
- Barre di avanzamento, equalizzatore e misuratore del volume si muovono senza far ricalcolare la pagina: il movimento è più fluido, soprattutto sull'overlay in diretta.
  en: Progress bars, the equalizer and the volume meter move without making the page recalculate its layout: motion is smoother, especially on the live overlay.
  es: Las barras de progreso, el ecualizador y el medidor de volumen se mueven sin que la página se recalcule: el movimiento es más fluido, sobre todo en el overlay en directo.
- Il puntatore disegnato ora vale ovunque: prima su alcune intestazioni e barre di sezione tornava quello di sistema.
  en: The hand-drawn pointer now works everywhere: before, the system one came back on some headers and section bars.
  es: El puntero dibujado ahora vale en todas partes: antes, en algunos encabezados y barras de sección, volvía el del sistema.
- Scegliendo un obiettivo sulla tela le sue proprietà (colori, carattere, forma, cornice, opacità) si aprono lì accanto, come per ogni altro elemento.
  en: Picking a goal on the canvas opens its properties (colors, font, shape, frame, opacity) right next to it, like any other element.
  es: Al elegir un objetivo en el lienzo, sus propiedades (colores, fuente, forma, marco, opacidad) se abren al lado, como con cualquier otro elemento.
- Trascinare un contatore non lo fa più saltare a metà schermo, e ora si può anche ruotare.
  en: Dragging a counter no longer makes it jump to the middle of the screen, and now it can be rotated too.
  es: Arrastrar un contador ya no lo hace saltar a media pantalla, y ahora también se puede girar.
- L'occhio di «Obiettivo» e «Contatori» funziona davvero: prima si spegneva e al ricaricamento tornava acceso, quindi non si potevano togliere da un overlay.
  en: The eye on “Goal” and “Counters” really works: before, it turned off and came back on after a reload, so you couldn’t remove them from an overlay.
  es: El ojo de «Objetivo» y «Contadores» funciona de verdad: antes se apagaba y al recargar volvía a encenderse, así que no se podían quitar de un overlay.
- Il giro guidato insegna invece di raccontare: ogni tappa è un passo da fare, con la luce puntata sul comando che nomina, e se sta dentro una sezione chiusa, la apre.
  en: The guided tour teaches instead of telling: each stop is a step to take, with the spotlight on the control it names, and if that’s inside a closed section, it opens it.
  es: El recorrido guiado enseña en lugar de contar: cada parada es un paso que dar, con el foco en el control que nombra, y si está dentro de una sección cerrada, la abre.
- Tre schede che il giro saltava (Avatar 3D, Grafiche social, Scudo anti-bot) adesso ce l'hanno.
  en: Three tabs the tour skipped (Avatar 3D, Social graphics, Anti-bot shield) now have one.
  es: Tres pestañas que el recorrido se saltaba (Avatar 3D, Gráficas sociales, Escudo anti-bot) ahora lo tienen.

## 2026-09-02

- Gli obiettivi sono quanti ne vuoi, non uno: ognuno col suo traguardo, il suo angolo e il suo aspetto: colori, carattere, forma, cornice, dimensione, opacità.
  en: You can have as many goals as you like, not just one: each with its own target, its own corner and its own look: colors, font, shape, frame, size, opacity.
  es: Puedes tener tantos objetivos como quieras, no solo uno: cada uno con su meta, su esquina y su aspecto: colores, fuente, forma, marco, tamaño, opacidad.
- Due obiettivi che contano la stessa cosa salgono insieme: una scala («100 follower», «500 follower») si fa senza rifare niente a mano.
  en: Two goals that count the same thing go up together: a ladder (“100 followers”, “500 followers”) needs nothing redone by hand.
  es: Dos objetivos que cuentan lo mismo suben juntos: una escalera («100 seguidores», «500 seguidores») se arma sin rehacer nada a mano.
- C'è il manuale dell'overlay: i sette elementi, i valori di base, le parole da usare nei testi degli alert e cosa fare quando non si vede niente.
  en: The overlay has its own manual: the seven elements, the defaults, the words to use in alert texts, and what to do when nothing shows up.
  es: El overlay tiene su manual: los siete elementos, los valores de base, las palabras para los textos de las alertas y qué hacer cuando no se ve nada.
- Nell'overlay c'è l'obiettivo: una barra che si riempie da sola mentre arrivano follower, sub o bit, col conto vero e un tasto per ripartire da zero.
  en: The overlay has a goal: a bar that fills up by itself as followers, subs or bits come in, with the real count and a button to start over from zero.
  es: El overlay tiene un objetivo: una barra que se llena sola a medida que llegan seguidores, subs o bits, con la cuenta real y un botón para volver a empezar de cero.
- I contatori sono diventati un elemento dell'overlay come gli altri: si spengono dall'elenco e prendono la veste della scena, senza perdere i colori che gli hai dato tu.
  en: Counters are now an overlay element like the others: you turn them off from the list and they take on the scene’s style, without losing the colors you gave them.
  es: Los contadores ahora son un elemento del overlay como los demás: se apagan desde la lista y toman el estilo de la escena, sin perder los colores que les diste.
- Gli sfondi dell'overlay c'erano ma non si vedevano: alert, chat e widget uscivano trasparenti, quindi scritte bianche appoggiate sul gioco. Ora si vedono.
  en: Overlay backgrounds were there but didn’t show: alerts, chat and widgets came out transparent, so white text sat right on top of the game. Now they show.
  es: Los fondos del overlay estaban, pero no se veían: alertas, chat y widgets salían transparentes, así que el texto blanco quedaba encima del juego. Ahora se ven.
- L'overlay non è più viola Twitch di serie.
  en: The overlay no longer comes in Twitch purple by default.
  es: El overlay ya no viene en morado de Twitch por defecto.
- La prima volta che entri in una scheda, il bot te la fa vedere passo passo: a cosa serve, cosa c'è dentro con la luce puntata sopra, e dove leggere di più.
  en: The first time you open a tab, the bot walks you through it: what it’s for, what’s inside with a spotlight on it, and where to read more.
  es: La primera vez que entras en una pestaña, el bot te la muestra paso a paso: para qué sirve, qué hay dentro con un foco encima y dónde leer más.
- Il giro si vede una volta sola e si rifà quando vuoi dal «?». Se stai già facendo qualcosa non parte.
  en: The tour shows up only once, and you can replay it whenever you like from the “?”. If you’re already in the middle of something, it doesn’t start.
  es: El recorrido se ve una sola vez y lo repites cuando quieras desde el «?». Si ya estás haciendo algo, no arranca.
- I comandi pronti sono tradotti: nome e spiegazione escono in italiano, inglese e spagnolo come il resto del pannello.
  en: Built-in commands are translated: name and description come out in Italian, English and Spanish, like the rest of the panel.
  es: Los comandos de serie están traducidos: nombre y explicación salen en italiano, inglés y español, como el resto del panel.
- I giochi si creano tutti da un posto solo: prima c'erano due riquadri che facevano la stessa cosa e uno ti spostava in un'altra scheda per finire il lavoro.
  en: All games are created from one place: before, there were two boxes doing the same thing, and one sent you to another tab to finish the job.
  es: Todos los juegos se crean desde un solo lugar: antes había dos recuadros que hacían lo mismo, y uno te mandaba a otra pestaña para terminar.
- Si sceglie chi lancia il gioco (il bot a sorpresa, o uno spettatore che scrive un comando) e il resto si adatta.
  en: You choose who starts the game (the bot, as a surprise, or a viewer typing a command) and everything else adapts.
  es: Eliges quién lanza el juego (el bot por sorpresa, o un espectador que escribe un comando) y el resto se adapta.
- Nell'editor dei giochi le parole magiche offerte sono quelle che a un gioco servono: monete, caso, numeri, chi scrive. Le altre restano a un clic.
  en: In the game editor, the magic words on offer are the ones a game needs: coins, chance, numbers, who’s typing. The rest are one click away.
  es: En el editor de juegos, las palabras mágicas que se ofrecen son las que un juego necesita: monedas, azar, números, quién escribe. Las demás están a un clic.
- Sul telefono il «?» apre guide, manuali e novità dentro al menù, come righe: prima usciva una tendina più larga del menù e si leggeva mezza parola.
  en: On your phone, the “?” opens guides, manuals and what’s new inside the menu, as rows: before, a dropdown wider than the menu popped up and you could read half a word.
  es: En el teléfono, el «?» abre guías, manuales y novedades dentro del menú, como filas: antes salía un desplegable más ancho que el menú y se leía media palabra.
- Anche il cambio canale sul telefono è diventato un elenco, per lo stesso motivo.
  en: Switching channels on your phone is now a list too, for the same reason.
  es: El cambio de canal en el teléfono ahora también es una lista, por el mismo motivo.
- Tutto quello che si chiama con un «!» adesso si gestisce: una quarantina di comandi pronti, ognuno da spegnere, rinominare o riservare a sub, VIP e moderatori. Li trovi in Comandi, in fondo.
  en: Everything you call with a “!” can now be managed: about forty built-in commands, each one you can turn off, rename or keep for subs, VIPs and mods. You’ll find them at the bottom of Commands.
  es: Todo lo que se llama con un «!» ahora se gestiona: unos cuarenta comandos de serie que puedes apagar, renombrar o reservar a subs, VIP y moderadores. Los encuentras al final de Comandos.
- «!giochi» risponde una volta sola: prima usciva l'elenco dei giochi di chat e, subito sotto, quello dei giochi con la webcam, anche a chi la webcam non la usa.
  en: “!giochi” answers only once: before, it listed the chat games and, right below, the webcam games, even for people who don’t use a webcam.
  es: «!giochi» responde una sola vez: antes salía la lista de juegos del chat y, justo debajo, la de juegos con webcam, incluso a quien no usa la webcam.
- Un comando di una famiglia spenta non risponde più e il pannello te lo dice, invece di lasciarti indovinare perché tace.
  en: A command from a family that’s turned off no longer answers, and the panel tells you so instead of leaving you to guess why it’s silent.
  es: Un comando de una familia apagada ya no responde, y el panel te lo dice en lugar de dejarte adivinar por qué calla.
- Ogni gioco si accende e si spegne da solo, si rinomina e si può riservare a sub, VIP o moderatori: prima i comandi erano fissi e non si poteva toccarne nemmeno uno.
  en: Each game can be turned on and off by itself, renamed, and kept for subs, VIPs or mods: before, the commands were fixed and you couldn’t touch a single one.
  es: Cada juego se enciende y se apaga por separado, se renombra y se puede reservar a subs, VIP o moderadores: antes los comandos eran fijos y no se podía tocar ni uno.
- La scheda Giochi elenca tutti i comandi veri: ne mostrava dieci su trenta, e cinque giochi (pesca, roulette, furto, regala, manche) non li nominava affatto mentre il bot li annunciava in chat.
  en: The Games tab lists all the real commands: it showed ten out of thirty, and five games (Fishing, Roulette, Heist, gift, Rounds) weren’t named at all while the bot announced them in chat.
  es: La pestaña Juegos enumera todos los comandos reales: mostraba diez de treinta, y cinco juegos (Pesca, Ruleta, Robo, regalo, Rondas) ni se nombraban mientras el bot los anunciaba en el chat.
- «!giochi» in chat dice i giochi accesi coi nomi che hai scelto tu, invece di un elenco fisso che poteva non corrispondere.
  en: “!giochi” in chat lists the games that are on, with the names you picked, instead of a fixed list that might not match.
  es: «!giochi» en el chat dice los juegos activos con los nombres que elegiste, en lugar de una lista fija que podía no coincidir.
- La promo social è passata dalle Notifiche, dove sta di casa: nella scheda Giochi non c'entrava niente.
  en: The social promo moved to Notifications, where it belongs: it had nothing to do with the Games tab.
  es: La promo social pasó a Notificaciones, donde le corresponde: en la pestaña Juegos no tenía nada que ver.
- Ogni scheda del pannello ha il suo manuale o la sua guida: prima ce l'avevano sei schede su ventiquattro, e nelle altre il «?» in barra non aveva niente da offrire.
  en: Every tab in the panel has its own manual or guide: before, only six tabs out of twenty-four had one, and in the others the “?” in the bar had nothing to offer.
  es: Cada pestaña del panel tiene su manual o su guía: antes solo lo tenían seis de veinticuatro, y en las demás el «?» de la barra no tenía nada que ofrecer.
- Sette manuali nuovi: il bot, la moderazione, sondaggi e sorteggi, la diretta, la vetrina, l'abbonamento e le emote. Con i valori di base e i limiti veri, non descrizioni generiche.
  en: Seven new manuals: the bot, moderation, polls and giveaways, the live stream, the showcase, the subscription and emotes. With the real defaults and limits, not generic descriptions.
  es: Siete manuales nuevos: el bot, la moderación, encuestas y sorteos, el directo, el escaparate, la suscripción y los emotes. Con los valores de base y los límites reales, no descripciones genéricas.
- Il sito ha i colori del logo, chiaro e scuro: prima la carta era calda e l'accento arancione, e con un marchio magenta non c'entravano niente.
  en: The site now has the logo’s colors, in light and dark: before, the paper was warm and the accent orange, which had nothing to do with a magenta brand.
  es: El sitio tiene los colores del logo, en claro y oscuro: antes el papel era cálido y el acento naranja, y con una marca magenta no tenían nada que ver.
- Sul tema scuro il logo ha di nuovo l'alone dietro anche nella pagina pubblica e nelle guide: ce l'aveva solo la barra in alto.
  en: In the dark theme, the logo has its glow behind it again on the public page and in the guides too: only the top bar had it.
  es: En el tema oscuro, el logo vuelve a tener el halo detrás también en la página pública y en las guías: solo lo tenía la barra de arriba.
- L'anteprima che esce quando condividi un link, e l'icona dell'app, sono dei colori nuovi: restavano indietro di un marchio.
  en: The preview that shows up when you share a link, and the app icon, now use the new colors: they were one brand behind.
  es: La vista previa que sale cuando compartes un enlace, y el icono de la app, tienen los colores nuevos: se habían quedado una marca atrás.
- Le scritte più tenui, il verde e l'ambra adesso si leggono: stavano sotto la soglia di contrasto anche prima del cambio.
  en: The faintest text, the green and the amber are now readable: they were below the contrast threshold even before the change.
  es: Los textos más tenues, el verde y el ámbar ahora se leen: estaban por debajo del umbral de contraste incluso antes del cambio.
- Nella barra c'è un «?» che porta a guide, manuali e novità, e in cima quella della scheda che stai guardando.
  en: The bar has a “?” that leads to guides, manuals and what’s new, with the one for the tab you’re looking at on top.
  es: En la barra hay un «?» que lleva a guías, manuales y novedades, y arriba la de la pestaña que estás mirando.
- L'avviso della guida impara: dove sei già entrato e uscito senza fare niente arriva prima, e se gli dici due volte «non serve» sta zitto per un mese.
  en: The guide prompt learns: where you’ve already come and gone without doing anything it shows up sooner, and if you tell it “No thanks” twice it stays quiet for a month.
  es: El aviso de la guía aprende: donde ya entraste y saliste sin hacer nada aparece antes, y si le dices dos veces «No hace falta» se calla un mes.
- Quando si vede che sei in difficoltà (fermo, un errore appena uscito, la rotella su e giù, o ci torni per la terza volta) il bot ti dice che per quella scheda c'è una guida. Si zittisce per sempre con un clic.
  en: When it’s clear you’re stuck (not moving, an error just popped up, scrolling up and down, or back for the third time), the bot tells you there’s a guide for that tab. One click silences it for good.
  es: Cuando se nota que tienes dificultades (quieto, un error recién salido, la rueda arriba y abajo, o vuelves por tercera vez), el bot te dice que esa pestaña tiene una guía. Se calla para siempre con un clic.
- Se è una guida, si apre sul punto che dice cosa fare in SocialBot: non su una spiegazione generica.
  en: If it’s a guide, it opens at the part that says what to do in SocialBot, not at a generic explanation.
  es: Si es una guía, se abre en la parte que dice qué hacer en SocialBot, no en una explicación genérica.
- Privacy, termini, invito ai moderatori e sblocco hanno lo stesso aspetto del resto del sito e seguono il tema che hai scelto: erano rimaste scure e viola.
  en: Privacy, terms, the moderator invite and unlock look like the rest of the site and follow the theme you picked: they had stayed dark and purple.
  es: Privacidad, términos, la invitación a moderadores y el desbloqueo tienen el mismo aspecto que el resto del sitio y siguen el tema que elegiste: se habían quedado oscuros y morados.
- Su Kick il bot scrive con il tuo account, come su Twitch: prima provava con un account suo e Kick rifiutava, quindi in chat non usciva niente.
  en: On Kick the bot writes with your account, like on Twitch: before, it tried with an account of its own and Kick refused it, so nothing showed up in chat.
  es: En Kick el bot escribe con tu cuenta, como en Twitch: antes lo intentaba con una cuenta propia y Kick la rechazaba, así que en el chat no salía nada.
- La pagina pubblica è dello stesso colore del resto del bot e segue il tema che hai scelto, chiaro o scuro: prima era scura e basta, anche se avevi scelto chiaro.
  en: The public page has the same colors as the rest of the bot and follows the theme you picked, light or dark: before, it was always dark, even if you’d chosen light.
  es: La página pública tiene los mismos colores que el resto del bot y sigue el tema que elegiste, claro u oscuro: antes era oscura y punto, aunque hubieras elegido claro.
- Dalla pagina pubblica si arriva a guide, manuali e novità con un clic: prima stavano solo in fondo alla pagina.
  en: From the public page, guides, manuals and what’s new are one click away: before, they were only at the bottom of the page.
  es: Desde la página pública se llega a guías, manuales y novedades con un clic: antes solo estaban al final de la página.
- Quando condividi un link di SocialBot esce l'anteprima giusta: privacy, termini, invito ai moderatori, sblocco e mini app non ne avevano nessuna, e le chat mostravano una cartolina vecchia.
  en: When you share a SocialBot link, the right preview shows up: privacy, terms, the moderator invite, unlock and the mini app had none, and chats showed an old postcard.
  es: Cuando compartes un enlace de SocialBot sale la vista previa correcta: privacidad, términos, invitación a moderadores, desbloqueo y mini app no tenían ninguna, y los chats mostraban una postal vieja.
- Se Kick non manda niente, il pannello dice quale delle quattro cause è, e c'è un tasto per rifare l'iscrizione agli eventi senza ricollegare l'account.
  en: If Kick sends nothing, the panel tells you which of the four causes it is, and there’s a button to redo the event subscription without reconnecting your account.
  es: Si Kick no manda nada, el panel te dice cuál de las cuatro causas es, y hay un botón para rehacer la suscripción a los eventos sin volver a conectar la cuenta.
- Ci si registra anche con Kick: se trasmetti solo lì non ti serve un account Twitch, e le parti che senza Twitch non funzionerebbero il pannello te le dice spente invece di fingere.
  en: You can sign up with Kick too: if you only stream there you don’t need a Twitch account, and the panel shows the parts that wouldn’t work without Twitch as off instead of pretending.
  es: Ahora te puedes registrar también con Kick: si solo emites ahí no necesitas una cuenta de Twitch, y el panel te muestra apagadas las partes que sin Twitch no funcionarían, en lugar de fingir.
- Il bot funziona davvero su Kick: gli eventi che Kick ci mandava venivano rifiutati dal sito, quindi il collegamento riusciva e poi non arrivava niente.
  en: The bot really works on Kick: the site was rejecting the events Kick sent us, so the connection went through and then nothing arrived.
  es: El bot funciona de verdad en Kick: el sitio rechazaba los eventos que Kick nos mandaba, así que la conexión se hacía y luego no llegaba nada.
- Su Kick il bot non si ascolta più da solo: le sue risposte non contano come messaggi della chat.
  en: On Kick the bot no longer listens to itself: its replies don’t count as chat messages.
  es: En Kick el bot ya no se escucha a sí mismo: sus respuestas no cuentan como mensajes del chat.
- Il menù laterale si chiude cliccando fuori, non solo con la X: su schermi larghi restava aperto.
  en: The side menu closes when you click outside it, not just with the X: on wide screens it stayed open.
  es: El menú lateral se cierra haciendo clic fuera, no solo con la X: en pantallas anchas se quedaba abierto.
- Ci sono due manuali, uno per i giochi e uno per i moduli: cosa fa ogni comando, quanto costa, quanto paga, e cosa vuol dire ogni variabile. Li apri dalle schede Giochi e Comandi.
  en: There are two manuals, one for games and one for modules: what each command does, what it costs, what it pays, and what each variable means. You open them from the Games and Commands tabs.
  es: Hay dos manuales, uno para los juegos y otro para los módulos: qué hace cada comando, cuánto cuesta, cuánto paga y qué significa cada variable. Los abres desde las pestañas Juegos y Comandos.
- C'è una pagina Novità, e in cima al pannello trovi quello che è cambiato da quando non guardavi: se aggiungiamo qualcosa, adesso lo sai.
  en: There’s a What’s new page, and at the top of the panel you find what changed since you last looked: when we add something, now you know.
  es: Hay una página de Novedades, y arriba en el panel encuentras lo que cambió desde la última vez que miraste: si añadimos algo, ahora lo sabes.
- Le pagine che si aprono senza login tornano a funzionare: la home restava sotto il velo di caricamento, l'overlay in OBS era bianco, e l'invito ai moderatori e lo sblocco con passkey non facevano niente.
  en: Pages that open without logging in work again: the home page was stuck under the loading screen, the overlay in OBS was blank, and the moderator invite and passkey unlock did nothing.
  es: Las páginas que se abren sin iniciar sesión vuelven a funcionar: la portada se quedaba bajo el velo de carga, el overlay en OBS estaba en blanco, y la invitación y el desbloqueo con passkey no hacían nada.
- Il marchio nuovo: il logo nella barra in alto al posto della scritta, e la schermata di caricamento che respira invece dello sfondo.
  en: The new brand: the logo in the top bar instead of the wordmark, and a loading screen that breathes instead of the background.
  es: La marca nueva: el logo en la barra de arriba en lugar del texto, y la pantalla de carga que respira en vez del fondo.
- Il logo nuovo arriva anche a chi era già passato dal sito: prima restava incastrato quello vecchio nella linguetta del browser.
  en: The new logo reaches people who had already visited the site too: before, the old one stayed stuck in the browser tab.
  es: El logo nuevo llega también a quien ya había pasado por el sitio: antes el viejo se quedaba atascado en la pestaña del navegador.
- Nella scheda Giochi c'è "Inventa un gioco tuo": i giochi non sono più solo quelli pronti, te li costruisci come i comandi.
  en: The Games tab has “Make up your own game”: games are no longer just the ready-made ones, you build them like commands.
  es: En la pestaña Juegos está «Inventa tu propio juego»: los juegos ya no son solo los que vienen hechos, te los armas como los comandos.
- Sei ricette a punti da cui partire: slot, scommessa, regalo, furto, saldo e "dai punti".
  en: Six points recipes to start from: slots, bet, gift, heist, balance and “give points”.
  es: Seis recetas con puntos para empezar: tragaperras, apuesta, regalo, robo, saldo y «dar puntos».
- Il costo di un gioco può essere una cifra che scrive chi gioca, non solo un numero fisso.
  en: A game’s cost can be an amount the player types in, not just a fixed number.
  es: El costo de un juego puede ser una cifra que escribe quien juega, no solo un número fijo.
- Puoi aggiustare le monete di qualcuno a mano dal pannello, senza passare dalla chat.
  en: You can adjust someone’s coins by hand from the panel, without going through chat.
  es: Puedes ajustar las monedas de alguien a mano desde el panel, sin pasar por el chat.
- Nelle risposte a punti puoi usare la cifra davvero mossa e il nome di chi l'ha subita, così un furto racconta quello che è successo.
  en: In points replies you can use the amount actually moved and the name of whoever it happened to, so a heist tells what really happened.
  es: En las respuestas con puntos puedes usar la cifra que se movió de verdad y el nombre de quien la sufrió, así un robo cuenta lo que pasó.
- Un comando che ti sei costruito tu vince sempre su quello pronto con lo stesso nome.
  en: A command you built yourself always wins over a built-in one with the same name.
  es: Un comando que armaste tú siempre gana sobre el de serie con el mismo nombre.
- "Scarica i miei dati" funziona anche su iPhone: prima non partiva niente.
  en: “Download my data” works on iPhone too: before, nothing happened.
  es: «Descargar mis datos» funciona también en iPhone: antes no pasaba nada.
- La barra in alto si ritira quando non ci sta, invece di accavallarsi su schermi stretti.
  en: The top bar tucks away when it doesn’t fit, instead of overlapping on narrow screens.
  es: La barra de arriba se repliega cuando no cabe, en lugar de superponerse en pantallas estrechas.
- Le dirette dal browser (Studio Web) sono spente: erano promesse in ventun punti e non funzionavano.
  en: Streaming from the browser (Web Studio) is turned off: it was promised in twenty-one places and didn’t work.
  es: Las transmisiones desde el navegador (Estudio Web) están apagadas: se prometían en veintiún lugares y no funcionaban.

## 2026-08-29

- Due classifiche separate: una del pubblico e una dello staff, così i moderatori non coprono più i primi posti.
  en: Two separate leaderboards: one for the audience and one for the staff, so mods no longer take up the top spots.
  es: Dos clasificaciones separadas: una del público y otra del staff, así los moderadores ya no ocupan los primeros puestos.
- Il premio in VIP salta chi ce l'ha già per sempre e passa al successivo, invece di accorciarglielo.
  en: The VIP prize skips anyone who already has VIP for good and moves on to the next person, instead of shortening theirs.
  es: El premio de VIP se salta a quien ya lo tiene para siempre y pasa al siguiente, en lugar de acortárselo.
- La barra "non hai salvato" indica il salva della zona che stai modificando, e sparisce quando salvi lì.
  en: The “not saved” bar points to the Save button of the area you’re editing, and disappears when you save there.
  es: La barra de «no guardado» señala el botón Guardar de la zona que estás editando, y desaparece cuando guardas ahí.
- Le immagini che arrivano da fuori, emote comprese, non si rompono più.
  en: Images that come from outside, emotes included, no longer break.
  es: Las imágenes que llegan de fuera, emotes incluidos, ya no se rompen.

## 2026-08-28

- Caricare emote nuove su 7TV funziona di nuovo.
  en: Uploading new emotes to 7TV works again.
  es: Subir emotes nuevos a 7TV vuelve a funcionar.
- Il bot parla su Kick: comandi, moderazione e avvisi, con lo stesso pannello.
  en: The bot talks on Kick: commands, moderation and alerts, from the same panel.
  es: El bot habla en Kick: comandos, moderación y avisos, con el mismo panel.
- Un !comando scritto su Kick non riceve più la risposta su Twitch.
  en: A !command typed on Kick no longer gets its reply on Twitch.
  es: Un !comando escrito en Kick ya no recibe la respuesta en Twitch.
- Puoi scegliere su quali piattaforme gira ogni singolo comando; quelli che hai già restano come stanno.
  en: You can choose which platforms each command runs on; the ones you already have stay as they are.
  es: Puedes elegir en qué plataformas funciona cada comando; los que ya tienes se quedan como están.
- L'avviso di diretta è uno solo per tutte le piattaforme, non uno per ognuna.
  en: The go-live alert is a single one for all platforms, not one for each.
  es: El aviso de directo es uno solo para todas las plataformas, no uno para cada una.
- Porti qui i comandi che hai già su un altro bot, senza riscriverli a mano.
  en: You can bring over the commands you already have on another bot, without retyping them by hand.
  es: Puedes traer aquí los comandos que ya tienes en otro bot, sin reescribirlos a mano.
- Puoi scaricare tutti i tuoi dati quando vuoi, in un file solo.
  en: You can download all your data whenever you want, in a single file.
  es: Puedes descargar todos tus datos cuando quieras, en un solo archivo.
- La libreria dei media si apre da ogni campo dove serve un'immagine o un suono, non solo dalla sua scheda.
  en: The media library opens from any field that needs an image or a sound, not just from its own tab.
  es: La biblioteca de medios se abre desde cualquier campo que necesite una imagen o un sonido, no solo desde su pestaña.
- Telegram: "Rileva gruppo" non dà più errore.
  en: Telegram: “Detect group” no longer throws an error.
  es: Telegram: «Detectar grupo» ya no da error.
- Se finisci su una pagina senza cruscotto, adesso c'è come tornare indietro.
  en: If you end up on a page without the dashboard, there’s now a way back.
  es: Si terminas en una página sin el panel, ahora hay forma de volver atrás.
