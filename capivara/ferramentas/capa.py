"""Capas da loja (1024x500) com a logo e a família de ícones. uso: python capa.py logo.png natal.png <public/arte/i> <pasta de saída>"""
import sys
import numpy as np
from PIL import Image, ImageFilter
logo, natal, icones, saida = sys.argv[1:5]
W, H = 2048, 1000
def capa(arte, borda, nome, enfeites):
    a = Image.open(arte).convert('RGB').resize((1090, 1090), Image.LANCZOS)
    y, x = np.mgrid[0:H, 0:W]
    d = np.hypot((x - W / 2) / W, (y - H / 2) / H)[..., None]
    f = np.array(borda) * (1.10 - d * .42)
    f = Image.fromarray(np.clip(f, 0, 255).astype('uint8'))
    e = np.clip(np.minimum(np.arange(1090), np.arange(1090)[::-1]) / 120, 0, 1); e = e * e * (3 - 2 * e)
    f.paste(a, ((W - 1090) // 2, -30), Image.fromarray((np.outer(np.ones(1090), e) * 255).astype('uint8')))
    for n, cx, cy, t, g in enfeites:
        i = Image.open(f'{icones}/{n}.webp').convert('RGBA').resize((t, t), Image.LANCZOS).rotate(g, Image.BICUBIC, expand=True)
        s = Image.new('RGBA', (i.width + 60, i.height + 60)); m = Image.new('L', s.size); m.paste(i.getchannel('A').point(lambda v: int(v * .45)), (30, 42))
        s.putalpha(m.filter(ImageFilter.GaussianBlur(14))); f.paste((20, 8, 30), (cx - s.width // 2, cy - s.height // 2), s.getchannel('A'))
        f.paste(i, (cx - i.width // 2, cy - i.height // 2), i)
    f.resize((1024, 500), Image.LANCZOS).save(f'{saida}/{nome}.png', optimize=True)
capa(logo, (82, 44, 124), 'capa-normal', [('vila', 235, 285, 270, -6), ('fome', 455, 560, 165, 8), ('banho', 215, 700, 240, 5), ('quintal', 1815, 275, 270, 6), ('alegria', 1600, 545, 150, -10), ('loja', 1835, 700, 230, -5), ('m_estrela', 470, 175, 130, -14), ('cantar', 1585, 180, 130, 12)])
capa(natal, (21, 63, 53), 'capa-natal', [('vila', 235, 300, 270, -6), ('dividir', 225, 700, 250, 4), ('m_estrela', 470, 190, 140, -14), ('abraco', 1820, 290, 230, 6), ('cozinha', 1825, 700, 230, -5), ('cantar', 1590, 330, 130, 12)])
