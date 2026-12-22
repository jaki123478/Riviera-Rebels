# Prepara un'auto guidabile: misure vere, quattro ruote separate (wheel_lf/rf/lr/rr), sportello sinistro (door_l), meno poligoni e texture.
# uso: blender -b --factory-startup --python car_shop.py -- <uscita> <auto.glb> [...]
# Muso verso -Y in Blender, quindi il lato guida (sinistro) e' +X
import bpy,bmesh,sys,os,numpy as np
from mathutils import Matrix,Vector
# lunghezza in metri, triangoli massimi
CARS={'laferrari':(4.7,110000),'huayra':(4.6,110000),'jesko':(4.85,90000),'f812':(4.66,150000),'pista':(4.61,100000),'chiron':(4.54,100000),'p1':(4.59,100000),
 'aventador':(4.84,75000),'agera':(4.29,75000),'miata':(3.97,60000),'p930':(4.29,60000),'sl65':(4.6,70000),'sc300':(4.86,65000),'delta':(3.9,65000),
 'r34':(4.6,62000),'rx7':(4.29,40000),'nsx':(4.43,70000),'testarossa':(4.49,56000),'s14':(4.5,40000),'urus':(5.11,75000),'xj220':(4.93,40000),'gallardo':(4.35,75000),
 'gtr':(4.71,75000),'sian':(4.98,80000),'m3gtr':(4.49,70000),'gt500':(4.78,90000),'gt3rs':(4.57,200000),'fastback':(4.67,90000),'pol_crown':(5.38,42000),'pol_charger':(5.08,31000),'pol_charger2':(5.08,26000)}
# modelli con piu' livelli di dettaglio (Horizon Remade): suffisso da tenere per carrozzeria, interni e ruote
LOD={'gt500':('','_lod1','_lod1'),'gt3rs':('_lod1','_lod2','_lod1'),'fastback':('_lod1','_lod2','_lod1')}
FLIP={'aventador','urus','jesko','chiron','f812','p1'};KEEP={'f812':{'Paint'}};DROP=('Ground','Suns_0')
a=sys.argv[sys.argv.index('--')+1:];dst=a[0]
def pts(o):
    v=np.empty(len(o.data.vertices)*3,np.float32);o.data.vertices.foreach_get('co',v);return v.reshape(-1,3)
def comps(me):
    # pezzi staccati: vertici nello stesso punto contano come uno solo
    P=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',P);P=P.reshape(-1,3)
    _,w=np.unique(np.round(P/ .0004).astype(np.int64),axis=0,return_inverse=True);w=w.ravel()
    E=np.empty(len(me.edges)*2,np.int32);me.edges.foreach_get('vertices',E);E=w[E].reshape(-1,2)
    lab=np.arange(w.max()+1)
    while True:
        m=np.minimum(lab[E[:,0]],lab[E[:,1]]);n=lab.copy();np.minimum.at(n,E[:,0],m);np.minimum.at(n,E[:,1],m);n=n[n]
        if (n==lab).all(): break
        lab=n
    l=lab[w];ids,inv=np.unique(l,return_inverse=True);k=len(ids);lo=np.full((k,3),1e9);hi=-lo
    np.minimum.at(lo,inv,P);np.maximum.at(hi,inv,P);return inv,lo,hi
def split(o,faces,name):
    # stacca le facce indicate in un nuovo oggetto
    bm=bmesh.new();bm.from_mesh(o.data);bm.faces.ensure_lookup_table();S=set(faces)
    n=bm.copy();n.faces.ensure_lookup_table()
    bmesh.ops.delete(n,geom=[f for i,f in enumerate(n.faces) if i not in S],context='FACES')
    bmesh.ops.delete(bm,geom=[f for i,f in enumerate(bm.faces) if i in S],context='FACES')
    d=bpy.data.meshes.new(name);n.to_mesh(d);bm.to_mesh(o.data);n.free();bm.free()
    for m in o.data.materials: d.materials.append(m)
    q=bpy.data.objects.new(name,d);bpy.context.collection.objects.link(q);return q
def tris(o): o.data.calc_loop_triangles();return len(o.data.loop_triangles)
def renorm(o):
    # normali originali salvate come attributo decimale: sopravvivono a tagli e riduzione
    t=o.data.attributes.get('nrm')
    if not t: return
    v=np.empty(len(o.data.loops)*3,np.float32);t.data.foreach_get('vector',v);v=v.reshape(-1,3);l=np.linalg.norm(v,axis=1,keepdims=True);v=np.where(l>1e-4,v/np.maximum(l,1e-6),[0,0,1])
    o.data.attributes.remove(t);o.data.normals_split_custom_set(v.tolist())
for src in a[1:]:
    n=os.path.splitext(os.path.basename(src))[0];L,target=CARS[n]
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=src)
    M=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.data.polygons]
    for o in M:
        if o.data.users>1: o.data=o.data.copy()
        if o.data.shape_keys: o.shape_key_clear()
        for m in list(o.modifiers): o.modifiers.remove(m)
        mw=o.matrix_world.copy();o.parent=None;o.data.transform(mw);o.matrix_world.identity()
        if mw.determinant()<0: o.data.flip_normals()
    M=[o for o in M if not any(k in o.name for k in DROP)]
    if n in LOD:
        def level(o):
            i=o.name.find('_lod');return o.name[i:i+5] if i>0 else ''
        base=lambda o:o.name.split('_lod')[0];have={(base(o),level(o)) for o in M};q=[]
        for o in M:
            b=base(o);w=LOD[n][2 if b.startswith('wheel') else 1 if 'interior' in b or 'steering' in b or 'seat' in b else 0]
            if level(o)==(w if (b,w) in have else ''): q.append(o)
        M=q
        for o in M:
            b=base(o);i=next((i for i,p in enumerate(('wheel_fl','wheel_fr','wheel_rl','wheel_rr')) if b.startswith(p)),-1)
            if 'caliper' in b: i=-1
            o.data.attributes.new('own','INT','FACE').data.foreach_set('value',[i]*len(o.data.polygons))
        for o in M:
            for i,m in enumerate(o.data.materials):
                if m and m.name[-4:-3]=='.' and bpy.data.materials.get(m.name[:-4]): o.data.materials[i]=bpy.data.materials[m.name[:-4]]
    D={o:np.ptp(pts(o),axis=0) for o in M};big=max(d.max() for d in D.values());keep=[]
    for o in M:
        d=np.sort(D[o])[::-1]
        if d[2]<d[0]*.02 and d[0]>big*.6 or d[0]>big*.9 and d[1]>big*.8 or len(o.data.polygons)<700 and d[0]>big*.97 and D[o][2]>big*.4: print('P  tolto',n,o.name,d.round(2))
        else: keep.append(o)
    bpy.ops.object.select_all(action='DESELECT')
    for o in keep:
        o.select_set(True);me=o.data
        for u in list(me.uv_layers)[1:]: me.uv_layers.remove(u)
        if me.uv_layers: me.uv_layers[0].name='UVMap'
        for c in list(me.color_attributes): me.color_attributes.remove(c)
        v=np.empty(len(me.loops)*3,np.float32);me.corner_normals.foreach_get('vector',v);t=me.attributes.new('nrm','FLOAT_VECTOR','CORNER');t.data.foreach_set('vector',v)
    bpy.context.view_layer.objects.active=keep[0];bpy.ops.object.join();c=bpy.context.object;c.name='car'
    for o in list(bpy.data.objects):
        if o is not c: bpy.data.objects.remove(o)
    def turn(ang):
        R=Matrix.Rotation(ang,4,'Z');c.data.transform(R);t=c.data.attributes['nrm'];v=np.empty(len(c.data.loops)*3,np.float32);t.data.foreach_get('vector',v);t.data.foreach_set('vector',(v.reshape(-1,3)@np.array(R.to_3x3()).T).astype(np.float32).ravel())
    P=pts(c);d=np.ptp(P,axis=0)
    if d[0]>d[1]: turn(np.pi/2)
    if n in FLIP: turn(np.pi)
    P=pts(c);lo,hi=P.min(0),P.max(0);k=L/(hi[1]-lo[1]);c.data.transform(Matrix.Scale(k,4)@Matrix.Translation((-(lo[0]+hi[0])/2,-(lo[1]+hi[1])/2,-lo[2])))
    inv,lo,hi=comps(c.data);s=hi-lo;ctr=(lo+hi)/2;W=np.ptp(pts(c),axis=0)[0];H=np.ptp(pts(c),axis=0)[2]
    # gomme: tonde viste di lato, vicine a terra, ai quattro angoli
    ok=(abs(s[:,1]-s[:,2])<s[:,2]*.07)&(s[:,2]>.5)&(s[:,2]<.86)&(s[:,0]<s[:,2]*.75)&(s[:,0]>.03)&(lo[:,2]<.14)&(abs(ctr[:,0])>W*.28)&(abs(ctr[:,1])>L*.17)
    wheels=[]
    F=np.array([p.vertices[0] for p in c.data.polygons]);fc=inv[F]
    mats=[m.name.lower() if m else '' for m in c.data.materials];fm=np.empty(len(c.data.polygons),np.int32);c.data.polygons.foreach_get('material_index',fm)
    cal=np.isin(fm,[i for i,m in enumerate(mats) if 'calip' in m or m=='brake' or 'susp' in m])
    owner=np.full(len(F),-1)
    for i,(nm,sx,sy) in enumerate((('wheel_lf',1,-1),('wheel_rf',-1,-1),('wheel_lr',1,1),('wheel_rr',-1,1))):
        q=np.where(ok&(ctr[:,0]*sx>0)&(ctr[:,1]*sy>0))[0]
        if not len(q): print('P  MANCA',n,nm);continue
        t=q[np.argmax(s[q,2])];r=s[t,2]/2;C=ctr[t]
        x0,x1=lo[q][s[q,2]>s[t,2]*.8,0].min(),hi[q][s[q,2]>s[t,2]*.8,0].max()
        inside=(abs(lo[:,1]-C[1])<r*1.03)&(abs(hi[:,1]-C[1])<r*1.03)&(abs(lo[:,2]-C[2])<r*1.03)&(abs(hi[:,2]-C[2])<r*1.03)&(lo[:,0]>x0-.12)&(hi[:,0]<x1+.12)
        owner[inside[fc]&~cal]=i;wheels.append((nm,i,Vector((float((x0+x1)/2),float(C[1]),float(C[2]))),r))
    if n in LOD:
        # ruote gia' separate nel modello: si sa quali facce sono
        c.data.attributes['own'].data.foreach_get('value',owner);c.data.attributes.remove(c.data.attributes['own']);P=pts(c);wheels=[]
        for i,nm in enumerate(('wheel_lf','wheel_rf','wheel_lr','wheel_rr')):
            v=P[np.unique(np.concatenate([np.array(c.data.polygons[int(k)].vertices) for k in np.where(owner==i)[0]]))];a0,b0=v.min(0),v.max(0);m=(a0+b0)/2;wheels.append((nm,i,Vector([float(x) for x in m]),float(b0[2]-a0[2])/2))
    parts=[];alive=np.arange(len(F))
    for nm,i,C,r in wheels:
        loc=np.where(owner[alive]==i)[0];o=split(c,loc.tolist(),nm);alive=np.delete(alive,loc);o.data.transform(Matrix.Translation(-C));o.location=C;parts.append(o)
    # sportello
    door=None
    if len(wheels)==4:
        yf=max(w[2].y for w in wheels if w[0] in('wheel_lf','wheel_rf'));yr=min(w[2].y for w in wheels if w[0] in('wheel_lr','wheel_rr'));r=wheels[0][3]
        y0=yf+r+.13;y1=min(y0+1.2,yr-r-.02);zl=.3 if H<1.5 else .5;belt=H*.66;xi=W/2*.7
        bm=bmesh.new();bm.from_mesh(c.data)
        def zone(f):
            q=[v.co for v in f.verts];return max(p.x for p in q)>W*.2 and max(p.y for p in q)>y0-.02 and min(p.y for p in q)<y1+.02 and max(p.z for p in q)>zl-.02
        for co,no in ([(0,y0,0),(0,1,0)],[(0,y1,0),(0,1,0)],[(0,0,zl),(0,0,1)]):
            f=[f for f in bm.faces if zone(f)];g=set(f)
            for x in f: g.update(x.edges);g.update(x.verts)
            bmesh.ops.bisect_plane(bm,geom=list(g),dist=1e-5,plane_co=co,plane_no=no)
        bm.normal_update();bm.faces.ensure_lookup_table();sel=[]
        for i,f in enumerate(bm.faces):
            p=f.calc_center_median()
            if y0<p.y<y1 and p.z>zl and (p.z<=belt and p.x>xi or p.z>belt and p.x>W*.24 and f.normal.x>.42 and p.z<H-.05): sel.append(i)
        bm.to_mesh(c.data);bm.free();door=split(c,sel,'door_l');hinge=Vector((W/2-.06,y0,0))
        # interno scuro dello sportello
        dk=bpy.data.materials.new('door_inner');dk.use_nodes=True;b=dk.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(.02,.02,.022,1);b.inputs['Roughness'].default_value=.8
        door.data.materials.append(dk);di=len(door.data.materials)-1;bm=bmesh.new();bm.from_mesh(door.data);low=[f for f in bm.faces if f.calc_center_median().z<belt]
        g=bmesh.ops.duplicate(bm,geom=low);nf=[x for x in g['geom'] if isinstance(x,bmesh.types.BMFace)];nv=[x for x in g['geom'] if isinstance(x,bmesh.types.BMVert)]
        bmesh.ops.reverse_faces(bm,faces=nf);nl=bm.loops.layers.float_vector.get('nrm')
        for f in nf:
            f.material_index=di
            for l in f.loops: l[nl]=(-1,0,0)
        for v in nv: v.co.x-=.05
        bm.to_mesh(door.data);bm.free();door.data.transform(Matrix.Translation(-hinge));door.location=hinge;parts.append(door)
    # carrozzerie con pannelli sottili: la vernice resta intera, si alleggerisce solo il resto
    keep=[]
    if n in KEEP:
        bpy.ops.object.select_all(action='DESELECT');c.select_set(True);bpy.context.view_layer.objects.active=c
        ix={i for i,m in enumerate(c.data.materials) if m and m.name.split('.')[0] in KEEP[n]}
        bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='DESELECT');bpy.ops.object.mode_set(mode='OBJECT')
        for p in c.data.polygons: p.select=p.material_index in ix
        bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.separate(type='SELECTED');bpy.ops.object.mode_set(mode='OBJECT')
        keep=[o for o in bpy.context.selected_objects if o is not c];parts+=keep;print('intere',[(o.name,tris(o)) for o in keep])
    alln=[c]+parts;tot=sum(tris(o) for o in alln)
    if keep: k0=sum(tris(o) for o in keep);tot=tot-k0;target=max(30000,target-k0)
    for o in alln:
        if tot>target and o not in keep:
            m=o.modifiers.new('d','DECIMATE');m.ratio=target/tot;m.use_collapse_triangulate=True;bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier='d')
        renorm(o)
        used={p.material_index for p in o.data.polygons}
        for i in reversed(range(len(o.data.materials))):
            if i not in used: o.data.materials.pop(index=i)
    for m in bpy.data.materials:
        if m.node_tree:
            for x in list(m.node_tree.nodes):
                if x.type=='TEX_IMAGE' and (not x.image or not x.image.size[0] or not len(x.image.pixels)): m.node_tree.nodes.remove(x)
    top=512 if n.startswith('pol_') else 1024
    for i in list(bpy.data.images):
        if not i.size[0]: continue
        lim=top if i.colorspace_settings.name=='sRGB' else 512
        if max(i.size)>lim: q=lim/max(i.size);i.scale(max(1,int(i.size[0]*q)),max(1,int(i.size[1]*q)))
        q=bpy.data.images.new(i.name+'_8',i.size[0],i.size[1],alpha=True);q.colorspace_settings.name=i.colorspace_settings.name;q.pixels=list(i.pixels);q.pack();i.user_remap(q)
    f=os.path.join(dst,n+'.glb');bpy.ops.export_scene.gltf(filepath=f,export_format='GLB',export_animations=False,export_image_format='WEBP',export_image_quality=78,export_draco_mesh_compression_enable=True,export_draco_position_quantization=14,export_draco_normal_quantization=10)
    ar={}
    for t in c.data.polygons: q=c.data.materials[t.material_index].name;ar[q]=ar.get(q,0)+t.area
    z=sum(ar.values());print('P',n,tot,'->',sum(tris(o) for o in alln),os.path.getsize(f)//1024,'KB dim',[round(W,2),L,round(H,2)],'ruote',len(wheels),'raggio',round(wheels[0][3],3) if wheels else '-','porta',tris(door) if door else 0,'|',' '.join('%s:%d%%'%(k,v/z*100) for k,v in sorted(ar.items(),key=lambda e:-e[1])[:5]))
