import * as T from 'three';
import {rb,bx,cy,pl,tex,std,tiled} from './cantiere.js';
import {piano} from './luogo.js';
import {siepe,cespuglio,macchie,prato,ciuffi,GERANIO,BIANCHI,ROSA,LAVANDA} from './fiori.js';

const PI=Math.PI,TA=2*PI,C=Math.cos,S=Math.sin;
export const ALBERI=[
 [-40,-37,1,.75],[-33,-41,0,.8],[-22,-42,1,.72],[-11,-42,2,.75],
 [10,-42,0,.8],[21,-42,1,.73],[33,-41,2,.8],[40,-36,1,.7],
 [-42,-24,0,.77],[-42,-12,2,.65],[42,-23,1,.65],[42,-11,0,.7],
 [-42,11,0,.76],[-42,23,1,.72],[42,12,2,.79],[42,24,0,.7],
 [-40,36,1,.72],[-33,41,2,.8],[-22,42,0,.75],[-10,42,1,.68],
 [11,42,0,.8],[22,42,1,.7],[33,41,2,.75],[40,36,1,.76],
 [-28,-8,2,.73],[-11,-25,0,.78],[-22,-23,2,.7],[10,-26,1,.68],
 [28,-8,0,.7],[-28,8,1,.7],[-10,26,2,.8],[10,26,0,.7],
 [27,9,2,.68],[25,23,2,.65]
];
export const OSTACOLI=[],SEDUTE=[];

function superficie(base,n,erba=false){
 const map=tex(512,512,g=>{
  g.fillStyle=base;g.fillRect(0,0,512,512);
  let seed=381;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<230;i++){
   let x=rnd()*512,y=rnd()*512,r=8+rnd()*65;
   let a=g.createRadialGradient(x,y,0,x,y,r);
   a.addColorStop(0,rnd()<.5?'rgba(48,43,20,.075)':'rgba(235,211,137,.09)');
   a.addColorStop(1,'rgba(100,100,60,0)');
   g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r);
  }
  for(let i=0;i<n;i++){
   const x=rnd()*512,y=rnd()*512;
   g.fillStyle=erba?['#263d2070','#a0a15a65','#c9b97950','#36542b80'][i%4]:
    ['#5b514449','#fff5d85a','#806b4e45','#e4d7b855'][i%4];
   if(erba){
    g.beginPath();g.moveTo(x,y);g.lineTo(x+1.1,y);
    g.lineTo(x+rnd()*3-1.5,y-1-rnd()*4);g.fill();
   }else g.fillRect(x,y,.5+rnd()*2,.5+rnd()*1.7);
  }
 },true);
 map.wrapS=map.wrapT=T.RepeatWrapping;
 return std(0xffffff,.94,0,{map});
}
const verde=superficie('#697943',78000,true),ghiaia=superficie('#b9a98c',44000),
 pietra=std(0xb8ad9a,.88,0),ferro=std(0x1c2622,.48,.65),
 legno=std(0x875333,.73,0),rame=std(0x48786a,.5,.5),
 bianco=std(0xe4dfce,.75,0),scuro=std(0x30482a,.91,0),
 acqua=std(0x244d42,.16,.28,{envMapIntensity:1.55}),
 vetro=std(0xffe6ad,.35,.08,{emissive:0xffcb70,emissiveIntensity:.42}),
 rosso=std(0xb94832,.58,.12),blu=std(0x397b91,.65,.1),
 giallo=std(0xd9a23c,.65,.1),gomma=std(0x98705b,.97,0),
 sabbia=std(0xc3aa82,.96,0),foglia=std(0x54723b,.8,0),
 viola=std(0x8763a4,.8,0),sasso=std(0x918b79,.94,0),
 nero=std(0x302d28,.65,0),getto=std(0xb4d8cf,.22,.05,{transparent:true,opacity:.72});
const geo=new Map();
function G(k,f){if(!geo.has(k))geo.set(k,f());return geo.get(k)}
const B=(a,b,c)=>G(`b${a}/${b}/${c}`,()=>bx(a,b,c)),
 Y=(a,b,h,n=8)=>G(`y${a}/${b}/${h}/${n}`,()=>cy(a,b,h,n)),
 O=(r,n=8)=>G(`o${r}/${n}`,()=>new T.SphereGeometry(r,n,5));

// Superfici orizzontali con coordinate in metri
function facce(v,uv,idx){
 let g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(idx);g.computeVertexNormals();return g;
}
function terra(contorno,fori=[],m=5){
 let a=contorno.map(([x,z])=>new T.Vector2(x,z)),
 b=fori.map(f=>f.map(([x,z])=>new T.Vector2(x,z)));
 let t=T.ShapeUtils.triangulateShape(a,b),v=[],u=[],i=[];
 for(let p of a.concat(...b)){v.push(p.x,0,p.y);u.push(p.x/m,p.y/m)}
 for(let [x,y,z] of t)i.push(x,z,y);
 return facce(v,u,i);
}
function nastro(p,a,b){
 let v=[],u=[],i=[],l=0;
 for(let j=0;j<p.length;j++){
  let [x,z]=p[j],q=p[Math.max(0,j-1)],r=p[Math.min(p.length-1,j+1)];
  let dx=r[0]-q[0],dz=r[1]-q[1],h=Math.hypot(dx,dz)||1;
  if(j)l+=Math.hypot(x-q[0],z-q[1]);
  for(let k of [a,b]){v.push(x-dz*k/h,0,z+dx*k/h);u.push(l/3,k/3)}
  let n=j*2;if(j)i.push(n-2,n-1,n,n,n-1,n+1);
 }
 return facce(v,u,i);
}
function curva(a,b,c,d,n=20){
 let p=[];
 for(let i=0;i<=n;i++){
  let t=i/n,s=1-t;
  p.push([0,1].map(k=>s**3*a[k]+3*s*s*t*b[k]+3*s*t*t*c[k]+t**3*d[k]));
 }
 return p;
}
export function villa(P,D){
 OSTACOLI.length=SEDUTE.length=0;
 const blocco=(x,z,a,b)=>OSTACOLI.push([x,z,a,b]);
 const box=(F,m,x,y,z,a,h,b,r=0)=>F(m,B(a,h,b),x,y,z,r);
 const palo=(F,m,x,z,y,h,r,n=8)=>F(m,Y(r,r,h,n),x,y+h/2,z);
 const sfera=(F,m,x,y,z,r)=>F(m,O(r),x,y,z);
 function asta(F,m,a,b,r,n=6){
  let v=new T.Vector3(...b).sub(new T.Vector3(...a)),l=v.length();
  let q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
  let e=new T.Euler().setFromQuaternion(q);
  F(m,Y(r,r,l,n),(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,e.y,e.x,e.z);
 }
 function limite(x,z,w,d,r=0){
  blocco(x,z,(Math.abs(C(r))*w+Math.abs(S(r))*d)/2,
   (Math.abs(S(r))*w+Math.abs(C(r))*d)/2);
 }
 function aiuola(x,z,w,d,f,passo=.45){
  D(ciuffi,prato(macchie(x,z,w,d,f,passo)),0,.012,0);
 }
 function sie(x,z,l,r=0){
  box(P,scuro,x,.32,z,l-.1,.64,.48,r);
  siepe(D,x,0,z,l,.73,.6,r);limite(x,z,l,.6,r);
 }
 // Il prato ha un vero foro per lo specchio d'acqua
 let lago=[];
 for(let i=0;i<48;i++){
  let a=TA*i/48,k=1+.09*S(3*a+.4)+.065*C(5*a);
  lago.push([-17+8*k*C(a),-15+5.5*k*S(a)]);
 }
 P(verde,terra([[-46,-46],[46,-46],[46,46],[-46,46]],[lago],5),0,0,0);
 P(acqua,terra(lago),0,-.01,0);
 function via(p){
  P(ghiaia,nastro(p,-1.5,1.5),0,.012,0);
  for(let k of [-1.62,1.5])P(pietra,nastro(p,k,k+.12),0,.016,0);
 }
 let anello=[];
 for(let i=0;i<=112;i++)anello.push([37*C(TA*i/112),36*S(TA*i/112)]);
 via(anello);
 for(let i=0;i<4;i++){
  let a=i*PI/2,rot=([x,z])=>[x*C(a)+z*S(a),z*C(a)-x*S(a)];
  via(curva(...[[0,46],[0,34],[3.4,22],[0,5]].map(rot),28));
  via(curva(...[[46,46],[41,41],[32,34],[26.16,25.46]].map(rot)));
 }
 // Recinzione, cancelli e pilastri
 function lume(x,z,y){
  D(ferro,Y(.19,.11,.14,4),x,y+.07,z,PI/4);
  D(vetro,Y(.16,.12,.37,4),x,y+.325,z,PI/4);
  D(ferro,Y(.035,.25,.18,4),x,y+.6,z,PI/4);
  sfera(D,ferro,x,y+.72,z,.045);
 }
 for(let i=0;i<4;i++){
  let r=i*PI/2,f=(t,d=45.4)=>[t*C(r)+d*S(r),d*C(r)-t*S(r)];
  for(let s of [-1,1]){
   let [x,z]=f(s*22.2);
   box(P,pietra,x,.25,z,38,.5,.36,r);
   box(P,pietra,x,.51,z,38,.08,.44,r);
   limite(x,z,38,.4,r);
   for(let h of [.65,1.19])box(P,ferro,x,h,z,38,.045,.045,r);
   for(let j=0;j<127;j++){
    let [u,v]=f(s*(3.25+j*.299));
    box(D,ferro,u,.93,v,.024,.77,.024,r);
   }
   for(let j=0;j<=6;j++){
    let [u,v]=f(s*(3.25+j*6.32)),h=j?1.42:1.85;
    box(P,pietra,u,h/2,v,.52,h,.52,r);
    box(P,pietra,u,h,v,.65,.12,.65,r);
    if(j)sfera(D,pietra,u,h+.22,v,.17);else lume(u,v,h+.06);
    blocco(u,v,.3,.3);
   }
  }
 }
 // Piazza centrale e padiglione ottagonale
 P(pietra,Y(7,7,.025,64),0,.008,0);
 P(ghiaia,terra(Array.from({length:48},(_,i)=>[6.65*C(i*TA/48),6.65*S(i*TA/48)]),[],3),0,.023,0);
 P(pietra,Y(3.55,3.55,.026,8),0,.016,0,PI/8);
 for(let i=0;i<8;i++){
  let a=i*PI/4,x=3.12*C(a),z=3.12*S(a);
  palo(P,ferro,x,z,0,3.55,.075);
  palo(D,ferro,x,z,0,.36,.15);
  for(let h of [.37,3.15,3.43])palo(D,ferro,x,z,h,.08,.125);
  blocco(x,z,.13,.13);
  let b=a+PI/4,u=3.12*C(b),v=3.12*S(b);
  asta(P,ferro,[x,3.45,z],[u,3.45,v],.085);
  for(let k of [0,1]){
   let X=k?u:x,Z=k?v:z,dx=(k?x:u)-X,dz=(k?z:v)-Z;
   let prev=[X,2.77,Z];
   for(let j=1;j<=6;j++){
    let t=j*PI/12,l=.32*(1-C(t)),p=[X+dx*l,2.77+.65*S(t),Z+dz*l];
    asta(D,ferro,prev,p,.026);prev=p;
   }
   for(let j=1;j<=4;j++){
    let l=.06*j;
    asta(D,ferro,[X+dx*l,3.45,Z+dz*l],[X+dx*l,3.08+j*.08,Z+dz*l],.015);
   }
  }
 }
 let prof=[[3.72,3.52],[3.58,3.7],[3.12,3.84],[2.65,4.27],[2,4.68],[1.2,4.97],[.38,5.13],[.12,5.21]];
 for(let j=1;j<prof.length;j++){
  let [a,h]=prof[j-1],[b,k]=prof[j];
  P(rame,Y(b,a,k-h,8),0,(h+k)/2,0,PI/8);
  for(let i=0;i<8;i++){
   let t=i*PI/4;
   asta(D,rame,[a*C(t),h,a*S(t)],[b*C(t),k,b*S(t)],.035);
  }
 }
 P(ferro,Y(3.73,3.73,.11,8),0,3.5,0,PI/8);
 palo(P,rame,0,0,5.15,.66,.05);
 sfera(D,rame,0,5.49,0,.17);
 // Laghetto, massi, ninfee e giunchi
 let masso=G('masso',()=>new T.DodecahedronGeometry(.48,0).scale(1.42,.69,1));
 for(let i=0;i<48;i++){
  let [x,z]=lago[i],[u,v]=lago[(i+1)%48];
  P(i%3?sasso:pietra,masso,x,.095+.06*S(i*7),z,i*2.7,.15*S(i),.18*C(i));
  D(sasso,masso,(x+u)/2,-.12,(z+v)/2,i);
  if(i%2===0)blocco(x,z,.57,.53);
  if(i%7<3){
   for(let j=0;j<5;j++){
    let X=x+.35*S(i*j+1),Z=z+.35*C(i+j),h=.5+.46*Math.abs(S(i+j));
    asta(D,foglia,[X,0,Z],[X+.11*S(j),h,Z+.12*C(j)],.016,4);
    if(j===2)sfera(D,viola,X,h,Z,.085);
   }
  }
 }
 for(let i=-5;i<=5;i++){
  let z=-15+i,xx=[];
  for(let j=0;j<48;j++){
   let [a,b]=lago[j],[c,d]=lago[(j+1)%48];
   if((b>z)!==(d>z))xx.push(a+(c-a)*(z-b)/(d-b));
  }
  if(xx.length>1){let l=Math.min(...xx),r=Math.max(...xx);blocco((l+r)/2,z,(r-l)/2,.53)}
 }
 for(let i=0;i<25;i++){
  let x=-20+2.6*S(i*3.1)+.9*C(i),z=-14+2.8*C(i*2.1);
  D(foglia,Y(.19,.19,.012,9),x,.004,z,i);
  if(i%4===0)D(i%8?bianco:rosso,Y(.05,.13,.1,7),x,.06,z);
 }
 palo(P,getto,-16,-15,0,1.25,.045);
 for(let j=0;j<7;j++){
  let a=TA*j/7,p=[-16,1.25,-15];
  for(let k=1;k<=5;k++){
   let t=k/5,q=[-16+.68*t*C(a),1.25+.4*t-1.65*t*t,-15+.68*t*S(a)];
   asta(D,getto,p,q,.012);p=q;
  }
 }
 // Area giochi
 box(P,gomma,17,.01,-15,16,.02,12);
 for(let s of [-1,1]){
  for(let j=0;j<2;j++){
   let x=17+(j?4.8:-4.8),z=-15+s*6;
   for(let h of [.22,.64])box(P,legno,x,h,z,6.4,.07,.07);
   for(let k=0;k<16;k++)box(D,[rosso,blu,giallo][k%3],x-3+k*.4,.39,z,.14,.78,.08);
   blocco(x,z,3.2,.08);
  }
  let x=17+s*8;
  for(let h of [.22,.64])box(P,legno,x,h,-15,.07,.07,12);
  for(let k=0;k<=30;k++)box(D,[blu,giallo,rosso][k%3],x,.39,-21+k*.4,.08,.78,.14);
  blocco(x,-15,.08,6);
 }
 for(let x of [11,16]){
  for(let z of [-19.2,-16.8])asta(P,blu,[x,0,z],[x,2.65,-18],.065);
  blocco(x,-18,.12,1.2);
 }
 box(P,giallo,13.5,2.65,-18,5.3,.14,.14);
 for(let x of [12.4,14.6]){
  box(P,rosso,x,.52,-18,.75,.1,.36);
  for(let s of [-1,1])asta(D,ferro,[x+s*.32,.55,-18],[x+s*.4,2.63,-18],.015);
  blocco(x,-18,.39,.2);
 }
 for(let x of [20,22])for(let z of [-19,-17])palo(P,legno,x,z,0,2.9,.09);
 box(P,legno,21,1.35,-18,2.2,.14,2.2);
 P(rosso,Y(.08,1.85,.85,4),21,3.23,-18,PI/4);
 for(let x of [20,22])box(P,giallo,x,2,-18,.09,.75,2);
 box(P,blu,21,.75,-19.05,1.7,1.5,.1);
 for(let j=0;j<8;j++)sfera(D,j%2?rosso:giallo,20.45+(j%3)*.52,.17+j*.15,-19.15,.085);
 blocco(21,-18,1.1,1.1);
 P(blu,B(1.05,.11,3.37),21,.77,-15.45,0,.38);
 for(let x of [20.48,21.52])P(giallo,B(.09,.24,3.37),x,.87,-15.45,0,.38);
 blocco(21,-15.45,.58,1.61);
 palo(P,blu,13,-12,0,.63,.17);
 P(rosso,B(3.6,.15,.37),13,.65,-12,0,0,.16);
 for(let s of [-1,1])box(D,giallo,13+s*1.48,.76+s*.235,-12,.57,.1,.48);
 blocco(13,-12,1.8,.26);
 palo(P,ferro,18,-12,0,.52,.085);
 for(let j=0;j<6;j++)D(ferro,Y(.15,.15,.035),18,.09+j*.07,-12);
 box(P,giallo,18,.64,-12,1,.35,.36);
 box(P,rosso,18.43,.93,-12,.29,.45,.32);
 blocco(18,-12,.57,.22);
 // Roseto e pergolato
 for(let x of [-21,-13])for(let z of [11,18]){
  aiuola(x,z,5.5,4.3,[ROSA,BIANCHI,GERANIO],.48);
  for(let s of [-1,1]){
   box(P,pietra,x,.09,z+s*2.25,5.8,.18,.15);
   box(P,pietra,x+s*2.83,.09,z,.15,.18,4.5);
  }
 }
 for(let x of [-24.5,-9.5])sie(x,14.5,12,PI/2);
 for(let x of [-21,-13])sie(x,7.8,5.8);
 palo(P,pietra,-17,14.5,0,.77,.32);
 P(pietra,Y(.63,.24,.63,12),-17,1.05,14.5);
 P(pietra,Y(.69,.69,.1,12),-17,1.4,14.5);
 sfera(D,foglia,-17,1.48,14.5,.44);blocco(-17,14.5,.42,.42);for(const x of [-21,-13])for(const z of [11,18])blocco(x,z,2.8,2.22);
 for(let z of [22.5,25.5]){
  box(P,bianco,-17,2.63,z,9.3,.2,.17);
  for(let x of [-21.5,-18.5,-15.5,-12.5]){
   box(P,bianco,x,1.3,z,.18,2.6,.18);blocco(x,z,.12,.12);
   for(let k=0;k<3;k++)sfera(D,foglia,x+.12*S(k),2.52,z+.28*C(k),.37);
  }
 }
 for(let i=0;i<16;i++){
  let x=-21.5+i*.6;
  box(P,bianco,x,2.78,24,.1,.14,3.5);
  for(let j=0;j<3;j++){
   let z=22.6+j*1.25+.3*S(i);
   sfera(D,foglia,x,2.83,z,.39);
   D(viola,Y(.14,.025,.46+.2*C(i+j),6),x,2.53,z);
  }
 }
 // Tavoli da scacchi
 for(let x of [13,20]){
  palo(P,pietra,x,19,0,.73,.2);
  box(P,pietra,x,.78,19,1.12,.12,1.12);
  blocco(x,19,.56,.56);
  for(let i=0;i<8;i++)for(let j=0;j<8;j++)
   box(D,(i+j)%2?nero:bianco,x+(i-3.5)*.11,.845,19+(j-3.5)*.11,.11,.01,.11);
  for(let j=0;j<4;j++){
   let a=j*PI/2,u=x+1.17*C(a),v=19+1.17*S(a);
   palo(P,pietra,u,v,0,.42,.17);palo(P,pietra,u,v,.42,.09,.29);
   blocco(u,v,.28,.28);
  }
 }
 // Panchine orientate verso il viale
 function panca(x,z,r){
  SEDUTE.push([x,z,r]);limite(x,z,1.94,.66,r);
  function pezzo(F,m,u,y,v,w,h,d){
   box(F,m,x+u*C(r)+v*S(r),y,z-u*S(r)+v*C(r),w,h,d,r);
  }
  for(let j=0;j<4;j++)pezzo(P,legno,0,.46,-.21+j*.14,1.93,.065,.115);
  for(let j=0;j<3;j++)pezzo(P,legno,0,.65+j*.135,-.29,1.93,.105,.055);
  for(let s of [-1,1]){
   for(let v of [-.23,.23])pezzo(P,ferro,s*.74,.23,v,.065,.46,.075);
   pezzo(P,ferro,s*.74,.65,-.31,.065,.68,.065);
   pezzo(D,ferro,s*.83,.68,0,.06,.055,.56);
   pezzo(D,ferro,s*.83,.56,.22,.055,.24,.055);
  }
 }
 for(let i=0;i<4;i++)for(let a of [.28,.56,1.02,1.29]){
  let t=a+i*PI/2,x=39.3*C(t),z=38.3*S(t);
  panca(x,z,Math.atan2(-C(t)/37,-S(t)/36));
 }
 for(let i=0;i<10;i++){
  let a=.19+i*TA/10,x=34.55*C(a),z=33.55*S(a);
  palo(P,ferro,x,z,0,.45,.155);
  palo(P,ferro,x,z,.4,2.48,.064);
  lume(x,z,2.88);blocco(x,z,.17,.17);
  if(i%2===0){
   let u=x-.95*S(a),v=z+.95*C(a);
   palo(P,ferro,u,v,0,.78,.245,10);
   palo(D,nero,u,v,.78,.025,.206,10);
   for(let j=0;j<10;j++)palo(D,legno,u+.245*C(j*TA/10),v+.245*S(j*TA/10),.08,.62,.022,5);
   blocco(u,v,.26,.26);
  }
 }
 palo(P,ferro,4.5,9,0,1.06,.16);
 P(pietra,Y(.4,.17,.22,12),4.5,.92,9.24);
 asta(D,rame,[4.5,1.18,9],[4.5,1.18,9.28],.035);
 palo(D,rame,4.5,9.28,1.1,.1,.035);
 blocco(4.5,9.15,.4,.46);
}
/** campo da bocce: solo nei parchi col prato libero (altrove ci sono giostra, fontana o parco giochi) */
export function bocce(P,D){
 const box=(F,m,x,y,z,a,h,b,r=0)=>F(m,B(a,h,b),x,y,z,r),sfera=(F,m,x,y,z,r)=>F(m,O(r),x,y,z);
 box(P,sabbia,17,.012,12,14,.024,3.5);
 for(let s of [-1,1]){
  box(P,legno,17,.12,12+s*1.8,14.3,.24,.13);
  box(P,legno,17+s*7.08,.12,12,.14,.24,3.7);
 }
 for(let j=0;j<7;j++)sfera(D,j===6?bianco:j%2?rosso:nero,20+1.7*S(j*4),.105,12+.95*C(j*3),j===6?.045:.085);
}
