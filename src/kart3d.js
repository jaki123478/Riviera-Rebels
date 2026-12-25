// Kart da corsa 125: telaio a tubi, carenature, sedile in vetroresina, motore con marmitta, gomme lisce, piantone e volante che gira. Misure del disegno: 1,82 × 1,40 m, passo 1,05. Il muso guarda verso −z.
// Un solo modello per tutti: cambiano i colori della carrozzeria e il numero. Gomme di Qwen (movimenti/pneumatico.js).
import * as T from 'three'
import {RoundedBoxGeometry} from './scatolatonda.js'
import {pneumatico} from './movimenti/pneumatico.js'
const PI=Math.PI,V=(x,y,z)=>new T.Vector3(x,y,z)
/** colori delle squadre: carrozzeria, fascia, casco */
export const SQUADRE=[[0xd8201f,0xf4f2ea,0xf4f2ea],[0x1b5fc4,0xf6c51d,0xf6c51d],[0xf1b70e,0x15171a,0x15171a],[0x149a52,0xf4f2ea,0xd8201f],[0xf26a12,0x17305e,0xf26a12],[0x17191d,0xc9f227,0xc9f227],[0x7a2bb8,0xf4f2ea,0x7a2bb8],[0xe9ecef,0xd8201f,0x1b5fc4],[0x12a6b4,0x15171a,0xf4f2ea],[0xe4488f,0xf4f2ea,0xe4488f],[0x6b1020,0xe0b64a,0xe0b64a],[0x2f3a45,0xf26a12,0xf26a12]]
/** ruote: davanti e dietro, distanza dall'asse di mezzo, posizione, raggio, larghezza */
export const RUOTE={av:{x:.565,z:-.545,r:.132,w:.13},di:{x:.575,z:.5,r:.142,w:.21}}
const STERZO={x:0,y:.545,z:-.165,incl:.98,r:.145}
export function pila(){
 const P=[],N=[],C=[],c=new T.Color()
 const q={add(g,colore,m){const h=g.index?g.toNonIndexed():g.clone();if(m)h.applyMatrix4(m);const p=h.attributes.position.array,n=h.attributes.normal.array;c.set(colore);for(let i=0;i<p.length;i+=3){P.push(p[i],p[i+1],p[i+2]);N.push(n[i],n[i+1],n[i+2]);C.push(c.r,c.g,c.b)}return q},
  box:(x,y,z,w,h,d,k,r=0,rx=0,ry=0,rz=0)=>q.add(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),k,new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z)),
  asta(a,b,r,k,n=8,r1=r){const A=V(...a),d=V(...b).sub(A),l=d.length();return q.add(new T.CylinderGeometry(r1,r,l,n),k,new T.Matrix4().compose(A.addScaledVector(d,.5),new T.Quaternion().setFromUnitVectors(V(0,1,0),d.multiplyScalar(1/l)),V(1,1,1)))},
  tubo(pts,r,k,seg=22,n=7,chiuso=false){return q.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p)),chiuso,'catmullrom',.35),seg,r,n,chiuso),k)},
  geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));return g}}
 return q
}
/** superficie da sezioni: ogni sezione è una fila di punti [x,y,z]; chiude le due estremità */
function pelle(S,k,q){
 const n=S[0].length,P=[],I=[];for(const s of S)for(const p of s)P.push(...p)
 for(let i=0;i<S.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n,c=a+n,d=b+n;I.push(a,b,c,b,d,c)}
 for(const [r,v] of [[0,1],[S.length-1,0]]){const o=P.length/3;let x=0,y=0,z=0;for(const p of S[r]){x+=p[0]/n;y+=p[1]/n;z+=p[2]/n}P.push(x,y,z);for(let j=0;j<n;j++){const a=r*n+j,b=r*n+(j+1)%n;v?I.push(o,b,a):I.push(o,a,b)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();q.add(g,k)
}
const ovale=(cx,cy,rx,ry,n,e=2.6)=>Array.from({length:n},(_,i)=>{const f=i/n*PI*2,c=Math.cos(f),s=Math.sin(f);return [cx+Math.sign(c)*Math.abs(c)**(2/e)*rx,cy+Math.sign(s)*Math.abs(s)**(2/e)*ry]})
const NERO=0x15171a,FERRO=0xb8bec4,TELAIO=0x2a2e33
/** pezzi fermi: meccanica (colori propri) e carrozzeria (rosso = tinta, verde = fascia nelle squadre) */
let base=null
function forme(){
 if(base)return base
 const m=pila(),A=[1,1,1],B=[0,0,0]
 // telaio: due longheroni che si stringono davanti, traverse, archetti
 for(const o of [-1,1]){m.tubo([[o*.15,.085,-.8],[o*.17,.085,-.62],[o*.3,.085,-.36],[o*.33,.085,0],[o*.31,.085,.3],[o*.33,.1,.62],[o*.3,.12,.72]],.016,TELAIO)
  m.tubo([[o*.3,.085,-.32],[o*.5,.09,-.26],[o*.6,.1,-.1],[o*.6,.1,.18],[o*.5,.09,.28],[o*.31,.085,.27]],.011,FERRO)
  m.asta([o*.2,.085,RUOTE.av.z],[o*.44,.1,RUOTE.av.z],.017,TELAIO);m.asta([o*.45,.055,RUOTE.av.z],[o*.43,.185,RUOTE.av.z],.015,FERRO)
  m.asta([o*.07,.12,RUOTE.av.z+.06],[o*.42,.115,RUOTE.av.z+.075],.007,FERRO)
  // pedali: gas a destra, freno a sinistra
  m.tubo([[o*.17,.09,-.6],[o*.2,.16,-.655],[o*.2,.27,-.69],[o*.13,.275,-.69]],.0085,FERRO,14,6);m.box(o*.165,.262,-.694,.085,.055,.012,NERO,.004,-.3)
  m.asta([o*.05,.1,-.3],[o*.02,.44,-.2],.0085,TELAIO)}
 m.asta([-.32,.085,.02],[.32,.085,.02],.015,TELAIO);m.asta([-.31,.085,.34],[.31,.085,.34],.015,TELAIO);m.asta([-.17,.085,-.62],[.17,.085,-.62],.015,TELAIO);m.tubo([[-.15,.085,-.8],[0,.085,-.86],[.15,.085,-.8]],.013,TELAIO)
 m.box(0,.066,-.35,.42,.008,.66,0x8d949b,.003)
 // assale, cuscinetti, corona, disco freno con pinza
 m.asta([-.52,RUOTE.di.r,RUOTE.di.z],[.52,RUOTE.di.r,RUOTE.di.z],.022,FERRO,14);for(const o of [-.28,.28])m.box(o,RUOTE.di.r,RUOTE.di.z,.05,.09,.1,0x70777e,.012)
 m.asta([.2,RUOTE.di.r,RUOTE.di.z],[.206,RUOTE.di.r,RUOTE.di.z],.098,0xc9a23a,26);m.asta([-.19,RUOTE.di.r,RUOTE.di.z],[-.181,RUOTE.di.r,RUOTE.di.z],.092,0x9aa1a8,26);m.box(-.186,.222,.46,.05,.07,.1,0xb3261f,.012)
 // sedile in vetroresina: guscio con fianchi alti e schienale
 {const S=[],G=[[-.13,.13,.0,.13,.03],[-.02,.107,.05,.165,.1],[.1,.1,.18,.178,.165],[.19,.115,.5,.18,.2],[.255,.17,.95,.178,.2],[.295,.26,1.2,.18,.18],[.33,.36,1.27,.186,.15],[.362,.46,1.27,.178,.105],[.385,.53,1.27,.15,.06],[.395,.555,1.27,.12,.035]]
  // ogni sezione: z, y, inclinazione (0 = piano di seduta, 1,57 = dritto), mezza larghezza, altezza dei fianchi
  for(const [z,y,g,w,h] of G){const R=[],n=11,nz=-Math.sin(g),ny=Math.cos(g),pt=(j,sp)=>{const u=(j/n*2-1),x=Math.sign(u)*Math.min(1,Math.abs(u)*1.35),k=Math.max(0,(Math.abs(u)-.42)/.58)**1.7*h+sp;return [x*(w+(sp<0?.011:0)),y+ny*k,z+nz*k]};for(let j=0;j<=n;j++)R.push(pt(j,0));for(let j=n;j>=0;j--)R.push(pt(j,-.012));S.push(R)}pelle(S,0x20242a,m)}
 for(const o of [-1,1])m.asta([o*.2,.23,.24],[o*.3,.14,.42],.009,FERRO)
 // serbatoio tra le gambe, tappo
 m.box(0,.165,-.2,.2,.15,.2,0xd9dbd6,.03);m.asta([0,.24,-.22],[0,.262,-.22],.024,NERO,12)
 // motore a destra: basamento, cilindro alettato, testa, carburatore, marmitta con silenziatore; radiatore a sinistra
 m.box(.36,.17,.28,.16,.15,.2,0x8f979f,.02);for(let i=0;i<7;i++)m.box(.36,.262+i*.017,.24,.135-.003*i,.008,.14,0x5f666d,.002);m.box(.36,.39,.24,.1,.03,.11,0xb3261f,.008);m.asta([.36,.4,.24],[.36,.44,.24],.01,0xf0ede4,8)
 m.asta([.36,.3,.32],[.36,.31,.41],.028,0x2b2f34,12);m.box(.36,.32,.5,.13,.11,.17,NERO,.03);m.box(.445,.17,.3,.03,.13,.15,NERO,.012)
 m.tubo([[.36,.29,.16],[.42,.3,.06],[.5,.3,.05],[.545,.29,.2],[.54,.28,.36]],.03,0x8b7c70,20,10);m.asta([.54,.28,.34],[.53,.27,.58],.052,0x9a9ea2,14,.047);m.asta([.53,.27,.58],[.5,.26,.76],.036,0x4a4f55,12,.036);m.asta([.5,.26,.76],[.495,.258,.8],.014,0x23262a,8)
 m.box(-.4,.31,.2,.045,.3,.2,0x33383e,.01,0,0,.24);for(let i=0;i<9;i++)m.box(-.4-.023+.0006*i,.19+i*.029,.2,.05,.004,.185,0xa8afb6,0,0,0,.24);m.tubo([[-.38,.44,.22],[-.2,.46,.34],[.1,.42,.36],[.32,.38,.28]],.012,NERO,18,6)
 // paraurti posteriore in plastica con due appoggi
 for(const o of [-1,1])m.asta([o*.31,.12,.7],[o*.31,.17,.8],.013,FERRO)
 // carrozzeria: musetto, spoiler, frontalino, fiancate, paraurti dietro (tinta = A, fascia = B)
 const c=pila(),tinta=new T.Color(1,0,0),fascia=new T.Color(0,1,0)
 {const S=[];for(let i=0;i<=14;i++){const x=-.62+i/14*1.24,k=Math.abs(x)/.62,z=-.905+.17*k*k,h=.075-.012*k*k,d=.085-.02*k**4*2;S.push(ovale(0,.135,d,h,12,2.8).map(([a,b])=>[x,b,z+a]))}pelle(S,tinta,c)}
 {const S=[];for(let i=0;i<=8;i++){const t=i/8,z=-.93+t*.36,y=.2+.09*t,w=.19-.04*t,h=.045+.02*Math.sin(t*PI);S.push(ovale(0,y,w,h,14,3).map(([a,b])=>[a,b,z]))}pelle(S,fascia,c)}
 // frontalino porta numero davanti al volante
 {const S=[];for(let i=0;i<=8;i++){const t=i/8,y=.27+t*.3,z=-.5+.2*t+.02*Math.sin(t*PI),w=.12+.035*Math.sin(t*PI*.9);S.push(ovale(0,0,w,.016,12,3.2).map(([a,b])=>[a,y+b*.6,z+b]))}pelle(S,tinta,c)}
 for(const o of [-1,1]){
  const S=[];for(let i=0;i<=16;i++){const t=i/16,z=-.355+t*.66,f=Math.sin(Math.min(1,t*4)*PI/2)*Math.sin(Math.min(1,(1-t)*5)*PI/2),w=.028+.062*f,h=.045+.055*f*(.75+.35*t),y=.15+.045*t;S.push(ovale(o*(.6-.03*(1-f)),y,w,h,14,3).map(([a,b])=>[a,b,z]))}pelle(S,tinta,c)
  c.box(o*.697,.185,-.02,.006,.075,.42,fascia,.002)
 }
 {const S=[];for(let i=0;i<=14;i++){const x=-.66+i/14*1.32,k=Math.abs(x)/.66,z=.85-.1*k**4;S.push(ovale(0,.165,.055,.075-.015*k**6,12,3).map(([a,b])=>[x,b,z+a]))}pelle(S,tinta,c)}
 c.box(0,.17,.908,.5,.08,.006,fascia,.002)
 // volante: corona, razze, mozzo con cruscottino; piantone a parte (gira tutto insieme)
 const v=pila();v.add(new T.TorusGeometry(STERZO.r,.0145,10,34),0x1b1d20);for(const f of [0,PI*2/3,-PI*2/3])v.asta([0,0,0],[Math.sin(f+PI)*STERZO.r,Math.cos(f+PI)*STERZO.r,0],.0085,FERRO,6);v.box(0,.012,.018,.11,.075,.026,NERO,.008);v.box(0,.015,.032,.085,.045,.003,0x9fd6b0,.001);v.asta([0,0,-.02],[0,0,-.34],.0095,FERRO,8)
 // ruota: gomma di Qwen in scala, cerchio, mozzo
 const ruota=q=>{const g=new T.BufferGeometry(),{P,I}=pneumatico(26),w=pila(),k=q.r/.305;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);const h=g.toNonIndexed();h.scale(k,q.w/.2,k);h.rotateZ(PI/2);h.computeVertexNormals();if(volume(h)<0){const p=h.attributes.position;for(let i=0;i<p.count;i+=3)for(const e of ['X','Y','Z']){const a=p['get'+e](i+1);p['set'+e](i+1,p['get'+e](i+2));p['set'+e](i+2,a)}h.computeVertexNormals()}
  w.add(h,0x191a1c);const c=new T.LatheGeometry([[.02,-.3],[.05,-.3],[.054,-.42],[.066,-.47],[.066,.47],[.054,.42],[.05,.24],[.02,.24]].map(([a,b])=>new T.Vector2(a*q.r/.132*1.18,b*q.w)),22);w.add(c,0xd7dadd,new T.Matrix4().makeRotationZ(PI/2));for(let i=0;i<3;i++){const f=i/3*PI*2;w.asta([.24*q.w,Math.cos(f)*.028,Math.sin(f)*.028],[.3*q.w,Math.cos(f)*.028,Math.sin(f)*.028],.007,0x3a3e43,6);w.asta([-.24*q.w,Math.cos(f)*.028,Math.sin(f)*.028],[-.34*q.w,Math.cos(f)*.028,Math.sin(f)*.028],.007,0x3a3e43,6)}
  // un segno chiaro sulla spalla fa vedere che gira
  w.box(.36*q.w,q.r*.83,0,.004,.012,.05,0xf2d13a,0);w.box(-.36*q.w,-q.r*.83,0,.004,.012,.05,0xf2d13a,0);return w.geo()}
 base={mecc:m.geo(),carr:c.geo(),volante:v.geo(),av:ruota(RUOTE.av),di:ruota(RUOTE.di)}
 return base
}
const volume=g=>{const p=g.attributes.position.array;let v=0;for(let i=0;i<p.length;i+=9)v+=p[i]*(p[i+4]*p[i+8]-p[i+5]*p[i+7])-p[i+1]*(p[i+3]*p[i+8]-p[i+5]*p[i+6])+p[i+2]*(p[i+3]*p[i+7]-p[i+4]*p[i+6]);return v}
const tinte=new Map()
/** carrozzeria nei colori della squadra n */
function carrozzeria(n){
 let g=tinte.get(n);if(g)return g
 g=forme().carr.clone();const a=g.attributes.color=g.attributes.color.clone(),[x,y]=SQUADRE[n%SQUADRE.length].map(c=>new T.Color(c));for(let i=0;i<a.count;i++){const c=a.getX(i)>.5?x:y;a.setXYZ(i,c.r,c.g,c.b)}
 tinte.set(n,g);return g
}
let MAT=null;const mat=()=>MAT??={mecc:new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.45}),carr:new T.MeshPhysicalMaterial({vertexColors:true,roughness:.3,metalness:.05,clearcoat:.9,clearcoatRoughness:.12}),gomma:new T.MeshStandardMaterial({vertexColors:true,roughness:.82,metalness:.05})}
const numeri=new Map()
function targa(n){
 let m=numeri.get(n);if(m)return m
 const c=document.createElement('canvas');c.width=128;c.height=128;const g=c.getContext('2d');g.fillStyle='#f5d312';g.fillRect(0,0,128,128);g.strokeStyle='#15171a';g.lineWidth=5;g.strokeRect(5,5,118,118);g.fillStyle='#15171a';g.font='900 86px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(n,64,70)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;numeri.set(n,m=new T.MeshStandardMaterial({map:t,roughness:.45}));return m
}
/**
 * kart nei colori della squadra n: g = gruppo con le ruote a terra, muso a −z.
 * `muovi(giro,sterzo)` gira ruote e volante, `mani()` = dove stanno le mani, PIEDI = dove poggiano i piedi, SEDUTA = [x,y,z] di chi guida
 */
export function kart3d(n=0,numero=n+1){
 const F=forme(),M=mat(),g=new T.Group(),mesh=(geo,m,o=g)=>{const q=new T.Mesh(geo,m);q.castShadow=true;q.receiveShadow=true;o.add(q);return q}
 mesh(F.mecc,M.mecc);const carr=mesh(carrozzeria(n),M.carr)
 const pn=new T.PlaneGeometry(.17,.17),N=(x,y,z,rx,ry)=>{const q=new T.Mesh(pn,targa(numero));q.position.set(x,y,z);q.rotation.set(rx,ry,0,'YXZ');g.add(q);return q},targhe=[N(0,.43,-.428,-.56,PI),N(0,.262,.0,0,0)];targhe[1].position.set(0,.17,.9125);targhe[1].scale.setScalar(.72)
 const sterzo=new T.Group();sterzo.position.set(STERZO.x,STERZO.y,STERZO.z);sterzo.rotation.x=-STERZO.incl;g.add(sterzo);const volante=mesh(F.volante,M.mecc,sterzo)
 const ruote=[];for(const [q,geo] of [[RUOTE.av,F.av],[RUOTE.di,F.di]])for(const o of [-1,1]){const p=new T.Group(),w=mesh(geo,M.gomma,p);p.position.set(o*q.x,q.r,q.z);g.add(p);ruote.push({p,w,av:q===RUOTE.av,r:q.r})}
 let s=0;const e=new T.Vector3()
 return {g,
  muovi(giro,st){s=st;volante.rotation.z=-st*1.35;for(const r of ruote){r.w.rotation.x=-giro/r.r;if(r.av)r.p.rotation.y=-st*.42}},
  /** due punti sul volante, [sinistra,destra] nel sistema del kart */
  mani(){const f=s*1.35;return [-1,1].map(o=>{e.set(Math.cos(-f)*o*STERZO.r,Math.sin(-f)*o*STERZO.r+.02,0).applyEuler(sterzo.rotation);return [STERZO.x+e.x,STERZO.y+e.y,STERZO.z+e.z]})},
  colora(k,num=k+1){carr.geometry=carrozzeria(k);for(const t of targhe)t.material=targa(num)}}
}
export const PIEDI=[[-.165,.2,-.62],[.165,.2,-.62]],SEDUTA=[0,.2,.16]
