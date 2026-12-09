// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LE LINGUE DELLA PAGINA INIZIALE: un indirizzo per lingua, la testa nella
// lingua della pagina, e dati strutturati che dicono quello che la pagina
// mostra. Il modello sta in docs/LINGUE.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { guscioVetrina, indirizzoHome, VIA_LINGUA, META_VETRINA, LINGUE, SITO } from '../../src/web/vetrina-vista.js';
import { VIE, LINGUE_DOC } from '../../src/web/guide.js';
import { creaGuscio } from '../../src/web/vetrina.js';

const leggi = (via) => readFileSync(new URL(`../../${via}`, import.meta.url), 'utf8');
const INDEX = leggi('src/web/public/index.html');
const SERVER = leggi('src/web/server.js');
const APP = leggi('src/web/public/app.js');
const SITO_PROVE = leggi('scripts/_sito.mjs');

const PIANI = {
  free: { id: 'free', nome: 'Essenziale', prezzo: 0 },
  base: { id: 'base', nome: 'Base', prezzo: 2.99 },
  addon: [{ id: 'giochi', nome: 'Giochi & Classifiche', prezzo: 2.79 }, { id: 'voce', nome: 'Comandi Vocali', prezzo: 0.99 }],
  bundle: [{ id: 'tutto', nome: 'Tutto', prezzo: 3.99, prezzoPieno: 5, sconto: 0.2, addon: ['giochi', 'voce'] }],
};
const pagina = (l) => guscioVetrina(INDEX, l, { piani: PIANI });
const grafoDi = (h) => JSON.parse(h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
const ENTITA = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" };
const piano = (h) => h.replace(/<[^>]*>/g, '').replace(/&(amp|lt|gt|quot|#39);/g, (e) => ENTITA[e]).replace(/\s+/g, ' ').trim();

test('un indirizzo per lingua, e i vecchi rimandano a quello giusto', () => {
  const casi = [
    ['/', '', 'it', null], ['/en', '', 'en', null], ['/es', '', 'es', null], ['/index.html', '', 'it', null],
    ['/', '?lang=en', 'en', '/en'], ['/', '?lang=es', 'es', '/es'], ['/', '?lang=it', 'it', '/'],
    ['/', '?lang=fr', 'it', '/'], ['/en/', '', 'en', '/en'], ['/es/', '', 'es', '/es'],
    ['/', '?lang=en&utm_source=x', 'en', '/en?utm_source=x'], ['/en', '?lang=es', 'en', '/en'],
  ];
  for (const [p, q, lingua, rimanda] of casi) assert.deepEqual(indirizzoHome(p, q), { lingua, rimanda }, p + q);
  assert.equal(indirizzoHome('/guide'), null, 'solo la pagina iniziale');
  assert.deepEqual(VIA_LINGUA, { it: '/', en: '/en', es: '/es' });
});

test('il server e il sito dei collaudi seguono la stessa regola', () => {
  assert.match(SERVER, /app\.get\(\['\/', '\/index\.html', '\/en', '\/es', '\/en\/', '\/es\/'\], serviGuscio\);/);
  assert.match(SERVER, /const dove = indirizzoHome\(req\.path, cerca\);/);
  assert.match(SERVER, /if \(dove\.rimanda\) return res\.redirect\(301, dove\.rimanda\);/);
  assert.match(SITO_PROVE, /const dove = indirizzoHome\(q, via\.search\)/);
  assert.match(SITO_PROVE, /return guscioVetrina\(base, lingua, \{ kick, youtube, piani \}\);/, 'la stessa testa del server');
  assert.match(SERVER, /h = guscioVetrina\(h, codice, /);
  const SITEMAP = readFileSync(new URL('../../src/web/sitemap.js', import.meta.url), 'utf8');
  assert.match(SERVER, /vociPubbliche\(\{ base: b,/, 'la sitemap la compone il modulo della sitemap');
  assert.match(SITEMAP, /const home = Object\.fromEntries\(Object\.entries\(VIA_LINGUA\)/, 'dagli stessi indirizzi');
});

test('ogni indirizzo di ogni lingua ha la sua rotta scritta per intero, e si apre a chi non e\' entrato', () => {
  const elenco = (vie) => `app.get([${vie.map((v) => `'${v}'`).join(', ')}], `;
  for (const dove of ['guide', 'manuali']) {
    const vie = LINGUE_DOC.map((l) => VIE[l][dove]);
    assert.ok(SERVER.includes(elenco(vie)), `${dove}: l'indice ha le rotte di VIE`);
    assert.ok(SERVER.includes(elenco(vie.map((v) => `${v}/:slug`))), `${dove}: le pagine hanno le rotte di VIE`);
  }
  const altre = LINGUE.filter((l) => l !== 'it').map((l) => VIA_LINGUA[l]);
  assert.ok(SERVER.includes(elenco(['/', '/index.html', ...altre, ...altre.map((v) => v + '/')])), 'la pagina iniziale ha le rotte di VIA_LINGUA');
  const guscio = creaGuscio(new URL('../../src/web/public', import.meta.url).pathname);
  for (const l of LINGUE_DOC) {
    for (const via of [VIA_LINGUA[l], VIE[l].guide, `${VIE[l].guide}/una-guida`, VIE[l].manuali, `${VIE[l].manuali}/un-manuale`]) {
      assert.ok(guscio.aperto(via), `${l}: ${via} si apre senza sessione`);
    }
  }
});

test('il pannello porta a guide, manuali e novità nella sua lingua, agli indirizzi di VIE', () => {
  // Il pannello e' un file servito al browser e non importa guide.js: la sua
  // tabella e' una copia, e qui si guarda che dica gli stessi indirizzi.
  const i = APP.indexOf('const VIE_PAGINE = {');
  assert.ok(i > 0, 'il pannello ha la sua tabella degli indirizzi');
  const tabella = new Function(`return ${APP.slice(i + 'const VIE_PAGINE = '.length, APP.indexOf('};', i) + 1)}`)();
  assert.deepEqual(Object.keys(tabella), LINGUE_DOC);
  for (const l of LINGUE_DOC) {
    assert.deepEqual(tabella[l], { guide: VIE[l].guide, manuali: VIE[l].manuali, novita: VIE[l].novita }, l);
  }
  assert.match(APP, /const viaPagina = \(cosa\) => \(VIE_PAGINE\[LINGUA\] \|\| VIE_PAGINE\.it\)\[cosa\];/, 'e sceglie con la lingua del pannello');
});

test('le novità hanno un indirizzo per lingua, scritto per intero, aperto a chi non e\' entrato', () => {
  const vie = LINGUE_DOC.map((l) => VIE[l].novita);
  assert.deepEqual(vie, ['/novita', '/en/news', '/es/novedades'], 'quelli di docs/LINGUE.md');
  assert.ok(SERVER.includes(`app.get([${vie.map((v) => `'${v}'`).join(', ')}], `), 'la rotta li elenca tutti e tre');
  const guscio = creaGuscio(new URL('../../src/web/public', import.meta.url).pathname);
  for (const via of vie) assert.ok(guscio.aperto(via), `${via} si apre senza sessione`);
  for (const l of LINGUE_DOC) {
    const h = pagina(l);
    assert.ok(h.includes(`href="${VIE[l].novita}"`), `${l}: la vetrina porta alle novità nella sua lingua`);
    if (l !== 'it') assert.ok(!h.includes('href="/novita"'), `${l}: e non a quelle italiane`);
  }
});

test('il pannello legge la lingua anche dall\'indirizzo, e cambiandola non lo lascia a dire il contrario', () => {
  assert.match(APP, /const VIA_LINGUA = \{ it: '\/', en: '\/en', es: '\/es' \};/);
  assert.match(APP, /const dallIndirizzo = \{ '\/en': 'en', '\/es': 'es' \}\[location\.pathname\];/);
  assert.ok(APP.indexOf('const dallIndirizzo') < APP.indexOf("localStorage.getItem('lingua')"), 'l\'indirizzo vince sulla lingua ricordata');
  assert.match(APP, /  LINGUA = l;\n  indirizzoInLingua\(l\);/);
});

test('la testa e\' nella lingua della pagina', () => {
  for (const l of LINGUE) {
    const h = pagina(l), m = META_VETRINA[l];
    assert.ok(h.includes(`<html lang="${l}">`), l);
    assert.ok(h.includes(`<title>${m.titolo}</title>`), `${l}: titolo`);
    assert.ok(h.includes(`<link rel="canonical" href="${SITO}${VIA_LINGUA[l]}">`), `${l}: canonical su se stessa`);
    assert.ok(h.includes(`<meta property="og:url" content="${SITO}${VIA_LINGUA[l]}">`), `${l}: og:url`);
    for (const campo of ['desc', 'ogTitolo', 'ogDesc', 'twTitolo', 'twDesc', 'immagineAlt']) {
      assert.ok(h.includes(`content="${m[campo]}"`), `${l}: ${campo}`);
      if (l !== 'it') assert.ok(!h.includes(`content="${META_VETRINA.it[campo]}"`), `${l}: ${campo} non e' rimasto in italiano`);
    }
    for (const [x, via] of Object.entries(VIA_LINGUA)) {
      assert.ok(h.includes(`<link rel="alternate" hreflang="${x}" href="${SITO}${via}">`), `${l}: alternativa ${x}`);
    }
    assert.ok(!h.includes('?lang='), `${l}: nessun indirizzo vecchio`);
    assert.ok(h.includes(`<meta property="og:image" content="${m.immagine}">`) && h.includes(`<meta name="twitter:image" content="${m.immagine}">`), `${l}: l'anteprima del link e' la sua`);
    const file = m.immagine.replace(SITO, '').split('?')[0];
    assert.ok(existsSync(new URL(`../../src/web/public${file}`, import.meta.url)), `${l}: ${file} esiste`);
    assert.ok(leggi('scripts/og.mjs').includes(`'${file.split('/').pop()}': pagina({`), `${l}: il generatore sa rifare ${file}`);
  }
  assert.equal(new Set(LINGUE.map((l) => META_VETRINA[l].immagine)).size, LINGUE.length, 'un\'immagine per lingua: chi condivide la pagina inglese non vede il testo italiano');
});

test('la demo si apre nella lingua della pagina', () => {
  // anche l'italiano la dice: senza, il pannello sceglieva dalla lingua del
  // browser, e chi arrivava dalla pagina italiana con un browser inglese
  // trovava la demo in inglese.
  for (const l of LINGUE) {
    assert.ok(pagina(l).includes(`href="/?demo=1&amp;lang=${l}"`), `${l}: la demo porta la lingua`);
    assert.ok(!pagina(l).includes('href="/?demo=1"'), `${l}: nessuna demo senza lingua`);
  }
});

test('i dati strutturati dicono quello che la pagina mostra, nella sua lingua', () => {
  assert.ok(!INDEX.includes('application/ld+json'), 'niente dati scritti a mano nel guscio');
  for (const l of LINGUE) {
    const h = pagina(l);
    const grafo = grafoDi(h);
    const m = META_VETRINA[l];
    const app = grafo.find((x) => x['@type'] === 'SoftwareApplication');
    const faq = grafo.find((x) => x['@type'] === 'FAQPage');
    const web = grafo.find((x) => x['@type'] === 'WebPage');
    assert.equal(web.inLanguage, m.inLanguage, l);
    assert.equal(web.url, `${SITO}${VIA_LINGUA[l]}`, l);
    assert.equal(typeof app.inLanguage, 'string', `${l}: una lingua sola, non due chiavi uguali`);
    assert.equal(app.inLanguage, m.inLanguage, l);
    assert.equal(app.description, m.desc, l);

    const sezione = h.slice(h.indexOf('<div class="vt-faq">'), h.indexOf('</div>', h.indexOf('<div class="vt-faq">')));
    const visibili = [...sezione.matchAll(/<summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p>/g)].map(([, q, a]) => [piano(q), piano(a)]);
    assert.ok(visibili.length >= 3, `${l}: la sezione delle domande c'e'`);
    assert.deepEqual(faq.mainEntity.map((q) => [q.name, q.acceptedAnswer.text]), visibili, `${l}: le domande sono quelle della pagina, parola per parola`);

    const funzioni = [...h.matchAll(/<div class="cap-testo"><strong>([\s\S]*?)<\/strong>/g)].map(([, t]) => piano(t));
    assert.deepEqual(app.featureList, funzioni, `${l}: le funzioni sono quelle di «Cosa c'e' dentro»`);

    const [ess, base] = app.offers;
    assert.equal(ess.price, 0);
    assert.equal(base.price, 2.99);
    assert.deepEqual(base.addOn.map((o) => o.price), [3.99, 2.79, 0.99], `${l}: i pacchetti e gli extra del listino`);
    assert.ok(h.includes('€2,99') && h.includes('+€2,79') && h.includes('+€3,99'), `${l}: gli stessi prezzi sono scritti nella pagina`);
    for (const o of app.offers) assert.equal(o.url, `${SITO}${VIA_LINGUA[l]}#listino`);
    assert.ok(h.includes('id="listino"'), 'l\'ancora del listino esiste');
  }
  const senzaListino = grafoDi(guscioVetrina(INDEX, 'it', {})).find((x) => x['@type'] === 'SoftwareApplication');
  assert.equal(senzaListino.offers, undefined, 'senza listino nella pagina, niente prezzi nei dati');
});
