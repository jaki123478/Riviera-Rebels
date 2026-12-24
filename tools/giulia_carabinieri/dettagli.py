# particolari della Giulia: calandra, luci, targhe, specchi, maniglie, scarichi, ruote, barra, interni; poi unione ed esportazione
NAVY=(1950/2048,1-1500/2048)
def cade(o,d):
    h=BV0.ray_cast(Vector(o),Vector(d));return h
avanti=lambda x,z:cade((max(abs(x),1e-4),-4,z),(0,1,0))[0].y
retro=lambda x,z:cade((max(abs(x),1e-4),4,z),(0,-1,0))[0].y
lato=lambda y,z:cade((4,y,z),(-1,0,0))[0].x
tetto_z=lambda x,y:cade((max(abs(x),1e-4),y,4),(0,0,-1))[0].z
def pezzo(nome,vs,fs,m,uv=None,liscio=True):
    if uv is None:n=sum(len(f) for f in fs);uv=[NAVY]*n if m=='vernice' else [(0,0)]*n
    return ogg(nome,vs,fs,[m],None,uv,None,liscio)
def scatola(nome,c,d,m,r=.01,seg=2,rot=(0,0,0)):
    b=bmesh.new();bmesh.ops.create_cube(b,size=1);bmesh.ops.scale(b,vec=d,verts=b.verts)
    if r:bmesh.ops.bevel(b,geom=b.edges[:],offset=min(r,min(d)*.49),segments=seg,profile=.5,affect='EDGES')
    from mathutils import Euler
    bmesh.ops.rotate(b,cent=(0,0,0),matrix=Euler(rot).to_matrix(),verts=b.verts);bmesh.ops.translate(b,vec=c,verts=b.verts);b.verts.index_update();o=pezzo(nome,[v.co.copy() for v in b.verts],[[v.index for v in f.verts] for f in b.faces],m);b.free();return o
def base(A):
    A=Vector(A).normalized();U=Vector((0,0,1)) if abs(A.z)<.9 else Vector((0,1,0));U=(U-A*U.dot(A)).normalized();return A,U,A.cross(U)
def giro(nome,prof,n,m,c=(0,0,0),asse=(1,0,0),arco=None,uv=None):
    # solido di rotazione: prof=[(quota sull'asse, raggio)], la pelle guarda fuori se la quota cresce
    A,U,W_=base(asse);c=Vector(c);T=np.linspace(0,2*np.pi,n,endpoint=False) if arco is None else np.linspace(*arco,n);k=len(prof);q=n if arco is None else n-1
    vs=[c+A*h+(U*np.cos(t)+W_*np.sin(t))*r for t in T for h,r in prof];fs=[]
    for i in range(q):
        for j in range(k-1):
            f=[i*k+j,(i+1)%n*k+j,(i+1)%n*k+j+1,i*k+j+1]
            if prof[j][1]<1e-6:f=[f[0],f[2],f[3]]
            elif prof[j+1][1]<1e-6:f=f[:3]
            fs.append(f)
    return pezzo(nome,vs,fs,m,uv and [uv(vs[i]-c,U,W_) for f in fs for i in f])
def tubo(nome,P,r,m,n=8,chiuso=False,piatto=1):
    P=[Vector(p) for p in P];K=len(P);vs=[];fs=[]
    for i,p in enumerate(P):
        a_=P[(i-1)%K] if chiuso or i else p;b_=P[(i+1)%K] if chiuso or i<K-1 else p;A,U,W_=base(b_-a_);rr=r(i/(K-1)) if callable(r) else r
        vs+=[p+(U*np.cos(t)*piatto+W_*np.sin(t))*rr for t in np.linspace(0,2*np.pi,n,endpoint=False)]
    for i in range(K if chiuso else K-1):
        for j in range(n):fs.append([i*n+j,i*n+(j+1)%n,(i+1)%K*n+(j+1)%n,(i+1)%K*n+j])
    if not chiuso:fs+=[list(range(n))[::-1],list(range((K-1)*n,K*n))]
    return pezzo(nome,vs,fs,m)
def tondo(nome,c,nr_,r,m,n=28):
    # disco con la figura dritta, guarda lungo nr_
    A=Vector(nr_).normalized();dx=Vector((0,0,1)).cross(A).normalized();dz=A.cross(dx);T=np.linspace(0,2*np.pi,n,endpoint=False);c=Vector(c)
    vs=[c+dx*np.cos(t)*r+dz*np.sin(t)*r for t in T];return pezzo(nome,vs,[list(range(n))],m,[(.5+.492*np.cos(t),.5+.492*np.sin(t)) for t in T],False)
CAR=[guscio]+([pelle_porta] if INTERO else []);DOOR=[] if INTERO else [pelle_porta]
# ---------- calandra: baffo cromato, cornice in tinta, stemma
def baffo(px,rientro,dy):
    q=[(FX(1372-x)+(-rientro),FZ(z)) for x,z in px];q=[(max(x,0),z) for x,z in q];q=[(-x,z) for x,z in q]+[(x,z) for x,z in q[::-1][1:]];return [(x,avanti(x,z)+dy,z) for x,z in q]
CAR.append(tubo('baffo',baffo([(560,742),(565,770),(577,806),(594,846),(613,886),(633,922),(653,955),(672,981),(686,993)],0,-.001),lambda t:.0062*(.75+.5*abs(2*t-1)),'cromo',8))
CAR.append(tubo('orlo_cal',[(x,avanti(x,z)-.001,z) for x,z in [(-.165,FZ(708)),(-.178,FZ(722)),(-.165,FZ(745)),(-.105,FZ(850)),(-.048,FZ(955)),(-.012,FZ(1003)),(.012,FZ(1003)),(.048,FZ(955)),(.105,FZ(850)),(.165,FZ(745)),(.178,FZ(722)),(.165,FZ(708)),(.08,FZ(704)),(-.08,FZ(704))]],.0085,'vernice',8,True))
ys_=avanti(0,.62);CAR+=[giro('ghiera',[(-.012,.047),(.004,.0485),(.007,.046),(.006,.044)],28,'cromo',(0,ys_-.004,.625),(0,-1,.12)),tondo('stemma',(0,ys_-.0105,.6258),(0,-1,.12),.0445,'stemma')]
zr_=.965;yr_=retro(0,zr_);nrr=cade((1e-4,4,zr_),(0,-1,0))[1];CAR+=[giro('ghiera2',[(-.01,.051),(.004,.0525),(.007,.05),(.006,.048)],28,'cromo',(0,yr_,zr_),nrr),tondo('stemma2',Vector((0,yr_,zr_))+nrr*.0065,nrr,.0485,'stemma')]
# ---------- contorno nero di fari e fanali, appoggiato sulla pelle
def orlo_luce(P,r,m):
    for q in(1,-1):
        L=[]
        for t,z in P[::2]:
            p=np.array([np.interp(t,arc,G[:,0]),np.interp(t,arc,G[:,1])]);i=int(np.argmin(abs(s-t)));d=nr[i];h=cade((max(p[0]+d[0]*.3,1e-4),p[1]+d[1]*.3,z),(-d[0],-d[1],0));L.append((q*h[0].x,h[0].y,h[0].z))
        CAR.append(tubo('orlo_luce',L,r,m,5,True))
orlo_luce(FARO,.0042,'nero');orlo_luce(FANALE,.0036,'nero')
# ---------- targhe
def targa(cx,cz,w,h,verso,alza):
    g=avanti if verso<0 else retro;w/=2;h/=2;xx=[cx-w,cx,cx+w];q=(g(cx+w,cz)-g(cx-w,cz))/(2*w) if cx else 0;dx=Vector((-verso,q*-verso,0)).normalized();dz=Vector((0,0,1));n_=dx.cross(dz);alza+=max(verso*(g(x,z)-q*(x-cx)) for x in xx for z in(cz-h,cz,cz+h))-verso*g(cx,cz);c=Vector((cx,g(cx,cz),cz))+n_*alza
    v=[c-dx*w-dz*h,c+dx*w-dz*h,c+dx*w+dz*h,c-dx*w+dz*h];b=[p-n_*.012 for p in v];b2=[p-n_*(alza+.03) for p in v]
    return [pezzo('targa',v,[(0,1,2,3)],'targa',[(0,0),(1,0),(1,1),(0,1)],False),pezzo('targa_b',v+b2,[(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],'nero_opaco',None,False)]
CAR+=targa(.458,.469,.36,.111,-1,.006)+targa(0,.770,.52,.122,1,.004)
# ---------- prese: montante e strobo blu, labbro nero sotto il muso
for q in(1,-1):
    a_,b_=(.545,.372),(.44,.222);CAR.append(tubo('stecca',[(q*x,avanti(x,z)+.012,z) for x,z in(a_,((a_[0]+b_[0])/2,(a_[1]+b_[1])/2),b_)],.006,'nero',6))
    CAR.append(scatola('strobo',(q*.403,avanti(.403,.31)+.016,.31),(.135,.02,.034),'nero',.005))
I=[i for i in range(N) if P2[i][1]<-1.96];vs_=[];fs_=[]
for i in I:
    for d,z in((.055,.166),(.026,.158),(.022,.150),(.026,.138),(.20,.134)):p=P2[i]-nr[i]*d;vs_.append((max(p[0],0),p[1],z))
for i in range(len(I)-1):
    for j in range(4):fs_.append((i*5+j,i*5+5+j,i*5+6+j,i*5+1+j))
nn=len(vs_);vs_+=[(-x,y,z) for x,y,z in vs_];fs_=[f[::-1] for f in fs_]+[tuple(i+nn for i in f) for f in fs_];CAR.append(pezzo('labbro',vs_,fs_,'nero'))
# fessura d'aria all'angolo del paraurti
for q in(1,-1):CAR.append(tubo('fessura',[(q*abs(FX(x)),avanti(FX(x),FZ(z))-.001,FZ(z)) for x,z in((112,945),(118,915),(131,888),(152,868),(180,858),(212,853),(244,852))],lambda t:.0105*(1-.75*abs(2*t-.9)**1.6),'nero_opaco',6))
# ---------- coda: scarichi, alette
for q in(1,-1):
    for x,z in((.650,.271),(.535,.291)):
        y=retro(x,z)
        CAR+=[giro('scarico',[(-.09,.043),(.006,.0455),(.012,.0445),(.010,.040),(-.05,.038)],24,'cromo',(q*x,y-.012,z),(0,1,0)),giro('scarico_f',[(-.05,.0385),(-.05,0)],16,'nero_opaco',(q*x,y-.012,z),(0,1,0))]
    y=retro(.2,.25);CAR.append(scatola('aletta',(q*.2,y-.030,.262),(.007,.06,.096),'nero',.002,1));CAR.append(scatola('aletta',(q*.36,y-.034,.256),(.007,.06,.086),'nero',.002,1))
CAR.append(tubo('orlo_estr',[(x,retro(x,z)-.004,z) for x,z in[(-.40,RZ(1012)),(-.33,RZ(925)),(0,RZ(925)),(.33,RZ(925)),(.40,RZ(1012))]],.007,'nero',6))
# ---------- specchi, maniglie, tergicristalli
def specchio(q):
    # sezioni dal davanti al dietro: guscio in tinta, sotto nero, vetro incassato
    c=Vector((.862,0,1.055));S_=[(-.655,.30),(-.640,.56),(-.610,.80),(-.565,.95),(-.51,1.0),(-.462,.985),(-.446,.955)];n=20;vs=[];fs=[];T=np.linspace(0,2*np.pi,n,endpoint=False)
    def pt(t,k,y):
        ct,st=np.cos(t),np.sin(t);x=.0875*np.sign(ct)*abs(ct)**.72*k;z=.0625*np.sign(st)*abs(st)**.78*k
        z*=1-.16*(x/.0875) if st<0 else 1-.10*abs(x/.0875);return (q*(c.x+x),y+.022*(x/.0875),c.z+z)
    for y,k in S_:vs+=[pt(t,k,y) for t in T]
    K=len(S_)
    for i in range(K-1):
        for j in range(n):f=[i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j];fs.append(f if q<0 else f[::-1])
    f=list(range(n));fs.append(f[::-1] if q<0 else f)
    sotto=[i*n+j for i in range(K-1) for j in range(n) if np.sin((j+.5)*2*np.pi/n)<-.5];o=ogg('specchio',vs,fs,['vernice','nero'],[1 if k in set(sotto) else 0 for k in range(len(fs))],[NAVY]*sum(len(f) for f in fs))
    v2=[pt(t,.955,-.446) for t in T]+[pt(t,.90,-.448) for t in T]+[pt(t,.90,-.458) for t in T];g=[]
    for i in(0,1):
        for j in range(n):f=[i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j];g.append(f if q<0 else f[::-1])
    f=list(range(2*n,3*n));v=ogg('specchio_v',v2,g+[f if q<0 else f[::-1]],['nero','specchio'],[0]*len(g)+[1],None,None,False)
    b=tubo('specchio_b',[(q*.715,-.600,.968),(q*.775,-.585,.975),(q*.835,-.560,.993)],lambda t:.024-.004*t,'nero',8,False,.62);return [o,v,b]
def maniglia(q,x0,x1,zp):
    n=8;K=11;vs=[];fs=[]
    for i in range(K):
        t=i/(K-1);y=Y(x0+(x1-x0)*t);z=Z(zp[0]+(zp[1]-zp[0])*t);x=lato(y,z);k=min(1,(np.sin(np.pi*t)*2.4)**.6 if 0<t<1 else 0);x+=.024*k-.004
        vs+=[(q*(x+.0085*np.cos(u)*(.35+.65*k)),y,z+.0145*np.sin(u)*(.45+.55*k)) for u in np.linspace(0,2*np.pi,n,endpoint=False)]
    for i in range(K-1):
        for j in range(n):f=[i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j];fs.append(f if q<0 else f[::-1])
    return pezzo('maniglia',vs,fs,'vernice')
sx=DOOR if DOOR else CAR
sx+=specchio(1)+[maniglia(1,1002,1118,(362,356))];CAR+=specchio(-1)+[maniglia(-1,1002,1118,(362,356))]+[maniglia(q,1427,1543,(340,333)) for q in(1,-1)]
for x0,x1,y0,y1 in((-.60,.02,-.935,-.90),(.06,.62,-.95,-.90)):
    CAR.append(tubo('tergi',[(x,yy,tetto_z(x,yy)+.010) for x,yy in((x0+(x1-x0)*t,y0+(y1-y0)*t+(-.045+.045*(2*t-1)**2)) for t in np.linspace(0,1,7))],.0055,'nero',6))
# ---------- tetto: barra a led, telecamera, antenna
YB=.506;zt=tetto_z(0,YB);zl=tetto_z(.40,YB);L0=1.462
CAR+=[scatola('barra',(0,YB,L0),(.92,.24,.018),'nero',.006),scatola('corpo',(0,YB,L0+.040),(.47,.250,.062),'cupola',.018,3)]
for q in(1,-1):
    CAR+=[scatola('piede',(q*.355,YB,(zl+L0)/2-.004),(.15,.20,L0-zl+.026),'nero',.012),scatola('blu',(q*.352,YB,L0+.043),(.242,.285,.074),'lamp_blu',.026,3),scatola('spec',(q*.352,YB,L0+.040),(.17,.12,.042),'riflettore',.008,1)]
for i in(-2,-1,0,1,2):CAR.append(scatola('modulo',(i*.088,YB,L0+.032),(.074,.17,.038),'nero',.006,1))
for i in(-1.5,-.5,.5,1.5):
    for k in(1,-1):CAR.append(scatola('led',(i*.088,YB+k*.090,L0+.034),(.05,.006,.024),'riflettore',.002,1))
YF=-.062;zf=tetto_z(0,YF);CAR.append(scatola('base_faro',(0,YF,zf+.016),(.17,.275,.05),'nero',.018,3))
vs_=[];fs_=[];S_=[(-.105,.045,.55),(-.085,.095,.72),(-.045,.128,.86),(.0,.136,.90),(.05,.120,.92),(.09,.075,.88),(.108,.035,.80)];n=11
for y,h,k in S_:vs_+=[(.072*k*np.sign(np.cos(t))*abs(np.cos(t))**.8,YF+y,zf+.036+(h-.012)*np.sin(t)**.85) for t in np.linspace(np.pi,0,n)]
for i in range(len(S_)-1):
    for j in range(n-1):fs_.append((i*n+j,i*n+n+j,i*n+n+j+1,i*n+j+1))
fs_+=[tuple(range(n)),tuple(range(len(vs_)-1,len(vs_)-n-1,-1))];CAR+=[pezzo('cupola',vs_,fs_,'cupola'),scatola('faro_int',(0,YF+.012,zf+.074),(.074,.08,.07),'nero',.012),scatola('faro_oc',(0,YF-.032,zf+.078),(.05,.008,.034),'riflettore',.003,1)]
za=tetto_z(0,1.10);CAR+=[tubo('antenna',[(0,1.115,za+.01),(0,1.21,za+.21)],lambda t:.0045-.0028*t,'nero',6),tubo('ant_b',[(0,1.06,za+.002),(0,1.09,za+.012),(0,1.125,za+.022),(0,1.15,za+.004)],lambda t:.010+.012*t,'nero',8,False,.8)]
lampi=[]
for q,n_ in((1,'lampo_l'),(-1,'lampo_r')):
    pz=[scatola(n_,(q*.352+i*.050,YB+k*.139,L0+.043),(.036,.012,.030),'lampo',.004,1) for i in(-1.5,-.5,.5,1.5) for k in(1,-1)]+[scatola(n_,(q*.470,YB,L0+.043),(.010,.14,.030),'lampo',.003,1),scatola(n_,(q*.403,avanti(.403,.31)+.003,.31),(.112,.010,.017),'lampo',.004,1)];lampi.append((n_,pz))
# ---------- ruote
def ruota(q,w):
    # origine nel mozzo, faccia esterna a w/2 lungo q
    A=(q,0,0);R_=ZR;h=w/2;gom=[(-h+.02,.250),(-h+.004,.262),(-h,.285),(-h+.004,.312),(-h+.016,.328),(-h+.034,.3335),(-.040,R_),(-.039,R_-.007),(-.031,R_-.007),(-.030,R_),(.030,R_),(.031,R_-.007),(.039,R_-.007),(.040,R_),(h-.034,.3335),(h-.016,.328),(h-.004,.312),(h,.285),(h-.003,.268),(h-.010,.258),(h-.024,.254)]
    X=h-.012;L=[giro('gomma',gom,44,'gomma',(0,0,0),A),giro('cerchio',[(X-.004,.2615),(X+.004,.258),(X+.005,.2525),(X-.004,.247),(X-.030,.242),(X-.15,.236)],44,'cerchio',(0,0,0),A),giro('fondo',[(X-.12,.24),(X-.12,0)],24,'nero_opaco',(0,0,0),A),
     giro('disco',[(X-.085,.168),(X-.066,.168),(X-.066,.085),(X-.050,.080),(X-.050,0)],36,'disco',(0,0,0),A),giro('mozzo',[(X-.060,.070),(X-.024,.068),(X-.016,.058),(X-.020,.040),(X-.012,.034),(X-.010,.030)],30,'cerchio',(0,0,0),A),tondo('tappo',(q*(X-.0095),0,0),A,.0305,'stemma',20)]
    ax,U,W_=base(A);vs=[];fs=[];rr=[.054,.085,.125,.17,.215,.249];sez=[(-1,-.026),(-1,-.005),(-.5,0),(.5,0),(1,-.005),(1,-.026)]
    for i in range(10):
        b=len(vs);t=2*np.pi*i/10
        for j,r in enumerate(rr):
            hw=float(np.interp(j,[0,1,3,5],[.0125,.0105,.0100,.0165]));x=X+float(np.interp(j,[0,1,2,3,4,5],[-.020,-.013,-.007,-.003,-.001,.000]))
            D=U*np.cos(t)+W_*np.sin(t);Tn=-U*np.sin(t)+W_*np.cos(t)
            for u,dx in sez:vs.append(D*r+Tn*u*hw+ax*(x+dx))
        for j in range(5):
            for m_ in range(5):fs.append((b+j*6+m_,b+(j+1)*6+m_,b+(j+1)*6+m_+1,b+j*6+m_+1))
    L.append(pezzo('razze',vs,fs,'cerchio'))
    for i in range(5):
        t=2*np.pi*(i+.5)/5;c=(U*np.cos(t)+W_*np.sin(t))*.049+ax*(X-.0165);L.append(giro('dado',[(-.004,.0075),(.004,.0072),(.004,0)],7,'nero',c,A))
    return L
RUOTE=[]
for c,w,assi in((ASSI[0],.23,'f'),(ASSI[1],.255,'r')):
    for q,l in((1,'l'),(-1,'r')):RUOTE.append(('wheel_'+l+assi,ruota(q,w),Vector((q*(.897-w/2),c,ZR))))
# vano ruota: arco e parete interna; pinza
for c in ASSI:
    for q in(1,-1):
        CAR.append(giro('vano',[(.084,.379),(-.10,.379),(-.24,.379),(-.24,.2),(-.24,0)],22,'nero_opaco',(q*.8,c,ZR),(q,0,0),(-2.0,2.0)))
        if not INTERO:CAR.append(scatola('pinza',(q*.822,c+(.125 if c<0 else -.125),ZR+.02),(.05,.07,.15),'nero',.012,2))
# ---------- fondo della scocca
vs_=[];fs_=[]
for i in range(N):
    p=P2[i]-nr[i]*.16;x=max(p[0],0)
    if min(abs(p[1]-c) for c in ASSI)<.378:x=min(x,.565)
    vs_+=[(x,p[1],.165+.02*(p[1]+2.3)/4.6),(-x,p[1],.165+.02*(p[1]+2.3)/4.6)]
for i in range(N-1):fs_.append((2*i,2*i+1,2*i+3,2*i+2))
CAR.append(pezzo('fondo',vs_,fs_,'nero_opaco'))
# paratie: motore e baule restano chiusi
CAR+=[scatola('paratia',(0,-.975,.53),(1.62,.02,.74),'nero_opaco',0),scatola('paratia_d',(0,1.42,.57),(1.10,.02,.80),'nero_opaco',0)]
# ---------- interni semplici della volante
if not INTERO:
    ii=[i for i in range(N) if -1.0<P2[i][1]<1.9][::4];jj=[j for j in range(NR) if j>=9 and j<=NB][::4]+[NB]
    for q in(1,-1):
        vs_=[(q*max(col[i,j][0]-.055,0),col[i,j][1],col[i,j][2]) for i in ii for j in jj];K=len(jj);fs_=[]
        for i in range(len(ii)-1):
            for j in range(K-1):
                f=(i*K+j,i*K+j+1,(i+1)*K+j+1,(i+1)*K+j);ym=(vs_[f[0]][1]+vs_[f[2]][1])/2;fs_.append((f if q>0 else f[::-1],q>0 and -.88<ym<.27))
        CAR.append(pezzo('fodera',vs_,[f for f,p in fs_ if not p],'interno'))
        if q>0:DOOR.append(pezzo('fodera_p',vs_,[f for f,p in fs_ if p],'interno'))
    vs_=[(q*float(xu(y))*k,y,(float(zg(y))-float(zu(y)))*(1-k**2.1)+float(zu(y))-.03) for y in np.linspace(-.22,1.2,8) for q,k in((-1,.97),(-1,.5),(1,0),(1,.5),(1,.97))];CAR.append(pezzo('cielo',vs_,[(i*5+j,i*5+j+1,i*5+6+j,i*5+5+j) for i in range(7) for j in range(4)],'interno'))
    CAR+=[scatola('plancia',(0,-.70,.86),(1.42,.44,.17),'interno',.05,3),scatola('cappottina',(.38,-.52,.955),(.34,.16,.06),'interno',.025),scatola('tunnel',(0,.05,.42),(.22,1.1,.28),'interno',.04),scatola('cappelliera',(0,1.52,1.0),(1.3,.5,.03),'interno',.01)]
    for q in(1,-1):
        CAR+=[scatola('sedile',(q*.38,.12,.43),(.50,.52,.16),'interno',.05,3),scatola('schienale',(q*.38,.44,.76),(.48,.13,.62),'interno',.05,3,(-.25,0,0)),scatola('poggia',(q*.38,.545,1.14),(.26,.09,.17),'interno',.035,3,(-.15,0,0))]
    CAR+=[scatola('divano',(0,.98,.46),(1.36,.5,.18),'interno',.06,3),scatola('spalliera',(0,1.27,.78),(1.32,.13,.60),'interno',.05,3,(-.35,0,0))]
    CAR.append(tubo('volante',[Vector((.38,-.36,.93))+Vector((np.cos(t)*.18,np.sin(t)*.18*.38,np.sin(t)*.18*.92)) for t in np.linspace(0,2*np.pi,20,endpoint=False)],.014,'interno',6,True))
    CAR+=[scatola('mozzo_v',(.38,-.37,.925),(.14,.05,.11),'interno',.02,2,(-.4,0,0)),scatola('retrov',(0,-.40,1.27),(.24,.03,.065),'nero',.015)]
# ---------- unione: somma le maglie tenendo normali e coordinate
def unisci(L,nome,P0=Vector((0,0,0))):
    vs=[];fs=[];mi_=[];uv_=[];no=[];K=[];n=0
    for o in L:
        m=o.data;M=o.matrix_world;v=np.empty(len(m.vertices)*3,np.float32);m.vertices.foreach_get('co',v);vs+=[Vector(p)+o.location-P0 for p in v.reshape(-1,3)]
        u=np.empty(len(m.loops)*2,np.float32);m.uv_layers[0].data.foreach_get('uv',u);uv_.append(u);c=np.empty(len(m.loops)*3,np.float32);m.corner_normals.foreach_get('vector',c);no.append(c.reshape(-1,3))
        nomi=[next(k for k,x in V.items() if x==y) for y in m.materials]
        for p in m.polygons:
            k=nomi[p.material_index]
            if k not in K:K.append(k)
            fs.append([i+n for i in p.vertices]);mi_.append(K.index(k))
        n+=len(m.vertices)
    for o in L:bpy.data.objects.remove(o)
    o=ogg(nome,vs,fs,K,mi_,np.concatenate(uv_),np.concatenate(no));o.name=nome;return o
def tri(o):o.data.calc_loop_triangles();return len(o.data.loop_triangles)
FINE=[]
if INTERO:
    for n_,L,p in RUOTE:
        for o in L:o.location=p
        CAR+=L
    FINE.append(unisci(CAR,'car'))
else:
    FINE.append(unisci(CAR,'car'));P0=Vector((.86,-.90,0));d=unisci(DOOR,'door_l',P0);d.location=P0;FINE.append(d)
    for n_,L,p in RUOTE:w=unisci(L,n_);w.location=p;FINE.append(w)
for n_,L in lampi:FINE.append(unisci(L,n_))
avanzi=[o for o in bpy.data.objects if o not in FINE]
for o in avanzi:
    bpy.data.objects.remove(o)
bpy.context.view_layer.update()
print('PEZZI',{o.name:tri(o) for o in FINE},'totale',sum(tri(o) for o in FINE))
bpy.ops.export_scene.gltf(filepath=DST,export_format='GLB',export_animations=False,export_image_format='WEBP',export_image_quality=88,export_draco_mesh_compression_enable=True,export_draco_position_quantization=14,export_draco_normal_quantization=10,export_draco_texcoord_quantization=14)
print('FILE',DST,os.path.getsize(DST)//1024,'KB','ruote',[round(v,3) for v in ASSI],'barra',YB,L0+.043)
exec(open(os.path.join(QUI,'anteprima.py'),encoding='utf8').read())
if ANT:
    if os.environ.get('APERTA') and not INTERO:FINE[1].rotation_euler=(0,0,float(os.environ['APERTA']))
    for n_ in('lampo_l','lampo_r'):bpy.data.objects[n_].hide_render=not os.environ.get('LAMPI')
    anteprima(ANT,os.environ.get('VISTE','lato,fronte,tre,quarti').split(','))
