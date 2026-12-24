"""Ovelha do rebanho do Davi.

Parte da ovelha animada do pacote Farm Animals (Quaternius, CC0): malha, esqueleto e
animações são do pacote. Aqui ela ganha acabamento: malha suave, lã em caracóis, cabeça um
pouco maior, olhos, topete e rabinho, e uma animação de pastar no mesmo esqueleto.

Uso (módulo bpy): python -I montar_ovelha.py -- Sheep.blend ovelha.glb [altura_m]
"""
import math
import sys

import bpy
from mathutils import Matrix, Vector, noise
from mathutils.bvhtree import BVHTree

a = sys.argv[sys.argv.index('--') + 1:]
SRC, OUT = a[0], a[1]
HEIGHT = float(a[2]) if len(a) > 2 else 1.02
KEEP = {'Idle', 'Walk', 'Run'}


def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return Vector([v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c])


WOOL_HI, WOOL_LO = lin('#fbf3e2'), lin('#c9b394')
FACE, MUZZLE, HOOF = lin('#5a4033'), lin('#8d6a56'), lin('#33251f')

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
with bpy.data.libraries.load(SRC, link=False) as (src, dst):
    dst.objects = list(src.objects)
    dst.actions = list(src.actions)
for o in list(dst.objects):
    if o.type in ('ARMATURE', 'MESH'):
        scene.collection.objects.link(o)
    else:
        bpy.data.objects.remove(o)
arm = next(o for o in scene.objects if o.type == 'ARMATURE')
body = next(o for o in scene.objects if o.type == 'MESH')
arm.data.pose_position = 'REST'


def only(o):
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.context.view_layer.objects.active = o


only(body)
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
body.modifiers.clear()
while body.data.color_attributes:
    body.data.color_attributes.remove(body.data.color_attributes[0])

# separa lã (material 0) e pele (material 1)
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.normals_make_consistent(inside=False)
bpy.ops.mesh.separate(type='MATERIAL')
bpy.ops.object.mode_set(mode='OBJECT')
parts = [o for o in scene.objects if o.type == 'MESH']
wool = next(o for o in parts if o.data.materials[0].name.startswith('White'))
skin = next(o for o in parts if o is not wool)


def subdiv(o, n):
    only(o)
    m = o.modifiers.new('s', 'SUBSURF')
    m.levels = n
    bpy.ops.object.modifier_apply(modifier='s')


def paint(o, fn):
    at = o.data.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
    for v in o.data.vertices:
        at.data[v.index].color = (*fn(v), 1)
    o.data.color_attributes.active_color = at


def curls(p, freq=1.9):
    """0 no vão entre os caracóis, 1 no topo de cada um."""
    best = 0.0
    for off in (0.0, 7.31, 19.77):  # três camadas de caracóis, para não sobrar lombo liso
        d = noise.voronoi(p * freq + Vector((off, off * 0.6, -off)))[0][0]
        best = max(best, 1 - (d / 0.62) ** 2)
    return best


subdiv(wool, 1)
subdiv(skin, 1)


def even_mesh(o, voxel):
    """Refaz a malha com quadradinhos iguais (senão os caracóis saem rasgados) e devolve os pesos dos ossos."""
    ref = o.copy()
    ref.data = o.data.copy()
    scene.collection.objects.link(ref)
    only(o)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.remove_doubles(threshold=0.001)
    bpy.ops.mesh.fill_holes(sides=0)
    bpy.ops.object.mode_set(mode='OBJECT')
    o.data.remesh_voxel_size = voxel
    o.data.remesh_voxel_adaptivity = 0
    bpy.ops.object.voxel_remesh()
    m = o.modifiers.new('sm', 'SMOOTH')
    m.factor, m.iterations = 0.5, 4
    bpy.ops.object.modifier_apply(modifier='sm')
    o.vertex_groups.clear()
    for g in ref.vertex_groups:
        o.vertex_groups.new(name=g.name)
    m = o.modifiers.new('dt', 'DATA_TRANSFER')
    m.object = ref
    m.use_vert_data = True
    m.data_types_verts = {'VGROUP_WEIGHTS'}
    m.vert_mapping = 'POLYINTERP_NEAREST'
    m.layers_vgroup_select_src = 'ALL'
    m.layers_vgroup_select_dst = 'NAME'
    bpy.ops.object.modifier_apply(modifier='dt')
    bpy.data.objects.remove(ref)


even_mesh(wool, 0.15)

# cabeça maior (o que manda é o peso do osso da cabeça)
hg = skin.vertex_groups['Head'].index
neck = Vector((-0.03, -2.0, 3.75))


def grow_head(o, k):
    gi = o.vertex_groups['Head'].index
    for v in o.data.vertices:
        w = sum(g.weight for g in v.groups if g.group == gi)
        if w > 0:
            v.co = v.co.lerp(neck + Vector([d * f for d, f in zip(v.co - neck, k)]), w)


grow_head(skin, Vector((1.38, 1.12, 1.30)))
grow_head(wool, Vector((1.2, 1.1, 1.2)))

# lã em caracóis, mais gorda no lombo e fina onde vira perna
wool.data.update()
norm = [v.normal.copy() for v in wool.data.vertices]
lump = {}
for v, n in zip(wool.data.vertices, norm):
    c = curls(v.co)
    k = min(1.0, max(0.25, (v.co.z - 0.9) / 1.1))
    lump[v.index] = c
    v.co += n * k * (0.06 + 0.30 * c)
paint(wool, lambda v: WOOL_LO.lerp(WOOL_HI, min(1, max(0, -0.25 + lump[v.index] * 1.35))))

head = [v for v in skin.data.vertices if any(g.group == hg and g.weight > 0.5 for g in v.groups)]
lo = Vector([min(v.co[i] for v in head) for i in range(3)])
hi = Vector([max(v.co[i] for v in head) for i in range(3)])
print('LA', len(wool.data.vertices), 'CABECA', lo, hi)
hset = {v.index for v in head}


def skin_color(v):
    if v.index in hset:
        t = min(1, max(0, (lo.y + 0.75 - v.co.y) / 0.5))
        return FACE.lerp(MUZZLE, t)
    return HOOF.lerp(FACE, min(1, max(0, (v.co.z - 0.25) / 0.4)))


paint(skin, skin_color)


def blob(name, center, scale, bone, color, seg=12, lumpy=0.0, sub=None):
    if sub:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1)
    else:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=max(5, seg // 2 + 1), radius=1)
    o = bpy.context.object
    o.name = name
    o.data.transform(Matrix.Translation(center) @ Matrix.Diagonal((*scale, 1)))
    o.data.update()
    cs = {}
    ns = [v.normal.copy() for v in o.data.vertices]
    for v, n in zip(o.data.vertices, ns):
        cs[v.index] = curls(v.co, 2.4)
        if lumpy:
            v.co += n * lumpy * cs[v.index]
    if lumpy:
        paint(o, lambda v: WOOL_LO.lerp(WOOL_HI, min(1, 0.2 + cs[v.index] * 1.1)))
    else:
        paint(o, lambda v: color)
    o.vertex_groups.new(name=bone).add(list(range(len(o.data.vertices))), 1, 'REPLACE')
    return o


# olhos na superfície da cabeça
tree = BVHTree.FromPolygons([v.co for v in skin.data.vertices], [p.vertices for p in skin.data.polygons])
cx = (lo.x + hi.x) / 2
extra = []
L = hi.y - lo.y
for s in (-1, 1):
    org = Vector((cx, lo.y + L * 0.50, lo.z + (hi.z - lo.z) * 0.60))
    d = Vector((s * 1.0, -0.42, 0.28)).normalized()
    hit = tree.ray_cast(org + d * 3, -d)[0] or org + d * 0.5
    extra.append(blob('olho', hit - d * 0.05, (0.165, 0.165, 0.195), 'Head', lin('#fffdf8')))
    look = Vector((s * 0.80, -0.60, 0.05)).normalized()
    extra.append(blob('iris', hit - d * 0.05 + look * 0.062, (0.138, 0.138, 0.165), 'Head', lin('#1c120d'), 10))
    extra.append(blob('brilho', hit - d * 0.05 + look * 0.172 + Vector((0, -0.01, 0.075)), (0.04, 0.04, 0.04), 'Head', lin('#ffffff'), 6))
for s in (-1, 1):  # pálpebra: tira o olhar assustado
    e = extra[0 if s < 0 else 3]
    c = sum((v.co for v in e.data.vertices), Vector()) / len(e.data.vertices)
    extra.append(blob('palpebra', c + Vector((0, 0.045, 0.125)), (0.178, 0.17, 0.125), 'Head', FACE))
extra.append(blob('topete', Vector((cx, hi.y - L * 0.30, hi.z - 0.02)), (0.40, 0.42, 0.27), 'Head', None, lumpy=0.16, sub=3))
extra.append(blob('rabo', Vector((-0.03, 2.62, 2.75)), (0.24, 0.26, 0.36), 'Back', None, lumpy=0.14, sub=3))

only(wool)
for o in [skin, *extra]:
    o.select_set(True)
bpy.ops.object.join()
ob = wool
ob.name = ob.data.name = 'ovelha'
for p in ob.data.polygons:
    p.use_smooth = True
    p.material_index = 0
mat = bpy.data.materials.new('ovelha')
mat.use_nodes = True
nt = mat.node_tree
bsdf = nt.nodes['Principled BSDF']
bsdf.inputs['Roughness'].default_value = 0.95
vc = nt.nodes.new('ShaderNodeVertexColor')
vc.layer_name = 'Color'
nt.links.new(vc.outputs[0], bsdf.inputs['Base Color'])
ob.data.materials.clear()
ob.data.materials.append(mat)
ob.parent = arm
ob.modifiers.new('Armature', 'ARMATURE').object = arm

# animação de pastar: abaixa pescoço e cabeça e belisca o capim
arm.data.pose_position = 'POSE'
ad = arm.animation_data
for t in list(ad.nla_tracks):
    ad.nla_tracks.remove(t)
for act in list(bpy.data.actions):
    if act.name not in KEEP:
        bpy.data.actions.remove(act)
# no pacote, o andar só ocupa a primeira metade (o resto é a ovelha parada)
for layer in bpy.data.actions['Walk'].layers:
    for strip in layer.strips:
        for bag in strip.channelbags:
            for fc in bag.fcurves:
                end = fc.evaluate(32)
                for k in reversed([i for i, k in enumerate(fc.keyframe_points) if k.co.x > 31.5]):
                    fc.keyframe_points.remove(fc.keyframe_points[k])
                fc.keyframe_points.insert(32, end)
graze = bpy.data.actions.new('Graze')
ad.action = graze
for pb in arm.pose.bones:
    pb.matrix_basis = Matrix.Identity(4)
    pb.rotation_mode = 'QUATERNION'
    for f in (0, 72):
        pb.keyframe_insert('location', frame=f)
        pb.keyframe_insert('rotation_quaternion', frame=f)
        pb.keyframe_insert('scale', frame=f)


def bend(name, deg, frame, yaw=0.0):
    pb = arm.pose.bones[name]
    m = pb.bone.matrix_local.to_3x3()
    r = Matrix.Rotation(math.radians(yaw), 3, 'Z') @ Matrix.Rotation(math.radians(deg), 3, 'X')
    pb.rotation_quaternion = (m.inverted() @ r @ m).to_quaternion()
    pb.keyframe_insert('rotation_quaternion', frame=frame)


for f, k, y in ((0, 0, 0), (9, 5, 2), (18, -2, 4), (27, 5, 5), (36, 0, 3), (45, 5, 0), (54, -2, -3), (63, 4, -3), (72, 0, 0)):
    bend('Shoulders', 24, f)
    bend('Neck', 56, f, y * 0.5)
    bend('Head', -8 + k, f, y)

# tamanho final em metros
bpy.context.view_layer.update()
top = max(v.co.z for v in ob.data.vertices)
arm.scale = [HEIGHT / top] * 3
arm.name = 'rebanho'
ad.action = bpy.data.actions['Idle']
print('TRIS', sum(len(p.vertices) - 2 for p in ob.data.polygons), 'ACOES', [x.name for x in bpy.data.actions])
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_animation_mode='ACTIONS', export_force_sampling=True,
                          export_optimize_animation_size=True, export_vertex_color='ACTIVE', export_normals=True, export_yup=True)
