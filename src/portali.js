import * as T from 'three';

const V=(x,y,z)=>new T.Vector3(x,y,z);
const zinc=0xa3adb0, chiaro=0xc2c9ca, scuro=0x707b80, ferro=0x535e63;
const giallo=0xf5b910, nero=0x222528, bianco=0xe8e9df;
const TAU=Math.PI*2;

// Costruzione diretta delle facce, con normali piatte e colori lineari.
function modello(){
  const p=[],c=[],cache=new Map();
  function tri(a,b,d,col){
    let k=cache.get(col);
    if(!k){k=new T.Color(col);cache.set(col,k)}
    for(const v of [a,b,d]){
      p.push(v.x,v.y,v.z);
      c.push(k.r,k.g,k.b);
    }
  }
  function quad(a,b,d,e,col){
    tri(a,b,d,col);tri(a,d,e,col);
  }
  function box(x,y,z,w,h,l,col){
    const a=[];
    for(let i=0;i<8;i++)a.push(V(
      x+(i&1?1:-1)*w/2,y+(i&2?1:-1)*h/2,z+(i&4?1:-1)*l/2
    ));
    for(const f of [[0,2,3,1],[4,5,7,6],[0,4,6,2],
      [1,3,7,5],[0,1,5,4],[2,6,7,3]])
      quad(...f.map(i=>a[i]),col);
  }
  // Tubolari orientati fra due estremi, senza fondelli alle saldature.
  function tubo(a,b,r,col,n=4,tappi=false,r2=r){
    const asse=b.clone().sub(a).normalize();
    const u=V(0,0,1);
    if(Math.abs(asse.z)>.95)u.set(1,0,0);
    u.cross(asse).normalize();
    const v=asse.clone().cross(u);
    const A=[],B=[];
    for(let i=0;i<n;i++){
      const t=TAU*i/n+(n===4?Math.PI/4:0);
      const dir=u.clone().multiplyScalar(Math.cos(t))
        .addScaledVector(v,Math.sin(t));
      A.push(a.clone().addScaledVector(dir,r));
      B.push(b.clone().addScaledVector(dir,r2));
    }
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      quad(A[i],A[j],B[j],B[i],col);
    }
    if(tappi)for(let i=1;i<n-1;i++){
      tri(A[0],A[i+1],A[i],col);
      tri(B[0],B[i],B[i+1],col);
    }
  }
  function trave(a,b,s,col=zinc){
    tubo(a,b,s/Math.SQRT2,col);
  }
  function cilindro(x,z,y0,y1,r,col,n=8,tappi=true,r2=r){
    tubo(V(x,y0,z),V(x,y1,z),r,col,n,tappi,r2);
  }
  function fine(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(c,3));
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  }
  return {tri,quad,box,tubo,trave,cilindro,fine};
}

export function portale(luce=16,libero=6.1){
  const {box,trave,tubo,cilindro,fine}=modello();
  const L=luce/2, z=.38, y0=libero+.07, y1=libero+1.03;
  // Spalle reticolari e piastre di ancoraggio.
  for(const s of [-1,1]){
    const x=s*L;
    box(x,.04,0,.62,.08,1.26,scuro);
    for(const d of [-1,1]){
      box(x,(y0+.08)/2,d*z,.22,y0-.08,.22,zinc);
      for(const q of [-1,1])
        cilindro(x+q*.225,d*.505,.08,.15,.043,ferro,4,false);
    }
    const m=Math.min(7,Math.max(3,Math.round(libero/1.1)));
    for(let i=0;i<m;i++){
      const d=i%2?1:-1;
      trave(V(x,.19+(y0-.19)*i/m,d*z),
        V(x,.19+(y0-.19)*(i+1)/m,-d*z),.085,scuro);
    }
    box(x,y0-.115,0,.32,.09,1.03,chiaro);
  }

  // Quattro correnti e controventi sulle quattro facce del cassone.
  for(const y of [y0,y1])for(const d of [-1,1])
    box(0,y,d*z,luce+.22,.14,.14,chiaro);
  const n=Math.max(1,Math.ceil(luce/1.6));
  for(let i=0;i<=n;i++){
    const x=-L+luce*i/n;
    for(const d of [-1,1])
      trave(V(x,y0,d*z),V(x,y1,d*z),.09,zinc);
    if(i===n)break;
    const X=-L+luce*(i+1)/n, flip=i%2===0;
    for(const d of [-1,1])
      trave(V(x,flip?y0:y1,d*z),V(X,flip?y1:y0,d*z),.073,scuro);
    for(const y of [y0,y1])
      trave(V(x,y,flip?-z:z),V(X,y,flip?z:-z),.066,zinc);
  }
  for(const x of [-L,L])for(const y of [y0,y1])
    trave(V(x,y,-z),V(x,y,z),.1,zinc);

  // Armadio elettrico con sportello e maniglia.
  const a=L*.69, top=y1+.07;
  box(a,top+.38,0,.72,.76,.55,0x899397);
  box(a,top+.39,.284,.65,.67,.025,0xaab2b4);
  box(a-.23,top+.39,.31,.035,.15,.035,ferro);
  box(a,top+.79,0,.8,.06,.63,chiaro);

  // Telecamera rivolta verso il traffico.
  const k=-L*.72;
  trave(V(k,top,0),V(k,top+.56,0),.075,scuro);
  trave(V(k,top+.52,0),V(k,top+.52,.51),.07,zinc);
  box(k,top+.59,.54,.27,.21,.46,chiaro);
  box(k,top+.71,.57,.32,.035,.53,0xd3d7d5);
  tubo(V(k,top+.58,.77),V(k,top+.58,.83),.077,nero,8,true);

  // Proiettori su bracci sporgenti dal lato dei cartelli.
  for(const s of [-1,1]){
    const x=s*L*.35;
    trave(V(x,y1,z),V(x,y1+.32,1.11),.065,scuro);
    box(x,y1+.29,1.11,.48,.15,.29,ferro);
    box(x,y1+.209,1.11,.41,.018,.235,0xf2eed9);
  }
  return fine();
}

export function palina(w,h,alto=2.1){
  const {box,cilindro,quad,fine}=modello();
  const y=alto+h/2, X=w/2, Y=alto+h;
  const bordo=Math.min(.035,w*.045,h*.045);
  for(const s of [-1,1]){
    const x=s*w*.31;
    cilindro(x,-.115,0,Y-.075,.048,zinc,8,false);
    cilindro(x,-.115,Y-.075,Y-.041,.054,chiaro,8,true,.045);
  }
  for(const d of [-1,1])
    box(0,y+d*h*.31,-.049,w*.91,.068,.054,scuro);
  // Retro opaco, piano anteriore riservato alla grafica esterna.
  quad(V(-X,alto,-.018),V(-X,Y,-.018),
    V(X,Y,-.018),V(X,alto,-.018),0x929b9d);
  for(const s of [-1,1]){
    box(s*(X-bordo/2),y,.014,bordo,h,.068,chiaro);
    box(0,y+s*(h-bordo)/2,.014,w-2*bordo,bordo,.068,chiaro);
  }
  return fine();
}

export function palo(alto=2.6){
  const {cilindro,box,fine}=modello();
  cilindro(0,0,0,alto-.025,.045,zinc,8,false);
  cilindro(0,0,alto-.025,alto,.049,chiaro,6,true,.039);
  cilindro(0,0,alto-.35,alto-.28,.057,scuro,5,false);
  box(0,alto-.315,.058,.075,.061,.032,ferro);
  return fine();
}

export function attenuatore(){
  const {quad,tri,box,fine}=modello();
  // Sezione in pianta con naso semicircolare.
  function profilo(r,y){
    const a=[V(r,y,-1.2)];
    for(let i=0;i<=10;i++){
      const t=Math.PI*i/10;
      a.push(V(r*Math.cos(t),y,.6+r*Math.sin(t)));
    }
    a.push(V(-r,y,-1.2));
    return a;
  }
  function fascia(r0,y0,r1,y1,col){
    const a=profilo(r0,y0),b=profilo(r1,y1);
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      quad(a[i],b[i],b[j],a[j],col);
    }
  }
  fascia(.54,.045,.58,.12,0xc58b08);
  fascia(.58,.12,.58,.87,giallo);
  fascia(.58,.87,.535,.95,0xffcb32);
  const tetto=profilo(.535,.95);
  for(let i=1;i<tetto.length-1;i++)
    tri(tetto[0],tetto[i+1],tetto[i],0xe9aa0d);
  for(const y of [.17,.39,.61,.815]){
    fascia(.58,y-.023,.6,y,0xd99b07);
    fascia(.6,y,.58,y+.023,0xffca2a);
  }
  box(0,.042,-.13,1.08,.084,2.1,ferro);

  // Chevron aderente alla curva frontale, con fondo nero.
  const pt=(x,y)=>V(x,y,.6+Math.sqrt(.603*.603-x*x));
  for(let i=0;i<8;i++){
    const x=-.48+i*.12,X=x+.12;
    const h=t=>.65-Math.abs(t)*.55;
    const a=h(x),b=h(X);
    quad(pt(x,.235),pt(X,.235),pt(X,b-.12),pt(x,a-.12),nero);
    quad(pt(x,a-.12),pt(X,b-.12),pt(X,b+.035),pt(x,a+.035),bianco);
    quad(pt(x,a+.035),pt(X,b+.035),pt(X,.79),pt(x,.79),nero);
  }
  return fine();
}

export function delineatore(){
  const {cilindro,fine}=modello();
  cilindro(0,0,0,.075,.16,nero,6,true,.115);
  cilindro(0,0,.075,.46,.069,giallo,6,false,.058);
  cilindro(0,0,.46,.6,.058,nero,6,false,.054);
  cilindro(0,0,.6,.745,.054,giallo,6,false,.05);
  cilindro(0,0,.745,.855,.05,nero,6,false,.047);
  cilindro(0,0,.855,.9,.047,giallo,5,true,.036);
  return fine();
}

export function aiuola(r=6.4){
  const {tri,quad,cilindro,fine}=modello();
  const R=r*.55;
  // Sequenza deterministica per pietre e vegetazione.
  let seed=8731;
  function rnd(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  const scegli=a=>a[Math.floor(rnd()*a.length)];
  const pietre=[0x948b7d,0xad9f89,0x827d72,0xb6aa96,0x9d9588];
  cilindro(0,0,.015,.17,R-.07,0xb7aa90,40,true);

  // Cordolo di blocchi irregolari con spigoli smussati.
  const N=36;
  for(let i=0;i<N;i++){
    const t=TAU*i/N, dt=TAU/N*.483;
    const h=.29+rnd()*.06, lar=.125+rnd()*.055;
    const vert=(a,d,y)=>V(Math.cos(a)*d,y,Math.sin(a)*d);
    const anello=(y,q)=>[
      vert(t-dt*q,R-lar*q,y),vert(t-dt*q,R+lar*q,y),
      vert(t+dt*q,R+lar*q,y),vert(t+dt*q,R-lar*q,y)
    ];
    const a=anello(.01,1),b=anello(h-.043,1),d=anello(h,.87);
    const col=scegli(pietre);
    for(let j=0;j<4;j++){
      const k=(j+1)%4;
      quad(a[j],b[j],b[k],a[k],col);
      quad(b[j],d[j],d[k],b[k],col);
    }
    quad(d[3],d[2],d[1],d[0],col);
  }

  // Solidi sfaccettati a due corone, usati per rocce e cespugli.
  function massa(x,z,rx,rz,h,n,pal,base=.16){
    const a=[],b=[],c=[],fase=rnd()*TAU;
    for(let i=0;i<n;i++){
      const t=fase+TAU*i/n, q=.85+rnd()*.25;
      const X=Math.cos(t)*rx*q,Z=Math.sin(t)*rz*q;
      a.push(V(x+X*.82,base,z+Z*.82));
      b.push(V(x+X,base+h*(.35+rnd()*.18),z+Z));
      c.push(V(x+X*.65,base+h*(.73+rnd()*.15),z+Z*.65));
    }
    const cima=V(x+rx*.08,base+h,z-rz*.09);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      quad(a[i],b[i],b[j],a[j],scegli(pal));
      quad(b[i],c[i],c[j],b[j],scegli(pal));
      tri(c[i],cima,c[j],scegli(pal));
    }
  }
  for(const [x,z,w,l,h] of [
    [-.38,-.22,.55,.42,.71],[.04,-.39,.46,.38,.53],
    [.34,.19,.59,.43,.77],[-.18,.39,.42,.34,.45],
    [.03,.04,.38,.33,.61]
  ])massa(x*R,z*R,w,l,h,8,pietre);

  // Agavi con foglie carenate, spesse alla base e appuntite.
  function agave(x,z){
    const verdi=[0x507c60,0x638d70,0x779d7e,0x426e57];
    for(let i=0;i<15;i++){
      const t=i*2.39996+rnd()*.15;
      const u=V(Math.cos(t),0,Math.sin(t)),v=V(-u.z,0,u.x);
      const q=i/15, lung=.69-.38*q+rnd()*.07;
      const h=.25+.53*q+rnd()*.07, w=.095-.035*q;
      const o=V(x,.17,z);
      const centro=o.clone().addScaledVector(u,lung*.48);
      centro.y+=h*.63;
      const sx=centro.clone().addScaledVector(v,w);
      const dx=centro.clone().addScaledVector(v,-w);
      const sopra=centro.clone().add(V(0,.055,0));
      const sotto=centro.clone().add(V(0,-.045,0));
      const punta=o.clone().addScaledVector(u,lung);
      punta.y+=h;
      const col=scegli(verdi);
      tri(o,sx,sopra,col);tri(o,sopra,dx,col);
      tri(sx,punta,sopra,col);tri(sopra,punta,dx,col);
      tri(o,sotto,sx,0x365b47);tri(o,dx,sotto,0x365b47);
      tri(sx,sotto,punta,0x42664e);tri(sotto,dx,punta,0x42664e);
    }
  }
  agave(-R*.58,R*.22);
  agave(R*.43,-R*.39);
  agave(R*.04,R*.65);

  const foglie=[0x506b46,0x6d8057,0x617650,0x788963];
  const fiori=[0x8873a4,0xa18abb,0x796194,0x9881b1];
  for(const [x,z] of [[-.12,-.69],[.66,.08]]){
    const X=x*R,Z=z*R;
    massa(X,Z,.61,.54,.48,10,foglie);
    for(let i=0;i<17;i++){
      const t=i*2.4,d=.42*Math.sqrt(i/17);
      const a=X+Math.cos(t)*d,b=Z+Math.sin(t)*d;
      const y=.53+.13*(1-d/.42)+rnd()*.055;
      massa(a,b,.095,.085,.13+rnd()*.065,5,fiori,y-.065);
    }
  }

  // Graniglia sparsa sopra il letto di ghiaia.
  for(let i=0;i<100;i++){
    const t=rnd()*TAU,d=Math.sqrt(rnd())*(R-.26);
    const x=Math.cos(t)*d,z=Math.sin(t)*d,s=.025+rnd()*.045;
    const a=V(x-s,.171,z-s*.5),b=V(x+s,.171,z-s*.5);
    const c=V(x,.171,z+s),d1=V(x,.171+s*.6,z);
    const col=scegli(pietre);
    tri(a,d1,b,col);tri(b,d1,c,col);tri(c,d1,a,col);
  }
  return fine();
}
