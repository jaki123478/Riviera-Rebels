# Alfa Romeo Giulietta della Polizia di Stato: dal modello civile alla volante, livrea dipinta punto per punto sulla carrozzeria vera.
# uso: blender -b --factory-startup --python giulietta.py -- <giulietta_qv.glb> <uscita.glb> [cartella anteprime]
# Muso verso -Y, lato guida a +X. Misure in metri.
import bpy,bmesh,sys,os,numpy as np
from mathutils import Matrix,Vector
from mathutils.bvhtree import BVHTree
a=sys.argv[sys.argv.index('--')+1:];SRC,DST=a[:2];QUI=os.path.dirname(os.path.abspath(__file__));N=2048
# LIVREA=cc: la stessa Alfa con la livrea del Radiomobile dei Carabinieri (disegni in ../giulia_carabinieri)
CC=os.environ.get('LIVREA')=='cc';ARMA=os.path.join(QUI,'..','giulia_carabinieri')
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=SRC)
K=4.35/(2.63+2.557);S=bpy.context.scene;M=[o for o in bpy.data.objects if o.type=='MESH']
for o in M:
    if o.data.users>1:o.data=o.data.copy()
    mw=o.matrix_world.copy();o.parent=None;o.data.transform(Matrix.Scale(K,4)@Matrix.Translation((0,-.0365,.001))@mw);o.matrix_world.identity()
for o in list(bpy.data.objects):
    if o.type!='MESH':bpy.data.objects.remove(o)
def pts(me):v=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',v);return v.reshape(-1,3)
def comps(me):
    P=pts(me);_,w=np.unique(np.round(P/.0004).astype(np.int64),axis=0,return_inverse=True);w=w.ravel();E=np.empty(len(me.edges)*2,np.int32);me.edges.foreach_get('vertices',E);E=w[E].reshape(-1,2);lab=np.arange(w.max()+1)
    while True:
        m=np.minimum(lab[E[:,0]],lab[E[:,1]]);n=lab.copy();np.minimum.at(n,E[:,0],m);np.minimum.at(n,E[:,1],m);n=n[n]
        if (n==lab).all():break
        lab=n
    ids,inv=np.unique(lab[w],return_inverse=True);k=len(ids);lo=np.full((k,3),1e9);hi=-lo;np.minimum.at(lo,inv,P);np.maximum.at(hi,inv,P);return inv,lo,hi
def facce(me):return np.array([p.vertices[0] for p in me.polygons])
def togli(o,faces):
    bm=bmesh.new();bm.from_mesh(o.data);bm.faces.ensure_lookup_table();bmesh.ops.delete(bm,geom=[bm.faces[int(i)] for i in faces],context='FACES');bm.to_mesh(o.data);bm.free()
def stacca(o,faces,name):
    Sx=set(int(i) for i in faces);bm=bmesh.new();bm.from_mesh(o.data);bm.faces.ensure_lookup_table();n=bm.copy();n.faces.ensure_lookup_table()
    bmesh.ops.delete(n,geom=[f for i,f in enumerate(n.faces) if i not in Sx],context='FACES');bmesh.ops.delete(bm,geom=[f for i,f in enumerate(bm.faces) if i in Sx],context='FACES')
    d=bpy.data.meshes.new(name);n.to_mesh(d);bm.to_mesh(o.data);n.free();bm.free()
    for m in o.data.materials:d.materials.append(m)
    q=bpy.data.objects.new(name,d);S.collection.objects.link(q);return q
# ---------- materiali
def mat(n,c,metal=0,rough=.5,alpha=1,coat=0,tex=None,emit=None,forza=1):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];lin=lambda v:((v+.055)/1.055)**2.4 if v>.04045 else v/12.92
    b.inputs['Base Color'].default_value=(*[lin(v) for v in c],1);b.inputs['Metallic'].default_value=metal;b.inputs['Roughness'].default_value=rough;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.05
    if alpha<1:b.inputs['Alpha'].default_value=alpha;m.surface_render_method='BLENDED'
    if tex:
        t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=tex;m.node_tree.links.new(t.outputs[0],b.inputs['Base Color'])
        if emit=='tex':m.node_tree.links.new(t.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=forza
    if emit and emit!='tex':b.inputs['Emission Color'].default_value=(*[lin(v) for v in emit],1);b.inputs['Emission Strength'].default_value=forza
    return m
def immagine(nome):
    m=bpy.data.materials[nome]
    for l in m.node_tree.links:
        if l.to_socket.name=='Base Color':
            n=l.from_node
            while n.type!='TEX_IMAGE':n=next(k.from_node for k in n.inputs if False) if False else next(x.links[0].from_node for x in n.inputs if x.links)
            return n.image
IM={k:immagine(v) for k,v in(('faro','EXT_FrontLights'),('fanale','EXT_RearLight'),('stemma','EXT_Logos'),('scritta','EXT_Logos_alfa.4'),('gomma','EXT_Tire'),('griglia','EXT_Grid_NM'))}
atlante=bpy.data.images.new('livrea_polizia',N,N,alpha=False)
V={'vernice':mat('vernice',(1,1,1),.0,.3,coat=1,tex=atlante),'vetro':mat('vetro',(.03,.04,.05),0,.04,.52),'lente':mat('lente',(.8,.86,.92),0,.02,.08),'nero_lucido':mat('nero_lucido',(.03,.03,.035),0,.12),
 'nero':mat('nero',(.07,.07,.075),0,.55),'nero_opaco':mat('nero_opaco',(.045,.045,.05),0,.9),'cromo':mat('cromo',(.86,.87,.88),1,.13),'riflettore':mat('riflettore',(.8,.82,.85),1,.2),'specchio':mat('specchio',(.9,.92,.95),1,.02),
 'faro':mat('faro',(1,1,1),.3,.25,tex=IM['faro']),'fanale':mat('fanale',(1,1,1),.1,.15,tex=IM['fanale'],emit='tex',forza=.35),'stemma':mat('stemma',(1,1,1),.3,.3,tex=IM['stemma']),
 'interno':mat('interno',(.13,.13,.14),0,.8),'interno_chiaro':mat('interno_chiaro',(.3,.3,.31),.2,.5),'gomma':mat('gomma',(.045,.045,.047),0,.86),'cerchio':mat('cerchio',(.74,.74,.73),.9,.3),'disco':mat('disco',(.3,.3,.31),1,.5),'pinza':mat('pinza',(.35,.35,.36),.7,.45),
 'cupola':mat('cupola',(.62,.66,.7),0,.05,.38),'lamp_blu':mat('lamp_blu',(.05,.16,.85),0,.08,.93,emit=(.05,.2,1),forza=.5),'luce':mat('luce',(1,1,1),0,.3,emit=(.92,.96,1),forza=5),'lampo':mat('lampo',(.5,.75,1),0,.2,emit=(.25,.55,1),forza=6)}
def dove(n):
    for k,v in(('EXT_Carpaint','vernice'),('EXT_BrakeDisk_0','riflettore'),('EXT_FrontLights','faro'),('EXT_Glass_Black','nero_lucido'),('EXT_Glass_generic','vetro'),('EXT_Grid','nero'),('EXT_Logos_alfa.4',None),('EXT_Logos','stemma'),('EXT_Mechanics','nero_opaco'),
     ('EXT_METAL_Alu','cromo'),('EXT_METAL_Chrome','cromo'),('EXT_Mirror','specchio'),('EXT_Plastic','nero'),('EXT_RearLight','fanale'),('INT_METAL','interno_chiaro'),('INT_Carbon','interno_chiaro'),('INT_Audio_light','interno_chiaro'),('INT_SeatBelts','interno_chiaro'),
     ('INT_DISPLAY',None),('INT_Decals',None),('INT_Seams',None),('INT_QV',None),('INT_','interno'),('EXT_caliper','pinza'),('material_0','pinza'),('GEO_','nero_opaco'),('Cockpit',None)):
        if n.startswith(k):return v
    return None
ruote=[o for o in M if o.name.startswith('GEO_Rim_Base')];corpo=[o for o in M if o not in ruote]
R0={}
for o in corpo:
    n=o.data.materials[0].name;w=dove(n)
    if w is None:bpy.data.objects.remove(o);continue
    if n=='EXT_Glass_generic':
        inv,lo,hi=comps(o.data);luci=((lo[:,1]<-1.5)|(lo[:,2]<.95)&(hi[:,1]>1.7));q=stacca(o,np.where(luci[inv[facce(o.data)]])[0],'lenti');q.data.materials.clear();q.data.materials.append(V['lente']);R0.setdefault('lente',[]).append(q)
    if n=='EXT_METAL_Chrome':
        # via i listelli orizzontali della griglia QV: qui c'e' il nido d'ape. Lo scudetto cromato si allarga fino al bordo
        inv,lo,hi=comps(o.data);F=inv[facce(o.data)];lis=(hi[:,1]<-2.05)&(hi[:,0]<.13)&(lo[:,0]>-.13)&(hi[:,2]-lo[:,2]<.03);P=pts(o.data);scu=(lo[:,2]>.34)&(lo[:,2]<.42)&(hi[:,2]>.72)&(hi[:,0]<.2)&(lo[:,1]<-2.1);v=scu[inv]
        VS=P[v].copy();P[v,0]*=1.13;P[v,2]=(P[v,2]-.57)*1.06+.565;o.data.vertices.foreach_set('co',P.ravel());togli(o,np.where(lis[F])[0]);o.data.update()
    o.data.materials.clear();o.data.materials.append(V[w]);R0.setdefault(w,[]).append(o)
def unisci(L,nome):
    for o in L:
        me=o.data;u=me.uv_layers
        for x in list(u)[1:]:u.remove(x)
        if not u:u.new(name='UVMap')
        u[0].name='UVMap'
        for c in list(me.color_attributes):me.color_attributes.remove(c)
        v=np.empty(len(me.loops)*3,np.float32);me.corner_normals.foreach_get('vector',v);t=me.attributes.get('nrm') or me.attributes.new('nrm','FLOAT_VECTOR','CORNER');t.data.foreach_set('vector',v)
    bpy.ops.object.select_all(action='DESELECT')
    for o in L:o.select_set(True)
    bpy.context.view_layer.objects.active=L[0]
    if len(L)>1:bpy.ops.object.join()
    o=bpy.context.object;o.name=nome;return o
G={k:unisci(L,k) for k,L in R0.items()}
# ---------- livrea
def png(n):
    i=bpy.data.images.load(os.path.join(QUI,n+'.png'));i.colorspace_settings.name='Non-Color';w,h=i.size;p=np.array(i.pixels[:],np.float32).reshape(h,w,-1)[::-1,:,0];bpy.data.images.remove(i);return p
TX={k:png(k) for k in('fianco','cofano','n113')}
def timbro(t,u,v):
    # campiona la scritta: u,v da 0 a 1, v verso il basso
    h,w=t.shape;ok=(u>=0)&(u<1)&(v>=0)&(v<1);x=np.clip(u*(w-1),0,w-1.001);y=np.clip(v*(h-1),0,h-1.001);i,j=y.astype(int),x.astype(int);fy,fx=y-i,x-j
    return np.where(ok,(t[i,j]*(1-fx)+t[i,j+1]*fx)*(1-fy)+(t[i+1,j]*(1-fx)+t[i+1,j+1]*fx)*fy,0)
def morbida(p,n=14):
    # Catmull-Rom: le fasce sono curve, non spezzate
    p=np.array(p,float);q=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);o=[]
    for i in range(1,len(q)-2):
        a,b,c,d=q[i-1:i+3];t=np.linspace(0,1,n,endpoint=False)[:,None];o.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return np.vstack(o+[p[-1:]])
def dist(p,X,Y):
    d=np.full(X.shape,9.)
    for a,b in zip(p[:-1],p[1:]):
        v=b-a;l=(v**2).sum()+1e-12;t=np.clip(((X-a[0])*v[0]+(Y-a[1])*v[1])/l,0,1);d=np.minimum(d,np.hypot(X-a[0]-t*v[0],Y-a[1]-t*v[1]))
    return d
def dentro(p,X,Y):
    s=np.zeros(X.shape,bool)
    for a,b in zip(p,np.roll(p,-1,0)):
        c=(a[1]>Y)!=(b[1]>Y);s^=c&(X<(b[0]-a[0])*(Y-a[1])/(b[1]-a[1]+1e-12)+a[0])
    return s
col=lambda *c:np.array(c,np.float32)/255
BLU,BIANCO,ROSSO,VERDE,RIGA,NERO=col(78,121,184),col(236,238,239),col(196,26,40),col(0,122,68),col(66,104,170),col(16,16,18)
# bordo basso del bianco sul fianco (y,z), poi le fasce sul cofano (|x|,y) e sul frontale (|x|,z)
LY,LZ=zip(*morbida([(-1.34,1.10),(-1.2,.935),(-1.08,.906),(-.95,.871),(-.85,.846),(-.775,.829)],8),(-.74,.830),(0,.850),(1.2,.884),(1.8,.901),(2.2,.91))
CO=morbida([(.755,-1.17),(.715,-1.34),(.662,-1.52),(.600,-1.67),(.545,-1.81),(.506,-1.97)]);CI=morbida([(.262,-1.97),(.305,-1.88),(.385,-1.72),(.50,-1.48),(.615,-1.22),(.695,-1.0),(.735,-.87),(.77,-.74)])
FO=morbida([(.506,.80),(.489,.745),(.466,.692),(.430,.648),(.370,.620),(.285,.604),(.215,.589),(.165,.566),(.130,.530),(.105,.490)]);FI=morbida([(.262,.80),(.228,.768),(.187,.737),(.10,.70),(.05,.60),(.05,.49)])
COFANO=np.vstack([CO,CI,[[.80,-.74],[.80,-1.17]]]);FRONTE=np.vstack([FO,FI[::-1]])
PARAURTI=np.array([(.355,.462),(.40,.468),(.52,.468),(.575,.40),(.57,.292),(.48,.262),(.0,.275),(.0,.302),(.27,.304),(.325,.335)])
def pellicola(P,px,vista):
    # colore della vernice nel punto P: vale per ogni proiezione, quindi le fasce combaciano sempre
    x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);C=np.empty(P.shape,np.float32);C[:]=BLU;cop=lambda d:np.clip(.5-d/px,0,1)[...,None]
    def su(c,k):
        nonlocal C;C=C*(1-k)+c*k
    segno=lambda p,X,Y:dist(p,X,Y)*np.where(dentro(p,X,Y),-1,1)
    chiusa=lambda p:np.vstack([p,p[:1]])
    fr=(y<-1.97)&(z<.90);lat=~fr&((ax>.745)|(y>-.80));top=~fr&~lat
    # frontale e cofano
    d=np.where(fr,segno(chiusa(FRONTE),ax,z) if (fr).any() else 9,np.where(top,segno(chiusa(COFANO),ax,y),9))
    dl=np.where(fr,np.abs(dist(FO,ax,z)-.030),np.where(top&(y<-1.2),np.abs(dist(CO,ax,y)-.030),9))-.0045
    su(BIANCO,cop(d));su(RIGA,cop(dl)*cop(d+.012))
    # fianco: bianco sopra il tricolore fino al vetro e al montante posteriore
    e=z-np.interp(y,LY,LZ);tetto=np.interp(y,[-.82,-.74,-.45,.4,1.0,1.12,1.18,1.62,1.75,2.2],[.985,.975,1.0,1.03,1.2,1.33,1.338,1.302,1.27,1.27])
    port=np.interp(z,[1.0,1.08,1.3],[.648,.642,.588]);dietro=np.where(y>1.3,port-ax,-9)
    g=np.where(lat,np.maximum.reduce([-e,z-tetto,dietro,np.where(ax>.55,-9,9)]),9);su(BIANCO,cop(g));bi=cop(g)
    f=np.clip((-.30-y)/.30,0,1)[...,None]*np.where(lat,1,0)[...,None]
    fascia=lambda lo,hi:cop(np.maximum(lo-e,e-hi))
    su(ROSSO,fascia(.0,.0125)*f*bi);su(VERDE,fascia(.026,.043)*f*bi)
    lo=np.interp(y,[-.76,-.1,2.2],[.043,.050,.050]);hi=np.interp(y,[-.76,-.70,0,2.2],[.043,.054,.086,.086]);su(RIGA,fascia(lo,hi)*bi)
    # il tricolore nasce sfumando sul cofano
    dt=dist(CO,ax,y);ff=(np.clip((y+1.40)/.16,0,1)*top)[...,None];k=cop(d);su(ROSSO,cop(np.abs(dt-.006)-.0062)*k*ff);su(VERDE,cop(np.abs(dt-.0345)-.0085)*k*ff)
    # scritte
    if vista in 'LR':
        s=1 if vista=='L' else -1;u=((y-(-.56 if s>0 else .90))*s)/1.46;su(BIANCO,timbro(TX['fianco'],u,(.775-z+.018*(y+.56))/.235)[...,None])
        u=((y-(1.405 if s>0 else 1.535))*s)/.13;su(col(58,92,158),timbro(TX['n113'],u,(1.20-z)/.068)[...,None])
    if vista=='T':su(BIANCO,timbro(TX['cofano'],(x+.20)/.40,(-1.665-y)/.088)[...,None])
    if vista=='B':su(BIANCO,timbro(TX['cofano'],(.27-x)/.54,(.835-z)/.082)[...,None])
    # paraurti nero come nella foto
    if vista=='F':su(NERO,cop(segno(chiusa(PARAURTI),ax,z)))
    return C
def rgba(n):
    i=bpy.data.images.load(os.path.join(ARMA,n+'.png'));i.colorspace_settings.name='Non-Color';i.alpha_mode='CHANNEL_PACKED';w,h=i.size;p=np.array(i.pixels[:],np.float32).reshape(h,w,4)[::-1];bpy.data.images.remove(i);return p
if CC:
    NAVY,FASCIA=col(24,36,72),col(226,55,31);AR={k:rgba(k) for k in('fianco_l','fianco_r','cofano','targa')};SC=4.35/4.643
    # la V sul cofano: distanza dal muso e dal centro, misurate sulla vista dall'alto
    VI=np.array([(.014,.209),(.11,.274),(.213,.337),(.375,.402),(.538,.483),(.62,.534),(.883,.635),(.70,.605),(.497,.544),(.375,.493),(.244,.432),(.189,.376),(.223,.534),(.173,.422),(.091,.311)])
    VI=np.stack([VI[:,1],VI[:,0]*SC-2.16],1)
    def pellicola(P,px,vista):
        x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);C=np.empty(P.shape,np.float32);C[:]=NAVY;cop=lambda d:np.clip(.5-d/px,0,1)[...,None]
        def posa(k,u,v):
            nonlocal C;t=AR[k];a=timbro(t[...,3],u,v)[...,None];c=np.stack([timbro(t[...,i],u,v) for i in range(3)],-1)/np.maximum(a,1e-3);C=C*(1-a)+np.clip(c,0,1)*a
        if vista in 'LR':
            k='fianco_l' if vista=='L' else 'fianco_r';dietro=(y>1.22)&(z>1.085);yy=np.where(dietro,y-.075,y);zz=np.where(dietro,z+.015,z)
            posa(k,(16+(yy+2.175)/SC/.0022735)/2120,(736-zz/.0022735)/760)
        if vista in 'TF':
            d=dist(np.vstack([VI,VI[:1]]),ax,y)*np.where(dentro(VI,ax,y),-1,1);k=cop(d)*((z>.70)&(y<-1.2))[...,None];C=C*(1-k)+FASCIA*k
        if vista=='T':
            posa('cofano',(x+.33)/.66,(-1.70-y)/.132)
            t=np.maximum.reduce([ax-np.interp(y,[-.5,.4,1.35],[.555,.575,.52]),-.40-y,y-1.36,1.30-z]);k=cop(t);C=C*(1-k)+BIANCO*k
        return C
vern=G['vernice'];inv,lo,hi=comps(vern.data);Fv=facce(vern.data);spec=(lo[:,2]>.95)&(hi[:,2]<1.15)&(np.maximum(abs(lo[:,0]),abs(hi[:,0]))>.95)&(hi[:,1]<-.3);fspec=spec[inv[Fv]]
bm=bmesh.new();bm.from_mesh(vern.data);bm.faces.ensure_lookup_table();bmesh.ops.delete(bm,geom=[bm.faces[int(i)] for i in np.where(fspec)[0]],context='FACES');BV=BVHTree.FromBMesh(bm);bm.free()
# il frontale riparte esattamente dove finisce il cofano
za,zb=[BV.ray_cast(Vector((x,-1.968,3)),Vector((0,0,-1)))[0].z for x in(.506,.262)]
FO[:,1]=np.interp(FO[:,1],[.49,.62,.80],[.49,.62,za]);FI[:,1]=np.interp(FI[:,1],[.49,.72,.80],[.49,.72,zb]);FO=np.vstack([[[.506,.95]],FO]);FI=np.vstack([[[.262,.95]],FI]);FRONTE=np.vstack([FO,FI[::-1]])
Q=470.;q=330.;IMG=np.empty((N,N,3),np.float32);IMG[:]=NAVY if CC else BLU
CARTE={'L':(0,0,2044,588),'R':(0,588,2044,588),'T':(0,1176,1435,578),'F':(1440,1176,594,281),'B':(1440,1462,594,416)}
def raggi(v,scala=2):
    # una lettura della superficie ogni due pixel, poi interpolata: la forma e' liscia, i bordi restano netti
    x0,y0,w,h=CARTE[v];r=Q if v in 'LR' else q;U,W=np.meshgrid(np.arange(0,w+scala,scala),np.arange(0,h+scala,scala));P=np.zeros((*U.shape,3))
    for i in range(U.shape[0]):
        for j in range(U.shape[1]):
            u,k=U[i,j]/r,W[i,j]/r
            if v in 'LR':s=1 if v=='L' else -1;o,d,c,m=Vector((s*3,u-2.175,1.46-k)),Vector((-s,0,0)),0,s*.86
            elif v=='T':o,d,c,m=Vector((k-.875,u-2.175,4)),Vector((0,0,-1)),2,.9
            elif v=='F':o,d,c,m=Vector((u-.9,-4,.95-k)),Vector((0,1,0)),1,-2.1
            else:o,d,c,m=Vector((u-.9,4,1.46-k)),Vector((0,-1,0)),1,2.05
            h1=BV.ray_cast(o,d)[0];p=list(h1) if h1 else list(o)
            if not h1 or v in 'LR' and h1[0]*s<.3:p[c]=m
            P[i,j]=p
    yy,xx=np.meshgrid(np.arange(h)/scala,np.arange(w)/scala,indexing='ij');i,j=yy.astype(int),xx.astype(int);fy,fx=(yy-i)[...,None],(xx-j)[...,None];return (P[i,j]*(1-fx)+P[i,j+1]*fx)*(1-fy)+(P[i+1,j]*(1-fx)+P[i+1,j+1]*fx)*fy
for v,(x0,y0,w,h) in CARTE.items():
    r=Q if v in 'LR' else q;P=raggi(v);IMG[y0:y0+h,x0:x0+w]=pellicola(P,1/r,v)
# ritagli: nido d'ape, targhe, bianco degli specchi
HX,HY,HW,HH=8,1764,280,280;yy,xx=np.mgrid[0:HH,0:HW].astype(float);c=17.;rx,ry=c,c*np.sqrt(3);d=9e9
for ox,oy in((0,0),(c/2,ry/2)):
    X=(xx-ox+rx/2)%rx-rx/2;Y=(yy-oy+ry/2)%ry-ry/2;X,Y=abs(X),abs(Y);d=np.minimum(d,np.maximum(X,X*.5+Y*np.sqrt(3)/2))
IMG[HY:HY+HH,HX:HX+HW]=np.where((d>c/2-1.7)[...,None],col(62,63,66),np.where((d>c/2-2.9)[...,None],col(24,24,26),col(5,5,6)))
TXx,TXy,TW,TH=300,1770,420,128;t=np.empty((TH,TW,3),np.float32);t[:]=col(238,238,234);t[:,:46]=t[:,-46:]=col(20,72,160);t[:5]=t[-5:]=t[:,:5]=t[:,-5:]=col(40,60,110);IMG[TXy:TXy+TH,TXx:TXx+TW]=t
if CC:
    uu,vv=np.meshgrid((np.arange(TW)+.5)/TW,(np.arange(TH)+.5)/TH);IMG[TXy:TXy+TH,TXx:TXx+TW]=np.stack([timbro(AR['targa'][...,i],uu*.9999,vv*.9999) for i in range(3)],-1)
BXx,BXy=760,1780;IMG[BXy-8:BXy+40,BXx-8:BXx+40]=BIANCO;IMG[BXy-8:BXy+40,BXx+52:BXx+100]=BLU;IMG[BXy-8:BXy+40,BXx+112:BXx+160]=NERO
if CC:IMG[BXy-8:BXy+40,BXx-8:BXx+100]=NAVY
buf=np.ones((N,N,4),np.float32);buf[...,:3]=IMG[::-1];atlante.pixels.foreach_set(buf.ravel());atlante.update();atlante.pack()
def uvpx(px,py):return (px/N,1-py/N)
def dipingi(me):
    U=me.uv_layers[0].data
    for p in me.polygons:
        n=p.normal;c=p.center;ax=abs(c.x);sp=c.z>.95 and c.z<1.15 and ax>.79 and c.y<-.3
        if n.y<-.55 and c.z<.93 and c.y<-1.5:k='F'
        elif n.y>.6 and c.y>1.2:k='B'
        elif abs(n.x)>.5 or ax>.86:k='L' if n.x>0 else 'R'
        else:k='T'
        # facce nascoste alla proiezione (bordi, battute, sottoporta): tinta unita del punto in cui stanno
        dv={'L':(1,0,0),'R':(-1,0,0),'T':(0,0,1),'F':(0,-1,0),'B':(0,1,0)}[k];h0=None if sp else BV.ray_cast(c+Vector(dv)*3,-Vector(dv))[0];macchia=None
        if h0 and (h0-c).dot(Vector(dv))>.03:macchia=60*(2 if c.y<-1.85 and ax<.57 and c.z<.48 else 0 if c.y>-1.2 and 0<c.z-np.interp(c.y,LY,LZ)<.17 and ax>.6 else 1)
        x0,y0,w,h=CARTE[k]
        for i in p.loop_indices:
            x,y,z=me.vertices[me.loops[i].vertex_index].co
            if sp:U[i].uv=uvpx(BXx+16,BXy+16);continue
            if macchia is not None:U[i].uv=uvpx(BXx+16+macchia,BXy+16);continue
            u,v=((y+2.175)*Q,(1.46-z)*Q) if k in 'LR' else ((y+2.175)*q,(x+.875)*q) if k=='T' else ((x+.9)*q,(.95-z)*q) if k=='F' else ((x+.9)*q,(1.46-z)*q)
            U[i].uv=uvpx(x0+min(max(u,.5),w-.5),y0+min(max(v,.5),h-.5))
dipingi(vern.data)
# ---------- pezzi nuovi
def nuovo(nome,vs,fs,m,uv=None,liscio=True):
    me=bpy.data.meshes.new(nome);me.from_pydata([tuple(map(float,v)) for v in vs],[],fs);me.materials.append(V[m]);l=me.uv_layers.new(name='UVMap')
    if uv:
        for p in me.polygons:
            for i in p.loop_indices:l.data[i].uv=uv[me.loops[i].vertex_index]
    if liscio:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=bpy.data.objects.new(nome,me);S.collection.objects.link(o);return o
def scatola(nome,c,s,m,r=.01,seg=3):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=s,verts=bm.verts);bmesh.ops.bevel(bm,geom=bm.edges[:],offset=r,segments=seg,profile=.5,affect='EDGES');bmesh.ops.translate(bm,vec=c,verts=bm.verts);me=bpy.data.meshes.new(nome);bm.to_mesh(me);bm.free()
    me.materials.append(V[m]);me.uv_layers.new(name='UVMap');me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));o=bpy.data.objects.new(nome,me);S.collection.objects.link(o);return o
def giro(prof,n,m,nome='giro'):
    # solido di rotazione attorno a X: prof = [(x,raggio)]
    vs=[(x,r*np.cos(t),r*np.sin(t)) for t in np.linspace(0,2*np.pi,n,endpoint=False) for x,r in prof];k=len(prof);return nuovo(nome,vs,[(i*k+j,i*k+j+1,(i+1)%n*k+j+1,(i+1)%n*k+j) for i in range(n) for j in range(k-1)],m)
tetto=lambda x,y:BV.ray_cast(Vector((x,y,3)),Vector((0,0,-1)))[0].z
extra=[]
# scudetto a nido d'ape dietro la cornice cromata
yb=lambda z:float(np.interp(z,[VS[:,2].min(),VS[:,2].max()],[VS[VS[:,2]<VS[:,2].min()+.05,1].mean(),VS[VS[:,2]>VS[:,2].max()-.06,1].mean()]))-.004
g=[(-.165,.735),(.165,.735),(.12,.62),(.075,.52),(.0,.355),(-.075,.52),(-.12,.62)];extra.append(nuovo('nido',[(x,yb(z),z) for x,z in g],[(0,1,2,3,4,5,6)][::1],'vernice',[uvpx(HX+(x+.17)/.34*HW,HY+(.74-z)/.39*HH) for x,z in g],False))
def targa(cx,cz,segno):
    # targa bianca con le bande blu, appoggiata al paraurti
    o,nr,_,_=BV.ray_cast(Vector((cx,segno*4,cz)),Vector((0,-segno,0)));nr=Vector((nr.x*.6,nr.y,nr.z*.5)).normalized();nr=nr if nr.y*segno>0 else -nr;dx=Vector((0,0,1)).cross(nr).normalized();dz=nr.cross(dx);c=o+nr*(.034 if CC and segno>0 else .012);w,h=.18,.055
    vs=[c-dx*w-dz*h,c+dx*w-dz*h,c+dx*w+dz*h,c-dx*w+dz*h];b=[p-nr*.03 for p in vs];uv=[uvpx(TXx+3,TXy+TH-3),uvpx(TXx+TW-3,TXy+TH-3),uvpx(TXx+TW-3,TXy+3),uvpx(TXx+3,TXy+3)]
    extra.append(nuovo('targa',vs,[(0,1,2,3)],'vernice',uv,False));extra.append(nuovo('targa_b',vs+b,[(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],'nero',None,False))
targa(.36,.535,-1);targa(0,.60,1)
# barra lampeggiante: due gruppi blu ai lati, corpo nero al centro, faro blu davanti
YB=.46 if CC else .26;zt=tetto(0,YB);zl=tetto(.47,YB)
if CC:
    # barra della scheda: estremi blu a led, corpo centrale trasparente con i moduli neri, piedi scuri
    extra.append(scatola('barra',(0,YB,zt+.050),(.96,.235,.018),'nero',.006))
    for s in(1,-1):extra.append(scatola('piede',(s*.385,YB,(zl+zt+.05)/2),(.15,.17,zt+.056-zl),'nero_lucido',.012));extra.append(scatola('blu',(s*.372,YB,zt+.093),(.245,.265,.070),'lamp_blu',.026,4));extra.append(scatola('spec',(s*.372,YB,zt+.090),(.17,.10,.042),'riflettore',.008,1))
    extra.append(scatola('corpo',(0,YB,zt+.091),(.50,.250,.064),'cupola',.020,4))
    for i in(-2,-1,0,1,2):extra.append(scatola('modulo',(i*.092,YB,zt+.082),(.078,.17,.040),'nero_lucido' if i else 'nero',.006,1))
    for i in(-1.5,-.5,.5,1.5):
        for q in(1,-1):extra.append(scatola('led',(i*.092,YB+q*.088,zt+.084),(.05,.006,.024),'riflettore',.002,1))
for s in(1,-1) if not CC else ():extra.append(scatola('piede',(s*.40,YB,zl+.012),(.06,.10,.05),'nero',.008))
if not CC:extra.append(scatola('barra',(0,YB,zt+.040),(1.10,.17,.030),'nero',.012));extra.append(scatola('barra2',(0,YB,zt+.076),(.50,.13,.050),'nero_lucido',.018))
for i in(-1,0,1) if not CC else ():extra.append(scatola('led',(i*.13,YB-.066,zt+.078),(.085,.006,.022),'riflettore',.002,1))
for s in(1,-1) if not CC else ():extra.append(scatola('blu',(s*.405,YB,zt+.090),(.30,.19,.078),'lamp_blu',.034,4));extra.append(scatola('spec',(s*.405,YB,zt+.085),(.24,.05,.05),'riflettore',.01,1))
YF=-.07 if CC else .01;zf=tetto(0,YF);prof=[(-.13,.035),(-.10,.070),(-.03,.095),(.05,.10),(.10,.085),(.13,.04)]
vs=[(x*.72,YF+y,zf-.004+h*np.cos(t)) for y,h in prof for t,x in [(t,.10*np.sin(t)*(.75+h*2.5)) for t in np.linspace(-np.pi/2,np.pi/2,11)]];extra.append(nuovo('faro_tetto',vs,[(i*11+j,i*11+j+1,(i+1)*11+j+1,(i+1)*11+j) for i in range(5) for j in range(10)]+[tuple(range(10,-1,-1)),tuple(range(55,66))],'cupola' if CC else 'lamp_blu'))
if CC:extra+=[scatola('base_faro',(0,YF+.005,zf+.018),(.215,.30,.034),'nero_opaco',.012),scatola('faro_int',(0,YF+.015,zf+.052),(.09,.10,.052),'nero_lucido',.012),scatola('faro_oc',(0,YF-.040,zf+.055),(.062,.008,.036),'riflettore',.003,1)]
za=tetto(0,1.12);o=nuovo('antenna',[(r*np.cos(t),1.12+r*np.sin(t)+k*.20,za+k*.50) for k,r in((0,.0045),(1,.0018)) for t in np.linspace(0,2*np.pi,6,endpoint=False)],[(i,(i+1)%6,6+(i+1)%6,6+i) for i in range(6)],'nero');extra+=[o,scatola('base_ant',(0,1.12,za+.008),(.04,.06,.022),'nero',.008)]
lampi=[]
for s,n in((1,'lampo_l'),(-1,'lampo_r')):
    if CC:
        pz=[scatola(n,(s*.372+i*.050,YB+q*.128,zt+.095),(.036,.014,.030),'lampo',.004,2) for i in(-1.5,-.5,.5,1.5) for q in(1,-1)]+[scatola(n,(s*(.497),YB,zt+.095),(.010,.13,.030),'lampo',.003,2)]
        h=BV.ray_cast(Vector((s*.52,-4,.335)),Vector((0,1,0)))[0];pz.append(scatola(n,(s*.50,(h.y if h else -2.03)-.004,.335),(.13,.014,.018),'lampo',.004,2));o=unisci(pz,n)
    else:o=scatola(n,(s*.405,YB,zt+.090),(.304,.194,.082),'lampo',.036,4)
    lampi.append(o)
# fari accesi come nella foto: proiettore, cinque led di posizione, fendinebbia
bm=bmesh.new();bm.from_mesh(G['lente'].data);BL=BVHTree.FromBMesh(bm);bm.free()
for s in(1,-1):
    for x,z,r,g in((.655,.706,.034,.055),(.588,.777,.0085,.022),(.574,.752,.0085,.022),(.560,.727,.0085,.022),(.552,.702,.0085,.022),(.573,.371,.024,.02)):
        h=BL.ray_cast(Vector((s*x,-4,z)),Vector((0,1,0)))[0] or BV.ray_cast(Vector((s*x,-4,z)),Vector((0,1,0)))[0]
        if h:
            y=h.y+g;vs=[(s*x+r*np.cos(t),y,z+r*np.sin(t)) for t in np.linspace(0,2*np.pi,14,endpoint=False)]+[(s*x,y-r*.35,z)];extra.append(nuovo('luce',vs,[(i,(i+1)%14,14) for i in range(14)],'luce'))
# ---------- ruote: gomma del modello, cerchio in lega a 20 razze sottili
W4=[]
for nome,base,s in(('wheel_lf','GEO_Rim_Base1_',1),('wheel_rf','GEO_Rim_Base_',-1),('wheel_lr','GEO_Rim_Base4_',1),('wheel_rr','GEO_Rim_Base3_',-1)):
    L=[o for o in bpy.data.objects if o.name.startswith(base)];T=next(o for o in L if 'Tire' in o.name);D=next(o for o in L if 'BrakeDisk' in o.name);A=next(o for o in L if 'Logos' in o.name);P=pts(T.data);C=(P.min(0)+P.max(0))/2;C=Vector(map(float,C))
    for o in(T,D,A):o.data.transform(Matrix.Translation(-C))
    P=pts(T.data);r=np.hypot(P[:,1],P[:,2]);R=r.max();r0=r.min();k=np.interp(r,[r0,R*.93,R],[.222,R*.93,R])/r;P[:,1]*=k;P[:,2]*=k;T.data.vertices.foreach_set('co',P.ravel());T.data.update();xo=P[:,0].max() if s>0 else -P[:,0].min()
    P=pts(D.data);P[:,1:]*=.74;D.data.vertices.foreach_set('co',P.ravel());D.data.update();P=pts(A.data);P[:,0]+=s*(xo-.026)-P[:,0].mean();P[:,1:]*=.82;A.data.vertices.foreach_set('co',P.ravel());A.data.update()
    for o,m in((T,'gomma'),(D,'disco'),(A,'stemma')):o.data.materials.clear();o.data.materials.append(V[m])
    X=xo-.012;parti=[T,D,A,giro([(X-.17,.205),(X-.16,.216),(X-.03,.214),(X-.008,.219),(X+.004,.226),(X+.003,.233),(X-.012,.236)],56,'cerchio'),giro([(X-.055,.0),(X-.055,.075),(X-.030,.078),(X-.018,.064),(X-.012,.036),(X-.014,.031),(X-.022,.0)],36,'cerchio')]
    parti.append(giro([(X-.075,.0),(X-.075,.212)],40,'nero_opaco'))
    vs,fs=[],[];n=20;sez=[(-1,-.022),(-1,-.004),(-.55,.0),(.55,.0),(1,-.004),(1,-.022)];rr=[.058,.085,.12,.155,.19,.222]
    for i in range(n):
        b=len(vs)
        for j,r in enumerate(rr):
            t=2*np.pi*i/n+.16*((j/5)**1.5);w=float(np.interp(j,[0,1,4,5],[.0062,.0055,.0068,.0092]));x=X+float(np.interp(j,[0,1,2,3,4,5],[-.018,-.013,-.008,-.004,-.001,0]))
            for u,dx in sez:vs.append((x+dx,r*np.cos(t)-u*w*np.sin(t),r*np.sin(t)+u*w*np.cos(t)))
        for j in range(5):
            for m in range(5):fs.append((b+j*6+m,b+j*6+m+1,b+(j+1)*6+m+1,b+(j+1)*6+m))
    parti.append(nuovo('razze',vs,fs,'cerchio'))
    vs,fs=[],[]
    for i in range(5):
        t=2*np.pi*i/5+.3;b=len(vs);vs+=[(X-.0165,.049*np.cos(t)+.0075*np.cos(k),.049*np.sin(t)+.0075*np.sin(k)) for k in np.linspace(0,2*np.pi,8,endpoint=False)];fs.append(tuple(range(b,b+8)))
    parti.append(nuovo('dadi',vs,fs,'nero'))
    if s<0:
        for o in parti[3:]:
            o.data.transform(Matrix.Scale(-1,4,(1,0,0)));o.data.flip_normals()
    for o in parti[3:]:
        bm=bmesh.new();bm.from_mesh(o.data)
        # le facce guardano fuori: verso l'esterno dell'auto o lontano dal mozzo
        for f in bm.faces:
            c=f.calc_center_median();f.normal_update();fuori=Vector((s,0,0)) if abs(f.normal.x)>.5 else None
            if fuori and f.normal.dot(fuori)<0:f.normal_flip()
        bm.to_mesh(o.data);bm.free()
    for o in L:
        if o not in(T,D,A):bpy.data.objects.remove(o)
    w=unisci(parti,nome);w.location=C;W4.append(w)
for m in('cerchio','nero_opaco'):V[m].use_backface_culling=False
# INTERO=1: l'auto da guidare, tutta in un pezzo e senza interni (li fa il gioco), coi nomi dei materiali delle auto da strada
INTERO=bool(os.environ.get('INTERO'))
if INTERO:
    for k in('interno','interno_chiaro','specchio'):
        if k in G:bpy.data.objects.remove(G.pop(k))
# ---------- meno poligoni dove non si vede, poi sportello e unione
RID={'nero':.42,'riflettore':.3,'cromo':.5,'fanale':.6,'interno':.16,'interno_chiaro':.3,'nero_opaco':.6,'lente':.8,'vetro':.9}
def tri(o):o.data.calc_loop_triangles();return len(o.data.loop_triangles)
def riduci(o,k):
    m=o.modifiers.new('d','DECIMATE');m.ratio=k;m.use_collapse_triangulate=True;bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier='d')
Zr,Yr=(.26,.45,.58,.77,1.0,1.06,1.38),(.352,.314,.302,.318,.393,.405,.485)
porta=[]
for k,o in () if INTERO else G.items():
    c=np.array([p.center[:] for p in o.data.polygons]);yr=np.interp(c[:,2],Zr,Yr);xs=.66 if k.startswith('interno') else .5
    d=(c[:,0]>xs)&(c[:,1]>-.766)&(c[:,1]<yr)&(c[:,2]>.264)
    if k=='vernice':d&=(c[:,2]<np.interp(c[:,1],[-.77,-.73,-.70,.4],[.93,.95,1.0,1.03]))|(c[:,0]>.79)&(c[:,2]>.95)&(c[:,2]<1.15)
    elif k.startswith('interno'):d&=c[:,2]<1.03
    elif k in('lente','faro','fanale','riflettore','stemma','pinza','nero_opaco'):d&=False
    if d.any():porta.append(stacca(o,np.where(d)[0],'p_'+k))
for o in list(G.values())+porta:
    k=o.name.replace('p_','').split('.')[0]
    if k in RID and len(o.data.polygons)>200:riduci(o,RID[k])
if INTERO:
    for w in W4:w.data.transform(Matrix.Translation(w.location));w.location=(0,0,0)
    G['ruote']=unisci(W4,'ruote');W4=[]
corpo=unisci(list(G.values())+extra,'car');P0=Vector((.84,-.745,0));dk=0
door=corpo if INTERO else unisci(porta,'door_l')
if INTERO:P0=Vector((0,0,0))
door.data.transform(Matrix.Translation(-P0));door.location=P0
# faccia interna dello sportello, scura
if INTERO:
    door=scatola('finta',(0,0,.5),(.01,.01,.01),'vernice',.001,1);door.data.attributes.new('nrm','FLOAT_VECTOR','CORNER')
bm=bmesh.new();bm.from_mesh(door.data);vi=[i for i,m in enumerate(door.data.materials) if m.name=='vernice'][0];g=bmesh.ops.duplicate(bm,geom=[f for f in bm.faces if f.material_index==vi and f.calc_center_median().z<.95]);nf=[x for x in g['geom'] if isinstance(x,bmesh.types.BMFace)];nv=[x for x in g['geom'] if isinstance(x,bmesh.types.BMVert)]
bmesh.ops.reverse_faces(bm,faces=nf);door.data.materials.append(V['interno']) if 'interno' not in [m.name for m in door.data.materials] else None;ii=[m.name for m in door.data.materials].index('interno');nl=bm.loops.layers.float_vector.get('nrm')
for f in nf:
    f.material_index=ii
    for l in f.loops:l[nl]=(-1,0,0)
for v in nv:v.co.x-=.045
bm.to_mesh(door.data);bm.free()
def renorm(o):
    t=o.data.attributes.get('nrm')
    if not t:return
    v=np.empty(len(o.data.loops)*3,np.float32);t.data.foreach_get('vector',v);v=v.reshape(-1,3);l=np.linalg.norm(v,axis=1,keepdims=True);v=np.where(l>1e-4,v/np.maximum(l,1e-6),[0,0,1]);o.data.attributes.remove(t);o.data.normals_split_custom_set(v.tolist())
tutti=[corpo]+([] if INTERO else [door])+W4+lampi
if INTERO:
    for k,n in(('vetro','glass'),('gomma','tire'),('cerchio','rim'),('fanale','taillight'),('faro','headlight'),('nero','plastic'),('cromo','chrome')):V[k].name=n
for o in tutti:
    if o not in lampi:renorm(o)
    u={p.material_index for p in o.data.polygons}
    for i in reversed(range(len(o.data.materials))):
        if i not in u:o.data.materials.pop(index=i)
for o in list(bpy.data.objects):
    if o not in tutti:bpy.data.objects.remove(o)
bpy.ops.export_scene.gltf(filepath=DST,export_format='GLB',export_animations=False,export_image_format='WEBP',export_image_quality=88,export_draco_mesh_compression_enable=True,export_draco_position_quantization=14,export_draco_normal_quantization=10,export_draco_texcoord_quantization=14)
P=pts(corpo.data);print('P giulietta',{o.name:tri(o) for o in tutti},'totale',sum(tri(o) for o in tutti),os.path.getsize(DST)//1024,'KB','ingombro',P.min(0).round(2),P.max(0).round(2),'ruota',[round(v,3) for v in W4[0].location] if W4 else '-','barra',round(zt+.09,3),YB)
if len(a)>2:
    atlante.filepath_raw=a[2]+'/atlante.png';atlante.file_format='PNG';atlante.save()
