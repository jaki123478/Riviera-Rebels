import bpy,sys,re,collections
src,dst=sys.argv[-2:]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
D=bpy.data.objects
for o in list(D):
    if o.name.startswith('REVLED'): D.remove(o)
bpy.context.view_layer.update()
def join(objs,name,parent=None):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]
    bpy.ops.object.join(); r=bpy.context.object; r.name=name; return r
wheels=[]
for k in ('LF','RF','LR','RR'):
    w=join([D['WHEEL_%s_RIM'%k],D['WHEEL_%s_TYRE'%k]],'w_'+k); D['WHEEL_'+k].name='wheel_'+k.lower(); wheels.append(w)
statics=[o for o in D if o.type=='MESH' and o not in wheels]
root=D['CAR']
for o in statics:
    m=o.matrix_world.copy(); o.parent=root; o.matrix_world=m
bpy.context.view_layer.update()
body=join([D['BODY']]+[o for o in statics if o.name!='BODY'],'lc_body')
cnt=collections.Counter()
body.data.calc_loop_triangles()
for t in body.data.loop_triangles: cnt[body.data.materials[t.material_index].name]+=1
for m,n in cnt.most_common(): print('T',n,m)
# interni separati e semplificati; l'esterno resta com'e'
EXT=re.compile(r'body_paint|headlight|head|tail|light|glass|carbon_fibre|trim_black|grille|emblem|mirror|rain|indicator|caliper|exhaust|led',re.I)
bpy.ops.object.select_all(action='DESELECT'); body.select_set(True); bpy.context.view_layer.objects.active=body
for p in body.data.polygons: p.select=not EXT.search(body.data.materials[p.material_index].name)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.separate(type='SELECTED'); bpy.ops.object.mode_set(mode='OBJECT')
inn=[o for o in bpy.context.selected_objects if o is not body][0]; inn.name='lc_interior'
bpy.context.view_layer.objects.active=inn
m=inn.modifiers.new('d','DECIMATE'); m.ratio=.3
for o in (body,inn):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o; bpy.ops.object.material_slot_remove_unused()
for i in bpy.data.images:
    if max(i.size)>512: i.scale(512,max(1,int(512*i.size[1]/i.size[0])))
bpy.ops.export_scene.gltf(filepath=dst,export_format='GLB',export_apply=True,export_draco_mesh_compression_enable=True,export_draco_position_quantization=14,export_draco_normal_quantization=10,export_image_format='JPEG',export_jpeg_quality=80)
dg=bpy.context.evaluated_depsgraph_get(); tot=0
for o in D:
    if o.type=='MESH':
        me=o.evaluated_get(dg).to_mesh(); me.calc_loop_triangles(); tot+=len(me.loop_triangles)
import os; print('T TOTALE',tot,os.path.getsize(dst)//1024,'KB')
