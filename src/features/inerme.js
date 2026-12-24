// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LO SPAM CHE HO VISTO E NON POSSO TOGLIERE. Riconoscerlo e lasciarlo li' in
// silenzio e' il caso peggiore: chi trasmette crede che la chat sia difesa. Si
// dice una volta al giorno per piattaforma, con la strada per rimediare.
import { streamers } from '../db.js';
import { config } from '../config.js';
import { avvisaStreamer } from './recapito.js';

const TESTI = {
  // manca il permesso: si concede in due clic
  kick: {
    oggetto: { it: 'Su Kick lo spam passa, e non posso fermarlo', en: 'Spam gets through on Kick, and I cannot stop it', es: 'En Kick el spam pasa y no puedo pararlo' },
    testo: {
      it: 'Ho appena riconosciuto uno spam nella tua chat di Kick, ma Kick non mi ha ancora dato il permesso di togliere i messaggi. Concedimi la moderazione e da lì in poi lo fermo da solo.',
      en: 'I just spotted spam in your Kick chat, but Kick has not given me permission to remove messages yet. Grant me moderation and from then on I stop it by myself.',
      es: 'Acabo de reconocer spam en tu chat de Kick, pero Kick aún no me ha dado permiso para quitar mensajes. Concédeme la moderación y desde ese momento lo paro yo solo.' },
  },
  // il permesso c'e', ed e' Kick che ha detto di no
  kickNo: (perche) => ({
    oggetto: { it: 'Kick non mi ha fatto togliere uno spam', en: 'Kick did not let me remove a spam message', es: 'Kick no me dejó quitar un spam' },
    testo: {
      it: `Ho riconosciuto uno spam nella tua chat di Kick, ma il messaggio è rimasto (${perche || 'Kick ha detto di no'}). Se succede ancora, ricollega Kick dalla scheda Account.`,
      en: `I spotted spam in your Kick chat, but the message stayed (${perche || 'Kick said no'}). If it happens again, reconnect Kick from the Account tab.`,
      es: `Reconocí spam en tu chat de Kick, pero el mensaje se quedó (${perche || 'Kick dijo que no'}). Si vuelve a pasar, vuelve a conectar Kick desde la pestaña Cuenta.` },
  }),
  twitch: (perche) => ({
    oggetto: { it: 'Lo spam resta in chat', en: 'Spam stays in your chat', es: 'El spam se queda en el chat' },
    testo: {
      it: `L'antispam ha riconosciuto uno spam ma non è riuscito a cancellarlo (${perche || 'Twitch ha detto di no'}). Di solito il bot non è moderatore nel canale: scrivi /mod e il nome del bot in chat.`,
      en: `The antispam caught spam but could not delete it (${perche || 'Twitch said no'}). Usually the bot is not a moderator in the channel: type /mod and the bot's name in chat.`,
      es: `El antispam detectó spam pero no pudo borrarlo (${perche || 'Twitch dijo que no'}). Normalmente el bot no es moderador del canal: escribe /mod y el nombre del bot en el chat.` },
  }),
};

export function diInerme(canale, piattaforma, perche = '', { ora = Date.now() } = {}) {
  const kick = piattaforma === 'kick', senza = kick && perche === 'permesso mancante';
  // «Su Kick va bene cosi'» vale anche qui (features/fermi.js)
  if (senza && streamers.get(canale)?.settings?.avvisi?.['difesa-kick']?.mai) return Promise.resolve(null);
  const t = senza ? TESTI.kick : kick ? TESTI.kickNo(perche) : TESTI.twitch(perche);
  const strada = senza ? '/auth/kick?mod=1' : '';
  return avvisaStreamer(canale, {
    ...t, chiave: `${kick ? 'antispamkick' : 'antispam'}-${new Date(ora).toISOString().slice(0, 10)}`,
    vai: strada || (kick ? 'account' : 'regole'), link: strada && config.baseUrl.replace(/\/$/, '') + strada,
  }).catch(() => null);
}
