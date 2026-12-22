import * as T from 'three'
import {glb} from './draco.js'
import {motion} from './realcar.js'
import {painted} from './brandcar.js'
import {letter,azure} from './livery.js'
// Auto del negozio e volanti: modelli CC-BY (autori e link in CREDITI.md) preparati con tools/car_shop.py.
// Ogni file è già in metri, con ruote e sportello sinistro separati. Si aprono solo quando servono.
import aventador from './assets/cars/shop/aventador.glb'
import agera from './assets/cars/shop/agera.glb'
import miata from './assets/cars/shop/miata.glb'
import p930 from './assets/cars/shop/p930.glb'
import m3gtr from './assets/cars/shop/m3gtr.glb'
import sc300 from './assets/cars/shop/sc300.glb'
import delta from './assets/cars/shop/delta.glb'
import r34 from './assets/cars/shop/r34.glb'
import rx7 from './assets/cars/shop/rx7.glb'
import nsx from './assets/cars/shop/nsx.glb'
import testarossa from './assets/cars/shop/testarossa.glb'
import s14 from './assets/cars/shop/s14.glb'
import urus from './assets/cars/shop/urus.glb'
import xj220 from './assets/cars/shop/xj220.glb'
import gallardo from './assets/cars/shop/gallardo.glb'
import gtr from './assets/cars/shop/gtr.glb'
import sian from './assets/cars/shop/sian.glb'
import gt500 from './assets/cars/shop/gt500.glb'
import gt3rs from './assets/cars/shop/gt3rs.glb'
import fastback from './assets/cars/shop/fastback.glb'
import pol_crown from './assets/cars/shop/pol_crown.glb'
import pol_charger2 from './assets/cars/shop/pol_charger2.glb'
const URL={aventador,agera,miata,p930,m3gtr,sc300,delta,r34,rx7,nsx,testarossa,s14,urus,xj220,gallardo,gtr,sian,gt500,gt3rs,fastback,pol_crown,pol_charger2},protos={}
const load=k=>protos[k]??=glb.loadAsync(URL[k]).then(g=>{g.scene.rotation.y=Math.PI;g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(k==='gt3rs'&&/^d?_?glass/.test(o.material.name)){const m=o.material;m.color.set(0x0b0e12);m.transparent=true;m.opacity=.45;m.transmission=0;m.metalness=0;m.roughness=.06;m.depthWrite=false}}});if(k.startsWith('pol_')){const [x,y,z,w,h]=LIVERY[k],P=Math.PI/2;if(k==='pol_crown')g.scene.traverse(o=>{if(o.isMesh&&o.material.name==='main_frame'&&!o.material.userData.azure){o.material.userData.azure=1;azure(o.material)}});letter(g.scene,[[x,y,z,0,P,0,w,h,1,0],[-x,y,z,0,-P,0,w,h,1,0],[0,.95,k==='pol_crown'?1.75:1.7,-P,0,0,1.05,.3,.7,1]])}return g.scene})
// scritta POLIZIA: mezza larghezza, altezza, posizione lungo l'auto e lunghezza
const LIVERY={pol_crown:[.95,.66,.05,3.7,.46],pol_charger2:[.95,.74,.05,3.7,.46]}
// seat: altezza del sedile e grandezza del pilota dove l'abitacolo si vede; negli altri i vetri sono scuri
const SEAT={miata:[.33,.95],m3gtr:[.36,.95],gtr:[.34,.93],sian:[.2,.86],aventador:[.2,.86]}
export function shopCar(kind,paint,ready){
 const root=new T.Group(),body=new T.Group(),wheels=[];root.add(body)
 const car={root,kind,door:null,seat:SEAT[kind]||null,drive:motion(body,wheels,-1)}
 car.ready=load(kind).then(p=>{
  const m=p.clone(true)
  if(paint!=null)m.traverse(o=>{if(o.isMesh)o.material=painted(kind,o.material,new T.Color(paint).getHex())})
  car.door=m.getObjectByName('door_l')
  for(const n of ['wheel_lf','wheel_rf','wheel_lr','wheel_rr']){const w=m.getObjectByName(n);w.rotation.order='YXZ';wheels.push(w)}
  body.add(m)
 }).catch(e=>console.warn('auto non caricata',kind,e))
 return car
}

// Volante: stessa auto con lampeggianti accesi e sportello che si apre quando scende l'agente
let dot
function halo(){if(dot)return dot;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.25,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return dot=new T.CanvasTexture(c)}
const BAR={pol_crown:[1.52,-.12],pol_charger2:[1.6,-.1]}
export function patrol(kind){
 const car=shopCar(kind,null),[y,z]=BAR[kind],lamps=[0xff1830,0x1e6bff].map((color,i)=>{
  const s=new T.Sprite(new T.SpriteMaterial({map:halo(),color,blending:T.AdditiveBlending,depthWrite:false}));s.position.set(i?.36:-.36,y,z);s.scale.setScalar(.95);car.root.add(s);return s})
 let open=0
 return {root:car.root,ready:car.ready,flash(t,v,turn,dt,out){
  car.drive(v,turn,false,false,false,dt)
  open+=((out?1:0)-open)*(1-Math.exp(-7*dt));if(car.door)car.door.rotation.y=-1.08*open
  const on=Math.sin(t*18)>0;lamps[0].visible=on;lamps[1].visible=!on
 }}
}
