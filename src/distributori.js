// Stazioni di servizio: dove sono, come sono disposte e cosa è solido. Solo dati e conti: la grafica è in stazione.js.
// Coordinate locali: X lungo la strada, Z verso la strada, origine al centro dell'isolato (o della piazzola in campagna).
import {OFFICINA,PRONTA} from './officine.js'
import {MONACO} from './concessionario.js'
import {CASINO} from './casino.js'
import {RIVIERA} from './motosalone.js'
import {CHIESA} from './chiesa.js'
import {BANCA} from './banca.js'
import {KFC} from './pollo.js'
import {GRIGLIA} from './griglia.js'
import {FITNESS} from './fitness.js'
import {MERCATO} from './mercato.js'
import {OSPEDALE} from './ospedale.js'
import {CASA} from './casa.js'
import {SCALO} from './aeroporto.js'
import {LOTTI} from './luoghinuovi.js'
const D=124
/** le stazioni grandi occupano un isolato intero: road/dir come per i negozi, z = centro dell'isolato */
export const PLAZAS=[{road:0,dir:-1,z:-310},{road:-2,dir:-1,z:62},{road:-5,dir:1,z:-62}].map(p=>({...p,sx:p.road*D,u:p.road*D+p.dir*D/2}))
export const HALFP=44.4,CANOPY={x:-6,z:14,w:34,d:18.4,y:5.3},GATES=[[-33,-15],[15,33]]
export const ISLANDS=[[-14.5,18.6],[2.5,18.6],[-14.5,9.4],[2.5,9.4]],COLUMN=.31
export const TOTEM=[-37.5,38.5],WASH={x:-20,z:-21,w:7.4,d:15},CAFE={x:20,z:-14,annex:[35.1,11.6]},CHARGE=[33,38]
export const LAMPS=[[-26,34],[8,36],[38,12],[-38,-6],[6,-34],[36,-34]]
/** punto locale -> città */
export const place=(p,X,Z)=>[p.u-p.dir*Z,p.z+p.dir*X]
/** punto di città -> locale */
export const local=(p,x,z)=>[(z-p.z)*p.dir,(p.u-x)*p.dir]
/** la stazione che occupa l'isolato di centro (u,v) */
/** tutti gli isolati aperti: distributori e officina */
export const LOTS=[...PLAZAS,...(PRONTA?[OFFICINA]:[]),MONACO,CASINO,RIVIERA,CHIESA,BANCA,KFC,GRIGLIA,FITNESS,MERCATO,OSPEDALE,CASA,SCALO,...LOTTI]
export const plazaAt=(u,v)=>LOTS.find(p=>Math.abs(p.u-u)<1&&Math.abs(p.z-v)<1)
/** vero sul marciapiede davanti agli accessi: lì niente palme, pali o panchine */
export const gateway=(x,z)=>LOTS.some(p=>{const [X,Z]=local(p,x,z);return Z>43&&Z<52&&(p.gates||GATES).some(([a,b])=>X>a-1&&X<b+1)})
/** auto sotto la pensilina, abbastanza vicina a una pompa */
export const atPump=(p,x,z)=>{const [X,Z]=local(p,x,z);return Math.abs(X-CANOPY.x)<CANOPY.w/2&&Math.abs(Z-CANOPY.z)<CANOPY.d/2&&ISLANDS.some(([a,b])=>Math.abs(X-a)<5&&Math.abs(Z-b)<4.4)}
/** auto dentro il tunnel di lavaggio */
export const inWash=(x,z)=>PLAZAS.findIndex(p=>{const [X,Z]=local(p,x,z);return Math.abs(X-WASH.x)<2.6&&Math.abs(Z-WASH.z)<WASH.d/2})
/** ostacoli di una stazione: chiama add(X,Z,mezzaX,mezzaZ[,chi]) in coordinate locali */
export function plazaSolids(add){
 for(const [x,z] of ISLANDS){add(x,z,3.35,.78);for(const s of [-1,1])for(const e of [-.62,.62])add(x+s*3.9,z+e,.11,.11)}
 add(...TOTEM,1.45,.35)
 // autolavaggio: due pareti, si attraversa
 for(const s of [-1,1])add(WASH.x+s*(WASH.w/2-.2),WASH.z,.3,WASH.d/2)
 // bar: per le auto è un blocco unico, a piedi i muri li fa la stanza
 add(CAFE.x,CAFE.z-6.2,9.8,6.5,'car');add(CAFE.annex[0],CAFE.z-6.2,CAFE.annex[1]/2,6.4);for(const s of [-1,1])add(CAFE.x+s*9.6,CAFE.z-6.2,.2,6.4,'foot');add(CAFE.x,CAFE.z-12.5,9.8,.2,'foot')
 for(const x of CHARGE){add(x,CAFE.z+1.3,.45,.3);for(const s of [-.8,.8])add(x+s,CAFE.z+2.1,.1,.1)}
 // aria e acqua, cestini, aiuola davanti e recinzione sul fondo e di lato
 add(-38,-22,.7,2.6);add(-41.5,30,.12,12);add(0,-43.6,43,.18);for(const s of [-1,1])add(s*43.8,s<0?-13:-6,.18,s<0?30:37)
 for(const [x,z] of LAMPS)add(x,z,.14,.14)
}
