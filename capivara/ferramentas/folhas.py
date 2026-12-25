"""Separa o recorte das folhas da cor delas: o Safari pinta de preto a cor que fica embaixo do transparente.
uso: python folhas.py   (mexe em public/modelos/natureza.glb e cria public/modelos/folhas.webp)"""
import json, struct, io, os
from PIL import Image
P = os.path.dirname(os.path.abspath(__file__)) + '/../public/modelos/'
d = open(P + 'natureza.glb', 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n]); b = d[20 + n + 8:]
im = j['images'][0]; v = j['bufferViews'][im['bufferView']]; o = v.get('byteOffset', 0); i = Image.open(io.BytesIO(b[o:o + v['byteLength']]))
assert i.mode == 'RGBA', 'já foi separado'
i.getchannel('A').resize((i.width // 2, i.height // 2), Image.LANCZOS).convert('RGB').save(P + 'folhas.webp', lossless=True, method=6)
s = io.BytesIO(); i.convert('RGB').save(s, 'WEBP', quality=86, method=6); novo = s.getvalue()
# remonta o arquivo com a imagem nova no lugar da antiga
partes = []; pos = 0
for k, w in enumerate(j['bufferViews']):
    q = w.get('byteOffset', 0); x = novo if k == im['bufferView'] else b[q:q + w['byteLength']]
    w['byteOffset'] = pos; w['byteLength'] = len(x); x += b'\0' * (-len(x) % 4); partes.append(x); pos += len(x)
B = b''.join(partes); j['buffers'][0]['byteLength'] = len(B); J = json.dumps(j, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4)
open(P + 'natureza.glb', 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(J) + len(B)) + struct.pack('<I4s', len(J), b'JSON') + J + struct.pack('<I4s', len(B), b'BIN\0') + B)
