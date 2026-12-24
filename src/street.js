// Arredo urbano: cosa c'è sui marciapiedi e dove. Solo dati, uguali per grafica (furniture.js) e collisioni (solid.js).
import {D,XL,N,S} from './free.js'
import {places,stands} from './town.js'
import {gateway,PLAZAS,CAFE,place} from './distributori.js'
import {DISEGNI} from './pezzi/tutti.js'
import {POSTI} from './pezzi/posti.js'
import {altrove} from './altrove.js'
import {ingresso} from './lungomare.js'
let list=null
const free=(x,z,r)=>!gateway(x,z)&&!ingresso(x,z)&&!stands.some(q=>Math.hypot(q.x-x,q.z-z)<r)&&!places.some(p=>Math.abs(z-p.z)<(p.room?2.6:8)&&Math.abs(x-p.sx-p.dir*14)<4)
/** posti di un oggetto a mezzo isolato che non toccano niente di quello che c'è già in o */
export function fila(o,m,[k,bordo,ogni,scarto,hw,hl]){
 const F=[];for(let r=0;r>=-7;r--)for(let z=N;z<S;z+=D)for(const s of [-1,1]){
  if(r===0&&s>0||r===-7&&s<0||(r*5+Math.round(z/D)*3+s+90)%ogni!==scarto%ogni)continue
  const x=r*D+s*(bordo?13.45+hw:16.92-hw),Z=z+k;if(!free(x,Z,6)||places.some(p=>p.sx===r*D&&p.dir===s&&Math.abs(p.z-Z)<hl+(bordo?6:11))||PLAZAS.some(p=>Math.abs(p.u-x)<63&&Math.abs(p.z-Z)<63)||o.some(q=>q.hw&&Math.abs(q.x-x)<q.hw+hw+.9&&Math.abs(q.z-Z)<q.hl+hl+.9))continue
  F.push({m,x,z:Z,a:(bordo&&m!=='fermata_bus'?s:-s)*Math.PI/2,hw,hl})}
 return F
}
/** oggetti disegnati da Qwen, DeepSeek e GLM che sono pronti: gli altri non si mettono */
export const PEZZI=new Set(Object.keys(DISEGNI))
const PANCA=PEZZI.has('panchina')?'panchina':'bench'
/** [{m,x,z,a,hw,hl}]: modello, posto, angolo e ingombro (senza hw non ferma nessuno) */
export function street(){
 if(list)return list
 const o=list=[]
 const cross=z=>Math.abs(z-Math.round(z/D)*D)<19
 // panchine del lungomare rivolte al mare (i lampioni stanno sulla balaustra: lungomare.js)
 for(let z=N+22,i=0;z<S;z+=15.5,i++){if(cross(z)||!free(14.1,z,5))continue;if(i%2)o.push({m:PANCA,x:14.05,z,a:Math.PI/2,hw:.32,hl:.95})}
 // panchine contro i palazzi e tombini
 for(let r=0;r>=-7;r--)for(let z=N;z<S;z+=D){
  for(const s of [-1,1]){if(r===0&&s>0||r===-7&&s<0)continue;for(const k of [49,86]){const x=r*D+s*16.6;if(free(x,z+k,6)&&!places.some(p=>p.sx===r*D&&p.dir===s&&Math.abs(p.z-z-k)<11))o.push({m:PANCA,x,z:z+k,a:-s*Math.PI/2,hw:.32,hl:.95})}}
  // totem pubblicitari sul bordo del marciapiede, un isolato sì e uno no
  for(const s of [-1,1]){const i=Math.round(z/D),x=r*D+s*13.75,Z=z+61.5;if((r*3+i*2+s+90)%3===0&&!(r===0&&s>0||r===-7&&s<0)&&free(x,Z,6)&&!PLAZAS.some(p=>Math.abs(p.u-x)<63&&Math.abs(p.z-Z)<63))o.push({m:'mupi',x,z:Z,a:0,hw:.7,hl:.16})}
  o.push({m:'water_manhole_cover',x:r*D+3.4,z:z+38,a:0,y:-.045},{m:'water_manhole_cover',x:r*D-8.6,z:z+81,a:1,y:-.045})
 }
 // oggetti a mezzo isolato: ognuno ha il suo posto fisso e torna ogni tanti isolati. [posto lungo z, bordo strada o muro, ogni quanti, scarto, ingombro x, ingombro z]
 const FILA={cestini:[33.5,1,2,0,.3,.82],parchimetro:[44.5,1,1,0,.2,.2],rastrelliera_bici:[74,1,3,1,.36,1.52],colonnina_ricarica:[80,1,3,2,.26,.32],fontanella:[47.5,0,4,1,.36,.28],panchina:[92.5,0,1,0,.36,.95],fermata_bus:[95.4,1,4,3,.8,2.4],orologio_strada:[27,1,4,2,.24,.24],edicola:[70,0,6,2,1.2,1.5],chiosco_gelati:[36,0,6,5,.7,1.2],bici:[66,1,2,1,.3,.88],monopattino:[52,1,3,0,.2,.6],cabina_telefono:[84,0,4,2,.54,.54],pannello_mappa:[30,1,5,3,.12,.74],cassetta_posta:[78,0,3,2,.2,.26],idrante:[56.5,1,3,2,.24,.24]}
 for(const [m,p] of Object.entries({...FILA,...POSTI}))if(PEZZI.has(m))o.push(...fila(o,m,p))
 // paracarri con la catena davanti alle panchine del mare, dove finisce il parcheggio
 if(PEZZI.has('dissuasori_catena'))for(let z=N+40;z<S;z+=D)for(const k of [0,4.4]){if(!cross(z+k)&&free(13.3,z+k,5)&&!o.some(q=>q.hw&&Math.abs(q.x-13.3)<q.hw+.4&&Math.abs(q.z-z-k)<q.hl+2))o.push({m:'dissuasori_catena',x:13.3,z:z+k,a:Math.PI/2,hw:.17,hl:1.78})}
 // cannocchiali a gettone rivolti al mare
 if(PEZZI.has('telescopio'))for(let z=N+58;z<S;z+=D/2)if(!cross(z)&&free(14.5,z,5)&&!o.some(q=>q.hw&&Math.abs(q.x-14.5)<q.hw+.5&&Math.abs(q.z-z)<q.hl+.8))o.push({m:'telescopio',x:14.5,z,a:Math.PI/2,hw:.22,hl:.22})
 // tavolini e lavagna fuori dai locali
 for(const p of places)if(p.room&&p.type!=='bud'&&/bar|pizz|gelat|burger/i.test(p.name)){
  for(const w of [-7.4,-4.9,4.9,7.4])o.push({m:'outdoor_table_chair_set_01',x:p.sx+p.dir*15.8,z:p.z+w,a:0,hw:.4,hl:.85})
  o.push({m:'standing_chalkboard_01',x:p.sx+p.dir*15.4,z:p.z+2.6,a:p.dir>0?-Math.PI/2:Math.PI/2,hw:.35,hl:.42})
 }
 // tavolini davanti al bar delle stazioni
 for(const p of PLAZAS)for(const X of [13.4,16,24.4,27]){const [x,z]=place(p,X,CAFE.z+1.5);o.push({m:'outdoor_table_chair_set_01',x,z,a:p.dir*Math.PI/2,hw:.85,hl:.4})}
 for(const q of stands)if(q.kind!=='atm')o.push(q.kind==='cart'?{m:'coffeecart_01',x:q.x,z:q.z,a:-Math.PI/2,hw:.5,hl:1.05,cart:q}:{m:'distributore',x:q.x,z:q.z,a:q.a>0?-Math.PI/2:Math.PI/2,hw:.45,hl:.5})
 for(const q of altrove())if(PEZZI.has(q.m))o.push(q)
 return o
}
