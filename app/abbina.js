// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// L'ABBINAMENTO (docs/DIRETTA.md, «L'app per il computer»): si apre il browser
// vero, dove la persona e' gia' entrata, e il codice torna su una porta di
// questo computer. Il segreto che lo rende buono resta qui (PKCE, RFC 7636).
import http from 'node:http';
import crypto from 'node:crypto';

export const ATTESA_MS = 10 * 60_000;
const pagina = (titolo, testo) => `<!doctype html><meta charset="utf-8"><title>SocialBot Studio</title><meta name="viewport" content="width=device-width"><style>body{font:18px/1.5 system-ui;margin:0;min-height:100vh;display:grid;place-content:center;text-align:center;background:#fdfbf6;color:#241a2e;padding:1rem}@media(prefers-color-scheme:dark){body{background:#1a1220;color:#f4ecf1}}</style><h1>${titolo}</h1><p>${testo}</p>`;

export function abbina({ sito, nome, sistema, apri, manda = fetch, L, attesaMs = ATTESA_MS }) {
  const verificatore = crypto.randomBytes(32).toString('base64url');
  const sfida = crypto.createHash('sha256').update(verificatore).digest('base64url');
  const stato = crypto.randomBytes(18).toString('base64url');
  let chiudi;
  const esito = new Promise((ok, no) => {
    const errore = (codice) => Object.assign(new Error(codice), { codice });
    const srv = http.createServer((req, res) => {
      const u = new URL(req.url, 'http://127.0.0.1');
      if (u.pathname !== '/' || u.searchParams.get('stato') !== stato) { res.writeHead(404).end(); return; }
      const codice = u.searchParams.get('codice');
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', connection: 'close' });
      res.end(codice ? pagina(L('Fatto', 'Done', 'Hecho'), L('Torna in SocialBot Studio: puoi chiudere questa pagina.', 'Go back to SocialBot Studio: you can close this page.', 'Vuelve a SocialBot Studio: puedes cerrar esta página.'))
        : pagina(L('Va bene', 'All right', 'De acuerdo'), L('Non ho collegato niente.', 'Nothing was linked.', 'No he vinculado nada.')));
      chiudi();
      if (!codice) return no(errore('no'));
      manda(sito + '/api/app/scambia', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ codice, verificatore }) })
        .then(async (r) => { const d = await r.json().catch(() => ({})); if (r.ok && d.gettone) ok(d); else no(errore(d.codice || 'codice')); }, () => no(errore('rete')));
    });
    const scade = setTimeout(() => { chiudi(); no(errore('tempo')); }, attesaMs);
    chiudi = () => { clearTimeout(scade); srv.close(); };
    srv.on('error', () => { chiudi(); no(errore('porta')); });
    srv.listen(0, '127.0.0.1', () => apri(`${sito}/app/collega?${new URLSearchParams({ sfida, stato, porta: srv.address().port, nome, sistema })}`));
  });
  return { esito, annulla: () => chiudi() };
}
