// Aggancia all'auto il suo abitacolo (cabine/monta.js): dentro si vedono l'interno di quel modello e, davanti al parabrezza, il cofano vero.
import * as T from 'three'
import {monta} from './cabine/monta.js'
import {rivesti,sgombra,contieni,buccia,forma,INTERNO} from './cabine/sportelli.js'
/** colore della carrozzeria: quello scelto o il materiale verniciato più grande */
function paintOf(root){let best=null,n=0;root.traverse(o=>{if(!o.isMesh||[].concat(o.material).some(m=>m.userData.role!=='paint'))return;const k=o.geometry.attributes.position.count;if(k>n){n=k;best=o.material}});return best}
/** dietro a ogni ruota: fondo e volta neri, così dal passaruota non si vede l'abitacolo */
let NERO=null
function passaruota(B,[,oy,oz]){const L=B.ruote,sotto=(x,y,z)=>{const h=Math.min(B.basso(x,z)||9,B.alto(x,z)||9);return Math.min(y,h-.045)};NERO??=new T.MeshBasicMaterial({name:'passaruota',color:0x050506,side:T.DoubleSide,fog:true});const p=[],n=18,A=i=>.04+(Math.PI-.08)*i/n;for(const [y,z,r,x,l] of L){const s=l?1:-1,a=s*(x-.012),b=s*(x+.13),c=[a,y-oy,z-oz];for(let i=0;i<n;i++){const [P,Q,U,V]=[[a,i],[a,i+1],[b,i],[b,i+1]].map(([x,j])=>{const Z=z+Math.cos(A(j))*r;return [x,sotto(x,y+Math.sin(A(j))*r,Z)-oy,Z-oz]});p.push(...c,...P,...Q,...P,...U,...Q,...Q,...U,...V)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));const o=new T.Mesh(g,NERO);o.name='passaruota';return o}
/** monta l'abitacolo di quel modello dentro holder. Torna null se per quell'auto non c'è una scheda */
export function graft(car,kind,holder){
 const K=monta(kind,car.paint!=null?new T.Color(car.paint).getHex():paintOf(holder)?.color?.getHex()??0x8a8d92);if(!K)return null
 const {zb,yb}=K.d,frame=new T.Group();frame.name='abitacolo';frame.position.set(0,yb-.82,zb+1.1-K.d.a);frame.visible=false;frame.add(K.gruppo)
 // cofano vero: si vede solo quello che sta davanti al parabrezza; le ruote da dentro non si vedono
 const plane=new T.Plane(),local=new T.Plane(new T.Vector3(0,0,-1),zb+.03),sopra=new T.Plane(),alto=new T.Plane(new T.Vector3(0,-1,-1.7),yb+.06+(zb+.03)*1.7).normalize(),swap=[],cut=new Map(),hood=m=>{if(cut.has(m))return cut.get(m);const c=m.clone();c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;c.clippingPlanes=[plane,sopra];cut.set(m,c);return c}
 const known=new Set(),scan=()=>holder.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||known.has(o))return;let w=o,ruota=false;while(w&&w!==holder){if(w===frame)return;ruota||=/^wheel/i.test(w.name);w=w.parent}known.add(o);const L=[].concat(o.material),intero=K.scheda.interi&&L.some(m=>m.name===K.scheda.interi),clear=ruota||L.some(m=>m.userData.role==='glass'||m.transparent&&m.opacity<.9);swap.push({o,intero,ao:!!o.userData.noAO,day:o.material,in:clear?null:intero?o.material:Array.isArray(o.material)?o.material.map(hood):hood(o.material)})})
 // l'interno del modello lascia il posto a questo abitacolo, che si vede anche da fuori: dai vetri e con lo sportello aperto
 const dove=[0,yb-.82,zb+1.1-K.d.a],vano=o=>{for(let w=o;w&&w!==car.root;w=w.parent)if(w===frame||/^wheel|^sagoma|^door_|^cassone/i.test(w.name)||w.userData.persona)return true;return [].concat(o.material).some(m=>m.userData.role==='glass'||m.transparent&&m.opacity<.9||m.blending===T.AdditiveBlending)}
 const buc=buccia(holder,dove,o=>{for(let w=o;w&&w!==car.root;w=w.parent)if(w===frame||/^wheel|^sagoma|^cassone/i.test(w.name)||w.userData.persona)return true;return INTERNO.test(o.material?.name||'')},yb),aperta=buc.alto(K.d.x,dove[2]+.18)<K.d.hy+dove[1]-.14;car.root.userData.intera?.();sgombra(holder,K.d,dove,vano,buc,aperta,kind);car.root.userData.ritaglia?.();contieni(buc,K.pannelli,dove,yb,aperta,zb,Math.max(.12,K.d.pavimento+dove[1]-.03))
 frame.add(passaruota(buc,dove));scan();holder.add(frame);let live=false,vicino=false,kids=0
 const vista=()=>{const q=n=>car.root.getObjectByName(n)?.userData.rivestito;frame.visible=live||vicino;forma(K.pannelli,live);live?K.mostra(1,1,1):K.mostra(!q('door_l'),!q('door_r'),0)};K.mostra(1,1,0)
 const out={frame,K,eye:[K.eye[0],K.eye[1]+frame.position.y,K.eye[2]+frame.position.z],
  /** dentro: abitacolo e solo il cofano davanti. Negli specchi torna l'auto intera */
  inside(on){if(on)scan();live=on;vista();for(const n of ['door_l','door_r']){const d=car.root.getObjectByName(n);if(d?.userData.fatto)d.visible=!on}for(const q of swap){q.o.userData.noAO=on||q.ao;if(q.in){if(on)q.o.material=q.in;else if(q.o.material===q.in)q.o.material=q.day}else if(on){if(!q.giu){q.giu=true;q.era=q.o.visible}q.o.visible=false}else if(q.giu){q.giu=false;q.o.visible=q.era}}},
  /** da fuori: abitacolo visibile o no */
  fuori(on){if(on!==vicino){vicino=on;if(!live)vista()}},
  /** dietro allo sportello tagliato va il pannello di questo abitacolo */
  riveste(porta,lato){const r=rivesti(car.root,porta,{lato,pannello:K.pannelli,d:K.d,o:K.porta||{},dove,mat:K.mat});vista();return r},
  tick(dark=0){if(live&&(swap.some(q=>q.in?q.o.material!==q.in:q.o.visible||!q.giu)||holder.children.length!==kids)){kids=holder.children.length;for(const q of swap)if(q.in&&q.o.material!==q.in){q.day=q.o.material;q.in=q.intero?q.day:Array.isArray(q.day)?q.day.map(hood):hood(q.day)}out.inside(true)}for(const m of K.notte)m.emissiveIntensity=dark*.05;K.foglio.sera(dark);holder.updateWorldMatrix(true,false);plane.copy(local).applyMatrix4(holder.matrixWorld);sopra.copy(alto).applyMatrix4(holder.matrixWorld)}}
 return out
}
