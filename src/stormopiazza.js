// Piccioni di piazza, solo numeri: a terra camminano a scatti di testa, beccano e si guardano attorno; se qualcuno corre, passa un'auto o si spara partono tutti e girano in stormo, poi tornano a posarsi.
import {beccata,andatura} from './movimenti/piccione.js'
const {sin,cos,atan2,hypot,min,max,abs,PI,floor}=Math,lega=(a,b,v)=>max(a,min(b,v)),mix=(a,b,t)=>a+(b-a)*t,liscio=t=>{t=lega(0,1,t);return t*t*(3-2*t)},angolo=d=>{while(d>PI)d-=2*PI;while(d<-PI)d+=2*PI;return d}
/** valori da ritoccare: velocità in m/s, distanze in metri, tempi in secondi */
export const COLOMBI={passo:.3,fuga:.95,crociera:11,vista:230,giri:[16,30],pausa:[55,120],lontano:115,spazio:.3}
/** piazze: centro del volo, mezzi assi e quota del giro, macchie dove beccano [x,z,raggio] */
export const PIAZZE=[
 {nome:'piazza grande',n:40,x:-200,z:-558,rx:21,rz:22,h:15,macchie:[[-203.8,-549.8,2.4],[-188.2,-566.4,2.3],[-207,-560.5,2.2],[-222.5,-558,3.6],[-221,-541,3]]},
 {nome:'consiglio comunale',n:18,x:-272,z:-558,rx:17,rz:22,h:16,macchie:[[-279,-547.6,2.4],[-270,-560,2.6],[-280,-569.4,2.2]]},
 {nome:'giardini',n:22,x:-419,z:443,rx:19,rz:19,h:17,macchie:[[-409.4,447,2.3],[-423,432.8,2.4],[-414,453.4,2.2]]}]
/** quanto spaventa un pericolo che va a v m/s: [si scosta, scappa in volo] */
export const paura=v=>v<2.2?[2.5,1.05]:[5+v*.5,2.4+v*.55]
const nuovoAtto=(b,S,r)=>{const k=r();b.t=0;if(k<.56){b.atto='becca';b.dur=1.1+r()*2.6;b.ritmo=.44+r()*.2}else if(k<.86){b.atto='passo';const m=S.sito.macchie[b.m],g=r()*2*PI,d=m[2]*Math.sqrt(r());b.tx=m[0]+d*sin(g);b.tz=m[1]+d*cos(g);b.dur=5}else{b.atto='guarda';b.dur=.8+r()*1.8;b.giroA=(r()-.5)*2}}
const posto=(S,b,e,r)=>{for(let k=0;k<14;k++){const m=S.sito.macchie[b.m=k<7?b.m:floor(r()*S.sito.macchie.length)],g=r()*2*PI,d=m[2]*Math.sqrt(r()),x=m[0]+d*sin(g),z=m[1]+d*cos(g);if(e.libero(x,z)&&!S.uccelli.some(o=>o!==b&&hypot((o.px??o.x)-x,(o.pz??o.z)-z)<COLOMBI.spazio))return [x,z]}return [S.sito.macchie[b.m][0],S.sito.macchie[b.m][1]]}
/** crea lo stormo di una piazza; e = {suolo(x,z),libero(x,z)}, r = caso 0..1 */
export function stormo(sito,e,r=Math.random){
 const S={sito,umore:'terra',t:0,giro:r()*2*PI,verso:r()<.5?-1:1,prossimo:COLOMBI.pausa[0]*(.3+r()),uccelli:[],partiti:false}
 for(let i=0;i<sito.n;i++){
  // metà grigio chiaro con le due barre, metà grigio scuro
  const b={i,scuro:i%2,tono:.9+r()*.2,m:i%sito.macchie.length,a:r()*2*PI,vx:0,vy:0,vz:0,fase:r()*9,passo:0,stato:'terra',atto:'guarda',t:0,dur:r()*2,giroA:0,yaw:0,rit:0,ala:0,apri:0,corpo:0,collo:0,capo:0,coda:0,avanti:0,gambe:0,beccheggio:0,rollio:0}
  const [x,z]=posto(S,b,e,r);b.x=x;b.z=z;b.y=e.suolo(x,z);S.uccelli.push(b)
 }
 return S
}
const leva=(b,fx,fz,r)=>{b.stato='volo';b.tv=0;b.px=b.pz=undefined;const d=hypot(fx,fz)||1,s=2.2+r()*1.3;b.vx=fx/d*s;b.vz=fz/d*s;b.vy=2.9+r()*1.1}
/** traiettoria per posarsi (o per un saltello): curva liscia da dove si trova al posto scelto */
const plana=(b,x,z,e,salto,r)=>{const d=hypot(x-b.x,z-b.z)||1,y1=e.suolo(x,z),k=salto?1:.9;b.stato='posa';b.tv=0;b.px=x;b.pz=z;b.T=salto?.55+d*.16:1.6+hypot(d,b.y-y1)/7.5;b.da=[b.x,b.y,b.z,...(salto?[(x-b.x)/d*3,3.4,(z-b.z)/d*3]:[b.vx,b.vy,b.vz])];b.a1=[x,y1,z,(x-b.x)/d*k,-1.1,(z-b.z)/d*k]}
const tutti=(S,r,da)=>{if(S.umore==='volo'||S.umore==='via'||S.umore==='assente')return;S.umore='volo';S.t=0;S.dura=mix(...COLOMBI.giri,r());S.partiti=true;for(const b of S.uccelli){b.rit=(da?min(.9,hypot(b.x-da.x,b.z-da.z)*.035):r()*.5)+r()*.22;b.via=da}}
/** avanti di dt secondi: e = {suolo,libero,pericoli:[{x,z,v}],botto:{x,z}|null,buio:0..1,pioggia:0..1,lontano:true se nessuno guarda} */
export function avanti(S,dt,e,r=Math.random){
 const {sito,uccelli:U}=S,P=e.pericoli||[];S.t+=dt;S.partiti=false
 const dorme=e.buio>.6||e.pioggia>.6
 // ---- umore dello stormo ----
 if(S.umore==='terra'){
  if(e.botto)tutti(S,r,e.botto)
  else if(dorme){if(e.lontano)S.umore='assente';else tutti(S,r)}
  else if((S.prossimo-=dt)<0){S.prossimo=mix(...COLOMBI.pausa,r());tutti(S,r)}
 }else if(S.umore==='volo'){
  if(e.botto)S.dura=max(S.dura,S.t+9)
  const vicino=P.some(p=>p.v>2.2&&sito.macchie.some(m=>hypot(p.x-m[0],p.z-m[1])<paura(p.v)[0]+m[2]))||e.botto
  if(dorme){if(S.t>6){S.umore='via';S.t=0;S.rotta=r()*2*PI}}
  else if(S.t>S.dura&&!vicino){S.umore='posa';S.t=0;for(const b of U)b.rit=r()*4.2}
 }else if(S.umore==='posa'){if(U.every(b=>b.stato==='terra')){S.umore='terra';S.t=0;S.prossimo=mix(...COLOMBI.pausa,r())}
 }else if(S.umore==='via'){if(e.lontano||U.every(b=>hypot(b.x-sito.x,b.z-sito.z)>COLOMBI.lontano))S.umore='assente'
 }else if(S.umore==='assente'&&!dorme){
  if(e.lontano){for(const b of U){b.stato='terra';b.vx=b.vy=b.vz=0;const [x,z]=posto(S,b,e,r);b.x=x;b.z=z;b.y=e.suolo(x,z);nuovoAtto(b,S,r)}S.umore='terra'}
  else{const g=r()*2*PI;for(const b of U){b.stato='volo';b.tv=3;b.rit=0;b.x=sito.x+COLOMBI.lontano*sin(g)+(r()-.5)*9;b.z=sito.z+COLOMBI.lontano*cos(g)+(r()-.5)*9;b.y=40+(r()-.5)*4;b.vx=-sin(g)*10;b.vz=-cos(g)*10;b.vy=0}S.umore='volo';S.t=0;S.dura=20}
 }
 if(S.umore==='assente')return S
 // ---- capo invisibile che lo stormo insegue ----
 S.giro+=S.verso*dt*9.6/((sito.rx+sito.rz)/2);const largo=1+.16*sin(S.t*.33),sale=liscio(S.t/5)
 let gx=sito.x+sito.rx*largo*sin(S.giro),gz=sito.z+sito.rz*largo*cos(S.giro),gy=mix(6,sito.h+3.2*sin(S.t*.41+1),sale)
 if(S.umore==='via'){gy=min(44,sito.h+S.t*4);if(gy>31){gx=sito.x+190*sin(S.rotta);gz=sito.z+190*cos(S.rotta)}}
 // ogni tanto planano tutti insieme con le ali a V
 const plani=S.umore!=='via'&&S.t>6&&S.t%7.5>5.6
 let disturbati=0
 for(const b of U){
  b.fase+=dt;b.t+=dt
  if(b.stato==='terra'){
   let ax=0,az=0,vicino=0,scappa=null
   for(const p of P){const d=hypot(b.x-p.x,b.z-p.z),[r1,r2]=paura(p.v);if(d>r1)continue;vicino=max(vicino,1-d/r1);ax+=(b.x-p.x)/(d||1);az+=(b.z-p.z)/(d||1);if(d<r2){scappa=p;if(p.v>2.2)disturbati+=9;else disturbati++}}
   if(S.umore==='volo'){if((b.rit-=dt)<0){const da=b.via||{x:b.x+sin(b.a)*-1,z:b.z+cos(b.a)};leva(b,b.x-da.x+(r()-.5)*.6,b.z-da.z+(r()-.5)*.6,r)}else{b.corpo=mix(b.corpo,-.12,.3)}}
   else if(scappa&&scappa.v<=2.2){
    // uno che cammina piano: saltello in volo qualche metro più in là
    const g=atan2(b.x-scappa.x,b.z-scappa.z)+(r()-.5)*1.2,d=3.5+r()*3,x=b.x+d*sin(g),z=b.z+d*cos(g)
    if(e.libero(x,z))plana(b,x,z,e,true,r);else{const [u,v]=posto(S,b,e,r);plana(b,u,v,e,true,r)}
   }
   if(b.stato==='terra'){
    let v=0,meta=null
    if(vicino){v=mix(.4,COLOMBI.fuga,vicino);meta=atan2(ax,-az);b.atto='passo';b.dur=0}
    else if(b.t>b.dur)nuovoAtto(b,S,r)
    else if(b.atto==='passo'){const dx=b.tx-b.x,dz=b.tz-b.z;if(hypot(dx,dz)<.08)b.dur=0;else{meta=atan2(dx,-dz);v=COLOMBI.passo*(.8+.4*((b.i*.618)%1))}}
    if(meta!=null){const g=angolo(meta-b.a);b.a+=lega(-6*dt,6*dt,g);v*=max(.15,cos(g))
     const x=b.x+sin(b.a)*v*dt,z=b.z-cos(b.a)*v*dt;if(e.libero(x,z)&&!U.some(o=>o!==b&&o.stato==='terra'&&hypot(o.x-x,o.z-z)<.17&&hypot(o.x-x,o.z-z)<hypot(o.x-b.x,o.z-b.z))){b.x=x;b.z=z}else{v=0;if(!vicino)b.dur=0}
     b.y=e.suolo(b.x,b.z)}
    // posa a terra
    b.passo+=v*dt;const p=andatura(b.passo,v),q=b.atto==='becca'?beccata(b.t,b.dur,b.ritmo):{corpo:0,collo:0,capo:0},s=min(1,dt*14)
    b.gambaS=p.gamba;b.avanti=v>.02?p.testa:mix(b.avanti,0,s);b.corpo=b.atto==='becca'?q.corpo:mix(b.corpo,0,s);b.collo=b.atto==='becca'?q.collo:mix(b.collo,0,s);b.capo=b.atto==='becca'?q.capo:mix(b.capo,0,s)
    // gli scatti della testa di un uccello: fermo, poi di colpo da un'altra parte
    const sguardo=b.atto==='guarda'?b.giroA*[1,-.6,.3,-1][floor(b.t/.55)%4]:0;b.yaw=mix(b.yaw,sguardo,min(1,dt*22))
    b.apri=max(0,b.apri-dt*5);b.gambe=max(0,b.gambe-dt*6);b.coda=mix(b.coda,0,s);b.ala=mix(b.ala,.1,s);b.beccheggio=mix(b.beccheggio,0,s);b.rollio=0
   }
  }else if(b.stato==='volo'){
   b.tv+=dt;if(S.umore==='posa'&&(b.rit-=dt)<0){const [x,z]=posto(S,b,e,r);plana(b,x,z,e,false,r)}
   else{
    // regole dello stormo: stare vicini, andare insieme, non toccarsi, seguire il capo
    let nx=0,ny=0,nz=0,mx=0,my=0,mz=0,n=0,sx=0,sy=0,sz=0
    for(const o of U){if(o===b||o.stato!=='volo')continue;const dx=o.x-b.x,dy=o.y-b.y,dz=o.z-b.z,d=hypot(dx,dy,dz)||.01;if(d<7){n++;nx+=dx;ny+=dy;nz+=dz;mx+=o.vx;my+=o.vy;mz+=o.vz}if(d<1.7){const k=(1.7-d)/d*13;sx-=dx*k;sy-=dy*k;sz-=dz*k}}
    // davanti al capo di un paio di metri, ognuno con il suo scarto
    const h1=(b.i*.618034)%1-.5,h2=(b.i*.414214)%1-.5,h3=(b.i*.732051)%1-.5,tx=gx+h1*11-b.x,ty=gy+h2*4.6-b.y,tz=gz+h3*11-b.z,td=hypot(tx,ty,tz)||1,vai=COLOMBI.crociera*lega(.82,1.22,.75+td*.03)*liscio(.35+b.tv/2.2)
    let fx=(tx/td*vai-b.vx)*1.9+sx,fy=(ty/td*vai*.8-b.vy)*2+sy,fz=(tz/td*vai-b.vz)*1.9+sz
    if(n){fx+=nx/n*.3+(mx/n-b.vx)*1.1;fy+=ny/n*.5+(my/n-b.vy)*.9;fz+=nz/n*.3+(mz/n-b.vz)*1.1}
    if(b.tv<.9){fy=max(fy,2.5);const k=b.tv/.9;fx*=k;fz*=k}
    const f=hypot(fx,fy,fz),K=f>15?15/f:1;b.vx+=fx*K*dt;b.vy+=fy*K*dt;b.vz+=fz*K*dt;const v=hypot(b.vx,b.vy,b.vz),M=v>14?14/v:1;b.vx*=M;b.vy*=M;b.vz*=M
    b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;const g=e.suolo(b.x,b.z);if(b.y<g+.05){b.y=g+.05;b.vy=max(b.vy,.6)}
    const vo=hypot(b.vx,b.vz),meta=atan2(b.vx,-b.vz),giro=angolo(meta-b.a);b.a+=giro*min(1,dt*9)
    // in virata si inclina verso l'interno: accelerazione di lato su gravità
    const lato=(fx*K*cos(b.a)+fz*K*sin(b.a))/9.8;b.rollio=mix(b.rollio,lega(-1,1,lato),min(1,dt*5));b.beccheggio=mix(b.beccheggio,b.tv<1?.62*(1-b.tv)+.2:lega(-.5,.5,atan2(b.vy,vo||1)*.7),min(1,dt*7))
    const forza=b.tv<1.3?1.15:plani&&b.vy<1.2?0:.78+.22*lega(0,1,b.vy/3);b.batte=mix(b.batte??1,forza,min(1,dt*6));b.colpo=(b.colpo||b.i*2.1)+dt*2*PI*(b.tv<1.3?8.6:6.4);b.ala=b.batte*(.16+.86*sin(b.colpo))+(1-min(1,b.batte))*.34
    b.apri=min(1,b.apri+dt*9);b.gambe=min(1,b.gambe+dt*2.6);b.coda=mix(b.coda,b.tv<1?.9:.16+.3*abs(b.rollio),min(1,dt*6));b.corpo=0;b.collo=mix(b.collo,.95,min(1,dt*5));b.capo=-b.collo;b.avanti=b.yaw=0
   }
  }else{
   // ---- si posa: curva di Hermite, alla fine si impenna e frena con le ali ----
   b.tv+=dt;const u=min(1,b.tv/b.T),A=b.da,B=b.a1,T=b.T,u2=u*u,u3=u2*u,h0=2*u3-3*u2+1,h1=u3-2*u2+u,h2=3*u2-2*u3,h3=u3-u2,ox=b.x,oy=b.y,oz=b.z
   b.x=h0*A[0]+h1*T*A[3]+h2*B[0]+h3*T*B[3];b.y=max(e.suolo(b.x,b.z),h0*A[1]+h1*T*A[4]+h2*B[1]+h3*T*B[4]);b.z=h0*A[2]+h1*T*A[5]+h2*B[2]+h3*T*B[5]
   if(dt>0){b.vx=(b.x-ox)/dt;b.vy=(b.y-oy)/dt;b.vz=(b.z-oz)/dt}
   const manca=T-b.tv,frena=liscio(1-manca/1.1),vo=hypot(b.vx,b.vz);if(vo>.3)b.a+=angolo(atan2(b.vx,-b.vz)-b.a)*min(1,dt*8)
   b.colpo=(b.colpo||b.i*2.1)+dt*2*PI*mix(5.6,8.8,frena);const batte=mix(T>1.5?.3:1,1.05,frena);b.ala=batte*(.12+.9*sin(b.colpo))+(1-min(1,batte))*.36
   b.apri=manca<.12?max(0,manca/.12):min(1,b.apri+dt*9);b.gambe=min(b.gambe+dt*3,1-liscio(1-manca/.7));b.beccheggio=mix(b.beccheggio,frena*.66*min(1,manca/.18),min(1,dt*9));b.rollio=mix(b.rollio,0,min(1,dt*5));b.coda=mix(b.coda,frena,min(1,dt*7));b.collo=mix(b.collo,.95*(1-frena),min(1,dt*6));b.capo=-b.collo;b.corpo=0;b.avanti=b.yaw=0
   if(u>=1){b.stato='terra';b.vx=b.vy=b.vz=0;b.x=B[0];b.z=B[2];b.y=B[1];b.px=b.pz=undefined;b.atto='guarda';b.t=0;b.dur=.5+r();b.giroA=(r()-.5)*2;if(S.umore==='volo')b.rit=r()*.3}
  }
 }
 if(S.umore==='terra'&&disturbati>=max(5,sito.n*.22)){const p=P.filter(p=>hypot(p.x-sito.x,p.z-sito.z)<60).sort((a,b)=>b.v-a.v)[0];tutti(S,r,p)}
 return S
}
