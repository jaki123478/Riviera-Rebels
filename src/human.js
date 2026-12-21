// Persone realistiche: modelli umani veri (three.js examples: Michelle, Ready Player Me),
// animati con le clip Idle/Walk/Run del modello "Soldier" (usato solo per le animazioni)
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import animUrl from './assets/people/soldier.glb'
import womanUrl from './assets/people/Michelle.glb'
import manUrl from './assets/people/readyplayer.me.glb'

const loader=new GLTFLoader(),lib={},waiting=[]
let pending=3
const done=()=>{if(--pending===0)waiting.splice(0).forEach(f=>f())}
const key=n=>n.replace(/^mixamorig:?/,'')
const bonesOf=scene=>{const r={};scene.traverse(o=>{if(o.isBone)r[key(o.name)]??=o});return r}
const wq=o=>o.getWorldQuaternion(new T.Quaternion()),wp=o=>o.getWorldPosition(new T.Vector3())
loader.load(animUrl,g=>{lib.src=g.scene;lib.clips=g.animations.filter(a=>a.name!=='TPose');done()})
for(const [k,u] of [['woman',womanUrl],['man',manUrl]])loader.load(u,g=>{
 g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false}})
 // altezza misurata dallo scheletro (la bounding box delle mesh skinnate può essere in scala sbagliata)
 g.scene.updateMatrixWorld(true);let top=null,foot=Infinity;const p=new T.Vector3()
 g.scene.traverse(o=>{if(o.isBone){o.getWorldPosition(p);if(/HeadTop_End$/.test(o.name))top=p.y;if(/(Toe|Foot)/.test(o.name))foot=Math.min(foot,p.y)}})
 const h=top!=null&&isFinite(foot)?(top-foot)*1.02:1.75
 lib[k]={scene:g.scene,h,y:isFinite(foot)?foot-h*.03:0};done()
})

// Osso -> figlio che ne indica la direzione: braccia e gambe vanno allineate perché le pose a riposo
// sono diverse (il soldato ha le braccia a T, i civili possono averle abbassate)
const AIM={}
for(const s of ['Left','Right'])Object.assign(AIM,{[s+'Arm']:s+'ForeArm',[s+'ForeArm']:s+'Hand',[s+'Hand']:s+'HandMiddle1',[s+'UpLeg']:s+'Leg',[s+'Leg']:s+'Foot'})
const USED=/^(Hips|Spine\d?|Neck|Head|(Left|Right)(Shoulder|Arm|ForeArm|Hand|UpLeg|Leg|Foot|ToeBase))$/
// verso in cui guarda il modello: dal piede alla punta
const facing=b=>{const d=wp(b.LeftToeBase).sub(wp(b.LeftFoot)).add(wp(b.RightToeBase)).sub(wp(b.RightFoot));return Math.sign(d.z)||1}

// Adatta le clip allo scheletro: per ogni osso applica alla posa a riposo la stessa rotazione (in spazio mondo)
// che l'osso del soldato fa rispetto alla propria posa a riposo. Il corpo resta sul posto.
const cache={}
function clipsFor(kind){
 if(cache[kind])return cache[kind]
 const src=clone(lib.src),dst=clone(lib[kind].scene);src.updateMatrixWorld(true);dst.updateMatrixWorld(true)
 const sb=bonesOf(src),db=bonesOf(dst),names=Object.keys(db).filter(n=>USED.test(n)&&sb[n])
 // giro di 180° se i due modelli guardano in versi opposti
 const turn=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),facing(sb)===facing(db)?0:Math.PI),back=turn.clone().invert()
 const srcInv={},rest={},order=[]
 for(const n of names){
  srcInv[n]=wq(sb[n]).invert();rest[n]=wq(db[n])
  const c=AIM[n]
  if(c&&sb[c]&&db[c]){
   const from=wp(db[c]).sub(wp(db[n])).normalize(),to=wp(sb[c]).sub(wp(sb[n])).normalize().applyQuaternion(turn)
   rest[n].premultiply(new T.Quaternion().setFromUnitVectors(from,to))
  }
 }
 dst.traverse(o=>{if(o.isBone&&names.includes(key(o.name))&&db[key(o.name)]===o)order.push(key(o.name))})
 const mixer=new T.AnimationMixer(src)
 return cache[kind]=lib.clips.map(c=>{
  mixer.stopAllAction();const act=mixer.clipAction(c);act.play()
  const n=Math.max(2,Math.round(c.duration*30)+1),times=new Float32Array(n),val=Object.fromEntries(order.map(k=>[k,new Float32Array(n*4)])),prev={}
  for(let i=0;i<n;i++){
   times[i]=c.duration*i/(n-1);act.time=Math.min(times[i],c.duration-1e-4);mixer.update(0);src.updateMatrixWorld(true)
   for(const k of order){
    const q=wq(sb[k]).multiply(srcInv[k]).premultiply(turn).multiply(back).multiply(rest[k])
    const o=db[k];o.quaternion.copy(wq(o.parent).invert().multiply(q)).normalize()
    if(prev[k]&&prev[k].dot(o.quaternion)<0)o.quaternion.set(-o.quaternion.x,-o.quaternion.y,-o.quaternion.z,-o.quaternion.w)
    ;(prev[k]??=new T.Quaternion()).copy(o.quaternion);o.quaternion.toArray(val[k],i*4)
    o.updateMatrixWorld(true)
   }
  }
  return new T.AnimationClip(c.name,c.duration,order.map(k=>new T.QuaternionKeyframeTrack(db[k].name+'.quaternion',times,val[k])))
 })
}
// Completo da uomo: ricolora la stoffa e lascia bianca la camicia. Una texture per colore, condivisa.
const suits={}
function suit(mat,color,size){
 const id=mat.name+color+size;if(suits[id])return suits[id]
 const m=mat.clone(),img=mat.map?.image;m.color.set(0xffffff)
 if(!img){m.color.set(color);return suits[id]=m}
 const c=document.createElement('canvas');c.width=c.height=Math.min(size,img.width)
 const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,c.width,c.height)
 const d=x.getImageData(0,0,c.width,c.height),a=d.data,k=[color>>16&255,color>>8&255,color&255]
 for(let i=0;i<a.length;i+=4){
  const l=(a[i]*.3+a[i+1]*.59+a[i+2]*.11)/255,sat=(Math.max(a[i],a[i+1],a[i+2])-Math.min(a[i],a[i+1],a[i+2]))/255
  const white=T.MathUtils.smoothstep(l,.62,.78)*(1-T.MathUtils.smoothstep(sat,.1,.2)),v=.3+l*1.1
  for(let j=0;j<3;j++)a[i+j]=Math.min(255,k[j]*v)*(1-white)+a[i+j]*white
 }
 x.putImageData(d,0,0)
 const tx=new T.CanvasTexture(c),o=mat.map;tx.flipY=o.flipY;tx.colorSpace=o.colorSpace;tx.wrapS=o.wrapS;tx.wrapT=o.wrapT;tx.channel=o.channel;tx.anisotropy=4
 m.map=tx;return suits[id]=m
}
// kind: 'man' | 'woman'; tint: colore leggero sui vestiti; height: 1 = 1.75 m
export function human(tint=null,height=1,kind='man'){
 const root=new T.Group(),toes=[],tp=new T.Vector3();let mixer=null,acts=null,ready=false,model=null
 const build=()=>{
  const src=lib[kind]||lib.man,m=clone(src.scene)
  const s=1.75*height/src.h;m.scale.setScalar(s);m.position.y=-src.y*s
  if(src===lib.man)m.traverse(o=>{if(o.isMesh&&/Outfit_(Top|Bottom)/.test(o.material?.name||''))o.material=suit(o.material,tint??0x30353f,tint==null?1024:512)})
  else if(tint!=null)m.traverse(o=>{if(o.isMesh&&!/skin|body|head|eye|teeth|hair/i.test(o.name+(o.material?.name||''))){o.material=o.material.clone();o.material.color=new T.Color(tint).lerp(new T.Color(0xffffff),.45)}})
  model=m;root.add(m)
  // il gioco si aspetta persone rivolte verso -z
  if((src.face??=facing(bonesOf(src.scene)))>0)m.rotation.y=Math.PI
  mixer=new T.AnimationMixer(m)
  m.traverse(o=>{if(o.isBone&&/(Left|Right)ToeBase$/.test(o.name))toes.push(o)})
  acts=Object.fromEntries(clipsFor(lib[kind]?kind:'man').map(c=>[c.name,mixer.clipAction(c)]))
  for(const a of Object.values(acts)){a.play();a.setEffectiveWeight(0)}
  ready=true
 }
 pending===0?build():waiting.push(build)
 const w={Idle:1,Walk:0,Run:0}
 function pose(x,z,a,walk=0,jump=0,dt=.016){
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
