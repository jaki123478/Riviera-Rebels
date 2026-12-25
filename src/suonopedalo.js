// Sciacquio del pedalò: le pale battono l'acqua, sempre più fitte se si pedala forte. Tutto sintetizzato.
let N=null
export function suonoPedalo(suoni,s,dt,zitto){
 const c=suoni.context,io=!zitto&&s&&!s.parked&&s.ride?.kind==='pedalo';if(!c||!suoni.uscita||!N&&!io)return
 if(!N){const n=c.sampleRate*2|0,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let p=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;p=p*.72+w*.28;d[i]=p}
  const q=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();q.buffer=b;q.loop=true;f.type='bandpass';f.frequency.value=620;f.Q.value=.7;g.gain.value=0;q.connect(f);f.connect(g);g.connect(suoni.uscita);q.start();N={f,g,k:0}}
 const v=io?Math.abs(s.v):0,t=c.currentTime;N.k+=dt*v*2.6
 const colpo=Math.max(0,Math.sin(N.k*Math.PI*2))**2,forza=Math.min(1,v/2.6)
 N.g.gain.setTargetAtTime(io?.03+forza*(.1+.24*colpo):0,t,.03);N.f.frequency.setTargetAtTime(420+forza*260+colpo*340,t,.04)
}
