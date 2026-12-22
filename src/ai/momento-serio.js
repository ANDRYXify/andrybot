// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// E' IL MOMENTO DI SCHERZARE?
//
// Un elenco di parole gravi non basta: su messaggi mai visti se ne lasciava
// scappare quattro su dieci, perche' il dolore si dice di striscio. Quindi la
// domanda e' rovesciata: una riga e' leggera quando SI CAPISCE che lo e' — si
// ride, si parla di gioco, non si parla di se'. Tre risposte:
//
//   grave    lo dice chiaro: il bot sospende le cose sue per un po' (momenti.js)
//   incerto  parla di se' e non si capisce: si puo' rispondere, ma con garbo e
//            senza battute
//   leggero  il resto
//
// I due sbagli non costano uguale: una battuta persa non la nota nessuno, una
// battuta su un lutto non la dimentica nessuno.
const piana = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ');

// gravi comunque, anche con una risata accanto
const SEMPRE = /\b(suicid|autoles|farla finita|(tolt[oa]|toglier\w+) la vita|cancro|tumor|chemio|funeral|ricover|terapia intensiva|pronto soccorso|depress|cancer|chemo|kill myself|self harm|passed away|matarme|quitarme la vida)/;
const GRAVI = /\b(ospedal|operazion|intervento chirurg|diagnos|terapia|lutto|incident|licenziat|separat|divorzi|pensieri (neri|brutti)|non ce la faccio|mi sento (vuot|sol|mal|inutil)|crisi|sfratt|debit|in rosso|risparmi|affitto|bollett|multa|perso (il )?lavor|sta(nno)? male|non sto bene|ansia|panico|piang|mi ha(nno)? lasciat|litig|maltratt|violenz|malat|denunc|cassa integrazione|disoccupat|(sono|mi sento|sto) (distrutt|a pezzi)|bloccato il conto|chius[oa] con|chiudendo con|finita con|hospital|surgery|panic attack|anxiety|grieving|broke up|got fired|lost my job|accidente|cirugia|ansiedad|fallecio|despidieron|me siento (mal|sol|vaci))/;
// quello che gli ALTRI rispondono: se consolano, il momento e' serio
const CONSOLA = /\b(mi dispiace (tanto|molto|davvero)|condoglianz|ti siam[oa] vicin|ti sono vicin|un abbraccio forte|so sorry|sorry for your loss|lo siento mucho|mucho animo)/;
const LUTTO = /\b(mort[oaie]|scompars[oa]|venut[oa] a mancare|mancat[oa]|pers[oa]|died|dead|lost|murio|muerto|perdi)\b/;
const CARI = /\b(nonn[oaie]|mamma|madre|papa|padre|fratello|sorella|zi[oa]|cugin[oa]|amic[oa]|cane|gatt[oa]|figli[oa]?|marito|moglie|ragazz[oa]|compagn[oa]|mom|mum|mother|dad|father|brother|sister|grandma|grandpa|friend|dog|cat|wife|husband|son|daughter|abuel[oa]|hermano|hermana|amig[oa]|perro|gato|hij[oa]|marido|mujer)\b/;
const RIDE = /(ah){2,}|(ja){2,}|(ha){2,}|\blo+l\b|\blmf?ao\b|\bx+d+\b|\bkekw\b|dal ridere|dalle risate|😂|🤣|😆/;
const GIOCO = /\b(boss|livello|level|nivel|gioco|game|juego|partita|match|clip|run|salto|checkpoint|nemic[oi]|enemy|lobby|ranked|meme|build|respawn|skin|loot|lag|bug)\b/;
const DI_SE = /\b(io|mi|mio|mia|miei|mie|sono|ho|sto|non riesco|nessuno|da sol[oa]|aiuto|paura|vita|casa|famiglia|medico|i m|i am|my|me|yo|estoy|tengo|mis?)\b/;
// «grazie» e «ciao» non provano niente: anche chi sta male e' educato
const LEGGERO = /\b(gg|hype|live|stream|sub|follow|chat|raid|emote|caffe|pizza|birra|epic[oa]|figat[ae]|bell[oaie]|bellissim[oa]|adoro|love)\b/;

export function gravita(testo) {
  const t = piana(testo);
  if (!t.trim()) return 'leggero';
  if (SEMPRE.test(t)) return 'grave';
  if (LUTTO.test(t) && CARI.test(t) && !RIDE.test(t) && !GIOCO.test(t)) return 'grave';
  if (RIDE.test(t) || GIOCO.test(t)) return 'leggero';
  if (GRAVI.test(t) || CONSOLA.test(t)) return 'grave';
  return DI_SE.test(t) && !LEGGERO.test(t) ? 'incerto' : 'leggero';
}

// Per quanto sospende le cose sue: lo sceglie lo streamer, 0 = mai.
export const PAUSE_MIN = [0, 5, 15, 30];
export const PAUSA_BASE = 15;
export const normPausa = (n) => (PAUSE_MIN.includes(Number(n)) && n !== null && n !== '' ? Number(n) : PAUSA_BASE);
