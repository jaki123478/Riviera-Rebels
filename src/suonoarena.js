// Suoni dell'arena, sintetizzati: ruote sul cemento, schiocco del salto, atterraggio, tubo che stride, caduta; al teatro lira, spade sugli scudi e applausi.
import {ARENA,TEA,SPETTACOLO,teatro,dalLotto} from './arena.js'
let N=null
const SCALA=[220,246.9,261.6,293.7,329.6,349.2,392,440,493.9,523.3],MELODIA=[0,4,7,6,4,2,3,4,1,0,2,4,7,9,8,7,4,5,3,2,1,4,2,0]
function crea(c,uscita){
 const n=c.sampleRate*2,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1
 const canale=(tipo,f0,q=.8)=>{const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;s.loop=true;f.type=tipo;f.frequency.value=f0;f.Q.value=q;g.gain.value=0;s.connect(f);f.connect(g);g.connect(uscita);s.start(0,Math.random());return {f,g,s}}
 return {b,ruote:canale('bandpass',900),tubo:canale('bandpass',3100,3),nota:0,batti:0,clang:0}
}
const colpo=(c,out,b,f,q,dur,v,tipo='bandpass')=>{const s=c.createBufferSource(),k=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime;s.buffer=b;k.type=tipo;k.frequency.value=f;k.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(k);k.connect(g);g.connect(out);s.start(t,Math.random()*1.5,dur+.02)}
const tono=(c,out,f,dur,v,tipo='triangle',f1=f)=>{const o=c.createOscillator(),g=c.createGain(),t=c.currentTime;o.type=tipo;o.frequency.setValueAtTime(f,t);if(f1!==f)o.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0006,t+dur);o.connect(g);g.connect(out);o.start(t);o.stop(t+dur+.02)}
/** suono di un fatto dello skate */
export function suonoSkate(suoni,k,p){
 const c=suoni?.context,o=suoni?.uscita;if(!c||!o)return;N??=crea(c,o)
 if(k==='salto'){colpo(c,o,N.b,1900,1.2,.07,.5);tono(c,o,210,.09,.22,'square',90)}
 else if(k==='atterra'){colpo(c,o,N.b,700,.8,.12,.55);tono(c,o,120,.12,.3,'sine',60);colpo(c,o,N.b,2600,2,.05,.2)}
 else if(k==='aggancio'){tono(c,o,1240,.35,.12,'triangle');tono(c,o,1873,.25,.07,'sine')}
 else if(k==='caduta'){colpo(c,o,N.b,420,.6,.35,.7,'lowpass');colpo(c,o,N.b,1500,1,.12,.3)}
 else if(k==='urto')colpo(c,o,N.b,520,1,.12,.4)
}
/** ogni immagine */
export function suonoArena(suoni,s,dt,zitto){
 const c=suoni.context,o=suoni.uscita;if(!c||!o||!s)return
 const d=Math.hypot(s.x-ARENA.u,s.z-ARENA.z);if(!N){if(zitto||d>90)return;N=crea(c,o)}
 const t=c.currentTime,p=s.act?.skate&&!zitto?s.act.p:null,v=p?Math.abs(p.v):0;N.ruote.g.gain.setTargetAtTime(p&&!p.aria&&!p.binario&&!p.giu?Math.min(.34,v*.055):0,t,.04);N.ruote.f.frequency.setTargetAtTime(520+v*170,t,.05);N.tubo.g.gain.setTargetAtTime(p?.binario?.2:0,t,.02)
 if(zitto||d>90)return
 const [tx,tz]=dalLotto(TEA[0],TEA[1]+4),k=Math.max(0,1-Math.hypot(s.x-tx,s.z-tz)/62)**1.5,U=teatro.t%SPETTACOLO.dura;if(k<.02)return
 const lira=U<46||U>105&&U<119,duello=U>49&&U<104,applausi=U>44&&U<48||U>104&&U<108||U>116&&U<124
 if(lira&&(N.batti-=dt)<0){const i=N.nota++;N.batti=i%8===7?.9:i%3?.36:.5;const f=SCALA[MELODIA[i%MELODIA.length]];tono(c,o,f,1.5,k*.075);tono(c,o,f*2.003,.7,k*.022,'sine');if(i%4===0)tono(c,o,f/2,1.9,k*.05)}
 if(duello&&(N.clang-=dt)<0){N.clang=2.2;N.dopo=.95}if(N.dopo>0&&(N.dopo-=dt)<=0&&duello){for(const [f,a] of [[1870,.09],[2790,.055],[4130,.03]])tono(c,o,f*(1+Math.random()*.03),.4,k*a,'sine');colpo(c,o,N.b,900,1,.09,k*.35)}
 if(applausi)for(let i=0;i<3;i++)if(Math.random()<dt*22)colpo(c,o,N.b,1100+Math.random()*900,1.4,.035,k*(.1+Math.random()*.12))
}
