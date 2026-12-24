// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
const LATO = 256;
let tf = null, rete = null;
const prima = new Map();

const uscitaDi = (dati) => tf.tidy(() => rete.execute(tf.expandDims(tf.div(tf.cast(tf.browser.fromPixels({ data: dati, width: LATO, height: LATO }), 'float32'), 255), 0)));
async function monta() {
  importScripts('/vendor/human.js');
  const h = new (self.Human?.default || Human.Human || Human)({ backend: 'webgl', debug: false, modelBasePath: '/vendor/human-models/' });
  tf = h.tf;
  tf.env().set('WEBGL_DELETE_TEXTURE_THRESHOLD', 0);
  if (!await tf.setBackend('webgl')) throw new Error('webgl');
  await tf.ready();
  rete = await tf.loadGraphModel('/vendor/human-models/selfie.json');
  const via = uscitaDi(new Uint8Array(LATO * LATO * 4)); await via.data(); via.dispose();
}
monta().then(() => postMessage({ pronta: true }), (e) => postMessage({ guasto: String(e?.message || e).slice(0, 200) }));

self.onmessage = async ({ data: { id, n, dati } }) => {
  const da = performance.now();
  try {
    const uscita = uscitaDi(dati), v = await uscita.data(); uscita.dispose();
    const vecchia = prima.get(id), ora = new Float32Array(v.length), sagoma = new Uint8Array(v.length);
    for (let i = 0; i < v.length; i++) { const d = vecchia ? Math.abs(v[i] - vecchia[i]) : 1, a = Math.min(1, .35 + d * 2.2); ora[i] = vecchia ? vecchia[i] + (v[i] - vecchia[i]) * a : v[i]; sagoma[i] = Math.round(Math.min(1, Math.max(0, ora[i])) * 255); }
    prima.delete(id); prima.set(id, ora); if (prima.size > 4) prima.delete(prima.keys().next().value);
    postMessage({ id, n, dati: sagoma, w: LATO, h: LATO, ms: performance.now() - da }, [sagoma.buffer]);
  } catch (e) { postMessage({ id, guasto: String(e?.message || e).slice(0, 200) }); }
};
