// Abitacolo della Ferrari visto da dentro: volante che gira con le mani, strumenti e specchietti. Misure prese dal modello.
import * as T from 'three'
import {hands} from './mani.js'
import {gauges} from './strumenti.js'
import {mirrors} from './specchi.js'
import {texture} from './geo.js'
import {graft} from './innesto.js'
import {tergicristalli,VETRO458} from './tergicristalli.js'
import {weather} from './meteo.js'
// stemma al centro del volante: cavallo rampante stilizzato su fondo giallo, col tricolore in alto
function badge(){return texture(256,256,c=>{c.fillStyle='#f4c60e';c.fillRect(0,0,256,256);[['#0b8a3c',0],['#f2f2f2',1],['#c8201c',2]].forEach(([k,i])=>{c.fillStyle=k;c.fillRect(66+i*41.5,26,42,17)})
 c.fillStyle='#0c0b09';c.translate(128,140);c.beginPath();c.moveTo(-6,78);c.bezierCurveTo(-4,58,-16,48,-22,34);c.bezierCurveTo(-32,12,-20,-6,-6,-20);c.bezierCurveTo(2,-32,4,-46,-2,-60);c.lineTo(8,-74);c.lineTo(12,-84);c.lineTo(18,-74);c.bezierCurveTo(28,-68,38,-58,44,-48);c.lineTo(38,-40);c.lineTo(24,-46);c.bezierCurveTo(26,-32,26,-22,24,-14);c.bezierCurveTo(38,-22,50,-26,62,-20);c.lineTo(56,-4);c.lineTo(50,-6);c.lineTo(52,-14);c.bezierCurveTo(42,-14,32,-6,24,2);c.bezierCurveTo(38,2,48,6,56,16);c.lineTo(48,28);c.lineTo(43,25);c.lineTo(46,17);c.bezierCurveTo(36,12,24,14,14,18);c.bezierCurveTo(10,30,16,40,24,46);c.lineTo(16,66);c.lineTo(22,76);c.lineTo(10,78);c.lineTo(8,64);c.lineTo(10,50);c.bezierCurveTo(2,46,-2,44,-6,42);c.bezierCurveTo(0,54,6,62,2,72);c.lineTo(6,80);c.closePath();c.fill()
 c.beginPath();c.moveTo(-26,24);c.bezierCurveTo(-46,22,-52,2,-42,-14);c.bezierCurveTo(-36,-26,-46,-34,-52,-38);c.bezierCurveTo(-34,-40,-26,-26,-32,-12);c.bezierCurveTo(-36,0,-32,8,-22,10);c.closePath();c.fill()})}
export const CABIN={
 axis:[-.346,.799,-.346],tilt:.349, // centro del volante e inclinazione del suo piano (20°)
 rim:{R:.169,rho:.0165,w:-.0155,phi:.17,elbow:[.235,-.1,.33],eye:[-.024,.065,.584]},
 lock:1.45,  // quanto gira al massimo il volante, in radianti
 ratio:4.2   // giri di volante per ogni grado delle ruote
}
/** Abitacolo dell'auto: la 458 ha il suo, gli altri modelli (kind) prendono quello della loro scheda. null se quel mezzo non ne ha uno */
export function cabin(car,kind){
 const sw=car.root.getObjectByName('steering_wheel');if(sw){let body=sw;while(body.parent!==car.root)body=body.parent;return fit(car,sw,body)}
 const holder=car.kind&&car.kind!=='street'||car.gt3?car.root.children[0]:car.root,g=graft(car,kind,holder);if(!g)return null
 car.eye=g.eye;return monta(car,g,kind)
}
/** muove volante, mani, strumenti e specchi di un abitacolo fatto su scheda */
function monta(car,G,kind){
 let inside=null
 const K=G.K,C=CABIN,body=G.frame,hub=new T.Group(),turn=new T.Group();hub.position.set(...K.asse);hub.rotation.x=-K.tilt;turn.add(K.gira);hub.add(K.ferma,turn);body.add(hub);body.updateWorldMatrix(true,true)
 const Q=K.quadro,L=Q?{dial:[Q[0],Q[1],Q[2]],left:[Q[0],Q[1],Q[2]],s:Q[3],tilt:Q[4],nav:K.nav}:{dial:[0,0,0],left:[0,0,0],tilt:0,senza:true,nav:K.nav}
 for(const q of K.vetri)if(q.nome)car.root.traverse(o=>{if(o.isMesh&&o.material.name===q.nome)q.mesh=o})
 const arms=hands(hub,turn,{...C.rim,...K.rim}),dash=gauges(body,L,'nero',kind),glass=mirrors(body,K.vetri,{before(all){G.inside(false);if(all)for(const o of car.root.children)if(!o.isLight){o.userData.was=o.visible;o.visible=false}},after(){for(const o of car.root.children)if('was' in o.userData){o.visible=o.userData.was;delete o.userData.was}if(inside)G.inside(true)}})
 const tergi=tergicristalli(body,K.d);let theta=0
 return {hub,turn,arms,dash,glass,body,tergi,foglio:K.foglio.t.image,fuori:G.fuori,riveste:G.riveste,
  tick({on,steer,dt,sim,info}){
   theta+=(T.MathUtils.clamp(steer*C.ratio,-C.lock,C.lock)-theta)*(1-Math.exp(-dt*14));turn.rotation.z=-theta
   if(on!==inside){inside=on;G.inside(on)}for(const s of arms.sides)s.group.visible=s.arm.visible=on
   tergi.tick(on,dt,weather.rain,info.night);if(on)G.tick(info.night);dash.root.visible=true;if(on)dash.tick(sim,dt,info);if(on)arms.tick();else glass.show(false)
  }}
}
function fit(car,sw,body){
 const C=CABIN,hub=new T.Group(),turn=new T.Group();hub.position.set(...C.axis);hub.rotation.x=-C.tilt;hub.add(turn);body.add(hub);body.updateWorldMatrix(true,true);turn.attach(sw)
 const arms=hands(hub,turn,C.rim),dash=gauges(body,{dial:[-.3455,.8215,-.6805],r:.0515,left:[-.4715,.7925,-.6635],right:[-.2195,.7925,-.6635],w:.116,h:.0815,tilt:.171},'giallo'),door=car.door||body,was=door.rotation.y;door.rotation.y=0
 const by=n=>body.getObjectByName(n),chrome=by('chrome'),left=by('chrome_door')||chrome
 const glassL=left,glassC=chrome
 {const g=new T.Mesh(new T.CircleGeometry(.0205,40),new T.MeshStandardMaterial({map:badge(),roughness:.3,metalness:.1}));g.position.set(0,0,.0105);turn.add(g)}
 const glass=mirrors(body,[
  {mesh:glassC,box:[[-.126,1.063,-.302],[.112,1.119,-.27]],n:[-.133,.015,.991],from:[0,1.12,2.35],dir:[0,-.035,1],fov:11.5,w:640,h:160,hide:true},
  {mesh:glassL,box:[[-1.118,.806,-.464],[-.945,.917,-.38]],n:[.441,.013,.897],from:[-1.04,.92,-.4],dir:[-.13,-.045,1],fov:21,w:384,h:240},
  {mesh:glassC,box:[[.945,.806,-.464],[1.118,.917,-.38]],n:[-.441,.012,.897],from:[1.04,.92,-.4],dir:[.13,-.045,1],fov:21,w:384,h:240}])
 door.rotation.y=was
 // pelle e plastiche nere, come nella vera: solo dentro l'abitacolo
 const dark=new Map();body.traverse(o=>{if(o.isMesh&&/^(leather|interior_light|interior_dark|steering_leather|steering_column|plastic_gray|carpet)(_door)?$/.test(o.name)&&o.material.color){if(!dark.has(o.material)){const m=o.material.clone();m.color.multiplyScalar(/leather/.test(o.name)?.28:/interior_dark|plastic_gray/.test(o.name)?.32:.42);if(/_door$/.test(o.name)){m.roughness=/leather/.test(o.name)?.62:.48;m.metalness=/plastic_gray/.test(o.name)?.18:.04}dark.set(o.material,m)}o.userData.day=o.material;o.userData.dark=dark.get(o.material)}})
 // rifinitura pannello interno portiera 458 (pelle cucita rossa, modanatura carbonio, bracciolo, maniglia satinata, cassa audio)
 if(car.door){
  const db=new T.Box3(),wasD=door.rotation.y;door.rotation.y=0;door.updateMatrixWorld(true);const di=door.matrixWorld.clone().invert()
  door.traverse(o=>{if(o.isMesh&&/(leather|interior_dark|interior_light|plastic_gray)_door$/.test(o.name)){const b=new T.Box3().setFromObject(o).applyMatrix4(di);db.union(b)}})
  door.rotation.y=wasD
  if(!db.isEmpty()){
   const x=db.max.x-.008,z0=db.min.z+.12,z1=db.max.z-.12,zm=(z0+z1)/2,lz=Math.max(.55,z1-z0),y0=db.min.y+.06,y1=db.max.y-.06,yh=Math.max(.36,y1-y0)
   const trim=new T.Group();trim.name='door_trim_458'
   const mPelle=new T.MeshStandardMaterial({color:0x141518,roughness:.66,metalness:.04})
   const mCarb=new T.MeshStandardMaterial({color:0x1e2126,roughness:.24,metalness:.38})
   const mAlu=new T.MeshStandardMaterial({color:0xc9cfd4,roughness:.26,metalness:.88})
   const mCuc=new T.MeshStandardMaterial({color:0xc41e1a,roughness:.55,metalness:.05})
   const mGrig=new T.MeshStandardMaterial({color:0x0f1012,roughness:.72,metalness:.32})
   const put=(g,m,px,py,pz)=>{const u=new T.Mesh(g,m);u.position.set(px,py,pz);trim.add(u);return u}
   // fascia pelle morbida + cucitura rossa superiore
   put(new T.BoxGeometry(.016,yh*.68,lz*.92),mPelle,x,y0+yh*.44,zm)
   put(new T.BoxGeometry(.019,.007,lz*.9),mCuc,x+.002,y0+yh*.78,zm)
   // lama fibra di carbonio con filetto alluminio
   put(new T.BoxGeometry(.024,.062,lz*.86),mCarb,x+.006,y0+yh*.68,zm-.02)
   put(new T.BoxGeometry(.026,.009,lz*.84),mAlu,x+.008,y0+yh*.645,zm-.02)
   // bracciolo imbottito con cucitura rossa e tasti alzacristalli
   put(new T.BoxGeometry(.065,.052,lz*.56),mPelle,x+.028,y0+yh*.39,zm+.06)
   put(new T.BoxGeometry(.067,.006,lz*.52),mCuc,x+.03,y0+yh*.416,zm+.06)
   for(const dz of [-.032,.018])put(new T.BoxGeometry(.02,.014,.028),mAlu,x+.032,y0+yh*.422,zm-.08+dz)
   // maniglia apertura porta satinata + alloggiamento scuro
   put(new T.BoxGeometry(.02,.058,.13),mGrig,x+.006,y0+yh*.73,z0+lz*.24)
   put(new T.BoxGeometry(.028,.018,.095),mAlu,x+.018,y0+yh*.73,z0+lz*.24)
   // altoparlante circolare con anello alluminio
   const sp=put(new T.CylinderGeometry(.078,.078,.016,24),mGrig,x+.006,y0+yh*.19,z0+lz*.22);sp.rotation.z=Math.PI/2
   const sr=put(new T.TorusGeometry(.078,.006,8,24),mAlu,x+.015,y0+yh*.19,z0+lz*.22);sr.rotation.y=Math.PI/2
   // tasca inferiore
   put(new T.BoxGeometry(.042,.11,lz*.46),mPelle,x+.018,y0+yh*.14,zm+.12)
   door.add(trim)
  }
 }
 const lining=[];body.traverse(o=>{if(o.userData.dark)lining.push(o)})
 const tergi=tergicristalli(body,VETRO458);let theta=0,inside=null
 return {hub,turn,arms,dash,glass,body,tergi,
  /** s = {on: visuale interna, steer: angolo delle ruote, dt, sim, info} */
  tick({on,steer,dt,sim,info}){
   theta+=(T.MathUtils.clamp(steer*C.ratio,-C.lock,C.lock)-theta)*(1-Math.exp(-dt*14));turn.rotation.z=-theta
   if(on!==inside){inside=on;for(const o of lining)o.material=on?o.userData.dark:o.userData.day;for(const s of arms.sides)s.group.visible=s.arm.visible=on}
   for(const s of arms.sides)s.group.visible=s.arm.visible=on
   tergi.tick(on,dt,weather.rain,info.night);dash.root.visible=true;if(on||info.near)dash.tick(sim,dt,info);if(on)arms.tick()
   if(!on)glass.show(false)
  }}
}
