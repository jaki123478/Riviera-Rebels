// Come si aprono le portiere vere. Quasi tutte girano sui cardini davanti; le altre fanno il loro movimento:
//  forbice   Lamborghini V12: la porta ruota verso l'alto attorno al cardine davanti
//  farfalla  Ferrari Enzo e LaFerrari, McLaren P1: il cardine segue il montante, la porta va in fuori e in alto insieme
//  gabbiano  Pagani Huayra, Mercedes 300 SL: cardine sul tetto, si alza di lato con il suo pezzo di tetto
//  elica     Koenigsegg: prima si scosta dalla fiancata, poi si mette in verticale davanti
// Solo numeri: coordinate del veicolo, x destra, y su, z dietro. Serve alla porta (sportello.js) e alle mani di chi sale (salita.js).
export const APERTURE={aventador:'forbice',sian:'forbice',countach:'forbice',lp400:'forbice',enzo:'farfalla',laferrari:'farfalla',p1:'farfalla',huayra:'gabbiano',sl300:'gabbiano',agera:'elica',jesko:'elica'}
/** tipo di apertura di un modello */
export const apertura=kind=>APERTURE[String(kind||'').replace(/^pol_/,'')]||'battente'
/** quanto è largo da ogni lato il tetto che resta fermo tra due ali di gabbiano */
export const COLMO=.2
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,tr=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)}
/** rotazione di un angolo attorno a un asse (vettore di lunghezza 1), come matrice 3x3 per righe */
const ruota=([x,y,z],a)=>{const c=Math.cos(a),s=Math.sin(a),t=1-c;return [t*x*x+c,t*x*y-s*z,t*x*z+s*y,t*x*y+s*z,t*y*y+c,t*y*z-s*x,t*x*z-s*y,t*y*z+s*x,t*z*z+c]}
const per=(A,B)=>[0,1,2].flatMap(i=>[0,1,2].map(j=>A[i*3]*B[j]+A[i*3+1]*B[3+j]+A[i*3+2]*B[6+j]))
const asse=(x,y,z)=>{const l=Math.hypot(x,y,z);return [x/l,y/l,z/l]}
/** posizione della porta aperta di k (0 chiusa, 1 aperta). q={tipo,hw,z0,cinta,tetto}, lato -1 guida, 1 passeggero. Torna {R rotazione, C cardine, T spostamento} */
export function posa(q,k,lato=-1){
 const {tipo,hw,z0}=q,y=q.cinta??.8,s=lato
 if(tipo==='forbice')return {R:per(ruota([0,0,1],-s*.1*k),ruota([1,0,0],-1.2*k)),C:[s*(hw-.1),y-.2,z0+.05],T:[s*.05*tr(0,.25,k),0,0]}
 if(tipo==='elica')return {R:ruota([1,0,0],-1.5*tr(.12,1,k)),C:[s*(hw-.1),y-.2,z0+.12],T:[s*.3*tr(0,.45,k),0,0]}
 if(tipo==='farfalla')return {R:ruota(asse(-s*.75,.55,.36),s*1.25*k),C:[s*(hw-.12),y-.14,z0+.03],T:[s*.03*tr(0,.2,k),0,0]}
 if(tipo==='gabbiano')return {R:ruota([0,0,1],s*1.42*k),C:[s*COLMO,q.tetto??1.15,z0],T:[0,.012*tr(0,.2,k),0]}
 return {R:ruota([0,1,0],s*1.12*k),C:[s*(hw-.04),0,z0],T:[0,0,0]}
}
/** dove finisce un punto della porta chiusa quando è aperta di k */
export function segui(P,[x,y,z]){const {R,C,T}=P,a=x-C[0],b=y-C[1],c=z-C[2];return [R[0]*a+R[1]*b+R[2]*c+C[0]+T[0],R[3]*a+R[4]*b+R[5]*c+C[1]+T[1],R[6]*a+R[7]*b+R[8]*c+C[2]+T[2]]}
/** mette la porta (un gruppo di sportello.js o del modello) nella posizione k */
export function apri(porta,k,lato=-1){
 const u=porta.userData;if(!u.ferma){u.ferma=porta.position.toArray();u.posa=-1}if(u.posa===k)return;u.posa=k
 if(!u.moto){porta.rotation.y=lato*1.12*k;return}
 const P=posa(u.moto,k,lato),[x,y,z]=segui(P,u.ferma),R=P.R;porta.position.set(x,y,z)
 // dalla matrice al quaternione, per angoli sotto i 180 gradi
 const w=Math.sqrt(Math.max(1e-9,1+R[0]+R[4]+R[8]))/2;porta.quaternion.set((R[7]-R[5])/(4*w),(R[2]-R[6])/(4*w),(R[3]-R[1])/(4*w),w)
}
