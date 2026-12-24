// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Cancello dell'ESPOSIZIONE: cosa arriva davvero da internet.
//
// Una scansione del server ha trovato tre porte aperte — 22, 80 e 443 — e la
// notizia vera non erano quelle tre: era che non ce n'era una quarta. Il bot
// ascolta sulla 8090, il cervello ha la sua, i dati stanno su disco: tutto
// dentro la rete di Docker, dove da fuori non si bussa. Da internet esce solo
// Caddy.
//
// Oggi è così. Ma niente lo tiene fermo: basta una riga `ports:` aggiunta a un
// servizio per provare una cosa al volo, e da quel momento quel servizio è su
// internet — senza errori, senza avvisi, e senza che nessuno se ne accorga
// finché non lo trova qualcun altro. È il difetto peggiore della famiglia:
// silenzioso, e con la porta già aperta.
//
// Quindi il patto sta scritto qui e si controlla da solo: **le porte di casa sono
// quelle di Caddy**, più una: quella del ponte fra i dispositivi dello Studio. Ogni
// voce dice PERCHÉ è aperta, e una voce che non corrisponde più a niente è rossa
// uguale — un elenco che marcisce è peggio di nessun elenco.
//
// Il ponte si affaccia perché NON SA NIENTE: niente .env, niente dati, una rete
// tutta sua da cui bot, cervello e Caddy non si vedono, niente in cui scrivere. Il
// giorno che gli si desse una di queste cose, la sua porta sarebbe la porta di
// quella: è rosso anche quello.
//
// `network_mode: host` è vietato per lo stesso motivo: toglie di mezzo la
// mappatura delle porte, e tutto quello che il container apre si trova
// direttamente sulla scheda di rete del server.
//
// Uso: node scripts/verifica-esposizione.mjs
//      node scripts/verifica-esposizione.mjs --selftest   (deve diventare rosso)

import './_dati-usa-e-getta.mjs';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAD = join(dirname(fileURLToPath(import.meta.url)), '..');
const SELFTEST = process.argv.includes('--selftest');

// I soli servizi che possono affacciarsi su internet, e le sole porte che possono
// aprire. Ogni riga porta il motivo, perché una porta senza motivo scritto è
// una porta che nessuno sa più perché è aperta.
const APERTE = {
  caddy: new Map([
    ['80:80', 'HTTP: il rimbalzo su HTTPS e la sfida di Let\'s Encrypt — senza, il certificato scade in tre mesi'],
    ['443:443', 'HTTPS: il sito'],
    ['443:443/udp', 'HTTP/3 (QUIC), sulla stessa porta'],
  ]),
  ponte: new Map([
    ['3478:3478/udp', 'il video cifrato fra i dispositivi dello Studio, quando le loro reti non si parlano'],
    ['3478:3478/tcp', 'lo stesso, per le reti che l\'UDP non lo fanno passare'],
  ]),
};

let male = 0;
const dice = (ok, cosa, extra = '') => {
  console.log(`  ${ok ? '✓' : '✗'} ${cosa}${!ok && extra ? ` — ${extra}` : ''}`);
  if (!ok) male++;
  return ok;
};

// Un guasto per controllo: provarne uno solo e dirsi verdi vuol dire sapere una
// parte di quello che si crede di sapere.
const GUASTI = [
  ['un servizio interno pubblicato su internet',
    (t) => t.replace(/^  brain:$/m, '  brain:\n    ports:\n      - "5000:5000"')],
  ['una porta in più aperta da Caddy',
    (t) => t.replace('      - "443:443/udp"', '      - "443:443/udp"\n      - "9000:9000"')],
  ['una porta dichiarata che non c\'è più',
    (t) => t.replace('      - "443:443/udp"', '')],
  ['un servizio messo direttamente sulla rete del server',
    (t) => t.replace(/^  guardiano:$/m, '  guardiano:\n    network_mode: host')],
  ['una porta in più aperta dal ponte',
    (t) => t.replace('      - "3478:3478/tcp"', '      - "3478:3478/tcp"\n      - "5349:5349"')],
  ['il ponte che riceve i segreti del bot',
    (t) => t.replace('    build: ./src/ponte\n', '    build: ./src/ponte\n    env_file: .env\n')],
  ['il ponte che vede i dati',
    (t) => t.replace('      - ponte_parola:/parola:ro\n', '      - ponte_parola:/parola:ro\n      - ./data:/dati:ro\n')],
  ['il ponte sulla rete del bot',
    (t) => t.replace('    networks:\n      - ponte\n', '    networks:\n      - ponte\n      - default\n')],
  ['il bot sulla rete del ponte',
    (t) => t.replace(/^  caddy:$/m, '  caddy:\n    networks:\n      - default\n      - ponte')],
  ['il ponte che può scrivere e ha i suoi poteri',
    (t) => t.replace('    read_only: true\n    cap_drop:\n      - ALL\n    mem_limit: 256m', '    mem_limit: 256m')],
  ['il ponte che parte col bot, e se non parte lo ferma',
    (t) => t.replace('    profiles: ["ponte"]\n', '')],
];
const quale = SELFTEST ? Number(process.argv.find((a) => /^--guasto=/.test(a))?.split('=')[1] || 0) : -1;

let testo = readFileSync(join(RAD, 'docker-compose.yml'), 'utf8');
if (SELFTEST) {
  const [nome, rompi] = GUASTI[quale] || [];
  if (!rompi) { console.log(`  ✗ guasto ${quale} non esiste`); process.exit(1); }
  console.log(`  rimetto: ${nome}\n`);
  const prima = testo;
  testo = rompi(testo);
  if (testo === prima) { console.log('  ✗ il guasto non ha cambiato niente'); process.exit(1); }
}

// Un parser minimo, che basta: le chiavi a due spazi sotto `services:` sono i
// servizi, e dentro un servizio le voci di `ports:` sono le righe con il
// trattino finché l'indentazione non risale.
const righe = testo.split('\n');
const servizi = new Map(), blocchi = new Map();
let dentroServizi = false, servizio = null, dentroPorte = false;
const modiRete = [];
for (const r of righe) {
  if (/^services:\s*$/.test(r)) { dentroServizi = true; continue; }
  if (/^[a-z]/i.test(r)) { dentroServizi = false; servizio = null; dentroPorte = false; continue; }
  if (!dentroServizi) continue;
  const nuovo = r.match(/^ {2}([a-z0-9_-]+):\s*$/i);
  if (nuovo) { servizio = nuovo[1]; servizi.set(servizio, []); blocchi.set(servizio, []); dentroPorte = false; continue; }
  if (!servizio) continue;
  if (r.trim() && !/^\s*#/.test(r)) blocchi.get(servizio).push(r.replace(/\s+#.*$/, ''));
  const rete = r.match(/^\s+network_mode:\s*["']?([^"'\s#]+)/);
  if (rete) modiRete.push({ servizio, modo: rete[1] });
  if (/^\s+ports:\s*$/.test(r)) { dentroPorte = true; continue; }
  if (dentroPorte) {
    const voce = r.match(/^\s+-\s*["']?([^"'#]+?)["']?\s*(?:#.*)?$/);
    if (voce) { servizi.get(servizio).push(voce[1].trim()); continue; }
    if (/^\s+[a-z_]+:/i.test(r)) dentroPorte = false;
  }
}

dice(servizi.size >= 3, `servizi letti dal compose: ${servizi.size} (${[...servizi.keys()].join(', ')})`);

// ── 1. nessun altro pubblica porte
const intrusi = [...servizi].filter(([n, p]) => !APERTE[n] && p.length).map(([n, p]) => `${n} → ${p.join(', ')}`);
dice(intrusi.length === 0, `si affacciano su internet solo ${Object.keys(APERTE).map((n) => `«${n}»`).join(' e ')}`, intrusi.join(' · '));

for (const [nome, sue] of Object.entries(APERTE).map(([n]) => [n, servizi.get(n) || []])) {
  // ── 2. e ognuno apre solo quelle che deve
  const dipiu = sue.filter((p) => !APERTE[nome].has(p) && !/^127\.0\.0\.1:/.test(p));
  dice(sue.length > 0 && dipiu.length === 0, `${nome}: le porte aperte sono ${sue.length}, tutte dichiarate`, dipiu.join(', '));
  // ── 3. e l'elenco non marcisce
  const sparite = [...APERTE[nome].keys()].filter((p) => !sue.includes(p));
  dice(sparite.length === 0, `${nome}: ogni porta dichiarata esiste ancora nel compose`, sparite.join(', '));
}

// ── 4. e nessuno scavalca la mappatura
const scavalcano = modiRete.filter((m) => m.modo === 'host').map((m) => m.servizio);
dice(scavalcano.length === 0, 'nessun servizio sta direttamente sulla rete del server', scavalcano.join(', '));

// ── 5. il ponte non sa niente e non vede nessuno
const voci = (nome, chiave) => {
  const b = blocchi.get(nome) || [], i = b.findIndex((r) => r.trim() === `${chiave}:`);
  const fine = i < 0 ? -1 : b.findIndex((r, k) => k > i && !/^\s+-/.test(r));
  return i < 0 ? [] : b.slice(i + 1, fine < 0 ? undefined : fine).map((r) => r.replace(/^\s+-\s*/, ''));
};
const ponte = (blocchi.get('ponte') || []).join('\n');
dice(!/env_file|environment:|secrets:|configs:/.test(ponte), 'il ponte non riceve ne\' il .env ne\' altre impostazioni');
dice(voci('ponte', 'volumes').join() === 'ponte_parola:/parola:ro', 'vede solo la cartella con la parola, e in lettura', voci('ponte', 'volumes').join(', '));
dice(voci('ponte', 'networks').join() === 'ponte', 'sta in una rete tutta sua', voci('ponte', 'networks').join(', '));
const vicini = [...servizi.keys()].filter((n) => n !== 'ponte' && voci(n, 'networks').includes('ponte'));
dice(vicini.length === 0, 'e in quella rete non c\'è nessun altro', vicini.join(', '));
dice(/read_only: true/.test(ponte) && voci('ponte', 'cap_drop').join() === 'ALL' && !/privileged|cap_add/.test(ponte), 'non può scrivere e non ha poteri');
dice(/profiles: \["ponte"\]/.test(ponte), 'se non parte non ferma il bot: sta in un profilo suo');

if (SELFTEST) {
  console.log('\n  selftest');
  if (male) { console.log(`  ✓ il cancello se ne accorge`); male = 0; }
  else { console.log('  ✗ non ha visto niente'); male = 1; }
}

console.log(male ? `\n${male} cose non tornano.\n` : `\nDa internet si bussa solo a ${Object.keys(APERTE).join(' e al ')}. ✓\n`);
process.exit(male ? 1 : 0);
