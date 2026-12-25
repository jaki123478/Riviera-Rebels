// Prova del kartodromo senza grafica: pista libera, giro con la guida vera, gara intera, avversari che non si compenetrano, premi, tagli e contromano. Uso: node tools/prova_kart.mjs
const R=new URL('../src/',import.meta.url).href
const {Drive}=await import(R+'free.js'),P=await import(R+'kartodromo.js'),G=await import(R+'garakart.js'),{rideFor}=await import(R+'rides.js'),{near,mobili}=await import(R+'solid.js')
let male=0;const ok=(b,t)=>{if(!b)male++;console.log((b?'ok   ':'NO   ')+t)},N=P.traiettoria(),n=N.length,hz=1/60
const nuovo=()=>{const s=new Drive();s.fx=()=>{};s.step(.016,{});s.ride=rideFor('kart');s.spec=s.ride.spec;s.parked=null;s.inside=-1;s.kartData={giro:null,vinte:[0,0,0]};Object.assign(s,{hp:100,carHp:100,fuel:100,tyres:100,vx:0,turn:0});return s}
/** pilota automatico: segue la traiettoria, scarta chi ha davanti, frena se non passa */
function guida(s,m){
 const q=P.dovePista(s.x,s.z);if(!q)return {gas:.4,brake:0,steer:0,side:0,forward:0}
 const b=Math.round(q.s/P.DS),i=k=>N[((b+k)%n+n)%n],l=Math.round(2+Math.abs(s.v)*.22);let o=i(l).o,v=i(Math.round(2+s.v*.06)).v*m
 for(const r of [...(s.kart?.rivali||[]),...(s.kartVivi?.rivali||[])]){const d=P.giroDelta(r.s-q.s);if(d>-1&&d<4+s.v*.5&&Math.abs(r.o-o)<1.8){const h=P.ASSE[((b+l)%n+n)%n].h-.9,A=r.o-2.1,B=r.o+2.1;o=A<-h?B:B>h?A:Math.abs(A-q.o)<Math.abs(B-q.o)?A:B;if(Math.abs(r.o-q.o)<1.5&&d<2.5+Math.max(0,s.v-r.v)*1.2&&d>0)v=Math.min(v,r.v-.4)}}
 const t=P.puntoPista(q.s+l*P.DS,o),w=Math.atan2(t.x-s.x,-(t.z-s.z));let e=w-s.a;e=Math.atan2(Math.sin(e),Math.cos(e))
 return {gas:s.v<v?1:0,brake:s.v>v+.6?Math.min(1,(s.v-v)/3):0,steer:Math.max(-1,Math.min(1,e*3.2)),side:0,forward:0}
}
// 1 · pista sgombra
{const s=nuovo();s.step(.016,{});let u=0;for(let k=0;k<P.NP;k++){const p=P.ASSE[k];for(const o of [-p.h+.7,0,p.h-.7])if(near(p.x+Math.cos(p.a)*o,p.z+Math.sin(p.a)*o,.7,'car').filter(b=>!b.kart).length){u++;const b=near(p.x+Math.cos(p.a)*o,p.z+Math.sin(p.a)*o,.7,'car').find(b=>!b.kart);if(process.env.DOVE)console.log(k,o,JSON.stringify(b).slice(0,160))}}ok(!u,'nessun ostacolo sulla pista ('+u+')')}
// 2 · giri liberi, con gli altri kart in pista
{const s=nuovo(),p=N[0];Object.assign(s,{x:p.x,z:p.z,a:p.a,v:15});let t=0,f=0,giri=[],urti=0;const j=s.jolt.bind(s);s.jolt=h=>{if(h>1)urti++;j(h)};while(t<190&&giri.length<2){s.stars=0;s.step(hz,guida(s,.95));t+=hz;if(s.fondo==='erba'||s.fondo==='ghiaia')f+=hz;for(const e of s.kartEventi||[])if(e.t==='giro')giri.push(e.tempo);s.kartEventi=[]}
 ok(giri.length===2&&giri.every(g=>g>46&&g<64),'due giri di prova: '+giri.map(G.tempo).join(' · '));ok(f<3,'fuori pista '+f.toFixed(1)+' s');ok(urti<4,'urti '+urti);ok(s.kartData.giro===Math.min(...giri),'record salvato '+G.tempo(s.kartData.giro));ok(s.fuel>99&&s.tyres>99,'niente benzina né gomme consumate')}
// 3 · gare intere nelle tre coppe
for(const [c,m] of [[0,.95],[1,.9],[2,.8]]){const s=nuovo();const K=G.iscrivi(s,c,true),ev={},posizioni=[];let t=0,minD=9,fermi=0,part=null,falsa=s.x
 while(t<460&&!K.posto){s.stars=0;s.step(hz,guida(s,m));t+=hz;if(t<6.2&&Math.abs(s.x-falsa)>.6)fermi++;for(const e of s.kartEventi||[]){ev[e.t]=(ev[e.t]||0)+1;if(e.t==='arrivo')part=e}s.kartEventi=[]
  for(let i=0;i<K.rivali.length;i++)for(let j=i+1;j<K.rivali.length;j++){const a=K.rivali[i],b=K.rivali[j],d=P.giroDelta(a.s-b.s);if(Math.abs(d)<1.7&&Math.abs(a.o-b.o)<1.2)minD=Math.min(minD,Math.hypot(d/1.84,(a.o-b.o)/1.36))}}
 const L=G.classifica(K),g=L.filter(q=>!q.io&&q.arrivo!=null).map(q=>(q.arrivo-G.SEMAFORO)/K.gara.giri);console.log('   ',K.gara.nome,'· posto',K.posto,'su',K.rivali.length+1,'· miei giri',K.mio.tempi.map(G.tempo).join(' '),'· media avversari arrivati',g.length?Math.min(...g).toFixed(1)+'–'+Math.max(...g).toFixed(1):'nessuno','· avvenimenti',JSON.stringify(ev),'· più vicini',minD.toFixed(2))
 ok(part&&K.posto>=1,'gara finita, arrivo annunciato');ok(ev.rosso===5&&ev.via===1&&!fermi,'cinque luci rosse, poi via; fermi prima del verde');ok(K.mio.tempi.length===K.gara.giri,'giri contati '+K.mio.tempi.length);ok(minD>.38,'gli avversari non si compenetrano');ok(part?.premio===(K.gara.premi[K.posto-1]||0),'premio '+part?.premio)
 ok(!ev.contromano,'penalità '+(ev.penalita||0)+', rimesso in pista '+(ev.ripresa||0));const prima=mobili.filter(b=>b.kart).length;G.chiudi(s);s.x+=2000;s.step(hz,{});ok(prima>0&&!mobili.some(b=>b.kart),'fine gara: ostacoli tolti')}
// 4 · taglio e contromano
{const s=nuovo(),K=G.iscrivi(s,0,true);let v=0,c=0;for(let t=0;t<8;t+=hz)s.step(hz,{});s.kartEventi=[];const q=P.puntoPista(300,0);for(let t=0;t<3;t+=hz){const p=P.puntoPista(300+t*12,P.puntoPista(300+t*12,0).h+4.2);Object.assign(s,{x:p.x,z:p.z,a:p.a,v:14,vx:0});K.mio.s=300+t*12;s.fondo='erba';for(const e of G.passoKart(s,hz))if(e.t==='penalita')v++}
 for(let t=0;t<3;t+=hz){const p=P.puntoPista(600-t*9,0);Object.assign(s,{x:p.x,z:p.z,a:p.a+Math.PI,v:9,vx:0});K.mio.s=600-t*9;s.fondo='asfalto';for(const e of G.passoKart(s,hz))if(e.t==='contromano')c++}ok(v===1,'taglio di pista: penalità '+v);ok(c===1,'contromano avvisato '+c);void q}
console.log(male?male+' CONTROLLI FALLITI':'KARTODROMO OK');process.exit(male?1:0)
