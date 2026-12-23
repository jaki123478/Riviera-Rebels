// Traffico della città: ogni auto gira in tondo su un isolato (o più) seguendo la sua corsia, con curve vere agli incroci.
// Nessuna arriva mai in fondo a una strada: per questo non sparisce né compare dal nulla. Solo logica, niente grafica.
import {clamp,mod} from './race.js'
import {tonda,scansa,semaforo,cedente} from './incroci.js'
const D=124,R=13.3,ARC=R*Math.PI/2
/** Rettangolo di strade percorso in senso orario; x0,x1,z0,z1 sono gli assi delle strade */
export const loopOf=(x0,x1,z0,z1)=>({x0,x1,z0,z1,w:x1-x0-2*R,h:z1-z0-2*R,len:2*(x1-x0+z1-z0-4*R)+4*ARC})
// lati nell'ordine: ovest verso nord, nord verso est, est verso sud, sud verso ovest; dopo ogni lato la curva a destra
const side=(l,k)=>k%2?l.w:l.h
/** Punto sull'asse della strada a distanza s dall'inizio: {x,z,a} col senso orario */
export function onLoop(l,s){
 s=mod(s,l.len)
 for(let k=0;k<4;k++){
  const n=side(l,k),a=k*Math.PI/2,fx=Math.sin(a),fz=-Math.cos(a),rx=Math.cos(a),rz=Math.sin(a)
  // inizio del lato
  const x=k===0||k===3?l.x0:l.x1,z=k<2?l.z0:l.z1,sx=k===0?l.x0:k===1?l.x0+R:k===2?l.x1:l.x1-R,sz=k===0?l.z1-R:k===1?l.z0:k===2?l.z0+R:l.z1
  if(s<n)return {x:sx+fx*s,z:sz+fz*s,a}
  s-=n
  if(s<ARC){const t=s/R,c=Math.cos(t),q=Math.sin(t),ex=sx+fx*n,ez=sz+fz*n;return {x:ex+rx*R*(1-c)+fx*R*q,z:ez+rz*R*(1-c)+fz*R*q,a:a+t}}
  s-=ARC
 }
 return {x:l.x0,z:l.z1-R,a:0}
}
/** Quanto manca alla prossima curva (0 se ci sei dentro) andando nel verso sign */
export function toBend(l,s,sign){
 s=mod(sign>0?s:-s,l.len)
 // al contrario i lati si incontrano in ordine inverso, partendo dall'ultima curva
 let k=sign>0?0:3
 for(let i=0;i<4;i++){
  if(sign<0){if(s<ARC)return 0;s-=ARC}
  const n=side(l,k);if(s<n)return n-s;s-=n
  if(sign>0){if(s<ARC)return 0;s-=ARC}
  k=mod(k+sign,4)
 }
 return side(l,0)
}
/** Distanza s del punto del giro più vicino a (x,z) */
export function nearest(l,x,z){
 let best=0,bd=1e9
 const n=Math.ceil(l.len/7),look=s=>{const p=onLoop(l,s),d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;best=s}}
 for(let i=0;i<n;i++)look(i*l.len/n)
 for(let k=3.5;k>.05;k/=2){const c=best;look(c-k);look(c+k)}
 return mod(best,l.len)
}
/** Velocità massima in curva: chi sta all'interno stringe di più e va più piano */
export const bendSpeed=t=>Math.sqrt(4.2*(R-t.sign*t.off))
/** Distribuisce n auto: un quinto fa il giro esterno in senso antiorario, le altre girano a destra attorno agli isolati */
export function circuits(n,XL,N,S,keep){
 const out=[],big=loopOf(XL,0,N,S),free=p=>Math.hypot(p.x-keep.x,p.z-keep.z)>26&&!out.some(o=>Math.hypot(o.x-p.x,o.z-p.z)<15),outer=Math.round(n/5)
 for(let i=0;i<n;i++){
  const w=1+i*7%3,h=1+i*5%4,c=(i*3+Math.floor(i/7))%(8-w),r=(i*5+Math.floor(i/11)*3)%(12-h)
  const l=i<outer?big:loopOf(XL+c*D,XL+(c+w)*D,N+r*D,N+(r+h)*D),sign=i<outer?-1:1,off=i%2?7.8:3.1
  let s=l.len*(i<outer?i/outer:(i*37%100)/100),p
  for(let k=0;k<60;k++){p=place(l,s,sign,off);if(free(p))break;s+=17}
  out.push({loop:l,s:mod(s,l.len),sign,off,v:11.5+i*13%7*.75,...p})
 }
 return out
}
/** Posizione e direzione in corsia */
export function place(l,s,sign,off){
 const p=onLoop(l,s),a=p.a+(sign>0?0:Math.PI),i=isola(l,p);let g=0
 // attorno alle rotatorie la corsia si allarga
 if(i&&Math.abs(i.d)<20){const k=scansa(off,off<5?9:12.8,i.d,20);off=k[0];g=k[1]*sign}
 return {x:p.x+Math.cos(a)*off,z:p.z+Math.sin(a)*off,a:a+g}
}
/** rotatoria più vicina sul lato dritto dove sta p: {d = metri oltre il centro nel senso orario} oppure null */
function isola(l,p){
 const c=Math.cos(p.a);if(Math.abs(c)>.001&&Math.abs(c)<.999)return null
 const z=Math.abs(c)>.5,q=z?p.z:p.x,m=Math.round(q/D)*D;if(m===(z?l.z0:l.x0)||m===(z?l.z1:l.x1)||!tonda(z?p.x:m,z?m:p.z))return null
 return {d:z?-(q-m)*Math.sign(c):(q-m)*Math.sign(Math.sin(p.a))}
}
/** vicino a una rotatoria si va piano: quota della velocità di crociera */
export function rallenta(t){
 for(const n of [0,20,40]){const i=isola(t.loop,onLoop(t.loop,t.s+t.sign*n));if(!i)continue;const manca=n-i.d*t.sign;if(manca>-16)return Math.sqrt(64+5.6*Math.max(0,manca-16))/t.v}
 return 1
}
const TAU=Math.PI*2,velo=o=>o.sp!=null?Math.max(0,o.sp):o.free||o.throttle==null?0:o.v*o.throttle
/** Precedenza senza semaforo: 1 = libero, meno = quanto si può andare. altri = chi si muove lì attorno; chi aspetta da molto si infila anche in un varco piccolo */
export function cede(t,altri,dt){
 const ex=Math.abs(Math.sin(t.a)),axis=ex>.98?1:ex<.2?0:-1;if(axis<0)return 1
 const p=axis?t.x:t.z,dir=axis?Math.sign(Math.sin(t.a)):-Math.sign(Math.cos(t.a)),c=mod(-dir*p,D),q=p+dir*c,X=axis?q:Math.round(t.x/D)*D,Z=axis?Math.round(t.z/D)*D:q,chi=cedente(X,Z)
 if(chi<0||chi!==2&&chi!==axis)return 1
 const left=c-(chi===2?22.6:12.9+t.hl),v=t.v*t.throttle
 if(left<-.6||left>36||left<v*v/13-1)return 1
 const varco=(t.attesa||0)>6?1.5:3.4,io=Math.atan2(t.z-Z,t.x-X);let passa=false
 for(const o of altri){
  if(o===t||!(o.hl>1))continue
  const dx=X-o.x,dz=Z-o.z,d=Math.hypot(dx,dz);if(d>70)continue
  const sp=velo(o)
  // rotatoria: passa prima chi è già nell'anello e arriva da sinistra
  if(chi===2){if(d<17.5&&sp>.8){const g=((Math.atan2(-dz,-dx)-io)%TAU+TAU)%TAU;if(g>.12&&g<1.9)passa=true}continue}
  if(Math.abs(Math.cos(o.a-t.a))>.7)continue
  const f=dx*Math.sin(o.a)-dz*Math.cos(o.a),l=Math.abs(dx*Math.cos(o.a)+dz*Math.sin(o.a));if(l>12)continue
  if(f>-9&&f<9||f>=9&&sp>1&&(f-8)/sp<varco)passa=true
 }
 if(!passa){t.attesa=0;return 1}
 if(v<.6)t.attesa=(t.attesa||0)+dt
 return left<.5?0:clamp(Math.sqrt(2*2.6*left)/t.v,0,1)
}
/** Semaforo: 1 = libero, sotto 1 = quanto si può andare rispetto alla velocità di crociera. Chi è troppo vicino al rosso passa, come col giallo */
export function light(t,cycle){
 const ex=Math.abs(Math.sin(t.a)),axis=ex>.98?1:ex<.2?0:-1
 if(axis<0||cycle===axis)return 1
 const p=axis?t.x:t.z,dir=axis?Math.sign(Math.sin(t.a)):-Math.sign(Math.cos(t.a)),left=mod(-dir*p,D)-18.4,v=t.v*t.throttle
 if(left<-.6||left>42||left<v*v/13-1||!semaforo(axis?p+dir*mod(-dir*p,D):t.x,axis?t.z:p+dir*mod(-dir*p,D)))return 1
 return left<.5?0:clamp(Math.sqrt(2*2.6*left)/t.v,0,1)
}
