// Suoni della Sala d'Armi, tutti sintetizzati: lame che si toccano, segnale dell'apparecchio, passi e affondi in pedana, colpi al bersaglio, applausi, brusio del pubblico e ventilazione della sala.
import {suoni as coda} from './assalti.js'
import {SCHERMA,S} from './scherma.js'
let N=null
const crea=(c,uscita)=>{const n=c.sampleRate*2,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1
 const giro=(tipo,f,q)=>{const s=c.createBufferSource(),k=c.createBiquadFilter(),g=c.createGain();s.buffer=b;s.loop=true;k.type=tipo;k.frequency.value=f;k.Q.value=q;g.gain.value=0;s.connect(k);k.connect(g);g.connect(uscita);s.start(0,Math.random());return g}
 return {b,aria:giro('lowpass',210,.4),voci:[giro('bandpass',420,1.6),giro('bandpass',980,2.2)]}}
const nota=(c,o,f,dura,vol,tipo='sine',q=0)=>{const s=c.createOscillator(),a=c.createGain(),t=c.currentTime+q;s.type=tipo;s.frequency.value=f;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(vol,t+.002);a.gain.exponentialRampToValueAtTime(.0001,t+dura);s.connect(a);a.connect(o);s.start(t);s.stop(t+dura+.02)}
const soffio=(c,o,f,Q,dura,vol,q=0,tipo='bandpass')=>{const s=c.createBufferSource(),k=c.createBiquadFilter(),a=c.createGain(),t=c.currentTime+q;s.buffer=N.b;k.type=tipo;k.frequency.value=f;k.Q.value=Q;a.gain.setValueAtTime(vol,t);a.gain.exponentialRampToValueAtTime(.0001,t+dura);s.connect(k);k.connect(a);a.connect(o);s.start(t,Math.random()*1.5);s.stop(t+dura)}
const FA={
 lama(c,o,v){const k=.92+Math.random()*.18;for(const [f,d,g] of [[2150,.34,.1],[3380,.26,.09],[4760,.18,.07],[6240,.12,.05],[8100,.07,.04]])nota(c,o,f*k,d,g*v);soffio(c,o,5200,1.2,.05,.35*v);if(Math.random()<.5)soffio(c,o,3600,3,.16,.12*v,.03)},
 tocco(c,o,v){soffio(c,o,300,.8,.07,.5*v);nota(c,o,1450*(.98+Math.random()*.04),.12,.04*v);nota(c,o,2300,.75,.05*v,'square',.03);nota(c,o,2310,.75,.05*v,'square',.03)},
 vuoto(c,o,v){soffio(c,o,1700,1.1,.17,.16*v)},
 passo(c,o,v){soffio(c,o,190,.9,.07,.5*v);if(Math.random()<.35)soffio(c,o,2500,9,.06,.09*v,.02)},
 affondo(c,o,v){soffio(c,o,1500,.9,.14,.12*v);soffio(c,o,150,.8,.13,.9*v,.16);nota(c,o,88,.13,.22*v,'sine',.16)},
 via(c,o,v){nota(c,o,880,.12,.06*v)},alt(c,o,v){nota(c,o,660,.2,.05*v)},
 applauso(c,o,v){for(let i=0;i<46;i++)soffio(c,o,1100+Math.random()*1300,1.4,.045,.16*v*(1-i/60),i*.038+Math.random()*.03)}}
/** ogni immagine: svuota la coda dei colpi e regola il fondo della sala */
export function suonoScherma(suoni,s,dt,zitto){
 const c=suoni.context,X=s?(s.x-SCHERMA.u):99,Z=s?(s.z-SCHERMA.z):99,dentro=!!s&&X>S.z0&&X<S.z1+1&&Math.abs(Z)<22.6
 if(!c||!suoni.uscita||zitto||!s||Math.hypot(X,Z)>60){coda.length=0;if(N&&c){N.aria.gain.setTargetAtTime(0,c.currentTime,.2);for(const g of N.voci)g.gain.setTargetAtTime(0,c.currentTime,.2)}return}
 N??=crea(c,suoni.uscita);const t=c.currentTime,k=dentro?1:.12
 N.aria.gain.setTargetAtTime(.05*k,t,.4);N.voci.forEach((g,i)=>g.gain.setTargetAtTime((.012+.009*Math.sin(s.time*(1.7+i)+i*2)*Math.sin(s.time*.63))*k,t,.15))
 for(const q of coda.splice(0,8)){const [n,v]=Array.isArray(q)?q:[q,1];if(v*k>.04)FA[n]?.(c,suoni.uscita,v*k*.8)}coda.length=0
}
