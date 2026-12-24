// Sirene bitonali dell'ambulanza e dei pompieri, sintetizzate: si sentono da lontano, a piedi e in auto, e calano di tono quando si allontanano.
import {lampeggio} from './movimenti/emergenza.js'
let N=null
function crea(c,uscita){
 return ['ambulanza','pompieri'].map((tipo,i)=>{
  const g=c.createGain(),f=c.createBiquadFilter(),o=c.createOscillator(),q=c.createOscillator(),p=c.createGain();g.gain.value=0;f.type='bandpass';f.frequency.value=i?760:980;f.Q.value=.55
  o.type='sawtooth';q.type='square';p.gain.value=.3;o.connect(f);q.connect(p);p.connect(f);f.connect(g);g.connect(uscita);o.start();q.start();return {g,o,q,tipo,d:null}
 })
}
/** ogni immagine: volume secondo la distanza, tono secondo quanto in fretta si avvicina (effetto Doppler) */
export function sirene(suoni,s,dt,zitto){
 const c=suoni.context;if(!c||!suoni.uscita||!s?.soccorsi)return
 if(!N){if(!s.soccorsi.some(u=>u.active&&u.sirena))return;N=crea(c,suoni.uscita)}
 const t=c.currentTime
 for(const v of N){
  const u=s.soccorsi.find(q=>q.tipo===v.tipo),on=!zitto&&u.active&&u.sirena,d=on?Math.hypot(u.x-s.x,u.z-s.z):999
  v.g.gain.setTargetAtTime(on?Math.max(0,1-d/230)**2*.15*(s.inside>=0?.3:1):0,t,.09);if(!on){v.d=null;continue}
  const vel=v.d==null||!(dt>0)?0:Math.max(-40,Math.min(40,(d-v.d)/dt));v.d=d;v.w=(v.w||0)+(vel-(v.w||0))*.08
  const hz=lampeggio(t,v.tipo).sirena*343/(343+v.w);v.o.frequency.setTargetAtTime(hz,t,.012);v.q.frequency.setTargetAtTime(hz*2.003,t,.012)
 }
}
