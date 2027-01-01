"""A canguru da Austrália (capítulo 9 do Príncipe). Esculpe por volumes que se fundem, reduz, pinta, pesa os ossos e guarda num arquivo só.
uso: python -I ferramentas/canguru.py <pasta de obra> public/principe/canguru.bin [triângulos]     (numpy, scipy, scikit-image e o node com o meshoptimizer do projeto)
Eixos: y para cima, z para a frente (o focinho). De pé, com 2,1 de altura até a ponta das orelhas. O filhote usa a mesma malha, com a cabeça maior."""
import numpy as np, sys, os, json, struct, subprocess
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter, map_coordinates
OBRA, SAI = sys.argv[1:3]; ALVO = int(sys.argv[3]) if len(sys.argv) > 3 else 6400; os.makedirs(OBRA, exist_ok=True); f4 = np.float32; V = lambda *a: np.array(a, f4)
sm = lambda a, b, v: (lambda q: q * q * (3 - 2 * q))(np.clip((v - a) / (b - a), 0, 1))
def un(a, b, k): x = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - x) + a * x - k * x * (1 - x)
def tira(a, b, k): return -un(-a, b, k)
def el(p, c, r): q = p - V(*c); r = V(*r); k0 = np.linalg.norm(q / r, axis=-1); k1 = np.linalg.norm(q / (r * r), axis=-1) + 1e-6; return k0 * (k0 - 1) / k1
def cap(p, a, b, ra, rb): a, b = V(*a), V(*b); d = b - a; t = np.clip(((p - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(p - (a + t[..., None] * d), axis=-1) - (ra + (rb - ra) * t)
def rx(q, g): c, s = np.cos(np.radians(g)), np.sin(np.radians(g)); return np.stack([q[..., 0], q[..., 1] * c + q[..., 2] * s, -q[..., 1] * s + q[..., 2] * c], -1)
def rz(q, g): c, s = np.cos(np.radians(g)), np.sin(np.radians(g)); return np.stack([q[..., 0] * c + q[..., 1] * s, -q[..., 0] * s + q[..., 1] * c, q[..., 2]], -1)
esp = lambda p: np.stack([np.abs(p[..., 0]), p[..., 1], p[..., 2]], -1)
# ---------- medidas ----------
OMB, COT, PUN = (.185, 1.105, .075), (.262, .930, .150), (.205, .842, .335)
QUA, JOE, TOR = (.235, .590, -.060), (.315, .375, .165), (.275, .118, -.165)
RABO = [(0, .46, -.34), (0, .25, -.66), (0, .125, -.98), (0, .085, -1.28), (0, .10, -1.55)]; GROSSO = [.190, .135, .098, .072, .046]
ORE = V(.128, 1.760, .010)
def orelha(s): q = rx(rz(s - ORE, -17), -6); d = el(q, (0, .165, 0), (.088, .235, .050)); return tira(d, el(q, (0, .165, .052), (.056, .190, .040)), .016), q
def rabo(p):
    d = cap(p, RABO[0], RABO[1], GROSSO[0], GROSSO[1])
    for i in range(1, 4): d = un(d, cap(p, RABO[i], RABO[i + 1], GROSSO[i], GROSSO[i + 1]), .03)
    return d
def partes(p):
    s = esp(p); o = {}
    o['quadril'] = un(el(p, (0, .575, -.110), (.300, .345, .330)), el(p, (0, .700, .050), (.265, .330, .262)), .12)
    o['peito'] = un(el(p, (0, 1.060, .030), (.200, .250, .188)), cap(p, (0, 1.16, .02), (0, 1.36, .055), .142, .125), .09)
    cab = un(el(p, (0, 1.580, .055), (.246, .232, .250)), cap(p, (0, 1.545, .180), (0, 1.472, .430), .158, .100), .10)
    cab = un(cab, el(s, (.105, 1.490, .225), (.100, .090, .125)), .06); cab = un(cab, el(p, (0, 1.408, .330), (.088, .058, .120)), .05)
    cab = tira(cab, el(s, (.222, 1.610, .275), (.072, .082, .090)), .05); cab = tira(cab, cap(s, (.0, 1.432, .535), (.088, 1.446, .400), .0085, .0085), .014)
    o['cabeca'] = cab; o['orelha'], o['q'] = orelha(s)
    o['braco'] = cap(s, OMB, COT, .092, .064); mao = un(el(s, (.196, .812, .385), (.050, .045, .066)), cap(s, (.168, .815, .400), (.158, .795, .440), .020, .016), .02)
    for i in range(3): mao = un(mao, cap(s, (.178 + i * .020, .800, .425), (.174 + i * .023, .775, .470 - .006 * abs(i - 1)), .019, .014), .012)
    o['mao'] = un(cap(s, COT, PUN, .062, .046), mao, .03)
    o['coxa'] = un(cap(s, QUA, JOE, .258, .150), el(s, (.262, .520, .020), (.150, .225, .240)), .09)
    o['canela'] = cap(s, JOE, TOR, .118, .072)
    pe = un(cap(s, (.275, .078, -.175), (.290, .058, .330), .080, .060), el(s, (.290, .055, .360), (.078, .052, .125)), .04)
    for a, z in ((-.038, .445), (.012, .475), (.050, .430)): pe = un(pe, cap(s, (.290 + a * .8, .048, .380), (.290 + a, .040, z), .040, .031), .014)
    o['pe'] = pe; o['rabo'] = rabo(p); return o
def bolsa(p): return el(p, (0, .600, .225), (.236, .215, .168))
def corpo(p):
    o = partes(p); d = un(o['quadril'], o['peito'], .16); d = un(d, o['rabo'], .12); d = un(d, o['coxa'], .055); d = un(d, o['canela'], .035); d = un(d, o['pe'], .035)
    b = bolsa(p); d = un(d, b, .035); d = tira(d, el(p, (0, .860, .300), (.172, .165, .088)), .018)                      # a bolsa, aberta em cima
    d = un(d, o['cabeca'], .07); d = un(d, o['orelha'], .025); d = un(d, un(o['braco'], o['mao'], .03), .035)
    return np.maximum(d, -p[..., 1] - .002), o
# ---------- malha ----------
H = .0105; lo, hi = V(-.53, -.03, -1.66), V(.53, 2.19, .60); N = np.ceil((hi - lo) / H).astype(int); eixos = [lo[i] + np.arange(N[i]) * H for i in range(3)]; campo = np.empty(N, f4)
for i in range(0, N[0], 12): g = np.stack(np.meshgrid(eixos[0][i:i + 12], eixos[1], eixos[2], indexing='ij'), -1).astype(f4); campo[i:i + 12] = corpo(g)[0]
campo = gaussian_filter(campo, .8); v, f, _, _ = marching_cubes(campo, 0, spacing=(H,) * 3); v = (v + lo).astype(f4); f = f[:, ::-1].astype(np.uint32) if False else f.astype(np.uint32)
v.tofile(f'{OBRA}/canguru.v'); f.copy(order='C').tofile(f'{OBRA}/canguru.f'); json.dump([['canguru', ALVO, True]], open(f'{OBRA}/lista.json', 'w')); subprocess.run(['node', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gente_reduz.mjs'), 'pecas', OBRA], check=True)
v = np.fromfile(f'{OBRA}/canguru.rv', f4).reshape(-1, 3); f = np.fromfile(f'{OBRA}/canguru.rf', np.uint32).reshape(-1, 3); print('malha', len(v), len(f))
def normal(p, e=.006): return (lambda g: g / (np.linalg.norm(g, axis=1, keepdims=True) + 1e-9))(np.stack([corpo(p + e * V(*k))[0] - corpo(p - e * V(*k))[0] for k in np.eye(3)], -1))
n = normal(v).astype(f4); a = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
if np.mean(np.sum(a * n[f[:, 0]], 1) > 0) < .5: f = f[:, ::-1]
# ---------- tinta ----------
hexa = lambda h: np.array([(h >> 16) & 255, (h >> 8) & 255, h & 255], f4) / 255
_, o = corpo(v); s = esp(v); x, y, z = s[:, 0], v[:, 1], v[:, 2]; c = np.repeat(hexa(0xC07A49)[None], len(v), 0)
def pinta(cor, t): global c; c = c * (1 - t[:, None]) + hexa(cor) * t[:, None]
pinta(0xA9633A, sm(.1, -.25, z) * sm(.55, 1.0, y) * .55); pinta(0xD08C58, sm(.35, .05, y) * sm(-.3, -.1, z) * .3)
frente = np.clip(n[:, 2], 0, 1)
pinta(0xF6E3CB, sm(.235, .150, x + .05 * sm(.9, 1.2, y)) * sm(.10, .55, frente) * sm(1.42, 1.30, y) * sm(.24, .34, y) * (o['coxa'] > .004) * (o['rabo'] > .02))  # barriga e peito
pinta(0xF6E3CB, sm(.010, -.006, bolsa(v)) * (z > .18) * (o['coxa'] > .002)); pinta(0xD9AE86, sm(.030, .004, np.abs(el(v, (0, .80, .30), (.172, .05, .115)))) * (z > .22) * (y > .74) * .7)   # a beirada da bolsa
pinta(0x9C705C, (el(v, (0, .860, .300), (.172, .165, .088)) < .016) * sm(.875, .80, y) * (z > .14) * sm(.19, .13, x) * .75)
c_rosto = (o['cabeca'] < .03); pinta(0xF6E3CB, c_rosto * sm(1.505, 1.440, y - .18 * np.clip(z - .2, 0, 1)) * sm(.08, .2, z)); pinta(0xF6E3CB, c_rosto * sm(1.0, .72, np.hypot((x - .165) / .100, (y - 1.505) / .045)) * sm(.15, .22, z) * .9)   # queixo e a risca da bochecha
pinta(0xF9EAD6, c_rosto * sm(1.0, .75, np.hypot((x - .150) / .058, (y - 1.708) / .030)) * sm(.1, .2, z) * .75)                                             # sobrancelha clara
pinta(0x8A4B2D, c_rosto * sm(.34, .47, z) * sm(1.47, 1.53, y) * .55)
oq = o['q']; na = o['orelha'] < .012; dentro = na * sm(1.05, .80, np.hypot(oq[:, 0] / .064, (oq[:, 1] - .165) / .195)) * sm(.1, .5, n[:, 2]); pinta(0xF3B9A4, dentro); pinta(0x7B4630, na * (1 - dentro) * sm(.30, .40, oq[:, 1]) * .85)
pinta(0x6E4230, (o['mao'] < .01) * sm(.300, .385, z) * sm(.88, .84, y)); pinta(0x6E4230, (o['pe'] < .012) * sm(.10, .36, z) * .92); pinta(0x6E4230, sm(-1.05, -1.5, z) * .8)
ao = np.zeros(len(v), f4)
for e in (.03, .06, .11): ao += np.clip(e - corpo(v + n * e)[0], 0, e) / e / 3
c *= (1 - .42 * np.clip(ao * 1.25, 0, 1))[:, None]; lin = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
pelo = np.ones(len(v), f4) * .8; pelo[x > .0] *= 1; pelo *= 1 - .75 * sm(.30, .44, z) * c_rosto; pelo *= 1 - .9 * dentro; pelo *= 1 - .7 * (o['pe'] < .012) * sm(.1, .3, z); pelo *= 1 - .7 * (o['mao'] < .01) * sm(.3, .38, z); pelo *= 1 + .25 * sm(.25, .1, x) * sm(.5, 1, frente) * sm(.9, 1.1, y) * (y < 1.3)
pelo *= sm(.0, .022, y); rosto_olho = np.hypot(np.hypot((x - .178) / 1, y - 1.605), z - .250); pelo *= sm(.060, .115, rosto_olho)
# ---------- ossos: cada ponto segue a parte mais perto dele ----------
L = lambda a, k: [float(a[0]) * k, float(a[1]), float(a[2])]; OSSOS = [['quadril', -1, [0, .60, -.06]], ['peito', 0, [0, .86, .0]], ['cabeca', 1, [0, 1.38, .05]]]
for m, k in (('E', 1), ('D', -1)): i = len(OSSOS); OSSOS += [['ore' + m, 2, L(ORE, k)], ['braco' + m, 1, L(OMB, k)], ['mao' + m, i + 1, L(COT, k)], ['coxa' + m, 0, L(QUA, k)], ['canela' + m, i + 3, L(JOE, k)], ['pe' + m, i + 4, L(TOR, k)]]
i = len(OSSOS); OSSOS += [['rabo1', 0, list(RABO[0])], ['rabo2', i, list(RABO[1])], ['rabo3', i + 1, list(RABO[2])]]; I = {q[0]: k for k, q in enumerate(OSSOS)}
W = np.zeros((len(v), len(OSSOS)), f4); K = .040; p_ = lambda d, k=K: np.exp(-np.clip(d, -.02, 9) / k); lado = np.where(v[:, 0] >= 0, 0, 1)
bt = sm(.72, 1.02, y); base = p_(np.minimum(o['quadril'], o['peito']), .05); W[:, 0] = base * (1 - bt); cabw = sm(1.24, 1.44, y + .15 * np.clip(z, 0, .3)); W[:, 1] = base * bt * (1 - cabw); W[:, 2] = p_(np.minimum(o['cabeca'], o['peito'])) * cabw
for part, nome, k in (('orelha', 'ore', .03), ('braco', 'braco', .03), ('mao', 'mao', .03), ('coxa', 'coxa', .05), ('canela', 'canela', .035), ('pe', 'pe', .03)):
    w = p_(o[part], k); 
    if part == 'orelha': w *= sm(-.02, .05, oq[:, 1]) * 4; W[:, 2] *= 1 - sm(.02, .07, oq[:, 1]) * na
    if part == 'coxa': w *= 1.3 * sm(.10, .20, x) * sm(.90, .70, y)
    if part == 'canela': w *= 1.2
    for j, m in enumerate('ED'): W[:, I[nome + m]] = w * (lado == j)
r = p_(o['rabo'], .04) * sm(-.22, -.42, z); t1, t2 = sm(-.50, -.80, z), sm(-.86, -1.12, z); W[:, I['rabo1']] = r * (1 - t1) * 1.5; W[:, I['rabo2']] = r * t1 * (1 - t2) * 1.5; W[:, I['rabo3']] = r * t2 * 1.5; W[:, 0] *= 1 - sm(-.42, -.62, z)
na_bolsa = sm(.02, -.01, bolsa(v)) * (z > .2); 
for m in 'ED': W[:, I['coxa' + m]] *= 1 - na_bolsa
viz = [[] for _ in v]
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
