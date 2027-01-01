"""O Mestre Panda da China (capítulo 10 do Príncipe). Esculpe por volumes que se fundem, reduz, pinta, pesa os ossos e guarda num arquivo só.
uso: python -I ferramentas/panda.py <pasta de obra> public/principe/panda.bin [triângulos]     (numpy, scipy, scikit-image e o node com o meshoptimizer do projeto)
Eixos: y para cima, z para a frente (o focinho). Sentado, com 1,6 de altura até a ponta das orelhas."""
import numpy as np, sys, os, json, struct, subprocess
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter, map_coordinates
OBRA, SAI = sys.argv[1:3]; ALVO = int(sys.argv[3]) if len(sys.argv) > 3 else 5200; os.makedirs(OBRA, exist_ok=True); f4 = np.float32; V = lambda *a: np.array(a, f4)
sm = lambda a, b, v: (lambda q: q * q * (3 - 2 * q))(np.clip((v - a) / (b - a), 0, 1))
def un(a, b, k): x = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - x) + a * x - k * x * (1 - x)
def tira(a, b, k): return -un(-a, b, k)
def el(p, c, r): q = p - V(*c); r = V(*r); k0 = np.linalg.norm(q / r, axis=-1); k1 = np.linalg.norm(q / (r * r), axis=-1) + 1e-6; return k0 * (k0 - 1) / k1
def cap(p, a, b, ra, rb): a, b = V(*a), V(*b); d = b - a; t = np.clip(((p - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(p - (a + t[..., None] * d), axis=-1) - (ra + (rb - ra) * t)
def rx(q, g): c, s = np.cos(np.radians(g)), np.sin(np.radians(g)); return np.stack([q[..., 0], q[..., 1] * c + q[..., 2] * s, -q[..., 1] * s + q[..., 2] * c], -1)
def rz(q, g): c, s = np.cos(np.radians(g)), np.sin(np.radians(g)); return np.stack([q[..., 0] * c + q[..., 1] * s, -q[..., 0] * s + q[..., 1] * c, q[..., 2]], -1)
esp = lambda p: np.stack([np.abs(p[..., 0]), p[..., 1], p[..., 2]], -1)
# ---------- medidas ----------
OMB, COT, PUN = (.285, .855, .040), (.462, .640, .130), (.425, .545, .365)
ANCA, PE = (.235, .200, .080), (.325, .150, .470)
ORE = V(.262, 1.462, -.010)
def orelha(s): q = rz(s - ORE, -32); d = el(q, (0, .020, 0), (.112, .104, .062)); return tira(d, el(q, (0, .020, .060), (.072, .066, .032)), .020), q
def partes(p):
    s = esp(p); o = {}
    o['barriga'] = un(el(p, (0, .410, .000), (.405, .415, .365)), el(p, (0, .760, .015), (.305, .290, .262)), .14)
    cab = el(p, (0, 1.215, .050), (.372, .318, .318)); cab = un(cab, el(s, (.185, 1.110, .175), (.175, .150, .160)), .09)
    fo = un(el(p, (0, 1.108, .335), (.122, .090, .092)), cap(p, (0, 1.10, .22), (0, 1.108, .33), .130, .105), .05); cab = un(cab, fo, .05)
    cab = tira(cab, el(s, (.148, 1.222, .372), (.082, .076, .060)), .05)                                                     # onde os olhos encaixam
    o['cabeca'] = cab; o['orelha'], o['q'] = orelha(s)
    o['braco'] = cap(s, OMB, COT, .128, .108); m = un(cap(s, COT, PUN, .106, .092), el(s, (.410, .528, .412), (.096, .086, .084)), .04)
    for i in range(3): m = un(m, el(s, (.356 + i * .046, .512, .470 - .012 * abs(i - 1)), (.030, .034, .034)), .018)
    o['mao'] = m; l = cap(s, ANCA, PE, .182, .140); pe = el(s, (.335, .172, .540), (.128, .158, .092))
    for i in range(3): pe = un(pe, el(s, (.262 + i * .073, .300 - .016 * abs(i - 1), .560), (.040, .040, .046)), .022)
    o['perna'] = un(l, pe, .05); o['pe'] = pe; o['rabo'] = el(p, (0, .210, -.370), (.095, .090, .085)); return o
def corpo(p):
    o = partes(p); d = un(o['barriga'], o['rabo'], .04); d = un(d, o['perna'], .05); d = un(d, o['cabeca'], .075); d = un(d, o['orelha'], .03); d = un(d, un(o['braco'], o['mao'], .05), .04)
    return np.maximum(d, -p[..., 1] - .002), o
# ---------- malha ----------
H = .0115; lo, hi = V(-.60, -.03, -.50), V(.60, 1.66, .68); N = np.ceil((hi - lo) / H).astype(int); eixos = [lo[i] + np.arange(N[i]) * H for i in range(3)]; campo = np.empty(N, f4)
for i in range(0, N[0], 12): g = np.stack(np.meshgrid(eixos[0][i:i + 12], eixos[1], eixos[2], indexing='ij'), -1).astype(f4); campo[i:i + 12] = corpo(g)[0]
campo = gaussian_filter(campo, .8); v, f, _, _ = marching_cubes(campo, 0, spacing=(H,) * 3); v = (v + lo).astype(f4); f = f.astype(np.uint32)
v.tofile(f'{OBRA}/panda.v'); f.copy(order='C').tofile(f'{OBRA}/panda.f'); json.dump([['panda', ALVO, True]], open(f'{OBRA}/lista.json', 'w')); subprocess.run(['node', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gente_reduz.mjs'), 'pecas', OBRA], check=True)
v = np.fromfile(f'{OBRA}/panda.rv', f4).reshape(-1, 3); f = np.fromfile(f'{OBRA}/panda.rf', np.uint32).reshape(-1, 3); print('malha', len(v), len(f))
def normal(p, e=.006): return (lambda g: g / (np.linalg.norm(g, axis=1, keepdims=True) + 1e-9))(np.stack([corpo(p + e * V(*k))[0] - corpo(p - e * V(*k))[0] for k in np.eye(3)], -1))
n = normal(v).astype(f4); a = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
if np.mean(np.sum(a * n[f[:, 0]], 1) > 0) < .5: f = f[:, ::-1]
# ---------- tinta ----------
hexa = lambda h: np.array([(h >> 16) & 255, (h >> 8) & 255, h & 255], f4) / 255
_, o = corpo(v); s = esp(v); x, y, z = s[:, 0], v[:, 1], v[:, 2]; c = np.repeat(hexa(0xFBF5EA)[None], len(v), 0); PRETO = 0x3A343C
def pinta(cor, t): global c; c = c * (1 - t[:, None]) + hexa(cor) * t[:, None]
pinta(0xEADFCB, sm(.1, -.3, z) * .35); pinta(0xE9DCC6, sm(.25, .05, y) * .5)
membro = np.minimum(o['braco'], o['mao']); pinta(PRETO, sm(.040, .018, membro) * sm(.005, .03, o['barriga'] + .02)); pinta(PRETO, sm(.022, .004, o['perna']) * sm(.0, .16, z + x * .3)); rosto = o['cabeca'] < .03
pinta(PRETO, sm(.085, .045, np.abs(y - .870 + .10 * np.clip(z, 0, .3))) * (o['cabeca'] > .012) * (1 - .0 * x) * sm(.02, .10, x + sm(.12, -.02, z)))                                                # a faixa dos ombros, que dá a volta nas costas
e1, e2 = x - .158, y - 1.215; pinta(PRETO, rosto * sm(1.10, .92, np.hypot((e1 * .82 + e2 * .57) / .082, (-e1 * .57 + e2 * .82) / .115)) * (z > .15))
oq = o['q']; na = o['orelha'] < .014; pinta(PRETO, na * sm(-.085, -.055, oq[:, 1])); dentro = na * sm(1.05, .75, np.hypot(oq[:, 0] / .074, (oq[:, 1] - .020) / .068)) * sm(.2, .6, n[:, 2]); pinta(0x8C6F74, dentro * .75)
pinta(0xF3B7A6, rosto * sm(1.0, .2, np.hypot((x - .262) / .070, (y - 1.085) / .048)) * (z > .15) * .55)                                                                                                # bochecha rosada
sola = (o['pe'] < .012) * sm(.55, .85, n[:, 2]); alm = sm(1.0, .85, np.hypot((x - .335) / .066, (y - .140) / .062)) 
for i in range(3): alm = np.maximum(alm, sm(1.0, .8, np.hypot((x - (.262 + i * .073)) / .024, (y - (.300 - .016 * abs(i - 1))) / .024)))
pinta(0xC99A98, sola * alm)
ao = np.zeros(len(v), f4)
for e in (.03, .06, .11): ao += np.clip(e - corpo(v + n * e)[0], 0, e) / e / 3
c *= (1 - .40 * np.clip(ao * 1.2, 0, 1))[:, None]; lin = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
pelo = np.ones(len(v), f4); pelo *= 1 - .96 * sm(.27, .36, z) * sm(1.20, 1.15, y) * sm(.17, .11, x) * rosto; pelo *= 1 - .8 * dentro; pelo *= 1 - .95 * sola * alm; pelo *= 1 - .5 * sola; pelo *= sm(.0, .022, y); pelo *= sm(.055, .110, np.sqrt((x - .148) ** 2 + (y - 1.222) ** 2 + (z - .320) ** 2))
# ---------- ossos ----------
L = lambda a, k: [float(a[0]) * k, float(a[1]), float(a[2])]; OSSOS = [['quadril', -1, [0, .22, 0]], ['peito', 0, [0, .60, 0]], ['cabeca', 1, [0, .985, .02]]]
for m, k in (('E', 1), ('D', -1)): i = len(OSSOS); OSSOS += [['ore' + m, 2, L(ORE, k)], ['braco' + m, 1, L(OMB, k)], ['mao' + m, i + 1, L(COT, k)], ['perna' + m, 0, L(ANCA, k)]]
I = {q[0]: k for k, q in enumerate(OSSOS)}
W = np.zeros((len(v), len(OSSOS)), f4); p_ = lambda d, k=.04: np.exp(-np.clip(d, -.02, 9) / k); lado = np.where(v[:, 0] >= 0, 0, 1)
bt = sm(.45, .80, y); W[:, 0] = p_(o['barriga'], .05) * (1 - bt); W[:, 1] = p_(o['barriga'], .05) * bt * sm(1.02, .94, y); W[:, 2] = p_(o['cabeca'], .04) * sm(.90, 1.0, y + .2 * np.clip(z - .1, 0, .3))
for part, nome, k in (('orelha', 'ore', .03), ('braco', 'braco', .03), ('mao', 'mao', .03), ('perna', 'perna', .035)):
    w = p_(o[part], k)
    if part == 'orelha': w *= sm(-.09, -.03, oq[:, 1]) * 3
    if part == 'perna': w *= sm(.02, .18, z)
    for j, m in enumerate('ED'): W[:, I[nome + m]] = w * (lado == j)
from scipy.sparse import coo_matrix
e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); A = coo_matrix((np.ones(len(e) * 2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(len(v),) * 2).tocsr(); A.data[:] = 1; gr = np.asarray(A.sum(1))
W /= W.sum(1, keepdims=True)
for _ in range(4): W = .5 * W + .5 * (A @ W) / gr
k = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, k, 1); w /= w.sum(1, keepdims=True); wi = np.round(w * 255).astype(int); wi[:, 0] += 255 - wi.sum(1)
# ---------- arquivo ----------
bs, tam = [], 0
def poe(q):
    global tam
    b = np.ascontiguousarray(q).tobytes(); b += b'\0' * (-len(b) % 4); i = tam; tam += len(b); bs.append(b); return i
h = dict(n=len(v), t=int(f.size), pos=poe(np.round(v / 2.5 * 32767).astype('<i2')), nor=poe(np.round(n * 127).astype('i1')), cor=poe(np.round(np.sqrt(np.clip(lin, 0, 1)) * 255).astype('u1')), pelo=poe(np.round(np.clip(pelo, 0, 1) * 255).astype('u1')), osso=poe(k.astype('u1')), peso=poe(wi.astype('u1')), ind=poe(f.astype('<u2')), ossos=OSSOS)
j = json.dumps(h, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); open(SAI, 'wb').write(struct.pack('<I', len(j)) + j + b''.join(bs)); print('bytes', 4 + len(j) + tam, 'limites', v.min(0).round(2), v.max(0).round(2))
