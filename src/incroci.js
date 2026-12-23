// Forma delle strade di città: angoli degli isolati arrotondati, rotatorie, spigoli tondi della città verso il mare.
// Solo misure e logica: le usano il disegno (world.js), il suolo (solid.js), i cordoli, il traffico, i passanti e il navigatore.
const D=124,XL=-7*D,N=-6*D,S=5*D
/** raggio dell'angolo degli isolati (metà lato 50 m) */
export const ANGOLO=6
/** spigoli della città: raggio del cordolo esterno, del parapetto e del muro; il centro sta 8 m dentro l'ultima strada */
export const SPIGOLO={cordolo:20,parapetto:23,muro:26,dentro:8}
/** centro e quadrante (angolo iniziale in x,z) dei quattro spigoli */
export const SPIGOLI=[[-8,N+8,-Math.PI/2],[-8,S-8,0],[XL+8,S-8,Math.PI/2],[XL+8,N+8,Math.PI]]
/** rotatorie di città: r isola, R dove si dà la precedenza */
export const ROTONDE=[[-2,-2],[-5,-3],[-2,1],[-4,2],[-5,4]].map(([i,j])=>({x:i*D,z:j*D,y:0,R:19.6,r:6.4}))
const chiavi=new Set(ROTONDE.map(o=>o.x+','+o.z))
/** l'incrocio (x,z) è una rotatoria? */
export const tonda=(x,z)=>chiavi.has(Math.round(x/D)*D+','+Math.round(z/D)*D)
/** semafori solo dove servono: un incrocio interno sì e uno no, mai alle rotatorie né sul lungomare */
export const semaforo=(x,z)=>{const i=Math.round(x/D),j=Math.round(z/D);return i>-7&&i<0&&j>-6&&j<5&&!(i+j&1)&&!tonda(x,z)}
/** senza semaforo: strada che dà la precedenza (1 = quella lungo x, 0 = lungo z, 2 = tutte: rotatoria, -1 = nessuna: spigoli e semafori) */
export function cedente(x,z){
 if(tonda(x,z))return 2
 if(semaforo(x,z))return -1
 const i=Math.round(x/D),j=Math.round(z/D),bx=i===0||i===-7,bz=j===-6||j===5
 return bx&&bz?-1:bz?0:1
}
/** quanto si è dentro l'isolato rispetto al cordolo (negativo = in strada) */
export function dentro(x,z){
 const qx=Math.abs(x-(Math.floor(x/D)*D+D/2))-50+ANGOLO,qz=Math.abs(z-(Math.floor(z/D)*D+D/2))-50+ANGOLO
 return qx>0&&qz>0?ANGOLO-Math.hypot(qx,qz):ANGOLO-Math.max(qx,qz)
}
/** quanto si è oltre il cordolo esterno della città (negativo = dentro) */
export function oltre(x,z){
 const r=SPIGOLO.cordolo,qx=Math.abs(x-XL/2)+XL/2-12+r,qz=Math.abs(z-(N+S)/2)-(S-N)/2-12+r
 return qx>0&&qz>0?Math.hypot(qx,qz)-r:Math.max(qx,qz)-r
}
/** sono su un marciapiede di città? */
export const suMarciapiede=(x,z)=>oltre(x,z)>0||x>XL&&x<0&&z>N&&z<S&&dentro(x,z)>0
/** quanto i passanti si spostano verso l'interno per girare un angolo tondo: lat = asse della strada, pos = dove sono lungo la strada, axis = 1 se la strada va lungo x */
export function scarto(axis,lat,pos){
 const m=Math.round(pos/D)*D,t=Math.min(1,Math.max(0,(20-Math.abs(pos-m))/4))
 return t*t*(3-2*t)*(tonda(axis?m:lat,axis?lat:m)?2.8:1.4)
}
/** strisce pedonali: distanza dal centro dell'incrocio */
export const strisce=(x,z)=>tonda(x,z)?15.7:14.2
/** spostamento laterale morbido attorno a un'isola: [distanza dall'asse, giro del muso]; d = quanto manca al centro, R = raggio da tenere, L = da dove si comincia */
export function scansa(off,R,d,L){if(off>=R)return [off,0];const u=Math.PI*d/(2*L),c=Math.cos(u);return [off+(R-off)*c*c,Math.atan(-(R-off)*Math.sin(2*u)*Math.PI/(2*L))]}
/** navigatore: il percorso [[x,z]…] gira attorno alle isole invece di passarci sopra (isola sempre a sinistra) */
export function aggira(p){
 const o=[];
 for(let i=0;i<p.length;i++){
  const a=p[i-1],q=p[i],b=p[i+1],K=a&&b&&tonda(...q)&&Math.hypot(q[0]-Math.round(q[0]/D)*D,q[1]-Math.round(q[1]/D)*D)<1
  if(K)arco(o,q[0],q[1],a,b);else o.push(q)
  if(!b)continue
  // isole incontrate andando dritti lungo la strada
  const dx=b[0]-q[0],dz=b[1]-q[1],l=Math.hypot(dx,dz);if(l<24||Math.abs(dx)>1&&Math.abs(dz)>1)continue
  const L=[];for(const t of ROTONDE){const s=((t.x-q[0])*dx+(t.z-q[1])*dz)/l;if(s>12&&s<l-12&&Math.abs((t.x-q[0])*dz-(t.z-q[1])*dx)/l<11)L.push([s,t])}
  for(const [,t] of L.sort((u,v)=>u[0]-v[0]))arco(o,t.x,t.z,q,b)
 }
 return o
}
function arco(o,x,z,a,b){
 const T=Math.PI*2,i=Math.atan2(a[1]-z,a[0]-x)-.45,e=Math.atan2(b[1]-z,b[0]-x)+.45,g=((i-e)%T+T)%T,n=Math.max(1,Math.round(g/.5)),r=10.6
 for(let k=0;k<=n;k++){const t=i-g*k/n,q=[x+Math.cos(t)*r,z+Math.sin(t)*r];q.isola=true;if(!k)q.giro=g>2.7?'sinistra':g<1.2?'destra':'dritto';o.push(q)}
}
/** scatole tangenti a un quarto di cerchio: k pezzi, centro (x,z), quadrante a0, raggio r della faccia, spessore 2*hl verso fuori (fuori=1) o verso dentro (-1) */
export function quarto(x,z,a0,r,hl,fuori,k=3){
 const L=[],p=Math.PI/2/k
 for(let i=0;i<k;i++){const t=a0+p*(i+.5),R=r+fuori*hl,hw=Math.tan(p/2)*(fuori>0?r+2*hl:r)+.05,a=t+Math.PI/2,s=Math.abs(Math.sin(a)),c=Math.abs(Math.cos(a));L.push({x:x+Math.cos(t)*R,z:z+Math.sin(t)*R,hw,hl,a,ex:hw*c+hl*s,ez:hw*s+hl*c})}
 return L
}
