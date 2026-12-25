"""Copia para public/aulas as figuras usadas nas aulas (src/escola): Fluent Emoji 3D, da Microsoft (MIT), e bandeiras do flag-icons (MIT).
uso: python -I figuras_aulas.py <pasta assets do @lobehub/fluent-emoji-3d> <pasta com as bandeiras em png: br.png, pt.png…>"""
import glob, os, re, sys
from PIL import Image
R = os.path.dirname(os.path.abspath(__file__)) + '/..'; A, B = sys.argv[1:3]; D = R + '/public/aulas/'; os.makedirs(D, exist_ok=True)
F = re.compile(r'(?:[\U0001F1E6-\U0001F1FF]{2}|[0-9]\uFE0F\u20E3|[\u2190-\u2BFF\U0001F000-\U0001FAFF]\uFE0F?[\U0001F3FB-\U0001F3FF]?(?:\u200D[\u2190-\u2BFF\U0001F000-\U0001FAFF]\uFE0F?[\U0001F3FB-\U0001F3FF]?)*)')
tem = {'-'.join(x for x in os.path.basename(f)[:-5].split('-') if x != 'fe0f'): f for f in glob.glob(A + '/*.webp')}
texto = ''.join(open(f).read() for f in glob.glob(R + '/src/escola/materias/*.ts') + [R + '/src/escola/aulas.ts'])
quer = {'-'.join(f'{ord(x):x}' for x in g if ord(x) != 0xFE0F): g for g in F.findall(texto) if g not in '→…'}
falta = []
for n, g in sorted(quer.items()):
    c = [ord(x) for x in g]
    f = f"{B}/{''.join(chr(x - 0x1F1E6 + 97) for x in c)}.png" if 0x1F1E6 <= c[0] <= 0x1F1FF else tem.get(n, '')
    if not os.path.exists(f): falta.append((g, n)); continue
    if os.path.exists(D + n + '.webp'): continue
    im = Image.open(f).convert('RGBA'); im.thumbnail((160, 160), Image.LANCZOS)
    im.save(D + n + '.webp', quality=82, method=4)
for f in os.listdir(D):
    if f[:-5] not in quer: os.remove(D + f)
print(len(quer), 'figuras,', sum(os.path.getsize(D + f) for f in os.listdir(D)) // 1024, 'KB; faltam', falta)
