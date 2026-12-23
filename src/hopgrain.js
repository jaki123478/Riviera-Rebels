// Hop & Grain: palazzo d'angolo di pietra bugnata con il pub sotto gli archi, dehors, tende e lucine; dentro mattoni, volte, arcata di pietra, banco a L e soppalco. Misure in hop.js.
import * as T from 'three'
import {foto} from './superfici.js'
import {luogo,piano,steso,minuti} from './luogo.js'
import {pietre,facciata,passo,lati,cornicione,zoccolo,fascia,angolo,falde,abbaino,comignolo,pluviale,ghiera,griglia,spenta,PB,PI} from './palazzi.js'
import {std,tex,rb,bx,cy,pl,tiled,geo,polished,dice,lettering} from './cantiere.js'
import {H,SANS,qui,scatole,parete,mostra,arcata,condotto,catenaria,riga,lastra} from './locali.js'
import {assi} from './salaroad.js'
import * as A from './arredopub.js'
import {materiali as ferriCucina,piastra,friggitrice} from './cucina.js'
import * as U from './hop.js'
import mattoniUrl from './assets/astra/mattoni.jpg'
import cementoUrl from './assets/astra/cemento.jpg'
import lastreUrl from './assets/city/lastre_d.jpg'
const {PUB,XL,XR,FR,RE,XS,XD,ZF,ZB,CU,TOP,SOP,ZS,ARCHI,FIANCO,BANCO,SPINA,SGAB,SALOTTI,LIBERI,SU,PILE,ZA,SCALA,CUCINA,RECINTI,FUORI,STUFE,PORTA}=U,PM=[1.35,1]
/** tenda inclinata con la balza: P guarda in fuori, larga w, sporge d */
export function tenda(P,M,telo,x,y,w,d=2.4,giu=.95){
 const g=geo(...(()=>{const p=[],u=[],n=Math.round(w/.4);for(let i=0;i<n;i++){const a=-w/2+w*i/n,b=a+w/n;for(const [q,r,s,t] of [[[a,0,0],[a,-giu,d],[b,-giu,d],[b,0,0]],[[a,-giu,d],[a,-giu-.24,d+.02],[b,-giu-.24,d+.02],[b,-giu,d]]])for(const v of [q,r,s,q,s,t]){p.push(...v);u.push(v[0]/w+.5,v[2]/d)}}return [p,null,u]})());P(telo,g,x,y,.12);for(const s of [-1,1])P(telo,geo([0,0,0,0,-giu,d,0,-giu,0],null,[0,0,1,1,0,1]),x+s*w/2,y,.12)
 P(M.nero,cy(.05,.05,w,10).rotateZ(H),x,y+.02,.12);P(M.nero,bx(w,.05,.05),x,y-giu,d+.1);for(const s of [-.42,.42]){const l=Math.hypot(d,giu+.5);P(M.nero,cy(.018,.018,l,6),x+s*w,y-(giu+1)/2-.02,.12+d/2,0,Math.atan2(d,-giu+.02)+Math.PI)}}
/** scala dritta con gradini di legno e fianchi di ferro: sale da z1 a z0 verso −Z */
export function scalone(P,M,legno,{x0,x1,z0,z1},h,n=17){const w=x1-x0,L=z1-z0,p=L/n,a=h/n;for(let k=0;k<n;k++)P(legno,rb(w-.06,.05,p+.03,.008),(x0+x1)/2,a*(k+1)-.025,z1-p*(k+.5));const l=Math.hypot(L,h),r=Math.atan2(h,L);for(const x of [x0,x1])P(M.nero,bx(.045,.28,l),x,h/2-.05,(z0+z1)/2,0,r);for(let k=0;k<=n;k+=2){const z=z1-L*k/n,y=h*k/n;P(M.nero,cy(.012,.012,.95,8),x0+.02,y+.48,z)}for(const [d,q] of [[.96,.024],[.5,.012]])P(M.nero,bx(q*2,q*2,l),x0+.02,h/2+d,(z0+z1)/2,0,r)}
function build(K){
 const {e,i,t,lit,arreda}=K,M=pietre(K,{conci:0xe2cfae,pietra:0xcdbb9a}),F={...A.materiali()};minuti(F);for(const n of A.LUCI){const m=F[n];lit(m,(m.emissiveIntensity||1)*.8,(m.emissiveIntensity||1)*1.15)}
 M.bulbo=lit(std(0xffffff,.4,0,{emissive:0xffcb84}),.8,3.2);M.telo=std(0x26282b,.85,0,{side:T.DoubleSide});M.lastre=std(0xa9a196,.86,0,{map:foto(lastreUrl),...steso(1)});M.ciottoli=std(0x8f8a82,.9,0,{map:foto(lastreUrl),...steso(1)});M.buio=std(0x14110e,.95)
 // ---- palazzo ----
 const G=lati(e,XL,XR,RE,FR),neg={tipo:'ferro',mont:3,trav:[.44]},altri=passo(XD,XR,8,j=>j===4?{y:0,w:3.3,h:6.1,f:1.6,serr:null,ghiera:11,porta:1}:{y:.45,w:3.7,h:5.9,f:1.75,serr:neg,ghiera:11}),terra=v=>({y0:0,y1:8.35,m:M.conci,vani:v,sp:.42})
 const alti=(a,b,n,ricco)=>[{y0:8.35,y1:13.1,m:M.conci,vani:passo(a,b,n,j=>({y:9.05,w:1.45,h:3,cima:ricco?j%2?'timpano':'arco':0,balcone:ricco&&(j%6===2||j%6===5)?2.9:0,ringhiera:ricco?.55:0}))},{y0:13.1,y1:17.3,vani:passo(a,b,n,j=>({y:13.85,w:1.4,h:2.75,f:.68,chiave:ricco,balcone:ricco&&j%6===0?2.5:0,ringhiera:.55}))},{y0:17.3,y1:20.8,vani:passo(a,b,n,{y:18.1,w:1.35,h:1.85})}]
 facciata(...[G.F[0],M,G.F[1],G.F[2]],[terra([...ARCHI.map(([x,y,w,h,f])=>({x,y,w,h,f,serr:null,ghiera:13,b:.6})),...altri]),...alti(XL,XR,24,1)])
 facciata(G.L[0],M,RE,FR,[terra([...FIANCO.map(([x,y,w,h,f])=>({x,y,w,h,f,serr:null,ghiera:13,b:.6})),...passo(RE,17.6,9,j=>j===5?{y:0,w:3.2,h:6.1,f:1.55,serr:null,ghiera:11,porta:1}:{y:.45,w:3.7,h:5.9,f:1.75,serr:neg,ghiera:11})]),...alti(RE,FR,22,1)])
 for(const k of ['R','D']){const [P,a,b]=G[k];facciata(P,M,a,b,[terra(passo(a,b,11,{y:1.2,w:2,h:3.8,f:.9,serr:neg})),...alti(a,b,20,0)])}
 for(const [k,[P,a,b]] of Object.entries(G)){zoccolo(P,M,k==='F'?XD:a,k==='L'?17.6:b,[k==='F'?0:1,k==='L'?0:1],.45);fascia(P,M,a,b,8.05);fascia(P,M,a,b,12.9,[1,1],.8);fascia(P,M,a,b,17.1,[1,1],.8);cornicione(P,M,a,b,20.8);angolo(P,M,a,1,8.4,20.7);angolo(P,M,b,-1,8.4,20.7)}
 // portoni ad arco
 for(const [P,x,w,h,f] of [[G.F[0],altri[4].x,3.3,6.1,1.6],[G.L[0],passo(RE,17.6,9,{})[5].x,3.2,6.1,1.55]]){const q=h-f;P(M.portone,tiled(w,q,.1,[1.3,1.3]),x,q/2,-.36);for(const s of [-1,1])for(const [a,b] of [[.3,.9],[1.4,1.2],[2.8,1.4]]){P(M.portone,rb(w/2-.34,b,.08,.03),x+s*w/4,a+b/2,-.3);P(M.portone,rb(w/2-.6,b-.24,.07,.03),x+s*w/4,a+b/2,-.27)}P(M.nero,bx(.02,q,.02),x,q/2,-.3);for(const s of [-1,1])P(M.ottone,new T.TorusGeometry(.08,.014,8,20),x+s*.24,1.4,-.24);P(M.portone,bx(w,.2,.22),x,q,-.32);P(M.vetro,lastra([x,q,w,f,f],7),0,0,-.4);for(let k=1;k<8;k++){const a=k/8*Math.PI;P(M.ferro,bx(.02,f-.1,.02),x+Math.cos(a)*f*.48,q+Math.sin(a)*f*.48,-.35,0,0,a-H)}}
 // tetto: mansarda d'ardesia con abbaini, falda di zinco, comignoli
 e(M.ardesia,falde(XL-.5,XR+.5,RE-.5,FR+.5,22,3.7,1.5,2));e(M.zinco,falde(XL+.9,XR-.9,RE+.9,FR-.9,25.7,1.5,11,3));for(const [P,a,b] of Object.values(G)){P(M.zinco,bx(b-a-1.6,.16,.3),(a+b)/2,25.72,-.95);passo(a+3,b-3,8,{}).forEach((v,j)=>abbaino(P,M,v.x,22.7,-.05,j*3+1))}
 for(const [x,z] of [[-30,20],[-10,26],[12,25],[34,22],[-28,-8],[-26,-32],[30,-30]])comignolo(e,M,x,25.9,z,2.4)
 for(const x of [-9.75,17.4,43.6])pluviale(G.F[0],M,x,20.8);for(const z of [17.7,-14])pluviale(G.L[0],M,z,20.8)
 // ---- vetrine del pub: telaio nero, fascia sull'imposta, lunetta ----
 const vetrata=(P,[x,y,w,h,f],porta)=>{const z=-.34,imp=h+y-f,top=imp-.72,N=porta?0:3;P(M.glass,lastra([x,imp,w,f,f]),0,0,z);for(let k=1;k<4;k++){const u=-w/2+w*k/4;P(M.nero,bx(.055,f*Math.sqrt(1-(2*u/w)**2),.08),x+u,imp+f*Math.sqrt(1-(2*u/w)**2)/2,z+.03)}{const L=[];for(let k=0;k<=20;k++){const a=k/20*Math.PI;L.push(new T.Vector3(Math.cos(a)*(w/2-.04),Math.sin(a)*(f-.04),0))}P(M.nero,new T.TubeGeometry(new T.CatmullRomCurve3(L),26,.05,6),x,imp,z+.03)}
  P(M.nero,bx(w,.76,.2),x,imp-.36,z+.04);for(const s of [-1,1])P(M.nero,bx(.12,.02,.03),x,imp-.36+s*.3,z+.15)
  if(!porta){P(M.glass,pl(w,top-y),x,(top+y)/2,z);for(let k=0;k<=4;k++)P(M.nero,bx(k%4?.055:.09,top-y,.09),x-w/2+.04+(w-.08)*k/4,(top+y)/2,z+.03);for(const q of [y+.06,y+(top-y)*.52,top])P(M.nero,bx(w,.08,.1),x,q,z+.03)}
  else{const l=1.62;for(const s of [-1,1]){const a=(w/2-l/1)+0,u=x+s*(l+a/2);P(M.glass,pl(a,top),u,top/2,z);for(const q of [-1,1])P(M.nero,bx(.09,top,.1),u+q*(a/2-.045),top/2,z+.03);for(const q of [.12,2.7])P(M.nero,bx(a,.1,.1),u,q,z+.03)}P(M.glass,pl(l*2,top-2.75),x,(top+2.75)/2,z);for(const q of [2.75,top])P(M.nero,bx(l*2+.1,.1,.12),x,q,z+.03);P(M.nero,bx(.06,top-2.75,.09),x,(top+2.75)/2,z+.03)}}
 ARCHI.forEach((v,j)=>vetrata(G.F[0],v,j===1));FIANCO.forEach(v=>vetrata(G.L[0],v));K.porta({x:PORTA,z:FR-.31,w:3.2,h:2.68,m:M.nero,traversa:.95})
 // insegna con le lampade a collo d'oca
 {const P=G.F[0],s=tex(1536,360,(c,W,Q)=>{c.fillStyle='#1a1a1a';c.fillRect(0,0,W,Q);riga(c,'HOP & GRAIN',W/2,138,190,'#ffd691',1380,'center',900);riga(c,'MODERN PUB & KITCHEN',W/2,286,72,'#f0d9ae',1100,'center',600)}),m=lit(std(0xffffff,.45,0,{map:s,emissive:0xffffff,emissiveMap:s}),.35,1.25);P(M.nero,rb(4.7,1.12,.2,.03),PORTA,4.42,.06);P(m,pl(4.5,1.02),PORTA,4.42,.165);for(const x of [-1.5,0,1.5])arreda(e,A.collo,F,PORTA+x,5.25,FR+.02)}
 arreda(e,A.bandiera,F,XL-.02,4.5,30.95,-H);arreda(e,A.bacheca,F,-27.7,1.1,FR+.02);arreda(e,A.neon,F,-31.7,2.4,ZF+.2)
 for(const [x,,w] of ARCHI.slice(2))tenda(G.F[0],M,M.telo,x,4.95,w+.6,2.7,1.15)
 // ---- dehors ----
 for(const [a,b,c,d] of RECINTI){const f=(P,L)=>{for(let k=0;k<=Math.round(L/.14);k++)P(M.nero,bx(.014,.82,.014),-L/2+k*L/Math.round(L/.14),.52,0);for(const y of [.1,.94])P(M.nero,bx(L,.04,.03),0,y,0);for(let k=0;k<=Math.round(L/2);k++){const u=-L/2+k*L/Math.round(L/2);P(M.nero,cy(.035,.035,1.08,10),u,.54,0);P(M.nero,new T.SphereGeometry(.05,10,8),u,1.1,0)}};f(qui(e,(a+b)/2,0,d),b-a);f(qui(e,a,0,(c+d)/2,H),d-c);f(qui(e,b,0,(c+d)/2,H),d-c);for(let x=a+1.1;x<b-.5;x+=2.1)e(M.coppi,rb(1.1,.22,.24,.04),x,1.02,d+.05)}
 for(const [x,z] of FUORI){arreda(e,A.tavolo,F,x,0,z);for(const s of [-1,1])arreda(e,A.tolix,F,x+s*.8,0,z,-s*H);e(F.ottone,cy(.04,.05,.09,14),x,.8,z)}for(const [x,z] of STUFE)arreda(e,A.fungo,F,x,0,z)
 arreda(e,A.cavalletto,F,-26.6,0,37.4,.35);arreda(e,A.rastrelliera,F,-41,0,24,H);for(const [x,z] of [[-26.9,33.9],[-21.6,33.9]])e(M.concio,cy(.34,.26,.62,24),x,.31,z);for(const z of [14,12.6]){e(M.nero,cy(.27,.25,.95,20),-41,.48,z);e(M.nero,cy(.29,.29,.05,20),-41,.97,z)}e(M.zinco,rb(.9,1.15,.42,.03),-38,.58,16)
 for(const [a,b] of [[[-20.4,3.85,35.7],[-15.2,3.85,35.7]],[[-15.2,3.85,35.7],[-10,3.85,35.7]],[[-21,3.4,38.6],[-15.4,3.1,38.6]],[[-15.4,3.1,38.6],[-9.8,3.4,38.6]],[[-21,3.4,38.6],[-20.6,3.9,35.8]],[[-9.8,3.4,38.6],[-9.9,3.9,35.8]]])catenaria(e,M,a,b,12,.22);for(const x of [-21,-15.4,-9.8])e(M.nero,cy(.03,.035,3.4,10),x,1.7,38.6)
 for(const [x,z] of PUB.lamps){e(M.nero,cy(.2,.24,.5,16),x,.25,z);e(M.nero,cy(.055,.085,3.1,14),x,2,z);for(const y of [.62,1.2,3.4])e(M.nero,new T.TorusGeometry(.085,.022,8,18).rotateX(H),x,y,z);e(M.nero,cy(.2,.1,.16,6),x,3.62,z);e(M.luce,cy(.2,.13,.44,6),x,3.92,z);for(let k=0;k<6;k++)e(M.nero,bx(.016,.48,.016),x+Math.sin(k*Math.PI/3)*.185,3.92,z+Math.cos(k*Math.PI/3)*.185,k*Math.PI/3);e(M.nero,cy(.03,.27,.2,6),x,4.24,z);e(M.nero,new T.SphereGeometry(.05,10,8),x,4.38,z)}
 t(M.lastre,piano([[-44.4,44.4,FR,44.4],[-44.4,XL,RE,FR]],0,[2.4,2.4]))
 // ---- sala: muri di mattoni con gli stessi archi ----
 const S={mattone:std(0xc4aa98,.92,0,{map:spenta(mattoniUrl,.52)}),volta:std(0xb09684,.94,0,{map:spenta(mattoniUrl,.52),side:T.DoubleSide}),pietra:std(0xc0ae90,.86,0,{map:foto(cementoUrl)}),trave:std(0x8a6a50,.78,0,{map:assi(62,'#3a281c',.35)}),legno:std(0xb48a66,.6,0,{map:assi(61,'#4a3222',.35)}),nero:std(0x1a1a1b,.42,.5),piano:std(0x4a4c4e,.34,.35,{map:foto(cementoUrl)}),led:lit(std(0xffffff,.4,0,{emissive:0xffb050}),2,2.6),bulbo:lit(std(0xffffff,.4,0,{emissive:0xffc980}),2.2,3),acciaio:std(0xa8adb0,.32,.85),bianco:std(0xe9e6de,.4),mattonelle:std(0xdcd8ce,.3),ottone:std(0xb58a4a,.32,.88)};S.trave.userData.lustro=2;S.volta.userData.lustro=2.2
 const X=scatole(i),front=qui(i,0,0,ZF,Math.PI),sin=qui(i,XS,0,0,H),VI=ARCHI.map(([x,y,w,h,f])=>[-x,y,w,h,f]),VF=FIANCO.map(([z,y,w,h,f])=>[-z,y,w,h,f])
 front(S.mattone,parete(-XD,-XS,0,TOP+.5,VI,.2,PM));for(const v of VI)front(S.pietra,mostra(v,.42,.06,PI));sin(S.mattone,parete(-ZF,-ZB,0,TOP+.5,VF,.2,PM));for(const v of VF)sin(S.pietra,mostra(v,.42,.06,PI))
 for(const [x,,w] of ARCHI)if(x!==PORTA)X(S.pietra,x-w/2-.1,x+w/2+.1,.38,.47,ZF-.12,ZF+.26,PI);for(const [z,,w] of FIANCO)X(S.pietra,XS-.26,XS+.12,.38,.47,z-w/2-.1,z+w/2+.1,PI)
 X(S.mattone,XD,XD+.2,0,TOP+.5,ZB,ZF,PM);X(S.mattone,XS,CUCINA[0],0,TOP+.5,ZB-.2,ZB,PM);X(S.mattone,CUCINA[1],XD,0,TOP+.5,ZB-.2,ZB,PM);X(S.mattone,CUCINA[0],CUCINA[1],2.4,TOP+.5,ZB-.2,ZB,PM);X(S.nero,CUCINA[0]-.08,CUCINA[0]+.04,0,2.45,ZB-.24,ZB+.04);X(S.nero,CUCINA[1]-.04,CUCINA[1]+.08,0,2.45,ZB-.24,ZB+.04);X(S.nero,CUCINA[0]-.08,CUCINA[1]+.08,2.38,2.5,ZB-.24,ZB+.04)
 // voltine di mattoni tra le travi
 {const n=8,p=(XD-XS)/n;for(let k=0;k<n;k++){const a=XS+k*p,P=[],Q=[],m=9;for(let j=0;j<m;j++){const f=q=>{const u=q/m*2-1;return [a+p*q/m,TOP+.06+.36*Math.sqrt(1-u*u*.98)]},[x0,y0]=f(j),[x1,y1]=f(j+1);for(const [x,y,z] of [[x0,y0,ZF],[x0,y0,ZB],[x1,y1,ZB],[x0,y0,ZF],[x1,y1,ZB],[x1,y1,ZF]]){P.push(x,y,z);Q.push(z/1.35,(x+y*.4)/1)}}i(S.volta,geo(P,null,Q));if(k)X(S.trave,a-.16,a+.16,TOP-.22,TOP+.12,ZB,ZF,[1.6,1.6])}}
 // arcata di pietra che attraversa la sala
 {const L=[XS,PILE[0],PILE[1],XD];for(const x of PILE){X(S.mattone,x-.46,x+.46,0,3.4,ZA-.46,ZA+.46,PM);X(S.pietra,x-.52,x+.52,0,.3,ZA-.52,ZA+.52,PI);for(const [y,o] of [[3.36,.05],[3.46,.1],[3.6,.16]])X(S.pietra,x-.46-o,x+.46+o,y,y+.14,ZA-.46-o,ZA+.46+o,PI)}for(const x of [XS+.24,XD-.24]){X(S.mattone,x-.24,x+.24,0,3.4,ZA-.46,ZA+.46,PM);for(const [y,o] of [[3.36,.05],[3.46,.1],[3.6,.16]])X(S.pietra,x-.24-o,x+.24+o,y,y+.14,ZA-.46-o,ZA+.46+o,PI)}
  for(let k=0;k<3;k++){const a=L[k]+(k?.46:.48),b=L[k+1]-(k<2?.46:.48),{muro,sotto,ghiera:gh}=arcata(b-a,3.74,TOP,3.1,.92,PI);i(S.mattone,muro,(a+b)/2,0,ZA);i(S.pietra,sotto,(a+b)/2,0,ZA);i(S.pietra,gh,(a+b)/2,0,ZA)}for(const x of PILE)X(S.mattone,x-.47,x+.47,3.74,TOP,ZA-.46,ZA+.46,PM)}
 // condotti neri con le bocchette
 for(const [z,y] of [[28.6,6.35],[22.7,6.55]]){condotto(i,S.nero,[XS,y,z],[XD,y,z],.29);for(const x of [-33,-24.2,-15]){i(S.nero,cy(.2,.24,.42,22),x,y-.42,z);i(S.nero,cy(.38,.24,.1,26),x,y-.66,z);for(const r of [.12,.22,.32])i(S.acciaio,new T.TorusGeometry(r,.012,6,24).rotateX(H),x,y-.71,z)}for(let x=XS+2;x<XD;x+=4.4)i(S.nero,bx(.03,TOP-y,.03),x,(TOP+y)/2+.1,z)}
 // ---- soppalco ----
 X(S.nero,XS,XD,SOP-.32,SOP-.05,ZS-.12,ZS);X(S.nero,XS,XD,SOP-.05,SOP-.02,ZS-.2,ZS+.04);X(S.nero,XS,XD,SOP-.35,SOP-.32,ZS-.2,ZS+.04);X(S.trave,XS,XD,SOP-.3,SOP-.26,ZB,ZS-.12,[1.6,1.6]);for(let x=XS+1.3;x<XD;x+=1.75)X(S.trave,x-.08,x+.08,SOP-.44,SOP-.26,ZB,ZS-.1,[1.6,1.6]);for(const x of [-34.8,-22])i(S.nero,cy(.075,.075,SOP-.3,16),x,(SOP-.3)/2,ZS-.12)
 K.pavimento(piano([[XS,XD,ZB,ZS]],SOP,[2.3,2.3]),std(0x9c7b5e,.5,0,{map:assi(91,'#5a3c28',.42)}))
 {const L=SCALA.x0-XS,n=Math.round(L/.16);for(let k=0;k<=n;k++)X(S.nero,XS+L*k/n-.008,XS+L*k/n+.008,SOP,SOP+1,ZS-.07,ZS-.054);for(const y of [.1,1.02])X(S.nero,XS,SCALA.x0,SOP+y-.02,SOP+y+.02,ZS-.085,ZS-.035);for(let k=0;k<=13;k++)X(S.nero,XS+L*k/13-.022,XS+L*k/13+.022,SOP,SOP+1.05,ZS-.085,ZS-.04)}
 X(S.nero,SCALA.x1,XD,SOP+1,SOP+1.04,ZS-.085,ZS-.035);X(S.nero,SCALA.x1,XD,SOP+.08,SOP+.12,ZS-.085,ZS-.035);for(const x of [SCALA.x1+.02,SCALA.x1+.2,SCALA.x1+.4])X(S.nero,x-.012,x+.012,SOP,SOP+1.02,ZS-.075,ZS-.045);scalone(i,S,S.legno,SCALA,SOP);for(const [x,z] of SU){arreda(i,A.tavolo,F,x,SOP,z,0,1.1,.7);for(const s of [-1,1])arreda(i,A.tolix,F,x+s*.85,SOP,z,-s*H);arreda(i,A.boccale,F,x+.2,SOP+.76,z+.1,0,1)}
 for(let x=-34.6;x<XD-1;x+=3.35){i(S.nero,cy(.05,.05,.04,14).rotateX(H),x,5.9,ZB+.02);i(S.nero,cy(.012,.012,.16,8).rotateX(H),x,5.9,ZB+.1);i(S.bulbo,new T.SphereGeometry(.055,12,10),x,5.82,ZB+.19)}
 // ---- banco ----
 {const b=BANCO,zf=b.z+b.l/2,legno=S.legno;X(legno,b.x0,b.x1,.1,1.02,zf-.1,zf-.02,[1.6,1.6]);X(legno,b.x1-.1,b.x1-.02,.1,1.02,ZB,zf-.1,[1.6,1.6]);X(S.nero,b.x0,b.x1-.06,0,.1,zf-.16,zf-.08);X(S.nero,b.x1-.16,b.x1-.08,0,.1,ZB,zf-.1)
  const panel=(P,L,n)=>{for(let k=0;k<n;k++){const w=L/n-.16,x=-L/2+(k+.5)*L/n;for(const s of [-1,1]){P(legno,rb(.05,.68,.035,.01),x+s*w/2,.55,.015);P(legno,rb(w,.05,.035,.01),x,.55+s*.33,.015)}}P(S.led,bx(L,.012,.02),0,1.0,.03)};panel(qui(i,(b.x0+b.x1)/2,0,zf-.02),b.x1-b.x0,9);panel(qui(i,b.x1-.02,0,(ZB+zf)/2,H),zf-ZB,3)
  X(S.piano,b.x0-.06,b.x1+.12,1.02,1.1,b.z-b.l/2,zf+.12,[2,2]);X(S.piano,b.x1-.75,b.x1+.12,1.02,1.1,ZB,b.z-b.l/2,[2,2]);i(S.ottone,cy(.024,.024,b.x1-b.x0,10).rotateZ(H),(b.x0+b.x1)/2,.2,zf+.12);i(S.ottone,cy(.024,.024,zf-ZB,10).rotateX(H),b.x1+.12,.2,(ZB+zf)/2+.06);for(let x=b.x0+.3;x<b.x1;x+=1.45)X(S.ottone,x-.012,x+.012,.19,.21,zf-.04,zf+.12)
  X(S.nero,b.x0,-23.2,0,.86,ZB,ZB+.58);X(S.piano,b.x0,-23.1,.86,.92,ZB,ZB+.64,[2,2]);for(let x=b.x0+.5;x<-24;x+=1.1){X(S.led,x-.42,x+.42,.72,.735,ZB+.55,ZB+.57);X(M.glass,x-.46,x+.46,.1,.78,ZB+.585,ZB+.59);for(let k=0;k<7;k++)i(F.bottiglie[k%5],cy(.03,.032,.2,8),x-.36+k*.12,.24,ZB+.5)}
  for(let k=0;k<4;k++)arreda(i,A.bottigliera,F,-32.5+k*2.4,.92,ZB+.02);arreda(i,A.lavagna,F,-34.95,1.35,ZB+.03,0,0);arreda(i,A.lavagna,F,-22.85,1.35,ZB+.03,0,1)
  arreda(i,A.spina,F,SPINA,1.1,b.z);for(const [x,k] of [[-32.6,0],[-32.3,1],[-31,2],[-26.6,0],[-26.35,1],[-26.1,2],[-24.9,0],[-23.6,1]])arreda(i,A.boccale,F,x,1.1,b.z+.18,x,k);X(S.nero,-26,-25.6,1.1,1.42,b.z-.3,b.z-.05);X(F.luceLatte,-25.98,-25.62,1.2,1.4,b.z-.31,b.z-.3)
  for(const [x,z,a] of SGAB)arreda(i,A.sgabello,F,x,0,z,a)}
 for(const x of [-31.4,-25.4]){arreda(i,A.lampadario,F,x,3.95,21.95);for(const s of [-1.5,1.5])i(S.nero,cy(.01,.01,TOP-3.95,6),x+s,(TOP+3.95)/2,21.95)}
 // ---- tavoli ----
 const lampada=(x,z,y=3.3)=>{arreda(i,A.cupola,F,x,y,z);i(S.nero,cy(.006,.006,TOP-y,6),x,(TOP+y)/2,z)},birre=(x,z,y=.76)=>{arreda(i,A.boccale,F,x+.16,y,z+.1,x,Math.abs(Math.round(x*3))%3);arreda(i,A.boccale,F,x-.18,y,z-.12,z,Math.abs(Math.round(z*3))%3);i(S.nero,rb(.12,.1,.09,.01),x,y+.05,z);i(S.bianco,bx(.1,.08,.05),x,y+.11,z)}
 SALOTTI.forEach(([x,z,a],n)=>{const X0=a==='x';arreda(i,A.tavolo,F,x,0,z,X0?H:0,1.4,.72);for(const s of [-1,1])arreda(i,A.divanetto,F,x+(X0?s*.98:0),0,z+(X0?0:s*.98),X0?-s*H:s<0?0:Math.PI,1.45);birre(x,z);if(n%2===0||X0)lampada(x,z)})
 for(const [x,z,a] of LIBERI){arreda(i,A.tavolo,F,x,0,z,a,1.15,.72);for(const s of [-1,1])arreda(i,A.tolix,F,x+(a?0:s*.85),0,z+(a?s*.85:0),a?s<0?0:Math.PI:-s*H);birre(x,z);lampada(x,z,3.4)}
 arreda(i,A.neon,F,-27.75,2.55,ZF-.04,Math.PI);for(const [x,y,z,a,n] of [[-21.15,2.3,ZF-.03,Math.PI,0],[-15.2,2.3,ZF-.03,Math.PI,1],[XS+.03,2.4,24.6,H,2],[XD-.03,2.2,31,-H,3],[-20.6,2.1,ZB+.03,0,1],[-19.4,2.1,ZB+.03,0,2],[XD-.03,5.6,19.4,-H,0]])arreda(i,A.manifesto,F,x,y,z,a,n)
 arreda(i,A.botte,F,-14.1,0,17.45);for(const x of [-12.8,-12.2,-11.6])arreda(i,A.fusto,F,x,0,17.4);arreda(i,A.fusto,F,-12.5,.6,17.4)
 // ---- cucina oltre la porta ----
 X(S.mattonelle,-21,-10.4,0,3,CU,CU+.05);X(S.mattonelle,-21.05,-21,0,3,CU,ZB-.2);X(S.mattonelle,-10.4,-10.35,0,3,CU,ZB-.2);X(S.bianco,-21,-10.4,3,3.05,CU,ZB-.2);{const C=ferriCucina(),w=lit(std(0xffffff,.4,0,{emissive:0xf4f0e4}),1.6,1.6);X(w,-19,-13,2.96,2.98,14.4,14.7);arreda(i,piastra,C,-16.4,0,CU+.5);arreda(i,friggitrice,C,-14.4,0,CU+.5);X(S.acciaio,-20.8,-17.5,.86,.9,CU,CU+.7);for(const x of [-20.6,-17.7])X(S.acciaio,x-.02,x+.02,0,.86,CU+.6,CU+.64);X(S.acciaio,-20.8,-17.6,1.5,1.53,CU,CU+.34);for(let k=0;k<6;k++)i(k%2?S.ottone:S.acciaio,cy(.13,.13,.2,20),-20.4+k*.5,1.63,CU+.18)}
 K.pavimento(piano([[-21,-10.4,CU,ZB]],.004,[1.2,1.2]),std(0x8e8a84,.5,0,{map:foto(cementoUrl)}));K.pavimento(piano([[XS,XD,ZB,FR-.1]],.004,[2.3,2.3,1]),polished(std(0xb0896a,.44,0,{map:assi(93,'#5f3f2a',.42)}),.16));X(std(0x17130f,.97),PORTA-1.4,PORTA+1.4,.005,.015,30.2,32.2)
}
export const pubIn=luogo(PUB,build,{dentro:150,buio:[[-23,3.4,32.2,26.6,6.6],[XS+.3,3.4,24.6,15,6.6,-H]]})
