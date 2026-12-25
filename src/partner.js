// Partner: il protagonista che non hai scelto. Non compare mai da solo: sta nella rubrica e arriva solo se lo chiami.
import {near,ray} from './solid.js'
import {siede} from './rides.js'
import {places} from './town.js'
import {at as inRoom} from './rooms.js'
import {CONTACTS} from './callers.js'
const WHO={m:{name:'Giulia',icon:'G',color:'#b8475f',skin:'female_adult_04',f:true},f:{name:'Luca',icon:'L',color:'#3b6fa8',skin:'male_adult_07'}}
/** Chi ti fa da partner: lei se giochi con lui, lui se giochi con lei */
export const partnerOf=sex=>WHO[sex==='f'?'f':'m']
/** Mette il partner giusto in cima alla rubrica (cambia se cambi personaggio) */
export function listPartner(sex){const w=partnerOf(sex),c=CONTACTS.find(c=>c.id==='partner'),e={id:'partner',name:w.name,icon:w.icon,color:w.color,role:'Partner'};if(c)Object.assign(c,e);else CONTACTS.unshift(e);return w}
const clear=(x,z)=>!near(x,z,.45,'foot').length
/** punto libero attorno a te, dietro le spalle se si può */
function spot(s,r){
 if(s.inside>=0&&places[s.inside]?.room){const p=places[s.inside],[x,z]=inRoom(p,.9,0);if(clear(x,z))return {x,z}}
 for(const k of [0,.5,-.5,1,-1,1.6,-1.6,2.3,-2.3,3.1])for(const q of [1,.7,1.3]){const a=(s.look??s.a)+Math.PI+k,x=s.x+Math.sin(a)*r*q,z=s.z-Math.cos(a)*r*q;if(clear(x,z))return {x,z}}
 return {x:s.x,z:s.z}
}
/** Arriva da te: a piedi se sei in strada, è già sulla porta se sei in un locale */
export function callPartner(s,sex){const w=partnerOf(sex),p=spot(s,s.parked?17:9);s.mate={name:w.name,skin:w.skin,...p,a:0,walk:0,fire:0,reload:1,down:0,hp:3,stuck:0,far:0,mode:'follow',riding:false};return s.mate}
/** Saluta e se ne va */
export function sendHome(s){const m=s.mate;if(!m)return;if(m.riding&&!s.parked){s.mate=null;return}m.mode='leave';m.left=7}
/** Un passo: ti segue, sale in auto o in moto con te, ti copre se ti sparano addosso */
export function partnerStep(s,dt){
 const m=s.mate;if(!m)return
 m.fire=Math.max(0,m.fire-dt);m.reload-=dt;m.walk=0;m.armed=false
 const seat=s.vtype!=='boat'||siede(s.ride?.kind)
 if(!s.parked){
  if(m.riding){m.x=s.x;m.z=s.z;m.a=s.a;return}
  const d=Math.hypot(m.x-s.x,m.z-s.z)
  if(m.mode==='follow'&&seat&&Math.abs(s.v)<4&&d<2.9){m.riding=true;s.fx?.('click');return}
  if(d>75&&m.mode!=='wait'){s.mate=null;if(m.ospite)return;s.tell(m.name.toUpperCase()+' È RIMASTA INDIETRO'.replace('RIMASTA',/^female/.test(m.skin)?'RIMASTA':'RIMASTO')+' · RICHIAMALA'.replace('LA',/^female/.test(m.skin)?'LA':'LO'),2.6);return}
 }else if(m.riding){
  m.riding=false;m.stuck=m.far=0;const p=s.parked;let q=null
  for(const [r,f] of [[1.7,0],[-1.7,0],[1.7,-1.5],[-1.7,-1.5],[0,-3.4]]){const x=p.x+Math.cos(p.a)*r+Math.sin(p.a)*f,z=p.z+Math.sin(p.a)*r-Math.cos(p.a)*f;if(clear(x,z)&&Math.hypot(x-s.x,z-s.z)>.9){q={x,z};break}}
  Object.assign(m,q||spot(s,1.8))
 }
 // difende te: spara solo a chi ti sta attaccando, mai per primo e mai alla polizia
 const foe=m.ospite?null:(s.actors||[]).filter(o=>o.foe&&!(o.down>0)).map(o=>[Math.hypot(o.x-m.x,o.z-m.z),o]).filter(([d])=>d<24).sort((a,b)=>a[0]-b[0])[0]
 if(foe&&m.mode!=='leave'){
  const [d,o]=foe,dx=o.x-m.x,dz=o.z-m.z;m.a=Math.atan2(dx,-dz);m.armed=true
  if(ray(m.x,m.z,dx/d,dz/d,d,false)>d-.8){
   if(m.reload<=0){m.reload=1.1+(m.n=((m.n||0)+1)%3)*.25;m.fire=.07;s.fx?.('copshot');const hit=m.n!==0;s.shot?.(m.x,m.z,o.x+(hit?0:1.2),o.z);if(hit&&(o.hp-=1)<=0)o.down=25}
   return
  }
 }
 const leaving=m.mode==='leave';if(leaving){m.left-=dt;if(m.left<=0){s.mate=null;return}}
 if(m.mode==='wait')return
 const lx=s.look??s.a,tx=s.parked?s.x-Math.sin(lx)*1.1+Math.cos(lx)*1.2:s.x+Math.cos(s.a)*1.9,tz=s.parked?s.z+Math.cos(lx)*1.1+Math.sin(lx)*1.2:s.z+Math.sin(s.a)*1.9
 let dx=tx-m.x,dz=tz-m.z,d=Math.hypot(dx,dz)||1;const gap=Math.hypot(s.x-m.x,s.z-m.z);if(leaving){dx=m.x-s.x;dz=m.z-s.z;d=Math.hypot(dx,dz)||1}
 if(!leaving&&(gap<1.5&&s.parked||d<.5)){if(!s.walk)m.a=Math.atan2(s.x-m.x,-(s.z-m.z));m.stuck=0;return}
 const v=leaving?1.9:Math.max(gap>7?5.6:gap>3.6?3.6:1.7,gap>2.6?Math.min(7.6,s.parked?s.walk||0:0):0),x=m.x,z=m.z
 const step=(a,k=1)=>{m.x+=Math.sin(a)*v*dt*k;m.z-=Math.cos(a)*v*dt*k;s.keepOut?.(m)}
 const a=Math.atan2(dx,-dz);step(a);let went=Math.hypot(m.x-x,m.z-z)
 if(went<v*dt*.45){m.side??=1;step(a+m.side*1.45);went=Math.hypot(m.x-x,m.z-z);m.turn=(m.turn||0)+dt;if(m.turn>1.2){m.side=-m.side;m.turn=0}m.stuck+=dt}else m.stuck=Math.max(0,m.stuck-dt*.6)
 m.walk=went>v*dt*.25?v:0;if(went>1e-4)m.a=Math.atan2(m.x-x,-(m.z-z))
 // porte, isolati e taxi: se resta bloccata ti raggiunge fuori dalla tua vista
 m.far=gap>38?m.far+dt:0
 if(!leaving&&(m.stuck>2.6||m.far>2.5||s.inside>=0&&gap>9)){Object.assign(m,spot(s,s.inside>=0?3:gap>38?13:2.2));m.stuck=m.far=0}
}
