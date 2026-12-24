// Rumore delle montagne russe, sintetizzato: catena in salita, rombo e vento in discesa, sbuffo dei freni in stazione. Si sente dal treno e dal lungomare.
import {treni,treno,linea,vagone} from './ottovolante.js'
let N=null
function crea(c,uscita){
 const n=c.sampleRate*2,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let p=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;p=p*.86+w*.14;d[i]=p*2.2+w*.12}
 const canale=()=>{const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;s.loop=true;f.type='lowpass';g.gain.value=0;s.connect(f);f.connect(g);g.connect(uscita);s.start(0,Math.random());return {f,g}}
 const t=c.createBuffer(1,c.sampleRate*.09|0,c.sampleRate),q=t.getChannelData(0);for(let i=0;i<q.length;i++){const x=i/c.sampleRate;q[i]=(Math.sin(x*6.283*1750)*.5+Math.sin(x*6.283*640)*.6+(Math.random()*2-1)*.5)*Math.exp(-x*75)}
 return {rombo:canale(),vento:canale(),tac:t,passo:[0,0],ferma:[true,true]}
}
/** ogni immagine; aggiorna anche l'orologio comune quando si gioca in compagnia */
export function suonoTreno(suoni,s,dt,zitto){
 treni.rete=!!s?.share;const c=suoni.context;if(!c||!suoni.uscita||!s)return
 const lontano=Math.hypot(s.x-60,s.z+108)>330;if(!N){if(lontano||zitto)return;N=crea(c,suoni.uscita)}
 const t=c.currentTime,r=linea();let rombo=0,vento=0,tono=200
 if(!zitto&&!lontano&&!(s.inside>=0))for(const k of [0,1]){
  const q=treno(k),w=vagone(k,2).p,io=treni.k===k,d=io?0:Math.hypot(w[0]-s.x,w[1]-1,w[2]-s.z),forza=io?1:Math.max(0,1-d/190)**2*.6
  const g=forza*Math.min(1,q.v/19);if(g>rombo){rombo=g;tono=150+q.v*34}if(io)vento=Math.min(1,(q.v/20)**2)
  // la catena batte un dente ogni 38 centimetri
  const dente=Math.floor(q.s/.38);if(!q.ferma&&q.s/r.ds<r.cima&&dente!==N.passo[k]&&forza>.02){const b=c.createBufferSource(),a=c.createGain();b.buffer=N.tac;b.playbackRate.value=.94+Math.random()*.1;a.gain.value=forza*.3;b.connect(a);a.connect(suoni.uscita);b.start()}N.passo[k]=dente
  // aria compressa dei freni quando il treno si ferma
  if(q.ferma&&!N.ferma[k]&&forza>.03){const b=c.createBufferSource(),f=c.createBiquadFilter(),a=c.createGain();b.buffer=N.rumore??=(()=>{const x=c.createBuffer(1,c.sampleRate,c.sampleRate),y=x.getChannelData(0);for(let i=0;i<y.length;i++)y[i]=(Math.random()*2-1)*Math.exp(-i/c.sampleRate*4);return x})();f.type='highpass';f.frequency.value=2100;a.gain.value=forza*.22;b.connect(f);f.connect(a);a.connect(suoni.uscita);b.start()}N.ferma[k]=q.ferma
 }
 N.rombo.f.frequency.setTargetAtTime(tono,t,.08);N.rombo.g.gain.setTargetAtTime(rombo*.55,t,.08);N.vento.f.type='bandpass';N.vento.f.frequency.setTargetAtTime(700+vento*900,t,.1);N.vento.g.gain.setTargetAtTime(vento*.5,t,.12)
}
