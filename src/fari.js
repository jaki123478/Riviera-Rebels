// Luci delle auto: trova dove sono davvero i fanali di ogni modello e ci mette un alone morbido.
// Niente dischi o rettangoli appoggiati sulla carrozzeria: da spente non si vede nulla.
import * as T from 'three'
import {glowMap} from './geo.js'
const FRONT=/head_?lig|headlight|front_lamps|projector|head_lights|day_lights|lc_headlight|^ligths$|^lights?$|^lamps$/i,BACK=/tail|rear_?light|brake_?l|rearlights|back_blink|light_rear|lightbump_rear|lights_red|^lights?$/i
const found={}
let map=null
const mat=(r,g,b)=>new T.SpriteMaterial({map:map??=glowMap(),color:new T.Color(r,g,b),blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,fog:false})
/** Punto medio dei fanali davanti e dietro (x sempre positiva), misurato sui vertici del modello fermo */
function locate(root){
 root.updateMatrixWorld(true)
 const inv=root.matrixWorld.clone().invert(),M=new T.Matrix4(),v=new T.Vector3(),box=new T.Box3(),parts=[]
 root.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||!o.geometry?.attributes.position||o.material?.isMeshBasicMaterial||/wheel|tire|rim|ruota/i.test(o.name+o.parent.name))return;for(let q=o;q&&q!==root;q=q.parent)if(q.userData.seat||q.userData.fill)return;parts.push(o)})
 const each=f=>{for(const o of parts){M.multiplyMatrices(inv,o.matrixWorld);const P=o.geometry.attributes.position,n=[].concat(o.material).map(m=>m.name).join(' ')+' '+o.name;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(M);f(v,n)}}}
 each(p=>box.expandByPoint(p));if(box.isEmpty())return null
 const hw=box.max.x,L=box.max.z-box.min.z,out={}
 for(const [k,s,re] of [['f',-1,FRONT],['r',1,BACK]]){
  const edge=s<0?-box.min.z:box.max.z,yes=[],any=[]
  each((p,n)=>{const z=p.z*s;if(z<edge-L*.17||p.x<hw*.36||p.x>hw*.98||p.y<.42||p.y>1.12)return;(re.test(n)?yes:any).push([p.x,p.y,z])})
  const pick=yes.length>12?yes:any.filter(p=>p[1]>.55&&p[1]<.86&&p[0]>hw*.5&&p[0]<hw*.85);if(!pick.length){out[k]=[hw*.7,.68,s*edge];continue}
  const mid=i=>{const a=pick.map(p=>p[i]).sort((x,y)=>x-y);return a[a.length>>1]},x=mid(0),y=mid(1);let z=-1e9
  for(const p of yes.concat(any))if(Math.hypot(p[0]-x,p[1]-y)<.12)z=Math.max(z,p[2])
  out[k]=[x,y,s*(z>-1e8?z:edge)]
 }
 return out
}
/** Accende un'auto. set({head,tail,brake}): head e tail 0..1, brake vero/falso. at: posizione dei fanali appena il modello è pronto */
export function lamps(root,kind,{front=true}={}){
 const g=new T.Group(),head=mat(1.9,1.75,1.45),tail=mat(1.5,.06,.03),S=[];g.userData.noAO=true;root.add(g);let at=null,tries=0
 const build=()=>{
  if(tries++%10)return;const p=root.position.clone(),q=root.quaternion.clone(),s=root.scale.clone();root.position.set(0,0,0);root.quaternion.identity();root.scale.setScalar(1)
  const l=found[kind]||locate(root);root.position.copy(p);root.quaternion.copy(q);root.scale.copy(s);root.updateMatrixWorld(true);if(!l)return
  found[kind]=at=l
  for(const [k,m] of [['f',head],['r',tail]])for(const o of [-1,1]){if(k==='f'&&!front)continue;const h=new T.Sprite(m);h.userData.noAO=true;h.userData.k=k;h.position.set(o*l[k][0],l[k][1],l[k][2]+(k==='f'?-.05:.04));g.add(h);S.push(h)}
 }
 return {get at(){return at},set({head:h=0,tail:t=0,brake=false}){
  if(!at)build();const r=brake?1:t*.32;head.opacity=h;tail.opacity=r
  for(const q of S){const f=q.userData.k==='f';q.visible=(f?h:r)>.02;q.scale.setScalar(f?.5:brake?.5:.34)}
 }}
}
