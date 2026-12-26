// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// L'USCITA DI UNA VERSIONE GRANDE (docs/NOTIFICHE.md, «Prima solo tu, poi tutti»).
//
// Fra «e' sul server» e «la vedono tutti» c'e' un momento in cui la guarda solo
// chi il sito lo gestisce. La domanda e' una, `aperta()`, e la fanno tutti da qui:
// la finestra, il film in home, la riga delle novita' e il pacchetto dell'app.
// Si apre da sola: `esce` e' 0 finche' si prova, e l'aggiornamento che la rende
// pubblica ci scrive la data. Passata quella, e' di tutti senza toccare altro.
import { normScelte } from './notifiche.js';

export const VERSIONE = Object.freeze({ nome: '1.0', app: '1.0.0', esce: Date.UTC(2026, 11, 26, 8, 30), raccontoFino: Date.UTC(2027, 1, 1) });

const numero = (v) => String(v).split('.').reduce((t, n) => t * 1000 + (Number(n) || 0), 0);

export function creaUscita(v = VERSIONE) {
  const aperta = (ora = Date.now()) => v.esce > 0 && ora >= v.esce;
  return {
    nome: v.nome, aperta,
    // Le app da qui in su aspettano la versione grande, correzioni comprese.
    appChiusa: (versione, ora) => !aperta(ora) && numero(versione) >= numero(v.app),
    // La finestra esce una volta sola a persona, e mai a chi si e' iscritto quando
    // era gia' uscita: per lui e' il sito e basta.
    daMostrare: (suo, { admin = false, ora } = {}) => (suo && (aperta(ora) ? suo.requested_at < v.esce : admin)
      && suo.settings?.versioneVista !== v.nome && normScelte(suo.settings?.notifiche).versioni ? v.nome : ''),
    // «Guarda com'e' nato»: il filmato si rivede per un po', poi il tasto se ne va.
    siRacconta: (ora = Date.now()) => ora < v.raccontoFino,
  };
}
