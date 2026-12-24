# Reduz a malha, abre a textura e pinta com a ARTE original (frente) + cor do gerador (lados e costas).
# Uso: python -I pinta.py malha.npz arte_rgba.png camera.json saida.glb [--tris 30000] [--tam 2048]
import sys, json, numpy as np, trimesh, xatlas
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt, gaussian_filter, map_coordinates
a = sys.argv[1:]
def opt(n, d): return type(d)(a[a.index(n) + 1]) if n in a else d
d = np.load(a[0]); V, F, C = d['v'].astype(float), d['f'], np.clip(d['attrs'][:, :3], 0, 1)
low = np.load(opt('--low', a[0].replace('.npz', '_low.npz'))); v, f = low['v'].astype(float), low['f']
cam = json.load(open(a[2])); B = np.array(cam['B']); c0 = np.array(cam['c0']); H = cam['H']; p = cam['p']
T = opt('--tam', 2048)
def proj(X):
    X = (X - c0) @ B / H; yaw, pit, rol, dist, fo, tx, ty = p
    cy, sy, cp, sp, cr, sr = np.cos(yaw), np.sin(yaw), np.cos(pit), np.sin(pit), np.cos(rol), np.sin(rol)
    R = np.array([[cr, -sr, 0], [sr, cr, 0], [0, 0, 1]]) @ np.array([[1, 0, 0], [0, cp, -sp], [0, sp, cp]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
    Y = X @ R.T; k = fo * dist / (dist - Y[:, 2])
    return np.stack([0.5 + tx + k * Y[:, 0], 0.5 + ty - k * Y[:, 1]], 1), Y[:, 2], R @ B.T, dist
# --- textura aberta
vm, fi, uv = xatlas.parametrize(v.astype(np.float32), f.astype(np.uint32))
nv = v[vm]; tm = trimesh.Trimesh(v, f, process=False); nn = tm.vertex_normals[vm]
pos = np.full((T, T, 3), np.nan); nor = np.zeros((T, T, 3)); px = uv * (T - 1)
for t in fi:                                                    # desenha cada triângulo no mapa
    q = px[t]; lo = np.floor(q.min(0)).astype(int); hi = np.ceil(q.max(0)).astype(int) + 1
    gx, gy = np.meshgrid(np.arange(lo[0], min(hi[0], T)), np.arange(lo[1], min(hi[1], T)))
    m = np.array([q[1] - q[0], q[2] - q[0]]).T; det = np.linalg.det(m)
    if abs(det) < 1e-9: continue
    w = np.linalg.inv(m) @ np.stack([gx.ravel() - q[0, 0], gy.ravel() - q[0, 1]])
    b = np.stack([1 - w.sum(0), w[0], w[1]], 1); ok = (b > -0.02).all(1)
    if not ok.any(): continue
    b = b[ok]; pos[gy.ravel()[ok], gx.ravel()[ok]] = b @ nv[t]; nor[gy.ravel()[ok], gx.ravel()[ok]] = b @ nn[t]
cheio = ~np.isnan(pos[:, :, 0]); X = pos[cheio]; NO = nor[cheio]; NO /= np.linalg.norm(NO, axis=1, keepdims=True) + 1e-9
print('texels', len(X), 'tris', len(fi))
# --- cor do gerador (vizinhos mais próximos na malha densa)
gs = np.load(opt('--gauss', a[0].replace('malha_bruta', 'gauss'))); ok = gs['opacidade'] > .3; V2, C2 = gs['xyz'][ok].astype(float), gs['rgb'][ok]
dd, ii = cKDTree(V2).query(X, k=6); w = 1 / (dd + 2e-3); w /= w.sum(1, keepdims=True); base = (C2[ii] * w[:, :, None]).sum(1)
# --- arte projetada, só onde a câmera enxerga
art = np.array(Image.open(a[1]).convert('RGBA')).astype(float) / 255; N = art.shape[0]
al = art[:, :, 3] > 0.9; ind = distance_transform_edt(~al, return_indices=True)[1]; rgb = art[:, :, :3][ind[0], ind[1]]
Z = np.full((768, 768), -9.0); uvd, zd, RB, dist = proj(np.vstack([V, V[F].mean(1)])); ij = np.clip((uvd * 768).astype(int), 0, 767)
np.maximum.at(Z, (ij[:, 1], ij[:, 0]), zd)
uvx, zx, RB, dist = proj(X); ij = np.clip((uvx * 768).astype(int), 0, 767)
from scipy.ndimage import maximum_filter
Zm = maximum_filter(Z, 9)[ij[:, 1], ij[:, 0]]                    # algo bem na frente logo ao lado = cor vaza
vis = (zx > Z[ij[:, 1], ij[:, 0]] - 0.012) * np.clip(1 - (Zm - zx - 0.03) / 0.03, 0, 1)
# --- casa os detalhes: desenha o modelo com a cor do gerador e mede quanto a arte está deslocada
import cv2
K = 768; fr = np.nonzero(zx > Z[ij[:, 1], ij[:, 0]] - 0.012)[0]; fr = fr[np.argsort(zx[fr])]; ren = np.zeros((K, K, 3)); ren[ij[fr, 1], ij[fr, 0]] = base[fr]
tem = ren.any(2); q = distance_transform_edt(~tem, return_indices=True)[1]; ren = ren[q[0], q[1]]
artk = cv2.resize(rgb, (K, K), interpolation=cv2.INTER_AREA); cinza = lambda im: cv2.createCLAHE(3, (8, 8)).apply(cv2.cvtColor((np.clip(im, 0, 1) * 255).astype(np.uint8), cv2.COLOR_RGB2GRAY))
# só um movimento rígido (posição/tamanho) da cabeça inteira: nunca entorta o rosto
cab = np.zeros((K, K), np.uint8); x0, y0, x1, y1 = [int(q * K / 1024) for q in (450, 175, 605, 440)]; cab[y0:y1, x0:x1] = 255
A0 = np.eye(2, 3, dtype=np.float32); cc, A = cv2.findTransformECC(cinza(ren * 1.3), cinza(artk), A0, cv2.MOTION_AFFINE, (3, 300, 1e-6), cab, 9)
print('cabeça: semelhança', round(cc, 3), 'ajuste', A.round(3).tolist())
q = uvx * K; na = np.stack([A[0, 0] * q[:, 0] + A[0, 1] * q[:, 1] + A[0, 2], A[1, 0] * q[:, 0] + A[1, 1] * q[:, 1] + A[1, 2]], 1)
zc = X[:, 2]; ec = np.clip((zc - .085) / .05, 0, 1) * np.clip((.108 - np.abs(X[:, 0] - .005)) / .02 + (zc > .175) * 9, 0, 1); desl = (na - q) / K * ec[:, None]
print('deslocamento médio na cabeça (px)', float(np.abs(desl[ec > .9] * K).mean().round(2)))
uvx = uvx + desl
face = (NO @ RB.T)[:, 2]                                         # 1 = de frente para a câmera
borda = np.clip(distance_transform_edt(al)[np.clip((uvx[:, 1] * N).astype(int), 0, N - 1), np.clip((uvx[:, 0] * N).astype(int), 0, N - 1)] / 5, 0, 1)
cor = np.stack([map_coordinates(rgb[:, :, k], [uvx[:, 1] * N - .5, uvx[:, 0] * N - .5], order=1, mode='nearest') for k in range(3)], 1)
peso = vis * np.clip((face - 0.12) / 0.3, 0, 1) * borda
bom = peso > 0.9                                                 # acerta o tom do gerador pelo da arte
g = (cor[bom].mean(0) / base[bom].mean(0)); print('ganho de cor', g.round(3), 'coberto pela arte', round(float((peso > .5).mean()), 3)); base = base * g
lum = lambda c: c.mean(1); costas = face < -0.3; r = lum(base[face > .5]).mean() / lum(base[costas]).mean(); print('costas x', round(float(r), 2))
base = np.clip(base * (1 + (min(r, 2) - 1) * np.clip((0.25 - face) / 0.7, 0, 1))[:, None], 0, 1)
wm = np.zeros((T, T)); wm[cheio] = peso; mk = gaussian_filter(cheio.astype(float), 2); wm = gaussian_filter(wm, 2) / np.maximum(mk, 1e-6); peso = np.minimum(wm[cheio], vis * 1.0)
out = np.zeros((T, T, 3)); out[cheio] = base * (1 - peso[:, None]) + cor * peso[:, None]
ind = distance_transform_edt(~cheio, return_indices=True)[1]; out = out[ind[0], ind[1]]
tex = Image.fromarray((out[::1] * 255).astype(np.uint8)); tex.save(a[3].replace('.glb', '_tex.png'))
np.savez(a[3].replace('.glb', '_malha.npz'), v=nv, f=fi, uv=uv)
mat = trimesh.visual.material.PBRMaterial(baseColorTexture=tex, roughnessFactor=0.75, metallicFactor=0.0)
uv2 = uv.copy(); uv2[:, 1] = 1 - uv2[:, 1]; Y = lambda q: q[:, [0, 2, 1]] * [1, 1, -1]
trimesh.Trimesh(Y(nv), fi, vertex_normals=Y(nn), visual=trimesh.visual.TextureVisuals(uv=uv2, material=mat), process=False).export(a[3]); print('ok', a[3])
