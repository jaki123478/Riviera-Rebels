# Alfa Romeo Giulia dei Carabinieri, modellata da zero sulle viste della scheda (lato, fronte, dietro, alto).
# uso: [INTERO=1] blender -b --factory-startup --python giulia.py -- <uscita.glb> [cartella anteprime]
# Muso verso -Y, lato guida a +X, metri. Misure lette dalla scheda: lato px -> y=(px-16)*KY-2.3215, z=(736-py)*KZ
# INTERO=1: l'auto da guidare (tutta in un pezzo, coi nomi dei materiali delle auto da strada). Senza: la volante, con ruote e luci staccate.
import bpy,bmesh,sys,os,numpy as np
from mathutils.bvhtree import BVHTree
from mathutils import Matrix,Vector
a=sys.argv[sys.argv.index('--')+1:];DST=a[0];ANT=a[1] if len(a)>1 else None;QUI=os.path.dirname(os.path.abspath(__file__));INTERO=bool(os.environ.get('INTERO'))
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
KY=.0022735;KZ=.0021857;L2=2.3215
Y=lambda px:(px-16)*KY-L2
Z=lambda py:(736-py)*KZ
FX=lambda px:(px-686)*.0014006
FZ=lambda py:(1165-py)*.001426
RX=lambda px:(px-716)*.001385
RZ=lambda py:(1160-py)*.001443
# ---------- curve
def pchip(X,F,x):
    X=np.asarray(X,float);F=np.asarray(F,float);x=np.asarray(x,float);h=np.diff(X);d=np.diff(F)/h;m=np.zeros(len(X))
    for i in range(1,len(X)-1):
        if d[i-1]*d[i]>0:w1=2*h[i]+h[i-1];w2=h[i]+2*h[i-1];m[i]=(w1+w2)/(w1/d[i-1]+w2/d[i])
    m[0]=d[0];m[-1]=d[-1];i=np.clip(np.searchsorted(X,x)-1,0,len(X)-2);t=np.clip((x-X[i])/h[i],0,1);t2=t*t;t3=t2*t
    return (2*t3-3*t2+1)*F[i]+(t3-2*t2+t)*h[i]*m[i]+(-2*t3+3*t2)*F[i+1]+(t3-t2)*h[i]*m[i+1]
def fun(*p):
    X,F=zip(*p);return lambda x:pchip(X,F,x)
def liscia(A,s,fissi=True):
    k=int(3*s+1);g=np.exp(-.5*(np.arange(-k,k+1)/s)**2);g/=g.sum();P=np.concatenate([2*A[:1]-A[k:0:-1],A,2*A[-1:]-A[-2:-k-2:-1]]);R=np.stack([np.convolve(P[:,j],g,'valid') for j in range(A.shape[1])],1)
    if fissi:R[0]=A[0];R[-1]=A[-1]
    return R
def catmull(P,n):
    # P: (livelli, 3); n: suddivisioni per tratto. Catmull-Rom centripeta
    P=np.asarray(P,float);Q=np.concatenate([[2*P[0]-P[1]],P,[2*P[-1]-P[-2]]]);out=[]
    for i in range(1,len(Q)-2):
        p0,p1,p2,p3=Q[i-1:i+3];t0=0;t1=t0+max(np.linalg.norm(p1-p0),1e-5)**.5;t2=t1+max(np.linalg.norm(p2-p1),1e-5)**.5;t3=t2+max(np.linalg.norm(p3-p2),1e-5)**.5
        for t in t1+(t2-t1)*np.arange(n[i-1])/n[i-1]:
            A1=(t1-t)/(t1-t0)*p0+(t-t0)/(t1-t0)*p1;A2=(t2-t)/(t2-t1)*p1+(t-t1)/(t2-t1)*p2;A3=(t3-t)/(t3-t2)*p2+(t-t2)/(t3-t2)*p3
            B1=(t2-t)/(t2-t0)*A1+(t-t0)/(t2-t0)*A2;B2=(t3-t)/(t3-t1)*A2+(t-t1)/(t3-t1)*A3;out.append((t2-t)/(t2-t1)*B1+(t-t1)/(t2-t1)*B2)
    out.append(P[-1]);return np.array(out)
# ---------- pianta: mezzo contorno dal muso alla coda
PIANTA=[(0,-2.3215),(.09,-2.318),(.2,-2.306),(.312,-2.284),(.43,-2.258),(.55,-2.222),(.643,-2.18),(.712,-2.13),(.77,-2.07),(.812,-2.0),(.85,-1.92),(.88,-1.83),(.9,-1.73),(.913,-1.62),(.92,-1.5),(.921,-1.35),(.917,-1.15),(.911,-.95),(.908,-.7),(.908,-.35),(.909,0),(.91,.35),(.913,.65),(.922,.9),(.931,1.1),(.934,1.28),(.93,1.46),(.915,1.63),(.888,1.8),(.85,1.95),(.8,2.06),(.73,2.15),(.64,2.215),(.52,2.262),(.36,2.297),(.18,2.316),(0,2.3215)]
G=liscia(catmull(np.array([(x,y,0) for x,y in PIANTA]),[14]*(len(PIANTA)-1)),9)[:,:2]
arc=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(G,axis=0),axis=1))]);LT=arc[-1]
im=int(np.argmax(G[:,0]));sX=lambda x:np.interp(x,G[:200,0],arc[:200]);sXR=lambda x:LT-np.interp(x,G[::-1][:200,0],(LT-arc)[::-1][:200])
sY=lambda y:np.interp(y,G[:,1],arc)
# passo delle colonne: più fitte agli angoli
R=[0]
while R[-1]<LT:
    y=np.interp(R[-1],arc,G[:,1]);R.append(R[-1]+(.026 if y<-1.75 or y>1.65 else .034))
s=np.array(R)*LT/R[-1];N=len(s);P2=np.stack([np.interp(s,arc,G[:,k]) for k in(0,1)],1);tg=np.gradient(P2,s,axis=0);tg/=np.linalg.norm(tg,axis=1)[:,None];nr=np.stack([tg[:,1],-tg[:,0]],1);nr[0]=(0,-1);nr[-1]=(0,1)
# ---------- fiancata: per ogni livello (rientro dal contorno, quota) lungo il contorno
kN=[sX(0),sX(.2),sX(.4),sX(.56),sX(.70),sY(-2.0),sY(-1.85),sY(-1.55),sY(-1.15),sY(-.8),sY(.2),sY(.85),sY(1.262),sY(1.65),sY(1.95),sXR(.70),sXR(.5),sXR(.25),sXR(0)]
F=[ # rientro d (mm), quota z (mm) per le 19 stazioni qui sopra
 [(300,150),(300,150),(300,150),(290,150),(260,150),(230,145),(200,142),(180,150),(170,155),(165,156),(165,156),(165,156),(170,160),(180,165),(210,178),(240,190),(260,200),(270,205),(270,205)],
 [(70,152),(70,152),(66,152),(58,152),(50,150),(44,146),(36,143),(30,150),(34,156),(32,157),(32,157),(32,157),(30,160),(36,166),(52,180),(74,196),(90,206),(98,210),(98,210)],
 [(34,176),(32,176),(26,178),(18,180),(14,180),(12,178),(10,178),(8,190),(12,196),(11,198),(11,198),(11,198),(8,196),(14,200),(26,216),(44,236),(56,250),(62,254),(62,254)],
 [(58,226),(56,226),(46,226),(30,226),(20,228),(14,232),(10,240),(6,256),(9,250),(7,248),(7,248),(7,248),(6,256),(10,270),(16,292),(24,312),(30,328),(32,334),(32,334)],
 [(52,330),(50,330),(42,330),(26,332),(14,334),(8,336),(6,336),(2,338),(20,296),(26,288),(27,288),(26,288),(2,338),(5,340),(6,376),(8,400),(6,412),(4,418),(4,418)],
 [(14,452),(14,452),(12,452),(8,452),(4,452),(3,452),(2,452),(0,452),(12,400),(17,392),(18,392),(16,392),(0,452),(2,452),(1,470),(0,492),(0,502),(0,506),(0,506)],
 [(0,545),(0,545),(1,545),(3,548),(5,552),(5,556),(4,560),(2,584),(15,560),(22,552),(24,552),(18,560),(1,590),(4,584),(8,590),(8,602),(6,608),(4,610),(4,610)],
 [(14,618),(14,618),(16,624),(20,636),(24,646),(24,654),(22,664),(10,690),(3,742),(1,768),(0,798),(0,820),(2,806),(12,760),(24,716),(32,692),(38,676),(38,672),(38,672)],
 [(38,672),(38,674),(40,690),(48,708),(56,718),(58,726),(52,736),(30,764),(14,806),(11,828),(11,850),(12,872),(20,876),(38,872),(52,850),(58,828),(72,810),(80,800),(80,800)],
 [(78,714),(78,718),(82,734),(94,752),(104,764),(104,772),(96,782),(74,818),(46,856),(43,876),(42,900),(42,922),(56,934),(76,940),(84,936),(80,966),(78,1036),(77,1051),(77,1056)],
]
F=np.array(F,float)/1000
# spigolo sotto le maniglie: due livelli stretti attorno alla piega, che sfuma verso le ruote
viva=np.array([0,0,0,0,0,0,0,.2,.8,1,1,1,.45,.2,0,0,0,0,0])[:,None]
def presso(a,b,t):return F[a]+(F[b]-F[a])*t
q1=presso(7,6,.10)+viva*np.array([[.0022,0]]);q2=presso(7,8,.22)+viva*np.array([[.0012,0]])
F=np.concatenate([F[:7],[q1],F[7:8],[q2],F[8:]])
W=np.stack([np.stack([pchip(kN,F[l,:,c],s) for c in(0,1)],1) for l in range(len(F))]) # livelli, colonne, (d,z)
W=np.stack([liscia(w,1.6) for w in W])
W3=np.stack([np.concatenate([P2-nr*w[:,:1],w[:,1:]],1) for w in W]);W3[:,0,0]=0;W3[:,-1,0]=0
# ---------- parte alta: guide lungo y
zc=fun((-2.2435,.714),(-2.167,.747),(-2.09,.772),(-2.012,.795),(-1.935,.816),(-1.858,.835),(-1.78,.853),(-1.703,.871),(-1.626,.888),(-1.549,.904),(-1.394,.931),(-1.239,.951),(-1.085,.967),(-.97,.976),(-.7,.99))
zg=fun((-.985,.972),(-.95,.994),(-.798,1.098),(-.612,1.223),(-.441,1.314),(-.34,1.357),(-.284,1.375),(-.198,1.396),(.002,1.422),(.273,1.436),(.5,1.438),(.702,1.434),(.916,1.42),(1.032,1.408),(1.175,1.383),(1.255,1.357),(1.332,1.327),(1.475,1.272),(1.618,1.213),(1.762,1.15),(1.855,1.108),(1.9,1.086))
zd=fun((1.6,1.115),(1.75,1.112),(1.855,1.103),(1.95,1.092),(2.048,1.077),(2.15,1.064),(2.2355,1.056))
xu=fun((-2.2435,.0),(-2.2,.16),(-2.12,.3),(-2.0,.40),(-1.85,.465),(-1.6,.53),(-1.3,.60),(-1.0,.665),(-.805,.70),(-.655,.662),(-.512,.622),(-.371,.578),(-.241,.541),(-.084,.515),(.132,.5),(.373,.492),(.632,.49),(.916,.495),(1.046,.503),(1.246,.527),(1.405,.563),(1.546,.594),(1.675,.614),(1.805,.624),(1.95,.62),(2.05,.6),(2.12,.55),(2.18,.44),(2.22,.26),(2.2355,.0))
zu=fun((-2.2435,.714),(-2.2,.734),(-2.12,.757),(-2.0,.788),(-1.85,.825),(-1.6,.878),(-1.3,.928),(-1.0,.965),(-.86,.978),(-.805,.992),(-.655,1.112),(-.512,1.202),(-.371,1.282),(-.241,1.342),(-.084,1.382),(.132,1.404),(.373,1.413),(.632,1.411),(.916,1.394),(1.046,1.379),(1.246,1.322),(1.405,1.248),(1.546,1.18),(1.675,1.12),(1.805,1.08),(1.95,1.063),(2.05,1.048),(2.12,1.038),(2.18,1.036),(2.22,1.048),(2.2355,1.056))
xb=fun((-2.2435,.0),(-2.2,.36),(-2.12,.52),(-2.0,.625),(-1.85,.695),(-1.6,.745),(-1.3,.775),(-1.0,.79),(-.79,.79),(-.4,.786),(0,.784),(.4,.782),(.75,.778),(1.05,.768),(1.27,.752),(1.45,.738),(1.65,.722),(1.805,.708),(1.95,.686),(2.05,.655),(2.12,.6),(2.18,.49),(2.22,.3),(2.2355,.0))
zb=fun((-2.2435,.714),(-2.2,.738),(-2.12,.757),(-2.0,.782),(-1.85,.812),(-1.6,.852),(-1.3,.892),(-1.0,.918),(-.79,.932),(-.4,.955),(0,.972),(.4,.988),(.75,1.006),(1.05,1.026),(1.27,1.046),(1.45,1.052),(1.65,1.046),(1.805,1.036),(1.95,1.02),(2.05,1.008),(2.12,1.008),(2.18,1.022),(2.22,1.044),(2.2355,1.056))
def colonna(i):
    P=[W3[l,i] for l in range(len(F))];y=P[-1][1];xs=P[-1][0];k=min(1,xs/.03);g=min(1,xs/.3);g=g*g*(3-2*g);zs=P[-1][2];B=(min(float(xb(y)),xs*.93),y,zs+(float(zb(y))-zs)*g);U=(min(float(xu(y)),xs*.8),y,zs+(float(zu(y))-zs)*g)
    if i in(0,N-1):B=U=tuple(P[-1])
    V=[]
    if -.8<y<1.8: # finestrino bombato tra cintura e montante
        t=np.array([.36,.7]);bz=B[2]+(U[2]-B[2])*t;bomb=.05*min(1,(U[2]-B[2])/.42);V=[(B[0]+(U[0]-B[0])*q+bomb*4*q*(1-q),y,z) for q,z in zip(t,bz)]
    else:V=[(B[0]+(U[0]-B[0])*q,y,B[2]+(U[2]-B[2])*q+.003*q*(1-q)*4) for q in(.36,.7)]
    return P+[B]+V+[U]
SUD=[2,2,2,3,3,4,4,1,1,3,3,4,3,3,3];col=np.array([catmull(colonna(i),SUD) for i in range(N)]) # colonne, righe, 3
col[0,:,0]=0;col[-1,:,0]=0;NW=sum(SUD[:11]);NB=NW+SUD[11];NR=col.shape[1]
# ammorbidisce lungo l'auto senza toccare muso, coda e montanti
for j in range(NR):col[:,j]=liscia(col[:,j],1.1)
# ---------- maglia con strati: posizione vera, ascissa del contorno, zona
bm=bmesh.new();L3=bm.verts.layers.float_vector.new('p3');LS=bm.verts.layers.float.new('s');LN=bm.verts.layers.float_vector.new('n');LZ=bm.faces.layers.int.new('zona')
def vert(p,q):v=bm.verts.new(p);v[L3]=p;v[LS]=q;return v
gv=[[vert(col[i,j],s[i]) for j in range(NR)] for i in range(N)]
def quad(L,z):
    L=[v for k,v in enumerate(L) if (v.co-L[k-1].co).length>1e-6]
    if len(L)>2:
        try:f=bm.faces.new(L);f[LZ]=z;f.smooth=True
        except ValueError:pass
for i in range(N-1):
    for j in range(NR-1):quad([gv[i][j],gv[i+1][j],gv[i+1][j+1],gv[i][j+1]],0 if j<NW else 1 if j<NB else 2)
NC=9
def centro(ii,zf,zona,gonfia,testa=None):
    # superficie dalle guide U al centro dell'auto, una riga per colonna
    righe=[]
    for i in ii:
        u=gv[i][NR-1];y=u.co.y;zz=float(zf(y));r=[u]
        for k in range(1,NC+1):
            q=1-k/NC;b=u.co.z+(zz-u.co.z)*(1-abs(q)**gonfia);r.append(vert((u.co.x*q,y,b),s[i]))
        righe.append(r)
    for A,B in zip(righe,righe[1:]):
        for k in range(NC):quad([A[k],B[k],B[k+1],A[k+1]],zona)
    return righe
ys=np.array([gv[i][NR-1].co.y for i in range(N)])
iA=int(np.argmin(abs(ys+.805)));iC=int(np.argmin(abs(ys-1.805)))
centro(range(0,iA+2),zc,3,2.2);tetto=centro(range(iA,iC+1),zg,4,2.1);centro(range(iC-2,N),zd,5,2.4)
# base curva del parabrezza e del lunotto: dal montante al centro, davanti e dietro alle colonne estreme
def unghia(i0,yc,zf,verso):
    base=tetto[0 if verso<0 else -1];y0=base[0].co.y;prima=base
    for r in range(1,7):
        t=r/6;riga=[base[0]]
        for k in range(1,NC+1):
            q=1-k/NC;yy=y0+(yc-y0)*t*(1-q**2);zz=float(zf(yy));zlat=float(zu(y0));riga.append(vert((base[k].co.x*1.0,yy,zlat+(zz-zlat)*(1-q**2.1)),base[k][LS]))
        for k in range(NC):quad([riga[k],prima[k],prima[k+1],riga[k+1]] if verso<0 else [prima[k],riga[k],riga[k+1],prima[k+1]],4)
        prima=riga
unghia(iA,-.965,zg,-1);unghia(iC,1.875,zg,1)
bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=2e-5);bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
if sum(f.normal.x*f.calc_center_median().x for f in bm.faces if f[LZ]==0)<0:bmesh.ops.reverse_faces(bm,faces=bm.faces)
bm.normal_update()
for v in bm.verts:
    v[L3]=v.co;n=v.normal.copy()
    if v.co.x<1e-5:n.x=0;n.normalize()
    v[LN]=n
BV0=BVHTree.FromBMesh(bm) # la pelle intera, prima dei tagli: serve per appoggiarci i particolari
# ---------- tagli: polilinee chiuse in (y,z), (s,z) o (y,x)
def coord(v,m):p=v[L3];return {'yz':(p[1],p[2]),'sz':(v[LS],p[2]),'yx':(p[1],p[0])}[m]
def taglia(poli,m,zone):
    for v in bm.verts:c=coord(v,m);v.co=(c[0],c[1],0)
    for p,q in zip(poli,poli[1:]+poli[:1]):
        x0,x1=sorted((p[0],q[0]));y0,y1=sorted((p[1],q[1]));e=1e-4;ff=[]
        for f in bm.faces:
            if f[LZ] not in zone:continue
            X=[v.co.x for v in f.verts];Yv=[v.co.y for v in f.verts]
            if max(X)>x0-e and min(X)<x1+e and max(Yv)>y0-e and min(Yv)<y1+e:ff.append(f)
        if not ff:continue
        d=Vector((q[0]-p[0],q[1]-p[1],0));n=Vector((-d.y,d.x,0))
        if n.length<1e-9:continue
        n.normalize();g=list({x for f in ff for x in list(f.verts)+list(f.edges)})+ff
        for x in bmesh.ops.bisect_plane(bm,geom=g,dist=4e-5,plane_co=(p[0],p[1],0),plane_no=n)['geom_cut']:
            if isinstance(x,bmesh.types.BMVert):pass
    def dentro(c):
        x,y=c;k=False;j=len(poli)-1
        for i in range(len(poli)):
            (xi,yi),(xj,yj)=poli[i],poli[j]
            if (yi>y)!=(yj>y) and x<(xj-xi)*(y-yi)/(yj-yi)+xi:k=not k
            j=i
        return k
    D=[f for f in bm.faces if f[LZ] in zone and dentro(f.calc_center_median().xy)]
    for v in bm.verts:v.co=v[L3]
    return D
def curva(P,n=6,chiusa=True):
    P=[Vector((*p,0)) for p in P];o=[];K=len(P)
    for i in range(K if chiusa else K-1):
        p0,p1,p2,p3=[P[(i+k)%K] if chiusa else P[min(max(i+k,0),K-1)] for k in(-1,0,1,2)]
        for t in np.arange(n)/n:o.append(tuple((.5*((2*p1)+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3)).xy))
    return o
MAT=['vernice','tetto','vetro','nero','faro','fanale','nero_opaco','rete'];Mi={n:i for i,n in enumerate(MAT)}
lat=lambda L:[(Y(x),Z(y)) for x,y in L]
# finestrini: cornice nera, poi i tre vetri
CORN=lat([(689,310),(720,289),(749,271),(784,243),(818,217),(846,197),(874,179),(912,159),(950,142),(994,128),(1038,118),(1082,111),(1126,106),(1195,102),(1252,104),(1300,107),(1346,111),(1395,117),(1440,125),(1482,136),(1522,150),(1560,167),(1588,182),(1604,195),(1610,208),(1606,224),(1590,244),(1565,255),(1530,260),(1472,265),(1309,277),(1120,288),(1000,295),(862,300)])
for f in taglia(CORN,'yz',{2,1}):f.material_index=Mi['nero']
VETRI=[lat([(812,291),(815,238),(850,211),(887,189),(918,171),(950,157),(1025,134),(1062,127),(1101,122),(1164,116),(1141,196),(1117,278),(962,286)]),
 lat([(1228,116),(1290,117),(1346,121),(1409,129),(1474,140),(1467,200),(1458,257),(1330,266),(1208,273),(1217,195)]),
 lat([(1492,146),(1529,160),(1560,175),(1586,190),(1597,203),(1593,221),(1575,239),(1548,247),(1471,255),(1482,200)])]
for q in VETRI:
    for f in taglia(q,'yz',{2,1}):f.material_index=Mi['vetro']
# parabrezza, tetto bianco, lunotto (visti dall'alto)
arcoA=[(-.322+.05*(x/.52)**2,x) for x in np.linspace(0,.8,9)];arcoP=[(1.226+.012*(x/.5)**2,x) for x in np.linspace(0,.8,9)]
Fp=taglia([(-1.1,-.01)]+[(y,x) for y,x in arcoA][:1]+arcoA+[(-1.1,.8)],'yx',{4})
Fl=taglia(arcoP+[(2.1,.8),(2.1,-.01),(1.226,-.01)],'yx',{4});Fs=set(Fp)|set(Fl)
Fp=[f for f in bm.faces if f[LZ]==4 and f.calc_center_median().y<-.322+.05*(f.calc_center_median().x/.52)**2];Fl=[f for f in bm.faces if f[LZ]==4 and f.calc_center_median().y>1.226+.012*(f.calc_center_median().x/.5)**2]
for f in bm.faces:
    if f[LZ]==4:f.material_index=Mi['tetto']
for f in Fp+Fl:f.material_index=Mi['vetro']
# fari e fanali: punti presi dal fronte (o dal dietro) e dal lato, sull'ascissa del contorno
fr=lambda L:[(float(sX(abs(FX(x)))),FZ(y)) for x,y in L];sl=lambda L:[(float(sY(Y(x))),Z(y)) for x,y in L];re=lambda L:[(float(sXR(abs(RX(x)))),RZ(y)) for x,y in L]
FARO=curva(fr([(441,697),(438,692),(400,672),(330,654),(250,641),(190,634),(135,631)])+sl([(178,395),(205,398),(217,405),(218,410),(206,424),(178,438)])+fr([(95,728),(135,745),(190,752),(250,749),(330,738),(400,726),(436,704)]),3)
FANALE=curva(re([(470,551),(466,546),(400,530),(300,521),(230,518)])+sl([(1900,310),(1853,316),(1846,322),(1850,332),(1868,341)])+re([(135,601),(200,616),(270,629),(292,630),(345,612),(400,590),(462,557)]),3)
for f in taglia(FARO,'sz',{0,1}):f.material_index=Mi['faro']
for f in taglia(FANALE,'sz',{0,1}):f.material_index=Mi['fanale']
# prese d'aria, calandra, sfogo sul parafango, estrattore: si tolgono e diventano tasche
PRESA=curva(fr([(614,1004),(610,990),(566,912),(556,902),(520,896),(400,890),(250,889),(180,903),(140,936),(122,980),(130,992),(170,1007),(330,1023),(535,1040),(552,1036)]),3)
CAL=[(float(sX(0)),FZ(1010)),(float(sX(.048)),FZ(955)),(float(sX(.105)),FZ(850)),(float(sX(.165)),FZ(745)),(float(sX(.178)),FZ(722)),(float(sX(.165)),FZ(708)),(float(sX(.1)),FZ(704)),(float(sX(0)),FZ(703))]
SFOGO=curva(lat([(519,404),(522,401),(538,401),(566,419),(582,443),(593,484),(592,488),(588,485),(566,462),(536,430)]),3)
ESTR=re([(716,896),(440,900),(420,892),(235,884),(165,896),(122,932),(110,985),(130,1026)])+[(float(sXR(.80)),.16),(float(sXR(0)),.16)]
tasche={}
for n,q,m,z in(('presa',PRESA,'sz',{0}),('calandra',CAL,'sz',{0}),('sfogo',SFOGO,'yz',{0}),('estrattore',ESTR,'sz',{0})):tasche[n]=taglia(q,m,z)
# passaruota
AR=.374;ASSI=(Y(352),Y(1642));ZR=.335
archi=[]
for c in ASSI:archi+=taglia([(c+AR*np.cos(t),ZR+AR*np.sin(t)) for t in np.linspace(0,2*np.pi,49)[:-1]]+[],'yz',{0,1})
via=set(archi)
def orlo(ff):
    ff=set(ff);E=[e for f in ff for e in f.edges if sum(g in ff for g in e.link_faces)==1 and len(e.link_faces)==2];return E
def tasca(ff,prof,m,dirz=None):
    # incassa la zona: bordo che entra e fondo più piccolo
    r=bmesh.ops.extrude_face_region(bm,geom=list(ff));nv=[x for x in r['geom'] if isinstance(x,bmesh.types.BMVert)];nf=[x for x in r['geom'] if isinstance(x,bmesh.types.BMFace)]
    lati=[f for v in nv for f in v.link_faces if f not in nf]
    bmesh.ops.delete(bm,geom=[f for f in ff if f.is_valid],context='FACES')
    for v in nv:
        d=Vector(dirz) if dirz else -Vector(v[LN]);v.co=v.co+d*prof;v[L3]=v.co
    for f in set(lati):
        if f.is_valid:f.material_index=m;f.smooth=False;f[LZ]=9
    for f in nf:f.material_index=m;f[LZ]=8
    return nf
# bordo ruota: labbro che gira verso l'interno
for c in ASSI:
    ff=[f for f in via if f.is_valid and abs(f.calc_center_median().y-c)<.5];tasca(ff,.045,Mi['vernice'],(-1,0,0))
bmesh.ops.delete(bm,geom=[f for f in bm.faces if f[LZ]==8],context='FACES')
fondo={n:tasca([f for f in ff if f.is_valid],d,Mi['nero_opaco'],v) for (n,ff),d,v in zip(tasche.items(),(.07,.035,.03,.04),((0,1,0),(0,1,0),(-1,0,0),(0,-1,0)))}
for f in fondo['calandra']:f.material_index=Mi['rete']
for f in fondo['presa']:
    if f.calc_center_median().x<.50:f.material_index=Mi['rete']
# porte davanti: linea della porta, montante e tetto della cornice. Nella volante si stacca quella del guidatore, nell'auto da guidare sono due pannelli a sé
LP=bm.faces.layers.int.new('porta')
PORTA=lat([(664,613),(656,606),(646,500),(643,400),(649,353),(667,323),(693,303),(720,287),(749,269),(784,241),(818,215),(846,195),(874,177),(912,157),(950,140),(994,126),(1038,116),(1082,109),(1126,104),(1190,100),(1186,140),(1157,294),(1143,360),(1133,467),(1130,607)])
for f in taglia(PORTA,'yz',{0,1,2}):f[LP]=1
bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS')
# ---------- oggetti
def mat(n,c,metal=0,rough=.5,alpha=1,coat=0,tex=None,emit=None,forza=1,nome=None):
    m=bpy.data.materials.new(nome or n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];lin=lambda v:((v+.055)/1.055)**2.4 if v>.04045 else v/12.92
    b.inputs['Base Color'].default_value=(*[lin(v) for v in c],1);b.inputs['Metallic'].default_value=metal;b.inputs['Roughness'].default_value=rough;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.05
    if alpha<1:b.inputs['Alpha'].default_value=alpha;m.surface_render_method='BLENDED'
    if tex:
        t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=tex;m.node_tree.links.new(t.outputs[0],b.inputs['Base Color'])
        if emit=='tex':m.node_tree.links.new(t.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=forza;emit=None
    if emit and emit!='tex':b.inputs['Emission Color'].default_value=(*[lin(v) for v in emit],1);b.inputs['Emission Strength'].default_value=forza
    return m
def foto(n):
    p=os.path.join(QUI,n);return bpy.data.images.load(p) if os.path.exists(p) else None
sn=lambda civile,volante:civile if INTERO else volante
V={'vernice':mat('vernice',(.075,.125,.27),0,.34,coat=1,tex=foto('vernice.jpg')),'vetro':mat('vetro',(.04,.055,.065),0,.04,.5,nome=sn('glass','vetro')),'nero':mat('nero',(.02,.02,.022),0,.22,nome=sn('plastic','nero')),'nero_opaco':mat('nero_opaco',(.012,.012,.013),0,.8),
 'faro':mat('faro',(.5,.52,.55),0,.1,coat=1,tex=foto('faro.jpg'),emit='tex',forza=.25,nome=sn('headlight','faro')),'fanale':mat('fanale',(.5,.02,.03),0,.12,coat=1,tex=foto('fanale.jpg'),emit='tex',forza=.35,nome=sn('taillight','fanale')),
 'cromo':mat('cromo',(.78,.79,.8),1,.16,nome=sn('chrome','cromo')),'cerchio':mat('cerchio',(.56,.57,.6),.9,.28,nome=sn('rim','cerchio')),'gomma':mat('gomma',(.028,.028,.03),0,.85,nome=sn('tire','gomma')),'disco':mat('disco',(.32,.32,.33),.8,.4),
 'rete':mat('rete',(.03,.03,.033),.2,.5,tex=foto('rete.jpg')),'targa':mat('targa',(.9,.9,.9),0,.4,tex=foto('targa.png')),'stemma':mat('stemma',(.8,.8,.8),.3,.3,tex=foto('stemma.png')),'specchio':mat('specchio',(.62,.68,.74),1,.05),
 'lamp_blu':mat('lamp_blu',(.05,.2,1),0,.12,.88,emit=(.06,.25,1),forza=.55),'lampo':mat('lampo',(.3,.6,1),0,.3,emit=(.35,.65,1),forza=9),'riflettore':mat('riflettore',(.8,.82,.85),1,.2),'cupola':mat('cupola',(.75,.78,.8),0,.1,.55),'interno':mat('interno',(.055,.055,.06),0,.8),'bianco':mat('bianco',(.93,.94,.95),0,.35,coat=1),'rosso':mat('rosso',(.6,.03,.03),0,.3)}
V['tetto']=V['vernice'] # il tetto bianco sta nella stessa tavola della vernice
# tavola della vernice 2048x2048: fianco sinistro, fianco destro, cofano, fronte, coda, baule (stesse misure in vernice.mjs)
TAV=2048
def uv_vernice(p,n,bianco):
    x,y,z=p;u=lambda a,b:(a/TAV,1-b/TAV)
    if bianco:return u(2030,2030)
    if abs(n[0])>(.72 if abs(y)>1.85 else .45) and not(y>2.2 and abs(n[1])>.7):q=(y+2.36)/4.72*2048;r=(1.44-z)/4.72*2048;return u(q,r) if x>0 else u(q,568+r)
    if n[2]>.38 and y<0:return u((x+.95)/1.9*1106,1136+(y+2.34)/1.6*908)
    if n[2]>.55 and y>0:return u(1114+(x+.95)/1.9*780,1136+395+255+(2.34-y)/.64*250)
    if y<0:return u(1114+(x+.95)/1.9*780,1136+(.78-z)/.64*255)
    return u(1114+(.95-x)/1.9*780,1136+255+(1.12-z)/.97*395)
def uv_luce(p,n,fronte):
    # fari e fanali: lunghezza lungo il contorno e altezza, un quadro per lato (il destro è riflesso)
    x,y,z=p;t=float(np.interp(y,G[:,1],arc));P=FARO if fronte else FANALE;X=[q[0] for q in P];Zv=[q[1] for q in P];return ((t-min(X))/(max(X)-min(X)),(z-min(Zv))/(max(Zv)-min(Zv)))
OG=[]
def ogg(nome,vs,fs,mats,mi=None,uv=None,nor=None,liscio=True):
    me=bpy.data.meshes.new(nome);me.from_pydata([tuple(v) for v in vs],[],[tuple(f) for f in fs]);[me.materials.append(V[m]) for m in mats]
    if mi is not None:me.polygons.foreach_set('material_index',mi)
    me.polygons.foreach_set('use_smooth',[liscio]*len(me.polygons));lay=me.uv_layers.new(name='UVMap')
    if uv is not None:lay.data.foreach_set('uv',np.asarray(uv,np.float32).ravel())
    if nor is not None:me.normals_split_custom_set([tuple(n) for n in nor])
    o=bpy.data.objects.new(nome,me);S.collection.objects.link(o);OG.append(o);return o
# guscio: mezza auto e la sua gemella
bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4]);bm.verts.index_update();bm.normal_update()
vs=[v.co.copy() for v in bm.verts];ns=[Vector(v[LN]) for v in bm.verts];nv=len(vs);ss=[v[LS] for v in bm.verts]
vs+=[Vector((-v.x,v.y,v.z)) for v in vs];ns+=[Vector((-n.x,n.y,n.z)) for n in ns];ss+=ss;fs=[];mi=[];uv=[];nor=[];porta=[]
for f in bm.faces:
    I=[v.index for v in f.verts];m=MAT[f.material_index];dur=f[LZ]>=8 or not f.smooth;tet=m=='tetto'
    for k in(0,1):
        J=I if k==0 else [i+nv for i in reversed(I)];c=sum((vs[i] for i in J),Vector())/len(J);nf=f.normal if k==0 else Vector((-f.normal.x,f.normal.y,f.normal.z));fs.append(J);mi.append(f.material_index);porta.append((k==0 or INTERO) and f[LP]==1)
        for i in J:
            nor.append(nf if dur else ns[i])
            if m in('faro','fanale'):P=FARO if m=='faro' else FANALE;X=[q[0] for q in P];Zv=[q[1] for q in P];uv.append(((ss[i]-min(X))/(max(X)-min(X)),(vs[i].z-min(Zv))/(max(Zv)-min(Zv))))
            elif m in('vernice','tetto'):q=vs[i].copy();q.x=q.x or (1e-6 if k==0 else -1e-6);uv.append(uv_vernice((q.x if abs(q.x)>1e-6 else (1e-6 if k==0 else -1e-6),q.y,q.z),nf,tet))
            else:uv.append((vs[i].x*11.5,vs[i].z*13))
def parte(nome,quali):
    # una parte del guscio, coi soli vertici che usa
    F2=[];M2=[];U2=[];N2=[];mappa={};V2=[];k=0
    for f,m,q in zip(fs,mi,porta):
        if q==quali:
            r=[]
            for i in f:
                if i not in mappa:p=vs[i];mappa[i]=len(V2);V2.append(Vector((p.x,-.26+(p.y+.26)*.9975,.83+(p.z-.83)*.9972)) if quali and INTERO else p)
                r.append(mappa[i])
            F2.append(r);M2.append(m);U2+=uv[k:k+len(f)];N2+=nor[k:k+len(f)]
        k+=len(f)
    return ogg(nome,V2,F2,MAT,M2,U2,N2)
guscio=parte('guscio',False);pelle_porta=parte('pelle_porta',True) if any(porta) else None
me=guscio.data;print('ASCISSE',{x:round(float(sX(x)),3) for x in(.345,.4,.5,.6,.7,.741,.8,.86)},'lato',{p:round(float(sY(Y(p))),3) for p in(150,180,218)},'faro',[round(v,3) for v in(min(q[0] for q in FARO),max(q[0] for q in FARO),min(q[1] for q in FARO),max(q[1] for q in FARO))],'DIETRO',{x:round(LT-float(sXR(x)),3) for x in(.34,.45,.55,.6,.65,.7,.75,.8)},'lato',{p:round(LT-float(sY(Y(p))),3) for p in(1846,1900,1960,2000)},'fan',[round(v,3) for v in(LT-max(q[0] for q in FANALE),LT-min(q[0] for q in FANALE),min(q[1] for q in FANALE),max(q[1] for q in FANALE))]);print('GUSCIO',len(me.vertices),len(me.polygons),'colonne',N,'righe',NR)
exec(open(os.path.join(QUI,'dettagli.py'),encoding='utf8').read())
