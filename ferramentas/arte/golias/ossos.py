# Coloca esqueleto e animações no Golias. Uso: python -I ossos.py golias_malha.npz golias_tex.png saida.glb [previa.png]
import sys, os, bpy, math, numpy as np
from mathutils import Vector, Matrix, Quaternion, Euler
d = np.load(sys.argv[1]); v, f, uv = d['v'].astype(float), d['f'], d['uv']
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.fps = 30
v = v + [0, 0, .5]                                  # pés no chão; 1 de altura (com a lança)
def meio(x, z, r=.035):
    q = v[(np.hypot(v[:, 0] - x, v[:, 2] - z) < r) & (v[:, 1] > -.115)]; return (np.percentile(q[:, 1], 5) + np.percentile(q[:, 1], 95)) / 2
J = dict(hips=(.012, .30), spine=(.012, .39), chest=(.012, .49), neck=(.01, .605), head=(.008, .645), topo=(.0, .86),
  LA=(.178, .545), LF=(.247, .445), LH=(.29, .355), LX=(.30, .25), RA=(-.158, .545), RF=(-.205, .455), RH=(-.262, .463), RX=(-.312, .467),
  LL=(.088, .265), LK=(.093, .165), LT=(.104, .055), RL=(-.072, .265), RK=(-.083, .165), RT=(-.097, .055))
P = {}
for k, (x, z) in J.items(): P[k] = Vector((x, meio(x, z), z))
P['spine'].y = P['hips'].y = P['chest'].y = .02; P['neck'].y = .02; P['head'].y = .0; P['topo'].y = .0
P['RF'].y = .02; P['RH'].y = -.085; P['RX'].y = -.13
print({k: [round(c, 3) for c in q] for k, q in P.items()})
B = [('Hips', None, 'hips', 'spine'), ('Spine', 'Hips', 'spine', 'chest'), ('Chest', 'Spine', 'chest', 'neck'), ('Neck', 'Chest', 'neck', 'head'), ('Head', 'Neck', 'head', 'topo'),
  ('LeftArm', 'Chest', 'LA', 'LF'), ('LeftForeArm', 'LeftArm', 'LF', 'LH'), ('LeftHand', 'LeftForeArm', 'LH', 'LX'),
  ('RightArm', 'Chest', 'RA', 'RF'), ('RightForeArm', 'RightArm', 'RF', 'RH'), ('RightHand', 'RightForeArm', 'RH', 'RX'),
  ('LeftUpLeg', 'Hips', 'LL', 'LK'), ('LeftLeg', 'LeftUpLeg', 'LK', 'LT'), ('LeftFoot', 'LeftLeg', 'LT', None),
  ('RightUpLeg', 'Hips', 'RL', 'RK'), ('RightLeg', 'RightUpLeg', 'RK', 'RT'), ('RightFoot', 'RightLeg', 'RT', None)]
ad = bpy.data.armatures.new('Esqueleto'); ao = bpy.data.objects.new('Esqueleto', ad); sc.collection.objects.link(ao); bpy.context.view_layer.objects.active = ao
bpy.ops.object.mode_set(mode='EDIT'); seg = {}
for n, pai, a, b in B:
    e = ad.edit_bones.new(n); e.head = P[a]; e.tail = P[b] if b else P[a] + Vector((0, -.09, -.045)); seg[n] = (np.array(e.head), np.array(e.tail))
    if pai: e.parent = ad.edit_bones[pai]
bpy.ops.object.mode_set(mode='OBJECT')
# ---- pesos: distância até cada osso, com regras por região, e alisamento pela malha (costuras soldadas)
u, inv = np.unique(np.round(v, 5), axis=0, return_inverse=True); inv = inv.ravel(); n = len(u); N = [b[0] for b in B]; D = np.zeros((n, len(N)))
for i, k in enumerate(N):
    a, b = seg[k]; t = np.clip(((u - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1); D[:, i] = np.linalg.norm(u - (a + t[:, None] * (b - a)), axis=1)
x, y, z = u.T; I = {k: i for i, k in enumerate(N)}
raio = dict(Hips=.10, Spine=.13, Chest=.14, Neck=.05, Head=.10, LeftArm=.055, RightArm=.055, LeftForeArm=.042, RightForeArm=.042, LeftHand=.035, RightHand=.035)
D = np.maximum(D / np.array([raio.get(k, .05) for k in N]), 1e-3)
def so(mask, permitidos):
    for i, k in enumerate(N):
        if k not in permitidos: D[mask, i] = 1e3
tronco = ['Hips', 'Spine', 'Chest', 'Neck']
# lança: rígida na mão direita
eixo = np.stack([np.interp(z, [0, .5, 1], [-.24, -.285, -.30])], 1)[:, 0]
baixo = v[(v[:, 2] < .3) & (v[:, 0] < -.2)]; cima = v[(v[:, 2] > .72) & (v[:, 0] < -.2)]
pa, pb = np.median(baixo, 0), np.median(cima, 0); eixo = pa + (pb - pa) * ((z - pa[2]) / (pb[2] - pa[2]))[:, None]
lanca = (np.hypot(x - eixo[:, 0], y - eixo[:, 1]) < .024) | ((z > .62) & (x < -.19) & (y < -.05)) | ((z < .38) & (x < -.17) & (np.hypot(x - eixo[:, 0], y - eixo[:, 1]) < .04))
cab = (z > .60) & (np.abs(x) < .115) & ~lanca
barba = (z > .555) & (np.abs(x - .005) < .1) & (y < -.075) & ~lanca
so(cab | barba, ['Head']); 
pesc = (z > .575) & (z <= .60) & (np.abs(x) < .09) & ~barba; so(pesc, ['Neck', 'Chest', 'Head'])
dirb = (x < -.118) & (z > .33) & ~lanca & ~cab; esqb = (x > .142) & (z > .2) & ~cab
so(dirb, ['RightArm', 'RightForeArm', 'RightHand', 'Chest']); so(esqb, ['LeftArm', 'LeftForeArm', 'LeftHand', 'Chest'])
meio_ = ~(lanca | cab | barba | pesc | dirb | esqb)
so(meio_ & (z > .30), tronco); saia = meio_ & (z <= .30) & (z > .235)
so(saia, ['Hips', 'LeftUpLeg', 'RightUpLeg']); D[saia, I['Hips']] *= .55
pe = meio_ & (z <= .235); so(pe & (x > .008), ['LeftUpLeg', 'LeftLeg', 'LeftFoot', 'Hips']); so(pe & (x <= .008), ['RightUpLeg', 'RightLeg', 'RightFoot', 'Hips']); D[pe, I['Hips']] *= 2.2
so(lanca, ['RightHand']); W = 1 / D ** 4; W[D > 500] = 0; W /= W.sum(1, keepdims=True)
F = inv[f]; e = np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); e = np.vstack([e, e[:, ::-1]]); e = np.unique(e, axis=0); gr = np.maximum(np.bincount(e[:, 0], minlength=n), 1)[:, None]
media = lambda M: np.stack([np.bincount(e[:, 0], M[e[:, 1], i], n) for i in range(M.shape[1])], 1) / gr
fixo = lanca | cab
for _ in range(10): W2 = .5 * W + .5 * media(W); W2[fixo] = W[fixo]; W = W2 / W2.sum(1, keepdims=True)
o4 = np.argsort(-W, 1)[:, 4:]; np.put_along_axis(W, o4, 0, 1); W /= W.sum(1, keepdims=True)
# ---- malha
me = bpy.data.meshes.new('Golias'); me.from_pydata(v.tolist(), [], f.tolist()); ul = me.uv_layers.new(name='UVMap'); ul.data.foreach_set('uv', np.stack([uv[f.ravel(), 0], 1 - uv[f.ravel(), 1]], 1).ravel())
g = bpy.data.objects.new('Golias', me); sc.collection.objects.link(g); me.polygons.foreach_set('use_smooth', np.ones(len(f), bool))
import collections
no = np.zeros((n, 3)); tri = u[F]; fn = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]); [np.add.at(no, F[:, i], fn) for i in range(3)]; no /= np.linalg.norm(no, axis=1, keepdims=True) + 1e-12; me.normals_split_custom_set_from_vertices(no[inv].tolist())
for i, k in enumerate(N):
    vg = g.vertex_groups.new(name=k); w = W[inv, i]
    for q in np.nonzero(w > .004)[0]: vg.add([int(q)], float(w[q]), 'REPLACE')
g.parent = ao; mo = g.modifiers.new('a', 'ARMATURE'); mo.object = ao
mt = bpy.data.materials.new('Golias'); mt.use_nodes = True; nt = mt.node_tree; bs = nt.nodes['Principled BSDF']; bs.inputs['Roughness'].default_value = .72; bs.inputs['Metallic'].default_value = 0
im = bpy.data.images.load(os.path.abspath(sys.argv[2])); im.scale(2048, 2048); tn = nt.nodes.new('ShaderNodeTexImage'); tn.image = im; nt.links.new(tn.outputs[0], bs.inputs['Base Color']); me.materials.append(mt)
# ---- animações: giros em graus nos eixos do MUNDO (x = frente/trás, y = tombar de lado, z = girar)
pb = ao.pose.bones
for q in pb: q.rotation_mode = 'QUATERNION'
def gira(k, rx=0, ry=0, rz=0):
    R = ad.bones[k].matrix_local.to_3x3(); M = Euler([math.radians(a) for a in (rx, ry, rz)], 'XYZ').to_matrix(); return (R.inverted() @ M @ R).to_quaternion()
def clipe(nome, quadros):
    ac = bpy.data.actions.new(nome); ao.animation_data_create(); ao.animation_data.action = ac
    usados = sorted({k for _, p in quadros for k in p if k != 'pos'})
    for t, p in quadros:
        for k in usados: pb[k].rotation_quaternion = gira(k, *p.get(k, (0, 0, 0))); pb[k].keyframe_insert('rotation_quaternion', frame=t)
        pb['Hips'].location = ad.bones['Hips'].matrix_local.to_3x3().inverted() @ Vector(p.get('pos', (0, 0, 0))); pb['Hips'].keyframe_insert('location', frame=t)
    tr = ao.animation_data.nla_tracks.new(); tr.name = nome; tr.strips.new(nome, 0, ac).name = nome; tr.mute = True; ao.animation_data.action = None
    for q in pb: q.rotation_quaternion = (1, 0, 0, 0); q.location = (0, 0, 0)
r = dict(Spine=(1, 0, 0), Chest=(-1, 0, 0))
a = dict(Spine=(1, 1.5, 2), Chest=(2.5, 1, 2), Head=(-2, -2, -5), LeftArm=(3, -5, 0), LeftForeArm=(-6, 0, 0), RightArm=(2, 2, 0), LeftUpLeg=(-1, 0, 0), LeftLeg=(1, 0, 0), pos=(.006, 0, -.004))
b = dict(Spine=(-1, -1.5, -2), Chest=(-2, -1, -2), Head=(2, 2, 6), LeftArm=(-3, 2, 0), LeftForeArm=(-1, 0, 0), RightArm=(-2, 0, 0), pos=(-.006, 0, 0))
clipe('Idle', [(0, a), (30, b), (60, a)])
arma = dict(Hips=(0, 0, -10), Spine=(-7, 0, -12), Chest=(-9, 0, -14), Head=(6, 0, 24), RightArm=(-62, 22, -10), RightForeArm=(-28, 0, 0), RightHand=(38, 0, 0), LeftArm=(-38, -16, 0), LeftForeArm=(-22, 0, 0), pos=(0, .02, -.006))
solta = dict(Hips=(0, 0, 12), Spine=(12, 0, 14), Chest=(15, 0, 16), Head=(-12, 0, -26), RightArm=(-48, 0, 14), RightForeArm=(12, 0, 0), RightHand=(56, 0, 0), LeftArm=(30, -14, 0), LeftForeArm=(-12, 0, 0), RightUpLeg=(-6, 0, 0), pos=(0, -.03, -.006))
clipe('Throw', [(0, a), (12, arma), (22, arma), (27, solta), (33, solta), (48, a)])
def risada(s): return dict(Spine=(-9 - 2 * s, 0, 0), Chest=(-9 - 4 * s, 0, 0), Neck=(2, 0, 0), Head=(8 - 5 * s, 0, 0), LeftArm=(-10 - 5 * s, -14, 0), LeftForeArm=(-48, 0, 24), RightArm=(-3 * s, 3, 0), pos=(0, .004, .005 * s))
clipe('Laugh', [(0, a)] + [(8 + i * 5, risada(i % 2)) for i in range(9)] + [(60, a)])
zonzo = lambda s: dict(Spine=(-10, 7 * s, 4 * s), Chest=(-12, 7 * s, 0), Head=(-4, 16 * s, 0), LeftArm=(-30, -48, 0), LeftForeArm=(-20, 0, 0), RightArm=(-12, 24, 0), LeftUpLeg=(-5, 0, 0), RightUpLeg=(4, 0, 0), pos=(.012 * s, .02, -.004))
clipe('Hit', [(0, a), (4, zonzo(0)), (13, zonzo(1)), (23, zonzo(-1)), (33, zonzo(.6)), (42, dict(zonzo(0), Head=(12, 0, 0), Spine=(6, 0, 0), Chest=(8, 0, 0)))])
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.export_scene.gltf(filepath=os.path.abspath(sys.argv[3]), export_format='GLB', export_animation_mode='NLA_TRACKS', export_image_format='JPEG', export_image_quality=82, export_optimize_animation_size=True, export_yup=True)
print('exportado', os.path.getsize(sys.argv[3]) // 1024, 'KB')
if len(sys.argv) > 4:
    s = sc; s.render.engine = 'CYCLES'; s.cycles.samples = 10; s.cycles.use_denoising = True; s.world = bpy.data.worlds.new('w'); s.world.use_nodes = True; s.world.node_tree.nodes['Background'].inputs[0].default_value = (.75, .8, .9, 1); s.view_settings.view_transform = 'Standard'
    L = bpy.data.objects.new('sol', bpy.data.lights.new('sol', 'SUN')); L.data.energy = 2; L.rotation_euler = (.8, 0, -.5); s.collection.objects.link(L); c = bpy.data.objects.new('c', bpy.data.cameras.new('c')); s.collection.objects.link(c); s.camera = c; c.data.lens = 60
    al = Vector((-.02, 0, .5)); ang = math.radians(float(sys.argv[5]) if len(sys.argv) > 5 else 25); c.location = al + Vector((math.sin(ang) * 2.7, -math.cos(ang) * 2.7, .15)); c.rotation_euler = (al - c.location).to_track_quat('-Z', 'Y').to_euler(); s.render.resolution_x, s.render.resolution_y = 300, 360
    for nm, q in [('Idle', 0), ('Idle', 30), ('Throw', 16), ('Throw', 29), ('Laugh', 13), ('Hit', 13), ('Hit', 23)]:
        for t in ao.animation_data.nla_tracks: t.mute = t.name != nm
        s.frame_set(q); s.render.filepath = os.path.abspath(sys.argv[4]) + f'_{nm}{q}.png'; bpy.ops.render.render(write_still=True)
