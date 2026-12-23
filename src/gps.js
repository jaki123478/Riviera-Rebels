// Navigatore: percorso più corto sulla griglia di strade e, fuori città, sulle strade di campagna.
import {countryRoute,inCountry,EXITS,PORTA} from './hills.js'
import {VIA} from './aeroporto.js'
import {aggira} from './incroci.js'
const D=124,XL=-7*D,N=-6*D,S=5*D
const near=(v,lo,hi)=>Math.min(hi,Math.max(lo,Math.round(v/D)*D))
/** varchi tra città e campagna: [x e z sulla strada di campagna, incrocio in città]; l'ultimo è il ponte sul golfo */
const VARCHI=[...EXITS.map(e=>[-880,e,XL,e]),[PORTA.x,N-12,PORTA.x,N]]
/** fuori dalla griglia della città: campagna o ponte sul mare */
const fuori=(x,z)=>inCountry(x)||z<N-13&&x<0
/** punti da seguire da (x,z) a (tx,tz), compresi partenza e arrivo */
export function route(x,z,tx,tz){
 const a=fuori(x,z),b=fuori(tx,tz)
 if(!a&&!b)return streets(x,z,tx,tz)
 if(a&&b)return [[x,z],...bends(countryRoute(x,z,tx,tz).pts),[tx,tz]]
 // si passa dal varco che rende il giro più corto
 let best=null
 for(const [ex,ez,cx,cz] of VARCHI){
  const c=a?countryRoute(x,z,ex,ez):countryRoute(ex,ez,tx,tz),s=a?streets(cx,cz,tx,tz):streets(x,z,cx,cz),l=c.len+length(s)
  if(!best||l<best.l)best={l,c,s}
 }
 return a?[[x,z],...bends(best.c.pts),...best.s]:[...best.s,...bends(best.c.pts),[tx,tz]]
}
/** toglie i punti superflui lasciando gli angoli netti degli incroci */
function bends(p){
 const o=[];let k=0
 p.forEach((q,i)=>{
  const a=p[i-1],b=p[i+1];let sharp=!a||!b
  if(!sharp){const ux=q[0]-a[0],uz=q[1]-a[1],vx=b[0]-q[0],vz=b[1]-q[1];sharp=Math.abs(ux*vz-uz*vx)>.4*Math.hypot(ux,uz)*Math.hypot(vx,vz)}
  if(sharp||++k>2){o.push(q);k=0}
 })
 return o
}
/** fuori dalla città verso sud c'è solo la strada dell'aeroporto: ci si arriva e se ne esce da lì */
function streets(x,z,tx,tz){
 const io=z>S+8,la=tz>S+8
 if(io&&la)return [[x,z],[tx,tz]]
 if(la)return [...citta(x,z,VIA.x,S-2).slice(0,-1),[VIA.x,S],[VIA.x,tz],[tx,tz]].filter((p,i,l)=>!i||Math.hypot(p[0]-l[i-1][0],p[1]-l[i-1][1])>1)
 if(io)return [[x,z],[VIA.x,z],...citta(VIA.x,S-2,tx,tz)].filter((p,i,l)=>!i||Math.hypot(p[0]-l[i-1][0],p[1]-l[i-1][1])>1)
 return citta(x,z,tx,tz)
}
function citta(x,z,tx,tz){
 const ax=near(x,XL,0),az=near(z,N,S),bx=near(tx,XL,0),bz=near(tz,N,S)
 const av=Math.abs(x-ax)<=Math.abs(z-az),bv=Math.abs(tx-bx)<=Math.abs(tz-bz)
 let mid
 if(av&&bv){
  if(ax===bx)mid=[[ax,z],[bx,tz]]
  else{let r=N;for(let q=N;q<=S;q+=D)if(Math.abs(z-q)+Math.abs(tz-q)<Math.abs(z-r)+Math.abs(tz-r))r=q;mid=[[ax,z],[ax,r],[bx,r],[bx,tz]]}
 }else if(av)mid=[[ax,z],[ax,bz],[tx,bz]]
 else if(bv)mid=[[x,az],[bx,az],[bx,tz]]
 else if(az===bz)mid=[[x,az],[tx,bz]]
 else{let r=XL;for(let q=XL;q<=0;q+=D)if(Math.abs(x-q)+Math.abs(tx-q)<Math.abs(x-r)+Math.abs(tx-r))r=q;mid=[[x,az],[r,az],[r,bz],[tx,bz]]}
 return aggira([[x,z],...mid,[tx,tz]].filter((p,i,l)=>!i||Math.hypot(p[0]-l[i-1][0],p[1]-l[i-1][1])>1))
}
export const length=r=>r.slice(1).reduce((s,p,i)=>s+Math.hypot(p[0]-r[i][0],p[1]-r[i][1]),0)
/** prossima svolta: {dist, side: 'destra'|'sinistra'} oppure null se si va dritti */
export function turn(r){
 let d=0
 for(let i=1;i<r.length-1;i++){
  const ux=r[i][0]-r[i-1][0],uz=r[i][1]-r[i-1][1],vx=r[i+1][0]-r[i][0],vz=r[i+1][1]-r[i][1],l=Math.hypot(ux,uz)
  d+=l;if(r[i].giro&&r[i].giro!=='dritto')return {dist:d,side:r[i].giro}
  if(r[i].isola||l<14&&i===1||Math.hypot(vx,vz)<14)continue
  const c=ux*vz-uz*vx;if(Math.abs(c)>l*Math.hypot(vx,vz)*.5)return {dist:d,side:c>0?'destra':'sinistra'}
 }
 return null
}
