// Grafica degli interni profondi (dati in rooms.js): muri, vetrine, insegne, arredi veri e persone.
// Arredi Poly Haven (CC0) e Sketchfab (CC BY, autori in CREDITI.md) preparati con tools/room_convert.py.
import * as T from 'three'
import {RoundedBoxGeometry} from './scatolatonda.js'
import {texture} from './geo.js'
import {glb} from './draco.js'
import {resident} from './human.js'
import {palestra} from './esercizi.js'
import {ballaOspite} from './ballo.js'
import {paramenti} from './vesti.js'
import {crea,passo,inGiro} from './giro.js'
/** come tiene le mani chi spinge o si appoggia a qualcosa */
const TIENE={carrello:'spinge',deambulatore:'deambula',flebo:'asta'}
import {places} from './town.js'
import {CIBO_NUOVO} from './luoghinuovi.js'
import {DEPTH,HALF,at,heading,clerkSpot} from './rooms.js'
import {shopCar} from './shopcar.js'
import {prop} from './props.js'
import {jewel} from './gioielleria.js'
import {monta as montaArredi} from './arredi.js'
import {indoorEnv,indoorAll} from './chiuso.js'
import {display} from './orologi.js'
import {scegli} from './movimenti.js'
import viewA from './assets/hf/tramonto.jpg'
import viewB from './assets/hf/lungomare_notte.jpg'
const url=n=>{const m=n.startsWith('gun_')?require('./assets/guns/'+n.slice(4)+'.glb'):require('./assets/rooms/'+n+'.glb');return m.default||m}
const img=n=>{const m=require('./assets/rooms/tex/'+n+'.jpg');return m.default||m}

// modelli il cui davanti non è +Z: di quanto girarli
const FIX={slot:-Math.PI/2,tapis:Math.PI/2}
const models={}
/** pezzi di un modello [{g,m,x}] (geometria, materiale, matrice), caricati una volta sola */
const load=n=>models[n]??=new Promise((ok,no)=>glb.load(url(n),s=>{
 const out=[];s.scene.updateMatrixWorld(true)
 s.scene.traverse(o=>{if(o.isMesh){o.material.color.multiplyScalar(.72);out.push({g:o.geometry,m:o.material,x:o.matrixWorld.clone()})}});ok(out)
},undefined,no))
const maps={}
function photo(n,rx,ry,color=true){
 const k=n+rx+ry;if(maps[k])return maps[k]
 const t=new T.TextureLoader().load(img(n));t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;if(color)t.colorSpace=T.SRGBColorSpace
 return maps[k]=t
}
// al chiuso i colori sono più scuri: la luce del cielo riempie comunque tutto e i bianchi brucerebbero
const DIM=.6,std=(color,roughness=.6,metalness=0,o)=>{const m=new T.MeshStandardMaterial({color,roughness,metalness,...o});if(!metalness)m.color.multiplyScalar(DIM);return m}
const glow=color=>new T.MeshBasicMaterial({color})
const H=4.2,Y=.28 // soffitto e pavimento

/** cosa mangia e beve chi è seduto, per tipo di locale */
const CIBO={...CIBO_NUOVO,pollo:['panino','bicchiere'],griglia:['forchetta','boccale'],burger:['panino','bicchiere'],pizza:['trancio','bibita'],gelato:['cono','caffe'],bar:['snack','caffe']}
/** Costruisce tutte le stanze dentro group. clerks riceve i commessi, come per gli altri negozi */
export function buildRooms(group,clerks,renderer){
 const sala=indoorEnv(renderer)
 const rooms=[],dummy=new T.Object3D(),frame=std(0x1c1d20,.35,.7),glass=new T.MeshPhysicalMaterial({color:0xcfe3ea,roughness:.05,metalness:0,transparent:true,opacity:.16,side:T.DoubleSide,depthWrite:false}),wood=std(0x6b4a30,.5),steel=std(0xb9c0c6,.3,.85)
 for(const [idx,p] of places.entries()){
  const R=p.room;if(!R)continue
  const g=new T.Group(),near=new T.Group(),showcase=[],pezzi=[],{dir}=p,cx=(p.x0+p.x1)/2,inst={},spin=[]
  group.add(g);g.add(near)
  const turn=f=>f==='+'?0:f==='-'?Math.PI:(f==='P'?-1:1)*dir*Math.PI/2
  const put=(o,d,w,y=0,f='P')=>{const [x,z]=at(p,d,w);o.position.set(x,Y+y,z);o.rotation.y=turn(f);g.add(o);return o}
  const box=(w,h,d,m,r=.02)=>{const o=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.1,h/2.1,d/2.1)),m);o.castShadow=o.receiveShadow=true;return o}
  let wall=null
  // il capannone dell'officina ha il suo guscio in speedworks.js
  if(!R.hall){
  // pavimento, soffitto, tre pareti e battiscopa
  const floorMat=R.carpet?std(R.carpet,.95,0,{normalMap:photo('dirty_carpet_n',7,11,false)}):std(R.tone||0xffffff,R.floor==='marble_01'?.22:R.floor==='rubber_tiles'?.8:.42,0,{map:photo(R.floor+'_d',4.5,7),...(R.floor==='herringbone_parquet'?{normalMap:photo('herringbone_parquet_n',4.5,7,false)}:{})})
  const floor=new T.Mesh(new T.PlaneGeometry(DEPTH+.5,HALF*2),floorMat);floor.rotation.x=-Math.PI/2;floor.position.set(cx-dir*.25,Y,p.z);floor.receiveShadow=true;g.add(floor)
  wall=(w)=>R.brick?std(0xffffff,.85,0,{map:photo('red_brick_03_d',w/2.2,1.9),normalMap:photo('red_brick_03_n',w/2.2,1.9,false)}):std(R.wall,.85,0,{normalMap:photo('white_plaster_02_n',w/3,1.4,false)})
  const plane=(w,d,ww,f)=>{const o=put(new T.Mesh(new T.PlaneGeometry(w,H),wall(w)),d,ww,H/2-.02,f);o.receiveShadow=true;const s=put(new T.Mesh(new T.BoxGeometry(w,.12,.03),R.type==='casino'?wood:std(0xf2f0ea,.5)),d,ww,.06,f)}
  plane(HALF*2,DEPTH,0,'P');plane(DEPTH+.4,DEPTH/2-.2,-HALF,'+');plane(DEPTH+.4,DEPTH/2-.2,HALF,'-')
  const ceil=new T.Mesh(new T.PlaneGeometry(DEPTH+.5,HALF*2),std(R.type==='casino'||R.dark?0x2c1c20:0xe9e7e1,.9));ceil.rotation.x=Math.PI/2;ceil.position.set(cx-dir*.25,Y+H-.05,p.z);g.add(ceil)
  // solai e muri veri: fanno ombra, così il sole entra solo dalla vetrina
  for(const [w,h,l,x,y,z] of [[DEPTH+.6,.3,HALF*2+.6,cx,Y+H+.12,p.z],[.2,H,HALF*2,cx+dir*(DEPTH/2+.12),Y+H/2,p.z],[DEPTH,H,.1,cx,Y+H/2,p.z-HALF-.07],[DEPTH,H,.1,cx,Y+H/2,p.z+HALF+.07]]){const o=new T.Mesh(new T.BoxGeometry(w,h,l),frame);o.position.set(x,y,z);o.castShadow=true;g.add(o)}
  const lampMat=glow(R.dark?0xd06bff:R.type==='casino'||R.type==='pizza'?0xffd9a0:R.type==='home'?0xffe9c8:0xffffff)
  if(!R.luxe&&!['home','pizza'].includes(R.type))for(const d of [3,9])for(const w of [-6,0,6]){put(box(1.5,.05,.42,frame),d,w,H-.08);put(new T.Mesh(new T.BoxGeometry(1.4,.03,.34),lampMat),d,w,H-.105)}
  // vetrina: montanti, vetri, zoccolo, porta scorrevole aperta
  for(const s of [-1,1]){
   for(const w of [1.4,4,6.65,HALF])put(box(.12,H,.14,frame),-.1,s*w,H/2)
   for(const [a,b] of [[1.4,4],[4,6.65],[6.65,HALF]])put(new T.Mesh(new T.PlaneGeometry(b-a,H-.4),glass),-.1,s*(a+b)/2,H/2)
   put(box(HALF-1.4,.34,.16,frame),-.1,s*(1.4+HALF)/2,.17)
   const leaf=new T.Group(),pane=new T.Mesh(new T.PlaneGeometry(1.3,2.75),glass);leaf.add(pane)
   for(const x of [-.65,.65]){const o=box(.07,2.8,.06,frame);o.position.x=x;leaf.add(o)}
   for(const y of [-1.38,1.38]){const o=box(1.34,.09,.06,frame);o.position.y=y;leaf.add(o)}
   const h=box(.04,.7,.12,steel);h.position.x=.5;leaf.add(h)
   put(leaf,-.24,s*2.08,1.42)
  }
  put(box(2.8,.12,.14,frame),-.1,0,2.9);put(new T.Mesh(new T.PlaneGeometry(2.7,H-3),glass),-.1,0,(H+2.95)/2);put(box(HALF*2,.24,.2,frame),-.1,0,H-.1)
  // zerbino
  put(new T.Mesh(new T.BoxGeometry(2.4,.02,1.1),std(0x24262a,.95)),.75,0,.012)
  }
  if(R.counter&&!R.luxe&&!R.hall&&!R.senzabanco){
   const [d,w,l]=R.counter,dark=['pizza','casino','property','gear'].includes(R.type)
   put(box(l,1.06,.7,dark?wood:std(0xf0eee8,.45),.04),d,w,.53);put(box(l+.12,.07,.82,dark?std(0x2a1c14,.25):std(0xd9d2c4,.15),.03),d,w,1.1);put(new T.Mesh(new T.BoxGeometry(l-.1,.04,.02),glow(p.hue)),d-.37,w,.14)
  }
  // un modello ripetuto diventa una sola InstancedMesh
  const add=(n,d,w,y,f,k=1,ry=0,rz=0)=>{const [x,z]=at(p,d,w);dummy.position.set(x,Y+y,z);dummy.rotation.set(0,turn(f)+(FIX[n]||0)+ry,rz,'YXZ');dummy.scale.setScalar(k);dummy.updateMatrix();(inst[n]??=[]).push(dummy.matrix.clone())}
  // sposta lungo i due assi dell'arredo: s di lato, e in avanti
  const side=(i,s,e=0)=>{const a=turn(i.f),[x,z]=at(p,i.d,i.w),X=x+Math.cos(a)*s+Math.sin(a)*e,Z=z-Math.sin(a)*s+Math.cos(a)*e;return [(X-at(p,0,0)[0])*dir,Z-p.z]}
  for(const i of R.items){
   const y=i.y||0
   const kit={put,box,add,side,std,glow,glass,steel,wood,frame,texture,photo,g,near,showcase,H,room:R}
   if(i.pz){const [x,z]=at(p,i.d,i.w);pezzi.push({i,x,z,a:turn(i.f)});continue}
   if(jewel(i,kit)||prop(i,kit))continue
   if(i.bay!=null){put(box(2.36,.12,5,std(0x24272c,.35,.6),.05),i.d,i.w,.06,i.f);for(const s of [-1.12,1.12]){const [d,w]=side(i,s);put(new T.Mesh(new T.BoxGeometry(.035,.02,4.8),glow(0xffe0a8)),d,w,.125,i.f)}continue}
   if(i.car){const c=shopCar(i.car,i.c);c.root.userData.auto=1;put(c.root,i.d,i.w,y,i.f);c.root.rotation.y+=Math.PI;continue}
   if(i.fill){
    const [n0,n1]=i.i===0?[0,2]:i.i===1?[2,4]:[4,5],B=[[-1,1.33],[1,1.7],[-1,.82],[1,1.11],[1,.6]],step=[.54,.18,.2][i.i]
    for(const [s,h] of B.slice(n0,n1))for(const e of [.18,-.14])for(let x=.12+step/2;x<1.1;x+=step){const [d,w]=side(i,s*x,e);add(i.fill,d,w,h,i.f,.95)}
   }else if(i.view){
    // parete panoramica: vetrata a tutta larghezza con la città dietro
    const t=new T.TextureLoader().load(i.view==='tramonto'?viewA:viewB),[w,h]=i.s;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.repeat.set(1,Math.min(1,16/9*h/w));t.offset.y=(1-t.repeat.y)*.45
    put(new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,color:0xc8c8c8})),i.d,i.w,y,i.f)
    for(let k=0;k<=4;k++)put(box(.07,h+.1,.09,frame),i.d-.04,i.w-w/2+w*k/4,y,i.f);for(const e of [-1,1])put(box(w+.1,.09,.1,frame),i.d-.04,i.w,y+e*h/2,i.f)
   }else if(i.rack){
    // rastrelliera per lo squat con il bilanciere di scorta
    for(const q of [-.62,.62]){const [d,w]=side(i,q);put(box(.07,1.75,.07,frame),d,w,.875,i.f);put(box(.09,.05,.62,frame),d,w,.03,i.f);const [e,v]=side(i,q,-.09);put(box(.05,.05,.16,steel),e,v,1.18,i.f)}
    put(box(1.3,.06,.06,frame),i.d,i.w,1.72,i.f)
   }else if(i.box){const o=put(box(i.box[0],i.box[1],i.box[2],i.m==='table'?wood:std(i.c,.55)),i.d,i.w,y+i.box[1]/2,i.f)}
   else if(i.tv){
    put(box(1.75,1.02,.07,std(0x0b0b0d,.3)),i.d,i.w,y,i.f)
    const m=texture(640,360,c=>{const q=c.createLinearGradient(0,0,0,360);q.addColorStop(0,'#f29a52');q.addColorStop(.6,'#7a3b62');q.addColorStop(1,'#1c2847');c.fillStyle=q;c.fillRect(0,0,640,360);c.fillStyle='#ffe2a8';c.beginPath();c.arc(430,190,46,0,7);c.fill();c.fillStyle='#14203a';for(let x=0;x<640;x+=44)c.fillRect(x,230-(x*37%70),38,200);c.fillStyle='#c81f2e';c.fillRect(0,290,640,46);c.fillStyle='#fff';c.font='700 27px Cond';c.fillText('RIVA NEWS · Colpo in città, la polizia indaga',16,322)})
    const [d,w]=side(i,0,.05);put(new T.Mesh(new T.PlaneGeometry(1.66,.93),new T.MeshBasicMaterial({map:m})),d,w,y,i.f)
   }else if(i.rug){const o=new T.Mesh(new T.BoxGeometry(i.rug[0],.02,i.rug[1]),std(i.c,.98,0,{normalMap:photo('dirty_carpet_n',2,2.6,false)}));o.receiveShadow=true;put(o,i.d,i.w,.012,'+').rotation.y=0}
   else if(i.art){
    const m=texture(360,480,c=>{const P=[['#20345c','#e8895a','#f4d9a4'],['#123b46','#57a6a1','#f3e4c0'],['#5b1f2a','#d9643a','#ffe1a6'],['#1e2f27','#7ba05b','#f2edd3']][i.art-1],q=c.createLinearGradient(0,0,0,480);P.forEach((v,n)=>q.addColorStop(n/2,v));c.fillStyle=q;c.fillRect(0,0,360,480);c.fillStyle=P[0];c.beginPath();c.moveTo(0,400);for(let x=0;x<=360;x+=6)c.lineTo(x,370-60*Math.sin(x*.013+i.art)-18*Math.sin(x*.05));c.lineTo(360,480);c.lineTo(0,480);c.fill();c.fillStyle=P[2];c.beginPath();c.arc(110+i.art*36,150,34,0,7);c.fill()})
    put(box(1.12,1.44,.05,std(0x2b1d13,.4),.01),i.d,i.w,y,i.f);const [d,w]=side(i,0,.032);put(new T.Mesh(new T.PlaneGeometry(1,1.32),std(0xffffff,.8,0,{map:m})),d,w,y,i.f)
   }else if(i.mirror){put(box(i.mirror[0]+.1,i.mirror[1]+.1,.04,frame),i.d,i.w,y,i.f);const [d,w]=side(i,0,.03);put(new T.Mesh(new T.PlaneGeometry(...i.mirror),std(0x9fa8ab,.32,1)),d,w,y,i.f)}
   else if(i.cross)for(const [a,b] of [[1.1,.36],[.36,1.1]])put(new T.Mesh(new T.BoxGeometry(a,b,.06),glow(0xe5383b)),i.d,i.w,y,i.f)
   else if(i.chain)put(new T.Mesh(new T.CylinderGeometry(.018,.018,1.45,8),steel),i.d,i.w,3.45)
   else if(i.roul){put(box(2.7,.8,.95,wood,.05),i.d,i.w,.42);put(box(3.15,.1,1.4,wood,.04),i.d,i.w,.83);add('roulette',i.d,i.w,.86,'P',.397)}
   else if(i.bars){for(let s=-1.65;s<=1.66;s+=.15)put(new T.Mesh(new T.CylinderGeometry(.018,.018,H-.1,8),steel),i.d,i.w+s,H/2);for(const h of [.1,2.2,H-.15])put(box(3.4,.07,.07,steel),i.d,i.w,h);put(box(.12,.24,.12,frame),i.d-.08,i.w+.6,1.1)}
   else if(i.oven){
    const b=wall(2);put(box(2.1,1,1.3,b),i.d,i.w,.5);const dome=new T.Mesh(new T.CylinderGeometry(1,1,1.3,28,1,false,-Math.PI/2,Math.PI),b);dome.rotation.order='YXZ';put(dome,i.d,i.w,1).rotation.x=-Math.PI/2
    const [d,w]=side(i,0,.665),mouth=new T.Mesh(new T.CircleGeometry(.46,24,0,Math.PI),glow(0xff7a24));put(mouth,d,w,1.06);const [d2,w2]=side(i,0,.67);put(new T.Mesh(new T.CircleGeometry(.25,20,0,Math.PI),glow(0xffd27a)),d2,w2,1.06);put(box(.5,2.2,.5,b),i.d+.3,i.w,3)
   }else if(i.shirts){const C=[0x1d3557,0xb79f78,0x6b1a2b,0xe8e4da,0x2f4a36];for(let a=0;a<4;a++)for(let k=0;k<4;k++)put(box(.34,.045,.3,std(C[(a+k)%5],.95),.02),i.d+(a%2?.22:-.22),i.w+(a<2?-.42:.42),y+.03+k*.048)}
   else if(i.m&&i.m!=='block'){
    add(i.m,i.d,i.w,y,i.f,i.k,i.side||i.flat?Math.PI/2:0,i.flat?Math.PI/2:0)
    if(i.cloth!=null){
     const s=new T.Shape();s.moveTo(-.09,0);s.lineTo(-.24,-.06);s.lineTo(-.31,-.55);s.lineTo(-.23,-.57);s.lineTo(-.2,-.2);s.lineTo(-.22,-.86);s.lineTo(.22,-.86);s.lineTo(.2,-.2);s.lineTo(.23,-.57);s.lineTo(.31,-.55);s.lineTo(.24,-.06);s.lineTo(.09,0);s.quadraticCurveTo(0,-.07,-.09,0)
     const e=new T.ExtrudeGeometry(s,{depth:.035,bevelSize:.012,bevelThickness:.012,bevelSegments:2}),C=[0x1d3557,0x6b1a2b,0xb79f78,0x2f4a36,0xe2ddd2,0x17181b,0x7a8794]
     for(let k=0;k<13;k++){const [d,w]=side(i,-.72+k*.12),o=new T.Mesh(e,std(C[(k*3+i.cloth)%7],.95));o.castShadow=true;put(o,d,w,1.5,i.f);o.rotation.y+=Math.PI/2+Math.sin(k*5)*.12}
    }
   }
  }
  if(showcase.length)near.add(display(showcase))
  const names=Object.keys(inst),people=[]
  Promise.all(names.map(load)).then(all=>all.forEach((parts,n)=>parts.forEach(({g:geo,m,x})=>{
   const L=inst[names[n]],o=new T.InstancedMesh(geo,m,L.length);L.forEach((q,k)=>o.setMatrixAt(k,q.clone().multiply(x)))
   o.castShadow=o.receiveShadow=true;o.computeBoundingSphere();o.name=names[n];indoorAll(o,sala,.85);g.add(o)
   if(names[n]==='sacco')spin.push({o,L,x})
  }))).catch(e=>console.warn('arredi',p.name,e))
  const clerk=resident(R.clerk||'female_adult_01')
  clerk.style.mosse=scegli((idx*.43)%1,'lavoro');clerk.style.seme=(idx*.29)%1
  if(R.counter){const {x,z,a}=clerkSpot(p);g.add(clerk.root);clerks.push({clerk,x,z,yaw:a,shop:idx})}
  for(const [d,w,f,kind,sit,veste,mac,su] of R.people||[]){const h=resident(kind);if(su)h.style.suolo=su+.28;if(veste==='prete')paramenti(h.root);const [x,z]=at(p,d,w);h.style.sit=sit>0&&sit<=1?1:0;h.style.sedia=1;h.style.seat=sit>0&&sit<1?sit:.5;h.style.gun='nove';if(sit>=3){h.style.lift=sit===3?'letto':'sole';h.style.seat=sit===3?.8:sit-3}g.add(h.root);people.push({h,x,z,a:heading(p,f),sit,mac})}
  const luogo={hospital:'ospedale',osp:'ospedale',gym:'palestra',fitness:'palestra'}[p.type]||'negozio';people.forEach((q,i)=>{q.h.style.mosse=scegli((idx*.31+i*.37)%1,luogo);q.h.style.seme=(idx*.17+i*.29)%1})
  // chi gira per il locale: clienti col carrello, pazienti nel corridoio
  const giri=(R.giri||[]).map((q,n)=>{const h=resident(q.m),s=crea(q.p.map(([d,w,t,f])=>[...at(p,d,w),t,f?heading(p,f):undefined]),q.v,q.da||0,q.cosa);s.h=h;s.gesto=q.gesto;if(q.y)h.style.suolo=q.y+.28;h.style.curvo={deambulatore:.9,flebo:.45}[q.cosa]||0;g.add(h.root);return s});if(giri.length)inGiro[p.type]=giri
  indoorAll(g,sala,R.luxe?.62:.9,R.luxe?.16:.4)
  rooms.push({g,near,p,idx,people,giri,spin,swing:0,pezzi:pezzi.length?pezzi:null})
 }
 /** Accende solo le stanze vicine, anima le persone e restituisce quella da illuminare */
 return (sim,time,dt,eye)=>{
  let best=null,bd=48
  for(const r of rooms){
   const d=Math.hypot(r.p.cx-sim.x,r.p.z-sim.z);r.g.visible=d<120;const lontana=d>62;if(r.pezzi&&d<150){const a=montaArredi(r.pezzi,Y);indoorAll(a,sala,.9,.4);r.g.add(a,...a.userData.lastre||[]);r.pezzi=null;r.minuti=null}r.near.visible=d<32
   // oltre la strada restano pareti, vetrina e luci: gli oggetti piccoli dietro il vetro non si distinguono
   if(r.g.visible&&!r.minuti){r.minuti=r.g.children.filter(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!o.visible)return false;o.geometry.computeBoundingSphere();return o.geometry.boundingSphere.radius*Math.max(o.scale.x,o.scale.y,o.scale.z)<1.1});r.lontana=false}
   if(r.minuti&&lontana!==r.lontana){r.lontana=lontana;for(const o of r.minuti)o.visible=!lontana}
   if(d<bd){bd=d;best=r.p}
   if(!r.g.visible||d>(r.p.room.vasto?110:60))continue
   const panic=sim.heist?.shop===r.idx||sim.inside===r.idx&&sim.armed>0&&r.p.type!=='police'
   r.people.forEach((q,i)=>{if(r.p.room.salta?.(i,sim)){q.h.root.visible=false;return}q.h.root.visible=!eye||Math.hypot(q.x-eye.x,q.z-eye.z)>1.4;if(q.regia&&!panic){q.h.pose(q.x,q.z,q.a,q.passo||0,0,dt);return}q.h.style.hands=panic&&!(q.sit>=3)?1:0;q.h.style.talk=!panic&&!(q.sit>=3)&&(r.p.room.dark||(time+i*3.1)%11<4)?1:0;q.h.style.armed=r.p.type==='police'&&sim.inside===r.idx&&sim.stars>1&&/police/.test(r.p.room.people[i][3])?1:0;q.h.style.aim=q.h.style.armed;if(q.sit===2)q.h.style.gesto=panic?null:{tipo:'prepara',t:(time+i*.9)%1.25,dur:1.25};else if(q.sit>0&&q.sit<3&&CIBO[r.p.type]){const c=(time*.9+i*6.3+r.idx)%17,[g,b]=CIBO[r.p.type];q.h.style.gesto=panic?null:c<4.8?{tipo:g,t:c,dur:4.8}:c>9&&c<13.4?{tipo:b,t:c-9,dur:4.4}:null;if(q.h.style.gesto)q.h.style.talk=0}if(q.mac?.ballo){if(!panic){ballaOspite(q,dt);return}q.h.style.auto=null}else if(q.mac!=null&&palestra.npc){if(!panic){q.h.style.talk=0;palestra.npc(q.h,q.mac,time,dt);return}q.h.style.auto=null}q.h.pose(q.x,q.z,q.h.style.aim?Math.atan2(sim.x-q.x,q.z-sim.z):q.a,0,0,dt)})
   r.p.room.vita?.(r.people,time,sim)
   if(r.giri.length){const io=sim.inside===r.idx?[[sim.x,sim.z]]:[];for(const q of r.giri){if(!panic)passo(q,dt,[...io,...r.giri.filter(v=>v!==q).map(v=>[v.x,v.z])]);const S=q.h.style,v=panic?0:q.vel;if(r.p.room.quotaGiri)S.suolo=r.p.room.quotaGiri(q.x,q.z)+.28;q.h.root.visible=!eye||Math.hypot(q.x-eye.x,q.z-eye.z)>1;S.hands=panic?1:0;S.gesto=panic?null:TIENE[q.cosa]?{tipo:TIENE[q.cosa],t:1,dur:9}:q.gesto?q.gesto(q,time):q.fermo>.4&&q.verso!=null?{tipo:'prende',t:(q.fermo*1.1)%1.7,dur:1.7,meta:[.1,1.25,-.62]}:null;q.h.pose(q.x,q.z,q.a,v,0,dt)}}
   // i sacchi oscillano quando li colpisci
   if(sim.bagHit>0){r.swing=1;sim.bagHit=0}
   if(r.spin.length&&r.swing>.01){r.swing*=Math.exp(-dt*1.3)
    for(const {o,L,x} of r.spin){L.forEach((q,k)=>{const P=new T.Vector3().setFromMatrixPosition(q),n=Math.hypot(P.x-sim.x,P.z-sim.z)<2?r.swing:0,m=new T.Matrix4().makeTranslation(P.x,P.y+2.6,P.z).multiply(new T.Matrix4().makeRotationZ(Math.sin(time*5)*.28*n*r.p.dir)).multiply(new T.Matrix4().makeTranslation(-P.x,-P.y-2.6,-P.z));o.setMatrixAt(k,m.multiply(q).multiply(x))});o.instanceMatrix.needsUpdate=true}
   }
  }
  return best
 }
}
