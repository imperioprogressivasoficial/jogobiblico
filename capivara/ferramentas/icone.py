"""Ícones do app a partir da foto da capivara em fundo preto e em fundo branco.
uso: python icone.py <ic_p.png> <ic_b.png> <android/app/src/main/res> <saida/icone-512.png>"""
import sys, os
import numpy as np
from PIL import Image
p, b, res, loja = sys.argv[1:5]
P, B = (np.asarray(Image.open(x).convert('RGB')).astype(float) for x in (p, b))
a = 1 - np.clip((B - P).max(2) / (B[4, 4].max() - P[4, 4].max()), 0, 1)
cor = np.clip((P - P[4, 4] * (1 - a[..., None])) / np.maximum(a[..., None], 1e-3), 0, 255)
bicho = Image.fromarray(np.dstack([cor, a * 255]).round().astype('uint8'), 'RGBA')
L = 1024
y, x = np.mgrid[0:L, 0:L] / L - 0.5
r = np.clip(np.hypot(x, y + 0.08) / 0.72, 0, 1)[..., None]
raio = ((np.arctan2(y + 0.02, x) / np.pi * 8) % 1 < 0.5)[..., None] * 1.0
fundo = np.array([150, 222, 255]) * (1 - r) + np.array([38, 146, 226]) * r + raio * 10 * np.clip(r * 2, 0, 1)
fundo = Image.fromarray(np.clip(fundo, 0, 255).astype('uint8'), 'RGB')
def cola(lado_bicho, dy):
    q = Image.new('RGBA', (L, L))
    m = bicho.resize((lado_bicho, lado_bicho), Image.LANCZOS)
    q.alpha_composite(m, ((L - lado_bicho) // 2 + int(.004 * L), dy)) if dy >= 0 else q.alpha_composite(m.crop((0, -dy, lado_bicho, lado_bicho)), ((L - lado_bicho) // 2 + int(.004 * L), 0))
    return q
# frente do ícone adaptativo: o que importa fica no círculo central de 66/108
frente = cola(980, 40)
cheio = fundo.convert('RGBA'); cheio.alpha_composite(frente)
visivel = int(L * 72 / 108); m = (L - visivel) // 2
inteiro = cheio.crop((m, m, m + visivel, m + visivel)).convert('RGB')
inteiro.resize((512, 512), Image.LANCZOS).save(loja, optimize=True)
for nome, k in dict(mdpi=1, hdpi=1.5, xhdpi=2, xxhdpi=3, xxxhdpi=4).items():
    d = f'{res}/mipmap-{nome}'; os.makedirs(d, exist_ok=True); n = int(108 * k)
    frente.resize((n, n), Image.LANCZOS).save(f'{d}/icone_frente.webp', quality=92)
    fundo.resize((n, n), Image.LANCZOS).save(f'{d}/icone_fundo.webp', quality=92)
    q = int(48 * k); g = Image.new('L', (q * 4, q * 4)); from PIL import ImageDraw
    ImageDraw.Draw(g).rounded_rectangle((0, 0, q * 4 - 1, q * 4 - 1), q * 4 * .22, fill=255)
    i = inteiro.resize((q, q), Image.LANCZOS).convert('RGBA'); i.putalpha(g.resize((q, q), Image.LANCZOS)); i.save(f'{d}/icone.webp', quality=92)
