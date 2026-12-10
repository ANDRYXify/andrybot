// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA COPIA FUORI DAL SERVER (docs/ALLARMI.md, «Il backup fuori»).
//
// Un backup che sta sullo stesso disco del database muore con lui. Qui ogni
// backup GIA' CIFRATO va anche in uno spazio esterno compatibile S3 (lo
// Object Storage di Hetzner, R2, B2, S3): una PUT firmata AWS Signature V4,
// senza librerie. Il file in chiaro non esce mai: chi chiama passa solo la
// busta. Senza le quattro variabili non succede niente, e lo stato lo dice.
//
//   BACKUP_FUORI_URL      https://<regione>.your-objectstorage.com/<bucket>
//   BACKUP_FUORI_CHIAVE   la chiave d'accesso
//   BACKUP_FUORI_SEGRETO  il suo segreto
//   BACKUP_FUORI_REGIONE  facoltativa (default us-east-1)
//
// Quante copie tenere lo decide lo spazio esterno (una regola di scadenza sul
// bucket): da qui si scrive soltanto, cosi' una chiave rubata al server non
// basta a cancellare le copie.
import crypto from 'node:crypto';

const sha256 = (d) => crypto.createHash('sha256').update(d).digest('hex');
const hmac = (k, d) => crypto.createHmac('sha256', k).update(d).digest();
const codifica = (s) => encodeURIComponent(s).replace(/[!'()*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase());

export function confDaAmbiente(env = process.env) {
  const url = String(env.BACKUP_FUORI_URL || '').trim().replace(/\/+$/, '');
  const chiave = String(env.BACKUP_FUORI_CHIAVE || '').trim();
  const segreto = String(env.BACKUP_FUORI_SEGRETO || '').trim();
  if (!url || !chiave || !segreto || !/^https:\/\//.test(url)) return null;
  return { url, chiave, segreto, regione: String(env.BACKUP_FUORI_REGIONE || 'us-east-1').trim() || 'us-east-1' };
}

export function chiaveDiFirma(segreto, giorno, regione, servizio) {
  return hmac(hmac(hmac(hmac('AWS4' + segreto, giorno), regione), servizio), 'aws4_request');
}

// La firma V4 di una richiesta. Pura (l'ora entra da fuori): ritorna gli
// header da aggiungere. `query` e' gia' nella forma canonica.
export function firma({ metodo, host, percorso, query = '', header = {}, corpoHash, chiave, segreto, regione, servizio = 's3', ora = new Date() }) {
  const amz = ora.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const giorno = amz.slice(0, 8);
  const tutti = { ...Object.fromEntries(Object.entries(header).map(([k, v]) => [k.toLowerCase(), String(v).trim()])), host, 'x-amz-date': amz };
  if (corpoHash) tutti['x-amz-content-sha256'] = corpoHash;
  const nomi = Object.keys(tutti).sort();
  const canonica = [metodo, percorso, query, nomi.map((n) => `${n}:${tutti[n]}`).join('\n') + '\n', nomi.join(';'), corpoHash || sha256('')].join('\n');
  const ambito = `${giorno}/${regione}/${servizio}/aws4_request`;
  const daFirmare = ['AWS4-HMAC-SHA256', amz, ambito, sha256(canonica)].join('\n');
  const sig = crypto.createHmac('sha256', chiaveDiFirma(segreto, giorno, regione, servizio)).update(daFirmare).digest('hex');
  return { ...tutti, authorization: `AWS4-HMAC-SHA256 Credential=${chiave}/${ambito}, SignedHeaders=${nomi.join(';')}, Signature=${sig}` };
}

// Manda una busta. Ritorna { ok, nome } | { ok:false, errore }.
export async function mandaFuori(conf, nome, busta, { ora = new Date(), fetchFn = fetch } = {}) {
  if (!conf) return { ok: false, errore: 'non configurata' };
  const u = new URL(conf.url + '/' + codifica(nome));
  const corpoHash = sha256(busta);
  const h = firma({ metodo: 'PUT', host: u.host, percorso: u.pathname.split('/').map((p) => codifica(decodeURIComponent(p))).join('/'), corpoHash,
    header: { 'content-type': 'application/octet-stream' }, chiave: conf.chiave, segreto: conf.segreto, regione: conf.regione, ora });
  delete h.host;
  try {
    const r = await fetchFn(u, { method: 'PUT', headers: h, body: busta, signal: AbortSignal.timeout(120_000) });
    if (!r.ok) return { ok: false, errore: `lo spazio esterno ha risposto ${r.status}` };
    return { ok: true, nome };
  } catch (e) {
    return { ok: false, errore: e?.message || 'irraggiungibile' };
  }
}
