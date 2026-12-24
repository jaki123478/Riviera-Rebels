// Salire e scendere da un camion: mano sulla maniglia, due gradini aggrappati ai corrimano, poi ci si gira sul sedile e si tira lo sportello.
// Si scende al contrario, col viso verso la cabina, come fanno i camionisti. Solo numeri: x destra, y su, z dietro.
import {traccia} from './salita.js'
const G=Math.PI/180,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v
export const TC={entra:3.5,esce:3.1,pronto:2.75,libero:2.95}
/** q = {hw, hl, sx, sz, y0 (pianale), seat (sedile sul pianale)}: dove ci si mette per aprire */
export const ai=q=>[-q.hw-.62,-q.hl+1.12]
/** t secondi dall'arrivo davanti allo sportello; .y = quanto è salito il corpo */
export function entraCamion(t,q){
 const zf=-q.hl,W=-q.hw,[ax,az]=ai(q),y0=q.y0,g1=.44,g2=.82,zp=zf+.6,D={L:[q.sx-.14,y0+.12,q.sz-.76],R:[q.sx+.14,y0+.12,q.sz-.76],vL:[q.sx-.19,y0+.98,q.sz-.62],vR:[q.sx+.19,y0+.98,q.sz-.62]}
 const apri=traccia([[.3,0],[.8,1],[2.6,1],[3.15,0]],t),th=1.38*apri
 const [x,z]=traccia([[.3,[ax,az]],[.72,[ax+.05,az-.12]],[1.0,[W-.3,zp+.12]],[1.9,[W-.18,zp+.16]],[2.2,[W+.3,zp+.34]],[2.6,[q.sx,q.sz]]],t)
 const y=traccia([[.95,0],[1.25,.36],[1.45,.4],[1.72,.78],[1.88,.8],[2.2,y0]],t)
 // un punto dello sportello che gira: r dalla cerniera
 const anta=(r,h,o)=>[W-Math.sin(th)*r-Math.cos(th)*o,h,zf+.4+Math.cos(th)*r-Math.sin(th)*o],arriva=p=>cl((1.02-Math.hypot(p[0]-q.sx+.16,p[2]-q.sz+.1))/.3)
 const maniglia=anta(.86,1.62,.05),corrA=[W+.2,traccia([[.9,1.85],[2,2.3]],t),zf+.66],corrB=[W-.04,traccia([[.85,1.72],[2,2.4]],t),zf+1.5],dentro=anta(.55,y0+.72,-.06)
 const mischia=(a,b,k)=>k<=0?a:k>=1?b:a.map((v,i)=>v+(b[i]-v)*k),kk=(a,b)=>traccia([[a,0],[b,1]],t)
 const chiude=traccia([[2.55,0],[2.72,1],[3.02,1],[3.18,0]],t)*arriva(dentro)
 return {x,z,y,apri,a:G*traccia([[0,70],[.3,62],[.95,88],[1.95,84],[2.25,40],[2.6,0]],t),giu:traccia([[2.12,.08],[2.34,.5],[2.62,1]],t),
  f:traccia([[0,.05],[.9,.12],[1.3,.28],[1.9,.36],[2.3,.45],[2.65,0]],t),r:0,
  piedi:[traccia([[0,[ax+.02,.1,az-.13]],[.78,[ax+.02,.1,az-.13]],[.98,[W+.0,g1+.24,zp-.02]],[1.1,[W+.07,g1+.12,zp-.06]],[1.66,[W+.07,g1+.12,zp-.06]],[1.92,[W+.2,y0+.24,zp+.1]],[2.05,[W+.3,y0+.12,zp+.12]],[2.3,[W+.36,y0+.12,zp+.14]],[2.62,D.L]],t),
   traccia([[0,[ax,.1,az+.13]],[1.14,[ax+.04,.1,az+.1]],[1.36,[W+.02,g2+.24,zp+.16]],[1.48,[W+.08,g2+.12,zp+.12]],[2.02,[W+.08,g2+.12,zp+.12]],[2.24,[W+.42,y0+.22,zp+.2]],[2.38,[q.sx+.05,y0+.14,q.sz-.6]],[2.66,D.R]],t)],
  piano:[1,1],mani:[mischia(mischia(corrA,dentro,chiude>0?1:0),D.vL,t>2.55&&chiude<=0?1:0),mischia(mischia(maniglia,corrB,kk(.62,.84)),D.vR,kk(2.2,2.5))],
  km:[t<2.55?traccia([[.7,0],[.92,1],[2.15,1],[2.4,0]],t):Math.max(chiude,traccia([[3.12,0],[3.34,1]],t)),traccia([[.02,0],[.24,1]],t)]}
}
/** discesa: gli stessi passi al contrario, un po' più svelti */
export const esceCamion=(t,q)=>entraCamion(Math.max(0,TC.entra-.1-t*(TC.entra-.1)/TC.esce),q)
