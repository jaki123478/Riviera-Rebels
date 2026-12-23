// Dentro la Residenza Miramare: sala comune, corridoio, scale, piani dei vicini e attico col salotto ribassato. Misure in casa.js, arredi in attico.js.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {std,tex,rb,bx,cy,pl,dice,pane,polished,fence,yard} from './cantiere.js'
import {Y,H,qui,scatole,riga,alone} from './locali.js'
import {foto} from './superfici.js'
import {monta} from './salaospedale.js'
import {PIANI,TETTO,GIU,FR,VETRI,FO,LX,SC,ASC,ATRIO,CORR,GIRO,SAL,VARCHI,ARREDI,SGABELLI,LUMI,vita} from './casa.js'
import * as A from './attico.js'
import noceUrl from './assets/astra/noce.jpg'
import spinaUrl from './assets/astra/spina.jpg'
import marmoUrl from './assets/astra/calacatta.jpg'
import travUrl from './assets/astra/travertino.jpg'
import stuccoUrl from './assets/astra/intonaco.jpg'
const PI=Math.PI,ALTO=3.1,VASO=3.5,cotto=std(0xb0673a,.7),V2=P=>P.map(([a,b])=>new T.Vector2(a,b))
/** tubo dritto fra due punti */
const condotto=(P,m,a,b,r)=>{const A=new T.Vector3(...a),d=new T.Vector3(...b).sub(A),L=d.length();P(m,cy(r,r,L,r<.01?6:16),A.x+d.x/2,A.y+d.y/2,A.z+d.z/2,Math.atan2(d.x,d.z),Math.acos(d.y/L))}
/** muro lungo x o z con i suoi buchi [da, a, soglia, architrave]; c0..c1 = spessore */
export function muro(X,m,asse,a,b,y0,y1,c0,c1,buchi=[],per=[2.6,2.6]){
 const B=(p,q,r,s)=>{if(q-p>.004&&s-r>.004)asse==='x'?X(m,p,q,r,s,c0,c1,per):X(m,c0,c1,r,s,p,q,per)};let p=a
 for(const [u,v,h0,h1] of [...buchi].sort((q,w)=>q[0]-w[0])){B(p,u,y0,y1);B(u,v,y0,Math.max(y0,h0));B(u,v,h1,y1);p=v}B(p,b,y0,y1)
}
/** infisso nero con i montanti e il vetro, sull'asse c */
export function infisso(X,P,G,asse,a,b,y0,y1,c,n){
 const B=(p,q,r,s,t=.05)=>asse==='x'?X(G.nero,p,q,r,s,c-t,c+t):X(G.nero,c-t,c+t,r,s,p,q)
 for(let k=0;k<=n;k++){const p=a+(b-a)*k/n;B(Math.max(a,p-.03),Math.min(b,p+.03),y0,y1)}B(a,b,y0,y0+.06,.06);B(a,b,y1-.07,y1,.06)
 P(G.glass,pl(b-a,y1-y0),asse==='x'?(a+b)/2:c,(y0+y1)/2,asse==='x'?c:(a+b)/2,asse==='x'?0:H)
}
/** piastra piana con la trama a grandezza vera */
const piana=(x0,x1,z0,z1,per)=>{const g=pl(x1-x0,z1-z0).rotateX(-H),u=g.attributes.uv,p=g.attributes.position,X=(x0+x1)/2,Z=(z0+z1)/2;for(let k=0;k<4;k++)u.setXY(k,(p.getX(k)+X)/per,(p.getZ(k)+Z)/per);return g.translate(X,0,Z)}
/** soffitto con i vani per le velette */
function soffitto(x0,x1,z0,z1,buchi=[],per=3){
 const s=new T.Shape();s.moveTo(x0,z0);s.lineTo(x1,z0);s.lineTo(x1,z1);s.lineTo(x0,z1);s.closePath()
 for(const [a,b,c,d] of buchi){const h=new T.Path();h.moveTo(a,c);h.lineTo(a,d);h.lineTo(b,d);h.lineTo(b,c);h.closePath();s.holes.push(h)}
 const g=new T.ShapeGeometry(s),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/per,u.getY(i)/per);return g.rotateX(H)
}
/** quadri astratti: tre tele affiancate */
const tele=()=>tex(1536,512,c=>{const r=dice(61),pal=[['#d9cbb2','#2f463b','#b98a4a','#6a4a33','#efe7d8'],['#cfd3cd','#3a4a56','#c2a06a','#8d9a94','#f1ece1'],['#e2d3bd','#8a4a34','#2d2a28','#c99a5a','#f3ead9']]
 for(let n=0;n<3;n++){c.save();c.beginPath();c.rect(n*512,0,512,512);c.clip();c.translate(n*512,0);const p=pal[n];c.fillStyle=p[4];c.fillRect(0,0,512,512)
  for(let i=0;i<11;i++){c.fillStyle=p[r()*4|0];c.globalAlpha=.35+r()*.6;c.beginPath();const x=r()*512,y=r()*512,R=50+r()*150;c.ellipse(x,y,R,R*(.4+r()*.8),r()*3,0,r()<.5?PI:7);c.fill()}
  c.globalAlpha=1;for(let i=0;i<5;i++){c.strokeStyle=i%2?'#1f1d1b':p[2];c.lineWidth=2+r()*7;c.beginPath();c.moveTo(r()*512,r()*512);c.bezierCurveTo(r()*512,r()*512,r()*512,r()*512,r()*512,r()*512);c.stroke()}
  for(let i=0;i<5200;i++){c.fillStyle=r()<.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.06)';c.fillRect(r()*512,r()*512,1+r()*6,1)}c.restore()}})
/** targhette dorate: 8 per riga */
const SCRITTE=['1','2','3','4','5','6','7','8','9','10','11','12','ATTICO','CANTINE','BICICLETTE','LAVANDERIA']
const targhe=()=>tex(2048,256,c=>SCRITTE.forEach((t,i)=>{const x=i%8*256,y=(i>>3)*128,g=c.createLinearGradient(x,y,x+256,y+128);g.addColorStop(0,'#d9b678');g.addColorStop(.5,'#b48a4c');g.addColorStop(1,'#cda766');c.fillStyle=g;c.fillRect(x,y,256,128);c.strokeStyle='rgba(60,40,16,.6)';c.lineWidth=4;c.strokeRect(x+8,y+8,240,112);riga(c,t,x+128,y+68,t.length>3?38:78,'#2a1c0c',220,'center',700)}))
const cella=(g,i,n,m)=>{const u=g.attributes.uv;for(let k=0;k<u.count;k++)u.setXY(k,(i%n+u.getX(k))/n,1-((i/n|0)+1-u.getY(k))/m);return g}
/** tappeto annodato: 1 = beige sfumato, 2 = passatoia verde con la bordura */
const tappeto=tipo=>tex(tipo===2?256:1024,1024,(c,W,Q)=>{const r=dice(tipo*7);c.fillStyle=tipo===2?'#2c4238':'#b7a78e';c.fillRect(0,0,W,Q)
 if(tipo===1)for(let i=0;i<60;i++)alone(c,r()*W,r()*Q,60+r()*200,r()<.5?'rgba(238,228,208,.2)':'rgba(120,102,78,.16)')
 for(let i=0;i<46000;i++){c.fillStyle=r()<.5?'rgba(255,250,236,.1)':'rgba(40,30,20,.12)';c.fillRect(r()*W,r()*Q,1.4,3+r()*4)}
 if(tipo===2){c.strokeStyle='#c2a06a';c.lineWidth=5;for(const x of [20,34,W-20,W-34]){c.beginPath();c.moveTo(x,0);c.lineTo(x,Q);c.stroke()}}})
export function salaCasa(B){
 const {put,lit}=B,P0=(m,g,x,y,z,...q)=>put('atrio',m,g,x,Y+y,z,...q),PS=(m,g,x,y,z,...q)=>put('scale',m,g,x,Y+y,z,...q),P3=(m,g,x,y,z,...q)=>put('attico',m,g,x,Y+PIANI[3]+y,z,...q),X0=scatole(P0),XS=scatole(PS),X3=scatole(P3)
 const M=A.materiali(),S={pavimenti:[],vivi:[]},noce=foto(noceUrl),marmo=foto(marmoUrl),stucco=foto(stuccoUrl)
 M.noce=std(0xffffff,.46,0,{map:noce});M.noce.color.setRGB(.8,1.12,1.12);M.scuro=std(0x7d6a60,.5,0,{map:noce});M.scuro.color.setRGB(.3,.34,.33);M.marmo=std(0xf6f2ea,.2,0,{map:marmo});lit(M.luce,1.3,2)
 const G={noce:M.noce,scuro:M.scuro,marmo:M.marmo,trav:std(0xffffff,.6,0,{map:foto(travUrl)}),stucco:std(0xd8cab6,.86,0,{map:stucco,emissive:0xc9b79c,emissiveMap:stucco,emissiveIntensity:.16}),parete:std(0xd9ccb9,.84,0,{map:stucco}),nero:std(0x191a1c,.45,.4),ottone:std(0xc29a60,.28,.88),bianco:std(0xf3efe7,.5),acciaio:std(0xa9a296,.3,.9),glass:pane(0xc9d4d6,.06),velo:pane(0xb9c6c4,.16),
  quadro:std(0xffffff,.7,0,{map:tele()}),targa:std(0xffffff,.4,.45,{map:targhe()}),tapp:std(0xffffff,.97,0,{map:tappeto(1)}),guida:std(0xffffff,.97,0,{map:tappeto(2)}),marq:std(0x1b1a1b,.2,.05),lino:M.lino,sabbia:M.sabbia,zerbino:std(0x3a332b,.98),
  led:lit(std(0xfff4e2,.4,0,{emissive:0xffc98a}),1.15,1.7),faro:lit(std(0xffffff,.4,0,{emissive:0xffe9c8}),1.3,2),finta:lit(std(0xdfe8ea,.35,0,{emissive:0xdcecf2}),.85,.05)}
 const luci=(P,x,y,z)=>{P(G.nero,cy(.062,.062,.012,20),x,y-.005,z);P(G.faro,cy(.044,.044,.012,16),x,y-.009,z)}
 /** veletta: soffitto rialzato con la luce calda nascosta lungo il bordo */
 const veletta=(P,X,[x0,x1,z0,z1],y,alto)=>{const w=x1-x0+.5,d=z1-z0+.5
  const t=tex(512,Math.round(512*d/w),(c,W,Q)=>{const L=W*1.5/w;c.fillStyle='#000';c.fillRect(0,0,W,Q);c.globalCompositeOperation='lighter';c.fillStyle='#94795a';c.fillRect(0,0,W,Q);for(const [a,b,e,f] of [[0,0,L,0],[W,0,W-L,0],[0,0,0,L],[0,Q,0,Q-L]]){const g=c.createLinearGradient(a,b,e,f);g.addColorStop(0,'#ffcf94');g.addColorStop(.3,'#8a663f');g.addColorStop(.65,'#2c2014');g.addColorStop(1,'#000');c.fillStyle=g;c.fillRect(0,0,W,Q)}})
  P(lit(std(0xd8cab6,.86,0,{map:stucco,emissive:0xffffff,emissiveMap:t}),.62,.95),pl(w,d).rotateX(H),(x0+x1)/2,alto,(z0+z1)/2)
  for(const [a,b,c,e] of [[x0-.25,x1+.25,z0-.27,z0-.25],[x0-.25,x1+.25,z1+.25,z1+.27],[x0-.27,x0-.25,z0-.25,z1+.25],[x1+.25,x1+.27,z0-.25,z1+.25]])X(G.led,a,b,y+.06,alto,c,e)
  for(const [a,b,c,e] of [[x0-.27,x1+.27,z0-.27,z0],[x0-.27,x1+.27,z1,z1+.27],[x0-.27,x0,z0,z1],[x1,x1+.27,z0,z1]])X(G.stucco,a,b,y+.002,y+.05,c,e,[3,3])
  for(const [a,b,c,e] of [[x0-.02,x1+.02,z0-.03,z0],[x0-.02,x1+.02,z1,z1+.03],[x0-.03,x0,z0,z1],[x1,x1+.03,z0,z1]])X(G.bianco,a,b,y-.02,y+.11,c,e)}
 const floor=(L,m,y,per,zona,dentro)=>{const g=mergeGeometries(L.map(q=>piana(...q,per)));g.translate(0,Y+y+.004,0);const o=new T.Mesh(g,m);o.userData.zona=zona;if(dentro)Object.assign(o.userData,{dentro:1,quota:Y+y});S.pavimenti.push(o)}
 const quadro=(P,w,h,n)=>{P(G.ottone,rb(w+.06,h+.06,.04,.008),0,0,.02);P(G.quadro,cella(pl(w,h),n,3,1),0,0,.043)}
 const applique=(P,h=1.75)=>{P(G.ottone,rb(.07,.34,.03,.008),0,h,.015);P(G.ottone,cy(.012,.012,.42,10),0,h,.075);for(const s of [-1,1])P(M.luce,cy(.036,.036,.15,18),0,h+s*.13,.075)}
 const porta=(P,n,stuoia=1)=>{const w=.94,h=2.2;for(const s of [-1,1])P(G.scuro,bx(.1,h+.1,.09),s*(w/2+.05),(h+.1)/2,.02);P(G.scuro,bx(w+.2,.1,.09),0,h+.05,.02);P(G.noce,bx(w,h,.05),0,h/2,.005);for(const y of [.52,1.12,1.72])P(G.ottone,bx(w-.1,.008,.006),0,y,.033)
  P(G.ottone,rb(.045,.2,.012,.005),w/2-.08,1.04,.036);P(G.ottone,cy(.011,.011,.13,10),w/2-.135,1.06,.07,0,0,H);P(G.ottone,cy(.013,.013,.02,14),0,1.5,.034,0,H);P(G.targa,cella(pl(n>11?.32:.15,n>11?.16:.09),n,8,2),0,1.66,.033);if(stuoia)P(G.zerbino,rb(.8,.018,.5,.008),0,.012,.42)}
 const ascensore=(P,n)=>{P(G.ottone,bx(1.5,2.5,.05),0,1.25,.01);P(G.nero,bx(1.14,2.22,.03),0,1.11,.03);for(const s of [-1,1]){P(G.acciaio,bx(.545,2.18,.02),s*.277,1.1,.05);for(const q of [-.16,0,.16])P(G.ottone,bx(.006,2.1,.004),s*.277+q,1.1,.062)}P(G.nero,rb(.34,.13,.03,.01),0,2.37,.04)
  const t=tex(128,64,c=>{c.fillStyle='#0b0704';c.fillRect(0,0,128,64);riga(c,(n||'T')+(n<3?' ▲':' ▼'),64,34,44,'#ff9a3c',110,'center',700)});P(lit(std(0x000000,.4,0,{emissive:0xffffff,emissiveMap:t}),1.1,1.3),pl(.24,.1),0,2.37,.058)
  P(G.ottone,rb(.09,.26,.02,.006),.92,1.15,.01);for(const y of [1.2,1.1])P(G.faro,cy(.018,.018,.012,16),.92,y,.022,0,H)}
 // ================= SALA COMUNE =================
 {const a=ATRIO.x,h=3.75,zf=ATRIO.fondo,c=CORR.x,LS=[-5.6,5.6,-1.4,4.4]
  floor([[-a,a,zf,FR],[-c,c,CORR.fondo,zf],[GIRO.x0,GIRO.x1,SC.z1,CORR.fondo]],polished(std(0xe9e4da,.22,0,{map:marmo}),.42),0,2.8,'atrio',1)
  for(const [x0,x1,z0,z1] of [[-a+.5,a-.5,zf+.5,zf+.58],[-a+.5,a-.5,FR-.7,FR-.62],[-a+.5,-a+.58,zf+.5,FR-.62],[a-.58,a-.5,zf+.5,FR-.62]])X0(G.marq,x0,x1,.003,.007,z0,z1)
  P0(G.stucco,soffitto(-a,a,zf,FR,[LS]),0,h,0);veletta(P0,X0,LS,h,h+.3);X0(G.nero,-a,a,h+.36,h+.44,zf,FR)
  // fianchi: travertino a doghe e noce; fondo con il passaggio incorniciato d'ottone
  for(const s of [-1,1]){const W=(m,z0,z1,y0,y1,t,per)=>X0(m,s<0?-a-.2:a-t,s<0?-a+t:a+.2,y0,y1,z0,z1,per);W(G.trav,zf,FR,0,h,.02,[2.6,2.6]);W(G.noce,-1.5,2.5,0,h,.06,[1.3,2.6]);W(G.ottone,-1.54,-1.5,0,h,.075);W(G.ottone,2.5,2.54,0,h,.075);for(let z=3;z<5.6;z+=.14)W(G.trav,z,z+.07,0,h,.06,[2.6,2.6])}
  muro(X0,G.trav,'x',-a,a,0,h,zf-.2,zf,[[-c,c,0,2.75]]);X0(G.noce,-a+.02,-c-.4,0,h,zf,zf+.05,[1.3,2.6]);X0(G.noce,c+.4,a-.02,0,h,zf,zf+.05,[1.3,2.6]);for(const s of [-1,1])X0(G.ottone,s*c-.03,s*c+.03,0,2.78,zf-.22,zf+.07);X0(G.ottone,-c-.03,c+.03,2.74,2.8,zf-.22,zf+.07)
  // banco del portiere, parete con mensole e nome della residenza
  {const P=qui(P0,6.35,0,.5,-H);P(G.scuro,bx(3.1,1,.5),0,.52,-.08);for(let k=-19;k<=19;k++)P(G.noce,bx(.045,.9,.04),k*.078,.55,.19);P(G.ottone,bx(3.12,.05,.56),0,.03,-.06);P(G.marmo,rb(3.36,.06,.78,.015),0,1.07,-.04);P(G.led,bx(3,.012,.02),0,1.03,.24);for(const s of [-1,1])P(G.marmo,bx(.09,1.04,.7),s*1.62,.52,-.06);P(G.marmo,rb(3.1,.035,.6,.01),0,.76,-.5)
   P(G.nero,rb(.56,.34,.025,.008),-.35,1.24,-.3,0,-.1);P(G.acciaio,cy(.02,.02,.14,12),-.35,1.13,-.3);P(G.acciaio,rb(.22,.012,.16,.005),-.35,1.105,-.3);P(G.nero,rb(.4,.02,.14,.006),-.35,.787,-.62)
   P(G.ottone,cy(.07,.09,.03,24),1.2,1.115,.02);P(G.ottone,cy(.008,.008,.34,10),1.2,1.28,.02);P(M.luce,cy(.07,.13,.17,28),1.2,1.5,.02);P(G.ottone,new T.SphereGeometry(.045,20,10,0,7,0,H),.45,1.1,.08);P(G.bianco,rb(.3,.02,.22,.004),.1,1.11,-.05,.2)}
  {const P=qui(P0,a-.06,0,.5,-H);P(G.scuro,bx(3.4,2.5,.06),0,1.55,.02);const r=dice(5),mm=[cotto,G.sabbia,G.bianco,G.trav,G.marq];for(let j=0;j<4;j++){P(G.ottone,bx(3.3,.02,.3),0,.55+j*.5,.18);P(G.led,bx(3.2,.008,.012),0,.54+j*.5,.06);for(let x=-1.5;x<1.35;){const w=.16+r()*.3,q=.12+r()*.24;if(r()<.72)P(mm[r()*5|0],rb(w,q,.2,.01),x+w/2,.565+j*.5+q/2,.17);x+=w+.06+r()*.2}}
   const t=tex(1024,128,c=>riga(c,'RESIDENZA  MIRAMARE',512,68,80,'#fff',980,'center',600));P(std(0xc29a60,.3,.85,{map:t,alphaTest:.4,emissive:0xffc98a,emissiveMap:t,emissiveIntensity:.35}),pl(3.2,.4),0,3.1,.07)}
  // cassette della posta
  {const P=qui(P0,3.9,0,zf+.05);P(G.scuro,rb(3.1,1.35,.24,.012),0,1.35,.12);for(let j=0;j<3;j++)for(let i=0;i<5;i++){const n=j*5+i,x=(i-2)*.595,y=1.76-j*.42;P(G.ottone,rb(.56,.39,.02,.006),x,y,.25);P(G.nero,bx(.36,.022,.008),x,y+.1,.262);P(G.nero,cy(.012,.012,.012,12),x+.2,y-.06,.262,0,H);if(n<13)P(G.targa,cella(pl(.13,.075),n,8,2),x-.12,y-.06,.262)}P(G.led,bx(3,.01,.02),0,.665,.22)}
  // salottino
  X0(G.tapp,-7.9,-2.9,.004,.02,-1.9,3.6);monta(qui(P0,-5.4,0,-1.35),M,A.divanoverde);monta(qui(P0,-5.4,0,3,PI),M,A.divanoscuro);monta(qui(P0,-5.4,.02,.85),M,A.tavolino);for(const [x,z,r] of [[-7.7,5.2,.4],[7.7,5.2,2],[-7.7,-2.35,1]])monta(qui(P0,x,0,z,r),M,A.pianta);quadro(qui(P0,-a+.06,1.95,.5,H),2.1,1.5,0)
  // anelli luminosi sospesi
  for(const [r,y] of [[1.35,2.85],[.85,2.5]]){P0(G.ottone,new T.TorusGeometry(r,.035,10,90).rotateX(H),0,y,1.5);P0(G.led,new T.TorusGeometry(r,.024,8,90).rotateX(H),0,y-.024,1.5);for(let k=0;k<3;k++)P0(G.nero,cy(.004,.004,h+.3-y,6),r*Math.sin(k*2.094),(h+.3+y)/2,1.5+r*Math.cos(k*2.094))}
  for(const x of [-7.2,7.2])for(const z of [-2,0,2,4.6])luci(P0,x,h,z);for(const x of [-3.6,0,3.6])for(const z of [-2.3,5.2])luci(P0,x,h,z)
  // corridoio: zoccolatura di noce, applique, cantine e biciclette, quadri, passatoia
  const hc=2.9;X0(G.stucco,-c,c,hc,hc+.1,CORR.fondo,zf-.2,[3,3])
  for(const s of [-1,1]){const W=(m,y0,y1,t,per)=>X0(m,s<0?-c-.2:c-t,s<0?-c+t:c+.2,y0,y1,CORR.fondo,zf-.2,per);W(G.parete,1.12,hc,0,[2.6,2.6]);W(G.noce,0,1.1,.03,[1.3,2.6]);W(G.ottone,1.1,1.125,.045);W(G.led,hc-.05,hc-.03,.03);porta(qui(P0,s*(c-.03),0,-6.4,-s*H),s<0?13:14,0);quadro(qui(P0,s*c,1.85,-4.3,-s*H),.9,.7,s<0?1:2);for(const z of [-5.3,-7.5])applique(qui(P0,s*c,0,z,-s*H))}
  X0(G.guida,-.75,.75,.004,.016,CORR.fondo+.2,zf-.4);for(const z of [-4,-5.6,-7.2])luci(P0,0,hc,z)
  // disimpegno con ascensore, scale, elenco dei piani
  X0(G.stucco,GIRO.x0,GIRO.x1,3.3,3.4,SC.z1,CORR.fondo,[3,3]);muro(X0,G.parete,'x',GIRO.x0-.2,GIRO.x1+.2,0,3.75,CORR.fondo,CORR.fondo+.2,[[-c,c,0,2.75]]);X0(G.parete,GIRO.x0-.2,GIRO.x0,0,3.75,SC.z1-.2,CORR.fondo,[2.6,2.6]);X0(G.parete,GIRO.x1,GIRO.x1+.2,0,3.75,SC.z1-.2,CORR.fondo,[2.6,2.6])
  quadro(qui(P0,GIRO.x0,1.8,-9.2,H),1.2,1,1);applique(qui(P0,GIRO.x1,0,-9.2,-H));for(const x of [-.9,.9,3.2])luci(P0,x,3.3,-9.2)
  {const t=tex(512,640,(c,W,Q)=>{c.fillStyle='#1b1a19';c.fillRect(0,0,W,Q);c.strokeStyle='#c2a06a';c.lineWidth=6;c.strokeRect(16,16,W-32,Q-32);riga(c,'PIANI',W/2,80,54,'#d9b678',400,'center',700);[['3','Attico · Casa tua'],['2','Interni 7 – 12'],['1','Interni 1 – 6'],['T','Portineria · Posta']].forEach(([a,b],i)=>{riga(c,a,70,190+i*110,64,'#d9b678',80,'left',800);riga(c,b,150,190+i*110,34,'#f3ebde',330,'left',600)})});P0(std(0xffffff,.5,.1,{map:t}),pl(.62,.78),2.42,1.75,CORR.fondo-.004,PI)}
  X0(G.parete,SC.x0-.15,-.1,0,3.3,SC.z1-.1,SC.z1,[2.6,2.6]);porta(qui(P0,-.95,0,SC.z1),15,0)
 }
 // ================= SCALE, ASCENSORE, PIANI DEI VICINI =================
 {const S0=SC,run=S0.z1-S0.mezzo,alti=TETTO-.3
  floor([[S0.x0-.1,S0.x1+.1,FO,S0.z1]],std(0xe9e4da,.25,0,{map:marmo}),0,2.8,'scale')
  XS(G.parete,GIRO.x0-.2,S0.x0-.04,0,alti,FO+.1,S0.z1,[2.6,2.6]);XS(G.parete,S0.x1+.04,S0.x1+.25,0,alti,FO+.1,S0.z1,[2.6,2.6]);XS(G.parete,S0.x0-.1,S0.x1+.1,0,alti,FO+.02,S0.z0,[2.6,2.6]);XS(G.stucco,S0.x0-.1,S0.x1+.1,alti-.6,alti-.5,FO,S0.z1,[3,3])
  for(let n=0;n<4;n++){XS(G.parete,S0.x1+.05,GIRO.x1+.2,PIANI[n],(PIANI[n+1]??TETTO)-.4,S0.z1-.2,S0.z1,[2.6,2.6]);ascensore(qui(PS,ASC.porta,PIANI[n],S0.z1),n)}
  for(let n=0;n<3;n++){const p=PIANI[n],r=(PIANI[n+1]-p)/2,mz=p+r,N=Math.round(r/.165),h=r/N,t=run/N,th=Math.atan2(r,run),L=Math.hypot(r,run),w=S0.x1-S0.anima
   for(const s of [1,-1]){const xc=s*(S0.x1+S0.anima)/2,y0=s>0?p:mz
    for(let j=0;j<N;j++){const zc=s>0?S0.z1-(j+.5)*t:S0.mezzo+(j+.5)*t,y=y0+(j+1)*h;PS(G.marmo,rb(w-.02,.036,t+.03,.01),xc,y-.018,zc+s*.012);PS(G.trav,bx(w-.05,h,.03),xc,y-h/2-.02,zc+s*(t/2-.01));if(j%2===0)PS(G.led,bx(.012,.012,.16),s*(S0.x1+.03),y+.14,zc)}
    PS(G.stucco,bx(w-.03,.14,L+.05),xc,y0+r/2-.16,(S0.z1+S0.mezzo)/2,0,s*th)
    // ringhiera di vetro col corrimano d'ottone
    const X=s*S0.anima,za=s>0?S0.z1:S0.mezzo,zb=s>0?S0.mezzo:S0.z1;PS(G.velo,fence([[X,za],[X,zb]],u=>y0+.1+u*r,u=>y0+.96+u*r),0,0,0);condotto(PS,G.ottone,[X,y0+1,za],[X,y0+1+r,zb],.024);condotto(PS,G.ottone,[X,y0+.12,za],[X,y0+.12+r,zb],.014);for(const u of [0,.5,1])PS(G.ottone,cy(.014,.014,.94,10),X,y0+.53+u*r,za+(zb-za)*u)}
   XS(G.marmo,S0.x0-.02,S0.x1+.02,mz-.05,mz,S0.z0,S0.mezzo+.02);XS(G.stucco,S0.x0-.02,S0.x1+.02,mz-.24,mz-.05,S0.z0,S0.mezzo,[3,3]);condotto(PS,G.ottone,[-S0.anima,mz+1,S0.mezzo],[S0.anima,mz+1,S0.mezzo],.024)
   XS(G.finta,-.85,.85,mz+.95,mz+2.35,S0.z0,S0.z0+.02);for(const [a,b,c,d] of [[-.92,.92,.88,.95],[-.92,.92,2.35,2.42],[-.92,-.85,.88,2.42],[.85,.92,.88,2.42],[-.02,.02,.95,2.35]])XS(G.nero,a,b,mz+c,mz+d,S0.z0,S0.z0+.06);applique(qui(PS,S0.x0-.04,mz,-15.1,H));applique(qui(PS,S0.x1+.04,mz,-15.1,-H))
   XS(G.marmo,S0.x0-.02,S0.x1+.02,PIANI[n+1]-.4,PIANI[n+1]-.002,S0.z1-.02,S0.z1+.02)}
  // parapetto in cima alle scale, dove non si sale più
  {const y=PIANI[3];PS(G.velo,pl(S0.x1-.15,.86),(S0.x1+.15)/2,y+.53,S0.z1);condotto(PS,G.ottone,[.15,y+1,S0.z1],[S0.x1,y+1,S0.z1],.024);for(const x of [.15,.95,S0.x1-.04])PS(G.ottone,cy(.014,.014,1,10),x,y+.5,S0.z1)}
  for(const n of [1,2]){const y=PIANI[n],h=PIANI[n+1]-y-.45,z0=S0.z1,z1=CORR.fondo,P=(m,g,x,v,z,...q)=>PS(m,g,x,y+v,z,...q),X=scatole(P)
   floor([[-12.1,12.1,z0,z1]],std(0xffffff,.36,0,{map:foto(spinaUrl)}),y,1.7,'scale');X(G.stucco,-12.2,12.2,h,h+.1,z0,z1,[3,3])
   X(G.parete,-12.2,12.2,0,h,z1,z1+.15,[2.6,2.6]);X(G.parete,-12.2,GIRO.x0,0,h,z0-.15,z0,[2.6,2.6]);X(G.parete,GIRO.x1,12.2,0,h,z0-.15,z0,[2.6,2.6])
   for(const s of [-1,1]){X(G.parete,s*12.2-.1,s*12.2+.1,0,h,z0,z1,[2.6,2.6]);X(G.finta,s*12.09-.01,s*12.09+.01,.9,2.3,-9.8,-8.6);for(const [a,b,c,d] of [[-9.86,-8.54,.84,.9],[-9.86,-8.54,2.3,2.36],[-9.86,-9.8,.84,2.36],[-8.6,-8.54,.84,2.36],[-9.22,-9.18,.9,2.3]])X(G.nero,s*12.08-.03,s*12.08+.03,c,d,a,b);monta(qui(P,s*11.6,0,-8.5,s),M,A.pianta)}
   for(const [a,b,z,s] of [[-12.1,12.1,z1,-1],[-12.1,GIRO.x0,z0,1],[GIRO.x1,12.1,z0,1]]){X(G.noce,a,b,0,1,Math.min(z,z+s*.02),Math.max(z,z+s*.02),[1.3,2.6]);X(G.ottone,a,b,1,1.02,Math.min(z,z+s*.03),Math.max(z,z+s*.03))}
   X(G.guida,-11,11,.004,.014,-9.85,-8.6);let k=(n-1)*6;for(const x of [-9.2,-3.6,3.6,9.2]){porta(qui(P,x,0,z1-.02,PI),k++);applique(qui(P,x+1.2,0,z1,PI))}for(const x of [-7,8.4]){porta(qui(P,x,0,z0+.02,0),k++);applique(qui(P,x+1.2,0,z0,0))}
   quadro(qui(P,0,1.7,z1,PI),1.5,1.1,n);for(let x=-10.5;x<11;x+=2.1)luci(P,x,h,-9.2)}
 }
 // ================= ATTICO =================
 {const V=VARCHI,L=SAL,z1=CORR.fondo,W=LX-.3,g=-GIU,h=ALTO
  // pianerottolo
  floor([[GIRO.x0,GIRO.x1,SC.z1,z1]],std(0xe9e4da,.25,0,{map:marmo}),PIANI[3],2.8,'attico');X3(G.stucco,GIRO.x0,GIRO.x1,h,h+.1,SC.z1,z1,[3,3]);for(const x of [-.9,.9,3.2])luci(P3,x,h,-9.2)
  for(const [x,a] of [[GIRO.x0,H],[GIRO.x1,-H]]){X3(G.parete,x<0?x-.2:x,x<0?x:x+.2,0,h,SC.z1,z1,[2.6,2.6]);applique(qui(P3,x,0,-9.2,a))}
  X3(G.noce,GIRO.x0,V.casa[0]-.1,0,h,z1-.14,z1-.1,[1.3,2.6]);X3(G.noce,V.casa[1]+.1,GIRO.x1,0,h,z1-.14,z1-.1,[1.3,2.6]);X3(G.noce,V.casa[0]-.1,V.casa[1]+.1,2.42,h,z1-.14,z1-.1,[1.3,2.6]);P3(G.targa,cella(pl(.3,.15),12,8,2),1.05,1.6,z1-.145,PI);P3(G.zerbino,rb(1.1,.018,.6,.008),0,.012,z1-.6);monta(qui(P3,-1.55,0,-8.6,1),M,A.pianta)
  // parquet a spina: piano alto lucido, salotto ribassato, gradini di legno col fianco chiaro
  const spina=std(0xffffff,.34,0,{map:foto(spinaUrl)}),lucido=std(0xffffff,.34,0,{map:foto(spinaUrl)});for(const m of [spina,lucido])m.color.setRGB(1.12,1.3,1.22);floor([[-W,L.x0,z1,VETRI],[L.x0,W,z1,L.z0],[L.x0,W,L.z1,VETRI]],polished(lucido,.16),PIANI[3],1.7,'attico',1);floor([[L.x0+L.g,W,L.z0,L.z1-L.g]],spina,PIANI[3]+g,1.7,'attico')
  X3(G.noce,L.x0,L.x0+L.g+.03,-.21,-.18,L.z0,L.z1,[1.3,2.6]);X3(G.noce,L.x0,W,-.21,-.18,L.z1-L.g-.03,L.z1,[2.6,1.3]);X3(G.noce,L.x0-.12,L.x0+.03,-.03,.006,L.z0-.12,L.z1+.12,[1.3,2.6]);X3(G.noce,L.x0-.12,W,-.03,.006,L.z1-.03,L.z1+.12,[2.6,1.3]);X3(G.noce,L.x0-.12,W,-.03,.006,L.z0-.12,L.z0+.03,[2.6,1.3])
  for(const [a,b,q] of [[-.18,-.03,0],[g,-.21,L.g]]){X3(G.parete,L.x0+q-.01,L.x0+q,a,b,L.z0,L.z1);X3(G.parete,L.x0,W,a,b,L.z1-q,L.z1-q+.01);}X3(G.parete,L.x0,W,g,-.03,L.z0-.01,L.z0)
  // muri interni
  muro(X3,G.parete,'x',-W,W,0,h,z1-.1,z1+.12,[[...V.cabina,0,2.35],[...V.casa,0,2.4],[...V.camera,0,2.35]]);for(const [a,b] of [V.cabina,V.casa,V.camera]){for(const x of [a,b])X3(G.scuro,x-.035,x+.035,0,2.4,z1-.13,z1+.15);X3(G.scuro,a-.035,b+.035,2.35,2.42,z1-.13,z1+.15)}
  for(const [a,b] of [[-W,V.cabina[0]],[V.cabina[1],V.casa[0]],[V.casa[1],V.camera[0]],[V.camera[1],W]]){X3(G.bianco,a+.04,b-.04,0,.12,z1+.12,z1+.14);if(a<-3||a>5)X3(G.bianco,a+.04,b-.04,0,.12,z1-.12,z1-.1)}
  muro(X3,G.parete,'z',FO+.2,z1,0,h,-8.6,-8.4,[[...V.bagno,0,2.35]]);X3(G.parete,GIRO.x0-.3,GIRO.x0,0,h,FO+.2,SC.z1,[2.6,2.6]);X3(G.parete,GIRO.x1,GIRO.x1+.2,0,h,FO+.2,SC.z1,[2.6,2.6])
  muro(X3,G.parete,'z',FO,VETRI,0,h,W,W+.1,LUMI.destra);muro(X3,G.parete,'z',FO,VETRI,0,h,-W-.1,-W,LUMI.sinistra);muro(X3,G.parete,'x',-W,W,0,h,FO+.1,FO+.2,[...LUMI.dietro,[GIRO.x0,GIRO.x1,0,h]])
  // vetrata sulla terrazza, aperta in mezzo, e finestre
  X3(G.parete,-W,W,2.98,h,VETRI-.12,VETRI+.12,[2.6,2.6]);infisso(X3,P3,G,'x',-W,V.terrazza[0]-.02,.02,2.98,VETRI,8);infisso(X3,P3,G,'x',V.terrazza[1]+.02,W,.02,2.98,VETRI,8);for(const x of V.terrazza)X3(G.nero,x-.05,x+.05,0,2.98,VETRI-.07,VETRI+.07);X3(G.nero,V.terrazza[0],V.terrazza[1],2.9,2.98,VETRI-.07,VETRI+.07)
  for(const [a,b,c,d] of LUMI.destra)infisso(X3,P3,G,'z',a,b,c,d,W+.05,b-a>1.6?2:1);for(const [a,b,c,d] of LUMI.sinistra)infisso(X3,P3,G,'z',a,b,c,d,-W-.05,3);for(const [a,b,c,d] of LUMI.dietro)infisso(X3,P3,G,'x',a,b,c,d,FO+.15,b-a>4?6:2)
  // soffitto stuccato con le due velette
  const LT=[4.7,13.6,-5.2,.7],DT=[-10.2,-3.2,-3.4,1];P3(G.stucco,soffitto(-W,W,z1,VETRI,[LT,DT]),0,h,0);veletta(P3,X3,LT,h,VASO);veletta(P3,X3,DT,h,VASO);X3(G.nero,-W,W,VASO+.03,VASO+.08,z1,VETRI);for(const [a,b] of [[-W,-8.6],[-8.4,GIRO.x0],[GIRO.x1+.2,W]])P3(G.stucco,soffitto(a,b,FO+.2,z1-.1),0,h,0)
  for(const x of [-13.6,-11.6,-1.8,.4,2.6])for(const z of [-7,-4.6,-2.2,.2])luci(P3,x,h,z);for(const x of [5.4,7.6,9.8,12]){luci(P3,x,h,-6.6);luci(P3,x,h,1.4)}for(const x of [7.4,10.4,13.4])for(const z of [-10,-13.6])luci(P3,x,h,z);for(const x of [-13,-10,-7,-4])for(const z of [-10,-12.8])luci(P3,x,h,z)
  // salotto: divani, tavolo di marmo, tavolino nero, televisore, camino
  const R=ARREDI,at=(k,y=0)=>qui(P3,R[k][0],y,R[k][1],R[k][2]||0)
  X3(G.tapp,5,13.4,g+.003,g+.022,-4.7,.3);monta(at('verde',g+.02),M,A.divanoverde);monta(at('scuro',g+.02),M,A.divanoscuro)
  {const P=at('tavolino',g+.02);P(G.marmo,rb(1.72,.075,1.12,.03),0,.4,0);for(const s of [-1,1]){P(G.ottone,cy(.27,.27,.36,40),s*.45,.18,0);P(G.scuro,cy(.275,.275,.05,40),s*.45,.03,0)}for(const [x,z,y,w,m] of [[-.5,.25,0,.3,G.marq],[-.49,.26,.03,.27,G.bianco],[.38,-.05,0,.34,G.sabbia],[.38,-.06,.035,.3,G.marq],[.05,.32,0,.26,G.bianco]])P(m,rb(w,.03,w*.72,.004),x,.455+y,z,.2+x)
   P(G.trav,new T.LatheGeometry(V2([[0,0],[.06,0],[.1,.08],[.09,.17],[.035,.24],[.045,.29]]),32),-.12,.44,-.12);const r=dice(8);for(let k=0;k<26;k++){const a=r()*6.28,t=(.12+r()*.3)*.55,y=.98+r()*.18;condotto(P,M.ramo,[-.12,.7,-.12],[-.12+Math.sin(a)*t,y,-.12+Math.cos(a)*t],.003);P(M.sabbia,new T.SphereGeometry(.018+r()*.016,8,6),-.12+Math.sin(a)*t,y,-.12+Math.cos(a)*t)}for(let k=0;k<3;k++)P(G.ottone,new T.TorusGeometry(.07,.008,8,36),.38,.59,-.06,k*1.05,k*.6)}
  {const P=at('tondo',g);P(G.marq,cy(.13,.2,.1,32),0,.05,0);P(G.marq,cy(.075,.13,.34,32),0,.27,0);P(G.ottone,cy(.05,.05,.05,24),0,.465,0);P(G.marq,cy(.25,.25,.03,48),0,.505,0);P(G.sabbia,rb(.22,.03,.16,.004),0,.535,0,.4);P(G.ottone,new T.SphereGeometry(.05,20,14),.02,.6,0)}
  monta(at('tv'),M,A.paretetv)
  {const c=S.canale=document.createElement('canvas');c.width=640;c.height=360;S.imma=new T.CanvasTexture(c);S.imma.colorSpace=T.SRGBColorSpace;const [x,z,a]=R.tv;S.tv=new T.Mesh(pl(1.94,1.09),new T.MeshBasicMaterial({map:S.imma,toneMapped:false,color:0xd8d8d8}));S.tv.position.set(x+Math.sin(a)*.084,Y+PIANI[3]+1.04,z+Math.cos(a)*.084);S.tv.rotation.y=a}
  {const [cx,cz,ca]=R.camino,P=qui(P3,cx,g+.12,cz,ca),f=A.camino(P,M).fiamma;P(G.scuro,bx(6,.24,.3),0,-.12,-.06);for(const s of [-1,1])P(G.noce,bx(1.2,.36,.19),s*2.4,3.16,-.005);P(G.trav,bx(3.6,.36,.33),0,3.16,.085);for(const [x,k,m] of [[-2.3,.42,G.ottone],[2.1,.3,G.marq],[2.35,.46,G.scuro]])P(m,new T.LatheGeometry(V2([[0,0],[.07,0],[.12,.3*k],[.1,.55*k],[.03,.8*k],[.035,k]]),30),x,.345,.2)
   for(let n=0;n<3;n++){const q=yard();f.pieces.forEach((p,i)=>{if((i>>1)%3===n)q.put('f',...p)});const o=new T.Group();for(const [,m] of q.close()){m.castShadow=false;o.add(m)}const s=Math.sin(ca),c=Math.cos(ca),[u,v,w]=f.pivot;o.position.set(cx+u*c+w*s,Y+PIANI[3]+g+.12+v,cz-u*s+w*c);o.rotation.y=ca;S.vivi.push(o)}}
  // pranzo, cucina, isola
  X3(G.tapp,-9.2,-4,.003,.018,-2.8,.6);{const P=at('pranzo',.015);monta(P,M,A.pranzo);P(G.ottone,bx(1.06,.02,.13),0,VASO-.03,0);for(const s of [-1,1])P(M.bronzo,cy(.005,.005,VASO-2.99,8),s*.46,(VASO+2.96)/2,0)}
  monta(at('cucina'),M,A.cucina)
  {const P=at('cucina');P(G.noce,bx(3.99,.12,.56),0,3.04,0);P(G.noce,bx(.66,3.1,.6),2.34,1.55,0);P(G.scuro,bx(.9,3.1,.3),-2.46,1.55,-.15);P(G.noce,bx(.9,.8,.56),-2.46,.4,0);P(G.noce,bx(.9,.5,.56),-2.46,2.85,0)
   for(let k=0;k<4;k++){P(G.ottone,bx(.84,.012,.24),-2.46,.95+k*.42,.12);P(G.led,bx(.8,.008,.012),-2.46,.94+k*.42,.01);for(let j=0;j<5;j++)P(k%2?G.velo:[G.trav,G.bianco,G.marq][j%3],cy(.03+k%2*.008,.026,.12+j%2*.05,14),-2.78+j*.16,1.02+k*.42,.13)}P(G.velo,pl(.88,1.75),-2.46,1.72,.27);for(const s of [-1,1])P(G.ottone,bx(.02,1.8,.02),-2.46+s*.44,1.72,.27)
   // macchina del caffè, tagliere, bottiglie
   P(G.nero,rb(.26,.34,.3,.03),.85,1.09,.02);P(G.acciaio,cy(.03,.03,.05,16),.85,1.02,.19);P(G.bianco,cy(.035,.026,.06,16),.85,.95,.2);P(G.noce,rb(.3,.42,.025,.01),.45,1.13,-.1,0,-.12);[-.75,-.86,-.99].forEach((x,i)=>P([G.marq,M.verde,G.scuro][i],cy(.03,.034,.28,16),x,1.06,-.06))}
  monta(at('isola'),M,A.isola);{const P=at('isola');P(G.ottone,cy(.2,.12,.06,32),-.6,.95,.1);for(let k=0;k<5;k++)P([cotto,M.chiara,G.sabbia][k%3],new T.SphereGeometry(.045,16,12),-.6+.09*Math.sin(k*1.3),1,.1+.09*Math.cos(k*1.3));P(G.marq,cy(.035,.04,.26,18),-1.05,1.04,-.1);P(G.noce,rb(.5,.025,.3,.008),-.05,.925,.15,.1)}
  for(const z of SGABELLI)monta(qui(P3,-10.12,0,z,-H),M,A.sgabello);monta(qui(P3,R.isola[0],h-2.99,R.isola[1],H),M,A.globi)
  // muri del soggiorno: quadri, pannello di controllo, lampada a tre globi, piante, tende
  quadro(qui(P3,-8,1.75,z1+.12),2.6,1.5,1);quadro(qui(P3,2.9,1.75,z1+.12),1.7,1.2,2)
  {const t=tex(256,180,(c,w,q)=>{c.fillStyle='#11181c';c.fillRect(0,0,w,q);riga(c,'21,5°',26,60,50,'#f1ece1',140,'left',700);riga(c,'Luci  ·  Tende  ·  Clima',26,130,22,'#c2a06a',210,'left',600);c.fillStyle='#5fb0a0';c.fillRect(170,34,56,46)});P3(G.nero,rb(.3,.22,.02,.006),1.15,1.5,z1+.13);P3(std(0,.3,0,{emissive:0xffffff,emissiveMap:t,emissiveIntensity:.9}),pl(.26,.18),1.15,1.5,z1+.142);for(const x of [1.1,1.22])P3(G.bianco,rb(.08,.12,.012,.004),x,1.18,z1+.126)}
  {const P=qui(P3,-2.2,0,1.35);P(G.ottone,cy(.15,.15,.3,30),0,.15,0);P(G.ottone,cy(.012,.012,1.6,10),0,1,0);for(const [x,y,z] of [[.1,1.32,.05],[-.1,1.58,-.04],[.04,1.84,.02]]){P(G.ottone,cy(.007,.007,.12,8),x/2,y,z/2,0,0,H);P(M.luce,new T.SphereGeometry(.1,26,18),x,y,z)}}
  for(const [x,z,a] of [[14.05,1.5,.3],[2.4,1.45,2],[-13.95,1.35,1.2],[14.05,-7.4,3]])monta(qui(P3,x,0,z,a),M,A.pianta)
  for(const [x,w] of [[-14.1,1.1],[-7.9,.9],[-1.75,.9],[1.75,.9],[8.05,.9],[13.5,1.1]])monta(qui(P3,x,h-3,VETRI-.32,0),M,A.tenda,w);monta(qui(P3,W-.17,h-3,-5.75,-H),M,A.tenda,.7)
  // camera da letto
  floor([[GIRO.x1+.2,W,FO+.2,z1-.1],[-8.4,GIRO.x0,FO+.2,z1-.1]],spina,PIANI[3],1.7,'attico');X3(G.tapp,7.2,13.6,.003,.02,-13.2,-8.6);monta(at('letto',.01),M,A.letto);X3(G.scuro,7.4,13.4,1.3,h,z1-.14,z1-.1);for(let x=7.45;x<13.4;x+=.11)X3(G.noce,x,x+.055,1.3,h,z1-.19,z1-.14,[1.3,2.6]);X3(G.led,7.4,13.4,1.29,1.3,z1-.19,z1-.14);monta(at('consolle'),M,A.consolle)
  for(const [x,w] of [[6.1,1.2],[13.5,1.2]])monta(qui(P3,x,h-3,FO+.5,PI),M,A.tenda,w);quadro(qui(P3,W,1.7,-11.8,-H),1.6,1.1,0);{const P=qui(P3,14.3,0,-8.7,PI);P(G.noce,rb(.7,.5,.5,.02),0,.25,0);P(G.trav,cy(.09,.07,.3,24),0,.65,0)}
  // cabina armadio
  for(const x of [-6.9,-3.9])monta(qui(P3,x,0,FO+.62),M,A.armadio);X3(G.tapp,-7.2,-3.6,.003,.018,-13.4,-10.8);{const P=qui(P3,-5.4,0,-12.2);P(G.sabbia,rb(1.2,.34,.75,.08),0,.3,0);P(G.scuro,bx(1.05,.1,.62),0,.08,0);P(G.lino,rb(.5,.04,.36,.015),.2,.49,.05,.2)}
  {const P=qui(P3,GIRO.x0-.3,0,-12.2,-H);P(G.ottone,rb(1.3,2.3,.04,.01),0,1.25,.02);P(M.specchio,pl(1.22,2.22),0,1.25,.045);for(const s of [-1,1])P(G.led,bx(.02,2.2,.01),s*.6,1.25,.05)}
  // bagno: travertino, vasca davanti alla finestra, mobile con due lavabi, doccia, sanitari
  floor([[-W,-8.6,FO+.2,z1-.1]],std(0xf4ead9,.3,0,{map:G.trav.map}),PIANI[3],2,'attico');X3(G.trav,-W,-W+.015,0,h,FO+.2,z1-.1,[2.6,2.6]);X3(G.trav,-8.615,-8.6,0,h,FO+.2,V.bagno[0]-.05,[2.6,2.6]);muro(X3,G.trav,'x',-W,-8.6,0,h,FO+.2,FO+.215,LUMI.dietro.slice(0,1));monta(at('vasca',.01),M,A.vasca)
  {const P=qui(P3,-12.95,0,z1-.1,PI);P(G.noce,rb(3.4,.46,.52,.012),0,.55,.28);P(G.marmo,rb(3.46,.05,.56,.01),0,.81,.28);P(G.led,bx(3.3,.01,.02),0,.31,.48);P(G.led,bx(3.1,.02,.02),0,2.26,.05)
   for(const s of [-1,1]){P(M.ceramica,new T.LatheGeometry(V2([[0,.02],[.14,.02],[.19,.1],[.21,.14],[.2,.14],[.17,.1],[.12,.04],[0,.035]]),36),s*.85,.83,.28);P(G.ottone,cy(.013,.013,.3,12),s*.85,.98,.06);P(G.ottone,cy(.011,.011,.16,12),s*.85,1.12,.13,0,H);P(G.ottone,rb(1.25,1.1,.03,.01),s*.85,1.68,.02);P(M.specchio,pl(1.19,1.04),s*.85,1.68,.04)}}
  X3(G.velo,-9.9,-9.88,0,2.3,-15.75,-14.2);X3(G.velo,-9.9,-9.3,0,2.3,-14.21,-14.19);X3(G.ottone,-9.91,-9.87,2.3,2.33,-15.75,-14.2);{const P=qui(P3,-9.25,0,-15.75);P(G.ottone,cy(.012,.012,1.3,12),0,1.6,.03);P(G.ottone,cy(.012,.012,.4,12),0,2.24,.22,0,H);P(G.ottone,cy(.15,.15,.02,36),0,2.22,.42);P(G.nero,rb(.5,.012,.08,.004),0,.012,.6)}
  {const P=qui(P3,-W+.02,0,-10.6,H);P(M.ceramica,rb(.4,.4,.2,.06),0,.8,.1);P(M.ceramica,rb(.37,.36,.55,.14),0,.22,.42);P(M.ceramica,rb(.4,.05,.5,.02),0,.43,.44)}
  // ante che si aprono da sole
  S.ante=[[V.casa[0]+.03,1.18],[V.camera[0]+.03,1.14],[V.cabina[0]+.03,1.14]].map(([x,w])=>{const q=yard(),o=new T.Group();q.put('p',G.noce,bx(w,2.33,.05),w/2,1.17,0);for(const s of [-1,1]){for(const y of [.55,1.2,1.85])q.put('p',G.ottone,bx(w-.12,.008,.006),w/2,y,s*.028);q.put('p',G.ottone,rb(.045,.24,.014,.005),w-.09,1.05,s*.032);q.put('p',G.ottone,cy(.011,.011,.14,10),w-.15,1.07,s*.07,0,0,H)}for(const [,m] of q.close())o.add(m);o.position.set(x,Y+PIANI[3],z1);o.userData={x:x+w/2,z:z1,k:0};return o})
 }
 /** schermo del televisore: una gara in diretta, ridisegnata dieci volte al secondo solo quando è acceso */
 function schermo(t){
  const c=S.canale.getContext('2d'),W=640,Q=360,g=c.createLinearGradient(0,0,0,Q);g.addColorStop(0,'#f2b277');g.addColorStop(.5,'#c86f66');g.addColorStop(.51,'#2c3d4e');g.addColorStop(1,'#131a22');c.fillStyle=g;c.fillRect(0,0,W,Q)
  for(let i=0;i<14;i++){const x=((i*71-t*46)%860+860)%860-120,h=40+i*37%80;c.fillStyle='#4a3444';c.fillRect(x,180-h,52,h);c.fillStyle='rgba(255,214,140,.7)';for(let k=0;k<4;k++)c.fillRect(x+8+k%2*22,186-h+(k>>1)*18,8,8)}
  c.fillStyle='#24282d';c.beginPath();c.moveTo(270,184);c.lineTo(370,184);c.lineTo(700,360);c.lineTo(-60,360);c.fill();c.fillStyle='#f4f1e6';for(let k=0;k<7;k++){const u=((k/7+t*.9)%1)**2;c.fillRect(318-u*7,186+u*174,4+u*14,4+u*26)}
  for(const [k,col,s] of [[1,'#1f7fd0',.62],[0,'#d8262a',1]]){const x=320+Math.sin(t*(.9+k*.4)+k*2)*70*s+(k?50:-40),y=300-k*66;c.fillStyle='rgba(0,0,0,.4)';c.fillRect(x-52*s,y+18*s,104*s,10*s);c.fillStyle=col;for(const [a,b,w,h] of [[-50,-16,100,36],[-32,-36,64,24]]){c.beginPath();c.roundRect(x+a*s,y+b*s,w*s,h*s,8*s);c.fill()}c.fillStyle='#12161a';c.fillRect(x-26*s,y-32*s,52*s,14*s);c.fillStyle='#ff5548';c.fillRect(x-46*s,y-6*s,18*s,7*s);c.fillRect(x+28*s,y-6*s,18*s,7*s)}
  c.fillStyle='rgba(12,16,20,.82)';c.fillRect(0,322,W,38);c.fillStyle='#d8262a';c.fillRect(0,322,104,38);riga(c,'RIVIERA TV',52,342,17,'#fff',96,'center',800);riga(c,'GRAN PREMIO DELLA RIVIERA · GIRO '+(1+(t/20|0)%12)+' DI 12 · IN DIRETTA DAL LUNGOMARE',118,342,16,'#fff',510,'left',600);S.imma.needsUpdate=true
 }
 let scatto=-1
 S.passo=(t,dt,vicino)=>{
  S.vivi.forEach((o,n)=>{o.visible=!!vita.fuoco;o.scale.set(1,.82+.24*Math.sin(t*9.1+n*2.1)+.12*Math.sin(t*21.7+n*4),1)})
  for(const a of S.ante){a.userData.k+=((vicino(a.userData.x,a.userData.z)?1:0)-a.userData.k)*Math.min(1,dt*4.5);a.rotation.y=a.userData.k*1.5}
  S.tv.visible=!!vita.tv;const f=t*10|0;if(vita.tv&&f!==scatto){scatto=f;schermo(t)}
 }
 S.G=G;S.M=M;return S
}
