// San Nicola al Mare vista e vissuta: muri di cemento a tavole, tetto a due falde, torre con la croce d'oro e le campane, vasca, giardino, navata con organo.
// Misure, posti e ostacoli stanno in chiesa.js.
import * as T from 'three'
import {yard,std,tex,rb,bx,cy,pl,stretch,tiled,pane,polished,specchio,dice,grit} from './cantiere.js'
import {indoorAll,indoorEnv} from './chiuso.js'
import {place,local} from './distributori.js'
import {cityGlow} from './light.js'
import {photo,leafFile} from './landkit.js'
import {season} from './season.js'
import {Tree} from './vendor/eztree/tree.js'
import TreeOptions from './vendor/eztree/options.js'
import {make,OAK} from './woods.js'
import {CHIESA,NAVE,RIALZO,COLMO,PORTE,ALTARE,LEGGIO,FONTE,CERI,FUNE,TELAI,BANCHI,FILE,ALBERI,GIARDINO,DISSUASORI,PANCHE,quotaTetto as qt,rito} from './chiesa.js'
const Y=.28,FL=Y+RIALZO,H=Math.PI/2,D2='esterno',IN='interno',GR='terra',PR='prato'
const memo={},once=(k,f)=>memo[k]??=f()
/** cemento a vista gettato fra tavole: 4 x 3 m, dodici tavole; rilievo=1 dà la mappa delle altezze */
const cemento=rilievo=>once('cem'+rilievo,()=>tex(1024,768,(c,W,Hh)=>{
 const r=dice(19),h=Hh/12;c.fillStyle=rilievo?'#808080':'#8e8e8c';c.fillRect(0,0,W,Hh)
 for(let j=0;j<12;j++){let x=-r()*300;while(x<W){const w=260+r()*420,k=r();for(const o of [0,W]){c.fillStyle=rilievo?'rgb('+[0,0,0].map(()=>104+k*60|0)+')':'rgba('+(k<.5?'50,50,50,':'222,222,220,')+(.015+Math.abs(k-.5)*.17)+')';c.fillRect(x+o,j*h,w,h);for(let n=0;n<13;n++){const y=j*h+r()*h;c.strokeStyle=rilievo?'rgba('+(r()<.5?'0,0,0,':'255,255,255,')+r()*.16+')':'rgba('+(r()<.6?'48,44,40,':'236,230,220,')+(.03+r()*.09)+')';c.lineWidth=.6+r()*2;c.beginPath();c.moveTo(x+o,y);c.bezierCurveTo(x+o+w*.3,y+r()*5-2.5,x+o+w*.7,y+r()*5-2.5,x+o+w,y);c.stroke()}c.fillStyle=rilievo?'#484848':'rgba(44,42,40,.16)';c.fillRect(x+o,j*h,1.6,h)}x+=w}
  c.fillStyle=rilievo?'#343434':'rgba(40,38,36,.3)';c.fillRect(0,j*h,W,1.8);if(!rilievo){c.fillStyle='rgba(240,234,224,.16)';c.fillRect(0,j*h+2,W,1.4)}}
 for(const y of [Hh*.21,Hh*.71])for(const x of [W*.125,W*.625])for(const q of [0,1]){c.fillStyle=rilievo?'#101010':q?'rgba(38,34,30,.85)':'rgba(110,104,96,.7)';c.beginPath();c.arc(x,y,q?4.6:7,0,7);c.fill()}
 if(!rilievo){for(let i=0;i<34;i++){const x=r()*W,w=6+r()*46,g=c.createLinearGradient(0,0,0,Hh);g.addColorStop(0,'rgba(46,42,38,'+r()*.13+')');g.addColorStop(1,'rgba(46,42,38,0)');c.fillStyle=g;c.fillRect(x,0,w,Hh)}grit(c,W,Hh,30000,.09,2)}else grit(c,W,Hh,16000,.12,2)
},1))
/** legno a doghe: 1,2 x 2,4 m, otto doghe orizzontali */
const doghe=(a,k0=1)=>once('doghe'+a+k0,()=>tex(1024,512,(c,W,Hh)=>{const r=dice(43),[R,G,B]=[1,3,5].map(i=>parseInt(a.slice(i,i+2),16)*k0),h=Hh/8;for(let j=0;j<8;j++){const k=.86+r()*.28;c.fillStyle='rgb('+[R,G,B].map(v=>Math.min(255,v*k)|0)+')';c.fillRect(0,j*h,W,h);for(let n=0;n<26;n++){const y=j*h+r()*h;c.strokeStyle=r()<.65?'rgba(40,18,6,'+(.05+r()*.2)+')':'rgba(255,206,150,'+(.04+r()*.12)+')';c.lineWidth=.5+r()*2;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(W*.3,y+r()*6-3,W*.7,y+r()*6-3,W,y);c.stroke()}c.fillStyle='rgba(20,9,3,.6)';c.fillRect(0,j*h,W,1.8);const x=r()*W;c.fillRect(x,j*h,2,h)}},1))
/** pietra a lastre irregolari per il sagrato: 4,8 x 4,8 m */
const lastre=()=>once('lastre',()=>tex(1024,1024,(c,W,Hh)=>{const r=dice(83);c.fillStyle='#625d57';c.fillRect(0,0,W,Hh);const n=8,h=Hh/n;for(let j=0;j<n;j++){let x=-r()*150;while(x<W){const w=150+r()*160,k=.84+r()*.26;for(const o of [0,W]){c.fillStyle='rgb('+[146,140,132].map(v=>v*k|0)+')';c.fillRect(x+o+1.5,j*h+1.5,w-3,h-3);for(let q=0;q<4;q++){c.fillStyle='rgba('+(r()<.5?'70,62,54,':'214,206,196,')+r()*.12+')';c.beginPath();c.ellipse(x+o+r()*w,j*h+r()*h,10+r()*50,6+r()*22,r()*3,0,7);c.fill()}}x+=w}}grit(c,W,Hh,60000,.12,3)},1))
/** increspature dell'acqua, mappa delle normali */
const onde=()=>once('onde',()=>{const t=tex(256,256,(c,W,Hh)=>{const d=c.createImageData(W,Hh),f=(x,y)=>{let s=0;for(const [a,b,k,p] of [[2,1,1,0],[-1,3,.8,1],[4,-2,.5,2],[-5,-3,.4,4],[7,4,.25,3],[3,-8,.22,5]])s+=Math.sin((x*a+y*b)*Math.PI*2/W+p)*k;return s};for(let y=0;y<Hh;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,dx=f(x+1,y)-f(x-1,y),dy=f(x,y+1)-f(x,y-1);d.data.set([128-dx*170,128-dy*170,255,255],i)}c.putImageData(d,0,0)},1);t.colorSpace=T.NoColorSpace;return t})
/** lastra sagomata nel piano X-Y, spessa da z0 a z1, con eventuali fori; la trama resta in metri */
function sagoma(P,z0,z1,per=[4,3],fori=[]){const s=new T.Shape(P.map(p=>new T.Vector2(...p)));for(const f of fori)s.holes.push(new T.Path(f.map(p=>new T.Vector2(...p))));const g=new T.ExtrudeGeometry(s,{depth:z1-z0,bevelEnabled:false});return stretch(g,1/per[0],1/per[1]).translate(0,0,z0)}
/** sagoma di croce: centro X, piede e testa, braccio */
const croce=(x,y0,y1,yb,l,s)=>[[x-s,y0],[x+s,y0],[x+s,yb-s],[x+l,yb-s],[x+l,yb+s],[x+s,yb+s],[x+s,y1],[x-s,y1],[x-s,yb+s],[x-l,yb+s],[x-l,yb-s],[x-s,yb-s]]
function build(){
 const B=yard(),{put,lit}=B,{x0,xc,x1,z0,z1}=NAVE,cem=(color,o)=>std(color,.9,0,{map:cemento(0),bumpMap:cemento(1),bumpScale:1.1,...o})
 const M={cem:cem(0xc4c8cc),k:cem(0xd2d2d0,{bumpScale:.9}),liscio:std(0xa9a9a6,.85,0,{map:cemento(0)}),nero:std(0x16181b,.42,.5),tetto:std(0x2e343d,.46,.55),tetto2:std(0x3a414b,.42,.6),cedro:std(0xffffff,.66,0,{map:doghe('#8f6240')}),cedro2:std(0x6b4a30,.7),scuro:std(0x2a1a10,.9),lam:std(0xffffff,.55,0,{map:doghe('#b08a60')}),vetro:pane(0xb9c6c8,.13),oro:std(0xe2b757,.24,.95,{emissive:0x6a4310}),bronzo:std(0x7a5a2c,.34,.9),terra:std(0x352a20,1),acciaio:std(0xb9bcbf,.3,.85)}
 lit(M.oro,.25,1.1);const spot=lit(std(0xffffff,.4,0,{emissive:0xffd5a0}),.5,2.8)
 const e=(m,g,x,y,z,...q)=>put(D2,m,g,x,Y+y,z,...q),box=(z,m,a,b,c,d,f,g,per=[4,3])=>put(z,m,tiled(b-a,d-c,g-f,per),(a+b)/2,(c+d)/2,(f+g)/2)
 /** falda: tavola inclinata fra due punti (X,Y assoluta), da za a zb, spessa t, sollevata di dy */
 const falda=(z,m,ax,ay,bx_,by,za,zb,t,dy=0,per=[2.4,1.2])=>{const L=Math.hypot(bx_-ax,by-ay),a=Math.atan2(by-ay,bx_-ax),g=tiled(L,t,zb-za,per);put(z,m,g,(ax+bx_)/2-Math.sin(a)*dy,(ay+by)/2+Math.cos(a)*dy,(za+zb)/2,0,0,a)}
 const q=(x,f)=>FL-.0+qt(x,f)
 // ---- tetto: due falde, colmo vetrato, lamiera aggraffata, travi lamellari sul bordo ----
 {
  const S=-24.7,E=13.4,ZF=24.5,ZB=-19.2
  falda(D2,M.tetto,S,q(S),COLMO[0]+.1,q(COLMO[0]+.1),ZB,ZF,.12,.5);falda(D2,M.scuro,S+.1,q(S+.1),COLMO[0],q(COLMO[0]),ZB+.1,ZF-.1,.4,.24)
  for(let z=ZB+.05;z<=ZF;z+=.6)falda(D2,M.tetto2,S,q(S),COLMO[0]+.1,q(COLMO[0]+.1),z-.02,z+.02,.07,.58)
  falda(D2,M.tetto,COLMO[1]-.1,q(COLMO[1],1),E,q(E,1),18.4,ZF,.12,.5);falda(D2,M.scuro,COLMO[1],q(COLMO[1],1),E-.1,q(E-.1,1),18.5,ZF-.1,.4,.24);for(let z=18.45;z<=ZF;z+=.6)falda(D2,M.tetto2,COLMO[1]-.1,q(COLMO[1]-.1,1),E,q(E,1),z-.02,z+.02,.07,.58)
  falda(D2,M.tetto,COLMO[1]-.1,q(COLMO[1],1),4.8,q(4.8,1),ZB,18.4,.12,.5);falda(D2,M.scuro,COLMO[1],q(COLMO[1],1),4.7,q(4.7,1),ZB+.1,18.4,.4,.24);for(let z=ZB+.05;z<=18.3;z+=.6)falda(D2,M.tetto2,COLMO[1]-.1,q(COLMO[1]-.1,1),4.8,q(4.8,1),z-.02,z+.02,.07,.58)
  falda(D2,M.tetto,4.3,q(4.3),13,q(13),ZB,18.5,.12,.4);falda(D2,M.scuro,4.3,q(4.3),12.9,q(12.9),ZB+.1,18.5,.3,.18);for(let z=ZB+.05;z<=18.4;z+=.6)falda(D2,M.tetto2,4.3,q(4.3),13,q(13),z-.02,z+.02,.07,.48)
  // soffitto degli sbalzi in legno
  falda(D2,M.cedro,S+.2,q(S+.2),COLMO[0],q(COLMO[0]),22.4,ZF-.15,.05,.01);falda(D2,M.cedro,S+.2,q(S+.2),x0-.4,q(x0-.4),ZB+.1,22.4,.05,.01);falda(D2,M.cedro,COLMO[1],q(COLMO[1],1),E-.2,q(E-.2,1),22.4,ZF-.15,.05,.01)
  // frontali in lamellare, cappello di metallo
  for(const [z,d] of [[ZF,.32],[ZB,.3]]){falda(D2,M.lam,S,q(S),COLMO[0]+.2,q(COLMO[0]+.2),z-d/2,z+d/2,.86,.1,[2.4,.86]);falda(D2,M.nero,S-.05,q(S-.05),COLMO[0]+.25,q(COLMO[0]+.25),z-d/2-.05,z+d/2+.05,.12,.6)}
  falda(D2,M.lam,COLMO[1]-.1,q(COLMO[1]-.1,1),E,q(E,1),ZF-.16,ZF+.16,.86,.1,[2.4,.86]);falda(D2,M.nero,COLMO[1]-.1,q(COLMO[1]-.1,1),E+.05,q(E+.05,1),ZF-.21,ZF+.21,.12,.6)
  put(D2,M.lam,tiled(.24,.8,ZF-ZB,[2.4,.8]),S,q(S)+.08,(ZF+ZB)/2);put(D2,M.nero,rb(.3,.16,ZF-ZB+.2,.05),S-.14,q(S)+.5,(ZF+ZB)/2);put(D2,M.nero,rb(.3,.16,ZF-18.4,.05),E+.05,q(E,1)+.42,(ZF+18.4)/2);put(D2,M.nero,rb(.26,.2,18.4-ZB,.05),13.05,q(13)+.2,(18.4+ZB)/2)
  // chiusura fra le due quote dietro al frontone, colmo di vetro
  put(D2,M.cem,sagoma([[4.4,q(4.4)+.2],[12.8,q(12.8)+.2],[12.8,q(12.8,1)+.2],[4.4,q(4.4,1)+.2]],18.35,18.6));const a=q(COLMO[0]),b=q(COLMO[1],1)+1.7
  for(const [z,o] of [[D2,1]]){const L=Math.hypot(2.8,a-b+.2),g=Math.atan2(b-a-.2,2.8);put(z,M.vetro,bx(L,.03,41),-3,(a+b)/2+.32,1.4,0,0,g);for(let k=0;k<=20;k++)put(z,M.nero,bx(L,.08,.07),-3,(a+b)/2+.36,-19.1+k*2.05,0,0,g);put(z,M.vetro,pl(41,1.4),COLMO[1],b-.85,1.4,H);for(let k=0;k<=20;k++)put(z,M.nero,bx(.08,1.7,.07),COLMO[1],b-.85,-19.1+k*2.05);put(z,M.nero,bx(.22,.2,41.2),COLMO[1],b+.12,1.4);put(z,M.nero,bx(.22,.2,41.2),COLMO[0],a+.5,1.4)}
  put(D2,M.cem,sagoma([[COLMO[0]-.1,a-2],[COLMO[1]+.1,b-3.6],[COLMO[1]+.1,b+.1],[COLMO[0]-.1,a+.5]],-18.4,-18.1))
 }
 // ---- facciata sulla strada: vetrata stretta, muro con la croce incisa, vetrata grande ----
 {
  const Pn=[[-19.6,FL-.6],[-11.2,FL-.6],[-11.2,q(-11.2)],[-19.6,q(-19.6)]];put(D2,M.cem,sagoma(Pn,22.15,22.3));put(D2,M.cem,sagoma(Pn,22.3,22.44,[4,3],[croce(-15.5,FL+1.1,FL+9.4,FL+7,1.75,.16)]));put(D2,M.liscio,sagoma(croce(-15.5,FL+1.1,FL+9.4,FL+7,1.75,.16),22.28,22.31))
  const vetri=(L,ys,base)=>{for(let i=0;i<L.length;i++){const x=L[i],y=q(x);put(D2,M.nero,bx(.09,y-base,.2),x,(y+base)/2,22.2);if(i){const a=L[i-1];put(D2,M.vetro,sagoma([[a,base],[x,base],[x,q(x)],[a,q(a)]],22.19,22.2));for(const t of ys)if(FL+t<q(a)-.3)put(D2,M.nero,bx(x-a,.09,.18),(a+x)/2,FL+t,22.2)}}falda(D2,M.nero,L[0],q(L[0]),L.at(-1),q(L.at(-1)),22.1,22.3,.16,-.08)}
  vetri([-22.9,-21.25,-19.65],[.06,2.6,5.2,7.6],FL);vetri([-11.15,-9.1,-7,-4.95],[4.3,7.9,11.3],FL+4.2);e(M.liscio,bx(3.4,.62,.5),-21.3,.3,22.2)
  // torre: due lame di cemento, croce d'oro, tavole di legno nella fessura
  for(const [x,h] of [[-4.3,23],[-1.7,21.8]]){put(D2,M.cem,tiled(1.2,h,3.6,[4,3]),x,Y+h/2,23.6);put(D2,M.nero,bx(1.24,.06,3.64),x,Y+h+.02,23.6)}
  for(let x=-3.62;x<-2.35;x+=.13)e(M.cedro2,bx(.075,10.4,.06),x,5.2,23.5);e(M.scuro,bx(1.4,10.4,.05),-3,5.2,23.42);e(M.oro,rb(.24,6.6,.2,.02),-3,17.2,25.5);e(M.oro,rb(2.7,.24,.2,.02),-3,18.8,25.5);for(const y of [14.6,19.9])e(M.nero,bx(1.42,.1,.1),-3,y,25.3)
  for(const y of [14.75,17.15,19.45])e(M.nero,bx(1.42,.16,.16),-3,y+.62,23.7)
  // ala destra: doghe di cedro vere, blocco basso di cemento
  const liste=(a,b,z,bot,top)=>{put(D2,M.scuro,sagoma([[a,bot(a)],[b,bot(b)],[b,top(b)],[a,top(a)]],z-.12,z-.06));let i=0;for(let x=a+.07;x<b;x+=.14,i++){const h=top(x)-bot(x);if(h>.05)put(D2,i%5===2?M.cedro2:M.cedro,tiled(.085,h,.07,[1.2,2.4]),x,bot(x)+h/2,z)}}
  const zero=()=>FL,su=()=>FL+3.5;liste(-1.08,12.5,22.5,x=>x<7.6?FL+3.6:FL+3.3,x=>q(x,1));liste(-1.08,4.7,22.5,zero,su);liste(6.9,7.6,22.5,zero,su)
  put(D2,M.cem,tiled(6,4.3,2.5,[4,3]),10.6,Y+2.15,23.65);e(M.nero,bx(6.1,.08,2.6),10.6,4.32,23.65);put(D2,M.cem,sagoma([[-1.1,FL-.6],[12.4,FL-.6],[12.4,q(12.4,1)],[-1.1,q(-1.1,1)]],22.1,22.36,[4,3],[[[4.85,FL-.58],[6.75,FL-.58],[6.75,FL+3.1],[4.85,FL+3.1]]]))
  for(const x of [4.82,6.78])put(D2,M.nero,bx(.1,3.2,.3),x,FL+1.6,22.3);put(D2,M.nero,bx(2.06,.12,.3),5.8,FL+2.5,22.3);put(D2,M.nero,bx(2.06,.12,.3),5.8,FL+3.14,22.3);put(D2,M.vetro,pl(1.86,.6),5.8,FL+2.82,22.3)
  // pensilina e bussola
  put(D2,M.nero,bx(21.4,.12,4.9),-2.8,FL+3.98,24.75);put(D2,M.tetto2,bx(21.3,.3,4.8),-2.8,FL+3.8,24.75);put(D2,M.nero,bx(21.5,.1,5),-2.8,FL+3.62,24.75);put(D2,M.cedro,tiled(21.1,.04,4.6,[2.4,1.2]),-2.8,FL+3.55,24.75);for(let x=-12.4;x<7;x+=1.9)for(const z of [23.6,26.3])if(!(z<25.4&&x>-5&&x<-1))put(D2,spot,cy(.06,.06,.03,14),x,FL+3.52,z)
  for(const x of [-10.9,-4.95]){for(const z of [22.5,23.95,25.4])put(D2,M.nero,bx(.09,3.55,.09),x,FL+1.77,z);put(D2,M.vetro,pl(3,3.4),x,FL+1.75,23.95,H);put(D2,M.nero,bx(.08,.12,3),x,FL+.06,23.95);put(D2,M.nero,bx(.08,.08,3),x,FL+2.5,23.95)}
  for(const [a,b] of [[-10.9,-9.7],[-6.1,-4.95]]){put(D2,M.vetro,pl(b-a,3.4),(a+b)/2,FL+1.75,25.4);put(D2,M.nero,bx(b-a,.12,.09),(a+b)/2,FL+.06,25.4)}for(const x of [-9.7,-7.9,-6.1])put(D2,M.nero,bx(.1,3.55,.12),x,FL+1.77,25.4);put(D2,M.nero,bx(5.95,.12,.12),-7.92,FL+2.5,25.4);put(D2,M.vetro,pl(3.6,.98),-7.9,FL+3.03,25.4)
 }
 // ---- fianco: muri di cemento, finestre alte e strette, nastro di finestre sotto il tetto ----
 const finestre=TELAI.map(z=>[z-1.95,z-.45])
 {
  const L=[z1+.44,...finestre.flat().sort((a,b)=>b-a),z0-.4];for(let i=0;i<L.length;i+=2){box(D2,M.cem,x0-.4,x0-.2,Y-.1,FL+7.4,L[i+1],L[i]);box(IN,M.k,x0-.2,x0,FL,FL+7.4,L[i+1],Math.min(L[i],22))}
  for(const [a,b] of finestre){const c=(a+b)/2;put(D2,M.vetro,pl(1.5,6.9),x0-.2,FL+3.95,c,H);for(const z of [a+.04,b-.04])put(D2,M.nero,bx(.22,7,.09),x0-.2,FL+3.9,z);for(const y of [.46,2.9,5.4,7.36])put(D2,M.nero,bx(.2,.08,1.5),x0-.2,FL+y,c);box(D2,M.cem,x0-.4,x0-.2,Y-.1,FL+.42,a,b);box(IN,M.k,x0-.2,x0,FL,FL+.42,a,b)}
  put(D2,M.vetro,pl(z1-z0,1.4),x0-.2,FL+8.2,(z0+z1)/2,H);for(let z=z0;z<=z1+.1;z+=1.333)put(D2,M.nero,bx(.16,1.5,.08),x0-.2,FL+8.2,z);for(const y of [7.47,8.93])put(D2,M.nero,bx(.3,.12,z1-z0+.4),x0-.2,FL+y,(z0+z1)/2)
  put(D2,M.lam,tiled(.34,.34,z1-z0+.8,[2.4,.6]),x0-.2,FL+9.12,(z0+z1)/2)
  // muro della navatella con le finestre basse, muro di fondo, muro alto della navata
  const R=[z1+.3,...TELAI.flatMap(z=>[z-1.4,z-2.4]),z0-.4];for(let i=0;i<R.length;i+=2){box(D2,M.cem,x1+.15,x1+.4,Y-.1,FL+5.3,R[i+1],R[i]);box(IN,M.k,x1,x1+.15,FL,FL+5.35,R[i+1],Math.min(22,R[i]))}for(const z of TELAI){const c=z-1.9;put(D2,M.vetro,pl(1,3),x1+.2,FL+1.9,c,-H);for(const u of [-.46,.46])put(D2,M.nero,bx(.16,3.1,.08),x1+.2,FL+1.9,c+u);for(const y of [.36,3.44])put(D2,M.nero,bx(.16,.08,1),x1+.2,FL+y,c);for(const [a,b] of [[-.98,.32],[3.46,5.3]]){box(D2,M.cem,x1+.15,x1+.4,FL+a,FL+b,z-2.4,z-1.4);if(b>.4||1)box(IN,M.k,x1,x1+.15,FL+Math.max(0,a),FL+b,z-2.4,z-1.4)}}
  box(D2,M.cem,x1+.15,x1+.4,FL+5.2,FL+7.3,18.4,22.36);const Bk=[[x0-.4,Y-.1],[x1+.4,Y-.1],[x1+.4,q(x1+.4)],[xc+.2,q(xc+.4)],[xc+.2,q(xc+.2,1)],[COLMO[1],q(COLMO[1],1)],[COLMO[0],q(COLMO[0])],[x0-.4,q(x0-.4)]],F=[-15.4,-9.4,-3.4].map(x=>[[x-.5,FL+4.2],[x+.5,FL+4.2],[x+.5,FL+9.6],[x-.5,FL+9.6]]);put(D2,M.cem,sagoma(Bk,z0-.4,z0-.2,[4,3],F));put(IN,M.k,sagoma(Bk.map(([x,y])=>[Math.max(x0,Math.min(x1,x)),Math.max(FL,y)]),z0-.2,z0,[4,3],F));for(const x of [-15.4,-9.4,-3.4]){put(D2,M.vetro,pl(1,5.4),x,FL+6.9,z0-.2);for(const u of [-.46,.46])put(D2,M.nero,bx(.08,5.4,.2),x+u,FL+6.9,z0-.2);for(const y of [4.24,6.9,9.56])put(D2,M.nero,bx(1,.08,.2),x,FL+y,z0-.2)}
  put(D2,M.vetro,pl(z1-z0-3.6,1.6),xc,FL+8.95,(z0+18.4)/2,H);for(let z=z0;z<18.5;z+=1.333)put(D2,M.nero,bx(.12,1.7,.07),xc,FL+8.95,z);for(const y of [8.1,9.8])put(D2,M.nero,bx(.24,.1,z1-z0),xc,FL+y,(z0+z1)/2)
 }
 // ---- ala bassa: cemento, doghe, porta illuminata ----
 {
  put(D2,M.cem,tiled(5,4.6,10.4,[4,3]),-33.5,Y+2.3,-13.2);put(D2,M.scuro,bx(7.6,4.4,9.9),-27.2,Y+2.2,-13.4);for(let x=-30.9;x<-25.4;x+=.14)e(M.cedro,tiled(.085,3.9,.07,[1.2,2.4]),x,2.05,-8.4);put(D2,M.cem,tiled(7.6,.5,.3,[4,3]),-27.2,Y+4.2,-8.4);e(M.nero,bx(12.8,.16,10.7),-29.7,4.62,-13.2);e(M.vetro,pl(.5,2.8),-33.6,1.9,-7.96);e(M.nero,bx(.56,2.9,.06),-33.6,1.9,-8)
  const l=lit(std(0xffc98a,.6,0,{emissive:0xffb35e}),.5,1.5);e(l,pl(1.5,2.5),-24.5,1.35,-8.42);for(const u of [-.8,0,.8])e(M.nero,bx(.08,2.6,.1),-24.5+u,1.35,-8.36);e(M.nero,bx(1.7,.1,.1),-24.5,2.66,-8.36);e(M.vetro,pl(1.6,2.5),-24.5,1.35,-8.35)
 }
 // ---- podio, gradinata, corrimano, fioriere, vasca ----
 {
  const cap=M.liscio;put(GR,M.pav=std(0xffffff,.82,0,{map:lastre()}),tiled(21.4,.6,9,[4.8,4.8]),-2.9,Y+.3,26.7);for(let k=0;k<5;k++)put(D2,cap,rb(21.4,.12*(5-k),.4+.02,.012),-2.9,Y+.06*(5-k),31.4+k*.4-.0);
  for(const x of [-13.55,7.75]){for(const [z,h] of [[31,1.02],[33.2,.42]])e(M.nero,bx(.05,.9,.05),x,h+.03,z);e(M.nero,bx(.05,.05,2.3),x,1.17,32.1,0,.267)}
  const bordo=(a,b,c,d,h)=>{for(const z of [c,d])put(D2,cap,rb(b-a,h,.26,.02),(a+b)/2,Y+h/2,z+(z===c?.13:-.13));for(const x of [a,b])put(D2,cap,rb(.26,h,d-c,.02),x+(x===a?.13:-.13),Y+h/2,(c+d)/2);put(D2,M.terra,bx(b-a-.5,.06,d-c-.5),(a+b)/2,Y+h-.14,(c+d)/2)}
  bordo(-24,-13.7,22.4,26.4,1.05);bordo(7.9,19.4,24.9,33,.92);bordo(-25.7,-23.4,-7.9,22,.7)
  // vasca
  for(const [x,z,w,d] of [[-25.4,36,23.4,.36],[-25.4,26.6,23.4,.36],[-36.9,31.3,.36,9.7],[-13.9,31.3,.36,9.7]])put(D2,cap,rb(w,.36,d,.02),x,Y+.18,z);put(D2,M.fondo=std(0x2f3a38,.9),bx(22.8,.05,9.2),-25.4,Y+.06,31.3)
 }
 // ---- arredi del sagrato: panchine, fioriere, cestino, dissuasori, biciclette ----
 {
  for(const [x,z,a] of PANCHE){const s=Math.sin(a),c=Math.cos(a),P=(m,g,u,y,w)=>e(m,g,x+u*c+w*s,y,z-u*s+w*c,a);P(M.liscio,rb(2.6,.13,.62,.02),0,.44,0);for(const k of [-.95,.95])P(M.liscio,rb(.34,.38,.54,.02),k,.19,0);for(let k=0;k<5;k++)P(M.cedro,tiled(1.5,.035,.09,[2.4,.6]),0,.52,-.22+k*.11)}
  for(const x of [-1.9,9.4]){put(D2,M.liscio,rb(2.6,.62,1.1,.03),x,Y+.31,40.8);put(D2,M.terra,bx(2.4,.04,.9),x,Y+.61,40.8)}
  e(M.nero,rb(.52,.94,.52,.03),-13,.47,40.6);for(let k=0;k<7;k++)for(const s of [-1,1]){e(M.tetto2,bx(.05,.74,.02),-13.21+k*.07,.46,40.6+s*.27);e(M.tetto2,bx(.02,.74,.05),-13+s*.27,.46,40.39+k*.07)}
  for(const [x,z] of DISSUASORI){e(M.nero,cy(.055,.055,.95,16),x,.48,z);e(M.acciaio,cy(.057,.057,.05,16),x,.86,z)}
  const tubo=(m,a,b,r=.014)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d);put(D2,m,cy(r,r,l,8).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...d).normalize())),(a[0]+b[0])/2,Y+(a[1]+b[1])/2,(a[2]+b[2])/2)}
  const C=[0x7a1f22,0x22364d,0x20362a,0x8a8d90,0xb98a2e].map(k=>std(k,.35,.35)),gomma=std(0x141414,.9)
  for(let i=0;i<5;i++){const x=18+i*1.15,z=40.4;e(M.acciaio,new T.TorusGeometry(.36,.024,8,20,Math.PI),x-.3,.45,z);for(const s of [-.36,.36])e(M.acciaio,cy(.024,.024,.46,10),x-.3+s,.23,z)
   const P=(u,y)=>[x+.12+(y-.34)*.12,y,z+u];for(const u of [-.52,.52]){e(gomma,new T.TorusGeometry(.33,.018,8,34),x+.12,.35,z+u,H);e(M.acciaio,cy(.025,.025,.08,10).rotateZ(H),x+.12,.35,z+u);for(let k=0;k<9;k++)tubo(M.acciaio,[x+.12,.35,z+u],[x+.12,.35+Math.cos(k*.7)*.32,z+u+Math.sin(k*.7)*.32],.0025)}
   const m=C[i];tubo(m,P(-.52,.35),P(-.12,.78));tubo(m,P(-.12,.3),P(-.2,.84));tubo(m,P(-.12,.3),P(.34,.76));tubo(m,P(-.17,.76),P(.34,.82));tubo(m,P(.52,.35),P(.32,.92));tubo(m,P(-.52,.35),P(-.12,.3));tubo(M.nero,P(.32,.92),P(.3,1.02));tubo(M.nero,[x-.12,1.02,z+.3],[x+.44,1.02,z+.3]);e(M.nero,rb(.13,.05,.26,.02),x+.17,.9,z-.21);e(M.acciaio,cy(.09,.09,.015,18).rotateZ(H),x+.08,.3,z-.12)}
 }
 // ---- terra: lastre, prato, vialetti ----
 {
  const over=n=>({polygonOffset:true,polygonOffsetFactor:-n,polygonOffsetUnits:-2*n}),piano=(m,a,b,c,d,y,per,dove=GR)=>{const g=pl(b-a,d-c).rotateX(-H),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<4;i++)u.setXY(i,(p.getX(i)+(a+b)/2)/per,(p.getZ(i)+(c+d)/2)/per);put(dove,m,g,(a+b)/2,y,(c+d)/2)}
  const pav=std(0xffffff,.84,0,{map:lastre(),...over(1)}),t=photo('erba_d'),n=photo('erba_n',false);for(const k of [t,n])k.wrapS=k.wrapT=T.RepeatWrapping;const prato=std(0xb9c7a0,.95,0,{map:t,normalMap:n,...over(2)})
  piano(pav,-50.02,50.02,-50.02,50.02,.279,4.8);for(const [a,b,c,d] of GIARDINO){piano(prato,a,b,c,d,.284,4,PR);for(const z of [c,d])put(GR,M.liscio,bx(b-a+.2,.1,.12),(a+b)/2,Y+.03,z);for(const x of [a,b])put(GR,M.liscio,bx(.12,.1,d-c),x,Y+.03,(c+d)/2)}
  piano(pav,27.6,30,-43,30,.288,4.8);piano(pav,-43,43,-34.8,-32.6,.288,4.8);piano(prato,-40.5,-27,-6.5,24.4,.284,4,PR);piano(pav,-34.6,-33,-6.5,24.4,.288,4.8)
 }
 return {B,M,finestre,q,box,falda}
}
/** l'interno: telai, soffitto di legno, banchi, altare, organo */
function dentro({B,M,finestre,q,falda}){
 const {put,lit}=B,{x0,xc,x1,z0,z1}=NAVE,I={cem:M.k,legno:std(0xffffff,.56,0,{map:doghe('#8c5a38')}),banco:std(0xffffff,.44,0,{map:doghe('#87562f')}),rovere:std(0xffffff,.52,0,{map:doghe('#8f6640')}),scuro:std(0x3b2012,.6),nero:std(0x17181a,.45,.5),acciaio:std(0xd3d5d6,.2,.95),stagno:std(0xc9ccd0,.24,.92),pietra:std(0xffffff,.55,0,{map:tex(512,512,(c,W,Hh)=>{const r=dice(97);c.fillStyle='#c9c4ba';c.fillRect(0,0,W,Hh);for(let i=0;i<90;i++){c.fillStyle='rgba('+(r()<.5?'120,112,102,':'244,240,232,')+r()*.12+')';c.beginPath();c.ellipse(r()*W,r()*Hh,10+r()*70,4+r()*22,r()*3,0,7);c.fill()}grit(c,W,Hh,16000,.12,2)},1)}),lino:std(0xf0ede4,.9),cera:std(0xf3e9d2,.5,0,{emissive:0x6a4a20,emissiveIntensity:.5}),oro:std(0xd9ae4e,.26,.95),rosso:std(0x6b1418,.7),libro:std(0x5a1a24,.8),carta:std(0xe9e3d3,.9),
  faro:lit(std(0xffffff,.4,0,{emissive:0xffd9a6}),1.6,2.8)}
 const i_=(m,g,x,y,z,...o)=>put(IN,m,g,x,FL+y,z,...o),box=(m,a,b,c,d,f,g,per=[4,3])=>put(IN,m,tiled(b-a,d-c,g-f,per),(a+b)/2,FL+(c+d)/2,(f+g)/2)
 // ---- soffitti di legno, telai di cemento ----
 falda(IN,I.legno,x0-.2,q(x0-.2),COLMO[0],q(COLMO[0]),z0,z1,.05,-.03,[2.4,1.2]);falda(IN,I.legno,COLMO[1],q(COLMO[1],1),xc,q(xc,1),z0,z1,.05,-.03,[2.4,1.2]);falda(IN,I.legno,xc,q(xc+.21),x1,q(x1),z0,z1,.05,-.03,[2.4,1.2])
 for(const z of [z1-.35,...TELAI,z0+.35]){
  const w=z===z1-.35||z===z0+.35?.5:.66,a=z-w/2,b=z+w/2;if(z<z1-1)box(I.cem,x0,x0+.85,0,8.9,a,b,[4,3]);falda(IN,I.cem,x0,q(x0),COLMO[0]+.25,q(COLMO[0]+.25),a,b,1.05,-.56,[4,3]);falda(IN,I.cem,COLMO[1]-.25,q(COLMO[1]-.25,1),xc+.1,q(xc+.1,1),a,b,.95,-.5,[4,3])
  box(I.cem,COLMO[0]-.1,COLMO[0]+.4,14.2,15.9,a,b);box(I.cem,COLMO[1]-.4,COLMO[1]+.1,11.8,14.6,a,b);box(I.cem,COLMO[0],COLMO[1],12.6,13.2,a+.08,b-.08)
  if(z<14)box(I.cem,xc-.42,xc+.42,0,10.5,z-.42,z+.42);falda(IN,I.cem,xc,q(xc+.21),x1,q(x1),a+.06,b-.06,.7,-.4,[4,3]);if(z<z1-1)box(I.cem,x1-.5,x1,0,5,a+.06,b-.06)
 }
 // fascia di cemento sopra gli archi della navatella, trave alta
 box(I.cem,xc-.2,xc+.2,5.5,8.05,z0,z1);box(I.cem,xc-.22,xc+.22,9.86,10.7,z0,z1);box(I.cem,x0,x0+.3,7.4,7.56,z0,z1)
 // muro dell'altare e parete di fianco alle vetrate
 put(IN,I.cem,sagoma([[-19.6,FL],[-11.2,FL],[-11.2,q(-11.2)],[-19.6,q(-19.6)]],21.95,22.15));put(IN,I.cem,sagoma([[xc,FL],[4.85,FL],[4.85,FL+3.1],[6.75,FL+3.1],[6.75,FL],[x1,FL],[x1,q(x1)],[xc,q(xc+.21)]],21.95,22.1))
 // ---- presbiterio: tre gradini di cemento, piano di rovere, altare ----
 for(let k=0;k<3;k++){const a=-10.2-k*.32,z=13.4+k*.36;box(I.pietra,x0,a,k*.15,k*.15+.15,z,z1,[2,2])}
 const PH=.45;put(IN,I.rovere,tiled(11.6,.012,7.4,[2.4,1.2]),-17,FL+PH+.006,18.1)
 {
  const [x,z]=ALTARE;for(const s of [-1,1])i_(I.pietra,rb(.62,.92,.86,.012),x+s*1.32,PH+.46,z);i_(I.rovere,rb(2.02,.8,.7,.01),x,PH+.44,z);i_(I.banco,bx(1.5,.56,.02),x,PH+.44,z-.36);i_(I.oro,bx(.07,.34,.02),x,PH+.46,z-.375);i_(I.oro,bx(.22,.06,.02),x,PH+.53,z-.375);i_(I.pietra,rb(3.7,.14,1.12,.015),x,PH+.99,z);i_(I.lino,rb(3.74,.018,1.16,.006),x,PH+1.07,z)
  // tovaglia che scende ai lati con le pieghe
  for(const s of [-1,1]){const g=new T.PlaneGeometry(1.16,.52,26,6),p=g.attributes.position;for(let n=0;n<p.count;n++)p.setZ(n,Math.sin(p.getX(n)*17)*.018*(.26-p.getY(n))*2);g.computeVertexNormals();i_(I.lino,g,x+s*1.885,PH+.81,z,s*H)}
  // messale, calice, candele basse
  i_(I.rovere,rb(.44,.03,.34,.008),x-.55,PH+1.11,z+.12,0,.32);i_(I.rosso,rb(.42,.035,.3,.006),x-.55,PH+1.15,z+.12,0,.32);i_(I.carta,rb(.39,.03,.27,.004),x-.55,PH+1.17,z+.12,0,.32);i_(I.oro,new T.LatheGeometry([[0,0],[.075,0],[.07,.012],[.018,.03],[.016,.09],[.028,.105],[.016,.12],[.045,.15],[.055,.21],[.05,.21],[.04,.155],[0,.14]].map(p=>new T.Vector2(...p)),24),x+.1,PH+1.08,z+.05);i_(I.oro,cy(.085,.06,.014,24),x+.42,PH+1.09,z+.1)
  for(const s of [-1,1]){i_(I.oro,cy(.05,.07,.05,20),x+s*1.55,PH+1.1,z);i_(I.cera,cy(.032,.034,.36,18),x+s*1.55,PH+1.3,z)}
  for(const u of [-3.1,3.1]){i_(I.nero,cy(.14,.17,.04,20),x+u,PH+.02,18.4);i_(I.nero,cy(.018,.022,1.05,12),x+u,PH+.55,18.4);i_(I.oro,cy(.075,.03,.05,20),x+u,PH+1.09,18.4);i_(I.cera,cy(.042,.044,.46,20),x+u,PH+1.33,18.4)}
  // croce di legno staccata dal muro
  i_(I.banco,tiled(.34,6.4,.16,[1.2,.34]).rotateX(0),x,6.35,21.62);i_(I.banco,rb(3.5,.34,.17,.01),x,7.8,21.62)
 }
 // leggio
 {const [x,z]=LEGGIO;i_(I.pietra,rb(.62,1.02,.46,.012),x,PH+.51,z);i_(I.rovere,rb(.72,.08,.56,.01),x,PH+1.05,z);i_(I.rovere,rb(.7,.05,.52,.01),x,PH+1.2,z+.02,0,.36);i_(I.carta,rb(.52,.03,.36,.004),x,PH+1.245,z+.03,0,.36);i_(I.nero,cy(.006,.006,.36,8),x+.2,PH+1.36,z-.16,0,-.5);i_(I.nero,new T.SphereGeometry(.018,10,8),x+.2,PH+1.51,z-.25)}
 // sedie accanto alla cantoria e panche dei ministri
 const sedia=(x,z,a)=>{const s=Math.sin(a),c=Math.cos(a),P=(m,g,u,y,w,rx=0)=>i_(m,g,x+u*c+w*s,y,z-u*s+w*c,a,rx);P(I.rovere,rb(.46,.04,.44,.012),0,.45,0);for(const k of [-.2,.2]){P(I.rovere,rb(.04,.45,.04,.008),k,.22,.19);P(I.rovere,rb(.04,.92,.04,.008),k,.46,-.2)}for(const y of [.62,.74,.86])P(I.rovere,rb(.38,.06,.02,.006),0,y,-.2);P(I.rosso,rb(.4,.03,.38,.012),0,.48,.01)}
 for(let k=0;k<6;k++)sedia(-5.05,14.9+k*.72,-H);
 // ---- banchi: spalliera, seduta, fianchi sagomati, leggio con i libri, inginocchiatoio ----
 {
  const s=new T.Shape();s.moveTo(.27,0);s.lineTo(.27,.4);s.quadraticCurveTo(.3,.5,.14,.52);s.quadraticCurveTo(-.08,.56,-.14,.78);s.quadraticCurveTo(-.17,.92,-.21,.95);s.quadraticCurveTo(-.31,.96,-.32,.88);s.lineTo(-.33,0);s.lineTo(.27,0);const fianco=stretch(new T.ExtrudeGeometry(s,{depth:.05,bevelSize:.01,bevelThickness:.01,bevelSegments:2,curveSegments:8}),.8,.42).translate(0,0,-.025).rotateY(-H),r=dice(3)
  for(const [x,w] of BANCHI){put(IN,I.rovere,tiled(w+.5,.02,FILE[0]-FILE.at(-1)+2.1,[2.4,1.2]),x,FL+.01,(FILE[0]+FILE.at(-1))/2-.05)
   for(const [k,z] of FILE.entries()){for(const u of [-w/2,w/2])i_(I.banco,fianco,x+u,.02,z);i_(I.banco,tiled(w,.045,.44,[2.4,.44]),x,.46,z-.02);i_(I.banco,tiled(w,.5,.035,[2.4,.5]),x,.69,z-.255,0,-.12);i_(I.banco,rb(w,.05,.075,.02),x,.945,z-.29);i_(I.banco,bx(w,.12,.03),x,.37,z+.16);i_(I.scuro,rb(w-.3,.05,.16,.02),x,.19,z-.62);
    for(let n=0,N=Math.max(2,Math.round(w/1.9));n<N;n++){const u=x-w/2+(n+.5)*w/N;i_(I.banco,bx(.62,.12,.02),u,.66,z-.4);i_(I.banco,bx(.62,.02,.11),u,.61,z-.35);for(const q of [-.15,.13])if(r()<.8)i_(r()<.7?I.libro:I.scuro,rb(.13,.19,.032,.006),u+q,.72,z-.355,0,-.1)}
    if(k===6)for(const u of [-1,1])i_(I.scuro,bx(.05,.4,.04),x+u*w*.2,.25,z)}}
  // panca lungo la navatella
  for(const z of [6,-1,-8]){i_(I.banco,tiled(.42,.05,4.6,[.42,2.4]),x1-.3,.46,z);i_(I.banco,tiled(.04,.5,4.6,[.5,2.4]),x1-.08,.72,z);for(const u of [-2.3,0,2.3])i_(I.banco,bx(.42,.44,.05),x1-.3,.22,z+u)}
 }
 // ---- cantoria: volume di cemento, ringhiera, organo a canne, consolle ----
 {
  const L=4.6;box(I.cem,-4.6,-.6,0,L,14,z1-.05);box(I.cem,-.6,3.6,2.95,L,14,z1-.05);box(I.cem,-.6,3.6,0,L,15.9,z1-.05);box(I.cem,3.35,3.75,0,L,14,z1-.05);box(I.cem,-4.75,3.95,L,L+.12,13.9,z1-.05);i_(I.scuro,pl(4.2,2.95),1.5,1.47,15.88,Math.PI)
  for(const x of [-.2,1.3,2.8])i_(I.faro,cy(.06,.06,.02,16),x,2.94,14.9)
  for(let x=-4.6;x<=3.9;x+=1.06)i_(I.nero,bx(.03,1,.03),x,L+.6,14.02);i_(I.nero,rb(8.6,.05,.06,.015),-.35,L+1.1,14.02);i_(I.nero,bx(8.6,.02,.02),-.35,L+.6,14.02);for(let z=14;z<21.8;z+=1.1)i_(I.nero,bx(.03,1,.03),-4.62,L+.6,z);i_(I.nero,rb(.06,.05,7.8,.015),-4.62,L+1.1,17.9)
  // cassa e canne: due torri ai lati e una falda che scende
  const zf=18.9,O=(m,g,x,y,z,...o)=>i_(m,g,x,L+y,z,...o);O(I.banco,tiled(7.2,1.25,2.4,[2.4,1.2]),-.5,.62,20.2);O(I.banco,rb(7.4,.09,2.6,.02),-.5,1.3,20.2);for(let k=0;k<6;k++)O(I.scuro,bx(1,.9,.02),-3.55+k*1.22,.62,18.98);
  const alto=x=>{const t=(x+4)/7;return t<.22?4.7:t>.8?4.1:4.35-(t-.22)*4.1};for(let n=0,x=-3.92;x<2.95;n++){const t=(x+4)/7,r=t<.2?.085:t>.8?.075:.05,h=alto(x)-.45-(t>=.2&&t<=.8?Math.abs(Math.sin(n*.9))*.12:Math.abs((t<.2?.1:.9)-t)*4);x+=r;O(I.stagno,cy(r,r,h,16),x,1.36+h/2,zf+.12);O(I.stagno,cy(r,.012,.26,16),x,1.47,zf+.12);O(I.nero,rb(r*1.1,.045,.02,.006),x,1.74,zf+.12-r*.93);x+=r+.012}
  for(const x of [-4,-2.5,1.55,3])O(I.banco,tiled(.1,Math.max(alto(x-.05),alto(x+.05))+.15,1.6,[1.2,.4]),x,(alto(x)+.15)/2+.65,19.7);O(I.banco,tiled(1.7,.14,1.7,[2.4,.4]),-3.25,5.5,19.7);O(I.banco,tiled(1.6,.14,1.7,[2.4,.4]),2.28,4.95,19.7);falda(IN,I.banco,-2.45,FL+L+4.62,1.5,FL+L+2.3,18.95,20.4,.12,.2,[2.4,.4]);O(I.scuro,pl(7,3.9),-.5,3,20.3,Math.PI)
  // consolle con tre tastiere, pedaliera, panca, leggio illuminato
  const cx=-.4,cz=16.3;O(I.banco,rb(1.7,.95,.62,.02),cx,.6,cz+.28);for(const s of [-1,1])O(I.banco,rb(.09,1.3,.95,.02),cx+s*.86,.77,cz+.12);O(I.banco,rb(1.7,.5,.07,.015),cx,1.38,cz+.44,0,.16);for(let k=0;k<3;k++){O(I.carta,bx(1.22,.024,.15),cx,.82+k*.07,cz-.06+k*.13);for(let n=0;n<26;n++)if(![2,6].includes(n%7))O(I.nero,bx(.014,.02,.09),cx-.57+n*.045,.84+k*.07,cz-.03+k*.13)}for(const s of [-1,1])for(let n=0;n<12;n++)O(I.carta,cy(.014,.014,.05,8).rotateX(H),cx+s*(.66+n%2*.07),.95+(n>>1)*.06,cz+.08);O(I.carta,bx(.42,.3,.008),cx,1.42,cz+.36,0,.16);O(I.banco,rb(1.2,.05,.34,.012),cx,.5,15.36);for(const s of [-1,1])O(I.banco,bx(.05,.48,.3),cx+s*.55,.24,15.36);for(let n=0;n<16;n++)O(I.scuro,bx(.03,.03,.5),cx-.5+n*.066,.05,15.85)
  // porta della sagrestia e tabelle dei canti
  i_(I.banco,tiled(.06,2.2,1,[1.2,.5]),-4.66,1.1,20.6);const c=(x,z,a)=>{i_(I.banco,rb(.72,1.15,.05,.015),x,2.25,z,a);for(let k=0;k<5;k++)i_(I.carta,bx(.56,.12,.01),x-Math.sin(a)*-.03,1.93+k*.17,z+Math.cos(a)*.03,a)};c(-2.6,13.96,Math.PI);c(x0+.06,-6.4,H)
 }
 // ---- fonte battesimale, candele votive, confessionale, Via Crucis, corda delle campane ----
 {
  const [x,z]=FONTE;i_(I.pietra,new T.LatheGeometry([[0,0],[.36,0],[.35,.06],[.2,.12],[.15,.3],[.16,.56],[.3,.68],[.52,.8],[.6,.94],[.6,1],[.53,1],[.5,.93],[0,.86]].map(p=>new T.Vector2(...p)),44),x,0,z);i_(I.oro,cy(.012,.012,.34,8),x+.1,1.15,z+.3);i_(I.oro,bx(.14,.025,.02),x+.1,1.24,z+.3)
  const [a,b]=CERI;for(const s of [-1,1])i_(I.nero,rb(.5,.05,.05,.01),a-.1,.03,b-.45+s*1.05);for(const s of [-1,1])for(const u of [-.2,.2])i_(I.nero,bx(.04,1.05,.04),a-.1+u,.52,b-.45+s*1.05);for(let k=0;k<4;k++){i_(I.nero,rb(.13,.025,2.2,.006),a+.12-k*.15,.72+k*.12,b-.45);for(let n=0;n<8;n++)i_(I.vetroR??=std(0x9c1519,.25,0,{emissive:0x5a0608,emissiveIntensity:.6}),cy(.036,.03,.075,14),a+.12-k*.15,.77+k*.12,b-1.4+n*.27)}i_(I.nero,rb(.24,.3,.2,.01),a+.12,.55,b+.75);i_(I.oro,bx(.1,.012,.01),a+.24,.66,b+.75,H)
  i_(I.banco,tiled(3.4,2.6,1.3,[2.4,1.2]),-9.4,1.3,-17.2);i_(I.scuro,pl(.95,2.05),-9.4,1.06,-16.53);for(const s of [-1,1]){i_(I.rosso,(()=>{const g=new T.PlaneGeometry(.86,2,24,1),p=g.attributes.position;for(let n=0;n<p.count;n++)p.setZ(n,Math.sin(p.getX(n)*42)*.03);g.computeVertexNormals();return g})(),-9.4+s*1.1,1.08,-16.5);i_(I.banco,rb(.12,2.7,.14,.02),-9.4+s*.58,1.35,-16.52);i_(I.banco,rb(.12,2.7,.14,.02),-9.4+s*1.68,1.35,-16.52)}i_(I.banco,rb(3.7,.16,1.5,.03),-9.4,2.68,-17.1);i_(I.oro,bx(.05,.4,.03),-9.4,3,-16.5);i_(I.oro,bx(.24,.05,.03),-9.4,3.08,-16.5)
  for(let k=0;k<5;k++){const z=TELAI[k]+2.4;i_(I.banco,rb(.05,.62,.46,.01),x0+.04,2.5,z);i_(I.oro,bx(.02,.34,.05),x0+.075,2.5,z);i_(I.oro,bx(.02,.05,.2),x0+.075,2.58,z)}
  i_(I.lino,cy(.018,.018,8.4,8),FUNE[0],5.6,FUNE[1]);i_(I.rosso,cy(.035,.035,.5,12),FUNE[0],1.5,FUNE[1]);i_(I.lino,new T.SphereGeometry(.05,12,8),FUNE[0],1.22,FUNE[1])
  i_(I.nero,cy(.19,.17,.72,22),7.6,.36,20.8)
 }
 for(const m of Object.keys(I))if(I[m].map)I[m].map.anisotropy=8
 return I
}
/** betulla e acero veri, generati con ez-tree e poi ripetuti */
function alberi(to){
 const W=[{o:make(OAK,{seed:9021,'branch.length.0':44,'branch.radius.0':.62,'branch.angle.1':38,'branch.children.0':11,'branch.length.1':11,'branch.radius.1':.5,'branch.start.1':.28,'leaves.size':1.9}),bark:0,color:0xb9cf7e},{o:make(OAK,{seed:611,'branch.length.0':36,'branch.radius.0':1,'branch.angle.1':46,'branch.children.0':9,'branch.length.1':14,'leaves.size':2.7}),bark:1,color:0x9dba6a}],time={value:0},d=new T.Object3D(),L=new T.TextureLoader()
 const foglia=L.load(leafFile('foglie_ash'));foglia.colorSpace=T.SRGBColorSpace;const corteccia=k=>tex(256,512,(c,A,B)=>{const r=dice(k?5:7);c.fillStyle=k?'#6b5c4c':'#ddd8cc';c.fillRect(0,0,A,B);for(let i=0;i<(k?260:90);i++){c.fillStyle=k?'rgba('+(r()<.6?'34,26,18,':'150,132,112,')+(.1+r()*.35)+')':'rgba(34,30,26,'+(.25+r()*.6)+')';k?c.fillRect(r()*A,r()*B,1+r()*4,20+r()*90):(c.beginPath(),c.ellipse(r()*A,r()*B,8+r()*38,1+r()*4.5,0,0,7),c.fill())}grit(c,A,B,9000,.12,2)},1)
 W.forEach((K,k)=>{
  const list=ALBERI.filter(a=>a[3]===k),opt=new TreeOptions();opt.copy(K.o);const t=new Tree(opt);t.generate();const G=[t.branchesMesh.geometry,t.leavesMesh.geometry];G[1].computeBoundingBox();const s=1/G[1].boundingBox.max.y;for(const g of G)g.scale(s,s,s)
  const P=G[1].attributes.position,N=G[1].attributes.normal,v=new T.Vector3();for(let i=0;i<P.count;i++){v.set(P.getX(i),(P.getY(i)-.6)*.7+.12,P.getZ(i)).normalize();N.setXYZ(i,v.x,v.y,v.z)}
  const foglie=std(K.color,.8,0,{map:foglia,side:T.DoubleSide,alphaTest:.35,alphaToCoverage:true});foglie.customProgramCacheKey=()=>'chioma';foglie.onBeforeCompile=q=>{q.uniforms.vento=time;q.vertexShader='uniform float vento;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{vec4 o=instanceMatrix*vec4(position,1.);float f=position.y*.012;transformed.x+=sin(vento*1.6+o.x*.5+o.y)*f;transformed.z+=cos(vento*1.3+o.z*.5+o.y)*f;}');q.fragmentShader=q.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nif(!gl_FrontFacing)normal=-normal;')}
  G.forEach((g,i)=>{const m=new T.InstancedMesh(g,i?foglie:std(0xffffff,.92,0,{map:corteccia(k)}),list.length);list.forEach(([x,z,h],n)=>{d.position.set(x,Y,z);d.rotation.set(0,n*2.4,0);d.scale.setScalar(h);d.updateMatrix();m.setMatrixAt(n,d.matrix)});m.castShadow=true;m.receiveShadow=!i;m.userData.noAO=!!i;m.computeBoundingSphere();to.add(m)})
 })
 // graminacee ornamentali nelle fioriere: ciuffi di lame curve, verdi e paglia
 const p=[],c=[],r=dice(13);for(let i=0;i<34;i++){const a=r()*6.28,R=r()*.13,h=.45+r()*.55,b=.16+r()*.3,w=.009+r()*.007,ca=Math.cos(a),sa=Math.sin(a),pt=(t,s)=>[ca*(R+b*t*t)-sa*s*w*(1-t*.8),h*t*(1-.18*t),sa*(R+b*t*t)+ca*s*w*(1-t*.8)],dry=r()<.42;for(let k=0;k<4;k++){const A=pt(k/4,-1),B=pt(k/4,1),C=pt((k+1)/4,1),D=pt((k+1)/4,-1);for(const q of [A,B,C,A,C,D]){p.push(...q);const t=q[1]/h;c.push(...(dry?[.42+.3*t,.33+.24*t,.13+.12*t]:[.1+.2*t,.17+.22*t,.05+.07*t]))}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3));const m=std(0xffffff,.85,0,{vertexColors:true,side:T.DoubleSide});m.customProgramCacheKey=()=>'graminacee';m.onBeforeCompile=q=>{q.uniforms.vento=time;q.vertexShader='uniform float vento;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{vec4 o=instanceMatrix*vec4(0.,0.,0.,1.);float f=position.y*position.y;transformed.x+=sin(vento*1.9+o.x*.8+o.z)*f*.12;transformed.z+=cos(vento*1.5+o.z*.9)*f*.08;}')}
 const spots=[],campo=(a,b,z,w,y,n)=>{for(let i=0;i<n;i++)spots.push([a+r()*(b-a),y,z+r()*(w-z),.7+r()*.75])};campo(-23.6,-14.1,22.9,26,Y+.92,44);campo(8.3,19,25.3,32.6,Y+.8,92);campo(-25.3,-23.8,-7.5,21.6,Y+.57,52);for(const x of [-1.9,9.4])campo(x-1.1,x+1.1,40.45,41.15,Y+.6,11)
 const o=new T.InstancedMesh(g,m,spots.length);spots.forEach(([x,y,z,s],i)=>{d.position.set(x,y,z);d.rotation.set(0,i*1.7,0);d.scale.setScalar(s);d.updateMatrix();o.setMatrixAt(i,d.matrix)});o.castShadow=true;o.receiveShadow=true;o.computeBoundingSphere();to.add(o);return time
}
/** Mette in scena la chiesa: open = parti che prendono la neve, dry = parti al coperto. Restituisce il passo da fare a ogni immagine */
export function chiesaIn(open,dry,renderer){
 const p=CHIESA,k=build(),I=dentro(k),Z={},add=(n,to)=>{const g=Z[n]=new T.Group();g.name='chiesa-'+n;g.position.set(p.u,0,p.z);g.rotation.y=-p.dir*H;to.add(g);return g}
 add(D2,open);add(IN,dry);add(GR,dry);add(PR,open);add('verde',open);add('vivo',dry);add('porte',dry);add('luce',dry)
 for(const [z,o] of k.B.close()){if(o.material.transparent)o.userData.noAO=true;if(z===GR||z===PR)o.castShadow=false;Z[z].add(o)}
 const {x0,x1,z0,z1}=NAVE,pav=pl(x1-x0,z1-z0).rotateX(-H);stretch(pav,(x1-x0)/4.8,(z1-z0)/4.8);pav.translate((x0+x1)/2,FL+.004,(z0+z1)/2)
 const floor=new T.Mesh(pav,polished(std(0xb0aaa0,.4,0,{map:tex(1024,1024,(c,W,Hh)=>{const r=dice(23);c.fillStyle='#8f897f';c.fillRect(0,0,W,Hh);for(let i=0;i<260;i++){const x=r()*W,y=r()*Hh,R=30+r()*180;for(const [a,b] of [[0,0],[W,0],[-W,0],[0,Hh],[0,-Hh]]){const g=c.createRadialGradient(x+a,y+b,0,x+a,y+b,R),t=r()<.5?'255,246,232,':'48,40,32,';g.addColorStop(0,'rgba('+t+(.03+r()*.07)+')');g.addColorStop(1,'rgba('+t+'0)');c.fillStyle=g;c.fillRect(x+a-R,y+b-R,R*2,R*2)}}grit(c,W,Hh,30000,.07,3);c.fillStyle='rgba(30,26,22,.5)';c.fillRect(0,0,W,2);c.fillRect(0,0,2,Hh)},1)}),.42));floor.receiveShadow=true;floor.userData.quota=FL;Z[IN].add(floor);specchio.floors.push(floor)
 const env=indoorEnv(renderer);indoorAll(Z[IN],env,1,.42)
 const vento=alberi(Z.verde)
 // acqua: vasca davanti e fonte
 const n1=onde(),acqua=new T.MeshPhysicalMaterial({color:0x33443f,roughness:.06,metalness:.1,normalMap:n1,normalScale:new T.Vector2(.07,.07),envMapIntensity:1.2,transparent:true,opacity:.86});n1.repeat.set(2.4,1);const vasca=new T.Mesh(pl(22.8,9.2).rotateX(-H),acqua);vasca.position.set(-25.4,Y+.27,31.3);vasca.receiveShadow=true;vasca.userData.noAO=true;Z[GR].add(vasca);const f=new T.Mesh(new T.CircleGeometry(.52,36).rotateX(-H),std(0x8fa5a6,.04,.1,{normalMap:n1,normalScale:new T.Vector2(.08,.08)}));f.position.set(FONTE[0],FL+.95,FONTE[1]);Z[IN].add(f)
 // porte a battente
 const KM=k.M,ante=PORTE.flatMap(([x,z,w,n],i)=>{const l=w/n-.03,L=[];for(let k=0;k<n;k++){const left=k%2===0,hinge=x-w/2+(left?k*w/n:(k+1)*w/n),g=new T.Group(),s=left?1:-1,v=new T.Mesh(pl(l-.12,2.3),KM.vetro);v.position.set(s*l/2,1.22,0);v.userData.noAO=true;g.add(v);for(const u of [.05,l-.05]){const o=new T.Mesh(bx(.09,2.44,.06),KM.nero);o.position.set(s*u,1.22,0);g.add(o)}for(const y of [.09,2.39]){const o=new T.Mesh(bx(l,.14,.06),KM.nero);o.position.set(s*l/2,y,0);g.add(o)}for(const q of [-.07,.07]){const o=new T.Mesh(rb(.035,.9,.035,.015),KM.acciaio);o.position.set(s*(l-.14),1.15,q);g.add(o)}g.position.set(hinge,FL+.02,i?22.3:25.4);Z.porte.add(g);L.push({g,s,i,x,z,a:0})}return L})
 // lampade a cilindro appese al soffitto: oscillano appena
 const LL=[-17.4,-2.2].flatMap(x=>[11.8,5.2,-1.4,-8,-14.6].map((z,i)=>[x,z,x<-10?4.4+i%2*.5:5.6+i%2*.6])),vetroL=std(0xfff1da,.5,0,{emissive:0xffc67e,transparent:true,opacity:.92}),parti=[[I.nero,[cy(.012,.012,1,6).translate(0,.5,0)],1],[I.nero,[cy(.07,.09,.05,16)],2],[I.acciaio,[cy(.17,.17,.05,24).translate(0,-.06,0),cy(.17,.17,.05,24).translate(0,-.78,0),...Array.from({length:8},(_,i)=>bx(.02,.72,.05).translate(.175,-.42,0).rotateY(i*Math.PI/4))],0],[vetroL,[cy(.13,.13,.68,24).translate(0,-.42,0)],0],[I.faro,[cy(.1,.1,.02,20).translate(0,-.81,0)],0]]
 const lampade=parti.map(([m,g,mode])=>{const B2=yard();g.forEach(q=>B2.put('a',m,q));const o=new T.InstancedMesh(B2.close()[0][1].geometry,m,LL.length);o.frustumCulled=false;o.castShadow=false;Z.vivo.add(o);return [o,mode]}),dm=new T.Object3D(),mx=new T.Matrix4(),sc=new T.Matrix4()
 k.B.lit(vetroL,.9,1.7)
 // alone della croce e luci radenti sul muro dell'altare
 const alone=new T.Mesh(pl(8.4,12),new T.MeshBasicMaterial({map:tex(512,732,(c,W,Hh)=>{const s=W/8.4,X=W/2+(-15.4+15.4)*s,Yb=Hh;c.fillStyle='#000';c.fillRect(0,0,W,Hh);c.globalCompositeOperation='lighter';for(const [b,o] of [[90,.9],[90,.9],[50,.8],[24,.8],[9,.9]]){c.shadowColor='rgba(255,186,104,'+o+')';c.shadowBlur=b;c.fillStyle='rgba(255,190,110,.55)';c.fillRect(X-.21*s,Yb-9.6*s,.42*s,6.5*s);c.fillRect(X-1.79*s,Yb-8.01*s,3.58*s,.42*s)}c.shadowBlur=0;for(const u of [-2.6,2.6]){const g=c.createRadialGradient(X+u*s,Yb-.5*s,2,X+u*s,Yb-1.6*s,2.5*s);g.addColorStop(0,'rgba(255,196,120,.85)');g.addColorStop(.4,'rgba(255,180,100,.24)');g.addColorStop(1,'rgba(255,170,90,0)');c.fillStyle=g;c.fillRect(X+u*s-2.6*s,0,5.2*s,Hh)}}),transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));alone.position.set(-15.4,FL+6,21.84);alone.rotation.y=Math.PI;alone.userData.noAO=true;Z.luce.add(alone)
 // raggi di sole dalle finestre alte e chiazze di luce sul pavimento
 const raggio=tex(256,64,(c,W,Hh)=>{const d=c.createImageData(W,Hh);for(let y=0;y<Hh;y++)for(let x=0;x<W;x++){const t=x/W,v=y/Hh,a=Math.pow(1-t,1.3)*Math.min(1,t*14)*Math.sin(Math.PI*v)**.7*(.8+.2*Math.sin(v*23+1)),i=(y*W+x)*4;d.data.set([255*a,232*a,196*a,255],i)}c.putImageData(d,0,0)}),mr=new T.MeshBasicMaterial({map:raggio,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false,opacity:0}),pr=[],ur=[],pp=[],up=[],DX=9.4,DY=-6.2,DZ=-2.6
 for(const [a,b] of k.finestre)for(let n=0;n<4;n++){const z=a+(n+.5)*(b-a)/4,X=x0+.05,lo=FL+1.4,hi=FL+7.3,Q=[[X,lo,z],[X,hi,z],[X+DX,hi+DY,z+DZ],[X+DX,lo+DY,z+DZ]],U=[[0,0],[0,1],[1,1],[1,0]];for(const j of [0,1,2,0,2,3]){pr.push(...Q[j]);ur.push(...U[j])}if(!n){const s=(y,q)=>{const t=(y-FL)/-DY;return [X+DX*t,FL+.03,q+DZ*t]},R=[s(FL+1,a),s(FL+1,b),s(FL+7.2,b),s(FL+7.2,a)];for(const j of [0,1,2,0,2,3]){pp.push(...R[j]);up.push(...[[0,0],[1,0],[1,1],[0,1]][j])}}}
 const gr=(P,U)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.computeVertexNormals();return g},mp=new T.MeshBasicMaterial({map:tex(64,256,(c,W,Hh)=>{const d=c.createImageData(W,Hh),s=(t,k)=>Math.min(1,Math.min(t,1-t)*k);for(let y=0;y<Hh;y++)for(let x=0;x<W;x++){const v=y/Hh,a=s(x/W,5)*s(v,9)*(Math.abs((v*3)%1-.5)>.47?.35:1),i=(y*W+x)*4;d.data.set([255*a,214*a,160*a,255],i)}c.putImageData(d,0,0)}),transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false,opacity:0})
 for(const [g,m] of [[gr(pr,ur),mr],[gr(pp,up),mp]]){const o=new T.Mesh(g,m);o.userData.noAO=true;o.frustumCulled=false;Z.luce.add(o)}
 // fiammelle: altare, candelieri, candele votive (quelle accese crescono con le offerte)
 const FF=[...[-1.55,1.55].map(u=>[ALTARE[0]+u,FL+.45+1.5,ALTARE[1],1]),...[-3.1,3.1].map(u=>[ALTARE[0]+u,FL+.45+1.58,18.4,1.15])],votive=[];for(let q=0;q<32;q++){const n=(q*11)%32,r=n>>3,c=n%8;votive.push([CERI[0]+.12-r*.15,FL+.83+r*.12,CERI[1]-1.4+c*.27,.72])}
 const fiamma=new T.InstancedMesh(new T.LatheGeometry([[0,-.02],[.009,-.012],[.0135,.004],[.011,.022],[.005,.04],[0,.056]].map(a=>new T.Vector2(...a)),12),new T.MeshBasicMaterial({color:new T.Color(3.4,1.9,.62),toneMapped:true}),FF.length+32);fiamma.frustumCulled=false;Z.vivo.add(fiamma)
 // campane nella torre
 const profilo=new T.LatheGeometry([[0,.62],[.12,.62],[.2,.58],[.25,.44],[.29,.26],[.36,.08],[.47,-.02],[.48,-.06],[.44,-.06],[.33,.08],[.24,.28],[0,.52]].map(a=>new T.Vector2(...a)),36),campane=[14.75,17.15,19.45].map((y,i)=>{const g=new T.Group(),s=1.12-i*.13,b=new T.Mesh(profilo,k.M.bronzo),c=new T.Mesh(new T.SphereGeometry(.07,14,10),k.M.nero),a=new T.Mesh(cy(.015,.015,.5,8),k.M.nero);b.castShadow=true;b.position.y=-.66;c.position.y=-.72;a.position.y=-.45;const q=new T.Group();q.add(c,a);g.add(b,q);g.scale.setScalar(s);g.position.set(-3,Y+y+.62,23.7);Z.verde.add(g);return {g,q,f:2.1+i*.22}})
 const [dx1,dz1]=place(p,PORTE[0][0],25.4),[dx2,dz2]=place(p,PORTE[1][0],22);let was=-1
 return (sim,time,dt=0,eye)=>{
  const cam=eye?.position,n=Math.min(1,Math.max(0,cityGlow.value/1.2)),x=cam?.x??sim?.x??1e4,z=cam?.z??sim?.z??0,d=Math.hypot(p.u-x,p.z-z),[lx,lz]=local(p,x,z),inside=lx>x0&&lx<x1&&lz>z0&&lz<z1
  if(Math.abs(n-was)>.004){was=n;k.B.glow(n)}
  for(const q of [Z[D2],Z[PR],Z.verde])q.visible=d<1100;const near=d<230;for(const q of [Z[IN],Z[GR],Z.porte,Z.vivo,Z.luce])q.visible=near;floor.userData.dentro=inside;if(!near)return
  vento.value=time;n1.offset.set(time*.012,time*.019)
  // raggi solo di giorno e col sereno; l'alone è più forte la sera
  const sole=(1-n)*(1-(season.now===3?0:Math.min(1,(sim?.rain||0)*1.6)));mr.opacity=.2*sole*(1+.12*Math.sin(time*.37));mp.opacity=.42*sole;alone.material.opacity=.85+.15*n;mr.visible=mp.visible=sole>.02
  if(d<70){
   LL.forEach(([X,Zl,l],i)=>{const a=Math.sin(time*.9+i*1.7)*.012,b=Math.cos(time*.75+i*2.3)*.01,top=k.q(X,X>-3?1:0);dm.position.set(X,top,Zl);dm.rotation.set(b,0,a);dm.updateMatrix();for(const [o,mode] of lampade){if(mode===1)mx.copy(dm.matrix).multiply(sc.makeScale(1,-l,1));else if(mode===2)mx.makeTranslation(X,top-.03,Zl);else mx.copy(dm.matrix).multiply(sc.makeTranslation(0,-l+.04,0));o.setMatrixAt(i,mx)}});for(const [o] of lampade)o.instanceMatrix.needsUpdate=true
   const on=Math.min(32,rito.candele);fiamma.count=FF.length+on;for(let i=0;i<fiamma.count;i++){const [X,Yf,Zf,s]=i<FF.length?FF[i]:votive[i-FF.length],w=1+.16*Math.sin(time*11+i*3.1)+.1*Math.sin(time*23+i*7.7);dm.position.set(X,Yf,Zf);dm.rotation.set(Math.sin(time*3.1+i)*.09,0,Math.cos(time*2.6+i*2)*.09);dm.scale.set(s,s*w,s);dm.updateMatrix();fiamma.setMatrixAt(i,dm.matrix)}dm.scale.setScalar(1);fiamma.instanceMatrix.needsUpdate=true
  }
  rito.campane=Math.max(0,rito.campane-dt);for(const [i,c] of campane.entries()){const a=Math.min(1,rito.campane/2.4,(rito.campane>0?1:0));c.k=(c.k||0)+(a-(c.k||0))*Math.min(1,dt*.9);const s=Math.sin(time*c.f+i*1.3);c.g.rotation.x=s*.92*c.k;c.q.rotation.x=-s*.55*c.k}
  const w1=sim&&sim.parked&&Math.hypot(sim.x-dx1,sim.z-dz1)<3.6?1:0,w2=sim&&sim.parked&&Math.hypot(sim.x-dx2,sim.z-dz2)<2.8?1:0;for(const a of ante){a.a+=((a.i?w2:w1)-a.a)*Math.min(1,dt*3.6);a.g.rotation.y=-a.s*1.42*a.a}
 }
}
