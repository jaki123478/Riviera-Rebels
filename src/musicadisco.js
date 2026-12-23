// La musica del Disco Club: brano originale suonato dal programma (cassa in quattro, basso a ottave, archi, chitarra). Fuori dal muro si sente solo il basso.
import {DISCO,FR,RE,XL,XR,PA,nelPrive} from './disco.js'
import {battito,BPM} from './ballo.js'
const Q=60/BPM/4,hz=n=>440*2**((n-69)/12)
/** otto battute: basso e accordo */
const GIRO=[[38,[62,65,69,72]],[43,[59,65,69,74]],[36,[60,64,67,71]],[45,[60,64,67,69]],[41,[60,65,69,72]],[40,[59,62,68,71]],[45,[60,64,69,72]],[45,[61,64,67,69]]]
const BASSO=[0,-1,12,-1,0,0,12,-1,0,-1,12,7,0,-1,12,10],CHITARRA=[0,1,0,1,1,0,1,0,0,1,0,1,1,0,1,1]
const CANTO=[[0,0,3],[3,2,2],[6,3,4],[12,1,3],[16,2,3],[19,1,2],[22,0,6],[32,1,3],[35,3,2],[38,2,4],[44,0,3],[48,3,3],[51,2,2],[54,1,8]]
let R=null
function apri(c,fuori){
 const g=c.createGain(),f=c.createBiquadFilter(),k=c.createDynamicsCompressor();g.gain.value=0;f.type='lowpass';f.frequency.value=300;k.threshold.value=-14;k.ratio.value=5;k.connect(f);f.connect(g);g.connect(fuori)
 const n=c.createBuffer(1,c.sampleRate,c.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
 return {c,g,f,k,n,t0:c.currentTime+.05,passo:0}
}
function nota(t,tipo,f,v,dur,att=.005,filtro=0,scende=0){const {c,k}=R,o=c.createOscillator(),g=c.createGain();o.type=tipo;o.frequency.setValueAtTime(f,t);if(scende)o.frequency.exponentialRampToValueAtTime(scende,t+dur*.6);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+att);g.gain.exponentialRampToValueAtTime(.0004,t+dur);let q=o;if(filtro){const l=c.createBiquadFilter();l.type='lowpass';l.frequency.setValueAtTime(filtro,t);l.Q.value=1.2;o.connect(l);q=l}q.connect(g);g.connect(k);o.start(t);o.stop(t+dur+.02)}
function fruscio(t,v,dur,taglio,tipo='highpass'){const {c,k,n}=R,s=c.createBufferSource(),l=c.createBiquadFilter(),g=c.createGain();s.buffer=n;l.type=tipo;l.frequency.value=taglio;l.Q.value=.8;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0004,t+dur);s.connect(l);l.connect(g);g.connect(k);s.start(t,Math.random()*.6,dur+.02)}
function sedicesimo(i,t){
 const n=i%16,batt=Math.floor(i/16),[base,acc]=GIRO[batt%8],giro=Math.floor(batt/8)%4,pausa=giro===3&&batt%8>=6
 if(n%4===0&&!pausa)nota(t,'sine',150,.95,.3,.002,0,44)
 if(n===4||n===12){fruscio(t,.34,.17,1500,'bandpass');fruscio(t+.012,.2,.12,2100,'bandpass')}
 if(n%4===2)fruscio(t,.15,.13,7600);else fruscio(t,n%2?.035:.06,.045,9000)
 if(BASSO[n]>=0&&!pausa)nota(t,'sawtooth',hz(base+BASSO[n]),.3,n%4===2?.2:.15,.004,520)
 if(n===0)for(const m of acc)for(const d of [.996,1.004])nota(t,'sawtooth',hz(m)*d,.026,Q*15.5,.22,giro%2?2300:1500)
 if(CHITARRA[n]&&giro)for(const m of acc.slice(1))nota(t,'square',hz(m+12),.017,.055,.002,3200)
 if(giro===1||giro===3)for(const [q,v,l] of CANTO)if(q===i%64){const f=hz(acc[v]+12);nota(t,'triangle',f,.13,Q*l*1.05,.012);nota(t+Q*3,'sine',f,.045,Q*l,.012)}
 if(pausa&&n%2===0)fruscio(t,.03+.012*(n/2+(batt%8-6)*8),.1,900+n*260+(batt%8-6)*2600,'bandpass')
}
/** ogni immagine: volume secondo dove si sta, note in anticipo, battito per chi balla e per le luci */
export function musicaDisco(suoni,sim,dt){
 const c=suoni.context,vivo=c?.state==='running'&&suoni.uscita;let v=0,taglio=220
 if(sim){const X=DISCO.dir*(sim.z-DISCO.z),Z=(DISCO.u-sim.x)*DISCO.dir,dentro=X>XL&&X<XR&&Z>RE&&Z<FR
  if(dentro){v=nelPrive(sim.x,sim.z)?.34:.62;taglio=v<.5?1400:16000}else{const d=Math.hypot(Math.max(0,Math.abs(X)-24),Math.max(0,Math.abs(Z)-FR)),porta=Math.hypot(X,Z-FR);v=Math.max(0,1-d/48)**2*.4;taglio=170+Math.max(0,1-porta/11)*2200}}
 battito.suona=!!(vivo&&v>.004)
 if(!battito.suona){battito.b+=dt*BPM/60;if(R){R.g.gain.setTargetAtTime(0,R.c.currentTime,.2);R.ferma=1}return 0}
 if(!R||R.c!==c)R=apri(c,suoni.uscita)
 const t=c.currentTime;if(R.ferma||R.t0+R.passo*Q<t-.3){R.ferma=0;R.t0=t+.06;R.passo=0}
 R.g.gain.setTargetAtTime(v,t,.18);R.f.frequency.setTargetAtTime(taglio,t,.12)
 while(R.t0+R.passo*Q<t+.28){sedicesimo(R.passo,R.t0+R.passo*Q);R.passo++}
 battito.b=Math.max(0,(t-R.t0)/(Q*4));return v
}
