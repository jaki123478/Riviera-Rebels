# Alleggerisce un'auto per il traffico: toglie terreno/ombre, unisce i pezzi, riduce poligoni e texture.
# uso: blender -b --factory-startup --python car_convert.py -- <uscita> <triangoli> <auto.glb> [...]
import bpy,sys,os
from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:];dst=a[0];target=int(a[1])
for src in a[2:]:
    n=os.path.splitext(os.path.basename(src))[0]
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=src)
    M=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.data.polygons]
    for o in M:
        if o.data.users>1: o.data=o.data.copy()
        mw=o.matrix_world.copy();o.parent=None;o.data.transform(mw);o.matrix_world.identity()
        if mw.determinant()<0: o.data.flip_normals()
        for m in list(o.modifiers): o.modifiers.remove(m)
    def dim(o):
        v=[x.co for x in o.data.vertices];return Vector([max(p[i] for p in v)-min(p[i] for p in v) for i in range(3)])
    # sfondi inclusi nel modello, riconosciuti dal materiale
    M=[o for o in M if not all(s.material and s.material.name in ('Ground',) for s in o.material_slots)]
    D={o:dim(o) for o in M};big=max(max(d) for d in D.values())
    keep=[]
    for o in M:
        d=sorted(D[o],reverse=True)
        if d[2]<d[0]*.01 and d[0]>big*.6 or d[0]>big*.9 and d[1]>big*.8: print('P  tolto',n,o.name,[round(x,2) for x in d])
        else: keep.append(o)
    bpy.ops.object.select_all(action='DESELECT')
    for o in keep:
        o.select_set(True)
        for u in list(o.data.uv_layers)[1:]: o.data.uv_layers.remove(u)
        if o.data.uv_layers: o.data.uv_layers[0].name='UVMap'
        for c in list(o.data.color_attributes): o.data.color_attributes.remove(c)
    bpy.context.view_layer.objects.active=keep[0];bpy.ops.object.join();c=bpy.context.object;c.name='car'
    for o in list(bpy.data.objects):
        if o is not c and o.name!=c.name: bpy.data.objects.remove(o)
    # misure reali: metri, auto lunga lungo l'asse piu' lungo
    c.data.calc_loop_triangles();t0=len(c.data.loop_triangles)
    if t0>target:
        m=c.modifiers.new('d','DECIMATE');m.ratio=target/t0;m.use_collapse_triangulate=True;bpy.ops.object.modifier_apply(modifier='d')
    c.data.calc_loop_triangles();ar={}
    for t in c.data.loop_triangles: k=c.data.materials[t.material_index].name if c.data.materials else '-';ar[k]=ar.get(k,0)+t.area
    # immagini mancanti o illeggibili: via il nodo, altrimenti il GLB resta con texture vuote
    for m in bpy.data.materials:
        if m.node_tree:
            for x in list(m.node_tree.nodes):
                if x.type=='TEX_IMAGE' and (not x.image or not x.image.size[0] or not len(x.image.pixels)): print('P  texture tolta',n,m.name);m.node_tree.nodes.remove(x)
    for i in bpy.data.images:
        if i.size[0] and max(i.size)>512: k=512/max(i.size);i.scale(max(1,int(i.size[0]*k)),max(1,int(i.size[1]*k)))
    # copia pulita a 8 bit: alcuni file originali non si possono salvare in WebP
    for i in list(bpy.data.images):
        if not i.size[0]: continue
        k=bpy.data.images.new(i.name+'_8',i.size[0],i.size[1],alpha=True);k.colorspace_settings.name=i.colorspace_settings.name
        k.pixels=list(i.pixels);k.pack();i.user_remap(k)
    f=os.path.join(dst,n+'.glb')
    bpy.ops.export_scene.gltf(filepath=f,export_format='GLB',export_animations=False,export_image_format='WEBP',export_image_quality=75,export_draco_mesh_compression_enable=True,export_draco_position_quantization=13,export_draco_normal_quantization=9)
    s=sum(ar.values());print('P',n,t0,'->',len(c.data.loop_triangles),os.path.getsize(f)//1024,'KB',[round(x,2) for x in c.dimensions],' '.join('%s:%d%%'%(k,v/s*100) for k,v in sorted(ar.items(),key=lambda e:-e[1])[:6]))
