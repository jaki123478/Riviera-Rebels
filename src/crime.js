// Vita di strada: caratteri dei passanti, dialoghi, minacce, rapine nei negozi e furto d'auto.
// Solo logica (niente grafica), così si può provare con tools/prova_urti.mjs.
import {localeDi} from './frasiluoghi.js'
import {places,insideShop,cr} from './town.js'
import {FLEET} from './crash.js'
import {clerkSpot} from './rooms.js'
import {TILL_NUOVI} from './luoghinuovi.js'

export const MOODS=['gentile','timido','coraggioso','sospettoso']
const MEN=['Marco','Luca','Dario','Franco','Nino','Pietro','Sergio','Elio'],WOMEN=['Giulia','Sara','Elena','Marta','Chiara','Rosa','Irene','Bianca']
/** carattere, nome e contanti di un passante: sempre gli stessi per lo stesso id */
export function person(p,woman=false){
 p.mood??=MOODS[(p.id*7+3)%4];p.name??=(woman?WOMEN:MEN)[(p.look??p.id)%8];p.cash??=20+(p.id*53)%160
 return p
}
const T={
 ciao:{gentile:['Ciao! Bella serata, vero?','Ehi, buona passeggiata!'],timido:['Ah… ciao.','Salve… vado di fretta, scusi.'],coraggioso:['Oh, chi si vede. Tutto a posto?','Ciao campione. Quella macchina è tua?'],sospettoso:['Ci conosciamo?','Mh. Buonasera.']},
 dove:{gentile:['Certo! Te lo segno sulla mappa.'],timido:['Credo sia… sì, da quella parte.'],coraggioso:['Facile, segui la strada.'],sospettoso:['Perché lo vuoi sapere? Vabbè, è di là.']},
 voci:{gentile:['Dicono che la Banca Nazionale abbia il caveau pieno, stasera.','Al benzinaio sul lungomare non si fa mai la fila.'],timido:['Ho visto una pattuglia girare qui poco fa…','Meglio non stare in giro col buio.'],coraggioso:['Se semini la polizia, il bottino è tuo. Così dicono.','Al Garage 73 rifanno la vernice senza domande.'],sospettoso:['Io non so niente. E non ti ho detto niente.','C\'è chi guarda e chi chiama la polizia. Occhio.']},
 regalo:{gentile:['Ma grazie! Sei una brava persona.'],timido:['Per me? Oh… grazie davvero.'],coraggioso:['Non serviva, ma grazie.'],sospettoso:['Dov\'è la fregatura? …Grazie.']},
 ricercato:['Sei quello che cercano! Stammi lontano!','Non voglio guai con la polizia!']
}
const say=a=>a[Math.floor(Math.random()*a.length)]
export const choices=s=>[['ciao','Saluta'],['dove','Chiedi indicazioni'],['voci','Cosa si dice in giro?'],['regalo','Offri 20 CR'],['soldi',s.armed>0?'«Fuori i soldi!» (arma in pugno)':'«Dammi i soldi!»'],['via','Ciao']]
/** Il giocatore dice qualcosa a un passante. Restituisce {line,end,credits} */
export function speak(s,p,what,credits=0,voce=''){
 person(p)
 if(what==='via')return {line:'Ci vediamo.',end:true}
 if(what==='soldi')return demand(s,p)
 if(s.stars){p.scared=8;return {line:say(T.ricercato),end:true}}
 if(what==='regalo'){
  if(credits<20)return {line:'Non hai abbastanza soldi.'}
  p.friend=true;return {line:say(T.regalo[p.mood]),credits:-20}
 }
 if(what==='dove'){
  // il posto utile più vicino tra quelli del momento
  let b=0,bd=1e9;places.forEach((q,i)=>{const d=Math.hypot(q.x-s.x,q.z-s.z);if(d>18&&d<bd){bd=d;b=i}})
  s.destination=b;return {line:places[b].name+'? '+say(T.dove[p.mood])}
 }
 // cosa si dice in giro: prima quello che riguarda il posto, poi il tempo o la notte, infine le voci della città
 if(what==='voci'&&voce){const L=localeDi(s.x,s.z,voce,{pioggia:s.rain||0,ora:s.ora??.5}),n=p.dette=(p.dette||0)+1;if(n<=L.length)return {line:L[n-1]}}
 return {line:say(T[what][p.mood])}
}
/** Chiedere i soldi con le cattive: chi hai davanti decide in base al carattere e a cosa hai in mano */
export function demand(s,p){
 person(p);const gun=s.armed>0
 if(p.robbed)return {line:'Mi hai già preso tutto!',end:true}
 if(!gun&&(p.mood==='coraggioso'||p.mood==='sospettoso')){
  if(p.mood==='coraggioso'){s.damage(8);p.punch=.5;p.scared=0;return {line:'Ma chi ti credi di essere?!',end:true}}
  p.scared=8;s.accuse(1,'TENTATA RAPINA');return {line:'Aiuto! Polizia!',end:true}
 }
 const loot=p.cash;p.robbed=true;p.cash=0;p.scared=0;p.hands=gun?2.6:0;if(!gun)p.scared=8
 s.dirty=(s.dirty||0)+loot;s.accuse(gun?2:1,'RAPINA A UN PASSANTE');s.fx('cash')
 return {line:gun?'Va bene, va bene! Prendi, non sparare!':'Ecco… prendi, ma lasciami stare.',end:true,loot}
}
const aimed=(s,x,z,range,cone=.94)=>{
 if(!(s.armed>0)||!s.parked)return false
 const a=s.aimA??s.look??s.a,dx=x-s.x,dz=z-s.z,d=Math.hypot(dx,dz)
 return d<range&&(dx*Math.sin(a)-dz*Math.cos(a))/(d||1)>cone
}
/** Passante sotto tiro: alza le mani o scappa. Restituisce true se questo fotogramma è deciso qui */
export function threat(s,p,dt){
 if(p.punch>0)p.punch-=dt
 if(!(p.scared>0)&&aimed(s,p.x,p.z,9)){
  person(p);p.fear=(p.fear||0)+dt
  if(p.fear>1.1&&(p.mood==='coraggioso'||p.mood==='sospettoso')&&Math.hypot(p.x-s.x,p.z-s.z)>4.5&&!p.robbed)bolt(s,p)
  else p.hands=1.5
 }
 if(p.hands>0){
  p.hands-=dt;p.curSpeed=0;p.a=Math.atan2(s.x-p.x,p.z-s.z)
  if(p.hands<=0){p.hands=0;bolt(s,p);if(!p.robbed)s.accuse(1,'MINACCIA CON ARMA')}
  return true
 }
 if(p.id===s.talk){p.curSpeed=0;p.a=Math.atan2(s.x-p.x,p.z-s.z);return true}
 return false
}
function bolt(s,p){p.hands=0;p.fear=0;p.scared=9;p.dir=Math.sign(p.axis?p.x-s.x:p.z-s.z)||1}

/** posizione del commesso dietro il banco */
export function clerkAt(i){
 const p=places[i];if(p.room)return clerkSpot(p)
 const back=p.dir>0?p.x1:p.x0
 return {x:back-p.dir*.68,z:i?p.z:p.z+3.4,a:p.dir>0?-Math.PI/2:Math.PI/2}
}
// bottino, secondi per riempire il borsone, stelle
const TILL={...TILL_NUOVI,bank:[4200,20,3],gear:[1300,11,2],property:[900,9,2],job:[700,8,2],market:[850,9,2],super:[2100,13,2],osp:[1300,12,2],scalo:[1700,13,3],watches:[6400,14,3],cafe:[950,8,2],fashion:[1100,10,2],pizza:[650,8,2],burger:[700,8,2],pollo:[900,8,2],griglia:[1200,9,2],fitness:[900,8,2],gelato:[420,7,2],snack:[600,7,2],casino:[5200,24,3]}
export const canRob=i=>!!TILL[places[i]?.type]
/** Rapina in corso: punta il commesso, tienilo sotto tiro mentre riempie il borsone, poi scappa */
export function heist(s,dt){
 const i=s.parked?insideShop(s.x,s.z):-1
 s.robbed??={};for(const k in s.robbed)if((s.robbed[k]-=dt)<=0)delete s.robbed[k]
 let h=s.heist
 if(i>=0&&places[i].type==='police'&&s.armed>0&&s.stars<3)s.escalate(3,'ARMA IN COMMISSARIATO',true)
 if(!h){
  if(i<0||!canRob(i)||s.robbed[i])return
  const c=clerkAt(i);if(!aimed(s,c.x,c.z,11,.9)){s.menace=0;return}
  s.menace=(s.menace||0)+dt;if(s.menace<.35)return
  const [loot,need,stars]=TILL[places[i].type]
  h=s.heist={shop:i,loot,need,stars,t:0,off:0,alarm:need*.45,rang:false,took:0};s.robbed[i]=300
  s.tell('MANI IN ALTO! · TIENI SOTTO TIRO IL CASSIERE',2.6)
  return
 }
 const c=clerkAt(h.shop),out=i!==h.shop
 const held=!out&&aimed(s,c.x,c.z,12,.8)
 h.held=held;h.off=held?0:h.off+dt
 if(held)h.t+=dt
 h.took=Math.round(h.loot*Math.min(1,h.t/h.need)/10)*10
 // l'allarme silenzioso parte comunque; se abbassi l'arma il cassiere lo preme subito
 if(!h.rang&&(h.t>h.alarm||h.off>1.6)){h.rang=true;s.fx('alarm');s.escalate(h.stars,places[h.shop].type==='bank'?'RAPINA IN BANCA':places[h.shop].type==='casino'?'RAPINA AL CASINÒ':places[h.shop].type==='watches'?'RAPINA IN GIOIELLERIA':'RAPINA A MANO ARMATA',true)}
 if(h.t>=h.need||out||h.off>6){
  s.heist=null;s.menace=0;s.lastHeist={shop:h.shop,full:h.t>=h.need}
  if(h.took){s.dirty=(s.dirty||0)+h.took;s.fx('cash');s.tell(h.t>=h.need?'BORSONE PIENO · '+cr(h.took)+' · SCAPPA!':'PRESO SOLO '+cr(h.took),3)}
  if(!h.rang)s.escalate(h.stars,'RAPINA A MANO ARMATA',true)
 }
}

/** auto del traffico che si può rubare: ferma o molto lenta, a portata di mano */
export function stealable(s){
 if(!s.parked)return null
 let best=null,bd=1.7
 for(const t of s.traffic){
  if(Math.abs(t.x-s.x)+Math.abs(t.z-s.z)>9)continue
  const v=t.free?Math.hypot(t.free.vx,t.free.vz):t.v*t.throttle;if(v>3)continue
  // distanza dalla fiancata
  const f=Math.abs((s.x-t.x)*Math.sin(t.a)-(s.z-t.z)*Math.cos(t.a)),r=Math.abs((s.x-t.x)*Math.cos(t.a)+(s.z-t.z)*Math.sin(t.a))
  const d=Math.hypot(Math.max(0,f-t.hl),Math.max(0,r-t.hw));if(d<bd){bd=d;best=t}
 }
 return best
}
import {leaveBehind} from './rides.js'
import {parcheggio,comune} from './bottino.js'
const rideOf=t=>t.autobus?{kind:'autobus',look:'autobus-'+t.id,name:'Autobus di linea',size:{hw:1.28,hl:6,m:12500},spec:{accel:.42,max:18,turn:.72,brake:.55,armour:6,retro:5}}:t.tram?{kind:'tram',look:'tram-'+t.id,name:'Tram',size:{hw:1.21,hl:4.01,m:10500},spec:{accel:.45,max:16,turn:.65,brake:.6,armour:6}}:t.bilico?{kind:'bilico',look:'bilico-'+t.id,name:'Autoarticolato',size:{hw:1.31,hl:8.375,m:24000},spec:{accel:.35,max:17,turn:.6,brake:.5,armour:7,retro:4}}:comune(FLEET[t.kind][0],t.id)
const PESANTE={autobus:1,tram:1,bilico:1}
const enter=(s,x,z,a)=>{
 s.doorAnim=s.vtype==='car'&&!PESANTE[s.ride?.kind]?{t:0,dur:9,in:true,fretta:1,fx:s.x,fz:s.z,fa:s.a}:null
 Object.assign(s,{x,z,a,v:0,vx:0,turn:0,spin:0,boost:false,drift:false,parked:null,jump:0,walk:0,inside:-1,armed:0,talk:null})
}
/** Sale su un'auto del traffico: il guidatore viene tirato fuori e scappa */
export function steal(s,t){
 // l'auto con cui sei arrivato resta parcheggiata dov'è
 leaveBehind(s);s.carHp=Math.max(20,t.hp??100);s.fuel=32+(t.id*37)%64;s.tyres=60+(t.id*23)%40;s.burn=0;s.rottame=false
 const a=t.a,x=t.x,z=t.z,sx=x-Math.cos(a)*(t.hw+.9),sz=z-Math.sin(a)*(t.hw+.9)
 const p=s.peds.reduce((b,q)=>q.down||q.id===s.talk?b:!b||Math.hypot(q.x-s.x,q.z-s.z)>Math.hypot(b.x-s.x,b.z-s.z)?q:b,null)
 if(p)Object.assign(p,{x:sx-Math.cos(a)*1.4,z:sz-Math.sin(a)*1.4,axis:Math.abs(Math.sin(a))>.7?1:0,placed:true,down:2.2,kx:-Math.cos(a)*2.2,kz:-Math.sin(a)*2.2,up:1.2,y:.05,hands:0,robbed:false,goal:null})
 if(p&&!p.rural){const c=p.axis?z:x,mid=Math.round(c/124)*124;p.base=mid+(c>mid?12.8:-12.8)}
 s.ride=rideOf(t);s.ride.rubata=s.time+.01;s.spec=s.ride.spec;if(t.fugge||t.fermo)s.ride.preda=true
 t.free=null;t.throttle=1;t.gone=25;if(t.fugge||t.fermo){t.v=t.passo;t.fugge=t.fermo=false}
 enter(s,x,z,a);const rk=s.ride.kind;s.tell(rk==='autobus'?'AUTOBUS RUBATO':rk==='tram'?'TRAM RUBATO':rk==='bilico'?'AUTOARTICOLATO RUBATO':'AUTO RUBATA',1.6);s.accuse(1,rk==='autobus'?'FURTO D\'AUTOBUS':rk==='tram'?'FURTO DI TRAM':rk==='bilico'?'FURTO DI TIR':'FURTO D\'AUTO')
}
/** Risale sull'auto lasciata in giro e abbandona quella attuale */
export function swapBack(s){
 const q=s.spare,now={...s.parked,ride:s.ride||null,hp:s.carHp,tyres:s.tyres,fuel:s.fuel??100,bent:s.bent}
 s.tyres=q.tyres??100;s.fuel=q.fuel??100;s.bent=q.bent||0
 s.carHp=q.hp??100;s.burn=0;s.rottame=false
 s.ride=q.ride;s.spec=q.ride?q.ride.spec:s.ownSpec||s.spec;s.spare=now;enter(s,q.x,q.z,q.a);s.tell('AL VOLANTE')
}
/** Torna alla propria auto (arresto, ospedale, officina, negozio) */
export function goHome(s,keepLoot=true){
 if(s.spare&&!s.spare.ride&&s.ride)s.fuel=s.spare.fuel??s.fuel
 s.carHp=s.tyres=100;s.burn=s.bent=0;s.rottame=false
 if(s.ride&&s.ownSpec)s.spec=s.ownSpec
 s.ride=s.spare=s.heist=s.talk=null;s.fleet=parcheggio();s.tumble=0;if(!keepLoot)s.dirty=0
}
