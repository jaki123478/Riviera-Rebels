// Roadhouse visto da fuori: torre di doghe con la R accesa, pilastri di pietra, pannelli rossi, veranda con lucine, parcheggio e aiuole. Misure in griglia.js.
import {ferma} from './lussi.js'
import * as T from 'three'
import {foto,sopra} from './superfici.js'
import {place} from './distributori.js'
import {cityGlow} from './light.js'
import {indoorEnv,indoorAll} from './chiuso.js'
import {shopCar} from './shopcar.js'
import {std,tex,rb,bx,cy,pl,stretch,tiled,geo,yard,dice,grit,pane,lettering,specchio,still} from './cantiere.js'
import {R,GRIGLIA,FINESTRE,FIANCO,AIUOLE,FILE,PASSO,STALLI,SOSTE,VERANDA} from './griglia.js'
import {Y,H,SANS,qui,scatole,parete,mostra,ombrellone,sedia,catenaria,riga} from './locali.js'
import {salaGriglia,assi,spento} from './salaroad.js'
import pietraUrl from './assets/land/pietra_d.jpg'
import pietraN from './assets/land/pietra_n.jpg'
import cementoUrl from './assets/astra/cemento.jpg'
const E='esterno',IN='interno',GR='terra',PS=[1.7,1.15],PL=[2.2,1.35]
const trama=(url,srgb)=>{const t=new T.TextureLoader().load(url);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;return t}
/** una R nel cerchio con la coda: luce = bordo di lampadine */
const erre=luce=>tex(1024,1024,(c,W)=>{const m=W/2;c.lineCap='round';const via=(w,k)=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.arc(m,m-10,390,.62,Math.PI*2+.32);c.quadraticCurveTo(m+330,m+330,m+150,m+210);c.stroke();c.beginPath();c.moveTo(m+130,m+160);c.quadraticCurveTo(m+270,m+430,m+470,m+300);c.stroke()}
 via(74,'#fff');const f=(k,s)=>{c.font='900 560px '+SANS;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';if(s){c.strokeStyle=k;c.lineWidth=s;c.strokeText('R',m-10,m+6)}c.fillStyle=k;c.fillText('R',m-10,m+6)};f('#fff',14)
 if(luce){c.globalCompositeOperation='source-atop';c.fillStyle='#ffe6b8';c.fillRect(0,0,W,W);const r=dice(4);for(let y=9;y<W;y+=20)for(let x=9+(y%40?10:0);x<W;x+=20){const g=c.createRadialGradient(x,y,0,x,y,9);g.addColorStop(0,'#fffdf4');g.addColorStop(.5,'#fff0c4');g.addColorStop(1,'rgba(196,140,60,.65)');c.fillStyle=g;c.fillRect(x-10,y-10,20,20)}c.globalCompositeOperation='source-over'}})
const lampadine=(t,w,h,font,sp,fat)=>{const q=lettering(t,w,h,font,sp,fat),c=q.image.getContext('2d');c.globalCompositeOperation='source-atop';c.fillStyle='#ffe9c0';c.fillRect(0,0,w,h);for(let y=6;y<h;y+=15)for(let x=6+(y%30?7:0);x<w;x+=15){const g=c.createRadialGradient(x,y,0,x,y,7);g.addColorStop(0,'#fffef8');g.addColorStop(1,'rgba(214,160,80,.5)');c.fillStyle=g;c.fillRect(x-7,y-7,14,14)}c.globalCompositeOperation='source-over';q.needsUpdate=true;return q}
function build(){
 const B=yard(),{put,lit}=B,e=(m,g,x,y,z,...q)=>put(E,m,g,x,Y+y,z,...q),nm=trama(pietraN)
 const acceso=(t,a,b,o)=>lit(std(0xffffff,.45,0,{map:t,alphaTest:.45,emissive:0xffffff,emissiveMap:t,...o}),a,b)
 const rosso=(()=>{const t=tex(1024,1024,(c,W,Q)=>{const r=dice(71);c.fillStyle='#6b2529';c.fillRect(0,0,W,Q);for(let i=0;i<90;i++){const x=r()*W,y=r()*Q,R=40+r()*200,g=c.createRadialGradient(x,y,0,x,y,R),k=r()<.55?'40,12,14,':'150,70,64,';g.addColorStop(0,'rgba('+k+(.05+r()*.14)+')');g.addColorStop(1,'rgba('+k+'0)');c.fillStyle=g;for(const u of [-W,0,W])for(const v of [-Q,0,Q])c.fillRect(x-R+u,y-R+v,2*R,2*R)}for(let i=0;i<70;i++){c.fillStyle='rgba(30,10,10,'+r()*.12+')';c.fillRect(r()*W,r()*Q,2+r()*6,100+r()*400)}grit(c,W,Q,70000,.1,2)},1);return std(0xffffff,.85,0,{map:t})})()
 const M={pietra:std(0xd8ccbc,.88,0,{map:sopra(tex(1024,1024,(c,W,Q)=>{c.fillStyle='#8d8577';c.fillRect(0,0,W,Q)},1),pietraUrl,(c,im,W,Q)=>{c.drawImage(im,0,0,W,Q);spento(c,.55)}),normalMap:nm,normalScale:new T.Vector2(1.1,1.1)}),rosso,doghe:std(0xb09a8a,.8,0,{map:assi(5)}),fascia:std(0xd8c0a8,.82,0,{map:assi(19,'#4a3628',.36)}),buio:std(0x14100d,.95),nero:std(0x1d1b19,.5,.45),bronzo:std(0x2c2621,.52,.55),cappello:std(0x34302b,.6,.4),acciaio:std(0xb4b8bb,.32,.9),cemento:std(0xb8b2a8,.9,0,{map:foto(cementoUrl)}),legno:std(0xffffff,.6,0,{map:assi(33,'#6a4a30',.2)}),glass:pane(0xb9c4c4,.08),
  soffitto:std(0x8a6f58,.8,0,{map:assi(44,'#5a4332',.2)}),luce:lit(std(0xffffff,.4,0,{emissive:0xffd59a}),.5,2.6),bulbo:lit(std(0xffffff,.4,0,{emissive:0xffcf86}),.7,3.2),verde:std(0x1f3a2a,.6,.2),grigio:std(0x9aa29a,.55,.3),vaso:std(0xa8a49c,.8),terra:std(0x2c1d14,1),telo:std(0xcdb692,.85,0,{side:T.DoubleSide}),recinto:std(0x9a8a76,.85,0,{map:assi(52,'#7a6a58',.1)})}
 const tR=erre(1),lR=erre(0),tN=lampadine(['ROADHOUSE'],2048,360,'900 330px '+SANS,18,6),tS=lettering(['RESTAURANT'],1536,240,'800 205px '+SANS,26,4),tV=lampadine(['STEAKS','•','BURGERS','•','GRILL'],900,1400,'900 210px '+SANS,8,4)
 M.erre=acceso(tR,.45,1.7);M.nome=acceso(tN,.45,1.7);M.voci=acceso(tV,.45,1.6);M.sotto=lit(std(0xffffff,.45,0,{map:tS,alphaTest:.45,color:0xff5a58,emissive:0xff3a40,emissiveMap:tS}),.5,2)
 const lato=t=>std(0x4a3a26,.6,.2,{map:t,alphaTest:.45}),S=(x0,x1,y0,y1,z0,z1,m=M.pietra,per=PS)=>e(m,tiled(x1-x0,y1-y0,z1-z0,per),(x0+x1)/2,(y0+y1)/2,(z0+z1)/2),X=scatole(e)
 const F=qui(e,0,0,4),L=qui(e,-16.5,0,0,-H)
 // aloni caldi dietro le scritte
 const alone=tex(256,256,(c,W)=>{const g=c.createRadialGradient(W/2,W/2,0,W/2,W/2,W/2);g.addColorStop(0,'rgba(255,190,110,.75)');g.addColorStop(.5,'rgba(255,160,80,.28)');g.addColorStop(1,'rgba(255,140,60,0)');c.fillStyle=g;c.fillRect(0,0,W,W)}),ma=lit(std(0x000000,1,0,{map:alone,transparent:true,depthWrite:false,emissive:0xffffff,emissiveMap:alone,polygonOffset:true,polygonOffsetFactor:-1}),.03,.4)
 // ---- pilastri di pietra ----
 const pil=(x0,x1,z0,z1,h)=>{S(x0,x1,0,h,z0,z1);S(x0-.07,x1+.07,h,h+.16,z0-.07,z1+.07,M.cappello,[2,2])}
 S(-17.2,-14.7,0,3.65,4,5.65);S(-8,-6,0,3.65,4,5.65);pil(-6.1,-4.4,3.6,4.75,7.7);pil(15.3,17,3.6,4.6,7.3);pil(28.4,30.1,2.9,3.8,6);pil(-17.1,-16.2,-2.7,-1,7.4);pil(-17,-16.2,-13.7,-12.1,7);pil(-16.9,-16,-20.1,-18.5,6)
 // ---- facciata: zoccolo, colonne rosse con le finestre, pannelli, fascia di legno ----
 S(-4.5,15.4,0,.86,3.67,4.12);S(-4.5,15.4,.86,.95,3.67,4.2,M.cappello,[2,2])
 const VF=FINESTRE.map(([x,w])=>[x,.95,w,2.4]);F(M.rosso,parete(-4.5,15.4,.95,5,VF,.35,[3,3]),0,0,0)
 for(const x of [-1.2,2.1,5.4,8.7,12])F(M.nero,bx(.022,1.6,.02),x,4.2,.005);F(M.nero,bx(19.9,.022,.02),5.45,3.46,.005)
 S(-4.5,15.4,5,5.14,3.6,4.22,M.cappello,[2,2]);S(-4.5,15.4,5.14,6.72,3.6,4.12,M.fascia,PL);S(-4.6,15.4,6.72,6.88,3.5,4.24,M.cappello,[2,2])
 /** serramento: vetro, telaio, montanti e traversa */
 const serra=(P,x,y,w,h,n,tr=.68)=>{P(M.glass,pl(w,h),x,y+h/2,-.16);for(let i=0;i<=n;i++)P(M.nero,bx(.075,h,.1),x-w/2+.03+(w-.06)*i/n,y+h/2,-.16);for(const k of [0,tr,1])P(M.nero,bx(w,.075,.1),x,y+.03+(h-.06)*k,-.16)}
 for(const [x,w] of FINESTRE)serra(F,x,.95,w,2.4,3)
 // ---- fianco sinistro ----
 S(-16.62,-16.1,0,.86,-20,-2.6);S(-16.7,-16.05,.86,.95,-20,-2.6,M.cappello,[2,2]);L(M.rosso,parete(-20,-2.6,.95,4.9,FIANCO.map(([z,w])=>[z,.95,w,2.3]),.35,[3,3]),0,0,0);S(-16.62,-16.1,4.9,5.04,-12.2,-2.6,M.cappello,[2,2]);S(-16.6,-16.1,5.04,6.6,-12.2,-2.6,M.fascia,PL);S(-16.7,-16,6.6,6.76,-12.2,-2.6,M.cappello,[2,2]);S(-16.5,-16.1,4.9,5.6,-20,-13.6,M.rosso,[3,3]);S(-16.6,-16,5.6,5.74,-20,-13.6,M.cappello,[2,2])
 for(const [z,w] of FIANCO){serra(L,z,.95,w,2.3,2)
  // tenda di lamiera ondulata e lampada a collo d'oca
  const G=[];for(let i=0;i<=26;i++)G.push([-1.42+i*2.84/26,i%2?.03:0]);const a=.78,g=geo(...(()=>{const P=[],U=[];for(let i=1;i<G.length;i++){const [x0,b0]=G[i-1],[x1,b1]=G[i],q=(x,b,t)=>[x,3.98-t*1.28*Math.sin(a)+b*Math.cos(a),.1+t*1.28*Math.cos(a)+b*Math.sin(a)];for(const [x,b,t] of [[x0,b0,1],[x1,b1,1],[x1,b1,0],[x0,b0,1],[x1,b1,0],[x0,b0,0]]){P.push(...q(x,b,t));U.push(x,t)}}return [P,null,U]})());M.lamiera??=std(0x6e665c,.42,.75,{side:T.DoubleSide});L(M.lamiera,g,z,0,0);for(const s of [-1.42,0,1.42]){L(M.nero,cy(.016,.016,1.28,8),z+s,3.98-.64*Math.sin(a)-.03,.1+.64*Math.cos(a),0,H-a+Math.PI);L(M.nero,cy(.014,.014,.98,8),z+s,3.06,.52,0,H)}L(M.nero,cy(.016,.016,2.84,8).rotateZ(H),z,3.98-1.28*Math.sin(a),.1+1.28*Math.cos(a))
  L(M.nero,cy(.08,.08,.04,16).rotateX(H),z,4.42,.02);L(M.nero,new T.TubeGeometry(new T.CatmullRomCurve3([[0,0,0],[0,.2,.16],[0,.27,.42],[0,.12,.62]].map(p=>new T.Vector3(...p))),16,.017,8),z,4.42,0);L(M.nero,new T.LatheGeometry([[.03,.1],[.05,.07],[.2,-.06],[.205,-.075]].map(p=>new T.Vector2(...p)),26),z,4.45,.63);L(M.luce,new T.SphereGeometry(.05,12,8),z,4.38,.63)}
 // ---- torre a doghe ----
 X(M.buio,-17,-6.2,3.9,9.5,-.9,5.45);{const n=24,p=5.6/n;for(let i=0;i<n;i++){const y=3.98+i*p,u=i*.37,g=(w)=>{const q=tiled(w,p*.7,.07,PL),a=q.attributes.uv;for(let k=0;k<a.count;k++)a.setXY(k,a.getX(k)+u*1.7,a.getY(k)+i*.61);return q};e(M.doghe,g(11.05),-11.62,y+p*.35,5.55);e(M.doghe,g(6.6),-17.1,y+p*.35,2.35,-H);e(M.doghe,g(6.6),-6.1,y+p*.35,2.35,H)}}
 X(M.cappello,-17.28,-5.95,9.5,9.72,-1,5.72);X(M.cappello,-17.14,-6.08,9.4,9.5,-.9,5.6)
 B.relief(E,M.erre,lato(lR),4.1,4.1,-11.4,Y+6.9,5.62,0,.16,7);e(ma,pl(7,7),-11.4,6.9,5.6);{const s=lettering(['STEAKS','•','BURGERS','•','GRILL'],900,1400,'900 210px '+SANS,8,4);B.relief(E,M.voci,lato(s),2.9,4.5,-17.16,Y+6.75,2.5,-H,.12,6);e(ma,pl(5,7),-17.145,6.75,2.5,-H)}
 {const s=lettering(['ROADHOUSE'],2048,360,'900 330px '+SANS,18,6);B.relief(E,M.nome,lato(s),8.6,1.51,5.9,Y+6.0,4.14,0,.15,7);B.relief(E,M.sotto,lato(tS),4.7,.735,7.6,Y+4.86,4.24,0,.1,5);e(ma,pl(12,4),5.9,5.7,4.13)}
 // ---- pensiline ----
 X(M.bronzo,-17.9,-4,3.68,4,-2.7,8);X(M.soffitto,-17.8,-4.1,3.66,3.69,3,7.9);X(M.bronzo,-4,18,3.32,3.6,4.1,7.5);X(M.soffitto,-3.9,17.9,3.3,3.33,4.1,7.4)
 for(const x of [-2.2,1,4.2,7.4,10.6,13.8]){e(M.nero,cy(.06,.06,.03,14).rotateX(H),x,4.72,4.03);const d=[2.7,-1.1],l=Math.hypot(...d);e(M.nero,cy(.018,.018,l,8),x,4.17,5.4,0,Math.atan2(d[0],d[1]))}
 for(const x of VERANDA.pali)X(M.bronzo,x-.07,x+.07,0,3.32,7.23,7.37);for(const [x,z] of [[-15.9,6.9],[-11.5,6.9],[-7.1,6.9],[-13.6,5],[-9.4,5],[-.6,5.6],[4.8,5.6],[10.2,5.6],[15.6,5.6]])e(M.luce,cy(.08,.08,.02,18),x,x<-4?3.655:3.295,z)
 for(let i=0;i<4;i++)catenaria(e,M,[VERANDA.pali[i],3.12,7.45],[VERANDA.pali[i+1],3.12,7.45],9,.24);catenaria(e,M,[-3.9,3.12,7.45],[-3.9,3.05,4.3],6,.2);catenaria(e,M,[17.5,3.12,7.45],[17.5,3.05,4.3],6,.2);catenaria(e,M,[1.5,3.1,7.3],[6.9,3.1,4.3],11,.3);catenaria(e,M,[12.3,3.1,7.3],[6.9,3.1,4.3],11,.3)
 // ---- ingresso vetrato sotto la torre ----
 {const P=qui(e,0,0,R.vetro+.16);serra(P,-13.6,0,2.2,3.6,2,.72);serra(P,-9.4,0,2.3,3.6,2,.72);P(M.glass,pl(1.95,.92),R.porta,3.13,-.16);for(const y of [2.68,3.58])P(M.nero,bx(2,.09,.12),R.porta,y,-.16);const Q=qui(e,-16.6,0,0,-H);serra(Q,1.5,0,4.8,3.6,3,.72)}
 for(const [x,z,a] of [[-15.6,5.65,0],[-7,5.65,0],[-5.25,4.75,0]]){const P=qui(e,x,2.35,z,a);P(M.nero,rb(.16,.42,.14,.02),0,0,.09);P(M.luce,cy(.05,.05,.02,16),0,-.215,.1);P(M.luce,cy(.05,.05,.02,16),0,.215,.1)}
 {const t=tex(512,760,(c,W,Q)=>{c.fillStyle='#f2e7cf';c.fillRect(0,0,W,Q);c.fillStyle='#7a1c1e';c.fillRect(0,0,W,110);riga(c,'ROADHOUSE',W/2,58,62,'#ffe9c0',440,'center',900);['Bistecche','Costine BBQ','Hamburger','Alette e fritti','Birre alla spina','Dolci'].forEach((n,i)=>{const y=160+i*98;riga(c,n,34,y,34,'#7a1c1e',300,'left',800);for(let k=0;k<3;k++){c.fillStyle='#4a3b2e';c.fillRect(34,y+24+k*15,250+(k*67+i*31)%120,5);c.fillRect(420,y+24+k*15,50,5)}})});const P=qui(e,-5.25,1.55,4.76);P(M.nero,rb(.92,1.32,.09,.02),0,0,.03);P(lit(std(0xffffff,.4,0,{map:t,emissive:0xffffff,emissiveMap:t}),.12,.8),pl(.8,1.19),0,0,.08)}
 // ---- ala dei servizi, retro, tetto ----
 S(17,30,0,.86,3,3.5);S(17,30,.86,5.5,3,3.42,M.rosso,[3,3]);S(16.9,30.1,5.5,5.66,2.9,3.55,M.cappello,[2,2]);for(const x of [20.2,23.4,26.6])X(M.nero,x-.011,x+.011,.95,5.5,3.42,3.43);X(M.nero,17,28.4,3.3,3.322,3.42,3.43)
 S(29.6,30,0,5.5,-20,3,M.rosso,[3,3]);S(29.5,30.1,5.5,5.66,-20,3,M.cappello,[2,2]);S(-16.5,30,0,5.4,-20,-19.6,M.rosso,[3,3]);S(-16.6,30.1,5.4,5.56,-20.1,-19.5,M.cappello,[2,2]);X(M.buio,-16.2,29.7,5.05,5.15,-19.7,3.6);X(M.buio,-4.5,15.4,5.2,6.6,3.3,3.6);X(M.buio,-16.1,-15.9,5.1,6.5,-12.1,-2.7)
 for(const [x,z,w,d] of [[-6,-14,3.4,2.4],[6,-12,2.6,2.2],[22,-9,3.8,2.6],[14,-16,1.8,1.8]]){X(M.grigio,x-w/2,x+w/2,5.2,6.35,z-d/2,z+d/2);for(let k=0;k<7;k++)X(M.nero,x-w/2+.1,x+w/2-.1,5.35+k*.13,5.39+k*.13,z+d/2,z+d/2+.02);e(M.nero,cy(.6,.6,.06,24),x,6.38,z)}
 X(M.grigio,23.4,24.5,0,2.2,3.42,3.5);X(M.nero,23.34,24.56,0,2.26,3.4,3.43);e(M.acciaio,cy(.03,.03,.1,12).rotateX(H),24.35,1.05,3.54);{const P=qui(e,23.95,2.62,3.42);P(M.nero,rb(.34,.12,.24,.02),0,0,.12);P(M.luce,bx(.26,.02,.16),0,-.065,.13)}
 X(M.grigio,19.9,21.3,.1,1.95,4.2,5);X(M.nero,19.85,21.35,0,.1,4.15,5.05);X(M.nero,20.595,20.605,.15,1.9,5,5.01);for(const x of [20.2,21])for(let k=0;k<5;k++)X(M.nero,x-.2,x+.2,1.5+k*.06,1.53+k*.06,5,5.012);e(M.acciaio,rb(.04,.16,.03,.01),20.7,1.05,5.02);{const t=tex(128,128,c=>{c.fillStyle='#f0c62a';c.beginPath();c.moveTo(64,8);c.lineTo(122,116);c.lineTo(6,116);c.fill();c.fillStyle='#111';c.beginPath();c.moveTo(70,38);c.lineTo(48,78);c.lineTo(64,76);c.lineTo(56,106);c.lineTo(82,64);c.lineTo(66,66);c.fill()});e(std(0xffffff,.5,0,{map:t,alphaTest:.5}),pl(.2,.2),20.2,1.25,5.012)}
 // cassonetto e recinto di legno
 {const f=qui(e,33.4,0,-2);f(M.verde,rb(1.7,1.2,2.9,.05),0,.72,0);f(M.nero,rb(1.76,.08,2.96,.03),0,1.36,0,0,0,.06);for(const s of [-1,1]){f(M.verde,bx(1.78,.1,.1),0,1,s*1.2);for(const u of [-.7,.7])f(M.nero,cy(.09,.09,.08,16).rotateX(H),u,.09,s*1.2)}for(let k=0;k<5;k++)f(M.verde,bx(.05,1.1,.08),-.87,.7,-1.1+k*.55)}
 for(let z=-28;z<0;z+=.155)e(M.recinto,tiled(.03,1.9,.14,[1.3,1.3]),37.6,.98,z);for(let z=-28;z<=.1;z+=2.4)X(M.recinto,37.62,37.74,0,2,z-.06,z+.06);for(const y of [.4,1.5])X(M.recinto,37.62,37.68,y,y+.1,-28,0);for(let x=33.4;x<37.6;x+=.155)e(M.recinto,tiled(.14,1.9,.03,[1.3,1.3]),x,.98,0)
 // ---- veranda ----
 {const V=VERANDA,rin=(x0,z0,x1,z1)=>{const l=Math.hypot(x1-x0,z1-z0),a=Math.atan2(-(z1-z0),x1-x0),P=qui(e,(x0+x1)/2,0,(z0+z1)/2,a),n=Math.round(l/.12);for(const y of [.12,.98])P(M.nero,bx(l,.04,.05),0,y,0);for(let i=0;i<=n;i++)P(M.nero,bx(.014,.86,.014),-l/2+l*i/n,.55,0);const m=Math.max(1,Math.round(l/2));for(let i=0;i<=m;i++)P(M.nero,bx(.05,1.02,.05),-l/2+l*i/m,.51,0)};rin(V.x0,V.z1,V.x1,V.z1);rin(V.x1,4.2,V.x1,V.z1);rin(V.x0,7.9,V.x0,V.z1)
  const MS={...M,legno:M.nero,legnoDoppio:M.nero},O={telo:M.telo,nero:M.nero,pietra:M.nero};for(const [x,z] of V.tavoli){e(M.legno,tiled(.9,.05,.9,[1.4,1.4]),x,.74,z);e(M.nero,cy(.035,.035,.72,12),x,.36,z);e(M.nero,cy(.3,.32,.03,24),x,.015,z);for(const [u,w,a] of [[-.82,0,H],[.82,0,-H],[0,-.82,0],[0,.82,Math.PI]])sedia(qui(e,x+u,0,z+w,a),MS);ombrellone(qui(e,x,0,z+1.35),O,1.5,2.35);e(M.acciaio,cy(.05,.05,.12,14),x+.1,.83,z-.1)}
  for(const [x,z] of V.stufe){e(M.acciaio,cy(.19,.22,.72,20),x,.36,z);e(M.acciaio,cy(.03,.03,1.25,10),x,1.3,z);e(M.acciaio,cy(.09,.07,.28,16),x,2,z);e(M.luce,cy(.075,.075,.18,16),x,2,z);e(M.acciaio,cy(.05,.42,.13,26),x,2.22,z)}
  e(M.vaso,new T.LatheGeometry([[.001,0],[.24,0],[.34,.3],[.36,.62],[.33,.78],[.3,.78],[.3,.7],[.001,.7]].map(p=>new T.Vector2(...p)),26),-3.6,0,9.6);M.foglia=std(0x55683f,.9,0,{side:T.DoubleSide});const r=dice(8);for(let i=0;i<90;i++){const a=r()*6.28,b=.25+r()*.9;e(M.foglia,pl(.035,.42),-3.6+Math.sin(a)*b*.2,.92+r()*.12,9.6+Math.cos(a)*b*.2,a,-b*.6)}}
 // cestino a doghe, zerbino
 X(M.nero,-14.7,-14.1,0,.08,6.6,7.2);X(M.nero,-14.68,-14.12,.08,1.02,6.62,7.18);for(let i=0;i<6;i++)for(const [dx,dz,a] of [[(i-2.5)*.09,.29,0],[(i-2.5)*.09,-.29,0],[.29,(i-2.5)*.09,1],[-.29,(i-2.5)*.09,1]])e(M.legno,a?bx(.02,.72,.075):bx(.075,.72,.02),-14.4+dx,.48,6.9+dz);X(M.nero,-14.74,-14.06,1.24,1.3,6.56,7.24);for(const s of [-.3,.3])for(const q of [-.3,.3])X(M.nero,-14.4+s-.02,-14.4+s+.02,1,1.25,6.9+q-.02,6.9+q+.02)
 // ---- insegna su palo nell'aiuola ----
 {const P=qui(e,-17.4,0,15.6,-.42);P(M.bronzo,rb(.42,2.6,.36,.02),0,1.3,0);P(M.bronzo,rb(3.5,1.72,.5,.09),0,3.2,0);const t=tex(1280,600,(c,W,Q)=>{c.fillStyle='#2b0f0e';c.fillRect(0,0,W,Q);c.shadowBlur=26;for(const [k,y] of [['#ff9a4a',52],['#ff9a4a',Q-52]]){c.shadowColor=k;c.fillStyle='#ffd7a0';c.fillRect(70,y-5,W-140,10)}c.shadowColor='#ffb060';riga(c,'ROADHOUSE',W/2,235,205,'#fff0d0',1120,'center',900);c.shadowColor='#ff2a2a';riga(c,'RESTAURANT',W/2,420,128,'#ff7a70',900,'center',800)}),m=lit(std(0x111111,.3,0,{emissive:0xffffff,emissiveMap:t}),.75,1.5);for(const a of [0,1])P(m,pl(3.3,1.54),0,3.2,a?-.255:.255,a*Math.PI)}
 // ---- lampioni a mensola ----
 for(const [x,z] of GRIGLIA.lamps){e(M.cemento,cy(.32,.34,.8,20),x,.4,z);X(M.nero,x-.07,x+.07,.8,7.6,z-.07,z+.07);const s=x<0?1:-1,q=Math.abs(x)>36?s:0;for(const [u,w] of q?[[q,0]]:[[1,0],[-1,0]]){X(M.nero,x+Math.min(0,u*.5),x+Math.max(0,u*.5),7.45,7.53,z-.04,z+.04);X(M.nero,x+u*.85-.42,x+u*.85+.42,7.42,7.54,z-.2,z+.2);X(M.luce,x+u*.85-.34,x+u*.85+.34,7.4,7.42,z-.15,z+.15)}}
 // ---- terreno: asfalto, marciapiede, stalli, frecce, aiuole ----
 {const over=n=>({polygonOffset:true,polygonOffsetFactor:-n,polygonOffsetUnits:-2*n}),G=(m,g,x,y,z,...q)=>put(GR,m,g,x,y,z,...q),q=(m,x0,x1,z0,z1,y,per=1)=>{const g=pl(x1-x0,z1-z0).rotateX(-H),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<4;i++)u.setXY(i,(p.getX(i)+(x0+x1)/2)/per,(p.getZ(i)+(z0+z1)/2)/per);G(m,g,(x0+x1)/2,y,(z0+z1)/2)}
  const asf=std(0xffffff,.93,0,{map:tex(1024,1024,(c,W,Q)=>{const r=dice(15);c.fillStyle='#3a3a3b';c.fillRect(0,0,W,Q);for(let i=0;i<46;i++){const x=r()*W,y=r()*Q,R=40+r()*190,g=c.createRadialGradient(x,y,0,x,y,R),k=r()<.6?'16,16,18,':'92,90,86,';g.addColorStop(0,'rgba('+k+(.06+r()*.14)+')');g.addColorStop(1,'rgba('+k+'0)');c.fillStyle=g;for(const u of [-W,0,W])for(const v of [-Q,0,Q])c.fillRect(x-R+u,y-R+v,2*R,2*R)}grit(c,W,Q,120000,.24,2);for(let n=0;n<9;n++){let x=r()*W,y=r()*Q,a=r()*7;c.strokeStyle='rgba(12,12,12,.55)';c.lineWidth=1.4+r();c.beginPath();c.moveTo(x,y);for(let i=0;i<26;i++){a+=(r()-.5)*.8;x+=Math.cos(a)*16;y+=Math.sin(a)*16;c.lineTo(x,y)}c.stroke()}},1),...over(1)}),mar=std(0xc9c3b8,.9,0,{map:foto(cementoUrl),...over(2)}),giunto=std(0x6a655d,1,0,over(3)),riga2=std(0xd8d6cf,.8,0,over(3)),giallo=std(0xc99a2c,.85,0,{map:tex(256,256,(c,W)=>{c.fillStyle='#d8b25a';c.fillRect(0,0,W,W);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const g=c.createRadialGradient(i*32+13,j*32+13,1,i*32+16,j*32+16,12);g.addColorStop(0,'#fff0c0');g.addColorStop(1,'#8a6420');c.fillStyle=g;c.beginPath();c.arc(i*32+16,j*32+16,10,0,7);c.fill()}},1),...over(3)}),cord=M.cemento
  for(const [a,b,c,d] of [[-44.4,44.4,4.7,44.4],[-44.4,-16.5,-44.4,4.7],[30,44.4,-44.4,4.7],[-16.5,30,-44.4,-19.9]])q(asf,a,b,c,d,.27,6);let x=-44.4;for(const [a,b] of [...GRIGLIA.gates,[44.4,44.4]]){if(a>x)q(mar,x,a,44.4,50.02,.279,4);x=b}for(const [a,b] of GRIGLIA.gates)q(asf,a,b,44.2,49.98,.235,6)
  q(mar,-21.4,31.4,4.7,11.4,.276,4);q(mar,-6,31.4,3.9,4.7,.276,4);q(mar,-21.4,-16.6,-20,4.7,.276,4);for(let u=-19.4;u<31;u+=1.9)q(giunto,u-.012,u+.012,4.75,11.4,.279);for(const z of [6.2,8.8])q(giunto,-21.4,31.4,z-.012,z+.012,.279);for(let z=-18;z<3;z+=2)q(giunto,-21.4,-16.5,z-.012,z+.012,.279)
  const co=(x0,x1,z0,z1)=>put(GR,cord,tiled(x1-x0,.05,z1-z0,[2,2]),(x0+x1)/2,.285,(z0+z1)/2);co(-21.55,-13,11.35,11.55);co(-9,31.5,11.35,11.55);co(-21.55,-21.4,-20,11.4);co(31.35,31.5,3,11.4)
  q(giallo,-12.9,-9.1,10.5,11.4,.282,.8);q(giallo,17.4,20,10.5,11.4,.282,.8)
  for(let i=0;i<7;i++)q(riga2,-13+i*.62,-12.62+i*.62,12.2,18.6,.282)
  // stalli con ferma ruote; due posti per disabili con le strisce in mezzo
  const [fa,fb,fz]=FILE.davanti,sd=STALLI.davanti,dis=[8,10],zeb=9;for(let i=0;i<=sd.length;i++){const u=fa+i*PASSO;q(riga2,u-.055,u+.055,11.9,17,.282)}sd.forEach((u,i)=>{if(i===zeb){for(let k=0;k<6;k++){const g=pl(.16,3.4).rotateX(-H);g.rotateY(.72);G(riga2,g,u,.283,12.6+k*.8)}q(riga2,u-PASSO/2,u+PASSO/2,16.9,17,.282)}else put(GR,cord,rb(1.75,.14,.17,.04),u,.34,12.35)})
  {const t=tex(256,256,c=>{c.strokeStyle='#fff';c.fillStyle='#fff';c.lineWidth=17;c.lineCap='round';c.beginPath();c.arc(112,40,19,0,7);c.fill();c.beginPath();c.moveTo(112,70);c.lineTo(116,132);c.lineTo(172,132);c.lineTo(196,196);c.lineTo(216,190);c.moveTo(114,98);c.lineTo(160,98);c.stroke();c.beginPath();c.arc(112,166,56,-.35,3.9);c.stroke()}),m=std(0xe6e4dc,.8,0,{map:t,alphaTest:.5,...over(4)});for(const i of dis)G(m,pl(1.6,1.6).rotateX(-H),sd[i],.284,15.4)}
  const [ma0,mb0,mz]=FILE.mezzo;for(let i=0;i<=STALLI.mezzo.length;i++){const u=ma0+i*PASSO;q(riga2,u-.055,u+.055,26.4,mz,.282)}for(const u of STALLI.mezzo)put(GR,cord,rb(1.75,.14,.17,.04),u,.34,mz-.5)
  const [la,,lx]=FILE.fianco;for(let i=0;i<=STALLI.fianco.length;i++){const z=la+i*PASSO;q(riga2,-27,lx,z-.055,z+.055,.282)}for(const z of STALLI.fianco)put(GR,cord,rb(.17,.14,1.75,.04),lx-.5,.34,z)
  {const t=tex(256,512,c=>{c.fillStyle='#fff';c.beginPath();c.moveTo(128,20);c.lineTo(236,210);c.lineTo(160,190);c.lineTo(160,492);c.lineTo(96,492);c.lineTo(96,190);c.lineTo(20,210);c.fill()}),m=std(0xe2e0d8,.8,0,{map:t,alphaTest:.5,...over(4)});for(const [a,b,g] of [[-34.6,36,0],[-30.4,34,Math.PI],[27.4,34,0],[31.8,36,Math.PI],[-6,21.4,-H],[12,23.6,H],[-33,-6,0],[-33,14,0]])G(m,pl(1.1,2.7).rotateX(-H).rotateY(g),a,.284,b)}
  {const t=tex(256,256,(c,W)=>{const r=dice(5);c.fillStyle='#2a1a11';c.fillRect(0,0,W,W);for(let i=0;i<2600;i++){const k=.5+r()*.9;c.save();c.translate(r()*W,r()*W);c.rotate(r()*7);c.fillStyle='rgb('+(84*k|0)+','+(50*k|0)+','+(32*k|0)+')';c.fillRect(-6,-2,8+r()*10,2+r()*3);c.restore()}},1),pac=std(0xffffff,1,0,{map:t});for(const [a,b,w,d] of AIUOLE){for(const s of [-1,1]){e(cord,rb(w,.3,.2,.05),a,.12,b+s*(d/2-.1));e(cord,rb(.2,.3,d,.05),a+s*(w/2-.1),.12,b)}const g=tiled(w-.36,.06,d-.36,[1.6,1.6]);e(pac,g,a,.15,b)}e(pac,tiled(2.3,.05,16,[1.6,1.6]),-18.6,.04,-11.8);for(const s of [-1,1])e(cord,rb(.12,.16,16,.03),-18.6+s*1.2,.06,-11.8)}
  {const t=tex(512,256,c=>{c.fillStyle='#231c17';c.fillRect(0,0,512,256);c.strokeStyle='#8a6a48';c.lineWidth=10;c.strokeRect(16,16,480,224);riga(c,'ROADHOUSE',256,132,78,'#a07c54',420,'center',900)});G(std(0xffffff,1,0,{map:t,...over(4)}),pl(3,1.4).rotateX(-H),R.porta,.284,6.6)}
 }
 return {B,M}
}
/** Mette in scena il Roadhouse: open = parti che prendono la neve, dry = parti al coperto. Restituisce il passo da fare a ogni immagine */
export function grigliaIn(open,dry,renderer){
 const p=GRIGLIA,{B,M}=build(),S=salaGriglia(B,M),Z={},add=(n,to)=>{const g=Z[n]=new T.Group();g.name='griglia-'+n;g.position.set(p.u,0,p.z);g.rotation.y=-p.dir*H;to.add(g);return g}
 add(E,open);for(const n of [IN,GR,'porte','buio','auto'])add(n,dry)
 for(const [z,o] of B.close(1)){if(o.material.transparent)o.userData.noAO=true;if(z!==E)o.castShadow=false;Z[z].add(o)}
 for(const o of S.pavimenti){o.receiveShadow=true;Z[IN].add(o);specchio.floors.push(o)}for(const o of S.vivi)Z[IN].add(o)
 indoorAll(Z[IN],indoorEnv(renderer),.62,.16)
 {const m=std(0x17110d,.9),b=new T.Mesh(bx(31,3.4,.05),m),c=new T.Mesh(bx(.05,3.4,17),m);b.position.set(-.4,Y+1.7,3.3);c.position.set(-15.9,Y+1.7,-4.8);Z.buio.add(b,c)}
 let pronte=false;const auto=()=>{pronte=true;for(const [i,[kind,color,x,z,g]] of SOSTE.entries()){const c=shopCar(kind,color);c.ready.then(()=>{still(c,true);c.root.position.set(x,.275,z);c.root.rotation.y=g*Math.PI/180;Z.auto.add(c.root);ferma('griglia',i,c.root)})}}
 // porta a due battenti
 const ante=[-1,1].map(s=>{const g=new T.Group(),q=new T.Group(),v=new T.Mesh(pl(.86,2.5),M.glass);v.userData.noAO=true;q.add(v);for(const [a,b,x,y] of [[.09,2.62,-.43,0],[.09,2.62,.43,0],[.94,.1,0,1.26],[.94,.2,0,-1.22]]){const o=new T.Mesh(rb(a,b,.05,.01),M.nero);o.position.set(x,y,0);q.add(o)}for(const z of [-.07,.07]){const o=new T.Mesh(new T.TorusGeometry(.2,.018,8,20,Math.PI),M.acciaio);o.position.set(-s*.36,-.05,z);o.rotation.z=s*H;q.add(o)}q.position.x=-s*.48;g.add(q);g.position.set(R.porta+s*.96,Y+1.32,R.vetro);Z.porte.add(g);return [g,s]})
 const [dx,dz]=place(p,R.porta,R.vetro);let gap=0,was=-1
 return (sim,time,dt=0,eye)=>{
  const cam=eye?.position,n=Math.min(1,Math.max(0,cityGlow.value/1.2)),x=cam?.x??sim?.x??1e4,z=cam?.z??sim?.z??0,d=Math.hypot(p.u-x,p.z-z)
  if(Math.abs(n-was)>.004){was=n;B.glow(n)}
  Z[E].visible=d<1100;const near=d<210;for(const g of [Z[IN],Z.porte])g.visible=near;Z[GR].visible=d<700;Z.auto.visible=d<420;Z.buio.visible=!near&&d<1100;if(d<420&&!pronte)auto();if(!near)return
  S.passo(time,dt,d);if(!sim)return
  const w=sim.parked&&Math.hypot(sim.x-dx,sim.z-dz)<2.8?1:0;gap+=(w-gap)*Math.min(1,dt*5);for(const [g,s] of ante)g.rotation.y=s*1.35*gap
 }
}
