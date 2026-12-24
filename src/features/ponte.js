// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA PAROLA DEL PONTE (docs/DIRETTA.md, «Quando le reti non si parlano»).
//
// Il ponte sta su internet e non vede niente del bot: ne' il .env ne' i dati.
// Hanno in comune una cartella con dentro una parola sola, che il bot inventa la
// prima volta. Con quella il bot firma i permessi a tempo, e il ponte li
// riconosce. Persa la cartella se ne fa un'altra: non c'e' niente da salvare.
import { createHmac, randomBytes } from 'node:crypto';
import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export function parolaPonte(cartella, regno) {
  if (!cartella) return '';
  const file = join(cartella, 'ponte');
  try { const x = JSON.parse(readFileSync(file, 'utf8')); if (x.segreto?.length >= 32 && x.regno === regno) return x.segreto; } catch { /* la prima volta non c'e' */ }
  const segreto = randomBytes(32).toString('base64url');
  try {
    writeFileSync(file + '.nuovo', JSON.stringify({ segreto, regno }), { mode: 0o644 });
    renameSync(file + '.nuovo', file);
    return segreto;
  } catch (e) { console.warn('[ponte] non riesco a scrivere la parola:', e.code); return ''; }
}

// Il ponte che i dispositivi useranno: quello dichiarato a mano nel .env, se
// c'e', altrimenti il nostro. Prima UDP (il video ci sta meglio), poi TCP per le
// reti che l'UDP non lo fanno passare.
export function ponteDaUsare({ turnUrl, turnSegreto, ponteCartella, baseUrl }) {
  if (turnUrl && turnSegreto) return { url: turnUrl, segreto: turnSegreto };
  const casa = new URL(baseUrl).hostname, segreto = parolaPonte(ponteCartella, casa);
  return segreto ? { url: ['udp', 'tcp'].map((t) => `turn:${casa}:3478?transport=${t}`).join(','), segreto, portinaio: creaPortinaio({ cartella: ponteCartella, segreto }) } : null;
}

const firma = (segreto, x, n) => createHmac('sha256', segreto).update(x).digest('base64url').slice(0, n);
export const segnoCanale = (segreto, login) => firma(segreto, 'canale ' + String(login).toLowerCase(), 16);

// IL PORTINAIO (docs/DIRETTA.md). La porta del ponte e' per chi e' entrato: la
// regia con la sua sessione, il telefono con la sua chiave. Finche' sono
// collegati al sito il loro indirizzo sta in lista; due minuti dopo che se ne
// sono andati non c'e' piu', e un dispositivo tolto esce subito. Della rete da cui
// arriva il video a volte il sito vede un altro indirizzo: quello lo dice il
// dispositivo, da autenticato, coi suoi candidati. In lista ci va un segno, mai
// l'indirizzo. Al riavvio si riparte da quella scritta: una diretta non cade.
export const LIMITI_PORTINAIO = Object.freeze({ valeS: 120, rinnovaS: 60, indirizzi: 4, prontoMs: 600 });
const IP4 = /^(?:::ffff:)?((?:\d{1,3}\.){3}\d{1,3})$/i;
export function creaPortinaio({ cartella, segreto, ora = () => Date.now() }) {
  const file = join(cartella, 'ammessi'), dentro = new Map();
  let vecchi = {}, scritto = '';
  try { vecchi = JSON.parse(readFileSync(file, 'utf8')) || {}; } catch { /* la prima volta */ }
  const adesso = () => Math.floor(ora() / 1000);

  function scrivi() {
    const t = adesso(), lista = {};
    const aggiungi = (segno, canale, scade) => { if (scade > t) { const x = (lista[segno] ||= {}); x[canale] = Math.max(x[canale] || 0, scade); } };
    for (const [segno, x] of Object.entries(vecchi)) for (const [canale, scade] of Object.entries(x || {})) aggiungi(segno, canale, Number(scade));
    for (const [k, v] of dentro) {
      for (const [segno, scade] of v.ip) { if (scade <= t) { v.ip.delete(segno); v.da.delete(segno); } else aggiungi(segno, v.canale, scade); }
      if (!v.ip.size) dentro.delete(k);
    }
    const testo = JSON.stringify(lista);
    if (testo === scritto) return;
    try {
      writeFileSync(file + '.nuovo', testo, { mode: 0o644 });
      renameSync(file + '.nuovo', file);
      scritto = testo;
    } catch (e) { console.warn('[ponte] non riesco a scrivere chi puo\' passare:', e.code); }
  }

  return {
    // Torna fra quanti ms il ponte lo fa passare: chi ha solo il TCP bussa una volta sola.
    entra(login, chi, ip) {
      const v4 = IP4.exec(String(ip || ''))?.[1];
      if (!v4) return 0;
      const k = `${String(login).toLowerCase()}|${chi}`, segno = firma(segreto, 'ip ' + v4, 22), t = adesso();
      let v = dentro.get(k);
      if (!v) dentro.set(k, v = { canale: segnoCanale(segreto, login), ip: new Map(), da: new Map() });
      if (!v.ip.has(segno)) v.da.set(segno, ora());
      const manca = Math.max(0, v.da.get(segno) + LIMITI_PORTINAIO.prontoMs - ora());
      if (v.ip.has(segno) && v.ip.get(segno) - t > LIMITI_PORTINAIO.rinnovaS) return manca;
      v.ip.delete(segno); v.ip.set(segno, t + LIMITI_PORTINAIO.valeS);
      while (v.ip.size > LIMITI_PORTINAIO.indirizzi) { const primo = v.ip.keys().next().value; v.ip.delete(primo); v.da.delete(primo); }
      scrivi();
      return manca;
    },
    // Chi viene tolto perde anche quello che restava dalla lista di prima del riavvio.
    esce(login, chi) {
      const k = `${String(login).toLowerCase()}|${chi}`, v = dentro.get(k), canale = segnoCanale(segreto, login);
      dentro.delete(k);
      for (const segno of v ? v.ip.keys() : Object.keys(vecchi)) if (vecchi[segno]) delete vecchi[segno][canale];
      scrivi();
    },
    // Tiene in lista gli indirizzi di chi e' ancora collegato.
    resta(login, chi) {
      const v = dentro.get(`${String(login).toLowerCase()}|${chi}`), t = adesso();
      if (!v) return;
      for (const segno of v.ip.keys()) v.ip.set(segno, t + LIMITI_PORTINAIO.valeS);
      scrivi();
    },
  };
}
