import * as T from 'three';
import {rb,bx,cy,pl,tex,std,tiled,dice} from './cantiere.js';
import {foto} from './superfici.js';
import woodUrl from './assets/city/legno_d.jpg';
import marbleUrl from './assets/astra/calacatta.jpg';

const pi=Math.PI,H=pi/2;
const cache=new Map();
function geo(k,f){if(!cache.has(k))cache.set(k,f());return cache.get(k)}
const B=(a,b,c)=>geo(`b${a},${b},${c}`,()=>bx(a,b,c));
const C=(r,h,n=12)=>geo(`c${r},${h},${n}`,()=>cy(r,r,h,n));
const R=(a,b,c,r)=>geo(`r${a},${b},${c},${r}`,()=>rb(a,b,c,r));
const S=(r,n=12)=>geo(`s${r},${n}`,()=>new T.SphereGeometry(r,n,8));
function tubo(P,m,a,b,r=.009,n=8){
 const v=new T.Vector3(...b).sub(new T.Vector3(...a)),l=v.length();
 const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()),'YXZ');
 P(m,C(r,l,n),(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,e.y,e.x,e.z);
}
function arco(r,t,a=pi,n=12){
 return geo(`a${r},${t},${a},${n}`,()=>new T.TorusGeometry(r,t,5,n,a));
}
// Sezioni ellittiche o squadrate, con normali continue e fondi chiusi.
function forma(rows,n=12,p=.55,onda=0){
 const pos=[],uv=[],idx=[],q=x=>Math.sign(x)*Math.pow(Math.abs(x),p);
 for(let j=0;j<rows.length;j++){
  const [y,w,d,x=0,z=0]=rows[j];
  for(let i=0;i<n;i++){
   const a=2*pi*i/n,f=1+onda*Math.cos(4*a+j*.24);
   pos.push(x+w*q(Math.cos(a))*f,y+(j===0?onda*.17*Math.sin(3*a):0),z+d*q(Math.sin(a))*f);
   uv.push(.5+.5*Math.cos(a),j/(rows.length-1));
   if(j){
    const u=(j-1)*n+i,v=(j-1)*n+(i+1)%n;
    idx.push(u,u+n,v,v,u+n,v+n);
   }
  }
 }
 const k=(rows.length-1)*n;
 for(let i=1;i<n-1;i++)idx.push(0,i,i+1,k,k+i+1,k+i);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(idx);g.computeVertexNormals();return g;
}
function morbido(w,h,d){
 return geo(`m${w},${h},${d}`,()=>forma([
 [-h/2,w*.43,d*.43],[-h*.32,w*.5,d*.5],[h*.29,w*.5,d*.5],[h/2,w*.43,d*.43]
 ],12,.38));
}

export function materiali(){
 const rng=dice(483);
 const pietra=tex(512,512,(c,w,h)=>{
  c.fillStyle='#ddcdb5';c.fillRect(0,0,w,h);
  for(let i=0;i<1900;i++){
   const x=rng()*w,y=rng()*h;
   c.fillStyle=rng()>.48?'rgba(112,82,52,.065)':'rgba(255,251,235,.16)';
   c.fillRect(x,y,2+rng()*95,.3+rng()*1.7);
  }
  for(let i=0;i<2800;i++){
   c.fillStyle='rgba(102,74,45,.13)';
   c.fillRect(rng()*w,rng()*h,.4+rng()*3,.4+rng());
  }
 },true);
 const fibra=tex(256,256,(c,w,h)=>{
  c.fillStyle='#eeeae4';c.fillRect(0,0,w,h);
  for(let i=0;i<26000;i++){
   const b=150+Math.floor(rng()*105);
   c.fillStyle=`rgb(${b},${b},${b})`;
   c.fillRect(rng()*w,rng()*h,1.3,1.3);
  }
 },true);
 const spazzola=tex(256,256,(c,w,h)=>{
  for(let i=0;i<h;i++){
   const b=170+Math.floor(rng()*75);
   c.fillStyle=`rgb(${b},${b},${b})`;c.fillRect(0,i,w,1);
  }
 },true);
 const tessuto=color=>std(color,.91,0,{bumpMap:fibra,bumpScale:.0015});
 const marmo=foto(marbleUrl);
 return {
  ottone:std(0xc9a16a,.29,.88,{roughnessMap:spazzola}),
  noce:std(0x875638,.46,0,{map:foto(woodUrl)}),
  legno:std(0xb5804c,.48,0),
  pietra:std(0xffffff,.68,0,{map:pietra,bumpMap:pietra,bumpScale:.002}),
  marmo:std(0xfffaf0,.3,0,{map:marmo}),
  scuro:std(0x393431,.22,.07,{map:marmo}),
  vetro:std(0xcce3df,.09,.12,{transparent:true,opacity:.26,depthWrite:false,side:T.DoubleSide}),
  specchio:std(0xaab2b5,.05,1),
  luce:std(0xfff1d6,.27,0,{emissive:0xffd69a,emissiveIntensity:2.1}),
  boucle:std(0xf2e5cf,.98,0,{bumpMap:fibra,bumpScale:.006}),
  velluto:tessuto(0x76504a),
  pelle:std(0x6c3826,.39,0),
  nero:std(0x211e20,.34,.08),
  carta:std(0xf4ead8,.8,0),
  corda:std(0x534135,.85,0),
  schermo:std(0x18272c,.16,.2,{emissive:0x142126,emissiveIntensity:.35}),
  abiti:[0xe8dec9,0x29313e,0xb18a6b,0x763e44,0x758176,0x373331,0xc1b8ae].map(tessuto)
 };
}

// I capi sono appesi di taglio, con spalle orientate lungo Z.
function capo(P,M,x,y,z,t,col){
 const tipo=t%3,l=[.69,.99,1.15][tipo],d=[.192,.18,.196][tipo];
 const m=M.abiti[col%7];
 const corpo=geo('capo'+tipo,()=>forma([
 [-l,.048,d*(tipo===2?1.12:1)],[-l+.06,.05,d],
 [-l*.54,.043,d*.79],[-.16,.048,d*.91],[-.075,.046,d],[-.025,.029,.075]
 ],12,.68,.075));
 P(m,corpo,x,y,z);
 for(const s of [-1,1]){
  const manica=geo('manica'+tipo+s,()=>forma([
   [-l*.77,.028,.041,0,s*.188],[-l*.48,.032,.048,.004,s*.185],
   [-.14,.039,.058,0,s*.157],[-.067,.028,.042,0,s*.141]
  ],8,.78,.04));
  P(m,manica,x,y,z);
  P(M.legno,B(.018,.021,.19),x,y-.061,z+s*.087,0,s*.36);
  P(m,B(.066,.065,.044),x+.006,y-.046,z+s*.042,0,s*.45,s*.13);
 }
 P(M.ottone,arco(.026,.004,pi,7),x,y+.033,z,H);
 P(M.ottone,C(.004,.045,6),x,y+.012,z+.026);
}
export function stender(P,M,v=0){
 P(M.marmo,R(1.6,.083,.5,.014),0,.052,0);
 P(M.ottone,B(1.51,.018,.43),0,.013,0);
 for(const s of [-1,1]){
  P(M.ottone,C(.018,1.43,12),s*.735,.81,0);
  P(M.ottone,C(.044,.018),s*.735,.102,0);
  P(M.ottone,S(.023,8),s*.735,1.526,0);
 }
 P(M.ottone,C(.016,1.47),0,1.526,0,0,0,H);
 for(let i=0;i<12;i++)
  capo(P,M,(i-5.5)*.117,1.484,0,(i+Math.abs(v))%3,(i*3+Math.abs(v))%7);
}

function borsa(P,M,x,y,z,m=M.pelle){
 const g=geo('borsa',()=>forma([[0,.133,.056],[.025,.145,.065],[.17,.126,.055],[.195,.118,.049]],12,.34));
 P(m,g,x,y,z);
 for(const s of [-1,1])P(m,arco(.069,.008,pi,10),x,y+.185,z+s*.036);
 P(M.ottone,B(.038,.025,.009),x,y+.142,z+.061);
 P(m,B(.221,.055,.012),x,y+.166,z+.055);
}
function piega(P,M,x,y,z,c,camicia=false){
 const m=M.abiti[c%7];
 P(m,morbido(.315,.056,.25),x,y+.028,z);
 P(m,morbido(.29,.018,.21),x,y+.058,z-.009);
 if(camicia){
  for(const s of [-1,1])P(m,B(.069,.023,.072),x+s*.032,y+.077,z-.058,s*.42,0,-s*.14);
  P(m,B(.018,.005,.14),x,y+.07,z+.036);
  for(let i=0;i<3;i++)P(M.carta,C(.004,.004,6),x,y+.074,z+i*.042);
 }
}
function scarpa(P,M,x,y,z){
 const g=geo('scarpa',()=>forma([[.013,.044,.127],[.046,.048,.122],[.068,.042,.085,0,-.035],[.099,.04,.05,0,-.072]],10,.65));
 P(M.pelle,g,x,y,z);
 P(M.nero,morbido(.1,.022,.265),x,y+.011,z);
 P(M.nero,C(.032,.004,10),x,y+.1,z-.072);
 P(M.ottone,B(.056,.008,.013),x,y+.071,z+.006);
}
export function parete(P,M,v=0){
 P(M.noce,B(2.4,2.5,.045),0,1.25,-.202);
 for(const x of [-1.177,.16,1.177]){
  P(M.noce,B(.046,2.5,.45),x,1.25,0);
  P(M.ottone,B(.012,2.47,.009),x,1.25,.224);
 }
 for(const y of [.066,2.464])P(M.noce,B(2.36,.072,.44),0,y,0);
 P(M.ottone,B(2.33,.045,.02),0,.027,.194);
 P(M.ottone,C(.014,1.28),-.51,2.115,.015,0,0,H);
 for(let i=0;i<8;i++)capo(P,M,-1.057+i*.154,2.073,.012,i%3,(i+Math.abs(v))%7);
 P(M.noce,B(1.29,.04,.42),-.51,.53,0);
 for(const y of [.5,.99,1.48,1.97]){
  P(M.noce,B(.98,.039,.43),.67,y,0);
  P(M.ottone,B(.98,.009,.012),.67,y+.008,.216);
  P(M.luce,B(.91,.009,.015),.67,y-.024,.171);
 }
 P(M.luce,B(2.28,.012,.02),0,2.422,.155);
 for(let i=0;i<2;i++){
  for(let j=0;j<3;j++)piega(P,M,.435+i*.46,1.501+j*.067,.04,(i*3+j+Math.abs(v))%7);
  borsa(P,M,.435+i*.46,1.011,.052,i?M.nero:M.pelle);
  borsa(P,M,.435+i*.46,1.991,.052,i?M.pelle:M.nero);
  for(const s of [-1,1])scarpa(P,M,.435+i*.46+s*.062,.521,.048);
 }
 for(let i=0;i<3;i++)borsa(P,M,-.94+i*.43,.105,.04,i===1?M.nero:M.pelle);
}

function occhiali(P,M,x,y,z){
 for(const s of [-1,1]){
  P(M.nero,C(.033,.008,12),x+s*.038,y+.01,z);
  P(M.ottone,arco(.033,.0025,2*pi,12),x+s*.038,y+.015,z,0,H);
  P(M.nero,B(.005,.007,.12),x+s*.068,y+.009,z-.056,s*.12);
 }
 P(M.ottone,B(.025,.005,.005),x,y+.014,z);
}
export function isola(P,M){
 for(const s of [-1,1]){
  P(M.pietra,R(.265,.735,.71,.016),s*.645,.385,0);
  P(M.ottone,B(.249,.035,.69),s*.645,.018,0);
 }
 P(M.pietra,B(1.72,.045,.82),0,.727,0);
 P(M.vetro,B(1.8,.024,.9),0,.808,0);
 for(const s of [-1,1]){
  P(M.ottone,B(1.78,.018,.014),0,.79,s*.439);
  P(M.ottone,B(.014,.018,.87),s*.884,.79,0);
  for(const t of [-1,1])P(M.ottone,C(.012,.05,8),s*.825,.773,t*.381);
 }
 for(let i=0;i<2;i++)for(let j=0;j<2;j++)
  piega(P,M,-.66+i*.375,.821+j*.068,.185,i*3+j,j===1);
 for(let i=0;i<3;i++){
  const x=-.66+.21*i;
  for(let j=0;j<3;j++)P(i===1?M.nero:M.pelle,arco(.044+j*.011,.006,2*pi,14),x,.842,-.211,0,H);
  P(M.ottone,B(.035,.032,.009),x,.843,-.139);
 }
 borsa(P,M,.56,.821,-.14);
 for(let i=0;i<3;i++)occhiali(P,M,.132+i*.244,.823,.239);
}

function sacchetto(P,M,x,y,z,w,h,m){
 P(m,B(w,h,.127),x,y+h/2,z);
 P(M.corda,B(w-.015,.004,.111),x,y+h+.001,z);
 for(const s of [-1,1]){
  P(M.corda,arco(.058,.0045,pi,10),x,y+h+.026,z+s*.051);
  for(const t of [-1,1])P(M.corda,C(.0045,.056,6),x+t*.058,y+h,z+s*.051);
 }
 P(M.carta,B(w*.69,.013,.087),x,y+h+.013,z,.13,.09,.08);
}
export function banco(P,M){
 P(M.noce,B(3.28,.91,.59),0,.565,-.019);
 P(M.ottone,B(3.32,.128,.632),0,.065,0);
 P(M.pietra,tiled(3.35,.896,.06,[1.5,1]),0,.575,.281);
 // Costolature verticali a semicilindro.
 const fl=geo('scanalatura',()=>new T.CylinderGeometry(.018,.018,.888,7,1,true,-H,pi));
 for(let i=0;i<83;i++)P(M.pietra,fl,(i-41)*.04,.575,.31);
 for(const s of [-1,1])P(M.pietra,B(.055,.9,.625),s*1.65,.575,0);
 P(M.ottone,B(3.38,.018,.676),0,1.023,0);
 P(M.scuro,R(3.4,.068,.7,.012),0,1.066,0);
 P(M.nero,R(.29,.021,.177,.008),-.595,1.111,-.024);
 P(M.ottone,C(.021,.159),-.595,1.192,-.048);
 P(M.nero,R(.343,.228,.022,.01),-.595,1.303,-.01,0,-.32);
 P(M.schermo,B(.32,.204,.004),-.595,1.307,.002,0,-.32);
 for(let i=0;i<5;i++)P(M.carta,B(.435,.003,.31),.043,1.102+i*.003,.018,(i-2)*.027);
 for(let i=0;i<3;i++)sacchetto(P,M,.59+i*.36,1.1,i===1?-.083:.065,.29,[.32,.41,.35][i],i===1?M.noce:M.carta);
}

export function specchio(P,M){
 const a=-.085;
 function pezzo(m,g,x,y,z){P(m,g,x,1.1+y*Math.cos(a)-z*Math.sin(a),y*Math.sin(a)+z*Math.cos(a),0,a)}
 pezzo(M.noce,B(.985,2.19,.035),0,0,-.018);
 pezzo(M.specchio,B(.951,2.151,.008),0,0,.005);
 for(const s of [-1,1]){
  pezzo(M.ottone,B(.025,2.2,.047),s*.4875,0,.005);
  pezzo(M.ottone,B(.95,.025,.047),0,s*1.0875,.005);
 }
}

export function camerino(P,M){
 P(M.noce,B(1.3,2.4,.04),0,1.2,-.58);
 for(const s of [-1,1])P(M.noce,B(.04,2.4,1.16),s*.63,1.2,0);
 P(M.boucle,B(1.21,.018,1.12),0,.009,0);
 P(M.specchio,B(.694,1.97,.012),-.164,1.139,-.55);
 for(const s of [-1,1]){
  P(M.ottone,B(.018,2,.021),-.164+s*.356,1.139,-.54);
  P(M.ottone,B(.72,.018,.021),-.164,1.139+s*.991,-.54);
 }
 P(M.luce,B(.84,.018,.044),-.11,2.259,-.49);
 const point=t=>[-.61+1.22*t,2.328,.425+.132*Math.sin(pi*t)];
 for(let i=0;i<16;i++)tubo(P,M.ottone,point(i/16),point((i+1)/16),.014);
 // Tenda doppia con pieghe profonde e bordo inferiore irregolare.
 const tenda=geo('tenda',()=>{
  const pos=[],uv=[],idx=[],n=88;
  for(let j=0;j<=5;j++)for(let i=0;i<=n;i++){
   const u=i/n,v=j/5,t=.012+u*(.51+.035*(1-v)),a=u*22*pi;
   pos.push(-.61+1.22*t+.012*Math.sin(v*pi)*Math.sin(a),.045+2.248*v+.014*Math.cos(a)*(1-v),.425+.132*Math.sin(pi*t)+(.039+.013*(1-v))*Math.sin(a+.16*v));
   uv.push(u,v);
   if(i&&j){const k=j*(n+1)+i;idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)}
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();return g;
 });
 M.velluto.side=T.DoubleSide;
 P(M.velluto,tenda,0,0,0);
 for(let i=0;i<=11;i++){
  const [x,y,z]=point(.012+.51*i/11);
  P(M.ottone,arco(.027,.004,2*pi,8),x,y-.012,z,H);
 }
 P(M.boucle,morbido(.39,.115,.39),.325,.407,-.17);
 for(const s of [-1,1])for(const t of [-1,1])
  P(M.ottone,C(.013,.353,8),.325+s*.129,.19,-.17+t*.129);
}
export function poltrona(P,M){
 P(M.ottone,C(.299,.072,28),0,.04,0);
 P(M.boucle,geo('basepol',()=>forma([[.07,.31,.31],[.123,.386,.366],[.304,.395,.375],[.35,.366,.36]],28,.88)),0,0,0);
 P(M.boucle,geo('seduta',()=>forma([[.307,.29,.28],[.335,.338,.316],[.406,.326,.306],[.43,.284,.272]],24,.74)),0,0,.044);
 const schiena=geo('schienale',()=>{
  const p=[],uv=[],f=[],n=32,k=10;
  for(let i=0;i<=n;i++){
   const t=i/n,a=-.48+(pi+.96)*t,h=.55+.245*Math.sin(pi*t);
   for(let j=0;j<k;j++){
    const b=2*pi*j/k,r=.328+.07*Math.cos(b);
    p.push(r*Math.cos(a),.298+(h-.298)*(.5+.5*Math.sin(b)),-r*Math.sin(a));
    uv.push(t,j/k);
    if(i){
     const x=(i-1)*k+j,y=(i-1)*k+(j+1)%k;
     f.push(x,x+k,y,y,x+k,y+k);
    }
   }
  }
  for(let j=1;j<k-1;j++)f.push(0,j+1,j,n*k,n*k+j,n*k+j+1);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(f);g.computeVertexNormals();return g;
 });
 P(M.boucle,schiena,0,0,0);
}
export function lampadario(P,M){
 P(M.ottone,C(.126,.036,24),0,-.018,0);
 P(M.ottone,C(.015,.694,12),0,-.36,0);
 P(M.ottone,S(.062),0,-.667,0);
 for(let i=0;i<9;i++){
  const a=i*2*pi/9,r=[.47,.34,.57][i%3],y=[-.758,-.896,-.583][i%3];
  const x=r*Math.cos(a),z=r*Math.sin(a);
  tubo(P,M.ottone,[0,-.657,0],[x,y+.097,z],.011,10);
  P(M.ottone,C(.032,.045,12),x,y+.091,z);
  P(M.luce,S(.098,16),x,y,z);
 }
}
