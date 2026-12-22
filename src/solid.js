// Tutto ciò che in città è solido: palazzi, negozi, lampioni, palme, semafori, benzinai, ringhiere.
// Sono rettangoli allineati alla strada {x,z,hw,hl}: `only` limita un ostacolo alle auto o a chi va a piedi.
import {D,XL,N,S} from './free.js'
import {places,stations} from './town.js'
const parks=new Map(),CELL=16
let grid=null
const box=(x,z,hw,hl,only)=>({x,z,hw,hl,a:0,m:1e9,vx:0,vz:0,w:0,only,thin:Math.min(hw,hl)<.3&&Math.max(hw,hl)<.6})
/** vero se nel punto c'è già un negozio o un benzinaio: lì niente palme o lampioni */
export const taken=(x,z)=>places.some(p=>x>p.x0-1&&x<p.x1+1&&z>p.z0-1&&z<p.z1+1)||stations.some(s=>Math.abs(x-s.sx-s.dir*8.6)<4.2&&Math.abs(z-s.z)<9)
/** l'isolato al centro (u,v) è un parco: niente palazzo, solo gli alberi [x,z,raggio] */
export function park(u,v,trees){parks.set(u+','+v,trees);grid=null}
function list(){
 const o=[],pole=(x,z,r)=>{if(!taken(x,z))o.push(box(x,z,r,r))}
 for(let x=XL;x<=0;x+=D)for(let z=N;z<=S;z+=D){
  if(x<0&&z<S){
   const u=x+D/2,v=z+D/2,p=parks.get(u+','+v)
   if(p)for(const [tx,tz,r] of p)o.push(box(tx,tz,r,r));else o.push(box(u,v,44.9,44.9))
  }
  for(let axis=0;axis<2;axis++){
   if(axis?x===0:z===S)continue
   for(const s of [-1,1]){
    for(let n=0;n<4;n++){const a=24+n*25;pole(axis?x+a:x+13.8*s,axis?z+13.8*s:z+a,.24)}
    if(axis)pole(x+42,z+12.6*s,.13);else pole(x+12.6*s,z+42,.13)
    pole(axis?x+(s>0?D-13:13):x+12.42*s,axis?z+12.42*s:z+(s>0?13:D-13),.12)
   }
  }
 }
 // ringhiere tutto intorno
 for(const x of [XL-17.74,17.74])o.push(box(x,(S+N)/2,3,(S-N)/2+24))
 for(const z of [N-17.74,S+17.74])o.push(box(XL/2,z,-XL/2+24,3))
 for(const [i,p] of places.entries()){
  const mx=(p.x0+p.x1)/2,w=(p.x1-p.x0)/2,front=p.dir>0?p.x0:p.x1,back=p.dir>0?p.x1:p.x0
  o.push(box(mx,p.z,w,6.2,'car'),box(back,p.z,.15,6.2,'foot'),box(back-p.dir*1.45,i?p.z:p.z+3.4,.58,i?2.2:1.7,'foot'))
  for(const s of [-1,1])o.push(box(mx,p.z+s*6.2,w,.08,'foot'),box(front,p.z+s*4.25,.1,2,'foot'))
 }
 for(const s of stations){
  const x=s.sx+s.dir*8.6,at=(dx,dz,hw,hl)=>o.push(box(x+s.dir*dx,s.z+s.dir*dz,hw,hl))
  for(const z of [-5,5])at(2.2,z,.2,.2)
  for(const z of [-2.4,2.4])at(1.2,z,.4,.5)
  at(2.6,8.4,.11,.11)
 }
 return o
}
function build(){
 grid=new Map()
 for(const o of list())for(let i=Math.floor((o.x-o.hw)/CELL);i<=Math.floor((o.x+o.hw)/CELL);i++)for(let j=Math.floor((o.z-o.hl)/CELL);j<=Math.floor((o.z+o.hl)/CELL);j++){
  const k=i*4096+j;grid.get(k)?.push(o)??grid.set(k,[o])
 }
}
/** ostacoli entro r metri da (x,z) per un'auto ('car') o per chi va a piedi ('foot') */
export function near(x,z,r,who){
 if(!grid)build()
 const out=[]
 for(let i=Math.floor((x-r)/CELL);i<=Math.floor((x+r)/CELL);i++)for(let j=Math.floor((z-r)/CELL);j<=Math.floor((z+r)/CELL);j++)
  for(const o of grid.get(i*4096+j)||[])if((!o.only||o.only===who)&&Math.abs(o.x-x)<o.hw+r&&Math.abs(o.z-z)<o.hl+r&&!out.includes(o))out.push(o)
 return out
}
/** distanza libera da (x,z) nella direzione (fx,fz), al massimo max; thin=false ignora i pali */
export function ray(x,z,fx,fz,max,thin=true,who='foot'){
 let best=max
 for(const o of near(x+fx*max/2,z+fz*max/2,max/2+1,who)){
  if(!thin&&o.thin)continue
  let a=0,b=best,ok=true
  for(const [p,d,c,h] of [[x,fx,o.x,o.hw],[z,fz,o.z,o.hl]]){
   if(Math.abs(d)<1e-6){if(Math.abs(p-c)>h)ok=false;continue}
   const t=(c-h-p)/d,u=(c+h-p)/d;a=Math.max(a,Math.min(t,u));b=Math.min(b,Math.max(t,u))
  }
  if(ok&&a<b&&a<best)best=a
 }
 return best
}
/** altezza del suolo: strada 0, marciapiede, parco; il cordolo è una piccola rampa */
export function ground(x,z){
 if(x>11.8||x<XL-11.8||z<N-11.8||z>S+11.8)return Math.min(1,Math.max(x-11.8,XL-11.8-x,N-11.8-z,z-S-11.8)/.4)*.215
 const e=Math.min(Math.abs(x-Math.round(x/D)*D),Math.abs(z-Math.round(z/D)*D))
 if(e<11.8)return 0
 return Math.min(1,(e-11.8)/.4)*.23+(e>12.5?.035:0)+(e>16?Math.min(1,(e-16)/.3)*.105:0)
}
