// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Cancello dei COLPI DEGLI SPETTATORI (docs/COLPI.md), in un browser vero, dalla
// pagina dello spettatore fino all'overlay.
//
// La pagina e la porta sono quelle vere (features/colpi-pagina.js e
// features/colpi-porta.js, le stesse che servono le rotte), sul registro vero
// (database usa e getta) e col motore degli effetti vero, che invece di
// scrivere agli overlay collegati manda all'overlay finto di _sito.mjs. Finti
// sono solo il conto che incassa gli euro e la chat che porta il cheer.
//
// La pagina (docs/COLPI.md, «Due schede e una barra»): a destra lo scaffale con
// «Compra» e «I tuoi», sotto la diretta la barra d'azione con una riga sola
// (#cp-dice) che dice cosa fare o perche' non si puo'.
//
// Le promesse:
//  · prima di scegliere un colpo la diretta si tocca: lo strato di mira non
//    prende i clic, cosi' il lettore resta usabile; si accende solo mentre si mira;
//  · la pillola dice lo stato vero: «Un attimo…», «In onda», «Diretta spenta»,
//    «In pausa», «Non riceve colpi adesso»;
//  · un riquadro ha un prezzo solo, quello che chi guarda puo' spendere (senza
//    accesso il primo fra euro, monete e Bit; i punti senza premio su Twitch no);
//  · una zona protetta non si mira: il tasto resta spento e la barra lo dice;
//  · un tasto per lanciare spento ha sempre il suo perche' nella barra, con le
//    parole riempite (diretta spenta, pausa, overlay, punto protetto, attesa, saldo);
//  · il mirino sta dove si tocca, e l'ombra del colpo e' grande come sara'
//    nell'overlay 1920×1080 (file × grandezza della voce);
//  · il codice che la pagina mostra e' quello della mira, il primo modo di pagare
//    si vede e gli altri stanno in «Altri modi di pagare»; col cheer giusto il
//    colpo e' pagato: nell'overlay il suo CENTRO e' il punto mirato, col nome;
//  · consegnato vuol dire MOSTRATO: dopo un lancio la barra dice «Lanciato!», e
//    «comparso» solo dopo il «visto» dell'overlay; un colpo rimandato non
//    compare due volte;
//  · a diretta ferma la pagina toglie i modi di pagare;
//  · gli euro: «Paga» porta al pagamento, il ritorno mostra il colpo comparso;
//  · al telefono niente scorre di lato, e scelto un colpo la barra d'azione sta
//    ferma in fondo allo schermo, intera, col tasto che si tocca (anche alla
//    prima visita, con la fascia del consenso della pagina link);
//  · la pagina veste il tema della pagina link (la scheda aperta ha l'accento del tema);
//  · la chat del canale si legge, e un messaggio non diventa mai HTML; se la
//    linea cade si riapre da sola, senza righe doppie;
//  · senza accesso si legge e basta; con l'accesso si scrive, il nome non si
//    chiede, e la mira e' legata allo spettatore: il suo cheer la paga senza codice;
//  · le categorie filtrano «Compra», e in «I tuoi» non ci sono;
//  · un lancio (docs/LANCI.md) arriva col centro nel punto, grande quanto l'ombra,
//    e il «visto» parte all'impatto;
//  · l'anteprima: «Guarda» fa il colpo al centro della diretta e «Prova qui» nel
//    punto mirato, grandi come nell'overlay, col posto del nome; la vede solo chi
//    guarda (lo dice), e all'overlay non arriva niente;
//  · la presenza: l'effetto dello streamer nel suo punto, col nome, «visto» come
//    un colpo, una volta per diretta;
//  · i Bit da spendere: con l'accesso la pagina dice il saldo, il tasto e' spento
//    se non basta, e se basta un tocco apre la mira e la paga, senza codice;
//  · lo zaino: con l'accesso e la strada `zaino` un colpo in «Compra» si compra
//    senza mirare; comprato, la pagina passa a «I tuoi» col colpo scelto e da li'
//    parte in un tocco; anche col codice l'acquisto finisce in «I tuoi»; il buono
//    dei punti mostra solo i colpi che copre;
//  · comprare e' sempre libero: comprato per dopo, il colpo si lancia subito,
//    senza l'attesa fra due colpi (che invece vale fra due lanci);
//  · «I tuoi» c'e' sempre quando lo spettatore ha qualcosa, anche con la strada `subito`;
//  · al pixel: col dito si trascina, il ritocco (solo mentre si mira, con un
//    punto) e le frecce spostano di un pixel del quadro, e quel pixel arriva
//    all'overlay; la pagina prende il quadro dello streamer; «!pew <colpo>» cade
//    nel punto della chat;
//  · su Kick: «Accedi con Kick» accanto a Twitch, il lettore di Kick, e chi e'
//    entrato con Kick vede i suoi Kicks, mai dei Bit.
//
// Uso: node scripts/verifica-colpi.mjs             (esce 1 se una promessa non tiene)
//      node scripts/verifica-colpi.mjs --selftest  (prima un giro pulito, poi un giro per
//                                                   ogni difetto di DIFETTI, uno alla volta:
//                                                   ognuno deve rompere una promessa che il
//                                                   giro pulito teneva; un bersaglio che non
//                                                   c'e' o c'e' due volte ferma tutto)
//      node scripts/verifica-colpi.mjs --rompi=N   (solo il difetto N: deve vedersi da solo)
//      --foto=<cartella>                           (le pagine fotografate, da giudicare a occhio)

import './_dati-usa-e-getta.mjs';
import { apriSito, apriBrowser, overlayFinto, PUB } from './_sito.mjs';
import path from 'node:path';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const FOTO = (process.argv.find((a) => a.startsWith('--foto=')) || '').slice(7);
const ROMPI = Number((process.argv.find((a) => a.startsWith('--rompi=')) || '').slice(8)) || 0;
const AUTOPROVA = process.argv.includes('--selftest');

// I difetti che l'autoprova rimette, uno per giro: [file, com'e', come diventa, cosa rompe].
// Ogni bersaglio c'e' una volta sola nel file di oggi: se no l'autoprova si ferma.
const DIFETTI = [
  ['pagina-colpo.js', "var strato = $('cp-mira');", "var strato = $('cp-mira'); strato.classList.add('attiva');", 'strato di mira che prende sempre i clic'],
  ['pagina-colpo.js', 'dati.live ? riempi(T.nonRiceve) : T.spenta', 'dati.live ? T.inOnda : T.spenta', 'pillola «In onda» senza overlay'],
  ['pagina-colpo.js', 'if (pz.euro > 0 && (dati.mezzi || []).length) return prezzo(pz.euro);', 'if (pz.bit > 0) return riempi(T.bitN, { n: numero(pz.bit) });', 'prezzo che salta gli euro'],
  ['pagina-colpo.js', 'if (window.SB_FLUSSO.tolta(m, li.dataset)) li.remove();', '', 'riga tolta dalla chat che resta sulla pagina'],
  ['pagina-colpo.js', 'function protetto(x, y) {', 'function protetto(x, y) { return false;', 'zone che la pagina non guarda'],
  ['pagina-colpo.js', '    if (p) return p;\n', "    if (p) return '';\n", 'tasto spento senza perche\''],
  ['pagina-colpo.js', 'if (!dati.live) return riempi((T.motivi || {}).offline);', 'if (!dati.live) return (T.motivi || {}).offline;', 'perche\' con la parola non riempita'],
  ['pagina-colpo.js', '((v.scala || 100) / 100)', '1', 'ombra senza la grandezza'],
  ['overlay-app.js', 'if (!pos.centro) {', 'if (true) {', 'overlay che non centra'],
  ['overlay-app.js', 'if (id) { colpiMostrati.add(id); colpoVisto(id); }\n    return;', 'if (id) { colpiMostrati.add(id); }\n    return;', 'overlay che non dice «visto»'],
  ['overlay-app.js', 'function colpoNuovo(ev) {', 'function colpoNuovo(ev) { return true;', 'overlay che mostra due volte un rinvio'],
  ['pagina-colpo.js', "mostra();\n      dice(riempi(T.lanciato), 'ok');", 'mostra();', 'lancio che non dice «Lanciato!»'],
  ['pagina-colpo.js', 'var conCodice = mira.pagabile && !mira.inPagamento && !mira.acconto;', 'var conCodice = !mira.inPagamento && !mira.acconto;', 'pagare a diretta ferma'],
  ['pagina-colpo.js', "B.classList.toggle('scelto', !!scelta || !!mira);", "B.classList.toggle('scelto', false);", 'barra che al telefono non resta in fondo'],
  ['pagina-colpo.js', "t.appendChild(el('b', '', v.nome));", "t.appendChild(el('b', '', v.nome)); t.style.minWidth = '30rem';", 'barra che scorre di lato'],
  ['pagina-colpo.js', "compra.setAttribute('aria-selected', scheda === 'compra' ? 'true' : 'false');", "compra.setAttribute('aria-selected', 'false');", 'scheda aperta senza l\'accento'],
  ['pagina-colpo.js', 'else li.appendChild(document.createTextNode(p));', "else li.insertAdjacentHTML('beforeend', p);", 'chat che scrive HTML'],
  ['pagina-colpo.js', "$('cp-scrivi').hidden = !io;", "$('cp-scrivi').hidden = false;", 'modulo per scrivere a chi non ha l\'accesso'],
  ['pagina-colpo.js', "lista.querySelectorAll('li[data-mid]').forEach(function (li) { li.remove(); });", ';', 'righe doppie dopo una riapertura'],
  ['pagina-colpo.js', 'elenco = dati.voci.filter(function (v) { return !filtro || v.categoria === filtro; });', 'elenco = dati.voci;', 'categoria che non filtra'],
  ['pagina-colpo.js', "box.hidden = cat.length < 2 || scheda !== 'compra';", 'box.hidden = cat.length < 2;', 'categorie anche in «I tuoi»'],
  ['lanci.js', 'var px = pos ? tra(Number(pos.x), 0, 100) / 100 * W', 'var px = pos ? 40 + tra(Number(pos.x), 0, 100) / 100 * W', 'lancio spostato'],
  ['lanci.js', 'if (t.i === 0) colpito();', 'if (false) colpito();', 'lancio che non dice «visto»'],
  ['pagina-colpo.js', 'var pp = p || { x: 50, y: 50 };', 'var pp = { x: 50, y: 50 };', 'anteprima che ignora il punto'],
  ['pagina-colpo.js', "    $('cp-solo-tu').hidden = false;\n", '', 'anteprima che non dice di essere un\'anteprima'],
  ['scontorno.js', 'd[i + 3] = 0;', 'd[i + 3] = 255;', 'green screen che non toglie il verde'],
  ['pagina-colpo.js', 'pbit.disabled = saldoBit !== null && saldoBit < mancaBit;', 'pbit.disabled = false;', 'saldo che non basta ma si spende dalla mira'],
  ['pagina-colpo.js', "b.setAttribute('data-basta', m.basta ? '1' : '');\n          b.disabled = !pronto() || !m.basta;", "b.setAttribute('data-basta', '1');\n          b.disabled = !pronto();", 'saldo che non basta ma si spende in un tocco'],
  ['pagina-colpo.js', "function perDopo(v) { return !!(io && dati && dati.zaino && v && v.zaino && dati.flusso === 'zaino'); }", 'function perDopo(v) { return false; }', 'con lo zaino, «Compra» che apre la mira'],
  ['pagina-colpo.js', "{ esito(r); return; }\n      saldi().then(function () { scheda = 'miei';", "{ esito(r); return; }\n      saldi().then(function () { scheda = 'compra';", 'comprato che non passa a «I tuoi»'],
  ['pagina-colpo.js', "azione = miei ? 'zaino' : perDopo(v) ? 'compra' : 'subito';", "azione = perDopo(v) ? 'compra' : 'subito';", 'riquadro di «I tuoi» che non lancia'],
  ['pagina-colpo.js', 'dati.voci.filter(function (v) { return copre(buonoSel, v); })', 'dati.voci', 'buono che mostra tutti i colpi'],
  ['pagina-colpo.js', "chiedi('/lancia', { voce: v.id, con: con, dopo: true }).then(function (r) {", "chiedi('/lancia', { voce: v.id, con: con, dopo: true }).then(function (r) { if (r.ok) attesaFino = Date.now() + 30000;", 'comprare che fa partire l\'attesa'],
  ['pagina-colpo.js', 'miei.hidden = !zainoVisibile() && !(dati && dati.zaino && (accesso || accessoKick));', 'miei.hidden = !(dati && dati.zaino && (accesso || accessoKick));', '«I tuoi» nascosto con la strada subito'],
  ['pagina-colpo.js', "strato.addEventListener('pointermove', function (e) { if (tocco === e.pointerId) dove(e); });", '', 'trascinare che non segue'],
  ['pagina-colpo.js', 'function ripeti(attesa) { sposta(d[0], d[1]); t = setTimeout(function () { ripeti(40); }, attesa); }', 'function ripeti() { sposta(d[0], d[1]); }', 'ritocco che non scorre'],
  ['pagina-colpo.js', 'punta((q.x + dx) / QUADRO_L * 100, (q.y + dy) / QUADRO_A * 100);', 'punta((q.x + dx * 2) / QUADRO_L * 100, (q.y + dy * 2) / QUADRO_A * 100);', 'ritocco che salta due pixel'],
  ['pagina-colpo.js', "su = !!(scelta && azione !== 'compra' && !mira && punto);", "su = !!(scelta && azione !== 'compra' && punto);", 'ritocco anche a mira aperta'],
  ['pagina-colpo.js', 'if (!q || !(q.l > 0) || !(q.a > 0)) return;', 'return;', 'quadro dello streamer ignorato'],
  ['pagina-colpo.js', 'c.hidden = !(scelta && scelta.chat && dati && !mira);', 'c.hidden = true;', 'parola della chat che non si dice'],
  ['pagina-colpo.js', "if (accessoKick) { var ak = el('a', 'cp-b cp-kick'", "if (false) { var ak = el('a', 'cp-b cp-kick'", 'su Kick, il tasto d\'accesso che manca'],
  ['pagina-colpo.js', "riempi(tv('saldo', 'saldoBit'), { n: numero(saldoBit) })", 'riempi(T.saldoBit, { n: numero(saldoBit) })', 'su Kick, il saldo detto in Bit'],
  ['pagina-colpo.js', "box.appendChild(tasto(T.esci, 'due piccolo'", "box.appendChild(tasto(T.esci, 'due mini'", 'tasto «Esci» con la classe della miniatura'],
  ['pagina-colpo.js', "sel.appendChild(tasto(T.togli, 'due piccolo'", "sel.appendChild(tasto(T.togli, 'due mini'", 'tasto «Cambia» con la classe della miniatura'],
];

// ogni bersaglio c'e', una volta sola: un difetto che non si posa e' un'autoprova che mente
function bersagli() {
  const no = [];
  DIFETTI.forEach(([file, da], i) => {
    const t = fs.readFileSync(path.join(PUB, file), 'utf8');
    const n = t.split(da).length - 1;
    if (n !== 1) no.push(`difetto ${i + 1} (${file}): il bersaglio c'e' ${n} volte, non 1: ${JSON.stringify(da.slice(0, 80))}`);
  });
  return no;
}
if (AUTOPROVA || ROMPI) {
  const no = bersagli();
  if (no.length) { console.log('Autoprova ROSSA: bersagli che non tengono\n  ' + no.join('\n  ')); process.exit(1); }
  if (ROMPI > DIFETTI.length) { console.log(`--rompi=${ROMPI}: i difetti sono ${DIFETTI.length}`); process.exit(1); }
}
// la chiave di un controllo: le parole prima dei numeri fra parentesi
const chiave = (cosa) => cosa.split('(')[0].trim();

// L'AUTOPROVA: un giro pulito, poi un giro per difetto, uno alla volta. Un
// difetto e' visto se rompe un controllo che il giro pulito teneva.
if (AUTOPROVA) {
  const me = fileURLToPath(import.meta.url);
  const giro = (args, env = {}) => {
    const r = spawnSync(process.execPath, [me, ...args], { env: { ...process.env, ...env }, encoding: 'utf8', timeout: 20 * 60_000, maxBuffer: 64 * 1024 * 1024 });
    return { stato: r.status, testo: (r.stdout || '') + (r.stderr || '') };
  };
  console.log('Autoprova: il giro pulito…');
  const pulito = giro([]);
  if (/Playwright non c'e'/.test(pulito.testo)) { console.log(pulito.testo); process.exit(0); }
  const rossiPuliti = [...pulito.testo.matchAll(/^ {2}✗ (.*)$/gm)].map((m) => chiave(m[1]));
  if (rossiPuliti.length) console.log(`  il giro pulito ha ${rossiPuliti.length} controlli rossi (per l'autoprova non contano):\n    ${rossiPuliti.join('\n    ')}`);
  const sfuggiti = [];
  for (let i = 1; i <= DIFETTI.length; i++) {
    const r = giro([`--rompi=${i}`], { SB_COLPI_ROSSI: JSON.stringify(rossiPuliti) });
    const preso = /^PRESO: (.*)$/m.exec(r.testo);
    if (r.stato === 0 && preso) console.log(`  ✓ ${i}. ${DIFETTI[i - 1][3]} → ${preso[1]}`);
    else { sfuggiti.push(i); console.log(`  ✗ ${i}. ${DIFETTI[i - 1][3]}: ${(/^(SFUGGITO|NON POSATO).*$/m.exec(r.testo) || [`uscito con ${r.stato}`])[0]}`); }
  }
  console.log(sfuggiti.length ? `\nAutoprova ROSSA: ${sfuggiti.length} difetti su ${DIFETTI.length} non si vedono (${sfuggiti.join(', ')})` : `\nAutoprova dei colpi: ${DIFETTI.length} difetti, ognuno rompe una promessa ✓`);
  process.exit(sfuggiti.length ? 1 : 0);
}

const { registroColpi, effects: effectsDb, streamers, pewBit, pewZaino } = await import('../src/db.js');
const { creaServizioColpi } = await import('../src/features/colpi-servizio.js');
const economia = await import('../src/features/economia.js');
const { creaPortaColpi } = await import('../src/features/colpi-porta.js');
const { htmlPaginaColpo } = await import('../src/features/colpi-pagina.js');
const { EffectsEngine } = await import('../src/features/effects.js');
const { creaChatColpi, rigaDi } = await import('../src/features/colpi-chat.js');
const { tolto } = await import('../src/features/tolto.js');

const LOGIN = 'prova';
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200" viewBox="0 0 400 200"><rect width="400" height="200" rx="40" fill="#e5484d"/></svg>';

streamers.request(LOGIN, 'Prova', '1');
streamers.setSettings(LOGIN, {
  donazioni: { valuta: 'EUR' },
  colpi: { attivo: true, attesaSec: 0, alMinuto: 30, conNome: true, zone: [{ x: 70, y: 60, w: 30, h: 40 }],
    presenza: { attiva: true, comando: 'pomodoro', x: 12, y: 30, scala: 100 }, zaino: { attivo: true }, voci: [
    { comando: 'pomodoro', nome: 'Pomodoro', euro: 200, punti: 500, bit: 100, scala: 120 },
    { comando: 'festa', nome: 'Festa', bit: 50 },
    { comando: 'tirapomodoro', nome: 'Pomodoro vero', bit: 30, monete: 40, scala: 150 },
    { comando: 'ridi', nome: 'Risata', bit: 20, kicks: 60 },
  ] },
});
const S0 = JSON.parse(JSON.stringify(streamers.get(LOGIN).settings));
// le impostazioni dei Pew per una fase sola: si parte sempre da quelle di serie
const conColpi = (agg) => streamers.setSettings(LOGIN, { ...S0, colpi: { ...S0.colpi, ...agg } });
const diSerie = () => streamers.setSettings(LOGIN, S0);
effectsDb.add(LOGIN, { comando: 'pomodoro', tipo: 'immagine', file: 'pomodoro.svg', tier: 'tutti', cooldown: 0, volume: 100, durata: 4000 });
// un lancio del catalogo (docs/LANCI.md): il disegno vero, servito da public/lanci
effectsDb.addLancio(LOGIN, { comando: 'tirapomodoro', disegno: JSON.stringify({ oggetto: 'pomodoro', quanti: 1 }), tier: 'tutti', cooldown: 0, volume: 100, durata: 1100 });
// e un adesivo animato (Noto, con lottie-web): compare nel punto e fa la sua scena
effectsDb.addLancio(LOGIN, { comando: 'ridi', disegno: JSON.stringify({ oggetto: 'risata' }), tier: 'tutti', cooldown: 0, volume: 100, durata: 2200 });

const ov = overlayFinto({ login: LOGIN });
const motore = new EffectsEngine();
motore.emit = (ch, p) => ov.manda({ ...p, url: `/u/${LOGIN}/colpo/anteprima/pomodoro` });
// la diretta e l'overlay: «in onda» lo decide il cancello, «pronto» lo dice
// l'overlay vero, come in produzione (effects.prontoColpi), e `ovSpento` lo
// spegne a mano. `chiave` e' la chiave dell'attesa fra due colpi (l'indirizzo)
const mondo = { live: true, pronto: 0, ovSpento: false, visti: [], io: null, scritti: [], flussi: new Set(), kick: false, chiave: 'gate' };
const chat = creaChatColpi();
const pronto = () => !mondo.ovSpento && Date.now() - mondo.pronto < 45_000;
const servizio = creaServizioColpi({ registro: registroColpi, effects: motore, effettoDi: (l, c) => effectsDb.get(l, c),
  impostazioni: (l) => streamers.get(l)?.settings?.colpi, inOnda: () => mondo.live, overlay: pronto,
  monete: { punta: economia.punta, rendi: economia.rendi, saldo: economia.saldo }, crediti: pewBit, zaino: pewZaino });
economia.dai(LOGIN, 'marta', 500, 'staff');
const pagamenti = [];
const porta = creaPortaColpi({ servizio, registro: registroColpi, streamers, effettoDi: (l, c) => effectsDb.get(l, c), mezziEuro: () => ['stripe'],
  apriPagamento: async (mezzo, d) => { const id = 'cs_finto_' + (pagamenti.length + 1); pagamenti.push({ id, ...d }); return { url: `/finto-pagamento/${id}`, id }; },
  inOnda: () => mondo.live, overlay: pronto, kick: () => (mondo.kick ? { slug: 'prova_k', live: true } : null) });

const json = (res, stato, o) => { res.writeHead(stato, { 'content-type': 'application/json' }); res.end(JSON.stringify(o)); };
const corpo = (req) => new Promise((ok) => { let b = ''; req.on('data', (c) => { b += c; }); req.on('end', () => { try { ok(JSON.parse(b || '{}')); } catch { ok({}); } }); });
const base = `/u/${LOGIN}/colpo`;
let sito = null;
const rotte = (req, res, q) => {
  if (q === `/overlay/${LOGIN}/colpo/pronto` && req.method === 'POST') { corpo(req).then((b) => { mondo.pronto = b.pronto === true ? Date.now() : 0; json(res, 200, { ok: true }); }); return true; }
  const visto = new RegExp(`^/overlay/${LOGIN}/colpo/([0-9a-f]{18})/visto$`).exec(q);
  if (visto && req.method === 'POST') { mondo.visti.push(visto[1]); servizio.visto(LOGIN, visto[1]).then((ok) => json(res, 200, { ok })); return true; }
  if (q === base) {
    // il ritorno dal pagamento, come nel server: la donazione pagata spara il suo colpo
    const dona = new URL(req.url, 'http://x').searchParams.get('dona') || '';
    let mira = '';
    if (dona) { servizio.daPagamento('stripe:' + dona); mira = registroColpi.perRiferimento('stripe:' + dona)?.id || ''; }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(htmlPaginaColpo({ login: LOGIN, display: 'Prova', pagina: { template: 'retro' }, baseUrl: sito?.base || 'http://127.0.0.1', lingua: 'it', mira, privacy: '/privacy.html', io: mondo.io, accesso: true, accessoKick: mondo.kick, kick: mondo.kick ? 'prova_k' : '' }));
    return true;
  }
  if (q === base + '/dati') { json(res, 200, porta.dati(LOGIN)); return true; }
  if (q === base + '/anteprima/pomodoro') { res.writeHead(200, { 'content-type': 'image/svg+xml' }); res.end(SVG); return true; }
  if (q === base + '/mira' && req.method === 'POST') { corpo(req).then((b) => json(res, 200, porta.mira(LOGIN, b, mondo.chiave, mondo.io))); return true; }
  if (q === base + '/chat' && req.method === 'GET') {
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' });
    res.write(': chat\n\n');
    chat.apri(LOGIN, res);
    mondo.flussi.add(res);
    req.on('close', () => { chat.chiudi(LOGIN, res); mondo.flussi.delete(res); });
    return true;
  }
  if (q === base + '/chat' && req.method === 'POST') { corpo(req).then((b) => { if (!mondo.io) return json(res, 401, { errore: 'accesso' }); mondo.scritti.push(b.testo); json(res, 200, { ok: true }); }); return true; }
  if (q === base + '/esci' && req.method === 'POST') { mondo.io = null; json(res, 200, { ok: true }); return true; }
  if (q.startsWith(base + '/stato/')) { const m = porta.stato(LOGIN, q.slice(base.length + 7)); json(res, m ? 200 : 404, m || { errore: 'mira' }); return true; }
  if (q.startsWith(base + '/paga/') && req.method === 'POST') { corpo(req).then(async (b) => json(res, 200, await porta.paga(LOGIN, q.slice(base.length + 6), b.mezzo, mondo.io, String(b.modo || '')))); return true; }
  if (q === base + '/lancia' && req.method === 'POST') { corpo(req).then((b) => json(res, mondo.io ? 200 : 401, mondo.io ? porta.lancia(LOGIN, b, mondo.chiave, mondo.io) : { ok: false, motivo: 'accesso' })); return true; }
  if (q === base + '/saldi') { const sl = mondo.io ? porta.saldi(LOGIN, mondo.io) : null; json(res, sl ? 200 : 401, sl || { errore: 'accesso' }); return true; }
  if (q.startsWith('/finto-pagamento/')) { res.writeHead(302, { location: `${base}?dona=${q.slice(17)}` }); res.end(); return true; }
  return false;
};

sito = await apriSito({ rotte, overlay: ov });
const br = await apriBrowser();
if (!br) { console.log('Playwright non c\'e\': salto.'); sito.chiudi(); process.exit(0); }
const rotti = [], guai = [];
let difettiMessi = 0;
const dice = (ok, cosa) => { if (!ok) { console.log(`  ✗ ${cosa}`); rotti.push(cosa); } else console.log(`  ✓ ${cosa}`); return ok; };
const pausa = (ms) => new Promise((r) => setTimeout(r, ms));
let lancio1920 = 0;

// con --rompi=N: i controlli gia' rossi nel giro pulito non contano, e alla
// fine della prima fase con un controllo nuovo rotto il giro finisce
const giaRossi = new Set((() => { try { return JSON.parse(process.env.SB_COLPI_ROSSI || '[]'); } catch { return []; } })());
const nuovoRosso = () => rotti.find((c) => !giaRossi.has(chiave(c)));
async function chiudi() { await br.close().catch(() => {}); sito.chiudi(); }

async function nuova(viewport) {
  const p = await br.newPage({ viewport });
  p.on('pageerror', (e) => guai.push(e.message));
  if (ROMPI) {
    const [file, da, a] = DIFETTI[ROMPI - 1];
    await p.route(/\/(pagina-colpo|overlay-app|lanci|scontorno)\.js(\?|$)/, async (route) => {
      const r = await route.fetch();
      let t = await r.text();
      const f = new URL(route.request().url()).pathname.slice(1);
      if (file === f && t.split(da).length === 2) { t = t.replace(da, () => a); difettiMessi++; }
      await route.fulfill({ response: r, body: t });
    });
  }
  return p;
}
// un clic nel punto (x%, y%) dello strato di mira
const tocca = async (p, x, y) => {
  // come una persona: il quadro prima si porta in vista (e si aspetta che la pagina smetta di scorrere)
  await p.locator('#cp-mira').scrollIntoViewIfNeeded();
  await p.waitForTimeout(400);
  const r = await p.locator('#cp-mira').boundingBox();
  await p.mouse.click(r.x + r.width * x / 100, r.y + r.height * y / 100);
};
// un riquadro dello scaffale, per id della voce, nella scheda aperta
const voce = (p, id) => p.locator(`#cp-voci button.cp-voce[data-voce="${id}"]`);
const detto = async (p) => ((await p.locator('#cp-dice').textContent()) || '').trim();
// I TASTI SPENTI E IL LORO PERCHE': i tasti per lanciare (e il principale)
// spenti, e quello che dice la barra
const spenti = (p) => p.evaluate(() => {
  const d = document.getElementById('cp-dice');
  const bb = [...document.querySelectorAll('#cp-azioni button')].filter((b) => b.disabled && (b.matches('[data-lancia],[data-codice]') || b.classList.contains('grande')));
  return { tasti: bb.map((b) => b.getAttribute('data-lancia') || (b.hasAttribute('data-codice') ? 'codice' : b.getAttribute('data-dopo') || b.id)), testo: (d.textContent || '').trim(), ko: d.classList.contains('ko') };
});
// I tasti visibili il cui testo esce dal bordo: una classe presa in prestito
// dalla pagina link (.mini e' la miniatura da 2,9rem) li stringeva cosi'.
const strozzati = (p) => p.evaluate(() => [...document.querySelectorAll('.cp button, .cp a.cp-b')]
  .filter((b) => {
    if (!b.offsetParent || !(b.textContent || '').trim()) return false;
    const r = document.createRange();
    r.selectNodeContents(b);
    const t = r.getBoundingClientRect(), q = b.getBoundingClientRect();
    return t.left < q.left - 1 || t.right > q.right + 1 || t.top < q.top - 1 || t.bottom > q.bottom + 1;
  }).map((b) => (b.textContent || '').trim()));
const conPerche = (s, testo) => s.tasti.length > 0 && s.ko && !!s.testo && !/[{}]/.test(s.testo) && (testo == null || s.testo === testo);
// i testi della barra, uno dopo l'altro, da adesso in poi
const registraDetti = (p) => p.evaluate(() => {
  window.__detti = [];
  const d = document.getElementById('cp-dice');
  const nota = () => { const t = d.textContent.trim(); if (window.__detti.at(-1) !== t) window.__detti.push(t); };
  new MutationObserver(nota).observe(d, { childList: true, characterData: true, subtree: true });
});
const dettiVisti = (p) => p.evaluate(() => window.__detti || []);
// il primo momento in cui la barra dice «comparso»: il «visto» dell'overlay c'era gia'?
async function quandoComparso(p, id) {
  for (let i = 0; i < 100; i++) {
    const t = await detto(p);
    if (/comparso/.test(t)) return { comparso: true, vistoPrima: mondo.visti.includes(id), t };
    await pausa(80);
  }
  return { comparso: false, vistoPrima: false, t: await detto(p) };
}
// una fase che si rompe e' una promessa che non tiene, non un cancello che si ferma
const fase = async (nome, f) => {
  try { await f(); } catch (e) { dice(false, `${nome}: ${String(e?.message || e).split('\n')[0]}`); }
  if (ROMPI && nuovoRosso()) {
    await chiudi();
    console.log(difettiMessi ? `PRESO: ${nuovoRosso()}` : 'NON POSATO: il difetto non e\' arrivato alla pagina');
    process.exit(difettiMessi ? 0 : 1);
  }
};
// I numeri li scrive la pagina col formato della sua lingua (Intl, data-lingua
// di #cp): le regole cambiano tra versioni del browser (da CLDR 48 l'italiano
// scrive «1920», non «1.920»). Li si chiede allo stesso browser, con la stessa
// lingua, non li si scrive qui.
const cifre = (p, n) => p.evaluate((v) => new Intl.NumberFormat(document.getElementById('cp')?.getAttribute('data-lingua') || 'it').format(v), n);
const quadroTesto = async (p, l, a) => (await cifre(p, l) + '×' + await cifre(p, a)).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const centro = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; }, sel);
const idMemo = (p) => p.evaluate(async () => { for (let i = 0; i < 40; i++) { const x = sessionStorage.getItem('sb-colpo:prova'); if (x) return x; await new Promise((r) => setTimeout(r, 100)); } return ''; });
// la fascia del consenso della pagina link (linkpagina.js) sta sopra tutto finche'
// non si risponde: come una persona, si risponde «no» (niente lettori di altri siti)
const rispondiFascia = async (p) => { if (await p.locator('#fascia-no').isVisible()) { await p.locator('#fascia-no').click(); await pausa(200); } };
const sgombra = (o) => o.waitForFunction(() => !document.querySelector('#palco-libero .effetto, .lancio'), null, { timeout: 15000 }).catch(() => {});

let o = null, p = null;
// ogni fase riparte da una pagina pulita: un difetto di quella prima non la trascina
const daCapo = async () => {
  await p.evaluate(() => { try { sessionStorage.clear(); } catch { /* niente */ } });
  await p.goto(sito.base + base, { waitUntil: 'load' });
  await p.waitForFunction(() => document.querySelectorAll('.cp-voce').length > 0, null, { timeout: 10000 });
};

try {
  o = await nuova({ width: 1920, height: 1080 });
  await o.goto(`${sito.base}/overlay/${LOGIN}?key=k`, { waitUntil: 'load' });
  await o.waitForFunction(() => document.getElementById('palco-libero'), null, { timeout: 10000 });
  p = await nuova({ width: 1280, height: 860 });

  // LA MIRA, IL CODICE, IL CHEER: senza accesso, dalla scelta fino all'overlay
  await fase('mira e codice', async () => {
  const guscio = await (await fetch(sito.base + base)).text();
  dice(/id="cp-stato"[^>]*>Un attimo…</.test(guscio), 'prima dei dati la pillola dice «Un attimo…»');
  await p.goto(sito.base + base, { waitUntil: 'load' });
  await p.waitForFunction(() => document.querySelectorAll('.cp-voce').length > 0, null, { timeout: 10000 });
  // la griglia: a sinistra la diretta con la barra e la chat sotto, a destra lo scaffale
  const g = await p.evaluate(() => { const r = (q) => document.querySelector(q).getBoundingClientRect(); return { scena: r('.cp-scena'), chat: r('.cp-chat'), lato: r('.cp-lato'), palco: r('#cp-palco'), barra: r('#cp-barra') }; });
  dice(Math.abs(g.scena.left - g.chat.left) <= 2 && g.lato.left > g.scena.right - 2 && g.barra.top >= g.palco.bottom - 1 && Math.abs(g.barra.left - g.scena.left) <= 2,
    `a sinistra la diretta con la barra e la chat sotto, a destra lo scaffale (${[g.scena.left, g.chat.left, g.lato.left, g.barra.top - g.palco.bottom].map(Math.round).join(', ')})`);
  dice(await p.locator('#cp-stato').textContent() === 'In onda', 'con la diretta e l\'overlay su, la pillola dice «In onda»');
  dice(await p.locator('#cp-tab-compra').getAttribute('aria-selected') === 'true' && await p.locator('.cp-voce').count() === 3 && !/Festa/.test(await p.locator('#cp-voci').textContent()),
    'si apre «Compra», coi soli colpi che si posano in un punto, lancio e adesivo compresi (la festa disegnata no)');
  const prezzi = await p.evaluate(() => [...document.querySelectorAll('#cp-voci .cp-voce-box')].map((b) => [...b.querySelectorAll('.cp-prezzo')].map((x) => x.textContent)));
  const euro = await p.evaluate(() => new Intl.NumberFormat('it', { style: 'currency', currency: 'EUR' }).format(2));
  dice(prezzi.length === 3 && prezzi.every((x) => x.length === 1) && prezzi[0][0] === euro && /^40 /.test(prezzi[1][0]) && prezzi[2][0] === '20 Bit' && !prezzi.flat().some((x) => /punti/.test(x)),
    `un prezzo solo per riquadro: euro, poi monete, poi Bit; i punti senza premio su Twitch no (${prezzi.map((x) => x.join('+')).join(' · ')})`);
  dice(await p.evaluate(() => getComputedStyle(document.getElementById('cp-mira')).pointerEvents) === 'none', 'prima di scegliere un colpo lo strato di mira lascia la diretta toccabile');
  await rispondiFascia(p);

  await voce(p, 'pomodoro').click();
  await pausa(400);
  dice(await p.locator('#cp-mira').evaluate((e) => e.classList.contains('attiva') && getComputedStyle(e).pointerEvents === 'auto') && await detto(p) === 'Tocca la diretta dove vuoi che compaia.' && await p.locator('#cp-ritocco').isHidden(),
    'scelto il colpo si mira: lo strato prende il tocco, la barra dice di toccare la diretta, il ritocco aspetta il punto');
  dice(await p.evaluate(() => getComputedStyle(document.querySelector('.cp-zona')).opacity) === '1', 'scelto il colpo, la zona protetta si vede a righe');
  await tocca(p, 85, 80);
  const sp = await spenti(p);
  const dz = await p.evaluate(() => { const m = document.querySelector('.cp-mirino'); const r = document.getElementById('cp-mira').getBoundingClientRect(); const x = document.elementFromPoint(r.left + r.width * 0.85, r.top + r.height * 0.8); return (m ? m.style.left + ',' + m.style.top + (m.classList.contains('no') ? ' no' : '') : 'senza mirino') + '; sotto il dito: ' + (x ? x.tagName + '#' + x.id + '.' + x.className + ' «' + (x.textContent || '').trim().slice(0, 30) + '»' : 'niente') + '; strato ' + Math.round(r.top) + '-' + Math.round(r.bottom) + ' su ' + innerHeight; });
  dice(await p.locator('#cp-azioni [data-codice]').isDisabled() && conPerche(sp, 'Quel punto è protetto: scegline un altro.'), `nella zona protetta non si prende la mira, e la barra lo dice («${sp.testo}»; ${dz})`);

  await tocca(p, 25, 40);
  await pausa(300);
  const strato = await p.locator('#cp-mira').boundingBox();
  const mir = await centro(p, '.cp-mirino');
  dice(mir && Math.abs(mir.x - (strato.x + strato.width * 0.25)) < 1.5 && Math.abs(mir.y - (strato.y + strato.height * 0.4)) < 1.5, 'il mirino sta dove si tocca');
  const om = await centro(p, '.cp-ombra');
  const atteso = 400 * 1.2 / 1920 * strato.width;
  dice(om && Math.abs(om.w - atteso) < 2 && Math.abs(om.x - mir.x) < 1.5 && Math.abs(om.y - mir.y) < 1.5, `l'ombra e' centrata sul punto e grande come nell'overlay (${om ? om.w.toFixed(1) : '-'} px, attesi ${atteso.toFixed(1)})`);
  const cod = p.locator('#cp-azioni [data-codice]');
  dice(await p.locator('#cp-nome-l').isVisible() && await cod.textContent() === 'Paga e lancia' && await cod.evaluate((b) => b.classList.contains('grande')) && !(await cod.isDisabled()),
    'senza accesso: il nome si chiede, e il tasto grande e\' «Paga e lancia»');

  await p.fill('#cp-nome', 'Marta');
  await cod.click();
  await p.waitForSelector('.cp-codice output', { timeout: 5000 });
  const codice = (await p.locator('.cp-codice output').textContent()).trim();
  const id = await idMemo(p);
  const m = id ? registroColpi.get(id) : null;
  // il punto salvato e' quello toccato, a meno di un pixel della pagina (il
  // mouse arriva in pixel interi): la mira non perde precisione per strada
  const pxX = 100 / strato.width, pxY = 100 / strato.height;
  dice(m && m.codice === codice && /^[A-Z0-9]{5}$/.test(codice) && Math.abs(m.x - 25) <= pxX && Math.abs(m.y - 40) <= pxY && m.chi === 'Marta', `il codice della pagina e' quello della mira, col punto toccato e il nome (${codice}, ${m?.x}, ${m?.y})`);
  dice(!(await p.locator('#cp-mira').evaluate((e) => e.classList.contains('attiva'))) && await p.locator('#cp-ritocco').isHidden(), 'a mira aperta lo strato torna fermo e il ritocco se ne va');
  const primo = p.locator('#cp-paga > .cp-modo .cp-paga-b').first();
  dice(await primo.isVisible() && /Paga/.test(await primo.textContent()), 'il primo modo di pagare si vede subito: «Paga» in euro');
  await p.locator('#cp-paga .cp-modi summary').click();
  dice((await p.locator('#cp-paga .cp-modi').innerText()).includes(`Cheer100 ${codice}`), 'in «Altri modi di pagare» la pagina scrive il cheer da fare, col codice');

  await registraDetti(p);
  const r = servizio.daCheer(LOGIN, { bits: 100, message: `Cheer100 ${codice.toLowerCase()} vai` });
  dice(r.esito === 'pagato' && registroColpi.get(id)?.stato !== 'attesa', 'il cheer col codice paga il colpo');
  await o.waitForSelector('#palco-libero .effetto.dentro', { timeout: 5000 }).catch(() => {});
  await pausa(700);
  const fx = await centro(o, '#palco-libero .effetto');
  const cx = (m?.x ?? 25) / 100 * 1920, cy = (m?.y ?? 40) / 100 * 1080;
  dice(fx && Math.abs(fx.x - cx) < 1 && Math.abs(fx.y - cy) < 1 && Math.abs(fx.w - 480) < 1, `nell'overlay il centro del colpo e' il punto mirato (${fx ? `${fx.x.toFixed(1)}, ${fx.y.toFixed(1)}, largo ${fx.w.toFixed(1)}` : 'niente'}; attesi ${cx.toFixed(1)}, ${cy.toFixed(1)}, largo 480)`);
  dice((await o.locator('.attacco-firma').first().textContent().catch(() => '')) === 'Marta', 'sotto il colpo c\'e\' il nome di chi l\'ha mandato');
  const qc = await quandoComparso(p, id);
  dice(registroColpi.get(id)?.stato === 'sparata' && mondo.visti.includes(id), 'l\'overlay dice di averlo mostrato, e solo allora il colpo e\' consegnato');
  dice(qc.comparso && qc.vistoPrima && qc.t === 'Il colpo è comparso nella diretta: lo vedi fra qualche secondo.',
    `la barra dice che il colpo e' comparso solo dopo che l'overlay l'ha mostrato (${(await dettiVisti(p)).join(' → ')})`);
  // un rinvio dello stesso colpo (la ronda, o un «visto» perso per strada) non lo mostra due volte, e si ri-conferma
  const vistiPrima = mondo.visti.length;
  motore.fireConOpzioni(LOGIN, 'pomodoro', { xy: { x: m.x, y: m.y, s: m.scala, r: 0, centro: true }, attacco: { id, chi: m.chi, nome: m.nome } });
  await pausa(600);
  dice(await o.locator('#palco-libero .effetto').count() === 1 && mondo.visti.length > vistiPrima, 'un colpo rimandato non compare due volte, e l\'overlay lo riconferma');
  await o.waitForFunction(() => !document.querySelector('#palco-libero .effetto'), null, { timeout: 8000 }).catch(() => {});
  });

  await fase('euro', async () => {
  await daCapo();
  await voce(p, 'pomodoro').click();
  await tocca(p, 60, 20);
  await p.locator('#cp-azioni [data-codice]').click();
  await p.waitForSelector('#cp-paga > .cp-modo .cp-paga-b', { timeout: 5000 });
  await Promise.all([p.waitForURL(/\?dona=/, { timeout: 8000 }).catch(() => {}), p.locator('#cp-paga > .cp-modo .cp-paga-b').first().click()]);
  dice(pagamenti.length === 1 && pagamenti[0].importoCent === 200 && pagamenti[0].messaggio === 'Colpo: Pomodoro', 'col tasto «Paga» si apre un pagamento solo, del prezzo della mira');
  await p.waitForFunction(() => /comparso/.test(document.getElementById('cp-dice')?.textContent || ''), null, { timeout: 10000 }).catch(() => {});
  dice(/comparso/.test(await detto(p)), 'al ritorno dal pagamento la barra mostra il colpo comparso');
  await sgombra(o);
  });

  // la diretta si ferma con una mira aperta: la pagina toglie i modi di pagare
  await fase('diretta ferma', async () => {
  try {
    await daCapo();
    await voce(p, 'pomodoro').click();
    await tocca(p, 40, 30);
    await p.locator('#cp-azioni [data-codice]').click();
    await p.waitForSelector('.cp-codice output', { timeout: 5000 });
    const codice3 = (await p.locator('.cp-codice output').textContent()).trim();
    mondo.live = false;
    await p.waitForFunction(() => /non può comparire/.test(document.getElementById('cp-dice').textContent), null, { timeout: 8000 }).catch(() => {});
    const testo3 = await p.locator('#cp-paga').textContent();
    dice(/non può comparire/.test(await detto(p)) && !testo3.includes(`Cheer100 ${codice3}`) && await p.locator('#cp-paga .cp-paga-b').count() === 0,
      'a diretta ferma la pagina toglie il cheer e il tasto «Paga», e dice di non pagare');
  } finally { mondo.live = true; }
  });
  // la pillola e il perche' dei tasti spenti, in ognuno degli stati
  const stati = [
    ['diretta spenta', () => { mondo.live = false; }, 'Diretta spenta', 'La diretta è spenta: i colpi partono solo in onda.'],
    ['senza overlay', () => { mondo.ovSpento = true; }, 'Non riceve colpi adesso', 'Lo streamer adesso non riceve colpi: riprova fra poco.'],
    ['in pausa', () => conColpi({ pausa: true }), 'In pausa', 'I colpi sono in pausa: riprova fra poco.'],
  ];
  for (const [nome, metti, pillola, perche] of stati) {
    await fase(`stato ${nome}`, async () => {
      try {
        metti();
        await daCapo();
        dice(await p.locator('#cp-stato').textContent() === pillola, `${nome}: la pillola dice «${pillola}»`);
        await voce(p, 'pomodoro').click();
        await tocca(p, 40, 30);
        const s = await spenti(p);
        dice(s.tasti.includes('codice') && conPerche(s, perche), `${nome}: il tasto per lanciare e' spento e la barra dice perche', con le parole riempite («${s.testo}»; tasti spenti: ${s.tasti.join(', ') || 'nessuno'})`);
      } finally { mondo.live = true; mondo.ovSpento = false; diSerie(); }
    });
  }

  await fase('tema, chat e accesso', async () => {
  mondo.io = null;
  await daCapo();
  dice(await p.evaluate(() => getComputedStyle(document.getElementById('cp-tab-compra')).backgroundColor) === 'rgb(194, 69, 26)', 'la pagina veste il tema della pagina link: la scheda aperta ha l\'accento del tema «retro»');
  dice((await p.getAttribute('#cp-io a', 'href'))?.endsWith('/colpo/accedi') && await p.locator('#cp-scrivi').isHidden() && await p.locator('#cp-chat-fuori').isVisible(),
    'senza accesso: il tasto per entrare con Twitch, la chat si legge ma non c\'e\' il modulo per scrivere');
  await p.waitForFunction(() => window.EventSource && performance.getEntriesByType('resource').some((e) => /\/colpo\/chat$/.test(e.name)), null, { timeout: 5000 }).catch(() => {});
  await pausa(300);
  chat.messaggio(LOGIN, rigaDi({ id: 'r1', display: 'Marta', text: '<img src=x id=iniettata> ciao Kappa' }, { colore: '#ff0000', emote: { Kappa: 'https://static-cdn.jtvnw.net/emoticons/v2/25/default/dark/1.0' } }));
  await p.waitForFunction(() => /ciao/.test(document.getElementById('cp-righe').textContent), null, { timeout: 5000 }).catch(() => {});
  const r1 = await p.evaluate(() => { const li = document.querySelector('#cp-righe li:last-child'); return li && { testo: li.textContent, img: [...li.querySelectorAll('img')].map((i) => i.alt), colore: getComputedStyle(li.querySelector('b')).color, iniettata: !!document.getElementById('iniettata') }; });
  dice(!!r1 && r1.testo.includes('<img src=x id=iniettata>') && !r1.iniettata && r1.img.join() === 'Kappa' && r1.colore === 'rgb(255, 0, 0)',
    'la chat arriva in diretta: col colore di chi scrive, l\'emote come immagine, e l\'HTML di un messaggio resta testo');
  // la linea cade (un proxy, un riavvio): la pagina la riapre da sola, il server rimanda le ultime righe e non se ne vede nessuna due volte
  for (const res of mondo.flussi) res.destroy();
  await p.waitForFunction(() => performance.getEntriesByType('resource').filter((e) => /\/colpo\/chat$/.test(e.name)).length >= 2, null, { timeout: 15000 }).catch(() => {});
  await pausa(500);
  chat.messaggio(LOGIN, rigaDi({ id: 'r2', display: 'Luca', text: 'di nuovo qui' }));
  await p.waitForFunction(() => /di nuovo qui/.test(document.getElementById('cp-righe').textContent), null, { timeout: 8000 }).catch(() => {});
  const dopo = await p.evaluate(() => [...document.querySelectorAll('#cp-righe li')].map((li) => li.textContent));
  chat.messaggio(LOGIN, rigaDi({ id: 'r3', user: 'spammone', display: 'Spammone', text: 'compra viewer' }));
  await p.waitForFunction(() => /compra viewer/.test(document.getElementById('cp-righe').textContent), null, { timeout: 5000 }).catch(() => {});
  const cEra = await p.evaluate(() => /compra viewer/.test(document.getElementById('cp-righe').textContent));
  chat.togli(LOGIN, tolto({ tipo: 'ban', user: 'spammone' }));
  await p.waitForFunction(() => !/compra viewer/.test(document.getElementById('cp-righe').textContent), null, { timeout: 5000 }).catch(() => {});
  const resta = await p.evaluate(() => document.getElementById('cp-righe').textContent);
  dice(cEra && !/compra viewer/.test(resta) && /di nuovo qui/.test(resta), 'un messaggio tolto dalla chat sparisce anche dalla pagina: ' + resta.slice(0, 160));
  dice(dopo.filter((x) => x.includes('iniettata')).length === 1 && dopo.some((x) => x.includes('di nuovo qui')),
    `la chat caduta si riapre da sola, e le righe rimandate non si vedono due volte (${dopo.length} righe)`);
  mondo.io = { id: '777', login: 'marta', nome: 'Marta' };
  await daCapo();
  dice(/Marta/.test(await p.locator('#cp-io').textContent()) && await p.locator('#cp-scrivi').isVisible(), 'con l\'accesso: la pagina sa chi sei e apre il modulo della chat');
  await p.fill('#cp-testo', 'ciao a tutti');
  await p.locator('#cp-scrivi button').click();
  await p.waitForFunction(() => document.getElementById('cp-testo').value === '', null, { timeout: 5000 }).catch(() => {});
  dice(mondo.scritti.at(-1) === 'ciao a tutti' && await p.inputValue('#cp-testo') === '', 'il messaggio scritto nella pagina parte, e il campo si svuota');
  // con la strada di serie (zaino) si compra per dopo: «Altri modi di pagare» apre la mira col codice
  await voce(p, 'pomodoro').click();
  await p.waitForSelector('#cp-azioni [data-dopo="altri"]:not([disabled])', { timeout: 5000 });
  dice(await p.locator('#cp-nome-l').isHidden(), 'con l\'accesso il nome non si chiede');
  await p.locator('#cp-azioni [data-dopo="altri"]').click();
  await p.waitForSelector('#cp-paga .cp-modi', { timeout: 5000 });
  await p.locator('#cp-paga .cp-modi summary').click();
  const mia = registroColpi.apertaDi(LOGIN, '777');
  dice(!!mia && mia.chi === 'Marta' && !!mia.dopo && /senza codice/.test(await p.locator('#cp-paga').innerText()),
    'la mira di chi ha l\'accesso porta il suo nome Twitch, e la pagina dice che basta il cheer, senza codice');
  const cheer = mia ? servizio.daCheer(LOGIN, { bits: 100, message: 'Cheer100 grande', user_id: '777' }) : null;
  await p.waitForFunction(() => document.getElementById('cp-tab-miei').getAttribute('aria-selected') === 'true', null, { timeout: 8000 }).catch(() => {});
  dice(cheer?.esito === 'pagato' && await p.locator('#cp-tab-miei').getAttribute('aria-selected') === 'true' && (await p.locator('.cp-voce-box[data-voce="pomodoro"] .cp-ne').textContent().catch(() => '')) === '×1',
    `il suo cheer senza codice la paga, e il colpo comprato col codice finisce in «I tuoi» (${cheer?.esito})`);
  await p.locator('#cp-io button').click();
  await p.waitForFunction(() => document.getElementById('cp-scrivi').hidden, null, { timeout: 5000 }).catch(() => {});
  dice(mondo.io === null && await p.locator('#cp-scrivi').isHidden() && !!(await p.getAttribute('#cp-io a', 'href')), '«Esci» chiude l\'accesso e la pagina torna a leggere soltanto');
  });

  // LE CATEGORIE E LE MONETE (docs/COLPI.md): «Compra» si divide per tipo (lo
  // streamer non le ha toccate), «I tuoi» no; con l'accesso un colpo si paga con
  // le monete del canale, che si tolgono quando paga; senza, la pagina dice il comando
  await fase('categorie e monete', async () => {
  mondo.io = null;
  await daCapo();
  const chips = await p.locator('#cp-cat button').allTextContents();
  dice(chips.join('|') === 'Tutti|Lanci|Adesivi|Immagini e video', `le categorie di serie che hanno colpi, nella lingua di chi guarda (${chips.join(', ')})`);
  await p.locator('#cp-cat button', { hasText: 'Adesivi' }).click();
  const viste = await p.evaluate(() => [...document.querySelectorAll('#cp-voci .cp-voce-box')].filter((b) => !b.hidden).map((b) => b.querySelector('b').textContent));
  dice(viste.join() === 'Risata', `toccata una categoria si vedono solo i suoi colpi (${viste.join(', ')})`);
  await p.locator('#cp-cat button', { hasText: 'Tutti' }).click();
  await voce(p, 'tirapomodoro').click();
  await tocca(p, 20, 20);
  await p.locator('#cp-azioni [data-codice]').click();
  await p.waitForSelector('.cp-codice output', { timeout: 5000 });
  const cod = (await p.locator('.cp-codice output').textContent()).trim();
  dice((await p.locator('#cp-paga > .cp-modo').first().innerText()).includes(`!pew ${cod}`), 'senza accesso la pagina dice il comando da scrivere in chat, col codice');
  mondo.io = { id: '888', login: 'marta', nome: 'Marta' };
  await daCapo();
  await p.locator('#cp-tab-miei').click();
  dice(await p.locator('#cp-cat').isHidden(), 'in «I tuoi» le categorie non ci sono');
  await p.locator('#cp-tab-compra').click();
  dice(await p.locator('#cp-cat').isVisible(), 'e tornano in «Compra»');
  // «Paga» con le monete dagli altri modi di pagare: la strada subito
  conColpi({ flusso: 'subito' });
  try {
    await daCapo();
    await voce(p, 'tirapomodoro').click();
    await tocca(p, 20, 20);
    await p.locator('#cp-azioni [data-codice]').click();
    await p.waitForSelector('#cp-paga .cp-codice', { timeout: 5000 });
    if (await p.locator('#cp-paga .cp-modi:not([open]) summary').count()) await p.locator('#cp-paga .cp-modi summary').click();
    await p.waitForSelector('[data-paga="monete"]', { timeout: 5000 });
    const prima = economia.saldo(LOGIN, 'marta');
    await p.locator('[data-paga="monete"]').click();
    await o.waitForFunction(() => document.querySelector('.lancio')?.dataset.impatti, null, { timeout: 8000 }).catch(() => {});
    dice(prima - economia.saldo(LOGIN, 'marta') === 40 && await o.locator('.lancio').count() > 0, `con l'accesso «Paga» toglie le monete e il colpo parte (${prima} → ${economia.saldo(LOGIN, 'marta')})`);
    await sgombra(o);
  } finally { diSerie(); mondo.io = null; }
  });

  // I BIT DA SPENDERE (docs/COLPI.md), con la strada subito: con l'accesso la
  // pagina dice il saldo, il tasto e' spento se non basta (e la barra dice
  // perche'), e se basta paga il colpo in un tocco e il saldo scende
  await fase('Bit da spendere', async () => {
  pewBit.entra(LOGIN, '888', 25, 'cheer:gate-1', { nome: 'marta' });
  mondo.io = { id: '888', login: 'marta', nome: 'Marta' };
  conColpi({ flusso: 'subito' });
  try {
    await daCapo();
    await p.waitForFunction(() => /Hai 25 Bit da spendere qui/.test(document.getElementById('cp-io').textContent), null, { timeout: 5000 }).catch(() => {});
    dice(/Hai 25 Bit da spendere qui/.test(await p.locator('#cp-io').textContent()), 'con l\'accesso la pagina dice il saldo, accanto al nome');
    dice((await p.locator('.cp-voce-box[data-voce="tirapomodoro"] .cp-prezzo').textContent()) === '30 Bit', 'con l\'accesso il prezzo e\' quello del saldo: 30 Bit');
    await voce(p, 'tirapomodoro').click();
    await tocca(p, 20, 20);
    const tasto = p.locator('#cp-azioni [data-lancia="bit"]');
    dice(await tasto.count() === 1 && /Lancia · 30 Bit/.test(await tasto.textContent()) && await tasto.isDisabled() && await tasto.getAttribute('data-basta') === '', 'un colpo da 30 Bit con 25 nel saldo: il tasto «Lancia · 30 Bit» c\'e\' ma e\' spento');
    const sp = await spenti(p);
    dice(conPerche(sp) && /5 Bit/.test(sp.testo), `e la barra dice perche', quanto manca (tasti spenti: ${sp.tasti.join(', ')}; «${sp.testo}»)`);
    await tasto.click({ force: true, timeout: 2000 }).catch(() => {});
    await pausa(400);
    dice(pewBit.saldo(LOGIN, '888') === 25 && registroColpi.ultimi(LOGIN, 50).every((x) => x.metodo !== 'bit' || x.spettatore !== '888'), `e niente si muove (${pewBit.saldo(LOGIN, '888')})`);
    const mon = p.locator('#cp-azioni [data-lancia="monete"]');
    dice(await mon.count() === 1 && !(await mon.isDisabled()) && await mon.evaluate((b) => b.classList.contains('grande')) && await p.locator('#cp-azioni [data-codice]').textContent() === 'Altri modi di pagare',
      'le monete bastano: quel tasto e\' il grande e acceso, e il codice sta dietro «Altri modi di pagare»');
    await p.locator('#cp-azioni [data-codice]').click();
    await p.waitForSelector('[data-paga="bitpew"]', { state: 'attached', timeout: 5000 });
    dice(await p.locator('[data-paga="bitpew"]').isDisabled() && await p.evaluate(() => !!document.querySelector('[data-paga="bitpew"]').closest('details.cp-modi')),
      'anche dagli altri modi, col saldo che non basta il tasto dei Bit e\' spento, e sta dietro quelli che bastano');
    await daCapo();
    await voce(p, 'ridi').click();
    await tocca(p, 30, 30);
    await p.waitForSelector('#cp-azioni [data-lancia="bit"]:not([disabled])', { timeout: 5000 });
    await registraDetti(p);
    await p.locator('#cp-azioni [data-lancia="bit"]').click();
    const idb = await idMemo(p);
    await p.waitForFunction(() => /Hai 5 Bit da spendere qui/.test(document.getElementById('cp-io').textContent), null, { timeout: 5000 }).catch(() => {});
    const pb = idb ? registroColpi.get(idb) : null;
    dice(pb && pb.stato !== 'attesa' && pb.metodo === 'bit' && pewBit.saldo(LOGIN, '888') === 5 && /Hai 5 Bit da spendere qui/.test(await p.locator('#cp-io').textContent()),
      `un tocco: la mira e il pagamento insieme, il saldo scende anche sulla pagina (${pb?.stato}, ${pewBit.saldo(LOGIN, '888')})`);
    dice(!(await p.locator('.cp-codice').count()), 'e nessun codice da copiare');
    const qb = await quandoComparso(p, idb);
    const dd = await dettiVisti(p);
    dice(dd[0] === 'Lanciato! Compare fra qualche secondo.' && qb.comparso && qb.vistoPrima, `dopo il tocco la barra dice «Lanciato!», e «comparso» dopo il «visto» (${dd.join(' → ')})`);
    await sgombra(o);
  } finally { diSerie(); mondo.io = null; }
  });

  // LO ZAINO (docs/COLPI.md, «Due schede e una barra»): con l'accesso e la
  // strada zaino un colpo in «Compra» si compra senza mirare; comprato, la
  // pagina passa a «I tuoi» col colpo scelto, e da li' parte in un tocco.
  // Comprare e' sempre libero: con l'attesa fra due colpi accesa (30 s), il
  // colpo appena comprato si lancia subito; il lancio dopo, invece, aspetta.
  // Uno spettatore e un indirizzo nuovi: nessun lancio di prima conta.
  await fase('zaino', async () => {
  mondo.io = { id: '999', login: 'marta', nome: 'Marta' };
  mondo.chiave = 'gate-zaino';
  conColpi({ attesaSec: 30 });
  try {
    await daCapo();
    await voce(p, 'tirapomodoro').click();
    await p.waitForSelector('#cp-azioni [data-dopo="monete"]:not([disabled])', { timeout: 5000 });
    dice(await p.evaluate(() => getComputedStyle(document.getElementById('cp-mira')).pointerEvents) === 'none' && await p.locator('#cp-azioni [data-lancia]').count() === 0
      && await p.locator('#cp-azioni [data-dopo="monete"]').evaluate((b) => b.classList.contains('grande') && /^Compra · 40 /.test(b.textContent)) && await detto(p) === 'Resta tuo: lo lanci quando vuoi, anche più tardi.',
    `con l'accesso, in «Compra» un colpo si compra: la mira resta chiusa, il tasto grande e' «Compra · 40 …» («${await detto(p)}»)`);
    if (FOTO) await p.screenshot({ path: path.join(FOTO, 'colpi-compra.png'), fullPage: true });
    const prima = economia.saldo(LOGIN, 'marta');
    await p.locator('#cp-azioni [data-dopo="monete"]').click();
    await p.waitForFunction(() => document.getElementById('cp-tab-miei').getAttribute('aria-selected') === 'true', null, { timeout: 5000 }).catch(() => {});
    await pausa(300);
    dice(prima - economia.saldo(LOGIN, 'marta') === 40 && !(await o.locator('.lancio').count()) && await p.locator('#cp-tab-miei').getAttribute('aria-selected') === 'true'
      && (await p.locator('.cp-voce-box[data-voce="tirapomodoro"] .cp-ne').textContent().catch(() => '')) === '×1' && (await p.locator('#cp-miei-n').textContent()) === '1'
      && await detto(p) === 'Comprato! Ora tocca la diretta e lancialo.' && await p.locator('#cp-azioni [data-lancia="zaino"]').count() === 1,
    `comprato per dopo: le monete tolte, niente in diretta, la pagina passa a «I tuoi» col colpo scelto e dice di lanciarlo (${prima} → ${economia.saldo(LOGIN, 'marta')}; «${await detto(p)}»)`);
    await tocca(p, 40, 30);
    const lz = p.locator('#cp-azioni [data-lancia="zaino"]');
    dice(await lz.textContent() === 'Lancia' && !(await lz.isDisabled()) && await p.locator('#cp-azioni [data-lancia], #cp-azioni [data-codice]').count() === 1 && await p.locator('#cp-paga').isHidden(),
      `comprato e subito lanciabile: da «I tuoi» si mira, un tasto solo, «Lancia», niente da pagare e niente attesa («${await detto(p)}»)`);
    await registraDetti(p);
    await lz.click();
    await o.waitForFunction(() => document.querySelector('.lancio')?.dataset.impatti, null, { timeout: 8000 }).catch(() => {});
    await pausa(500);
    const dz = await dettiVisti(p);
    dice(await o.locator('.lancio').count() > 0 && !(await p.locator('.cp-voce-box[data-voce="tirapomodoro"]').count()) && !dz.some((x) => /riprova fra|di nuovo fra/.test(x)),
      `comprato e lanciato subito: l'attesa fra due colpi non lo ferma, il colpo parte e «I tuoi» si svuota (${dz.join(' → ')})`);
    await sgombra(o);
    // l'attesa c'e' davvero: comprarne un altro si puo', lanciarlo adesso no, e la barra dice perche'
    await p.locator('#cp-tab-compra').click();
    await voce(p, 'tirapomodoro').click();
    await p.waitForSelector('#cp-azioni [data-dopo="monete"]:not([disabled])', { timeout: 5000 });
    await p.locator('#cp-azioni [data-dopo="monete"]').click();
    await p.waitForSelector('#cp-azioni [data-lancia="zaino"]', { timeout: 5000 });
    dice(await p.locator('#cp-tab-miei').getAttribute('aria-selected') === 'true', 'subito dopo un lancio comprare e\' libero');
    await tocca(p, 45, 35);
    await p.locator('#cp-azioni [data-lancia="zaino"]').click({ timeout: 3000 }).catch(() => {});
    await p.waitForFunction(() => /fra \d+ s/.test(document.getElementById('cp-dice').textContent), null, { timeout: 5000 }).catch(() => {});
    const sa = await spenti(p);
    dice(sa.tasti.includes('zaino') && conPerche(sa) && /fra \d+ s/.test(sa.testo), `il lancio dopo aspetta: il tasto e' spento e la barra dice fra quanto («${sa.testo}»)`);
    // IL BUONO dei punti canale (docs/COLPI.md, «I premi a punti canale finiscono nello zaino»): vale per i colpi fino a quei punti
    const adesso = Date.now();
    registroColpi.apri({ id: 'buonogate1', login: LOGIN, codice: 'BUONO1', voce: '@punti:500', comando: '', nome: 'Colpo da 500', x: 50, y: 50, scala: 100, chi: '', prezzi: { punti: 500 }, creata: adesso, scade: adesso + 600_000, spettatore: '999', dopo: true });
    registroColpi.paga('buonogate1', 'punti', 'premio:gate', adesso);
    registroColpi.nelloZaino('buonogate1', { id: 'zbuonogate1', channel: LOGIN, chi: '999', nome: 'marta', voce: '@punti:500', comprato: adesso, scade: 0 });
    conColpi({ attesaSec: 0 });
    await daCapo();
    await p.locator('#cp-tab-miei').click();
    await p.waitForSelector('.cp-voce-box[data-buono="500"]', { timeout: 5000 });
    dice(/colpo da 500 punti/.test(await p.locator('.cp-voce-box[data-buono="500"]').textContent()) && (await p.locator('.cp-voce-box[data-buono="500"] .cp-ne').textContent()) === '×1', 'il buono in «I tuoi», col suo valore');
    await p.locator('.cp-voce-box[data-buono="500"] button').click();
    const strettiPc = await strozzati(p);
    dice(!strettiPc.length, `al computer ogni tasto contiene il suo testo (${strettiPc.join(', ') || 'tutti'})`);
    if (FOTO) await p.screenshot({ path: path.join(FOTO, 'colpi-buono.png'), fullPage: true });
    const coperti = await p.evaluate(() => [...document.querySelectorAll('#cp-voci .cp-voce-box')].map((b) => b.querySelector('b').textContent));
    dice(!coperti.some((x) => x !== 'Pomodoro') && await p.locator('#cp-buono').isVisible(), `col buono da 500 non si vede un colpo che costa piu' di 500 punti, o che non ha punti (${coperti.join(', ') || 'nessuno'})`);
    dice(coperti.join() === 'Pomodoro', `col buono da 500 si vede il colpo da 500 punti (${coperti.join(', ') || 'nessuno'})`);
    if (coperti.includes('Pomodoro')) {
      await voce(p, 'pomodoro').click();
      await tocca(p, 40, 30);
      await p.waitForSelector('#cp-azioni [data-lancia="zaino"]:not([disabled])', { timeout: 5000 });
      await p.locator('#cp-azioni [data-lancia="zaino"]').click();
      await p.waitForFunction(() => !document.querySelector('.cp-voce-box[data-buono]'), null, { timeout: 5000 }).catch(() => {});
    }
    dice(pewZaino.get('zbuonogate1')?.stato === 'usato' && !(await p.locator('.cp-voce-box[data-buono]').count()), 'si lancia col buono, e il buono si consuma');
    await sgombra(o);
    // «I TUOI» CON LA STRADA SUBITO: chi ha qualcosa lo vede, e lo lancia
    conColpi({ flusso: 'subito' });
    await daCapo();
    await p.waitForFunction(() => Number(document.getElementById('cp-miei-n').textContent) > 0, null, { timeout: 5000 }).catch(() => {});
    dice(await p.locator('#cp-tab-miei').isVisible() && Number(await p.locator('#cp-miei-n').textContent()) > 0, `con la strada subito «I tuoi» c'e' lo stesso, per chi ha qualcosa (${await p.locator('#cp-miei-n').textContent()})`);
    await voce(p, 'tirapomodoro').click();
    await tocca(p, 30, 30);
    dice(await p.locator('#cp-azioni [data-lancia="monete"]').count() === 1 && !(await p.locator('#cp-azioni [data-dopo]').count()), 'e in «Compra» il tocco su un riquadro mira e paga subito');
    await p.locator('#cp-tab-miei').click();
    await voce(p, 'tirapomodoro').click();
    await tocca(p, 30, 30);
    await p.locator('#cp-azioni [data-lancia="zaino"]').click({ timeout: 3000 }).catch(() => {});
    await o.waitForFunction(() => document.querySelector('.lancio'), null, { timeout: 8000 }).catch(() => {});
    dice(await o.locator('.lancio').count() > 0, `da «I tuoi» con la strada subito il colpo parte («${await detto(p)}»)`);
    await sgombra(o);
  } finally { diSerie(); mondo.io = null; mondo.chiave = 'gate'; }
  });

  // AL TELEFONO: niente scorre di lato, e scelto un colpo la barra d'azione
  // sta ferma in fondo allo schermo, intera, col tasto che si tocca
  await fase('telefono', async () => {
    mondo.io = null;
    const t = await nuova({ width: 390, height: 844 });
    try {
      await t.goto(sito.base + base, { waitUntil: 'load' });
      await t.waitForFunction(() => document.querySelectorAll('.cp-voce').length > 0, null, { timeout: 10000 });
      dice(await t.evaluate(() => document.scrollingElement.scrollWidth <= innerWidth), 'al telefono niente scorre di lato');
      const barra = () => t.evaluate(() => {
        const b = document.getElementById('cp-barra'), r = b.getBoundingClientRect();
        const fuori = [...b.querySelectorAll('*')].filter((x) => { const q = x.getBoundingClientRect(); return q.width && (q.left < -0.5 || q.right > innerWidth + 0.5); }).length;
        const g = b.querySelector('#cp-azioni .grande'), gr = g && g.getBoundingClientRect();
        const sotto = gr ? document.elementFromPoint(gr.left + gr.width / 2, gr.top + gr.height / 2) : null;
        const uno = (x) => x.tagName.toLowerCase() + (x.id ? '#' + x.id : '') + (x.className && typeof x.className === 'string' ? '.' + x.className.trim().split(/\s+/).join('.') : '');
        const chi = (x) => (x ? [x, x.parentElement, x.parentElement?.parentElement].filter(Boolean).map(uno).join(' < ') + ' «' + (x.textContent || '').trim().slice(0, 40) + '» ' + getComputedStyle(x.closest('*')).position : 'niente');
        return { pos: getComputedStyle(b).position, top: Math.round(r.top), bottom: Math.round(r.bottom), fuori, tasto: !!g && (sotto === g || g.contains(sotto)), sotto: chi(sotto), grande: chi(g) + (gr ? ' ' + Math.round(gr.top) + '-' + Math.round(gr.bottom) : ''), largo: document.scrollingElement.scrollWidth <= innerWidth, h: innerHeight };
      });
      const ok = (b) => b.pos === 'fixed' && b.top >= 0 && b.bottom <= b.h && b.fuori === 0 && b.tasto && b.largo;
      // la prima visita: la fascia del consenso e' su, e il colpo si sceglie lo stesso
      await voce(t, 'pomodoro').click();
      await pausa(500);
      const prima = await barra();
      dice(prima.tasto, `alla prima visita, con la fascia del consenso su, il tasto grande della barra si vede e si tocca (sotto il dito: ${prima.sotto})`);
      await rispondiFascia(t);
      await tocca(t, 30, 30);
      await t.evaluate(() => scrollTo(0, 0));
      await pausa(300);
      const su = await barra();
      await t.evaluate(() => scrollTo(0, document.scrollingElement.scrollHeight));
      await pausa(300);
      const giu = await barra();
      dice(ok(su) && ok(giu), `scelto un colpo, la barra sta ferma in fondo, intera, col tasto che si tocca, in cima e in fondo alla pagina (${JSON.stringify(su)} / ${JSON.stringify(giu)})`);
      const strettiTel = await strozzati(t);
      dice(!strettiTel.length, `al telefono ogni tasto contiene il suo testo (${strettiTel.join(', ') || 'tutti'})`);
      if (FOTO) await t.screenshot({ path: path.join(FOTO, 'colpi-telefono.png') });
    } finally { await t.close(); }
  });

  // AL PIXEL, E DALLA CHAT (docs/COLPI.md, «Dalla chat, nel punto dello
  // streamer»): col dito si trascina, il ritocco sposta di un pixel del quadro
  // (tenuto premuto, di seguito), le frecce pure; il punto arriva all'overlay
  // al pixel. La pagina prende il quadro dello streamer. «!pew <colpo>» cade
  // nel punto della chat, e la pagina dice la parola.
  await fase('al pixel', async () => {
  mondo.io = null;
  await daCapo();
  await voce(p, 'pomodoro').click();
  await p.locator('#cp-mira').scrollIntoViewIfNeeded();
  await pausa(400);
  const st = await p.locator('#cp-mira').boundingBox();
  await p.mouse.move(st.x + st.width * 0.1, st.y + st.height * 0.1);
  await p.mouse.down();
  for (let i = 1; i <= 10; i++) await p.mouse.move(st.x + st.width * (0.1 + 0.05 * i), st.y + st.height * (0.1 + 0.01 * i));
  await p.mouse.up();
  const dr = await centro(p, '.cp-mirino');
  dice(dr && Math.abs(dr.x - (st.x + st.width * 0.6)) < 1.5 && Math.abs(dr.y - (st.y + st.height * 0.2)) < 1.5, `col dito si trascina: il mirino segue fin dove si lascia (${dr ? (dr.x - st.x).toFixed(1) + ', ' + (dr.y - st.y).toFixed(1) : 'niente'})`);
  const coord = async () => { const t = await p.locator('#cp-coord').textContent(); const m = /X ([\d.]+) · Y ([\d.]+)/.exec(t) || []; return { x: Number(String(m[1]).replace(/\./g, '')), y: Number(String(m[2]).replace(/\./g, '')), t }; };
  const c0 = await coord();
  // come una persona: il ritocco prima si porta in vista (il mouse non scorre la pagina da solo)
  await p.locator('.cp-f.giu').scrollIntoViewIfNeeded();
  await pausa(300);
  const giu = await p.locator('.cp-f.giu').boundingBox();
  await p.mouse.move(giu.x + giu.width / 2, giu.y + giu.height / 2);
  await p.mouse.down();
  await pausa(1000);
  await p.mouse.up();
  const c1 = await coord();
  dice(c1.y - c0.y >= 10 && c1.x === c0.x, `tenuto premuto, il ritocco scorre (${c0.y} → ${c1.y})`);
  for (let i = 0; i < 3; i++) await p.locator('.cp-f.dx').click();
  for (let i = 0; i < 2; i++) await p.locator('.cp-f.giu').click();
  await p.locator('#cp-mira').focus();
  await p.keyboard.press('ArrowLeft');
  const c2 = await coord();
  dice(c2.x === c1.x + 2 && c2.y === c1.y + 2 && new RegExp(` px su ${await quadroTesto(p, 1920, 1080)}`).test(c2.t), `ogni tocco del ritocco e ogni freccia: un pixel del quadro (${c1.x}, ${c1.y} → ${c2.x}, ${c2.y}; «${c2.t}»)`);
  const mi = await centro(p, '.cp-mirino'), st2 = await p.locator('#cp-mira').boundingBox();
  dice(mi && Math.abs(mi.x - (st2.x + st2.width * c2.x / 1920)) < 0.5 && Math.abs(mi.y - (st2.y + st2.height * c2.y / 1080)) < 0.5, 'e il mirino sta su quel pixel');
  await p.fill('#cp-nome', 'Marta');
  await p.locator('#cp-azioni [data-codice]').click();
  await p.waitForSelector('.cp-codice output', { timeout: 5000 });
  const id = await idMemo(p);
  const m = id ? registroColpi.get(id) : null;
  dice(m && Math.round(m.x * 1920 / 100) === c2.x && Math.round(m.y * 1080 / 100) === c2.y, `la mira tiene quel pixel, esatto (${m?.x}, ${m?.y})`);
  servizio.daCheer(LOGIN, { bits: 100, message: `Cheer100 ${m?.codice}` });
  await o.waitForSelector('#palco-libero .effetto.dentro', { timeout: 5000 }).catch(() => {});
  await pausa(700);
  const fx = await centro(o, '#palco-libero .effetto');
  dice(fx && Math.abs(fx.x - c2.x) < 0.6 && Math.abs(fx.y - c2.y) < 0.6, `nell'overlay il centro cade su quel pixel (${fx ? fx.x.toFixed(2) + ', ' + fx.y.toFixed(2) : 'niente'}; atteso ${c2.x}, ${c2.y})`);
  await o.waitForFunction(() => !document.querySelector('#palco-libero .effetto'), null, { timeout: 12000 }).catch(() => {});

  try {
    conColpi({ quadro: { l: 1080, a: 1920 } });
    await daCapo();
    const pl = await p.locator('#cp-palco').boundingBox();
    dice(pl && Math.abs(pl.width / pl.height - 1080 / 1920) < 0.01, `un quadro verticale: la pagina prende le sue proporzioni (${pl ? (pl.width / pl.height).toFixed(4) : '-'})`);
    await voce(p, 'pomodoro').click();
    await tocca(p, 50, 50);
    dice(new RegExp(`X 540 · Y 960 px su ${await quadroTesto(p, 1080, 1920)}`).test(await p.locator('#cp-coord').textContent()), 'e conta i pixel del suo quadro');
    conColpi({ chat: { attivo: true, x: 33.33, y: 66.67 } });
    await daCapo();
    await voce(p, 'pomodoro').click();
    dice(/«!pew pomodoro»/.test(await p.locator('#cp-in-chat').textContent()) && await p.locator('#cp-in-chat').isVisible(), 'la pagina dice come lanciarlo dalla chat');
    pewBit.entra(LOGIN, '888', 100, 'cheer:gate-chat', { nome: 'marta' });
    const r = servizio.inChat(LOGIN, { voce: 'pomodoro', user: 'marta', chi: '888', nome: 'Marta' });
    await o.waitForSelector('#palco-libero .effetto.dentro', { timeout: 5000 }).catch(() => {});
    await pausa(700);
    const fc = await centro(o, '#palco-libero .effetto');
    dice(r.esito === 'pagato' && r.mezzo === 'bit' && fc && Math.abs(fc.x - 0.3333 * 1920) < 0.6 && Math.abs(fc.y - 0.6667 * 1080) < 0.6,
      `«!pew pomodoro» dalla chat: pagato coi Bit da spendere, nel punto della chat (${r.esito}/${r.mezzo}; ${fc ? fc.x.toFixed(1) + ', ' + fc.y.toFixed(1) : 'niente'})`);
    await o.waitForFunction(() => !document.querySelector('#palco-libero .effetto'), null, { timeout: 12000 }).catch(() => {});
  } finally { diSerie(); }
  });

  // un LANCIO (docs/LANCI.md): la pagina mostra il suo disegno, l'ombra e' grande
  // come il colpo, e nell'overlay arriva col centro nel punto mirato, grande
  // quanto l'ombra; il «visto» parte all'impatto
  await fase('lancio', async () => {
  mondo.io = null;
  await daCapo();
  await voce(p, 'tirapomodoro').click();
  await tocca(p, 35, 30);
  await p.locator('#cp-azioni [data-codice]').click();
  await p.waitForSelector('.cp-codice output', { timeout: 5000 });
  const codiceL = (await p.locator('.cp-codice output').textContent()).trim();
  const strato = await p.locator('#cp-mira').boundingBox();
  const ombra = await centro(p, '.cp-ombra');
  const ml = registroColpi.perCodice(LOGIN, codiceL);
  const visti0 = mondo.visti.length;
  dice(servizio.daCheer(LOGIN, { bits: 30, message: `Cheer30 ${codiceL}` }).esito === 'pagato', 'il lancio si paga col cheer, come gli altri colpi');
  await o.waitForFunction(() => document.querySelector('.lancio')?.dataset.impatti, null, { timeout: 8000 }).catch(() => {});
  const imp = await o.evaluate(() => { const c = document.querySelector('.lancio'); return c ? JSON.parse(c.dataset.impatti || '[]')[0] || null : null; });
  const atteso = ml ? { x: ml.x / 100 * 1920, y: ml.y / 100 * 1080 } : null;
  const ombra1920 = ombra && strato ? ombra.w / strato.width * 1920 : 0;
  dice(!!imp && !!atteso && Math.abs(imp.x - atteso.x) <= 1 && Math.abs(imp.y - atteso.y) <= 1,
    `il lancio arriva col centro nel punto mirato (${imp ? imp.x + ', ' + imp.y : 'niente'}; atteso ${atteso ? atteso.x.toFixed(0) + ', ' + atteso.y.toFixed(0) : '?'})`);
  dice(!!imp && Math.abs(imp.w - ombra1920) <= 2, `e grande quanto l'ombra della pagina (${imp ? imp.w : '?'} px; ombra ${ombra1920.toFixed(1)} px)`);
  lancio1920 = imp ? imp.w : 0;
  for (let i = 0; i < 20 && mondo.visti.length === visti0; i++) await pausa(150);
  dice(!!ml && mondo.visti.includes(ml.id), 'all\'impatto l\'overlay dice di averlo mostrato');
  await o.waitForFunction(() => !document.querySelector('.lancio'), null, { timeout: 15000 }).catch(() => {});
  });

  await fase('adesivo', async () => {
  await daCapo();
  await voce(p, 'ridi').click();
  await tocca(p, 70, 25);
  await p.locator('#cp-azioni [data-codice]').click();
  await p.waitForSelector('.cp-codice output', { timeout: 5000 });
  const codiceA = (await p.locator('.cp-codice output').textContent()).trim();
  const ma = registroColpi.perCodice(LOGIN, codiceA);
  servizio.daCheer(LOGIN, { bits: 20, message: `Cheer20 ${codiceA}` });
  await o.waitForFunction(() => document.querySelector('.lancio svg'), null, { timeout: 8000 }).catch(() => {});
  const ad = await o.evaluate(() => { const c = document.querySelector('.lancio'); const b = c && c.querySelector('svg')?.parentElement?.getBoundingClientRect(); return c ? { imp: JSON.parse(c.dataset.impatti || '[]')[0] || null, box: b ? { x: b.left + b.width / 2, y: b.top + b.height / 2 } : null } : null; });
  const at = ma ? { x: ma.x / 100 * 1920, y: ma.y / 100 * 1080 } : null;
  dice(!!ad?.imp && !!ad.box && !!at && Math.abs(ad.imp.x - at.x) <= 1 && Math.abs(ad.box.y - at.y) <= 2 && Math.abs(ad.box.x - at.x) <= 2 && ad.imp.w === 300,
    `l'adesivo animato compare col centro nel punto, grande quanto il suo disegno (${ad?.imp ? ad.imp.x + ', ' + ad.imp.y + ', ' + ad.imp.w + ' px' : 'niente'})`);
  for (let i = 0; i < 20 && !(ma && mondo.visti.includes(ma.id)); i++) await pausa(150);
  dice(!!ma && mondo.visti.includes(ma.id), 'e appena compare l\'overlay dice di averlo mostrato');
  await o.waitForFunction(() => !document.querySelector('.lancio'), null, { timeout: 15000 }).catch(() => {});
  });

  // L'ANTEPRIMA (docs/COLPI.md): «Guarda» fa il colpo al centro della diretta e
  // «Prova qui» nel punto mirato, con lo stesso disegnatore e la stessa misura
  // dell'overlay; la vede solo chi guarda, e all'overlay non arriva niente
  await fase('anteprima', async () => {
  await daCapo();
  const palco = await p.locator('#cp-prova').boundingBox();
  const lanci0 = await o.locator('.lancio').count();
  await p.locator('.cp-vedi[data-vedi="tirapomodoro"]').click();
  await p.waitForFunction(() => document.querySelector('#cp-prova .lancio')?.dataset.impatti, null, { timeout: 8000 }).catch(() => {});
  const g = await p.evaluate(() => { const c = document.querySelector('#cp-prova .lancio'); return c ? JSON.parse(c.dataset.impatti || '[]')[0] || null : null; });
  dice(!!g && Math.abs(g.x - palco.width / 2) <= 1 && Math.abs(g.y - palco.height / 2) <= 1, `«Guarda» fa il colpo al centro della diretta (${g ? g.x + ', ' + g.y : 'niente'})`);
  dice(!!g && lancio1920 > 0 && Math.abs(g.w / palco.width * 1920 - lancio1920) <= 3, `grande come nell'overlay (${g ? (g.w / palco.width * 1920).toFixed(1) : '?'} su 1920; overlay ${lancio1920})`);
  dice(await p.locator('#cp-solo-tu').isVisible(), 'e dice che e\' un\'anteprima, che vede solo chi guarda');
  dice(await o.locator('.lancio').count() === lanci0 && !(await p.locator('.cp-codice').count()), 'all\'overlay non arriva niente, e nessuna mira si apre');
  await p.waitForFunction(() => !document.querySelector('#cp-prova .lancio'), null, { timeout: 15000 }).catch(() => {});
  dice(await p.locator('#cp-solo-tu').isHidden(), 'finita l\'anteprima, la scritta se ne va');
  await voce(p, 'tirapomodoro').click();
  await tocca(p, 35, 30);
  await p.locator('#cp-prova-qui').click();
  await p.waitForFunction(() => document.querySelector('#cp-prova .lancio')?.dataset.impatti, null, { timeout: 8000 }).catch(() => {});
  const q = await p.evaluate(() => { const c = document.querySelector('#cp-prova .lancio'); return c ? JSON.parse(c.dataset.impatti || '[]')[0] || null : null; });
  const qx = 0.35 * palco.width, qy = 0.30 * palco.height;
  dice(!!q && Math.abs(q.x - qx) <= 1.5 && Math.abs(q.y - qy) <= 1.5, `«Prova qui» lo fa nel punto mirato, prima di pagare (${q ? q.x + ', ' + q.y : 'niente'}; atteso ${qx.toFixed(0)}, ${qy.toFixed(0)})`);
  await p.waitForSelector('#cp-prova .cp-firma', { timeout: 6000 }).catch(() => {});
  dice((await p.locator('#cp-prova .cp-firma').textContent().catch(() => '')) === 'Il tuo nome', 'all\'impatto, sotto, il posto del nome come nell\'overlay');
  await p.waitForFunction(() => !document.querySelector('#cp-prova .lancio'), null, { timeout: 15000 }).catch(() => {});
  // un'immagine: grande come la sua ombra, centrata dove si guarda
  await daCapo();
  await p.locator('.cp-vedi[data-vedi="pomodoro"]').click();
  await p.waitForSelector('#cp-prova .cp-media', { timeout: 6000 }).catch(() => {});
  await pausa(400);
  const md = await centro(p, '#cp-prova .cp-media');
  const pb = await p.locator('#cp-prova').boundingBox();
  const mw = 400 * 1.2 / 1920 * pb.width;
  dice(!!md && Math.abs(md.w - mw) < 2 && Math.abs(md.x - (pb.x + pb.width / 2)) < 1.5 && Math.abs(md.y - (pb.y + pb.height / 2)) < 1.5, `un'immagine si vede grande come nell'overlay (${md ? md.w.toFixed(1) : '-'} px, attesi ${mw.toFixed(1)})`);
  });

  // LO SCONTORNO (public/scontorno.js), lo stesso per l'overlay e per l'anteprima:
  // su una tela meta' verde e meta' rossa il verde se ne va, il rosso resta, e la
  // misura arriva a chi l'aspetta
  await fase('scontorno', async () => {
  const sc = await p.evaluate(() => new Promise((ok) => {
    const src = document.createElement('canvas');
    src.width = 100; src.height = 50;
    const g = src.getContext('2d');
    g.fillStyle = '#00ff00'; g.fillRect(0, 0, 50, 50);
    g.fillStyle = '#e5484d'; g.fillRect(50, 0, 50, 50);
    Object.defineProperty(src, 'videoWidth', { value: 100 });
    Object.defineProperty(src, 'videoHeight', { value: 50 });
    const tela = document.createElement('canvas');
    let misura = null;
    const ferma = window.SB_SCONTORNO.scontorna(src, { colore: '#00ff00', soglia: 140 }, tela, { misurata: (l, a) => { misura = [l, a]; } });
    setTimeout(() => {
      ferma();
      const d = tela.getContext('2d').getImageData(0, 0, tela.width, tela.height).data;
      const a = (x, y) => d[(y * tela.width + x) * 4 + 3];
      ok({ w: tela.width, h: tela.height, verde: a(10, 25), rosso: a(90, 25), misura });
    }, 300);
  }));
  dice(sc.w === 100 && sc.h === 50 && sc.verde === 0 && sc.rosso === 255 && sc.misura?.join() === '100,50', `il green screen toglie il verde e lascia il resto, alla misura del video (${JSON.stringify(sc)})`);
  });

  // LA PRESENZA (docs/COLPI.md): la frase in chat fa comparire l'effetto dello
  // streamer nel suo punto, col nome; l'overlay la mostra e dice «visto»
  await fase('presenza', async () => {
  await sgombra(o);
  const r = servizio.presenza(LOGIN, { chiave: 'twitch:77', nome: 'Marta', occasione: 'd:tw:gate', lingua: 'it' });
  dice(r.esito === 'partita', `la frase della presenza parte (${r.esito})`);
  await o.waitForSelector('#palco-libero .effetto.dentro', { timeout: 5000 }).catch(() => {});
  await pausa(700);
  const fx = await centro(o, '#palco-libero .effetto');
  dice(!!fx && Math.abs(fx.x - 0.12 * 1920) < 1 && Math.abs(fx.y - 0.30 * 1080) < 1 && Math.abs(fx.w - 400) < 1, `l'effetto della presenza sta nel punto dello streamer (${fx ? fx.x.toFixed(1) + ', ' + fx.y.toFixed(1) + ', largo ' + fx.w.toFixed(1) : 'niente'})`);
  dice((await o.locator('.attacco-firma').last().textContent().catch(() => '')) === 'Marta è presente', 'sotto, chi c\'e\'');
  const pid = [...registroColpi.ultimi(LOGIN, 5)].find((x) => x.metodo === 'presenza')?.id;
  for (let i = 0; i < 20 && !(pid && mondo.visti.includes(pid)); i++) await pausa(150);
  dice(!!pid && registroColpi.get(pid)?.stato === 'sparata', 'l\'overlay la mostra e la segna vista, come un colpo');
  dice(servizio.presenza(LOGIN, { chiave: 'twitch:77', nome: 'Marta', occasione: 'd:tw:gate' }).esito === 'gia', 'una volta per diretta');
  });

  // SU KICK (docs/COLPI.md, «Su Kick»): il canale e' anche su Kick. Chi non e'
  // entrato vede «Accedi con Kick» accanto a Twitch e il lettore di Kick; chi
  // e' entrato con Kick vede i suoi Kicks, mai dei Bit.
  await fase('kick', async () => {
    mondo.kick = true;
    mondo.io = null;
    const k = await nuova({ width: 390, height: 844 });
    try {
      await k.goto(sito.base + base, { waitUntil: 'load' });
      await k.waitForFunction(() => document.querySelectorAll('.cp-voce').length > 0, null, { timeout: 10000 });
      await rispondiFascia(k);
      dice(await k.locator('#cp-io a[href$="/colpo/accedi-kick"]').isVisible() && await k.locator('#cp-io a[href$="/colpo/accedi"]').isVisible(), 'chi non e\' entrato: «Accedi con Kick» accanto a Twitch');
      dice(await k.locator('.chiedi-b[data-t="Kick"]').count() === 1 && (await k.getAttribute('.chiedi-b[data-t="Kick"]', 'data-src') || '').startsWith('https://player.kick.com/prova_k'), 'e il lettore di Kick, col nome del canale su Kick');
      dice(await k.evaluate(() => document.scrollingElement.scrollWidth <= innerWidth), 'al telefono, coi due tasti, niente scorre di lato');
      dice(await k.locator('.chiedi-b[data-t="Twitch"]').textContent() === 'Guarda su Twitch', 'con due lettori, ognuno dice la sua piattaforma');
      if (FOTO) await k.screenshot({ path: path.join(FOTO, 'colpi-kick-fuori.png'), fullPage: true });
      pewBit.entra(LOGIN, 'k:777', 120, 'regalo:gate');
      mondo.io = { id: 'k:777', login: 'kickina', nome: 'Kickina', piattaforma: 'kick' };
      await k.reload({ waitUntil: 'load' });
      await k.waitForFunction(() => /Kickina/.test(document.getElementById('cp-io')?.textContent || ''), null, { timeout: 10000 });
      await k.waitForFunction(() => /Kicks da spendere/.test(document.getElementById('cp-io')?.textContent || ''), null, { timeout: 5000 }).catch(() => {});
      const testo = await k.locator('#cp-io').textContent();
      dice(/Hai 120 Kicks da spendere qui/.test(testo) && !/Bit/.test(testo), `chi e' entrato con Kick vede i suoi Kicks, e niente Bit (${testo.replace(/\s+/g, ' ').slice(0, 120)})`);
      const pr = await k.evaluate(() => Object.fromEntries([...document.querySelectorAll('#cp-voci .cp-voce-box')].map((b) => [b.getAttribute('data-voce'), b.querySelector('.cp-prezzo')?.textContent || ''])));
      dice(pr.ridi === '60 Kicks' && !/Kicks/.test(pr.pomodoro || '') && !Object.values(pr).some((x) => /Bit/.test(x)), `il prezzo in Kicks, solo sul colpo che lo ha, e mai in Bit (${JSON.stringify(pr)})`);
      if (FOTO) await k.screenshot({ path: path.join(FOTO, 'colpi-kick-dentro.png'), fullPage: true });
    } finally { await k.close(); mondo.kick = false; mondo.io = null; }
  });

  await fase('errori', async () => {
    dice(guai.length === 0, `nessun errore nelle pagine${guai.length ? ': ' + guai.slice(0, 3).join(' | ') : ''}`);
  });
} finally {
  await chiudi();
}

if (ROMPI) {
  console.log(difettiMessi ? `SFUGGITO: il difetto ${ROMPI} («${DIFETTI[ROMPI - 1][3]}») non rompe nessuna promessa` : 'NON POSATO: il difetto non e\' arrivato alla pagina');
  process.exit(1);
}
console.log(rotti.length ? `\ncollaudo ROSSO: ${rotti.length} promesse non tengono.` : '\nI colpi vanno dalla mira all\'overlay, nel punto mirato. ✓');
process.exit(rotti.length ? 1 : 0);
