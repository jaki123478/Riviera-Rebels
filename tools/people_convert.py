# Converte i personaggi Microsoft Rocketbox (FBX+TGA, licenza MIT) in GLB leggeri per il gioco.
# uso: blender -b --factory-startup --python people_convert.py -- <cartella rocketbox> <cartella uscita>
import bpy,sys,os,re
src,dst=sys.argv[-2:]
BIG=int(os.environ.get('BIG','512')) # lato delle texture di corpo e testa; 1024 per i protagonisti
os.makedirs(dst,exist_ok=True)
MAP={'Pelvis':'Hips','Spine':'Spine','Spine1':'Spine1','Spine2':'Spine2','Neck':'Neck','Head':'Head'}
for s,S in (('L','Left'),('R','Right')):
    for a,b in (('Clavicle','Shoulder'),('UpperArm','Arm'),('Forearm','ForeArm'),('Hand','Hand'),('Finger2','HandMiddle1'),('Thigh','UpLeg'),('Calf','Leg'),('Foot','Foot'),('Toe0','ToeBase')):
        MAP[s+' '+a]=S+b
for n in open(os.path.join(src,os.environ.get('LIST','list.txt'))).read().split():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    d=os.path.join(src,n)
    bpy.ops.import_scene.fbx(filepath=os.path.join(d,n+'.fbx'))
    arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]
    mesh=max((o for o in bpy.data.objects if o.type=='MESH'),key=lambda o:len(o.data.polygons))
    for o in list(bpy.data.objects):
        if o not in (arm,mesh): bpy.data.objects.remove(o)
    for a in list(bpy.data.actions): bpy.data.actions.remove(a)
    # niente armi di riserva attaccate al corpo
    drop=[i for i,m in enumerate(mesh.data.materials) if re.search('machinegun|shotgun',m.name)]
    bpy.context.view_layer.objects.active=mesh
    if drop:
        import bmesh
        bm=bmesh.new();bm.from_mesh(mesh.data);bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.material_index in drop],context='FACES');bm.to_mesh(mesh.data);bm.free()
        bpy.ops.object.material_slot_remove_unused()
    for m in mesh.data.materials:
        img=next((x.image for x in m.node_tree.nodes if x.type=='TEX_IMAGE' and x.image and '_color' in x.image.filepath and os.path.exists(bpy.path.abspath(x.image.filepath))),None)
        nt=m.node_tree;nt.nodes.clear()
        out=nt.nodes.new('ShaderNodeOutputMaterial');b=nt.nodes.new('ShaderNodeBsdfPrincipled');nt.links.new(b.outputs[0],out.inputs[0])
        b.inputs['Roughness'].default_value=.55 if 'head' in m.name else .8
        if not img: print('P senza texture',n,m.name);continue
        big=BIG if re.search('body|head',m.name) else 256
        img.scale(big,big);img.pack()
        t=nt.nodes.new('ShaderNodeTexImage');t.image=img;nt.links.new(t.outputs[0],b.inputs['Base Color'])
        if 'opacity' in m.name: nt.links.new(t.outputs[1],b.inputs['Alpha'])
    # ossa del viso e dita: il loro peso passa alla testa e alla mano (meno calcoli per fotogramma)
    short=lambda b:b[6:] if b.startswith('Bip01 ') else b
    vg=mesh.vertex_groups;target={}
    for b in arm.data.bones:
        p=b
        while p and short(p.name) not in MAP: p=p.parent
        t=p.name if p else 'Bip01 Pelvis'
        if 'Finger2' in t: t=t.replace('Finger2','Hand')
        target[b.name]=t
    names={g.index:g.name for g in vg};acc=[]
    for v in mesh.data.vertices:
        w={}
        for g in v.groups:
            t=target.get(names[g.group]);
            if t and g.weight>0: w[t]=w.get(t,0)+g.weight
        acc.append(w)
    vg.clear();G={}
    for i,w in enumerate(acc):
        s=sum(w.values()) or 1
        for t,x in w.items(): (G.get(t) or G.setdefault(t,vg.new(name=t))).add([i],x/s,'REPLACE')
    bpy.context.view_layer.objects.active=arm
    bpy.ops.object.mode_set(mode='EDIT')
    for b in list(arm.data.edit_bones):
        if b.name!='Bip01' and short(b.name) not in MAP: arm.data.edit_bones.remove(b)
    bpy.ops.object.mode_set(mode='OBJECT')
    for b in list(arm.data.bones):
        if short(b.name) in MAP: b.name=MAP[short(b.name)]
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.transform_apply(location=False,rotation=True,scale=True)
    f=os.path.join(dst,n.lower()+'.glb')
    bpy.ops.export_scene.gltf(filepath=f,export_format='GLB',export_animations=False,export_image_format='WEBP',export_image_quality=78,export_draco_mesh_compression_enable=True,export_draco_position_quantization=13,export_draco_normal_quantization=9)
    print('P',n,len(mesh.data.polygons),len(arm.data.bones),os.path.getsize(f)//1024,'KB')
