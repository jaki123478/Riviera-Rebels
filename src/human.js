// Persone realistiche: modelli umani veri (three.js examples: Michelle, Ready Player Me),
// animati con le clip Idle/Walk/Run dello scheletro Mixamo del modello "Soldier" (usato solo per le animazioni)
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone,retargetClip} from 'three/addons/utils/SkeletonUtils.js'
import animUrl from './assets/people/soldier.glb'
import womanUrl from './assets/people/Michelle.glb'

const loader=new GLTFLoader(),lib={},waiting=[]
let pending=2
const done=()=>{if(--pending===0)waiting.splice(0).forEach(f=>f())}
function measure(scene){scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false}})
 scene.updateMatrixWorld(true);let top=null,foot=Infinity;const p=new T.Vector3()
 scene.traverse(o=>{if(o.isBone){o.getWorldPosition(p);if(/HeadTop_End$/.test(o.name))top=p.y;if(/(Toe|Foot)/.test(o.name))foot=Math.min(foot,p.y)}})
 const h=top!=null&&isFinite(foot)?(top-foot)*1.02:1.75
 return {scene,h,y:isFinite(foot)?foot-h*.03:0}}
loader.load(animUrl,g=>{g.scene.traverse(o=>{if(o.isSkinnedMesh&&!lib.srcMesh)lib.srcMesh=o});lib.clips=g.animations.filter(a=>a.name!=='TPose');lib.rest={};g.scene.traverse(o=>{if(o.isBone)lib.rest[o.name.replace(/^mixamorig:?/,'')]=o.quaternion.clone()})
 // uomo: modello con animazioni proprie, nessun retarget = niente pose storte
 lib.man=measure(g.scene);lib.man.native=true;done()})
for(const [k,u] of [['woman',womanUrl]])loader.load(u,g=>{
 g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false}})
 // altezza misurata dallo scheletro (la bounding box delle mesh skinnate può essere in scala sbagliata)
 g.scene.updateMatrixWorld(true);let top=null,foot=Infinity;const p=new T.Vector3()
 g.scene.traverse(o=>{if(o.isBone){o.getWorldPosition(p);if(/HeadTop_End$/.test(o.name))top=p.y;if(/(Toe|Foot)/.test(o.name))foot=Math.min(foot,p.y)}})
 const h=top!=null&&isFinite(foot)?(top-foot)*1.02:1.75
 lib[k]={scene:g.scene,h,y:isFinite(foot)?foot-h*.03:0};done()
})

// Adatta le clip allo scheletro: niente spostamento delle anche (resta sul posto), nomi ossa con o senza "mixamorig:"
// Retarget vero (SkeletonUtils.retargetClip): converte le pose in spazio mondo osso per osso,
// così mani, braccia e gambe si muovono come nell'animazione originale anche su scheletri diversi.
const cache={}
function clipsFor(model,kind){
 if(cache[kind])return cache[kind]
 if(lib[kind].native)return cache[kind]=lib.clips.map(c=>{const r=c.clone();r.tracks=r.tracks.filter(t=>!(t.name.endsWith('.position')&&/Hips/.test(t.name)));return r})
 // il retarget modifica le ossa del modello che usa (scala x100 sulle anche = donna gigante):
 // lo faccio su una copia usa e getta, mai su una persona visibile
 const tmp=clone(lib[kind].scene);tmp.updateMatrixWorld(true)
 let mesh=null;tmp.traverse(o=>{if(o.isSkinnedMesh&&!mesh)mesh=o})
 const src=lib.srcMesh
 const srcNames=new Set(src.skeleton.bones.map(b=>b.name))
 const getBoneName=b=>{const n=b.name.replace(/^mixamorig:?/,'');for(const c of ['mixamorig'+n,'mixamorig:'+n,n])if(srcNames.has(c))return c}
 const hip=[...srcNames].find(n=>/Hips$/.test(n))
 cache[kind]=lib.clips.map(c=>{
  const r=retargetClip(mesh,src,c,{getBoneName,hip,fps:30,preserveBonePositions:true,useFirstFramePosition:true})
  r.name=c.name
  // resta sul posto: tolgo lo spostamento orizzontale delle anche
  r.tracks=r.tracks.filter(t=>!t.name.endsWith('.position')||!/Hips/.test(t.name))
  // piedi: le rotazioni del soldato li mettono in punta (scheletri diversi); restano piatti come nella posa base
  r.tracks=r.tracks.filter(t=>!/(Foot|ToeBase)\]/.test(t.name))
  return r
 })
 return cache[kind]
}
// kind: 'man' | 'woman'; tint: colore leggero sui vestiti; height: 1 = 1.75 m
export function human(tint=null,height=1,kind='man'){
 const root=new T.Group(),toes=[],tp=new T.Vector3();let mixer=null,acts=null,ready=false,model=null
 const build=()=>{
  const src=lib[kind]||lib.man,m=clone(src.scene)
  const s=1.75*height/src.h;m.scale.setScalar(s);m.position.y=-src.y*s
  if(tint!=null)m.traverse(o=>{if(o.isMesh&&!/skin|body|head|eye|teeth|hair/i.test(o.name+(o.material?.name||''))){o.material=o.material.clone();o.material.color=new T.Color(tint).lerp(new T.Color(0xffffff),.45)}})
  model=m;root.add(m)
  // le clip retargettate puntano a .bones[...]: il mixer va sulla SkinnedMesh
  let sk=null;m.traverse(o=>{if(o.isSkinnedMesh&&!sk)sk=o});mixer=new T.AnimationMixer(src.native?m:(sk||m))
  m.traverse(o=>{if(o.isBone&&/(Left|Right)ToeBase$/.test(o.name))toes.push(o)})
  acts=Object.fromEntries(clipsFor(m,kind).map(c=>[c.name,mixer.clipAction(c)]))
  for(const a of Object.values(acts)){a.play();a.setEffectiveWeight(0)}
  ready=true
 }
 pending===0?build():waiting.push(build)
 const w={Idle:1,Walk:0,Run:0}
 function pose(x,z,a,walk=0,jump=0,dt=.016){
  // dopo il retarget le anche seguono il soldato, che guarda verso -z: basta -a
  root.position.set(x,.012+(jump||0),z);root.rotation.y=-a
  if(!ready)return
  const sp=Math.abs(walk||0)
  const target={Idle:sp<.25?1:0,Walk:sp>=.25&&sp<3?1:0,Run:sp>=3?1:0}
  for(const k in w){w[k]+=(target[k]-w[k])*Math.min(1,dt*7);acts[k]?.setEffectiveWeight(w[k])}
  // passo sincronizzato con la velocità reale: niente piedi che scivolano
  if(acts.Walk)acts.Walk.timeScale=T.MathUtils.clamp(sp/1.4,.5,1.6)
  if(acts.Run)acts.Run.timeScale=T.MathUtils.clamp(sp/5.5,.7,1.5)
  mixer.update(dt)
  // piedi sempre appoggiati a terra: misuro la punta del piede più bassa e correggo l'altezza del corpo
  if(toes.length&&!jump){
   root.updateMatrixWorld(true);let low=Infinity
   for(const b of toes){b.getWorldPosition(tp);low=Math.min(low,tp.y)}
   model.position.y-=(low-(root.position.y+.035))*Math.min(1,dt*12)
  }
 }
 return {root,pose}
}
