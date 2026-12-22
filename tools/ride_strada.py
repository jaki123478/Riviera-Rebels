# Yamaha MT-09 blu e BMW M 1000 RR nera con i colori M, modellate sulle foto di riferimento; poi alleggerite, con le ruote separate.
# uso: blender -b --factory-startup --python ride_strada.py -- <sorgente.glb> <uscita.glb> [livrea_m1000]     (sorgente: vedi CREDITI.md)
# con la cartella della livrea nasce la superbike: ruote, freni, forcellone e motore sono quelli della sorgente, tutto il resto e' modellato qui
import bpy,bmesh,sys,os,math,numpy as np
from mathutils import Matrix,Vector,Euler
from mathutils.bvhtree import BVHTree
A=sys.argv[sys.argv.index('--')+1:];SRC,DST=A[:2];BODY=A[2] if len(A)>2 else None;TARGET=float(os.environ.get('DENS','.95'));K=2.08/333.4
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=SRC,merge_vertices=True)
for o in list(bpy.data.objects):
    if o.type=='MESH':
        w=o.matrix_world.copy();o.data=o.data.copy();o.parent=None;o.data.transform(w);o.matrix_world=Matrix()
for o in list(bpy.data.objects):
    if o.type!='MESH':bpy.data.objects.remove(o)
def mat(n,c,r,m=0,e=0,coat=0,al=1):
    x=bpy.data.materials.new(n);x.use_nodes=True;b=x.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.05;b.inputs['Alpha'].default_value=al
    if e:b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=e
    return x
M=dict(blu=mat('vernice_blu',(.009,.03,.4),.26,.35,coat=1),cerchi=mat('cerchi_blu',(.01,.035,.42),.3,.3),**{'blu notte':mat('blu_notte',(.008,.045,.27),.26,.2,coat=1)},argento=mat('argento',(.42,.44,.47),.32,.7),bianco=mat('grafica',(.8,.82,.85),.4),
 opaco=mat('nero_opaco',(.018,.019,.021),.58),lucido=mat('nero_lucido',(.012,.012,.014),.2),gomma=mat('gomma',(.016,.016,.017),.78),oro=mat('oro',(.78,.42,.06),.3,.95),
 alu=mat('alluminio',(.55,.56,.58),.38,.95),acciaio=mat('acciaio',(.33,.33,.34),.42,.85),motore=mat('motore',(.075,.076,.08),.5,.6),scarico=mat('scarico',(.5,.4,.31),.3,.97),sella=mat('sella',(.016,.016,.018),.7),
 specchio=mat('specchio',(.85,.88,.9),.03,1),faro=mat('faro',(1,.97,.9),.2,0,3),stop=mat('stop',(.8,.01,.01),.25,0,1.6),freccia=mat('freccia',(1,.32,.02),.2,0,.35),carbonio=mat('carbonio',(.02,.021,.024),.24,.3,coat=.8),perla=mat('perla',(.8,.83,.88),.24,.1,coat=1),azzurro=mat('azzurro',(.01,.33,.75),.26,.15,coat=1),rosso=mat('rosso',(.6,.008,.03),.26,.12,coat=1),fume=mat('glass_fume',(.03,.06,.09),.06,.2,al=.55),schermo=mat('schermo',(.02,.12,.2),.2,0,.5),vetro=mat('glass',(.75,.8,.85),.05,0,al=.3))
if BODY:M.update(vetro=mat('glass_faro',(.75,.8,.85),.05,0,al=.18),forcella=mat('forcella',(.02,.02,.022),.25,.5),nero_labbro=mat('nero_labbro',(.012,.012,.013),.3,.2),buio=mat('buio',(.003,.003,.004),.9),lente=mat('lente',(.05,.06,.08),.04,.6,coat=1),lente_freccia=mat('lente_freccia',(.5,.52,.55),.18,.4,coat=.6),carbonio_opaco=mat('carbonio_opaco',(.016,.017,.019),.42,.2),disco=mat('disco',(.09,.092,.097),.34,.9),titanio=mat('titanio',(.4,.395,.39),.36,.92),titanio_blu=mat('titanio_blu',(.12,.2,.42),.26,.95),fume_scuro=mat('glass_scuro',(.006,.007,.01),.05,.1,coat=1,al=.86))
def kind(n,m):
    if 'tail light' in n:return 'stop' if 'glass' in n or 'LED' in n else None
    if 'turn signal' in n and ('Glass' in m or 'Chrome' in m):return 'freccia' if 'Glass' in m else None
    if n.startswith('tail_plastics'):return 'argento'
    if m=='Paint':return 'blu'
    if m=='Wheels':return 'cerchi'
    if m in('Forks','Anodized','Shock_Coil','Brass','Chain_Outer_Plates'):return 'oro'
    if m in('Aluminum','Shiny_Metal','Chrome','Engine_Bolt'):return 'alu'
    if m in('Dull_Metal','Chain_Rollers','Banjo_Bolt','Caliper_Spring'):return 'acciaio'
    if m=='Headers':return 'scarico'
    if m.startswith('Engine') or m in('Dark_Metal','Chain_Inner_Plates','outer_link_surface__0'):return 'motore'
    if m in('Black_Rubber','Tires','Electrical','Throttle_Cables','Clutch_Cable','Brake_Pads'):return 'gomma'
    if m=='Seat':return 'sella'
    if m in('Black_Paint','Black_Plastic_Shiny','Flat_Black_Paint','Dark_Shiny'):return 'lucido'
    return 'opaco'
L=[]
for o in list(bpy.data.objects):
    n=o.name;m=o.data.materials[0].name if o.data.materials else '';low=n.lower()
    k=kind(n,m)
    if k is None or low.startswith(('headlight ','led strips','projector','butterflys','license plate')) and 'switch' not in low and 'flasher' not in low:bpy.data.objects.remove(o);continue
    while o.data.uv_layers:o.data.uv_layers.remove(o.data.uv_layers[0])
    o.data.materials.clear();o.data.materials.append(M[k]);o['w']=''
    if low.startswith(('front rim','front tire','front rotor','fromt rotor','front  abs','front abs')) or low.startswith('valve stem_'):o['w']='wheel_lf'
    if low.startswith(('rear tire','rear wheel geometry','rear rotor','rear abs sensor ring','rear abs ring','rear sprocket','sprocket studs','valve stem.001')):o['w']='wheel_lr'
    L.append(o)
def named(p):return [o for o in L if o.name.startswith(p)][0]
def add(name,me,m,smooth=40,keep=True):
    o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o)
    if m:me.materials.append(M[m])
    o['w']='';o['keep']=keep;L.append(o);return o
def grid(name,rows,mats,thick=0,bev=.9):
    # griglia di punti per meta' (x>=0), specchiata; mats(r,c) = materiale di ogni faccia
    bm=bmesh.new();V={}
    for s in(1,-1):
        for r,row in enumerate(rows):
            for c,p in enumerate(row):V[s,r,c]=V[1,r,c] if s<0 and p[0]==0 else bm.verts.new((p[0]*s,p[1],p[2]))
    ms=[]
    for s in(1,-1):
        for r in range(len(rows)-1):
            for c in range(len(rows[0])-1):
                q=[V[s,r,c],V[s,r,c+1],V[s,r+1,c+1],V[s,r+1,c]];q=q if s<0 else q[::-1]
                m=mats(r,c)
                if m is None:continue
                f=bm.faces.new(q)
                if m not in ms:ms.append(m)
                f.material_index=ms.index(m)
    me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();o=add(name,me,None)
    for m in ms:me.materials.append(M[m])
    if thick:x=o.modifiers.new('s','SOLIDIFY');x.thickness=thick;x.offset=-1
    if bev:x=o.modifiers.new('b','BEVEL');x.width=bev;x.segments=3;x.limit_method='ANGLE';x.angle_limit=.35
    return o
def text(s,size,shear=.28):
    cu=bpy.data.curves.new('t','FONT');cu.body=s;cu.size=size;cu.shear=shear;cu.align_x='CENTER';cu.align_y='CENTER';cu.offset=size*.022;o=bpy.data.objects.new('t',cu);bpy.context.scene.collection.objects.link(o)
    me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(o);return me
# attrezzi comuni: misure in centimetri, z da terra
C=.01/K
LOW=.915
def V3(p):z=p[2];z=60+(z-60)*LOW if z>60 else z;return Vector((p[0]*C,p[1]*C,z*C-.2))
# le quote della tavola sono reali: rz le porta nella scala usata da V3
rz=lambda p:(p[0],p[1],60+(p[2]-60)/LOW if p[2]>60 else p[2])
Rz=lambda rows:[[rz(p) for p in q] for q in rows]
mir=lambda p,s:(p[0]*s,p[1],p[2])
def ridge(r0,c0,r1,c1,w):
    # linea di spigolo lungo una riga o una colonna della gabbia
    return [((r0,c),(r0,c+1),w) for c in range(c0,c1)] if r0==r1 else [((r,c0),(r+1,c0),w) for r in range(r0,r1)]
def finish(o,lvl,thick):
    bpy.context.view_layer.objects.active=o;bpy.ops.object.select_all(action='DESELECT');o.select_set(True)
    if lvl:x=o.modifiers.new('s','SUBSURF');x.levels=lvl;bpy.ops.object.modifier_apply(modifier='s')
    if thick:x=o.modifiers.new('t','SOLIDIFY');x.thickness=thick*C;x.offset=-1;bpy.ops.object.modifier_apply(modifier='t')
    o['round']=1;return o
def skin(name,rows,m=None,holes=(),lvl=3,thick=.35,uv=None,mirror=True,crease=()):
    # gabbia di controllo di meta' moto (x>=0), specchiata e lisciata
    bm=bmesh.new();cr=bm.edges.layers.float.new('crease_edge');P={}
    flip=rows[0][0][0]+rows[0][-1][0]<0
    for s in(1,-1) if mirror else (1,):
        for r,row in enumerate(rows):
            for c,p in enumerate(row):
                if s<0 and abs(p[0])<1e-6:P[s,r,c]=P[1,r,c]
                else:q=V3(p);q.x*=s;P[s,r,c]=bm.verts.new(q)
        for r in range(len(rows)-1):
            for c in range(len(rows[0])-1):
                if (r,c) in holes:continue
                q=list(dict.fromkeys([P[s,r,c],P[s,r+1,c],P[s,r+1,c+1],P[s,r,c+1]]))
                bm.faces.new(q if (s>0)!=flip else q[::-1])
        for a,b,w in crease:
            e=bm.edges.get((P[s,a[0],a[1]],P[s,b[0],b[1]]))
            if e:e[cr]=w
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS')
    # facce verso l'esterno: lontano dall'asse della moto
    bm.normal_update();mid=Vector((0,sum(v.co.y for v in bm.verts)/len(bm.verts),sum(v.co.z for v in bm.verts)/len(bm.verts)))
    if sum(f.normal.dot(f.calc_center_median()-mid)*f.calc_area() for f in bm.faces)<0:bmesh.ops.reverse_faces(bm,faces=bm.faces)
    me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();o=add(name,me,m);finish(o,lvl,thick)
    if uv:paint(o,uv)
    return o
def loft(name,m,secs,seg=28,sq=2.3,cap=True):
    # sezioni ellittiche: (centro, mezza larghezza, mezza altezza, direzione, su)
    bm=bmesh.new();R=[]
    for c,w,h,d,up in secs:
        c=V3(c);d=Vector(d).normalized();side=d.cross(Vector(up)).normalized();up=side.cross(d);ring=[]
        for i in range(seg):
            t=2*math.pi*i/seg;x,y=math.cos(t),math.sin(t);e=2/sq;ring.append(bm.verts.new(c+side*(math.copysign(abs(x)**e,x)*w*C)+up*(math.copysign(abs(y)**e,y)*h*C)))
        R.append(ring)
    for a,b in zip(R,R[1:]):
        for i in range(seg):bm.faces.new([a[i],a[(i+1)%seg],b[(i+1)%seg],b[i]])
    if cap:bm.faces.new(R[0][::-1]);bm.faces.new(R[-1])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();return add(name,me,m)
def pipe(name,m,pts,r,seg=22):
    # tubo morbido per punti; r puo' essere una lista
    P=[Vector(p) for p in pts];n=len(P);T=[(P[min(i+1,n-1)]-P[max(i-1,0)])*.5 for i in range(n)];rr=r if isinstance(r,(list,tuple)) else [r]*n;S=[]
    for i in range(n-1):
        for k in range(7+(i==n-2)):
            t=k/7;S.append((P[i]*(2*t**3-3*t*t+1)+T[i]*(t**3-2*t*t+t)+P[i+1]*(-2*t**3+3*t*t)+T[i+1]*(t**3-t*t),rr[i]*(1-t)+rr[i+1]*t))
    out=[]
    for i,(p,q) in enumerate(S):
        d=S[min(i+1,len(S)-1)][0]-S[max(i-1,0)][0];out.append((p,q,q,d,(0,0,1) if abs(d.normalized().z)<.9 else (0,1,0)))
    return loft(name,m,out,seg,2)
def box(name,m,c,d,rot=(0,0,0),b=.25):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.transform(bm,verts=bm.verts,matrix=Matrix.Translation(V3(c))@Euler(rot).to_matrix().to_4x4()@Matrix.Diagonal((d[0]*C,d[1]*C,d[2]*C,1)))
    me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();o=add(name,me,m);x=o.modifiers.new('b','BEVEL');x.width=b*C;x.segments=3;return o
mir=lambda p,s:(p[0]*s,p[1],p[2])
def terp(t,T):
    if t<=T[0][0]:return T[0][1]
    for (a,u),(b,v) in zip(T,T[1:]):
        if t<=b:k=(t-a)/(b-a);k=k*k*(3-2*k)*.5+k*.5;return u+(v-u)*k
    return T[-1][1]
def paint(o,uv):
    me=o.data;me.materials.clear();lay=me.uv_layers.new(name='UVMap').data
    for m in (['carena_dx','carena_sx','opaco'] if uv=='lato' else ['carena_muso','opaco']):me.materials.append(M[m])
    for p in me.polygons:
        if o.name=='codone' and p.normal.z>.55 and abs(p.center.x)<(5.6+(p.center.y/C+88)*.09)*C:p.material_index=2;continue
        right=p.center.x>=0;p.material_index=0 if right or uv!='lato' else 1;q=1 if right else -1
        if (p.normal.x*q if uv=='lato' else p.normal.y*.8+p.normal.x*q*.6)<-.12:p.material_index=len(me.materials)-1
        for li in p.loop_indices:
            v=me.vertices[me.loops[li].vertex_index].co;x,y,z=v.x/C,v.y/C,(v.z+.2)/C
            if uv=='lato':X,Y=XP(y,z);lay[li].uv=(X/1960 if right else 1-X/1960,1-Y/1200)
            else:lay[li].uv=((457-x*10.46)/1000,1-(1300-10.46*z)/1350)
from mathutils.geometry import delaunay_2d_cdt
def panel(name,out,wf,m=None,thick=.6,step=2.1,uv=None,sides=(1,-1),roll=.7,rnd=1.1,lift=0,top=None):
    # pannello di carrozzeria: contorno preciso visto di lato, curvatura data da wf(y,z), bordo arrotondato verso l'interno
    P=[Vector(p) if top else Vector(PX(*p)) for p in out];n=len(P);B=[]
    for i in range(n):
        a,b,c=P[i-1],P[i],P[(i+1)%n];u,v=a-b,c-b;k=min(rnd,u.length*.35,v.length*.35)
        p,q=b+u.normalized()*k,b+v.normalized()*k;B+=[p,(p+q)/4+b/2,q]
    E=[]
    for i,a in enumerate(B):
        b=B[(i+1)%len(B)];k=max(1,int((b-a).length/1.5));E+=[a+(b-a)*(j/k) for j in range(k)]
    SG=list(zip(E,E[1:]+E[:1]))
    def inside(p):
        r=False
        for a,b in SG:
            if (a.y>p.y)!=(b.y>p.y) and p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x:r=not r
        return r
    def dist(p):
        d=9e9
        for a,b in SG:e=b-a;t=max(0,min(1,(p-a).dot(e)/max(e.length_squared,1e-9)));d=min(d,(a+e*t-p).length)
        return d
    # una seconda fila di punti appena dentro il bordo tiene netto lo spigolo
    G=[]
    for i,a in enumerate(E):
        t=(E[(i+1)%len(E)]-E[i-1]);nn=Vector((-t.y,t.x)).normalized()
        for s in(1,-1):
            q=a+nn*s*roll
            if inside(q) and dist(q)>roll*.8:G.append(q);break
    x0,x1=min(p.x for p in E),max(p.x for p in E);y,y1=min(p.y for p in E),max(p.y for p in E);row=0
    while y<y1:
        x=x0+(row%2)*step/2
        while x<x1:
            q=Vector((x,y))
            if inside(q) and dist(q)>roll+step*.45:G.append(q)
            x+=step
        y+=step*.87;row+=1
    V,_,F,_,_,_=delaunay_2d_cdt(E+G,[(i,(i+1)%len(E)) for i in range(len(E))],[],0,1e-4)
    F=[f for f in F if inside((V[f[0]]+V[f[1]]+V[f[2]])/3)];ds=[dist(q) for q in V];obs=[]
    for s in sides:
        bm=bmesh.new();vs=[bm.verts.new(top(q.x*s,q.y,lift-(roll*.75 if d<1e-3 else 0)) if top else V3(rz((s*(wf(q.x,q.y)+lift-(roll*.75 if d<1e-3 else 0)),q.x,q.y)))) for q,d in zip(V,ds)]
        for f in F:bm.faces.new([vs[i] for i in f])
        bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS');bm.normal_update()
        if (sum(f.normal.z*f.calc_area() for f in bm.faces) if top else sum(f.normal.x*f.calc_area() for f in bm.faces)*s)<0:bmesh.ops.reverse_faces(bm,faces=bm.faces)
        me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();o=add(name,me,m or 'opaco');finish(o,0,thick)
        if uv:paint(o,uv)
        obs.append(o)
    return obs
def naked():
    # Yamaha MT-09 2017 come nella tavola di riferimento: telaio, motore, serbatoio e ruote della sorgente, il resto modellato qui
    global PX
    PX=lambda X,Y:(73.8-(1700-X)/9.093-(930-Y)/9.093*.013,30+(930-Y)/9.093-(1700-X)/9.093*.013)
    S=lambda X,Y,x:rz((x,*PX(X,Y)))
    M.update(tubi=mat('tubi_bronzo',(.27,.18,.115),.36,.95),bronzo=mat('bronzo',(.2,.14,.1),.5,.6),manubrio=mat('manubrio',(.36,.36,.37),.34,.9),satinato=mat('satinato',(.33,.325,.315),.36,.92),nero=mat('nero_satinato',(.02,.021,.023),.42,.05),lente=mat('lente',(.05,.06,.08),.04,.6,coat=1),
     parabola=mat('parabola',(.55,.57,.6),.16,.95),buio=mat('buio',(.003,.003,.004),.9),vetro=mat('glass_faro',(.3,.33,.36),.05,0,al=.12),lcd=mat('lcd',(.4,.46,.42),.25,0,.25),luce=mat('luce_proiettore',(.75,.85,1),.2,0,1.1))
    M['oro'].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.47,.245,.04,1)
    M.update(catari=mat('catarifrangente',(.8,.2,.015),.28,.1),chiaro=mat('glass_freccia',(.85,.87,.9),.08,0,al=.35))
    # la sorgente e' piu' alta della tavola: sella -1.8, serbatoio -1.7, manubrio -3.4 cm
    for o in L:
        if o['w'] or o.name.startswith('instruments_'):continue
        for v in o.data.vertices:
            z=(v.co.z+.2)/C
            if z>72:v.co.z+=np.interp(z,[72,92,102,110],[0,-1.7,-1.8,-3.4])*C
    # colori dei pezzi della sorgente
    for o in list(L):
        n=o.name;low=n.lower();k=None
        if 'turn signal' in low or low.startswith(('plate bracket','exhaust barrel','exhaust mesh','exhaust ring','exhaust bolt','rear signal wires')):L.remove(o);bpy.data.objects.remove(o);continue
        if 'Engine Bronze' in n:k='bronzo'
        elif low.startswith('headers and pipe'):k='tubi'
        elif low.startswith('handlebars'):k='manubrio'
        elif low.startswith(('brake lever_','clutch lever_','front brake lever_')):k='satinato'
        elif low.startswith('fromt rotor inner'):k='nero'
        elif low.startswith('tail light glass'):k='fume'
        elif low.startswith(('front calipers_anod','adjustment_screw','reach adjuster','outer link','butterflys','screws_brass','shock spring')):k='acciaio'
        elif low.startswith(('scoops','tank sides','tank dressing','tank front trim_')):k='nero'
        if k:o.data.materials[0]=M[k]
    # --- maschera a due occhi
    # facce piane con gli spigoli smussati, come nella foto del muso
    G=dict(s0=(0,54,102),e0=(3.3,53.6,101.5),s1=(0,61,95.9),e1=(3.1,60.6,95.4),s2=(0,66.2,89.8),e2=(2.6,65.8,89.4),s3=(0,68.8,84),e3=(1.7,68.5,83.8),s4=(0,68.6,80.6),e4=(1.5,68.3,80.6),s5=(0,66,79.6),e5=(1.8,65.6,79.4),
     g0=(4,52.6,99.8),g1=(3.8,59.4,93.8),g2=(3.2,64.9,88.8),g3=(2.2,67.3,83.4),g4=(2,67.2,80.8),g5=(2.3,65,78.9),t0=(9.6,49.5,98.8),
     u0=(3.7,64.9,91),u1=(8.2,60.6,93.8),u2=(12.9,53.6,96.1),v0=(4,63.8,89.9),v1=(8.4,59.5,92.3),v2=(12.6,52,94.2),
     l0=(2.7,67.2,86.7),l1=(9.9,64,90.7),l2=(14.6,59.2,91),c0=(17,54.4,92.2),d1=(16.8,54.6,88),d2=(15.2,57,83.9),d3=(9.4,62.6,81),d4=(2.2,66.8,80.3),
     k1=(12.8,61.2,86),k2=(7.2,65.2,83.2),k3=(2.4,67.6,82.4),r0=(15.8,48.6,92.5),r1=(15.6,48.2,87.5),r2=(13.8,51,82.6),r3=(8.6,58,78.9),r4=(2.2,63.5,78.3),q0=(12.4,47.6,95.2))
    FF='s0 e0 e1 s1,s1 e1 e2 s2,s2 e2 e3 s3,s3 e3 e4 s4,s4 e4 e5 s5,e0 g0 g1 e1,e1 g1 g2 e2,e2 g2 g3 e3,e3 g3 g4 e4,e4 g4 g5 e5,g0 t0 v1 g1,t0 v2 v1,g1 v1 v0 g2,v0 v1 u1 u0,v1 v2 u2 u1,g2 v0 u0 l0,u0 u1 l1 l0,u1 u2 l2 l1,u2 c0 l2,g2 l0 k3 g3,g3 k3 d4 g4,k3 k2 d3 d4,k2 k1 d2 d3,k1 l2 c0 d1,k1 d1 d2,g4 d4 r4 g5,d4 d3 r3 r4,d3 d2 r2 r3,d2 d1 r1 r2,d1 c0 r0 r1,c0 u2 q0 r0,u2 v2 q0'.split(',')
    OC=['l0','l1','l2','k1','k2','k3'];cen=[sum(G[k][i] for k in OC)/6 for i in range(3)]
    dentro=lambda k,f,d:(G[k][0]+(cen[0]-G[k][0])*f,G[k][1]+(cen[1]-G[k][1])*f-d,G[k][2]+(cen[2]-G[k][2])*f)
    def piastre(name,m,V,F,bev=.3):
        bm=bmesh.new();P={}
        for s in(1,-1):
            for k,p in V.items():
                q=V3(rz(p));P[s,k]=P[1,k] if s<0 and abs(p[0])<1e-6 else bm.verts.new((q.x*s,q.y,q.z))
            for f in F:bm.faces.new([P[s,k] for k in f][::s])
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
        if sum(f.normal.y*f.calc_area() for f in bm.faces)<0:bmesh.ops.reverse_faces(bm,faces=bm.faces)
        me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();o=add(name,me,m)
        if bev:x=o.modifiers.new('b','BEVEL');x.width=bev*C;x.segments=3;x.limit_method='ANGLE';x.angle_limit=.3;x.harden_normals=False
        return o
    V=dict(G);V.update({'i'+k:dentro(k,.07,1.1) for k in OC});ma=piastre('maschera','nero',V,[f.split() for f in FF]+[[a,b,'i'+b,'i'+a] for a,b in zip(OC,OC[1:]+OC[:1])])
    VV={'a'+k:dentro(k,.07,1) for k in OC};VV.update({'b'+k:dentro(k,.2,6) for k in OC});piastre('cavita faro','buio',VV,[['a'+a,'a'+b,'b'+b,'b'+a] for a,b in zip(OC,OC[1:]+OC[:1])]+[['b'+k for k in OC]],0)
    piastre('vetro faro','vetro',{k:dentro(k,.05,.7) for k in OC},[OC],0)
    def disco(name,m,c,n,r,h,seg=28,sq=2,k=1):
        c=Vector(rz(c));n=Vector(n).normalized();o=loft(name,m,[(c-n*h*.5,r,r*k,n,(0,0,1)),(c+n*h*.3,r,r*k,n,(0,0,1)),(c+n*h*.5,r*.9,r*k*.9,n,(0,0,1))],seg,sq);return o
    for s in(1,-1):
        n=(s*.3,.95,.03);disco('parabola interna','parabola',(s*6,62,84.9),n,3,1.2,28,3.6,.62)
        for k in range(5):box('aletta','vetro',rz((s*(3.9+k*1.05),63.2-k*.32,84.9)),(.22,.7,3.2),(0,0,s*-.3),.05)
        disco('led interno','luce',(s*6,63,84.9),n,1.1,.5,16,3,.5)
        n=(s*.5,.86,.05);disco('ghiera esterna','motore',(s*11.2,58.6,88.2),n,2.2,.9);disco('proiettore esterno','lente',(s*11.2,59.3,88.2),n,1.8,1);disco('led esterno','luce',(s*11.2,59.9,88.2),n,.5,.4,14)
    tree=bvh([ma])
    def fronte(x,z,l):
        h,n,_,_=tree.ray_cast(V3(rz((x,200,z))),Vector((0,-1,0)))
        return (h+(n if n.y>0 else -n)*l*C) if h else V3(rz((x,60,z)))
    for s in(1,-1):
        bm=bmesh.new();g=[[bm.verts.new(fronte(s*(4.5+4.6*i/10),81.2+i/10*1.35+j*.42,.14)) for j in(0,1,2)] for i in range(11)]
        for i in range(10):
            for j in(0,1):bm.faces.new([g[i][j],g[i+1][j],g[i+1][j+1],g[i][j+1]])
        bm.normal_update()
        if sum(f.normal.y for f in bm.faces)<0:bmesh.ops.reverse_faces(bm,faces=bm.faces)
        me=bpy.data.meshes.new('luce diurna');bm.to_mesh(me);bm.free();add('luce diurna',me,'faro')['round']=1
        for x,z in((5.6,97.2),(4.9,94)):
            p=fronte(s*x,z,0);loft('vite maschera','alu',[((p.x/C,p.y/C+d*.6,rz((0,0,(p.z+.2)/C+d*.7))[2]),.62,.62,(0,.65,.75),(0,1,-.8)) for d in(-.3,.25)],14,2)
        pipe('braccio maschera','nero',[rz((s*8,51.6,99.6)),rz((s*11.4,47.6,100.6)),rz((s*13,43,99))],[1.1,.95,.9],12)
    # filo blu sotto gli occhi
    skin('labbro blu',Rz([[(17.2,53.6,88.6),(17.2,52.4,86.6),(16,50.4,85)],[(15.6,57,83.7),(15.5,55.6,82),(14,53.6,80.8)],[(9.9,62.5,80.9),(9.8,61.2,79.4),(8.6,59.4,78.4)],[(4.8,65.8,80.1),(4.6,64.8,78.8),(4.2,62.8,78.2)]]),'blu',lvl=3,thick=.4,crease=ridge(0,1,3,1,.7))
    for s in(1,-1):pipe('filo argento','alu',[rz((s*x,y,z)) for x,y,z in((17.35,53.5,88.4),(16.9,55.4,85.8),(15.75,57.1,83.6),(12.9,60.2,81.9),(9.95,62.8,80.8),(5,66,80))],.2,8)
    # --- strumento LCD esagonale, spostato a destra come nell'originale
    st=bvh([o for o in L if o.name.lower().startswith('instruments_')]);d=Vector((0,.8,-.6)).normalized();up=Vector((0,.6,.8));bm=bmesh.new();c0=V3(rz((5.6,28.6,119.8)));HX=[(-6.4,-.6),(-3.2,2.5),(5.4,2.7),(6.6,.7),(4,-2.9),(-4.6,-2.6)]
    def sul(a,b):
        h=st.ray_cast(c0+Vector((a*C,0,0))+up*b*C,d)[0];return h-d*.25*C if h else None
    q=[sul(*p) for p in HX]
    if all(q):
        # piano medio, cosi' il vetro resta piatto
        m0=sum(((p-c0).dot(d) for p in q))/6;m0=min(m0,min((p-c0).dot(d) for p in q)+.3*C);f=bm.faces.new([bm.verts.new(c0+Vector((a*C,0,0))+up*b*C+d*m0) for a,b in HX]);bm.normal_update()
        if f.normal.y>0:bmesh.ops.reverse_faces(bm,faces=[f])
        me=bpy.data.meshes.new('lcd');bm.to_mesh(me);add('lcd',me,'lcd')
    bm.free()
    # --- specchi a rombo su gambo corto
    for s in(1,-1):
        pipe('gambo','nero',[rz((s*20,32.4,104.2)),rz((s*20,32.4,113.4)),rz((s*21.6,32.2,116)),rz((s*27.4,31,120.6))],[1.15,1,.95,1.15],14)
        R0=Matrix.Translation(V3(rz((s*34.6,29,123))))@Matrix.Rotation(s*.3,4,'Z');H=[(-7.4,-.6),(-5.6,1.9),(2.6,4.7),(7.6,2.2),(3.4,-3.2),(0,-4.6),(-6,-3)];HH=[]
        for i,p in enumerate(H):
            a,b,e=Vector(H[i-1]),Vector(p),Vector(H[(i+1)%len(H)])
            for t in(-.22,0,.22):HH.append(b+(a-b)*max(0,-t)+(e-b)*max(0,t)-(b-(a+e)/2)*(.1 if t==0 else 0))
        def ring(bm,k,y):return [bm.verts.new(R0@Vector((p.x*s*k*C,y*C,p.y*k*C))) for p in HH]
        bm=bmesh.new();NN=len(HH);rr=[ring(bm,.97,-1.2)]+[ring(bm,max(.05,math.cos(j/8*math.pi/2))**.75,-1.2+4.6*math.sin(j/8*math.pi/2)) for j in range(9)]
        for g,h in zip(rr,rr[1:]):
            for i in range(NN):bm.faces.new([g[i],g[(i+1)%NN],h[(i+1)%NN],h[i]])
        bm.faces.new(rr[-1]);bm.faces.new(rr[0][::-1]);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new('guscio');bm.to_mesh(me);bm.free();add('guscio',me,'nero')['round']=1
        bm=bmesh.new();f=bm.faces.new(ring(bm,.92,-1.4));bm.normal_update()
        if f.normal.y>0:bmesh.ops.reverse_faces(bm,faces=[f])
        me=bpy.data.meshes.new('specchio');bm.to_mesh(me);bm.free();add('specchio',me,'specchio')
    # --- frecce: goccia nera con lente arancio
    def freccia(p,s,dietro):
        x,y,z=p;q=lambda u,v=0:rz((s*(x+u),y,z+v))
        pipe('gambo freccia','nero',[q(-5),q(-1.5),q(1)],[.9,.8,.85],12);loft('guscio freccia','nero',[(q(u),w,h,(s,0,0),(0,0,1)) for u,w,h in((.4,.9,.9),(2,1.7,1.55),(4,2,1.8),(6.4,1.4,1.2),(8,.35,.3))],18,2.1)
        yy=-.9 if dietro else .9;loft('bulbo','catari',[(Vector(q(u))+Vector((0,yy*1.1,0)),w,h,(s,0,0),(0,0,1)) for u,w,h in((2.2,.7,.6),(3.2,1.15,.95),(4.6,1.15,.95),(5.6,.7,.6))],14,2.1);loft('lente freccia','chiaro',[(Vector(q(u))+Vector((0,yy,0)),w,h,(s,0,0),(0,0,1)) for u,w,h in((1.6,1.1,1.1),(3.2,1.7,1.5),(4.6,1.7,1.45),(6.6,1,.8),(7.6,.3,.25))],18,2.1)
    # --- convogliatori ai lati del radiatore e feritoie nelle prese
    for s in(1,-1):
        panel('convogliatore',[(1385,545),(1440,550),(1468,592),(1440,690),(1372,772),(1345,766),(1341,738),(1372,600)],lambda y,z:22.6+max(0,y-34)*.22,'nero',sides=(s,),thick=.8,step=2)
        freccia((26.6,*PX(1383,632)),s,False);freccia((9.4,*PX(340,460)),s,True)
        for z in(86.6,83,79.4,76):box('feritoia','nero',rz((s*(18.9-(86-z)*.08),45.6-(86-z)*.1,z)),(5,2.6,.7),(.12,s*-.22,0),.2)
        c0=PX(1592,818);disco('catarifrangente','catari',(s*13.4,*c0),(s,0,0),2.2,1,26)
        c0=PX(106,665);disco('catarifrangente','catari',(s*9.2,*c0),(s,0,0),2.7,1.2,28);disco('ghiera catarifrangente','nero',(s*8.8,*c0),(s,0,0),3,1.2,28)
    # --- portatarga montato sul forcellone, con parafango e luce
    def lastra(name,m,pts,x0,x1,b=.3):
        bm=bmesh.new();P=[PX(*p) if p[0]>-200 else p[1:] for p in pts];A=[bm.verts.new(V3(rz((x0,*p)))) for p in P];B=[bm.verts.new(V3(rz((x1,*p)))) for p in P];n=len(P)
        bm.faces.new(A);bm.faces.new(B[::-1])
        for i in range(n):bm.faces.new([A[i],B[i],B[(i+1)%n],A[(i+1)%n]])
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();o=add(name,me,m);x=o.modifiers.new('b','BEVEL');x.width=b*C;x.segments=3;x.limit_method='ANGLE';x.angle_limit=.5;return o
    lastra('parafango dietro','nero',[(246,612),(182,640),(120,626),(102,700),(72,785),(100,773),(142,713),(200,673)],-7.6,7.6,.5)
    lastra('braccio luce','nero',[(152,630),(148,576),(126,560),(70,562),(66,583),(106,588),(112,628)],-3.6,3.6,.4);box('luce posteriore','stop',S(97,607,0),(6.6,1.2,3.2),(-.1,0,0),.25)
    TP=S(80,692,0);box('targa','bianco',TP,(19,.4,12.6),(-.2,0,0),.15);box('piastra targa','nero',S(84,692,0),(20.2,.6,13.4),(-.2,0,0),.25)
    for t,dz in(('RN',2.9),('09071',-2.9)):
        me=text(t,5.8*C,0);me.transform(Matrix.Translation(V3(TP))@Matrix.Rotation(-.2,4,'X')@Matrix.Translation((0,-.26*C,dz*C))@Matrix.Rotation(math.pi/2,4,'X'));add('sigla',me,'opaco')
    lastra('staffa targa','nero',[(-999,-68,33.6),(-999,-70,26.6),(-999,-78,29),(-999,-99,50),(-999,-100,58),(-999,-94,57)],-12.9,-12.1,.2);pipe('traversa targa','nero',[rz((-12.5,-96.6,54)),rz((-9,-97,54)),rz((-4,-97,54.6))],1.5,14)
    lastra('sottocoda','nero',[(300,412),(352,474),(412,480),(520,452),(470,404)],-6.4,6.4,.8);lastra('fanalino coda','opaco',[(262,372),(300,412),(352,424),(330,372)],-7.6,7.6,.6)
    # --- scarico corto sotto il motore: camera, silenziatore a punta tagliata e paracalore
    loft('camera scarico','tubi',[(S(X,Y,x),w,h,(-.1,-1,.02),(0,0,1)) for X,Y,x,w,h in((985,1022,1,3.4,3),(950,1016,2,7,4.6),(860,1014,4,9.4,5),(770,1012,6,9,4.8),(712,1000,7.4,7,3.4),(694,992,8,5,2))],36,3)
    m=Vector(S(640,891,19.2));nn=Vector((.8,-.56,.2)).normalized();ax=Vector((.42,-1,.72))
    loft('silenziatore','satinato',[(S(812,992,8.5),2.2,2.4,ax,(0,.6,1)),(S(764,960,11.6),3.4,4,ax,(0,.6,1)),(S(712,926,14.6),4.6,5,ax+nn*.3,(0,.6,1)),(m-nn*2.6,5.8,5.1,nn,(0,.35,1)),(m-nn*.5,5.9,5.2,nn,(0,.35,1)),(m,5.5,4.8,nn,(0,.35,1))],40,3,cap=False)
    loft('bocca','satinato',[(m+nn*d,w,w*.94,nn,(0,.35,1)) for d,w in((-.25,5.45),(.25,4.6),(.55,4.1),(.6,3.8),(.4,3.4),(-2.6,3.1))],40,2,cap=False);loft('anello bocca','opaco',[(m+nn*d,w,w*.94,nn,(0,.35,1)) for d,w in((-2,3.3),(-.1,3.3),(-.1,2.7),(-2,2.6))],36,2,cap=False);loft('fondo bocca','buio',[(m+nn*d,3.1,2.9,nn,(0,.35,1)) for d in(-2.6,-2.3)],28,2)
    panel('paracalore',[(652,930),(742,944),(852,1000),(862,1022),(832,1026),(706,984),(660,950)],lambda y,z:terp(y,[(-46,18.6),(-34,18.4),(-20,16.4)]),'nero',sides=(1,),thick=1,step=1.8);pipe('vite paracalore','alu',[S(806,1002,17.6),S(806,1002,18.6)],.7,10)
    # --- grafiche: ritagli fitti appoggiati sulla carrozzeria, di lato o dall'alto
    def decal(name,me2d,place,tree,m,d,off=.2):
        bm=bmesh.new();bm.from_mesh(me2d);d=Vector(d).normalized()
        for ax in(0,1):
            lo=min(v.co[ax] for v in bm.verts);hi=max(v.co[ax] for v in bm.verts);t=lo+.5
            while t<hi:
                bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=[t if i==ax else 0 for i in range(3)],plane_no=[1 if i==ax else 0 for i in range(3)]);t+=.5
        bad=[]
        for v in bm.verts:
            h,n,_,_=tree.ray_cast(V3(rz(place(v.co.x,v.co.y)))-d*90*C,d)
            if h is None or abs(n.dot(d))<.3:bad.append(v)
            else:v.co=h+(n if n.dot(d)<0 else -n)*off*C
        bmesh.ops.delete(bm,geom=bad,context='VERTS');bm.normal_update()
        if sum(f.normal.dot(d) for f in bm.faces)>0:bmesh.ops.reverse_faces(bm,faces=bm.faces)
        me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();return add(name,me,m)
    def forme(*Ps):
        vs,fs=[],[]
        for P in Ps:fs.append(list(range(len(vs),len(vs)+len(P))));vs+=[(*p,0) for p in P]
        me=bpy.data.meshes.new('p');me.from_pydata(vs,[],fs);return me
    fianco=bvh([o for o in L if o.name.startswith(('scoops','tank sides'))]);tank=bvh([named('fuel tank')]);coda=bvh([named('tail_plastics')])
    bar=lambda u0,v0,u1,v1,sh=.42:[(u0+v0*sh,v0),(u1+v0*sh,v0),(u1+v1*sh,v1),(u0+v1*sh,v1)]
    cy,cz=PX(1376,497);cer=lambda r,n=36:[(math.cos(i/n*6.2832)*r,math.sin(i/n*6.2832)*r) for i in range(n)]
    for s in(1,-1):
        lato=(-s,0,0)
        # sbarra piena e 09 squadrato
        P=lambda u,v:(0,cy+s*u,cz+v-.2*s*u)
        decal('zero nove',forme(bar(-10,-1.5,-5.2,1.5),bar(-3.6,-1.9,-2.5,1.9),bar(.9,-1.9,2,1.9),bar(-2.5,.95,.9,1.9),bar(-2.5,-1.9,.9,-.95),bar(7.5,-1.9,8.6,1.9),bar(3,.95,7.5,1.9),bar(3,-.45,4.1,.95),bar(4.1,-.45,7.5,.35),bar(3,-1.9,7.5,-1.1)),P,fianco,'bianco',lato)
        # stemma tondo con i tre diapason
        ey,ez=PX(1265,383);E=lambda u,v:(0,ey+s*u,ez+v);decal('stemma','' or forme(cer(2.35)),E,tank,'alu',lato,.1);decal('stemma fondo',forme(cer(2.05)),E,tank,'opaco',lato,.16)
        ast=[]
        for k in range(6):
            a=k*math.pi/3+math.pi/2;c,q=math.cos(a),math.sin(a);ast.append([(c*r-q*w,q*r+c*w) for r,w in((.2,-.14),(1.8,-.3),(1.8,.3),(.2,.14))])
        decal('stemma diapason',forme(*ast),E,tank,'alu',lato,.22)
        # fasce bianche che seguono la spalla del serbatoio, viste dall'alto
        su=lambda u,v:(s*u,v,100)
        def spalla(y):
            # quanto e' largo il serbatoio dove comincia a scendere di lato
            for k in range(230,20,-2):
                h,n,_,_=tank.ray_cast(V3(rz((s*k/10,y,130))),Vector((0,0,-1)))
                if h and n.z>.5:return k/10
            return 3
        def fascia(T):
            A,B=[],[]
            for k in range(25):
                y=T[0][0]+(T[-1][0]-T[0][0])*k/24;e=min(terp(-y,[(-a,b) for a,b,_ in T]),spalla(y)-.35);A.append((e,y));B.append((e-terp(-y,[(-a,c) for a,_,c in T]),y))
            decal('fascia bianca',forme(*[[A[k],A[k+1],B[k+1],B[k]] for k in range(24)]),su,tank,'bianco',(0,0,-1),.16)
        fascia([(25.5,18.2,2.7),(14.2,18.4,3)]);fascia([(12.8,17.9,2.9),(5,14.4,2.6),(-1,9,1.6),(-6,6.2,.8),(-12,4.6,.35)])
        decal('filo blu coda',forme([PX(494,447),PX(560,464),PX(612,488),PX(606,496),PX(552,480),PX(506,460)]),lambda u,v:(0,u,v),coda,'blu',lato)
    decal('marca parafango',text('YAMAHA',1.7),lambda u,v:(-u,80.5-v*.8,62+v*.6),bvh([named('front fender_')]),'bianco',(0,-.6,-.8),.1)
def superbike():
    global PX,XP
    # BMW M 1000 RR come nella foto di riferimento: carena, muso, ali, specchi, fari e scarico modellati da zero (misure in centimetri)
    KEEP=('front rim','front tire','front rotor','fromt rotor','front  abs','front abs','valve stem','front cal','front brake pads','front pad','front fender','front axle','front spacer','fork_tube','fork pinch','lower reciev','bleed','rear ','rough_swing','left chain','right chain','inner link','outer link','sprocket','shock','piston','swingarm','left rearset','right rearset','pegs','shifter','quick shift','clutch cover','crank','stator','timing','water pump','cylinders','frame','engine mount','hall','abs sensor','abs cable','countershaft','valve cover')
    NARROW={'crank':.8,'clutch':.72,'stator':.62,'timing':.72,'water':.62,'cylind':.76,'oil pa':.8,'frame':.7,'engine':.64,'valve cover':.76}
    for o in list(L):
        n=o.name.lower()
        if not n.startswith(KEEP) or 'turn signal' in n or 'signal wires' in n or 'fluid' in n or 'line capture' in n or n.startswith('fork_tube.002'):L.remove(o);bpy.data.objects.remove(o);continue
        for k,v in NARROW.items():
            if n.startswith(k):o.data.transform(Matrix.Diagonal((v,1,1,1)));break
        to='azzurro' if 'calipers_anod' in n else 'forcella' if n.startswith(('fork_tube','lower reciev')) else 'carbonio' if n.startswith(('front fender_','front rim','rear wheel geom','rear hugger')) else 'acciaio' if o.data.materials[0].name=='oro' else None
        if to:o.data.materials[0]=M[to]
        if 'rotor' in n:
            for i in range(len(o.data.materials)):o.data.materials[i]=M['disco']
        elif 'cal' in n[:12] and 'anod' not in n:o.data.materials[0]=M['forcella']
        # la testa di sterzo e il telaio alto restano sotto la carena
        for v in o.data.vertices:
            z=v.co.z/C
            if z>78 and n.startswith('frame'):v.co.z=(78+(z-78)*.2)*C
            if z>84 and n.startswith('fork_tube'):v.co.z=(84+(z-84)*.35)*C
    def tex(name,file,rough,coat=0):
        x=mat(name,(1,1,1),rough,.05,coat=coat);im=bpy.data.images.load(os.path.join(BODY,file));im.pack();t=x.node_tree.nodes.new('ShaderNodeTexImage');t.image=im
        x.node_tree.links.new(t.outputs[0],x.node_tree.nodes['Principled BSDF'].inputs['Base Color']);M[name]=x
    tex('carena_dx','lato_dx.png',.34,.35);tex('carena_sx','lato_sx.png',.34,.35);tex('carena_muso','fronte.png',.34,.35);tex('numero','numero.png',.35,.4);tex('tft','tft.png',.2);q=M['tft'].node_tree;q.links.new(next(n for n in q.nodes if n.type=='TEX_IMAGE').outputs[0],q.nodes['Principled BSDF'].inputs['Emission Color']);q.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=1
    
    M['fume_chiaro']=mat('glass_cupolino',(.05,.052,.056),.05,.1,coat=1,al=.56);M['nero_carena']=mat('nero_carena',(.0072,.0076,.0091),.34,.05,coat=.35);M['ghisa']=mat('ghisa',(.085,.087,.092),.46,.55);M['pinza']=mat('pinza',(.012,.05,.3),.3,.4,coat=.6);M['luce proiettore']=mat('luce_proiettore',(.75,.85,1),.2,0,1.1)
    for k,c,rr in(('titanio',(.2,.172,.145),.4),('titanio_blu',(.13,.13,.17),.34)):q=M[k].node_tree.nodes['Principled BSDF'].inputs;q['Base Color'].default_value=(*c,1);q['Roughness'].default_value=rr
    q=M['vetro'].node_tree.nodes['Principled BSDF'].inputs;q['Base Color'].default_value=(.3,.33,.36,1);q['Alpha'].default_value=.1
    # parafango: via il pezzo che scende dietro la ruota
    o=named('front fender_');bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,60*C,0),plane_no=(0,1,.35),clear_inner=True);bm.to_mesh(o.data);bm.free();o.data.materials[0]=M['opaco']
    for o in L:
        n=o.name.lower()
        if 'calipers_anod' in n:o.data.materials[0]=M['ghisa']
        elif n.startswith('front cal'):o.data.materials[0]=M['pinza']
        elif 'rearset' in n or n.startswith('shifter'):o.data.materials[0]=M['ghisa']
        elif n.startswith('lower reciev'):o.data.materials[0]=M['acciaio']
    M['ambra']=mat('ambra',(.42,.2,.03),.2,0,coat=.6);M['disco'].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.3,.3,.31,1)
    # ===== corpo ricalcato sulla tavola di riferimento =====
    # vista da destra: pixel della tavola (ingrandita 4 volte) -> centimetri, tolta l'inclinazione del cavalletto
    PX=lambda X,Y:(72.2-(1650-X)/9.24-(893-Y)/9.24*.033,29.8+(893-Y)/9.24-(1650-X)/9.24*.033)
    def XP(y,z):h=(z-29.8+.033*(72.2-y))/1.0011;d=72.2-y-.033*h;return 1650-9.24*d,893-9.24*h
    S=lambda X,Y,x:rz((x,*PX(X,Y)))
    # mezza larghezza della carena: dalla vista di fronte (quota) e dalla pianta (lunghezza)
    WZ=[(15,6.8),(18,8.6),(24,13.8),(32,19.6),(43,23.6),(53,25.8),(62,26.6),(72,27),(80,26.2),(90,24)]
    WY=[(-16,.85),(-6,.92),(8,.985),(20,1),(40,1),(52,.965),(62,.88),(72,.74),(80,.6)]
    W=lambda y,z:terp(z,WZ)*terp(y,WY)
    K1=lambda x:(lambda y,z:x)
    # --- muso
    muso=Rz([[(0,67.2,99),(5.4,67,98),(9.6,64.6,98.2),(14.2,56,101.6),(17.8,46.8,105),(19.6,38,107.6)],
     [(0,72.9,90.2),(4.4,72.6,89.9),(10.4,67.8,94),(16.4,60.6,96.6),(20.4,54.6,99),(21.6,47,101.8)],
     [(0,74.4,87),(5,74,86.8),(12,70.2,88.2),(18.6,65,89.6),(23.4,61.4,91),(25,57.6,93.4)],
     [(0,77.6,79.6),(3.7,77.4,79.2),(9.6,75.4,78.6),(18.4,67.2,82),(24.6,59.6,83),(26.8,51.4,82)],
     [(0,79.7,74.6),(1.8,79.3,74.9),(9.4,75.2,72.2),(14.2,69.4,73),(20.6,63,76.4),(24.4,53,78.6)],
     [(0,78.2,72.4),(3.6,76.8,71.4),(8.8,72.8,70),(13.6,67,70.4),(19.4,60,73),(22.8,51,75.6)],
     [(0,66,71),(4,65.6,70.6),(8.2,63.6,69.8),(13,59,69.8),(17.4,53.6,70.8),(20.4,48,73)]])
    skin('muso',muso,holes={(1,0),(2,0),(3,0),(3,1),(3,2)},uv='muso',thick=.5,crease=ridge(0,2,3,2,.35)+ridge(3,2,3,5,.85)+ridge(4,2,4,5,.6)+ridge(5,0,5,5,.5)+[((3,1),(4,1),.6),((3,3),(4,3),.8),((4,0),(4,1),.6)]+ridge(1,0,1,1,.8)+ridge(1,1,3,1,.7))
    # presa d'aria: bordo netto e condotto profondo
    rim=[rz(p) for p in((0,72.9,90),(4.3,72.6,89.8),(5.2,74,86.8),(4.5,75.9,82.4),(3.3,77.8,78),(1.7,79.2,75.1),(0,79.7,74.6))]
    duct=[[(x*k,y-d,83.6+(z-83.6)*k2) for x,y,z in rim] for k,k2,d in((1.1,1.04,-.05),(1.05,1.02,.45),(.99,.985,.4),(.93,.93,3),(.8,.8,14))]
    o=skin('presa aria',duct,'opaco',lvl=2,thick=0,crease=ridge(0,1,4,1,.75)+ridge(0,2,4,2,.4));bm=bmesh.new();bm.from_mesh(o.data)
    if sum(f.normal.x*f.calc_center_median().x for f in bm.faces)>0:bmesh.ops.reverse_faces(bm,faces=bm.faces)
    bm.to_mesh(o.data);bm.free();box('fondo presa','buio',(0,62,84),(12,.4,22))
    box('cornice radar','opaco',rz((0,69.5,95)),(8.6,1,6.2),(.6,0,0),.35);box('pannello radar','opaco',rz((0,69.75,95.2)),(7,.9,4.4),(.6,0,0),.25)
    # --- fari: scocca scura, proiettore quadro e firma luminosa a gomito
    for s in(1,-1):
        a,b,c,d=[V3(mir(rz(p),s)) for p in((7.2,76.9,75.8),(18,67.2,81.4),(14,70,73.6),(9.4,75.2,72.6))]
        n=(b-a).cross(d-a).normalized();n=n if n.y>0 else -n
        def Q(u,v,dep):return (a*(1-u)+b*u)*(1-v)+(d*(1-u)+c*u)*v-n*dep*C
        def patch(name,m,f,nu,nv):
            bm=bmesh.new();g=[[bm.verts.new(f(i/nu,j/nv)) for j in range(nv+1)] for i in range(nu+1)]
            for i in range(nu):
                for j in range(nv):bm.faces.new([g[i][j],g[i+1][j],g[i+1][j+1],g[i][j+1]])
            bm.normal_update()
            if sum((f.normal.dot(n) for f in bm.faces))<0:bmesh.ops.reverse_faces(bm,faces=bm.faces)
            me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();o=add(name,me,m);o['round']=1;return o
        patch('fondo faro','buio',lambda u,v:Q(u*1.4-.2,v*1.7-.35,3.2-1.2*u),6,4)
        patch('vetro faro','vetro',lambda u,v:Q(u*1.12-.06,v*1.12-.06,.1-.4*math.sin(math.pi*u)*math.sin(math.pi*v)),14,8)
        KK=[(.97,.06),(.95,.5),(.9,.93),(.5,.96),(.06,.94),(-.02,.5)]
        def firma(t,w):
            t=max(0,min(.9999,t))*(len(KK)-1);i=int(t);k=t-i;p=[KK[i][j]*(1-k)+KK[i+1][j]*k for j in(0,1)];return Q(p[0]+(.5-p[0])*w*.14,p[1]+(.5-p[1])*w*.4,.7)
        patch('luce diurna','faro',firma,40,3)
        g=Q(.52,.44,1.5);q=n.to_track_quat('Z','Y').to_matrix().to_4x4()
        for m,ww,hh,e in(('lucido',5.4,4.4,-.5),('lente',4.6,3.6,0),('luce proiettore',1.5,1.1,.3)):
            bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.transform(bm,verts=bm.verts,matrix=Matrix.Translation(g+n*e*C)@q@Matrix.Diagonal((ww*C,hh*C,.8*C,1)));me=bpy.data.meshes.new('proiettore');bm.to_mesh(me);bm.free();o=add('proiettore',me,m);x=o.modifiers.new('b','BEVEL');x.width=.5*C;x.segments=3
    # --- cupolino: base a V, cupola alta e inclinata
    skin('cupolino',Rz([[(0,67.6,99),(5.2,67.4,98),(9.4,65,98.4),(12.6,59.4,101),(15.4,51,104)],[(0,62.6,104.6),(6,61.8,104.2),(11,58.4,104),(14.4,52.4,105.2),(16.4,44.6,106.8)],[(0,57,110.6),(6.4,56,110.2),(11.2,52.6,109.6),(14,46.6,109.6),(15.4,39.4,109.4)],[(0,51.2,116.4),(5.6,50.4,115.8),(10,48,114.8),(12.6,45,113.8),(13.6,41.4,112.6)],[(0,46.4,120.2),(3.8,46,119.8),(6.8,45.2,118.7),(8.8,44.2,117.3),(9.8,43.4,116)]]),'fume_chiaro',lvl=3,thick=.3,crease=ridge(4,0,4,4,.5))
    for s in(1,-1):
        panel('orlo',[(1346,158),(1366,150),(1500,206),(1520,232),(1480,238),(1352,196)],lambda y,z:19.4+(107-z)*.35,'lucido',sides=(s,),step=1.6,roll=.5,thick=2)
        for y,z,x in((66,98,8),(57,101.8,13.6),(47,105.6,16.4)):pipe('vite','acciaio',[rz((s*x,y,z)),rz((s*(x+.2),y+.3,z+.2))],.38,10)
    # --- carena: spalla lucida, fascia M, puntale; tra i pannelli si vedono feritoie e motore
    spalla=lambda y,z:W(y,72)-max(0,z-71)*.5-max(0,z-80)*.25-max(0,y-58)*.1
    panel('spalla',[(1128,524),(1200,455),(1287,382),(1350,384),(1440,418),(1510,398),(1580,398),(1625,430),(1640,485),(1600,512),(1480,522),(1310,522)],spalla,'nero_carena',lift=-.4)
    panel('fascia',[(916,546),(1000,533),(1130,523),(1310,513),(1480,512),(1600,502),(1640,498),(1636,560),(1600,592),(1540,634),(1440,692),(1400,717),(1330,750),(1264,778),(1257,720),(1325,662),(1380,600),(1368,588),(1250,570),(1070,597),(985,574)],W,uv='lato',lift=.35)
    panel('puntale',[(944,562),(985,570),(1070,592),(1120,584),(1104,622),(1168,690),(1192,736),(1242,744),(1258,716),(1268,770),(1330,745),(1400,712),(1362,776),(1346,830),(1352,900),(1371,1016),(1185,1016),(1040,890),(974,836),(1030,750),(1041,694),(1030,640),(990,592)],W,uv='lato',lift=-.25)
    fondo=lambda y,z:W(y,z)-5.5
    rr=[]
    for X,Y in((1600,560),(1540,632),(1440,690),(1364,774),(1348,830),(1353,900),(1370,1010)):y,z=PX(X,Y);w=W(y,z)-.6;rr.append([(w,y-.4,z),(max(3,w-3.4),y-1.8,z),(max(2,w-8),y-9,z)])
    skin('interno carena',Rz(rr),'opaco',lvl=2,thick=.3)
    panel('fondo feritoie',[(1085,600),(1250,560),(1400,585),(1400,640),(1280,740),(1180,760),(1080,650)],fondo,'buio',thick=.2,step=4)
    panel('coperchio motore',[(1088,640),(1120,622),(1196,664),(1218,716),(1196,738),(1160,700)],fondo,'ghisa',lift=1.6)
    for i in range(4):panel('lamella',[(1150+52*i,600-i*3),(1196+50*i,574+i*2),(1282+30*i,640-i*10),(1300+24*i,668-i*16),(1262+28*i,660-i*12)],W,'opaco',thick=1.1,lift=-1.1-.25*i,step=1.8,roll=.4)
    panel('aletta puntale',[(1236,752),(1256,756),(1262,852),(1168,860),(1168,852),(1240,840)],W,'opaco',lift=.55,step=1.5,roll=.35,thick=.9)
    skin('chiglia',Rz([[(0,43,15.4),(4,43,15.6),(6.6,43,18)],[(0,30,14.6),(4,30,14.8),(6.4,30,17.4)],[(0,20,14.8),(3.8,20,15),(6,20,17.6)]]),'opaco',lvl=2,thick=.4)
    # telaio, carter frizione, perno
    for s in(1,-1):
        panel('telaio',[(832,566),(905,548),(946,564),(990,592),(935,620),(892,676),(882,740),(906,800),(884,862),(832,872),(808,840),(824,760),(820,640)],lambda y,z:18.6+terp(z,[(30,0),(60,1.4)]),'opaco',sides=(s,),thick=2.2,roll=.9)
        for nm,m,(X,Y),r0,x0,x1 in(('carter','ghisa',(958,694),9,13,20.4),('carter orlo','motore',(958,694),9.8,13,18.6),('coperchio','ghisa',(958,694),2.6,19,21.4),('perno','alu',(855,757),2.9,17,20.6),('perno foro','buio',(855,757),1.2,18,20.9)):
            c0=S(X,Y,0);loft(nm,m,[((s*x0,c0[1],c0[2]),r0,r0,(1,0,0),(0,0,1)),((s*(x1-.5),c0[1],c0[2]),r0,r0,(1,0,0),(0,0,1)),((s*x1,c0[1],c0[2]),r0*.93,r0*.93,(1,0,0),(0,0,1))],40,2)
        for i in range(5):t=i/5*6.283+.5;c0=S(958,694,0);pipe('costola carter','ghisa',[(s*20.6,c0[1]+math.cos(t)*2,c0[2]+math.sin(t)*2),(s*20.3,c0[1]+math.cos(t)*8,c0[2]+math.sin(t)*8)],[.8,.55],10)
        for i in range(10):
            t=i/10*6.283;c0=S(958,694,0);pipe('vite carter','acciaio',[(s*18.4,c0[1]+math.cos(t)*9.4,c0[2]+math.sin(t)*9.4),(s*19.2,c0[1]+math.cos(t)*9.4,c0[2]+math.sin(t)*9.4)],.55,8)
        panel('carter basso',[(900,780),(975,838),(1036,888),(1000,884),(950,890),(905,862)],K1(16.6),'ghisa',sides=(s,),thick=1.4)
        panel('basamento',[(880,740),(1060,740),(1190,1000),(1120,930),(900,930)],K1(12.5),'motore',sides=(s,),thick=.6,step=4)
        # protezioni forcella: guscio largo in carbonio che scende dal parafango
        skin('guscio forcella',[[mir(rz(p),s) for p in q] for q in([(5.4,79,62.6),(8.6,78,62.6),(12,73.4,61.8),(12.8,65.4,59)],[(7.4,80.4,56),(11,79.6,56.4),(14.4,75,56),(14.8,66.6,54.6)],[(8,81,47),(11.8,80,47),(14.8,74.6,46.6),(14.8,67.4,45.6)],[(8,80.6,38.6),(11.4,79.4,38),(13.8,75,37.4),(13.6,69.6,37.6)],[(8,79.2,33.4),(10.6,78.2,32.8),(12.4,75,32.4),(12.2,71.4,33)])],'carbonio_opaco',lvl=3,thick=.5,mirror=False,crease=ridge(0,2,4,2,.65)+ridge(0,1,4,1,.4))
        c0=S(1597,765,15.6);box('catarifrangente','freccia',(s*15.6,c0[1],c0[2]),(.8,2.6,5.8),(.32,0,0),.2)
    # radiatore dietro la ruota
    skin('radiatore',Rz([[(0,47,68),(10,46,68),(19,42,68)],[(0,43,42),(10,42,42),(17,38.6,42)]]),'buio',lvl=1,thick=.4)
    box('paratia','buio',rz((0,40,75)),(37,1,15),(0,0,0),.3)
    for i in range(15):z=43.4+i*1.65;y=43.7+(z-42)*.155;pipe('alette radiatore','nero_labbro',[(-17.6,y-4.2,z),(-9,y-.9,z),(0,y,z),(9,y-.9,z),(17.6,y-4.2,z)],.32,6)
    # --- ali: lama unica sotto il muso, spigolo, deriva e braccio che torna alla carena
    for s in(1,-1):
        G=[(0,71.6,82,64,1),(7,71.3,81.4,63.6,1.6),(14,70.2,80,63,2.6),(21,68.4,78.6,62.4,3.4),(28,66.2,77.2,62,4),(32.8,64.4,76.2,61.8,4.2),(34.6,62.6,75.2,61.8,3.4),(34.5,59.8,74.2,62,2.4),(33,55.8,72.6,62.6,1.6),(31.6,53.8,71.8,63,1.2),(30.2,54.2,71,62.6,1.2),(27.6,57,67.6,58.6,1.4),(24.6,60.6,62,53,1.6)];secs=[]
        for i,(x,z,y1,y0,k) in enumerate(G):
            p,q=G[max(i-1,0)],G[min(i+1,len(G)-1)];d=Vector((s*(q[0]-p[0]),0,q[1]-p[1])).normalized();ch=Vector((0,y1-y0,-k if i<6 else 0)).normalized()
            secs.append((rz((s*x,(y1+y0)/2,z)),(y1-y0)/2,.7 if i<7 else .85 if i<10 else 1.15,d,d.cross(ch)*s))
        loft('ala','carbonio_opaco',secs,26,2.2)['round']=1
    # --- specchi: gambo che nasce accanto al cupolino, calotta esagonale appuntita in fuori
    for s in(1,-1):
        A=[rz(p) for p in((14.6,60,97.6),(18.4,58.6,101),(22.4,57,104.2),(26,55.2,106.8),(29.4,53.6,108.8))]
        loft('braccio specchio','opaco',[(mir(p,s),w,h,(s*.75,-.3,.62),(0,0,1)) for p,(w,h) in zip(A,((5.2,1.3),(4,1.15),(2.6,1.05),(2.1,1.1),(2.8,1.6)))],20,2.2)
        R0=Matrix.Translation(V3(rz((s*35.4,51.4,110.4))))@Matrix.Rotation(s*-.06,4,'Y')@Matrix.Rotation(s*.12,4,'Z')
        H=[(-7.4,-.6),(-5.6,2.2),(-1.6,4),(4,4.4),(6,3.4),(7.3,1),(6,-2.6),(3.4,-4),(-1,-4),(-5.4,-2.8)];HH=[]
        for i,p in enumerate(H):
            a,b,c=Vector(H[i-1]),Vector(p),Vector(H[(i+1)%len(H)])
            for t in(-.3,0,.3):HH.append(b+(a-b)*max(0,-t)+(c-b)*max(0,t)-(b-(a+c)/2)*(.12 if t==0 else 0))
        def ring(bm,k,y):return [bm.verts.new(R0@Vector((p.x*s*k*C,y*C,p.y*k*C))) for p in HH]
        bm=bmesh.new();J=9;NN=len(HH);rr=[ring(bm,.97,-1.4)]+[ring(bm,max(.05,math.cos(j/J*math.pi/2))**.8,-1.4+7*math.sin(j/J*math.pi/2)) for j in range(J+1)]
        for g,h in zip(rr,rr[1:]):
            for i in range(NN):bm.faces.new([g[i],g[(i+1)%NN],h[(i+1)%NN],h[i]])
        bm.faces.new(rr[-1]);bm.faces.new(rr[0][::-1]);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new('calotta');bm.to_mesh(me);bm.free();cal=add('calotta',me,'opaco');cal['round']=1
        bm=bmesh.new();f=bm.faces.new(ring(bm,.9,-1.62));bm.normal_update()
        if f.normal.y>0:bmesh.ops.reverse_faces(bm,faces=[f])
        me=bpy.data.meshes.new('specchio');bm.to_mesh(me);bm.free();add('specchio',me,'specchio')
        shell=bvh([cal]);bm=bmesh.new();g=[]
        for i in range(17):
            u=-.62+i/16*1.3;row=[]
            for j in range(4):
                h,nn,_,_=shell.ray_cast(R0@Vector((u*7.4*s*C,30*C,(-2.9+j*.62+max(0,u)*.4)*C)),R0.to_3x3()@Vector((0,-1,0)));row.append(bm.verts.new(h+(nn if nn.y>0 else -nn)*.06*C) if h else None)
            g.append(row)
        for i in range(16):
            for j in range(3):
                q=[g[i][j],g[i+1][j],g[i+1][j+1],g[i][j+1]]
                if all(q):bm.faces.new(q)
        bm.normal_update()
        if sum(f.normal.y for f in bm.faces)<0:bmesh.ops.reverse_faces(bm,faces=bm.faces)
        me=bpy.data.meshes.new('freccia');bm.to_mesh(me);bm.free();add('freccia',me,'lente_freccia')['round']=1
    # --- serbatoio sfaccettato, sella bassa, coda sottile
    T=[(33.4,87.6,11),(29,94.6,16.4),(14,99.4,22.4),(0,101,21.4),(-9.4,98.6,17),(-17,92.4,12.4),(-21.8,83.6,9)]
    skin('serbatoio',Rz([[(0,y,t),(w*.5,y,t-.5),(w*.84,y-.4,t-3.6-(t-84)*.12),(w,y-.6,t-9-(t-84)*.2),(w*.98,y-.4,min(t-10,82)),(w*.86,y,min(t-14,71))] for y,t,w in T]),uv='lato',lvl=3,thick=.3,crease=ridge(0,2,6,2,.8)+ridge(0,3,6,3,.6))
    # coperchi imbullonati sopra il serbatoio, come nella pianta
    pelle=bvh([o for o in L if o.name=='serbatoio'])
    def su(x,y,l):h=pelle.ray_cast(Vector((x*C,y*C,200*C)),Vector((0,0,-1)))[0];return Vector((x*C,y*C,(h.z if h else 96*C)+l*C))
    panel('coperchio serbatoio',[(-6,27.4),(-9.6,19.6),(-9.8,7),(-7.4,-5),(-4,-11.6),(4,-11.6),(7.4,-5),(9.8,7),(9.6,19.6),(6,27.4)],None,'opaco',sides=(1,),lift=.75,top=su,step=1.8,rnd=1.4)
    panel('guancia serbatoio',[(7.4,27),(12.6,23.6),(17.4,17),(17.8,8),(12.6,3),(9.2,-3.4),(11,7),(10.8,20)],None,'opaco',lift=.5,top=su,step=1.8)
    for s in(1,-1):
        for x,y in((12.4,20),(13.6,10),(7.6,22.6),(8,-1)):a=su(s*x,y,.7);loft('vite serbatoio','acciaio',[((a.x/C,a.y/C,rz((0,0,(a.z+.2)/C+k))[2]),.55,.55,(0,0,1),(0,1,0)) for k in(-.3,.12)],12,2)
    pipe('tappo','acciaio',[rz((0,4,100.4)),rz((0,4,101.7))],[4.4,4.2],40);pipe('tappo centro','alu',[rz((0,4,101.5)),rz((0,4,102.1))],[2.2,2.1],24)
    panel('fianchetto serbatoio',[(803,506),(845,470),(900,440),(960,427),(1060,436),(1150,452),(1194,438),(1290,372),(1300,392),(1150,524),(1000,534),(905,546),(840,530)],lambda y,z:terp(y,[(-22,14.4),(-8,18.6),(10,22),(34,19)])+(80-z)*.12,uv='lato')
    skin('sella',Rz([[(0,-20.4,83.6),(6,-20.4,83.2),(9,-20.4,80.4),(9.6,-20.4,73.6)],[(0,-28,82),(8.4,-28,81.8),(12.6,-28,79.6),(13,-28,72)],[(0,-38,82.4),(10,-38,82.3),(14.4,-38,80.4),(14.2,-38,73)],[(0,-47,84.4),(9.6,-47,84.3),(14,-47,82.8),(14,-47,76.4)],[(0,-53,87.6),(8.6,-53,87.6),(13,-53,86),(13.6,-53,82.6)]]),'sella',lvl=3,thick=.5)
    skin('codone',Rz([[(0,-52.4,88.4),(8,-52.4,88.4),(14,-52.6,87.6),(16,-53,84.6),(14.6,-53,79)],[(0,-57,95),(8,-57,95),(15,-57.4,93.2),(17.6,-58,89.6),(15,-58,82)],[(0,-63,97.2),(7.6,-63,97),(14.8,-63.6,95.2),(17.6,-64,91.8),(14.2,-64,84.6)],[(0,-74,98.2),(6.4,-74,98),(12.4,-74.4,96.4),(14,-75,93.6),(10.6,-75,89)],[(0,-83,98.7),(4.8,-83,98.6),(8.6,-83.4,97.6),(9.6,-84,96),(7.2,-84,94)],[(0,-88,98.6),(3,-88,98.5),(5.8,-88,98),(6.4,-88,97.2),(5,-88,96.4)]]),uv='lato',lvl=3,thick=.4,crease=ridge(0,2,5,2,.6)+ridge(0,3,5,3,.7)+ridge(5,0,5,4,.6))
    for s in(1,-1):
        panel('fianco coda',[(296,308),(396,300),(470,300),(522,348),(562,418),(640,452),(735,462),(836,434),(850,468),(805,500),(700,488),(560,440),(526,442),(536,500),(566,552),(506,474),(420,416)],lambda y,z:terp(y,[(-76,8.6),(-62,14.2),(-50,15),(-20,14.6)])-.6,'opaco',sides=(s,),thick=.8,step=2)
        panel('sottocoda',[(530,446),(700,480),(860,470),(960,540),(900,640),(800,640),(684,562),(566,552)],K1(12.4),'buio',sides=(s,),thick=.4,step=3)
        for pts,r in(([(528,440,14),(640,470,14.6),(760,508,16),(842,532,17.6)],1.25),([(528,440,14),(655,543,14.8),(740,600,15.8),(812,650,17)],1.25),([(634,470,14.6),(655,543,14.8)],1.0)):pipe('telaietto','forcella',[mir(S(X,Y,x),s) for X,Y,x in pts],r,14)
    skin('chiusura coda',Rz([[(0,-52,80),(8,-52,80),(13,-52,80)],[(0,-64,84),(7,-64,84),(12,-64,84.4)],[(0,-76,89.4),(5,-76,89.4),(8.6,-76,89.2)],[(0,-87.6,96.2),(2,-87.6,96.2),(4,-87.6,96.4)]]),'opaco',lvl=2,thick=.3)
    box('luce posteriore','stop',rz((0,-88.6,97.3)),(7,1,1.3),(0,0,0),.35)
    # portatarga: mensola piatta e braccio che scende, frecce ai lati
    box('mensola targa','opaco',S(222,300,0),(6.4,20,1.5),(-.08,0,0),.45);panel('braccio targa',[(188,302),(236,304),(186,366),(150,408),(96,500),(66,498),(130,368)],K1(2.3),'opaco',thick=2.2,step=1.6,roll=.5);box('luce targa','stop',S(77,508,0),(3.4,1.4,2.2),(-.55,0,0),.3)
    TP=S(118,398,0);box('targa','bianco',TP,(17.6,.4,13),(-.58,0,0),.15)
    for t,dz in(('RN',2.9),('10007',-3.1)):
        me=text(t,5.8*C,0);me.transform(Matrix.Translation(V3(TP))@Matrix.Rotation(-.58,4,'X')@Matrix.Translation((0,-.24*C,dz*C))@Matrix.Rotation(math.pi/2,4,'X'));add('sigla',me,'opaco')
    for s in(1,-1):
        p=S(135,290,0);pipe('gambo freccia','opaco',[(0,p[1],p[2]),(s*7,p[1]-.4,p[2]),(s*10,p[1]-.6,p[2])],[.8,.7,.6],10);loft('freccia dietro','freccia',[((s*x,p[1]-.6,p[2]),w,h,(s,0,0),(0,0,1)) for x,w,h in((9.6,.8,.7),(11,1.3,.8),(14.6,1.3,.7),(16.4,.5,.4))],14,2.2)
    # --- comandi: semimanubri, piastra ricavata dal pieno, steli con ghiera dorata, cruscotto TFT
    for s in(1,-1):
        pipe('semimanubrio','lucido',[(s*10.6,43.6,93.6),(s*17,41.2,92.8),(s*24,37.8,91.4),(s*35,32,88.4)],1.15,16);pipe('manopola','gomma',[(s*22.6,38.5,91.7),(s*29,35.2,90),(s*34.6,32.2,88.5)],[1.75,1.7,1.8],20)
        pipe('contrappeso','alu',[(s*34.8,32.1,88.4),(s*37,31,87.8)],[1.7,1.5],18);pipe('leva','lucido',[(s*19,44,92.6),(s*22,46.6,91.8),(s*28,44.6,89.8),(s*35,40.4,87.6)],[.9,.75,.6,.7],12);box('blocchetto','opaco',(s*20.6,40.8,92.8),(3.6,4.4,4.6),(0,0,s*-.4),.5);box('tasto rosso','rosso',(s*19.6,39.6,95.2),(1.4,1.4,.5),(0,0,s*-.4),.15)
        pipe('collare','alu',[(s*10.4,45.6,91),(s*10.4,44.6,97)],[3.1,3.1],26);pipe('ghiera','oro',[(s*10.4,44.65,96.9),(s*10.4,44.6,97.4)],[2.9,2.9],26);pipe('registro','alu',[(s*10.4,44.6,97.3),(s*10.4,44.5,98)],[2.3,2.2],26)
    pipe('serbatoio freno','ambra',[(15.8,47,98),(15.8,46.4,102.6)],[2.2,2.3],24);pipe('tappo freno','opaco',[(15.8,46.4,102.5),(15.8,46.2,104)],[2.5,2.5],24)
    box('piastra','forcella',(0,43.4,95.4),(24,6.8,1.8),(-.3,0,0),.6);pipe('dado sterzo','alu',[(0,42.4,95.6),(0,42.2,97.4)],[2.6,2.3],26);pipe('blocchetto chiave','opaco',[(0,47.6,95.6),(0,47.2,98.6)],[2.1,2],22)
    box('strumento','lucido',rz((0,50.4,101.2)),(18,1.8,9.4),(.42,0,0),.6)
    bm=bmesh.new();uvl=bm.loops.layers.uv.new('UVMap');R1=Matrix.Translation(V3(rz((0,49.4,101.4))))@Matrix.Rotation(.42,4,'X');f=bm.faces.new([bm.verts.new(R1@Vector((x*C,0,z*C))) for x,z in((-7.2,-3.9),(7.2,-3.9),(7.2,3.9),(-7.2,3.9))])
    for l,t in zip(f.loops,((0,0),(1,0),(1,1),(0,1))):l[uvl].uv=t
    bm.normal_update()
    if f.normal.y>0:bmesh.ops.reverse_faces(bm,faces=[f])
    me=bpy.data.meshes.new('schermo');bm.to_mesh(me);bm.free();add('schermo',me,'tft')
    # --- scarico: collettore, camera sotto il motore, raccordo e silenziatore esagonale in titanio
    pipe('collettore','titanio',[S(1150,966,4),S(1080,966,4),S(1060,966,4),S(960,966,4),S(890,966,4)],[2.7,2.8,3.5,3.5,2.7],26)
    loft('camera scarico','titanio',[(S(X,Y,1.5),w,h,(0,-1,-.03),(0,0,1)) for X,Y,w,h in((888,965,9.4,4),(882,960,10.6,5.6),(800,958,10.8,5.9),(740,972,10.8,4.6),(660,977,10.4,4),(644,982,9.2,3))],40,3.4)
    pipe('raccordo','titanio',[S(830,922,8),S(770,890,11.4),S(700,846,14.4),S(640,812,16.4),S(596,790,17.4)],[3.4,3,2.9,2.9,3],26)
    for X,Y,x in((752,882,12),(622,803,16.8)):c0=Vector(S(X,Y,x));loft('fascetta','acciaio',[(c0+Vector((.4,-1.7,1.05))*k,3.35,3.35,(.25,-1,.6),(0,.5,1)) for k in(-.35,.35)],26,2)
    A=Vector(S(596,792,17.4));B=Vector(S(236,572,24.6));d=B-A;sil=lambda t:A+d*t;up=(0,.55,1)
    loft('silenziatore','titanio',[(sil(t),w,h,d,up) for t,w,h in((0,3,3.1),(.05,3.4,3.6),(.17,4.7,5.9),(.19,4.8,6.1),(.5,4.8,6.1),(.84,4.8,6.1))],44,3.2)
    loft('fondello','carbonio_opaco',[(sil(t)+Vector((0,0,q)),w,h,d,(0,.75,1)) for t,w,h,q in((.83,4.9,6.2,0),(.93,4.9,6.1,.2),(1,4.4,5.3,.5),(1.005,3.5,4.2,.5),(.94,3,3.6,.2))],44,3,cap=False);loft('buco scarico','buio',[(sil(t),3.1,3.7,d,up) for t in(.93,.94)],30,2.3)
    pipe('staffa scarico','ghisa',[tuple(sil(.42)+Vector((-3,3,3.4))),S(560,690,15),S(620,718,14)],[1.2,1.6,1.8],12)
    # filo rosso e blu sui cerchi neri
    for w,y,z,x in(('wheel_lf',117.69,47.95,9.7),('wheel_lr',-117.7,49.7,11.9)):
        for s in(1,-1):
            for r,m in((36.2,'rosso'),(35.4,'blu notte')):
                bpy.ops.mesh.primitive_torus_add(major_segments=72,minor_segments=6,major_radius=r,minor_radius=.2 if m=='rosso' else .13,location=(s*x,y,z),rotation=(0,math.pi/2,0));o=bpy.context.object;o.data.transform(o.matrix_world);o.matrix_world=Matrix();o.data.materials.clear();o.data.materials.append(M[m]);o['w']=w;o['keep']=True;L.append(o)
                if m=='rosso':
                    # arco rosso: resta solo davanti e dietro
                    bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.delete(bm,geom=[v for v in bm.verts if not 1.15<abs(math.atan2(v.co.y-y,v.co.z-z))<1.65],context='VERTS');bm.to_mesh(o.data);bm.free()
def bvh(objs):
    vs,fs=[],[]
    for o in objs:
        k=len(vs);vs+=[v.co.copy() for v in o.data.vertices];fs+=[[k+i for i in p.vertices] for p in o.data.polygons]
    return BVHTree.FromPolygons(vs,fs)
superbike() if BODY else naked()
# triangoli: tanti dove si vede, pochi nei bulloni
dg=bpy.context.evaluated_depsgraph_get()
def tris(o):return sum(len(p.vertices)-2 for p in o.data.polygons)
before=sum(tris(o) for o in L)
for o in L:
    bpy.context.view_layer.objects.active=o
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True)
    for m in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=m.name)
    if o.data.has_custom_normals:bpy.ops.mesh.customdata_custom_splitnormals_clear()
    n=tris(o)
    if not o.get('keep'):
        area=sum(p.area for p in o.data.polygons);diag=max(o.dimensions)
        paint=o.data.materials[0].name in('vernice_blu','argento','sella')
        want=(26+area*.42+diag*5)*TARGET*(3 if paint else 1.5 if o['w'] else 1)
        if 'link' in o.name:want=20
        if want<n*.95:
            m=o.modifiers.new('d','DECIMATE');m.ratio=want/n;m.use_collapse_triangulate=True;bpy.ops.object.modifier_apply(modifier='d')
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(70 if o.get('round') else 38))
out=[]
GR={w:[o for o in L if o['w']==w] for w in('','wheel_lf','wheel_lr')}
for w,name in(('','corpo'),('wheel_lf','wheel_lf'),('wheel_lr','wheel_lr')):
    G=GR[w];bpy.ops.object.select_all(action='DESELECT')
    for o in G:o.select_set(True)
    bpy.context.view_layer.objects.active=G[0];bpy.ops.object.join();o=bpy.context.view_layer.objects.active;o.name=o.data.name=name;out.append(o)
    if not BODY or w:
        while o.data.uv_layers:o.data.uv_layers.remove(o.data.uv_layers[0])
    if o.data.uv_layers:o.data.uv_layers.active_index=0;o.data.uv_layers[0].active_render=True
    while o.data.color_attributes:o.data.color_attributes.remove(o.data.color_attributes[0])
# muso verso -Y, metri, centrata, ruote col perno al centro
T=Matrix.Rotation(math.pi,4,'Z')@Matrix.Scale(K,4)@Matrix.Translation((0,.67,.2))
for o in out:o.data.transform(T)
for o,c in((out[1],(0,117.69,47.95)),(out[2],(0,-117.7,49.7))):
    p=T@Vector(c);o.data.transform(Matrix.Translation(-p));o.location=p;print(o.name,np.round(p,3))
bpy.ops.export_scene.gltf(filepath=DST,export_format='GLB',export_animations=False,export_draco_mesh_compression_enable=True,export_draco_position_quantization=14,export_draco_normal_quantization=10,export_draco_texcoord_quantization=12,export_image_format='WEBP',export_image_quality=88)
print('OK',before,'->',[tris(o) for o in out],os.path.getsize(DST)//1024,'KB',[len(o.data.materials) for o in out])
