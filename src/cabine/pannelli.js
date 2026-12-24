// Disegni dei comandi: tasti con le icone, autoradio, clima, orologi, targhette. Ogni funzione torna draw(c, larghezza, altezza) in pixel.
import {STEMMI} from './stemmi.js'
void STEMMI
const F='"Barlow Condensed",Cond,Arial',TAU=Math.PI*2
const tx=(c,t,x,y,s,k='#eef1f4',p='600 ',max=0)=>{c.fillStyle=k;c.font=p+s+'px '+F;if(max){const w=c.measureText(t).width;if(w>max)c.font=p+s*max/w+'px '+F}c.fillText(t,x,y)}
const rr=(c,x,y,w,h,r,k)=>{c.fillStyle=k;c.beginPath();c.roundRect(x,y,w,h,Math.min(r,w/2,h/2));c.fill()}
/** icona larga s attorno a (x,y) */
export function icona(c,n,x,y,s,k='#eef1f4'){
 c.save();c.translate(x,y);c.scale(s/20,s/20);c.strokeStyle=c.fillStyle=k;c.lineWidth=1.7;c.lineCap=c.lineJoin='round';const L=(...P)=>{c.beginPath();P.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.stroke()},O=(a,b,r,p=0,q=TAU)=>{c.beginPath();c.arc(a,b,r,p,q);c.stroke()}
 switch(n){
 case 'haz':c.strokeStyle='#ff3b2c';L([0,-7],[8,6],[-8,6],[0,-7]);L([0,-2],[3.4,3.6],[-3.4,3.6],[0,-2]);break
 case 'fan':for(let i=0;i<4;i++){c.save();c.rotate(i*TAU/4);c.beginPath();c.ellipse(0,-4.4,2.3,3.8,.5,0,TAU);c.stroke();c.restore()}break
 case 'def':c.beginPath();c.moveTo(-8,5);c.quadraticCurveTo(0,9,8,5);c.lineTo(6,-5);c.quadraticCurveTo(0,-8,-6,-5);c.closePath();c.stroke();for(const a of [-3,0,3])L([a,4],[a+1,1],[a-1,-1],[a,-4]);break
 case 'lun':c.strokeRect(-7,-5,14,10);for(const a of [-3,0,3])L([a,4],[a+1,1],[a-1,-1],[a,-4]);break
 case 'ac':for(let i=0;i<3;i++){c.save();c.rotate(i*TAU/6);L([0,-8],[0,8]);L([-2,-6],[0,-4.4],[2,-6]);L([-2,6],[0,4.4],[2,6]);c.restore()}break
 case 'sed':L([-4,-7],[-2,3],[5,3]);L([-2,3],[-3,7]);for(const a of [2,5])L([a,-5],[a+1,-3],[a-1,-1],[a,1]);break
 case 'luce':c.beginPath();c.arc(1,0,5,-Math.PI/2,Math.PI/2);c.closePath();c.stroke();for(const b of [-4,0,4])L([-2,b],[-8,b+1.4]);break
 case 'vol':L([-7,-2],[-4,-2],[0,-6],[0,6],[-4,2],[-7,2],[-7,-2]);O(1,0,4,-.9,.9);O(1,0,7,-.9,.9);break
 case 'tel':L([-6,-4],[-4,-6],[-2,-3],[-3,-1],[1,3],[3,2],[6,4],[4,6]);c.beginPath();c.moveTo(-6,-4);c.quadraticCurveTo(-5,5,4,6);c.stroke();break
 case 'piu':L([-5,0],[5,0]);L([0,-5],[0,5]);break
 case 'meno':L([-5,0],[5,0]);break
 case 'su':L([-5,3],[0,-3],[5,3]);break
 case 'giu':L([-5,-3],[0,3],[5,-3]);break
 case 'sx':L([3,-5],[-3,0],[3,5]);break
 case 'dx':L([-3,-5],[3,0],[-3,5]);break
 case 'voce':O(0,-2,3);L([0,1],[0,7]);L([-3,7],[3,7]);break
 case 'fin':c.strokeRect(-6,-6,12,12);L([-3,2],[0,-2],[3,2]);break
 case 'chi':O(-3,0,3.4);L([.5,0],[8,0],[8,3]);L([5,0],[5,3]);break
 case 'esp':O(-4,4,1.6);O(4,4,1.6);L([-6,1],[-4,-4],[4,-4],[6,1]);break
 case 'nota':L([-3,5],[-3,-6],[4,-7],[4,4]);O(-5,5,2);O(2,4,2);break
 case 'rad':L([0,7],[0,-3]);O(0,-3,3.4,Math.PI*1.1,Math.PI*1.9);O(0,-3,6.8,Math.PI*1.1,Math.PI*1.9);break
 case 'park':O(0,0,7);tx(c,'P',0,.6,11,k,'700 ');break
 case 'neb':c.beginPath();c.arc(1,0,5,-Math.PI/2,Math.PI/2);c.closePath();c.stroke();for(const b of [-4,0,4])L([-2,b],[-8,b]);L([-5,-6],[-6,-2],[-4,2],[-5,6]);break
 case 'start':O(0,0,6,-1,4.14);L([0,-8],[0,-1]);break
 default:tx(c,n,0,.8,n.length>4?8:n.length>2?10:13,k,'700 ',19)}
 c.restore()
}
/** griglia di tasti: L = 'haz fan|def lun' (una riga per ogni |); un punto lascia il vuoto */
export const tasti=(L,{fondo='#0b0c0e',tasto='#1a1b1e',ink='#e9edf1',r=.16,lucido=true,gap=.05}={})=>(c,W,H)=>{c.fillStyle=fondo;c.fillRect(0,0,W,H);const R=L.split('|').map(q=>q.trim().split(/\s+/)),h=H/R.length;R.forEach((q,j)=>{const w=W/q.length;q.forEach((n,i)=>{if(n==='.')return;const g=Math.min(w,h)*gap,x=i*w+g,y=j*h+g,a=w-2*g,b=h-2*g;rr(c,x,y,a,b,Math.min(a,b)*r,tasto);if(lucido){const o=c.createLinearGradient(0,y,0,y+b);o.addColorStop(0,'rgba(255,255,255,.17)');o.addColorStop(.18,'rgba(255,255,255,.04)');o.addColorStop(.85,'rgba(0,0,0,0)');o.addColorStop(1,'rgba(0,0,0,.45)');rr(c,x,y,a,b,Math.min(a,b)*r,o)}if(n!=='_')icona(c,n,x+a/2,y+b/2,Math.min(a*.72,b*.68),ink)})})}
/** autoradio a cassette o CD: k = colore delle cifre, cd = lettore */
export const radio=({k='#ffb02e',marca='',cd=false,fondo='#101113',tasto='#202226',freq='104.5'}={})=>(c,W,H)=>{c.fillStyle=fondo;c.fillRect(0,0,W,H);const m=H*.06;rr(c,W*.2,H*.1,W*.6,H*.3,4,'#050608');tx(c,'FM1',W*.27,H*.25,H*.15,k);tx(c,freq,W*.47,H*.26,H*.27,k,'700 ');tx(c,'ST',W*.66,H*.25,H*.13,k);tx(c,'21:07',W*.74,H*.25,H*.12,k)
 rr(c,W*.2,H*.47,W*.6,H*(cd?.07:.2),3,'#030304');if(!cd){c.strokeStyle='#34373c';c.lineWidth=2;c.strokeRect(W*.22,H*.5,W*.56,H*.14)}for(let i=0;i<6;i++){rr(c,W*.2+i*W*.1+m*.3,H*.74,W*.1-m*.6,H*.17,3,tasto);tx(c,String(i+1),W*.25+i*W*.1,H*.83,H*.11,'#dfe3e7')}
 for(const x of [.09,.91]){c.fillStyle='#08090a';c.beginPath();c.arc(W*x,H*.36,H*.21,0,TAU);c.fill()}for(const [x,a,b] of [[.09,'TAPE','AM/FM'],[.91,'SEEK','EJECT']]){rr(c,W*x-W*.055,H*.68,W*.11,H*.12,3,tasto);tx(c,a,W*x,H*.745,H*.075,'#dfe3e7');rr(c,W*x-W*.055,H*.83,W*.11,H*.1,3,tasto);tx(c,b,W*x,H*.885,H*.065,'#dfe3e7')}if(marca)tx(c,marca,W*.5,H*.7,H*.07,'#aeb4ba')}
/** autoradio d'epoca con la scala */
export const radioEpoca=({fondo='#141414',scala='#e9dcae',marca='BECKER',cromo='#c9ccd0'}={})=>(c,W,H)=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,cromo);g.addColorStop(.5,'#8a8e93');g.addColorStop(1,cromo);c.fillStyle=g;c.fillRect(0,0,W,H);rr(c,W*.2,H*.12,W*.6,H*.44,4,fondo);c.strokeStyle=scala;c.lineWidth=2;for(let i=0;i<=24;i++){const x=W*.23+i*W*.54/24;c.beginPath();c.moveTo(x,H*.3);c.lineTo(x,H*(i%4?.36:.42));c.stroke()}['88','92','96','100','104','108'].forEach((t,i)=>tx(c,t,W*.25+i*W*.1,H*.22,H*.13,scala));c.fillStyle='#e0341c';c.fillRect(W*.47,H*.15,3,H*.36);tx(c,marca,W*.5,H*.5,H*.1,scala);for(let i=0;i<5;i++)rr(c,W*.22+i*W*.115,H*.68,W*.095,H*.2,3,'#f0ede2')}
/** clima automatico: due temperature e tasti */
export const clima=({k='#dff0ff',fondo='#0b0c0e',tasto='#1b1c20',L='sed AUTO fan def lun ac sed',due=true,luce=null}={})=>(c,W,H)=>{c.fillStyle=fondo;c.fillRect(0,0,W,H);const T=due?[.17,.83]:[.5];if(due)rr(c,W*.33,H*.08,W*.34,H*.4,4,luce||'#050608');for(const x of T){rr(c,W*x-W*.13,H*.08,W*.26,H*.4,4,luce||'#050608');tx(c,'21.0°',W*x,H*.29,H*.3,luce?'#101418':k,'600 ')}if(due){icona(c,'fan',W*.42,H*.28,H*.26,luce?'#101418':k);for(let i=0;i<6;i++){c.fillStyle=luce?'#101418':k;c.globalAlpha=i<3?1:.25;c.fillRect(W*(.48+i*.026),H*(.38-i*.035),W*.016,H*(.06+i*.035))}c.globalAlpha=1}const q=L.split(' ');q.forEach((n,i)=>{const w=W/q.length;rr(c,i*w+w*.06,H*.56,w*.88,H*.36,5,tasto);icona(c,n,(i+.5)*w,H*.74,Math.min(w*.6,H*.27))})}
/** corona graduata attorno a una manopola: tipo 'temp' (blu-rosso), 'fan' (0-4), 'aria', 'num' */
export const corona=(tipo,ink='#e8ecf0',fondo='#141518')=>(c,W,H)=>{c.fillStyle=fondo;c.fillRect(0,0,W,H);c.translate(W/2,H/2);const r=W*.43;if(tipo==='temp'){c.lineWidth=W*.05;c.strokeStyle='#2a6be0';c.beginPath();c.arc(0,0,r,2.4,4.6);c.stroke();c.strokeStyle='#e0281c';c.beginPath();c.arc(0,0,r,4.82,7);c.stroke()}else{const N=tipo==='fan'?['0','1','2','3','4']:tipo==='aria'?['def','su','sx','giu','lun']:['1','2','3','4','5','6'];N.forEach((n,i)=>{const a=2.5+i*4.4/(N.length-1);icona(c,n,Math.cos(a)*r,Math.sin(a)*r,W*.13,ink)});c.strokeStyle=ink;c.globalAlpha=.6;c.lineWidth=W*.012;c.beginPath();c.arc(0,0,r*.76,2.4,7);c.stroke()}}
/** orologio analogico: stile 'oro','blu','bianco','nero' */
export const ore=({fondo='#101216',ink='#f0ece0',num=false,marca='',oro='#c9a64a'}={})=>(c,W,H)=>{c.translate(W/2,H/2);const r=W/2;c.fillStyle=oro;c.fillRect(-r,-H/2,W,H);c.fillStyle=fondo;c.beginPath();c.ellipse(0,0,r*.92,H*.46,0,0,TAU);c.fill();for(let i=0;i<60;i++){const a=i*TAU/60,x=Math.sin(a),y=-Math.cos(a),q=i%5?.86:.78;c.strokeStyle=ink;c.lineWidth=i%5?r*.012:r*.045;c.beginPath();c.moveTo(x*r*q,y*H/2*q);c.lineTo(x*r*.9,y*H/2*.9);c.stroke()}if(num)[12,3,6,9].forEach((n,i)=>{const a=i*TAU/4;tx(c,n,Math.sin(a)*r*.6,-Math.cos(a)*H/2*.6,r*.3,ink)});if(marca)tx(c,marca,0,H*.16,r*.15,ink);c.strokeStyle=ink;c.lineCap='round';for(const [a,l,w] of [[5.4,.46,.07],[1.05,.7,.045]]){c.lineWidth=r*w;c.beginPath();c.moveTo(0,0);c.lineTo(Math.sin(a)*r*l,-Math.cos(a)*H/2*l);c.stroke()}}
/** strumentino con la lancetta ferma */
export const strumentino=(nome,{ink='#f2f4f6',fondo='#121317',lanc='#ff4a2c',k=.45,da='0',a='',rosso=false}={})=>(c,W,H)=>{c.translate(W/2,H/2);const r=W/2;c.fillStyle=fondo;c.fillRect(-r,-r,W,H);for(let i=0;i<=12;i++){const q=2.36+i*4.71/12;c.strokeStyle=rosso&&i>9?'#ff3b2c':ink;c.lineWidth=r*(i%3?.03:.06);c.beginPath();c.moveTo(Math.cos(q)*r*.9,Math.sin(q)*r*.9);c.lineTo(Math.cos(q)*r*(i%3?.8:.7),Math.sin(q)*r*(i%3?.8:.7));c.stroke()}tx(c,nome,0,r*.56,r*.24,ink,'600 ',W*.6);if(da)tx(c,da,-r*.46,r*.38,r*.22,ink);if(a)tx(c,a,r*.46,r*.38,r*.22,ink);const q=2.36+4.71*k;c.strokeStyle=lanc;c.lineWidth=r*.06;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(q)*r*.76,Math.sin(q)*r*.76);c.stroke();c.fillStyle='#08090a';c.beginPath();c.arc(0,0,r*.13,0,TAU);c.fill()}
/** targhetta con una scritta; fondo null = trasparente */
export const scritta=(t,{k='#dfe3e7',fondo=null,f='italic 700 ',fam=F,s=.78}={})=>(c,W,H)=>{if(fondo){c.fillStyle=fondo;c.fillRect(0,0,W,H)}c.fillStyle=k;let z=H*s;c.font=f+z+'px '+fam;const w=c.measureText(t).width;if(w>W*.96)c.font=f+z*W*.96/w+'px '+fam;c.fillText(t,W/2,H*.53)}
/** griglia degli altoparlanti */
export const altoparlante=(fondo='#121316',foro='#030304')=>(c,W,H)=>{c.fillStyle=fondo;c.fillRect(0,0,W,H);c.fillStyle=foro;const s=Math.max(4,W/26);for(let y=s/2,j=0;y<H;y+=s*.87,j++)for(let x=j%2?s:s/2;x<W;x+=s){c.beginPath();c.arc(x,y,s*.3,0,TAU);c.fill()}}
/** grata a lamelle della radio d'epoca */
export const grata=(fondo,riga,n=9,vert=false)=>(c,W,H)=>{c.fillStyle=fondo;c.fillRect(0,0,W,H);for(let i=0;i<n;i++){c.fillStyle=riga;vert?c.fillRect((i+.3)*W/n,H*.06,W/n*.42,H*.88):c.fillRect(W*.04,(i+.3)*H/n,W*.92,H/n*.42)}}
/** schema delle marce sul pomello: '5','6','cancelletto' */
export const marce=(n=5,ink='#f2f3f5',fondo='#141518',retro='')=>(c,W,H)=>{c.fillStyle=fondo;c.fillRect(0,0,W,H);c.translate(W/2,H/2);const s=W*.21,k=n>5?[-1.1,-.1,.9]:[-1,0,1];c.strokeStyle=ink;c.lineWidth=W*.03;const col=n>5?3:3;for(let i=0;i<col;i++){c.beginPath();c.moveTo(k[i]*s,-s*.8);c.lineTo(k[i]*s,i===2&&n===5?0:s*.8);c.stroke()}c.beginPath();c.moveTo(k[0]*s,0);c.lineTo(k[2]*s,0);c.stroke();for(let i=0;i<n;i++)tx(c,i+1,k[i>>1]*s,(i%2?1:-1)*s*1.3,W*.17,ink,'700 ');tx(c,'R',n>5?-s*2:k[2]*s,n>5?-s*1.25:s*.85,W*.17,ink,'700 ');void retro}
/** P R N D accanto alla leva */
export const prnd=(L='P R N D',ink='#e8ecf0',fondo='#0d0e10',on=3)=>(c,W,H)=>{c.fillStyle=fondo;c.fillRect(0,0,W,H);const q=L.split(' ');q.forEach((n,i)=>tx(c,n,W/2,(i+.5)*H/q.length,H/q.length*.72,i===on?'#ff5a3c':ink,'700 '))}
/** quadrante illuminato generico per schermi fissi (climatizzatore, media): titolo e barre */
export const schermino=({k='#6fd3ea',t='MEDIA',righe=3,fondo='#04070b'}={})=>(c,W,H)=>{c.fillStyle=fondo;c.fillRect(0,0,W,H);tx(c,t,W*.5,H*.16,H*.14,'#f2f5f8','600 ');for(let i=0;i<righe;i++){const y=H*(.34+i*.6/righe);rr(c,W*.06,y,W*.88,H*.5/righe,6,'rgba(255,255,255,.07)');rr(c,W*.09,y+H*.08/righe,H*.34/righe,H*.34/righe,4,k);c.fillStyle='#cfd6dd';c.fillRect(W*.13+H*.34/righe,y+H*.2/righe,W*(.5-i*.09),H*.07/righe*1.6)}}
