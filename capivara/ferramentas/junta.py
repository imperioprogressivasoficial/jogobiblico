# Junta modelos soltos num GLB só, cada um como um nó com nome (base no chão, centro em x/z, maior lado = 1). Uso: junta.py saida.glb nome=arquivo ...
import sys,bpy,os
from mathutils import Vector,Matrix
bpy.ops.wm.read_factory_settings(use_empty=True); feitos=[]
for a in sys.argv[2:]:
    n,p=a.split('=',1); antes=set(bpy.data.objects)
    if p.endswith('.fbx'): bpy.ops.import_scene.fbx(filepath=p)
    else: bpy.ops.import_scene.gltf(filepath=p)
    novos=[o for o in bpy.data.objects if o not in antes]; ms=[o for o in novos if o.type=='MESH']
    bpy.context.view_layer.update()
    for o in ms:
        m=o.matrix_world.copy(); o.parent=None; o.data=o.data.copy(); o.data.transform(m); o.matrix_world=Matrix()
        if m.determinant()<0: o.data.flip_normals()
    bpy.ops.object.select_all(action='DESELECT')
    for o in ms: o.select_set(True)
    bpy.context.view_layer.objects.active=ms[0]
    if len(ms)>1: bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active; o.animation_data_clear()
    for q in list(bpy.data.objects):
        if q in novos and q is not o and q.name in bpy.data.objects: bpy.data.objects.remove(q)
    v=[x.co for x in o.data.vertices]; lo=Vector([min(c[i] for c in v) for i in range(3)]); hi=Vector([max(c[i] for c in v) for i in range(3)]); s=1/max(hi-lo)
    o.data.transform(Matrix.Scale(s,4)@Matrix.Translation(-Vector(((lo.x+hi.x)/2,(lo.y+hi.y)/2,lo.z)))); o.name=n; o.data.name=n; feitos.append(o)
    print(n,[round((hi-lo)[i]*s,2) for i in range(3)],len(o.data.polygons),[m.name for m in o.data.materials if m])
for o in list(bpy.data.objects):
    if o not in feitos: bpy.data.objects.remove(o)
bpy.ops.export_scene.gltf(filepath=sys.argv[1],export_format='GLB',export_animations=False,export_yup=True)
