// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA BOLLA DALL'APP SUL MAC (docs/BOLLA.md, «Dall'app sul Mac»).
// Il giro intero: la bolla vera (rotte e crittografia), una passkey vera in un
// lettore virtuale, da una parte l'app e dall'altra il browser. L'app non puo'
// usare la passkey: la si conferma nel browser e lei se ne accorge.
//
// Uso: node scripts/verifica-bolla-app.mjs             (esce 1 se una promessa non tiene)
//      node scripts/verifica-bolla-app.mjs --selftest  (rimette i difetti e li vuole tutti rossi)
import './_dati-usa-e-getta.mjs';
import express from 'express';
import { apriSito, apriBrowser, PUB } from './_sito.mjs';
import { apriStudio, autoprova, promesse, CON_DISPOSITIVI } from './_studio.mjs';
import { montaBolla } from '../src/web/rotte-bolla.js';
import { bolle } from '../src/db.js';

const A = '/app.js', P = '/app-bolla.js';
const DIFETTI = [
  [A, "const bollaHaPasskey = (d) => (d.passkey", "const bollaHaPasskey = (d) => !bollaFuori() && (d.passkey", 'sul Mac il tasto della passkey sparisce', /c'è il tasto della passkey/],
  [A, "${daSe || miaQui ? L('Oppure con la parola'", "${true ? L('Oppure con la parola'", '«Oppure» senza un\'altra strada', /niente «Oppure»/],
  [A, 'if (d && fatto(d)) return mio === _bollaGiro ? d : null;', 'if (d && fatto(d)) return null;', 'l\'app non si accorge che è aperta', /si apre da sola nell'app/, 2],
  [A, "disegnaBolla(await tieni(d)); detta(); });", 'disegnaBolla(d); detta(); });', 'l\'app non si ricorda di questo computer', /la volta dopo/, 3],
  [A, "bollaDalBrowser((r) => r.aperta).then((r) => { if (r && !chiuso) aperta(r); });", 'bollaDalBrowser((r) => r.aperta);', 'la diretta resta ad aspettare', /la diretta va avanti/, 3],
  [P, '(canale && canale !== chi.canale.toLowerCase())', 'false', 'non dice che è il conto sbagliato', /un altro conto/],
  [P, "NO.sbagliato = NO.prf;", '', 'parla di un codice che nessuno ha scritto', /una passkey che non basta/],
  ['/ingresso-comune.js', '(collega|bolla)', '(collega)', 'dopo l\'accesso non si torna qui', /si torna alla bolla/],
];
const rotti = autoprova(DIFETTI);
const b = await apriBrowser(CON_DISPOSITIVI);
if (!b) { console.log('Chromium o Playwright non ci sono su questa macchina: collaudo saltato.'); process.exit(0); }

const DINA = 'dina', PAROLA = 'una parola lunga';
let chi = { canale: DINA, nome: 'Dina', delegato: false }, mie = [];
const app = express();
app.use(express.json());
montaBolla(app, { wrap: (f) => (q, r, n) => Promise.resolve(f(q, r)).catch(n), requireOwner: (q, r, n) => n(), currentUser: () => ({ login: DINA }), identitaDi: () => DINA,
  passkeys: { byLogin: () => mie.map((cred_id) => ({ cred_id })) }, streamers: { get: () => ({ settings: {} }), setSettings() {} } });
app.get('/app/bolla', (q, r) => r.sendFile(PUB + '/app-bolla.html'));
app.get('/api/app/collega', (q, r) => r.json(chi));
app.get('/ingresso', (q, r) => r.send('<!doctype html><style>@view-transition { navigation: auto; }</style><title>porta</title><script src="/ingresso-comune.js"></script>'));
const { porta, chiudi } = await apriSito({ rotte: (q, r, via) => /^\/(api\/bolla|api\/app\/collega|app\/bolla$|ingresso$)/.test(via) && (app(q, r), true) });
// Una passkey vale per un nome, non per un numero.
const base = `http://localhost:${porta}`, { ok, rossi } = promesse(), errori = [];

const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36', WIN = MAC.replace('Macintosh; Intel Mac OS X 10_15_7', 'Windows NT 10.0; Win64; x64');
async function apriApp(userAgent) {
  const ctx = await b.newContext({ serviceWorkers: 'block', userAgent });
  await ctx.addInitScript((mac) => { Object.defineProperty(navigator, 'platform', { get: () => (mac ? 'MacIntel' : 'Win32') }); Object.defineProperty(navigator, 'userAgentData', { get: () => undefined }); }, userAgent === MAC);
  // La demo non ha un canale suo: qui e' quello di Dina, e la bolla e' quella vera.
  const { readFileSync } = await import('node:fs'), suo = "? stato.user.login : '');";
  const js = rotti.get(A) ?? readFileSync(PUB + A, 'utf8');
  if (js.split('&& !DEMO ' + suo).length !== 2) throw new Error('bollaChi non si trova piu\'');
  const p = await apriStudio(ctx, base, { app: true, errori, rotti: new Map([...rotti, [A, js.replace('&& !DEMO ' + suo, `|| true ? '${DINA}' : '');`)]]) });
  await p.evaluate(() => {
    const vera = api; api = (via, o) => (via.startsWith('/api/bolla') ? apiServer(via, o) : vera(via, o));
    window.__aperte = []; window.open = (u) => { window.__aperte.push(u); return null; };
  });
  return p;
}
const scheda = (p) => p.evaluate(async () => {
  document.getElementById('bolla-box')?.remove();
  document.body.append(Object.assign(document.createElement('div'), { id: 'bolla-box' }));
  await caricaBolla();
});
const vedi = (p) => p.evaluate(() => ({ testo: document.getElementById('bolla-box').innerText, tasti: [...document.querySelectorAll('#bolla-box button')].map((x) => x.id), aperte: window.__aperte }));
const fino = (f) => p1.waitForFunction(f, null, { timeout: 8000 }).then(() => true, () => false);
const premi = (id) => p1.evaluate((x) => document.getElementById(x).click(), id);
const ultima = async (p) => (await p.evaluate(() => window.__aperte.splice(0))).at(-1) || '';

const browser = await b.newContext({ serviceWorkers: 'block' });
if (rotti.size) await browser.route((u) => rotti.has(u.pathname), async (r) => r.fulfill({ response: await r.fetch(), body: rotti.get(new URL(r.request().url()).pathname) }));
const w = await browser.newPage();
w.on('pageerror', (e) => errori.push(e.message));
const cdp = await browser.newCDPSession(w);
await cdp.send('WebAuthn.enable');
const lettore = (hasPrf) => cdp.send('WebAuthn.addVirtualAuthenticator', { options: { protocol: 'ctap2', ctap2Version: 'ctap2_1', transport: 'internal', hasResidentKey: true, hasUserVerification: true, hasPrf, isUserVerified: true, automaticPresenceSimulation: true } });
const nuova = () => w.evaluate(async () => {
  const c = await navigator.credentials.create({ publicKey: { challenge: new Uint8Array(32), rp: { id: 'localhost', name: 'prova' }, user: { id: new Uint8Array(8), name: 'dina', displayName: 'Dina' }, pubKeyCredParams: [{ type: 'public-key', alg: -7 }], authenticatorSelection: { residentKey: 'required', userVerification: 'required' }, extensions: { prf: {} } } });
  return btoa(String.fromCharCode(...new Uint8Array(c.rawId))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
});
const pagina = async (via) => { await w.goto(via); await w.waitForSelector('h1', { timeout: 5000 }).catch(() => {}); return w.locator('main').innerText().catch(() => ''); };
const conferma = async (attesa) => { await w.click('button.azione'); await w.waitForFunction((t) => new RegExp(t).test(document.querySelector('h1').textContent), attesa, { timeout: 6000 }).catch(() => {}); return w.locator('h1').innerText(); };

const { authenticatorId } = await lettore(true);
await w.goto(base + '/ingresso');
mie = [await nuova()];
bolle.crea(DINA, { parola: PAROLA });
bolle.chiudi(DINA);

const p1 = await apriApp(MAC);
await scheda(p1);
let v = await vedi(p1);
ok('senza una passkey nella bolla niente «Oppure», e lo si dice', !/Oppure/.test(v.testo) && /La parola della bolla/.test(v.testo) && /non apre ancora questa bolla/.test(v.testo) && !v.tasti.includes('btn-bolla-apri-pk'), v.testo);
ok('la pagina nel browser rimanda alla parola', /Qui serve la parola/.test(await pagina(`${base}/app/bolla?canale=${DINA}&lang=it`)));

await p1.evaluate((x) => { document.getElementById('bolla-parola').value = x; document.getElementById('chk-bolla-tieni').checked = false; }, PAROLA);
await premi('btn-bolla-apri');
await fino(() => /Aperta\./.test(document.getElementById('bolla-box').innerText));
await premi('btn-bolla-pk');
let via = await ultima(p1);
ok('«Aggiungi una passkey» porta nel browser, sul canale giusto', via.startsWith(`${base}/app/bolla?`) && /canale=dina/.test(via) && /fai=aggiungi/.test(via), via);
await pagina(via || base);
ok('lì si aggiunge con un tocco', /Passkey aggiunta/.test(await conferma('aggiunta')));
ok('e l\'app lo vede senza ricaricare', await fino(() => /Passkey: 1/.test(document.getElementById('bolla-box').innerText)));

bolle.chiudi(DINA);
await scheda(p1);
v = await vedi(p1);
ok('sul Mac c\'è il tasto della passkey', v.tasti.includes('btn-bolla-apri-pk') && /Oppure con la parola/.test(v.testo), v.testo);
if (v.tasti.includes('btn-bolla-apri-pk')) {
  await premi('btn-bolla-apri-pk');
  via = await ultima(p1);
  ok('mentre aspetta lo dice', /Conferma nel browser/.test((await vedi(p1)).testo));
  const letta = await pagina(via);
  ok('la pagina chiede la passkey e non apre niente da sola', /Apri la tua bolla/.test(letta) && !bolle.aperta(DINA), letta);
  ok('confermata, dice di tornare nell\'app', /La bolla è aperta/.test(await conferma('aperta')) && bolle.aperta(DINA));
  ok('e si apre da sola nell\'app', await fino(() => /Aperta\./.test(document.getElementById('bolla-box').innerText)));
}
await p1.waitForTimeout(300);
bolle.chiudi(DINA);
await scheda(p1);
v = await vedi(p1);
ok('la volta dopo basta un tasto, senza browser', v.tasti.includes('btn-bolla-apri-qui'), v.testo);
if (v.tasti.includes('btn-bolla-apri-qui')) {
  await premi('btn-bolla-apri-qui');
  ok('e quel tasto la apre davvero', await fino(() => /Aperta\./.test(document.getElementById('bolla-box').innerText)) && bolle.aperta(DINA) && !(await ultima(p1)));
}

bolle.chiudi(DINA);
await p1.evaluate(() => { window.__esito = ''; bollaChiedi({ testo: 'prova', altre: true }).then((x) => { window.__esito = x; }); });
await p1.waitForSelector('[data-mdl="passkey"]').then(() => p1.evaluate(() => document.querySelector('[data-mdl="passkey"]').click())).catch(() => {});
via = await ultima(p1);
if (via) { await pagina(via); await conferma('aperta'); }
ok('prima di «Vai live» vale lo stesso, e la diretta va avanti', await fino(() => window.__esito === 'aperta'));
await p1.evaluate(() => document.querySelector('.mdl-chiedi')?.remove());

bolle.chiudi(DINA);
const casa = `${base}/app/bolla?canale=${DINA}&lang=it`;
chi = { canale: 'altro', nome: 'Altro', delegato: false };
ok('chi nel browser è entrato con un altro conto lo legge', /un altro conto/.test(await pagina(casa)));
chi = { canale: '', nome: '', delegato: true };
ok('e un moderatore pure', /un altro conto/.test(await pagina(casa)));
chi = { canale: '', nome: '', delegato: false };
await w.goto(casa); await w.waitForURL(/\/ingresso/, { timeout: 5000 }).catch(() => {});
chi = { canale: DINA, nome: 'Dina', delegato: false };
await w.evaluate(() => window.SB_INGRESSO.arriva('/')); await w.waitForTimeout(500);
ok('chi non è entrato entra, e poi si torna alla bolla', w.url() === casa, w.url());

await cdp.send('WebAuthn.removeVirtualAuthenticator', { authenticatorId });
await lettore(false);
await w.goto(base + '/ingresso');
const muta = await nuova();
mie = [muta]; bolle.apri(DINA, { tipo: 'parola', segreto: PAROLA });
bolle.serrature(DINA, { aggiungi: { tipo: 'passkey', segreto: 'x'.repeat(43), id: muta } }); bolle.chiudi(DINA);
await pagina(casa); await w.click('button.azione').catch(() => {}); await w.waitForTimeout(700);
ok('una passkey che non basta si spiega, e il tasto torna buono', /non apre la bolla da questo browser/.test(await w.locator('main').innerText()) && await w.locator('button.azione').isEnabled(), await w.locator('main').innerText());
await w.route('**/api/bolla/apri', (r) => r.fulfill({ status: 400, json: { codice: 'sbagliato' } }));
await w.evaluate(() => { const v = PublicKeyCredential.prototype.getClientExtensionResults; PublicKeyCredential.prototype.getClientExtensionResults = function () { return { ...v.call(this), prf: { results: { first: new Uint8Array(32).buffer } } }; }; });
await w.click('button.azione'); await w.waitForTimeout(700);
ok('una passkey che non basta non parla di codici', !/codice non è giusto/.test(await w.locator('main').innerText()), await w.locator('main').innerText());

const p2 = await apriApp(WIN);
await scheda(p2);
v = await vedi(p2);
ok('su Windows la passkey si usa lì, e il browser resta di riserva', v.tasti.includes('btn-bolla-apri-pk') && v.tasti.includes('btn-bolla-apri-browser'), v.testo);
ok('nessun errore nelle pagine', !errori.length, errori.join(' | '));

await b.close(); chiudi();
console.log(rossi() ? `\n${rossi()} promesse non tengono.` : '\nLa bolla si apre anche dall\'app sul Mac. ✓');
process.exit(rossi() ? 1 : 0);
