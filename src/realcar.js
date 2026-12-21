import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js'
// Modello: "Ferrari 458 Italia" di vicent091036 (Sketchfab), dagli esempi ufficiali di three.js.
// Uso privato tra amici: non distribuire pubblicamente.
import carUrl from './assets/car.glb'
import aoUrl from './assets/car_ao.png'
import dracoJs from 'three/examples/jsm/libs/draco/gltf/draco_decoder.js'

// Decoder Draco incorporato nel file: il gioco funziona anche offline
const draco=new DRACOLoader()
draco.setDecoderConfig({type:'js'})
draco._loadLibrary=()=>Promise.resolve(dracoJs)
const loader=new GLTFLoader().setDRACOLoader(draco)

let proto=null
const waiting=[]
loader.load(carUrl,g=>{
 proto=g.scene
 proto.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
 // Ombra di contatto morbida sotto l'auto (ambient occlusion precalcolata)
 const ao=new T.Mesh(new T.PlaneGeometry(.655*4,1.3*4),new T.MeshBasicMaterial({map:new T.TextureLoader().load(aoUrl),blending:T.MultiplyBlending,toneMapped:false,transparent:true,premultipliedAlpha:true}))
 ao.rotation.x=-Math.PI/2;ao.renderOrder=2;ao.position.y=.01;proto.add(ao)
 waiting.splice(0).forEach(f=>f())
})

const glass=new T.MeshPhysicalMaterial({color:0xffffff,metalness:.25,roughness:0,transmission:1,thickness:.1})
const rimMat=new T.MeshStandardMaterial({color:0xd8d8d8,metalness:1,roughness:.32})

// Movimento comune: ruote, rollio e beccheggio. dir=-1 se il modello è girato di 180° dentro body
export function motion(body,wheels,dir=1){
 let roll=0,pitch=0,lastV=0,spin=0,steer=0
 return function drive(v,turn,drift,brake,nitro,dt){
  if(dt<=0)return
  const acc=T.MathUtils.clamp((v-lastV)/dt,-14,14);lastV=v // limite: un urto non deve impennare l'auto
  // Raggio ruota 0.34 m: giri realistici; sterzo morbido e ridotto ad alta velocità
  spin=(spin+v*dt/.34)%(Math.PI*2)
  steer+=((turn*.42/(1+Math.abs(v)/25))-steer)*Math.min(1,dt*9)
  wheels.forEach((w,i)=>{w.rotation.x=-spin*dir;w.rotation.y=i<2?-steer:0})
  roll+=((-turn*Math.min(Math.abs(v)/30,1)*.045)-roll)*Math.min(1,dt*6)
  pitch+=((-acc*.0022+(brake?.012:0))-pitch)*Math.min(1,dt*5)
  // muso verso -z: in curva a destra si inclina a sinistra, in frenata il muso scende
  body.rotation.set(-pitch,0,-roll)
 }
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
  const paintMat=new T.MeshPhysicalMaterial({color:paint,metalness:1,roughness:.45,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:1.3})
  m.getObjectByName('body').material=paintMat
  for(const n of ['rim_fl','rim_fr','rim_rr','rim_rl','trim'])m.getObjectByName(n).material=rimMat
  m.getObjectByName('glass').material=glass
  // Ordine YXZ: prima sterza (asse Y), poi gira sul proprio asse (X) senza traballare
  for(const n of ['wheel_fl','wheel_fr','wheel_rl','wheel_rr']){const w=m.getObjectByName(n);w.rotation.order='YXZ';wheels.push(w)}
  body.add(m);body.visible=true
 }
 proto?attach():waiting.push(attach)
 return {root,drive:motion(body,wheels)}
}
