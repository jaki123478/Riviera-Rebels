// Oggetti fuori dai marciapiedi: spiaggia, porticciolo del ristorante, mare e parchi. Solo dati: street() li aggiunge se il disegno c'è. [modello,x,z,giro,quota,ingombro x,ingombro z]
import {riva,quotaBaia} from './baia.js'
import {PARCHI} from './villadati.js'
import {occupato} from './giostra.js'
const H=Math.PI/2
/** nel parco con il parco giochi quei due tavoli finirebbero sotto l'altalena */
const GIOCHI=[-310,-682]
/** boe che segnano la zona dei bagnanti: le fa galleggiare spiaggiamare.js */
export const BOE=Array.from({length:12},(_,i)=>({x:riva(-724+i*24)+38,z:-724+i*24}))
export function altrove(){
 const o=[],metti=(m,x,z,a,hw,hl,y=quotaBaia(x,z))=>o.push({m,x,z,a,y,...(hw?{hw,hl}:{})})
 // bagnini che guardano il largo, docce accanto alle passerelle, pedalò e canoe tirati in secco
 for(const z of [-680,-512])metti('torretta_bagnino',riva(z)-8,z,H,1.1,1.1)
 for(const z of [-664,-604,-544,-490])metti('doccia_spiaggia',24,z,H,.45,.45)
 for(const z of [-588,-584.6,-528,-524.6])metti('pedalo',riva(z)-4.4,z,H+.06*Math.sin(z),1.35,.85)
 for(const z of [-572,-570,-534])metti('canoa',riva(z)-4.6,z,.1,.45,2.3)
 for(const z of [-676,-592,-508])metti('salvagente',23.2,z,-H,.25,.25)
 // bitte sul bordo della banchina
 for(const z of [-446,-438,-430,-422,-414,-406])metti('bitta',61.2,z,H,.2,.2,.28)
 // tavoli da picnic e giochi sui prati liberi dei quattro parchi
 for(const [u,v] of PARCHI){for(const [x,z,a] of [...(occupato(u,v)||u===GIOCHI[0]&&v===GIOCHI[1]?[]:[[13.4,7.6,.2],[19,6.2,-.35]]),[-26,-37,.1],[26,37,1.3],[-36,26,.7]])metti('tavolo_picnic',u+x,v+z,a,1,1,.34);metti('altalena',u+24.6,v-37,0,1.6,.9,.34);metti('scivolo',u+30.2,v-36.4,0,.6,1.7,.34)}
 return o
}
