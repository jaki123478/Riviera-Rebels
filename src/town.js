import {scassina} from './scasso.js'
import {puntoFurgone,daChiudere,chiudi} from './furgone.js'
import {stops} from './free.js'
import {open,sulPonte,VIEW,VILLAGE,LAKE} from './hills.js'
import {suScalo} from './aeroporto.js'
import {suBaia,guado} from './baia.js'
import {esciDallAcqua,dallaBarca} from './nuoto.js'
import {ray,ground} from './solid.js'
import {oltre} from './incroci.js'
import {scala,piede} from './livelli.js'
import {FUORI} from './fitness.js'
import {stealable,steal,swapBack} from './crime.js'
import {freshArms} from './arms.js'
import {AIM} from './mira.js'
import {ROOMS,placeOf,spotNear} from './rooms.js'
import {PLAZAS,CANOPY,CAFE,place,atPump} from './distributori.js'
import {BANCA,BANCOMAT} from './banca.js'
import {pompaVicina} from './rifornimento.js'
import {suBanchina} from './porto.js'
import {RIDES,onJetty,boardable,board,stepOff,noleggio} from './rides.js'
import {postoVenditore} from './spiaggia.js'
import {suTerrazza,postoRuota} from './lungomare.js'
import {suMolo,postoTreno} from './ottovolante.js'
import {postoKart} from './garakart.js'
import {postoMetro} from './trenino.js'
import {postoNave} from './traghetto.js'
import {postoArena} from './arena.js'
import {suPorto} from './porti.js'
import {postoCamion} from './camion.js'
import {postoGiostra} from './giostra.js'
import {postoFunivia} from './funivia.js'
const D=124
import {clamp,mod} from './race.js'

export const models=[
 {name:'Veloce R/89',price:0,accel:1,max:66,turn:1,color:0xfff5da,body:0,motor:0},
 {name:'Fulmine RS 07',price:2600,accel:1.26,max:71,turn:1.14,color:0x1445a8,body:1,kind:'aventador',motor:3},
 {name:'Tempesta GT',price:5500,accel:1.38,max:79,turn:1.07,color:0xff5b34,body:2,kind:'agera',motor:2}
]
const catalogue=[
 ['Saetta 16',4,1],['Bora Turbo',4,1],['Levante V8',2,2],['Notte S',0,0],['Faro 4',4,1],
 ['Vortice GT',2,2],['Stella 92',0,0],['Sirena R',3,2],['Corallo T',3,0],['Lampo V6',3,0],
 ['Orsa RS',5,2],['Flusso X',5,1],['Marea 4S',5,2],['Brina GT',2,3],['Aquila V12 07',1,3]
]
// il modello 3D di ogni auto, nell'ordine del catalogo
const kinds=['miata','p930','m3gtr','sc300','delta','r34','rx7','nsx','testarossa','s14','urus','xj220','gallardo','gtr','sian']
for(const [i,[name,body,motor]] of catalogue.entries()){
 models.push({name,price:1600+i*370,accel:1+i*.025,max:62+i*1.6,turn:1.16-i*.012,body,motor,kind:kinds[i]})
}
// Auto da corsa LC-GT3 (progetto LibreCorsa)
models.push({name:'LC-GT3',price:2900,accel:1.45,max:80,turn:1.12,body:6,motor:2})

// Porsche e Mustang dal progetto Horizon Remade (CC BY, vedi CREDITI.md)
models.push({name:'Maestrale GT3',price:7900,accel:1.46,max:86,turn:1.13,body:0,motor:1,kind:'gt3rs'},{name:'Puledro 500',price:7200,accel:1.42,max:84,turn:1.02,body:4,motor:2,kind:'gt500'},{name:'Puledro 67',price:4300,accel:1.2,max:74,turn:.98,body:4,motor:2,kind:'fastback'})

// Moto: si comprano come le auto (le nuove in fondo: i salvataggi ricordano il numero)
models.push(...[['vespa',900],['classica',3400],['nc',5200]].map(([k,price])=>({name:RIDES[k].name,price,...RIDES[k].spec,body:0,motor:1,kind:k,type:'moto',size:RIDES[k].size})))
models.push(...[['mt09',6900],['m1000',14800]].map(([k,price])=>({name:RIDES[k].name,price,...RIDES[k].spec,body:0,motor:1,kind:k,type:'moto',size:RIDES[k].size})))

// Monaco Prestige Motors: solo auto vere di lusso, tutte guidabili (lusso:1 = non si vendono da Riva Motors)
models.push(...[
 ['Ferrari LaFerrari',24800,1.72,97,1.17,3,'laferrari'],['Pagani Huayra BC',22600,1.66,95,1.18,1,'huayra'],['Koenigsegg Jesko Attack',28500,1.78,104,1.16,2,'jesko'],
 ['Ferrari 812 Superfast',13900,1.52,92,1.08,3,'f812'],['Ferrari 488 Pista',12800,1.56,93,1.17,1,'pista'],['Bugatti Chiron',26900,1.75,106,1.02,3,'chiron'],['McLaren P1',19500,1.68,96,1.19,1,'p1']
].map(([name,price,accel,max,turn,motor,kind])=>({name,price,accel,max,turn,body:0,motor,kind,lusso:1})))
// Riviera Moto: moto vere, tutte guidabili (moto:1 = si vendono solo lì)
models.push(...[['xdiavel',11800],['roadking',9900],['hdfxt',8600],['fatboy',9200],['cb750',5400],['supersport',8300],['gsxr',9400],['panigale',15600],['r3',4700],['desmo',29000],['monster',7200],['africa',8900],['h2r',27500]].map(([k,price])=>({name:RIDES[k].name,price,...RIDES[k].spec,body:0,motor:1,kind:k,type:'moto',size:RIDES[k].size,moto:1})))
/** colore con cui si vede e si compra un modello (indice in paints): le supercar hanno il loro, gli altri a rotazione */
const FIRMA={laferrari:1,huayra:5,jesko:0,f812:2,pista:1,chiron:5,p1:3}
export const tinta=i=>FIRMA[models[i]?.kind]??[0,5,1,3,4,2][i%6]
export const LUSSO=models.map((m,i)=>m.lusso?i:-1).filter(i=>i>=0)
/** tutte le moto, in vendita da Riviera Moto: prima quelle nuove */
export const MOTORI=[...models.keys()].filter(i=>models[i].moto).concat([...models.keys()].filter(i=>models[i].type==='moto'&&!models[i].moto))

export const places=[
 {name:'Riva Motors',x:-9,z:14,sx:0,dir:-1,depth:6.6,type:'showroom',sign:'AUTO',hue:'#56fff3'},
 {name:'Corrieri Nova',x:7,z:-81,sx:0,dir:1,depth:4.6,type:'job',sign:'MISSIONI',hue:'#ffb13e'},
 {name:'Bar Corallo',x:-D-6,z:-D-31,sx:-D,dir:-1,depth:6.6,type:'property',sign:'BAR',hue:'#ffa1e3',cost:1400,rent:160},
 {name:'Garage 73',x:-3*D-6,z:43,sx:-3*D,dir:-1,depth:6.6,type:'property',sign:'GARAGE',hue:'#ffa1e3',cost:2900,rent:340},
 {name:'Club Aurora',x:-6*D-6,z:153,sx:-6*D,dir:-1,depth:6.6,type:'property',sign:'CLUB',hue:'#ffa1e3',cost:4800,rent:620},
 {name:'Banca Nazionale',x:-D+8,z:49,sx:-D,dir:1,depth:6.6,type:'bank',sign:'BANCA',hue:'#61ffbe'},
 {name:'Armeria Faro',x:-2*D+8,z:49,sx:-2*D,dir:1,depth:6.6,type:'gear',sign:'ARMERIA',hue:'#ff9450'}
].map(p=>{
 const inner=p.sx+p.dir*10.4,back=p.sx+p.dir*(10.6+p.depth)
 return {...p,x0:Math.min(inner,back),x1:Math.max(inner,back),z0:p.z-6.2,z1:p.z+6.2,cx:p.sx+p.dir*(10.5+p.depth*.72),cz:p.z}
})
// gli edifici dove si entra davvero, scavati nei palazzi (dati in rooms.js); chi ha uno slot prende il posto del vecchio chiosco
for(const r of ROOMS)if(r.slot==null)places.push(placeOf(r,D));else places[r.slot]=placeOf(r,D)
// Chioschi e distributori per strada: si usano a piedi. a = verso di chi serve
export const stands=[
 {kind:'cart',name:'Caffè del Porto',x:14.05,z:84,a:-Math.PI/2,skin:'male_adult_06'},{kind:'cart',name:'Panini di Gino',x:14.05,z:-34,a:-Math.PI/2,skin:'male_adult_04'},{kind:'cart',name:'Chiosco Tramonto',x:14.05,z:-228,a:-Math.PI/2,skin:'female_adult_03'},{kind:'cart',name:'Bibite del Molo',x:14.05,z:300,a:-Math.PI/2,skin:'female_adult_05'},
 ...[[-1,-1,30],[-2,1,-30],[-4,-1,150],[-5,1,-160],[-3,-1,-206],[0,-1,96]].map(([r,s,z])=>({kind:'vending',name:'Distributore',x:r*D+s*16.75,z,a:s>0?-Math.PI/2:Math.PI/2})),
 // sportelli automatici: quello sulla facciata della banca e uno per ogni Eni Café
 ...[[BANCA,BANCOMAT[2][0],BANCOMAT[2][1]+.1,'Bancomat Banca Nazionale'],...PLAZAS.map(p=>[p,31,CAFE.z+.1,'Bancomat Eni'])].map(([p,X,Z,name])=>{const [x,z]=place(p,X,Z);return {kind:'atm',name,x,z,a:p.dir>0?-Math.PI/2:Math.PI/2}})
]
// punti d'azione all'aperto dei locali: tavolini, lettini, panchine, bordo piscina (room.aperto). `casa` = numero del locale
const aperti=places.flatMap((p,i)=>{const L=p.room?.aperto?.map(q=>({...q,casa:i}));return L?.length?[{p:{...p,room:{...p.room,spots:L}},x:p.sx+p.dir*62,z:p.z}]:[]})
/** il punto d'azione all'aperto più vicino, o null */
export const spotAperto=s=>{for(const o of aperti){const R=o.p.room.vasto?88:75;if(Math.abs(s.x-o.x)<R&&Math.abs(s.z-o.z)<R){const q=spotNear(o.p,s);if(q)return q}}return null}
/** punto d'azione davanti al giocatore: dentro una stanza, all'aperto o a un chiosco per strada; altrimenti null */
export const spotHere=s=>{
 if(!s.parked)return null
 if(s.offerta)return {act:'incarico',label:'Parla con '+s.offerta.name+' · «'+s.offerta.title+'»',x:s.x,z:s.z}
 if(s.inside>=0)return spotNear(places[s.inside],s)
 {const f=puntoFurgone(s);if(f)return f}
   const g=pompaVicina(s);if(g)return {act:'pompa',label:'Fai benzina',g}
 {const b=postoCamion(s)||spotAperto(s)||postoRuota(s)||postoTreno(s)||postoGiostra(s)||postoFunivia(s)||postoKart(s)||postoMetro(s)||postoNave(s)||postoArena(s)||postoVenditore(s);if(b)return b}
 {const b=FUORI.find(q=>Math.hypot(q.x-s.x,q.z-s.z)<1.3);if(b)return b}
 const q=stands.find(q=>Math.hypot(q.x-s.x,q.z-s.z)<(q.kind==='atm'?1.7:2.3));return q?.kind==='atm'?{act:'atm',label:'Usa il bancomat',stand:q}:q?{act:'store',desk:q.kind,label:q.kind==='cart'?'Mangia da '+q.name:'Distributore',stand:q}:null
}

// Benzinai: piazzola sulla corsia esterna con le pompe sul bordo strada (segnati sulla mappa)
export const stations=[...PLAZAS.map(p=>{const [x,z]=place(p,CANOPY.x,CANOPY.z);return {...p,x,z,plaza:p}}),{sx:-1000,dir:1,z:-60,x:-992.2}]
export function nearStation(s){return s.parked?-1:stations.findIndex(t=>t.plaza?atPump(t.plaza,s.x,s.z):Math.abs(s.x-t.x)<4&&Math.abs(s.z-t.z)<7.5)}

export const pedQuotes=[
 'Che tramonto su Riva Nova! Occhio alle pattuglie sul Lungomare.',
 'Bella quella tuta 07! Da Riva Motors è arrivata la nuova serie V12.',
 'Se hai le stelle addosso, entra al Garage 73 o nei locali per seminarli!',
 'I gettoni dorati ricaricano tutto il nitro in un colpo solo.',
 'Al Passo del Sole serve derapare stretto per battere il record.',
 'Il Club Aurora a Borgo Alto rende benissimo ogni novanta secondi!'
]

/** negli edifici con gli angoli tondi il rettangolo da solo non basta */
const tondo=(p,x,z)=>{const r=p.room?.tondo;if(!r)return true;const a=Math.max(0,p.x0+r-x,x-p.x1+r),b=Math.max(0,p.z0+r-z,z-p.z1+r);return a*a+b*b<=r*r}
export function insideShop(x,z){
 return places.findIndex(p=>x>=p.x0&&x<=p.x1&&z>=p.z0&&z<=p.z1&&tondo(p,x,z))
}

export function footAllowed(x,z){
 return onJetty(x,z)||suPorto(x,z)||suTerrazza(x,z)||suMolo(x,z)||suBanchina(x,z)||suBaia(x,z,.3)||guado(x,z)||z>5*D+10&&suScalo(x,z,.3)||z<-6*D-10&&!!sulPonte(x,z)||(x<-7*D-12?open(x,z,-3)||Math.hypot(x-LAKE.x,z-LAKE.z)<LAKE.r+3:oltre(x,z)<=2.5)
}

export const jobs=[
 {name:'Caffè espresso',reward:1150,seconds:65,path:[[-D,-D],[-D-6,-D-31]]},
 {name:'Pezzi di ricambio',reward:1850,seconds:92,path:[[0,-D],[-2*D,-D],[-3*D,-D],[-3*D-6,43]]},
 {name:'Notte al club',reward:2850,seconds:125,path:[[0,-2*D],[-4*D,-2*D],[-6*D,-2*D],[-6*D,153]]},
 {name:'Vino per il borgo',reward:3300,seconds:140,path:[[-7*D,0],[-1000,60],[-1230,VILLAGE.z]]},
 {name:'Cena al belvedere',reward:4600,seconds:175,path:[[-7*D,0],[-1290,-20],[VIEW.x+16,VIEW.z-16]]}
]
export const fresh=()=>({credits:3000,owned:[0],chosen:0,shops:[],coins:[],jobs:0,income:0,bank:0,armor:false,arms:freshArms(),story:0,fit:0,outfit:0,outfits:[0],food:[],watches:[],jewels:[]})
export const cr=n=>Math.floor(n).toLocaleString('it-IT')+' CR'
export function nearest(sim){
 const inside=insideShop(sim.x,sim.z)
 if(inside>=0)return inside
 return places.findIndex(p=>(!p.room||p.drive&&!sim.parked)&&(Math.hypot(p.x-sim.x,p.z-sim.z)<10.5||Math.hypot(p.cx-sim.x,p.cz-sim.z)<8.5))
}
export function nearestPed(sim){
 if(!sim.parked||!sim.peds)return null
 let best=3.4,hit=null
 for(const p of sim.peds){
  const d=Math.hypot(p.x-sim.x,p.z-sim.z)
  if(d<best){best=d;hit=p}
 }
 return hit
}
export function navpoint(s){
 if(s.job){
  const [x,z]=jobs[s.job.id].path[s.job.node]
  return {x,z,name:'Consegna',dist:Math.hypot(x-s.x,z-s.z)}
 }
 const go=s.goal||s.pin;if(go)return {...go,dist:Math.hypot(go.x-s.x,go.z-s.z)}
 if(s.destination!=null){
  const p=places[s.destination]
  return {...p,dist:Math.hypot(p.x-s.x,p.z-s.z)}
 }
}
export function transaction(data,what,i){
 if(what==='car'){
  const car=models[i]
  if(!data.owned.includes(i)){
   if(data.credits<car.price)return false
   data.credits-=car.price;data.owned.push(i)
  }
  data.chosen=i;return true
 }
 const p=places[i]
 if(!p?.cost||data.shops.includes(i)||data.credits<p.cost)return false
 data.credits-=p.cost;data.shops.push(i)
 return true
}
export function progress(s,dt,data,store){
 if(data.coins.length!==s.collected.size){
  data.coins=[...s.collected];data.credits+=350;store()
  s.tell(data.coins.length===stops.length?'TUTTI I GETTONI!  +350 CR':'GETTONE  +350 CR')
 }
 if(data.shops.length){
  data.income+=dt
  if(data.income>=90){
   const n=data.shops.reduce((a,i)=>a+places[i].rent,0)
   data.credits+=n;data.income=0;store();s.tell('RENDITA  +'+cr(n))
  }
 }
 const target=navpoint(s)
 if(s.job){
  const conf=jobs[s.job.id]
  s.job.time-=dt
  if(s.job.time<=0){s.job=null;s.tell('TEMPO SCADUTO');s.fx('crash')}
  else if(target.dist<11){
   if(++s.job.node===conf.path.length){
    s.job=null;data.jobs++;data.credits+=conf.reward;store()
    s.tell('CONSEGNA  +'+cr(conf.reward),3);s.fx('finish')
   }else{s.tell('TAPPA RAGGIUNTA');s.fx('lap')}
  }
 }else if(target&&!s.goal&&target.dist<10){if(s.pin)s.pin=null;else s.destination=null;s.tell(target.name)}
}
export function interact(s){
 if(s.parked){
  {const v=daChiudere(s);if(v){if(!s.act)chiudi(s,v);return}}
  const own=Math.hypot(s.x-s.parked.x,s.z-s.parked.z),t=stealable(s),q=boardable(s)
  if(s.nuoto){
   if(q?.ride.type==='boat'){if(noleggio(s,q)){s.nuoto=null;board(s,q)}}else if(s.vtype==='boat'&&own<4.6){s.nuoto=null;Object.assign(s,s.parked);s.parked=null;s.jump=0;s.walk=0;s.inside=-1;s.tell('AL TIMONE')}else if(!esciDallAcqua(s))s.tell('NUOTA FINO AL BORDO',1.4)
   return
  }
  if(s.spare&&Math.hypot(s.x-s.spare.x,s.z-s.spare.z)<Math.min(own,5.2)){swapBack(s);s.fx('click');return}
  // un'auto di lusso chiusa: prima si forza la serratura
  if(q&&own>1.6&&q.ride.famosa&&!q.ride.preso){if(s.act)return;const l=latoLibero(q);scassina(s,q,l,()=>{if(!s.parked||!s.fleet.includes(q))return;const d={t:0,dur:9,in:true,fx:s.x,fz:s.z,fa:s.a,lato:l};board(s,q);s.doorAnim=d});return}
  if(q&&own>1.6&&!noleggio(s,q))return
  if(q&&own>1.6){const d=q.ride.type==='moto'?saddle(s,true):q.ride.type?null:{t:0,dur:9,in:true,fx:s.x,fz:s.z,fa:s.a,lato:latoLibero(q)};board(s,q);s.doorAnim=d;return}
  if(t&&own>3.4){steal(s,t);return}
  if(own>5.2){s.tell('AVVICINATI A UN VEICOLO FERMO');return}
  if(s.carHp<=0){s.tell('VEICOLO FUORI USO · ATTENDI IL CARRO ATTREZZI O CHIAMALO DAL TELEFONO',2.8);return}
  if(s.burn>0){s.tell('STA PER ESPLODERE · ALLONTANATI!',1.6);return}
  // animazione salita: il pilota va al posto guida e scavalca la portiera (spider senza tetto)
  s.doorAnim=s.vtype==='car'?{t:0,dur:9,in:true,fx:s.x,fz:s.z,fa:s.a,lato:latoLibero(s.parked)}:s.vtype==='moto'?saddle(s,true):null
  Object.assign(s,s.parked);s.parked=null;s.jump=0;s.walk=0;s.inside=-1;s.tell('AL VOLANTE')
 }else{
  if(Math.abs(s.v)>4){s.tell('FERMATI PER SCENDERE');return}
  const off=s.vtype==='car'?null:stepOff(s,footAllowed)
  if(s.vtype==='boat'&&!off){
   const l=s.body.hw+.75,p={x:s.x,z:s.z,a:s.a,v:0,turn:0,vx:0,boost:false,drift:false};for(const k of [1,-1])if(dallaBarca(s,p.x+Math.cos(p.a)*l*k,p.z+Math.sin(p.a)*l*k)){s.parked=p;s.a=p.a+k*Math.PI/2;s.look=p.a;s.tilt=0;s.heldJump=true;s.v=s.turn=s.vx=0;s.boost=s.drift=false;s.tell('IN ACQUA');return}
   s.tell('ACCOSTA AL PONTILE PER SCENDERE',2);return
  }
  s.parked={x:s.x,z:s.z,a:s.a,v:0,turn:0,vx:0,boost:false,drift:false}
  s.look=s.a;s.tilt=0;s.heldJump=false
  const from=s.vtype==='moto'?saddle(s,false):null;let lato=-1
  if(off)Object.assign(s,off);else for(const side of [-1,1]){
   const C=s.ride?.camion,lx=C?s.body.hw+.66:1.52,lz=C?1.12-s.body.hl:.74,x=s.x+side*Math.cos(s.a)*lx-Math.sin(s.a)*lz,z=s.z+side*Math.sin(s.a)*lx+Math.cos(s.a)*lz
   if(footAllowed(x,z)&&ray(s.x,s.z,side*Math.cos(s.a),side*Math.sin(s.a),2.2)>2.1){s.x=x;s.z=z;lato=side;break}
  }
  s.v=0;s.turn=0;s.vx=0;s.boost=false;s.drift=false;s.walk=0;s.jump=0;s.up=0
  if(from){const p=s.parked;from.lato=(s.x-p.x)*Math.cos(p.a)+(s.z-p.z)*Math.sin(p.a)>0?1:-1}
  s.doorAnim=from||(off?null:{t:0,dur:9,in:false,fx:s.x,fz:s.z,fa:s.a,lato:s.ride?.camion?-1:lato})
  s.tell('A PIEDI')
 }
}
/** salire o scendere dalla sella: la gamba scavalca, niente salti di posizione */
/** lato da cui si può aprire lo sportello: di norma la guida, il passeggero se la guida è contro un muro */
const latoLibero=p=>{for(const l of [-1,1])if(footAllowed(p.x+l*Math.cos(p.a)*1.5-Math.sin(p.a)*.7,p.z+l*Math.sin(p.a)*1.5+Math.cos(p.a)*.7)&&ray(p.x,p.z,l*Math.cos(p.a),l*Math.sin(p.a),2.1)>2)return l;return -1}
const saddle=(s,up)=>({t:0,dur:9,in:up,bike:true,lock:true,fx:s.x,fz:s.z,fa:s.a})
/** gira lo sguardo: vale sempre, anche durante un gesto, una salita in auto o una caduta */
export function sguardo(s,dt,i){
 const fine=v=>s.aiming?Math.sign(v)*(Math.abs(v)*.35+Math.abs(v)**3*.65):v,slow=s.aiming?.62*(s.grip??1):1,a=(s.look??s.a)+((i.steer||0)*2.7+fine(i.pan||0)*3.3*slow)*dt
 s.look=mod(a+Math.PI,2*Math.PI)-Math.PI
 s.tilt=clamp((s.tilt||0)+fine(i.pitch||0)*dt*1.95*slow,-1.15,1.3)
}
/** i soli comandi della visuale: il corpo è occupato, gli occhi no */
export const occhi=i=>({pan:i.pan,pitch:i.pitch})
export function walking(s,dt,i){
 const wrap=a=>mod(a+Math.PI,2*Math.PI)-Math.PI
 const side=i.side||0,forward=i.forward||((+i.gas||0)-(+i.brake||0))
 const length=Math.min(1,Math.hypot(side,forward))
 // mirando lo stick è più dolce vicino al centro: piccole correzioni precise, giri veloci solo a fondo corsa
 sguardo(s,dt,i)
 const yaw=s.look+Math.atan2(side,forward)
 if(length||i.steer)s.a=wrap(s.a+wrap(yaw-s.a)*(1-Math.exp(-dt*(i.boost?9:11))))
 // passo con l'inerzia di una persona: parte e si ferma in due appoggi, non di scatto
 const top=s.aiming?AIM.slow:(s.raise||0)>.3&&!i.boost?AIM.rush:i.boost?7.4*(s.fit||1):2.05,q=s.jump?null:scala(s.x,s.z,piede.y??ground(s.x,s.z))
 // sulle scale un gradino per piede: circa due e mezzo al secondo, cinque di corsa
 const passo=(q?top+(Math.min(top,q.run*(i.boost?5:2.6))-top)*q.w:top)*(1-.62*(s.guado||0))
 const wx=Math.sin(yaw)*length*passo-(s.mx||0),wz=-Math.cos(yaw)*length*passo-(s.mz||0),wl=Math.hypot(wx,wz)||1,step=Math.min(wl,(length?i.boost?15:17:22)*dt)
 s.mx=(s.mx||0)+wx/wl*step;s.mz=(s.mz||0)+wz/wl*step
 const oldX=s.x,oldZ=s.z
 const x=s.x+s.mx*dt,z=s.z+s.mz*dt
 if(footAllowed(x,s.z))s.x=x;else s.mx=0
 if(footAllowed(s.x,z))s.z=z;else s.mz=0
 // con l'arma in pugno il corpo resta rivolto dove miri
 if(s.armed>0&&((s.raise||0)>.15||!length))s.a=wrap(s.a+wrap((s.aimA??s.look)-s.a)*(1-Math.exp(-dt*14)))
 s.inside=insideShop(s.x,s.z)
 s.walk=Math.hypot(s.x-oldX,s.z-oldZ)/dt
 // da che parte cammina rispetto a dove guarda: serve ai passi di lato e all'indietro
 s.strafe=s.armed>0&&s.walk>.3?wrap(Math.atan2(s.mx,-s.mz)-s.a):0
 if(i.drift&&!s.jump&&!s.heldJump){s.up=5.1;s.fx('focus')}
 s.heldJump=i.drift;s.up-=dt*12;s.jump=clamp(s.jump+s.up*dt,0,1.4)
 if(!s.jump)s.up=0
}
