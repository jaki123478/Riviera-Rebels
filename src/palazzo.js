// Banca Nazionale: palazzo milanese di granito, porta girevole, vetrate in bronzo, bancomat su strada. La sala è in salabanca.js, le misure in banca.js.
// Rifatto sulle fotografie in production/officina/foto_banca.
import * as T from 'three'
import {cityGlow} from './light.js'
import {place,local} from './distributori.js'
import {indoorEnv,indoorAll} from './chiuso.js'
import {BANCA,FRONTE,PASSO,CAMPATE,campata,GIREVOLE,ANTE,BANCOMAT,sportello} from './banca.js'
import {sala} from './salabanca.js'
import {sopra} from './superfici.js'
import pietraUrl from './assets/astra/granito.jpg'
import {yard,std,tex,rb,bx,cy,pl,stretch,tiled,ribbon,ring,slab,pane,polished,specchio,dice,grit,brushed,geo,fence} from './cantiere.js'
export const Y=.28,H=Math.PI/2,SANS='Montserrat,"Century Gothic","Segoe UI",Arial'
const E='esterno',IN='interno',GR='terra'
/** granito rosato a conci alti 1,6 m: trama 3,2 x 3,2 m */
const giunti=(c,W,Q)=>{c.fillStyle='rgba(48,40,34,.6)';for(const y of [0,Q/2])c.fillRect(0,y,W,2.4);for(let j=0;j<2;j++)for(let i=0;i<2;i++)c.fillRect((i*.5+(j?.25:.25))*W,j*Q/2,2,Q/2)}
export const granito=(base='#a09990')=>sopra(tex(1024,1024,(c,W,Q)=>{const r=dice(19);c.fillStyle=base;c.fillRect(0,0,W,Q)
 for(let i=0;i<90;i++){const x=r()*W,y=r()*Q,R=60+r()*200,g=c.createRadialGradient(x,y,0,x,y,R),t=r()<.5?'255,244,232,':'70,58,50,';g.addColorStop(0,'rgba('+t+(.03+r()*.07)+')');g.addColorStop(1,'rgba('+t+'0)');c.fillStyle=g;c.fillRect(x-R,y-R,2*R,2*R)}
 for(let i=0;i<34000;i++){c.fillStyle=['rgba(52,44,40,.34)','rgba(255,250,244,.3)','rgba(150,112,96,.3)','rgba(96,88,84,.3)'][i&3];const q=1+r()*2.4;c.fillRect(r()*W,r()*Q,q,q*(.6+r()*.8))}
 giunti(c,W,Q)},1),pietraUrl,(c,im,W,Q)=>{for(let j=0;j<4;j++)for(let i=0;i<4;i++){c.save();c.translate((i+.5)*W/4,(j+.5)*Q/4);c.scale(i&1?-1:1,j&1?-1:1);c.drawImage(im,-W/8,-Q/8,W/4,Q/4);c.restore()}
 c.globalCompositeOperation='color';c.globalAlpha=1;c.fillStyle=base;c.fillRect(0,0,W,Q);c.globalCompositeOperation='multiply';c.globalAlpha=.35;c.fillRect(0,0,W,Q);c.globalCompositeOperation='source-over';c.globalAlpha=1;giunti(c,W,Q)})
/** intonaco chiaro del palazzo: 6 x 6 m */
const intonaco=(a,b)=>tex(512,512,(c,W,Q)=>{const r=dice(43);c.fillStyle=a;c.fillRect(0,0,W,Q);for(let i=0;i<120;i++){const x=r()*W,y=r()*Q,R=30+r()*110,g=c.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,b+(.03+r()*.09)+')');g.addColorStop(1,b+'0)');c.fillStyle=g;c.fillRect(x-R,y-R,2*R,2*R)}for(let i=0;i<60;i++){c.fillStyle=b+(.02+r()*.05)+')';c.fillRect(r()*W,r()*Q,2+r()*5,60+r()*200)}grit(c,W,Q,14000,.07,3)},1)
/** sedici finestre viste da fuori: riflessi, tende, stanze accese di notte */
export const vetri=night=>tex(1024,1024,(c,W,Q)=>{const r=dice(77);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=i*256,y=j*256,on=r()<.45,t=r()
 if(night){c.fillStyle='#000';c.fillRect(x,y,256,256);if(on){const g=c.createLinearGradient(0,y,0,y+256);g.addColorStop(0,'#ffd99a');g.addColorStop(1,'#b87a3c');c.fillStyle=g;c.fillRect(x,y,256,256)}}
 else{const g=c.createLinearGradient(x,y,x+256,y+256);g.addColorStop(0,'#8397a2');g.addColorStop(.45,'#3a474d');g.addColorStop(1,'#20282b');c.fillStyle=g;c.fillRect(x,y,256,256)}
 const tenda=night?on?'rgba(255,236,204,.5)':null:'rgba(232,226,212,'+(.35+r()*.3)+')';if(tenda&&t<.75){for(const s of [0,1])for(let k=0;k<7;k++){c.fillStyle=tenda;const w=7+r()*6;c.fillRect(s?x+256-(k+1)*11:x+k*11,y,w,256)}}
 if(!night&&t>.6){c.fillStyle='rgba(214,226,232,.24)';c.beginPath();c.moveTo(x+40+r()*60,y);c.lineTo(x+130+r()*60,y);c.lineTo(x+60,y+256);c.lineTo(x,y+256);c.fill()}}})
const cella=(w,h,n)=>{const g=pl(w,h),u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,(n%4+.02+.96*u.getX(i))/4,((n>>2)%4+.02+.96*u.getY(i))/4);return g}
/** marchio: rombo intrecciato */
export function rombo(c,x,y,s,col){c.save();c.translate(x,y);c.rotate(Math.PI/4);c.fillStyle=col;const q=s*.7,t=q/4.6;for(const [a,b] of [[0,0],[1,0],[0,1],[1,1]]){c.save();c.translate((a-.5)*q*1.02,(b-.5)*q*1.02);c.beginPath();c.rect(-q*.49,-q*.49,q*.98,q*.98);c.clip();for(let i=-1;i<2;i++)(a+b)%2?c.fillRect(-q/2,i*t*1.5-t/2,q,t):c.fillRect(i*t*1.5-t/2,-q/2,t,q);c.restore()}c.restore()}
export const scritta=(t,w,h,px,col='#fff',peso=700)=>tex(w,h,c=>{c.font=peso+' '+px+'px '+SANS;c.textBaseline='middle';c.fillStyle=col;const L=Math.min(c.measureText(t).width,w-h*1.3),x=(w-L-h*1.02)/2;rombo(c,x+h*.44,h*.5,h*.82,col);c.fillText(t,x+h*1.02,h*.54,L)})
/** pannello dei cambi e delle quotazioni */
export const cambi=()=>tex(512,900,(c,W,Q)=>{const g=c.createLinearGradient(0,0,0,Q);g.addColorStop(0,'#0c3f73');g.addColorStop(1,'#0a2342');c.fillStyle=g;c.fillRect(0,0,W,Q);c.fillStyle='#e9f3fb';c.fillRect(0,0,W,96);rombo(c,56,48,54,'#123f73');c.fillStyle='#123f73';c.font='700 38px '+SANS;c.textBaseline='middle';c.fillText('CAMBI E BORSA',104,50)
 const r=dice(5);['Dollaro USA','Sterlina','Franco svizzero','Yen','Dollaro CAN','Riviera 40','Oro (g)','Petrolio','BTP 10 anni','Mutuo fisso'].forEach((n,i)=>{const y=140+i*58,su=r()<.6;c.fillStyle=i%2?'#ffffff10':'#ffffff05';c.fillRect(20,y-26,W-40,52);c.fillStyle='#dcebf7';c.font='500 27px '+SANS;c.textAlign='left';c.fillText(n,36,y);c.textAlign='right';c.fillText((.6+r()*3).toFixed(3).replace('.',','),W-128,y);c.fillStyle=su?'#58e08c':'#ff7b6b';c.fillText((su?'▲ ':'▼ ')+(r()*1.6).toFixed(2).replace('.',','),W-34,y)})
 c.fillStyle='#bfe3f4';c.fillRect(20,740,W-40,136);c.fillStyle='#0c2f57';c.textAlign='left';c.font='700 32px '+SANS;c.fillText('Conto Riviera',42,780);c.font='500 24px '+SANS;c.fillText('Zero spese, carta inclusa.',42,820);c.fillText('Chiedi all’accoglienza.',42,850)})
/** schermo degli sportelli automatici, uguale per tutti: cambia mentre lo usi */
export const schermo={c:null,t:null,v:-1,
 texture(){if(!this.t){this.c=document.createElement('canvas');this.c.width=512;this.c.height=384;this.t=new T.CanvasTexture(this.c);this.t.colorSpace=T.SRGBColorSpace;this.t.anisotropy=8;this.disegna()}return this.t},
 disegna(){const c=this.c.getContext('2d'),W=512,Q=384,t=sportello.testi||['Benvenuto','Inserisci la carta','','Prelievi · Versamenti · Saldo'];this.v=sportello.versione
  const g=c.createLinearGradient(0,0,W,Q);g.addColorStop(0,'#0e5aa6');g.addColorStop(1,'#0a2c5e');c.fillStyle=g;c.fillRect(0,0,W,Q);c.fillStyle='#f3f8fc';c.fillRect(0,0,W,66);rombo(c,44,33,40,'#0d4384');c.fillStyle='#0d4384';c.font='700 27px '+SANS;c.textAlign='left';c.textBaseline='middle';c.fillText('BANCA NAZIONALE',80,35)
  c.textAlign='center';c.fillStyle='#fff';t.forEach((s,i)=>{c.font=(i===0?'700 40px ':i===2?'700 46px ':'500 27px ')+SANS;c.fillStyle=i===2?'#ffd98a':'#fff';c.fillText(s||'',W/2,[118,176,240,318][i],W-40)});for(const s of [0,1])for(let i=0;i<3;i++){c.fillStyle='#ffffff2e';c.beginPath();c.roundRect(s?W-74:12,[150,214,278][i],62,34,8);c.fill()}this.t&&(this.t.needsUpdate=true)}
}
const tasti=()=>tex(256,256,(c,W,Q)=>{c.fillStyle='#8d9296';c.fillRect(0,0,W,Q);['1','2','3','ANN','4','5','6','CORR','7','8','9','OK','','0','',''].forEach((k,i)=>{const x=10+i%4*61,y=10+(i>>2)*61;c.fillStyle=i%4===3?['#c0392b','#d9a520','#2e9b4f','#6d7276'][i>>2]:'#dfe3e5';c.beginPath();c.roundRect(x,y,53,53,7);c.fill();c.fillStyle=i%4===3?'#fff':'#1c2023';c.font='700 '+(k.length>1?17:30)+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(k,x+26,y+28)})})
/** lo sportello automatico: P(materiale,geometria,x,y,z,giri) lavora in coordinate della macchina, il davanti guarda +z */
export function macchina(P,M,incasso){
 if(!incasso){P(M.corpo,rb(.8,1.02,.66,.03),0,.55,-.12);P(M.scuro,rb(.72,.14,.04,.02),0,.86,.2);P(M.nero,bx(.8,.05,.6),0,.025,-.12);P(M.corpo,rb(.8,.66,.52,.05),0,1.4,-.2);P(M.corpo,rb(.86,.09,.74,.03),0,1.71,-.1);for(const s of [-1,1])P(M.corpo,rb(.06,.62,.7,.02),s*.4,1.36,-.08)}
 else{for(const [w,h,x,y] of [[1.12,.1,0,1.73],[1.12,.1,0,.65],[.1,1.18,-.51,1.19],[.1,1.18,.51,1.19]])P(M.cornice,rb(w,h,.12,.02),x,y,.03);P(M.corpo,bx(.94,1.02,.05),0,1.19,-.24);for(const s of [-1,1])P(M.corpo,bx(.05,1.02,.26),s*.455,1.19,-.12);P(M.luce,bx(.7,.09,.03),0,1.62,-.18)}
 // visore inclinato, lettore, tastiera, bocche delle banconote e degli scontrini
 P(M.scuro,rb(.62,.42,.05,.02),-.04,1.34,.02,0,-.2);P(M.video,pl(.42,.315),-.1,1.345,.048,0,-.2);for(const s of [-1,1])for(let i=0;i<4;i++)P(M.acciaio,rb(.03,.026,.02,.006),-.1+s*.245,1.24+i*.065,.055-i*.013,0,-.2)
 P(M.nero,rb(.13,.1,.06,.015),.21,1.3,.045,0,-.2);P(M.verde,bx(.1,.014,.02),.21,1.305,.072,0,-.2);P(M.verde2,bx(.13,.05,.02),.21,1.22,.056,0,-.2);P(M.nero,rb(.13,.05,.05,.01),.21,1.44,.02,0,-.2)
 P(M.corpo,rb(.78,.05,.34,.02),0,1.09,.12,0,.28);P(M.tasti,pl(.24,.24).rotateX(-H),-.08,1.125,.13,0,.28);P(M.acciaio,rb(.2,.03,.2,.01),.2,1.115,.12,0,.28);for(const s of [-1,1])P(M.acciaio,rb(.02,.1,.26,.008),-.08+s*.14,1.15,.12,0,.28)
 P(M.nero,bx(.46,.055,.03),-.02,.985,.285);P(M.acciaio,rb(.52,.02,.05,.006),-.02,1.018,.29);P(M.acciaio,rb(.52,.02,.05,.006),-.02,.952,.29)
}
/** materiali comuni a sala e strada */
export function materialiBanca(B){const {lit}=B
 return {gran:std(0xffffff,.78,0,{map:granito()}),lucido:std(0xd9d6d2,.34,0,{map:granito('#99928a')}),pietra:std(0xb9ad9f,.82),bronzo:std(0x3d3129,.4,.62),bronzo2:std(0x2a221d,.45,.6),ottone:std(0xb98f45,.28,.95),acciaio:std(0xc3c7ca,.28,.92),nero:std(0x141517,.5,.2),scuro:std(0x2b2e33,.42,.35),corpo:std(0xb4b7ba,.42,.25),cornice:std(0xdfe1e2,.34,.3),
  luce:lit(std(0xffffff,.4,0,{emissive:0xdfeaff}),1.3,2),verde:lit(std(0x0d2a14,.4,0,{emissive:0x46ff7a}),1.6,1.8),verde2:std(0x2fae57,.3,.1),tasti:std(0xffffff,.45,.1,{map:tasti()}),video:lit(std(0x05080c,.12,0,{emissive:0xffffff,emissiveMap:schermo.texture()}),1,1.05),glass:pane(0xb7c6c2,.1)}
}
function build(){
 const B=yard(),{put,lit}=B,M=materialiBanca(B),e=(m,g,x,y,z,...q)=>put(E,m,g,x,Y+y,z,...q),BOX=(m,x0,x1,y0,y1,z0,z1,per)=>e(m,per?tiled(x1-x0,y1-y0,z1-z0,per):bx(x1-x0,y1-y0,z1-z0),(x0+x1)/2,(y0+y1)/2,(z0+z1)/2),G3=[3.2,3.2]
 const na=vetri(1);Object.assign(M,{crema:std(0xffffff,.9,0,{map:intonaco('#e8dfcb','rgba(120,98,66,')}),giallo:std(0xffffff,.9,0,{map:intonaco('#dcbf83','rgba(120,78,34,')}),vetro:lit(std(0xffffff,.09,.25,{map:vetri(0),emissive:0xffffff,emissiveMap:na}),.05,.95),coppi:std(0xffffff,.85,0,{map:tex(512,512,(c,W,Q)=>{const r=dice(7);c.fillStyle='#7a4632';c.fillRect(0,0,W,Q);for(let j=0;j<8;j++)for(let i=0;i<16;i++){const k=.75+r()*.45,g=c.createLinearGradient(i*32,0,i*32+32,0);g.addColorStop(0,'rgb('+(92*k|0)+','+(50*k|0)+','+(34*k|0)+')');g.addColorStop(.5,'rgb('+(184*k|0)+','+(104*k|0)+','+(74*k|0)+')');g.addColorStop(1,'rgb('+(84*k|0)+','+(44*k|0)+','+(30*k|0)+')');c.fillStyle=g;c.fillRect(i*32,j*64,32,60)}},1)}),ferro:std(0x1b1c1e,.5,.5),persiana:std(0x3d4a43,.7),oro:null})
 const Z0=FRONTE+.3,W2=CAMPATE*PASSO/2,A=PASSO/2
 // ---- corpo del palazzo: muri, fianchi, retro, cornicione, tetto ----
 {
  const TOP=20.6,C=-3.2,DP=82.4,W=88.8,at=(m,g,y)=>e(m,g,0,y,C)
  // il fronte è costruito a parte: qui fianchi e retro
  const giro=(y0,y1,m,per)=>{for(const s of [-1,1])BOX(m,s>0?44:-44.4,s>0?44.4:-44,y0,y1,-44.4,38,per);BOX(m,-44.4,44.4,y0,y1,-44.4,-44,per)}
  giro(0,4.6,M.gran,G3);giro(4.6,TOP,M.crema,[6,6])
  const cor=(y0,y1,o,m=M.pietra)=>{at(m,ribbon(W,DP,.05,y0,y1,o,3),0);const a=ring(W,DP,.05,-.1,o,1),b=ring(W,DP,.05,-.1,o,0);at(m,a,y1);at(m,b,y0)}
  cor(4.5,4.75,.12);cor(10.05,10.3,.2);cor(15.2,15.42,.12);cor(19.7,20.05,.22);cor(20.05,20.35,.5);cor(20.35,20.75,.86)
  for(let x=-43.8;x<=43.9;x+=1.2){e(M.pietra,bx(.26,.3,.5),x,20.02,38.45)}
  for(const s of [-1,1])for(let z=-43;z<=37;z+=1.2)e(M.pietra,bx(.5,.3,.26),s*44.65,20.02,z)
  // tetto a padiglione in coppi
  {const a=[45.2,38.9,-45.3],b=[37,30.4,-37],h=[20.75,23.9],P=[],U=[],q=(p,r,s,t,u,v)=>{for(const [k,m,n] of [[p,0,0],[r,u,0],[s,u-1.4,v],[p,0,0],[s,u-1.4,v],[t,1.4,v]]){P.push(...k);U.push(m,n)}};const L=[-a[0],a[0]],l=[-b[0],b[0]]
   q([L[0],h[0],a[1]],[L[1],h[0],a[1]],[l[1],h[1],b[1]],[l[0],h[1],b[1]],38,3.6);q([L[1],h[0],a[2]],[L[0],h[0],a[2]],[l[0],h[1],b[2]],[l[1],h[1],b[2]],38,3.6);q([L[1],h[0],a[1]],[L[1],h[0],a[2]],[l[1],h[1],b[2]],[l[1],h[1],b[1]],36,3.6);q([L[0],h[0],a[2]],[L[0],h[0],a[1]],[l[0],h[1],b[1]],[l[0],h[1],b[2]],36,3.6)
   put(E,M.coppi,geo(P,null,U),0,Y,0);BOX(M.pietra,-37.2,37.2,23.7,24.1,-37.2,30.6);for(const [x,z] of [[-30,20],[-12,24],[14,22],[31,18],[-20,-20],[18,-24]]){BOX(M.crema,x-.8,x+.8,23.4,26,z-.5,z+.5);BOX(M.pietra,x-.95,x+.95,26,26.2,z-.65,z+.65)}}
  // finestre dei fianchi e del retro
  let n=3;const fin=(x,y,z,ry,h)=>{const s=Math.sin(ry),c=Math.cos(ry),p=(m,g,u,v,w)=>e(m,g,x+u*c+w*s,y+v,z-u*s+w*c,ry);p(M.vetro,cella(1.4,h,n=(n*7+5)%16),0,h/2,.03);for(const k of [-.72,0,.72])p(M.bronzo,bx(.07,h,.08),k,h/2,.05);for(const k of [0,h*.7,h])p(M.bronzo,bx(1.5,.07,.08),0,k,.05);for(const k of [-.86,.86])p(M.pietra,bx(.22,h+.1,.16),k,h/2,.06);p(M.pietra,bx(2.2,.26,.34),0,h+.2,.14);p(M.pietra,bx(2.1,.16,.3),0,-.12,.13)}
  for(const [y,h] of [[1.3,2.5],[6,2.8],[11.4,2.8],[16.2,2.5]]){for(let x=-41;x<=41.1;x+=5.12)fin(x,y,-44.4,Math.PI,h);for(const s of [-1,1])for(let z=-41;z<=35;z+=5.4)fin(s*44.4,y,z,s*H,h)}
 }
 /** muro forato: fasce piene sopra e sotto, maschi fra i vani [centro,larghezza] */
 const forata=(m,x0,x1,y0,y1,a,b,vani,per,z=Z0,sp=.5)=>{if(a>y0)BOX(m,x0,x1,y0,a,z-sp,z,per);if(y1>b)BOX(m,x0,x1,b,y1,z-sp,z,per);let x=x0;for(const [c,w] of [...vani,[x1,0]]){if(c-w/2>x+.01)BOX(m,x,c-w/2,a,b,z-sp,z,per);x=c+w/2}}
 let nv=1
 /** finestra vera: infisso arretrato nel vano, mostra di pietra, davanzale; tipo 1 timpano, 0 cimasa */
 const finestra=(x,y,w,h,tipo,z=Z0)=>{
  e(M.vetro,cella(w,h,nv=(nv*5+3)%16),x,y+h/2,z-.24);for(const k of [-w/2+.04,0,w/2-.04])e(M.bronzo,bx(.08,h,.1),x+k,y+h/2,z-.2);for(const k of [.04,h*.68,h-.04])e(M.bronzo,bx(w,.08,.1),x,y+k,z-.2)
  for(const s of [-1,1]){e(M.pietra,bx(.3,h+.05,.16),x+s*(w/2+.15),y+h/2,z+.05);e(M.pietra,bx(.12,h+.05,.24),x+s*(w/2+.26),y+h/2,z+.06);e(M.pietra,rb(.2,.5,.34,.05),x+s*(w/2+.3),y+h+.02,z+.12)}
  e(M.pietra,bx(w+.7,.34,.2),x,y+h+.17,z+.06);e(M.pietra,bx(w+1.15,.12,.5),x,y+h+.4,z+.2);e(M.pietra,bx(w+.9,.14,.42),x,y-.08,z+.16);for(const s of [-1,1])e(M.pietra,rb(.22,.36,.26,.06),x+s*(w/2+.12),y-.32,z+.1)
  if(tipo){const L=(w+1.15)/2,q=.62,a=Math.atan2(q,L),l=Math.hypot(L,q);for(const s of [-1,1])e(M.pietra,bx(l+.06,.13,.5),x+s*L/2,y+h+.46+q/2,z+.2,0,0,-s*a);const t=geo([-L+.1,0,0,L-.1,0,0,0,q-.05,0],null,[0,0,1,0,.5,1]);e(M.pietra,t,x,y+h+.46,z+.1)}
  else e(M.pietra,bx(w+.95,.1,.4),x,y+h+.52,z+.15)
 }
 // ---- piano terra della banca: pilastri, vetrate a doppia altezza ----
 {
  for(let i=0;i<=CAMPATE;i++){const x=(i-4)*PASSO,g=i>=7?1.5:1.24
   BOX(M.gran,x-g/2-.1,x+g/2+.1,0,.98,37.86,Z0+.92,G3);BOX(M.pietra,x-g/2-.06,x+g/2+.06,.98,1.08,37.9,Z0+.88);BOX(M.gran,x-g/2,x+g/2,1.08,7.3,37.9,Z0+.82,G3)
   for(const [a,b,o] of [[7.3,7.42,.05],[7.42,7.74,.02],[7.74,7.86,.08],[7.86,8.02,.16]])BOX(M.pietra,x-g/2-o,x+g/2+o,a,b,37.9,Z0+.82+o)}
  // trabeazione con l'insegna
  BOX(M.gran,-W2-.75,W2+.75,8.02,8.5,37.5,Z0+.78,G3);BOX(M.pietra,-W2-.78,W2+.78,8.5,8.6,37.5,Z0+.86);BOX(M.gran,-W2-.75,W2+.75,8.6,9.75,37.5,Z0+.74,G3);for(const [a,b,o] of [[9.75,9.87,.1],[9.87,10.02,.24],[10.02,10.22,.42]])BOX(M.pietra,-W2-.75-o*.5,W2+.75+o*.5,a,b,37.5,Z0+.74+o)
  const ins=scritta('BANCA NAZIONALE',2048,200,150),oro=lit(std(0xd8ab52,.24,.85,{map:ins,alphaTest:.5,emissive:0xffc868,emissiveMap:ins}),.12,1.2),bordo=std(0x8a6528,.35,.85,{map:ins,alphaTest:.5});B.relief(E,oro,bordo,9.2,.9,-1.4,Y+9.16,Z0+.75,0,.13,9)
  for(let i=0;i<CAMPATE;i++){const x=campata(i),w=PASSO-1.24,a=x-w/2,b=x+w/2,z=38,V=(m,x0,x1,y0,y1,d=.14)=>BOX(m,x0,x1,y0,y1,z-d/2,z+d/2)
   V(M.bronzo,a,b,3.95,4.95,.22);V(M.bronzo,a+.08,b-.08,4.1,4.8,.3);V(M.bronzo2,a,b,3.9,3.97,.34);V(M.bronzo2,a,b,4.93,5,.34)
   // vetrata alta: quattro ante e barra
   for(let k=0;k<=4;k++)V(M.bronzo,a+w*k/4-.05,a+w*k/4+.05,5,7.95);V(M.bronzo,a,b,7.87,8.02);V(M.bronzo,a,b,5,5.1);e(M.bronzo,cy(.022,.022,w,8).rotateZ(H),x,5.95,z+.1);if(i<7)e(M.glass,pl(w,2.85),x,6.5,z);else e(M.vetro,cella(w,2.85,6),x,6.5,z-.05)
   if(i===7)continue
   for(const u of [a+.05,b-.05])V(M.bronzo,u-.06,u+.06,0,3.95,.18)
   if(i===2){ // tamburo della porta girevole
    const R=GIREVOLE.r;e(M.glass,pl(w,.86),x,3.5,z);V(M.bronzo,a,b,3,3.1,.2);for(const s of [-1,1])e(M.glass,pl(w/2-R+.02,3),x+s*(w/4+R/2),1.5,z)
    e(M.bronzo,cy(R+.1,R+.1,.46,48),x,2.78,z);e(M.bronzo2,cy(R+.14,R+.14,.05,48),x,2.56,z);e(M.bronzo2,cy(R+.14,R+.14,.05,48),x,3.02,z);e(M.luce,cy(.09,.09,.02,16),x+.6,2.53,z);e(M.luce,cy(.09,.09,.02,16),x-.6,2.53,z)
    for(const s of [-1,1]){const L=[];for(let k=0;k<=14;k++){const t=-.72+k/14*1.44;L.push([x+s*Math.cos(t)*R,z+Math.sin(t)*R])}e(M.glass,fence(L,.1,2.55),0,0,0);e(M.bronzo,fence(L,0,.14),0,0,0);e(M.bronzo,fence([...L].reverse(),0,.14),0,0,0);for(const t of [-.72,0,.72])e(M.bronzo,bx(.07,2.55,.07),x+s*Math.cos(t)*R,1.28,z+Math.sin(t)*R)}
    e(M.scuro,cy(R-.02,R-.02,.012,48),x,.012,z)}
   else if(i===1){ // porta a due ante
    const l=ANTE.x-ANTE.w/2,r=ANTE.x+ANTE.w/2;V(M.bronzo,a,b,2.72,2.84,.2);e(M.glass,pl(w,1.1),x,3.4,z);for(const u of [l,r])V(M.bronzo,u-.05,u+.05,0,2.72,.2);e(M.glass,pl(l-a,2.7),(a+l)/2,1.36,z);if(b-r>.1)e(M.glass,pl(b-r,2.7),(b+r)/2,1.36,z);V(M.bronzo,a,l,0,.12,.18)}
   else{V(M.bronzo,a,b,2.72,2.84,.2);V(M.bronzo,x-.05,x+.05,0,2.72);e(M.glass,pl(w,3.85),x,1.97,z);V(M.bronzo,a,b,0,.14,.18)}
  }
  // schermi e manifesti dietro i vetri
  const q=lit(std(0x05080c,.2,0,{emissive:0xffffff,emissiveMap:cambi()}),.75,1);for(const [x,s] of [[campata(3)+.95,1],[campata(1)-1.25,.86]]){e(M.nero,rb(1.12*s,1.9*s,.07,.03),x,1.5,37.82);e(q,pl(1.04*s,1.82*s),x,1.5,37.86);e(q,pl(1.04*s,1.82*s),x,1.5,37.78,Math.PI)}
  // targhe d'ottone
  const tg=std(0xffffff,.3,.7,{map:tex(256,256,(c,W,Q)=>{c.fillStyle='#c79a4c';c.fillRect(0,0,W,Q);c.strokeStyle='#7d5a22';c.lineWidth=5;c.strokeRect(9,9,W-18,Q-18);rombo(c,W/2,62,60,'#4c3512');c.fillStyle='#4c3512';c.textAlign='center';c.font='700 24px '+SANS;c.fillText('BANCA NAZIONALE',W/2,132,W-40);c.font='500 19px '+SANS;['Sede di Riviera','Lun – Dom · 0 – 24','Fondata nel 1897'].forEach((t,i)=>c.fillText(t,W/2,166+i*26))})});for(const x of [-A*2-0,-A*4]){e(tg,pl(.62,.62),x,1.95,Z0+.85);e(M.ottone,rb(.66,.66,.03,.01),x,1.95,Z0+.83)}
  // telecamere
  for(const [x,y] of [[2*PASSO,3.7],[-4*PASSO,3.9],[4*PASSO+.1,3.8],[-3*PASSO,3.6]]){e(M.cornice,rb(.12,.2,.08,.02),x,y,Z0+.86);e(M.cornice,cy(.02,.02,.22,8).rotateX(H),x,y,Z0+.98);e(M.cornice,rb(.13,.13,.36,.04),x,y-.02,Z0+1.2,.5,.2);e(M.nero,cy(.045,.045,.02,14).rotateX(H),x+.09,y-.06,Z0+1.36,.5,.2)}
 }
 // ---- bancomat su strada ----
 {
  const [x,zf]=BANCOMAT[2],w=PASSO-1.5,st=std(0xffffff,.42,.75,{map:brushed()});for(let k=0;k<3;k++)BOX(st,x-w/2+k*w/3+.01,x-w/2+(k+1)*w/3-.01,.12,3,37.9,zf-.08);BOX(M.scuro,x-w/2,x+w/2,0,.12,37.9,zf-.05)
  macchina((m,g,a,b,c,ry=0,rx=0,rz=0)=>e(m,g,x+a,b,zf-.02+c,ry,rx,rz),M,1)
  e(M.scuro,rb(.42,.72,.05,.02),x-1.15,1.32,zf-.06);e(M.acciaio,rb(.34,.12,.04,.01),x-1.15,1.02,zf-.03);e(M.video,pl(.3,.17),x-1.15,1.5,zf-.03);e(M.acciaio,rb(.4,.4,.02,.02),x+1.2,1.5,zf-.07);for(let k=1;k<4;k++)e(M.scuro,new T.TorusGeometry(.04*k,.006,6,20,1.6),x+1.16,1.5,zf-.055,0,0,-.8)
  for(let k=0;k<12;k++)e(M.bronzo,bx(w,.035,.12),x,3.98-k*.0,38.02,0,.5);for(let k=0;k<9;k++)e(M.bronzo,bx(w,.03,.12),x,3.78+k*.02-k*.0,38.05,0,.6)
  const t=tex(1024,150,(c,W,Q)=>{const g=c.createLinearGradient(0,0,0,Q);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#e6eef6');c.fillStyle=g;c.fillRect(0,0,W,Q);c.fillStyle='#123a86';c.font='italic 800 92px '+SANS;c.textBaseline='middle';c.textAlign='left';c.fillText('BANCOMAT · ATM',46,80,770);c.save();c.translate(918,75);c.rotate(Math.PI/4);c.fillRect(-42,-42,84,84);c.restore();rombo(c,918,75,56,'#fff')})
  BOX(M.cornice,x-w/2,x+w/2,3.02,3.72,38.05,zf+.28);e(lit(std(0xffffff,.4,0,{map:t,emissive:0xffffff,emissiveMap:t}),.55,1.25),pl(w-.04,.66),x,3.37,zf+.29);BOX(M.acciaio,x-w/2-.18,x+w/2+.18,2.94,3.02,38,zf+1.25);for(const u of [-1.1,1.1])e(M.luce,cy(.07,.07,.02,16),x+u,2.93,zf+.7)
  e(M.nero,new T.SphereGeometry(.09,16,10,0,7,H,H),x,2.93,zf+.5)
 }
 // ---- piani nobili sopra la banca ----
 {
  const V=[...Array(CAMPATE).keys()].map(i=>[campata(i),1.6]);forata(M.crema,-W2-.4,W2+.4,10.22,15.2,11.5,14.3,V,[6,6]);forata(M.crema,-W2-.4,W2+.4,15.2,19.9,16.2,18.7,V,[6,6])
  for(let i=0;i<=CAMPATE;i++){const x=(i-4)*PASSO;BOX(M.pietra,x-.5,x+.5,10.22,10.9,Z0-.05,Z0+.34);BOX(M.gran,x-.4,x+.4,10.9,14.7,Z0-.05,Z0+.22,G3);BOX(M.pietra,x-.52,x+.52,14.7,15.2,Z0-.05,Z0+.32);BOX(M.gran,x-.38,x+.38,15.42,19.3,Z0-.05,Z0+.18,G3);BOX(M.pietra,x-.5,x+.5,19.3,19.7,Z0-.05,Z0+.28)}
  BOX(M.pietra,-W2-.5,W2+.5,15.2,15.42,Z0-.05,Z0+.36);for(let i=0;i<CAMPATE;i++){finestra(campata(i),11.5,1.6,2.8,1);finestra(campata(i),16.2,1.6,2.5,0);BOX(M.pietra,campata(i)-.7,campata(i)+.7,10.5,11.1,Z0-.02,Z0+.06)}
  // balconi con balaustri e mensole
  for(const i of [0,7]){const x=campata(i),w=4.6;BOX(M.pietra,x-w/2,x+w/2,10.2,10.42,Z0,Z0+1.5);BOX(M.pietra,x-w/2-.06,x+w/2+.06,11.2,11.36,Z0+1.24,Z0+1.54);for(const s of [-1,1]){BOX(M.pietra,x+s*(w/2-.13)-.14,x+s*(w/2-.13)+.14,10.42,11.24,Z0+1.22,Z0+1.5);BOX(M.pietra,x+s*(w/2-.13)-.1,x+s*(w/2-.13)+.1,11.2,11.36,Z0,Z0+1.3);for(const [d,h] of [[.45,.8],[.95,.5],[1.3,.26]])e(M.pietra,rb(.34,h,.5,.1),x+s*1.5,10.2-h/2,Z0+d-.1);for(let k=0;k<4;k++)e(M.pietra,balaustro(),x+s*(w/2-.13),10.42,Z0+.2+k*.27)}for(let k=0;k<15;k++)e(M.pietra,balaustro(),x-w/2+.42+k*(w-.84)/14,10.42,Z0+1.37)}
 }
 // ---- le due ali: palazzi vicini, più semplici ----
 for(const s of [-1,1]){
  const m=s<0?M.giallo:M.crema,x0=W2+.72,x1=44.4,n=4,p=(x1-x0)/n,C=[...Array(n).keys()].map(i=>s*(x0+p*(i+.5))).sort((a,b)=>a-b),L=s<0?-x1:x0,R=s<0?-x0:x1,Z=Z0-.15
  forata(M.gran,L,R,0,5,0,3.7,C.map(c=>[c,3]),G3,Z);for(let k=0;k<8;k++)BOX(M.pietra,L,R,3.75+k*.0,3.86,Z-.02,Z+.05);BOX(M.pietra,L,R,5,5.3,Z-.1,Z+.24)
  forata(m,L,R,5.3,10.1,6.3,9,C.map(c=>[c,1.5]),[6,6],Z);forata(m,L,R,10.1,15.2,11.5,14.3,C.map(c=>[c,1.5]),[6,6],Z);forata(m,L,R,15.2,19.9,16.2,18.7,C.map(c=>[c,1.5]),[6,6],Z)
  for(const c of C){finestra(c,6.3,1.5,2.7,0,Z);finestra(c,11.5,1.5,2.8,(c*7&1)?1:0,Z);finestra(c,16.2,1.5,2.5,0,Z)
   e(M.vetro,cella(3,3.7,nv=(nv*5+3)%16),c,1.85,Z-.34);for(const u of [-1.44,0,1.44])BOX(M.bronzo,c+u-.05,c+u+.05,0,3.7,Z-.36,Z-.2);for(const y of [.05,.6,2.7,3.65])BOX(M.bronzo,c-1.5,c+1.5,y-.05,y+.05,Z-.36,Z-.2);BOX(M.pietra,c-.3,c+.3,3.7,4.4,Z-.02,Z+.2)
   for(const f of [6.3,11.5]){for(const u of [-1,1])for(let k=0;k<2;k++)BOX(M.persiana,c+u*(1.28+k*.0)-.36,c+u*1.28+.36,f+.05,f+2.6,Z+.02,Z+.09)}}
  for(let y=.55;y<3.7;y+=.62)for(let i=0;i<=n;i++){const x=s*(x0+p*i);BOX(M.gran,Math.max(L,x-(p-3.1)/2),Math.min(R,x+(p-3.1)/2),y-.27,y+.27,Z-.05,Z+.09,G3)}
  // ringhiere di ferro al primo piano
  for(const c of [C[1],C[2]]){BOX(M.pietra,c-1.3,c+1.3,11.2,11.36,Z,Z+.75);BOX(M.ferro,c-1.26,c+1.26,12.3,12.35,Z+.68,Z+.73);for(let k=0;k<=18;k++)BOX(M.ferro,c-1.24+k*.1378-.012,c-1.24+k*.1378+.012,11.36,12.32,Z+.69,Z+.715);for(const u of [-1.25,1.25])BOX(M.ferro,c+u-.015,c+u+.015,12.3,12.34,Z,Z+.7)}
 }
 // ---- marciapiede: lastre di pietra, percorso giallo, zerbini, dissuasori, vasi, rastrelliera, cestino ----
 {
  const over=n=>({polygonOffset:true,polygonOffsetFactor:-n,polygonOffsetUnits:-2*n}),q=(m,x0,x1,z0,z1,y,per=1)=>{const g=pl(x1-x0,z1-z0).rotateX(-H),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<4;i++)u.setXY(i,(p.getX(i)+(x0+x1)/2)/per,(p.getZ(i)+(z0+z1)/2)/per);put(GR,m,g,(x0+x1)/2,y,(z0+z1)/2)}
  const lastre=tex(1024,1024,(c,W,Q)=>{const r=dice(31);c.fillStyle='#5f5a56';c.fillRect(0,0,W,Q);for(let j=0;j<8;j++){let x=-(j%2)*90;while(x<W){const w=170+(r()*3|0)*42.67,k=.86+r()*.26;for(const o of [0,W]){c.fillStyle='rgb('+(152*k|0)+','+(145*k|0)+','+(138*k|0)+')';c.fillRect(x+o+1.5,j*128+1.5,w-3,125);if(x>=0)break}x+=w}}grit(c,W,Q,60000,.13,4)},1),pav=std(0xffffff,.84,0,{map:lastre,...over(1)})
  q(pav,-44.4,44.4,37.9,50.02,.279,3.2)
  const gial=std(0xffffff,.8,0,{map:tex(256,256,(c,W,Q)=>{c.fillStyle='#cfa548';c.fillRect(0,0,W,Q);for(let i=0;i<8;i++){c.fillStyle='#e3bf6a';c.fillRect(i*32+7,0,16,Q);c.fillStyle='#9d7a30';c.fillRect(i*32+23,0,3,Q)}},1),...over(2)});q(gial,BANCOMAT[2][0]-.2,BANCOMAT[2][0]+.2,39.7,47.6,.283,.4);q(gial,BANCOMAT[2][0]-1.1,BANCOMAT[2][0]+1.1,39.3,39.7,.283,.4);q(gial,BANCOMAT[2][0]-3,BANCOMAT[2][0]+3,47.6,48,.283,.4)
  const zerb=std(0x2c2b2b,.96,0,over(2));q(zerb,GIREVOLE.x-1.2,GIREVOLE.x+1.2,40,41.5,.284);q(zerb,ANTE.x-1,ANTE.x+1,38.8,40.1,.284)
  for(const x of [-17.2,-11.4,-4.8,.6,6,11.4]){e(M.nero,cy(.05,.06,.86,18),x,.43,42.6);e(M.nero,cy(.085,.085,.05,18),x,.05,42.6);e(M.nero,new T.SphereGeometry(.062,18,12),x,.93,42.6);e(M.nero,cy(.07,.07,.035,18),x,.84,42.6)}
  e(M.nero,cy(.25,.2,.78,28),-14.4,.42,42.4);for(let k=0;k<20;k++){const a=k/20*6.283;e(M.scuro,bx(.03,.74,.02),-14.4+Math.sin(a)*.25,.43,42.4+Math.cos(a)*.25,a,-.05)}e(M.nero,new T.TorusGeometry(.26,.02,8,30).rotateX(H),-14.4,.82,42.4)
  const verde=[0x3e5a2c,0x5a7338,0x7c3f2c].map(k=>std(k,.9)),terra=std(0x35291f,1),r=dice(9);for(const x of [-20.6,-18.2]){for(const [w,d,u,v] of [[1.9,.1,0,.45],[1.9,.1,0,-.45],[.1,1,.9,0],[.1,1,-.9,0]])e(M.gran,tiled(w,.62,d,G3),x+u,.31,40.4+v);e(terra,bx(1.74,.05,.84),x,.56,40.4);for(let i=0;i<150;i++){const h=r(),a=r()*6.28;e(verde[i%7===0?2:i%2],geo([-.035,0,0,.035,0,0,0,.16+h*.12,.05,.035,0,0,-.035,0,0,0,.16+h*.12,.05],null,[0,0,1,0,.5,1,1,0,0,0,.5,1]),x+(r()-.5)*1.7,.58+h*.42*(1-Math.abs(r()-.5)),40.4+(r()-.5)*.86,a,(r()-.5)*1.1,(r()-.5)*.9)}}
  for(let k=0;k<3;k++){const x=-16.6+k*.62;e(M.acciaio,new T.TorusGeometry(.24,.025,10,22,Math.PI).rotateY(H),x,.56,41.2);for(const s of [-1,1])e(M.acciaio,cy(.025,.025,.58,10),x,.28,41.2+s*.24)}
 }
 return {B,M}
}
let bal=null
const balaustro=()=>bal??=new T.LatheGeometry([[.07,0],[.07,.06],[.035,.1],[.075,.3],[.04,.5],[.035,.62],[.065,.68],[.065,.8]].map(p=>new T.Vector2(...p)),10)
/** Mette in scena la banca: open = parti che prendono la neve, dry = parti al coperto. Restituisce il passo da fare a ogni immagine */
export function bancaIn(open,dry,renderer){
 const p=BANCA,{B,M}=build(),S=sala(B,M),Z={},add=(n,to)=>{const g=Z[n]=new T.Group();g.name='banca-'+n;g.position.set(p.u,0,p.z);g.rotation.y=-p.dir*H;to.add(g);return g}
 add(E,open);add(IN,dry);add(GR,dry);add('porte',dry);add('buio',dry)
 for(const [z,o] of B.close(1)){if(o.material.transparent)o.userData.noAO=true;if(z!==E)o.castShadow=false;Z[z].add(o)}
 for(const o of S.pavimenti){o.receiveShadow=true;Z[IN].add(o);specchio.floors.push(o)}
 indoorAll(Z[IN],indoorEnv(renderer),1,.3)
 // da lontano, a sala spenta, dietro ai vetri c'è un fondo scuro
 {const b=new T.Mesh(bx(42.6,8,.05),std(0x15181a,.9));b.position.set(0,Y+4,37);Z.buio.add(b)}
 // porta girevole: quattro ante attorno al perno
 const giro=new T.Group();giro.position.set(GIREVOLE.x,Y,38);Z.porte.add(giro);{const R=GIREVOLE.r-.08,q=new T.Mesh(cy(.045,.045,2.5,14),M.bronzo);q.position.y=1.27;giro.add(q);for(let k=0;k<4;k++){const g=new T.Group();g.rotation.y=k*H;const v=new T.Mesh(pl(R-.1,2.36),M.glass);v.position.set(R/2,1.27,0);v.userData.noAO=true;g.add(v);for(const [w,h,x,y] of [[.05,2.46,R-.02,1.27],[R,.09,R/2,2.47],[R,.13,R/2,.09],[R-.2,.035,R/2,1.05]]){const o=new T.Mesh(rb(w,h,.045,.01),y===1.05?M.acciaio:M.bronzo);o.position.set(x,y,0);o.castShadow=true;g.add(o)}giro.add(g)}}
 // porta a due ante scorrevoli
 const ante=[-1,1].map(s=>{const g=new T.Group(),w=ANTE.w/2,v=new T.Mesh(pl(w-.04,2.62),M.glass);v.userData.noAO=true;g.add(v);for(const [a,b,x,y] of [[.06,2.66,-w/2+.04,0],[.06,2.66,w/2-.04,0],[w,.08,0,1.3],[w,.12,0,-1.28]]){const o=new T.Mesh(rb(a,b,.05,.01),M.bronzo);o.position.set(x,y,0);g.add(o)}for(const z of [-.07,.07]){const o=new T.Mesh(cy(.018,.018,1.7,12),M.acciaio);o.position.set(-s*(w/2-.14),.05,z);g.add(o)}g.position.set(ANTE.x+s*w/2,Y+1.36,38);Z.porte.add(g);return [g,s]})
 const [dx,dz]=place(p,ANTE.x,38);let gap=0,was=-1,ang=.785
 const quarto=x=>Math.atan2(Math.sin(x*4),Math.cos(x*4))/4
 return (sim,time,dt=0,eye)=>{
  const cam=eye?.position,n=Math.min(1,Math.max(0,cityGlow.value/1.2)),x=cam?.x??sim?.x??1e4,z=cam?.z??sim?.z??0,d=Math.hypot(p.u-x,p.z-z)
  if(Math.abs(n-was)>.004){was=n;B.glow(n)}
  Z[E].visible=d<1100;const near=d<230;for(const g of [Z[IN],Z[GR],Z.porte])g.visible=near;Z.buio.visible=!near&&d<1100;if(!near)return
  if(schermo.v!==sportello.versione)schermo.disegna()
  S.passo?.(time,dt,d)
  if(!sim)return
  // chi passa nel tamburo cammina attorno al perno e l'anta gira con lui
  const [X,W]=local(p,sim.x,sim.z),a=X-GIREVOLE.x,b=W-38,r=Math.hypot(a,b)
  if(sim.parked&&r<1.75){
   if(r<.74){const s=a||.02,k=s+Math.sign(s)*.05,l=Math.hypot(k,b)||1,[nx,nz]=place(p,GIREVOLE.x+k/l*.74,38+b/l*.74);sim.x=nx;sim.z=nz}
   const vai=quarto(-Math.atan2(b,a)+H/2-ang);ang+=vai*Math.min(1,dt*14)
  }else if(r<9)ang+=dt*.35;giro.rotation.y=ang
  const w=sim.parked&&Math.hypot(sim.x-dx,sim.z-dz)<3.6?1:0;gap+=(w-gap)*Math.min(1,dt*5);for(const [g,s] of ante)g.position.x=ANTE.x+s*(ANTE.w/4*2*.5+.0+(ANTE.w/2-.06)*gap*(s<0?1:.62))
 }
}
