"""Tira da fonte Lilita One o contorno das letras do nome do jogo, para fazer as letras 3D da abertura.
Uso: python letras.py  (precisa de fonttools; grava src/letras.json)"""
import json,os
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
f=TTFont(R+'/node_modules/@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff'); g=f.getGlyphSet(); m=f.getBestCmap(); u=f['head'].unitsPerEm; s={}
for c in sorted(set('Capibara')):
    p=DecomposingRecordingPen(g); g[m[ord(c)]].draw(p); t=[]
    for op,a in p.value:
        a=[[round(x/u,4),round(y/u,4)] for x,y in a]
        if op=='moveTo': t.append(['M',*a[0]])
        elif op=='lineTo': t.append(['L',*a[0]])
        elif op=='curveTo': t.append(['C',*a[0],*a[1],*a[2]])
        elif op=='qCurveTo':
            for i in range(len(a)-1):
                fim=a[i+1] if i==len(a)-2 else [round((a[i][k]+a[i+1][k])/2,4) for k in (0,1)]
                t.append(['Q',*a[i],*fim])
    s[c]={'largura':round(g[m[ord(c)]].width/u,4),'traco':t}
json.dump(s,open(R+'/src/letras.json','w'),separators=(',',':')); print({k:v['largura'] for k,v in s.items()})
