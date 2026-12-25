import {STREET} from './people.js'
import {clamp,mix,mod,delta} from './race.js'
import {walking,insideShop,occhi,sguardo} from './town.js'
import {nuota} from './nuoto.js'
import {passoScavalco} from './scavalco.js'
import {near as solids,ray,felled,ground} from './solid.js'
import {threat,heist} from './crime.js'
import {ARMS,freshArms} from './arms.js'
import {MATERIALI,travolgi,volano} from './urti.js'
import {FLEET,modello,PLAYER,COP,contact,collide,slide,pushOut,comeBack} from './crash.js'
import {roads,along,roadAt,open,shore,hill,inCountry,sulPonte,sotto,ROTATORIE,VILLAGE} from './hills.js'
import {route} from './gps.js'
import {sail} from './rides.js'
import {parcheggio,antifurto} from './bottino.js'
import {passoFurgoni,intralci,ingombro,impaccio} from './furgone.js'
import {rimorchiFermi,stepCamion,attaccato,fatica,ingombro as cassaRimorchio} from './camion.js'
import {varo,naviga,scafi} from './mare.js'
import {tick as roadblock} from './blocks.js'
import {arrive,spots,drive as patrolDrive,crew,dismiss} from './pattuglia.js'
import {controllo,chiudi,UNITA} from './carabinieri.js'
import {varo as varoSoccorsi,soccorri,ingombri as urtiSoccorsi} from './soccorsi.js'
import {wheels} from './guida.js'
import {fondoKart} from './kartodromo.js'
import {passoKart,toccato} from './garakart.js'
import {cordolo} from './cordoli.js'
import {assist} from './agganci.js'
import {HARM,lineUp,blocked,chestOf,trace,power,wound,heal,pierce} from './ferite.js'
import {wheelie} from './guida.js'
import {tick as aimTick,ready,spread,kick} from './mira.js'
import {LOTS,HALFP,local,gateway} from './distributori.js'
import {suScalo} from './aeroporto.js'
import {circuits,place,nearest,toBend,bendSpeed,light,cede,rallenta} from './traffico.js'
import {scansa,scarto,semaforo} from './incroci.js'
import {schiva} from './movimenti/schiva.js'
export const D=124,XL=-7*D,N=-6*D,S=5*D
export const stops=[[6,-D],[-D,-3*D],[-3*D,-3*D],[-4*D,-5*D],[-6*D,-5*D],[-6*D,-D],[-3*D,0],[-D,2*D],[-3*D,4*D],[-6*D,3*D],[-6*D,5*D],[3,4*D],[-1290,-20],[-1600,-260],[-1230,150],[-1560,82],[-1200,-610],[-1935,160]]
export function allowed(x,z){
 if(x<XL-11)return open(x,z,1)
 if(z<N-10&&sulPonte(x,z))return true
 if(z>S+6&&suScalo(x,z,.6))return true
 if(gateway(x,z)||LOTS.some(p=>{const [X,Z]=local(p,x,z);return Math.abs(X)<HALFP&&Math.abs(Z)<HALFP}))return true
 return x>=XL-11&&x<=11&&z>=N-11&&z<=S+11&&
  (Math.abs(x-Math.round(x/D)*D)<=11||Math.abs(z-Math.round(z/D)*D)<=11)
}
export function trafficPos(t){
 if(t.loop)return place(t.loop,t.s,t.sign,t.off)
 const p=along(t.path,t.s),a=p.a+(t.sign>0?0:Math.PI);let off=t.off,g=0
 // nelle rotatorie la corsia si allarga attorno all'isola
 for(const o of giri()){let d=t.s-o.s;d-=Math.round(d/t.path.len)*t.path.len;if(Math.abs(d)<20){const k=scansa(t.off,10.6,d,20);off=k[0];g=k[1]*t.sign}}
 if(t.path.mare){
  const d=Math.hypot(p.x+950,p.z+780),k=Math.max(0,Math.min(1,(45-d)/30))
  off+=(2.05-off)*k*k*(3-2*k)
 }
 return {x:p.x+Math.cos(a)*off,z:p.z+Math.sin(a)*off,a:a+g}
}
/** a che distanza lungo la Provinciale stanno le rotatorie */
let GIRI=null
const giri=()=>GIRI??=ROTATORIE.map(o=>{const r=roads[0];let b=0,m=1e9;for(let s=0;s<r.len;s+=1){const p=along(r,s),d=Math.hypot(p.x-o.x,p.z-o.z);if(d<m){m=d;b=s}}return {s:b}})
/** posizione lungo la corsia di un'auto del traffico che si trova in (x,z) */
const where=(t,x=t.x,z=t.z)=>{if(t.loop)return nearest(t.loop,x,z);const r=roadAt(x,z);return r&&roads[r.road]===t.path?r.s:t.s}
export class Drive{
 constructor(sound){
  this.fx=sound;this.x=5;this.z=48;this.a=0;this.v=0;this.vx=0;this.turn=0
  this.nitro=1;this.boost=false;this.drift=false;this.shock=0;this.lock=0
  this.time=0;this.ttl=0;this.notice='';this.collected=new Set();this.meters=0
  this.stars=0;this.cool=0;this.spotted=false;this.arrest=0;this.inside=-1;this.sirenDist=999;this.crimeWait=0;this.punch=0
  this.traffic=[]
  for(const [i,t] of circuits(120,XL,N,S,{x:5,z:48}).entries()){
   // ogni auto ha il suo modello, con misure e massa vere
   t.id=i;t.throttle=1;t.kind=modello(i)
   t.tram=i===17||i===77
   t.autobus=i===29||i===69||i===109
   const [,w,l,m]=t.autobus?['autobus',2.56,12,12500]:t.tram?['tram',2.42,8.02,10500]:FLEET[t.kind];t.hw=w/2;t.hl=l/2;t.m=m
   if(t.tram)t.v=Math.min(t.v,10)
   if(t.autobus)t.v=Math.min(t.v,11)
   this.traffic.push(t)
  }
  // auto che girano sulla provinciale e sulla via del lago, fuori città
  for(let n=0;n<34;n++){
   const path=roads[0],sign=n%2?1:-1,t={path,sign,s:path.len*n/34,off:2.85,v:15+n*7%6,throttle:1,id:this.traffic.length}
   t.kind=modello(t.id);t.bilico=n===6||n===23
   const [,w,l,m]=t.bilico?['bilico',2.62,16.75,24000]:FLEET[t.kind]
   if(t.bilico)t.v=13
   t.hw=w/2;t.hl=l/2;t.m=m;this.traffic.push(Object.assign(t,trafficPos(t)))
  }
  // 16 distinct civilian pedestrians patrolling nearby sidewalks & promenade
  this.peds=Array.from({length:16},(_,i)=>({
   id:i,look:(i*7)%STREET.length,x:5+(i%2?7.5:-17.5),z:48-70+i*11,a:i%2?0:Math.PI,dir:i%2?1:-1,axis:i%4===3?1:0,
   speed:1.35+(i%5)*.16,ombrello:i%8<5?1+i*3%7:0,scared:0,wave:0,placed:false
  }))
  // Pool of up to 6 active 3D police units & 2 helicopters for 1..7 star pursuits
  this.roadblock=null
  this.cops=Array.from({length:8},(_,i)=>({
   id:i,active:false,fast:i>=2,x:0,z:0,a:0,v:0,turn:0,block:false
  }))
  this.helis=Array.from({length:2},(_,i)=>({
   id:i,active:false,x:5,y:16+i*3.5,z:48,a:0,tx:5,tz:48
  }))
  // Due agenti per pattuglia: scendono quando l'auto si ferma vicino a te, si coprono e sparano
  this.officers=Array.from({length:16},(_,i)=>({id:i,car:i>>1,active:false,down:0,hp:3,x:0,z:0,a:0,walk:0,reload:1+i*.13,fire:0}))
  // ambulanza del 118 e autopompa: escono quando qualcuno ha bisogno (soccorsi.js)
  this.soccorsi=varoSoccorsi();this.spenta=false
  this.hp=100;this.hurt=0;this.shots=[];this.marks=[];this.gunCool=0
  // arma: armed = secondi prima di rimetterla via, recoil = rinculo, flash = vampa; report = telefonata di un testimone
  this.armed=0;this.recoil=0;this.flash=0;this.report=null;this.crime=''
  // armi possedute (condivise col salvataggio), salute dell'auto, incendio, esplosioni e personaggi della storia
  this.arms=freshArms();this.reloading=0;this.carHp=100;this.burn=0;this.rottame=false;this.guastoT=0;this.recupero=null;this.booms=[];this.hotCar=null;this.actors=[];this.lines=[];this.task=''
  // moto parcheggiate e barche al pontile; tumble = secondi a terra dopo una caduta in moto
  this.fleet=parcheggio();this.golfo=varo();this.tumble=0;this.rimorchi=rimorchiFermi()
  // ammaccature da disegnare (render.js le consuma) e usura delle gomme: 0 = a terra
  this.dents=[];this.tyres=100
 }
 /** sigla dell'auto che stai usando: la polizia cerca quella */
 get plate(){return this.ride?'r'+this.ride.look:'mia'}
 /** misure e massa dell'auto che stai guidando (la tua o una rubata) */
 get body(){return this.ride?.size||this.spec?.size||PLAYER}
 /** che cosa guidi: 'car', 'moto' o 'boat' */
 get vtype(){return this.ride?this.ride.type||'car':this.spec?.type||'car'}
 /** misure del veicolo lasciato in giro */
 get spareBody(){return this.spare?.ride?.size||this.ownSpec?.size||PLAYER}
 /** caduta dalla moto: la moto resta coricata e tu rotoli in avanti */
 throwOff(hit,vx,vz){
  const k=Math.min(1,14/(Math.hypot(vx,vz)||1))
  this.parked={x:this.x,z:this.z,a:this.a,v:0,turn:0,vx:0,boost:false,drift:false,down:1}
  this.look=this.a;this.tilt=0;this.tumble=2.3;this.roll={x:vx*k,z:vz*k};this.v=this.vx=this.turn=0;this.jump=this.up=this.walk=0;this.doorAnim=null;this.boost=this.drift=false
  this.damage(Math.min(55,hit*1.7));this.tell('SEI CADUTO DALLA MOTO',1.8)
 }
 // Colpo sparato da (x,z) verso (tx,tz): registrato per i traccianti
 shot(x,z,tx,tz,y=1.35,cop=true){this.shots.push({x,z,tx,tz,y,cop,life:.09})}
 damage(n){
  if(this.hp<=0)return
  n*=this.tough||1;this.hp=Math.max(0,this.hp-n);this.hurt=.35;this.fx('crash')
 }
 updateOfficers(dt){
  for(const o of this.officers){
   heal(this,o,dt);if(this.controllo&&o.car===UNITA){o.fire=0;continue}if(!crew(this,o,dt))continue
   const dx=this.x-o.x,dz=this.z-o.z,d=Math.hypot(dx,dz)||1
   o.fire=Math.max(0,o.fire-dt)
   o.reload-=dt
   if(o.reload<=0&&this.stars>1&&!this.presa&&!(!(this.armed>0)&&this.stars<4&&(this.parked?d<26:Math.abs(this.v)<3))&&d<42&&this.hp>0&&ray(o.x,o.z,dx/d,dz/d,d,false)>d-.8){
    o.reload=.75+Math.random()*.9;o.fire=.07;this.fx('copshot')
    // Precisione realistica: cala con distanza e velocità del bersaglio
    const speed=this.parked?this.walk||0:Math.abs(this.v)
    const hit=Math.random()<clamp(.62-d*.011-speed*.012,.05,.6)
    const miss=hit?0:1.5+Math.random()*2.5
    this.shot(o.x,o.z,this.x+(Math.random()-.5)*miss,this.z+(Math.random()-.5)*miss)
    if(hit)this.damage((this.parked?9:5)+Math.random()*6)
   }
  }
  for(const s of this.shots)s.life-=dt
  this.shots=this.shots.filter(s=>s.life>0)
 }
 /** Estrae l'arma: i colpi partono solo quando è davvero in pugno */
 draw(){this.armed=8;this.gunCool=.55;this.reloading=0;this.fx('draw')}
 /** Cambia arma: k = nome, oppure +1/-1 per scorrere quelle che possiedi */
 swap(k){
  const a=this.arms;if(!this.parked||this.phone)return
  if(typeof k==='number')k=a.own[mod(a.own.indexOf(a.gun)+k,a.own.length)]
  if(!a.own.includes(k)||k===a.gun&&this.armed>0)return
  a.gun=k;this.draw();this.tell(ARMS[k].name.toUpperCase(),1.2)
 }
 reload(){
  const a=this.arms,w=ARMS[a.gun]
  if(!this.parked||this.reloading>0||a.mag[a.gun]>=w.mag)return
  if(!(a.ammo[a.gun]>0))return this.tell('MUNIZIONI FINITE · ARMERIA FARO',2)
  this.reloading=w.reload;this.armed=8;this.fx('draw')
 }
 /** Il giocatore spara dove mira: il primo clic impugna l'arma, i successivi fanno fuoco */
 fire(){
  if(!this.parked||this.gunCool>0||this.reloading>0||this.hp<=0||this.doorAnim?.lock||this.phone||this.act||this.nuoto||this.scavalca||this.jail)return false
  const g=this.arms.gun,w=ARMS[g]
  if(this.armed<=0){this.draw();this.hot=2;this.tell('ARMA IN PUGNO · SPARA DI NUOVO PER FARE FUOCO',1.6);return false}
  if(!(this.arms.mag[g]>0)){this.reload();return false}
  // arma bassa: prima la alza, il colpo parte appena è in linea
  if(!ready(this)){this.pull=.6;return false}
  this.arms.mag[g]--;if(!this.arms.mag[g])this.reloadSoon=.35
  const loose=spread(this,w);let car=null;this.gunCool=w.cool;this.armed=8;this.recoil=w.kick;this.flash=.05;this.fx(w.fx)
  const line=lineUp(this),base=line.a,hits=new Map()
  for(let n=0;n<w.pellets;n++){
   const a=base+(Math.random()+Math.random()-1)*loose,sl=line.sl+(Math.random()+Math.random()-1)*loose*.8,q=blocked(this,trace(this,line.x,line.z,line.y0,a,sl,w.range))
   const g1=ground(q.x,q.z);this.shot(this.x+q.fx*.7,this.z+q.fz*.7,q.x,q.z,1.45,false);const s=this.shots.at(-1);s.ty=q.y-g1;s.what=q.what
   if(q.what==='muro'){
    // inclinazione del muro da due raggi vicini: serve al foro
    const [e,f]=[-.012,.012].map(k=>{const b=Math.atan2(q.fx,-q.fz)+k,x=Math.sin(b),z=-Math.cos(b),X=q.x-q.fx*2,Z=q.z-q.fz*2,d=ray(X,Z,x,z,4,false);return [X+x*d,Z+z*d]});let nx=-(f[1]-e[1]),nz=f[0]-e[0];const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;if(nx*q.fx+nz*q.fz>0){nx=-nx;nz=-nz}
    if(q.y-g1<14)this.marks.push({t:'foro',x:q.x,y:q.y,z:q.z,nx,nz})
   }
   if(q.what==='corpo'){const cop=this.officers.includes(q.who),p=power(w,q.part,q.d,cop),h=hits.get(q.who);this.marks.push({t:'sangue',x:q.x,y:q.y,z:q.z,fx:q.fx,fz:q.fz,k:p});hits.set(q.who,h?{...h,n:h.n+p,part:h.part==='testa'?'testa':q.part}:{n:p,part:q.part})}
   if(q.what==='auto'){const o=pierce(this,q,w,q);if(q.box.cop||o?.kind!=null)car??=q.box.cop?'v':'t';if(o&&!q.box.cop&&!o.ko)o.panic=9}
  }
  kick(this,w)
  const fight=this.actors.some(o=>o.foe&&!(o.down>0)),fx=Math.sin(base),fz=-Math.cos(base)
  for(const p of this.peds)if(!p.down&&Math.hypot(p.x-this.x,p.z-this.z)<32)p.scared=6
  let crime=car==='v'?[1,'SPARI ALLA POLIZIA']:null
  for(const [o,{n,part}] of hits){
   if(o.ghost){this.share.hit(o,n,fx,fz);this.hitMark=.25;crime??=o.ghost==='u'?[1,'SPARI IN CITTÀ']:[2,o.ghost==='o'?'SPARI ALLA POLIZIA':'PASSANTE COLPITO'];continue}
   const cop=this.officers.includes(o),ped=this.peds.includes(o),dead=wound(this,o,part,n,fx,fz,ped?HARM.civil:3);this.hitMark=.25;this.killMark=dead?.4:this.killMark||0
   if(ped){
    // alle gambe spesso cade; altrimenti scappa zoppicando o tenendosi la ferita
    o.scared=14;o.hands=o.fear=0
    if(dead)Object.assign(o,{down:40,dead:true,kx:fx*1.4,kz:fz*1.4,up:.4,y:.02})
    else if(part==='gambe'&&Math.random()<.6)Object.assign(o,{down:3.5+Math.random()*2,kx:fx,kz:fz,up:.2,y:.02})
    crime=[2,dead?'OMICIDIO':'PASSANTE COLPITO']
   }else if(dead){o.down=cop?30:25;this.marks.push({t:'pozza',...chestOf(o)});if(cop)this.escalate(1,'AGENTE A TERRA',true);else if(!o.foe)crime??=[2,'OMICIDIO']}
   else crime??=[1,cop?'SPARI ALLA POLIZIA':'SPARI IN CITTÀ']
   if(dead&&ped)this.marks.push({t:'pozza',...chestOf(o)})
  }
  // difendersi da chi ti spara non è un reato
  if(crime&&!(fight&&crime[0]===1))this.accuse(...crime);else if(!fight)this.accuse(1,'SPARI IN CITTÀ')
  return true
 }
 /** Uomini della storia: chi è nemico avanza al riparo e spara, gli altri ti guardano */
 updateActors(dt){
  for(const o of this.actors){
   heal(this,o,dt);if(o.down>0){o.down-=dt;if(o.down<=0){if(this.sees(o.x,o.z)&&Math.hypot(o.x-this.x,o.z-this.z)<120)o.down=1;else o.gone=true}continue}
   const dx=this.x-o.x,dz=this.z-o.z,d=Math.hypot(dx,dz)||1
   o.walk=0;if(d<60&&!o.sit)o.a=Math.atan2(dx,-dz)
   // chi ha la borsa cammina, scappa se ti avvicini e si arrende se gli punti l'arma
   if(o.prey){
    if(d<24&&this.armed>0&&this.parked&&d<14)o.hands=true
    if(!o.hands){
     const run=d<20||o.seen;if(run)o.seen=true;o.tired=(o.tired||0)+(run?dt:0)
     const v=!run?1.1:o.tired>14?3:4.6;o.walk=v;const x=o.x,z=o.z
     o.dir??=dz>0?-1:1;if(run&&d<9&&!(o.turned>0)){o.dir=dz>0?-1:1;o.turned=1.5}o.turned=(o.turned||0)-dt
     o.z+=o.dir*v*dt;this.keepOut(o);if(Math.abs(o.z-z)<v*dt*.4){o.x+=(o.side??=1)*v*dt;this.keepOut(o);if(Math.abs(o.x-x)<v*dt*.3)o.side=-o.side}
     o.a=Math.atan2(o.x-x,-(o.z-z))
    }
    continue
   }
   if(!o.foe)continue
   if(!this.parked&&d<2.6&&Math.abs(this.v)>5){o.down=25;this.v*=.9;this.fx('crash');continue}
   if(d>60)continue
   const clear=ray(o.x,o.z,dx/d,dz/d,d,false)>d-.8
   if(d>16||!clear&&d>4){const v=2.9*(1-.6*(o.lame||0))*(o.hitT>.3?.2:1);o.walk=v;const x=o.x,z=o.z;o.x+=dx/d*v*dt;o.z+=dz/d*v*dt;this.keepOut(o);if(Math.hypot(o.x-x,o.z-z)<1.2*dt)o.z+=(o.side??=o.hp%2?1:-1)*2.4*dt}
   o.fire=Math.max(0,o.fire-dt);o.reload-=dt
   if(o.reload<=0&&d<40&&clear&&this.hp>0){
    o.reload=1+Math.random()*1.1;o.fire=.07;this.fx('copshot')
    const speed=this.parked?this.walk||0:Math.abs(this.v),hit=Math.random()<clamp(.5-d*.01-speed*.012,.05,.5),miss=hit?0:1.5+Math.random()*2.5
    this.shot(o.x,o.z,this.x+(Math.random()-.5)*miss,this.z+(Math.random()-.5)*miss)
    if(hit)this.damage((this.parked?7:4)+Math.random()*4)
   }
  }
  if(this.actors.some(o=>o.gone))this.actors=this.actors.filter(o=>!o.gone)
 }
 /** Danni all'auto: crescono più in fretta della velocità d'urto. A zero il veicolo resta fermo e fumante in attesa del carro attrezzi */
 wear(hit){
  if(!(hit>3.5)||!(this.carHp>0))return
  this.carHp=Math.max(0,this.carHp-(hit-3)**1.55*.36/(this.spec?.armour||1))
  if(this.carHp<=1&&!this.rottame){
   this.carHp=0;this.rottame=true;this.burn=0;this.guastoT=this.time;this.v*=.15;this.vx*=.15
   if(!this.parked){this.parked={x:this.x,z:this.z,a:this.a,v:0,turn:0,vx:0,boost:false,drift:false};this.look=this.a;this.tilt=0;this.v=this.vx=0;this.x+=Math.cos(this.a)*-2.3;this.z+=Math.sin(this.a)*-2.3;this.walk=0;this.jump=0;this.up=0;this.doorAnim=null}
   for(const [dx,dz,nx,nz] of [[0,-1.8,0,1],[.7,-1.1,-1,.4],[-.7,-1.1,1,.4],[0,1.7,0,-1]])this.dents?.push({who:'me',x:dx,z:dz,nx,nz,k:26})
   this.fx('crash');this.tell('VEICOLO FUORI USO · CARRO ATTREZZI IN ARRIVO',3.6)
  }else if(this.carHp<18&&!this.rottame&&!(this.warnGuasto>this.time)){this.warnGuasto=this.time+8;this.tell('MOTORE GRAVEMENTE DANNEGGIATO · RALLENTA',2.4)}
 }
 /** Chi guida sente l'urto: sopra i 45 km/h di colpo secco ci si fa male */
 jolt(hit){if(hit>12.5&&this.vtype!=='moto'&&this.time>(this.joltAt||0)){this.joltAt=this.time+.9;this.damage(Math.min(60,(hit-12.5)*1.9))}}
 /** Lamiere e motore di un'auto della città: cede a forza di urti e resta ferma */
 batter(o,hit){
  if(o.peer||o.you||hit<4)return;const t=o.ref;t.hp??=o.cop?HARM.patrol:HARM.car;t.hp=Math.max(t.hp>4?4:t.hp,t.hp-(hit-4)**1.5*1.05*Math.sqrt(1450/(o.m||1450)))
  if(t.hp<14){if(o.cop)t.broken=true;else if(t.kind!=null)t.ko=true}
 }
 /** Esplosione: danni e spinta a tutto quello che sta vicino */
 boom(x,z){
  this.booms.push({x,z,t:0});this.fx('boom')
  const k=Math.hypot(this.x-x,this.z-z);if(k<9)this.damage(k<2?85:75*(1-k/9));this.shock=Math.max(this.shock,clamp(1-k/40,0,.6))
  for(const p of this.peds){const d=Math.hypot(p.x-x,p.z-z)||1;if(d<9&&!p.down)Object.assign(p,{down:9,kx:(p.x-x)/d*6,kz:(p.z-z)/d*6,up:4,y:.05});else if(d<45)p.scared=8}
  for(const o of [...this.officers.filter(o=>o.active),...this.actors])if(!o.safe&&!(o.down>0)&&Math.hypot(o.x-x,o.z-z)<8)o.down=o.foe?25:30
  for(const t of this.traffic){const d=Math.hypot(t.x-x,t.z-z)||1;if(d<8)t.free={vx:(t.x-x)/d*7,vz:(t.z-z)/d*7,w:1.5,rest:0}}
 }
 updateCar(dt){
  if(this.burn>0&&(this.burn-=dt)<=0){
   this.burn=0;this.carHp=0;this.rottame=true;this.guastoT=this.time
   if(!this.parked){this.parked={x:this.x,z:this.z,a:this.a,v:0,turn:0,vx:0,boost:false,drift:false};this.look=this.a;this.tilt=0;this.v=this.vx=0;this.x+=Math.cos(this.a)*-2.3;this.z+=Math.sin(this.a)*-2.3;this.walk=0;this.jump=0;this.up=0;this.doorAnim=null}
   for(const [dx,dz,nx,nz] of [[0,-1.8,0,1],[.7,-1.1,-1,.4],[-.7,-1.1,1,.4],[0,1.7,0,-1]])this.dents?.push({who:'me',x:dx,z:dz,nx,nz,k:26})
   this.fx('crash');this.tell('VEICOLO FUORI USO · CARRO ATTREZZI IN ARRIVO',3.6)
  }
  for(const b of this.booms)b.t+=dt
  if(this.booms[0]?.t>1.6)this.booms.shift()
  if(this.marks.length>80)this.marks.splice(0,this.marks.length-80)
  this.hitMark=Math.max(0,(this.hitMark||0)-dt);this.killMark=Math.max(0,(this.killMark||0)-dt)
  // auto e volanti crivellate: fumo, fuoco, esplosione; il relitto resta finché non te ne vai
  for(const t of [...this.traffic,...this.cops]){
   if(t.burn>0&&(t.burn-=dt)<=0){t.burn=0;t.burnt=true;t.ko=t.id!=null&&t.kind!=null;if(t.kind==null){t.broken=t.empty=true}this.fx('crash')}
   if((t.ko||t.burnt||t.flat||t.hp<HARM.car)&&t.kind!=null&&Math.hypot(t.x-this.x,t.z-this.z)>210)Object.assign(t,{ko:false,burnt:false,spento:false,burn:0,flat:false,hp:null,panic:0,rimosso:false})
   if(t.panic>0)t.panic-=dt
  }
 }
 /** Un passante riprende il reato col telefono e poi lo pubblica (this.viral lo legge il telefono) */
 witness(reason){
  if(this.time<(this.nextFilm||0))return
  let b=null,bd=26
  for(const p of this.peds){const d=Math.hypot(p.x-this.x,p.z-this.z);if(!p.down&&!(p.hands>0)&&p.id!==this.report?.by&&d>5&&d<bd){bd=d;b=p}}
  if(b){this.nextFilm=this.time+40;b.film=5;b.scared=0;b.shows=reason}
 }
 /** Un reato conta solo se qualcuno lo vede: un testimone impiega qualche secondo a chiamare la polizia */
 accuse(add,reason){
  if(add>1)this.witness(reason)
  const shots=/SPARI|COLPITO|OMICIDIO|BRUCIA/.test(reason),theft=/FURTO/.test(reason),reach=shots?45:theft?13:28
  if(this.stars){if(add>1)this.escalate(1,reason);else this.cool=14+this.stars*3.2;return}
  let by=-1,bd=reach
  for(const p of this.peds){
   const dx=this.x-p.x,dz=this.z-p.z,d=Math.hypot(dx,dz);if(p.down||p.hands>0||!(d<bd))continue
   // gli spari si sentono; tutto il resto bisogna vederlo: niente palazzi in mezzo e lo sguardo verso di te
   if(!shots&&(Math.abs(delta(Math.atan2(dx,-dz),p.a))>1.9||ray(p.x,p.z,dx/(d||1),dz/(d||1),d,false)<d-1.2))continue
   bd=d;by=p.id
  }
  if(by<0)return
  if(this.report)this.report.add=Math.max(this.report.add,add)
  else{this.report={t:shots?4.5:7,add,reason,by};this.tell('UN TESTIMONE CHIAMA LA POLIZIA · '+reason,2.8)}
 }
 /** segna un'ammaccatura: o = corpo urtato, c = contatto, s = verso della normale, k = violenza */
 bump(who,o,c,s,k){
  if(k<4.5||this.dents.length>12)return
  const sn=Math.sin(o.a),cs=Math.cos(o.a),dx=c.px-o.x,dz=c.pz-o.z
  this.dents.push({who,x:clamp(dx*cs+dz*sn,-o.hw,o.hw),z:clamp(-(dx*sn-dz*cs),-o.hl,o.hl),nx:s*(c.nx*cs+c.nz*sn),nz:-s*(c.nx*sn-c.nz*cs),k})
 }
 /** gomme: si consumano rotolando, in curva, frenando, derapando e fuori strada; restituisce quanta tenuta manca (0..1) */
 wearTyres(dt,brake){
  const v=Math.abs(this.v),was=this.tyres;if(was>0){
   this.tyres=Math.max(0,was-(v<1?0:.018+v*.0011+Math.abs(this.ay||0)*.007+(brake&&v>9?.42:0)+(this.drift?1.4:(this.slide||0)*.9)+(this.offroad&&this.x<XL-18?.07:0))*(this.vtype==='boat'||this.spec?.kart?0:1)*dt)
   if(was>30&&this.tyres<=30)this.tell('GOMME LISCE · CAMBIALE AL GARAGE O DAL BENZINAIO',3)
   if(!this.tyres)this.flat()
  }
  return this.tyres>40?0:this.tyres>0?(40-this.tyres)/40*.5:.75
 }
 /** gomma a terra: chiodi o battistrada finito */
 flat(){this.tyres=0;this.fx('crash');this.tell('GOMMA A TERRA · GARAGE O MECCANICO',3)}
 /** Tiene una persona fuori da muri, pali e vetrine */
 keepOut(p,rad=.3){for(const o of solids(p.x,p.z,rad,'foot'))pushOut(p,o,rad)}
 /** Urto di un'auto contro gli oggetti fissi: rimbalzo, attrito e rotazione. Restituisce la velocità d'impatto */
 ram(b){
  let hit=0
  for(let n=0;n<3;n++){
   let any=false
   const list=solids(b.x,b.z,Math.hypot(b.hl,b.hw),'car')
   if(this.spare)list.push({x:this.spare.x,z:this.spare.z,a:this.spare.a,...this.spareBody,...(this.spare.free||{vx:0,vz:0,w:0}),mat:'veicolo',own:this.spare})
   for(const q of this.fleet)if(Math.abs(q.x-b.x)+Math.abs(q.z-b.z)<14)list.push({x:q.x,z:q.z,a:q.a,...q.ride.size,...(q.free||{vx:0,vz:0,w:0}),mat:'veicolo',own:q})
   if(!b.you&&!this.parked){const r=attaccato(this);if(r&&Math.abs(r.x-b.x)+Math.abs(r.z-b.z)<26)list.push({...cassaRimorchio(r),vx:Math.sin(r.a)*this.v,vz:-Math.cos(r.a)*this.v,rimorchio:undefined})}
   if(b.x>15)list.push(...scafi(this,b))
   if(b.gradino)list.push(b.gradino)
   for(const o of list){
    const c=contact(b,o);if(!c)continue
    const push=b.vx*c.nx+b.vz*c.nz
    if(o.lamp&&b.m>700&&push>6.5){
     // il lampione cede alla base e cade nel verso dell'urto
     const l=Math.hypot(b.vx,b.vz)||1;felled.set(o.lamp,{x:o.x,z:o.z,dx:b.vx/l,dz:b.vz/l,t:0,k:push});b.vx*=.6;b.vz*=.6;b.w+=(Math.random()-.5)*.5;b.touched=true;b.mat='palo';b.cx=c.px;b.cz=c.pz;hit=Math.max(hit,push*.5);if(b.you)this.bump('me',b,c,-1,push*.55);continue
    }
    if(o.prop&&push>.6){const k=travolgi(o,b,c);b.touched=true;if(b.you)this.bump('me',b,c,-1,k);if(k>=hit){hit=k;b.mat='legno';b.cx=c.px;b.cz=c.pz}continue}
    const R=MATERIALI[o.mat]||MATERIALI.muro;any=true
    const k=collide(b,o,c,R.bounce,R.grip)*R.danno;if(b.you)this.bump('me',b,c,-1,k)
    if(k>=hit){hit=k;b.mat=o.mat||'muro';b.cx=c.px;b.cz=c.pz}
    // di striscio: la lamiera gratta lungo il muro o il guardrail e fa scintille
    if(b.you&&push<4&&Math.abs(b.vz*c.nx-b.vx*c.nz)>5.5)b.graze={x:c.px,z:c.pz}
    if(o.own){if(Math.abs(o.vx)+Math.abs(o.vz)+Math.abs(o.w)>.3)o.own.free={vx:o.vx,vz:o.vz,w:o.w}}else if(o.kart){toccato(o,o.vx,o.vz);o.vx=o.vx0;o.vz=o.vz0;o.w=0}else o.vx=o.vz=o.w=0
    b.x-=c.nx*(c.depth+.003);b.z-=c.nz*(c.depth+.003)
   }
   if(!any)break
   b.touched=true
  }
  return hit
 }
 /** auto tue parcheggiate che qualcuno ha urtato: scivolano finché le gomme le fermano */
 drift2(dt){
  for(const q of [this.spare,...this.fleet]){
   if(!q?.free)continue
   const still=slide(q,dt),b={x:q.x,z:q.z,a:q.a,...(q===this.spare?this.spareBody:q.ride.size),...q.free}
   for(const o of solids(q.x,q.z,Math.hypot(b.hl,b.hw),'car')){const c=contact(b,o);if(!c)continue;const R=MATERIALI[o.mat]||MATERIALI.muro;collide(b,o,c,R.bounce,R.grip);o.vx=o.vz=o.w=0;b.x-=c.nx*(c.depth+.003);b.z-=c.nz*(c.depth+.003)}
   q.x=b.x;q.z=b.z;q.free=still?null:{vx:b.vx,vz:b.vz,w:b.w}
  }
 }
 /** Un veicolo o investe una persona p a velocità (vx,vz): sotto i 13 km/h la sposta, più forte la ferisce secondo la velocità */
 strike(p,o,vx,vz,you){
  const q={x:p.x,z:p.z},v=Math.hypot(vx,vz);if(!pushOut(q,o,.25))return false
  if(v<3.6){p.x=q.x;p.z=q.z;if(you&&v>1)p.scared=Math.max(p.scared||0,2);return false}
  const fx=vx/v,fz=vz/v,civil=this.peds.includes(p),max=civil?HARM.civil:3,n=max*clamp((v-4.5)/9.5,.08,1.5)**1.25
  const dead=wound(this,p,v>10?'busto':'gambe',n,fx,fz,max)
  Object.assign(p,{down:dead?40:4.5+Math.min(5,v*.22),kx:fx*v*.72+(q.x-p.x)*2,kz:fz*v*.72+(q.z-p.z)*2,up:Math.min(6.2,.8+v*.2),y:.02});if(dead){if(civil)p.dead=true;this.marks.push({t:'pozza',...chestOf(p)})}
  if(!you)return true
  // l'auto perde poca velocità, ma cofano e fari si ammaccano
  this.v*=1-75/((this.body.m||1450)+75);this.fx('corpo');this.shock=Math.max(this.shock,clamp(v/60,.08,.34));this.wear(v*.32)
  if(this.vtype!=='boat')this.bump('me',{x:this.x,z:this.z,a:this.a,...this.body},{px:p.x,pz:p.z,nx:fx,nz:fz},-1,3+v*.17)
  if(this.vtype==='moto'&&v>7.5)this.throwOff(v,vx,vz)
  if(!civil)this.escalate(dead?2:1,dead?'AGENTE UCCISO':'AGENTE INVESTITO',true);else if(dead)this.accuse(2,'OMICIDIO STRADALE');else if(v>8)this.insiste(2,45,'INVESTIMENTO PEDONI')
  return true
 }
 /** Una volta è un incidente: diventa un reato solo se succede n volte in sec secondi */
 insiste(n,sec,reason){
  const l=(this.gesti??={})[reason]=(this.gesti[reason]||[]).filter(t=>this.time-t<sec&&t<=this.time);l.push(this.time)
  if(l.length>=n){this.gesti[reason]=[];this.accuse(1,reason)}
 }
 tell(m,d=1.6){this.notice=m;this.ttl=d}
 escalate(add=1,reason='RICERCATO',force=false){
  if(!force&&this.crimeWait>0)return
  this.crimeWait=3.5
  const prev=this.stars
  this.stars=clamp(this.stars+add,0,7);this.crime=reason;this.report=null
  this.cool=14+this.stars*3.2
  this.spotted=true
  if(!prev&&!this.cops.some(c=>c.active))this.calls=3.5
  if(this.stars>prev)this.tell((this.stars===7?'ALLERTA MASSIMA':reason),2.3)
 }
 clearWanted(msg='SEMINATI!'){
  this.stars=0;this.roadblock=null;this.blockWait=6;this.hotCar=null;this.cool=0;this.spotted=false;this.arrest=0;this.report=null;this.crime='';this.armed=0
  if(msg)this.tell(msg,2.4)
 }
 reset(){
  this.ripeti=this.consegnata=null;this.antifurto=0
  if(this.controllo)chiudi(this)
  this.a=this.v=this.vx=0;this.x=5;this.z=48;this.shock=0;this.boost=false;this.drift=false
  this.tell('LUNGOMARE')
 }
 next(){
  let best=Infinity,dest
  stops.forEach(([x,z],i)=>{
   const dist=Math.hypot(this.x-x,this.z-z)
   if(!this.collected.has(i)&&dist<best){best=dist;dest={x,z,dist}}
  })
  return dest
 }
 updatePeds(dt,horn){
  const nearX=clamp(Math.round(this.x/D)*D,XL,0),nearZ=clamp(Math.round(this.z/D)*D,N,S)
  // fuori città i passanti sono gli abitanti del borgo
  const rural=this.x<XL-70
  for(const p of this.peds){
   const i=p.id
   if(i>=(this.crowd??16)){if(p.placed){p.placed=false;p.x=p.z=9000}continue}
   const far=p.placed?Math.hypot(p.x-this.x,p.z-this.z):0
   // cambia zona solo quando non lo vedi: lontano, dietro di te o coperto dai palazzi
   if(!p.placed||rural!==!!p.rural&&(far>60||!this.sees(p.x,p.z))||!rural&&far>90&&!(p.shy>this.time)){
    if(!p.placed||rural!==!!p.rural||far>190||!this.sees(p.x,p.z)){
     const was={x:p.x,z:p.z,axis:p.axis,base:p.base,lo:p.lo,hi:p.hi},first=!p.placed;let good=false
     for(let n=0;n<14&&!good;n++){
      if(rural){p.axis=1;p.lo=VILLAGE.x0+8;p.hi=VILLAGE.x1-8;p.x=p.lo+(i+.5+(n?Math.random()*4-2:0))*(p.hi-p.lo)/16;p.z=VILLAGE.z+(i%2?1:-1)*(9.4+i%3)}
      else{
       p.lo=p.hi=null;p.axis=(i+n)%3===2?1:0
       const step=first&&n<6?(i-8)*11+(n?Math.random()*20-10:0):(Math.random()<.5?-1:1)*(34+Math.random()*96),next=n%4===3?(Math.random()<.5?-D:D):0,half=(i+(n>>1))%2?12.8:-12.8
       if(p.axis){p.z=clamp(nearZ+next,N,S)+half;p.x=clamp(this.x+step,XL+12.8,-12.8)}
       else{const c=clamp(nearX+next,XL,0);p.x=c+(c===0&&half>0?12.4:half);p.z=clamp(this.z+step,N+12.8,S-12.8)}
      }
      for(let k=0;k<12&&solids(p.x,p.z,.6,'car').length;k++)p[p.axis?'x':'z']+=p.id%2?2:-2
      good=!solids(p.x,p.z,.4,'car').length&&(first||rural&&n>8||!this.sees(p.x,p.z))
     }
     if(!good&&!first){Object.assign(p,was);p.shy=this.time+.6}
     else{
      // è un'altra persona: volto, nome e carattere nuovi, diverso da tutti gli altri in giro
      if(!first){do this.nextLook=((this.nextLook??3)+7)%STREET.length;while(this.peds.some(o=>o.look===this.nextLook));p.look=this.nextLook;p.name=p.mood=null}
      Object.assign(p,{placed:true,rural,goal:null,scared:0,down:0,hands:0,fear:0,robbed:false,cash:null,y:0,met:0,curSpeed:p.speed,hp:null,dead:false,lame:0,bleed:0,wound:null,hitT:0,base:p.axis?p.z:p.x})
     }
    }else p.shy=this.time+.6
   }
   // investito: vola via, resta a terra e poi si rialza
   heal(this,p,dt)
   if(p.bleed>0&&p.hp<=0&&!(p.down>0)){Object.assign(p,{down:40,dead:true,kx:0,kz:0,up:0,y:.01,fallDir:-1});this.marks.push({t:'pozza',...chestOf(p)})}
   if(p.down>0){
    p.down-=dt;p.curSpeed=0;p.up-=dt*9.8;p.y=Math.max(0,p.y+p.up*dt);if(!p.y)p.up=0
    const nx=p.x+p.kx*dt,nz=p.z+p.kz*dt,from={x:nx,z:nz}
    p.x=nx;p.z=nz;this.keepOut(p);if(p.x!==from.x)p.kx*=-.2;if(p.z!==from.z)p.kz*=-.2
    const k=Math.exp(-dt*(p.y>0?.3:3.2));p.kx*=k;p.kz*=k
    // chi è morto resta dov'è finché lo puoi vedere, poi al suo posto passa un'altra persona
    if(p.dead&&p.down<2){if(this.sees(p.x,p.z)&&Math.hypot(p.x-this.x,p.z-this.z)<130)p.down=3;else{p.down=0;p.dead=false;p.placed=false;p.x=p.z=9000}continue}
    if(p.down<=0){p.down=0;p.scared=p.wound?12:4}
    continue
   }
   const dist=Math.hypot(p.x-this.x,p.z-this.z)
   if(!this.parked&&dist<4){
    const sn=Math.sin(this.a),cs=Math.cos(this.a)
    if(this.strike(p,{x:this.x,z:this.z,a:this.a,...this.body},sn*this.v+cs*this.vx,-cs*this.v+sn*this.vx,true))continue
   }
   if(!p.wound&&threat(this,p,dt))continue
   if(p.film>0){p.film-=dt;p.curSpeed=0;p.a=Math.atan2(this.x-p.x,p.z-this.z);if(p.film<=0)this.viral=p.shows;continue}
   p.scared=Math.max(0,p.scared-dt)
   p.wave=Math.max(0,p.wave-dt)
   if(!this.parked&&dist<7.5&&(Math.abs(this.v)>12||horn)){
    p.scared=2.8
    const awayX=p.x-this.x,awayZ=p.z-this.z,len=Math.hypot(awayX,awayZ)||1
    const nx=p.x+(awayX/len)*dt*5.8,nz=p.z+(awayZ/len)*dt*5.8
    p.x=nx;p.z=nz;this.keepOut(p)
    p.a=Math.atan2(awayX,-awayZ)
    continue
   }
   // se ti fermi davanti a lui rallenta, ti guarda qualche secondo e poi riprende la sua strada
   p.met=Math.max(-14,(p.met||0)-dt)
   if(this.parked&&dist<3&&(this.walk||0)<.6&&!p.scared&&(p.met>0||p.met<=-13.9)){
    if(p.met<=0)p.met=5
    if(horn)p.wave=2.2
    p.curSpeed=Math.max(0,(p.curSpeed||0)-dt*4);p.a+=delta(Math.atan2(this.x-p.x,p.z-this.z),p.a)*(1-Math.exp(-dt*5))
    continue
   }
   // Camminata con una logica: ogni passante ha una meta sul marciapiede (negozio, incrocio, fermata),
   // ci va con passo suo, si ferma un po' (vetrine, telefono, attesa alle strisce) e poi sceglie la meta successiva
   const pos=p.axis?p.x:p.z,lat=Math.round((p.axis?p.z:p.x)/D)*D,angolo=m=>p.rural?12.8:12.8+scarto(p.axis,lat,m)
   const lo=p.lo??(p.axis?XL:N)+angolo(p.axis?XL:N),hi=p.hi??(p.axis?0:S)-angolo(p.axis?0:S)
   const corner=q=>{const m=Math.round(q/D)*D,g=angolo(m);return clamp(m+(q>m?g:-g),lo,hi)}
   if(p.goal==null){p.goal=clamp(pos+(Math.random()<.5?-1:1)*(20+Math.random()*60),lo,hi);p.pause=0;p.turn=false;p.pace=p.speed*(.8+Math.random()*.4)}
   if(p.scared>0){p.goal=clamp(pos+p.dir*30,lo,hi);p.pause=0;p.turn=false}
   let spd=0
   if(p.pause>0){p.pause-=dt}
   else{
    const left=p.goal-pos,edge=!p.rural&&(pos<=lo+.6||pos>=hi-.6)
    if(Math.abs(left)<.5){
     if(!p.rural&&(p.turn||edge)){
      // all'angolo svolta sull'altro marciapiede e continua a camminare: nessuno arriva in fondo e sparisce
      const m=Math.round(pos/D)*D;p.axis=p.axis?0:1;p.base=m+(pos>m?12.8:-12.8);const q=p.axis?p.x:p.z,l=(p.axis?XL:N)+14.2,h=(p.axis?0:S)-14.2
      p.goal=clamp(q+(q<=l+1?1:q>=h-1?-1:Math.random()<.5?-1:1)*(25+Math.random()*60),l,h);p.turn=false;continue
     }
     // arrivato: pausa naturale davanti a una vetrina o al telefono, poi una nuova meta
     p.pause=1.5+Math.random()*5;const far=pos+(Math.random()<.75?p.dir:-p.dir)*(25+Math.random()*70)
     p.turn=!p.rural&&Math.random()<.45;p.goal=p.turn?corner(far):clamp(far,lo,hi)
    }else{
     p.dir=Math.sign(left)
     spd=(p.scared>0?4.8:p.pace)*(1-.68*(p.lame||0))*(p.bleed>0?.6:1)*(p.hitT>.4?.3:1)*Math.min(1,Math.abs(left)/1.2+.3)*(this.rain>.3&&!p.ombrello&&!p.scared?1.7:1)
     // sul bordo del marciapiede aspetta che le auto abbiano il rosso; dove non c'è il semaforo guarda che non ne arrivi una
     if(!p.rural&&!p.scared){const m=Math.round((pos+p.dir*6)/D)*D,k=(m-pos)*p.dir,g=angolo(m)>15?12.9:13.8
      if(k>g-1.7&&k<g&&(semaforo(p.axis?m:p.x,p.axis?p.z:m)?this.cycle!==p.axis:this.traffic.some(t=>{const dx=p.x-t.x,dz=p.z-t.z,f=dx*Math.sin(t.a)-dz*Math.cos(t.a),v=t.v*t.throttle;return v>2&&f>0&&f<Math.max(7,v*1.7)&&Math.abs(dx*Math.cos(t.a)+dz*Math.sin(t.a))<11})))spd=0}
    }
   }
   // il passo cresce e cala come quello di una persona, e parte solo dopo essersi girato
   const want=p.axis?(p.dir>0?Math.PI/2:-Math.PI/2):(p.dir>0?Math.PI:0),off=Math.abs(delta(want,p.a)),pick=spd*(off>1.9?.12:off>1?.5:1)*(1-.85*(p.scared>0?0:p.freno||0))
   p.curSpeed=(p.curSpeed||0)+clamp(pick-(p.curSpeed||0),-dt*(p.scared>0?9:3.2),dt*(p.scared>0?8:2.4))
   if(p.curSpeed<.02)p.curSpeed=0
   const x0=p.x,z0=p.z
   if(p.curSpeed){
    const step=p.dir*Math.min(Math.abs(p.goal-pos),p.curSpeed*dt)
    if(p.axis)p.x+=step;else p.z+=step
    this.dodge(p,pos+step,dt)
   }
   // guarda dove va davvero, anche mentre scansa un palo o un'altra persona
   const vx=p.x-x0,vz=p.z-z0,go=Math.hypot(vx,vz)>.25*dt&&p.curSpeed>.4?Math.atan2(vx,-vz):spd?want:p.a,turn=delta(go,p.a)
   p.spin=mix(p.spin||0,clamp(turn*4.5,-3.6,3.6),1-Math.exp(-dt*9));p.a+=p.spin*dt
  }
 }
 /** Il giocatore può vedere questo punto? Conta l'ampiezza dello sguardo e i palazzi in mezzo */
 sees(x,z){
  const dx=x-this.x,dz=z-this.z,d=Math.hypot(dx,dz);if(d<16)return true;if(d>190)return false
  const a=this.parked?this.look??this.a:this.a
  if(Math.abs(delta(Math.atan2(dx,-dz),a))>1.05&&d>24)return false
  return ray(this.x,this.z,dx/d,dz/d,d,false)>d-1
 }
 // Il passante gira attorno a pali, negozi sporgenti e auto parcheggiata, poi torna sul suo marciapiede
 dodge(p,pos,dt){
  const ax=p.axis,mid=Math.round((ax?p.z:p.x)/D)*D,side=Math.sign((p.base??0)-mid)||1
  let want=(p.base??(ax?p.z:p.x))+(p.rural?0:side*scarto(ax,mid,pos))
  const list=solids(p.x,p.z,5,'car');if(this.spare)list.push({x:this.spare.x,z:this.spare.z,hw:2.3,hl:2.3});if(this.parked){list.push({x:this.parked.x,z:this.parked.z,hw:2.3,hl:2.3});if(Math.abs(this.x-p.x)+Math.abs(this.z-p.z)<6)list.push({x:this.x,z:this.z,hw:.2,hl:.2})}
  // le altre persone: chi si incrocia tiene la destra, chi è fermo si aggira, dietro a uno più lento si rallenta (movimento di Qwen)
  const gente=[];for(const o of this.peds)if(o!==p&&o.placed&&!(o.down>0)&&Math.abs(o.x-p.x)+Math.abs(o.z-p.z)<4.6){const c=(o.curSpeed||0)>.3?1:0;gente.push({id:o.id,x:o.x,z:o.z,dx:Math.sin(o.a)*c,dz:-Math.cos(o.a)*c})}
  let {lato,freno}=gente.length?schiva(p.x,p.z,ax?p.dir:0,ax?0:p.dir,gente):{lato:0,freno:0}
  // spalla contro spalla (uno svolta l'angolo, due vanno insieme): si allargano, e chi ha l'altro davanti lo lascia andare
  for(const o of gente){const rx=o.x-p.x,rz=o.z-p.z,d=Math.hypot(rx,rz);if(d>.75)continue;const dx=ax?p.dir:0,dz=ax?0:p.dir,destra=rz*dx-rx*dz,avanti=rx*dx+rz*dz,k=1-d/.75;lato=clamp(lato+(destra>0?-1:1)*k*1.6,-1,1);if(avanti>.1&&o.id<p.id&&(o.dx||o.dz))freno=Math.max(freno,k)}
  p.freno=freno
  for(const o of list){
   const c=ax?o.x:o.z,h=ax?o.hw:o.hl,l=ax?o.z:o.x,w=ax?o.hl:o.hw,ahead=(c-pos)*p.dir
   if(ahead<-h-.6||ahead>h+3.6||Math.abs(l-want)>w+.42)continue
   want=l-side*(w+.5)
  }
  // il fianco verso cui si scansa resta entro un metro dalla sua linea: mai in mezzo alla strada
  const k=ax?'z':'x',via=(ax?p.dir:-p.dir)*lato,forte=Math.min(1,Math.abs(lato)*5),torna=1.5*(1-forte)*dt
  p[k]+=clamp(want-p[k],-torna,torna);if(via&&Math.abs(p[k]+via*1.15*dt-want)<1)p[k]+=via*1.15*dt
  this.keepOut(p,.26)
 }
 updatePolice(dt){
  const others=[...this.soccorsi.filter(u=>u.active).map(u=>({x:u.x,z:u.z,hl:u.corpo.hl})),...this.traffic.filter(t=>Math.abs(t.x-this.x)<190&&Math.abs(t.z-this.z)<190),...(this.parked?[{x:this.parked.x,z:this.parked.z,hl:2}]:[]),...this.peds.filter(p=>!p.down)]
  const mates=c=>[...others,...this.cops.filter(o=>o!==c&&o.active)]
  controllo(this,dt)
  if(!this.stars){
   // chi ti cercava riparte con calma e si perde nel traffico; l'elicottero prende quota
   this.sirenDist=999;this.spotted=false;this.arrest=0;this.roadblock=null;this.lastSeen=null;this.calls=0
   for(const [i,c] of this.cops.entries())if(c.active){if(!c.ferma){c.caccia=false;dismiss(this,c,i,dt,mates(c),allowed)}this.patrolHit(c,dt)}
   for(const h of this.helis)if(h.active){h.y+=dt*7;h.x+=Math.sin(h.a+2.4)*dt*15;h.z-=Math.cos(h.a+2.4)*dt*15;if(h.y>75)h.active=false}
   return
  }
  const wantedUnits=clamp(this.stars===1?1:this.stars===2?3:this.stars<=4?4:this.stars===5?5:6,1,6)
  const wantedHelis=this.stars>=6?2:this.stars>=3?1:0
  let minD=999,seen=false
  const sheltered=this.parked&&insideShop(this.x,this.z)>=0

  roadblock(this,dt)
  for(const i of [6,7])if(this.cops[i].active)minD=Math.min(minD,Math.hypot(this.cops[i].x-this.x,this.cops[i].z-this.z))
  if(minD<60)seen=true
  // se hai cambiato auto lontano dai loro occhi non ti riconoscono, a meno di passargli accanto
  const known=this.parked||!this.hotCar||this.hotCar===this.plate
  this.lastSeen??={x:this.x,z:this.z};this.calls=Math.max(0,(this.calls||0)-dt)
  const to=this.spotted&&known?{x:this.x,z:this.z,sure:true}:{...this.lastSeen,sure:false}
  for(let i=0;i<6;i++){
   const c=this.cops[i]
   if(i>=wantedUnits&&!(c.caccia&&c.active)){if(c.active)dismiss(this,c,i,dt,mates(c),allowed);if(c.active)this.patrolHit(c,dt);continue}
   c.leave=false
   const far=Math.hypot(c.x-this.x,c.z-this.z)
   // rinforzi: una volante alla volta, da una strada che non vedi
   if(!c.active||far>(inCountry(this.x)?340:260)&&!this.sees(c.x,c.z)){
    c.active=false;c.fast=i>=2||this.stars>=4
    if(this.calls>0||!arrive(this,c,i,allowed))continue
    this.calls=i?2.2:.5;c.empty=false;for(const o of this.officers)if(o.car===i)o.active=o.lost=false
   }
   if((c.empty||c.broken&&!this.officers.some(o=>o.car===i&&o.active))&&far>70&&!this.sees(c.x,c.z)){c.active=false;continue}
   // arrivati dove ti avevano visto l'ultima volta, battono gli isolati intorno
   let goal=to
   if(!to.sure){
    if(!c.beat||Math.hypot(c.x-c.beat.x,c.z-c.beat.z)<14||c.beatT<this.time){const k=((i*2.4+Math.floor(this.time/7))%6.28),g=c.beat&&Math.hypot(c.x-to.x,c.z-to.z)<150;c.beat=g?{x:clamp(Math.round((to.x+Math.sin(k)*D)/D)*D,XL,0),z:clamp(Math.round((to.z+Math.cos(k)*D)/D)*D,N,S)}:{x:to.x,z:to.z};if(inCountry(to.x))c.beat={x:to.x,z:to.z};c.beatT=this.time+16}
    goal={...c.beat,sure:false}
   }else c.beat=null
   patrolDrive(this,c,i,dt,goal,mates(c),allowed)
   const d=Math.hypot(c.x-this.x,c.z-this.z);if(d<minD)minD=d
   if(!c.empty&&(known?spots(this,c):d<9))seen=true
   this.patrolHit(c,dt)
  }
  // anche gli agenti a piedi ti vedono
  if(!seen)for(const o of this.officers)if(o.active&&!o.down){const dx=this.x-o.x,dz=this.z-o.z,d=Math.hypot(dx,dz)||1;if(d<9||d<55&&ray(o.x,o.z,dx/d,dz/d,d,false)>d-1){seen=true;break}}
  if(seen)this.lastSeen={x:this.x,z:this.z}

  for(let i=0;i<this.helis.length;i++){
   const h=this.helis[i]
   h.active=i<wantedHelis
   if(!h.active)continue
   // resta sopra la strada, dietro o davanti a te, senza entrare nei palazzi
   const orbit=this.time*(.3+i*.12)+i*Math.PI,road=Math.abs(this.x-Math.round(this.x/D)*D)<14||this.x>14,long=Math.sin(orbit)*24,wide=Math.cos(orbit*1.7)*3.5
   const tx=this.x+(road?wide:long),tz=this.z+(road?long:wide)
   h.x=mix(h.x,tx,1-Math.exp(-dt*2.4))
   h.z=mix(h.z,tz,1-Math.exp(-dt*2.4))
   h.y=22+i*9+Math.sin(this.time*1.8+i)*.4
   h.a=Math.atan2(this.x-h.x,h.z-this.z)
   h.tx=mix(h.tx,sheltered?h.x:this.x,1-Math.exp(-dt*6))
   h.tz=mix(h.tz,sheltered?h.z:this.z,1-Math.exp(-dt*6))
   if(!sheltered&&Math.hypot(h.x-this.x,h.z-this.z)<56){
    seen=true
    // con 5 stelle c'è un tiratore scelto a bordo
    h.reload=(h.reload??2)-dt;if(this.stars>=5&&h.reload<=0&&this.hp>0){h.reload=1.5+Math.random()*1.4;const v=this.parked?this.walk||0:Math.abs(this.v),hit=Math.random()<clamp(.5-v*.013,.08,.5),m=hit?0:2+Math.random()*3;this.fx('copshot');this.shot(h.x,h.z,this.x+(Math.random()-.5)*m,this.z+(Math.random()-.5)*m,h.y);if(hit)this.damage((this.parked?11:6)+Math.random()*5)}
   }
  }

  for(const q of this.golfo)if(q.vede){seen=true;minD=Math.min(minD,Math.hypot(q.x-this.x,q.z-this.z))}
  this.sirenDist=minD
  this.spotted=seen
  if(seen&&!this.parked)this.hotCar=this.plate
  if(seen){
   this.cool=Math.max(this.cool,10+this.stars*2.6)
  }else{
   this.cool-=dt*(sheltered?1.85:!this.parked&&this.hotCar&&this.hotCar!==this.plate?2.5:1)
   if(this.cool<=0){
    this.fx('lap');this.clearWanted('SEMINATI! · RICERCA CONCLUSA')
    return
   }
  }
  // ti prende solo un agente che ti arriva addosso: le volanti da sole ti bloccano ma non ti arrestano
  const presi=this.golfo.some(q=>q.presa)||this.officers.some(o=>o.active&&!(o.down>0)&&Math.hypot(o.x-this.x,o.z-this.z)<(this.parked?1.9:3)),fermo=this.parked?this.walk<1.6||this.tumble>0:Math.abs(this.v)<2.8
  this.arrest=fermo&&(presi||minD<10.5)?Math.max(this.arrest,Math.min(presi?99:2.2,this.arrest+dt*(presi?1.7:.8))):Math.max(0,this.arrest-dt*2)
 }
 /** Una volante contro muri, pali e altre volanti: rimbalza, sbanda e si riprende */
 patrolHit(c,dt){
  const s=Math.sin(c.a),k=Math.cos(c.a),b={x:c.x,z:c.z,a:c.a,...(c.corpo||COP),vx:s*c.v,vz:-k*c.v,w:0}
  const hit=this.ram(b);if(b.touched){if(!c.corpo)this.batter({cop:true,ref:c,m:COP.m},hit*.8);c.x=b.x;c.z=b.z;c.v=b.vx*s-b.vz*k}
  for(const o of this.cops){
   if(o===c||!o.active||o.id>c.id)continue
   const ox=c.x-o.x,oz=c.z-o.z,od=Math.hypot(ox,oz)
   if(od>0&&od<3.6){const push=Math.min(.12,(3.6-od)*.5);if(allowed(c.x+ox/od*push,c.z+oz/od*push)){c.x+=ox/od*push;c.z+=oz/od*push}}
  }
  // contraccolpo di un urto: sbanda e poi riprende
  if(c.kx||c.kz||c.kw){
   if(allowed(c.x+c.kx*dt,c.z+c.kz*dt)){c.x+=c.kx*dt;c.z+=c.kz*dt}
   c.a+=c.kw*dt;const q=Math.exp(-dt*3);c.kx*=q;c.kz*=q;c.kw*=q
   if(Math.abs(c.kx)+Math.abs(c.kz)+Math.abs(c.kw)<.05)c.kx=c.kz=c.kw=0
  }
 }
 // Urti veri tra te, il traffico e le volanti: impulso, rotazione e attrito secondo massa e punto di contatto
 crashes(near,cops){
  const P=this.parked?null:{x:this.x,z:this.z,a:this.a,...this.body,w:this.spin||0,
   vx:Math.sin(this.a)*this.v+Math.cos(this.a)*this.vx,vz:-Math.cos(this.a)*this.v+Math.sin(this.a)*this.vx,ref:this,you:true}
  const lane=t=>{const v=t.free||t.throttle===0?0:t.v*t.throttle;return [Math.sin(t.a)*v,-Math.cos(t.a)*v]}
  const wrap=t=>{const [vx,vz]=t.free?[t.free.vx,t.free.vz]:lane(t);return {x:t.x,z:t.z,a:t.a,hw:t.hw,hl:t.hl,m:t.m,vx,vz,w:t.free?t.free.w:0,ref:t}}
  const C=[...cops,...this.soccorsi.filter(u=>u.active)].map(c=>({x:c.x,z:c.z,a:c.a,...(c.corpo||COP),vx:Math.sin(c.a)*c.v+(c.kx||0),vz:-Math.cos(c.a)*c.v+(c.kz||0),w:c.kw||0,ref:c,cop:true})).concat(this.share?.movers()||[])
  const movers=[...(P?[P]:[]),...C],T=near.filter(t=>t.free||movers.some(m=>Math.abs(m.x-t.x)+Math.abs(m.z-t.z)<9)).map(wrap)
  // un'auto che scivola può colpirne altre: tamponamenti a catena
  for(const t of near)if(!T.some(o=>o.ref===t)&&T.some(o=>o.ref.free&&Math.abs(o.x-t.x)+Math.abs(o.z-t.z)<9))T.push(wrap(t))
  const all=[...movers,...T];let fall=null
  for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){
   const A=all[i],B=all[j],c=contact(A,B)
   if(!c)continue
   const mine=A.vx*c.nx+A.vz*c.nz
   const hit=collide(A,B,c)
   this.batter(A,hit);this.batter(B,hit)
   if(hit>4.5){const id=o=>o.peer?'':o.you?'me':o.cop?'c'+o.ref.id:o.ref.id;this.bump(id(A),A,c,-1,hit);this.bump(id(B),B,c,1,hit)}
   // separa i due corpi in proporzione alla massa, senza finire fuori strada
   const share=B.m/(A.m+B.m),d=c.depth+.01
   for(const [o,k] of [[A,-share*d],[B,(1-share)*d]]){
    const x=o.x+c.nx*k,z=o.z+c.nz*k
    o.x=x;o.z=z
   }
   for(const o of [A,B]){
    o.hit=true
    if(!o.you&&!o.cop&&!o.ref.free&&(hit>.8||o.ref.throttle===0))o.ref.free={vx:0,vz:0,w:0}
    if(!o.you&&!o.cop&&o.ref.free?.k!=null)o.ref.free={vx:0,vz:0,w:0}
   }
   if(A.you&&B.cop&&!B.peer&&!B.ref.corpo)B.ref.ram=this.time+3.5+B.ref.id
   if(A.you&&hit>1){
    if(hit>2.5&&this.shock<.12){this.fx('crash');this.shock=clamp(hit/34,.12,.62)}
    this.wear(hit);this.jolt(hit);if(hit>9&&this.vtype==='moto')fall=[hit,A]
    if(B.cop&&!B.peer&&!B.ref.corpo&&mine>5&&hit>7&&this.stars&&this.stars<7)this.escalate(1,'SPERONAMENTO POLIZIA')
   }
  }
  for(const o of all){
   if(!o.hit)continue
   const r=o.ref,s=Math.sin(o.a),k=Math.cos(o.a),lon=o.vx*s-o.vz*k,lat=o.vx*k+o.vz*s
   r.x=o.x;r.z=o.z
   if(o.you){this.v=lon;this.vx=clamp(lat,-14,14);this.spin=clamp(o.w,-3.2,3.2)}
   else if(o.cop){r.v=lon;r.kx=k*lat;r.kz=s*lat;r.kw=clamp(o.w,-3,3)}
   else if(r.free){r.free.vx=o.vx;r.free.vz=o.vz;r.free.w=o.w;r.free.rest=0}
   else{r.s=where(r,o.x,o.z);Object.assign(r,trafficPos(r))}
  }
  if(fall)this.throwOff(fall[0],fall[1].vx,fall[1].vz)
 }
 /** Ambulanza e pompieri: arrivano, lavorano e se ne vanno come veicoli veri */
 passoSoccorsi(dt){
  if(this.spenta&&(this.burn>0||this.carHp>38))this.spenta=false
  const auto=this.traffic.filter(t=>Math.abs(t.x-this.x)<210&&Math.abs(t.z-this.z)<210),fermi=[...(this.parked?[{x:this.parked.x,z:this.parked.z,hl:2},{x:this.x,z:this.z,hl:.4}]:[{x:this.x,z:this.z,hl:2}]),...this.cops.filter(c=>c.active)]
  soccorri(this,dt,u=>[...auto,...fermi,...this.peds.filter(p=>p!==u.bersaglio&&(!p.down||p.dead||p.grave)),...this.soccorsi.filter(o=>o!==u&&o.active).map(o=>({x:o.x,z:o.z,hl:o.corpo.hl}))],allowed)
  for(const u of this.soccorsi)if(u.active&&u.fase!=='opera')this.patrolHit(u,dt)
 }
 /** Pendenza e fondo in campagna: in salita si perde velocità, sull'erba si frena e si tiene meno */
 terrain(dt,gas){
  const s=Math.sin(this.a)*1.4,k=-Math.cos(this.a)*1.4,g=(hill(this.x+s,this.z+k)-hill(this.x-s,this.z-k))/2.8,r=roadAt(this.x,this.z)
  if(Math.abs(this.v)>.6||gas)this.v-=(clamp(g,-.5,.5)*7.4+Math.sign(g)*Math.max(0,Math.abs(g)-.42)*34)*dt
  const fondo=this.fondo=fondoKart(this.x,this.z);this.offroad=fondo?fondo==='erba'||fondo==='ghiaia':!r||r.d>7.6
  if(r)this.lastRoad=r
  if(this.offroad)this.v-=Math.sign(this.v)*Math.min(Math.abs(this.v),((fondo==='ghiaia'?6.5:2.2)+this.v**2*(fondo==='ghiaia'?.022:.011))*dt)
 }
 step(dt,input){
  this.time+=dt;this.ttl-=dt;this.lock=Math.max(0,this.lock-dt);this.shock=Math.max(0,this.shock-dt)
  this.crimeWait=Math.max(0,(this.crimeWait||0)-dt);this.punch=Math.max(0,(this.punch||0)-dt)
  if(this.jail)this.stars=0
  if(this.tumble>0){
   // a terra dopo la caduta: scivoli e poi ti rialzi
   this.tumble-=dt;input=occhi(input);const k=Math.exp(-dt*2.6);this.roll.x*=k;this.roll.z*=k;this.x+=this.roll.x*dt;this.z+=this.roll.z*dt;this.keepOut(this)
  }
  if(this.doorAnim?.lock){this.doorAnim.go=Math.hypot(input.side||0,input.forward||0)>.4||!!input.gas;input=occhi(input)}
  if(this.dead>0)input=occhi(input)
  if(this.reloadSoon>0&&(this.reloadSoon-=dt)<=0)this.reload()
  if(this.reloading>0&&(this.reloading-=dt)<=0){const a=this.arms,g=a.gun,n=Math.min(ARMS[g].mag-(a.mag[g]||0),a.ammo[g]||0);a.mag[g]=(a.mag[g]||0)+n;a.ammo[g]-=n;this.reloading=0}
  aimTick(this,dt,input);assist(this,dt,input)
  this.recoil=Math.max(0,this.recoil-dt*6);this.flash=Math.max(0,this.flash-dt)
  // con la polizia addosso impugna l'arma da solo; passato il pericolo la rimette via
  if(!this.parked||this.phone)this.armed=0
  else{
   this.armed=Math.max(0,this.armed-dt)
   if(this.stars>3&&this.inside<0&&!this.act&&!this.nuoto&&!this.scavalca&&!this.doorAnim?.lock&&this.cops.some(c=>c.active&&Math.hypot(c.x-this.x,c.z-this.z)<45)){if(this.armed<=0)this.draw();this.armed=Math.max(this.armed,2)}
  }
  // la telefonata si interrompe se chi chiama viene fermato o se te ne sei già andato lontano
  if(this.report){const p=this.peds[this.report.by];if(p&&(p.down>0||p.hands>0||Math.hypot(p.x-this.x,p.z-this.z)>(this.report.add>1?170:75))){this.report=null;this.tell('NESSUNO HA CHIAMATO LA POLIZIA',1.8)}}
  if(this.report&&(this.report.t-=dt)<=0){const r=this.report;this.report=null;this.escalate(r.add,r.reason,true)}
  const {gas:pedal=false,brake=false,steer=0}=this.parked?{gas:false,brake:false,steer:0}:input
  // benzina: a secco il motore tossisce e spinge pochissimo, quanto basta per arrivare al benzinaio
  if(this.fuel==null)this.fuel=100
  const gas=(this.fuel>0?pedal:pedal*.2)*(this.carHp<=0?0:clamp(.45+this.carHp/110,.5,1))
  const afloat=!this.parked&&this.vtype==='boat'
  if(afloat||this.parked)this.turn=mix(this.turn,steer,1-Math.exp(-dt*10))
  this.drift=!afloat&&!this.parked&&this.v>7&&(input.drift&&Math.abs(this.turn)>.2||(this.slide||0)>.45)
  this.braking=!!brake&&!this.parked;const boost=input.boost&&!this.ride?.camion&&!this.spec?.kart&&!this.spec?.muscoli&&this.carHp>20&&this.nitro>0&&this.lock===0&&this.v>4&&!brake
  if(boost&&!this.boost)this.fx('boost')
  this.boost=boost
  this.nitro=clamp(this.nitro+dt*(boost?-.25/(this.spec?.nitro||1):((this.v>7?.036:0)+(this.drift?.23:0))),0,1)
  if(this.nitro===0)this.lock=1.1
  if(afloat){sotto.v=true;sail(this,dt,{gas,brake:+brake||0,boost});sotto.v=false}
  else{
  // sul bagnato si frena e si sterza meno
  const wet=Math.min(1,(this.rain||0)+(this.parked?0:this.wearTyres(dt,brake)))
  // col cerchio a terra si va piano e l'auto tira da una parte
  if(!this.tyres&&!this.parked){if(Math.abs(this.v)>17)this.v*=Math.exp(-dt*1.4);this.a+=Math.sin(this.time*7)*.02*Math.min(1,Math.abs(this.v)/8)*dt*8}
  if(this.parked)this.v=this.vx=this.yaw=this.ax=this.ay=this.slide=0
  else wheels(this,dt,{gas:(+gas||0)*fatica(this),brake:(+brake||0)*(this.v>.2?.5+.5*fatica(this):1),steer:clamp(steer*(this.wheelie>.1?.6:1),-1,1),hand:!!input.drift,boost,wet,max:this.spec?.max})
  // a sterzo lasciato l'auto si raddrizza sulla via (in città le strade sono dritte)
  this.mollo=!this.parked&&!steer?(this.mollo||0)+dt:0
  if(this.mollo>.2&&this.v>5&&!this.drift&&!inCountry(this.x)){const q=Math.round(this.a/(Math.PI/2))*Math.PI/2-this.a;if(Math.abs(q)<.075)this.a+=q*(1-Math.exp(-dt*1.6))}
  if(this.parked||this.vtype!=='moto')this.wheelie=this.wheelieV=this.wheelT=this.wheelM=0
  else{
   wheelie(this,dt,{pull:input.lift||0,gas:+gas||0,brake:+brake||0,flat:!this.tyres})
   if(this.landed){
    if(this.landed>1){this.shock=Math.max(this.shock,clamp(this.landed*.05,.05,.2));this.fx('step')}
    if(this.wheelT>1.2)this.tell('IMPENNATA · '+this.wheelT.toFixed(1)+' s · '+Math.round(this.wheelM)+' m',2.2)
    this.wheelT=this.wheelM=0
   }
  }
  // benzina: poco al minimo, di più a gas aperto e in velocità; auto potenti bevono, le moto molto meno
  const was=this.fuel;if(!this.parked&&!this.spec?.muscoli&&!this.spec?.kart)this.fuel=Math.max(0,this.fuel-(.01+(+pedal||0)*(.045+Math.abs(this.v)*.0092)*(boost?1.9:1)*(this.vtype==='moto'?.55:clamp((this.spec?.accel||1)*.95,.8,1.5)))*dt)
  if(was>15&&this.fuel<=15)this.tell('RISERVA · CERCA UN BENZINAIO',3)
  if(was>0&&this.fuel===0)this.tell('BENZINA FINITA · VAI PIANO FINO AL BENZINAIO',3.5)
  if(!this.parked&&this.x<XL-18)this.terrain(dt,gas)
  this.a+=(this.spin||0)*dt;this.spin=(this.spin||0)*Math.exp(-dt*3.2)
  if(!this.parked){
   const sn=Math.sin(this.a),cs=Math.cos(this.a),b={you:true,x:this.x,z:this.z,a:this.a,...this.body,vx:sn*this.v+cs*this.vx,vz:-cs*this.v+sn*this.vx,w:this.spin}
   b.x+=b.vx*dt;b.z+=b.vz*dt
   if(this.vtype!=='boat')b.gradino=cordolo(this,b,this.ride?this.ride.kind:this.spec?.kind,this.vtype)
   const hit=this.ram(b);b.touched||=b.salito
   this.x=b.x;this.z=b.z
   for(const o of this.officers)if(o.active&&!(o.down>0)&&Math.abs(o.x-b.x)+Math.abs(o.z-b.z)<5)this.strike(o,b,b.vx,b.vz,true)
   if(inCountry(this.x)&&shore(this,2.4)){if(Math.abs(this.v)>6)this.fx('crash');this.v*=Math.exp(-dt*9)}
   if(b.touched){
    this.v=b.vx*sn-b.vz*cs;this.vx=clamp(b.vx*cs+b.vz*sn,-14,14);this.spin=clamp(b.w,-3.2,3.2);if(hit||!b.salito)this.yaw=(this.yaw||0)*.2
    this.wear(hit);this.jolt(hit)
    if(hit>2.5&&(!this.shock||hit>8)){this.shock=clamp(hit/36,.12,.62);this.crashCut=hit;this.fx(b.mat==='legno'?'legno':(MATERIALI[b.mat]||MATERIALI.muro).suono)}
    if(hit>1.2)this.smash={mat:b.mat,x:b.cx,z:b.cz,k:hit}
    if(b.graze){this.grind=.12;this.grindAt=b.graze;if(this.time>(this.grindT||0)){this.grindT=this.time+.17;this.fx('sfrega');this.carHp=Math.max(1,this.carHp-.12)}}
    if(hit>8.5&&this.vtype==='moto')this.throwOff(hit,b.vx,b.vz)
   }
  }
  }
  stepCamion(this,dt)
  this.meters+=Math.abs(this.v)*dt
  if(this.grind>0)this.grind-=dt
  volano(dt,this.x,this.z,(x,z)=>solids(x,z,.3,'car').some(o=>!o.prop&&!o.thin));this.drift2(dt)
  for(const [k,l] of felled){l.t+=dt;if(l.t>40&&Math.hypot(l.x-this.x,l.z-this.z)>180)felled.delete(k)}
  const cycle=this.cycle=Math.floor((this.time+(this.lag||0))/9)%2
  const near=this.traffic.filter(t=>Math.abs(t.x-this.x)<260&&Math.abs(t.z-this.z)<260),cops=this.cops.filter(c=>c.active)
  const car=this.parked||this
  // ostacoli che un automobilista vede davanti a sé: auto, volanti, la tua macchina, pedoni
  const seen=[...near,...cops.map(c=>({x:c.x,z:c.z,a:c.a,sp:c.v,...COP})),{x:car.x,z:car.z,a:car.a,sp:this.parked?0:this.v,...this.body},...this.peds.map(p=>({x:p.x,z:p.z,hl:.4,hw:.4}))]
  for(const u of this.soccorsi)if(u.active){seen.push({x:u.x,z:u.z,a:u.a,sp:u.v,...u.corpo});for(const g of u.gente)if(g.fuori)seen.push({x:g.x,z:g.z,hl:.4,hw:.4})}
  if(this.parked)seen.push({x:this.x,z:this.z,hl:.5,hw:.5})
  if(this.spare)seen.push({x:this.spare.x,z:this.spare.z,...this.spareBody})
  if(this.share)for(const o of this.share.movers())seen.push(o)
  for(const r of this.rimorchi)if(Math.abs(r.x-this.x)<260&&Math.abs(r.z-this.z)<260){const b=cassaRimorchio(r);seen.push({x:b.x,z:b.z,a:b.a,hw:b.hw,hl:b.hl,sp:r.agg&&!this.parked?this.v:0})}
  for(const q of this.fleet)if(q.ride.type!=='boat')seen.push({x:q.x,z:q.z,...q.ride.size})
  // chi va con la sirena: volanti in caccia, ambulanza e pompieri che corrono
  const urgenti=[...(this.stars?cops:[]),...this.soccorsi.filter(u=>u.active&&u.sirena)]
  for(const t of this.traffic){
   const dir=t.sign,len=(t.loop||t.path).len
   if(t.net&&this.share?.follow(t,dt))continue
   // auto rubata: torna in giro più tardi, lontano da te
   if(t.gone>0){
    t.gone-=dt;t.x=t.z=5000
    if(t.gone<=0){t.gone=.5;t.s=mod(t.s+len*.31,len);const q=trafficPos(t);if(Math.hypot(q.x-this.x,q.z-this.z)>190&&!near.some(o=>Math.hypot(o.x-q.x,o.z-q.z)<14)){t.gone=0;t.throttle=.6;Object.assign(t,q)}}
    continue
   }
   const active=near.includes(t)
   if(t.free){
    if(!active){t.free=null;t.throttle=1;Object.assign(t,trafficPos(t));continue}
    t.throttle=0
    if(t.free.k==null){
     // ferma dopo l'urto: aspetta qualche secondo, poi rientra in corsia se la strada è libera
     const still=slide(t,dt),b={x:t.x,z:t.z,a:t.a,hw:t.hw,hl:t.hl,m:t.m,vx:t.free.vx,vz:t.free.vz,w:t.free.w}
     this.ram(b);if(b.touched){t.x=b.x;t.z=b.z;t.free.vx=b.vx;t.free.vz=b.vz;t.free.w=b.w}
     // un'auto fuori controllo travolge chi trova
     if(Math.hypot(t.free.vx,t.free.vz)>2)for(const p of this.peds)if(!(p.down>0)&&Math.abs(p.x-t.x)+Math.abs(p.z-t.z)<5)this.strike(p,t,t.free.vx,t.free.vz,false)
     t.free.rest=still?(t.free.rest||0)+dt:0
     if(t.free.rest>(t.fugge?.8:3.5)){
      const s=where(t)+dir*7,lane=trafficPos({...t,s})
      if(!seen.some(o=>o!==t&&Math.hypot(o.x-lane.x,o.z-lane.z)<6)){t.s=s;t.free.from={x:t.x,z:t.z,a:t.a};t.free.k=0;t.free.vx=t.free.vz=t.free.w=0}
      else t.free.rest=1.5
     }
    }else{
     t.free.k+=dt/(t.fugge?1.4:2.6)
     if(t.free.k>=1){t.free=null;Object.assign(t,trafficPos(t))}else comeBack(t,t.free.k,trafficPos(t))
    }
    continue
   }
   // semaforo rosso, curva in arrivo, chi c'è davanti: vince il limite più basso
   let next=t.loop?Math.min(light(t,cycle),active?cede(t,seen,dt):1):1,hard=false,stuck=false
   const red=next<1
   if(t.loop){
    const d=toBend(t.loop,t.s,dir),vc=bendSpeed(t);next=Math.min(next,Math.sqrt(vc*vc+5.6*d)/t.v,rallenta(t))
    // mentre svolta guarda dove sta per passare e dà la precedenza
    if(active&&d<7){const q=place(t.loop,t.s+dir*(t.hl+4.5),dir,t.off),sn=Math.sin(t.a),cs=Math.cos(t.a);for(const o of seen)if(o!==t&&Math.hypot(o.x-q.x,o.z-q.z)<t.hw+Math.max(o.hw,o.hl*.62)+.45&&(o.x-t.x)*sn-(o.z-t.z)*cs>t.hl){next=0;hard=true;stuck=(o.throttle==null||!!o.free)&&!(o.sp>.3);break}}
   }
   // chi guida è stato colpito o il motore è andato: si ferma. Gomma a terra: va piano. Sotto tiro: scappa col rosso
   if((t.panic>0||t.fugge)&&!t.flat&&!stuck)next=Math.max(red?0:next,t.fugge?Math.min(1,bendSpeed(t)*1.25/t.v+(t.loop?Math.max(0,toBend(t.loop,t.s,dir)-4)*.05:1)):1.2)
   if(t.fermo){next=0;hard=true}
   if(t.flat)next=Math.min(next,.32)
   if(t.ko){next=0;hard=!t.burnt}
   let still=stuck,calm=2.5
   if(active){
    const sn=Math.sin(t.a),cs=Math.cos(t.a)
    for(const o of seen){
     if(o===t)continue
     const dx=o.x-t.x,dz=o.z-t.z,ahead=dx*sn-dz*cs
     if(ahead<=0||ahead>38||Math.abs(dx*cs+dz*sn)>t.hw+o.hw+.35+(o.lane!=null?Math.abs(o.lane-o.off):0))continue
     // dietro a chi si muove tiene la sua velocità, dietro a chi è fermo si ferma a due metri
     const lead=o.sp!=null?Math.max(0,o.sp*Math.cos(o.a-t.a)):o.throttle!=null&&!o.free?Math.max(0,o.v*o.throttle*Math.cos(o.a-t.a)):0,block=lead<.3&&(o.throttle==null||!!o.free)&&o.hl>1,gap=ahead-t.hl-Math.max(o.hl,o.hw)-(block?5.6:2.1)
     const k=gap<=0?0:Math.sqrt(lead*lead+8*gap)/t.v;if(k<next){next=Math.max(0,k);hard=gap<3;still=block||lead<.3&&o.throttle==null;calm=o.hl>1?2.5:7}
    }
   }
   // con la sirena alle spalle accosta a destra e rallenta
   if(active)for(const c of urgenti){if(c.leave||c.v<7)continue;const dx=c.x-t.x,dz=c.z-t.z,f=dx*Math.sin(t.a)-dz*Math.cos(t.a);if(f<4&&f>-42&&Math.abs(dx*Math.cos(t.a)+dz*Math.sin(t.a))<7&&Math.cos(c.a-t.a)>.6){next=Math.min(next,.38);if(t.loop&&t.off<5&&t.lane==null&&!seen.some(o=>o!==t&&Math.hypot(o.x-t.x,o.z-t.z)<9))t.lane=7.8;break}}
   // accelera e frena con l'inerzia di un'auto vera
   t.throttle=clamp(t.throttle+clamp(next-t.throttle,-(hard?11:7)*dt/t.v,2.3*dt/t.v),0,1)
   if(next<.02&&t.throttle<.05)t.throttle=0
   // davanti c'è qualcosa di fermo (la tua auto, un incidente): dopo un po' cambia corsia
   t.wait=still&&!red&&t.throttle<.1?(t.wait||0)+dt:0
   if(t.wait>calm&&t.loop&&t.lane==null){
    const off=t.off>5?3.1:7.8,q=place(t.loop,t.s,dir,off),sn=Math.sin(t.a),cs=Math.cos(t.a)
    if(!seen.some(o=>{if(o===t)return false;const dx=o.x-q.x,dz=o.z-q.z,f=dx*sn-dz*cs;return f>-9-(o.throttle!=null&&!o.free?o.v*o.throttle*2.4:Math.max(0,o.sp||0)*2.4)&&f<14&&Math.abs(dx*cs+dz*sn)<t.hw+Math.max(o.hw,.9)+.3})){t.lane=off;t.wait=0}
    else t.wait=1.2
   }
   if(t.lane!=null){const side=dt*Math.max(1.5,t.v*t.throttle*.4);t.off+=clamp(t.lane-t.off,-side,side);if(t.throttle<1.35/t.v)t.throttle=1.35/t.v;if(Math.abs(t.off-t.lane)<.02){t.off=t.lane;t.lane=null}}
   t.s=mod(t.s+t.v*dir*dt*t.throttle,len)
   Object.assign(t,trafficPos(t))
   if(t.lane!=null)t.a+=clamp((t.lane-t.off)*.12,-.3,.3)
  }
  this.crashes(near,cops)
  if(this.parked){
   {const via=passoScavalco(this,dt,input);sotto.v=!via&&!!this.nuoto;const acqua=!via&&nuota(this,dt,input,{sguardo,urta:o=>this.keepOut(o)});sotto.v=false;if(!via&&!acqua){walking(this,dt,impaccio(this,input));this.keepOut(this)}}
   // a piedi non si attraversano le auto; se una ti prende in corsa ti fa male
   this.bruise=Math.max(0,(this.bruise||0)-dt)
   if(this.jump<1.1){
    pushOut(this,ingombro(this.parked,this.ride,this.body))
    if(this.spare)pushOut(this,ingombro(this.spare,this.spare.ride,this.spareBody))
    for(const q of this.fleet)if(Math.abs(q.x-this.x)+Math.abs(q.z-this.z)<14)pushOut(this,ingombro(q,q.ride,q.ride.size))
    for(const o of intralci(this))pushOut(this,o,.24)
    for(const t of near)if(Math.abs(t.x-this.x)+Math.abs(t.z-this.z)<8&&pushOut(this,t)){const v=t.free?Math.hypot(t.free.vx,t.free.vz):t.v*t.throttle;if(v>4&&!this.bruise){this.bruise=1;this.damage(v*2.2)}}
    for(const c of cops)if(Math.abs(c.x-this.x)+Math.abs(c.z-this.z)<8)pushOut(this,{x:c.x,z:c.z,a:c.a,...COP})
    for(const o of urtiSoccorsi(this))if(Math.abs(o.x-this.x)+Math.abs(o.z-this.z)<9)pushOut(this,o,o.hl<1?.22:undefined)
   }
  }
  else this.inside=-1
  passoFurgoni(this,dt,pushOut)
  for(const e of passoKart(this,dt))(this.kartEventi??=[]).push(e)
  this.updatePeds(dt,input.horn)
  heist(this,dt);antifurto(this,dt)
  if(this.spare&&!this.ride&&Math.hypot(this.spare.x-this.x,this.spare.z-this.z)>260)this.spare=null
  naviga(this,dt);this.updatePolice(dt)
  this.passoSoccorsi(dt);this.updateOfficers(dt);this.updateActors(dt);this.updateCar(dt)
  this.gunCool=Math.max(0,this.gunCool-dt);this.hurt=Math.max(0,this.hurt-dt)
  if(!this.stars&&this.hp<100&&this.hp>0&&!this.actors.some(o=>o.foe&&!(o.down>0)))this.hp=Math.min(Math.max(50,this.hp),this.hp+dt*4)
  stops.forEach(([x,z],i)=>{
   if(!this.collected.has(i)&&Math.hypot(x-this.x,z-this.z)<6){
    this.collected.add(i);this.nitro=1
    const all=this.collected.size===stops.length
    this.fx(all?'finish':'lap');this.tell(all?'CITTÀ COMPLETATA!':'GETTONE  '+this.collected.size+' / '+stops.length,all?5:1.55)
   }
  })
 }
}
