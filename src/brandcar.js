import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js'
import {motion} from './realcar.js'
import dracoJs from 'three/examples/jsm/libs/draco/gltf/draco_decoder.js'
// Auto del traffico:
// - BMW: modellata in Blender per questo gioco
// - Porsche 911 Carrera 4S: "(FREE) Porsche 911 Carrera 4S" di Karol Miklas (Sketchfab), CC-BY-SA-4.0
// - Dodge Challenger: dal repository HoanghoDev/3dmodel
import bmwUrl from './assets/cars/bmw.glb'
import porscheUrl from './assets/cars/free_porsche_911_carrera_4s.glb'
import dodgeUrl from './assets/cars/dodge_challenger.glb'
// - LC-GT3: auto originale del progetto LibreCorsa, AGPL-3.0-or-later (vedi CREDITI.md)
import lcUrl from './assets/cars/lc_gt3.glb'

const draco=new DRACOLoader();draco.setDecoderConfig({type:'js'});draco._loadLibrary=()=>Promise.resolve(dracoJs)
const loader=new GLTFLoader().setDRACOLoader(draco)
// lunghezza in metri e rotazione per avere il muso verso -Z
const SPEC={bmw:[bmwUrl,4.7,-Math.PI/2],porsche:[porscheUrl,4.5,Math.PI],dodge:[dodgeUrl,5,Math.PI],gt3:[lcUrl,4.75,Math.PI]}
const protos={},waiting={}
for(const [k,[url,len,rot]] of Object.entries(SPEC)){
 waiting[k]=[]
 loader.load(url,g=>{
  const s=g.scene;s.rotation.y=rot
  // Togli i piani d'ombra piatti e giganti inclusi nei modelli Sketchfab (falserebbero la scala)
  s.updateMatrixWorld(true)
  const meshes=[];s.traverse(o=>{if(o.isMesh)meshes.push(o)})
  const dims=meshes.map(o=>new T.Box3().setFromObject(o).getSize(new T.Vector3()))
  const big=Math.max(...dims.map(d=>Math.max(d.x,d.y,d.z)))
  meshes.forEach((o,i)=>{const v=dims[i].toArray().sort((a,b)=>b-a)
   // piano piatto oppure "tappeto" quadrato grande quanto la scena: non è l'auto
   if(o.material?.name==='Material'||(v[2]<v[0]*.01&&v[0]>big*.6)||(v[0]>big*.9&&v[1]>big*.8))o.removeFromParent()})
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

// LC-GT3 guidabile: stessa interfaccia di realCar(), con ruote che girano e sterzano
export function gt3Car(paint){
 const root=new T.Group(),body=new T.Group(),wheels=[];root.add(body)
 const car={root,gt3:true,drive:motion(body,wheels,-1),lamps:null}
 const attach=()=>{
  const m=protos.gt3.clone(true)
  m.traverse(o=>{
   if(o.isMesh&&o.material.name==='body_paint_primary'){o.material=o.material.clone();o.material.color.set(paint)}
   if(o.isMesh&&o.material.name==='body_paint_accent'){o.material=o.material.clone();o.material.color.set(0x15171c)}
   if(o.isMesh&&o.material.name==='lc_headlight_lens'){o.material=o.material.clone();o.material.emissive.set(0xfff2d6);o.material.emissiveIntensity=car.on?4:0;car.lamps=o.material}
  })
  for(const n of ['wheel_lf','wheel_rf','wheel_lr','wheel_rr']){const w=m.getObjectByName(n);w.rotation.order='YXZ';wheels.push(w)}
  body.add(m)
 }
 protos.gt3?attach():waiting.gt3.push(attach)
 return car
}

export function brandCar(kind,paint){
 const root=new T.Group()
 const attach=()=>{
  const m=protos[kind].clone(true)
  if(kind!=='dodge')m.traverse(o=>{if(o.isMesh&&o.material?.name==='paint'){o.material=o.material.clone();o.material.color.set(paint)}})
  root.add(m)
 }
 protos[kind]?attach():waiting[kind].push(attach)
 return {root,drive(){}}
}
