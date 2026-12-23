import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const V=T.Vector3, PI=Math.PI, TAU=2*PI;
const cache=new Map();
function memo(k,f){
 if(!cache.has(k))cache.set(k,f());
 return cache.get(k);
}
function mat(c,r=.5,m=0){
 return memo('m'+[c,r,m],()=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}));
}
const nero=mat(0x17191a,.69),gomma=mat(0x101213,.86),plastica=mat(0x292c2e,.55),
 allu=mat(0xb9bec1,.32,.82),acciaio=mat(0x858c90,.27,.87),
 cromo=mat(0xdce1e4,.19,.94),buio=mat(0x050607,.94),
 verde=mat(0x008348,.52),verde2=mat(0x006a39,.62);
function gruppo(p,x=0,y=0,z=0){
 const g=new T.Group();
 g.position.set(x,y,z);
 if(p)p.add(g);
 return g;
}
function mesh(p,g,m,x=0,y=0,z=0){
 const a=new T.Mesh(g,m);
 a.position.set(x,y,z);
 a.castShadow=a.receiveShadow=true;
 p.add(a);
 return a;
}
function box(p,m,w,h,d,x,y,z,r=0){
 const g=memo('b'+[w,h,d,r],()=>r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d));
 return mesh(p,g,m,x,y,z);
}
function cil(p,m,r,h,x,y,z,n=24,r2=r,aperto=false){
 const g=memo('c'+[r,h,n,r2,aperto],()=>new T.CylinderGeometry(r,r2,h,n,1,aperto));
 return mesh(p,g,m,x,y,z);
}
function disco(p,m,r,h,x,y,z,n=32,r2=r){
 const a=cil(p,m,r,h,x,y,z,n,r2);
 a.rotation.x=PI/2;
 return a;
}
function anello(p,m,R,r,x,y,z,n=40,s=6){
 const g=memo('t'+[R,r,n,s],()=>new T.TorusGeometry(R,r,s,n));
 return mesh(p,g,m,x,y,z);
}
function rondella(p,m,R,r,h,x,y,z,n=40){
 const g=memo('a'+[R,r,h,n],()=>{
  const q=[[r,-h/2],[R-.0008,-h/2],[R,-h/2+.0008],[R,h/2-.0008],[R-.0008,h/2],[r,h/2],[r,-h/2]];
  return new T.LatheGeometry(q.map(a=>new T.Vector2(...a)),n);
 });
 const a=mesh(p,g,m,x,y,z);
 a.rotation.x=PI/2;
 return a;
}
function tubo(p,m,pts,r,n=16,s=8,key=''){
 const f=()=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new V(...a))),n,r,s,false);
 return mesh(p,key?memo('u'+key,f):f(),m);
}
function tratto(p,m,a,b,r,n=16,aperto=false){
 const A=new V(...a),B=new V(...b),v=B.clone().sub(A),c=A.add(B).multiplyScalar(.5);
 const o=cil(p,m,r,v.length(),c.x,c.y,c.z,n,r,aperto);
 o.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());
 return o;
}
function etichetta(tipo){
 return memo('e'+tipo,()=>{
  const c=document.createElement('canvas');
  c.width=768;c.height=tipo?192:512;
  const a=c.getContext('2d');
  a.fillStyle=tipo?'#007a43':'#e6e8df';a.fillRect(0,0,c.width,c.height);
  a.textAlign='center';a.textBaseline='middle';
  if(tipo){
   a.fillStyle='#f0f3e8';a.font='bold 92px Arial';
   a.fillText('SENZA PB 95',384,100);
  }else{
   a.fillStyle='#087940';a.fillRect(12,12,744,125);
   a.fillStyle='white';a.font='bold 78px Arial';a.fillText('BENZINA 95 / 98',384,77);
   a.fillStyle='#20272a';a.font='bold 35px Arial';
   a.fillText('PRESSIONE A FREDDO  •  bar',384,180);
   a.font='32px Arial';
   const righe=[['PNEUMATICI','ANT.','POST.'],['205/55 R16','2.3','2.2'],['225/45 R17','2.4','2.3'],['PIENO CARICO','2.6','2.8']];
   a.strokeStyle='#333b39';a.lineWidth=3;
   righe.forEach((v,i)=>{
    const y=219+i*68;
    a.strokeRect(25,y,718,68);
    v.forEach((t,j)=>a.fillText(t,[201,473,650][j],y+35));
   });
   for(const x of [381,562]){a.beginPath();a.moveTo(x,219);a.lineTo(x,491);a.stroke();}
  }
  const map=new T.CanvasTexture(c);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return new T.MeshStandardMaterial({map,roughness:.48,polygonOffset:true,polygonOffsetFactor:-1});
 });
}
function adesivo(p,t,w,h,x,y,z){
 return mesh(p,memo('p'+[w,h],()=>new T.PlaneGeometry(w,h)),etichetta(t),x,y,z);
}

// Profilo circolare o quadrato raccordato, in coordinate locali XY.
function profilo(R,r,n=10){
 const v=[];
 for(let j=0;j<4;j++){
  const a=j*PI/2;
  for(let i=0;i<=n;i++){
   const t=a+i*PI/(2*n);
   v.push(new T.Vector2((R-r)*(j===0||j===3?1:-1)+r*Math.cos(t),
    (R-r)*(j<2?1:-1)+r*Math.sin(t)));
  }
 }
 return v;
}
function piano(R,r){
 return memo('f'+[R,r],()=>new T.ShapeGeometry(new T.Shape(profilo(R,r))));
}
function bordo(p,m,R,r,z,sp){
 const g=memo('g'+[R,r,sp],()=>{
  const v=profilo(R,r).map(a=>new V(a.x,a.y,0));
  return new T.TubeGeometry(new T.CatmullRomCurve3(v,true),64,sp,6,true);
 });
 return mesh(p,g,m,0,0,z);
}

// Intersezione in spazio locale. La piastra resta compatibile con il PBR standard.
function pozzo(p,vernice,R,r,moto=false){
 const colore=vernice?.color||new T.Color(0x45494b);
 const crea=()=>{
  const m=new T.MeshStandardMaterial({roughness:.6});
  m.customProgramCacheKey=()=>`bocca180_${R}_${r}_${moto}`;
  m.onBeforeCompile=s=>{
   s.uniforms.coloreScocca={value:colore};
   s.vertexShader='varying vec3 bp;\nvarying vec3 bv;\nvarying mat3 bn;\n'+s.vertexShader.replace(
    '#include <begin_vertex>',`#include <begin_vertex>
    bp=position;
    bv=(inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz-position;
    bn=normalMatrix;`);
   s.fragmentShader=`
   varying vec3 bp;
   varying vec3 bv;
   varying mat3 bn;
   uniform vec3 coloreScocca;
   float bordoB(vec2 p){
    vec2 d=abs(p)-vec2(${(R-r).toFixed(7)});
    return length(max(d,0.))+min(max(d.x,d.y),0.)-${r.toFixed(7)};
   }
   vec2 radiciB(vec2 a,vec2 b,float r){
    float A=max(dot(b,b),1.e-10),B=dot(a,b);
    float D=B*B-A*(dot(a,a)-r*r);
    if(D<0.)return vec2(100.,-100.);
    return (-B+vec2(-1.,1.)*sqrt(D))/A;
   }
   `+s.fragmentShader;
   s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 D=normalize(-bv);
    D/=max(.0001,-D.z);
    vec2 P=bp.xy;
    float fondo=${moto?'0.038':'0.055'};
    float sopra=${moto?'0.008':'0.037'};
    float est=${moto?'0.029':'0.031'};
    float foro=${moto?'0.023':'0.0205'};
    float inclin=${moto?'0.0':'0.4631'};
    float lo=0.,hi=fondo;
    for(int i=0;i<13;i++){
     float t=(lo+hi)*.5;
     float f=bordoB(P+D.xy*t)+.002*t/fondo;
     if(f>0.)hi=t;else lo=t;
    }
    float hit=hi;
    vec2 q=P+D.xy*hit;
    float rr=length(q);
    vec3 N=vec3(0.,0.,1.);
    vec3 C=vec3(.023,.026,.028);
    float rug=.72,met=0.,occ=.58;
    if(hit<fondo-.00002){
     vec2 e=vec2(.0001,0.);
     vec2 grad=vec2(bordoB(q+e)-bordoB(q-e),bordoB(q+e.yx)-bordoB(q-e.yx));
     N=normalize(vec3(-normalize(grad+vec2(1.e-10)),.045));
     float h=hit/fondo;
     C=mix(coloreScocca*(1.-.55*h),vec3(.019,.021,.022),smoothstep(.59,.83,h));
     rug=mix(.33,.76,h);occ=1.-.57*h;
    }else{
     float ang=atan(q.y,q.x);
     float rib=pow(max(0.,cos(ang*16.)),18.)*smoothstep(.032,.039,rr);
     C+=vec3(.012)*rib;
     N=normalize(vec3(vec2(-sin(ang),cos(ang))*.32*sin(ang*16.)*rib,1.));
     float drain=length(vec2(abs(q.x)-.026,q.y+.048));
     if(drain<.0036){C=vec3(.001);occ=.16;}
     if(abs(drain-.0036)<.00055)C=vec3(.047);
    }
    vec2 top=P+D.xy*sopra;
    float rt=length(top);
    vec2 rad=radiciB(P,D.xy,est);
    float side=max(sopra,rad.x);
    if(side<hit&&side<=rad.y&&rt>=est){
     hit=side;q=P+D.xy*hit;
     N=normalize(vec3(q,0.));C=vec3(.29,.31,.32);
     met=.79;rug=.38;occ=.69;
    }
    if(sopra<hit+.00001&&rt<est){
     if(rt>=foro){
      float a=atan(top.y,top.x);
      float tornio=sin(rt*10700.)*.016+sin(rt*3100.)*.014;
      C=vec3(.55,.57,.55)+tornio;
      N=normalize(vec3(normalize(top)*(.52*smoothstep(est-.0016,est,rt)-.58*(1.-smoothstep(foro,foro+.0015,rt))),1.));
      met=.82;rug=.29+.04*sin(a*7.);occ=.86;
      if(abs(rt-est+.003)<.00035){C*=.6;rug=.46;}
     }else{
      vec2 vel=D.xy+vec2(0.,inclin);
      vec2 roots=radiciB(top,vel,foro);
      float profund=${moto?'0.105':'0.132'};
      float t=dot(vel,vel)<1.e-9?profund:min(profund,roots.y);
      vec2 u=top+vel*t;
      float luce=exp(-t*32.);
      occ=.19+.58*luce;
      if(t<profund-.00001){
       vec2 n=-normalize(u);
       N=normalize(vec3(n,-inclin*n.y));
       C=vec3(.012,.015,.017)+vec3(.17,.18,.18)*luce;
       met=.62;rug=.32+.3*(1.-luce);
       if(t<.012&&fract(t*510.)<.22){C*=1.43;rug=.24;}
      }else{
       N=normalize(vec3(0.,inclin,1.));
       ${moto?`C=vec3(.036,.029,.012);rug=.12;met=.19;occ=.38;
       N.xy+=.025*vec2(sin(u.y*370.),cos(u.x*410.));`:
       `C=vec3(.105,.114,.114);met=.74;rug=.46;occ=.29;
       if(length(u)>.0185||abs(u.y+.014)<.0008)C*=.19;
       if(abs(u.y-.014)<.0017){C*=1.8;N.y+=.23;}`}
      }
     }
    }
    diffuseColor.rgb=C*occ;
   `).replace('#include <roughnessmap_fragment>','float roughnessFactor=rug;')
    .replace('#include <metalnessmap_fragment>','float metalnessFactor=met;')
    .replace('#include <normal_fragment_maps>',`normal=normalize(bn*N);`)
    .replace('#include <aomap_fragment>',`reflectedLight.indirectDiffuse*=occ;
     reflectedLight.indirectSpecular*=mix(occ,1.,.28);`);
  };
  return m;
 };
 const m=moto?memo('pozzoMoto',crea):crea();
 const a=mesh(p,piano(R,r),m,0,0,moto?.003:.004);
 a.castShadow=false;
 return a;
}

// Pannello a doppia pelle con bombatura e bordo verniciato.
function pannello(R,r){
 return memo('sport'+[R,r],()=>{
  const v=profilo(R,r),n=v.length,g=new T.BufferGeometry(),pos=[],idx=[];
  for(let j=0;j<2;j++){
   for(let k=0;k<=4;k++){
    const f=k/4;
    for(const a of v){
     const x=a.x*f,y=a.y*f;
     pos.push(x,y,.002*(1-x*x/(R*R))-.004*j);
    }
   }
  }
  for(let j=0;j<2;j++){
   const start=idx.length;
   for(let k=0;k<4;k++)for(let i=0;i<n;i++){
    const a=(5*j+k)*n+i,b=(5*j+k)*n+(i+1)%n;
    if(j)idx.push(a,b,a+n,b,b+n,a+n);
    else idx.push(a,a+n,b,b,a+n,b+n);
   }
   g.addGroup(start,idx.length-start,j);
  }
  const start=idx.length;
  for(let i=0;i<n;i++){
   const a=4*n+i,b=4*n+(i+1)%n;
   idx.push(a,a+5*n,b,b,a+5*n,b+5*n);
  }
  g.addGroup(start,idx.length-start,0);
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setIndex(idx);g.computeVertexNormals();
  return g;
 });
}
const sat=x=>Math.max(0,Math.min(1,x));
function dolce(x){x=sat(x);return x*x*(3-2*x);}

export function sportello(vernice,{lato=1,tondo=false}={}){
 const g=gruppo(),L=lato<0?-1:1,R=tondo?.085:.0825,r=tondo?R:.045;
 const plate=pozzo(g,vernice,R,r);
 bordo(g,gomma,R+.0004,r+.0004,.0036,.0019);
 const perno=gruppo(g,L*(R+.006),0,.005);
 const anta=gruppo(perno,-L*(R+.006),0,.001);
 mesh(anta,pannello(R-.001,r-.001),[vernice,nero]);
 const sticker=adesivo(anta,0,.098,.065,0,.021,-.0046);
 sticker.rotation.y=PI;
 const braccio=tubo(anta,plastica,[[L*(R-.023),0,-.004],[L*(R-.012),0,-.014],
  [L*(R+.001),0,-.014],[L*(R+.006),0,-.001]],.0048,12,8,'cern'+L+R);
 const cern=cil(perno,nero,.0055,.034,0,0,0,16);
 const pin=disco(anta,acciaio,.0038,.012,-L*(R-.012),0,-.009,12);
 const uncino=box(anta,plastica,.014,.012,.014,0,-.036,-.009,.002);
 const cap=gruppo(g);
 disco(cap,nero,.027,.014,0,0,0);
 disco(cap,plastica,.0255,.003,0,0,.007);
 disco(cap,gomma,.020,.008,0,0,-.010);
 anello(cap,gomma,.022,.0014,0,0,-.006,32,5);
 box(cap,plastica,.045,.009,.012,0,0,.012,.003);
 for(let i=0;i<24;i++){
  const a=TAU*i/24;
  box(cap,nero,.0022,.003,.011,.0268*Math.cos(a),.0268*Math.sin(a),0).rotation.z=a;
 }
 // Cinghia articolata: sezioni condivise, estremi aggiornati in posa.
 const strap=[];
 for(let i=0;i<14;i++)strap.push(cil(g,gomma,.0017,1,0,0,0,6,.0017,true));
 const up=new V(0,1,0),A=new V(),B=new V(),M=new V(),u=new V(),v=new V(),d=new V();
 g.userData.asse=new V(0,-.42,-.907);
 g.userData.bocca=new V(0,0,-.033);
 g.userData.apri=(k,t=0)=>{
  k=sat(k);t=sat(t);
  perno.rotation.y=L*k*105*PI/180;
  plate.visible=k>.002;
  braccio.visible=cern.visible=pin.visible=uncino.visible=k>.025;
  sticker.visible=k>.015;
  const pull=dolce((t-.36)/.31),hang=dolce((t-.61)/.39);
  anta.updateMatrix();perno.updateMatrix();
  A.set(0,-.036,-.016).applyMatrix4(anta.matrix).applyMatrix4(perno.matrix);
  B.set(0,-.063,-.027).applyMatrix4(anta.matrix).applyMatrix4(perno.matrix);
  cap.position.set(0,0,-.023+.061*pull).lerp(B,hang);
  cap.position.y-=.022*Math.sin(PI*hang);
  cap.rotation.set(.16*hang,(perno.rotation.y+PI)*hang,-1.5*PI*dolce(t/.53),'YXZ');
  cap.visible=k>.02&&cap.position.z>-.012;
  M.copy(A).lerp(cap.position,.5);
  M.y-=.042-.017*hang;
  M.z+=.016;
  u.copy(A);
  strap.forEach((o,i)=>{
   const f=(i+1)/strap.length;
   v.copy(A).multiplyScalar((1-f)**2).addScaledVector(M,2*f*(1-f)).addScaledVector(cap.position,f*f);
   d.subVectors(v,u);
   o.visible=cap.visible;
   o.position.copy(u).lerp(v,.5);
   o.scale.y=d.length()+.0003;
   o.quaternion.setFromUnitVectors(up,d.normalize());
   u.copy(v);
  });
 };
 g.userData.apri(0,0);
 return g;
}

export function tappoMoto(){
 const g=gruppo(),p=gruppo(g);
 p.rotation.x=-PI/2;
 rondella(p,allu,.065,.034,.006,0,0,.003,48);
 anello(p,acciaio,.0625,.0009,0,0,.006,48,5);
 anello(p,gomma,.035,.002,0,0,.005,40,6);
 const plate=pozzo(p,null,.034,.034,true);
 for(let i=0;i<7;i++){
  const a=TAU*i/7+.22,x=.052*Math.cos(a),y=.052*Math.sin(a);
  disco(p,acciaio,.0048,.0014,x,y,.0064,16);
  disco(p,buio,.0025,.0004,x,y,.0072,6);
 }
 const h=gruppo(p,0,.037,.008),lid=gruppo(h,0,-.037,0);
 cil(h,acciaio,.004,.026,0,0,0,16).rotation.z=PI/2;
 box(lid,allu,.022,.014,.006,0,.032,0,.002);
 disco(lid,allu,.036,.006,0,0,.001,40);
 disco(lid,plastica,.031,.003,0,0,-.003,32);
 anello(lid,acciaio,.030,.001,0,0,.004,40,5);
 disco(lid,acciaio,.012,.003,0,-.004,.005,24);
 disco(lid,cromo,.009,.001,0,-.004,.007,24);
 box(lid,buio,.003,.012,.0007,0,-.004,.0077);
 box(lid,acciaio,.0025,.009,.014,0,-.004,.014);
 box(lid,nero,.009,.028,.022,0,-.004,.030,.004);
 box(lid,plastica,.0094,.019,.009,0,-.004,.031,.001);
 g.userData.asse=new V(0,-1,0);
 g.userData.bocca=new V(0,-.005,0);
 g.userData.apri=k=>{
  k=sat(k);h.rotation.x=-k*100*PI/180;plate.visible=k>.002;
 };
 g.userData.apri(0);
 return g;
}

export function erogatore(){
 const g=gruppo();
 box(g,gomma,.034,.036,.12,0,0,.010,.008);
 for(let i=0;i<9;i++)
  box(g,nero,.035,.003,.003,0,-.015,-.036+i*.011,.001);
 box(g,verde,.052,.061,.092,0,.004,-.074,.014);
 box(g,verde,.046,.048,.057,0,.006,-.028,.011);
 for(let i=0;i<6;i++)
  box(g,verde2,.049,.004,.003,0,.032,-.102+i*.009,.001);
 for(const l of [-1,1]){
  const a=adesivo(g,1,.072,.018,l*.0262,.008,-.074);
  a.rotation.y=l*PI/2;
 }
 // Supporto e leva sotto l'impugnatura.
 tubo(g,nero,[[0,-.013,.064],[0,-.056,.059],[0,-.066,.045],
  [0,-.067,-.038],[0,-.057,-.061],[0,-.019,-.070]],.005,18,8,'guard');
 const leva=gruppo(g,0,-.025,-.054);
 cil(leva,acciaio,.004,.032,0,0,0,12).rotation.z=PI/2;
 box(leva,cromo,.014,.006,.089,0,-.013,.041,.002).rotation.x=.29;
 box(leva,acciaio,.015,.007,.018,0,-.024,.080,.002);
 g.userData.leva=k=>{leva.rotation.x=-.26*sat(k);};
 tratto(g,acciaio,[0,0,.064],[0,-.012,.096],.016,24);
 disco(g,acciaio,.019,.018,0,-.012,.097,6);
 disco(g,nero,.017,.031,0,-.012,.120,24);
 for(let i=0;i<4;i++)anello(g,gomma,.016,.0017,0,-.012,.109+i*.007,24,5);
 disco(g,acciaio,.015,.006,0,-.012,.137,24);
 disco(g,buio,.011,.0003,0,-.012,.1399,24);
 g.userData.tubo=new V(0,-.012,.14);
 const punta=new V(0,-.055,-.30),dir=new V(0,-.42,-.907).normalize();
 const base=punta.clone().addScaledVector(dir,-.13);
 const y=base.y+.0034;
 disco(g,acciaio,.021,.019,0,y,-.119,6);
 disco(g,gomma,.022,.016,0,y,-.132,28);
 for(let i=0;i<4;i++)
  anello(g,gomma,.021+i*.0024,.0028,0,y,-.137-i*.005,28,5);
 disco(g,gomma,.034,.005,0,y,-.157,32,.027);
 tratto(g,allu,[0,y,-.115],[0,y,-.166],.0105,24,true);
 // Raccordo tangente e tratto terminale rettilineo di 130 mm.
 const curva=memo('curvaPistola',()=>{
  const a=new V(0,y,-.166);
  return new T.TubeGeometry(new T.CubicBezierCurve3(a,a.clone().add(new V(0,0,-.006)),
   base.clone().addScaledVector(dir,-.006),base),8,.0105,20,false);
 });
 mesh(g,curva,allu);
 const asta=gruppo(g);
 asta.position.copy(base);
 asta.quaternion.setFromUnitVectors(new V(0,0,1),dir);
 const canna=cil(asta,allu,.0105,.13,0,0,.065,28,.0105,true);
 canna.rotation.x=PI/2;
 const interno=cil(asta,memo('interno',()=>new T.MeshStandardMaterial({
  color:0x202426,roughness:.63,metalness:.4,side:T.BackSide
 })),.0089,.129,0,0,.065,28,.0089,true);
 interno.rotation.x=PI/2;
 disco(asta,buio,.009,.001,0,0,.102,24);
 rondella(asta,allu,.0105,.0089,.0018,0,0,.1291,28);
 const foro=cil(asta,buio,.00155,.00045,0,.01045,.120,12);
 foro.rotation.z=.02;
 const filo=[];
 for(let i=0;i<=90;i++){
  const a=TAU*i/15;
  filo.push([.0114*Math.cos(a),.0114*Math.sin(a),.019+.00046*i]);
 }
 tubo(asta,acciaio,filo,.00085,90,5,'spirale');
 g.userData.punta=punta;
 g.userData.asse=dir;
 return g;
}
