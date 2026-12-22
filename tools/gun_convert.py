# Pistole: unisce i pezzi, misura vera, canna verso -Y in Blender (= +Z nel gioco), texture ridotte
import bpy,sys,os,numpy as np
from mathutils import Matrix
a=sys.argv[sys.argv.index('--')+1:];dst=a[0]
for src in a[1:]:
    n=os.path.splitext(os.path.basename(src))[0]
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=src)
    M=[o for o in bpy.context.scene.objects if o.type=='MESH']
    for o in M:
        mw=o.matrix_world.copy();o.parent=None;o.data=o.data.copy();o.data.transform(mw);o.matrix_world.identity()
    bpy.ops.object.select_all(action='DESELECT')
    for o in M:o.select_set(True)
    bpy.context.view_layer.objects.active=M[0]
    if len(M)>1:bpy.ops.object.join()
    c=bpy.context.object
    for o in list(bpy.data.objects):
        if o is not c:bpy.data.objects.remove(o)
    P=np.array([v.co for v in c.data.vertices]);d=np.ptp(P,axis=0);print('P',n,len(M),'dim',d.round(3),'mat',[m.name for m in c.data.materials])
    if d[0]>d[1]:c.data.transform(Matrix.Rotation(np.pi/2,4,'Z'))
    P=np.array([v.co for v in c.data.vertices]);lo,hi=P.min(0),P.max(0)
    # l'impugnatura sta dietro: se la parte bassa e' verso -Y la canna guarda +Y, si gira
    low=P[P[:,2]<lo[2]+(hi[2]-lo[2])*.25]
    if low[:,1].mean()<(lo[1]+hi[1])/2:c.data.transform(Matrix.Rotation(np.pi,4,'Z'))
    P=np.array([v.co for v in c.data.vertices]);lo,hi=P.min(0),P.max(0);k=.215/(hi[1]-lo[1])
    low=P[P[:,2]<lo[2]+(hi[2]-lo[2])*.3];g=low[:,1].mean()
    c.data.transform(Matrix.Scale(k,4)@Matrix.Translation((-(lo[0]+hi[0])/2,-g,-(lo[2]+(hi[2]-lo[2])*.5))))
    for i in list(bpy.data.images):
        if i.size[0] and max(i.size)>512:i.scale(512,512)
    bpy.ops.export_scene.gltf(filepath=os.path.join(dst,n+'.glb'),export_format='GLB',export_animations=False,export_image_format='WEBP',export_draco_mesh_compression_enable=True)
    P=np.array([v.co for v in c.data.vertices]);print('P  finale',P.min(0).round(3),P.max(0).round(3),os.path.getsize(os.path.join(dst,n+'.glb'))//1024,'KB')
