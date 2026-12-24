// Montagne russe sul mare, accanto alla ruota panoramica: molo, tracciato, inclinazione in curva, tempi dei due treni, ingombri e regole del giro. Le forme stanno in salaottovolante.js.
import {traccia} from './movimenti/traccia.js'
import {discesa} from './movimenti/discesa.js'
import {giocata} from './casino.js'
/** molo della stazione: x0..x1, z0..z1; `varco` = tratto di balaustra aperto per entrarci */
export const MOLO={x0:18,x1:32.7,z0:-166,z1:-136,varco:[-154,-148]}
/** prezzo, sosta in stazione, vagoni per treno, distanza fra i vagoni, velocità sulla catena, pavimento del vagone sopra le rotaie */
export const GIRO={costo:12,sosta:15,vagoni:5,passo:2.42,lenta:4.2,piano:.3,nome:'La Mareggiata'}
/** punti guida del tracciato [x, quota delle rotaie, z]: stazione, salita a catena, discesa, tre dossi, ritorno e freni */
const GUIDA=[[34,0,-147],[34,.1,-138],[34,1.7,-128],[34,8.6,-110],[34,15.8,-92],[34,21.2,-78],[35.5,23.7,-66],[42,23.4,-56.5],[52,21.5,-55],[59.6,18.6,-59.5],[62.3,12.6,-68],[62.6,6.2,-77.5],[62.5,3,-88],[62.5,3.6,-99],[62.5,8,-111],[62.5,11.7,-123.5],[62.5,11.6,-135],[63.3,9.4,-146],[66.6,7.6,-157],[73.2,6.9,-164.6],[81,7.2,-165.4],[87.6,8.6,-159.4],[90.3,10,-149],[90.4,10.6,-137],[90.4,8,-124],[90.4,3.9,-111],[90.4,3.5,-98],[89.6,6.4,-85],[86,9.2,-71],[77,9.4,-60.5],[65.5,8,-58],[54.5,6.2,-62.5],[48.8,4.7,-73],[48,6,-85],[48,7.3,-97],[48,4.7,-109],[48,2.4,-121],[48,1.3,-133],[48,.6,-146],[47.6,.2,-156],[44.6,.05,-163.4],[41,0,-165],[37.4,0,-163.4],[34.4,0,-158],[34,0,-152.5]]
const SU=[0,1,0],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],piu=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],croce=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],uno=v=>{const l=Math.hypot(...v)||1;return v.map(q=>q/l)}
let R=null
/** il tracciato pronto: P punti ogni metro circa, T avanti, S destra, U su (inclinati in curva), V velocità, O orario di passaggio, L lunghezza, giro = secondi di un giro sosta compresa */
export function linea(){
 if(R)return R
 const P=traccia(GUIDA,1),n=P.length;let L=0;const D=P.map((p,j)=>{const q=P[(j+1)%n],l=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);L+=l;return l}),ds=L/n
 const cima=P.reduce((b,p,j)=>p[1]>P[b][1]?j:b,0),freno=P.findIndex((p,j)=>j>n*.6&&p[0]<50&&p[2]<-119)
 // la funzione di Qwen dà la velocità in ogni punto; in stazione si parte e ci si ferma dolcemente
 const V=discesa(P.map(p=>p[1]),ds,cima,freno,GIRO.lenta).V.slice(),A=1.5
 for(let j=0;j<n;j++)V[j]=Math.max(.12,Math.min(V[j],Math.sqrt(2*A*j*ds),Math.sqrt(2*A*(n-j)*ds)))
 const O=[0];for(let j=1;j<=n;j++)O[j]=O[j-1]+2*ds/(V[j-1]+V[j%n])
 // inclinazione: quanta ne serve per tenere i passeggeri sul sedile, poi ammorbidita
 const T=P.map((p,j)=>uno(piu(P[(j+1)%n],P[(j-1+n)%n],-1))),S0=T.map(t=>uno(croce(t,SU))),piega=T.map((t,j)=>{const k=piu(T[(j+1)%n],T[(j-1+n)%n],-1).map(q=>q/2/ds);return Math.max(-1.05,Math.min(1.05,Math.atan(V[j]*V[j]*dot(k,S0[j])/9.81)*.9))})
 let B=piega;for(let g=0;g<3;g++)B=B.map((_,j)=>{let s=0;for(let i=-5;i<=5;i++)s+=B[(j+i+n)%n];return s/11})
 const S=[],U=[];T.forEach((t,j)=>{const v=croce(S0[j],t),c=Math.cos(B[j]),s=Math.sin(B[j]);U[j]=[0,1,2].map(i=>v[i]*c+S0[j][i]*s);S[j]=[0,1,2].map(i=>S0[j][i]*c-v[i]*s)})
 return R={P,T,S,U,V,O,B,n,L,ds,cima,freno,giro:O[n]+GIRO.sosta}
}
/** stato comune con la grafica: orologio e treno del giocatore (-1 nessuno) */
export const treni={t:0,k:-1,act:null,condivisa:false,rete:false}
/** metri percorsi dal treno k (0 o 1) e velocità; ferma = in stazione. I due treni stanno a mezzo giro l'uno dall'altro */
export function treno(k,t=treni.t){
 const r=linea(),u=(((t+k*r.giro/2)%r.giro)+r.giro)%r.giro;if(u<GIRO.sosta)return {s:0,v:0,ferma:true,u}
 const w=u-GIRO.sosta;let a=0,b=r.n;while(b-a>1){const m=a+b>>1;if(r.O[m]<=w)a=m;else b=m}
 const q=(w-r.O[a])/(r.O[b]-r.O[a]),v0=r.V[a],v1=r.V[b%r.n];return {s:(a+q*(2*v0+(v1-v0)*q)/(v0+v1))*r.ds,v:v0+(v1-v0)*q,ferma:false,u}
}
/** posto sul binario a s metri dalla fermata: p, T avanti, S destra, U su */
export function luogo(s){
 const r=linea(),x=((s/r.ds)%r.n+r.n)%r.n,a=Math.floor(x)%r.n,b=(a+1)%r.n,q=x-Math.floor(x),m=(A,B)=>[0,1,2].map(i=>A[i]+(B[i]-A[i])*q),T=uno(m(r.T[a],r.T[b])),U0=m(r.U[a],r.U[b]),S=uno(croce(T,U0))
 return {p:m(r.P[a],r.P[b]),T,S,U:croce(S,T)}
}
/** vagone i del treno k */
export const vagone=(k,i,t)=>luogo(treno(k,t).s-i*GIRO.passo)
/** treno fermo in stazione da cui si può ancora salire, o -1 */
export const pronto=(margine=2.5)=>[0,1].findIndex(k=>{const q=treno(k);return q.ferma&&q.u<GIRO.sosta-margine&&q.u>.6})
/** secondi all'arrivo del prossimo treno */
export const attesa=()=>Math.max(1,Math.ceil(Math.min(...[0,1].map(k=>{const u=treno(k).u;return linea().giro-u}))))
/** avanza i treni; `ora` = secondi dell'orologio comune quando si gioca in compagnia */
export function muovi(dt,ora=null){
 if(treni.k>=0&&giocata.chi?.act!==treni.act){treni.k=-1;treni.act=null;giocata.occhio=giocata.vista=null}
 treni.condivisa=ora!=null;treni.t=ora!=null?ora%linea().giro:(treni.t+dt)%linea().giro
}
/** qui si cammina: varco, bordo del molo e stazione */
export const suMolo=(x,z)=>x>14&&x<MOLO.x1-.3&&z>MOLO.z0+.35&&z<MOLO.z1-.35
/** punto d'azione sulla banchina, o null */
export const postoTreno=s=>{
 if(s.x<28.4||s.x>MOLO.x1||s.z<-159||s.z>-145)return null
 return pronto()>=0?{act:'montagne',costo:GIRO.costo,label:'Sali su «'+GIRO.nome+'» · '+GIRO.costo+' CR',x:s.x,z:s.z}:{act:'montagne',aspetta:1,label:'Il treno arriva tra '+attesa()+' s',x:s.x,z:s.z}
}
/** posto del passeggero: vagone di testa, a sinistra */
const LATO=-.36
/** si sale in testa al treno; si scende da soli quando torna in stazione */
export function sali(s,{nap=()=>{},dopo=()=>{},dillo=()=>{}}={}){
 const k=pronto(.4);if(k<0)return null
 let fine=false,partito=false,detto=0,era=null;const da={x:Math.min(s.x,MOLO.x1-.7),z:s.z};giocata.chi=s;s.armed=0;nap();treni.k=k
 if(!treni.condivisa){const u=treno(k).u;treni.t+=Math.max(0,GIRO.sosta-3-u)}
 const giu=giro=>{if(fine)return;fine=true;nap();if(s.act===act)s.act=null;treni.k=-1;treni.act=null;giocata.occhio=giocata.vista=null;s.x=da.x;s.z=da.z;s.a=s.look=-Math.PI/2;s.tilt=0;dopo(giro)}
 const segui=()=>{const q=vagone(k,0),h=Math.atan2(q.T[0],-q.T[2]);act.x=s.x=q.p[0]+q.S[0]*LATO;act.z=s.z=q.p[2]+q.S[2]*LATO;act.y=q.p[1]+GIRO.piano;s.a=act.a=h;if(era!=null)s.look=(s.look??h)+Math.atan2(Math.sin(h-era),Math.cos(h-era));era=h}
 const act=s.act=treni.act={kind:'relax',montagne:1,x:s.x,z:s.z,a:s.a,y:0,siede:1,alto:.42,t:0,v:0,gesto:null,libero:true,
  ferma(){const q=treno(k);if(act.t<1)return;if(q.ferma)giu(partito);else if(act.t>detto){detto=act.t+4;dillo('BARRA CHIUSA · SI SCENDE ALL’ARRIVO')}},
  passo(dt){act.t+=dt;segui();const q=treno(k);act.v=0;act.corsa=q.v;if(!q.ferma)partito=true;else if(partito)giu(true)}}
 segui();s.look=s.a;s.tilt=.04;return act
}
/** occhio e direzione di chi è a bordo, inclinati con il treno; `look` e `tilt` sono quelli del giocatore, `h` la direzione del treno quando lo sguardo è stato aggiornato */
export function occhio(k,look,tilt,h=look){
 const q=vagone(k,0),g=Math.max(-2.6,Math.min(2.6,Math.atan2(Math.sin(look-h),Math.cos(look-h)))),t=Math.max(-1,Math.min(1,tilt||0)),c=Math.cos(t),E=[0,1,2].map(i=>q.p[i]+q.S[i]*LATO+q.U[i]*(GIRO.piano+1.13)+q.T[i]*.02)
 return {E,A:[0,1,2].map(i=>E[i]+q.T[i]*Math.cos(g)*c+q.S[i]*Math.sin(g)*c-q.U[i]*Math.sin(t)),U:q.U}
}
/** un altro giocatore seduto sul treno: il suo posto {x,y,z}, altrimenti null */
export function passeggeroTreno(x,z,n=0){
 if(x<MOLO.x1+.2||x>95||z<-170||z>-48||!R)return null
 for(const k of [0,1]){const q=vagone(k,0),X=q.p[0]+q.S[0]*LATO,Z=q.p[2]+q.S[2]*LATO;if(Math.hypot(X-x,Z-z)<7){const l=n%2?-LATO:LATO;return {x:q.p[0]+q.S[0]*l,y:q.p[1]+GIRO.piano,z:q.p[2]+q.S[2]*l}}}
 return null
}
// ---- sostegni e ingombri ----
let PALI=null
/** sostegni: {x,z,y = quota in cima, gamba:[x,z] piede del puntone a pelo d'acqua, o niente}; saltano dove sotto passa un altro tratto */
export function pali(){
 if(PALI)return PALI
 const r=linea(),liberi=(x,z,y0,y1,j)=>r.P.every((p,i)=>{const d=Math.min(Math.abs(i-j),r.n-Math.abs(i-j));return d<6||p[1]<y0-1.4||p[1]>y1+1.2||Math.hypot(p[0]-x,p[2]-z)>1.75})
 PALI=[]
 for(let j=3;j<r.n;j+=9){
  const p=r.P[j];if(p[0]<36&&p[2]<-137)continue
  let q=null;for(const e of [0,2,-2,4,-4]){const i=(j+e+r.n)%r.n,c=r.P[i].map((v,a)=>v-r.U[i][a]*.62);if(liberi(c[0],c[2],-6,c[1],i)){q={j:i,x:c[0],y:c[1],z:c[2]};break}}
  if(!q)continue
  // i sostegni alti hanno un puntone verso l'esterno
  if(q.y>7){const h=r.S[q.j],l=Math.hypot(h[0],h[2]),ap=(q.y+1.4)*.24;for(const s of [1,-1]){const X=q.x+h[0]/l*ap*s,Z=q.z+h[2]/l*ap*s;if(X<20)continue;let ok=true;for(let k=0;k<=1;k+=.1)if(!liberi(q.x+(X-q.x)*k,q.z+(Z-q.z)*k,q.y-(q.y+1.4)*k-.6,q.y-(q.y+1.4)*k+.6,q.j))ok=false;if(ok){q.gamba=[X,Z];break}}}
  PALI.push(q)
 }
 return PALI
}
/** ingombri: `m(x,z,semix,semiz,chi)`; auto e barche non entrano, a piedi si passa dal varco */
export function moloSolids(m){
 const {x0,x1,z0,z1,varco:[a,b]}=MOLO,cx=(x0+x1)/2,cz=(z0+z1)/2,hx=(x1-x0)/2,hz=(z1-z0)/2
 m(17.74,cz,3,hz,'car');m(cx+1.8,cz,hx+1.8,hz,'car')
 m(15,(z0+a)/2,.28,(a-z0)/2,'foot');m(15,(b+z1)/2,.28,(z1-b)/2,'foot');for(const z of [a,b])m(15,z,.32,.32,'foot')
 m(x1,cz,.16,hz,'foot');for(const z of [z0,z1])m(cx-1.5,z,hx+1.5,.28,'foot')
 // biglietteria, colonne della pensilina
 m(BIGLIETTI.x,BIGLIETTI.z,1.5,1.5);for(const z of COLONNE)m(29.6,z,.2,.2)
 for(const p of pali()){m(p.x,p.z,.42,.42);if(p.gamba)m(...p.gamba,.42,.42)}
}
export const BIGLIETTI={x:22,z:-159.5},COLONNE=[-161,-154.5,-148,-141.5]
