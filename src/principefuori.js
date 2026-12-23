import * as T from 'three';
import * as V from './fiori.js';
import {bx,cy,pl,tex,std,tiled} from './cantiere.js';
import {piano,qui} from './luogo.js';
import {PISCINAP} from './grandihotel.js';
import {acqua as acquaviva} from './vesperdentro.js';
import piscinaUrl from './assets/astra/piscina.jpg';
import {lati,facciata,cornicione,fascia,insegna} from './palazzi.js';

// Grand Hotel Principe di Piemonte, prospetto sul lungomare
export function fuori(K,M,O,A){
 const E=K.e,PI=Math.PI,H=PI/2;
 const crema=std(0xe0cdab,.88,0),avorio=std(0xeee0c4,.8,0),
 pietra=M.pietra,min=M.minuta||pietra,ferro=M.ferro,
 tela=std(0xfff9e9,.9,0,{side:T.DoubleSide}),
 beige=std(0xe4cfaa,.9,0,{side:T.DoubleSide}),
 legno=std(0x97714a,.68,0),verde=std(0x34582b,.95,0),
 siepe=std(0x466438,.96,0),rosa=std(0xc75865,.8,0),
 acqua=std(0x2f9fb8,.06,.1),rosso=std(0x951d28,.9,0),
 luce=K.lit(std(0xffe6ac,.35,0,{emissive:0xffbd68}),.15,2.4),
 bronzo=std(0x927341,.38,.62);
 const box=(P,m,x,y,z,w,h,d,r=0,rx=0,rz=0)=>P(m,bx(w,h,d),x,y,z,r,rx,rz);
 const B=(...a)=>box(E,...a);
 const C=(m,x,y,z,r,s,h,n=12)=>E(m,cy(r,s,h,n),x,y,z);
 const orn=(fn,x,y,z,r,...a)=>K.arreda(E,fn,O.M,x,y,z,r,...a);
 const fila=(a,b,n,fn)=>{for(let i=0;i<n;i++)fn(a+(b-a)*(i+.5)/n,i)};
 const suolo=(m,rect,y,uv)=>K.t(m,piano(rect,y,uv));

 // Balaustri torniti su pannello traforato, leggibili anche in scorcio
 const traforo=tex(256,256,c=>{
  c.clearRect(0,0,256,256);
  for(let i=0;i<4;i++){
   let x=32+64*i,g=c.createLinearGradient(x-23,0,x+23,0);
   g.addColorStop(0,'#a89479');g.addColorStop(.38,'#fff8e6');
   g.addColorStop(.7,'#e7d8bd');g.addColorStop(1,'#9b896f');
   c.fillStyle=g;c.beginPath();c.moveTo(x-23,0);
   for(let [w,y] of [[23,12],[17,17],[17,27],[11,34],[9,55],[14,78],[21,103],[22,122],[18,136],[11,149],[9,172],[13,193],[20,205],[20,215],[14,221],[22,232],[24,256]])c.lineTo(x-w,y);
   for(let [w,y] of [[24,256],[22,232],[14,221],[20,215],[20,205],[13,193],[9,172],[11,149],[18,136],[22,122],[21,103],[14,78],[9,55],[11,34],[17,27],[17,17],[23,12],[23,0]])c.lineTo(x+w,y);
   c.closePath();c.fill();
  }
 });
 const balaMat=std(0xffffff,.8,0,{map:traforo,alphaTest:.45,side:T.DoubleSide});
 const pannelli=new Map();
 function pannello(w,h){
  let k=w+','+h;
  if(!pannelli.has(k)){
   let g=pl(w,h),u=g.attributes.uv;
   for(let i=0;i<u.count;i++)u.setX(i,u.getX(i)*Math.max(1,Math.round(w/1.05)));
   pannelli.set(k,g);
  }
  return pannelli.get(k);
 }
 traforo.wrapS=T.RepeatWrapping;traforo.needsUpdate=true;
 function bala(P,x,y,z,w,h=.95){
  box(P,pietra,x,y+.095,z,w,.19,.3);
  box(P,pietra,x,y+h-.075,z,w+.05,.15,.34);
  P(balaMat,pannello(w,h-.32),x,y+h/2+.02,z);
  let n=Math.max(1,Math.ceil(w/4.5));
  for(let i=0;i<=n;i++)box(P,min,x-w/2+i*w/n,y+h/2,z,.2,h,.28);
 }
 const ringTex=tex(256,256,c=>{
  c.clearRect(0,0,256,256);c.strokeStyle='#302d29';c.lineWidth=7;
  for(let x of [3,128,253]){c.beginPath();c.moveTo(x,0);c.lineTo(x,256);c.stroke()}
  for(let x of [65,191]){
   for(let s of [-1,1]){
    c.beginPath();c.moveTo(x,128);
    c.bezierCurveTo(x+65,128+s*35,x+52,128+s*110,x,128+s*107);
    c.bezierCurveTo(x-50,128+s*104,x-52,128+s*47,x-16,128+s*53);
    c.bezierCurveTo(x+12,128+s*57,x+5,128+s*81,x-8,128+s*78);c.stroke();
   }
   c.beginPath();c.arc(x,128,13,0,2*PI);c.stroke();
  }
 });
 ringTex.wrapS=T.RepeatWrapping;ringTex.needsUpdate=true;
 const ringMat=std(0xffffff,.48,.35,{map:ringTex,side:T.DoubleSide,alphaTest:.4});
 function ring(P,x,y,z,w){
  P(ringMat,pannello(w,.79),x,y+.46,z);
  for(let dy of [.07,.86])box(P,ferro,x,y+dy,z,w,.045,.055);
 }
 // Girali e rosette in rilievo sotto il cornicione
 const fregioTex=tex(512,128,c=>{
  c.clearRect(0,0,512,128);
  c.lineCap='round';
  for(let d of [4,0]){
   c.strokeStyle=d?'#ab9476':'#fff1d2';c.lineWidth=6;
   for(let x=64;x<512;x+=128){
    for(let s of [-1,1]){
     c.beginPath();c.moveTo(x,103+d);
     c.bezierCurveTo(x+s*64,65+d,x+s*69,8+d,x+s*24,23+d);
     c.bezierCurveTo(x-s*5,36+d,x+s*21,70+d,x+s*33,46+d);c.stroke();
    }
    for(let j=0;j<8;j++){
     let a=j*PI/4;c.beginPath();
     c.ellipse(x+Math.cos(a)*15,72+d+Math.sin(a)*15,11,5,a,0,2*PI);c.stroke();
    }
   }
  }
 });
 const fregio=std(0xffffff,.84,0,{map:fregioTex,alphaTest:.35});
 const ys=[0,5.4,9.1,12.8,16.5,20.2];
 const serr=(tipo='casa')=>({tipo,mont:2,trav:[.72]});
 function tenda(P,x,y,w){
  box(P,beige,x,y-.22,.76,w,.055,1.56,0,.29);
  box(P,tela,x,y-.46,1.49,w,.2,.05);
  for(let s of [-1,1])box(P,ferro,x+s*(w/2-.08),y-.71,.75,.035,.035,1.53,0,-.32);
 }
 function poggiolo(P,x,y,w,bianco){
  let d=bianco?1.03:.86;
  box(P,pietra,x,y-.105,d/2,w,.21,d);
  box(P,min,x,y-.24,d/2,w-.13,.075,d-.09);
  (bianco?bala:ring)(P,x,y,d-.09,w-.12);
  for(let s of [-1,1]){
   let xx=x+s*(w/2-.1);
   box(P,min,xx-s*.24,y-.39,.33,.23,.35,.57,0,-.32);
   box(P,bianco?min:ferro,xx,y+.43,d/2,.055,.86,.055);
   box(P,bianco?min:ferro,xx,y+.86,d/2,.08,.08,d-.09);
   if(bianco)P(balaMat,pannello(d-.15,.67),xx,y+.452,d/2,H);
   else P(ringMat,pannello(d-.15,.76),xx,y+.44,d/2,H);
  }
 }
 function muro(P,a,b,n,front=false,centro=false){
  let xs=[];
  if(centro)xs=[-9.6,-5.2,0,5.2,9.6];
  else fila(a,b,n,x=>xs.push(x));
  let piani=[];
  for(let j=0;j<5;j++){
   let vani=xs.map((x,i)=>{
    if(!j&&centro)return x===0?
     {x,y:0,w:3.6,h:3.9,f:0,serr:null,mostra:.22}:
     {x,y:.5,w:3,h:4.2,f:.9,serr:null,mostra:.2,ghiera:11,chiave:1};
    if(!j)return {x,y:.55,w:Math.min(2.65,(b-a)/n-.95),h:4.12,f:.86,
     serr:serr('ferro'),mostra:.16,...(front?{ghiera:11,chiave:1}:{})};
    let arco=j===2||j===3;
    return {x,y:ys[j]+.08,w:front?1.68:1.55,h:j===4?2.75:2.96,
     f:arco?.68:0,serr:serr(),mostra:front?.145:.11,
     ...(front&&arco?{chiave:1}:{})};
   });
   piani.push({y0:ys[j],y1:ys[j+1],m:j?crema:M.conci,per:j?[3.4,3.4]:[2.6,2.6],vani});
  }
  facciata(P,M,a,b,piani);
  fascia(P,M,a,b,5.4);
  cornicione(P,M,a,b,20.2);
  let mid=(a+b)/2,w=b-a;
  for(let y of [9.07,16.48,19.96])box(P,pietra,mid,y,.074,w,.115,.17);
  if(front){
   box(P,pietra,mid,5.34,.59,w,.23,1.22);
   bala(P,mid,5.455,1.08,w-.14,1);
   xs.forEach((x,i)=>{
    poggiolo(P,x,12.88,2.52,false);
    poggiolo(P,x,16.58,2.56,true);
    if((i+(centro?1:0))%3===0)tenda(P,x,12.07,2.1);
    if(!centro&&i%3===1)tenda(P,x,4.52,3.25);
   });
  }
  for(let i=0;i<=xs.length;i++){
   let x=i===0?a+.36:i===xs.length?b-.36:(xs[i-1]+xs[i])/2;
   if(i>0&&i<xs.length){
    let fw=xs[i]-xs[i-1]-2.03;
    P(fregio,pl(fw,.57),x,19.6,.035);
    if(front||i%2===0){
     box(P,bronzo,x,5.85,.16,.23,.17,.27);
     box(P,luce,x,5.95,.19,.19,.055,.19);
     box(P,min,x,5.69,.13,.31,.15,.28);
    }
   }
   if(i===0||i===xs.length||(front&&i%3===0)){
    box(P,crema,x,12.67,.108,.51,13.87,.22);
    for(let dx of [-.205,.205])box(P,min,x+dx,12.7,.231,.045,12.62,.06);
    for(let [y,ww,hh] of [[5.83,.77,.34],[6.12,.64,.19],[19.1,.64,.17],[19.36,.8,.26],[19.55,.88,.12]])
     box(P,pietra,x,y,.16,ww,hh,.34);
    P(fregio,pl(.76,.35),x,19.35,.34);
   }
  }
 }
 // Ali e avancorpo senza pareti sovrapposte
 const walls=lati(E,-42,42,-38,12);
 muro(qui(E,0,0,12,0),-42,-13,7,true);
 muro(qui(E,0,0,12,0),13,42,7,true);
 muro(qui(E,0,0,14.5,0),-13,13,5,true,true);
 for(let k of ['L','R','D']){
  let [P,a,b]=walls[k];muro(P,a,b,k==='D'?16:10);
 }
 for(let s of [-1,1]){
  let P=qui(E,s*13,0,13.25,s*H);
  box(P,M.conci,0,2.7,-.12,2.5,5.4,.24);
  box(P,crema,0,12.8,-.12,2.5,14.8,.24);
  fascia(P,M,-1.25,1.25,5.4);cornicione(P,M,-1.25,1.25,20.2);
 }
 // Coronamento curvilineo con volute e quadrante
 const F=qui(E,0,0,14.5,0);
 box(F,crema,0,22.43,-.23,25.9,2.36,.61);
 for(let y of [21.42,23.57])box(F,pietra,0,y,.12,26.15,.18,.52);
 for(let s of [-1,1]){
  box(F,pietra,s*12.39,22.5,.12,.58,2.12,.33);
  box(F,crema,s*12.39,22.48,.31,.32,1.65,.09);
  orn(O.urna,s*12.35,23.68,14.5,0);
 }
 insegna(K,'esterno',['GRAND HOTEL'],10.4,.72,0,23.3,14.86,0,{giorno:.05,notte:2,base:0x6e4a16,lato:0x3a2a12});
 insegna(K,'esterno',['PRINCIPE DI PIEMONTE'],19.2,.84,0,22.42,14.86,0,{giorno:.05,notte:2,base:0x6e4a16,lato:0x3a2a12});
 let sh=new T.Shape();
 sh.moveTo(-8.1,23.61);
 sh.bezierCurveTo(-7.6,24.76,-4.55,23.8,-3.56,25.76);
 sh.bezierCurveTo(-2.51,26.46,-1.36,26.89,0,27.5);
 sh.bezierCurveTo(1.36,26.89,2.51,26.46,3.56,25.76);
 sh.bezierCurveTo(4.55,23.8,7.6,24.76,8.1,23.61);
 sh.closePath();
 F(crema,new T.ExtrudeGeometry(sh,{depth:.53,bevelEnabled:false,curveSegments:12}),0,0,-.46);
 function tubo(P,m,pts,r){
  let path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
  P(m,new T.TubeGeometry(path,Math.max(12,pts.length*2),r,6,false),0,0,0);
 }
 for(let s of [-1,1]){
  tubo(F,pietra,[[0,27.5,.1],[s*1.65,26.84,.1],[s*3.54,25.8,.1],[s*4.4,24.77,.1],[s*6.6,24.37,.1],[s*8,23.72,.1]],.135);
  let pts=[];
  for(let i=0;i<=28;i++){
   let a=i*.31,r=.7*(1-i/34);
   pts.push([s*(5.72+Math.cos(a)*r),24.27+Math.sin(a)*r,.19]);
  }
  tubo(F,pietra,pts,.095);
  box(F,pietra,s*3.28,24.7,.15,.36,2.15,.35);
  box(F,pietra,s*3.28,25.76,.2,.65,.19,.46);
  orn(O.urna,s*7.9,23.7,14.48,0);
 }
 F(pietra,cy(1.83,1.83,.25,48),0,25.37,.17,0,H);
 F(luce,cy(1.53,1.53,.08,48),0,25.37,.34,0,H);
 orn(O.orologio,0,25.37,14.91,0,1.5);
 F(bronzo,new T.TorusGeometry(1.56,.065,6,48),0,25.37,.49);

 // Ingresso, pensilina vetrata e tappeto
 orn(O.pensilina,0,4.5,14.53,0,10,4.6);
 for(let s of [-1,1]){
  orn(O.lanterna,s*2.52,3.15,14.81,0);
  orn(O.vaso_fiori,s*3.38,.025,16.03,0);
 }
 B(rosso,0,.031,19.25,3.42,.042,9.5);
 for(let x of [-1.57,1.57])B(bronzo,x,.055,19.25,.04,.008,9.47);
 for(let i=0;i<3;i++)orn(O.bandiera,(i-1)*3.9,6.6,15.64,0,i);

 // Lastrico solare e parapetti perimetrali
 {const [a,b,c,d]=PISCINAP.vasca;for(const [x0,x1,z0,z1] of [[-42,a,-38,12],[b,42,-38,12],[a,b,-38,c],[a,b,d,12]])E(M.marmo,tiled(x1-x0,.22,z1-z0,[1.25,1.25]),(x0+x1)/2,21.19,(z0+z1)/2);}
 E(M.marmo,tiled(26,.22,2.5,[1.25,1.25]),0,21.19,13.25);
 const Y=21.3;
 for(let s of [-1,1]){
  bala(E,s*27.5,Y,11.86,28.96,1.1);
  bala(qui(E,s*41.82,0,-13,s*H),0,Y,0,49.8,1.1);
  bala(qui(E,s*12.86,0,13.16,s*H),0,Y,0,2.52,1.1);
  for(let z of [-37.75,11.78])orn(O.urna,s*41.7,Y+1.1,z,0);
  orn(O.urna,s*24,Y+1.1,11.86,0);
 }
 bala(E,0,Y,-37.83,83.7,1.1);
 B(crema,0,Y+1.6,-12,8,3.2,8);
 B(pietra,0,Y+3.23,-12,8.48,.22,8.48);
 B(M.zinco,0,Y+3.38,-12,8.24,.095,8.24);
 B(M.infisso,0,Y+1.23,-7.95,2.16,2.46,.13);
 for(let s of [-1,1]){
  B(M.zinco,s*.49,Y+1.17,-7.865,.955,2.34,.06);
  B(ferro,s*.49,Y+2.06,-7.82,.64,.075,.05);
 }
 B(luce,0,Y+2.74,-7.83,1.15,.12,.16);
 B(M.nero,1.35,Y+1.12,-7.89,.15,.33,.08);
 B(luce,1.35,Y+1.16,-7.84,.06,.06,.02);

 // Piscina a bordo rialzato
 {
  // vasca vera: mosaico, gradini di pietra, faretti sott'acqua, bordo di marmo a filo, corrimano e scaletta
  const [a,b,c,d]=PISCINAP.vasca,[g0,g1,g2,g3]=PISCINAP.scala,F=Y+PISCINAP.fondo,h=-PISCINAP.fondo,mx=(a+b)/2,mz=(c+d)/2;
  const foto=u=>{const t=new T.TextureLoader().load(u);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
  const mos=K.lit(std(0xffffff,.32,0,{map:foto(piscinaUrl),emissive:0x39cfe0,emissiveMap:foto(piscinaUrl)}),.03,.55),Wq=acquaviva(K,0x35c4d2,.46),faro=K.lit(std(0xffffff,.3,0,{emissive:0xe8ffff}),.2,2.6);
  const tela2=(w,k)=>{const g=pl(w,k),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w/2.4,u.getY(i)*k/2.4);return g};
  E(mos,tela2(b-a,d-c).rotateX(-H),mx,F+.004,mz);
  for(const [x,z,r,w] of [[a+.004,mz,H,d-c],[b-.004,mz,-H,d-c],[mx,c+.004,0,b-a],[mx,d-.004,PI,b-a]])E(mos,tela2(w,h),x,F+h/2,z,r);
  B(M.grigio||M.zinco,mx,F-.1,mz,b-a+.4,.16,d-c+.4);
  for(let k=0;k<9;k++){const y=Y-h*(k+1)/9,x=g0+(g1-g0)*k/9;B(mos,(x+g1)/2-(g1-x)/2+(g1-g0)/18,(y+F)/2+.0,(g2+g3)/2,(g1-g0)/9,Math.max(.02,y-F),g3-g2);B(M.marmo,x+(g1-g0)/18,y+.004,(g2+g3)/2,(g1-g0)/9+.02,.03,g3-g2+.02);}
  E(Wq,tela2(b-a,d-c).rotateX(-H),mx,Y+PISCINAP.sup,mz);
  for(const s of [-1,1]){B(M.marmo,mx,Y+.012,s<0?c-.22:d+.22,b-a+.88,.05,.46);B(M.marmo,s<0?a-.22:b+.22,Y+.012,mz,.46,.05,d-c);}
  for(let i=0;i<5;i++)for(const [z,r] of [[c+.03,0],[d-.03,PI]])E(faro,cy(.12,.12,.03,18).rotateX(H),a+1.7+i*(b-a-3.4)/4,Y-.72,z,r);
  tubo(E,M.zinco,[[g0-.7,Y,g3+.05],[g0-.7,Y+.88,g3+.05],[g0-.1,Y+.9,g3+.05],[g1-.2,Y-.45,g3+.05],[g1-.05,Y-h+.02,g3+.05]],.024);
  for(const s of [-1,1]){const z=mz+s*.26;tubo(E,M.zinco,[[b+.55,Y,z],[b+.5,Y+.62,z],[b+.25,Y+.84,z],[b-.03,Y+.6,z],[b-.07,Y,z],[b-.07,Y-1.3,z]],.021);}
  for(let k=0;k<4;k++)B(M.zinco,b-.07,Y-.32-k*.3,mz,.09,.03,.52);
 }
 function pergola(x,z,w,d){
  for(let i of [-1,1])for(let j of [-1,1]){
   let xx=x+i*(w/2-.12),zz=z+j*(d/2-.12);
   B(avorio,xx,Y+1.52,zz,.17,3.04,.17);
   for(let k=0;k<3;k++){
    let dx=i*(.2+.15*k);
    B(tela,xx-dx,Y+2.36,zz+.05*k,.24,1.31,.068,0,0,-i*(k+1)*.095);
    B(tela,xx-dx*.79,Y+.91,zz+.05*k,.26,1.65,.075,0,0,i*(k+1)*.058);
   }
   B(bronzo,xx-i*.25,Y+1.72,zz+.05,.49,.08,.2);
  }
  for(let s of [-1,1]){
   B(avorio,x,Y+3.04,z+s*(d/2-.12),w+.18,.22,.21);
   B(avorio,x+s*(w/2-.12),Y+3.04,z,.21,.22,d);
  }
  fila(-w/2,w/2,Math.ceil(w/.6),dx=>B(avorio,x+dx,Y+3.2,z,.1,.13,d+.25));
  B(tela,x,Y+3.11,z,w-.25,.04,d-.28);
 }
 pergola(-29,4.6,17,7.4);pergola(28,5.3,15,6.4);
 pergola(-25,-24,18,8);
 function lettino(x,z,r=0){
  let P=qui(E,x,Y,z,r);
  box(P,legno,0,.29,0,.87,.11,2.08);
  box(P,tela,0,.405,.34,.81,.15,1.37);
  box(P,tela,0,.64,-.665,.81,.16,.84,0,.59);
  box(P,beige,0,.83,-.83,.72,.13,.27,0,.59);
  for(let dx of [-.34,.34])for(let dz of [-.78,.78])
   box(P,legno,dx,.145,dz,.085,.29,.085);
 }
 function ombrello(x,y,z,r){
  C(legno,x,y+1.31,z,.038,.045,2.62,8);
  C(pietra,x,y+.07,z,.29,.34,.14,8);
  E(tela,cy(.045,r*1.414,.45,4),x,y+2.63,z,PI/4);
  C(bronzo,x,y+2.9,z,.048,.055,.13,8);
  for(let s of [-1,1]){
   B(tela,x,y+2.36,z+s*r,2*r,.105,.024);
   B(tela,x+s*r,y+2.36,z,.024,.105,2*r);
  }
 }
 for(let i=0;i<6;i++){
  lettino(19.2+i*3.03,-16.6);
  lettino(19.2+i*3.03,-1.65,PI);
  lettino(-35+i*2.4,4.55);
 }
 for(let i=0;i<3;i++)ombrello(20.7+6.05*i,Y,-17.35,1.34);
 for(let x of [-30,-26,-22,-18])lettino(x,-23.7);
 for(let x of [23,26,29,32])lettino(x,5.5);
 function fioriera(x,y,z,w,d,h=.48){
  B(pietra,x,y+h/2,z,w,h,d);
  B(avorio,x,y+h-.04,z,w+.08,.105,d+.08);
  if(w>=d)V.siepe(K.e,x,y+h-.03,z,w-.08,.49,d-.08);else V.siepe(K.e,x,y+h-.03,z,d-.08,.49,w-.08,Math.PI/2);
 }
 for(let x of [-37,-19,-9,9,18,38])fioriera(x,Y,9.65,3,.8);
 for(let x of [-38,-12,12,38])fioriera(x,Y,-32,4,.85);
 for(let x of [-39,39])for(let z of [-22,-4,5])orn(O.vaso_fiori,x,Y,z,0);

 // Corte pavimentata e dehors del ristorante
 suolo(M.pietra,[[-44,44,12,44],[-44,-42,-38,12],[42,44,-38,12],[-44,44,-44,-38]],.004,[1.4,1.4]);
 suolo(M.conci,[[4,42,14.5,42],[-41,4,30.5,42]],.008,[2.6,2.6]);
 suolo(beige,[[-40,-14,14,30]],.012,[1,1]);
 E(avorio,tiled(26,.1,16,[1.2,1.2]),-27,.065,22);
 for(let z=14.5;z<30;z+=.5)B(beige,-27,.117,z,25.96,.004,.014);
 fioriera(-39.62,.115,22,.72,15.9);
 fioriera(-26.86,.115,29.61,25.57,.72);
 fioriera(-26.86,.115,14.38,25.57,.68);
 function sedia(x,z,r){
  let P=qui(E,x,.115,z,r);
  box(P,legno,0,.46,0,.48,.065,.49);
  box(P,beige,0,.51,0,.45,.065,.46);
  for(let s of [-1,1]){
   box(P,legno,s*.19,.235,.18,.045,.47,.045);
   box(P,legno,s*.19,.48,-.19,.045,.96,.045);
  }
  box(P,beige,0,.785,-.2,.41,.3,.065);
  box(P,legno,0,.964,-.2,.47,.045,.07);
 }
 function tavolo(x,z){
  C(tela,x,.54,z,.75,.81,.82,20);
  C(avorio,x,.96,z,.77,.77,.055,24);
  C(bronzo,x,1.025,z,.115,.145,.075,10);
  C(bronzo,x,1.16,z,.025,.025,.23,8);
  C(luce,x,1.315,z,.105,.175,.21,12);
  for(let i=0;i<4;i++){
   let a=i*H+PI/4;
   sedia(x+Math.sin(a)*1.13,z+Math.cos(a)*1.13,a+PI);
   C(M.marmo,x+.49*Math.sin(a),.999,z+.49*Math.cos(a),.144,.13,.02,12);
  }
 }
 for(let i=0;i<5;i++){
  let x=-37+i*5.08;
  for(let z of [18.4,25.55])tavolo(x,z);
  ombrello(x,.115,21.97,1.95);
 }
 // Aiuole, vialetto di arrivo e luci sul fronte strada
 function aiuola(x,z,w,d){
  B(pietra,x,.16,z,w,.3,d);
  B(verde,x,.34,z,w-.22,.18,d-.22);
  for(let s of [-1,1])V.siepe(K.e,x,.3,z+s*(d/2-.31),w-.22,.46,.39);
  K.e(V.ciuffi,V.prato(V.macchie(x,z,w-.5,d-1.15,[V.ROSA,V.BIANCHI,V.GERANIO]),.38),0,0,0);
 }
 aiuola(10.2,25.8,10.6,3.6);aiuola(35.6,25.8,10.8,3.6);
 aiuola(-8.4,26.6,7.2,3.1);
 aiuola(12.4,38.2,14.6,3.4);aiuola(-12.4,38.2,14.6,3.4);
 fioriera(41.55,.01,21.5,.79,15.6,.34);
 for(let x of [-39,-20,-4.6,4.6,20,39])orn(O.lampione,x,.014,41.45,0);
 for(let x of [-12.5,12.5])orn(O.lampione,x,.014,19.6,0);
 for(let x of [-36,36])orn(O.panca,x,.014,35.6,PI);
 for(let [a,b] of [[-43.7,-30],[-22,-3],[3,22],[30,43.7]]){
  bala(E,(a+b)/2,.012,43.5,b-a,1.12);
  for(let x of [a,b]){
   B(pietra,x,.66,43.5,.52,1.3,.52);
   B(avorio,x,1.34,43.5,.67,.13,.67);
   C(pietra,x,1.52,43.5,.16,.23,.24,8);
  }
 }
}
