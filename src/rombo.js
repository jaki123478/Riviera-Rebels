// I suoni del volo, tutti sintetizzati: soffio e fischio dei reattori, elica del Piper, pale dell'elicottero, aria in cabina.
import {AEREI,volo as linea,orologio} from './orari.js'
import {volo,TIPI,suolo} from './vola.js'
let N=null
function crea(ctx,fx){
 const g=(to,v=0)=>{const n=ctx.createGain();n.gain.value=v;n.connect(to);return n},f=(to,t,h,q=1)=>{const n=ctx.createBiquadFilter();n.type=t;n.frequency.value=h;n.Q.value=q;n.connect(to);return n},o=(to,t,h)=>{const n=ctx.createOscillator();n.type=t;n.frequency.value=h;n.connect(to);n.start();return n}
 const b=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=ctx.createBufferSource();s.buffer=b;s.loop=true;s.start()
 const jet=g(fx),basso=f(jet,'lowpass',260,.6),alto=g(jet,.3);s.connect(basso);const af=f(alto,'bandpass',1500,.7);s.connect(af);const fis=g(jet,.03),fo=o(fis,'sine',2100)
 const eli=g(fx),ef=f(eli,'lowpass',620,1.4),e1=o(ef,'sawtooth',62),e2=o(g(ef,.5),'square',31);const rot=g(fx),am=g(rot,.5),rf=f(am,'lowpass',210,2.6);s.connect(rf);const lfo=o(g(am.gain,.5),'sine',13),tur=g(rot,.05);const to=o(tur,'triangle',860)
 const aria=g(fx),ar=f(aria,'bandpass',520,.4);s.connect(ar);return {jet,basso,af,alto,fis,fo,eli,ef,e1,e2,rot,lfo,tur,to,aria,ar}
}
const SPINTA={arrivo:.5,atterra:.85,rulla:.3,sosta:.05,spinta:.14,avvio:.22,attesa:.4,decolla:1,sale:.9}
/** ogni immagine: volume e intonazione secondo cosa vola lì vicino */
export function romba(suoni,s,dt,zitto){
 const c=suoni.context;if(!c||!suoni.uscita||!s)return;N??=crea(c,suoni.uscita);const t=c.currentTime,va=(p,v,k=.12)=>p.setTargetAtTime(v,t,k);let jet=0,spin=.2,elica=0,rotore=0,aria=0,giri=0,occhio=volo.cam||s
 if(!zitto){
  AEREI.forEach((A,i)=>{const p=linea(i,orologio.t,{}),d=Math.hypot(p.x-(occhio.x??0),p.z-(occhio.z??0),p.y-(occhio.y??0)),k=(SPINTA[p.f]||.1)*Math.max(0,1-d/1100)**2.6;if(k>jet){jet=k;spin=SPINTA[p.f]}})
  if(s.inside>=0)jet*=.22
  const V=volo.viaggio,m=volo.m;if(V){jet=.16+.4*spin*(V.fase===2?.3:1);if(volo.vista)jet*=.6;aria=V.fase===2?.05:.03}
  if(m){const T=TIPI[m.k],v=Math.abs(m.v)/T.vmax;giri=m.giri;aria=.09*v*v;if(m.k==='piper')elica=.1+.1*m.thr;else if(m.k==='learjet'){jet=Math.max(jet,.12+.5*m.thr);spin=.2+.8*m.giri}else rotore=.1+.2*m.giri}
 }
 va(N.jet.gain,jet*.75);va(N.basso.frequency,170+spin*330);va(N.af.frequency,900+spin*1500);va(N.alto.gain,.12+.3*spin);va(N.fo.frequency,1500+spin*1700);va(N.eli.gain,elica*.5);va(N.e1.frequency,34+giri*58);va(N.e2.frequency,17+giri*29);va(N.ef.frequency,300+giri*620);va(N.rot.gain,rotore*1.5);va(N.lfo.frequency,3+giri*11.5);va(N.to.frequency,300+giri*620);va(N.aria.gain,aria)
}
