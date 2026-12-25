# Os filhotinhos de estimação, feitos do mesmo jeito da capivara (volumes que se fundem). Eixos: y cima, z frente, pés em y=0.
# filhotes.py esculpe PASTA especie   -> densa.npz (depois reduz_capi.py)
# filhotes.py pinta   PASTA especie   -> pronta.npz (depois grava.py)
import numpy as np, sys
MODO,P,E=sys.argv[1:4]  # cachorrinho, gatinho, coelhinho, patinho, ursinho, porquinho, macaquinho
def rotx(p,c,a): a=np.radians(a); q=p-c; return np.stack([q[...,0],q[...,1]*np.cos(a)+q[...,2]*np.sin(a),-q[...,1]*np.sin(a)+q[...,2]*np.cos(a)],-1)
def rotz(q,a): a=np.radians(a); return np.stack([q[...,0]*np.cos(a)+q[...,1]*np.sin(a),-q[...,0]*np.sin(a)+q[...,1]*np.cos(a),q[...,2]],-1)
def el(q,r): r=np.array(r); k0=np.linalg.norm(q/r,axis=-1); k1=np.linalg.norm(q/(r*r),axis=-1)+1e-6; return k0*(k0-1)/k1
def cap(p,a,b,ra,rb):
    a,b=np.array(a),np.array(b); t=np.clip(((p-a)@(b-a))/((b-a)@(b-a)),0,1); return np.linalg.norm(p-(a+t[...,None]*(b-a)),axis=-1)-(ra+(rb-ra)*t)
def un(a,b,k): x=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-x)+a*x-k*x*(1-x)
def fio(p,pts,ra,rb):  # rabo em curva
    n=len(pts)-1; d=cap(p,pts[0],pts[1],ra,ra+(rb-ra)/n)
    for i in range(1,n): d=un(d,cap(p,pts[i],pts[i+1],ra+(rb-ra)*i/n,ra+(rb-ra)*(i+1)/n),.02)
    return d
CAB=np.array([0,.84,.20])
RABOS={'cachorrinho':([[0,.50,-.44],[0,.64,-.60],[0,.80,-.62],[0,.92,-.54]],.062,.034),'gatinho':([[0,.48,-.44],[0,.52,-.62],[0,.68,-.72],[0,.86,-.70],[0,.98,-.60]],.050,.040),
 'porquinho':([[.066*np.sin(a),.51+.066*np.cos(a),-.45-.017*a] for a in np.linspace(0,8.8,18)],.032,.019),'macaquinho':([[0,.48,-.42],[0,.45,-.62],[0,.56,-.78],[0,.76,-.83],[0,.94,-.76],[0,.99,-.63],[0,.91,-.55],[0,.83,-.60]],.044,.038)}
ORE={'cachorrinho':([.335,.86,.14],14,[.085,.185,.12]),'gatinho':([.215,1.155,.13],-20,[.115,.165,.065]),'coelhinho':([.135,1.36,.10],-9,[.082,.29,.055]),
 'ursinho':([.235,1.075,.11],-24,[.112,.112,.058]),'porquinho':([.215,1.105,.15],-26,[.120,.130,.065]),'macaquinho':([.395,.875,.07],-90,[.118,.112,.052])}
REDONDA=('ursinho','macaquinho')
for _ in range(2):  # rabo do macaquinho sem quinas
    q=RABOS['macaquinho'][0]; RABOS['macaquinho']=([q[0]]+[[a*(1-w)+b*w for a,b in zip(u,v)] for u,v in zip(q,q[1:]) for w in (.25,.75)]+[q[-1]],.044,.038)
def campos(p):
    s=np.abs(p[...,0]); m=np.concatenate([s[...,None],p[...,1:]],-1); L=np.full(s.shape,9.)
    if E=='patinho':
        corpo=un(el(p-[0,.40,-.04],[.315,.29,.35]),el(p-[0,.34,.02],[.33,.23,.32]),.1); corpo=un(corpo,cap(p,[0,.47,-.32],[0,.60,-.47],.11,.035),.09)
        cab=un(el(p-[0,.88,.09],[.305,.285,.29]),el(m-[.13,.80,.19],[.155,.13,.14]),.09)
        asa=el(rotz(rotx(m,np.array([.315,.45,-.06]),16),10),[.062,.155,.235]); pe=el(m-[.135,.035,.10],[.085,.035,.10])
        for dx in (-.055,0,.055): pe=un(pe,cap(m,[.135+dx*.6,.03,.12],[.135+dx*1.35,.026,.215],.034,.028),.02)
        pe=un(pe,cap(m,[.135,.05,.03],[.125,.18,.0],.036,.05),.03)
        tufo=np.minimum.reduce([cap(p,[0,1.14,.06],[x,1.14+y,.04+z],.032,.008) for x,y,z in ((-.05,.10,.01),(.01,.13,-.03),(.07,.09,.03))])
        return corpo,cab,L,asa,pe,tufo
    b=E=='coelhinho'; g=E in('ursinho','porquinho')  # rechonchudos
    corpo=un(el(p-[0,.42,-.17],[.255,.24,.335] if g else [.235,.225,.33] if not b else [.245,.245,.30]),el(p-[0,.40,.02],[.215,.215,.20]),.12)
    if b: corpo=un(corpo,el(m-[.12,.30,-.24],[.17,.20,.20]),.08)
    cab=un(el(p-CAB,[.345,.295,.30]),el(m-[.17,.735,.27],[.17,.145,.17]),.10)  # bochechas
    if E=='cachorrinho': cab=un(cab,un(el(p-[0,.745,.44],[.155,.112,.15]),el(m-[.062,.715,.47],[.088,.082,.10]),.04),.07)
    elif E=='gatinho': cab=un(cab,un(el(m-[.062,.735,.455],[.085,.066,.075]),el(p-[0,.775,.44],[.06,.05,.08]),.04),.05)
    elif E=='ursinho': cab=un(cab,un(el(p-[0,.75,.42],[.145,.108,.135]),el(m-[.056,.722,.455],[.080,.074,.088]),.04),.06)
    elif E=='porquinho':  # focinho de tomada
        q=np.hypot(p[...,0]/1.22,p[...,1]-.765)-.062; w=np.abs(p[...,2]-.44)-.095; cab=un(cab,np.hypot(np.maximum(q,0),np.maximum(w,0))+np.minimum(np.maximum(q,w),0)-.030,.045)
    elif E=='macaquinho': cab=un(cab,un(el(p-[0,.735,.375],[.205,.125,.145]),el(p-[0,.80,.42],[.075,.05,.07]),.05),.06)
    else: cab=un(cab,un(el(m-[.055,.735,.455],[.082,.072,.075]),el(p-[0,.785,.43],[.06,.055,.08]),.04),.05)
    oc,oa,orr=ORE[E]; q=rotz(m-oc,oa); orr=np.array(orr)
    if E=='gatinho':  # orelha de gato: triângulo macio
        w=orr[0]*np.clip(1-(q[...,1]+orr[1])/(2.05*orr[1]),.10,1)**.85; ore=np.hypot(np.maximum(np.abs(q[...,0])-w+.03,0),np.maximum(np.abs(q[...,1])-orr[1]+.03,0)); ore=np.hypot(ore,np.maximum(np.abs(q[...,2]+.10*q[...,0]**2)-.012,0))-.03
        ore=np.maximum(ore,-el(q-[0,-.03,.052],[.068,.115,.036]))
    elif E=='porquinho':  # triângulo largo com a ponta caindo para a frente
        u=np.maximum(q[...,1]+.01,0); q=np.stack([q[...,0],q[...,1]+.9*u*u,q[...,2]-4.6*u*u],-1)
        w=orr[0]*np.clip(1-(q[...,1]+orr[1])/(2.1*orr[1]),.08,1)**.7; ore=np.hypot(np.maximum(np.abs(q[...,0])-w+.03,0),np.maximum(np.abs(q[...,1])-orr[1]+.03,0)); ore=(np.hypot(ore,np.maximum(np.abs(q[...,2])-.010,0))-.032)*.8
    elif E in REDONDA: ore=np.maximum(el(q,orr),-el(q-[0,0,.060],[orr[0]*.66,orr[1]*.66,.042]))
    elif E=='coelhinho': ore=np.maximum(el(q,orr),-el(q-[0,.01,.052],orr*[.62,.74,.75]))
    else: ore=el(rotx(q,np.zeros(3),-8),orr)
    fr=un(cap(m,[.125,.36,.06],[.135,.09,.10],.088,.078),el(m-[.137,.062,.135],[.09,.062,.115]),.05)
    tr=un(cap(m,[.145,.34,-.32],[.155,.10,-.34],.115,.078),el(m-[.155,.062,-.29],[.09,.062,.125 if not b else .19]),.05)
    for dx in ((-.034,.034) if E=='porquinho' else (-.042,0,.042)): fr=un(fr,cap(m,[.137+dx,.055,.19],[.137+dx*1.15,.045,.245],.036,.030),.012); tr=un(tr,cap(m,[.155+dx,.055,-.21+.05*b],[.155+dx*1.15,.045,-.155+.06*b],.036,.030),.012)
    t=np.linalg.norm(p-[0,.42,-.52],axis=-1)-.115 if b else np.linalg.norm(p-[0,.44,-.505],axis=-1)-.088 if E=='ursinho' else fio(p,*RABOS[E])
    if E in('cachorrinho','macaquinho'): t=np.minimum(t,np.minimum.reduce([cap(p,[0,1.11,.18],[x,1.11+y,.20+z],.036,.010) for x,y,z in ((-.055,.07,.03),(.015,.10,.02),(.07,.055,.05))]))
    return corpo,cab,ore,fr,tr,t
def tudo(p):
    c,ca,o,f,t,r=campos(p); d=un(c,ca,.055); d=un(d,o,.028); d=un(d,f,.045 if E!='patinho' else .022); d=un(d,t,.045 if E!='patinho' else .03); return un(d,r,.03)
if MODO=='esculpe':
    from skimage.measure import marching_cubes
    lo=np.array([-.62,-.04,-.96]); hi=np.array([.62,1.80 if E=='coelhinho' else 1.42,.74]); h=.0095; ax=[np.arange(lo[i],hi[i],h) for i in range(3)]; G=np.stack(np.meshgrid(*ax,indexing='ij'),-1).astype('f4')
    D=np.concatenate([tudo(G[i:i+20]) for i in range(0,len(G),20)]); V,F,_,_=marching_cubes(D,0,spacing=(h,)*3); V=V+lo
    np.savez(P+'/densa.npz',v=V.astype('f4'),f=F.astype('i4')); print('densa',len(V),len(F),V.min(0),V.max(0)); sys.exit()
d=np.load(P+'/reduzida.npz'); V=d['v'].astype(float); F=d['f']; e=1e-3
g=np.stack([tudo(V+np.eye(3)[i]*e)-tudo(V-np.eye(3)[i]*e) for i in range(3)],1); Nn=g/np.linalg.norm(g,axis=1,keepdims=True)
c,ca,o,f,t,r=campos(V); x,y,z=V.T; s=np.abs(x); H=lambda q:np.array([int(q[i:i+2],16) for i in (0,2,4)])/255
sm=lambda a,b,v:(lambda q:q*q*(3-2*q))(np.clip((v-a)/(b-a),0,1))
# pelo, costas, barriga clara, orelha por dentro, orelha por fora, patinha
PAL={'cachorrinho':'d99a55 c07f3f fff0d8 e9a58f 9a5a2c fff0d8','gatinho':'a9b0bd 858d9d fbf6ef f0a9a2 959dad fbf6ef','coelhinho':'fbf3ea eddfd2 ffffff f4a9ae fbf3ea ffffff','patinho':'ffd84f f7bd34 ffe88f ffd84f f9c53c f58a2e',
 'ursinho':'a4683f 855030 f9e4c4 f2b592 98603a 7d4a2c','porquinho':'fbbfc5 f5a9b3 ffe3e3 f58f9e f8afb9 dd8292','macaquinho':'96603f 7a4a2e f9d9b2 f8c9a2 96603f f2c79c'}[E].split()
C=np.tile(H(PAL[0]),(len(V),1)); mix=lambda cor,w:C*(1-w[:,None])+H(cor)*w[:,None]
C=mix(PAL[1],sm(.02,-.35,z)*sm(.30,.55,y)*.8)
C=mix(PAL[2],sm(-.15,-.75,Nn[:,1])*sm(.62,.45,y)*(E!='patinho')*(sm(.0,.06,np.minimum(f,t)) if E in REDONDA else 1)); C=mix(PAL[2],(1-sm(.75,1.05,np.hypot(x/.17,(y-.36)/.24)))*sm(.05,.16,z)*(y<.62)*(E!='patinho')); C=mix(PAL[2],sm(1.25,.2,np.hypot(x/.26,(y-.36)/.27))*sm(.0,.24,z)*(y<.62)*.85*(E=='patinho'))
if E in('cachorrinho','gatinho'):  # focinho branco subindo pela testa
    C=mix(PAL[2],np.maximum((1-sm(.80,1.05,np.hypot(x/.205,(y-.70)/.115)))*sm(.24,.36,z),(1-sm(.6,1.1,s/(.03+.085*sm(1.08,.80,y))))*sm(.25,.40,z)*sm(1.10,1.0,y)*(E=='cachorrinho'))*sm(.58,.62,y))
if E=='gatinho':  # listrinhas
    li=sm(.35,.75,np.sin((z+.62)*27))*sm(.40,.52,y)*(z<.02)*(ca>.03); te=(np.exp(-((s-.075)/.022)**2)+np.exp(-(x/.024)**2))*sm(.98,1.03,y)*sm(-.02,.16,z)*(o>.03); an=sm(.2,.7,np.sin((y+z*-.8)*30))*(r<.012); C=mix('6d7586',np.clip(np.maximum.reduce([li*.75,te*.85,an*.8]),0,1))
if E=='ursinho': C=mix(PAL[2],(1-sm(.82,1.05,np.hypot(x/.175,(y-.735)/.118)))*sm(.26,.36,z))
if E=='porquinho': C=mix('f2909d',(1-sm(.90,1.04,np.hypot(x/.113,(y-.765)/.093)))*sm(.44,.49,z))
rosto=np.zeros(len(V))
if E=='macaquinho':  # rostinho claro em forma de coração
    rosto=(1-sm(-.018,.018,np.minimum(np.hypot(s-.125,(y-.895)*.95)-.142,np.hypot(x*.62,y-.745)-.150)))*sm(.16,.26,z); C=mix(PAL[2],rosto)
if E=='cachorrinho': C=mix(PAL[4],(1-sm(.0,.13,np.hypot((x+.155)/1.1,y-.90)-.055))*sm(.2,.35,z)*.75)  # manchinha num olho só
pata=np.maximum(sm(.15,.09,y)*(np.minimum(f,t)<.02),0) if E!='patinho' else sm(.02,-.0,t-c)*sm(.24,.18,y); C=mix(PAL[5],pata)
C=mix('ff8f7c',np.exp(-(((s-.235)/.062)**2+((y-.765)/.045)**2))*sm(.2,.32,z)*.7)
if E=='patinho': C=mix(PAL[4],(1-sm(-.004,.012,f-np.minimum(c,t)))*.8*sm(.55,.25,y)); dentro=np.zeros(len(V))
else:
    C=mix(PAL[4],(1-sm(-.005,.02,o-np.minimum(ca,c)))); oc,oa,orr=ORE[E]; q=rotz(np.stack([s,y,z],1)-oc,oa); dentro=np.zeros(len(V))
    if E!='cachorrinho': dentro=(1-sm(.62,1.0,np.hypot(q[:,0]/(orr[0]*(.72 if E=='coelhinho' else .74 if E in REDONDA else .62 if E=='porquinho' else .70)),(q[:,1]+(.03 if E=='gatinho' else 0))/(orr[1]*.80))))*(Nn[:,2]>(.2 if E!='porquinho' else -.2))*(o<.02); C=mix(PAL[3],dentro)
oc_=np.zeros(len(V))
for q_,pz in ((.02,.30),(.045,.30),(.08,.25),(.14,.15)): oc_+=pz*np.clip(tudo(V+Nn*q_)/q_,0,1)
C=C*(.46+.54*sm(.25,.95,np.clip(oc_,0,1)))[:,None]
fur=1-np.maximum(pata*(1 if E=='patinho' else .6),dentro)
for ex in (-.155,.155): fur*=sm(.040,.088,np.linalg.norm(V-[ex,.885 if E!='patinho' else .93,.47 if E!='patinho' else .34],axis=1))
fur*=1-.6*(1-sm(.10,.20,np.hypot(x,(y-.74)*1.2)))*sm(.34,.44,z); fur=np.clip(fur,0,1)*(1-.72*rosto)
if E in REDONDA: fur*=.5+.5*sm(-.01,.03,o)
if E=='porquinho': fur*=sm(.95,1.15,np.hypot(x/.113,(y-.765)/.093))*sm(.44,.49,z)+1-sm(.44,.49,z)
N=['Corpo','Cabeca','OrelhaE','OrelhaD','FrenteE','FrenteD','TrasE','TrasD','Rabo']; W=np.zeros((len(V),9))
cb=sm(-.05,.07,c-ca)*sm(.52,.62,y); W[:,1]=cb; W[:,0]=1-cb
def pega(i,w): W[:]=W*(1-w[:,None]); W[:,i]+=w
if E!='patinho':
    ow=(1-sm(.0,.05,o))*(sm(.05,-.13,q[:,1]-0) if E=='cachorrinho' else sm(-.95,-.45,q[:,1]/orr[1])) if E not in('cachorrinho','macaquinho') else (1-sm(.0,.04,o))*sm(.27,.33,s)
    for i,l in ((2,x>0),(3,x<0)): pega(i,ow*l)
pf=(1-sm(-.01,.05,f))*(sm(.42,.22,y) if E!='patinho' else 1); pt=(1-sm(-.01,.05,t))*(sm(.40,.20,y) if E!='patinho' else sm(.22,.12,y))
for i,l in ((4,x>0),(5,x<0)): pega(i,pf*l)
for i,l in ((6,x>0),(7,x<0)): pega(i,pt*l)
pega(8,(1-sm(-.01,.05,r))*(z<-.3)*sm(-.40,-.50,z) if E!='patinho' else sm(-.30,-.42,z)*(f>.02))
np.savez(P+'/pronta.npz',v=V,f=F,n=Nn,c=np.clip(C,0,1),pelo=fur,w=W,nomes=N); print(len(V),len(F),'pelo',fur.min(),fur.mean())
