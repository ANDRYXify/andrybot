# © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
# Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
# dagli strati EXR alla piastra: 2 colonne x 3 righe di grigi (cielo-ambiente, calde | contorno, giorno | sagoma, vicinanza)
import os, sys, numpy as np, OpenEXR; from PIL import Image; from scipy.ndimage import gaussian_filter as G, zoom
n, W, dove = sys.argv[1], int(sys.argv[2]), sys.argv[3]; H = round(W * 9 / 16); Q = int(sys.argv[4]) if len(sys.argv) > 4 else 82
ESP = {'citta': (1, .55, .55, 1, 20, .55), 'lanterne': (1.5, .8, .8, .95, 1.2, 0), 'aurora': (1, 1, .5, .9, 1.6, .5), 'orbita': (.55, .55, 1, .6, 0, 0), 'abisso': (1, 1, 1, .8, 0, 0), 'pioggia': (1, .5, .5, .8, 0, 0)}[n]
def leggi(q):
    c = OpenEXR.File(f'out/{n}-{q}.exr').channels(); a = np.array(c['RGBA' if 'RGBA' in c else 'RGB'].pixels, 'f')[..., :3]; return np.nan_to_num(a)
p = leggi('prof'); sag, d = p[..., 1].clip(0, 1), p[..., 0] / np.maximum(p[..., 1], 1e-3); T = {}
for k, q in enumerate(('amb', 'key', 'alt', 'giorno')): T[q] = leggi(q).mean(-1) * ESP[k]
s = T['amb'].shape[1] / 1600
if ESP[5]:   # aria fra noi e le cose: piu' lontano, piu' velo (solo dove c'e' la scena, non sull'acqua vicina)
    velo = (1 - np.exp(-d * ESP[4] * .16)) * sag * ESP[5]
    for q, a, f in (('amb', .30, 1), ('giorno', .80, .55)): T[q] = T[q] * (1 - velo * f) + a * velo * f
    for q in ('key', 'alt'): T[q] *= 1 - velo * .35
for q in ('key', 'alt'):  # l'alone di un obiettivo vero: poco, largo, solo dalle luci forti
    x = np.minimum(T[q], 30); T[q] = T[q] * .93 + G(x, 2.2 * s) * .05 + G(x, 9 * s) * .035 + G(x, 38 * s) * .03 + G(x, 120 * s) * .015
v = lambda x: (np.maximum(x, 0) / (1 + np.maximum(x, 0))) ** (1 / 2.2)
vic = np.where(sag > .5, 1 / (1 + d * {'citta': 9, 'lanterne': 9, 'aurora': 14, 'orbita': 2, 'abisso': 2.6, 'pioggia': 6}[n]), 0)
righe = [[v(T['amb']), v(T['key'])], [v(T['alt']), v(T['giorno'])], [sag, G(vic, 2 * s)]]
def tile(a):
    im = Image.fromarray((a * 255 + np.random.default_rng(1).uniform(0, 1, a.shape)).clip(0, 255).astype('uint8')); return im.resize((W, H), Image.LANCZOS) if im.size != (W, H) else im
f = Image.new('L', (W * 2, H * 3)); [f.paste(tile(a), (c * W, r * H)) for r, R in enumerate(righe) for c, a in enumerate(R)]; f.convert('RGB').save(dove, quality=Q, method=6)
piccola = f.resize((960, 810), Image.LANCZOS).convert('RGB'); saggio = dove.replace('.webp', '-saggio.webp')
for q in range(82, 30, -6):
    piccola.save(saggio, quality=q, method=6)
    if os.path.getsize(saggio) < 110_000: break
print(n, f.size, os.path.getsize(dove) // 1024, 'kB', {q: round(float(np.percentile(T[q], 99.5)), 2) for q in T})
