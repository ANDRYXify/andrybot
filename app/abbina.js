// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// L'ABBINAMENTO (docs/DIRETTA.md, «L'app per il computer»): si apre il browser
// vero, per gli accessi che vivono li' (Twitch, Kick), e il codice torna su una porta di
// questo computer. Il segreto che lo rende buono resta qui (PKCE, RFC 7636).
import http from 'node:http';
import crypto from 'node:crypto';

export const ATTESA_MS = 10 * 60_000;
const pagina = (titolo, testo) => `<!doctype html><meta charset="utf-8"><title>SocialBot Studio</title><meta name="viewport" content="width=device-width"><style>body{font:18px/1.5 system-ui;margin:0;min-height:100vh;display:grid;place-content:center;text-align:center;background:#fdfbf6;color:#241a2e;padding:1rem}@media(prefers-color-scheme:dark){body{background:#1a1220;color:#f4ecf1}}</style><h1>${titolo}</h1><p>${testo}</p>`;

const errore = (codice) => Object.assign(new Error(codice), { codice });
export function coppia() {
  const verificatore = crypto.randomBytes(32).toString('base64url');
  return { verificatore, sfida: crypto.createHash('sha256').update(verificatore).digest('base64url') };
}
async function posta(manda, url, corpo) {
  let r;
  try { r = await manda(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) }); } catch { throw errore('rete'); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw errore(d.codice || (r.status === 401 ? 'sessione' : 'codice'));
  return d;
}

// Chi e' appena entrato nella finestra dell'app: il si' l'ha gia' detto entrando
// qui, quindi il gettone si chiede con quella sessione e il browser non serve.
export async function abbinaQui({ sito, nome, sistema, conSessione, manda }) {
  const { verificatore, sfida } = coppia();
  const { codice } = await posta(conSessione, sito + '/api/app/autorizza', { sfida, nome, sistema });
  return posta(manda, sito + '/api/app/scambia', { codice, verificatore });
}

export function abbina({ sito, nome, sistema, con = '', apri, manda = fetch, L, attesaMs = ATTESA_MS }) {
  const { verificatore, sfida } = coppia();
  const stato = crypto.randomBytes(18).toString('base64url');
  let chiudi;
  const esito = new Promise((ok, no) => {
    const srv = http.createServer((req, res) => {
      const u = new URL(req.url, 'http://127.0.0.1');
      if (u.pathname !== '/' || u.searchParams.get('stato') !== stato) { res.writeHead(404).end(); return; }
      const codice = u.searchParams.get('codice');
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', connection: 'close' });
      res.end(codice ? pagina(L('Fatto', 'Done', 'Hecho'), L('Torna in SocialBot Studio: puoi chiudere questa pagina.', 'Go back to SocialBot Studio: you can close this page.', 'Vuelve a SocialBot Studio: puedes cerrar esta página.'))
        : pagina(L('Va bene', 'All right', 'De acuerdo'), L('Non ho collegato niente.', 'Nothing was linked.', 'No he vinculado nada.')));
      chiudi();
      if (!codice) return no(errore('no'));
      posta(manda, sito + '/api/app/scambia', { codice, verificatore }).then(ok, no);
    });
    const scade = setTimeout(() => { chiudi(); no(errore('tempo')); }, attesaMs);
    chiudi = () => { clearTimeout(scade); srv.close(); };
    srv.on('error', () => { chiudi(); no(errore('porta')); });
    srv.listen(0, '127.0.0.1', () => apri(`${sito}/app/collega?${new URLSearchParams({ sfida, stato, porta: srv.address().port, nome, sistema, ...(con ? { con } : {}) })}`));
  });
  return { esito, annulla: () => chiudi() };
}
