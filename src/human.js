// Persone realistiche: Microsoft Rocketbox (licenza MIT), convertite con tools/people_convert.py e
// animate con le clip Idle/Walk/Run del modello "Soldier" di three.js (usato solo per le animazioni)
import {resta} from './sonno.js'
import * as T from 'three'
import {helmet} from './helmet.js'
import {glb as loader} from './draco.js'
import {bought} from './mani.js'
import {pistol,phone,bag,bite,BARREL,barbell,dumbbell,wine,cosa} from './handheld.js'
import {mano} from './gesti.js'
import {GESTI as MOSSE} from './movimenti.js'
import {ground} from './solid.js'
import {gait} from './passo.js'
import {bracciata} from './bracciate.js'
import {traccia} from './scavalco.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import animUrl from './assets/people/soldier.glb'
import {HEROES,STREET,fabrics,eyeAtlas} from './people.js'
const speakers=new WeakMap()
import {manica,hook,POSTO} from './manica.js'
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
// Estremi della suola in posa di riposo: tallone, bordi e punta, una volta per modello.
function soles(o){
 const g=o.geometry,{skinIndex:J,skinWeight:W,position:P}=g.attributes,S=o.skeleton
 const feet=[[],[]],v=new T.Vector3(),ids=S.bones.map(b=>/Foot|Toe/.test(b.name)?+b.name.includes('Right'):-1)
 for(let i=0;i<P.count;i++){
  let j=0
  for(let c=1;c<4;c++)if(W.getComponent(i,c)>W.getComponent(i,j))j=c
  const b=J.getComponent(i,j),side=ids[b];if(side<0)continue
  v.fromBufferAttribute(P,i).applyMatrix4(o.bindMatrix)
  const list=feet[side]
  for(let q=0;q<10;q++){
   const h=v.y+(q%5-2)*.52*v.z+(q<5?-.28:.28)*v.x
   if(!list[q])list[q]={p:new T.Vector3(),h:Infinity}
   const r=list[q];if(h>=r.h)continue
   r.h=h;r.toe=/Toe/.test(S.bones[b].name);r.p.copy(v).applyMatrix4(S.boneInverses[b])
  }
 }
 return feet
}
// Microtrama ripetibile: normale in RG, grana in A. Una sola mappa per tessuto, con mipmap.
const finishes=new WeakMap(),tiles={},rough={lana:.84,cotone:.78,jeans:.8,pelle:.47,tecnico:.66,raso:.52}
function grain(k){
 if(tiles[k])return tiles[k]
 const n=64,data=new Uint8Array(n*n*4),h=new Float32Array(n*n),tau=Math.PI*2/n
 let seed=127
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=tau*x,v=tau*y,r=((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296-.5)
  h[x+y*n]=k==='jeans'?.29*Math.sin(16*(u+v))+.28*r:k==='lana'?.2*Math.cos(8*(u-v))+.55*r:
   k==='pelle'||k==='viso'?.52*r:k==='capelli'?.28*Math.sin(18*u+Math.sin(v*3))+.19*r:
   k==='tecnico'?.24*Math.cos(16*u)*Math.cos(16*v)+.3*r:k==='raso'?.2*Math.sin(22*v)+.22*r:
   .28*Math.sin(12*u)*Math.cos(16*v)+.38*r
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const j=x+y*n,i=j*4
  data[i]=128+94*(h[(x+63)%n+y*n]-h[(x+1)%n+y*n]);data[i+1]=128+94*(h[x+(y+63)%n*n]-h[x+(y+1)%n*n])
  data[i+2]=255;data[i+3]=128+220*h[j]
 }
 const t=new T.DataTexture(data,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
 t.generateMipmaps=true;t.repeat.setScalar(k==='viso'?9:k==='capelli'?6:12);t.needsUpdate=true
 return tiles[k]=t
}
// Le mani cambiano posto nell'atlante da un modello all'altro.
// La manica mobile copia anche i colori dei vertici della mano sul polso nuovo.
function zones(o){
 const g=o.geometry,{skinIndex:J,skinWeight:W}=g.attributes;if(g.attributes.colorZone||!J)return
 const part=o.skeleton.bones.map(b=>/Hand/.test(b.name)?0:/Leg/.test(b.name)?1:/Foot|Toe/.test(b.name)?2:/ForeArm|Arm|Neck/.test(b.name)?3:-1),a=new Uint8Array(4*J.count)
 for(let i=0;i<J.count;i++)for(let c=0;c<4;c++){
  const k=part[J.getComponent(i,c)],j=4*i+k
  if(k>=0)a[j]=Math.min(255,a[j]+Math.round(W.getComponent(i,c)*255))
 }
 g.setAttribute('colorZone',new T.BufferAttribute(a,4,true))
}
// Luce diffusa più morbida al confine con l'ombra, con più diffusione nel rosso.
// Conserva direzione delle luci, attenuazione, ombre e riflessi PBR.
const softSkin=T.ShaderChunk.lights_physical_pars_fragment.replace(
 'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',
 `float edge=max(0.,1.-abs(dot(geometryNormal,directLight.direction)-.05)*2.8);
 reflectedLight.directDiffuse += (irradiance+directLight.color*vec3(.115,.058,.035)*skinAmount*edge)*BRDF_Lambert(material.diffuseColor);`)
function surface(o,cloth,eyes,kind){
 const src=o.material,head=/head/.test(src.name)
 if(!src.map||!o.geometry.attributes.uv||!/head|body|opacity/.test(src.name))return
 if(!head&&finishes.has(src)){o.material=finishes.get(src);return}
 const m=o.material=src.clone()
 if(!head)finishes.set(src,m)
 if(/opacity/.test(m.name)){m.roughness=.81;m.normalMap=grain('capelli');m.normalScale.set(.21,.12);return}
 if(!head){zones(o);if(/(^|_)male_/.test(kind))m.defines={...m.defines,CUOIO:''}}
 m.normalMap=grain(head?'viso':cloth[0]);m.roughness=head?.54:rough[cloth[0]]
 m.customProgramCacheKey=()=>head?'persona-viso':'persona-abito'
 m.onBeforeCompile=function(s){
  if(!this.map)return // tuta da moto
  if(head){s.uniforms.uEyes=eyes;s.uniforms.uAtlas={value:new T.Vector3(...eyeAtlas(kind))};s.vertexShader='#ifdef CARABINIERI\nvarying vec3 vBind;\n#endif\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n#ifdef CARABINIERI\nvBind=position;\n#endif')}
  else{
   s.uniforms.uLower={value:grain(cloth[1])};s.uniforms.uLegR={value:rough[cloth[1]]}
   s.vertexShader='varying vec4 vPart;\n#ifdef CARABINIERI\nvarying vec3 vBind;\n#endif\n#ifdef USE_SKINNING\nattribute vec4 colorZone;\n#endif\n'+s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
    #ifdef USE_SKINNING
     vPart=colorZone;
    #else
     vPart=vec4(0.);
    #endif
    #ifdef CARABINIERI
     vBind=position;
    #endif`)
  }
  let f='float skinAmount;\n'+(head?'uniform vec2 uEyes;uniform vec3 uAtlas;\n#ifdef CARABINIERI\nvarying vec3 vBind;\n#endif\n':'varying vec4 vPart;uniform sampler2D uLower;uniform float uLegR;\n#ifdef CARABINIERI\nvarying vec3 vBind;\n#endif\n')+s.fragmentShader
  if(head)f=f.replace('#include <map_fragment>',`
   vec2 ball=vMapUv-uAtlas.xy;
   float eye=1.-smoothstep(.043,.061,length(ball));
   vec2 iris=ball-uEyes*eye;
   diffuseColor*=texture2D(map,vMapUv-uEyes*eye);`)
  f=f.replace('#include <lights_physical_pars_fragment>',softSkin).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   vec4 grainTex=texture2D(normalMap,vNormalMapUv);
   float micro;
   `+(head?`
   vec2 faceUV=abs(vMapUv-vec2(.5,.32));
   float lips=(1.-uAtlas.z)*(1.-smoothstep(.73,1.1,length((vMapUv-vec2(.5,.406))/vec2(.054,.019))));
   float hair=max(smoothstep(.19,.35,faceUV.x),1.-smoothstep(.08,.2,vMapUv.y));
   hair=max(hair,1.-smoothstep(.028,.14,diffuseColor.r));
   skinAmount=(1.-hair)*(1.-eye)*(1.-smoothstep(.58,.78,vMapUv.y))*(1.-uAtlas.z);
   float gloss=1.-smoothstep(.04,.16,length(faceUV*vec2(1.7,.67)));
   roughnessFactor=mix(mix(.79,.55-.105*gloss,skinAmount),.355,lips);
   roughnessFactor=mix(roughnessFactor,.115,eye);
   micro=mix(.16,.065,skinAmount)*(1.-eye);
   #ifdef CARABINIERI // berretto nero
    float chiaro=dot(diffuseColor.rgb,vec3(.3,.59,.11)),grigio=1.-smoothstep(.16,.34,(max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))-min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)))/max(.02,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))));
    float capo=max(smoothstep(1.735,1.745,vBind.y),smoothstep(1.66,1.68,vBind.y)*grigio*smoothstep(.2,.35,chiaro))*(1.-eye);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.010,.0125,.02)*(.6+1.4*chiaro),capo);skinAmount*=1.-capo;roughnessFactor=mix(roughnessFactor,.72,capo);
   #endif
   `:`
   grainTex=mix(grainTex,texture2D(uLower,vNormalMapUv),vPart.y);
   vec3 col=diffuseColor.rgb;
   float warm=smoothstep(.08,.36,(col.r-col.b)/(.04+col.r))*smoothstep(.014,.08,col.r);
   skinAmount=warm*max(smoothstep(.18,.7,vPart.x),vPart.w+.5*vPart.y);
   #ifdef CUOIO // scarpe da uomo: il cuoio chiaro delle foto vira al rosa, qui torna marrone
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.19,.10)*(.15+dot(col,vec3(.3,.59,.11))),smoothstep(.35,.7,vPart.z)*warm);
   #endif
   roughnessFactor=mix(mix(roughness,uLegR,vPart.y),.46,vPart.z);
   roughnessFactor=mix(roughnessFactor,.61,skinAmount);
   micro=mix(.26,.06,skinAmount);
   #ifdef GUANTI
    float pelle=smoothstep(.3,.55,vPart.x);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.0105,.0105,.012),pelle);skinAmount*=1.-pelle;roughnessFactor=mix(roughnessFactor,.5,pelle);micro=mix(micro,.2,pelle);
   #endif
   #ifdef CARABINIERI // panno blu notte, banda rossa ai calzoni, bandoliera e cinturone bianchi
    float stoffa=(1.-skinAmount)*(1.-smoothstep(.45,.75,vPart.z)),lu=dot(col,vec3(.3,.59,.11));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.0095,.0125,.022)*(.55+3.2*lu),stoffa);
    float banda=smoothstep(.028,.022,abs(vBind.z-.01))*smoothstep(.105,.12,abs(vBind.x))*step(vBind.y,.93)*step(.09,vBind.y)*step(abs(vBind.x),.3);
    float tracolla=smoothstep(.026,.021,abs((vBind.x-.13)*.83-(vBind.y-1.47)*.56))*step(1.02,vBind.y)*step(abs(vBind.x),.2);
    float cinta=smoothstep(.026,.021,abs(vBind.y-1.005))*step(abs(vBind.x),.22);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.012,.02),banda*stoffa);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.72,.7),max(tracolla,cinta)*stoffa);roughnessFactor=mix(roughnessFactor,.45,max(tracolla,cinta)*stoffa);
   #endif
   `)+`
   roughnessFactor+=(grainTex.a-.5)*micro*.85;
   diffuseColor.rgb*=1.+(grainTex.a-.5)*micro*.34;`)
   .replace('#include <normal_fragment_maps>',`
    vec2 fiber=(grainTex.xy*2.-1.)*micro;
    normal=normalize(tbn*vec3(fiber,1.));`)
  if(head)f=f.replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
   material.specularColor*=mix(.67,1.,skinAmount)+.53*eye;`).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   vec2 catchUV=iris+vec2(.007,.006)-geometryViewDir.xy*.009;
   float glint=eye*(1.-smoothstep(.001,.004,length(catchUV)));
   reflectedLight.indirectSpecular+=glint*min(vec3(.48),.17*(irradiance+iblIrradiance));`)
  s.fragmentShader=f
 }
}
// Divisa dei Carabinieri: la stessa stoffa con un'altra tinta, disegnata dallo shader. Un materiale per volto, condiviso.
const divise=new Map()
function divisa(src){
 let m=divise.get(src);if(m)return m
 m=src.clone();m.defines={...m.defines,CARABINIERI:''};m.onBeforeCompile=src.onBeforeCompile;m.customProgramCacheKey=src.customProgramCacheKey;divise.set(src,m);return m
}
// Ricolora la stoffa e lascia com'è la pelle, la camicia bianca e la cravatta. Una texture per colore, condivisa.
const suits={}
function suit(mat,color){
 const id=mat.map?.uuid+'/'+color;if(suits[id])return suits[id]
 const m=mat.clone(),img=resta(mat.map)?.image;if(!img)return m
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
 const root=new T.Group(),toes=[],tp=new T.Vector3();let placed=false,mixer=null,acts=null,ready=false,model=null,B=null,stand=.95,weapon=null,cell=null,snack=null,sack=null,wrist=null,handUp=null,foreUp=null,cuff=null
 // style: sit 0..1 seduto (seat = altezza del bacino), aim 0..1 punta la pistola, fall 0..1 a terra, reach 0..1 mano sulla maniglia
 // armed 0/1 pistola in pugno (estrazione dalla fondina), recoil 0..1 rinculo, phone 1 lo guarda, 2 all'orecchio
 const style={casco:0,tuta:0,astride:0,lean:0,sit:0,seat:.42,aim:0,fall:0,reach:0,punch:0,punchHand:1,armed:0,grip:null,peg:null,gun:'beretta',recoil:0,pitch:0,reload:0,rise:0,swing:0,swingLeft:false,hit:0,hitZ:null,hitA:0,lame:0,hold:0,fallDir:1,twist:0,back:0,phone:0,eat:0,hands:0,talk:0,bag:0,lift:null,k:0},now={clutch:0,drop:0,dir:1,twist:0,ready:0,load:0,hands:0,talk:0,fall:0,aim:0,draw:0,phone:0,ear:0,y:null}
 const capRest=new T.Quaternion(),capQ=new T.Quaternion(),capR=new T.Quaternion(),capV=new T.Vector3()
 const build=()=>{
  const src=lib[kind],m=clone(src.scene)
  const s=height;m.scale.setScalar(s);m.position.y=-src.y*s
  const cc=tint==='cc';if(cc)tint=null
  if(tint!=null||tone!==1)m.traverse(o=>{if(!o.isMesh)return;const n=o.material.name;if(/body/.test(n)&&tint!=null)o.material=suit(o.material,tint);if(/head/.test(n)&&tone!==1){o.material=o.material.clone();o.material.color.setRGB(tone,tone*.95,tone*.9)}})
  m.traverse(o=>{if(o.isSkinnedMesh){surface(o,cloth,eyes,kind);if(/body/.test(o.material.name)){src.soles??=soles(o);if(cc)o.material=divisa(o.material)}else if(cc&&/head/.test(o.material.name)){const h=o.material;h.defines={...h.defines,CARABINIERI:''}}}})
  model=m;root.add(m);m.visible=placed // finché nessuno la mette al suo posto non si vede
  // il gioco si aspetta persone rivolte verso -z
  if((src.face??=facing(bonesOf(src.scene)))>0)m.rotation.y=Math.PI
  mixer=new T.AnimationMixer(m);B=bonesOf(m)
  root.updateWorldMatrix(true,true);if(B.Head)capRest.copy(B.Head.getWorldQuaternion(capQ)).premultiply(root.getWorldQuaternion(new T.Quaternion()).invert()).invert()
  m.traverse(o=>{if(o.isBone&&/(Left|Right)ToeBase$/.test(o.name))toes.push(o)})
  acts=Object.fromEntries(clipsFor(kind).map(c=>[c.name,mixer.clipAction(c)]))
  for(const a of Object.values(acts)){a.play();a.setEffectiveWeight(0)}
 prepare();ready=true;if(bulk)tone3()
 }
 // muscoli: petto, braccia e gambe da 0 a 1
 let bulk=null,iron=null;const mass={value:new T.Vector3()}
 const tone3=()=>model.traverse(o=>{if(!o.isSkinnedMesh||o.userData.big)return;o.userData.big=true;swell(o);const was=o.material,m=o.material=was.clone();m.onBeforeCompile=was.onBeforeCompile;m.customProgramCacheKey=was.customProgramCacheKey;hook(m,'muscoli',s=>{s.uniforms.uMass=mass;s.vertexShader='attribute vec3 aPush;attribute vec3 aZone;uniform vec3 uMass;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=aPush*dot(aZone,uMass);')})})
 const muscle=(p,b,g)=>{mass.value.set(p,b,g);if(!bulk){bulk=true;if(ready)tone3()}}
 // Correzioni sopra le clip. Tutta la memoria di lavoro nasce insieme al personaggio.
 const save=[],curl=[],legs=[],eyes={value:new T.Vector2()},cloth=fabrics(kind)
 const L={active:false,x:0,z:0,a:0,v:0,turn:0,acc:0,fast:0,run:0,t:root.id*2.39996,glance:0,nod:0,focus:0,lock:false}
 const speaker={root,style,height},hero=heroes.has(kind),street=STREET.includes(kind)
 const clip=T.MathUtils.clamp,smooth=T.MathUtils.smoothstep,rot=new T.Euler(0,0,0,'YXZ')
 function prepare(){
  for(const name in B)if(USED.test(name))save.push({b:B[name],q:B[name].quaternion.clone(),last:new T.Quaternion()})
  for(const side of ['Left','Right']){
   const hip=B[side+'UpLeg'],knee=B[side+'Leg'],foot=B[side+'Foot'],toe=B[side+'ToeBase']
   if(hip&&knee&&foot&&toe)legs.push({hip,knee,foot,toe,sole:lib[kind].soles?.[legs.length],len:knee.position.length()+foot.position.length(),pin:false,idle:false,a:0,yaw:0,x:0,z:0,dx:0,dz:0,dy:0,...piatto(foot,toe,lib[kind].soles?.[legs.length])})
   for(let j=1;j<=2;j++){
    const b=B[side+'HandMiddle'+j],child=B[side+'HandMiddle'+(j+1)]
    if(!b||!child)continue
    // Chiude verso il palmo, indipendentemente dal lato e dalla rotazione di riposo.
    const palm=new T.Vector3(0,-1,0).applyQuaternion(relative(b,new T.Quaternion()).invert()),axis=child.position.clone().cross(palm).normalize()
    curl.push({b,axis,rest:b.quaternion.clone(),amount:j===1?.26:.37})
   }
  }
 }
 function restore(){
  for(let i=0;i<save.length;i++)save[i].b.quaternion.copy(save[i].q)
  for(let i=0;i<curl.length;i++)curl[i].b.quaternion.copy(curl[i].rest)
  model.position.x=0
 }
 const damp=(a,b,k)=>Math.abs(a-b)<.0005?b:a+(b-a)*k
 /** piede in posa di riposo rispetto al corpo: orientamento di piede e dita, caviglia rispetto alla pianta, altezza della pianta sulla suola */
 function piatto(foot,toe,sole){
  const M=wM.copy(root.matrixWorld).invert(),a=new T.Vector3().setFromMatrixPosition(foot.matrixWorld).applyMatrix4(M),b=new T.Vector3().setFromMatrixPosition(toe.matrixWorld).applyMatrix4(M),low=soleY({sole,toe,foot})-root.matrixWorld.elements[13]
  return {r0:relative(foot,new T.Quaternion()).clone(),t0:relative(toe,new T.Quaternion()).clone(),va:a.sub(b),hb:Math.min(.06,Math.max(.01,b.y-low))}
 }
 // ---- scale: ogni piede sceglie in anticipo il gradino e il punto dove posarsi, in qualunque direzione si cammini; finché regge il peso non si muove più ----
 // cs, cl = direzione del cammino lungo la salita e di lato; fi = fase del passo; Lc = metri percorsi in un ciclo (due passi); lega = 1 quando si fa un gradino per passo
 const SC={w:0,u:null,s:0,l:0,a:0,cs:1,cl:0,d:1,fi:0,Lc:.6,lega:1,g:1,F:[0,1].map(()=>({m:null,fr:0,p:null,t:null})),A:[new T.Vector3(),new T.Vector3()],q:[new T.Quaternion(),new T.Quaternion()],t:[new T.Quaternion(),new T.Quaternion()]}
 const VOLO=.375,giro=v=>v-Math.round(v),mezzo=v=>v-Math.round(v*2)/2,gira=v=>Math.atan2(Math.sin(v),Math.cos(v))
 /** dove va il piede i quando il corpo sarà avanzato di o metri: gradino k, posizione di lato l, direzione a */
 function meta(i,o){
  const S=style.scala,Z=S.asse==='z',m=(i?.098:-.098)*height*root.scale.y,c=Math.cos(SC.a),n=Math.sin(SC.a)
  return {k:Math.round(S.U+(SC.cs*o+(1-SC.lega)*m*(Z?n:c)*S.verso)/S.run),l:SC.l+SC.cl*o+m*(Z?c:n),a:SC.a}
 }
 function gradini(sp,a,dt,x,z){
  const S=style.scala;if(!S||style.sit||style.lift||style.auto){SC.w=0;SC.u=null;return}
  const Z=S.asse==='z',s=Z?z:x,l=Z?x:z,nuova=SC.u==null||SC.da!==S.da||SC.asse!==S.asse||Math.abs(S.U-SC.u)>1.5||Math.abs(l-SC.l)>1.2
  let D=0;const da=nuova?0:gira(a-SC.a)
  if(nuova){SC.cs=(Z?-Math.cos(a):Math.sin(a))*S.verso;SC.cl=Z?Math.sin(a):-Math.cos(a);SC.fi=(now.step||0)-.08;for(const f of SC.F)f.m=null}
  else{
   const e=(s-SC.s)*S.verso,n=l-SC.l;D=Math.hypot(e,n)
   // il verso gira per angolo: anche tornando indietro esattamente dritti i piedi cambiano direzione
   if(D>1e-5){const v=Math.atan2(SC.cl,SC.cs),q=v+gira(Math.atan2(n,e)-v)*(1-Math.exp(-dt*12));SC.cs=Math.cos(q);SC.cl=Math.sin(q)}
  }
  SC.u=S.U;SC.da=S.da;SC.asse=S.asse;SC.s=s;SC.l=l;SC.a=a;SC.w=S.w;SC.d=SC.cs<-.25?-1:1
  // un gradino per passo finché il passo resta di lunghezza umana; quasi di traverso si cammina normalmente sul gradino
  const lungo=T.MathUtils.lerp(1.3,2.3,L.run)*height,c=Math.abs(SC.cs),lead=.7+.15*clip(SC.cs*4,-1,1);SC.Lc=Math.min(lungo,2*S.run/Math.max(c,.02));SC.lega=smooth(c*lungo/(2*S.run),.95,1.2)
  const cammino=D+Math.abs(da)*.16;SC.fi+=cammino/SC.Lc
  if(nuova||cammino>1e-5)SC.fi+=mezzo((SC.d*S.U+lead)/2-SC.fi)*SC.lega*(nuova?1:1-Math.exp(-dt*3-D*7))
  SC.g=clip(SC.g+(sp<.06&&Math.abs(da)<dt*.4?dt*4.5:-dt*7),0,1)
  const avanti=lead/2*SC.Lc
  for(let i=0;i<2;i++){
   const f=SC.F[i],c=SC.fi+i*.5,m=Math.floor(c)
   if(f.m==null||m>f.m+1){f.m=m;f.p=meta(i,avanti-(c-m)*SC.Lc);f.t=null}
   else if(m>f.m){f.p=f.t||meta(i,avanti);f.t=null;f.m=m}
   f.fr=clip(c-f.m,0,.9999)
   if(f.fr>1-VOLO){const e=(f.fr-1+VOLO)/VOLO;if(!f.t||e<.8){const t=meta(i,avanti+(1-f.fr)*SC.Lc);if(f.t&&e>.45)t.k=f.t.k;f.t=t}}else f.t=null
  }
  // il ciclo delle braccia e del bacino segue i gradini
  if(now.step!=null)now.step=((now.step+giro(.08+SC.fi-now.step)*(1-Math.exp(-dt*22*SC.w)))%1+1)%1
 }
 /** caviglia, piede e dita del piede i (0 sinistro, 1 destro) sulla scala */
 function posa(f,i,a){
  const S=style.scala,F=SC.F[i],P=F.p,Q=F.t||P,Z=S.asse==='z',h=k=>S.low+clip(k+1,0,S.n)*S.rise,sm=v=>smooth(v,0,1),fr=F.fr
  const e=F.t?(fr-1+VOLO)/VOLO:0,h0=h(P.k),h1=h(Q.k),d=h1>h0?1:h1<h0?-1:SC.d,via=q=>T.MathUtils.smootherstep(q,0,1),su=q=>h0+(h1-h0)*(d>0?sm(q*1.3):sm((q-.3)/.7))+(h1===h0?.05:d>0?.07:.045)*Math.sin(Math.PI*q),g=sm(SC.g),r=e<.5?0:1
  const passo=via(e)+(r-via(e))*g,y=su(e)+((r?h1:h0)-su(e))*g,l=P.l+(Q.l-P.l)*passo,volta=clip(gira(P.a+gira(Q.a-P.a)*passo-a),-.7,.7)
  // tallone: si stacca alla fine dell'appoggio; scendendo la punta tocca per prima
  const stacco=d>0?.62*sm((fr-.42)/.2)*(1-sm(e/.8)):.5*sm((fr-.42)/.2)*(1-sm(e/.6)),punta=SC.d>0||SC.lega<.5?0:.4*(e?sm((e-.55)/.45):1-sm(fr/.12)),fi=(stacco+punta)*(1-g*(e?1:.85))
  const s=S.da+S.verso*((P.k+(Q.k-P.k)*passo+.5)*S.run+(SC.d>0?.015:-.055)*Math.abs(SC.cs)),A=SC.A[i]
  capQ.setFromAxisAngle(wX.set(1,0,0),-fi);root.getWorldQuaternion(q1).premultiply(q3.setFromAxisAngle(wY.set(0,1,0),-volta))
  A.copy(f.va).multiplyScalar(root.scale.y).applyQuaternion(capQ).applyQuaternion(q1);A.y+=y+f.hb*root.scale.y
  if(Z){A.x+=l;A.z+=s}else{A.x+=s;A.z+=l}
  SC.q[i].copy(q1).multiply(capQ).multiply(f.r0)
  capQ.setFromAxisAngle(wX,-fi*(e?.6*sm(e*4)*(1-sm((e-.8)/.2)):0));SC.t[i].copy(q1).multiply(capQ).multiply(f.t0);return A
 }
 /** porta un osso all'orientamento q nel mondo, con peso k */
 function orienta(b,q,k){b.parent.getWorldQuaternion(q2).invert().multiply(q);b.quaternion.slerp(q2,k)}
 function stride(x,z,a,sp,dt){
  const ds=Math.hypot(x-L.x,z-L.z),da=Math.atan2(Math.sin(a-L.a),Math.cos(a-L.a))
  const valid=L.active&&dt>0&&dt<.2&&ds<.12+dt*Math.max(10,sp*1.6)&&Math.abs(da)<.85
  const k=1-Math.exp(-dt*12),speed=valid&&sp>.001&&ds>1e-6?ds/dt:sp
  L.lock=valid&&(ds>1e-6||sp<.02)
  L.turn=damp(L.turn,valid?clip(da/dt,-5,5):0,k)
  L.acc=damp(L.acc,valid?clip((speed-L.v)/dt,-15,15):0,k)
  L.x=x;L.z=z;L.a=a;L.v=speed
  if(!L.active){
   L.run=w.Run/Math.max(.001,1-w.Idle)
   L.fast=acts.Stride.weight/Math.max(.001,w.Walk)
   if(w.Run>.5)now.step=(acts.Run.time/acts.Run.getClip().duration+.74)%1
  }
  const pivot=Math.abs(L.turn)*(1-smooth(speed,0,.8))
  const move=damp(1-w.Idle,Math.max(clip(speed/.9,0,1),pivot*.076),1-Math.exp(-dt*(speed>.1?15:11)))
  L.fast=damp(L.fast,smooth(speed,.98,2.1),k);L.run=damp(L.run,smooth(speed,2.05,3.8),k)
  w.Idle=1-move;w.Run=move*L.run;w.Walk=move-w.Run
  const walk=acts.Walk,fast=acts.Stride,run=acts.Run,A=walk.getClip(),C=fast.getClip()
  // Passaggio tallone-punta misurato sulle clip. Nella corsa il piede sinistro arriva un quarto di ciclo dopo.
  const len=T.MathUtils.lerp(A.speed*A.duration,C.speed*C.duration,L.fast)*1.08
  const sprint=smooth(speed,4.2,7.4)*L.run
  const meters=T.MathUtils.lerp(len,2.82+.45*sprint,L.run)*height*Math.max(move,.32)
  const travel=Math.max(speed,pivot*.24),advance=Math.min(2.85,travel/meters)*dt
  if(now.step==null)now.step=.26+(root.id%2)*.5
  now.step=(now.step+(style.back?-advance:advance)+1)%1
  walk.timeScale=fast.timeScale=run.timeScale=0
  walk.time=now.step*A.duration;fast.time=now.step*C.duration
  // Allunga soprattutto il volo, conservando la velocità della suola in appoggio.
  run.time=(now.step+.26-.022*sprint*Math.sin(now.step*4*Math.PI))%1*run.getClip().duration
  acts.Idle.setEffectiveWeight(w.Idle);walk.setEffectiveWeight(w.Walk*(1-L.fast));fast.setEffectiveWeight(w.Walk*L.fast);run.setEffectiveWeight(w.Run)
 }
 // Assi del personaggio, anche se il genitore dell'osso ha già ruotato.
 function relative(b,q){
  q.copy(b.quaternion)
  for(let p=b.parent;p&&p!==root;p=p.parent)q.premultiply(p.quaternion)
  return q
 }
 function tilt(b,x,y,z){
  if(!b)return
  relative(b.parent,q2)
  q1.setFromEuler(rot.set(x,y,z,'YXZ')).multiply(q2);b.quaternion.premultiply(q2.invert().multiply(q1))
 }
 function balance(dt){
  const t=L.t+=dt,idle=w.Idle,move=1-idle,breath=Math.sin(t*1.56+.21*Math.sin(t*.51)),shift=Math.sin(.91*t+.28*Math.sin(t*.45))
  const bank=clip(L.turn*L.v*.013,-.19,.19),push=L.acc*.006*(style.back?-1:1)
  model.position.x=height*.016*shift*idle
  tilt(B.Spine1,-push+.009*breath*idle-SC.w*(SC.d>0?.1:-.015)*(1-.6*idle),-L.turn*.021,-bank+.024*shift*idle)
  const swing=-Math.cos((now.step-.03)*Math.PI*2)*move*(.024+.046*smooth(L.v,1,6))
  tilt(B.LeftArm,swing,0,0);tilt(B.RightArm,-swing,0,0)
  for(let i=0;i<curl.length;i++){
   const h=curl[i];h.b.quaternion.copy(h.rest).multiply(q1.setFromAxisAngle(h.axis,h.amount*(1+.1*breath*idle+.5*w.Run)))
  }
 }
 function glance(dt){
  const t=L.t,idle=w.Idle,scene=root.parent
  let target=style.talkTo // facoltativo, coordinate x,z e quota eyeY degli occhi
  // Il passante che parla viene aggiornato prima dell'avatar. È già rivolto verso di lui.
  if(style.talk&&street&&scene?.parent?.isScene&&speakers.get(scene.parent)!==speaker)speakers.set(scene.parent,speaker)
  let eyeY=target?.eyeY
  if(!target&&hero&&style.talk&&scene?.isScene){
   const q=speakers.get(scene)
   if(q?.style.talk&&q.root.parent?.parent===scene&&q.root.position.distanceToSquared(root.position)<22){
    target=q.root.position;eyeY=target.y+1.68*q.height
   }
  }
  let side=0,up=0
  if(target&&Number.isFinite(target.x)&&Number.isFinite(target.z)){
   const x=target.x-L.x,z=target.z-L.z,rel=Math.atan2(x,-z)-L.a
   side=clip(Math.atan2(Math.sin(rel),Math.cos(rel)),-1,1)
   if(Number.isFinite(eyeY))up=clip(Math.atan2(eyeY-root.position.y-1.68*height,Math.max(.4,Math.hypot(x,z))),-.32,.32)
  }
  const k=1-Math.exp(-dt*7)
  L.focus=damp(L.focus,target||style.talk?1:0,k)
  const beat=Math.floor(t*.71),g=idle*(1-.75*L.focus)
  const yaw=side*.8+.066*g*Math.sin(beat*4.12)+.027*L.turn,pitch=up*.8-SC.w*(SC.d>0?.08:.2)*(1-.7*idle)+.029*g*Math.sin(beat*2.31)
  L.glance=damp(L.glance,yaw,k);L.nod=damp(L.nod,pitch,k)
  let sy=L.glance,sp=L.nod
  if(L.focus&&B.Head){
   relative(B.Head,q1).multiply(capRest)
   fw.set(0,0,-1).applyQuaternion(q1)
   sy-=L.focus*Math.atan2(fw.x,-fw.z);sp-=L.focus*Math.asin(clip(fw.y,-1,1))
  }
  tilt(B.Head,sp,-sy,.01*g*Math.sin(.82*t))
  // L'iride sta nell'atlante: scatti brevi e più rapidi del movimento della testa.
  const e=eyes.value,f=1-Math.exp(-dt*32),tick=Math.floor(t*1.76)
  e.x+=(-clip((side-L.glance)*.044+.0024*g*Math.sin(tick*3.71),-.009,.009)-e.x)*f
  e.y+=(-clip((up-L.nod)*.044+.0015*g*Math.sin(tick*2.13),-.006,.006)-e.y)*f
 }
 // Due ossa in spazio mondo, la scarpa conserva il rollio della clip. IK dei veicoli separata.
 function plant(f,down){
  const h=f.hip,k=f.knee,b=f.foot
  const p=from.setFromMatrixPosition(h.matrixWorld),u=el.setFromMatrixPosition(k.matrixWorld).sub(p)
  const v=at.setFromMatrixPosition(b.matrixWorld).sub(p).sub(u)
  const l=u.length(),r=v.length(),axis=mid.copy(u).add(v)
  const pole=wX.copy(u).addScaledVector(axis,-u.dot(axis)/axis.lengthSq())
  pole.x+=.018*Math.sin(L.a);pole.z-=.018*Math.cos(L.a)
  axis.x+=f.dx;axis.z+=f.dz;axis.y+=f.dy+down
  const d=clip(axis.length(),.001,l+r);axis.normalize()
  pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  const a=clip((l*l+d*d-r*r)/(2*d),-l,l)
  const thigh=wY.copy(axis).multiplyScalar(a).addScaledVector(pole,Math.sqrt(Math.max(0,l*l-a*a)))
  const shin=wZ.copy(axis).multiplyScalar(d).sub(thigh)
  q1.setFromRotationMatrix(wM.extractRotation(h.parent.matrixWorld))
  q2.copy(q1).multiply(h.quaternion);q3.copy(q2).multiply(k.quaternion)
  capQ.setFromUnitVectors(u.normalize(),thigh.normalize()).multiply(q2)
  capR.setFromUnitVectors(v.normalize(),shin.normalize()).multiply(q3)
  h.quaternion.copy(q1.invert().multiply(capQ));k.quaternion.copy(capQ.invert().multiply(capR))
  if(f.yaw)q3.premultiply(q1.setFromAxisAngle(UP,f.yaw))
  b.quaternion.premultiply(q3).premultiply(capR.invert())
 }
 function soleY(f){
  let low=Infinity
  if(!f.sole?.length)return f.toe.matrixWorld.elements[13]-.003*height
  for(let i=0;i<f.sole.length;i++){
   const s=f.sole[i],m=(s.toe?f.toe:f.foot).matrixWorld.elements,p=s.p
   low=Math.min(low,m[1]*p.x+m[5]*p.y+m[9]*p.z+m[13])
  }
  return low
 }
 function support(){
  root.updateMatrixWorld(true)
  const W=SC.w,sc=style.scala,scale=height*root.scale.y,move=1-w.Idle
  // sulle scale il bacino segue la linea dei gradini, non la rampa del suolo
  const base=root.matrixWorld.elements[13]+(W?W*(sc.low+clip(sc.U+1,0,sc.n)*sc.rise-.018*scale-root.matrixWorld.elements[13]):0)
  // In corsa c'è una fase di volo: il bacino sale anche quando nessun piede tocca terra.
  const wave=now.step*Math.PI*4,hip=B.Hips.matrixWorld.elements[13]
  const rise=.097+.012*move*Math.cos(wave-4.4)
  const dy=base+(legs[0].len+T.MathUtils.lerp(rise,.005+.052*Math.cos(wave),w.Run))*scale-hip
  let down=0
  for(let i=0;i<2;i++){
   const f=legs[i],p=(now.step+i*.5)%1,t=f.toe.matrixWorld.elements
   const idle=move<.01&&L.v<.02&&Math.abs(L.turn)<.03
   const load=smooth(p,.08+.03*L.run,.129)*(1-smooth(p,.575-.198*L.run,.68-.25*L.run))
   const k=idle?1:load*(L.v>.01||Math.abs(L.turn)>.08?1:smooth(move,.015,.25))
   if(!L.lock||!k||!f.pin||idle!==f.idle){f.x=t[12];f.z=t[14];f.a=L.a}
   f.pin=L.lock&&k>0;f.idle=idle
   let dx=f.x-t[12],dz=f.z-t[14]
   // Lascia andare l'appoggio se il percorso cambia più di quanto possa seguire la gamba.
   const stretch=Math.hypot(dx,dz),limit=.225*scale
   if(stretch>limit){dx*=limit/stretch;dz*=limit/stretch;f.x=t[12]+dx;f.z=t[14]+dz}
   const floor=base-soleY(f)-dy,lift=.026*scale*move*smooth(p,.57,.73)*(1-smooth(p,.8,.97))
   const s=f.foot.matrixWorld.elements,rx=t[12]-s[12],rz=t[14]-s[14]
   f.yaw=clip(Math.atan2(Math.sin(L.a-f.a),Math.cos(L.a-f.a)),-.5,.5)*k
   const c=1-Math.cos(f.yaw),u=Math.sin(f.yaw)
   f.dx=dx*k+c*rx-u*rz;f.dz=dz*k+c*rz+u*rx
   f.dy=Math.max(floor+lift,Math.max(-.06*scale,floor)*k)
   if(W){const A=posa(f,i,L.a);f.dx+=(A.x-s[12]-f.dx)*W;f.dz+=(A.z-s[14]-f.dz)*W;f.dy+=(A.y-s[13]-dy-f.dy)*W}
   const h=f.hip.matrixWorld.elements,l=f.len*scale*.9996
   const reach=l*l-(s[12]+f.dx-h[12])**2-(s[14]+f.dz-h[14])**2
   down=Math.max(down,h[13]-s[13]-f.dy-Math.sqrt(Math.max(0,reach)))
  }
  down=Math.min((.045+.1*W)*scale,down)
  model.position.y+=(dy-down)/root.scale.y
  for(let i=0;i<2;i++){
   const f=legs[i]
   if(Math.abs(f.dx)+Math.abs(f.dz)+Math.abs(f.dy)+down>.00001)plant(f,down)
   if(W){orienta(f.foot,SC.q[i],W);orienta(f.toe,SC.t[i],W)}
  }
  stand+=(hip+dy-down-base-stand)*.2
 }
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
 let cap=null,dressed=0,guanti=0;const worn=[],infilati=[]
 function rider(){
  if(style.casco&&(!cap||(cap.userData.di||0)!==(typeof style.casco==='function'?style.casco:0))){if(cap)root.remove(cap);cap=(typeof style.casco==='function'?style.casco:helmet)();cap.userData.casco=1;cap.userData.di=typeof style.casco==='function'?style.casco:0;root.add(cap)}
  if(cap){cap.visible=!!style.casco;if(cap.visible&&B.Head){root.updateWorldMatrix(true,false);B.Head.updateWorldMatrix(true,false);root.getWorldQuaternion(capR).invert();B.Head.getWorldQuaternion(cap.quaternion).premultiply(capR).multiply(capRest);B.Head.getWorldPosition(cap.position);root.worldToLocal(cap.position);cap.position.add(capV.set(0,.088,-.022).applyQuaternion(cap.quaternion))}}
  // chi guida la moto senza tuta porta comunque i guanti di pelle
  const mani=style.casco&&!style.tuta?1:0
  if(mani!==guanti){guanti=mani;if(mani)model.traverse(o=>{if(o.isMesh&&o.material.map&&/body/.test(o.material.name)&&!/head/.test(o.material.name)){const m=o.material.clone();m.defines={...m.defines,GUANTI:''};m.onBeforeCompile=o.material.onBeforeCompile;m.customProgramCacheKey=o.material.customProgramCacheKey;infilati.push([o,o.material,m]);o.material=m}});else{for(const [o,was,m] of infilati){if(o.material===m)o.material=was;m.dispose()}infilati.length=0}}
  if((style.tuta||0)!==(dressed||0)){
   // 1 = pelle nera da moto, un colore = tuta da kart
   for(const [o,m] of worn){o.material.dispose();o.material=m}worn.length=0;dressed=style.tuta
   if(dressed)model.traverse(o=>{if(o.isMesh&&/body/.test(o.material.name)&&!/head/.test(o.material.name)){const m=o.material.clone();m.map=m.normalMap=null;m.color.setHex(dressed>1?dressed:0x0e0f11);m.roughness=dressed>1?.78:.46;m.metalness=.04;m.onBeforeCompile=o.material.onBeforeCompile;m.customProgramCacheKey=o.material.customProgramCacheKey;worn.push([o,o.material]);o.material=m}})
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
 // cestino della spesa nella mano sinistra: braccio giù, dita chiuse sul manico, la vasca resta dritta
 let sporta=null
 function cestino(){
  if(!style.cesto||!B.LeftHand){if(sporta)sporta.visible=false;return}
  point('LeftArm','LeftForeArm',V3(.02,-1,-.2),1);point('LeftForeArm','LeftHand',V3(.16,-1,-.08),1);point('LeftHand','LeftHandMiddle1',V3(.1,-1,0),1)
  for(const f of ['Index','Middle','Ring','Pinky']){const h='LeftHand'+f;point(h+1,h+2,V3(.1,-.75,.65),1);point(h+2,h+3,V3(.05,.35,.95),1)}
  if(!sporta)front.add(sporta=cosa('cestino'));sporta.visible=true;root.updateWorldMatrix(true,true);inv.copy(front.matrixWorld).invert();(B.LeftHandMiddle1||B.LeftHand).getWorldPosition(at).applyMatrix4(inv);sporta.position.set(at.x+.01,at.y-.035,at.z);sporta.rotation.set(0,0,0)
 }
 // ombrello aperto: gomito piegato, pugno all'altezza del petto, asta quasi dritta che segue il vento e il passo
 let pioggia=null
 function ombrello(){
  if(!style.ombrello||!B.RightHand||style.gesto||style.phone||style.hands||style.fall){if(pioggia)pioggia.visible=false;return}
  point('RightArm','RightForeArm',V3(.12,-1,.1),1);point('RightForeArm','RightHand',V3(.62,.72,-.34),1);point('RightHand','RightHandMiddle1',V3(.75,.5,-.45),1)
  for(const f of ['Index','Middle','Ring','Pinky']){const h='RightHand'+f;point(h+1,h+2,V3(.35,-.15,-1),1);point(h+2,h+3,V3(-1,-.15,-.1),1)}
  if(!pioggia||pioggia.colore!==style.ombrello){pioggia?.removeFromParent();pioggia=cosa('ombrello',style.ombrello-1);pioggia.colore=style.ombrello;front.add(pioggia)}
  pioggia.visible=true;root.updateWorldMatrix(true,true);inv.copy(front.matrixWorld).invert();B.RightHandMiddle1.getWorldPosition(at);if(B.RightHandMiddle3){B.RightHandMiddle3.getWorldPosition(mid);at.lerp(mid,.55);B.RightHandMiddle2.getWorldPosition(mid);at.lerp(mid,-.25)}at.applyMatrix4(inv);pioggia.position.set(at.x,at.y+.01,at.z);pioggia.rotation.set(-.1+Math.sin(performance.now()*.0021+style.ombrello)*.02,0,.13)
 }
 // paletta dei Carabinieri: 1 = giù lungo il fianco, 2 = alt, 3 = può andare. La mano passa da una posa all'altra senza scatti
 let segnale=null;const PAL=[null,[[.16,-1,.02],[.1,-.86,-.5],[.06,-.8,-.6],[-.12,-1,.06]],[[.42,.12,-.9],[.02,.94,-.34],[.02,1,-.12],[-.95,-.28,-.28]],[[.3,-.55,-.78],[.1,.28,-.95],[.1,.72,-.69],[-.12,-1,.06]]],pv=[0,1,2,3].map(()=>new T.Vector3()),pq=new T.Quaternion(),pm=new T.Matrix4(),pw=[new T.Vector3(),new T.Vector3(),new T.Vector3()]
 function paletta(dt){
  if(!style.paletta||!B.RightHand||style.gesto||style.hands||style.fall||style.armed||now.draw>.05){if(segnale)segnale.visible=false;now.pal=0;return}
  const P=PAL[style.paletta],k=now.pal?1-Math.exp(-dt*7):1;now.pal=(now.pal||0)+dt
  P.forEach((v,i)=>{fw.set(...v);if(style.paletta===3&&i<3)fw.x+=Math.sin(now.pal*5.2)*(i?.62:.2);pv[i].lerp(fw.normalize(),k)})
  point('RightArm','RightForeArm',V3(-pv[0].z,pv[0].y,pv[0].x),1);point('RightForeArm','RightHand',V3(-pv[1].z,pv[1].y,pv[1].x),1);point('RightHand','RightHandMiddle1',V3(.5-pv[1].z*.8,pv[1].y*.7,pv[1].x*.6-.1),1)
  if(style.paletta===2||pv[3].x<-.2)point('LeftArm','LeftForeArm',V3(-pv[3].z,pv[3].y,pv[3].x),1),point('LeftForeArm','LeftHand',V3(.1-pv[3].z,pv[3].y+.12,pv[3].x),1)
  for(const f of ['Index','Middle','Ring','Pinky']){const h='RightHand'+f;point(h+1,h+2,V3(.35,-.15,-1),1);point(h+2,h+3,V3(-1,-.15,-.1),1)}
  if(!segnale)front.add(segnale=cosa('paletta'));segnale.visible=true;root.updateWorldMatrix(true,true);inv.copy(front.matrixWorld).invert();B.RightHandMiddle1.getWorldPosition(at);if(B.RightHandMiddle2){B.RightHandMiddle2.getWorldPosition(mid);at.lerp(mid,.5)}segnale.position.copy(at.applyMatrix4(inv))
  pw[1].copy(pv[2]).normalize();pw[2].set(0,0,-1).addScaledVector(pw[1],pw[1].z).normalize();pw[0].crossVectors(pw[1],pw[2]);segnale.quaternion.setFromRotationMatrix(pm.makeBasis(pw[0],pw[1],pw[2]))
 }
 // gesti quotidiani (gesti.js): la mano destra segue il percorso, l'oggetto sta tra le dita, la testa accompagna
 let presa=null,chino=0;const MQ=[],GQ=[0,0,0,0,0,0].map(()=>new T.Quaternion()),GB=['RightArm','RightForeArm','RightHand','LeftArm','LeftForeArm','LeftHand'],PUNTA=[0,-.055,-.3],PO=new T.Vector3(),PX=new T.Vector3(),PY=new T.Vector3(),PZ=new T.Vector3(),PQ=new T.Quaternion(),PF=new T.Quaternion(),PM=new T.Matrix4(),PE=new T.Euler(-.18,0,0),bocca=[0,0,0],POLO=new T.Vector3(.75,-.8,.35),POLOS=new T.Vector3(-.75,-.8,.35)
 function gesto(){
  const g=style.gesto;chino=0;if(!g){if(presa)presa.visible=false;return}
  if(g.tipo==='manette'){
   // mani dietro la schiena, testa bassa
   if(presa)presa.visible=false;const k=T.MathUtils.smoothstep(g.t,.1,.7),N=['RightArm','RightForeArm','RightHand','LeftArm','LeftForeArm','LeftHand'];N.forEach((n,i)=>B[n]&&(MQ[i]??=new T.Quaternion()).copy(B[n].quaternion))
   for(const [s,l] of [[1,'Right'],[-1,'Left']])limb(l+'Arm',l+'ForeArm',l+'Hand',[s*.045+root.position.x,.97+root.position.y,.2+root.position.z],new T.Vector3(s*.7,-.25,.8))
   if(k<1)N.forEach((n,i)=>{if(B[n]){const q=B[n].quaternion.clone();B[n].quaternion.copy(MQ[i]).slerp(q,k)}});point('Neck','Head',V3(.05,1,-.42),k*.8);return
  }
  root.updateWorldMatrix(true,true);inv.copy(front.matrixWorld).invert();if(B.Head){B.Head.getWorldPosition(tp).applyMatrix4(inv);bocca[0]=tp.x+.035;bocca[1]=tp.y+.005;bocca[2]=tp.z-(g.tipo==='trancio'?.145:.2)}
  const m=mano(g,bocca,style.sit*.33),{p,G}=m,k=m.bocca;GB.forEach((n,i)=>B[n]&&GQ[i].copy(B[n].quaternion))
  if(G.due){
   // un peso posato in basso si prende piegando schiena e gambe: 1 = chinato, 2 = accovacciato
   if(G.china){const d=Math.hypot(1.42*height-p[1],p[2]);chino=T.MathUtils.smoothstep(d,.64,1.06)+T.MathUtils.smoothstep(d,1.06,1.5)}
   // vassoio o piatto: una mano per lato, dita sotto il bordo
   for(const [s,l] of [[1,'Right'],[-1,'Left']]){limb(l+'Arm',l+'ForeArm',l+'Hand',[p[0]+s*(G.largo||.215)+root.position.x,p[1]+(G.su||-.03)+root.position.y,p[2]+(G.su?.02:.075)+root.position.z],new T.Vector3(s*.8,-.75,.4));point(l+'Hand',l+'HandMiddle1',G.giu?V3(1,-.12,-s*.06):V3(1,.02,-s*.42),1);for(const f of ['Index','Middle','Ring','Pinky']){const h=l+'Hand'+f;point(h+1,h+2,G.giu?V3(.45,-1,0):V3(.8,-.05,-s*.7),1);point(h+2,h+3,G.giu?V3(-.8,-.5,0):V3(.6,.1,-s*.8),1)}}
   if(m.peso<1)GB.forEach((n,i)=>{if(B[n])B[n].quaternion.copy(GQ[i].slerp(B[n].quaternion,m.peso))})
   if(G.guarda)point('Neck','Head',V3(.42,1,0),m.peso*.7)
   if(presa&&(presa.tipo!==m.vista||presa.vuoto!==!!g.vuoto)){front.remove(presa);presa=null}
   if(m.vista&&!presa){presa=cosa(m.vista,g.vuoto);presa.tipo=m.vista;presa.vuoto=!!g.vuoto;front.add(presa)}
   if(presa){presa.visible=true;presa.position.set(p[0],p[1],p[2]);presa.rotation.set(0,0,0)}return
  }
  if(g.mancina){
   // la stessa presa, con la sinistra
   if(presa)presa.visible=false;limb('LeftArm','LeftForeArm','LeftHand',[-p[0]+root.position.x,p[1]+root.position.y,p[2]+root.position.z],POLOS);point('LeftHand','LeftHandMiddle1',V3(1,-.05,.3),1);for(const f of ['Index','Middle','Ring','Pinky']){const h='LeftHand'+f;point(h+1,h+2,V3(.85,-.25,.55),1);point(h+2,h+3,V3(.55,-.4,.8),1)}
   if(m.peso<1)GB.forEach((n,i)=>{if(B[n])B[n].quaternion.copy(GQ[i].slerp(B[n].quaternion,m.peso))});if(G.guarda)point('Neck','Head',V3(.3,1,-.06),m.peso*.7);return
  }
  limb('RightArm','RightForeArm','RightHand',[p[0]+root.position.x,p[1]+root.position.y,p[2]+root.position.z],POLO)
  // la pistola della benzina va da sola verso il buco del serbatoio e la mano la segue: il palmo resta sull'impugnatura
  const buco=G.cosa==='pistola'&&g.buco&&g.infila>0&&B.RightHandMiddle1?g.buco:null
  if(buco){const giu=T.MathUtils.smoothstep(g.infila,0,1)*(buco.pende||0),palmo=V3(1,-.22-Math.tan(giu)*.8,-.12);point('RightHand','RightHandMiddle1',palmo,1);root.updateWorldMatrix(true,true);B.RightHandMiddle1.getWorldPosition(mid).applyMatrix4(inv);versoIlBuco(g,buco)
   for(let i=0;i<2;i++){for(let j=0;j<3;j++)p[j]+=PO.getComponent(j)-mid.getComponent(j);limb('RightArm','RightForeArm','RightHand',[p[0]+root.position.x,p[1]+root.position.y,p[2]+root.position.z],POLO);point('RightHand','RightHandMiddle1',palmo,1);root.updateWorldMatrix(true,true);B.RightHandMiddle1.getWorldPosition(mid).applyMatrix4(inv)}}
  const oggetto=g.cosa||G.cosa,tiene=!!oggetto&&!/carta|soldi|pistola/.test(oggetto)
  // quanto manca al braccio disteso, misurato dalla spalla di chi sta dritto
  if(buco||g.tipo==='apre'){const t=buco?PO:{x:g.meta[0],y:g.meta[1],z:g.meta[2]};chino=T.MathUtils.smoothstep(Math.hypot(t.x-.19,t.y-1.42*height,t.z),.5,.82)*(buco?T.MathUtils.smoothstep(g.infila,0,1):1)}
  if(!buco)point('RightHand','RightHandMiddle1',tiene?V3(.62-.35*k,.12+.35*k,-.75):G.cosa==='pistola'?V3(1,-.22,-.12):V3(1,-.05,-.3),1)
  for(const f of ['Index','Middle','Ring','Pinky']){const h='RightHand'+f;point(h+1,h+2,tiene?V3(.35-.4*k,0,-1):G.cosa==='pistola'?V3(.3,-.9,-.35):V3(.85,-.25,-.55),1);point(h+2,h+3,tiene?V3(-.5,0,-.75):G.cosa==='pistola'?V3(-.8,-.5,-.3):V3(.55,-.4,-.8),1)}
  if(m.peso<1)GB.forEach((n,i)=>{if(B[n]){B[n].quaternion.copy(GQ[i].slerp(B[n].quaternion,m.peso))}})
  if(k>.01)point('Neck','Head',G.beve?V3(-.12*k,1,0):V3(.2*k,1,0),k*.8);else if(G.guarda)point('Neck','Head',V3(.38,1,.06),m.peso*.8)
  if(presa&&presa.tipo!==m.vista){front.remove(presa);presa=null}
  if(m.vista&&!presa){presa=cosa(m.vista);presa.tipo=m.vista;front.add(presa)}
  if(presa){presa.visible=true;root.updateWorldMatrix(true,true);inv.copy(front.matrixWorld).invert();B.RightHand.getWorldPosition(at).applyMatrix4(inv);(B.RightHandMiddle1||B.RightHand).getWorldPosition(mid).applyMatrix4(inv)
   if(tiene){presa.position.copy(at).lerp(mid,1.05);presa.position.x-=.045;presa.position.y+=.01;presa.rotation.set(G.cannuccia?.12*k:G.beve?.15+1.15*k:.5*k,0,0)}
   else if(buco){presa.position.copy(PO);presa.quaternion.copy(PQ);presa.children[0]?.userData.leva?.(g.infila>1.9?1:0)}
   else if(m.vista==='pistola'){presa.position.copy(at).lerp(mid,1);presa.position.y-=.004;presa.rotation.set(-.18,0,0)}
   else{fw.copy(mid).sub(at).normalize();presa.position.copy(mid).addScaledVector(fw,.085);presa.position.y-=.008;presa.rotation.set(0,0,-.25)}}
 }
 /** posa della pistola tra la mano e il foro: infila 0 = in mano, 1 = davanti al foro, 2 = dentro fino in fondo. Lascia posizione e giro in PO e PQ */
 function versoIlBuco(g,b){
  const u=T.MathUtils.smoothstep(g.infila,0,1),k=T.MathUtils.smoothstep(g.infila-1,0,1),[fx,fz]=b.f,a=b.pende||0
  PX.set(-fz,0,fx);PZ.set(-fx*Math.cos(a),Math.sin(a),-fz*Math.cos(a));PY.crossVectors(PZ,PX);PQ.setFromRotationMatrix(PM.makeBasis(PX,PY,PZ))
  PO.set(...PUNTA).applyQuaternion(PQ).negate().add(PY.set(...b.p)).addScaledVector(PZ.set(...b.d),b.fondo*k-.13*(1-k)).applyMatrix4(inv);front.getWorldQuaternion(PF).invert();PQ.premultiply(PF)
  PX.copy(mid);PX.y-=.004;PO.lerpVectors(PX,PO,u);PF.setFromEuler(PE);PQ.slerp(PF,1-u)
 }
 /** dove sta nel mondo l'oggetto che ha in mano (per il tubo della pompa), o null */
 const stretta=out=>presa?.visible?presa.localToWorld(out.set(0,-.012,.14)):null
 /** punto della bocca della pistola nel mondo, o null se non è in mano */
 function muzzle(out){return weapon?.visible?weapon.localToWorld(out.set(0,BARREL[weapon.kind][0],-BARREL[weapon.kind][1])):null}
 // front = dove guarda il busto: camminando di lato le gambe girano, petto e arma no
 const front=new T.Group();root.add(front)
 const localDir=new T.Vector3(),frontQ=new T.Quaternion()
 const V3=(f,u,r)=>localDir.set(r,u,-f).applyQuaternion(front.getWorldQuaternion(frontQ))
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
 // mano o piede fino a un punto del mondo, con peso k
 const mondo=new T.Vector3()
 function arto(s,piede,w,pole,k){
  if(k<=.001||!w)return;const N=piede?[s+'UpLeg',s+'Leg',s+'Foot']:[s+'Arm',s+'ForeArm',s+'Hand'];if(!B[N[0]])return;const keep=k<1?N.map(n=>B[n].quaternion.clone()):null
  root.updateWorldMatrix(true,true);inv.copy(front.matrixWorld).invert();mondo.set(...w).applyMatrix4(inv).add(root.position);limb(...N,[mondo.x,mondo.y,mondo.z],pole)
  if(keep)N.forEach((n,i)=>{const q=B[n].quaternion.clone();B[n].quaternion.copy(keep[i]).slerp(q,k)})
 }
 /** salire e scendere da un veicolo (salita.js): altezza del bacino, piedi e mani ai punti dati */
 function coreo(A){
  root.updateWorldMatrix(true,true);const sc=root.scale.y,y0=root.getWorldPosition(from).y;B.Hips.getWorldPosition(tp);model.position.y+=(T.MathUtils.lerp(stand*sc,A.seat,A.giu)-(tp.y-y0))/sc
  ;['Left','Right'].forEach((s,i)=>{const o=i?1:-1,p=A.polo?.[i];arto(s,1,A.piedi[i],p?new T.Vector3(o*p[0],p[1],p[2]):new T.Vector3(o*.22,.55,-1),1);const g=A.punte?.[i];point(s+'Foot',s+'ToeBase',V3(g==null?1:Math.cos(g),-.42+.3*(1-A.piano[i]),g==null?o*.14:Math.sin(g)),1)
   arto(s,0,A.mani[i],new T.Vector3(o*.7,-1,.3),A.km[i]);const k=A.km[i];if(k>.3)for(const f of ['Index','Middle','Ring','Pinky']){point(s+'Hand'+f+1,s+'Hand'+f+2,V3(.8,-.6,-o*.3),k*.7);point(s+'Hand'+f+2,s+'Hand'+f+3,V3(-.1,-1,-o*.3),k*.7)}})
  // lo sguardo può girare rispetto al busto (scherma): A.testa in radianti, + verso destra
  if(A.testa&&B.Head){root.updateWorldMatrix(true,true);const w=B.Head.getWorldQuaternion(new T.Quaternion()).premultiply(NR.setFromAxisAngle(NY,-A.testa));B.Head.quaternion.copy(B.Head.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(w))}
 }
 const sp0=w=>Math.abs(w||0)
 // ---- nuoto (nuoto.js): il corpo ruota attorno al bacino, che sta alla quota N.y; bracciate.js dà le direzioni di braccia e gambe ----
 let fuoriAcqua=0;const NR=new T.Quaternion(),NY=new T.Vector3(0,1,0),NV=new T.Vector3(),DITA=['Index','Middle','Ring','Pinky'],TUFFO={testa:[0,1,.12],schiena:[0,1,-.05],braccio:[.1,1,.04],mano:[-.05,1,0],coscia:[.03,-1,.02],piede:[.02,-1,-.16]}
 function nuota(N,x,z,a){
  const h=N.h,s=T.MathUtils.smoothstep(h,0,1),tuffo=N.stile==='tuffo',b=tuffo?null:bracciata(N.stile,N.t,N.e),W=v=>V3(v[2],v[1],v[0])
  front.rotation.y=0;root.rotation.set(-Math.PI/2*s+(b?b.becco*(N.stile==='galla'?1:s):0)+N.becco*(.25+.75*s)-(N.esce!=null?.32*Math.sin(Math.min(1,N.esce/.75)*Math.PI):0),-a,0);if(b)root.quaternion.multiply(NR.setFromAxisAngle(NY,-b.rollio*s));root.updateWorldMatrix(true,true)
  if(N.esce==null){
   const S=b?.schiena||TUFFO.schiena;point('Spine','Spine1',W(S),1);point('Spine1','Spine2',W(S),1);point('Neck','Head',W(b?.testa||TUFFO.testa),1)
   for(const [n,o] of [['Left',-1],['Right',1]]){
    const l=b?.[n],v=(k,m=0)=>l?W(l[k]):V3(TUFFO[k][2],TUFFO[k][1],TUFFO[k][0]*o),alto=l?Math.max(0,l.braccio[1]):1,q=l?l.braccio:null
    // la clavicola accompagna il braccio che si allunga oltre la testa
    if(B[n+'Shoulder'])point(n+'Shoulder',n+'Arm',V3(q?q[2]*.35:.05,.62*alto,o),.85)
    point(n+'Arm',n+'ForeArm',v('braccio'),1);point(n+'ForeArm',n+'Hand',l?W(l.avambraccio):v('braccio'),1);point(n+'Hand',n+'HandMiddle1',v('mano'),1)
    for(const f of DITA)for(const k of [1,2])point(n+'Hand'+f+k,n+'Hand'+f+(k+1),v('mano'),.8)
    point(n+'UpLeg',n+'Leg',v('coscia'),1);point(n+'Leg',n+'Foot',l?W(l.gamba):v('coscia'),1);point(n+'Foot',n+'ToeBase',v('piede'),1)
   }
  }else{
   // si tira su dal bordo: mani piatte, spinta, un piede, poi l'altro
   const k=N.esce,E=N.bordo,fx=Math.sin(E.a),fz=-Math.cos(E.a),e=(p,q)=>T.MathUtils.smoothstep(k,p,q),su=e(.2,.56),chino=Math.sin(Math.PI*e(.2,1));point('Spine','Spine1',V3(.55*chino,1,0),1);point('Spine1','Spine2',V3(.75*chino,1,0),1);point('Neck','Head',V3(.15,1,0),1)
   for(const [n,o] of [['Left',-1],['Right',1]]){const q=o>0?e(.4,.66):e(.6,.9);const die=o<0?e(.44,.62)*(1-e(.74,.9)):0;point(n+'UpLeg',n+'Leg',V3(.12+.25*su-.95*die,-1,o*.12),1);point(n+'Leg',n+'Foot',V3(-.3-.35*su-1.1*die,-1,0),1);point(n+'Foot',n+'ToeBase',V3(-.2,-1,o*.1),1)
    if(q>0){const w=o>0?.3:.62,X=E.p[0]+fx*w-fz*o*.12,Z=E.p[2]+fz*w+fx*o*.12;arto(n,1,[X-fx*.5*(1-q),E.y+.1-.5*(1-q)+.2*Math.sin(q*Math.PI),Z-fz*.5*(1-q)],new T.Vector3(o*.25,.4,-1),q);point(n+'Foot',n+'ToeBase',V3(1,-.42,o*.16),q)}}
  }
  root.position.set(x,N.y-stand,z);root.updateWorldMatrix(true,true);B.Hips.getWorldPosition(NV);root.position.x+=x-NV.x;root.position.y+=N.y+(b?b.su*s:0)-NV.y;root.position.z+=z-NV.z
  if(N.esce!=null){const k=N.esce,E=N.bordo,fx=Math.sin(E.a),fz=-Math.cos(E.a),w=T.MathUtils.smoothstep(k,.02,.16)*(1-T.MathUtils.smoothstep(k,.6,.8));for(const [n,o] of [['Left',-1],['Right',1]]){arto(n,0,[E.p[0]+fx*.1-fz*o*.24,E.y+.05,E.p[2]+fz*.1+fx*o*.24],new T.Vector3(o*.9,.1,.6),w);point(n+'Hand',n+'HandMiddle1',V3(1,-.1,-o*.25),w)}
   for(const [n,o] of [['Left',-1],['Right',1]]){const q=o>0?T.MathUtils.smoothstep(k,.4,.66):T.MathUtils.smoothstep(k,.6,.9);if(q>0){const d=o>0?.3:.62,X=E.p[0]+fx*d-fz*o*.12,Z=E.p[2]+fz*d+fx*o*.12;arto(n,1,[X-fx*.5*(1-q),E.y+.1-.5*(1-q)+.2*Math.sin(q*Math.PI),Z-fz*.5*(1-q)],new T.Vector3(o*.25,.4,-1),q);point(n+'Foot',n+'ToeBase',V3(1,-.42,o*.16),q)}}}
  else if(N.h<.5&&N.fondo!=null)for(const n of ['Left','Right']){B[n+'Foot'].getWorldPosition(NV);if(NV.y<N.fondo+.1)arto(n,1,[NV.x,N.fondo+.1,NV.z],new T.Vector3(n==='Left'?-.25:.25,.6,-1),1)}
 }
 // ---- scavalcare un cancello (scavalco.js): il bacino segue la traccia, mani e piedi vanno ai loro appoggi ----
 function scavalcata(G,x,z){
  const t=traccia(G.k,G),p=t.piega,L=p*.62,cL=Math.cos(L),sL=Math.sin(L),W=(f,u,r)=>V3(f*cL-u*sL,f*sL+u*cL,r),Q=v=>[G.cx+G.nx*v[0]-G.nz*v[2],G.y0+v[1],G.cz+G.nz*v[0]+G.nx*v[2]]
  front.rotation.y=0;root.rotation.set(-L,-Math.atan2(G.nx,-G.nz),0);root.quaternion.multiply(NR.setFromAxisAngle(NV.set(0,0,1),t.rollio*.5));root.position.set(x,G.y0+t.y-stand,z);root.updateWorldMatrix(true,true)
  point('Spine','Spine1',V3(.28*p,1,.12*t.rollio),1);point('Spine1','Spine2',V3(.4*p,1,.2*t.rollio),1);point('Neck','Head',W(.3+.25*p,1,0),1)
  B.Hips.getWorldPosition(NV);const h=Q([t.s,t.y,0]);root.position.x+=h[0]-NV.x;root.position.y+=h[1]-NV.y;root.position.z+=h[2]-NV.z
  for(const [i,n,o] of [[0,'Left',-1],[1,'Right',1]]){
   const m=t.mani[i],q=t.piedi[i];arto(n,1,Q(q),new T.Vector3(o*(.3+Math.abs(q[2])*.5),.45,-1),q[3]);const su=Math.max(0,Math.min(1,(q[1]-.12)/.4));point(n+'Foot',n+'ToeBase',W(1,-.42+.12*su,o*.16),1)
   if(m[3]>.01){arto(n,0,Q([m[0],m[1]+.04,m[2]]),new T.Vector3(o*.8,G.h>1.6&&G.k<.34?-1:.2,.5),m[3]);point(n+'Hand',n+'HandMiddle1',W(1,-.22,-o*.2),m[3]);for(const f of DITA){point(n+'Hand'+f+1,n+'Hand'+f+2,W(.5,-1,0),m[3]*.9);point(n+'Hand'+f+2,n+'Hand'+f+3,W(-.5,-1,0),m[3]*.9)}}
  }
 }
 // ---- raccordo: quando la posa calcolata salta (si siede, afferra, finisce un gesto) il corpo ci arriva in un attimo invece che di scatto ----
 const J={on:false,t:1,dur:.3,ult:0,p:new T.Vector3(),off:new T.Vector3(),raw:new T.Vector3(),fin:new T.Vector3(),rq:new T.Quaternion(),fq:new T.Quaternion(),oq:new T.Quaternion(),pre:new T.Vector3(),preq:new T.Quaternion(),pass:0,passp:0}
 /** rimette le ossa come le aveva lasciate la posa, senza il raccordo */
 function sciogli(){
  if(!J.on)return;J.on=false;for(const s of save)if(s.raw)s.b.quaternion.copy(s.raw);root.rotation.x=root.rotation.z=0
 }
 const angolo=(a,b)=>2*Math.acos(Math.min(1,Math.abs(a.dot(b))))
 function raccorda(dt){
  const ora=performance.now(),nuovo=!J.ult||ora-J.ult>400||root.position.distanceToSquared(J.raw)>1.4;J.ult=ora
  if(!dt&&!nuovo)return
  let salto=0
  for(const s of save){
   const q=s.b.quaternion;if(!s.raw){s.raw=q.clone();s.pre=q.clone();s.fin=q.clone();s.off=new T.Quaternion();s.pas=0;continue}
   // `pre` = da dove misurare lo stacco: la posa di adesso se è saltata, quella di prima se si stava solo muovendo (altrimenti il corpo resta indietro di un fotogramma)
   const v=angolo(q,s.raw),su=!nuovo&&v>.16+2.2*s.pas;if(su)salto=Math.max(salto,v);s.pre.copy(su?q:s.raw);s.pas=v;s.raw.copy(q)
  }
  const vr=angolo(root.quaternion,J.rq),vp=root.position.distanceTo(J.raw),sr=vr>.2+2.2*J.pass,sp=vp>.035+2.2*J.passp;if(!nuovo&&(sr||sp))salto=Math.max(salto,vr,vp*2,.2)
  J.preq.copy(sr?root.quaternion:J.rq);J.pre.copy(sp?root.position:J.raw);J.pass=vr;J.passp=vp;J.rq.copy(root.quaternion);J.raw.copy(root.position)
  if(nuovo)J.t=J.dur
  else if(salto){
   J.t=0;J.dur=.2+.16*Math.min(1,salto/1.4);for(const s of save)s.off.copy(s.fin).multiply(q1.copy(s.pre).invert())
   J.oq.copy(J.fq).multiply(q1.copy(J.preq).invert());J.off.copy(J.fin).sub(J.pre)
  }
  if(J.t<J.dur){
   J.t+=dt;const k=1-T.MathUtils.smootherstep(J.t/J.dur,0,1),cose=[weapon,cell,snack,presa].filter(o=>o?.visible),m=B.RightHandMiddle1||B.RightHand
   if(cose.length){front.updateWorldMatrix(true,true);inv.copy(front.matrixWorld).invert();m.getWorldPosition(at).applyMatrix4(inv)}
   J.on=true
   for(const s of save){s.b.quaternion.premultiply(q1.identity().slerp(s.off,k))}
   root.quaternion.premultiply(q1.identity().slerp(J.oq,k));root.position.addScaledVector(J.off,k)
   if(cose.length){front.updateWorldMatrix(true,true);inv.copy(front.matrixWorld).invert();m.getWorldPosition(el).applyMatrix4(inv).sub(at);for(const o of cose)o.position.add(el)}
   if(cap?.visible)rider()
  }
  for(const s of save)s.fin.copy(s.b.quaternion);J.fq.copy(root.quaternion);J.fin.copy(root.position)
 }
 function pose(x,z,a,walk=0,jump=0,dt=.016){
  // il corpo sale e scende dal marciapiede
  const gy=root.parent?.isScene||root.parent?.parent?.isScene||root.parent?.parent?.parent?.isScene?style.suolo??ground(x,z):0
  now.y=now.y==null||Math.abs(now.y-gy)>.5?gy:now.y+(gy-now.y)*Math.min(1,dt*14)
  now.twist+=((sp0(walk)>.3?style.twist:0)-now.twist)*Math.min(1,dt*8)
  root.position.set(x,.012+now.y+(jump||0),z);root.rotation.y=-a-now.twist;front.rotation.y=now.twist
  placed=true;if(!ready)return
  if(!model.visible)model.visible=true
  const sp=Math.abs(walk||0)
  now.draw=T.MathUtils.clamp(now.draw+(style.armed?dt:-dt)/.45,0,1)
  now.phone+=((style.phone||style.eat?1:0)-now.phone)*Math.min(1,dt*7);now.t=(now.t||0)+(style.eat?dt:0);now.ear+=((style.eat?.62+.34*Math.sin(now.t*4):style.phone===2?1:0)-now.ear)*Math.min(1,dt*7)
  // Le pose speciali continuano a usare i tempi e le miscele originali.
  const free=acts.Walk&&acts.Stride&&acts.Run&&!jump&&!style.nuoto&&!style.scavalca&&!fuoriAcqua&&!style.sit&&!style.astride&&!style.lift&&!style.reach&&!style.auto
   &&!(style.punch>.01||style.rise>.01||style.swing>.01||style.fall||now.fall>.01||style.armed||now.draw||now.ready>.01||style.phone||style.eat||now.phone>.01||style.hands||now.hands>.01||style.look||now.look>.01||style.hit>.01||style.lame>.05||style.hold||now.clutch>.02||Math.abs(now.twist)>.01)
  sciogli()
  if(L.active)restore()
  else for(let i=0;i<save.length;i++)save[i].last.copy(save[i].b.quaternion)
  if(free)stride(x,z,a,sp,dt)
  else{
   eyes.value.set(0,0);L.acc=L.turn=L.glance=L.nod=L.focus=0
   const target=sp<.25||style.nuoto||style.scavalca?'Idle':sp<3?'Walk':'Run'
   for(const k in w){w[k]+=((k===target?1:0)-w[k])*Math.min(1,dt*7);acts[k]?.setEffectiveWeight(w[k])}
  if(acts.Stride){
   // passo tranquillo e passo svelto camminano in fase e si mescolano con la velocità: il piede d'appoggio resta fermo a terra
   const a=acts.Walk,b=acts.Stride,A=a.getClip(),C=b.getClip(),v=Math.max(sp,.5),f=T.MathUtils.smoothstep(v,A.speed,C.speed),step=(A.speed*A.duration*(1-f)+C.speed*C.duration*f)*T.MathUtils.clamp(.45+.55*v/A.speed,.62,1)
   now.step=(((now.step||0)+(sp>.05?sp*dt/step*(style.back?-1:1):0))%1+1)%1;a.timeScale=b.timeScale=0;a.time=now.step*A.duration;b.time=now.step*C.duration;a.setEffectiveWeight(w.Walk*(1-f));b.setEffectiveWeight(w.Walk*f)
  }
  // passo sincronizzato con la velocità reale: niente piedi che scivolano
  if(acts.Run)acts.Run.timeScale=T.MathUtils.clamp(sp/5.5,.7,1.5)
  }
  L.a=a;gradini(sp,a,dt,x,z)
  if(SC.w&&free&&now.step!=null){const c=q=>q.getClip().duration;acts.Walk.time=now.step*c(acts.Walk);acts.Stride.time=now.step*c(acts.Stride);acts.Run.time=(now.step+.26)%1*c(acts.Run)}
  mixer.update(dt)
  // Il mixer non riscrive le tracce ferme. All'uscita da una posa recupera l'ultimo
  // valore della clip, altrimenti può restare un ginocchio piegato o un polso girato.
  for(let i=0;i<save.length;i++){
   const s=save[i],q=s.b.quaternion
   if(L.active||!q.equals(s.last))s.q.copy(q)
   else if(free)q.copy(s.q)
  }
  L.active=free
  if(free)balance(dt)
  if(Math.abs(now.twist)>.01){yaw('Spine',now.twist*.55);yaw('Spine1',now.twist*.45)}
  if(style.fall>.5){if(!now.drop)now.dir=style.fallDir||1;now.drop=Math.min(1,now.drop+dt/.62);now.fall=now.drop**2.2}else{now.drop=0;now.fall+=(0-now.fall)*Math.min(1,dt*3)}now.aim+=((now.draw>.55?style.aim:0)-now.aim)*Math.min(1,dt*16);now.ready+=((now.draw>.5&&style.fall<.5?1:0)-now.ready)*Math.min(1,dt*9);now.load+=((style.reload>0&&style.reload<.97?1:0)-now.load)*Math.min(1,dt*9)
  root.rotation.order='YXZ';root.rotation.x=0
  if(w.Idle>.05&&!style.sit&&now.ready>.02){
   // fermi in piedi rilassati, non in guardia come il soldato
   const k=w.Idle*.75*now.ready;for(const s of ['Left','Right']){const o=(s==='Left'?-1:1)*(.07+.1*now.ready*(.4+.6*now.aim));point(s+'UpLeg',s+'Leg',V3(.03,-1,o),k);point(s+'Leg',s+'Foot',V3(-.03,-1,0),k);point(s+'Foot',s+'ToeBase',V3(1,-.45,o*3),k)}
  }
  if(style.sit>0)for(const s of ['Left','Right']){const o=s==='Left'?-.12:.12;point(s+'UpLeg',s+'Leg',V3(1,.16,o),style.sit);point(s+'Leg',s+'Foot',style.tuck?V3(1,-.12,0):style.sedia?V3(.12,-1,o*.3):V3(.75,-.66,0),style.sit);if(style.tuck)point(s+'Foot',s+'ToeBase',V3(.55,.85,0),style.sit);else if(style.sedia)point(s+'Foot',s+'ToeBase',V3(1,-.4,o),style.sit);if(style.wheel){const cl=style.clacson&&s==='Right';point(s+'Arm',s+'ForeArm',cl?V3(.88,-.45,-o*2.2):V3(.7,-.75,-o),style.sit);point(s+'ForeArm',s+'Hand',cl?V3(1,.18,-o*2.8):V3(1,.3,-o*1.4),style.sit)}}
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
  if(style.auto){const A=style.auto;point('Spine','Spine1',V3(A.f*.6,1,A.r*.6),1);point('Spine1','Spine2',V3(A.f,1,A.r),1);point('Neck','Head',V3(A.f*.42+.04-(A.su||0),1,A.r*.3),.8)}
  if(style.swing>.01){
   // la gamba passa sopra la sella, busto in avanti e mani sul manubrio
   const k=style.swing,s=style.swingLeft?'Left':'Right',o=style.swingLeft?-1:1;point(s+'UpLeg',s+'Leg',V3(-.75,-.2+.35*k,o*.75),k);point(s+'Leg',s+'Foot',V3(-.6,-.35,o*.55),k);point('Spine','Spine1',V3(.6,1,0),k*.8);point('Neck','Head',V3(.1,1,0),k*.5)
   for(const q of ['Left','Right']){point(q+'Arm',q+'ForeArm',V3(.7,-.75,q==='Left'?-.2:.2),k*.9);point(q+'ForeArm',q+'Hand',V3(1,-.25,0),k*.9)}
  }
  if(style.reach>0){point('LeftArm','LeftForeArm',V3(.8,-.7,-.15),style.reach);point('LeftForeArm','LeftHand',V3(1,-.15,0),style.reach)}
  if(style.punch>.01&&B.LeftArm&&B.RightArm){
   const u=1-Math.min(1,style.punch),hand=style.punchHand<0?-1:1
   const s=hand>0?'Right':'Left',other=hand>0?'Left':'Right',o=hand>0?1:-1
   // 3 fasi: caricamento (0..0.22), estensione esplosiva del pugno (0.22..0.55), rientro (0.55..1)
   const wind=u<.22?Math.sin(u/.22*Math.PI/2):u<.38?1-(u-.22)/.16:0
   const hit=u<.18?0:u<.42?Math.sin((u-.18)/.24*Math.PI/2):u<.72?1:Math.max(0,1-(u-.72)/.28)
   const guard=u<.8?Math.min(1,u/.15):Math.max(0,1-(u-.8)/.2)
   const tw=(hit*.58-wind*.36)*hand
   yaw('Spine',tw*.45);yaw('Spine1',tw*.55)
   point('Spine','Spine1',V3(.22*hit-.08*wind,1,0),Math.max(hit,wind)*.9)
   point('Neck','Head',V3(.12*hit,1,0),guard*.6)
   if(wind>hit){
    point(s+'Arm',s+'ForeArm',V3(-.52,-.12,o*.45),wind)
    point(s+'ForeArm',s+'Hand',V3(.68,.28,-o*.34),wind)
   }else if(hit>.01){
    point(s+'Arm',s+'ForeArm',V3(1,.16,-o*.18),hit)
    point(s+'ForeArm',s+'Hand',V3(1,.06,-o*.1),hit)
   }
   if(guard>.01){
    point(other+'Arm',other+'ForeArm',V3(.52,-.48,-o*.32),guard*.9)
    point(other+'ForeArm',other+'Hand',V3(.62,.68,o*.48),guard*.9)
   }
  }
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
   // sulla barella: braccia lungo i fianchi e gambe unite
   if(style.composto>0)for(const s of ['Left','Right']){const o=s==='Left'?-1:1,q=style.composto;point(s+'UpLeg',s+'Leg',V3(0,-1,o*.05),q);point(s+'Leg',s+'Foot',V3(0,-1,0),q);point(s+'Arm',s+'ForeArm',V3(.05,-1,o*.14),q);point(s+'ForeArm',s+'Hand',V3(.16,-1,-o*.1),q)}
  }
  // chi è fermo e libero fa i suoi gesti: ogni mossa finisce prima di passare alla successiva
  {const l=style.mosse,io=l&&sp<.05&&(free||now.talk>.02)&&!style.talk&&!style.sit&&!style.gesto;now.libero=(now.libero||0)+((io?1:0)-(now.libero||0))*Math.min(1,dt*4)
   if(now.libero>.02&&l){now.mt=(now.mt||0)+dt;let g=MOSSE[l[(now.mi||0)%l.length]];if(now.mt>(g.dur||7)){now.mt=0;now.mi=(now.mi||0)+1;g=MOSSE[l[now.mi%l.length]]}
    const k=now.libero*(g.dur?1:Math.min(1,(7-now.mt)));g.f(now.mt,style.seme||.3,(b,c,d,w)=>{if(B[b]&&B[c])point(b,c,V3(d[0],d[1],d[2]),w*k)})}else now.mt=0}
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
  if(free)glance(dt);if(legs.length===2&&(free||SC.w&&!jump&&now.fall<.01&&!style.fall)){if(!free)L.lock=false;support()}
  if(sack||style.bag){if(!sack){sack=bag();root.add(sack)}sack.visible=!!style.bag&&!style.sit;const q=B.Spine2||B.Spine1||B.Spine;if(q){q.updateWorldMatrix(true,false);q.getWorldPosition(tp);root.updateWorldMatrix(true,false);root.worldToLocal(tp);sack.position.set(tp.x,tp.y-.1,tp.z+.21)}}
  // alza il braccio sinistro e gira il polso: il quadrante guarda gli occhi
  now.look=(now.look||0)+((style.look?1:0)-(now.look||0))*Math.min(1,dt*6)
  if(now.look>.01&&B.LeftHand){
   const k=now.look;point('LeftArm','LeftForeArm',V3(.62,-.8,-.12),k);point('LeftForeArm','LeftHand',V3(.62,.42,.86),k);point('LeftHand','LeftHandMiddle1',V3(.5,.36,.9),k);point('Neck','Head',V3(.5,.95,-.04),k*.8)
   if(!handUp||handUp.B!==B)handUp={B,v:V3up(B.LeftHand,model)}
   B.LeftForeArm.updateWorldMatrix(true,true);B.LeftHand.getWorldPosition(at);B.LeftForeArm.getWorldPosition(el);B.Head.getWorldPosition(mid)
   const z=wZ.copy(at).sub(el).normalize(),y=wY.copy(handUp.v).applyQuaternion(B.LeftHand.getWorldQuaternion(capR)),want=wX.copy(mid).sub(at);y.addScaledVector(z,-y.dot(z)).normalize();want.addScaledVector(z,-want.dot(z)).normalize()
   const g=Math.atan2(new T.Vector3().crossVectors(y,want).dot(z),y.dot(want))*k
   for(const [n,q] of [['LeftForeArm',1]]){const o=B[n];o.getWorldQuaternion(capR).premultiply(capQ.setFromAxisAngle(z,g*q));o.quaternion.copy(o.parent.getWorldQuaternion(capQ).invert().multiply(capR));o.updateWorldMatrix(false,true)}
  }
  if(now.phone>.01){
   const e=now.ear,m=(a,b)=>a+(b-a)*e
   point('RightArm','RightForeArm',V3(m(.45,.35),m(-.9,-.75),m(.06,.5)),now.phone);point('RightForeArm','RightHand',V3(m(.8,.12),m(.55,1),m(-.38,-.5)),now.phone);point('Neck','Head',V3(m(.45,.05),1,m(.05,.16)),now.phone)
  }
  if(iron)for(const o of Object.values(iron))o.visible=false
  if(style.lift){
   const k=style.k,L=style.lift;iron??={}
   if(L==='bench'||L==='spinte'){
    // sdraiato: gambe piegate coi piedi a terra, bilanciere dal petto a braccia tese
    root.rotation.x=Math.PI/2;root.updateWorldMatrix(true,true)
    for(const s of ['Left','Right']){const o=s==='Left'?-1:1;point(s+'UpLeg',s+'Leg',V3(.1,-1,o*.3),1);point(s+'Leg',s+'Foot',V3(-1,-.12,0),1);point(s+'Foot',s+'ToeBase',V3(-.2,-1,o*.1),1)
     point(s+'Arm',s+'ForeArm',V3(-.25+1.25*k,-.45*(1-k)-.05,o*(1-.6*k)),1);point(s+'ForeArm',s+'Hand',V3(1,-.02,o*(.16-.06*k)),1)}
    point('Neck','Head',V3(.12,1,0),1)
   }else if(L==='sole'){
    // sul lettino: gambe distese, schiena appoggiata allo schienale alzato, braccia lungo i fianchi
    root.rotation.x=Math.PI/2;root.updateWorldMatrix(true,true)
    for(const s of ['Left','Right']){const o=s==='Left'?-1:1;point(s+'UpLeg',s+'Leg',V3(.05,-1,o*.1),1);point(s+'Leg',s+'Foot',V3(-.05,-1,o*.03),1);point(s+'Foot',s+'ToeBase',V3(.8,-.55,o*.3),1)}
    point('Spine','Spine1',V3(.3,1,0),1);point('Spine1','Spine2',V3(.56,1,0),1);point('Neck','Head',V3(.75,1,0),1)
    for(const s of ['Left','Right']){const o=s==='Left'?-1:1;point(s+'Arm',s+'ForeArm',V3(-.52,-1,o*.26),1);point(s+'ForeArm',s+'Hand',V3(-.05,-1,-o*.03),1)}
   }else if(L==='letto'){
    // sdraiato a letto: gambe distese, braccia lungo i fianchi, testa sul cuscino
    root.rotation.x=Math.PI/2;root.updateWorldMatrix(true,true)
    for(const s of ['Left','Right']){const o=s==='Left'?-1:1;point(s+'UpLeg',s+'Leg',V3(.05,-1,o*.09),1);point(s+'Leg',s+'Foot',V3(-.05,-1,o*.03),1);point(s+'Foot',s+'ToeBase',V3(.75,-.6,o*.3),1);point(s+'Arm',s+'ForeArm',V3(-.03,-1,o*.24),1);point(s+'ForeArm',s+'Hand',V3(.16,-1,-o*.02),1)}
    point('Spine','Spine1',V3(.02,1,0),1);point('Spine1','Spine2',V3(.06,1,0),1);point('Neck','Head',V3(.34,1,0),1)
   }else if(L==='crunch'){
    // addominali: schiena a terra, ginocchia piegate, mani alla testa, le spalle si staccano dal tappetino
    root.rotation.x=Math.PI/2;root.updateWorldMatrix(true,true)
    for(const s of ['Left','Right']){const o=s==='Left'?-1:1;point(s+'UpLeg',s+'Leg',V3(.88,-.5,o*.16),1);point(s+'Leg',s+'Foot',V3(-.6,-.72,0),1);point(s+'Foot',s+'ToeBase',V3(-.12,-1,o*.08),1)}
    point('Spine','Spine1',V3(.3*k,1,0),1);point('Spine1','Spine2',V3(.85*k,1,0),1);point('Neck','Head',V3(.12+1.05*k,1,0),1)
    for(const s of ['Left','Right']){const o=s==='Left'?-1:1;point(s+'Arm',s+'ForeArm',V3(.3+.5*k,.62-.2*k,o*.95),1);point(s+'ForeArm',s+'Hand',V3(-.1+.7*k,.75,-o*.98),1)}
   }else if(L==='curl'){
    for(const s of ['Left','Right']){const o=s==='Left'?-1:1;point(s+'Arm',s+'ForeArm',V3(.1+.12*k,-1,o*.14),1);point(s+'ForeArm',s+'Hand',V3(.2+Math.sin(k*Math.PI)*.8+.25*k,-1+1.85*k,o*(.1-.12*k)),1)}
   }else if(L==='squat'){
    const q=1-k;for(const s of ['Left','Right']){const o=s==='Left'?-1:1;point(s+'UpLeg',s+'Leg',V3(1.15*q+.03,-1+.72*q,o*(.14+.2*q)),1);point(s+'Leg',s+'Foot',V3(-.5*q,-1,o*.02),1);point(s+'Foot',s+'ToeBase',V3(1,-.42,o*.3),1)}
    point('Spine','Spine1',V3(.55*q+.03,1,0),1);point('Neck','Head',V3(.12,1,0),1)
    for(const s of ['Left','Right']){const o=s==='Left'?-1:1;point(s+'Arm',s+'ForeArm',V3(-.35,-.75,o*.75),1);point(s+'ForeArm',s+'Hand',V3(.12,1,o*.28),1)}
   }
   root.updateWorldMatrix(true,true);inv.copy(root.matrixWorld).invert();B.LeftHandMiddle1?.getWorldPosition(at);(B.LeftHandMiddle1||B.LeftHand).getWorldPosition(at).applyMatrix4(inv);(B.RightHandMiddle1||B.RightHand).getWorldPosition(mid).applyMatrix4(inv)
   if(L==='curl'||L==='spinte'){for(const [n,p] of [['l',at],['r',mid]]){if(!iron[n])root.add(iron[n]=dumbbell());iron[n].visible=true;iron[n].position.copy(p)}}
   else if(L==='bench'||L==='squat'){if(!iron.b)root.add(iron.b=barbell());iron.b.visible=true;iron.b.position.copy(at).add(mid).multiplyScalar(.5);if(L==='squat')iron.b.position.z=Math.max(iron.b.position.z,.02)}
  }
  // chi cammina a fatica: schiena un po' curva, sguardo a terra
  if(style.curvo){point('Spine','Spine1',V3(.3,1,0),style.curvo);point('Spine1','Spine2',V3(.42,1,0),style.curvo);point('Neck','Head',V3(.4,1,0),style.curvo)}
  // si china quanto serve per arrivare a un punto basso (lo sportellino della benzina): schiena in avanti e ginocchia piegate
  now.piega=(now.piega||0)+((style.gesto?chino:0)-(now.piega||0))*Math.min(1,dt*(chino>1||now.piega>1?8:4.5))
  if(now.piega>.01){const k=Math.min(1,now.piega),e=Math.max(0,now.piega-1);point('Spine','Spine1',V3(.5*k+.3*e,1,0),1);point('Spine1','Spine2',V3(.85*k+.4*e,1,0),1);point('Neck','Head',V3(1.1*k,1,.12*k),1);for(const [s,o] of [['Left',-1],['Right',1]]){point(s+'UpLeg',s+'Leg',V3(.62*k+.02+1.1*e,-1+.72*e,o*(.08+.06*k+.22*e)),1);point(s+'Leg',s+'Foot',V3(-.5*k-.18*e,-1,o*.02),1);point(s+'Foot',s+'ToeBase',V3(1,-.42,o*.22),1)}}
  if(style.scavalca){hold();scavalcata(style.scavalca,x,z);fuoriAcqua=2;raccorda(dt);strap();return}
  if(style.nuoto){hold();nuota(style.nuoto,x,z,a);fuoriAcqua=2;raccorda(dt);strap();return}
  if(fuoriAcqua){fuoriAcqua--;root.rotation.x=root.rotation.z=0}
  hold();gesto();cestino();ombrello();paletta(dt);rider()
  // piedi sempre appoggiati a terra: misuro la punta del piede più bassa e correggo l'altezza del corpo
  if(now.fall>.01){
   // corpo a terra: ruota sulla schiena e appoggia il bacino
   root.rotation.x=now.dir*Math.PI/2*now.fall;root.position.y+=.13*now.fall
  }else if(style.lift==='bench'||style.lift==='spinte'||style.lift==='crunch'||style.lift==='letto'||style.lift==='sole'){root.position.y+=style.seat;model.position.y=-lib[kind].y*height}
  else if(style.auto&&B.Hips)coreo(style.auto)
  else if(style.sit>0&&B.Hips){
   root.updateWorldMatrix(true,true);B.Hips.getWorldPosition(tp);const h=tp.y-root.getWorldPosition(from).y
   model.position.y+=T.MathUtils.lerp(stand,style.seat,style.sit)-h
   // mentre ci si alza o ci si siede i piedi restano appoggiati a terra, mai sotto l'asfalto
   if(!style.astride&&(style.sit<1||style.rise>.01)&&B.LeftFoot){root.updateWorldMatrix(true,true);inv.copy(root.matrixWorld).invert();for(const s of ['Left','Right']){B[s+'Foot'].getWorldPosition(tp).applyMatrix4(inv);if(tp.y<.1){limb(s+'UpLeg',s+'Leg',s+'Foot',[tp.x+root.position.x,.1+root.position.y,tp.z+root.position.z],new T.Vector3((s==='Left'?-1:1)*.25,.6,-1));point(s+'Foot',s+'ToeBase',V3(1,-.42,(s==='Left'?-1:1)*.12),1)}}}
   // in moto: mani sulle manopole e piedi sulle pedane, misurati sul modello
   if(style.astride)for(const s of ['Left','Right']){const o=s==='Left'?-1:1
    if(style.grip){const g=style.grips?.[o<0?0:1],[x,y,z]=g||[o*style.grip[0],style.grip[1],style.grip[2]];limb(s+'Arm',s+'ForeArm',s+'Hand',[x,y,z],new T.Vector3(o*.75,-.7,.25));point(s+'Hand',s+'HandMiddle1',V3(.8,-.6,-o*.12),1);for(const f of ['Index','Middle','Ring','Pinky']){const h=s+'Hand'+f;point(h+1,h+2,V3(.35,-1,0),1);point(h+2,h+3,V3(-.9,-.5,0),1)}}
    if(style.peg||style.pegs){const [x,y,z]=style.pegs?.[o<0?0:1]||[o*style.peg[0],style.peg[1],style.peg[2]];limb(s+'UpLeg',s+'Leg',s+'Foot',[x,y,z],new T.Vector3(o*.3,.5,-1));point(s+'Foot',s+'ToeBase',V3(1,-.32,o*.12),1)}
   }
  }else if(toes.length&&!jump&&!SC.w&&(!free||legs.length!==2)){
   root.updateMatrixWorld(true);let low=Infinity
   for(const b of toes){b.getWorldPosition(tp);low=Math.min(low,tp.y)}
   model.position.y-=(low-(root.position.y+.035))*Math.min(1,dt*12)
   if(B.Hips){B.Hips.getWorldPosition(tp);stand+=(tp.y-root.position.y-stand)*.2}
  }
  raccorda(dt);strap()
 }
 /** orologio comprato: sta sul polso vero, sotto la manica, che si tira su quando si guarda l'ora (manica.js) */
 function strap(){
  if((style.watch??null)!==(wrist?.i??null)){wrist?.o.removeFromParent();wrist=style.watch==null?null:{i:style.watch,o:bought(style.watch)};if(wrist){cuff??=manica(kind,lib[kind].scene,model)||{k:1.08,cx:0,cy:0,set(){}};wrist.o.name='polso';wrist.o.scale.setScalar(cuff.k);root.add(wrist.o)}else cuff?.set(0)}
  if(!wrist||!B.LeftHand||!B.LeftForeArm)return
  const m=now.look||0;cuff.set(m*m*(3-2*m))
  if(!foreUp||foreUp.B!==B)foreUp={B,v:V3up(B.LeftForeArm,model)}
  const h=B.LeftHand,e=B.LeftForeArm;root.updateWorldMatrix(true,true);inv.copy(root.matrixWorld).invert()
  h.getWorldPosition(at).applyMatrix4(inv);e.getWorldPosition(el).applyMatrix4(inv);const z=wZ.copy(el).sub(at).normalize()
  const y=wY.copy(foreUp.v).applyQuaternion(e.getWorldQuaternion(capR)).transformDirection(inv);y.addScaledVector(z,-y.dot(z)).normalize()
  wrist.o.quaternion.setFromRotationMatrix(wM.makeBasis(wX.crossVectors(y,z),y,z));wrist.o.position.copy(at).addScaledVector(z,POSTO).addScaledVector(wX,cuff.cx).addScaledVector(y,cuff.cy)
 }
 return {root,pose,style,muzzle,muscle,stretta}
}
