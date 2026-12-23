// Un abitacolo vero per tutte le auto. I modelli comprati hanno dentro il vuoto o vetri scuri: qui si montano plancia, montanti,
// sportello, volante e specchi ricavati dalla 458, scalati e rivestiti in modo diverso per ogni modello. Davanti resta il cofano vero dell'auto.
import * as T from 'three'
import {ferrari} from './realcar.js'
import {texture} from './geo.js'
import {STRADA} from './strada.js'
import {models} from './town.js'
import pelle from './assets/interni/pelle.jpg'
import alcantara from './assets/interni/alcantara.jpg'
import carbonio from './assets/interni/carbonio.jpg'
import alluminio from './assets/interni/alluminio.jpg'
import traforata from './assets/astra/cruscotto2.jpg'
import trapuntata from './assets/astra/cruscotto4.jpg'
import fibra from './assets/astra/cruscotto5.jpg'
// [z e altezza della base del parabrezza, mezza larghezza], misurati sul piano di chi guida (attrezzo g21)
const BASE={laferrari:[-1.3,.78,1],huayra:[-1.2,.78,.96],jesko:[-1.25,.78,1],f812:[-.85,.86,.97],pista:[-1.25,.8,1],chiron:[-1.2,.82,1],p1:[-1.35,.78,1],aventador:[-1.35,.79,1.01],agera:[-1.1,.73,.98],miata:[-.7,.84,.85],p930:[-.75,.86,.88],m3gtr:[-.95,.85,.9],sc300:[-.85,.92,.91],delta:[-.8,.88,.83],r34:[-.95,.94,.88],rx7:[-.75,.83,.88],nsx:[-1.05,.77,.95],
 testarossa:[-1.05,.79,.95],s14:[-.9,.88,.83],urus:[-1.2,1.18,1.01],xj220:[-1.35,.81,1.05],gallardo:[-1.25,.81,1],gtr:[-.9,.82,.99],sian:[-1.3,.8,1.02],punto:[-1,.92,.84],mercedes_e:[-1.05,.98,.89],cinquecento:[-.8,.86,.72],audiq7:[-1.15,1.21,.99],
 m3e30:[-1,.93,.84],sprinter:[-2,1.4,.9],logan:[-1.05,1.03,.87],porsche:[-.95,.8,.91],evoque:[-1,1.23,.96],mustang:[-.8,.87,.92],classeg:[-.95,1.22,.92],e36:[-.85,.88,.86],dodge:[-1,.96,1],audir8:[-1.15,.82,.96],gt3:[-1.05,.85,.97]}
// d plancia, l pelle bassa, f cuciture, i inserti, c cielo, g strumenti, b fondo e scritta dello stemma
const S=(d,l,f,i,c,g,b='#15161a',t='#e8e8ea')=>({d,l,f,i,c,g,b,t}),K=0x26272b,N=0x1d1e22
const STYLE={laferrari:S(N,0x8c1a1c,0xc8282c,'carbonio',N,'giallo','#f0bf12','#16130a'),huayra:S(K,0x7a4a24,0xb98a5a,'alluminio',N,'acciaio','#1b2f57','#e9eef5'),jesko:S(N,0x2a2b30,0xe0a81e,'carbonio',N,'digitale','#17324f','#e9eef5'),f812:S(K,0x8a5a32,0xb98a5a,'carbonio',N,'giallo','#f0bf12','#16130a'),pista:S(N,N,0xc8282c,'carbonio',N,'rosso','#f0bf12','#16130a'),
 chiron:S(K,0x24406e,0x4a74b8,'alluminio',N,'bugatti','#a51620','#f4f4f4'),p1:S(N,N,0xe0a81e,'carbonio',N,'digitale'),aventador:S(K,N,0xd8a012,'carbonio',N,'digirosso','#0d0d0f','#e2b43a'),agera:S(K,0x8c3a14,0xe0641e,'carbonio',N,'nero','#17324f','#e9eef5'),miata:S(K,0x8a5a32,0xb98a5a,'alluminio',0x2c2d31,'classico'),p930:S(K,0x561a1c,0x8c2a2a,'alluminio',0x37353a,'classico','#1a1a1d','#d9b25a'),
 m3gtr:S(N,N,0x2b62c8,'carbonio',N,'bianco','#f2f3f5','#20549e'),sc300:S(0x3a3835,0x8d8272,0x6d6458,'legno',0x8d8778,'nero'),delta:S(N,0x24406e,0xc8242a,'alluminio',0x3a3b40,'gialli','#1b2f57','#f2c21a'),r34:S(K,K,0x8a9098,'alluminio',0x4a4b50,'bianco','#a51620','#f4f4f4'),
 rx7:S(K,0x7a1c20,0xb0282c,'alluminio',N,'nero'),nsx:S(K,0x94694a,0xb08a68,'carbonio',N,'nero'),testarossa:S(K,0xa98a63,0x8d7350,'alluminio',0x37353a,'classico','#f0bf12','#16130a'),s14:S(K,0x4a4c52,0x7d8087,'alluminio',0x55565b,'nero'),
 urus:S(K,0x8a3f1c,0xc75a22,'carbonio',N,'digirosso','#0d0d0f','#e2b43a'),xj220:S(0x35353a,0x8f8a82,0x6f6a62,'legno',0x8a867d,'classico','#123a2c','#e6dcc0'),gallardo:S(K,0xb8860f,0xe0ac20,'carbonio',N,'nero','#0d0d0f','#e2b43a'),gtr:S(K,0x6d1519,0xb0282c,'carbonio',N,'digitale'),
 sian:S(N,0x8a6a1c,0xd8a63a,'carbonio',N,'digirosso','#0d0d0f','#e2b43a'),punto:S(0x3c3d42,0x5a5d64,0x6d7078,'alluminio',0x9a9890,'nero'),mercedes_e:S(K,0x8b7a63,0x6d5f4c,'legno',0x9a9484,'nero'),cinquecento:S(0x9b1f22,0xd8cbb0,0x9b1f22,'alluminio',0xd8d2c2,'classico','#9b1f22','#f4f0e6'),
 audiq7:S(K,0x6b4a32,0x8a6648,'legno',0x8d8a84,'digitale'),m3e30:S(K,K,0x55585f,'alluminio',0x6d6e72,'classico'),sprinter:S(0x3a3b3f,0x44464b,0x55575c,'alluminio',0x8d8c88,'nero'),logan:S(0x3a3b40,0x6a6c70,0x7a7c80,'alluminio',0xa19f98,'nero'),porsche:S(K,0x7a1c20,0xb0282c,'alluminio',N,'nero','#1a1a1d','#d9b25a'),
 evoque:S(K,0xc9c1b2,0x8f887a,'alluminio',0x4a4b50,'digiambra'),mustang:S(K,0x7a2a1c,0x9b3a28,'alluminio',0x37353a,'classico'),classeg:S(K,0x7d2024,0xa53034,'carbonio',N,'digitale'),e36:S(K,0x55575c,0x6d7078,'alluminio',0x6d6e72,'nero'),dodge:S(K,0x3a3b40,0xc8342a,'carbonio',N,'bianco'),audir8:S(K,0x8c2024,0xc0343a,'carbonio',N,'nero'),gt3:S(N,N,0xd8242a,'carbonio',N,'digirosso')}
// interni delle auto famose del traffico: sei allestimenti condivisi
const GIRO={rosso:S(N,0x8c1a1c,0xc8282c,'carbonio',N,'rosso'),sport:S(K,0x34363b,0x8a9098,'alluminio',N,'bianco'),nobile:S(K,0x8b7a63,0x6d5f4c,'legno',0x9a9484,'digiambra','#0d0d0f','#d9c27a'),chiaro:S(0x3a3b40,0xc9c4b8,0x9a958a,'alluminio',0xb8b4aa,'digitale'),cuoio:S(K,0x7a4a24,0xb98a5a,'legno',0x37353a,'digitale','#1b2f57','#e9eef5'),lavoro:S(0x3a3b3f,0x44464b,0x55575c,'alluminio',0x8d8c88,'nero')}
for(const k in STRADA){BASE[k]=STRADA[k].b;STYLE[k]=GIRO[STRADA[k].s]}
/** rivestimento dei sedili dai disegni di ChatGPT: r traforata con cuciture rosse, t trapuntata color cuoio */
const RIVESTE={laferrari:'r',pista:'r',gt3:'r',audir8:'r',dodge:'r',huayra:'t',f812:'t',miata:'t',evoque:'t'}
const maps={}
function map(url,size,rough){const k=url.slice(-40)+size;return maps[k]??=(()=>{const t=new T.TextureLoader().load(url);t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.repeat.setScalar(1/size);t.anisotropy=8;if(!rough)t.colorSpace=T.SRGBColorSpace;return t})()}
function wood(){return maps.legno??=(()=>{const t=texture(512,512,c=>{c.fillStyle='#5a2f14';c.fillRect(0,0,512,512);let s=5;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<260;i++){const y=r()*512,k=r();c.strokeStyle=k>.5?`rgba(30,12,4,${.12+r()*.3})`:`rgba(160,92,42,${.08+r()*.22})`;c.lineWidth=.6+r()*3.4;c.beginPath();for(let x=0;x<=512;x+=16)c.lineTo(x,y+Math.sin(x*.012+i)*9+Math.sin(x*.037+i*2)*3);c.stroke()}});t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.repeat.setScalar(1/.34);return t})()}
const std=o=>new T.MeshStandardMaterial(o),soft=(c,m,size,o)=>std({color:c,map:map(m,size),bumpMap:map(m,size,1),bumpScale:.55,roughness:.58,...o})
/** quale rivestimento prende un pezzo della 458 (null = non serve) */
function part(n,c,up){
 if(n==='leather')return c.y>.8&&Math.abs(c.x)<.7||c.y>.95?'pelle':'bassa'
 if(n==='trim')return 'filo'
 if(Math.abs(c.x)>.7&&c.z<-.99)return null // spigoli che nella 458 stanno sotto la carrozzeria
 if(n==='interior_light'||n==='interior_dark')return c.y>.99?'cielo':'plastica'
 if(/^carbon/.test(n))return 'inserto'
 // la targhetta col nome della Ferrari si toglie: al suo posto c'è quella dell'auto che guidi
 if(n==='chrome')return c.x>.34&&c.x<.53&&c.y>.765&&c.y<.825&&c.z>-.63&&c.z<-.56?null:'cromo'
 if(n==='metal')return 'metallo'
 if(n==='plastic_gray'||n==='wipers')return 'grigio'
 if(n==='carpet')return 'moquette'
 if(n==='body')return c.y>.5&&Math.abs(c.x)>.62&&c.z>-.76&&c.z<.6?'vernice':null
 return null
}
let kit=null
/** pezzi dell'abitacolo, una volta sola: {geo:{classe:geometria}, wheel, glass:{centro, sinistra}} in coordinate della 458 */
function build(proto){
 if(kit)return kit
 proto.updateMatrixWorld(true);const B={},v=[0,1,2].map(()=>new T.Vector3()),q=[0,1,2].map(()=>new T.Vector3()),c=new T.Vector3(),e=new T.Vector3(),f=new T.Vector3(),N=new T.Matrix3()
 proto.traverse(o=>{
  if(!o.isMesh||/^(wheel|steering)/i.test(o.parent.name)||o.name==='contatto')return
  const n=o.name.replace(/_door$/,''),P=o.geometry.attributes.position,Q=o.geometry.attributes.normal,I=o.geometry.index;if(!Q||!I)return;N.getNormalMatrix(o.matrixWorld)
  for(let i=0;i<I.count;i+=3){
   for(let k=0;k<3;k++)v[k].fromBufferAttribute(P,I.getX(i+k)).applyMatrix4(o.matrixWorld);c.copy(v[0]).add(v[1]).add(v[2]).divideScalar(3);if(c.z<-1.17||c.z>.62||c.y<.33)continue
   const k0=part(n,c);if(!k0)continue
   const b=B[k0]??={p:[],n:[],u:[]};f.copy(v[1]).sub(v[0]).cross(e.copy(v[2]).sub(v[0]));const ax=Math.abs(f.x),ay=Math.abs(f.y),az=Math.abs(f.z),side=ax>ay&&ax>az?0:ay>az?1:2
   for(let k=0;k<3;k++){q[k].fromBufferAttribute(Q,I.getX(i+k)).applyMatrix3(N).normalize();b.p.push(v[k].x,v[k].y,v[k].z);b.n.push(q[k].x,q[k].y,q[k].z);b.u.push(...(side===0?[v[k].z,v[k].y]:side===1?[v[k].x,v[k].z]:[v[k].x,v[k].y]))}
  }
 })
 const geo={};for(const k in B){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(B[k].p,3));g.setAttribute('normal',new T.Float32BufferAttribute(B[k].n,3));g.setAttribute('uv',new T.Float32BufferAttribute(B[k].u,2));g.setIndex([...Array(B[k].p.length/3).keys()]);geo[k]=g}
 const sw=proto.getObjectByName('steering_wheel'),wheel=new T.Group();wheel.applyMatrix4(sw.parent.matrixWorld);wheel.add(sw.clone(true))
 return kit={geo,wheel}
}
/** colore della carrozzeria: quello scelto o il materiale verniciato più grande */
function paintOf(root){let best=null,n=0;root.traverse(o=>{if(!o.isMesh||[].concat(o.material).some(m=>m.userData.role!=='paint'))return;const k=o.geometry.attributes.position.count;if(k>n){n=k;best=o.material}});return best}
function emblem(st,name){return texture(256,256,c=>{const g=c.createRadialGradient(100,90,20,128,128,140);g.addColorStop(0,'#fff4');g.addColorStop(1,'#0000');c.fillStyle=st.b;c.fillRect(0,0,256,256);c.fillStyle=g;c.fillRect(0,0,256,256);c.strokeStyle=st.t;c.lineWidth=9;c.beginPath();c.arc(128,128,108,0,7);c.stroke();c.lineWidth=4;c.beginPath();c.arc(128,128,94,0,7);c.stroke();c.fillStyle=st.t;c.textAlign='center';c.textBaseline='middle';c.font='italic 800 132px "Barlow Condensed",Cond,Arial';c.fillText(name[0],122,134)})}
/** prepara l'innesto; ready(frame) quando la 458 è caricata. Torna null se per quell'auto non serve */
export function graft(car,kind,holder){
 const at=BASE[kind];if(!at)return null
 const st=STYLE[kind]||STYLE.punto,frame=new T.Group(),s=T.MathUtils.clamp(at[2]/.97,.9,1.04),[zb,yb]=at
 frame.name='abitacolo';frame.scale.setScalar(s);frame.position.set(0,yb-.82*s,zb+1.1*s);frame.visible=false
 const name=(models.find(m=>m.kind===kind)?.name||STRADA[kind]?.nome||'Riva Motors'),paint=paintOf(holder)
 const M={pelle:soft(st.d,pelle,.15),bassa:RIVESTE[kind]||GIRO.cuoio===st||GIRO.nobile===st||GIRO.rosso===st?std({map:map(...(RIVESTE[kind]||(GIRO.rosso===st?'r':'t'))==='r'?[traforata,.42]:[trapuntata,.52]),roughness:.55,bumpMap:map(...(RIVESTE[kind]||(GIRO.rosso===st?'r':'t'))==='r'?[traforata,.42,1]:[trapuntata,.52,1]),bumpScale:1.1}):soft(st.l,pelle,.15),filo:std({color:st.f,roughness:.5}),plastica:soft(0x2a2b2f,pelle,.09,{roughness:.66,bumpScale:.3}),cielo:soft(st.c,alcantara,.2,{roughness:.95}),
  inserto:st.i==='legno'?std({map:wood(),roughness:.16,metalness:.05}):st.i==='carbonio'?std({map:map(fibra,.16),roughness:.2,metalness:.3}):soft(0xa9adb3,alluminio,.3,{metalness:.9,roughness:.34,bumpScale:.15}),
  cromo:std({color:0xd5d9dd,metalness:1,roughness:.12}),metallo:soft(0x9a9ea4,alluminio,.3,{metalness:.9,roughness:.32,bumpScale:.12}),grigio:std({color:0x1b1c1f,roughness:.6}),moquette:soft(0x232428,alcantara,.1,{roughness:1}),vernice:std({color:car.paint!=null?new T.Color(car.paint).getHex():paint?.color?.getHex()??0x8a8d92,roughness:.28,metalness:.35})}
 for(const k in M)M[k].side=T.DoubleSide
 // di notte la luce degli strumenti schiarisce appena i rivestimenti
 const night=['pelle','bassa','plastica','inserto'].map(k=>M[k]);for(const m of night){m.emissive.copy(m.color);m.emissiveMap=m.map;m.emissiveIntensity=0}
 const W={steering_leather:soft(st.d===K||st.d===N?0x232428:st.d,st.i==='carbonio'?alcantara:pelle,.12),steering_carbon:M.inserto,steering_trim:M.filo,steering_metal:M.metallo,steering_column:M.plastica}
 // cofano vero: si vede solo quello che sta davanti al parabrezza
 const plane=new T.Plane(),local=new T.Plane(new T.Vector3(0,0,-1),zb+.03),swap=[],cut=new Map(),hood=m=>{if(cut.has(m))return cut.get(m);const c=m.clone();c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;c.clippingPlanes=[plane];cut.set(m,c);return c}
 const known=new Set(),scan=()=>holder.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||known.has(o))return;let w=o;while(w&&w!==holder){if(w===frame||/^wheel/i.test(w.name))return;w=w.parent}known.add(o);const L=[].concat(o.material),clear=L.some(m=>m.userData.role==='glass'||m.transparent&&m.opacity<.9);swap.push({o,ao:!!o.userData.noAO,day:o.material,in:clear?null:Array.isArray(o.material)?o.material.map(hood):hood(o.material)})})
 scan();holder.add(frame);let live=false,kids=0
 const out={frame,style:st,name,ready:false,eye:[-.37*s,frame.position.y+1.06*s,frame.position.z+.18*s],scale:s,hw:at[2],
  /** dentro: abitacolo e solo il cofano davanti. Negli specchi torna l'auto intera */
  inside(on){if(on)scan();live=on;frame.visible=on;for(const q of swap){q.o.userData.noAO=on||q.ao;if(on){if(q.in)q.o.material=q.in;else q.o.visible=false}else{q.o.material=q.day;q.o.visible=true}}},
  tick(dark=0){if(live&&(swap.some(q=>q.in?q.o.material!==q.in:q.o.visible)||holder.children.length!==kids)){kids=holder.children.length;for(const q of swap)if(q.in&&q.o.material!==q.in){q.day=q.o.material;q.in=Array.isArray(q.day)?q.day.map(hood):hood(q.day)}out.inside(true)}for(const m of night)m.emissiveIntensity=dark*.05;holder.updateWorldMatrix(true,false);plane.copy(local).applyMatrix4(holder.matrixWorld)}}
 out.when=new Promise(ok=>ferrari(p=>{
  const {geo,wheel}=build(p),parts={};for(const k in geo){const m=parts[k]=new T.Mesh(geo[k],M[k]);m.receiveShadow=true;m.castShadow=false;frame.add(m)}
  const w=wheel.clone(true);w.traverse(o=>{if(o.isMesh){if(W[o.name])o.material=W[o.name];o.castShadow=false;if(o.name==='steering_centre')o.visible=false}});frame.add(w)
  const floor=new T.Mesh(new T.BoxGeometry(1.62,.02,1.75),M.moquette);floor.position.set(0,.335,-.32);frame.add(floor)
  const plate=new T.Mesh(new T.PlaneGeometry(.125,.0235),new T.MeshStandardMaterial({map:texture(640,120,c=>{c.clearRect(0,0,640,120);c.textAlign='center';c.textBaseline='middle';c.font='italic 700 78px "Barlow Condensed",Cond,Arial';const g=c.createLinearGradient(0,20,0,100);g.addColorStop(0,'#fff');g.addColorStop(.5,'#aeb4bb');g.addColorStop(1,'#f0f2f4');c.fillStyle=g;c.fillText(name.toUpperCase(),320,62,620)}),transparent:true,metalness:.5,roughness:.25,depthWrite:false}));plate.position.set(.445,.7975,-.579);plate.rotation.x=-.05;frame.add(plate)
  out.parts=parts;out.badge=emblem(st,name);out.ready=true;ok(out)}))
 return out
}
