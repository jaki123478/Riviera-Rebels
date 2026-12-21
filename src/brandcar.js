import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js'
import dracoJs from 'three/examples/jsm/libs/draco/gltf/draco_decoder.js'
// Auto del traffico:
// - BMW: modellata in Blender per questo gioco
// - Porsche 911 Carrera 4S: "(FREE) Porsche 911 Carrera 4S" di Karol Miklas (Sketchfab), CC-BY-SA-4.0
// - Dodge Challenger: dal repository HoanghoDev/3dmodel
import bmwUrl from './assets/cars/bmw.glb'
import porscheUrl from './assets/cars/free_porsche_911_carrera_4s.glb'
import dodgeUrl from './assets/cars/dodge_challenger.glb'

const draco=new DRACOLoader();draco.setDecoderConfig({type:'js'});draco._loadLibrary=()=>Promise.resolve(dracoJs)
const loader=new GLTFLoader().setDRACOLoader(draco)
// lunghezza in metri e rotazione per avere il muso verso -Z
const SPEC={bmw:[bmwUrl,4.7,-Math.PI/2],porsche:[porscheUrl,4.5,0],dodge:[dodgeUrl,5,0]}
const protos={},waiting={}
for(const [k,[url,len,rot]] of Object.entries(SPEC)){
 waiting[k]=[]
 loader.load(url,g=>{
  const s=g.scene;s.rotation.y=rot
  s.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
  // scala e appoggia a terra: lunghezza reale, centrata
  const wrap=new T.Group();wrap.add(s);wrap.updateMatrixWorld(true)
  const b=new T.Box3().setFromObject(s),sz=b.getSize(new T.Vector3())
  const k2=len/Math.max(sz.x,sz.z);s.scale.multiplyScalar(k2);wrap.updateMatrixWorld(true)
  const b2=new T.Box3().setFromObject(s),c=b2.getCenter(new T.Vector3())
  s.position.x-=c.x;s.position.z-=c.z;s.position.y-=b2.min.y
  protos[k]=wrap;waiting[k].splice(0).forEach(f=>f())
 },undefined,e=>console.warn('auto non caricata',k,e))
}

export function brandCar(kind,paint){
 const root=new T.Group()
 const attach=()=>{
  const m=protos[kind].clone(true)
  if(kind==='bmw')m.traverse(o=>{if(o.isMesh&&o.material?.name==='paint'){o.material=o.material.clone();o.material.color.set(paint)}})
  root.add(m)
 }
 protos[kind]?attach():waiting[kind].push(attach)
 return {root,drive(){}}
}
