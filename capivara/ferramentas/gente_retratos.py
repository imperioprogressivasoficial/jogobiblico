"""Retratos da gente para balões e cartões: recorta as fotos do teste (TELA=800x800 FOTOS=pasta node testes/gente.cjs retratos) e guarda em public/amigos.
python ferramentas/gente_retratos.py pasta"""
import sys
from PIL import Image
for nome, x in (('leleco', 402), ('tom', 400), ('crisinhe', 380)): Image.open(f'{sys.argv[1]}/{nome}.png').convert('RGB').crop((x - 300, 116, x + 300, 716)).resize((400, 400), Image.LANCZOS).save(f'public/amigos/{nome}.webp', quality=86, method=6)
