// Maison Vesper dentro: hall a doppia altezza con lampadario a spirale, scala sospesa, bar, camino; spa con sauna e idromassaggio; terrazza con la piscina a sfioro; attico.
// Misure in vesper.js, arredi in arredovesper.js e arredolido.js, edificio in vesperesterno.js.
import * as T from 'three'
import {foto} from './superfici.js'
import {luogo,piano,minuti,steso} from './luogo.js'
import {pietre,spenta} from './palazzi.js'
import {std,tex,rb,bx,cy,pl,tiled,geo,polished,dice} from './cantiere.js'
import {H,SANS,qui,scatole,riga,lastra} from './locali.js'
import * as A from './arredovesper.js'
import * as O from './ornati.js'
import * as L from './arredolido.js'
import {fuori} from './vesperesterno.js'
import * as U from './vesper.js'
import dogheUrl from './assets/astra/doghe.jpg'
import lavagnaUrl from './assets/astra/lavagna.jpg'
import travUrl from './assets/astra/travertino.jpg'
import piscinaUrl from './assets/astra/piscina.jpg'
import noceUrl from './assets/astra/noce.jpg'
import spinaUrl from './assets/astra/spina.jpg'
import marmoUrl from './assets/astra/calacatta.jpg'
const {VESPER,X0,X1,Z0,Z1,TOP,SOP,DK,AT,PORTA,SCALA,ASC,SU,MARE,SPAP,BANCO,BAR,SGAB,FUOCO,SALOTTI,VASCA:V,PONTE,BUCA,GRADINI,SCENDE,SALE,BRACI,GAZEBI,LETTI,OMBRE,PRANZO,SPA,SAUNA,IDRO,CHAISE,SUITE,LETTO,BAGNO,DIVANO,VPOOL}=U,PI=Math.PI
/** increspature: rilievo che si ripete, fatto di onde a numeri interi */
const onde=()=>{const n=256,d=new Uint8Array(n*n*4),r=dice(77),W=[...Array(9)].map(()=>[Math.round(r()*8-4),Math.round(r()*8-4),r()*6.28,.5+r()]),h=(x,y)=>W.reduce((s,[a,b,f,k])=>s+k*Math.pow(.5+.5*Math.sin((a*x+b*y)/n*2*PI+f),2.2),0);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=h(x+1,y)-h(x-1,y),b=h(x,y+1)-h(x,y-1),i=(y*n+x)*4;d[i]=128-a*150;d[i+1]=128-b*150;d[i+2]=255;d[i+3]=255}const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
/** acqua di piscina: increspature che scorrono, trasparente; K.passo la muove */
export function acqua(K,colore=0x35c4d2,op=.5){const t=onde(),m=std(colore,.06,.1,{transparent:true,opacity:op,normalMap:t,normalScale:new T.Vector2(.32,.32),depthWrite:false});K.passo(s=>{t.offset.set(s*.018%1,s*.011%1)});K.lit(m,.02,.16);m.emissive.set(colore);return m}
/** copia ingrandita di un arredo (scala uguale sui tre assi) */
const grande=(P,k)=>(m,g,x=0,y=0,z=0,...r)=>P(m,g.clone().scale(k,k,k),x*k,y*k,z*k,...r)
/** fumo leggero che sale (sauna, idromassaggio): poche lastre morbide */
export function vapore(K,x,y,z,r=.5,n=5,zona='interno'){const t=tex(128,128,c=>{const g=c.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'rgba(255,250,242,.5)');g.addColorStop(1,'rgba(255,250,242,0)');c.fillStyle=g;c.fillRect(0,0,128,128)}),L=[...Array(n)].map((_,i)=>{const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,opacity:0}));s.userData.noAO=true;K.vivo(s,zona);return [s,i/n,(i*2.4)%6.28]});K.passo((time,dt,d)=>{if(d>120)return;for(const [s,f,a] of L){const k=(time*.16+f)%1;s.position.set(x+Math.sin(a+time*.2)*r*(.3+k),y+.28+k*1.7,z+Math.cos(a)*r*(.3+k));s.scale.setScalar(.5+k*1.3);s.material.opacity=.34*Math.sin(k*PI)}})}
function build(K){
 const {e,i,t,lit,arreda}=K,M=pietre(K,{conci:0xd8c9b0,pietra:0xcfc0a8}),F=A.materiali(),G=A.materiali(),B=minuti(L.materiali()),OM=O.materiali()
 for(const n of A.LUCI){const v=F[n].emissiveIntensity||1;lit(F[n],v*.9,v*1.1);lit(G[n],v*.55,v*1.35)}for(const n of L.LUCI)lit(B[n],.3,B[n].emissiveIntensity);for(const n of O.LUCI)lit(OM[n],.15,OM[n].emissiveIntensity||1.6)
 minuti(G);fuori(K,M,{...O,M:OM},{...A,M:G})
 const trav=o=>std(o?.c??0xe9dcc8,o?.r??.5,0,{map:foto(travUrl)}),S={trav:trav(),noce:std(0xb98d68,.5,0,{map:foto(dogheUrl)}),soffitto:std(0xc9986c,.55,0,{map:foto(dogheUrl)}),nero:std(0x4b4844,.32,.1,{map:foto(lavagnaUrl)}),ferro:std(0x1d1a18,.4,.6),bronzo:std(0x5c4632,.36,.75),crema:std(0xeee5d6,.92),bianco:std(0xf4efe6,.85),marmo:std(0xffffff,.2,.02,{map:foto(marmoUrl)}),tappeto:std(0xb8aa96,1,0,{map:tappeto(),...steso(2)}),led:lit(std(0xffffff,.4,0,{emissive:0xffc27a}),1.9,2.5),cedro:std(0xd9a374,.6,0,{map:foto(noceUrl)}),scuro:std(0x14110e,.96),mosaico:lit(std(0xffffff,.32,0,{map:foto(piscinaUrl),emissive:0x39cfe0,emissiveMap:foto(piscinaUrl)}),.05,.85),sale:lit(std(0xffffff,.7,0,{map:sale(),emissive:0xffffff,emissiveMap:sale()}),.55,.75),tenda:std(0xf6efe2,.9,0,{side:T.DoubleSide,transparent:true,opacity:.72}),righello:std(0xe8ece8,.16,.05,{transparent:true,opacity:.42,side:T.DoubleSide,depthWrite:false,normalMap:cannettato(),normalScale:new T.Vector2(1.2,0)}),specchio:std(0xcfd8d8,.06,.92)}
 const X=scatole(i),E=scatole(e),TV=[3,3],DO=[2.2,2.2],LA=[2.4,2.4]
 // ---- hall: guscio ----
 K.pavimento(piano([[X0,X1,Z0,Z1-.1]],.004,[3,3]),polished(trav({r:.34}),.22))
 X(S.crema,X0-.05,X0,0,TOP+.3,Z0,Z1);X(S.trav,X0,X0+.3,0,TOP,-5.4,2.2,TV);X(S.noce,X0,X0+.08,0,TOP,Z0,-5.4,DO);X(S.noce,X0,X0+.08,0,TOP,2.2,Z1,DO)
 X(S.crema,X0,-19.6,0,TOP,Z0-.1,Z0+.02);X(S.noce,-19.6,-14.8,0,TOP,Z0,Z0+.12,DO);X(S.nero,-14.8,SCALA.x1+.3,0,TOP,Z0,Z0+.5,LA);X(S.noce,SCALA.x1+.3,X1,0,TOP,Z0,Z0+.1,DO)
 // lato destro: spa, vetrata sul mare
 {const a=SPAP[0]-SPAP[1],b=SPAP[0]+SPAP[1];X(S.noce,X1-.08,X1,0,SOP-.4,Z0,a,DO);X(S.noce,X1-.08,X1,0,SOP-.4,b,SU.z1,DO);X(S.noce,X1-.08,X1,2.7,SOP-.4,a,b,DO);X(S.crema,X1-.06,X1,SOP,TOP,Z0,SU.z1);X(S.trav,X1-.3,X1,0,TOP,SU.z1,-13.6,TV)
  const v=(z0,z1,y0,y1)=>{i(M.glass,pl(z1-z0,y1-y0).rotateY(H),X1-.1,(y0+y1)/2,(z0+z1)/2)},P=(z,w=.09)=>X(S.ferro,X1-.2,X1,0,TOP,z-w/2,z+w/2);v(-13.6,Z1,3.1,TOP);v(-13.6,MARE[0]-MARE[1],0,3);v(MARE[0]+MARE[1],Z1,0,3);for(const z of [-13.6,-10.6,MARE[0]-MARE[1],MARE[0]+MARE[1],-1.4,1.4,Z1-.05])P(z,z===-1.4?.09:.12);X(S.bronzo,X1-.24,X1+.04,2.95,3.3,-13.6,Z1);for(const y of [.05,TOP-.06])X(S.ferro,X1-.18,X1,y-.05,y+.05,-13.6,Z1)
  for(const s of [-1,1]){i(M.glass,pl(1.4,2.9).rotateY(H),X1+.02,1.48,MARE[0]+s*(MARE[1]+.66));X(S.ferro,X1-.02,X1+.05,0,2.95,MARE[0]+s*(MARE[1]+.02)-.03,MARE[0]+s*(MARE[1]+.02)+.03)}}
 // vetrata d'ingresso con pilastri scanalati
 for(const x of [-30,-18,-6,6]){X(S.nero,x-.42,x+.42,0,TOP,Z1-.78,Z1+.02,LA);for(let k=-3;k<=3;k++)X(S.scuro,x+k*.11-.012,x+k*.11+.012,0,TOP,Z1-.8,Z1-.775);for(const y of [1.95,2.5]){i(F.oro,cy(.05,.05,.03,14),x,y,Z1-.86);i(F.luceLed,cy(.034,.034,.5,12),x,(1.95+2.5)/2,Z1-.86)}}
 for(const [a,b] of [[-30,-18],[-18,-6],[-6,6],[6,X1]]){const n=Math.round((b-a)/3);i(M.glass,pl(b-a,TOP-3.2),(a+b)/2,(TOP+3.2)/2,Z1-.1);for(let k=0;k<=n;k++)X(S.ferro,a+(b-a)*k/n-.045,a+(b-a)*k/n+.045,k&&k<n&&Math.abs(a+(b-a)*k/n-PORTA)<1.6?3:0,TOP,Z1-.2,Z1-.02);X(S.bronzo,a,b,2.95,3.3,Z1-.24,Z1+.06);X(S.ferro,a,b,TOP-.1,TOP,Z1-.2,Z1)
  for(const [c,d] of a<PORTA&&b>PORTA?[[a,PORTA-1.5],[PORTA+1.5,b]]:[[a,b]])i(M.glass,pl(d-c,2.95),(c+d)/2,1.48,Z1-.1)}
 K.porta({x:PORTA,z:Z1-.1,w:3,h:2.94,m:S.ferro,oro:F.oro,raggio:3});K.porta({x:X1+.22,z:SPAP[0],w:1.7,h:2.6,a:H,m:S.bronzo,oro:F.oro,raggio:2.2})
 for(const [x,w] of [[-28.6,1.7],[4.4,1.6],[13,1.4]])telo(i,S.tenda,x,0,Z1-.95,w,TOP-.35)
 // soffitto: cornice chiara, cassettone di doghe con la luce nascosta
 X(S.bianco,X0,X1,TOP-.3,TOP-.02,Z0,Z0+2.4);X(S.bianco,X0,X1,TOP-.3,TOP-.02,Z1-2.2,Z1);X(S.bianco,X0,X0+2.4,TOP-.3,TOP-.02,Z0,Z1);X(S.bianco,X1-2.2,X1,TOP-.3,TOP-.02,Z0,Z1);X(S.soffitto,X0+2.2,X1-2,TOP-.02,TOP+.06,Z0+2.2,Z1-2,[2.4,2.4])
 for(const [a,b,c,d] of [[X0+2.4,X1-2.2,Z0+2.4,Z0+2.46],[X0+2.4,X1-2.2,Z1-2.26,Z1-2.2],[X0+2.4,X0+2.46,Z0+2.4,Z1-2.2],[X1-2.26,X1-2.2,Z0+2.4,Z1-2.2]])X(S.led,a,b,TOP-.12,TOP-.05,c,d)
 for(let x=X0+5;x<X1-3;x+=5)for(const z of [-17.5,-9,-.4])i(F.luceLed,cy(.05,.05,.02,12),x,TOP-.035,z)
 {const P=qui(i,-3.2,TOP,-7);A.spirale(grande(P,1.55),F,2.7)}for(const [x,z] of [[-22.6,-2],[7,-5.4]])A.spirale(qui(i,x,TOP,z),F,2.6)
 // ---- camino, reception ----
 X(S.trav,X0+.28,X0+1.2,0,.42,-5.4,2.2,TV);arreda(i,A.camino,F,FUOCO[0]-.18,.36,FUOCO[1],H,3.6);X(S.trav,X0+.28,X0+.62,2.6,TOP,-4.2,1,TV)
 arreda(i,A.banco,F,BANCO[0],0,BANCO[1],H);{const x=X0+.08,z0=-16,z1=-8;X(S.nero,x,x+.14,0,4.6,z0,z1,LA);X(S.led,x+.02,x+.1,4.6,4.66,z0,z1);const P=qui(i,x+.17,3.1,(z0+z1)/2,H);P(F.luceOro,pl(3.6,1.35));for(let k=0;k<2;k++)for(const s of [-1,1]){const z=(z0+z1)/2+s*2.6;X(F.noce,x+.14,x+.5,1.05+k*.62,1.09+k*.62,z-1,z+1);X(S.led,x+.16,x+.2,1.02+k*.62,1.04+k*.62,z-1,z+1);for(let j=0;j<5;j++)i(j%2?F.oro:F.trav,j%2?cy(.05,.07,.2,14):bx(.16,.24,.05+j*.01),x+.32,1.2+k*.62,z-.8+j*.4)}for(const s of [-1.6,1.6])arreda(i,A.vaso,F,x+.9,0,(z0+z1)/2+s*3.3,s,1.5)}
 // ---- parete nera con l'insegna, scala sospesa, ascensore ----
 {const P=qui(i,-10.2,5.35,Z0+.53);P(S.scuro,rb(4.4,1.7,.06,.02),0,0,.03);P(F.luceOro,pl(4.2,1.58),0,0,.075);P(S.led,bx(4.5,.03,.03),0,-.9,.02);P(S.led,bx(4.5,.03,.03),0,.9,.02)}
 arreda(i,A.scala_volante,F,SCALA.x0,0,(SCALA.z0+SCALA.z1)/2,-H);for(let k=0;k<4;k++)i(F.trav,rb(.9,.1,1.8,.02),SCALA.x0-.7-k*.0,.05-k*.04,(SCALA.z0+SCALA.z1)/2);arreda(i,A.vaso,F,-6,0,-19.1,0,1.2);arreda(i,A.vaso,F,-13.8,0,-20.7,1,1.9)
 const lift=(y,h)=>{const P=qui(i,ASC.x,y,Z0+.13);P(S.nero,tiled(3.2,h,.14,LA),0,h/2,.07);P(F.oro,bx(1.7,2.5,.04),0,1.25,.15);for(const s of [-1,1])P(F.bronzo,rb(.74,2.32,.04,.01),s*.385,1.17,.18);P(S.scuro,bx(.012,2.3,.01),0,1.17,.205);P(F.oro,rb(.12,.3,.03,.01),1.2,1.2,.15);P(F.luceLed,cy(.02,.02,.02,12).rotateX(H),1.2,1.25,.175);P(F.luceLed,bx(.5,.07,.02),0,2.68,.15)};lift(0,3.2)
 // ---- soppalco e bar ----
 X(S.bianco,SU.x0,X1,SOP-.42,SOP-.02,Z0,SU.z1);X(S.led,SU.x0,X1,SOP-.44,SOP-.42,SU.z1-.3,SU.z1-.22);K.pavimento(piano([[SU.x0,X1,Z0+.1,SU.z1]],SOP,[1.6,1.6]),std(0xb58c66,.46,0,{map:foto(spinaUrl)}))
 vetro(i,M,F,[SU.x0,SCALA.z1],[SU.x0,SU.z1],SOP);vetro(i,M,F,[SU.x0,SU.z1],[X1,SU.z1],SOP);X(F.oro,SU.x0-.03,SU.x0+.03,SOP-.42,SOP,SCALA.z0,SU.z1)
 {for(let k=0;k<6;k++){const x=SU.x0+1.4+k*2.9;X(F.noce,x-1.3,x+1.3,SOP,SOP+2.7,Z0+.1,Z0+.16);for(let j=0;j<5;j++){X(F.noce,x-1.3,x+1.3,SOP+.35+j*.5,SOP+.39+j*.5,Z0+.12,Z0+.46);X(S.led,x-1.25,x+1.25,SOP+.33+j*.5,SOP+.345+j*.5,Z0+.4,Z0+.42);const r=dice(k*9+j);for(let b=-1.15;b<1.1;){const w=.035+r()*.05,h=.24+r()*.12;if(r()<.8)i([F.cuoio,F.verde,F.pelle,F.sabbia,F.lino][Math.floor(r()*5)],bx(w*.92,h,.2),x+b,SOP+.39+j*.5+h/2,Z0+.3);else if(r()<.4)i(F.oro,new T.SphereGeometry(.07,12,10),x+b,SOP+.46+j*.5,Z0+.3);b+=w}}for(const s of [-1.3,1.3])X(F.noce,x+s-.025,x+s+.025,SOP,SOP+2.7,Z0+.1,Z0+.48)}}
 arreda(i,A.tavolino,F,8.2,SOP,-15.6);for(const [x,z,a,c] of [[6.2,-17.2,.5,1],[8.2,-17.2,0,0],[10.2,-15.6,PI,2],[10.2,-17.4,-.6,0]])arreda(i,A.poltrona,F,x,SOP,z,a,c);arreda(i,A.vaso,F,12.8,SOP,-20.6,0,1.8);arreda(i,A.vaso,F,-3.4,SOP,-15.6,1,1.5)
 X(S.nero,2.6,8.4,0,SOP-.42,Z0+.1,Z0+.16,LA);arreda(i,A.bar,F,BAR[0],0,BAR[1]);for(const x of SGAB)arreda(i,A.sgabello,F,x,0,-18.75,PI);for(const x of [3.6,5.5,7.4]){i(F.oro,cy(.004,.004,.9,6),x,SOP-.87,BAR[1]);i(F.luceOnice,cy(.06,.12,.26,20),x,SOP-1.4,BAR[1])}
 for(const [x,z] of [[1.4,-21],[-28.8,-20.6],[-20.6,-20.8],[-28.6,2.6],[-16.6,2.7],[-7.2,2.7],[12.8,2.8]])arreda(i,A.vaso,F,x,0,z,x,2.1+(Math.abs(x)%3)*.12)
 // ---- centro della hall: tavolo tondo di marmo con le composizioni di verde, su un tappeto rotondo ----
 {const P=qui(i,-12,0,-10.2);K.pavimento(new T.CircleGeometry(2.9,64).rotateX(-H).translate(-12,.012,-10.2),S.tappeto);P(S.marmo,cy(1.05,1.05,.06,56),0,.8,0);P(F.oro,cy(1.06,1.06,.02,56),0,.76,0);P(S.nero,cy(.34,.5,.75,40),0,.375,0);P(F.oro,cy(.52,.52,.03,40),0,.015,0);arreda(i,A.vaso,F,-12,.83,-10.2,0,1.5);for(const [x,z,h] of [[-.62,.4,.34],[.66,.3,.26],[.1,-.68,.3]]){P(F.oro,cy(.09,.12,h,20),x,.83+h/2,z);P(F.luceAmbra,cy(.05,.05,.05,14),x,.85+h,z)}for(const k of [0,1,2])P([S.scuro,S.noce,S.trav][k],rb(.34-.03*k,.035,.26-.02*k,.006),-.2,.85+k*.036,.72,k*.2)}
 // ---- salotti ----
 const lume=(x,y,z)=>{i(F.oro,cy(.05,.06,.02,16),x,y+.01,z);i(F.oro,cy(.008,.008,.24,8),x,y+.13,z);i(F.oro,cy(.03,.09,.07,18),x,y+.27,z);i(F.luceLed,cy(.07,.07,.008,16),x,y+.234,z)}
 SALOTTI.forEach(([x,z,d,p],n)=>{K.pavimento(piano([[x-3.3,x+3.3,z-(d?3:2.8),z+(d>1?3:2.8)]],.012,[2.2,2.2]),S.tappeto);arreda(i,A.tavolino,F,x,0,z);lume(x+.1,.47,z-.12);if(d)arreda(i,A.divano_curvo,F,x,0,z,0);if(d>1)arreda(i,A.divano_curvo,F,x,0,z,PI);p.forEach((r,j)=>{const a=r*H;arreda(i,A.poltrona,F,x-Math.sin(a)*2.2,0,z-Math.cos(a)*2.2,a,(n+j)%2)});i(F.cristallo,cy(.03,.02,.14,10),x-.2,.54,z+.15)})
 // quadri grandi astratti sulle doghe
 for(const [x,y,z,a,n] of [[X0+.12,3.4,-19,H,0],[1.2,5.2,Z0+.5,0,1]].slice(0,1)){const P=qui(i,x,y,z,a);P(F.bronzo,rb(2.5,3.4,.06,.02));P(std(0xffffff,.8,0,{map:astratto(n)}),pl(2.36,3.26),0,0,.035)}
 // ---- terrazza della piscina ----
 terrazza()
 spa()
 attico()
 function terrazza(){
  const PT=std(0xe7dcc9,.62,0,{map:foto(travUrl)}),W=acqua(K),D=(m,g,x,y,z,...r)=>e(m,g,x,y,z,...r),Z=-14
  // solaio: fronti in travertino, piano a lastre
  for(const [a,b,c,d] of [[14.5,42.4,Z,SALE[2]],[SALE[1],42.4,SALE[2],SALE[3]],[14.5,42.4,SALE[3],V.z0],[14.5,V.x0,V.z0,V.z1],[V.x1,42.4,V.z0,V.z1]]){E(PT,a,b,0,DK-.06,c,d,TV);e(PT,rettangolo(a,b,c,d),0,DK,0)}
  for(const [a,b,c,d] of [[14.5,14.56,Z1,V.z1],[V.x0-.3,V.x0,V.z0,V.z1],[V.x1,V.x1+.3,V.z0,V.z1],[V.x0,V.x1,V.z0-.3,V.z0]])E(M.marmo,a,b,DK-.02,DK+.012,c,d)
  // scalini: verso la hall, verso il giardino, dentro l'acqua
  const n=6;for(let k=0;k<n;k++){const y=DK*(k+1)/n;E(PT,SALE[0]+(SALE[1]-SALE[0])*k/n,SALE[1],0,y,SALE[2],SALE[3],TV);E(PT,SCENDE[0],SCENDE[1],0,DK-DK*k/n-.0,V.z1+(SCENDE[3]-V.z1)*k/n,V.z1+(SCENDE[3]-V.z1)*(k+1)/n,TV);E(S.mosaico,GRADINI[0],GRADINI[1],0,DK-DK*k/n-.004,GRADINI[2]+(GRADINI[3]-GRADINI[2])*k/n,GRADINI[2]+(GRADINI[3]-GRADINI[2])*(k+1)/n,[1.6,1.6]);for(const [a,b,c,d,h] of [[SCENDE[0]+.1,SCENDE[1]-.1,V.z1+(SCENDE[3]-V.z1)*(k+1)/n,V.z1+(SCENDE[3]-V.z1)*(k+1)/n+.015,DK-DK*k/n-.06]])E(G.luceLed,a,b,h,h+.02,c,d)}
  for(const s of [GRADINI[1]+.05]){const q=new T.CatmullRomCurve3([[0,0,-.6],[0,.85,-.55],[0,.85,-.2],[0,.1,2.1],[0,-.5,2.2]].map(v=>new T.Vector3(...v)));e(G.acciaio,new T.TubeGeometry(q,24,.022,8),s,DK,GRADINI[2])}
  // vasca: mosaico, bordo a sfioro di vetro verso il mare, lama d'acqua e canaletta
  e(S.mosaico,rettangolo(V.x0,V.x1,V.z0,V.z1,2.4),0,.03,0);for(const [x,a] of [[V.x0+.01,H],[V.x1-.01,-H]])e(S.mosaico,muro(V.z1-V.z0,DK,2.4),x,DK/2,(V.z0+V.z1)/2,a);e(S.mosaico,muro(V.x1-V.x0,DK,2.4),(V.x0+V.x1)/2,DK/2,V.z0+.01)
  e(M.glass,bx(V.x1-V.x0,DK-.1,.1),(V.x0+V.x1)/2,(DK-.1)/2,V.z1);e(W,muro(V.x1-V.x0,DK-.08,3),(V.x0+V.x1)/2,(DK-.08)/2,V.z1+.08);E(PT,V.x0-.2,V.x1+.2,0,.22,V.z1+1.1,V.z1+1.3,TV);e(W,rettangolo(V.x0,V.x1,V.z1+.05,V.z1+1.1,3),0,.13,0);E(G.luceLed,V.x0,V.x1,.02,.05,V.z1+.1,V.z1+.13)
  for(const [a,b,c,d] of [[V.x0,PONTE[0],V.z0,V.z1],[PONTE[1],V.x1,V.z0,V.z1],[PONTE[0],PONTE[1],BUCA[1]+2.7,V.z1]])e(W,rettangolo(a,b,c,d,3),0,DK-.09,0)
  const spot=lit(std(0xffffff,.3,0,{emissive:0xe8ffff}),.2,2.6);for(let z=0;z<21;z+=3.4)for(const [x,a] of [[V.x0+.03,H],[V.x1-.03,-H]])e(spot,cy(.12,.12,.03,18).rotateX(H),x,.45,z,a)
  // passerella e salotto del fuoco immersi
  for(let k=0;k<8;k++){const z=PONTE[2]+.62+k*1.2;e(M.marmo,rb(1.75,.09,1.06,.02),(PONTE[0]+PONTE[1])/2,DK-.045,z);E(PT,28,29,0,DK-.09,z-.3,z+.3,TV)}
  const fiamme=[];e(PT,cy(2.7,2.7,DK-.5,48,1,true),BUCA[0],(DK-.5)/2,BUCA[1]);e(G.luceLed,new T.TorusGeometry(2.72,.012,6,56).rotateX(H),BUCA[0],DK-.14,BUCA[1])
  const anima=(fn,x,y,z,a=0,...r)=>{for(const g of Object.values(K.anima(e,fn,G,x,y,z,a,...r)).flat())fiamme.push(g)}
  anima(A.conversazione,BUCA[0],DK,BUCA[1],PI,2.15);for(const [x,z] of BRACI){E(PT,x-.45,x+.45,0,.46,z-.45,z+.45,TV);anima(A.braciere,x,.45,z)}
  K.passo((time,dt,d)=>{if(d>320)return;fiamme.forEach((g,k)=>{g.scale.y=.86+.2*Math.sin(time*9+k*2.1)+.1*Math.sin(time*17+k);g.scale.x=.96+.06*Math.sin(time*7+k*1.3)})})
  // gazebi, lettini, ombrelloni bianchi, tavolini
  GAZEBI.forEach(z=>arreda(e,A.gazebo,G,16.6,DK,z,H));LETTI.forEach((z,k)=>{arreda(e,A.lettino,G,40.1,DK,z,-H);if(k%2===0){e(G.trav,cy(.2,.17,.4,20),40.2,DK+.2,z+1.1);e(G.cristallo,cy(.03,.025,.12,10),40.2,DK+.46,z+1.1)}});OMBRE.forEach(z=>ombra(e,G,41.4,DK,z))
  for(const [x,z] of PRANZO){arreda(e,A.tavolino,G,x,DK,z);e(G.luceLed,cy(.05,.05,.1,12),x,DK+.53,z);for(const [a,b,r,c] of [[-2,0,H,0],[2,0,-H,0],[0,-2,0,1]])arreda(e,A.poltrona,G,x+a,DK,z+b,r,c);ombra(e,G,x+1.4,DK,z-1.7,1.9)}
  for(const [x,z,h] of [[15.4,-12.6,1.7],[29.6,-13.2,1.5],[39.9,-12.8,1.9],[19.2,-3.9,1.3],[37.9,-3.9,1.4],[15.4,20.9,1.6],[38,21.2,1.3]])arreda(e,A.vaso,G,x,DK,z,x,h);for(const [x,z] of VESPER.palms.filter(p=>p[3]>1).map(p=>p)){e(M.concio,rb(1.3,.34,1.3,.06),x,DK+.17,z);e(S.scuro,bx(1.14,.02,1.14),x,DK+.345,z);for(const s of [-.5,.5])e(G.luceAmbra,cy(.05,.06,.07,12),x+s,DK+.38,z+.5)}
  for(const [x,z] of [[19.7,1.8],[19.7,6.8],[19.7,11.8],[37.3,3.4],[37.3,10],[37.3,16.6],[25,-3.7],[32,-3.7]]){e(G.ferro,bx(.1,.36,.1),x,DK+.18,z);e(G.luceAmbra,bx(.08,.12,.08),x,DK+.3,z)}
  // parapetti di vetro
  for(const [a,b] of [[[42.3,Z],[42.3,V.z1]],[[V.x1+.1,V.z1],[42.3,V.z1]],[[14.6,V.z1],[SCENDE[0],V.z1]],[[SCENDE[1],V.z1],[V.x0-.1,V.z1]],[[14.6,Z1+.3],[14.6,V.z1]]])vetro(e,M,G,a,b,DK);for(const x of [SCENDE[0],SCENDE[1]])e(G.oro,bx(.04,.04,2.3),x,DK*.5+.92,V.z1+1,0,Math.atan2(DK,2))
 }
 function spa(){
  const {x0,x1,z0,z1,h}=SPA,Q=SAUNA;K.pavimento(piano([[x0-.4,x1,z0,z1]],.004,[3,3]),polished(trav({c:0xd9c9b2,r:.4}),.14))
  X(S.trav,x0-.02,x0+.06,0,h,z0,SPAP[0]-SPAP[1],TV);X(S.trav,x0-.02,x0+.06,0,h,SPAP[0]+SPAP[1],z1,TV);X(S.trav,x0-.02,x0+.06,2.7,h,SPAP[0]-SPAP[1],SPAP[0]+SPAP[1],TV);X(S.noce,x0,Q.x,0,h,z0,z0+.1,DO);X(S.noce,x0,Q.x,h,h+.06,z0,z1,DO);for(const z of [z0+.2,z1-.2])X(S.led,x0+.2,Q.x-.2,h-.05,h-.02,z-.03,z+.03)
  // finestra sulla terrazza
  const finestra=(a,b,y0,y1,n)=>{X(S.trav,a,b,0,y0,z1-.1,z1,TV);X(S.trav,a,b,y1,h,z1-.1,z1,TV);i(M.glass,pl(b-a,y1-y0),(a+b)/2,(y0+y1)/2,z1-.05);for(let k=0;k<=n;k++)X(S.ferro,a+(b-a)*k/n-.035,a+(b-a)*k/n+.035,y0,y1,z1-.12,z1+.02);for(const y of [y0,y1])X(S.ferro,a,b,y-.035,y+.035,z1-.12,z1+.02)};X(S.trav,x0,x0+1,0,h,z1-.1,z1,TV);finestra(x0+1,Q.x-1,DK+.06,3,4);X(S.trav,Q.x-1,Q.x+.9,0,h,z1-.1,z1,TV);finestra(Q.x+.9,x1-.7,DK+.06,3.05,3);X(S.cedro,x1-.7,x1,0,h,z1-.1,z1,DO)
  // vasca idromassaggio, chaise longue, banco delle tisane, asciugamani
  {const [x,z,r]=IDRO,w=acqua(K,0x55cfd8,.5);i(S.trav,cy(r+.05,r+.05,.62,48,1,true),x,.31,z);i(S.marmo,new T.RingGeometry(r-.3,r+.12,56).rotateX(-H),x,.63,z);i(S.marmo,cy(r+.12,r+.12,.05,48,1,true),x,.605,z);i(S.mosaico,cy(r-.3,r-.3,.5,48,1,true).scale(-1,1,1),x,.38,z);i(w,new T.CircleGeometry(r-.3,40).rotateX(-H),x,.56,z);i(S.mosaico,new T.CircleGeometry(r-.3,40).rotateX(-H),x,.14,z);for(let k=0;k<2;k++)i(S.trav,rb(1.5,.2,.4,.02),x,.1+k*.2,z+r+.62-k*.38);vapore(K,x,.5,z,.8,5)}
  for(const x of CHAISE)arreda(i,A.lettino,F,x,0,-17.1);for(const x of [19.6,24.4]){i(F.trav,cy(.2,.17,.42,20),x,.21,-17.4);i(F.luceAmbra,cy(.045,.045,.09,12),x,.47,-17.4)}
  X(F.noce,15.4,17.5,0,.95,-25.6,-25);X(S.marmo,15.3,17.6,.95,1.01,-25.7,-24.9);i(F.oro,cy(.08,.1,.2,18),16,1.11,-25.3);for(let k=0;k<4;k++)i(F.cristallo,cy(.04,.03,.09,12),16.5+k*.14,1.055,-25.2);X(F.noce,27.3,Q.x-.1,0,2.3,z0+.1,z0+.5);for(let j=0;j<4;j++){X(S.led,27.4,Q.x-.2,.5+j*.5,.52+j*.5,z0+.48,z0+.5);for(let k=0;k<4;k++)for(let a=0;a<2;a++)i(a?F.lino:F.sabbia,cy(.075,.075,.42,14).rotateX(H),27.6+k*.46,.22+j*.5+a*.13,z0+.52)}
  arreda(i,A.vaso,F,28.6,0,-15.4,0,1.7);arreda(i,A.vaso,F,15.2,0,-15.4,1,1.6);arreda(i,A.vaso,F,20,0,-27.2,1,1.9);for(const x of [17.6,22,26.4]){i(F.oro,cy(.005,.005,.6,6),x,h-.3,-21);i(F.luceOnice,new T.SphereGeometry(.16,20,14),x,h-.72,-21)}
  // sauna: cedro, lavagna e sale illuminato, panche curve, stufa con le pietre
  {const a=Q.x+.1,b=x1,c=Q.z,d=z1-.1,[sx,sz]=Q.centro;X(S.cedro,a,b,0,h,c,c+.08,DO);X(S.cedro,b-.08,b,0,h,c,d,DO);X(S.cedro,a,b,h-.02,h+.04,c,d,DO);X(S.cedro,a-.12,a-.04,0,h,c,Q.porta-.6,DO);X(S.cedro,a-.12,a-.04,2.3,h,Q.porta-.6,Q.porta+.6,DO);i(M.glass,pl(d-Q.porta-.6,h-.1).rotateY(H),a-.08,h/2,(Q.porta+.6+d)/2);for(const z of [Q.porta+.6,-17.2,d])X(S.ferro,a-.13,a-.03,0,h,z-.035,z+.035)
   X(S.nero,sx-3.6,sx-2.5,0,h,c+.06,c+.2,LA);for(const s of [-1,1])X(S.sale,sx-3.05+s*.78-.22,sx-3.05+s*.78+.22,.05,h-.05,c+.06,c+.16);X(S.nero,b-.22,b-.06,0,h,-18.6,d,LA);X(S.led,a,b,h-.1,h-.07,c+.1,c+.14);X(S.led,b-.26,b-.22,h-.12,h-.08,c,d)
   arreda(i,A.sauna,F,sx,0,sz);arreda(i,A.stufa,F,Q.stufa[0],0,Q.stufa[1]);vapore(K,Q.stufa[0],.8,Q.stufa[1],.25,6);{const P=qui(i,sx+1.6,1.75,c+.1);P(F.cedro,rb(2.6,.34,.05,.012));P(std(0x3a2414,.8,0,{map:scritta('MAISON VESPER · WELLNESS & SPA'),transparent:true,...steso(3)}),pl(2.4,.2),0,0,.03)}
   {const P=qui(i,sx+3.6,2.2,c+.1);P(F.oro,cy(.16,.16,.05,28).rotateX(H));P(F.lino,cy(.14,.14,.055,28).rotateX(H));P(S.scuro,bx(.012,.1,.004),.02,.03,.032,0,0,-.6)}arreda(i,(P,m)=>{P(m.cedro,cy(.19,.16,.26,22),0,.13,0);for(const y of [.05,.2])P(m.acciaio,new T.TorusGeometry(.18,.008,6,26).rotateX(H),0,y,0);P(m.noce,cy(.012,.012,.6,8),.1,.32,0,0,0,-.5)},F,33.2,0,-18.5)}
  X(S.trav,Q.x,x1,0,h,z0,Q.z-.02,TV)
 }
 function attico(){
  const u=SUITE,y=AT,h=u.h,XA=(m,a,b,c,d,f,g,per)=>X(m,a,b,y+c,y+d,f,g,per)
  K.pavimento(piano([[u.x0,u.x1,u.z0,u.z1]],y,[1.6,1.6]),polished(std(0x9c714e,.42,0,{map:foto(noceUrl)}),.08));K.pavimento(piano([[u.x0,u.x1,u.z1,u.zt]],y,[3,3]),trav({r:.6}))
  XA(S.noce,u.x0,u.x1,0,h,u.z0,u.z0+.1,DO);XA(S.noce,u.x0,u.x0+.1,0,h,u.z0,u.z1,DO);XA(S.nero,u.x1-.1,u.x1,0,h,u.z0,u.z1,LA);XA(S.bianco,u.x0,u.x1,h-.02,h+.1,u.z0,u.z1);XA(S.soffitto,u.x0+1.4,u.x1-1.4,h-.05,h-.02,u.z0+1.4,u.z1-1.3,[2.4,2.4]);XA(S.bianco,u.x0,u.x1,h-.24,h-.02,u.z0,u.z0+1.2);XA(S.bianco,u.x0,u.x1,h-.24,h-.02,u.z1-1.1,u.z1);XA(S.bianco,u.x0,u.x0+1.2,h-.24,h-.02,u.z0,u.z1);XA(S.bianco,u.x1-1.2,u.x1,h-.24,h-.02,u.z0,u.z1)
  for(const [a,b,c,d] of [[u.x0+1.2,u.x1-1.2,u.z0+1.2,u.z0+1.25],[u.x0+1.2,u.x1-1.2,u.z1-1.15,u.z1-1.1],[u.x0+1.2,u.x0+1.25,u.z0+1.2,u.z1-1.1],[u.x1-1.25,u.x1-1.2,u.z0+1.2,u.z1-1.1]])XA(S.led,a,b,h-.12,h-.07,c,d)
  lift(y,h-.1);A.spirale(qui(i,-13.4,y+h,-14.6),F,1.9)
  // vetrata scorrevole aperta al centro, tende ai lati
  for(const [a,b] of [[u.x0,-19.4],[-14.6,u.x1]]){i(M.glass,pl(b-a,h-.1),(a+b)/2,y+h/2,u.z1);const n=Math.round((b-a)/3.2);for(let k=0;k<=n;k++)XA(S.ferro,a+(b-a)*k/n-.04,a+(b-a)*k/n+.04,0,h,u.z1-.06,u.z1+.06)}XA(S.ferro,u.x0,u.x1,h-.12,h,u.z1-.08,u.z1+.08);XA(S.ferro,-19.4,-14.6,.0,.012,u.z1-.08,u.z1+.08);for(const [x,w] of [[u.x0+.9,1.5],[u.x1-.9,1.5]])telo(i,S.tenda,x,y,u.z1-.35,w,h-.1)
  // camera: letto contro le doghe, panchetta, tappeto
  K.pavimento(piano([[LETTO[0]-2.6,LETTO[0]+2.6,-20.8,-16.8]],y+.008,[2.2,2.2]),S.tappeto);arreda(i,A.letto,F,LETTO[0],y,LETTO[1]);i(F.boucle,rb(1.7,.16,.5,.06),LETTO[0],y+.42,LETTO[1]+1.55);for(const s of [-.7,.7])i(F.oro,bx(.03,.34,.4),LETTO[0]+s,y+.17,LETTO[1]+1.55);XA(S.led,LETTO[0]-2,LETTO[0]+2,1.42,1.45,u.z0+.12,u.z0+.16)
  // bagno di marmo dietro il vetro cannettato
  K.pavimento(piano([[BAGNO.x,u.x1-.1,u.z0,BAGNO.z]],y+.006,[2.4,2.4]),polished(std(0xffffff,.18,0,{map:foto(marmoUrl)}),.2));XA(S.marmo,BAGNO.x,u.x1-.1,0,h-.24,u.z0+.1,u.z0+.16,[2.4,2.4]);XA(S.marmo,u.x1-.16,u.x1-.1,0,h-.24,u.z0,BAGNO.z,[2.4,2.4]);i(S.righello,pl(3.4,h-.3).rotateY(H),BAGNO.x,y+h/2-.1,-20.3);i(S.righello,pl(u.x1-BAGNO.x-.1,h-.3),(u.x1+BAGNO.x)/2,y+h/2-.1,BAGNO.z);for(const z of [u.z0+.1,-18.6])XA(F.oro,BAGNO.x-.03,BAGNO.x+.03,0,h-.24,z-.03,z+.03);for(const x of [BAGNO.x,-4.2,u.x1-.13])XA(F.oro,x-.03,x+.03,0,h-.24,BAGNO.z-.03,BAGNO.z+.03);arreda(i,A.lavabo,F,-3.5,y,u.z0+.5);arreda(i,A.vasca,F,-4.4,y,-17.7,0)
  // camino e insegna, salotto, minibar
  {const P=qui(i,u.x1-.42,y,-12.8,-H);A.camino((m,g,...r)=>m===F.luceOro?0:P(m,g,...r),F,3.6);P(F.luceOro,pl(2.7,1.02),0,2.05,.22);P(F.trav,rb(5.4,.36,.7,.02),0,.18,.0);const f=A.camino(()=>0,F,3.6);for(const q of f.fiamma.pieces)P(q[0],q[1],q[2],q[3],q[4],q[5],q[6],q[7])}
  K.pavimento(piano([[DIVANO[0]-3.3,DIVANO[0]+3.3,DIVANO[1]-2.7,DIVANO[1]+2.4]],y+.008,[2.2,2.2]),S.tappeto);arreda(i,A.divano_curvo,F,DIVANO[0],y,DIVANO[1]);arreda(i,A.tavolino,F,DIVANO[0],y,DIVANO[1]);arreda(i,A.poltrona,F,DIVANO[0]-2.2,y,DIVANO[1],H,1);arreda(i,A.poltrona,F,DIVANO[0]+2.2,y,DIVANO[1],-H,2);lume(DIVANO[0]+.12,y+.47,DIVANO[1]);i(F.acciaio,cy(.1,.08,.2,20),DIVANO[0]-.18,y+.55,DIVANO[1]+.05);i(F.bottiglia,cy(.03,.036,.3,12),DIVANO[0]-.18,y+.7,DIVANO[1]+.05,0,.2)
  XA(F.noce,u.x0+.1,u.x0+.7,0,.9,-17,-13.8);XA(S.marmo,u.x0+.1,u.x0+.74,.9,.95,-17.05,-13.75);for(let j=0;j<3;j++){XA(F.noce,u.x0+.1,u.x0+.42,1.4+j*.5,1.43+j*.5,-17,-13.8);XA(S.led,u.x0+.38,u.x0+.4,1.38+j*.5,1.4+j*.5,-17,-13.8);for(let k=0;k<9;k++)i(k%3?F.bottiglia:F.whisky,cy(.03,.036,.26,10),u.x0+.28,y+1.56+j*.5,-16.8+k*.36)}{const P=qui(i,u.x0+.13,y+1.75,-10.9,H);P(F.bronzo,rb(2.2,1.5,.05,.015));P(std(0xffffff,.8,0,{map:astratto(3)}),pl(2.08,1.38),0,0,.03)}arreda(i,A.vaso,F,u.x0+.8,y,-19.8,0,1.9)
  // terrazza: piscina privata, divano, tavolo di fuoco, ulivi, parapetto
  // la vasca privata è quella dell'edificio (vesperesterno.js)
  {const s=[-23.2,-5.1];i(F.noce,rb(1.05,.2,2.5,.03),s[0],y+.14,s[1]);i(F.lino,rb(1,.2,2.44,.07),s[0],y+.34,s[1]);i(F.lino,rb(.24,.46,2.44,.08),s[0]-.42,y+.62,s[1]);for(const z of [-.8,0,.8])i(F.sabbia,rb(.16,.42,.5,.07),s[0]-.24,y+.62,s[1]+z,0,0,.2);i(S.nero,rb(.9,.42,.9,.03),-20.6,y+.21,s[1]);i(F.carbone,cy(.26,.26,.02,24),-20.6,y+.43,s[1]);for(const r of [0,.8,1.6,2.4])i(F.luceFuoco,pl(.5,.42),-20.6,y+.62,s[1],r)}
  for(const [x,z] of [[u.x0+.8,u.zt-.8],[-14.2,u.zt-.7],[u.x1-.8,-7.7]])arreda(i,A.vaso,F,x,y,z,x,1.9);vetro(i,M,F,[u.x0,u.zt],[VPOOL[0]-.1,u.zt],y);vetro(i,M,F,[u.x0,u.z1],[u.x0,u.zt],y);vetro(i,M,F,[u.x1,u.z1],[u.x1,VPOOL[2]],y)
 }
}
/** rettangolo orizzontale e lastra verticale con la trama in metri */
const rettangolo=(a,b,c,d,p=3)=>geo([a,0,d,b,0,d,b,0,c,a,0,d,b,0,c,a,0,c],[0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0],[[a,d],[b,d],[b,c],[a,d],[b,c],[a,c]].flatMap(([x,z])=>[x/p,-z/p])),muro=(w,h,p=3)=>{const g=pl(w,h),u=g.attributes.uv;for(let k=0;k<u.count;k++)u.setXY(k,u.getX(k)*w/p,u.getY(k)*h/p);return g}
/** parapetto di vetro con il corrimano d'ottone da a a b [x,z] */
function vetro(P,M,F,[x0,z0],[x1,z1],y){const l=Math.hypot(x1-x0,z1-z0),a=Math.atan2(-(z1-z0),x1-x0),Q=qui(P,(x0+x1)/2,y,(z0+z1)/2,a),n=Math.max(1,Math.round(l/1.6));for(let k=0;k<n;k++)Q(M.glass,pl(l/n-.03,1),-l/2+(k+.5)*l/n,.52,0);Q(F.oro,bx(l,.035,.05),0,1.04,0);Q(F.bronzo,bx(l,.06,.06),0,.02,0)}
/** tenda leggera a pieghe */
function telo(P,m,x,y,z,w,h){const p=[],u=[],n=Math.round(w*14);for(let k=0;k<n;k++){const f=q=>[x-w/2+w*q/n,z+Math.sin(q*.95)*.075],[a,b]=f(k),[c,d]=f(k+1);p.push(a,y,b,c,y,d,c,y+h,d,a,y,b,c,y+h,d,a,y+h,b);u.push(0,0,1,0,1,1,0,0,1,1,0,1)}P(m,geo(p,null,u))}
/** ombrellone quadrato bianco da terrazza */
function ombra(P,G,x,y,z,r=1.55){P(G.trav,rb(.5,.1,.5,.03),x,y+.05,z);P(G.noce,cy(.03,.035,2.7,12),x,y+1.35,z);const h=2.62,q=[];for(let k=0;k<4;k++){const a=k*H+H/2,b=a+H,A1=[Math.sin(a)*r*1.35,-.5,Math.cos(a)*r*1.35],B1=[Math.sin(b)*r*1.35,-.5,Math.cos(b)*r*1.35];q.push(0,0,0,...A1,...B1);q.push(...A1,A1[0],-.68,A1[2],...B1,...B1,A1[0],-.68,A1[2],B1[0],-.68,B1[2])}P(G.tenda,geo(q,null,q.flatMap((v,k)=>k%3?[]:[0,0])),x,y+h+.1,z);P(G.noce,new T.SphereGeometry(.05,10,8),x,y+h+.14,z)}
function tappeto(){return tex(512,512,c=>{const r=dice(41);c.fillStyle='#d8cbb8';c.fillRect(0,0,512,512);for(let k=0;k<9000;k++){c.fillStyle=r()<.5?'rgba(90,72,52,.07)':'rgba(255,250,240,.1)';c.fillRect(r()*512,r()*512,2+r()*5,1+r()*2)}for(let k=0;k<26;k++){c.fillStyle='rgba(120,98,74,.05)';c.beginPath();c.ellipse(r()*512,r()*512,30+r()*80,20+r()*50,r()*3,0,7);c.fill()}},1)}
let saleT=null
function sale(){return saleT??=tex(256,1024,c=>{const r=dice(19);c.fillStyle='#7a3412';c.fillRect(0,0,256,1024);for(let j=0;j<12;j++)for(let k=0;k<2;k++){const g=c.createLinearGradient(k*128,j*85,k*128+128,j*85+85),a=['#ffcf9a','#ff9b5c','#f07a3c','#ffe0bd'];g.addColorStop(0,a[Math.floor(r()*4)]);g.addColorStop(.5,a[Math.floor(r()*4)]);g.addColorStop(1,a[Math.floor(r()*4)]);c.fillStyle=g;c.fillRect(k*128+2-(j%2)*30,j*85+2,124,81);for(let q=0;q<9;q++){c.strokeStyle='rgba(255,240,225,'+r()*.4+')';c.lineWidth=1+r()*4;c.beginPath();const y=j*85+r()*80;c.moveTo(k*128,y);c.lineTo(k*128+128,y+r()*40-20);c.stroke()}}})}
function cannettato(){const t=tex(64,4,(c,W,Q)=>{for(let x=0;x<W;x++){const n=Math.sin(x/W*2*PI*4);c.fillStyle='rgb('+Math.round(128+n*110)+',128,255)';c.fillRect(x,0,1,Q)}},1);t.repeat.set(16,1);t.colorSpace=T.NoColorSpace;return t}
function astratto(n){return tex(768,1024,(c,W,Q)=>{const r=dice(60+n);c.fillStyle='#e9dfcd';c.fillRect(0,0,W,Q);for(let k=0;k<70;k++){c.fillStyle=['rgba(24,30,38,.5)','rgba(176,132,70,.42)','rgba(236,228,212,.6)','rgba(96,84,70,.35)','rgba(58,78,92,.4)'][Math.floor(r()*5)];c.beginPath();let x=r()*W,y=r()*Q;c.moveTo(x,y);for(let j=0;j<4;j++)c.bezierCurveTo(x+=r()*300-150,y+=r()*300-150,x+=r()*260-130,y+=r()*300-150,x+=r()*200-100,y+=r()*200-100);c.fill()}for(let k=0;k<400;k++){c.fillStyle='rgba(255,250,240,'+r()*.12+')';c.fillRect(r()*W,r()*Q,r()*90,1+r()*3)}})}
const scritta=s=>tex(1200,100,(c,W,Q)=>{c.clearRect(0,0,W,Q);riga(c,s,W/2,Q/2,58,'#2a180c',1120,'center',700)})
export const vesperIn=luogo(VESPER,build,{dentro:190,fuori:1200,cielo:.3,auto:[['revuelto',0xf0b400,-24.6,21,-150],['aventador',0x2f9a2a,-19.6,14.6,-150],['gt3rs',0x9ea2a6,-2.4,16.6,160],['urus',0x17181a,2.6,24.4,-120]],buio:[[-8,3.4,Z1-.5,44,6.6],[X1-.5,3.4,-5,18,6.6,H]]})
