// Auto famose parcheggiate in giro per la mappa: dove sono, quanto valgono e come diventano un mezzo da guidare.
// Solo dati e logica: il modello 3D lo mette render.js. Moto e barche ferme sono in rides.js.
import {models} from './town.js'
import {startFleet,fromLook} from './rides.js'
import {STRADA,nomeDi} from './strada.js'
import {FLEET} from './crash.js'
import {clamp} from './race.js'
import {lusso} from './lussi.js'
import {PILE} from './furgone.js'
import {MOTRICI,motrice,camionFermi} from './camion.js'
const D=124,PI=Math.PI
/** nome vero, mezza larghezza, mezza lunghezza (m), massa (kg) */
const SCHEDE={
 miata:['Mazda MX-5',.84,1.98,1000],p930:['Porsche 911 Turbo',.89,2.15,1300],m3gtr:['BMW M3 GTR',.94,2.27,1350],sc300:['Lexus SC 300',.9,2.43,1600],
 delta:['Lancia Delta HF Integrale',.88,1.95,1250],r34:['Nissan Skyline GT-R',.9,2.3,1560],rx7:['Mazda RX-7',.88,2.15,1280],nsx:['Honda NSX',.91,2.21,1370],
 testarossa:['Ferrari Testarossa',.99,2.25,1510],s14:['Nissan Silvia',.87,2.25,1250],urus:['Lamborghini Urus',1.01,2.55,2200],xj220:['Jaguar XJ220',1,2.46,1470],
 gallardo:['Lamborghini Gallardo',.95,2.15,1430],gtr:['Nissan GT-R',.95,2.33,1750],sian:['Lamborghini Sián',1.02,2.49,1600],gt500:['Ford Mustang Shelby GT500',.96,2.4,1900],
 gt3rs:['Porsche 911 GT3 RS',.95,2.28,1450],fastback:['Ford Mustang Fastback',.92,2.32,1450],aventador:['Lamborghini Aventador',1.01,2.39,1600],agera:['Koenigsegg Agera',1,2.15,1400],
 laferrari:['Ferrari LaFerrari',1,2.35,1450],huayra:['Pagani Huayra',1.02,2.3,1350],jesko:['Koenigsegg Jesko',1.01,2.3,1420],f812:['Ferrari 812 Superfast',.98,2.33,1630],
 pista:['Ferrari 488 Pista',.99,2.3,1385],chiron:['Bugatti Chiron',1.02,2.27,1995],p1:['McLaren P1',.97,2.29,1450]
}
for(const [k,q] of Object.entries(STRADA)){const [w,l,m]=q.mis;SCHEDE[k]=[q.nome,w/2,l/2,m]}
// queste tre hanno la livrea disegnata sul modello: niente vernice
const LIVREA=new Set(['agera','m3gtr','fastback',...Object.keys(STRADA).filter(k=>STRADA[k].tinta===false)])
const nota=k=>models.find(m=>m.kind===k&&!m.type)||(STRADA[k]&&{price:STRADA[k].prezzo,accel:STRADA[k].sport?1.25:.95,max:STRADA[k].sport?72:54,turn:STRADA[k].sport?1.08:.93})
/** un'auto famosa da guidare: colore = vernice (0xrrggbb), id la distingue da un'altra uguale */
export function famosa(kind,colore,id){
 const m=nota(kind),q=SCHEDE[kind];if(!m||!q)return null
 return {kind,look:kind+'@'+(colore|0).toString(16)+'#'+id,name:q[0],famosa:true,colore:LIVREA.has(kind)?null:colore|0,fleet:true,size:{hw:q[1],hl:q[2],m:q[3]},spec:{accel:m.accel,max:m.max,turn:m.turn}}
}
/** qualsiasi veicolo che può stare fermo in giro, dal tipo e dalla sigla (anche arrivata dalla rete); null se non esiste */
/** auto del traffico numero id, da guidare; null se quel modello non gira in città */
export function comune(kind,id){
 const f=FLEET.find(f=>f[0]===kind);if(!f)return null
 const [,w,l,m]=f,sport=STRADA[kind]?!!STRADA[kind].sport:/porsche|mustang|m3e30|e36|dodge|audir8/.test(kind)
 return {kind,look:id,name:nomeDi(kind),size:{hw:w/2,hl:l/2,m},spec:{accel:sport?1.1:clamp(1250/m,.6,.95),max:sport?66:/sprinter|ducato/.test(kind)?44:52,turn:sport?1.05:.92}}
}
export function veicolo(kind,look=''){
 const s=String(look).slice(0,40),q=/(?:^|\/)[a-z0-9]+@([0-9a-f]{1,6})#(.+)$/.exec(s)
 if(MOTRICI[kind])return motrice(kind,q?parseInt(q[1],16):null,q?q[2]:'x')
 const n=/(?:^|\/)(\d{1,5})$/.exec(s),c=n&&comune(kind,+n[1]);if(c)return {...c,fleet:true}
 return SCHEDE[kind]&&(q||!STRADA[kind])?famosa(kind,q?parseInt(q[1],16):0xb01016,q?q[2]:s||'x'):fromLook(kind,s)
}
/** quanto paga Rocco un veicolo rubato e consegnato a Garage 73 */
export function valore(s){
 const r=s.ride;if(!r||r.type==='boat')return 0
 const m=nota(r.kind),base=m?m.price*.14:240+(r.size?.m||1000)*.22
 return Math.round(base*(.35+.65*(s.carHp??100)/100)/10)*10
}
// [modello, colore, x, z, direzione]: sul lato giusto della strada, davanti a posti dove una così ci sta
const POSTI=[
 ['f812',0xb80f16,-10.9,462,PI],['pista',0xf2c100,10.9,392,0],['huayra',0x9aa3ad,10.9,-292,0],['testarossa',0xc4121a,10.9,-126,0],
 ['chiron',0x12326e,-6*D-10.9,206,PI],['gallardo',0xff8a00,-3*D-10.9,-28,PI],['laferrari',0xc20d14,-2*D-10.9,148,PI],['p1',0xff7a10,-D-10.9,-338,PI],
 ['urus',0x1b1d21,-2*D-10.9,456,PI],['gt500',0x1f49a8,-3*D-10.9,92,PI],['gt3rs',0x2f8f4e,-4*D-10.9,-158,PI],['delta',0xb3161b,-4*D-10.9,214,PI],
 ['r34',0x2a5fd0,-2*D-10.9,-92,PI],['nsx',0xc9ccd1,-D-10.9,320,PI],['p930',0x30343a,-1262,156.6,PI/2],['miata',0x1e6b52,10.9,300,0],
 ['enzo',0xc20d14,-5*D-10.9,-214,PI],['countach',0xe9ebee,-D-10.9,-150,PI],['lp400',0xd8a51e,-3*D-10.9,330,PI],['sl300',0xb9bec6,-4*D-10.9,92,PI],['stratos',0,-5*D-10.9,92,PI],
 ['giulia',0,-3*D+10.9,-176,0],['ghost',0x1a1f2b,-2*D-10.9,-216,PI],['granturismo',0x16305e,-6*D-10.9,-92,PI],['c8',0xf2c100,-D-10.9,92,PI],['m4cs',0x2f8f4e,-5*D-10.9,330,PI],['rs6',0x7d8288,-6*D-10.9,330,PI]
]
// furgoni dei corrieri, col portellone da aprire: [modello, colore o numero, x, z, direzione]
export const FURGONI_FERMI=[['ducato',0xf1f1ec,10.9,-96,0],['sprinter',7003,-D-10.9,26,PI],['ducato',0xd8a51e,-3*D-10.9,204,PI],['sprinter',7004,-5*D-10.9,-28,PI]]
const furgone=([k,c,x,z,a],i)=>({ride:k==='sprinter'?{kind:k,look:c,name:'Mercedes Sprinter',fleet:true,size:{hw:.99,hl:2.95,m:2300},spec:{accel:.6,max:44,turn:.92}}:famosa(k,c,'f'+i),x,z,a,hp:100})
// i pacchi aspettano sul marciapiede, dietro al furgone e dal lato dei palazzi
for(const [,,x,z,a] of FURGONI_FERMI){const l=Math.cos(a),f=Math.cos(a);for(const [u,w] of [[2.5,3.3],[2.55,4.1]])PILE.push([x+l*u,z+f*w,a])}
/** tutto quello che è fermo in città quando si comincia: moto, barche e auto famose */
export const parcheggio=()=>[...startFleet(),...FURGONI_FERMI.map(furgone),...POSTI.map(([k,c,x,z,a],i)=>({ride:famosa(k,c,i),x,z,a,hp:100})),...lusso(famosa),...camionFermi()]
/** antifurto: suona per qualche secondo dopo che hai portato via un'auto famosa */
export function antifurto(s,dt){
 if(!(s.antifurto>0))return
 const k=Math.ceil(s.antifurto/1.55);s.antifurto-=dt;if(Math.ceil(s.antifurto/1.55)!==k&&s.antifurto>0)s.fx('alarm')
}
/** il veicolo consegnato resta a chi lo voleva: al suo posto ritrovi la tua auto */
export function rendi(s){
 const p=s.parked||s,mia=s.spare&&!s.spare.ride?s.spare:null,{x,z,a}=p
 s.ride=null;if(s.ownSpec)s.spec=s.ownSpec
 Object.assign(s,{x,z,a,v:0,vx:0,turn:0,spin:0,boost:false,drift:false,parked:null,doorAnim:null,burn:0,carHp:Math.max(40,mia?.hp??100),tyres:mia?.tyres??100,fuel:Math.max(20,mia?.fuel??80),bent:0,spare:null})
}
export const RICETTA=[-3*D-5,43]
/** sei fermo davanti a Garage 73 con un mezzo rubato: Rocco lo compra */
export const daVendere=s=>!s.parked&&s.ride&&!s.story&&Math.abs(s.v)<4&&Math.hypot(s.x-RICETTA[0],s.z-RICETTA[1])<11?valore(s):0
