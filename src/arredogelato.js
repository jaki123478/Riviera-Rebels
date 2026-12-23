import * as T from 'three';
import {rb,bx,cy,pl,tex,std,tiled,dice} from './cantiere.js';
import {foto} from './superfici.js';
import woodUrl from './assets/city/legno_d.jpg';
import marbleUrl from './assets/astra/calacatta.jpg';

const pi=Math.PI,hp=pi/2;
const cache=new Map();
function geo(k,f){if(!cache.has(k))cache.set(k,f());return cache.get(k)}
const B=(...a)=>geo('b'+a,()=>bx(...a));
const R=(...a)=>geo('r'+a,()=>rb(...a));
const C=(...a)=>geo('c'+a,()=>cy(...a));
const Q=(...a)=>geo('q'+a,()=>pl(...a));
const S=(x,y=x,z=x,n=10,m=6)=>geo('s'+[x,y,z,n,m],()=>new T.SphereGeometry(1,n,m).scale(x,y,z));
const O=(x,y,z)=>geo('o'+[x,y,z],()=>new T.OctahedronGeometry(1).scale(x,y,z));
const A=(r,t,n=16)=>geo('a'+[r,t,n],()=>new T.TorusGeometry(r,t,5,n).rotateX(hp));
const stone=(...a)=>geo('m'+a,()=>tiled(...a,[1.15,.82]));

function mesh(v,i,u){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));
 if(u)g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
 g.setIndex(i);g.computeVertexNormals();return g
}

// Profili continui per vetri, bordi e vaschette.
function fascia(w,p){
 return geo('f'+[w,...p],()=>{
  const v=[],i=[],u=[];
  p.forEach(([y,z],j)=>{
   v.push(-w/2,y,z,w/2,y,z);u.push(0,j/(p.length-1),1,j/(p.length-1));
   if(j){let a=2*j;i.push(a-2,a-1,a,a,a-1,a+1)}
  });return mesh(v,i,u)
 })
}
function asta(P,m,a,b,r=.012,n=8){
 const [x,y,z]=a,dx=b[0]-x,dy=b[1]-y,dz=b[2]-z;
 const l=Math.hypot(dx,dy,dz);
 const g=geo('l'+[dx,dy,dz,r,n].map(x=>x.toFixed(5)),()=>{
  const g=new T.CylinderGeometry(r,r,l,n,1,true);
  return g.applyQuaternion(new T.Quaternion().setFromUnitVectors(
   new T.Vector3(0,1,0),new T.Vector3(dx,dy,dz).normalize()))
 });
 P(m,g,x+dx/2,y+dy/2,z+dz/2)
}

export function materiali(){
 const rng=dice(418);
 const righe=tex(256,256,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,w,0);
  [[0,'#659b8d'],[.09,'#85b9a8'],[.31,'#b1d8c6'],[.62,'#a5cfbb'],[.9,'#83b5a3'],[1,'#659b8d']].forEach(([t,s])=>g.addColorStop(t,s));
  c.fillStyle=g;c.fillRect(0,0,w,h)
 },true);
 const trama=tex(256,256,(c,w,h)=>{
  c.fillStyle='#9e825d';c.fillRect(0,0,w,h);
  for(let j=0;j<16;j++)for(let i=0;i<16;i++){
   let x=i*16,y=j*16,d=(i+j)%2;
   c.fillStyle=((i+2*j)%8<4)?'#78b3a5':'#f3e5c4';
   c.fillRect(x+(d?1:0),y+(d?0:1),d?14:16,d?16:14);
   c.fillStyle='rgba(255,255,255,.25)';
   c.fillRect(x+2,y+2,d?3:12,d?12:3);
   c.fillStyle='rgba(56,38,19,.19)';
   c.fillRect(x+(d?12:1),y+(d?1:12),d?3:14,d?14:3)
  }
 },true);
 const waffle=tex(256,256,(c,w,h)=>{
  c.fillStyle='#d99548';c.fillRect(0,0,w,h);
  for(let k=0;k<2000;k++){
   c.fillStyle=`rgba(92,41,9,${rng()*.16})`;
   c.fillRect(rng()*w,rng()*h,2,2)
  }
  for(let s of [-1,1])for(let i=-8;i<=16;i++){
   for(let j=0;j<2;j++){
    c.strokeStyle=j?'#f4bd70':'#a65d28';c.lineWidth=j?3:6;
    c.beginPath();c.moveTo(i*32+j*2,0);c.lineTo(i*32+s*256+j*2,256);c.stroke()
   }
  }
 },true);
 const marmo=foto(marbleUrl),legno=foto(woodUrl);
 const vetro=(color,opacity)=>std(color,.12,.08,{transparent:true,opacity,depthWrite:false,side:T.DoubleSide});
 const coste=n=>{
  const map=righe.clone();map.repeat.set(n,1);map.needsUpdate=true;
  return std(0xffffff,.39,.04,{map})
 };
 const gusti=[0xe8c98c,0x71402d,0xb6c783,0xf5dfbd,0xdf8191,0x913148,0xffc15e,0xf8ebd3,0x9c6a45,
  0xf1ad9f,0xf6e49a,0x9acbb8,0xb493c7,0xd3a975,0x533026,0xf7f0db,0xd98543,0xc0ad87];
 return {
  marmo:std(0xffffff,.26,.05,{map:marmo}),
  legno:std(0xd5a36d,.48,0,{map:legno}),
  menta:std(0x99cbbb,.36,.07),crema:std(0xffefd5,.4,.02),
  coste:coste(106),anta:coste(14),
  ottone:std(0xd7ae65,.25,.82),acciaio:std(0xc8d1d0,.23,.78,{side:T.DoubleSide}),
  ferro:std(0x293b39,.37,.65),gomma:std(0x26332f,.72,.05),
  vetro:vetro(0xc3e6e3,.15),bordo:vetro(0x82c4b8,.48),
  luce:std(0xfff0ce,.23,.02,{emissive:0xffdfa0,emissiveIntensity:1.55}),
  vimini:std(0xffffff,.66,0,{map:trama,side:T.DoubleSide}),
  cialda:std(0xffffff,.72,0,{map:waffle}),
  gelato:gusti.map(c=>std(c,.49,.01,{side:T.DoubleSide})),
  granita:[0xe84848,0xf9b52e,0x71b899].map(c=>std(c,.38,.01)),
  ciliegia:std(0xb51d32,.24,0),foglia:std(0x62823c,.65,0),
  cacao:std(0x49271e,.47,0),pistacchio:std(0x93a34e,.72,0),
  nocciola:std(0xbd8046,.63,0),carta:std(0xfff5dd,.62,0),
  sciroppo:[0x943333,0xd79031,0x507e63,0x693c2c].map(c=>std(c,.27,.05))
 }
}

// Vasca inox con labbro ripiegato.
function vasca(){
 return geo('vasca',()=>{
  let v=[],i=[];
  const punti=[[-1,-.76],[-.87,-1],[.87,-1],[1,-.76],[1,.76],[.87,1],[-.87,1],[-1,.76]];
  [[.252,.137,-.09],[.267,.151,0],[.252,.137,.005],[.245,.13,-.04]].forEach(([w,d,y],j)=>{
   punti.forEach(([x,z],k)=>{
    v.push(w*x,y,d*z);
    if(j){let a=(j-1)*8+k,b=(j-1)*8+(k+1)%8;i.push(a,a+8,b,b,a+8,b+8)}
   })
  });return mesh(v,i)
 })
}

// Onde di spatola, tre superfici condivise fra tutti i gusti.
function onda(k){
 return geo('gel'+k,()=>{
  const v=[],i=[],u=[],nx=9,nz=6;
  for(let j=0;j<=nz;j++)for(let a=0;a<=nx;a++){
   let x=2*a/nx-1,z=2*j/nz-1;
   let t=x*9+z*(2+k)+k*1.7;
   let h=.018+(.061+.024*Math.sin(t)+.011*Math.cos(t*2+z*4)+.012*Math.sin(z*6+k))*Math.pow(Math.max(0,(1-x*x)*(1-z*z)),.44);
   v.push(x*.248*(1-.055*z**6),h,z*.133*(1-.09*x**6));u.push(a/nx,j/nz);
   if(a&&j){let b=j*(nx+1)+a;i.push(b-nx-2,b-1,b,b-nx-2,b,b-nx-1)}
  }return mesh(v,i,u)
 })
}

export function vetrina(P,M){
 P(M.ferro,B(5.23,.075,.82),0,.0375,0);
 P(M.marmo,stone(5.4,.15,.95),0,.145,0);
 P(M.menta,B(5.34,.49,.89),0,.455,0);
 P(M.coste,Q(5.28,.438),0,.455,.448);
 for(let y of [.222,.682])P(M.ottone,B(5.38,.018,.922),0,y,0);
 for(let s of [-1,1]){
  P(M.ottone,B(.022,.46,.022),s*2.65,.455,.45);
  P(M.marmo,stone(.052,.51,.92),s*2.674,.462,0)
 }
 P(M.acciaio,B(5.36,.055,.91),0,.722,0);
 P(M.ferro,B(5.22,.045,.71),0,.766,-.014,0,.115);
 const rand=dice(93);
 for(let j=0;j<2;j++)for(let a=0;a<9;a++){
  const k=j*9+a,x=(a-4)*.574,z=.164-j*.344,y=.81+j*.04;
  P(M.acciaio,vasca(),x,y,z,0,.115);
  P(M.gelato[k],onda(k%3),x,y,z,0,.115);
  for(let q=0;q<5;q++){
   const dx=(rand()-.5)*.32,dz=(rand()-.5)*.14;
   const t=dx/.248*9+dz/.133*(2+k%3)+(k%3)*1.7;
   const h=.018+(.061+.024*Math.sin(t)+.011*Math.cos(t*2+dz/.133*4)+.012*Math.sin(dz/.133*6+k%3))*Math.pow((1-(dx/.248)**2)*(1-(dz/.133)**2),.44);
   const yy=y+h-dz*.115+.003;
   if([4,5,9,15].includes(k)){
    if(q>2)continue;
    P(M.ciliegia,O(.018,.021,.017),x+dx,yy+.01,z+dz,rand(),.3);
    P(M.foglia,O(.01,.004,.014),x+dx+.005,yy+.029,z+dz,rand())
   }else if([1,3,8,14,17].includes(k)){
    P(M.cacao,B(.037,.006,.018),x+dx,yy,z+dz,rand()*3,rand()*.65,.3)
   }else P(k%2?M.nocciola:M.pistacchio,O(.013,.009,.009),x+dx,yy,z+dz,rand()*3)
  }
  P(M.acciaio,B(.046,.089,.009),x+.178,y+.067,z-.045,0,-.25,-.17);
  P(M.crema,B(.019,.104,.016),x+.193,y+.151,z-.066,0,-.25,-.17);
  P(M.ottone,B(.135,.009,.027),x-.035,y+.013,z+.142);
  P(M.carta,B(.15,.06,.004),x-.035,y+.044,z+.14,0,-.29)
 }
 const prof=[[.735,.454],[.85,.45],[.946,.43],[1.028,.393],[1.096,.338],[1.15,.267],[1.187,.182],[1.202,.09]];
 P(M.vetro,fascia(5.34,prof),0,0,0);
 for(let x of [-2.667,-.89,.89,2.667]){
  for(let j=1;j<prof.length;j++)asta(P,M.acciaio,[x,...prof[j-1]],[x,...prof[j]],.009,6);
  asta(P,M.acciaio,[x,.74,-.393],[x,1.21,-.393],.013)
 }
 for(let s of [-1,1]){
  const g=geo('fianco',()=>{
   const p=new T.Shape();p.moveTo(-.412,.735);
   for(let [y,z] of prof)p.lineTo(z,y);
   p.lineTo(-.412,1.202);p.closePath();
   return new T.ShapeGeometry(p).rotateY(-hp)
  });
  P(M.vetro,g,s*2.664,0,0)
 }
 P(M.acciaio,B(5.38,.022,.035),0,.746,.45);
 P(M.ottone,B(5.38,.019,.53),0,1.196,-.157);
 P(M.luce,B(5.22,.014,.025),0,1.181,.065);
 P(M.marmo,stone(5.4,.035,.555),0,1.2225,-.172)
}

export function granite(P,M){
 P(M.gomma,B(.7,.033,.43),0,.0165,0);
 P(M.menta,R(.75,.225,.45,.025),0,.144,-.02);
 P(M.acciaio,B(.742,.025,.46),0,.258,-.02);
 P(M.acciaio,B(.72,.035,.125),0,.073,.187);
 for(let i=0;i<18;i++)P(M.ferro,B(.022,.004,.09),(i-8.5)*.038,.092,.185);
 for(let k=0;k<3;k++){
  const x=(k-1)*.243;
  P(M.acciaio,B(.208,.42,.07),x,.486,-.207);
  P(M.vetro,R(.224,.493,.344,.042),x,.528,-.015);
  P(M.granita[k],R(.205,.365,.325,.035),x,.47,-.015);
  P(M.crema,R(.232,.063,.364,.02),x,.801,-.015);
  P(M.ottone,C(.028,.028,.017,12),x,.841,-.02);
  P(M.acciaio,C(.013,.013,.32,8),x,.485,.002,0,hp);
  const spirale=geo('spirale',()=>{
   let p=[];
   for(let j=0;j<=40;j++){
    let t=j/40*6*pi;p.push(new T.Vector3(.076*Math.cos(t),.077*Math.sin(t),j*.0075-.15))
   }
   return new T.TubeGeometry(new T.CatmullRomCurve3(p),40,.009,5,false)
  });
  P(M.crema,spirale,x,.49,0);
  P(M.acciaio,C(.045,.045,.06,12),x,.361,.17,0,hp);
  P(M.ferro,C(.025,.019,.095,10),x,.308,.205);
  P(M.crema,B(.037,.128,.021),x,.414,.217,0,.19);
  P(M.ottone,C(.018,.018,.015,8),x,.184,.211,0,hp)
 }
}

function pilaConi(P,M,x,y,z,n=5,r=.047){
 P(M.cialda,C(r,.003,.155,12),x,y+.0775,z);
 for(let j=0;j<n;j++){
  const h=y+.155+j*.021;
  if(j)P(M.cialda,C(r,r*.84,.022,12),x,h-.011,z);
  P(M.nocciola,A(r,.0025,12),x,h,z)
 }
}
function pilaCoppette(P,M,x,y,z,r,n=5){
 const h=r*1.55;
 P(M.carta,C(r,r*.76,h,12),x,y+h/2,z);
 P(M.menta,C(r*.96,r*.9,h*.24,12),x,y+h*.68,z);
 for(let j=0;j<n;j++){
  P(j%2?M.crema:M.carta,C(r,r*.94,.012,12),x,y+h+j*.011,z)
 }
 P(M.ottone,A(r,.002,12),x,y+h+(n-1)*.011+.006,z)
}

export function coni(P,M){
 P(M.marmo,stone(.5,.025,.29),0,.0125,0);
 for(let s of [-1,1])P(M.ottone,C(.007,.007,.13,8),s*.23,.091,-.071);
 P(M.ottone,B(.48,.009,.115),0,.155,-.071);
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.112;
  pilaConi(P,M,x,.028,-.071,5+i%2);
  P(M.ottone,A(.042,.004,12),x,.161,-.071)
 }
 for(let i=0;i<3;i++)pilaCoppette(P,M,(i-1)*.149,.025,.069,.043+i*.009,6)
}

export function tavolino(P,M){
 P(M.marmo,C(.35,.349,.035,40),0,.7425,0);
 P(M.ottone,C(.351,.351,.008,40),0,.727,0);
 P(M.ferro,C(.155,.07,.045,20),0,.699,0);
 P(M.ferro,C(.032,.046,.53,16),0,.413,0);
 for(let [y,r,h] of [[.135,.071,.06],[.184,.054,.022],[.655,.047,.021],[.075,.064,.043]])
  P(M.ferro,C(r,r,h,16),0,y,0);
 for(let y of [.198,.642])P(M.ottone,A(.041,.004),0,y,0);
 for(let i=0;i<3;i++){
  const a=i*2*pi/3,X=Math.sin(a),Z=Math.cos(a);
  const p=[[.027,.149],[.106,.094],[.213,.054],[.28,.038]];
  for(let j=1;j<p.length;j++){
   let [r,y]=p[j-1],[s,h]=p[j];
   asta(P,M.ferro,[X*r,y,Z*r],[X*s,h,Z*s],.023,10)
  }
  P(M.ferro,S(.04,.023,.035),X*.28,.025,Z*.28,a);
  P(M.gomma,C(.029,.032,.009,10),X*.28,.0045,Z*.28)
 }
}

export function sedia(P,M){
 for(let s of [-1,1])for(let d of [-1,1]){
  let x=s*.175,z=d*.165;
  asta(P,M.legno,[s*.207,.015,d*.202],[x,.448,z],.018,10);
  P(M.ottone,C(.019,.019,.029,10),s*.206,.021,d*.201);
  asta(P,M.legno,[x,.396,z],[-x,.396,z],.012);
  if(d<0){
   asta(P,M.legno,[x,.42,z],[s*.202,.823,-.229],.019,10);
   P(M.ottone,C(.02,.02,.025,10),s*.185,.578,-.191)
  }
 }
 for(let s of [-1,1]){
  asta(P,M.legno,[s*.19,.237,-.181],[s*.19,.237,.181],.011);
  asta(P,M.legno,[s*.178,.4,-.17],[s*.178,.4,.17],.015)
 }
 P(M.legno,R(.438,.046,.425,.022),0,.438,0);
 P(M.vimini,R(.411,.025,.4,.012),0,.4575,0);
 const dos=geo('dossier',()=>{
  let v=[],i=[],u=[];
  for(let j=0;j<=5;j++)for(let a=0;a<=12;a++){
   let x=a/6-1,t=j/5;
   v.push(.196*x,.568+t*(.24+.043*(1-x*x)),-.203-.044*t+.041*x*x);
   u.push(a/12,t);
   if(a&&j){let b=j*13+a;i.push(b-14,b-13,b,b-14,b,b-1)}
  }return mesh(v,i,u)
 });
 P(M.vimini,dos,0,0,0);
 for(let t of [0,1]){
  let p=[];
  for(let i=0;i<=12;i++){
   const x=i/6-1;
   p.push(new T.Vector3(.2*x,.568+t*(.24+.043*(1-x*x)),-.203-.044*t+.041*x*x))
  }
  P(M.legno,geo('arco'+t,()=>new T.TubeGeometry(new T.CatmullRomCurve3(p),16,.017,8,false)),0,0,0)
 }
 for(let s of [-1,1])for(let j=0;j<4;j++)
  P(j%2?M.crema:M.menta,A(.019,.003,10),s*.178,.427+j*.008,-.166)
}

function vaso(P,M,x,y,z,k){
 P(M.vetro,C(.079,.078,.206,12),x,y+.103,z);
 P(k%2?M.pistacchio:M.nocciola,C(.071,.071,.153,12),x,y+.083,z);
 P(M.ottone,C(.082,.082,.022,12),x,y+.212,z);
 const r=dice(72+k);
 for(let j=0;j<10;j++){
  const a=r()*pi*2,d=Math.sqrt(r())*.056;
  P(k%2?M.pistacchio:M.nocciola,O(.014,.012,.018),x+Math.sin(a)*d,y+.159+r()*.012,z+Math.cos(a)*d,a)
 }
}
function bottiglia(P,M,x,y,z,k){
 const m=M.sciroppo[k%4];
 P(m,C(.044,.045,.19,10),x,y+.095,z);
 P(m,C(.019,.044,.048,10),x,y+.214,z);
 P(m,C(.018,.018,.063,10),x,y+.267,z);
 P(M.ottone,C(.021,.021,.025,10),x,y+.302,z);
 P(M.crema,C(.045,.046,.065,10),x,y+.105,z)
}

export function mensola(P,M){
 P(M.ferro,B(5.9,.09,.515),0,.045,-.025);
 P(M.menta,B(5.98,.79,.55),0,.48,-.02);
 P(M.marmo,stone(6,.045,.6),0,.8975,0);
 P(M.ottone,B(5.99,.012,.578),0,.869,0);
 for(let j=0;j<10;j++){
  let x=(j-4.5)*.596;
  P(M.anta,Q(.574,.742),x,.482,.258);
  P(M.ottone,C(.021,.017,.031,10),x+(j%2?-.232:.232),.751,.276,0,hp);
  P(M.ottone,S(.022,.022,.014,8,4),x+(j%2?-.232:.232),.751,.291)
 }
 for(let s of [-1,1]){
  let x=s*1.81;
  P(M.menta,B(2.36,1.58,.036),x,1.71,-.28);
  for(let d of [-1,1]){
   P(M.ottone,B(.019,1.58,.025),x+d*1.165,1.71,-.25);
   P(M.ottone,B(.014,1.03,.014),x+d*1.125,1.975,.045)
  }
  P(M.ottone,B(2.36,.021,.35),x,2.485,-.095);
  for(let j=0;j<2;j++){
   let y=1.419+j*.507;
   P(M.vetro,B(2.34,.022,.319),x,y,-.101);
   P(M.bordo,B(2.34,.019,.008),x,y,.058);
   for(let d of [-1,1])P(M.ottone,B(.025,.02,.32),x+d*1.125,y-.017,-.101);
   if(j===0){
    for(let i=0;i<5;i++)vaso(P,M,x+s*(i*.202-.98),y+.011,-.09,i+(s>0?1:0));
    for(let i=0;i<6;i++)bottiglia(P,M,x+s*(.17+i*.157),y+.011,-.088,i)
   }else{
    for(let i=0;i<5;i++)pilaCoppette(P,M,x+s*(i*.19-.96),y+.011,-.095,.055,5);
    for(let i=0;i<6;i++)pilaConi(P,M,x+s*(.12+i*.175),y+.011,-.093,5,.052)
   }
  }
 }
}

export function lampada(P,M){
 P(M.ottone,C(.09,.073,.042,20),0,-.021,0);
 P(M.ottone,C(.009,.009,.746,10),0,-.406,0);
 P(M.ottone,C(.024,.024,.064,14),0,-.785,0);
 P(M.ottone,C(.034,.079,.049,20),0,-.829,0);
 P(M.luce,S(.181,.181,.181,24,16),0,-1.019,0);
 P(M.ottone,A(.073,.005,24),0,-.853,0)
}
