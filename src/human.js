// Persone realistiche: Microsoft Rocketbox (licenza MIT), convertite con tools/people_convert.py e
// animate con le clip Idle/Walk/Run del modello "Soldier" di three.js (usato solo per le animazioni)
import * as T from 'three'
import {helmet} from './helmet.js'
import {glb as loader} from './draco.js'
import {bought} from './mani.js'
import {pistol,phone,bag,bite,BARREL,barbell,dumbbell,wine} from './handheld.js'
import {ground} from './solid.js'
import {gait} from './passo.js'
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
/** I modelli arrivano con le dita rigide: aggiunge due falangi per mano e ci sposta la pelle oltre le nocche */
function fingers(scene){
 scene.updateMatrixWorld(true);const done=new Set()
 scene.traverse(o=>{
  if(!o.isSkinnedMesh)return
  const k=o.skeleton,g=o.geometry,W=g.attributes.skinWeight,J=g.attributes.skinIndex,P=g.attributes.position;if(done.has(g))return;done.add(g)
  const names=()=>k.bones.map(b=>key(b.name)),w=new Float32Array(W.count*4),j=new Uint16Array(W.count*4);for(let i=0;i<W.count;i++)for(let c=0;c<4;c++){w[i*4+c]=W.getComponent(i,c);j[i*4+c]=J.getComponent(i,c)}
  for(const s of ['Left','Right']){
   const n=names(),h=n.indexOf(s+'Hand'),m=n.indexOf(s+'HandMiddle1');if(h<0||m<0)continue
   const H=k.boneInverses[h].clone().invert(),M=k.boneInverses[m].clone().invert(),a=new T.Vector3().setFromMatrixPosition(H),b=new T.Vector3().setFromMatrixPosition(M),d=b.clone().sub(a),l=d.length();d.normalize()
   let last=k.bones[m],at=M,two=n.indexOf(s+'HandMiddle2')
   if(two<0)for(const [name,u] of [['Middle2',.44],['Middle3',.36]]){
    const q=new T.Bone();q.name=s+'Hand'+name;const G=at.clone().premultiply(new T.Matrix4().makeTranslation(d.x*l*u,d.y*l*u,d.z*l*u));q.applyMatrix4(at.clone().invert().multiply(G));last.add(q);k.bones.push(q);k.boneInverses.push(G.clone().invert());if(name==='Middle2')two=k.bones.length-1;last=q;at=G
   }
   const v=new T.Vector3(),st=T.MathUtils.smoothstep,off=i=>{v.fromBufferAttribute(P,i).applyMatrix4(o.bindMatrix).sub(a);const u=v.dot(d)/l;v.addScaledVector(d,-u*l).divideScalar(l);return u}
   // il pollice resta alla mano: è la parte che sporge di lato sotto le nocche
   const thumb=new T.Vector3();for(let i=0;i<P.count;i++)if(j[i*4]===h&&w[i*4]>.3){const u=off(i);if(u>.55&&u<1.1&&v.length()>.64)thumb.add(v)}
   thumb.normalize()
   for(let i=0;i<P.count;i++){
    let c=-1;for(let q=0;q<4;q++)if(j[i*4+q]===h&&w[i*4+q]>.3)c=q
    if(c<0)continue
    const u=off(i),x=w[i*4+c],t1=st(u,.86,1.08)*(u<1.24?1-st(v.dot(thumb),.38,.5):1),t2=st(u,1.34,1.52);if(t1<=0)continue
    const free=[0,1,2,3].filter(q=>q!==c&&w[i*4+q]<.02);if(free.length<2)continue
    w[i*4+c]=x*(1-t1);j[i*4+free[0]]=m;w[i*4+free[0]]=x*t1*(1-t2);j[i*4+free[1]]=two;w[i*4+free[1]]=x*t1*t2
   }
  }
  g.setAttribute('skinWeight',new T.BufferAttribute(w,4));g.setAttribute('skinIndex',new T.BufferAttribute(j,4));k.init?.()
 })
}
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
  fingers(g.scene)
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
 const mixer=new T.AnimationMixer(src),own=gait(db,order,facing(db),/female/.test(kind)),mine=new Set(own.map(c=>c.name))
 return cache[id]=own.concat(lib.clips.filter(c=>!mine.has(c.name)).map(c=>{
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
 }))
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
const wX=new T.Vector3(),wY=new T.Vector3(),wZ=new T.Vector3(),wM=new T.Matrix4()
/** dorso della mano nel riferimento dell'osso: nella posa di partenza guarda in alto */
function V3up(bone,model){
 let q=null;model.traverse(o=>{if(q||!o.isSkinnedMesh)return;const i=o.skeleton.bones.indexOf(bone);if(i>=0)q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().extractRotation(o.skeleton.boneInverses[i].clone().invert()))})
 return new T.Vector3(0,1,0).applyQuaternion((q||new T.Quaternion()).invert())
}
export function human(tint=null,height=1,kind='business_male_01',tone=1){
 const root=new T.Group(),toes=[],tp=new T.Vector3();let placed=false,mixer=null,acts=null,ready=false,model=null,B=null,stand=.95,weapon=null,cell=null,snack=null,sack=null,wrist=null,handUp=null
 // style: sit 0..1 seduto (seat = altezza del bacino), aim 0..1 punta la pistola, fall 0..1 a terra, reach 0..1 mano sulla maniglia
 // armed 0/1 pistola in pugno (estrazione dalla fondina), recoil 0..1 rinculo, phone 1 lo guarda, 2 all'orecchio
 const style={casco:0,tuta:0,astride:0,lean:0,sit:0,seat:.42,aim:0,fall:0,reach:0,armed:0,grip:null,peg:null,gun:'beretta',recoil:0,pitch:0,reload:0,rise:0,swing:0,swingLeft:false,hit:0,hitZ:null,hitA:0,lame:0,hold:0,fallDir:1,twist:0,back:0,phone:0,eat:0,hands:0,talk:0,bag:0,lift:null,k:0},now={clutch:0,drop:0,dir:1,twist:0,ready:0,load:0,hands:0,talk:0,fall:0,aim:0,draw:0,phone:0,ear:0,y:null}
 const capRest=new T.Quaternion(),capQ=new T.Quaternion(),capR=new T.Quaternion(),capV=new T.Vector3()
 const build=()=>{
  const src=lib[kind],m=clone(src.scene)
  const s=height;m.scale.setScalar(s);m.position.y=-src.y*s
  if(tint!=null||tone!==1)m.traverse(o=>{if(!o.isMesh)return;const n=o.material.name;if(/body/.test(n)&&tint!=null)o.material=suit(o.material,tint);if(/head/.test(n)&&tone!==1){o.material=o.material.clone();o.material.color.setRGB(tone,tone*.95,tone*.9)}})
  model=m;root.add(m);m.visible=placed // finché nessuno la mette al suo posto non si vede
  // il gioco si aspetta persone rivolte verso -z
  if((src.face??=facing(bonesOf(src.scene)))>0)m.rotation.y=Math.PI
  mixer=new T.AnimationMixer(m);B=bonesOf(m)
  root.updateWorldMatrix(true,true);if(B.Head)capRest.copy(B.Head.getWorldQuaternion(capQ)).premultiply(root.getWorldQuaternion(new T.Quaternion()).invert()).invert()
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
 // casco integrale (style.casco) e tuta di pelle nera (style.tuta) per chi guida la moto
 let cap=null,dressed=0;const worn=[]
 function rider(){
  if(style.casco&&!cap){cap=helmet();root.add(cap)}
  if(cap){cap.visible=!!style.casco;if(cap.visible&&B.Head){root.updateWorldMatrix(true,false);B.Head.updateWorldMatrix(true,false);root.getWorldQuaternion(capR).invert();B.Head.getWorldQuaternion(cap.quaternion).premultiply(capR).multiply(capRest);B.Head.getWorldPosition(cap.position);root.worldToLocal(cap.position);cap.position.add(capV.set(0,.088,-.022).applyQuaternion(cap.quaternion))}}
  if(!!style.tuta!==!!dressed){
   dressed=style.tuta
   if(dressed)model.traverse(o=>{if(o.isMesh&&/body/.test(o.material.name)&&!/head/.test(o.material.name)){const m=o.material.clone();m.map=null;m.color.setHex(0x0e0f11);m.roughness=.46;m.metalness=.04;m.onBeforeCompile=o.material.onBeforeCompile;m.customProgramCacheKey=o.material.customProgramCacheKey;worn.push([o,o.material]);o.material=m}})
   else{for(const [o,m] of worn){o.material.dispose();o.material=m}worn.length=0}
  }
 }
 // mette pistola o telefonino nella mano destra, orientati come il braccio
 function hold(){
  const g=now.draw>.5,p=now.phone>.35&&!g
  if(weapon)weapon.visible=g
  if(cell)cell.visible=p&&!style.eat
  if(p&&style.eat&&snack&&snack.kind!==style.eat){front.remove(snack);snack=null}
  if(snack)snack.visible=p&&!!style.eat
  if(!g&&!p)return
  if(weapon&&weapon.kind!==style.gun){front.remove(weapon);weapon=null}
  if(g&&!weapon){weapon=pistol(style.gun);if(!weapon)return;front.add(weapon)}
  if(p&&style.eat&&!snack){snack=style.eat===2?wine():bite();snack.kind=style.eat;front.add(snack)}
  if(p&&!cell){cell=phone();front.add(cell)}
  front.updateWorldMatrix(true,false);inv.copy(front.matrixWorld).invert()
  B.RightHand.updateWorldMatrix(true,true)
  B.RightHand.getWorldPosition(at).applyMatrix4(inv);B.RightForeArm.getWorldPosition(el).applyMatrix4(inv)
  ;(B.RightHandMiddle1||B.RightHand).getWorldPosition(mid).applyMatrix4(inv)
  fw.copy(at).sub(el).normalize()
  if(g){
   // in mira la canna guarda avanti, altrimenti segue l'avambraccio verso terra
   fw.lerp(aimDir,now.ready).normalize()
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
 // front = dove guarda il busto: camminando di lato le gambe girano, petto e arma no
 const front=new T.Group();root.add(front)
 const V3=(f,u,r)=>new T.Vector3(r,u,-f).applyQuaternion(front.getWorldQuaternion(new T.Quaternion()))
 const UP=new T.Vector3(0,1,0)
 function yaw(bone,a){const b=B[bone];if(!b||Math.abs(a)<.005)return;b.parent.updateWorldMatrix(true,false);b.parent.getWorldQuaternion(q2);q1.setFromAxisAngle(UP,a).multiply(q2);b.quaternion.premultiply(q2.invert().multiply(q1))}
 // presa a due mani: r = polso destro, l = polso sinistro, d = direzione della canna, tutto rispetto al centro delle spalle
 const chest=new T.Vector3(),aimDir=new T.Vector3(0,0,-1)
 const HOLD={
  ready:{r:[.07,-.33,-.3],l:[.0,-.35,-.29],d:[-.1,-.78,-.62]},aim:{r:[.05,.015,-.47],l:[-.005,-.015,-.455],d:[0,0,-1]},
  readyL:{r:[.15,-.25,-.17],l:[-.03,-.38,-.4],d:[-.42,-.5,-.76]},aimL:{r:[.13,-.03,-.22],l:[.045,-.05,-.53],d:[0,0,-1]},
  load:{r:[.1,-.13,-.31],l:[.03,-.17,-.29],d:[-.3,.3,-.9]},run:{r:[.17,-.2,-.2],l:[-.07,-.12,-.37],d:[-.62,.35,-.7]}
 }
 const lerp3=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),ease=k=>k*k*(3-2*k)
 function grip2(k,sp){
  const long=BARREL[style.gun][1]>.3,a=ease(now.aim),rc=style.recoil,L=now.load,base=long?HOLD[sp>3?'run':'readyL']:HOLD.ready,top=long?HOLD.aimL:HOLD.aim
  let r=lerp3(base.r,top.r,a),l=lerp3(base.l,top.l,a),d=lerp3(base.d,[0,style.pitch,-1],a)
  if(L>.01){r=lerp3(r,HOLD.load.r,L);l=lerp3(l,HOLD.load.l,L);d=lerp3(d,HOLD.load.d,L)
   // ricarica: mano alla cintura, caricatore nuovo su, colpetto, carrello indietro
   const t=style.reload,belt=[-.2,-.5,-.04],path=[[0,l],[.2,[l[0],l[1]-.16,l[2]]],[.4,belt],[.62,[l[0],l[1]-.14,l[2]+.02]],[.7,l],[.8,[r[0]-.03,r[1]+.09,r[2]-.09]],[.9,[r[0]-.03,r[1]+.1,r[2]+.03]],[1,l]]
   if(t>0){let i=1;while(i<path.length-1&&path[i][0]<t)i++;const [t0,p0]=path[i-1],[t1,p1]=path[i];l=lerp3(l,lerp3(p0,p1,ease(T.MathUtils.clamp((t-t0)/(t1-t0),0,1))),L)}
  }
  // il passo fa dondolare l'arma, il respiro la muove appena
  now.beat=(now.beat||0)+(sp>.3?sp*.016*3.4:.016*1.5);const bob=(sp>.3?.012:.003)*(1-a*.6)*Math.sin(now.beat*2),sway=(sp>.3?.01:.002)*(1-a*.6)*Math.sin(now.beat)
  const up=.05*rc*a,bk=.055*rc
  front.updateWorldMatrix(true,true);inv.copy(front.matrixWorld).invert()
  B.LeftArm.getWorldPosition(chest).applyMatrix4(inv);B.RightArm.getWorldPosition(at).applyMatrix4(inv);chest.add(at).multiplyScalar(.5)
  const o=root.position,G=p=>[o.x+chest.x+p[0]+sway,o.y+chest.y+p[1]+bob+up,o.z+chest.z+p[2]+bk]
  aimDir.set(d[0],d[1]+.24*rc*(.3+.7*a),d[2]).normalize()
  const keep=['Right','Left'].map(s=>[s+'Arm',s+'ForeArm',s+'Hand'].map(n=>B[n].quaternion.clone())),f=(x,y,z)=>V3(-z,y,x)
  limb('RightArm','RightForeArm','RightHand',G(r),new T.Vector3(.55,-1,.15));point('RightHand','RightHandMiddle1',f(aimDir.x-.02,aimDir.y-.1,aimDir.z),1)
  if(long||sp<3.2||now.aim>.3||L>.1){limb('LeftArm','LeftForeArm','LeftHand',G(l),new T.Vector3(-.5,-1,.1));point('LeftHand','LeftHandMiddle1',long?f(aimDir.x+.5,aimDir.y+.35,aimDir.z):f(aimDir.x+.75,aimDir.y-.12,aimDir.z*.8),1)}
  for(const g of ['Middle','Ring','Pinky']){point('RightHand'+g+1,'RightHand'+g+2,f(aimDir.x-.5,aimDir.y,aimDir.z*.7),1);point('RightHand'+g+2,'RightHand'+g+3,f(-aimDir.x*.4-.6,-aimDir.y*.5,-aimDir.z*.8),1)}
  if(sp<3.2||long)for(const g of ['Index','Middle','Ring','Pinky']){point('LeftHand'+g+1,'LeftHand'+g+2,long?f(aimDir.x+.6,aimDir.y+.8,aimDir.z*.4):f(aimDir.x+.7,aimDir.y,aimDir.z*.5),1);point('LeftHand'+g+2,'LeftHand'+g+3,long?f(-.2,1,-aimDir.z*.3):f(.35,-.1,-aimDir.z*1),1)}
  if(k<1)['Right','Left'].forEach((s,i)=>[s+'Arm',s+'ForeArm',s+'Hand'].forEach((n,j)=>{const q=B[n].quaternion.clone();B[n].quaternion.copy(keep[i][j]).slerp(q,k)}))
 }
 // braccio o gamba fino a un punto preciso (due ossa): goal nelle coordinate del veicolo, pole = verso del gomito o del ginocchio
 const P=[0,1,2,3].map(()=>new T.Vector3())
 function limb(a,b,c,goal,pole){
  if(!B[a]||!B[b]||!B[c])return
  root.updateWorldMatrix(true,true);inv.copy(front.matrixWorld).invert();[a,b,c].forEach((n,i)=>B[n].getWorldPosition(P[i]).applyMatrix4(inv))
  const l1=P[0].distanceTo(P[1]),l2=P[1].distanceTo(P[2]),g=P[3].set(...goal).sub(root.position),dir=g.clone().sub(P[0]),d=Math.min(dir.length(),(l1+l2)*.995);dir.normalize()
  const up=pole.clone().addScaledVector(dir,-pole.dot(dir)).normalize(),k=T.MathUtils.clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1),e=dir.clone().multiplyScalar(k).addScaledVector(up,Math.sqrt(1-k*k))
  point(a,b,V3(-e.z,e.y,e.x),1);const f=dir.multiplyScalar(d).addScaledVector(e,-l1);point(b,c,V3(-f.z,f.y,f.x),1)
 }
 const sp0=w=>Math.abs(w||0)
 function pose(x,z,a,walk=0,jump=0,dt=.016){
  // il corpo sale e scende dal marciapiede
  const gy=root.parent?.isScene||root.parent?.parent?.isScene||root.parent?.parent?.parent?.isScene?ground(x,z):0
  now.y=now.y==null||Math.abs(now.y-gy)>.5?gy:now.y+(gy-now.y)*Math.min(1,dt*14)
  now.twist+=((sp0(walk)>.3?style.twist:0)-now.twist)*Math.min(1,dt*8)
  root.position.set(x,.012+now.y+(jump||0),z);root.rotation.y=-a-now.twist;front.rotation.y=now.twist
  placed=true;if(!ready)return
  if(!model.visible)model.visible=true
  const sp=Math.abs(walk||0)
  now.draw=T.MathUtils.clamp(now.draw+(style.armed?dt:-dt)/.45,0,1)
  now.phone+=((style.phone||style.eat?1:0)-now.phone)*Math.min(1,dt*7);now.t=(now.t||0)+(style.eat?dt:0);now.ear+=((style.eat?.62+.34*Math.sin(now.t*4):style.phone===2?1:0)-now.ear)*Math.min(1,dt*7)
  const target={Idle:sp<.25?1:0,Walk:sp>=.25&&sp<3?1:0,Run:sp>=3?1:0}
  for(const k in w){w[k]+=(target[k]-w[k])*Math.min(1,dt*7);acts[k]?.setEffectiveWeight(w[k])}
  if(acts.Stride){
   // passo tranquillo e passo svelto camminano in fase e si mescolano con la velocità: il piede d'appoggio resta fermo a terra
   const a=acts.Walk,b=acts.Stride,A=a.getClip(),C=b.getClip(),v=Math.max(sp,.5),f=T.MathUtils.smoothstep(v,A.speed,C.speed),step=(A.speed*A.duration*(1-f)+C.speed*C.duration*f)*T.MathUtils.clamp(.45+.55*v/A.speed,.62,1)
   now.step=(((now.step||0)+(sp>.05?sp*dt/step*(style.back?-1:1):0))%1+1)%1;a.timeScale=b.timeScale=0;a.time=now.step*A.duration;b.time=now.step*C.duration;a.setEffectiveWeight(w.Walk*(1-f));b.setEffectiveWeight(w.Walk*f)
  }
  // passo sincronizzato con la velocità reale: niente piedi che scivolano
  if(acts.Run)acts.Run.timeScale=T.MathUtils.clamp(sp/5.5,.7,1.5)
  mixer.update(dt)
  if(Math.abs(now.twist)>.01){yaw('Spine',now.twist*.55);yaw('Spine1',now.twist*.45)}
  if(style.fall>.5){if(!now.drop)now.dir=style.fallDir||1;now.drop=Math.min(1,now.drop+dt/.62);now.fall=now.drop**2.2}else{now.drop=0;now.fall+=(0-now.fall)*Math.min(1,dt*3)}now.aim+=((now.draw>.55?style.aim:0)-now.aim)*Math.min(1,dt*16);now.ready+=((now.draw>.5&&style.fall<.5?1:0)-now.ready)*Math.min(1,dt*9);now.load+=((style.reload>0&&style.reload<.97?1:0)-now.load)*Math.min(1,dt*9)
  root.rotation.order='YXZ';root.rotation.x=0
  if(w.Idle>.05&&!style.sit&&now.ready>.02){
   // fermi in piedi rilassati, non in guardia come il soldato
   const k=w.Idle*.75*now.ready;for(const s of ['Left','Right']){const o=(s==='Left'?-1:1)*(.07+.1*now.ready*(.4+.6*now.aim));point(s+'UpLeg',s+'Leg',V3(.03,-1,o),k);point(s+'Leg',s+'Foot',V3(-.03,-1,0),k);point(s+'Foot',s+'ToeBase',V3(1,-.45,o*3),k)}
  }
  if(style.sit>0)for(const s of ['Left','Right']){const o=s==='Left'?-.12:.12;point(s+'UpLeg',s+'Leg',V3(1,.16,o),style.sit);point(s+'Leg',s+'Foot',V3(.75,-.66,0),style.sit);if(style.wheel){point(s+'Arm',s+'ForeArm',V3(.7,-.75,-o),style.sit);point(s+'ForeArm',s+'Hand',V3(1,.3,-o*1.4),style.sit)}}
  // superbike: busto steso sul serbatoio, testa su
  if(style.sit>0&&style.astride&&style.lean){point('Spine','Spine1',V3(style.lean,1,0),1);point('Neck','Head',V3(.34,1,0),1)}
  if(style.sit>0&&style.astride)for(const s of ['Left','Right']){
   // a cavallo della moto: ginocchia sul serbatoio, piedi sulle pedane, busto in avanti e mani sul manubrio
   const o=s==='Left'?-1:1;point(s+'UpLeg',s+'Leg',V3(.92,-.42,o*.34),1);point(s+'Leg',s+'Foot',V3(-.34,-1,-o*.05),1);point(s+'Foot',s+'ToeBase',V3(1,-.3,o*.1),1)
   point(s+'Arm',s+'ForeArm',V3(.8,-.62,o*.34),1);point(s+'ForeArm',s+'Hand',V3(1,-.3,-o*.12),1)
  }
  if(style.rise>.01){
   // si china in avanti, mani sulle ginocchia, e si tira su
   const k=style.rise;point('Spine','Spine1',V3(.85,1,0),k*.85);point('Neck','Head',V3(-.05,1,0),k*.6);for(const s of ['Left','Right']){const o=s==='Left'?-1:1;point(s+'Arm',s+'ForeArm',V3(.35,-1,o*.22),k);point(s+'ForeArm',s+'Hand',V3(.75,-.65,-o*.05),k)}
  }
  if(style.swing>.01){
   // la gamba passa sopra la sella, busto in avanti e mani sul manubrio
   const k=style.swing,s=style.swingLeft?'Left':'Right',o=style.swingLeft?-1:1;point(s+'UpLeg',s+'Leg',V3(-.75,-.2+.35*k,o*.75),k);point(s+'Leg',s+'Foot',V3(-.6,-.35,o*.55),k);point('Spine','Spine1',V3(.6,1,0),k*.8);point('Neck','Head',V3(.1,1,0),k*.5)
   for(const q of ['Left','Right']){point(q+'Arm',q+'ForeArm',V3(.7,-.75,q==='Left'?-.2:.2),k*.9);point(q+'ForeArm',q+'Hand',V3(1,-.25,0),k*.9)}
  }
  if(style.reach>0){point('LeftArm','LeftForeArm',V3(.8,-.7,-.15),style.reach);point('LeftForeArm','LeftHand',V3(1,-.15,0),style.reach)}
  if(now.draw>0&&now.draw<1){
   // la mano va alla fondina sul fianco destro e risale con l'arma
   const k=Math.sin(Math.PI*now.draw)*(1-now.ready);point('RightArm','RightForeArm',V3(-.45,-.85,.32),k);point('RightForeArm','RightHand',V3(.35,-.9,-.12),k)
  }
  if(now.ready>.01&&B.LeftArm&&B.RightArm){
   if(now.aim>.02){point('Spine1','Spine2',V3(.16,1,0),now.aim*.5);point('Neck','Head',V3(.1,1,.03),now.aim*.7)}
   grip2(ease(now.ready),sp)
  }
  if(style.lame>.05&&sp>.2&&acts.Walk){
   // zoppica: il busto si sbilancia a ogni appoggio sulla gamba ferita
   const q=Math.sin((sp<3?acts.Walk:acts.Run||acts.Walk).time/(acts.Walk.getClip().duration||1)*6.283);point('Spine','Spine1',V3(.14,1,.26*Math.max(0,q)*style.lame),.8);point('Neck','Head',V3(.1,1,-.1*Math.max(0,q)),.6)
  }
  now.clutch+=((style.hold?1:0)-now.clutch)*Math.min(1,dt*6)
  if(now.clutch>.02&&B.LeftArm){
   // piegato in avanti, una mano sulla ferita
   point('Spine','Spine1',V3(.42,1,0),now.clutch);const keep=['LeftArm','LeftForeArm','LeftHand'].map(n=>B[n].quaternion.clone());front.updateWorldMatrix(true,true);inv.copy(front.matrixWorld).invert();B.Spine1.getWorldPosition(chest).applyMatrix4(inv);const o=root.position
   limb('LeftArm','LeftForeArm','LeftHand',[o.x+chest.x+.02,o.y+chest.y+.02,o.z+chest.z-.2],new T.Vector3(-.8,-.6,.2));['LeftArm','LeftForeArm','LeftHand'].forEach((n,i)=>{const q=B[n].quaternion.clone();B[n].quaternion.copy(keep[i]).slerp(q,now.clutch)})
  }
  if(style.hit>.01&&now.fall<.3){
   // contraccolpo della pallottola: il corpo cede dalla parte colpita
   const f=Math.min(1,style.hit*1.4),bk=Math.cos(style.hitA),sd=Math.sin(style.hitA)
   if(style.hitZ==='gambe'){const s=sd>0?'Right':'Left';point(s+'UpLeg',s+'Leg',V3(.7,-.75,0),f*.85);point(s+'Leg',s+'Foot',V3(-.85,-.55,0),f*.85);point('Spine','Spine1',V3(.5,1,sd>0?.2:-.2),f*.8)}
   else{yaw('Spine1',(style.hitZ==='braccia'?.8:.35)*(sd>0?-1:1)*f);point('Spine','Spine1',V3(-.34*bk,1,-.3*sd),f*.85);point('Neck','Head',V3((style.hitZ==='testa'?-.9:.3)*bk,1,-.2*sd),f*.8)}
  }
  if(now.drop>0){
   // caduta: le ginocchia cedono, poi braccia e gambe si abbandonano
   const k=Math.sin(Math.PI*Math.min(1,now.drop*1.05)),e=now.fall
   for(const s of ['Left','Right']){const o=s==='Left'?-1:1,m=s==='Left'?1:.35
    point(s+'UpLeg',s+'Leg',V3(.55*k*now.dir+.06,-1,o*(.1+.22*e*m)),Math.max(k*.8,e));point(s+'Leg',s+'Foot',V3(-.7*k-.02,-1,o*(.02-.3*e*m)),Math.max(k*.8,e))
    point(s+'Arm',s+'ForeArm',V3(.1*k,-.75+.55*e*m,o*(.35+.6*e)),e);point(s+'ForeArm',s+'Hand',V3(.12*k,-.35+.8*e*m,o*(.7-.3*e*m)),e)}
   point('Neck','Head',V3(0,1,.35*e),e)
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
  // alza il braccio sinistro e gira il polso: il quadrante guarda gli occhi
  now.look=(now.look||0)+((style.look?1:0)-(now.look||0))*Math.min(1,dt*6)
  if(now.look>.01&&B.LeftHand){
   const k=now.look;point('LeftArm','LeftForeArm',V3(.62,-.8,-.12),k);point('LeftForeArm','LeftHand',V3(.62,.42,.86),k);point('LeftHand','LeftHandMiddle1',V3(.5,.36,.9),k);point('Neck','Head',V3(.5,.95,-.04),k*.8)
   if(!handUp||handUp.B!==B)handUp={B,v:V3up(B.LeftHand,model)}
   B.LeftForeArm.updateWorldMatrix(true,true);B.LeftHand.getWorldPosition(at);B.LeftForeArm.getWorldPosition(el);B.Head.getWorldPosition(mid)
   const z=wZ.copy(at).sub(el).normalize(),y=wY.copy(handUp.v).applyQuaternion(B.LeftHand.getWorldQuaternion(capR)),want=wX.copy(mid).sub(at);y.addScaledVector(z,-y.dot(z)).normalize();want.addScaledVector(z,-want.dot(z)).normalize()
   const g=Math.atan2(new T.Vector3().crossVectors(y,want).dot(z),y.dot(want))*k
   for(const [n,q] of [['LeftForeArm',.55],['LeftHand',.45]]){const o=B[n];o.getWorldQuaternion(capR).premultiply(capQ.setFromAxisAngle(z,g*q));o.quaternion.copy(o.parent.getWorldQuaternion(capQ).invert().multiply(capR));o.updateWorldMatrix(false,true)}
  }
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
  hold();rider()
  // piedi sempre appoggiati a terra: misuro la punta del piede più bassa e correggo l'altezza del corpo
  if(now.fall>.01){
   // corpo a terra: ruota sulla schiena e appoggia il bacino
   root.rotation.x=now.dir*Math.PI/2*now.fall;root.position.y+=.13*now.fall
  }else if(style.lift==='bench'){root.position.y+=style.seat;model.position.y=-lib[kind].y*height}
  else if(style.sit>0&&B.Hips){
   root.updateWorldMatrix(true,true);B.Hips.getWorldPosition(tp);const h=tp.y-root.getWorldPosition(from).y
   model.position.y+=T.MathUtils.lerp(stand,style.seat,style.sit)-h
   // in moto: mani sulle manopole e piedi sulle pedane, misurati sul modello
   if(style.astride)for(const s of ['Left','Right']){const o=s==='Left'?-1:1
    if(style.grip){const [x,y,z]=style.grip;limb(s+'Arm',s+'ForeArm',s+'Hand',[o*x,y,z],new T.Vector3(o*.75,-.7,.25));point(s+'Hand',s+'HandMiddle1',V3(.8,-.6,-o*.12),1);for(const f of ['Index','Middle','Ring','Pinky']){const h=s+'Hand'+f;point(h+1,h+2,V3(.35,-1,0),1);point(h+2,h+3,V3(-.9,-.5,0),1)}}
    if(style.peg){const [x,y,z]=style.peg;limb(s+'UpLeg',s+'Leg',s+'Foot',[o*x,y,z],new T.Vector3(o*.3,.5,-1));point(s+'Foot',s+'ToeBase',V3(1,-.32,o*.12),1)}
   }
  }else if(toes.length&&!jump){
   root.updateMatrixWorld(true);let low=Infinity
   for(const b of toes){b.getWorldPosition(tp);low=Math.min(low,tp.y)}
   model.position.y-=(low-(root.position.y+.035))*Math.min(1,dt*12)
   if(B.Hips){B.Hips.getWorldPosition(tp);stand+=(tp.y-root.position.y-stand)*.2}
  }
  strap()
 }
 /** orologio comprato: segue il polso sinistro, quadrante sul dorso della mano, fuori dal polsino */
 function strap(){
  if((style.watch??null)!==(wrist?.i??null)){wrist?.o.removeFromParent();wrist=style.watch==null?null:{i:style.watch,o:bought(style.watch)};if(wrist){wrist.o.name='polso';wrist.o.scale.setScalar(1.12);root.add(wrist.o)}}
  if(!wrist||!B.LeftHand||!B.LeftForeArm)return
  if(!handUp||handUp.B!==B)handUp={B,v:V3up(B.LeftHand,model)}
  const h=B.LeftHand,e=B.LeftForeArm;root.updateWorldMatrix(true,true);inv.copy(root.matrixWorld).invert()
  h.getWorldPosition(at).applyMatrix4(inv);e.getWorldPosition(el).applyMatrix4(inv);const z=wZ.copy(el).sub(at).normalize()
  if(B.LeftHandMiddle1){B.LeftHandMiddle1.getWorldPosition(mid).applyMatrix4(inv);z.add(wX.copy(at).sub(mid).normalize()).normalize()}
  const y=wY.copy(handUp.v).applyQuaternion(h.getWorldQuaternion(capR)).transformDirection(inv);y.addScaledVector(z,-y.dot(z)).normalize()
  wrist.o.quaternion.setFromRotationMatrix(wM.makeBasis(wX.crossVectors(y,z),y,z));wrist.o.position.copy(at).addScaledVector(z,-.05).addScaledVector(y,-.003)
 }
 return {root,pose,style,muzzle,muscle}
}
