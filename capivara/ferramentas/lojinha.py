"""Fachadinha da loja de roupas (ícone do botão): toldo listrado, vitrine com manequim, porta e placa.
uso: blender-python -I lojinha.py saida.png [lado amostras]"""
import sys, math, bpy, bmesh
from mathutils import Vector
saida = sys.argv[1]; lado = int(sys.argv[2]) if len(sys.argv) > 2 else 320; am = int(sys.argv[3]) if len(sys.argv) > 3 else 120
bpy.ops.wm.read_factory_settings(use_empty=True); cena = bpy.context.scene; col = bpy.context.collection
def cor(h): return tuple(((int(h[i:i + 2], 16) / 255) ** 2.2) for i in (0, 2, 4)) + (1,)
def mat(h, r=.6, m=0., emite=0., vidro=False):
    k = bpy.data.materials.new(h); k.use_nodes = True; b = k.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = cor(h); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = m
    if emite: b.inputs['Emission Color'].default_value = cor(h); b.inputs['Emission Strength'].default_value = emite
    if vidro: b.inputs['Alpha'].default_value = .07; b.inputs['Coat Weight'].default_value = 1
    return k
def objeto(me, m, p=(0, 0, 0), chanfro=0., suave=True, sub=0):
    o = bpy.data.objects.new('o', me); o.location = p; me.materials.append(m); col.objects.link(o)
    if chanfro: q = o.modifiers.new('b', 'BEVEL'); q.width = chanfro; q.segments = 4; q.limit_method = 'ANGLE'
    if sub: q = o.modifiers.new('s', 'SUBSURF'); q.levels = q.render_levels = sub
    if suave: me.shade_smooth()
    if chanfro: o.modifiers.new('n', 'WEIGHTED_NORMAL')
    return o
def caixa(w, d, h, x, y, z, m, c=.05):
    me = bpy.data.meshes.new('c'); b = bmesh.new(); bmesh.ops.create_cube(b, size=1); bmesh.ops.scale(b, vec=(w, d, h), verts=b.verts); b.to_mesh(me); return objeto(me, m, (x, y, z + h / 2), min(c, w / 2.2, d / 2.2, h / 2.2))
def bola(r, x, y, z, m, e=(1, 1, 1)):
    me = bpy.data.meshes.new('b'); b = bmesh.new(); bmesh.ops.create_uvsphere(b, u_segments=32, v_segments=20, radius=r); bmesh.ops.scale(b, vec=e, verts=b.verts); b.to_mesh(me); return objeto(me, m, (x, y, z))
def torno(perfil, x, y, z, m, e=(1, 1, 1), n=48):
    v, f = [], []
    for r, h in perfil: v += [(r * math.cos(a * 2 * math.pi / n) * e[0], r * math.sin(a * 2 * math.pi / n) * e[1], h * e[2]) for a in range(n)]
    for i in range(len(perfil) - 1): f += [[i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j] for j in range(n)]
    me = bpy.data.meshes.new('t'); me.from_pydata(v, [], f); return objeto(me, m, (x, y, z))
CREME, PAREDE, CORAL, PORTA, VIDRO, OURO, DENTRO = mat('fff0d6'), mat('f2a084'), mat('e2463f', .6), mat('2b8f8b', .45), mat('d8f3ff', .05, vidro=True), mat('eeb03c', .3, .7), mat('ffd9a0', .8, emite=.55)
PEDRA, VERDE, ROSA, AZUL, MADEIRA = mat('e9d6bd'), mat('6fae52', .8), mat('ea5486'), mat('3f97d6'), mat('b5763f', .55)
caixa(3.7, 3.0, .16, 0, .1, -.16, PEDRA, .07); caixa(1.05, .5, .1, .85, -1.52, -.02, CREME, .04)
# paredes com buracos de vitrine e porta (montadas em pedaços)
F = -1.0
caixa(3.1, 1.9, 2.45, 0, .3, 0, DENTRO, .02)
for w, h, x, z in ((.26, 2.6, -1.52, 0), (.2, 2.6, .28, 0), (.26, 2.6, 1.52, 0), (3.3, .85, 0, 1.75), (1.6, .42, -.62, 0)): caixa(w, .34, h, x, F + .12, z, PAREDE, .04)
for l in (-1, 1): caixa(.2, 2.0, 2.6, 1.56 * l, .3, 0, PAREDE, .05)
caixa(3.3, .2, 2.6, 0, 1.3, 0, PAREDE, .04)
caixa(3.56, 2.6, .2, 0, .12, 2.56, CREME, .07); caixa(3.3, 2.3, .16, 0, .16, 2.74, CORAL, .06)
# vitrine
for w, h, x, z in ((.1, 1.36, -1.36, .4), (.1, 1.36, .14, .4), (1.6, .1, -.61, .4), (1.6, .1, -.61, 1.7)): caixa(w, .2, h, x, F - .08, z, CREME, .03)
caixa(1.5, .03, 1.3, -.61, F - .02, .45, VIDRO, .01); caixa(1.76, .4, .1, -.61, F - .14, .32, CREME, .04)
# manequins: vestido e camiseta
torno([(.0, 0), (.36, .0), (.34, .06), (.2, .40), (.15, .50), (.2, .62), (.2, .72), (.08, .80), (.055, .86), (0, .87)], -.95, F + .28, .48, ROSA); bola(.1, -.95, F + .26, 1.42, CREME); 
torno([(0, 0), (.2, .0), (.22, .2), (.24, .4), (.2, .5), (.08, .55), (.055, .6), (0, .6)], -.28, F + .28, .72, AZUL)
for l in (-1, 1): o = bola(.1, -.28 + .24 * l, F + .28, 1.13, AZUL, (1.5, 1, 1)); o.rotation_euler = (0, .6 * l, 0)
bola(.1, -.28, F + .26, 1.42, CREME); torno([(.03, 0), (.03, .3)], -.28, F + .28, .45, MADEIRA)
# porta
caixa(.92, .16, 1.72, .87, F - .04, 0, CREME, .04); caixa(.76, .16, 1.62, .87, F - .1, 0.02, PORTA, .04); caixa(.5, .06, .84, .87, F - .18, .58, VIDRO, .02); caixa(.5, .05, .84, .87, F - .165, .58, mat('bfe6f2', .1), .02); bola(.06, .60, F - .24, .74, OURO)
# toldo com ondinhas
n = 9; W = 3.5
for i in range(n):
    x0 = -W / 2 + W * i / n; w = W / n; v, f = [], []; S, U = 14, 8
    for a in range(S + 1):
        t = a / S; y = F - .12 - .92 * math.sin(t * 1.25) / math.sin(1.25); z = 2.42 - .62 * (1 - math.cos(t * 1.25)) / (1 - math.cos(1.25)) * .9 - .06 * t
        for u in range(U + 1): v.append((x0 + w * u / U, y, z + .035 * math.sin(math.pi * u / U)))
    y, z = v[-1][1], 2.42 - .62 * .9 - .06
    for a in range(1, 7):
        q = a / 6
        for u in range(U + 1): k = math.sin(math.pi * u / U); v.append((x0 + w * u / U, y - .012, z - (.10 + .12 * k ** .7) * q + .035 * k * (1 - q)))
    L = S + 6
    f = [[a * (U + 1) + u, a * (U + 1) + u + 1, (a + 1) * (U + 1) + u + 1, (a + 1) * (U + 1) + u] for a in range(L) for u in range(U)]
    me = bpy.data.meshes.new('t'); me.from_pydata(v, [], f); o = objeto(me, CORAL if i % 2 == 0 else CREME); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .045
# placa com cabide em cima
o = caixa(1.9, .22, .92, 0, -.72, 2.86, CREME, .1); caixa(1.7, .1, .74, 0, -.82, 2.95, CORAL, .08)
cu = bpy.data.curves.new('h', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .05; cu.bevel_resolution = 6; sp = cu.splines.new('POLY'); P = [(-.52, 3.12), (0, 3.42), (.52, 3.12)]; sp.points.add(2); sp.use_cyclic_u = True
for q, (x, z) in zip(sp.points, P): q.co = (x, -.9, z, 1)
g = cu.splines.new('BEZIER'); G = [(0, 3.42), (0, 3.49), (.085, 3.55), (0, 3.62), (-.07, 3.57)]; g.bezier_points.add(4)
for q, (x, z) in zip(g.bezier_points, G): q.co = (x, -.9, z); q.handle_left_type = q.handle_right_type = 'AUTO'
o = bpy.data.objects.new('h', cu); cu.materials.append(CREME); col.objects.link(o); o.location.z = -.02
# vasinhos
for x in (-1.62, 1.62):
    torno([(0, 0), (.17, 0), (.22, .3), (.24, .32), (.24, .38), (0, .38)], x, F - .42, 0, MADEIRA); bola(.28, x, F - .42, .58, VERDE); bola(.2, x, F - .42, .92, VERDE)
w = bpy.data.worlds.new('w'); cena.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.95, .97, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
def luz(p, tam, forca, c=(1, 1, 1)):
    l = bpy.data.lights.new('l', 'AREA'); l.size = tam; l.energy = forca; l.color = c; o = bpy.data.objects.new('l', l); o.location = p; o.rotation_euler = (Vector((0, 0, 1)) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); col.objects.link(o)
luz((-4, -6, 7), 3, 620, (1, .95, .88)); luz((5, -4, 3), 3, 130)
l = bpy.data.lights.new('d', 'POINT'); l.energy = 26; l.shadow_soft_size = .15; l.color = (1, .9, .75); o = bpy.data.objects.new('d', l); o.location = (-.6, F - .55, 1.75); col.objects.link(o)
c = bpy.data.cameras.new('c'); c.lens = 84; co = bpy.data.objects.new('c', c); co.location = (-3.4, -11.2, 4.1); co.rotation_euler = (Vector((.14, -.25, 1.72)) - co.location).to_track_quat('-Z', 'Y').to_euler(); col.objects.link(co); cena.camera = co
r = cena.render; r.engine = 'CYCLES'; r.film_transparent = True; cena.cycles.samples = am; cena.cycles.use_denoising = False; cena.view_settings.view_transform = 'Standard'; r.resolution_x = r.resolution_y = lado; r.filepath = saida; r.image_settings.color_mode = 'RGBA'
bpy.ops.render.render(write_still=True)
