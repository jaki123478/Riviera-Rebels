// Kartodromo del Lago: tracciato dal disegno dell'utente (curve, box e misure), dove si è in pista, muri e gomme, traiettoria ideale.
// Solo dati e conti, niente grafica (vedi salakart.js) e niente gara (vedi garakart.js). Metri; a = direzione, avanti = (sin a, −cos a).
import {clamp,mix} from './race.js'
import {velocitagiro} from './movimenti/velocitagiro.js'
/** spianata: centro, quota dell'asfalto, mezze misure */
export const KD={x:-1243.8,z:343.4,y:8.4,hw:103,hl:153.5}
const OX=-1248,OZ=343
/** dal disegno (pixel) al mondo */
export const px=(u,v)=>[OX-(v-635)/3.7,OZ+(u-1000)/5.2]
// spigoli del tracciato nel disegno e raggio della curva in metri; senso orario, come nel disegno
const SPIGOLI=[[265,310,20],[1280,310,17],[1280,480,15],[900,590,16],[900,830,16],[1210,830,14],[1310,600,12],[1575,585,14],[1575,440,12.5],[1362,440,12],[1362,310,12],[1735,310,24],[1735,600,26],[1440,960,22],[705,960,22],[760,760,20],[690,620,13],[265,620,22]]
export const NOMI=['Curva del Lago','Staccata','Uscita box','Tornante basso','Curva 5','Curva 6','Chicane','Tornante alto','Curva 9','Raccordo','Ritorno','Curvone','Discesa','Curva 14','Curva 13','Esse','Curva 3','Curva 2']
const PASSO=2
/** punti dell'asse ogni ~2 m: {x,z,a,k,s,h}; k > 0 gira a destra, h = mezza larghezza */
export const ASSE=[]
/** curve: {i,da,a,k,r} con da/a = metri dall'arrivo */
export const CURVE=[]
let lungo=0
{
 const V=SPIGOLI.map(([u,v,r])=>[...px(u,v),r]),n=V.length,C=V.map((b,i)=>{
  const a=V[(i+n-1)%n],c=V[(i+1)%n],lu=Math.hypot(b[0]-a[0],b[1]-a[1]),lv=Math.hypot(c[0]-b[0],c[1]-b[1]),u=[(b[0]-a[0])/lu,(b[1]-a[1])/lu],v=[(c[0]-b[0])/lv,(c[1]-b[1])/lv]
  const cr=u[0]*v[1]-u[1]*v[0],giro=Math.acos(clamp(u[0]*v[0]+u[1]*v[1],-1,1)),t=b[2]*Math.tan(giro/2);return {b,u,v,giro,verso:Math.sign(cr),t,r:b[2]}})
 // tratti: dritto fino alla curva, poi arco
 const T=[];for(let i=0;i<n;i++){const q=C[(i+1)%n],p=C[i],x0=p.b[0]+p.v[0]*p.t,z0=p.b[1]+p.v[1]*p.t,x1=q.b[0]-q.u[0]*q.t,z1=q.b[1]-q.u[1]*q.t;T.push({l:Math.hypot(x1-x0,z1-z0),x:x0,z:z0,dx:q.u[0],dz:q.u[1],k:0});T.push({l:q.r*q.giro,x:x1,z:z1,dx:q.u[0],dz:q.u[1],k:q.verso/q.r,i:(i+1)%n})}
 // l'arrivo sta sul rettilineo principale (primo tratto), a 100 m dalla sua partenza
 const L=T.reduce((a,t)=>a+t.l,0),taglio=100;lungo=L
 let s=-taglio;for(const t of T){t.s=s;if(t.i!=null)CURVE.push({i:t.i,da:s,a:s+t.l,k:t.k,r:1/Math.abs(t.k)});s+=t.l}
 const N=Math.round(L/PASSO);let j=0
 for(let i=0;i<N;i++){
  let q=i*L/N;const t=T.find(t=>q>=t.s&&q<t.s+t.l)||T.find(t=>q-L>=t.s&&q-L<t.s+t.l);if(!(q>=t.s&&q<t.s+t.l))q-=L;const m=q-t.s,g=m*t.k
  // destra = (−dz, dx) con z verso il basso della mappa
  const nx=-t.dz,nz=t.dx,x=t.k?t.x+(t.dx*Math.sin(g)+nx*(1-Math.cos(g)))/t.k:t.x+t.dx*m,z=t.k?t.z+(t.dz*Math.sin(g)+nz*(1-Math.cos(g)))/t.k:t.z+t.dz*m,dx=t.dx*Math.cos(g)+nx*Math.sin(g),dz=t.dz*Math.cos(g)+nz*Math.sin(g)
  ASSE.push({x,z,a:Math.atan2(dx,-dz),k:t.k,s:i*L/N,h:4.5})
 }
 // il rettilineo principale è largo 10 m, il resto 9
 for(const p of ASSE){const d=p.s>L-120?p.s-L:p.s;p.h=4.5+.5*clamp((d+95)/20,0,1)*clamp((82-d)/20,0,1)}
}
export const LUNGO=lungo,NP=ASSE.length,DS=LUNGO/NP
/** differenza tra due posizioni sul giro, tra −metà e +metà */
export const giroDelta=d=>{d%=LUNGO;return d>LUNGO/2?d-LUNGO:d<-LUNGO/2?d+LUNGO:d}
/** punto dell'asse a s metri, spostato di o metri a destra */
export function puntoPista(s,o=0){
 const q=((s%LUNGO)+LUNGO)%LUNGO/DS,i=Math.floor(q)%NP,j=(i+1)%NP,t=q-Math.floor(q),A=ASSE[i],B=ASSE[j];let da=B.a-A.a;da=Math.atan2(Math.sin(da),Math.cos(da));const a=A.a+da*t
 return {x:mix(A.x,B.x,t)+Math.cos(a)*o,z:mix(A.z,B.z,t)+Math.sin(a)*o,a,k:mix(A.k,B.k,t),h:mix(A.h,B.h,t)}
}
// cerca veloce: per ogni quadrato di 8 m i punti dell'asse vicini
const Q=8,celle=new Map()
ASSE.forEach((p,i)=>{for(let u=Math.floor((p.x-20)/Q);u<=Math.floor((p.x+20)/Q);u++)for(let v=Math.floor((p.z-20)/Q);v<=Math.floor((p.z+20)/Q);v++){const k=u*4096+v;let c=celle.get(k);if(!c)celle.set(k,c=[]);c.push(i)}})
/** dove sei rispetto alla pista: {s, o (destra positiva), h, i, d}, o null se sei lontano più di ~20 m */
export function dovePista(x,z){
 if(Math.abs(x-KD.x)>KD.hw+4||Math.abs(z-KD.z)>KD.hl+4)return null
 const c=celle.get(Math.floor(x/Q)*4096+Math.floor(z/Q));if(!c)return null
 let b=-1,bd=1e9;for(const i of c){const p=ASSE[i],d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;b=i}}
 const p=ASSE[b],sx=Math.sin(p.a),sz=-Math.cos(p.a),m=(x-p.x)*sx+(z-p.z)*sz,o=(x-p.x)*Math.cos(p.a)+(z-p.z)*Math.sin(p.a),giu=p.k?1/(1-o*p.k||1):1
 return {s:((p.s+clamp(m*giu,-DS,DS))%LUNGO+LUNGO)%LUNGO,o,h:p.h,i:b,d:Math.sqrt(bd)}
}
/** cordoli: {da,a,lato} in metri lungo l'asse; lato = 1 destra. Dentro ogni curva e fuori all'uscita */
export const CORDOLI=[]
for(const c of CURVE){const l=Math.sign(c.k);CORDOLI.push({da:c.da-3,a:c.a+3,lato:l});if(c.a-c.da>12)CORDOLI.push({da:c.a-5,a:c.a+13,lato:-l})}
export const CORD={w:.95,alto:.045}
const conCordolo=[new Uint8Array(NP),new Uint8Array(NP)]
for(const q of CORDOLI)for(let s=q.da;s<=q.a;s+=DS*.5)conCordolo[q.lato>0?1:0][(Math.round(s/DS)%NP+NP)%NP]=1
/** ghiaia fuori dalle curve veloci: larghezza in metri per ogni punto e lato, mai sopra un altro pezzo di pista */
export const GHIAIA=[new Float32Array(NP),new Float32Array(NP)]
/** pit lane e paddock (dentro il giro), più l'uscita e l'entrata: contorni [x,z] in senso orario */
export const PADDOCK=[[330,430],[352,392],[402,374],[555,370],[612,333],[1150,333],[1196,348],[1230,385],[1236,428],[1212,452],[1100,478],[970,520],[880,540],[520,540],[392,532],[340,500]].map(p=>px(...p))
/** entrata e uscita della corsia box, dal rettilineo */
export const IMBOCCHI=[[[470,326],[628,326],[628,342],[556,376],[470,376]],[[1080,326],[1215,326],[1222,366],[1080,352]]].map(L=>L.map(p=>px(...p)))
const dentro=(P,x,z)=>{let k=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [a,b]=P[i],[c,d]=P[j];if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)k=!k}return k}
/** vialetto dal borgo: attraversa la pista dal cancello nord e arriva ai box */
export const VIALE={x:-1206,w:3.4,z0:154.5,z1:217}
export const suVialetto=(x,z)=>Math.abs(x-VIALE.x)<VIALE.w&&z>VIALE.z0&&z<VIALE.z1
/** raccordo chiuso tra la staccata e il ritorno, come nel disegno: asfalto con le barriere di plastica davanti */
export const RACCORDO=[px(1262,310),px(1385,310)],BARRIERE=[RACCORDO_Z(8.4),RACCORDO_Z(12.9)]
function RACCORDO_Z(d){return px(1262,310)[1]+d}
{
 // fascia di ghiaia: parte prima della curva e finisce dopo, larga in mezzo
 for(const c of CURVE){if(c.r>30||c.a-c.da<14)continue;const l=c.k>0?0:1,m=(c.a-c.da)/2+12,q=(c.a+c.da)/2+5;for(let s=q-m;s<=q+m;s+=DS){const i=(Math.round(s/DS)%NP+NP)%NP,w=9.5*Math.sqrt(Math.max(0,1-((s-q)/m)**2));GHIAIA[l][i]=Math.max(GHIAIA[l][i],w)}}
 for(const l of [0,1])for(let i=0;i<NP;i++){const p=ASSE[i],v=l?1:-1;let w=GHIAIA[l][i];for(;w>.2;w-=.5){const o=p.h+1.4+w+3,q=dovePista(p.x+Math.cos(p.a)*o*v,p.z+Math.sin(p.a)*o*v),x=p.x+Math.cos(p.a)*o*v,z=p.z+Math.sin(p.a)*o*v;if((!q||q.d>o-1.2)&&!dentro(PADDOCK,x,z)&&inRecinto(x,z,3.5)&&!(Math.abs(x-VIALE.x)<6&&z<VIALE.z1))break}GHIAIA[l][i]=w>.8?w:0}
 // senza scalini tra un punto e l'altro
 for(let g=0;g<4;g++)for(const l of [0,1]){const G=GHIAIA[l],o=G.slice();for(let i=0;i<NP;i++)G[i]=Math.min(o[i],(o[(i+NP-1)%NP]+o[i]+o[(i+1)%NP])/3+.4)}
}
/** muro di cinta: contorno del disegno */
export function contornoMuro(){return [[205,240],[1800,240],[1800,585],[1562,880],[1510,1000],[590,1000],[590,705],[205,705]].map(p=>px(...p))}
/** dentro il muro, ad almeno m metri */
export function inRecinto(x,z,m=0){const P=contornoMuro();if(!dentro(P,x,z))return false;if(m)for(let i=0;i<P.length;i++)if(distSeg(x,z,P[i],P[(i+1)%P.length])<m)return false;return true}
export function distSeg(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)}
/** che cosa c'è sotto le ruote dentro il kartodromo: 'asfalto','cordolo','ghiaia','erba'; null fuori dal recinto */
export function fondoKart(x,z){
 if(Math.abs(x-KD.x)>KD.hw||Math.abs(z-KD.z)>KD.hl)return suVialetto(x,z)?'asfalto':null
 if(suRaccordo(x,z))return 'asfalto'
 const q=dovePista(x,z)
 if(q){const l=Math.abs(q.o),k=q.o>0?1:0;if(l<=q.h)return 'asfalto';if(conCordolo[k][q.i]&&l<q.h+CORD.w)return 'cordolo';const g=GHIAIA[k][q.i];if(g&&l>q.h+1.4&&l<q.h+1.4+g)return 'ghiaia'}
 return dentro(PADDOCK,x,z)||suVialetto(x,z)||IMBOCCHI.some(L=>dentro(L,x,z))?'asfalto':'erba'
}
function suRaccordo(x,z){return Math.abs(x-RACCORDO[0][0])<5&&z>RACCORDO[0][1]&&z<RACCORDO[1][1]}
/** quota sotto i piedi e le ruote; null dove vale il terreno */
export function quotaKart(x,z){
 if(Math.abs(x-KD.x)>KD.hw||Math.abs(z-KD.z)>KD.hl)return null
 const f=fondoKart(x,z);return f==='asfalto'?KD.y:f==='cordolo'?KD.y+CORD.alto:f==='ghiaia'?KD.y-.02:null
}
// ---------------------------------------------------------------- muri, guardrail e gomme
/** guardrail interni del disegno, come spezzate di punti */
export const RAIL=[[[1060,668],[1230,585]],[[815,640],[813,790],[850,868],[920,897],[1250,897],[1330,862],[1400,800]],[[500,556],[720,556],[790,590],[815,640]],[[700,346],[1085,346]]].map(L=>L.map(p=>px(...p)))
/** muretto dei box, sul rettilineo */
export const MURETTO=3
/** pile di gomme davanti alle uscite di curva: {x,z,a} */
export const GOMME=[]
for(const c of CURVE){
 if(c.a-c.da<14)continue;const v=c.k>0?-1:1,l=v>0?1:0;let ult=null
 for(let s=c.da+2;s<c.a+16;s+=.2){
  const i=(Math.round(s/DS)%NP+NP)%NP,q=puntoPista(s),o=q.h+Math.max(GHIAIA[l][i]+2.6,5.2)*v,oo=q.h*v+(o-q.h),x=q.x+Math.cos(q.a)*(v*(q.h+Math.max(GHIAIA[l][i]+2.6,5.2))),z=q.z+Math.sin(q.a)*(v*(q.h+Math.max(GHIAIA[l][i]+2.6,5.2)))
  if(ult&&Math.hypot(x-ult.x,z-ult.z)<.63)continue
  const w=dovePista(x,z);if(w&&w.d<w.h+3.6||dentro(PADDOCK,x,z)||!inRecinto(x,z,1)||suRaccordo(x,z)||Math.abs(x-VIALE.x)<5.5&&z<VIALE.z1)continue
  if(GOMME.some(g=>(g.x-x)**2+(g.z-z)**2<.38))continue
  ult={x,z,a:q.a,c:c.i,n:GOMME.length};GOMME.push(ult)
 }
}
/** torretta dei tempi, tende, semaforo, passerella del disegno */
export const TORRE={x:px(930,505)[0],z:px(930,505)[1],w:5}
export const TENDE=[[610,505],[652,505],[694,505],[736,505,1],[866,505],[1140,425,2],[1192,415,2]].map(([u,v,t])=>({x:px(u,v)[0],z:px(u,v)[1],t:t||0,r:t===2?2.9:2}))
/** tavolo delle iscrizioni, sotto la tenda rossa */
export const ISCRIZIONI={x:TENDE[3].x+3.1,z:TENDE[3].z}
/** posti dei kart a noleggio, col muso verso la corsia box */
export const POSTIKART=[790,830,870,910,950,990].map((u,i)=>({x:px(u,402)[0],z:px(u,402)[1],a:Math.PI/2,i}))
/** semaforo sopra la linea del traguardo e ponte a traliccio */
/** piazzale: tribuna rivolta al rettilineo (gradoni verso -x), furgoni delle squadre, file di parcheggio {x,z0,n} con posti larghi 2,8 */
export const TRIBUNA={x:-1174.6,z:277,l:17,file:5,passo:.85,alto:.42},SQUADRONI=[{x:-1216.4,z:238,c:0},{x:-1216.4,z:250,c:1}],PARCHEGGIO=[{x:-1196,z0:234,n:11},{x:-1186.4,z0:234,n:9}]
export const ARCO={s:3},PONTE=(()=>{const a=px(966,556),b=px(1040,690),f=k=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];return {a:f(-.13),b:f(.5)}})()
export const PODIO={x:px(1010,470)[0],z:px(1010,470)[1]}
export const FARI=[[330,345],[760,500],[1180,470],[1300,395],[1650,375],[1590,690],[1130,700],[790,870],[600,690],[440,700]].map(p=>px(...p)).map(p=>fuori(p,5))
/** sposta un punto finché sta ad almeno m metri dal bordo della pista e non tocca le gomme */
function fuori([x,z],m){for(let k=0;k<40;k++){const q=dovePista(x,z);let vx=0,vz=0;if(q&&q.d<q.h+m){const p=puntoPista(q.s),d=Math.hypot(x-p.x,z-p.z)||1;vx=(x-p.x)/d;vz=(z-p.z)/d}else{const g=GOMME.find(g=>Math.hypot(g.x-x,g.z-z)<.9);if(!g)return [x,z];const d=Math.hypot(x-g.x,z-g.z)||1;vx=(x-g.x)/d;vz=(z-g.z)/d}x+=vx*.4;z+=vz*.4}return [x,z]}
/** ostacoli per solid.js: metti(x,z,larghezza lungo x, lungo z, rotazione, chi, materiale) */
export function kartSolids(metti){
 // tratti dritti: un pezzo solo; di sbieco: pezzi corti, così anche a piedi si segue bene il muro
 const giro=(x,z,w,d,a,mat)=>{const c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));if(s<.02)metti(x,z,w,d,0,undefined,mat);else if(c<.02)metti(x,z,d,w,0,undefined,mat);else metti(x,z,w,d,a,undefined,mat,c*w+s*d,s*w+c*d)}
 const muro=(a,b,w,mat)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),t=Math.atan2(dz,dx),n=Math.min(Math.abs(dx),Math.abs(dz))<l*.02?1:Math.ceil(l/2.6);for(let i=0;i<n;i++)giro(a[0]+dx*(i+.5)/n,a[1]+dz*(i+.5)/n,l/n/2+.02,w,t,mat)}
 const M=contornoMuro();for(let i=0;i<M.length;i++){const a=M[i],b=M[(i+1)%M.length];if(i===M.length-1){muro(a,[VIALE.x-4.2,a[1]],.2,'muro');muro([VIALE.x+4.2,b[1]],b,.2,'muro')}else muro(a,b,.2,'muro')}
 RAIL.forEach((L,n)=>{for(let i=0;i<L.length-1;i++)muro(L[i],L[i+1],.14,n===MURETTO?'muro':'guardrail')})
 // le gomme a gruppi di cinque: più lisce da sfiorare e meno pezzi da controllare
 for(let i=0;i<GOMME.length;){let j=i;while(j+1<GOMME.length&&j-i<4&&Math.hypot(GOMME[j+1].x-GOMME[j].x,GOMME[j+1].z-GOMME[j].z)<.75)j++;const a=GOMME[i],b=GOMME[j],l=Math.hypot(b.x-a.x,b.z-a.z);giro((a.x+b.x)/2,(a.z+b.z)/2,l/2+.31,.31,l?Math.atan2(b.z-a.z,b.x-a.x):0,'gomme');i=j+1}
 metti(TORRE.x,TORRE.z,TORRE.w/2,TORRE.w/2,0,undefined,'muro')
 for(const t of TENDE)for(const [i,k] of [[1,1],[1,-1],[-1,1],[-1,-1]])metti(t.x+i*t.r*.94,t.z+k*t.r*.94,.06,.06,0,undefined,'palo')
 metti(TENDE[3].x+.6,TENDE[3].z,.4,1.3,0,undefined,'muro');metti(PODIO.x,PODIO.z,.8,2.2,0,undefined,'muro')
 for(const [x,z] of FARI)metti(x,z,.22,.22,0,undefined,'palo')
 for(const p of [PONTE.a,PONTE.b])giro(p[0],p[1],1.1,1.1,Math.atan2(PONTE.b[1]-PONTE.a[1],PONTE.b[0]-PONTE.a[0]),'palo')
 {const q=puntoPista(ARCO.s);for(const l of [-1,1])metti(q.x+Math.cos(q.a)*(q.h+1.7)*l,q.z+Math.sin(q.a)*(q.h+1.7)*l,.25,.25,0,undefined,'palo')}
 metti(TRIBUNA.x-TRIBUNA.file*TRIBUNA.passo/2,TRIBUNA.z,TRIBUNA.file*TRIBUNA.passo/2+.1,TRIBUNA.l/2,0,undefined,'muro')
 for(const q of SQUADRONI)metti(q.x,q.z,1.3,4.6,0,undefined,'muro')
 // barriere di plastica sul raccordo chiuso
 for(const [x,z] of BARRIERE.map(z=>[RACCORDO[0][0],z]))metti(x,z,4.6,.3,0,undefined,'gomme')
}
// ---------------------------------------------------------------- traiettoria e velocità ideali
/** linea dei piloti: nodi ogni ~2 m con {x,z,a,o,v,l}; v per un kart perfetto. TEMPO = giro ideale in secondi */
export const KART={vmax:32,lat:18.5,spinta:5.6,freno:12}
let linea=null
export function traiettoria(){
 if(linea)return linea
 const n=NP,o=new Float64Array(n),P=i=>{const p=ASSE[(i+n)%n];return [p.x+Math.cos(p.a)*o[(i+n)%n],p.z+Math.sin(p.a)*o[(i+n)%n]]}
 // rilassamento: ogni punto va dove la curvatura cambia meno, senza uscire dall'asfalto
 for(const m of [12,6,3,1])for(let g=0;g<(m>3?420:260);g++)for(let i=0;i<n;i++){const p=ASSE[i],a=P(i-2*m),b=P(i-m),c=P(i+m),d=P(i+2*m),x=(-a[0]+4*b[0]+4*c[0]-d[0])/6,z=(-a[1]+4*b[1]+4*c[1]-d[1])/6,w=(x-p.x)*Math.cos(p.a)+(z-p.z)*Math.sin(p.a),L=p.h-.95;o[i]=clamp(o[i]+(w-o[i])*.7,-L,L)}
 const N=[];for(let i=0;i<n;i++){const [x,z]=P(i),[u,v]=P(i+1),[q,r]=P(i-1);N.push({x,z,o:o[i],a:Math.atan2(u-q,-(v-r)),l:Math.hypot(u-x,v-z)})}
 const K=N.map((p,i)=>{let d=N[(i+2)%n].a-N[(i+n-2)%n].a;d=Math.atan2(Math.sin(d),Math.cos(d));return d/(N[(i+n-2)%n].l+N[(i+n-1)%n].l+p.l+N[(i+1)%n].l)})
 const V=velocitagiro(K,DS,KART.vmax,KART.lat,KART.spinta,KART.freno);let t=0;N.forEach((p,i)=>{p.v=V[i];p.k=K[i];t+=p.l/p.v})
 linea=N;linea.tempo=t;return N
}
