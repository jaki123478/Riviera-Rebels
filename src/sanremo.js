// Casinò Sanremo, fuori: palazzo belle époque in stucco crema, torri con logge accese, colonne, balconi, scalone con le guide rosse,
// terrazza fiorita con l'insegna al neon, viale di porfido. La sala è in sala.js, misure e ostacoli in casino.js.
// Rifatto dalle foto in production/officina/foto_casino.
import * as T from 'three'
import {cityGlow} from './light.js'
import {forza} from './meteo.js'
import {clock} from './landkit.js'
import {shopCar} from './shopcar.js'
import {resident} from './human.js'
import {place} from './distributori.js'
import {indoorEnv,indoorAll} from './chiuso.js'
import grassUrl from './assets/land/erba_d.jpg'
import tileUrl from './assets/land/tegole_d.jpg'
import {CASINO,TERRA,FUORI,VETTURE,GIARDINI,FIORIERE,LAMPIONI} from './casino.js'
import {salaIn} from './sala.js'
import {still,yard,std,tex,rb,bx,cy,pl,stretch,tiled,lettering,dice,grit,pavers,marble} from './cantiere.js'
const Y=.28,H=Math.PI/2,E='esterno',SC='scalone',G='terra',SERIF='"Cormorant SC","Trajan Pro",Cinzel,Georgia,"Times New Roman",serif',V2=a=>a.map(p=>new T.Vector2(...p))
const time={value:0},wash={value:0}
/** riferimento locale: disegna pezzi intorno a un punto girato di a */
export const frame=(put,zone,x,y,z,a=0)=>{const s=Math.sin(a),c=Math.cos(a);return (m,g,u=0,v=0,w=0,ry=0,rx=0,rz=0)=>put(zone,m,g,x+u*c+w*s,y+v,z-u*s+w*c,a+ry,rx,rz)}
/** stucco: la sera i faretti lo lavano di luce calda dal basso, a ogni piano */
function flood(m){m.customProgramCacheKey=()=>'lavata';m.onBeforeCompile=s=>{s.uniforms.rrW=wash;s.vertexShader='varying vec3 rrP;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nrrP=(modelMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader='varying vec3 rrP;uniform float rrW;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   {float y=rrP.y-2.7,k=.95*exp(-max(0.,y)/3.4)+.75*step(5.6,y)*exp(-max(0.,y-5.6)/3.2)+.5*step(14.4,y)*exp(-max(0.,y-14.4)/4.);totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.68,.36)*k*rrW*.48;}`)};return m}
const stucco=()=>tex(1024,512,(c,W,Hh)=>{const r=dice(17);c.fillStyle='#e7dcc4';c.fillRect(0,0,W,Hh);for(let i=0;i<70;i++){const x=r()*W,y=r()*Hh,R=40+r()*160,g=c.createRadialGradient(x,y,0,x,y,R),k=r()<.5?'rgba(150,124,86,':'rgba(255,250,232,';g.addColorStop(0,k+(.04+r()*.09)+')');g.addColorStop(1,k+'0)');c.fillStyle=g;c.fillRect(x-R,y-R,2*R,2*R)}
 for(let i=0;i<60;i++){c.fillStyle='rgba(110,92,66,'+r()*.06+')';c.fillRect(r()*W,0,1+r()*5,Hh*r())}c.strokeStyle='rgba(120,100,70,.32)';c.lineWidth=1.4;for(let j=0;j<=6;j++){c.beginPath();c.moveTo(0,j*Hh/6);c.lineTo(W,j*Hh/6);c.stroke();for(let i=0;i<7;i++){const x=(i+(j%2)*.5)*W/6;c.beginPath();c.moveTo(x,j*Hh/6);c.lineTo(x,(j+1)*Hh/6);c.stroke()}}grit(c,W,Hh,14000,.06,4)},1)
/** porfido a ventaglio, 3 x 3 m */
const porfido=()=>tex(1024,1024,(c,W,Hh)=>{const r=dice(23);c.fillStyle='#2b2725';c.fillRect(0,0,W,Hh);const R=W/4;for(let row=-1;row<10;row++)for(let i=-1;i<5;i++){const cx=(i+(row%2?.5:0))*R,cy=row*R/2;for(let k=8;k>0;k--){const q=R*.5*k/8*1.28,n=Math.max(3,Math.round(q*3.14/22));for(let j=0;j<n;j++){const a=Math.PI+(j+.5)/n*Math.PI,t=62+r()*50;c.save();c.translate(cx+Math.cos(a)*q,cy+R/2+Math.sin(a)*q);c.rotate(a+Math.PI/2);c.fillStyle='rgb('+Math.round(t*1.1)+','+Math.round(t*.96)+','+Math.round(t*.88)+')';c.beginPath();c.roundRect(-8.4,-8.4,16.8,16.8,3);c.fill();c.fillStyle='rgba(255,240,220,'+r()*.09+')';c.fillRect(-7,-7,14,5);c.restore()}}}grit(c,W,Hh,20000,.1,5)},1)
/** ciuffi di foglie e fiori ritagliati */
const ciuffo=(petal,seed,share=.62)=>tex(256,256,c=>{const r=dice(seed);c.clearRect(0,0,256,256);for(let i=0;i<430;i++){const a=r()*6.28,R=Math.sqrt(r())*116,x=128+Math.cos(a)*R,y=128+Math.sin(a)*R,k=.6+r()*.6,f=r()<share;c.save();c.translate(x,y);c.scale(.66,.66);c.rotate(r()*6.28);c.fillStyle=f?'rgb('+petal.map(v=>Math.min(255,Math.round(v*k))).join()+')':'rgb('+Math.round(52*k)+','+Math.round(86*k)+','+Math.round(38*k)+')';if(f)for(let j=0;j<3;j++){c.rotate(2.09);c.beginPath();c.ellipse(0,5,4.2,6.4,0,0,7);c.fill()}else{c.beginPath();c.ellipse(0,0,4,12,0,0,7);c.fill()}c.restore()}})
const vetrata=(arch,seed)=>{const f=night=>tex(256,512,(c,W,Hh)=>{const r=dice(seed),g=c.createLinearGradient(0,0,0,Hh);if(night){g.addColorStop(0,'#ffcf86');g.addColorStop(.6,'#e59a4c');g.addColorStop(1,'#a8602a')}else{g.addColorStop(0,'#8b98a0');g.addColorStop(.5,'#56636c');g.addColorStop(1,'#3b444b')}c.fillStyle=g;c.fillRect(0,0,W,Hh)
  // tende raccolte ai lati
  for(const s of [0,1])for(let i=0;i<9;i++){const x=s?W-(i+1)*9-4:i*9+4;c.fillStyle=night?'rgba(255,'+(210+i*3)+',150,'+(.5-i*.02)+')':'rgba('+(206-i*5)+','+(196-i*5)+','+(176-i*5)+',.86)';c.beginPath();c.moveTo(x,0);c.lineTo(x+9,0);c.lineTo(x+(s?1:-1)*i*.8+9,Hh);c.lineTo(x+(s?1:-1)*i*.8,Hh);c.fill();c.fillStyle='rgba(60,40,20,.2)';c.fillRect(x,0,1.6,Hh)}
  c.fillStyle=night?'#3a2412':'#5a5145';c.fillRect(W/2-5,0,10,Hh);for(const y of arch?[.36,.68]:[.34,.67])c.fillRect(0,Hh*y,W,6);for(const x of [.25,.75])c.fillRect(W*x-2.5,arch?Hh*.36:0,5,Hh);c.strokeStyle=c.fillStyle;c.lineWidth=5;if(arch){for(let i=1;i<6;i++){c.beginPath();c.moveTo(W/2,Hh*.36);c.lineTo(W/2-Math.cos(i*Math.PI/6)*W*.6,Hh*.36-Math.sin(i*Math.PI/6)*W*.6);c.stroke()}c.beginPath();c.arc(W/2,Hh*.36,W*.22,Math.PI,0);c.stroke()}c.lineWidth=12;c.strokeRect(0,0,W,Hh)})
 return std(0xffffff,.22,.1,{map:f(0),emissive:0xffffff,emissiveMap:f(1)})}
const archShape=(w,h,s=new T.Shape())=>{const R=w/2;s.moveTo(-R,0);s.lineTo(R,0);s.lineTo(R,h-R);s.absarc(0,h-R,R,0,Math.PI,false);s.lineTo(-R,0);return s}
const archPane=(w,h)=>{const g=new T.ShapeGeometry(archShape(w,h),18),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/w+.5,p.getY(i)/h);return g}
/** cornice ad arco (archivolto) larga b e spessa d */
const archRing=(w,h,b,d)=>{const s=archShape(w+2*b,h+b),o=new T.Path();archShape(w,h,o);s.holes.push(o);return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:18})}
const BALAUSTRO=new T.LatheGeometry(V2([[.075,0],[.075,.05],[.045,.08],[.04,.14],[.085,.26],[.08,.34],[.04,.46],[.045,.52],[.07,.55],[.07,.6]]),8),URNA=new T.LatheGeometry(V2([[0,0],[.2,0],[.2,.06],[.08,.14],[.09,.2],[.3,.36],[.38,.52],[.46,.58],[.44,.62],[.36,.6],[.3,.5],[0,.5]]),18)
const COLONNA=(R,h)=>new T.LatheGeometry(V2([[R*1.42,0],[R*1.42,.14],[R*1.3,.2],[R*1.12,.26],[R*1.16,.32],[R,.4],[R*1.02,h*.36],[R*.86,h-.62],[R*.95,h-.58],[R*.88,h-.54],[R*1.02,h-.3],[R*1.3,h-.1]]),22)
function build(){
 const B=yard(),{put,lit}=B,loadT=(u,x,y)=>{const t=new T.TextureLoader().load(u);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.repeat.set(x,y);return t}
 const st=stucco(),M={
  stone:flood(std(0xdfd3ba,.82,0,{map:st,side:T.DoubleSide})),trim:flood(std(0xe0d5bd,.7)),bulb:lit(std(0xfff0d0,.4,0,{emissive:0xffc77a}),.7,4),globe:lit(std(0xfff6e4,.3,0,{emissive:0xffdfae}),.35,2.6),
  tile:std(0xc08a72,.85,0,{map:loadT(tileUrl,1,1),side:T.DoubleSide}),wood:std(0x4a3222,.7),iron:std(0x26221e,.45,.7),brass:std(0xc99a45,.24,.95),dome:std(0x2c5a4c,.45,.45),red:std(0x8e1219,.92),step:std(0xb9b1a3,.8,0,{map:marble('gradini','#c2bbad','rgba(120,110,96,',4,40,'')}),
  arch:lit(vetrata(1,5),.05,.95),rect:lit(vetrata(0,9),.05,.8),base:lit(vetrata(0,31),.03,.55),strip:std(0x2e3a42,.12,.4),loggia:lit(std(0xc88a4a,.8,0,{emissive:0xff9a3c}),.12,.95),neon:lit(std(0xff5a4c,.35,0,{emissive:0xff2a20}),.75,2.4),
  text:std(0x7d5a3a,.5,.3),soil:std(0x3b2c20,1),lead:std(0x5a5148,.7,0)}
 const card=(col,seed,share)=>std(0xffffff,.85,0,{map:ciuffo(col,seed,share),alphaTest:.45,side:T.DoubleSide}),F={rosa:card([226,52,128],3),viola:card([140,62,190],7),rosso:card([206,30,44],11),giallo:card([238,190,60],13,.5),bianco:card([240,236,226],19,.5),verde:card([80,120,56],29,.15)}
 const W=(m,x0,x1,y0,y1,z,a=0,per=6)=>{const g=pl(Math.abs(x1-x0),y1-y0),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<4;i++)u.setXY(i,(p.getX(i)+(x0+x1)/2)/per,(p.getY(i)+(y0+y1)/2)/(per/2));return a?put(E,m,g,z,Y+(y0+y1)/2,(x0+x1)/2,a):put(E,m,g,(x0+x1)/2,Y+(y0+y1)/2,z)}
 const back=(x0,x1,y0,y1,z)=>put(E,M.stone,stretch(pl(x1-x0,y1-y0),(x1-x0)/6,(y1-y0)/3),(x0+x1)/2,Y+(y0+y1)/2,z,Math.PI)
 // ---- pezzi ripetuti: cornici, finestre, balaustre, medaglioni ----
 /** cornicione da (x0,z) lungo la facciata: fascia, dentelli, gocciolatoio, lampadine */
 const cornice=(P,l,y,o={})=>{const d=o.d??.55;P(M.trim,bx(l,.16,.2),0,y-.62,.1);P(M.trim,bx(l,.2,.34),0,y-.12,.17);P(M.trim,bx(l+(o.e??0),.17,d+.16),0,y+.13,(d+.16)/2);P(M.trim,bx(l+(o.e??0),.1,d+.28),0,y+.26,(d+.28)/2);const n=Math.round(l/.42);for(let i=0;i<n;i++)P(M.trim,bx(.2,.24,.26),(i+.5)/n*l-l/2,y-.34,.15);if(o.bulbs!==0){const k=Math.round(l/.62);for(let i=0;i<k;i++)P(M.bulb,new T.IcosahedronGeometry(.062,1),(i+.5)/k*l-l/2,y-.56,.36)}}
 const rail=(P,x0,x1,y,z,s=1,end=1)=>{const l=x1-x0,n=Math.max(1,Math.round(l/3.2)),h=s;P(M.trim,bx(l,.14*s,.26*s),(x0+x1)/2,y+.07*s,z);P(M.trim,rb(l+.06,.13*s,.3*s,.03),(x0+x1)/2,y+.83*s,z);for(let i=0;i<=n;i++)if(end||i&&i<n)P(M.trim,bx(.3*s,.9*s,.32*s),x0+l*i/n,y+.45*s,z);const k=Math.round(l/(.27*s));for(let i=0;i<k;i++){const x=(i+.5)/k*l;if(Math.abs((x/l*n)-Math.round(x/l*n))*l/n<.24*s)continue;const g=BALAUSTRO.clone();g.scale(s,s*1.06,s);P(M.trim,g,x0+x,y+.13*s,z)}return h}
 const window_=(P,x,y,w,h,arch)=>{P(arch?M.arch:M.rect,arch?archPane(w,h):pl(w,h),x,y+(arch?0:h/2),.03)
  if(arch){P(M.trim,archRing(w,h,.22,.16),x,y,0);P(M.trim,archRing(w+.44,h+.22,.07,.24),x,y,0);P(M.trim,rb(.34,.62,.34,.06),x,y+h+.12,.14);for(const s of [-1,1]){P(M.trim,cy(.1,.12,h-w/2-.1,12),x+s*(w/2-.02),y+(h-w/2)/2,.13);P(M.trim,bx(.34,.14,.34),x+s*(w/2),y+h-w/2,.12)}P(M.trim,bx(w+.7,.16,.36),x,y-.08,.12)}
  else{for(const s of [-1,1])P(M.trim,bx(.2,h+.1,.16),x+s*(w/2+.1),y+h/2,.08);P(M.trim,bx(w+.4,.18,.18),x,y+h+.09,.09);P(M.trim,bx(w+.9,.12,.46),x,y+h+.5,.23);P(M.trim,bx(w+.7,.1,.34),x,y+h+.4,.17);for(const s of [-1,1])P(M.trim,rb(.18,.42,.3,.07),x+s*(w/2+.2),y+h+.16,.15);P(M.trim,bx(w+.6,.14,.32),x,y-.07,.12)}}
 const med=(()=>{const L=[],add=(g,x,y,z,rz=0,sx=1,sy=1)=>{const q=(g.index?g.toNonIndexed():g).clone();q.scale(sx,sy,1);q.rotateZ(rz);q.translate(x,y,z);L.push(q)};add(new T.TorusGeometry(.4,.075,8,26),0,0,.08,0,1.35,1);add(new T.SphereGeometry(.3,16,8),0,0,.0,0,1.3,1);for(const s of [-1,1]){for(const [R,x,y] of [[.2,.78,-.12],[.14,1.16,.06],[.1,1.44,-.06]])add(new T.TorusGeometry(R,.05,7,18,4.6),s*x,y,.07,s>0?2.4:-1.7);add(new T.TorusGeometry(.34,.045,6,16,2),s*.72,.12,.05,s>0?.5:.64+Math.PI/2)}for(let i=0;i<5;i++)add(new T.SphereGeometry(.09,8,6),(i-2)*.15,.5+.06*(2-Math.abs(i-2)),.08,0,1,1.6);return L})()
 const medallion=(P,x,y,s=1)=>{for(const g of med){const q=g.clone();q.scale(s,s,s);P(M.trim,q,x,y,0)}}
 const capital=(P,x,y,R)=>{P(M.trim,bx(R*3,.14,R*3),x,y+.02,0);for(let k=0;k<8;k++){const a=k*Math.PI/4;for(const [h,q,l] of [[-.36,.98,.26],[-.18,1.12,.24]])P(M.trim,rb(R*.5,l,.05,.02),x+Math.sin(a)*R*q,y+h,Math.cos(a)*R*q,a,.42)}}
 const bushes=(x0,x1,y,z,h,kinds,n,depth=.5,seed=1)=>{const r=dice(seed*97+3);for(let i=0;i<n;i++){const s=.4+r()*.45,x=x0+(x1-x0)*r(),band=Math.floor(Math.abs(x-x0)/2.6)%kinds.length;put(E,F[r()<.3?'verde':kinds[band]],pl(s,s),x,Y+y+(r()-.5)*h,z+(r()-.5)*depth,r()*6.28,(r()-.5)*1.2,r()*6.28)}}
 const urn=(x,y,z,k=1,f='rosso')=>{const g=URNA.clone();g.scale(k,k,k);put(E,M.trim,g,x,Y+y,z);const r=dice(Math.round(x*31+z*7)&1023);for(let i=0;i<9;i++)put(E,i%3?F[f]:F.verde,pl(.62*k,.62*k),x+(r()-.5)*.34*k,Y+y+.72*k+(r()-.4)*.2*k,z+(r()-.5)*.34*k,r()*6.28,(r()-.5)*.8,r()*6)}
 // ---- ali: due piani, avancorpo a pianterreno con terrazza e urne ----
 const A=TERRA,TOP=14.2
 for(const s of [-1,1]){
  const P=frame(put,E,0,Y,9),x0=13.8,x1=42,cx=s*(x0+x1)/2,l=x1-x0
  W(M.stone,Math.min(s*x0,s*x1),Math.max(s*x0,s*x1),0,TOP+.8,9);W(M.stone,-21,9,0,TOP+.8,s*x1,s*H);put(E,M.lead,bx(l,.1,30),cx,Y+TOP,-6);W(M.stone,-21,9,TOP-1,TOP+.8,s*(x1-.35),-s*H);
  const C=frame(put,E,cx,Y,9);cornice(C,l,TOP-.6);C(M.trim,bx(l,.8,.3),0,TOP+.35,-.1);C(M.trim,rb(l+.1,.12,.44,.03),0,TOP+.8,-.1);C(M.trim,bx(l,.24,.24),0,TOP-3,.1);C(M.trim,bx(l,.26,.3),0,8.1,.12)
  const S=frame(put,E,s*x1,Y,-6,s*H);cornice(S,30,TOP-.6);S(M.trim,rb(30.2,.12,.44,.03),0,TOP+.8,-.1);S(M.trim,bx(30,.26,.3),0,8.1,.12);for(let k=0;k<6;k++){window_(S,-12.4+k*4.9,A+.9,1.9,4,1);window_(S,-12.4+k*4.9,8.9,1.4,2.4,0);medallion(S,-12.4+k*4.9,TOP-1.9,.7)}
  for(let k=0;k<6;k++){const x=s*(16+k*4.7);window_(P,x,8.9,1.45,2.45,0);medallion(P,x,TOP-1.95,.82);if(k<5){const X=s*(18.35+k*4.7);P(M.trim,bx(.62,5.4,.1),X,10.9,.05);P(M.trim,bx(.44,4.9,.06),X,10.9,.12);capital(P,X,TOP-3.05,.2)}}
  // tratto liscio accanto alla torre: finestra ad arco e due balconcini
  window_(P,s*16.6,A+.9,2,4.1,1);for(const X of [16,20.7]){const Q=frame(put,E,s*X,Y,9);Q(M.trim,rb(2.7,.22,1,.05),0,8.45,.5);for(const e of [-1,1])Q(M.trim,rb(.2,.6,.7,.08),e*.95,8.05,.4);rail(Q,-1.25,1.25,8.55,.88,.9);for(const e of [-1,1])Q(M.trim,bx(.12,.8,.8),e*1.25,8.95,.45)}
  // avancorpo
  const u0=21.4,u1=41.4,ux=s*(u0+u1)/2,uw=u1-u0,zf=13.4,U=frame(put,E,ux,Y,zf);W(M.stone,Math.min(s*u0,s*u1),Math.max(s*u0,s*u1),A,8,zf);for(const [X,q] of [[u0,-s],[u1,s]])W(M.stone,9,zf,A,8,s*X,q*H);put(E,M.step,bx(uw,.14,zf-9),ux,Y+7.96,(zf+9)/2)
  for(let k=0;k<5;k++){const x=(k-2)*4;window_(U,x,A+.85,2.15,4.15,1);if(k<4)for(const e of [-.42,.42]){U(M.trim,bx(.5,5.3,.12),x+2+e,A+2.75,.06);U(M.trim,bx(.62,.22,.2),x+2+e,A+5.35,.1)}}for(const e of [-1,1])U(M.trim,bx(.6,5.3,.14),e*(uw/2-.32),A+2.75,.07)
  U(M.trim,bx(uw,.3,.24),0,A+5.6-.1,.12);cornice(U,uw,8,{e:.6,bulbs:0});rail(U,-uw/2,uw/2,8.3,.28);for(const e of [-1,1]){const R=frame(put,E,ux+e*uw/2,Y,zf-2.1,e*H);rail(R,-1.9,2.1,8.3,-.1);R(M.trim,bx(4.3,.3,.5),.1,8.1,.1)}
  for(let k=0;k<5;k++)urn(ux+(k-2)*4.6,9.18,zf+.28,.92,k%2?'rosa':'rosso')
  // cupola verde in fondo all'ala
  {const X=s*35,Z=-1,R=3.6;put(E,M.stone,stretch(cy(R+.25,R+.4,2.4,40),4,.8),X,Y+TOP+1.4,Z);put(E,M.trim,cy(R+.6,R+.5,.3,40),X,Y+TOP+2.7,Z);const g=new T.SphereGeometry(R,40,14,0,6.2832,0,H);g.scale(1,.72,1);put(E,M.dome,g,X,Y+TOP+2.8,Z);for(let k=0;k<12;k++){const t=new T.TorusGeometry(R+.02,.055,6,16,H);t.scale(1,.72,1);put(E,M.trim,t,X,Y+TOP+2.8,Z,k*Math.PI/6)}put(E,M.trim,cy(.5,.7,.6,16),X,Y+TOP+5.5,Z);put(E,M.dome,new T.ConeGeometry(.55,.9,16),X,Y+TOP+6.2,Z);put(E,M.iron,cy(.02,.03,1.6,6),X,Y+TOP+7.3,Z)}
 }
 back(-42,42,0,TOP+.8,-21);{const S=frame(put,E,0,Y,-21,Math.PI);cornice(S,84,TOP-.6);for(let k=0;k<16;k++){window_(S,-37.5+k*5,8.9,1.4,2.4,0);window_(S,-37.5+k*5,A,1.4,2.8,0)}}put(E,M.lead,bx(27.6,.1,33),0,Y+17.4,-4.4);for(const s of [-1,1])W(M.stone,-21,12,TOP,18.2,s*13.8,s*H);back(-13.8,13.8,TOP,18.2,-20.9)
 // ---- corpo centrale: tre porte, loggia con colonne binate, balconi, fregio ----
 {
  const P=frame(put,E,0,Y,12),wide=9.5
  {const s=new T.Shape(V2([[-wide,A-.1],[wide,A-.1],[wide,8.3],[-wide,8.3]]));for(const x of [-4.4,0,4.4]){const o=new T.Path(),R=1.3,h=4.7;o.moveTo(x-R,A);o.lineTo(x+R,A);o.lineTo(x+R,A+h-R);o.absarc(x,A+h-R,R,0,Math.PI,false);o.lineTo(x-R,A);s.holes.push(o)}const g=new T.ExtrudeGeometry(s,{depth:.5,bevelEnabled:false,curveSegments:20});g.attributes.uv.array.forEach((n,i,a)=>a[i]=n/(i%2?3:6));P(M.stone,g,0,0,-.5)}
  for(const x of [-4.4,0,4.4]){P(M.trim,archRing(2.6,4.7,.28,.18),x,A,0);P(M.trim,archRing(3.16,4.98,.09,.26),x,A,0);P(M.trim,rb(.42,.8,.4,.08),x,A+4.95,.16)
   // sopra ogni porta un lunotto a raggi, ai lati i serramenti di legno
   const y=A+3.4;for(let k=0;k<=6;k++){const a=k*Math.PI/6;P(M.wood,bx(1.25,.05,.07),x+Math.cos(a)*.65,y+Math.sin(a)*.65,-.22,0,0,a)}P(M.wood,bx(2.6,.14,.14),x,y,-.22);P(M.wood,archRing(2.42,4.62,.09,.12),x,A,-.3)
   if(x)for(const e of [-1,0,1])P(M.wood,bx(.1,3.4,.1),x+e*1.2,A+1.7,-.22)}
  for(const x of [-2.2,2.2,-7.4,7.4])medallion(P,x,A+4.6,.62);for(const x of [-2.2,2.2]){P(M.iron,bx(.05,.5,.05),x,A+3.7,.1);P(M.iron,new T.TorusGeometry(.18,.02,6,14,3.4),x,A+3.72,.26,H);P(M.globe,rb(.26,.42,.26,.05),x,A+3.3,.42);P(M.iron,new T.ConeGeometry(.24,.2,4),x,A+3.62,.42,Math.PI/4);P(M.iron,rb(.3,.05,.3,.01),x,A+3.07,.42)}
  P(M.trim,bx(19,.3,.3),0,8.15,.1);put(E,M.step,bx(19,.3,2.4),0,Y+8.3,11.3)
  // loggia: parete arretrata, tondi, finestre, colonne
  W(M.stone,-9.5,9.5,8.3,15.2,10.5);const L=frame(put,E,0,Y,10.5);for(const x of [-5.4,0,5.4]){window_(L,x,8.6,1.6,2.7,0);L(M.trim,new T.TorusGeometry(.52,.12,10,28),x,13.1,.06);L(M.trim,new T.SphereGeometry(.4,18,8),x,13.1,-.2);medallion(L,x,13.95,.5)}
  for(const x of [-8.6,-3.25,-2.25,2.25,3.25,8.6]){const C=frame(put,E,x,Y,12.05);C(M.trim,bx(1,.4,1),0,8.66,0);C(M.trim,COLONNA(.34,5.9),0,8.86,0);capital(C,0,14.72,.36)}
  for(const x of [-5.75,0,5.75]){const Q=frame(put,E,x,Y,12);Q(M.trim,rb(3.4,.26,1.5,.06),0,8.05,.7);for(const e of [-1,1]){Q(M.trim,rb(.3,.9,1,.12),e*1.2,7.5,.5);Q(M.trim,rb(.3,.4,.5,.1),e*1.2,7,.25)}rail(Q,-1.6,1.6,8.2,1.3);for(const e of [-1,1]){const R=frame(put,E,x+e*1.6,Y,12.65,e*H);rail(R,-.6,.6,8.2,0,1,0)}}
  // trabeazione col nome, cornicione, attico
  P(M.trim,bx(19,.34,.6),0,14.95,0);P(M.stone,stretch(bx(19,1.9,.4),3,.6),0,16,0);const nome=lettering(['CASINÒ MUNICIPALE'],2048,192,'600 168px '+SERIF,14),tm=std(0x6b4b2e,.45,.35,{map:nome,alphaTest:.5});B.relief(E,tm,tm,9.6,.9,0,Y+15.98,12.21,0,.07,5);for(const s of [-1,1])medallion(P,s*6.9,15.98,.72)
  const C=frame(put,E,0,Y,12.2);cornice(C,19,17.6);C(M.trim,bx(19,.9,.3),0,18.3,-.2);C(M.trim,rb(19.1,.13,.46,.03),0,18.8,-.2);for(let k=0;k<5;k++)C(M.trim,rb(.7,1.2,.4,.04),(k-2)*4.2,18.4,-.16)
 }
 // ---- torri: fusto con la vetrata stretta, fregi, loggia accesa, tetto a padiglione in cotto ----
 for(const s of [-1,1]){
  const x=s*11.65,z=10.7,w=4.4,P=frame(put,E,x,Y,z);P(M.stone,tiled(w,18,w,[6,3]),0,9,0)
  for(const a of [0,H,-H]){const Q=frame(put,E,x+Math.sin(a)*w/2,Y,z+Math.cos(a)*w/2,a);if(a&&a!==s*H){cornice(Q,w,17.8,{e:.9});continue}
   for(const e of [-1,1]){Q(M.trim,bx(.62,14.8,.14),e*(w/2-.34),A+7.6,.07);capital(Q,e*(w/2-.34),16.5,.22);for(let k=0;k<7;k++)Q(M.trim,rb(.26,.5,.1,.05),e*1.12,10.2+k*.72,.05,0,0,k%2*.6-.3)}
   if(!a){Q(M.trim,bx(1.14,10.6,.16),0,A+6.4,.06);Q(M.strip,pl(.78,10.2),0,A+6.4,.15);for(let k=0;k<9;k++)Q(M.iron,bx(.8,.05,.05),0,A+1.9+k*1.12,.16)}medallion(Q,0,16.6,.86);medallion(Q,0,14.6,.5);Q(M.trim,bx(w+.2,.3,.3),0,15.5,.12);cornice(Q,w,17.8,{e:.9})}
  // piano della loggia
  P(M.stone,tiled(3.9,1.2,3.9,[6,3]),0,18.7,0);const y=19.2,h=5,q=3.6;for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]])P(M.stone,tiled(.9,h,.9,[6,3]),a*(q/2-.45),y+h/2,b*(q/2-.45));P(M.loggia,bx(q-.5,.1,q-.5),0,y+h-.5,0);P(M.loggia,bx(1.1,h-.6,1.1),0,y+h/2,0)
  for(let k=0;k<4;k++){const a=k*H,Q=frame(put,E,x+Math.sin(a)*q/2,Y,z+Math.cos(a)*q/2,a),sh=new T.Shape(V2([[-q/2,3.1],[q/2,3.1],[q/2,h],[-q/2,h]])),R=.9;{const f=new T.Shape();f.moveTo(-q/2+.4,3.1);f.lineTo(-R,3.1);f.absarc(0,3.1,R,Math.PI,0,true);f.lineTo(q/2-.4,3.1);f.lineTo(q/2-.4,h);f.lineTo(-q/2+.4,h);f.closePath();const g=new T.ExtrudeGeometry(f,{depth:.4,bevelEnabled:false,curveSegments:14});g.attributes.uv.array.forEach((n,i,A_)=>A_[i]=n/4);Q(M.stone,g,0,y,-.42)}
   Q(M.trim,archRing(1.8,4,.16,.1),0,y,0);medallion(Q,0,y+4.55,.42);Q(M.trim,bx(q+.2,.18,.24),0,y+3.05,.02);Q(M.trim,rb(2.5,.2,.9,.05),0,y-.05,.4);for(const e of [-1,1])Q(M.trim,rb(.22,.5,.6,.08),e*.8,y-.35,.3);rail(Q,-1.15,1.15,y+.05,.72,.86);cornice(Q,q,y+h+.3,{e:.7,bulbs:0,d:.4})}
  // tetto: falde, travetti a vista, colmo, antenna
  {const o=3.55,t=y+h+.55,p=[],u=[],apex=[0,1.75,0];for(let k=0;k<4;k++){const a=k*H+Math.PI/4,b=a+H,q2=o*Math.SQRT2,v=[[Math.sin(a)*q2,0,Math.cos(a)*q2],[Math.sin(b)*q2,0,Math.cos(b)*q2],apex];for(const c of v)p.push(...c);u.push(0,0,3.6,0,1.8,2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.computeVertexNormals();P(M.tile,g,0,t,0);P(M.wood,bx(2*o-.1,.12,2*o-.1),0,t-.06,0);P(M.tile,bx(2*o+.12,.1,2*o+.12),0,t+.02,0)
   for(let k=0;k<4;k++)for(let i=0;i<13;i++){const Q=frame(put,E,x,Y,z,k*H);Q(M.wood,bx(.12,.16,1.5),(i-6)*.54,t-.2,o-.76)}P(M.iron,cy(.025,.04,3.4,8),0,t+3.3,0);P(M.tile,new T.SphereGeometry(.18,12,8),0,t+1.75,0)}
 }
 // ---- basamento, terrazza con balaustra e fiori, insegna al neon ----
 for(const s of [-1,1]){
  const a=7.7,b=42.4,c=s*(a+b)/2,l=b-a,P=frame(put,E,c,Y,20.4);W(M.stone,Math.min(s*a,s*b),Math.max(s*a,s*b),-.05,A,20.4);W(M.stone,9,20.4,-.05,A,s*b,s*H);put(SC,M.step,bx(l,.16,11.6),c,Y+A-.05,14.7);P(M.trim,bx(l+.2,.22,.5),0,A-.02,.05);P(M.trim,bx(l,.5,.16),0,.25,.08)
  rail(P,-l/2,l/2,A+.08,-.06);const S=frame(put,E,s*b,Y,14.7,s*H);rail(S,-5.6,5.6,A+.08,-.06);S(M.trim,bx(11.6,.22,.4),0,A-.02,.05)
  for(let k=0;k<6;k++){const X=(k-2.5)*5.6;P(M.base,pl(2,1.15),X,1.2,.03);for(const e of [-1,1])P(M.trim,bx(.14,1.3,.1),X+e*1.06,1.2,.05);P(M.trim,bx(2.4,.14,.16),X,1.86,.08);P(M.trim,bx(2.4,.12,.2),X,.58,.1);if(k<5){P(M.iron,bx(.1,.3,.14),X+2.8,1.75,.1);P(M.globe,rb(.16,.24,.16,.04),X+2.8,1.6,.24)}}
  bushes(s*13,s*40,A+.35,20.75,1.5,s<0?['rosa','viola','viola','rosso','giallo','rosa']:['viola','rosa','giallo','viola','rosso'],820,.6,s+3);bushes(s*9.5,s*41,A+.6,19.1,1,['verde','viola','verde','rosa'],360,1.6,s+7);bushes(s*10,s*41,.35,21.3,.6,['rosso','bianco','rosa','giallo'],300,.9,s+11)
  put(E,M.soil,bx(l-4,.24,1.3),s*(a+b+2)/2,Y+.1,21.2);put(E,M.trim,bx(l-4,.34,.18),s*(a+b+2)/2,Y+.13,21.9)
 }
 {const ne=tex(4096,384,c=>{c.font='700 330px Cinzel,"Trajan Pro",Georgia,"Times New Roman",serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.letterSpacing='16px';c.strokeStyle='#fff';c.fillStyle='#fff';c.lineWidth=26;c.strokeText('CASINO SANREMO',2056,204);c.fillText('CASINO SANREMO',2056,204)}),na=tex(4096,384,c=>{c.fillStyle='#c00804';c.fillRect(0,0,4096,384);c.font='700 330px Cinzel,"Trajan Pro",Georgia,"Times New Roman",serif';c.textAlign='center';c.textBaseline='middle';c.letterSpacing='16px';c.lineJoin='round';c.strokeStyle='#ff2a18';c.lineWidth=6;c.strokeText('CASINO SANREMO',2056,204);c.fillStyle='#f01008';c.fillText('CASINO SANREMO',2056,204)})
  const o={alphaMap:ne,alphaTest:.5,side:T.DoubleSide};B.relief(E,lit(std(0xffffff,.35,0,{map:na,emissive:0xffffff,emissiveMap:na,...o}),.3,1.7),std(0x7c120e,.5,.1,o),17.6,1.65,-18.4,Y+A+1.95,20.5,0,.24,9);for(let k=0;k<8;k++)put(E,M.iron,bx(.06,1.1,.06),-26+k*2.2,Y+A+1.2,20.42);for(const y of [1.35,2.5])put(E,M.iron,bx(17.2,.05,.05),-18.4,Y+A+y,20.4)}
 // ---- scalone: gradini, guide rosse, corrimano in ottone, fianchi con le urne ----
 {
  const N=16,[z0,z1,hw]=FUORI,run=(z0-z1)/N,rise=TERRA/N;for(let k=0;k<N;k++){const z=z0-run*(k+.5),y=rise*(k+1);put(SC,M.step,bx(hw*2+.3,rise,run+.04),0,Y+y-rise/2,z);put(SC,M.trim,bx(hw*2+.3,.03,.05),0,Y+y-.01,z+run/2+.015);for(const s of [-1,1]){put(SC,M.red,bx(3.1,.022,run+.03),s*4.55,Y+y+.008,z);put(SC,M.red,bx(3.1,rise+.02,.022),s*4.55,Y+y-rise/2+.01,z+run/2+.02);put(SC,M.brass,cy(.012,.012,3.2,6),s*4.55,Y+y-rise+.03,z+run/2+.045,0,0,H)}}
  put(SC,M.step,bx(hw*2+.4,.3,8.7),0,Y+TERRA-.15,16.15);for(const s of [-1,1])put(SC,M.red,bx(2.4,.02,8),s*4.4,Y+TERRA+.006,16.2);put(SC,M.red,bx(2.4,.02,8),0,Y+TERRA+.006,16.2)
  const L=Math.hypot(z0-z1,TERRA),a=Math.atan2(TERRA,z0-z1);for(const s of [-1,1]){for(const h of [.95,.55])put(SC,M.brass,cy(h>.9?.045:.022,h>.9?.045:.022,L,12),s*2.22,Y+TERRA/2+h,(z0+z1)/2,0,H+a);for(let k=0;k<=8;k++)put(SC,M.brass,cy(.022,.022,.95,10),s*2.22,Y+TERRA*k/8+.48,z0-(z0-z1)*k/8);for(const [y,z] of [[0,z0+.1],[TERRA,z1-.1]]){put(SC,M.brass,cy(.06,.075,1.1,14),s*2.22,Y+y+.55,z);put(SC,M.brass,new T.SphereGeometry(.1,14,10),s*2.22,Y+y+1.17,z)}
   // fianco: profilo che scende a voluta
   const f=new T.Shape(V2([[z1-.6,-.05],[27.5,-.05],[27.5,1.05],[26.6,1.1]]));f.bezierCurveTo(24.6,1.25,23.4,2.6,21.6,3.15);f.lineTo(z1-.6,3.35);f.closePath();const g=new T.ExtrudeGeometry(f,{depth:.6,bevelSize:.05,bevelThickness:.05,bevelSegments:2,curveSegments:14});g.attributes.uv.array.forEach((n,i,A_)=>A_[i]=n/4);g.rotateY(-H);put(SC,M.stone,g,s*7.36+.3,Y,0);put(SC,M.trim,bx(.95,1.5,.95),s*7.36,Y+.7,27.9);put(SC,M.trim,rb(1.1,.16,1.1,.03),s*7.36,Y+1.5,27.9);urn(s*7.36,1.58,27.9,1.15,s<0?'rosso':'rosa')}
 }
 for(const [x,z] of FIORIERE.slice(2))urn(x,.0,z,1.5,'viola')
 // ---- lampioni a tre globi ----
 const lamp=(x,y,z,k=1)=>{const P=frame(put,E,x,Y+y,z);const g=new T.LatheGeometry(V2([[.26,0],[.26,.12],[.18,.2],[.2,.42],[.1,.6],[.075,1],[.06,2.9],[.09,3],[.05,3.08],[.045,3.6]]),14);g.scale(k,k,k);P(M.iron,g);for(const s of [-1,1]){const t=new T.TorusGeometry(.3*k,.028*k,8,16,Math.PI);P(M.iron,t,s*.3*k,3.02*k,0,0,0,Math.PI);P(M.iron,cy(.09*k,.05*k,.1*k,12),s*.6*k,3.06*k,0);P(M.globe,new T.SphereGeometry(.21*k,18,12),s*.6*k,3.29*k,0)}P(M.iron,cy(.09*k,.05*k,.1*k,12),0,3.62*k,0);P(M.globe,new T.SphereGeometry(.23*k,18,12),0,3.86*k,0)}
 for(const [x,z] of LAMPIONI)lamp(x,0,z,1.06);for(const x of [-36.8,-25.6,25.6,36.8])lamp(x,A+.98,20.34,.5);for(const x of [-9.6,9.6])lamp(x,A+.98,20.34,.62)
 // ---- viale di porfido, marciapiedi, aiuole, erba ----
 {
  const over=n=>({polygonOffset:true,polygonOffsetFactor:-n,polygonOffsetUnits:-2*n}),q=(m,x0,x1,z0,z1,y,per)=>{const g=pl(x1-x0,z1-z0).rotateX(-H),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<4;i++)u.setXY(i,(p.getX(i)+(x0+x1)/2)/per,(p.getZ(i)+(z0+z1)/2)/per);put(G,m,g,(x0+x1)/2,y,(z0+z1)/2)}
  const por=std(0xffffff,.42,.02,{map:porfido(),...over(2)}),cot=std(0xb3a39b,.7,0,{map:pavers(),...over(1)}),erba=std(0xffffff,1,0,{map:loadT(grassUrl,1,1),...over(1)}),curb=std(0xb3aca0,.8)
  q(cot,-44.4,44.4,20.4,44.4,.272,2);q(erba,-44.4,44.4,-44.4,-21,.272,4);for(const s of [-1,1])q(erba,Math.min(s*42.3,s*44.4),Math.max(s*42.3,s*44.4),-21,20.4,.272,4)
  // il viale entra da un passo, passa davanti allo scalone ed esce dall'altro
  {const o=new T.Shape();o.moveTo(-26,-50);o.lineTo(-10,-50);o.bezierCurveTo(-10,-44,-9.6,-42.6,-6,-42.6);o.lineTo(6,-42.6);o.bezierCurveTo(9.6,-42.6,10,-44,10,-50);o.lineTo(26,-50);o.bezierCurveTo(26,-38,22,-27.4,8,-27.2);o.lineTo(-8,-27.2);o.bezierCurveTo(-22,-27.4,-26,-38,-26,-50);const g=new T.ShapeGeometry(o,24);g.attributes.uv.array.forEach((n,i,a)=>a[i]=n/3);g.rotateX(-H);const p=g.attributes.position;put(G,por,g,0,.274,0)
   const edge=(P)=>{for(let i=1;i<P.length;i++){const [a,b]=P[i-1],[c,d]=P[i],l=Math.hypot(c-a,d-b);put(G,curb,bx(l+.02,.1,.24),(a+c)/2,.3,(b+d)/2,-Math.atan2(d-b,c-a))}};const pts=o.getPoints(20).map(v=>[v.x,-v.y]).filter(([,z])=>z<44.3);const i0=pts.findIndex(([x,z],i)=>i&&x<11&&x>-11&&z<43.5);edge(pts.filter(([x,z])=>z<42&&!(Math.abs(x)<9&&z>36)))}
  for(const [x,z,a,b] of GIARDINI){const s=new T.Shape();s.absellipse(0,0,a,b,0,Math.PI*2,false,0);const g=new T.ExtrudeGeometry(s,{depth:.06,bevelEnabled:false,curveSegments:40});g.rotateX(-H);g.attributes.uv.array.forEach((n,i,A_)=>A_[i]=n/4);put(G,erba,g,x,.27,z);for(let i=0;i<44;i++){const t=(i+.5)/44*6.2832,l=Math.hypot(a*Math.sin(t),b*Math.cos(t))*.1428+.03;put(G,curb,bx(l,.2,.22),x+Math.cos(t)*a,.33,z+Math.sin(t)*b,-Math.atan2(b*Math.cos(t),-a*Math.sin(t)))}
   const r=dice(Math.round(x*9+400)),n=a*b*3.4|0;for(let i=0;i<n;i++){const t=r()*6.28,e=.45+.5*Math.sqrt(r()),k=.4+r()*.4;put(E,F[['verde','rosso','bianco','viola','giallo','rosa'][Math.floor(r()*6)]],pl(k,k),x+Math.cos(t)*a*e*.94,.42+r()*.16,z+Math.sin(t)*b*e*.94,r()*6.28,(r()-.5)*1.3,r()*6)}}
 }
 return {B,M,F}
}
const bandiere={it:c=>['#0b8a43','#f4f2ec','#cf2233'].forEach((k,i)=>{c.fillStyle=k;c.fillRect(i*128,0,128,256)}),eu:c=>{c.fillStyle='#143a9b';c.fillRect(0,0,384,256);c.fillStyle='#ffd21c';for(let i=0;i<12;i++){const a=i*Math.PI/6,x=192+Math.sin(a)*74,y=128-Math.cos(a)*74;c.beginPath();for(let k=0;k<10;k++){const q=k%2?5:13,b=k*Math.PI/5;c.lineTo(x+Math.sin(b)*q,y-Math.cos(b)*q)}c.fill()}},citta:c=>{c.fillStyle='#f3f1ea';c.fillRect(0,0,384,256);c.fillStyle='#b81f2c';c.beginPath();c.moveTo(140,60);c.lineTo(244,60);c.lineTo(244,140);c.quadraticCurveTo(240,190,192,206);c.quadraticCurveTo(144,190,140,140);c.fill();c.fillStyle='#d8a93a';c.beginPath();c.arc(192,120,26,0,7);c.fill()},blu:c=>{c.fillStyle='#173a86';c.fillRect(0,0,384,256);c.strokeStyle='#e0b84a';c.lineWidth=9;c.strokeRect(16,16,352,224);c.fillStyle='#e0b84a';c.beginPath();for(let k=0;k<16;k++){const q=k%2?26:64,a=k*Math.PI/8;c.lineTo(192+Math.sin(a)*q,128-Math.cos(a)*q)}c.fill()}}
/** bandiera che sventola: attaccata a sinistra */
const flags={};function flag(kind){const m=flags[kind]??=(()=>{const q=std(0xffffff,.85,0,{map:tex(384,256,bandiere[kind]),side:T.DoubleSide});q.customProgramCacheKey=()=>'bandiera';q.onBeforeCompile=s=>{s.uniforms.rrT=clock;s.uniforms.rrF=forza;s.vertexShader='uniform float rrT,rrF;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{float k=uv.x,f=smoothstep(.04,.55,rrF),w=rrT*4.2+modelMatrix[3].x*1.7+modelMatrix[3].z;transformed.z+=sin(w-k*5.2)*(.05+.15*f)*k;transformed.y-=k*k*(.95-.68*f)-sin(w*.7-k*3.)*.05*k*f;transformed.x-=k*k*(.62-.54*f);}')};return q})();const g=new T.PlaneGeometry(1.7,1.1,14,4);g.translate(.85,0,0);const o=new T.Mesh(g,m);o.castShadow=true;return o}
/** Mette in scena il casinò: palazzo, giardino, sala, auto e persone. Restituisce il passo da fare a ogni immagine */
export function sanremoIn(open,dry,renderer){
 const p=CASINO,k=build(),Z={},add=(n,to)=>{const g=Z[n]=new T.Group();g.position.set(p.u,0,p.z);g.rotation.y=-p.dir*H;to.add(g);return g}
 add(E,open);add(SC,dry);add(G,dry);add('auto',dry);add('sala',dry);add('bandiere',dry)
 for(const [z,o] of k.B.close()){if(z===G)o.castShadow=false;if(o.material.alphaTest)o.userData.noAO=true;Z[z].add(o)}
 for(const [x,s,kind] of [[-5.75,-1,'it'],[0,-1,'it'],[5.75,-1,'eu']]){const g=new T.Group(),a=new T.Mesh(cy(.025,.03,2.6,8),k.M.brass),f=flag(kind);a.position.y=1.3;f.position.set(0,2,0);f.rotation.z=-.55;g.add(a,f);g.position.set(x,Y+9,13.35);g.rotation.set(.62,0,-.18,'YXZ');Z.bandiere.add(g)}
 for(const [x,kind] of [[-24.8,'blu'],[-20,'it'],[-15.4,'eu'],[-11.6,'citta']]){const a=new T.Mesh(cy(.035,.055,7.4,10),k.M.trim),f=flag(kind),b=new T.Mesh(new T.SphereGeometry(.08,12,8),k.M.brass);a.position.set(x,Y+TERRA+3.7,19.6);b.position.set(x,Y+TERRA+7.45,19.6);f.position.set(x+.04,Y+TERRA+6.7,19.6);a.castShadow=true;Z.bandiere.add(a,b,f)}
 const sala=salaIn(Z.sala);indoorAll(Z.sala,indoorEnv(renderer),.75,.22)
 for(const [kind,color,x,z,g] of VETTURE){const c=shopCar(kind,color);Z.auto.add(c.root);c.ready.then(()=>{Z.auto.remove(c.root);still(c,true);c.root.position.set(x,.275,z);c.root.rotation.y=g*Math.PI/180;Z.auto.add(c.root)})}
 // chi aspetta fuori: portieri sulla terrazza, ospiti e parcheggiatore sul viale
 const folk=[['security_male_01',-2,13,180],['business_male_05',2,13.1,180],['female_party_01',-14.4,24.8,60],['business_male_04',-13.4,25.6,250],['business_male_06',24.4,27.6,120],['female_party_02',5,17.6,30],['business_male_03',5.9,18.1,240]].map(([kind,x,z,g])=>{const h=resident(kind),[X,Q]=place(p,x,z);dry.add(h.root);return {h,x:X,z:Q,a:Math.PI/2+g*Math.PI/180}})
 let was=-1
 return (sim,t,dt=0,eye)=>{
  const cam=eye?.position,n=Math.min(1,Math.max(0,cityGlow.value/1.2)),x=cam?.x??sim?.x??1e4,z=cam?.z??sim?.z??0,d=Math.hypot(p.u-x,p.z-z);time.value=t%1e4;wash.value=n
  if(Math.abs(n-was)>.004){was=n;k.B.glow(n);sala.glow(n)}
  Z[E].visible=d<1100;Z[SC].visible=d<700;const near=d<260;Z[G].visible=Z.bandiere.visible=near;Z.auto.visible=d<170;Z.sala.visible=d<120;for(const q of folk){q.h.root.visible=d<120;if(d<80)q.h.pose(q.x,q.z,q.a+Math.sin(t*.3+q.x)*.12,0,0,dt)}
  if(d<120)sala.tick(t,dt,n,sim)
 }
}
