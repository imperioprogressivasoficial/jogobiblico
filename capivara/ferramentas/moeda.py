"""Moeda de ouro da Capibara: disco com borda serrilhada, relevo da carinha (frente) e da patinha (verso).
uso: blender-python -I moeda.py pasta_de_saida [so_icone]   -> icone.png e giro_00..N.png (fundo transparente)"""
import sys, math, bpy, numpy as np
from mathutils import Vector
fora = sys.argv[1]; so = len(sys.argv) > 2
QUADROS = 28

def liso(a, b, x):
    q = np.clip((x - a) / (b - a), 0, 1); return q * q * (3 - 2 * q)
def elipse(x, y, cx, cy, rx, ry, g=0.):
    c, s = math.cos(g), math.sin(g); u, v = (x - cx) * c + (y - cy) * s, -(x - cx) * s + (y - cy) * c
    k = np.hypot(u / rx, v / ry); return (k - 1) * min(rx, ry)
def caixa(x, y, cx, cy, w, h, r):
    a, b = np.abs(x - cx) - w + r, np.abs(y - cy) - h + r; return np.hypot(np.maximum(a, 0), np.maximum(b, 0)) + np.minimum(np.maximum(a, b), 0) - r
def junta(a, b, k=.05):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def almofada(d, alto, largo):  # de fora para dentro sobe redondo
    q = np.clip(-d / largo, 0, 1); return alto * np.sqrt(1 - (1 - q) ** 2)
def cara(x, y):
    d = junta(caixa(x, y, 0, .07, .46, .40, .30), elipse(x, y, 0, -.20, .50, .36), .12)
    for l in (-1, 1): d = junta(d, elipse(x, y, .39 * l, .47, .145, .15), .03)
    h = almofada(d, .085, .17)
    for l in (-1, 1): h -= .035 * liso(.02, -.05, elipse(x, y, .395 * l, .475, .085, .09))
    foc = elipse(x, y, 0, -.20, .335, .25); h += almofada(foc, .06, .14)
    for l in (-1, 1):
        h -= .075 * liso(.012, -.03, elipse(x, y, .27 * l, .135, .082, .10))
        h += .055 * liso(.01, -.02, elipse(x, y, .27 * l + .025, .17, .026, .028))
        h -= .05 * liso(.008, -.022, elipse(x, y, .10 * l, -.115, .042, .034, -.5 * l))
        arco = np.abs(np.hypot(x - .075 * l, y + .245) - .078) - .017; h -= .05 * liso(.008, -.012, np.where(y < -.245, arco, 9))
    h -= .045 * liso(.008, -.012, caixa(x, y, 0, -.215, .013, .04, .01))
    return h
def pata(x, y):
    d = junta(elipse(x, y, 0, -.20, .33, .27), elipse(x, y, 0, -.06, .22, .2), .1)
    h = almofada(d, .10, .17)
    for cx, cy, g in ((-.42, .10, .45), (-.16, .37, .12), (.16, .37, -.12), (.42, .10, -.45)): h += almofada(elipse(x, y, cx, cy, .118, .165, g), .09, .11)
    return h

bpy.ops.wm.read_factory_settings(use_empty=True)
cena = bpy.context.scene
def disco(desenho, frente):
    N, M = 300, 420; r = np.linspace(0, 1, N) ** .8; a = np.linspace(0, 2 * math.pi, M, endpoint=False)
    R, A = np.meshgrid(r, a, indexing='ij'); X, Y = R * np.cos(A) * .979, R * np.sin(A) * .979
    z = np.full_like(X, .10)
    z += .075 * liso(.80, .845, R) - .045 * liso(.955, 1.0, R) ** 2  # aro alto
    z -= .02 * liso(.77, .79, R) * liso(.815, .795, R)
    z += .03 * liso(.5, .9, np.cos(A * 40)) * liso(.875, .89, R) * liso(.935, .92, R)  # contas no aro
    z += desenho(X / 1.06, Y / 1.06 + (.02 if frente else -.03)) * 1.35 * (R < .8)
    v = np.stack([X if frente else -X, -z if frente else z, Y], -1).reshape(-1, 3)
    f = []
    for i in range(N - 1):
        for j in range(M):
            k = (j + 1) % M; q = [i * M + j, (i + 1) * M + j, (i + 1) * M + k, i * M + k]; f.append(q if i else q[1:3] + [0 if False else j])
    me = bpy.data.meshes.new('d'); me.from_pydata(v.tolist(), [], f); me.shade_smooth(); return me
def serrilha():
    M, K = 60 * 14, 9; ang = np.linspace(0, 2 * math.pi, M, endpoint=False); v = []
    for y in np.linspace(-.13, .13, K):
        b = 1 - (abs(y) / .13) ** 4 * .022
        r = (1.0 - .028 * (.5 - .5 * np.cos(ang * 60)) ** .6 * liso(.125, .10, np.array(abs(y)))) * b
        v += np.stack([r * np.cos(ang), np.full(M, y), r * np.sin(ang)], -1).tolist()
    f = [[i * M + j, i * M + (j + 1) % M, (i + 1) * M + (j + 1) % M, (i + 1) * M + j] for i in range(K - 1) for j in range(M)]
    me = bpy.data.meshes.new('s'); me.from_pydata(v, [], f); me.shade_smooth(); return me
ouro = bpy.data.materials.new('ouro'); ouro.use_nodes = True; nt = ouro.node_tree; b = nt.nodes['Principled BSDF']
b.inputs['Metallic'].default_value = 1; b.inputs['Roughness'].default_value = .2; b.inputs['Coat Weight'].default_value = .25
ao = nt.nodes.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .16; ao.samples = 8
rampa = nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(ao.outputs['AO'], rampa.inputs[0]); nt.links.new(rampa.outputs[0], b.inputs['Base Color'])
rampa.color_ramp.elements[0].position = .32; rampa.color_ramp.elements[0].color = (.36, .10, .008, 1); rampa.color_ramp.elements[1].position = .92; rampa.color_ramp.elements[1].color = (1, .62, .145, 1)
eixo = bpy.data.objects.new('eixo', None); bpy.context.collection.objects.link(eixo)
for me in (disco(cara, True), disco(pata, False), serrilha()):
    me.materials.append(ouro); o = bpy.data.objects.new('m', me); o.parent = eixo; bpy.context.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o; o.select_set(True)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
# estudio: ceu quente em degrade e caixas de luz para o metal refletir
w = bpy.data.worlds.new('w'); cena.world = w; w.use_nodes = True; n = w.node_tree
tc, sp, rp = n.nodes.new('ShaderNodeTexCoord'), n.nodes.new('ShaderNodeSeparateXYZ'), n.nodes.new('ShaderNodeValToRGB')
n.links.new(tc.outputs['Generated'], sp.inputs[0]); mp = n.nodes.new('ShaderNodeMapRange'); mp.inputs[1].default_value = -1; n.links.new(sp.outputs[2], mp.inputs[0]); n.links.new(mp.outputs[0], rp.inputs[0]); n.links.new(rp.outputs[0], n.nodes['Background'].inputs[0])
e = rp.color_ramp.elements; e[0].color = (.30, .13, .04, 1); e[1].color = (1, .95, .85, 1); m = e.new(.5); m.color = (.62, .42, .24, 1); m = e.new(.62); m.color = (.95, .85, .7, 1)
def luz(p, tam, forca, cor=(1, 1, 1)):
    l = bpy.data.lights.new('l', 'AREA'); l.size = tam; l.energy = forca; l.color = cor; o = bpy.data.objects.new('l', l); o.location = p; o.rotation_euler = (-Vector(p)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o)
luz((-3, -4, 4.6), 2.2, 300); luz((4, -3, 1.2), 1.2, 120, (1, .8, .55)); luz((.5, 3, 4), 2, 160)
c = bpy.data.cameras.new('c'); c.lens = 85; co = bpy.data.objects.new('c', c); co.location = (0, -7.4, .0); co.rotation_euler = (math.pi / 2, 0, 0); bpy.context.collection.objects.link(co); cena.camera = co
r = cena.render; r.engine = 'CYCLES'; r.film_transparent = True; cena.cycles.use_denoising = False; cena.view_settings.view_transform = 'Standard'; cena.view_settings.exposure = -.25
r.image_settings.color_mode = 'RGBA'
def bate(nome, giro, tomba, lado, amostras):
    eixo.rotation_mode = 'XYZ'; eixo.rotation_euler = (tomba, 0, giro); r.resolution_x = r.resolution_y = lado; cena.cycles.samples = amostras; r.filepath = f'{fora}/{nome}.png'; bpy.ops.render.render(write_still=True)
c.sensor_width = 36; co.location.y = -5.0
bate('icone', math.radians(24), math.radians(-7), 256, 140)
if so: bate('verso', math.radians(204), math.radians(-7), 256, 60); bate('lado', math.radians(70), math.radians(-7), 256, 60)
else:
    for i in range(QUADROS): bate(f'giro_{i:02d}', 2 * math.pi * i / QUADROS, math.radians(-7), 120, 90)
