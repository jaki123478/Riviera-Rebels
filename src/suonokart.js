// Motori a due tempi dei kart: il tuo e i tre avversari più vicini, con distanza, lato ed effetto di passaggio. Tutto sintetizzato.
let N=null
const giri=v=>62+Math.min(1,v/33)*205
/** una voce di motore: dente di sega più quadra un'ottava sotto, filtro che si apre col gas, soffio di scarico */
function motore(c,uscita){
 const a=c.createOscillator(),b=c.createOscillator(),m=c.createGain(),f=c.createBiquadFilter(),h=c.createBiquadFilter(),g=c.createGain(),p=c.createStereoPanner?c.createStereoPanner():null,lfo=c.createOscillator(),lg=c.createGain()
 a.type='sawtooth';b.type='square';m.gain.value=.35;f.type='lowpass';f.Q.value=2.2;f.frequency.value=900;h.type='highpass';h.frequency.value=95;g.gain.value=0;lfo.type='sine';lfo.frequency.value=23;lg.gain.value=3.5
 a.connect(f);b.connect(m);m.connect(f);f.connect(h);h.connect(g);lfo.connect(lg);lg.connect(a.detune);if(p){g.connect(p);p.connect(uscita)}else g.connect(uscita);for(const o of [a,b,lfo])o.start()
 return {a,b,f,g,p}
}
/** un passo: s = partita, gas 0..1, zitto = pausa o menu */
export function suonoKart(suoni,s,dt,gas,zitto){
 const c=suoni.context;if(!c||!suoni.uscita)return
 const io=!zitto&&s&&!s.parked&&s.ride?.kind==='kart',R=zitto||!s?[]:s.kart?.gara?s.kart.rivali:s.kartVivi?.rivali||[]
 if(!N&&!io&&!R.length)return
 N??={io:motore(c,suoni.uscita),altri:[0,1,2].map(()=>motore(c,suoni.uscita)),gas:0};const t=c.currentTime,vai=(p,v,k=.05)=>p.setTargetAtTime(v,t,k)
 N.gas+=((io?+gas||0:0)-N.gas)*Math.min(1,dt*12)
 {const M=N.io;if(io){const v=Math.abs(s.v),f=giri(v)+N.gas*(v<9?46:10),q=1+.012*Math.sin(t*61);vai(M.a.frequency,f*q);vai(M.b.frequency,f*.5);vai(M.f.frequency,700+N.gas*2600+v*36);vai(M.g.gain,.035+.075*N.gas+.02*Math.min(1,v/20))}else vai(M.g.gain,0)}
 const x=s?.x??0,z=s?.z??0,L=R.map(r=>({r,d:Math.hypot(r.x-x,r.z-z)})).sort((a,b)=>a.d-b.d)
 N.altri.forEach((M,i)=>{const q=L[i];if(!q||q.d>150){vai(M.g.gain,0,.12);return}const {r,d}=q,ux=(r.x-x)/(d||1),uz=(r.z-z)/(d||1),via=Math.sin(r.a)*r.v*ux-Math.cos(r.a)*r.v*uz-(io?Math.sin(s.a)*s.v*ux-Math.cos(s.a)*s.v*uz:0),f=giri(r.v)*340/(340+Math.max(-120,Math.min(120,via)))*(1+.02*(i-1))
  vai(M.a.frequency,f);vai(M.b.frequency,f*.5);vai(M.f.frequency,Math.max(320,3000-d*22));vai(M.g.gain,.085/(1+(d/9)**1.35));if(M.p)vai(M.p.pan,Math.max(-.85,Math.min(.85,ux*Math.cos(s.a)+uz*Math.sin(s.a))))})
}
