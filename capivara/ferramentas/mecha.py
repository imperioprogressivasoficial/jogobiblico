"""Desenha a folha de mechas do pelo comprido: quatro mechas lado a lado, raiz embaixo, cada uma com dezenas de fios finos que se juntam na ponta.
python -I mecha.py <saida.webp>   (RGB = luz de cada fio, A = onde tem fio)"""
import sys, numpy as np
from PIL import Image
L, H, Q, S = 1024, 1024, 4, 2                       # tamanho, quantas mechas, e o dobro para sair lisinho
rng = np.random.default_rng(23); W = L // Q * S; HH = H * S; luz = np.zeros((HH, W * Q), 'f4'); alfa = np.zeros((HH, W * Q), 'f4'); yy = np.arange(HH) / (HH - 1); xs = np.arange(W)
for col in range(Q):
    pontas = [(rng.uniform(.24, .76), rng.uniform(.80, .99)) for _ in range((3, 4, 2, 5)[col])]; n = (150, 128, 140, 118)[col]; onda = rng.uniform(0, 6.28)
    fios = []
    for i in range(n):
        raiz = rng.uniform(.10, .90); p, alto = pontas[int(np.argmin([abs(raiz - q[0]) + rng.normal(0, .10) for q in pontas]))]; solto = rng.random() < .14
        fios.append((rng.random(), raiz, p + rng.normal(0, .10 if solto else .030), (rng.uniform(.55, .99) if solto else min(.995, alto * rng.uniform(.74, 1.02))), rng.uniform(2.6, 5.2) * (.6 if solto else 1), rng.uniform(.62, 1), rng.normal(0, .02)))
    for prof, raiz, ponta, alto, gros, tom, curva in sorted(fios):
        t = np.clip(yy / alto, 0, 1); x = raiz + (ponta - raiz) * t ** 1.55 + curva * np.sin(t * 3.1) + .012 * np.sin(t * 5 + onda) * t; larg = (gros * (1 - t ** 2.6) + .7) * S * (yy < alto); lin = np.where((larg > 0))[0]
        for j in lin:
            c = x[j] * W; r = larg[j] / 2 + 1; a, b = max(0, int(c - r - 1)), min(W, int(c + r + 2))
            if b <= a: continue
            d = (xs[a:b] - c) / (larg[j] / 2 + .3); co = np.clip((1 - np.abs(d)) * 2.2, 0, 1); v = tom * (.80 + .26 * np.sqrt(np.clip(1 - d * d, 0, 1))) * (.72 + .28 * prof)
            f = slice(col * W + a, col * W + b); k = HH - 1 - j; luz[k, f] = luz[k, f] * (1 - co) + v * co; alfa[k, f] = np.maximum(alfa[k, f], co)
# a cor dos fios se espalha pelos vãos, para não escurecer a beirada quando a folha encolhe
from scipy.ndimage import gaussian_filter
peso = gaussian_filter(alfa, 6 * S); espalha = gaussian_filter(luz * alfa, 6 * S) / np.maximum(peso, 1e-3); luz = np.where(alfa > .02, luz * alfa + espalha * (1 - alfa), espalha)
red = lambda a: a.reshape(H, S, L, S).mean((1, 3)); luz, alfa = red(luz), red(alfa); g = (np.clip(luz, 0, 1) * 255).astype('u1')
Image.fromarray(np.dstack([g, g, g, (np.clip(alfa, 0, 1) * 255).astype('u1')])).resize((768, 768), Image.LANCZOS).save(sys.argv[1], quality=82, alpha_quality=88, method=6); print('cobertura', alfa.mean().round(3))
