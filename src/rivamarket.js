// RIVA MARKET visto da fuori: vetrata lunga, portale di legno, pensilina con la scritta accesa, pannelli grigi, parcheggio coi carrelli. Misure in mercato.js.
import {ferma} from './lussi.js'
import * as T from 'three'
import {foto} from './superfici.js'
import {place} from './distributori.js'
import {cityGlow} from './light.js'
import {indoorEnv,indoorAll} from './chiuso.js'
import {shopCar} from './shopcar.js'
import {std,tex,rb,bx,cy,pl,tiled,yard,dice,grit,pane,lettering,specchio,still} from './cantiere.js'
import {M as F,MERCATO,AIUOLE,CIUFFI,FILE,PASSO,STALLI,SOSTE,RICOVERO,COLONNE,TOTEM} from './mercato.js'
import {graminacee} from './graminacee.js'
import {Y,H,SANS,qui,scatole,riga,alone} from './locali.js'
import {salaMercato,serie} from './salamercato.js'
import {doghe} from './salafit.js'
import * as SC from './scaffali.js'
import cementoUrl from './assets/astra/cemento.jpg'
import erbaUrl from './assets/land/erba_d.jpg'
import mattoniUrl from './assets/astra/mattoni.jpg'
const E='esterno',IN='interno',GR='terra',PI=Math.PI,FI=F.fondo
/** pannelli metallici a doghe strette verticali */
const pannelli=()=>tex(512,512,(c,W)=>{for(let x=0;x<W;x++){const u=x%64,v=u<3?.5:u<6?.78:u>60?.9:1+.04*Math.sin(u/64*PI);const q=Math.round(214*v);c.fillStyle='rgb('+q+','+q+','+(q+2)+')';c.fillRect(x,0,1,W)}const r=dice(3);for(let i=0;i<60;i++){const x=r()*W,g=c.createLinearGradient(0,0,0,W);g.addColorStop(0,'rgba(40,40,44,'+r()*.07+')');g.addColorStop(1,'rgba(40,40,44,0)');c.fillStyle=g;c.fillRect(x,0,8+r()*30,W)}c.fillStyle='rgba(20,20,22,.35)';c.fillRect(0,0,W,3)},1)
/** foglia del marchio */
const foglia=(c,x,y,k,col)=>{c.save();c.translate(x,y);c.scale(k,k);c.fillStyle=col;c.beginPath();c.moveTo(-60,50);c.bezierCurveTo(-80,-40,0,-90,90,-80);c.bezierCurveTo(90,10,40,80,-40,62);c.closePath();c.fill();c.strokeStyle='rgba(20,30,20,.55)';c.lineWidth=7;c.beginPath();c.moveTo(-84,86);c.quadraticCurveTo(-30,20,62,-54);c.stroke();c.restore()}
function build(){
 const B=yard(),{put,lit}=B,e=(m,g,x,y,z,...q)=>put(E,m,g,x,Y+y,z,...q),X=scatole(e)
 const G={pann:std(0x4a4f54,.55,.25,{map:pannelli()}),chiaro:std(0xd9d6ce,.6,.12,{map:pannelli()}),mat:std(0xd8cfc6,.88,0,{map:foto(mattoniUrl)}),cem:std(0xc9c6bf,.86,0,{map:foto(cementoUrl)}),legno:std(0xf2dcc4,.62,0,{map:doghe('#a8794f',9)}),nero:std(0x1c1e21,.46,.45),grigio:std(0x868b8f,.5,.35),acciaio:std(0xb4b8bb,.3,.9),bianco:std(0xeeeeea,.5),scuro:std(0x25272a,.7,.1),gomma:std(0x121314,.9),glass:pane(0xaab4b0,.1),poli:pane(0xc4d2d4,.16),luce:lit(std(0xffffff,.4,0,{emissive:0xffe2b4}),.6,2.6),fredda:lit(std(0xffffff,.4,0,{emissive:0xf2f6ff}),.35,2.4),rosso:std(0xb3201c,.4,.1),oro:std(0xd9a52c,.5),blu:std(0x2a5ca0,.5),verdino:std(0x4f8a3a,.5)}
 // ---- vetrata: montanti neri, traversa, zoccolo di mattoni ----
 const vetri=(x0,x1)=>{const n=Math.round((x1-x0)/2.05),h=3.5;X(G.mat,x0,x1,0,.34,3.86,4.12,[1.2,1.2]);X(G.nero,x0,x1,.34,.42,3.84,4.16);e(G.glass,pl(x1-x0,h-.42),(x0+x1)/2,(h+.42)/2,4);for(let k=0;k<=n;k++)X(G.nero,x0+(x1-x0)*k/n-.035,x0+(x1-x0)*k/n+.035,.42,h,3.93,4.1);for(const y of [1.12,h-.04])X(G.nero,x0,x1,y-.035,y+.035,3.93,4.1)}
 const a=F.porta-2.6,b=F.porta+2.6;vetri(-17,a);vetri(b,17)
 X(G.pann,-17.6,17.6,3.5,6.4,3.7,4.12,[2.05,2.9]);X(G.nero,-17.7,17.7,6.4,6.52,3.6,4.24)
 // spigoli di mattoni ai due capi
 for(const s of [-1,1])X(G.mat,s*17.3-.42,s*17.3+.42,0,6.4,3.5,4.5,[1.2,1.2])
 // ---- pensilina con colonne d'acciaio e faretti ----
 X(G.nero,-17.4,17.4,3.5,3.82,4.1,7.5);X(G.legno,-17.3,17.3,3.485,3.5,4.15,7.42,[1.9,.98]);X(G.pann,-17.46,17.46,3.46,3.9,7.44,7.54,[2,2])
 for(const x of COLONNE){e(G.nero,cy(.085,.085,3.5,18),x,1.75,6.9);e(G.nero,cy(.16,.18,.03,20),x,.015,6.9)}for(let x=-15.6;x<16;x+=2.6)for(const z of [5.2,6.7]){e(G.nero,cy(.1,.1,.02,20),x,3.482,z);e(G.luce,cy(.075,.075,.014,18),x,3.474,z)}
 X(G.fredda,-17.4,17.4,3.44,3.46,7.47,7.53)
 // ---- portale d'ingresso di legno, più alto ----
 {const x0=a-.1,x1=b+.1;X(G.legno,x0-.5,x0,0,6.9,3.6,7.9,[1.9,.98]);X(G.legno,x1,x1+.5,0,6.9,3.6,7.9,[1.9,.98]);X(G.legno,x0-.5,x1+.5,5,6.9,7.4,7.9,[1.9,.98]);X(G.legno,x0-.5,x1+.5,3.9,4.1,4.1,7.9,[1.9,.98]);X(G.nero,x0-.56,x1+.56,6.9,7,3.54,7.96);X(G.nero,x0,x1,4.94,5,7.38,7.92);X(G.scuro,x0,x1,4.1,5,4.1,4.16)
  for(let k=0;k<4;k++)e(G.luce,cy(.09,.09,.014,20),F.porta-1.95+k*1.3,3.892,5.9);X(G.fredda,x0+.02,x1-.02,4.92,4.94,7.5,7.8)
  const t=lettering(['INGRESSO'],900,150,'800 112px '+SANS,14,2),fa=lit(std(0xffffff,.45,0,{map:t,alphaTest:.45,emissive:0xffffff,emissiveMap:t}),.15,1.6),la=std(0xc9c9c6,.5,.15,{map:t,alphaTest:.45});B.relief(E,fa,la,2.4,.4,F.porta,Y+4.5,4.2,0,.05,5)
  // vetri fissi, architrave dell'automatismo
  for(const s of [-1,1]){const u=F.porta+s*1.98;e(G.glass,pl(1.2,3.3),u,1.75,4);for(const q of [-.6,.6])X(G.nero,u+q-.035,u+q+.035,0,3.5,3.93,4.08);X(G.nero,u-.6,u+.6,0,.16,3.92,4.1);X(G.nero,u-.6,u+.6,1.02,1.07,3.94,4.08)}e(G.glass,pl(2.7,.62),F.porta,3.14,4);X(G.nero,F.porta-1.36,F.porta+1.36,2.56,2.86,3.82,4.2);e(G.nero,rb(.3,.08,.1,.02),F.porta,2.8,4.24)
  X(G.gomma,F.porta-1.5,F.porta+1.5,-.004,.012,4.3,6.4)}
 // ---- insegna grande ----
 {const t=lettering(['RIVA MARKET'],2100,400,'900 330px '+SANS,8,6),fa=lit(std(0xffffff,.45,0,{map:t,alphaTest:.45,emissive:0xffffff,emissiveMap:t}),.12,1.7),la=std(0xc9c9c6,.5,.15,{map:t,alphaTest:.45});B.relief(E,fa,la,10.4,1.98,6.2,Y+5.05,4.14,0,.16,8)
  const g=tex(256,256,c=>foglia(c,134,122,1.18,'#7ac143')),fg=lit(std(0xffffff,.45,0,{map:g,alphaTest:.4,emissive:0xffffff,emissiveMap:g}),.12,1.4),lg=std(0x4f8a3a,.5,.1,{map:g,alphaTest:.4});B.relief(E,fg,lg,1.9,1.9,-.2,Y+5.05,4.14,0,.16,8)
  const u=lettering(['SUPERMERCATO · APERTO 7 – 22'],1600,110,'700 74px '+SANS,10,1),fu=lit(std(0xffffff,.45,0,{map:u,alphaTest:.45,emissive:0xffe2b4,emissiveMap:u}),.1,1.3);e(fu,pl(6.4,.44),6.2,3.68,7.548)
  const am=tex(256,128,(c,W,Q)=>alone(c,W/2,Q/2,W*.5,'#7f8a8f')),ma=lit(std(0x000000,1,0,{emissive:0xffffff,emissiveMap:am,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),0,.5);e(ma,pl(13,2.8),5.6,5.05,4.13)}
 // manifesti delle offerte dietro ai vetri
 {const r=dice(12),P=[['ORTOFRUTTA','dal campo alla tavola','#3f7a2c',['#c8321e','#e8a81e','#6fae2e']],['PANE CALDO','sfornato ogni ora','#7a4a22',['#d8963f','#e9bd72','#b8742a']],['PESCE FRESCO','dal porto di Sanremo','#1f5470',['#9fc4d4','#d8e8ee','#5f8ea4']],['GASTRONOMIA','pronta da portare via','#8a2a22',['#e8c46a','#c8402c','#f0e0c0']]];P.forEach(([n,q,col,C],k)=>{const t=tex(512,760,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,col);g.addColorStop(1,'#14181a');c.fillStyle=g;c.fillRect(0,0,w,h);for(let i=0;i<46;i++){const x=40+r()*430,y=330+r()*330,R=26+r()*30,s=c.createRadialGradient(x-R*.3,y-R*.35,2,x,y,R);s.addColorStop(0,'#fff8e8');s.addColorStop(.3,C[i%3]);s.addColorStop(1,'rgba(20,14,8,.95)');c.fillStyle=s;c.beginPath();c.ellipse(x,y,k===1?R*1.5:R,k===2?R*.55:R*.95,r()*(k%2?2:.4),0,7);c.fill()}riga(c,n,w/2,110,k===3?58:66,'#fff',460,'center',900);riga(c,q,w/2,182,32,'#ffe9c4',440,'center',600,'italic');c.fillStyle='#fff';c.fillRect(156,h-76,200,46);riga(c,'RIVA MARKET',w/2,h-52,25,'#1c2022',180,'center',900)}),m=lit(std(0xffffff,.5,0,{map:t,emissive:0xffffff,emissiveMap:t}),.05,.42);e(m,pl(1.24,1.84),[-.5,5.65,11.8,15.85][k],2.06,3.9);X(G.bianco,[-.5,5.65,11.8,15.85][k]-.65,[-.5,5.65,11.8,15.85][k]+.65,1.11,3.01,3.86,3.885)})}
 // ---- fianchi, retro, tetto con macchine ----
 for(const s of [-1,1]){const x=s*17.45;X(G.mat,x-.18,x+.18,0,1.1,FI-.3,3.6,[1.2,1.2]);X(G.chiaro,x-.15,x+.15,1.1,6.4,FI-.3,3.6,[2.05,2.9]);X(G.nero,x-.24,x+.24,6.4,6.52,FI-.4,3.7);X(G.nero,x-.2,x+.2,1.08,1.14,FI-.3,3.6)
  for(let z=-19;z<3;z+=5.4){const P=qui(e,s*17.63,3.9,z,s*H);P(G.nero,rb(.2,.3,.14,.02),0,0,.07);P(G.luce,bx(.16,.012,.1),0,-.156,.08)}}
 X(G.mat,-17.6,17.6,0,1.1,FI-.5,FI-.2,[1.2,1.2]);X(G.chiaro,-17.6,17.6,1.1,6.4,FI-.48,FI-.2,[2.05,2.9]);X(G.nero,-17.7,17.7,6.4,6.52,FI-.6,FI-.1);X(G.scuro,-17.4,17.4,6.05,6.12,FI-.2,3.8)
 for(const [x,z,w,d,h] of [[-10,-14,3.6,2.4,1.5],[-3,-14,3.6,2.4,1.5],[6,-15,4.6,2.6,1.7],[12,-6,2.4,2.2,1.2],[-12,-4,2.4,2.2,1.2]]){X(G.grigio,x-w/2,x+w/2,6.2,6.2+h,z-d/2,z+d/2);for(let k=0;k<8;k++)X(G.nero,x-w/2+.12,x+w/2-.12,6.32+k*.13,6.36+k*.13,z+d/2,z+d/2+.02);for(let k=0;k<Math.round(w/1.2);k++){e(G.nero,cy(.48,.48,.08,26),x-w/2+.6+k*1.2,6.24+h,z);e(G.grigio,cy(.1,.1,.1,14),x-w/2+.6+k*1.2,6.26+h,z)}}
 // carico merci dietro: portone, pedane, cassonetti
 {const P=qui(e,10.5,0,FI-.5,PI);P(G.nero,bx(3.5,3.6,.1),0,1.9,.02);for(let k=0;k<9;k++)P(G.grigio,bx(3.2,.36,.05),0,.32+k*.38,.07);for(const s of [-1,1])P(G.gomma,bx(.3,3.4,.4),s*1.8,1.8,.2);P(G.gomma,bx(3.9,.4,.4),0,3.7,.2);const Q=qui(e,2.5,0,FI-.5,PI);Q(G.nero,bx(1.2,2.3,.06),0,1.15,.02);Q(G.grigio,bx(1.08,2.2,.05),0,1.1,.04);Q(G.acciaio,cy(.014,.014,.5,10),.4,1.1,.1)
  for(const [x,m] of [[-6,G.verdino],[-8.2,G.blu],[-10.4,G.scuro]]){const R=qui(e,x,0,FI-1.6);R(m,rb(1.8,1.1,1.05,.06),0,.75,0);R(m,rb(1.86,.1,1.12,.04),0,1.33,0,0,.04);for(const s of [-1,1])for(const q of [-1,1])R(G.gomma,cy(.1,.1,.06,16).rotateZ(H),s*.75,.1,q*.38)}for(let k=0;k<5;k++)X(k%2?G.legno:G.oro,6,7.2,.02+k*.15,.13+k*.15,FI-2.1,FI-1.1)}
 // ---- panchina, cestino, rastrelliera, distributore d'acqua ----
 {const P=qui(e,4.6,0,5);P(G.legno,rb(1.8,.05,.16,.01),0,.45,-.18);P(G.legno,rb(1.8,.05,.16,.01),0,.45,0);P(G.legno,rb(1.8,.05,.16,.01),0,.45,.18);P(G.legno,rb(1.8,.14,.04,.01),0,.72,-.3,0,-.15);for(const s of [-1,1]){P(G.nero,rb(.05,.44,.46,.01),s*.75,.22,0);P(G.nero,rb(.05,.44,.04,.01),s*.75,.62,-.28,0,-.15)}}
 {const P=qui(e,7.2,0,5);P(G.scuro,rb(.5,.86,.5,.03),0,.45,0);P(G.nero,rb(.54,.16,.54,.03),0,.96,0);P(G.gomma,bx(.34,.1,.56),0,.96,0)}
 for(const x of [-1.5,1,3.5]){const P=qui(e,x,0,8.3,H);P(G.acciaio,new T.TorusGeometry(.34,.026,10,24,PI),0,.5,0);for(const s of [-1,1])P(G.acciaio,cy(.026,.026,.5,12),s*.34,.25,0)}
 {const P=qui(e,14.2,0,4.9);P(G.blu,rb(1.1,2.1,.7,.05),0,1.05,0);P(lit(std(0x0c1a24,.4,0,{emissive:0xffffff,emissiveMap:tex(256,384,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1f7ac0');g.addColorStop(1,'#bfe6ff');c.fillStyle=g;c.fillRect(0,0,w,h);riga(c,'ACQUA',w/2,70,62,'#fff',230,'center',900);riga(c,'del sindaco',w/2,118,28,'#eaf8ff',220,'center',600,'italic');c.fillStyle='rgba(255,255,255,.85)';c.beginPath();c.moveTo(128,160);c.bezierCurveTo(190,250,190,320,128,322);c.bezierCurveTo(66,320,66,250,128,160);c.fill()})}),.5,1),pl(.9,1.35),0,1.32,.355);P(G.nero,rb(.5,.36,.1,.02),0,.42,.33)}
 // ---- ricovero dei carrelli: archi d'acciaio e policarbonato ----
 {const R=RICOVERO,P=qui(e,R.x,0,R.z);for(const z of [-R.d/2,0,R.d/2]){for(const s of [-1,1]){P(G.nero,rb(.07,2.1,.07,.01),s*R.w/2,1.05,z);P(G.nero,cy(.1,.1,.02,16),s*R.w/2,.01,z)}P(G.nero,new T.TorusGeometry(R.w/2,.03,8,26,PI).scale(1,.42,1),0,2.1,z)}for(const s of [-1,1]){P(G.poli,pl(R.d-.1,1.5).rotateY(H),s*R.w/2,1.2,0);P(G.nero,bx(.05,.05,R.d),s*R.w/2,.42,0);P(G.nero,bx(.05,.05,R.d),s*R.w/2,1.98,0)}
  const g=new T.CylinderGeometry(R.w/2,R.w/2,R.d,26,1,true,-H,PI).rotateX(-H).scale(1,.42,1);P(G.poli,g,0,2.1,0);const t=tex(256,256,c=>{c.fillStyle='#24603a';c.fillRect(0,0,256,256);c.strokeStyle='#fff';c.fillStyle='#fff';c.lineWidth=13;c.lineJoin='round';c.beginPath();c.moveTo(44,62);c.lineTo(80,62);c.lineTo(112,160);c.lineTo(204,160);c.moveTo(88,86);c.lineTo(216,86);c.lineTo(200,140);c.lineTo(106,140);c.stroke();for(const x of [124,192]){c.beginPath();c.arc(x,190,13,0,7);c.fill()}});P(std(0xffffff,.5,0,{map:t}),pl(.6,.6),0,1.9,R.d/2+.05);P(std(0xffffff,.5,0,{map:t}),pl(.6,.6),0,1.9,-R.d/2-.05,PI)}
 // ---- totem sulla strada ----
 {const P=qui(e,TOTEM[0],0,TOTEM[1],H);P(G.cem,tiled(2.6,.4,.8,[2,2]),0,.2,0);P(G.nero,rb(2.1,5.6,.36,.03),0,3.2,0);P(G.legno,tiled(2.12,1.2,.38,[1.9,.98]),0,1.1,0);const t=tex(512,900,(c,w,h)=>{c.fillStyle='#1d2124';c.fillRect(0,0,w,h);foglia(c,w/2,170,1.15,'#7ac143');riga(c,'RIVA',w/2,360,120,'#fff',440,'center',900);riga(c,'MARKET',w/2,470,104,'#fff',440,'center',900);c.fillStyle='#c0894f';c.fillRect(70,548,w-140,8);riga(c,'7 – 22',w/2,632,90,'#ffe2b4',420,'center',800);riga(c,'Forneria · Macelleria · Pescheria',w/2,730,27,'#d8d4c8',450,'center',600);riga(c,'PARCHEGGIO GRATUITO',w/2,800,32,'#7ac143',450,'center',800)}),m=lit(std(0x101010,.45,0,{emissive:0xffffff,emissiveMap:t}),.45,1.35);for(const s of [0,1])P(m,pl(1.96,3.45),0,4.1,s?-.184:.184,s*PI)}
 // ---- lampioni ----
 for(const [x,z] of MERCATO.lamps){e(G.cem,cy(.32,.34,.8,20),x,.4,z);X(G.nero,x-.07,x+.07,.8,7.6,z-.07,z+.07);const s=x<0?1:-1,q=Math.abs(x)>36?s:0;for(const [u] of q?[[q]]:[[1],[-1]]){X(G.nero,x+Math.min(0,u*.5),x+Math.max(0,u*.5),7.45,7.53,z-.04,z+.04);X(G.nero,x+u*.85-.42,x+u*.85+.42,7.42,7.54,z-.2,z+.2);X(G.luce,x+u*.85-.34,x+u*.85+.34,7.4,7.42,z-.15,z+.15)}}
 // ---- terreno: asfalto, strisce, marciapiede, aiuole ----
 {const over=n=>({polygonOffset:true,polygonOffsetFactor:-n,polygonOffsetUnits:-2*n}),g0=(m,g,x,y,z,...q)=>put(GR,m,g,x,y,z,...q),q=(m,x0,x1,z0,z1,y,per=1)=>{const g=pl(x1-x0,z1-z0).rotateX(-H),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<4;i++)u.setXY(i,(p.getX(i)+(x0+x1)/2)/per,(p.getZ(i)+(z0+z1)/2)/per);g0(m,g,(x0+x1)/2,y,(z0+z1)/2)}
  const asf=std(0xffffff,.93,0,{map:tex(1024,1024,(c,W,Q)=>{const r=dice(41);c.fillStyle='#48484b';c.fillRect(0,0,W,Q);for(let i=0;i<46;i++){const x=r()*W,y=r()*Q,R=40+r()*190,g=c.createRadialGradient(x,y,0,x,y,R),k=r()<.55?'18,18,20,':'108,106,102,';g.addColorStop(0,'rgba('+k+(.06+r()*.14)+')');g.addColorStop(1,'rgba('+k+'0)');c.fillStyle=g;for(const u of [-W,0,W])for(const v of [-Q,0,Q])c.fillRect(x-R+u,y-R+v,2*R,2*R)}grit(c,W,Q,120000,.24,2);for(let n=0;n<12;n++){let x=r()*W,y=r()*Q,a=r()*7;c.strokeStyle='rgba(14,14,15,.55)';c.lineWidth=1.4+r();c.beginPath();c.moveTo(x,y);for(let i=0;i<26;i++){a+=(r()-.5)*.8;x+=Math.cos(a)*16;y+=Math.sin(a)*16;c.lineTo(x,y)}c.stroke()}},1),...over(1)}),mar=std(0xd2cfc8,.9,0,{map:foto(cementoUrl),...over(2)}),giunto=std(0x77736b,1,0,over(3)),bi=std(0xdcdad4,.8,0,over(3)),gi=std(0xd8b03a,.8,0,over(3)),ve=std(0x3f8a5a,.85,0,over(2)),prato=std(0x6a9c46,1,0,{map:foto(erbaUrl),...over(3)}),cord=std(0xbdbab2,.9,0,{map:foto(cementoUrl)})
  for(const [a,b,c,d] of [[-44.4,44.4,9.2,44.4],[-44.4,-20.4,-44.4,9.2],[20.4,44.4,-44.4,9.2],[-20.4,20.4,-44.4,-23.4]])q(asf,a,b,c,d,.27,6);let x=-44.4;for(const [a,b] of [...MERCATO.gates,[44.4,44.4]]){if(a>x)q(mar,x,a,44.4,50.02,.279,4);x=b}for(const [a,b] of MERCATO.gates)q(asf,a,b,44.2,49.98,.235,6)
  q(mar,-20.4,20.4,3.9,9.2,.276,4);q(mar,-20.4,-17.6,-23.4,3.9,.276,4);q(mar,17.6,20.4,-23.4,3.9,.276,4);for(let u=-19.2;u<20;u+=2.4)q(giunto,u-.012,u+.012,4.2,9.2,.279);for(const z of [6.6])q(giunto,-20.4,20.4,z-.012,z+.012,.279)
  const co=(x0,x1,z0,z1)=>put(GR,cord,tiled(x1-x0,.05,z1-z0,[2,2]),(x0+x1)/2,.285,(z0+z1)/2);co(-20.5,-13,9.1,9.3);co(-5,20.5,9.1,9.3);for(const s of [-1,1])co(s*20.4-.1,s*20.4+.1,-23.4,9.2)
  // passaggio pedonale rialzato davanti all'ingresso e corsia verde
  for(let k=0;k<9;k++)q(bi,-12.8+k*.88,-12.36+k*.88,9.8,15.4,.282);q(ve,-10.6,-7.4,16,34.6,.281);for(const s of [-10.6,-7.4])q(bi,s-.05,s+.05,16,34.6,.283)
  const stal=(z0,z1,L,x0,ferma)=>{for(let k=0;k<=L.length;k++){const u=x0+k*PASSO;if(u>-10.8&&u<-7.2)continue;q(bi,u-.055,u+.055,z0,z1,.282)}for(const u of L)if(u<-11||u>-7)put(GR,cord,rb(1.75,.14,.17,.04),u,.34,ferma)}
  stal(16.6,21.8,STALLI.davanti,FILE.davanti[0],16.95);stal(31.6,36.8,STALLI.mezzo,FILE.mezzo[0],36.4)
  {const t=tex(256,256,c=>{c.strokeStyle='#fff';c.fillStyle='#fff';c.lineWidth=17;c.lineCap='round';c.beginPath();c.arc(112,40,19,0,7);c.fill();c.beginPath();c.moveTo(112,70);c.lineTo(116,132);c.lineTo(172,132);c.lineTo(196,196);c.lineTo(216,190);c.moveTo(114,98);c.lineTo(160,98);c.stroke();c.beginPath();c.arc(112,166,56,-.35,3.9);c.stroke()}),m=std(0xf0eee6,.8,0,{map:t,alphaTest:.5,...over(4)}),bl=std(0x2a5ca0,.85,0,over(2));for(const n of [0,1]){q(bl,STALLI.davanti[n]-1.3,STALLI.davanti[n]+1.3,16.7,21.8,.2815);g0(m,pl(1.6,1.6).rotateX(-H),STALLI.davanti[n],.284,19.6)}}
  {const t=tex(256,512,c=>{c.fillStyle='#fff';c.beginPath();c.moveTo(128,20);c.lineTo(236,210);c.lineTo(160,190);c.lineTo(160,492);c.lineTo(96,492);c.lineTo(96,190);c.lineTo(20,210);c.fill()}),m=std(0xe2e0d8,.8,0,{map:t,alphaTest:.5,...over(4)});for(const [a,b,g] of [[-29.4,36,0],[-24.6,38,PI],[22.6,38,0],[27.4,36,PI],[-14,25.2,-H],[12,28.2,H],[30,-4,PI],[-30,-4,0]])g0(m,pl(1.1,2.7).rotateX(-H).rotateY(g),a,.284,b)}
  for(let k=0;k<7;k++)q(gi,8.2+k*.7,8.4+k*.7,-29.6,-24.4,.282);for(const z of [-29.6,-24.4])q(gi,8,13,z-.06,z+.06,.282)
  {const t=tex(256,256,(c,W)=>{const r=dice(5);c.fillStyle='#2a1a11';c.fillRect(0,0,W,W);for(let i=0;i<2600;i++){const k=.5+r()*.9;c.save();c.translate(r()*W,r()*W);c.rotate(r()*7);c.fillStyle='rgb('+(84*k|0)+','+(50*k|0)+','+(32*k|0)+')';c.fillRect(-6,-2,8+r()*10,2+r()*3);c.restore()}},1),pac=std(0xffffff,1,0,{map:t});AIUOLE.forEach(([a,b,w,d],n)=>{for(const s of [-1,1]){e(cord,rb(w,.22,.2,.05),a,.09,b+s*(d/2-.1));e(cord,rb(.2,.22,d,.05),a+s*(w/2-.1),.09,b)}e(n>3?prato:pac,tiled(w-.36,.06,d-.36,[1.6,1.6]),a,.12,b)})}
 }
 return {B,G}
}
/** Mette in scena il supermercato: open = parti che prendono la neve, dry = parti al coperto. Restituisce il passo da fare a ogni immagine */
export function mercatoIn(open,dry,renderer){
 const p=MERCATO,{B,G}=build(),S=salaMercato(B,G),Z={},add=(n,to)=>{const g=Z[n]=new T.Group();g.name='mercato-'+n;g.position.set(p.u,0,p.z);g.rotation.y=-p.dir*H;to.add(g);return g}
 add(E,open);for(const n of [IN,'merce',GR,'porte','buio','auto','ricovero'])add(n,dry)
 for(const [z,o] of B.close(1)){if(o.material.transparent)o.userData.noAO=true;if(z!==E)o.castShadow=false;Z[z].add(o)}
 for(const o of S.merce)Z.merce.add(o);for(const o of S.pavimenti){o.receiveShadow=true;Z[IN].add(o);specchio.floors.push(o)}
 const vive=new T.Group();vive.name='mercato-clienti';dry.add(vive)
 const env=indoorEnv(renderer);for(const n of [IN,'merce'])indoorAll(Z[n],env,.85,.3)
 Z[E].add(graminacee(CIUFFI,.15))
 const R=RICOVERO,MC=SC.materiali();for(const o of serie('carrello',SC.carrello,[...Array(12)].map((_,k)=>[R.x+(k%2?.6:-.6),R.z+2.3-(k>>1)*.3,PI]),MC))Z.ricovero.add(o)
 // di lontano, dietro ai vetri, una sala dipinta che di sera si accende
 {const t=tex(1024,128,(c,W,Q)=>{const g=c.createLinearGradient(0,0,0,Q);g.addColorStop(0,'#e8e2d4');g.addColorStop(.3,'#b8b0a2');g.addColorStop(1,'#6a645a');c.fillStyle=g;c.fillRect(0,0,W,Q);const r=dice(9);for(let i=0;i<30;i++){c.fillStyle='rgba(255,252,240,.95)';c.fillRect(r()*W,6+r()*18,50+r()*60,3)}for(let i=0;i<240;i++){c.fillStyle=['#c8402c','#e0b040','#4f8a3a','#2a5ca0','#e8e2d0'][i%5];c.fillRect(r()*W,62+r()*46,3+r()*10,5+r()*7)}c.fillStyle='rgba(28,30,32,.75)';for(let i=0;i<26;i++)c.fillRect(r()*W,100,30+r()*30,28)}),m=B.lit(std(0x14100c,.9,0,{emissive:0xffffff,emissiveMap:t}),.1,.85),o=new T.Mesh(pl(34,3.4),m);o.position.set(0,Y+1.75,3.5);Z.buio.add(o)}
 let pronte=false;const auto=()=>{pronte=true;for(const [i,[kind,color,x,z,g]] of SOSTE.entries()){const c=shopCar(kind,color);c.ready.then(()=>{still(c,true);c.root.position.set(x,.275,z);c.root.rotation.y=g*PI/180;Z.auto.add(c.root);ferma('mercato',i,c.root)})}}
 // porta scorrevole a due ante
 const ante=[-1,1].map(s=>{const g=new T.Group(),v=new T.Mesh(pl(1.26,2.46),G.glass);v.userData.noAO=true;g.add(v);for(const [a,b,x,y] of [[.06,2.54,-.64,0],[.06,2.54,.64,0],[1.34,.07,0,1.24],[1.34,.14,0,-1.2]]){const o=new T.Mesh(rb(a,b,.05,.01),G.nero);o.position.set(x,y,0);g.add(o)}g.userData.s=s;Z.porte.add(g);return g})
 const [dx,dz]=place(p,F.porta,4);let gap=0,was=-1
 return (sim,time,dt=0,eye)=>{
  const cam=eye?.position,n=Math.min(1,Math.max(0,cityGlow.value/1.2)),x=cam?.x??sim?.x??1e4,z=cam?.z??sim?.z??0,d=Math.hypot(p.u-x,p.z-z)
  if(Math.abs(n-was)>.004){was=n;B.glow(n)}
  Z[E].visible=d<1100;const near=d<120;Z[IN].visible=Z.porte.visible=near;Z.merce.visible=vive.visible=d<100;Z[GR].visible=d<700;Z.auto.visible=Z.ricovero.visible=d<380;Z.buio.visible=!near&&d<1100;if(d<380&&!pronte)auto();if(!near)return
  S.passo(vive);if(!sim)return
  const w=sim.parked&&Math.hypot(sim.x-dx,sim.z-dz)<3.4?1:0;gap+=(w-gap)*Math.min(1,dt*4);for(const g of ante)g.position.set(F.porta+g.userData.s*(.67+1.22*gap),Y+1.28,3.97+g.userData.s*.0)
 }
}
