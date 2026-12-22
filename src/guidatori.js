import * as T from 'three'
import {human} from './human.js'
import {STREET,SQUAD} from './people.js'
// Persone sedute al volante delle auto del traffico e delle volanti: posa vera, poi congelata in una mesh leggera
// (busto, braccia e testa: le gambe non si vedono), così decine di auto hanno qualcuno a bordo senza scheletri da animare.
const SEAT=.4,HEAD=1.27
/** auto → [avanti/indietro del sedile, statura, larghezza del sedile rispetto al centro]; negli altri casi si usano i valori medi */
const CAB={cinquecento:[.12,.88,.3],sprinter:[-1.35,1,.5],classeg:[.02,1,.4],audiq7:[.02,1,.42],porsche:[.12,.95,.37],audir8:[-.12,.93,.4],pol_giulietta:[.08,1,.38]}
// altezza del tetto dove l'antenna o il vano di carico ingannano la misura
const ROOF={punto:1.42,logan:1.5,sprinter:2.02,cinquecento:1.31,pol_giulietta:1.46}
const looks={},high={}
function freeze(kind){
 const h=human(null,1,kind);let mesh=null,tries=0
 return ()=>{
  if(mesh)return mesh
  let ok=false;h.root.traverse(o=>{if(o.isSkinnedMesh)ok=true});if(!ok||tries++%6)return null
  Object.assign(h.style,{sit:1,wheel:true,seat:SEAT});for(let i=0;i<12;i++)h.pose(0,0,0,0,0,.1)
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
   for(let i=0;i<src.length;i+=3)if(Math.max(pos[src[i]*3+1],pos[src[i+1]*3+1],pos[src[i+2]*3+1])>SEAT+.13)keep.push(src[i],src[i+1],src[i+2])
   if(!keep.length)return
   const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(pos,3));G.setAttribute('normal',new T.BufferAttribute(nor,3));for(const k of ['uv','uv1'])if(g.attributes[k])G.setAttribute(k,g.attributes[k]);G.setIndex(keep)
   const m=new T.Mesh(G,o.material);m.frustumCulled=true;m.userData.noDent=true;mesh.add(m)
  })
  return mesh
 }
}
/** Posto a sedere dentro un'auto: side −1 guida, 1 passeggero. Restituisce un gruppo che si riempie da solo appena i modelli sono pronti */
export function occupant(car,kind,hw,look,side=-1){
 const seat=new T.Group(),[z,k,w]=CAB[kind]||[.1,1,hw*.42],get=looks[look]??=freeze(look);seat.position.set(side*w,0,z);seat.scale.setScalar(k);car.add(seat);let done=false,wait=0
 seat.userData.fill=()=>{
  if(done||wait-->0)return;wait=8
  const m=get();if(!m)return
  // il sedile segue l'altezza del tetto
  const top=ROOF[kind]??(high[kind]??=(()=>{const q=car.quaternion.clone(),p=car.position.clone();car.quaternion.identity();car.position.set(0,0,0);car.updateMatrixWorld(true);const b=new T.Box3();car.traverse(o=>{if(o.isMesh&&!o.material.transparent)b.expandByObject(o)});car.quaternion.copy(q);car.position.copy(p);return b.max.y})())
  if(!(top>.8)){delete high[kind];return}
  seat.position.y=Math.min(top,2.35)-.1-HEAD*k;seat.add(m.clone());done=true
 }
 return seat
}
export const DRIVERS=STREET.filter((_,i)=>i%3===0).slice(0,5),PATROL=SQUAD.slice(0,4).map(q=>q[0])
