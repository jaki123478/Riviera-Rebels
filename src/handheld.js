// Oggetti che i personaggi tengono in mano: pistole vere (GLB) e telefonino.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {glb} from './draco.js'
import {texture} from './geo.js'
import beretta from './assets/guns/beretta.glb'
import nove from './assets/guns/nove.glb'
import mp5 from './assets/guns/mp5.glb'
import pompa from './assets/guns/pompa.glb'
import ak from './assets/guns/ak.glb'
/** bocca della canna rispetto all'impugnatura: [altezza, distanza]; le armi lunghe si tengono con due mani */
export const BARREL={beretta:[.045,.2],nove:[.045,.2],mp5:[.1,.36],pompa:[.085,.68],ak:[.063,.6]}
const guns={}
for(const [k,u] of Object.entries({beretta,nove,mp5,pompa,ak}))glb.load(u,g=>{g.scene.rotation.y=Math.PI;g.scene.traverse(o=>{if(o.isMesh)o.castShadow=true});guns[k]=g.scene})
/** pistola con la canna verso -z e l'origine sull'impugnatura; null finché il modello non è pronto */
export function pistol(kind='beretta'){
 if(!guns[kind])return null
 // le pistole sono in scala con la mano: 22 cm la Beretta
 const g=new T.Group();g.add(guns[kind].clone());g.kind=kind;if(kind==='beretta'||kind==='nove')g.scale.setScalar(.86);return g
}
let sack=null
/** borsone del bottino, da portare a tracolla sulla schiena */
export function bag(){
 if(!sack){const m=new T.MeshStandardMaterial({color:0x34452f,roughness:.95}),s=new T.MeshStandardMaterial({color:0x0f1210,roughness:.9});sack=[new T.CapsuleGeometry(.135,.3,8,20),m,new T.TorusGeometry(.24,.014,8,28),s]}
 const g=new T.Group(),b=new T.Mesh(sack[0],sack[1]),t=new T.Mesh(sack[2],sack[3])
 b.rotation.z=Math.PI/2-.35;b.scale.z=.8;b.castShadow=true;t.scale.y=1.25;t.position.set(0,.14,-.1);t.rotation.set(0,Math.PI/2,-.5);g.add(b,t);g.scale.setScalar(.85);return g
}
/** panino morso, tenuto in mano mentre si mangia */
export function bite(){
 const g=new T.Group(),m=(c,r=.7)=>new T.MeshStandardMaterial({color:c,roughness:r}),a=(o,y)=>{o.position.y=y;o.castShadow=true;g.add(o)}
 a(new T.Mesh(new T.CylinderGeometry(.045,.04,.018,20),m(0xc98a43,.55)),-.024);a(new T.Mesh(new T.CylinderGeometry(.05,.05,.016,20),m(0x4a2818,.9)),-.007);a(new T.Mesh(new T.CylinderGeometry(.053,.053,.007,9),m(0x5d8c34)),.005)
 const t=new T.Mesh(new T.SphereGeometry(.047,20,10,0,Math.PI*2,0,Math.PI/2),m(0xc98a43,.55));t.scale.y=.75;a(t,.009);return g
}
let parts=null
/** telefonino con lo schermo acceso verso +z, alto lungo y */
export function phone(){
 if(!parts){
  const tex=texture(128,256,c=>{
   const g=c.createLinearGradient(0,0,0,256);g.addColorStop(0,'#2b1b52');g.addColorStop(1,'#e0673c');c.fillStyle=g;c.fillRect(0,0,128,256)
   c.fillStyle='#fff';c.font='700 26px sans-serif';c.textAlign='center';c.fillText('21:07',64,46)
   ;['#35c759','#0a84ff','#ff3b6b','#ffb020','#8e5cff','#26c6da','#ff7043','#eceff1'].forEach((k,i)=>{c.fillStyle=k;c.beginPath();c.roundRect(14+i%3*36,84+Math.floor(i/3)*40,28,28,8);c.fill()})
   c.fillStyle='#fff8';c.fillRect(40,244,48,4)
  });tex.colorSpace=T.SRGBColorSpace
  parts=[new RoundedBoxGeometry(.074,.152,.0085,4,.004),new T.MeshStandardMaterial({color:0x17181c,metalness:.6,roughness:.25}),new T.PlaneGeometry(.068,.144),new T.MeshBasicMaterial({map:tex}),new RoundedBoxGeometry(.03,.032,.004,3,.002)]
 }
 const g=new T.Group(),b=new T.Mesh(parts[0],parts[1]),s=new T.Mesh(parts[2],parts[3]),c=new T.Mesh(parts[4],parts[1])
 b.castShadow=true;s.position.z=.0046;c.position.set(.016,.053,-.0055);g.add(b,s,c);return g
}
let gymParts=null
const gymMat=()=>gymParts??={bar:new T.MeshStandardMaterial({color:0xb8bdc4,metalness:1,roughness:.28}),plate:new T.MeshStandardMaterial({color:0x17181b,roughness:.6}),ring:new T.MeshStandardMaterial({color:0xb3262e,roughness:.55})}
const rod=(r,l,m,x=0)=>{const o=new T.Mesh(new T.CylinderGeometry(r,r,l,24),m);o.rotation.z=Math.PI/2;o.position.x=x;o.castShadow=true;return o}
/** bilanciere da palestra, lungo l'asse x */
export function barbell(){const g=new T.Group(),m=gymMat();g.add(rod(.014,2.05,m.bar));for(const s of [-1,1])g.add(rod(.21,.045,m.plate,s*.78),rod(.17,.035,m.ring,s*.83),rod(.12,.03,m.plate,s*.87),rod(.026,.2,m.bar,s*.93));return g}
/** manubrio da una mano, lungo l'asse x */
export function dumbbell(){const g=new T.Group(),m=gymMat();g.add(rod(.014,.2,m.bar));for(const s of [-1,1])g.add(rod(.062,.06,m.plate,s*.1),rod(.048,.03,m.plate,s*.145));return g}
/** calice di vino per i brindisi */
export function wine(){
 const g=new T.Group(),gl=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.04,transparent:true,opacity:.32,side:T.DoubleSide,depthWrite:false}),red=new T.MeshStandardMaterial({color:0x5a0f1c,roughness:.2})
 const cup=new T.Mesh(new T.LatheGeometry([[.004,0],[.026,.012],[.038,.038],[.036,.07],[.03,.095]].map(p=>new T.Vector2(...p)),28),gl),liq=new T.Mesh(new T.LatheGeometry([[0,.006],[.023,.014],[.0355,.038],[.0355,.05],[0,.05]].map(p=>new T.Vector2(...p)),28),red),stem=new T.Mesh(new T.CylinderGeometry(.0035,.0035,.085,10),gl),foot=new T.Mesh(new T.CylinderGeometry(.032,.034,.003,28),gl)
 stem.position.y=-.042;foot.position.y=-.085;g.add(liq,cup,stem,foot);g.traverse(o=>o.castShadow=o===liq);return g
}
