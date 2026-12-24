// Mondo condiviso online: ognuno muove la città attorno a sé e la racconta agli altri, così tutti vedono
// lo stesso traffico, gli stessi passanti e la stessa polizia. Dentro anche nomi, chat e gare. Solo logica.
import {key,pad} from './tasti.js'
import {trafficPos} from './free.js'
import {pushOut} from './crash.js'
import {veicolo as fromLook} from './bottino.js'
import {attaccato,RIMORCHI,ingombro} from './camion.js'
const D=124,r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100
const near=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d}
const clean=(s,n)=>String(s??'').replace(/[\u0000-\u001f<>&]/g,'').trim().slice(0,n)
const num=v=>Number.isFinite(v)?v:0
const rows=(l,max,w)=>Array.isArray(l)?l.filter(r=>Array.isArray(r)&&r.length>=w).slice(0,max):[]
/** percorsi delle gare tra amici: griglia di partenza e punti da toccare */
export const COURSES=[
 {name:'Giro del Lungomare',start:[5,-40,0],path:[[5,-2*D],[-D,-3*D],[-2*D,-D],[-D,D],[0,2*D],[5,-20]]},
 {name:'Attraverso Riva Nova',start:[5,2*D-30,0],path:[[-D,D],[-3*D,0],[-5*D,-2*D],[-3*D,-3*D],[-D,-2*D],[5,-D]]},
 {name:'Fino alle colline',start:[-3*D,5,-Math.PI/2],path:[[-5*D,0],[-7*D,0],[-1000,0],[-7*D+4,0],[-4*D,D],[-D,D]]}
]
export class Share{
 /** send(obj) manda a tutti, me() è il tuo numero, nick() il tuo nome, env = {get(),set(e)} per ora e tempo */
 constructor(sim,{send,me,nick,env,clock=()=>performance.now()}){
  Object.assign(this,{sim,out:send,me,nick,env,clock,last:-1e9,guests:new Map(),t:0,slow:0,shots:[],seen:new Set(),again:[],chat:[],race:null,invite:null,won:0})
  this.fleet=new Map(sim.fleet.map(q=>[q.ride.look,q]));sim.share=this;sim.crowd=16
  const shot=sim.shot;this.draw=(...a)=>shot.apply(sim,a)
  sim.shot=(...a)=>{if(this.shots.length<14)this.shots.push(a.slice(0,5).map(r1));return this.draw(...a)}
 }
 send(m){this.out({...m,n:this.me()})}
 /** messaggi che non si possono perdere: ripetuti tre volte, chi riceve scarta i doppioni */
 sure(m){const k=Math.random().toString(36).slice(2,10);m={...m,k};this.send(m);this.again.push({m,t:.3},{m,t:.9})}
 guest(n){let g=this.guests.get(n);if(!g)this.guests.set(n,g={n,nick:'Pilota '+(n+1),cops:[],officers:[],helis:[],peds:[],block:null,ride:null,gun:0,stars:0,age:0});return g}
 get players(){return [...(this.sim.people?.values()||[])]}
 /** il numero più basso nella stanza decide ora, meteo e semafori */
 get leads(){return this.players.every(p=>p.n>this.me())}
 /** chi muove quest'auto del traffico: il giocatore più vicino, con un po' di inerzia per non rimbalzare */
 mine(t){
  if(t.claim>0)return true
  const s=this.sim,b=Math.hypot(t.x-s.x,t.z-s.z)-(t.net?0:18)
  return !this.players.some(p=>{const d=Math.hypot(t.x-p.px,t.z-p.pz)-(t.net?.n===p.n?18:0);return d<b||d===b&&p.n<this.me()})
 }
 pack(){
  const s=this.sim,m={t:'w',k:this.nick(),s:s.stars,g:s.armed>0?s.arms.gun:0,d:+(s.dead>0||s.tumble>0),l:s.ride?[s.ride.kind,s.ride.fleet?1:0,s.ride.id??s.ride.look,+(!!s.sirena&&s.ride.kind==='giulia'&&!s.parked)]:0},rim=attaccato(s);if(rim)m.R=[rim.tipo,r2(rim.x),r2(rim.z),r2(rim.a),+rim.pieno,r1(rim.t),r1(rim.v)]
  m.p=s.peds.filter(p=>p.placed&&Math.abs(p.x)<4000).map(p=>[p.id,p.look,r2(p.x),r2(p.z),r2(p.a),r1(p.down>0?0:p.curSpeed??p.speed),+(p.down>1),r2(p.y||0),+(p.hands>0)])
  m.c=s.cops.filter(c=>c.active).map(c=>[c.id,r2(c.x),r2(c.z),r2(c.a),r1(c.v)])
  m.o=s.officers.filter(o=>o.active).map(o=>[o.id,r2(o.x),r2(o.z),r2(o.a),r1(o.walk),+(o.down>0),o.paletta||(o.guardia?4:0)])
  m.h=s.helis.filter(h=>h.active).map(h=>[h.id,r1(h.x),r1(h.y),r1(h.z),r2(h.a),r1(h.tx),r1(h.tz)])
  const b=s.roadblock;if(b)m.b=[[r1(b.spikes.x),r1(b.spikes.z),r2(b.spikes.a)],b.props.map(p=>[p.kind==='muro'?0:1,r2(p.x),r2(p.z),r2(p.a),r2(p.y),r2(p.tip),+!!p.down])]
  m.T=s.traffic.filter(t=>t.gone>0?!t.netGone:Math.hypot(t.x-s.x,t.z-s.z)<270&&!t.net).map(t=>t.gone>0?[t.id,0,0,2]:t.free?[t.id,r1(t.s),+(t.claim>0),1,r2(t.x),r2(t.z),r2(t.a),r1(t.free.vx),r1(t.free.vz)]:[t.id,r1(t.s),+(t.claim>0),0,r2(t.throttle)])
  if(this.shots.length){m.q=this.shots;this.shots=[]}
  if(this.race)m.r=[this.race.id,this.race.i,Math.round(this.gap())]
  if(this.slow<=0&&this.leads){this.slow=1.5;m.e=[...this.env.get(),r2((s.time+(s.lag||0))%18)]}
  return m
 }
 step(dt){
  const s=this.sim
  this.slow-=dt;for(const c of this.chat)c.t-=dt;while(this.chat.length&&this.chat[0].t<=0)this.chat.shift()
  for(const a of this.again)if((a.t-=dt)<=0)this.send(a.m);this.again=this.again.filter(a=>a.t>0)
  // la stanza online indicizza i giocatori per sessione, l'invito diretto per numero: conta solo n
  const here=new Set(this.players.map(p=>p.n))
  for(const [n,g] of this.guests){
   if((g.age+=dt)>3||!here.has(n)){if(!here.has(n)||g.age>6)this.guests.delete(n);if(g.age>3){g.cops=[];g.officers=[];g.helis=[];g.peds=[];g.block=null}}
   if(g.rim){const o=g.rim,f=o.v*dt,k=1-Math.exp(-dt*9);o.tx+=Math.sin(o.ta)*f;o.tz-=Math.cos(o.ta)*f;if(Math.hypot(o.tx-o.x,o.tz-o.z)>25){o.x=o.tx;o.z=o.tz}o.x+=(o.tx-o.x)*k;o.z+=(o.tz-o.z)*k;o.a+=near(o.a,o.ta)*k}
   for(const l of [g.cops,g.officers,g.peds,g.helis])for(const o of l){
    const f=(o.v??o.walk??0)*dt,k=1-Math.exp(-dt*9)
    o.tx0+=Math.sin(o.ta)*f;o.tz0-=Math.cos(o.ta)*f
    if(Math.hypot(o.tx0-o.x,o.tz0-o.z)>25){o.x=o.tx0;o.z=o.tz0}
    o.x+=(o.tx0-o.x)*k;o.z+=(o.tz0-o.z)*k;o.a+=near(o.a,o.ta)*k;if(o.ty!=null)o.y+=(o.ty-o.y)*k;if(o.fire>0)o.fire-=dt
   }
  }
  for(const t of s.traffic){
   if(t.claim>0)t.claim-=dt
   if(t.net&&(t.net.age+=dt)>1.6){if(t.net.gone)t.gone=.4;t.netGone=false;t.net=null}
  }
  // vicino a un amico i passanti si dividono: nessun marciapiede affollato il doppio
  s.crowd=Math.max(5,Math.floor(16/(1+this.players.filter(p=>Math.hypot(p.px-s.x,p.pz-s.z)<120).length)))
  this.bodies(dt);this.fleetNews();this.racing(dt)
  if((this.t-=dt)<=0){
   // dopo uno scatto i passi arrivano tutti insieme: conta anche l'orologio vero, così la rete non si intasa
   const now=this.clock();if(now-this.last<115)return
   this.last=now;this.t=.14;if(this.players.length)this.send(this.pack())
  }
 }
 /** auto degli amici e volanti altrui come corpi solidi per gli urti */
 movers(){
  const s=this.sim,L=[]
  for(const p of this.players)if(Math.hypot(p.X-s.x,p.Z-s.z)<30){const g=this.guests.get(p.n),z=g?.ride?.size||{hw:.93,hl:2.13,m:1450};L.push({x:p.X,z:p.Z,a:p.A,...z,v:p.v,ref:p.body??={}})}
  for(const g of this.guests.values())for(const c of g.cops)if(Math.hypot(c.x-s.x,c.z-s.z)<30)L.push({x:c.x,z:c.z,a:c.a,hw:.93,hl:2.13,m:1750,v:c.v,ref:c.body??={}})
  for(const g of this.guests.values())if(g.rim&&Math.hypot(g.rim.x-s.x,g.rim.z-s.z)<30){const b=ingombro(g.rim);L.push({x:b.x,z:b.z,a:b.a,hw:b.hw,hl:b.hl,m:b.m,v:g.rim.v,ref:g.rim.corpo??={}})}
  return L.map(o=>({...o,vx:Math.sin(o.a)*o.v,vz:-Math.cos(o.a)*o.v,w:0,cop:true,peer:true}))
 }
 /** persone che puoi colpire: passanti e agenti degli altri, e gli altri giocatori a piedi */
 get targets(){
  const L=[];for(const g of this.guests.values()){L.push(g.peds,g.officers)}
  L.push(this.players.filter(p=>p.foot&&!this.guests.get(p.n)?.dead).map(p=>({x:p.px,z:p.pz,ghost:'u',n:p.n})))
  return L
 }
 hit(o,d,fx,fz){this.sure({t:'hit',to:o.n,w:o.ghost,i:o.id||0,d:Math.round(d*10)/10,x:r2(fx),z:r2(fz)});if(o.ghost==='p')o.down=2}
 bodies(dt){
  const s=this.sim;this.hurt=Math.max(0,(this.hurt||0)-dt)
  if(!s.parked&&Math.abs(s.v)>3.5&&s.vtype!=='boat')for(const g of this.guests.values())for(const l of [g.peds,g.officers])for(const o of l){
   if(o.down||o.ran>s.time||Math.hypot(o.x-s.x,o.z-s.z)>4||!pushOut({x:o.x,z:o.z},{x:s.x,z:s.z,a:s.a,...s.body},.25))continue
   o.ran=s.time+3;const v=Math.sign(s.v)*Math.min(14,Math.abs(s.v));this.hit(o,9,Math.sin(s.a)*v*.6,-Math.cos(s.a)*v*.6);s.fx('crash');s.accuse(2,o.ghost==='o'?'AGENTE INVESTITO':'PEDONE INVESTITO')
  }
  if(s.parked&&s.inside<0)for(const p of this.players){
   const q=Math.hypot(p.X-s.x,p.Z-s.z)<6&&pushOut(s,{x:p.X,z:p.Z,a:p.A,...(this.guests.get(p.n)?.ride?.size||{hw:.93,hl:2.13})})
   if(q&&!p.foot&&Math.abs(p.v)>4&&!this.hurt){this.hurt=1.2;s.damage(Math.abs(p.v)*2.2)}
  }
 }
 /** le moto e le barche prese o lasciate da qualcuno cambiano posto per tutti */
 fleetNews(){
  const s=this.sim;if((this.fw=(this.fw||0)-1)>0)return;this.fw=20
  const now=new Map(s.fleet.map(q=>[q.ride.look,q]))
  for(const k of this.fleet.keys())if(!now.has(k))this.sure({t:'took',i:k})
  for(const [k,q] of now)if(!this.fleet.has(k))this.sure({t:'left',l:[[q.ride.kind,k,r1(q.x),r1(q.z),r2(q.a)]]})
  this.fleet=now
 }
 /** segue un'auto del traffico mossa da un altro giocatore; true se per questo passo ci pensa la rete */
 follow(t,dt){
  const g=t.net;if(!g)return false
  if(t.free&&!g.free&&!g.was||t.gone>0&&!t.netGone&&!g.gone){t.claim=6;t.net=null;return false}
  if(g.gone){t.gone=1;t.netGone=true;t.x=t.z=5000;return true}
  if(t.gone>0){t.gone=0;t.netGone=false;Object.assign(t,trafficPos(t))}
  const k=1-Math.exp(-dt*7)
  if(g.free){
   t.free??={vx:0,vz:0,w:0};t.throttle=0;g.x+=g.vx*dt;g.z+=g.vz*dt;const f=Math.exp(-dt*2);g.vx*=f;g.vz*=f
   if(Math.hypot(g.x-t.x,g.z-t.z)>20){t.x=g.x;t.z=g.z}
   t.x+=(g.x-t.x)*k;t.z+=(g.z-t.z)*k;t.a+=near(t.a,g.a)*k;t.free.vx=g.vx;t.free.vz=g.vz;t.s=g.s;return true
  }
  t.free=null;g.was=false;const dir=t.sign,v=t.v*dir*dt*g.th
  g.s+=v;t.throttle=g.th;t.s=Math.abs(g.s-t.s)>14?g.s:t.s+v+(g.s-t.s-v)*k
  Object.assign(t,trafficPos(t));return true
 }
 list(old,data,make){const m=new Map(old.map(o=>[o.id,o]));return data.map(r=>{const q=make(r);let o=m.get(q.id);if(!o)o={x:q.tx0,z:q.tz0,a:q.ta,y:q.ty,...q};return Object.assign(o,q)})}
 /** messaggio dalla rete; true se era roba del mondo condiviso */
 receive(m){
  const s=this.sim,n=m?.n;if(!m||!Number.isInteger(n)||n<0||n>64||n===this.me())return false
  if(m.k&&m.t!=='w'){if(this.seen.has(m.k))return true;this.seen.add(m.k);if(this.seen.size>400)this.seen.delete(this.seen.values().next().value)}
  if(m.t==='w'){
   const fresh=!this.guests.has(n),g=this.guest(n);g.age=0;g.nick=clean(m.k,16)||g.nick;g.stars=num(m.s);g.dead=!!m.d;g.sirena=Array.isArray(m.l)&&!!m.l[3];g.gun=typeof m.g==='string'?m.g:0
   if(Array.isArray(m.l)){const k=m.l[0]+'/'+m.l[2];if(g.rk!==k){g.rk=k;g.ride=fromLook(m.l[0],k)}}else{g.ride=null;g.rk=''}
   if(Array.isArray(m.R)&&RIMORCHI[m.R[0]]){const [tipo,x,z,a,pieno,t,v]=m.R,o=g.rim;g.rim={tipo,tx:num(x),tz:num(z),ta:num(a),x:o?.x??num(x),z:o?.z??num(z),a:o?.a??num(a),rotola:o?.rotola||0,pieno:!!pieno,t:num(t)>=0&&pieno?num(t):-1,v:num(v),piedini:0,scarico:0}}else g.rim=null
   const P=(r,x)=>({id:num(r[0]),n,tx0:num(r[x]),tz0:num(r[x+1]),ta:num(r[x+2])})
   g.peds=this.list(g.peds,rows(m.p,16,9),r=>({...P(r,2),ghost:'p',look:Math.abs(num(r[1])|0),walk:num(r[5]),down:num(r[6]),y:num(r[7]),hands:num(r[8])}))
   g.cops=this.list(g.cops,rows(m.c,8,5),r=>({...P(r,1),v:num(r[4])}))
   g.officers=this.list(g.officers,rows(m.o,16,6),r=>({...P(r,1),ghost:'o',walk:num(r[4]),down:num(r[5]),segno:num(r[6])}))
   g.helis=this.list(g.helis,rows(m.h,2,7),r=>({id:num(r[0]),tx0:num(r[1]),ty:num(r[2]),tz0:num(r[3]),ta:num(r[4]),hx:num(r[5]),hz:num(r[6])}))
   g.block=Array.isArray(m.b)&&Array.isArray(m.b[0])?{spikes:{x:num(m.b[0][0]),z:num(m.b[0][1]),a:num(m.b[0][2])},props:rows(m.b[1],8,7).map(p=>({kind:p[0]?'cavalletto':'muro',x:num(p[1]),z:num(p[2]),a:num(p[3]),y:num(p[4]),tip:num(p[5]),down:!!p[6]}))}:null
   for(const r of rows(m.T,90,4)){
    const t=s.traffic[r[0]];if(!t||t.claim>0)continue
    if(!r[2]&&r[3]!==2&&!t.net&&this.mine(t)&&!(n<this.me()&&Math.abs(num(r[1])-t.s)>14&&Math.hypot(t.x-s.x,t.z-s.z)>120))continue
    if(t.gone>0&&!t.netGone)continue
    // `was`: era scomposta per la rete, quindi non è un urto fatto da te
    const was=!!(t.net?.free||t.net?.was)&&!!t.free
    t.net=r[3]===2?{n,age:0,gone:true}:r[3]===1?{n,age:0,free:true,s:num(r[1]),x:num(r[4]),z:num(r[5]),a:num(r[6]),vx:num(r[7]),vz:num(r[8])}:{n,age:0,was,s:num(r[1]),th:num(r[4])}
   }
   for(const q of rows(m.q,14,5)){const v=q.map(num);if(Math.hypot(v[0]-s.x,v[1]-s.z)<140){this.draw(...v,false);for(const o of g.officers)if(Math.hypot(o.x-v[0],o.z-v[1])<1.6)o.fire=.07;if(Math.hypot(v[0]-s.x,v[1]-s.z)<80&&!(this.bang>s.time)){this.bang=s.time+.09;s.fx('copshot')}}}
   g.r=Array.isArray(m.r)?m.r:null
   if(Array.isArray(m.e)&&this.players.every(p=>p.n>=n)&&n<this.me()){this.env.set(m.e.slice(0,5).map(num));s.lag=num(m.e[5])-s.time}
   if(fresh)this.log(g.nick,'è nella tua città · '+(pad.on?key(12)+' telefono per chat e gare':'premi T per chat e gare')+'')
   if(fresh&&this.leads)this.sure({t:'fleet',to:n,l:s.fleet.map(q=>[q.ride.kind,q.ride.look,r1(q.x),r1(q.z),r2(q.a)])})
   return true
  }
  if(m.t==='hit'){
   if(m.to!==this.me())return true
   const d=Math.min(60,Math.max(0,num(m.d))),fx=Math.max(-12,Math.min(12,num(m.x))),fz=Math.max(-12,Math.min(12,num(m.z)))
   if(m.w==='p'){const p=s.peds[m.i];if(p&&!p.down)Object.assign(p,{down:14,kx:fx*1.6,kz:fz*1.6,up:Math.hypot(fx,fz)>2?3:.6,y:.02})}
   else if(m.w==='o'){const o=s.officers[m.i];if(o?.active&&!(o.down>0)&&(o.hp-=d)<=0){o.down=6;o.daAltri=true}}
   else if(s.parked&&s.inside<0){s.damage(d*9);s.tell('COLPITO DA '+this.guest(n).nick.toUpperCase(),1.4)}
   return true
  }
  if(m.t==='say'){this.log(this.guest(n).nick,clean(m.x,120));return true}
  if(m.t==='took'){s.fleet=s.fleet.filter(q=>q.ride.look!==m.i);this.fleet.delete(m.i);return true}
  if(m.t==='left'||m.t==='fleet'){
   if(m.t==='fleet'){if(m.to!==this.me())return true;s.fleet=[]}
   for(const r of rows(m.l,240,5)){const ride=fromLook(r[0],r[1]);if(!ride||s.ride?.look===r[1])continue;s.fleet=s.fleet.filter(q=>q.ride.look!==r[1]);s.fleet.push({ride,x:num(r[2]),z:num(r[3]),a:num(r[4]),hp:100})}
   this.fleet=new Map(s.fleet.map(q=>[q.ride.look,q]));return true
  }
  if(m.t==='race'){if(!this.race&&COURSES[m.c]){this.invite={id:m.i,n,c:m.c,t:12,nick:this.guest(n).nick}}return true}
  if(m.t==='in'){if(this.host?.id===m.i&&!this.host.list.includes(n)&&this.host.list.length<8){this.host.list.push(n);this.log('Gara',this.guest(n).nick+' partecipa')}return true}
  if(m.t==='grid'){this.invite=null;if(Array.isArray(m.l)&&m.l.includes(this.me())&&COURSES[m.c])this.begin(m.i,m.c,m.l.filter(Number.isInteger).slice(0,8));return true}
  if(m.t==='fin'){if(this.race?.id===m.i){this.race.done[n]=num(m.s);this.log('Gara',this.guest(n).nick+' al traguardo in '+num(m.s).toFixed(1)+' s')}return true}
  return false
 }
 log(who,text){if(text&&!this.chat.some(c=>c.who===who&&c.text===text&&c.t>4))this.chat.push({who,text,t:11});if(this.chat.length>6)this.chat.shift()}
 say(text){text=clean(text,120);if(!text)return;this.log(this.nick(),text);this.sure({t:'say',x:text})}
 busy(){const s=this.sim;return s.stars?'PRIMA SEMINA LA POLIZIA':s.story||s.job?'FINISCI PRIMA LA MISSIONE':s.vtype==='boat'&&!s.parked?'SCENDI DALLA BARCA':''}
 /** lancia una gara: dodici secondi per iscriversi, poi si parte */
 challenge(k){
  if(this.race||this.host)return;const no=this.busy()||(!this.players.length?'NESSUN AMICO NELLA STANZA':'');if(no)return this.sim.tell(no,2)
  const c=COURSES[k]?k:this.won++%COURSES.length,id=Math.random().toString(36).slice(2,8);this.host={id,c,t:12,list:[this.me()]};this.sure({t:'race',i:id,c});this.log('Gara',COURSES[c].name+' · si parte tra 12 secondi')
 }
 join(){const v=this.invite;if(!v)return;const no=this.busy();if(no)return this.sim.tell(no,2);this.sure({t:'in',i:v.id});this.invite=null;this.sim.tell('ISCRITTO ALLA GARA',2)}
 begin(id,c,list){
  const s=this.sim,[x,z,a]=COURSES[c].start,i=list.indexOf(this.me()),sn=Math.sin(a),cs=-Math.cos(a),back=Math.floor(i/2)*8,side=i%2?3.4:0
  this.race={id,c,list,i:0,count:4,time:0,done:{},left:240}
  // in fila per due, dietro la linea di partenza
  Object.assign(s,{x:x-sn*back+cs*side,z:z-cs*back+sn*side,a,v:0,vx:0,turn:0,spin:0,parked:null,inside:-1,jump:0,walk:0,armed:0,talk:null,doorAnim:null,tumble:0,pin:null})
  s.tell(COURSES[c].name.toUpperCase(),2.5);s.fx('go')
 }
 gap(){const r=this.race,p=COURSES[r.c].path[r.i];return p?Math.hypot(p[0]-this.sim.x,p[1]-this.sim.z):0}
 /** classifica dal vivo: chi ha finito, poi chi è più avanti */
 rank(){
  const r=this.race;if(!r)return []
  const v=n=>{if(r.done[n]!=null)return 1e6-r.done[n];const g=n===this.me()?[r.id,r.i,this.gap()]:this.guests.get(n)?.r;return g&&g[0]===r.id?num(g[1])*1000-num(g[2]):-1e5}
  return [...r.list].sort((a,b)=>v(b)-v(a))
 }
 racing(dt){
  const s=this.sim
  if(this.invite&&(this.invite.t-=dt)<=0)this.invite=null
  if(this.host&&(this.host.t-=dt)<=0){const h=this.host;this.host=null;if(h.list.length<2)this.log('Gara','Nessuno si è iscritto');else{this.sure({t:'grid',i:h.id,c:h.c,l:h.list});this.begin(h.id,h.c,h.list)}}
  const r=this.race;if(!r)return
  const P=COURSES[r.c].path,me=this.me()
  if(r.count>0){const a=Math.ceil(r.count);r.count-=dt;s.v=0;s.vx=0;if(Math.ceil(r.count)<a)s.fx(r.count>0?'tick':'go');if(r.count<=0)s.tell('VIA!',1.2)}
  else if(r.done[me]==null){
   r.time+=dt;s.goal={x:P[r.i][0],z:P[r.i][1],name:'Checkpoint '+(r.i+1)+'/'+P.length}
   if(!s.parked&&this.gap()<15){s.fx('lap');if(++r.i===P.length){r.done[me]=r.time;s.goal=null;s.fx('finish');this.sure({t:'fin',i:r.id,s:r2(r.time)})}}
  }
  r.list=r.list.filter(n=>n===me||r.done[n]!=null||this.players.some(p=>p.n===n))
  if(Object.keys(r.done).length)r.left=Math.min(r.left,60)
  if((r.left-=dt)<=0||r.list.every(n=>r.done[n]!=null)){
   const k=this.rank().indexOf(me),ok=r.done[me]!=null;this.race=null;s.goal=null
   this.prize=ok?[2500,1200,700][k]||400:0;s.tell(ok?(k+1)+'° POSTO · '+r.done[me].toFixed(1)+' s':'GARA FINITA',4)
  }
 }
}
