// Persone realistiche: modelli umani veri (three.js examples: Michelle, Ready Player Me),
// animati con le clip Idle/Walk/Run dello scheletro Mixamo del modello "Soldier" (usato solo per le animazioni)
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import animUrl from './assets/people/soldier.glb'
import womanUrl from './assets/people/Michelle.glb'
import manUrl from './assets/people/readyplayer.me.glb'

const loader=new GLTFLoader(),lib={},waiting=[]
let pending=3
const done=()=>{if(--pending===0)waiting.splice(0).forEach(f=>f())}
loader.load(animUrl,g=>{lib.clips=g.animations.filter(a=>a.name!=='TPose');lib.rest={};g.scene.traverse(o=>{if(o.isBone)lib.rest[o.name.replace(/^mixamorig:?/,'')]=o.quaternion.clone()});done()})
for(const [k,u] of [['woman',womanUrl],['man',manUrl]])loader.load(u,g=>{
 g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false}})
 const box=new T.Box3().setFromObject(g.scene);lib[k]={scene:g.scene,h:box.max.y-box.min.y||1.75,y:box.min.y};done()
})

// Adatta le clip allo scheletro: niente spostamento delle anche (resta sul posto), nomi ossa con o senza "mixamorig:"
function clipsFor(model){
 // Retarget: q_nuovo = riposo_nuovo · (riposo_soldato⁻¹ · q_animazione), così pose e assi delle ossa combaciano
 const bones={};model.traverse(o=>{if(o.isBone)bones[o.name.replace(/^mixamorig:?/,'')]=o})
 const a=new T.Quaternion(),r=new T.Quaternion()
 return lib.clips.map(c=>{
  const tracks=[]
  for(const t of c.tracks){
   if(!t.name.endsWith('.quaternion'))continue
   const key=t.name.split('.')[0].replace(/^mixamorig:?/,''),b=bones[key],src=lib.rest[key]
   if(!b||!src)continue
   const inv=src.clone().invert(),v=new Float32Array(t.values.length)
   for(let i=0;i<v.length;i+=4){a.fromArray(t.values,i);r.copy(b.quaternion).multiply(inv.clone().multiply(a));r.toArray(v,i)}
   tracks.push(new T.QuaternionKeyframeTrack(b.name+'.quaternion',t.times,v))
  }
  return new T.AnimationClip(c.name,c.duration,tracks)
 })
}
// kind: 'man' | 'woman'; tint: colore leggero sui vestiti; height: 1 = 1.75 m
export function human(tint=null,height=1,kind='man'){
 const root=new T.Group();let mixer=null,acts=null,ready=false
 const build=()=>{
  const src=lib[kind]||lib.man,m=clone(src.scene)
  const s=1.75*height/src.h;m.scale.setScalar(s);m.position.y=-src.y*s
  if(tint!=null)m.traverse(o=>{if(o.isMesh&&!/skin|body|head|eye|teeth|hair/i.test(o.name+(o.material?.name||''))){o.material=o.material.clone();o.material.color=new T.Color(tint).lerp(new T.Color(0xffffff),.45)}})
  root.add(m);mixer=new T.AnimationMixer(m)
  acts=Object.fromEntries(clipsFor(m).map(c=>[c.name,mixer.clipAction(c)]))
  for(const a of Object.values(acts)){a.play();a.setEffectiveWeight(0)}
  ready=true
 }
 pending===0?build():waiting.push(build)
 const w={Idle:1,Walk:0,Run:0}
 function pose(x,z,a,walk=0,jump=0,dt=.016){
  root.position.set(x,.012+(jump||0),z);root.rotation.y=Math.PI-a
  if(!ready)return
  const sp=Math.abs(walk||0)
  const target={Idle:sp<.25?1:0,Walk:sp>=.25&&sp<3?1:0,Run:sp>=3?1:0}
  for(const k in w){w[k]+=(target[k]-w[k])*Math.min(1,dt*7);acts[k]?.setEffectiveWeight(w[k])}
  // passo sincronizzato con la velocità reale: niente piedi che scivolano
  if(acts.Walk)acts.Walk.timeScale=T.MathUtils.clamp(sp/1.4,.5,1.6)
  if(acts.Run)acts.Run.timeScale=T.MathUtils.clamp(sp/5.5,.7,1.5)
  mixer.update(dt)
 }
 return {root,pose}
}
