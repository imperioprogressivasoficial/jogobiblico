# Cores, pesos e normais na malha reduzida -> capivara.json/bin para o Blender exportar
import numpy as np,sys,importlib.util
import os
P=sys.argv[1]; E=sys.argv[2] if len(sys.argv)>2 else 'capi'; src=open(os.path.dirname(os.path.abspath(__file__))+'/capivara.py').read().split('D=np.concatenate')[0]; ns={}; ARG=list(sys.argv); sys.argv=['x',P,E]; exec(src,ns)
d=np.load(P+'/reduzida.npz'); V=d['v'].astype(float); F=d['f']; e=1e-3
g=np.stack([ns['tudo'](V+np.eye(3)[i]*e)-ns['tudo'](V-np.eye(3)[i]*e) for i in range(3)],1); Nn=g/np.linalg.norm(g,axis=1,keepdims=True)
c,ca,o,b,f,t=ns['campos'](V); x,y,z=V.T; s=np.abs(x); H=lambda q:np.array([int(q[i:i+2],16) for i in (0,2,4)])/255
sm=lambda a,b_,v:(lambda q:q*q*(3-2*q))(np.clip((v-a)/(b_-a),0,1)); COR=ARG[3] if len(ARG)>3 else ''
PAL={'capi':{'':'c08350 a96c3e cf9660 f7dcb0 8f5836 3d231b 4a2c20 e2a48c c08350','chocolate':'70442b 57321f 865538 dcb48a 4c2c1e 24130e 2c1810 c98a78 70442b','mel':'eda93f d58f2c f8c264 fff0c4 bd7a35 5c351c 7a4722 f3b08e eda93f','branca':'f3e9dc dccfc0 fbf5ec ffffff dcb9a2 7a5145 b08d7d f5b3a6 f3e9dc','cinza':'8c919e 737886 a3a8b4 e6e8ee 5f6370 2c2e37 3c3f4a d9a3a3 8c919e','rosa':'f08fb0 dc7499 f8abc5 fff0f4 cf6488 6d2b45 a04468 ffc2cf f08fb0'}[COR if E=='capi' else ''],'ovelha':'fff6e8 efe2cf fffaf0 fffdf6 f1c9ac c98a78 6b4a3f f5a99a fffaf0','coelho':'b9c3d6 9aa6bd c9d2e2 ffffff ffffff ffffff ffffff f7a8b4 ffffff','leao':'f2a93c d98d28 f8bb52 ffe2a0 ffe2a0 ffe2a0 e09a35 ffcf9a b4511c','tartaruga':'96bd70 7da35c abcb85 f8eec6 c0dc9c c0dc9c 86ae63 96bd70 a8703a','jumento':'9b8f8a 82766f aca09a efe6dc efe3d6 cbb6a6 4c4341 e8b7a4 4a3d3b',
 'principe':'f8ecda e9d6b8 faf0e0 fff6e8 fff6e8 fff6e8 fbefdc eab79c f8ecda','raposa':'e2813a c4692b ec9750 fff4e4 fff4e4 fff4e4 5b3a30 f7c9ae e2813a','panda':'fbf4ea ece2d4 fffaf2 fffdf8 fffdf8 fffdf8 4a4146 7d6f74 fbf4ea','preguica':'b39a7c 987f63 c4ad8e e2d0b2 eedfc4 eedfc4 8a7359 b39a7c a78d6e','macaco':'8d5f3f 754b30 9f7050 f3d3ac f3d3ac f3d3ac 6e4630 f0b896 8d5f3f'}[E].split()
C=np.tile(H(PAL[0]),(len(V),1)); mix=lambda cor,w:C*(1-w[:,None])+H(cor)*w[:,None]
C=mix(PAL[1],sm(-.05,-.45,z)*.8); C=mix(PAL[2],sm(1.5,1.85,y)*.55)                              # costas mais escuras, topo claro
bar=(1-sm(.86,1.0,np.hypot(x/.41,(y-.56)/.47)))*sm(.12,.34,z)*(1-sm(-.03,.06,-(b)+0*b))*(b>.02); C=mix(PAL[3],bar*(E!='tartaruga'))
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
if E=='raposa':  # bochechas e focinho claros, faixa laranja no nariz, pontinha da orelha e meias escuras, ponta do rabo branca
    lim=1.29+np.clip(s-.07,0,.6)*.42; C=mix(PAL[3],sm(.03,-.03,y-lim)*sm(.02,.16,z+np.clip(s-.35,0,1)*.6)*sm(.93,1.02,y)*sm(-.02,.04,b))
    C=mix(PAL[6],sm(.05,.17,q[:,1])*(o<.03)*sm(1.80,1.90,y)); C=mix('fff4e4',sm(.74,.82,y+.05*np.sin(x*40))*(t<.03)*(z<-.3))
if E=='principe':  # orelhas caramelo que descem até o lado do olho, risca branca na testa e a gola tingida de creme
    lado_=np.exp(-((np.maximum(s-.44,(.44-s)*1.25)/.155)**2+((y-1.62)/.21)**2))*sm(-.42,-.05,z); bo_=np.exp(-(((s-.62)/.17)**2+((y-1.24)/.25)**2)); C=mix('e6bb80',np.clip(bo_*.95,0,.85)); C=mix('cf9147',np.clip(lado_*1.5,0,.95)); C=mix('bf7d38',sm(.05,.0,o)*sm(1.70,1.82,y)*.97)
    C=mix('fff6e8',sm(.21,.10,s+.06*np.sin(y*22))*sm(1.33,1.5,y)*sm(.0,.2,z)); C=mix(PAL[7],(1-sm(.5,1.0,dentro))*(Nn[:,2]>.25)*(o<.03)*.9); C=mix('e3bd88',np.exp(-(((s)/.30)**2+((y-.62)/.22)**2))*sm(-.45,-.62,z)*.7)
    C=mix('b98a74',np.exp(-(((s-.232)/.150)**2+((y-1.455)/.160)**2)**3)*sm(.2,.3,z)*.55)  # contorno dos olhos
if E=='panda':  # orelhas, braços, faixa do ombro, pernas e as manchas dos olhos
    pt=PAL[6]; om=sm(.76,.82,y)*sm(1.02,.95,y)*sm(-.03,.02,ca); C=mix(pt,np.maximum.reduce([sm(.05,.0,o)*sm(1.72,1.80,y),sm(.03,-.01,b)*1.,om*sm(.18,.30,s+np.clip(-z,0,1)),sm(.05,.0,f)]))
    u_,v_=(s-.300),(y-1.450); a_=.55; m_=np.hypot((u_*np.cos(a_)-v_*np.sin(a_))/.155,(u_*np.sin(a_)+v_*np.cos(a_))/.205); C=mix(pt,sm(1.05,.82,m_)*sm(.05,.2,z)); C=mix(PAL[0],sm(.03,.0,t)*(z<-.3))
if E=='preguica':  # rosto claro com a risca escura saindo do olho
    r_=np.hypot(x/.47,(y-1.41)/.31); C=mix(PAL[4],sm(1.04,.86,r_)*sm(.08,.26,z)*(t>.01)); u_,v_=(s-.37),(y-1.435); a_=-.42; m_=np.hypot((u_*np.cos(a_)+v_*np.sin(a_))/.21,(-u_*np.sin(a_)+v_*np.cos(a_))/.088); C=mix('6b503c',sm(1.1,.8,m_)*sm(.0,.15,z)*(t>.01)*.92)
if E=='macaco':  # carinha clara em forma de coração
    r_=np.minimum(np.hypot((s-.205)/.225,(y-1.49)/.20),np.hypot(x/.34,(y-1.22)/.20)); C=mix(PAL[4],sm(1.06,.90,r_)*sm(.08,.24,z)*(o>.03))
if E=='tartaruga':  # placas do casco mais claras no meio, beirada cor de mel e barriga clarinha
    _,su,rr=ns['casco'](V); dc=ns['casco'](V)[0]; sh=1-sm(-.01,.03,dc-np.minimum(np.minimum(ca,c),b)); C=np.where((dc>.03)[:,None]&(t<.03)[:,None],H(PAL[0]),C); C=C*(1-sh[:,None])+sh[:,None]*(H('8a5527')*(1-sm(.02,.13,su))[:,None]+H('d39a52')*sm(.02,.13,su)[:,None])
    C=mix('e6bf7d',sh*sm(.86,.94,rr)*sm(.02,.06,su)); rb=np.hypot(x/.41,(y-.56)/.46); C=mix(PAL[3],(1-sm(.95,1.0,rb))*(z>.12)*(b>.02)*(f>.012)); C=mix(PAL[0],(1-sm(.03,.05,ns['RABO'](V)))*(z<-.3)*(dc>.0))
C=C*(.42+.58*sm(.25,.95,oc))[:,None]
fur=1-np.maximum.reduce([nar*1.05,pe*.75,(1-sm(.6,1.1,dentro))*(o<.02)*(Nn[:,2]>.25)]); fur=np.clip(fur,0,1)
for ex in (-.285,.285): fur*=sm(.135,.21,np.linalg.norm(V-[ex,1.475,.40],axis=1))                      # sem pelo em cima do olho
boca=(1-sm(.03,.22,np.hypot(np.maximum(np.abs(x)-.15,0),np.maximum(np.abs(y-1.18)-.05,0))))*sm(.3,.5,z); fur*=1-(.72 if E=='capi' else .55)*boca
foci=sm(.38,.60,z)*sm(1.0,1.08,y)*(1-sm(1.45,1.6,y)); fur*=1-.5*foci
if E=='tartaruga': fur*=0
if E=='principe': fur=np.clip(fur*(1-.35*np.clip((o<.02)*1.,0,1)),0,1)*np.where((t<.02)&(y<1.75),1,.62)  # o pelo comprido fica na juba, no peito e no rabo
N=['Corpo','Cabeca','OrelhaE','OrelhaD','BracoE','BracoD','PernaE','PernaD']; W=np.zeros((len(V),8))
cb=sm(-.10,.12,c-ca)*sm(.88,1.04,y); W[:,1]=cb; W[:,0]=1-cb
def pega(i,w): W[:]=W*(1-w[:,None]); W[:,i]+=w
o2=(sm(1.70,1.80,y)*sm(.22,.30,s) if E=='capi' else sm(.0,.12,q[:,1]+orr[1]*.8)*(t>.0))*(o<.05); br=sm(.05,-.01,b)*sm(-.02,.13,al)*(1 if E!='tartaruga' else t>.012); pn=sm(.06,-.02,f)*sm(.34,.16,y)
if E=='tartaruga': sh=1-sm(-.02,.05,t-np.minimum(ca,c)*.5-np.minimum(c,.0)*.5); sh=np.where(t<.012,1,sh*(z<-.05)); W[:,1]*=1-sh; W[:,0]=1-W[:,1]  # o casco vai com o tronco, não com a cabeça nem com o braço
for i,lado in ((2,x>0),(3,x<0)): pega(i,o2*lado)
for i,lado in ((4,x>0),(5,x<0)): pega(i,br*lado)
for i,lado in ((6,x>0),(7,x<0)): pega(i,pn*lado)
if COR:
    c_=np.clip(C,0,1); lin=np.where(c_<=.04045,c_/12.92,((c_+.055)/1.055)**2.4); open(ARG[4]+'/cor_'+COR+'.bin','wb').write((np.sqrt(lin)*255+.5).astype('u1').tobytes()); print(COR); os._exit(0)
np.savez(P+'/pronta.npz',v=V,f=F,n=Nn,c=np.clip(C,0,1),pelo=fur,w=W,nomes=N); print(len(V),len(F),'pelo',fur.min(),fur.mean())
