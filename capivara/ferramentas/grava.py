import numpy as np,json,sys,struct
P,sai=sys.argv[1:3]; d=np.load(P+'/pronta.npz'); W=d['w']; k=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,k,1); w/=w.sum(1,keepdims=True)
c=d['c']; lin=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
partes=[('pos',d['v'].astype('<f4')),('nor',d['n'].astype('<f4')),('cor',lin.astype('<f4')),('pelo',d['pelo'].astype('<f4')),('osso',k.astype('<u2')),('peso',w.astype('<f4')),('ind',d['f'].astype('<u4'))]
h={};o=0;bs=[]
for n,a in partes:
    b=a.tobytes(); b+=b'\0'*(-len(b)%4); h[n]=[o,int(a.size)]; o+=len(b); bs.append(b)
j=json.dumps(h).encode(); j+=b' '*(-len(j)%4); open(sai,'wb').write(struct.pack('<I',len(j))+j+b''.join(bs)); print(o)
