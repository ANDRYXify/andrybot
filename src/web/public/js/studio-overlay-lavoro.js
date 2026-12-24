// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
const VERTICI = 'attribute vec2 p; varying vec2 t; void main() { t = p; gl_Position = vec4(p.x * 2. - 1., 1. - p.y * 2., 0., 1.); }';
const COLORI = 'precision mediump float; varying vec2 t; uniform sampler2D s; void main() { gl_FragColor = texture2D(s, t).bgra; }';
export const RIACCENDI = 5;

export function creaTelaPunti(W, H, persa) {
  const tela = new OffscreenCanvas(W, H);
  const gl = tela.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
  if (!gl || gl.isContextLost()) return null;
  const pezzo = (tipo, testo) => { const s = gl.createShader(tipo); gl.shaderSource(s, testo); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, pezzo(gl.VERTEX_SHADER, VERTICI)); gl.attachShader(prog, pezzo(gl.FRAGMENT_SHADER, COLORI));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  tela.addEventListener('webglcontextlost', persa, { once: true });
  return {
    quadro({ x, y, w, h, punti }) {
      gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, w, h, gl.RGBA, gl.UNSIGNED_BYTE, punti);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return tela.transferToImageBitmap();
    },
    chiudi() { tela.removeEventListener('webglcontextlost', persa); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}

export function creaLavoro(allaPagina, crea = creaTelaPunti) {
  const tele = new Map();
  let porta = null;
  const allApp = (che, k, altro) => porta?.postMessage({ che, k, ...altro });

  function chiudi(k) {
    const t = tele.get(k);
    if (!t) return;
    tele.delete(k);
    clearTimeout(t.riprova);
    t.punti?.chiudi();
  }
  const accendi = (k, t) => { t.punti = crea(t.W, t.H, () => persa(k, t)); return !!t.punti; };
  const smetti = (k, perche) => { chiudi(k); allApp('chiudi', k); allaPagina({ k, guasto: perche, basta: true }); };
  function persa(k, t) {
    if (tele.get(k) !== t) return;
    t.punti = null; t.giri = 0;
    allaPagina({ k, guasto: 'scheda' });
    riaccendi(k, t);
  }
  function riaccendi(k, t) {
    if (t.giri++ >= RIACCENDI) return smetti(k, 'scheda');
    t.riprova = setTimeout(() => { if (accendi(k, t)) allApp('tutto', k); else riaccendi(k, t); }, 1000 * t.giri);
  }
  function daApp(x) {
    const t = tele.get(x.k);
    if (!t) return;
    if (x.guasto) { if (x.guasto === 'rifiutato') smetti(x.k, x.guasto); else allaPagina({ k: x.k, guasto: x.guasto }); return; }
    if (x.W !== t.W || x.H !== t.H) return smetti(x.k, 'misura');
    if (!t.punti) return;
    const quadro = t.punti.quadro(x);
    allaPagina({ k: x.k, quadro }, [quadro]);
  }
  return function daPagina({ che, k, porta: nuova, ...altro }) {
    if (che === 'porta') { porta = nuova; porta.onmessage = ({ data }) => daApp(data); return; }
    if (che === 'apri') {
      chiudi(k);
      const t = { W: altro.W, H: altro.H, punti: null, giri: 0, riprova: 0 };
      tele.set(k, t);
      if (!accendi(k, t)) return smetti(k, 'scheda');
    } else if (!tele.has(k)) return;
    if (che === 'chiudi') chiudi(k);
    allApp(che, k, altro);
  };
}

if (typeof WorkerGlobalScope !== 'undefined') {
  const daPagina = creaLavoro((x, trasferiti) => self.postMessage(x, trasferiti || []));
  self.onmessage = ({ data }) => daPagina(data);
}
