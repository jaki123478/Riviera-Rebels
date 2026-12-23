import * as T from 'three';
import {rb,bx,cy,pl,tex,std,tiled,dice} from './cantiere.js';
import {foto} from './superfici.js';
import woodUrl from './assets/city/legno_d.jpg';
import marbleUrl from './assets/astra/calacatta.jpg';

const pi=Math.PI,tau=2*pi,cache=new Map();
function geo(k,f){if(!cache.has(k))cache.set(k,f());return cache.get(k)}
const B=(w,h,d)=>geo(`b${w},${h},${d}`,()=>bx(w,h,d));
const C=(a,b,h,n=12)=>geo(`c${a},${b},${h},${n}`,()=>cy(a,b,h,n));
const S=(x,y,z,n=8,m=5)=>geo(`s${x},${y},${z},${n},${m}`,()=>new T.SphereGeometry(1,n,m).scale(x,y,z));
const R=(r,t,n=12)=>geo(`r${r},${t},${n}`,()=>new T.TorusGeometry(r,t,4,n));
function lat(p,n=12){
 return geo(`l${p},${n}`,()=>new T.LatheGeometry(p.map(([x,y])=>new T.Vector2(x,y)),n))
}
function trave(P,m,a,b,r,n=7){
 const v=new T.Vector3(...b).sub(new T.Vector3(...a)),l=v.length();
 const g=geo(`v${v.toArray()},${r},${n}`,()=>C(r,r,l,n).clone().applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())));
 P(m,g,...a.map((x,i)=>(x+b[i])/2))
}
// Tessuti e ceramiche dipinti a mano
export function materiali(){
 const legno=foto(woodUrl),marmo=foto(marbleUrl),rand=dice(871);
 const tela=tex(512,512,(c,w,h)=>{
 c.fillStyle='#f6ead3';c.fillRect(0,0,w,h);
 for(let i=0;i<8;i++){
 c.fillStyle='rgba(173,20,27,.56)';
 c.fillRect(i*64,0,32,h);c.fillRect(0,i*64,w,32);
 }
 for(let i=0;i<512;i+=2){
 c.fillStyle='rgba(65,32,12,.075)';c.fillRect(i,0,1,h);c.fillRect(0,i,w,1)
 }
 },true);
 const mai=tex(512,512,(c,w,h)=>{
 c.fillStyle='#fff5dc';c.fillRect(0,0,w,h);
 c.translate(256,256);
 function disco(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
 const blu='#164e87',oro='#e4a126',azz='#398eaa';
 c.strokeStyle=blu;c.lineWidth=12;c.strokeRect(-244,-244,488,488);
 c.strokeStyle=oro;c.lineWidth=5;c.strokeRect(-231,-231,462,462);
 for(let i=0;i<8;i++){
 c.rotate(pi/4);c.fillStyle=i%2?azz:blu;
 c.beginPath();c.moveTo(0,28);c.bezierCurveTo(-84,90,-34,153,0,207);
 c.bezierCurveTo(39,146,74,85,0,28);c.fill();
 c.fillStyle='#fff4d8';c.beginPath();c.ellipse(0,113,11,45,0,0,tau);c.fill();
 disco(0,71,12,oro);disco(76,179,15,oro);
 if(i%2){disco(0,276,40,blu);disco(0,276,25,oro)}
 }
 disco(0,0,50,blu);disco(0,0,36,oro);disco(0,0,14,'#fff6dd');
 for(let i=0;i<5000;i++){
 c.fillStyle=`rgba(92,59,25,${rand()*.1})`;c.fillRect(rand()*512-256,rand()*512-256,2,2)
 }
 },true);
 const paglia=tex(256,256,(c,w,h)=>{
 c.fillStyle='#bc8b47';c.fillRect(0,0,w,h);
 for(let i=0;i<64;i++){
 c.lineWidth=3;c.strokeStyle=`hsl(${35+rand()*9},49%,${46+rand()*28}%)`;
 c.beginPath();c.moveTo(i*4,0);c.lineTo(i*4+rand()*3,256);c.stroke()
 }
 for(let i=0;i<256;i+=12){c.fillStyle='#67422255';c.fillRect(0,i,256,2)}
 },true);
 const flour=tex(256,256,(c,w,h)=>{
 for(let i=0;i<8500;i++){
 const a=rand()*tau,r=Math.sqrt(rand())*124;
 c.fillStyle=`rgba(255,249,228,${rand()*(1-r/140)})`;
 c.fillRect(128+Math.cos(a)*r,128+Math.sin(a)*r,1+rand()*4,1+rand()*4)
 }
 },false);
 const mat=(color,rough=.65,metal=0,o={})=>std(color,rough,metal,o);
 return {
 legno:mat(0xb77b46,.48,0,{map:legno}),scuro:mat(0x71412b,.48,0,{map:legno}),
 chiaro:mat(0xe4b77a,.54,0,{map:legno}),marmo:mat(0xffffff,.27,0,{map:marmo}),
 tela:mat(0xffffff,.92,0,{map:tela,bumpMap:tela,bumpScale:.001,side:T.DoubleSide}),
 mai:mat(0xffffff,.24,0,{map:mai,bumpMap:mai,bumpScale:.003}),
 paglia:mat(0xffffff,.85,0,{map:paglia,bumpMap:paglia,bumpScale:.002}),
 farina:mat(0xfff9e9,1,0,{map:flour,transparent:true,depthWrite:false}),
 ferro:mat(0x302b27,.43,.72),acciaio:mat(0xc8cbca,.28,.8),rame:mat(0xc67546,.31,.76),
 ottone:mat(0xd19a48,.3,.7),vetro:mat(0xb9e3dd,.11,.08,{transparent:true,opacity:.2,depthWrite:false,side:T.DoubleSide}),
 bott:mat(0x173b22,.19,.12),olio:mat(0xb8a32b,.23),aceto:mat(0x56211a,.22),
 carta:mat(0xf6ebd4,.87),bianco:mat(0xfff9e8,.25),blu:mat(0x245386,.22),
 rosso:mat(0xb82d22,.37),verde:mat(0x39712e,.55),nero:mat(0x27221d,.37),
 giallo:mat(0xe9a22c,.39),pasta:mat(0xf1d6a4,.91),sacco:mat(0xd7bf91,.94),
 fungo:mat(0xc9a47e,.76),carciofo:mat(0x9e9a58,.59),salame:mat(0x992d27,.62),
 cotenna:mat(0xa55732,.68),cera:mat(0xffedc4,.61),smalto:mat(0x1b5245,.24,.25),
 luce:mat(0xffe6aa,.23,0,{emissive:0xffb450,emissiveIntensity:2.4})
 }
}
// Tovaglia con pieghe radiali e orlo ondulato
function tovaglia(){
 return geo('tovaglia',()=>{
 const pos=[],uv=[],idx=[],N=80;
 const anelli=[[0,0],[.24,0],[.445,0],[.46,.006],[.467,.025],[.47,.11],[.477,.225],[.48,.35]];
 anelli.forEach(([r,d],j)=>{
 for(let i=0;i<=N;i++){
 const a=i*tau/N,f=d/.35,k=Math.sqrt(f);
 const q=r+k*(.025*Math.sin(16*a)+.009*Math.sin(23*a+.7));
 const y=.775-d+f*.005*Math.cos(8*a);
 pos.push(q*Math.cos(a),y,q*Math.sin(a));
 const u=r+d;uv.push(.5+u*Math.cos(a)*2,.5+u*Math.sin(a)*2);
 if(i&&j){const b=j*(N+1)+i;idx.push(b-N-2,b-1,b,b-N-2,b,b-N-1)}
 }
 });
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g
 })
}
export function tavolo(P,M){
 P(M.scuro,C(.455,.455,.035,32),0,.752,0);
 P(M.legno,lat([[.29,0],[.29,.025],[.24,.05],[.13,.072],[.1,.12],[.08,.14],[.105,.18],[.075,.23],[.052,.48],[.08,.52],[.09,.56],[.065,.6],[.14,.69],[.24,.73]],16),0,0,0);
 P(M.tela,tovaglia(),0,0,0);
 for(let i=0;i<2;i++){
 const x=.09+i*.079,z=-.23;
 P(M.vetro,lat([[0,0],[.032,0],[.034,.095],[.015,.123],[.012,.17],[.016,.175]],12),x,.776,z);
 P(i?M.aceto:M.olio,C(.03,.03,.088),x,.823,z);
 P(M.chiaro,C(.012,.009,.023,8),x,.953,z);
 P(M.acciaio,C(.004,.006,.029,7),x,.977,z,0,0,-.24)
 }
 const x=-.105,z=-.22;
 P(M.bott,lat([[0,0],[.053,0],[.07,.05],[.064,.108],[.023,.166],[.017,.244],[.022,.25]],14),x,.776,z);
 P(M.paglia,lat([[.05,0],[.064,.012],[.074,.055],[.07,.09],[.06,.116]],16),x,.776,z);
 for(const y of [.79,.878])P(M.sacco,R(.065,.004,16),x,y,z,0,pi/2);
 P(M.cera,C(.012,.016,.125),x,1.08,z);
 for(let i=0;i<5;i++){
 const a=i*2.4;P(M.cera,S(.005,.017+i*.004,.005,6,4),x+.016*Math.cos(a),1.025,z+.016*Math.sin(a))
 }
 P(M.nero,C(.0015,.0015,.014,5),x,1.147,z);
 P(M.luce,S(.006,.016,.006),x,1.164,z);
 P(M.scuro,B(.145,.012,.062),0,.782,-.354);
 for(const s of [-1,1])P(M.acciaio,B(.126,.066,.003),0,.818,-.354+s*.025);
 for(let i=0;i<5;i++)P(M.carta,B(.105,.105,.006),0,.837,-.37+i*.008,0,0,(i-2)*.07)
}
export function sedia(P,M){
 const g=lat([[.017,0],[.021,.025],[.014,.06],[.014,.2],[.022,.24],[.018,.27],[.018,.36],[.024,.39],[.024,.447]],9);
 for(const x of [-.182,.182]){
 for(const z of [-.18,.18])P(M.legno,g,x,0,z);
 trave(P,M.legno,[x,.445,-.18],[x,.925,-.247],.022,10);
 P(M.legno,S(.026,.031,.026),x,.927,-.247);
 for(const y of [.16,.36])P(M.legno,C(.012,.012,.36,8),x,y,0,0,pi/2);
 P(M.legno,B(.037,.045,.41),x,.435,0)
 }
 for(const s of [-1,1]){
 P(M.legno,B(.37,.045,.038),0,.435,s*.185);
 P(M.legno,C(.012,.012,.36,8),0,.21,s*.18,0,0,pi/2)
 }
 P(M.paglia,geo('seduta',()=>rb(.363,.037,.365,.012)),0,.451,0);
 for(let i=0;i<4;i++){
 const a=i*pi/2;
 P(M.paglia,B(.325,.008,.021),Math.sin(a)*.161,.468,Math.cos(a)*.161,a)
 }
 for(let i=0;i<3;i++){
 const y=.622+i*.119;
 for(let j=-2;j<=2;j++){
 const x=j*.071;
 P(M.legno,B(.074,i===2?.077:.052,.019),x,y,-.18-(y-.445)*.14-.022+j*j*.005,-j*.14,-.138)
 }
 }
}
// Vaschette e ingredienti
function vasca(P,M,x,z,k,r){
 const y=1.145;
 P(M.acciaio,B(.478,.027,.245),x,y,z);
 P([M.rosso,M.bianco,M.verde,M.nero,M.fungo,M.salame,M.giallo,M.carciofo][k],B(.45,.012,.221),x,y+.016,z);
 for(const s of [-1,1]){
 P(M.acciaio,B(.48,.025,.009),x,y+.02,z+s*.119);
 P(M.acciaio,B(.009,.025,.24),x+s*.235,y+.02,z)
 }
 for(let i=0;i<10;i++){
 const a=x+(i%5-2)*.084+(r()-.5)*.021,b=z+(i<5?-.05:.05)+(r()-.5)*.025,h=y+.031+r()*.009,t=r()*pi;
 if(k===0)P(M.rosso,S(.042,.018,.034,6,4),a,h,b,t);
 if(k===1)P(M.bianco,B(.043,.034,.04),a,h,b,t,.15);
 if(k===2)P(M.verde,S(.022,.006,.048,6,3),a,h,b,t,.25);
 if(k===3)P(M.nero,S(.022,.019,.027,6,4),a,h,b,t);
 if(k===4){
 P(M.fungo,S(.031,.017,.027,6,3),a,h+.009,b,t);
 P(M.carta,C(.011,.013,.022,5),a,h-.004,b)
 }
 if(k===5)P(M.salame,C(.041,.041,.009,9),a,h,b,t,.17);
 if(k===6)P(i%2?M.giallo:M.rosso,B(.019,.017,.079),a,h,b,t,.12);
 if(k===7)P(M.carciofo,C(.033,.014,.042,6),a,h,b,t,.43)
 }
}
export function bancone(P,M){
 P(M.scuro,B(4.92,1.065,.69),0,.5325,0);
 P(M.marmo,geo('piano',()=>tiled(5,.065,.75,[1.25,1.25])),0,1.0975,0);
 P(M.carta,B(4.9,.984,.014),0,.55,.348);
 const tile=B(.193,.193,.018);
 for(let i=0;i<25;i++)for(let j=0;j<5;j++)P(M.mai,tile,(i-12)*.196,.158+j*.196,.357);
 for(const y of [.042,1.045])P(M.scuro,B(4.98,.061,.045),0,y,.354);
 const r=dice(276);
 for(let i=0;i<8;i++)vasca(P,M,.39+i%4*.55,i<4?-.154:.128,i,r);
 // Vetro curvato verso il pizzaiolo
 const guard=geo('guard',()=>{
 const g=new T.CylinderGeometry(.31,.31,2.38,14,1,true,0,pi/2);
 return g.rotateZ(pi/2).rotateX(pi/2)
 });
 P(M.vetro,B(2.38,.22,.008),1.25,1.24,.334);
 const curva=geo('curva',()=>{
 const p=[],id=[];
 for(let i=0;i<=14;i++){
 const a=i*pi/28;
 for(const x of [-1.19,1.19])p.push(x,.31*Math.sin(a),.31*Math.cos(a));
 const j=2*i;if(i)id.push(j-2,j-1,j,j,j-1,j+1)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(id);g.computeVertexNormals();return g
 });
 P(M.vetro,curva,1.25,1.35,.024);
 for(const x of [.06,2.44]){
 P(M.acciaio,C(.012,.012,.22,8),x,1.24,.334);
 for(let i=0;i<7;i++){
 const a=i*pi/14,b=a+pi/14;
 trave(P,M.acciaio,[x,1.35+.31*Math.sin(a),.024+.31*Math.cos(a)],[x,1.35+.31*Math.sin(b),.024+.31*Math.cos(b)],.009,6)
 }
 }
 P(M.acciaio,C(.009,.009,2.38,8),1.25,1.66,.024,0,0,pi/2);
 P(M.farina,geo('farina',()=>pl(1.7,.7)),-1.47,1.132,0,0,-pi/2);
 for(let i=0;i<5;i++)P(M.pasta,S(.105,.065,.099,10,5),-2.16+i*.272,1.174,-.135+r()*.09,r());
 P(M.chiaro,C(.041,.041,.47,14),-1.7,1.174,.166,0,0,pi/2);
 for(const s of [-1,1])P(M.legno,C(.016,.016,.12,8),-1.7+s*.28,1.174,.166,0,0,pi/2);
 P(M.chiaro,geo('pala',()=>rb(.395,.018,.358,.008)),-.41,1.142,-.065);
 P(M.chiaro,B(.67,.022,.043),-.895,1.145,-.065);
}
function vino(P,M,x,y,z,rx=0){
 const g=lat([[.034,0],[.036,.016],[.036,.195],[.018,.228],[.013,.24],[.013,.304],[.016,.31]],8);
 P(M.bott,g,x,y,z,0,rx);
 for(const [m,d,a,h] of [[M.carta,.115,.0365,.082],[M.rosso,.292,.014,.036]])
 P(m,C(a,a,h,8),x,y+d*Math.cos(rx),z+d*Math.sin(rx),0,rx)
}
export function scansia(P,M){
 P(M.scuro,B(2.6,2.2,.026),0,1.1,-.147);
 for(const x of [-1.277,0,1.277])P(M.scuro,B(.045,2.2,.32),x,1.1,0);
 for(let i=0;i<6;i++)P(M.scuro,B(2.6,.04,.32),0,.02+i*.432,0);
 for(let i=0;i<8;i++)vino(P,M,-1.13+i*.143,1.768,-.018);
 for(let i=0;i<7;i++)vino(P,M,-1.13+i*.165,1.373,-.146,pi/2);
 for(let i=0;i<6;i++){
 const x=.158+i*.191;
 P(M.rosso,C(.076,.076,.202,12),x,1.44,.015);
 for(const y of [1.341,1.54])P(M.acciaio,C(.078,.078,.009,12),x,y,.015);
 P(M.carta,C(.077,.077,.082,12),x,1.448,.015);
 P(M.rosso,S(.039,.032,.006),x,1.446,.093)
 }
 for(let i=0;i<6;i++){
 const x=(i%3)*.382+.227,y=.04+Math.floor(i/3)*.432;
 P(M.sacco,lat([[.105,0],[.141,.053],[.147,.22],[.111,.29],[.047,.33],[.069,.369]],10),x,y,0);
 P(M.scuro,C(.052,.052,.014,10),x,y+.33,0)
 }
 for(let i=0;i<3;i++){
 const x=-1.05+i*.395;
 P(M.rame,C(.143,.126,.082,16),x,.998,-.023,0,pi/2);
 P(M.ferro,B(.025,.185,.021),x,1.206,-.039);
 P(M.ottone,R(.023,.005),x,1.292,-.039);
 P(M.rame,C(.14,.113,.143,14),x,.548,0);
 P(M.ferro,B(.16,.019,.03),x+.128,.601,0)
 }
 for(let i=0;i<4;i++)vino(P,M,.18+i*.28,1.768,.012)
}
export function salumi(P,M){
 for(const x of [-.73,.73])P(M.ferro,C(.009,.009,.205,7),x,-.102,0);
 P(M.ferro,C(.018,.018,1.6,10),0,-.202,0,0,0,pi/2);
 for(let i=0;i<2;i++){
 const x=-.675+i*.297;
 P(M.sacco,C(.008,.008,.202,6),x,-.306,0);
 P(M.cotenna,lat([[.02,0],[.103,.045],[.132,.173],[.105,.31],[.045,.459],[.032,.57]],12),x,-1.015,0,0,0,i?.08:-.08);
 P(M.sacco,C(.043,.043,.039,8),x,-.462,0);
 P(M.pasta,S(.035,.06,.035),x,-.408,0)
 }
 for(let i=0;i<4;i++){
 const x=-.145+i*.18,y=-.81-(i%2)*.16;
 P(M.sacco,C(.005,.005,-y-.48,6),x,(y+.08)/2,0);
 P(M.pasta,lat([[.008,0],[.063,.026],[.08,.098],[.058,.175],[.029,.211],[.046,.249],[.028,.278],[0,.285]],10),x,y,0);
 P(M.sacco,R(.034,.005),x,y+.213,0,0,pi/2);
 for(const s of [-1,1])trave(P,M.sacco,[x,y,.005],[x+s*.075,y+.102,.018],.003,5)
 }
 for(let j=0;j<2;j++){
 const x=.555+j*.166;
 P(M.sacco,C(.009,.009,.722,6),x,-.56,0);
 for(let i=0;i<12;i++){
 const a=i*2.37,b=x+Math.sin(a)*.042,y=-.384-i*.049,z=Math.cos(a)*.045;
 if(j)P(M.rosso,C(.018,.002,.123,6),b,y,z,a,.37,.31);
 else{
 P(M.carta,S(.037,.043,.036,7,4),b,y,z);
 P(M.sacco,C(.008,.015,.029,6),b,y+.04,z)
 }
 }
 }
}
export function lampada(P,M){
 P(M.ferro,C(.064,.046,.039),0,-.02,0);
 P(M.nero,C(.004,.004,.954,8),0,-.508,0);
 P(M.ottone,C(.031,.041,.089),0,-1.026,0);
 P(M.smalto,lat([[.242,0],[.244,.012],[.219,.026],[.144,.065],[.081,.127],[.057,.162],[.038,.171]],28),0,-1.215,0);
 P(M.bianco,lat([[.04,.159],[.078,.119],[.143,.058],[.217,.019],[.24,.002]],28),0,-1.215,0);
 P(M.ottone,R(.242,.005,28),0,-1.215,0,0,pi/2);
 P(M.bianco,C(.028,.026,.097),0,-1.159,0);
 P(M.luce,S(.057,.071,.057,14,8),0,-1.229,0)
}
export function credenza(P,M){
 P(M.scuro,B(1.65,.776,.47),0,.461,0);
 for(const x of [-.752,.752])for(const z of [-.184,.184])P(M.scuro,C(.047,.036,.11,8),x,.055,z);
 for(const y of [.83,2.071])P(M.legno,B(1.7,.058,.5),0,y,0);
 P(M.scuro,B(1.63,1.2,.026),0,1.45,-.222);
 for(const x of [-.791,0,.791])P(M.scuro,B(.048,1.19,.44),x,1.45,0);
 for(const y of [1.233,1.626])P(M.legno,B(1.58,.026,.416),0,y,-.012);
 for(const s of [-1,1]){
 const x=s*.397;
 P(M.legno,B(.762,.656,.036),x,.455,.228);
 P(M.scuro,B(.655,.543,.018),x,.455,.246);
 P(M.legno,B(.622,.51,.015),x,.455,.256);
 P(M.vetro,B(.701,1.105,.007),x,1.454,.211);
 for(const dx of [-.367,.367])P(M.legno,B(.033,1.168,.034),x+dx,1.452,.216);
 for(const y of [.889,2.016])P(M.legno,B(.754,.041,.034),x,y,.216);
 for(const y of [.485,1.404])P(M.ottone,S(.022,.022,.021),s*.09,y,.269);
 for(let i=0;i<3;i++){
 const a=x+(i-1)*.221;
 P(M.bianco,C(.105,.079,.023,18),a,1.776,-.125,0,pi/2);
 P(M.blu,R(.09,.004,18),a,1.776,-.111);
 for(let j=0;j<5;j++)P(M.bianco,C(.102,.078,.018,14),a,.87+j*.02,.032);
 }
 for(let i=0;i<4;i++){
 const a=x+(i-1.5)*.157;
 P(M.vetro,lat([[0,0],[.044,0],[.044,.006],[.006,.012],[.005,.102],[.038,.126],[.052,.178],[.043,.239]],10),a,1.249,.03);
 P(M.bianco,R(.043,.0018,12),a,1.488,.03,0,pi/2)
 }
 }
}
