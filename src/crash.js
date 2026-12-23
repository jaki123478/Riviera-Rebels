// Fisica degli urti tra auto: rettangoli orientati, impulso nel punto di contatto, attrito e rotazione.
// Convenzioni del gioco: a=0 guarda verso -z, a cresce girando a destra; w = velocità di rotazione.
import {clamp,delta} from './race.js'
// modello, larghezza, lunghezza, massa in kg
import {STRADA} from './strada.js'
export const FLEET=[
 ['punto',1.66,3.77,1000],['mercedes_e',1.75,4.74,1450],['cinquecento',1.32,2.97,520],['audiq7',1.97,5.05,2100],
 ['m3e30',1.68,4.35,1250],['sprinter',1.98,5.9,2300],['logan',1.74,4.25,1050],['porsche',1.82,4.5,1480],
 ['evoque',1.9,4.36,1750],['mustang',1.75,4.61,1400],['classeg',1.86,4.66,2400],['e36',1.72,4.43,1400],
 ['dodge',1.95,5,1850],['audir8',1.92,4.43,1600],
 ...Object.entries(STRADA).map(([k,q])=>[k,...q.mis])
]
/** quelle che girano nel traffico: le altre si trovano solo parcheggiate */
export const TRAFFICO=FLEET.map((f,i)=>i).filter(i=>!STRADA[FLEET[i][0]]?.ferma)
export const modello=n=>TRAFFICO[(n*11+Math.floor(n/TRAFFICO.length))%TRAFFICO.length]
export const PLAYER={hw:.96,hl:2.27,m:1450},COP={hw:.93,hl:2.13,m:1500}
const axes=o=>[[Math.sin(o.a),-Math.cos(o.a)],[Math.cos(o.a),Math.sin(o.a)]]
const inside=(o,x,z,m=0)=>{const [f,r]=axes(o),dx=x-o.x,dz=z-o.z;return Math.abs(dx*f[0]+dz*f[1])<=o.hl+m&&Math.abs(dx*r[0]+dz*r[1])<=o.hw+m}
const corners=o=>{const [f,r]=axes(o);return [[1,1],[1,-1],[-1,1],[-1,-1]].map(([i,j])=>[o.x+f[0]*o.hl*i+r[0]*o.hw*j,o.z+f[1]*o.hl*i+r[1]*o.hw*j])}
// null se non si toccano; altrimenti normale da A verso B, profondità e punto di contatto
export function contact(A,B){
 const dx=B.x-A.x,dz=B.z-A.z;if(Math.hypot(dx,dz)>Math.hypot(A.hl,A.hw)+Math.hypot(B.hl,B.hw))return null
 const a=axes(A),b=axes(B);let best=null
 for(const n of [...a,...b]){
  const reach=(o,[f,r])=>o.hl*Math.abs(f[0]*n[0]+f[1]*n[1])+o.hw*Math.abs(r[0]*n[0]+r[1]*n[1])
  const d=dx*n[0]+dz*n[1],depth=reach(A,a)+reach(B,b)-Math.abs(d)
  if(depth<=0)return null
  if(!best||depth<best.depth-1e-6)best={depth,nx:d<0?-n[0]:n[0],nz:d<0?-n[1]:n[1]}
 }
 const p=[...corners(A).filter(c=>inside(B,...c)),...corners(B).filter(c=>inside(A,...c))]
 // niente spigoli dentro: contro un ostacolo fisso conta il suo punto più vicino all'auto
 if(!p.length&&B.m>1e8){const f=clamp(-dx*b[0][0]-dz*b[0][1],-B.hl,B.hl),s=clamp(-dx*b[1][0]-dz*b[1][1],-B.hw,B.hw);p.push([B.x+b[0][0]*f+b[1][0]*s,B.z+b[0][1]*f+b[1][1]*s])}
 best.px=p.length?p.reduce((s,c)=>s+c[0],0)/p.length:(A.x+B.x)/2
 best.pz=p.length?p.reduce((s,c)=>s+c[1],0)/p.length:(A.z+B.z)/2
 return best
}
// Scambia l'impulso: A e B hanno vx,vz,w,m. Restituisce la velocità d'impatto (0 se si stanno già separando)
export function collide(A,B,c,bounce=.32,grip=.38){
 const {nx,nz}=c,inv=o=>1/o.m,ine=o=>3/(o.m*(o.hl*o.hl+o.hw*o.hw))
 const ax=c.px-A.x,az=c.pz-A.z,bx=c.px-B.x,bz=c.pz-B.z
 const rel=()=>[B.vx-B.w*bz-A.vx+A.w*az,B.vz+B.w*bx-A.vz-A.w*ax]
 const push=(j,x,z)=>{
  A.vx-=j*x*inv(A);A.vz-=j*z*inv(A);A.w-=j*(ax*z-az*x)*ine(A)
  B.vx+=j*x*inv(B);B.vz+=j*z*inv(B);B.w+=j*(bx*z-bz*x)*ine(B)
 }
 const eff=(x,z)=>inv(A)+inv(B)+(ax*z-az*x)**2*ine(A)+(bx*z-bz*x)**2*ine(B)
 let [rx,rz]=rel();const vn=rx*nx+rz*nz
 if(vn>=0)return 0
 const e=Math.max(.04,bounce+vn*.017),j=-(1+e)*vn/eff(nx,nz);push(j,nx,nz)
 ;[rx,rz]=rel();const tx=-nz,tz=nx
 push(clamp(-(rx*tx+rz*tz)/eff(tx,tz),-grip*j,grip*j),tx,tz)
 return -vn
}
// Auto urtata: scivola sulle gomme finché l'attrito la ferma. Restituisce true quando è ferma
export function slide(t,dt){
 const f=t.free,[fw,r]=axes(t)
 let lon=f.vx*fw[0]+f.vz*fw[1],lat=f.vx*r[0]+f.vz*r[1]
 lon-=Math.sign(lon)*Math.min(Math.abs(lon),4*dt);lat-=Math.sign(lat)*Math.min(Math.abs(lat),9*dt)
 f.vx=fw[0]*lon+r[0]*lat;f.vz=fw[1]*lon+r[1]*lat
 f.w=clamp(f.w*Math.exp(-dt*1.9),-5,5)
 t.x+=f.vx*dt;t.z+=f.vz*dt
 t.a+=f.w*dt
 return Math.hypot(f.vx,f.vz)<.2&&Math.abs(f.w)<.12
}
// Spinge un cerchio (persona a piedi) fuori dal rettangolo di un'auto. Restituisce true se lo ha toccato
export function pushOut(p,o,rad=.34){
 const [f,r]=axes(o),dx=p.x-o.x,dz=p.z-o.z,l=dx*f[0]+dz*f[1],s=dx*r[0]+dz*r[1]
 const ex=o.hl+rad-Math.abs(l),es=o.hw+rad-Math.abs(s)
 if(ex<=0||es<=0)return false
 if(es<ex){const k=es*(s<0?-1:1);p.x+=r[0]*k;p.z+=r[1]*k}else{const k=ex*(l<0?-1:1);p.x+=f[0]*k;p.z+=f[1]*k}
 return true
}
// Rientro in corsia dopo un urto, con manovra morbida
export function comeBack(t,k,lane){
 const s=k*k*(3-2*k),b=t.free.from
 t.x=b.x+(lane.x-b.x)*s;t.z=b.z+(lane.z-b.z)*s;t.a=b.a+delta(lane.a,b.a)*s
}
