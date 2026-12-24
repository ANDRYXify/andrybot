// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
export const PAUSE = Object.freeze([60, 600, 3600]);
const UNITA = [[604800, 'settimana', 'settimane', 'week', 'weeks', 'semana', 'semanas'], [86400, 'giorno', 'giorni', 'day', 'days', 'día', 'días'], [3600, 'ora', 'ore', 'hour', 'hours', 'hora', 'horas'], [60, 'minuto', 'minuti', 'minute', 'minutes', 'minuto', 'minutos'], [1, 'secondo', 'secondi', 'second', 'seconds', 'segundo', 'segundos']];

export function durata(L, s) {
  const [u, ...n] = UNITA.find(([u]) => s >= u && s % u === 0) || UNITA.at(-1), q = Math.round(s / u), x = q === 1 ? 0 : 1;
  return `${q} ${L(n[x], n[2 + x], n[4 + x])}`;
}

export function secondiDa(testo) {
  const m = /^\s*(\d+(?:[.,]\d+)?)\s*([a-zìí]*)\s*$/i.exec(String(testo || '')); if (!m) return 0;
  const u = m[2].toLowerCase(), per = !u ? 60 : /^(sett|sem|w)/.test(u) ? 604800 : { s: 1, m: 60, h: 3600, o: 3600, g: 86400, d: 86400 }[u[0]] || 0;
  return Math.round(Number(m[1].replace(',', '.')) * per);
}

export function testoDi(riga) {
  let t = '', dopo = false;
  for (const n of riga.childNodes) {
    if (n.nodeType === 1 && n.classList.contains('studio-chat-user')) { dopo = true; continue; }
    if (dopo) t += n.nodeType === 3 ? n.data : n.classList.contains('studio-chat-emote') ? n.alt : '';
  }
  return t.replace(/^:/, '').trim();
}

export function vociRiga({ L, riga, nome, puo, mia, pausa, fai, chiediPausa, chiediBan, copia, profilo }) {
  const { mid, uid, tolto } = riga, v = [], fuori = tolto === 'ban' || tolto === 'timeout';
  if (puo && !mia) {
    if (fuori && uid) v.push({ testo: tolto === 'ban' ? L('Riammetti in chat', 'Unban', 'Readmitir en el chat') : L('Togli la pausa', 'End the timeout', 'Quitar la pausa'), fai: () => fai('riammetti') });
    if (mid && !tolto) v.push({ testo: L('Togli il messaggio', 'Remove the message', 'Quitar el mensaje'), fai: () => fai('cancella') });
    if (uid && !fuori) for (const s of [...new Set([...PAUSE, pausa])].filter((s) => s > 0).sort((a, b) => a - b)) v.push({ testo: L(`Pausa di ${durata(L, s)}`, `Time out for ${durata(L, s)}`, `Pausa de ${durata(L, s)}`), fai: () => fai('pausa', { secondi: s }) });
    if (uid && !fuori) v.push({ testo: L('Pausa di…', 'Time out for…', 'Pausa de…'), fai: chiediPausa });
    if (uid && tolto !== 'ban') v.push('-', { testo: L(`Banna ${nome}…`, `Ban ${nome}…`, `Banear a ${nome}…`), fai: chiediBan });
    v.push('-');
  }
  v.push({ testo: L('Copia il messaggio', 'Copy the message', 'Copiar el mensaje'), fai: copia });
  if (profilo) v.push({ testo: L('Vedi il profilo', 'See the profile', 'Ver el perfil'), fai: profilo });
  return v;
}
