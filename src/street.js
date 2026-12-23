// Arredo urbano: cosa c'è sui marciapiedi e dove. Solo dati, uguali per grafica (furniture.js) e collisioni (solid.js).
import {D,XL,N,S} from './free.js'
import {places,stands} from './town.js'
import {gateway,PLAZAS,CAFE,place} from './distributori.js'
let list=null
/** [{m,x,z,a,hw,hl}]: modello, posto, angolo e ingombro (senza hw non ferma nessuno) */
export function street(){
 if(list)return list
 const o=list=[],free=(x,z,r)=>!gateway(x,z)&&!stands.some(q=>Math.hypot(q.x-x,q.z-z)<r)&&!places.some(p=>Math.abs(z-p.z)<(p.room?2.6:8)&&Math.abs(x-p.sx-p.dir*14)<4)
 const cross=z=>Math.abs(z-Math.round(z/D)*D)<19
 // panchine del lungomare rivolte al mare e lampioni antichi
 for(let z=N+22,i=0;z<S;z+=15.5,i++){if(cross(z)||!free(14.1,z,5))continue;if(i%2)o.push({m:'bench',x:14.05,z,a:Math.PI/2,hw:.32,hl:.95});else o.push({m:'street_lamp_01',x:14.35,z,a:0,hw:.14,hl:.14})}
 // panchine contro i palazzi e tombini
 for(let r=0;r>=-7;r--)for(let z=N;z<S;z+=D){
  for(const s of [-1,1]){if(r===0&&s>0||r===-7&&s<0)continue;for(const k of [49,86]){const x=r*D+s*16.6;if(free(x,z+k,6)&&!places.some(p=>p.sx===r*D&&p.dir===s&&Math.abs(p.z-z-k)<11))o.push({m:'bench',x,z:z+k,a:-s*Math.PI/2,hw:.32,hl:.95})}}
  // totem pubblicitari sul bordo del marciapiede, un isolato sì e uno no
  for(const s of [-1,1]){const i=Math.round(z/D),x=r*D+s*13.75,Z=z+61.5;if((r*3+i*2+s+90)%3===0&&!(r===0&&s>0||r===-7&&s<0)&&free(x,Z,6)&&!PLAZAS.some(p=>Math.abs(p.u-x)<63&&Math.abs(p.z-Z)<63))o.push({m:'mupi',x,z:Z,a:0,hw:.7,hl:.16})}
  o.push({m:'water_manhole_cover',x:r*D+3.4,z:z+38,a:0,y:-.045},{m:'water_manhole_cover',x:r*D-8.6,z:z+81,a:1,y:-.045})
 }
 // tavolini e lavagna fuori dai locali
 for(const p of places)if(p.room&&/bar|pizz|gelat|burger/i.test(p.name)){
  for(const w of [-7.4,-4.9,4.9,7.4])o.push({m:'outdoor_table_chair_set_01',x:p.sx+p.dir*15.8,z:p.z+w,a:0,hw:.4,hl:.85})
  o.push({m:'standing_chalkboard_01',x:p.sx+p.dir*15.4,z:p.z+2.6,a:p.dir>0?-Math.PI/2:Math.PI/2,hw:.35,hl:.42})
 }
 // tavolini davanti al bar delle stazioni
 for(const p of PLAZAS)for(const X of [13.4,16,24.4,27]){const [x,z]=place(p,X,CAFE.z+1.5);o.push({m:'outdoor_table_chair_set_01',x,z,a:p.dir*Math.PI/2,hw:.85,hl:.4})}
 for(const q of stands)if(q.kind!=='atm')o.push(q.kind==='cart'?{m:'coffeecart_01',x:q.x,z:q.z,a:-Math.PI/2,hw:.5,hl:1.05,cart:q}:{m:'distributore',x:q.x,z:q.z,a:q.a>0?-Math.PI/2:Math.PI/2,hw:.45,hl:.5})
 return o
}
