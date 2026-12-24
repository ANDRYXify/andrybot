// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import { conPersona, croma, daLavorare, rgb, toccaColore } from './studio-filtri.js';

const LATO_MAX = 1920, LATO = 256;
const VERTICE = `#version 300 es
uniform float u_su; out vec2 v; void main() { vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); v = vec2(p.x + 1., 1. - p.y * u_su) * .5; gl_Position = vec4(p, 0., 1.); }`;
const PUNTO = `#version 300 es
precision highp float; precision highp sampler3D;
uniform sampler2D u_img, u_masc; uniform sampler3D u_lut;
uniform vec2 u_px; uniform int u_sfondo; uniform bool u_colora; uniform vec4 u_chiave; uniform float u_riflesso, u_lut_si, u_bordo, u_nebbia;
uniform float u_luce, u_contrasto, u_colori, u_caldo, u_tinta, u_nitido, u_sfoca;
in vec2 v; out vec4 o;
const vec3 Y = vec3(.299, .587, .114);
vec2 croma(vec3 c) { return vec2(dot(c, vec3(-.168736, -.331264, .5)), dot(c, vec3(.5, -.418688, -.081312))); }
vec3 daCroma(float y, vec2 k) { return vec3(y + 1.402 * k.y, y - .344136 * k.x - .714136 * k.y, y + 1.772 * k.x); }
vec3 nebbia(float lod) {
  vec3 s = textureLod(u_img, v, lod).rgb; float raggio = exp2(lod) * 1.5;
  for (int i = 0; i < 14; i++) { float a = float(i) * 2.39996, r = sqrt((float(i) + .5) / 14.) * raggio; s += textureLod(u_img, v + vec2(cos(a), sin(a)) * r * u_px, lod).rgb; }
  return s / 15.;
}
float persona(vec3 c) {
  float s = 0., t = 0.; vec2 q = 1. / vec2(textureSize(u_masc, 0));
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 p = v + vec2(x, y) * q * .75; vec3 d = textureLod(u_img, p, 1.).rgb - c; float w = exp(-dot(d, d) * 22.) + .02;
    s += texture(u_masc, p).r * w; t += w;
  }
  float m = mix(.02, .30, u_bordo); return smoothstep(.5 - m, .5 + m, s / t);
}
void main() {
  vec3 c = texture(u_img, v).rgb, vero = c; float a = 1.;
  if (u_sfoca > 0.) c = nebbia(u_sfoca * 5.5);
  if (u_nitido > 0.) { vec3 g = (texture(u_img, v + vec2(u_px.x, 0.)).rgb + texture(u_img, v - vec2(u_px.x, 0.)).rgb + texture(u_img, v + vec2(0., u_px.y)).rgb + texture(u_img, v - vec2(0., u_px.y)).rgb) * .25; c = clamp(c + (vero - g) * u_nitido * 2.2, 0., 1.); }
  if (u_sfondo == 1) {
    vec2 k = croma(vero) * 2.;
    for (int i = 0; i < 4; i++) k += croma(texture(u_img, v + vec2(i < 2 ? -1. : 1., (i & 1) == 0 ? -1. : 1.) * u_px).rgb);
    a = smoothstep(u_chiave.z, u_chiave.z + u_chiave.w, distance(k / 6., u_chiave.xy));
    vec2 q = croma(c), verso = normalize(u_chiave.xy + 1e-5); c = clamp(daCroma(dot(c, Y), q - verso * max(dot(q, verso), 0.) * u_riflesso), 0., 1.);
  } else if (u_sfondo > 1) {
    float m = persona(vero);
    if (u_sfondo == 2) a = m; else c = mix(nebbia(u_nebbia), c, m);
  }
  if (u_colora) {
    c = u_luce < 0. ? pow(c, vec3(1. - u_luce * 1.5)) : 1. - pow(1. - c, vec3(1. + u_luce * 1.5));
    c = (c - .5) * (1. + u_contrasto) + .5;
    c *= vec3(1. + .18 * u_caldo + .05 * u_tinta, 1. + .02 * u_caldo - .14 * u_tinta, 1. - .22 * u_caldo + .05 * u_tinta);
    c = clamp(mix(vec3(dot(c, Y)), c, 1. + u_colori), 0., 1.);
  }
  if (u_lut_si > 0.) { float n = float(textureSize(u_lut, 0).x); c = mix(c, texture(u_lut, c * ((n - 1.) / n) + .5 / n).rgb, u_lut_si); }
  o = vec4(c * a, a);
}`;

export function creaLuce({ persona = null, lut = () => null, tela = null } = {}) {
  let gl = null, dove = {}, img = null, masc = null, piccola = null, scatti = 0, guasto = '', perso = false;
  const fatti = new Map(), cubi = new Map(), coppie = new Map();

  function monta() {
    if (gl || guasto || perso) return !!gl;
    try {
      tela ||= new OffscreenCanvas(16, 16);
      gl = tela.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
      if (!gl) throw new Error('webgl2');
      tela.addEventListener('webglcontextlost', (ev) => { ev.preventDefault(); perso = true; gl = null; svuota(); });
      tela.addEventListener('webglcontextrestored', () => { perso = false; });
      const pezzo = (tipo, testo) => { const s = gl.createShader(tipo); gl.shaderSource(s, testo); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
      const p = gl.createProgram(); gl.attachShader(p, pezzo(gl.VERTEX_SHADER, VERTICE)); gl.attachShader(p, pezzo(gl.FRAGMENT_SHADER, PUNTO)); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      gl.useProgram(p); gl.bindVertexArray(gl.createVertexArray());
      dove = new Proxy({}, { get: (t, k) => (k in t ? t[k] : (t[k] = gl.getUniformLocation(p, 'u_' + k))) });
      gl.uniform1i(dove.img, 0); gl.uniform1i(dove.masc, 1); gl.uniform1i(dove.lut, 2);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.uniform1f(dove.su, 1);
      img = trama(0, gl.LINEAR); masc = trama(1, gl.LINEAR);
      cubo({ n: 2, dati: new Uint8Array(24) });
    } catch (e) { guasto = String(e?.message || e).slice(0, 200); gl = null; }
    return !!gl;
  }
  function trama(i, min) {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
    return t;
  }
  function carica(t, el, sfuma) {
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, el);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, sfuma ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (sfuma) gl.generateMipmap(gl.TEXTURE_2D);
  }
  function conti({ sfondo = 0, colora = 0, lutSi = 0, colore = null } = {}) {
    gl.uniform1i(dove.sfondo, sfondo); gl.uniform1i(dove.colora, colora); gl.uniform1f(dove.lut_si, lutSi);
    for (const k of ['luce', 'contrasto', 'colori', 'caldo', 'tinta', 'nitido', 'sfoca']) gl.uniform1f(dove[k], colore?.[k] || 0);
  }

  function coppia(id, el, momento) {
    let c = coppie.get(id);
    if (c?.el !== el) { butta(c); coppie.set(id, c = { el, n: 0, spedita: 0, pronta: null, attesa: null, sagoma: null }); }
    c.uso = momento;
    const m = persona?.maschera(id);
    if (!m) c.sagoma = null;
    else if (m.n === c.spedita && m.n !== c.n) { [c.pronta, c.attesa] = [c.attesa, c.pronta]; c.n = m.n; c.sagoma = m; }
    const tempo = el.currentTime ?? 0, ferma = c.sagoma && c.tempo === tempo;
    if (!ferma && persona?.vuole(id)) {
      try { c.attesa ||= trama(0, gl.LINEAR); carica(c.attesa, el, true); c.tempo = tempo; rimpicciolisci(id, c.spedita = ++scatti); } catch (e) { persona.lascia(); throw e; }
    }
    return c.sagoma ? c : null;
  }
  function rimpicciolisci(id, n) {
    if (!piccola) {
      piccola = { tela: gl.createFramebuffer(), carta: gl.createRenderbuffer(), dati: gl.createBuffer() };
      gl.bindRenderbuffer(gl.RENDERBUFFER, piccola.carta); gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, LATO, LATO);
      gl.bindFramebuffer(gl.FRAMEBUFFER, piccola.tela); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, piccola.carta);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, piccola.tela); gl.viewport(0, 0, LATO, LATO);
    conti(); gl.uniform1f(dove.su, -1); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.uniform1f(dove.su, 1);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, piccola.dati); gl.bufferData(gl.PIXEL_PACK_BUFFER, LATO * LATO * 4, gl.STREAM_READ); gl.readPixels(0, 0, LATO, LATO, gl.RGBA, gl.UNSIGNED_BYTE, 0);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const g = gl, da = piccola.dati, segnale = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();
    const guarda = () => {
      if (gl !== g) return;
      if (g.clientWaitSync(segnale, 0, 0) === g.TIMEOUT_EXPIRED) return void setTimeout(guarda, 2);
      const dati = new Uint8Array(LATO * LATO * 4);
      g.deleteSync(segnale); g.bindBuffer(g.PIXEL_PACK_BUFFER, da); g.getBufferSubData(g.PIXEL_PACK_BUFFER, 0, dati); g.bindBuffer(g.PIXEL_PACK_BUFFER, null);
      persona.manda(id, n, dati);
    };
    setTimeout(guarda, 2);
  }
  function butta(c) { if (gl && c) for (const t of [c.pronta, c.attesa]) if (t) gl.deleteTexture(t); }

  function cubo(c) {
    gl.activeTexture(gl.TEXTURE2);
    let t = cubi.get(c);
    if (!t) {
      cubi.set(c, t = gl.createTexture()); gl.bindTexture(gl.TEXTURE_3D, t);
      for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, k, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGB8, c.n, c.n, c.n, 0, gl.RGB, gl.UNSIGNED_BYTE, c.dati);
    }
    gl.bindTexture(gl.TEXTURE_3D, t);
  }
  function svuota() { for (const f of fatti.values()) f.img.close(); fatti.clear(); cubi.clear(); coppie.clear(); piccola = null; }

  function quadro(id, el, vw, vh, fx, momento = 0) {
    if (!daLavorare(fx) || !vw || !vh || !monta()) return null;
    const l = lut(fx), chi = conPersona(fx);
    let c = null; try { if (chi && !(c = coppia(id.split('|')[0], el, momento))) return null; } catch (e) { return null; }
    const segno = JSON.stringify([fx.sfondo, fx.chiave, fx.persona, fx.colore, fx.lut]) + '|' + (c ? c.n : el.currentTime ?? '') + '|' + (l ? 1 : 0), prima = fatti.get(id);
    if (prima?.segno === segno && prima.el === el) { prima.uso = momento; return prima; }
    const k = Math.min(1, LATO_MAX / Math.max(vw, vh)), w = Math.max(2, Math.round(vw * k)), h = Math.max(2, Math.round(vh * k));
    if (tela.width < w) tela.width = w;
    if (tela.height < h) tela.height = h;
    try {
      if (c) {
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, c.pronta);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, masc); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, c.sagoma.w, c.sagoma.h, 0, gl.RED, gl.UNSIGNED_BYTE, c.sagoma.dati);
      } else carica(img, el, fx.colore.sfoca > 0);
      if (l) cubo(l);
    } catch (e) { return null; }
    const t = croma(rgb(fx.chiave.colore));
    gl.uniform2f(dove.px, 1 / vw, 1 / vh);
    conti({ sfondo: { no: 0, chiave: 1, via: 2, sfocato: 3 }[fx.sfondo], colora: toccaColore(fx) ? 1 : 0, lutSi: l ? fx.lut.forza : 0, colore: fx.colore });
    gl.uniform4f(dove.chiave, t[0], t[1], fx.chiave.simile * .5, Math.max(.004, fx.chiave.morbido * .35)); gl.uniform1f(dove.riflesso, fx.chiave.riflesso);
    gl.uniform1f(dove.bordo, fx.persona.bordo); gl.uniform1f(dove.nebbia, 1.5 + fx.persona.forza * 5 + Math.log2(Math.max(vw, vh) / 1280));
    gl.viewport(0, tela.height - h, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
    prima?.img.close();
    const fatto = { img: tela.transferToImageBitmap(), k: w / vw, ky: h / vh, segno, el, uso: momento };
    fatti.set(id, fatto);
    return fatto;
  }
  return {
    quadro, svuota,
    pota(da) {
      for (const [id, f] of fatti) if (f.uso < da) { f.img.close(); fatti.delete(id); }
      for (const [id, c] of coppie) if (c.uso < da) { butta(c); coppie.delete(id); }
    },
    stato: () => ({ guasto, perso, fonti: fatti.size }),
  };
}
