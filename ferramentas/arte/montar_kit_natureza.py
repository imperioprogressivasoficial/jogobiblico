"""Monta o pacote de natureza do jogo (nature.glb) a partir do Stylized Nature MegaKit (Quaternius, CC0).

Uso: python montar_kit_natureza.py -- <pasta glTF> <nature.glb>

Feito para celular:
 - todas as texturas viram UMA imagem só (atlas), então o cenário inteiro usa um material;
 - cada peça sai em versão leve, e as árvores também em versão "_far" para o fundo;
 - folhas são cartões: na versão leve ficam menos cartões, um pouco maiores (a copa continua cheia);
 - a cor por vértice do pacote (que era peso de vento) é trocada por uma sombra suave de contato.
"""
import bpy, bmesh, os, sys
import numpy as np

SRC, OUT = sys.argv[sys.argv.index('--') + 1:][:2]
AW, AH, PAD = 1024, 2048, 6
# imagem -> (x, y, lado) dentro do atlas, com y a partir de baixo
SLOTS = {
    'Leaves_NormalTree_C': (0, 0, 512), 'Leaves_TwistedTree_C': (512, 0, 512),
    'Leaf_Pine_C': (0, 512, 512), 'Flowers': (512, 512, 512),
    'Rocks_Diffuse': (0, 1024, 512), 'Leaves': (512, 1024, 512),
    'Bark_NormalTree': (0, 1536, 256), 'Bark_TwistedTree': (256, 1536, 256),
    'Grass': (0, 1792, 256), 'PathRocks_Diffuse': (256, 1792, 256), 'Mushrooms': (512, 1536, 512),
}
# nome: (arquivo, triângulos do sólido, triângulos dos cartões de folha)
PICK = {
    'tree_a': ('CommonTree_1', 420, 760), 'tree_b': ('CommonTree_2', 420, 760),
    'tree_c': ('CommonTree_3', 380, 760), 'tree_d': ('CommonTree_4', 380, 700),
    'twisted_a': ('TwistedTree_1', 900, 1300), 'twisted_b': ('TwistedTree_3', 900, 1300),
    'pine_a': ('Pine_1', 200, 520), 'pine_b': ('Pine_3', 200, 462),
    'tree_a_far': ('CommonTree_1', 70, 230), 'tree_b_far': ('CommonTree_2', 80, 230),
    'tree_c_far': ('CommonTree_3', 70, 230), 'pine_a_far': ('Pine_1', 24, 230),
    'pine_b_far': ('Pine_3', 24, 230), 'twisted_a_far': ('TwistedTree_1', 130, 280),
    'bush_a': ('Bush_Common', 0, 330), 'bush_b': ('Bush_Common_Flowers', 0, 420),
    'rock_a': ('Rock_Medium_1', 180, 0), 'rock_b': ('Rock_Medium_2', 160, 0), 'rock_c': ('Rock_Medium_3', 200, 0),
    'grass_a': ('Grass_Common_Tall', 0, 110), 'grass_b': ('Grass_Wispy_Tall', 0, 130),
    'flower_a': ('Flower_3_Group', 0, 260), 'flower_b': ('Flower_4_Group', 0, 300),
    'fern': ('Fern_1', 0, 170), 'plant': ('Plant_1_Big', 0, 200), 'clover': ('Clover_1', 0, 130),
    'pebble': ('Pebble_Round_3', 60, 0), 'mushroom': ('Mushroom_Common', 260, 0),
}
SOLID = ('Bark', 'Rocks', 'PathRocks', 'Mushrooms')
rng = np.random.default_rng(7)

bpy.ops.wm.read_factory_settings(use_empty=True)

# ---------- atlas ----------
atlas = np.zeros((AH, AW, 4), np.float32)
for name, (x, y, s) in SLOTS.items():
    img = bpy.data.images.load(os.path.join(SRC, name + '.png'))
    inner = s - 2 * PAD
    img.scale(inner, inner)
    px = np.array(img.pixels[:], np.float32).reshape(inner, inner, 4)
    a = px[..., 3:]
    if a.min() < 0.5:
        # pinta o transparente com a cor média da folha: sem contorno escuro ao longe
        mean = (px[..., :3] * a).sum((0, 1)) / max(1e-6, a.sum())
        px[..., :3] = np.where(a > 0.35, px[..., :3], mean)
    if name == 'Bark_NormalTree' or name == 'Bark_TwistedTree':
        px[..., 3] = 1
    atlas[y:y + s, x:x + s] = np.pad(px, ((PAD, PAD), (PAD, PAD), (0, 0)), mode='edge')
aimg = bpy.data.images.new('natureza', AW, AH, alpha=True)
aimg.pixels = atlas.ravel()
aimg.filepath_raw = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'atlas.png')
aimg.file_format = 'PNG'
aimg.save()
mat = bpy.data.materials.new('Natureza')
mat.use_nodes = True
bsdf = next(n for n in mat.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
tex = mat.node_tree.nodes.new('ShaderNodeTexImage')
tex.image = aimg
mat.node_tree.links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])
bsdf.inputs['Metallic'].default_value = 0


def remap(uv, image, tile_v):
    x, y, s = SLOTS[image]
    uv = uv.copy()
    if tile_v:  # casca: o desenho repetia na vertical; aqui estica uma vez só
        uv[:, 1] /= max(1.0, uv[:, 1].max())
    uv = np.clip(uv, 0, 1)
    inner = s - 2 * PAD
    return np.stack([(x + PAD + uv[:, 0] * inner) / AW, (y + PAD + uv[:, 1] * inner) / AH], 1)


def corner_data(me):
    me.calc_loop_triangles()
    lt = np.array([t.loops[:] for t in me.loop_triangles]).reshape(-1)
    vi = np.array([l.vertex_index for l in me.loops])[lt]
    co = np.array([v.co[:] for v in me.vertices])[vi]
    nr = np.array([n.vector[:] for n in me.corner_normals])[lt]
    uv = np.array([d.uv[:] for d in me.uv_layers[0].data])[lt]
    mi = np.array([t.material_index for t in me.loop_triangles])
    return co.reshape(-1, 3, 3), nr.reshape(-1, 3, 3), uv.reshape(-1, 3, 2), mi, vi.reshape(-1, 3)


def islands(tri_v):
    parent = {}
    def find(a):
        while parent.setdefault(a, a) != a:
            parent[a] = parent[parent[a]]
            a = parent[a]
        return a
    for a, b, c in tri_v:
        parent[find(a)] = find(b)
        parent[find(b)] = find(c)
    roots = np.array([find(t[0]) for t in tri_v])
    return np.unique(roots, return_inverse=True)[1]


def thin_cards(co, nr, uv, tri_v, target):
    """Tira cartões de folha ao acaso e aumenta os que ficam para a copa não furar."""
    n = len(co)
    if n <= target:
        return co, nr, uv
    isl = islands(tri_v)
    count = isl.max() + 1
    order = rng.permutation(count)
    sizes = np.bincount(isl)
    keep, tot = [], 0
    for i in order:
        if tot + sizes[i] > target and keep:
            continue
        keep.append(i)
        tot += sizes[i]
    k = np.isin(isl, keep)
    grow = min(1.75, (n / max(1, tot)) ** 0.42)
    co = co[k].copy()
    ii = isl[k]
    for i in keep:
        s = ii == i
        c = co[s].mean((0, 1))
        base = co[s][..., 2].min()
        if base < 0.12:
            c = np.array([c[0], c[1], base])  # capim cresce a partir do chão
        co[s] = c + (co[s] - c) * grow
    return co, nr[k], uv[k]


for idx, (key, (name, solid_t, card_t)) in enumerate(PICK.items()):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(SRC, name + '.gltf'))
    new = [o for o in bpy.data.objects if o not in before]
    CO, NR, UV, solid_flags = [], [], [], []
    for o in [o for o in new if o.type == 'MESH']:
        me = o.data
        me.transform(o.matrix_world)
        for m_i, m in enumerate(me.materials):
            image = next(n.image.name.split('.')[0] for n in m.node_tree.nodes if n.type == 'TEX_IMAGE' and 'Normal.' not in n.image.name + '.' and not n.image.name.endswith('_Normal'))
            is_solid = m.name.startswith(SOLID)
            co, nr, uv, mi, vi = corner_data(me)
            s = mi == m_i
            co, nr, uv, vi = co[s], nr[s], uv[s], vi[s]
            if not len(co):
                continue
            if is_solid:
                # sólido (casca, pedra): simplifica a malha
                tmp = bpy.data.meshes.new('t')
                uniq, inv = np.unique(vi, return_inverse=True)
                vs = np.zeros((len(uniq), 3))
                vs[inv.reshape(-1)] = co.reshape(-1, 3)
                tmp.from_pydata(vs.tolist(), [], inv.reshape(-1, 3).tolist())
                layer = tmp.uv_layers.new()
                layer.data.foreach_set('uv', uv.reshape(-1))
                # solda costuras e, na versão de fundo, tira os galhinhos soltos
                bm = bmesh.new()
                bm.from_mesh(tmp)
                bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=0.004)
                bm.to_mesh(tmp)
                bm.free()
                isl = islands([p.vertices[:3] for p in tmp.polygons])
                size = np.bincount(isl)
                if key.endswith('_far') or key.startswith('pine'):
                    bm = bmesh.new()
                    bm.from_mesh(tmp)
                    bm.faces.ensure_lookup_table()
                    bmesh.ops.delete(bm, geom=[bm.faces[i] for i in range(len(isl)) if isl[i] != size.argmax()], context='FACES')
                    bm.to_mesh(tmp)
                    bm.free()
                ob = bpy.data.objects.new('t', tmp)
                bpy.context.collection.objects.link(ob)
                if len(tmp.polygons) > solid_t:
                    md = ob.modifiers.new('d', 'DECIMATE')
                    md.ratio = solid_t / len(tmp.polygons)
                dg = bpy.context.evaluated_depsgraph_get()
                ev = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
                ev.shade_smooth()
                co, nr, uv, _, _ = corner_data(ev)
                bpy.data.objects.remove(ob, do_unlink=True)
            else:
                part = np.count_nonzero([True for q in me.materials if not q.name.startswith(SOLID)])
                goal = card_t if part == 1 else int(card_t * (len(co) / sum(np.count_nonzero(corner_data(me)[3] == j) for j, q in enumerate(me.materials) if not q.name.startswith(SOLID))))
                co, nr, uv = thin_cards(co, nr, uv, vi, max(goal, 24))
            CO.append(co); NR.append(nr)
            UV.append(remap(uv.reshape(-1, 2), image, is_solid and image.startswith('Bark')).reshape(-1, 3, 2))
            solid_flags.append(np.full(len(co), is_solid))
    for o in new:
        bpy.data.objects.remove(o, do_unlink=True)
    co, nr, uv, sol = map(np.concatenate, (CO, NR, UV, solid_flags))
    H = co[..., 2].max()
    tree = key.startswith(('tree', 'twisted', 'pine', 'bush'))
    if not sol.all():
        leaf = co[~sol]
        if tree:
            # copa com normais "de bola": luz macia, como folhagem de desenho animado
            c = leaf.reshape(-1, 3).mean(0)
            ext = np.abs(leaf - c).max((0, 1)) + 1e-6
            v = (leaf - c) / ext
            v[..., 2] += 0.25
            v /= np.linalg.norm(v, axis=-1, keepdims=True) + 1e-9
            mix = nr[~sol] * 0.35 + v * 0.65
        else:
            mix = nr[~sol] * 0.25 + np.array([0, 0, 0.85])  # capim recebe a luz do chão
        nr[~sol] = mix / (np.linalg.norm(mix, axis=-1, keepdims=True) + 1e-9)
    # sombra de contato suave: mais escuro embaixo da copa e no pé das plantas
    ao = np.ones(co.shape[:2])
    if tree and not sol.all():
        z = co[..., 2]
        lo, hi = co[~sol][..., 2].min(), co[~sol][..., 2].max()
        k = np.clip((z - lo) / max(1e-6, hi - lo), 0, 1)
        ao = np.where(sol[:, None], np.where(z > lo, 0.62, 0.95), 0.6 + 0.45 * k)
    elif not tree:
        ao = 0.72 + 0.28 * np.clip(co[..., 2] / max(1e-6, H * 0.6), 0, 1)
    n = len(co)
    me = bpy.data.meshes.new(key)
    # junta vértices iguais (posição + uv + normal) para a malha ficar menor
    P, N, U = co.reshape(-1, 3), nr.reshape(-1, 3), uv.reshape(-1, 2)
    _, first, inv = np.unique(np.concatenate([P.round(3), U.round(4), N.round(1)], 1), axis=0, return_index=True, return_inverse=True)
    inv = inv.reshape(-1)
    me.from_pydata(P[first].tolist(), [], inv.reshape(-1, 3).tolist())
    me.uv_layers.new(name='UVMap').data.foreach_set('uv', U[first][inv].reshape(-1))
    ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    ca.data.foreach_set('color', np.concatenate([np.repeat(ao.reshape(-1, 1)[first], 3, 1), np.ones((len(first), 1))], 1).ravel())
    me.materials.append(mat)
    me.shade_smooth()
    me.normals_split_custom_set(N[first][inv].tolist())
    ob = bpy.data.objects.new(key, me)
    bpy.context.collection.objects.link(ob)
    print('KIT', key, n, len(first), [round(float(x), 2) for x in co.reshape(-1, 3).max(0) - co.reshape(-1, 3).min(0)])

bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_image_format='WEBP', export_vertex_color='ACTIVE', export_all_vertex_colors=True)
