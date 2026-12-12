// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LE PRESENZE DA FUORI: il bot le conta nello stesso giro delle ore, saluta al
// messaggio, risponde ai comandi del registro; il pannello le regola e le
// mostra; il manuale e la vetrina le raccontano.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { COMANDI, MODULI } from '../../src/features/comandi-registro.js';
import { MANUALI } from '../../src/web/manuali.js';
import { FUNZIONI_VETRINA } from '../../src/web/vetrina-vista.js';
const RAD = join(dirname(fileURLToPath(import.meta.url)), '../..');
const leggi = (p) => readFileSync(join(RAD, p), 'utf8');
const BOT = leggi('src/bot.js');
const APP = leggi('src/web/public/app.js');
const SRV = leggi('src/web/server.js');
const MOD = leggi('src/features/modules.js');

test('il bot: stesso giro delle ore, saluto al messaggio, comandi nel vaglio', () => {
  const tick = BOT.slice(BOT.indexOf('async _tickWatchtime() {'), BOT.indexOf('  _giro() {'));
  assert.ok(tick.includes('presenze.giroDiretta(login, { streamId: diretta.corrente, chatters: presenti, ora, decisa: !!attivita })'), 'la lista di chi c\'e\' e\' la stessa delle ore e delle monete, nessuna chiamata in piu\'');
  assert.ok(tick.includes('watchtime.accredita(login, presenti, passoSec);') && tick.includes('games.giroMonete(login, presenti,'), 'una lista sola per i tre giri');
  assert.ok(tick.includes('for (const t of presenze.annunciDi(login, esito)) this._direAllaSerata(login, t, { suTwitch: !!stream });'), 'i traguardi nelle chat in onda');
  const msg = BOT.slice(BOT.indexOf('_elaboraMessaggio(login, msg, onMessage, parla'), BOT.indexOf('const suo = personalizzati.suoComando(login, msg.text);'));
  assert.ok(msg.includes('presenze.suMessaggio(msg, parla, { live, arrivo, tace: accolto.riguarda });'), 'il saluto sta sul messaggio, prima dei comandi (e tace per chi ha la sua accoglienza)');
  const tubo = BOT.slice(BOT.indexOf('async _gestisciMessaggio('), BOT.indexOf('  _elaboraMessaggio(login'));
  const [bot, arrivo, scritto, spam] = ['antibot?.controllaChat(msg)', 'presenze.segnaArrivo(msg)', 'scriventi.segna(msg)', 'antispam.tryAntispam('].map((x) => tubo.indexOf(x));
  assert.ok(bot > 0 && arrivo > bot && spam > arrivo, 'chi scrive e\' arrivato prima dell\'antispam, e dopo l\'anti-bot: un follow-bot noto non e\' una persona');
  assert.ok(scritto > arrivo && spam > scritto, 'e ha scritto (su Kick e\' cosi\' che si sa chi c\'e\'), allo stesso punto');
  assert.ok(BOT.includes('try { presenze.tryComando(cmdMsg, parla); }'), 'i comandi passano dal vaglio (rinomini, spento, riservato)');
});

test('il registro: famiglia con il suo file, due comandi, e la demo li copre', () => {
  assert.equal(MODULI.presenze?.file, 'presenze.js');
  const ids = COMANDI.filter((c) => c.modulo === 'presenze').map((c) => c.id).sort();
  assert.deepEqual(ids, ['classificaserie', 'serie']);
  for (const id of ids) assert.ok(APP.includes(`{ id: "${id}", modulo: "presenze"`), `demo senza ${id}`);
  assert.ok(MOD.includes("serie: serieText,") && MOD.includes("recordserie: recordText,"), 'le variabili dei Moduli');
});

test('il pannello: la carta con i due testi, il salvataggio, la classifica in Statistiche; il server normalizza e risponde', () => {
  for (const id of ['pr-attivo', 'pr-bonus', 'pr-tetto', 'pr-annuncia', 'pr-saluti', 'pr-primaVolta', 'pr-bentornato', 'pr-giorni', 'pr-soloLive', 'btn-salva-presenze', 'lista-presenze']) {
    assert.ok(APP.includes(`id="${id}"`), `manca #${id}`);
  }
  assert.ok(APP.includes("await salvaImpostazioni({ presenze: {"));
  assert.ok(SRV.includes("if (b.presenze !== undefined) out.presenze = presenze.normalizza(b.presenze, s.settings?.presenze);"));
  // Le serie non si contano due volte: la scheda Statistiche le chiede al modulo
  // delle statistiche, che a sua volta le chiede a chi le tiene.
  const st = leggi('src/features/statistiche.js');
  assert.match(st, /presenze: presenze\.classifica\(ch, n\)/, 'la classifica delle presenze viene da chi la tiene');
  assert.ok(APP.includes("presenze: [\n        { user: 'il_nonno', serie: 27"), 'la demo mostra chi c\'e\' sempre');
});

test('il manuale e la vetrina lo raccontano', () => {
  // L'apostrofo del pannello e' quello tipografico: si cerca la parola, non il segno.
  const testo = JSON.stringify(MANUALI).replace(/’/g, "'");
  for (const parola of ['!serie', '!classificaserie', '$serie', '$dirette', '$recordserie', 'Presenze e saluti', "Chi c'è sempre", 'dieci minuti']) {
    assert.ok(testo.includes(parola), `il manuale non dice «${parola}»`);
  }
  const voci = FUNZIONI_VETRINA.flatMap((g) => g.voci);
  assert.ok(voci.some((v) => v.t[0] === 'Serie di presenze' && v.scheda === 'presenza'), 'la serie di presenze sta nella scheda Presenza (docs/MENU.md)');
  assert.ok(voci.some((v) => v.t[0] === 'Si ricorda chi c’era' && /Saluta chi scrive per la prima volta/.test(v.d[0])));
});
