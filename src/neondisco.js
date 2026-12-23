import * as T from 'three';
import {rb,bx,cy,pl,tex,std,tiled,dice} from './cantiere.js';

const PI=Math.PI, sin=Math.sin, cos=Math.cos;
const rosa='#ff438e',corallo='#ff493e',viola='#8960ff',ambra='#ffbc48';
const cache=new Map();
function geo(k,f){
 if(!cache.has(k))cache.set(k,f());
 return cache.get(k);
}
const piano=(w,h)=>geo('p'+w+','+h,()=>pl(w,h));
const scatola=(w,h,d,r)=>geo([w,h,d,r].join(),()=>rb(w,h,d,r));
function luce(c,i=2.2){
 return std(c,.23,.08,{emissive:c,emissiveIntensity:i});
}

// Vetro al neon, alone diffuso e anima incandescente.
function disegno(tipo){
 const largo=tipo===1, vip=tipo===2;
 const W=vip?1200:largo?2048:2048,H=vip?1000:largo?916:2048;
 return tex(W,H,(c,w,h)=>{
  c.scale(w/1000,h/1000);
  c.lineCap='round';c.lineJoin='round';
  const rnd=dice(912);
  function tubo2(path,col,r=3,clip=false){
   const p=typeof path==='string'?new Path2D(path):path;
   c.save();
   for(const [a,b,s] of [[.12,12,34],[.24,6,16],[.52,2.7,7],[1,1,2]]){
    c.globalAlpha=a;c.strokeStyle=col;c.lineWidth=r*b;
    c.shadowColor=col;c.shadowBlur=s*w/1000;c.stroke(p);
   }
   c.globalAlpha=.95;c.shadowBlur=0;c.strokeStyle='#fff4ef';
   c.lineWidth=r*.32;c.stroke(p);c.restore();
  }
  function linea(pts,col,r=3,chiusa=false){
   const p=new Path2D();
   pts.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));
   if(chiusa)p.closePath();
   tubo2(p,col,r);
  }
  function staffa(x,y,a=0){
   c.save();c.translate(x,y);c.rotate(a);
   c.fillStyle='#25232e';c.fillRect(-2.2,-6,4.4,12);
   c.fillStyle='#b8a49b';c.fillRect(-1.3,-5,2.6,10);
   c.fillStyle='#eee1cb';c.fillRect(-.7,-4,1.4,2);
   c.restore();
  }
  function stella(x,y,r,col=ambra){
   const p=[];
   for(let i=0;i<8;i++){
    const a=i*PI/4,v=i%2?r*.24:r;
    p.push([x+cos(a)*v,y+sin(a)*v]);
   }
   linea(p,col,1.8,true);
  }
  function rombo(x,y,a,b,col){
   linea([[x-a,y],[x,y-b],[x+a,y],[x,y+b]],col,2.8,true);
  }
  function fregio(y,s,amp=1){
   c.save();c.translate(500,y);c.scale(amp,s);
   for(let i=0;i<3;i++){
    const a=103-i*21;
    linea([[-a,-18+i*5],[0,30+i*8],[a,-18+i*5]],viola,3.8);
   }
   rombo(0,-12,32,23,viola);
   rombo(0,-12,18,12,rosa);
   for(let i=-6;i<=6;i++){
    const a=i*.19;
    linea([[sin(a)*61,-cos(a)*44-5],
     [sin(a)*(i%2?100:119),-cos(a)*(i%2?75:91)-5]],ambra,2.4);
   }
   c.restore();
  }
  // Lettere a doppio contorno, inclinate come insegne anni Settanta.
  function scritta(t,x,y,ww,hh,col,r=3.5){
   c.save();c.translate(x,y);c.transform(1,0,-.085,1,0,0);
   c.font='900 160px "Arial Black",Arial,sans-serif';
   c.textAlign='center';c.textBaseline='alphabetic';
   const m=c.measureText(t),asc=m.actualBoundingBoxAscent||116;
   const desc=m.actualBoundingBoxDescent||2;
   c.scale(ww/m.width,hh/(asc+desc));
   const yy=(asc-desc)/2;
   const k=r*160/hh;
   for(const [b,a,s] of [[9,.13,24],[5,.32,13],[2,.75,5],[1,1,2]]){
    c.shadowBlur=s*w/1000;c.shadowColor=col;
    c.strokeStyle=col;c.globalAlpha=a;c.lineWidth=k*b;
    c.strokeText(t,0,yy);
   }
   c.shadowBlur=0;c.globalAlpha=1;c.strokeStyle='#fff0e9';
   c.lineWidth=k*.32;c.strokeText(t,0,yy);
   c.restore();
  }
  function cornice(i){
   const d=i*12;
   const p=[[500,35+d],[665-d,35+d],[665-d,60+d],
    [790-d,60+d],[790-d,88+d],[890-d,88+d],
    [890-d,135+d],[956-d,135+d],[956-d,500]];
   const q=p.concat(p.slice(0,-1).reverse().map(([x,y])=>[x,1000-y]));
   linea(q.concat(q.slice(1,-1).reverse().map(([x,y])=>[1000-x,y])),
    i===1?'#ff3460':corallo,i===1?2.2:3.6,true);
  }
  function ballerino(x,y,s,dir,col){
   c.save();c.translate(x,y);c.scale(s*dir,s);
   // Capelli, profilo, camicia, manica alzata e pantaloni a zampa.
   const tr=(d,r=2.9)=>tubo2(d,col,r);
   tr('M-12 -123 Q-23 -133 -18 -146 Q-15 -158 -3 -160 Q13 -162 18 -150 L18 -140 L23 -134 L17 -131 Q16 -119 5 -118 L5 -108');
   tr('M-18 -143 Q-27 -152 -17 -163 Q-4 -175 12 -164 Q24 -161 20 -148 Q8 -156 -4 -146 L-11 -139');
   tr('M-12 -124 L-13 -112 L-31 -103 L-47 -78 L-62 -54 L-49 -33 L-31 -18 L-24 -25 L-43 -54 L-24 -77');
   tr('M5 -108 L22 -114 L40 -151 L49 -186 L55 -216 L60 -224 L65 -223 L64 -209 L71 -212 L75 -205 L68 -190 L59 -147 L45 -104 L26 -79 L20 -48 L25 -21');
   tr('M-24 -78 Q-15 -58 -22 -39 L-29 -17 Q-9 -9 25 -21');
   tr('M-13 -111 L-2 -93 L6 -108 L13 -95 L-2 -82 L-20 -99',2);
   tr('M-2 -82 L0 -24 M-26 -27 Q-3 -19 23 -30',1.8);
   tr('M-29 -17 L-40 28 L-67 85 L-86 135 L-47 143 L-30 98 L-8 52 L8 17 L20 59 L23 99 L15 145 L57 145 L51 97 L47 49 L25 -21');
   tr('M-86 135 L-98 144 Q-102 151 -92 152 L-49 152 L-47 143 M15 145 L15 154 L66 154 Q70 149 57 145');
   tr('M-8 52 L-43 133 M20 59 L34 135 M-31 -18 L-20 -9',1.6);
   tr('M-47 -78 L-36 -70 M39 -149 L57 -143 M-16 -138 L-10 -134',1.8);
   staffa(-42,30,.4);staffa(49,92);staffa(54,-176,.2);
   c.restore();
  }
  function abanico(x,y,dir){
   c.save();c.translate(x,y);c.scale(dir,1);
   for(let i=0;i<6;i++){
    const a=i*15;
    linea([[0,140],[20+a,90-a],[20+a,-52-a],
     [36+a,-52-a],[36+a,-88-a]],i%2?ambra:viola,2.6);
   }
   for(const s of [-1,1]){
    c.save();c.scale(1,s);
    tubo2('M0 130 C70 185 142 135 118  seventy'.replace(' seventy',' 70')+
     ' C100 30 63 55 74 83 C82 103 104 90 96 76',rosa,3);
    c.restore();
   }
   c.restore();
  }
  if(vip){
   for(let i=0;i<3;i++){
    const d=i*19;
    linea([[136+d,221],[500,92+d],[864-d,221]],viola,5);
    linea([[136+d,790],[500,920-d],[864-d,790]],viola,5);
   }
   rombo(500,180,51,33,ambra);
   scritta('PRIVÉ',500,440,815,283,'#ff263d',6);
   scritta('VIP LOUNGE',500,680,694,89,ambra,2.8);
   for(const x of [90,910])stella(x,684,25,viola);
   return;
  }
  if(largo){
   for(let i=0;i<3;i++){
    const d=i*13;
    linea([[40+d,500],[40+d,220+d],[94+d,220+d],
     [94+d,117+d],[216+d,117+d],[216+d,72+d],
     [784-d,72+d],[784-d,117+d],[906-d,117+d],
     [906-d,220+d],[960-d,220+d],[960-d,500],
     [960-d,780-d],[906-d,780-d],[906-d,883-d],
     [784-d,883-d],[784-d,928-d],[216+d,928-d],
     [216+d,883-d],[94+d,883-d],[94+d,780-d],[40+d,780-d]],
     corallo,3,true);
   }
   fregio(200,1,.75);fregio(795,-1,.75);
   scritta('SEXY',500,335,316,132,rosa,3.3);
   scritta('DISCO',500,502,374,143,rosa,3.5);
   scritta('CLUB',500,669,319,132,rosa,3.3);
   for(const s of [-1,1]){
    c.save();c.translate(500+s*409,500);c.scale(-s*.65,1.38);
    abanico(0,0,1);c.restore();
    c.save();c.translate(500+s*242,530);c.scale(.62,1.3);
    ballerino(0,0,1.15,-s,viola);c.restore();
    c.save();c.translate(500+s*332,553);c.scale(.49,1.12);
    ballerino(0,0,1.16,s,ambra);c.restore();
    stella(500+s*215,233,19);stella(500+s*215,779,19);
   }
   return;
  }
  for(let i=0;i<3;i++)cornice(i);
  fregio(176,1);fregio(824,-1);
  for(const s of [-1,1]){
   ballerino(500+s*292,524,.93,-s,viola);
   ballerino(500+s*381,548,.72,s,ambra);
   for(let j=0;j<5;j++){
    const x=500+s*(174+j*36);
    const y=151+j*18;
    stella(x,y,6+rnd()*7,j%2?rosa:ambra);
    stella(x,1000-y,6+rnd()*7,j%2?viola:ambra);
   }
   for(let j=0;j<5;j++){
    staffa(500+s*456,208+j*146,PI/2);
    staffa(500+s*(80+j*66),88+j*8);
   }
   for(const y of [301,707])rombo(500+s*356,y,18,25,viola);
  }
  scritta('SEXY',500,331,420,128,rosa,3.4);
  scritta('DISCO',500,500,473,139,'#ff4678',3.6);
  scritta('CLUB',500,670,418,128,rosa,3.4);
  for(const y of [413,586]){
   for(const s of [-1,1])
    linea([[500+s*34,y],[500+s*179,y]],ambra,1.8);
   rombo(500,y,17,7,ambra);
  }
 },false);
}
function neon(map){
 map.colorSpace=T.SRGBColorSpace;
 return std(0xffffff,.29,0,{map,emissive:0xffffff,
  emissiveMap:map,emissiveIntensity:2.2,transparent:true,depthWrite:false});
}
export function materiali(){
 return {
  rosa:luce(0xff2880),viola:luce(0x6533ff),corallo:luce(0xff3028),
  ambra:luce(0xff9b27),bulbo:luce(0xffd697,3.4),
  ottone:std(0xc39550,.26,.88),bronzo:std(0x79502e,.3,.82),
  scuro:std(0x171420,.33,.74),canale:std(0x51474c,.35,.72),
  vetro:std(0xe9b777,.17,.12,{transparent:true,opacity:.46,
   side:T.DoubleSide,depthWrite:false,emissive:0x9b5825,emissiveIntensity:.32}),
  cristallo:new T.MeshPhysicalMaterial({color:0xffe6c6,roughness:.08,
   metalness:.1,transparent:true,opacity:.72,ior:1.55,
   clearcoat:1,flatShading:true,side:T.DoubleSide}),
  soffitto:std(0xffdeb0,.48,.12,{emissive:0xffad60,emissiveIntensity:.72,
   side:T.DoubleSide}),
  grande:neon(disegno(0)),piccola:neon(disegno(1)),vip:neon(disegno(2)),
  cartelli:new Map()
 };
}

// Profilo simmetrico a gradoni in lamiera piegata.
function sagoma(w,h,d){
 return geo('s'+[w,h,d],()=>{
  const a=[[0,.5],[.18,.5],[.18,.474],[.31,.474],[.31,.443],
   [.414,.443],[.414,.395],[.5,.395],[.5,0]];
  const b=a.concat(a.slice(0,-1).reverse().map(([x,y])=>[x,-y]));
  const q=b.concat(b.slice(1,-1).reverse().map(([x,y])=>[-x,y]));
  const shape=new T.Shape(q.map(([x,y])=>new T.Vector2(x*w,y*h)));
  const g=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,
   bevelSegments:3,bevelSize:.014,bevelThickness:.012,steps:1});
  g.translate(0,0,-d/2);return g;
 });
}
export function insegna(P,M){
 P(M.scuro,sagoma(8.97,8.57,.326),0,0,0);
 P(M.ottone,sagoma(8.94,8.54,.022),0,0,.175);
 P(M.scuro,sagoma(8.82,8.42,.022),0,0,.202);
 P(M.grande,piano(9,8.6),0,0,.259);
}
export function piccola(P,M){
 P(M.piccola,piano(7.6,3.4),0,0,.045);
}
export function prive(P,M){
 P(M.vip,piano(1.8,1.5),0,0,.04);
}

// Canalina posteriore e tubo continuo lungo una spezzata.
export function tubo(P,M,mat,points,r=.035){
 if(points.length<2)return;
 const v=points.map(p=>p.isVector3?p.clone():new T.Vector3(...p));
 const k='t'+r+':'+v.map(p=>p.toArray().join(',')).join('|');
 function tuboG(rad){
  return geo(k+':'+rad,()=>{
   const path=new T.CurvePath();
   for(let i=1;i<v.length;i++)
    path.add(new T.LineCurve3(v[i-1],v[i]));
   return new T.TubeGeometry(path,Math.max(12,v.length*6),rad,10,false);
  });
 }
 P(M.canale,tuboG(r*1.35),0,0,-r*1.45);
 P(mat,tuboG(r),0,0,0);
}

// Volta ellissoidale divisa in nove spicchi.
function superficie(k,nu,nv,fn){
 return geo(k,()=>{
  const pos=[],uv=[],idx=[];
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
   const u=i/nu,v=j/nv;
   pos.push(...fn(u,v));uv.push(u,v);
   if(i<nu&&j<nv){
    const a=j*(nu+1)+i,b=a+nu+1;
    idx.push(a,b,a+1,b,b+1,a+1);
   }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();return g;
 });
}
function curva(k,pts,r){
 return geo(k,()=>new T.TubeGeometry(
  new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),
  Math.max(32,pts.length*3),r,12,false));
}
function arco(a,b){
 return [5.5*cos(a)*cos(b),4.7+1.7*sin(b),4.2*sin(a)*cos(b)];
}
export function pensilina(P,M){
 const n=9;
 for(let i=0;i<n;i++){
  P(M.vetro,superficie('vetro'+i,12,22,(u,v)=>
   arco(PI*(i+.012+.976*u)/n,v*PI*.499)),0,0,0);
 }
 for(let i=0;i<=n;i++){
  const pts=Array.from({length:25},(_,j)=>arco(i*PI/n,j*PI/48));
  P(M.bronzo,curva('costola'+i,pts,.065),0,0,0);
  P(M.ottone,curva('filetto'+i,pts,.019),0,.054,0);
 }
 for(let j=1;j<=3;j++){
  const pts=Array.from({length:61},(_,i)=>arco(i*PI/60,j*PI/9));
  P(M.bronzo,curva('traversa'+j,pts,.027),0,0,0);
 }
 const fascia=superficie('fascia',100,1,(u,v)=>
  [5.5*cos(u*PI),4.2+.5*v,4.2*sin(u*PI)]);
 P(M.bronzo,fascia,0,0,0);
 for(const y of [4.21,4.29,4.62,4.7]){
  const pts=Array.from({length:81},(_,i)=>[5.5*cos(PI*i/80),y,4.2*sin(PI*i/80)]);
  P(M.ottone,curva('bordo'+y,pts,.028),0,0,0);
 }
 P(M.soffitto,superficie('sotto',80,8,(u,v)=>
  [5.48*cos(u*PI)*v,4.215+.13*(1-v),4.18*sin(u*PI)*v]),0,0,0);
 P(M.bronzo,scatola(11,.5,.13,.025),0,4.45,0);
 const lamp=geo('lamp',()=>new T.SphereGeometry(.068,16,12));
 const sede=geo('sede',()=>cy(.052,.055,.064,12));
 const filo=geo('filo',()=>cy(.006,.006,.105,6));
 const goccia=geo('goccia',()=>{
  const g=new T.OctahedronGeometry(1,0);g.scale(.041,.112,.041);return g;
 });
 // Campionamento uniforme lungo il bordo ovale.
 const tab=[0];
 for(let i=1;i<=360;i++){
  const a=(i-.5)*PI/360;
  tab.push(tab[i-1]+Math.hypot(5.5*sin(a),4.2*cos(a))*PI/360);
 }
 function ang(t){
  const d=t*tab[360];let i=1;
  while(i<360&&tab[i]<d)i++;
  return (i-1+(d-tab[i-1])/(tab[i]-tab[i-1]))*PI/360;
 }
 for(let i=0;i<60;i++){
  const a=ang((i+.5)/60),x=5.52*cos(a),z=4.22*sin(a);
  P(M.bulbo,lamp,x,4.45,z);
  P(M.bronzo,sede,5.32*cos(a),4.18,4.02*sin(a));
 }
 for(let j=0;j<2;j++)for(let i=0;i<108;i++){
  const a=ang((i+.25+.5*j)/108);
  const x=(5.4-j*.19)*cos(a),z=(4.1-j*.19)*sin(a);
  const y=4.095-j*.065-(i%3)*.016;
  P(M.ottone,filo,x,4.15-j*.035,z);
  P(M.cristallo,goccia,x,y-.065,z,a+i*.7);
 }
 P(M.ottone,geo('mozzo',()=>cy(.19,.28,.13,32)),0,6.37,0);
}

export function marquise(P,M,text){
 const t=String(text??'').toUpperCase();
 if(!M.cartelli.has(t)){
  const map=tex(3072,352,(c,w,h)=>{
   const bg=c.createLinearGradient(0,0,0,h);
   bg.addColorStop(0,'#dfc99e');bg.addColorStop(.18,'#fff0cc');
   bg.addColorStop(.53,'#fff6dc');bg.addColorStop(.84,'#ffebc5');
   bg.addColorStop(1,'#dcc294');c.fillStyle=bg;c.fillRect(0,0,w,h);
   c.strokeStyle='#96764b55';c.lineWidth=2;c.beginPath();
   for(let i=1;i<32;i++){const x=w*i/32;c.moveTo(x,0);c.lineTo(x,h);}
   for(let i=1;i<4;i++){const y=h*i/4;c.moveTo(0,y);c.lineTo(w,y);}
   c.stroke();
   c.font='900 240px Impact,"Arial Narrow",Arial,sans-serif';
   c.textBaseline='middle';c.textAlign='center';c.fillStyle='#140f12';
   c.translate(w/2,h*.54);c.scale(Math.min(.8,(w-160)/Math.max(1,c.measureText(t).width)),1);
   c.fillText(t,0,0);
  },false);
  map.colorSpace=T.SRGBColorSpace;
  M.cartelli.set(t,std(0xffffff,.45,.04,{map,emissive:0xffe4bc,
   emissiveMap:map,emissiveIntensity:.9}));
 }
 P(M.bronzo,scatola(13,1.5,.3,.045),0,0,0);
 P(M.cartelli.get(t),piano(12.78,1.28),0,0,.154);
 for(const s of [-1,1]){
  P(M.ottone,scatola(12.91,.042,.042,.012),0,s*.668,.166);
  P(M.ottone,scatola(.042,1.36,.042,.012),s*6.428,0,.166);
 }
}
