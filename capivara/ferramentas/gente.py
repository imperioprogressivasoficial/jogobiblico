"""A gente da história do Príncipe: Leleco, Tom e Crisinhe. Esculpe cada peça por volumes que se fundem, reduz, pinta, pesa os ossos e guarda tudo numa malha só.
uso: python -I ferramentas/gente.py <pasta de obra> <pasta de saída> leleco tom crisinhe     (precisa de numpy, scipy, scikit-image e do node com o meshoptimizer do projeto)
Eixos: y para cima, z para a frente (o rosto), x para a esquerda do boneco. Em pé, com uns 2,1 de altura e os braços um pouco abertos."""
import numpy as np, sys, json, struct, os, subprocess, time
from scipy.ndimage import map_coordinates, gaussian_filter
from skimage.measure import marching_cubes
f4 = np.float32
sm = lambda a, b, v: (lambda q: q * q * (3 - 2 * q))(np.clip((v - a) / (b - a), 0, 1))
V3 = lambda *a: np.array(a, f4)
def un(a, b, k=0.): return np.minimum(a, b) if k <= 0 else (lambda x: b * (1 - x) + a * x - k * x * (1 - x))(np.clip(.5 + .5 * (b - a) / k, 0, 1))
def inter(a, b, k=0.): return -un(-a, -b, k)
def tira(a, b, k=0.): return -un(-a, b, k)
def rot(p, rx=0, ry=0, rz=0):
    """Gira o espaço: o que for desenhado em volta da origem aparece virado (graus)."""
    x, y, z = p[..., 0], p[..., 1], p[..., 2]
    for g, e in ((rz, 'z'), (ry, 'y'), (rx, 'x')):
        if g:
            c, s = np.cos(np.radians(g)), np.sin(np.radians(g))
            if e == 'z': x, y = x * c + y * s, -x * s + y * c
            if e == 'y': x, z = x * c - z * s, x * s + z * c
            if e == 'x': y, z = y * c + z * s, -y * s + z * c
    return np.stack([x, y, z], -1)
def el(p, c, r): q = p - V3(*c); r = V3(*r); k0 = np.linalg.norm(q / r, axis=-1); k1 = np.linalg.norm(q / (r * r), axis=-1) + 1e-6; return k0 * (k0 - 1) / k1
def cap(p, a, b, ra, rb=None):
    a, b = V3(*a), V3(*b); rb = ra if rb is None else rb; d = b - a; t = np.clip(((p - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(p - (a + t[..., None] * d), axis=-1) - (ra + (rb - ra) * t)
def caixa(p, c, h, r): q = np.abs(p - V3(*c)) - (V3(*h) - r); return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - r
def cil(p, c, r, h, a=.01, eixo=1):
    """Cilindro de beirada redonda, deitado no eixo pedido."""
    q = p - V3(*c); o = [i for i in range(3) if i != eixo]; d = np.stack([np.hypot(q[..., o[0]], q[..., o[1]]) - r + a, np.abs(q[..., eixo]) - h + a], -1); return np.minimum(d.max(-1), 0) + np.linalg.norm(np.maximum(d, 0), axis=-1) - a
def anel(p, c, R, r, eixo=1): q = p - V3(*c); o = [i for i in range(3) if i != eixo]; return np.hypot(np.hypot(q[..., o[0]], q[..., o[1]]) - R, q[..., eixo]) - r
def casca(d, fora, grossura): return np.abs(d - fora) - grossura
esp = lambda p: np.stack([np.abs(p[..., 0]), p[..., 1], p[..., 2]], -1)
def ruido(p, f, s=0): q = p * f + s; return (np.sin(q[..., 0] * 1.7 + np.sin(q[..., 1] * 1.3 + q[..., 2])) + np.sin(q[..., 1] * 1.9 + np.sin(q[..., 2] * 1.5 + q[..., 0] * .7)) + np.sin(q[..., 2] * 1.6 + np.sin(q[..., 0] * 1.1 - q[..., 1]))) / 3

# ---------- ossos ----------
OMBRO, COTOVELO, PUNHO = V3(.215, .945, -.005), V3(.362, .768, -.015), V3(.464, .586, .030)
QUADRIL, JOELHO, TORNOZELO = V3(.112, .56, 0), V3(.128, .335, .012), V3(.138, .125, -.012)
BR = (PUNHO - COTOVELO) / np.linalg.norm(PUNHO - COTOVELO); NO = PUNHO + BR * .105; L = lambda a, s: [float(a[0]) * s, float(a[1]), float(a[2])]
OSSOS = [['quadril', -1, [0, .60, 0]], ['coluna', 0, [0, .70, 0]], ['peito', 1, [0, .86, 0]], ['pescoco', 2, [0, 1.05, -.01]], ['cabeca', 3, [0, 1.14, 0]]]
for n, s in (('E', 1), ('D', -1)): i = len(OSSOS); OSSOS += [['braco' + n, 2, L(OMBRO, s)], ['ante' + n, i, L(COTOVELO, s)], ['mao' + n, i + 1, L(PUNHO, s)], ['dedos' + n, i + 2, L(NO, s)]]
for n, s in (('E', 1), ('D', -1)): i = len(OSSOS); OSSOS += [['coxa' + n, 0, L(QUADRIL, s)], ['canela' + n, i, L(JOELHO, s)], ['pe' + n, i + 1, L(TORNOZELO, s)]]
for n, s in (('E', 1), ('D', -1)): OSSOS += [['sobra' + n, 4, [.155 * s, 1.655, .36]]]
AXO = V3(0, 0, 1); AXO = AXO - BR * (AXO @ BR); AXO /= np.linalg.norm(AXO); COSTA = np.cross(AXO, BR)
def da_mao(t, a, c): return PUNHO + BR * t + AXO * a + COSTA * c
PEGA, BOLA = (.086, 0, -.026), (.098, 0, -.092)   # onde o cabo e a bola ficam na palma: ao longo do braço, para a frente e para fora
for n, s, o in (('E', 1, BOLA), ('D', -1, PEGA)): i = [x[0] for x in OSSOS].index('mao' + n); OSSOS += [['coisa' + n, i, L(da_mao(*o), s)]]
IND, POL = (.100, .043, 0), (.040, .050, -.008)   # de onde saem o indicador e o polegar
for n, s in (('E', 1), ('D', -1)): i = [x[0] for x in OSSOS].index('mao' + n); OSSOS += [['ind' + n, i, L(da_mao(*IND), s)], ['pol' + n, i, L(da_mao(*POL), s)]]
CAPA = [(-1, 'D'), (0, 'M'), (1, 'E')]; capa_x = lambda l, v: l * (.17 + .15 * v); capa_y = [.99, .72, .44]
def com_capa():
    o = [x for x in OSSOS]
    for l, n in CAPA:
        for j, y in enumerate(capa_y): o.append([f'capa{n}{j}', 2 if j == 0 else len(o) - 1, [capa_x(l, j / 3), y, -.17 - .05 * j + .05 * abs(l)]])
    return o
I = {o[0]: i for i, o in enumerate(com_capa())}; OSSOS_L = OSSOS + [['oculos', 4, [0, 1.50, -.01]]]; I['oculos'] = len(OSSOS)   # os óculos do Leleco giram em volta das orelhas

# ---------- corpo de todos ----------
def cranio(p, q): return un(el(p, [0, 1.575, -.015], [.395 * q['largo'], .405, .385]), el(p, [0, 1.345, .072], [.305 * q['queixo'], .232, .312]), .16)
def cabeca(p, q):
    s = esp(p); d = cranio(p, q)
    d = un(d, el(s, [.175, 1.385, .245], [.105, .085, .090]), .09)                                          # bochechas
    d = un(un(d, el(p, [0, 1.182, .266], [.110 * q['queixo'], .068, .078]), .12), el(p, [0, 1.312, .268], [.170, .085, .108]), .08)                               # queixo
    d = tira(d, el(s, [.155, 1.515, .470], [.105, .105, .110]), .07)                                        # fundo dos olhos
    d = un(d, el(p, [0, 1.470, .375], [.030, .085, .045]), .05)                                             # ponte do nariz
    n = el(p, [0, 1.408, .425], [.052 * q['nariz'], .044 * q['nariz'], .052]); n = un(n, el(s, [.038 * q['nariz'], 1.396, .398], [.027, .027, .034]), .025); d = un(d, n, .028)
    o = rot(s - V3(.392 * q['largo'], 1.450, -.005), 6, 24, -8); c = el(o, [.030, 0, 0], [.052, .098, .070]); c = tira(c, el(o, [.072, .008, .022], [.030, .064, .042]), .022); return un(d, c, .03), o
pescoco = lambda p: cap(p, [0, .96, -.02], [0, 1.22, -.01], .098, .108)
def na_mao(p): s = esp(p) - PUNHO; return np.stack([s @ BR, s @ AXO, s @ COSTA], -1)  # ao longo do braço, para a frente, para fora
def mao(p, modo):
    """Mão de desenho: palma cheia, quatro dedos gordinhos e o polegar. `punho`: fechada em volta de um cabo."""
    q = na_mao(p); d = el(q, [.066, 0, 0], [.064, .060, .042]); d = un(d, cap(q, [-.06, 0, 0], [.03, 0, 0], .046, .044), .035)
    if modo == 'punho':
        for i, f in enumerate((.045, .016, -.013, -.040)):
            r = .0235 - .0015 * (i == 3); d = un(d, cap(q, [.098, f, .004], [.116, f, -.024], r), .010); d = un(d, cap(q, [.116, f, -.024], [.088, f, -.056], r), .008)
        return un(d, un(cap(q, [.045, .046, -.018], [.082, .050, -.050], .0235, .022), cap(q, [.082, .050, -.050], [.108, .026, -.062], .0215, .020), .012), .014)
    if modo == 'bola':
        for i, f in enumerate((.044, .014, -.016, -.044)): r = .0225 - .0015 * (i == 3); d = un(d, un(cap(q, [.100, f, 0], [.167, f * 1.05, -.045], r), cap(q, [.167, f * 1.05, -.045], [.183, f * .85, -.098], r, r * .9), .008), .010)
        return un(d, un(cap(q, [.035, .045, -.010], [.066, .084, -.045], .0235, .0225), cap(q, [.066, .084, -.045], [.098, .088, -.085], .022, .0195), .01), .02)
    for i, f in enumerate((.043, .014, -.015, -.042)):
        g = [.060, .068, .062, .048][i]; e = f * 1.35; d = un(d, un(cap(q, [.100, f, 0], [.100 + g * .55, (f + e) / 2, -.006], .0235, .0225), cap(q, [.100 + g * .55, (f + e) / 2, -.006], [.100 + g, e, -.020], .0225, .0205), .008), .012)
    return un(d, un(cap(q, [.035, .045, -.008], [.070, .083, -.020], .0235, .0225), cap(q, [.070, .083, -.020], [.103, .090, -.026], .022, .0195), .01), .02)
def braco(p, f=1.): s = esp(p); d = un(cap(s, OMBRO, COTOVELO, .066 * f, .054 * f), cap(s, COTOVELO, PUNHO, .055 * f, .045), .03); return d if f == 1 else un(d, el(s, COTOVELO + (PUNHO - COTOVELO) * .30, V3(.062, .075, .062) * f), .04)
def tronco(p, g=0.):
    d = un(el(p, [0, .868, -.005], [.214 + g, .140 + g, .150 + g]), el(p, [0, .735, .008], [.194 + g, .160 + g, .156 + g]), .09); return un(d, cap(esp(p), [.07, .940, -.008], [.196, .934, -.005], .062 + g), .04)
def perna(p, r0=.108, r1=.086): s = esp(p); return un(cap(s, QUADRIL, JOELHO, r0, (r0 + r1) / 2), cap(s, JOELHO, TORNOZELO + V3(0, .02, 0), (r0 + r1) / 2, r1), .05)
def quadril(p): return el(p, [0, .600, .0], [.198, .115, .156])
def dobra(p, y, s, am, larg, f=1.):
    """Dobras macias do pano em volta da altura y."""
    ang = np.arctan2(p[..., 2], np.abs(p[..., 0]) - .13); return am * np.exp(-((p[..., 1] - y) / larg) ** 2) * np.sin((p[..., 1] - y) * 2 * np.pi / (larg * .9) + np.sin(ang * 2 + s) * 1.6 * f)
def calca(p, hem=.135, am=.007):
    d = un(quadril(p), perna(p), .05); d = tira(d, cap(p, [0, .30, -.1], [0, .30, .1], .008), .02)
    d = d - dobra(p, .19, .4, am, .055) - dobra(p, .345, 1.7, am * .7, .05) - dobra(p, .50, 2.2, am * .6, .05); return inter(d, hem - p[..., 1], .012)
def manga(p, fim=.62, folga=.017):
    s = esp(p); d = COTOVELO - OMBRO; n = np.linalg.norm(d); u = d / n; t = (s - OMBRO) @ u / n; a = np.linalg.norm(s - (OMBRO + (np.maximum(t, -.05)[..., None] * d)), axis=-1) - (.072 + folga + .010 * sm(0, fim, t)); return inter(a, (t - fim) * n, .010), t
def tenis(p):
    s = esp(p) - V3(.145, 0, 0); s = rot(s, 0, 12, 0); corpo = un(el(s, [0, .072, .105], [.082, .070, .105]), el(s, [0, .095, -.035], [.074, .092, .086]), .07); corpo = inter(corpo, .026 - s[..., 1], .012)
    b = np.where(s[..., 2] > .03, 1., .92); planta = np.maximum(el(s * V3(1, 0, 1) + V3(0, .03, 0), [0, .03, .040], [.094, 1, .172]), 0) ; sola = inter(el(s * V3(1, 0, 1), [0, 0, .040], [.092, 1, .170]), np.abs(s[..., 1] - .024) - .024, .014); return corpo, sola, s

# ---------- a obra: peças numa grade ----------
class Peca:
    def __init__(k, nome, caixa_, passo, f, alvo, cor, osso, asp=.75, metal=0., tipo=0, sombra=1., liso=0., tampa=True): k.__dict__.update(liso=liso, tampa=tampa, nome=nome, cx=np.array(caixa_, f4), h=passo, f=f, alvo=alvo, cor=cor, osso=osso, asp=asp, metal=metal, tipo=tipo, sombra=sombra)
    def grade(k):
        n = np.ceil((k.cx[1] - k.cx[0]) / k.h).astype(int) + 1; k.n = n; F = np.empty(n, f4); ys = k.cx[0, 1] + np.arange(n[1]) * k.h; zs = k.cx[0, 2] + np.arange(n[2]) * k.h; Y, Z = np.meshgrid(ys, zs, indexing='ij')
        for i0 in range(0, n[0], 24):
            xs = k.cx[0, 0] + np.arange(i0, min(n[0], i0 + 24)) * k.h; p = np.empty((len(xs), n[1], n[2], 3), f4); p[..., 0] = xs[:, None, None]; p[..., 1] = Y; p[..., 2] = Z; F[i0:i0 + 24] = k.f(p)
        k.F = F; return k
    def face_z(k, x, y):
        z = np.full(len(x), .50, f4)
        for _ in range(60): z -= np.clip(k.em(np.c_[x, y, z].astype(f4)), -.02, .03) * .8
        return z
    def em(k, p, F=None):
        F = k.F if F is None else F; q = (p - k.cx[0]) / k.h; d = map_coordinates(F, np.clip(q, 0, k.n - 1.001).T, order=1); return d + np.linalg.norm(p - np.clip(p, k.cx[0], k.cx[0] + (k.n - 1) * k.h), axis=-1)
    def malha(k):
        v, f, _, _ = marching_cubes(k.F, 0.); return (v * k.h + k.cx[0]).astype(f4), f.astype(np.uint32)
    def normal(k, p, e=None): e = e or k.liso or k.h * 1.2; g = np.stack([k.em(p + np.eye(3, dtype=f4)[i] * e) - k.em(p - np.eye(3, dtype=f4)[i] * e) for i in range(3)], -1); return g / (np.linalg.norm(g, axis=-1, keepdims=True) + 1e-9)
def mechas(cx, passo, base, fios, k=.010):
    """Cabelo: uma touca lisa e, por cima, mechas grossas que afinam na ponta. Cada fio é (pontos, grossura, achatado)."""
    cx = np.array(cx, f4); n = np.ceil((cx[1] - cx[0]) / passo).astype(int) + 1; ax = [cx[0, i] + np.arange(n[i]) * passo for i in range(3)]; P = np.stack(np.meshgrid(*ax, indexing='ij'), -1).astype(f4); F = base(P); M = np.full(n, 9., f4)
    for pts, r in fios:
        pts = np.array(pts, f4); m = len(pts); t = np.linspace(0, 1, m); rr = r * (np.sin(np.pi * np.clip(t * .80 + .20, 0, 1)) ** .7 * .9 + .1) if m > 2 else np.full(m, r); a = np.maximum(((pts.min(0) - r * 2 - cx[0]) / passo).astype(int), 0); b = np.minimum(((pts.max(0) + r * 2 - cx[0]) / passo).astype(int) + 2, n)
        if (b <= a).any(): continue
        sl = tuple(slice(a[i], b[i]) for i in range(3)); p = P[sl]; d = np.full(p.shape[:3], 9., f4)
        for i in range(m - 1): d = np.minimum(d, cap(p, pts[i], pts[i + 1], rr[i], rr[i + 1]))
        M[sl] = np.minimum(M[sl], d); F[sl] = un(F[sl], d, k if m > 2 else .005)
    return cx, F, n
class Cabelo(Peca):
    def __init__(k, nome, cx, passo, base, fios, alvo, cor, osso, **o): Peca.__init__(k, nome, cx, passo, None, alvo, cor, osso, **o); k.base, k.fios = base, fios
    def grade(k): k.cx, k.F, k.n = mechas(k.cx, k.h, k.base, k.fios); return k
def arco(a, b, c, n=7): a, b, c = V3(*a), V3(*b), V3(*c); t = np.linspace(0, 1, n)[:, None]; return (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t * t * c

# ---------- pesos ----------
def um(i): return lambda p: {i: np.ones(len(p), f4)}
def p_cabeca(p): w = sm(1.07, 1.17, p[:, 1] + .25 * np.clip(p[:, 2], 0, .3)); return {I['cabeca']: w, I['pescoco']: 1 - w}
def p_tronco(p):
    y = p[:, 1]; a = sm(.62, .74, y); b = sm(.76, .90, y); return {0: 1 - a, 1: a * (1 - b), 2: b}
def p_manga(p):
    """Camisa: o tronco segue a coluna; a manga passa do peito para o braço em volta do ombro. O lado do tronco, perto do braço caído, fica com o tronco."""
    w = p_tronco(p); s = np.abs(p[:, 0]); d = COTOVELO - OMBRO; n = np.linalg.norm(d); q = np.c_[s, p[:, 1:]] - OMBRO; t = q @ d / n; longe = np.linalg.norm(q - np.clip(t / n, 0, .9)[:, None] * d, axis=-1) - .088; b = sm(-.045, .050, t) * sm(.14, .22, s) * sm(-.030, .022, tronco(p, .020) - longe); r = {k: v * (1 - b) for k, v in w.items()}; r[I['bracoE']] = b * (p[:, 0] > 0); r[I['bracoD']] = b * (p[:, 0] <= 0); return r
def p_braco(p):
    s = np.c_[np.abs(p[:, 0]), p[:, 1:]]; d1, d2 = COTOVELO - OMBRO, PUNHO - COTOVELO; u1, u2 = d1 / np.linalg.norm(d1), d2 / np.linalg.norm(d2); bis = (u1 + u2) / np.linalg.norm(u1 + u2); a = sm(-.045, .045, (s - COTOVELO) @ bis); m = sm(-.030, .020, (s - PUNHO) @ u2); r = {}
    for n, lado in (('E', p[:, 0] > 0), ('D', p[:, 0] <= 0)): r[I['braco' + n]] = (1 - a) * lado; r[I['ante' + n]] = a * (1 - m) * lado; r[I['mao' + n]] = a * m * lado
    return r
def p_mao(modo):
    """Mão aberta: o indicador e o polegar mexem sozinhos, os outros três dedos vão juntos. As mãos que seguram alguma coisa são uma peça só."""
    def f(p):
        r = p_braco(p)
        if modo != 'aberta': return r
        q = na_mao(p); c = sm(.090, .114, q[:, 0]); di = cap(q, [.100, .043, 0], [.162, .058, -.020], .023); do = np.minimum(cap(q, [.100, .014, 0], [.168, .019, -.020], .023), cap(q, [.100, -.030, 0], [.155, -.045, -.020], .023)); dp = un(cap(q, [.045, .053, -.008], [.070, .083, -.020], .023), cap(q, [.070, .083, -.020], [.103, .090, -.026], .022))
        pol = (dp < np.minimum(di, do)) * sm(.036, .062, q[:, 0] + .9 * np.clip(q[:, 1] - .05, 0, .05)) * sm(.046, .060, q[:, 1]); ind = (1 - pol) * c * sm(-.006, .006, do - di); out = (1 - pol) * c - ind
        for n in 'ED': w = r[I['mao' + n]]; r[I['pol' + n]] = w * pol; r[I['ind' + n]] = w * ind; r[I['dedos' + n]] = w * out; r[I['mao' + n]] = w * (1 - pol - ind - out)
        return r
    return f
def p_perna(p):
    y = p[:, 1]; s = np.abs(p[:, 0]); q = sm(.515, .625, y + .25 * np.clip(.06 - s, 0, .06)); c = sm(.285, .385, y); r = {0: q}; meio = sm(-.03, .03, p[:, 0])
    for n, l in (('E', meio), ('D', 1 - meio)): r[I['coxa' + n]] = (1 - q) * c * l; r[I['canela' + n]] = (1 - q) * (1 - c) * l
    return r
def p_pe(p): return {I['peE']: (p[:, 0] > 0).astype(f4), I['peD']: (p[:, 0] <= 0).astype(f4)}
def lados(a): return lambda p: {I[a + 'E']: (p[:, 0] > 0).astype(f4), I[a + 'D']: (p[:, 0] <= 0).astype(f4)}

# ---------- cores ----------
hexa = lambda h: np.array([(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255], f4)
def lisa(h): c = hexa(h); return lambda p, n: np.repeat(c[None], len(p), 0)
def mistura(a, b, t): return a * (1 - t[:, None]) + b * t[:, None]
def pele(tom, quente, barba=None):
    """Pele com bochecha, ponta do nariz e orelha mais coradas; `barba(p)` sombreia onde a barba é rala."""
    A, Q = hexa(tom), hexa(quente)
    def f(p, n):
        s = np.abs(p[:, 0]); y, z = p[:, 1], p[:, 2]; t = .55 * np.exp(-(((s - .215) / .085) ** 2 + ((y - 1.385) / .065) ** 2)) * (z > .1) + .42 * np.exp(-((s / .055) ** 2 + ((y - 1.405) / .045) ** 2)) * (z > .36) + .45 * sm(.38, .44, s) * (y > 1.3); c = mistura(A[None].repeat(len(p), 0), Q, np.clip(t, 0, 1))
        if barba is not None: b, cor = barba(p); c = mistura(c, hexa(cor), b)
        return c
    return f
def veio(a, b, f=30., s=0, q=.5): return lambda p, n: mistura(hexa(a)[None].repeat(len(p), 0), hexa(b), np.clip(.5 + q * ruido(p, f, s), 0, 1))
OLHO = V3(.155, 1.515, .318); RO = V3(.078, .098, .060)
def olhos(p): return el(esp(p), OLHO, RO)
def base(q, tom, quente, barba=None, mE='aberta', mD='aberta', tat=None, olho=True, forte=1.):
    """O que todos têm: cabeça, olhos, braços e mãos."""
    cab = lambda p: un(cabeca(p, q)[0], pescoco(p), .03); E, D = [[-.56, .95, -.45], [.56, 2.03, .55]], None
    r = [Peca('cabeca', E, .0125, cab, 1900, pele(tom, quente, barba), p_cabeca, asp=.60, tipo=1, liso=.022)]
    if olho: r.append(Peca('olhos', [[-.26, 1.39, .20], [.26, 1.64, .42]], .008, olhos, 300, lisa(0xffffff), um(I['cabeca']), asp=.12, tipo=2, sombra=.35))
    for l, n, m in ((1, 'E', mE), (-1, 'D', mD)): r.append(Peca('braco' + n, [[.15 if l > 0 else -.70, .34, -.16], [.70 if l > 0 else -.15, 1.04, .22]], .0072, lambda p, m=m: un(inter(braco(p, forte), (.26 - manga(p)[1]) * .23, .02), mao(p, m), .022), 880, pele(tom, quente), p_mao(m), asp=.60, tipo=tat if tat and l > 0 else 0))
    return r
def sobra(cor, grossa=.021, arq=.022, comp=.080, dy=0, torta=0):
    def f(p):
        s = p; l = np.sign(p[..., 0]); s = esp(p); d = 9.; pts = [(-comp, -.012, .006), (-comp * .35, arq * .8, -.008), (comp * .35, arq, -.033), (comp, -.016, -.064)]   # acompanha a curva da testa
        for a, b, ra, rb in zip(pts, pts[1:], (1., 1.08, .9), (1.08, .9, .55)): o = V3(.158, 1.652 + dy, .352); d = un(d, cap(s * V3(1, 1, 1), o + V3(*a), o + V3(*b), grossa * ra, grossa * rb), .012)
        return d
    return Peca('sobra', [[-.30, 1.57 + dy, .22], [.30, 1.74 + dy, .42]], .0060, f, 330, cor, lados('sobra'), asp=.9, tampa=False)

# ---------- cabelo ----------
CR, CC = V3(.395, .405, .385), V3(0, 1.575, -.015)
def no_cranio(az, al, f, q): a, e = np.radians(az), np.radians(al); f = np.asarray(f)[..., None] if np.ndim(f) else f; return CC + CR * V3(q['largo'], 1, 1) * f * np.stack([np.cos(e) * np.sin(a), np.sin(e), np.cos(e) * np.cos(a)], -1).astype(f4)
BARBA_CHAO = 1.10
def mecha(q, de, ate, f0, f1, f2, n=7, torce=0.):
    """Uma mecha deitada na cabeça: sai de (lado, altura) em graus e vai até outro ponto, com a folga do crânio no começo, no meio e na ponta."""
    t = np.linspace(0, 1, n); return no_cranio(de[0] + (ate[0] - de[0]) * t + torce * np.sin(np.pi * t), de[1] + (ate[1] - de[1]) * t, (1 - t) ** 2 * f0 + 2 * t * (1 - t) * f1 + t * t * f2, q)
def touca(q, f=1.05, testa=1.73, lado=.31, nuca=1.27):
    return lambda p: inter(tira(el(p, CC, CR * V3(q['largo'], 1, 1) * f), el(p, [0, testa - .27, .43], [lado, .27, .41]), .03), nuca + .5 * (p[..., 2] + .35) - p[..., 1], .03)

# ---------- boca: o fundo, os dentes e a língua ficam dentro da cabeça; o desenho do jogo abre a pele na frente deles ----------
def boca(q, cab):
    y, w = q['by'], q['bw']; z = float(cab.face_z(np.zeros(1, f4), np.full(1, y, f4))[0]); V, F, C, K = [], [], [], []
    def junta(v, f, c): n = sum(len(x) for x in V); V.append(np.array(v, f4)); F.append(np.array(f, np.uint32) + n); C.append(np.broadcast_to(np.array(c, f4), (len(v), 3)).copy())
    def folha(nu, nv, g, c, vira=False, col=None):
        u, v = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij'); P = g(u.ravel(), v.ravel()); i = np.arange(nu * nv).reshape(nu, nv); A, B, CC_, D = i[:-1, :-1].ravel(), i[1:, :-1].ravel(), i[1:, 1:].ravel(), i[:-1, 1:].ravel(); f = np.r_[np.c_[A, B, CC_], np.c_[A, CC_, D]]; junta(P, f[:, ::-1] if vira else f, c if col is None else col(u.ravel(), v.ravel()))
    R = lambda x: np.sqrt(np.clip(1 - (x / (w * 1.9)) ** 2, 0, 1))
    def fundo(u, v): t, o = (u - .5) * np.pi, (v - .5) * np.pi; return np.stack([np.sin(t) * np.cos(o) * w * 1.25, y - .030 + np.sin(o) * .105, z - .010 - np.cos(t) * np.cos(o) * .135], -1)
    folha(11, 8, fundo, 0, col=lambda u, v: np.array([.30, .055, .075]) * (.35 + .65 * np.abs(2 * np.hypot(u - .5, v - .5)))[:, None].clip(0, 1))
    def dentes(cima):
        def g(u, v): x = (u - .5) * 2 * w * 1.02; s = np.clip(v * 1.0, 0, 1); alto = .046 if cima else .026; yy = (y + q['dy'] + .020 - s * alto) if cima else (y - .072 + s * alto); return np.stack([x, yy + q['sorri'] * .9 * (x / w) ** 2 * .030, z - .014 - .050 * (x / w) ** 2 - .010 * (2 * s - 1) ** 4], -1)
        return g
    folha(11, 4, dentes(True), [.97, .955, .92], vira=True)
    def lin(u, v): x = (u - .5) * 2; o = v * np.pi * .62; return np.stack([x * w * .62, y - .088 + (np.sin(o) * .030 - .008 * np.exp(-(x / .18) ** 2)) * np.sqrt(1 - .75 * x * x), z - .105 + .085 * (1 - np.cos(o)) / 1.37 * np.sqrt(1 - .55 * x * x)], -1)
    folha(8, 5, lin, [.86, .40, .42], vira=True)
    v = np.concatenate(V); pele_z = cab.face_z(v[:, 0], v[:, 1]); folga = np.r_[np.full(len(V[0]), .011), np.full(len(v) - len(V[0]), .016)]; v[:, 2] = np.minimum(v[:, 2], pele_z - folga)   # nada aparece por fora da pele
    return v, np.concatenate(F), np.concatenate(C)
class Pronta:
    """Peça já desenhada em folha, sem escultura: posição, triângulos, cor e pesos."""
    def __init__(k, nome, v, f, cor, osso, asp=.5, metal=0., tipo=0, sombra=0.): k.__dict__.update(nome=nome, v=v.astype(f4), f=f.astype(np.uint32), cores=cor.astype(f4), osso=osso, asp=asp, metal=metal, tipo=tipo, sombra=sombra)

# ---------- Leleco ----------
OURO, COURO, COURO2 = 0xe0a93f, 0x8a5228, 0x6d3d1d
def leleco():
    q = dict(barba=[0x6b4c3e, .40], largo=.965, queixo=.92, nariz=.88, by=1.298, bw=.112, dy=0., sorri=1., abre=0., torto=0., pele=0xebb08a, iris=0x6b4026, cabelo=0x221a1a, olho=1.); R = np.random.default_rng(5)
    P = base(q, 0xebb08a, 0xe08468, None, 'aberta', 'punho')
    # óculos de piloto na testa
    C = no_cranio(0, 46, 1.0, q); eix = lambda p: rot(p - C, -46, 0, 0)
    def lente(p): s = esp(eix(p)); return rot(s - V3(.128, 0, .048), 0, 16, 0)
    aro = lambda p: (lambda o: un(anel(o * V3(1, 1.06, 1), [0, 0, .030], .094, .0205, 2), tira(cil(o * V3(1, 1.06, 1), [0, 0, -.012], .104, .040, .012, 2), cil(o * V3(1, 1.06, 1), [0, 0, 0], .084, .09, .01, 2), .006), .012))(lente(p))
    ponte = lambda p: un(aro(p), cap(eix(p), [-.045, .004, .062], [.045, .004, .062], .017), .014)
    vidro = lambda p: el(lente(p), [0, 0, .014], [.094, .089, .040])
    nor = V3(0, .945, -.327); pl = lambda p: (p - V3(0, 1.735, -.03)) @ nor   # o plano da tira: alta na frente, baixa na nuca
    cabeca_f = lambda p, f: el(p, CC, CR * V3(q['largo'], 1, 1) * f)
    tira_ = lambda p: tira(inter(casca(cabeca_f(p, 1.135), 0, .013), np.abs(pl(p)) - .034, .010), np.minimum(el(lente(p), [0, 0, 0], [.10, .096, .12]), caixa(eix(p), [0, 0, .05], [.10, .09, .12], .02)), .008)
    fiv = lambda p: (lambda o: tira(caixa(o, [0, 0, 0], [.046, .044, .014], .010), caixa(o, [0, 0, 0], [.026, .025, .05], .006)))(rot(p - V3(0, 1.588, -.455), 19, 0, 0))
    P += [Peca('aro', [[-.34, 1.66, .05], [.34, 2.08, .56]], .0085, ponte, 800, lisa(OURO), um(I['oculos']), asp=.34, metal=.55), Peca('vidro', [[-.30, 1.68, .1], [.30, 2.06, .56]], .010, vidro, 170, lambda p, n: mistura(hexa(0x2fb7b4)[None].repeat(len(p), 0), hexa(0x0e5f74), sm(.02, -.07, rot(p - C, -46)[:, 1])), um(I['oculos']), asp=.10, metal=.15, tipo=3),
          Peca('tira', [[-.52, 1.42, -.54], [.52, 2.00, .40]], .0095, tira_, 430, lambda p, n: mistura(hexa(COURO)[None].repeat(len(p), 0), hexa(COURO2), sm(.022, .032, np.abs(pl(p)))), um(I['cabeca']), asp=.72), Peca('fivela', [[-.07, 1.52, -.50], [.07, 1.66, -.40]], .006, fiv, 90, lisa(OURO), um(I['cabeca']), asp=.35, metal=.5)]
    # cabelo cheio, com a franja jogada para o lado
    F = []; j = lambda a: R.uniform(-a, a)
    for a in np.linspace(-62, 60, 9): F.append((mecha(q, (a * .7 - 18, 64 + j(5)), (a + 13 + j(3), 15 + j(4.5) + 6 * abs(a / 62) ** 2), 1.04, 1.20, 1.045 + j(.015), n=9, torce=9 + j(6)), .060 + j(.007)))
    for l in (1, -1):
        for a, b in ((84, -4), (97, 8), (110, 2), (126, -14)): F.append((mecha(q, (l * (a - 14) + j(6), 60 + j(6)), (l * (a + 2) + j(5), b + j(4)), 1.04, 1.19, 1.07), .066 + j(.008)))
    for a in np.linspace(140, 220, 6): F.append((mecha(q, (a + j(8), 66), (a + j(10), -24 + j(8)), 1.03, 1.17, 1.07, torce=j(10)), .074 + j(.008))); F.append((mecha(q, (a + 8 + j(8), 30), (a + j(8), -42 + j(4)), 1.04, 1.12, 1.06, torce=j(8)), .062))
    for i in range(13): a = i * 137.5; F.append((mecha(q, (a, 84 - i * 1.6), (a + 60 + j(30), 52 + j(8)), 1.05, 1.20, 1.15 + R.uniform(0, .07)), .066 + j(.010)))
    liso = touca(q, testa=1.765, lado=.350); fora = lambda p: np.maximum(-cabeca_f(p, 1.115), np.abs(pl(p)) - .040); cab = Cabelo('cabelo', [[-.56, 1.20, -.58], [.56, 2.16, .56]], .0125, liso, F, 2400, lambda p, n: mistura(hexa(0x221a1a)[None].repeat(len(p), 0), hexa(0x46332c), np.clip(.35 * sm(-.1, 1, n[:, 1]) + .22 * ruido(p, 22), 0, 1)), um(I['cabeca']), asp=.50, liso=.018)
    cab.talha = lambda p, F_: tira(tira(F_, fora(p), .012), np.minimum(aro(p), np.minimum(vidro(p), el(lente(p), [0, 0, -.01], [.10, .095, .07]))) - .003, .008); P.append(cab)
    P.append(sobra(lisa(0x2a1e1c), .0180, .018, .078, dy=-.002))
    # polo preta
    PT, PT2 = 0x303034, 0x26262a; corpo = lambda p: tira(un(tronco(p, .020), manga(p)[0], .045), cap(p, [0, 1.01, .01], [0, 1.25, .03], .116, .17), .012)
    rug = lambda p: corpo(p) - .005 * np.sin((p[..., 1] - .2 * np.abs(p[..., 0])) * 62 + 2 * np.sin(p[..., 0] * 9)) * sm(.80, .66, p[..., 1])
    cam = lambda p: inter(rug(p), .598 - p[..., 1], .01)
    bainha = lambda p: (lambda d, t: inter(d - .006, np.abs(t - .575) * .235 - .012, .006))(*manga(p)); rho = lambda p: np.hypot(p[..., 0], p[..., 2] + .005)
    gola = lambda p: tira(un(inter(casca(corpo(p), .010, .0105), np.maximum(rho(p) - .196 - .03 * sm(0, .2, p[..., 2]), .962 - p[..., 1]), .012), inter(np.abs(rho(p) - .130 + .10 * (p[..., 1] - 1.03)) - .012, np.abs(p[..., 1] - 1.030) - .034, .012), .012), np.maximum(np.abs(p[..., 0]) - .012 - .62 * np.clip(1.056 - p[..., 1], 0, 1), -p[..., 2]), .008)
    pala = lambda p: inter(casca(corpo(p), .004, .006), np.maximum(np.abs(p[..., 0]) - .024, np.maximum(np.abs(p[..., 1] - .930) - .075, -p[..., 2])), .006)
    zc = lambda y: float(next(z for z in np.arange(.30, 0, -.001) if corpo(V3(0, y, z)[None])[0] < 0))
    bots = lambda p: np.minimum(el(p, [0, .955, zc(.955) + .010], [.0125, .0125, .008]), el(p, [0, .900, zc(.900) + .010], [.0125, .0125, .008]))
    P += [Peca('camisa', [[-.42, .58, -.24], [.42, 1.12, .24]], .0105, cam, 690, lisa(PT), p_manga, asp=.88), Peca('bainha', [[-.44, .74, -.14], [.44, .94, .14]], .0085, bainha, 220, lisa(PT2), p_manga, asp=.9), Peca('gola', [[-.25, .94, -.24], [.25, 1.12, .26]], .0075, gola, 280, lisa(PT2), um(I['peito']), asp=.9), Peca('pala', [[-.05, .86, .08], [.05, 1.05, .24]], .006, pala, 44, lisa(PT2), p_tronco, asp=.9), Peca('botoes', [[-.03, .90, .10], [.03, 1.01, .24]], .004, bots, 40, lisa(0x565a68), um(I['peito']), asp=.4)]
    # calça e cinto de ferramentas
    cin0 = lambda p: un(quadril(p), tronco(p, .020), .03); cinto = lambda p: inter(casca(cin0(p), .018, .013), np.abs(p[..., 1] - .612) - .030, .010); zf = .1835
    fivc = lambda p: tira(caixa(p, [0, .612, zf], [.050, .040, .014], .010), caixa(p, [0, .612, zf], [.030, .021, .05], .006)); bolsa = lambda p, x, z, h: un(caixa(p, [x, .522 - h / 2, z], [.046, .062 + h / 2, .064], .024), caixa(p, [x + .006 * np.sign(x), .575, z], [.050, .016, .068], .012), .006)
    bol = lambda p: np.minimum(np.minimum(bolsa(p, -.272, .070, .012), bolsa(p, -.268, -.066, 0.)), bolsa(p, .270, .010, .010)) ; alcas = lambda p: np.minimum(caixa(esp(p), [.236, .600, .005], [.030, .034, .022], .010), caixa(esp(p), [.222, .600, .060], [.030, .034, .018], .010))
    cabo = lambda p, x, z, rx, rz: (lambda o: un(cap(o, [0, -.02, 0], [0, .050, 0], .0165, .0195), el(o, [0, .066, 0], [.018, .014, .018]), .008))(rot(p - V3(x, .600, z), rx, 0, rz))
    amar = lambda p: np.minimum(cabo(p, -.262, .092, -6, 8), cabo(p, -.262, -.050, 6, 10)); verm = lambda p: np.minimum(cabo(p, -.286, .050, 4, 12), cabo(p, .268, -.022, 8, -10))
    chavinha = lambda p: (lambda o: un(caixa(o, [0, 0, 0], [.010, .05, .006], .004), tira(cil(o, [0, .062, 0], .024, .007, .004, 2), caixa(o, [0, .080, 0], [.010, .022, .03], .003)), .006))(rot(p - V3(.262, .600, .040), -8, 90, 0))
    trena = lambda p: cil(rot(p - V3(.330, .520, .030), 0, 0, 0), [0, 0, 0], .046, .020, .012, 0); trenap = lambda p: cil(p, [.349, .520, .030], .026, .008, .004, 0)
    P += [Peca('calca', [[-.27, .10, -.20], [.27, .74, .20]], .0115, lambda p: calca(p), 660, lisa(0x33353f), p_perna, asp=.9), Peca('cinto', [[-.27, .56, -.22], [.27, .66, .24]], .0085, lambda p: np.minimum(cinto(p), alcas(p)), 360, lisa(COURO), um(0), asp=.66), Peca('fivelac', [[-.07, .56, .15], [.07, .67, .22]], .006, fivc, 110, lisa(OURO), um(0), asp=.34, metal=.55),
          Peca('bolsas', [[-.35, .42, -.16], [.35, .62, .17]], .0095, bol, 290, lambda p, n: mistura(hexa(0x9a5c2c)[None].repeat(len(p), 0), hexa(COURO2), sm(.560, .572, p[:, 1]) * .55), um(0), asp=.72), Peca('amarelos', [[-.31, .55, -.10], [-.22, .71, .14]], .0065, amar, 90, lisa(0xf2b71f), um(0), asp=.35), Peca('vermelhos', [[-.34, .55, -.06], [.32, .71, .09]], .0065, verm, 90, lisa(0xd8452f), um(0), asp=.35),
          Peca('chavinha', [[.22, .53, 0], [.31, .71, .09]], .0055, chavinha, 70, lisa(0xaab2bb), um(0), asp=.3, metal=.5), Peca('trena', [[.30, .45, -.04], [.37, .59, .10]], .006, trena, 90, lisa(0x24262d), um(0), asp=.5), Peca('trenap', [[.33, .48, -.01], [.37, .56, .07]], .0055, trenap, 40, lisa(0xf2b71f), um(0), asp=.4)]
    # tênis preto de sola clara, com cadarço
    def cad(p): s = tenis(p)[2]; d = 9.; C0 = tenis(p)[0]; return inter(casca(C0, .004, .008), np.minimum.reduce([np.maximum(np.abs(s[..., 2] - z) - .0085, np.abs(s[..., 0]) - .040) for z in (.060, .088, .116)]), .004)
    P += [Peca('tenis', [[-.27, .0, -.16], [.27, .23, .25]], .0095, lambda p: tenis(p)[0], 460, lisa(0x23242b), p_pe, asp=.62), Peca('sola', [[-.27, -.01, -.17], [.27, .07, .26]], .0085, lambda p: tenis(p)[1], 220, lisa(0xf0e4cd), p_pe, asp=.8), Peca('cadarco', [[-.24, .08, .0], [.24, .20, .22]], .006, cad, 190, lisa(0xf0e4cd), p_pe, asp=.9)]
    # chave inglesa: cabo turquesa, mordentes laranja e prata
    def ch(p): m = na_mao(p * V3(-1, 1, 1)) - V3(*PEGA); m = np.where((p[..., 0] < 0)[..., None], m, 9.); return np.stack([m[..., 2], m[..., 1], m[..., 0]], -1)   # x: largura da chave, y: ao longo do cabo
    def pc(f): return lambda p: f(np.stack([ch(p)[..., 2], ch(p)[..., 1], ch(p)[..., 0]], -1))
    caboc = pc(lambda m: caixa(m, [0, -.005, 0], [.0165, .088, .0125], .011)); argola = pc(lambda m: tira(cil(m, [0, -.108, 0], .027, .0125, .008, 2), cil(m, [0, -.108, 0], .011, .05, .002, 2), .004))
    prata = pc(lambda m: un(caixa(m, [0, .098, 0], [.013, .030, .010], .007), un(el(m, [-.004, .142, 0], [.036, .032, .0125]), cap(m, [-.030, .150, 0], [-.026, .196, 0], .0145, .009), .014), .012)); movel = pc(lambda m: un(cap(m, [.030, .140, 0], [.034, .188, 0], .0155, .0095), cap(m, [.030, .186, 0], [.006, .194, 0], .0105, .0085), .010))
    P += [Peca(n, [[-.72, .44, -.20], [-.40, .68, .36]], .0065, f, a, lisa(c), um(I['coisaD']), asp=s, metal=m, tipo=7) for n, f, a, c, s, m in (('cabo', caboc, 90, 0x1aa7a3, .45, 0.), ('argola', argola, 90, 0xf0842a, .42, 0.), ('prata', prata, 130, 0xb9c1c9, .28, .55), ('movel', movel, 80, 0xf0842a, .40, 0.))]
    return q, P, OSSOS_L

# ---------- Tom ----------
def barba_cheia(cab, alto, chao, lado, cheio=1.):
    """Barba com volume: cresce para fora da pele onde a máscara manda e some por baixo dela na beirada."""
    def m(p):
        s, y, z = np.abs(p[..., 0]), p[..., 1], p[..., 2]; topo = np.maximum(1.364 - .36 * s, 1.196 + .40 * s + .26 * sm(.31, .38, s)); a = sm(.016, -.016, y - topo) * sm(-.07, .01, z - .10 * sm(1.25, 1.12, y)) * sm(chao - .03, chao + .01, y)
        buraco = np.exp(-((s / .020) ** 2 + ((y - 1.352) / .016) ** 2)); return a * (1 - .7 * buraco * (z > .2))
    f = lambda p: (lambda M: np.maximum(cab(p) - (alto + .008) * sm(.66, 1, M) + .008 - .0025 * M * ruido(p, 75), (.30 - M) * .12))(m(p))
    return f, m
def tom():
    q = dict(barba=[0x33241f, .96], largo=1.0, queixo=1.03, nariz=1.04, by=1.300, bw=.122, dy=0., sorri=1., abre=.40, torto=0., pele=0xdfa480, iris=0x5e3820, cabelo=0x1d1717, olho=1.); R = np.random.default_rng(11); j = lambda a: R.uniform(-a, a)
    P = base(q, 0xdfa480, 0xd27e5e, None, 'bola', 'aberta', forte=1.16); cab = P[0].f
    fb, mb = barba_cheia(cab, .018, 1.10, 1.); P.append(Peca('barba', [[-.45, 1.05, -.16], [.45, 1.54, .48]], .0105, fb, 760, lambda p, n: mistura(hexa(0x33241f)[None].repeat(len(p), 0), hexa(0x1d1514), np.clip(.5 + .5 * ruido(p, 60), 0, 1)), p_cabeca, asp=.86, tipo=5, liso=.008))
    # cachos embaixo do capacete
    F = []
    def cacho(az, al, r): d = R.uniform(0, 2 * np.pi); return np.array([no_cranio(az + np.cos(d + a) * 5.5, al + np.sin(d + a) * 5.5, 1.055 + .012 * i, q) for i, a in enumerate((0, 1.5, 3.0, 4.4))]), r
    for z, al in enumerate(range(-36, 24, 15)):
        for az in np.arange(72 if al > -10 else 100, 291 if al > -10 else 262, 17.5): F.append((no_cranio(np.array([az + 8 * (z % 2) + j(3)] * 2) + [0, 3], np.array([al + j(3)] * 2) + [0, 3], 1.035, q), .068 + j(.007)))
    for az in (-66, -50, -35, -20, -5, 10, 25, 40, 55, 68): F.append((no_cranio(np.array([az + j(3)] * 2) + [0, 3], np.array([24 + j(2) - 7 * (abs(az) > 48)] * 2) + [0, 2], 1.02, q), .046 + j(.005)))
    hx = lambda p: rot(p - V3(0, 1.722, -.012), 5, 0, 0); topo = lambda p, g=0.: el(hx(p), [0, 0, 0], V3(.462, .372, .470) + g)
    def capac(p):
        o = hx(p); d = topo(p) - .024 * sm(.150, .080, np.abs(o[..., 0])) * sm(.02, .09, o[..., 1]); d = inter(d, .030 - o[..., 1], .008)
        aba = cil(o * V3(1, 1, .985), [0, .030, .006], .503, .0155, .0145, 1); aba = un(aba, inter(el(o * V3(1, 0, 1), [0, 0, .26], [.345, 1, .290]), np.abs(o[..., 1] - .026 + .06 * np.clip(o[..., 2] - .42, 0, 1)) - .0155, .0145), .02); d = un(d, aba, .030)
        for a in (38, 142): c, n = np.cos(np.radians(a)), np.sin(np.radians(a)); g = rot(esp(o) - V3(.462 * n, .075, .470 * c), 0, a, 0); d = un(d, caixa(g, [0, 0, 0], [.036, .030, .012], .009), .008)
        return tira(d, cil(o, [0, .0, 0], .440, .044, .02, 1), .01)
    liso = touca(q, f=1.03, testa=1.77, lado=.365, nuca=1.285); ch = Cabelo('cabelo', [[-.52, 1.22, -.54], [.52, 1.84, .50]], .0115, liso, F, 2050, lambda p, n: mistura(hexa(0x1f1818)[None].repeat(len(p), 0), hexa(0x46352e), np.clip(.35 * sm(.1, 1, n[:, 1]) + .25 * ruido(p, 40), 0, 1)), um(I['cabeca']), asp=.60, liso=.007); ch.talha = lambda p, D: np.maximum(D, topo(p, -.022) * (hx(p)[..., 1] > .0) - 9. * (hx(p)[..., 1] <= .0)); P.append(ch)
    P.append(Peca('capacete', [[-.54, 1.68, -.58], [.54, 2.16, .62]], .0110, capac, 1850, lambda p, n: mistura(hexa(0xeadfc8)[None].repeat(len(p), 0), hexa(0x8b7a60), ((n[:, 1] < -.6) & (np.hypot(p[:, 0], p[:, 2]) < .43)).astype(f4)), um(I['cabeca']), asp=.36, liso=.018)); P.append(sobra(lisa(0x211817), .0200, .018, .080, dy=-.004))
    # camiseta branca, solta por cima da calça
    corpo = lambda p: un(un(tronco(p, .024), manga(p, .60, .028)[0], .04), el(p, [0, .625, 0], [.218, .110, .176]), .05); fura = lambda p: tira(corpo(p), cap(p, [0, 1.01, .012], [0, 1.25, .03], .118, .17), .012)
    rug = lambda p: fura(p) - .006 * np.sin((p[..., 1] - .25 * np.abs(p[..., 0])) * 58 + 2 * np.sin(p[..., 0] * 9 + 1)) * sm(.80, .64, p[..., 1]); cam = lambda p: inter(rug(p), .572 - p[..., 1], .012)
    rib = lambda p: inter(casca(fura(p), .004, .0085), np.maximum(np.hypot(p[..., 0], p[..., 2] - .004) - .148, .985 - p[..., 1]), .008); xl = lambda p: .118 + .050 * sm(1.0, .70, p[..., 1])
    def faixa(p, g, larg, fora): s = np.abs(p[..., 0]); a = np.maximum(np.abs(s - xl(p)) - larg, .690 - p[..., 1]); b = np.maximum(np.maximum(np.abs(p[..., 1] - .690 + .10 * (p[..., 2] - .1)) - larg * .8, xl(p) - .012 - s), -.24 - p[..., 2]); return inter(casca(corpo(p), fora, g), np.minimum(a, b), .008)
    PET, LAR, OLV = 0x21797a, 0xec8a2e, 0x73764f
    fv = lambda p, c, rx=0, ry=0, w=.030, h=.021: (lambda o: tira(caixa(o, [0, 0, 0], [w, h, .009], .008), caixa(o, [0, 0, 0], [w - .014, h - .012, .05], .004)))(rot(p - V3(*c), rx, ry, 0))
    zf = lambda x, y: float(next(z for z in np.arange(.32, -.1, -.002) if corpo(V3(x, y, z)[None])[0] < .026))
    fiv = lambda p: np.minimum(fv(esp(p), [.127, .915, zf(.127, .915)], -14, 8), fv(esp(p), [.157, .775, zf(.157, .775)], 2, 30))
    mo = lambda p: un(un(caixa(p, [0, .815, -.285], [.158, .190, .098], .080), caixa(esp(p), [.168, .735, -.265], [.040, .078, .058], .030), .010), caixa(p, [0, .745, -.388], [.112, .088, .034], .028), .008); aba = lambda p: caixa(p, [0, .806, -.392], [.120, .034, .040], .022)
    tiras = lambda p: np.minimum(np.minimum(caixa(esp(p), [.068, .760, -.424], [.016, .062, .010], .007), caixa(esp(p), [.216, .745, -.262], [.010, .060, .015], .007)), inter(np.abs(np.hypot(p[..., 1] - 1.045, p[..., 2] + .285) - .070) - .007, np.abs(np.abs(p[..., 0]) - .092) - .017, .005))
    fivm = lambda p: np.minimum(fv(esp(p), [.068, .772, -.436], 0, 0, .025, .019), fv(esp(p), [.092, 1.030, -.362], 0, 0, .026, .019))
    est = lambda p: cil(p, [0, 1.045, -.285], .064, .188, .016, 0)
    def c_est(p, n): r, a = np.hypot(p[:, 1] - 1.045, p[:, 2] + .285), np.arctan2(p[:, 1] - 1.045, p[:, 2] + .285); e = (np.abs(p[:, 0]) > .180) * sm(.2, .8, np.abs(((r / .020 - a / (2 * np.pi)) % 1) - .5) * 2); return mistura(hexa(0x8a8a52)[None].repeat(len(p), 0), hexa(0x4f5130), e)
    P += [Peca('camisa', [[-.44, .54, -.26], [.44, 1.10, .26]], .0105, cam, 760, lisa(0xe6e3e4), p_manga, asp=.9), Peca('gola', [[-.17, .95, -.17], [.17, 1.10, .19]], .007, rib, 200, lisa(0xd8d5d7), um(I['peito']), asp=.9),
          Peca('alcas', [[-.27, .62, -.26], [.27, 1.08, .24]], .0085, lambda p: faixa(p, .011, .037, .012), 560, lisa(PET), p_tronco, asp=.85), Peca('alcas2', [[-.27, .64, -.26], [.27, 1.10, .25]], .0075, lambda p: faixa(p, .007, .018, .024), 360, lisa(LAR), p_tronco, asp=.8), Peca('fivelas', [[-.22, .74, .05], [.22, .95, .25]], .0055, fiv, 150, lisa(0xdcc9a0), p_tronco, asp=.5),
          Peca('mochila', [[-.25, .60, -.45], [.25, 1.03, -.16]], .0105, mo, 620, lisa(PET), um(I['peito']), asp=.82, liso=.014), Peca('abam', [[-.14, .75, -.45], [.14, .86, -.33]], .0085, aba, 120, lisa(0x1c6b6d), um(I['peito']), asp=.82), Peca('tirasm', [[-.25, .66, -.46], [.25, 1.14, -.18]], .0065, tiras, 300, lisa(LAR), um(I['peito']), asp=.8), Peca('fivelam', [[-.13, .73, -.46], [.13, 1.07, -.34]], .0055, fivm, 130, lisa(0xdcc9a0), um(I['peito']), asp=.5), Peca('esteira', [[-.22, .96, -.37], [.22, 1.13, -.20]], .0085, est, 260, c_est, um(I['peito']), asp=.92)]
    # calça de bolsos, punho de elástico, tênis de trilha
    cal = lambda p: un(inter(un(quadril(p), perna(p, .120, .104), .05) - dobra(p, .19, .4, .008, .055) - dobra(p, .345, 1.7, .006, .05) - dobra(p, .50, 2.2, .005, .05), .165 - p[..., 1], .030), inter(cap(esp(p), [.133, .25, 0], [.138, .10, -.010], .090, .084), np.abs(p[..., 1] - .150) - .022, .012), .012)
    bols = lambda p: un(caixa(rot(esp(p) - V3(.226, .405, .004), 0, 0, 4), [0, 0, 0], [.020, .066, .062], .014), caixa(rot(esp(p) - V3(.229, .455, .004), 0, 0, 4), [0, 0, 0], [.023, .020, .068], .010), .006)
    def c_tn(p, n): s = tenis(p)[2]; a = sm(.030, .045, np.abs(s[:, 0])) * sm(.135, .115, s[:, 1]) * sm(.055, .065, s[:, 1]) * sm(.125, .10, np.abs(s[:, 2] - .03)); return mistura(hexa(0xd3ae7c)[None].repeat(len(p), 0), hexa(0x8d7a58), a)
    def sola(p): s = tenis(p)[2]; return inter(el(s * V3(1, 0, 1), [0, 0, .040], [.097, 1, .178]), np.abs(s[..., 1] - .030) - .030 + .006 * (np.sin(s[..., 2] * 130) > 0) * (s[..., 1] < .03), .012)
    def cad(p): C0, _, s = tenis(p); return inter(casca(C0, .004, .008), np.minimum.reduce([np.maximum(np.abs(s[..., 2] - z) - .0085, np.abs(s[..., 0]) - .038) for z in (.064, .092, .118)]), .004)
    P += [Peca('calca', [[-.29, .10, -.21], [.29, .74, .21]], .0115, cal, 720, lisa(OLV), p_perna, asp=.92), Peca('bolsos', [[-.27, .32, -.08], [.27, .49, .09]], .0085, bols, 200, lisa(0x696c47), p_perna, asp=.92), Peca('tenis', [[-.28, .0, -.17], [.28, .23, .26]], .0095, lambda p: tenis(p)[0], 500, c_tn, p_pe, asp=.8), Peca('sola', [[-.28, -.01, -.18], [.28, .08, .27]], .0085, sola, 260, lisa(0x5a4d42), p_pe, asp=.85), Peca('cadarco', [[-.24, .08, .0], [.24, .20, .22]], .006, cad, 180, lisa(0xe6c999), p_pe, asp=.9)]
    bo = da_mao(*BOLA); P.append(Peca('bola', [bo - .075, bo + .075], .0075, lambda p: el(p, bo, [.060] * 3), 260, lisa(0xf0842a), um(I['coisaE']), asp=.5, tipo=8)); q['bola'] = [float(x) for x in bo]
    return q, P, OSSOS

# ---------- Crisinhe ----------
def coroa(o, e=1.):
    """Coroa de desenho: faixa embaixo, três pontas e bolinhas."""
    o = o / e; s = np.abs(o[..., 0]); faixa = caixa(o, [0, -.020, 0], [.036, .010, .011], .006); pontas = inter(np.maximum(np.abs(o[..., 2]) - .007, 0) + np.maximum(o[..., 1] - np.maximum(.030 - 2.0 * s, .030 - 2.0 * np.abs(s - .034) + .0), -.022 - o[..., 1]) * .45, s - .0385, .004)
    d = un(faixa, pontas, .006); return un(d, np.minimum(el(o, [0, .034, 0], [.0085] * 3), el(esp(o), [.036, .032, 0], [.0078] * 3)), .003) * e
def tatuagem():
    """Desenho tribal do braço inteiro: faixas de lâminas, ondas, triângulos e espirais. 128 (em volta) por 256 (do ombro ao punho)."""
    from PIL import Image, ImageDraw
    W, H, k = 128, 256, 6; im = Image.new('L', (W * k * 3, H * k), 0); d = ImageDraw.Draw(im); L_ = lambda p: [(float(x) * k + W * k, float(y) * k) for x, y in p]; cop = (-1, 0, 1)
    def forma(p, c=255): [d.polygon(L_([(x + W * n, y) for x, y in p]), fill=c) for n in cop]
    def traco(p, w, c=255): [d.line(L_([(x + W * n, y) for x, y in p]), fill=c, width=int(w * k), joint='curve') for n in cop]
    def lamina(x, y, c, a, g, vira=1): t = np.linspace(0, 1, 18); cx = x + np.cos(a) * c * t - np.sin(a) * vira * g * np.sin(np.pi * t) ** 1.0 * 1.6; cy = y + np.sin(a) * c * t + np.cos(a) * vira * g * np.sin(np.pi * t) * 1.6; w = g * np.sin(np.pi * np.clip(t * .9 + .05, 0, 1)) ** .8 * .75; nx, ny = -np.gradient(cy), np.gradient(cx); m = np.hypot(nx, ny) + 1e-6; forma(list(zip(cx + nx / m * w, cy + ny / m * w)) + list(zip(cx - nx / m * w, cy - ny / m * w))[::-1])
    def espiral(x, y, r, v=1): a = np.linspace(0, 3.3 * np.pi, 46); rr = r * (1 - a / (3.3 * np.pi)) ** .85; traco(list(zip(x + np.cos(a) * rr * v, y + np.sin(a) * rr)), r * .24)
    def linha(y, w, o=0, f=2): x = np.linspace(-4, W + 4, 80); traco(list(zip(x, y + o * np.sin(x / W * 2 * np.pi * f))), w)
    y = 4
    for i in range(4): espiral(16 + 32 * i, 28, 12.5, 1 if i % 2 else -1); lamina(1 + 32 * i, 47, 30, -.45, 5.0); lamina(4 + 32 * i, 9, 25, .1, 3.5, -1)
    linha(56, 3.5, 2); [forma([(8 * i, 72), (8 * i + 4, 61), (8 * i + 8, 72)]) for i in range(16)]; linha(76, 3)
    for i in range(3): x = 21 + 42.67 * i; [lamina(x - 20, 100, 44, .55 * v, 6.5, v) for v in (1, -1)]; lamina(x - 2, 84, 34, np.pi / 2, 4.5); espiral(x + 21, 88, 7, -1); espiral(x + 21, 114, 7)
    linha(126, 3.5, 2.5, 3); linha(133, 2, 2.5, 3)
    for i in range(8): lamina(16 * i, 156, 21, -1.0, 4.4); lamina(16 * i + 6, 141, 17, .9, 2.6, -1)
    linha(163, 3); [forma([(10.67 * i, 167), (10.67 * i + 10.67, 167), (10.67 * i + 5.33, 179)]) for i in range(12)]; linha(184, 3)
    for i in range(4): espiral(16 + 32 * i, 202, 11.5, -1 if i % 2 else 1); lamina(2 + 32 * i, 219, 29, -.35, 4.5)
    linha(226, 3, 1.5); [lamina(12.8 * i, 242, 15, -.9, 3.6) for i in range(10)]; linha(248, 4)
    return np.array(im.crop((W * k, 0, 2 * W * k, H * k)).resize((W, H), Image.LANCZOS))
def crisinhe():
    q = dict(barba=[0x523a30, .80], largo=.975, queixo=.99, nariz=1.0, by=1.300, bw=.112, dy=0., sorri=.95, abre=.20, torto=1., pele=0xe9ab82, iris=0x4a2c1a, cabelo=0x1f1818, olho=1.); R = np.random.default_rng(23); j = lambda a: R.uniform(-a, a); OU, ROXO = 0xe3ab3c, 0x6a2c9c
    P = base(q, 0xe9ab82, 0xdb7f62, None, 'aberta', 'aberta', tat=4, olho=False, forte=1.12); cab = P[0].f
    fb, _ = barba_cheia(cab, .007, 1.10, 1.); P.append(Peca('barba', [[-.45, 1.05, -.16], [.45, 1.54, .48]], .0105, fb, 680, lambda p, n: mistura(hexa(0x61463a)[None].repeat(len(p), 0), hexa(0x4a342b), np.clip(.5 + .5 * ruido(p, 60), 0, 1)), p_cabeca, asp=.88, tipo=5, liso=.008))
    # óculos esportivo espelhado, de uma peça só, que abraça o rosto
    arco_ = lambda p: (np.hypot(p[..., 0] / .404, (p[..., 2] + .020) / .458) - 1) * .42; cima = lambda p: 1.604 - .012 * sm(.05, .36, np.abs(p[..., 0])); embaixo = lambda p: (lambda s: 1.468 - .040 * np.exp(-((s - .165) / .095) ** 2) + .050 * sm(.20, .385, s))(np.abs(p[..., 0])); nariz = lambda p: el(p, [0, 1.425, .42], [.050, .070, .2])
    regiao = lambda p, g: np.maximum(np.maximum(np.maximum(p[..., 1] - cima(p), embaixo(p) - p[..., 1]) - g, .115 - g * 2 - p[..., 2]), -(nariz(p) + g))
    visor = lambda p: inter(np.abs(arco_(p)) - .007, regiao(p, 0.), .006); aro = lambda p: un(inter(np.abs(arco_(p)) - .013, np.maximum(regiao(p, .010), -regiao(p, -.006)), .006), cap(esp(p) * V3(1, 1, 1), [.396, 1.560, .125], [.418, 1.520, -.050], .019, .013), .010)
    P += [Peca('visor', [[-.43, 1.42, .09], [.43, 1.63, .47]], .0085, visor, 420, lambda p, n: mistura(mistura(hexa(0x2f7df0)[None].repeat(len(p), 0), hexa(0x6a34dc), sm(.06, .36, np.abs(p[:, 0] + .05))), hexa(0x3a1d8c), sm(1.56, 1.43, p[:, 1]) * .7), um(I['cabeca']), asp=.07, metal=.35, tipo=3, liso=.016, sombra=.2), Peca('armacao', [[-.46, 1.40, -.08], [.46, 1.65, .48]], .0085, aro, 620, lisa(0x1b1c24), um(I['cabeca']), asp=.35)]
    # cabelo ondulado, penteado para cima e para trás
    F = []
    for a in np.linspace(-58, 58, 9): F.append((mecha(q, (a + 6, 34 + 3 * (a / 58) ** 2 + j(2)), (a * .8 - 14 + j(6), 80 + j(5)), 1.02, 1.36 - .14 * abs(a / 58), 1.15, n=9, torce=13 * (1 if a > 0 else .6)), .064 + j(.006)))
    for l in (1, -1):
        for a, b in ((68, 6), (80, -10), (94, 8), (110, 0), (126, -12)): F.append((mecha(q, (l * (a - 20) + j(5), 52 + j(6)), (l * (a + 12) + j(5), b + j(4)), 1.03, 1.15, 1.05, torce=l * 9), .060 + j(.006)))
    for a in np.linspace(138, 222, 6): F.append((mecha(q, (a + j(8), 70), (a + j(10), -22 + j(8)), 1.03, 1.17, 1.06, torce=12 * (-1) ** int(a / 17)), .070 + j(.008))); F.append((mecha(q, (a + 8 + j(8), 28), (a + j(8), -40 + j(4)), 1.04, 1.10, 1.05, torce=j(12)), .058))
    for i in range(9): a = i * 137.5; F.append((mecha(q, (a, 84 - i * 2.4), (a + 70 + j(30), 54 + j(8)), 1.06, 1.24, 1.14, torce=20), .064 + j(.008)))
    liso = touca(q, testa=1.80, lado=.355, nuca=1.28); ch = Cabelo('cabelo', [[-.56, 1.20, -.58], [.56, 2.20, .56]], .0125, liso, F, 2450, lambda p, n: mistura(hexa(0x1f1818)[None].repeat(len(p), 0), hexa(0x46342d), np.clip(.35 * sm(-.1, 1, n[:, 1]) + .22 * ruido(p, 22), 0, 1)), um(I['cabeca']), asp=.46, liso=.018); ch.talha = lambda p, D: tira(D, aro(p) - .004, .006); P += [ch, sobra(lisa(0x241918), .0200, .022, .080, dy=.026)]
    # camiseta preta com fios dourados
    PT = 0x2b2a30; corpo = lambda p: tira(un(tronco(p, .016), manga(p, .60, .022)[0], .04), cap(p, [0, 1.01, .012], [0, 1.25, .03], .118, .17), .012); rug = lambda p: corpo(p) - .004 * np.sin((p[..., 1] - .2 * np.abs(p[..., 0])) * 62 + 2 * np.sin(p[..., 0] * 9)) * sm(.80, .66, p[..., 1])
    bainha = lambda p: (lambda d, t: inter(d - .006, np.abs(t - .565) * .235 - .011, .005))(*manga(p, .60, .022))
    cin0 = lambda p: un(quadril(p), tronco(p, .016), .03); cinto = lambda p: inter(casca(cin0(p), .018, .013), np.abs(p[..., 1] - .612) - .030, .010); fiv = lambda p: coroa(p - V3(0, .612, .192), 1.30)
    cal = lambda p: inter(un(quadril(p), perna(p, .112, .090), .05) - dobra(p, .36, 1.7, .006, .05) - dobra(p, .50, 2.2, .005, .05), .22 - p[..., 1], .01)
    # botas de cano, com a beirada dourada virada
    def bota(p): C0, _, s = tenis(p); c = cap(esp(p), [.134, .262, .006], [.139, .10, -.014], .104, .086); c = inter(c, p[..., 1] - .285, .012); return un(C0, c, .04)
    virada = lambda p: inter(casca(cap(esp(p), [.134, .262, .006], [.139, .10, -.014], .104, .086), .004, .014), np.abs(p[..., 1] - .272) - .024, .012)
    sola = lambda p: (lambda s: inter(el(s * V3(1, 0, 1), [0, 0, .040], [.095, 1, .174]), np.abs(s[..., 1] - .022) - .022, .012))(tenis(p)[2])
    pulso = lambda p: (lambda m: anel(m, [-.040, 0, 0], .0485, .0125, 0))(na_mao(p * V3(-1, 1, 1)) + 9. * (p[..., :1] > 0))
    P += [Peca('camisa', [[-.44, .58, -.24], [.44, 1.10, .24]], .0105, lambda p: inter(rug(p), .598 - p[..., 1], .01), 680, lisa(PT), p_manga, asp=.85), Peca('bainha', [[-.46, .70, -.15], [.46, .94, .15]], .008, bainha, 260, lisa(OU), p_manga, asp=.38, metal=.45),
          Peca('calca', [[-.27, .20, -.20], [.27, .74, .20]], .0115, cal, 620, lisa(0x4b3168), p_perna, asp=.9), Peca('cinto', [[-.27, .56, -.22], [.27, .66, .24]], .0085, cinto, 260, lisa(0x1f1d24), um(0), asp=.5), Peca('fivelac', [[-.07, .55, .15], [.07, .68, .22]], .005, fiv, 330, lisa(OU), um(0), asp=.3, metal=.5),
          Peca('bota', [[-.28, .0, -.17], [.28, .31, .25]], .0098, bota, 640, lisa(0x25222b), lambda p: (lambda c: {I['peE']: (1 - c) * (p[:, 0] > 0), I['peD']: (1 - c) * (p[:, 0] <= 0), I['canelaE']: c * (p[:, 0] > 0), I['canelaD']: c * (p[:, 0] <= 0)})(sm(.11, .19, p[:, 1])), asp=.42), Peca('virada', [[-.28, .23, -.14], [.28, .31, .15]], .0085, virada, 240, lisa(OU), lados('canela'), asp=.38, metal=.45), Peca('sola', [[-.28, -.01, -.18], [.28, .06, .26]], .0085, sola, 200, lisa(0x15131a), p_pe, asp=.8), Peca('pulseira', [[-.60, .50, -.10], [-.36, .74, .15]], .0055, pulso, 150, lisa(0xf5d020), um(I['anteD']), asp=.5)]
    # gola da capa: um rolo de pano que descansa nos ombros e fecha no broche
    def rolo(p):
        a = np.arctan2(p[..., 0] / .222, (p[..., 2] + .018) / .170); f = np.clip(np.cos(a), 0, 1) ** 2; r = np.hypot(p[..., 0] / .222, (p[..., 2] + .018) / .170); y0 = 1.030 - .085 * f + .010 * np.cos(2 * a); d = np.hypot((r - 1) * .19 * .78, (p[..., 1] - y0) * 1.05); return d - (.047 - .012 * f) - .0055 * np.sin(a * 3 + (p[..., 1] - y0) * 75) 
    fio = lambda p: (lambda a, r: np.hypot((r - 1.235 + .05 * np.clip(np.cos(a), 0, 1) ** 2) * .19, p[..., 1] - (.992 - .070 * np.clip(np.cos(a), 0, 1) ** 2)) - .0105)(np.arctan2(p[..., 0] / .222, (p[..., 2] + .018) / .170), np.hypot(p[..., 0] / .222, (p[..., 2] + .018) / .170))
    P += [Peca('rolo', [[-.32, .88, -.27], [.32, 1.12, .25]], .0095, rolo, 760, lambda p, n: mistura(hexa(ROXO)[None].repeat(len(p), 0), hexa(0x7f3bb6), sm(0, 1, n[:, 1]) * .6), um(I['peito']), asp=.9, liso=.010), Peca('fio', [[-.33, .88, -.28], [.33, 1.03, .25]], .0065, fio, 420, lisa(OU), um(I['peito']), asp=.38, metal=.45), Peca('broche', [[-.08, .87, .10], [.08, 1.03, .27]], .0050, lambda p: coroa(rot(p - V3(0, .945, .208), -14, 0, 0), 1.45), 420, lisa(0xf0bd3e), um(I['peito']), asp=.28, metal=.55)]
    P.append(capa_de_pano()); q['tatu'] = 1
    return q, P, com_capa()
def capa_de_pano():
    """A capa: um pano de verdade, com dobras, frente e costas, e um cordão dourado na beirada."""
    nu, nv = 21, 12; U, W = np.meshgrid(np.linspace(-1, 1, nu), np.linspace(0, 1, nv), indexing='ij'); U, W = U.ravel(), W.ravel()
    def pano(u, v): v = np.maximum(v, 1e-4); return np.stack([u * (.215 + .215 * v ** .8), 1.015 - .855 * v + .018 * u * u, -.165 - .050 * (1 - u * u) - .115 * v ** 1.15 + .085 * np.abs(u) ** 3 * (1 - v) ** 2 + .036 * v ** .7 * np.sin(u * 3.4 * np.pi)], -1).astype(f4)
    p = pano(U, W); i = np.arange(nu * nv).reshape(nu, nv); A, B, C, D = i[:-1, :-1].ravel(), i[1:, :-1].ravel(), i[1:, 1:].ravel(), i[:-1, 1:].ravel(); f = np.r_[np.c_[A, C, B], np.c_[A, D, C]]; e = 1e-3; n = np.cross(pano(U + e, W) - pano(U - e, W), pano(U, W + e) - pano(U, W - e)); n /= np.linalg.norm(n, axis=1, keepdims=True); n *= np.sign(-n[:, 2:3]).mean() or 1; fora = p + n * .006; dentro = p - n * .006; fn = np.cross(fora[f[:, 1]] - fora[f[:, 0]], fora[f[:, 2]] - fora[f[:, 0]])
    if (fn * n[f[:, 0]]).sum() < 0: f = f[:, ::-1]
    dobra_ = np.clip(.5 + .5 * np.sin(U * 3.4 * np.pi), 0, 1) * W ** .7; cf = hexa(0x7a33b0)[None] * (1 - .30 * dobra_[:, None]); cd = hexa(0x43215f)[None].repeat(len(p), 0); q = len(p)
    t = np.linspace(0, 1, 15); uv = np.r_[np.c_[np.full(15, -1.), t], np.c_[np.linspace(-1, 1, 25)[1:-1], np.ones(23)], np.c_[np.full(15, 1.), t[::-1]]]; c = pano(uv[:, 0], uv[:, 1]); g = np.gradient(c, axis=0); g /= np.linalg.norm(g, axis=1, keepdims=True); x = np.cross(g, V3(0, 0, 1)); x /= np.linalg.norm(x, axis=1, keepdims=True); y = np.cross(g, x); m, k = len(c), 5; an = np.arange(k) / k * 2 * np.pi
    tubo = (c[:, None] + .0125 * (np.cos(an)[None, :, None] * x[:, None] + np.sin(an)[None, :, None] * y[:, None])).reshape(-1, 3); a, b = np.meshgrid(np.arange(m - 1), np.arange(k), indexing='ij'); a, b = a.ravel(), b.ravel(); b2 = (b + 1) % k; ft = np.r_[np.c_[a * k + b, (a + 1) * k + b2, (a + 1) * k + b], np.c_[a * k + b, a * k + b2, (a + 1) * k + b2]]; nt = np.cross(tubo[ft[:, 1]] - tubo[ft[:, 0]], tubo[ft[:, 2]] - tubo[ft[:, 0]])
    if (nt * (tubo[ft[:, 0]] - c[ft[:, 0] // k])).sum() < 0: ft = ft[:, ::-1]
    uu, vv = np.r_[U, U, np.repeat(uv[:, 0], k)], np.r_[W, W, np.repeat(uv[:, 1], k)]
    def peso(_):
        r = {}; lat = {'D': np.clip(-uu, 0, 1), 'E': np.clip(uu, 0, 1)}; lat['M'] = 1 - lat['D'] - lat['E']; s = vv * 3 - .35; lin = [1 - sm(0, 1, s), sm(0, 1, s) * (1 - sm(1, 2, s)), sm(1, 2, s)]
        for n_, l in lat.items():
            for z in range(3): r[I[f'capa{n_}{z}']] = l * lin[z]
        return r
    k_ = Pronta('capa', np.r_[fora, dentro, tubo], np.r_[f, f[:, ::-1] + q, ft + 2 * q], np.r_[cf, cd, hexa(0xe3ab3c)[None].repeat(len(tubo), 0)], peso, asp=.9); k_.ouro = 2 * q; return k_

# ---------- juntar, pintar e guardar ----------

# ---------- peças que ligam e desligam ----------
def armadura():
    """A armadura que o Leleco inventou: turquesa e dourada, toda redonda, com foguetinhos nos pés. Usa os ossos dele; o jogo esconde a roupa de baixo."""
    TQ, TQ2, AZ, OU = 0x44cdc6, 0x229a9c, 0x3b5675, 0xf0bb50; q = dict(largo=.965, queixo=.92, nariz=.88); P = []
    def por(nome, cx, h, f, n, cor, osso, **o): P.append(Peca(nome, cx, h, f, int(n * (.80 if n > 200 else .9)), lisa(cor) if isinstance(cor, int) else cor, osso, **({'asp': .34, 'metal': .18} | o)))
    tr = lambda p, g=.022: un(tronco(p, g), quadril(p) - g + .012, .05)
    # barriga sanfonada e pernas de tecido azul
    anel_ = lambda p: np.cos((p[..., 1] - .690) / .056 * 2 * np.pi); por('barriga', [[-.27, .55, -.23], [.27, .90, .23]], .0105, lambda p: inter(tr(p) - .009 * anel_(p), np.maximum(.59 - p[..., 1], p[..., 1] - .87), .01), 400, lambda p, n: mistura(hexa(AZ)[None].repeat(len(p), 0), hexa(TQ2), sm(-.15, .25, anel_(p))), p_tronco, asp=.5, metal=.1)
    por('malhap', [[-.27, .12, -.20], [.27, .66, .20]], .0115, lambda p: calca(p, .15, .0) + .004, 320, AZ, p_perna, asp=.75, metal=0.)
    # peito redondo, com a borda de baixo em curva, gola dourada e uma chave em relevo
    bruto = lambda p: un(un(el(p, [0, .895, -.002], [.236, .122, .186]), el(esp(p), [.088, .900, .088], [.112, .088, .098]), .05), tronco(p, .034), .03)
    pla = lambda p: tira(inter(bruto(p), .795 + .55 * p[..., 0] ** 2 - p[..., 1], .016), cap(p, [0, 1.015, .0], [0, 1.2, .02], .118, .16), .012); por('peitoral', [[-.29, .76, -.25], [.29, 1.07, .26]], .0105, pla, 480, TQ, um(I['peito']), liso=.016)
    friso = lambda p: inter(casca(bruto(p), .004, .010), np.abs(p[..., 1] - .803 - .55 * p[..., 0] ** 2) - .012, .007); por('friso', [[-.29, .76, -.25], [.29, .90, .26]], .0080, friso, 300, OU, um(I['peito']), asp=.28, metal=.6)
    por('golao', [[-.18, .96, -.18], [.18, 1.08, .20]], .0080, lambda p: anel(rot(p - V3(0, 1.022, .004), 8), [0, 0, 0], .132, .0235), 210, OU, um(I['peito']), asp=.28, metal=.6)
    def chave2(p): o = rot(p - V3(0, .898, 0), 0, 0, -38); x, y = o[..., 0], o[..., 1]; z0 = V3(1, 1, 0); m = o * z0; d = cap(m, [0, -.045, 0], [0, .025, 0], .0125); d = un(d, tira(el(m * V3(1, 1, 1), [0, .050, 0], [.034, .034, 9]), caixa(m, [0, .078, 0], [.0125, .030, 9], .004), .004), .012); return un(d, tira(el(m, [0, -.058, 0], [.024, .024, 9]), el(m, [0, -.058, 0], [.0095, .0095, 9]), .003), .008)
    por('chaver', [[-.09, .80, .08], [.09, .99, .26]], .0060, lambda p: inter(casca(bruto(p), .004, .009), np.maximum(chave2(p), -p[..., 2]), .005), 300, OU, um(I['peito']), asp=.26, metal=.6)
    por('mochilinha', [[-.17, .74, -.35], [.17, 1.0, -.10]], .0100, lambda p: un(caixa(p, [0, .875, -.215], [.118, .098, .070], .045), cap(esp(p), [.088, .800, -.245], [.088, .955, -.245], .046), .03), 260, TQ2, um(I['peito'])); por('bocais2', [[-.17, .72, -.33], [.17, .80, -.18]], .0080, lambda p: cap(esp(p), [.088, .755, -.245], [.088, .775, -.245], .040, .030), 130, OU, um(I['peito']), asp=.28, metal=.6)
    # cinto
    cin = lambda p: inter(casca(tr(p, .018), .018, .016), np.abs(p[..., 1] - .600) - .028, .012); por('cintura', [[-.28, .55, -.22], [.28, .65, .25]], .0085, cin, 260, OU, um(0), asp=.28, metal=.6)
    por('fecho', [[-.08, .55, .14], [.08, .66, .24]], .0065, lambda p: caixa(p, [0, .602, .186], [.056, .038, .022], .018), 90, TQ, um(0))
    # ombros, braços com luva, manoplas
    dbr = (COTOVELO - OMBRO) / np.linalg.norm(COTOVELO - OMBRO)
    omb = lambda p: (lambda s: inter(casca(el(s, OMBRO + V3(.022, .020, 0), [.112, .104, .118]), 0, .013), .0 + (s - OMBRO) @ dbr - .070, .012))(esp(p)); pO = lambda p: {k: v for n, l in (('E', p[:, 0] > 0), ('D', p[:, 0] <= 0)) for k, v in ((I['braco' + n], .72 * l),)} | {2: np.full(len(p), .28, f4)}
    por('ombreira', [[-.37, .82, -.15], [.37, 1.09, .15]], .0090, lambda p: un(omb(p), inter(el(esp(p), OMBRO + V3(.022, .020, 0), [.108, .100, .114]), (esp(p) - OMBRO) @ dbr - .060, .01), .004), 380, TQ, pO, liso=.014)
    por('ombrof', [[-.37, .80, -.16], [.37, 1.03, .16]], .0080, lambda p: (lambda s: inter(casca(el(s, OMBRO + V3(.022, .020, 0), [.118, .110, .124]), 0, .010), np.abs((s - OMBRO) @ dbr - .068) - .011, .006))(esp(p)), 260, OU, pO, asp=.28, metal=.6)
    for l, n, m in ((1, 'E', 'aberta'), (-1, 'D', 'punho')): por('braco' + n, [[.15 if l > 0 else -.71, .33, -.17], [.71 if l > 0 else -.15, 1.04, .23]], .0078, lambda p, m=m: un(braco(p) - .008, mao(p, m) - .0075, .020), 540, lambda p, n: mistura(hexa(AZ)[None].repeat(len(p), 0), hexa(TQ2), sm(.0, .02, na_mao(p)[..., 0])), p_mao(m), asp=.55, metal=.05)
    def man(p): s = esp(p); a, b = COTOVELO + (PUNHO - COTOVELO) * .20, PUNHO - BR * .012; t = (s - a) @ BR / np.linalg.norm(b - a); return inter(inter(cap(s, a, b, .068, .084), ((s - b) @ BR), .012), -((s - a) @ BR), .012)
    pA = lambda p: {I['anteE']: (p[:, 0] > 0).astype(f4), I['anteD']: (p[:, 0] <= 0).astype(f4)}
    por('manopla', [[-.58, .53, -.14], [.58, .80, .15]], .0095, man, 330, TQ, pA, liso=.014); por('punhof', [[-.58, .50, -.12], [.58, .68, .17]], .0080, lambda p: (lambda s: np.hypot(np.linalg.norm((s - (PUNHO - BR * .016)) - ((s - (PUNHO - BR * .016)) @ BR)[..., None] * BR, axis=-1) - .076, (s - (PUNHO - BR * .016)) @ BR) - .0145)(esp(p)), 260, OU, pA, asp=.28, metal=.6)
    # pernas: coxa, joelho redondo, canela e bota de foguete
    coxa = lambda p: inter(casca(perna(p, .110, .094), .020, .015), el(esp(p), [.160, .462, .050], [.118, .088, .150]), .018); por('coxas', [[-.28, .36, -.15], [.28, .56, .20]], .0095, coxa, 300, TQ, lados('coxa'))
    por('joelhos', [[-.22, .26, .04], [.22, .41, .17]], .0075, lambda p: el(esp(p), [.130, .345, .100], [.060, .054, .042]), 170, OU, lados('canela'), asp=.28, metal=.6)
    can = lambda p: (lambda s: inter(cap(s, [.131, .290, .008], [.140, .115, -.008], .112, .112), np.maximum(s[..., 1] - .285, .120 - s[..., 1]), .014))(esp(p)); por('canelas', [[-.28, .10, -.15], [.28, .31, .15]], .0095, can, 320, TQ, lados('canela'), liso=.014)
    por('canelaf', [[-.28, .26, -.14], [.28, .32, .16]], .0075, lambda p: (lambda s: anel(s, [.131, .286, .008], .103, .0155))(esp(p)), 220, OU, lados('canela'), asp=.28, metal=.6)
    pe_ = lambda p: un(tenis(p)[0] - .016, inter(cap(esp(p), [.140, .150, -.010], [.142, .08, -.010], .098, .105), .05 - p[..., 1], .01), .03); por('pes', [[-.29, .03, -.16], [.29, .22, .28]], .0100, lambda p: tira(pe_(p) + .016 * sm(.118, .136, tenis(p)[2][..., 2]), cap(esp(p), [.140, .165, -.01], [.140, .3, -.01], .083), .01), 360, TQ2, p_pe, liso=.014)
    por('solas', [[-.29, -.01, -.19], [.29, .08, .29]], .0090, lambda p: inter(tenis(p)[1] - .012, .001 - p[..., 1], .004), 200, AZ, p_pe, asp=.7, metal=0.)
    biqueira = lambda p: inter(pe_(p) - .007, .115 - tenis(p)[2][..., 2], .010); por('bicos', [[-.27, .03, .08], [.27, .16, .29]], .0080, biqueira, 170, OU, p_pe, asp=.28, metal=.6)
    # foguetinhos: um de cada lado do calcanhar, com a boca virada para baixo
    def foguete(p):
        s = esp(p); d = np.full(p.shape[:-1], 9., f4)
        for c in ((.252, .0, -.040), (.142, .0, -.155)): o = s - V3(*c); d = np.minimum(d, un(cap(o, [0, .108, 0], [0, .165, 0], .036, .026), inter(cap(o, [0, .040, 0], [0, .110, 0], .046, .030), .034 - o[..., 1], .006), .01)); d = tira(d, cap(o, [0, .0, 0], [0, .060, 0], .036, .026), .004)
        return d
    por('foguetes', [[-.32, .01, -.22], [.32, .22, .03]], .0070, foguete, 450, lambda p, n: mistura(hexa(OU)[None].repeat(len(p), 0), hexa(TQ), sm(.108, .114, p[:, 1])), p_pe, asp=.28, metal=.5)
    # cabeça: fones redondos, a base onde os óculos encaixam e os bracinhos que os seguram
    C = no_cranio(0, 46, 1.0, q); eix = lambda p: rot(p - C, -46, 0, 0); lente = lambda p: rot(esp(eix(p)) - V3(.128, 0, .048), 0, 16, 0)
    fone = lambda p: (lambda s: un(cil(s, [.462, 1.490, -.010], .088, .030, .018, 0), el(s, [.488, 1.490, -.010], [.034, .062, .062]), .006))(esp(p)); por('fones', [[-.54, 1.39, -.11], [.54, 1.59, .09]], .0085, fone, 320, lambda p, n: mistura(hexa(OU)[None].repeat(len(p), 0), hexa(TQ), sm(.072, .064, np.hypot(p[:, 1] - 1.490, p[:, 2] + .010)) * (np.abs(p[:, 0]) > .47)), um(I['cabeca']), asp=.30, metal=.45)
    por('antena', [[.44, 1.55, -.08], [.60, 1.86, .06]], .0070, lambda p: np.minimum(cap(p, [.478, 1.56, -.010], [.515, 1.77, -.018], .0115, .0085), el(p, [.520, 1.795, -.019], [.030, .030, .030])), 130, OU, um(I['cabeca']), asp=.28, metal=.6)
    top = lambda p, f: el(p, CC, CR * V3(q['largo'], 1, 1) * f); faixa = lambda p: np.abs((p - V3(0, 1.490, -.01)) @ V3(0, -np.sin(np.radians(56)) * 0 + np.cos(np.radians(56)), -np.sin(np.radians(56)))) - .112
    base_ = lambda p: tira(inter(casca(top(p, 1.222), 0, .030), np.maximum(faixa(p), 1.50 - p[..., 1]), .018), np.minimum(cil(lente(p), [0, 0, .09], .124, .070, .01, 2), caixa(eix(p), [0, 0, .165], [.10, .06, .05], .02)), .008)
    por('testeira', [[-.54, 1.46, -.42], [.54, 2.12, .54]], .0110, base_, 560, TQ, um(I['cabeca']), liso=.016)
    # a viseira: a moldura turquesa em volta dos óculos e as hastes largas até os fones
    def mold(p): o = lente(p) * V3(1, 1.06, 1); e = eix(p); d = un(cil(o, [0, 0, .020], .121, .016, .012, 2), caixa(e, [0, .004, .048], [.085, .040, .016], .014), .03); return tira(d, cil(o, [0, 0, .02], .092, .09, .004, 2), .004)
    por('moldura', [[-.38, 1.62, .03], [.38, 2.10, .58]], .0085, mold, 420, TQ, um(I['oculos']), liso=.012)
    B_ = V3(.25, 1.84, .28)
    for _ in range(40): B_ = B_ - .5 * np.linalg.lstsq(np.stack([(lente((B_ + d)[None])[0] - lente(B_[None])[0]) / .001 for d in np.eye(3, dtype=f4) * .001], 1), lente(B_[None])[0] - V3(.112, 0, .018), rcond=None)[0].astype(f4)   # a beirada de fora da moldura
    A_ = V3(.466, 1.500, .000); u_ = (B_ - A_) / np.linalg.norm(B_ - A_); c_ = np.cross(u_, V3(.9, .1, .4)); c_ /= np.linalg.norm(c_)
    hast = lambda p: (lambda s: un(cap(s, A_ + c_ * .016, B_ + c_ * .022, .0165, .0150), cap(s, A_ - c_ * .016, B_ - c_ * .022, .0165, .0150), .02))(esp(p)); por('hastes', [[-.52, 1.44, -.06], [.52, 1.90, .33]], .0080, hast, 220, OU, um(I['oculos']), asp=.28, metal=.6)
    return q, P, OSSOS_L

def escudo():
    """O escudo do Tom: redondo, petróleo de borda laranja, com a patinha do Príncipe bem grande. Virado para +z, com o meio na origem."""
    P = []; PE, LA, CRE = 0x1b8a8c, 0xf5903a, 0xfff0d6; r = lambda p: np.hypot(p[..., 0], p[..., 1]); dom = lambda p: p[..., 2] - .055 * (1 - (r(p) / .30) ** 2)   # a cúpula
    def por(nome, cx, h, f, n, cor, **o): P.append(Peca(nome, cx, h, f, n, lisa(cor), um(0), **({'asp': .36, 'metal': .12} | o)))
    X = .34; por('borda', [[-X, -X, -.05], [X, X, .05]], .0085, lambda p: np.hypot(r(p) - .286, (p[..., 2] - .004) * .9) - .0300, 520, LA); por('disco', [[-X, -X, -.05], [X, X, .09]], .0080, lambda p: inter(np.abs(dom(p)) - .013, r(p) - .288, .006), 560, PE, liso=.018)
    def pata(p): m = p * V3(1, 1, 0) / 1.72; d = un(el(m, [0, -.036, 0], [.056, .042, 9]), el(esp(m), [.029, -.050, 0], [.033, .031, 9]), .02); [d := np.minimum(d, el(esp(m), c, [*t, 9])) for c, t in (([.031, .044, 0], [.0215, .029]), ([.075, .004, 0], [.0195, .0265]))]; return d * 1.72
    por('pata', [[-.19, -.19, .0], [.19, .16, .12]], .0068, lambda p: inter(np.abs(dom(p) - .015) - .014, pata(p), .010), 620, CRE, metal=0., asp=.45)
    por('alca', [[-.14, -.06, -.09], [.14, .06, .05]], .0080, lambda p: np.minimum(tira(caixa(p, [.055, 0, -.030], [.020, .045, .044], .012), caixa(p, [.055, 0, -.030], [.05, .030, .028], .01), .004), tira(caixa(p, [-.065, 0, -.030], [.020, .045, .044], .012), caixa(p, [-.065, 0, -.030], [.05, .030, .028], .01), .004)), 200, 0x8a5228, asp=.8, metal=0.)
    return {}, P, [['escudo', -1, [0, 0, 0]]]

def luva():
    """A luva do estalo do Crisinhe: roxa, fofa e grande demais, com três costuras e punho virado. Nenhuma joia."""
    RX, RE, OU = 0xa868e6, 0x5d2a96, 0xe9b44c; P = []; lado = lambda p: np.where((p[..., 0] < 0)[..., None], p, V3(-9, 9, 9)); mm = lambda p: mao(lado(p), 'aberta') - .0165; cx = [[-.74, .30, -.16], [-.38, .68, .23]]
    cost = lambda p: (lambda q_: inter(casca(mm(p), .003, .008), np.maximum(np.minimum.reduce([cap(q_ * V3(1, 1, 0), [.050, f, 0], [.084, f * 1.1, 0], .0078) for f in (.034, 0., -.034)]), .018 - q_[..., 2]), .004))(na_mao(lado(p)))
    def pu(p): s = esp(lado(p)); a = PUNHO + BR * .006; t = (s - a) @ BR; return np.hypot(np.linalg.norm(s - a - t[..., None] * BR, axis=-1) - .064, t * .62) - .0290
    P.append(Peca('luva', cx, .0072, lambda p: un(mm(p), cap(esp(lado(p)), PUNHO - BR * .045, PUNHO + BR * .02, .060, .058), .02), 1000, lisa(RX), p_mao('aberta'), asp=.72)); P.append(Peca('costura', cx, .0055, cost, 150, lisa(RE), um(I['maoD']), asp=.8)); P.append(Peca('rolo', cx, .0080, pu, 300, lisa(0xc79af2), um(I['anteD']), asp=.75))
    P.append(Peca('fiod', cx, .0070, lambda p: (lambda s, a: np.hypot(np.linalg.norm(s - a - ((s - a) @ BR)[..., None] * BR, axis=-1) - .068, (s - a) @ BR) - .0095)(esp(lado(p)), PUNHO - BR * .034), 200, lisa(OU), um(I['anteD']), asp=.32, metal=.5)); return {}, P, com_capa()
PECAS = ('armadura', 'escudo', 'luva')

CABECA = ('cabeca', 'cabelo', 'barba', 'capacete', 'aro', 'tira', 'visor', 'olhos')
def poda(k, pecas, v, f):
    """Tira os triângulos que ficam enterrados dentro de outra peça: ninguém vê, e a conta cai."""
    some = np.zeros(len(v), bool)
    for o in pecas:
        if o is k or isinstance(o, Pronta) or o.tipo == 7 or k.tipo == 7 or o.nome.startswith(('braco', 'luva')): continue
        if k.nome.startswith(('braco', 'luva')): continue
        fundo = .012 if k.nome in CABECA and o.nome in CABECA else .030; perto = np.all((v > o.cx[0]) & (v < o.cx[0] + (o.n - 1) * o.h), 1)
        if perto.any(): some[np.where(perto)[0][o.em(v[perto]) < -fundo]] = True
    if k.nome == 'cabeca': some &= ~((np.abs(v[:, 0]) > .31) & (v[:, 1] < 1.60)) & (v[:, 1] > 1.50)
    return f[~some[f].all(1)]
def reduz(pasta, pecas):
    lista = []
    for k in pecas:
        if isinstance(k, Pronta): continue
        v, f = k.malha(); f = poda(k, pecas, v, f); v.tofile(f'{pasta}/{k.nome}.v'); f.tofile(f'{pasta}/{k.nome}.f'); lista.append([k.nome, k.alvo, bool(k.liso)])
    json.dump(lista, open(f'{pasta}/lista.json', 'w')); subprocess.run(['node', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gente_reduz.mjs'), 'pecas', pasta], check=True)
    for k in pecas:
        if not isinstance(k, Pronta): k.v = np.fromfile(f'{pasta}/{k.nome}.rv', f4).reshape(-1, 3); k.f = np.fromfile(f'{pasta}/{k.nome}.rf', np.uint32).reshape(-1, 3)
def faz(nome, pasta, saida):
    t0 = time.time(); pasta = f'{pasta}/{nome}'; os.makedirs(pasta, exist_ok=True); q, P, ossos = globals()[nome]()
    for k in P:
        if isinstance(k, Pronta): continue
        if nome not in ('leleco', *PECAS) and k.nome != 'cabeca': k.alvo = int(k.alvo * (.94 if k.nome in CABECA else .86))   # os três ficam com a mesma conta de triângulos
        k.grade()
        if hasattr(k, 'talha'):
            ax = [k.cx[0, i] + np.arange(k.n[i]) * k.h for i in range(3)]; k.F = k.talha(np.stack(np.meshgrid(*ax, indexing='ij'), -1).astype(f4), k.F)
    print(nome, 'grades', round(time.time() - t0), 's', flush=True); reduz(pasta, P); solidos = [k for k in P if not isinstance(k, Pronta)]
    if nome not in PECAS: bv, bf, bc = boca(q, P[0]); P.append(Pronta('boca', bv, bf, bc, p_cabeca, asp=.35, tipo=6))
    V, N, C, AS, OS, PE, F, n0, conta, onde_v = [], [], [], [], [], [], [], 0, {}, {}
    for k in P:
        v = k.v
        if isinstance(k, Pronta): a = v[k.f]; fn = np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0]); n = np.zeros_like(v); [np.add.at(n, k.f[:, i], fn) for i in range(3)]; n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9; c = k.cores; ao = np.ones(len(v), f4)
        else:
            n = k.normal(v); c = k.cor(v, n); ao = np.zeros(len(v), f4)
            for d, w in ((.018, .30), (.045, .30), (.095, .25), (.17, .15)):
                x = v + n * d; m = np.full(len(v), 9., f4)
                for o in solidos:
                    if (o.tipo == 7 and k.tipo != 7) or not o.tampa: continue
                    dentro = np.all((v > o.cx[0] - .2) & (v < o.cx[1] + .2), 1)
                    if dentro.any(): m[dentro] = np.minimum(m[dentro], o.em(x[dentro]))
                ao += w * np.clip(m / d, 0, 1)
            ao = 1 - (1 - ao) * .80 * k.sombra
        w = k.osso(v); M = np.zeros((len(v), len(ossos)), f4)
        for i, x in w.items(): M[:, i] += x
        ids = np.argsort(-M, 1)[:, :4]; pe = np.take_along_axis(M, ids, 1); pe /= pe.sum(1, keepdims=True); pe8 = np.round(pe * 255).astype(int); pe8[:, 0] += 255 - pe8.sum(1)
        V.append(v); N.append(n); C.append(np.clip(c, 0, 1)); AS.append(np.c_[np.full(len(v), k.asp), np.full(len(v), k.metal), (k.tipo(v) if callable(k.tipo) else np.full(len(v), k.tipo)) / 255, np.clip(ao, 0, 1)]); OS.append(ids * (pe8 > 0)); PE.append(pe8); F.append(k.f + n0); onde_v[k.nome] = [n0, n0 + len(v)]; n0 += len(v); conta[k.nome] = len(k.f)
        if hasattr(k, 'ouro'): AS[-1][k.ouro:, :2] = (.38, .45)
    V, N, C, AS, OS, PE, F = [np.concatenate(x) for x in (V, N, C, AS, OS, PE, F)]; print(nome, 'pontos', len(V), 'triângulos', len(F), conta, flush=True)
    V.astype(f4).tofile(f'{pasta}/todo.v'); np.c_[N, C, AS[:, 2:3] * 12].astype(f4).tofile(f'{pasta}/todo.a'); F.astype(np.uint32).tofile(f'{pasta}/todo.f'); subprocess.run(['node', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gente_reduz.mjs'), 'leve', pasta, str(4000 if nome not in PECAS else int(len(F) * {'armadura': .44}.get(nome, .36)))], check=True); leve = np.fromfile(f'{pasta}/todo.rf', np.uint32)
    i16 = lambda a, e: np.clip(np.round(a / e * 32767), -32767, 32767).astype('<i2'); u8 = lambda a: np.clip(np.round(a * 255), 0, 255).astype('u1'); i8 = lambda a: np.clip(np.round(a * 127), -127, 127).astype('i1')
    T = [('pos', i16(V, 2.2), 'i2'), ('ind', F.astype('<u2'), 'u2'), ('leve', leve.astype('<u2'), 'u2'), ('nor', i8(N), 'i1'), ('cor', u8(C), 'u1'), ('mat', u8(AS), 'u1'), ('osso', OS.astype('u1'), 'u1'), ('peso', PE.astype('u1'), 'u1')]
    if q.get('tatu'): T.append(('tatu', tatuagem(), 'u1'))
    cab, partes, onde = {}, [], 0
    for k, a, t in T: b = a.tobytes(); b += b'\0' * (-len(b) % 4); cab[k] = [onde, a.size, t]; partes.append(b); onde += len(b)
    h = json.dumps(dict(nome=nome, rosto={k: v for k, v in q.items()}, ossos=ossos, pecas=onde_v, partes=cab), default=float, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); b = struct.pack('<I', len(h)) + h + b''.join(partes); open(f'{saida}/gente_{nome}.bin', 'wb').write(b); print(nome, len(b) // 1024, 'KB', round(time.time() - t0), 's', flush=True)
if __name__ == '__main__':
    for n in sys.argv[3:]: faz(n, sys.argv[1], sys.argv[2])
