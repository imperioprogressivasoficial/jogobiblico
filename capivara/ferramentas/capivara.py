# Escultura da capivara por volumes que se fundem. Sai: malha reduzida + cores + pesos dos ossos. Eixos: y cima, z frente.
import numpy as np, sys
E=sys.argv[2] if len(sys.argv)>2 else 'capi'  # capi, ovelha, coelho, leao, jumento, tartaruga
from skimage.measure import marching_cubes
N=170; lo=np.array([-1.18,-.05,-1.02 if E=='tartaruga' else -.85]); hi=np.array([1.18,2.72,1.15]); h=(hi-lo).max()/N
ax=[np.arange(lo[i],hi[i],h) for i in range(3)]; G=np.stack(np.meshgrid(*ax,indexing='ij'),-1).astype('f4')
def rot(p,c,a):  # gira em x (graus) em volta de c
    a=np.radians(a); q=p-c; return np.stack([q[...,0],q[...,1]*np.cos(a)+q[...,2]*np.sin(a),-q[...,1]*np.sin(a)+q[...,2]*np.cos(a)],-1)
def rotz(q,a): a=np.radians(a); return np.stack([q[...,0]*np.cos(a)+q[...,1]*np.sin(a),-q[...,0]*np.sin(a)+q[...,1]*np.cos(a),q[...,2]],-1)
def el(q,r):
    r=np.array(r); k0=np.linalg.norm(q/r,axis=-1); k1=np.linalg.norm(q/(r*r),axis=-1)+1e-6; return k0*(k0-1)/k1
def cx(q,b,r): d=np.abs(q)-(np.array(b)-r); return np.linalg.norm(np.maximum(d,0),axis=-1)+np.minimum(d.max(-1),0)-r
def cap(p,a,b,ra,rb):
    a,b=np.array(a),np.array(b); t=np.clip(((p-a)@(b-a))/((b-a)@(b-a)),0,1); return np.linalg.norm(p-(a+t[...,None]*(b-a)),axis=-1)-(ra+(rb-ra)*t)
def un(a,b,k): x=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-x)+a*x-k*x*(1-x)
ORE={'capi':([.36,1.80,-.10],-24,[.115,.15,.075]),'ovelha':([.52,1.56,-.04],-104,[.10,.20,.06]),'coelho':([.20,2.16,-.08],-9,[.115,.44,.075]),'leao':([.40,1.80,.02],-30,[.13,.14,.075]),'jumento':([.32,2.04,-.10],-17,[.105,.36,.08]),'tartaruga':([.4,1.7,0],0,[.1,.1,.1])}
# casco: placas em volta de sementes (vista de trás), com sulco entre elas e a beirada virada para fora
PLACAS=np.array([[0,.99],[0,.64],[0,.27],[.40,.86],[.45,.44],[-.40,.86],[-.45,.44]])
RABO=lambda p:cap(p,[0,.10,-.50],[0,.06,-.88],.085,.025)
def casco(p):
    x,y,z=p[...,0],p[...,1],p[...,2]; q=rot(p,np.array([0,.62,-.24]),-8)
    d=np.maximum(el(q,[.78,.60,.50]),q[...,2]-.03); rr=np.sqrt((q[...,0]/.78)**2+(q[...,1]/.60)**2)
    k=np.sort(np.linalg.norm(p[...,None,:2]-PLACAS,axis=-1)*[1,.98,1,1,1,1,1],-1); sulco=np.minimum(k[...,1]-k[...,0],np.where(rr>.5,np.abs(rr-.84)*1.5,9))
    raio=np.abs((np.arctan2(q[...,1],q[...,0])/np.pi*7+.5)%1-.5)*.36; sulco=np.where(rr>.84,np.minimum(sulco,raio),sulco)
    d=d+.032*np.exp(-(sulco/.036)**2)-.022*np.clip(1-k[...,0]/.26,0,1)*(rr<.84)
    aba=np.hypot((rr-.99)*.62,(q[...,2]+.02)*.8)-.055
    return un(d,aba,.045),sulco,rr
def campos(p):
    esp=p*[1,1,1]; s=np.abs(p[...,0]); m=np.concatenate([s[...,None],p[...,1:]],-1)
    corpo=un(el(p-[0,.62,-.02],[.60,.62,.50]),el(p-[0,.42,.02],[.66,.42,.55]),.25)
    if E=='tartaruga':  # barriga com beirada e riscos, como a de tartaruga de verdade
        r_=np.hypot(p[...,0]/.41,(p[...,1]-.56)/.46); corpo=corpo+(p[...,2]>.1)*.02*np.maximum(np.exp(-((r_-.98)/.055)**2),(r_<.98)*np.maximum.reduce([.6*np.exp(-((p[...,1]-k_)/.018)**2) for k_ in (.38,.60,.82)]))
    cabeca=un(el(p-[0,1.42,-.02],[.50,.43,.46]),el(p-[0,1.12,.0],[.47,.34,.42]),.2)
    if E=='coelho': foc=un(el(m-[.09,1.22,.42],[.15,.12,.13]),el(p-[0,1.33,.42],[.12,.08,.12]),.05)
    elif E=='leao': foc=un(el(m-[.11,1.22,.44],[.17,.13,.16]),cx(p-[0,1.36,.40],[.12,.09,.16],.08),.06)
    elif E=='ovelha': foc=el(p-[0,1.27,.40],[.25,.22,.25])
    elif E=='jumento': foc=un(el(p-[0,1.20,.48],[.30,.22,.27]),el(p-[0,1.38,.32],[.24,.2,.24]),.12)
    else: foc=cx(rot(p,np.array([0,1.27,.40]),6),[.33,.255,.34],.2); foc=un(foc,el(m-[.17,1.17,.46],[.20,.17,.22]),.12)
    if E=='tartaruga': foc=un(el(p-[0,1.235,.36],[.30,.20,.29]),el(p-[0,1.36,.36],[.20,.12,.24]),.1)
    cabeca=un(cabeca,foc,.17); cabeca=un(cabeca,el(m-[.33,1.22,.22],[.17,.15,.17]),.12)            # bochecha
    cabeca=un(cabeca,el(m-[.27,1.60,.27],[.14,.05,.10] if E!='tartaruga' else [.10,.03,.05]),.09)                                        # testa por cima do olho
    oc_,oa,orr=ORE[E]; orr=np.array(orr); q=rotz(m-oc_,oa); ore=el(q,orr); ore=np.maximum(ore,-el(q-[0,.015,.93*orr[2]],orr*[.65,.72,.73]))
    if E=='tartaruga': ore=np.full(s.shape,9.)
    # braço aberto, longe do corpo: no jogo o osso abaixa; assim ele levanta sem esticar a pele
    braco=cap(m,[.50,.93,.12],[.89,.685,.30],.135,.105); mao=el(m-[.95,.645,.33],[.112,.108,.112])
    for dx,dz in ((-.07,.03),(0,.05),(.07,.03)): mao=un(mao,cap(m,[.99+dx*.45,.62+dx*.55,.35+dz*.5],[1.03+dx*.55,.585+dx*.85,.36+dz],.045,.036),.022)
    braco=un(braco,mao,.05)
    pe=el(m-[.31,.10,.34],[.19,.11,.27]); pe=un(pe,el(m-[.33,.24,.12],[.26,.22,.30]),.1)
    for dx in (-.115,0,.115): pe=un(pe,cap(m,[.32+dx*.8,.085,.50],[.32+dx*1.05,.07,.625],.07,.055),.022)
    tufo=np.minimum.reduce([cap(p,[0,1.80,-.02],[x,2.0+y,.03+z],.055,.012) for x,y,z in ((-.09,-.02,.02),(0,.05,.0),(.10,-.01,-.03),(.04,.0,.07))])
    if E=='ovelha':
        tufo=np.minimum.reduce([np.linalg.norm(m-c,axis=-1)-r for c,r in (([0,1.86,.10],.19),([.19,1.83,.08],.17),([.34,1.72,-.02],.17),([.15,1.90,-.12],.2),([.38,1.55,-.16],.18),([0,1.74,.27],.13),([.17,1.70,.25],.12))])
    if E=='coelho': tufo=np.minimum(np.linalg.norm(p-[0,1.84,.06],axis=-1)-.09,np.linalg.norm(p-[0,.42,-.60],axis=-1)-.17)
    if E=='leao':
        a=np.arctan2(p[...,1]-1.42,p[...,0]); rr=np.hypot(p[...,0],p[...,1]-1.42); tufo=np.hypot(rr-(.56+.045*np.cos(a*11)),(p[...,2]+.10)*.9)-.185
    if E=='jumento': tufo=np.minimum(cap(p,[0,1.86,.16],[0,1.90,-.30],.085,.10),cap(p,[0,1.90,.12],[.02,1.72,.42],.075,.03))
    if E=='tartaruga': tufo=np.minimum(casco(p)[0],RABO(p))
    return corpo,cabeca,ore,braco,pe,tufo
def tudo(p):
    c,ca,o,b,f,t=campos(p); d=un(c,ca,.09); d=un(d,o,.035); d=un(d,b,.03); d=un(d,f,.035); return un(d,t,.04)
D=np.concatenate([tudo(G[i:i+20]) for i in range(0,len(G),20)]); V,F,_,_=marching_cubes(D,0,spacing=(h,)*3); V=V+lo
np.savez(sys.argv[1]+'/densa.npz',v=V.astype('f4'),f=F.astype('i4')); print('densa',len(V),len(F),V.min(0),V.max(0))
