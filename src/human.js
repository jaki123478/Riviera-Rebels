// Persone realistiche: modelli umani veri (three.js examples: Michelle, Ready Player Me),
// animati con le clip Idle/Walk/Run del modello "Soldier" (usato solo per le animazioni)
import * as T from 'three'
import {glb as loader} from './draco.js'
import {pistol,phone,bag,BARREL} from './handheld.js'
import {ground} from './solid.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import animUrl from './assets/people/soldier.glb'
import womanUrl from './assets/people/Michelle.glb'
import manUrl from './assets/people/readyplayer.me.glb'
// Passanti e agenti: Microsoft Rocketbox (licenza MIT), convertiti con tools/people_convert.py
import business_female_01 from './assets/people/city/business_female_01.glb'
import business_male_02 from './assets/people/city/business_male_02.glb'
import female_adult_01 from './assets/people/city/female_adult_01.glb'
import female_adult_02 from './assets/people/city/female_adult_02.glb'
import female_adult_03 from './assets/people/city/female_adult_03.glb'
import female_adult_05 from './assets/people/city/female_adult_05.glb'
import female_adult_08 from './assets/people/city/female_adult_08.glb'
import female_adult_14 from './assets/people/city/female_adult_14.glb'
import female_adult_17 from './assets/people/city/female_adult_17.glb'
import male_adult_01 from './assets/people/city/male_adult_01.glb'
import male_adult_04 from './assets/people/city/male_adult_04.glb'
import male_adult_06 from './assets/people/city/male_adult_06.glb'
import male_adult_08 from './assets/people/city/male_adult_08.glb'
import male_adult_12 from './assets/people/city/male_adult_12.glb'
import male_adult_14 from './assets/people/city/male_adult_14.glb'
import male_adult_17 from './assets/people/city/male_adult_17.glb'
import police_female_01 from './assets/people/city/police_female_01.glb'
import police_male_01 from './assets/people/city/police_male_01.glb'
import police_male_02 from './assets/people/city/police_male_02.glb'
import police_male_03 from './assets/people/city/police_male_03.glb'
import police_male_06 from './assets/people/city/police_male_06.glb'
import police_male_07 from './assets/people/city/police_male_07.glb'
const CITY={business_female_01,business_male_02,female_adult_01,female_adult_02,female_adult_03,female_adult_05,female_adult_08,female_adult_14,female_adult_17,male_adult_01,male_adult_04,male_adult_06,male_adult_08,male_adult_12,male_adult_14,male_adult_17,police_female_01,police_male_01,police_male_02,police_male_03,police_male_06,police_male_07}
export const civilians=Object.keys(CITY).filter(k=>!/police/.test(k))

const lib={},waiting=[]
let pending=3+Object.keys(CITY).length
const done=()=>{if(--pending===0)waiting.splice(0).forEach(f=>f())}
export const peopleReady=()=>pending===0
const key=n=>n.replace(/^mixamorig:?/,'')
const bonesOf=scene=>{const r={};scene.traverse(o=>{if(o.isBone)r[key(o.name)]??=o});return r}
const wq=o=>o.getWorldQuaternion(new T.Quaternion()),wp=o=>o.getWorldPosition(new T.Vector3())
loader.load(animUrl,g=>{lib.src=g.scene;lib.clips=g.animations.filter(a=>a.name!=='TPose');done()})
for(const [k,u] of [['woman',womanUrl],['man',manUrl],...Object.entries(CITY)])loader.load(u,g=>{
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
 // i personaggi Rocketbox hanno lo stesso scheletro: basta adattare le clip una volta per uomini e una per donne
 const id=CITY[kind]?(/female/.test(kind)?'cityF':'cityM'):kind
 if(cache[id])return cache[id]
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
 return cache[id]=lib.clips.map(c=>{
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
export function human(tint=null,height=1,kind='man',size=tint==null?1024:512){
 const root=new T.Group(),toes=[],tp=new T.Vector3();let mixer=null,acts=null,ready=false,model=null,B=null,stand=.95,weapon=null,cell=null,sack=null
 // style: sit 0..1 seduto (seat = altezza del bacino), aim 0..1 punta la pistola, fall 0..1 a terra, reach 0..1 mano sulla maniglia
 // armed 0/1 pistola in pugno (estrazione dalla fondina), recoil 0..1 rinculo, phone 1 lo guarda, 2 all'orecchio
 const style={sit:0,seat:.42,aim:0,fall:0,reach:0,armed:0,gun:'beretta',recoil:0,phone:0,hands:0,talk:0,bag:0},now={hands:0,talk:0,fall:0,aim:0,draw:0,phone:0,ear:0,y:null}
 const build=()=>{
  const src=lib[kind]||lib.man,m=clone(src.scene)
  const s=1.75*height/src.h;m.scale.setScalar(s);m.position.y=-src.y*s
  if(src===lib.man)m.traverse(o=>{if(o.isMesh&&/Outfit_(Top|Bottom)/.test(o.material?.name||''))o.material=suit(o.material,tint??0x30353f,size)})
  else if(tint!=null)m.traverse(o=>{if(o.isMesh&&!/skin|body|head|eye|teeth|hair/i.test(o.name+(o.material?.name||''))){o.material=o.material.clone();o.material.color=new T.Color(tint).lerp(new T.Color(0xffffff),.45)}})
  model=m;root.add(m)
  // il gioco si aspetta persone rivolte verso -z
  if((src.face??=facing(bonesOf(src.scene)))>0)m.rotation.y=Math.PI
  mixer=new T.AnimationMixer(m);B=bonesOf(m)
  m.traverse(o=>{if(o.isBone&&/(Left|Right)ToeBase$/.test(o.name))toes.push(o)})
  acts=Object.fromEntries(clipsFor(lib[kind]?kind:'man').map(c=>[c.name,mixer.clipAction(c)]))
  for(const a of Object.values(acts)){a.play();a.setEffectiveWeight(0)}
  ready=true
 }
 pending===0?build():waiting.push(build)
 const w={Idle:1,Walk:0,Run:0}
 // gira un osso finché punta verso dir (vettore nel mondo)
 const from=new T.Vector3(),to=new T.Vector3(),q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion()
 function point(bone,child,dir,k){
  const b=B[bone],c=B[child];if(!b||!c||k<=0)return
  b.updateWorldMatrix(true,true);b.getWorldPosition(from);c.getWorldPosition(to).sub(from).normalize()
  q1.setFromUnitVectors(to,from.copy(dir).normalize());q1.slerp(q3.identity(),1-k)
  b.getWorldQuaternion(q2);q1.multiply(q2);b.parent.getWorldQuaternion(q2).invert();b.quaternion.copy(q2.multiply(q1))
 }
 const at=new T.Vector3(),el=new T.Vector3(),mid=new T.Vector3(),fw=new T.Vector3(),FW=new T.Vector3(0,0,-1),inv=new T.Matrix4()
 // mette pistola o telefonino nella mano destra, orientati come il braccio
 function hold(){
  const g=now.draw>.5,p=now.phone>.35&&!g
  if(weapon)weapon.visible=g
  if(cell)cell.visible=p
  if(!g&&!p)return
  if(weapon&&weapon.kind!==style.gun){root.remove(weapon);weapon=null}
  if(g&&!weapon){weapon=pistol(style.gun);if(!weapon)return;root.add(weapon)}
  if(p&&!cell){cell=phone();root.add(cell)}
  root.updateWorldMatrix(true,false);inv.copy(root.matrixWorld).invert()
  B.RightHand.updateWorldMatrix(true,true)
  B.RightHand.getWorldPosition(at).applyMatrix4(inv);B.RightForeArm.getWorldPosition(el).applyMatrix4(inv)
  ;(B.RightHandMiddle1||B.RightHand).getWorldPosition(mid).applyMatrix4(inv)
  fw.copy(at).sub(el).normalize()
  if(g){
   // in mira la canna guarda avanti, altrimenti segue l'avambraccio verso terra
   fw.lerp(el.set(0,style.recoil*.35,-1),now.aim).normalize()
   weapon.quaternion.setFromUnitVectors(FW,fw);weapon.position.copy(at).lerp(mid,.75).addScaledVector(fw,.02);weapon.position.y+=.02*now.aim
  }else{
   cell.position.copy(at).lerp(mid,1.15)
   q1.setFromEuler(new T.Euler(-.55,0,0));q2.setFromEuler(new T.Euler(-.25,-Math.PI/2-.35,0,'YXZ'));cell.quaternion.copy(q1.slerp(q2,now.ear))
   cell.position.z-=.02*(1-now.ear);cell.position.y+=.04
  }
 }
 /** punto della bocca della pistola nel mondo, o null se non è in mano */
 function muzzle(out){return weapon?.visible?weapon.localToWorld(out.set(0,BARREL[weapon.kind][0],-BARREL[weapon.kind][1])):null}
 const V3=(f,u,r)=>new T.Vector3(r,u,-f).applyQuaternion(root.getWorldQuaternion(new T.Quaternion()))
 function pose(x,z,a,walk=0,jump=0,dt=.016){
  // il corpo sale e scende dal marciapiede
  const gy=root.parent?.isScene||root.parent?.parent?.isScene||root.parent?.parent?.parent?.isScene?ground(x,z):0
  now.y=now.y==null||Math.abs(now.y-gy)>.5?gy:now.y+(gy-now.y)*Math.min(1,dt*14)
  root.position.set(x,.012+now.y+(jump||0),z);root.rotation.y=-a
  if(!ready)return
  const sp=Math.abs(walk||0)
  now.draw=T.MathUtils.clamp(now.draw+(style.armed?dt:-dt)/.45,0,1)
  now.phone+=((style.phone?1:0)-now.phone)*Math.min(1,dt*7);now.ear+=((style.phone===2?1:0)-now.ear)*Math.min(1,dt*7)
  const target={Idle:sp<.25?1:0,Walk:sp>=.25&&sp<3?1:0,Run:sp>=3?1:0}
  for(const k in w){w[k]+=(target[k]-w[k])*Math.min(1,dt*7);acts[k]?.setEffectiveWeight(w[k])}
  // passo sincronizzato con la velocità reale: niente piedi che scivolano
  if(acts.Walk)acts.Walk.timeScale=T.MathUtils.clamp(sp/1.4,.5,1.6)
  if(acts.Run)acts.Run.timeScale=T.MathUtils.clamp(sp/5.5,.7,1.5)
  mixer.update(dt)
  now.fall+=(style.fall-now.fall)*Math.min(1,dt*(style.fall>now.fall?9:3));now.aim+=((now.draw>.55?style.aim:0)-now.aim)*Math.min(1,dt*11)
  root.rotation.order='YXZ';root.rotation.x=0
  if(w.Idle>.05&&!style.sit){
   // fermi in piedi rilassati, non in guardia come il soldato
   const k=w.Idle*.75;for(const s of ['Left','Right']){const o=s==='Left'?-.07:.07;point(s+'UpLeg',s+'Leg',V3(.03,-1,o),k);point(s+'Leg',s+'Foot',V3(-.03,-1,0),k);point(s+'Foot',s+'ToeBase',V3(1,-.45,o*3),k)}
  }
  if(style.sit>0)for(const s of ['Left','Right']){const o=s==='Left'?-.12:.12;point(s+'UpLeg',s+'Leg',V3(1,.16,o),style.sit);point(s+'Leg',s+'Foot',V3(.75,-.66,0),style.sit);if(style.wheel){point(s+'Arm',s+'ForeArm',V3(.7,-.75,-o),style.sit);point(s+'ForeArm',s+'Hand',V3(1,.3,-o*1.4),style.sit)}}
  if(style.reach>0){point('LeftArm','LeftForeArm',V3(.8,-.7,-.15),style.reach);point('LeftForeArm','LeftHand',V3(1,-.15,0),style.reach)}
  if(now.draw>0&&now.draw<1){
   // la mano va alla fondina sul fianco destro e risale con l'arma
   const k=Math.sin(Math.PI*now.draw)*(1-now.aim);point('RightArm','RightForeArm',V3(-.45,-.85,.32),k);point('RightForeArm','RightHand',V3(.35,-.9,-.12),k)
  }
  if(now.aim>.01){
   const u=.02+style.recoil*.2
   if(BARREL[style.gun][1]>.3){
    // arma lunga: calcio alla spalla, sinistra sull'astina
    point('RightArm','RightForeArm',V3(.35,-.85,.42),now.aim);point('RightForeArm','RightHand',V3(1,.62+u,-.42),now.aim);point('RightHand','RightHandMiddle1',V3(1,u,-.1),now.aim)
    point('LeftArm','LeftForeArm',V3(.9,-.5,.1),now.aim);point('LeftForeArm','LeftHand',V3(1,.27+u,.5),now.aim)
   }else{
   point('RightArm','RightForeArm',V3(1,.0+style.recoil*.1,.12),now.aim);point('RightForeArm','RightHand',V3(1,u,.02),now.aim);point('RightHand','RightHandMiddle1',V3(1,u,0),now.aim)
   point('LeftArm','LeftForeArm',V3(.85,-.22,.42),now.aim);point('LeftForeArm','LeftHand',V3(1,.1,.72),now.aim)
   }
  }
  now.hands+=((style.hands?1:0)-now.hands)*Math.min(1,dt*9);now.talk+=((style.talk?1:0)-now.talk)*Math.min(1,dt*5)
  if(now.talk>.02){
   // parla gesticolando con la destra
   now.t=(now.t||0)+dt;const k=now.talk*(.6+.4*Math.sin(now.t*1.3)),u=Math.sin(now.t*3.1)*.22
   point('RightArm','RightForeArm',V3(.35,-1,.18),k);point('RightForeArm','RightHand',V3(1,.15+u,-.1+u*.6),k);point('Neck','Head',V3(.06*Math.sin(now.t*4),1,.05*Math.sin(now.t*1.7)),k*.6)
  }
  if(now.hands>.01)for(const s of ['Left','Right']){
   // mani in alto, un po' tremanti
   const o=s==='Left'?-1:1;now.t=(now.t||0)+dt*.5;point(s+'Arm',s+'ForeArm',V3(.25,.25,o*.9),now.hands);point(s+'ForeArm',s+'Hand',V3(.12+.03*Math.sin(now.t*22+o),1,-o*.12),now.hands);point(s+'Hand',s+'HandMiddle1',V3(.1,1,0),now.hands)
  }
  if(sack||style.bag){if(!sack){sack=bag();root.add(sack)}sack.visible=!!style.bag&&!style.sit;const q=B.Spine2||B.Spine1||B.Spine;if(q){q.updateWorldMatrix(true,false);q.getWorldPosition(tp);root.updateWorldMatrix(true,false);root.worldToLocal(tp);sack.position.set(tp.x,tp.y-.1,tp.z+.21)}}
  if(now.phone>.01){
   const e=now.ear,m=(a,b)=>a+(b-a)*e
   point('RightArm','RightForeArm',V3(m(.45,.35),m(-.9,-.75),m(.06,.5)),now.phone);point('RightForeArm','RightHand',V3(m(.8,.12),m(.55,1),m(-.38,-.5)),now.phone);point('Neck','Head',V3(m(.45,.05),1,m(.05,.16)),now.phone)
  }
  hold()
  // piedi sempre appoggiati a terra: misuro la punta del piede più bassa e correggo l'altezza del corpo
  if(now.fall>.01){
   // corpo a terra: ruota sulla schiena e appoggia il bacino
   root.rotation.x=Math.PI/2*now.fall;root.position.y+=.13*now.fall
  }else if(style.sit>0&&B.Hips){
   root.updateWorldMatrix(true,true);B.Hips.getWorldPosition(tp);const h=tp.y-root.getWorldPosition(from).y
   model.position.y+=T.MathUtils.lerp(stand,style.seat,style.sit)-h
  }else if(toes.length&&!jump){
   root.updateMatrixWorld(true);let low=Infinity
   for(const b of toes){b.getWorldPosition(tp);low=Math.min(low,tp.y)}
   model.position.y-=(low-(root.position.y+.035))*Math.min(1,dt*12)
   if(B.Hips){B.Hips.getWorldPosition(tp);stand+=(tp.y-root.position.y-stand)*.2}
  }
 }
 return {root,pose,style,muzzle}
}
