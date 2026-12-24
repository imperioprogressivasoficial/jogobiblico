# Limpa e reduz a malha do gerador. Uso: python -I reduz.py malha.npz saida_low.npz [tris]
import sys, bpy, numpy as np
d = np.load(sys.argv[1]); alvo = int(sys.argv[3]) if len(sys.argv) > 3 else 30000
bpy.ops.wm.read_factory_settings(use_empty=True)
me = bpy.data.meshes.new('g'); v, f = d['v'], d['f']
me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.ravel())
me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, f.size, 3)); me.update(calc_edges=True); me.validate()
o = bpy.data.objects.new('g', me); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True)
import bmesh
b = bmesh.new(); b.from_mesh(me); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-5)
vistos, ilhas = set(), []
for s in b.verts:                                   # tira pedacinhos soltos no ar
    if s in vistos: continue
    pilha, ilha = [s], []; vistos.add(s)
    while pilha:
        q = pilha.pop(); ilha.append(q)
        for e in q.link_edges:
            w = e.other_vert(q)
            if w not in vistos: vistos.add(w); pilha.append(w)
    ilhas.append(ilha)
ilhas.sort(key=len, reverse=True); print('ilhas', len(ilhas), [len(i) for i in ilhas[:8]])
bmesh.ops.delete(b, geom=[q for i in ilhas if len(i) < 0.01 * len(ilhas[0]) for q in i], context='VERTS')
b.to_mesh(me); b.free()
m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, alvo / len(me.polygons)); m.use_collapse_triangulate = True
bpy.ops.object.modifier_apply(modifier='d'); me = o.data; me.calc_loop_triangles()
vv = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', vv)
ff = np.array([t.vertices[:] for t in me.loop_triangles], np.int32)
np.savez(sys.argv[2], v=vv.reshape(-1, 3), f=ff); print('reduzida', len(ff), 'triangulos')
