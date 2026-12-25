"""Ícones e telas de marca a partir das artes em desenho.
uso: python icone.py rosto.png logo.png natal.png <capivara/> <saida/icone-512.png>
rosto: só o rosto, com contorno escuro fechado; logo e natal: bicho com o nome."""
import os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
rosto, logo, natal, raiz, loja = sys.argv[1:6]
L = 1024
a = np.asarray(Image.open(rosto).convert('RGB').resize((L, L), Image.LANCZOS)).astype(float)
# o contorno marrom fecha o rosto: o que se alcança pela borda sem cruzar o contorno é fundo
escuro = a.max(2) < 150
r, _ = nd.label(~nd.binary_dilation(escuro, iterations=1))
fora = nd.binary_dilation(r == r[4, 4], iterations=2) & ~escuro
for q in (r[L // 2, 4], r[4, L // 2], r[L - 5, L // 2], r[int(L * .13), L // 2]): fora |= nd.binary_dilation(r == q, iterations=2) & ~escuro if q else fora
c, n = nd.label(~fora); c = c == (np.argmax(nd.sum(np.ones_like(c), c, range(1, n + 1))) + 1)
c = nd.binary_fill_holes(c)
alfa = np.clip(nd.gaussian_filter(nd.binary_erosion(c, iterations=1).astype(float), .9), 0, 1)
frente = Image.fromarray(np.dstack([a, alfa * 255]).round().astype('uint8'), 'RGBA')
# fundo refeito sem o rosto: degradê dos quatro cantos e o sol
k = lambda y, x: a[y:y + 12, x:x + 12].mean((0, 1))
Y, X = (q[..., None] for q in np.mgrid[0:L, 0:L] / (L - 1))
fundo = (k(0, 0) * (1 - X) + k(0, L - 12) * X) * (1 - Y) + (k(L - 12, 0) * (1 - X) + k(L - 12, L - 12) * X) * Y
sol = np.clip((.371 - np.hypot(X - .5, Y - .478)) * L + .5, 0, 1)
fundo = Image.fromarray((fundo * (1 - sol) + np.array([255, 213, 92]) * sol).round().astype('uint8'))
# ícone adaptativo: o sistema mostra 72 dos 108, então a arte encolhe e o fundo continua para fora
vis = int(L * 72 / 108); m = (L - vis) // 2
f108 = Image.new('RGBA', (L, L)); f108.alpha_composite(frente.resize((vis, vis), Image.LANCZOS), (m, m))
b108 = Image.fromarray(np.pad(np.asarray(fundo.resize((vis, vis), Image.LANCZOS)), ((m, L - vis - m),) * 2 + ((0, 0),), 'edge'))
inteiro = Image.open(rosto).convert('RGB')
os.makedirs(os.path.dirname(loja) or '.', exist_ok=True)
inteiro.resize((512, 512), Image.LANCZOS).save(loja, optimize=True)
def cantos(lado, q=.22):
    g = Image.new('L', (lado * 4,) * 2); ImageDraw.Draw(g).rounded_rectangle((0, 0, lado * 4 - 1, lado * 4 - 1), lado * 4 * q, fill=255)
    i = inteiro.resize((lado, lado), Image.LANCZOS).convert('RGBA'); i.putalpha(g.resize((lado, lado), Image.LANCZOS)); return i
res = f'{raiz}/android/app/src/main/res'
for nome, z in dict(mdpi=1, hdpi=1.5, xhdpi=2, xxhdpi=3, xxxhdpi=4).items():
    d = f'{res}/mipmap-{nome}'; os.makedirs(d, exist_ok=True); n = int(108 * z)
    f108.resize((n, n), Image.LANCZOS).save(f'{d}/icone_frente.webp', quality=92)
    b108.resize((n, n), Image.LANCZOS).save(f'{d}/icone_fundo.webp', quality=92)
    cantos(int(48 * z)).save(f'{d}/icone.webp', quality=92)
inteiro.resize((180, 180), Image.LANCZOS).quantize(200).save(f'{raiz}/public/icone-180.png', optimize=True)
cantos(64).save(f'{raiz}/public/favicon.png', optimize=True)
for arte, nome in (logo, 'logo'), (natal, 'logo_natal'):
    i = Image.open(arte).convert('RGB').resize((820, 820), Image.LANCZOS)
    # as bordas somem aos poucos para a logo se fundir com a cor da tela
    e = np.clip(np.minimum(np.arange(820), np.arange(820)[::-1]) / 84, 0, 1); e = e * e * (3 - 2 * e)
    i.putalpha(Image.fromarray((np.outer(e, e) * 255).round().astype('uint8')))
    i.save(f'{raiz}/public/arte/{nome}.webp', quality=84, method=6)
