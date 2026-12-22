// Arma in pugno: bassa a due mani, si alza quando miri o spari, rinculo che sale e rientra. Solo logica.
import {ARMS} from './arms.js'
import {clamp} from './race.js'
export const AIM={
 up:.2,upLong:.28,   // secondi per portare l'arma all'occhio
 down:.42,           // secondi per riabbassarla
 hold:1.7,           // quanto resta alta dopo l'ultimo colpo
 climb:.022,         // quanto sale la visuale a ogni colpo, radianti per unità di rinculo
 sway:.004,          // scarto di lato a ogni colpo
 hip:1.9,            // dispersione sparando senza mirare
 slow:1.55,rush:2.3  // velocità a piedi: mentre miri, e con l'arma alta senza mirare
}
/** Un passo: i = comandi (aim, boost, forward, side). Aggiorna s.raise (0 bassa, 1 all'occhio) */
export function tick(s,dt,i){
 s.hot=Math.max(0,(s.hot||0)-dt);s.bloom=Math.max(0,(s.bloom||0)-dt*.17)
 const free=s.parked&&!s.phone&&!(s.dead>0)&&!s.doorAnim?.lock&&!s.act
 if(!free){s.raise=0;s.pull=0;s.aiming=false;return}
 if(i.aim&&s.armed<=0&&s.inside<0){s.draw();s.hot=0}
 if(i.aim&&s.armed>0)s.armed=Math.max(s.armed,4)
 const run=i.boost&&Math.hypot(i.side||0,i.forward||0)>.3&&!(s.pull>0)&&!i.aim
 s.aiming=!!i.aim&&s.armed>0
 const want=s.armed>0&&!(s.reloading>0)&&!run&&(s.aiming||s.hot>0||s.pull>0),t=want?(ARMS[s.arms.gun].long?AIM.upLong:AIM.up):AIM.down
 s.raise=clamp((s.raise||0)+(want?dt:-dt)/t,0,1)
 // il colpo chiesto con l'arma bassa parte appena la canna è in linea
 if(s.pull>0){s.pull-=dt;if(ready(s)){s.pull=0;s.fire()}}
 // la visuale rientra dopo il rinculo, ma non del tutto: tocca a te correggere
 if(s.climb>1e-4){const d=s.climb*(1-Math.exp(-dt*7));s.climb-=d;s.tilt=(s.tilt||0)+d*.8}
}
export const ready=s=>(s.raise||0)>.82
/** Precisione del prossimo colpo: peggiora camminando, a raffica e senza mirare */
// da fermo e mirando il primo colpo va dove guardi; le rose dei pallettoni restano larghe
export const spread=(s,w)=>w.spread*(s.aiming?w.pellets>1?.85:.22:AIM.hip)+Math.min(8,s.walk||0)*(s.aiming?.0032:.006)+(s.bloom||0)*(s.aiming?.7:1)
/** Contraccolpo di un colpo */
export function kick(s,w){
 const k=w.kick*(s.aiming?.8:1);s.climb=(s.climb||0)+k*AIM.climb;s.tilt=(s.tilt||0)-k*AIM.climb
 if(s.look!=null)s.look+=(Math.random()-.5)*2*AIM.sway*k
 s.bloom=Math.min(.05,(s.bloom||0)+w.kick*.006);s.hot=AIM.hold
}
