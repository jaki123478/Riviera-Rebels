# Prepara gli aerei: misure vere, muso verso +Y in Blender (-Z nel gioco), pochi materiali e pezzi che si muovono.
# uso: blender -b --factory-startup -P aerei_convert.py -- <cartella sorgenti> <uscita> nome …
# Pezzi in uscita: corpo, carrello (rientra dopo il decollo), elica (gira su Z locale del muso), rotor e coda (elicottero)
import bpy,sys,os,math,re,numpy as np
from mathutils import Matrix,Vector
GIRO={'+y':0,'-y':math.pi,'-x':-math.pi/2,'+x':math.pi/2}
# muso, lunghezza vera (m), triangoli, texture massima; via = oggetti da togliere; pulito = quota sotto la quale tutto è carrello
A={
 'b787':dict(file='tk787',muso='+x',l=56.7,tri=60000,tx=1024,ap=60.1),
 'b738':dict(file='b737sw',muso='-y',l=39.5,tri=64000,tx=1024,ap=35.8),
 'b733':dict(file='b737',muso='-x',l=33.4,tri=40000,tx=1024,ap=28.9),
 'a330':dict(file='a330',muso='-y',l=63.7,tri=70000,tx=1024,ap=64,livrea=1),
 'piper':dict(file='pa28',muso='-x',l=7.25,tri=56000,tx=512,ap=10.7),
 'learjet':dict(file='lear',muso='-y',l=16.8,tri=200000,salda=1,tx=512,ap=13.4),
 'eli':dict(file='eli',muso='-y',l=10.7,tri=52000,tx=512,ap=10.7,elicottero=1),
}
def P(o):
    v=np.empty(len(o.data.vertices)*3,np.float32);o.data.vertices.foreach_get('co',v);return v.reshape(-1,3)
def isole(o,passo):
    me=o.data;p=P(o);_,w=np.unique(np.round(p/passo).astype(np.int64),axis=0,return_inverse=True);w=w.ravel()
    e=np.empty(len(me.edges)*2,np.int32);me.edges.foreach_get('vertices',e);e=w[e].reshape(-1,2);l=np.arange(w.max()+1)
    while True:
        m=np.minimum(l[e[:,0]],l[e[:,1]]);n=l.copy();np.minimum.at(n,e[:,0],m);np.minimum.at(n,e[:,1],m);n=n[n];n=n[n]
        if (n==l).all():break
        l=n
    _,c=np.unique(l[w],return_inverse=True);return c.ravel(),p
def tris(o):
    n=np.empty(len(o.data.polygons),np.int32);o.data.polygons.foreach_get('loop_total',n);return int((n-2).sum())
def stacca(o,facce,nome):
    if not facce.any():return None
    bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=o;o.select_set(True);me=o.data
    me.vertices.foreach_set('select',np.zeros(len(me.vertices),bool));me.edges.foreach_set('select',np.zeros(len(me.edges),bool));me.polygons.foreach_set('select',facce)
    before=set(bpy.data.objects);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_mode(type='FACE');bpy.ops.mesh.separate(type='SELECTED');bpy.ops.object.mode_set(mode='OBJECT')
    n=[x for x in bpy.data.objects if x not in before]
    if not n:return None
    n[0].name=n[0].data.name=nome;return n[0]
arg=sys.argv[sys.argv.index('--')+1:];SRC,DST=os.path.abspath(arg[0]),os.path.abspath(arg[1]);os.makedirs(DST,exist_ok=True)
for nome in arg[2:]:
    K=A[nome];bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=os.path.join(SRC,K['file']+'.glb'))
    M=[o for o in bpy.data.objects if o.type=='MESH' and o.data.polygons];rot=Matrix.Rotation(GIRO[K['muso']],4,'Z');W={o:o.matrix_world.copy() for o in M}
    for o in M:
        o.parent=None
        if o.data.users>1:o.data=o.data.copy()
        m=rot@W[o];o.data.transform(m);o.matrix_world=Matrix()
        if m.determinant()<0:o.data.flip_normals()
        for q in list(o.data.uv_layers)[1:]:o.data.uv_layers.remove(q)
        if o.data.uv_layers:o.data.uv_layers[0].name='UVMap'
        for q in list(o.data.color_attributes):o.data.color_attributes.remove(q)
        q=o.data.attributes.new('pezzo','INT','FACE');q.data.foreach_set('value',np.full(len(o.data.polygons),1 if K.get('elicottero') and o.name.startswith('Object_54') else 2 if K.get('elicottero') and re.match('Object_(75|76|74)$',o.name) else 0,np.int32))
    for o in list(bpy.data.objects):
        if o.type!='MESH' or not o.data.polygons:bpy.data.objects.remove(o)
    bpy.ops.object.select_all(action='DESELECT')
    for o in M:o.select_set(True)
    bpy.context.view_layer.objects.active=M[0];bpy.ops.object.join();o=bpy.context.object;o.name='corpo'
    for m in list(o.modifiers):o.modifiers.remove(m)
    if K.get('salda'):
        bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=1e-4);bpy.ops.object.mode_set(mode='OBJECT')
    p=P(o);pz=np.empty(len(o.data.polygons),np.int32);o.data.attributes['pezzo'].data.foreach_get('value',pz)
    lv=np.empty(len(o.data.loops),np.int32);o.data.loops.foreach_get('vertex_index',lv);ls=np.empty(len(o.data.polygons),np.int32);o.data.polygons.foreach_get('loop_start',ls);fv=lv[ls]
    base=p
    if K.get('elicottero'):
        ro=np.zeros(len(p),bool);nl=np.empty(len(o.data.polygons),np.int32);o.data.polygons.foreach_get('loop_total',nl);ro[lv[np.repeat(pz,nl)==1]]=True;base=p[~ro]
    lo,hi=base.min(0),base.max(0);s=K['l']/(hi[1]-lo[1]);sx=K['ap']/(p[:,0].max()-p[:,0].min()) if not K.get('elicottero') else s
    if abs(sx/s-1)>.12:print('ATTENZIONE',nome,'apertura fuori misura',round(sx/s,2))
    o.data.transform(Matrix.Scale(s,4)@Matrix.Translation(Vector((-(lo[0]+hi[0])/2,-(lo[1]+hi[1])/2,-lo[2]))));C,p=isole(o,.002);n=C.max()+1
    L=np.full((n,3),1e9,np.float32);H=np.full((n,3),-1e9,np.float32);np.minimum.at(L,C,p);np.maximum.at(H,C,p);FC=C[fv];G=np.zeros(n,np.int32);ap=K['ap'];cx=np.abs((L+H)/2);d=H-L
    if nome=='piper':
        # porta destra aperta nel modello: si chiude girandola sui cardini davanti
        u=np.where((p[:,0]>.6)&(p[:,0]<1.6)&(p[:,2]>np.where(p[:,0]>.8,.985,1.13))&(p[:,1]>1.1)&(p[:,1]<1.95))[0]
        if len(u):
            q=p[u];car=q[q[:,0]<q[:,0].min()+.05];hx,hy=.575,float(np.median(car[:,1]));far=q[q[:,0]>q[:,0].max()-.04].mean(0);an=math.atan2(float(far[1])-hy,float(far[0])-hx);r=-math.pi/2-an+.02;ca,sa=math.cos(r),math.sin(r);print('cardine',round(hx,2),round(hy,2),'giro',round(math.degrees(r)),'punti',len(u),np.round(q.min(0),2),np.round(q.max(0),2))
            x=q[:,0]-hx;y=q[:,1]-hy;p[u,0]=hx+x*ca-y*sa;p[u,1]=hy+x*sa+y*ca;o.data.vertices.foreach_set('co',p.ravel());o.data.update()
        G[(L[:,1]>K['l']/2-.42)&(d[:,1]<.35)&(np.maximum(d[:,0],d[:,2])>.8)]=3
    elif not K.get('elicottero'):
        # carrello: quello che tocca terra vicino all'asse, e le gambe subito sopra
        fus=cx[:,0]<ap*.115;ruote=(L[:,2]<.35)&fus&(d.max(1)<3);G[ruote]=4
        cr=(L[ruote]+H[ruote])/2
        if len(cr):
            z=(L+H)/2;k=np.sqrt(((z[:,None,:2]-cr[None,:,:2])**2).sum(2)).min(1);G[(k<1.7 if ap>20 else k<.5)&fus&(L[:,2]<K['l']*.045)&(d.max(1)<K['l']*.11)&(H[:,2]<K['l']*.1)]=4
    F=G[FC]
    if K.get('elicottero'):F=np.where(pz==1,1,np.where(pz==2,2,0))
    # materiali: le tinte piatte finiscono nei vertici, restano vernice, metallo, gomma, vetro e le texture
    mats=[x.material for x in o.material_slots];mi=np.empty(len(o.data.polygons),np.int32);o.data.polygons.foreach_get('material_index',mi);nl=np.empty(len(o.data.polygons),np.int32);o.data.polygons.foreach_get('loop_total',nl)
    col=o.data.color_attributes.new('Color','BYTE_COLOR','CORNER');pal=np.ones((max(1,len(mats)),4),np.float32);new={};order=[];mp=np.zeros(max(1,len(mats)),np.int32)
    for i,m in enumerate(mats):
        b=next((x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'),None) if m and m.use_nodes else None;tex=b and b.inputs['Base Color'].links
        img=None
        if b and tex:img=next((x.image for x in m.node_tree.nodes if x.type=='TEX_IMAGE' and x.image and x.image.size[0] and any(l.to_socket.name in('Base Color','A','B','Color1','Color2') for u in x.outputs for l in u.links)),None) or next((x.image for x in m.node_tree.nodes if x.type=='TEX_IMAGE' and x.image and x.image.size[0]),None)
        al=b.inputs['Alpha'].default_value if b else 1;c=tuple(b.inputs['Base Color'].default_value[:3]) if b else (.8,.8,.8);n_=m.name if m else '-'
        vetro=(al<.95 and not img) or bool(re.search('transparent|glass|window|vetro|cam$|material_2$|a6$|Translucent',n_,re.I)) and not img
        if img and not vetro:key=('t',img.name)
        elif vetro:key='vetro'
        elif max(c)<.05:key='gomma'
        elif b and b.inputs['Metallic'].default_value>.6 or re.search('silver|metal|chrome',n_,re.I):key='metallo'
        else:key='vernice'
        if key not in new:
            x=bpy.data.materials.new(key if isinstance(key,str) else 'foto_'+str(len(order)));x.use_nodes=True;e=x.node_tree.nodes['Principled BSDF'];e.inputs['Roughness'].default_value={'vernice':.32,'metallo':.36,'gomma':.7,'vetro':.06}.get(key,.42);e.inputs['Metallic'].default_value=.85 if key=='metallo' else 0
            if isinstance(key,str):
                if key=='vetro':e.inputs['Alpha'].default_value=.45;x.surface_render_method='BLENDED'
                q=x.node_tree.nodes.new('ShaderNodeVertexColor');q.layer_name='Color';x.node_tree.links.new(q.outputs['Color'],e.inputs['Base Color'])
            else:
                q=x.node_tree.nodes.new('ShaderNodeTexImage');q.image=img;x.node_tree.links.new(q.outputs['Color'],e.inputs['Base Color'])
            x.use_backface_culling=False;new[key]=len(order);order.append(x)
        mp[i]=new[key]
        if isinstance(key,str):pal[i,:3]=(.03,.045,.055) if key=='vetro' else c
    CL=pal[mi].copy();NM=mp[mi].copy()
    if K.get('livrea'):
        # compagnia inventata: deriva e coda verde mare, muso e motori bianchi
        ce=np.zeros((len(mi),3),np.float32);np.add.at(ce,np.repeat(np.arange(len(mi)),nl),p[lv]);ce/=nl[:,None];l=K['l'];chiaro=CL[:,:3].min(1)>.45
        coda=(ce[:,1]<-l*.5+l*.235-(ce[:,2]-6)*.55)&chiaro&(np.abs(ce[:,0])<4.2)&(ce[:,2]>3.2);CL[coda,:3]=(.0,.19,.24)
        riga=(ce[:,1]<-l*.5+l*.262-(ce[:,2]-6)*.55)&~coda&chiaro&(np.abs(ce[:,0])<4.2)&(ce[:,2]>3.2);CL[riga,:3]=(.86,.4,.03)
    if nome=='learjet':
        # jet privato: bianco, pancia e coda blu notte, filetto oro, sei finestrini per lato, gomme nere
        ce=np.zeros((len(mi),3),np.float32);np.add.at(ce,np.repeat(np.arange(len(mi)),nl),p[lv]);ce/=nl[:,None];x,y,z=np.abs(ce[:,0]),ce[:,1],ce[:,2];ver=NM==new['vernice'];CL[ver,:3]=(.86,.87,.88);f=(x<1.22)&ver&(F==0)
        CL[f&(z<1.32),:3]=(.008,.02,.06);CL[f&(z>=1.32)&(z<1.4),:3]=(.55,.36,.1);CL[ver&(x<.3)&(z>2.75)&(y<-5.4),:3]=(.008,.02,.06)
        k=np.round((3.7-y)/.82);w=f&(k>=0)&(k<=5)&(x>.62)&(((y-(3.7-k*.82))/.17)**4+((z-1.98)/.25)**4<1);NM[w]=new['vetro'];CL[w,:3]=(.02,.03,.04)
        g=(F==4)&ver;CL[g,:3]=(.45,.46,.48);CL[g&(z<.56),:3]=(.02,.02,.022)
    col.data.foreach_set('color',np.repeat(CL,nl,axis=0).ravel().astype(np.float32));o.data.materials.clear()
    for x in order:o.data.materials.append(x)
    o.data.polygons.foreach_set('material_index',NM.astype(np.int32));q=o.data.attributes['pezzo'];q.data.foreach_set('value',F.astype(np.int32));o.data.update();out={}
    for i,k in ((1,'rotor'),(2,'coda'),(3,'elica'),(4,'carrello')):
        q=np.empty(len(o.data.polygons),np.int32);o.data.attributes['pezzo'].data.foreach_get('value',q);x=stacca(o,q==i,k)
        if x:out[k]=x
    out['corpo']=o;tot=sum(tris(x) for x in out.values())
    print('triangoli prima',tot)
    if tot>K['tri']:
        for k,x in out.items():
            m=x.modifiers.new('d','DECIMATE');m.ratio=min(1,K['tri']/tot);m.use_collapse_triangulate=True;bpy.context.view_layer.objects.active=x;bpy.ops.object.modifier_apply(modifier='d')
    for k,x in out.items():
        if k in('rotor','coda','elica'):
            q=P(x);c=Vector([float(v) for v in (q.min(0)+q.max(0))/2])
            if k=='rotor':
                t=q[q[:,2]<q[:,2].min()+.12];c=Vector((float(t[:,0].mean()),float(t[:,1].mean()),float(q[:,2].mean())))
            x.data.transform(Matrix.Translation(-c));x.location=c
        x.data.attributes.remove(x.data.attributes['pezzo'])
        for f in x.data.polygons:f.use_smooth=True
        bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=x;x.select_set(True);bpy.ops.object.shade_auto_smooth(angle=math.radians(38))
        for m in list(x.modifiers):bpy.ops.object.modifier_apply(modifier=m.name)
    for i in list(bpy.data.images):
        if not i.size[0]:continue
        q=min(1,K['tx']/max(i.size));u=bpy.data.images.new(i.name+'_8',i.size[0],i.size[1],alpha=False);u.colorspace_settings.name=i.colorspace_settings.name;w=np.empty(i.size[0]*i.size[1]*i.channels,np.float32);i.pixels.foreach_get(w);w=w.reshape(-1,i.channels);z=np.ones((len(w),4),np.float32);z[:,:3]=w[:,:3] if i.channels>2 else w[:,:1];u.pixels.foreach_set(z.ravel());u.update()
        if q<1:u.scale(max(1,int(i.size[0]*q)),max(1,int(i.size[1]*q)))
        u.pack();i.user_remap(u)
    g=os.path.join(DST,nome+'.glb');bpy.ops.export_scene.gltf(filepath=g,export_format='GLB',export_animations=False,export_image_format='WEBP',export_image_quality=80,export_draco_mesh_compression_enable=True,export_draco_position_quantization=14,export_draco_normal_quantization=10,export_vertex_color='MATERIAL')
    q=np.concatenate([P(x)+np.array(x.location) for x in out.values()]);print('OK',nome,{k:tris(x) for k,x in out.items()},os.path.getsize(g)//1024,'KB',np.round(q.max(0)-q.min(0),2),'z',np.round(q[:,2].min(),2),'mat',len(order),{k:[round(v,2) for v in x.location] for k,x in out.items() if k!='corpo'})
