// Aggancia all'auto il suo abitacolo (cabine/monta.js): dentro si vedono l'interno di quel modello e, davanti al parabrezza, il cofano vero.
import * as T from 'three'
import {monta} from './cabine/monta.js'
/** colore della carrozzeria: quello scelto o il materiale verniciato più grande */
function paintOf(root){let best=null,n=0;root.traverse(o=>{if(!o.isMesh||[].concat(o.material).some(m=>m.userData.role!=='paint'))return;const k=o.geometry.attributes.position.count;if(k>n){n=k;best=o.material}});return best}
/** monta l'abitacolo di quel modello dentro holder. Torna null se per quell'auto non c'è una scheda */
export function graft(car,kind,holder){
 const K=monta(kind,car.paint!=null?new T.Color(car.paint).getHex():paintOf(holder)?.color?.getHex()??0x8a8d92);if(!K)return null
 const {zb,yb}=K.d,frame=new T.Group();frame.name='abitacolo';frame.position.set(0,yb-.82,zb+1.1-K.d.a);frame.visible=false;frame.add(K.gruppo)
 // cofano vero: si vede solo quello che sta davanti al parabrezza; le ruote da dentro non si vedono
 const plane=new T.Plane(),local=new T.Plane(new T.Vector3(0,0,-1),zb+.03),sopra=new T.Plane(),alto=new T.Plane(new T.Vector3(0,-1,-1.7),yb+.06+(zb+.03)*1.7).normalize(),swap=[],cut=new Map(),hood=m=>{if(cut.has(m))return cut.get(m);const c=m.clone();c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;c.clippingPlanes=[plane,sopra];cut.set(m,c);return c}
 const known=new Set(),scan=()=>holder.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||known.has(o))return;let w=o,ruota=false;while(w&&w!==holder){if(w===frame)return;ruota||=/^wheel/i.test(w.name);w=w.parent}known.add(o);const L=[].concat(o.material),intero=K.scheda.interi&&L.some(m=>m.name===K.scheda.interi),clear=ruota||L.some(m=>m.userData.role==='glass'||m.transparent&&m.opacity<.9);swap.push({o,intero,ao:!!o.userData.noAO,day:o.material,in:clear?null:intero?o.material:Array.isArray(o.material)?o.material.map(hood):hood(o.material)})})
 scan();holder.add(frame);let live=false,kids=0
 const out={frame,K,eye:[K.eye[0],K.eye[1]+frame.position.y,K.eye[2]+frame.position.z],
  /** dentro: abitacolo e solo il cofano davanti. Negli specchi torna l'auto intera */
  inside(on){if(on)scan();live=on;frame.visible=on;for(const n of ['door_l','door_r']){const d=car.root.getObjectByName(n);if(d?.userData.fatto)d.visible=!on}for(const q of swap){q.o.userData.noAO=on||q.ao;if(q.in){if(on)q.o.material=q.in;else if(q.o.material===q.in)q.o.material=q.day}else if(on){if(!q.giu){q.giu=true;q.era=q.o.visible}q.o.visible=false}else if(q.giu){q.giu=false;q.o.visible=q.era}}},
  tick(dark=0){if(live&&(swap.some(q=>q.in?q.o.material!==q.in:q.o.visible||!q.giu)||holder.children.length!==kids)){kids=holder.children.length;for(const q of swap)if(q.in&&q.o.material!==q.in){q.day=q.o.material;q.in=q.intero?q.day:Array.isArray(q.day)?q.day.map(hood):hood(q.day)}out.inside(true)}for(const m of K.notte)m.emissiveIntensity=dark*.05;K.foglio.sera(dark);holder.updateWorldMatrix(true,false);plane.copy(local).applyMatrix4(holder.matrixWorld);sopra.copy(alto).applyMatrix4(holder.matrixWorld)}}
 return out
}
