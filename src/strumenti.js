// Quadro strumenti: contagiri con lancetta, finestra della marcia, schermo (o tachimetro classico) a sinistra e navigatore a destra.
import * as T from 'three'
import {texture} from './geo.js'
import {gear,clamp,mix} from './race.js'
import {dayClock} from './light.js'
import {season} from './season.js'
import {navigator} from './navi.js'
import {quadroVivo,quadrante,angolo,cornice,QUADRO,quadroAuto,quadroFoto} from './quadrovivo.js'
import {QUADRI} from './quadri.js'
const A0=240*Math.PI/180,A1=-4*Math.PI/180,ang=k=>A0+(A1-A0)*k,F='"Barlow Condensed",Cond,Arial'
// fondo (centro e bordo), inchiostro, zona rossa, lancetta, giri massimi (migliaia), quadro classico a sinistra
export const FACES={
 giallo:{a:'#ffe24a',b:'#d99a00',ink:'#16130a',red:'#c8140c',hand:[1.5,.1,.03],top:10},
 nero:{a:'#1b1d22',b:'#08090b',ink:'#eef1f5',red:'#e0261a',hand:[1.6,.16,.05],top:9},
 bianco:{a:'#fbfbf8',b:'#c9ccd0',ink:'#15171b',red:'#d0140c',hand:[1.5,.1,.03],top:9},
 gialli:{a:'#17181b',b:'#070708',ink:'#ffc71e',red:'#e0261a',hand:[1.6,.7,.05],top:8,classic:true},
 classico:{a:'#17181a',b:'#0a0b0c',ink:'#e9e4d2',red:'#d2401e',hand:[1.6,.42,.06],top:8,classic:true,epoca:300},
 // supercar, dai quadri veri (foto_auto/cruscotti.png): 488 Pista, Huayra, Chiron
 rosso:{a:'#b8171d',b:'#4c070b',ink:'#fff4ee',red:'#ff9c86',hand:[1.7,1.6,1.5],top:10},
 acciaio:{a:'#a39c94',b:'#46413c',ink:'#14110f',red:'#b0120c',hand:[1.5,.09,.04],top:9,classic:true,kmh:400},
 bugatti:{a:'#272b32',b:'#090a0d',ink:'#e6edf6',red:'#e0261a',hand:[1.6,1.6,1.7],top:8,classic:true,kmh:500},
 digitale:{a:'#0a1730',b:'#03060c',ink:'#dff2ff',red:'#ff3a24',hand:[.5,1.5,1.7],top:9,glow:'#2fd0ff',vivo:'blu'},
 digirosso:{a:'#0a1730',b:'#03060c',ink:'#dff2ff',red:'#ff3a24',hand:[1.7,.5,.4],top:9,glow:'#ff4a3a',vivo:'rosso'},digiambra:{a:'#0a1730',b:'#03060c',ink:'#dff2ff',red:'#ff3a24',hand:[1.7,1.1,.3],top:8,glow:'#ffc02e',vivo:'ambra'}}
/** quadrante tondo generico: n numeri da 0 a top, redline da k0 a 1 */
export function round(c,s,f,n,label,o={}){
 const r=s/2,S=s/1024;c.save();const g=c.createRadialGradient(r,r*.92,r*.1,r,r,r);g.addColorStop(0,f.a);g.addColorStop(.7,f.a);g.addColorStop(1,f.b);c.fillStyle=g;c.fillRect(0,0,s,s);c.translate(r,r);c.scale(S,S)
 if(f.glow){c.strokeStyle=f.glow;c.lineWidth=10;c.shadowColor=f.glow;c.shadowBlur=36;c.beginPath();c.arc(0,0,486,0,7);c.stroke();c.shadowBlur=0}
 if(o.red){c.strokeStyle=f.red;c.lineWidth=46;c.beginPath();c.arc(0,0,455,-ang(o.red),-ang(1));c.stroke()}
 const N=n*10;for(let i=0;i<=N;i++){const a=-ang(i/N),big=i%10===0,m=i%5===0,l=big?92:m?62:34;c.strokeStyle=f.ink;c.lineWidth=big?15:m?9:5;c.beginPath();c.moveTo(Math.cos(a)*478,Math.sin(a)*478);c.lineTo(Math.cos(a)*(478-l),Math.sin(a)*(478-l));c.stroke()}
 c.textAlign='center';c.textBaseline='middle';c.font='700 '+(o.step>9?92:118)+'px '+F;for(let i=0;i<=n;i++){const a=-ang(i/n);c.fillStyle=o.red&&i/n>=o.red-.01?f.red:f.ink;c.fillText(i*(o.step||1),Math.cos(a)*318,Math.sin(a)*318)}
 c.fillStyle=f.ink;c.font='600 42px '+F;label.forEach((t,i)=>c.fillText(t,0,-150+i*42));c.restore()
}
/** lancetta: ritorna il gruppo da girare con rotation.z = angolo(k) */
export function hand(r,color){
 const g=new T.Group(),s=new T.Shape();s.moveTo(-r*.2,-r*.032);s.lineTo(r*.84,-r*.009);s.lineTo(r*.84,r*.009);s.lineTo(-r*.2,r*.032);g.add(new T.Mesh(new T.ShapeGeometry(s),new T.MeshBasicMaterial({color:new T.Color(...color),side:T.DoubleSide})));return g
}
export const swing=ang
/** giri motore da 0 a 1: salgono e scendono come un motore vero, con il minimo da fermo */
export function engine(){let rev=.12;return (sim,dt,gas)=>{const v=Math.abs(sim.v),k=gear(v)[1],want=clamp(v<.6?.09+(gas?.42:0):k*.9,.09,.97)+(v<.6?Math.sin(performance.now()*.03)*.002:0);return rev+=(want-rev)*(1-Math.exp(-dt*(want>rev?9:13)))}}
export const gearName=(sim,gas)=>sim.v<-.3?'R':Math.abs(sim.v)<.3&&!gas?'N':String(gear(Math.abs(sim.v))[0])
const cap=(r,z)=>{const m=new T.Mesh(new T.CylinderGeometry(r*.12,r*.135,.004,32).rotateX(Math.PI/2),new T.MeshStandardMaterial({color:0x0a0a0c,roughness:.3,metalness:.4}));m.position.z=z;return m}
/** quadro vero di quel modello (quadri.js) e navigatore nella plancia: stesse chiamate di gauges */
function quadroModello(at,L,S){
 const root=new T.Group();at.add(root);const Q=S.foto?quadroFoto():S.nessuno?null:quadroAuto(S),tv=texture(768,480,()=>{});tv.anisotropy=8
 if(Q){Q.root.position.set(L.dial[0],(L.dial[1]+L.left[1])/2+.002+Math.sin(L.tilt)*.006,L.left[2]+Math.cos(L.tilt)*.006);Q.root.rotation.x=-L.tilt;root.add(Q.root)}
 const [x,y,z,w,h]=L.screen,q=new T.Group(),m=new T.MeshBasicMaterial({map:tv});m.userData.k=1;const pic=new T.Mesh(new T.PlaneGeometry(w,h),m);pic.position.z=.0008;q.add(pic,cornice(w,h));q.position.set(x,y,z);q.rotation.set(-.16,-.27,0,'YXZ');root.add(q)
 const luci=[m,...Q?Q.luci:[]],rpm=engine(),nav=navigator(),d={giri:.1,v:0,marcia:'N',benzina:1,acqua:.2,ora:0,gradi:20,km:0,totale:0,nitro:null};let km=0,oil=.2,next=0,step=0
 return {root,needle:null,tick(sim,dt,o){
  km+=Math.abs(sim.v)*dt;oil+=(clamp(.8+Math.abs(sim.v)*.002,0,1)-oil)*dt*.02
  d.giri=rpm(sim,dt,o.gas);d.gas=o.gas;d.v=Math.abs(sim.v)*3.6;d.marcia=gearName(sim,o.gas);d.benzina=(sim.fuel??100)/100;d.acqua=oil*.62;d.ora=dayClock.t*1440;d.gradi=season.now===3?-2:season.now===1?29:15;d.km=km/1000;d.totale=o.odo+km/1000;d.nitro=sim.nitro
  Q?.passo(d);for(const m of luci)m.color.setScalar(m.userData.k*mix(.82,1.12,o.night||0))
  if((next-=dt)<=0){next=.04;step=(step+1)%3;if(step===1&&Q)Q.disegna(d);else{nav(tv.image.getContext('2d'),tv.image.width,tv.image.height,sim,Q?{...o,speed:false}:o);tv.needsUpdate=true}}}}
}
/** at: gruppo dell'auto; L = {dial:[x,y,z],r,left:[..],right:[..],w,h,tilt}; look = chiave di FACES */
export function gauges(at,L,look='giallo',modello=null){
 if(L.screen&&QUADRI[modello])return quadroModello(at,L,QUADRI[modello])
 const f=FACES[look]||FACES.giallo,root=new T.Group();at.add(root);const lit=[],flat=(map,k=1)=>{const m=new T.MeshBasicMaterial({map,color:new T.Color(k,k,k)});m.userData.k=k;lit.push(m);return m}
 const place=(o,p,d=0)=>{o.position.set(p[0],p[1]+Math.sin(L.tilt)*d,p[2]+Math.cos(L.tilt)*d);o.rotation.x=-L.tilt;root.add(o);return o}
 const dialMap=texture(1024,1024,c=>{round(c,1024,f,f.top,['GIRI/MIN','x 1000'],{red:look==='giallo'?.88:.8});c.fillStyle='#0b0c10';c.strokeStyle='#0008';c.lineWidth=8;c.beginPath();c.roundRect(616,632,210,220,26);c.fill();c.stroke()});dialMap.anisotropy=8
 place(new T.Mesh(new T.CircleGeometry(L.r,64),flat(f.epoca?quadrante('giri',1024):dialMap,.95)),L.dial)
 place(new T.Mesh(new T.TorusGeometry(L.r+.0015,.0032,14,72),new T.MeshStandardMaterial({color:f.classic?0xc9cdd2:0x0c0c0e,roughness:f.classic?.14:.35,metalness:f.classic?1:.5})),L.dial,.001)
 const g=texture(128,128,()=>{}),win=new T.Mesh(new T.PlaneGeometry(L.r*.36,L.r*.4),flat(g,1.25));win.position.set(f.epoca?0:L.r*.408,-L.r*(f.epoca?.56:.449),.0012);if(f.epoca)win.scale.setScalar(.72)
 const dial=place(new T.Group(),L.dial,.0015);dial.add(win)
 const needle=hand(L.r,f.hand);needle.position.z=.0032;dial.add(needle,cap(L.r,.0035))
 const mk=()=>{const t=texture(512,360,()=>{});t.anisotropy=8;return t},lt=mk(),rt=mk(),pane=(t,p)=>place(new T.Mesh(new T.PlaneGeometry(L.w,L.h),flat(t,1.05)),p);pane(rt,L.right)
 // schermo grande al centro della plancia, girato verso chi guida: è il navigatore
 const tv=L.screen?texture(768,480,()=>{}):rt;tv.anisotropy=8
 if(L.screen){const [x,y,z,w,h]=L.screen,q=new T.Group(),r=.008,s=new T.Shape(),W=w/2+.007,H=h/2+.007;s.moveTo(-W+r,-H);s.lineTo(W-r,-H);s.quadraticCurveTo(W,-H,W,-H+r);s.lineTo(W,H-r);s.quadraticCurveTo(W,H,W-r,H);s.lineTo(-W+r,H);s.quadraticCurveTo(-W,H,-W,H-r);s.lineTo(-W,-H+r);s.quadraticCurveTo(-W,-H,-W+r,-H)
  const shell=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.009,bevelEnabled:true,bevelSize:.0018,bevelThickness:.0018,bevelSegments:3}).translate(0,0,-.0115),new T.MeshStandardMaterial({color:0x08080a,roughness:.18,metalness:.35})),pic=new T.Mesh(new T.PlaneGeometry(w,h),flat(tv,1));pic.position.z=.0008
  q.add(cornice(w,h));shell.visible=false
  const foot=new T.Mesh(new T.BoxGeometry(.05,.05,.02),new T.MeshStandardMaterial({color:0x111114,roughness:.5}));foot.position.set(0,-H*.75,-.02);q.add(shell,pic,foot);q.position.set(x,y,z);q.rotation.set(-.16,-.27,0,'YXZ');root.add(q)}
 // auto classiche: a sinistra un tachimetro vero con la lancetta e due strumentini
 let speed=null;const minis=[]
 if(f.classic){
  const panel=place(new T.Mesh(new T.PlaneGeometry(L.w,L.h),new T.MeshStandardMaterial({color:0x101113,roughness:.7})),L.left),R=L.h*.485,add=(x,y,r,draw,foto)=>{const t=texture(512,512,draw);t.anisotropy=8;const q=new T.Group();q.position.set(x,y,.001);q.add(new T.Mesh(new T.CircleGeometry(r,48),flat(t,.95)),new T.Mesh(new T.TorusGeometry(r,r*.05,10,48),new T.MeshStandardMaterial({color:0xc9cdd2,metalness:1,roughness:.14})));const h=hand(r,f.hand);h.position.z=.002;q.add(h,cap(r,.0022));panel.add(q);if(foto)q.children[0].material.map=quadrante(...foto);return h}
  speed=add(-L.w/2+R+.002,0,R,c=>round(c,512,f,f.kmh?f.kmh/50:8,['km/h'],{step:f.kmh?50:40}),f.epoca&&['velocita',512,f.epoca]);for(const [y,t,n] of [[.24,'ACQUA','acqua'],[-.24,'BENZ.','benzina']])minis.push(add(L.w/2-L.h*.24,L.h*y,L.h*.215,c=>{round(c,512,{...f},2,[t],{step:50})},f.epoca&&[n,256]))
 }else pane(lt,L.left)
 // spie ai lati del contagiri: fari, avaria, freno a mano · benzina, freno
 const spie=[-1,1].map(o=>{const t=texture(64,256,()=>{}),m=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,color:new T.Color(1.5,1.5,1.5)}),q=place(new T.Mesh(new T.PlaneGeometry(.0105,.042),m),[L.dial[0]+o*(L.r+.0075),L.dial[1]-.021,L.dial[2]],.013);q.userData.noAO=true;return t});let lamps=''
 const light=(t,L)=>{const c=t.image.getContext('2d');c.clearRect(0,0,64,256);c.textAlign='center';c.textBaseline='middle';c.font='700 44px '+F;L.forEach(([s,k],i)=>{c.fillStyle=k||'#26282d';c.beginPath();c.arc(32,36+i*62,25,0,7);c.fill();c.fillStyle=k?'#0b0b0d':'#4a4d55';c.fillText(s,32,38+i*62)});t.needsUpdate=true}
 // quadro digitale intero, da un lato all'altro della palpebra
 let vivo=null;if(f.vivo){const t=texture(...QUADRO,()=>{});t.anisotropy=8;vivo=t;for(const o of root.children)if(!o.children.some(k=>k.material?.map===tv))o.visible=false;const p=place(new T.Mesh(new T.PlaneGeometry(.336,.112),flat(t,1.05)),[L.dial[0],(L.dial[1]+L.left[1])/2+.002,L.left[2]],.006);p.name='quadro'}
 const rpm=engine(),nav=navigator();let rev=.12,shown='',next=0,oil=.2,km=0,step=0
 const mini=(c,x,y,r,k,label,val,red)=>{c.lineWidth=7;c.strokeStyle='#8fa0b8';c.beginPath();c.arc(x,y,r,2.35,.79);c.stroke();c.strokeStyle='#e2281c';c.beginPath();c.arc(x,y,r,red?-.35:2.35,red?.79:2.85);c.stroke()
  for(let i=0;i<=6;i++){const a=2.35+4.72*i/6;c.strokeStyle='#e8eef7';c.lineWidth=4;c.beginPath();c.moveTo(x+Math.cos(a)*(r-6),y+Math.sin(a)*(r-6));c.lineTo(x+Math.cos(a)*(r-20),y+Math.sin(a)*(r-20));c.stroke()}
  const a=2.35+4.72*clamp(k,0,1);c.strokeStyle='#ff5a30';c.lineWidth=6;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*(r-14),y+Math.sin(a)*(r-14));c.stroke();c.fillStyle='#dfe6f0';c.beginPath();c.arc(x,y,9,0,7);c.fill();c.font='600 27px '+F;c.textAlign='center';c.fillText(label,x,y+r+18);c.font='700 31px '+F;c.fillText(val,x,y+r*.62)}
 function left(sim,o){
  const c=lt.image.getContext('2d'),two=n=>String(n).padStart(2,'0'),m=Math.floor(dayClock.t*1440),bar=f.glow||'#f5c518';c.fillStyle='#05080f';c.fillRect(0,0,512,360)
  c.fillStyle=o.crash?'#e2281c':bar;c.fillRect(0,0,512,46);c.fillStyle='#101010';c.font='700 34px '+F;c.textBaseline='middle';c.textAlign='left';c.fillText(o.crash?'CONTROLLO MOTORE':'SPORT',16,25);c.textAlign='right';c.fillText(two(Math.floor(m/60))+':'+two(m%60),496,25)
  mini(c,132,156,84,oil*.62+.06,'ACQUA',Math.round(40+oil*52)+'°');mini(c,380,156,84,clamp(.28+rev*.5,0,1),'OLIO',(1.6+rev*4.4).toFixed(1)+' bar',true)
  const q=(sim.fuel??100)/100;c.fillStyle='#1c2536';c.fillRect(70,290,240,18);c.fillStyle=q<.15?'#ff3b20':'#f5a81c';c.fillRect(70,290,240*q,18);c.textAlign='left';c.font='600 28px '+F;c.fillText('⛽',22,300);c.fillStyle='#dfe6f0';c.fillText('km '+(o.odo+km/1000).toFixed(1),70,334);c.textAlign='right';c.fillText((season.now===3?-2:season.now===1?29:15)+' °C',496,334);c.fillText(Math.round(q*560)+' km',496,300);lt.needsUpdate=true
 }
 // a destra del contagiri: velocità grande, benzina e nitro
 function right(sim,o){
  const c=rt.image.getContext('2d'),v=Math.round(Math.abs(sim.v)*3.6),q=(sim.fuel??100)/100;c.fillStyle='#05080f';c.fillRect(0,0,512,360);c.textBaseline='middle';c.textAlign='center';c.fillStyle='#fff';c.font='800 210px '+F;c.fillText(v,196,138);c.font='600 40px '+F;c.fillStyle='#9fb6d6';c.fillText('km/h',196,250)
  const bar=(y,k,col,t)=>{c.fillStyle='#1c2536';c.fillRect(24,y,344,20);c.fillStyle=col;c.fillRect(24,y,344*clamp(k,0,1),20)};bar(288,q,q<.15?'#ff3b20':'#f5a81c');if(sim.nitro!=null)bar(322,sim.nitro,'#35e0c8')
  rt.needsUpdate=true
 }
 return {root,needle,
  /** o = {gas, night 0..1, nav:{x,z,name}, odo, crash, lights, brake, hand, bad} */
  tick(sim,dt,o){
   rev=rpm(sim,dt,o.gas);needle.rotation.z=f.epoca?angolo('giri',rev*.98):ang(rev);km+=Math.abs(sim.v)*dt;oil+=(clamp(.8+Math.abs(sim.v)*.002,0,1)-oil)*dt*.02
   if(speed){const q=(sim.fuel??100)/100,v=Math.abs(sim.v)*3.6;if(f.epoca){speed.rotation.z=angolo('velocita',v/f.epoca);minis[0].rotation.z=angolo('acqua',oil*.6);minis[1].rotation.z=angolo('benzina',q)}else{speed.rotation.z=ang(clamp(v/(f.kmh||320),0,1));minis[0].rotation.z=ang(oil*.7);minis[1].rotation.z=ang(q)}}
   const G=gearName(sim,o.gas);if(G!==shown){shown=G;const c=g.image.getContext('2d');c.fillStyle='#0b0c10';c.fillRect(0,0,128,128);c.fillStyle=f.glow||'#ff5a1e';c.textAlign='center';c.textBaseline='middle';c.font='800 118px '+F;c.fillText(G,64,70);g.needsUpdate=true}
   {const low=(sim.fuel??100)<15,k=[o.lights,o.brake,low,o.crash||o.bad,o.hand].map(q=>q?1:0).join('');if(k!==lamps){lamps=k;light(spie[0],[['D',o.lights?'#38e06a':0],['!',o.crash||o.bad?'#ffb020':0],['P',o.hand?'#ff3a28':0]]);light(spie[1],[['F',low?'#ffb020':0],['S',o.brake?'#ff3a28':0],['A',0]])}}
   for(const m of lit)m.color.setScalar(m.userData.k*mix(.82,1.12,o.night||0))
   if((next-=dt)<=0){next=.03;step=(step+1)%4;if(vivo&&step%2){quadroVivo(vivo.image.getContext('2d'),{giri:rev,v:Math.abs(sim.v)*3.6,marcia:G,benzina:(sim.fuel??100)/100,acqua:oil*.62,nitro:sim.nitro,ora:Math.floor(dayClock.t*1440),gradi:season.now===3?-2:season.now===1?29:15,km:km/1000,totale:o.odo+km/1000,allarme:o.crash},f.vivo,f.top);vivo.needsUpdate=true}else if(step===1&&!f.classic)left(sim,o);else if(step===3&&L.screen)right(sim,o);else{nav(tv.image.getContext('2d'),tv.image.width,tv.image.height,sim,L.screen?{...o,speed:false}:o);tv.needsUpdate=true}}
  }}
}
