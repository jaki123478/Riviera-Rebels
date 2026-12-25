// La campagna a ovest della città: rilievo, strade, lago, borgo e boschi. Solo dati e matematica (niente grafica).
// Quote in metri; le strade sono curve per punti [x,z,quota] e il terreno si adatta alle strade.
import {seeded} from './rnd.js'
import {ALBERI,PARCHI} from './villadati.js'
const D=124,XL=-7*D,N=-6*D,S=5*D
const smooth=(a,b,v)=>{const k=Math.min(1,Math.max(0,(v-a)/(b-a)));return k*k*(3-2*k)},mix=(a,b,k)=>a+(b-a)*k
/** confini percorribili della campagna; EDGE è il muretto della città */
import {PLAZAS,LOTS,place} from './distributori.js'
export const WEST=-2080,EDGE=XL-18,TOP=N+10,BOTTOM=S-10
/** incroci del bordo ovest da cui si esce dalla città (coordinata z) e mezza larghezza del varco */
export const EXITS=[-3*D,0,3*D],GAP=9
/** mezza carreggiata */
export const HALFROAD=6
import {KD,VIALE,quotaKart,suVialetto} from './kartodromo.js'
export const LAKE={x:-1480,z:275,r:122,y:7.2}
/** spianate [x,z,semix,semiz,quota]: borgo, belvedere e benzinaio */
export const FLATS=[[-1230,150,125,44,8],[-1622,-238,24,22,80],[-988,-60,14,16,5],[-1050,-37,23,20,7]]
/** funivia: stazione bassa vicino alla riva del lago, stazione alta sul belvedere [x,z] e quote dei due basamenti */
export const FUNIVIA={A:[-1368,160],B:[-1610,-233],quote:[8.3,79.95]}
const FV=(()=>{const {A,B}=FUNIVIA,l=Math.hypot(B[0]-A[0],B[1]-A[1]),a=(B[0]-A[0])/l,b=(B[1]-A[1])/l;return (x,z)=>({u:(x-A[0])*a+(z-A[1])*b,v:(x-A[0])*b-(z-A[1])*a,l})})()
export const VILLAGE={x0:-1335,x1:-1125,z:150,y:8}
export const VIEW={x:-1624,z:-236}
/** rotatorie dove le uscite della città incontrano la Provinciale: centro, quota, raggio dell'asfalto e dell'isola */
export const ROTATORIE=[...EXITS.map((z,i)=>({x:-1000,z,y:i===1?5:6,R:18,r:6.4})),{x:-985,z:240,y:5.2,R:18,r:6.4}]
const P=[
 {name:'Provinciale',loop:true,at:[[-1000,-372,6],[-1006,-394,6.2],[-1050,-500,14],[-1200,-610,26],[-1400,-640,40],[-1600,-590,50],[-1790,-620,52],[-1920,-520,46],[-1945,-340,36],[-1865,-190,28],[-1915,-20,22],[-1935,160,16],[-1880,330,12],[-1760,470,10],[-1580,522,9.5],[-1400,505,9],[-1230,525,8.5],[-1080,480,7],[-1009,392,6],[-1000,372,6],[-997,350,6],[-986,262,5.25],[-985,240,5.2],[-987,218,5.2],[-1004,120,5],[-1001,24,5],[-1000,0,5],[-999,-24,5],[-1006,-130,5],[-984,-250,5.5],[-998,-350,6]]},
 {name:'Uscita Nord',at:[[-880,-372,0],[-902,-372.4,.6],[-930,-381,2.6],[-958,-382,4.7],[-980,-374,5.95],[-1000,-372,6]]},
 {name:'Uscita Centro',at:[[-880,0,0],[-902,.4,.5],[-930,9,2.2],[-958,10,3.9],[-980,2,4.95],[-1000,0,5]]},
 {name:'Uscita Sud',at:[[-880,372,0],[-902,371.6,.6],[-930,363,2.6],[-958,362,4.7],[-980,370,5.95],[-1000,372,6]]},
 {name:'Passo del Falco',at:[[-1000,0,5],[-1022,-1,5.05],[-1110,-10,12],[-1215,-75,22],[-1290,-20,31],[-1385,-80,41],[-1335,-185,51],[-1420,-265,61],[-1520,-195,71],[-1600,-260,80],[-1700,-320,73],[-1690,-440,61],[-1600,-590,50]]},
 {name:'Via del Lago',at:[[-985,240,5.2],[-1003,226,5.3],[-1060,170,7],[-1130,150,8],[-1230,150,8],[-1330,150,8],[-1420,95,9.5],[-1560,82,12],[-1730,130,14],[-1935,160,16]]},
 // ponte: tra quali punti la strada è sospesa sui piloni (lì il terreno non si adatta)
 {name:'Ponte del Lago',ponte:[1,8],at:[[-1420,95,9.5],[-1424,124,9.9],[-1438,170,11.4],[-1460,222,12.9],[-1470,278,13.4],[-1457,335,12.9],[-1432,385,11.7],[-1412,430,10.5],[-1403,462,9.7],[-1400,505,9]]},
 {name:'Ponte del Golfo',ponte:[1,10],mare:true,at:[[-248,-756,0],[-248,-770,.35],[-251,-792,1.7],[-268,-834,4.5],[-318,-880,7.6],[-410,-908,10.6],[-530,-902,12.4],[-650,-884,12.8],[-770,-880,12.6],[-862,-860,12.4],[-930,-806,12.8],[-972,-736,13.6],[-1000,-650,14.2],[-1022,-570,14.2],[-1049,-497,14]]}
]
/** dove il Ponte del Golfo lascia la città: asse x e mezza larghezza del varco nel parapetto nord */
export const PORTA={x:-2*D,w:8.4}
/** strade campionate ogni ~6 m: {name,loop,p:[[x,z,y]…],len,step} */
export const roads=P.map(r=>{
 const n=r.at.length,g=i=>r.loop?r.at[(i+n)%n]:r.at[Math.min(n-1,Math.max(0,i))],fine=[]
 const ends=r.loop?n:n-1
 for(let i=0;i<ends;i++)for(let k=0;k<40;k++){
  const [a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)],t=k/40
  fine.push(b.map((_,j)=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))
 }
 fine.push(r.loop?fine[0]:r.at[n-1])
 const acc=[0];for(let i=1;i<fine.length;i++)acc.push(acc[i-1]+Math.hypot(fine[i][0]-fine[i-1][0],fine[i][1]-fine[i-1][1]))
 const len=acc.at(-1),m=Math.round(len/6),step=len/m,p=[];let j=0
 for(let i=0;i<=m;i++){const s=i*step;while(j<acc.length-2&&acc[j+1]<s)j++;const t=Math.min(1,(s-acc[j])/(acc[j+1]-acc[j]||1));p.push(fine[j].map((v,q)=>mix(v,fine[j+1][q],t)))}
 // tratto sospeso: distanze d'inizio e di fine
 const vicino=q=>{let b=0,m=1e9;p.forEach((v,i)=>{const d=Math.hypot(v[0]-q[0],v[1]-q[1]);if(d<m){m=d;b=i}});return b*step}
 return {name:r.name,loop:!!r.loop,p,len,step,mare:!!r.mare,ponte:r.ponte?r.ponte.map(i=>vicino(r.at[i])):null}
})
/** mezza larghezza dell'impalcato e della parte dove si passa */
export const IMPALCATO=7.75
export const sospeso=(ri,s)=>{const q=roads[ri].ponte;return !!q&&s>q[0]&&s<q[1]}
/** chi sta sotto l'impalcato (nuota o è in barca): per lui il ponte non è terreno */
export const sotto={v:false}
const AREE=[];roads.forEach((r,ri)=>{if(!r.ponte)return;const X=r.p.map(p=>p[0]),Z=r.p.map(p=>p[1]);AREE.push([ri,Math.min(...X)-9,Math.max(...X)+9,Math.min(...Z)-9,Math.max(...Z)+9])})
/** strada sospesa sotto i piedi in (x,z): {y,d,road,s} o null. Vale anche per i tratti sul mare, fuori dalla campagna */
export function sulPonte(x,z){
 if(sotto.v)return null
 for(const [ri,a,b,c,d] of AREE)if(x>a&&x<b&&z>c&&z<d){const r=roadAt(x,z);if(r&&r.road===ri&&r.d<IMPALCATO&&(sospeso(ri,r.s)||roads[ri].mare&&x>EDGE))return r}
 return null
}
/** punto della strada r alla distanza s: {x,z,y,a} con a = direzione di marcia */
export function along(r,s){
 s=r.loop?((s%r.len)+r.len)%r.len:Math.min(r.len,Math.max(0,s))
 const i=Math.min(r.p.length-2,Math.floor(s/r.step)),t=s/r.step-i,a=r.p[i],b=r.p[i+1],g=k=>r.loop?r.p[((k%(r.p.length-1))+r.p.length-1)%(r.p.length-1)]:r.p[Math.min(r.p.length-1,Math.max(0,k))]
 const dir=k=>{const u=g(k-1),v=g(k+1);return [v[0]-u[0],v[1]-u[1]]},[p,q]=[dir(i),dir(i+1)],dx=mix(p[0],q[0],t),dz=mix(p[1],q[1],t)
 // curva morbida tra i punti (Catmull-Rom)
 const h=k=>{const P=g(i-1)[k],A=a[k],B=b[k],Q=g(i+2)[k];return A+.5*t*(B-P+t*(2*P-5*A+4*B-Q+t*(3*(A-B)+Q-P)))}
 return {x:h(0),z:h(1),y:mix(a[2],b[2],t),a:Math.atan2(dx,-dz)}
}
// segmenti in celle da 48 m per trovare in fretta la strada più vicina
const HC=48,hash=new Map(),hk=(x,z)=>Math.floor(x/HC)*4096+Math.floor(z/HC)
roads.forEach((r,ri)=>{for(let i=0;i<r.p.length-1;i++){const k=hk((r.p[i][0]+r.p[i+1][0])/2,(r.p[i][1]+r.p[i+1][1])/2);(hash.get(k)||hash.set(k,[]).get(k)).push([ri,i])}})
function each(x,z,f){const n=Math.floor(x/HC),m=Math.floor(z/HC);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const l=hash.get((n+i)*4096+m+j);if(l)for(const [ri,k] of l){
 const a=roads[ri].p[k],b=roads[ri].p[k+1],ux=b[0]-a[0],uz=b[1]-a[1],t=Math.min(1,Math.max(0,((x-a[0])*ux+(z-a[1])*uz)/(ux*ux+uz*uz)))
 f(Math.hypot(x-a[0]-ux*t,z-a[1]-uz*t),a[2]+(b[2]-a[2])*t,ri,k,t)}}}
/** strada più vicina entro ~48 m: {d,y,road,s} oppure null */
export function roadAt(x,z){let o=null;each(x,z,(d,y,ri,k,t)=>{if(!o||d<o.d)o={d,y,road:ri,s:(k+t)*roads[ri].step}});return o}

const hsh=(i,j)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296}
const noise=(x,z)=>{const i=Math.floor(x),j=Math.floor(z);let u=x-i,v=z-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mix(mix(hsh(i,j),hsh(i+1,j),u),mix(hsh(i,j+1),hsh(i+1,j+1),u),v)}
export const fbm=(x,z)=>noise(x,z)*.53+noise(x*2.1+7,z*2.1)*.27+noise(x*4.3,z*4.3+3)*.13+noise(x*9,z*9)*.07

// quote di riferimento: strade ogni 30 m, bordo città, cime
const anchors=[];roads.forEach((r,ri)=>{for(let i=0;i<r.p.length;i+=5)if(!sospeso(ri,i*r.step))anchors.push(r.p[i])})
/**
 * Confine della campagna: distanza dal bordo, positiva dentro. Non è un rettangolo: angoli larghi a ovest, costa a insenature e
 * punte, e verso la città il profilo rientra fino ai suoi angoli.
 */
export function confine(x,z){
 const R=340,T0=TOP+30*smooth(-1010,EDGE,x),B0=BOTTOM-30*smooth(-1010,EDGE,x),cx=WEST+R,cz=Math.min(B0-R,Math.max(T0+R,z)),fx=Math.min(x-cx,0),fz=z-cz
 const base=R-Math.hypot(fx,fz),k=smooth(EDGE+5,EDGE-150,x)
 return base+k*(26*Math.sin(x*.0088+3.3)+13*Math.sin(x*.0225+z*.013+1)+30*Math.sin(z*.0102+2.2)*smooth(-1500,-1900,x)+6*Math.sin(z*.037-x*.02+2)+2)
}
for(let z=N-100;z<=S+100;z+=40)anchors.push([EDGE,z,.1])
const peaks=[[-1500,-420,118,120],[-1790,-420,96,90],[-1180,-300,52,110],[-1780,-60,66,85],[-1140,330,30,70],[-1700,300,34,75],[-1250,-470,46,80]]
function raw(x,z){
 let a=0,b=0,near=1e9
 for(const p of anchors){const d=(p[0]-x)**2+(p[1]-z)**2,w=1/(d*Math.sqrt(d)+6e4);a+=p[2]*w;b+=w;if(d<near)near=d}
 near=Math.sqrt(near);const free=smooth(18,120,near),far=smooth(EDGE,EDGE-260,x)
 let h=a/b+(fbm(x*.0085+40,z*.0085+9)-.42)*free*(14+46*far)
 for(const [px,pz,ph,pr] of peaks){const k=Math.exp(-((x-px)**2+(z-pz)**2)/(pr*pr));h=mix(h,ph*(.8+.45*fbm(x*.02,z*.02)),k*free)}
 // montagne tutto intorno, così la zona finisce contro pendii veri
 const out=confine(x,z),rim=smooth(85,-25,out)
 h+=rim*(30+62*fbm(x*.012,z*.012))*smooth(EDGE-10,EDGE-190,x)
 return h
}
// griglia del terreno: la stessa usata dalla grafica, così le ruote toccano davvero quello che si vede
export const CELL=6,GX=-2262,GZ=N-130,NX=Math.round((EDGE-GX)/CELL)+1,NZ=Math.round((S-N+260)/CELL)+1
let grid=null
export function heights(){
 if(grid)return grid
 grid=new Float32Array(NX*NZ)
 for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){
  const x=Math.min(EDGE,GX+i*CELL),z=GZ+j*CELL;let h=raw(x,z)
  for(const [fx,fz,hw,hl,y] of FLATS){const d=Math.hypot(Math.max(0,Math.abs(x-fx)-hw),Math.max(0,Math.abs(z-fz)-hl));h=mix(y-.06,h,smooth(0,34,d))}
  const lr=Math.hypot(x-LAKE.x,z-LAKE.z)+10*(fbm(x*.03,z*.03)-.5);h=mix(LAKE.y+(lr-LAKE.r)*(lr<LAKE.r?.09:.05),h,smooth(LAKE.r+12,LAKE.r+70,lr))
  let d0=1e9,a=0,b=0,y0=0,r0=0;each(x,z,(d,y,q,k,t)=>{if(sospeso(q,(k+t)*roads[q].step))return;if(d<d0){d0=d;y0=y;r0=q}const w=1/(Math.max(d-7,0)**2+.4)**2;a+=y*w;b+=w})
  // sul passo, dal lato a valle il pendio cade sotto la strada
  if(r0===4&&d0<48&&h<y0+.6&&!FLATS.some(f=>Math.hypot(x-f[0],z-f[1])<45))h-=7*smooth(9,20,d0)*(1-smooth(36,48,d0))
  if(b)h=mix(a/b-.32,h,smooth(10,r0===4?26:46,d0))
  h=mix(.1,h,smooth(EDGE,EDGE-34,x));if(d0<11&&x>EDGE-34)h=Math.min(h,a/b-.32)
  // oltre i confini il monte scende fino al mare
  // rotatorie: un disco in piano sotto l'asfalto
  for(const o of ROTATORIE){const d=Math.hypot(x-o.x,z-o.z);if(d<o.R+26)h=mix(o.y-.32,h,smooth(o.R+3,o.R+26,d))}
  // kartodromo: tutto in piano dentro il recinto, la strada vicina resta com'è
  {const d=Math.hypot(Math.max(0,Math.abs(x-KD.x)-KD.hw),Math.max(0,Math.abs(z-KD.z)-KD.hl));if(d<38)h=mix(h,mix(KD.y-.06,h,smooth(0,38,d)),smooth(8.5,13,d0))}
  // stazione bassa della funivia: piazzale in piano
  {const q=FV(x,z),d=Math.hypot(Math.max(0,Math.abs(q.u)-13),Math.max(0,Math.abs(q.v)-7));if(d<7)h=mix(FUNIVIA.quote[0]-.05,h,smooth(0,7,d))}
  const out=-confine(x,z);h=mix(h,-7,smooth(30,104,out+14*(fbm(x*.02+3,z*.02)-.5)))
  grid[j*NX+i]=h
 }
 return grid
}
function terrain(x,z){
 const g=heights(),u=Math.min(NX-1.001,Math.max(0,(x-GX)/CELL)),v=Math.min(NZ-1.001,Math.max(0,(z-GZ)/CELL)),i=Math.floor(u),j=Math.floor(v),p=u-i,q=v-j
 const a=g[j*NX+i],b=g[j*NX+i+1],c=g[(j+1)*NX+i],d=g[(j+1)*NX+i+1]
 return p+q<=1?a+(b-a)*p+(c-a)*q:d+(c-d)*(1-p)+(b-d)*(1-q)
}
/** altezza del suolo in campagna */
export function hill(x,z){
 for(const o of ROTATORIE){const d=Math.hypot(x-o.x,z-o.z);if(d<o.R)return o.y+Math.min(1,Math.max(0,(o.r-d)/.35))*.14}
 const p=sulPonte(x,z);if(p)return p.y
 let r=roadAt(x,z);if(r&&sospeso(r.road,r.s))r=null
 if(r&&r.d<HALFROAD+.2)return r.y
 const q=quotaKart(x,z);if(q!=null)return q
 if(suVialetto(x,z)&&z<KD.z-KD.hl)return mix(8,KD.y,Math.min(1,Math.max(0,(z-VIALE.z0)/32)))
 const t=x>EDGE?.215:terrain(x,z)
 return r&&r.d<HALFROAD+2.2?mix(r.y,t,(r.d-HALFROAD-.2)/2):t
}
export const inCountry=x=>x<XL-12
/** punto percorribile fuori città (varchi compresi) */
export function open(x,z,m=0){
 if(x>EDGE)return EXITS.some(e=>Math.abs(z-e)<GAP-2)
 return !!sulPonte(x,z)||confine(x,z)>m&&Math.hypot(x-LAKE.x,z-LAKE.z)>LAKE.r+m||roadAt(x,z)?.d<HALFROAD+3&&x<EDGE
}
/** contorno della campagna [x,z] in senso orario da nord-est a sud-est, scostato di k metri verso l'esterno: mappe, sbarramenti e scogli */
export function contorno(k=0,passo=12){
 const o=[],C=[-1480,(TOP+BOTTOM)/2];let last=null
 for(let a=0;a<=900;a++){const t=-.32-a/900*(2*Math.PI-.64),dx=Math.cos(t),dz=Math.sin(t);let lo=100,hi=1100;for(let i=0;i<18;i++){const m=(lo+hi)/2;if(confine(C[0]+dx*m,C[1]+dz*m)>-k)lo=m;else hi=m}
  const p=[C[0]+dx*lo,C[1]+dz*lo];if(p[0]>EDGE)continue;if(!last||Math.hypot(p[0]-last[0],p[1]-last[1])>=passo){o.push(p);last=p}}
 return o
}
/** riporta a riva chi finisce nel lago; true se lo ha spostato */
export function shore(o,m=1){const dx=o.x-LAKE.x,dz=o.z-LAKE.z,d=Math.hypot(dx,dz)||1;if(d>=LAKE.r-6+m)return false;const k=(LAKE.r-6+m)/d;o.x=LAKE.x+dx*k;o.z=LAKE.z+dz*k;return true}

/** case del borgo [x,z,larghezza,profondità,altezza,tipo,lato]: lato -1 guarda a sud, 1 a nord */
export const houses=[]
{const r=seeded(77);for(const side of [-1,1]){let x=VILLAGE.x1-6;let n=0;while(x>VILLAGE.x0+8){const w=9+r()*5,d=8+r()*3;if(side<0&&n===3){x-=26;n++;continue}/* dove passa il vialetto del kartodromo niente casa */if(side>0&&Math.abs(x-w/2-VIALE.x)<w/2+4){r();r();r();x-=w+2.5+r()*6;n++;continue}houses.push([x-w/2,VILLAGE.z+side*(14.5+d/2+r()*2),w,d,5.4+Math.floor(r()*2)*2.7,Math.floor(r()*4),side]);x-=w+2.5+r()*6;n++}}}
/** chiesa col campanile, sulla piazzetta */
export const CHURCH={x:-1201,z:VILLAGE.z-33,w:11,d:19,h:9}
const inVillage=(x,z)=>x>VILLAGE.x0-12&&x<VILLAGE.x1+12&&Math.abs(z-VILLAGE.z)<46
/** dentro il kartodromo o sul suo vialetto: niente alberi */
export const alKart=(x,z,m=4)=>Math.abs(x-KD.x)<KD.hw+m&&Math.abs(z-KD.z)<KD.hl+m||Math.abs(x-VIALE.x)<7&&z>VIALE.z0-2&&z<VIALE.z1
/** alberi e sassi: {x,z,y,s,a,k} k: 0 pino, 1 quercia, 2 frassino, 3 cipresso, 4 cespuglio, 5-6 massi */
export const plants=[]
for(const [u,v] of PARCHI)for(const [X,Z,k,s] of ALBERI)if(k)plants.push({x:u+X,z:v+Z,y:.34,s,a:X*2.4+Z,k})
for(const p of LOTS)for(const [X,Z,k,s,y=.38] of p.plants||[]){const [x,z]=place(p,X,Z);plants.push({x,z,y,s,a:X*2.4+Z,k})}
// pini e siepi nelle aiuole delle stazioni di servizio
for(const p of PLAZAS){let i=0;const q=(X,Z,k,s)=>{const [x,z]=place(p,X,Z);plants.push({x,z,y:.38,s,a:++i*2.4,k})};for(const X of [-38,-27,-9,9,22,33])q(X,-41.4,i%3?1:0,.62+i%4*.09);for(let X=-41;X<42;X+=4.6)q(X,-42.6,4,.62);q(-40.6,24,1,.5);for(const Z of [21,25,29])q(-37.6,Z,4,.42);q(42.2,40,4,.6);q(42.2,29,4,.5);q(42.2,35,3,.42)}
{
 const r=seeded(5150),add=(x,z,k,s)=>plants.push({x,z,y:hill(x,z)-(k===5||k===6?.25*s:.12),s,a:r()*6.28,k})
 for(let x=WEST-20;x<EDGE-9;x+=10.5)for(let z=TOP-60;z<BOTTOM+60;z+=10.5){
  const u=x+(r()-.5)*9,v=z+(r()-.5)*9,q=r(),k=r(),big=r(),road=roadAt(u,v)
  if(confine(u,v)<-38||ROTATORIE.some(o=>Math.hypot(u-o.x,v-o.z)<o.R+3)||road&&road.d<10.5||Math.hypot(u-LAKE.x,v-LAKE.z)<LAKE.r+4||inVillage(u,v)||u>EDGE-8||FLATS.some(([fx,fz,hw,hl])=>Math.abs(u-fx)<hw+3&&Math.abs(v-fz)<hl+3)||alKart(u,v))continue
  const h=terrain(u,v),grade=Math.hypot(terrain(u+3,v)-terrain(u-3,v),terrain(u,v+3)-terrain(u,v-3))/6
  const wood=smooth(.4,.58,fbm(u*.011+3,v*.011+80))
  if(q<wood*.62&&grade<.95)add(u,v,h>30+20*(k-.5)?(k<.9?0:2):k<.5?1:k<.66?2:k<.8?8:7,.72+big*.55)
  else if(q>.93)add(u,v,4,.7+big*.8)
  else if(q>.905-grade*.09)add(u,v,big<.5?5:6,.5+k*1.5)
 }
 // cipressi lungo la via che porta al borgo
 const via=roads[5];for(let s=50;s<via.len;s+=15)for(const e of [-1,1]){const p=along(via,s);if(inVillage(p.x,p.z)||s>520)continue;const x=p.x+Math.cos(p.a)*9.4*e,z=p.z+Math.sin(p.a)*9.4*e,q=roadAt(x,z);if(q.d>8.5)add(x,z,3,.85+r()*.25)}
}
// sotto il viadotto del treno e attorno alle sue stazioni non cresce niente (misure in trenino.js)
for(let i=plants.length-1;i>=0;i--){const p=plants[i];if(p.x>-913.5&&p.x<-896&&Math.abs(p.z)<487)plants.splice(i,1)}
// sotto la funivia il bosco è tagliato, attorno alla stazione bassa c'è il piazzale
{const via=p=>{const q=FV(p.x,p.z);return q.u>-15&&q.u<26&&q.v>-19&&q.v<10||q.u>0&&q.u<q.l+14&&Math.abs(q.v)<8.2};for(let i=plants.length-1;i>=0;i--)if(via(plants[i]))plants.splice(i,1)
 // cespugli bassi nelle aiuole recintate davanti alle due stazioni
 const {A,B,quote}=FUNIVIA,l=FV(0,0).l,dx=(B[0]-A[0])/l,dz=(B[1]-A[1])/l;for(const [c,q,y] of [[A,1,quote[0]],[B,-1,quote[1]]])for(const e of [-1,1])for(const [u,v,s] of [[10.1,2.6,.26],[10.3,3.8,.24],[11.4,3.1,.33],[12.4,2.5,.4],[12.3,3.9,.42]])plants.push({x:c[0]+(dx*u+dz*v*e)*q,z:c[1]+(dz*u-dx*v*e)*q,y:y+.1,s,a:u*2.4+v,k:4})}
/** guardrail [x,z,direzione,quota] ogni 6 m dove a lato della strada c'è il vuoto */
export const rails=[]
for(const [ri,r] of roads.entries())for(let i=0;i<r.p.length-1;i++)for(const e of [-1,1]){
 if(sospeso(ri,(i+.5)*r.step))continue
 const c=along(r,(i+.5)*r.step),X=k=>c.x+Math.cos(c.a)*k*e,Z=k=>c.z+Math.sin(c.a)*k*e
 if(c.y-hill(X(17),Z(17))<2.2)continue
 let clear=true;each(X(7.3),Z(7.3),(d,y,q)=>{if(q!==ri&&d<10)clear=false});if(ROTATORIE.some(o=>Math.hypot(c.x-o.x,c.z-o.z)<o.R+9))clear=false;if(clear&&!(Math.abs(X(7.3)-FLATS[1][0])<30&&Math.abs(Z(7.3)-FLATS[1][1])<28))rails.push([X(7.3),Z(7.3),c.a,c.y,Math.atan((along(r,(i+1)*r.step-1e-4).y-along(r,i*r.step).y)/r.step),e])
}
/** sponde dei ponti [x,z,direzione,mezza lunghezza]: il cordolo con la ringhiera, dai due lati */
export const sponde=[]
for(const [ri,r] of roads.entries())if(r.ponte){const [a,b]=r.ponte,n=Math.round((b-a)/5),l=(b-a)/n;for(let i=0;i<n;i++)for(const e of [-1,1]){const c=along(r,a+(i+.5)*l);sponde.push([c.x+Math.cos(c.a)*7.45*e,c.z+Math.sin(c.a)*7.45*e,c.a,l/2+.25])}}
/** ostacoli solidi della campagna, nel formato di solid.js */
export function posizioneCasello(){
 const r=roads.find(q=>q.mare),s=roadAt(-950,-780).s
 const p=along(r,s)
 return {...p,inclinazione:Math.atan2(along(r,s+6).y-along(r,s-6).y,12),quota:.012+roads.indexOf(r)*.004}
}
export function countrySolids(box){
 const o=[]
 for(const p of plants)if(p.k<4||p.k>6)o.push({...box(p.x,p.z,p.k===1?.42*p.s:.3*p.s,p.k===1?.42*p.s:.3*p.s),mat:'albero'});else if(p.k===4){if(p.x>XL&&p.s>.3)o.push(box(p.x,p.z,.6*p.s,.6*p.s,'foot'))}else if(p.k>4&&p.s>.8)o.push({...box(p.x,p.z,.72*p.s,.72*p.s),thin:true})
 for(const [x,z,w,d] of houses)o.push(box(x,z,w/2,d/2))
 {
  const p=posizioneCasello(),a=p.a
  for(const k of [-4.08,0,4.08]){
   const x=p.x+Math.cos(a)*k,z=p.z+Math.sin(a)*k
   o.push({...box(x,z,.525,6.45),a,mat:'muro'})
   o.push({...box(x,z,.425,1.15),a,mat:'muro'})
  }
 }
 o.push(box(CHURCH.x,CHURCH.z,CHURCH.w/2,CHURCH.d/2),box(CHURCH.x+8,CHURCH.z+5,2.4,2.4))
 for(const [x,z,a] of rails)o.push({...box(x,z,.12,3.1),a,thin:true,mat:'guardrail'})
 for(const [x,z,w,l] of parapet)o.push({...box(x,z,w,l),thin:true,mat:'ringhiera'})
 // confini, muretto della città interrotto ai varchi
 // il bordo segue la costa con pannelli girati; dove passa una strada resta aperto
 {const L=contorno(3.5,13);L.unshift([EDGE+4,L[0][1]]);L.push([EDGE+4,L.at(-1)[1]]);for(let i=1;i<L.length;i++){const [a,b]=L[i-1],[c,d]=L[i],x=(a+c)/2,z=(b+d)/2,l=Math.hypot(c-a,d-b);if(roadAt(x,z)?.d<l/2+HALFROAD+2)continue;o.push({...box(x,z,3,l/2+1.2),a:Math.atan2(c-a,b-d),mat:'albero'})}}
 for(const q of sponde)o.push({...box(q[0],q[1],.22,q[3]),a:q[2],thin:true,sopra:1,mat:'guardrail'})
 // isole delle rotatorie: si sbatte solo sulle pietre al centro
 for(const q of ROTATORIE)for(const a of [0,Math.PI/4])o.push({...box(q.x,q.z,3.1,3.1),a,mat:'muro'})
 let z=N-24;for(const e of [...EXITS,null]){const q=e==null?S+24:e-GAP;o.push(box(XL-15.2,(z+q)/2,.35,(q-z)/2));z=e+GAP}
 return o
}
/** parapetto del belvedere [x,z,semix,semiz] */
export const parapet=[[-1646.5,-236,.25,20],[-1624,-215.7,22.5,.25]]

// ---- navigatore: grafo delle strade di campagna ----
const nodes=[],links=[],first=[]
roads.forEach((r,ri)=>{first[ri]=nodes.length;const m=r.loop?r.p.length-1:r.p.length;for(let i=0;i<m;i++){nodes.push(r.p[i]);links.push([])}
 for(let i=0;i<r.p.length-1;i++){const a=first[ri]+i,b=first[ri]+(i+1)%m;links[a].push(b);links[b].push(a)}})
roads.forEach((r,ri)=>{if(!ri)return;for(const i of [0,r.p.length-1]){const p=r.p[i];if(p[0]>EDGE)continue
 // ogni capo si aggancia al punto più vicino di ciascuna strada che passa di lì
 roads.forEach((o,oi)=>{if(oi===ri)return;let b=-1,bd=30;const e=first[oi+1]??nodes.length;for(let k=first[oi];k<e;k++){const d=Math.hypot(nodes[k][0]-p[0],nodes[k][1]-p[1]);if(d<bd){bd=d;b=k}}
 if(b>=0){links[first[ri]+i].push(b);links[b].push(first[ri]+i)}})}})
// rotatorie: al posto dei punti al centro c'è un anello a senso unico (l'isola resta a sinistra). links[a] contiene b se da b si va verso a
const tolti=new Set()
for(const o of ROTATORIE){
 const base=nodes.length,n=12,r=10.6,A=p=>Math.atan2(o.z-p[1],p[0]-o.x),dist=p=>Math.hypot(p[0]-o.x,p[1]-o.z),via=[];nodes.forEach((p,k)=>{if(!tolti.has(k)&&dist(p)<r+2)via.push(k)})
 const bracci=new Set();for(const k of via)for(const q of links[k])if(dist(nodes[q])>=r+2)bracci.add(q)
 for(const k of via){tolti.add(k);for(const q of links[k])links[q]=links[q].filter(v=>v!==k);links[k]=[]}
 for(let i=0;i<n;i++){const t=i/n*Math.PI*2;nodes.push([o.x+Math.cos(t)*r,o.z-Math.sin(t)*r,o.y]);links.push([])}
 for(let i=0;i<n;i++)links[base+(i+1)%n].push(base+i)
 const giro=(p,d)=>base+((Math.round(A(p)/(Math.PI*2)*n+d)%n)+n)%n
 for(const q of bracci){links[giro(nodes[q],.7)].push(q);links[q].push(giro(nodes[q],-.7))}
}
const nodeAt=(x,z)=>{let b=0,bd=1e9;for(let k=0;k<nodes.length;k++){if(tolti.has(k))continue;const d=(nodes[k][0]-x)**2+(nodes[k][1]-z)**2;if(d<bd){bd=d;b=k}}return b}
const trees=new Map()
function spread(from){
 if(trees.has(from))return trees.get(from)
 const dist=new Float64Array(nodes.length).fill(1e9),prev=new Int32Array(nodes.length).fill(-1),q=[from],inq=new Set(q);dist[from]=0
 while(q.length){const k=q.shift();inq.delete(k);for(const n of links[k]){const d=dist[k]+Math.hypot(nodes[n][0]-nodes[k][0],nodes[n][1]-nodes[k][1]);if(d<dist[n]-1e-6){dist[n]=d;prev[n]=k;if(!inq.has(n)){inq.add(n);q.push(n)}}}}
 if(trees.size>24)trees.delete(trees.keys().next().value)
 const t={dist,prev};trees.set(from,t);return t
}
/** percorso fuori città tra due punti (o un varco): {pts,len} */
export function countryRoute(x,z,tx,tz){
 const a=nodeAt(x,z),t=spread(nodeAt(tx,tz)),pts=[];for(let k=a;k>=0;k=t.prev[k])pts.push([nodes[k][0],nodes[k][1]])
 return {pts,len:t.dist[a]}
}
