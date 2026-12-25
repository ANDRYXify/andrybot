# © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
# Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comune import *
from mathutils import noise as Z
# Acqua profonda: meduse di vetro vivo, illuminate da dietro. key: la grande; alt: le altre; amb: la luce che scende.
s = vuoto(); R = random.Random(17); camera((0, -7.2, 0), (0, 0, .12), 38, 7.0, 1.6); s.cycles.max_bounces = 10; s.cycles.transparent_max_bounces = 40; s.cycles.transmission_bounces = 10
wt = s.world.node_tree; wt.nodes.clear(); tc = nodo(wt, 'ShaderNodeTexCoord'); l = wt.links.new; us = nodo(wt, 'ShaderNodeOutputWorld'); ad = nodo(wt, 'ShaderNodeAddShader'); l(ad.outputs[0], us.inputs[0])
dt = nodo(wt, 'ShaderNodeVectorMath', operation='DOT_PRODUCT'); l(tc.outputs['Generated'], dt.inputs[0]); dt.inputs[1].default_value = tuple(Vector((.28, .62, .74)).normalized()); no = nodo(wt, 'ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 1.6; no.inputs['Detail'].default_value = 5; l(tc.outputs['Generated'], no.inputs['Vector'])
for i, (st, punti) in enumerate([('amb', [(.0, .006), (.55, .03), (.78, .11), (.93, .34), (1, .62)]), ('giorno', [(.0, .62), (.5, .8), (.8, 1.05), (1, 1.5)])]):
    r = nodo(wt, 'ShaderNodeValToRGB'); r.color_ramp.interpolation = 'B_SPLINE'; e = r.color_ramp.elements; e[0].position, e[0].color = 0, (punti[0][1],) * 3 + (1,); e[1].position, e[1].color = 1, (punti[-1][1],) * 3 + (1,)
    for p, v in punti[1:-1]: x = e.new(p); x.color = (v, v, v, 1)
    m = nodo(wt, 'ShaderNodeMath', operation='MULTIPLY_ADD'); mm = nodo(wt, 'ShaderNodeMath', operation='MULTIPLY_ADD'); mm.inputs[1].default_value, mm.inputs[2].default_value = .09, -.045; l(no.outputs[0], mm.inputs[0]); a = nodo(wt, 'ShaderNodeMath', operation='ADD'); l(dt.outputs['Value'], a.inputs[0]); l(mm.outputs[0], a.inputs[1]); l(a.outputs[0], r.inputs[0]); b = nodo(wt, 'ShaderNodeBackground'); l(r.outputs[0], b.inputs[0]); l(b.outputs[0], ad.inputs[i]); emette(b.inputs[1], 1, st)
def gel(nome, strato, denso, vena, forza):
    # pelle sottile: di fronte quasi niente, di taglio piena; dentro la luce passa e si sparge
    m, t, b = materia(nome); t.nodes.remove(b); l = t.links.new; lw = nodo(t, 'ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; tc = nodo(t, 'ShaderNodeTexCoord')
    def mat(op, a, c=0., d=None):
        x = nodo(t, 'ShaderNodeMath', operation=op)
        for i, q in enumerate((a, c, d)):
            if q is None: continue
            (setattr(x.inputs[i], 'default_value', q) if isinstance(q, (int, float)) else l(q, x.inputs[i]))
        return x.outputs[0]
    uv = nodo(t, 'ShaderNodeUVMap'); se = nodo(t, 'ShaderNodeSeparateXYZ'); l(uv.outputs[0], se.inputs[0]); n1 = nodo(t, 'ShaderNodeTexNoise'); mp = nodo(t, 'ShaderNodeMapping'); mp.inputs['Scale'].default_value = (vena, 2.2, 1); l(uv.outputs[0], mp.inputs[0]); l(mp.outputs[0], n1.inputs['Vector']); n1.inputs['Scale'].default_value = 1; n1.inputs['Detail'].default_value = 6
    canali = mat('POWER', mat('ABSOLUTE', mat('SINE', mat('MULTIPLY', se.outputs[0], math.pi * 16))), 26.); ve = mat('MULTIPLY', mat('POWER', n1.outputs[0], 3.), 2.4); taglio = mat('POWER', lw.outputs['Facing'], 2.6); op = mat('MINIMUM', mat('ADD', mat('MULTIPLY', taglio, .85), mat('MULTIPLY', mat('ADD', ve, mat('MULTIPLY', canali, mat('MULTIPLY', se.outputs[1], .6))), denso)), .97)
    tr = nodo(t, 'ShaderNodeBsdfTransparent'); tl = nodo(t, 'ShaderNodeBsdfTranslucent'); df = nodo(t, 'ShaderNodeBsdfDiffuse'); gl = nodo(t, 'ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = .38; tl.inputs[0].default_value = df.inputs[0].default_value = (.82,) * 3 + (1,); a = nodo(t, 'ShaderNodeMixShader'); a.inputs[0].default_value = .35; l(tl.outputs[0], a.inputs[1]); l(df.outputs[0], a.inputs[2]); em = nodo(t, 'ShaderNodeEmission'); v = nodo(t, 'ShaderNodeValue'); emette(v.outputs[0], forza, strato); l(mat('MULTIPLY', v.outputs[0], mat('ADD', mat('MULTIPLY', taglio, .5), mat('ADD', mat('MULTIPLY', ve, .5), mat('MULTIPLY', canali, .25)))), em.inputs[1]); c = nodo(t, 'ShaderNodeAddShader'); l(a.outputs[0], c.inputs[0]); l(em.outputs[0], c.inputs[1]); fr = nodo(t, 'ShaderNodeFresnel'); fr.inputs[0].default_value = 1.2; g2 = nodo(t, 'ShaderNodeMixShader'); l(fr.outputs[0], g2.inputs[0]); l(c.outputs[0], g2.inputs[1]); l(gl.outputs[0], g2.inputs[2]); mx = nodo(t, 'ShaderNodeMixShader'); l(op, mx.inputs[0]); l(tr.outputs[0], mx.inputs[1]); l(g2.outputs[0], mx.inputs[2]); l(mx.outputs[0], t.nodes['Material Output'].inputs[0]); return m
def griglia(nome, f, nu, nv, m, chiusa=True):
    vv = [f(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + (0 if chiusa else 1))]; w = nu if chiusa else nu + 1; ff = [(j * w + i, j * w + (i + 1) % w, (j + 1) * w + (i + 1) % w, (j + 1) * w + i) for j in range(nv) for i in range(nu)]; o = mesh(nome, vv, ff, m, True)
    lay = o.data.uv_layers.new(); lay.data.foreach_set('uv', [c for j in range(nv) for i in range(nu) for c in (i / nu, j / nv, (i + 1) / nu, j / nv, (i + 1) / nu, (j + 1) / nv, i / nu, (j + 1) / nv)]); return o
def medusa(pos, k, st, seme, strizza, gira):
    r = random.Random(seme); pelle, dentro, bracc, filo = gel('p%d' % seme, st, .16, 40, .55), gel('d%d' % seme, st, .55, 22, 1.5), gel('b%d' % seme, st, .34, 26, 1.0), gel('f%d' % seme, st, .9, 3, 1.5); g = bpy.data.objects.new('g', None); bpy.context.collection.objects.link(g); g.location = pos; g.scale = (k,) * 3; g.rotation_euler = gira
    def ombrello(sc, alza, orlo):
        def f(u, v):
            a = u * math.tau; q = v * math.pi * .56; rr = math.sin(q) * (1 - strizza * v ** 3); z = math.cos(q) * .80; lob = 1 + orlo * v ** 7 * (math.cos(a * 32) * .035 + .05 * math.sin(a * 5 + seme)); n = Z.noise(Vector((math.cos(a) * 1.4, math.sin(a) * 1.4, v * 2 + seme))) * .045 * v; return (math.cos(a) * rr * sc * (lob + n), math.sin(a) * rr * sc * (lob + n), z * sc + alza - orlo * .035 * v ** 7 * (1 - math.cos(a * 32)))
        return f
    pezzi = [griglia('omb', ombrello(1, 0, 1), 384, 90, pelle), griglia('omb2', ombrello(.93, -.02, .4), 256, 60, pelle)]
    for i in range(4):   # le quattro mezzelune
        ac = i * math.pi / 2 + .5
        def f(u, v, ac=ac, i=i): t = (u - .5) * 4.4; ph = v * math.tau; rg = .085 + .02 * math.sin(u * 60 + i) * abs(math.sin(ph)); cx, cy = math.cos(ac) * .36, math.sin(ac) * .36; q = .20 + rg * math.cos(ph) * .8; return (cx + math.cos(t + ac) * q, cy + math.sin(t + ac) * q, .42 + rg * math.sin(ph) * .7 + .03 * math.cos(t))
        pezzi.append(griglia('mez', f, 120, 14, dentro, False))
    for i in range(4):   # braccia: nastri arricciati
        ac = i * math.pi / 2 + .2; lu = r.uniform(2.0, 2.9); fx, fy = r.uniform(0, 9), r.uniform(0, 9)
        def f(u, v, ac=ac, lu=lu, fx=fx, fy=fy): z = .30 - v * lu; la = (u - .5) * (.30 * (1 - v) ** .7 + .05) * min(1, v * 9 + .25); cr = abs(u - .5) * 2; on = .055 * cr ** 1.6 * math.sin(v * 95 + fx + u * 3) * (1 - v * .5); dx = math.sin(v * 3.6 + fx) * .20 * v + .05 * v; dy = math.cos(v * 3.1 + fy) * .18 * v; tw = ac + v * 3.2; return (math.cos(ac) * .10 + dx + math.cos(tw) * la - math.sin(tw) * on, math.sin(ac) * .10 + dy + math.sin(tw) * la + math.cos(tw) * on, z + .015 * math.sin(v * 60 + u * 9))
        pezzi.append(griglia('bra', f, 26, 420, bracc, False))
    for i in range(40):   # tentacoli fini, ognuno col suo passo
        a = (i + r.uniform(-.25, .25)) * math.tau / 40; q = math.pi * .56; rr = math.sin(q) * (1 - strizza); lu = r.uniform(1.6, 3.9); fa, fb, am = r.uniform(0, 6.3), r.uniform(0, 6.3), r.uniform(.06, .19); c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = .0085; c.bevel_resolution = 2; sp = c.splines.new('NURBS'); n = 46; sp.points.add(n - 1)
        for j in range(n): v = j / (n - 1); ap = 1 - .28 * v; sp.points[j].co = (math.cos(a) * rr * ap + am * math.sin(v * 7 + fa) * v + .16 * v * v * math.sin(seme), math.sin(a) * rr * ap + am * math.cos(v * 5.5 + fb) * v, math.cos(q) * .80 - v * lu, 1); sp.points[j].radius = 1.15 - .95 * v
        sp.use_endpoint_u = True; o = bpy.data.objects.new('t', c); bpy.context.collection.objects.link(o); c.materials.append(filo); pezzi.append(o)
    for o in pezzi: o.parent = g
    lu = luce('AREA', Vector(pos) + Vector((1.2, 3.0, 2.6)) * k, 1, pos, size=2.2 * k); lu.visible_glossy = False; emette(Forza(lu), 300 * k * k, st); lu2 = luce('POINT', Vector(pos) + Vector((0, 0, .15)) * k, 1, shadow_soft_size=.2 * k); emette(Forza(lu2), 9 * k * k, st)
medusa((-2.62, .4, .62), .92, 'key', 1, .10, (.22, .26, .3)); medusa((2.75, 1.5, -.12), .74, 'alt', 2, .32, (-.12, -.30, 1)); medusa((3.55, 5.5, 2.1), .62, 'alt', 3, .16, (.2, -.2, 2)); medusa((-4.9, 7.5, -1.6), .8, 'alt', 4, .28, (.1, .35, 0)); medusa((.6, 11, 1.5), .7, 'alt', 5, .12, (0, .2, 0))
so = luce('SUN', (0, 0, 9), 1, angle=.4); so.rotation_euler = (math.radians(-38), math.radians(18), 0); emette(Forza(so), .5, 'amb'); emette(Forza(so), 2.2, 'giorno')
tutti(20)
