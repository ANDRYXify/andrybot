// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// CHI È NATO INSIEME E ARRIVA INSIEME.
//
// Un attacco cambia passo, nomi e frasi: li sceglie chi attacca. Non sceglie
// invece quando sono nati i suoi account, che si registrano a infornate, decine
// in pochi minuti. Fra persone vere nascere negli stessi minuti e poi arrivare
// nello stesso momento non capita, e quanto «non capita» si calcola.
//
// Qui non si chiede niente a Twitch e non si tocca nessuno: entra un gruppo di
// arrivi col loro profilo, esce chi è legato agli altri dalla nascita e se il
// gruppo, nel suo insieme, è troppo vuoto per essere un pubblico. Il modello
// per esteso: docs/SCUDO.md, «Nati insieme».

import { codaPoisson } from './follower-giudizio.js';

const MINUTO = 60_000, ORA = 60 * MINUTO, GIORNO = 24 * ORA;

// Quanto larga può essere un'infornata: dieci minuti, un'ora, un giorno. Più è
// larga, più account servono perché non sia un caso.
export const FINESTRE = [10 * MINUTO, ORA, GIORNO];
// Chi si iscrive a Twitch per seguire te nasce poco prima di arrivare: due di
// loro nascono insieme perché sono arrivati insieme, e non prova niente.
export const APPENA_NATO = ORA;
// Il caso peggiore che si concede alle persone: una su quattro iscritta
// nell'ultimo mese, tutte sparse in quei trenta giorni.
const RECENTI = 1 / 4, MESE = 30 * GIORNO;
// Quante volte su mille un gruppo di gente vera può sembrare un'infornata.
const PER_CASO = 0.001;

// Quanti nati nella stessa finestra servono, in un gruppo di `n`, per escludere
// il caso. Gli amici che si sono iscritti la stessa sera li tiene fuori `minimo`,
// che cresce con la finestra: quattro nello stesso quarto d'ora sono una tavolata,
// otto nello stesso giorno pure.
export function sogliaNati(n, finestra, minimo) {
  const attesi = (n - 1) * RECENTI * (finestra / MESE);
  let k = minimo;
  while (n * codaPoisson(attesi, k - 1) >= PER_CASO) k++;
  return k;
}

const vuoto = (p) => !!p?.foto && !!p?.bio;
const natoOra = (v) => v.ts - v.profilo.creato < APPENA_NATO;
// Affiliati e partner hanno passato le soglie di Twitch: una fabbrica non ci arriva.
const conStoria = (p) => p?.tipo === 'affiliate' || p?.tipo === 'partner';

// `voci`: [{ userId, ts, profilo: { creato, foto, bio, tipo } }].
// Torna { nati: Set(userId), appena: Set(userId), vuoti: { quanti, su, troppi } }.
export function esamina(voci, { minimo = 5, vuotiNormali = 0.6 } = {}) {
  const tutte = voci.filter((v) => v.profilo?.creato);
  const appena = new Set(tutte.filter(natoOra).map((v) => v.userId));
  const noti = tutte.filter((v) => !appena.has(v.userId) && !conStoria(v.profilo)).sort((a, b) => a.profilo.creato - b.profilo.creato);
  // Dalla finestra più stretta alla più larga, e chi è già spiegato da una esce
  // dal conto delle altre: sennò cinquanta bot nati in dieci minuti tirerebbero
  // dentro la persona che si è iscritta quello stesso giorno per conto suo.
  const nati = new Set();
  for (const [i, w] of FINESTRE.entries()) {
    const resto = noti.filter((v) => !nati.has(v.userId));
    const k = sogliaNati(resto.length, w, minimo + 2 * i);
    for (let da = 0, a = 0; a < resto.length; a++) {
      while (resto[a].profilo.creato - resto[da].profilo.creato > w) da++;
      if (a - da + 1 >= k) for (let j = da; j <= a; j++) nati.add(resto[j].userId);
    }
  }
  const quanti = noti.filter((v) => vuoto(v.profilo)).length;
  return { nati, appena, vuoti: { quanti, su: noti.length, troppi: troppiVuoti(quanti, noti.length, vuotiNormali) } };
}

// Senza foto e senza bio è metà del pubblico; tutti quanti no. La probabilità
// che `n` persone prese a caso siano vuote almeno in `quanti` (binomiale).
export function troppiVuoti(quanti, n, normale) {
  if (n < 15 || quanti < n * normale) return false;
  let termine = (1 - normale) ** n, sotto = 0;
  for (let i = 0; i < quanti; i++) { sotto += termine; termine *= ((n - i) / (i + 1)) * (normale / (1 - normale)); }
  return 1 - sotto < PER_CASO;
}

export const profiloDa = (u) => ({
  creato: Date.parse(u?.created_at || '') || 0,
  foto: /user-default-pictures/i.test(u?.profile_image_url || ''),
  bio: !String(u?.description || '').trim(),
  tipo: u?.broadcaster_type || '',
});
