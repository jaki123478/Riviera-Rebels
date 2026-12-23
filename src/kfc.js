// KFC all'angolo di un palazzo d'epoca: ristorante a piano terra, mezzanino di pietra, due piani d'intonaco con balconi, tetto di coppi. La sala è in salakfc.js, le misure in pollo.js.
// Rifatto sulle fotografie in production/officina/foto_fastfood.
import * as T from 'three'
import {cityGlow} from './light.js'
import {place} from './distributori.js'
import {indoorEnv,indoorAll} from './chiuso.js'
import {foto} from './superfici.js'
import {vetri} from './palazzo.js'
import blocchiUrl from './assets/astra/blocchi.jpg'
import intonacoUrl from './assets/astra/intonaco.jpg'
import coppiUrl from './assets/astra/coppi.jpg'
import {yard,std,tex,rb,bx,cy,pl,tiled,geo,pane,specchio,dice,grit,lettering,walnut} from './cantiere.js'
import {KFC,K,vetrine,fianchi,FUORI} from './pollo.js'
import {Y,H,SANS,qui,scatole,parete,mostra,lastra,ombrellone,sedia,cuoco,KF,scudo,mano,manifesto,riga,secchiello,hamburger,alone} from './locali.js'
import {salaKfc} from './salakfc.js'
const E='esterno',IN='interno',GR='terra',PC=[1.68,1.68],PI3=[3.4,3.4],TOP=20.3
/** materiali comuni a facciata e sala */
export function materialiKfc(B){const {lit}=B,nome=lettering(['KFC'],1024,512,'italic 900 440px "Rockwell Extra Bold",Rockwell,"Roboto Slab",Georgia,serif',-12,10),vol=tex(512,512,c=>scudo(c,512))
 return {rosso:std(0x8c111c,.52,.05),rossoVivo:std(0xc4122c,.4,.08),bianco:std(0xf3f0ea,.45),nero:std(0x17181a,.5,.35),acciaio:std(0xb9bdc0,.3,.9),legno:std(0xffffff,.55,0,{map:walnut(1.5)}),glass:pane(0xb9c8c6,.09),
  kfc:lit(std(0xffffff,.4,0,{map:nome,alphaTest:.45,emissive:0xffffff,emissiveMap:nome}),.12,1.35),kfcLato:std(0xc9c4bb,.6,0,{map:nome,alphaTest:.45}),adesivo:std(0xffffff,.6,0,{map:nome,alphaTest:.4,side:T.DoubleSide}),
  volto:lit(std(0xffffff,.42,0,{map:vol,emissive:0xffffff,emissiveMap:vol}),.08,1),manifesti:[0,1,2,3].map(n=>{const t=manifesto(n);return lit(std(0xffffff,.35,0,{map:t,emissive:0xffffff,emissiveMap:t}),.12,.75)})}
}
function build(){
 const B=yard(),{put,lit}=B,M=materialiKfc(B),e=(m,g,x,y,z,...q)=>put(E,m,g,x,Y+y,z,...q),na=vetri(1)
 Object.assign(M,{conci:std(0xbcb1a0,.86,0,{map:foto(blocchiUrl)}),pietra:std(0xb3a184,.84,0,{map:foto(intonacoUrl)}),intonaco:std(0xd2a47c,.93,0,{map:foto(intonacoUrl)}),coppi:std(0xffffff,.88,0,{map:foto(coppiUrl)}),
  vetro:lit(std(0xffffff,.09,.25,{map:vetri(0),emissive:0xffffff,emissiveMap:na}),.05,.9),infisso:std(0x5c5548,.6),persiana:std(0x4b4f47,.75),ferro:std(0x1a1b1d,.5,.5),pluviale:std(0x4a4640,.55,.4),portone:std(0xffffff,.5,0,{map:walnut(1.25)}),scuroBott:std(0x23352f,.45,.2),plastica:std(0xd9d6cd,.5),luce:lit(std(0xffffff,.4,0,{emissive:0xffe2b0}),.2,2.4)})
 const corr=(P,x0,x1,y0,y1,o)=>P(M.pietra,tiled(x1-x0,y1-y0,.3+o,PI3),(x0+x1)/2,(y0+y1)/2,(o-.3)/2)
 let nv=2
 const F=qui(e,0,0,38),L=qui(e,-41.5,0,0,-H),R=qui(e,44.4,0,0,H),D=qui(e,0,0,-44.4,Math.PI)
 // ---- finestre ----
 /** infisso dietro la mostra: montante, traverse e vetro */
 const infisso=(P,v,barre=.62)=>{const [x,y,w,h,f=0]=v,z=-.3;P(M.vetro,lastra(v,nv=(nv*5+3)%16),0,0,z);for(const u of [-w/2+.045,0,w/2-.045])P(M.infisso,bx(.085,u?h-f:h-.03,.09),x+u,y+(u?h-f:h-.03)/2,z+.05);for(const t of [y+.05,y+h*barre,y+h-f])P(M.infisso,bx(w,.075,.09),x,t,z+.05)}
 const griglia=(P,x0,x1,y,h,z)=>{const n=Math.max(2,Math.round((x1-x0)/.115));for(let i=0;i<=n;i++){const u=x0+(x1-x0)*i/n;P(M.ferro,bx(.016,h,.016),u,y+h/2,z);if(i<n&&n<30){P(M.ferro,new T.TorusGeometry(.042,.007,5,10),u+(x1-x0)/n/2,y+h*.8,z)}}for(const k of [.03,h*.62,h])P(M.ferro,bx(x1-x0+.02,k===h?.045:.025,k===h?.05:.02),(x0+x1)/2,y+k,z)}
 const mensola=(P,x,y,d)=>{P(M.pietra,rb(.26,.5,d*.42,.08),x,y-.27,d*.2);P(M.pietra,rb(.24,.3,d*.9,.1),x,y-.16,d*.45);P(M.pietra,cy(.11,.11,.27,16).rotateZ(H),x,y-.3,d*.72);P(M.pietra,cy(.15,.15,.27,16).rotateZ(H),x,y-.5,d*.16)}
 const balcone=(P,x,y,w,d=1.05)=>{P(M.pietra,tiled(w,.16,d,PI3),x,y-.08,d/2);P(M.pietra,bx(w+.12,.07,d+.06),x,y-.02,d/2+.03);const n=Math.max(2,Math.round(w/1.9)+1);for(let i=0;i<n;i++)mensola(P,x-w/2+.3+(w-.6)*i/(n-1),y-.15,d);griglia(P,x-w/2+.05,x+w/2-.05,y+.02,1,d-.05);for(const s of [-1,1]){for(let i=0;i<7;i++)P(M.ferro,bx(.016,1,.016),x+s*(w/2-.05),y+.52,.06+i*(d-.12)/6);for(const k of [.05,.64,1.02])P(M.ferro,bx(.03,.035,d-.05),x+s*(w/2-.05),y+k,d/2)}}
 /** piano nobile: vano ad arco, mostra, chiave, mensole e cimasa */
 const nobile=(P,v,cim)=>{const [x,y,w,h,f]=v;P(M.pietra,mostra(v,.24,.12,PI3),0,0,0);infisso(P,v);const t=y+h;P(M.pietra,rb(.3,.46,.26,.05),x,t+.1,.1);for(const s of [-1,1]){P(M.pietra,rb(.34,.16,.22,.03),x+s*(w/2+.12),y+h-f,.09);P(M.pietra,bx(.36,.34,.2),x+s*(w/2+.12),y+.17,.07)}
  if(cim){for(const s of [-1,1]){P(M.pietra,rb(.2,.56,.3,.07),x+s*(w/2+.26),t+.2,.14)}P(M.pietra,bx(w+1,.12,.42),x,t+.54,.17);P(M.pietra,bx(w+1.2,.1,.56),x,t+.64,.22);P(M.pietra,bx(w+.6,.18,.12),x,t+.38,.05)}}
 const mezz=(P,v)=>{const [x,y,w,h,f]=v;infisso(P,v,.58);for(let i=-3;i<4;i++)P(M.conci,tiled(.26,.62+(i?0:.1),.12,PC),x+i*.27*(w/1.5),y+h+.32-Math.abs(i)*.045,.03,0,0,-i*.085);P(M.pietra,bx(w+.36,.12,.24),x,y-.06,.06);griglia(P,x-w/2+.02,x+w/2-.02,y+.02,.72,.03)}
 const persiane=(P,[x,y,w,h,f])=>{for(const s of [-1,1]){const c=x+s*(w/2+.02)-s*.05;P(M.persiana,bx(.05,h-f,.36),c,y+(h-f)/2,-.12);for(let k=0;k<Math.floor((h-f)/.12);k++)P(M.persiana,bx(.06,.02,.3),c-s*.012,y+.1+k*.12,-.12,0,0,s*.5)}}
 const angolo=(P,x,s,y0,y1,m=M.conci)=>{const h=.46;for(let i=0;i*h<y1-y0-.05;i++){const w=i%2?.62:.95;P(m,tiled(w,Math.min(h,y1-y0-i*h)-.025,.12,PC),x+s*w/2,y0+(i+.5)*h,.02)}}
 /** facciata intera: centri delle finestre, tratto del ristorante [r0,r1], balconi */
 const facciata=(P,x0,x1,C,r0,r1,o)=>{
  const fuori=C.filter(c=>c<r0||c>r1),archi=fuori.map(c=>[c,0,2.9,4.7,1.45]),A=x0<r0-.1?[[x0,r0]]:[];if(r1<x1-.1)A.push([r1,x1])
  for(const [a,b] of A)P(M.conci,parete(a,b,0,5.75,archi.filter(v=>v[0]>a&&v[0]<b),.5,PC),0,0,0)
  archi.forEach((v,i)=>{const [x,,w,h,f]=v,porta=o.porte?.includes(i);P(M.pietra,mostra(v,.3,.1,PI3),0,0,0);P(M.pietra,rb(.42,.74,.34,.08),x,h+.16,.12);P(M.pietra,cy(.13,.13,.4,16).rotateZ(H),x,h+.42,.24);for(const s of [-1,1]){P(M.pietra,bx(.44,.2,.22),x+s*(w/2+.15),h-f,.08);P(M.pietra,bx(.46,.62,.2),x+s*(w/2+.15),.31,.07)}
   if(porta){P(M.portone,tiled(w,h-f,.1,[1.3,1.3]),x,(h-f)/2,-.38);for(const s of [-1,1])for(const [a,b] of [[.32,.8],[1.35,1],[2.55,.72]]){P(M.portone,rb(w/2-.34,b,.08,.03),x+s*w/4,a+b/2-.02,-.31);P(M.portone,rb(w/2-.58,b-.24,.08,.03),x+s*w/4,a+b/2-.02,-.28)}P(M.nero,bx(.02,h-f,.02),x,(h-f)/2,-.32);for(const s of [-1,1]){P(M.acciaio,new T.TorusGeometry(.07,.012,8,20),x+s*.2,1.35,-.25);P(M.acciaio,new T.SphereGeometry(.03,10,8),x+s*.2,1.42,-.25)}
    P(M.portone,bx(w,.16,.2),x,h-f,-.33);P(M.vetro,lastra([x,h-f,w,f,f],7),0,0,-.42);for(let k=1;k<8;k++){const a=k/8*Math.PI;P(M.ferro,bx(.02,f-.1,.02),x+Math.cos(a)*f*.5,h-f+Math.sin(a)*f*.5,-.37,0,0,a-H)}for(const q of [.35,.68])P(M.ferro,new T.TorusGeometry(f*q,.012,6,24,Math.PI),x,h-f,-.37);P(M.nero,rb(.16,.3,.05,.01),x+w/2+.62,1.5,.03);P(M.acciaio,rb(.12,.2,.05,.01),x+w/2+.62,1.52,.045)}
   else{P(M.vetro,lastra([x,0,w,h,f],nv=(nv*5+3)%16),0,0,-.4);for(const u of [-w/2+.06,-w/6,w/6,w/2-.06])P(M.scuroBott,bx(.1,h-f,.1),x+u,(h-f)/2,-.34);for(const [y,q] of [[.24,.48],[2.55,.09],[h-f,.62]])P(M.scuroBott,bx(w,q,.12),x,y,-.33);const t=o.nomi?.[i];if(t){const m=tex(512,96,c=>{c.fillStyle='#23352f';c.fillRect(0,0,512,96);riga(c,t,256,50,46,'#e9dcb8',480,'center',600)});P(std(0xffffff,.5,0,{map:m}),pl(w-.3,.5),x,h-f,-.262)}}})
  if(r0<r1)P(M.conci,parete(Math.max(x0,r0),Math.min(x1,r1),5.5,5.75,[],.5,PC),0,0,0)
  corr(P,x0-.06,x1+.06,5.75,5.98,.16);corr(P,x0-.1,x1+.1,5.98,6.1,.28)
  const m1=C.map(c=>[c,6.75,1.5,2.35,.26]),m2=C.map(c=>[c,10.45,1.62,3.2,.81]),m3=C.map(c=>[c,15.4,1.5,2.8,.75])
  P(M.conci,parete(x0,x1,6.1,9.85,m1,.45,PC),0,0,0);m1.forEach(v=>mezz(P,v));corr(P,x0-.05,x1+.05,9.85,10.02,.1);corr(P,x0-.1,x1+.1,10.02,10.22,.24)
  P(M.intonaco,parete(x0,x1,10.22,14.75,m2,.45,PI3),0,0,0);m2.forEach((v,i)=>{nobile(P,v,1);if(i%3===1)persiane(P,v)});corr(P,x0-.05,x1+.05,14.75,15.02,.14)
  P(M.intonaco,parete(x0,x1,15.02,18.9,m3,.45,PI3),0,0,0);m3.forEach((v,i)=>{nobile(P,v,0);if(i%2)persiane(P,v)})
  for(const x of o.lesene||[])for(const s of [-1,1]){angolo(P,x,s,6.1,9.8);angolo(P,x,s,10.25,18.85)}
  for(const [x,y,w] of o.balconi||[])balcone(P,x,y,w)
  for(const x of o.pluviali||[]){P(M.pluviale,cy(.065,.065,19,12),x,9.6,.16);for(let y=1;y<19;y+=2.4)P(M.pluviale,cy(.085,.085,.07,12),x,y,.16)}
 }
 const p2=58/9,CF=[...vetrine,...Array.from({length:9},(_,i)=>-13.9+p2*(i+.5))],p3=61.6/9,CL=[...Array.from({length:9},(_,i)=>-44.2+p3*(i+.5)),...[...fianchi].reverse()]
 facciata(F,-41.5,44.4,CF,-41.5,-13.9,{porte:[0,5],nomi:{1:'LIBRERIA',2:'TABACCHI',3:'OTTICA VISTA',4:'CAFFÈ LEVANTE',6:'ANTIQUARIATO',7:'SARTORIA',8:'FIORI'},lesene:[-13.9,15.1],balconi:[[-30.75,10.42,3.1],[-14.1+p2,10.42,p2+2.6],[1.8,10.42,2.6],[21.5,10.42,p2+2.6],[-37.45,15.25,2.2],[-24.05,15.25,2.2],[-4.2,15.25,2.2],[8.6,15.25,2.2],[27.9,15.25,2.2],[40.8,10.42,2.6]],pluviali:[-14.6,15.9,43.9]})
 facciata(L,-44.4,38,CL,17.4,38,{porte:[8,3],nomi:{0:'GASTRONOMIA',1:'CICLI ROSSI',2:'CARTOLERIA',4:'PARRUCCHIERE',5:'CAFFÈ',6:'PANIFICIO',7:'KAFFÈ N° 9'},lesene:[17.4],balconi:[[30.7,10.42,p3+2.7],[13.9,10.42,2.7],[3.6,10.42,p3+2.6],[34,15.25,2.1],[20.8,15.25,2.1],[7.1,15.25,2.1],[-13.4,15.25,2.1]],pluviali:[17.4,-14]})
 // retro e fianco sul vicino: stesse fasce, finestre semplici
 {const semplice=(P,x0,x1,n)=>{const p=(x1-x0)/n,C=Array.from({length:n},(_,i)=>x0+p*(i+.5)),g=(y,h)=>C.map(c=>[c,y,1.4,h,.2]);P(M.conci,parete(x0,x1,0,5.75,g(1.4,2.6),.4,PC),0,0,0);P(M.conci,parete(x0,x1,5.75,9.85,g(6.75,2.3),.4,PC),0,0,0);P(M.intonaco,parete(x0,x1,9.85,18.9,[...g(10.8,2.7),...g(15.4,2.6)],.4,PI3),0,0,0);for(const [y,h] of [[1.4,2.6],[6.75,2.3],[10.8,2.7],[15.4,2.6]])for(const v of g(y,h)){infisso(P,v);P(M.pietra,bx(1.8,.12,.22),v[0],y-.06,.06)}for(const [a,b,o] of [[5.75,6.05,.2],[9.85,10.15,.18],[14.75,15,.12]])corr(P,x0-.05,x1+.05,a,b,o)};semplice(R,-38,44.4,12);semplice(D,-44.4,41.5,12)}
 // spigoli bugnati
 for(const [P,x,s] of [[F,-41.5,1],[L,38,-1],[F,44.4,-1],[R,-38,1],[L,-44.4,1],[D,41.5,-1]]){angolo(P,x,s,6.1,9.8);angolo(P,x,s,10.25,18.85);if(P!==F&&P!==L||x===44.4||x===-44.4)angolo(P,x,s,.1,5.7)}
 // cornicione con mensoline e tetto a padiglione
 {const X0=-41.5,X1=44.4,Z0=-44.4,Z1=38,cx=(X0+X1)/2,cz=(Z0+Z1)/2,giro=(y0,y1,o)=>{const W=X1-X0+2*o,Dp=Z1-Z0+2*o,h=y1-y0,y=(y0+y1)/2;for(const s of [-1,1]){e(M.pietra,tiled(W,h,.5+o,PI3),cx,y,cz+s*(Dp/2-(.5+o)/2));e(M.pietra,tiled(.5+o,h,Dp,PI3),cx+s*(W/2-(.5+o)/2),y,cz)}}
  giro(18.9,19.2,.12);giro(19.2,19.35,.24);giro(19.75,19.95,.92);giro(19.95,20.12,1.02);giro(19.35,19.75,.14);for(let x=X0+.2;x<X1;x+=.78)for(const [z,s] of [[Z1,1],[Z0,-1]])e(M.pietra,rb(.24,.32,.72,.06),x,19.56,z+s*.42);for(let z=Z0+.2;z<Z1;z+=.78)for(const [x,s] of [[X1,1],[X0,-1]])e(M.pietra,rb(.72,.32,.24,.06),x+s*.42,19.56,z)
  const P=[],U=[],o=1.15,i=9.5,a=[X0-o,X1+o,Z0-o,Z1+o],b=[X0+i,X1-i,Z0+i,Z1-i],y0=20.12,y1=24.1,k=2.6,q=(p,r,s,t,w0,w1)=>{const l=Math.hypot(i+o,y1-y0)/k;for(const [v,m,n] of [[p,0,0],[r,w0/k,0],[s,(w0+w1)/2/k,l],[p,0,0],[s,(w0+w1)/2/k,l],[t,(w0-w1)/2/k,l]]){P.push(...v);U.push(m,n)}},W0=a[1]-a[0],W1=b[1]-b[0],D0=a[3]-a[2],D1=b[3]-b[2]
  q([a[0],y0,a[3]],[a[1],y0,a[3]],[b[1],y1,b[3]],[b[0],y1,b[3]],W0,W1);q([a[1],y0,a[2]],[a[0],y0,a[2]],[b[0],y1,b[2]],[b[1],y1,b[2]],W0,W1);q([a[1],y0,a[3]],[a[1],y0,a[2]],[b[1],y1,b[2]],[b[1],y1,b[3]],D0,D1);q([a[0],y0,a[2]],[a[0],y0,a[3]],[b[0],y1,b[3]],[b[0],y1,b[2]],D0,D1);put(E,M.coppi,geo(P,null,U),0,Y,0);e(M.pluviale,bx(b[1]-b[0],.2,b[3]-b[2]),cx,y1,cz)
  for(const [x,z] of [[-34,31.5],[-20,29.5],[-4,31],[14,30],[33,31.5],[-36,8],[-34,-22],[38,4]]){e(M.intonaco,tiled(1.1,2.2,.8,PI3),x,22.7,z);e(M.pietra,bx(1.4,.16,1.1),x,23.85,z);for(const s of [-.28,.28])e(M.coppi,cy(.12,.14,.5,12),x+s,24.15,z)}}
 // ---- il ristorante a piano terra ----
 const S=scatole(e),zv=37.86,pil=[-40.8,-34.1,-27.4,-20.7,-14]
 const pila=(P,x,w)=>{for(let i=0;i<9;i++){const y=.16+i*.415;P(M.conci,tiled(w-(i?.05:0),.4,.62,PC),x,y+.2,-.13)}P(M.conci,bx(w-.12,3.95,.5),x,1.98,-.16);P(M.pietra,bx(w+.12,.2,.74),x,.1,-.13)}
 for(const x of pil)pila(F,x,1.42);for(const z of [30.7,24.1,17.5])pila(L,z,1.42);pila(L,37.3,1.4)
 S(M.pietra,-41.5,-13.3,3.88,4,37.6,38.2,PI3)
 // fascia rossa con le scritte
 for(const [P,a,b] of [[F,-41.85,-13.3],[L,17.1,38.35]]){P(M.rosso,rb(b-a,1.5,.34,.02),(a+b)/2,4.78,.18);P(M.nero,bx(b-a,.05,.38),(a+b)/2,4.02,.18);P(M.pietra,bx(b-a+.05,.07,.42),(a+b)/2,5.56,.2);P(M.rosso,bx(b-a,.03,.36),(a+b)/2,4.4,.18)}
 B.relief(E,M.kfc,M.kfcLato,3.5,1.75,-37.2,Y+4.82,38.36,0,.16,9);B.relief(E,M.kfc,M.kfcLato,3,1.5,-41.86,Y+4.82,33.9,-H,.15,8)
 // scudo sopra la porta e insegna a bandiera
 {const x=K.porta;e(M.nero,rb(2.08,2.08,.22,.1),x,4.92,38.45);e(M.bianco,rb(2,2,.24,.12),x,4.92,38.48);e(M.volto,pl(1.8,1.8),x,4.92,38.605);const g=qui(e,-41.15,3.42,38.7);g(M.nero,rb(.12,.9,.76,.05),0,0,0);for(const s of [-1,1])g(M.volto,pl(.66,.8),s*.064,0,0,s*H);g(M.nero,cy(.02,.02,.5,8).rotateX(H),0,.3,-.3)}
 // tenda a righe bianche e rosse
 {const x=K.porta,w=5.3;for(let i=0;i<11;i++){const m=i%2?M.bianco:M.rossoVivo,a=x-w/2+(i+.5)*w/11;e(m,bx(w/11-.003,.56,.05),a,3.72,39.34);e(m,bx(w/11-.003,.05,1.35),a,4,38.68)}for(const s of [-1,1])e(M.rossoVivo,bx(.05,.56,1.35),x+s*w/2,3.72,38.68);e(M.nero,bx(w-.1,.03,1.25),x,3.5,38.7);for(const u of [-1.7,-.55,.55,1.7])e(M.luce,cy(.07,.07,.02,16),x+u,3.478,38.8)}
 /** vetrata: telaio nero, tre luci, traversa e cassonetto */
 const vetrata=(P,c,w,porta)=>{const z=-.14,V=(x0,x1,y0,y1,d=.1)=>P(M.nero,bx(x1-x0,y1-y0,d),(x0+x1)/2,(y0+y1)/2,z),a=c-w/2,b=c+w/2;V(a,b,3.42,3.9,.3);for(let k=0;k<6;k++)P(M.nero,bx(w,.02,.02),c,3.47+k*.075,z+.16);V(a,b,2.78,2.87);V(a,a+.07,0,3.42);V(b-.07,b,0,3.42)
  if(porta){const l=c-1,r=c+1;V(l-.05,l+.05,0,2.8,.14);V(r-.05,r+.05,0,2.8,.14);for(const [p,q] of [[a,l],[r,b]]){V(p,q,0,.16);P(M.glass,pl(q-p-.1,2.62),(p+q)/2,1.47,z)}}
  else{V(a,b,0,.22,.14);for(const k of [1/3,2/3])V(a+w*k-.035,a+w*k+.035,.2,3.42);for(let k=0;k<3;k++)P(M.glass,pl(w/3-.07,2.56),a+w*(k+.5)/3,1.5,z)}
  for(let k=0;k<3;k++)P(M.glass,pl(w/3-.07,.55),a+w*(k+.5)/3,3.145,z)}
 vetrine.forEach((x,i)=>vetrata(F,x,5.3,i===1));fianchi.forEach(z=>vetrata(L,z,5.2))
 // scritte adesive sui vetri, pellicola rossa verso la cucina
 const kfcm=lettering(['Kentucky','Fried','Chicken'],768,768,'800 190px "Comic Sans MS","Segoe Print",cursive',-4,4),ades=std(0xffffff,.6,0,{map:kfcm,alphaTest:.4,side:T.DoubleSide});F(ades,pl(1.7,1.7),-24.05,1.75,-.13);F(M.adesivo,pl(1.9,.95),-16.5,1.7,-.13);L(M.adesivo,pl(1.7,.85),21,1.6,-.13)
 {const film=tex(1024,640,(c,W,Q)=>{const g=c.createLinearGradient(0,0,W,Q);g.addColorStop(0,'#c10f28');g.addColorStop(1,'#8c0b1b');c.fillStyle=g;c.fillRect(0,0,W,Q);c.globalAlpha=.14;for(let i=0;i<8;i++){c.fillStyle='#fff';c.fillRect(i*W/8,0,W/16,Q)}c.globalAlpha=1;const r=dice(8);alone(c,W*.72,Q*.55,300,'rgba(255,180,90,.45)');secchiello(c,W*.74,Q*.56,190,r,(c,x,y,s)=>cuoco(c,x,y,s));KF(c,'KFC',W*.28,Q*.4,200,'#fff');mano(c,'Buono da',W*.28,Q*.66,58,'#ffe2b4');mano(c,'leccarsi le dita',W*.28,Q*.77,58,'#ffe2b4')}),m=lit(std(0xffffff,.4,0,{map:film,emissive:0xffffff,emissiveMap:film}),.05,.55);for(const z of [34,27.4])L(m,pl(5.06,3.2),z,1.8,-.2)}
 // manifesti illuminati ai lati della porta, cartello degli orari
 for(const [x,n] of [[-34.1,0],[-27.4,1]]){F(M.nero,rb(.92,1.28,.09,.02),x,1.72,.24);F(M.manifesti[n],pl(.82,1.16),x,1.72,.288)}
 // telecamere, faretti, cavi e centraline
 for(const [P,x,y] of [[F,-14,3.55],[F,-34.1,3.7],[L,24.1,3.6]]){P(M.plastica,rb(.12,.18,.08,.02),x,y,.2);P(M.plastica,rb(.12,.12,.32,.04),x,y-.04,.4,.5,.2)}
 for(const [P,x,y] of [[F,-33.6,7.7],[L,27.5,7.6]]){P(M.plastica,rb(.42,.56,.2,.03),x,y,.12);for(const k of [-.1,.08])P(M.pluviale,cy(.012,.012,1.6,6),x+k,y-1.05,.05);P(M.pluviale,cy(.012,.012,2.4,6),x+.3,y+1,.05,0,0,.2)}
 for(const [P,x,y] of [[F,-20.6,6.55],[L,24.1,6.6],[F,14.5,11.1],[L,10.4,11]]){P(M.plastica,rb(.86,.6,.32,.03),x,y+.3,.42);P(M.nero,cy(.23,.23,.02,24).rotateX(H),x-.12,y+.3,.585);for(let k=0;k<4;k++)P(M.plastica,new T.TorusGeometry(.06+k*.055,.006,5,20),x-.12,y+.3,.6);for(const s of [-.3,.3])P(M.ferro,bx(.04,.05,.6),x+s,y-.02,.3)}
 // ---- marciapiede ----
 {const over=n=>({polygonOffset:true,polygonOffsetFactor:-n,polygonOffsetUnits:-2*n}),q=(m,x0,x1,z0,z1,y,per=1)=>{const g=pl(x1-x0,z1-z0).rotateX(-H),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<4;i++)u.setXY(i,(p.getX(i)+(x0+x1)/2)/per,(p.getZ(i)+(z0+z1)/2)/per);put(GR,m,g,(x0+x1)/2,y,(z0+z1)/2)}
  const lastre=tex(1024,1024,(c,W,Q)=>{const r=dice(31);c.fillStyle='#514b45';c.fillRect(0,0,W,Q);for(let j=0;j<8;j++){let x=-(j%2)*90;while(x<W){const w=150+(r()*3|0)*46,k=.8+r()*.32;for(const o of [0,W]){c.fillStyle='rgb('+(140*k|0)+','+(131*k|0)+','+(121*k|0)+')';c.fillRect(x+o+1.5,j*128+1.5,w-3,125);if(x>=0)break}x+=w}}for(let i=0;i<40;i++){const x=r()*W,y=r()*Q,R=10+r()*60,g=c.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,'rgba(30,24,20,'+(.05+r()*.12)+')');g.addColorStop(1,'rgba(30,24,20,0)');c.fillStyle=g;c.fillRect(x-R,y-R,2*R,2*R)}grit(c,W,Q,60000,.15,4)},1),pav=std(0xffffff,.86,0,{map:lastre,...over(1)})
  q(pav,-44.4,44.4,37.9,50.02,.279,3.6);q(pav,-50.02,-41.5,-44.4,50.02,.2785,3.6);q(std(0x26221f,.97,0,over(2)),K.porta-1.3,K.porta+1.3,38.5,39.9,.284)}
 // tavolini fuori sul fianco: ombrelloni, sedie rosse, teli con il marchio
 {const telo=tex(256,256,(c,W,Q)=>{c.fillStyle='#d9cdb8';c.fillRect(0,0,W,Q);c.fillStyle='#8e1620';c.fillRect(0,0,W,46)}),Mo={...M,telo:std(0xffffff,.8,0,{map:telo,side:T.DoubleSide}),pietra:M.pietra},rosse={legno:M.rossoVivo,legnoDoppio:std(0xc4122c,.45,.05,{side:T.DoubleSide}),nero:M.rosso}
  for(const z of [22.9,32.1])ombrellone(qui(e,-43,0,z),Mo,1.42,2.35)
  for(const [x,z] of FUORI){e(M.bianco,rb(.7,.03,.7,.01),x,.74,z);e(M.nero,cy(.03,.03,.72,12),x,.37,z);e(M.nero,cy(.22,.24,.02,24),x,.012,z);for(const s of [-1,1])sedia(qui(e,x,0,z+s*.72,s>0?Math.PI:0),rosse)}
  const banda=tex(1024,400,(c,W,Q)=>{c.fillStyle='#a3131f';c.fillRect(0,0,W,Q);c.fillStyle='#fff';c.beginPath();c.roundRect(W/2-125,50,250,250,20);c.fill();c.fillStyle='#c8102e';for(const s of [-1,1])c.fillRect(W/2+s*108-17,50,34,250);cuoco(c,W/2,165,94);KF(c,'KFC',W/2,348,72,'#fff')}),mb=std(0xffffff,.75,0,{map:banda,side:T.DoubleSide})
  const barr=(x,z,w,a)=>{const g=qui(e,x,0,z,a);g(mb,pl(w-.08,.74),0,.56,0);for(const s of [-1,1]){g(M.nero,cy(.022,.022,1,10),s*w/2,.5,0);g(M.nero,cy(.17,.19,.03,20),s*w/2,.015,0)}g(M.nero,cy(.014,.014,w,8).rotateZ(H),0,.95,0);g(M.nero,cy(.014,.014,w,8).rotateZ(H),0,.17,0)}
  for(const [a,c] of [[19.4,26.4],[28.6,35.6]]){for(const k of [.25,.75])barr(-44.25,a+(c-a)*k,(c-a)/2-.1,-H);for(const z of [a,c])barr(-43.4,z,1.6,0)}}
 // arredo urbano: cestino, paracarro, parcometro, rastrelliere con bicicletta, divieti, transenne, lampioni
 {const [x,z]=[-40.4,42.9];e(M.ferro,cy(.27,.24,.84,28),x,.46,z);for(let k=0;k<24;k++){const a=k/24*6.283;e(M.nero,bx(.028,.8,.02),x+Math.sin(a)*.275,.46,z+Math.cos(a)*.275,a)}e(M.ferro,cy(.29,.29,.06,28),x,.05,z);e(M.nero,new T.TorusGeometry(.27,.025,8,30).rotateX(H),x,.89,z);for(let k=0;k<4;k++){const a=k*H+.4;e(M.nero,bx(.03,.2,.03),x+Math.sin(a)*.24,.98,z+Math.cos(a)*.24)}e(M.nero,cy(.1,.3,.09,28),x,1.12,z)
  e(std(0xa9a39a,.9,0,{map:foto(blocchiUrl)}),new T.LatheGeometry([[.001,.78],[.1,.76],[.17,.68],[.19,.55],[.21,.06],[.23,0]].map(p=>new T.Vector2(...p)),24),-37.6,0,43.3)
  {const g=qui(e,-4.6,0,42.9);g(M.nero,rb(.34,1.55,.26,.03),0,.8,0);g(M.nero,rb(.38,.1,.3,.03),0,1.6,0);g(std(0x2f6fb5,.4),rb(.3,.24,.27,.02),0,1.42,0);g(M.plastica,rb(.22,.16,.02,.005),0,1.14,.13);g(M.acciaio,rb(.14,.2,.02,.005),0,.86,.13)}
  for(let i=0;i<4;i++){const a=-9.4+i*.9;e(M.acciaio,new T.TorusGeometry(.4,.026,10,24,Math.PI).rotateY(H),a,.5,42.6);for(const s of [-1,1])e(M.acciaio,cy(.026,.026,.5,10),a,.25,42.6+s*.4)}
  {const g=qui(e,-8.22,0,42.6,H),tubo=(a,b,r=.016)=>{const d=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...d);g(M.scuroBott,cy(r,r,l,8),(a[0]+b[0])/2,(a[1]+b[1])/2,0,0,0,Math.atan2(-d[0],d[1]))};for(const u of [-.52,.52]){g(M.nero,new T.TorusGeometry(.33,.018,8,34),u,.35,0);for(let k=0;k<12;k++)g(M.acciaio,bx(.004,.64,.004),u,.35,0,0,0,k/12*Math.PI);g(M.acciaio,cy(.03,.03,.08,10).rotateX(H),u,.35,0)}const s=[-.12,.36],a=[-.2,.85],h=[.38,.86];tubo(s,a);tubo(s,h);tubo(a,h);tubo([-.52,.35],s);tubo([-.52,.35],a);tubo([.52,.35],[.36,.98]);tubo(a,[-.23,.98]);g(M.nero,rb(.24,.05,.14,.02),-.23,1,0);g(M.nero,cy(.014,.014,.5,8).rotateX(H),.34,1.02,0);g(M.acciaio,new T.TorusGeometry(.09,.01,6,20),-.12,.36,.05)}
  const div=tex(256,256,c=>{c.fillStyle='#c5162c';c.beginPath();c.arc(128,128,126,0,7);c.fill();c.fillStyle='#1c4d9c';c.beginPath();c.arc(128,128,98,0,7);c.fill();c.strokeStyle='#c5162c';c.lineWidth=26;c.beginPath();c.moveTo(60,60);c.lineTo(196,196);c.stroke()}),md=std(0xffffff,.4,.2,{map:div,alphaTest:.5});for(const [a,b,ry] of [[-12.2,42.4,0],[-43.6,38.9,0]]){e(M.acciaio,cy(.03,.03,2.7,10),a,1.35,b);e(M.acciaio,cy(.3,.3,.02,28).rotateX(H),a,2.5,b+.035);e(md,cy(.3,.3,.004,28).rotateX(H).rotateZ(0),a,2.5,b+.05);e(md,pl(.6,.6),a,2.5,b+.056)}
  for(const [X,Z] of KFC.lamps){const g=qui(e,X,0,Z,Math.PI),c=[[.24,0],[.25,.1],[.19,.16],[.2,.5],[.15,.58],[.12,.95],[.15,1],[.1,1.08],[.085,2.2],[.11,2.26],[.07,2.34],[.055,4.5],[.075,4.56],[.05,4.64],[.045,6.1]].map(p=>new T.Vector2(...p));g(M.ferro,new T.LatheGeometry(c,20),0,0,0);g(M.ferro,new T.TubeGeometry(new T.CatmullRomCurve3([[0,6],[0,6.5],[.12,6.85],[.5,7.05],[.9,6.9],[1.05,6.55]].map(([a,b])=>new T.Vector3(0,b,-a))),26,.035,8),0,0,0);g(M.ferro,new T.TorusGeometry(.22,.014,6,26).rotateY(H),0,6.55,-.3);g(M.ferro,cy(.05,.2,.2,18),0,6.42,-1.05);g(M.luce,new T.SphereGeometry(.17,18,12),0,6.24,-1.05);g(M.ferro,new T.TorusGeometry(.19,.015,6,24).rotateX(H),0,6.33,-1.05)}}
 return {B,M}
}
/** Mette in scena il KFC: open = parti che prendono la neve, dry = parti al coperto. Restituisce il passo da fare a ogni immagine */
export function kfcIn(open,dry,renderer){
 const p=KFC,{B,M}=build(),S=salaKfc(B,M),Z={},add=(n,to)=>{const g=Z[n]=new T.Group();g.name='kfc-'+n;g.position.set(p.u,0,p.z);g.rotation.y=-p.dir*H;to.add(g);return g}
 add(E,open);for(const n of [IN,GR,'porte','buio'])add(n,dry)
 for(const [z,o] of B.close(1)){if(o.material.transparent)o.userData.noAO=true;if(z!==E)o.castShadow=false;Z[z].add(o)}
 for(const o of S.pavimenti){o.receiveShadow=true;Z[IN].add(o);specchio.floors.push(o)}for(const o of S.vivi)Z[IN].add(o)
 indoorAll(Z[IN],indoorEnv(renderer),1,.3)
 {const m=std(0x1a1614,.9),b=new T.Mesh(bx(27.4,3.9,.05),m),c=new T.Mesh(bx(.05,3.9,20),m);b.position.set(-27.4,Y+2,37.3);c.position.set(-41,Y+2,27.6);Z.buio.add(b,c)}
 // porta a due battenti: si aprono verso l'interno quando arrivi
 const ante=[-1,1].map(s=>{const g=new T.Group(),q=new T.Group(),v=new T.Mesh(pl(.86,2.6),M.glass);v.userData.noAO=true;q.add(v);for(const [a,b,x,y] of [[.06,2.72,-.44,0],[.06,2.72,.44,0],[.94,.08,0,1.33],[.94,.14,0,-1.3]]){const o=new T.Mesh(rb(a,b,.05,.01),M.nero);o.position.set(x,y,0);q.add(o)}for(const z of [-.06,.06]){const o=new T.Mesh(cy(.016,.016,1.2,12),M.acciaio);o.position.set(-s*.34,0,z);q.add(o)}q.position.x=-s*.47;g.add(q);g.position.set(K.porta+s*.94,Y+1.39,37.86);Z.porte.add(g);return [g,s]})
 const [dx,dz]=place(p,K.porta,37.86);let gap=0,was=-1
 return (sim,time,dt=0,eye)=>{
  const cam=eye?.position,n=Math.min(1,Math.max(0,cityGlow.value/1.2)),x=cam?.x??sim?.x??1e4,z=cam?.z??sim?.z??0,d=Math.hypot(p.u-x,p.z-z)
  if(Math.abs(n-was)>.004){was=n;B.glow(n)}
  Z[E].visible=d<1100;const near=d<210;for(const g of [Z[IN],Z[GR],Z.porte])g.visible=near;Z.buio.visible=!near&&d<1100;if(!near)return
  S.passo(time,dt,d);if(!sim)return
  const w=sim.parked&&Math.hypot(sim.x-dx,sim.z-dz)<2.8?1:0;gap+=(w-gap)*Math.min(1,dt*5);for(const [g,s] of ante)g.rotation.y=s*1.35*gap
 }
}
