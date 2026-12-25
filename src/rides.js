// Moto e barche: dati, dove si trovano, come ci si sale e come va una barca. Solo logica, niente grafica (vedi rideshop.js).
import {sposta} from './lussi.js'
import {clamp,mix} from './race.js'
import {ray} from './solid.js'
import {guado} from './baia.js'
import {PEDALO,NOLEGGIO,NORD,pescaggio} from './spiaggia.js'
import {POSTIKART} from './kartodromo.js'
/** pontile in legno sul lungomare: da qui si sale sulle barche */
export const JETTY={x0:15,x1:50,z:122,hw:1.7}
export const onJetty=(x,z)=>x>14.2&&x<JETTY.x1-.3&&Math.abs(z-JETTY.z)<JETTY.hw-.25
/** dove può andare una barca: tutto il golfo davanti alla città */
export const GULF={x0:22.4,x1:420,z0:-395,z1:740}
// tipo, misure, massa e guida; rider = posto di chi guida [x, y del bacino, z], eye = occhi in prima persona
export const RIDES={
 nc:{name:'Vento 750',type:'moto',size:{hw:.36,hl:1.1,m:300},spec:{accel:1.5,max:68,turn:1.16},rider:[0,.86,.22],eye:[0,1.5,-.12]},
 classica:{name:'Bisonte 900',type:'moto',size:{hw:.38,hl:1.1,m:320},spec:{accel:1.3,max:60,turn:1.06},rider:[0,.86,.24],eye:[0,1.5,-.1]},
 vespa:{name:'Vespa',type:'moto',size:{hw:.36,hl:.89,m:200},spec:{accel:.72,max:27,turn:1.3},rider:[0,.84,.22],eye:[0,1.45,-.1]},
 mt09:{name:'Yamaha MT-09',type:'moto',size:{hw:.4,hl:1.05,m:290},spec:{accel:1.62,max:74,turn:1.2},rider:[0,.86,.18],eye:[0,1.5,.08],grip:[.305,1.125,-.185],peg:[.19,.41,.35]},
 m1000:{name:'BMW M 1000 RR',type:'moto',size:{hw:.4,hl:1.05,m:280},spec:{accel:1.66,max:92,turn:1.12},lean:.62,rider:[0,.88,.36],eye:[0,1.38,-.02],grip:[.29,.985,-.285],peg:[.19,.43,.37]},
 xdiavel:{name:'Ducati XDiavel S',type:'moto',size:{hw:.42,hl:1.12,m:320},spec:{accel:1.6,max:70,turn:1.06},rider:[0,.8,.31],eye:[0,1.42,.3],grip:[.41,1.062,-.19],peg:[.24,.3,-.05]},
 roadking:{name:'Harley-Davidson Road King',type:'moto',size:{hw:.44,hl:1.22,m:450},spec:{accel:1.16,max:52,turn:.94},rider:[0,.74,.27],eye:[0,1.42,.24],grip:[.37,1.075,-.3],peg:[.27,.27,-.18]},
 hdfxt:{name:'Harley-Davidson Seventy-Two',type:'moto',size:{hw:.42,hl:1.2,m:390},spec:{accel:1.2,max:54,turn:.97},rider:[0,.76,.3],eye:[0,1.43,.28],grip:[.33,1.185,-.15],peg:[.25,.35,-.33]},
 fatboy:{name:'Harley-Davidson Fat Boy',type:'moto',size:{hw:.44,hl:1.2,m:400},spec:{accel:1.2,max:54,turn:.96},rider:[0,.73,.28],eye:[0,1.4,.26],grip:[.42,1.04,-.19],peg:[.26,.28,-.3]},
 cb750:{name:'Honda CB 750 F',type:'moto',size:{hw:.38,hl:1.1,m:310},spec:{accel:1.32,max:57,turn:1.1},rider:[0,.92,.2],eye:[0,1.55,.18],grip:[.33,1.085,-.32],peg:[.25,.35,.13]},
 supersport:{name:'Ducati SuperSport S',type:'moto',size:{hw:.38,hl:1.04,m:290},spec:{accel:1.56,max:72,turn:1.17},lean:.4,rider:[0,.87,.28],eye:[0,1.42,.16],grip:[.325,.94,-.385],peg:[.21,.42,.26]},
 gsxr:{name:'Suzuki GSX-R 750',type:'moto',size:{hw:.38,hl:1.02,m:280},spec:{accel:1.62,max:80,turn:1.17},lean:.58,rider:[0,.86,.32],eye:[0,1.36,.18],grip:[.3,.85,-.36],peg:[.21,.45,.24]},
 panigale:{name:'Ducati Panigale V4',type:'moto',size:{hw:.37,hl:1.05,m:275},spec:{accel:1.73,max:91,turn:1.17},lean:.62,rider:[0,.86,.32],eye:[0,1.35,.16],grip:[.3,.85,-.44],peg:[.21,.45,.28]},
 r3:{name:'Yamaha YZF-R3',type:'moto',size:{hw:.36,hl:1.04,m:250},spec:{accel:1.4,max:58,turn:1.26},lean:.42,rider:[0,.83,.29],eye:[0,1.38,.16],grip:[.3,.955,-.345],peg:[.21,.42,.24]},
 desmo:{name:'Ducati Desmosedici GP',type:'moto',size:{hw:.38,hl:1.05,m:250},spec:{accel:1.86,max:100,turn:1.2},lean:.7,rider:[0,.87,.22],eye:[0,1.28,.02],grip:[.3,.765,-.555],peg:[.2,.45,.27]},
 monster:{name:'Ducati Monster 1100',type:'moto',size:{hw:.4,hl:1.04,m:280},spec:{accel:1.5,max:66,turn:1.22},lean:.2,rider:[0,.82,.28],eye:[0,1.46,.2],grip:[.34,.985,-.36],peg:[.21,.38,.28]},
 africa:{name:'Honda Africa Twin',type:'moto',size:{hw:.5,hl:1.16,m:360},spec:{accel:1.42,max:62,turn:1.12},rider:[0,.91,.24],eye:[0,1.58,.18],grip:[.35,1.19,-.24],peg:[.25,.42,.14]},
 h2r:{name:'Kawasaki Ninja H2R',type:'moto',size:{hw:.4,hl:1.04,m:290},spec:{accel:1.92,max:108,turn:1.12},lean:.6,rider:[0,.87,.27],eye:[0,1.36,.12],grip:[.32,.815,-.475],peg:[.21,.44,.25]},
 motoscafo:{name:'Motoscafo Marea',type:'boat',size:{hw:1.13,hl:4.9,m:3200},spec:{accel:1,max:31,turn:.8},rider:[.42,1.42,1.25],amico:[-.42,1.42,1.25],eye:[.42,2.1,1.05],sink:.52},
 classico:{name:'Dolcevita 26',type:'boat',size:{hw:1.12,hl:3.75,m:1900},spec:{accel:.92,max:26,turn:.95},rider:[-.43,1.16,.2],amico:[.43,1.16,.2],eye:[-.43,1.93,.02],sink:.36},
 gommone:{name:'Gommone Libeccio',type:'boat',size:{hw:1.22,hl:2.5,m:700},spec:{accel:1.3,max:29,turn:1.25},rider:[.18,.87,.78],amico:[-.42,.87,.95],eye:[.18,1.66,.55],sink:.26},
 acqua:{name:'Moto d\'acqua',type:'boat',size:{hw:.6,hl:1.6,m:450},spec:{accel:1.45,max:27,turn:1.5},rider:[0,.86,.35],eye:[0,1.55,.1],sink:.3},
 pedalo:{name:'Pedalò',type:'boat',size:{hw:1.08,hl:1.84,m:210},spec:{accel:.23,max:3.4,turn:2.6,retro:1.3,freno:.22,muscoli:1},rider:[.348,.8,.67],amico:[-.348,.8,.67],eye:[.348,1.62,.5],sink:.17}
 ,kart:{name:'Kart 125',type:'kart',size:{hw:.68,hl:.92,m:165},spec:{accel:.62,max:32,turn:1.5,grip:1.28,brake:.52,retro:6,armour:9,kart:1},rider:[0,.24,.3],eye:[0,.86,.16]}
 ,monopattino:{name:'Monopattino Elettrico',type:'moto',size:{hw:.26,hl:.62,m:22},spec:{accel:.95,max:7.6,turn:1.75,muscoli:1,noPatente:1},rider:[0,1.02,.08],eye:[0,1.68,-.08]}
}
/** barche in cui ci si siede al volante, con un posto accanto */
export const siede=k=>!!RIDES[k]?.amico
let count=0
/** un veicolo da guidare di quel tipo; id lo distingue dagli altri uguali */
export const rideFor=(kind,id=kind+'-'+count++)=>({kind,look:id,size:RIDES[kind].size,spec:RIDES[kind].spec,type:RIDES[kind].type,fleet:true})
/** veicolo da un nome arrivato dalla rete, o null se non esiste */
export const fromLook=(kind,look)=>RIDES[kind]?rideFor(kind,String(look).slice(0,40)):null
const PLACES=[['vespa',10.9,61,0],['nc',-10.9,84,Math.PI],['classica',-134.9,-141,Math.PI],['vespa',-382.8,58,Math.PI],['nc',-733,170,0],['classica',-1218,154.4,Math.PI/2],['mt09',-10.9,30,Math.PI],['m1000',-134.9,60,Math.PI],['mt09',-382.8,-150,Math.PI],
 ['motoscafo',29.5,JETTY.z+JETTY.hw+1.35,Math.PI/2],['acqua',31,JETTY.z-JETTY.hw-.85,Math.PI/2],['classico',43,JETTY.z+JETTY.hw+1.38,Math.PI/2],['gommone',42.5,JETTY.z-JETTY.hw-1.45,Math.PI/2],
 ...PEDALO.map(q=>['pedalo',q.x,q.z,q.a]),...POSTIKART.map(q=>['kart',q.x,q.z,q.a]),
 // moto vere parcheggiate in città: si possono prendere
 ['monopattino',10.9,12,0],['monopattino',-248,-518,Math.PI],['monopattino',-382.8,-196,Math.PI],['monopattino',10.9,105,0],
 ['monopattino',-10.9,-60,Math.PI],['monopattino',-134.9,12,Math.PI],['monopattino',-258.9,-120,Math.PI],['monopattino',10.9,-150,0],
 ['monopattino',-134.9,-250,Math.PI],['monopattino',-382.8,10,Math.PI],['monopattino',-506.9,-120,Math.PI],['monopattino',10.9,240,0],
 ['r3',10.9,180,0],['cb750',-134.9,205,Math.PI],['fatboy',-258.9,-20,Math.PI],['monster',-382.8,180,Math.PI],['africa',-10.9,-182,Math.PI],['hdfxt',-134.9,-300,Math.PI],['gsxr',10.9,-68,0],['xdiavel',-258.9,305,Math.PI],['supersport',-506.9,60,Math.PI],['roadking',-10.9,305,Math.PI]]
/** moto parcheggiate in giro e barche ormeggiate */
export const startFleet=()=>PLACES.map(([k,x,z,a],i)=>({ride:rideFor(k,k+'#'+i),x,z,a,hp:100}))
const gap=(s,q)=>{const w=q.ride.size,f=Math.abs((s.x-q.x)*Math.sin(q.a)-(s.z-q.z)*Math.cos(q.a)),r=Math.abs((s.x-q.x)*Math.cos(q.a)+(s.z-q.z)*Math.sin(q.a));return Math.hypot(Math.max(0,f-w.hl),Math.max(0,r-w.hw))}
/** moto o barca a portata di mano */
export function boardable(s){
 if(!s.parked||s.inside>=0)return null
 let b=null,bd=2.6
 for(const q of s.fleet||[]){const d=gap(s,q);if(d<bd){bd=d;b=q}}
 // la barca da cui sei sceso viene prima di quella ormeggiata accanto
 if(b&&s.vtype==='boat'&&s.body&&gap(s,{ride:{size:s.body},...s.parked})<=bd)return null
 return b
}
/** quello che stai usando torna fermo dov'è, e il veicolo di prima resta in giro */
export function leaveBehind(s){
 const q=s.spare,ora={...s.parked,ride:s.ride||null,hp:s.carHp,tyres:s.tyres,fuel:s.fuel??100,bent:s.bent}
 const lascia=o=>s.fleet.push({ride:o.ride,x:o.x,z:o.z,a:o.a,hp:o.hp,fuel:o.fuel})
 // la tua auto non si perde mai: se è già in giro, resta in strada quella rubata
 if(q&&!q.ride&&s.ride){s.fleet=s.fleet.filter(o=>o.ride.fleet||Math.hypot(o.x-s.x,o.z-s.z)<300);lascia(ora)}
 else{if(q?.ride?.fleet)lascia(q);s.spare=ora}
 s.tyres=100;s.bent=0;s.ownSpec??=s.spec
}
/** pedalò e kart si pagano una volta sola: falso se i soldi non bastano */
export const PROVAKART=30
export const noleggio=(s,q)=>{const k=q.ride.kind,kart=k==='kart';return !kart&&k!=='pedalo'||!!q.ride.preso||!s.spendi||s.spendi(kart?PROVAKART:NOLEGGIO,kart?'Noleggio kart':'Noleggio pedalò')}
export function board(s,q){
 if(q.ride.type==='boat')s.guado=0
 if(q.posa)sposta(q.posa);leaveBehind(s);s.fleet=s.fleet.filter(o=>o!==q)
 s.ride=q.ride;s.spec=q.ride.spec;s.carHp=q.hp??100;s.fuel=q.fuel??55+Math.abs(Math.round(q.x*7+q.z*3))%45;s.burn=0;s.doorAnim=null
 Object.assign(s,{x:q.x,z:q.z,a:q.a,v:0,vx:0,turn:0,spin:0,boost:false,drift:false,parked:null,jump:0,walk:0,inside:-1,armed:0,talk:null})
 s.tell((q.ride.name||RIDES[q.ride.kind]?.name||'Al volante').toUpperCase(),q.ride.famosa?2.6:1.6)
 // la prima volta è un furto; dopo è il mezzo con cui giri
 if(!q.ride.preso){q.ride.preso=true;if(!q.ride.spec?.noPatente){if(q.ride.type==='moto'||q.ride.famosa)q.ride.rubata=s.time+.01;if(q.ride.type==='moto')s.accuse(1,'FURTO DI MOTO');else if(q.ride.famosa){s.antifurto=9;q.ride.kind==='giulia'?s.accuse(2,'FURTO DI UN\'AUTO DEI CARABINIERI'):s.accuse(1,'FURTO D\'AUTO')}}}
}
/** punto dove mettere i piedi scendendo da una moto o da una barca; null se sei in mezzo al mare */
export function stepOff(s,walkable){
 if(s.vtype==='boat'){
  const x=clamp(s.x,JETTY.x0,JETTY.x1-.5),z=clamp(s.z,JETTY.z-JETTY.hw+.45,JETTY.z+JETTY.hw-.45)
  if(gap({x,z},{ride:{size:s.body},x:s.x,z:s.z,a:s.a})<2.4)return {x,z}
  // nell'acqua bassa della baia si scende e si torna a riva a piedi
  for(const k of [1,-1]){const l=s.body.hw+.55,u=s.x+Math.cos(s.a)*l*k,v=s.z+Math.sin(s.a)*l*k;if(guado(u,v)&&walkable(u,v))return {x:u,z:v}}
  return null
 }
 for(const side of [-1,1]){
  const x=s.x+side*Math.cos(s.a)*.95,z=s.z+side*Math.sin(s.a)*.95
  if(walkable(x,z)&&ray(s.x,s.z,side*Math.cos(s.a),side*Math.sin(s.a),1.4)>1.3)return {x,z}
 }
 return {x:s.x,z:s.z}
}
/** Barca: spinta dell'elica, scia laterale, virata che dipende dalla velocità; si ferma contro moli e barche */
export function sail(s,dt,{gas=0,brake=0,boost=false}){
 const p=s.spec||{},max=(p.max||28)*(boost?1.22:1)
 const push=brake?-(s.v>0?9:4)*(p.freno||1)*brake:gas?gas*8.5*(p.accel||1)*(boost?1.5:1)*Math.max(.12,1-Math.max(0,s.v)/max):0
 s.v+=push*dt;s.v-=s.v*(.1+Math.abs(s.v)*.0035)*dt*(gas?1:2.6)
 s.v=clamp(s.v,-(p.retro||5),max)
 const bite=clamp(Math.abs(s.v)/9,0,1)*Math.sign(s.v||1)+(gas?.18:0)
 s.a+=s.turn*bite*(p.turn||1)*.95/(1+Math.max(0,Math.abs(s.v)-12)*.018)*dt
 s.vx=mix(s.vx,-s.turn*s.v*.32,1-Math.exp(-dt*2.2))
 s.a+=(s.spin||0)*dt;s.spin=(s.spin||0)*Math.exp(-dt*2)
 const sn=Math.sin(s.a),cs=Math.cos(s.a),b={you:true,x:s.x,z:s.z,a:s.a,...s.body,vx:sn*s.v+cs*s.vx,vz:-cs*s.v+sn*s.vx,w:s.spin||0}
 b.x+=b.vx*dt;b.z+=b.vz*dt
 const hit=s.ram(b);s.x=b.x;s.z=b.z
 if(b.touched){s.v=b.vx*sn-b.vz*cs;s.vx=clamp(b.vx*cs+b.vz*sn,-8,8);s.spin=clamp(b.w,-2,2);s.wear(hit*.6);if(hit>2.5&&!s.shock){s.shock=clamp(hit/36,.12,.5);s.fx('crash')}}
 const z=clamp(s.z,NORD,GULF.z1),x=clamp(s.x,Math.max(GULF.x0,pescaggio(z,!!p.muscoli)),GULF.x1)
 if(x!==s.x||z!==s.z){s.x=x;s.z=z;s.v*=Math.exp(-dt*3);if(s.ttl<=0)s.tell(x>=GULF.x1?'MARE APERTO · TORNA VERSO LA COSTA':'FONDALE BASSO')}
}
