// Rumori del trasporto pesante, sintetizzati: soffio dell'aria dei freni, cicalino della retromarcia, ralla che si chiude, pistone del ribaltabile e ghiaia che scende. Il motore usa la voce di audio.js.
import {attaccato,cassone} from './camion.js'
let N=null
function crea(c,uscita){
 const n=c.sampleRate*2,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1
 const canale=(tipo,f0,q=1)=>{const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;s.loop=true;f.type=tipo;f.frequency.value=f0;f.Q.value=q;g.gain.value=0;s.connect(f);f.connect(g);g.connect(uscita);s.start(0,Math.random());return g}
 const o=c.createOscillator(),og=c.createGain();o.type='sawtooth';o.frequency.value=92;og.gain.value=0;const of=c.createBiquadFilter();of.type='lowpass';of.frequency.value=420;o.connect(of);of.connect(og);og.connect(uscita);o.start()
 return {b,aria:canale('highpass',2300),ghiaia:canale('bandpass',1500,.7),pompa:og,frena:false,bip:0,agg:null,fermo:true}
}
export function suonoCamion(suoni,s,dt,zitto){
 const c=suoni.context;if(!c||!suoni.uscita||!s?.rimorchi)return
 const guida=!s.parked&&s.ride?.camion,vicino=s.rimorchi.find(r=>(r.t>=0||r.scarico)&&Math.hypot(r.x-s.x,r.z-s.z)<60);if(!N){if(!guida&&!vicino||zitto)return;N=crea(c,suoni.uscita)}
 const t=c.currentTime,soffio=(k,d)=>{N.aria.gain.cancelScheduledValues(t);N.aria.gain.setValueAtTime(k,t);N.aria.gain.exponentialRampToValueAtTime(.0004,t+d);N.aria.gain.setValueAtTime(0,t+d+.01)}
 const tono=(f,d,k,tipo='square',f1=f)=>{const o=c.createOscillator(),g=c.createGain();o.type=tipo;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(k,t);g.gain.setValueAtTime(k,t+d*.7);g.gain.linearRampToValueAtTime(0,t+d);o.connect(g);g.connect(suoni.uscita);o.start(t);o.stop(t+d+.02)}
 if(guida&&!zitto){
  const fermo=Math.abs(s.v)<.3;if(N.frena&&!s.braking)soffio(fermo?.3:.16,fermo?.9:.45);N.frena=!!s.braking;if(fermo&&!N.fermo)soffio(.24,.7);N.fermo=fermo
  if(s.v<-.35){if((N.bip-=dt)<=0){N.bip=1;tono(1180,.42,.05)}}else N.bip=0
  const a=attaccato(s);if(a&&N.agg!==a){tono(190,.09,.4,'triangle',70);tono(1450,.05,.12,'square',500);soffio(.2,.5)}N.agg=a
 }else{N.frena=false;N.agg=guida?N.agg:attaccato(s)}
 const d=vicino?Math.max(0,1-Math.hypot(vicino.x-s.x,vicino.z-s.z)/60)**1.5:0,q=vicino?cassone(vicino):null
 N.pompa.gain.setTargetAtTime(zitto||!vicino?0:d*(vicino.scarico||vicino.t<9.5||vicino.t>15?.16:.05),t,.12);N.ghiaia.gain.setTargetAtTime(zitto||!q?.scorre?0:d*.5,t,.15)
}
