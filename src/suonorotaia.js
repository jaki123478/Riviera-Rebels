// Rumore del treno della Linea del Lago, tutto sintetizzato: motori elettrici che salgono di tono, rotolio, giunti delle rotaie, freno, avviso delle porte e aria compressa.
import {treno,LINEA,TRENO} from './trenino.js'
let N=null
function crea(c,uscita){
 const n=c.sampleRate*2,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let p=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;p=p*.9+w*.1;d[i]=p*2.4+w*.06}
 const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;s.loop=true;f.type='lowpass';f.frequency.value=260;g.gain.value=0;s.connect(f);f.connect(g);g.connect(uscita);s.start()
 const m=c.createGain(),o=[1,2.02,3.01].map((k,i)=>{const q=c.createOscillator(),a=c.createGain();q.type=i?'sine':'triangle';a.gain.value=[.5,.3,.16][i];q.connect(a);a.connect(m);q.start();return [q,k]});m.gain.value=0;m.connect(uscita)
 return {f,g,m,o,b,passo:0,porte:0,avviso:0}
}
const colpo=(c,uscita,freq,dura,vol,tipo='sine',quando=0)=>{const q=c.createOscillator(),a=c.createGain(),t=c.currentTime+quando;q.type=tipo;q.frequency.value=freq;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(vol,t+.012);a.gain.exponentialRampToValueAtTime(.0001,t+dura);q.connect(a);a.connect(uscita);q.start(t);q.stop(t+dura+.02)}
const soffio=(c,uscita,freq,dura,vol)=>{const s=c.createBufferSource(),f=c.createBiquadFilter(),a=c.createGain(),t=c.currentTime;s.buffer=N.b;f.type='bandpass';f.frequency.value=freq;f.Q.value=.8;a.gain.setValueAtTime(vol,t);a.gain.exponentialRampToValueAtTime(.0001,t+dura);s.connect(f);f.connect(a);a.connect(uscita);s.start(t,Math.random());s.stop(t+dura)}
/** ogni immagine: quanto è forte dipende da dove si trova chi gioca (a bordo, in banchina, sotto il viadotto) */
export function suonoRotaia(suoni,s,dt,zitto){
 const c=suoni.context;if(!c||!suoni.uscita||!s)return
 const io=!!treno.chi&&s.act===treno.chi,dx=Math.abs(s.x-LINEA.x),dz=Math.max(0,Math.abs(s.z-treno.z)-TRENO.mezzo),d=io?0:Math.hypot(dx,dz),muto=zitto||d>170||s.inside>=0
 if(!N){if(muto)return;N=crea(c,suoni.uscita)}
 const t=c.currentTime,v=Math.abs(treno.v),forza=muto?0:io?.62:Math.max(0,1-d/170)**2,k=v/20
 N.g.gain.setTargetAtTime(forza*Math.min(1,k*1.3)*.6,t,.1);N.f.frequency.setTargetAtTime((io?170:240)+k*(io?380:900),t,.1)
 N.m.gain.setTargetAtTime(v>.15?forza*(.05+.05*(1-k)):0,t,.09);for(const [q,m] of N.o)q.frequency.setTargetAtTime((90+v*31)*m,t,.05)
 // giunti: due colpi vicini ogni 25 metri di rotaia
 const g=Math.floor(treno.z/12.5);if(g!==N.passo){N.passo=g;if(v>2&&forza>.03){colpo(c,suoni.uscita,96,.09,forza*.3);colpo(c,suoni.uscita,82,.1,forza*.26,'sine',Math.min(.25,2.3/v))}}
 // porte: due note di avviso, poi l'aria
 const a=treno.porte;if(forza>.04){if(a>.02&&N.porte<=.02){soffio(c,suoni.uscita,2600,.5,forza*.5);colpo(c,suoni.uscita,880,.4,forza*.09);colpo(c,suoni.uscita,1175,.5,forza*.09,'sine',.18)}
  if(a<.98&&N.porte>=.98)for(let i=0;i<4;i++)colpo(c,suoni.uscita,1320,.11,forza*.08,'square',i*.19);if(a<=.02&&N.porte>.02)soffio(c,suoni.uscita,900,.35,forza*.7)}
 N.porte=a
}
