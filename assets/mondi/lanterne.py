# © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
# Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comune import *
# Vicolo di festa: lanterne di carta su due file, banchi di legno, pietra bagnata.
s = vuoto(); R = random.Random(5); camera((.25, -3.2, 1.55), (-.1, 12, 2.95), 30, 4.6, 1.2)
wt = s.world.node_tree; wt.nodes.clear(); tc = nodo(wt, 'ShaderNodeTexCoord'); sp = nodo(wt, 'ShaderNodeSeparateXYZ'); wt.links.new(tc.outputs['Generated'], sp.inputs[0]); som = nodo(wt, 'ShaderNodeAddShader'); us = nodo(wt, 'ShaderNodeOutputWorld'); wt.links.new(som.outputs[0], us.inputs[0])
for i, (st, a, b_) in enumerate([('amb', .20, .035), ('giorno', 1.05, .8)]):
    r = nodo(wt, 'ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].color = (a,) * 3 + (1,); e[1].color = (b_,) * 3 + (1,); e[1].position = .5; wt.links.new(sp.outputs[2], r.inputs[0]); b = nodo(wt, 'ShaderNodeBackground'); wt.links.new(r.outputs[0], b.inputs[0]); wt.links.new(b.outputs[0], som.inputs[i]); emette(b.inputs[1], 1, st)
luna = luce('SUN', (0, 0, 9), 1, angle=.02); luna.rotation_euler = (math.radians(38), 0, math.radians(30)); emette(Forza(luna), .12, 'amb')
sole = luce('SUN', (0, 0, 9), 1, angle=.12); sole.rotation_euler = (math.radians(35), 0, math.radians(38)); emette(Forza(sole), 1.7, 'giorno')
def carta(nome, strato, tono, fascia):
    m, t, b = materia(nome, Roughness=.75); l = t.links.new; tc = nodo(t, 'ShaderNodeTexCoord'); se = nodo(t, 'ShaderNodeSeparateXYZ'); l(tc.outputs['Object'], se.inputs[0]); oi = nodo(t, 'ShaderNodeObjectInfo')
    fib = nodo(t, 'ShaderNodeTexNoise'); mp = nodo(t, 'ShaderNodeMapping'); mp.inputs['Scale'].default_value = (30, 30, 260); l(tc.outputs['Object'], mp.inputs[0]); l(mp.outputs[0], fib.inputs['Vector']); fib.inputs['Detail'].default_value = 5
    r = nodo(t, 'ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[0].color = 0, (.18,) * 3 + (1,); e[1].position, e[1].color = 1, (.22,) * 3 + (1,)
    for p, v in ((.2, .5), (.42, 1), (.62, .86), (.82, .42)): x = e.new(p); x.color = (v, v, v, 1)
    q = nodo(t, 'ShaderNodeMapRange'); q.inputs[1].default_value, q.inputs[2].default_value = -.24, .24; l(se.outputs[2], q.inputs[0]); l(q.outputs[0], r.inputs[0])
    fs = nodo(t, 'ShaderNodeValToRGB'); fs.color_ramp.interpolation = 'CONSTANT'; e = fs.color_ramp.elements; e[0].color = (1,) * 4; e[1].position = 1; e[1].color = (1,) * 4
    for p, v in fascia: x = e.new(p); x.color = (v, v, v, 1)
    l(q.outputs[0], fs.inputs[0])
    def per(a, c, k=1):
        x = nodo(t, 'ShaderNodeMath', operation='MULTIPLY'); l(a, x.inputs[0]); (l(c, x.inputs[1]) if not isinstance(c, float) else setattr(x.inputs[1], 'default_value', c)); return x.outputs[0]
    fm = nodo(t, 'ShaderNodeMapRange'); fm.inputs[3].default_value, fm.inputs[4].default_value = .72, 1.2; l(fib.outputs[0], fm.inputs[0]); om = nodo(t, 'ShaderNodeMapRange'); om.inputs[3].default_value, om.inputs[4].default_value = .6, 1.25; l(oi.outputs['Random'], om.inputs[0])
    v = nodo(t, 'ShaderNodeValue'); l(per(per(per(per(r.outputs[0], fm.outputs[0]), fs.outputs[0]), om.outputs[0]), v.outputs[0]), b.inputs['Emission Strength']); b.inputs['Emission Color'].default_value = (1,) * 4; emette(v.outputs[0], 1.9, strato)
    c = nodo(t, 'ShaderNodeCombineColor'); [l(per(fs.outputs[0], tono), c.inputs[i]) for i in range(3)]; l(c.outputs[0], b.inputs['Base Color']); return m
rosse = carta('rosse', 'key', .42, [(.0, 1), (.13, .12), (.17, 1), (.83, .12), (.87, 1)]); bianche = carta('bianche', 'alt', .8, [(.0, 1), (.44, .16), (.56, 1)])
nero = materia('lacca', Base_Color=(.012, .011, .012), Roughness=.25)[0]; corda = materia('corda', Base_Color=(.05, .04, .035), Roughness=.9)[0]; seta = materia('seta', Base_Color=(.35, .3, .3), Roughness=.6)[0]
def tornio(prof, n=40): 
    vv = [(r * math.cos(i * math.tau / n), r * math.sin(i * math.tau / n), z) for r, z in prof for i in range(n)]; k = len(prof); return vv, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(k - 1) for i in range(n)]
def modello(alto, largo):
    P = []; coste = 15
    for i in range(coste * 6 + 1): u = i / (coste * 6); z = (u - .5) * alto; r = largo / 2 * (max(0, 1 - abs(2 * u - 1) ** 2.7)) ** .5 * .62 + largo / 2 * .38; r += .010 * abs(math.sin(u * coste * math.pi)) ** .6; P.append((r, z))
    return tornio(P, 56)
FORME = [modello(.46, .36), modello(.40, .42), modello(.56, .33)]
def lanterna(x, y, z, k, forma, mat, a):
    vv, ff = FORME[forma]; h = (.46, .40, .56)[forma]; g = bpy.data.objects.new('g', None); bpy.context.collection.objects.link(g); g.location = (x, y, z); g.scale = (k,) * 3; g.rotation_euler = (R.uniform(-.09, .09), R.uniform(-.09, .09), a)
    r0 = (.36, .42, .33)[forma] / 2 * .38
    for v, f, m, dz in ((vv, ff, mat, 0), (*tornio([(0, 0), (r0 + .022, 0), (r0 + .026, .006), (r0 + .026, .04), (r0 + .018, .046), (0, .046)], 40), nero, h / 2 - .006), (*tornio([(0, 0), (r0 + .022, 0), (r0 + .026, .006), (r0 + .026, .034), (r0 + .018, .04), (0, .04)], 40), nero, -h / 2 - .034), (*tornio([(.004, -.2), (.014, -.17), (.011, -.03), (.006, 0)], 10), seta, -h / 2 - .034), (*tornio([(.004, 0), (.004, .4)], 6), corda, h / 2 + .04)):
        o = mesh('l', v, f, m, True); o.parent = g; o.location = (0, 0, dz)
def cavo(p0, p1, freccia, n=40, r=.007):
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; sl = c.splines.new('POLY'); sl.points.add(n - 1); pp = []
    for i in range(n): u = i / (n - 1); q = Vector(p0).lerp(Vector(p1), u); q.z -= freccia * 4 * u * (1 - u); sl.points[i].co = (*q, 1); pp.append(q)
    o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); c.materials.append(corda); return pp
for i in range(15):
    y = -.6 + i * 1.75; a, b_ = (-2.7, y + R.uniform(-.25, .25), 4.05 + R.uniform(-.1, .15)), (2.7, y + R.uniform(-.3, .3), 4.0 + R.uniform(-.1, .2)); f = R.uniform(.24, .4); pp = cavo(a, b_, f)
    for j, u in enumerate((.1, .27, .44, .61, .78, .93)):
        if R.random() < .1: continue
        q = pp[int((u + R.uniform(-.025, .025)) * 39)]; k = R.uniform(.86, 1.1); fo = R.choice([0, 0, 1, 2]); lanterna(q.x, q.y, q.z - (.62 if fo != 2 else .68) * k + .0, k, fo, rosse if (i + j) % 3 else bianche, R.uniform(0, 6))
def legno(nome, tono):
    m, t, b = materia(nome, Roughness=.6); tc = nodo(t, 'ShaderNodeTexCoord'); mp = nodo(t, 'ShaderNodeMapping'); mp.inputs['Scale'].default_value = (3, 3, 38); no = nodo(t, 'ShaderNodeTexNoise'); no.inputs['Detail'].default_value = 8; no.inputs['Distortion'].default_value = .7; r = nodo(t, 'ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (tono * .35,) * 3 + (1,); r.color_ramp.elements[1].color = (tono * 1.5,) * 3 + (1,); bu = nodo(t, 'ShaderNodeBump'); bu.inputs['Distance'].default_value = .004
    l = t.links.new; l(tc.outputs['Generated'], mp.inputs[0]); l(mp.outputs[0], no.inputs['Vector']); l(no.outputs[0], r.inputs[0]); l(r.outputs[0], b.inputs['Base Color']); l(no.outputs[0], bu.inputs['Height']); l(bu.outputs[0], b.inputs['Normal']); return m
scuro, chiaro = legno('scuro', .05), legno('chiaro', .16)
def asse(x, y, z, a, b_, c, m):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z)); o = bpy.context.object; o.scale = (a, b_, c); bpy.ops.object.transform_apply(location=False, scale=True); bv = o.modifiers.new('b', 'BEVEL'); bv.width = .008; bv.segments = 2; o.data.materials.append(m); return o
def tela(nome, tono, righe):
    m, t, b = materia(nome, Roughness=.9); tc = nodo(t, 'ShaderNodeTexCoord'); se = nodo(t, 'ShaderNodeSeparateXYZ'); w = nodo(t, 'ShaderNodeMath', operation='MULTIPLY'); w.inputs[1].default_value = righe; f = nodo(t, 'ShaderNodeMath', operation='PINGPONG'); f.inputs[1].default_value = 1; g = nodo(t, 'ShaderNodeMath', operation='GREATER_THAN'); g.inputs[1].default_value = .5; mr = nodo(t, 'ShaderNodeMapRange'); mr.inputs[3].default_value, mr.inputs[4].default_value = tono, .55
    l = t.links.new; l(tc.outputs['Object'], se.inputs[0]); l(se.outputs[1], w.inputs[0]); l(w.outputs[0], f.inputs[0]); l(f.outputs[0], g.inputs[0]); l(g.outputs[0], mr.inputs[0]); c = nodo(t, 'ShaderNodeCombineColor'); [l(mr.outputs[0], c.inputs[i]) for i in range(3)]; l(c.outputs[0], b.inputs['Base Color'])
    tr = nodo(t, 'ShaderNodeBsdfTranslucent'); mx = nodo(t, 'ShaderNodeMixShader'); mx.inputs[0].default_value = .35; l(c.outputs[0], tr.inputs[0]); l(b.outputs[0], mx.inputs[1]); l(tr.outputs[0], mx.inputs[2]); l(mx.outputs[0], t.nodes['Material Output'].inputs[0]); return m
smalto = materia('smalto', Base_Color=(.5, .5, .5), Roughness=.12)[0]
tenda, noren = tela('tenda', .1, 3.2), tela('noren', .12, .001)
for lato in (-1, 1):
    for i in range(8):
        y = 1.2 + i * 3.3 + (lato > 0) * 1.1; x = lato * 2.75
        for dy in (-1.3, 1.3): asse(x - lato * .55, y + dy, 1.25, .09, .09, 2.5, scuro); asse(x + lato * .7, y + dy, 1.35, .09, .09, 2.7, scuro)
        asse(x - lato * .5, y, .92, .5, 2.7, .05, chiaro); [asse(x - lato * .72, y - 1.2 + j * .24, .46, .03, .22, .86, chiaro) for j in range(11)]; asse(x + lato * .8, y, 1.3, .05, 2.7, 2.6, scuro); [asse(x + lato * .1, y + d, 1.3, 1.5, .04, 2.5, scuro) for d in (-1.33, 1.33)]
        n = 26; vv = [(x + lato * (.85 - 1.95 * u / 6) , y - 1.45 + 2.9 * v / n, 2.78 - .42 * (u / 6) - .05 * abs(math.sin(v * .75)) * (u / 6) ** 2) for u in range(7) for v in range(n + 1)]; mesh('t', vv, [(u * (n + 1) + v, u * (n + 1) + v + 1, (u + 1) * (n + 1) + v + 1, (u + 1) * (n + 1) + v) for u in range(6) for v in range(n)], tenda, True)
        for j in range(5):
            y0 = y - 1.25 + j * .51; k = 10; vv = [(x - lato * (.62 + .035 * math.sin(v * 1.1 + j)), y0 + .47 * v / k, 2.3 - .52 * u / 5) for u in range(6) for v in range(k + 1)]; mesh('n', vv, [(u * (k + 1) + v, u * (k + 1) + v + 1, (u + 1) * (k + 1) + v + 1, (u + 1) * (k + 1) + v) for u in range(5) for v in range(k)], noren, True)
        lb = luce('AREA', (x + lato * .1, y, 2.25), 1, (x - lato * .4, y, .9), size=.5); emette(Forza(lb), 34, 'alt' if (i + (lato > 0)) % 2 else 'key')
        VASI = [[(0, 0), (.036, 0), (.038, .15), (.03, .19), (.013, .23), (.013, .29), (0, .29)], [(0, 0), (.03, 0), (.034, .012), (.07, .06), (.074, .075), (.068, .072), (.03, .02), (0, .018)], [(0, 0), (.032, 0), (.037, .085), (.034, .085), (.029, .01), (0, .01)], [(0, 0), (.05, 0), (.075, .08), (.07, .17), (.045, .2), (.047, .23), (0, .23)]]
        dy = -1.15
        while dy < 1.15:
            v = R.choice(VASI); q = R.randint(1, 4); mt = R.choice([seta, nero, chiaro, smalto, smalto]); passo = max(r for r, z in v) * 2.25
            for c in range(q):
                for fila in range(2):
                    o = mesh('v', *tornio(v, 28), mt, True); o.location = (x - lato * (.36 + fila * .16), y + dy + c * passo + R.uniform(-.006, .006), .945); o.scale = (1, 1, R.uniform(.96, 1.04))
            dy += q * passo + R.uniform(.04, .22)
# pietra: lastre irregolari, bagnate a chiazze
m, t, b = materia('pietra'); l = t.links.new; tc = nodo(t, 'ShaderNodeTexCoord'); br = nodo(t, 'ShaderNodeTexBrick'); br.inputs['Scale'].default_value = 1; br.inputs['Brick Width'].default_value = .95; br.inputs['Row Height'].default_value = .52; br.inputs['Mortar Size'].default_value = .012; br.inputs['Mortar Smooth'].default_value = .4; br.inputs['Color1'].default_value = (.055,) * 3 + (1,); br.inputs['Color2'].default_value = (.13,) * 3 + (1,); br.inputs['Mortar'].default_value = (.02,) * 3 + (1,); l(tc.outputs['Object'], br.inputs['Vector']); l(br.outputs[0], b.inputs['Base Color'])
no = nodo(t, 'ShaderNodeTexNoise'); no.inputs['Scale'].default_value = .9; no.inputs['Detail'].default_value = 6; l(tc.outputs['Object'], no.inputs['Vector']); mr = nodo(t, 'ShaderNodeMapRange'); mr.inputs[1].default_value, mr.inputs[2].default_value, mr.inputs[3].default_value, mr.inputs[4].default_value = .42, .58, .06, .42; l(no.outputs[0], mr.inputs[0]); l(mr.outputs[0], b.inputs['Roughness'])
gr = nodo(t, 'ShaderNodeTexNoise'); gr.inputs['Scale'].default_value = 22; gr.inputs['Detail'].default_value = 8; l(tc.outputs['Object'], gr.inputs['Vector']); b1 = nodo(t, 'ShaderNodeBump'); b1.inputs['Distance'].default_value = .006; b1.inputs['Strength'].default_value = .5; l(gr.outputs[0], b1.inputs['Height']); b2 = nodo(t, 'ShaderNodeBump'); b2.inputs['Distance'].default_value = .02; b2.invert = True; l(br.outputs['Fac'], b2.inputs['Height']); l(b1.outputs[0], b2.inputs['Normal']); l(b2.outputs[0], b.inputs['Normal'])
mesh('suolo', [(-9, -6, 0), (9, -6, 0), (9, 80, 0), (-9, 80, 0)], [(0, 1, 2, 3)], m)
# in fondo: scalinata, portale, alberi neri
lacca = materia('vermiglio', Base_Color=(.22,) * 3, Roughness=.4)[0]
for i in range(9): asse(0, 28 + i * .4, .09 + i * .17, 7, .42, .18, m)
def tubo(x, y, z0, z1, r, mat): bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=r, depth=z1 - z0, location=(x, y, (z0 + z1) / 2)); bpy.context.object.data.materials.append(mat); bpy.ops.object.shade_smooth()
for x in (-2.1, 2.1): tubo(x, 32.4, 1.5, 6.7, .2, lacca)
asse(0, 32.4, 5.75, 5.3, .22, .34, lacca); asse(0, 32.4, 6.75, 6.4, .34, .42, lacca); asse(0, 32.4, 7.05, 6.9, .5, .2, nero)
fo = materia('foglie', Base_Color=(.03, .045, .025), Roughness=.9)[0]
for i in range(70):
    a = R.uniform(-15, 15); y = R.uniform(34, 52); r = R.uniform(1.2, 2.6); z = R.uniform(2, 9) * (1 if abs(a) > 4 else .55); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=r, location=(a, y, z)); o = bpy.context.object; o.data.materials.append(fo)
    for v in o.data.vertices: v.co *= 1 + .3 * math.sin(v.co.x * 4 + i) * math.cos(v.co.y * 3.7) + R.uniform(-.16, .16)
for lato in (-1, 1):
    for i in range(16): y = 1 + i * 2.1; asse(lato * 6.2, y, 2.4 + (i % 3) * .5, 3, 2.0, 4.8 + (i % 3), scuro)
tutti(60)
