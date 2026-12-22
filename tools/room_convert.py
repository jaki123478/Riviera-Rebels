# Arredi degli interni: unisce i pezzi, appoggia a terra, centra, riduce triangoli e texture, esporta GLB Draco
# uso: -- cartella_uscita anteprime/ file[=altezza_in_metri[,gradi]] ...
import bpy,sys,os,math,numpy as np
from mathutils import Matrix
a=sys.argv[sys.argv.index('--')+1:];dst=a[0]
for spec in a[2:]:
    src,_,opt=spec.partition('=');opt=opt.split(',');H=float(opt[0]) if opt[0] else 0;ROT=float(opt[1]) if len(opt)>1 else 0
    n=os.path.splitext(os.path.basename(src))[0].lower()
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=src)
    bpy.context.view_layer.update()
    M=[o for o in bpy.context.scene.objects if o.type=='MESH' and len(o.data.polygons)]
    for o in M:
        mw=o.matrix_world.copy();o.parent=None;o.data=o.data.copy();o.modifiers.clear();o.data.transform(mw)
        if mw.determinant()<0:o.data.flip_normals()
        o.matrix_world.identity()
    for o in list(bpy.data.objects):
        if o not in M:bpy.data.objects.remove(o)
    bpy.ops.object.select_all(action='DESELECT')
    for o in M:o.select_set(True)
    bpy.context.view_layer.objects.active=M[0]
    if len(M)>1:bpy.ops.object.join()
    c=bpy.context.object
    if ROT:c.data.transform(Matrix.Rotation(math.radians(ROT),4,'Z'))
    P=np.array([v.co for v in c.data.vertices]);lo,hi=P.min(0),P.max(0);k=H/(hi[2]-lo[2]) if H else 1
    c.data.transform(Matrix.Scale(k,4)@Matrix.Translation((-(lo[0]+hi[0])/2,-(lo[1]+hi[1])/2,-lo[2])))
    t=sum(len(p.vertices)-2 for p in c.data.polygons);LIM=int(os.environ.get('LIM',7000))
    if t>LIM:
        m=c.modifiers.new('d','DECIMATE');m.ratio=LIM/t;bpy.ops.object.modifier_apply(modifier='d')
    for i in list(bpy.data.images):
        if i.size[0] and max(i.size)>512:i.scale(512,512)
    out=os.path.join(dst,n+'.glb')
    bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_animations=False,export_image_format='WEBP',export_image_quality=72,export_draco_mesh_compression_enable=True)
    d=(hi-lo)*k;print('P',n,'dim',d.round(2),'tri',t,'mat',len(c.data.materials),os.path.getsize(out)//1024,'KB')
