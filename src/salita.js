// Salire e scendere da auto e moto come fa una persona vera: la mano tira la maniglia, entra prima la gamba interna,
// il busto si china sotto al tetto, il bacino scivola sul sedile, la seconda gamba segue e la mano richiude lo sportello.
// Qui c'è solo la coreografia (numeri): coordinate del veicolo, x destra, y su, z dietro; lato guida a x negativa.
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v
/** valore di una traccia [[t,v],…]: curva morbida che resta ferma dove due punti sono uguali (v numero o lista) */
export function traccia(K,t){
 const n=K.length;if(t<=K[0][0])return K[0][1];if(t>=K[n-1][0])return K[n-1][1]
 let i=0;while(K[i+1][0]<=t)i++
 const h=K[i+1][0]-K[i][0],u=(t-K[i][0])/h,lista=Array.isArray(K[0][1]),g=(k,j)=>lista?K[k][1][j]:K[k][1]
 const s=(k,j)=>k<0||k>=n-1?0:(g(k+1,j)-g(k,j))/(K[k+1][0]-K[k][0]),m=(k,j)=>{const a=s(k-1,j),b=s(k,j);return a*b<=0?0:2*a*b/(a+b)}
 const f=j=>{const p=g(i,j),q=g(i+1,j),a=m(i,j)*h,b=m(i+1,j)*h;return p+u*a+u*u*(3*(q-p)-2*a-b)+u*u*u*(2*(p-q)+a+b)}
 return lista?K[i][1].map((_,j)=>f(j)):f(0)
}
import {posa,segui} from './portiere.js'
const G=Math.PI/180
/** durata di entrata e uscita, e da quando chi ha fretta può già partire */
export const TEMPI={entra:2.05,pronto:1.72,esce:2.05,libero:1.32,sale:1.35,scende:1.2,scorre:.55}
/** un punto dello sportello aperto di k (0-1): r = distanza dal bordo davanti, fuori = verso l'esterno */
const porta=(q,k,r,fuori,y)=>segui(posa(q.ap||{tipo:'battente',hw:q.hw,z0:q.cz},k,-1),[q.cx-fuori,y,q.cz+r])
/** le porte che si alzano: la mano le segue solo finché ci arriva, poi si appoggia al bordo del tetto */
const inAlto=q=>q.ap&&q.ap.tipo!=='battente',arriva=(p,q)=>cl((1.05-Math.hypot(p[0]-q.sx+.18,p[1]-q.sy-.55,p[2]-q.sz))/.3)
/** dove ci si ferma per aprire lo sportello */
export const davanti=q=>inAlto(q)?[-q.hw-.5,q.sz+.6]:[-q.hw-.52,q.cz+q.L*.9+.42]
const dentro=q=>{const k=q.k||1;return {L:[q.sx-.13,q.sy+.03,q.sz-.8*k],R:[q.sx+.13,q.sy+.03,q.sz-.8*k],vL:[q.sx-.14,q.sy+.42,q.sz-.42],vR:[q.sx+.14,q.sy+.42,q.sz-.42]}}
/** entrata: t secondi da quando si è davanti allo sportello */
export function entra(t,q){
 const [ax,az]=davanti(q),W=-q.hw,D=dentro(q),b=q.basso,Z=q.sz,soglia=q.soglia,su=inAlto(q),apri=traccia(su?[[.2,0],[.74,1],[1.42,1],[1.96,0]]:[[.2,0],[.58,1],[1.5,1],[1.92,0]],t),th=apri
 const [x,z]=traccia([[0,[ax,az]],[.26,[ax,az]],[.58,[W-.42,Z+.4]],[.86,[W-.22,Z+.1]],[1.1,[W+.16,Z+.05]],[1.38,[q.sx,Z]]],t)
 const maniglia=porta(q,th,q.L*.86,.07,q.my),bordo=su?[W+.2,Math.min(1.24,(q.ap.tetto||1.15)),Z-.22]:porta(q,th,q.L*.8,.0,q.by),interna=porta(q,th,q.L*(su?.72:.55),-.1,su?q.my-.2:q.my)
 const kb=traccia([[.5,0],[.7,1],[1.24,1],[1.44,0]],t),ki=traccia([[1.3,0],[1.5,1],[1.86,1],[2,0]],t)*(su?arriva(interna,q):1),mL=mischia(mischia(mischia(D.vL,maniglia,t<.62?1:0),bordo,kb),interna,ki)
 return {x,z,apri,a:G*traccia([[0,46],[.24,42],[.6,8],[.86,-14],[1.1,-34],[1.4,-16],[1.72,0]],t),giu:traccia([[.7,0],[.86,.1],[1.1,.66+.12*b],[1.36,1]],t),
  f:traccia([[0,.03],[.24,.16],[.5,.06],[.8,.4],[1.04,.95+.35*b],[1.3,.5+.3*b],[1.62,0]],t),r:traccia([[.6,0],[.94,.34],[1.12,.24],[1.4,0]],t),
  piedi:[traccia([[0,[W-.6,.1,az-.1]],[.28,[W-.6,.1,az-.1]],[.42,[W-.48,.2,az-.62]],[.56,[W-.32,.1,Z-.1]],[1.24,[W-.32,.1,Z-.1]],[1.42,[W-.06,soglia+.12,Z-.3]],[1.66,D.L]],t),
   traccia([[0,[W-.44,.1,az+.06]],[.4,[W-.44,.1,az+.06]],[.54,[W-.34,.2,Z+.4]],[.68,[W-.22,.1,Z+.22]],[.74,[W-.22,.1,Z+.22]],[.94,[W+.04,soglia+.14,Z-.12]],[1.08,[W+.34,soglia-.06,Z-.32]],[1.4,D.R]],t)],
  piano:[1-traccia([[1.24,0],[1.5,1]],t),1-traccia([[.74,0],[.96,1]],t)],mani:[mL,D.vR],km:[traccia([[0,0],[.2,1]],t),traccia([[.72,0],[1,1]],t)]}
}
/** uscita: t secondi da quando si tira la maniglia da dentro */
export function esce(t,q){
 const [ax,az]=davanti(q),W=-q.hw,D=dentro(q),b=q.basso,Z=q.sz,soglia=q.soglia,su=inAlto(q),apri=traccia(su?[[.12,0],[.6,1],[1.42,1],[1.96,0]]:[[.14,0],[.5,1],[1.5,1],[1.9,0]],t),th=apri
 const [x,z]=traccia([[.4,[q.sx,Z]],[.62,[q.sx-.13,Z-.02]],[.9,[W+.1,Z-.02]],[1.14,[W-.24,Z+.1]],[1.34,[W-.38,Z+.26]],[1.72,[ax,az]]],t)
 const interna0=porta(q,th,q.L*(su?.72:.55),-.1,su?q.my-.2:q.my),interna=su?mischia([q.sx-.24,q.sy+.34,Z-.36],interna0,arriva(interna0,q)):interna0,bordo=su?(t>1.4?porta(q,th,q.L*.9,.03,q.my-.25):[W+.2,Math.min(1.24,(q.ap.tetto||1.15)),Z-.22]):porta(q,th,q.L*.8,0,q.by),sedile=[q.sx-.06,q.sy+.08,Z+.14]
 const kb=traccia([[.52,0],[.74,1]],t),ks=traccia([[.5,0],[.66,1]],t)
 return {x,z,apri,a:G*traccia([[0,0],[.22,-8],[.6,-50],[.95,-74],[1.16,-70],[1.42,-20],[1.7,32]],t),giu:traccia([[.44,1],[.64,.96],[.9,.6+.1*b],[1.12,.16],[1.32,0]],t),
  f:traccia([[.12,0],[.46,.3],[.78,.95+.35*b],[.98,.75+.3*b],[1.2,.2],[1.4,.04]],t),r:traccia([[.2,0],[.6,-.16],[.95,0]],t),
  piedi:[traccia([[.26,D.L],[.46,[W-.02,soglia+.12,Z-.34]],[.62,[W-.36,.1,Z-.1]],[1.36,[W-.36,.1,Z-.1]],[1.5,[W-.5,.2,Z+.2]],[1.64,[W-.6,.1,az-.1]]],t),
   traccia([[.5,D.R],[.78,[W+.32,soglia-.02,Z-.3]],[.98,[W-.02,soglia+.12,Z-.06]],[1.16,[W-.26,.1,Z+.2]],[1.24,[W-.26,.1,Z+.2]],[1.38,[W-.36,.2,az-.3]],[1.52,[W-.44,.1,az+.06]]],t)],
  piano:[traccia([[.42,0],[.62,1]],t),traccia([[.94,0],[1.14,1]],t)],mani:[mischia(interna,bordo,kb),mischia(D.vR,sedile,ks)],km:[traccia([[0,.6],[.12,1],[1.86,1],[2,0]],t),1-traccia([[.92,0],[1.12,1]],t)]}
}
/** in sella: u va da 0 (in piedi accanto) a 1,35 (seduto, mani sulle manopole e piedi sulle pedane); si scende al contrario */
export function sella(u,q){
 const {ry,rz}=q,[gx,gy,gz]=q.grip,[px,py,pz]=q.peg,ax=-.54,az=rz-.02
 const [x,z]=traccia([[.1,[ax,az]],[.5,[-.38,rz+.06]],[.82,[-.1,rz+.02]],[1.04,[0,rz]]],u)
 return {x,z,apri:0,a:G*traccia([[0,10],[.4,14],[.8,0]],u),giu:traccia([[.5,-.04],[.72,.2],[1.04,1]],u),f:traccia([[0,.04],[.45,.62],[.8,.5],[1.35,q.lean||.1]],u),r:traccia([[.15,0],[.5,-.16],[.85,.04],[1.05,0]],u),
  piedi:[traccia([[0,[-.64,.1,rz-.1]],[.08,[-.64,.1,rz-.1]],[.2,[-.52,.17,rz-.12]],[.3,[-.36,.1,rz-.1]],[1.06,[-.36,.1,rz-.1]],[1.2,[-.33,py+.06,rz]],[1.35,[-px,py,pz]]],u),
   traccia([[0,[-.44,.1,rz+.12]],[.2,[-.44,.1,rz+.12]],[.42,[-.34,ry-.1,rz+.66]],[.58,[.02,ry+.32,rz+.66]],[.76,[.42,ry-.08,rz+.42]],[.96,[.36,.1,rz+.04]],[1.06,[.36,.1,rz+.04]],[1.2,[.33,py+.06,rz+.04]],[1.35,[px,py,pz]]],u)],
  piano:[1-traccia([[1.06,0],[1.2,1]],u),1-traccia([[.2,0],[.4,1],[.8,1],[.96,0]],u)],polo:[null,[1,.75,.15*(1-traccia([[.76,0],[1,1]],u))-traccia([[.76,0],[1,1]],u)]],
  mani:[[-gx,gy,gz],mischia([0,ry+.14,rz-.42],[gx,gy,gz],traccia([[.6,0],[.84,1]],u))],km:[traccia([[.04,0],[.28,1]],u),traccia([[.16,0],[.4,1]],u)]}
}
const mischia=(a,b,k)=>k<=0?a:k>=1?b:a.map((v,i)=>v+(b[i]-v)*k)
/** la stessa posa dall'altro lato del veicolo */
export function specchio(p){const s=v=>v&&[-v[0],...v.slice(1)],g=v=>v&&[v[1],v[0]];return {...p,x:-p.x,a:-p.a,r:-p.r,piedi:g(p.piedi).map(s),mani:g(p.mani).map(s),piano:g(p.piano),km:g(p.km),polo:g(p.polo)}}
/** strada più corta da p ad arrivo girando attorno al veicolo; restituisce i punti */
export function giro(p,arrivo,hw,hl){
 const X=hw+.42,L=hl+.42,angoli=[[-X,-L],[X,-L],[-X,L],[X,L]],mx=hw+.2,mz=hl+.2
 const passa=(a,b)=>{let t0=0,t1=1;for(const [o,d,m] of [[a[0],b[0]-a[0],mx],[a[1],b[1]-a[1],mz]]){if(Math.abs(d)<1e-6){if(Math.abs(o)>=m)return true;continue}const u=(-m-o)/d,v=(m-o)/d;t0=Math.max(t0,Math.min(u,v));t1=Math.min(t1,Math.max(u,v))}return t0>=t1-1e-3}
 const lung=q=>q.slice(1).reduce((s,c,i)=>s+Math.hypot(c[0]-q[i][0],c[1]-q[i][1]),0);let best=null,bd=1e9
 const prova=q=>{for(let i=q.length===2?0:1;i<q.length-1;i++)if(!passa(q[i],q[i+1]))return;if(q.length>2&&!passa(q[0],q[1])&&Math.abs(p[0])>mx)return;const d=lung(q);if(d<bd){bd=d;best=q}}
 prova([p,arrivo]);if(best)return best
 for(const a of angoli)prova([p,a,arrivo]);for(const a of angoli)for(const b of angoli)if(a!==b)prova([p,a,b,arrivo])
 return best||[p,arrivo]
}
/** camminata lungo i punti, con partenza e arrivo morbidi: {T, at(t) -> {x,z,a,v}} */
export function cammino(P,svelto=0){
 const S=P.slice(1).map((q,i)=>Math.hypot(q[0]-P[i][0],q[1]-P[i][1])),len=S.reduce((a,b)=>a+b,0),r=.22
 if(len<.12)return {T:0,len}
 const v=Math.min(len/(r*1.3),len>3.4||svelto?4.3:2.7),T=len/v+r
 return {T,len,at(t){
  t=cl(t,0,T);let d=t<r?v*t*t/(2*r):t<T-r?v*(t-r/2):len-v*(T-t)**2/(2*r),i=0;const w=v*Math.min(1,t/r+.25,(T-t)/r+.25)
  while(i<S.length-1&&d>S[i])d-=S[i++];const [p,q]=[P[i],P[i+1]],k=cl(d/(S[i]||1));return {x:p[0]+(q[0]-p[0])*k,z:p[1]+(q[1]-p[1])*k,a:Math.atan2(q[0]-p[0],p[1]-q[1]),v:w}
 }}
}
