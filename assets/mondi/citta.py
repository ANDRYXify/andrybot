# © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
# Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comune import *
s = vuoto(); R = random.Random(11)
camera((0, -60, 9), (0, 640, 74), 34)
# --- cielo: crepuscolo e giorno velato
wt = s.world.node_tree; wt.nodes.clear(); N = lambda t, **v: nodo(wt, t, **v); L = wt.links.new
geo = N('ShaderNodeTexCoord'); sep = N('ShaderNodeSeparateXYZ'); L(geo.outputs['Generated'], sep.inputs[0])
def scala(punti):
    r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[0].color = punti[0][0], (punti[0][1],) * 3 + (1,); e[1].position, e[1].color = punti[-1][0], (punti[-1][1],) * 3 + (1,)
    for p, v in punti[1:-1]: x = e.new(p); x.color = (v, v, v, 1)
    L(sep.outputs[2], r.inputs[0]); return r
nube = N('ShaderNodeTexNoise'); mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.3, 1.3, 7); L(geo.outputs['Generated'], mp.inputs[0]); L(mp.outputs[0], nube.inputs['Vector']); nube.inputs['Scale'].default_value = 2.2; nube.inputs['Detail'].default_value = 7; nube.inputs['Roughness'].default_value = .55
nm = N('ShaderNodeMapRange'); nm.inputs[1].default_value, nm.inputs[2].default_value, nm.inputs[3].default_value, nm.inputs[4].default_value = .42, .72, 1, .62; L(nube.outputs[0], nm.inputs[0])
som = N('ShaderNodeAddShader'); usc = N('ShaderNodeOutputWorld'); L(som.outputs[0], usc.inputs[0])
for i, (st, f, punti) in enumerate([('amb', 1, [(0, .62), (.05, .46), (.16, .2), (.4, .075), (1, .03)]), ('giorno', 1, [(0, 1.0), (.08, .94), (.3, .72), (1, .5)])]):
    b = N('ShaderNodeBackground'); m = N('ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); m.inputs['Factor'].default_value = 1; L(scala(punti).outputs[0], m.inputs[6]); L(nm.outputs[0], m.inputs[7]); L(m.outputs[2], b.inputs[0]); L(b.outputs[0], som.inputs[i]); emette(b.inputs[1], f, st)
sole = luce('SUN', (0, 0, 100), 1, None, angle=.03); sole.rotation_euler = (math.radians(58), 0, math.radians(-62)); emette(Forza(sole), 2.6, 'giorno')
# --- facciate: griglia vera in metri (UV = metri), finestre accese una per una
def facciata(nome, piano, campata, vm, hm, muro, ruvido, vetro_r, pk, pa, striscia, forza):
    m, t, b = materia(nome); n = lambda k, **v: nodo(t, k, **v); l = t.links.new
    uv = n('ShaderNodeUVMap'); se = n('ShaderNodeSeparateXYZ'); l(uv.outputs[0], se.inputs[0])
    def mat(op, a, c=None):
        x = n('ShaderNodeMath', operation=op)
        for i, q in enumerate((a, c)):
            if q is None: continue
            if isinstance(q, (int, float)): x.inputs[i].default_value = q
            else: l(q, x.inputs[i])
        return x.outputs[0]
    u, v = mat('DIVIDE', se.outputs[0], campata), mat('DIVIDE', se.outputs[1], piano); fu, fv, iu, iv = mat('FRACT', u), mat('FRACT', v), mat('FLOOR', u), mat('FLOOR', v)
    dentro = mat('MULTIPLY', mat('MULTIPLY', mat('GREATER_THAN', fu, hm), mat('LESS_THAN', fu, 1 - hm)), mat('MULTIPLY', mat('GREATER_THAN', fv, vm), mat('LESS_THAN', fv, .93)))
    oi = n('ShaderNodeObjectInfo')
    def caso(a, c, seme):
        k = n('ShaderNodeCombineXYZ'); 
        for i, q in enumerate((a, c)):
            if isinstance(q, (int, float)): k.inputs[i].default_value = q
            else: l(q, k.inputs[i])
        l(mat('ADD', mat('MULTIPLY', oi.outputs['Random'], 917.0), seme), k.inputs[2]); w = n('ShaderNodeTexWhiteNoise', noise_dimensions='3D'); l(k.outputs[0], w.inputs[0]); return w.outputs[0]
    # stanze: due o tre finestre accanto si accendono insieme, negli uffici interi pezzi di piano
    stanza = caso(mat('FLOOR', mat('DIVIDE', iu, striscia)), iv, 3.); sola = caso(iu, iv, 7.); lum = caso(iu, iv, 13.); piani = caso(0, iv, 23.)
    r = mat('ADD', mat('MULTIPLY', stanza, .7), mat('MULTIPLY', sola, .3)); r = mat('ADD', r, mat('MULTIPLY', mat('SUBTRACT', piani, .5), .25))
    tenda = mat('GREATER_THAN', fv, mat('ADD', vm, mat('MULTIPLY', caso(iu, iv, 31.), .35)))
    dentro_l = mat('MULTIPLY', dentro, mat('ADD', .35, mat('MULTIPLY', tenda, .65)))
    vivo = mat('ADD', .25, mat('MULTIPLY', mat('POWER', lum, 3.), 2.2)); sfuma = mat('ADD', .55, mat('MULTIPLY', fv, .6)); base = mat('MULTIPLY', mat('MULTIPLY', dentro_l, vivo), sfuma)
    on1 = mat('LESS_THAN', r, pk); on2 = mat('MULTIPLY', mat('GREATER_THAN', r, pk), mat('LESS_THAN', r, pa))
    macchia = n('ShaderNodeTexNoise'); macchia.inputs['Scale'].default_value = .05; macchia.inputs['Detail'].default_value = 6; tc = n('ShaderNodeTexCoord'); l(tc.outputs['Object'], macchia.inputs['Vector'])
    tono = mat('MULTIPLY', mat('MULTIPLY', muro, mat('ADD', .55, mat('MULTIPLY', oi.outputs['Random'], .9))), mat('ADD', .7, mat('MULTIPLY', macchia.outputs[0], .6)))
    col = mat('ADD', mat('MULTIPLY', tono, mat('SUBTRACT', 1, dentro)), mat('MULTIPLY', dentro, .025)); cc = n('ShaderNodeCombineColor'); [l(col, cc.inputs[i]) for i in range(3)]; l(cc.outputs[0], b.inputs['Base Color'])
    l(mat('ADD', mat('MULTIPLY', mat('SUBTRACT', 1, dentro), ruvido), mat('MULTIPLY', dentro, vetro_r)), b.inputs['Roughness'])
    e1, e2 = mat('MULTIPLY', base, on1), mat('MULTIPLY', base, on2); v1, v2 = n('ShaderNodeValue'), n('ShaderNodeValue')
    l(mat('ADD', mat('MULTIPLY', e1, v1.outputs[0]), mat('MULTIPLY', e2, v2.outputs[0])), b.inputs['Emission Strength']); b.inputs['Emission Color'].default_value = (1, 1, 1, 1)
    emette(v1.outputs[0], forza, 'key'); emette(v2.outputs[0], forza, 'alt'); return m
F = [facciata('uffici', 3.9, 1.5, .28, .06, .10, .5, .08, .30, .62, 6, 2.2), facciata('vetro', 4.0, 1.6, .1, .03, .06, .35, .05, .24, .52, 9, 1.8), facciata('case', 3.0, 3.4, .32, .27, .30, .85, .12, .34, .60, 1, 3.4), facciata('mattoni', 3.3, 2.6, .30, .24, .16, .9, .12, .31, .58, 2, 3.0)]
tetto = materia('tetto', Base_Color=(.09, .09, .095), Roughness=.9)[0]; metallo = materia('metallo', Base_Color=(.25, .25, .26), Roughness=.5, Metallic=.6)[0]
def lampada(nome, forza, strato):
    m, t, b = materia(nome, Base_Color=(.02,) * 3); b.inputs['Emission Color'].default_value = (1,) * 4; emette(b.inputs['Emission Strength'], forza, strato); return m
rossa = lampada('rossa', 60, 'alt'); lamp = lampada('lamp', 150, 'key'); insegna = lampada('insegna', 5, 'alt')
class Pezzi:
    def __init__(s): s.v, s.f, s.uv, s.m = [], [], [], []
    def prisma(s, pianta, z0, z1, mat, cima):
        n = len(pianta); b = len(s.v); s.v += [(x, y, z0) for x, y in pianta] + [(x, y, z1) for x, y in pianta]; u = R.randrange(60)
        for i in range(n):
            j = (i + 1) % n; d = math.dist(pianta[i], pianta[j]); s.f.append((b + i, b + j, b + n + j, b + n + i)); s.uv += [(u, z0), (u + d, z0), (u + d, z1), (u, z1)]; u += d; s.m.append(mat)
        s.f.append(tuple(range(b + n, b + 2 * n))); s.uv += [(0, 0)] * n; s.m.append(cima)
    def fine(s, nome, mats):
        o = mesh(nome, s.v, s.f); [o.data.materials.append(m) for m in mats]; o.data.polygons.foreach_set('material_index', s.m); lay = o.data.uv_layers.new(); lay.data.foreach_set('uv', [c for p in s.uv for c in p]); return o
def pianta(x, y, w, d, a, tipo):
    if tipo == 'tondo': p = [(w / 2 * math.cos(i * math.tau / 28), d / 2 * math.sin(i * math.tau / 28)) for i in range(28)]
    elif tipo == 'smusso': k = min(w, d) * .18; p = [(-w/2+k, -d/2), (w/2-k, -d/2), (w/2, -d/2+k), (w/2, d/2-k), (w/2-k, d/2), (-w/2+k, d/2), (-w/2, d/2-k), (-w/2, -d/2+k)]
    else: p = [(-w/2, -d/2), (w/2, -d/2), (w/2, d/2), (-w/2, d/2)]
    c, q = math.cos(a), math.sin(a); return [(x + u * c - v * q, y + u * q + v * c) for u, v in p]
def palazzo(x, y, w, d, h):
    P = Pezzi(); a = R.choice([0, 0, 0, .12, -.18, .5]); f = 1 if h > 150 and R.random() < .6 else 0 if h > 90 else R.choice([2, 2, 3, 3, 0]); tipo = 'tondo' if h > 120 and R.random() < .12 else 'smusso' if h > 100 and R.random() < .3 else 'q'; z = 0; ww, dd = w, d
    gradoni = 1 if h < 60 else R.choice([1, 2, 3, 3]) if h < 160 else R.choice([1, 2, 3, 4])
    for g in range(gradoni):
        z1 = h if g == gradoni - 1 else z + (h - z) * R.uniform(.45, .7); P.prisma(pianta(x, y, ww, dd, a, tipo), z, z1, 0, 1); 
        P.prisma(pianta(x, y, ww + .5, dd + .5, a, tipo), z1, z1 + 1.1, 1, 1); z = z1 + 1.1; ww, dd = ww * R.uniform(.68, .86), dd * R.uniform(.68, .86)
    for _ in range(R.randint(2, 5)): q = R.uniform(3, 8); P.prisma(pianta(x + R.uniform(-.28, .28) * ww, y + R.uniform(-.28, .28) * dd, q, q * R.uniform(.6, 1.3), a, 'q'), z, z + R.uniform(2.5, 6), 1, 1)
    if h < 75 and R.random() < .35: P.prisma(pianta(x + ww * .2, y, 4.4, 4.4, 0, 'tondo'), z + 2.5, z + 7, 2, 1)
    if h > 130 and R.random() < .55:
        e = h * R.uniform(.12, .3)
        for k in range(3): P.prisma(pianta(x, y, 2.6 - k * .9, 2.6 - k * .9, .4, 'q'), z + e * k / 3, z + e * (k + 1) / 3, 2, 2)
        P.prisma(pianta(x, y, 1.5, 1.5, 0, 'q'), z + e, z + e + 1.5, 3, 3)
    if h > 110 and R.random() < .22: P.prisma(pianta(x, y, ww * 1.24, dd * 1.24, a, tipo), h - 7, h - 2.5, 4, 1)
    P.fine('p', [F[f], tetto, metallo, rossa, insegna])
# --- tre fasce di città: in riva bassa, il centro alto e affusolato, lo sfondo
def picco(x): return 60 + 175 * math.exp(-((x + 235) / 150) ** 2) + 215 * math.exp(-((x - 330) / 135) ** 2) + 45 * math.exp(-((x - 20) / 120) ** 2)
for y0, passo, fa, fb, larg in [(560, 34, .16, .42, 460), (625, 40, .25, .75, 520), (710, 46, .45, 1.12, 600), (830, 56, .5, 1.05, 720), (1000, 70, .4, .9, 900), (1300, 90, .4, .85, 1150)]:
    x = -larg
    while x < larg:
        w = passo * R.uniform(.55, 1.05); h = max(14, picco(x + w / 2) * R.uniform(fa, fb)); palazzo(x + w / 2, y0 + R.uniform(-14, 14), w, w * R.uniform(.7, 1.25), h); x += w + R.choice([2, 4, 5, 16])
# --- riva: muro, lampioni, alberi
pietra = materia('pietra', Base_Color=(.17, .165, .16), Roughness=.85)[0]
Q = Pezzi(); Q.prisma([(-1500, 520), (1500, 520), (1500, 1800), (-1500, 1800)], -3, 2.4, 0, 0); Q.fine('riva', [pietra])
P = Pezzi()
for i in range(-52, 53): x = i * 13 + R.uniform(-.6, .6); P.prisma(pianta(x, 523, .22, .22, 0, 'q'), 2.4, 7.6, 0, 0); P.prisma(pianta(x, 522.6, .8, .8, 0, 'tondo'), 7.4, 7.9, 1, 1)
P.fine('lampioni', [metallo, lamp])
foglia = materia('foglia', Base_Color=(.05, .07, .035), Roughness=.9)[0]
for i in range(150):
    x = R.uniform(-560, 560); r = R.uniform(2.6, 5); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=r, location=(x, 530 + R.uniform(0, 14), 2.4 + r * 1.35)); o = bpy.context.object; o.data.materials.append(foglia)
    for v in o.data.vertices: v.co *= 1 + .28 * math.sin(v.co.x * 2.3 + i) * math.cos(v.co.y * 2.9 - i) + R.uniform(-.09, .09)
# --- acqua: onde vere a due scale
m, t, b = materia('acqua', Base_Color=(.006, .01, .012), Roughness=.03, IOR=1.33); tc = nodo(t, 'ShaderNodeTexCoord'); ult = None
for sc, st, dd in [((.05, .16, 1), .5, 1.6), ((.35, .9, 1), .42, .35), ((1.6, 3.1, 1), .3, .07)]:
    mp = nodo(t, 'ShaderNodeMapping'); mp.inputs['Scale'].default_value = sc; no = nodo(t, 'ShaderNodeTexNoise'); no.inputs['Detail'].default_value = 4; no.inputs['Scale'].default_value = 1; bu = nodo(t, 'ShaderNodeBump'); bu.inputs['Strength'].default_value = st; bu.inputs['Distance'].default_value = dd
    t.links.new(tc.outputs['Object'], mp.inputs[0]); t.links.new(mp.outputs[0], no.inputs['Vector']); t.links.new(no.outputs[0], bu.inputs['Height'])
    if ult: t.links.new(ult.outputs[0], bu.inputs['Normal'])
    ult = bu
t.links.new(ult.outputs[0], b.inputs['Normal']); mesh('acqua', [(-4000, -300, 0), (4000, -300, 0), (4000, 520, 0), (-4000, 520, 0)], [(0, 1, 2, 3)], m)
tutti(2000)
