// Suoni del traghetto, sintetizzati: motori diesel, acqua lungo lo scafo, sirena alla partenza e all'arrivo, catena della rampa, gabbiani.
import {nave} from './traghetto.js'
let N=null
function crea(c,uscita){
 const n=c.sampleRate*2,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let p=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;p=p*.93+w*.07;d[i]=p*3+w*.08}
 const canale=(tipo,f0)=>{const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;s.loop=true;f.type=tipo;f.frequency.value=f0;g.gain.value=0;s.connect(f);f.connect(g);g.connect(uscita);s.start(0,Math.random());return {f,g}}
 const g=c.createGain(),f=c.createBiquadFilter();g.gain.value=0;f.type='lowpass';f.frequency.value=150;f.connect(g);g.connect(uscita);const osc=[31,46.5,62.3].map((h,i)=>{const o=c.createOscillator(),a=c.createGain();o.type=i?'triangle':'sawtooth';o.frequency.value=h;a.gain.value=[.5,.4,.22][i];o.connect(a);a.connect(f);o.start();return [o,h]})
 return {acqua:canale('bandpass',620),motore:{g,osc},catena:canale('bandpass',2300),ferma:-2,sir:0,grido:3}
}
/** nota grave della sirena: due canne leggermente stonate */
function sirena(c,uscita,forza,dur){const t=c.currentTime,g=c.createGain(),f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=720;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(forza,t+.18);g.gain.setValueAtTime(forza,t+dur-.3);g.gain.linearRampToValueAtTime(0,t+dur);f.connect(g);g.connect(uscita);for(const h of [98,147.4,196.6]){const o=c.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(h*.94,t);o.frequency.linearRampToValueAtTime(h,t+.25);const a=c.createGain();a.gain.value=h<100?.5:.28;o.connect(a);a.connect(f);o.start(t);o.stop(t+dur+.05)}}
function gabbiano(c,uscita,forza){const n=2+Math.floor(Math.random()*3);for(let i=0;i<n;i++){const t=c.currentTime+i*.34,o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(980,t);o.frequency.linearRampToValueAtTime(1500,t+.07);o.frequency.exponentialRampToValueAtTime(820,t+.27);f.type='bandpass';f.frequency.value=1700;f.Q.value=2.4;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(forza,t+.05);g.gain.linearRampToValueAtTime(0,t+.28);o.connect(f);f.connect(g);g.connect(uscita);o.start(t);o.stop(t+.3)}}
/** ogni immagine */
export function suonoTraghetto(suoni,s,dt,zitto){
 const c=suoni.context;if(!c||!suoni.uscita||!s)return
 const io=!!nave.chi,d=io?0:Math.max(0,Math.hypot(s.x-nave.x,(s.z-nave.z)*.7)-12),lontano=d>420;if(!N){if(lontano||zitto)return;N=crea(c,suoni.uscita);N.ferma=nave.ferma}
 const t=c.currentTime,vicino=zitto||lontano||s.inside>=0?0:io?.14:Math.max(0,1-d/180)**2*.2,v=Math.abs(nave.v)/8
 N.motore.g.gain.setTargetAtTime(vicino*(.13+v*.1),t,.25);for(const [o,h] of N.motore.osc)o.frequency.setTargetAtTime(h*(.86+v*.32),t,.5)
 N.acqua.g.gain.setTargetAtTime(vicino*(.03+v*.26),t,.3);N.acqua.f.frequency.setTargetAtTime(420+v*420,t,.4);const muove=nave.ferma>=0&&nave.rampa>.03&&nave.rampa<.97;N.catena.g.gain.setTargetAtTime(muove?vicino*.09:0,t,.08)
 // sirena: un fischio lungo quando parte, due corti quando accosta
 const f=vicino>0||!zitto&&!lontano?(io?.06:.08*Math.max(0,1-d/350)):0;if(nave.ferma!==N.ferma){if(f>.01){if(nave.ferma<0)sirena(c,suoni.uscita,f,2.6);else{sirena(c,suoni.uscita,f*.8,.8);N.sir=1.2}}N.ferma=nave.ferma}if(N.sir>0&&(N.sir-=dt)<=0&&f>.01)sirena(c,suoni.uscita,f*.8,.8)
 if((N.grido-=dt)<0){N.grido=5+Math.random()*9;if(vicino>.1&&nave.onda>.2)gabbiano(c,suoni.uscita,vicino*.05)}
}
