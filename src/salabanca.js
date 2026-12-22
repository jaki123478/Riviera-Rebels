// Banca Nazionale, la sala: accoglienza in noce e marmo, casse, scrivanie, salotto, area bancomat, soppalco vetrato, caveau.
import * as T from 'three'
import {FRONTE,FONDO,MEZZA,PASSO,campata,GIREVOLE,ANTE,BANCOMAT,COLONNE} from './banca.js'
import {std,tex,rb,bx,cy,pl,stretch,tiled,ribbon,ring,slab,polished,dice,grit,geo,fence,marble,travertine,walnut} from './cantiere.js'
import {Y,H,SANS,scritta,rombo,cambi,macchina} from './palazzo.js'
import {foto} from './superfici.js'
import casa from './assets/astra/mutuo.jpg'
import noceUrl from './assets/astra/noce.jpg'
import terraUrl from './assets/astra/terrazzo.jpg'
import fasciaUrl from './assets/astra/travertino.jpg'
import marmoUrl from './assets/astra/calacatta.jpg'
import citta from './assets/hf/centro.jpg'
const IN='interno'
/** terrazzo alla veneziana: 2,2 x 2,2 m */
const terrazzo=()=>tex(1024,1024,(c,W,Q)=>{const r=dice(83),C=['#8b6a55','#efe4d4','#6b5648','#b88d74','#f6efe2','#a98770','#d8b9a2'];c.fillStyle='#cfbda8';c.fillRect(0,0,W,Q);grit(c,W,Q,26000,.09,3)
 for(let i=0;i<5200;i++){const s=1.6+r()**4*13,x=r()*W,y=r()*Q,a=r()*6.28,n=5+(r()*3|0),R=[...Array(n)].map(()=>.6+r()*.6);c.fillStyle=C[r()*7|0];c.globalAlpha=.55+r()*.4;for(const [u,v] of [[0,0],x<16?[W,0]:x>W-16?[-W,0]:null,y<16?[0,Q]:y>Q-16?[0,-Q]:null].filter(Boolean)){c.beginPath();for(let k=0;k<n;k++)c.lineTo(x+u+Math.cos(a+k/n*6.28)*s*R[k],y+v+Math.sin(a+k/n*6.28)*s*R[k]*.8);c.fill()}}c.globalAlpha=1},1)
/** riquadro del soffitto: luce calda che esce dalla gola lungo i bordi */
const gola=(k=1)=>tex(256,256,(c,W,Q)=>{c.fillStyle='#d9d4ca';c.fillRect(0,0,W,Q);const d=c.getImageData(0,0,W,Q);for(let y=0;y<Q;y++)for(let x=0;x<W;x++){const e=Math.min(x,y,W-1-x,Q-1-y)/W,l=Math.exp(-e*15)*k,i=(y*W+x)*4;d.data[i]=Math.min(255,90+l*230);d.data[i+1]=Math.min(255,82+l*196);d.data[i+2]=Math.min(255,70+l*142)}c.putImageData(d,0,0)})
/** ufficio dipinto dietro i vetri del soppalco */
const ufficio=()=>tex(1024,256,(c,W,Q)=>{const r=dice(14);let g=c.createLinearGradient(0,0,0,Q);g.addColorStop(0,'#e9e2d4');g.addColorStop(1,'#a8987f');c.fillStyle=g;c.fillRect(0,0,W,Q);for(let i=0;i<8;i++){c.fillStyle='#fffaf0';c.beginPath();c.moveTo(i*128+30,8);c.lineTo(i*128+100,8);c.lineTo(i*128+88,34);c.lineTo(i*128+42,34);c.fill();c.fillStyle='#5d4632';c.fillRect(i*128+4,60,10,Q)}
 for(let i=0;i<11;i++){const x=20+i*92+r()*20;c.fillStyle=['#4b5a66','#77624c','#8c8377','#3b4148'][i&3];c.fillRect(x,150+r()*20,58,90);c.fillStyle='#20262b';c.fillRect(x+12,126,34,24);c.fillStyle='#8fc4ea';c.fillRect(x+14,128,30,19)}for(let i=0;i<6;i++){c.fillStyle='rgba(60,46,34,.35)';c.fillRect(r()*W,70,40+r()*50,60)}})
/** guscio imbottito di poltrone e sedie: semiellisse rx,rz, aperta verso +z, alta h, più bassa ai braccioli */
function guscio(rx,rz,h,sp,giro=2,basso=.62,n=30){
 const P=[],I=[],m=7;for(let i=0;i<=n;i++){const t=i/n*2-1,a=t*giro,s=Math.sin(a),c=-Math.cos(a),k=h*(basso+(1-basso)*Math.cos(t*H)**.7),e=Math.max(0,Math.abs(t)-.94)/.06,w=sp*(1-e*.5);for(const [u,y] of [[0,0],[w*.1,k*.5],[0,k-sp*.5],[-w*.5,k],[-w,k-sp*.5],[-w*.95,k*.5],[-w*.8,0]])P.push((rx+u)*s,y,(rz+u)*c)}
 for(let i=0;i<n;i++)for(let j=0;j<m-1;j++){const a=i*m+j,b=a+m;I.push(a,a+1,b,b,a+1,b+1)}for(const [o,f] of [[0,0],[n*m,1]])for(let j=1;j<m-1;j++)f?I.push(o,o+j,o+j+1):I.push(o,o+j+1,o+j)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(P.flatMap((v,i)=>i%3===0?[P[i]*2,P[i+1]*2]:[]),2));g.setIndex(I);g.computeVertexNormals();return g
}
const cuscino=(rx,rz,h)=>{const g=new T.SphereGeometry(1,32,14);g.scale(rx,h,rz);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/h;p.setY(i,Math.sign(y)*Math.abs(y)**.5*h*.8)}g.computeVertexNormals();return g}
export function sala(B,M){
 const {put,lit}=B,i_=(m,g,x,y,z,...q)=>put(IN,m,g,x,Y+y,z,...q),X2=(m,x0,x1,y0,y1,z0,z1,per)=>i_(m,per?tiled(x1-x0,y1-y0,z1-z0,per):bx(x1-x0,y1-y0,z1-z0),(x0+x1)/2,(y0+y1)/2,(z0+z1)/2)
 const S={bianco:std(0xc9c0b2,.86),cielo:std(0xe6e0d4,.9,0,{emissive:0xfff0da,emissiveIntensity:.3}),noce:std(0xcdb8a4,.46,.02,{map:foto(noceUrl),side:T.DoubleSide}),marmo:std(0xc4c2be,.2,0,{map:foto(marmoUrl)}),gola:lit(std(0xffffff,.9,0,{map:gola(),emissive:0xffffff,emissiveMap:gola()}),.62,.82),led:lit(std(0xffffff,.5,0,{emissive:0xffd9a6}),1.5,1.9),fredda:lit(std(0xffffff,.5,0,{emissive:0xf4f1e8}),1.4,1.6),ufficio:lit(std(0x111111,.9,0,{emissive:0xffffff,emissiveMap:ufficio()}),.5,.6),
  beige:std(0xa8957f,.62),navy:std(0x1d2a46,.78),oliva:std(0x6d6640,.8),opaco:std(0xdfe6e4,.35,0,{transparent:true,opacity:.62,side:T.DoubleSide,depthWrite:false}),tappeto:std(0x7d746b,.98),zerbino:std(0x37322f,.97),piano:std(0xe9e4da,.35),nero:M.nero,foglia:std(0x2f5a2c,.62,0,{side:T.DoubleSide}),carta:std(0xf2efe8,.8),blu:std(0x1d4c8a,.6),rosso:std(0xa33a2c,.6)}
 S.noce.color.setRGB(1.75,1.7,1.55)
 const TOP=7.45,SOPPALCO=17.5
 // ---- soffitto a cassettoni con la gola luminosa ----
 {
  const XL=[-MEZZA,-15.4,-5.2,5.05,14.8,MEZZA],ZL=[SOPPALCO,25.6,FRONTE-.5];
  X2(S.cielo,-MEZZA,MEZZA,8.12,8.2,FONDO,FRONTE);for(const x of XL){const a=Math.max(-MEZZA,x-.6),b=Math.min(MEZZA,x+.6);X2(S.cielo,a,b,TOP,8.12,FONDO,FRONTE)}for(const z of [SOPPALCO,25.6,FRONTE-.45])X2(S.cielo,-MEZZA,MEZZA,TOP,8.12,z-(z>37?.45:.6),z+(z>37?.45:.6))
  for(let i=1;i<XL.length;i++)for(let j=1;j<ZL.length;j++){const x0=Math.max(-MEZZA,XL[i-1])+.6,x1=XL[i]-.6,z0=ZL[j-1]+.6,z1=(j===2?FRONTE-.9:ZL[j]-.6),x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0,d=z1-z0;i_(S.gola,pl(w,d).rotateX(H),x,8.11,z)
   for(const s of [-1,1]){i_(S.led,bx(w,.05,.05),x,7.62,z+s*(d/2-.03));i_(S.led,bx(.05,.05,d),x+s*(w/2-.03),7.62,z)}
   i_(S.cielo,rb(w-1.9,.08,d-1.9,.02),x,7.86,z);for(let k=1;k<5;k++)i_(M.pietra,bx(.012,.005,d-1.9),x-(w-1.9)/2+k*(w-1.9)/5,7.818,z);for(const [u,v] of [[-.28,-.25],[.28,.25],[-.28,.25],[.28,-.25]])i_(S.carta,cy(.09,.1,.03,20),x+u*w,7.81,z+v*d);i_(M.cornice,cy(.055,.055,.06,16),x,7.79,z)}
 }
 // ---- pilastri di granito, fuori dal muro e in mezzo alla sala ----
 {
  const pil=(x,z,w,d,h=TOP)=>{X2(M.lucido,x-w/2,x+w/2,0,h-.8,z-d/2,z+d/2,[3.2,3.2]);X2(M.lucido,x-w/2-.05,x+w/2+.05,0,.34,z-d/2-.05,z+d/2+.05,[3.2,3.2]);for(const [a,b,o] of [[h-.8,h-.7,.04],[h-.7,h-.3,.02],[h-.3,h-.18,.08],[h-.18,h,.15]])X2(M.lucido,x-w/2-o,x+w/2+o,a,b,z-d/2-o,z+d/2+o,[3.2,3.2])}
  for(let i=0;i<=8;i++)pil(Math.max(-MEZZA+.3,Math.min(MEZZA-.3,(i-4)*PASSO)),37.35,1.24,.7);for(const [x,z] of COLONNE)pil(x,z,1.25,1.25);for(const x of [-15.4,-5.2,5.05,14.8])pil(x,FONDO+5.6,.9,.5)
  X2(S.bianco,-MEZZA,MEZZA,TOP-.02,8.2,FRONTE-.1,FRONTE+.2)
 }
 // ---- doghe di noce ----
 /** parete a listelli lunga L da (x,z), girata di ry (0 = guarda +z) */
 const doghe=(L,y0,y1,x,z,ry=0)=>{const P=[],n=Math.round(L/.085),p=L/n;for(let k=0;k<n;k++){const u=-L/2+k*p;P.push([u,.035],[u+p*.62,.035],[u+p*.62,0],[u+p,0])}i_(S.noce,stretch(fence(P,0,y1-y0,2.4),1,(y1-y0)/2.4),x,y0,z,ry)}
 /** cornici d'ottone e vetro */
 const vetrata=(L,y0,y1,x,z,ry,n)=>{const s=Math.sin(ry),c=Math.cos(ry),p=(m,g,u,y,w=0)=>i_(m,g,x+u*c+w*s,y,z-u*s+w*c,ry);p(M.glass,pl(L,y1-y0),0,(y0+y1)/2);for(const y of [y0,y1])p(M.ottone,bx(L,.06,.08),0,y);for(let k=0;k<=n;k++)p(M.ottone,bx(.05,y1-y0,.08),-L/2+k*L/n,(y0+y1)/2)}
 {
  // pareti laterali: noce, fascia bianca con le griglie, noce, uffici vetrati
  for(const s of [-1,1]){const x=s*MEZZA,ry=-s*H,L=FRONTE-SOPPALCO-.4,z=(FRONTE+SOPPALCO)/2-.2;X2(S.bianco,Math.min(x,x+s*.3),Math.max(x,x+s*.3),0,8.2,FONDO,FRONTE)
   doghe(L,0,3.5,x-s*.02,z,ry);doghe(L,4.3,5.35,x-s*.02,z,ry);X2(S.bianco,Math.min(x,x-s*.1),Math.max(x,x-s*.1),3.5,4.3,SOPPALCO,FRONTE-.5);for(const y of [3.5,4.3,5.35])X2(M.ottone,Math.min(x,x-s*.12),Math.max(x,x-s*.12),y-.02,y+.02,SOPPALCO,FRONTE-.5)
   vetrata(L,5.4,7.4,x-s*.06,z,ry,6);i_(S.ufficio,pl(L,2),x-s*.01,6.4,z,ry);for(let k=0;k<5;k++)griglia(x-s*.11,3.9,z-7.6+k*3.8,ry)}
  function griglia(x,y,z,ry){i_(M.cornice,rb(1.1,.26,.02,.006),x,y,z,ry);for(let j=0;j<7;j++)i_(M.scuro,bx(1.02,.008,.024),x,y-.09+j*.03,z,ry)}
  // fondo: soppalco, casse, uffici
  X2(S.bianco,-MEZZA,MEZZA,0,8.2,FONDO-.3,FONDO);X2(S.bianco,-MEZZA,MEZZA,3.5,4.3,FONDO,SOPPALCO);doghe(2*MEZZA,4.3,5.35,0,SOPPALCO+.02);for(const y of [3.5,4.3,5.35])X2(M.ottone,-MEZZA,MEZZA,y-.02,y+.02,SOPPALCO-.05,SOPPALCO+.07);vetrata(2*MEZZA,5.4,7.4,0,SOPPALCO-.02,0,16);i_(S.ufficio,pl(2*MEZZA,2.1),0,6.4,14.2);X2(S.bianco,-MEZZA,MEZZA,4.3,4.34,FONDO,SOPPALCO)
  for(let k=0;k<9;k++){griglia(-18.5+k*4.6,3.9,SOPPALCO+.02,0);i_(S.fredda,rb(1.5,.05,.5,.02),-18.5+k*4.6,7.36,15.6)}
  for(let k=0;k<11;k++)for(const z of [13.6,15.6])i_(S.fredda,cy(.085,.085,.02,18),-19.5+k*3.9,3.49,z)
  doghe(6.6,0,3.5,-2.3,13.6);doghe(20.2,0,3.46,11.2,FONDO+.03);for(const x of [3.1,6.2,9.3,12.4]){i_(M.ottone,rb(.9,1.3,.03,.008),x,2.1,FONDO+.1);i_(S.carta,pl(.82,1.22),x,2.1,FONDO+.12)}X2(M.ottone,-5.6,1,3.46,3.5,13.6,13.66)
 }
 // ---- casse: marmo, noce, vetro con le bocchette, postazioni ----
 {
  const x0=1.6,x1=13.8,z=16.1,w=x1-x0,x=(x0+x1)/2;X2(S.marmo,x0,x1,.12,1.06,z-.02,z+.42,[2,2]);X2(M.ottone,x0,x1,0,.12,z-.02,z+.4);i_(S.noce,rb(w+.1,.05,.95,.015),x,1.085,z+.02);X2(S.noce,x0,x1,0,1.06,z-.4,z-.02,[1.2,1.2])
  for(let k=0;k<4;k++){const u=x0+w*(k+.5)/4;X2(M.ottone,u-w/8+.0,u-w/8+.05,1.1,3.46,z+.1,z+.16);i_(M.glass,pl(w/4-.08,1.1),u,2.05+.0,z+.13);X2(M.ottone,u-w/8,u+w/8,1.46,1.5,z+.1,z+.16);X2(M.ottone,u-w/8,u+w/8,2.6,2.64,z+.1,z+.16);i_(M.acciaio,rb(.42,.02,.3,.008),u,1.115,z+.16)
   const t=tex(128,128,c=>{c.fillStyle='#0c3f73';c.fillRect(0,0,128,128);c.fillStyle='#fff';c.font='800 92px '+SANS;c.textAlign='center';c.textBaseline='middle';c.fillText(k+1,64,70)});i_(M.nero,rb(.4,.4,.06,.02),u,2.9,z+.13);i_(lit(std(0x05080c,.3,0,{emissive:0xffffff,emissiveMap:t}),.8,1),pl(.35,.35),u,2.9,z+.165)
   monitor(u+.55,z-.22,Math.PI);i_(M.scuro,rb(.4,.02,.15,.008),u,1.12,z-.2);i_(M.scuro,rb(.09,.05,.16,.02),u+.32,1.14,z+.24,.2)}
  X2(M.ottone,x1-.05,x1,1.1,3.46,z+.1,z+.16)
 }
 // ---- uffici vetrati a sinistra delle casse ----
 {
  X2(S.bianco,-9.2,-9.05,0,3.5,FONDO,17);vetrata(8.8,.06,3.44,-13.6,17,0,5);i_(S.opaco,pl(8.7,1.1),-13.6,1.2,17.01);X2(S.bianco,-18.1,-17.95,0,3.5,FONDO,17);tavolo(-13.6,14.4,Math.PI);monitor(-13.3,14.3,0);sedia(-13.6,13.4,0)
  for(const x of [-16.4,-10.8]){X2(S.noce,x-.9,x+.9,0,2.2,FONDO,FONDO+.4,[1.2,1.2]);for(let k=0;k<4;k++)for(let j=0;j<12;j++)i_([S.blu,S.rosso,S.carta,M.scuro][(j*3+k)&3],bx(.05,.28,.22),x-.75+j*.13,.42+k*.5,FONDO+.42)}
 }
 // ---- accoglienza: quinta di noce curva, insegna accesa, schermo, banco di marmo ----
 {
  const x=3.55,z=25.6,W=.68,D=6.3;i_(S.noce,stretch(ribbon(W,D,.33,.14,3.32,0,1.2),1,2.6),x,0,z);i_(S.noce,slab(W,D,.33,1),x,3.32,z);i_(M.ottone,ribbon(W,D,.33,0,.14,.02,2),x,0,z);i_(M.ottone,ribbon(W,D,.33,3.27,3.34,.02,2),x,0,z);i_(M.ottone,ring(W,D,.33,-.02,.02,1),x,3.34,z)
  const t=scritta('BANCA NAZIONALE',1536,200,140),f=lit(std(0xe8c98a,.3,.5,{map:t,alphaTest:.5,emissive:0xffd890,emissiveMap:t}),1.1,1.7),b=std(0x8c6a30,.35,.85,{map:t,alphaTest:.5});B.relief(IN,f,b,3.7,.48,x-W/2-.01,Y+2.78,z,-H,.06,6)
  const v=tex(1024,560,(c,Q,A)=>{const g=c.createLinearGradient(0,0,Q,A);g.addColorStop(0,'#1a66b4');g.addColorStop(1,'#0a2f63');c.fillStyle=g;c.fillRect(0,0,Q,A);c.fillStyle='#f4f8fc';c.beginPath();c.moveTo(0,0);c.lineTo(520,0);c.lineTo(430,A);c.lineTo(0,A);c.fill();rombo(c,74,78,72,'#144a8a');c.fillStyle='#144a8a';c.textBaseline='middle';c.font='700 38px '+SANS;c.fillText('BANCA NAZIONALE',124,80,330);c.font='700 34px '+SANS;c.fillText('Benvenuto in filiale',40,180);c.font='500 27px '+SANS;['Conto e carta: accoglienza','Versamenti e prelievi: casse','Self-service: a destra','Consulenza: su appuntamento'].forEach((s,i)=>c.fillText('›  '+s,40,246+i*56,370));c.fillStyle='#fff';c.font='700 56px '+SANS;c.fillText('Mutuo Casa',560,150);c.font='500 32px '+SANS;['Tasso fisso, rata chiara.','Ne parliamo davanti','a un caffè.'].forEach((s,i)=>c.fillText(s,560,220+i*46));c.fillStyle='#ffd98a';c.font='800 84px '+SANS;c.fillText('2,40%',560,430)})
  i_(M.nero,rb(.06,1.36,2.36,.02),x-W/2-.04,1.68,z);i_(lit(std(0x05080c,.15,0,{emissive:0xffffff,emissiveMap:v}),.85,1),pl(2.28,1.25),x-W/2-.075,1.68,z,-H)
  // banco
  const bxx=1.05,bw=1.75,bd=5.5;i_(S.noce,stretch(ribbon(bw,bd,.86,.13,.76,0,1.2),1,.55),bxx,0,z);i_(M.ottone,ribbon(bw,bd,.86,0,.13,-.03,2),bxx,0,z);i_(S.noce,slab(bw+.06,bd+.06,.88,1,1.2),bxx,.8,z);i_(S.noce,stretch(ribbon(bw+.06,bd+.06,.88,.76,.8,0,1.2),1,.05),bxx,0,z)
  X2(S.marmo,bxx-bw/2-.09,bxx-bw/2+.12,.1,1.14,z-1.75,z+1.75,[2,2]);X2(S.marmo,bxx-bw/2-.09,bxx-bw/2+.46,1.1,1.15,z-1.75,z+1.75,[2,2]);X2(M.ottone,bxx-bw/2-.1,bxx-bw/2+.1,0,.1,z-1.76,z+1.76);X2(S.noce,bxx-bw/2-.2,bxx-bw/2+.1,.84,.88,z-1.6,z+1.1,[1.2,1.2])
  for(const u of [-1.1,.3,1.5])monitor(bxx+.05,z+u,H,.8);i_(M.scuro,rb(.2,.06,.24,.02),bxx-.62,1.2,z+1.3,.4);i_(M.scuro,rb(.05,.05,.22,.02),bxx-.66,1.25,z+1.3,.4);i_(S.carta,rb(.22,.03,.3,.004),bxx-.6,1.17,z-.9,.2)
  for(let k=0;k<3;k++)i_(S.blu,bx(.1,.17,.012),bxx-.62,1.24,z-.2+k*.14,H,-.25)
  // totem dei numeri
  i_(M.cornice,rb(.34,.03,.34,.01),-1.3,.015,28.9);i_(M.cornice,rb(.09,1.02,.06,.015),-1.3,.52,28.9);i_(M.cornice,rb(.36,.27,.05,.02),-1.3,1.16,28.9,-H,-.55);const n=tex(256,192,c=>{c.fillStyle='#eaf3fa';c.fillRect(0,0,256,192);c.fillStyle='#144a8a';c.fillRect(0,0,256,46);c.fillStyle='#fff';c.font='700 24px '+SANS;c.textAlign='center';c.fillText('Prendi il numero',128,31);c.fillStyle='#144a8a';for(let i=0;i<4;i++){c.beginPath();c.roundRect(14+i%2*118,58+(i>>1)*64,110,54,8);c.fill()}c.fillStyle='#fff';c.font='600 19px '+SANS;['Cassa','Conto','Mutui','Info'].forEach((s,i)=>c.fillText(s,69+i%2*118,91+(i>>1)*64))});i_(lit(std(0x05080c,.2,0,{emissive:0xffffff,emissiveMap:n}),.8,.95),pl(.31,.22),-1.323,1.175,28.9,-H,-.55)
 }
 // ---- area self-service: nicchia di noce con due bancomat ----
 {
  const zc=34.5,xb=BANCOMAT[0][0]+.5,x1=-3.3;X2(S.bianco,xb-.42,x1,0,3.05,zc-2.35,zc-2.02);X2(S.bianco,xb-.42,x1,0,3.05,zc+2.02,zc+2.35);X2(S.bianco,xb-.42,x1,2.66,3.05,zc-2.35,zc+2.35);X2(S.bianco,xb+.02,x1,0,3.05,zc-2.1,zc+2.1)
  for(const [a,b,c,d] of [[0,2.7,-2.06,-1.99],[0,2.7,1.99,2.06],[2.62,2.7,-2.06,2.06]])X2(M.ottone,xb-.45,xb+.02,a,b,zc+c,zc+d);X2(S.noce,xb,xb+.03,0,2.64,zc-2,zc+2,[1.2,1.2]);X2(S.led,xb-.38,xb-.33,2.58,2.62,zc-1.96,zc+1.96)
  const t=tex(1024,256,(c,W,Q)=>{c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='700 92px '+SANS;c.fillText('AREA SELF-SERVICE',W/2,72,W-30);c.fillText('BANCOMAT',W/2,186)}),f=lit(std(0xf2e2c4,.4,.2,{map:t,alphaTest:.5,emissive:0xffe2b0,emissiveMap:t}),.7,1.1);B.relief(IN,f,std(0x8c6a30,.4,.8,{map:t,alphaTest:.5}),1.5,.375,xb-.01,Y+2.34,zc,-H,.03,4)
  const seg=tex(512,150,(c,W,Q)=>{c.fillStyle='#f6f9fc';c.fillRect(0,0,W,Q);c.fillStyle='#123a86';c.font='italic 800 66px '+SANS;c.textBaseline='middle';c.fillText('BANCOMAT',30,80,350);rombo(c,440,75,86,'#123a86')}),lum=lit(std(0xffffff,.4,0,{map:seg,emissive:0xffffff,emissiveMap:seg}),.6,1.1)
  for(const [x,z,a] of BANCOMAT.slice(0,2)){const s=Math.sin(a),c=Math.cos(a),P=(m,g,u,y,w,ry=0,rx=0,rz=0)=>i_(m,g,x+.38+u*c+w*s,y,z-u*s+w*c,a+ry,rx,rz);macchina(P,M);P(M.cornice,rb(.74,.24,.09,.02),0,1.93,.02);P(lum,pl(.7,.205),0,1.93,.068);for(const u of [-.2,.2])P(M.acciaio,cy(.014,.014,.12,8),u,1.79,0)}
  const o=[];for(let k=0;k<=16;k++)o.push([Math.sin(k/16*6.28)*.03,k/16]);for(let k=0;k<16;k++)i_(S.led,rb(.03,.066,.05+.07*Math.sin(k/15*3.14),.012),xb-.02,1.02+k*.06,zc+Math.sin(k/16*6.28)*.035);for(const u of [-.32,.32]){i_(S.blu,rb(.02,.34,.26,.006),xb-.015,1.5,zc+u);i_(M.acciaio,rb(.05,.2,.16,.01),xb-.03,1.15,zc+u);i_(M.nero,bx(.055,.02,.1),xb-.035,1.18,zc+u)}
 }
 // ---- postazioni di consulenza ----
 function monitor(x,z,ry,k=1){const s=Math.sin(ry),c=Math.cos(ry),p=(m,g,u,y,w,rx=0)=>i_(m,g,x+u*c+w*s,y,z-u*s+w*c,ry,rx),b=.76+(k===1?.0:.04);p(M.scuro,rb(.62,.38,.025,.01),0,b+.36,0);p(M.nero,rb(.24,.012,.17,.006),0,b+.03,-.03);p(M.acciaio,rb(.05,.2,.02,.006),0,b+.13,-.045);p(M.cornice,cy(.03,.03,.004,16).rotateX(H),0,b+.36,-.015)}
 function tavolo(x,z,ry,w=1.8){const s=Math.sin(ry),c=Math.cos(ry),p=(m,g,u,y,v)=>i_(m,g,x+u*c+v*s,y,z-u*s+v*c,ry);p(S.noce,rb(w,.045,.82,.02),0,.735,0);p(S.piano,rb(w-.02,.008,.8,.003),0,.76,0);for(const u of [-1,1]){p(M.ottone,rb(.045,.72,.05,.008),u*(w/2-.08),.36,-.34);p(M.ottone,rb(.045,.72,.05,.008),u*(w/2-.08),.36,.34);p(M.ottone,rb(.045,.04,.72,.008),u*(w/2-.08),.03,0)}p(S.noce,rb(w-.3,.36,.02,.006),0,.52,.3);p(M.scuro,rb(.4,.018,.14,.006),0,.775,.12);p(M.scuro,rb(.06,.03,.1,.014),.3,.78,.12);p(S.carta,rb(.21,.012,.3,.002),-.5,.772,.05);p(M.nero,cy(.035,.032,.1,16),.62,.81,.22)}
 function sedia(x,z,ry,m=S.beige){const s=Math.sin(ry),c=Math.cos(ry),p=(q,g,u,y,v,a=0,b=0)=>i_(q,g,x+u*c+v*s,y,z-u*s+v*c,ry+a,b);p(m,cuscino(.26,.26,.05),0,.47,.02);p(m,guscio(.31,.29,.4,.05,1.75,.4),0,.45,0);p(M.acciaio,cy(.025,.03,.26,14),0,.28,0);for(let k=0;k<5;k++){const a=k*1.2566;p(M.acciaio,rb(.03,.03,.3,.01),Math.sin(a)*.15,.13-.02,Math.cos(a)*.15,a,.1);p(M.nero,new T.SphereGeometry(.034,12,8),Math.sin(a)*.3,.04,Math.cos(a)*.3)}}
 function poltrona(x,z,ry,rx,rz,m){const s=Math.sin(ry),c=Math.cos(ry),p=(q,g,u,y,v,a=0,b=0,d=0)=>i_(q,g,x+u*c+v*s,y,z-u*s+v*c,ry+a,b,d);p(m,cuscino(rx-.06,rz-.04,.11),0,.36,.03);p(m,guscio(rx,rz,.5,.11,1.85,.56,40),0,.27,0);for(const u of [-1,1])for(const v of [-1,1])p(M.nero,cy(.016,.01,.26,10),u*rx*.7,.13,v*rz*.62,0,v*.1,-u*.12)}
 for(const x of [9.6,13.4]){tavolo(x,33.2,H,1.8);monitor(x+.05,33.45,H);sedia(x+1,33.2,-H);sedia(x-1.05,32.75,H+.2);sedia(x-1.05,33.8,H-.25)
  i_(S.opaco,pl(2.5,1.25),x+1.9,.78,33.2,H);X2(M.ottone,x+1.87,x+1.93,1.38,1.42,31.95,34.45);for(const z of [31.95,34.45])X2(M.ottone,x+1.87,x+1.93,0,1.42,z-.02,z+.02)}
 tavolo(-11.2,20.5,0,1.9);monitor(-10.75,20.45,Math.PI);sedia(-11.2,19.4,0);sedia(-11.2,21.7,Math.PI+.2);sedia(-12.2,21.7,Math.PI-.3);i_(S.opaco,pl(3,1.3),-9.3,.8,20.9,H);X2(M.ottone,-9.33,-9.27,1.43,1.47,19.4,22.4);for(const z of [19.4,22.4])X2(M.ottone,-9.33,-9.27,0,1.47,z-.02,z+.02)
 // pilastro rivestito di noce
 i_(M.ottone,ribbon(2.2,3.2,.2,0,.14,.02,2),-5.6,0,17.4);{const W=2.2,D=3.2;for(const [L,x,z,a] of [[W-.1,0,D/2,0],[D-.1,W/2,0,H],[D-.1,-W/2,0,-H],[W-.1,0,-D/2,Math.PI]])doghe(L,.14,3.5,-5.6+x,17.4+z,a);X2(S.noce,-5.6-W/2+.05,-5.6+W/2-.05,.14,3.5,17.4-D/2+.05,17.4+D/2-.05,[1.2,1.2])}
 // ---- salotto d'attesa ----
 {
  i_(S.tappeto,rb(6.2,.02,4.3,.008),3.4,.012,33.6);poltrona(1,31.6,.9,.42,.4,S.navy);poltrona(2.9,31.1,.1,.42,.4,S.navy);poltrona(5.9,33.9,-H,1.08,.5,S.oliva);poltrona(2.6,36.05,Math.PI,1.08,.46,S.oliva)
  i_(S.noce,rb(1.4,.03,.8,.012),2.9,.4,33.6);for(const u of [-1,1])for(const v of [-1,1])i_(M.nero,cy(.012,.012,.39,8),2.9+u*.62,.2,33.6+v*.32);for(const [x,z,m,a] of [[2.6,33.5,S.blu,.2],[2.95,33.75,S.rosso,-.4],[3.2,33.45,S.carta,.7],[2.72,33.8,S.carta,-.1]])i_(m,rb(.22,.012,.29,.003),x,.425,z,a);i_(S.carta,rb(.02,.3,.22,.004),3.35,.57,33.75,.5,0,.12)
  pianta(-2.6,36.6,2.5);pianta(17.4,30.6,2.3);pianta(-19.6,36.2,2.4)
 }
 /** kentia in vaso: archi di foglie con le foglioline ai due lati */
 function pianta(x,z,h){i_(M.nero,cy(.25,.19,.5,28),x,.25,z);i_(std(0x2b221b,1),cy(.23,.23,.02,24),x,.49,z);const r=dice(Math.round(x*7+z)&255||3);for(let f=0;f<13;f++){const a=f*2.4,l=h*(.62+r()*.34),o=.5+r()*.55,P=[],U=[],q=t=>[t*t*o+t*.12,.45+l*Math.sin(t*1.75)/Math.sin(1.75)*.96],N=15;for(let k=3;k<N;k++){const t=k/N,[px,py]=q(t),[nx,ny]=q(t+.02),L=.34*Math.sin(Math.min(1,t*1.12)*3)*.9+.06;for(const s of [-1,1]){const e=[px+.16+(nx-px)*3,py-.12-r()*.06+(ny-py)*2,s*L];P.push(px,py,0,nx+.012,ny+.012,0,...e);U.push(0,0,1,0,.5,1)}}i_(S.foglia,geo(P,null,U),x,0,z,a);const st=[];for(let k=0;k<=8;k++){const [px,py]=q(k/8*.95);st.push(new T.Vector3(px,py,0))}i_(S.foglia,new T.TubeGeometry(new T.CatmullRomCurve3(st),10,.011,5),x,0,z,a)}}
 // ---- luci lineari appese, schermo dei cambi, manifesti ----
 for(const [x,z,l,a] of [[9.6,33.2,2.4,0],[13.4,33.2,2.4,0],[-11.2,20.6,2.6,0],[7.7,18.6,3,0],[3,18.6,0,0]])if(l){i_(M.cornice,rb(l,.07,.08,.02),x,2.7,z,a);i_(S.fredda,bx(l-.06,.012,.06),x,2.66,z,a);for(const s of [-1,1])i_(M.scuro,cy(.004,.004,4.76,5),x+s*l*.4,5.1,z)}
 {const q=lit(std(0x05080c,.2,0,{emissive:0xffffff,emissiveMap:cambi()}),.8,.95),x=PASSO*1;i_(M.nero,rb(.94,1.62,.07,.02),x,2.35,36.96);i_(q,pl(.88,1.55),x,2.35,36.92,Math.PI)}
 // manifesti con le fotografie
 const manifesto=(src,t,s,sotto)=>{const m=tex(512,720,(c,W,Q)=>{c.fillStyle='#f4efe6';c.fillRect(0,0,W,Q)}),d=im=>{const c=m.image.getContext('2d'),W=512,Q=720;c.fillStyle='#f4efe6';c.fillRect(0,0,W,Q);if(im){const k=Math.max(W/im.width,470/im.height);c.save();c.beginPath();c.rect(0,120,W,470);c.clip();c.drawImage(im,(W-im.width*k)/2,120+(470-im.height*k)/2,im.width*k,im.height*k);c.restore()}c.fillStyle='#123a66';c.font='800 58px '+SANS;c.textBaseline='middle';c.fillText(t,28,64,W-56);c.font='500 26px '+SANS;c.fillText(s,28,630,W-56);c.font='500 22px '+SANS;c.fillText(sotto,28,668,W-130);rombo(c,W-54,650,62,'#123a66');m.needsUpdate=true};d();const im=new Image();im.onload=()=>d(im);im.src=src;return std(0xffffff,.6,0,{map:m,emissive:0xffffff,emissiveMap:m,emissiveIntensity:.16})}
 const A=std(0xffffff,.6,0,{map:foto(casa),emissive:0xffffff,emissiveMap:foto(casa),emissiveIntensity:.16}),C=manifesto(citta,'Conto Riviera','Zero spese, carta inclusa.','Si apre in cinque minuti.')
 for(const [i,m] of [[4,A],[5,C],[6,A],[0,C]]){const x=campata(i)+.2;i_(M.cornice,rb(1.12,1.54,.04,.012),x,1.42,37.5);i_(m,pl(1.05,1.47),x,1.42,37.475,Math.PI);i_(m,pl(1.05,1.47),x,1.42,37.525);for(const s of [-1,1])i_(M.acciaio,cy(.012,.012,.68,8),x+s*.4,.34,37.5);i_(M.acciaio,rb(1,.02,.3,.008),x,.01,37.5)}
 // ---- caveau: porta tonda d'acciaio ----
 {
  const x=-MEZZA+.02,z=22,st=std(0xb9bdc1,.3,.95),P=(m,g,u,y,w,rx=0,rz=0)=>i_(m,g,x+w,y,z-u,H,rx,rz);X2(M.scuro,x,x+.16,0,3.46,z-2.2,z+2.2);P(st,new T.TorusGeometry(1.36,.13,16,64),0,1.7,.2);P(st,cy(1.3,1.36,.3,64).rotateX(H),0,1.7,.3);P(M.scuro,new T.TorusGeometry(1.08,.02,8,60),0,1.7,.46);P(st,cy(.92,1,.1,60).rotateX(H),0,1.7,.5)
  for(let k=0;k<20;k++){const a=k/20*6.283;P(M.acciaio,cy(.05,.05,.05,14).rotateX(H),Math.cos(a)*1.17,1.7+Math.sin(a)*1.17,.47)}for(let k=0;k<5;k++){const a=k/5*6.283;P(M.acciaio,cy(.018,.018,.62,10),Math.cos(a+H)*.31,1.7+Math.sin(a+H)*.31,.68,0,a);P(M.nero,new T.SphereGeometry(.035,14,10),Math.cos(a+H)*.64,1.7+Math.sin(a+H)*.64,.68)}P(M.acciaio,new T.TorusGeometry(.46,.02,10,44),0,1.7,.68);P(M.acciaio,cy(.08,.1,.16,24).rotateX(H),0,1.7,.63);for(const y of [.7,1.7,2.7])P(st,rb(.3,.42,.36,.04),-1.56,y,.26)
  P(M.nero,rb(.3,.42,.08,.02),1.78,1.5,.2);P(M.video,pl(.2,.12),1.78,1.6,.245);P(M.tasti,pl(.2,.2),1.78,1.4,.245)
 }
 // ---- porte: cornici, zerbini, telecamere a cupola ----
 X2(S.zerbino,GIREVOLE.x-1.5,GIREVOLE.x+1.5,.002,.014,33.6,36.2);X2(S.zerbino,ANTE.x-1.1,ANTE.x+1.1,.002,.014,35.6,37.4);for(const [x,z] of [[-10,31],[1,31],[10,22]]){i_(M.cornice,cy(.1,.1,.05,20),x,TOP-.03,z);i_(M.nero,new T.SphereGeometry(.075,18,10,0,7,H,H),x,TOP-.05,z)}
 // ---- pavimento: terrazzo, fasce di travertino, filetti d'ottone ----
 const pavimenti=[],lucida=(m,k)=>polished(m,k),q=(m,R,y,per)=>{const P=[],N=[],U=[];for(const [x0,x1,z0,z1] of R)for(const [x,z] of [[x0,z1],[x1,z1],[x1,z0],[x0,z1],[x1,z0],[x0,z0]]){P.push(x,Y+y,z);N.push(0,1,0);U.push(x/per[0],z/per[1])}const o=new T.Mesh(geo(P,N,U),m);pavimenti.push(o)}
 q(lucida(std(0x8f9694,.3,0,{map:foto(terraUrl)}),.4),[[-MEZZA,MEZZA,FONDO,FRONTE+.3]],.003,[2.2,2.2])
 const fasce=[[-MEZZA,MEZZA,29.6,31],[-8.9,-7.3,FONDO,29.6],[-8.9,-7.3,31,FRONTE+.2],[-1.6,-.6,17.5,29.6],[-MEZZA,-8.9,23,23.8],[-7.3,-1.6,23,23.8]];q(lucida(std(0xa9a29b,.32,0,{map:foto(fasciaUrl),polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),.4),fasce,.006,[6,3])
 for(const [x0,x1,z0,z1] of fasce){if(x1-x0>z1-z0)for(const z of [z0,z1])X2(M.ottone,x0,x1,.004,.009,z-.012,z+.012);else for(const x of [x0,x1])X2(M.ottone,x-.012,x+.012,.004,.009,z0,z1)}
 return {pavimenti}
}
