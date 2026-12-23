// Riviera Moto: telaio d'acciaio nero e vetro, volumi in mattoni, capriate, soppalco, parete dei caschi, salotto, banco col neon e officina a vista.
// Rifatta sulle immagini in production/officina/foto_moto. Misure e ostacoli in motosalone.js.
import * as T from 'three'
import {cityGlow} from './light.js'
import {forza} from './meteo.js'
import {clock} from './landkit.js'
import {palms} from './palms.js'
import {place,local} from './distributori.js'
import {indoorEnv,indoorAll} from './chiuso.js'
import {rideMesh} from './rideshop.js'
import {quadro} from './sella.js'
import {RIDES} from './rides.js'
import {models} from './town.js'
import {giocata} from './casino.js'
import manifesti from './assets/hf/manifesti.jpg'
import {RIVIERA,PORTA,PEDANA,MOTO_ESPOSTE,MOTO_SCENA,AIUOLE,SCHEDA,mostra} from './motosalone.js'
import {fuso,yard,std,tex,rb,bx,cy,pl,stretch,tiled,ribbon,pane,polished,specchio,lettering,dice,grit,walnut,brushed} from './cantiere.js'
const Y=.28,H=Math.PI/2,D2='esterno',IN='interno',GR='terra',SANS='Montserrat,"Century Gothic","Segoe UI",Arial'
/** mattoni a vista: 2 x 2 m */
const mattoni=(k=1)=>tex(1024,1024,(c,W,Hh)=>{const r=dice(17);c.fillStyle='#8d8378';c.fillRect(0,0,W,Hh);grit(c,W,Hh,20000,.16,3);for(let j=0;j<28;j++)for(let i=-1;i<9;i++){const q=(.72+r()*.5)*k,h=Hh/28,w=W/8,x=(i+(j%2)*.5)*w+3,y=j*h+3;c.fillStyle='rgb('+Math.round(148*q)+','+Math.round((74+r()*16)*q)+','+Math.round((50+r()*14)*q)+')';c.beginPath();c.roundRect(x,y,w-6,h-6,3);c.fill();c.fillStyle='rgba(0,0,0,.2)';c.fillRect(x,y+h-9,w-6,3);if(r()<.12){c.fillStyle='rgba(232,220,204,.2)';c.fillRect(x+r()*30,y,w*.6,h-7)}}grit(c,W,Hh,26000,.14,4)},1)
/** cemento lucidato con giunti ogni 4,8 m */
const cemento=(a='#8f877c')=>tex(1024,1024,(c,W,Hh)=>{const r=dice(23);c.fillStyle=a;c.fillRect(0,0,W,Hh);for(let i=0;i<260;i++){const x=r()*W,y=r()*Hh,R=30+r()*190;for(const [dx,dy] of [[0,0],[W,0],[-W,0],[0,Hh],[0,-Hh]]){const g=c.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,R),t=r()<.5?'255,246,232,':'48,40,32,';g.addColorStop(0,'rgba('+t+(.03+r()*.07)+')');g.addColorStop(1,'rgba('+t+'0)');c.fillStyle=g;c.fillRect(x+dx-R,y+dy-R,R*2,R*2)}}grit(c,W,Hh,30000,.07,3);c.fillStyle='rgba(30,26,22,.55)';c.fillRect(0,0,W,2);c.fillRect(0,0,2,Hh)},1)
/** porfido a listoni: 2,4 x 2,4 m */
const porfido=()=>tex(1024,1024,(c,W,Hh)=>{const r=dice(37);c.fillStyle='#3a3530';c.fillRect(0,0,W,Hh);for(let j=0;j<12;j++){let x=-r()*90;const h=Hh/12;while(x<W){const w=90+r()*130,k=.8+r()*.38;for(const o of [0,W]){c.fillStyle='rgb('+Math.round(122*k)+','+Math.round(110*k)+','+Math.round(100*k)+')';c.beginPath();c.roundRect(x+o+2,j*h+2,w-4,h-4,4);c.fill();if(x>=0)break}x+=w}}grit(c,W,Hh,52000,.15,4)},1)
/** finestre industriali della palazzina: riquadri di ferro nero, qualche luce accesa */
const finestre=night=>tex(1024,1024,(c,W,Hh)=>{const r=dice(61);c.fillStyle=night?'#000':'#141517';c.fillRect(0,0,W,Hh);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const on=r()<.4,x=i*256,y=j*256;for(let a=0;a<4;a++)for(let b=0;b<5;b++){const k=r();c.fillStyle=night?on?'rgb('+(230+k*20|0)+','+(170+k*30|0)+','+(96+k*40|0)+')':'#000':'rgb('+(52+k*26|0)+','+(66+k*28|0)+','+(76+k*30|0)+')';c.fillRect(x+10+a*60,y+8+b*49,53,43)}if(on&&night){c.fillStyle='rgba(40,20,8,.45)';c.fillRect(x+40+r()*80,y+140,50,110)}}},1)
/** cartellini delle moto in pedana: nome, motore, prezzo (4 x 4 in un disegno solo) */
let schede=null
const cartelli=()=>schede??=tex(1024,1440,(c,W,Hh)=>MOTO_ESPOSTE.forEach(([k],i)=>{const m=models.find(m=>m.kind===k),x=i%4*256,y=(i/4|0)*360,n=m.name.split(' ');c.fillStyle='#f3f0e8';c.fillRect(x,y,256,360);c.fillStyle='#b01317';c.fillRect(x,y,256,54);c.fillStyle='#fff';c.textAlign='center';c.font='800 26px '+SANS;c.fillText('RIVIERA MOTO',x+128,y+37,230);c.fillStyle='#17181a';c.font='800 34px '+SANS;c.fillText(n[0]==='Harley-Davidson'?'Harley-D.':n[0],x+128,y+108,236);c.fillText(n.slice(1).join(' '),x+128,y+150,236);c.font='500 22px '+SANS;c.fillStyle='#5c5a55';(SCHEDA[k]||'').split(' · ').concat(Math.round(m.max*3.6)+' km/h').forEach((t,j)=>c.fillText(t,x+128,y+196+j*32,236));c.fillStyle='#b01317';c.font='800 36px '+SANS;c.fillText(m.price.toLocaleString('it-IT')+' CR',x+128,y+328,236)}))
/** disegna un manifesto (0,1,2) su un piano w x h */
const manifesto=(w,h,n)=>{const g=pl(w,h),u=g.attributes.uv,x0=(26+n*504)/1536,x1=(502+n*504)/1536,y0=1-838/864,y1=1-26/864;for(let i=0;i<4;i++)u.setXY(i,x0+(x1-x0)*u.getX(i),y0+(y1-y0)*u.getY(i));return g}
function build(){
 const B=yard(),{put,lit}=B,sheet=brushed(),mat=mattoni(),Lf=new T.TextureLoader().load(manifesti);Lf.colorSpace=T.SRGBColorSpace;Lf.anisotropy=8
 const M={ferro:std(0x17181a,.42,.62),ferro2:std(0x232528,.5,.55),brick:std(0xffffff,.9,0,{map:mat}),cap:std(0x9c9488,.8),glass:pane(0xb6c6ca,.1),tetto:std(0x2b2d30,.8,.2),leaf:std(0x33502a,.9),leaf2:std(0x5d7245,.9),leaf3:std(0x8b927c,.9),fior:std(0xb9a23c,.8),sasso:std(0xe4e1da,.85),soil:std(0x35291f,1),
  spot:lit(std(0xffffff,.4,0,{emissive:0xffd9a0}),.4,2.6),flag:std(0xc9cbcd,.3,.8)}
 const e=(m,g,x,y,z,...q)=>put(D2,m,g,x,Y+y,z,...q),TOP=10.6
 // ---- telaio: colonne, travi, vetrata a tutta altezza, tetto ----
 {
  for(const s of [-1,1]){e(M.ferro,bx(.4,TOP-.3,30.4),s*24.2,TOP/2-.1,-3);for(const z of [12.9]){e(M.ferro,bx(.8,TOP,.18),s*23.7,TOP/2,z+.36);e(M.ferro,bx(.8,TOP,.18),s*23.7,TOP/2,z-.36);e(M.ferro2,bx(.16,TOP,.6),s*23.7,TOP/2,z)}
   // mensole inclinate sotto la trave
   e(M.ferro,bx(2.2,.3,.6),s*22.6,8.85,12.9,0,0,s*.52)}
  e(M.ferro,bx(48.4,1.05,.75),0,TOP-.52,12.95);e(M.ferro2,bx(48.4,.1,.95),0,TOP+.02,12.95);e(M.ferro,bx(47.2,.12,.9),0,9.1,12.95);e(M.ferro,bx(47.2,.12,.9),0,9.62,12.95);e(M.ferro2,bx(47,.4,.3),0,9.36,12.95);for(let x=-21;x<=21;x+=3)e(M.ferro,bx(.08,.42,.7),x,9.36,12.95)
  e(M.tetto,bx(48.6,.3,31),0,TOP-.35,-2.8);for(const s of [-1,1])e(M.ferro,bx(.3,.5,31),s*24.25,TOP-.1,-2.8);e(M.ferro,bx(48.8,.5,.3),0,TOP-.1,-18.2);e(M.ferro,bx(48.4,TOP-.3,.4),0,TOP/2-.1,-18.2)
  // macchine sul tetto
  for(const [x,z] of [[-12,-9],[-8,-9],[9,-12]]){e(M.ferro2,rb(2.6,1.3,1.6,.06),x,TOP+.5,z);e(M.ferro,cy(.55,.55,.06,24),x,TOP+1.18,z)}
  const a=PORTA.x-PORTA.open/2,b=PORTA.x+PORTA.open/2,cols=[-23.3,-19.1,-14.9,-10.7,a,b,-1.3,2.9,7.1,11.3,15.5,19.4,23.3]
  for(let i=1;i<cols.length;i++){const x=(cols[i]+cols[i-1])/2,w=cols[i]-cols[i-1],door=cols[i-1]===a;if(!door)e(M.glass,pl(w,4.3),x,2.3,12);else{e(M.glass,pl(w,1.2),x,3.85,12);e(M.ferro,bx(w,.22,.3),x,3.16,12)}e(M.glass,pl(w,4),x,7,12)}
  for(const x of cols){e(M.ferro,bx(.11,9,.24),x,4.6,12);}e(M.ferro,bx(47,.55,.34),0,4.75,12);e(M.ferro2,bx(47,.08,.6),0,5.05,12);e(M.ferro2,bx(47,.08,.6),0,4.46,12)
  e(M.ferro,bx(a+23.3,.16,.3),(a-23.3)/2,.08,12);e(M.ferro,bx(23.3-b,.16,.3),(23.3+b)/2,.08,12)
 }
 // ---- portale con le lettere rosse ----
 {
  const X=PORTA.x;for(const s of [-1,1]){for(const k of [-.3,.3])e(M.ferro,bx(.78,5.4,.14),X+s*6.2,2.7,15+k);e(M.ferro2,bx(.14,5.4,.5),X+s*6.2,2.7,15);for(const y of [3.55,4.95])e(M.ferro,bx(.5,y>4?.75:.45,3.2),X+s*6.2,y,13.5)}
  for(const [y,h] of [[3.75,.55],[4.98,.8]]){e(M.ferro2,bx(12.6,h,.16),X,y,15);for(const k of [-1,1])e(M.ferro,bx(12.9,.1,.66),X,y+k*h/2,15)}
  e(M.ferro,bx(12.6,.1,3.2),X,5.38,13.5);for(const x of [-4,-1.4,1.4,4])e(M.spot,cy(.09,.09,.03,18),X+x,3.42,14)
  const t=lettering(['RIVIERA MOTO'],2048,256,'900 212px '+SANS,4,6),f=lit(std(0xb5161a,.35,0,{map:t,alphaTest:.5,emissive:0xff2a22,emissiveMap:t}),.35,1.9),s=std(0x3a1010,.4,.4,{map:t,alphaTest:.5});B.relief(D2,f,s,11.9,1.4875,X,Y+6.12,15.02,0,.26,11)
  for(let x=-5.4;x<=5.4;x+=1.35)e(M.ferro,bx(.05,.3,.05),X+x,5.5,15.02)
  put(GR,std(0x2b2723,.95,0,{polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8}),bx(3.6,.012,1.5),X,Y+.004,13.3)
 }
 // ---- volumi laterali in mattoni con cornice e luce radente ----
 for(const s of [-1,1]){
  e(M.brick,tiled(5,8.2,24,[2,2]),s*26.8,4.1,-4);e(M.cap,bx(5.7,.22,24.7),s*26.8,8.3,-4);e(M.ferro,bx(5.4,.22,24.4),s*26.8,8.5,-4);e(M.cap,bx(5.2,.3,24.2),s*26.8,.15,-4)
  for(const x of [-1.4,1.4]){e(M.spot,bx(.24,.05,.14),s*26.8+x,.34,8.12);e(M.ferro,rb(.3,.12,.24,.02),s*26.8+x,.28,8.16)}
  // luce calda dal basso: velo additivo che sfuma
  const v=tex(64,256,(c,W,Hh)=>{const g=c.createRadialGradient(W/2,Hh,4,W/2,Hh,Hh);g.addColorStop(0,'#fff');g.addColorStop(.4,'#777');g.addColorStop(1,'#000');c.fillStyle=g;c.fillRect(0,0,W,Hh)}),u=lit(std(0,.9,0,{emissive:0xff9a3e,emissiveMap:v,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),0,1.1);for(const x of [-1.4,1.4])e(u,pl(2.4,6),s*26.8+x,3.4,8.03)
  for(const z of [-10,-4,2]){e(M.ferro,bx(.12,2.6,2.2),s*29.32,4.4,z);e(M.glass,pl(2,2.4),s*29.4,4.4,z,s*H)}
 }
 // ---- palazzina industriale sul retro ----
 {
  const w=lit(std(0xffffff,.3,.1,{map:finestre(0),emissive:0xffffff,emissiveMap:finestre(1)}),.03,.95);e(M.brick,tiled(70,17,20,[2,2]),0,8.5,-34);e(M.cap,bx(71,.5,21),0,17.1,-34);e(M.ferro2,bx(69,.4,19),0,17.4,-34);for(const [y,h] of [[12.6,.3],[4.6,.3]])e(M.cap,bx(70.3,h,20.3),0,y,-34)
  for(let i=0;i<13;i++)for(const y of [2.6,7.2,10.6,14.9]){if(y<10&&Math.abs(i-6)<4.2)continue;const x=-31.2+i*5.2;e(M.cap,bx(3.5,.2,.4),x,y+1.55,-23.95);e(M.cap,bx(3.6,.16,.5),x,y-1.5,-23.95);e(w,(()=>{const g=pl(3.3,2.9),u=g.attributes.uv,k=(i*5+y*3|0)%4;for(let n=0;n<4;n++)u.setXY(n,(k+u.getX(n))/4,((i%4)+u.getY(n))/4);return g})(),x,y,-23.97)}
  for(const s of [-1,1])for(let i=0;i<3;i++)for(const y of [2.6,7.2,10.6,14.9]){e(w,(()=>{const g=pl(3.3,2.9),u=g.attributes.uv;for(let n=0;n<4;n++)u.setXY(n,(i+u.getX(n))/4,((y|0)%4+u.getY(n))/4);return g})(),s*35.03,y,-40+i*6,s*H)}
  // serbatoio dell'acqua in legno sul tetto
  e(std(0x5b4230,.9),cy(1.9,2,3.4,28),22,21.4,-34);e(M.ferro,new T.ConeGeometry(2.2,1.2,28),22,23.7,-34);for(const [x,z] of [[-1.2,-1.2],[1.2,-1.2],[-1.2,1.2],[1.2,1.2]])e(M.ferro,bx(.16,2.6,.16),22+x,18.5,-34+z)
 }
 // ---- interni ----
 const I={brick:std(0xffffff,.88,0,{map:mat}),bianco:std(0xe7e3da,.8),nero:std(0x16171a,.45,.55),soff:std(0x232427,.8,.3,{map:tex(256,256,(c,W,Hh)=>{for(let i=0;i<16;i++){const g=c.createLinearGradient(i*16,0,i*16+16,0);g.addColorStop(0,'#5a5c60');g.addColorStop(.5,'#c9cbd0');g.addColorStop(1,'#5a5c60');c.fillStyle=g;c.fillRect(i*16,0,16,Hh)}},1)}),noce:std(0xffffff,.5,0,{map:walnut(.82)}),rovere:std(0xa87a4c,.55),glass:pane(0xd6e6e8,.08),
  led:lit(std(0xffffff,.4,0,{emissive:0xfff4e2}),1.5,2.1),caldo:lit(std(0xffffff,.4,0,{emissive:0xffb865}),1.2,1.6),spot:lit(std(0xffffff,.4,0,{emissive:0xfff0d8}),1.6,2.6),acciaio:std(0xb9bcc0,.32,.85,{map:sheet}),pelle:std(0x5a2d18,.42),pelle2:std(0x17181b,.45),pelle3:std(0x4a2f1f,.5),pelle4:std(0x222a38,.5),rosso:std(0xb01317,.32,.1),bancoR:std(0xa80f14,.35,.25),gomma:std(0x101112,.9),crema:std(0xece6d6,.6),
  rete:std(0x1c1d20,.5,.6,{map:tex(128,128,c=>{c.strokeStyle='#fff';c.lineWidth=9;c.strokeRect(0,0,128,128);c.beginPath();c.moveTo(64,0);c.lineTo(64,128);c.moveTo(0,64);c.lineTo(128,64);c.stroke()},1),alphaTest:.45,side:T.DoubleSide}),
  c0:std(0x0d0e10,.18,.1),c1:std(0xe9e9e6,.16),c2:std(0xb3151a,.16,.1),c3:std(0x1b3f9b,.16,.1),c4:std(0xd9a514,.18,.1),visor:std(0x0a0c10,.06,.5),foto:std(0xffffff,.45,0,{map:Lf}),cartelli:lit(std(0xffffff,.4,0,{map:cartelli(),emissive:0xffffff,emissiveMap:cartelli()}),.25,.35),jeans:std(0x2a3a55,.9)}
 const i_=(m,g,x,y,z,...q)=>put(IN,m,g,x,Y+y,z,...q),HT=9.6
 const wall=(m,w,h,x,y,z,ry,k=2)=>{const g=pl(w,h);stretch(g,w/k,h/k);i_(m,g,x,y,z,ry)}
 wall(I.brick,30,HT,-23.98,HT/2,-3,H);wall(I.brick,20.2,HT,-13.9,HT/2,-17.98,0);wall(I.bianco,27.8,HT,10.1,HT/2,-17.97,0);wall(I.bianco,30,HT,23.98,HT/2,-3,-H)
 {const g=pl(48,30);stretch(g,24,15);i_(I.soff,g.rotateX(H),0,HT,-3)}
 // capriate, arcarecci, colonne interne
 {
  const rod=(x0,y0,z0,x1,y1,z1,t)=>{const v=new T.Vector3(x1-x0,y1-y0,z1-z0),l=v.length(),g=bx(t,t,l);g.lookAt(v);i_(I.nero,g,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2)}
  for(const x of [-18,-12,-6,0,6,12,18]){i_(I.nero,bx(.16,.14,30),x,9.3,-3);i_(I.nero,bx(.16,.14,30),x,8.25,-3);for(let z=-18;z<11.9;z+=1.5){const up=Math.round((z+18)/1.5)%2;rod(x,up?9.24:8.3,z,x,up?8.3:9.24,z+1.5,.07)}}
  for(let z=-16.5;z<12;z+=3)i_(I.nero,bx(48,.16,.09),0,9.45,z);for(const z of [-12,-3,6]){i_(I.nero,bx(48,.12,.12),0,8.25,z)}
  for(const x of [-23.8,23.8])for(const z of [-9,-1.5,6])i_(I.nero,bx(.2,HT,.34),x,HT/2,z);i_(I.nero,bx(.3,.4,30),-23.8,4.4,-3)
  // lampade lineari sospese e faretti su binario
  let k=0;for(const x of [-20,-14.4,-8.6,-3,2.6,8.4,14,20])for(const z of [-3.4,2.6,8.4]){const t=(k++)%3?0:H,y=7.1+k%2*.25;i_(I.nero,bx(.12,.09,2.7),x,y,z,t);i_(I.led,bx(.09,.02,2.62),x,y-.05,z,t);for(const s of [-1,1]){const q=s*1.05;i_(I.nero,cy(.006,.006,8.2-y,5),x+(t?q:0),(8.2+y)/2,z+(t?0:q))}}
  for(const x of [-16.2,-11,-.4,4.6,9.6,14.6,19.4]){i_(I.nero,bx(.05,.05,14),x+1.6,8.1,4);for(const z of [9.8,5.4,.6]){i_(I.nero,cy(.055,.055,.2,14),x+1.6,7.93,z,0,-.5);i_(I.spot,cy(.045,.045,.012,14),x+1.6,7.84,z+.05,0,-.5)}}
 }
 // ---- pedane nere col filo di luce, giostra ----
 MOTO_ESPOSTE.forEach(([,x,z,g],i)=>{const a=g*Math.PI/180;if(!i){i_(I.nero,cy(1.72,1.72,.13,64),x,PEDANA-.065,z);i_(I.caldo,cy(1.66,1.66,.02,64),x,.02,z);i_(I.acciaio,new T.TorusGeometry(1.7,.018,8,72).rotateX(H),x,PEDANA-.005,z);return}
  i_(I.nero,rb(1.42,.12,2.75,.012),x,PEDANA-.06,z,a);i_(I.caldo,bx(1.32,.028,2.65),x,.024,z,a);i_(I.crema,bx(.32,.004,.09),x+Math.sin(a)*-1.2+Math.cos(a)*.42,PEDANA+.003,z-Math.cos(a)*1.2-Math.sin(a)*.42,a)
  // cartellino su asta
  const X=x-Math.sin(a)*1.5+Math.cos(a)*.86,Z=z-Math.cos(a)*1.5-Math.sin(a)*.86;i_(I.nero,cy(.13,.14,.015,22),X,.008,Z);i_(I.acciaio,cy(.009,.009,.95,8),X,.48,Z);i_(I.nero,rb(.26,.36,.012,.004),X,1.02,Z,a+Math.PI,-.35);const g2=pl(.24,.34),u=g2.attributes.uv;for(let n=0;n<4;n++)u.setXY(n,(i%4+u.getX(n))/4,1-(((i/4|0)+1-u.getY(n))/4));i_(I.cartelli,g2.translate(0,0,.0075),X,1.02,Z,a+Math.PI,-.35)})
 // ---- soppalco a sinistra, rete, scala ----
 {
  const y=4.3,x0=-23.9,x1=-5.3,z1=-8.9;i_(I.nero,bx(x1-x0,.1,-z1-9+18-.1+.1),(x0+x1)/2,y+.06,(z1-18)/2);i_(I.nero,bx(x1-x0,.42,.16),(x0+x1)/2,y-.2,z1);i_(I.nero,bx(.16,.42,9),x1,y-.2,-13.4);for(let x=-22;x<-5;x+=2.4)i_(I.nero,bx(.1,.24,9),x,y-.13,-13.4);for(const x of [-23,-14.5,-5.7])i_(I.nero,bx(.24,y,.24),x,y/2,-9)
  const rail=(x,z,w,t)=>{const g=pl(w,.86);stretch(g,w/.12,7);i_(I.rete,g,x,y+.62,z,t);for(const h of [.16,1.12])i_(I.nero,bx(w,.05,.05),x,y+h,z,t);const n=Math.round(w/1.55);for(let i=0;i<=n;i++){const q=-w/2+w*i/n;i_(I.nero,bx(.055,1.06,.055),x+(t?0:q),y+.6,z+(t?q:0))}}
  rail((x0+x1)/2,z1+.02,x1-x0,0);rail(x1+.02,-11.9,6,H)
  // scala d'acciaio: sale verso il fondo
  const n=24,w=1.4,X=-4.5,za=-8,zb=-15.4;for(let i=0;i<n;i++)i_(I.nero,bx(w,.045,.3),X,(i+1)*(y+.1)/n,za+(zb-za)*(i+.5)/n);const L=Math.hypot(zb-za,y),tilt=Math.atan2(y,za-zb);for(const s of [-1,1]){i_(I.nero,bx(.06,.28,L+.2),X+s*w/2,y/2-.02,(za+zb)/2,0,tilt);i_(I.nero,cy(.022,.022,L,10).rotateX(H),X+s*w/2,y/2+1,(za+zb)/2,0,tilt);for(let i=0;i<=6;i++)i_(I.nero,cy(.016,.016,1,8),X+s*w/2,y*i/6+.5,za+(zb-za)*i/6)}
  i_(I.nero,bx(1.5,.08,2.4),X,y+.06,-16.7);i_(I.rosso,cy(.012,.012,1.42,8).rotateZ(H),X,.95,-7.95)
  // sotto: stender di giacche; sopra: divano e manifesti
  for(const x of [-20.4,-16.4,-12.4])stender(x,-13.6,2.5,0,x);for(const [x,q] of [[-21.4,0],[-17.6,1],[-13.8,2]]){i_(I.nero,rb(1.56,2.6,.05,.01),x,6.9,-17.94);i_(I.foto,manifesto(1.44,2.45,q),x,6.9,-17.9)}
  i_(I.nero,rb(1.36,2.2,.05,.01),-9,2,-17.94);i_(I.foto,manifesto(1.26,2.1,0),-9,2,-17.9)
  for(let x=-22;x<-6;x+=3.2)for(const z of [-15.5,-11]){i_(I.nero,cy(.07,.07,.09,16),x,y-.28,z);i_(I.spot,cy(.055,.055,.01,16),x,y-.33,z)}
 }
 function giacca(x,y,z,a,m){const s=Math.sin(a),c=Math.cos(a),P=(q,g,u,v,w,rz=0,rx=0)=>i_(q,g,x+u*c+w*s,y+v,z-u*s+w*c,a,rx,rz);P(m,rb(.46,.62,.15,.07),0,-.36,0);P(m,rb(.52,.16,.16,.075),0,-.1,0);for(const k of [-1,1])P(m,rb(.125,.6,.13,.06),k*.295,-.38,.01,k*.1);P(m,new T.TorusGeometry(.085,.028,8,18).rotateX(H),0,-.005,0);P(I.acciaio,bx(.012,.56,.01),0,-.36,.078);P(I.acciaio,new T.TorusGeometry(.03,.005,6,14,4.4),0,.09,0)}
 /** stender di ferro nero pieno di giacche di pelle */
 function stender(x,z,w,a,seed){const s=Math.sin(a),c=Math.cos(a),r=dice(Math.abs(Math.round(seed*7+z*3))%251+3),P=(m,g,u,v,o)=>i_(m,g,x+u*c+o*s,v,z-u*s+o*c,a);for(const k of [-1,1]){P(I.nero,bx(.045,2,.045),k*w/2,1,0);P(I.nero,bx(.045,.045,.7),k*w/2,.03,0)}P(I.nero,bx(w,.045,.045),0,1.98,0);P(I.rovere,bx(w,.035,.46),0,.24,0);const n=Math.round(w/.21);for(let i=0;i<n;i++){const u=-w/2+.16+i*(w-.32)/(n-1);giacca(x+u*c,1.85,z-u*s,a+H+(r()-.5)*.16,[I.pelle2,I.pelle2,I.pelle3,I.pelle4,I.pelle][r()*5|0])}for(let i=0;i<5;i++)P(I.pelle2,rb(.13,.26,.3,.05),-w/2+.3+i*(w-.6)/4,.39,0)}
 // ---- parete dei caschi: ripiani di rovere illuminati, stender ai lati ----
 {
  const X=-23.62,Z=1.4,cs=[I.c0,I.c1,I.c2,I.c3,I.c4,I.c0,I.c1],r=dice(9),shell=new T.SphereGeometry(.135,24,18);shell.scale(1,1.04,1.16);const vis=new T.SphereGeometry(.1385,20,8,.62,1.9,1.12,.62);vis.scale(1,1.04,1.16);vis.rotateY(-H/2*0)
  i_(I.nero,bx(.05,2.9,3.6),X-.2,1.65,Z);for(let j=0;j<5;j++){const y=.55+j*.52;i_(I.rovere,bx(.42,.045,3.5),X+.02,y,Z);i_(I.caldo,bx(.02,.05,3.4),X-.14,y+.05,Z);for(let i=0;i<7;i++){const z=Z-1.5+i*.5,a=H+(r()-.5)*.5,m=cs[r()*7|0];i_(m,shell,X+.03,y+.17,z,a);i_(I.visor,vis,X+.03,y+.17,z,a);i_(I.c0,rb(.2,.05,.24,.02),X+.03,y+.045,z,a)}}
  for(const s of [-1,1]){i_(I.nero,bx(.05,3.1,.05),X+.2,1.55,Z+s*1.82);stender(X+.12,Z+s*3.7,2.7,H,s*5)}
  // quadri sopra
  i_(I.nero,rb(.06,1.7,4.6,.01),-23.9,6.7,Z)
  const t=lettering(['RIDE THE RIVIERA'],1024,256,'800 104px '+SANS,4);i_(lit(std(0xffe9c8,.4,0,{map:t,alphaTest:.4,emissive:0xffc98a,emissiveMap:t}),.9,1.3),pl(4.3,1.07),-23.85,6.7,Z,H)
 }
 // ---- salotto Chesterfield, tappeto, tavolo industriale ----
 {
  const sofa=(x,z,a)=>{const s=Math.sin(a),c=Math.cos(a),P=(m,g,u,v,w,rx=0)=>i_(m,g,x+u*c+w*s,v,z-u*s+w*c,a,rx);P(I.pelle,rb(2.3,.26,.92,.08),0,.24,0);for(const k of [-.62,0,.62])P(I.pelle,rb(.6,.17,.72,.07),k,.43,.06);P(I.pelle,rb(2.3,.46,.2,.08),0,.56,-.38,-.1);P(I.pelle,cy(.115,.115,2.42,18).rotateZ(H),0,.78,-.42);for(const k of [-1,1]){P(I.pelle,rb(.2,.44,.92,.08),k*1.12,.44,0);P(I.pelle,cy(.115,.115,.96,18).rotateX(H),k*1.14,.66,.01)}for(let i=0;i<9;i++)for(let j=0;j<2;j++)P(I.pelle3,new T.SphereGeometry(.013,8,6),-.96+i*.24+(j%2)*.12,.52+j*.14,-.272+j*-.014);for(const k of [-1,1])for(const e of [-1,1])P(I.nero,cy(.03,.022,.12,10),k*1.02,.06,e*.36)}
  const rug=tex(768,512,(c,W,Hh)=>{const r=dice(5);c.fillStyle='#5a1f1c';c.fillRect(0,0,W,Hh);for(const [m,k] of [[14,'#c9a878'],[24,'#22324a'],[60,'#c9a878'],[68,'#6b2521']]){c.fillStyle=k;c.fillRect(m,m,W-2*m,Hh-2*m)}for(let i=0;i<220;i++){const x=80+r()*(W-160),y=80+r()*(Hh-160);c.strokeStyle=['#c9a878','#2b3d58','#8d3a2c','#d9c7a4'][r()*4|0];c.lineWidth=2;c.beginPath();c.arc(x,y,4+r()*14,r()*6,r()*6+4);c.stroke()}c.strokeStyle='#d9c7a4';c.lineWidth=5;c.beginPath();c.ellipse(W/2,Hh/2,150,86,0,0,7);c.stroke();grit(c,W,Hh,40000,.16,2)});i_(std(0xffffff,.97,0,{map:rug}),bx(4.6,.018,3.4),-18.4,.01,-.8)
  sofa(-20.7,.2,H);sofa(-17.6,-3.4,0);i_(I.rovere,rb(1.4,.06,.9,.01),-17.8,.4,.2);i_(I.rovere,rb(1.3,.04,.8,.01),-17.8,.16,.2);for(const k of [-1,1])for(const q of [-1,1])i_(I.nero,bx(.05,.4,.05),-17.8+k*.64,.2,.2+q*.4);i_(I.c1,bx(.22,.012,.3),-18.1,.437,.3,.4);i_(I.foto,manifesto(.2,.28,0).rotateX(-H),-18.1,.445,.3,.4);i_(I.c2,bx(.22,.012,.3),-17.5,.437,.1,-.3)
  // vecchia colonnina di benzina
  const x=-14.9,z=-8;i_(I.nero,rb(.78,.12,.56,.03),x,.06,z);i_(I.rosso,rb(.68,1.34,.46,.06),x,.78,z);i_(I.rosso,rb(.6,.3,.42,.12),x,1.52,z);i_(I.crema,bx(.44,.3,.02),x,1.22,z+.232);i_(I.nero,bx(.36,.08,.02),x,1.27,z+.238);i_(I.acciaio,rb(.5,.36,.02,.01),x,1.22,z+.226);i_(I.acciaio,bx(.62,.03,.48),x,.98,z);i_(I.crema,rb(.42,.42,.02,.01),x,.58,z+.232)
  const g=tex(256,256,c=>{c.fillStyle='#f4efe2';c.beginPath();c.arc(128,128,126,0,7);c.fill();c.strokeStyle='#b01317';c.lineWidth=16;c.beginPath();c.arc(128,128,112,0,7);c.stroke();c.fillStyle='#b01317';c.textAlign='center';c.font='900 44px '+SANS;c.fillText('RIVIERA',128,122);c.font='800 34px '+SANS;c.fillText('SUPER',128,166)});i_(I.acciaio,cy(.12,.14,.1,20),x,1.72,z);i_(I.crema,cy(.25,.25,.12,36).rotateX(H),x,1.98,z);i_(lit(std(0xffffff,.3,0,{map:g,emissive:0xffffff,emissiveMap:g}),.6,.9),new T.CircleGeometry(.24,36),x,1.98,z+.062)
  i_(I.gomma,new T.TorusGeometry(.3,.02,8,26,3.6),x+.36,.86,z+.05,H,0,-.3);i_(I.acciaio,rb(.05,.26,.07,.02),x+.39,1.2,z+.05)
 }
 // ---- banco, pannello di noce con il neon ----
 {
  const X=3.5;i_(I.noce,stretch(bx(7,1.08,.7),2.9,.45),X,.54,-12.4);i_(I.nero,bx(7.1,.06,.86),X,1.1,-12.4);for(const k of [-3.5,-1.75,0,1.75,3.5])i_(I.nero,bx(.05,1.08,.74),X+k,.54,-12.4);i_(I.caldo,bx(6.9,.02,.05),X,.04,-12.02)
  i_(I.noce,stretch(bx(8.4,4.5,.2),3.5,1.9),X,2.25,-17.6);for(const k of [-4.2,-2.1,0,2.1,4.2])i_(I.nero,bx(.09,4.5,.26),X+k,2.25,-17.6);for(const y of [.05,1.5,3,4.45])i_(I.nero,bx(8.4,.07,.26),X,y,-17.6)
  const t1=lettering(['Riviera'],1024,400,'italic 700 250px "Segoe Script","Brush Script MT",cursive',0,10),t2=lettering(['MOTO'],1024,256,'700 170px '+SANS,26,6),n1=lit(std(0x301008,.4,0,{map:t1,alphaTest:.4,emissive:0xff5a34,emissiveMap:t1}),2.2,2.6),n2=lit(std(0x302818,.4,0,{map:t2,alphaTest:.4,emissive:0xffd9a0,emissiveMap:t2}),1.9,2.3);i_(n1,pl(4.6,1.8),X-.1,3.05,-17.38);i_(n2,pl(2.9,.725),X+.9,2.05,-17.38)
  // schermo, registratore, pianta, sedie
  for(const x of [2,5.2]){i_(I.nero,rb(.56,.34,.03,.01),x,1.46,-12.5,Math.PI);i_(I.nero,bx(.05,.18,.05),x,1.22,-12.5);i_(I.nero,cy(.1,.1,.015,18),x,1.14,-12.5);i_(I.c0,rb(.42,.02,.14,.005),x,1.14,-12.72)}
  i_(I.crema,new T.LatheGeometry([[0,0],[.08,0],[.11,.2],[.1,.2],[0,.18]].map(p=>new T.Vector2(...p)),22),6.6,1.13,-12.35);const r=dice(77);for(let i=0;i<26;i++)i_(i%5?M.leaf:I.c2,new T.SphereGeometry(.05,8,6).scale(1,.35,2.2),6.6+(r()-.5)*.24,1.36+r()*.26,-12.35+(r()-.5)*.24,r()*6,(r()-.5))
  i_(I.crema,bx(.2,.01,.28),3.4,1.135,-12.3);for(let i=0;i<4;i++)i_(I.foto,manifesto(.14,.2,i%3).rotateX(-H),4+i*.17,1.137,-12.25)
 }
 // manifesti sulla parete chiara e roll-up
 for(const [x,q] of [[-1.9,1]]){i_(I.nero,rb(1.5,2.5,.05,.01),x,2.1,-17.94);i_(I.foto,manifesto(1.4,2.38,q),x,2.1,-17.9)}
 i_(I.nero,rb(.05,3.5,10.6,.01),23.93,6.6,2);for(const [z,q] of [[5.4,0],[2,1],[-1.4,2]])i_(I.foto,manifesto(2.9,3.3,q),23.9,6.6,z,-H)
 for(const [x,z,a,q] of [[22.6,-5.4,-.9,2],[-21.4,8.4,.9,1]]){i_(I.nero,rb(.92,.09,.24,.02),x,.045,z,a);i_(I.foto,manifesto(.86,1.95,q),x,1.08,z,a);i_(I.nero,bx(.9,.03,.03),x,2.07,z,a)}
 // ---- officina a vista: vetrata, ponti, carrelli rossi, banco, pannello attrezzi ----
 {
  const X0=9,X1=23.9,Zf=-8.4,h=4.4;i_(I.glass,pl(X1-X0,3.9),(X0+X1)/2,1.98,Zf);i_(I.glass,pl(9.3,3.9),X0,1.98,-13,H);for(let k=0;k<=5;k++)i_(I.nero,bx(.08,h,.12),X0+(X1-X0)*k/5,h/2,Zf);for(let k=1;k<3;k++)i_(I.nero,bx(.12,h,.08),X0,h/2,Zf-9.4*k/3);i_(I.nero,bx(X1-X0+.3,.42,.4),(X0+X1)/2,h,Zf);i_(I.nero,bx(.3,.42,9.6),X0,h,-13);i_(I.nero,bx(X1-X0,.08,.12),(X0+X1)/2,.05,Zf)
  // sopra: uffici chiusi, parete bianca
  i_(I.bianco,bx(X1-X0,HT-h-.2,.12),(X0+X1)/2,(HT+h+.2)/2,Zf);i_(I.bianco,bx(.12,HT-h-.2,9.5),X0,(HT+h+.2)/2,-13.1);i_(I.bianco,bx(X1-X0,.1,9.5),(X0+X1)/2,h+.1,-13.1)
  {const t=lettering(['OFFICINA'],1024,200,'800 150px '+SANS,18);i_(std(0x1a1b1d,.5,0,{map:t,alphaTest:.45}),pl(4.6,.9),16.4,5.5,Zf+.07)}
  for(const x of [12.4,16.6,20.8]){i_(I.nero,bx(.14,.07,6),x,h-.22,-12.8);i_(I.led,bx(.1,.02,5.9),x,h-.26,-12.8)}
  // ponti a forbice rossi
  for(const x of [12.9,19.2]){i_(I.bancoR,rb(.72,.09,2.5,.02),x,.8,-12.6);i_(I.gomma,bx(.6,.012,2.3),x,.85,-12.6);i_(I.bancoR,rb(.8,.08,1.9,.02),x,.05,-12.6);for(const s of [-1,1])for(const t of [-1,1])i_(I.bancoR,bx(.05,.09,1.72),x+s*.3,.42,-12.6,0,t*.43);i_(I.acciaio,cy(.035,.035,.9,14).rotateX(H-.5),x,.4,-12.5)}
  // carrelli e banco da lavoro
  const box=(x,z,w,a)=>{const s=Math.sin(a),c=Math.cos(a),P=(m,g,u,v,o)=>i_(m,g,x+u*c+o*s,v,z-u*s+o*c,a);P(I.bancoR,rb(w,.86,.5,.02),0,.57,0);P(I.nero,bx(w+.02,.035,.52),0,1.01,0);for(let j=0;j<5;j++){P(I.nero,bx(w-.06,.008,.01),0,.25+j*.15,.252);P(I.acciaio,bx(w*.6,.018,.02),0,.33+j*.15,.262)}for(const k of [-1,1])for(const e of [-1,1])P(I.gomma,cy(.055,.055,.04,14).rotateZ(H),k*(w/2-.08),.06,e*.18)}
  box(10.6,-17.4,1.1,0);box(11.8,-17.4,1.1,0);box(21.4,-17.4,1.1,0);box(22.6,-17.4,1.1,0);box(15.9,-10.4,.8,.5);i_(I.rovere,rb(7.6,.08,.72,.01),16.6,.96,-17.5);for(const x of [13,16.6,20.2])i_(I.nero,bx(.08,.92,.6),x,.46,-17.5);i_(I.bancoR,rb(5,.7,.36,.02),16.6,3.2,-17.74);for(const k of [-1.7,0,1.7])i_(I.nero,bx(.02,.66,.37),16.6+k-.85,3.2,-17.735)
  const p=tex(1024,320,(c,W,Hh)=>{c.fillStyle='#b9bcbf';c.fillRect(0,0,W,Hh);c.fillStyle='#4a4d50';for(let i=0;i<64;i++)for(let j=0;j<20;j++){c.beginPath();c.arc(8+i*16,8+j*16,1.6,0,7);c.fill()}const r=dice(31);for(let i=0;i<34;i++){const x=24+i*29,l=70+Math.sin(i*.7)*34+r()*20;c.strokeStyle=['#2c2e30','#6e7276','#a3161a'][i%3];c.lineWidth=7;c.beginPath();c.moveTo(x,60);c.lineTo(x,60+l);c.stroke();c.lineWidth=5;c.beginPath();c.arc(x,54,9,.6,5.6);c.stroke();c.beginPath();c.arc(x,66+l,8,2.6,8);c.stroke()}});i_(std(0xffffff,.5,.2,{map:p}),pl(6.4,1.5),16.6,1.95,-17.93)
  for(let i=0;i<4;i++)for(let j=0;j<2;j++)i_(I.gomma,new T.TorusGeometry(.24,.075,10,26),23.6-i*.0,.4+j*.95,-16.2+i*.52,H*0+0);i_(I.nero,bx(.5,.04,2.4),23.6,.12,-15.4);i_(I.nero,bx(.5,.04,2.4),23.6,1.05,-15.4)
  i_(I.nero,cy(.17,.17,.03,30).rotateX(H),10.4,3.3,-17.9);i_(I.c1,cy(.15,.15,.035,30).rotateX(H),10.4,3.3,-17.9)
  for(const [x,z] of [[23.7,-7.6],[-3.4,11.4]]){i_(I.rosso,cy(.075,.075,.46,20),x,.42,z);i_(I.nero,cy(.03,.05,.09,14),x,.69,z)}
 }
 // ---- piazzale: porfido, asfalto per la sosta, righe blu, aiuole con sassi bianchi, aste ----
 {
  const G=(m,g,x,y,z,...q)=>put(GR,m,g,x,y,z,...q),over=n=>({polygonOffset:true,polygonOffsetFactor:-n,polygonOffsetUnits:-2*n}),q=(m,x0,x1,z0,z1,y,per=1)=>{const g=pl(x1-x0,z1-z0).rotateX(-H),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<4;i++)u.setXY(i,(p.getX(i)+(x0+x1)/2)/per,(p.getZ(i)+(z0+z1)/2)/per);G(m,g,(x0+x1)/2,y,(z0+z1)/2)}
  const S={pav:std(0xffffff,.82,0,{map:porfido(),...over(1)}),asf:std(0xffffff,.9,0,{map:tex(512,512,(c,W,Hh)=>{c.fillStyle='#313234';c.fillRect(0,0,W,Hh);grit(c,W,Hh,42000,.22,3)},1),...over(2)}),blu:std(0x3c78c4,.7,0,over(3)),bianco:std(0xd9d6cc,.7,0,over(3)),cord:std(0xa39c90,.8,0,over(2))}
  q(S.pav,-44.4,44.4,12,44.4,.272,2.4);q(S.pav,-44.4,-24,-44.4,12,.272,2.4);q(S.pav,24,44.4,-44.4,12,.272,2.4);q(S.pav,-24,24,-44.4,-18,.272,2.4)
  let x=-44.4;for(const [a,b] of [...RIVIERA.gates,[44.4,44.4]]){if(a>x)q(S.pav,x,a,44.4,50.02,.279,2.4);x=b}for(const [a,b] of RIVIERA.gates)q(S.asf,a,b,44.2,49.98,.235,3)
  q(S.asf,-32,33,26.4,44.2,.276,3);q(S.asf,3.4,19,20.8,26.4,.276,3);q(S.cord,-32.2,33.2,26.2,26.42,.28)
  for(const X of [3.6,7.4,11,14.7,18.8])q(S.blu,X-.05,X+.05,20.9,25.6,.282);q(S.blu,3.6,18.8,20.86,20.98,.282)
  for(const X of [-26,-20.5,-15,-9.5])q(S.bianco,X-.06,X+.06,27,32,.282);q(S.bianco,-26,-9.5,26.96,27.08,.282)
  for(const [X,Z,W,D] of AIUOLE){for(const s of [-1,1]){put(D2,M.cap,rb(W,.34,.22,.03),X,.4,Z+s*(D/2-.11));put(D2,M.cap,rb(.22,.34,D,.03),X+s*(W/2-.11),.4,Z)}put(D2,M.soil,bx(W-.4,.05,D-.4),X,.47,Z)
   const r=dice(Math.round(X*5+Z)&255||7),sas=W<30&&X>0&&X<20;if(sas)put(D2,M.sasso,bx(W*.55,.03,D-.5),X-W*.12,.5,Z);for(let i=0;i<W*D*1.5;i++){const k=r(),px=X+(r()-.5)*(W-.7),pz=Z+(r()-.5)*(D-.7),st=sas&&Math.abs(px-X+W*.12)<W*.27,m=st?M.sasso:k<.4?M.leaf:k<.7?M.leaf2:k<.92?M.leaf3:M.fior,s=st?.035+r()*.04:.07+r()*.12;put(D2,m,new T.IcosahedronGeometry(s,st?0:1),px,.52+s*.3,pz,r()*6)}}
  for(const X of [4.6,9.6,14.6]){put(D2,M.flag,cy(.035,.06,8.4,16),X,4.6,16.6);put(D2,M.flag,new T.SphereGeometry(.08,14,10),X,8.85,16.6)}
 }
 const floor=pl(47.9,29.9).rotateX(-H);stretch(floor,47.9/4.8,29.9/4.8);floor.translate(0,Y+.004,-3)
 return {parts:B.close(1),B,I,M,floor}
}
/** drappi delle tre aste: tricolore e due neri col nome */
function drappi(to){
 const col=k=>tex(256,512,(c,W,Hh)=>{if(!k)['#16803c','#f1efe8','#c4262b'].forEach((q,i)=>{c.fillStyle=q;c.fillRect(i*W/3,0,W/3+1,Hh)});else{c.fillStyle='#141416';c.fillRect(0,0,W,Hh);c.save();c.translate(W/2,Hh/2);c.rotate(Math.PI/2);c.fillStyle='#e9e6df';c.textAlign='center';c.font='800 78px '+SANS;c.fillText('RIVIERA',0,-8);c.fillStyle='#d3282c';c.fillText('MOTO',0,74);c.restore()}})
 return [4.6,9.6,14.6].map((x,i)=>{const g=new T.PlaneGeometry(1.15,3,12,14).translate(.575,-1.5,0),m=new T.Mesh(g,std(0xffffff,.85,0,{map:col(i),side:T.DoubleSide}));m.position.set(x+.05,8.7,16.6);m.castShadow=true;to.add(m);return {g,base:g.attributes.position.array.slice(),i}})
}
/** Mette in scena Riviera Moto: open = parti che prendono la neve, dry = parti al coperto. Restituisce il passo da fare a ogni immagine */
export function rivieraIn(open,dry,renderer){
 const p=RIVIERA,k=build(),Z={},add=(n,to)=>{const g=Z[n]=new T.Group();g.name='riviera-'+n;g.position.set(p.u,0,p.z);g.rotation.y=-p.dir*H;to.add(g);return g}
 add(D2,open);add(IN,dry);add(GR,dry);add('moto',dry);add('porte',dry)
 for(const [z,o] of k.parts){if(o.material.transparent)o.userData.noAO=true;if(z!==D2)o.castShadow=false;Z[z].add(o)}
 const floor=new T.Mesh(k.floor,polished(std(0xaaa59c,.42,0,{map:cemento()}),.36));floor.receiveShadow=true;Z[IN].add(floor);specchio.floors.push(floor)
 indoorAll(Z[IN],indoorEnv(renderer),1,.3)
 const leaves=[-1,1].map(s=>{const g=new T.Group(),v=new T.Mesh(pl(1.96,2.96),k.M.glass);v.userData.noAO=true;g.add(v);for(const x of [-.96,.96]){const o=new T.Mesh(bx(.07,3,.07),k.M.ferro);o.position.x=x;g.add(o)}for(const y of [-1.47,1.47]){const o=new T.Mesh(bx(1.98,.08,.07),k.M.ferro);o.position.y=y;g.add(o)}for(const z of [-.09,.09]){const o=new T.Mesh(rb(.05,1.3,.05,.02),k.I.acciaio);o.position.set(-s*.8,-.1,z);g.add(o)}g.position.set(PORTA.x+s,Y+1.52,11.9);Z.porte.add(g);return [g,s]})
 const flags=drappi(Z[D2])
 // moto vere: quelle lontane sono pezzi uniti, quella vicina a te è completa di sterzo, lancette, luci e motore
 // le moto si preparano una alla volta, la prima volta che ci si avvicina
 const attesa=[];let lavoro=false;const avanti=()=>{const f=attesa.shift();if(f)f().catch(e=>console.warn('moto',e)).then(()=>setTimeout(avanti,30))}
 const nuova=(kind,x,y,z,g,shade)=>{const o=new T.Group();o.position.set(x,y,z);o.rotation.y=g*Math.PI/180;Z.moto.add(o);attesa.push(()=>{const c=rideMesh(kind);c.kind=kind;return c.ready.then(()=>{c.mostra(0,false);const f=o.userData.f=fuso(c,shade);o.add(f.vicino,f.lontano)})});return o}
 /** vicino tutta intera, da lontano alleggerita, spenta quando al suo posto c'è quella viva */
 const taglia=(o,l,viva)=>{const f=o.userData.f;if(f){f.vicino.visible=!viva&&l<6.5;f.lontano.visible=!viva&&l>=6.5}}
 const list=MOTO_ESPOSTE.map(([kind,x,z,g],i)=>({kind,i,o:nuova(kind,x,Y+PEDANA,z,g),live:null})),scena=MOTO_SCENA.map(([kind,x,z,y,g,out])=>({out,o:nuova(kind,x,y?Y+y:.279,z,g,!!out)}))
 const viva=b=>{if(b.live)return b.live;const c=rideMesh(b.kind),L=b.live={c,q:null,pronta:false};c.root.visible=false;c.ready.then(()=>{L.q=quadro(c);L.pronta=true;b.o.add(c.root)});return L}
 /** telecamera attorno alla moto scelta: tre quarti, quadro strumenti, fianco, coda */
 const occhio=()=>{const b=list[mostra.idx];if(!b)return null;const e=RIDES[b.kind].eye||[0,1.4,.2],[c,a]=[[[-1.75,1.25,-2.35],[-.25,.62,.1]],[[-.02,e[1]+.12,e[2]+.12],[0,e[1]-.45,e[2]-.85]],[[-3,1,.1],[0,.62,.35]],[[1.7,1.2,2.5],[.2,.62,.1]]][mostra.inq],g=b.o.rotation.y,w=([x,y,z])=>{const [px,pz]=place(p,b.o.position.x+x*Math.cos(g)+z*Math.sin(g),b.o.position.z-x*Math.sin(g)+z*Math.cos(g));return [px,b.o.position.y+y,pz]};const C=w(c),A=w(a),l=Math.hypot(A[0]-C[0],A[2]-C[2])||1,q=[.95,.3,1.1,.95][mostra.inq],lx=(A[2]-C[2])/l*q,lz=-(A[0]-C[0])/l*q;/* la moto sta a destra del pannello */return {cam:[C[0]+lx,C[1],C[2]+lz],aim:[A[0]+lx,A[1],A[2]+lz]}}
 mostra.inquadra=occhio
 const [dx,dz]=place(p,PORTA.x,12);let gap=0,was=-1,ultima=null
 return (sim,time,dt=0,eye)=>{
  const cam=eye?.position,n=Math.min(1,Math.max(0,cityGlow.value/1.2)),x=cam?.x??sim?.x??1e4,z=cam?.z??sim?.z??0,d=Math.hypot(p.u-x,p.z-z),[lx,lz]=local(p,x,z),inside=Math.abs(lx)<24&&lz>-18&&lz<12
  if(d<420&&!lavoro){lavoro=true;avanti()}
  if(Math.abs(n-was)>.004){was=n;k.B.glow(n)}
  Z[D2].visible=d<1100;const near=d<230;for(const g of [Z[IN],Z[GR],Z.porte])g.visible=near;Z.moto.visible=d<150;if(!near)return
  for(const f of flags){const tv=clock.value*2.4,av=.35+1.1*Math.min(1,forza.value*1.4),a=f.g.attributes.position,b=f.base;for(let i=0;i<a.count;i++){const u=b[i*3],v=b[i*3+1];a.array[i*3]=u*.93;a.array[i*3+2]=(Math.sin(tv*1.8-u*4.2+v*.7+f.i*2)*u*.17+Math.sin(tv+f.i)*u*.12)*av}a.needsUpdate=true;if((f.t=(f.t||0)+1)%3===0)f.g.computeVertexNormals()}
  for(const s of scena)s.o.visible=s.out?!inside||d<70:d<80;list[0].o.visible=true
  // la moto più vicina prende vita
  let b=null;if(sim?.parked&&d<70){const [px,pz]=local(p,sim.x,sim.z);let bd=3.1;for(const q of list){const l=Math.hypot(q.o.position.x-px,q.o.position.z-pz);if(l<bd){bd=l;b=q}}}
  if(mostra.idx>=0)b=list[mostra.idx];if(b)viva(b)
  if(ultima&&ultima!==b&&ultima.live?.pronta){ultima.live.c.mostra(0,false);ultima.live.c.root.visible=false}
  if(b?.live?.pronta){const L=b.live,on=mostra.idx===b.i&&mostra.on;mostra.gas=Math.max(0,mostra.gas-dt);L.c.root.visible=true
   L.c.mostra(Math.min(dt,.05),on,mostra.gas>0,mostra.inq===1&&mostra.idx===b.i?0:undefined);if(on)L.q?.tick({dt,sim:{v:0,fuel:100,x:sim.x,z:sim.z,a:0},info:{gas:mostra.gas>0,night:n,near:true},on:true});else L.q?.dark()}
  ultima=b
  const far=[];for(const q of [...list,...scena]){const l=Math.hypot(q.o.position.x-lx,q.o.position.z-lz,(cam?.y??1.6)-q.o.position.y);taglia(q.o,l,q===b&&b.live?.pronta);if(q.i==null||l>9)far.push(q.o)}if(inside)specchio.via=far;else if(specchio.via.length)specchio.via=[]
  if(!(mostra.idx===0))list[0].o.rotation.y+=dt*.16
  if(mostra.idx>=0&&giocata.vista)giocata.vista=occhio()
  const w=sim&&sim.parked&&Math.hypot(sim.x-dx,sim.z-dz)<4.6?1:0;gap+=(w-gap)*Math.min(1,dt*4.5);for(const [g,s] of leaves)g.position.x=PORTA.x+s*(1+1.86*gap)
 }
}
