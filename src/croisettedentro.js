import * as T from 'three';
import {rb,bx,cy,pl,tex,std,tiled} from './cantiere.js';
import {piano,qui} from './luogo.js';
import * as Or from './ornati.js';
import * as Ar from './arredoandrone.js';
import * as Ve from './arredovesper.js';

const PI=Math.PI,H=PI/2;
const colonne=[[-7.6,-5.7],[-7.6,3.8],[-7.6,9.7],[5.3,-5.7],[5.3,3.8],[5.3,9.7]];
const poltrone=[
 [7.6,-1.1,H],[12.9,-1.1,-H],[8,2.4,H],[12.8,2.4,-H],
 [-12,5.6,H],[-8.9,5.6,-H],[-12,9,H],[-8.9,9,-H],
 [-4.6,-30,H],[.4,-30,-H],[5.2,-35,0],[8.6,-35,0]
];
const tavoli=[[10.3,-1.1],[10.4,2.4],[-10.45,5.6],[-10.45,9],[-2.1,-30],[6.9,-34]];
const fronte=[[-15,-13.35],[-9.45,-8.35],[-4.45,-1.9],[1.9,4.45],[8.35,9.45],[13.35,15]];
export const INGOMBRI=[
 [0,-10,15,.16],[-15,1.8,.16,11.8],[15,1.8,.16,11.8],
 ...fronte.map(([a,b])=>[(a+b)/2,13.6,(b-a)/2,.16]),
 ...colonne.map(([x,z])=>[x,z,.48,.48]),
 [-11,-4,.64,2.65],[-14.45,-4,.45,2.8],
 [9,-6.3,3.15,3.65],[-4,-9.73,1.45,.3],[4,-9.73,1.45,.3],
 [0,2,1.12,1.12],[11,8,1.65,1.95],[-5,10,.88,.53],
 [10.3,-3.15,1.78,.6],[-10.5,11.4,1.8,.6],
 ...poltrone.map(([x,z])=>[x,z,.56,.56]),
 ...tavoli.map(([x,z])=>[x,z,.52,.52]),
 [0,-40,15,.16],[0,-24,15,.16],[-15,-32,.16,8],[15,-32,.16,8],
 [-10,-37.4,2.1,1.65],[-13,-38,.62,.62],[-7,-38,.62,.62],
 [-2.1,-32.45,1.8,.62],[6.9,-37.8,1.8,.67],[6.9,-36.6,.5,.5],
 [10.7,-32.5,.13,1.3],[10.7,-25.9,.13,1.9],[12.85,-33.8,2.15,.13],
 [12.9,-30.8,1.05,1.75],[14.35,-26.4,.58,1],
 [-10,-25.1,2.2,.65],[-13.7,1.2,.58,.58],[13.7,11.5,.58,.58]
];
export const SEDUTE=[
 ...poltrone.map(([x,z,a])=>[x,z,(180-a*180/PI+360)%360,.46]),
 [9.5,-3.1,180,.46],[11.1,-3.1,180,.46],
 [-11.3,11.35,0,.46],[-9.7,11.35,0,.46],
 [-2.9,-32.4,180,.46],[-1.3,-32.4,180,.46],[6.9,-36.6,0,.46]
];
export const GENTE=[
 [-12.35,-4,90,'reception'],[-12.35,-2.5,90,'concierge'],
 [-3.6,10,180,'portiere'],[6.7,1.1,90,'cameriere'],
 [-9.2,-4,270,'ospite'],[-3.4,-7.2,0,'ospite'],
 [3.3,5.7,225,'ospite'],[8.3,7.5,90,'ospite']
];

export function dentro(K,M,O,A,V){
 const I=K.i;
 const og=(f,l,x,y,z,a=0,...p)=>K.arreda(I,f,l,x,y,z,a,...p);
 const B=(m,x,y,z,w,h,d,a=0)=>I(m,bx(w,h,d),x,y,z,a);
 const R=(m,x,y,z,w,h,d,r=.05,a=0)=>I(m,rb(w,h,d,r),x,y,z,a);
 const C=(m,x,y,z,r,h,b=r,n=24)=>I(m,cy(r,b,h,n),x,y,z);
 const oro=M.ottone,nero=M.nero,bianco=std(0xfff1d8,.39,.04);
 const avorio=std(0xead8b9,.65,0),stucco=std(0xfff8e9,.55,0);
 const noce=std(0x49271c,.29,.05),rosso=std(0x831d2d,.83,0);
 const velluto=std(0x285951,.85,0),seta=std(0xd5a769,.72,0);
 const ebano=std(0x130f10,.14,.22),porcellana=std(0xfff7dc,.19,.04);
 const lamp=K.lit(std(0xffe6b1,.24,0,{emissive:0xffc777}),.55,2.2);
 const cristallo=K.lit(std(0xfff9e9,.09,.28,{emissive:0xffdfad}),.16,.85);
 let seme=812;
 const rnd=()=>((seme=Math.imul(seme,1664525)+1013904223>>>0)/4294967296);
 // Venature e giunti del marmo.
 function marmo(base,vena,scacchi=false){
  const map=tex(1024,1024,c=>{
   c.fillStyle=base;c.fillRect(0,0,1024,1024);
   for(let j=0;j<180;j++){
    c.strokeStyle=vena;c.globalAlpha=.025+rnd()*.12;c.lineWidth=.4+rnd()*3;
    c.beginPath();let y=rnd()*1500-350;
    for(let x=-10;x<1050;x+=8){y+=rnd()*12-2;c.lineTo(x,y+21*Math.sin(x/54+j))}
    c.stroke();
   }
   c.globalAlpha=1;
   if(scacchi)for(let x=0;x<1024;x+=256)for(let y=0;y<1024;y+=256){
    c.strokeStyle='#ae9b82';c.lineWidth=2;c.strokeRect(x,y,256,256);
    c.fillStyle='#242124';
    for(const u of [x,x+256])for(const v of [y,y+256]){
     c.save();c.translate(u,v);c.rotate(PI/4);c.fillRect(-24,-24,48,48);c.restore();
    }
   }
  });
  map.wrapS=map.wrapT=T.RepeatWrapping;
  return std(0xffffff,.23,.06,{map});
 }
 const pav=marmo('#f2e7d2','#806853',true);
 const rosa=marmo('#d7b6ac','#685465'),crema=marmo('#f7edda','#988577');
 K.pavimento(piano([[-15,15,-10,13.6],[-15,15,-40,-24]],0,[3.2,3.2]),pav);
 function fascia(x,z,w,d){
  for(const s of [-1,1]){
   B(nero,x,.009,z+s*d/2,w,.016,.115);
   B(nero,x+s*w/2,.009,z,.115,.016,d);
   B(oro,x,.012,z+s*(d/2-.16),w-.32,.012,.026);
   B(oro,x+s*(w/2-.16),.012,z,.026,.012,d-.32);
  }
 }
 fascia(0,1.8,27.8,21.3);fascia(0,-32,27.8,13.8);
 // Cartigli e insegne smaltate.
 function scritta(t,x,y,z,w,h,a=0){
  const map=tex(1024,192,c=>{
   c.fillStyle='#33271e';c.fillRect(0,0,1024,192);
   c.strokeStyle='#dfb66b';c.lineWidth=6;c.strokeRect(9,9,1006,174);
   c.fillStyle='#f4d493';c.textAlign='center';c.textBaseline='middle';
   c.font='bold 105px Georgia';c.fillText(t,512,100,965);
  });
  I(std(0xffffff,.34,.18,{map}),pl(w,h),x,y,z,a);
 }
 // Pareti a pannelli con doppia cornice dorata.
 function muro(x,z,l,a,h=5.6){
  const P=qui(I,x,0,z,a);
  const b=(m,u,y,v,w,k,d)=>P(m,bx(w,k,d),u,y,v);
  b(avorio,0,h/2,-.12,l,h,.24);
  for(const [y,k,d,m] of [[.13,.26,.12,crema],[.31,.05,.1,oro],[1.04,.09,.12,bianco],[1.13,.025,.13,oro],[h-.33,.22,.21,stucco],[h-.48,.045,.17,oro],[h-.1,.18,.34,bianco]])
   b(m,0,y,d/2,l,k,d);
  const n=Math.max(1,Math.round(l/2.35)),w=l/n;
  for(let j=0;j<n;j++){
   const u=(j+.5)*w-l/2;
   for(const [y,k] of [[.67,.51],[(h+.65)/2,h-2.04]]){
    b(bianco,u,y,.018,w-.19,k,.036);
    for(const s of [-1,1]){
     b(oro,u+s*(w/2-.16),y,.048,.023,k-.1,.026);
     b(oro,u,y+s*(k/2-.05),.048,w-.3,.023,.026);
    }
   }
  }
 }
 for(const [z,l] of [[1.8,23.6],[-32,16]]){
  muro(-15,z,l,H);muro(15,z,l,-H);
  B(stucco,0,5.7,z,30,.2,l);
 }
 muro(0,-10,30,0);muro(0,-24,30,PI);
 for(const [a,b] of fronte)muro((a+b)/2,13.6,b-a,PI);
 B(avorio,0,4.85,13.7,3.8,1.5,.2);
 B(oro,0,4.14,13.55,3.95,.075,.12);
 scritta('HOTEL DE LA CROISETTE',0,4.75,13.57,3.7,.56,PI);
 // Écoinçons au-dessus des baies, sans vitrage côté rue.
 function arco(x,z,w,base,top,a=0){
  const P=qui(I,x,0,z,a),r=w/2;
  const s=new T.Shape();
  s.moveTo(-r,base);s.absarc(0,base,r,PI,0,true);
  s.lineTo(r,top);s.lineTo(-r,top);s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:.19,bevelEnabled:false,curveSegments:18});
  P(avorio,g,0,0,-.19);
  P(oro,new T.TorusGeometry(r,.046,8,36,PI),0,base,.035);
  for(const k of [-1,1])P(oro,bx(.065,base,.07),k*r,base/2,.035);
 }
 for(const x of [-11.4,-6.4,6.4,11.4])arco(x,13.6,3.9,3.23,5.6,PI);
 for(const [x,z] of colonne){
  C(crema,x,.19,z,.49,.38,.49,8);
  C(oro,x,.43,z,.4,.1);
  I(rosa,tiled(.53,4.45,.53,[1,2]),x,2.72,z);
  C(rosa,x,2.72,z,.36,4.48,.39,32);
  for(const y of [.57,4.86,5.05])C(oro,x,y,z,.42,.066);
  C(bianco,x,5.2,z,.57,.32,.39,12);
  B(crema,x,5.46,z,1.13,.25,1.13);
 }
 // Affresco ovale con nuvole e filetti concentrici.
 const cielo=tex(1024,768,c=>{
  const g=c.createLinearGradient(0,0,0,768);
  g.addColorStop(0,'#83adc3');g.addColorStop(.6,'#c7d9d5');g.addColorStop(1,'#edc69c');
  c.fillStyle=g;c.fillRect(0,0,1024,768);
  for(let i=0;i<95;i++){
   const x=rnd()*1024,y=rnd()*768;
   for(let j=0;j<8;j++){
    c.fillStyle=j<3?'rgba(181,148,136,.13)':'rgba(255,244,218,.25)';
    c.beginPath();c.ellipse(x+rnd()*130-65,y+rnd()*40-j*4,25+rnd()*60,12+rnd()*24,0,0,2*PI);c.fill();
   }
  }
 });
 const fresco=std(0xffffff,.85,0,{map:cielo,side:T.DoubleSide});
 function rosone(x,z,w,d){
  const g=new T.CircleGeometry(1,80);g.scale(w,d,1);
  I(fresco,g,x,5.565,z,0,H);
  for(const [r,m] of [[1,oro],[1.035,bianco],[1.07,oro]]){
   const t=new T.TorusGeometry(1,.009,6,80);t.scale(w*r,d*r,5);
   I(m,t,x,5.52,z,0,H);
  }
 }
 rosone(0,2,6.4,7.7);rosone(-2,-32,5,3.3);
 for(const x of [-13,-10,8,12])for(const z of [-6,-1,4,9]){
  for(const s of [-1,1]){
   B(bianco,x+s*1.35,5.53,z,.11,.14,4.4);
   B(oro,x,5.51,z+s*2.15,2.8,.07,.045);
  }
 }
 // Lampadario a cascate di cristallo.
 C(oro,0,5.25,2,.095,.64);
 C(oro,0,4.76,2,.29,.39,.16);
 const goccia=new T.OctahedronGeometry(1,0);
 for(const [r,y,n] of [[1.62,4.55,72],[1.25,4.19,60],[.92,3.85,48],[.57,3.53,32],[.27,3.25,18]]){
  I(oro,new T.TorusGeometry(r,.037,8,64),0,y,2,0,H);
  for(let j=0;j<n;j++){
   const a=j*2*PI/n,x=r*Math.cos(a),z=2+r*Math.sin(a);
   const g=goccia.clone();g.scale(.055,.15+.08*(j%3),.055);
   I(cristallo,g,x,y-.22,z,a);
   if(j%6===0){
    C(oro,x,y+.095,z,.028,.19);
    C(lamp,x,y+.26,z,.045,.19,.071,10);
   }
  }
 }
 for(let j=0;j<12;j++){
  const a=j*PI/6;
  const path=new T.CatmullRomCurve3([new T.Vector3(0,4.95,2),new T.Vector3(.9*Math.cos(a),4.6,2+.9*Math.sin(a)),new T.Vector3(1.62*Math.cos(a),4.55,2+1.62*Math.sin(a))]);
  I(oro,new T.TubeGeometry(path,10,.025,5,false),0,0,0);
 }
 C(cristallo,0,3.03,2,.15,.37,.025,12);
 // Banco della portineria e casellario delle chiavi.
 R(noce,-11,.54,-4,1.13,1.08,5.2,.1);
 R(crema,-11,1.13,-4,1.34,.14,5.42,.065);
 for(const y of [.12,.94])B(oro,-10.42,y,-4,.06,.055,5.1);
 for(let j=-2;j<=2;j++){
  B(avorio,-10.41,.53,-4+j,.055,.68,.86);
  B(oro,-10.37,.53,-4+j,.025,.55,.72);
  B(noce,-10.35,.53,-4+j,.023,.5,.67);
 }
 scritta('RECEPTION',-10.32,.56,-4,2.3,.42,H);
 B(noce,-14.5,2.06,-4,.56,2.9,5.2);
 for(let j=0;j<=12;j++)B(oro,-14.18,2.08,-6.4+j*.4,.09,2.55,.026);
 for(let j=0;j<=6;j++)B(seta,-14.17,.82+j*.42,-4,.11,.036,4.82);
 for(let j=0;j<12;j++)for(let k=0;k<6;k++){
  const z=-6.2+j*.4,y=1.03+k*.42;
  B(ebano,-14.2,y,z,.04,.32,.32);
  if(rnd()>.28){
   I(oro,new T.TorusGeometry(.045,.009,5,10),-14.14,y+.05,z,H);
   B(oro,-14.13,y-.045,z,.028,.125,.024);
  }
 }
 og(Or.orologio,O,-14.7,4.27,-4,H,.5);
 C(oro,-10.77,1.26,-3,.125,.1,.16);
 C(oro,-10.77,1.34,-3,.033,.08);
 og(Or.vaso_fiori,O,-11,1.21,-5.85);
 // Ascensori con porte in ottone spazzolato.
 for(const x of [-4,4]){
  B(noce,x,1.85,-9.79,2.95,3.7,.33);
  for(const s of [-1,1]){
   B(oro,x+s*.55,1.55,-9.585,1.085,3.1,.09);
   B(nero,x+s*.55,1.57,-9.531,.84,2.66,.018);
   B(oro,x+s*.55,1.57,-9.517,.78,2.59,.018);
   B(crema,x+s*1.28,1.76,-9.52,.25,3.52,.32);
   B(oro,x+s*1.28,3.48,-9.47,.36,.15,.4);
  }
  B(crema,x,3.69,-9.51,3.12,.25,.42);
  scritta('SUITE',x,3.35,-9.55,1.47,.35);
  B(oro,x-1.6,1.25,-9.8,.19,.39,.15);
  I(lamp,cy(.052,.052,.045,12),x-1.6,1.26,-9.7,0,H);
 }
 og(Or.stemma,O,0,3.65,-9.74);
 og(Ar.specchio,A,0,1.05,-9.78,0,2.9,2.25);
 // Scala monumentale con passatoia e cordone di chiusura.
 for(let j=0;j<18;j++){
  const y=(j+1)*.205,z=-2.95-j*.365;
  B(crema,9.25,y/2,z,5.5,y,.368);
  B(rosso,9.25,y+.014,z,2.88,.028,.367);
  B(rosso,9.25,y-.09,z+.185,2.88,.205,.018);
  for(const s of [-1,1]){
   B(oro,9.25+s*1.34,y+.032,z,.045,.013,.365);
   if(j%2===0){
    C(crema,9.25+s*2.61,y+.4,z,.075,.8,.115,12);
    C(oro,9.25+s*2.61,y+.82,z,.115,.07);
   }
  }
 }
 for(const s of [-1,1]){
  I(noce,rb(.16,.15,7.54,.06),9.25+s*2.61,2.79,-6.08,0,.512);
  C(oro,9.25+s*2.1,.52,-2.47,.043,1.04);
  C(oro,9.25+s*2.1,.06,-2.47,.22,.12,.25);
  I(oro,new T.SphereGeometry(.102,12,8),9.25+s*2.1,1.08,-2.47);
 }
 const corda=new T.CatmullRomCurve3([new T.Vector3(7.15,1,-2.47),new T.Vector3(9.25,.62,-2.47),new T.Vector3(11.35,1,-2.47)]);
 I(rosso,new T.TubeGeometry(corda,24,.04,8,false),0,0,0);
 // Salotto da tè.
 function sofa(x,z,a){
  const P=qui(I,x,0,z,a);
  P(noce,rb(3.5,.24,1.1,.09),0,.24,0);
  P(velluto,rb(3.42,.84,.29,.13),0,.72,-.44);
  for(const s of [-1,1]){
   P(velluto,rb(.3,.57,1.05,.14),s*1.61,.53,0);
   P(velluto,rb(1.39,.24,.84,.11),s*.72,.46,.08);
   P(seta,rb(.53,.52,.2,.08),s*1.09,.79,-.19,0,-.15,s*.14);
  }
 }
 sofa(10.3,-3.15,0);sofa(-10.5,11.4,PI);sofa(-2.1,-32.45,0);
 for(const [x,z,a] of poltrone)og(Ve.poltrona,V,x,0,z,a,1);
 for(const [x,z] of tavoli){
  C(oro,x,.08,z,.27,.12,.37);C(oro,x,.34,z,.055,.48,.09);
  C(crema,x,.61,z,.51,.085);
  for(const s of [-1,1]){
   C(porcellana,x+s*.24,.67,z,.105,.025);
   C(porcellana,x+s*.24,.732,z,.069,.105,.045);
  }
 }
 C(oro,0,.12,2,.55,.22,.75);C(rosa,0,.55,2,.26,.76,.39);
 C(oro,0,.94,2,1.08,.085);C(crema,0,1.025,2,1.1,.1);
 og(Or.vaso_fiori,O,0,1.08,2);
 for(const [x,z] of [[-13.7,1.2],[13.7,11.5]])og(Ar.pianta,A,x,0,z,0,2.3);
 // Pianoforte a coda, tastiera verso la sala.
 const sag=new T.Shape();
 sag.moveTo(-.87,0);sag.lineTo(.87,0);sag.lineTo(.87,1.12);
 sag.bezierCurveTo(.85,1.92,.17,2.62,-.52,2.46);
 sag.bezierCurveTo(-1.04,2.35,-.87,1.53,-.87,0);
 const corpo=new T.ExtrudeGeometry(sag,{depth:.28,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,curveSegments:20});
 I(ebano,corpo,11,.99,9.15,0,-H);
 for(const [x,z] of [[10.28,8.94],[11.72,8.94],[10.73,7.05]]){
  C(ebano,x,.4,z,.085,.73,.045);C(oro,x,.055,z,.073,.11);
 }
 B(ebano,11,.75,9.31,1.81,.16,.39);
 for(let j=0;j<52;j++){
  const x=10.19+j*.0317;
  B(porcellana,x,.85,9.32,.0305,.044,.32);
  if(![2,6].includes(j%7)&&j<51)B(ebano,x+.016,.893,9.255,.017,.05,.19);
 }
 B(ebano,11,1.12,8.97,.94,.33,.045);
 R(ebano,11,.49,9.91,.92,.16,.46,.06);
 for(const s of [-1,1])B(ebano,11+s*.37,.23,9.91,.075,.46,.34);
 // Carrello bagagli.
 R(rosso,-5,.23,10,1.71,.13,.92,.05);
 for(const s of [-1,1]){
  for(const t of [-1,1])I(nero,cy(.105,.105,.065,12),-5+s*.69,.105,10+t*.34,0,H);
  C(oro,-5+s*.77,1.03,10,.035,1.61);
 }
 I(oro,new T.TorusGeometry(.77,.035,8,28,PI),-5,1.83,10);
 B(oro,-5,1.8,10,1.55,.045,.045);
 R(noce,-5.22,.55,10,.96,.49,.68,.07);
 R(seta,-4.76,.97,10,.8,.35,.55,.055);
 for(const z of [-8,1,7,11])for(const s of [-1,1])
  og(Ar.applique,A,s*14.77,2.65,z,-s*H);
 // Suite: mare dipinto oltre le finestre.
 const mare=tex(1536,768,c=>{
  const g=c.createLinearGradient(0,0,0,768);
  g.addColorStop(0,'#78b4d7');g.addColorStop(.52,'#f8e4c4');
  g.addColorStop(.525,'#6095ac');g.addColorStop(1,'#276d83');
  c.fillStyle=g;c.fillRect(0,0,1536,768);
  c.fillStyle='#fff0bb';c.beginPath();c.arc(1120,270,57,0,2*PI);c.fill();
  c.fillStyle='#82939b';c.beginPath();c.moveTo(0,340);
  for(let i=0;i<=700;i+=25)c.lineTo(i,340+rnd()*29+i*.083);
  c.lineTo(0,419);c.fill();
  for(let j=0;j<1100;j++){
   c.fillStyle=`rgba(255,241,207,${rnd()*.45})`;
   c.fillRect(rnd()*1536,405+rnd()*363,3+rnd()*47,1+rnd()*2);
  }
  for(const [x,y] of [[380,510],[860,470],[1260,610]]){
   c.fillStyle='#fff7e2';c.beginPath();c.moveTo(x,y);c.lineTo(x+31,y-76);c.lineTo(x+31,y);c.fill();
   c.fillStyle='#3e4850';c.fillRect(x-5,y+4,58,5);
  }
 });
 const vista=std(0xffffff,.9,0,{map:mare,emissive:0xffffff,emissiveMap:mare,emissiveIntensity:.24});
 muro(-10,-40,10,0);
 for(const x of [-2.5,2.5,7.5,12.5]){
  I(vista,pl(5,5.5),x,2.78,-40);
  B(crema,x,.36,-39.93,5,.72,.23);
  B(bianco,x,5.16,-39.93,5,.88,.23);
  for(const s of [-1,0,1])B(bianco,x+s*2.42,2.72,-39.85,.1,4.12,.17);
  B(bianco,x,3.54,-39.84,4.9,.09,.18);
  B(oro,x,4.92,-39.65,5,.064,.08);
  for(const s of [-1,1])for(let j=0;j<6;j++){
   const u=x+s*(2.37-j*.13);
   C(j%2?seta:avorio,u,2.58,-39.57+.055*(j%2),.12,4.59,.15,10);
  }
 }
 og(Ve.letto,V,-10,0,-37.4,0);
 R(velluto,-10,1.25,-39.42,4.4,2.5,.24,.12);
 for(const x of [-13,-7]){
  R(noce,x,.36,-38,1.15,.72,1.05,.06);
  B(crema,x,.76,-38,1.2,.08,1.08);
  C(oro,x,1.05,-38,.045,.52);
  C(lamp,x,1.41,-38,.23,.4,.35);
 }
 og(Ar.tappeto,A,-10,.018,-33.5,0,6,3.6);
 og(Ve.camino,V,-10,0,-24.25,PI,4);
 og(Ar.specchio,A,-10,1.65,-24.25,PI,2.5,2.1);
 R(noce,6.9,.8,-37.8,3.6,.15,1.3,.06);
 for(const x of [5.45,8.35]){
  B(noce,x,.39,-37.8,.57,.78,1.12);
  for(let j=0;j<3;j++)B(oro,x,.19+j*.21,-37.22,.18,.035,.04);
 }
 og(Ve.poltrona,V,6.9,0,-36.6,PI,0);
 B(seta,6.9,.887,-37.68,1.22,.018,.73);
 C(oro,8.1,1.09,-37.9,.04,.43);
 C(lamp,8.1,1.4,-37.9,.18,.31,.29);
 // Bagno in marmo con ingresso ad arco.
 B(crema,12.85,2.8,-33.8,4.3,5.6,.22);
 for(const [z,l] of [[-32.5,2.6],[-25.9,3.8]])B(crema,10.7,2.8,z,.22,5.6,l);
 arco(10.7,-29.6,3.2,2.65,5.6,-H);
 og(Ve.vasca,V,12.9,0,-30.8,H);
 og(Ve.lavabo,V,14.4,0,-26.4,-H);
 og(Ar.specchio,A,14.77,1.13,-26.4,-H,1.55,1.9);
 for(const z of [-36,-29])og(Ar.applique,A,-14.76,2.6,z,H);
 og(Ar.lampadario,A,-2,5.52,-32,0,1.55);
 og(Ar.porta_interna,A,0,0,-24.21,PI,1);
}
