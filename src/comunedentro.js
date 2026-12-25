import {rb,bx,cy,pl,tex,std,tiled} from './cantiere.js';
import {piano,qui} from './luogo.js';
import * as Or from './ornati.js';
import * as Ar from './arredoandrone.js';
import * as Ve from './arredovesper.js';

const PI=Math.PI,H=PI/2,D=PI/180;
export const INGOMBRI=[],SEDUTE=[],GENTE=[
 [-10.45,-4,-90,'portiere'],
 [13.05,-3.6,90,'impiegato'],
 [13.05,-8.2,90,'impiegato'],
 [13.05,-12.8,90,'agente'],
 [9.65,-3.6,-90,'cittadino'],
 [8.9,-8.3,-90,'cittadina'],
 [-7.1,-4,90,'cittadino'],
 [2.4,-18.1,15,'consigliere']
];

const ost=(x,z,w,d)=>INGOMBRI.push([x,z,w/2,d/2]);
const sed=(x,z,a,h=.46)=>SEDUTE.push([x,z,(a%360+360)%360,h]);
const colonne=[],consiglieri=[],pubblico=[],attesa=[];
for(const s of [-1,1]){
 ost(s*13.9,-15.25,.2,36.7);
 ost(s*7.85,3,12.3,.2);
 ost(s*7.75,-16.15,12.5,.3);
 for(const z of [.6,-3.9,-8.4,-13.1]){
  colonne.push([s*4.45,z]);
  ost(s*4.45,z,1.08,1.08);
 }
 for(const z of [-19.2,-21.55,-23.9,-26.25,-28.6]){
  pubblico.push([s*12.15,z,s>0?-H:H]);
  ost(s*12.15,z,.76,1.62);
  for(const t of [-.38,.38])sed(s*12.15,z+t,s*90);
 }
}
ost(0,-33.5,28,.2);
ost(-9,-4,1.65,3.8);
for(const z of [-3.6,-8.2,-12.8]){
 ost(11.65,z,1.05,3.95);
 ost(13.05,z,.7,.7);
}
ost(10.8,.15,.65,.65);
for(const z of [-8.7,-12.35]){
 attesa.push([-8.5,z]);
 ost(-8.5,z,.86,2.7);
 for(const t of [-.83,0,.83])sed(-8.5,z+t,-90);
}
for(const x of [-11.9,11.9])ost(x,1.9,.8,.8);
for(const x of [-2.7,2.7])ost(x,-14.85,.76,.76);
for(const x of [-12.7,12.7])ost(x,-32.1,.85,.85);
for(const x of [-3.3,3.3])ost(x,-32.65,.52,.52);
ost(0,-32.65,.52,.52);
ost(0,-30.45,7.5,1.05);
for(const x of [-2.25,0,2.25]){
 ost(x,-31.65,.85,.86);
 sed(x,-31.65,180,.81);
}

// Due emicicli separati da una corsia centrale.
const ZC=-31.5;
for(let j=0;j<3;j++){
 const r=5.1+j*2.85;
 for(const s of [-1,1])for(let n=0;n<4;n++){
  const a=s*([20,15,12][j]+n*[13.8,12.7,11.8][j])*D;
  const w=[1.14,1.62,1.98][j],u=Math.sin(a),v=Math.cos(a);
  const x=r*u,z=ZC+r*v;
  consiglieri.push([x,z,a,w]);
  ost(x,z,Math.abs(v)*w+Math.abs(u)*.7,Math.abs(u)*w+Math.abs(v)*.7);
  const X=x+u*.88,Z=z+v*.88;
  ost(X,Z,.69,.69);
  sed(X,Z,a/D);
 }
}

export function dentro(K,M,O,A,V){
 const I=K.i;
 const og=(f,l,x,y,z,a=0,...p)=>K.arreda(I,f,l,x,y,z,a,...p);
 const B=(m,x,y,z,w,h,d,a=0)=>I(m,bx(w,h,d),x,y,z,a);
 const C=(m,x,y,z,r,h,n=12)=>I(m,cy(r,r,h,n),x,y,z);
 const oro=M.ottone,fer=M.ferro,mar=M.marmo;
 const crema=std(0xe4d6b7,.83,0);
 const avorio=std(0xf0e4ca,.65,0);
 const verde=std(0x244d42,.47,.06);
 const porfido=std(0x713b36,.32,.08);
 const ombra=std(0x34251e,.61,0);
 const rosso=std(0x792735,.85,0);
 const pelle=std(0x49302a,.46,0);
 const rame=std(0x98683d,.32,.55);
 const carta=std(0xf4eee0,.85,0);
 const luce=K.lit(std(0xffedc1,.3,0,{emissive:0xffd898}),.38,1.65);
 const display=K.lit(std(0x21424b,.3,.08,{emissive:0x79c6d0}),.25,.65);
 const legno=(base,scuro)=>{
  const map=tex(512,512,c=>{
   c.fillStyle=base;c.fillRect(0,0,512,512);
   let seed=873;
   const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
   for(let i=0;i<470;i++){
    const y=rnd()*512,k=rnd()*9;
    c.strokeStyle=i%4?scuro:'#ffc68b';
    c.globalAlpha=.025+rnd()*.13;c.lineWidth=.25+rnd()*1.7;
    c.beginPath();c.moveTo(0,y);
    c.bezierCurveTo(160,y-k,335,y+k,512,y);c.stroke();
   }
   c.globalAlpha=1;
  });
  return std(0xffffff,.39,.02,{map});
 };
 const noce=legno('#70432b','#28150e');
 const radica=legno('#915735','#3c1c12');
 const fondo=legno('#4e3022','#1b0e08');
 const scritta=(testo,w,h,bg='#203e35',fg='#f6dfaa')=>{
  const W=1024,T=Math.max(96,Math.round(W*h/w));
  const map=tex(W,T,c=>{
   c.fillStyle=bg;c.fillRect(0,0,W,T);
   c.strokeStyle=fg;c.lineWidth=4;c.strokeRect(10,10,W-20,T-20);
   c.lineWidth=1.5;c.strokeRect(17,17,W-34,T-34);
   c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';
   c.font=`bold ${Math.floor(T*.55)}px Georgia,serif`;
   c.fillText(testo,W/2,T*.52,W-55);
  });
  return std(0xffffff,.48,.04,{map});
 };
 const targa=(t,x,y,z,w,h,a=0,bg,fg)=>{
  I(scritta(t,w,h,bg,fg),pl(w,h),x,y,z,a);
 };
 const quadro=(P,m,x,y,z,w,h)=>{
  P(fondo,bx(w+.23,h+.23,.09),x,y,z);
  P(oro,bx(w+.13,h+.13,.045),x,y,z+.065);
  P(m,pl(w,h),x,y,z+.09);
 };
 // Pavimento a campiture e fasce di marmo (alzato sopra il podio esterno per evitare righe z-fighting).
 K.pavimento(piano([[-14,14,-33.6,3.1]],.03,[2,2]),mar);
 const fascia=(m,x,z,w,d,y=.036)=>B(m,x,y,z,w,.008,d);
 for(const s of [-1,1]){
  for(const x of [3.42,5.48,12.95]){
   fascia(verde,s*x,-6.45,.115,18.55);
   fascia(oro,s*(x+.105),-6.45,.024,18.55,.039);
  }
  for(const z of [1.85,-14.82]){
   fascia(verde,s*8.15,z,9.65,.13);
   fascia(porfido,s*8.15,z+.16,9.65,.054);
  }
  fascia(verde,s*13,-24.94,.18,16.3);
  fascia(oro,s*12.8,-24.94,.035,16.3);
 }
 for(const z of [-17.15,-32.95])fascia(verde,0,z,26,.14);
 const rosa=tex(1024,1024,c=>{
  c.translate(512,512);
  const cerchio=(r,col)=>{
   c.beginPath();c.arc(0,0,r,0,PI*2);c.fillStyle=col;c.fill();
  };
  cerchio(510,'#294a40');cerchio(494,'#b69455');
  cerchio(485,'#f1e4c9');cerchio(451,'#763e35');
  cerchio(441,'#ebdec3');
  for(let i=0;i<32;i++){
   c.rotate(PI/16);c.fillStyle=i%2?'#956d3f':'#27483f';
   c.beginPath();c.moveTo(-5,-455);c.lineTo(0,-480);
   c.lineTo(5,-455);c.fill();
  }
  for(let i=0;i<16;i++){
   const r=i%2?272:i%4?350:435;
   for(const s of [-1,1]){
    c.fillStyle=s<0?'#284438':'#a46844';
    c.beginPath();c.moveTo(0,0);c.lineTo(s*61,-116);
    c.lineTo(0,-r);c.closePath();c.fill();
   }
   c.rotate(PI/8);
  }
  cerchio(74,'#b89553');cerchio(61,'#304b40');cerchio(29,'#e1c582');
 });
 I(std(0xffffff,.29,.04,{map:rosa,transparent:true,alphaTest:.5}),
  pl(5.85,5.85),0,.047,-6.75,0,-H);
 // Murature e portali passanti.
 for(const s of [-1,1]){
  I(M.intonaco,tiled(.2,6.2,36.7,[3,3]),s*13.9,3.1,-15.25);
  B(M.intonaco,s*7.85,3.1,3,12.3,6.2,.2);
  B(crema,s*7.75,3.1,-16.15,12.5,6.2,.3);
 }
 B(M.intonaco,0,5.3,3,3.4,1.8,.2);
 B(crema,0,5.3,-16.15,3,1.8,.3);
 B(crema,0,3.1,-33.5,28,6.2,.2);
 const portale=(z,a,w)=>{
  const P=qui(I,0,0,z,a);
  for(const s of [-1,1]){
   P(M.pietra,bx(.32,4.4,.22),s*(w/2+.16),2.2,0);
   P(mar,bx(.47,.35,.29),s*(w/2+.23),.175,.02);
   P(oro,bx(.045,4.05,.045),s*(w/2+.05),2.22,.13);
   P(mar,bx(.5,.2,.34),s*(w/2+.22),4.3,.04);
  }
  P(mar,bx(w+1,.28,.33),0,4.54,.035);
  P(oro,bx(w+1.12,.055,.36),0,4.705,.04);
  P(avorio,bx(w+1.18,.12,.4),0,4.79,.04);
 };
 portale(2.88,PI,3.4);portale(-15.98,0,3);portale(-16.32,PI,3);
 targa('PALAZZO DEL CONSIGLIO COMUNALE',0,5.32,2.85,8.5,.58,PI);
 targa('SALA DEL CONSIGLIO',0,5.26,-15.965,5.25,.54);
 targa('ATRIO',0,5.24,-16.34,2.2,.46,PI);
 // Zoccoli, cornici e pannellature.
 const parete=(x,z,a,L,sala)=>{
  const P=qui(I,x,0,z,a),m=sala?noce:M.pietra;
  P(m,bx(L,1.12,.09),0,.56,.045);
  for(const [y,h,d,mat] of [
   [.1,.2,.17,sala?fondo:verde],[1.11,.12,.16,m],
   [1.2,.045,.18,oro],[5.52,.08,.14,oro],
   [5.66,.19,.23,avorio],[5.84,.12,.33,mar],
   [6.02,.22,.46,avorio]
  ])P(mat,bx(L,h,d),0,y,d/2);
  const n=Math.max(1,Math.round(L/1.5)),w=L/n;
  for(let j=0;j<n;j++){
   const u=(j+.5)*w-L/2;
   P(sala?radica:mar,bx(w-.15,.72,.035),u,.64,.105);
   P(sala?noce:M.pietra,bx(w-.25,.61,.025),u,.64,.135);
  }
 };
 for(const s of [-1,1]){
  parete(s*13.8,-6.55,-s*H,18.9,false);
  parete(s*13.8,-24.85,-s*H,17.1,true);
  parete(s*7.75,2.9,PI,12.1,false);
  parete(s*7.65,-16,0,12.3,false);
  parete(s*7.65,-16.3,PI,12.3,true);
 }
 parete(0,-33.4,0,27.6,true);
 // Soffitto a cassettoni nelle due sale.
 B(avorio,0,6.27,-15.25,28,.14,36.7);
 for(const [z0,z1,sala] of [[-16,2.9,false],[-33.4,-16.3,true]]){
  const n=sala?5:6,d=(z1-z0)/n,m=sala?noce:crema;
  for(let j=0;j<=n;j++){
   const z=z0+j*d;
   B(m,0,6.045,z,27.6,.25,.23);
   B(sala?radica:avorio,0,5.91,z,27.6,.055,.31);
   B(oro,0,5.875,z,27.6,.018,.035);
  }
  for(let j=-3;j<=3;j++){
   B(m,j*4.5,6.045,(z0+z1)/2,.23,.25,z1-z0);
   B(sala?radica:avorio,j*4.5,5.91,(z0+z1)/2,.31,.055,z1-z0);
  }
  for(let j=0;j<n;j++)for(let k=-3;k<3;k++){
   const x=(k+.5)*4.5,z=z0+(j+.5)*d;
   B(sala?crema:avorio,x,6.17,z,4.04,.055,d-.43);
   C(oro,x,6.116,z,.19,.06,16);
   C(avorio,x,6.065,z,.13,.06,12);
  }
 }
 for(const [x,z] of colonne){
  og(Or.colonna,O,x,0,z,0,5.86,.34,'ionico');
  B(mar,x,5.84,z,1.15,.16,1.15);
 }
 // Lanterne sospese, con vetro opalino.
 const lanterna=(x,z,l)=>{
  C(fer,x,5.88-l/2,z,.022,l);
  const y=5.88-l;
  C(oro,x,y,z,.29,.09,8);
  C(luce,x,y-.34,z,.225,.6,8);
  C(oro,x,y-.67,z,.27,.08,8);
  C(fer,x,y-.76,z,.075,.12,8);
  for(let j=0;j<4;j++){
   const a=j*H+PI/4;
   C(fer,x+.225*Math.sin(a),y-.34,z+.225*Math.cos(a),.013,.61,6);
  }
 };
 for(const z of [-1.6,-6.7,-11.9])for(const x of [-7,0,7])lanterna(x,z,.65);
 for(const z of [-19.7,-25.1,-30.3])for(const x of [-6.7,0,6.7])lanterna(x,z,.58);
 // Accoglienza e memoria civica.
 og(Ar.portiere,A,-9,0,-4,H);
 targa('INFORMAZIONI',-8.135,.77,-4,2.25,.33,H);
 og(Or.orologio,O,-13.56,3.75,-4,H,.82);
 for(const s of [-1,1]){
  og(Ar.pianta,A,s*11.9,0,1.9,0,2.3);
  og(Ar.statua_busto,A,s*2.7,0,-14.85);
  og(Or.stemma,O,s*7.6,3.58,-15.76);
 }
 for(const [x,z] of attesa)og(Ar.panca,A,x,0,z,H,2.7);
 for(const z of [-8.4,-12.55])og(Ar.bacheca,A,-13.56,1.35,z,H);
 for(const x of [-8.2,8.2])og(Ar.bacheca,A,x,1.35,2.68,PI);
 for(const [x,n] of [[-5.8,0],[5.8,1]]){
  og(Or.bandiera,O,x,0,-15.42,0,n);
  ostUna(x,-15.42,.5,.5);
 }
 function ostUna(x,z,w,d){
  if(!INGOMBRI.some(q=>q[0]===x&&q[1]===z))ost(x,z,w,d);
 }
 // Sportelli vetrati, monitor e passadocumenti.
 const monitor=(P,x,y,z,a=0)=>{
  P(fer,bx(.33,.035,.23),x,y+.018,z,a);
  P(fer,bx(.055,.25,.055),x,y+.14,z,a);
  P(M.nero,bx(.56,.36,.055),x,y+.36,z,a);
  P(display,pl(.505,.302),x+.031*Math.sin(a),y+.36,z+.031*Math.cos(a),a);
 };
 const uffici=['ANAGRAFE','TRIBUTI','POLIZIA LOCALE'];
 for(let j=0;j<3;j++){
  const z=-3.6-j*4.6,P=qui(I,11.65,0,z,-H);
  P(noce,bx(3.9,.95,.83),0,.475,0);
  P(fondo,bx(3.94,.12,.88),0,.06,0);
  for(const x of [-1.28,0,1.28]){
   P(radica,bx(1.16,.65,.06),x,.54,.43);
   P(noce,bx(1.06,.55,.04),x,.54,.47);
  }
  P(mar,bx(4,.105,1.06),0,1.005,0);
  P(oro,bx(3.98,.035,.04),0,.955,.525);
  for(const x of [-1.91,-.62,.62,1.91])
   P(oro,bx(.045,1.54,.045),x,1.82,.14);
  for(const x of [-1.27,1.27])P(M.glass,bx(1.24,1.48,.018),x,1.805,.14);
  P(M.glass,bx(1.18,1.16,.018),0,1.97,.14);
  P(oro,bx(1.24,.04,.045),0,1.39,.14);
  P(noce,bx(3.98,.4,.19),0,2.76,.14);
  P(oro,bx(4.04,.05,.22),0,2.985,.14);
  P(scritta(uffici[j],3.7,.34),pl(3.7,.34),0,2.76,.242);
  P(fer,bx(.56,.025,.42),0,1.07,.23);
  P(carta,bx(.29,.014,.225),.06,1.092,.27);
  monitor(P,-.96,1.06,-.22,PI);
  P(M.nero,bx(.44,.028,.17),-.92,1.08,-.43);
  P(scritta('0'+(j+1),.54,.29,'#181e1c','#ffbe65'),pl(.54,.29),1.32,2.24,.17);
  og(Ve.sgabello,V,13.05,0,z,-H);
  B(noce,13.53,.61,z,.38,1.22,3.8);
  B(mar,13.52,1.25,z,.45,.06,3.85);
  for(let k=0;k<14;k++){
   const h=.29+(k%4)*.026;
   B([verde,rosso,ombra][k%3],13.51,1.28+h/2,z-1.6+k*.23,.26,h,.18);
   B(carta,13.375,1.42,z-1.6+k*.23,.012,.09,.11);
  }
 }
 const T=qui(I,10.8,0,.15,-H);
 T(fer,bx(.58,.095,.58),0,.048,0);
 T(verde,bx(.39,.94,.33),0,.55,0);
 T(oro,bx(.44,.045,.37),0,1.01,0);
 T(avorio,rb(.6,.69,.4,.05),0,1.36,0);
 T(scritta('PRENDI NUMERO',.53,.19),pl(.53,.19),0,1.55,.206);
 T(display,pl(.41,.19),0,1.33,.207);
 T(M.nero,bx(.27,.045,.025),0,1.15,.21);
 T(carta,bx(.16,.015,.11),0,1.13,.263);
 // Sedie imbottite, schienale rivolto verso +Z.
 const sedia=(P,x,y,z,alta=false)=>{
  const h=alta?1.35:.94,w=alta?.73:.62;
  for(const s of [-1,1])for(const t of [-1,1])
   P(fondo,bx(.05,.46,.05),x+s*(w/2-.06),y+.23,z+t*.23);
  P(noce,bx(w,.1,.56),x,y+.39,z);
  P(alta?rosso:pelle,bx(w-.055,.095,.53),x,y+.45,z);
  P(noce,bx(w,h-.44,.09),x,y+(h+.44)/2,z+.265);
  P(alta?rosso:pelle,bx(w-.115,h-.56,.065),x,y+(h+.43)/2,z+.19);
  P(radica,bx(w+.035,.065,.115),x,y+h,z+.265);
  if(alta)for(const s of [-1,1]){
   P(noce,bx(.065,.25,.065),x+s*.345,y+.565,z-.16);
   P(radica,bx(.085,.075,.56),x+s*.345,y+.72,z);
  }
 };
 const accessori=(P,x,y,z,w)=>{
  P(pelle,bx(w*.56,.018,.365),x,y+.01,z);
  P(carta,bx(.21,.014,.285),x-.035,y+.028,z,.09);
  P(M.nero,bx(.13,.035,.1),x-w*.34,y+.025,z-.13);
  P(fer,cy(.009,.009,.29,6),x-w*.34,y+.164,z-.079,0,.36);
  P(M.nero,cy(.022,.019,.095,8),x-w*.34,y+.324,z-.012,0,.64);
  P(oro,cy(.085,.095,.035,10),x+w*.34,y+.025,z-.12);
  P(oro,cy(.014,.019,.235,8),x+w*.34,y+.15,z-.12);
  P(verde,bx(.24,.09,.14),x+w*.34,y+.286,z-.095);
  P(luce,bx(.205,.023,.115),x+w*.34,y+.235,z-.095);
 };
 for(const [x,z,a,w] of consiglieri){
  const P=qui(I,x,0,z,a);
  P(fondo,bx(w,.095,.62),0,.053,0);
  P(noce,bx(w-.035,.73,.11),0,.416,-.255);
  P(radica,bx(w-.16,.49,.038),0,.425,-.326);
  P(noce,bx(w-.245,.405,.025),0,.425,-.355);
  for(const s of [-1,1])P(noce,bx(.065,.75,.61),s*(w/2-.06),.4,0);
  P(radica,bx(w,.085,.72),0,.8,0);
  P(oro,bx(w,.019,.022),0,.773,-.365);
  accessori(P,0,.844,0,w);
  sedia(P,0,0,.88);
 }
 // Presidenza: pedana di due gradini e banco intarsiato.
 B(noce,0,.085,-31.37,9.5,.17,3.95);
 B(radica,0,.245,-31.51,9.05,.15,3.67);
 B(rosso,0,.325,-31.52,8.8,.014,3.5);
 B(oro,0,.165,-29.4,9.48,.025,.034);
 B(oro,0,.318,-29.68,9.04,.025,.034);
 B(fondo,0,.405,-30.45,7.5,.15,1);
 B(noce,0,.82,-30.45,7.38,.83,.88);
 for(let j=-3;j<=3;j++){
  B(radica,j*1.03,.82,-29.986,.93,.67,.06);
  B(oro,j*1.03,.82,-29.95,.81,.55,.025);
  B(noce,j*1.03,.82,-29.93,.77,.51,.025);
 }
 B(radica,0,1.265,-30.45,7.56,.105,1.08);
 B(oro,0,1.21,-29.906,7.53,.032,.024);
 for(const x of [-2.25,0,2.25]){
  const P=qui(I,x,0,-31.65,PI);
  sedia(P,0,.33,0,true);
  accessori(P,0,1.32,-1.2,1.6);
 }
 targa('PRESIDENZA',0,.82,-29.9,1.76,.33);
 for(const [x,n] of [[-3.3,0],[0,2],[3.3,1]])
  og(Or.bandiera,O,x,.33,-32.65,0,n);
 og(Or.stemma,O,0,4.4,-33.13);
 for(const s of [-1,1]){
  og(Ar.pianta,A,s*12.7,0,-32.1,0,2.55);
  for(const x of [5.65,10.5]){
   const X=s*x;
   B(fondo,X,3.31,-33.25,3.95,4.25,.13);
   B(rosso,X,3.31,-33.16,3.73,4.05,.09);
   B(oro,X,5.42,-33.02,4.18,.085,.13);
   for(let k=0;k<13;k++){
    const u=X+(k-6)*.28;
    I(rosso,cy(.17,.18,4,8),u,3.31,-33.065);
   }
   B(rame,X,1.34,-32.9,3.83,.065,.05);
  }
 }
 // Quattro tele piane da sostituire con i dipinti del municipio.
 for(const s of [-1,1]){
  const P=qui(I,s*13.6,0,-24.85,-s*H);
  for(let j=0;j<2;j++){
   const n=(s<0?1:3)+j;
   quadro(P,M['dipinto'+n]||crema,j?3.7:-3.7,3.45,0,3,2);
  }
  for(const z of [-17.8,-24.85,-31.55]){
   og(Ar.applique,A,s*13.52,3.45,z,-s*H);
   B(noce,s*13.65,3.33,z,.18,4.2,.36);
   B(oro,s*13.61,5.36,z,.25,.11,.5);
  }
 }
 for(const [x,z,a] of pubblico){
  const P=qui(I,x,0,z,a);
  P(fondo,bx(1.65,.1,.63),0,.375,0);
  P(rosso,bx(1.59,.105,.59),0,.45,0);
  P(noce,bx(1.65,.59,.085),0,.715,-.29);
  P(rosso,bx(1.54,.43,.075),0,.745,-.224);
  P(radica,bx(1.69,.062,.105),0,1.015,-.29);
  for(const s of [-1,1]){
   P(noce,bx(.095,.38,.55),s*.695,.19,0);
   P(noce,bx(.075,.25,.075),s*.79,.58,.18);
   P(radica,bx(.09,.065,.59),s*.79,.72,0);
  }
 }
 for(const s of [-1,1]){
  const P=qui(I,s*7.7,0,-16.5,PI);
  quadro(P,verde,0,3.24,0,4.4,1.52);
  P(scritta('CONSIGLIO COMUNALE',4.15,.6),pl(4.15,.6),0,3.45,.105);
  P(scritta('SPAZIO RISERVATO AL PUBBLICO',3.65,.32),pl(3.65,.32),0,2.93,.105);
 }
}
