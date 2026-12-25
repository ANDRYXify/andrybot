# © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
# Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
# Attrezzi comuni alle scene dei mondi: Cycles, strati di luce separati, piastra finale.
import bpy, sys, math, random, os, time, numpy as np
from mathutils import Vector
A = dict(a.split('=') for a in sys.argv[sys.argv.index('--')+1:]) if '--' in sys.argv else {}
LARGO = int(A.get('w', 640)); ALTO = round(LARGO * 9 / 16); CAMPIONI = int(A.get('c', 32)); QUALI = A.get('strati', 'amb,key,alt,giorno').split(',')
NOME = os.path.basename(sys.argv[0]).replace('.py', ''); FUORI = 'out'; os.makedirs(FUORI, exist_ok=True)
def vuoto():
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles
    c.samples = CAMPIONI; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
    c.max_bounces = 6; c.transparent_max_bounces = 16; c.sample_clamp_indirect = 8; c.caustics_reflective = False; c.caustics_refractive = False
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = LARGO, ALTO, 100
    s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_depth = '32'; s.render.threads_mode = 'AUTO'
    s.view_settings.view_transform = 'Raw' if 'Raw' in [x.name for x in s.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Standard'
    w = bpy.data.worlds.new('m'); s.world = w; w.use_nodes = True
    return s
def camera(pos, verso, focale=35, fuoco=None, f=2.8):
    d = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', d); bpy.context.collection.objects.link(o); o.location = pos
    o.rotation_euler = (Vector(verso) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); d.lens = focale; d.clip_end = 60000
    if fuoco: d.dof.use_dof = True; d.dof.focus_distance = fuoco; d.dof.aperture_fstop = f; d.dof.aperture_blades = 9
    bpy.context.scene.camera = o; return o
def materia(nome, **v):
    m = bpy.data.materials.new(nome); m.use_nodes = True; b = m.node_tree.nodes.get('Principled BSDF')
    for k, x in v.items(): b.inputs[k.replace('_', ' ')].default_value = (x if not isinstance(x, tuple) or len(x) == 4 else (*x, 1))
    return m, m.node_tree, b
def nodo(t, tipo, **v):
    n = t.nodes.new(tipo)
    for k, x in v.items(): setattr(n, k, x)
    return n
def mesh(nome, vv, ff, m=None, liscia=False):
    ff = [tuple(f) for f in ff]
    d = bpy.data.meshes.new(nome); d.from_pydata(vv, [], ff); d.update(); o = bpy.data.objects.new(nome, d); bpy.context.collection.objects.link(o)
    if m: d.materials.append(m)
    if liscia: d.polygons.foreach_set('use_smooth', [True] * len(d.polygons))
    return o
def luce(tipo, pos, forza, verso=None, **v):
    d = bpy.data.lights.new('l', tipo); d.energy = forza
    for k, x in v.items(): setattr(d, k, x)
    o = bpy.data.objects.new('l', d); bpy.context.collection.objects.link(o); o.location = pos
    if verso is not None: o.rotation_euler = (Vector(verso) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    return o
def leggi(p):
    import OpenEXR; f = OpenEXR.File(p); c = f.channels(); k = 'RGBA' if 'RGBA' in c else 'RGB'; return np.array(c[k].pixels, dtype=np.float32)
def scatta(nome):
    s = bpy.context.scene; p = os.path.join(FUORI, f'{NOME}-{nome}.exr'); s.render.filepath = p; t = time.time(); bpy.ops.render.render(write_still=True); print(f'@ {nome} {time.time()-t:.0f}s', flush=True)
STRATO = {}      # nome -> lista di (accendi, spegni)
def emette(ingresso, forza, strato): STRATO.setdefault(strato, []).append((ingresso, forza))
def cielo(nodi_giorno_notte):  # (strato, socket forza, valore)
    for st, sk, v in nodi_giorno_notte: emette(sk, v, st)
def tutti(prof_max):
    s = bpy.context.scene
    ogni = [x for l in STRATO.values() for x in l]
    for q in QUALI:
        if q == 'prof': continue
        for sk, _ in ogni: sk.default_value = 0
        for sk, v in STRATO.get(q, []): sk.default_value = v
        scatta(q)
    if 'prof' in QUALI:
        for sk, _ in ogni: sk.default_value = 0
        m = bpy.data.materials.new('prof'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); o = nodo(t, 'ShaderNodeOutputMaterial'); e = nodo(t, 'ShaderNodeEmission'); c = nodo(t, 'ShaderNodeCameraData'); k = nodo(t, 'ShaderNodeCombineColor'); d = nodo(t, 'ShaderNodeMath', operation='DIVIDE'); d.inputs[1].default_value = prof_max
        t.links.new(c.outputs['View Distance'], d.inputs[0]); t.links.new(d.outputs[0], k.inputs[0]); k.inputs[1].default_value = 1; t.links.new(k.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], o.inputs[0])
        s.view_layers[0].material_override = m; s.cycles.use_denoising = False; s.cycles.samples = 16; s.cycles.max_bounces = 0; scatta('prof')
class Forza:  # luce normale come fosse un ingresso
    def __init__(s, o): s.o = o
    default_value = property(lambda s: s.o.data.energy, lambda s, v: setattr(s.o.data, 'energy', v))
