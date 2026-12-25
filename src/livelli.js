// Piani e scale dentro gli edifici: soppalchi, rampe e gradini. Il giocatore tiene la sua quota, gli altri restano al piano terra.
/** quota di chi gioca e livello (0 terra, 1 sopra, poi un numero per ogni soglia superata): gli ostacoli con `lv` valgono solo al loro livello */
export const piede={x:0,z:0,y:null,lv:0}
const EDIFICI=[],GRADINATE=[],TERRA=.28,suolo=(e,x,z)=>e.terra?e.terra(x,z):TERRA
/** scalinata all'aperto (o fuori dagli edifici a piani): stessa forma di una rampa, [x0,x1,z0,z1,yA,yB,asse,gradini] */
export const gradinata=r=>{GRADINATE.push(r)}
/** registra un edificio: {x0,x1,z0,z1,terra: quota del suolo attorno se non è quella della città (x,z)=>y, piani:[[x0,x1,z0,z1,y]],rampe:[[x0,x1,z0,z1,yA,yB,asse]],soglia: una quota o una lista} in metri di città; la rampa sale da yA (x0 o z0) a yB (x1 o z1) */
export function edificio(e){EDIFICI.push({soglia:1.7,...e});return e}
/** l'edificio a piani che copre un punto */
export const trovaEdificio=(x,z)=>trova(x,z)
const trova=(x,z)=>EDIFICI.find(e=>x>e.x0&&x<e.x1&&z>e.z0&&z<e.z1)
/** la superficie più alta raggiungibile da quota y (un gradino di mezzo metro al massimo) */
export function superficie(e,x,z,y){
 let q=suolo(e,x,z)
 for(const [a,b,c,d,h] of e.piani)if(x>=a&&x<=b&&z>=c&&z<=d&&h<=y+.5&&h>q)q=h
 for(const [a,b,c,d,ya,yb,asse] of e.rampe)if(x>=a&&x<=b&&z>=c&&z<=d){const k=asse==='z'?(z-c)/(d-c):(x-a)/(b-a),h=ya+(yb-ya)*k;if(h<=y+.5&&h>q)q=h}
 return q
}
/** a ogni passo: aggiorna quota e livello di chi gioca */
export function segui(x,z){
 const e=trova(x,z),vicino=piede.y!=null&&Math.hypot(x-piede.x,z-piede.z)<1.5
 piede.y=e?superficie(e,x,z,vicino?piede.y:suolo(e,x,z)):null;piede.x=x;piede.z=z;piede.lv=e?[].concat(e.soglia).filter(q=>piede.y>q).length:0
}
/** quota del pavimento in un punto, o null fuori dagli edifici a più livelli */
export function livello(x,z){
 const e=trova(x,z);if(!e)return null
 const t=suolo(e,x,z);return piede.y>t+.01&&Math.hypot(x-piede.x,z-piede.z)<3?superficie(e,x,z,piede.y):t
}
/** il soffitto più basso sopra un punto per chi sta a quota y (Infinity se non c'è un piano sopra) */
export function tetto(x,z,y){
 const e=trova(x,z);let q=Infinity;if(e)for(const [a,b,c,d,h,sp=.6] of e.piani)if(x>=a-.2&&x<=b+.2&&z>=c-.2&&z<=d+.2&&h>y+1.2)q=Math.min(q,h-sp)
 return q
}
/**
 * La scala su cui si trova chi sta in x,z a quota y, o null. I gradini sono quelli veri del modello: il primo è alto un'alzata, l'ultimo è a filo del piano.
 * U = posizione in gradini (0 = centro del primo), n, run (pedata), rise (alzata), low = quota di partenza, w = 0..1 quanto si è dentro la scala, asse, verso (+1 se sale con la coordinata crescente), da = coordinata del piede della scala.
 */
export function scala(x,z,y){
 let m=null
 for(const r of [...(trova(x,z)?.rampe||[]),...GRADINATE]){
  const [a,b,c,d,ya,yb,asse,n0]=r,Z=asse==='z',s=Z?z:x,l=Z?x:z,s0=Z?c:a,s1=Z?d:b;if(l<(Z?a:c)-.3||l>(Z?b:d)+.3||s<s0-1.2||s>s1+1.2)continue
  const H=Math.abs(yb-ya),n=n0||Math.max(1,Math.round(H/.165)),run=(s1-s0)/n,low=Math.min(ya,yb),verso=yb>ya?1:-1,da=verso>0?s0:s1,f=(s-da)*verso/(s1-s0)
  if(Math.abs(low+Math.max(0,Math.min(1,f))*H-y)>.45)continue
  const U=f*n-.5,k=(v,p,q)=>{v=Math.max(0,Math.min(1,(v-p)/(q-p)));return v*v*(3-2*v)},w=k(U,-1.6,-.7)*(1-k(U,n-.7,n+.3));if(w>(m?.w||0))m={U,n,run,rise:H/n,low,w,asse,verso,da}
 }
 return m
}
/** quota di una rampa in un punto, anche oltre i suoi estremi */
const quota=([a,b,c,d,ya,yb,asse],x,z)=>ya+(yb-ya)*(asse==='z'?(z-c)/(d-c):(x-a)/(b-a))
/** chi scende le scale: quota minima della telecamera in un punto (gradini o piano di sopra alle sue spalle), 0 se non è su una rampa o se la telecamera sta dalla parte bassa */
export function sottoscala(x,z){
 const e=trova(piede.x,piede.z);if(!e||piede.y==null)return 0
 const su=e.rampe.find(r=>{const X=Math.max(r[0],Math.min(r[1],piede.x)),Z=Math.max(r[2],Math.min(r[3],piede.z));return Math.hypot(X-piede.x,Z-piede.z)<.6&&Math.abs(quota(r,X,Z)-piede.y)<.6})
 if(!su||quota(su,x,z)<piede.y+.05)return 0
 let q=0;for(const [a,b,c,d,h] of e.piani)if(h<=piede.y+2.6&&x>=a&&x<=b&&z>=c&&z<=d)q=Math.max(q,h)
 if(x>=su[0]&&x<=su[1]&&z>=su[2]&&z<=su[3])q=Math.max(q,quota(su,x,z))
 return q
}
