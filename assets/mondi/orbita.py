# © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
# Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comune import *
# Un mondo con gli anelli e la sua luna. key: il pianeta al sole; amb: anelli, luna, aria; alt: le città sul lato notte.
s = vuoto(); R = random.Random(3); camera((0, -11, 1.1), (-.62, 0, .42), 40); s.cycles.max_bounces = 4
wt = s.world.node_tree; bg = wt.nodes['Background']; bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = 0
sole = luce('SUN', (0, 0, 0), 1, angle=.009); sole.rotation_euler = Vector((.93, .10, -.30)).to_track_quat('-Z', 'Y').to_euler(); F = Forza(sole)
for st in ('key', 'amb'): emette(F, 5.2, st)
emette(F, 5.2, 'giorno'); centro = Vector((2.55, 1.2, -1.15)); RP = 2.5; asse = Vector((-.34, -.30, .89)).normalized(); rot = asse.to_track_quat('Z', 'X').to_euler()
def sfera(r, c, m, u=256): bpy.ops.mesh.primitive_uv_sphere_add(segments=u, ring_count=u // 2, radius=r, location=c, rotation=rot); o = bpy.context.object; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
m, t, b = materia('pianeta', Roughness=.7); l = t.links.new
def mat(op, a, c=0., d=None):
    x = nodo(t, 'ShaderNodeMath', operation=op)
    for i, q in enumerate((a, c, d)):
        if q is None: continue
        (setattr(x.inputs[i], 'default_value', q) if isinstance(q, (int, float)) else l(q, x.inputs[i]))
    return x.outputs[0]
def rum(vet, sc, det=12, ro=.6, dist=0): n = nodo(t, 'ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = det; n.inputs['Roughness'].default_value = ro; n.inputs['Distortion'].default_value = dist; l(vet, n.inputs['Vector']); return n
def tra(v, a, c, x=0., y=1.): r = nodo(t, 'ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHSTEP'; [setattr(r.inputs[i], 'default_value', q) for i, q in ((1, a), (2, c), (3, x), (4, y))]; l(v, r.inputs[0]); return r.outputs[0]
tc = nodo(t, 'ShaderNodeTexCoord'); P = tc.outputs['Object']
# gigante gassoso: fasce per latitudine, trascinate dal vento, con vortici
def pianeta():
    se = nodo(t, 'ShaderNodeSeparateXYZ'); l(P, se.inputs[0]); mp = nodo(t, 'ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.55, .55, 2.4); l(P, mp.inputs[0]); w1 = rum(mp.outputs[0], 1.3, 9, .62, 1.2); mp2 = nodo(t, 'ShaderNodeMapping'); mp2.inputs['Scale'].default_value = (1.1, 1.1, 7); l(P, mp2.inputs[0]); w2 = rum(mp2.outputs[0], 2.6, 12, .68, 2.2)
    lat = mat('ADD', mat('DIVIDE', se.outputs[2], RP), mat('ADD', mat('MULTIPLY', mat('SUBTRACT', w1.outputs[0], .5), .16), mat('MULTIPLY', mat('SUBTRACT', w2.outputs[0], .5), .05))); r = nodo(t, 'ShaderNodeValToRGB'); r.color_ramp.interpolation = 'B_SPLINE'; e = r.color_ramp.elements; q = random.Random(21); e[0].color = (.25,) * 3 + (1,); e[1].color = (.2,) * 3 + (1,); pos = .04
    while pos < .97 and len(e) < 30: x = e.new(pos); v = q.choice([.16, .3, .42, .55, .66, .24]) * q.uniform(.85, 1.12); x.color = (v, v, v, 1); pos += q.uniform(.02, .055)
    l(tra(lat, -1., 1.), r.inputs[0]); fine = mat('MULTIPLY', r.outputs[0], tra(w2.outputs[0], .3, .72, .62, 1.28)); return fine
alb = pianeta(); lay = nodo(t, 'ShaderNodeLayerWeight'); lay.inputs[0].default_value = .5; vk = nodo(t, 'ShaderNodeValue'); emette(vk.outputs[0], 1, 'key'); emette(vk.outputs[0], 1, 'giorno'); a2 = mat('MULTIPLY', alb, vk.outputs[0]); cc = nodo(t, 'ShaderNodeCombineColor'); [l(a2, cc.inputs[i]) for i in range(3)]; l(cc.outputs[0], b.inputs['Base Color']); b.inputs['Specular IOR Level'].default_value = 0
# lato notte: tempeste con i fulmini e aurore ai poli
g = nodo(t, 'ShaderNodeNewGeometry'); dt = nodo(t, 'ShaderNodeVectorMath', operation='DOT_PRODUCT'); l(g.outputs['Normal'], dt.inputs[0]); dt.inputs[1].default_value = tuple(-Vector((.93, .10, -.30)).normalized()); notte = tra(dt.outputs['Value'], .05, -.2); la = rum(P, 2.1, 10, .7, 1.5); pu = rum(P, 9, 8, .75, .6)
se = nodo(t, 'ShaderNodeSeparateXYZ'); l(P, se.inputs[0]); an = mat('ABSOLUTE', mat('SUBTRACT', mat('DIVIDE', se.outputs[2], RP), mat('ADD', .80, mat('MULTIPLY', mat('SUBTRACT', la.outputs[0], .5), .16)))); aur = mat('MULTIPLY', tra(an, .045, .0), tra(pu.outputs[0], .35, .65, .25, 1.)); lam = mat('MULTIPLY', tra(la.outputs[0], .60, .72), mat('POWER', tra(pu.outputs[0], .5, .78), 2.)); va = nodo(t, 'ShaderNodeValue'); emette(va.outputs[0], 3, 'alt'); l(mat('MULTIPLY', va.outputs[0], mat('MULTIPLY', notte, mat('ADD', mat('MULTIPLY', aur, 1.6), mat('MULTIPLY', lam, 1.7)))), b.inputs['Emission Strength']); b.inputs['Emission Color'].default_value = (1,) * 4
sfera(RP, centro, m, 384)
# aria: guscio sottile che si accende di taglio, sul lato del sole
m, t, b = materia('aria'); l = t.links.new; t.nodes.remove(b); la = nodo(t, 'ShaderNodeLayerWeight'); la.inputs[0].default_value = .5; g = nodo(t, 'ShaderNodeNewGeometry'); dt = nodo(t, 'ShaderNodeVectorMath', operation='DOT_PRODUCT'); l(g.outputs['Normal'], dt.inputs[0]); dt.inputs[1].default_value = tuple(-Vector((.93, .10, -.30)).normalized()); f = la.outputs['Facing']
bordo = mat('MULTIPLY', mat('POWER', f, 8.), tra(f, 1., .93)); em = nodo(t, 'ShaderNodeEmission'); tr = nodo(t, 'ShaderNodeBsdfTransparent'); ad = nodo(t, 'ShaderNodeAddShader'); vv = nodo(t, 'ShaderNodeValue'); emette(vv.outputs[0], 1, 'amb'); emette(vv.outputs[0], .5, 'giorno'); bf = mat('SUBTRACT', 1., g.outputs['Backfacing']); l(mat('MULTIPLY', vv.outputs[0], mat('MULTIPLY', bf, mat('MULTIPLY', mat('MULTIPLY', bordo, .8), tra(dt.outputs['Value'], -.25, .7)))), em.inputs[1]); l(em.outputs[0], ad.inputs[0]); l(tr.outputs[0], ad.inputs[1]); l(ad.outputs[0], t.nodes['Material Output'].inputs[0]); o = sfera(RP * 1.022, centro, m, 384); o.visible_shadow = False
# anelli: polvere fitta a centinaia di solchi, con l'ombra del pianeta sopra e la loro sul pianeta
m, t, b = materia('anelli', Roughness=.9); l = t.links.new; tc = nodo(t, 'ShaderNodeTexCoord'); ln = nodo(t, 'ShaderNodeVectorMath', operation='LENGTH'); l(tc.outputs['Object'], ln.inputs[0]); ra = ln.outputs['Value']; r01 = tra(ra, 0, 1); lin = nodo(t, 'ShaderNodeMapRange'); lin.inputs[1].default_value, lin.inputs[2].default_value = RP * 1.28, RP * 2.35; l(ra, lin.inputs[0]); q = lin.outputs[0]
def solco(sc, det): cx = nodo(t, 'ShaderNodeCombineXYZ'); l(q, cx.inputs[0]); n = rum(cx.outputs[0], sc, det, .7); return n.outputs[0]
den = nodo(t, 'ShaderNodeValToRGB'); e = den.color_ramp.elements; e[0].color = (0, 0, 0, 1); e[1].color = (0, 0, 0, 1)
for p, v in ((.02, .10), (.16, .28), (.2, .62), (.36, .95), (.55, .82), (.602, .9), (.612, .05), (.655, .04), (.665, .62), (.80, .6), (.835, .58), (.84, .1), (.85, .55), (.93, .4), (.95, .06), (.985, .05), (.988, .2), (.995, .02)): x = e.new(p); x.color = (v, v, v, 1)
l(q, den.inputs[0]); op = mat('MINIMUM', mat('MULTIPLY', den.outputs[0], tra(solco(34, 14), .3, .66, .35, 1.25)), 1.); vk = nodo(t, 'ShaderNodeValue'); emette(vk.outputs[0], 1, 'amb'); emette(vk.outputs[0], 1, 'giorno'); al = mat('MULTIPLY', vk.outputs[0], tra(solco(90, 10), .25, .7, .32, .85)); cc = nodo(t, 'ShaderNodeCombineColor'); [l(al, cc.inputs[i]) for i in range(3)]; df = nodo(t, 'ShaderNodeBsdfDiffuse'); tl = nodo(t, 'ShaderNodeBsdfTranslucent'); m1 = nodo(t, 'ShaderNodeMixShader'); m1.inputs[0].default_value = .45; l(cc.outputs[0], df.inputs[0]); l(cc.outputs[0], tl.inputs[0]); l(df.outputs[0], m1.inputs[1]); l(tl.outputs[0], m1.inputs[2]); tr = nodo(t, 'ShaderNodeBsdfTransparent'); m2 = nodo(t, 'ShaderNodeMixShader'); l(op, m2.inputs[0]); l(tr.outputs[0], m2.inputs[1]); l(m1.outputs[0], m2.inputs[2]); l(m2.outputs[0], t.nodes['Material Output'].inputs[0])
n = 512; a, c = RP * 1.28, RP * 2.35; o = mesh('anelli', [(q_ * math.cos(i * math.tau / n), q_ * math.sin(i * math.tau / n), 0) for q_ in (a, c) for i in range(n)], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], m); o.location = centro; o.rotation_euler = rot
# luna: crateri veri, piu' piccoli piu' numerosi
from mathutils import noise as Z
m, t, b = materia('luna', Roughness=.95); l = t.links.new; tc = nodo(t, 'ShaderNodeTexCoord'); vk = nodo(t, 'ShaderNodeValue'); emette(vk.outputs[0], 1, 'amb'); emette(vk.outputs[0], 1, 'giorno'); mr = rum(tc.outputs['Object'], 5, 10, .6, .5); al = mat('MULTIPLY', vk.outputs[0], tra(mr.outputs[0], .35, .65, .2, .48)); cc = nodo(t, 'ShaderNodeCombineColor'); [l(al, cc.inputs[i]) for i in range(3)]; l(cc.outputs[0], b.inputs['Base Color']); b.inputs['Specular IOR Level'].default_value = 0
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=8, radius=1); o = bpy.context.object; o.data.materials.append(m); bpy.ops.object.shade_smooth(); me = o.data; co = np.empty(len(me.vertices) * 3, 'f'); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); h = np.zeros(len(co))
rr = np.random.default_rng(4)
for i in range(420):
    d = rr.normal(size=3); d /= np.linalg.norm(d); r = .03 * (1 - rr.random()) ** -.55; r = min(r, .34); x = np.arccos(np.clip(co @ d, -1, 1)) / r; k = x < 1.7; y = x[k]; h[k] += r * .16 * np.where(y < 1, np.maximum(y ** 2 * 1.5 - 1.05, -.62), .45 * np.exp(-((y - 1) * 4.2)))
h += np.array([Z.fractal(Vector(p) * 3, 1, 2, 6) for p in co]) * .012; co *= (1 + h)[:, None]; me.vertices.foreach_set('co', co.ravel()); me.update(); o.scale = (.24,) * 3; o.location = (-2.75, -1.2, .62); o.visible_shadow = False
tutti(20)
