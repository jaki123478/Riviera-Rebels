# Prepara le auto famose del traffico: misure vere, muso verso -Y, pochi materiali con nomi fissi (vernice, glass, tire, rim, headlight, taillight...),
# parti nascoste tolte e triangoli contati per ruolo. uso: blender -b --factory-startup -P auto_strada.py -- <uscita> <auto.glb> [...]
import bpy,bmesh,sys,os,re,math,json,numpy as np
from mathutils import Matrix
# muso nel file originale, lunghezza vera in metri, ruoli: [regola, ruolo]. Il primo che combacia vince; '-' = da togliere
IN='interno'
CARS={
 'giulietta':('-Y',4.35,[['^EXT_Carpaint','vernice'],['^EXT_Glass_generic','glass'],['BrakeDisk|Mechanics|Calip','-'],['Tire|Tyre','tire'],['Rim|material_2','rim'],['^INT_',IN],['Plastic_Black|EXT_Plastic','plastic']]),
 'golf':('+X',4.2,[['^material$','-'],['^material_5$','vernice'],['Red_Glass','taillight'],['^WhiteSmoke','headlight'],['^Silver','rim'],['Charcoal','plastic']]),
 'rs6':('-X',4.98,[['^Material.004','vernice'],['^glass','glass'],['^wheel.[34]$','tire'],['^wheel.2$|^Material.007','rim'],['rear_light','taillight'],['^lights.4','-'],['^wheel.0$|^wheel.005|^main.6','plastic']]),
 'rs5':('-Y',4.72,[['^Paint$','vernice'],['Brake|Bolts|Emblem','-'],['^Tyre$','tire'],['^Metal$|^Painted_Metal','rim'],['^Glass$','headlight']]),
 'model3':('+Y',4.69,[['^primary$','vernice'],['^glass','glass'],['^wheels.6','rim'],['^wheels.3','tire'],['Leather|Carpet|Putih|movsteer_1.0.0|^Plastic|dvor',IN],['JUST_BLACK','plastic']]),
 'ducato':('-Y',4.96,[['^varnish','vernice'],['^glass$','glass'],['wheel_rubber','tire'],['^metal.001','rim'],['black_plastic|panel','plastic'],['leather|^interior',IN],['brakelights','taillight'],['^brakes|metal_dark','-'],['chrome|mirror','chrome']]),
 'trackhawk':('-Y',4.82,[['^Body$','vernice'],['Vitre_noir','plastic'],['^Vitre','glass'],['^Motor|^Disk|Dessous','-'],['^Phare_vitre','-'],['^Pneus','tire'],['^Jante','rim'],['^Interieur',IN],['Plastique_noir|Partie_noir','plastic'],['Chrome|Metal','chrome']]),
 'defender':('-Y',5.02,[['2020body_1','vernice'],['2020body_2','tetto'],['2020d_glass','glass'],['2020glass','-'],['2020r_glass','taillight'],['brake','-'],['tire_mat','tire'],['rims','rim'],['2020interior|leather',IN],['2020black','plastic'],['chrome|silver','chrome']]),
 'granturismo':('-Y',4.93,[['^Pintura','vernice'],['^Vidrio-Ventanas','glass'],['Vidrio-Faros-Tras','taillight'],['^Vidrio-Opticas','-'],['^Vidrio','headlight'],['Freno|Pastilla','-'],['^Neum','tire'],['^Llantas','rim'],['^Plastico','plastic'],['^Cromo','chrome']]),
 'c8':('+Y',4.63,[['^Body_Color','vernice'],['Windshield|Other_Glasses','glass'],['Engine|Invisible|Brake','-'],['^Tire','tire'],['^Painted_Black|^material$','rim'],['^Interior|Carpet|^Seats|^Misc',IN],['^Black|^Plastic','plastic']]),
 'supra':('-Y',4.38,[['^Paint1','vernice'],['^Windows1','glass'],['^Rotor|^Calip','-'],['^RimC1','rim'],['^RGlass','taillight'],['^Glass1','-'],['^Lights[12]','headlight'],['^Lights4','taillight'],['^Noir2','tire'],['^Black|^Noir1|^Lights7','plastic']]),
 'challenger':('-Y',5.02,[['^Carosserie','vernice'],['^Material.001','glass'],['plaquette|visse|^Material.009|^Material.002','-'],['^Tire','tire'],['^RIMS|^Material.012','rim'],['^Material.0(15|06)','taillight'],['^Black|^Carbon','plastic'],['^Chrom|^Metal','chrome']]),
 'm4cs':('-Y',4.79,[['CarPaint','vernice'],['^Window','glass'],['Engine|Rotor|Caliper','-'],['_Tire','tire'],['Wheel2B_Rim','rim'],['Wheel1A_Rim','rim'],['Interior',IN],['Base|Coloured|Carbon','plastic']]),
 'beetle':('-Y',4.03,[['^blinn1','-']]),
 'ghost':('+Y',5.55,[['^remap_body','vernice'],['steklo|glass','glass'],['tormoz','-'],['^tire|^sidewall','tire'],['FF04040|FF0D0D0D__env_2','rim'],['FF0D0D0D__env_3','chrome'],['carpet|leather|fabric|FF19|FF14|FF99|FF66',IN],['FF000000|FF0F','plastic']]),
 'sl300':('-Y',4.52,[['^main_color','vernice'],['^Material.004','glass'],['^mid-chrome','rim'],['^Material$|^Material.003|^Material.005','headlight'],['^tire','tire'],['^chrome','chrome'],['^black','plastic']]),
 'lp400':('-Y',4.14,[['^Car_paint','vernice'],['^Dark_Tint','glass'],['^Engine.002','-'],['^Engine.001','plastic'],['^Tire_Rubber','tire'],['^Material.003|^Tire_Rims','rim'],['^Leather|^Cotton',IN],['^Light$|^Material$','taillight'],['Crystal|reflector|Metal','headlight']]),
 'countach':('+Y',4.87,[['^Material.012','vernice'],['^Material.004','glass'],['^Material.008|^Material.005','headlight'],['^Material.009','taillight'],['^Material.025','tire'],['^Material.0(20|11)','rim'],['^Material.042','-'],['^Material.0(17|18|07)','plastic'],['^Material.0(03|16)','chrome']]),
 'enzo':('-Y',4.7,[['^Carpaint','vernice'],['^Glass','glass'],['^brack|^insided|^bracker','-'],['Grain_L_Gray','tire'],['^Chrome','rim'],['^Leather|^indoor|^Plastic_Metallic',IN],['^Plastic_Simple_Grain_L_Black','plastic'],['^rearlamp','taillight'],['^Aluminum','chrome']]),
 'nuova500':('-Y',3.63,[['^Car_Paint','vernice'],['^Glass_Windscreen','glass'],['Brakedisc|Abarth|Logo500|^LockNut|CapNut','-'],['^Tyre','tire'],['^Rims_Secondary','rim'],['^Rims_Main','rim'],['^Seat',IN],['^Black','plastic'],['^Red_Chrome|^Glass_Red','taillight'],['^Glass$','-'],['^Satin','headlight'],['^Chrome','chrome']]),
 'stratos':('-X',3.71,[['^glass','glass'],['^tyre','tire']]),
}
CAP={'vernice':13000,'glass':1800,'tire':2600,'rim':7000,'headlight':1500,'taillight':1500,'chrome':2600,'plastic':5200,'interno':3400,'tetto':2500}
COL={'vernice':(.6,.6,.6),'glass':(.05,.06,.07),'tire':(.02,.02,.022),'rim':(.42,.43,.45),'headlight':(.34,.36,.39),'taillight':(.45,.01,.01),'chrome':(.7,.71,.73),'plastic':(.018,.018,.02),'interno':(.05,.05,.055),'tetto':(.86,.87,.88)}
NERI={'c8','trackhawk','supra','challenger'}
a=sys.argv[sys.argv.index('--')+1:];dst=a[0]
def ruolo(n,k):
    for r,w in CARS[n][2]:
        if re.search(r,k): return w
    return None
def tris(o): o.data.calc_loop_triangles();return len(o.data.loop_triangles)
def only(o):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
for src in a[1:]:
    n=os.path.splitext(os.path.basename(src))[0].split('=')[0];front,L,_=CARS[n]
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=src)
    M=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.data.polygons]
    for o in M:
        if o.data.users>1: o.data=o.data.copy()
        if o.data.shape_keys: o.shape_key_clear()
        for m in list(o.modifiers): o.modifiers.remove(m)
        mw=o.matrix_world.copy();o.parent=None;o.data.transform(mw);o.matrix_world.identity()
        if mw.determinant()<0: o.data.flip_normals()
        for u in list(o.data.uv_layers)[1:]: o.data.uv_layers.remove(u)
        if o.data.uv_layers: o.data.uv_layers[0].name='UVMap'
        for c in list(o.data.color_attributes): o.data.color_attributes.remove(c)
        if not o.data.materials: o.data.materials.append(bpy.data.materials.get('vuoto') or bpy.data.materials.new('vuoto'))
    for o in list(bpy.data.objects):
        if o not in M: bpy.data.objects.remove(o)
    only(M[0]);[o.select_set(True) for o in M]
    if len(M)>1: bpy.ops.object.join()
    c=bpy.context.object;me=c.data
    # via le parti nascoste
    bm=bmesh.new();bm.from_mesh(me);R=[ruolo(n,m.name if m else '') for m in me.materials]
    bmesh.ops.delete(bm,geom=[f for f in bm.faces if R[f.material_index]=='-'],context='FACES')
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS');bm.to_mesh(me);bm.free()
    v=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',v);v=v.reshape(-1,3);lo,hi=v.min(0),v.max(0)
    ang={'-Y':0,'+Y':math.pi,'-X':math.pi/2,'+X':-math.pi/2}[front];d=hi-lo;k=L/max(d[0],d[1])
    me.transform(Matrix.Rotation(ang,4,'Z')@Matrix.Scale(k,4)@Matrix.Translation((-(lo[0]+hi[0])/2,-(lo[1]+hi[1])/2,-lo[2])))
    # materiali con nomi fissi
    CAN={}
    def can(w):
        if w in CAN: return CAN[w]
        m=bpy.data.materials.new(w);m.name=w;m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];q=COL[w]
        if w=='rim' and n in NERI: q=(.03,.03,.033)
        b.inputs['Base Color'].default_value=(*q,1);b.inputs['Roughness'].default_value=.4
        if w=='glass': b.inputs['Alpha'].default_value=.42;m.surface_render_method='BLENDED'
        CAN[w]=m;return m
    for m in bpy.data.materials:
        if m.name in COL: m.name='orig_'+m.name
    if n=='rs5':
        # griglia a nido d'ape: migliaia di triangoli minuscoli. Al suo posto tre fondi neri dietro le prese d'aria
        i=[m.name for m in me.materials].index('Car_Body');bm=bmesh.new();bm.from_mesh(me);me.materials.append(can('plastic'));j=len(me.materials)-1
        bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.material_index==i and f.calc_area()<.05 and (lambda c:c.y<-2.02 and abs(c.x)<.53 and .25<c.z<.72 or c.y<-1.8 and .53<=abs(c.x)<.86 and .2<c.z<.45)(f.calc_center_median())],context='FACES')
        for x0,x1,z0,z1,y in ((-.56,.56,.2,.74,-2.16),(.5,.88,.18,.46,-1.98),(-.88,-.5,.18,.46,-1.98)):
            f=bm.faces.new([bm.verts.new(q) for q in ((x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1))]);f.material_index=j
        for f in bm.faces:
            q=f.calc_center_median()
            if f.material_index==i and q.y<-1.7 and q.z<.5: f.material_index=j
        bm.to_mesh(me);bm.free()
    R=[ruolo(n,(m.name if m else '').replace('orig_','')) for m in me.materials];rest=[]
    for i,w in enumerate(R):
        if w and w!='-': me.materials[i]=can(w)
        elif w is None and me.materials[i]: rest.append(me.materials[i].name)
    # gli altri tengono solo la texture del colore
    for m in bpy.data.materials:
        if not m.node_tree or m.name in CAN: continue
        b=next((x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'),None)
        if not b: continue
        b.inputs['Emission Strength'].default_value=0
        for s in b.inputs:
            if s.name in ('Base Color','Alpha'): continue
            for l in list(s.links): m.node_tree.links.remove(l)
            if s.name=='Metallic': s.default_value=min(s.default_value,.5)
        for x in list(m.node_tree.nodes):
            if x.type=='TEX_IMAGE' and (not x.image or not x.image.size[0] or not len(x.image.pixels)): m.node_tree.nodes.remove(x)
    # ruote: centro e raggio dai cerchi (o da dove appoggia la gomma), larghezza dalle gomme
    v=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',v);v=v.reshape(-1,3);T={}
    for p in me.polygons: T.setdefault(me.materials[p.material_index].name if me.materials[p.material_index] else '',[]).extend(p.vertices)
    T={k:v[np.unique(q)] for k,q in T.items()};A=[]
    for s in (-1,1):
        side=lambda q:q[(q[:,1]*s>.6)&(np.abs(q[:,0])>.35)&(q[:,2]<.8)] if q is not None else np.zeros((0,3))
        g=side(T.get('tire'));r=side(T.get('rim'))
        foot=side(v);foot=foot[foot[:,2]<.012];y=(foot[:,1].min()+foot[:,1].max())/2
        q=g if len(g)>200 else r;q=q[np.abs(q[:,1]-y)<.42] if len(q) else q
        if len(q)>50:
            a0,b0=np.percentile(q,.3,0),np.percentile(q,99.7,0);y=(a0[1]+b0[1])/2;z=(a0[2]+b0[2])/2;x=np.abs(q[:,0]);xi,xo=np.percentile(x,1),np.percentile(x,99)
            if q is not g and len(g)<=200: xi-=.02;xo+=.02
        else: z=.31;x=np.abs(foot[:,0]);xi,xo=x.min(),x.max()
        A.append([round(float(t),3) for t in (y,z,xi,xo)])
    W=os.path.join(dst,'ruote.json');J=json.load(open(W)) if os.path.exists(W) else {};J[n]=A;json.dump(J,open(W,'w'),separators=(',',':'))
    only(c);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.separate(type='MATERIAL');bpy.ops.object.mode_set(mode='OBJECT')
    P=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.data.polygons];G={}
    for o in P:
        i=o.data.polygons[0].material_index;m=o.data.materials[i];o.data.materials.clear();o.data.materials.append(m);G.setdefault(m.name,[]).append(o)
    out=[];rep=[]
    for w,l in G.items():
        only(l[0]);[o.select_set(True) for o in l]
        if len(l)>1: bpy.ops.object.join()
        o=bpy.context.object;t0=tris(o)
        if w not in CAN and t0>0:
            ar=sum(p.area for p in o.data.polygons);cap=int(min(9000 if n in('stratos','beetle','rs5') else 3000,max(150,ar*2500)))
        else: cap=CAP.get(w,3000)
        if n in('stratos','beetle') and w not in('glass','tire'): cap=16000
        if n=='rs5' and w=='Car_Body': cap=15000
        if o.data.has_custom_normals: bpy.ops.mesh.customdata_custom_splitnormals_clear()
        bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0006);bm.to_mesh(o.data);bm.free()
        t1=tris(o)
        if t1>cap:
            m=o.modifiers.new('d','DECIMATE');m.ratio=cap/t1;m.use_collapse_triangulate=True;bpy.ops.object.modifier_apply(modifier='d')
        bpy.ops.object.shade_smooth_by_angle(angle=math.radians(38 if w=='vernice' else 34))
        t2=tris(o)
        if t2: out.append(o);rep.append('%s:%d>%d'%(w[:22],t0,t2))
        o.name=w[:24]
    for i in bpy.data.images:
        if i.size[0] and max(i.size)>(1024 if n in('stratos','beetle') else 512): q=(1024 if n in('stratos','beetle') else 512)/max(i.size);i.scale(max(1,int(i.size[0]*q)),max(1,int(i.size[1]*q)))
    for i in list(bpy.data.images):
        if not i.size[0]: continue
        q=bpy.data.images.new(i.name+'_8',i.size[0],i.size[1],alpha=True);q.colorspace_settings.name=i.colorspace_settings.name;q.pixels=list(i.pixels);q.pack();i.user_remap(q)
    bpy.ops.object.select_all(action='DESELECT');[o.select_set(True) for o in out]
    f=os.path.join(dst,n+'.glb')
    bpy.ops.export_scene.gltf(filepath=f,use_selection=True,export_format='GLB',export_animations=False,export_image_format='WEBP',export_image_quality=75,export_draco_mesh_compression_enable=True,export_draco_position_quantization=14,export_draco_normal_quantization=10,export_draco_texcoord_quantization=12)
    V=np.concatenate([np.array([x.co for x in o.data.vertices]) for o in out]);q=V.max(0)-V.min(0)
    print('P',n,sum(tris(o) for o in out),os.path.getsize(f)//1024,'KB',[round(float(x),2) for x in q],'altri:',rest[:9],'|',' '.join(sorted(rep,key=lambda s:-int(s.split('>')[1]))[:14]))
