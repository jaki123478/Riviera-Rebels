// Piani e scale dentro gli edifici: soppalchi, rampe e gradini. Il giocatore tiene la sua quota, gli altri restano al piano terra.
/** quota di chi gioca e livello (0 terra, 1 sopra, poi un numero per ogni soglia superata): gli ostacoli con `lv` valgono solo al loro livello */
export const piede={x:0,z:0,y:null,lv:0}
const EDIFICI=[],TERRA=.28
/** registra un edificio: {x0,x1,z0,z1,piani:[[x0,x1,z0,z1,y]],rampe:[[x0,x1,z0,z1,yA,yB,asse]],soglia: una quota o una lista} in metri di città; la rampa sale da yA (x0 o z0) a yB (x1 o z1) */
export function edificio(e){EDIFICI.push({soglia:1.7,...e});return e}
const trova=(x,z)=>EDIFICI.find(e=>x>e.x0&&x<e.x1&&z>e.z0&&z<e.z1)
/** la superficie più alta raggiungibile da quota y (un gradino di mezzo metro al massimo) */
export function superficie(e,x,z,y){
 let q=TERRA
 for(const [a,b,c,d,h] of e.piani)if(x>=a&&x<=b&&z>=c&&z<=d&&h<=y+.5&&h>q)q=h
 for(const [a,b,c,d,ya,yb,asse] of e.rampe)if(x>=a&&x<=b&&z>=c&&z<=d){const k=asse==='z'?(z-c)/(d-c):(x-a)/(b-a),h=ya+(yb-ya)*k;if(h<=y+.5&&h>q)q=h}
 return q
}
/** a ogni passo: aggiorna quota e livello di chi gioca */
export function segui(x,z){
 const e=trova(x,z),vicino=piede.y!=null&&Math.hypot(x-piede.x,z-piede.z)<1.5
 piede.y=e?superficie(e,x,z,vicino?piede.y:TERRA):null;piede.x=x;piede.z=z;piede.lv=e?[].concat(e.soglia).filter(q=>piede.y>q).length:0
}
/** quota del pavimento in un punto, o null fuori dagli edifici a più livelli */
export function livello(x,z){
 const e=trova(x,z);if(!e)return null
 return piede.y>TERRA+.01&&Math.hypot(x-piede.x,z-piede.z)<3?superficie(e,x,z,piede.y):TERRA
}
/** il soffitto più basso sopra un punto per chi sta a quota y (Infinity se non c'è un piano sopra) */
export function tetto(x,z,y){
 const e=trova(x,z);let q=Infinity;if(e)for(const [a,b,c,d,h,sp=.6] of e.piani)if(x>=a-.2&&x<=b+.2&&z>=c-.2&&z<=d+.2&&h>y+1.2)q=Math.min(q,h-sp)
 return q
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
