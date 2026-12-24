"""Monta public/modelos/comidas.glb com comida realista. Maçã, banana e laranja são frutas escaneadas (Poly Haven, CC0); o resto é feito aqui.
Uso: python(bpy) frutas.py pasta_poly_haven saida.glb pasta_temp"""
import bpy,sys,os,math
import numpy as np
from mathutils import Matrix,Vector
PH,OUT,TMP=sys.argv[1:4]; os.makedirs(TMP,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); rng=np.random.default_rng(3); feitos=[]
def suave(a,b,x): q=np.clip((x-a)/(b-a),0,1); return q*q*(3-2*q)
def ruido(h,w,cel,sem=0,oit=4,ry=1):
    """ruído contínuo que emenda nas bordas"""
    r=np.random.default_rng(sem); o=np.zeros((h,w)); amp=1; tot=0
    for k in range(oit):
        n=cel*2**k; m=max(2,int(n*ry)); g=r.random((m,n)); y=np.arange(h)/h*m; x=np.arange(w)/w*n; y0=y.astype(int); x0=x.astype(int); fy=(y-y0)[:,None]; fx=(x-x0)[None]; fy=fy*fy*(3-2*fy); fx=fx*fx*(3-2*fx)
        a=g[y0%m][:,x0%n]; b=g[y0%m][:,(x0+1)%n]; c=g[(y0+1)%m][:,x0%n]; d=g[(y0+1)%m][:,(x0+1)%n]
        o+=amp*((a*(1-fx)+b*fx)*(1-fy)+(c*(1-fx)+d*fx)*fy); tot+=amp; amp*=.5
    return o/tot
def mix(a,b,k): return a*(1-k[...,None])+b*k[...,None]
def cor(h): return np.array([(h>>16&255)/255,(h>>8&255)/255,(h&255)/255])
def normal(alt,f): gy,gx=np.gradient(alt); n=np.dstack([-gx*f,gy*f,np.ones_like(alt)]); n/=np.linalg.norm(n,axis=2,keepdims=True); return n*.5+.5
def imagem(nome,a,cru=False):
    h,w=a.shape[:2]; im=bpy.data.images.new(nome,w,h,alpha=False); 
    if cru: im.colorspace_settings.name='Non-Color'
    p=np.ones((h,w,4),np.float32); p[...,:3]=np.clip(a[::-1],0,1); im.pixels.foreach_set(p.ravel()); im.filepath_raw=f'{TMP}/{nome}.png'; im.file_format='PNG'; im.save(); return im
def material(nome,base=None,nor=None,rug=.5,c=None,forca=1):
    m=bpy.data.materials.new(nome); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=rug
    if base is not None: i=t.nodes.new('ShaderNodeTexImage'); i.image=base; t.links.new(i.outputs[0],b.inputs['Base Color'])
    if c is not None: b.inputs['Base Color'].default_value=(*[x**2.2 for x in cor(c)],1)
    if nor is not None: i=t.nodes.new('ShaderNodeTexImage'); i.image=nor; n=t.nodes.new('ShaderNodeNormalMap'); n.inputs[0].default_value=forca; t.links.new(i.outputs[0],n.inputs[1]); t.links.new(n.outputs[0],b.inputs['Normal'])
    return m
def grade(nome,P,mat,fu=False,fv=False,uv=None):
    """P: (linhas, colunas, 3). fu fecha as colunas."""
    h,w=P.shape[:2]; f=[(i*w+j,i*w+j+1,(i+1)*w+j+1,(i+1)*w+j) for i in range(h-1) for j in range(w-1)]
    me=bpy.data.meshes.new(nome); me.from_pydata(P.reshape(-1,3).tolist(),[],f); u=me.uv_layers.new(); 
    U=np.dstack(np.meshgrid(np.linspace(0,1,w),np.linspace(0,1,h))) if uv is None else uv; U=U.reshape(-1,2)
    for l in me.loops: u.data[l.index].uv=U[l.vertex_index]
    me.materials.append(mat); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); o=bpy.data.objects.new(nome,me); bpy.context.collection.objects.link(o); me.update()
    if fu:  # emenda sem marca de luz
        n=np.array([v.normal[:] for v in me.vertices]).reshape(h,w,3); m=n[:,0]+n[:,-1]; m/=np.linalg.norm(m,axis=1,keepdims=True)+1e-9; n[:,0]=n[:,-1]=m; me.normals_split_custom_set_from_vertices(n.reshape(-1,3).tolist())
    return o
def torno(nome,z,r,mat,seg=36,mexe=None):
    a=np.linspace(0,2*math.pi,seg+1); Z=np.repeat(np.array(z)[:,None],seg+1,1); Rr=np.repeat(np.array(r)[:,None],seg+1,1); A=np.repeat(a[None],len(z),0)
    if mexe: Rr,Z,A=mexe(Rr,Z,A)
    P=np.dstack([Rr*np.cos(A),Rr*np.sin(A),Z]); P[:,-1]=P[:,0]; return grade(nome,P,mat,True)
def junta(nome,ob,maior=1.0):
    bpy.ops.object.select_all(action='DESELECT')
    for o in ob: o.select_set(True)
    bpy.context.view_layer.objects.active=ob[0]
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    if len(ob)>1: bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active; v=np.array([x.co[:] for x in o.data.vertices]); lo,hi=v.min(0),v.max(0); s=maior/(hi-lo).max()
    o.data.transform(Matrix.Scale(s,4)@Matrix.Translation(Vector((-(lo[0]+hi[0])/2,-(lo[1]+hi[1])/2,-lo[2])))); o.name=nome; o.data.name=nome; feitos.append(o); o.data.calc_loop_triangles(); print(nome,((hi-lo)*s).round(2),len(o.data.loop_triangles)); return o
def escaneada(a,qual,nome,tris,pinta=None,escala=(1,1,1),gira=Matrix(),f=512):
    antes=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{PH}/{a}/{a}.gltf'); n=[o for o in bpy.data.objects if o not in antes]
    o=[x for x in n if x.type=='MESH' and (qual is None or x.name.startswith(qual))][0]
    for x in n:
        if x is not o: bpy.data.objects.remove(x)
    m=o.matrix_world.copy(); o.parent=None; o.matrix_world=Matrix(); m.translation=(0,0,0); o.data.transform(Matrix.Diagonal((*escala,1))@gira@m)
    o.data.calc_loop_triangles(); k=o.modifiers.new('d','DECIMATE'); k.ratio=min(1,tris/len(o.data.loop_triangles)); bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.modifier_apply(modifier='d')
    def le(t):
        i=bpy.data.images.load(f'{PH}/{a}/textures/{a}_{t}_1k.jpg'); 
        if t!='diff': i.colorspace_settings.name='Non-Color'
        i.scale(f,f); p=np.empty(f*f*4,np.float32); i.pixels.foreach_get(p); return p.reshape(f,f,4)[::-1,:,:3].astype(float)
    d=le('diff'); d=pinta(d) if pinta else d
    o.data.materials.clear(); o.data.materials.append(material(nome,imagem(nome+'_cor',d),imagem(nome+'_rel',le('nor_gl'),True),.42)); return junta(nome,[o])
def laranja(d):
    l=d@np.array([.3,.6,.1]); vivo=l>.03; m=np.median(l[vivo]); q=np.clip((l-m)/m,-.5,.6)
    c=cor(0xff8d12)[None,None]*(1+.42*q[...,None]); verde=(d[...,1]>d[...,0]*1.02)[...,None]
    c[...,1]=np.clip(c[...,1]+.05*q,0,1); return np.where(vivo[...,None],np.clip(c,0,1),cor(0xf08510))
def satura(d,s,b=1):
    g=d.mean(2,keepdims=True); return np.clip((g+(d-g)*s)*b,0,1)
def maca(d):
    vivo=d.sum(2)>.08; r=satura(d,1.15,1.35); r[...,2]*=.75; return np.where(vivo[...,None],np.clip(r,0,1),cor(0xb02018))
escaneada('food_apple_01',None,'maca',2600,maca)
escaneada('bananas','bananas_b','banana',2200,lambda d:satura(d,1.25,1.12),gira=Matrix.Rotation(math.pi/2,4,'Z')@Matrix.Rotation(-math.pi/2,4,'Y'))
o=escaneada('food_lime_01',None,'laranja',2600,laranja,(1,1,.80))
# folhinha na laranja
def folha(nome,mat,comp,larg,curva,onda=0,n=9,m=7,fase=0):
    u=np.linspace(0,1,n); v=np.linspace(-1,1,m); L=larg*np.sin(np.pi*np.clip(u*.96+.03,0,1))**.75
    X=L[:,None]*v[None]; Y=np.repeat((u*comp)[:,None],m,1); Z=curva*(u[:,None]**1.6)*comp+.16*np.abs(X)+onda*np.sin(u[:,None]*19+fase+v[None]*2)*np.abs(v[None])**2
    return grade(nome,np.dstack([X,Y,Z]),mat)
def tfolha(nome,claro,escuro,f=256,veias=9):
    y,x=np.mgrid[0:f,0:f]/f; v=np.abs(x-.5)*2; k=ruido(f,f,6,5); nerv=np.exp(-(v/.05)**2); lat=np.exp(-((((y+v*.35)*veias)%1-.5)/.09)**2)*(1-v*.5)
    c=mix(cor(escuro),cor(claro),np.clip(.35+.5*k+.35*lat+.6*nerv,0,1)); return material(nome,imagem(nome+'_cor',c),imagem(nome+'_rel',normal(-(lat*.6+nerv)+k*.8,5),True),.55)
mf=tfolha('folha',0x7cc142,0x2f7d2a); mf.use_backface_culling=False
bpy.context.view_layer.update(); feitos.remove(o)
f=folha('f',mf,.42,.13,.12); f.location=(0.02,0,.97); f.rotation_euler=(.12,0,-.9); cab=torno('cabo',[0,.05,.09],[.028,.018,.02],material('cabo',c=0x6f7d34,rug=.8),8); cab.location=(0,0,.965)
junta('laranja',[o,f,cab])
# cenoura
F=512; y,x=np.mgrid[0:F,0:F]/F; k=ruido(F,F,5,1,5,3); an=ruido(F,F,2,2,3,34); risco=suave(.60,.72,an)*suave(.35,.6,ruido(F,F,7,8,2,1))
c=mix(cor(0xff8a1e),cor(0xf0660a),np.clip(k*1.2-.1,0,1)); c=mix(c,cor(0xb3480a),risco*.75); c=mix(c,cor(0x8d7a2a),suave(.94,1,1-y)*.8)
mc=material('cenoura',imagem('cenoura_cor',c),imagem('cenoura_rel',normal(-risco*1.6+k*.9,3.2),True),.5)
z=np.linspace(0,1,26); r=.165*np.clip(z*1.0,0,1)**.55; r[0]=.002; r=r*(1+.03*np.sin(z*37)+.02*np.sin(z*71)); r[-1]*=.45; r[-2]*=.86; r[-3]*=.97
cn=torno('cen',z,r,mc,26); ram=[]
for i in range(9):
    a=i*2.4; ab=.16+.3*rng.random(); L=.42+.16*rng.random(); t=np.linspace(0,1,7); d=np.array([math.cos(a),math.sin(a)]); eixo=np.array([[d[0]*ab*q**1.5*.8,d[1]*ab*q**1.5*.8,.98+L*q] for q in t])
    an2=np.linspace(0,2*math.pi,6); P=np.array([[e+np.array([math.cos(s),math.sin(s),0])*(.017*(1-.7*q)) for s in an2] for e,q in zip(eixo,t)]); ram.append(grade('r',P,mf,True))
    for q in np.linspace(.3,1,7):
        e=np.array([np.interp(q,t,eixo[:,j]) for j in range(3)])
        for l in(-1,1):
            g=folha('g',mf,.13*(1.25-.6*q),.035,.1,.012,5,3,i); g.location=e; g.rotation_euler=(.75,0,a-math.pi/2+l*1.05); ram.append(g)
junta('cenoura',[cn]+ram,1.25)
# alface
F=384; y,x=np.mgrid[0:F,0:F]/F; v=np.abs(x-.5)*2; k=ruido(F,F,7,11,5); nerv=np.exp(-(v/(.10*(1.15-y*0)))**2)*suave(0,.5,y); ram2=np.exp(-((((y*1.0+v*.55)*7)%1-.5)/.08)**2)*(1-v*.4)
yy=1-y; c=mix(cor(0xeaf3b4),cor(0x74bd35),suave(.05,.55,yy)); c=mix(c,cor(0x3f9226),suave(.5,1,yy)*.75*np.clip(k*1.5,0,1)); c=mix(c,cor(0xd9ecA0),np.clip(ram2*.42+nerv*.8,0,1))
ma=material('alface',imagem('alface_cor',c),imagem('alface_rel',normal(k*2.2-ram2*.8,4),True),.5); ma.use_backface_culling=False; fl=[]
for cam,(n,ab,L,W) in enumerate([(5,.12,.52,.30),(6,.42,.62,.36),(7,.85,.66,.38)]):
    for i in range(n):
        a=i/n*6.283+cam*.5; u=np.linspace(0,1,13); vv=np.linspace(-1,1,17); l=W*(np.sin(np.pi*np.clip(u*.86+.10,0,1))**.62)
        X=l[:,None]*vv[None]; arco=ab*1.25*u; dentro=np.cumsum(np.sin(arco)/12*L); sobe=np.cumsum(np.cos(arco)/12*L); 
        copa=-.55*(X**2)/W; rf=.034*suave(.5,1,np.maximum(np.abs(vv)[None],u[:,None]**1.5))*np.sin(np.arctan2(vv[None],u[:,None]+.15)*9+i*1.7)
        Rd=.03+dentro[:,None]+copa*np.cos(arco)[:,None]*1+rf*.9; Zz=sobe[:,None]+rf*.6-copa*np.sin(arco)[:,None]*.6
        P=np.dstack([Rd*math.cos(a)-X*math.sin(a),Rd*math.sin(a)+X*math.cos(a),Zz]); U=np.dstack(np.meshgrid(np.linspace(0,1,17),np.linspace(0,1,13))); fl.append(grade('a',P,ma,uv=U))
junta('alface',fl)
# melancia: fatia
F=512; y,x=np.mgrid[0:F,0:F]/F; rr=np.hypot(x-.5,(y-0)*.5)*2  # y=0 em cima
gr=ruido(F,F,60,4,2); k=ruido(F,F,8,5,4); fib=ruido(F,F,18,6,3); s=rr+(k-.5)*.03
c=mix(cor(0xff5a58),cor(0xe52a38),np.clip(k*.9+gr*.5-.2,0,1)); c=mix(c,cor(0xff8f86),suave(.62,.8,fib)*.45); c=mix(c,cor(0xffb9a8),suave(.80,.86,s)); c=mix(c,cor(0xeef6cf),suave(.85,.895,s)); c=mix(c,cor(0x9fd07a),suave(.925,.955,s)); c=mix(c,cor(0x2c7a35),suave(.955,.975,s))
mp=material('polpa',imagem('polpa_cor',c),imagem('polpa_rel',normal(gr*1.0+k,2.6),True),.32)
F=256; y,x=np.mgrid[0:F,0:F]/F; k=ruido(F,F,6,9,5); li=(x*7+(ruido(F,F,5,10,3)-.5)*1.1)%1; c=mix(cor(0x7fc25a),cor(0x1f6a2e),suave(.18,.34,np.abs(li-.5)*1.0+k*.12)); mcs=material('casca',imagem('casca_cor',c),None,.35)
n=33; a=np.linspace(math.pi,2*math.pi,n); esp=.10; R0=.5; ob=[]
raio=np.array([0,.25,.5,.7,.85,.95,1.0]); 
for l in(-1,1):
    e=l*esp*np.where(raio>=1,.86,1); Px=raio[:,None]*R0*np.cos(a)[None]; Pz=raio[:,None]*R0*np.sin(a)[None]; Py=np.repeat(e[:,None],n,1); U=np.dstack([Px+.5,1+Pz*2*1.0]); U[...,1]=1+Pz*2
    P=np.dstack([Px,Py,Pz]); P=P if l<0 else P[:,::-1]; U=U if l<0 else U[:,::-1]; ob.append(grade('p',P,mp,uv=U))
q=np.linspace(-1,1,5); bor=np.sqrt(1-(q*.35)**2); Px=(R0*(1+.012*(1-q**2)))[:,None]*np.cos(a)[None]; Pz=(R0*(1+.012*(1-q**2)))[:,None]*np.sin(a)[None]; ob.append(grade('c',np.dstack([Px,np.repeat((q*esp*.86)[:,None],n,1),Pz]),mcs))
t=np.linspace(-1,1,12); P=np.array([[[xx*R0,yy2*esp,0.004*(1-yy2**2)] for xx in t] for yy2 in(-1,-.4,.4,1)]); U=np.array([[[xx*.5+.5,1-.02*(j+1)] for xx in t] for j in range(4)]); ob.append(grade('t',P,mp,uv=U))
ms=material('semente',c=0x21130c,rug=.22)
for l in(-1,1):
    for rs,ns in((.30,5),(.52,8),(.72,11)):
        for i in range(ns):
            b=math.pi+(i+.5+rng.uniform(-.2,.2))/ns*math.pi; rq=(rs+rng.uniform(-.05,.05))*R0; bpy.ops.mesh.primitive_uv_sphere_add(segments=8,ring_count=5,radius=1); s=bpy.context.object; s.scale=(.011,.006,.019); s.rotation_euler=(0,-(b+math.pi/2),0); s.location=(rq*math.cos(b),l*esp,rq*math.sin(b)); s.data.materials.append(ms); s.data.polygons.foreach_set('use_smooth',[True]*len(s.data.polygons)); ob.append(s)
junta('melancia',ob)
# picolé de morango
F=384; y,x=np.mgrid[0:F,0:F]/F; k=ruido(F,F,5,21,5); g=ruido(F,F,48,22,2); c=mix(cor(0xff8fb0),cor(0xf0386a),suave(.1,.9,y*.8+k*.3)); c=mix(c,cor(0xfff0f4),suave(.62,.78,k)*.45+suave(.7,.9,g)*.25); ped=suave(.70,.73,ruido(F,F,13,25,2)); c=mix(c,cor(0xb81238),ped*.8)
mg=material('gelo',imagem('gelo_cor',c),imagem('gelo_rel',normal(k*1.6+g*.9,3),True),.22)
def bloco(cx,cz,lx,ly,lz,mat,topo,seg=32,ex=3.4,z0=0):
    a=np.linspace(0,2*math.pi,seg+1); al=np.linspace(0,1,15); P=[]
    for q in al:
        f=1.0; 
        if q<.12: f=1-.12*(1-q/.12)**2
        if q>1-topo: f=max(.02,(1-((q-1+topo)/topo)**2.4)**(1/2.4)) if q<1 else .02
        ca,sa=np.cos(a),np.sin(a); P.append(np.dstack([cx+lx*f*np.sign(ca)*np.abs(ca)**(2/ex),ly*(.35+.65*f)*(f**.25)*np.sign(sa)*np.abs(sa)**(2/ex) if q<1 else 0*sa,np.full(seg+1,cz+lz*q)])[0])
    return grade('b',np.array(P),mat,True)
b=bloco(0,.3,.215,.105,.7,mg,.36); fundo=np.array([P for P in [[v.co[:] for v in b.data.vertices][:33]]])[0]; fu=grade('fu',np.array([np.repeat(fundo.mean(0)[None],33,0),fundo]),mg)
F=128; y,x=np.mgrid[0:F,0:F]/F; w=ruido(F,F,14,30,3,.15); mm=material('madeira',imagem('madeira_cor',mix(cor(0xe9c790),cor(0xc99655),w)),None,.7)
junta('picole',[b,fu,bloco(0,0,.05,.018,.36,mm,.05,16)])
# rosquinha
F=384; y,x=np.mgrid[0:F,0:F]/F; k=ruido(F,F,9,41,5); g=ruido(F,F,50,42,2); cla=np.exp(-((y-.5)/.10)**2); c=mix(cor(0xd58a3e),cor(0xa9601f),np.clip(k*1.3-.1,0,1)); c=mix(c,cor(0xf3cf8c),cla*.85); mb=material('massa',imagem('massa_cor',c),imagem('massa_rel',normal(k*2+g,3),True),.7)
R1,r1=.34,.165; A,B=np.meshgrid(np.linspace(0,2*math.pi,41),np.linspace(0,2*math.pi,21)); # B: 0 = fora
ds=grade('m',np.dstack([(R1+r1*np.cos(B))*np.cos(A),(R1+r1*np.cos(B))*np.sin(A),r1*.86*np.sin(B)]),mb,True)
k=ruido(256,256,6,45,3); mgl=material('glace',imagem('glace_cor',mix(cor(0xff7fb4),cor(0xff5a9d),k)),None,.12)
nA,nB=61,14; A=np.linspace(0,2*math.pi,nA); on=.10*np.sin(A*7+.4)+.07*np.sin(A*11+2); lo=-.12-on*1.7; hi=math.pi+.18+.09*np.sin(A*6); T=np.linspace(0,1,nB)[:,None]; B=lo[None]*(1-T)+hi[None]*T; rg=(r1+.022*np.clip(np.sin(np.pi*T)*3.2,0,1)); P=np.dstack([(R1+rg*np.cos(B))*np.cos(A)[None],(R1+rg*np.cos(B))*np.sin(A)[None],rg*.88*np.sin(B)+.002]); P[:,-1]=P[:,0]; gl=grade('g',P,mgl,True); ob=[ds,gl]; cs=[material('conf%d'%i,c=h,rug=.35) for i,h in enumerate((0xffe14d,0x59c3ff,0xffffff,0x7ddc6a,0xff9a3d))]
for i in range(58):
    a=rng.random()*6.283; b=rng.uniform(.45,2.7); rq=r1+.024; p=Vector(((R1+rq*math.cos(b))*math.cos(a),(R1+rq*math.cos(b))*math.sin(a),rq*.88*math.sin(b))); nn=Vector((math.cos(b)*math.cos(a),math.cos(b)*math.sin(a),math.sin(b))); tg=nn.cross(Vector((rng.normal(),rng.normal(),rng.normal()))).normalized()
    bpy.ops.mesh.primitive_cylinder_add(vertices=6,radius=.0085,depth=.05); s=bpy.context.object; s.rotation_mode='QUATERNION'; s.rotation_quaternion=tg.to_track_quat('Z','Y'); s.location=p; s.data.materials.append(cs[i%5]); s.data.polygons.foreach_set('use_smooth',[True]*len(s.data.polygons)); ob.append(s)
junta('rosquinha',ob)
# bolinho
mfm=material('forminha',c=0x4fb3e8,rug=.75)
def prega(R,Z,A): return R*(1+.045*np.sign(np.sin(A*24))*np.abs(np.sin(A*24))**.6),Z,A
fo=torno('f',[0,0,.14,.29,.42],[.001,.235,.262,.292,.318],mfm,96,prega); ms2=torno('b',[.36,.42,.47,.50],[.300,.315,.29,.2],mb,32)
F=256; y,x=np.mgrid[0:F,0:F]/F; k=ruido(F,F,8,51,4); mcr=material('creme',imagem('creme_cor',mix(cor(0xfff4e2),cor(0xffe3ec),k)),imagem('creme_rel',normal(k,2),True),.4)
def estrela(R,Z,A):
    q=(Z-Z.min())/(Z.max()-Z.min()); return R*(1+.15*np.cos(A*7+q*9)*(1-q*.3)),Z,A
z=[];r=[]
for v,(rb,z0) in enumerate([(.31,.46),(.235,.575),(.155,.68)]):
    for t in np.linspace(-.95,1.05,7): z.append(z0+.075*math.sin(t*1.25)); r.append(rb*(.80+.20*math.cos(t*1.35)))
z+=[.80,.86]; r+=[.05,.002]; z=np.maximum.accumulate(np.array(z)+np.arange(len(z))*1e-4); cr=torno('c',z,r,mcr,56,estrela)
mce=material('cereja',c=0xc3122b,rug=.14); bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,radius=.082,location=(0,0,.875)); ce=bpy.context.object; ce.data.materials.append(mce); ce.data.polygons.foreach_set('use_smooth',[True]*len(ce.data.polygons))
cb=torno('k',[.94,1.0,1.06],[.009,.007,.010],material('cabinho',c=0x5c7a2c,rug=.7),6); cb.rotation_euler=(.12,.1,0)
junta('bolinho',[fo,ms2,cr,ce,cb])
# cacto (o que ela não pode pegar no joguinho)
F=256; y,x=np.mgrid[0:F,0:F]/F; k=ruido(F,F,7,61,4); go=np.abs(((x*13)%1)-.5)*2; c=mix(cor(0x2f7d3c),cor(0x74bd55),np.clip(1-go*1.1+k*.35-.1,0,1)); mca=material('cacto',imagem('cacto_cor',c),None,.6); mes=material('espinho',c=0xfff3d0,rug=.5); mva=material('vaso',c=0xc8683a,rug=.8); mte=material('terra',c=0x4a2f1d,rug=1)
ob=[torno('v',[0,0,.03,.26,.26,.34,.34,.29],[.001,.17,.175,.225,.255,.265,.225,.21],mva,28),torno('t',[.30,.305],[.001,.225],mte,20)]; ob[1].scale=(1,1,-1); ob[1].location=(0,0,.61)
def gomo(R,Z,A): return R*(1+.075*np.cos(A*13)),Z,A
def corpo(z0,h,r,pos=(0,0,0),rot=(0,0,0)):
    t=np.linspace(0,1,15); rr=r*np.sqrt(np.clip(1-((t-.45)/.555)**4,0,1)); rr[-1]=.002; o=torno('c',z0+t*h,rr,mca,78,gomo); o.location=pos; o.rotation_euler=rot; ob.append(o); bpy.context.view_layer.update()
    for i in range(13):
        a=i/13*6.283
        for q in np.linspace(.14,.93,max(3,int(h*13))):
            ri=np.interp(q,t,rr)*1.075; n=Vector((math.cos(a),math.sin(a),(q-.45)*1.2)).normalized(); p=o.matrix_world@Vector((ri*math.cos(a),ri*math.sin(a),z0+q*h))
            bpy.ops.mesh.primitive_cone_add(vertices=4,radius1=.0055,depth=.055); e=bpy.context.object; nn=(o.matrix_world.to_3x3()@n).normalized(); e.rotation_mode='QUATERNION'; e.rotation_quaternion=nn.to_track_quat('Z','Y'); e.location=p+nn*.02; e.data.materials.append(mes); ob.append(e)
corpo(.27,.72,.17); corpo(0,.30,.075,(.17,0,.62),(0,.55,0)); corpo(0,.26,.07,(-.16,0,.52),(0,-.6,0))
mfl=material('flor',c=0xff5f9e,rug=.5); mm2=material('miolo',c=0xffd23c,rug=.6)
for i in range(9):
    pe=folha('p',mfl,.10,.035,.35,0,5,3); pe.location=(0,0,.985); pe.rotation_euler=(.55,0,i/9*6.283); ob.append(pe)
bpy.ops.mesh.primitive_uv_sphere_add(segments=10,ring_count=6,radius=.022,location=(0,0,1.0)); mi=bpy.context.object; mi.data.materials.append(mm2); ob.append(mi)
junta('cacto',ob)
for o in list(bpy.data.objects):
    if o not in feitos: bpy.data.objects.remove(o)
bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',export_animations=False,export_yup=True,export_image_format='WEBP',export_image_quality=72)
print(round(os.path.getsize(OUT)/1e6,2),'MB')
