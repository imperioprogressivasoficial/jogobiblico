"""Transforma os quadros de ferramentas/papeis.ts em public/arte/papel/<id>.webp. uso: papeis.py pasta"""
import glob, os, sys
from PIL import Image

de, para = sys.argv[1], os.path.join(os.path.dirname(__file__), '..', 'public', 'arte', 'papel')
os.makedirs(para, exist_ok=True)
for f in glob.glob(os.path.join(de, '*.rgb')):
    n = os.path.basename(f)[:-4]
    im = Image.frombytes('RGB', (384, 384), open(f, 'rb').read())
    if n.startswith('t_'):
        im = im.resize((192, 192), Image.LANCZOS)
    im.save(os.path.join(para, n + '.webp'), quality=84, method=6)
