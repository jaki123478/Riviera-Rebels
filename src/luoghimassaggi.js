// Montaggio grafico del centro massaggi: palazzo a ballatoi, insegna, vetri satinati con bambù e loto, sala d'attesa e cabine. Misure in massaggi.js.
import * as T from 'three'
import {luogo,qui,piano,Y,H} from './luogo.js'
import {pietre} from './palazzi.js'
import {std,bx,pl,cy,rb,tex} from './cantiere.js'
import {parete} from './locali.js'
import {seeded} from './rnd.js'
import * as O from './ornati.js'
import * as A from './arredoandrone.js'
import * as MF from './massaggifuori.js'
import * as F from './arredomassaggi.js'
import {corredo,stampi} from './corredi.js'
import {MASSAGGI,PASSO,SALA,CAB,ALTO,FILE,PORTA,CABINE,TE,POLTRONE,SOSTEM} from './massaggi.js'

/** assi di legno chiaro posate a correre; canne di bambù affiancate; intonaco crema a mano */
const trama=(n,f)=>{const t=tex(1024,1024,f,1);return t}
const assi=()=>trama('assi',c=>{const r=seeded(9);for(let j=0;j<8;j++)for(let i=-1;i<2;i++){const x=i*640+(j%3)*230,v=.86+r()*.22;c.fillStyle=`rgb(${156*v|0},${127*v|0},${97*v|0})`;c.fillRect(x,j*128,640,128);for(let k=0;k<46;k++){c.strokeStyle=r()<.5?'rgba(70,46,25,.13)':'rgba(255,232,196,.1)';c.lineWidth=.6+r()*1.8;const y=j*128+r()*128;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+200,y+r()*12-6,x+430,y+r()*12-6,x+640,y);c.stroke()}c.fillStyle='rgba(38,24,14,.62)';c.fillRect(x,j*128,640,2.4);c.fillRect(x,j*128,2.4,128)}})
const canne=()=>trama('canne',c=>{const r=seeded(21);for(let i=0;i<32;i++){const x=i*32,v=.84+r()*.26,g=c.createLinearGradient(x,0,x+32,0);g.addColorStop(0,`rgb(${96*v|0},${62*v|0},${28*v|0})`);g.addColorStop(.35,`rgb(${204*v|0},${152*v|0},${84*v|0})`);g.addColorStop(.62,`rgb(${190*v|0},${136*v|0},${70*v|0})`);g.addColorStop(1,`rgb(${88*v|0},${56*v|0},${26*v|0})`);c.fillStyle=g;c.fillRect(x,0,32,1024);for(let k=0;k<3;k++){const y=(k*341+r()*240)%1024;c.fillStyle='rgba(74,45,19,.75)';c.fillRect(x+2,y,28,3);c.fillStyle='rgba(255,226,164,.42)';c.fillRect(x+3,y+4,26,3)}}})
const crema=()=>trama('crema',c=>{const r=seeded(33);c.fillStyle='#ead4ae';c.fillRect(0,0,1024,1024);for(let i=0;i<900;i++){c.strokeStyle=r()<.5?'rgba(255,240,212,.16)':'rgba(166,126,78,.09)';c.lineWidth=5+r()*22;const x=r()*1024,y=r()*1024;c.beginPath();c.arc(x,y,20+r()*70,r()*6,r()*6+1.3);c.stroke()}})
/** vetro satinato con le scritte rosse dei trattamenti, come nella foto */
const scritte=()=>std(0xffffff,.75,0,{transparent:true,opacity:.86,depthWrite:false,side:T.DoubleSide,map:tex(768,1280,c=>{c.fillStyle='#dfe0d2';c.fillRect(0,0,768,1280);c.strokeStyle='#b99a5c';c.lineWidth=5;for(const [x,y] of [[500,120],[610,205]]){c.beginPath();c.arc(x,y,34,2.6,6.2);c.arc(x+48,y-12,42,3.2,6.1);c.arc(x+100,y+4,30,3.8,7.3);c.stroke()}c.fillStyle='#a3252b';c.textAlign='left';c.font='700 62px Arial,sans-serif';['MASSAGGIO TUINA','RIFLESSOLOGIA','PLANTARE','MASSAGGIO RELAX','COPPETTAZIONE'].forEach((s,i)=>c.fillText(s,62,400+i*92,650));c.fillStyle='#8a6a34';c.font='600 48px Arial,sans-serif';c.fillText('Orario: 10:00 - 22:00',62,900,640)})})

function massaggi(K){
 const su=f=>(m,g,x=0,y=0,z=0,...r)=>f(m,g,x,y,z+PASSO,...r),M=pietre(K,{conci:0xb9ab95,pietra:0xc3b59d}),OM=corredo(K,O,.15,1);let lastre;for(const m of Object.values(OM).flat())if(m?.isMaterial&&![OM.pietra,OM.marmo].includes(m))m.userData.fine=1
 MF.fuori({...K,e:su(K.e),t:m=>{lastre=m}},M,{...O,M:OM},corredo(K,A))
 K.t(lastre,piano([[-46,46,-46,46]],.004,[5.6,5.6]))
 const D=corredo(K,F,.75,1.15),E=su(K.e),I=su(K.i),P=stampi({...K,i:I},{zona:()=>'interno'}),a=(f,x,y,z,g=0,...o)=>P.arreda(null,f,D,x,y,z+PASSO,g,...o)
 for(const m of [D.luceLanterna,D.luceAperto])m.userData.fine=0
 // marciapiede: lanterne, bambù, panche, biciclette, cortile sul retro
 for(const s of [-1,1]){K.arreda(E,F.lanterna,D,s*1.42,3.02,12.62);K.arreda(E,F.bambu,D,s*1.75,0,12.55,s,2.3)}
 K.arreda(E,F.listino,D,1.22,1.55,12.13)
 const AN=corredo(K,A);for(const x of [-26,26])K.arreda(K.e,O.panca,OM,x,0,38.2);for(const x of [-14,-4,6,16])K.arreda(K.e,O.panca,OM,x,0,-26);for(const [x,z] of MASSAGGI.lamps)K.arreda(K.e,O.lampione,OM,x,0,z)
 for(const [x,g] of [[-19.6,.2],[-18.9,.14],[21.5,-.1]])K.arreda(K.e,A.bici,AN,x,0,35.1,g);for(const x of [-28,-10,10,28])K.arreda(K.e,O.vaso_fiori,OM,x,0,34.8)

 // ---- dentro ----
 const intonaco=std(0xffffff,.93,0,{map:crema()}),bambu=std(0xffffff,.62,0,{map:canne()}),noce=D.noce,soffitto=std(0xf2e8d5,.95),bianco=std(0xe9e6df,.4,.2),alluminio=std(0xb4b6b5,.38,.7),nero=std(0x17120e,.9),cova=K.lit(std(0xfff0d8,.5,0,{emissive:0xffcf94}),1.1,1.7),giallo=K.lit(std(0xfff4dc,.5,0,{emissive:0xffdca4}),.9,1.6)
 K.pavimento(piano([[-SALA,SALA,PASSO+4.36,PASSO+11.62],[-CAB,CAB,PASSO-6.45,PASSO+4.36]],.012,[2.4,2.4]),std(0xffffff,.55,0,{map:assi()}))
 I(soffitto,pl(2*SALA,7.3),0,ALTO,7.99,0,H);I(soffitto,pl(2*CAB,10.85),0,ALTO,-1.06,0,H)
 /** muro: intonaco sopra, boiserie di bambù fino a 1,08 con il tondo in cima; lungo L, guarda +z nel suo riferimento */
 const muro=(x,z,g,L,o={})=>{const Q=qui(I,x,0,z,g),u=(m,h,y,per)=>{const q=pl(L,h),t=q.attributes.uv;for(let i=0;i<t.count;i++)t.setXY(i,t.getX(i)*L/per,t.getY(i)*h/per);Q(m,q,0,y+h/2,.002)};u(bambu,1.08,0,1.6);u(intonaco,ALTO-1.08,1.08,2.6);Q(D.legno,cy(.026,.026,L,10),0,1.09,.02,0,0,H);Q(noce,bx(L,.09,.025),0,.045,.014);Q(noce,bx(L,.1,.05),0,o.trave||2.62,.027);if(o.luce)Q(cova,bx(L-.1,.02,.05),0,(o.trave||2.62)+.08,.05)}
 // sala: facciata da dentro, fianchi, fondo con la porta tonda della luna
 const vani=[[-5.4,.5,4.6,2.5],[0,0,1.8,2.7],[5.4,.5,4.6,2.5]];I(intonaco,parete(-SALA,SALA,0,ALTO,vani,.05,[2.6,2.6]),0,0,11.58,Math.PI)
 for(const [x,y,w,h] of vani)for(const s of [-1,1]){I(noce,bx(.1,h,.12),x+s*(w/2+.05),y+h/2,11.5);if(s>0)I(noce,bx(w+.2,.1,.12),x,y+h+.05,11.5);else if(y)I(noce,bx(w+.2,.06,.3),x,y-.03,11.42)}
 for(const s of [-1,1])muro(s*SALA,7.98,-s*H,7.2,{luce:1})
 {const g=new T.Shape();g.moveTo(-SALA,0);g.lineTo(-.82,0);for(let i=0;i<=40;i++){const t=-2.52+i/40*(5.04);g.lineTo(1.42*Math.sin(t),1.15+1.42*Math.cos(t))}g.lineTo(.82,0);g.lineTo(SALA,0);g.lineTo(SALA,ALTO);g.lineTo(-SALA,ALTO);g.closePath()
  const q=new T.ExtrudeGeometry(g,{depth:.12,bevelEnabled:false,curveSegments:1}),u=q.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/2.6,u.getY(i)/2.6);I(intonaco,q,0,0,4.3)
  const arco=(r,z)=>new T.TorusGeometry(r,.055,10,72,5.04).rotateZ(Math.PI/2-2.52);for(const z of [4.29,4.43])I(noce,arco(1.45),0,1.15,z);const lama=new T.CylinderGeometry(1.42,1.42,.16,60,1,true,-2.52+Math.PI,5.04).rotateX(H);I(D.scuro,lama,0,1.15,4.36)
  for(const s of [-1,1]){const L=SALA-1.6,Q=qui(I,s*(1.6+L/2),0,4.425);const b=pl(L,1.08),t=b.attributes.uv;for(let i=0;i<t.count;i++)t.setXY(i,t.getX(i)*L/1.6,t.getY(i)*1.08/1.6);Q(bambu,b,0,.54,.002);Q(D.legno,cy(.026,.026,L,10),0,1.09,.02,0,0,H);Q(noce,bx(L,.09,.025),0,.045,.014)}
 }
 for(const x of [-5.6,-2.8,0,2.8,5.6])I(noce,bx(.14,.16,7.2),x,ALTO-.08,7.98)
 // corridoio e cabine: pareti sottili con la porta e il pannello scorrevole di carta accostato
 const carta=K.lit(std(0xf6ead0,.8,0,{emissive:0xffd9a0,transparent:false}),.12,.3)
 for(const s of [-1,1]){
  for(const c of FILE){const z0=c-1.8,z1=c+PORTA-.525,z2=c+PORTA+.525,z3=c+1.8
   for(const [p,q] of [[z0,z1],[z2,z3]]){muro(s*.96,(p+q)/2,-s*H,q-p);muro(s*1.08,(p+q)/2,s*H,q-p)}
   I(intonaco,bx(.12,ALTO-2.15,1.05),s*1.02,(ALTO+2.15)/2,c+PORTA);for(const z of [z1,z2])I(noce,bx(.17,2.15,.07),s*1.02,1.075,z);I(noce,bx(.17,.08,1.12),s*1.02,2.17,c+PORTA)
   {const Q=qui(I,s*.9,0,z1-.56,-s*H);Q(carta,bx(1,2.05,.012),0,1.06,0);for(const u of [-.49,-.165,.165,.49])Q(noce,bx(.035,2.1,.03),u,1.05,0);for(const y of [.03,.45,.95,1.45,2.07])Q(noce,bx(1,.035,.03),0,y,0)}
   muro(s*3.55,c-1.75,0,5);muro(s*3.55,c+1.75,Math.PI,5);muro(s*(CAB-.01),c,-s*H,3.5,{luce:1});I(giallo,cy(.17,.21,.34,20),s*3.4,2.5,c);I(noce,cy(.006,.006,.45,6),s*3.4,2.88,c);for(const y of [2.32,2.68])I(noce,new T.TorusGeometry(y>2.5?.175:.213,.009,6,28),s*3.4,y,c,0,H)}
 }
 muro(0,-6.43,0,1.9,{luce:1});for(const z of [3.4,.7,-2,-4.7])I(giallo,bx(.3,.03,.3),0,ALTO-.02,z)
 // arredi: sala
 a(F.reception,-3.9,0,6.2);a(F.armadio_erbe,-3.9,0,4.7);a(F.lampada_sale,-4.45,1.1,6.15);a(F.rotolo,-6.4,1.75,4.45,0,0);a(F.rotolo,3.4,1.75,4.45,0,1);a(F.pannello,5.2,1.75,4.46);a(F.pannello,-1.95,1.75,4.46)
 for(const z of POLTRONE)a(F.poltrona_piedi,7.45,0,z,-H);for(const z of POLTRONE.slice(0,2))a(F.sgabello,6,0,z);for(const z of [6.6,8.5])a(F.rotolo,SALA-.03,1.75,z,-H,z>7?2:0)
 a(F.divano,-7.95,0,9.3,H);a(F.pannello,-SALA+.05,1.85,8.5,H);a(F.pannello,-SALA+.05,1.85,10.1,H);I(noce,rb(.6,.05,1.05,.015),-6.55,.4,9.3);for(const s of [-1,1])for(const t of [-1,1])I(noce,bx(.05,.38,.05),-6.55+s*.25,.19,9.3+t*.46);a(F.teiera,-6.55,.425,9.3,H)
 I(noce,rb(.46,.82,.94,.012),-8.08,.41,7.1);a(F.acquario,-8.08,.82,7.1,H);a(F.bambu,-7.9,0,5.1,.7,2);a(F.bambu,-7.9,0,10.95,.2,1.9);a(F.bambu,7.95,0,10.9,1,1.9);for(const x of [-3.9,3.4])a(F.lanterna,x,ALTO-.16,8.4)
 // arredi: cabine
 CABINE.forEach(([s,f],i)=>{const c=FILE[f];a(F.lettino,s*4.1,0,c,-s*H);a(F.mobile,s*3.55,0,c-1.48);a(F.diffusore,s*3.55-.1,.832,c-1.45);I(noce,rb(.5,.7,.46,.012),s*5.75,.35,c-1.5);a(F.coppette,s*5.75,.7,c-1.5);a(F.bambu,s*5.72,0,c+1.38,i,1.5);a(F.separe,s*1.95,0,c-.8,s*H);a(F.sgabello,s*2.72,0,c-.35);a(F.pantofole,s*3.4,0,c+.62,.4*s);a(F.appendiabiti,s*3.2,1.65,c+1.72,Math.PI);a(F.rotolo,s*4.9,1.9,c-1.71,0,i);a(F.pannello,s*2.55,1.8,c-1.7);I(noce,bx(.32,.03,.5),s*(CAB-.17),1.02,c-.9);a(F.lampada_sale,s*(CAB-.17),1.035,c-.9)})
 // saletta del tè
 {const [s,f]=TE,c=FILE[f];a(F.divano,s*5.5,0,c,-s*H);I(noce,rb(.6,.05,.95,.015),s*4,.4,c);for(const u of [-1,1])for(const t of [-1,1])I(noce,bx(.05,.38,.05),s*4+u*.25,.19,c+t*.4);a(F.teiera,s*4,.425,c,-H);a(F.mobile,s*3.1,0,c-1.46);a(F.bambu,s*5.6,0,c+1.4,2,1.9);a(F.rotolo,s*3.1,1.95,c-1.71,0,2);a(F.rotolo,s*(CAB-.04),1.95,c,-s*H,1);a(F.pannello,s*3.4,1.8,c+1.7,Math.PI)}
 a(F.bambu,0,0,-6.1,.4,2);P.chiudi()
 // vetrine satinate su telaio d'alluminio, porta con APERTO
 const loto=F.vetro_loto(),testo=scritte();for(const s of [-1,1])for(let i=-1;i<=1;i++){const x=s*5.4+i*1.52,m=s>0&&i===0?testo:loto;I(m,pl(1.5,1.96),x,1.5,11.72);I(M.glass,pl(1.5,.5),x,2.74,11.72);for(const u of [-.76,.76])I(alluminio,bx(.05,2.5,.07),x+u,1.75,11.72);for(const y of [.52,2.49,2.98])I(alluminio,bx(1.52,.05,.07),x,y,11.72)}
 K.porta({x:0,z:11.72+PASSO,w:1.72,h:2.2,m:alluminio,oro:nero,raggio:2.6});I(M.glass,pl(1.72,.42),0,2.46,11.72);for(const y of [2.23,2.68])I(alluminio,bx(1.76,.05,.07),0,y,11.72);K.arreda(I,F.aperto,D,-.42,1.95,11.95)
 I(nero,bx(1.7,.012,.9),0,.02,12.75)
}
export const massaggiIn=luogo(MASSAGGI,massaggi,{dentro:120,fuori:1200,cielo:.2,auto:SOSTEM,buio:[[0,1.75,PASSO+11.5,16,3.4]]})
