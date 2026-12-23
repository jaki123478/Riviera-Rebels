// Dentro il Disco Club: sala su due livelli, palco ad anello, bar, console del DJ, soppalco e privé. Misure in disco.js, arredi in arredodisco.js, scritte in neondisco.js.
import * as T from 'three'
import {piano} from './luogo.js'
import {qui,scatole,H} from './locali.js'
import {foto} from './superfici.js'
import {std,tex,rb,bx,cy,pl,tiled,fence,dice,polished} from './cantiere.js'
import {stampi,mobile} from './corredi.js'
import {legno} from './telebud.js'
import {battito} from './ballo.js'
import * as A from './arredodisco.js'
import * as N from './neondisco.js'
import * as U from './disco.js'
import assitoUrl from './assets/astra/assito.jpg'
import marmoUrl from './assets/astra/granito.jpg'
const {FR,HA,HB,ZF,ZB,TOP,SOP,ALI,SCALA,PALCO,PEDANE,DJ,BAR,SGAB,PA,PB,PF,PT,VARCO,PASSERELLA,BARP,DIVANI,DIVANIP,PORTA}=U,PI=Math.PI,P1=[1.6,1.6]
/** contorno chiuso del palco (metri dal centro), allargato di o: rettangolo con quattro pedane tonde */
export function contorno({a,b,r,e},o=0,n=22){
 const L=[],R=r+o,E=e-o,h=Math.sqrt(R*R-E*E),t=Math.acos(E/R)
 for(let k=0;k<4;k++){const nn=(k%2?b:a)+o,tt=(k%2?a:b)+o,c=Math.cos(k*H),s=Math.sin(k*H),p=(u,v)=>L.push([u*c-v*s,u*s+v*c]);p(nn,-tt);p(nn,-h);for(let i=1;i<n;i++){const g=-(PI-t)+2*(PI-t)*i/n;p(nn-o+e+Math.cos(g)*R,Math.sin(g)*R)}p(nn,h)}
 return L
}
/** passerella con le due estremità tonde */
const manubrio=({r,w,z0,z1},o=0,n=30)=>{const L=[],R=r+o,W=w+o,l=(z1-z0)/2,t=Math.asin(W/R);for(const s of [0,1])for(let i=0;i<=n;i++){const g=-H-(PI-t)+2*(PI-t)*i/n+(s?PI:0);L.push([Math.cos(g)*R,Math.sin(g)*R+(s?l:-l)])}return L}
const sagoma=(L,buco)=>{const s=new T.Shape(L.map(p=>new T.Vector2(...p)));if(buco)s.holes.push(new T.Path(buco.map(p=>new T.Vector2(...p))));return s},metrica=(g,n,giro)=>{const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,(giro?p.getY(i):p.getX(i))/n,(giro?p.getX(i):p.getY(i))/n);return g}
const giro=(L,y0,y1,per=1.2)=>fence([...L,L[0]].map(([x,y])=>[x,-y]),y0,y1,per)
/** chiazza di luce colorata stesa a terra o su un muro */
const chiazza=(()=>{let t;return()=>t??=tex(128,128,(c,W)=>{const g=c.createRadialGradient(W/2,W/2,0,W/2,W/2,W/2);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.42)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,W,W)})})()
const luceA=(col,o,map=chiazza())=>{const m=new T.MeshBasicMaterial({color:col,map,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,fog:false});m.userData.fissa=1;return m}
/** bagliore del palco sul pavimento: il contorno sfocato */
const bagliore=(L,w,h)=>tex(512,512*h/w|0,(c,W,Q)=>{const k=W/w;c.translate(W/2,Q/2);c.lineJoin='round';for(const [l,a] of [[2.6,.05],[1.9,.07],[1.3,.1],[.8,.14],[.36,.2]]){c.strokeStyle='rgba(255,255,255,'+a+')';c.lineWidth=l*k;c.beginPath();L.forEach(([x,y],i)=>i?c.lineTo(x*k,-y*k):c.moveTo(x*k,-y*k));c.closePath();c.stroke()}})
/** pavimento di resina scura consumata, moquette damascata, imbottito a rombi */
const resina=()=>tex(1024,1024,(c,W,Q)=>{const r=dice(41);c.fillStyle='#241a1f';c.fillRect(0,0,W,Q);for(let i=0;i<220;i++){const x=r()*W,y=r()*Q,R=30+r()*190,g=c.createRadialGradient(x,y,0,x,y,R),k=r()<.5?'70,52,60,':'8,5,8,';g.addColorStop(0,'rgba('+k+(.05+r()*.14)+')');g.addColorStop(1,'rgba('+k+'0)');c.fillStyle=g;for(const a of [-W,0,W])for(const b of [-Q,0,Q])c.fillRect(x-R+a,y-R+b,2*R,2*R)}for(let i=0;i<420;i++){c.strokeStyle='rgba('+(r()<.6?'150,130,140,':'0,0,0,')+r()*.07+')';c.lineWidth=.4+r();const x=r()*W,y=r()*Q;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+r()*80-40,y+r()*80-40,x+r()*160-80,y+r()*160-80);c.stroke()}c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=2;c.strokeRect(0,0,W,Q)},1)
const moquette=()=>tex(512,512,(c,W,Q)=>{const r=dice(9);c.fillStyle='#4a0f1f';c.fillRect(0,0,W,Q);const foglia=(x,y,s,g,col)=>{c.save();c.translate(x,y);c.rotate(g);c.scale(s,s);c.fillStyle=col;c.beginPath();c.moveTo(0,-46);c.bezierCurveTo(26,-30,26,6,0,30);c.bezierCurveTo(-26,6,-26,-30,0,-46);c.fill();c.restore()};for(const [x,y] of [[0,0],[W,0],[0,Q],[W,Q],[W/2,Q/2]]){for(let k=0;k<8;k++)foglia(x+Math.sin(k*PI/4)*62,y-Math.cos(k*PI/4)*62,1.05,k*PI/4,k%2?'#7a2238':'#8c3044');for(let k=0;k<8;k++)foglia(x+Math.sin(k*PI/4+.39)*110,y-Math.cos(k*PI/4+.39)*110,.62,k*PI/4+.39,'#66182c');c.fillStyle='#a5623f';c.beginPath();c.arc(x,y,17,0,7);c.fill()}for(let i=0;i<26000;i++){c.fillStyle=r()<.5?'rgba(0,0,0,.13)':'rgba(255,200,200,.05)';c.fillRect(r()*W,r()*Q,1.4,1.4)}},1)
const rombi=()=>tex(256,256,(c,W)=>{const d=c.createImageData(W,W);for(let y=0;y<W;y++)for(let x=0;x<W;x++){const u=(x+y)/64*PI,v=(x-y)/64*PI,k=Math.pow(Math.abs(Math.sin(u)*Math.sin(v)),.4),l=.36+.64*k+.1*Math.cos(v)*k,i=4*(y*W+x);d.data[i]=132*l;d.data[i+1]=26*l;d.data[i+2]=50*l;d.data[i+3]=255}c.putImageData(d,0,0);c.fillStyle='#c89a52';for(let j=0;j<=4;j++)for(let i=0;i<=4;i++)for(const o of [0,32]){c.beginPath();c.arc(i*64+o,j*64+o,3.4,0,7);c.fill()}},1)
const uscita=()=>tex(256,96,(c,W,Q)=>{c.fillStyle='#07351d';c.fillRect(0,0,W,Q);c.fillStyle='#7dffb0';c.font='800 58px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('USCITA',W/2,Q/2+3)})
/** costruisce la sala e il privé; D = materiali degli arredi, L = materiali dei neon */
export function salaDisco(K,D,L){
 const {i,lit}=K,I=scatole(i),Z=stampi(K,{zona:()=>'interno'}),a=(f,x,y,z,g=0,...o)=>Z.arreda(null,f,D,x,y,z,g,...o),n=(f,x,y,z,g=0,...o)=>K.arreda(i,f,L,x,y,z,g,...o)
 const M={noce:std(0x9a6650,.42,.05,{map:legno(assitoUrl,'#4d2a1c',.16)}),tavole:std(0xb06a50,.3,.05,{map:legno(assitoUrl,'#5a2b1d',.14)}),parete:std(0x4a1522,.82),rombi:std(0xffffff,.6,.02,{map:rombi()}),soffitto:std(0x0d0a0e,.92),moquette:std(0xffffff,.98,0,{map:moquette()}),
  specchio:std(0x5a4c52,.06,.95),marmo:std(0x4a4246,.18,.1,{map:foto(marmoUrl)}),passo:std(0x4a0d18,.95),verde:lit(std(0x0a2a18,.5,0,{map:uscita(),emissive:0xffffff,emissiveMap:uscita()}),1.1,1.3)},alo=luceA(0xff8a3c,.3),aloV=luceA(0xa030ff,.42)
 // ---- pavimenti e soffitti ----
 K.pavimento(piano([[HA,HB,ZB,ZF],[-PORTA/2,PORTA/2,ZF,FR]],.004,[4.2,4.2]),polished(std(0xffffff,.2,.12,{map:resina()}),.85))
 i(M.passo,piano([[-1.35,1.35,15.6,ZF]],.012));for(const s of [-1,1])i(D.oro,piano([[s*1.35-.025,s*1.35+.025,15.6,ZF]],.013))
 i(M.soffitto,pl(HB-HA,ZF-ZB),(HA+HB)/2,TOP,(ZF+ZB)/2,0,H);for(let k=0;k<7;k++)I(M.soffitto,HA,HB,TOP-.42,TOP,ZB+2+k*5.6,ZB+2.24+k*5.6)
 for(const x of [-13.4,5.4]){i(D.nero,cy(.3,.3,ZF-ZB-2,20).rotateX(H),x,TOP-.75,(ZF+ZB)/2);for(let z=ZB+2;z<ZF;z+=2.2)i(D.alu,cy(.315,.315,.05,20).rotateX(H),x,TOP-.75,z)}
 // ---- muri: boiserie di noce, tappezzeria bordò, listelli d'ottone, lampade. Si guarda il muro da dentro andando da (x0,z0) a (x1,z1) ----
 const muro=(x0,z0,x1,z1,y0,y1,{p=2.3,lume=1,m=M.parete,su=1.9}={})=>{
  const l=Math.hypot(x1-x0,z1-z0),g=Math.atan2(-(z1-z0),x1-x0),cx=(x0+x1)/2,cz=(z0+z1)/2,Q=qui(i,cx,y0,cz,g),q=scatole(Q),h=y1-y0,c=Math.max(1,Math.round(l/p)),w=l/c
  q(M.noce,-l/2,l/2,0,1.15,0,.05,P1);Q(m,metrica(pl(l,h-1.15),1),0,(h+1.15)/2,.012);q(D.oro,-l/2,l/2,1.15,1.19,0,.07);q(M.noce,-l/2,l/2,h-.28,h,0,.06,P1);q(D.oro,-l/2,l/2,h-.31,h-.28,0,.07)
  for(let k=0;k<=c;k++){const x=-l/2+k*w;q(M.noce,Math.max(-l/2,x-.11),Math.min(l/2,x+.11),1.19,h-.31,0,.045,P1);if(k===c)break;const u=x+w/2,b=w/2-.26,A0=1.4,A1=h-.55;for(const y of [A0,A1])q(D.oro,u-b,u+b,y-.011,y+.011,.012,.026);for(const s of [-1,1])q(D.oro,u+s*b-.011,u+s*b+.011,A0,A1,.012,.026);for(const y of [.2,.95])q(D.oro,u-b,u+b,y,y+.014,.05,.058)
   if(lume&&k%2===lume-1){const s=Math.sin(g),e=Math.cos(g);a(A.applique,cx+x*0+u*e+.05*s,y0+su,cz-u*s+.05*e,g);Q(alo,pl(1.7,2.3),u,su+.05,.055)}}}
 const [v0,v1]=VARCO,y2=SOP
 muro(HA,ZF,HA,ZB,0,SOP-.45,{lume:0});muro(HA,ZF,HA,ALI.fondo,SOP,TOP);muro(HA,ALI.fondo,HA,ZB,SOP-.45,TOP,{su:2.2});muro(HA,ZB,HB,ZB,0,TOP,{lume:0,p:3.2})
 muro(HB,ZB,HB,v0,0,SOP-.45,{lume:2});muro(HB,v1,HB,ZF,0,SOP-.45,{lume:2});muro(HB,ALI.fondo,HB,ZF,SOP,TOP);muro(HB,ZB,HB,ALI.fondo,SOP-.45,TOP,{su:2.2})
 muro(HB,ZF,PORTA/2,ZF,0,SOP-.45,{lume:2});muro(-PORTA/2,ZF,HA,ZF,0,SOP-.45,{lume:2});muro(HB,ZF,HA,ZF,SOP,TOP);I(M.noce,-PORTA/2,PORTA/2,3.3,SOP-.45,ZF-.03,ZF+.02,P1)
 for(const [x,z,g] of [[0,ZF-.06,PI],[HA+.07,-11,H],[HB-.07,-6.6,-H]]){i(D.nero,bx(.62,.26,.05),x,3.45,z,g);const s=Math.sin(g),c=Math.cos(g);i(M.verde,pl(.56,.2),x+.03*s,3.45,z+.03*c,g)}
 // ---- soppalco: solaio, fascia con ottone e led viola, ringhiera di vetro, faretti sotto ----
 const solaio=(x0,x1,z0,z1)=>{I(D.nero,x0,x1,y2-.45,y2-.03,z0,z1);i(M.moquette,piano([[x0,x1,z0,z1]],y2,[1.5,1.5]))};solaio(HA,HB,ALI.davanti,ZF);solaio(HA,ALI.sinistra,ALI.fondo,ALI.davanti);solaio(ALI.destra,HB,ALI.fondo,ALI.davanti)
 for(let x=HA+1.6;x<HB;x+=3.1)for(const z of [17,19.6]){i(D.oro,cy(.17,.17,.03,20),x,y2-.465,z);i(D.bulbo,cy(.12,.12,.012,18),x,y2-.483,z)}for(let z=ALI.fondo+1.2;z<14;z+=2.8)for(const x of [-17.6,9.8]){i(D.oro,cy(.17,.17,.03,20),x,y2-.465,z);i(D.bulbo,cy(.12,.12,.012,18),x,y2-.483,z)}
 const bordo=(x0,z0,x1,z1)=>{const l=Math.hypot(x1-x0,z1-z0),Q=qui(i,(x0+x1)/2,y2,(z0+z1)/2,Math.atan2(-(z1-z0),x1-x0)),q=scatole(Q);q(M.noce,-l/2,l/2,-.5,.06,-.02,.06,P1);for(const y of [-.5,-.06])q(D.oro,-l/2,l/2,y,y+.045,-.02,.085);q(D.viola,-l/2,l/2,-.545,-.505,.0,.05)
  const c=Math.max(1,Math.round(l/1.55));q(D.ottone,-l/2,l/2,1.0,1.05,-.03,.03);q(D.ottone,-l/2,l/2,.14,.17,-.015,.015);q(D.ottone,-l/2,l/2,.84,.86,-.012,.012);for(let k=0;k<=c;k++)Q(D.ottone,cy(.022,.026,1.02,10),-l/2+l*k/c,.51,0);Q(D.vetro,pl(l,.64),0,.5,0)}
 bordo(ALI.destra,ALI.davanti,SCALA.x0,ALI.davanti);bordo(ALI.sinistra,SCALA.z0,ALI.sinistra,ALI.fondo);bordo(ALI.destra,ALI.fondo,ALI.destra,ALI.davanti);bordo(ALI.sinistra,ALI.fondo,HA,ALI.fondo);bordo(HB,ALI.fondo,ALI.destra,ALI.fondo)
 // ---- scala con i gradini accesi ----
 {const {x0,x1,z0,z1}=SCALA,N1=24,pX=(x1-x0)/N1,pY=SOP/N1;for(let k=0;k<N1;k++){const x=x1-k*pX,y=(k+1)*pY;I(M.tavole,x-pX-.02,x,y-.05,y,z0,z1,P1);I(M.noce,x-.03,x,y-pY,y-.05,z0,z1,P1);I(D.striscia,x-.006,x+.004,y-.06,y-.05,z0+.1,z1-.1)}
  for(const z of [z0,z1]){const l=Math.hypot(x1-x0,SOP),g=Math.atan2(SOP,x1-x0),cx=(x0+x1)/2;i(M.noce,tiled(l,.42,.06,P1),cx,SOP/2-.08,z,0,0,-g);i(D.oro,bx(l,.03,.075),cx,SOP/2+.14,z,0,0,-g);i(D.ottone,cy(.025,.025,l,10).rotateZ(H),cx,SOP/2+1.0,z,0,0,-g);i(D.ottone,cy(.012,.012,l,8).rotateZ(H),cx,SOP/2+.58,z,0,0,-g);for(let k=0;k<=8;k++){const u=k/8;i(D.ottone,cy(.018,.02,1,8),x1-(x1-x0)*u,SOP*u+.5,z)}}
  I(M.noce,x0,x0+.06,0,y2-.45,z0,z1,P1)}
 // ---- palco ad anello, pedane, pali, led e bagliore viola sul pavimento ----
 const palco=(px,pz,f,h,buco)=>{const Q=qui(i,px,0,pz);Q(M.noce,giro(f(0),0,h-.1),0,0,0);Q(D.viola,giro(f(.02),h-.17,h-.115),0,0,0);Q(D.oro,giro(f(.03),0,.09),0,0,0);Q(D.oro,giro(f(.075),h-.075,h-.02),0,0,0);Q(M.tavole,metrica(new T.ShapeGeometry(sagoma(f(.075),buco)),1.6).rotateX(-H),0,h,0);Q(D.nero,new T.ShapeGeometry(sagoma(f(.07))).rotateX(H),0,h-.1,0)}
 {const {x,z,a:pa,b,vx,vz,h}=PALCO,f=o=>contorno(PALCO,o),buco=[[-vx,-vz],[-vx,vz],[vx,vz],[vx,-vz]];palco(x,z,f,h,buco);i(M.tavole,piano([[x-vx,x+vx,z-vz,z+vz]],.12,P1));for(const s of [-1,1]){I(M.noce,x-vx,x+vx,.12,h,z+s*vz-(s>0?0:.05),z+s*vz+(s>0?.05:0),P1);I(M.noce,x+s*vx-(s>0?0:.05),x+s*vx+(s>0?.05:0),.12,h,z-vz,z+vz,P1);I(D.viola,x-vx+.05,x+vx-.05,h-.16,h-.11,z+s*(vz-.02)-.01,z+s*(vz-.02)+.01);I(D.viola,x+s*(vx-.02)-.01,x+s*(vx-.02)+.01,h-.16,h-.11,z-vz+.05,z+vz-.05)}
  for(const [u,v] of PEDANE){a(A.palo,u,h,v,0,TOP-1.7-h);i(D.oro,new T.TorusGeometry(PALCO.r*.62,.012,6,48).rotateX(H),u,h+.004,v)}
  for(let k=0;k<3;k++){const y=h*(k+1)/4;I(M.tavole,-8+k*.28*0-.0,-5.75,y-.05,y,5.15-k*.34-.36,5.15-k*.34,P1);I(M.noce,-8,-5.75,y-h/4,y-.05,5.1-k*.34-.02,5.1-k*.34,P1);I(D.striscia,-7.95,-5.8,y-.066,y-.052,5.1-k*.34,5.1-k*.34+.012)}I(M.noce,-8,-5.75,0,h*.7,3.5,4.2,P1)
  const w=22,q=20,b1=luceA(0xa22cff,.95,bagliore(contorno(PALCO),w,q)),o=new T.Mesh(pl(w,q).rotateX(-H),b1);o.position.set(x,.02,z);o.renderOrder=2;K.vivo(o).position.y+=.28;K.passo(()=>{b1.opacity=.7+.4*Math.max(0,1-(battito.b%1)*2.2)})}
 // ---- americane, fari, palla a specchi ----
 const cx=PALCO.x,cz=PALCO.z,yA=TOP-1.45;a(A.cerchio,cx,yA,cz,0,5.7);a(A.cerchio,cx,yA-.5,cz,0,3);for(const s of [-1,1]){a(A.traliccio,cx,yA+.32,cz+s*4,0,17);a(A.traliccio,cx+s*4,yA+.64,cz,H,19)}for(const [u,v] of [[-5.7,0],[5.7,0],[0,5.7],[0,-5.7],[3,0],[-3,0]])i(D.nero,cy(.012,.012,1.6,6),cx+u,TOP-.75,cz+v)
 const FARI=[...Array.from({length:12},(_,k)=>[cx+Math.sin(k*PI/6)*5.7,yA-.16,cz+Math.cos(k*PI/6)*5.7]),...Array.from({length:6},(_,k)=>[cx+Math.sin(k*PI/3+.5)*3,yA-.66,cz+Math.cos(k*PI/3+.5)*3])];FARI.forEach(([x,y,z],k)=>a(A.testa,x,y,z,k))
 const palla=mobile(A.sfera,D,.55),yP=yA-1.25;palla.position.set(cx,.28+yP,cz);K.vivo(palla);i(D.acciaio,cy(.008,.008,1.2,6),cx,yP+1.1,cz)
 // fasci: coni di luce che seguono il ritmo, con la loro macchia a terra
 {const N0=FARI.length,cono=new T.CylinderGeometry(.05,.62,1,18,1,true).translate(0,-.5,0),sf=tex(4,128,(c,W,Q)=>{const g=c.createLinearGradient(0,0,0,Q);g.addColorStop(0,'rgba(255,255,255,.85)');g.addColorStop(.3,'rgba(255,255,255,.3)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,W,Q)}),mc=luceA(0xffffff,.17,sf);mc.side=T.DoubleSide
  const fasci=new T.InstancedMesh(cono,mc,N0),macchie=new T.InstancedMesh(pl(2.6,2.6).rotateX(-H),luceA(0xffffff,.4),N0),punti=new T.InstancedMesh(pl(.17,.17),luceA(0xffffff,.55),150);for(const o of [fasci,macchie,punti]){o.frustumCulled=false;o.userData.noAO=true;o.renderOrder=3;K.vivo(o)}
  const r=dice(12),raggi=Array.from({length:150},()=>{const u=r()*2-1,g=r()*2*PI,q=Math.sqrt(1-u*u);return [Math.cos(g)*q,u*.92-.04,Math.sin(g)*q]}),COL=[0xff2a8a,0x8a35ff,0x2f6bff,0xff5a2a,0xffb545,0xe03cff].map(c=>new T.Color(c)),m4=new T.Matrix4(),qt=new T.Quaternion(),v=new T.Vector3(),s1=new T.Vector3(),giu=new T.Vector3(0,-1,0),su=new T.Vector3(0,0,1),nn=new T.Vector3(),col=new T.Color()
  for(let k=0;k<150;k++)punti.setColorAt(k,col.set(k%5?0xfff2e2:0xd9a0ff))
  K.passo((t,dt,d)=>{const vicino=d<60;fasci.visible=macchie.visible=punti.visible=vicino;if(!vicino)return;const b=battito.b,colpo=Math.max(0,1-(b%1)*1.7);palla.rotation.y+=dt*.55
   FARI.forEach(([x,y,z],k)=>{const f=k*2.399,am=.5+.5*Math.sin(b*PI/8+k%3),px=cx+Math.sin(b*PI/8*(k%2?1:-1)+f)*(3+5.5*am),pz=cz+Math.cos(b*PI/16+f*1.3)*(3+7*am),y0=.28+y-.45;v.set(px-x,.3-y0,pz-z);const l=v.length();qt.setFromUnitVectors(giu,v.clone().divideScalar(l));m4.compose(nn.set(x,y0,z),qt,s1.set(1.5,l,1.5));fasci.setMatrixAt(k,m4);m4.compose(nn.set(px,.305+k*.0004,pz),qt.identity(),s1.set(1,1,1));macchie.setMatrixAt(k,m4)
    const on=(Math.floor(b/2)+k)%4?1:.15;col.copy(COL[(Math.floor(b/8)+k)%COL.length]).multiplyScalar(on*(.55+.75*colpo));fasci.setColorAt(k,col);macchie.setColorAt(k,col)})
   const g=palla.rotation.y,c=Math.cos(g),s=Math.sin(g),y0=.28+yP;raggi.forEach(([x,y,z],k)=>{const X=x*c+z*s,W=z*c-x*s,tx=(X>0?HB-.09-cx:HA+.09-cx)/X,tz=(W>0?ZF-.09-cz:ZB+.14-cz)/W,ty=(y>0?TOP+.27-y0:.31-y0)/y,q=Math.min(tx,tz,ty);v.set(cx+X*q,y0+y*q,cz+W*q);q===tx?nn.set(X>0?-1:1,0,0):q===tz?nn.set(0,0,W>0?-1:1):nn.set(0,y>0?-1:1,0);qt.setFromUnitVectors(su,nn);m4.compose(v,qt,s1.setScalar(.6+q*.09));punti.setMatrixAt(k,m4)})
   for(const o of [fasci,macchie,punti])o.instanceMatrix.needsUpdate=true;fasci.instanceColor.needsUpdate=macchie.instanceColor.needsUpdate=true;D.viola.emissiveIntensity=1.7+1.5*colpo;D.lente.emissiveIntensity=2+2*colpo})}
 // ---- pedana del DJ: legno e ottone, scale ai lati, insegna, tende, casse ----
 {const {x0,x1,z,h,cx:u,cz:w}=DJ;I(M.noce,x0,x1,0,h-.06,ZB,z,P1);I(M.tavole,x0-.05,x1+.05,h-.06,h,ZB,z+.06,P1);for(const y of [.02,h-.12])I(D.oro,x0,x1,y,y+.05,z,z+.03);I(D.viola,x0,x1,h-.17,h-.13,z,z+.02);for(let k=0;k<=14;k++){const x=x0+(x1-x0)*k/14;I(D.oro,x-.012,x+.012,.07,h-.18,z,z+.018)}
  for(const s of [-1,1]){const q=s<0?x0:x1;for(let k=0;k<6;k++){const y=h-(k+1)*h/7;I(M.tavole,q+(s<0?-1.4:0),q+(s<0?0:1.4),y-.05,y,z-1.9+k*.3,z-1.6+k*.3,P1);I(M.noce,q+(s<0?-1.4:0),q+(s<0?0:1.4),0,y-.05,z-1.9+k*.3,z-1.62+k*.3,P1);I(D.striscia,q+(s<0?-1.35:.05),q+(s<0?-.05:1.35),y-.06,y-.052,z-1.62+k*.3,z-1.612+k*.3)}I(M.noce,q+(s<0?-1.4:0),q+(s<0?0:1.4),0,h-.01,ZB,z-1.9,P1);i(D.ottone,cy(.022,.022,2.3,10).rotateX(H),q+s*1.4,h*.5+.95,z-.95,0,.6)}
  const P=qui(i,0,h,z-.08),R=(p,q)=>{P(D.ottone,bx(q-p,.045,.05),(p+q)/2,1,0);P(D.vetro,pl(q-p,.8),(p+q)/2,.5,0);const c=Math.round((q-p)/1.3);for(let k=0;k<=c;k++)P(D.ottone,cy(.02,.024,1,10),p+(q-p)*k/c,.5,0)};R(x0,u-1.7);R(u+1.7,x1)
  a(A.consolle,u,h,w);for(const s of [-1,1]){a(A.cassa,u+s*4.1,h,w+.1);a(A.cassa,u+s*5.1,h,w-.1);for(let k=0;k<4;k++)a(A.tenda,u+s*(5.1+k*.95),0,ZB+.42,0,TOP-.5,s)}n(N.piccola,u,h+3.55,ZB+.14);i(aloV,pl(13,9),u,h+3.6,ZB+.09)}
 for(const s of [-1,1])for(const x of [HA+.6,HA+1.55,HB-.6,HB-1.55])if(s>0)a(A.tenda,x,0,ZB+.4,0,TOP-.5,x<0?1:-1)
 // ---- bar: banco, bottiglie accese, cielino luminoso, sgabelli ----
 a(A.banco,BAR.x,0,BAR.z,H,BAR.l);a(A.bottigliera,HA+.32,0,BAR.z,H,BAR.l);for(const z of SGAB)a(A.sgabello,BAR.x+.95,0,z,-H);{const p=BAR.z-BAR.l/2-.15,q=BAR.z+BAR.l/2+.15;I(M.noce,HA+.05,BAR.x+.55,3.25,3.6,p,q,P1);I(D.oro,BAR.x+.55,BAR.x+.57,3.25,3.29,p,q);I(D.striscia,BAR.x+.3,BAR.x+.36,3.235,3.25,p,q);for(const z of [p,q])I(M.noce,HA+.05,HA+.8,0,3.25,z-.05,z+.05,P1);const g=pl(6,BAR.l+4).rotateX(-H);const o=new T.Mesh(g,luceA(0xff8a3a,.3));o.position.set(BAR.x+1.6,.3,BAR.z);o.renderOrder=2;K.vivo(o)}
 // ---- divani, tavolini, lumi ----
 const salotto=(L0,y)=>L0.forEach((v,k)=>{const [x,z,g,l]=v,[u,w]=U.tavolo(v);a(A.divano,x,y,z,g*H,l);a(A.tavolino,u,y,w,g*H,k%2)})
 salotto(DIVANI.filter(v=>!v[4]),0);salotto(DIVANI.filter(v=>v[4]),y2);salotto(DIVANIP,0)
 // ---- ingresso: tende raccolte e cordoni ----
 for(const s of [-1,1]){a(A.tenda,s*2.3,0,ALI.davanti+.6,0,SOP-.5,s);a(A.tenda,s*3.2,0,ALI.davanti+.6,0,SOP-.5,s)}I(M.passo,-3.8,3.8,SOP-.95,SOP-.45,ALI.davanti+.5,ALI.davanti+.62);for(let k=0;k<30;k++)i(D.oro,cy(.012,.02,.09,6),-3.75+k*.2586,SOP-1,ALI.davanti+.56)
 // ---- varco del privé: imbottito, neon, tende, paletti; il cordone si apre a chi ha il tavolo ----
 {const z=(v0+v1)/2,h=3.2,X=HB;for(const s of [-1,1]){I(M.noce,X-.12,PA+.12,0,h+.2,z+s*((v1-v0)/2+.12)-.12,z+s*((v1-v0)/2+.12)+.12,P1);I(D.oro,X-.135,X-.12,.2,h,z+s*((v1-v0)/2+.12)-.03,z+s*((v1-v0)/2+.12)+.03);a(A.tenda,X-.3,0,z+s*(v1-v0)/2*.86,-H,h,s)}I(M.noce,X-.14,PA+.14,h,SOP-.45,v0-.24,v1+.24,P1);I(D.oro,X-.155,X-.14,h+.02,h+.06,v0-.2,v1+.2)
  const Q=qui(i,X-.1,0,7.35,-H);Q(M.noce,rb(2.5,2.6,.08,.02),0,1.95,0);Q(M.rombi,metrica(pl(2.2,2.3),1.15),0,1.95,.045);for(const y of [.78,3.12])Q(D.oro,bx(2.3,.03,.03),0,y,.05);for(const s of [-1,1])Q(D.oro,bx(.03,2.34,.03),s*1.13,1.95,.05);n(N.prive,X-.2,2.05,7.35,-H);i(luceA(0xff2448,.35),pl(4,3.6),X-.09,2,7.35,-H)
  for(const v of [v0+.1,v1-.1])for(const x of [X-1.4,X-2.9])a(A.paletto,x,0,v);for(const v of [v0+.1,v1-.1])a(A.cordone,X-2.15,0,v,0,1.5)
  const c=mobile(A.cordone,D,v1-v0-.2);c.position.set(X-1.4,.28,v0+.1);c.rotation.y=H;c.position.z=(v0+v1)/2;K.vivo(c);let k=0;K.passo((t,dt,d,s)=>{k+=((s?.prive?1:0)-k)*Math.min(1,dt*4);c.scale.z=1;c.visible=k<.98;c.position.y=.28-k*.9})}
 // ==== privé ====
 K.pavimento(piano([[HB,PA,v0,v1],[PA,17,ZB,PF],[17,22.2,BARP.z-1.6,PF],[22.2,PB,ZB,PF],[17,22.2,ZB,BARP.z-1.6]],.005,[1.5,1.5]),M.moquette)
 {const g=polished(std(0xb98a78,.2,.08,{map:legno(assitoUrl,'#3a2019',.12)}),.6);K.pavimento(piano([[17,22.2,BARP.z-1.6,8.6]],.009,[1.4,1.4]),g);for(const x of [17,22.2])i(D.oro,piano([[x-.03,x+.03,BARP.z-1.6,8.6]],.012));for(const z of [BARP.z-1.6,8.6])i(D.oro,piano([[17,22.2,z-.03,z+.03]],.012))}
 muro(PA,PF,PA,v1,0,PT,{lume:1});muro(PA,v0,PA,ZB,0,PT,{lume:2});muro(PB,ZB,PB,PF,0,PT,{lume:2});muro(PB,PF,PA,PF,0,PT,{lume:1});muro(PA,ZB,PB,ZB,0,PT,{lume:0})
 {const nx=5,nz=11,dx=(PB-PA)/nx,dz=(PF-ZB)/nz;i(M.specchio,pl(PB-PA,PF-ZB),(PA+PB)/2,PT,(PF+ZB)/2,0,H);for(let k=0;k<=nx;k++)I(M.noce,PA+k*dx-.12,PA+k*dx+.12,PT-.24,PT,ZB,PF,P1);for(let k=0;k<=nz;k++)I(M.noce,PA,PB,PT-.22,PT,ZB+k*dz-.12,ZB+k*dz+.12,P1);for(let k=0;k<nx;k++)for(let j=0;j<nz;j++){const x=PA+(k+.5)*dx,z=ZB+(j+.5)*dz;for(const s of [-1,1]){i(D.oro,bx(dx-.3,.02,.02),x,PT-.05,z+s*(dz/2-.15));i(D.oro,bx(.02,.02,dz-.3),x+s*(dx/2-.15),PT-.05,z)}}}
 {const p=PASSERELLA,z=(p.z0+p.z1)/2,f=o=>manubrio(p,o);palco(p.x,z,f,p.h);for(const v of [p.z0,p.z1])a(A.palo,p.x,p.h,v,0,PT-.25-p.h);const m=luceA(0xb030ff,.85,bagliore(f(0),9,18)),o=new T.Mesh(pl(9,18).rotateX(-H),m);o.position.set(p.x,.3,z);o.renderOrder=2;K.vivo(o)
  for(const s of [-1,1]){a(A.traliccio,p.x+s*1.9,PT-.5,z,H,11);a(A.traliccio,p.x,PT-.5,z+s*5.5,0,4.1)}for(const s of [-1,1])for(const v of [-3.8,0,3.8])a(A.testa,p.x+s*1.9,PT-.66,z+v)}
 a(A.banco,BARP.x,0,BARP.z,0,BARP.l);a(A.bottigliera,BARP.x,0,ZB+.32,0,BARP.l);for(let k=0;k<5;k++)a(A.sgabello,BARP.x-2.2+k*1.1,0,BARP.z+.92,PI);for(const s of [-1,1])for(let k=0;k<2;k++)a(A.tenda,BARP.x+s*(BARP.l/2+.8+k*.95),0,ZB+.4,0,PT-.3,s)
 for(const [x,z] of [[15,10.4],[15,1],[15,-7],[24.2,6.4],[24.2,-3.4],[24.2,-9.6]])a(A.lampadario,x,PT-.02,z);for(const z of [6.2,1.4,-3.4,-8.2])a(A.tenda,PB-.35,0,z,-H,PT-.3,z>0?1:-1);for(const z of [-4.6,-9.4])a(A.tenda,PA+.35,0,z,H,PT-.3,1)
 Z.chiudi();return M
}
