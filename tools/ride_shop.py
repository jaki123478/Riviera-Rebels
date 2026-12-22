# Prepara moto, barche, elicottero e transenne: misure vere, ruote e pale separate, meno poligoni.
# uso: blender -b --factory-startup --python ride_shop.py -- <uscita> <file.glb> [...]     Muso verso -Y in Blender, come car_shop.py
import bpy,sys,os,math,numpy as np
from mathutils import Matrix,Vector
# lunghezza, triangoli massimi, da dove guarda il muso
R={'nc':(2.2,52000,'+y'),'classica':(2.2,52000,'-x'),'vespa':(1.78,56000,'-x'),'motoscafo':(9.8,90000,'-x'),'acqua':(3.2,14000,'+x'),'eli':(12.9,28000,'-x'),'transenne':(3.54,3000,'-y')}
TURN={'+y':math.pi,'-y':0,'-x':math.pi/2,'+x':-math.pi/2}
a=sys.argv[sys.argv.index('--')+1:];dst=a[0];os.makedirs(dst,exist_ok=True)
def P(o):
    v=np.empty(len(o.data.vertices)*3,np.float32);o.data.vertices.foreach_get('co',v);return v.reshape(-1,3)
def comps(me):
    p=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',p);p=p.reshape(-1,3)
    _,w=np.unique(np.round(p/.0001).astype(np.int64),axis=0,return_inverse=True);w=w.ravel()
    e=np.empty(len(me.edges)*2,np.int32);me.edges.foreach_get('vertices',e);e=w[e].reshape(-1,2);l=np.arange(w.max()+1)
    while True:
        m=np.minimum(l[e[:,0]],l[e[:,1]]);n=l.copy();np.minimum.at(n,e[:,0],m);np.minimum.at(n,e[:,1],m);n=n[n]
        if (n==l).all():return l[w],p
        l=n
def pick(o,test,name):
    # stacca i pezzi interi che superano la prova sul loro ingombro
    L,p=comps(o.data);yes=set()
    for c in np.unique(L):
        q=p[L==c]
        if test(q.min(0),q.max(0)):yes.add(c)
    if not yes:return None
    bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=o;o.select_set(True)
    for v in o.data.vertices:v.select=L[v.index] in yes
    for e in o.data.edges:e.select=L[e.vertices[0]] in yes
    for f in o.data.polygons:f.select=L[f.vertices[0]] in yes
    before=set(bpy.data.objects);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.separate(type='SELECTED');bpy.ops.object.mode_set(mode='OBJECT')
    n=[x for x in bpy.data.objects if x not in before][0];n.name=n.data.name=name;return n
def join(L,name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in L:o.select_set(True)
    bpy.context.view_layer.objects.active=L[0]
    if len(L)>1:bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active;o.name=o.data.name=name;return o
def pivot(o,c):
    c=Vector(c);o.data.transform(Matrix.Translation(-c));o.location=c
def mat(n,c,r,m=0,al=1):
    x=bpy.data.materials.new(n);x.use_nodes=True;b=x.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m;b.inputs['Alpha'].default_value=al
    return x
for f in a[1:]:
    n=os.path.basename(f)[:-4];L,top,face=R[n]
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f)
    M=[o for o in bpy.data.objects if o.type=='MESH']
    for o in M:
        w=o.matrix_world.copy();o.parent=None;o.data=o.data.copy();o.data.transform(w);o.matrix_world=Matrix();o['src']=o.name
        for s in o.data.shape_keys.key_blocks if o.data.shape_keys else []:pass
    for o in list(bpy.data.objects):
        if o.type!='MESH':bpy.data.objects.remove(o)
    T=Matrix.Rotation(TURN[face],4,'Z')
    for o in M:o.data.transform(T)
    A=np.concatenate([P(o) for o in M]);lo,hi=A.min(0),A.max(0);k=L/(hi[1]-lo[1])
    c=((lo[0]+hi[0])/2,(lo[1]+hi[1])/2,lo[2]);T=Matrix.Scale(k,4)@Matrix.Translation(-Vector(c))
    for o in M:o.data.transform(T)
    if n=='transenne':
        A=[o for o in M if P(o)[:,0].mean()<-.6];B=[o for o in M if P(o)[:,1].max()<-.7 and o not in A]
        for o in M:
            if o not in A+B:bpy.data.objects.remove(o)
        out=[join(A,'muro'),join(B,'cavalletto')]
        for o in out:q=P(o);o.data.transform(Matrix.Translation(-Vector(((q[:,0].min()+q[:,0].max())/2,(q[:,1].min()+q[:,1].max())/2,q[:,2].min()))))
        out[0].data.transform(Matrix.Rotation(math.pi/2,4,'Z'));out[1].data.transform(Matrix.Rotation(math.pi/2,4,'Z'))
    elif n=='eli':
        blu,wh,dk,gl=mat('blu',(.012,.05,.2),.28,.2),mat('bianco',(.8,.82,.85),.3),mat('scuro',(.02,.022,.026),.5,.4),mat('vetro',(.03,.05,.07),.06,.2,.55)
        for o in M:
            o.data.materials.clear()
            for x in (blu,wh,dk,gl):o.data.materials.append(x)
            q=P(o);s=o['src']
            for t in o.data.polygons:z=t.center.z;t.material_index=3 if s=='Object_3' else 2 if s=='Object_2' or z<.62 else 1 if 1.45<z<1.85 else 0
        b=join(M,'corpo');q=P(b);H=q[:,2].max()
        r=pick(b,lambda l,h:l[2]>H*.82 and l[1]<3.5,'rotor');x=P(r)
        for t in r.data.polygons:t.material_index=2
        wide=(x[:,0].min()+x[:,0].max())/2;hub=x[np.abs(x[:,0]-wide)<.3];pivot(r,(wide,(hub[:,1].min()+hub[:,1].max())/2,x[:,2].mean()))
        yb=q[:,1].max();t=pick(b,lambda l,h:l[1]>yb-1.7 and l[2]>H*.5 and h[0]-l[0]<.5,'coda');out=[b,r]
        if t:
            x=P(t);pivot(t,((x[:,0].min()+x[:,0].max())/2,(x[:,1].min()+x[:,1].max())/2,(x[:,2].min()+x[:,2].max())/2));out.append(t)
            for y in t.data.polygons:y.material_index=2
        print('rotore',r.location,'coda',t and t.location)
    else:
        b=join(M,'corpo');out=[b]
        if top>50000 and L<3:
            q=P(b);half=L/2
            # raggio dalle gomme: il punto piu' avanti e quello piu' indietro vicino a terra
            low=q[q[:,2]<.62*L/2.2];rr={'nc':.3,'classica':.327,'vespa':.222}[n]
            for name,s in (('wheel_lf',-1),('wheel_lr',1)):
                y=(low[:,1].min()+rr) if s<0 else (low[:,1].max()-rr)
                if n=='vespa':y=(-.89+.222) if s<0 else (.7+.0745-.222)
                if n=='nc' and s>0:y=.724
                C=np.array([0,y,rr]);Q=rr*1.04
                w=pick(b,lambda l,h:abs(h[0]+l[0])<.09 and h[0]-l[0]<.3 and all(math.hypot(max(abs(l[1]-y),abs(h[1]-y)) if i else 0,0)<=Q for i in (0,1)) and l[2]>-.02 and h[2]<rr*2+.03 and max(abs(l[2]-rr),abs(h[2]-rr))<=Q,name)
                if w:pivot(w,(0,y,rr));out.append(w)
                print(n,name,round(y,3),w and len(w.data.polygons))
    tri=lambda o:sum(len(p.vertices)-2 for p in o.data.polygons)
    tot=sum(map(tri,out))
    for o in out:
        if tot>top and tri(o)>3000:
            m=o.modifiers.new('d','DECIMATE');m.ratio=top/tot;m.use_collapse_triangulate=True;bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier='d')
    for i in list(bpy.data.images):
        if not i.size[0]:continue
        lim=1024 if i.colorspace_settings.name=='sRGB' else 512
        if max(i.size)>lim:q=lim/max(i.size);i.scale(max(1,int(i.size[0]*q)),max(1,int(i.size[1]*q)))
        q=bpy.data.images.new(i.name+'_8',i.size[0],i.size[1],alpha=True);q.colorspace_settings.name=i.colorspace_settings.name;q.pixels=list(i.pixels);q.pack();i.user_remap(q)
    f=os.path.join(dst,n+'.glb');bpy.ops.export_scene.gltf(filepath=f,export_format='GLB',export_animations=False,export_image_format='WEBP',export_image_quality=80,export_draco_mesh_compression_enable=True,export_draco_position_quantization=14,export_draco_normal_quantization=10)
    q=np.concatenate([P(o)+np.array(o.location) for o in out]);print('OK',n,tot,'->',sum(map(tri,out)),os.path.getsize(f)//1024,'KB',np.round(np.ptp(q,axis=0),2),[m.name for m in out[0].data.materials])
