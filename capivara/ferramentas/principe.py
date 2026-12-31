"""O Príncipe: lulu da Pomerânia de quatro patas. Esculpe por volumes que se fundem, pinta, pesa os ossos e planta as mechas do pelo comprido.
python principe.py esculpe <pasta>  ->  densa.npz (reduz_capi.py reduz)  ->  python principe.py veste <pasta> <saida.bin>
Eixos: y para cima, z para a frente (o focinho). De pé, nas quatro patas."""
import numpy as np, sys, json, struct, os
# (rodar com python -I; precisa de numpy, scipy e scikit-image)
P = sys.argv[2]
f4 = np.float32
def el(q, r): r = np.array(r, f4); k0 = np.linalg.norm(q / r, axis=-1); k1 = np.linalg.norm(q / (r * r), axis=-1) + 1e-6; return k0 * (k0 - 1) / k1
def cap(p, a, b, ra, rb): a, b = np.array(a, f4), np.array(b, f4); t = np.clip(((p - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1); return np.linalg.norm(p - (a + t[..., None] * (b - a)), axis=-1) - (ra + (rb - ra) * t)
def un(a, b, k): x = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - x) + a * x - k * x * (1 - x)
def tira(a, b, k): return -un(-a, b, k)
def giraz(q, a): a = np.radians(a); return np.stack([q[..., 0] * np.cos(a) + q[..., 1] * np.sin(a), -q[..., 0] * np.sin(a) + q[..., 1] * np.cos(a), q[..., 2]], -1)
def girax(q, a): a = np.radians(a); return np.stack([q[..., 0], q[..., 1] * np.cos(a) + q[..., 2] * np.sin(a), -q[..., 1] * np.sin(a) + q[..., 2] * np.cos(a)], -1)
sm = lambda a, b, v: (lambda q: q * q * (3 - 2 * q))(np.clip((v - a) / (b - a), 0, 1))
# medidas do rosto; a variável LULU (json) troca qualquer uma para experimentar outro rosto
K = dict(olho=.0265, ox=.081, oy=1.232, oz=.688, cara=1.0, nariz=.87, ny=1.174, foc=0.0, boca='lingua', lb=.104, ly=1.122, sorri=1.5, ore=.90, orex=.146, orey=1.434, oreg=-17, orep=1.0, juba=1.0, ouro=1.0, risca=1.0, bochecha=1.0, topete=1.0, dentes=1)
K.update(json.loads(os.environ.get('LULU', '{}')))
risco = lambda s, z: K['ly'] + K['sorri'] * s ** 1.80 + .05 * np.clip(.76 - z, 0, .3)      # a linha da boca
OLHO = np.array([K['ox'], K['oy'], K['oz']]); ORE = np.array([K['orex'], K['orey'], .375]); RABO = [[0, .86, -.50], [0, 1.01, -.57], [0, 1.13, -.50], [0, 1.17, -.36]]
FE = [[.135, .64, .17], [.138, .36, .13], [.138, .12, .185]]                       # ombro, cotovelo, punho
TR = [[.140, .60, -.38], [.165, .37, -.26], [.158, .205, -.50], [.155, .07, -.47]]  # quadril, joelho, jarrete, pata
def orelha(m):
    """Orelhinha redonda, em concha, virada para a frente."""
    q = girax(giraz(m - ORE, K['oreg']), -10) / K['ore']; r = np.hypot(q[..., 0] / (.80 + 2.6 * np.clip(-q[..., 1], -.03, .10)), q[..., 1]) - .088
    d = np.hypot(np.maximum(r + .022, 0), np.maximum(np.abs(q[..., 2] + 2.4 * q[..., 0] ** 2 + .9 * q[..., 1] ** 2) - .006, 0)) - .022
    return tira(d, el(q - [0, -.012, .040], [.058, .064, .034]), .014) * K['ore'], q
def campos(p):
    m = np.concatenate([np.abs(p[..., :1]), p[..., 1:]], -1)
    tronco = un(el(p - [0, .64, -.14], [.262, .250, .36]), el(p - [0, .68, .15], [.265, .285, .255]), .12)
    tronco = un(tronco, el(p - [0, .65, -.38], [.250, .260, .21]), .10)
    pescoco = un(cap(p, [0, .80, .18], [0, 1.07, .34], .245, .195), el(p - [0, .88, .22], [.330, .33, .240]), .14)
    cabeca = un(el(p - [0, 1.245, .42], [.222 * K['cara'], .240, .262]), el(m - [.078, 1.135, .52], np.array([.122, .104, .165]) * K['bochecha']), .09)       # crânio e bochecha
    cabeca = un(cabeca, el(m - [.082, 1.338, .560], [.075, .042, .066]), .07)                                              # testa por cima do olho
    foc = un(el(p - [0, K['ly'] + .030, .694 + K['foc']], [.082, .060, .104]), el(m - [.034, K['ly'] + .022, .742 + K['foc']], [.044, .034, .062]), .030)          # focinho curtinho
    foc = un(foc, el(p - [0, K['ny'] - .004, .755 + K['foc']], [.043, .032, .052]), .03)
    y0 = risco(m[..., 0], p[..., 2])                                         # risco da boca, subindo nos cantos
    rosto = un(cabeca, foc, .075); frente = sm(.60, .68, p[..., 2]) * (m[..., 0] < K['lb'] + .02); rosto = np.maximum(rosto, (y0 - .001 - p[..., 1]) * frente - .3 * (1 - frente))
    rosto = tira(rosto, el(m - OLHO - [0, 0, .030], K['olho'] * np.array([.92, .90, .88])), .020)                                            # cova do olho
    boca = np.maximum(np.abs(p[..., 1] - y0) - .0060, el(p - [0, K['ly'] + .009, .690 + K['foc']], [K['lb'], .14, .140])) ; rosto = tira(rosto, boca, .008)
    queixo = un(el(p - [0, K['ly'] - .026, .684 + K['foc']], [.062, .028, .092]), el(p - [0, K['ly'] - .032, .612], [.092, .046, .095]), .045); queixo = np.maximum(queixo, p[..., 1] - y0 + .006)
    ore, _ = orelha(m)
    fre = un(cap(m, *FE[:2], .100, .068), cap(m, *FE[1:], .066, .050), .03); pf = el(m - [.138, .058, .232], [.066, .052, .088])
    for dx in (-.040, -.0135, .0135, .040): pf = un(pf, cap(m, [.138 + dx * .8, .052, .275], [.138 + dx * 1.12, .034, .318 - abs(dx) * .45], .030, .023), .012)
    fre = un(fre, pf, .035)
    tra = un(el(m - [.150, .50, -.34], [.115, .205, .175]), cap(m, TR[1], TR[2], .080, .047), .06); tra = un(tra, cap(m, TR[2], TR[3], .046, .046), .03); pt = el(m - [.155, .052, -.415], [.062, .048, .092])
    for dx in (-.038, -.0128, .0128, .038): pt = un(pt, cap(m, [.155 + dx * .8, .047, -.375], [.155 + dx * 1.1, .032, -.330 - abs(dx) * .4], .028, .022), .012)
    tra = un(tra, pt, .035)
    rabo = cap(p, RABO[0], RABO[1], .062, .058)
    for a, b, ra, rb in zip(RABO[1:-1], RABO[2:], (.058, .050), (.050, .030)): rabo = un(rabo, cap(p, a, b, ra, rb), .02)
    return dict(tronco=tronco, pescoco=pescoco, rosto=rosto, queixo=queixo, ore=ore, fre=fre, tra=tra, rabo=rabo, boca=boca)
def tudo(p, c=None):
    c = c or campos(p); d = un(un(c['tronco'], c['pescoco'], .10), c['rosto'], .07); d = np.minimum(d, un(d, c['queixo'], .004)); d = un(d, c['ore'], .022)
    d = un(d, c['fre'], .045); d = un(d, c['tra'], .05); return un(d, c['rabo'], .05)

if sys.argv[1] == 'esculpe':
    from skimage.measure import marching_cubes
    h = .0092; ax = [np.arange(0, .56, h, f4), np.arange(-.04, 1.66, h, f4), np.arange(-.80, .98, h, f4)]
    D = np.concatenate([tudo(np.stack(np.meshgrid(ax[0][i:i + 4], ax[1], ax[2], indexing='ij'), -1).astype(f4)).astype(f4) for i in range(0, len(ax[0]), 4)])
    D = np.concatenate([D[:0:-1], D]); V, F, _, _ = marching_cubes(D, 0, spacing=(h,) * 3); V += [-(len(ax[0]) - 1) * h, -.04, -.80]
    # só a peça grande: sobras soltas dentro da boca saem
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    n, q = connected_components(coo_matrix((np.ones(len(F) * 2), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), shape=(len(V),) * 2), directed=False); g = np.argmax(np.bincount(q)); ok = q[F[:, 0]] == g
    F = F[ok]; u, F = np.unique(F, return_inverse=True); V = V[u]; F = F.reshape(-1, 3)
    np.savez(P + '/densa.npz', v=V.astype(f4), f=F.astype('i4')); print('densa', len(V), len(F), V.min(0), V.max(0)); sys.exit()

# ---------- veste: cor, pelo, ossos e mechas ----------
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix, diags
d = np.load(P + '/reduzida.npz'); V = d['v'].astype(float); F = d['f']
def normal(p, e=2e-3): g = np.stack([tudo(p + np.eye(3)[i] * e) - tudo(p - np.eye(3)[i] * e) for i in range(3)], 1); return g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)
H = lambda q: np.array([int(q[i:i + 2], 16) for i in (0, 2, 4)]) / 255
def pinta(p, n, labio=1):
    """Cor de cada ponto, medida nas fotos dele: branco morno, caramelo nas orelhas e ao lado dos olhos, juba com creme."""
    c = campos(p); x, y, z = p.T; s = np.abs(x); m = np.c_[s, y, z]; C = np.tile(H('f2f1e8'), (len(p), 1)); B = [C]
    def mix(cor, w): B[0] = B[0] * (1 - w[:, None]) + H(cor) * w[:, None]
    mix('e4ddce', sm(.35, -.25, n[:, 1]) * .55)                                                    # por baixo, mais sombra morna
    # juba: mechas douradas misturadas com as claras, mais fortes ao lado do rosto
    veio = .5 + .5 * np.sin(s * 23 + y * 31 + np.sin(z * 17 + y * 9) * 2.2)
    mix('e6dcc6', np.exp(-(((s - .30) / .17) ** 2 + ((y - 1.02) / .22) ** 2 + ((z - .22) / .26) ** 2)) * np.clip((.35 + .45 * veio) * K['ouro'], 0, 1))
    mix('d3bd96', np.exp(-(((s - .21) / .10) ** 2 + ((y - 1.13) / .13) ** 2 + ((z - .36) / .13) ** 2)) * np.clip((.40 + .50 * veio) * K['ouro'], 0, 1))
    lado = np.exp(-(((s - .185) / .078) ** 2 + ((y - 1.345) / .115) ** 2)) * sm(.10, .34, z); mix('dcc7a5', np.clip(lado * 1.25 * K['ouro'], 0, .86))      # mancha que desce da orelha ao lado do olho
    mix('d6bd98', np.exp(-(((s - .165) / .065) ** 2 + ((y - 1.405) / .07) ** 2)) * sm(.2, .36, z) * .75)
    mix('d7bd9a', sm(.050, .0, c['ore']) * sm(1.38, 1.46, y) * .92)                               # orelhas
    mix('f9f9f0', sm(.128, .030, (s + .010 * np.sin(y * 31)) / K['risca']) * sm(1.20, 1.30, y) * sm(.30, .50, z))                                                  # risca branca da testa
    mix('f8f7ec', sm(.75, .66, np.abs(y - 1.14) / .16 + s * 2.2) * sm(.52, .62, z))
    q = orelha(m)[1]; mix('dcbfa8', sm(1.05, .55, np.hypot(q[:, 0] / .056, (q[:, 1] + .012) / .062)) * (q[:, 2] > -.004) * (c['ore'] < .02) * .40); mix('efe6d6', sm(.30, -.55, (q[:, 1] + .02) / .090) * sm(.030, .0, c['ore']) * (q[:, 2] > -.02) * .85)     # dentro da orelha, com pelo creme na base
    e = np.linalg.norm((m - OLHO) / [1, 1.02, 1.3], axis=1); mix('c3a48f', sm(.050, .030, e) * sm(.52, .60, z) * .55); mix('96705f', np.exp(-(((s - .070) / .016) ** 2 + ((y - 1.216) / .018) ** 2)) * sm(.62, .68, z) * .85); mix('4f362d', sm(.034, .027, e) * sm(.52, .60, z))           # rímel natural
    mix('e2d5c4', np.exp(-(((s - .052) / .030) ** 2 + ((y - 1.185) / .035) ** 2)) * sm(.66, .72, z) * .35)
    lab = np.abs(y - risco(s, z)); per = labio * sm(.60, .66, z + s * .45) * sm(.118, .102, s); mix('b89a86', sm(.030, .012, lab) * per * .45)
    mix('8a6a5c', np.exp(-((s / .016) ** 2)) * sm(K['ly'] + .004, K['ly'] + .012, y) * sm(1.17, 1.15, y) * sm(.77, .80, z - K['foc']) * .75); mix('5e4238', np.exp(-((s / .006) ** 2)) * sm(K['ly'] + .004, K['ly'] + .012, y) * sm(1.17, 1.15, y) * sm(.77, .80, z - K['foc']) * .7)
    return np.clip(B[0], 0, 1), c
def sombra(p, n):
    oc = np.zeros(len(p))
    for q, pz in ((.02, .25), (.05, .30), (.10, .27), (.17, .18)): oc += pz * np.clip(tudo(p + n * q) / q, 0, 1)
    return np.clip(oc, 0, 1)
N = normal(V); C, c = pinta(V, N); oc = sombra(V, N); claro = sm(1.18, 1.06, V[:, 1]) * sm(.72, .60, V[:, 2]); C = C * (1 - (1 - (.66 + .34 * sm(.2, .92, oc))) * (1 - .8 * claro))[:, None]
x, y, z = V.T; s = np.abs(x); m = np.c_[s, y, z]
# pelo curto: quase nada no focinho, na boca e em volta do olho
curto = .055 * np.ones(len(V)); frente = sm(.40, .60, z) * sm(1.0, 1.06, y); curto = curto * (1 - frente) + .024 * frente
curto = curto * (1 - sm(.63, .71, z) * sm(.95, 1.0, y)) + .0075 * sm(.63, .71, z) * sm(.95, 1.0, y); curto[c['ore'] < .015] = .016; pata = sm(.24, .10, y); curto = curto * (1 - pata) + .020 * pata
e = np.linalg.norm((m - OLHO) / [1, 1.02, 1.3], axis=1); curto *= sm(.029, .052, e); lab = np.abs(y - risco(s, z)); curto *= 1 - (1 - sm(.014, .046, lab)) * (z > .56) * (s < .122); curto *= sm(.0, .012, c['boca']); q = orelha(m)[1]; curto *= 1 - .9 * sm(1.0, .6, np.hypot(q[:, 0] / .056, (q[:, 1] + .012) / .062)) * (q[:, 2] > -.004) * (c['ore'] < .02)
curto *= sm(.0, .035, np.hypot(x / 1.0, (y - K['ny'] - .003) / .8) + 9 * (z < .775 + K['foc']))  # debaixo do nariz

# ---------- para onde o pelo deita ----------
def rumo(p, n):
    x, y, z = p.T; lado = np.sign(x) * np.clip(np.abs(x) / .12, 0, 1); D = np.zeros_like(p)
    # rosto: do nariz para trás; juba: abre em volta da cara e cai; corpo: para trás e para baixo; rabo: abre em leque
    face = p - [0, 1.15, .86]; face = face / np.linalg.norm(face, axis=1, keepdims=True); face[:, 2] = -np.abs(face[:, 2]) - .45; face[:, 1] -= .45 * sm(1.30, 1.18, y)
    raio = np.c_[x, y - 1.10, np.zeros(len(p))]; raio /= np.linalg.norm(raio, axis=1, keepdims=True) + 1e-6; alto = sm(1.06, 1.24, y)[:, None]; juba = (raio * [.62, .55, 0] + [0, -.92, -.24]) * (1 - alto) + (raio * [1.0, .30, 0] + [0, -.50, -.42]) * alto
    corpo = np.c_[lado * .25, -.55 + 0 * x, -.80 + 0 * x]; saia = np.c_[lado * .22, -1 + 0 * x, -.35 + 0 * x]
    wf = sm(.44, .60, z) * sm(1.0, 1.08, y); wj = np.clip(sm(-.10, .16, z) * sm(.62, .80, y), 0, 1); ws = sm(.62, .42, y)
    D = corpo * (1 - ws[:, None]) + saia * ws[:, None]; D = D * (1 - wj[:, None]) + juba * wj[:, None]; D = D * (1 - wf[:, None]) + face * wf[:, None]
    t = campos(p)['rabo'] < .03; r = np.array(RABO); k = np.argmin(np.linalg.norm(p[:, None] - r[None], axis=2), 1); eixo = np.gradient(r, axis=0)[k]; eixo /= np.linalg.norm(eixo, axis=1, keepdims=True); fora = p - r[k]; fora -= (fora * eixo).sum(1, keepdims=True) * eixo; fora /= np.linalg.norm(fora, axis=1, keepdims=True) + 1e-6
    D[t] = (eixo * .75 + fora * .75)[t]
    D -= (D * n).sum(1, keepdims=True) * n; return D / np.maximum(np.linalg.norm(D, axis=1, keepdims=True), 1e-6)
R = rumo(V, N)

# ---------- ossos ----------
OSSOS = [('quadril', -1, [0, .66, -.36]), ('coluna', 0, [0, .70, -.08]), ('peito', 1, [0, .72, .14]), ('pescoco', 2, [0, .90, .22]), ('cabeca', 3, [0, 1.08, .36]), ('queixo', 4, [0, K['ly'] + .024, .575])]
OSSOS += [('oreE', 4, [.170, 1.36, .37]), ('oreD', 4, [-.170, 1.36, .37])]
esp = lambda a: [[a[0], a[1], a[2]], [-a[0], a[1], a[2]]]
for i, (nome, pai) in enumerate((('ombro', (2, 2)), ('cotovelo', (8, 9)), ('punho', (10, 11)))): OSSOS += [(nome + 'E', pai[0], esp(FE[i])[0]), (nome + 'D', pai[1], esp(FE[i])[1])]
for i, (nome, pai) in enumerate((('coxa', (0, 0)), ('joelho', (14, 15)), ('jarrete', (16, 17)), ('pata', (18, 19)))): OSSOS += [(nome + 'E', pai[0], esp(TR[i])[0]), (nome + 'D', pai[1], esp(TR[i])[1])]
OSSOS += [('rabo1', 0, RABO[0]), ('rabo2', 22, RABO[1]), ('rabo3', 23, RABO[2])]
def seg(p, a, b, r): return np.maximum(cap(p, a, b, r, r), 0)
def pesos(p):
    x, y, z = p.T; W = np.zeros((len(p), 25)); c = campos(p); L = [(0, [0, .66, -.46], [0, .67, -.26], .235), (1, [0, .68, -.18], [0, .69, .0], .235), (2, [0, .70, .08], [0, .72, .22], .26), (3, [0, .88, .24], [0, 1.00, .32], .225), (4, [0, 1.20, .42], [0, 1.16, .74], .22)]
    for i, a, b, r in L: W[:, i] = 1 / (seg(p, a, b, r) + .022) ** 3
    W[:, 4] *= sm(.92, 1.04, y + .25 * (z - .3)); W[:, 3] *= sm(.70, .86, y); W[:, 2] *= sm(1.08, .92, y)
    W /= W.sum(1, keepdims=True)
    def pega(i, w): W[:] = W * (1 - w[:, None]); W[:, i] += w
    s = np.abs(x); pega(5, sm(.002, -.004, y - risco(s, z)) * sm(K['lb'] + .022, .036, s) * sm(.545, .625, z) * sm(K['ly'] - .150, K['ly'] - .070, y))
    for i, l in ((6, x > 0), (7, x < 0)): pega(i, sm(.022, -.004, c['ore']) * sm(1.35, 1.42, y) * l)
    for l, base in ((1, 0), (-1, 1)):
        q = p * [l, 1, 1]; lad = sm(.0, .05, q[:, 0]); d = np.stack([cap(q, FE[0], FE[1], .08, .06), cap(q, FE[1], FE[2], .055, .05), cap(q, FE[2], [.138, .05, .27], .05, .05)], 1); w = np.exp(-np.clip(d - d.min(1, keepdims=True), 0, 9) / .018); w /= w.sum(1, keepdims=True); t = sm(.035, -.02, c['fre']) * sm(.64, .48, y) * lad * (z > -.05)
        W[:] = W * (1 - t[:, None]); W[:, [8 + base, 10 + base, 12 + base]] += w * t[:, None]
        d = np.stack([cap(q, TR[0], TR[1], .14, .10), cap(q, TR[1], TR[2], .075, .048), cap(q, TR[2], TR[3], .046, .046), cap(q, TR[3], [.155, .045, -.38], .045, .045)], 1); w = np.exp(-np.clip(d - d.min(1, keepdims=True), 0, 9) / .020); w /= w.sum(1, keepdims=True); t = sm(.045, -.02, c['tra']) * sm(.68, .52, y) * lad * (z < -.05)
        W[:] = W * (1 - t[:, None]); W[:, [14 + base, 16 + base, 18 + base, 20 + base]] += w * t[:, None]
    d = np.stack([cap(p, RABO[0], RABO[1], .05, .05), cap(p, RABO[1], RABO[2], .05, .05), cap(p, RABO[2], RABO[3], .04, .03)], 1); w = np.exp(-(d - d.min(1, keepdims=True)) / .02); w /= w.sum(1, keepdims=True); t = sm(.03, -.015, c['rabo']) * sm(-.44, -.50, z); W[:] = W * (1 - t[:, None]); W[:, 22:25] += w * t[:, None]
    return W / W.sum(1, keepdims=True)
W = pesos(V)
# espalha os pesos pela malha, menos na boca, na orelha e nos dedos
E = np.r_[F[:, :2], F[:, 1:], F[:, [2, 0]]]; A = coo_matrix((np.ones(len(E) * 2), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(len(V),) * 2).tocsr(); A.data[:] = 1; A = diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A; solto = 1 - np.clip(sm(.56, .62, z) * sm(.98, 1.0, y), 0, 1)
for _ in range(5): W = W * (1 - .5 * solto[:, None]) + (A @ W) * (.5 * solto[:, None])

# ---------- mechas do pelo comprido ----------
def compr(p, c):
    x, y, z = p.T; s = np.abs(x); L = .33 + 0 * x                                                   # costas e lados
    L = np.maximum(L, .50 * np.exp(-(((y - 1.00) / .27) ** 2 + ((z - .20) / .24) ** 2)))                # juba
    L = np.maximum(L, .44 * np.exp(-(((y - .82) / .22) ** 2 + ((z - .38) / .18) ** 2)))                # peitoral
    L = np.maximum(L, .36 * np.exp(-(((y - .58) / .24) ** 2 + ((z + .50) / .16) ** 2)))                # culote
    L = np.maximum(L, .34 * np.exp(-(((y - .50) / .16) ** 2)) * (np.abs(z) < .40)); L = np.where(c['rabo'] < .02, .62, L * (1 + (K['juba'] - 1) * sm(.72, .92, y)))
    cab = sm(1.04, 1.16, y) * sm(.12, .3, z); L = L * (1 - cab) + np.maximum(.45 * K['juba'] * sm(.62, .30, z), .050 + .11 * sm(.10, .20, np.hypot(x, y - 1.205))) * sm(.70, .60, z) * cab                            # a cara é de pelo curto
    topo = sm(1.30, 1.38, y) * sm(.30, .38, z); L = L * (1 - topo) + .072 * topo; tufo = sm(.075, .025, c['ore']) * sm(1.34, 1.40, y); L = L * (1 - tufo) + .125 * K['orep'] * tufo; nuca = sm(1.24, 1.36, y) * sm(.42, .30, z) * (c['ore'] > .03); L = L * (1 - nuca) + .17 * K['topete'] * nuca; q = orelha(np.c_[s, y, z])[1]; L = np.where(c['ore'] < .014, (.046 * K['orep']) + .115 * K['orep'] * sm(.05, -.80, q[:, 1] / .090), L); perna = sm(.40, .28, y); atras = np.where(z > -.1, sm(.17, .08, z), sm(-.42, -.52, z)); L = L * (1 - perna) + perna * .17 * atras * sm(.06, .16, y)
    e = np.linalg.norm((np.c_[s, y, z] - OLHO), axis=1); L = L * (1 - sm(.62, .68, z) * sm(.13, .08, s) * sm(1.16, 1.10, y) * sm(1.00, 1.03, y)); return L * sm(.062, .15, e)
rng = np.random.default_rng(7); tri = V[F]; ar = np.linalg.norm(np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]), axis=1); k = rng.choice(len(F), 120000, p=ar / ar.sum()); u = rng.random((120000, 2)); u = np.where(u.sum(1, keepdims=True) > 1, 1 - u, u); pt = tri[k, 0] + u[:, :1] * (tri[k, 1] - tri[k, 0]) + u[:, 1:] * (tri[k, 2] - tri[k, 0])
cp = campos(pt); L = compr(pt, cp); ok = (L > .045) & (cp['boca'] > .03); pt, L = pt[ok], L[ok]
# em rodadas, das mais espalhadas para as mais juntas: as primeiras já cobrem o corpo todo (celular simples usa só elas)
arv = cKDTree(pt); fica = []; junto = np.where(L < .12, .62, np.where((pt[:, 1] > 1.10) & (pt[:, 2] > 0), .74, 1))
for r in (.105, .074, .052, .038, .029, .0235, .0195):
    livre = np.ones(len(pt), bool) if not fica else cKDTree(pt[fica]).query(pt)[0] > r * junto
    for i in range(len(pt)):
        if livre[i]: fica.append(i); livre[arv.query_ball_point(pt[i], r * junto[i])] = False
    print('mechas ate', r, len(fica))
pt, L = pt[fica], L[fica]; n = normal(pt, 6e-3); dr = rumo(pt, n); dr = dr + rng.normal(0, .20, dr.shape); dr -= (dr * n).sum(1, keepdims=True) * n; dr /= np.linalg.norm(dr, axis=1, keepdims=True); cor, cp = pinta(pt, n, 0); som_ = sombra(pt, n)
x, y, z = pt.T; s = np.abs(x)
# pontas mais claras e quentes que a raiz; nos lados da juba, meio creme e ponta quase rosada, como na foto
cor = cor * (.94 + .06 * sm(.1, .8, som_))[:, None] * (1 + (rng.random((len(pt), 1)) - .5) * .07)
ergue = .44 + .20 * np.exp(-(((y - 1.0) / .22) ** 2 + ((z - .22) / .26) ** 2)); coroa = sm(1.02, 1.12, y) * sm(.62, .50, z) * sm(.12, .20, np.hypot(x, y - 1.205)); ergue = ergue * (1 - coroa) + .42 * coroa; ergue = np.where(cp['rabo'] < .02, .72, ergue); ergue = np.where(cp['ore'] < .012, .5, ergue); ergue *= 1 - .45 * sm(.40, .28, y)
colar = np.exp(-(((y - 1.12) / .20) ** 2)) * sm(.50, .38, z) * sm(-.10, .06, z); ergue = np.maximum(ergue, .74 * colar)
solto = (rng.random(len(pt)) < .13) * np.maximum(coroa * sm(1.16, 1.26, y), sm(.075, .02, cp['ore']) * sm(1.34, 1.40, y)); ergue = np.clip(ergue + .22 * solto, 0, 1); L = np.minimum(L * (1 + .30 * solto), .69)
cai = np.where(cp['rabo'] < .02, .08, .34 - .10 * np.maximum(coroa, colar)); larg = np.clip(L * .19, .020, .070) * (1 - .42 * sm(1.06, 1.18, y) * (z > 0)) * (1 - .55 * solto)
PW = pesos(pt); # a mecha segue o osso de onde nasce
for k_ in range(3): PW = (PW + W[cKDTree(V).query(pt)[1]]) / 2
lin = lambda c_: np.where(c_ <= .04045, c_ / 12.92, ((c_ + .055) / 1.055) ** 2.4)
def quatro(w): k = np.argsort(-w, 1)[:, :4]; q = np.take_along_axis(w, k, 1); q = q / q.sum(1, keepdims=True); return k.astype('u1'), np.round(q * 255).astype('u1')
i16 = lambda a, e: np.clip(np.round(a / e * 32767), -32767, 32767).astype('<i2')
ko, kw = quatro(W); mo, mw = quatro(PW); acaso = rng.random((len(pt), 4))
partes = dict(pos=i16(V, 2), nor=i16(N, 1), cor=np.round(np.sqrt(np.clip(lin(C), 0, 1)) * 255).astype('u1'), pelo=np.round(curto / .064 * 255).astype('u1'), rumo=i16(R, 1), osso=ko, peso=kw, ind=F.astype('<u2') if len(V) < 65536 else F.astype('<u4'),
    mpos=i16(pt, 2), mnor=i16(n, 1), mrumo=i16(dr, 1), mcor=np.round(np.sqrt(np.clip(lin(cor), 0, 1)) * 255).astype('u1'), mtam=np.round(np.c_[L / .7, larg / .1, ergue, cai] * 255).astype('u1'), macaso=np.round(acaso * 255).astype('u1'), mosso=mo, mpeso=mw)
h = dict(rosto=K, ossos=[[a, b, c_] for a, b, c_ in OSSOS], partes={}); o = 0; bs = []
for k_, a in partes.items(): b = a.tobytes(); b += b'\0' * (-len(b) % 4); h['partes'][k_] = [o, int(a.size), a.dtype.str[1:]]; o += len(b); bs.append(b)
j = json.dumps(h).encode(); j += b' ' * (-len(j) % 4); open(sys.argv[3], 'wb').write(struct.pack('<I', len(j)) + j + b''.join(bs)); print(len(V), 'pontos', len(F), 'faces', len(pt), 'mechas', o, 'bytes')
