# Junta os moradores da cidade num arquivo so, apertado (16 bytes por ponto): povo.py PASTA saida.bin especie[:cor,cor] ...
# PASTA/<especie>/pronta.npz vem do pinta_capi.py; PASTA/<especie>/cor_<cor>.bin sao as outras pelagens
import numpy as np,json,sys,struct
P,sai=sys.argv[1:3]; h={}; bs=[]; o=0
def poe(a):
    global o
    b=a.tobytes(); b+=b'\0'*(-len(b)%4); i=o; o+=len(b); bs.append(b); return i
for arg in sys.argv[3:]:
    e,_,cs=arg.partition(':'); d=np.load(f'{P}/{e}/pronta.npz'); v,f=d['v'],d['f']; n=len(v); W=d['w']; k=np.argsort(-W,1)[:,:2]; w=np.take_along_axis(W,k,1); w/=w.sum(1,keepdims=True)
    c=d['c']; lin=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
    h[e]=dict(n=n,t=int(f.size),pos=poe(np.round(v/3*32767).astype('<i2')),nor=poe(np.round(d['n']*127).astype('i1')),cor=poe(np.round(np.sqrt(lin)*255).astype('u1')),pelo=poe(np.round(d['pelo']*255).astype('u1')),osso=poe(k.astype('u1')),peso=poe(np.round(w[:,0]*255).astype('u1')),ind=poe(f.astype('<u2')),cores={x:poe(np.fromfile(f'{P}/{e}/cor_{x}.bin','u1')) for x in cs.split(',') if x}); print(e,n,len(f))
j=json.dumps(h,separators=(',',':')).encode(); j+=b' '*(-len(j)%4); open(sai,'wb').write(struct.pack('<I',len(j))+j+b''.join(bs)); print('bytes',4+len(j)+o)
