import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
// Auto modellate in Blender (BMW berlina, Porsche coupé) per il traffico
import bmwUrl from './assets/cars/bmw.glb'
import porscheUrl from './assets/cars/porsche.glb'

const loader=new GLTFLoader(),protos={},waiting={bmw:[],porsche:[]}
for(const [k,u] of [['bmw',bmwUrl],['porsche',porscheUrl]])loader.load(u,g=>{
 const s=g.scene
 s.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
 // In Blender il muso guarda -X: nel gioco deve guardare -Z
 s.rotation.y=-Math.PI/2
 protos[k]=s;waiting[k].splice(0).forEach(f=>f())
})

export function brandCar(kind,paint){
 const root=new T.Group()
 const attach=()=>{
  const m=protos[kind].clone(true)
  m.traverse(o=>{if(o.isMesh&&o.material?.name==='paint'){o.material=o.material.clone();o.material.color.set(paint)}})
  root.add(m)
 }
 protos[kind]?attach():waiting[kind].push(attach)
 return {root,drive(){}}
}
