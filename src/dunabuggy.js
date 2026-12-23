import * as T from 'three';
import {rb,bx,cy,pl,tex,std,tiled,dice} from './cantiere.js';

export const LUCI=[];

// Prepara vernice, metalli, gomma e tessuti della vettura.
export function materiali(){
 const trama=tex(256,256,(c,w,h)=>{
  const R=dice(492);
  c.fillStyle='#ffda13';c.fillRect(0,0,w,h);
  for(let i=0;i<256;i++){
   c.fillStyle=`rgba(110,65,0,${R()*.12})`;c.fillRect(i,0,1,h);
   c.fillStyle=`rgba(255,255,225,${R()*.19})`;c.fillRect(0,i,w,1);
  }
 },true);
 trama.repeat.set(5,6);
 const pelle=tex(256,256,(c,w,h)=>{
  const R=dice(855);
  c.fillStyle='#202124';c.fillRect(0,0,w,h);
  for(let i=0;i<18000;i++){
   c.fillStyle=R()<.5?'#292a2c':'#17181a';
   c.fillRect(R()*w,R()*h,1.4,1);
  }
 },true);
 pelle.repeat.set(3,3);
 const batt=tex(512,1024,(c,w,h)=>{
  c.fillStyle='#303033';c.fillRect(0,0,w,h);
  for(let x of [90,198,314,422]){
   c.strokeStyle='#111214';c.lineWidth=12;c.beginPath();
   for(let j=0;j<=64;j++)c.lineTo(x+(j%2?7:-7),j*16);
   c.stroke();
  }
  for(let j=0;j<32;j++)for(let k=0;k<5;k++){
   let x=[0,90,198,314,422,512],y=j*32+(k%2)*13;
   c.strokeStyle='#111214';c.lineWidth=5;c.beginPath();
   c.moveTo(x[k],y);c.lineTo(x[k+1],y+(k<2?17:-17));c.stroke();
   c.strokeStyle='#454548';c.lineWidth=1.5;c.stroke();
  }
 },true);
 const righe=tex(128,128,(c,w,h)=>{
  c.fillStyle='#e7e9e3';c.fillRect(0,0,w,h);
  for(let i=0;i<w;i+=5){
   c.fillStyle='#9da7a9';c.fillRect(i,0,1,h);
   c.fillStyle='#ffffff';c.fillRect(i+1,0,1,h);
  }
  for(let i=0;i<h;i+=16){
   c.fillStyle='#b7c1c3';c.fillRect(0,i,w,1);
  }
 },true);
 return {
  rosso:new T.MeshPhysicalMaterial({color:0xc5190e,roughness:.22,metalness:.08,clearcoat:1,clearcoatRoughness:.09,side:T.DoubleSide}),
  cromo:std(0xe4e7e9,.13,1),
  lega:std(0xc0c5c8,.24,.92),
  ferro:std(0x45484b,.47,.77),
  motore:std(0x94948e,.47,.84),
  nero:std(0x151619,.38,.35),
  fondo:std(0x222326,.76,.17),
  gomma:std(0x232326,.86,.01),
  batt:std(0xffffff,.85,0,{map:batt,bumpMap:batt,bumpScale:.0018}),
  pelle:std(0xffffff,.56,.02,{map:pelle,bumpMap:pelle,bumpScale:.0008}),
  filo:std(0xa6a39a,.76,0),
  tela:std(0xffffff,.85,0,{map:trama,bumpMap:trama,bumpScale:.001,side:T.DoubleSide}),
  bordo:std(0xe5ae09,.78,0),
  vetro:new T.MeshPhysicalMaterial({color:0xc6e0e4,roughness:.055,metalness:0,transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide}),
  lente:new T.MeshPhysicalMaterial({color:0xffffff,map:righe,bumpMap:righe,bumpScale:.0014,roughness:.13,transparent:true,opacity:.43,depthWrite:false,side:T.DoubleSide}),
  ambra:new T.MeshPhysicalMaterial({color:0xff8508,roughness:.22,clearcoat:.9}),
  rubino:new T.MeshPhysicalMaterial({color:0xbd100b,roughness:.2,clearcoat:1}),
  avorio:std(0xeee9d5,.38,.12),
  quadrante:std(0x101215,.32,.1),
  riflesso:std(0xf1f1ed,.12,.92,{side:T.DoubleSide})
 };
}

// Costruisce la buggy con il muso rivolto verso il semiasse positivo Z.
export function dunabuggy(P,M){
 const pi=Math.PI,tau=2*pi,H=pi/2,V=(x,y,z)=>new T.Vector3(x,y,z);
 const cache=new Map();
 // Conserva una sola geometria per ogni misura ripetuta.
 function G(k,f){if(!cache.has(k))cache.set(k,f());return cache.get(k)}
 // Modella un elemento rettangolare con spigoli raccordati.
 function B(m,x,y,z,w,h,d,r=0,a=0,b=0,c=0){
  P(m,G('b'+[w,h,d,r],()=>r?rb(w,h,d,r):bx(w,h,d)),x,y,z,a,b,c);
 }
 // Dispone un cilindro lungo il suo asse locale.
 function C(m,x,y,z,r,h,n=12,a=0,b=0,c=0,q=r){
  P(m,G('c'+[r,q,h,n],()=>cy(r,q,h,n)),x,y,z,a,b,c);
 }
 // Crea un anello a sezione circolare.
 function O(m,x,y,z,r,s,n=24,a=0,b=0,c=0){
  P(m,G('o'+[r,s,n],()=>new T.TorusGeometry(r,s,5,n)),x,y,z,a,b,c);
 }
 // Raccorda i punti di un tubo mediante una curva morbida.
 function tubo(m,p,r,n=10,k=6){
  const [x,y,z]=p[0],v=p.map(t=>V(t[0]-x,t[1]-y,t[2]-z));
  const key='t'+[r,n,k,...v.flatMap(t=>t.toArray().map(a=>a.toFixed(5)))];
  P(m,G(key,()=>new T.TubeGeometry(new T.CatmullRomCurve3(v),n,r,k,false)),x,y,z);
 }
 // Collega due estremi con una barra rettilinea.
 function asta(m,a,b,r,n=7){
  const u=V(...a),v=V(...b),d=v.clone().sub(u),l=d.length();
  const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),'YXZ');
  C(m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,l,n,e.y,e.x,e.z);
 }
 // Genera una superficie indicizzata con normali continue e coordinate metriche.
 function rete(rows,flip=false,uv=null){
  let p=[],u=[],ix=[],w=rows[0].length,h=rows.length;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const a=j*w+i;
   p.push(...rows[j][i]);u.push(...(uv?uv(i,j):[i/(w-1),j/(h-1)]));
   if(i&&j){
    const l=a-w-1,b=a-w,c=a-1;
    if(flip)ix.push(l,b,c,b,a,c);else ix.push(l,c,b,b,c,a);
   }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  g.setIndex(ix);g.computeVertexNormals();return g;
 }
 // Torna un profilo attorno all'asse Z con la faccia esterna orientata radialmente.
 function tornio(profile,n=24){
  const rows=[];
  for(let j=0;j<=n;j++){
   let a=j*tau/n;
   rows.push(profile.map(([r,z])=>[r*Math.cos(a),r*Math.sin(a),z]));
  }
  const g=rete(rows);
  const N=g.attributes.normal,w=profile.length;
  for(let i=0;i<w;i++){
   let v=V().fromBufferAttribute(N,i).add(V().fromBufferAttribute(N,n*w+i)).normalize();
   N.setXYZ(i,v.x,v.y,v.z);N.setXYZ(n*w+i,v.x,v.y,v.z);
  }
  return g;
 }
 const A=M.rosso,K=M.nero,F=M.ferro,L=M.lega,U=M.cromo,R=M.gomma;
 B(M.fondo,0,.225,-.035,1.1,.105,2.52,.04);
 B(K,0,.282,-.045,1.04,.035,1.53,.014);
 B(F,0,.305,-.04,.165,.145,1.61,.045);
 for(let z of [-1.045,1.055]){
  C(F,0,.294,z,.045,1.49,10,0,0,H);
  for(let s of [-1,1]){
   asta(K,[s*.34,.25,z-.15],[s*.69,.315,z],.028);
   asta(F,[s*.35,.27,z+.14],[s*.69,.315,z],.023);
  }
 }
 const sections=[
  [-1.53,.45,.69,.66,.49,.665],
  [-1.49,.50,.75,.73,.60,.716],
  [-1.42,.545,.80,.795,.67,.76],
  [-1.32,.56,.825,.85,.77,.788],
  [-1.18,.56,.835,.894,.812,.818],
  [-1.045,.56,.84,.908,.819,.825],
  [-.91,.56,.825,.894,.805,.811],
  [-.78,.56,.79,.853,.74,.773],
  [-.665,.56,.755,.785,.618,.735],
  [-.59,.56,.72,.72,.46,.70],
  [-.49,.56,.65,.647,.32,.63],
  [-.355,.56,.535,.555,.267,.52],
  [-.18,.56,.46,.49,.245,.45],
  [.025,.56,.444,.477,.239,.435],
  [.19,.56,.473,.505,.245,.46],
  [.32,.56,.55,.582,.266,.535],
  [.435,.56,.675,.69,.31,.66],
  [.53,.56,.765,.775,.375,.748],
  [.615,.56,.79,.802,.482,.776],
  [.71,.56,.792,.817,.605,.783],
  [.835,.56,.784,.833,.686,.79],
  [.96,.56,.77,.843,.735,.783],
  [1.055,.56,.744,.838,.742,.766],
  [1.18,.56,.706,.812,.703,.731],
  [1.30,.55,.668,.77,.61,.697],
  [1.405,.53,.626,.714,.46,.651],
  [1.49,.49,.592,.657,.365,.617],
  [1.55,.44,.55,.603,.32,.578],
  [1.59,.385,.503,.551,.308,.53],
  [1.605,.34,.452,.49,.303,.476]
 ];
 const first=9,last=17;
 // Calcola le sezioni della scocca e il risvolto interno dei passaruota.
 function sezione(j,s){
  let [z,x,y,h,b]=sections[j];
  let w=.697+.179*Math.exp(-((z+1.045)**2)/.24)+.145*Math.exp(-((z-1.055)**2)/.23);
  if(z< -1.32)w-=(-1.32-z)*.62;
  if(z>1.3)w-=(z-1.3)*.65;
  const d=w-x;
  return [[x,y],[x+d*.23,y+(h-y)*.51+.009],[x+d*.51,h-.004],[x+d*.72,h],[x+d*.89,h-.014],[w-.009,h-.043],[w,h-.067],[w-.004,b+.028],[w-.018,b],[w-.045,b-.007],[w-.061,b+.007]].map(([a,b])=>[s*a,b,z]);
 }
 for(let s of [-1,1]){
  const rows=sections.map((_,j)=>sezione(j,s));
  P(A,rete(rows,s<0),0,0,0);
  const inner=rows.slice(first,last+1).map((row,i)=>{
   let [x,y,z]=row[0];
   return [[x,y,z],[x-s*.018,y-.008,z],[x-s*.032,y-.029,z],[x-s*.038,.31,z],[x-s*.075,.269,z]];
  });
  P(A,rete(inner,s>0),0,0,0);
  const lip=rows.slice(first,last+1).map(r=>r[0]);
  tubo(A,lip,.013,16,6);
 }
 // Ferma il cofano e il ponte posteriore sui bordi comuni della vasca.
 function ponte(a,b,front){
  const rows=sections.slice(a,b+1).map(([z,x,y,h,l,t])=>{
   const row=[];
   for(let i=-8;i<=8;i++){
    let f=i/8,k=1-f*f;
    let bulge=front?.046*Math.exp(-((z-1.01)**2)/.145)*Math.exp(-f*f*8)*k:0;
    row.push([x*f,y+(t-y)*k+bulge,z]);
   }
   return row;
  });
  P(A,rete(rows),0,0,0);
  const edge=rows[front?0:rows.length-1];
  P(A,rete([edge,edge.map(([x,y,z])=>[x,y-.035,z+(front?.012:-.012)]),edge.map(([x,y,z])=>[x,.268,z+(front?.02:-.02)])],!front),0,0,0);
  const j=front?b:a,end=rows[front?rows.length-1:0];
  const arc=[...sezione(j,-1).slice(1).reverse(),...end,...sezione(j,1).slice(1)];
  const zz=sections[j][0];
  const face=[arc,arc.map(([x,y,z])=>[x*.99,y*.75+.073,z+(front?.018:-.018)]),arc.map(([x,y])=>[x*.955,.302+.013*Math.abs(x),zz+(front?.012:-.012)])];
  P(A,rete(face,!front),0,0,0);
 }
 ponte(0,first,false);ponte(last,sections.length-1,true);
 for(let s of [-1,1]){
  tubo(U,[[s*.775,.36,1.46],[s*.74,.33,1.59],[s*.57,.325,1.686],[s*.27,.325,1.71],[0,.325,1.71]],.027,12,8);
  tubo(U,[[s*.76,.37,-1.41],[s*.76,.33,-1.57],[s*.61,.295,-1.695],[s*.32,.283,-1.724],[0,.283,-1.724]],.026,12,8);
  for(let z of [-1,1])asta(F,[s*.35,.272,z*1.22],[s*.35,.325,z*1.67],.018);
 }
 const rim=tornio([[.126,-.061],[.175,-.061],[.19,-.045],[.194,.058],[.19,.079],[.178,.088],[.166,.084],[.163,.066],[.171,.051],[.171,-.039],[.126,-.042]],24);
 const spoke=(()=>{let g=new T.Shape();g.moveTo(-.027,.028);g.lineTo(-.019,.10);g.lineTo(-.032,.164);g.lineTo(.032,.164);g.lineTo(.019,.10);g.lineTo(.027,.028);g.closePath();return new T.ExtrudeGeometry(g,{depth:.021,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.004,bevelThickness:.004})})();
 for(let rear of [false,true]){
  const r=rear?.36:.31,w=rear?.28:.19,z=rear?-1.045:1.055,x=rear?.716:.728,d=w/2;
  const side=tornio([[.186,-d*.79],[.206,-d*.97],[r-.062,-d],[r-.032,-d*.98],[r-.012,-d*.86],[r-.005,-d*.73]],28);
  const tread=tornio([[r-.005,-d*.73],[r,-d*.51],[r,d*.51],[r-.005,d*.73]],32);
  for(let s of [-1,1]){
   let X=s*x,ax=s*H;
   P(M.batt,tread,X,r,z,ax);
   for(let f of [-1,1])P(R,side,X,r,z,f*H);
   let X0=X+s*(d-.085);
   P(L,rim,X0,r,z,ax);
   C(F,X+s*(d-.083),r,z,.156,.025,20,0,0,H);
   O(R,X+s*d*.986,r,z,r-.05,.003,28,H);
   O(R,X+s*d*.983,r,z,.214,.003,28,H);
   O(U,X+s*(d+.001),r,z,.178,.006,24,H);
   for(let i=0;i<5;i++){
    const a=i*tau/5;
    P(L,spoke,X+s*(d-.04),r,z,ax,0,a);
    let y=r+.042*Math.cos(a),Z=z+s*.042*Math.sin(a);
    C(U,X+s*(d+.001),y,Z,.011,.021,6,0,0,H);
   }
   C(L,X+s*(d-.018),r,z,.059,.044,16,0,0,H);
   C(U,X+s*(d+.009),r,z,.029,.015,16,0,0,H);
   C(K,X+s*(d+.017),r,z,.019,.003,12,0,0,H);
  }
 }
 const bowl=tornio([[.003,-.052],[.023,-.05],[.049,-.039],[.073,-.018],[.084,.001]],20);
 const glass=tornio([[.085,0],[.078,.009],[.055,.016],[.028,.02],[.001,.021]],20);
 for(let s of [-1,1]){
  let x=s*.651;
  C(A,x,.824,1.356,.099,.151,20,0,H,0,.083);
  C(K,x,.824,1.436,.096,.018,20,0,H);
  P(M.riflesso,bowl,x,.824,1.458);
  C(M.avorio,x,.824,1.435,.015,.029,10,0,H);
  O(U,x,.824,1.458,.089,.009,24);
  P(M.lente,glass,x,.824,1.459);
  C(U,s*.712,.595,1.478,.041,.045,14,0,H);
  C(M.ambra,s*.712,.595,1.509,.035,.025,14,0,H,0,.039);
  C(K,s*.588,.569,-1.534,.071,.036,16,0,H);
  O(U,s*.588,.569,-1.558,.062,.007,18);
  C(M.rubino,s*.588,.569,-1.563,.056,.027,18,0,H);
  O(M.rubino,s*.588,.569,-1.58,.043,.003,16);
 }
 const rake=.115;
 B(M.vetro,0,1.048,.493,1.183,.502,.006,0,0,-rake);
 for(let s of [-1,1]){
  asta(U,[s*.604,.782,.524],[s*.604,1.311,.463],.018,10);
  asta(K,[s*.584,.801,.52],[s*.584,1.293,.464],.006);
 }
 for(let [y,z] of [[.792,.523],[1.305,.464]]){
  asta(U,[-.617,y,z],[.617,y,z],.017,10);
  asta(K,[-.586,y+(y<1?.017:-.017),z],[.586,y+(y<1?.017:-.017),z],.006);
 }
 C(K,-.25,.827,.535,.018,.019,10,0,H);
 asta(K,[-.25,.827,.544],[.014,1.047,.521],.006);
 asta(R,[-.167,.978,.528],[.195,1.116,.513],.009);
 B(K,0,.715,.414,1.022,.182,.145,.035);
 B(M.pelle,0,.804,.421,1.045,.041,.169,.018);
 for(let [x,r] of [[-.261,.064],[-.103,.043]]){
  C(U,x,.728,.332,r,.022,18,0,H);
  C(M.quadrante,x,.728,.317,r*.89,.009,18,0,H);
  O(U,x,.728,.311,r*.92,.003,18);
  for(let i=0;i<11;i++){
   const a=-2.3+i*.46;
   B(M.avorio,x+Math.sin(a)*r*.72,.728+Math.cos(a)*r*.72,.31,.0025,r*.14,.002,0,0,0,-a);
  }
  asta(A,[x,.728,.306],[x-r*.45,.728+r*.39,.306],.002,5);
  C(L,x,.728,.303,.005,.006,7,0,H);
 }
 for(let x of [.03,.11,.19])C(K,x,.709,.324,.015,.036,10,0,H);
 asta(F,[-.28,.678,.355],[-.28,.749,.135],.023,10);
 const sw=G('wheel',()=>new T.TorusGeometry(.164,.011,7,32));
 P(K,sw,-.28,.749,.135,0,.32);
 for(let i=0;i<3;i++){
  const a=i*tau/3+pi;
  asta(L,[-.28,.749,.135],[-.28+.156*Math.sin(a),.749+.148*Math.cos(a),.135+.049*Math.cos(a)],.008);
 }
 C(U,-.28,.749,.135,.034,.036,14,0,H+.32);
 C(K,-.28,.755,.116,.025,.013,14,0,H+.32);
 asta(U,[0,.36,-.01],[0,.567,-.075],.009);
 C(R,0,.388,-.018,.027,.063,10,0,-.25,0,.047);
 P(K,G('knob',()=>new T.SphereGeometry(.027,10,7)),0,.572,-.077);
 for(let s of [-1,1]){
  let x=s*.277;
  B(K,x,.335,-.142,.416,.074,.498,.03);
  B(M.pelle,x,.408,-.14,.431,.114,.495,.046,0,.065);
  B(M.pelle,x,.665,-.391,.427,.537,.112,.048,0,-.185);
  B(M.pelle,x,.936,-.446,.312,.154,.106,.043,0,-.185);
  for(let q of [-1,1]){
   let a=x+q*.181;
   B(M.pelle,a,.468,-.142,.081,.108,.438,.035,0,.07);
   B(M.pelle,a,.661,-.34,.08,.438,.124,.036,0,-.185);
   tubo(M.filo,[[a,.514,.045],[a,.526,-.126],[a,.519,-.295],[a,.659,-.275],[a,.846,-.311]],.002,12,4);
   for(let i=0;i<7;i++){
    let y=.52+i*.046;
    asta(M.filo,[x+q*.126,y,-.309-(y-.52)*.186],[x+q*.126,y+.022,-.313-(y-.52)*.186],.0017,4);
   }
  }
  for(let i=-1;i<=1;i++){
   const a=x+i*.069;
   asta(K,[a,.475,.034],[a,.484,-.273],.0023,4);
   asta(K,[a,.518,-.306],[a,.857,-.369],.0023,4);
  }
  B(K,x,.987,-.447,.214,.018,.111,.008);
 }
 tubo(K,[[-.552,.29,-.561],[-.552,1.089,-.561],[-.535,1.236,-.561],[-.433,1.294,-.561],[0,1.307,-.561],[.433,1.294,-.561],[.535,1.236,-.561],[.552,1.089,-.561],[.552,.29,-.561]],.036,28,8);
 for(let s of [-1,1]){
  asta(K,[s*.545,1.133,-.56],[s*.52,.789,-1.045],.026);
  tubo(K,[[s*.594,1.301,.461],[s*.608,1.334,.062],[s*.602,1.332,-.562],[s*.58,1.281,-.822]],.014,12);
  asta(K,[s*.581,1.28,-.821],[s*.526,.792,-.99],.015);
 }
 const roof=[];
 // Tende la capote con leggere flessioni fra le traverse.
 function tetto(f,t){
  const z=.491-1.36*t,w=.633-.022*t;
  const y=1.329+.053*(1-f*f)+.035*Math.sin(pi*t)-.028*Math.sin(2*pi*t)**2-.052*t**5-.013*f**8;
  return [f*w,y,z];
 }
 for(let j=0;j<=16;j++){
  const row=[];
  for(let i=0;i<=16;i++)row.push(tetto(i/8-1,j/16));
  roof.push(row);
 }
 P(M.tela,rete(roof,true),0,0,0);
 for(let f of [-1,-.77,.77,1]){
  const pts=roof.map((_,j)=>tetto(f,j/16));
  tubo(M.bordo,pts,Math.abs(f)===1?.008:.003,18,5);
  if(Math.abs(f)===1){
   const band=pts.map(([x,y,z])=>[[x,y,z],[x+f*.004,y-.022,z],[x,y-.049,z]]);
   P(M.tela,rete(band,f>0),0,0,0);
   tubo(M.bordo,band.map(a=>a[2]),.004,16,5);
  }
 }
 for(let t of [0,.5,1]){
  const pts=Array.from({length:13},(_,i)=>tetto(i/6-1,t));
  tubo(M.bordo,pts,.004,16,5);
  tubo(K,pts.map(([x,y,z])=>[x,y-.017,z]),.012,16,6);
 }
 const flap=roof[16].map(([x,y,z])=>[[x,y,z],[x,y-.047,z-.012],[x*.985,y-.109,z-.026]]);
 P(M.tela,rete(flap),0,0,0);
 tubo(M.bordo,flap.map(r=>r[2]),.005,16);
 B(M.motore,0,.445,-1.503,.418,.263,.294,.046);
 B(F,0,.365,-1.59,.226,.139,.184,.023);
 C(K,0,.624,-1.565,.178,.138,22,0,H);
 C(M.motore,0,.624,-1.642,.139,.021,20,0,H);
 O(F,0,.624,-1.657,.115,.013,18);
 for(let i=0;i<12;i++){
  let a=i*tau/12;
  B(F,.081*Math.sin(a),.624+.081*Math.cos(a),-1.659,.013,.067,.017,0,0,0,-a);
 }
 for(let [y,r] of [[.624,.046],[.433,.064]]){
  C(L,0,y,-1.68,r,.03,16,0,H);
  C(K,0,y,-1.697,r*.63,.009,12,0,H);
  C(U,0,y,-1.706,.012,.014,6,0,H);
 }
 for(let s of [-1,1]){
  asta(R,[s*.046,.624,-1.692],[s*.064,.433,-1.692],.006);
  B(M.motore,s*.257,.472,-1.527,.19,.159,.217,.022);
  for(let j=0;j<6;j++){
   B(F,s*(.184+j*.025),.472,-1.534,.012,.181,.235,.004);
  }
  B(L,s*.352,.469,-1.54,.047,.142,.209,.017);
  tubo(M.motore,[[s*.294,.522,-1.545],[s*.291,.607,-1.56],[s*.254,.665,-1.56]],.029,7);
  C(M.motore,s*.254,.697,-1.56,.045,.089,10);
  C(F,s*.254,.75,-1.56,.065,.028,14);
  C(L,s*.254,.775,-1.56,.064,.024,14);
  C(U,s*.254,.791,-1.56,.012,.009,6);
  tubo(K,[[s*.064,.601,-1.673],[s*.159,.553,-1.679],[s*.231,.511,-1.654],[s*.318,.51,-1.648]],.005,8,5);
  for(let i=0;i<2;i++){
   const x=s*(.216+i*.103),a=.039+i*.029;
   tubo(U,[[x,.405,-1.562],[x,.346,-1.583],[s*(.258+i*.087),.31-i*.036,-1.649],[s*.17,.279-i*.033,-1.709],[s*a,.317-i*.025,-1.754],[.074+s*a*.42,.354,-1.77]],.019,12,7);
  }
 }
 tubo(U,[[.067,.35,-1.77],[.152,.375,-1.772],[.232,.417,-1.765],[.319,.462,-1.742]],.038,10,8);
 const p=V(.319,.462,-1.742),q=V(.55,.583,-1.716),v=q.clone().sub(p);
 const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),v.clone().normalize()),'YXZ');
 const m=p.clone().lerp(q,.5);
 C(U,m.x,m.y,m.z,.069,v.length(),18,e.y,e.x,e.z,.037);
 C(K,q.x,q.y,q.z,.061,.004,18,e.y,e.x,e.z);
}
