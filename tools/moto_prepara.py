# Prepara le moto della concessionaria: misure vere, materiali per ruolo e pezzi che si muovono davvero.
# uso: blender -b --factory-startup -P moto_prepara.py -- <cartella sorgenti> <uscita> nome … [--prova]
# Pezzi in uscita: corpo, sterzo (manubrio, piastre, foderi alti), forcella (foderi bassi, parafango, pinze), wheel_lf, wheel_lr, polizia
# Muso verso -Y in Blender (come car_shop.py). --prova colora i pezzi per controllarli a occhio.
import bpy,sys,os,math,re,numpy as np
from mathutils import Matrix,Vector
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
TURN={'+y':math.pi,'-y':0,'-x':math.pi/2,'+x':-math.pi/2}
# muso, lunghezza vera (m), inclinazione del canotto, triangoli, e regole dei pezzi (vedi classifica)
# barra=[z minima, quanto indietro] manubrio; carena=True: davanti c'e' una carena fissa; taglio=True: scansione in un pezzo solo
B={
 'xdiavel':dict(wb=1.615,muso='-y',l=2.235,rake=30,tri=86000,barra=[.92,.42]),
 'roadking':dict(dritta=1,piastre=.17,girato=.2,wb=1.625,muso='-y',l=2.43,rake=26,tri=90000,barra=[.98,.62],file='hdpolizia'),
 'hdfxt':dict(dritta=1,girato=.2,wb=1.7,muso='-y',l=2.4,rake=32,tri=60000,barra=[1.06,.62]),
 'fatboy':dict(wb=1.635,muso='+y',l=2.395,rake=32,tri=80000,barra=[.92,.62]),
 'cb750':dict(girato=.17,wb=1.47,muso='-y',l=2.2,rake=27,tri=60000,barra=[.9,.42]),
 'supersport':dict(wb=1.478,muso='-y',l=2.07,rake=24,tri=86000,barra=[.88,.3],carena=True),
 'gsxr':dict(wb=1.415,muso='+y',l=2.04,rake=23.8,tri=84000,barra=[.8,.3],carena=True),
 'panigale':dict(wb=1.469,muso='+y',l=2.11,rake=24.5,tri=88000,barra=[.8,.3],carena=True),
 'r3':dict(wb=1.38,muso='+y',l=2.09,rake=25,tri=60000,barra=[.85,.3],carena=True),
 'desmo':dict(wb=1.45,muso='+x',l=2.1,rake=23,tri=80000,barra=[.8,.3],carena=True),
 'monster':dict(wb=1.45,muso='+x',l=2.1,rake=24,tri=64000,taglio=True),
 'africa':dict(terra=.25,rollio=17,wb=1.575,muso='+x',l=2.33,rake=27.5,tri=80000,taglio=True),
 'h2r':dict(wb=1.455,muso='-y',l=2.23,rake=24.5,tri=66000,barra=[.8,.3],carena=True,para=.24),
 'f800r':dict(wb=1.526,muso='-y',l=2.145,rake=25,tri=80000,taglio=True),
 'bonneville':dict(wb=1.45,muso='+y',l=2.17,rake=25.5,tri=64000,taglio=True),
}
# ruolo dei materiali: (espressione sul nome, ruolo, colore o None per tenere il suo). Gli altri si ricavano dai valori.
RUOLI={
 'xdiavel':[('^silver','metal',(.34,.35,.37)),('^material$','metal',(.045,.045,.05)),('^b_body','paint',(.012,.012,.014)),('^g_body','metal',(.12,.12,.13)),('^black_m','plastic',None),('^tire','tyre',None),('^w_body','metal',(.5,.5,.52)),('^glass','glass',None),('^material_6','gloss',(.5,.01,.01)),('^r_glass','lens_stop',(.55,.01,.01)),('^y_body','metal',(.5,.33,.06)),('^o_glass','lens_freccia',(.9,.33,.02)),('^b_glass','gloss',(.008,.008,.01)),('decals','metal',(.6,.6,.6))],
 'roadking':[('^chrome','chrome',(.86,.87,.89)),('^rubber','plastic',(.02,.02,.022)),('^main_color','paint',(.008,.009,.012)),('^(frame|engive)','metal',(.07,.07,.075)),('^Material_[12]','plastic',None),('^(material$|21_)','lens_stop',(.5,.01,.01)),('^white_glass','glass',None),('^red_glass','lens_stop',(.5,.01,.01)),('^seat','leather',(.03,.03,.032)),('^orange','lens_freccia',(.9,.33,.02)),('^tyre','tyre',None),('^side_wall','fianco',(.78,.77,.74)),('^19_','lens_faro',(.9,.92,.95)),('^police','gloss',(.85,.86,.88))],
 'hdfxt':[('^chrome','chrome',(.86,.87,.89)),('texture1gloss','gloss',None),('texture2mate','plastic',None),('^body_color','paint',(.24,.004,.012)),('texture3','metal',None),('^reflectors','lens_freccia',None),('^wingblack','plastic',(.02,.02,.02)),('^tire','tyre',None),('^black_chrome','gloss',(.02,.02,.022)),('^seat','leather',None),('^black','plastic',(.02,.02,.022)),('^brakedisc','disc',None),('^brakelight','lens_stop',None),('^spdglass','quadro',None),('^headlight','lens_faro',None),('^Mirror','mirror',None)],
 'cb750':[('^tex_chrome','chrome',None),('^tex_plastic','plastic',None),('^tex_seat','leather',None),('^black_chrome','gloss',(.02,.02,.022)),('^black','plastic',(.02,.02,.022)),('^material$','chrome',(.86,.87,.89)),('^tire','tyre',None),('^boby','paint',(.86,.43,.004)),('^headlights','lens_faro',None),('^chrome','chrome',(.86,.87,.89)),('^aluminium','metal',(.62,.63,.65)),('^brakedisc','disc',None),('^front_wing_double','plastic',(.02,.02,.02)),('^front_wing','chrome',(.86,.87,.89)),('^lines','scritta',None),('^bolts','metal',None),('^brakelight','lens_stop',None),('^honda','scritta',None),('^mirrors','mirror',None),('^material_18','plastic',None)],
 'supersport':[('^chrome','metal',(.6,.61,.63)),('^metal_black','metal',(.05,.05,.055)),('^metal_rough_plus','metal',(.3,.3,.32)),('^plastic_rough','plastic',(.025,.025,.027)),('^glass_clear','glass',None),('^paintRed','paint',(.46,.004,.006)),('^brakes','disc',None),('^metal_frey','metal',(.045,.045,.05)),('^tire','tyre',None),('^carpaint','paint',(.46,.004,.006)),('^(paintGold|goldChrome)','metal',(.55,.34,.08)),('^plasticOrange','gloss',(.8,.5,.05)),('^leather','leather',(.03,.03,.032)),('^glass_red','lens_stop',(.6,.01,.01)),('^glass_orange','lens_freccia',(.9,.33,.02)),('^decals','scritta',None),('^plasticRed','lens_stop',(.6,.02,.02))],
 'gsxr':[('^renan','plastic',(.02,.02,.022)),('Red\\.001$','paint',(.5,.006,.01)),('Paint_-_Black','gloss',(.8,.81,.83)),('^Material$','metal',(.5,.51,.53)),('^aluminium','metal',(.3,.3,.32)),('^Matte__FFCCCCCC$','metal',(.06,.06,.065)),('^Roue','tyre',None),('^Motor','metal',(.12,.12,.13)),('^Echape','metal',(.3,.27,.2)),('env_50','metal',(.6,.6,.62)),('^Material\\.00[23]','lens_faro',(.9,.92,.95)),('6BFFFFFF|662F2F2F','glass',None),('57CCCCCC','lens_faro',(.9,.92,.95)),('FF3C00|00FFC8','lens_freccia',(.9,.33,.02)),('FF0000$|B90000|8C0000','lens_stop',(.6,.01,.01)),('FF(00FF00|0000FF|FFFF00|FF6666)','plastic',(.02,.02,.022)),('^Material\\.001','plastic',(.02,.02,.022)),('gold|dourado','metal',(.55,.38,.1)),('FFFFFFFF','metal',(.5,.5,.52)),('branco','gloss',(.8,.81,.83))],
 'panigale':[('^Material\\.035','metal',(.07,.07,.075)),('^Material\\.038','metal',(.26,.26,.28)),('^(Material_black|hard_plastic)','plastic',(.02,.02,.022)),('^polish','metal',(.55,.56,.58)),('^heavy','metal',(.42,.43,.45)),('^body_black','gloss',(.02,.02,.023)),('^body_red_paint\\.001','plastic',(.02,.02,.03)),('^body_red_paint\\.00[24]','scritta',None),('^body_red','paint',(.5,.003,.008)),('^Material\\.0(30|31)','metal',(.3,.25,.16)),('^Material\\.02[689]','metal',(.62,.4,.08)),('^rubber','tyre',None),('^glass','glass',None),('^mirror','mirror',None),('^Material\\.0(27|34|37)','lens_faro',(.9,.92,.95))],
 'r3':[('^aluminio_blanco','gloss',(.82,.83,.85)),('^plastico_negro\\.001','paint',(.004,.045,.44)),('^plastico_negro','plastic',(.022,.022,.025)),('^plastico_blanco','metal',(.6,.45,.16)),('^ALUMINIO_negro','metal',(.05,.05,.055)),('^metal_azul','rim',(.01,.05,.3)),('^caucho','tyre',None),('^luces','lens_stop',(.6,.02,.01)),('^vidrio','glass',None)],
 'h2r':[('^silver','metal',(.5,.51,.54)),('^velg','rim',(.035,.035,.038)),('^engineblack','metal',(.07,.07,.075)),('^black_plastic','plastic',(.02,.02,.022)),('^greenstripe','gloss',(.05,.34,.012)),('^blackgloss','paint',(.012,.012,.015)),('^carbon','scritta',None),('^enginegray','metal',(.12,.12,.125)),('^gray','metal',(.1,.1,.105)),('^atom','paint',(.012,.012,.015)),('^(tire|tread)','tyre',None),('^charger','metal',(.42,.01,.01)),('^Color_A05','metal',(.5,.33,.07)),('^muffler','metal',(.05,.05,.055)),('^windshi','glass',None),('^glassben','lens_faro',(.9,.92,.95)),('^brakelightred','lens_stop',(.6,.01,.01)),('^jog','plastic',(.03,.03,.032))],
 'desmo':[('^velg','metal',(.05,.05,.055)),('^M_021615','foto',None),('Glass','glass',None),('^Concrete|^Charcoal$','tyre',None)],
 'fatboy':[('^chrome','chrome',(.86,.87,.89)),('^black_rubber|^tire','tyre',None),('^black_shiny','gloss',(.02,.02,.022)),('^black','plastic',(.022,.022,.024)),('^beige','paint',(.02,.075,.04)),('^seats','leather',(.03,.03,.032)),('^orange','lens_freccia',(.9,.33,.02)),('^light_red','lens_stop',(.6,.01,.01)),('^headlight','lens_faro',(.9,.92,.95)),('^Cylinder','metal',(.5,.51,.53))],
}
SCANSIONI=('monster','africa','f800r','bonneville')
def P(o):
    v=np.empty(len(o.data.vertices)*3,np.float32);o.data.vertices.foreach_get('co',v);return v.reshape(-1,3)
def comps(o):
    me=o.data;p=P(o);_,w=np.unique(np.round(p/.0002).astype(np.int64),axis=0,return_inverse=True);w=w.ravel()
    e=np.empty(len(me.edges)*2,np.int32);me.edges.foreach_get('vertices',e);e=w[e].reshape(-1,2);l=np.arange(w.max()+1)
    while True:
        m=np.minimum(l[e[:,0]],l[e[:,1]]);n=l.copy();np.minimum.at(n,e[:,0],m);np.minimum.at(n,e[:,1],m);n=n[n];n=n[n]
        if (n==l).all():break
        l=n
    _,c=np.unique(l[w],return_inverse=True);return c.ravel(),p
def ruolo(nome,m):
    b=next((x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'),None) if m.use_nodes else None
    if nome in SCANSIONI:return 'foto',None
    for r,k,c in RUOLI.get(nome,[]):
        if re.search(r,m.name):return k,c
    if not b:return 'foto',None
    c=b.inputs['Base Color'].default_value[:3];r=b.inputs['Roughness'].default_value;t=b.inputs['Metallic'].default_value;a=b.inputs['Alpha'].default_value;hi,lo=max(c),min(c)
    if b.inputs['Base Color'].links:return 'scritta',None
    if a<.95:return ('lens_stop',c) if hi-lo>.3 else ('glass',None)
    if hi-lo>.25 and t<.5:return 'gloss',c
    if t>.55:return ('chrome',c) if r<.12 and lo>.6 else ('metal',c)
    return ('plastic',c) if r>.3 or hi<.1 else ('gloss',c)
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
arg=sys.argv[sys.argv.index('--')+1:];PROVA='--prova' in arg;arg=[x for x in arg if x!='--prova'];SRC,DST=arg[:2];os.makedirs(DST,exist_ok=True)
for nome in arg[2:]:
    K=B[nome];bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=os.path.join(SRC,K.get('file',nome)+'.glb'))
    M=[o for o in bpy.data.objects if o.type=='MESH']
    for o in M:
        w=o.matrix_world.copy();o.parent=None
        if o.data.users>1:o.data=o.data.copy()
        o.data.transform(w);o.matrix_world=Matrix()
        if w.determinant()<0:o.data.flip_normals()
    for o in list(bpy.data.objects):
        if o.type!='MESH':bpy.data.objects.remove(o)
    # via il pavimento di scena
    for o in list(M):
        if any(s.material and s.material.name=='floor' for s in o.material_slots):M.remove(o);bpy.data.objects.remove(o)
    bpy.ops.object.select_all(action='DESELECT')
    for o in M:o.select_set(True)
    bpy.context.view_layer.objects.active=M[0]
    if len(M)>1:bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active;o.name='corpo';o.data.transform(Matrix.Rotation(TURN[K['muso']],4,'Z'))
    p=P(o);lo,hi=(np.percentile(p,.15,0),np.percentile(p,99.85,0)) if K.get('taglio') else (p.min(0),p.max(0))
    # la larghezza vera si legge dal centro delle gomme, non dall'ingombro (specchi e cavalletto sporgono)
    k=K['l']/(hi[1]-lo[1]);o.data.transform(Matrix.Scale(k,4)@Matrix.Translation(-Vector(((lo[0]+hi[0])/2,(lo[1]+hi[1])/2,lo[2]))))
    C,p=comps(o);nC=C.max()+1
    lo=np.full((nC,3),9.,np.float32);hi=-lo;np.minimum.at(lo,C,p);np.maximum.at(hi,C,p);cnt=np.bincount(C,minlength=nC)
    fv=np.empty(len(o.data.polygons),np.int32);o.data.polygons.foreach_get('loop_start',fv);lv=np.empty(len(o.data.loops),np.int32);o.data.loops.foreach_get('vertex_index',lv);FC=C[lv[fv]]
    mi=np.empty(len(o.data.polygons),np.int32);o.data.polygons.foreach_get('material_index',mi);R=[ruolo(nome,s.material) for s in o.material_slots];rn=np.array([r[0].split('_')[0] for r in R]);cr=np.empty(nC,dtype=object);cr[FC]=rn[mi];cg=np.zeros(nC,bool);cg[FC[rn[mi]=='tyre']]=True
    via=np.zeros(nC,bool)
    if nome in('desmo','h2r'):
        # cavalletto da box: tutto quello che sta dietro o ai lati della ruota, vicino a terra e fuori dalla sagoma
        rear=hi[:,1].max();via|=(hi[:,2]<.4)&(hi[:,1]>.3)&((np.maximum(np.abs(lo[:,0]),np.abs(hi[:,0]))>.17)|(hi[:,1]>.93)|(hi[:,2]<.12))
    if nome=='hdfxt':via|=(hi[:,2]<.52)&(lo[:,1]>-.54)&(hi[:,1]<-.4)&(np.minimum(np.abs(lo[:,0]),np.abs(hi[:,0]))>.22)&(hi[:,2]-lo[:,2]<.09)
    # assi delle ruote: nel modello a pezzi si prende la gomma, nelle scansioni il profilo
    ax=[]
    for s in (-1,1):
        if K.get('taglio'):
            b=p[(p[:,2]<.07)&(p[:,1]*s>.35)];xm=np.median(b[:,0]);q=p[(np.abs(p[:,0]-xm)<.07)&(p[:,2]<.75)&(p[:,2]>-.02)&(p[:,1]*s>.35)];ye=np.percentile(np.abs(q[q[:,2]<.48][:,1]),99.8);best=None
            q=q[::max(1,len(q)//9000)]
            for r,zz,y in [(r,zz,y) for r in np.arange(.292,.356,.004) for zz in np.arange(-.02,.021,.005) for y in np.arange(ye-r-.02,ye-r+.021,.005)]:
                if 1:
                    d=np.hypot(q[:,1]-s*y,q[:,2]-r-zz);v=((d>r-.012)&(d<r+.004)).sum()-3*((d>r+.006)&(d<r+.03)&(q[:,2]<r)).sum()
                    if best is None or v>best[0]:best=(v,s*y,r+zz,r)
            c=q[(np.hypot(q[:,1]-best[1],q[:,2]-best[2])<best[3]+.004)&(q[:,2]<.12)][:,0];ax.append((float((c.min()+c.max())/2),float(best[1]),float(best[2]),float(best[3]),float((c.max()-c.min())/2)))
        else:
            t=np.where(cg&(hi[:,2]-lo[:,2]>.45)&(hi[:,2]-lo[:,2]<.8)&(hi[:,0]-lo[:,0]<(.45 if K.get('girato') and s<0 else .28))&(np.abs((hi[:,2]-lo[:,2])-(hi[:,1]-lo[:,1]))<(.14 if K.get('girato') and s<0 else .04))&((lo[:,1]+hi[:,1])*s>.5)&~via)[0]
            if not len(t):t=np.where((hi[:,2]-lo[:,2]>.5)&(hi[:,2]-lo[:,2]<.75)&(np.abs((hi[:,2]-lo[:,2])-(hi[:,1]-lo[:,1]))<.03)&((lo[:,1]+hi[:,1])*s>.5)&(hi[:,0]-lo[:,0]<.3))[0]
            if not len(t):t=np.where(cg&(np.maximum(np.abs(lo[:,0]),np.abs(hi[:,0]))<.2)&(hi[:,2]<.85)&((lo[:,1]+hi[:,1])*s>.5))[0]
            a,b=lo[t].min(0),hi[t].max(0);c=(a+b)/2;ax.append((float(c[0]),float(c[1]),float(c[2]),float((b[2]-a[2])/2),float((b[0]-a[0])/2)))
    # misura giusta: interasse vero e tutte e due le gomme a terra
    if K.get('taglio'):
        # le scansioni sono storte: si raddrizzano imbardata e inclinazione guardando le due ruote
        f,r=ax;yaw=math.atan2(r[0]-f[0],r[1]-f[1]);T=Matrix.Rotation(yaw,4,'Z');o.data.transform(T);p=P(o);xs=(T@Vector(r[:3])).x;y=(T@Vector(r[:3])).y;f0=T@Vector(f[:3])
        def fascia(a,b):q=p[(np.abs(p[:,1]-y)<.12)&(p[:,2]>a)&(p[:,2]<b)&(np.abs(p[:,0]-xs)<.16)][:,0];return (np.percentile(q,3)+np.percentile(q,97))/2
        zt=r[2]+r[3];roll=math.atan2(fascia(zt-.05,zt)-fascia(-.02,.05),zt-.05);roll=max(-.14,min(.14,roll))+math.radians(K.get('rollio',0));T=Matrix.Rotation(-roll,4,'Y');o.data.transform(T);print('scansione storta',round(math.degrees(yaw),1),round(math.degrees(roll),1))
        ax=[tuple(T@Vector((f0.x,f0.y,f[2])))+tuple(f[3:]),tuple(T@Vector((xs,y,r[2])))+tuple(r[3:])]
    f,r=ax;kk=K['wb']/math.hypot(r[1]-f[1],r[2]-f[2]);tilt=math.atan2((r[2]-r[3])-(f[2]-f[3]),r[1]-f[1]);T=Matrix.Rotation(-tilt,4,'X')@Matrix.Scale(kk,4);o.data.transform(T);p=P(o);lo=np.full((nC,3),9.,np.float32);hi=-lo;np.minimum.at(lo,C,p);np.maximum.at(hi,C,p)
    f,r=[(a[0]*kk,*(T@Vector((0,a[1],a[2])))[1:],a[3]*kk,min(a[4]*kk,m)) for a,m in ((f,.075),(r,.11))];ax=[f,r]
    print('scala',round(kk,3),'inclinata',round(math.degrees(tilt),2),'##',nome,'tri',tris(o),'pezzi',nC,'assi',[tuple(round(x,3) for x in a) for a in ax],'ingombro',np.round(hi.max(0)-lo.min(0),2))
    T=Matrix.Translation(Vector((-(f[0]+r[0])/2,0,-(f[2]-f[3]))));o.data.transform(T);p=P(o);t=np.array(T.translation);lo+=t;hi+=t;f=(f[0]+t[0],f[1],f[2]+t[2],*f[3:]);r=(r[0]+t[0],r[1],r[2]+t[2],*r[3:])
    rk=math.radians(K['rake']);U=np.array([math.sin(rk),math.cos(rk)]);N=np.array([math.cos(rk),-math.sin(rk)])
    if K.get('dritta'):
        # moto appoggiata sul cavalletto: la sella dice di quanto pende
        g=np.where(cr=='leather')[0];c=(lo[g].min(0)+hi[g].max(0))/2;roll=math.atan2(c[0]-r[0],c[2]-r[2]);T=Matrix.Translation(Vector((-r[0],0,0)));T=Matrix.Translation(Vector((r[2]*math.sin(roll),0,0)))@Matrix.Rotation(-roll,4,'Y')@T;o.data.transform(T);p=P(o);z0=p[cg[C]&(p[:,1]>.3)][:,2].min();o.data.transform(Matrix.Translation(Vector((0,0,-z0))));p=P(o);print('pendeva di',round(math.degrees(roll),1))
        lo=np.full((nC,3),9.,np.float32);hi=-lo;np.minimum.at(lo,C,p);np.maximum.at(hi,C,p);r=(0,r[1],r[3],*r[3:]);t=np.where(cg&(hi[:,1]<-.4)&(hi[:,2]<.8))[0];a,b=lo[t].min(0),hi[t].max(0);f=((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,f[3],f[4])
    if K.get('girato'):
        # il modello ha il manubrio girato: lo si raddrizza attorno al canotto, cercando la gomma piu' stretta
        zb,db=K['barra'];rel=p[:,1:]-np.array(f[1:3]);Dh=np.full(nC,-9.,np.float32);np.maximum.at(Dh,C,rel@N);ma=np.maximum(np.abs(lo[:,0]-f[0]),np.abs(hi[:,0]-f[0]));cs=(Dh<K['girato'])|(hi[:,2]<2*f[3]+.2)&(Dh<f[3]+.1)&(ma<.27)|(lo[:,2]>zb)&(Dh<db)|(lo[:,2]>.8)&(ma>.24)&(Dh<db+.1);vs=cs[C];q=np.where(vs&cg[C]&(p[:,2]<.75))[0]
        o0=Vector((0,f[1]+N[0]*.045,f[2]+N[1]*.045));A=Vector((0,U[0],U[1]));best=None
        for g in np.arange(-34,34.1,.5):
            m=np.array(Matrix.Rotation(math.radians(g),3,A));w=np.ptp((p[q]-np.array(o0))@m.T[:,0]);best=min(best or (9,0),(w,g))
        m=np.array(Matrix.Rotation(math.radians(best[1]),3,A));p[vs]=(p[vs]-np.array(o0))@m.T+np.array(o0);o.data.vertices.foreach_set('co',p.ravel());o.data.update();print('manubrio raddrizzato di',best[1],'gomma larga',round(float(best[0]),3))
        lo=np.full((nC,3),9.,np.float32);hi=-lo;np.minimum.at(lo,C,p);np.maximum.at(hi,C,p);x=(p[q,0].min()+p[q,0].max())/2;y=(p[q,1].min()+p[q,1].max())/2;z=(p[q,2].min()+p[q,2].max())/2;f=(x,y,z,f[3],.07);p[vs,0]-=x;o.data.vertices.foreach_set('co',p.ravel());lo[cs,0]-=x;hi[cs,0]-=x;f=(0,y,z,f[3],.07)
    F=np.zeros(len(FC),np.int8) # 0 corpo 1 sterzo 2 forcella 3 ruota davanti 4 ruota dietro 5 polizia 9 via
    rel=p[:,1:]-np.array(f[1:3]);S=rel@U;D=rel@N
    if K.get('taglio'):
        tri=[];V=lv;L=np.empty(len(o.data.polygons),np.int32);o.data.polygons.foreach_get('loop_total',L);idx=np.repeat(np.arange(len(L)),L)
        def tutti(m):x=np.ones(len(L),bool);np.logical_and.at(x,idx,m[V]);return x
        for i,a in ((3,f),(4,r)):F[tutti((np.hypot(p[:,1]-a[1],p[:,2]-a[2])<a[3]+.006)&(np.abs(p[:,0]-a[0])<min(.085,a[4]+.012)))]=i
        F[(F==0)&tutti((p[:,2]<K.get('terra',.19))&(p[:,1]>-.2)&(p[:,1]<.36))]=9 # stampella della scansione: la rifa' il gioco, che la piega
        F[(F==0)&tutti((D<.07)&(S>-.4))]=1;F[(F==1)&tutti((p[:,2]<2*f[3]+.08))]=2
    else:
        ruota=np.zeros((2,nC),bool);cx=(lo+hi)/2
        for i,a in enumerate((f,r)):
            d=np.hypot(cx[:,1]-a[1],cx[:,2]-a[2]);far=np.zeros(nC,np.float32);np.maximum.at(far,C,np.hypot(p[:,1]-a[1],p[:,2]-a[2]));mx=np.maximum(np.abs(lo[:,0]-a[0]),np.abs(hi[:,0]-a[0]))
            dentro=far<a[3]+.012;tondo=np.abs((hi[:,1]-lo[:,1])-(hi[:,2]-lo[:,2]))<.012
            w=(far<a[3]+.045)&cg&(mx<.13)&(d<.05)|dentro&(d<.022)&tondo&(mx<.17)|dentro&(mx<max(.052,a[4]*.62))
            # bulloni, nippli e raggi: si ripetono in cerchio, le pinze no
            g=np.where(dentro&~w&(mx<.13))[0];key={}
            for c in g:key.setdefault((int(cnt[c]),int(round(d[c]/.004))),[]).append(c)
            for q in key.values():
                if len(q)>=3:
                    an=np.sort(np.arctan2(cx[q,2]-a[2],cx[q,1]-a[1]));gap=np.max(np.diff(np.append(an,an[0]+2*math.pi)))
                    if gap<2.6:w[q]=True
            ruota[i]=w
            if i==0:pinze=(far<a[3]-.02)&~w&(mx<.2)
        Dhi=np.full(nC,-9.,np.float32);np.maximum.at(Dhi,C,D);Dlo=np.full(nC,9.,np.float32);np.minimum.at(Dlo,C,D);Slo=np.full(nC,9.,np.float32);np.minimum.at(Slo,C,S);Shi=np.full(nC,-9.,np.float32);np.maximum.at(Shi,C,S)
        mx=np.maximum(np.abs(lo[:,0]),np.abs(hi[:,0]));top=2*f[3];zb,db=K['barra']
        if K.get('carena'):
            bassi=(hi[:,2]<top+(.2 if "para" in K else .16))&(Dhi<K.get('para',.12))&(mx<.17)&(hi[:,1]<f[1]+f[3]*.95)
            tubi=(mx<.15)&(Dhi<.085)&(Dlo>-.075)&(cr!='paint')&(cr!='glass')
            barre=(lo[:,2]>zb)&(Dlo>-.1)&(Dhi<db)&(mx>.13)&(mx<.46)&(hi[:,2]<zb+.32)&np.isin(cr,['plastic','metal','rubber','chrome'])&(hi[:,0]-lo[:,0]<.5)&(np.minimum(np.abs(lo[:,0]),np.abs(hi[:,0]))>.1)
            ster=bassi|tubi|barre
        else:
            ster=(Dhi<K.get('piastre',.085))|(hi[:,2]<top+.23)&(Dhi<f[3]+.16)&(cx[:,1]<f[1]+.2)&(mx<.24)|(lo[:,2]>zb)&(Dhi<db)
        forc=ster&(hi[:,2]<top+.13)&(Dhi<.2)
        G=np.zeros(nC,np.int8);G[ster]=1;G[forc|pinze]=2;G[ruota[0]]=3;G[ruota[1]]=4
        # stampella: quello che tocca terra e non e' una ruota
        st=(G==0)&(lo[:,2]<.075)&(np.abs(cx[:,1])<.45)&(hi[:,2]<.4)&(hi[:,1]-lo[:,1]<.45);G[st]=6
        if nome=='roadking':
            pol=np.array([False]*nC);ry=(lo[:,1]>.62)&(hi[:,2]>.98);pol|=ry;G[pol]=5
        G[via]=9;F=G[FC]
        if 'para' in K:
            # parafango unito alla carena nel modello: si stacca con lo spazio attorno alla ruota
            L=np.empty(len(FC),np.int32);o.data.polygons.foreach_get('loop_total',L);ok=(np.hypot(p[:,1]-f[1],p[:,2]-f[2])<f[3]+.085)&(np.abs(p[:,0])<.15)&(D<K['para']);x=np.ones(len(L),bool);np.logical_and.at(x,np.repeat(np.arange(len(L)),L),ok[lv]);F[(F==0)&x]=2
        if nome=='roadking':
            pm=np.array(['police' in s.material.name for s in o.material_slots]);F[pm[mi]]=5
    # materiali: uno per ruolo, il colore di partenza resta nei vertici
    col=o.data.color_attributes.new('Color','BYTE_COLOR','CORNER');nl=np.empty(len(o.data.polygons),np.int32);o.data.polygons.foreach_get('loop_total',nl);pal=np.ones((len(R),4),np.float32)
    new={};order=[];mapi=np.zeros(len(R),np.int32)
    for i,(s,(k,c)) in enumerate(zip(o.material_slots,R)):
        m=s.material;b=next((x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'),None) if m.use_nodes else None;tex=b and b.inputs['Base Color'].links or k=='foto'
        if tex and k not in ('tyre',) or tex:
            key=('t',m.name)
            if key not in new:
                x=m
                if k=='foto' and not b:
                    img=next((q.image for q in m.node_tree.nodes if q.type=='TEX_IMAGE'),None);x=bpy.data.materials.new('x');x.use_nodes=True;e=x.node_tree.nodes['Principled BSDF'];q=x.node_tree.nodes.new('ShaderNodeTexImage');q.image=img;x.node_tree.links.new(q.outputs['Color'],e.inputs['Base Color']);e.inputs['Roughness'].default_value=.5
                x.name='ruolo_'+k+'_t'+str(i);x.use_backface_culling=False;new[key]=len(order);order.append(x)
            mapi[i]=new[key]
        else:
            key=k
            if key not in new:
                x=bpy.data.materials.new('ruolo_'+k);x.use_nodes=True;e=x.node_tree.nodes['Principled BSDF'];e.inputs['Roughness'].default_value=.4;e.inputs['Metallic'].default_value=.8 if k in('metal','chrome','disc') else 0
                if k=='glass':e.inputs['Alpha'].default_value=.35;x.surface_render_method='BLENDED'
                n=x.node_tree.nodes.new('ShaderNodeVertexColor');n.layer_name='Color';x.node_tree.links.new(n.outputs['Color'],e.inputs['Base Color']);new[key]=len(order);order.append(x)
            mapi[i]=new[key]
            if c is None and b and k not in('tyre','glass','mirror','disc'):c=b.inputs['Base Color'].default_value[:3]
            if c is not None:pal[i,:3]=c
    lc=np.repeat(pal[mi],nl,axis=0);col.data.foreach_set('color',lc.ravel().astype(np.float32))
    o.data.materials.clear()
    for x in order:o.data.materials.append(x)
    o.data.polygons.foreach_set('material_index',mapi[mi].astype(np.int32));o.data.update()
    at=o.data.attributes.new('parte','INT8','FACE');at.data.foreach_set('value',F)
    out={}
    for i,n in ((9,'via'),(3,'wheel_lf'),(4,'wheel_lr'),(2,'forcella'),(1,'sterzo'),(5,'polizia'),(6,'cavalletto')):
        q=np.empty(len(o.data.polygons),np.int8);o.data.attributes['parte'].data.foreach_get('value',q);x=stacca(o,q==i,n)
        if x:out[n]=x
    if 'via' in out:bpy.data.objects.remove(out.pop('via'))
    out['corpo']=o;tot=sum(tris(x) for x in out.values())
    if tot>K['tri']:
        # i pezzi che girano e la vernice tengono piu' triangoli
        for n,x in out.items():
            q=K['tri']/tot*(1.25 if n.startswith('wheel') else 1);m=x.modifiers.new('d','DECIMATE');m.ratio=min(1,q);m.use_collapse_triangulate=True;bpy.context.view_layer.objects.active=x;bpy.ops.object.modifier_apply(modifier='d')
    sb=.045;off=np.array([f[1],f[2]])+N*sb
    for n,x in out.items():
        c=Vector((0,f[1],f[2])) if n=='wheel_lf' else Vector((0,r[1],r[2])) if n=='wheel_lr' else Vector((0,float(off[0]),float(off[1]))) if n in('sterzo','forcella') else None
        if n=='cavalletto':q=P(x);h=q[q[:,2]>q[:,2].max()-.03].mean(0);c=Vector([float(v) for v in h]);print('cavalletto',nome,np.round(h,3),'da',np.round(q.min(0),2),'a',np.round(q.max(0),2))
        if c is not None:x.data.transform(Matrix.Translation(-c));x.location=c
        if PROVA:
            m=bpy.data.materials.new('p');m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value={'corpo':(.35,.35,.35,1),'sterzo':(.9,.05,.05,1),'forcella':(.05,.2,1,1),'wheel_lf':(.05,.8,.1,1),'wheel_lr':(.05,.8,.1,1),'polizia':(1,.8,0,1),'cavalletto':(1,0,1,1)}[n];x.data.materials.clear();x.data.materials.append(m);x.data.color_attributes.remove(x.data.color_attributes['Color'])
    for i in list(bpy.data.images):
        if not i.size[0]:continue
        if i.depth<24 or i.channels not in(3,4):
            # immagini in grigio: l'esportatore non le sa scrivere, si rifanno a colori
            q=np.empty(i.size[0]*i.size[1]*i.channels,np.float32);i.pixels.foreach_get(q);q=q.reshape(-1,i.channels);w=np.ones((len(q),4),np.float32);w[:,:3]=q[:,:3] if i.channels>2 else q[:,:1];x=bpy.data.images.new(i.name+'_c',*i.size,alpha=False);x.colorspace_settings.name=i.colorspace_settings.name;x.pixels.foreach_set(w.ravel());i.user_remap(x);i=x
        lim=(2048 if nome in SCANSIONI else 1024) if i.colorspace_settings.name=='sRGB' else 512
        if max(i.size)>lim:q=lim/max(i.size);i.scale(max(1,int(i.size[0]*q)),max(1,int(i.size[1]*q)))
    g=os.path.join(DST,nome+'.glb');bpy.ops.export_scene.gltf(filepath=g,export_format='GLB',export_animations=False,export_image_format='WEBP',export_image_quality=82,export_draco_mesh_compression_enable=True,export_draco_position_quantization=14,export_draco_normal_quantization=10,export_vertex_color='ACTIVE',export_all_vertex_colors=False)
    A=np.concatenate([P(x)+np.array(x.location) for x in out.values()]);print('OK',nome,{n:tris(x) for n,x in out.items()},os.path.getsize(g)//1024,'KB','fronte',[round(v,3) for v in f],'retro',[round(v,3) for v in r],'rake',K['rake'],'y',np.round([A[:,1].min(),A[:,1].max()],2),'x',np.round(np.abs(A[:,0]).max(),2),'h',np.round(A[:,2].max(),2),[m.name for m in order])
