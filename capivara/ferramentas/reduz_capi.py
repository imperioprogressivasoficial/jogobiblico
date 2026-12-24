import bpy,numpy as np,sys
P=sys.argv[1]; d=np.load(P+'/densa.npz'); bpy.ops.wm.read_factory_settings(use_empty=True); me=bpy.data.meshes.new('m'); me.from_pydata(d['v'].tolist(),[],d['f'].tolist()); o=bpy.data.objects.new('m',me); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active=o
m=o.modifiers.new('d','DECIMATE'); m.ratio=int(sys.argv[2])/len(d['f']); m.use_symmetry=True; m.symmetry_axis='X'; bpy.ops.object.modifier_apply(modifier='d'); me=o.data; me.calc_loop_triangles()
np.savez(P+'/reduzida.npz',v=np.array([v.co[:] for v in me.vertices],'f4'),f=np.array([t.vertices[:] for t in me.loop_triangles],'i4'))
