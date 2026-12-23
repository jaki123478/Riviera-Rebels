// Residenza Miramare vista da fuori: base di travertino con la sala comune in vetrina, due piani con i balconi, attico arretrato con terrazza, giardino e posti auto. Misure in casa.js, interni in salacasa.js.
import {ferma} from './lussi.js'
import * as T from 'three'
import {foto} from './superfici.js'
import {place} from './distributori.js'
import {cityGlow} from './light.js'
import {indoorEnv,indoorAll} from './chiuso.js'
import {shopCar} from './shopcar.js'
import {std,tex,rb,bx,cy,pl,tiled,yard,dice,grit,pane,lettering,specchio,still} from './cantiere.js'
import {CASA,PIANI,TETTO,FR,VETRI,FO,LX,LUMI,AIUOLE,SIEPI,CIUFFI,PASSO,STALLI,SOSTE} from './casa.js'
import {graminacee} from './graminacee.js'
import {Y,H,SANS,qui,scatole,riga,alone} from './locali.js'
import {salaCasa,muro,infisso} from './salacasa.js'
import {pianta} from './attico.js'
import cementoUrl from './assets/astra/cemento.jpg'
import erbaUrl from './assets/land/erba_d.jpg'
import travUrl from './assets/astra/travertino.jpg'
import noceUrl from './assets/astra/noce.jpg'
import lastreUrl from './assets/city/lastre_d.jpg'
import intonacoUrl from './assets/astra/intonaco.jpg'
const E='esterno',GR='terra',PI=Math.PI,PORTA=1.3,ALTA=2.62
/** otto vetrate in fila con tende, piante, lampade; di sera molte sono accese */
const appartamenti=notte=>tex(2048,256,(c,W,Q)=>{const r=dice(31),n=8,w=W/n;for(let i=0;i<n;i++){const x=i*w,on=r()<.72,tono=r(),t=r(),giu=.16+r()*.22,g=c.createLinearGradient(0,0,0,Q);c.save();c.beginPath();c.rect(x,0,w,Q);c.clip()
  if(notte){g.addColorStop(0,on?(tono<.5?'#ffe0ae':'#ffd092'):'#05070a');g.addColorStop(1,on?(tono<.5?'#a8743c':'#8a5a30'):'#07090c')}else{g.addColorStop(0,'#39464f');g.addColorStop(.6,'#5a6a70');g.addColorStop(1,'#3c4240')}c.fillStyle=g;c.fillRect(x,0,w,Q)
  if(!notte||on){c.fillStyle=notte?'rgba(80,46,22,.7)':'rgba(24,26,26,.6)';c.fillRect(x+w*.3,Q*.68,w*.34,Q*.3);c.fillRect(x+w*.3,Q*.58,w*.06,Q*.2);c.beginPath();c.arc(x+w*.76,Q*.5,20,0,7);c.fill();c.fillRect(x+w*.755,Q*.5,5,Q*.4);if(notte)alone(c,x+w*.5,Q*.22,90,'rgba(255,240,200,.75)')}
  for(const u of t<.5?[x,x+w-w*giu]:[t<.75?x:x+w-w*giu*1.3]){const k=w*giu*(t<.5?1:1.3);c.fillStyle=notte?(on?'rgba(240,214,170,.92)':'#0a0c0f'):'#cfc6b6';c.fillRect(u,0,k,Q);c.fillStyle=notte?'rgba(90,56,26,.3)':'rgba(90,80,66,.34)';for(let q=5;q<k;q+=11)c.fillRect(u+q,0,4,Q)}c.restore()}})
/** sala in lontananza: una sola immagine calda dietro ai vetri */
const lontana=()=>tex(1024,192,(c,W,Q)=>{const g=c.createLinearGradient(0,0,0,Q);g.addColorStop(0,'#ffe2b4');g.addColorStop(.25,'#d9b283');g.addColorStop(.7,'#7a5636');g.addColorStop(1,'#4a3424');c.fillStyle=g;c.fillRect(0,0,W,Q);const r=dice(4);for(let i=0;i<16;i++){c.fillStyle=['#5a3a24','#e9d9bd','#2c4238','#c29a60'][i%4];const w=30+r()*70,h=30+r()*70;c.globalAlpha=.7;c.fillRect(r()*W,Q-h,w,h)}c.globalAlpha=1;for(let i=0;i<22;i++)alone(c,r()*W,10+r()*16,30,'rgba(255,250,230,.95)')})
function build(){
 const B=yard(),{put,lit}=B,e=(m,g,x,y,z,...q)=>put(E,m,g,x,Y+y,z,...q),X=scatole(e),per=[2.6,2.6]
 const G={trav:std(0xffffff,.68,0,{map:foto(travUrl)}),noce:std(0xe6d6cc,.6,0,{map:foto(noceUrl)}),crema:std(0xefe8db,.86,0,{map:foto(intonacoUrl)}),bianco:std(0xf3f0e8,.55),cem:std(0xc9c6bf,.86,0,{map:foto(cementoUrl)}),lastre:std(0xd8d2c6,.8,0,{map:foto(lastreUrl)}),nero:std(0x1b1d1f,.46,.4),ottone:std(0xb98f55,.34,.85),acciaio:std(0xb4b8bb,.3,.9),glass:pane(0xb8c6c8,.09),velo:pane(0xb4c4c6,.18),grigio:std(0x868b8f,.5,.35),gomma:std(0x1a1b1c,.9),sabbia:std(0xcdbfa6,.95),solare:std(0x14233c,.2,.4),
  fin:lit(std(0xffffff,.12,.2,{map:appartamenti(0),emissive:0xffffff,emissiveMap:appartamenti(1)}),0,1.05),luce:lit(std(0xffffff,.4,0,{emissive:0xffdfae}),.12,2.4),led:lit(std(0xfff4e2,.4,0,{emissive:0xffc98a}),.35,1.8)}
 // ---- base: travertino, garage a doghe, vetrina della sala comune ----
 for(const s of [-1,1]){const W=(m,a,b,...q)=>X(m,Math.min(s*a,s*b),Math.max(s*a,s*b),...q);W(G.trav,8.4,9.4,0,4.2,5.7,6.08,per);W(G.trav,14.2,LX,0,4.2,5.7,6.08,per);W(G.trav,9.4,14.2,2.7,4.2,5.7,6.08,per);W(G.nero,9.4,14.2,0,2.7,5.86,5.9);for(let y=.06;y<2.66;y+=.135)W(s<0?G.grigio:G.noce,9.46,14.14,y,y+.12,5.88,5.94,[1.3,2.6]);W(G.led,9.6,14,2.68,2.7,5.96,6);W(G.trav,PORTA+.08,8.4,3.5,4.2,5.8,6.08,per);W(G.trav,PORTA+.08,8.4,0,.16,5.86,6.12,per);infisso(X,e,G,'x',s<0?-8.4:PORTA+.08,s<0?-PORTA-.08:8.4,.16,3.5,FR-.02,4)}
 X(G.trav,-PORTA-.08,PORTA+.08,3.5,4.2,5.8,6.08,per);X(G.nero,-PORTA-.1,PORTA+.1,ALTA,ALTA+.16,5.8,6.1);e(G.glass,pl(PORTA*2,.7),0,3.13,5.98);X(G.nero,-PORTA-.1,PORTA+.1,3.44,3.5,5.92,6.06);for(const s of [-1,1])X(G.nero,s*(PORTA+.05)-.05,s*(PORTA+.05)+.05,0,3.5,5.9,6.08);X(G.gomma,-1.5,1.5,-.004,.014,6.3,7.9)
 {const P=qui(e,2.05,1.45,6.1);P(G.ottone,rb(.3,.46,.03,.01),0,0,0);P(G.nero,pl(.2,.12),0,.13,.017);for(let k=0;k<12;k++)P(G.acciaio,cy(.013,.013,.012,12),(k%3-1)*.06,.02-(k/3|0)*.05,.018,0,H)}
 // ---- fianchi e fondo ----
 for(const s of [-1,1]){const W=(m,y0,y1,z0,z1,t=0,p=per)=>X(m,s<0?-LX-.1-t:LX-.2,s<0?-LX+.2:LX+.1+t,y0,y1,z0,z1,p);W(G.trav,0,4.2,FO,FR);W(G.crema,4.2,11,FO,FR);for(const [a,b] of [[-6.4,-3.2]])for(let z=a;z<b;z+=.2)W(G.noce,4.3,10.9,z,z+.1,.07,[1.3,2.6])}
 X(G.trav,-LX-.1,LX+.1,0,4.2,FO-.1,FO+.02,per);X(G.crema,-LX-.1,LX+.1,4.2,11,FO-.1,FO+.02,per);for(let x=-2.6;x<4.9;x+=.2)if(x<-1.1||x>1)X(G.noce,x,x+.1,.4,TETTO-.4,FO-.17,FO-.1,[1.3,2.6])
 const uv=(g,k,n)=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,(k%8+u.getX(i)*n)/8);return g}
 /** finestra d'appartamento: vetro, telaio, davanzale */
 const fin=(P,k,w=2.6,h=2.1)=>{P(G.fin,uv(pl(w,h),k,1),0,0,.02);for(const q of [-w/2,0,w/2])P(G.nero,bx(.06,h,.1),q,0,.03);for(const q of [-h/2,h/2])P(G.nero,bx(w+.06,.06,.12),0,q,.03);P(G.trav,bx(w+.24,.06,.22),0,-h/2-.05,.08)}
 let kf=0;for(const n of [1,2]){const y=PIANI[n]+1.75;for(const s of [-1,1])for(const z of [-12.6,-9,.4,3.8])fin(qui(e,s*(LX+.1),y,z,s*H),kf++);for(const x of [-11.6,-7.4,7.6,11.8])fin(qui(e,x,y,FO-.1,PI),kf++)}
 for(let n=0;n<3;n++){const y=(PIANI[n]+PIANI[n+1])/2+1.65;e(G.fin,uv(pl(1.7,1.4),n+2,.5),0,y,FO-.12,PI);for(const q of [-.88,0,.88])X(G.nero,q-.03,q+.03,y-.73,y+.73,FO-.19,FO-.1);for(const q of [-.73,.73])X(G.nero,-.9,.9,y+q-.03,y+q+.03,FO-.19,FO-.1)}
 // ---- piani con i balconi sul davanti ----
 for(const y of [4.2,7.6,11])for(const [a,b,c,d] of [[-LX-.22,LX+.22,FR-.1,FR+.22],[-LX-.22,LX+.22,FO-.24,FO],[-LX-.24,-LX+.1,FO-.2,FR+.2],[LX-.1,LX+.24,FO-.2,FR+.2]])X(G.bianco,a,b,y-.3,y+.04,c,d)
 for(const n of [1,2]){const y=PIANI[n];X(G.bianco,-14.7,14.7,y-.26,y+.02,FR,7.72);X(G.noce,-14.6,14.6,y-.29,y-.26,FR,7.64,[2.6,1.3]);X(G.lastre,-14.66,14.66,y+.02,y+.03,FR,7.7,[2,2]);for(const x of [-12,-8,-4,0,4,8,12])e(G.luce,cy(.07,.07,.012,18),x,y-.296,6.9)
  for(const [a,b,k] of [[-14.6,-5.2,0],[-4.6,4.6,1],[5.2,14.6,2]]){const m=(a+b)/2,w=b-a;e(G.fin,uv(pl(w,2.86),n*3+k*2,2.5),m,y+1.5,FR-.04);for(let q=0;q<=5;q++)X(G.nero,a+w*q/5-.035,a+w*q/5+.035,y+.05,y+2.95,FR-.08,FR+.05);X(G.nero,a,b,y+2.9,y+3.02,FR-.08,FR+.06);X(G.nero,a,b,y+.03,y+.1,FR-.08,FR+.05)
   e(G.velo,pl(w-.1,.98),m,y+.58,7.62);X(G.acciaio,a,b,y+1.07,y+1.11,7.59,7.65);for(let q=0;q<=4;q++)X(G.acciaio,a+.03+(w-.06)*q/4-.018,a+.03+(w-.06)*q/4+.018,y,y+1.08,7.61,7.64);X(G.trav,m-w*.36,m-w*.36+1.5,y+.03,y+.48,7.1,7.5,per);const P=qui(e,m+w*.26,y+.03,6.95,k);P(G.noce,rb(.7,.05,.62,.02),0,.4,0);P(G.noce,rb(.7,.5,.05,.02),0,.68,-.3,0,-.2);for(const s of [-1,1])for(const t of [-1,1])P(G.nero,bx(.03,.4,.03),s*.3,.2,t*.26)}
  for(const [a,b] of [[-15,-14.6],[-5.2,-4.6],[4.6,5.2],[14.6,15]]){X(G.trav,a,b,y+.02,y+3.12,FR-.2,FR+.12,per);if(Math.abs(a)<14)for(let q=0;q<3;q++)X(G.noce,a+.08+q*.17,a+.18+q*.17,y+.02,y+3.12,FR+.12,7.66,[1.3,2.6])}}
 // ---- attico: muri con le finestre, terrazza, parapetto di vetro, tetto ----
 {const y=PIANI[3],P=(m,g,x,v,z,...q)=>e(m,g,x,y+v,z,...q),Q=scatole(P);for(const s of [-1,1])muro(Q,G.trav,'z',FO,VETRI+.14,0,3.4,s<0?-LX-.1:LX-.2,s<0?-LX+.2:LX+.1,s<0?LUMI.sinistra:LUMI.destra);muro(Q,G.trav,'x',-LX-.1,LX+.1,0,3.4,FO-.08,FO+.1,LUMI.dietro)
  X(G.lastre,-LX+.02,LX-.02,y+.001,y+.004,VETRI+.1,FR,[2,2]);for(const [a,b,c,d] of [[-LX,LX,FR-.16,FR+.1],[-LX-.1,-LX+.14,VETRI+.1,FR],[LX-.14,LX+.1,VETRI+.1,FR]])Q(G.trav,a,b,0,.16,c,d,per);P(G.velo,pl(LX*2-.1,.92),0,.62,FR-.05);Q(G.acciaio,-LX,LX,1.08,1.12,FR-.08,FR-.02);for(let k=0;k<=12;k++)Q(G.acciaio,-LX+.04+k*2.493-.018,-LX+.04+k*2.493+.018,.14,1.1,FR-.07,FR-.03);for(const s of [-1,1]){P(G.velo,pl(3.7,.92),s*(LX-.03),.62,4,H);Q(G.acciaio,s*(LX-.03)-.03,s*(LX-.03)+.03,1.08,1.12,VETRI+.14,FR)}
  Q(G.bianco,-LX-.5,LX+.5,3.42,3.72,FO-.5,3.5);Q(G.noce,-LX-.42,LX+.42,3.39,3.42,VETRI+.12,3.44,[2.6,1.3]);for(let x=-13;x<14;x+=2.6)P(G.luce,cy(.07,.07,.012,18),x,3.384,2.8);Q(G.led,-LX,LX,3.36,3.38,VETRI+.14,VETRI+.16);Q(G.cem,-LX-.2,LX+.2,3.72,3.76,FO-.2,3.2,[4,4])
  for(const [a,b,c,d] of [[-LX-.5,LX+.5,3.3,3.5],[-LX-.5,LX+.5,FO-.5,FO-.3],[-LX-.5,-LX-.3,FO-.5,3.5],[LX+.3,LX+.5,FO-.5,3.5]])Q(G.bianco,a,b,3.72,4,c,d)
  for(const [x,z,w,d,h] of [[-8,-11,3.4,2.2,1.4],[-3.4,-12,2,2,1.1],[8,-12,2.6,2,1.2]]){Q(G.grigio,x-w/2,x+w/2,3.76,3.76+h,z-d/2,z+d/2);for(let k=0;k<6;k++)Q(G.nero,x-w/2+.1,x+w/2-.1,3.9+k*.15,3.94+k*.15,z+d/2,z+d/2+.02)}for(let i=0;i<7;i++)for(let j=0;j<2;j++){const S=qui(P,-12+i*2.1,4.05,-5.6+j*3.2);S(G.solare,rb(1.9,.05,1.7,.01),0,0,0,0,.3);S(G.acciaio,bx(.04,.5,.04),0,-.1,-.6)}
  // salotto all'aperto, lettini, fioriere
  const divano=(S,w)=>{S(G.noce,rb(w,.09,.86,.02),0,.2,0);for(const s of [-1,1]){S(G.noce,rb(.08,.5,.86,.02),s*(w/2-.04),.36,0);for(const t of [-1,1])S(G.nero,bx(.05,.18,.05),s*(w/2-.1),.09,t*.36)}S(G.sabbia,rb(w-.2,.2,.8,.07),0,.34,.02);S(G.sabbia,rb(w-.2,.46,.2,.08),0,.62,-.32,0,-.16);for(const s of [-1,1])S(G.crema,rb(.44,.4,.16,.07),s*(w/2-.4),.6,-.16,s*.2,-.3)}
  divano(qui(P,12.95,.004,4.2,-H),1.96);divano(qui(P,8.6,.004,5.1,PI),1.96);{const S=qui(P,10.9,.004,4);S(G.trav,rb(1.05,.06,.75,.02),0,.36,0);for(const s of [-1,1])S(G.nero,rb(.06,.34,.6,.01),s*.36,.17,0);S(G.ottone,cy(.06,.05,.16,24),.2,.47,.1);S(G.luce,cy(.045,.045,.1,18),.2,.5,.1)}
  for(const x of [-9,-11.6]){const S=qui(P,x,.004,3.9);S(G.noce,rb(.76,.07,2,.02),0,.26,0);for(const s of [-1,1])for(const t of [-1,1])S(G.nero,bx(.05,.24,.05),s*.32,.12,t*.86);S(G.sabbia,rb(.7,.1,1.34,.04),0,.34,.3);S(G.sabbia,rb(.7,.1,.7,.04),0,.5,-.62,0,.62);S(G.crema,rb(.46,.1,.24,.05),0,.68,-.78,0,.62)}
  for(const [a,b] of [[-7,-2.4],[2.4,6.6]]){Q(G.trav,a,b,0,.55,5.2,5.68,per);Q(G.gomma,a+.06,b-.06,.55,.552,5.26,5.62)}const V={trav:G.trav,terra:G.gomma,foglia:std(0x3f6038,.55,0,{side:T.DoubleSide}),chiara:std(0x6a8a46,.55,0,{side:T.DoubleSide}),ramo:std(0x665038,.9)};for(const [x,z] of [[14.2,2.7],[-14.2,2.7],[14.2,5.3],[-14.2,5.3]])pianta(qui(P,x,.004,z,x+z),V)}
 // ---- pensilina con il nome ----
 {X(G.bianco,-3.3,3.3,3.52,3.76,FR,9.2);X(G.noce,-3.24,3.24,3.48,3.52,FR+.1,9.14,[2.6,1.3]);X(G.led,-3.2,3.2,3.47,3.48,9.08,9.12);for(const s of [-1,1]){X(G.led,s*3.18-.02,s*3.18+.02,3.47,3.48,FR+.2,9.1);X(G.ottone,s*2.7-.07,s*2.7+.07,0,3.48,8.53,8.67);X(G.nero,s*2.7-.12,s*2.7+.12,0,.05,8.48,8.72)}for(const x of [-1.8,0,1.8])for(const z of [7,8.4])e(G.luce,cy(.08,.08,.012,20),x,3.474,z)
  const scritta=(t,w,h,x,y,z,px)=>{const m=lettering([t],Math.round(300*w/h),300,'600 '+px+'px '+SANS,14,2),f=lit(std(0xc79a5c,.35,.6,{map:m,alphaTest:.45,emissive:0xffc98a,emissiveMap:m}),.1,1.6);B.relief(E,f,std(0x8a6a3e,.4,.8,{map:m,alphaTest:.45}),w,h,x,Y+y,z,0,.07,6)};scritta('RESIDENZA MIRAMARE',5.8,.5,0,4.03,9.06,210)
  X(G.trav,-9.6,-5.2,0,1.05,43.3,43.9,per);X(G.bianco,-9.7,-5.1,1.05,1.12,43.24,43.96);scritta('MIRAMARE',3.4,.5,-7.4,.62,43.92,230)}
 for(const [x,z] of CASA.lamps){e(G.nero,cy(.09,.12,.5,20),x,.25,z);e(G.nero,cy(.05,.06,4,16),x,2.4,z);e(G.nero,cy(.26,.26,.05,28),x,4.5,z);e(G.luce,cy(.2,.17,.26,28),x,4.34,z);for(let k=0;k<4;k++)e(G.nero,cy(.01,.01,.3,6),x+.2*Math.sin(k*H),4.34,z+.2*Math.cos(k*H))}
 // ---- terreno: prato, vialetto, posti auto, aiuole ----
 {const over=n=>({polygonOffset:true,polygonOffsetFactor:-n,polygonOffsetUnits:-2*n}),q=(m,x0,x1,z0,z1,y,p=1)=>{const g=pl(x1-x0,z1-z0).rotateX(-H),u=g.attributes.uv,s=g.attributes.position;for(let i=0;i<4;i++)u.setXY(i,(s.getX(i)+(x0+x1)/2)/p,(s.getZ(i)+(z0+z1)/2)/p);put(GR,m,g,(x0+x1)/2,y,(z0+z1)/2)}
  const asf=std(0xffffff,.93,0,{map:tex(1024,1024,(c,W,Q)=>{const r=dice(43);c.fillStyle='#4c4c4e';c.fillRect(0,0,W,Q);for(let i=0;i<46;i++){const x=r()*W,y=r()*Q,R=40+r()*190,k=(r()<.55?'rgba(18,18,20,':'rgba(108,106,102,')+(.06+r()*.13)+')';for(const u of [-W,0,W])for(const v of [-Q,0,Q])alone(c,x+u,y+v,R,k)}grit(c,W,Q,120000,.24,2)},1),...over(1)}),mar=std(0xd9d2c4,.88,0,{map:foto(lastreUrl),...over(2)}),cem=std(0xd6d3cb,.9,0,{map:foto(cementoUrl),...over(2)}),bi=std(0xdcdad4,.8,0,over(3)),prato=std(0x74a24e,1,0,{map:foto(erbaUrl),...over(1)}),cord=std(0xbdbab2,.9,0,{map:foto(cementoUrl)}),b=LX+.1
  for(const [x0,x1,z0,z1] of [[-44.4,-b,FO-.2,12.6],[b,44.4,FO-.2,12.6],[-44.4,44.4,-44.4,FO-.2]])q(prato,x0,x1,z0,z1,.27,3);q(asf,-33.4,33.4,12.6,32.3,.27,6);for(const s of [-1,1])q(asf,Math.min(s*20.2,s*33.4),Math.max(s*20.2,s*33.4),32.3,44.4,.27,6);q(mar,-b,b,5.9,12.6,.274,2);q(mar,-2.6,2.6,12.6,44.4,.276,2)
  let x=-44.4;for(const [u,v] of [...CASA.gates,[44.4,44.4]]){if(u>x)q(cem,x,u,44.4,50.02,.279,4);x=v}for(const [u,v] of CASA.gates)q(asf,u,v,44.2,49.98,.235,6)
  const co=(x0,x1,z0,z1)=>put(GR,cord,tiled(x1-x0,.05,z1-z0,[2,2]),(x0+x1)/2,.285,(z0+z1)/2);co(-b,-2.6,12.5,12.7);co(2.6,b,12.5,12.7);co(-33.4,-b,12.5,12.7);co(b,33.4,12.5,12.7)
  for(const [u,v] of STALLI){for(const s of [-1,1])q(bi,u+s*PASSO/2-.05,u+s*PASSO/2+.05,v-2.6,v+2.6,.28);put(GR,cord,rb(1.75,.14,.17,.04),u,.34,v-2.4)}
  for(const [u,v,w,d] of AIUOLE){for(const s of [-1,1]){e(cord,rb(w,.24,.2,.05),u,.08,v+s*(d/2-.1));e(cord,rb(.2,.24,d,.05),u+s*(w/2-.1),.08,v)}e(prato,tiled(w-.36,.06,d-.36,[3,3]),u,.13,v)}for(const [u,v,w,d] of SIEPI){e(G.trav,tiled(w,.52,d,per),u,.24,v);e(G.gomma,bx(w-.16,.02,d-.16),u,.5,v)}
  for(const s of [-1,1])for(const z of [15,20,25,30,35,40])if(z>33){e(G.nero,rb(.12,.6,.12,.02),s*2.9,.3,z);e(G.luce,bx(.09,.08,.13),s*2.9,.52,z)}}
 return {B,G}
}
/** Mette in scena la residenza: open = parti che prendono la neve, dry = parti al coperto. Restituisce il passo da fare a ogni immagine */
export function residenzaIn(open,dry,renderer){
 const p=CASA,{B,G}=build(),S=salaCasa(B),Z={},add=(n,to)=>{const g=Z[n]=new T.Group();g.name='casa-'+n;g.position.set(p.u,0,p.z);g.rotation.y=-p.dir*H;to.add(g);return g}
 add(E,open);for(const n of ['atrio','scale','attico',GR,'porte','buio','auto','vivi'])add(n,dry)
 for(const [z,o] of B.close(1)){if(o.material.transparent)o.userData.noAO=true;if(z!==E)o.castShadow=false;Z[z].add(o)}
 for(const o of S.pavimenti){o.receiveShadow=true;Z[o.userData.zona].add(o);if(o.userData.dentro)specchio.floors.push(o)}for(const o of [...S.vivi,...S.ante,S.tv])Z.vivi.add(o)
 {const env=indoorEnv(renderer);for(const n of ['atrio','scale','attico','vivi'])indoorAll(Z[n],env,.85,.3)}
 Z[E].add(graminacee(CIUFFI.slice(0,4),.15),graminacee(CIUFFI.slice(4),.78,7),graminacee([[-4.7,5.44,4.2,.2,9],[4.5,5.44,3.8,.2,8]],PIANI[3]+.8,5))
 for(const n of [1,2])Z[E].add(graminacee([-12.5,-2.6,7.3].map(x=>[x,7.3,1.3,.16,3]),PIANI[n]+.7,n+8))
 {const m=B.lit(std(0x14181a,.9,0,{emissive:0xffffff,emissiveMap:lontana()}),.16,.95);for(const [w,h,y,z] of [[16.6,3.2,1.9,5.5],[29,2.8,PIANI[3]+1.5,VETRI-.25]]){const o=new T.Mesh(pl(w,h),m);o.position.set(0,Y+y,z);Z.buio.add(o)}}
 let pronte=false;const auto=()=>{pronte=true;for(const [i,[kind,color,x,z,g]] of SOSTE.entries()){const c=shopCar(kind,color);c.ready.then(()=>{still(c,true);c.root.position.set(x,.275,z);c.root.rotation.y=g*PI/180;Z.auto.add(c.root);ferma('casa',i,c.root)})}}
 const ante=[-1,1].map(s=>{const g=new T.Group(),v=new T.Mesh(pl(1.28,ALTA-.06),G.glass);v.userData.noAO=true;g.add(v);for(const [a,b,x,y] of [[.05,ALTA,-.65,0],[.05,ALTA,.65,0],[1.34,.06,0,ALTA/2-.03],[1.34,.1,0,-ALTA/2+.05]]){const o=new T.Mesh(rb(a,b,.05,.01),G.nero);o.position.set(x,y,0);g.add(o)}const m=new T.Mesh(cy(.016,.016,.9,14),G.ottone);m.position.set(-s*.55,0,.05);g.add(m);g.userData.s=s;Z.porte.add(g);return g})
 const [dx,dz]=place(p,0,FR);let gap=0,was=-1
 return (sim,time,dt=0,eye)=>{
  const cam=eye?.position,n=Math.min(1,Math.max(0,cityGlow.value/1.2)),x=cam?.x??sim?.x??1e4,z=cam?.z??sim?.z??0,y=cam?.y??1.6,d=Math.hypot(p.u-x,p.z-z)
  if(Math.abs(n-was)>.004){was=n;B.glow(n)}
  // si disegna solo il piano dove si è: la sala comune da sotto, l'attico da sopra
  const near=d<120,dentro=Math.abs(z-p.z)<LX+.2&&x>p.u+FO-.2&&x<p.u+FR+.1
  Z[E].visible=d<1100;const scale=dentro&&x<p.u-6&&y<7;Z.atrio.visible=near&&(!dentro||y<4.6||scale);Z.scale.visible=near&&(dentro||d<48);Z.attico.visible=Z.vivi.visible=near&&(!dentro||y>7.6);Z.porte.visible=near;Z[GR].visible=d<700;Z.auto.visible=d<380;Z.buio.visible=!near&&d<1100;if(d<380&&!pronte)auto()
  if(!near)return
  const su=sim?.parked&&y>8,vicino=(X,W)=>{if(!su)return false;const [a,c]=place(p,X,W);return Math.hypot(sim.x-a,sim.z-c)<1.9||Math.hypot(x-a,z-c)<1.5};S.passo(time,dt,vicino);if(!sim)return
  const w=sim.parked&&Math.hypot(sim.x-dx,sim.z-dz)<3.4?1:0;gap+=(w-gap)*Math.min(1,dt*4);for(const g of ante)g.position.set(g.userData.s*(.65+1.24*gap),Y+ALTA/2,FR-.09)
 }
}
