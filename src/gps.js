// Navigatore: percorso più corto sulla griglia di strade.
const D=124,XL=-7*D,N=-6*D,S=5*D
const near=(v,lo,hi)=>Math.min(hi,Math.max(lo,Math.round(v/D)*D))
/** punti da seguire da (x,z) a (tx,tz), compresi partenza e arrivo */
export function route(x,z,tx,tz){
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
 return [[x,z],...mid,[tx,tz]].filter((p,i,l)=>!i||Math.hypot(p[0]-l[i-1][0],p[1]-l[i-1][1])>1)
}
export const length=r=>r.slice(1).reduce((s,p,i)=>s+Math.hypot(p[0]-r[i][0],p[1]-r[i][1]),0)
/** prossima svolta: {dist, side: 'destra'|'sinistra'} oppure null se si va dritti */
export function turn(r){
 let d=0
 for(let i=1;i<r.length-1;i++){
  const ux=r[i][0]-r[i-1][0],uz=r[i][1]-r[i-1][1],vx=r[i+1][0]-r[i][0],vz=r[i+1][1]-r[i][1],l=Math.hypot(ux,uz)
  d+=l;if(l<14&&i===1||Math.hypot(vx,vz)<14)continue
  const c=ux*vz-uz*vx;if(Math.abs(c)>l*Math.hypot(vx,vz)*.5)return {dist:d,side:c>0?'destra':'sinistra'}
 }
 return null
}
