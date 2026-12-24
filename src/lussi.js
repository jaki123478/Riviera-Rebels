// Le supercar ferme davanti ad alberghi, villa, spiaggia, ospedale e negozi: si possono scassinare e portare via. Solo dati.
// Finché nessuno le tocca le disegna il loro luogo (blocco leggero); appena si muovono diventano un veicolo vero.
import {VESPER} from './vesper.js'
import {CROISETTE,PRINCIPE,SOSTEC,SOSTEP} from './grandihotel.js'
import {RISTORO,SOSTER} from './baia.js'
import {CASA,SOSTE as CASE} from './casa.js'
import {FITNESS,SOSTE as PALESTRA} from './fitness.js'
import {GRIGLIA,SOSTE as GRILL} from './griglia.js'
import {MERCATO,SOSTE as SPESA} from './mercato.js'
import {OSPEDALE,SOSTE as CURE} from './ospedale.js'
import {MASSAGGI,SOSTEM} from './massaggi.js'
import {BUD,SOSTEB} from './bud.js'
import {DISCO,SOSTED} from './disco.js'
/** davanti a Maison Vesper: [modello, colore, X, Z, giro in gradi] */
export const SOSTEV=[['sian',0xf0b400,-24.6,21,-150],['aventador',0x2f9a2a,-19.6,14.6,-150],['gt3rs',0x9ea2a6,-2.4,16.6,160],['urus',0x17181a,-3.4,22.8,-120]]
const LUOGHI=()=>[[VESPER,SOSTEV],[CROISETTE,SOSTEC],[PRINCIPE,SOSTEP],[RISTORO,SOSTER],[CASA,CASE],[FITNESS,PALESTRA],[GRIGLIA,GRILL],[MERCATO,SPESA],[OSPEDALE,CURE],[MASSAGGI,SOSTEM],[BUD,SOSTEB],[DISCO,SOSTED]]
const via=new Set(),mesh={}
/** il luogo consegna il modello fermo di una sua auto */
export const ferma=(kind,i,root)=>{(mesh[kind+i]??=[]).push(root);root.visible=!via.has(kind+i)}
export const mossa=k=>via.has(k)
/** l'auto ha lasciato il suo posto: il modello fermo sparisce, da qui in poi c'è quello vero */
export const sposta=k=>{via.add(k);for(const r of mesh[k]||[])r.visible=false}
/** tutte le auto di nuovo al loro posto, in coordinate del mondo; famosa = costruttore del mezzo */
export function lusso(famosa){
 via.clear();for(const l of Object.values(mesh))for(const r of l)r.visible=true
 return LUOGHI().flatMap(([p,L])=>L.map(([k,c,X,Z,g],i)=>{const ride=famosa(k,c,p.kind+i);return ride&&{ride,x:p.u-p.dir*Z,z:p.z+p.dir*X,a:p.dir*Math.PI/2-g*Math.PI/180,x0:p.u-p.dir*Z,z0:p.z+p.dir*X,hp:100,posa:p.kind+i}}).filter(Boolean))
}
