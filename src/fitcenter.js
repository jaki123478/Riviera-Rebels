// Fitness Center visto da fuori: telaio d'acciaio nero, vetrate a due piani, doghe di legno, cemento a vista, pensilina con la scritta, prato con le sbarre, parcheggio. Misure in fitness.js.
import {ferma} from './lussi.js'
import * as T from 'three'
import {foto} from './superfici.js'
import {place} from './distributori.js'
import {cityGlow} from './light.js'
import {indoorEnv,indoorAll} from './chiuso.js'
import {shopCar} from './shopcar.js'
import {std,tex,rb,bx,cy,pl,tiled,yard,dice,grit,pane,lettering,specchi,still} from './cantiere.js'
import {F,FITNESS,COLONNE,VETRI,SETTI,AIUOLE,FILE,PASSO,STALLI,SOSTE,CAMPO,PALETTI,PALI,CIUFFI} from './fitness.js'
import {graminacee} from './graminacee.js'
import {Y,H,SANS,qui,scatole,parete,riga,alone} from './locali.js'
import {salaFitness,casseri,doghe,laminato,doppiaT} from './salafit.js'
import cementoUrl from './assets/astra/cemento.jpg'
import erbaUrl from './assets/land/erba_d.jpg'
const E='esterno',IN='interno',GR='terra',PI=Math.PI,C24=[2.4,2.4],D9=[1.9,.98],ZF=6.15,XD=15.65
function build(){
 const B=yard(),{put,lit}=B,e=(m,g,x,y,z,...q)=>put(E,m,g,x,Y+y,z,...q),X=scatole(e)
 const M={cem:std(0xbfc4c8,.86,0,{map:casseri()}),legno:std(0xf0dccb,.66,0,{map:doghe()}),trave:std(0x434b55,.6,.08,{map:laminato()}),nero:std(0x1c1e21,.46,.45),grigio:std(0x868b8f,.5,.35),acciaio:std(0xb4b8bb,.3,.9),bianco:std(0xeeeeea,.5),scuro:std(0x25272a,.7,.1),gomma:std(0x121314,.9),glass:pane(0xaab4b0,.1),luce:lit(std(0xffffff,.4,0,{emissive:0xffd9a0}),.55,2.6),fredda:lit(std(0xffffff,.4,0,{emissive:0xf2f6ff}),.3,2.4),rosso:std(0xb3201c,.4,.2),giallo:std(0xd8a420,.6),verde:std(0x3f6b2c,.8),telaio:std(0x24272b,.4,.3)}
 const tubo=(P,m,a,b,r=.02,n=10)=>{const A=new T.Vector3(...a),D=new T.Vector3(...b).sub(A),L=D.length();P(m,cy(r,r,L,n),A.x+D.x/2,A.y+D.y/2,A.z+D.z/2,Math.atan2(D.x,D.z),Math.acos(D.y/L))}
 /** serramento: vetro, montanti e traverse. righe = quote relative 0..1 */
 const serra=(P,x0,x1,y0,y1,n,righe)=>{const w=x1-x0,h=y1-y0,x=(x0+x1)/2;P(M.glass,pl(w,h),x,(y0+y1)/2,0);for(let i=0;i<=n;i++)P(M.nero,bx(i%n?.06:.09,h,.13),x0+.03+(w-.06)*i/n,(y0+y1)/2,0);for(const k of righe)P(M.nero,bx(w,k%1?.06:.09,.13),x,y0+.03+(h-.06)*k,0)}
 const A=qui(e,0,0,5.94),R=qui(e,XD-.14,0,0,H),ALTI=[0,.36,.76,1],BASSI=[0,.22,.68,1]
 // ---- facciata: telaio, vetrate, doghe, setti di cemento ----
 for(const x of COLONNE)doppiaT(X,M.trave,[x,0,ZF],[x,9.3,ZF],.46,.5)
 const travata=(y,h,w=.46)=>{for(let i=1;i<COLONNE.length;i++)doppiaT(X,M.trave,[COLONNE[i-1]+.2,y,ZF],[COLONNE[i]-.2,y,ZF],h,w);doppiaT(X,M.trave,[XD,y,-14.4],[XD,y,ZF-.2],h,w)};travata(3.8,.7);travata(8.6,.7)
 X(M.nero,-15.72,15.95,9.3,9.4,ZF-.34,ZF+.3);X(M.nero,XD-.3,XD+.3,9.3,9.4,-17.9,ZF);X(M.nero,-15.72,-15.2,9.3,9.4,-17.9,ZF);X(M.nero,-15.7,15.9,9.3,9.4,-18,-17.5)
 for(const [a,b] of VETRI){const n=Math.max(3,Math.round((b-a)/1.7));serra(A,a,b,.1,3.8,n,BASSI);serra(A,a,b,4.5,7.3,n,ALTI);X(M.cem,a,b,-.05,.1,5.72,6.2,C24)}
 serra(A,-3,2.7,4.5,7.3,4,ALTI);X(M.cem,-4.72,-2.98,4.5,7.3,5.8,6.12,C24);for(const [a,b] of SETTI)X(M.cem,a,b,0,3.8,5.6,6.3,C24)
 for(let i=1;i<COLONNE.length;i++)X(M.legno,COLONNE[i-1]+.24,COLONNE[i]-.24,7.3,8.62,5.86,6.06,D9)
 // ---- pensilina con la scritta ----
 X(M.trave,-6.1,2.95,3.74,4.54,5.98,7.2,[2,2]);X(M.nero,-6.14,2.99,4.5,4.56,5.96,7.24);X(M.nero,-6.14,2.99,3.72,3.78,5.96,7.24);X(M.scuro,-5.9,2.75,3.715,3.73,6.1,7.1);for(const x of [-5,-3.85,-.9,1.95])e(M.luce,cy(.07,.07,.012,18),x,3.712,6.7)
 {const t=lettering(['FITNESS CENTER'],2100,390,'800 322px '+SANS,4,4),fa=lit(std(0xffffff,.45,0,{map:t,alphaTest:.45,emissive:0xffffff,emissiveMap:t}),.02,1.5),la=std(0xc9c9c6,.5,.15,{map:t,alphaTest:.45});B.relief(E,fa,la,7.3,1.356,-1.55,Y+4.99,6.98,0,.14,8)
  const g=lettering(['GYM'],560,220,'800 176px '+SANS,6,3),fg=lit(std(0xffffff,.45,0,{map:g,alphaTest:.45,emissive:0xffffff,emissiveMap:g}),.02,1.4),lg=std(0xc9c9c6,.5,.15,{map:g,alphaTest:.45});B.relief(E,fg,lg,1.62,.636,-1.55,Y+4.13,7.2,0,.06,5)
  const am=tex(256,128,(c,W,Q)=>alone(c,W/2,Q/2,W*.5,'#8a8f99')),ma=lit(std(0x000000,1,0,{emissive:0xffffff,emissiveMap:am,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),.0,.5);e(ma,pl(9,2.2),-1.55,5.1,6.32)}
 // ---- ingresso: vetri fissi ai lati e sopra la porta ----
 {const y=2.62;serra(A,-3,F.porta-.96,0,y,1,[0,.4,1]);serra(A,F.porta+.96,1.2,0,y,1,[0,.4,1]);serra(A,-3,1.2,y,3.8,3,[0,1]);for(const s of [-1,1])X(M.nero,F.porta+s*.96-.05,F.porta+s*.96+.05,0,y,5.86,6.02)
  X(M.scuro,-2.95,1.15,-.02,.006,5.5,7.1);e(M.nero,rb(.5,.09,.16,.02),F.porta,2.7,6.02)}
 for(const x of [-3.85,1.95]){const P=qui(e,x,2.62,6.3);P(M.nero,rb(.27,.76,.05,.01),0,0,.02);for(const s of [-1,1]){P(M.nero,bx(.025,.74,.15),s*.115,0,.1);P(M.nero,bx(.25,.03,.16),0,s*.365,.1)}P(M.luce,bx(.17,.66,.1),0,0,.09)}
 {const t=tex(640,420,(c,W,Q)=>{const g=c.createLinearGradient(0,0,W,Q);g.addColorStop(0,'#8d8a84');g.addColorStop(.5,'#a9a69f');g.addColorStop(1,'#7f7c76');c.fillStyle=g;c.fillRect(0,0,W,Q);riga(c,'FITNESS CENTER',W/2,96,58,'#24262a',560,'center',900);riga(c,'APERTO OGNI GIORNO',W/2,190,38,'#2d2f33',560,'center',700);riga(c,'6:00 – 24:00',W/2,262,64,'#24262a',560,'center',900);riga(c,'Sala pesi · Cardio · Corsi · Outdoor',W/2,352,30,'#34363a',580,'center',600)}),P=qui(e,-3.85,1.55,6.31);P(M.grigio,rb(.8,.54,.03,.008),0,0,.012);P(std(0xffffff,.45,.3,{map:t}),pl(.76,.5),0,0,.0285);for(const s of [-1,1])for(const q of [-1,1])P(M.acciaio,cy(.014,.014,.012,10).rotateX(H),s*.35,q*.22,.032)}
 // colonnina col lettore, cestino
 {const P=qui(e,-3.1,0,7.1);P(M.scuro,rb(.17,1.28,.13,.02),0,.64,0);P(M.grigio,rb(.12,.3,.02,.008),0,1.06,.067);P(M.fredda,bx(.08,.05,.006),0,1.15,.08);for(let k=0;k<9;k++)P(M.nero,bx(.02,.02,.008),(k%3-1)*.028,1.07-Math.floor(k/3)*.03,.08)}
 {const P=qui(e,2.4,0,7);P(M.scuro,rb(.58,.86,.58,.03),0,.45,0);for(const [a] of [[0],[H],[PI],[-H]]){const q=qui(P,0,0,0,a);for(let k=-3;k<=3;k++)q(M.nero,bx(.045,.72,.02),k*.075,.45,.292)}P(M.nero,rb(.62,.2,.62,.03),0,1,0);P(M.gomma,bx(.4,.12,.64),0,1,0);P(M.nero,rb(.62,.05,.62,.02),0,1.12,0)}
 // ---- fianco destro ----
 {for(const z of [0,-6.1,-12.2,-14.35])doppiaT((m,a,b,c,d,f,g,p)=>X(m,a,b,c,d,f,g,p),M.trave,[XD,0,z],[XD,9.3,z],.42,.46)
  serra(R,-5.8,-.25,.1,3.8,4,BASSI);serra(R,-5.8,-.25,4.5,7.3,4,ALTI);X(M.cem,XD-.3,XD+.1,-.05,.1,.2,5.9,C24);X(M.legno,XD-.2,XD+.02,7.3,8.62,.2,ZF-.2,D9)
  const W=qui(e,XD,0,0,H);for(const [z0,z1,c,w] of [[-5.9,-.2,-3.2,4.8],[-12,-6.3,-9.1,5]]){X(M.cem,XD-.26,XD,0,3.82,z0,z1,C24);W(M.legno,parete(-z1,-z0,4.5,8.62,[[-c,6.15,w,.9]],.24,D9),0,0,0);const S=qui(e,XD-.12,0,0,H);serra(S,-c-w/2,-c+w/2,6.15,7.05,4,[0,1])}X(M.cem,XD-.26,XD-.02,0,8.62,-14.4,-12,C24)
  for(const z of [-2.2,-5,-8.6,-11]){const P=qui(e,XD,3.15,z,H);P(M.nero,rb(.14,.12,.1,.02),0,0,.05);P(M.nero,rb(.2,.09,.2,.02),0,-.02,.18);P(M.luce,bx(.15,.012,.14),0,-.068,.19)}}
 // telecamere
 for(const [x,y,z,a] of [[14.2,3.98,6.42,.5],[XD+.3,3.98,5.2,H-.5],[-14.6,3.98,6.42,-.5]]){const P=qui(e,x,y,z,a);P(M.bianco,cy(.045,.05,.05,14).rotateX(H),0,.1,0);P(M.bianco,cy(.016,.016,.16,10),0,.05,.06,0,.7);P(M.bianco,rb(.13,.12,.36,.03),0,0,.2,0,.16);P(M.bianco,rb(.15,.02,.42,.008),0,.07,.21,0,.16);P(M.nero,cy(.045,.045,.02,16).rotateX(H),0,-.03,.385,0,.16)}
 // ---- blocchi di cemento: a sinistra, dietro, tetto ----
 X(M.cem,-22,-15.75,0,8,-17.8,4.3,C24);X(M.nero,-22.08,-15.7,8,8.1,-17.88,4.38);X(M.cem,-22,15.4,0,8,-21,-17.7,C24);X(M.nero,-22.08,15.4,8,8.1,-21.08,-17.62);X(M.cem,15.3,19.3,0,8.5,-18.4,-14.55,C24);X(M.nero,15.2,19.38,8.5,8.6,-18.48,-14.47);X(M.trave,-15.68,-15.4,8,9.3,-17.8,ZF-.2,[2,2]);X(M.trave,-15.6,15.6,8,9.3,-17.8,-17.62,[2,2]);X(M.trave,XD-.2,XD+.02,8.5,9.3,-17.8,-14.4,[2,2])
 X(M.scuro,-15.6,15.5,9.02,9.1,-17.8,6);for(const [x,z,w,d] of [[-8,-12,3.4,2.2],[-2,-6,2.6,2.2],[6,-13,3.8,2.4],[10,-4,2.2,2]]){X(M.grigio,x-w/2,x+w/2,9.1,10.2,z-d/2,z+d/2);for(let k=0;k<7;k++)X(M.nero,x-w/2+.1,x+w/2-.1,9.22+k*.13,9.26+k*.13,z+d/2,z+d/2+.02);e(M.nero,cy(.55,.55,.06,24),x,10.22,z)}
 // quadri elettrici e porta di servizio
 {const P=qui(e,-18.6,0,4.3);for(const [x,y,w,h] of [[-1.2,1.35,.62,.9],[-.4,1.2,.5,.6],[.45,1.45,.8,1.1]]){P(M.grigio,rb(w,h,.26,.02),x,y,.13);P(M.nero,bx(w-.1,.012,.005),x,y+h/2-.12,.262);P(M.acciaio,rb(.03,.1,.02,.006),x+w/2-.08,y,.268)}for(const x of [-1.2,.45])P(M.grigio,cy(.03,.03,1,10),x,.45,.1)}
 {const P=qui(e,17.3,0,-14.55);P(M.nero,bx(1.2,2.3,.04),0,1.15,.02);P(M.grigio,bx(1.08,2.2,.05),0,1.1,.03);P(M.acciaio,cy(.012,.012,.7,10).rotateZ(H),0,1.05,.09);P(M.nero,rb(.34,.12,.24,.02),0,2.55,.12);P(M.luce,bx(.26,.02,.16),0,2.485,.13)}
 // ---- rastrelliere e biciclette ----
 for(let i=0;i<4;i++){const P=qui(e,-12.6+i*1.1,0,9.7,H);P(M.scuro,new T.TorusGeometry(.32,.028,10,22,PI),0,.52,0);for(const s of [-1,1]){P(M.scuro,cy(.028,.028,.52,12),s*.32,.26,0);P(M.scuro,cy(.07,.07,.012,16),s*.32,.006,0)}}
 const bici=(x,z,a,m)=>{const P=qui((q,g,u,v,w,...o)=>e(q,g,u,v,w,...o),x,0,z,a),R=.34;for(const s of [-.52,.52]){P(M.gomma,new T.TorusGeometry(R,.021,8,34),s,R+.02,0);P(M.acciaio,new T.TorusGeometry(R-.026,.01,6,34),s,R+.02,0);P(M.nero,cy(.03,.03,.09,12).rotateX(H),s,R+.02,0);for(let k=0;k<9;k++)P(M.acciaio,bx(.0035,R*2-.06,.0035),s,R+.02,(k%2-.5)*.03,0,0,k/9*PI)}
  const pd=[-.52,.36,0],mo=[-.06,.29,0],se=[-.2,.82,0],st=[.36,.86,0],an=[.52,.36,0];for(const [p,q,r] of [[mo,se,.017],[se,[.33,.8,0],.016],[mo,[.38,.74,0],.02],[st,[.4,.7,0],.02],[pd,mo,.011],[pd,[-.17,.74,0],.009],[[.4,.7,0],an,.013],[se,[-.23,.93,0],.013],[st,[.34,.97,0],.013]])tubo(P,m,p,q,r)
  P(M.nero,rb(.26,.05,.13,.022),-.24,.95,0);tubo(P,M.nero,[.38,.98,-.3],[.38,.98,.3],.012);for(const s of [-1,1])P(M.gomma,cy(.017,.017,.12,10).rotateX(H),.38,.98,s*.25);P(M.acciaio,new T.TorusGeometry(.09,.008,6,24),-.06,.29,.045);for(const s of [-1,1]){tubo(P,M.nero,[-.06,.29,s*.06],[-.06+s*.13,.29-s*.1,s*.07],.009);P(M.nero,rb(.09,.02,.07,.006),-.06+s*.13,.29-s*.1,s*.12)}}
 bici(-12.3,9.75,H+.08,M.verde);bici(-11.75,9.6,H-.1,M.rosso)
 // ---- dissuasori con la fascia luminosa ----
 for(const [x,z] of PALETTI){e(M.scuro,cy(.1,.1,.92,20),x,.46,z);e(M.scuro,cy(.103,.1,.04,20),x,1.06,z);e(M.fredda,cy(.09,.09,.13,20),x,.98,z);for(const y of [.8,.74])e(M.bianco,cy(.103,.103,.02,20),x,y,z);e(M.scuro,cy(.13,.14,.02,20),x,.01,z)}
 // ---- campo all'aperto: recinto a barre, castelli di sbarre, rastrelliere ----
 {const C=CAMPO,rec=(x0,z0,x1,z1)=>{const l=Math.hypot(x1-x0,z1-z0),P=qui(e,(x0+x1)/2,0,(z0+z1)/2,Math.atan2(-(z1-z0),x1-x0)),n=Math.max(1,Math.round(l/1.9));for(let i=0;i<=n;i++){P(M.nero,rb(.075,1.12,.075,.008),-l/2+l*i/n,.56,0);P(M.nero,bx(.12,.012,.12),-l/2+l*i/n,.006,0)}for(let k=0;k<8;k++)P(M.nero,bx(l,k===7?.05:.022,k===7?.05:.03),0,.14+k*.13,0)}
  rec(C.varco,C.z1,C.x1,C.z1);rec(C.x1,C.z1,C.x1,C.z0);rec(19.4,C.z0,C.x1,C.z0);rec(C.x0,5.95,C.x0,C.z1)
  for(const [x,z,h] of PALI){X(M.nero,x-.05,x+.05,0,h,z-.05,z+.05);X(M.nero,x-.13,x+.13,0,.014,z-.13,z+.13);X(M.rosso,x-.052,x+.052,h-.05,h-.02,z-.052,z+.052)}
  const lon=(x,z0,z1,y)=>X(M.nero,x-.035,x+.035,y-.035,y+.035,z0,z1),tra=(x0,x1,z,y,m=M.acciaio)=>e(m,cy(.017,.017,x1-x0,12).rotateZ(H),(x0+x1)/2,y,z)
  for(const x of [19.2,22]){lon(x,-5,2.3,2.86);lon(x,-5,2.3,2.32)}for(const x of [24,26.8]){lon(x,-9.2,-5,2.86);lon(x,-9.2,-5,2.32)}for(const [x,z] of C.sbarre)tra(x-1.4,x+1.4,z,2.32);for(const z of [2.3,-1.1,-5])tra(19.2,22,z,2.86,M.nero);for(const z of [-5,-9.2])tra(24,26.8,z,2.86,M.nero);tra(22,24,-5,2.86,M.nero);for(let k=0;k<5;k++)tra(24,26.8,-5.5-k*.8+(k>2?-.3:0),2.86)
  // parallele basse e panca
  for(const x of [24.9,25.6]){e(M.acciaio,cy(.022,.022,1.9,12).rotateX(H),x,1.2,1.5);for(const z of [.6,2.4])e(M.nero,cy(.03,.03,1.2,12),x,.6,z)}{const P=qui(e,28.8,0,-2.2,.3);P(M.nero,rb(.32,.07,1.25,.03),0,.45,0);for(const s of [-1,1]){P(M.nero,bx(.06,.42,.06),0,.21,s*.45);P(M.nero,bx(.44,.05,.06),0,.03,s*.45)}}
  // manubri, palle, cassa
  {const P=qui(e,17,0,.4,H);for(const s of [-1,1]){tubo(P,M.nero,[s*1.35,0,.3],[s*1.35,1.15,-.12],.03);tubo(P,M.nero,[s*1.35,0,-.26],[s*1.35,1.15,-.12],.03)}for(const [y,z] of [[.32,.16],[.68,.03],[1.02,-.1]]){P(M.telaio,bx(2.7,.03,.09),0,y,z+.07);P(M.telaio,bx(2.7,.03,.09),0,y,z-.09);for(let k=0;k<9;k++){const u=-1.18+k*.295,r=.055+.02*((k+Math.round(y*3))%3);P(M.acciaio,cy(.015,.015,.3,10).rotateX(H),u,y+.02+r,z);for(const s of [-1,1])P(M.gomma,cy(r,r,.09,6).rotateX(H),u,y+.02+r,z+s*.1)}}}
  {const P=qui(e,17,0,-5.6,H);P(M.scuro,rb(1.6,.72,.72,.03),0,.37,0);P(M.nero,rb(1.66,.05,.78,.02),0,.75,0);P(M.acciaio,rb(.14,.04,.02,.008),0,.62,.37)}e(M.giallo,new T.SphereGeometry(.17,22,16),18.3,.19,2.9);e(M.gomma,new T.SphereGeometry(.17,22,16),18.1,.19,2.4)}
 // ---- lampioni ----
 for(const [x,z] of FITNESS.lamps){e(M.cem,cy(.32,.34,.8,20),x,.4,z);X(M.nero,x-.07,x+.07,.8,7.6,z-.07,z+.07);const s=x<0?1:-1,q=Math.abs(x)>36?s:0;for(const [u] of q?[[q]]:[[1],[-1]]){X(M.nero,x+Math.min(0,u*.5),x+Math.max(0,u*.5),7.45,7.53,z-.04,z+.04);X(M.nero,x+u*.85-.42,x+u*.85+.42,7.42,7.54,z-.2,z+.2);X(M.luce,x+u*.85-.34,x+u*.85+.34,7.4,7.42,z-.15,z+.15)}}
 // ---- terreno ----
 {const over=n=>({polygonOffset:true,polygonOffsetFactor:-n,polygonOffsetUnits:-2*n}),G=(m,g,x,y,z,...q)=>put(GR,m,g,x,y,z,...q),q=(m,x0,x1,z0,z1,y,per=1)=>{const g=pl(x1-x0,z1-z0).rotateX(-H),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<4;i++)u.setXY(i,(p.getX(i)+(x0+x1)/2)/per,(p.getZ(i)+(z0+z1)/2)/per);G(m,g,(x0+x1)/2,y,(z0+z1)/2)}
  const asf=std(0xffffff,.93,0,{map:tex(1024,1024,(c,W,Q)=>{const r=dice(25);c.fillStyle='#46464a';c.fillRect(0,0,W,Q);for(let i=0;i<46;i++){const x=r()*W,y=r()*Q,R=40+r()*190,g=c.createRadialGradient(x,y,0,x,y,R),k=r()<.55?'18,18,20,':'108,106,102,';g.addColorStop(0,'rgba('+k+(.06+r()*.14)+')');g.addColorStop(1,'rgba('+k+'0)');c.fillStyle=g;for(const u of [-W,0,W])for(const v of [-Q,0,Q])c.fillRect(x-R+u,y-R+v,2*R,2*R)}grit(c,W,Q,120000,.24,2);for(let n=0;n<16;n++){let x=r()*W,y=r()*Q,a=r()*7;c.strokeStyle='rgba(14,14,15,.6)';c.lineWidth=1.4+r();c.beginPath();c.moveTo(x,y);for(let i=0;i<26;i++){a+=(r()-.5)*.8;x+=Math.cos(a)*16;y+=Math.sin(a)*16;c.lineTo(x,y)}c.stroke()}},1),...over(1)}),mar=std(0xd2cfc8,.9,0,{map:foto(cementoUrl),...over(2)}),giunto=std(0x77736b,1,0,over(3)),riga2=std(0xdcdad4,.8,0,over(3)),prato=std(0x6a9c46,1,0,{map:foto(erbaUrl),...over(3)}),cord=std(0xbdbab2,.9,0,{map:foto(cementoUrl)}),tac=std(0xffffff,.85,0,{map:tex(256,256,(c,W)=>{c.fillStyle='#d8b25a';c.fillRect(0,0,W,W);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const g=c.createRadialGradient(i*32+13,j*32+13,1,i*32+16,j*32+16,12);g.addColorStop(0,'#fff0c0');g.addColorStop(1,'#8a6420');c.fillStyle=g;c.beginPath();c.arc(i*32+16,j*32+16,10,0,7);c.fill()}},1),...over(3)})
  for(const [a,b,c,d] of [[-44.4,44.4,11.4,44.4],[-44.4,-22.4,-44.4,11.4],[33,44.4,-44.4,11.4],[-22.4,33,-44.4,-21]])q(asf,a,b,c,d,.27,6);let x=-44.4;for(const [a,b] of [...FITNESS.gates,[44.4,44.4]]){if(a>x)q(mar,x,a,44.4,50.02,.279,4);x=b}for(const [a,b] of FITNESS.gates)q(asf,a,b,44.2,49.98,.235,6)
  q(mar,-22.4,33,5.6,11.4,.276,4);q(mar,-22.4,-15.8,4.2,5.6,.276,4);q(mar,-13.5,.7,11.4,14.4,.276,4);q(mar,15.4,33,-21,5.6,.276,4);for(let u=-20.6;u<33;u+=2.4)q(giunto,u-.012,u+.012,5.95,u>-13.5&&u<.7?14.4:11.4,.279);for(const z of [8.4,11.4])q(giunto,-22.4,33,z-.012,z+.012,.279)
  const co=(x0,x1,z0,z1)=>put(GR,cord,tiled(x1-x0,.05,z1-z0,[2,2]),(x0+x1)/2,.285,(z0+z1)/2);co(-13.6,.8,14.3,14.5);co(4.4,33.1,11.3,11.5);co(-22.5,-22.3,4.3,11);co(32.9,33.1,-21,11.4);q(tac,-10.4,-7.4,13.5,14.3,.282,.8);q(tac,-4.6,-1.6,13.5,14.3,.282,.8)
  q(prato,CAMPO.x0-.1,CAMPO.x1,CAMPO.z0,CAMPO.z1,.283,1.3);co(CAMPO.x0-.1,CAMPO.x1+.1,CAMPO.z1,CAMPO.z1+.12);co(CAMPO.x1,CAMPO.x1+.12,CAMPO.z0,CAMPO.z1)
  for(let i=0;i<8;i++)q(riga2,-9.2+i*.62,-8.82+i*.62,15.2,21.6,.282)
  const [fa,,fz]=FILE.davanti,sd=STALLI.davanti;for(let i=0;i<=sd.length;i++){const u=fa+i*PASSO;q(riga2,u-.055,u+.055,14.6,19.9,.282)}for(const u of sd)put(GR,cord,rb(1.75,.14,.17,.04),u,.34,fz+.25)
  const [ma0,,mz]=FILE.mezzo;for(let i=0;i<=STALLI.mezzo.length;i++){const u=ma0+i*PASSO;q(riga2,u-.055,u+.055,31,mz,.282)}for(const u of STALLI.mezzo)put(GR,cord,rb(1.75,.14,.17,.04),u,.34,mz-.4)
  for(let i=0;i<=3;i++){const z=9.32+i*PASSO;q(riga2,-27.6,-22.4,z-.055,z+.055,.282)}
  {const t=tex(256,256,c=>{c.strokeStyle='#fff';c.fillStyle='#fff';c.lineWidth=17;c.lineCap='round';c.beginPath();c.arc(112,40,19,0,7);c.fill();c.beginPath();c.moveTo(112,70);c.lineTo(116,132);c.lineTo(172,132);c.lineTo(196,196);c.lineTo(216,190);c.moveTo(114,98);c.lineTo(160,98);c.stroke();c.beginPath();c.arc(112,166,56,-.35,3.9);c.stroke()}),m=std(0xe6e4dc,.8,0,{map:t,alphaTest:.5,...over(4)});G(m,pl(1.6,1.6).rotateX(-H),sd[0],.284,18)}
  {const t=tex(256,512,c=>{c.fillStyle='#fff';c.beginPath();c.moveTo(128,20);c.lineTo(236,210);c.lineTo(160,190);c.lineTo(160,492);c.lineTo(96,492);c.lineTo(96,190);c.lineTo(20,210);c.fill()}),m=std(0xe2e0d8,.8,0,{map:t,alphaTest:.5,...over(4)});for(const [a,b,g] of [[-35.4,36,0],[-30.6,38,PI],[28.6,38,0],[33.4,36,PI],[-14,24,-H],[14,27.4,H],[-35,-8,0]])G(m,pl(1.1,2.7).rotateX(-H).rotateY(g),a,.284,b)}
  {const t=tex(256,256,(c,W)=>{const r=dice(5);c.fillStyle='#2a1a11';c.fillRect(0,0,W,W);for(let i=0;i<2600;i++){const k=.5+r()*.9;c.save();c.translate(r()*W,r()*W);c.rotate(r()*7);c.fillStyle='rgb('+(84*k|0)+','+(50*k|0)+','+(32*k|0)+')';c.fillRect(-6,-2,8+r()*10,2+r()*3);c.restore()}},1),pac=std(0xffffff,1,0,{map:t});for(const [a,b,w,d] of AIUOLE){for(const s of [-1,1]){e(cord,rb(w,.22,.2,.05),a,.09,b+s*(d/2-.1));e(cord,rb(.2,.22,d,.05),a+s*(w/2-.1),.09,b)}e(pac,tiled(w-.36,.06,d-.36,[1.6,1.6]),a,.12,b)}}
 }
 return {B,M}
}
/** Mette in scena il Fitness Center: open = parti che prendono la neve, dry = parti al coperto. Restituisce il passo da fare a ogni immagine */
export function fitnessIn(open,dry,renderer){
 const p=FITNESS,{B,M}=build(),S=salaFitness(B,M),Z={},add=(n,to)=>{const g=Z[n]=new T.Group();g.name='fitness-'+n;g.position.set(p.u,0,p.z);g.rotation.y=-p.dir*H;to.add(g);return g}
 add(E,open);for(const n of [IN,'macchine','soppalco','vive',GR,'porte','buio','auto'])add(n,dry)
 for(const [z,o] of B.close(1)){if(o.material.transparent)o.userData.noAO=true;if(z!==E)o.castShadow=false;Z[z].add(o)}
 for(const o of [...S.mobili,...S.vivi])Z.vive.add(o);const env=indoorEnv(renderer);for(const n of [IN,'macchine','soppalco','vive'])indoorAll(Z[n],env,.7,.2)
 {const o=graminacee(CIUFFI,.15);Z[E].add(o)}
 for(const s of S.specchi){for(const o of s.mesh)Z[IN].add(o);specchi.push(s)}
 // di lontano, dietro ai vetri, una sala dipinta che di sera si accende
 {const t=tex(512,256,(c,W,Q)=>{const g=c.createLinearGradient(0,0,0,Q);g.addColorStop(0,'#6a5a48');g.addColorStop(.5,'#9a7a56');g.addColorStop(1,'#3a3028');c.fillStyle=g;c.fillRect(0,0,W,Q);const r=dice(9);for(let i=0;i<26;i++){c.fillStyle='rgba(255,248,232,.9)';c.fillRect(r()*W,10+r()*60,30+r()*26,3)}c.fillStyle='rgba(20,18,18,.8)';for(let i=0;i<60;i++){const h=20+r()*36;c.fillRect(r()*W,Q-h,4+r()*14,h)}}),m=B.lit(std(0x14100c,.9,0,{emissive:0xffffff,emissiveMap:t}),.06,.75);for(const [w,h,x,y,z,a] of [[30.4,3.7,0,1.95,5.5,0],[30.4,2.8,0,5.9,5.5,0],[5.6,7.2,15.3,3.7,3.1,H]]){const o=new T.Mesh(pl(w,h),m);o.position.set(x,Y+y,z);o.rotation.y=a;Z.buio.add(o)}}
 let pronte=false;const auto=()=>{pronte=true;for(const [i,[kind,color,x,z,g]] of SOSTE.entries()){const c=shopCar(kind,color);c.ready.then(()=>{still(c,true);c.root.position.set(x,.275,z);c.root.rotation.y=g*PI/180;Z.auto.add(c.root);ferma('fitness',i,c.root)})}}
 const ante=[-1,1].map(s=>{const g=new T.Group(),q=new T.Group(),v=new T.Mesh(pl(.86,2.5),M.glass);v.userData.noAO=true;q.add(v);for(const [a,b,x,y] of [[.08,2.6,-.43,0],[.08,2.6,.43,0],[.94,.08,0,1.26],[.94,.22,0,-1.19]]){const o=new T.Mesh(rb(a,b,.05,.01),M.nero);o.position.set(x,y,0);q.add(o)}for(const z of [-.075,.075]){const o=new T.Mesh(new T.CapsuleGeometry(.016,.34,4,12),M.acciaio);o.position.set(-s*.34,-.12,z);q.add(o)}q.position.x=-s*.475;g.add(q);g.position.set(F.porta+s*.95,Y+1.31,5.94);Z.porte.add(g);return [g,s]})
 const [dx,dz]=place(p,F.porta,5.94);let gap=0,was=-1
 return (sim,time,dt=0,eye)=>{
  const cam=eye?.position,n=Math.min(1,Math.max(0,cityGlow.value/1.2)),x=cam?.x??sim?.x??1e4,z=cam?.z??sim?.z??0,d=Math.hypot(p.u-x,p.z-z)
  if(Math.abs(n-was)>.004){was=n;B.glow(n)}
  Z[E].visible=d<1100;const near=d<170,vivo=d<95;Z[IN].visible=Z.porte.visible=near;Z.macchine.visible=Z.soppalco.visible=d<130;Z.vive.visible=d<130;Z[GR].visible=d<700;Z.auto.visible=d<420;Z.buio.visible=!near&&d<1100;if(d<420&&!pronte)auto();if(!near)return
  if(vivo)S.passo(time,dt);if(!sim)return
  const w=sim.parked&&Math.hypot(sim.x-dx,sim.z-dz)<2.8?1:0;gap+=(w-gap)*Math.min(1,dt*5);for(const [g,s] of ante)g.rotation.y=s*1.35*gap
 }
}
