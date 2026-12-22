// Suoni di San Nicola: organo a canne e campane sintetizzati al momento. Brani di pubblico dominio (Beethoven, Pachelbel, Bach, Wade).
import {CHIESA,NAVE,rito,BRANI} from './chiesa.js'
import {local} from './distributori.js'
const N={C:0,D:2,E:4,F:5,G:7,A:9,B:11},hz=s=>{const m=/^([A-G])(#|b)?(\d)$/.exec(s);return 440*2**((N[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+(m[3]-4)*12-9)/12)}
// melodia: "nota:durata" in quarti (senza durata = 1, R = pausa); accordi: "note:durata"
const SPARTITI=[
 {q:.54,m:'F#4 F#4 G4 A4 A4 G4 F#4 E4 D4 D4 E4 F#4 F#4:1.5 E4:.5 E4:2 F#4 F#4 G4 A4 A4 G4 F#4 E4 D4 D4 E4 F#4 E4:1.5 D4:.5 D4:2 E4 E4 F#4 D4 E4 F#4:.5 G4:.5 F#4 D4 E4 F#4:.5 G4:.5 F#4 E4 D4 E4 A3:2 F#4 F#4 G4 A4 A4 G4 F#4 E4 D4 D4 E4 F#4 E4:1.5 D4:.5 D4:3',c:'D3A3D2:4 A2E3A3:4 D3A3B2:4 A2E3C#4:4 D3A3D2:4 A2E3A3:4 G2B3D3:4 A2C#4:2 D2A3D3:2 A2C#4E3:4 A2C#4E3:4 A2C#4E3:2 F#2A3D3:2 E2B3G#3:2 A2C#4E3:2 D3A3D2:4 A2E3A3:4 G2B3D3:4 A2C#4:2 D2A3D3:3'},
 {q:.72,m:'F#5:2 E5:2 D5:2 C#5:2 B4:2 A4:2 B4:2 C#5:2 D5 F#5 A5 G5 F#5 D5 F#5 E5 D5 B4 D5 A5 G5 B5 A5 G5 F#5:.5 D5:.5 E5:.5 C#6:.5 D6:.5 F#6:.5 A5:.5 A5:.5 B5:.5 G5:.5 A5:.5 F#5:.5 D5:.5 D5:.5 C#5:.5 B4:.5 D5:.5 E5:.5 F#5:.5 D5:.5 F#5:.5 E5:.5 D5:.5 C#5:.5 B4:.5 A4:.5 B4:.5 D5:.5 C#5:.5 D5:.5 E5 D5:4',c:Array(4).fill('D3F#3A3:2 A2E3C#4:2 B2D3F#3:2 F#2C#3A3:2 G2D3B3:2 D2D3A3:2 G2D3B3:2 A2E3C#4:2').join(' ')},
 {q:.86,m:('R G4 A4 B4 D5 C5 C5 E5 D5 D5 G5 F#5 G5 D5 B4 G4 A4 B4 C5 D5 E5 D5 C5 B4 A4 B4 G4 F#4 G4 A4 D4 F#4 A4 C5 B4 A4 B4 G4 A4 B4 D5 C5 C5 E5 D5 D5 G5 F#5 G5 D5 B4 G4 A4 B4 E4 D5 C5 B4 A4 G4 D4 G4 F#4').split(' ').map(n=>n+':.3333').join(' ')+' G4:3',c:'G2D3B3:1 G2D3B3:1 F#2D3A3:1 E2E3G3:1 E2B3G3:1 D2D3F#3:1 C3E3G3:1 B2D3G3:1 A2C3F#3:1 D3F#3A3:1 D2F#3A3:1 D2C4F#3:1 G2D3B3:1 G2D3B3:1 F#2D3A3:1 E2E3G3:1 E2B3G3:1 C3E3G3:1 D3F#3A3:1 D2C4F#3:1 D2D3F#3:1 G2D3B3:3'},
 {q:.6,m:'G4 G4:2 D4 G4 A4:2 D4:2 B4 A4 B4 C5 B4:2 A4 G4 G4:2 F#4 E4 F#4 G4 A4 B4 F#4:2 E4:1.5 D4:.5 D4:3 R D5:2 C5 B4 C5:2 B4:2 A4 B4 G4 A4 F#4:1.5 E4:.5 D4 G4 G4 F#4 G4 A4 G4:2 D4 B4 B4 A4 B4 C5 B4:2 A4 B4 C5 B4 A4 G4 F#4:2 G4 C5 B4:2 A4:1.5 G4:.5 G4:4',c:'G2B3D3:1 G2B3D3:4 D3A3F#3:4 G2B3D3:4 G2D3B3:2 D3F#3A3:2 E2B3G3:4 D3A3F#3:4 A2C#4E3:4 D2A3F#3:4 G2B3D3:4 A2C4E3:2 G2B3D3:2 D3A3F#3:4 D2A3F#3:3 G2B3D3:1 G2B3D3:4 G2B3D3:4 G2D3B3:4 G2D3B3:2 D3F#3A3:2 A2E3C4:4 D3A3F#3:2 C3E3G3:2 G2D3B3:2 D2C4F#3:2 G2D3B3:4'}]
const leggi=(s,acc)=>{let t=0;const o=[];for(const w of s.split(' ')){const [n,d='1']=w.split(':'),l=+d;if(n!=='R')for(const k of acc?n.match(/[A-G][#b]?\d/g):[n])o.push([hz(k),t,l]);t+=l}return [o,t]}
/** crea organo e campane sul canale dato: {organo(i) -> durata in secondi, campane(sec), volume(dentro, distanza)} */
export function sacra(ctx,bus){
 const G=(v,to)=>{const g=ctx.createGain();g.gain.value=v;g.connect(to);return g},org=G(0,bus),cam=G(0,bus),n=ctx.sampleRate*3.2|0,B=ctx.createBuffer(2,n,ctx.sampleRate);for(let c=0;c<2;c++){const d=B.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/ctx.sampleRate*1.9)*Math.min(1,i/600)}
 const eco=ctx.createConvolver();eco.buffer=B;eco.connect(G(.42,org));const aria=ctx.createBiquadFilter();aria.type='lowpass';aria.frequency.value=3400;aria.connect(org);aria.connect(eco)
 const im=new Float32Array(34),onda=(()=>{for(const [k,a] of [[1,.22],[2,.62],[4,.36],[6,.1],[8,.2],[12,.05],[16,.07],[24,.02],[32,.02]])im[k]=a;return ctx.createPeriodicWave(new Float32Array(34),im)})()
 let suona=[]
 const nota=(f,t,d,v)=>{const e=ctx.createGain();e.connect(aria);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+.045);e.gain.setValueAtTime(v,t+Math.max(.05,d-.03));e.gain.linearRampToValueAtTime(0,t+d+.13);for(const c of [-3,3]){const o=ctx.createOscillator();o.setPeriodicWave(onda);o.frequency.value=f/2;o.detune.value=c;o.connect(e);o.start(t);o.stop(t+d+.2);suona.push(o)}}
 return {
  organo(i){for(const o of suona)try{o.stop()}catch{}suona=[];const S=SPARTITI[i],t=ctx.currentTime+.15,[m,l]=leggi(S.m),[c]=leggi(S.c,1);for(const [f,a,d] of m)nota(f,t+a*S.q,d*S.q*.96,.085);for(const [f,a,d] of c)nota(f,t+a*S.q,d*S.q*.98,f<140?.07:.036);return l*S.q+2},
  campane(sec){const t0=ctx.currentTime+.4;[[174.6,2.1,0],[220,2.32,1.3],[261.6,2.54,2.6]].forEach(([f,w,ph],i)=>{for(let t=(Math.PI/2-ph+Math.PI*2)%Math.PI/w+i*.8;t<sec-2;t+=Math.PI/w){const e=G(.2*Math.min(1,(t+1)/3,(sec-t)/3),cam);for(const [k,a,dec] of [[.5,.5,4.2],[1,1,3.4],[1.19,.55,2.3],[1.5,.3,1.8],[2,.62,1.9],[2.52,.24,1.1],[3.02,.18,.8],[4.1,.12,.5]]){const o=ctx.createOscillator(),q=ctx.createGain();o.frequency.value=f*k;o.connect(q);q.connect(e);q.gain.setValueAtTime(0,t0+t);q.gain.linearRampToValueAtTime(a*.3,t0+t+.006);q.gain.exponentialRampToValueAtTime(.0004,t0+t+dec);o.start(t0+t);o.stop(t0+t+dec+.05)}}})},
  volume(dentro,d){const t=ctx.currentTime;org.gain.setTargetAtTime(dentro?1:.2/(1+(d/22)**2),t,.25);aria.frequency.setTargetAtTime(dentro?3600:900,t,.25);cam.gain.setTargetAtTime((dentro?.45:1)/(1+(d/85)**2),t,.25)}
 }
}
let era=-1,pausa=0,sentito=false
/** a ogni passo: volume secondo la distanza, organo che attacca quando si entra, campane a mezzogiorno e alle sei */
export function passoSacro(suoni,sim,ora,dt){
 const s=suoni.sacra;if(!s||!sim)return
 const [X,Z]=local(CHIESA,sim.x,sim.z),d=Math.hypot(X,Z-3),dentro=X>NAVE.x0&&X<NAVE.x1&&Z>NAVE.z0&&Z<NAVE.z1;s.volume(dentro,Math.max(0,d-14))
 rito.organo=Math.max(0,rito.organo-dt);pausa=Math.max(0,pausa-dt)
 if(dentro&&!sentito&&!rito.organo&&!pausa){sentito=true;suonaOrgano(suoni);pausa=150}else if(!dentro)sentito=false
 const h=ora*24;if(era>=0&&d<420)for(const k of [12,18])if(era<k&&h>=k&&h-era<1)suonaCampane(suoni);era=h
}
/** prossimo brano; restituisce il titolo */
export function suonaOrgano(suoni){if(!suoni.sacra)return '';rito.brano=(rito.brano+1)%BRANI.length;rito.organo=suoni.sacra.organo(rito.brano);return BRANI[rito.brano]}
export function suonaCampane(suoni,sec=24){if(rito.campane>0||!suoni.sacra)return false;rito.campane=sec;suoni.sacra.campane(sec);return true}
