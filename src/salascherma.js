// Sala d'Armi Riva Nova, edificio e interni: capannone sportivo in pannelli e cemento con pensilina, dieci pedane, tribuna, zona lezioni, preparazione fisica, armeria, spogliatoi, segreteria, infermeria. Misure in scherma.js, arredi in arredoscherma.js, atleti in assalti.js.
import * as T from 'three'
import {luogo,piano,steso} from './luogo.js'
import {qui,scatole,parete,mostra,H} from './locali.js'
import {foto} from './superfici.js'
import {insegna} from './palazzi.js'
import {std,tex,rb,bx,cy,pl,tiled,dice,pane} from './cantiere.js'
import {corredo} from './corredi.js'
import * as A from './arredoscherma.js'
import * as MAC from './macchine.js'
import {SCHERMA,S,PEDANE,LEZIONI,TRIBUNA,BERSAGLI,ALTOB,TRAMEZZI,PORTE,SOSTES} from './scherma.js'
import {pedaneVive} from './assalti.js'
import cementoUrl from './assets/astra/cemento.jpg'
import blocchiUrl from './assets/astra/blocchi.jpg'
const PI=Math.PI,P3=[3,3],{x0,x1,z0,z1,alto,tetto,porta,pw,muro}=S,FONDO=[[-19.2,3.6],[-12.6,3.6],[-6,3.6],[.9,3.2],[10.4,3.2],[18.2,5]].map(([x,w])=>[x,4.2,w,1.2])
/** pedana di alluminio vista dall'alto: metri lungo x, fuga ai capi, zona tratteggiata, linee di guardia, centro */
const disegno=(L,l)=>tex(2048,256,(c,W,Q)=>{const r=dice(l),k=W/L,m=v=>W/2+v*k;c.fillStyle='#d9dee1';c.fillRect(0,0,W,Q);for(let i=0;i<1500;i++){c.fillStyle='rgba('+(r()<.5?'90,100,108,':'255,255,255,')+r()*.12+')';c.fillRect(r()*W,r()*Q,30+r()*160,1)}
 for(let x=-L/2;x<L/2;x+=1.5){c.fillStyle='rgba(70,80,88,.35)';c.fillRect(m(x),0,1.5,Q)}
 if(L>l){c.fillStyle='rgba(120,140,155,.45)';c.fillRect(0,0,m(-l/2),Q);c.fillRect(m(l/2),0,W-m(l/2),Q)}
 for(const s of [-1,1]){const a=m(s>0?l/2-2:-l/2),b=2*k;c.save();c.beginPath();c.rect(a,0,b,Q);c.clip();c.fillStyle='#c3ccd2';c.fillRect(a,0,b,Q);c.strokeStyle='#7d8f9c';c.lineWidth=7;for(let x=a-Q;x<a+b+Q;x+=24){c.beginPath();c.moveTo(x,Q);c.lineTo(x+Q*.7,0);c.stroke()}c.restore();c.fillStyle='#33475a';for(const v of [l/2,l/2-2,2])c.fillRect(m(s*v)-3,0,6,Q)}
 c.fillStyle='#1f3242';for(let y=0;y<Q;y+=42)c.fillRect(m(0)-3,y,6,26);c.strokeStyle='#6d7f8d';c.lineWidth=8;c.strokeRect(4,4,W-8,Q-8)},0)
const numeri=()=>tex(1024,512,c=>{c.clearRect(0,0,1024,512);c.fillStyle='#fff';c.fillRect(0,0,1024,512);c.fillStyle='#13212d';c.font='700 74px Arial';c.textAlign='center';c.textBaseline='middle';for(let i=0;i<10;i++)c.fillText('Pedana '+(i+1),170+(i%3)*341,64+Math.floor(i/3)*128,320)})
/** cartelli e stendardi in un foglio solo */
const CARTE=[['FIORETTO','#1f4f96'],['SPADA','#a3262a'],['SCIABOLA','#20242a'],['RIVA NOVA','#2a6d74']]
const teli=()=>tex(1024,512,c=>{CARTE.forEach(([t,k],i)=>{const X=i*256;c.fillStyle=k;c.fillRect(X,0,256,512);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(X,400,256,112);c.save();c.translate(X+128,190);c.strokeStyle='#fff';c.lineWidth=5;for(const s of [-1,1]){c.save();c.rotate(s*.62);c.beginPath();c.moveTo(0,130);c.lineTo(0,-140);c.stroke();c.fillStyle='#fff';c.beginPath();c.ellipse(0,92,30,13,0,0,7);c.fill();c.fillRect(-5,96,10,44);c.restore()}c.restore();c.fillStyle='#fff';c.font='700 40px Arial';c.textAlign='center';c.fillText(t,X+128,468,236)})})
const TARGHE=['SPOGLIATOIO UOMINI','SPOGLIATOIO DONNE','SEGRETERIA','INFERMERIA','LEZIONI E BERSAGLI','PREPARAZIONE FISICA','ARMERIA E OFFICINA','USCITA']
const targhe=()=>tex(1024,512,c=>{TARGHE.forEach((t,i)=>{const X=i%2*512,Y=(i>>1)*128;c.fillStyle=i===7?'#0f8a45':'#27465e';c.fillRect(X,Y,512,128);c.fillStyle='#fff';c.font='700 38px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(t,X+256,Y+66,480)})})
const pezzo=(w,h,u0,u1,v0,v1)=>{const g=pl(w,h),u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u0+(u1-u0)*u.getX(i),v0+(v1-v0)*u.getY(i));return g}
function sala(K){
 const {e,i,t,lit}=K,D=corredo(K,A,1,1.05),MM=MAC.materiali(),a=(f,x,y,z,g=0,...o)=>K.arreda(i,f,D,x,y,z,g,...o),Xi=scatole(i),Xe=scatole(e)
 const M={cemento:std(0xd9dcdc,.85,0,{map:foto(cementoUrl)}),lamiera:std(0x39454f,.45,.55),zinco:std(0x5d7486,.42,.5),telaio:std(0x20262b,.45,.5),vetro:pane(0xb8ccd6,.12),opaco:std(0xdfe9ec,.7,0,{transparent:true,opacity:.86}),bianco:std(0xeef0ef,.9),fascia:std(0x9fb4c4,.75),dentro:std(0xe9ecec,.92),soffitto:std(0xe4e8ea,.95,0,{emissive:0xdfe6ea,emissiveIntensity:.34}),trave:std(0x8fa0ac,.5,.35),battiscopa:std(0x51626f,.7),tetto:std(0x8a8f92,.95,0,{map:foto(cementoUrl)}),lastre:std(0xb9bcbc,.7,.02,{map:foto(blocchiUrl),...steso(1)}),asfalto:std(0x4a4a4e,.9,0,{map:foto(cementoUrl),...steso(1)}),riga:std(0xe6e6e0,.8,0,steso(2)),arancio:std(0xf08a1d,.7),nero:std(0x17191c,.6,.2)}
 const gara=std(0xffffff,.36,.42,{map:disegno(18,14)}),prova=std(0xffffff,.42,.35,{map:disegno(12,12)}),NU=std(0xffffff,.6,0,{map:numeri(),transparent:true,alphaTest:0,blending:T.MultiplyBlending,depthWrite:false,premultipliedAlpha:true,...steso(2)}),TE=std(0xffffff,.85,0,{map:teli(),side:T.DoubleSide}),TA=lit(std(0xffffff,.5,0,{map:targhe(),emissive:0xffffff,emissiveMap:targhe(),emissiveIntensity:.3}),.35,.5)
 // ================= fuori =================
 const vf=[[-16.6,3.5,5.2,2.2],[-10.6,3.5,5.2,2.2],[porta,0,pw,2.7],[3.1,1.95,3,.7],[10.2,1.95,3,.7],[15.9,1,2.6,1.6],[20.2,1.1,2.4,1.5],[4.4,3.9,6,1.9],[11.4,3.9,6,1.9],[18.4,3.9,6,1.9]],vs=[[-6.8,3.6,2.4,1.5],[-.6,1.3,4.4,3],[8.6,0,1.9,2.3]],vd=[[12,1.1,2.2,1.5],[-1.6,4,4.6,1.4]]
 const FAC=[[qui(e,0,0,z1+.36),x0-.36,x1+.36,vf],[qui(e,x0-.36,0,0,-H),z0-.36,z1+.36,vs],[qui(e,x1+.36,0,0,H),-z1-.36,-z0+.36,vd.map(([z,...o])=>[-z,...o])],[qui(e,0,0,z0-.36,PI),-x1-.36,-x0+.36,FONDO.map(([x,...o])=>[-x,...o])]]
 for(const [n,[Q,p,q,v]] of FAC.entries()){const sotto=v.filter(o=>o[1]<3.2),sopra=v.filter(o=>o[1]>=3.2);
  Q(M.cemento,parete(p,q,0,3.2,sotto.map(o=>[o[0],o[1],o[2],Math.min(o[3],3.19-o[1])]),.36,P3),0,0,0);const alti=[...sopra,...sotto.filter(o=>o[1]+o[3]>3.2).map(o=>[o[0],3.2,o[2],o[1]+o[3]-3.2])];Q(M.lamiera,parete(p,q,3.2,tetto,alti,.36,P3),0,0,0)
  // greche della lamiera, solo fra una finestra e l'altra
  for(let x=p+.2;x<q-.1;x+=.4)if(!alti.some(o=>Math.abs(x-o[0])<o[2]/2+.16)&&!(n===0&&Math.abs(x+2.1)<1.7))Q(M.zinco,bx(.14,tetto-3.5,.05),x,3.4+(tetto-3.5)/2,.025)
  Q(M.telaio,bx(q-p,.12,.1),(p+q)/2,3.22,.05);Q(M.telaio,rb(q-p+.1,.3,.5,.03),(p+q)/2,tetto+.05,-.12);Q(M.nero,bx(q-p,.3,.04),(p+q)/2,.15,.02)
  for(const o of v){const [x,y,w,h]=o;if(!y&&w>1.5&&n===0)continue;if(!y){Q(M.zinco,rb(w,h,.08,.01),x,h/2,-.2);Q(M.telaio,bx(.03,h,.09),x,h/2,-.2);for(const s of [-1,1])Q(D.acciaio,bx(.3,.05,.06),x+s*w/4,1.05,-.13);continue}
   Q(n===0&&y===1.95?M.opaco:M.vetro,pl(w,h),x,y+h/2,-.2);Q(M.telaio,mostra([x,y,w,h],.06,.06,P3),0,0,0);const m=Math.max(1,Math.round(w/1.3));for(let k=0;k<=m;k++)Q(M.telaio,bx(.05,h,.07),x-w/2+w*k/m,y+h/2,-.2);for(const k of [0,1])Q(M.telaio,bx(w,.05,.07),x,y+k*h,-.2)}}
 // ingresso: portale, pensilina, insegna, due fioretti incrociati
 {const Q=qui(e,porta,0,z1+.36);for(const s of [-1,1]){Q(M.zinco,rb(.5,6.9,1,.03),s*1.75,3.45,.4);Q(M.telaio,cy(.07,.07,3.3,14),s*3.1,1.65,3.05)}Q(M.zinco,rb(4,.5,1,.03),0,7.1,.4);Q(M.telaio,rb(7,.24,3.6,.04),0,3.35,1.75);Q(D.led,bx(6.4,.02,.12),0,3.22,2.9);Q(D.led,bx(6.4,.02,.12),0,3.22,.9);Q(M.dentro,bx(3,3.6,.1),0,5.1,.02)
  for(const s of [-1,1]){const g=s*.6,d=(m,q,v,z=.2)=>Q(m,q,Math.sin(g)*-v,5.05+Math.cos(g)*v,z+s*.04,0,0,g);d(D.acciaio,cy(.012,.045,2.3,12),.42);d(D.coccia,new T.SphereGeometry(.24,28,12,0,PI*2,0,1.3),-.86);d(M.telaio,cy(.05,.06,.5,14),-1.02);d(D.pomo,new T.SphereGeometry(.075,16,12),-1.3)}K.porta({x:porta,z:z1+.12,w:pw-.06,h:2.66,m:M.telaio,oro:D.acciaio,raggio:3,zoccolo:.16})
  insegna(K,'esterno',['SALA D’ARMI RIVA NOVA'],12.4,1.15,10.6,6.5,z1+.43,0,{font:'700 180px Arial,sans-serif',col:0xdff1ff,base:0xf4f8fa,lato:0x8aa0b0,sp:10,notte:2.2});insegna(K,'esterno',['PALESTRA DI SCHERMA'],8.6,.8,-13.4,6.5,z1+.43,0,{font:'700 180px Arial,sans-serif',col:0xdff1ff,base:0xf4f8fa,lato:0x8aa0b0,sp:10,notte:1.8})}
 e(M.tetto,piano([[x0-.3,x1+.3,z0-.3,z1+.3]],tetto,[4,4]));for(const [x,z,w,h,d] of [[-14,-3,3.2,1.5,2.2],[-4,-5,2.4,1.2,2.2],[9,0,3.6,1.7,2.4],[17,6,2.2,1.3,1.8]]){e(D.chiaro,rb(w,h,d,.05),x,tetto+h/2,z);for(const s of [-.25,.25])e(M.telaio,cy(.4,.4,.06,22),x+s*w,tetto+h+.02,z)}
 for(let k=0;k<4;k++)e(M.vetro,rb(3.4,.35,1.4,.1),-17+k*11.5,tetto+.18,8)
 // piazzale, posti auto, rastrelliera delle bici
 t(M.lastre,piano([[-24.5,24.5,z1+.3,30.5],[-6,2,30.5,44.4]],.004,[3.6,3.6]));t(M.asfalto,piano([[-44.4,-6,30.5,44.4],[2,44.4,30.5,44.4],[-44.4,-24.5,-44.4,30.5],[24.5,44.4,-44.4,30.5],[-24.5,24.5,-44.4,z0-.3]],.004,[6,6]));for(const [p,q] of SCHERMA.gates)t(M.asfalto,piano([[p,q,44.2,49.98]],-.04,[6,6]))
 for(const s of [-1,1])for(let k=0;k<=5;k++){const x=s<0?-26.4+k*3.2:7.4+k*3.2+3;t(M.riga,piano([[x-.05,x+.05,31.4,36.6]],.012))}
 {const Q=qui(e,-17.5,0,16.6);for(let k=0;k<7;k++){const g=new T.TorusGeometry(.36,.022,8,20,PI);Q(D.acciaio,g,-1.5+k*.5,.02,0,H)}}
 // ================= dentro =================
 K.pavimento(piano([[x0,x1,z0,z1]],.01,[3,3]),std(0xaec0cc,.42,.02,{map:tex(512,512,(c,W,Q)=>{const r=dice(3);c.fillStyle='#fff';c.fillRect(0,0,W,Q);for(let k=0;k<5200;k++){c.fillStyle='rgba('+(r()<.6?'70,96,116,':'255,255,255,')+r()*.16+')';c.fillRect(r()*W,r()*Q,1+r()*2,1+r()*2)}c.fillStyle='rgba(60,84,102,.3)';c.fillRect(0,0,W,1.5)},1)}))
 i(M.soffitto,pl(x1-x0,z1-z0),0,alto,2,0,H)
 /** muro visto da dentro: bianco con la fascia celeste fino a un metro e mezzo */
 const vista=(Q,p,q,v,su=alto)=>{const B=1.5;for(const [m,y0,y1] of [[M.fascia,0,B],[M.dentro,B,su]])Q(m,parete(p,q,y0,y1,v.map(([x,y,w,h])=>[x,Math.max(y,y0),w,Math.min(y+h,y1)-Math.max(y,y0)]).filter(o=>o[3]>.001),.02,P3),0,0,.021);for(const [u,w] of (v.filter(o=>!o[1]).length?(()=>{const o=v.find(o=>!o[1]);return [[(p+o[0]-o[2]/2)/2,o[0]-o[2]/2-p],[(q+o[0]+o[2]/2)/2,q-o[0]-o[2]/2]]})():[[(p+q)/2,q-p]]))Q(M.battiscopa,bx(w,.1,.02),u,.05,.03);for(const [x,y,w,h] of v){const f=.36;for(const s of [-1,1])Q(M.bianco,bx(.03,h,f),x+s*(w/2-.0),y+h/2,-f/2);Q(M.bianco,bx(w,.03,f),x,y+h,-f/2);if(y)Q(M.bianco,rb(w+.12,.04,f+.1,.01),x,y,-f/2+.05)}}
 vista(qui(i,0,0,z0),x0,x1,FONDO);vista(qui(i,x0,0,0,H),-z1,-z0,vs.map(([z,...o])=>[-z,...o]));vista(qui(i,x1,0,0,-H),z0,z1,vd);vista(qui(i,0,0,z1,PI),-x1,-x0,vf.map(([x,...o])=>[-x,...o]))
 // pilastri, capriate, lampade a led sopra ogni pedana, canale dell'aria
 for(const x of [-15.9,-9.3,-2.7,5.9]){if(x<5)i(M.bianco,rb(.5,alto,.42,.02),x,alto/2,z0+.21);}
 for(const x of [-19.2,-15.9,-9.3,-2.7,3.4,9.4,13.9,18.4]){Xi(M.trave,x-.09,x+.09,alto-.62,alto-.52,z0,z1);Xi(M.trave,x-.09,x+.09,alto-.1,alto,z0,z1);for(let k=0;k<12;k++){const z=z0+1+k*2;i(M.trave,bx(.05,.62,.05),x,alto-.32,z,0,(k%2?1:-1)*.9);}}
 for(const z of [-7,-2.8,1.4,5.6,10])for(const x of [-18,-12.6,-7.2,1,6.6,11.6,18])i(D.led,rb(2.6,.05,.32,.02),x,alto-.7,z);for(const z of [-7,-2.8,1.4,5.6,10])for(const x of [-18,-12.6,-7.2,1,6.6,11.6,18])i(M.trave,rb(2.7,.06,.42,.02),x,alto-.66,z)
 i(D.acciaio,cy(.34,.34,42,26),0,alto-1.05,-8.9,0,0,H);for(let x=-18;x<20;x+=4)i(M.telaio,bx(.7,.12,.02),x,alto-1.3,-8.67,0,-.6)
 // ---- pedane ----
 for(const P of PEDANE){const L=P.gara?18:12,m=P.gara?gara:prova;i(D.tubo,rb(L+.08,.03,1.58,.008),P.x,.012,P.z);i(m,pl(L,1.5),P.x,.0335,P.z,0,-H);const n=P.n-1,q=pezzo(P.gara?1.7:1.5,P.gara?.62:.56,(n%3*341+8)/1024,(n%3*341+332)/1024,1-(Math.floor(n/3)*128+124)/512,1-(Math.floor(n/3)*128+4)/512);i(NU,q,P.x-L/2+(P.gara?1:.95),.036,P.z,0,-H)
  if(P.n===4||P.n===1)for(const s of [-1,1])for(let k=0;k<8;k++)i(k%2?M.nero:M.arancio,bx(.25,.012,.09),P.x+s*(P.l/2-1)-.88+k*.25,.018,P.z+(P.n===4?.88:-.88))}
 for(const L of LEZIONI)for(let k=0;k<16;k++)for(const s of [-1,1])i(D.tubo,bx(.24,.004,.03),L.x-3.6+k*.48,.014,L.z+s*.78)
 // ---- zona gara: panche, postazioni degli arbitri, uscita di sicurezza, stendardi ----
 for(const x of [-15.6,-9.4])a(A.panca,x,0,z0+.47,0,2.8)
 for(const [x,s] of [[-22,1],[-2.8,-1]]){const g=s*H;a(A.scrivania,x,0,-.7,-g,1.5,0);a(A.sedia,x-s*(s>0?-.0:0)+(s>0?.72:-.0)*0,0,s>0?-2:-2,0)}
 a(A.estintore,-22.45,0,6.6,H);{const Q=qui(i,x0+.03,0,8.6,H),Z=qui(i,x0-.1,0,8.6,H);Z(M.zinco,rb(1.84,2.26,.06,.01),0,1.13,0);Z(M.telaio,bx(.02,2.26,.07),0,1.13,0);for(const s of [-1,1]){Z(D.cremisi,rb(.7,.06,.06,.02),s*.46,1.05,.06);Z(M.vetro,pl(.3,.5),s*.46,1.65,.035)}Q(TA,pezzo(.72,.2,.5,1,0,.25),0,2.62,.05);Q(D.verde,rb(.78,.25,.05,.01),0,2.62,.02)}
 CARTE.forEach((_,k)=>i(TE,pezzo(1.15,2.3,k/4,(k+1)/4,0,1),[-19.2,-12.6,-6,3.2][k]*0+[-15.9,-9.3,-2.7,13.2][k],alto-2.35,z0+.5))
 // ---- tribuna ----
 TRIBUNA.x.forEach((x,k)=>a(A.tribuna,x,0,TRIBUNA.z,0,TRIBUNA.w,k===0,k===2))
 // ---- tramezzi alti tre metri, con lo zoccolo celeste e il bordo ----
 for(const [p,q,b,c] of TRAMEZZI){const lx=q-p>c-b,g=(m,y0,y1,s)=>Xi(m,p-(lx?0:s),q+(lx?0:s),y0,y1,b-(lx?s:0),c+(lx?s:0));g(M.dentro,0,b>8?2.95:muro,0);g(M.fascia,0,1.5,.004);g(M.battiscopa,0,.1,.012);if(b<8)Xi(M.trave,p-.02,q+.02,muro,muro+.05,b-.02,c+.02)}
 for(const [k,[x,z]] of PORTE.entries()){Xi(M.dentro,x-.56,x+.56,2.15,2.95,z-.06,z+.06);for(const s of [-1,1])i(M.telaio,bx(.06,2.15,.16),x+s*.53,1.075,z);i(M.telaio,bx(1.12,.06,.16),x,2.15,z);i(TA,pezzo(1.1,.26,k%2*.5,k%2*.5+.5,1-((k>>1)+1)*.25,1-(k>>1)*.25),x,2.45,z-.07,PI);const Q=qui(i,x-.5,0,z+.05,-1.35+(k%2?.2:0));Q(M.zinco,rb(.98,2.1,.045,.01),.49,1.06,0);Q(D.acciaio,rb(.12,.02,.09,.008),.88,1.03,0)}
 for(const [k,[z,w]] of [[4,-6.6],[5,-2.2],[6,3.25]].map(([k,z])=>[k,[z,1.6]]))i(TA,pezzo(1.7,.42,k%2*.5,k%2*.5+.5,1-((k>>1)+1)*.25,1-(k>>1)*.25),13.82,k===4?2.72:2.72,z,-H)
 for(const [z,w] of [[-6.6,1.6],[-2.2,2.4],[3.25,1.3]])Xi(M.dentro,13.84,13.96,2.45,muro+.05,z-w/2,z+w/2)
 // ---- lezioni e bersagli ----
 BERSAGLI.forEach((x,k)=>a(A.bersaglio,x,ALTOB,z0+.02,0,k%4));for(const z of [-9,-7.9,-6.8,-5.7]){i(D.specchio,rb(1.04,2.1,.02,.004),x1-.03,1.35,z,-H);i(D.acciaio,rb(1.08,2.14,.014,.004),x1-.018,1.35,z,-H)}
 a(A.torso,21.15,0,-6.9,-H);a(A.torso,21.7,0,-5.1,-H-.3);a(A.manichino,13.35,0,-9.15,.35)
 // ---- preparazione fisica ----
 i(D.gomma,piano([[13.98,x1-.02,-4.55,1.12]],.016,[2,2]));a(A.scaletta,18.2,0,-1.35,0,4.4);for(const [f,x,z,g] of [['rack',15,-3.4,0],['panca',18,-3,H],['manubri',22,-2,-H],['panca',19.9,.1,0],['kettlebell',15,.55,PI]])K.arreda(i,MAC[f],MM,x,0,z,g);a(A.palloni,21.75,0,.35)
 // ---- armeria e officina ----
 a(A.bancone,16.1,0,1.68,PI,1.8,0);a(A.bancone,18.6,0,1.68,PI,2.4,1);a(A.attrezzi,18.6,1.75,1.29,0,2.2,1.05);a(A.bancone,14.42,0,5.3,-H,1.8,1);a(A.controllo,17.55,.92,1.62,0);a(A.rastrelliera,19.3,0,5.32,0,9,2.1);a(A.scaffale,x1-.26,0,3.8,-H,3.5,2.1)
 // ---- stanze basse davanti: soffitto, luci, piastrelle ----
 i(M.soffitto,pl(x1-.2,5.6),(x1+.2)/2,2.95,11.2,0,H);Xi(M.dentro,.14,x1,2.95,3.05,8.34,8.46);Xi(M.dentro,.14,.26,2.95,3.05,8.4,z1);i(M.tetto,piano([[.14,x1,8.34,z1]],3.06,[4,4]));for(const [x,z] of [[3.3,10.2],[5,12.6],[10,10.2],[8.4,12.6],[1.1,11.8],[12.5,11.8],[15.8,11],[20.2,11]])i(D.led,rb(.6,.03,.6,.01),x,2.935,z)
 for(const s of [0,1]){const v=x=>s?13.6-x:x,o=s?PI:0 // il femminile è il maschile specchiato
  for(const [p,q,z,g] of [[.27,1.93,z1-.03,PI],[.27,1.93,12.52,PI],[.27,1.93,8.48,0]])i(D.piastrella,(g=>{const u=g.attributes.uv;for(let k=0;k<4;k++)u.setXY(k,u.getX(k)*2,u.getY(k)*2.4);return g})(pl(q-p,2.4)),v((p+q)/2),1.2,z,g);for(const z of [9.5,11.5])i(D.piastrella,(g=>{const u=g.attributes.uv;for(let k=0;k<4;k++)u.setXY(k,u.getX(k)*2.6,u.getY(k)*2.4);return g})(pl(z>10?2.4:2,2.4)),v(.275),1.2,z,s?-H:H)
  i(D.piastrella,(g=>{const u=g.attributes.uv;for(let k=0;k<4;k++)u.setXY(k,u.getX(k)*2,u.getY(k)*5);return g})(pl(1.66,5.5)),v(1.1),.014,11.2,0,-H)
  for(const z of [9,10])a(A.doccia,v(.72),0,z,s?-H:H);a(A.water,v(.62),0,13.55,PI);a(A.lavabo,v(1.6),0,12.86,0);a(A.lavabo,v(.52),0,11.4,s?-H:H)
  a(A.armadietti,v(5.55),0,8.74,0,5);a(A.armadietti,v(6.47),0,10.75,s?H:-H,5);a(A.pancaganci,v(4.3),0,13.62,PI,2.2);a(A.panca,v(4.3),0,11.1,0,2);i(D.bianco,rb(.4,.05,.26,.02),v(4.8),.49,11.1,.3);i(D.pelle,rb(.55,.28,.3,.08),v(3.7),.6,11.1,.1)}
 // ---- segreteria ----
 a(A.scrivania,16.2,0,11.65,0,1.6);a(A.sedia,16.2,0,12.4,PI,1);a(A.sedia,15.3,0,10.2,.3);a(A.sedia,17.1,0,10.2,-.3);a(A.armadio,13.75,0,10,H,1.9,1.9);a(A.faldoni,13.78,1.9,10,H,1.7);i(D.oro,cy(.11,.08,.3,18),17.55,.15,13.6);i(D.specchio,bx(.001,.001,.001),16,0,13)
 a(A.trofei,-.09,0,10.6,-H,2.9)
 // ---- infermeria ----
 a(A.lettino,21.85,0,10,0);a(A.lettino,20.5,0,13.45,H);a(A.cassettiera,18.4,0,13.3,H);a(A.scrivania,18.75,0,10.2,H,1.2,1);a(A.sedia,19.45,0,10.2,-H,1)
 {const Q=qui(i,18.08,1.5,11.7,H);Q(D.bianco,rb(.5,.5,.03,.01),0,.4,.02);Q(D.cremisi,bx(.3,.1,.02),0,.4,.04);Q(D.cremisi,bx(.1,.3,.02),0,.4,.04)}
}
const casa=luogo(SCHERMA,sala,{dentro:130,fuori:1100,cielo:.36,luce:.8,auto:SOSTES,buio:[[porta,1.35,z1-.1,pw,2.7],[-13.6,4.6,z1-.1,11.6,2.4],[11.4,4.8,z1-.1,20.6,2.1],[15.9,1.8,z1-.1,2.6,1.6],[20.2,1.85,z1-.1,2.4,1.5]]})
/** edificio e atleti insieme, per il registro nuovi.js */
export const schermaIn=(open,dry,renderer)=>{const f=casa(open,dry,renderer),g=pedaneVive(dry);return (s,t,d,cam)=>{f(s,t,d,cam);if(cam)g(t,cam)}}
