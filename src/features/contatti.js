// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// SCRIVERCI DAL SITO (/contatti). Un messaggio e' un tema, un testo e il modo
// di rispondere (una mail, o un contatto social). Si tiene sul server, gli
// ultimi MAX, e parte un avviso all'amministratore: se Telegram e la mail non
// partono, il messaggio resta comunque nel pannello admin, non si perde.
// Niente di quello che arriva qui apre o cambia un conto.
import crypto from 'node:crypto';
import { statoVivo } from '../db.js';
import { contattiPuliti } from './ingresso-aiuto.js';

export const TEMI = ['domanda', 'problema', 'sospeso', 'soldi', 'dati', 'altro'];
export const MAX = 200;
export const TESTO_MAX = 2000;
const DOVE = ['_server', 'contatti'];

const riga = (x, max) => String(x ?? '').replace(/[\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
const testoPulito = (x) => String(x ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, TESTO_MAX);

// Dal modulo al messaggio. `conto` e' chi ha scritto quando e' entrato: lo
// mette il server, non il modulo.
export function messaggioDa(b, { conto = '', ora = Date.now() } = {}) {
  const testo = testoPulito(b?.testo);
  if (testo.length < 5) return { errore: 'testo' };
  const risposta = contattiPuliti(b?.contatti || {});
  if (!Object.keys(risposta).length) return { errore: 'contatti' };
  return {
    messaggio: {
      id: crypto.randomBytes(6).toString('hex'),
      ts: ora,
      tema: TEMI.includes(b?.tema) ? b.tema : 'altro',
      nome: riga(b?.nome, 80),
      conto: riga(conto, 120),
      lingua: ['it', 'en', 'es'].includes(b?.lingua) ? b.lingua : 'it',
      risposta,
      testo,
      letto: false,
    },
  };
}

export const elenco = () => (statoVivo.leggi(...DOVE)?.voci || []);

export function salva(m) {
  const voci = [m, ...elenco().filter((x) => x.id !== m.id)].slice(0, MAX);
  statoVivo.scrivi(...DOVE, { voci });
  return voci.length;
}

export function segnaLetto(id, letto = true) {
  const voci = elenco();
  const v = voci.find((x) => x.id === id);
  if (!v) return false;
  v.letto = !!letto;
  statoVivo.scrivi(...DOVE, { voci });
  return true;
}

export function avvisoPer(m, base = '') {
  const come = Object.entries(m.risposta).map(([k, v]) => `${k}: ${v}`).join(', ');
  const chi = [m.nome, m.conto && m.conto !== m.nome ? `(${m.conto})` : ''].filter(Boolean).join(' ') || 'qualcuno';
  return {
    chiave: 'contatti-' + m.id,
    oggetto: `Un messaggio dal sito: ${m.tema}`,
    testo: `${chi} ti scrive (${m.lingua}). Rispondi a ${come}.\n\n${m.testo}`,
    link: base ? base.replace(/\/+$/, '') + '/' : '',
  };
}
