import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export function ruota(){
  const R=21.8,asse=25.5,PI=Math.PI,TAU=2*PI
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
  const rep=(n,f)=>{for(let i=0;i<n;i++)f(i,i*TAU/n)}
  const perni=Array.from({length:24},(_,i)=>i*TAU/24-PI/2)
  const gruppo=nomi=>Object.fromEntries(nomi.split(' ').map(k=>[k,[]]))
  const F=gruppo('bianco acciaio scuro vetro luci')
  const G=gruppo('bianco acciaio luci')
  const C=gruppo('bianco vetro scuro sedile')
  const P=(a,r,z=0)=>V(Math.cos(a)*r,Math.sin(a)*r,z)
  const mix=(a,b,t)=>a.clone().lerp(b,t)

  // Coordinate tessitura in metri, proiezione sul piano dominante
  function add(m,g){
    if(g.index)g=g.toNonIndexed()
    const p=g.attributes.position
    if(!g.attributes.normal)g.computeVertexNormals()
    const n=g.attributes.normal,u=new Float32Array(p.count*2)
    for(let i=0;i<p.count;i+=3){
      const x=Math.abs(n.getX(i)),y=Math.abs(n.getY(i)),z=Math.abs(n.getZ(i))
      for(let j=i;j<i+3;j++){
        u[2*j]=x>y&&x>z?p.getZ(j):p.getX(j)
        u[2*j+1]=y>x&&y>z?p.getZ(j):p.getY(j)
      }
    }
    g.setAttribute('uv',new T.BufferAttribute(u,2))
    m.push(g)
  }
  function mesh(m,p){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    add(m,g)
  }
  function quad(p,a,b,c,d){
    for(const v of [a,b,c,a,c,d])p.push(v.x,v.y,v.z)
  }
  function box(m,x,y,z,w,h,d,az=0,ay=0){
    const g=new T.BoxGeometry(w,h,d)
    if(az)g.rotateZ(az)
    if(ay)g.rotateY(ay)
    add(m,g.translate(x,y,z))
  }
  function tubo(m,a,b,r,n=6,chiuso=false,r2=r){
    const v=b.clone().sub(a),l=v.length()
    if(l<1e-6)return
    const g=new T.CylinderGeometry(r2,r,l,n,1,!chiuso)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()))
    const c=mix(a,b,.5)
    add(m,g.translate(c.x,c.y,c.z))
  }
  function zcil(m,x,y,z,l,r,n=12,c=true){
    tubo(m,V(x,y,z-l/2),V(x,y,z+l/2),r,n,c)
  }
  function trave(m,a,b,w,d){
    const v=b.clone().sub(a),l=v.length(),c=mix(a,b,.5)
    const g=new T.BoxGeometry(w,l,d)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()))
    add(m,g.translate(c.x,c.y,c.z))
  }
  // Loft di sezioni orizzontali con spigoli raccordati
  function sezione(x,y,z,w,d,r,k=2){
    const q=[]
    rep(4,(i,a)=>{
      const cx=x+(i===0||i===3?1:-1)*(w/2-r)
      const cz=z+(i<2?1:-1)*(d/2-r)
      for(let j=0;j<=k;j++){
        const t=a+j*PI/(2*k)
        q.push(V(cx+r*Math.cos(t),y,cz+r*Math.sin(t)))
      }
    })
    return q
  }
  function loft(m,s,cap=true){
    const p=[],n=s[0].length
    for(let j=1;j<s.length;j++)rep(n,i=>{
      const k=(i+1)%n
      quad(p,s[j-1][i],s[j][i],s[j][k],s[j-1][k])
    })
    if(cap)for(const j of [0,s.length-1]){
      const q=s[j]
      for(let i=1;i<n-1;i++){
        const t=j?[q[0],q[i+1],q[i]]:[q[0],q[i],q[i+1]]
        for(const v of t)p.push(v.x,v.y,v.z)
      }
    }
    mesh(m,p)
  }
  function arrotonda(m,x,y,z,w,h,d,r,k=1){
    loft(m,[-1,1].map(s=>sezione(x,y+s*h/2,z,w,d,r,k)))
  }
  // Tornitura attorno all'asse della ruota
  function tornio(m,x,y,profilo,n=24){
    const p=[]
    rep(n,(i,a)=>{
      const b=a+TAU/n
      const pt=(j,t)=>V(x+profilo[j][1]*Math.cos(t),y+profilo[j][1]*Math.sin(t),profilo[j][0])
      for(let j=1;j<profilo.length;j++)
        quad(p,pt(j-1,a),pt(j-1,b),pt(j,b),pt(j,a))
    })
    mesh(m,p)
  }
  function flangia(m,a,b,t,r,h,n=10){
    const v=b.clone().sub(a).normalize(),c=mix(a,b,t)
    tubo(m,c.clone().addScaledVector(v,-h/2),c.clone().addScaledVector(v,h/2),r,n,true)
  }
  function anello(m,r,z,sp,n=48,lati=5){
    rep(n,(i,a)=>tubo(m,P(a,r,z),P(a+TAU/n,r,z),sp,lati))
  }
  function lampada(m,c,r){
    const g=new T.OctahedronGeometry(r,0)
    add(m,g.translate(c.x,c.y,c.z))
  }

  // Cavalletti, piastre di fondazione e giunti bullonati
  for(const s of [-1,1]){
    const testa=V(0,asse,s*2.35)
    for(const l of [-1,1]){
      const piede=V(l*6.65,.32,s*3.48)
      box(F.scuro,piede.x,.145,piede.z,1.65,.29,1.52)
      box(F.acciaio,piede.x,.34,piede.z,1.43,.12,1.34)
      tubo(F.bianco,piede,testa,.47,12,false,.33)
      for(const t of [.018,.31,.61,.91]){
        const r=.55-.14*t
        flangia(F.acciaio,piede,testa,t,r,.115,12)
        const v=testa.clone().sub(piede).normalize()
        const u=V(0,0,1).cross(v).normalize(),w=v.clone().cross(u)
        rep(6,(i,a)=>{
          const c=mix(piede,testa,t).addScaledVector(u,(r-.045)*Math.cos(a)).addScaledVector(w,(r-.045)*Math.sin(a))
          tubo(F.scuro,c.clone().addScaledVector(v,-.085),c.clone().addScaledVector(v,.085),.036,4)
        })
      }
      for(const dx of [-.54,.54])for(const dz of [-.49,.49])
        tubo(F.scuro,V(piede.x+dx,.39,piede.z+dz),V(piede.x+dx,.51,piede.z+dz),.065,6,true)
      const a=mix(piede,testa,.22),b=V(0,11.8,s*2.98)
      tubo(F.bianco,a,b,.145,7)
      tubo(F.acciaio,mix(piede,testa,.44),V(0,6.1,s*3.22),.085,5)
      tubo(F.bianco,mix(piede,testa,.71),V(0,asse-1.08,s*2.39),.14,6)
    }
    for(const t of [.22,.44,.71]){
      const a=mix(V(-6.65,.32,s*3.48),testa,t)
      tubo(F.bianco,a,V(-a.x,a.y,a.z),.16,7)
    }
    // Selle e cuscinetti di banco
    box(F.bianco,0,asse-.64,s*2.36,1.78,.53,.85)
    zcil(F.acciaio,0,asse,s*2.38,.8,.82,24)
    zcil(F.scuro,0,asse,s*2.81,.12,.65,20)
    zcil(F.bianco,0,asse,s*2.91,.16,.51,20)
    zcil(F.acciaio,0,asse,s*3.02,.08,.28,16)
    rep(10,(i,a)=>zcil(F.acciaio,.57*Math.cos(a),asse+.57*Math.sin(a),s*2.9,.09,.047,5))
  }
  zcil(F.acciaio,0,asse,0,5.9,.32,20)

  // Banchina, sottostruttura e gradini
  box(F.scuro,0,.43,0,15.72,.8,8.7)
  box(F.acciaio,0,.84,0,16,.12,9)
  for(const s of [-1,1]){
    box(F.bianco,0,.64,s*4.43,16,.32,.13)
    for(let i=-7;i<=7;i+=2)box(F.acciaio,i,.43,s*4.39,.12,.78,.13)
  }
  box(F.acciaio,0,1.045,0,5.8,.29,2.7)
  box(F.scuro,0,1.205,0,5.85,.04,2.76)
  for(const s of [-1,1])for(let i=0;i<2;i++)
    box(F.acciaio,0,.975+.15*i,s*(1.9-.33*i),5.8,.15,.34)
  for(let i=0;i<6;i++){
    const h=.15*(i+1)
    box(F.acciaio,-4.8,h/2,6.15-.3*i,3,h,.31)
    box(F.scuro,-4.8,h-.018,6.28-.3*i,3,.036,.055)
  }
  function parapetto(a,b,h=1.05,passo=1.55){
    const n=Math.ceil(a.distanceTo(b)/passo)
    for(let i=0;i<=n;i++){
      const c=mix(a,b,i/n)
      tubo(F.acciaio,c,c.clone().add(V(0,h,0)),.038,5)
    }
    for(const y of [h*.48,h])
      tubo(F.acciaio,a.clone().add(V(0,y,0)),b.clone().add(V(0,y,0)),.035,5)
  }
  parapetto(V(-7.93,.9,-4.42),V(7.93,.9,-4.42))
  parapetto(V(-7.93,.9,-4.42),V(-7.93,.9,4.42))
  parapetto(V(7.93,.9,-4.42),V(7.93,.9,4.42))
  for(const [a,b] of [[-7.93,-6.3],[-3.3,5.9],[7.6,7.93]])
    parapetto(V(a,.9,4.42),V(b,.9,4.42))
  for(const x of [-6.3,-3.3])
    parapetto(V(x,.9,4.5),V(x,0,6.3),.98,1.1)
  // Rampa parallela al fronte con pianerottolo
  box(F.acciaio,6.75,.84,5.37,1.7,.12,1.76)
  trave(F.acciaio,V(-3.15,-.06,5.38),V(5.9,.84,5.38),.12,1.7)
  for(const z of [4.57,6.19])
    parapetto(V(-3.15,0,z),V(5.9,.9,z),.98)
  parapetto(V(5.9,.9,6.19),V(7.6,.9,6.19))
  parapetto(V(7.6,.9,6.19),V(7.6,.9,4.5))
  for(let i=0;i<4;i++){
    const x=-1.5+2*i,h=.9*(x+3.15)/9.05
    box(F.scuro,x,h/2,5.38,.12,h,1.55)
  }

  // Biglietteria vetrata
  const kx=4.65,kz=2.86
  arrotonda(F.bianco,kx,1.4,kz,2.52,1,1.95,.15)
  arrotonda(F.scuro,kx,1.92,kz,2.66,.1,2.08,.16)
  arrotonda(F.vetro,kx,2.58,kz,2.42,1.26,1.84,.12)
  for(const x of [-1.17,1.17])for(const z of [-.87,.87])
    box(F.bianco,kx+x,2.57,kz+z,.09,1.38,.09)
  for(const x of [-.49,.49])box(F.acciaio,kx+x,2.58,kz+.93,.048,1.27,.05)
  box(F.acciaio,kx,1.99,kz+1.04,1.35,.055,.37)
  arrotonda(F.bianco,kx,3.32,kz,2.92,.26,2.32,.23)
  box(F.luci,kx,3.28,kz+1.17,2.25,.12,.025)
  box(F.scuro,kx,3.53,kz,1.05,.17,.72)
  for(let i=0;i<4;i++){
    const z=2.36+i*.51
    const a=V(-2.87+(i%2)*.74,.9,z),b=V(2.78-((i+1)%2)*.74,.9,z)
    parapetto(a,b,.91,1.9)
  }
  for(const s of [-1,1]){
    parapetto(V(s*3.2,.9,-3.9),V(s*3.2,.9,-1.55),1)
    // Galoppini motorizzati sui due cerchi
    for(const l of [-1,1]){
      const a=-PI/2+l*.255,c=P(a,22.17,s*1.35)
      c.y+=asse
      const base=V(c.x,.9,s*1.93)
      box(F.scuro,base.x,1.08,base.z,1.25,.36,.95)
      tubo(F.bianco,base,V(c.x,c.y,s*1.91),.19,7)
      tubo(F.acciaio,V(c.x-l*.55,1.15,s*1.93),V(c.x,c.y,s*1.91),.115,6)
      zcil(F.scuro,c.x,c.y,s*1.35,.39,.47,16)
      zcil(F.acciaio,c.x,c.y,s*1.64,.26,.26,12)
      zcil(F.bianco,c.x,c.y,s*1.96,.55,.31,12)
      zcil(F.scuro,c.x,c.y,s*2.27,.09,.25,10)
    }
    for(const x of [-7.35,7.35]){
      tubo(F.acciaio,V(x,.9,s*4.05),V(x,3.05,s*4.05),.05,6)
      box(F.luci,x,3.1,s*4.05,.44,.15,.22)
    }
  }

  // Tamburo, guance e corone del mozzo
  tornio(G.bianco,0,0,[[-1.85,.43],[-1.85,.93],[-1.69,1.15],[-1.45,1.15],[-1.34,.83],[1.34,.83],[1.45,1.15],[1.69,1.15],[1.85,.93],[1.85,.43]],24)
  for(const s of [-1,1]){
    zcil(G.acciaio,0,0,s*1.54,.13,1.32,24)
    anello(G.acciaio,1.14,s*1.74,.07,24,5)
    rep(12,(i,a)=>zcil(G.acciaio,.94*Math.cos(a),.94*Math.sin(a),s*1.85,.13,.065,5))
  }

  // Due travi reticolari triangolari, correnti e diagonali
  for(const s of [-1,1]){
    const nodo=(a,j)=>P(a,[21.8,20.86,21.36][j],s*[1.35,1.35,1.84][j])
    for(let j=0;j<3;j++)
      anello(G.bianco,[21.8,20.86,21.36][j],s*[1.35,1.35,1.84][j],j===0?.105:.078,48,5)
    rep(48,(i,a)=>{
      const b=a+TAU/48
      for(let j=0;j<3;j++){
        const k=(j+1)%3
        tubo(G.bianco,nodo(a,j),nodo(a,k),.043,4)
        tubo(G.acciaio,nodo(a,i%2?j:k),nodo(b,i%2?k:j),.036,4)
      }
    })
    for(const a of perni){
      const b=P(a,20.88,s*1.35)
      const u=P(a+.055*s,1.19,s*1.54)
      tubo(G.bianco,u,b,.072,6)
      const v=b.clone().sub(u).normalize()
      const punto=t=>u.clone().addScaledVector(v,t)
      tubo(G.acciaio,punto(.19),punto(.54),.12,6)
      tubo(G.acciaio,punto(1.02),punto(1.65),.103,6)
      tubo(G.acciaio,punto(1.65),punto(1.78),.128,6)
      tubo(G.acciaio,punto(18.9),b,.113,6)
      const c=P(a,21.8,s*1.35)
      zcil(G.bianco,c.x,c.y,c.z,.32,.205,8)
    }
    // 192 lampadine sul bordo e 48 sui raggi per lato
    rep(192,(i,a)=>lampada(G.luci,P(a,21.36,s*1.945),.087))
    for(const a of perni)for(const r of [8.2,15.1])
      lampada(G.luci,P(a,r,s*(1.62-.009*r)+s*.065),.09)
  }
  for(const a of perni){
    const b=a+TAU/24
    tubo(G.acciaio,P(a,R,-1.53),P(a,R,1.53),.092,8)
    tubo(G.bianco,P(a,20.86,-1.35),P(a,20.86,1.35),.069,5)
    tubo(G.acciaio,P(a,20.86,-1.35),P(b,20.86,1.35),.046,4)
    tubo(G.acciaio,P(a,20.86,1.35),P(b,20.86,-1.35),.046,4)
  }

  // Cabina sospesa: gusci, vetratura continua, montanti e arredi
  const sez=(y,w,d,r)=>sezione(0,y,0,w,d,r,2)
  loft(C.bianco,[sez(-2.4,1.64,1.4,.22),sez(-2.32,1.94,1.65,.27),sez(-2.13,2.08,1.78,.29),sez(-1.85,2.1,1.8,.3)])
  loft(C.scuro,[sez(-1.88,2.105,1.805,.3),sez(-1.8,2.105,1.805,.3)],false)
  loft(C.vetro,[sez(-1.81,2.06,1.76,.29),sez(-.66,2.06,1.76,.29),sez(-.48,1.96,1.67,.27)],false)
  loft(C.bianco,[sez(-.52,2.04,1.75,.28),sez(-.43,2.1,1.8,.29),sez(-.31,1.94,1.66,.28),sez(-.265,1.6,1.36,.24)])
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      trave(C.bianco,V(s*.92,-1.87,t*.8),V(s*.89,-.45,t*.76),.082,.085)
      trave(C.bianco,V(s*.63,-.315,t*.43),V(0,-.045,t*.43),.075,.09)
    }
    box(C.bianco,s*1.033,-1.15,0,.045,1.34,.065)
    box(C.scuro,0,-1.83,s*.908,1.54,.055,.035)
    box(C.bianco,0,-.53,s*.862,1.57,.065,.055)
    zcil(C.scuro,0,0,s*.43,.18,.135,10)
    zcil(C.bianco,0,0,s*.54,.05,.083,8)
    arrotonda(C.sedile,s*.665,-1.91,0,.43,.13,1.23,.09)
    box(C.sedile,s*.86,-1.67,0,.105,.48,1.21,-s*.13)
    for(const z of [-.42,.42])
      box(C.scuro,s*.66,-2.085,z,.09,.29,.085)
  }
  // Porte coulissanti e soglia
  for(const x of [-.44,0,.44])
    box(C.bianco,x,-1.39,.902,.045,1.76,.047)
  for(const x of [-.22,.22])
    box(C.bianco,x,-2.055,.905,.405,.395,.045)
  box(C.scuro,0,-2.272,.896,.94,.045,.095)
  box(C.scuro,.075,-1.47,.943,.037,.27,.04)
  box(C.bianco,0,-1.16,-.889,.055,1.32,.04)
  box(C.scuro,0,-2.255,0,1.72,.065,1.43)
  arrotonda(C.bianco,0,-.195,0,.79,.16,.58,.075)
  box(C.scuro,0,-.108,0,.59,.018,.4)
  for(let i=-2;i<=2;i++)
    box(C.bianco,0,-.092,i*.072,.59,.018,.022)

  function unisci(gr){
    for(const k in gr){
      const g=mergeGeometries(gr[k],false)
      g.computeBoundingSphere()
      gr[k]=g
    }
    return gr
  }
  return {fissa:unisci(F),gira:unisci(G),cabina:unisci(C),perni,R,asse}
}
