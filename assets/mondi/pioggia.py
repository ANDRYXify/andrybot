# © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
# Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comune import *
from mathutils import noise as Z
# Un vetro bagnato a trentacinque centimetri, la strada fuori fuoco: i cerchi li fa l'obiettivo, e ogni goccia rovescia la scena.
s = vuoto(); R = random.Random(8); camera((0, 0, 1.45), (0, 10, 1.62), 50, .42, 4.4); s.cycles.max_bounces = 12; s.cycles.transmission_bounces = 12
wt = s.world.node_tree; wt.nodes.clear(); tc = nodo(wt, 'ShaderNodeTexCoord'); sp = nodo(wt, 'ShaderNodeSeparateXYZ'); wt.links.new(tc.outputs['Generated'], sp.inputs[0]); us = nodo(wt, 'ShaderNodeOutputWorld'); ad = nodo(wt, 'ShaderNodeAddShader'); wt.links.new(ad.outputs[0], us.inputs[0])
for i, (st, a, b_) in enumerate([('amb', .16, .05), ('giorno', 1.1, .8)]):
    r = nodo(wt, 'ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].color = (a,) * 3 + (1,); e[1].color = (b_,) * 3 + (1,); e[1].position = .6; wt.links.new(sp.outputs[2], r.inputs[0]); b = nodo(wt, 'ShaderNodeBackground'); wt.links.new(r.outputs[0], b.inputs[0]); wt.links.new(b.outputs[0], ad.inputs[i]); emette(b.inputs[1], 1, st)
# --- strada: palazzi, asfalto bagnato, luci vere
def tinta(nome, a, ru): return materia(nome, Base_Color=(a,) * 3, Roughness=ru)[0]
muri = [tinta('m%d' % i, a, .9) for i, a in enumerate((.05, .09, .14, .07))]; asf, t, b = materia('asfalto', Base_Color=(.03,) * 3, Roughness=.12); no = nodo(t, 'ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 1.4; no.inputs['Detail'].default_value = 8; bu = nodo(t, 'ShaderNodeBump'); bu.inputs['Distance'].default_value = .03; tco = nodo(t, 'ShaderNodeTexCoord'); t.links.new(tco.outputs['Object'], no.inputs['Vector']); t.links.new(no.outputs[0], bu.inputs['Height']); t.links.new(bu.outputs[0], b.inputs['Normal'])
mesh('strada', [(-80, 1, -4), (80, 1, -4), (80, 400, -4), (-80, 400, -4)], [(0, 1, 2, 3)], asf)
def cubo(x, y, z, a, b_, c, m): bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z)); o = bpy.context.object; o.scale = (a, b_, c); o.data.materials.append(m); return o
LU = {}
def lampada(st, f):
    if (st, f) not in LU: m, t, b = materia('l'); b.inputs['Emission Color'].default_value = (1,) * 4; b.inputs['Base Color'].default_value = (.4,) * 3 + (1,); emette(b.inputs['Emission Strength'], f, st); LU[st, f] = m
    return LU[st, f]
def palla(x, y, z, r, st, f): bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=8, radius=r, location=(x, y, z)); bpy.context.object.data.materials.append(lampada(st, f))
for lato in (-1, 1):
    y = 9
    while y < 170:
        w = R.uniform(8, 16); h = R.uniform(9, 24); cubo(lato * (12.5 + 4), y + w / 2, h / 2 - 4, 8, w, h, R.choice(muri))
        for q in range(int(h / 3.2)):
            for i in range(int(w / 2.2)):
                if R.random() < .24: cubo(lato * 12.45, y + 1.2 + i * 2.2, -1 + q * 3.2, .1, 1.1, 1.5, lampada(R.choice(['key', 'key', 'alt']), R.choice([3, 6, 11])))
        if R.random() < .8: cubo(lato * 12.3, y + w / 2, -2.2, .2, w * .7, 1.9, lampada(R.choice(['key', 'alt']), 9)); cubo(lato * 11.3, y + w * .3, R.uniform(.2, 2.4), 1.2, .25, R.uniform(.9, 2.4), lampada('alt', 16))
        y += w + R.choice([.2, .2, 3])
for i in range(15): y = 13 + i * 10.5; [palla(q * 8.4, y + (q > 0) * 5, 3.3, .22, 'key', 150) for q in (-1, 1)]
for i in range(26): y = 12 + i * R.uniform(4.6, 6); x = R.choice([-5, -1.9]); [palla(x + d, y, -3.3, .10, 'key', 190) for d in (-.7, .7)]; x = R.choice([1.9, 5]); y += 3; [palla(x + d, y, -3.1, .085, 'alt', 120) for d in (-.75, .75)]
for y in (34, 78, 122): [palla(q * 6.8, y, 1.6 - k * .42, .15, 'alt' if k != 1 else 'key', 110) for q in (-1, 1) for k in (0,)]
# --- il vetro e l'acqua che ci sta sopra
ve, t, b = materia('vetro', Base_Color=(1, 1, 1), Roughness=0., IOR=1.33); b.inputs['Transmission Weight'].default_value = 1
Y = .42
def goccia(x, z, r, st=1., col=1.):
    # calotta appoggiata: bordo irregolare, pancia in basso, angolo di contatto da acqua vera
    n, k = 40, 12; vv = []; fa = R.uniform(0, 99); alt = r * R.uniform(.42, .6)
    for j in range(k + 1):
        u = j / k; 
        for i in range(n):
            a = i * math.tau / n; bo = 1 + .16 * Z.noise(Vector((math.cos(a) * 1.3 + fa, math.sin(a) * 1.3, 0))) + .05 * Z.noise(Vector((math.cos(a) * 4 + fa, math.sin(a) * 4, 3))); q = r * bo * math.sin(u * math.pi / 2); zz = math.sin(a) * q * st; zz = zz * (1 if zz < 0 else 1.0 + .25 * (st - 1)); lar = 1 - .16 * max(0, math.sin(a)) * min(1, st - .7)
            vv.append((x + math.cos(a) * q * lar, Y - alt * math.cos(u * math.pi / 2) ** .85 * (1 + .22 * -math.sin(a) * u), z + zz))
    ff = [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for j in range(k) for i in range(n)]; ff.append(tuple(k * n + i for i in range(n))); return vv, ff
VV, FF = [], []; posate = []
def metti(x, z, r, st=1.):
    if any((x - a) ** 2 + (z - c) ** 2 < ((r + q) * .98) ** 2 for a, c, q in posate if abs(x - a) < .02): return False
    posate.append((x, z, r * max(1, st * .8))); v, f = goccia(x, z, r, st); b0 = len(VV); VV.extend(v); FF.extend([tuple(i + b0 for i in q) for q in f]); return True
CX, CZ, LX, LZ = 0, 1.457, .165, .094
for i in range(26):   # colate: una goccia grossa in fondo, la scia di briciole dietro
    x = CX + R.uniform(-LX, LX); z = CZ + R.uniform(-LZ, LZ * .8); r = R.uniform(.0024, .0040); metti(x, z, r, R.uniform(1.2, 1.7)); q = z + r * 2.3; dx = x
    while q < CZ + LZ and q < z + R.uniform(.05, .13): dx += R.uniform(-.0005, .0005); rr = R.uniform(.0004, .0012); metti(dx, q, rr, R.uniform(1, 1.5)); q += rr * R.uniform(2.6, 5)
for tenta, (a, c) in ((420, (.0016, .0032)), (2600, (.0007, .0016)), (9000, (.00022, .0007))):
    for i in range(tenta): metti(CX + R.uniform(-LX, LX), CZ + R.uniform(-LZ, LZ), R.uniform(a, c) * R.uniform(.7, 1), R.uniform(.92, 1.25))
o = mesh('gocce', VV, FF, ve, True); print('@ gocce', len(posate), flush=True)
tutti(200)
