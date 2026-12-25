// Schermidori della Sala d'Armi: assalti sulle pedane con apparecchi, luci, arbitri e cavi, lezione del maestro, armaiolo, scaletta e l'assalto di chi gioca.
// Movimenti di DeepSeek R1 (affondo, parata, guardia, finta, saluto, esultanza, maestro, prova delle armi, scaletta), lama e cavo di Qwen. Regole in scherma.js.
import * as T from 'three'
import {place} from './distributori.js'
import {human} from './human.js'
import {giocata} from './casino.js'
import {SCHERMA,S,PEDANE,LEZIONI,MIA,BERSAGLI,ALTOB,ARMI,TORNEI,nuovoAssalto,passoAssalto,dove,statoScherma} from './scherma.js'
import {arma,maschera,segnapunti,rullo,metalli} from './armischerma.js'
import {affondo} from './movimenti/affondo.js'
import {parata} from './movimenti/parata.js'
import {guardia} from './movimenti/guardia.js'
import {finta} from './movimenti/finta.js'
import {salutoarmi} from './movimenti/salutoarmi.js'
import {esultascherma} from './movimenti/esultascherma.js'
import {maestroscherma} from './movimenti/maestroscherma.js'
import {provaarma} from './movimenti/provaarma.js'
import {scaletta} from './movimenti/scaletta.js'
import {cavorullo} from './movimenti/cavorullo.js'
import {luciscontro} from './movimenti/luciscontro.js'
const PI=Math.PI,YP=.28+.034,D=SCHERMA.dir,lerp=(a,b,k)=>a+(b-a)*k,lim=k=>k<0?0:k>1?1:k,soft=(t,a,b)=>{const k=lim((t-a)/(b-a));return k*k*(3-2*k)},W=(X,Z)=>place(SCHERMA,X,Z)
/** verso nel mondo di chi guarda verso (dx,dz) nelle misure della sala */
const verso=(dx,dz)=>Math.atan2(-D*dz,-D*dx),BIANCO=0xc4c9d1
/** passo da schermidore: parte il piede davanti (o quello dietro se si arretra), l'altro segue */
const passi=(k,v)=>{const p=soft(k,0,.5),s=soft(k,.42,.95),a=.05*Math.sin(PI*Math.min(1,k/.5)),b=.05*Math.sin(PI*lim((k-.42)/.53));return v>0?{davanti:.32*p,dietro:.32*s,altoD:a,altoP:b}:{davanti:-.32*s,dietro:-.32*p,altoD:b,altoP:a}}
/** gesti dell'arbitro */
const arbitra=(k,g)=>{const d=soft(k,0,.25)*(1-soft(k,.75,1));return {destra:({guardia:.5,via:.42,alt:1,rosso:.78}[g]||0)*d,sinistra:({guardia:.5,via:.42,verde:.78}[g]||0)*d,avanti:g==='via'?soft(k,.3,.55)*d:0}}
const su=new T.Vector3(0,1,0),dir=new T.Vector3()
export function pedaneVive(group){
 const tutto=new T.Group();group.add(tutto)
 /** uno schermidore: corpo bianco, maschera in testa, arma in pugno */
 const atleta=(look,tipo=0)=>{const h=human(null,1,look);h.style.tuta=BIANCO;h.style.casco=maschera;tutto.add(h.root);const u={h,w:arma(tipo),tipo,m:maschera(),piega:0};u.m.visible=false;tutto.add(u.w.g,u.m);u.cambia=t=>{if(t===u.tipo)return;tutto.remove(u.w.g);u.tipo=t;u.w=arma(t);tutto.add(u.w.g)};u.vedi=v=>{h.root.visible=u.w.g.visible=v;if(!v)u.m.visible=false};return u}
 /**
  * mette in posa uno schermidore: c = [x,z] del centro, a = verso; q: bac (bacino avanti), dav/die (piedi), altoD/altoP, giu, busto, braccio 0..1, mano, alto, giro, punta, dietro 0..1, piega, schiena, saluto {avanti,alto,lama,testa}, ritto 0..1
  */
 const posa=(u,[x,z],a,dt,q)=>{
  const Fx=Math.sin(a),Fz=-Math.cos(a),Rx=Math.cos(a),Rz=Math.sin(a),r=q.ritto||0,b=q.bac||0,L=(f,l,y)=>[x+Fx*f+Rx*l,YP+y,z+Fz*f+Rz*l],giu=(q.giu||0)*(1-r),st=lerp(.55,.12,r),e=q.braccio||0,sab=u.tipo===2,h=u.h
  const spalla=.93-giu+.5,G=lerp(.36,.1,r)
  const mano=q.saluto?L(b+q.saluto.avanti,.12,q.saluto.alto):L(b+lerp(.42,.74,e)+(q.busto||0)*.35,.09+(q.mano||0),lerp(lerp(1.08,1.36,e)-giu*.75+(q.alto||0),.86,r))
  const via=q.dietro||0,altra=q.sinistra||(sab||r>.5?L(b-.1,-.27,.98-giu):L(b+lerp(-.3,-.62,via),-.16-.1*via,lerp(1.38,1.02,via)-giu))
  h.style.suolo=YP;h.style.auto={giu:1,seat:.925-giu,f:Math.cos(st)*((q.busto||0)+.05*(1-r)+(q.schiena||0)),r:Math.sin(st)*(q.busto||0),su:0,testa:st*.95,km:[.55,1],piano:[q.altoP?.7:1-.45*via,1],punte:[lerp(-.85,-.12,r),st+lerp(0,.1,r)],polo:[[lerp(.72,.2,r),.5,-.75],[Math.sin(st)+.15,.5,-Math.cos(st)]],mani:[altra,mano],piedi:[L(-G+(q.die||0),-.07-.05*r,.075+(q.altoP||0)),L(G+(q.dav||0),.05+.06*r,.075+(q.altoD||0))]}
  h.pose(x+Fx*b,z+Fz*b,a-st,0,0,dt)
  // la lama parte dal pugno verso il petto dell'altro; saluto e parate la girano
  const g=(q.giro||0)-.03,s=q.saluto?q.saluto.lama:(lerp(.16,-.02,e)+(q.punta||0))*(1-r)-r*.75;dir.set(Fx*Math.cos(g)+Rx*Math.sin(g),0,Fz*Math.cos(g)+Rz*Math.sin(g)).multiplyScalar(Math.cos(s));dir.y=Math.sin(s)
  u.w.g.position.set(...mano).addScaledVector(dir,.035);u.w.g.quaternion.setFromUnitVectors(su,dir);u.piega+=((q.piega||0)-u.piega)*Math.min(1,dt*22);u.w.piega(u.piega)
  u.schiena=L(b-.1,.02,1.02-giu)
 }
 /** posa di chi è in assalto */
 const combatte=(u,f,K,P,time,dt)=>{
  const X=P.x+f.p,a=verso(f.v,0),g=guardia(time,P.n*1.7+(f.v>0?0:4)),k=f.dur?Math.min(1,f.t/f.dur):0;let q={giu:g.giu+.06,bac:g.avanti*.5,altoP:g.tallone,punta:g.punta*.6,mano:g.mano},c=W(X,P.z)
  if(K.fase==='saluto'){const s=salutoarmi(lim(K.tf/2.3));q={ritto:1-soft(K.tf,2.1,2.6),saluto:K.tf<2.3?s:null,giu:.1}}
  else if(K.fase==='fine'){const io=K.vince===(f.v>0?0:1),s=esultascherma(lim(K.tf/3.4));q=io?{ritto:1,giu:.05*s.giu,schiena:s.schiena,sinistra:s.pugno>.05?(()=>{const F=[Math.sin(a),-Math.cos(a)],R=[Math.cos(a),Math.sin(a)];return [c[0]+F[0]*.12-R[0]*.3,YP+lerp(1.05,1.86,s.pugno)+s.scossa,c[1]+F[1]*.12-R[1]*.3]})():null}:{ritto:1,schiena:.1*soft(K.tf,.4,1.2)};u.h.style.casco=io&&s.maschera>.55?0:maschera}
  else if(f.az==='affondo'){const m=affondo(k);q={...q,braccio:m.braccio,dav:m.davanti,altoD:m.altoD,bac:m.bacino,giu:q.giu+m.giu,dietro:m.dietro,die:.14*m.dietro,busto:m.busto,altoP:0,punta:0,piega:K.tocchi.some(t=>t.i===(f.v>0?0:1)&&K.t-t.t<.42)?.26:0,giro:f.linea*.05}}
  else if(f.az==='parata'){const m=parata(k,f.lato);q={...q,mano:m.mano,alto:m.alto,punta:m.punta,giro:m.giro,bac:m.bacino}}
  else if(f.az==='finta'){const m=finta(k);q={...q,braccio:m.braccio,punta:m.puntaY,giro:m.puntaZ,bac:m.avanti}}
  else if(f.az==='passo'){const m=passi(k,f.verso);q={...q,dav:m.davanti,die:m.dietro,altoD:m.altoD,altoP:m.altoP,bac:f.verso*.32*soft(k,.08,.88)}}
  else if(K.fase==='ritorno'){const p=Math.sin(K.tf*9);q={ritto:.75,giu:.05,dav:.16*p,die:-.16*p,altoD:.06*Math.max(0,p),altoP:.06*Math.max(0,-p)}}
  if(K.fase!=='fine')u.h.style.casco=maschera
  posa(u,c,a,dt,q)
 }
 const LOOK=['male_adult_05','female_adult_09','male_adult_11','female_adult_13','male_adult_02','female_adult_02','male_adult_13','female_adult_08','male_adult_18','male_adult_03']
 // assalti fra gli altri: due pedane di gara e tre di allenamento
 const GARE=[[0,1],[3,0],[4,0],[6,2],[8,1]].map(([i,tipo],n)=>({P:PEDANE[i],K:nuovoAssalto({arma:tipo,st:5,liv:2+n%2,seme:977*(n+3),l:PEDANE[i].l}),A:null,B:null,tipo,n}))
 const mio={P:PEDANE[MIA],K:null,A:null,B:null,tipo:0,n:5}
 const cavo=()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(25*3),3));const l=new T.Line(g,new T.LineBasicMaterial({color:0x2a2f33}));l.frustumCulled=false;tutto.add(l);return l}
 // apparecchi: uno per pedana di gara, uno ogni due in allenamento
 const appar=(X,Z,k)=>{const q=segnapunti(k),[x,z]=W(X,Z);q.g.position.set(x,.28,z);q.g.rotation.y=-D*PI/2;tutto.add(q.g);q.mostra(0,0,'3:00');return q}
 PEDANE.forEach((P,i)=>{if(P.gara){P.app=appar(P.x,P.z-1.25,1);const r=rullo(),[x,z]=W(P.x+P.l/2+2.05,P.z);r.position.set(x,.28,z);r.rotation.y=-D*PI/2;tutto.add(r);const r2=rullo(),[x2,z2]=W(P.x-P.l/2-1.95,P.z);r2.position.set(x2,.28,z2);tutto.add(r2)}else if(i%2===0)P.app=appar(P.x,P.z-1.25,.72)})
 // tabellone luminoso sul muro di fondo: segue la pedana di chi gioca, altrimenti la 4
 const tab=segnapunti(1),muro=new T.Mesh(new T.PlaneGeometry(2.2,1.1),new T.MeshStandardMaterial({color:0,emissive:0xffffff,emissiveMap:tab.texture,emissiveIntensity:1.2}));{const [x,z]=W(5.8,S.z0+.12);muro.position.set(x,.28+3.6,z);muro.rotation.y=-D*PI/2;tutto.add(muro)}
 const arbitri=[[0,'business_male_04'],[3,'business_male_03'],[MIA,'business_male_05']].map(([i,l])=>({i,h:null,l}))
 let maestro=null,allieva=null,tecnico=null,atletico=null,prima=null,io=null
 // il lampo quando le lame si toccano
 const lampo=new T.Mesh(new T.SphereGeometry(.035,8,6),new T.MeshBasicMaterial({color:0xfff2c8,transparent:true,opacity:0,depthWrite:false}));tutto.add(lampo);let tl=9
 const minuti=t=>{t=Math.max(0,Math.ceil(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
 const scena=(G,K,time,dt,vicino)=>{
  G.A??=atleta(LOOK[G.n*2%LOOK.length],G.tipo);G.B??=atleta(LOOK[(G.n*2+1)%LOOK.length],G.tipo);G.A.vedi(true);G.B.vedi(true);combatte(G.A,K.A,K,G.P,time,dt);combatte(G.B,K.B,K,G.P,time,dt)
  const l=luciscontro(K.t,...K.luci),q=G.P.app;if(q){q.mostra(K.punti[0],K.punti[1],minuti(K.tempo),'PEDANA '+G.P.n+' · '+ARMI[K.arma].nome.toUpperCase());q.luci(l.r,l.v)}
  if(G.P.gara)for(const [f,u] of [[-1,G.A],[1,G.B]]){const L=G['c'+f]??=cavo(),[x,z]=W(G.P.x+f*(G.P.l/2+1.98),G.P.z);L.visible=true;const C=cavorullo([x,.47,z],u.schiena,24),p=L.geometry.attributes.position;C.forEach((v,i)=>p.setXYZ(i,v[0],Math.max(YP,v[1]),v[2]));p.needsUpdate=true}
  const V=vicino===true?1:Math.max(0,1-vicino/20)**2;if(V>.03){for(const e of K.eventi){if(e.che==='lama'){lampo.position.copy(G.A.w.g.position).lerp(G.B.w.g.position,.5);tl=0}if(['lama','tocco','vuoto','via','alt'].includes(e.che))suoni.push([e.che,V]);if(e.che==='punto'&&vicino===true||e.che==='fine')suoni.push(['applauso',V*(e.che==='fine'?1:.45)])}for(const f of [K.A,K.B]){if(f.az!==f.eco||f.inizio!==f.ecoT){if(f.az==='passo'||f.az==='affondo')suoni.push([f.az,V*.8]);f.eco=f.az;f.ecoT=f.inizio}}}
 }
 const nascondi=G=>{for(const u of [G.A,G.B])u?.vedi(false);for(const f of [-1,1])if(G['c'+f])G['c'+f].visible=false}
 return (time,camera)=>{
  const dt=prima==null?0:Math.min(.05,Math.max(0,time-prima));prima=time;const c=camera.position,[cx,cz]=W(0,2),d=Math.hypot(c.x-cx,c.z-cz);tutto.visible=d<62;if(!tutto.visible){suoni.length=0;return}
  const s=giocata.chi;partita.pronta=true
  for(const G of GARE){passoAssalto(G.K,dt);const [x,z]=W(G.P.x,G.P.z);if(d<44)scena(G,G.K,time,dt,Math.hypot(c.x-x,c.z-z));else nascondi(G)}
  if(partita.K){const K=partita.K;if(mio.era!==K){mio.era=K;if(mio.B)tutto.remove(mio.B.h.root,mio.B.w.g,mio.B.m);mio.B=atleta(K.liv===4?'female_adult_09':LOOK[(K.liv*3+1)%LOOK.length],K.arma);mio.A??=atleta(partita.look||'male_adult_03',K.arma);mio.A.cambia(K.arma)}mio.tipo=K.arma;if(partita.bersagli)bersaglia(mio,K,time,dt);else scena(mio,K,time,dt,true)}else if(mio.era){mio.era=null;nascondi(mio);if(mio.A){tutto.remove(mio.A.h.root,mio.A.w.g,mio.A.m);mio.A=null}PEDANE[MIA].app.luci(0,0)}
  const T0=partita.K&&!partita.bersagli?partita.K:GARE[1].K;tab.mostra(T0.punti[0],T0.punti[1],minuti(T0.tempo),'PEDANA '+(T0===partita.K?MIA+1:4))
  // arbitri in piedi oltre la pedana, di fronte agli atleti
  for(const A of arbitri){const G=A.i===MIA?mio:GARE.find(g=>g.P===PEDANE[A.i]),K=A.i===MIA?partita.K:G.K,P=PEDANE[A.i],h=A.h??=(()=>{const q=human(null,1,A.l);tutto.add(q.root);return q})(),[x,z]=W(P.x+(A.i===MIA?1.7:.35*Math.sin(time*.3)),P.z+(A.i===MIA?-1.6:1.75)),a=A.i===MIA?verso(-.5,.86):verso(0,-1);h.root.visible=d<44;if(d>=44)continue
   const g=K?arbitra(lim(K.tg/1.5),K.gesto):{destra:0,sinistra:0,avanti:0},m=(o,k)=>[x+Math.cos(a)*o*(.26+.1*k)+Math.sin(a)*(.1+.35*g.avanti+.1*k),.29+lerp(.86,1.92,k),z+Math.sin(a)*o*(.26+.1*k)-Math.cos(a)*(.1+.35*g.avanti+.1*k)]
   h.style.suolo=.292;h.style.auto={giu:0,seat:.93,f:.02,r:0,su:0,km:[.2,.2],piano:[1,1],mani:[m(-1,g.sinistra),m(1,g.destra)],piedi:[[x-Math.cos(a)*.12,.36,z-Math.sin(a)*.12],[x+Math.cos(a)*.12,.36,z+Math.sin(a)*.12]]};h.pose(x,z,a,0,0,dt)}
  // lezione: il maestro offre il bersaglio, l'allieva allunga
  if(d<44){const P=LEZIONI[1],m=maestroscherma(time),u=time%4/4;maestro??=atleta('male_adult_18',0);allieva??=atleta('female_adult_13',0);maestro.vedi(true);allieva.vedi(true)
   const k=lim((u-.2)/.24),l=affondo(u<.2||u>.44?0:k),g=guardia(time,2);posa(allieva,W(P.x-1.25-0,P.z),verso(1,0),dt,{giu:g.giu+l.giu,braccio:l.braccio,dav:l.davanti,altoD:l.altoD,bac:l.bacino,dietro:l.dietro,die:.14*l.dietro,busto:l.busto,piega:.3*m.colpito})
   posa(maestro,W(P.x+1.12+m.indietro,P.z),verso(-1,0),dt,{ritto:.55,giu:.05,mano:.24*m.offre,alto:.12*m.offre,punta:.5*m.offre,giro:.5*m.offre,schiena:.08*m.cenno,busto:-.05*m.colpito})
   // armaiolo al banco
   tecnico??={w:arma(0)};if(!tecnico.w.g.parent)tutto.add(tecnico.w.g);{const q=provaarma(time),[x,z]=W(18.5,1.72);tecnico.w.g.position.set(x,.28+.93,z);tecnico.w.g.rotation.set(0,0,0);tecnico.w.g.quaternion.setFromUnitVectors(su,dir.set(0,.02,-D*-1).normalize());tecnico.w.piega(.2*q.preme)}
   // piedi veloci sulla scaletta
   atletico??=(()=>{const h=human(null,1,'male_adult_13');tutto.add(h.root);return h})();{const q=scaletta(time),corre=time%7<4,a=corre?verso(-1,0):verso(1,0),[x,z]=W(20.6-q.avanti,-1.35);atletico.giro=(atletico.giro??a)+Math.atan2(Math.sin(a-(atletico.giro??a)),Math.cos(a-(atletico.giro??a)))*Math.min(1,dt*6);atletico.style.suolo=.3;atletico.pose(x,z,atletico.giro,corre?1.9:1.2,0,dt)}}
  tl+=dt;lampo.material.opacity=tl<.12?1-tl/.12:0
 }
 function bersaglia(G,K,time,dt){G.A??=atleta(partita.look||'male_adult_03',K.arma);G.A.vedi(true);if(G.B)G.B.vedi(false);const f=K.A,k=f.dur?Math.min(1,f.t/f.dur):0,m=f.az==='affondo'?affondo(k):null,g=guardia(time,1),X=BERSAGLI[partita.bersagli.dove];G.x=(G.x??X)+(X-(G.x??X))*Math.min(1,dt*9)
  posa(G.A,W(G.x-.09,S.z0+2.32),verso(0,-1),dt,m?{giu:.12+m.giu,braccio:m.braccio,dav:m.davanti,altoD:m.altoD,bac:m.bacino,dietro:m.dietro,die:.14*m.dietro,busto:m.busto,piega:k>.36&&k<.6?.24:0}:{giu:g.giu+.05,altoP:g.tallone})}
}
/** suoni da fare a questa immagine, letti da main.js */
export const suoni=[]
/** l'assalto di chi gioca; bersagli = {dove,acceso,t,presi,tiri} per l'allenamento al muro */
export const partita={K:null,bersagli:null,look:null,pronta:false}
/** comincia un assalto (i = torneo) o l'allenamento ai bersagli (i<0): chi gioca passa al suo schermidore; comandi in act.cmd */
export function sfida(s,i,{nap=()=>{},dopo=()=>{},dillo=()=>{},look}={}){
 const S0=statoScherma(s),muro=i<0,N=muro?null:TORNEI[i],K=nuovoAssalto({arma:S0.arma,st:muro?99:N.st,liv:muro?0:N.liv,seme:Math.floor(s.time*1000)%99991+17,io:true}),P=PEDANE[MIA],via=[s.x,s.z,s.a]
 partita.K=K;if(look)partita.look=look;partita.bersagli=muro?{dove:2,t:0,presi:0,tiri:0,fatto:false,resta:15,spento:.6}:null;giocata.chi=s;s.armed=0;nap();let fine=false,premi=false,oc=null
 const chiudi=r=>{if(fine)return;fine=true;nap();if(s.act===act)s.act=null;partita.K=partita.bersagli=null;giocata.occhio=giocata.vista=null;[s.x,s.z,s.a]=via;s.look=s.a;s.tilt=0;dopo(r)}
 const act=s.act={kind:'relax',scherma:1,x:s.x,z:s.z,a:s.a,y:0,siede:0,t:0,gesto:null,cmd:{},K,muro,
  colpo(){if(act.t-(act.uc??-1)>.12)premi=true;act.uc=act.t},para(l){if(act.t-(act.up??-1)>.12)act.cmd.parata=l;act.up=act.t},smetti(){if(act.t>.6)chiudi({ritiro:true,K,b:partita.bersagli})},
  passo(dt){act.t+=dt;const c=act.cmd||{},b=partita.bersagli
   if(b){K.t+=dt;const f=K.A;if(f.az!=='guardia'){f.t+=dt;if(f.t>=f.dur){f.az='guardia';f.t=0}}b.spento-=dt;b.t+=dt
    if(b.spento<=0&&!b.acceso){b.acceso=true;b.t=0;b.fatto=false;b.dove=(b.dove+1+Math.floor(((s.time*7919)%1)*4))%5}
    if(b.acceso&&premi&&f.az==='guardia'){Object.assign(f,{az:'affondo',t:0,dur:.8});if(!b.fatto){b.fatto=true;b.tiri++;const bene=b.t<.95;if(bene)b.presi++;b.tempo=b.t;setTimeout(()=>suoni.push(bene?'tocco':'vuoto'),300)}}
    if(b.acceso&&(b.t>1.25)){if(!b.fatto)b.tiri++;b.acceso=false;b.spento=.35+((s.time*131)%1)*.7;if(b.tiri>=b.resta)chiudi({b,K})}
   }else{passoAssalto(K,dt,{avanti:c.avanti||0,parata:c.parata||0,affondo:premi});c.parata=0;for(const e of K.eventi){if(e.che==='punto')dillo((K.vince==null?'':'')+(e.chi?'STOCCATA PER '+N.chi.toUpperCase():'STOCCATA TUA!')+' · '+e.come.toUpperCase()+' · '+K.punti.join(' – '),2);if(e.che==='via')dillo('A VOI!',.8)}if(K.fase==='fine'&&K.tf>4.2)chiudi({vinto:K.vince===0,K,i})}
   premi=false
   // telecamera di tre quarti: segue la pedana dal lato dell'arbitro, alle spalle di chi gioca
   const mx=muro?BERSAGLI[partita.bersagli?.dove??2]:P.x+(dove(K.A)*.62+dove(K.B)*.38),E=muro?[18.2,S.z0+5.1,1.95]:[mx-3.35,P.z+2.75,1.9],A=muro?[18.2,S.z0+.6,1.25]:[mx+.75,P.z,1.05];oc??=E.slice();for(let j=0;j<3;j++)oc[j]+=(E[j]-oc[j])*Math.min(1,dt*3.2)
   const [ex,ez]=W(oc[0],oc[1]),[ax,az]=W(A[0],A[1]);giocata.occhio=[ex,.28+oc[2],ez];giocata.vista={cam:giocata.occhio,aim:[ax,.28+A[2],az],mira:1,io:0}
   const [px,pz]=muro?W(18.2,S.z0+2.3):W(P.x+K.A.p,P.z);act.x=s.x=px;act.z=s.z=pz}}
 return act
}
