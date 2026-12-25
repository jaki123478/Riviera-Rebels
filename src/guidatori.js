import * as T from 'three'
import {human} from './human.js'
import {STREET,SQUAD} from './people.js'
import {posto} from './posto.js'
// Persone sedute al volante delle auto del traffico e delle volanti: posa vera, poi congelata in una mesh leggera
// (busto, braccia e testa: le gambe non si vedono), così decine di auto hanno qualcuno a bordo senza scheletri da animare.
const SEAT=.4
/** auto → [avanti/indietro del sedile, statura, larghezza del sedile rispetto al centro]; negli altri casi si usano i valori medi */
const CAB={cinquecento:[.12,.88,.3],nuova500:[.08,.98,.34],scuola500:[.08,.98,.34],sprinter:[-1.35,1,.5],classeg:[.02,1,.4],audiq7:[.02,1,.42],porsche:[.12,.95,.37],audir8:[-.12,.93,.4],pol_giulietta:[.08,1,.38],pol_carabinieri:[.08,1,.38]}
const looks={}
function freeze(kind,intero,guida=true,posa={}){
 const h=human(null,1,kind);let mesh=null,tries=0
 return ()=>{
  if(mesh)return mesh
  let ok=false;h.root.traverse(o=>{if(o.isSkinnedMesh)ok=true});if(!ok||tries++%6)return null
  Object.assign(h.style,{sit:1,wheel:guida,seat:SEAT,...posa});for(let i=0;i<12;i++)h.pose(0,0,0,0,0,.1)
  h.root.updateMatrixWorld(true)
  mesh=new T.Group();const inv=h.root.matrixWorld.clone().invert(),p=new T.Vector3(),n=new T.Vector3(),q=new T.Vector3()
  h.root.traverse(o=>{
   if(!o.isSkinnedMesh||!o.visible)return
   o.skeleton.update();const g=o.geometry,P=g.attributes.position,N=g.attributes.normal,M=inv.clone().multiply(o.matrixWorld),c=P.count,pos=new Float32Array(c*3),nor=new Float32Array(c*3)
   const unit=.01/o.getWorldScale(q).x
   for(let i=0;i<c;i++){
    p.fromBufferAttribute(P,i);n.fromBufferAttribute(N,i).multiplyScalar(unit).add(p)
    o.applyBoneTransform(i,p);o.applyBoneTransform(i,n);p.applyMatrix4(M);n.applyMatrix4(M).sub(p).normalize();p.toArray(pos,i*3);n.toArray(nor,i*3)
   }
   const I=g.index,src=I?I.array:Array.from({length:c},(_,i)=>i),keep=[]
   for(let i=0;i<src.length;i+=3)if(intero||Math.max(pos[src[i]*3+1],pos[src[i+1]*3+1],pos[src[i+2]*3+1])>SEAT+.13)keep.push(src[i],src[i+1],src[i+2])
   if(!keep.length)return
   const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(pos,3));G.setAttribute('normal',new T.BufferAttribute(nor,3));for(const k of ['uv','uv1','color'])if(g.attributes[k])G.setAttribute(k,g.attributes[k]);G.setIndex(keep)
   const m=new T.Mesh(G,o.material);m.frustumCulled=true;m.userData.noDent=true;mesh.add(m)
  })
  // il casco non è vestito sulle ossa: si copia com'è messo in testa; la calotta (materiale con la trama) prende il colore
  if(posa.casco){const c=h.root.children.find(o=>o.userData.casco);if(c){c.updateMatrixWorld(true);c.traverse(o=>{if(!o.isMesh)return;const m=new T.Mesh(o.geometry,o.material);m.userData.casco=o.material.map?2:1;m.applyMatrix4(inv.clone().multiply(o.matrixWorld));mesh.add(m)})}}
  return mesh
 }
}
/** persona intera seduta, per le barche: il gruppo si riempie da solo appena il modello è pronto */
export function marinaio(look,guida=true){
 const g=new T.Group(),get=looks[look+'+'+guida]??=freeze(look,true,guida);let fatto=false;g.userData.persona=1
 g.userData.fill=()=>{if(fatto)return;const m=get();if(m){g.add(m.clone());fatto=true}};return g
}
/** passeggero di una giostra, seduto con le mani sulla barra oppure con le braccia in alto */
export function passeggeroSeduto(look,su=false){
 const g=new T.Group(),get=looks[look+'+giostra'+su]??=freeze(look,true,!su,su?{hands:1}:{});let fatto=false;g.userData.persona=1
 g.userData.fill=()=>{if(fatto)return;const m=get();if(m){g.add(m.clone());fatto=true}};return g
}
/** persona seduta tranquilla, mani in grembo: panchine, treno, traghetto, gradinate. y 0 = dove poggiano i piedi, seduta a .4 */
export function seduto(look){
 const g=new T.Group(),k=look+'+riposo',get=looks[k]??=freeze(look,true,false,{sit:0,auto:{giu:1,seat:SEAT+.1,f:-.02,r:0,su:0,km:[.25,.25],piano:[1,1],mani:[[-.12,SEAT+.19,-.3],[.13,SEAT+.19,-.27]],piedi:[[-.13,.1,-.47],[.14,.1,-.42]]}});let fatto=false;g.userData.persona=1
 g.userData.fill=()=>{if(fatto)return;const m=get();if(m){g.add(m.clone());fatto=true}};return g
}
/** pilota di kart già seduto con tuta, guanti e casco nei colori della squadra: P = {seat, z, grips, pegs} nel riferimento del kart */
export function pilotaKart(look,P,tuta=0xb3261f,casco=0xf4f2ea){
 const g=new T.Group(),k=look+'+kart',get=looks[k]??=freeze(look,true,false,{astride:1,casco:1,tuta:1,lean:-.16,seat:P.seat,grip:[.03,2.2,0],grips:P.grips.map(([x,y,z])=>[x,y,z-P.z]),pegs:P.pegs.map(([x,y,z])=>[x,y,z-P.z])});let fatto=false;g.userData.persona=1;g.position.z=P.z
 g.userData.fill=()=>{if(fatto)return true;const m=get();if(!m)return false;const c=m.clone();c.traverse(o=>{if(!o.isMesh)return;if(o.userData.casco){if(o.userData.casco>1)o.material=tinto('c',o.material,casco)}else if(/body/.test(o.material.name)&&!/head/.test(o.material.name))o.material=tinto('t',o.material,tuta)});g.add(c);return fatto=true};return g
}
const tinti=new Map()
/** copia del materiale col colore dato, una sola per colore */
function tinto(tipo,m,colore){const k=tipo+m.uuid+colore;let n=tinti.get(k);if(!n){n=m.clone();n.onBeforeCompile=m.onBeforeCompile;n.customProgramCacheKey=m.customProgramCacheKey;if(tipo==='c')n.map=null;n.color.set(colore);tinti.set(k,n)}return n}
/** persona in sella a un cavallo della giostra: P = {z, seat, grips, peg} nel riferimento della sella */
export function cavaliere(look,P){
 const g=new T.Group(),get=looks[look+'+sella']??=freeze(look,true,false,{astride:1,lean:.06,seat:P.seat,grip:[.03,2.2,0],grips:P.grips.map(([x,y,z])=>[x,y,z-P.z]),peg:[P.peg[0],P.peg[1],P.peg[2]-P.z]});let fatto=false;g.userData.persona=1;g.position.z=P.z
 g.userData.fill=()=>{if(fatto)return;const m=get();if(m){g.add(m.clone());fatto=true}};return g
}
/** Posto a sedere dentro un'auto: side −1 guida, 1 passeggero. Restituisce un gruppo che si riempie da solo appena i modelli sono pronti */
export function occupant(car,kind,hw,look,side=-1){
 const seat=new T.Group(),[z,k,w]=CAB[kind]||[.1,1,hw*.42],get=looks[look]??=freeze(look);seat.userData.persona=1;seat.position.set(side*w,0,z);car.add(seat);let done=false,wait=0
 seat.userData.fill=()=>{
  if(done||car.userData.attesa||wait-->0)return;wait=8
  const m=get();if(!m)return
  // il sedile segue il tetto vero, misurato sopra la testa
  const f=posto(car,'auto-'+kind,w,z,Math.min(.97,k));if(!f)return
  seat.scale.setScalar(f.k);seat.position.set(side*f.x,f.y-SEAT*f.k,f.z);seat.add(m.clone());done=true
 }
 return seat
}
/** sedile di guida per kind di traffico: [x, z, statura] */
export const sedile=(kind,hw)=>{const c=CAB[kind];return c&&[c[2]||hw*.42,c[0],Math.min(.97,c[1])]}
export const DRIVERS=STREET.filter((_,i)=>i%3===0).slice(0,5),PATROL=SQUAD.slice(0,4).map(q=>q[0])
