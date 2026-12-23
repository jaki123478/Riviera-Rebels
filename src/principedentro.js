import * as T from 'three';
import {rb,bx,cy,pl,tex,std,tiled} from './cantiere.js';
import {piano,qui} from './luogo.js';
import * as Or from './ornati.js';
import * as Ar from './arredoandrone.js';
import * as Ve from './arredovesper.js';

const PI=Math.PI,D=PI/180;
const sedie=[
 [-9.7,7.6,125],[-6.3,7.6,235],[-9.7,4.7,55],[-6.3,4.7,305],
 [6.1,7.7,125],[9.5,7.7,235],[6.1,4.6,55],[9.5,4.6,305],
 [-8.7,-26,135],[-5.5,-26,225],[-8.7,-23.6,45],[-5.5,-23.6,315]
];
const sgabelli=[-7.6,-6.1,-4.6,-3.1,-1.6];
const piante=[
 [-11.5,12],[11.5,12],[-4.1,11.8],[4.1,11.8],
 [-11.4,1.9],[11.5,1.9],[-6.2,-10.65],[7.9,-10.65],
 [-11.4,-23.2],[11.4,-23.2],[-2.8,-34.9]
];
const lampade=[[-8,8.85],[7.8,8.95],[-10.9,5.9],[10.9,5.9],
 [-9.95,-25.1],[4.3,-24.3]];
const colonne=[[-4.3,9.6],[4.3,9.6],[-4.3,1.5],[4.3,1.5],
 [-6.6,-8.6],[6.8,-8.6]];
const fronte=[[-12.6,-11.1],[-8.1,-6.7],[-3.7,-1.8],
 [1.8,3.7],[6.7,8.1],[11.1,12.6]];

export const SEDUTE=[
 ...sedie.map(([x,z,a])=>[x,z,a,.46]),
 ...sgabelli.map(z=>[-9.05,z,270,.78]),
 [2.8,-24.4,180,.48]
];
export const INGOMBRI=[
 [-12.6,1.05,.12,13.05],[12.6,1.05,.12,13.05],[0,-12,12.6,.12],
 ...fronte.map(([a,b])=>[(a+b)/2,14.1,(b-a)/2,.12]),
 ...[-9.6,-5.2,5.2,9.6].map(x=>[x,14.1,1.5,.08]),
 ...colonne.map(([x,z])=>[x,z,.39,.39]),
 ...sedie.map(([x,z])=>[x,z,.62,.62]),
 ...piante.map(([x,z])=>[x,z,.4,.4]),
 ...lampade.map(([x,z])=>[x,z,.25,.25]),
 ...sgabelli.map(z=>[-9.05,z,.31,.31]),
 [-8,6.15,.66,.66],[7.8,6.15,.66,.66],[-7.1,-24.8,.65,.65],
 [-12.18,6.5,.32,3.5],[-10.25,-4.6,.52,3.9],[-12.15,-4.6,.35,4],
 [9.8,-3,.65,3.65],[12.18,-3,.3,3.5],
 [-3,-10.72,1.65,1.25],[4,-8.65,2.1,3.35],
 [-12.6,-29,.12,7],[12.6,-29,.12,7],[0,-36,12.6,.12],
 [-6.9,-22,5.7,.12],[6.9,-22,5.7,.12],
 [-7.2,-32.8,1.85,2.45],[-9.65,-34.4,.55,.55],[-4.75,-34.4,.55,.55],
 [-12.05,-31.6,.45,2.7],[2.8,-23.35,1.65,.48],[2.8,-24.4,.48,.48],
 [5.4,-33.5,.1,2.5],[5.4,-28.3,.1,.7],[9,-27.6,3.6,.1],
 [10.8,-34.3,1.45,.82],[7.65,-35.35,.9,.52],[11.85,-30.1,.55,.9]
];
export const GENTE=[
 [10.95,-2.5,270,'concierge'],[-11.35,-4.2,90,'barista'],
 [1.35,10.8,0,'portiere'],[8.1,-2.6,90,'ospite'],
 [-7.8,-4.5,270,'ospite'],[-2.9,-8.15,0,'ospite'],
 [5.1,2.9,160,'ospite'],[-2.5,5.3,115,'ospite']
];

export function dentro(K,M,O,A,V){
 const I=K.i;
 const B=(m,x,y,z,w,h,d,r=0,a=0)=>I(m,r?rb(w,h,d,r):bx(w,h,d),x,y,z,a);
 const C=(m,x,y,z,r,h,n=16)=>I(m,cy(r,r,h,n),x,y,z);
 const ar=(f,x,y,z,a=0,...v)=>K.arreda(I,f,A,x,y,z,a,...v);
 const ve=(f,x,y,z,a=0,...v)=>K.arreda(I,f,V,x,y,z,a,...v);
 const or=(f,x,y,z,a=0,...v)=>K.arreda(I,f,O,x,y,z,a,...v);
 const oro=M.ottone,fer=M.ferro;
 const avorio=std(0xeee2c9,.55,0),stucco=std(0xfff0d2,.62,0);
 const verde=std(0x174b40,.28,.08),cuoio=std(0x633125,.54,0);
 const velluto=std(0x722438,.88,0),tela=std(0xe6d4ab,.84,0);
 const bronzo=std(0x806039,.32,.72),ombra=std(0x233d35,.5,.15);
 const luce=K.lit(std(0xffe6b0,.35,0,{emissive:0xffd18a}),.42,1.55);
 let seed=684;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function carta(w,h,fn,rough=.45){
  const map=tex(w,h,fn);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.colorSpace=T.SRGBColorSpace;
  return std(0xffffff,rough,0,{map});
 }
 function pietra(base,vena){
  return carta(512,512,c=>{
   c.fillStyle=base;c.fillRect(0,0,512,512);
   for(let j=0;j<110;j++){
    c.strokeStyle=vena;c.globalAlpha=.025+rnd()*.14;
    c.lineWidth=.25+rnd()**4*9;
    let x=rnd()*900-300;
    c.beginPath();c.moveTo(x,0);
    for(let y=0;y<=520;y+=8){
     x+=3+(rnd()-.5)*15;
     c.lineTo(x+12*Math.sin(y*.023+j),y);
    }c.stroke();
   }
   c.globalAlpha=1;
  },.23);
 }
 const serp=pietra('#17483e','#c3cfaa'),marm=pietra('#eee4cf','#9e886e');
 const noce=carta(512,512,c=>{
  c.fillStyle='#552e20';c.fillRect(0,0,512,512);
  for(let j=0;j<550;j++){
   c.strokeStyle=j%3?'#230f0b':'#c4894e';c.globalAlpha=.06+rnd()*.2;
   let y=rnd()*512;c.beginPath();c.moveTo(0,y);
   for(let x=0;x<=512;x+=8)c.lineTo(x,y+3*Math.sin(x*.025+j)+rnd()*2);
   c.stroke();
  }c.globalAlpha=1;
 },.34);
 const onda=carta(1024,1024,c=>{
  c.fillStyle='#e6dac1';c.fillRect(0,0,1024,1024);
  for(let j=-1;j<5;j++){
   for(let k=0;k<4;k++){
    c.strokeStyle=['#20594f','#a88147','#f7edd6','#608577'][k];
    c.lineWidth=[20,8,7,5][k];
    c.beginPath();
    for(let x=0;x<=1024;x+=4){
     const y=j*256+94+46*Math.sin(x*PI/256)+k*17;
     c.lineTo(x,y);
    }c.stroke();
   }
  }
  for(let y=0;y<1024;y+=16)for(let x=0;x<1024;x+=16){
   c.fillStyle=rnd()<.5?'#fff':'#3e2d17';c.globalAlpha=rnd()*.12;
   c.fillRect(x,y,15,15);c.globalAlpha=.18;c.strokeStyle='#776b55';
   c.strokeRect(x,y,16,16);
  }c.globalAlpha=1;
 },.29);
 const vetri=carta(1024,1024,c=>{
  c.translate(512,512);c.fillStyle='#e7e5c4';c.fillRect(-512,-512,1024,1024);
  c.strokeStyle='#32493c';c.lineWidth=7;
  for(let i=0;i<24;i++){
   c.rotate(PI/12);
   c.beginPath();c.moveTo(0,0);c.lineTo(-69,-512);c.lineTo(69,-512);c.closePath();
   c.fillStyle=i%2?'#b8d5c2':'#e9d8a4';c.fill();c.stroke();
   c.beginPath();c.moveTo(0,-95);c.bezierCurveTo(-75,-220,-44,-330,0,-411);
   c.bezierCurveTo(44,-330,75,-220,0,-95);
   c.fillStyle=i%3?'#689e8b':'#cd875c';c.fill();c.stroke();
   c.beginPath();c.arc(0,-453,26,0,2*PI);c.fillStyle='#e5b857';c.fill();c.stroke();
  }
  for(const r of [62,100,420,490]){
   c.beginPath();c.arc(0,0,r,0,2*PI);c.stroke();
  }
 },.32);
 vetri.emissiveMap=vetri.map;vetri.emissive=new T.Color(0xffffff);
 K.lit(vetri,.8,1.25);
 function scritta(s){
  const map=tex(2048,256,c=>{
   c.fillStyle='#153e34';c.fillRect(0,0,2048,256);
   c.strokeStyle='#d2ac61';c.lineWidth=5;c.strokeRect(12,12,2024,232);
   c.fillStyle='#f1d395';c.font='bold 104px Georgia,serif';
   c.textAlign='center';c.textBaseline='middle';c.fillText(s,1024,132,1950);
  });map.colorSpace=T.SRGBColorSpace;
  return std(0xffffff,.4,.12,{map});
 }
 // Ferri battuti a nervature e corolle.
 function filo(P,m,pts,r=.017){
  const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
  P(m,new T.TubeGeometry(curve,Math.max(6,pts.length*2),r,5,false),0,0,0);
 }
 function fiore(P,x,y,z,s=1){
  for(const a of [-1,1]){
   filo(P,fer,[[x,y,z],[x+a*.23*s,y+.23*s,z],
    [x+a*.22*s,y+.46*s,z],[x+a*.09*s,y+.46*s,z],
    [x+a*.1*s,y+.35*s,z]],.014);
  }
  P(oro,cy(.065*s,.065*s,.04,8),x,y+.56*s,z,0,PI/2);
  for(let j=0;j<5;j++){
   const a=j*PI*.4;
   P(bronzo,bx(.045*s,.095*s,.025),x+.085*s*Math.sin(a),
    y+(.56+.085*Math.cos(a))*s,z,0,0,-a);
  }
 }
 function barra(P,m,x,y,z,w,h,d){P(m,bx(w,h,d),x,y,z)}
 // Basamento, specchiature e cornici delle pareti.
 function parete(x,z,L,a,H=5.2){
  const P=qui(I,x,0,z,a);
  barra(P,avorio,0,H/2,0,L,H,.2);
  P(serp,tiled(L,1.15,.075,[2,1.2]),0,.575,.135);
  for(const [y,h,d,m] of [[.11,.22,.21,verde],[1.13,.09,.21,oro],
   [1.22,.11,.24,marm],[H-.39,.12,.19,stucco],
   [H-.23,.095,.24,oro],[H-.1,.2,.3,stucco]])
   barra(P,m,0,y,d/2+.065,L,h,d);
  const n=Math.max(1,Math.round(L/2.5)),w=L/n;
  for(let j=0;j<n;j++){
   const u=(j+.5)*w-L/2;
   for(const v of [-1,1]){
    barra(P,stucco,u+v*(w/2-.16),2.95,.126,.055,2.81,.06);
    barra(P,stucco,u,2.95+v*1.405,.126,w-.27,.055,.06);
   }
   barra(P,oro,u,1.83,.135,.15,.15,.035);
  }
 }
 parete(0,-12,25.2,0);
 for(const a of [-1,1])parete(a*12.6,1.05,26.1,-a*PI/2);
 for(const [a,b] of fronte)parete((a+b)/2,14.1,b-a,PI);
 // Architravi indipendenti, aperture libere verso la facciata.
 for(const x of [-9.6,-5.2,0,5.2,9.6]){
  const w=x===0?3.6:3;
  B(avorio,x,4.55,14.1,w,1.3,.2);
  B(marm,x,3.98,13.96,w+.15,.16,.22);
  B(oro,x,4.09,13.88,w+.12,.035,.05);
  B(stucco,x,5.04,13.94,w,.32,.31);
 }
 // Pavimento a tessere e fasce di serpentino.
 K.pavimento(piano([[-12.6,12.6,-12,14.1]],0,[3.6,3.6]),onda);
 function fascia(x,z,w,d,m,y=.008){B(m,x,y,z,w,.012,d)}
 for(const a of [-1,1]){
  fascia(a*11.88,1.05,.35,25.1,serp);
  fascia(a*11.6,1.05,.045,24.5,oro);
  fascia(0,1.05+a*12.32,24.1,.35,serp);
  fascia(0,1.05+a*12.03,23.2,.045,oro);
  fascia(a*2.15,1.05,.14,24,serp);
 }
 for(const [x,z] of colonne){
  or(Or.colonna,x,0,z,0,5.05,.29,'corinzio');
  C(serp,x,.18,z,.39,.36,20);C(oro,x,.39,z,.35,.055,20);
 }
 // Soffitto a cassettoni e lucernario floreale.
 B(avorio,0,5.28,1.05,25.4,.16,26.3);
 for(let j=-3;j<=3;j++){
  const x=j*3.6;
  B(stucco,x,5.09,1.05,.17,.22,26);
  B(oro,x,4.97,1.05,.04,.025,26);
 }
 for(let j=-3;j<=3;j++){
  const z=1.05+j*3.7;
  B(stucco,0,5.085,z,25.2,.23,.17);
  B(oro,0,4.966,z,25.2,.024,.04);
 }
 I(vetri,pl(7.05,7.2),0,4.93,1.05,0,PI/2);
 for(const a of [-1,1]){
  B(bronzo,a*3.58,4.9,1.05,.15,.18,7.4);
  B(bronzo,0,4.9,1.05+a*3.66,7.3,.18,.15);
 }
 for(const x of [-7.9,7.9])for(const z of [-5.7,6.4])ar(Ar.lampadario,x,4.96,z,0,1.25);
 for(const x of [-12.34,12.34])for(const z of [-9.5,.5,10.4])
  ar(Ar.applique,x,2.78,z,-Math.sign(x)*PI/2);
 // Ricevimento in radica di noce, con casellario delle chiavi.
 function banco(x,z,L,a){
  const P=qui(I,x,0,z,a);
  barra(P,noce,0,.54,0,L,1.08,1.04);
  barra(P,verde,0,.11,0,L+.08,.22,1.12);
  barra(P,oro,0,.25,.54,L,.045,.045);
  barra(P,oro,0,1.055,0,L+.12,.065,1.18);
  P(marm,rb(L+.2,.13,1.26,.04),0,1.15,0);
  const n=Math.round(L/1.15);
  for(let j=0;j<n;j++){
   const u=(j+.5)*L/n-L/2;
   barra(P,cuoio,u,.65,.53,L/n-.14,.62,.05);
   for(const v of [-1,1]){
    barra(P,bronzo,u+v*(L/n/2-.08),.65,.57,.035,.65,.04);
    barra(P,bronzo,u,.65+v*.31,.57,L/n-.13,.035,.04);
   }
   fiore(P,u,.37,.59,.78);
  }
 }
 banco(9.8,-3,7,-PI/2);
 const R=qui(I,12.28,0,-3,-PI/2);
 barra(R,noce,0,2.05,0,6.8,2.7,.24);
 for(let j=-6;j<=6;j++)barra(R,bronzo,j*.51,2.2,.17,.036,1.86,.13);
 for(let j=0;j<6;j++)barra(R,noce,0,1.27+j*.37,.17,6.2,.045,.18);
 for(let j=-6;j<6;j++)for(let k=0;k<5;k++)if(rnd()>.28)
  barra(R,oro,(j+.5)*.51,1.46+k*.37,.25,.055,.14,.035);
 R(scritta('GRAND HOTEL PRINCIPE DI PIEMONTE'),pl(6.7,.78),0,3.91,.16);
 or(Or.orologio,12.01,2.95,1.15,-PI/2,.46);
 C(oro,9.65,1.265,-1,.12,.09);
 I(oro,new T.SphereGeometry(.105,12,6,0,2*PI,0,PI/2),9.65,1.31,-1);
 B(cuoio,9.62,1.23,-3.5,.5,.035,.68);
 B(tela,9.62,1.255,-3.5,.45,.012,.62);
 // Bar e bottiglieria.
 banco(-10.25,-4.6,7.6,PI/2);
 const Q=qui(I,-12.25,0,-4.6,PI/2);
 barra(Q,noce,0,.62,0,7.8,1.24,.53);
 barra(Q,ombra,0,2.53,0,7.8,2.58,.12);
 const bott=[0x194336,0x6a3519,0x203e35,0x9a6529,0x365764].map(c=>std(c,.19,.12));
 for(let j=0;j<4;j++){
  const y=1.28+j*.61;
  barra(Q,noce,0,y,.18,7.8,.085,.48);
  barra(Q,oro,0,y+.035,.43,7.8,.035,.04);
  for(let k=0;k<22;k++){
   const u=(k-10.5)*.33,h=.24+rnd()*.12,m=bott[Math.floor(rnd()*5)];
   Q(m,cy(.072,.078,h,8),u,y+.05+h/2,.24);
   Q(m,cy(.032,.068,.07,8),u,y+.085+h,.24);
   Q(m,cy(.03,.03,.105,8),u,y+.17+h,.24);
   Q(tela,cy(.079,.079,.105,8),u,y+.17,.24);
   Q(oro,cy(.034,.034,.036,8),u,y+.225+h,.24);
  }
 }
 Q(scritta('BAR   •   PRINCIPE'),pl(4.4,.55),0,4.05,.12);
 for(const z of sgabelli)ve(Ve.sgabello,-9.05,0,z,-PI/2);
 I(oro,cy(.035,.035,7.35,12),-9.53,.26,-4.6,0,PI/2);
 // Biblioteca e salotti.
 const L=qui(I,-12.22,0,6.5,PI/2);
 barra(L,noce,0,1.92,0,6.8,3.84,.22);
 const libri=[0x63392b,0x263e39,0x833e32,0x294052,0x9a7345,0x613144].map(c=>std(c,.68,0));
 for(let j=0;j<6;j++){
  let y=.46+j*.54;
  barra(L,noce,0,y,.21,6.85,.075,.44);
  for(let k=0;k<43;k++){
   const h=.29+rnd()*.17,u=(k-21)*.151;
   barra(L,libri[Math.floor(rnd()*6)],u,y+.04+h/2,.245,.137,h,.28);
   barra(L,oro,u,y+.105,.39,.115,.014,.012);
  }
 }
 for(let j=-3;j<=3;j++)barra(L,noce,j*1.1,1.94,.27,.078,3.73,.42);
 for(const [x,z,a] of sedie)ve(Ve.poltrona,x,0,z,(180-a)*D,1);
 for(const [x,z] of [[-8,6.15],[7.8,6.15],[-7.1,-24.8]]){
  ar(Ar.tappeto,x,.016,z,0,5.1,4.5);
  ve(Ve.tavolino,x,.025,z);
 }
 for(const [x,z] of piante)ar(Ar.pianta,x,0,z,0,2.05);
 for(const [x,z] of lampade){
  C(bronzo,x,.055,z,.24,.11);C(oro,x,.92,z,.032,1.78,12);
  C(bronzo,x,1.51,z,.09,.18,12);
  I(luce,cy(.23,.39,.48,24),x,1.87,z);
  C(oro,x,1.63,z,.4,.035,24);C(oro,x,2.11,z,.24,.035,24);
 }
 // Ascensore a gabbia, cancellata e indicatore dei piani.
 B(serp,-3,.09,-10.72,3.3,.18,2.34);
 B(noce,-3,2,-11.75,3.2,3.85,.15);
 B(verde,-3,3.9,-10.72,3.35,.26,2.4);
 for(const a of [-1,1]){
  for(let j=0;j<12;j++)C(fer,-3+a*1.54,1.97,-11.75+j*.2,.024,3.78,8);
  C(oro,-3+a*1.55,1.99,-9.5,.085,3.95);
 }
 const E=qui(I,-3,0,-9.5,0);
 for(let j=-9;j<=9;j++)barra(E,fer,j*.16,1.91,0,.028,3.64,.04);
 for(const y of [.24,1.02,2.95,3.65])barra(E,bronzo,0,y,.035,3.1,.07,.07);
 for(let j=-2;j<=2;j++)fiore(E,j*.57,2.99,.08,.92);
 for(let j=-4;j<=4;j++)for(const a of [-1,1])
  E(fer,bx(.023,1.98,.026),j*.31,1.98,.055,0,0,a*.15);
 E(scritta('ASCENSORE'),pl(2.4,.36),0,4.18,.03);
 or(Or.orologio,-3,4.61,-9.48,0,.27);
 // Scala monumentale interdetta dal cordone.
 const N=22;
 for(let j=0;j<N;j++){
  const h=(j+1)*.177,z=-5.58-j*.28;
  B(marm,4,h/2,z,4,h,.285);
  B(oro,4,h-.015,z+.14,4,.03,.025);
  for(const x of [2.08,5.92]){
   C(fer,x,h+.45,z,.023,.9,8);
   if(j%2===0)fiore(qui(I,x,h+.08,z,PI/2),0,0,0,.79);
  }
 }
 for(const x of [2.08,5.92]){
  filo(I,noce,[[x,1.08,-5.45],[x,2.94,-8.39],[x,4.83,-11.5]],.065);
  C(oro,x,.5,-5.15,.06,1);C(oro,x,.065,-5.15,.19,.13);
  I(oro,new T.SphereGeometry(.11,12,8),x,1.04,-5.15);
 }
 filo(I,velluto,[[2.08,.94,-5.15],[3,.65,-5.1],[4,.56,-5.1],
  [5,.65,-5.1],[5.92,.94,-5.15]],.041);
 // Suite, ingresso centrale e bagno in marmo.
 K.pavimento(piano([[-12.6,5.4,-36,-22],[5.4,12.6,-27.6,-22]],0,[2.8,2.8]),noce);
 K.pavimento(piano([[5.4,12.6,-36,-27.6]],0,[1.6,1.6]),marm);
 parete(0,-36,25.2,0);
 for(const a of [-1,1])parete(a*12.6,-29,14,-a*PI/2);
 parete(-6.9,-22,11.4,PI);
 parete(9.9,-22,5.4,PI);
 B(avorio,4.2,4.63,-22,6,1.14,.2);
 B(avorio,4.2,.35,-22,6,.7,.2);
 B(avorio,0,4.35,-22,2.4,1.7,.2);
 B(stucco,0,5.29,-29,25.4,.18,14.2);
 for(const x of [-10,-5,0,5,10])B(avorio,x,5.09,-29,.18,.22,14);
 for(const z of [-34,-29,-24])B(avorio,0,5.09,z,25.2,.22,.18);
 ar(Ar.lampadario,-5.7,4.98,-29,0,1.2);
 ar(Ar.lampadario,2.4,4.98,-29,0,1);
 ve(Ve.letto,-7.2,0,-33.15);
 ar(Ar.tappeto,-7.2,.012,-31.6,0,5.6,4.7);
 B(velluto,-7.2,1.45,-35.65,4.3,2.8,.18,.085);
 for(const x of [-9.65,-4.75]){
  B(noce,x,.34,-34.4,1,.68,.94,.045);
  B(marm,x,.72,-34.4,1.07,.08,1,.025);
  for(const y of [.24,.49])B(oro,x,y,-33.91,.16,.035,.04);
  ar(Ar.applique,x,1.78,-35.65);
 }
 const W=qui(I,-12.04,0,-31.6,PI/2);
 barra(W,noce,0,1.52,0,5.4,3.04,.83);
 for(let j=0;j<6;j++){
  const u=(j-2.5)*.88;
  barra(W,cuoio,u,1.53,.43,.81,2.77,.076);
  barra(W,noce,u,1.53,.48,.68,2.58,.045);
  barra(W,oro,u+(j%2?-.31:.31),1.41,.53,.035,.23,.05);
 }
 barra(W,bronzo,0,3.07,0,5.52,.11,.94);
 B(noce,2.8,.79,-23.35,3.3,.13,.96,.04);
 B(cuoio,2.8,.866,-23.35,1.38,.025,.66);
 for(const x of [1.4,4.2])for(const z of [-23.69,-23.01])C(noce,x,.39,z,.067,.78,12);
 B(noce,2.8,.45,-24.4,.89,.12,.8,.04);
 B(cuoio,2.8,.84,-24.77,.86,.82,.13,.05);
 for(const x of [2.46,3.14])for(const z of [-24.68,-24.12])C(noce,x,.22,z,.042,.44,8);
 // Marina dipinta dietro il serramento del balcone.
 const mare=carta(1536,768,c=>{
  const g=c.createLinearGradient(0,0,0,768);
  for(const [p,s] of [[0,'#659ac2'],[.47,'#fae3ba'],[.48,'#6592a0'],
   [.74,'#318497'],[1,'#93b7ad']])g.addColorStop(p,s);
  c.fillStyle=g;c.fillRect(0,0,1536,768);
  c.fillStyle='#fff4c9';c.beginPath();c.arc(1050,250,57,0,PI*2);c.fill();
  for(let j=0;j<850;j++){
   c.globalAlpha=.08+rnd()*.33;c.fillStyle=j%3?'#fff8df':'#153f56';
   c.fillRect(rnd()*1536,372+rnd()*395,6+rnd()*100,1+rnd()*3);
  }
  c.globalAlpha=1;
  for(const [x,y,s] of [[350,470,1],[920,420,.55],[1300,520,1.3]]){
   c.fillStyle='#fff7e2';c.beginPath();c.moveTo(x,y);c.lineTo(x+60*s,y);
   c.lineTo(x+6*s,y-114*s);c.closePath();c.fill();
   c.fillStyle='#624b38';c.fillRect(x-9,y+3,84*s,6*s);
  }
 });
 mare.emissiveMap=mare.map;mare.emissive=new T.Color(0xffffff);K.lit(mare,.48,.09);
 I(mare,pl(6,3.4),4.2,2.38,-21.96,PI);
 for(const x of [1.2,2.7,4.2,5.7,7.2])B(noce,x,2.37,-22.12,.085,3.42,.13);
 for(const y of [.7,3.42,4.06])B(noce,4.2,y,-22.12,6.1,.1,.15);
 for(const x of [1.35,7.05])for(let j=0;j<6;j++)
  C(velluto,x+(j-2.5)*.11,2.19,-22.31+(j%2)*.07,.102,4.35,10);
 for(const [z,d] of [[-33.5,5],[-28.3,1.4]])B(marm,5.4,2.6,z,.2,5.2,d);
 B(marm,5.4,4.25,-30,.2,1.9,2);
 B(marm,9,2.6,-27.6,7.2,5.2,.2);
 B(serp,9,1.12,-27.72,7.2,.14,.08);
 B(serp,9,1.12,-35.75,7.2,.14,.08);
 ve(Ve.vasca,10.8,0,-34.3);
 ve(Ve.lavabo,7.65,0,-35.35);
 ar(Ar.specchio,7.65,1.35,-35.68,0,1.55,1.65);
 ve(Ve.lavabo,11.85,0,-30.1,-PI/2);
 ar(Ar.specchio,12.32,1.35,-30.1,-PI/2,1.45,1.65);
 for(const x of [6.5,8.8])ar(Ar.applique,x,2.5,-35.65);
 ar(Ar.specchio,9,1.45,-27.45,0,3.5,2.1);
 ar(Ar.applique,-2.1,2.6,-35.65);
 ar(Ar.applique,2.1,2.6,-35.65);
}
