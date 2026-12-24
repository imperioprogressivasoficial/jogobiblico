# Acha a câmera que faz a malha coincidir com a arte (silhueta) e mede o encaixe.
# Uso: python -I alinha.py malha.(npz|obj) arte_rgba.png saida.json [--frente x,y,z] [--cima x,y,z]
import sys, json, numpy as np
from PIL import Image
from scipy.optimize import minimize
from scipy.ndimage import binary_closing, distance_transform_edt
a = sys.argv[1:]
def opt(n, d): return a[a.index(n) + 1] if n in a else d
if a[0].endswith('.npz'):
    d = np.load(a[0]); V = d['v'].astype(float)
else:
    import trimesh; V = np.asarray(trimesh.load(a[0], process=False).vertices, float)
frente = np.array([float(x) for x in opt('--frente', '0,-1,0').split(',')])  # para onde o rosto aponta
cima = np.array([float(x) for x in opt('--cima', '0,0,1').split(',')])
dir_ = np.cross(cima, frente)                    # direita da imagem (vista de frente)
B = np.stack([dir_, cima, frente], 1)
c0 = (V.min(0) + V.max(0)) / 2; H = np.ptp(V @ cima)
P = (V - c0) @ B / H                             # x direita, y cima, z para a câmera
N = 160
im = Image.open(a[1]).convert('RGBA'); W0 = im.width
M = np.array(im.resize((N, N), Image.Resampling.BOX))[:, :, 3] > 127
DF = distance_transform_edt(~M) - distance_transform_edt(M)
rng = np.random.default_rng(0); Q = P[rng.permutation(len(P))[:60000]]
def proj(p, X):
    yaw, pit, rol, dist, f, tx, ty = p
    cy, sy, cp, sp, cr, sr = np.cos(yaw), np.sin(yaw), np.cos(pit), np.sin(pit), np.cos(rol), np.sin(rol)
    R = np.array([[cr, -sr, 0], [sr, cr, 0], [0, 0, 1]]) @ np.array([[1, 0, 0], [0, cp, -sp], [0, sp, cp]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
    Y = X @ R.T; k = f * dist / (dist - Y[:, 2])
    return np.stack([0.5 + tx + k * Y[:, 0], 0.5 + ty - k * Y[:, 1]], 1), Y[:, 2]
def sil(p):
    uv, _ = proj(p, Q); ij = np.clip((uv * N).astype(int), 0, N - 1)
    s = np.zeros((N, N), bool); s[ij[:, 1], ij[:, 0]] = True
    return binary_closing(s, iterations=1)
def custo(p):
    if not (1.2 < p[3] < 12): return 9
    s = sil(p); iou = (s & M).sum() / max(1, (s | M).sum())
    return 1 - iou + 0.02 * np.abs(DF[s ^ M]).mean() / 4 if (s ^ M).any() else 0
ys, xs = np.nonzero(M); f0 = (ys.max() - ys.min()) / N; best = None
for yaw in (-0.25, 0, 0.25):
    for pit in (-0.15, 0.1):
        for d in (2.2, 4):
            x0 = np.array([yaw, pit, 0, d, f0, xs.min() / N / 2 + xs.max() / N / 2 - .5, ys.min() / N / 2 + ys.max() / N / 2 - .5])
            sx = np.vstack([x0] + [x0 + np.eye(7)[i] * s for i, s in enumerate([.15, .1, .05, .8, .05, .03, .03])])
            r = minimize(custo, x0, method='Nelder-Mead', options=dict(initial_simplex=sx, maxiter=160))
            if best is None or r.fun < best.fun: best = r
r = minimize(custo, best.x, method='Nelder-Mead', options=dict(maxiter=600, xatol=1e-5, fatol=1e-6))
s = sil(r.x); iou = (s & M).sum() / (s | M).sum()
print('IoU', round(float(iou), 4), 'parametros', np.round(r.x, 4).tolist())
json.dump(dict(p=r.x.tolist(), c0=c0.tolist(), H=float(H), B=B.tolist(), iou=float(iou)), open(a[2], 'w'))
Image.fromarray(np.dstack([s * 255, M * 255, s * 0]).astype(np.uint8)).resize((480, 480), 0).save(a[2].replace('.json', '.png'))
