// Forme degli abitacoli: superfici fra curve, nastri, piastre smussate, tubi. Tutto finisce in poche mesh, una per rivestimento.
// Coordinate: x destra, y su, z verso chi guida; metri. Le facce dei pezzi guardano +z.
import * as T from 'three'
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),E=new T.Vector3(),F=new T.Vector3()
/** raccoglie i pezzi e li unisce per rivestimento */
export class Raccolta{
 constructor(){this.b={}}
 /** g con userData.uv tiene le sue coordinate di disegno; negli altri la grana segue le misure vere */
 metti(m,g,M){
  const b=this.b[m]??={p:[],n:[],u:[]},P=g.attributes.position,N=g.attributes.normal,U=g.userData.uv&&g.attributes.uv,I=g.index,n=I?I.count:P.count,nm=M&&new T.Matrix3().getNormalMatrix(M),rov=M&&M.determinant()<0,v=[A,B,C]
  for(let i=0;i<n;i+=3){
   const q=[0,1,2].map(k=>{const j=rov?2-k:k;return I?I.getX(i+j):i+j});for(let k=0;k<3;k++){v[k].fromBufferAttribute(P,q[k]);if(M)v[k].applyMatrix4(M)}
   let lato=2;if(!U){E.copy(B).sub(A).cross(F.copy(C).sub(A));const x=Math.abs(E.x),y=Math.abs(E.y),z=Math.abs(E.z);lato=x>y&&x>z?0:y>z?1:2}
   for(let k=0;k<3;k++){const w=v[k];b.p.push(w.x,w.y,w.z);F.fromBufferAttribute(N,q[k]);if(nm)F.applyMatrix3(nm).normalize();b.n.push(F.x,F.y,F.z);if(U)b.u.push(U.getX(q[k]),U.getY(q[k]));else lato===0?b.u.push(w.z,w.y):lato===1?b.u.push(w.x,w.z):b.u.push(w.x,w.y)}
  }
  return this
 }
 /** posiziona con spostamento e rotazioni (x, y, z) */
 a(m,g,x=0,y=0,z=0,rx=0,ry=0,rz=0,base){const M=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z);return this.metti(m,g,base?base.clone().multiply(M):M)}
 mesh(mat,ombra=false){const G=new T.Group();for(const k in this.b){const b=this.b[k];if(!b.p.length)continue;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.u,2));const m=new T.Mesh(g,mat(k));m.name=k;m.receiveShadow=true;m.castShadow=ombra;G.add(m)}this.b={};return G}
}
/** più raccolte in una maglia per materiale; userData.tratti = [primo vertice, quanti] di ognuna, nell'ordine dato */
export function unisci(L,mat){
 const G=new T.Group();for(const k of new Set(L.flatMap(r=>Object.keys(r.b)))){
  const B=L.map(r=>r.b[k]),n=B.reduce((s,b)=>s+(b?b.p.length/3:0),0);if(!n)continue
  const g=new T.BufferGeometry(),tr=[];for(const [nome,c,w] of [['position','p',3],['normal','n',3],['uv','u',2]]){const a=new Float32Array(n*w);let i=0;for(const b of B)if(b){a.set(b[c],i);i+=b[c].length}g.setAttribute(nome,new T.BufferAttribute(a,w))}
  let i=0;for(const b of B){const q=b?b.p.length/3:0;tr.push([i,q]);i+=q}const m=new T.Mesh(g,mat(k));m.name=k;m.receiveShadow=true;m.userData.tratti=tr;G.add(m)}
 for(const r of L)r.b={};return G
}
// ---- curve
/** valore lungo una lista [[x, …valori]]: dritta fra i punti o morbida senza sbandate */
export function lungo(L,x,dritto){
 const n=L.length;if(x<=L[0][0])return L[0].slice(1);if(x>=L[n-1][0])return L[n-1].slice(1)
 let i=0;while(L[i+1][0]<x)i++;const a=L[i],b=L[i+1],h=b[0]-a[0]||1e-6,t=(x-a[0])/h,out=[]
 for(let k=1;k<a.length;k++){
  if(dritto){out.push(a[k]+(b[k]-a[k])*t);continue}
  const d=(b[k]-a[k])/h,p=i?(a[k]-L[i-1][k])/(a[0]-L[i-1][0]):d,q=i<n-2?(L[i+2][k]-b[k])/(L[i+2][0]-b[0]):d,m0=p*d<=0?0:2*p*d/(p+d),m1=q*d<=0?0:2*q*d/(q+d),t2=t*t,t3=t2*t
  out.push((2*t3-3*t2+1)*a[k]+(t3-2*t2+t)*h*m0+(3*t2-2*t3)*b[k]+(t3-t2)*h*m1)
 }
 return out
}
/** spezzata [y,z] con gli spigoli smussati: torna i punti e, per ogni tratto, l'indice del segmento di partenza */
function smussa(P,raggi,gonfi=[]){
 const out=[P[0]],seg=[],n=P.length,mid=(k,a,b)=>{const g=gonfi[k];if(!g)return;const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;for(const t of [.2,.4,.6,.8]){const h=g*4*t*(1-t);out.push([a[0]+dx*t+dy/l*h,a[1]+dy*t-dx/l*h]);seg.push(k)}}
 let da=P[0]
 for(let i=1;i<n-1;i++){
  const p=P[i],a=P[i-1],b=P[i+1],r=raggi[i]??.004,la=Math.hypot(p[0]-a[0],p[1]-a[1])||1e-6,lb=Math.hypot(b[0]-p[0],b[1]-p[1])||1e-6,ra=Math.min(r,la*.48),rb=Math.min(r,lb*.48),s=[p[0]+(a[0]-p[0])*ra/la,p[1]+(a[1]-p[1])*ra/la],e=[p[0]+(b[0]-p[0])*rb/lb,p[1]+(b[1]-p[1])*rb/lb],N=r>.012?6:4
  mid(i-1,da,s);for(let k=0;k<=N;k++){const t=k/N,u=1-t;out.push([u*u*s[0]+2*u*t*p[0]+t*t*e[0],u*u*s[1]+2*u*t*p[1]+t*t*e[1]]);seg.push(k<=N/2?i-1:i)}
  da=e
 }
 mid(n-2,da,P[n-1]);out.push(P[n-1]);seg.push(n-2)
 return {p:out,seg}
}
/** griglia di punti → una geometria per ogni gruppo di materiali, con le normali in comune */
function maglia(R,righe,matDi,rovescia){
 const nr=righe.length,nc=righe[0].length,pos=new Float32Array(nr*nc*3);righe.forEach((r,i)=>r.forEach((p,j)=>pos.set(p,(i*nc+j)*3)))
 const I=[],per={};for(let i=0;i<nr-1;i++)for(let j=0;j<nc-1;j++){const a=i*nc+j,b=a+1,c=a+nc,d=c+1,t=rovescia?[a,b,c,b,d,c]:[a,c,b,b,c,d];I.push(...t);const m=matDi(i,j);if(m)(per[m]??=[]).push(...t)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(I);g.computeVertexNormals()
 for(const m in per){const q=new T.BufferGeometry();q.setAttribute('position',g.attributes.position);q.setAttribute('normal',g.attributes.normal);q.setIndex(per[m]);R.metti(m,q)}
}
const base=(p,x,y)=>{const M=new T.Matrix4(),X=x.clone().normalize(),Z=X.clone().cross(y).normalize(),Y=Z.clone().cross(X);return M.makeBasis(X,Y,Z).setPosition(p)}
/**
 * Fascia della plancia da un lato all'altro. binari: [y,z] uguali ovunque o [[x,y,z],…] con x da -1 (sinistra) a 1; m: rivestimento fra un binario e il successivo
 * {hw, binari, m, a: raggi degli spigoli, g: rigonfi, dritto, N}
 */
export function fascia(R,o){
 const {hw,binari,m,a=[],g=[],dritto=false,N=60}=o,at=(b,x)=>typeof b[0]==='number'?b:lungo(b,x,dritto),prof=x=>smussa(binari.map(b=>at(b,x)),a,g)
 const xs=new Set();for(let i=0;i<=N;i++)xs.add(-1+2*i/N);if(dritto)for(const b of binari)if(typeof b[0]!=='number')for(const q of b)xs.add(q[0]);const X=[...xs].sort((p,q)=>p-q),S=prof(0).seg
 maglia(R,X.map(x=>prof(x).p.map(([y,z])=>[x*hw,y,z])),(i,j)=>m[S[j]])
 // tappi ai lati
 for(const s of [-1,1]){const p=prof(s).p,sh=new T.Shape(p.map(([y,z])=>new T.Vector2(z*-s,y))),q=new T.ShapeGeometry(sh);q.rotateY(Math.PI/2*s);R.a(m[m.length-1]||m[0],q,s*hw,0,0)}
 const zy=(x,y,da)=>{const {p,seg}=prof(x);for(let i=p.length-1;i>0;i--){if(seg[i-1]<da)break;const q=p[i-1],r=p[i];if((q[0]-y)*(r[0]-y)<=0&&q[0]!==r[0]){const t=(y-q[0])/(r[0]-q[0]);return [q[1]+(r[1]-q[1])*t,(r[1]-q[1])/(r[0]-q[0])]}}return null}
 /** appoggio sulla faccia della plancia: x in frazione, y in metri. sp = quanto sporge */
 const su=(x,y,sp=0,da=1)=>{let q=zy(x,y,da);for(let k=1;!q&&k<30;k++)q=zy(x,y-k*.005,da)||zy(x,y+k*.005,da);q??=[-.68,0];const e=.03,l=zy(x-e,y,da),r=zy(x+e,y,da),fx=l&&r?(r[0]-l[0])/(2*e*hw):0,n=V(-fx,-Math.max(-3,Math.min(3,q[1])),1).normalize();return base(V(x*hw,y,q[0]).addScaledVector(n,sp),V(1,0,fx),V(0,1,0))}
 return {su,hw,prof,alto:x=>{const {p}=prof(x);return p.reduce((b,q)=>q[0]>b[0]?q:b)}}
}
/**
 * Consolle: un nastro che scende dalla plancia e corre fra i sedili. nodi: [[y,z,mezza larghezza],…] dall'alto verso chi guida.
 * {nodi, m: rivestimento di ogni tratto, lato, bordo: rivestimento del filetto, fondo: quanto scendono i fianchi, a: raggi, r: spigolo, x: spostamento, conca: quanto è bombata}
 */
export function consolle(R,o){
 const {nodi,m,lato='sotto',bordo=null,fondo=.14,a=[],r=.008,x:cx=0,conca=0,orlo=.006}=o,L=nodi.length,{p,seg}=smussa(nodi,a.length?a:nodi.map(()=>.03)),larg=i=>{let d=0,k=seg[Math.min(i,seg.length-1)];const A0=nodi[k],B0=nodi[k+1],q=p[i],l=Math.hypot(B0[0]-A0[0],B0[1]-A0[1])||1;d=Math.min(1,Math.hypot(q[0]-A0[0],q[1]-A0[1])/l);return A0[2]+(B0[2]-A0[2])*d}
 const tg=i=>{const q=p[Math.max(0,i-1)],s=p[Math.min(p.length-1,i+1)],l=Math.hypot(s[0]-q[0],s[1]-q[1])||1;return [(s[0]-q[0])/l,(s[1]-q[1])/l]}
 const righe=p.map((q,i)=>{const [ty,tz]=tg(i),n=[tz,-ty],w=larg(i),pt=(x,d)=>[cx+x,q[0]+n[0]*d,q[1]+n[1]*d],K=[pt(-w,-fondo),pt(-w,-r)];for(let k=1;k<=3;k++){const t=k/3*Math.PI/2;K.push(pt(-w+r-r*Math.cos(t),-r+r*Math.sin(t)))}
  if(orlo)K.push(pt(-w+r+orlo,0));for(const u of [-.5,0,.5])K.push(pt((w-r-orlo)*u,conca*(1-u*u*1.6)));if(orlo)K.push(pt(w-r-orlo,0));for(let k=3;k>=1;k--){const t=k/3*Math.PI/2;K.push(pt(w-r+r*Math.cos(t),-r+r*Math.sin(t)))}K.push(pt(w,-r),pt(w,-fondo));return K})
 const nc=righe[0].length;maglia(R,righe,(i,j)=>{if(j<1||j>nc-3)return lato;if(bordo&&(j<5||j>nc-7))return bordo;if(j<2||j>nc-4)return lato;return m[seg[i]]??m[0]})
 // testa e coda chiuse
 for(const e of [0,righe.length-1]){const w=righe[e],c=w[(w.length/2)|0],P=[];for(let j=0;j<w.length-1;j++)e?P.push(...c,...w[j],...w[j+1]):P.push(...c,...w[j+1],...w[j]);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();R.metti(lato,g)}
 /** punto della consolle: u da -1 a 1 di lato, s = numero del nodo (1.5 = a metà fra il secondo e il terzo) */
 const su=(u,s,sp=0)=>{const k=Math.max(0,Math.min(L-2,Math.floor(s))),t=s-k,a0=nodi[k],b0=nodi[k+1],l=Math.hypot(b0[0]-a0[0],b0[1]-a0[1])||1,ty=(b0[0]-a0[0])/l,tz=(b0[1]-a0[1])/l,n=V(0,tz,-ty),w=a0[2]+(b0[2]-a0[2])*t;return base(V(cx+u*w,a0[0]+(b0[0]-a0[0])*t,a0[1]+(b0[1]-a0[1])*t).addScaledVector(n,sp),V(1,0,0),V(0,-ty,-tz))}
 return {su,nodi}
}
/** trave morbida lungo dei punti: a mezza larghezza (di lato), b mezzo spessore */
export function trave(R,m,punti,a,b,{n=22,lati=12,retta=false,quadra=2.6,chiusa=false,fuori=null}={}){
 const cv=retta?null:new T.CatmullRomCurve3(punti.map(p=>V(...p)),chiusa,'centripetal'),P=retta?punti.map(p=>V(...p)):cv.getSpacedPoints(n),righe=[]
 P.forEach((p,i)=>{const t=(P[Math.min(P.length-1,i+1)]).clone().sub(P[Math.max(0,i-1)]).normalize(),o=fuori?V(...fuori):V(0,1,0);if(Math.abs(o.dot(t))>.95)o.set(1,0,0);const u=t.clone().cross(o).normalize(),w=u.clone().cross(t).normalize(),k=i/(P.length-1),ha=typeof a==='function'?a(k):a,hb=typeof b==='function'?b(k):b,r=[];
  for(let j=0;j<=lati;j++){const q=j/lati*Math.PI*2,c=Math.cos(q),s=Math.sin(q),x=Math.sign(c)*Math.abs(c)**(2/quadra)*ha,y=Math.sign(s)*Math.abs(s)**(2/quadra)*hb;r.push(p.clone().addScaledVector(u,x).addScaledVector(w,y).toArray())}righe.push(r)})
 maglia(R,righe,()=>m,true)
}
/** superficie libera: f(u,v) → [x,y,z], u e v da 0 a 1; mat(u,v) per rivestimenti diversi */
export function telo(R,m,f,nu=16,nv=16,rovescia=false){const righe=[];for(let i=0;i<=nu;i++){const r=[];for(let j=0;j<=nv;j++)r.push(f(i/nu,j/nv));righe.push(r)}maglia(R,righe,typeof m==='function'?(i,j)=>m((i+.5)/nu,(j+.5)/nv):()=>m,rovescia)}
// ---- sagome
export const V2=(x,y)=>new T.Vector2(x,y)
/** poligono con gli angoli arrotondati */
export function sagoma(P,r=.004,S=new T.Shape()){const n=P.length;P.forEach((p,i)=>{const a=P[(i+n-1)%n],b=P[(i+1)%n],la=Math.hypot(a[0]-p[0],a[1]-p[1])||1,lb=Math.hypot(b[0]-p[0],b[1]-p[1])||1,q=Array.isArray(r)?r[i]:r,ra=Math.min(q,la*.49),rb=Math.min(q,lb*.49),s=[p[0]+(a[0]-p[0])*ra/la,p[1]+(a[1]-p[1])*ra/la],e=[p[0]+(b[0]-p[0])*rb/lb,p[1]+(b[1]-p[1])*rb/lb];i?S.lineTo(...s):S.moveTo(...s);S.quadraticCurveTo(p[0],p[1],...e)});S.closePath();return S}
export const rett=(w,h)=>[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]]
/** piastra smussata da una sagoma: la faccia davanti sta a z = d */
export function piastra(S,d=.006,b=.0015,seg=3,curve=8){const g=new T.ExtrudeGeometry(S,{depth:Math.max(.0001,d-b),bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelOffset:-b,bevelSegments:seg,curveSegments:curve});return g}
export const lastra=(w,h,d=.006,r=.004,b=.0015)=>piastra(sagoma(rett(w,h),r),d,b)
/** cornice: sagoma piena meno una più piccola */
export function cornice(P,f,d=.006,r=.004,b=.0012){const S=sagoma(P,r),c=P.reduce((s,p)=>[s[0]+p[0]/P.length,s[1]+p[1]/P.length],[0,0]),q=stringi(P,f);void c;S.holes.push(sagoma(q.reverse(),Math.max(.001,r-f*.5),new T.Path()));return piastra(S,d,b,2)}
/** rimpicciolisce un poligono convesso di f metri per lato */
export function stringi(P,f){const n=P.length,ar=P.reduce((s,p,i)=>{const q=P[(i+1)%n];return s+p[0]*q[1]-q[0]*p[1]},0)>0?1:-1,L=P.map((p,i)=>{const q=P[(i+1)%n],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1,nx=-dy/l*ar,ny=dx/l*ar;return [nx,ny,nx*(p[0]+nx*f)+ny*(p[1]+ny*f)]});return P.map((p,i)=>{const a=L[(i+n-1)%n],b=L[i],d=a[0]*b[1]-a[1]*b[0];if(Math.abs(d)<1e-6)return [p[0]+b[0]*f,p[1]+b[1]*f];return [(a[2]*b[1]-b[2]*a[1])/d,(a[0]*b[2]-b[0]*a[2])/d]})}
/** larghezza di un poligono a una certa altezza: [x minima, x massima] */
export function taglio(P,y){let a=1e9,b=-1e9;P.forEach((p,i)=>{const q=P[(i+1)%P.length];if((p[1]-y)*(q[1]-y)<=0&&p[1]!==q[1]){const x=p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1]);a=Math.min(a,x);b=Math.max(b,x)}});return a<b?[a,b]:null}
/** solido di rotazione attorno a z: profilo [[raggio, z],…] */
export function tornito(P,seg=32){const g=new T.LatheGeometry(P.map(p=>V2(Math.max(0,p[0]),p[1])),seg);g.rotateX(Math.PI/2);return g}
/** arco che fa da palpebra agli strumenti: W mezza larghezza, H altezza, e = quanto è squadrato (2 tondo, 6 a scatola), sp spessore, prof profondità, cala = quanto si abbassa verso il parabrezza, avanza = quanto sporge in alto */
export function palpebra(R,m,{x,y,z,W,H,e=2.4,sp=.012,prof=.16,cala=.5,avanza=.02,stringe=1,dentro='plast',n=40,giu=0,inclina=0}){
 const f=(t,w,h)=>{const c=Math.cos(t),s=Math.sin(t);return [Math.sign(c)*Math.abs(c)**(2/e)*w,Math.max(0,Math.abs(s))**(2/e)*h]},righe=[],K=[[0,0,0],[.0,sp*.5,.5],[0,sp,1]]
 // sezioni dal retro (verso il parabrezza) al bordo, poi dentro
 const S=[];for(let k=0;k<=8;k++){const q=k/8;S.push({z:-prof*(1-q),k:cala+(1-cala)*Math.sin(q*Math.PI/2),o:sp,w:stringe+(1-stringe)*q})}S.push({z:sp*.35,k:1,o:sp*.75,w:1},{z:sp*.5,k:1,o:sp*.3,w:1},{z:sp*.35,k:1,o:-sp*.05,w:1},{z:0,k:1,o:-sp*.12,w:1},{z:-prof*.55,k:.93,o:-sp*.2,w:.96});void K
 for(const s of S){const r=[];for(let i=0;i<=n;i++){const t=Math.PI*i/n,[a,b]=f(t,(W+s.o)*s.w,(H+s.o)*s.k),su=Math.sin(t);r.push([x+a,y+b-giu*(1-su),z+s.z+avanza*su*(s.z>-.02?1:Math.max(0,1+s.z/prof))-inclina*b])}righe.push(r)}
 maglia(R,righe,i=>i>=9?i>=12?dentro:m:m,true)
}
