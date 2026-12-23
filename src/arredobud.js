import * as T from 'three';
import {rb,bx,cy,pl,tex,std,tiled,dice} from './cantiere.js';
import {foto} from './superfici.js';
import {legno as trama} from './telebud.js';
import woodUrl from './assets/city/legno_d.jpg';
import brickUrl from './assets/astra/mattoni.jpg';
import stoneUrl from './assets/land/pietra_d.jpg';

const PI=Math.PI,TA=2*PI,H=PI/2;
export const LUCI=['brace','vetro','fiamma'];
let cache;

// Costruisce una superficie indicizzata con coordinate tessili.
function rete(n,m,f){
 const g=new T.BufferGeometry(),v=[],u=[],a=[];
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const x=i/n,y=j/m,p=f(x,y);
  v.push(...p.slice(0,3));u.push(p[3]??x,p[4]??y);
  if(i&&j){const k=j*(n+1)+i;a.push(k-n-2,k-n-1,k,k-n-2,k,k-1)}
 }
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
 g.setIndex(a);g.computeVertexNormals();return g
}

// Tornisce un profilo attorno all'asse verticale.
function tornio(p,n=16){
 return new T.LatheGeometry(p.map(([x,y])=>new T.Vector2(x,y)),n)
}

// Collega due punti con un elemento assiale.
function asta(P,m,g,a,b){
 const d=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize();
 const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d),'YXZ');
 P(m,g,...a.map((x,i)=>(x+b[i])/2),e.y,e.x,e.z)
}

// Dipinge tessere smussate e fughe chiare con rilievo coordinato.
function mosaico(bump){
 return tex(1024,512,(c,w,h)=>{
  const r=dice(732);
  c.fillStyle=bump?'#303030':'#c6ac8a';c.fillRect(0,0,w,h);
  for(let j=0;j<20;j++)for(let i=-1;i<40;i++){
   const x=(i+.5*(j%2))*25.6+1+r(),y=j*25.6+1+r(),q=21+r()*2;
   c.save();c.translate(x+11,y+11);c.rotate((r()-.5)*.11);
   const l=30+r()*20,s=43+r()*21,t=8+r()*15;
   c.fillStyle=bump?'#bbbbbb':`hsl(${t},${s}%,${l}%)`;
   c.beginPath();c.roundRect(-11,-11,q,22,2+r());c.fill();
   c.fillStyle=bump?'#eeeeee':`hsl(${t},${s}%,${l+4}%)`;
   c.fillRect(-9,-9,q-4,17);
   for(let k=0;k<15;k++){
    c.fillStyle=r()<.5?'#ffffff19':'#230e061e';
    c.fillRect(r()*18-9,r()*18-9,1+r()*2,1+r()*2)
   }
   c.restore()
  }
 },true)
}

// Dipinge salsa, formaggio fuso, spezie e bolle di cottura.
function condimento(){
 return tex(768,768,(c,w,h)=>{
  const r=dice(1729);
  c.fillStyle='#a42d12';c.fillRect(0,0,w,h);
  for(let i=0;i<3200;i++){
   const a=r()*TA,d=Math.sqrt(r())*381,x=384+Math.cos(a)*d,y=384+Math.sin(a)*d;
   c.fillStyle=['#e04419aa','#76200f99','#ff7b2066','#ffce6455'][i%4];
   c.beginPath();c.ellipse(x,y,2+r()*13,1+r()*7,a,0,TA);c.fill()
  }
  for(let i=0;i<45;i++){
   const a=r()*TA,d=Math.sqrt(r())*328,x=384+Math.cos(a)*d,y=384+Math.sin(a)*d;
   const g=c.createRadialGradient(x,y,2,x,y,55);
   g.addColorStop(0,'#fff0c4');g.addColorStop(.7,'#f1d390');g.addColorStop(1,'#da812b55');
   c.fillStyle=g;c.beginPath();
   for(let j=0;j<18;j++){
    const t=j*TA/18,q=24+r()*33;c.lineTo(x+Math.cos(t)*q,y+Math.sin(t)*q)
   }
   c.closePath();c.fill()
  }
  for(let i=0;i<2300;i++){
   const x=r()*w,y=r()*h;
   c.fillStyle=['#461c0c99','#813310aa','#465322bb','#fffac599'][i%4];
   c.beginPath();c.ellipse(x,y,r()*4+.5,r()*2+.5,r()*TA,0,TA);c.fill()
  }
 },false)
}

// Prepara una sola volta le superfici della pizzeria.
export function materiali(){
 if(cache)return cache;
 const wood=trama(woodUrl,'#9a7450',.16),stone=foto(stoneUrl),brick=foto(brickUrl),D=T.DoubleSide;
 const leg=(c,r=.79)=>std(c,r,.01,{map:wood});
 const roccia=(c)=>std(c,.93,0,{map:stone,bumpMap:stone,bumpScale:.018,side:D});
 const glow=(c,e,i)=>std(c,.36,.04,{emissive:e,emissiveIntensity:i,side:D});
 const corteccia=tex(256,256,(c,w,h)=>{
  const r=dice(569);c.fillStyle='#4b3020';c.fillRect(0,0,w,h);
  for(let i=0;i<520;i++){
   c.strokeStyle=['#24150e88','#a0805366','#342419aa'][i%3];
   c.lineWidth=.5+r()*4;c.beginPath();
   let x=r()*w,y=r()*h-60;c.moveTo(x,y);
   for(let j=0;j<6;j++){x+=r()*5-2.5;y+=r()*13;c.lineTo(x,y)}
   c.stroke()
  }
 },true);
 const taglio=tex(256,256,(c,w,h)=>{
  c.fillStyle='#c89c61';c.fillRect(0,0,w,h);
  const r=dice(321);
  for(let i=3;i<190;i+=3+r()*5){
   c.strokeStyle='#81542d77';c.lineWidth=.5+r()*2;c.beginPath();
   c.ellipse(111,131,i,i*.91,.15,0,TA);c.stroke()
  }
  for(let i=0;i<7;i++){
   const a=r()*TA;c.strokeStyle='#52341c';c.beginPath();
   c.moveTo(128+Math.cos(a)*120,128+Math.sin(a)*120);
   c.lineTo(128+Math.cos(a)*60,128+Math.sin(a)*60);c.stroke()
  }
 },false);
 const crosta=tex(512,128,(c,w,h)=>{
  const r=dice(829);c.fillStyle='#d99548';c.fillRect(0,0,w,h);
  for(let i=0;i<950;i++){
   c.fillStyle=['#f5c27b99','#88370888','#ffda8999','#a9511caa'][i%4];
   c.beginPath();c.ellipse(r()*w,r()*h,r()*9,r()*6,0,0,TA);c.fill()
  }
  for(let i=0;i<75;i++){
   c.fillStyle=i%3?'#52200cca':'#211108db';c.beginPath();
   c.ellipse(r()*w,25+r()*76,1+r()*6,1+r()*4,r(),0,TA);c.fill()
  }
 },true);
 return cache={
  legno:leg(0xb48a62),rovere:leg(0xd2a878),scuro:leg(0x7d5c42),asse:leg(0xdcb488),
  ferro:std(0x312c28,.68,.72,{side:D}),ruggine:std(0x664332,.76,.55,{map:stone,side:D}),
  ghisa:std(0x201e1b,.57,.65,{side:D}),acciaio:std(0x89857a,.45,.72,{side:D}),
  pietra:roccia(0x998978),lastra:roccia(0xd0bda1),intonaco:roccia(0xead6b4),
  mattone:std(0xd9b7a0,.9,0,{map:brick,side:D}),cotto:std(0xffffff,.78,0,{map:mosaico(false),bumpMap:mosaico(true),bumpScale:.012,side:D}),
  fuliggine:std(0x211914,.98,0,{map:stone,side:D}),cenere:std(0x514037,.96,0,{map:stone}),
  corteccia:std(0xffffff,.96,0,{map:corteccia,bumpMap:corteccia,bumpScale:.008,side:D}),
  taglio:std(0xffffff,.89,0,{map:taglio,side:D}),carbone:std(0x211510,.96,0,{map:corteccia}),
  brace:glow(0xb3340b,0xff3704,2.4),vetro:glow(0xffcf78,0xffac37,1.35),fiamma:glow(0xffe6a2,0xffad31,3),
  sugo:std(0xa32c12,.28,0),fagiolo:std(0xb65a39,.24,0),borlotto:std(0xd48a59,.26,0),
  salsiccia:std(0x873815,.43,0,{map:stone}),carne:std(0xc87749,.5,0),
  crosta:std(0xffffff,.73,0,{map:crosta,side:D}),pizza:std(0xffffff,.42,0,{map:condimento(),side:D}),
  mozzarella:std(0xffe6ad,.35,0),basilico:std(0x43652a,.55,0,{side:D})
 }
}

// Modella un ciocco spaccato con corteccia e due testate.
function ciocco(r,l){
 const p=[[-.92,-.42],[.83,-.42],[1,.1],[.52,.79],[-.42,.94],[-1,.32]];
 const g=rete(6,1,(u,v)=>{
  const [x,y]=p[Math.round(u*6)%6];return [x*r,y*r,(v-.5)*l,u,v]
 });
 const s=new T.Shape(p.map(([x,y])=>new T.Vector2(x*r,y*r)));
 const t=new T.ShapeGeometry(s),uv=t.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setXY(i,.5+uv.getX(i)/(2*r),.5+uv.getY(i)/(2*r));
 return [g,t]
}

// Riempie la legnaia con file sfalsate di legna tagliata.
function legna(P,M,L,h,z,l,nicchia=false){
 const r=dice(477),q=.085,[g,t]=ciocco(q,l),N=Math.floor(L/.173),K=Math.floor(h/.13);
 for(let j=0;j<K;j++)for(let i=0;i<N-j%2;i++){
  const x=(i-(N-1-j%2)/2)*.173,y=.084+j*.13;
  if(nicchia&&y>.42+Math.sqrt(Math.max(0,.64**2-x*x))*.63-.09)continue;
  const a=(r()-.5)*.44,d=z+(r()-.5)*.057;
  P(M.corteccia,g,x,y,d,0,0,a);
  P(M.taglio,t,x,y,d+l/2,0,0,a);
  if(!nicchia)P(M.taglio,t,x,y,d-l/2,0,0,a)
 }
}

// Racchiude la catasta in una rastrelliera di ferro.
export function catasta(P,M,L=1.6,h=1.1){
 const v=bx(.038,h,.038),o=bx(L,.04,.04),d=bx(.04,.04,.54);
 for(const s of [-1,1]){
  for(const k of [-1,1])P(M.ferro,v,s*(L/2-.02),h/2,k*.25);
  P(M.ferro,o,0,.025,s*.25);
  for(const y of [.025,h-.02])P(M.ferro,d,s*(L/2-.02),y,0)
 }
 legna(P,M,L-.075,h,0,.49)
}

// Crea un concio anulare estruso verso il fronte.
function concio(r,R,a,b,d){
 const s=new T.Shape();
 s.moveTo(r*Math.cos(a),r*Math.sin(a));
 for(const [q,t] of [[R,a],[R,b],[r,b]])s.lineTo(q*Math.cos(t),q*Math.sin(t));
 s.closePath();return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false})
}

// Costruisce un arco di mattoni radiali.
function arco(P,m,r,R,y,z,d,n){
 const g=concio(r,R,.009,PI/n-.009,d);
 for(let i=0;i<n;i++)P(m,g,0,y,z,0,0,i*PI/n)
}

// Riveste il muro sopra un'apertura ellittica.
function muro(P,m,r,b,h,w,z,d){
 const s=new T.Shape();s.moveTo(-w,0);s.lineTo(-r,0);s.lineTo(-r,b);
 for(let i=0;i<=20;i++){
  const a=PI-i*PI/20;s.lineTo(r*Math.cos(a),b+h*Math.sin(a))
 }
 s.lineTo(r,0);s.lineTo(w,0);s.lineTo(w,b+h+.07);s.lineTo(-w,b+h+.07);s.closePath();
 P(m,new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),0,0,z)
}

// Assembla il forno a volta con bocca aperta e piano refrattario.
export function forno(P,M){
 const r=dice(902),base=tiled(2.9,.97,1.73,[1.3,1]);
 P(M.pietra,base,0,.485,-.285);
 muro(P,M.pietra,.65,.42,.48,1.45,.58,.57);
 P(M.fuliggine,bx(1.31,.86,.025),0,.43,.596);
 legna(P,M,1.29,.89,.86,.49,true);
 const sp=bx(.15,.43,.14);
 for(const s of [-1,1])P(M.lastra,sp,s*.73,.215,1.13);
 const arch=concio(.65,.8,.008,PI/15-.008,.14);
 for(let i=0;i<15;i++){
  const g=arch.clone().rotateZ(i*PI/15).scale(1,.74,1);
  P(M.lastra,g,0,.42,1.06)
 }
 P(M.lastra,rb(3.08,.16,2.52,.035),0,1.05,0);
 P(M.cenere,cy(1.21,1.21,.025,32),0,1.143,-.06);
 const dome=rete(36,16,(u,v)=>{
  const a=PI*u,t=-H+v*(H+.79),q=Math.cos(t);
  return [1.35*q*Math.cos(a),1.13+1.22*q*Math.sin(a),-.08+1.29*Math.sin(t),u*1.65,v*1.3]
 });
 P(M.cotto,dome,0,0,0);
 const vault=rete(24,10,(u,v)=>{
  const a=PI*u,t=-H+v*(H+.92),q=Math.cos(t);
  return [1.18*q*Math.cos(a),1.145+1.025*q*Math.sin(a),-.08+1.17*Math.sin(t)]
 });
 P(M.fuliggine,vault,0,0,0);
 const faccia=rete(28,1,(u,v)=>{
  const a=PI*u,q=v?.95:.475,h=v?.86:.42;
  return [q*Math.cos(a),1.15+h*Math.sin(a),v?.83:1.15,u*2,v]
 });
 P(M.cotto,faccia,0,0,0);
 const gola=rete(24,1,(u,v)=>[.475*Math.cos(u*PI),1.15+.42*Math.sin(u*PI),.64+.515*v]);
 P(M.fuliggine,gola,0,0,0);
 const mat=concio(.475,.648,.012,PI/17-.012,.205);
 for(let i=0;i<17;i++)P(M.mattone,mat.clone().rotateZ(i*PI/17).scale(1,.885,1),0,1.15,1.015);
 P(M.lastra,bx(1.38,.058,.61),0,1.126,1.035);
 const hood=rete(4,1,(u,v)=>{
  const i=Math.round(u*4)%4;
  return [[-1,1,1,-1][i]*(v?.42:.75),1.765+v*1.07,.73+[-1,-1,1,1][i]*(v?.32:.46),u*4,v]
 });
 P(M.intonaco,hood,0,0,0);
 P(M.mattone,tiled(.84,1.77,.64,[.75,.65]),0,3.715,.73);
 P(M.scuro,rb(1.63,.15,.19,.012),0,1.825,1.195);
 P(M.mattone,bx(.98,.1,.76),0,4.55,.73);
 const emb=cy(.043,.056,.028,6);
 for(let i=0;i<42;i++)P(i%4?M.brace:M.carbone,emb,-.39+r()*.34,1.17,.23+r()*.51,r()*TA);
 const log=cy(.047,.058,.48,7);
 for(let i=0;i<5;i++)P(i%2?M.carbone:M.corteccia,log,-.35+i*.061,1.215+(i%2)*.064,.45,(r()-.5)*.7,H+.07*r());
 discoPizza(P,M,.19,1.158,.62,.76,false);
 const door=new T.Shape();door.moveTo(-.48,0);door.absellipse(0,0,.48,.425,PI,0,true);door.closePath();
 P(M.ghisa,new T.ExtrudeGeometry(door,{depth:.035,bevelEnabled:false,curveSegments:12}),.95,1.15,1.21,-.19,-.29);
 P(M.ferro,bx(.23,.035,.075),.94,1.33,1.205,-.19,-.29);
 const handle=cy(.021,.024,1.83,8),blade=cy(.174,.174,.017,16);
 for(let i=0;i<2;i++){
  const x=1.58+i*.12,z=-.38+i*.56;
  P(M.legno,handle,x,1.12,z,0,-.17,.105);
  P(i?M.acciaio:M.asse,blade,x+.102,.18,z+.16,0,H-.17,.105)
 }
 return {fuoco:[-.245,1.33,.46]}
}

// Monta assi massicce su cavalletti con traversa e cunei.
function seduta(P,M,L,w,h,n){
 const r=dice(442),t=n===5?.065:.055,a=L*.335,k=h-t-.09;
 const top=tiled(L,t,w/n-.003,[1.3,.24]);
 for(let i=0;i<n;i++)P(i%3?M.legno:M.rovere,top,(r()-.5)*.009,h-t/2,(i-(n-1)/2)*w/n);
 const bar=bx(.115,.09,w-.035),leg=bx(.102,Math.hypot(k,w*.17),.092),wedge=bx(.045,.15,.055);
 for(const s of [-1,1]){
  P(M.scuro,bar,s*a,h-t-.045,0);
  for(const j of [-1,1])P(M.legno,leg,s*a,k/2,j*w*.25,0,-j*Math.atan2(w*.17,k));
  P(M.rovere,wedge,s*(a+.092),k*.41,0,0,0,s*.14)
 }
 P(M.scuro,bx(2*a+.29,.096,.085),0,k*.41,0)
}

// Apparecchia il tavolo lungo a cinque tavole.
export function tavolata(P,M,L=3){seduta(P,M,L,.86,.77,5)}

// Realizza la panca coordinata a due assi.
export function panca(P,M,L=3){seduta(P,M,L,.32,.46,2)}

// Curva le doghe di rovere fra sei cerchi arrugginiti.
export function botte(P,M){
 const n=20,g=rete(1,5,(u,v)=>{
  const a=(u-.5)*TA/n*.976,r=.278+.062*Math.sin(PI*v);
  return [Math.sin(a)*r,.92*v,Math.cos(a)*r,u*.32,v]
 });
 for(let i=0;i<n;i++)P(i%4?M.rovere:M.legno,g,0,0,0,i*TA/n);
 for(const y of [.047,.164,.322,.598,.756,.873]){
  const R=.281+.062*Math.sin(PI*y/.92),q=.004*Math.cos(PI*y/.92);
  P(M.ruggine,tornio([[R-q,-.018],[R+q,.018]],20),0,y,0)
 }
 P(M.scuro,cy(.274,.274,.022,20),0,.884,0);
 P(M.rovere,tornio([[.263,.892],[.263,.92],[.278,.92]],20),0,0,0);
 const seam=bx(.002,.001,.45);
 for(let i=-2;i<=2;i++)P(M.scuro,seam,i*.067,.8956,0)
}

// Distribuisce fagioli lucidi di due tonalità.
function fagioli(P,M,x,y,z,R,N,s,seed){
 const r=dice(seed),g=new T.SphereGeometry(1,5,3).scale(.011*s,.0065*s,.0077*s);
 for(let i=0;i<N;i++){
  const a=i*2.39996,d=R*Math.sqrt((i+.4)/N);
  P(i%3?M.fagiolo:M.borlotto,g,x+d*Math.cos(a),y+r()*.003,z+d*Math.sin(a),r()*TA,r()*.3,r()*.3)
 }
}

// Cuoce i borlotti in una padella di ghisa con cucchiaio.
export function padellata(P,M){
 const g=tornio([[0,0],[.126,0],[.149,.009],[.17,.051],[.168,.057],[.16,.057],[.142,.018],[0,.015]],24);
 P(M.ghisa,g,0,0,0);
 P(M.ghisa,rb(.047,.018,.235,.006),0,.059,-.265,0,.12);
 P(M.ghisa,new T.TorusGeometry(.022,.006,4,10).rotateX(H),0,.075,-.389);
 P(M.sugo,cy(.157,.15,.025,24),0,.032,0);
 fagioli(P,M,0,.046,0,.144,46,1.05,363);
 const sal=cy(.021,.022,.092,8),cut=cy(.019,.019,.002,8);
 for(const [x,z,a] of [[-.044,.037,.62],[.057,-.038,-.54]]){
  P(M.salsiccia,sal,x,.064,z,a,H);
  for(const s of [-1,1])P(M.carne,cut,x+s*.046*Math.sin(a),.064,z+s*.046*Math.cos(a),a,H)
 }
 P(M.asse,new T.SphereGeometry(1,8,4).scale(.025,.007,.039),.073,.067,.067,-.82);
 const A=[.087,.069,.083],B=[.283,.122,.231];
 asta(P,M.legno,cy(.007,.009,Math.hypot(...A.map((v,i)=>v-B[i])),7),A,B)
}

// Forma il cornicione irregolare e dispone gli ingredienti in rilievo.
function discoPizza(P,M,x,y,z,s,ricca){
 const n=ricca?48:28,m=ricca?8:5;
 const bordo=rete(n,m,(u,v)=>{
  const a=u*TA,b=v*TA,q=.209+.003*Math.cos(7*a)+.002*Math.sin(11*a),t=.019+.003*Math.sin(9*a);
  return [s*(q+t*Math.cos(b))*Math.cos(a),s*(.018+t*.84*Math.sin(b)+.002*Math.cos(13*a)),s*(q+t*Math.cos(b))*Math.sin(a),u*3,v]
 });
 P(M.crosta,bordo,x,y,z);
 const pasta=cy(.209*s,.205*s,.012*s,n);
 P(M.crosta,pasta,x,y+.006*s,z);
 const salsa=new T.CircleGeometry(.204*s,n).rotateX(-H);
 P(M.pizza,salsa,x,y+.013*s,z);
 const r=dice(392),pezzo=new T.DodecahedronGeometry(.012*s,0).scale(1,.69,.93);
 const formaggio=new T.SphereGeometry(1,6,3).scale(.023*s,.004*s,.016*s);
 for(let i=0;i<(ricca?9:4);i++){
  const a=i*2.4,d=(.045+r()*.13)*s;
  P(M.salsiccia,pezzo,x+d*Math.cos(a),y+.019*s,z+d*Math.sin(a),a,.23);
  P(M.mozzarella,formaggio,x+d*Math.sin(a),y+.014*s,z-d*Math.cos(a),a)
 }
 if(!ricca)return;
 fagioli(P,M,x,y+.017,z,.175,17,.83,478);
 const foglia=rete(2,3,(u,v)=>[(u-.5)*.025*Math.sin(PI*v),.005*Math.sin(PI*u)+.004*Math.sin(PI*v),.044*(v-.5)]);
 for(let i=0;i<8;i++){
  const a=i*2.4,d=.045+r()*.124;
  P(M.basilico,foglia,x+d*Math.cos(a),y+.022,z+d*Math.sin(a),a+.7,.15)
 }
}

// Serve la pizza grande su un tagliere rotondo.
export function pizzone(P,M){
 P(M.rovere,cy(.252,.249,.022,32),0,.011,0);
 discoPizza(P,M,0,.022,0,1,true)
}

// Costruisce la ruota a dodici raggi torniti.
function cerchio(P,M,R,y,oriz){
 const k=R/.65;
 const rim=tornio([[.56*k,-.042],[.64*k,-.042],[.64*k,.042],[.56*k,.042],[.56*k,-.042]],32);
 const tyre=tornio([[.635*k,-.045],[.65*k,-.045],[.65*k,.045],[.635*k,.045]],32);
 const hub=tornio([[0,-.105],[.082,-.105],[.108,-.065],[.108,.065],[.082,.105],[0,.105]],12);
 for(const [m,g] of [[M.legno,rim],[M.ferro,tyre],[M.rovere,hub]])P(m,g,0,y,0,0,oriz?0:H);
 const spoke=tornio([[.034,.083*k],[.026,.155*k],[.018,.39*k],[.027,.49*k],[.025,.57*k]],6);
 for(let i=0;i<12;i++){
  const a=i*TA/12;
  if(oriz)P(M.rovere,spoke,0,y,0,a,H);
  else P(M.rovere,spoke,0,y,0,0,0,a)
 }
 const cap=cy(.063,.063,.023,12);
 for(const s of [-1,1])P(M.ferro,cap,0,y+(oriz?s*.108:0),oriz?0:s*.108,0,oriz?0:H)
}

// Dispone la ruota verticale con il mozzo all'origine.
export function ruota(P,M){cerchio(P,M,.65,0,false)}

// Sospende la ruota con quattro catene e otto lumi a olio.
export function lampadario(P,M){
 cerchio(P,M,.75,-1.2,true);
 P(M.ferro,cy(.087,.062,.07,12),0,-.035,0);
 const link=new T.TorusGeometry(.022,.0045,3,6).scale(.64,1.55,1);
 for(let i=0;i<4;i++){
  const a=i*H+PI/4;
  for(let j=0;j<20;j++){
   const q=(j+.5)/20;
   P(M.ferro,link,.685*q*Math.sin(a),-.048-1.128*q,.685*q*Math.cos(a),a,-.546,j%2?0:PI)
  }
 }
 const base=cy(.057,.048,.045,8),glass=tornio([[.042,0],[.052,.049],[.032,.105],[.027,.145]],8);
 const hat=cy(.029,.053,.025,8),wick=cy(.009,.015,.045,5);
 for(let i=0;i<8;i++){
  const a=i*PI/4,x=.68*Math.sin(a),z=.68*Math.cos(a);
  P(M.ferro,base,x,-1.138,z);
  P(M.vetro,glass,x,-1.116,z);
  P(M.ferro,hat,x,-.966,z);
  P(M.fiamma,wick,x,-1.082,z)
 }
}
