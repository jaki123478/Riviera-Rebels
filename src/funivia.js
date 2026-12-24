// Funivia del Belvedere, dalla riva del lago (borgo) alla terrazza panoramica: tracciato, funi, ingombri, regole del viaggio. Le forme stanno in salafunivia.js, il movimento in movimenti/funivia.js.
import {FUNIVIA,hill} from './hills.js'
import {statoCabina} from './movimenti/funivia.js'
import {giocata} from './casino.js'
const {A,B,quote}=FUNIVIA,D=Math.hypot(B[0]-A[0],B[1]-A[1]),dx=(B[0]-A[0])/D,dz=(B[1]-A[1])/D
/** prezzo di una corsa, passo dell'orologio (con 7 m/s di base: 10,5 m/s), dove si ferma la cabina, pavimento, altezza della fune e di quanto la cabina sta sotto */
export const CORSA={costo:8,passo:1.5,ferma:2.6,piano:.665,fune:4.78,morsa:4.045,corsia:3,sosta:12}
/** le due stazioni: centro, quota, angolo (il davanti, +z, guarda lungo la linea) */
export const STAZIONI=[{x:A[0],z:A[1],y:quote[0],a:Math.atan2(dx,dz),nome:'Borgo Pineta'},{x:B[0],z:B[1],y:quote[1],a:Math.atan2(-dx,-dz),nome:'Belvedere'}]
/** piloni: distanza dalla stazione bassa e altezza; la quota è quella del terreno */
export const PILONI=[[24,11],[210,13],[310,13],[436,11]].map(([u,h])=>({u,h,...punto(u,0),y:Math.min(...[-1.5,0,1.5].map(v=>{const p=punto(u,v);return hill(p.x,p.z)}))}))
export const LUNGA=D
/** punto a terra a u metri dalla stazione bassa e v metri di lato */
export function punto(u,v){return {x:A[0]+dx*u+dz*v,z:A[1]+dz*u-dx*v}}
/** dal mondo alla linea: u lungo, v di lato */
export const linea=(x,z)=>({u:(x-A[0])*dx+(z-A[1])*dz,v:(x-A[0])*dz-(z-A[1])*dx})

// ---- la fune: campate con la freccia, poi ammorbidita sui rulli ----
const PASSO=1,grezza=u=>{
 const P=[[8.65,quote[0]+CORSA.fune],...PILONI.map(p=>[p.u,p.y+p.h+.02]),[D-8.65,quote[1]+CORSA.fune]]
 if(u<=P[0][0])return P[0][1];if(u>=P.at(-1)[0])return P.at(-1)[1]
 let i=0;while(u>P[i+1][0])i++;const [a,ya]=P[i],[b,yb]=P[i+1],L=b-a,k=(u-a)/L;return ya+(yb-ya)*k-4*.00012*L*L*k*(1-k)
}
const quota=[];for(let i=0;i<=Math.ceil(D/PASSO);i++){let s=0;for(let j=-2;j<=2;j++)s+=grezza(i*PASSO+j*.6);quota.push(s/5)}
/** altezza della fune a u metri */
export function fune(u){const k=Math.min(quota.length-1.001,Math.max(0,u/PASSO)),i=Math.floor(k);return quota[i]+(quota[i+1]-quota[i])*(k-i)}
// lunghezza vera lungo la fune, dalla fermata bassa a quella alta
const u0=CORSA.ferma,u1=D-CORSA.ferma,N=900,arco=[0];for(let i=1;i<=N;i++){const h=(u1-u0)/N,a=u0+h*(i-1);arco.push(arco[i-1]+Math.hypot(h,fune(a+h)-fune(a)))}
/** metri di fune tra le due fermate */
export const TRATTA=arco[N]
const doveU=s=>{let a=0,b=N;while(b-a>1){const m=a+b>>1;if(arco[m]<=s)a=m;else b=m}return u0+(u1-u0)/N*(a+(s-arco[a])/(arco[b]-arco[a]))}

// ---- le due cabine: una sale mentre l'altra scende ----
/** stato comune con la grafica: orologio, metri percorsi dalla prima cabina, velocità, porte 0-1, cabina del giocatore (-1 nessuna), stazione vicina */
export const funivia={t:0,s:0,v:0,porte:0,verso:1,k:-1,arrivi:0,act:null}
const META=CORSA.sosta+durata();function durata(){const V=7,A=.7;return 2*V/A+(TRATTA-V*V/A)/V}
/** cabina c (0 o 1): posto della morsa, quota del pavimento di base, angolo, pendenza */
export function cabina(c,s=funivia.s){
 const u=doveU(Math.min(TRATTA,Math.max(0,c?TRATTA-s:s))),p=punto(u,c?-CORSA.corsia:CORSA.corsia),y=fune(u)
 return {x:p.x,z:p.z,y:y-CORSA.morsa,u,a:STAZIONI[0].a+(c?Math.PI:0),pend:(fune(u+.7)-fune(u-.7))/1.4}
}
/** quale cabina è ferma alla stazione i, o -1 se sono in viaggio */
export const inStazione=i=>funivia.v>0||funivia.s>1&&funivia.s<TRATTA-1?-1:(funivia.s<1)===(i===0)?0:1
/** quanto corre l'orologio quando qualcuno aspetta in stazione: svelto finché le cabine sono lontane, poi normale */
const svelto=u=>{const s=statoCabina(u,TRATTA).s;return CORSA.passo+Math.min(3.5,Math.min(TRATTA-s,1e3)/55)}
/** secondi veri all'arrivo della prossima cabina */
export const attesa=(r=0)=>{let u=funivia.t%META,t=0;if(r)t=(META-u)/r;else while(u<META&&t<90){u+=.5*(u>CORSA.sosta?svelto(u):CORSA.passo);t+=.5}return Math.max(1,Math.ceil(t))}
/** coordinate dentro la stazione i: x di lato, z verso l'uscita */
export function dentro(i,x,z){const q=STAZIONI[i],s=Math.sin(q.a),c=Math.cos(q.a),X=x-q.x,Z=z-q.z;return {x:X*c-Z*s,z:X*s+Z*c}}
const fuori=(i,x,z)=>{const q=STAZIONI[i],s=Math.sin(q.a),c=Math.cos(q.a);return {x:q.x+x*c+z*s,z:q.z-x*s+z*c}}
const qui=(x,z,r)=>STAZIONI.findIndex(q=>Math.abs(q.x-x)<r&&Math.abs(q.z-z)<r)
/** avanza le cabine. `chi` = {x,z} del giocatore, `ora` = secondi dell'orologio comune quando si gioca in compagnia (così tutti vedono le stesse cabine) */
export function muovi(dt,chi=null,ora=null){
 if(funivia.k>=0&&giocata.chi?.act!==funivia.act){funivia.k=-1;funivia.act=null}
 if(ora!=null)funivia.t=ora*CORSA.passo%(2*META)
 else{
  // senza nessuno a bordo la cabina aspetta con le porte aperte chi è in stazione; se è in viaggio si sbriga
  const vicino=chi&&funivia.k<0&&qui(chi.x,chi.z,26)>=0,u=funivia.t%META,aperta=u>1.6&&u<CORSA.sosta-1.6
  if(!(vicino&&aperta))funivia.t+=dt*(vicino&&u>CORSA.sosta?svelto(u):CORSA.passo)
 }
 Object.assign(funivia,statoCabina(funivia.t,TRATTA))
}
/** punto d'azione davanti ai cancelletti, o null */
export const postoFunivia=s=>{
 const i=qui(s.x,s.z,16);if(i<0)return null
 const p=dentro(i,s.x,s.z);if(Math.abs(p.x)>1.75||p.z<-1.7||p.z>5.6)return null
 const c=inStazione(i);return c>=0&&funivia.porte>.5?{act:'funivia',costo:CORSA.costo,i,label:'Sali in cabina per '+STAZIONI[1-i].nome+' · '+CORSA.costo+' CR',x:s.x,z:s.z}:{act:'funivia',aspetta:1,label:'La cabina arriva tra '+attesa(funivia.condivisa?CORSA.passo:0)+' s',x:s.x,z:s.z}
}
/** si sale: la cabina parte, si guarda dove si vuole, all'arrivo si scende da soli nell'altra stazione */
export function sali(s,i,{nap=()=>{},dopo=()=>{},dillo=()=>{},insieme=false}={}){
 const c=inStazione(i);if(c<0)return null
 let fine=false,viaggio=false,detto=0;giocata.chi=s;s.armed=0;nap();funivia.k=c
 // da soli si parte subito: restano tre secondi di sosta
 if(!insieme){const u=funivia.t%META;funivia.t+=Math.max(0,CORSA.sosta-4.5-u);Object.assign(funivia,statoCabina(funivia.t,TRATTA))}
 const giu=k=>{if(fine)return;fine=true;nap();const p=dentro(k,s.x,s.z),q=fuori(k,Math.sign(p.x)*.75,CORSA.ferma);if(s.act===act)s.act=null;funivia.k=-1;funivia.act=null;s.x=q.x;s.z=q.z;s.a=s.look=Math.PI-STAZIONI[k].a;s.tilt=0;dopo(k,k!==i)}
 const segui=()=>{const p=cabina(c);act.x=s.x=p.x;act.z=s.z=p.z;s.a=act.a=a;act.y=p.y}
 const a=Math.PI-STAZIONI[i].a
 const act=s.act=funivia.act={kind:'relax',funivia:1,x:s.x,z:s.z,a,y:0,siede:0,t:0,v:0,gesto:null,libero:true,
  ferma(){if(act.t<1)return;if(!viaggio&&funivia.porte>.3)giu(i);else if(act.t>detto){detto=act.t+4;dillo('SI SCENDE ALL’ARRIVO · '+attesa(CORSA.passo)+' s')}},
  passo(dt){act.t+=dt;segui();if(funivia.v>0)viaggio=true;if(viaggio&&funivia.v===0&&funivia.porte>.9)giu(1-i)}}
 segui();s.look=a;s.tilt=.05;return act
}

// ---- terreno e ingombri ----
/** quota del pavimento dentro la stazione (corridoio e gradini), o null se si è fuori */
export function piano(x,z){
 const i=qui(x,z,15);if(i<0)return null
 const p=dentro(i,x,z);if(Math.abs(p.x)>1.76||p.z<-1.8||p.z>10.9)return null
 return STAZIONI[i].y+CORSA.piano*Math.min(1,(10.9-p.z)/1.96)
}
const POSTI=[[.72,-.22],[-.72,.22],[-.3,-.72],[.3,.72]]
/** un altro giocatore fermo sulla corsia di una cabina che gli passa accanto è un passeggero: il suo posto in piedi dentro la cabina (x, y dei piedi, z), altrimenti null. n = numero del giocatore */
export function passeggero(x,z,n=0,cammina=0){
 const p=linea(x,z);if(cammina>.4||p.u<1||p.u>D-1||Math.abs(Math.abs(p.v)-CORSA.corsia)>.15)return null
 const c=cabina(p.v>0?0:1);if(Math.abs(c.u-p.u)>5)return null
 const [a,b]=POSTI[n%4],s=Math.sin(c.a),k=Math.cos(c.a);return {x:c.x+a*k+b*s,y:c.y+.34,z:c.z-a*s+b*k}
}
/** ostacoli solidi nel formato di solid.js */
export function ingombriFunivia(box){
 const o=[],mette=(i,x,z,w,l,altro)=>{const p=fuori(i,x,z);o.push({...box(p.x,p.z,w,l),a:-STAZIONI[i].a,mat:'muro',...altro})}
 for(const i of [0,1]){
  for(const e of [-1,1]){mette(i,e*3.82,-.5,2.12,9.45);mette(i,e*3.2,11,1.45,2.05)}
  mette(i,0,-5.8,1.7,4.15);for(const x of [-1.28,0,1.28])mette(i,x,6.38,.195,.655)
  mette(i,0,-.42,.66,1.02);mette(i,0,9.9,1.72,1,{only:'car'})
 }
 for(const p of PILONI)o.push({...box(p.x,p.z,1.6,1.6),a:-STAZIONI[0].a,mat:'muro'})
 return o
}
