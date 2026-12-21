# LC-GT3 per il gioco: esterno intatto, interni semplificati, ruote e portiera sinistra separate.
# uso: blender -b --factory-startup --python lc_gt3_slim.py -- <lc-gt3.glb> <uscita.glb>
import bpy,sys,re,os,bmesh
src,dst=sys.argv[-2:]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
D=bpy.data.objects
for o in list(D):
    if o.name.startswith('REVLED'): D.remove(o)
bpy.context.view_layer.update()
def join(objs,name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]
    if len(objs)>1: bpy.ops.object.join()
    objs[0].name=name;return objs[0]
wheels=[]
for k in ('LF','RF','LR','RR'):
    wheels.append(join([D['WHEEL_%s_RIM'%k],D['WHEEL_%s_TYRE'%k]],'w_'+k));D['WHEEL_'+k].name='wheel_'+k.lower()
door=D['DOOR_L'];door.name='door_l'
statics=[o for o in D if o.type=='MESH' and o not in wheels and o!=door]
root=D['CAR']
for o in statics+[door]:
    m=o.matrix_world.copy();o.parent=root;o.matrix_world=m
bpy.context.view_layer.update()
body=join([D['BODY']]+[o for o in statics if o.name!='BODY'],'lc_body')
EXT=re.compile(r'body_paint|headlight|taillight|glass|carbon_fibre|trim_black|grille|emblem|mirror|rain|caliper|exhaust|badge',re.I)
inn=body.copy();inn.data=body.data.copy();inn.name='lc_interior';bpy.context.collection.objects.link(inn)
for o,ext in ((body,True),(inn,False)):
    names=[m.name for m in o.data.materials];bm=bmesh.new();bm.from_mesh(o.data)
    bmesh.ops.delete(bm,geom=[f for f in bm.faces if bool(EXT.search(names[f.material_index]))!=ext],context='FACES');bm.to_mesh(o.data);bm.free()
inn.modifiers.new('d','DECIMATE').ratio=.3
for o in (body,inn):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.material_slot_remove_unused()
for i in bpy.data.images:
    if max(i.size)>512: i.scale(512,max(1,int(512*i.size[1]/i.size[0])))
bpy.ops.export_scene.gltf(filepath=dst,export_format='GLB',export_apply=True,export_draco_mesh_compression_enable=True,export_draco_position_quantization=14,export_draco_normal_quantization=10,export_image_format='JPEG',export_jpeg_quality=80)
dg=bpy.context.evaluated_depsgraph_get()
for o in D:
    if o.type=='MESH':
        me=o.evaluated_get(dg).to_mesh();me.calc_loop_triangles();print('P',o.name,len(me.loop_triangles))
print('P',os.path.getsize(dst)//1024,'KB')
