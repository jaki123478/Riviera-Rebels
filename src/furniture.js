// Grafica dell'arredo urbano: panchine, lampioni antichi, tavolini, chioschi con venditore, distributori, tombini.
import * as T from 'three'
import {glb} from './draco.js'
import {strewn} from './palms.js'
import {street} from './street.js'
import {resident} from './human.js'
import {spinti} from './urti.js'
import {DISEGNI} from './pezzi/tutti.js'
import {fondi} from './pezzi/kit.js'
import {scritte} from './pezzi/scritte.js'
const url=n=>{const m=n==='bench'?require('./assets/land/painted_wooden_bench.glb'):n==='distributore'?require('./assets/rooms/distributore.glb'):require('./assets/city/'+n+'.glb');return m.default||m}
const FAR={bench:150,street_lamp_01:260,outdoor_table_chair_set_01:140,standing_chalkboard_01:110,coffeecart_01:170,distributore:110,water_manhole_cover:70}
/** Aggiunge l'arredo a group e restituisce le funzioni che lo aggiornano con la telecamera */
export function furnish(group){
 const ticks=[],by={},mesh={};for(const q of street())if(q.m!=='mupi')(by[q.m]??=[]).push([q.x,q.y??.265,q.z,q.a+(q.m==='distributore'?Math.PI:0),1])
 for(const [n,list] of Object.entries(by))if(DISEGNI[n])try{for(const [g,m] of [...fondi(DISEGNI[n]),scritte(n)].filter(Boolean)){const f=strewn(group,g,m,list,95,!m.transparent);ticks.push(f);(mesh[n]??=[]).push(f)}}catch(e){console.warn('pezzo',n,e)}else glb.loadAsync(url(n)).then(s=>{s.scene.updateMatrixWorld(true);s.scene.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.clone().applyMatrix4(o.matrixWorld);if(!group.children.length)return;const f=strewn(group,g,o.material,list,FAR[n]||100,n!=='water_manhole_cover');ticks.push(f);(mesh[n]??=[]).push(f)})}).catch(e=>console.warn('arredo',n,e))
 // cose travolte dalle auto: volano, si ribaltano e restano a terra
 const off=new Map(),M=new T.Matrix4(),P=new T.Vector3(),Q=new T.Quaternion(),R=new T.Quaternion(),UP=new T.Vector3(0,1,0),AX=new T.Vector3(),ONE=new T.Vector3(1,1,1),place=q=>{const l=street().filter(o=>o.m===q.m);return l.indexOf(q)}
 ticks.unshift(()=>{
  for(const [q,s] of spinti){let i=off.get(q);if(i==null)off.set(q,i=place(q));if(s.still&&s.drawn)continue;s.drawn=s.still
   Q.setFromAxisAngle(AX.set(s.dz,0,-s.dx),s.tip).multiply(R.setFromAxisAngle(UP,q.a+s.a));M.compose(P.set(s.x,.265+s.y+Math.sin(Math.min(s.tip,Math.PI/2))*Math.min(q.hw,q.hl)*.7+(s.tip>1.6?.45*(s.tip-1.6)/1.5:0),s.z),Q,ONE);for(const f of mesh[q.m]||[])f.move(i,M)}
  for(const [q,i] of off)if(!spinti.has(q)){for(const f of mesh[q.m]||[])f.move(i);off.delete(q)}
 })
 // ombrelloni e venditori dei chioschi
 const cloth=new T.MeshStandardMaterial({color:0xe7ddc6,roughness:.9,side:T.DoubleSide}),red=new T.MeshStandardMaterial({color:0xa8382c,roughness:.9,side:T.DoubleSide}),pole=new T.MeshStandardMaterial({color:0x8a6b48,roughness:.7}),men=[]
 for(const {cart:q} of street().filter(q=>q.cart)){
  const g=new T.Group();g.position.set(q.x-.35,.265,q.z+1.35);group.add(g)
  const p=new T.Mesh(new T.CylinderGeometry(.03,.03,2.7,10),pole);p.position.y=1.35;p.castShadow=true;g.add(p)
  for(let i=0;i<8;i++){const c=new T.Mesh(new T.ConeGeometry(1.55,.55,4,1,true,i*Math.PI/4,Math.PI/4),i%2?red:cloth);c.position.y=2.55;c.castShadow=true;g.add(c)}
  men.push({q,h:null})
 }
 let last=0
 ticks.push(cam=>{const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now
  for(const m of men){const d=Math.hypot(m.q.x-cam.position.x,m.q.z-cam.position.z);if(d<70&&!m.h){m.h=resident(m.q.skin);group.add(m.h.root)}
   if(m.h){m.h.root.visible=d<70;if(d<70){m.h.style.talk=d<9&&now%9000<3500?1:0;m.h.pose(m.q.x-.2,m.q.z-1.45,m.q.a,0,0,dt)}}}})
 return [(cam,all)=>{for(const f of ticks)f(cam,all)}]
}
