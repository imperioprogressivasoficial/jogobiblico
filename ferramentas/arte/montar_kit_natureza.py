import bpy, os, sys
SRC = sys.argv[sys.argv.index('--')+1]
OUT = sys.argv[sys.argv.index('--')+2]
PICK = {
 'tree_a':'CommonTree_1','tree_b':'CommonTree_2','tree_c':'CommonTree_3','tree_d':'CommonTree_4',
 'twisted_a':'TwistedTree_1','twisted_b':'TwistedTree_3',
 'pine_a':'Pine_1','pine_b':'Pine_3',
 'bush_a':'Bush_Common','bush_b':'Bush_Common_Flowers',
 'rock_a':'Rock_Medium_1','rock_b':'Rock_Medium_2','rock_c':'Rock_Medium_3',
 'grass_a':'Grass_Common_Tall','grass_b':'Grass_Wispy_Tall',
 'flower_a':'Flower_3_Group','flower_b':'Flower_4_Group',
 'fern':'Fern_1','plant':'Plant_1_Big','clover':'Clover_1',
 'path_a':'RockPath_Round_Wide','pebble':'Pebble_Round_3',
}
bpy.ops.wm.read_factory_settings(use_empty=True)
for key, name in PICK.items():
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(SRC, name + '.gltf'))
    new = [o for o in bpy.data.objects if o not in before]
    meshes = [o for o in new if o.type == 'MESH']
    bpy.ops.object.select_all(action='DESELECT')
    for o in meshes:
        o.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    # aplica transformações dos pais antes de juntar
    for o in meshes:
        mw = o.matrix_world.copy(); o.parent = None; o.matrix_world = mw
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if len(meshes) > 1:
        bpy.ops.object.join()
    ob = bpy.context.view_layer.objects.active
    for o in new:
        if o != ob and o.name in bpy.data.objects:
            bpy.data.objects.remove(o, do_unlink=True)
    ob.name = key
    tris = sum(len(p.vertices) - 2 for p in ob.data.polygons)
    if tris > 6000:
        m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = max(0.15, 6000 / tris)
        bpy.ops.object.modifier_apply(modifier='d')
    tris2 = sum(len(p.vertices) - 2 for p in ob.data.polygons)
    ob.location.x = list(PICK).index(key) * 6
    print('KIT', key, tris, '->', tris2, [round(v, 2) for v in ob.dimensions])
# tira normal maps e reduz texturas
for mat in bpy.data.materials:
    if not mat.use_nodes: continue
    nt = mat.node_tree
    for n in list(nt.nodes):
        if n.type == 'NORMAL_MAP':
            nt.nodes.remove(n)
for img in bpy.data.images:
    if img.size[0] > 512:
        img.scale(512, 512 * img.size[1] // img.size[0])
    if 'Normal' in img.name and img.users == 0:
        pass
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_image_format='WEBP', export_apply=True)
