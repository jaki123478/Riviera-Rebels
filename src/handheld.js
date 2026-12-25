// Oggetti che i personaggi tengono in mano: pistole vere (GLB) e telefonino.
import * as T from 'three'
import {erogatore} from './bocchettone.js'
import {RoundedBoxGeometry} from './scatolatonda.js'
import {glb} from './draco.js'
import {texture} from './geo.js'
import {pacco} from './pacco.js'
import beretta from './assets/guns/beretta.glb'
import nove from './assets/guns/nove.glb'
import mp5 from './assets/guns/mp5.glb'
import pompa from './assets/guns/pompa.glb'
import ak from './assets/guns/ak.glb'
import {materiali as materialiBud,padellata} from './arredobud.js'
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

let cose=null
const materiali=()=>cose??=(()=>{const std=(c,r,m=0,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o}),dis=(w,h,f)=>{const t=texture(w,h,f);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
 return {std,carta:std(0xffffff,.32,.1,{map:dis(256,160,c=>{const g=c.createLinearGradient(0,0,256,160);g.addColorStop(0,'#0d3f7d');g.addColorStop(1,'#0a7a8c');c.fillStyle=g;c.fillRect(0,0,256,160);c.fillStyle='#ffffff18';for(let i=0;i<6;i++){c.beginPath();c.arc(210,150,30+i*26,0,7);c.lineWidth=8;c.strokeStyle='#ffffff12';c.stroke()}c.fillStyle='#e3c77e';c.fillRect(24,56,38,28);c.fillStyle='#fff';c.font='700 17px sans-serif';c.fillText('BANCA NAZIONALE',22,32);c.font='600 18px monospace';c.fillText('0000 •••• ••••',22,116);c.font='600 13px sans-serif';c.fillText('CARTA DI GIOCO',22,142)})}),
  soldi:std(0xffffff,.8,0,{side:T.DoubleSide,map:dis(256,136,c=>{c.fillStyle='#cfdcc4';c.fillRect(0,0,256,136);c.strokeStyle='#5d7f5c';c.lineWidth=5;c.strokeRect(8,8,240,120);c.fillStyle='#7f9f78';c.beginPath();c.arc(128,68,38,0,7);c.fill();c.fillStyle='#2d4d33';c.font='800 34px sans-serif';c.textAlign='center';c.fillText('CR',128,80);c.font='800 24px sans-serif';c.fillText('50',38,38);c.fillText('50',218,118)})}),
  cialda:std(0xc98f4a,.8),gusto1:std(0x7a4a2c,.55),gusto2:std(0xf2b7c0,.5),patata:std(0xf0c24e,.6),crosta:std(0xd49a55,.85),pomodoro:std(0xc8472a,.55,0,{side:T.DoubleSide}),mozzarella:std(0xfbf3df,.45),salame:std(0x9c2f2a,.5),plastica:std(0x5a1f1c,.45),incarto:std(0xf3e6c8,.75,0,{side:T.DoubleSide,flatShading:true}),coperchio:std(0xf2f2ef,.3),cannuccia:std(0xd8322a,.4),
  tovaglietta:std(0xffffff,.85,0,{map:dis(512,346,c=>{c.fillStyle='#f6ead2';c.fillRect(0,0,512,346);c.strokeStyle='#c22a1e';c.lineWidth=6;c.strokeRect(12,12,488,322);c.fillStyle='#c22a1e';c.font='italic 900 58px sans-serif';c.textAlign='center';c.fillText('BURGER',256,150);c.fillText('RIVIERA',256,212);c.font='600 20px sans-serif';c.fillText('dal 1968 sul lungomare',256,256)})}),
  scatola:std(0xc22a1e,.6,0,{side:T.DoubleSide,flatShading:true}),bicchiere:std(0xffffff,.5,0,{map:dis(512,256,c=>{c.fillStyle='#c22a1e';c.fillRect(0,0,512,256);c.fillStyle='#ffcf4a';c.fillRect(0,196,512,26);c.fillStyle='#fff';c.font='italic 900 54px sans-serif';c.textAlign='center';for(const x of [128,384]){c.fillText('RIVIERA',x,120)}})}),
  ceramica:std(0xf4f1ea,.25),caffe:std(0x2a140a,.2),bordo:std(0x9b2f2a,.35),latta:std(0xffffff,.28,.55,{map:dis(256,128,c=>{const g=c.createLinearGradient(0,0,0,128);g.addColorStop(0,'#0f7fae');g.addColorStop(1,'#0a3f77');c.fillStyle=g;c.fillRect(0,0,256,128);c.fillStyle='#ffd23c';for(const x of [64,192]){c.beginPath();c.moveTo(x+8,18);c.lineTo(x-18,68);c.lineTo(x-2,68);c.lineTo(x-10,108);c.lineTo(x+20,54);c.lineTo(x+4,54);c.fill()}c.fillStyle='#fff';c.font='800 22px sans-serif';c.fillText('COSTA',2,122);c.fillText('COSTA',130,122)})}),metallo:std(0xc9ccd0,.25,.95),
  involucro:std(0xffffff,.3,.25,{map:dis(256,96,c=>{const g=c.createLinearGradient(0,0,256,0);g.addColorStop(0,'#b3202b');g.addColorStop(1,'#e2592c');c.fillStyle=g;c.fillRect(0,0,256,96);c.fillStyle='#fff';c.font='italic 800 40px sans-serif';c.textAlign='center';c.fillText('CROC!',128,62)})}),cioccolato:std(0x4a2614,.6),gomma:std(0x16181a,.75),verde:std(0x1f8a4c,.5),acciaio:std(0xb9bec3,.3,.9)}
})()
function fetta(a,M,x,y,z,r){
 // spicchio di pizza: punta verso z negativo, cornicione tondo
 const s=new T.Shape();s.moveTo(0,0);s.absarc(0,0,.125,Math.PI/2-.37,Math.PI/2+.37,false);s.lineTo(0,0);const o={curveSegments:10,depth:.006,bevelSize:.001,bevelThickness:.001,bevelSegments:1},c=Math.cos(r),q=Math.sin(r),P=(u,v)=>[x+u*c+v*q,z-u*q+v*c]
 a(M.crosta,new T.ExtrudeGeometry(s,o),x,y,z,-Math.PI/2,0,r);const t=s.clone();a(M.pomodoro,new T.ShapeGeometry(t,10),x,y+.0085,z,-Math.PI/2,0,r).scale.setScalar(.92)
 a(M.crosta,new T.TorusGeometry(.124,.0085,10,14,.74),x,y+.006,z,Math.PI/2,0,-r-Math.PI/2-.37)
 for(const [u,v,k] of [[.012,-.06,1],[-.02,-.09,1],[.026,-.098,.8],[0,-.036,.7]]){const [px,pz]=P(u,v);a(k===1?M.salame:M.mozzarella,new T.CylinderGeometry(.012*k,.013*k,.003,16),px,y+.0098,pz)}
}
let ciccia=null
const carni=()=>ciccia??=(()=>{const t=texture(128,64,c=>{c.fillStyle='#8f3a30';c.fillRect(0,0,128,64);const g=c.createLinearGradient(0,0,0,64);g.addColorStop(0,'#2c130b');g.addColorStop(.2,'#6b2f22');g.addColorStop(.5,'#b9554a');g.addColorStop(.8,'#6b2f22');g.addColorStop(1,'#2c130b');c.fillStyle=g;c.fillRect(0,0,128,64);for(let i=0;i<60;i++){c.fillStyle=i%3?'rgba(60,20,14,.25)':'rgba(240,190,170,.22)';c.fillRect(i*37%128,i*23%64,9,1.5)}});t.colorSpace=T.SRGBColorSpace;const std=(c,r,m=0,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});return {dentro:std(0xffffff,.42,0,{map:t}),crosta:std(0x2f150b,.5),legno:std(0x7a4c2a,.65),solco:std(0x4a2a15,.8),osso:std(0xe9dcc2,.6),salsa:std(0x6a1c0c,.2),birra:std(0xd98a12,.08,0,{transparent:true,opacity:.86}),schiuma:std(0xfdf6e4,.85),vetro:std(0xeef4f5,.05,.05,{transparent:true,opacity:.3,depthWrite:false})}})()
/** una fetta di bistecca: crosta scura e cuore rosa */
function carne(a,x,y,z,k=1,rz=0){const C=carni();return a([C.dentro,C.dentro,C.crosta,C.crosta,C.crosta,C.crosta],new RoundedBoxGeometry(.012*k,.03*k,.105*k,3,.004*k),x,y,z,0,0,rz)}
/** boccale di birra: vetro spesso, manico, schiuma */
function boccale(a,x,y,z){const C=carni(),c=(r,R,h,n=30,o=false)=>new T.CylinderGeometry(r,R,h,n,1,o);a(C.birra,c(.034,.033,.108),x,y,z);a(C.schiuma,new T.SphereGeometry(.0355,26,10,0,Math.PI*2,0,Math.PI/2),x,y+.054,z).scale.y=.45;a(C.schiuma,c(.0352,.0348,.012),x,y+.05,z);a(C.vetro,c(.0395,.038,.134,30,true),x,y+.004,z);a(C.vetro,c(.038,.039,.014),x,y-.063,z);for(let i=0;i<10;i++)a(C.vetro,new RoundedBoxGeometry(.006,.09,.004,1,.002),x+Math.sin(i*.628)*.0392,y-.002,z+Math.cos(i*.628)*.0392,0,i*.628);a(C.vetro,new T.TorusGeometry(.031,.0066,10,22,Math.PI),x+.037,y+.002,z,0,0,-Math.PI/2)}
function bibitone(a,M,cil,x,y,z){a(M.bicchiere,cil(.041,.03,.13),x,y,z);a(M.coperchio,cil(.043,.043,.007),x,y+.068,z);a(M.coperchio,cil(.03,.036,.006),x,y+.074,z);a(M.cannuccia,cil(.0035,.0035,.1,10),x+.006,y+.115,z,.12,0,-.1)}
/** oggetti dei gesti quotidiani, con l'origine dove si stringono e la parte alta verso +y */
export function cosa(tipo,vuoto){
 const M=materiali(),g=new T.Group(),a=(m,o,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const q=new T.Mesh(o,m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);q.castShadow=true;g.add(q);return q},cil=(r,R,h,n=28)=>new T.CylinderGeometry(r,R,h,n)
 if(tipo==='binocolo'){const n=new T.MeshStandardMaterial({color:0x1b1e21,roughness:.55}),v=new T.MeshStandardMaterial({color:0x3f5f86,roughness:.08,metalness:.4});for(const s of [-1,1]){a(n,cil(.017,.026,.1,20),s*.033,0,-.055,Math.PI/2);a(n,cil(.017,.017,.035,18),s*.031,0,.01,Math.PI/2);a(v,cil(.0225,.0225,.002,20),s*.033,0,-.106,Math.PI/2)}a(n,new RoundedBoxGeometry(.05,.016,.05,2,.005),0,0,-.04);a(n,cil(.007,.007,.03,12),0,.012,-.03,Math.PI/2)}
 else if(tipo==='cocco'){
  // cassetta bianca col ghiaccio, spicchi di cocco e cocomero, tracolla al collo
  const w=new T.MeshStandardMaterial({color:0xf3f1ea,roughness:.6}),r=new T.MeshStandardMaterial({color:0xc93a33,roughness:.7}),i=new T.MeshStandardMaterial({color:0xe6f3f7,roughness:.2}),p=new T.MeshStandardMaterial({color:0xfdfcf6,roughness:.5}),b=new T.MeshStandardMaterial({color:0x5d3a22,roughness:.95}),m=new T.MeshStandardMaterial({color:0xe0483f,roughness:.45}),v=new T.MeshStandardMaterial({color:0x2f7d3a,roughness:.6})
  a(w,new RoundedBoxGeometry(.46,.02,.3,2,.006),0,-.06,0);for(const s of [-1,1]){a(w,new RoundedBoxGeometry(.018,.14,.3,2,.005),s*.222,0,0);a(w,new RoundedBoxGeometry(.46,.14,.018,2,.005),0,0,s*.142);a(r,new T.BoxGeometry(.462,.028,.0195),0,.02,s*.1425)}
  a(i,new T.BoxGeometry(.42,.05,.26),0,-.015,0);const luna=(R,h)=>{const g=new T.CylinderGeometry(R,R,h,18,1,false,0,Math.PI*.9);g.rotateX(Math.PI/2);return g}
  for(let k=0;k<6;k++){const x=-.17+k*.06,z=k%2?-.05:.05;a(b,luna(.052,.02),x,.055,z,0,.5+k,.25);a(p,luna(.047,.0215),x,.0555,z,0,.5+k,.25)}
  for(let k=0;k<3;k++){const z=-.075+k*.07;a(v,luna(.07,.024),.17,.02,z,0,Math.PI/2,0);a(m,luna(.063,.0255),.17,.021,z,0,Math.PI/2,0)}
  // tracolla: sale dai due fianchi fin dietro al collo
  for(const s of [-1,1]){const c=new T.CatmullRomCurve3([[s*.225,.05,.04],[s*.19,.24,.16],[s*.12,.47,.29],[s*.07,.53,.4]].map(q=>new T.Vector3(...q)));a(r,new T.TubeGeometry(c,16,.008,6),0,0,0)}
 }
 else if(tipo==='carta')a(M.carta,new RoundedBoxGeometry(.0856,.0012,.054,2,.0005),0,0,0,0,Math.PI/2)
 else if(tipo==='soldi')for(let i=0;i<4;i++)a(M.soldi,new T.PlaneGeometry(.14,.075,6,1),(i-1.5)*.006,i*.0012,(i-1.5)*.004,-Math.PI/2,0,Math.PI/2+(i-1.5)*.1)
 else if(tipo==='tazza'){a(M.ceramica,new T.LatheGeometry([[0,-.03],[.02,-.03],[.024,-.024],[.034,.012],[.037,.032],[.0345,.032],[.031,.01],[0,-.02]].map(p=>new T.Vector2(...p)),32));a(M.caffe,new T.CircleGeometry(.033,28),0,.02,0,-Math.PI/2);a(M.bordo,new T.TorusGeometry(.0362,.0012,8,32),0,.027,0,Math.PI/2);a(M.ceramica,new T.TorusGeometry(.015,.0036,10,20,4),.044,.004,0,0,0,-2)}
 else if(tipo==='lattina'){a(M.latta,cil(.0285,.0285,.1));a(M.metallo,cil(.024,.0285,.008),0,.054);a(M.metallo,cil(.0285,.024,.008),0,-.054);a(M.metallo,cil(.0235,.0235,.002),0,.0585);a(M.metallo,new RoundedBoxGeometry(.013,.0016,.022,2,.0007),0,.061,.004)}
 else if(tipo==='snack'){a(M.involucro,new RoundedBoxGeometry(.036,.085,.02,3,.007),0,-.03);a(M.cioccolato,new RoundedBoxGeometry(.029,.05,.015,3,.004),0,.03);for(let i=0;i<9;i++)a(M.involucro,new T.ConeGeometry(.0034,.01,4),(i-4)*.004,.016,.0085)}
 else if(tipo==='ombrello'){
  // telo a otto spicchi teso sulle stecche, asta e manico curvo
  const p=[],ix=[],R=.52,A=8,K=6;for(let i=0;i<=K;i++)for(let j=0;j<=A*4;j++){const t=i/K,q=j/(A*4)*Math.PI*2,v=(j%4)/4,cede=Math.sin(v*Math.PI)*t*t,r=R*t*(1-.075*cede);p.push(Math.cos(q)*r,.86-.2*t*t-.012*cede+.02*cede*(1-t),Math.sin(q)*r)}
  for(let i=0;i<K;i++)for(let j=0;j<A*4;j++){const b=i*(A*4+1)+j;ix.push(b,b+1,b+A*4+1,b+1,b+A*4+2,b+A*4+1)}
  const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3));o.setIndex(ix);o.computeVertexNormals()
  const [c,l]=[[0x16181c,.55],[0x1d2c52,.6],[0x7a1420,.6],[0x24463a,.6],[0xcdb98d,.7],[0x6b7178,.6],[0xd9dde2,.35]][vuoto|0];a(new T.MeshStandardMaterial({color:c,roughness:l,side:T.DoubleSide}),o)
  const L=new T.MeshStandardMaterial({color:0x3a2415,roughness:.4});a(M.metallo,cil(.006,.006,.92,8),0,.42);a(M.metallo,cil(.004,.007,.05,8),0,.885);a(L,cil(.013,.012,.12,10),0,-.02);a(L,new T.TorusGeometry(.028,.011,8,14,Math.PI),.028,-.08,0,0,0,Math.PI)
 }
 else if(tipo==='paletta'){
  // paletta d'ordinanza: disco rosso bordato di bianco sulle due facce, manico bianco con l'impugnatura nera
  const m=M.paletta??=new T.MeshStandardMaterial({roughness:.38,emissive:0xffffff,emissiveIntensity:.16,map:texture(256,256,c=>{
   c.fillStyle='#f4f4f2';c.fillRect(0,0,256,256);c.beginPath();c.arc(128,128,92,0,7);c.fillStyle='#c4101c';c.fill();c.fillStyle='#f4f4f2'
   c.beginPath();c.arc(128,128,46,0,7);c.fill();c.fillStyle='#1a1d26';c.font='900 25px "Barlow Condensed",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle'
   const giro=(t,da,passo)=>[...t].forEach((l,i)=>{const a=da+(i-(t.length-1)/2)*passo;c.save();c.translate(128+Math.sin(a)*110,128-Math.cos(a)*110);c.rotate(a);c.fillText(l,0,0);c.restore()});giro('CARABINIERI',0,.17);giro('POSTO DI CONTROLLO',Math.PI,.15)
   c.fillStyle='#c4101c';c.beginPath();c.moveTo(128,92);c.bezierCurveTo(158,118,146,132,150,150);c.bezierCurveTo(146,166,110,166,106,150);c.bezierCurveTo(110,132,98,118,128,92);c.fill()
  })});m.emissiveMap=m.map
  for(const s of [0,Math.PI])a(m,new T.CircleGeometry(.075,40),0,.265,Math.cos(s)*.0045,0,s);a(M.ceramica,cil(.0765,.0765,.0085,40),0,.265,0,Math.PI/2)
  a(M.ceramica,cil(.0075,.0085,.17,14),0,.12);a(M.gomma,cil(.0135,.0125,.13,16),0,-.005)
 }
 else if(tipo==='panino')return bite()
 else if(/^pacco/.test(tipo))g.add(pacco(+tipo[5]))
 else if(tipo==='cono'){a(M.cialda,cil(.026,.004,.1),0,-.035);a(M.cialda,cil(.029,.026,.014),0,.02);a(M.gusto1,new T.SphereGeometry(.031,24,18),0,.043);a(M.gusto2,new T.SphereGeometry(.028,24,18),.004,.078,.003);a(M.cialda,cil(.004,.004,.07,10),.018,.1,0,0,0,-.35)}
 else if(tipo==='trancio')fetta(a,M,0,0,.1,0) // in mano il cornicione, la punta verso la bocca
 else if(tipo==='patatina')for(let i=0;i<2;i++)a(M.patata,new RoundedBoxGeometry(.008,.062,.008,2,.002),i*.009,.02+i*.006,0,.1,0,i*.14)
 else if(tipo==='bicchiere')bibitone(a,M,cil,0,-.02,0)
 else if(tipo==='piatto'){a(M.ceramica,new T.LatheGeometry([[0,0],[.1,0],[.115,.004],[.155,.014],[.158,.018],[.15,.017],[.112,.008],[0,.007]].map(p=>new T.Vector2(...p)),48));g.userData.fette=[];if(!vuoto)for(let i=0;i<8;i++){const n=g.children.length;fetta(a,M,0,.014,0,i*Math.PI/4);g.userData.fette.push(g.children.slice(n))}}
 else if(tipo==='pizzone'){
  // pizza gigante su tagliere tondo: otto spicchi con salsiccia e fagioli, un boccale accanto non serve
  const L=M.legnoTondo??=new T.MeshStandardMaterial({color:0x8a5a33,roughness:.75}),F=M.fagiolo??=new T.MeshStandardMaterial({color:0x74301c,roughness:.32});a(L,cil(.225,.215,.018,40),0,.009);a(L,new RoundedBoxGeometry(.07,.016,.14,2,.006),0,.009,.27)
  const q=new T.Group(),s=(m,o,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const u=new T.Mesh(o,m);u.position.set(x,y,z);u.rotation.set(rx,ry,rz);u.castShadow=true;q.add(u);return u};q.scale.setScalar(1.56);q.position.y=.018;g.add(q);g.userData.fette=[];const chicco=new T.SphereGeometry(.0066,8,6).scale(1,.62,.7)
  if(!vuoto)for(let i=0;i<8;i++){const n=q.children.length,t=i*Math.PI/4,P=(u,v)=>[u*Math.cos(t)+v*Math.sin(t),-u*Math.sin(t)+v*Math.cos(t)];fetta(s,M,0,0,0,t);for(const [u,v] of [[.004,-.055],[-.012,-.074],[.02,-.08],[-.026,-.104],[.008,-.108],[.033,-.107]]){const [x,z]=P(u,v);s(F,chicco,x,.012,z,0,u*90,0)}g.userData.fette.push(q.children.slice(n))}
 }
 else if(tipo==='padella'){
  // padella di ghisa con i fagioli al sugo (arredobud.js)
  const A=M.bud??=materialiBud(),dentro=new T.Group();g.add(dentro);g.userData.fagioli=dentro;padellata((m,o,x=0,y=0,z=0,ry=0,rx=0,rz=0)=>{const u=new T.Mesh(o,m);u.position.set(x,y,z);u.rotation.set(rx,ry,rz,'YXZ');u.castShadow=true;g.add(u);return u},A)
 }
 else if(tipo==='vassoio'){
  // vassoio con bordo rialzato, tovaglietta stampata, panino incartato, patatine e bibita
  const rr=(w,h,r)=>{const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s},bordo=rr(.43,.31,.04);bordo.holes.push(rr(.405,.285,.03))
  a(M.plastica,new T.ExtrudeGeometry(rr(.42,.3,.035),{depth:.004,bevelSize:.003,bevelThickness:.002,bevelSegments:2,curveSegments:8}),0,.002,0,-Math.PI/2);a(M.plastica,new T.ExtrudeGeometry(bordo,{depth:.012,bevelSize:.002,bevelThickness:.002,bevelSegments:2,curveSegments:8}),0,.004,0,-Math.PI/2);a(M.tovaglietta,new T.PlaneGeometry(.37,.25),0,.0095,0,-Math.PI/2)
  const parti=g.userData.parti={},pezzo=(n,f)=>{const i=g.children.length;f();parti[n]=g.children.slice(i)}
  if(!vuoto){pezzo('panino',()=>{const b=bite();b.position.set(-.09,.05,.02);b.scale.setScalar(1.05);g.add(b);a(M.incarto,new T.CylinderGeometry(.066,.052,.03,9,1,true),-.09,.026,.02)});pezzo('patatine',()=>{a(M.scatola,new T.CylinderGeometry(.045,.032,.075,4,1,true),.05,.048,.055,0,Math.PI/4);for(let i=0;i<16;i++)a(M.patata,new RoundedBoxGeometry(.008,.07+i%4*.008,.008,1,.0015),.05+(i%4-1.5)*.014,.075+i%3*.006,.055+(Math.floor(i/4)-1.5)*.011,(i%3-1)*.1,0,(i%5-2)*.07)});pezzo('bicchiere',()=>bibitone(a,M,cil,.13,.068,-.06))}
  else{a(M.incarto,new T.IcosahedronGeometry(.032,1),-.06,.034,.02);a(M.scatola,new T.CylinderGeometry(.045,.032,.075,4,1,true),.05,.028,.055,Math.PI/2,0,.4)}
 }
 else if(tipo==='boccale')boccale(a,0,-.02,0)
 else if(tipo==='lamina'){
  // piede di porco realistico: asta esagonale in acciaio rosso, punta piatta e forchetta curva
  const mP=new T.MeshStandardMaterial({color:0xc62828,roughness:.35,metalness:.65})
  const mT=new T.MeshStandardMaterial({color:0x9ea4aa,roughness:.28,metalness:.88})
  a(mP,new T.CylinderGeometry(.011,.011,.50,6),0,-.21,-.02)
  a(mP,new T.TorusGeometry(.032,.010,6,12,Math.PI),0,-.46,-.052,0,Math.PI/2,Math.PI)
  a(mT,new RoundedBoxGeometry(.026,.06,.006,2,.002),0,.045,-.02,.18)
  a(mT,new RoundedBoxGeometry(.032,.04,.008,2,.002),0,-.46,-.084,-.35)
 }
 else if(tipo==='forchetta'){a(M.metallo,new RoundedBoxGeometry(.011,.0022,.13,2,.001),0,0,.03,.12);a(M.metallo,new RoundedBoxGeometry(.021,.002,.03,2,.0009),0,.009,-.045,.05);for(let i=0;i<4;i++)a(M.metallo,new T.BoxGeometry(.0026,.0018,.034),(i-1.5)*.0056,.0105,-.074,-.05);carne(a,0,.014,-.082,.55,0)}
 else if(tipo==='cestino'){
  // cestino da spesa: vasca forata grigia, manico nero, qualche confezione dentro
  const G=M.cestino??=new T.MeshStandardMaterial({color:0x7c8286,roughness:.55}),b=(w,h,d,x,y,z,rx=0,rz=0)=>a(G,new T.BoxGeometry(w,h,d),x,y,z,rx,0,rz);b(.24,.012,.38,0,-.42,0)
  for(const s of [-1,1]){b(.012,.022,.44,s*.15,-.2,0);b(.3,.022,.012,0,-.2,s*.216);for(let h=0;h<4;h++){b(.008,.022,.4+h*.01,s*(.126+h*.005),-.392+h*.048,0);b(.25+h*.01,.022,.008,0,-.392+h*.048,s*(.196+h*.005))}for(let k=0;k<9;k++)b(.006,.2,.012,s*.138,-.31,(k-4)*.047,0,s*-.1);for(let k=0;k<5;k++)b(.012,.2,.006,(k-2)*.05,-.31,s*.206,s*.09);a(M.gomma,new T.CylinderGeometry(.006,.006,.22,10),0,-.1,s*.105,s*-1.02)}
  a(M.gomma,new T.CylinderGeometry(.012,.012,.16,14),0,0,0,Math.PI/2);a(M.scatola,new RoundedBoxGeometry(.09,.2,.06,2,.006),.03,-.3,.08,0,.3);a(M.incarto,new RoundedBoxGeometry(.1,.14,.09,2,.01),-.05,-.33,-.05,0,-.2);a(M.verde,new T.CylinderGeometry(.03,.033,.22,18),.06,-.3,-.11)
 }
 else if(tipo==='tagliere'){
  // tagliere di legno con la bistecca a fette, patatine nel cestino di ferro, salsa e boccale
  const G=g.userData.griglia={fette:[],patatine:[],boccale:[]},C=carni();a(C.legno,new RoundedBoxGeometry(.42,.02,.27,3,.008),0,.01,0);a(C.legno,new RoundedBoxGeometry(.05,.018,.09,3,.008),-.232,.01,0);a(C.solco,new T.TorusGeometry(.098,.003,6,40),-.045,.0195,.01,-Math.PI/2).scale.set(1.25,1,1)
  for(let i=0;i<7;i++)G.fette.push(carne(a,-.115+i*.027,.034,.015+Math.sin(i*1.9)*.004,1,.42))
  a(C.osso,new T.CylinderGeometry(.009,.011,.1,12),-.15,.032,.0,0,.4,1.52);for(let i=0;i<3;i++)a(M.verde,new T.IcosahedronGeometry(.007,0),-.06+i*.05,.024,.078-i%2*.01,i,i*2)
  a(M.acciaio,new T.CylinderGeometry(.036,.03,.055,20,1,true),.095,.047,.07);a(M.acciaio,new T.CircleGeometry(.03,20),.095,.024,.07,-Math.PI/2);for(let i=0;i<18;i++)G.patatine.push(a(M.patata,new RoundedBoxGeometry(.008,.066+i%4*.008,.008,1,.0015),.095+(i%4-1.5)*.012,.066+i%3*.006,.07+(Math.floor(i/4)-2)*.01,(i%3-1)*.14,0,(i%5-2)*.09))
  a(M.ceramica,new T.CylinderGeometry(.022,.017,.02,24),.045,.03,-.085);a(C.salsa,new T.CircleGeometry(.0195,24),.045,.0395,-.085,-Math.PI/2);if(!vuoto){const n=g.children.length;boccale(a,.15,.098,-.06);G.boccale=g.children.slice(n)}
 }
  // pistola della pompa di Astra: impugnatura all'origine, punta e verso in userData
  else if(tipo==='pistola'){const e=erogatore();g.add(e);g.userData.leva=e.userData.leva}
 return g
}
/** tubo della pompa che pende tra due punti del mondo: aggiorna(da,a) */
export function tubo(){
 const n=26,m=8,P=new Float32Array((n+1)*(m+1)*3),I=[];for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;I.push(a,b,a+1,b,b+1,a+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setIndex(I);const o=new T.Mesh(g,materiali().gomma);o.frustumCulled=false;o.castShadow=true
 const c=new T.CubicBezierCurve3(new T.Vector3(),new T.Vector3(),new T.Vector3(),new T.Vector3()),p=new T.Vector3(),t=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3()
 o.aggiorna=(da,a,terra)=>{c.v0.copy(da);c.v3.copy(a);c.v1.copy(da).lerp(a,.22);c.v1.y=Math.max(terra-.35,Math.min(da.y,a.y)-1.35);c.v2.copy(da).lerp(a,.8);c.v2.y=Math.max(terra-.25,a.y-.75)
  for(let i=0;i<=n;i++){c.getPoint(i/n,p);c.getTangent(i/n,t);p.y=Math.max(terra+.03,p.y);u.set(t.z,0,-t.x);if(u.lengthSq()<1e-6)u.set(1,0,0);u.normalize();v.crossVectors(t,u).normalize();for(let j=0;j<=m;j++){const k=j/m*Math.PI*2,q=(i*(m+1)+j)*3,x=Math.cos(k)*.0165,y=Math.sin(k)*.0165;P[q]=p.x+u.x*x+v.x*y;P[q+1]=p.y+u.y*x+v.y*y;P[q+2]=p.z+u.z*x+v.z*y}}g.attributes.position.needsUpdate=true;g.computeVertexNormals()}
 return o
}
