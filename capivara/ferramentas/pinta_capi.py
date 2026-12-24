# Cores, pesos e normais na malha reduzida -> capivara.json/bin para o Blender exportar
import numpy as np,sys,importlib.util
import os
P=sys.argv[1]; E=sys.argv[2] if len(sys.argv)>2 else 'capi'; src=open(P+'/../scripts/capivara.py').read().split('D=np.concatenate')[0]; ns={}; ARG=list(sys.argv); sys.argv=['x',P,E]; exec(src,ns)
d=np.load(P+'/reduzida.npz'); V=d['v'].astype(float); F=d['f']; e=1e-3
g=np.stack([ns['tudo'](V+np.eye(3)[i]*e)-ns['tudo'](V-np.eye(3)[i]*e) for i in range(3)],1); Nn=g/np.linalg.norm(g,axis=1,keepdims=True)
c,ca,o,b,f,t=ns['campos'](V); x,y,z=V.T; s=np.abs(x); H=lambda q:np.array([int(q[i:i+2],16) for i in (0,2,4)])/255
sm=lambda a,b_,v:(lambda q:q*q*(3-2*q))(np.clip((v-a)/(b_-a),0,1)); COR=ARG[3] if len(ARG)>3 else ''
PAL={'capi':{'':'c08350 a96c3e cf9660 f7dcb0 8f5836 3d231b 4a2c20 e2a48c c08350','chocolate':'70442b 57321f 865538 dcb48a 4c2c1e 24130e 2c1810 c98a78 70442b','mel':'eda93f d58f2c f8c264 fff0c4 bd7a35 5c351c 7a4722 f3b08e eda93f','branca':'f3e9dc dccfc0 fbf5ec ffffff dcb9a2 7a5145 b08d7d f5b3a6 f3e9dc','cinza':'8c919e 737886 a3a8b4 e6e8ee 5f6370 2c2e37 3c3f4a d9a3a3 8c919e','rosa':'f08fb0 dc7499 f8abc5 fff0f4 cf6488 6d2b45 a04468 ffc2cf f08fb0'}[COR if E=='capi' else ''],'ovelha':'fff6e8 efe2cf fffaf0 fffdf6 f1c9ac c98a78 6b4a3f f5a99a fffaf0','coelho':'b9c3d6 9aa6bd c9d2e2 ffffff ffffff ffffff ffffff f7a8b4 ffffff','leao':'f2a93c d98d28 f8bb52 ffe2a0 ffe2a0 ffe2a0 e09a35 ffcf9a b4511c','jumento':'9b8f8a 82766f aca09a efe6dc efe3d6 cbb6a6 4c4341 e8b7a4 4a3d3b'}[E].split()
C=np.tile(H(PAL[0]),(len(V),1)); mix=lambda cor,w:C*(1-w[:,None])+H(cor)*w[:,None]
C=mix(PAL[1],sm(-.05,-.45,z)*.8); C=mix(PAL[2],sm(1.5,1.85,y)*.55)                              # costas mais escuras, topo claro
bar=(1-sm(.86,1.0,np.hypot(x/.41,(y-.56)/.47)))*sm(.12,.34,z)*(1-sm(-.03,.06,-(b)+0*b))*(b>.02); C=mix(PAL[3],bar)
# sombra nas dobras (pescoço, braços, dedos): dá volume e contorno
oc=np.zeros(len(V))
for q_,pz in ((.03,.30),(.07,.30),(.13,.25),(.22,.15)): oc+=pz*np.clip(ns['tudo'](V+Nn*q_)/q_,0,1)
oc=np.clip(oc,0,1)
mz=sm(.40,.60,z)*sm(.98,1.06,y)*(1-sm(1.50,1.60,y)); mz=mz if E=='capi' else sm(.42,.52,z)*sm(1.0,1.06,y)*(1-sm(1.38,1.50,y+np.abs(x)*.3))*(1-sm(.26,.36,np.abs(x)))*(t>.03)
C=mix(PAL[4],mz*.9)
nar=np.exp(-((x/.215)**4+((y-1.40)/.125)**4))*sm(.52,.66,z); nar=nar*(E=='capi'); C=mix(PAL[5],nar)
C=mix('ff8f7c',np.exp(-(((s-.40)/.10)**2+((y-1.23)/.07)**2))*sm(.1,.25,z)*.65)
al=((np.stack([s,y,z],1)-[.50,.93,.12])@np.array([.39,-.245,.18]))/np.linalg.norm([.39,-.245,.18])  # distância ao longo do braço
pe=np.maximum(sm(.17,.07,y)*(f<.015),sm(.36,.45,al)*(b<.02)); C=mix(PAL[6],pe*.97)
C=mix(PAL[8],(1-sm(-.01,.03,t-np.minimum(ca,c)))*(E!='capi'))
oc_,oa,orr=ns['ORE'][E]; q=ns['rotz'](np.stack([s,y,z],1)-oc_,oa); dentro=np.hypot(q[:,0]/(orr[0]*.74),(q[:,1]-.015)/(orr[1]*.77)); C=mix(PAL[7],(1-sm(.6,1.0,dentro))*(Nn[:,2]>.25)*(o<.02))
C=C*(.42+.58*sm(.25,.95,oc))[:,None]
fur=1-np.maximum.reduce([nar*1.05,pe*.75,(1-sm(.6,1.1,dentro))*(o<.02)*(Nn[:,2]>.25)]); fur=np.clip(fur,0,1)
for ex in (-.285,.285): fur*=sm(.135,.21,np.linalg.norm(V-[ex,1.475,.40],axis=1))                      # sem pelo em cima do olho
boca=(1-sm(.03,.22,np.hypot(np.maximum(np.abs(x)-.15,0),np.maximum(np.abs(y-1.18)-.05,0))))*sm(.3,.5,z); fur*=1-(.72 if E=='capi' else .55)*boca
foci=sm(.38,.60,z)*sm(1.0,1.08,y)*(1-sm(1.45,1.6,y)); fur*=1-.5*foci
N=['Corpo','Cabeca','OrelhaE','OrelhaD','BracoE','BracoD','PernaE','PernaD']; W=np.zeros((len(V),8))
cb=sm(-.10,.12,c-ca)*sm(.88,1.04,y); W[:,1]=cb; W[:,0]=1-cb
def pega(i,w): W[:]=W*(1-w[:,None]); W[:,i]+=w
o2=(sm(1.70,1.80,y)*sm(.22,.30,s) if E=='capi' else sm(.0,.12,q[:,1]+orr[1]*.8)*(t>.0))*(o<.05); br=sm(.05,-.01,b)*sm(-.02,.13,al); pn=sm(.06,-.02,f)*sm(.34,.16,y)
for i,lado in ((2,x>0),(3,x<0)): pega(i,o2*lado)
for i,lado in ((4,x>0),(5,x<0)): pega(i,br*lado)
for i,lado in ((6,x>0),(7,x<0)): pega(i,pn*lado)
if COR:
    c_=np.clip(C,0,1); lin=np.where(c_<=.04045,c_/12.92,((c_+.055)/1.055)**2.4); open(ARG[4]+'/cor_'+COR+'.bin','wb').write((np.sqrt(lin)*255+.5).astype('u1').tobytes()); print(COR); os._exit(0)
np.savez(P+'/pronta.npz',v=V,f=F,n=Nn,c=np.clip(C,0,1),pelo=fur,w=W,nomes=N); print(len(V),len(F),'pelo',fur.min(),fur.mean())
