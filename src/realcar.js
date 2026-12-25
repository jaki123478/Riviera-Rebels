import {ombraUnica} from './ombraauto.js'
import * as T from 'three'
import {glb as loader} from './draco.js'
// Modello: "Ferrari 458 Italia" di vicent091036 (Sketchfab), dagli esempi ufficiali di three.js.
// Uso privato tra amici: non distribuire pubblicamente.
import carUrl from './assets/car.glb'
import aoUrl from './assets/car_ao.png'

let proto=null
const waiting=[]
/** la 458 caricata: serve anche come base per gli interni delle altre auto */
export const ferrari=f=>proto?f(proto):waiting.push(()=>f(proto))
loader.load(carUrl,g=>{
 proto=g.scene
 proto.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
 // passaruota, fondo e bordi interni porta erano color chiaro: scuri e opachi anche sul lato interno
 proto.traverse(o=>{if(o.isMesh&&o.name==='interior_dark'){o.material=o.material.clone();o.material.color.set(0x141517);o.material.roughness=.88;o.material.side=T.DoubleSide}})
 splitDoor(proto)
 vehicleFinish(proto,'458','Body_Color');rimBacks(proto)
 proto.traverse(o=>{if(o.isMesh&&/(leather|interior_light|interior_dark|carbon_fibre_trim|trim)_door$/.test(o.name)){o.material=o.material.clone();o.material.side=T.DoubleSide}})
 ombraUnica(proto)
 // Ombra di contatto morbida sotto l'auto (ambient occlusion precalcolata)
 const ao=new T.Mesh(new T.PlaneGeometry(.655*4,1.3*4),new T.MeshBasicMaterial({map:new T.TextureLoader().load(aoUrl),blending:T.MultiplyBlending,toneMapped:false,transparent:true,premultipliedAlpha:true,depthWrite:false}))
 ao.name='contatto';ao.userData.noAO=true
 ao.rotation.x=-Math.PI/2;ao.renderOrder=2;ao.position.y=.035;proto.add(ao)
 waiting.splice(0).forEach(f=>f())
})

import {vehicleFinish,vehiclePaint} from './pbr.js'
import {rimBacks} from './ruote.js'
import {grezzi} from './grezzi.js'

// Movimento comune: ruote, rollio e beccheggio. dir=-1 se il modello è girato di 180° dentro body
export function motion(body,wheels,dir=1){
 let roll=0,pitch=0,rollV=0,pitchV=0,lastV=0,spin=0,steer=0;body.userData.molle=true
 // g = {ax,ay}: accelerazioni vere in m/s² quando si conoscono (auto di chi gioca), altrimenti si stimano
 return function drive(v,turn,drift,brake,nitro,dt,g){
  if(dt<=0)return
  const acc=T.MathUtils.clamp((v-lastV)/dt,-14,14);lastV=v // limite: un urto non deve impennare l'auto
  // Raggio ruota 0.34 m: giri realistici; sterzo morbido e ridotto ad alta velocità
  spin=(spin+v*dt/.34)%(Math.PI*2)
  steer+=((turn*.42/(1+Math.abs(v)/25))-steer)*Math.min(1,dt*9)
  drive.steer=steer
  wheels.forEach((w,i)=>{if(w.rotation.order!=='YXZ')w.rotation.order='YXZ';w.rotation.x=-spin*dir;w.rotation.y=i<2?-steer:0})
  // molle e ammortizzatori: il corpo si appoggia, supera di poco e torna
  const lean=g?-g.ay*.0025:-turn*Math.min(Math.abs(v)/30,1)*.032,dive=T.MathUtils.clamp(g?-g.ax*.00105:-acc*.0009+(brake?.003:0),-.011,.016),h=Math.min(dt,.033)
  rollV+=((lean-roll)*95-rollV*15)*h;roll+=rollV*h;pitchV+=((dive-pitch)*120-pitchV*18)*h;pitch+=pitchV*h
  roll=T.MathUtils.clamp(roll,-.05,.05);pitch=T.MathUtils.clamp(pitch,-.018,.022)
  // muso verso -z: in curva a destra si inclina a sinistra, in frenata il muso scende
  body.rotation.set(-pitch,0,-roll)
 }
}

// Stacca la portiera sinistra dalla Ferrari: ogni pezzo del modello interamente contenuto nel vano porta
// (pannello, specchietto, pelle, maniglia) passa a un gruppo incernierato davanti
const DOOR=[-1.2,.2,-.78,-.6,1.02,.62]
function splitDoor(scene){
 scene.updateMatrixWorld(true)
 const inv=scene.matrixWorld.clone().invert(),door=new T.Group(),hinge=new T.Vector3(-.9,0,-.7),list=[]
 door.name='door_l';door.position.copy(hinge)
 scene.traverse(o=>{if(o.isMesh&&!/wheel|tire|rim|brake|centre|nuts|steering|carpet/.test(o.name)&&!/^wheel/.test(o.parent.name))list.push(o)})
 for(const o of list){
  const g=o.geometry,P=g.attributes.position,I=g.index;if(!I)continue
  const M=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld),n=P.count,up=new Int32Array(n).map((_,i)=>i),find=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i}
  // vertici coincidenti (cuciture) e triangoli uniscono i pezzi
  const seen=new Map(),v=new T.Vector3(),pos=new Float32Array(n*3)
  for(let i=0;i<n;i++){v.fromBufferAttribute(P,i).applyMatrix4(M).toArray(pos,i*3);const k=Math.round(v.x*2e4)+'_'+Math.round(v.y*2e4)+'_'+Math.round(v.z*2e4),j=seen.get(k);if(j==null)seen.set(k,i);else up[find(i)]=find(j)}
  for(let i=0;i<I.count;i+=3){const a=find(I.getX(i));up[find(I.getX(i+1))]=a;up[find(I.getX(i+2))]=a}
  const box=new Map()
  for(let i=0;i<n;i++){const r=find(i);let b=box.get(r);if(!b)box.set(r,b=[1e9,1e9,1e9,-1e9,-1e9,-1e9]);for(let c=0;c<3;c++){b[c]=Math.min(b[c],pos[i*3+c]);b[c+3]=Math.max(b[c+3],pos[i*3+c])}}
  const isDoor=b=>b[0]>DOOR[0]&&b[1]>DOOR[1]&&b[2]>DOOR[2]&&b[3]<DOOR[3]&&b[4]<DOOR[4]&&b[5]<DOOR[5]&&b[2]<.55&&(o.name!=='interior_light'||b[3]<-.65&&!(b[1]>.75&&b[5]<-.54))
  const yes=[],no=[]
  for(let i=0;i<I.count;i+=3)(isDoor(box.get(find(I.getX(i))))?yes:no).push(I.getX(i),I.getX(i+1),I.getX(i+2))
  if(!yes.length)continue
  const a=g.clone(),b=g.clone();a.setIndex(yes);b.setIndex(no);o.geometry=b
  const m=new T.Mesh(a,o.material);m.name=o.name+'_door';m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow
  m.applyMatrix4(new T.Matrix4().makeTranslation(-hinge.x,-hinge.y,-hinge.z).multiply(M));door.add(m)
  if(o.name==='body'){
   const back=new T.Mesh(a,new T.MeshStandardMaterial({color:0x131518,roughness:.78,metalness:.12,side:T.BackSide}))
   back.name='body_door_back';back.receiveShadow=true;back.castShadow=false
   back.position.copy(m.position);back.quaternion.copy(m.quaternion);back.scale.copy(m.scale)
   door.add(back)
  }
 }
 scene.add(door)
}

// Stessa interfaccia di coupe(): {root, drive}
export function realCar(paint,fallback){
 const root=new T.Group(),body=new T.Group()
 root.add(body)
 // Nessuna auto provvisoria: la carrozzeria resta nascosta finché il modello vero non è pronto
 body.visible=false
 const wheels=[]
 const attach=()=>{
  const m=proto.clone(true)
  m.traverse(o=>{if(o.isMesh&&o.material.name==='Body_Color'){grezzi.set(o,o.material);o.material=vehiclePaint(o.material,paint)}})
  car.door=m.getObjectByName('door_l')
  // Ordine YXZ: prima sterza (asse Y), poi gira sul proprio asse (X) senza traballare
  for(const n of ['wheel_fl','wheel_fr','wheel_rl','wheel_rr']){const w=m.getObjectByName(n);w.rotation.order='YXZ';wheels.push(w)}
  // l'ombra di contatto resta stesa sull'asfalto: se segue la carrozzeria, in frenata e in curva si stacca e fa una striscia nera
  const c=m.getObjectByName('contatto');if(c)root.add(c)
  body.add(m);body.visible=true
 }
 const car={root,drive:motion(body,wheels),door:null}
 proto?attach():waiting.push(attach)
 return car
}
