// Cartelli stradali: una sola immagine per tutti (segnali e pannelli), una forma per i cartelli e una per i pali. Leggeri: due facce a cartello.
// Segnali disegnati dai modelli piccoli (disegnicartelli.js), pannelli di direzione e portali di ChatGPT Astra (pannelli.js, portali.js).
import * as T from 'three'
import * as D from './disegnicartelli.js'
import {pannello,rotatoriaPreavviso} from './pannelli.js'
import {portale} from './portali.js'
import {texture} from './geo.js'
import {std} from './landkit.js'
import {cityGlow} from './light.js'
import {LOTS} from './distributori.js'
import {cartelli} from './cartelli.js'
const W=1536,H=2048,S=256,PW=384,PH=192
const NOMI=Object.keys(D),chiave=p=>JSON.stringify(p)
/** cartello dei servizi vicini all'incrocio: ospedale o distributore */
function servizio(x,z){let m=105,o=null;for(const l of LOTS){const k=l.kind==='ospedale'?'ospedale':!l.kind?'benzina':null,d=Math.hypot(l.u-x,l.z-z);if(k&&d<m){m=d;o=k}}return o}
/** città = [{x,z,a,tipi}] dagli incroci (world.js). Restituisce l'aggiornamento per fotogramma */
export function segnali(group,citta){
 const {segni,portali}=cartelli(),L=[...citta.map(q=>{const t=q.tipi.length?[...q.tipi]:['attraversamento'];if(t[0]==='diritto'){const s=servizio(q.x,q.z);t.push(s||'attraversamento')}return {...q,y:.21,t:.21,tipi:t}}),...segni]
 // celle dell'immagine: prima i segnali, sotto i pannelli
 const pannelli=new Map();for(const q of L)if(q.p)pannelli.set(chiave(q.p),q.p);for(const q of portali)for(const p of q.p)pannelli.set(chiave(p),p)
 const righe=Math.ceil(NOMI.length/6)*S,cella=new Map();NOMI.forEach((n,i)=>cella.set(n,[i%6*S,Math.floor(i/6)*S,S,S]));[...pannelli.keys()].forEach((k,i)=>cella.set(k,[i%4*PW,righe+Math.floor(i/4)*PH,PW,PH]))
 const mappa=texture(W,H,c=>{
  for(const n of NOMI){const [x,y]=cella.get(n);c.save();c.beginPath();c.rect(x,y,S,S);c.clip();c.translate(x,y);D[n](c);c.restore()}
  for(const [k,p] of pannelli){const [x,y]=cella.get(k);c.save();c.beginPath();c.rect(x,y,PW,PH);c.clip();(p.giro?rotatoriaPreavviso:pannello)(c,x+2,y+2,PW-4,PH-4,p);c.restore()}
 });mappa.anisotropy=8
 const P=[],N=[],U=[],pali=[]
 /** rettangolo rivolto verso chi arriva con direzione a */
 const faccia=(k,x,y,z,a,w,h,avanti=.06,specchio=false)=>{const [cx,cy,cw,ch]=cella.get(k),r=[Math.cos(a),Math.sin(a)],n=[-Math.sin(a),Math.cos(a)],m=1.5;let u0=(cx+m)/W,u1=(cx+cw-m)/W;const v0=1-(cy+ch-m)/H,v1=1-(cy+m)/H;if(specchio)[u0,u1]=[u1,u0]
  for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){P.push(x+r[0]*w/2*i+n[0]*avanti,y+h/2*j,z+r[1]*w/2*i+n[1]*avanti);N.push(n[0],0,n[1]);U.push(i<0?u0:u1,j<0?v0:v1)}}
 for(const q of L){
  const giu=Math.min(q.t,q.y)-.25,base=Math.max(q.y,q.t)
  if(q.p){const y=base+1.55+q.h/2;faccia(chiave(q.p),q.x,y,q.z,q.a,q.w,q.h);for(const s of [-1,1])pali.push([q.x+Math.cos(q.a)*q.w*.34*s,giu,q.z+Math.sin(q.a)*q.w*.34*s,y+q.h/2-.05-giu]);continue}
  const d=q.bassa?.75:q.x<-884?.92:.72,alto=base+(q.bassa?1.35:3.05);q.tipi.forEach((n,i)=>faccia(n,q.x,alto-i*(d+.04),q.z,q.a,d,d,.06,q.specchio));pali.push([q.x,giu,q.z,alto+d*.42-giu])
 }
 const cav=new T.Matrix4(),ferro=std({vertexColors:true,roughness:.5,metalness:.35,side:T.DoubleSide})
 if(portali.length){const g=portale(16,6.1),i=new T.InstancedMesh(g,ferro,portali.length);portali.forEach((q,k)=>{cav.makeRotationY(-q.a).setPosition(q.x,q.y-.05,q.z);i.setMatrixAt(k,cav);q.p.forEach((p,j)=>faccia(chiave(p),q.x+Math.cos(q.a)*3.35*(j?1:-1),q.y+7.62,q.z+Math.sin(q.a)*3.35*(j?1:-1),q.a,5.2,2.6,.52))});i.castShadow=true;i.computeBoundingSphere();group.add(i)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 const m=std({map:mappa,emissiveMap:mappa,emissive:0xffffff,emissiveIntensity:0,alphaTest:.5,roughness:.45,side:T.DoubleSide})
 // il retro è lamiera grigia
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <alphatest_fragment>','#include <alphatest_fragment>\nif(!gl_FrontFacing)diffuseColor.rgb=vec3(.33,.35,.36);').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(!gl_FrontFacing)totalEmissiveRadiance=vec3(0.);')}
 const lastre=new T.Mesh(g,m);lastre.castShadow=true;group.add(lastre)
 const tubo=new T.CylinderGeometry(.036,.036,1,7,1,true).translate(0,.5,0),palo=new T.InstancedMesh(tubo,std({color:0x8b9396,roughness:.45,metalness:.6}),pali.length),o=new T.Object3D();pali.forEach(([x,y,z,h],i)=>{o.position.set(x,y,z);o.scale.set(1,h,1);o.updateMatrix();palo.setMatrixAt(i,o.matrix)});palo.castShadow=true;palo.computeBoundingSphere();group.add(palo)
 // di notte la pellicola riflette i fari
 return ()=>{m.emissiveIntensity=Math.max(0,cityGlow.value-.35)*.3}
}
