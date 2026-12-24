// Prati e aiuole basse dei piazzali: hanno solo un cordolo, quindi a piedi ci si sale sopra (una ventina di centimetri) e soltanto le auto ci sbattono. Tronchi e cespugli li mette hills.js.
import {LOTS,place} from './distributori.js'
import {AIUOLE as casa} from './casa.js'
import {AIUOLE as ospedale} from './ospedale.js'
import {AIUOLE as mercato} from './mercato.js'
import {AIUOLE as griglia} from './griglia.js'
import {AIUOLE as fitness} from './fitness.js'
const TUTTE={casa,ospedale,mercato,griglia,fitness}
/** quanto sta più in alto la terra rispetto al piazzale, e in quanti metri ci si sale */
export const ALTO=.17,BORDO=.3
let campi=null
const calcola=()=>LOTS.filter(p=>TUTTE[p.kind]).map(p=>({u:p.u,z:p.z,letti:TUTTE[p.kind].map(([X,Z,w,d])=>{const [x,z]=place(p,X,Z);return {x,z,hw:d/2,hl:w/2}})}))
/** i lotti con le aiuole basse: letti {x,z,hw,hl} in metri di città */
export const prati=()=>campi||=calcola()
/** altezza della terra sopra il piazzale in un punto di città, 0 fuori dalle aiuole */
export function terriccio(x,z){
 for(const c of prati()){if(Math.abs(x-c.u)>46||Math.abs(z-c.z)>46)continue
  for(const q of c.letti){const d=Math.min(q.hw-Math.abs(x-q.x),q.hl-Math.abs(z-q.z));if(d>0)return Math.min(1,d/BORDO)*ALTO}
  return 0}
 return 0
}
