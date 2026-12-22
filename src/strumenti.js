// Quadro strumenti della Ferrari: contagiri giallo con lancetta, finestra della marcia e due schermi vivi ai lati.
import * as T from 'three'
import {texture} from './geo.js'
import {gear,clamp,mix} from './race.js'
import {dayClock} from './light.js'
import {season} from './season.js'
const A0=240*Math.PI/180,A1=-4*Math.PI/180,ang=k=>A0+(A1-A0)*k
const F='"Barlow Condensed",Cond,Arial'
function face(){
 return texture(1024,1024,c=>{
  const g=c.createRadialGradient(512,470,60,512,512,512);g.addColorStop(0,'#ffe24a');g.addColorStop(.7,'#fbc912');g.addColorStop(1,'#d99a00');c.fillStyle=g;c.fillRect(0,0,1024,1024)
  c.save();c.translate(512,512)
  c.lineCap='butt';c.strokeStyle='#c8140c';c.lineWidth=46;c.beginPath();c.arc(0,0,455,-ang(.88),-ang(1));c.stroke()
  for(let i=0;i<=100;i++){const a=-ang(i/100),big=i%10===0,m=i%5===0,l=big?92:m?62:34;c.strokeStyle='#16130a';c.lineWidth=big?15:m?9:5;c.beginPath();c.moveTo(Math.cos(a)*478,Math.sin(a)*478);c.lineTo(Math.cos(a)*(478-l),Math.sin(a)*(478-l));c.stroke()}
  c.fillStyle='#16130a';c.textAlign='center';c.textBaseline='middle';c.font='700 118px '+F;for(let i=0;i<=10;i++){const a=-ang(i/10);c.fillStyle=i>=9?'#b00f08':'#16130a';c.fillText(i,Math.cos(a)*318,Math.sin(a)*318)}
  c.fillStyle='#16130a';c.font='600 40px '+F;c.fillText('GIRI/MIN',0,-150);c.fillText('x 1000',0,-108)
  c.fillStyle='#0b0c10';c.strokeStyle='#5a4300';c.lineWidth=8;c.beginPath();c.roundRect(104,120,210,220,26);c.fill();c.stroke();c.restore()
 })
}
/** at: gruppo dell'auto; L = {dial:[x,y,z],r,left:[..],right:[..],w,h,tilt} */
export function gauges(at,L){
 const root=new T.Group();at.add(root);const lit=[],flat=(map,k=1)=>{const m=new T.MeshBasicMaterial({map,color:new T.Color(k,k,k)});m.userData.k=k;lit.push(m);return m}
 const place=(o,p,d=0)=>{o.position.set(p[0],p[1]+Math.sin(L.tilt)*d,p[2]+Math.cos(L.tilt)*d);o.rotation.x=-L.tilt;root.add(o);return o}
 place(new T.Mesh(new T.CircleGeometry(L.r,64),flat(face(),.95)),L.dial)
 const ring=place(new T.Mesh(new T.TorusGeometry(L.r+.0015,.0032,14,72),new T.MeshStandardMaterial({color:0x0c0c0e,roughness:.35,metalness:.5})),L.dial,.001)
 const g=texture(128,128,()=>{}),gm=flat(g,1.25),win=new T.Mesh(new T.PlaneGeometry(L.r*.36,L.r*.4),gm);win.position.set(L.r*.408,-L.r*.449,.0012)
 const dial=place(new T.Group(),L.dial,.0015);dial.add(win)
 // lancetta rossa con contrappeso e perno
 const needle=new T.Group();dial.add(needle);needle.position.z=.0032
 const s=new T.Shape();s.moveTo(-L.r*.2,-L.r*.032);s.lineTo(L.r*.84,-L.r*.009);s.lineTo(L.r*.84,L.r*.009);s.lineTo(-L.r*.2,L.r*.032);needle.add(new T.Mesh(new T.ShapeGeometry(s),new T.MeshBasicMaterial({color:new T.Color(1.5,.1,.03)})))
 const cap=new T.Mesh(new T.CylinderGeometry(L.r*.12,L.r*.135,.004,32).rotateX(Math.PI/2),new T.MeshStandardMaterial({color:0x0a0a0c,roughness:.3,metalness:.4}));cap.position.z=.0035;dial.add(cap)
 const mk=()=>{const t=texture(512,360,()=>{});t.anisotropy=8;return t},lt=mk(),rt=mk(),pane=(t,p)=>place(new T.Mesh(new T.PlaneGeometry(L.w,L.h),flat(t,1.05)),p);pane(lt,L.left);pane(rt,L.right)
 // spie ai lati del contagiri: fari, benzina, avaria motore, freno a mano
 const spie=[-1,1].map(o=>{const t=texture(64,256,()=>{}),m=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,color:new T.Color(1.5,1.5,1.5)}),q=place(new T.Mesh(new T.PlaneGeometry(.0105,.042),m),[L.dial[0]+o*(L.r+.0075),L.dial[1]-.021,L.dial[2]],.013);q.userData.noAO=true;return t});let lamps=''
 const light=(t,L)=>{const c=t.image.getContext('2d');c.clearRect(0,0,64,256);c.textAlign='center';c.textBaseline='middle';c.font='700 44px '+F;L.forEach(([s,k],i)=>{c.fillStyle=k||'#26282d';c.beginPath();c.arc(32,36+i*62,25,0,7);c.fill();c.fillStyle=k?'#0b0b0d':'#4a4d55';c.fillText(s,32,38+i*62)});t.needsUpdate=true}
 let rev=.12,shown='',next=0,oil=.2,km=0,step=0
 const mini=(c,x,y,r,k,label,val,red)=>{c.lineWidth=7;c.strokeStyle='#8fa0b8';c.beginPath();c.arc(x,y,r,2.35,.79);c.stroke();c.strokeStyle='#e2281c';c.beginPath();c.arc(x,y,r,red?-.35:2.35,red?.79:2.85);c.stroke()
  for(let i=0;i<=6;i++){const a=2.35+4.72*i/6;c.strokeStyle='#e8eef7';c.lineWidth=4;c.beginPath();c.moveTo(x+Math.cos(a)*(r-6),y+Math.sin(a)*(r-6));c.lineTo(x+Math.cos(a)*(r-20),y+Math.sin(a)*(r-20));c.stroke()}
  const a=2.35+4.72*clamp(k,0,1);c.strokeStyle='#ff5a30';c.lineWidth=6;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*(r-14),y+Math.sin(a)*(r-14));c.stroke();c.fillStyle='#dfe6f0';c.beginPath();c.arc(x,y,9,0,7);c.fill();c.font='600 27px '+F;c.textAlign='center';c.fillText(label,x,y+r+18);c.font='700 31px '+F;c.fillText(val,x,y+r*.62)}
 function left(sim,rpm,o){
  const c=lt.image.getContext('2d'),two=n=>String(n).padStart(2,'0'),m=Math.floor(dayClock.t*1440);c.fillStyle='#05080f';c.fillRect(0,0,512,360)
  c.fillStyle=sim.shock>.05?'#e2281c':'#f5c518';c.fillRect(0,0,512,46);c.fillStyle='#101010';c.font='700 34px '+F;c.textBaseline='middle';c.textAlign='left';c.fillText(o.crash?'CONTROLLO MOTORE':'SPORT',16,25);c.textAlign='right';c.fillText(two(Math.floor(m/60))+':'+two(m%60),496,25)
  mini(c,132,156,84,oil*.62+.06,'ACQUA',Math.round(40+oil*52)+'°');mini(c,380,156,84,clamp(.28+rpm*.5,0,1),'OLIO',(1.6+rpm*4.4).toFixed(1)+' bar',true)
  const f=(sim.fuel??100)/100;c.fillStyle='#1c2536';c.fillRect(70,290,240,18);c.fillStyle=f<.15?'#ff3b20':'#f5a81c';c.fillRect(70,290,240*f,18);c.textAlign='left';c.font='600 28px '+F;c.fillText('⛽',22,300);c.fillStyle='#dfe6f0';c.fillText('km '+(o.odo+km/1000).toFixed(1),70,334);c.textAlign='right';c.fillText((season.now===3?-2:season.now===1?29:15)+' °C',496,334);c.fillText(Math.round(f*560)+' km',496,300);lt.needsUpdate=true
 }
 function right(sim,o){
  const c=rt.image.getContext('2d'),v=Math.abs(sim.v),off=(km*18)%60;c.fillStyle='#060b16';c.fillRect(0,0,512,360)
  // strada in prospettiva che scorre e curva con lo sterzo
  const g=c.createLinearGradient(0,60,0,360);g.addColorStop(0,'#0b1830');g.addColorStop(1,'#12315a');c.fillStyle=g;c.fillRect(0,46,512,314);const bend=(sim.turn||0)*120,X=(y,k)=>256+k*(18+(y-120)*.86)+bend*Math.pow(1-(y-120)/240,2)
  c.fillStyle='#2b4d7d';c.beginPath();for(let y=120;y<=360;y+=20)c.lineTo(X(y,-1),y);for(let y=360;y>=120;y-=20)c.lineTo(X(y,1),y);c.fill();c.strokeStyle='#9fd0ff';c.lineWidth=5;for(const k of [-1,1]){c.beginPath();for(let y=120;y<=360;y+=20)c.lineTo(X(y,k),y);c.stroke()}
  c.fillStyle='#e8f3ff';for(let i=0;i<7;i++){const q=(i*60+off)/420,y=120+240*q*q;if(y<350)c.fillRect(X(y,0)-2-4*q,y,4+8*q,4+26*q)}
  c.fillStyle='#35e0c8';c.beginPath();c.moveTo(256,286);c.lineTo(284,340);c.lineTo(256,326);c.lineTo(228,340);c.fill()
  c.fillStyle='#0a1222';c.fillRect(0,0,512,46);c.fillStyle='#cfe4ff';c.font='600 31px '+F;c.textBaseline='middle';c.textAlign='left';c.fillText(o.where||'RIVA NOVA',14,25);c.textAlign='right';if(o.dist)c.fillText(o.dist>999?(o.dist/1000).toFixed(1)+' km':Math.round(o.dist)+' m',498,25)
  c.textAlign='left';c.fillStyle='#ffffff';c.font="800 118px "+F;c.fillText(Math.round(v*3.6),18,116);c.font='600 28px '+F;c.fillStyle='#9fb6d6';c.fillText('km/h',22,170);if(sim.nitro!=null){c.fillStyle='#17304f';c.fillRect(484,70,14,120);c.fillStyle='#35e0c8';c.fillRect(484,70+120*(1-sim.nitro),14,120*sim.nitro)}
  rt.needsUpdate=true
 }
 return {root,needle,
  /** o = {gas, night 0..1, where, dist, odo, crash} */
  tick(sim,dt,o){
   const v=Math.abs(sim.v),[n,k]=gear(v),want=clamp(v<.6?.09+(o.gas?.42:0):k*.9,.09,.97)+(v<.6?Math.sin(performance.now()*.03)*.002:0);rev+=(want-rev)*(1-Math.exp(-dt*(want>rev?9:13)));needle.rotation.z=ang(rev);km+=v*dt
   oil+=(clamp(.8+v*.002,0,1)-oil)*dt*.02
   const G=sim.v<-.3?'R':v<.3&&!o.gas?'N':String(n);if(G!==shown){shown=G;const c=g.image.getContext('2d');c.fillStyle='#0b0c10';c.fillRect(0,0,128,128);c.fillStyle='#ff5a1e';c.textAlign='center';c.textBaseline='middle';c.font='800 118px '+F;c.fillText(G,64,70);g.needsUpdate=true}
   {const f=(sim.fuel??100)<15,k=[o.lights,o.brake,f,o.crash||(sim.damage||0)>55,o.hand].map(Number).join('');if(k!==lamps){lamps=k;light(spie[0],[['D',o.lights?'#38e06a':0],['!',o.crash||(sim.damage||0)>55?'#ffb020':0],['P',o.hand?'#ff3a28':0]]);light(spie[1],[['F',f?'#ffb020':0],['S',o.brake?'#ff3a28':0],['A',0]])}}
   for(const m of lit)m.color.setScalar(m.userData.k*mix(.82,1.12,o.night||0))
   if((next-=dt)<=0){next=.045;if(step=!step)left(sim,rev,o);else right(sim,o)}
  }}
}
