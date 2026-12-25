"""Recorta uma folha de ícones 4x4 em fundo branco: tira o fundo, separa cada um e guarda em webp.
uso: python folha_icones.py folha.png pasta nome1 ... nome16   (nome:f tira o branco preso no desenho; nome:l deixa o clarão transparente; - pula)"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
folha, pasta, nomes = sys.argv[1], sys.argv[2], sys.argv[3:]
a = np.asarray(Image.open(folha).convert('RGB')).astype(float)
h, w = a.shape[:2]
claro = a.min(2) > 236
# fundo = branco ligado à borda; brancos de dentro do desenho ficam
r, _ = nd.label(claro)
borda = np.unique(np.concatenate([r[0], r[-1], r[:, 0], r[:, -1]]))
fundo = np.isin(r, borda[borda > 0])
alfa = 1 - nd.gaussian_filter(nd.binary_dilation(fundo, iterations=1).astype(float), 1.0)
# brilho suave em volta (luz, mãos): o quanto falta para o branco vira transparência
falta = np.clip((255 - a.min(2)) / 60, 0, 1)
alfa = np.where(nd.binary_dilation(fundo, iterations=2), np.minimum(alfa, falta), alfa)
cor = np.where(alfa[..., None] > .02, (a - 255 * (1 - alfa[..., None])) / np.maximum(alfa[..., None], .02), a).clip(0, 255)
def refaz(y0, y1, x0, x1, furo, luz):
    # furo: branco preso dentro do desenho (engrenagem, balanço); luz: clarão que some aos poucos
    b = a[y0:y1, x0:x1].min(2)
    if furo:
        r2, n2 = nd.label(b > 246)
        t2 = nd.sum(np.ones_like(b), r2, range(1, n2 + 1))
        for k in range(n2):
            if t2[k] > 500: alfa[y0:y1, x0:x1] = np.minimum(alfa[y0:y1, x0:x1], 1 - nd.gaussian_filter(nd.binary_dilation(r2 == k + 1, iterations=1).astype(float), 1.0))
    if luz:
        r2, _ = nd.label(b > 165)
        m = r2 == r2[2, 2]
        alfa[y0:y1, x0:x1] = np.where(m, np.clip((255 - b) / 95, 0, 1), alfa[y0:y1, x0:x1])
for i, n in enumerate(nomes):
    y, x = divmod(i, 4)
    if ':' in n: refaz(y * h // 4, (y + 1) * h // 4, x * w // 4, (x + 1) * w // 4, 'f' in n.split(':')[1], 'l' in n.split(':')[1])
nomes = [n.split(':')[0] for n in nomes]
cor = np.where(alfa[..., None] > .02, (a - 255 * (1 - alfa[..., None])) / np.maximum(alfa[..., None], .02), a).clip(0, 255)
img = Image.fromarray(np.dstack([cor, alfa * 255]).round().astype('uint8'), 'RGBA')
for i, n in enumerate(nomes):
    if n == '-': continue
    y, x = divmod(i, 4)
    q = img.crop((x * w // 4, y * h // 4, (x + 1) * w // 4, (y + 1) * h // 4))
    m = np.asarray(q)[..., 3] > 24
    ys, xs = np.where(m)
    q = q.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    L = max(q.size); f = Image.new('RGBA', (int(L * 1.04),) * 2); f.alpha_composite(q, ((f.width - q.width) // 2, (f.height - q.height) // 2))
    f.resize((168, 168), Image.LANCZOS).save(f'{pasta}/{n}.webp', quality=88, method=6)
print('ok', len(nomes))
