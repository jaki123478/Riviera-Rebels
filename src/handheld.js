// Oggetti che i personaggi tengono in mano: pistole vere (GLB) e telefonino.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {glb} from './draco.js'
import {texture} from './geo.js'
import beretta from './assets/guns/beretta.glb'
import nove from './assets/guns/nove.glb'
const guns={}
for(const [k,u] of Object.entries({beretta,nove}))glb.load(u,g=>{g.scene.rotation.y=Math.PI;g.scene.traverse(o=>{if(o.isMesh)o.castShadow=true});guns[k]=g.scene})
/** pistola con la canna verso -z e l'origine sull'impugnatura; null finché il modello non è pronto */
export function pistol(kind='beretta'){
 if(!guns[kind])return null
 const g=new T.Group();g.add(guns[kind].clone());return g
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
