// Gli aerei di linea: ognuno ripete all'infinito avvicinamento, atterraggio, rullaggio, sosta, spinta indietro, decollo. È tutto funzione del tempo: niente stato, stessa scena per tutti. Solo conti.
import {PIAZZOLE,PISTA,RACC,CORSIA,RACCORDI,VOLI} from './aeroporto.js'
import {dayClock} from './light.js'
const PI=Math.PI,Z=PISTA.z
/** durata di un giro completo, in secondi */
export const CICLO=660
/** aereo, lunghezza, piazzola, ritardo nel ciclo; `alt` si alterna a ogni giro; rag = raggio della fusoliera, porta = metri dal muso alla porta davanti */
export const AEREI=[{k:'b733',l:33.4,ap:28.7,st:0,da:0},{k:'b738',l:39.5,ap:35.9,st:1,da:220},{k:'a330',alt:'b787',l:63.7,ap:60,st:2,da:440}]
/** punti [[x,z]…] con gli angoli raccordati da archi di raggio r */
export function raggiata(P,r=22,passo=2){
 const o=[P[0]]
 for(let i=1;i<P.length-1;i++){
  const [a,b,c]=[P[i-1],P[i],P[i+1]],lu=Math.hypot(a[0]-b[0],a[1]-b[1]),lv=Math.hypot(c[0]-b[0],c[1]-b[1]),u=[(a[0]-b[0])/lu,(a[1]-b[1])/lu],v=[(c[0]-b[0])/lv,(c[1]-b[1])/lv],ang=Math.acos(Math.max(-1,Math.min(1,u[0]*v[0]+u[1]*v[1])));if(ang>3.1){o.push(b);continue}
  const t=Math.min(r/Math.tan(ang/2),lu*.49,lv*.49),R=t*Math.tan(ang/2),h=R/Math.sin(ang/2),m=[u[0]+v[0],u[1]+v[1]],lm=Math.hypot(...m),C=[b[0]+m[0]/lm*h,b[1]+m[1]/lm*h],a0=Math.atan2(b[1]+u[1]*t-C[1],b[0]+u[0]*t-C[0]);let da=Math.atan2(b[1]+v[1]*t-C[1],b[0]+v[0]*t-C[0])-a0;da=Math.atan2(Math.sin(da),Math.cos(da));const n=Math.max(4,Math.round(R*Math.abs(da)/passo));for(let k=0;k<=n;k++)o.push([C[0]+R*Math.cos(a0+da*k/n),C[1]+R*Math.sin(a0+da*k/n)])
 }
 o.push(P.at(-1));return o
}
/** infittisce una linea a passo costante e ne dà posizione, direzione e curvatura */
function linea(P,passo=1){
 const o=[];for(let i=1;i<P.length;i++){const [a,b]=[P[i-1],P[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/passo));for(let k=0;k<n;k++)o.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}o.push(P.at(-1))
 let s=0;const q=o.map((p,i)=>{const a=o[Math.max(0,i-3)],b=o[Math.min(o.length-1,i+3)];if(i)s+=Math.hypot(p[0]-o[i-1][0],p[1]-o[i-1][1]);return {x:p[0],z:p[1],a:Math.atan2(b[0]-a[0],-(b[1]-a[1])),s}});for(let i=1;i<q.length;i++){while(q[i].a-q[i-1].a>PI)q[i].a-=2*PI;while(q[i].a-q[i-1].a<-PI)q[i].a+=2*PI}
 q.forEach((p,i)=>{const a=q[Math.max(0,i-4)],b=q[Math.min(q.length-1,i+4)];p.k=Math.abs(b.a-a.a)/Math.max(.1,b.s-a.s)});return q
}
/** percorre una linea rispettando velocità massima, curve, accelerazione e frenata: aggiunge punti {t,x,z,a,v} a L */
function percorri(L,P,{v0=0,v1=0,vmax=12,acc=.9,fren=1.1,curva=5.5,indietro=0,fase}){
 const q=linea(P),n=q.length,v=q.map(p=>p.k>.012?Math.min(vmax,curva):vmax);v[0]=Math.min(v[0],Math.max(v0,.25));v[n-1]=Math.max(v1,.25);for(let i=1;i<n;i++)v[i]=Math.min(v[i],Math.sqrt(v[i-1]**2+2*acc*(q[i].s-q[i-1].s)));for(let i=n-2;i>=0;i--)v[i]=Math.min(v[i],Math.sqrt(v[i+1]**2+2*fren*(q[i+1].s-q[i].s)))
 let t=L.at(-1)?.t??0;for(let i=0;i<n;i++){if(i)t+=(q[i].s-q[i-1].s)/((v[i]+v[i-1])/2);L.push({t,x:q[i].x,z:q[i].z,y:0,b:0,a:q[i].a+(indietro?PI:0),v:indietro?-v[i]:v[i],f:fase})}
}
const fermo=(L,s,fase)=>{const p=L.at(-1);L.push({...p,t:p.t+.01,v:0,f:fase},{...p,t:p.t+s,v:0,f:fase})}
/** il giro completo di un aereo: arrivo nei primi secondi, sosta, partenza alla fine del ciclo */
function traccia(A){
 const p=PIAZZOLE[A.st],cx=p.muso+A.l/2,arr=[],par=[],T0=-770,V=64,scende=Math.tan(3*PI/180)
 // avvicinamento da ovest: 42 secondi in discesa, richiamata sulla soglia
 for(let i=0;i<=84;i++){const t=i/2,x=T0-V*(42-t),d=T0-x,h=Math.max(0,(d-90)*scende)+(d<260?Math.max(0,d/260)**2*3:3);arr.push({t,x,z:Z,y:h,b:d>240?.03:.03+.075*(1-d/240),a:PI/2,v:V,f:'arrivo'})}
 // frenata: il muso scende nei primi secondi, poi si rulla fino alla piazzola
 {const L=[{t:42}],q=RACCORDI[2];percorri(L,raggiata([[T0,Z],[q,Z],[q,RACC.z],[CORSIA,RACC.z],[CORSIA,p.z],[cx,p.z]]),{v0:V,vmax:V,fren:2.7,curva:6,fase:'rulla'});
  // dopo la pista si va piano: si rifà il tratto finale con la velocità da rullaggio
  let lento=0,dt=0;for(let i=2;i<L.length;i++){const a=L[i-1],b=L[i],d=Math.hypot(b.x-a.x,b.z-a.z);if(!lento&&(b.z<Z-4||b.v<9))lento=1;if(lento){const w=Math.min(b.v,9.5);b.v=w}b.t=(i>2?a.t:42)+d/Math.max(.25,((a.v??V)+b.v)/2)}
  for(const s of L.slice(2)){const g=s.t-42;s.b=.105*Math.max(0,1-g/4);if(s.x<-150&&s.z>Z-3)s.f='atterra';arr.push(s)}}
 const fine=arr.at(-1).t
 // partenza: spinta indietro, attesa, rullaggio fino alla testata 09, corsa e salita
 par.push({t:0,x:cx,z:p.z,a:-PI/2,v:0,y:0,b:0,f:'spinta'});const giu=p.z-(p.z<740?38:48);percorri(par,raggiata([[cx,p.z],[CORSIA,p.z],[CORSIA,giu]]),{vmax:2.6,acc:.35,fren:.5,curva:2.2,indietro:1,fase:'spinta'});for(let i=1;i<par.length;i++)while(par[i].a-par[i-1].a>PI)par[i].a-=2*PI
 fermo(par,9,'avvio');{const L=[{t:par.at(-1).t}];percorri(L,raggiata([[CORSIA,giu],[CORSIA,RACC.z],[RACCORDI[0],RACC.z],[RACCORDI[0],Z],[RACCORDI[0]+30,Z]]),{vmax:14,curva:6.5,fase:'rulla'});par.push(...L.slice(1))}fermo(par,7,'attesa')
 {const a0=2.55,q=par.at(-1);let t=0,x=q.x,v=0,y=0,b=0,su=0;const dt=.25;while(t<62){t+=dt;if(v>66)b=Math.min(y>3?.2:.15,b+dt*.05);v=Math.min(y>40?118:92,v+(y>4?1.5:a0)*dt);if(v>71&&b>.12)su=Math.min(.16,su+dt*.035);x+=v*Math.cos(su)*dt;y+=v*Math.sin(su)*dt;par.push({t:q.t+t,x,z:Z,y,b,a:PI/2,v,f:y>.2?'sale':'decolla'})}}
 const lungo=par.at(-1).t,da=CICLO-lungo,L=[...arr,{...arr.at(-1),t:fine+.01,v:0,f:'sosta'},{...arr.at(-1),t:da-.01,v:0,f:'sosta'},...par.map(s=>({...s,t:s.t+da}))];for(let i=1;i<L.length;i++){while(L[i].a-L[i-1].a>PI)L[i].a-=2*PI;while(L[i].a-L[i-1].a<-PI)L[i].a+=2*PI}
 return {L,arriva:fine,parte:da,stacca:da+par.find(s=>s.f==='sale').t}
}
export const TRACCE=AEREI.map(traccia)
/** orologio degli aerei: salto = secondi aggiunti quando si sale a bordo e l'attesa si salta */
export const orologio={salto:0,t:0}
const cursore=AEREI.map(()=>0)
/** dove sta l'aereo i al tempo dato: {x,y,z,a,b beccheggio,v,f fase,u tempo nel ciclo,n numero di giro,k modello} */
export function volo(i,time=orologio.t,o={}){
 const A=AEREI[i],{L}=TRACCE[i],T=time+orologio.salto+A.da,n=Math.floor(T/CICLO),u=T-n*CICLO;let c=cursore[i];if(L[c].t>u)c=0;while(c<L.length-2&&L[c+1].t<=u)c++;cursore[i]=c
 const p=L[c],q=L[c+1],k=Math.min(1,Math.max(0,(u-p.t)/Math.max(1e-4,q.t-p.t)));for(const s of ['x','y','z','a','b','v'])o[s]=p[s]+(q[s]-p[s])*k;o.f=p.f;o.u=u;o.n=n;o.k=A.alt&&n%2?A.alt:A.k;return o
}
/** secondi che mancano alla spinta indietro dell'aereo i (0 se è già in movimento per partire) */
export const manca=(i,time=orologio.t)=>{const T=time+orologio.salto+AEREI[i].da,u=((T%CICLO)+CICLO)%CICLO;return TRACCE[i].parte-u}
/** destinazione del volo di quell'aereo in quel giro */
export const meta=(i,n)=>VOLI[((i+n*3)%6+6)%6]
const ore=t=>{const m=Math.floor((((t%1)+1)%1)*1440);return String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
/** righe del tabellone: prossime partenze con orario del gioco, volo, destinazione, uscita, stato */
export function tabella(time){
 const R=[];AEREI.forEach((A,i)=>{const T=time+orologio.salto+A.da,n=Math.floor(T/CICLO),u=T-n*CICLO;for(let k=0;k<3;k++){const s=TRACCE[i].parte+k*CICLO-u;if(s<-70)continue;const v=meta(i,n+k),arr=TRACCE[i].arriva;R.push([s,ore(dayClock.t+s/dayClock.len),v.v,v.n,PIAZZOLE[A.st].varco||'R3',s<0?'PARTITO':s<25?'CHIUSO':!k&&u>arr&&s<110?'IMBARCO':!k&&u>arr?'APERTO':'IN ORARIO'])}})
 return R.sort((a,b)=>a[0]-b[0]).slice(0,8).map(r=>r.slice(1))
}
