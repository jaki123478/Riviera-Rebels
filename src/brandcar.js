import {ombraUnica} from './ombraauto.js'
import {resta} from './sonno.js'
import * as T from 'three'
import {glb as loader} from './draco.js'
import {motion} from './realcar.js'
import {vehicleFinish,vehiclePaint} from './pbr.js'
import {grezzi} from './grezzi.js'
import {splitAxles,fourWheels,rimBacks} from './ruote.js'
// Auto del traffico:
// - BMW: modellata in Blender per questo gioco
// - Porsche 911 Carrera 4S: "(FREE) Porsche 911 Carrera 4S" di Karol Miklas (Sketchfab), CC-BY-SA-4.0
// - Dodge Challenger: dal repository HoanghoDev/3dmodel
import bmwUrl from './assets/cars/bmw.glb'
import porscheUrl from './assets/cars/free_porsche_911_carrera_4s.glb'
import dodgeUrl from './assets/cars/dodge_challenger.glb'
// - LC-GT3: auto originale del progetto LibreCorsa, AGPL-3.0-or-later (vedi CREDITI.md)
import lcUrl from './assets/cars/lc_gt3.glb'
// - auto di tutti i giorni: modelli CC-BY (autori e link in CREDITI.md), alleggeriti con tools/car_convert.py
import punto from './assets/cars/city/punto.glb'
import cinquecento from './assets/cars/city/cinquecento.glb'
import logan from './assets/cars/city/logan.glb'
import e36 from './assets/cars/city/e36.glb'
import m3e30 from './assets/cars/city/m3e30.glb'
import mercedes_e from './assets/cars/city/mercedes_e.glb'
import classeg from './assets/cars/city/classeg.glb'
import {rammenda} from './rammendi.js'
import sprinter from './assets/cars/city/sprinter.glb'
import audir8 from './assets/cars/city/audir8.glb'
import audiq7 from './assets/cars/city/audiq7.glb'
import evoque from './assets/cars/city/evoque.glb'
import mustang from './assets/cars/city/mustang.glb'

import {STRADA,base} from './strada.js'
import ruote from './assets/cars/strada/ruote.json'

// lunghezza in metri e rotazione per avere il muso verso -Z
const SPEC={bmw:[bmwUrl,4.7,-Math.PI/2],porsche:[porscheUrl,4.5,Math.PI],dodge:[dodgeUrl,5,Math.PI],gt3:[lcUrl,4.75,Math.PI],
 punto:[punto,3.77,Math.PI],cinquecento:[cinquecento,2.97,Math.PI],logan:[logan,4.25,Math.PI],e36:[e36,4.43,Math.PI],m3e30:[m3e30,4.35,Math.PI],mercedes_e:[mercedes_e,4.74,Math.PI],classeg:[classeg,4.66,Math.PI],sprinter:[sprinter,5.9,Math.PI],audir8:[audir8,4.43,Math.PI],audiq7:[audiq7,5.05,Math.PI],evoque:[evoque,4.36,Math.PI],mustang:[mustang,4.61,Math.PI]}
// queste si caricano solo quando ne arriva una vicino
for(const k in STRADA){const m=require('./assets/cars/strada/'+base(k)+'.glb');SPEC[k]=[m.default||m,STRADA[k].mis[1],Math.PI]}
export const carsReady=()=>Object.keys(SPEC).every(k=>STRADA[k]||protos[k])
const protos={},waiting={},chieste=new Set()
for(const k in SPEC)waiting[k]=[]
function carica(k){
 if(chieste.has(k))return;chieste.add(k)
 const [url,len,rot]=SPEC[k]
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
  vehicleFinish(wrap,k,PAINT[k]);if(k==='gt3'){rimBacks(wrap);wrap.traverse(o=>{if(o.material?.name==='lc_taillight_ring')o.material.emissiveIntensity=.75})}else splitAxles(wrap,ruote[base(k)])
  rammenda(wrap,k);ombraUnica(wrap)
  protos[k]=wrap;waiting[k].splice(0).forEach(f=>f())
 },undefined,e=>console.warn('auto non caricata',k,e))
}
for(const k in SPEC)if(!STRADA[k])carica(k)
/** promessa: il modello è arrivato e le copie già chieste sono montate */
export const pronta=k=>protos[k]?Promise.resolve():new Promise(ok=>{waiting[k].push(ok);carica(k)})
/** le auto da strada hanno questo modello? */
export const daStrada=k=>!!SPEC[k]
export const caricaAuto=k=>{if(SPEC[k])carica(k)}

// LC-GT3 guidabile: stessa interfaccia di realCar(), con ruote che girano e sterzano
export function gt3Car(paint){
 const root=new T.Group(),body=new T.Group(),wheels=[];root.add(body)
 const car={root,gt3:true,drive:motion(body,wheels,-1),lamps:null}
 const attach=()=>{
  const m=protos.gt3.clone(true)
  m.traverse(o=>{
   if(o.isMesh&&o.material.name==='body_paint_primary'){grezzi.set(o,o.material);o.material=vehiclePaint(o.material,paint)}
   if(o.isMesh&&o.material.name==='body_paint_accent'){o.material=vehiclePaint(o.material,0x15171c)}
   if(o.isMesh&&o.material.name==='lc_headlight_lens'){o.material=o.material.clone();o.material.emissive.set(0xfff2d6);o.material.emissiveIntensity=car.on?4:0;car.lamps=o.material}
  })
  car.door=m.getObjectByName('door_l')
  for(const n of ['wheel_lf','wheel_rf','wheel_lr','wheel_rr']){const w=m.getObjectByName(n);w.rotation.order='YXZ';wheels.push(w)}
  body.add(m)
 }
 protos.gt3?attach():waiting.gt3.push(attach)
 return car
}

// Vernice: materiale da ricolorare per ogni modello. Se il colore è nella texture, cambia solo le zone colorate
export const PAINT={laferrari:'CarPaint',huayra:['mainbody','main_body1'],jesko:'WhitePaint',f812:'Paint',pista:'CarPaint',chiron:'2017BugattiChiron3Mtl',p1:'material_13',gt500:'carpaint',gt3rs:'body',bmw:'paint',porsche:'paint',punto:'gt_body',cinquecento:'acmat_1',logan:'Kuzov1',e36:'CarPaint',m3e30:'Material.010',mercedes_e:'CarPaint',classeg:'Material.001',audiq7:'varnish',sprinter:'Carrosserie',mustang:'Color_04',
 aventador:'Body_Colour',delta:'Paint',gallardo:'paint',gtr:'auto',miata:'Material.002',nsx:'Material.003',p930:'Material.001',r34:'Material.001',rx7:'Material.007',s14:'Material.003',sc300:'Material.002',sian:'Body_Color',testarossa:'Material.001',xj220:'body',urus:'body'}
for(const k in STRADA)if(STRADA[k].tinta!==false)PAINT[k]='vernice'
export const isPaint=(k,n)=>n!=null&&(Array.isArray(PAINT[k])?PAINT[k].includes(n):PAINT[k]===n)
const tinted=new WeakSet(),masks=new WeakMap()
// Restituisce il materiale ricolorato, o lo stesso se non è vernice
export function painted(kind,mat,color){
 resta(mat?.map)
 if(!isPaint(kind,mat?.name))return mat
 const m=vehiclePaint(mat,color),o=mat.map
 if(!o?.image||tinted.has(m))return m
 const {map,base}=tintMask(kind,o),hex=m.color.getHex()
 m.color.set(0xffffff);tinted.add(m)
 if(!map)return m
 const hook=m.onBeforeCompile,key=m.customProgramCacheKey()
 m.customProgramCacheKey=()=>key+':tinta'
 m.onBeforeCompile=s=>{
  hook.call(m,s)
  s.uniforms.rrTint={value:new T.Vector3(hex>>16&255,hex>>8&255,hex&255).divideScalar(base)}
  s.uniforms.rrMask={value:map}
  s.fragmentShader='uniform sampler2D rrMask;uniform vec3 rrTint;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec2 rrBlend=texture2D(rrMask,vMapUv).rg;
   vec3 rrRGB=sRGBTransferOETF(diffuseColor).rgb*(1.-rrBlend.r)+rrTint*rrBlend.g;
   diffuseColor.rgb=sRGBTransferEOTF(vec4(min(rrRGB,vec3(1.)),1.)).rgb;
  `)
 }
 return m
}
// Stessa selezione cromatica per tutte le tinte. R = copertura, G = luminosità pesata.
function tintMask(kind,o){
 if(masks.has(o))return masks.get(o)
 const img=o.image
 const c=document.createElement('canvas');c.width=img.width;c.height=img.height
 const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0)
 const d=x.getImageData(0,0,c.width,c.height),a=d.data
 // tinta dominante della carrozzeria originale
 let n=0,avg=[0,0,0];for(let i=0;i<a.length;i+=16){const hi=Math.max(a[i],a[i+1],a[i+2]),lo=Math.min(a[i],a[i+1],a[i+2]);if(hi>70&&hi-lo>hi*TINT[kind]){avg[0]+=a[i];avg[1]+=a[i+1];avg[2]+=a[i+2];n++}}
 let base=1,map=null
 if(n){avg=avg.map(v=>v/n);base=Math.max(...avg);const dir=avg.map(v=>v/base)
  for(let i=0;i<a.length;i+=4){
   const hi=Math.max(a[i],a[i+1],a[i+2])||1,far=Math.abs(a[i]/hi-dir[0])+Math.abs(a[i+1]/hi-dir[1])+Math.abs(a[i+2]/hi-dir[2])
   const w=(1-T.MathUtils.smoothstep(far,.3,.6))*T.MathUtils.smoothstep(hi,35,80)
   a[i]=w*255;a[i+1]=hi*w;a[i+2]=0;a[i+3]=255
  }
  x.putImageData(d,0,0)
  map=new T.CanvasTexture(c);map.flipY=o.flipY;map.wrapS=o.wrapS;map.wrapT=o.wrapT;map.anisotropy=4
 }
 const result={map,base};masks.set(o,result);return result
}
const TINT={huayra:0,delta:0,xj220:0,urus:.3,punto:.4,cinquecento:.05,logan:.4,sprinter:0,mustang:.4}

/** own: è l'auto che guidi, con quattro ruote che sterzano; nel traffico girano solo i due assi */
/** sirena e lampeggianti dell'auto dei Carabinieri quando la guidi tu: si accendono col clacson */
export const sirena={on:false}
export function brandCar(kind,paint,own=false){
 const root=new T.Group(),body=new T.Group(),wheels=[],turn=motion(body,wheels,1);let axle=null,ang=0,lampi=[],fari=[],stop=[]
 root.add(body)
 const roll=v=>{if(axle)for(const g of axle)g.rotation.x=-(ang/g.userData.r)}
 const attach=()=>{
  root.userData.attesa=false;const m=protos[kind].clone(true)
  if(paint!=null)m.traverse(o=>{if(o.isMesh&&isPaint(kind,o.material?.name))o.material=painted(kind,o.material,paint)})
  if(own)m.traverse(o=>{if(!o.isMesh||!o.material?.name)return;const n=o.material.name.toLowerCase();if(/headlight|front.*light|faro|lamp_f|light_f|xenon|led_f/.test(n)){o.material=o.material.clone();o.material.emissive=new T.Color(0xfff4d8);o.material.emissiveIntensity=1.6;fari.push(o.material)}else if(/taillight|rear.*light|brake|stop|lamp_r|light_r/.test(n)){o.material=o.material.clone();o.material.emissive=new T.Color(0xff1a12);o.material.emissiveIntensity=.7;stop.push(o.material)}})
  if(own)wheels.push(...fourWheels(m));else axle=['asse_f','asse_r'].map(n=>m.getObjectByName(n)).filter(Boolean)
  lampi=['lampo_l','lampo_r'].map(n=>m.getObjectByName(n)).filter(Boolean);for(const l of lampi)l.visible=l.castShadow=false
  body.add(m)
 }
 if(protos[kind])attach();else{root.userData.attesa=true;waiting[kind].push(attach);carica(kind)}
 /** fa girare le ruote: v in m/s */
 root.userData.roll=(v,dt)=>{ang=(ang+v*dt)%200;roll()}
 /** doppio lampo blu alternato, da chiamare a ogni immagine */
 const lampeggia=on=>{if(lampi.length){const f=performance.now()*.0021%1,q=f%.5<.13||f%.5>.2&&f%.5<.33;lampi.forEach((l,i)=>l.visible=on&&q&&(f<.5)===!i)}}
 return {root,lampeggia,drive(v,t,drift,brake,nitro,dt,g){if(own)lampeggia(sirena.on);if(own)turn(v,t,drift,brake,nitro,dt,g);else root.userData.roll(v,dt)}}
}
