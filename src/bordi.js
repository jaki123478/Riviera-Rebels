// Disegno delle forme tonde della città: isolati con gli angoli arrotondati, spigoli curvi verso il mare, asfalto tagliato sulla stessa curva.
// Le misure stanno in incroci.js; qui solo triangoli messi nei Batch di world.js.
import * as T from 'three'
import {SPIGOLI,SPIGOLO} from './incroci.js'
const D=124,XL=-7*D,N=-6*D,S=5*D,H=Math.PI/2
const punto=(x,z,r,t,y)=>[x+Math.cos(t)*r,y,z+Math.sin(t)*r]
/** quarto di disco piano, centro (x,z), da a0 per 90° */
export function spicchio(B,x,z,r,a0,y,c,n=6){for(let i=0;i<n;i++)B.tri([x,y,z],punto(x,z,r,a0+H*(i+1)/n,y),punto(x,z,r,a0+H*i/n,y),c)}
/** lastra quadrata con gli angoli tondi: centro (u,v), metà lato h, raggio r, da y0 a y1 */
export function lastra(B,u,v,h,r,y0,y1,c,n=6){
 const P=[];for(const [sx,sz,a0] of [[1,1,0],[-1,1,H],[-1,-1,2*H],[1,-1,3*H]])for(let i=0;i<=n;i++){const t=a0+H*i/n;P.push([u+sx*(h-r)+Math.cos(t)*r,v+sz*(h-r)+Math.sin(t)*r])}
 P.forEach((p,i)=>{const q=P[(i+1)%P.length];B.tri([u,y1,v],[q[0],y1,q[1]],[p[0],y1,p[1]],c);B.quad([q[0],y0,q[1]],[p[0],y0,p[1]],[p[0],y1,p[1]],[q[0],y1,q[1]],c)})
}
/** corona di 90° (marciapiede curvo): sopra, faccia interna fino a yi, faccia esterna fino a ye */
function corona(B,x,z,a0,r0,r1,y,yi,ye,c,n=12){
 for(let i=0;i<n;i++){const t=a0+H*i/n,e=a0+H*(i+1)/n,p=punto
  B.quad(p(x,z,r1,e,y),p(x,z,r1,t,y),p(x,z,r0,t,y),p(x,z,r0,e,y),c)
  if(yi!=null)B.quad(p(x,z,r0,t,yi),p(x,z,r0,e,yi),p(x,z,r0,e,y),p(x,z,r0,t,y),c)
  if(ye!=null)B.quad(p(x,z,r1,e,ye),p(x,z,r1,t,ye),p(x,z,r1,t,y),p(x,z,r1,e,y),c)}
}
/** asfalto della città con gli spigoli tagliati sulla stessa curva del marciapiede (r = 21) */
export function asfalto(){
 const w=(-XL+26)/2,h=(S-N+26)/2,r=21,s=new T.Shape();s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.absarc(w-r,-h+r,r,-H,0);s.lineTo(w,h-r);s.absarc(w-r,h-r,r,0,H);s.lineTo(-w+r,h);s.absarc(-w+r,h-r,r,H,2*H);s.lineTo(-w,-h+r);s.absarc(-w+r,-h+r,r,2*H,3*H)
 const g=new T.ShapeGeometry(s,10),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,(p.getX(i)+w)/10,(p.getY(i)+h)/10);return g
}
/** i quattro spigoli: marciapiede e muro curvi, parapetto (balaustra in pietra sul lungomare, ringhiera sugli altri); turned = colonnine da aggiungere */
export function spigoli(b,pave,turned,{stone,iron,terra}){
 SPIGOLI.forEach(([x,z,a0],k)=>{
  const mare=k<2,{cordolo,muro,parapetto:R}=SPIGOLO
  corona(b,x,z,a0,cordolo,muro,.215,-.05,-3.4,terra)
  if(mare)corona(pave,x,z,a0,cordolo+.06,muro-.1,.24,.2,null,0xc2b8a6)
  const n=mare?6:12,seg=(m,y,h,w,c)=>{for(let i=0;i<m;i++){const t=a0+H*(i+.5)/m,[X,,Z]=punto(x,z,R,t,0);b.box(X,y,Z,2*(R+w/2)*Math.tan(H/m/2)+.01,h,w,c,Math.atan2(-Math.cos(t),-Math.sin(t)))}}
  if(mare){seg(14,.33,.2,.42,stone);seg(14,1.16,.12,.44,stone);seg(14,1.07,.07,.32,stone)
   for(let i=0;i<=n;i++){const [X,,Z]=punto(x,z,R,a0+H*i/n,0);b.box(X,.72,Z,.56,1.02,.56,stone);b.box(X,1.27,Z,.68,.1,.68,stone);b.box(X,1.36,Z,.5,.1,.5,stone);if(i<n)for(let j=1;j<14;j++){const [A,,C]=punto(x,z,R,a0+H*(i+j/14)/n,0);turned.push([A,.43,C,0,1])}}
  }else{seg(14,1,.16,.28,iron);for(let i=0;i<=n;i++){const [X,,Z]=punto(x,z,R,a0+H*i/n,0);b.box(X,.66,Z,.2,.9,.2,stone)}}
 })
}
