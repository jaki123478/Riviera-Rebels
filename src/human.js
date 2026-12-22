// Persone realistiche: Microsoft Rocketbox (licenza MIT), convertite con tools/people_convert.py e
// animate con le clip Idle/Walk/Run del modello "Soldier" di three.js (usato solo per le animazioni)
import * as T from 'three'
import {glb as loader} from './draco.js'
import {pistol,phone,bag,bite,BARREL,barbell,dumbbell,wine} from './handheld.js'
import {ground} from './solid.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import animUrl from './assets/people/soldier.glb'
import {HEROES} from './people.js'
const url=(d,n)=>{const m=d==='hero'?require('./assets/people/hero/'+n+'.glb'):require('./assets/people/city/'+n+'.glb');return m.default||m}
const heroes=new Set([...HEROES.m,...HEROES.f].map(h=>h[1]))
// Ogni modello si carica la prima volta che serve
const lib={},waiting={}
let pending=2
export const peopleReady=()=>pending<=0
const key=n=>n.replace(/^mixamorig:?/,'')
const bonesOf=scene=>{const r={};scene.traverse(o=>{if(o.isBone)r[key(o.name)]??=o});return r}
const wq=o=>o.getWorldQuaternion(new T.Quaternion()),wp=o=>o.getWorldPosition(new T.Vector3())
loader.load(animUrl,g=>{lib.src=g.scene;lib.clips=g.animations.filter(a=>a.name!=='TPose');pending--;for(const k in waiting)flush(k)})
const flush=k=>{if(lib.src&&lib[k])waiting[k].splice(0).forEach(f=>f())}
function need(k,f){
 if(lib.src&&lib[k])return f()
 if(waiting[k]){waiting[k].push(f);flush(k);return}
 waiting[k]=[f]
 loader.load(url(heroes.has(k)?'hero':'city',k),g=>{
  g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;if(o.material?.map)o.material.map.anisotropy=4}})
  // altezza misurata dallo scheletro (la bounding box delle mesh skinnate può essere in scala sbagliata)
  g.scene.updateMatrixWorld(true);let foot=Infinity;const p=new T.Vector3()
  g.scene.traverse(o=>{if(o.isBone&&/(Toe|Foot)/.test(o.name)){o.getWorldPosition(p);foot=Math.min(foot,p.y)}})
  const h=1.75;lib[k]={scene:g.scene,h,y:isFinite(foot)?foot-h*.03:0};if(heroes.has(k)&&pending>0)pending--;flush(k)
 },undefined,e=>console.error('persona',k,e))
}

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
 const id=/female/.test(kind)?'cityF':'cityM'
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
// Ricolora la stoffa e lascia com'è la pelle, la camicia bianca e la cravatta. Una texture per colore, condivisa.
const suits={}
function suit(mat,color){
 const id=mat.map?.uuid+'/'+color;if(suits[id])return suits[id]
 const m=mat.clone(),img=mat.map?.image;if(!img)return m
 const c=document.createElement('canvas');c.width=c.height=img.width
 const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,c.width,c.height)
 const d=x.getImageData(0,0,c.width,c.height),a=d.data,k=[color>>16&255,color>>8&255,color&255],S=T.MathUtils.smoothstep
 for(let i=0;i<a.length;i+=4){
  const r=a[i],g=a[i+1],b=a[i+2],l=(r*.3+g*.59+b*.11)/255,hi=Math.max(r,g,b),sat=(hi-Math.min(r,g,b))/(hi||1)
  // pelle: rosso>verde>blu, abbastanza satura e chiara
  const skin=r>g&&g>b?S(sat,.22,.34)*S(l,.2,.32):0,red=r>g*1.7?S(sat,.5,.65):0,white=S(l,.6,.76)*(1-S(sat,.1,.2)),keep=Math.max(skin,red,white),v=.35+l*2.1
  for(let j=0;j<3;j++)a[i+j]=Math.min(255,k[j]*v)*(1-keep)+a[i+j]*keep
 }
 x.putImageData(d,0,0)
 const tx=new T.CanvasTexture(c),o=mat.map;tx.flipY=o.flipY;tx.colorSpace=o.colorSpace;tx.wrapS=o.wrapS;tx.wrapT=o.wrapT;tx.channel=o.channel;tx.anisotropy=4
 m.map=tx;return suits[id]=m
}
// Muscoli: ogni vertice sa quanto deve sporgere e a quale zona appartiene (petto, braccia, gambe), calcolato dai pesi dello scheletro
const SWELL={Shoulder:[0,.034,0],Spine2:[0,.042,0],Spine1:[0,.016,0],Neck:[0,.014,0],Arm:[1,.037,1],ForeArm:[1,.018,1],UpLeg:[2,.04,1],Leg:[2,.022,1]}
const NEXT={Arm:'ForeArm',ForeArm:'Hand',UpLeg:'Leg',Leg:'Foot'}
function swell(mesh){
 const g=mesh.geometry;if(g.attributes.aPush)return
 const P=g.attributes.position,N=g.attributes.normal,J=g.attributes.skinIndex,W=g.attributes.skinWeight,n=P.count,bones=mesh.skeleton.bones.map(b=>key(b.name)),pos=mesh.skeleton.boneInverses.map(m=>new T.Vector3().setFromMatrixPosition(m.clone().invert())),v=new T.Vector3(),bind=mesh.bindMatrix
 // unità del modello: quanti punti fa un metro, misurato tra testa e piede
 const ih=bones.indexOf('Head'),jf=bones.indexOf('LeftFoot'),unit=pos[ih].distanceTo(pos[jf])/1.5/bind.getMaxScaleOnAxis()
 const info=bones.map(b=>{const m=/^(Left|Right)?(.+)$/.exec(b),s=SWELL[m[2]];if(!s)return null;const c=NEXT[m[2]]&&bones.indexOf(m[1]+NEXT[m[2]]);return {s,c:c>=0?c:-1}})
 const sum=new Map(),id=[];for(let i=0;i<n;i++){const k=[P.getX(i),P.getY(i),P.getZ(i)].map(q=>Math.round(q/unit*2000)).join();id.push(k);const a=sum.get(k)||[0,0,0];a[0]+=N.getX(i);a[1]+=N.getY(i);a[2]+=N.getZ(i);sum.set(k,a)}
 const push=new Float32Array(n*3),zone=new Float32Array(n*3)
 for(let i=0;i<n;i++){
  v.fromBufferAttribute(P,i).applyMatrix4(bind);let tot=0
  for(let q=0;q<4;q++){
   const w=W.getComponent(i,q),b=J.getComponent(i,q),f=info[b];if(!f||w<=0)continue
   let k=1;if(f.c>=0){const a=pos[b],e=pos[f.c],l=a.distanceToSquared(e),t=T.MathUtils.clamp(((v.x-a.x)*(e.x-a.x)+(v.y-a.y)*(e.y-a.y)+(v.z-a.z)*(e.z-a.z))/l,0,1);k=.25+.75*Math.pow(Math.sin(Math.PI*(.12+.84*t)),1.2)}
   const amt=w*f.s[1]*k;tot+=amt;zone[i*3+f.s[0]]+=amt
  }
  if(!tot)continue;const a=sum.get(id[i]),l=Math.hypot(...a)||1;for(let c=0;c<3;c++)push[i*3+c]=a[c]/l*unit
 }
 g.setAttribute('aPush',new T.BufferAttribute(push,3));g.setAttribute('aZone',new T.BufferAttribute(zone,3))
}
const used={},DYE=[0x3a4a66,0x6a3b34,0x4a5a42,0x8a7a60,0x55405f,0x2f3336]
/** Una persona fissa (commesso, cliente): chi ricompare in un altro locale ha altri vestiti e un'altra carnagione */
export function resident(kind){const i=used[kind]=(used[kind]??-1)+1;return human(i?DYE[(i*2+kind.length)%DYE.length]:null,1-(i%3)*.018,kind,i?[.86,1,.72][i%3]:1)}
// kind: nome del modello (people.js); tint: colore dei vestiti; height: 1 = statura del modello; tone: carnagione (1 = originale)
export function human(tint=null,height=1,kind='business_male_01',tone=1){
 const root=new T.Group(),toes=[],tp=new T.Vector3();let mixer=null,acts=null,ready=false,model=null,B=null,stand=.95,weapon=null,cell=null,snack=null,sack=null
 // style: sit 0..1 seduto (seat = altezza del bacino), aim 0..1 punta la pistola, fall 0..1 a terra, reach 0..1 mano sulla maniglia
 // armed 0/1 pistola in pugno (estrazione dalla fondina), recoil 0..1 rinculo, phone 1 lo guarda, 2 all'orecchio
 const style={astride:0,sit:0,seat:.42,aim:0,fall:0,reach:0,armed:0,gun:'beretta',recoil:0,phone:0,eat:0,hands:0,talk:0,bag:0,lift:null,k:0},now={hands:0,talk:0,fall:0,aim:0,draw:0,phone:0,ear:0,y:null}
 const build=()=>{
  const src=lib[kind],m=clone(src.scene)
  const s=height;m.scale.setScalar(s);m.position.y=-src.y*s
  if(tint!=null||tone!==1)m.traverse(o=>{if(!o.isMesh)return;const n=o.material.name;if(/body/.test(n)&&tint!=null)o.material=suit(o.material,tint);if(/head/.test(n)&&tone!==1){o.material=o.material.clone();o.material.color.setRGB(tone,tone*.95,tone*.9)}})
  model=m;root.add(m)
  // il gioco si aspetta persone rivolte verso -z
  if((src.face??=facing(bonesOf(src.scene)))>0)m.rotation.y=Math.PI
  mixer=new T.AnimationMixer(m);B=bonesOf(m)
  m.traverse(o=>{if(o.isBone&&/(Left|Right)ToeBase$/.test(o.name))toes.push(o)})
  acts=Object.fromEntries(clipsFor(kind).map(c=>[c.name,mixer.clipAction(c)]))
  for(const a of Object.values(acts)){a.play();a.setEffectiveWeight(0)}
 ready=true;if(bulk)tone3()
 }
 // muscoli: petto, braccia e gambe da 0 a 1
 let bulk=null,iron=null;const mass={value:new T.Vector3()}
 const tone3=()=>model.traverse(o=>{if(!o.isSkinnedMesh||o.userData.big)return;o.userData.big=true;swell(o);const m=o.material=o.material.clone();m.onBeforeCompile=s=>{s.uniforms.uMass=mass;s.vertexShader='attribute vec3 aPush;attribute vec3 aZone;uniform vec3 uMass;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=aPush*dot(aZone,uMass);')};m.customProgramCacheKey=()=>'muscoli'})
 const muscle=(p,b,g)=>{mass.value.set(p,b,g);if(!bulk){bulk=true;if(ready)tone3()}}
 need(kind,build)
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
  if(cell)cell.visible=p&&!style.eat
  if(p&&style.eat&&snack&&snack.kind!==style.eat){root.remove(snack);snack=null}
  if(snack)snack.visible=p&&!!style.eat
  if(!g&&!p)return
  if(weapon&&weapon.kind!==style.gun){root.remove(weapon);weapon=null}
  if(g&&!weapon){weapon=pistol(style.gun);if(!weapon)return;root.add(weapon)}
  if(p&&style.eat&&!snack){snack=style.eat===2?wine():bite();snack.kind=style.eat;root.add(snack)}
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
   if(snack){snack.position.copy(at).lerp(mid,1.1);snack.position.z-=.03;snack.position.y+=.045}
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
  now.phone+=((style.phone||style.eat?1:0)-now.phone)*Math.min(1,dt*7);now.t=(now.t||0)+(style.eat?dt:0);now.ear+=((style.eat?.62+.34*Math.sin(now.t*4):style.phone===2?1:0)-now.ear)*Math.min(1,dt*7)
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
  if(style.sit>0&&style.astride)for(const s of ['Left','Right']){
   // a cavallo della moto: ginocchia sul serbatoio, piedi sulle pedane, busto in avanti e mani sul manubrio
   const o=s==='Left'?-1:1;point(s+'UpLeg',s+'Leg',V3(.92,-.42,o*.34),1);point(s+'Leg',s+'Foot',V3(-.34,-1,-o*.05),1);point(s+'Foot',s+'ToeBase',V3(1,-.3,o*.1),1)
   point(s+'Arm',s+'ForeArm',V3(.8,-.62,o*.34),1);point(s+'ForeArm',s+'Hand',V3(1,-.3,-o*.12),1)
  }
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
  if(iron)for(const o of Object.values(iron))o.visible=false
  if(style.lift){
   const k=style.k,L=style.lift;iron??={}
   if(L==='bench'){
    // sdraiato: gambe piegate coi piedi a terra, bilanciere dal petto a braccia tese
    root.rotation.x=Math.PI/2;root.updateWorldMatrix(true,true)
    for(const s of ['Left','Right']){const o=s==='Left'?-1:1;point(s+'UpLeg',s+'Leg',V3(.1,-1,o*.3),1);point(s+'Leg',s+'Foot',V3(-1,-.12,0),1);point(s+'Foot',s+'ToeBase',V3(-.2,-1,o*.1),1)
     point(s+'Arm',s+'ForeArm',V3(-.25+1.25*k,-.45*(1-k)-.05,o*(1-.6*k)),1);point(s+'ForeArm',s+'Hand',V3(1,-.02,o*(.16-.06*k)),1)}
    point('Neck','Head',V3(.12,1,0),1)
   }else if(L==='curl'){
    for(const s of ['Left','Right']){const o=s==='Left'?-1:1;point(s+'Arm',s+'ForeArm',V3(.1+.12*k,-1,o*.14),1);point(s+'ForeArm',s+'Hand',V3(.2+Math.sin(k*Math.PI)*.8+.25*k,-1+1.85*k,o*(.1-.12*k)),1)}
   }else if(L==='squat'){
    const q=1-k;for(const s of ['Left','Right']){const o=s==='Left'?-1:1;point(s+'UpLeg',s+'Leg',V3(1.15*q+.03,-1+.72*q,o*(.14+.2*q)),1);point(s+'Leg',s+'Foot',V3(-.5*q,-1,o*.02),1);point(s+'Foot',s+'ToeBase',V3(1,-.42,o*.3),1)}
    point('Spine','Spine1',V3(.55*q+.03,1,0),1);point('Neck','Head',V3(.12,1,0),1)
    for(const s of ['Left','Right']){const o=s==='Left'?-1:1;point(s+'Arm',s+'ForeArm',V3(-.35,-.75,o*.75),1);point(s+'ForeArm',s+'Hand',V3(.12,1,o*.28),1)}
   }
   root.updateWorldMatrix(true,true);inv.copy(root.matrixWorld).invert();B.LeftHandMiddle1?.getWorldPosition(at);(B.LeftHandMiddle1||B.LeftHand).getWorldPosition(at).applyMatrix4(inv);(B.RightHandMiddle1||B.RightHand).getWorldPosition(mid).applyMatrix4(inv)
   if(L==='curl'){for(const [n,p] of [['l',at],['r',mid]]){if(!iron[n])root.add(iron[n]=dumbbell());iron[n].visible=true;iron[n].position.copy(p)}}
   else if(L!=='tapis'){if(!iron.b)root.add(iron.b=barbell());iron.b.visible=true;iron.b.position.copy(at).add(mid).multiplyScalar(.5);if(L==='squat')iron.b.position.z=Math.max(iron.b.position.z,.02)}
  }
  hold()
  // piedi sempre appoggiati a terra: misuro la punta del piede più bassa e correggo l'altezza del corpo
  if(now.fall>.01){
   // corpo a terra: ruota sulla schiena e appoggia il bacino
   root.rotation.x=Math.PI/2*now.fall;root.position.y+=.13*now.fall
  }else if(style.lift==='bench'){root.position.y+=style.seat;model.position.y=-lib[kind].y*height}
  else if(style.sit>0&&B.Hips){
   root.updateWorldMatrix(true,true);B.Hips.getWorldPosition(tp);const h=tp.y-root.getWorldPosition(from).y
   model.position.y+=T.MathUtils.lerp(stand,style.seat,style.sit)-h
  }else if(toes.length&&!jump){
   root.updateMatrixWorld(true);let low=Infinity
   for(const b of toes){b.getWorldPosition(tp);low=Math.min(low,tp.y)}
   model.position.y-=(low-(root.position.y+.035))*Math.min(1,dt*12)
   if(B.Hips){B.Hips.getWorldPosition(tp);stand+=(tp.y-root.position.y-stand)*.2}
  }
 }
 return {root,pose,style,muzzle,muscle}
}
