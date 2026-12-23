import * as T from "three";
import {rb,bx,cy,pl,tex,std} from "./cantiere.js";

const PI=Math.PI,H=PI/2,D=2*PI;
export const LUCI=[];

// Finiture nautiche e superfici verniciate
export function materiali(){
 const legno=(a,b,n)=>{
  const t=tex(512,512,c=>{
   c.fillStyle=a;c.fillRect(0,0,512,512);
   for(let i=0;i<n;i++){
    let y=i*512/n;
    c.fillStyle=b;c.fillRect(0,y,512,2);
    for(let j=0;j<12;j++){
     c.fillStyle=`rgba(55,24,8,${.025+Math.random()*.06})`;
     c.fillRect(Math.random()*512,y+Math.random()*512/n,20+Math.random()*220,.8);
    }
   }
  });
  t.wrapS=t.wrapT=T.RepeatWrapping;
  return t;
 };
 const insegna=tex(1024,256,c=>{
  c.fillStyle="#123f57";c.fillRect(0,0,1024,256);
  c.strokeStyle="#f1ca79";c.lineWidth=7;c.strokeRect(13,13,998,230);
  c.fillStyle="#fff6de";c.font="bold 103px Georgia";
  c.textAlign="center";c.textBaseline="middle";
  c.fillText("GITE IN BARCA",512,133,950);
 });
 const rete=tex(128,128,c=>{
  c.clearRect(0,0,128,128);
  c.strokeStyle="#647c68";c.lineWidth=4;
  for(let i=-128;i<=256;i+=32){
   c.beginPath();c.moveTo(i,0);c.lineTo(i+128,128);c.stroke();
   c.beginPath();c.moveTo(i,0);c.lineTo(i-128,128);c.stroke();
  }
 });
 rete.wrapS=rete.wrapT=T.RepeatWrapping;rete.repeat.set(3,2);
 return {
  bianco:std(0xf5f2e8,.32,.06),
  panna:std(0xe9dfc6,.52,.02),
  blu:std(0x153950,.32,.12),
  azzurro:std(0x397e91,.42,.08),
  rosso:std(0xb7382d,.4,.06),
  arancio:std(0xf37324,.5,.02),
  verde:std(0x47776b,.55,.03),
  nero:std(0x172125,.48,.12),
  gomma:std(0x343b3c,.8,.01),
  tubolare:std(0xd8d8cf,.65,.02),
  inox:std(0xbcc9cc,.23,.85),
  ferro:std(0x52636a,.48,.68),
  ottone:std(0xca9e51,.29,.72),
  vetro:std(0x193b49,.13,.38,{side:T.DoubleSide}),
  cristallo:std(0x7ba9b5,.13,.15,{transparent:true,opacity:.48,side:T.DoubleSide,depthWrite:false}),
  mogano:std(0xffffff,.25,.08,{map:legno("#914528","#552414",12),side:T.DoubleSide}),
  teak:std(0xffffff,.58,.02,{map:legno("#c99e6d","#825e40",16),side:T.DoubleSide}),
  tavole:std(0xffffff,.78,.01,{map:legno("#a58a69","#68513c",10)}),
  tela:std(0xf2eedc,.88,0,{side:T.DoubleSide}),
  corda:std(0xc3b08a,.94,0),
  rete:std(0xffffff,.9,0,{map:rete,alphaTest:.32,side:T.DoubleSide}),
  retina:std(0x526b58,.96,0),
  lampada:std(0xffefd0,.28,.05,{emissive:0xffdda0,emissiveIntensity:1.6}),
  insegna:std(0xffffff,.55,0,{map:insegna}),
  giallo:std(0xe4ac36,.43,.22)
 };
}

// Primitive locali, asse longitudinale verso prua +Z
function kit(P,M){
 const b=(m,w,h,d,x,y,z,ry=0,rx=0,rz=0)=>P(M[m],bx(w,h,d),x,y,z,ry,rx,rz);
 const r=(m,w,h,d,k,x,y,z,ry=0,rx=0,rz=0)=>P(M[m],rb(w,h,d,k),x,y,z,ry,rx,rz);
 const c=(m,a,h,x,y,z,n=10,rx=0,rz=0,q=a)=>P(M[m],cy(a,q,h,n),x,y,z,0,rx,rz);
 const s=(m,a,u,v,x,y,z,n=10)=>{
  const g=new T.SphereGeometry(1,n,6);g.scale(a,u,v);
  P(M[m],g,x,y,z,0,0,0);
 };
 const asta=(m,a,A,B,n=7)=>{
  const p=new T.Vector3(...A),q=new T.Vector3(...B),v=q.clone().sub(p);
  const g=cy(a,a,v.length(),n);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));
  p.lerp(q,.5);P(M[m],g,p.x,p.y,p.z,0,0,0);
 };
 const linea=(m,a,pts,n=7)=>{
  for(let i=1;i<pts.length;i++)asta(m,a,pts[i-1],pts[i],n);
 };
 const anello=(m,R,a,x,y,z,rx=0,ry=0,n=20)=>P(M[m],new T.TorusGeometry(R,a,6,n),x,y,z,ry,rx,0);
 const faccia=(m,pts,ind)=>{
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(pts.flat(),3));
  g.setIndex(ind);g.computeVertexNormals();
  P(M[m],g,0,0,0,0,0,0);
 };
 return {b,r,c,s,asta,linea,anello,faccia};
}

// Sezioni dello scafo: posizione, semilarghezza, quota della falchetta
function scafo(P,M,L,W,h,mat="bianco",coperta="teak",tipo=0){
 const sez=tipo===1?
 [[-.5,.12,.98],[-.44,.63,.94],[-.31,.91,.94],[-.1,1,.95],[.12,.97,.98],[.31,.76,1.05],[.44,.39,1.14],[.5,.018,1.23]]:
 [[-.5,.79,.92],[-.39,.94,.94],[-.18,1,.95],[.06,1,.97],[.25,.88,1.02],[.39,.59,1.1],[.47,.26,1.18],[.5,.012,1.23]];
 const {linea}=kit(P,M);
 const st=sez.map(([z,w,y])=>[z*L,w*W/2,h*y]);
 const g=new T.BufferGeometry(),v=[],uv=[],idx=[];
 st.forEach(([z,w,y],i)=>{
  const f=i/(st.length-1);
  const ring=[[-w,y],[-w*.98,y*.38],[-w*.77,-h*.19],[0,-h*(.54-.25*f)],[w*.77,-h*.19],[w*.98,y*.38],[w,y]];
  for(let j=0;j<7;j++){
   v.push(ring[j][0],ring[j][1],z);uv.push(f*2,j/6);
   if(i&&j){
    let a=i*7+j;idx.push(a-8,a-7,a,a-8,a,a-1);
   }
  }
 });
 for(let j=1;j<6;j++){
  idx.push(0,j+1,j);
  let a=(st.length-1)*7;idx.push(a,a+j,a+j+1);
 }
 g.setAttribute("position",new T.Float32BufferAttribute(v,3));
 g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
 g.setIndex(idx);g.computeVertexNormals();
 P(M[mat],g,0,0,0,0,0,0);
 const d=new T.BufferGeometry(),p=[],u=[],f=[];
 st.forEach(([z,w,y],i)=>{
  p.push(-w,y,z,w,y,z);u.push(z/L+.5,0,z/L+.5,1);
  if(i){let a=i*2;f.push(a-2,a,a+1,a-2,a+1,a-1);}
 });
 d.setAttribute("position",new T.Float32BufferAttribute(p,3));
 d.setAttribute("uv",new T.Float32BufferAttribute(u,2));
 d.setIndex(f);d.computeVertexNormals();
 P(M[coperta],d,0,0,0,0,0,0);
 for(let e of [-1,1]){
  linea("inox",.016*W,st.map(([z,w,y])=>[e*w,y+.012,z]),6);
  linea(mat==="blu"?"panna":"blu",.012*W,st.map(([z,w,y])=>[e*w*.995,y*.65,z]),6);
 }
 return st;
}

function parapetto(P,M,st,h=.45,inizio=0){
 const {asta,linea}=kit(P,M);
 for(let e of [-1,1]){
  let punti=st.slice(inizio).map(([z,w,y])=>[e*w*.94,y+h,z]);
  for(let [x,y,z] of punti)asta("inox",.017,[x,y-h,z],[x,y,z],6);
  linea("inox",.021,punti,6);
 }
}

function sedile(P,M,x,y,z,w,d=.48){
 const {b,r}=kit(P,M);
 b("bianco",w,.28,d,x,y+.14,z);
 r("panna",w,.13,d,.055,x,y+.335,z);
 r("panna",w,.42,.15,.06,x,y+.52,z-d*.42,0,-.12);
}

function motore(P,M,x,y,z,k=1){
 const {b,r,c}=kit(P,M);
 r("nero",.46*k,.59*k,.54*k,.09*k,x,y+.27*k,z);
 b("ferro",.17*k,.73*k,.25*k,x,y-.3*k,z);
 c("inox",.085*k,.36*k,x,y-.61*k,z,8,H);
 b("inox",.34*k,.065*k,.07*k,x,y-.61*k,z-.18*k,0,0,.7);
 b("rosso",.47*k,.045*k,.33*k,x,y+.26*k,z);
}

export function motoscafo(P,M){
 const {b,r,c,asta,anello}=kit(P,M);
 scafo(P,M,8,2.52,.68,"mogano","mogano");
 b("panna",1.98,.07,3.54,0,.683,-.55);
 b("teak",1.83,.08,3.38,0,.71,-.55);
 for(let e of [-1,1]){
  b("mogano",.15,.25,3.65,e*1.01,.8,-.52);
  b("panna",.14,.11,3.48,e*.93,.93,-.53);
  asta("inox",.025,[e*1.02,.76,1.29],[e*.89,1.32,1.04]);
  asta("inox",.023,[e*.89,1.32,1.04],[e*1.03,.82,.22]);
  b("cristallo",.034,.43,.84,e*.96,1.02,.75,e*.14,-.27);
  c("inox",.046,.12,e*.81,.82,1.65);
  b("inox",.25,.038,.06,e*.81,.89,1.65);
 }
 b("cristallo",1.81,.58,.034,0,1.04,1.17,0,-.42);
 b("inox",1.85,.04,.045,0,1.32,1.04);
 b("mogano",1.82,.38,.31,0,.92,.89);
 sedile(P,M,-.47,.76,.06,.77);
 sedile(P,M,.47,.76,.06,.77);
 sedile(P,M,0,.76,-1.68,1.72,.57);
 anello("inox",.18,.022,.47,1.12,.65,.28);
 c("inox",.035,.29,.47,1.1,.79,8,H);
 r("panna",1.77,.16,.91,.07,0,.76,-2.91);
 b("teak",1.8,.09,.38,0,.36,-4.08);
 for(let e of [-1,1])c("inox",.08,.14,e*.67,.22,-4.04,10,H);
 c("inox",.024,.52,0,1.04,3.37);
 sferaLuce(P,M,0,1.32,3.37);
}

function sferaLuce(P,M,x,y,z){
 kit(P,M).s("lampada",.055,.065,.055,x,y,z,8);
}

export function gommone(P,M){
 const {b,r,c,s,linea,asta,anello}=kit(P,M);
 scafo(P,M,5.65,1.93,.36,"bianco","bianco");
 for(let e of [-1,1]){
  const pts=[[e*1.02,.43,-2.66],[e*1.04,.43,.92],[e*.89,.48,1.8],[e*.55,.53,2.43],[0,.58,2.72]];
  linea("tubolare",.29,pts,12);
  for(let [x,y,z] of pts.slice(0,-1))s("tubolare",.29,.29,.29,x,y,z);
  linea("gomma",.029,pts.map(([x,y,z])=>[x+e*.26,y,z]),6);
  for(let z of [-2,-.8,.4,1.15])b("gomma",.12,.045,.23,e*1.04,.72,z);
  linea("corda",.018,[-2,-.8,.4,1.15].map(z=>[e*1.04,.76,z]),5);
  asta("inox",.032,[e*.76,.5,-2.15],[e*.76,1.71,-2.15]);
 }
 s("tubolare",.3,.3,.3,0,.58,2.72);
 b("inox",1.55,.064,.064,0,1.71,-2.15);
 r("bianco",.72,.81,.56,.07,0,.78,.16);
 b("cristallo",.68,.37,.025,0,1.34,.32,0,-.16);
 anello("nero",.14,.019,.1,1.13,-.17,.25);
 sedile(P,M,0,.4,-.92,1.28);
 r("panna",1.28,.15,.83,.06,0,.51,1.51);
 motore(P,M,0,.38,-2.97,1.15);
 sferaLuce(P,M,0,1.8,-2.15);
}

export function vela_barca(P,M){
 const {b,r,c,asta,linea,anello}=kit(P,M);
 const st=scafo(P,M,11,3.48,.93,"bianco","teak",1);
 parapetto(P,M,st,.57);
 r("bianco",2.57,.62,4.35,.17,0,1.22,.19);
 r("bianco",2.26,.15,3.83,.065,0,1.56,.18);
 for(let e of [-1,1]){
  for(let z of [-1.17,-.28,.61,1.5])
   b("vetro",.045,.24,.68,e*1.284,1.32,z);
  b("teak",.39,.28,2.1,e*.99,1.05,-3.15);
  for(let z of [-2.46,-3.67])c("inox",.09,.16,e*1.22,1.15,z);
  asta("inox",.013,[e*1.57,1,.24],[0,14.95,.49],5);
  asta("inox",.012,[e*1.48,1,-1.65],[0,10.6,.49],5);
  asta("inox",.012,[e*1.06,1,-4.57],[0,14.95,.49],5);
  for(let z of [-1.9,-.35,1.2])anello("inox",.12,.018,e*1.69,.55,z,0,H,12);
 }
 b("vetro",1.67,.24,.046,0,1.33,2.37);
 b("mogano",.78,.53,.06,0,1.22,-2.01);
 b("teak",1.42,.09,1.98,0,.93,-3.13);
 c("inox",.075,14,0,7.95,.49,12,0,0,.116);
 for(let y of [5.6,9.7]){
  b("inox",2.72,.065,.085,0,y,.49);
  for(let e of [-1,1]){
   asta("inox",.012,[e*1.36,y,.49],[0,y+3.8,.49],5);
   asta("inox",.012,[e*1.36,y,.49],[e*1.52,1,.49],5);
  }
 }
 // Randa ammainata sul boma e fiocco avvolto
 asta("inox",.072,[0,2.48,.49],[0,2.55,-4.03]);
 asta("tela",.17,[0,2.68,.39],[0,2.75,-3.94],10);
 for(let z of [-3.6,-2.7,-1.8,-.9,0])anello("blu",.173,.017,0,2.71,z,0,0,12);
 asta("tela",.073,[0,1.19,5.31],[0,14.8,.49],8);
 asta("corda",.013,[0,2.55,-4.03],[0,14.82,.49],5);
 linea("corda",.015,[[0,2.55,-3.5],[.5,1,-3.61],[-.5,1,-3.61],[0,2.55,-3.5]],5);
 anello("inox",.35,.024,0,1.54,-3.48);
 c("inox",.055,.63,0,1.22,-3.48);
 b("blu",.53,.22,.025,.27,14.69,.49);
 sferaLuce(P,M,0,15,.49);
}

export function yacht(P,M){
 const {b,r,c,s,asta,linea,anello}=kit(P,M);
 const st=scafo(P,M,24,6.12,1.86,"bianco","teak");
 parapetto(P,M,st,.69,3);
 // Plancetta di poppa e accessi laterali
 r("bianco",5.38,.29,1.31,.12,0,.59,-12.24);
 b("teak",5.13,.052,1.14,0,.76,-12.23);
 for(let e of [-1,1]){
  for(let i=0;i<5;i++){
   b("bianco",.82,.22,.37,e*2.03,.86+i*.21,-11.67+i*.34);
   b("teak",.78,.035,.35,e*2.03,.984+i*.21,-11.67+i*.34);
  }
  for(let z of [-8.7,-6.8,-4.9,-3,-1.1,.8,2.7,4.6]){
   const x=(z<-7?2.84:z>4?2.83:3.015)*e;
   r("vetro",.085,.47,1.22,.038,x,1.02,z);
  }
 }
 // Salone principale
 r("bianco",5.07,2.41,12.55,.3,0,2.99,-1.5);
 r("vetro",5.15,1.34,11.86,.24,0,3.31,-1.44);
 r("bianco",5.65,.32,14.61,.14,0,4.17,-1.91);
 b("teak",5.29,.055,14.1,0,4.36,-1.91);
 for(let e of [-1,1]){
  for(let z of [-7,-4.6,-2.2,.2,2.6,4.04])
   b("bianco",.12,1.47,.15,e*2.58,3.32,z,0,-.17);
  asta("bianco",.118,[e*2.32,1.76,-9.64],[e*2.32,4.15,-8.84],9);
  for(let z of [-9.7,-8,-6.3,-4.6,-2.9,-1.2,.5,2.2,3.9])
   asta("inox",.025,[e*2.77,1.86,z],[e*2.77,2.54,z],6);
  asta("inox",.034,[e*2.77,2.54,-9.7],[e*2.77,2.54,3.9],6);
  sedile(P,M,e*1.61,1.78,-9.22,1.35,.69);
  r("panna",1.53,.24,2.46,.1,e*.88,2.09,6.7);
 }
 b("vetro",4.48,1.39,.12,0,3.29,4.56,0,-.22);
 b("inox",.093,1.41,.15,0,3.29,4.63,0,-.22);
 b("teak",1.45,.09,.86,0,2.49,-9.05);
 c("inox",.09,.65,0,2.15,-9.05);
 // Timoneria e terrazza superiore
 r("bianco",4.35,1.88,7.21,.26,0,5.29,-.48);
 r("vetro",4.43,1.14,6.92,.21,0,5.56,-.44);
 b("vetro",4.05,1.15,.12,0,5.58,3.09,0,-.29);
 r("bianco",4.98,.26,8.64,.12,0,6.27,-.78);
 b("teak",4.56,.05,8.1,0,6.43,-.78);
 for(let e of [-1,1]){
  for(let z of [-3.61,-1.52,.57,2.66])
   b("bianco",.12,1.24,.14,e*2.22,5.56,z,0,-.15);
  for(let z of [-8.68,-7.12,-5.56,-4])
   asta("inox",.022,[e*2.54,4.4,z],[e*2.54,5.12,z],6);
  asta("inox",.033,[e*2.54,5.12,-8.68],[e*2.54,5.12,-4],6);
  sedile(P,M,e*1.32,4.41,-6.66,1.56,.72);
  asta("bianco",.115,[e*1.9,6.46,-2.8],[e*1.72,7.96,-1.95],9);
  asta("inox",.04,[e*1.8,6.46,1.48],[e*1.72,7.96,1.48],7);
  for(let z of [-4.6,-3.15,-1.7,-.25,1.2,2.65])
   asta("inox",.023,[e*2.22,6.45,z],[e*2.22,7.02,z],6);
  asta("inox",.03,[e*2.22,7.02,-4.6],[e*2.22,7.02,2.65],6);
 }
 b("inox",4.98,.05,.05,0,5.12,-8.68);
 b("teak",1.47,.1,.79,0,5.04,-6.04);
 c("inox",.08,.65,0,4.72,-6.04);
 // Flybridge e strumenti radar
 r("bianco",4.11,.19,4.8,.085,0,8.02,-.39);
 r("bianco",2.86,.79,.72,.12,0,6.84,1.64);
 b("cristallo",3.88,.59,.071,0,7.16,2.4,0,-.28);
 for(let e of [-1,1]){
  sedile(P,M,e*.67,6.47,.54,.88,.62);
  s("bianco",.39,.43,.39,e*1.26,8.47,-1.19,12);
  c("inox",.029,1.89,e*1.44,9,-1.75,7);
 }
 c("inox",.076,1.63,0,8.91,-.76);
 b("bianco",2.2,.19,.3,0,9.46,-.76);
 c("bianco",.42,.28,0,8.41,.36,16);
 sferaLuce(P,M,0,9.79,-.76);
 anello("arancio",.32,.066,0,2.71,-7.87);
 for(let e of [-1,1]){
  linea("inox",.033,[[e*2.18,.76,-12.84],[e*2.18,1.24,-12.84],[e*2.18,1.24,-12.05]],6);
 }
}

export function gozzo(P,M){
 const {b,c,asta,linea,faccia}=kit(P,M);
 const st=scafo(P,M,6.7,2.26,.65,"azzurro","teak",1);
 for(let e of [-1,1]){
  linea("mogano",.052,st.map(([z,w,y])=>[e*w,y+.04,z]),7);
  for(let z of [-1.8,1.24])asta("inox",.027,[e*.88,.67,z],[e*.88,2.14,z]);
  asta("inox",.024,[e*.88,2.14,-1.8],[e*.88,2.14,1.24]);
  asta("mogano",.035,[e*.9,.83,-2.31],[e*.94,1.01,1.52]);
  b("mogano",.15,.035,.64,e*.94,1.03,1.72);
 }
 for(let z of [-1.8,1.24]){
  linea("inox",.027,[[-.88,2.14,z],[0,2.29,z],[.88,2.14,z]]);
 }
 for(let e of [-1,1]){
  faccia("tela",[[0,2.3,-1.94],[e*.99,2.12,-1.94],[e*.99,2.12,1.38],[0,2.3,1.38]],[0,1,2,0,2,3]);
  b("tela",.024,.15,3.32,e*.99,2.05,-.28);
 }
 for(let z of [-1.77,-.31,1.16])b("mogano",1.75,.085,.31,0,.81,z);
 b("bianco",.69,.43,.84,0,.87,-.95);
 b("mogano",.74,.06,.88,0,1.11,-.95);
 c("mogano",.051,.73,0,1.04,3.23);
 b("rosso",.32,.19,.02,.15,1.31,3.23);
}

function galloccia(P,M,x,y,z,k=1){
 const {b,c}=kit(P,M);
 b("inox",.29*k,.035*k,.1*k,x,y+.018*k,z);
 for(let e of [-1,1])c("inox",.024*k,.084*k,x+e*.073*k,y+.07*k,z,7);
 b("inox",.39*k,.044*k,.065*k,x,y+.117*k,z);
}

export function pontile(P,M,L=10){
 const {b,c}=kit(P,M);
 L=Math.max(1,L);
 const n=Math.min(120,Math.ceil(L/.19));
 for(let e of [-1,1]){
  b("gomma",.49,.51,L-.12,e*.72,.015,0);
  b("ferro",.12,.22,L,e*1.03,.27,0);
  b("tavole",.095,.24,L,e*1.11,.29,0);
 }
 b("ferro",.13,.2,L,0,.26,0);
 for(let i=0;i<n;i++){
  const z=-L/2+(i+.5)*L/n;
  b("tavole",2.16,.093,L/n-.012,0,.414,z);
  if(i%3===0)for(let e of [-1,1])c("inox",.013,.005,e*.94,.463,z,6);
 }
 const q=Math.min(12,Math.max(1,Math.ceil(L/3.5)));
 for(let i=0;i<q;i++){
  let z=-L/2+(i+.5)*L/q;
  for(let e of [-1,1]){
   galloccia(P,M,e*.89,.462,z,1.1);
   c("gomma",.105,.48,e*1.17,.22,z,9);
  }
 }
}

export function bitta(P,M){
 const {b,c}=kit(P,M);
 b("ferro",.54,.065,.42,0,.033,0);
 for(let e of [-1,1])for(let f of [-1,1])c("inox",.026,.036,e*.21,.083,f*.15,6);
 c("ferro",.13,.31,0,.22,0,14,0,0,.17);
 c("ferro",.207,.085,0,.405,0,16);
 c("giallo",.199,.035,0,.464,0,16);
}

export function colonnina(P,M){
 const {b,r,c,anello}=kit(P,M);
 b("inox",.46,.075,.39,0,.038,0);
 r("bianco",.37,1.12,.31,.045,0,.62,0);
 b("blu",.38,.18,.32,0,.99,0);
 r("lampada",.35,.17,.3,.04,0,1.25,0);
 r("inox",.43,.074,.38,.03,0,1.37,0);
 for(let e of [-1,1]){
  c("blu",.065,.066,e*.085,.81,.174,12,H);
  c("nero",.043,.071,e*.085,.81,.18,12,H);
  c("inox",.027,.13,e*.087,.53,.21,8,H);
  c("inox",.025,.105,e*.087,.487,.27,8);
  b("rosso",.094,.019,.029,e*.087,.585,.213);
 }
 anello("blu",.14,.021,0,.29,.19);
}

export function reti(P,M){
 const {s,c,anello,asta}=kit(P,M);
 for(let i=0;i<7;i++){
  const a=i*2.4,x=Math.cos(a)*.37,z=Math.sin(a)*.32,y=.14+i*.052;
  s("retina",.53,.16,.41,x,y,z,9);
  s("rete",.55,.175,.43,x,y+.012,z,12);
 }
 for(let i=0;i<5;i++)anello("corda",.35+i*.035,.024,-.33,.46+i*.041,.12,H,0,20);
 for(let i=0;i<12;i++){
  const a=i*D/12,x=.78*Math.cos(a),z=.64*Math.sin(a);
  const q=(i+1)*D/12;
  asta("corda",.016,[x,.28,z],[.78*Math.cos(q),.28,.64*Math.sin(q)],5);
  s(i%3?"arancio":"panna",.067,.06,.082,x,.28,z,7);
 }
 c("corda",.08,.14,.12,.66,0);
}

export function casse(P,M){
 const {b,s}=kit(P,M);
 function cassa(x,y,z,m,pesci){
  b(m,.72,.045,.47,x,y+.023,z);
  for(let e of [-1,1]){
   b(m,.035,.26,.47,x+e*.344,y+.14,z);
   for(let j=0;j<3;j++)b(m,.71,.057,.032,x,y+.065+j*.084,z+e*.221);
   for(let f of [-1,1])b(m,.05,.29,.05,x+e*.33,y+.145,z+f*.21);
  }
  if(pesci)for(let i=0;i<5;i++){
   let u=x-.24+i*.12;
   s("inox",.055,.048,.155,u,y+.19,z,8);
   b("azzurro",.095,.018,.065,u,y+.19,z-.15,0,.12,.3);
   s("nero",.009,.009,.009,u+.034,y+.225,z+.09,6);
  }
 }
 cassa(-.39,0,0,"azzurro",false);
 cassa(-.39,.3,0,"azzurro",true);
 cassa(.39,0,.07,"arancio",true);
}

export function salvagente(P,M){
 const {b,c,anello,asta}=kit(P,M);
 b("ferro",.44,.06,.38,0,.03,0);
 c("inox",.043,1.68,0,.86,0,10);
 b("rosso",.67,.08,.08,0,1.36,.05);
 anello("arancio",.35,.092,0,1.18,.15,0,0,32);
 anello("corda",.469,.014,0,1.18,.15,0,0,32);
 for(let i=0;i<4;i++){
  let a=i*H+PI/4,x=Math.cos(a),y=Math.sin(a);
  const g=new T.TorusGeometry(.35,.095,8,5,.31);
  g.rotateZ(a-.155);P(M.bianco,g,0,1.18,.15,0,0,0);
  asta("corda",.014,[x*.39,1.18+y*.39,.15],[x*.47,1.18+y*.47,.15],5);
 }
 b("rosso",.37,.19,.045,0,1.77,0);
 b("bianco",.13,.038,.05,0,1.77,.004);
 b("bianco",.038,.13,.05,0,1.77,.004);
}

export function gru_barche(P,M){
 const {b,c,asta,anello}=kit(P,M);
 b("ferro",1.02,.13,1.02,0,.065,0);
 for(let e of [-1,1])for(let f of [-1,1])c("inox",.052,.07,e*.39,.16,f*.39,6);
 c("ferro",.38,.39,0,.31,0,16);
 c("giallo",.22,2.92,0,1.93,0,12,0,0,.31);
 c("ferro",.32,.24,0,3.25,0,14);
 b("giallo",.35,.43,4.68,0,3.81,1.65,0,-.19);
 asta("giallo",.116,[0,2.13,0],[0,4.02,2.93],9);
 asta("inox",.063,[0,2.13,0],[0,3.42,2.01],9);
 b("ferro",.75,.72,.87,0,3.57,-.68);
 c("ferro",.19,.47,0,4.22,3.94,12,0,H);
 c("inox",.14,.43,0,3.88,.35,12,0,H);
 for(let e of [-1,1])asta("nero",.014,[e*.08,4.17,3.95],[e*.08,1.86,3.95],5);
 b("giallo",.29,.31,.19,0,1.78,3.95);
 anello("ferro",.118,.032,0,1.53,3.95);
 b("ferro",.24,.16,2.17,0,1.29,3.95);
 for(let e of [-1,1]){
  asta("corda",.027,[0,1.46,3.95],[0,1.35,3.95+e*.95]);
  asta("blu",.044,[0,1.24,3.95+e*.92],[0,.38,3.95+e*.92]);
 }
}

export function chiosco_biglietti(P,M){
 const {b,r,c,asta}=kit(P,M);
 // Chiosco mobile con sportello di vendita
 b("ferro",2.96,.14,1.93,0,.12,0);
 b("teak",2.88,.08,1.85,0,.23,0);
 b("azzurro",2.78,.87,1.74,0,.68,0);
 b("panna",2.79,1.39,.095,0,1.75,-.83);
 for(let e of [-1,1]){
  for(let f of [-1,1])b("bianco",.11,2.39,.11,e*1.37,1.39,f*.84);
  b("cristallo",.042,1.21,1.53,e*1.36,1.74,0);
  b("bianco",.09,1.25,.075,e*1.37,1.74,0);
  b("bianco",.09,.09,1.79,e*1.37,1.12,0);
  for(let f of [-1,1])c("gomma",.115,.084,e*1.19,.115,f*.69,10,0,H);
  asta("inox",.022,[e*1.29,1.75,.91],[e*1.29,2.3,1.49]);
 }
 for(let i=0;i<14;i++)b("bianco",.022,.76,.028,-1.28+i*.197,.68,.883);
 b("teak",3.02,.105,.51,0,1.13,1.01);
 b("bianco",2.87,.14,.13,0,2.4,.84);
 b("cristallo",.69,1.14,.045,-.98,1.75,.855);
 b("cristallo",.69,1.14,.045,.98,1.75,.855);
 for(let e of [-1,1])b("bianco",.055,1.19,.07,e*.633,1.75,.86);
 r("blu",3.19,.24,2.18,.085,0,2.59,0);
 b("panna",3.08,.08,2.07,0,2.73,0);
 for(let i=0;i<12;i++){
  let x=-1.43+i*.26,m=i%2?"tela":"azzurro";
  b(m,.261,.052,.83,x,2.39,1.22,0,.23);
  b(m,.261,.16,.052,x,2.22,1.616);
 }
 b("blu",2.78,.65,.12,0,2.98,.84);
 P(M.insegna,pl(2.72,.62),0,2.98,.907,0,0,0);
 for(let e of [-1,1])b("inox",.055,.54,.055,e*1.19,2.8,.8);
 b("panna",.44,.07,.29,-.48,1.22,1.02);
 b("nero",.31,.18,.19,.47,1.265,.97);
 b("vetro",.27,.13,.025,.47,1.29,1.074,0,-.12);
 b("lampada",1.43,.05,.16,0,2.44,.35);
}
