// Moto e barche in 3D: modelli CC-BY (autori in CREDITI.md) preparati con tools/ride_shop.py. Stessa interfaccia delle auto.
import * as T from 'three'
import {glb} from './draco.js'
import {RIDES,JETTY} from './rides.js'
import {scafo} from './flotta.js'
import {SEA,swellAt} from './water.js'
import {glowMap} from './geo.js'
import {nave} from './mare.js'
import {letter} from './livery.js'
import {vehicleFinish} from './pbr.js'
import eli from './assets/aerei/eli.glb'
import transenne from './assets/rides/transenne.glb'
import nc from './assets/rides/nc.glb'
import classica from './assets/rides/classica.glb'
import vespa from './assets/rides/vespa.glb'
import mt09 from './assets/rides/mt09.glb'
import m1000 from './assets/rides/m1000.glb'
import xdiavel from './assets/rides/xdiavel.glb'
import roadking from './assets/rides/roadking.glb'
import hdfxt from './assets/rides/hdfxt.glb'
import fatboy from './assets/rides/fatboy.glb'
import cb750 from './assets/rides/cb750.glb'
import supersport from './assets/rides/supersport.glb'
import gsxr from './assets/rides/gsxr.glb'
import panigale from './assets/rides/panigale.glb'
import r3 from './assets/rides/r3.glb'
import desmo from './assets/rides/desmo.glb'
import monster from './assets/rides/monster.glb'
import africa from './assets/rides/africa.glb'
import h2r from './assets/rides/h2r.glb'
import {MOTO,pezzi} from './moto.js'
import {pedalo3d} from './pedalo3d.js'
import {kart3d,PIEDI} from './kart3d.js'
import motoscafo from './assets/rides/motoscafo.glb'
import acqua from './assets/rides/acqua.glb'
const URL={nc,classica,vespa,mt09,m1000,motoscafo,acqua,xdiavel,roadking,hdfxt,fatboy,cb750,supersport,gsxr,panigale,r3,desmo,monster,africa,h2r},protos={},WHEEL={nc:.3,classica:.327,vespa:.222,mt09:.305,m1000:.305}
const load=k=>protos[k]??=glb.loadAsync(URL[k]).then(g=>{g.scene.rotation.y=Math.PI;g.scene.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.receiveShadow=true
 if(k==='motoscafo')o.material.side=T.DoubleSide});vehicleFinish(g.scene,k);return g.scene})
/** vernice dell'elicottero: azzurro della Polizia sopra, fascia e pancia bianche, pattini neri */
function divisa(){
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.3,metalness:.1,clearcoat:1,clearcoatRoughness:.12})
 m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vL;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=position;');s.fragmentShader='varying vec3 vL;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{float l=1.02+smoothstep(.6,4.,vL.z)*.78;vec3 az=vec3(.012,.105,.38),bi=vec3(.86,.88,.9);float a=smoothstep(l-.006,l+.006,vL.y);vec3 q=mix(bi,az,a);if(vL.z>4.6&&vL.y>2.75)q=bi;if(vL.y<.44)q=vec3(.03);diffuseColor.rgb=q;}')}
 return m
}
/** fascio di luce nell'aria: pieno al centro, sfuma sui bordi e verso terra */
const fascio=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
 vertexShader:'varying vec3 vN,vP;varying float vK;void main(){vK=-position.y;vN=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*p;}',
 fragmentShader:'varying vec3 vN,vP;varying float vK;void main(){float e=abs(dot(normalize(vN),normalize(vP)));float a=pow(e,3.)*(.03+.2*exp(-vK*3.4))*smoothstep(1.,.55,vK)*smoothstep(1.2,9.,-vP.z);gl_FragColor=vec4(vec3(.8,.92,1.)*a,1.);}'})
/** elicottero della polizia: rotori veri che girano, faro che ti segue e scritta sulle fiancate */
export function policeHeli(){
 const root=new T.Group(),disc=new T.Mesh(new T.CircleGeometry(5.3,40).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x9ab0d0,transparent:true,opacity:.1,side:T.DoubleSide,depthWrite:false}));let rotor=null,tail=null
 glb.loadAsync(eli).then(g=>{const m=g.scene;m.traverse(o=>{if(o.isMesh){o.castShadow=true;if(o.material.name==='vetro'){o.material=new T.MeshPhysicalMaterial({name:'vetro',color:0x0c1218,roughness:.05,metalness:.2,transparent:true,opacity:.72,depthWrite:false,envMapIntensity:1.6})}else o.material=o.name==='corpo'||o.parent.name==='corpo'?divisa():new T.MeshStandardMaterial({color:0x1b1e22,roughness:.5,metalness:.4})}});m.updateMatrixWorld(true)
  letter(m,[[.9,1.4,-.55,0,Math.PI/2,0,2.7,.4,1.7,0],[-.9,1.4,-.55,0,-Math.PI/2,0,2.7,.4,1.7,0]]);rotor=m.getObjectByName('rotor');tail=m.getObjectByName('coda');disc.position.copy(rotor.position);root.add(m,disc)}).catch(e=>console.warn('elicottero',e))
 const strobe=new T.Sprite(new T.SpriteMaterial({map:glowMap(),color:0xff2233,blending:T.AdditiveBlending,depthWrite:false}));strobe.position.set(0,.5,-1.4);root.add(strobe)
 const cone=new T.Mesh(new T.ConeGeometry(1,1,28,1,true).translate(0,-.5,0),fascio());cone.userData.noAO=true;const lamp=new T.Group();lamp.add(cone);root.add(lamp)
 const to=new T.Vector3(),down=new T.Vector3(0,-1,0)
 return {root,update(t,x,y,z,yaw,tx,ty,tz,night){
  root.position.set(x,y,z);root.rotation.set(-.07,yaw,Math.sin(t*1.3)*.05,'YXZ');if(rotor){rotor.rotation.y=t*34;tail.rotation.x=t*47}
  strobe.material.color.setHex(Math.sin(t*14)>0?0xff1e32:0x2288ff);strobe.scale.setScalar(Math.sin(t*14)>.6||Math.sin(t*14)<-.6?1.6:.3)
  lamp.position.set(0,.5,-2.6);cone.visible=night>.3;if(cone.visible){root.updateMatrixWorld(true);to.set(tx,ty,tz);root.worldToLocal(to).sub(lamp.position);const l=to.length();lamp.quaternion.setFromUnitVectors(down,to.divideScalar(l));cone.scale.set(l*.17,l,l*.17)}
 }}
}
/** transenne e strisce chiodate dei posti di blocco */
export function barriers(scene){
 const made={muro:[],cavalletto:[]};let src=null,b=null
 const steel=new T.MeshStandardMaterial({color:0x9a9ea3,roughness:.35,metalness:.9}),band=new T.MeshStandardMaterial({color:0x141518,roughness:.8}),spikes=new T.Group()
 const nails=new T.InstancedMesh(new T.ConeGeometry(.012,.075,6),steel,150),o=new T.Matrix4();for(let i=0;i<150;i++)nails.setMatrixAt(i,o.makeRotationZ(((i*7)%5-2)*.12).setPosition(-4.5+i*.06,.05,((i*3)%4-1.5)*.09))
 const base=new T.Mesh(new T.BoxGeometry(9.1,.025,.42),band);base.position.y=.012;base.receiveShadow=true;spikes.add(base,nails);spikes.visible=false;scene.add(spikes)
 return (rb,ground)=>{
  if(rb&&!src)src=glb.loadAsync(transenne).then(g=>{b=g.scene;b.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})})
  for(const k in made)for(const m of made[k])m.visible=false
  spikes.visible=!!rb;if(!rb||!b)return
  spikes.position.set(rb.spikes.x,ground(rb.spikes.x,rb.spikes.z)+.01,rb.spikes.z);spikes.rotation.y=-rb.spikes.a
  const n={muro:0,cavalletto:0};for(const p of rb.props){let m=made[p.kind][n[p.kind]++];if(!m){m=new T.Group();m.add(b.getObjectByName(p.kind).clone(true));made[p.kind].push(m);scene.add(m)}m.visible=true;m.position.set(p.x,ground(p.x,p.z)+p.y+(p.down?.12:0),p.z);m.rotation.set(-p.tip,-p.a,0,'YXZ')}
 }
}
/** Yamaha: nel modello le aste finiscono prima degli specchi. Qui c'è il pezzo che manca, con lo snodo */
function stems(at){
 const mat=new T.MeshStandardMaterial({color:0x141416,roughness:.42,metalness:.35}),V=(x,y,z)=>new T.Vector3(x,y,z)
 for(const o of [-1,1]){const tube=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(o*.25,1.178,-.317),V(o*.268,1.204,-.314),V(o*.288,1.22,-.312),V(o*.33,1.229,-.306)]),20,.0068,12),mat),knob=new T.Mesh(new T.SphereGeometry(.0115,20,14),mat);knob.position.set(o*.272,1.208,-.3135);for(const m of [tube,knob]){m.castShadow=true;at.add(m)}}
}
/** root = veicolo, bank = parte che si piega in curva (chi guida sta lì dentro) */
export function rideMesh(kind){
 const R=RIDES[kind],root=new T.Group(),bank=new T.Group(),wheels=[];root.add(bank)
 let spin=0,steer=0,lean=0,rise=0,vera=null
 const zr=MOTO[kind]?.r[0]??R.size.hl*.68,hr=MOTO[kind]?.r[1]??WHEEL[kind]??.3,zf=MOTO[kind]?-MOTO[kind].f[0]:zr
 const car={root,bank,kind,type:R.type,rider:R.rider,lean:R.lean||0,grip:R.grip,peg:R.peg,eye:R.eye,door:null,seat:null,sink:R.sink||0,
  drive(v,turn,drift,brake,boost,dt,g){
   if(dt<=0)return
   if(R.type==='moto'){
    if(!vera){spin=(spin+v*dt/hr)%(Math.PI*2)};steer+=(turn*.45/(1+Math.abs(v)/9)-steer)*Math.min(1,dt*8)
    lean+=(turn*Math.min(1,Math.abs(v)/17)*.62-lean)*Math.min(1,dt*5)
    wheels.forEach((w,i)=>{w.rotation.x=spin;w.rotation.y=i?0:-steer})
    // ruota davanti in aria: la moto ruota sull'appoggio di quella dietro; in staccata su quella davanti
    const up=g?.wheelie||0,s=vera?.corri(v,turn,drift,brake,boost,dt,g,lean);bank.rotation.set(up+(s?.pitch||0),0,-lean*(up>.1?.7:1)+(s?.roll||0));const h=hr,q=up>0?zr:-zf;bank.position.set(0,h*(1-Math.cos(up))+q*Math.sin(up)+(s?.y||0),q-h*Math.sin(up)-q*Math.cos(up))
   }else{
    lean+=(turn*Math.min(1,Math.abs(v)/14)*.24-lean)*Math.min(1,dt*2.4);rise+=(Math.max(0,Math.min(1,v/15)-Math.max(0,v-15)/40)*.11-rise)*Math.min(1,dt*1.6)
    bank.rotation.set(rise,0,-lean)
   }
  },
  /** ferma: moto sul cavalletto (o coricata dopo una caduta) */
  rest(down){bank.position.set(0,0,0);if(R.type==='moto'){lean=0;const p=vera?.ferma();bank.rotation.set(0,0,down?1.33:p??(kind==='vespa'?.06:.13))}else{bank.rotation.set(0,0,0);lean=rise=0}},
  /** in mostra sul cavalletto: motore acceso o spento, gas a vuoto e manubrio */
  mostra(dt,on,gas,turn){if(vera)bank.rotation.set(0,0,vera.ferma(dt,on,gas,turn));else bank.rotation.set(0,0,kind==='vespa'?.06:.13)}}
 if(kind==='monopattino'){
  const g=new T.Group(),mN=new T.MeshStandardMaterial({color:0x1f2328,roughness:.45,metalness:.55}),mA=new T.MeshStandardMaterial({color:0x22b8cf,roughness:.35,metalness:.4}),mG=new T.MeshStandardMaterial({color:0x15171a,roughness:.85}),mF=new T.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:1.4}),mR=new T.MeshStandardMaterial({color:0xff2a2a,emissive:0xff2a2a,emissiveIntensity:1.2})
  const deck=new T.Mesh(new T.BoxGeometry(.18,.04,.82),mN);deck.position.set(0,.14,0);g.add(deck)
  const stripe=new T.Mesh(new T.BoxGeometry(.19,.015,.68),mA);stripe.position.set(0,.145,0);g.add(stripe)
  const stem=new T.Mesh(new T.CylinderGeometry(.022,.026,.96,10),mN);stem.position.set(0,.62,-.34);stem.rotation.x=.14;g.add(stem)
  const bar=new T.Mesh(new T.CylinderGeometry(.016,.016,.46,10),mN);bar.rotation.z=Math.PI/2;bar.position.set(0,1.08,-.4);g.add(bar)
  const head=new T.Mesh(new T.BoxGeometry(.05,.04,.04),mF);head.position.set(0,1.04,-.43);g.add(head)
  const tail=new T.Mesh(new T.BoxGeometry(.05,.03,.02),mR);tail.position.set(0,.17,.42);g.add(tail)
  const wGeo=new T.CylinderGeometry(.11,.11,.055,14);wGeo.rotateZ(Math.PI/2)
  for(const z of [-.42,.42]){const w=new T.Mesh(wGeo,mG);w.position.set(0,.11,z);g.add(w);wheels.push(w)}
  bank.add(g);car.ready=Promise.resolve();return car
 }
 if(kind==='kart'){
  // ruote e volante girano, le mani seguono il volante, il telaio si inclina appena
  const m=kart3d(0);let giro=0,st=0,rollio=0,becco=0,era=0,k=0;bank.add(m.g);car.pegs=PIEDI;car.squadra=(n,num)=>m.colora(n,num);const posa=()=>{m.muovi(giro,st);car.grips=m.mani()};posa();car.lean=-.16
  car.drive=(v,turn,drift,brake,boost,dt)=>{if(dt<=0)return;giro=(giro+v*dt)%1e4;st+=(turn-st)*Math.min(1,dt*12);const acc=(v-era)/dt;era=v;k+=dt*(6+Math.abs(v)*3)
   rollio+=(turn*Math.min(1,Math.abs(v)/18)*.035-rollio)*Math.min(1,dt*8);becco+=(Math.max(-1,Math.min(1,-acc/12))*.018-becco)*Math.min(1,dt*9);const tr=Math.min(1,Math.abs(v)/20)*.0016;bank.rotation.set(-becco+Math.sin(k*2.3)*tr,0,rollio+Math.sin(k*1.7)*tr);bank.position.y=Math.abs(Math.sin(k*1.9))*tr*2;posa()}
  car.rest=()=>{bank.position.set(0,0,0);bank.rotation.set(0,0,0);st=0;posa()}
  car.ready=Promise.resolve();return car
 }
 if(kind==='pedalo'){
  // si pedala: fase dei pedali, pale nell'acqua, leva del timone, piedi di chi è a bordo
  const m=pedalo3d(),d=car.drive;let fase=1.1,giri=0,leva=0;bank.add(m.g);const posa=()=>{m.muovi(fase,giri,leva);car.pegs=m.piedi(1,fase);car.pegsAmico=m.piedi(-1,fase+.7)};posa()
  car.grips=[[.03,.93,-.02],[.6,.8,.36]];car.gripsAmico=[[-.6,.8,.36],[-.21,.84,.3]]
  car.drive=(v,turn,a,b,c,dt,g)=>{d(v,turn,a,b,c,dt,g);if(dt>0){giri=(giri+v*dt/.24)%(Math.PI*2);fase=(fase+Math.sign(v)*Math.min(Math.abs(v)*2.1,6.5)*dt)%(Math.PI*2);leva+=(turn-leva)*Math.min(1,dt*6);posa()}}
  car.ready=Promise.resolve();return car
 }
 if(kind==='classico'||kind==='gommone'){const m=scafo(kind),t=m.getObjectByName('timone'),d=car.drive;bank.add(m);if(t)car.drive=(v,turn,...o)=>{d(v,turn,...o);t.rotation.z=-turn*1.1};car.ready=Promise.resolve();return car}
 car.ready=load(kind).then(p=>{const m=p.clone(true);if(kind==='mt09')stems(bank);if(MOTO[kind]){bank.add(m);vera=pezzi(kind,bank,m,car);vera.ferma();return}for(const n of ['wheel_lf','wheel_lr']){const w=m.getObjectByName(n);if(w){w.rotation.order='YXZ';wheels.push(w)}}bank.add(m)}).catch(e=>console.warn('veicolo non caricato',kind,e))
 return car
}
/** mette una barca sull'acqua: segue le onde vere e si inclina con loro */
export function float(car,x,z,a,t){
 const R=nave(car.kind).size,l=R.hl*.7,w=R.hw,s=Math.sin(a),c=Math.cos(a),h=(f,r)=>swellAt(x+s*f+c*r,z-c*f+s*r,t)
 const f=h(l,0),b=h(-l,0),y=SEA+(f+b)/2-car.sink
 car.root.position.set(x,y,z);car.root.rotation.set(Math.atan2(f-b,2*l),-a,Math.atan2(h(0,w)-h(0,-w),2*w)*.7,'YXZ');return y
}
/** scia di schiuma: striscia che si allarga e svanisce dietro alla barca, più spruzzi ai lati */
export function wake(scene){
 const N=70,pos=new Float32Array(N*2*3),uv=new Float32Array(N*2*2),col=new Float32Array(N*2*4),ix=[]
 for(let i=0;i<N-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('color',new T.BufferAttribute(col,4));g.setIndex(ix)
 const cv=document.createElement('canvas');cv.width=128;cv.height=128;const c=cv.getContext('2d')
 for(let i=0;i<1500;i++){const x=Math.random(),e=Math.abs(x-.5)*2,r=.7+Math.random()**3*3.4,y=Math.random()*128;c.fillStyle='rgba(255,255,255,'+(.1+.5*(e<.35?.8-e:e>.6&&e<.95?.9:.15)*Math.random())+')';for(const dy of [0,128,-128]){c.beginPath();c.arc(6+x*116,y+dy,r,0,7);c.fill()}}
 const tex=new T.CanvasTexture(cv);tex.wrapT=T.RepeatWrapping
 const m=new T.Mesh(g,new T.MeshStandardMaterial({map:tex,vertexColors:true,transparent:true,depthWrite:false,roughness:1,color:0xf4fbff,side:T.DoubleSide}));m.frustumCulled=false;m.renderOrder=3;m.userData.noAO=true;m.visible=false;scene.add(m)
 const drops=Array.from({length:46},()=>{const s=new T.Sprite(new T.SpriteMaterial({map:glowMap(),color:0xe9f4f8,transparent:true,depthWrite:false,opacity:0}));s.visible=false;s.userData.noAO=true;scene.add(s);return {s,life:0,v:new T.Vector3()}})
 let trail=[],run=0,acc=0
 return function update(on,x,z,a,v,hw,hl,t,dt){
  for(const d of drops){if(d.life<=0){d.s.visible=false;continue}d.life-=dt;d.v.y-=8*dt;d.s.position.addScaledVector(d.v,dt);d.s.scale.setScalar(.35+(1-d.life)*1.5);d.s.material.opacity=Math.max(0,d.life)*.4;if(d.s.position.y<SEA-.3)d.life=0}
  if(on){
   const X=x-Math.sin(a)*hl*.9,Z=z+Math.cos(a)*hl*.9,l=trail[0]
   if(!l||Math.hypot(l.x-X,l.z-Z)>.9){run+=l?Math.hypot(l.x-X,l.z-Z):0;if(l&&Math.hypot(l.x-X,l.z-Z)>15)trail=[];trail.unshift({x:X,z:Z,a,k:Math.min(1,Math.abs(v)/9),t:0,run,w:hw});trail.length=Math.min(trail.length,N)}
   acc+=dt*Math.max(0,Math.abs(v)-5)*2.4
   while(acc>1){acc--;const d=drops.find(d=>d.life<=0);if(!d)break;const s=Math.random()<.5?-1:1,f=hl*(.1+Math.random()*.5);d.life=.7+Math.random()*.3;d.s.visible=true
    d.s.position.set(x+Math.sin(a)*f+Math.cos(a)*s*hw,SEA+.1,z-Math.cos(a)*f+Math.sin(a)*s*hw);d.v.set(Math.cos(a)*s*(1.5+Math.random()*2)+Math.sin(a)*v*.35,1.2+Math.random()*Math.abs(v)*.11,Math.sin(a)*s*(1.5+Math.random()*2)-Math.cos(a)*v*.35)}
  }
  m.visible=trail.length>2;if(!m.visible){for(const p of trail)p.t+=dt;if(!on)trail=trail.filter(p=>p.t<9);return}
  for(const p of trail)p.t+=dt
  while(trail.length&&trail.at(-1).t>9)trail.pop()
  for(let i=0;i<N;i++){const p=trail[Math.min(i,trail.length-1)]||{x,z,a,k:0,t:9,run:0,w:hw},w=p.w*.75+p.t*.75*p.k,o=i<trail.length?p.k*Math.max(0,1-p.t/9)**1.4*(i?1:.5):0
   for(const s of [0,1]){const q=i*2+s,e=s?1:-1,px=p.x+Math.cos(p.a)*w*e,pz=p.z+Math.sin(p.a)*w*e;pos.set([px,SEA+.07+swellAt(px,pz,t),pz],q*3);uv.set([s,p.run*.16],q*2);col.set([1,1,1,o],q*4)}}
  for(const n of ['position','uv','color'])g.attributes[n].needsUpdate=true;g.computeVertexNormals()
 }
}
/** pontile: assi, travi, pali nell'acqua, bitte e parabordi */
export function jetty(b,iron){
 const wood=[0x7d6549,0x8b7154,0x6f5a42,0x947a5b],L=JETTY,y=.21
 for(let x=L.x0-.2,i=0;x<L.x1;x+=.24,i++)b.box(x+.12,y-.03,L.z,.215,.06,L.hw*2,wood[(i*7+i%3)%4])
 for(const s of [-1,0,1])b.box((L.x0+L.x1)/2,y-.19,L.z+s*(L.hw-.2),L.x1-L.x0,.24,.16,0x5d4a35)
 for(let x=L.x0+3.2;x<=L.x1;x+=4.4)for(const s of [-1,1]){b.box(x,-1.6,L.z+s*(L.hw+.02),.26,5,.26,0x54432f);b.box(x,.92,L.z+s*(L.hw+.02),.3,.06,.3,0x3b3f42)}
 for(const x of [26,33,40,47])for(const s of [-1,1]){b.box(x,y+.13,L.z+s*(L.hw-.22),.12,.26,.12,iron);b.box(x,y+.27,L.z+s*(L.hw-.22),.36,.07,.1,iron)}
}
