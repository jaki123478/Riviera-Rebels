# Armi lunghe: unisce i pezzi, misura vera, canna verso -Y in Blender, origine sull'impugnatura, texture ridotte
# uso: -- cartella_uscita anteprima.png file.glb:lunghezza:frazione_impugnatura_dal_calcio:altezza_impugnatura:gira ...
import bpy,sys,os,numpy as np
from mathutils import Matrix
a=sys.argv[sys.argv.index('--')+1:];dst=a[0]
for spec in a[2:]:
    src,L,g,h,flip=spec.rsplit(':',4);L=float(L);g=float(g);h=float(h);flip=int(flip)
    n=os.path.splitext(os.path.basename(src))[0]
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=src)
    M=[o for o in bpy.context.scene.objects if o.type=='MESH']
    for o in M:
        mw=o.matrix_world.copy();o.parent=None;o.data=o.data.copy();o.data.transform(mw);o.matrix_world.identity()
    # via le cartucce sciolte accanto all'arma
    loose=[o for o in M if len(M)<4 and max(np.ptp(np.array([v.co for v in o.data.vertices]),axis=0))<.06*max(np.ptp(np.array([v.co for q in M for v in q.data.vertices]),axis=0))]
    for o in loose:M.remove(o);bpy.data.objects.remove(o)
    bpy.ops.object.select_all(action='DESELECT')
    for o in M:o.select_set(True)
    bpy.context.view_layer.objects.active=M[0]
    if len(M)>1:bpy.ops.object.join()
    c=bpy.context.object
    for o in list(bpy.data.objects):
        if o is not c:bpy.data.objects.remove(o)
    P=np.array([v.co for v in c.data.vertices]);d=np.ptp(P,axis=0);print('P',n,d.round(3))
    if d[0]>d[1]:c.data.transform(Matrix.Rotation(np.pi/2,4,'Z'))
    if flip:c.data.transform(Matrix.Rotation(np.pi,4,'Z'))
    P=np.array([v.co for v in c.data.vertices]);lo,hi=P.min(0),P.max(0);k=L/(hi[1]-lo[1])
    # il calcio sta a +Y
    c.data.transform(Matrix.Scale(k,4)@Matrix.Translation((-(lo[0]+hi[0])/2,-(hi[1]-(hi[1]-lo[1])*g),-(lo[2]+(hi[2]-lo[2])*h))))
    for i in list(bpy.data.images):
        if i.size[0] and max(i.size)>1024:i.scale(1024,1024)
    out=os.path.join(dst,n+'.glb')
    bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_animations=False,export_image_format='WEBP',export_draco_mesh_compression_enable=True)
    print('P finale',n,os.path.getsize(out)//1024,'KB')
    # anteprima laterale con una sferetta rossa sull'origine
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.012,location=(.06,0,0));m=bpy.data.materials.new('r');m.diffuse_color=(1,0,0,1);bpy.context.object.data.materials.append(m)
    cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=1.2;co=bpy.data.objects.new('c',cam);bpy.context.scene.collection.objects.link(co)
    co.location=(3,0,0);co.rotation_euler=(np.pi/2,0,np.pi/2);S=bpy.context.scene;S.camera=co;S.render.engine='BLENDER_WORKBENCH';S.display.shading.color_type='MATERIAL';S.render.resolution_x=700;S.render.resolution_y=280;S.render.filepath=a[1]+n+'.png';bpy.ops.render.render(write_still=True)
