import {ombraUnica} from './ombraauto.js'
import * as T from 'three'
import {glb} from './draco.js'
import {motion} from './realcar.js'
import {painted,PAINT,brandCar,pronta,daStrada} from './brandcar.js'
import {vehicleFinish} from './pbr.js'
import {rimBacks} from './ruote.js'
import {rammenda} from './rammendi.js'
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
import laferrari from './assets/cars/shop/laferrari.glb'
import {grezzi} from './grezzi.js'
import huayra from './assets/cars/shop/huayra.glb'
import jesko from './assets/cars/shop/jesko.glb'
import f812 from './assets/cars/shop/f812.glb'
import pista from './assets/cars/shop/pista.glb'
import chiron from './assets/cars/shop/chiron.glb'
import p1 from './assets/cars/shop/p1.glb'
import pol_giulietta from './assets/cars/shop/pol_giulietta.glb'
import pol_carabinieri from './assets/cars/shop/pol_carabinieri.glb'
const URL={aventador,agera,miata,p930,m3gtr,sc300,delta,r34,rx7,nsx,testarossa,s14,urus,xj220,gallardo,gtr,sian,gt500,gt3rs,fastback,pol_giulietta,pol_carabinieri,laferrari,huayra,jesko,f812,pista,chiron,p1},protos={}
const load=k=>protos[k]??=glb.loadAsync(URL[k]).then(g=>{g.scene.rotation.y=Math.PI;g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});vehicleFinish(g.scene,k,PAINT[k]);rimBacks(g.scene);rammenda(g.scene,k);ombraUnica(g.scene);return g.scene})
// seat: altezza del sedile e grandezza del pilota dove l'abitacolo si vede; negli altri i vetri sono scuri
const SEAT={miata:[.33,.95],m3gtr:[.36,.95],gtr:[.34,.93],sian:[.2,.86],aventador:[.2,.86]}
// le auto pronte nello stesso momento (un parcheggio intero) entrano una alla volta: montarle tutte insieme fermava il gioco
let coda=Promise.resolve();const turno=p=>coda=coda.then(()=>new Promise(ok=>setTimeout(()=>ok(p),25)))
export function shopCar(kind,paint,ready){
 // i modelli del traffico e delle supercar da strada stanno in brandcar.js: stesso oggetto anche per loro
 if(!URL[kind]&&daStrada(kind)){const c=brandCar(kind,paint),car={root:c.root,kind,paint,door:null,seat:null,drive:c.drive};car.ready=pronta(kind).then(turno).then(()=>{car.door=c.root.getObjectByName('door_l')||null});return car}
 const root=new T.Group(),body=new T.Group(),wheels=[];root.add(body)
 const car={root,kind,paint,door:null,seat:SEAT[kind]||null,drive:motion(body,wheels,-1)}
 car.ready=load(kind).then(turno).then(p=>{
  const m=p.clone(true)
  if(paint!=null)m.traverse(o=>{if(o.isMesh){grezzi.set(o,o.material);o.material=painted(kind,o.material,new T.Color(paint).getHex())}})
  car.door=m.getObjectByName('door_l')
  for(const n of ['wheel_lf','wheel_rf','wheel_lr','wheel_rr']){const w=m.getObjectByName(n);w.rotation.order='YXZ';wheels.push(w)}
  body.add(m)
 }).catch(e=>console.warn('auto non caricata',kind,e))
 return car
}

// Volanti: Giulietta della Polizia (tools/giulietta_polizia) e Giulia dei Carabinieri (tools/giulia_carabinieri), lampeggianti accesi e sportello che si apre quando scende l'agente
/** dove brillano i lampeggianti: mezza distanza, altezza, posizione lungo il tetto */
const BARRA={pol_giulietta:[.405,1.56,.26],pol_carabinieri:[.352,1.505,.506]}
let dot
function halo(){if(dot)return dot;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.25,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return dot=new T.CanvasTexture(c)}
/** @param {boolean} [cc] true = auto dei Carabinieri, altrimenti Polizia */
export function patrol(cc=false){
 const kind=cc?'pol_carabinieri':'pol_giulietta',[bx,by,bz]=BARRA[kind],car=shopCar(kind,null),lens=[],lamps=[-1,1].map(s=>{
  const h=new T.Sprite(new T.SpriteMaterial({map:halo(),color:0x2a6bff,blending:T.AdditiveBlending,depthWrite:false}));h.position.set(s*bx,by,bz);h.scale.setScalar(1.05);car.root.add(h);return h})
 car.ready.then(()=>{for(const n of ['lampo_l','lampo_r']){const l=car.root.getObjectByName(n);if(l){l.castShadow=false;lens.push(l)}}})
 let open=0
 return {root:car.root,ready:car.ready,kind,flash(t,v,turn,dt,out){
  car.drive(v,turn,false,false,false,dt)
  open+=((out?1:0)-open)*(1-Math.exp(-7*dt));if(car.door)car.door.rotation.y=-1.08*open
  // doppio lampo a sinistra, poi doppio lampo a destra
  const f=t*2.1%1,side=f<.5?0:1,on=f%.5<.13||f%.5>.2&&f%.5<.33;for(let i=0;i<2;i++){const q=on&&i===side;lamps[i].visible=q;if(lens[i])lens[i].visible=q}
 }}
}
