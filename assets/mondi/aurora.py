# © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
# Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comune import *
from mathutils import noise as Z
# Lago del nord: creste con neve per pendenza, abeti veri uno per uno, una capanna con la luce accesa. L'aurora la dipinge il sito.
s = vuoto(); R = random.Random(9); camera((0, -40, 5.5), (0, 1000, 150), 25)
wt = s.world.node_tree; wt.nodes.clear(); tc = nodo(wt, 'ShaderNodeTexCoord'); sp = nodo(wt, 'ShaderNodeSeparateXYZ'); wt.links.new(tc.outputs['Generated'], sp.inputs[0]); us = nodo(wt, 'ShaderNodeOutputWorld'); s1, s2 = nodo(wt, 'ShaderNodeAddShader'), nodo(wt, 'ShaderNodeAddShader'); wt.links.new(s1.outputs[0], s2.inputs[0]); wt.links.new(s2.outputs[0], us.inputs[0]); slot = [s1.inputs[0], s1.inputs[1], s2.inputs[1]]
for i, (st, punti) in enumerate([('amb', [(0, .2), (.12, .1), (.5, .035)]), ('giorno', [(0, 1.05), (.1, .95), (.6, .6)]), ('key', [(.0, .0), (.16, .02), (.3, .75), (.55, .5), (.8, .06)])]):
    r = nodo(wt, 'ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[0].color = punti[0][0], (punti[0][1],) * 3 + (1,); e[1].position, e[1].color = punti[-1][0], (punti[-1][1],) * 3 + (1,)
    for p, v in punti[1:-1]: x = e.new(p); x.color = (v, v, v, 1)
    b = nodo(wt, 'ShaderNodeBackground'); wt.links.new(sp.outputs[2], r.inputs[0]); wt.links.new(r.outputs[0], b.inputs[0]); wt.links.new(b.outputs[0], slot[i]); emette(b.inputs[1], 1, st)
sole = luce('SUN', (0, 0, 9), 1, angle=.02); sole.rotation_euler = (math.radians(66), 0, math.radians(-48)); emette(Forza(sole), 3.2, 'giorno')
luna = luce('SUN', (0, 0, 9), 1, angle=.01); luna.rotation_euler = (math.radians(58), 0, math.radians(52)); emette(Forza(luna), .5, 'amb')
def quota(x, y):
    d = max(0, (y - 330) / 900); p = Vector((x / 620 + 3.1, y / 620, .4)); w = Z.noise(p * .9) * .5; q = p + Vector((w, w * .7, 0))
    r = 0; a = 1; f = 1.0; pr = 1
    for _ in range(9): n = 1 - abs(Z.noise(q * f)) * 1.75; n = max(0, n) ** 2.1; r += n * a * pr; pr = min(1, n * 1.5); a *= .5; f *= 2.05
    lati = .62 + .75 * min(1, (abs(x + 60) / 700) ** 1.3); h = r * 268 * lati * min(1, d * 1.9) ** 1.05
    return h + 3.2 * max(0, 1 - d * 5) * min(1, max(0, (y - 268 - 26 * Z.noise(Vector((x / 90, 1.3, 0)))) / 26)) + Z.noise(Vector((x / 14, y / 14, 5))) * 1.6 * min(1, max(0, (y - 285) / 40)) - 1.4
NX, NY = 760, 470; X = [(-1500 + 3000 * i / (NX - 1)) for i in range(NX)]; Y = [255 + 1500 * (j / (NY - 1)) ** 1.35 for j in range(NY)]
vv = [(x * (1 + (y - 255) / 2600), y, quota(x * (1 + (y - 255) / 2600), y)) for y in Y for x in X]; ff = [(j * NX + i, j * NX + i + 1, (j + 1) * NX + i + 1, (j + 1) * NX + i) for j in range(NY - 1) for i in range(NX - 1)]
m, t, b = materia('monte', Roughness=.8); l = t.links.new; g = nodo(t, 'ShaderNodeNewGeometry'); sn = nodo(t, 'ShaderNodeSeparateXYZ'); l(g.outputs['Normal'], sn.inputs[0]); pz = nodo(t, 'ShaderNodeSeparateXYZ'); l(g.outputs['Position'], pz.inputs[0])
no = nodo(t, 'ShaderNodeTexNoise'); no.inputs['Scale'].default_value = .03; no.inputs['Detail'].default_value = 12; no.inputs['Roughness'].default_value = .65; l(g.outputs['Position'], no.inputs['Vector'])
def mat(op, a, c):
    x = nodo(t, 'ShaderNodeMath', operation=op)
    for i, q in enumerate((a, c)): (setattr(x.inputs[i], 'default_value', q) if isinstance(q, (int, float)) else l(q, x.inputs[i]))
    return x.outputs[0]
neve = nodo(t, 'ShaderNodeMapRange'); neve.interpolation_type = 'SMOOTHSTEP'; neve.inputs[1].default_value, neve.inputs[2].default_value = .60, .74; l(mat('ADD', sn.outputs[2], mat('ADD', mat('MULTIPLY', mat('SUBTRACT', no.outputs[0], .5), .55), mat('MULTIPLY', mat('MINIMUM', pz.outputs[2], 220.), .0008))), neve.inputs[0])
ro = nodo(t, 'ShaderNodeMapRange'); ro.inputs[3].default_value, ro.inputs[4].default_value = .03, .13; l(no.outputs[0], ro.inputs[0]); mx = nodo(t, 'ShaderNodeMix', data_type='FLOAT'); l(neve.outputs[0], mx.inputs[0]); l(ro.outputs[0], mx.inputs[2]); mx.inputs[3].default_value = .82; cc = nodo(t, 'ShaderNodeCombineColor'); [l(mx.outputs[0], cc.inputs[i]) for i in range(3)]; l(cc.outputs[0], b.inputs['Base Color'])
bu = nodo(t, 'ShaderNodeBump'); bu.inputs['Distance'].default_value = 9; bu.inputs['Strength'].default_value = .7; l(no.outputs[0], bu.inputs['Height']); l(bu.outputs[0], b.inputs['Normal']); mesh('monti', vv, ff, m, True)
# abeti: rami a palchi, sei modelli, neve sui rami alti
def abete(sm):
    r = random.Random(sm); v, f = [], []; h = 1.0; palchi = 24
    for k in range(6): a = k * math.tau / 6; v += [(.012 * math.cos(a), .012 * math.sin(a), 0)]
    v.append((0, 0, h)); f += [(k, (k + 1) % 6, 6) for k in range(6)]
    for p in range(palchi):
        z = .07 + .91 * p / palchi; raggio = .20 * (1 - z) ** .82 * r.uniform(.8, 1.15) + .006; n = max(5, int(13 * (1 - z) + 5)); off = r.uniform(0, 6)
        for i in range(n):
            a = off + i * math.tau / n + r.uniform(-.2, .2); q = raggio * r.uniform(.62, 1.18); w = .30 * q + .006; ca, sa = math.cos(a), math.sin(a); b0 = len(v); cala = q * r.uniform(.3, .6)
            for u, la, sg in ((.03, .2, 0), (.35, 1, .1), (.35, -1, .1), (.72, .75, .45), (.72, -.75, .45), (1, 0, 1)): v.append((ca * q * u - sa * w * la * .5, sa * q * u + ca * w * la * .5, z + .02 - cala * sg + r.uniform(-.004, .004)))
            f += [(b0, b0 + 1, b0 + 2), (b0 + 1, b0 + 3, b0 + 4, b0 + 2), (b0 + 3, b0 + 5, b0 + 4)]
    return v, f
ma, t, b = materia('abete', Roughness=.85); l = t.links.new; g = nodo(t, 'ShaderNodeNewGeometry'); sn = nodo(t, 'ShaderNodeSeparateXYZ'); l(g.outputs['Normal'], sn.inputs[0]); no = nodo(t, 'ShaderNodeTexNoise'); no.inputs['Scale'].default_value = .8; l(g.outputs['Position'], no.inputs['Vector']); k = nodo(t, 'ShaderNodeMath', operation='MULTIPLY'); l(sn.outputs[2], k.inputs[0]); l(no.outputs[0], k.inputs[1]); mr = nodo(t, 'ShaderNodeMapRange'); mr.inputs[1].default_value, mr.inputs[2].default_value, mr.inputs[3].default_value, mr.inputs[4].default_value = .38, .58, .02, .5; l(k.outputs[0], mr.inputs[0]); cc = nodo(t, 'ShaderNodeCombineColor'); [l(mr.outputs[0], cc.inputs[i]) for i in range(3)]; l(cc.outputs[0], b.inputs['Base Color'])
MOD = []
for i in range(7): v, f = abete(i); d = bpy.data.meshes.new('a'); d.from_pydata(v, [], f); d.materials.append(ma); MOD.append(d)
n = 0
while n < 5200:
    x = R.uniform(-1000, 1000); y = 276 + 520 * R.random() ** 1.7; 
    if Z.noise(Vector((x / 75, y / 75, 2))) < -.12 - .25 * (y < 330): n += .2; continue
    z = quota(x, y)
    if z < .2 or z > 150 + 40 * Z.noise(Vector((x / 50, y / 50, 0))): n += .2; continue
    if abs(x - 171) < 13 and y < 300: continue
    o = bpy.data.objects.new('a', R.choice(MOD)); bpy.context.collection.objects.link(o); h = R.uniform(8, 21) * (.8 + .4 * Z.noise(Vector((x / 40, y / 40, 9)))); o.location = (x, y, z - .5); o.scale = (h * R.uniform(.85, 1.2),) * 2 + (h,); o.rotation_euler = (R.uniform(-.03, .03), R.uniform(-.03, .03), R.uniform(0, 6.3)); n += 1
# capanna
leg = materia('legno', Base_Color=(.05, .04, .035), Roughness=.8)[0]; bianco = materia('neve', Base_Color=(.8,) * 3, Roughness=.6)[0]; fin, t, b = materia('fin'); b.inputs['Emission Color'].default_value = (1,) * 4; emette(b.inputs['Emission Strength'], 14, 'alt')
cx, cy = 171, 288; cz = max(1, quota(cx, cy)); 
def cubo(x, y, z, a, b_, c, mm): bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z)); o = bpy.context.object; o.scale = (a, b_, c); o.data.materials.append(mm); return o
cubo(cx, cy, cz + 1.4, 8, 6, 3.2, leg); mesh('tetto', [(cx - 5, cy - 4, cz + 2.8), (cx + 5, cy - 4, cz + 2.8), (cx + 5, cy, cz + 6.2), (cx - 5, cy, cz + 6.2), (cx + 5, cy + 4, cz + 2.8), (cx - 5, cy + 4, cz + 2.8)], [(0, 1, 2, 3), (3, 2, 4, 5), (0, 3, 5), (1, 4, 2)], bianco)
for dx in (-2.3, .1, 2.5): cubo(cx + dx, cy - 3.02, cz + 1.6, 1.1, .08, 1.25, fin); cubo(cx + dx, cy - 3.08, cz + 1.6, .08, .06, 1.25, leg)
cubo(cx + 3, cy + 1, cz + 6, .8, .8, 2.6, leg); lp = luce('AREA', (cx, cy - 3.3, cz + 1.7), 1, (cx, cy - 12, 0), size=5); emette(Forza(lp), 900, 'alt')
# lago quasi fermo
m, t, b = materia('lago', Base_Color=(.004, .007, .009), Roughness=.02, IOR=1.33); tc = nodo(t, 'ShaderNodeTexCoord'); mp = nodo(t, 'ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.12, .5, 1); no = nodo(t, 'ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 1; no.inputs['Detail'].default_value = 5; bu = nodo(t, 'ShaderNodeBump'); bu.inputs['Distance'].default_value = .09; bu.inputs['Strength'].default_value = .35
t.links.new(tc.outputs['Object'], mp.inputs[0]); t.links.new(mp.outputs[0], no.inputs['Vector']); t.links.new(no.outputs[0], bu.inputs['Height']); t.links.new(bu.outputs[0], b.inputs['Normal']); mesh('lago', [(-4000, -200, 0), (4000, -200, 0), (4000, 420, 0), (-4000, 420, 0)], [(0, 1, 2, 3)], m)
sas = materia('sasso', Base_Color=(.06, .06, .062), Roughness=.45)[0]
for i in range(60):
    y = R.uniform(-28, -5) if i < 34 else R.uniform(262, 276); x = R.choice([-1, 1]) * R.uniform(.35, 1.1) * (y + 40) * .9 if i < 34 else R.uniform(-240, 240); r = R.uniform(.18, .95) if i < 34 else R.uniform(.8, 3); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5, radius=r, location=(x, y, -.1 * r)); o = bpy.context.object; o.scale = (1.3, 1, .55); o.data.materials.append(sas); k = R.uniform(0, 90)
    for v in o.data.vertices: v.co *= 1 + .55 * Z.noise(v.co / r * 1.1 + Vector((k, 0, 0))) + .12 * Z.noise(v.co / r * 5 + Vector((k, 0, 0)))
    bpy.ops.object.shade_smooth()
tutti(2600)
