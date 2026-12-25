"""Põe em volta de uma arte de fundo transparente o traço marrom da família de ícones (public/arte/i).
uso: python3 contorno.py arte.webp [quadros] : quadros é quantas figuras lado a lado há na tira"""
import sys
from PIL import Image, ImageFilter, ImageChops
arq, n = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 1
im = Image.open(arq).convert('RGBA'); lado = im.height; q = round(lado * .024 * 4); fim = Image.new('RGBA', im.size)
for k in range(n):
    f = im.crop((k * lado, 0, (k + 1) * lado, lado)); borda = round(lado * .035)
    f = f.resize((lado - 2 * borda,) * 2, Image.LANCZOS); t = Image.new('RGBA', (lado, lado)); t.paste(f, (borda, borda)); f = t
    a = f.getchannel('A').resize((lado * 4,) * 2, Image.LANCZOS)
    for _ in range(max(1, q // 4)): a = a.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MaxFilter(3))
    a = a.filter(ImageFilter.GaussianBlur(2.5)).point(lambda v: 255 if v > 150 else 0 if v < 100 else round((v - 100) * 5.1)).resize((lado, lado), Image.LANCZOS)
    b = Image.new('RGBA', (lado, lado), (0x6b, 0x35, 0x16, 0)); b.putalpha(ImageChops.lighter(a, f.getchannel('A'))); b.alpha_composite(f)
    fim.paste(b, (k * lado, 0))
fim.save(arq, quality=90, method=6)
