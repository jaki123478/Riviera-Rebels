// spiaggia · modello 3D di ChatGPT Astra
// astra
import {BufferGeometry,Float32BufferAttribute,Vector3} from "three";

const V=(x,y,z)=>new Vector3(x,y,z),Y=V(0,1,0),X=V(1,0,0),Z=V(0,0,1),TAU=Math.PI*2;
const polar=(r,a,y)=>V(r*Math.cos(a),y,r*Math.sin(a));

function kit(names){
 const data=Object.fromEntries(names.map(k=>[k,{p:[],n:[],u:[]}]));
 function tri(k,a,b,c,na,nb,nc){
  const d=data[k],e=b.clone().sub(a),f=c.clone().sub(a),n=e.clone().cross(f);
  if(n.lengthSq()<1e-20)return;
  n.normalize();
  const t=e.clone().normalize(),s=n.clone().cross(t);
  for(const [p,m] of [[a,na||n],[b,nb||n],[c,nc||n]]){
   d.p.push(p.x,p.y,p.z);d.n.push(m.x,m.y,m.z);
   d.u.push(p.dot(t),p.dot(s));
  }
 }
 function q(k,a,b,c,d,na,nb,nc,nd){
  tri(k,a,b,c,na,nb,nc);tri(k,a,c,d,na,nc,nd);
 }
 function basis(v){
  const u=(Math.abs(v.y)<.94?Y:X).clone().cross(v).normalize();
  return [u,v.clone().cross(u).normalize()];
 }
 function loft(k,rings,closed=true,smooth=true){
  const n=rings[0].length,m=rings.length;
  const normals=smooth?rings.map((r,j)=>r.map((p,i)=>{
   const a=r[(i+1)%n].clone().sub(r[(i+n-1)%n]);
   const b=rings[Math.min(j+1,m-1)][i].clone().sub(rings[Math.max(0,j-1)][i]);
   return a.cross(b).normalize();
  })):null;
  for(let j=0;j<m-1;j++)for(let i=0;i<n;i++){
   const h=(i+1)%n,a=rings[j],b=rings[j+1];
   if(smooth)q(k,a[i],a[h],b[h],b[i],normals[j][i],normals[j][h],normals[j+1][h],normals[j+1][i]);
   else q(k,a[i],a[h],b[h],b[i]);
  }
  if(closed){
   const a=rings[0],b=rings[m-1];
   for(let i=1;i<n-1;i++){
    tri(k,a[0],a[i+1],a[i]);tri(k,b[0],b[i],b[i+1]);
   }
  }
 }
 function tube(k,points,r,n=8,caps=true){
  let u;
  const rings=points.map((p,j)=>{
   const v=points[Math.min(j+1,points.length-1)].clone().sub(points[Math.max(0,j-1)]).normalize();
   if(!u)u=basis(v)[0];
   else u=u.clone().addScaledVector(v,-u.dot(v)).normalize();
   const w=v.clone().cross(u),rr=Array.isArray(r)?r[j]:r;
   return Array.from({length:n},(_,i)=>{
    const a=TAU*i/n;
    return p.clone().addScaledVector(u,rr*Math.cos(a)).addScaledVector(w,rr*Math.sin(a));
   });
  });
  loft(k,rings,caps);
 }
 function rod(k,a,b,r,n=8,caps=true){tube(k,[a,b],r,n,caps)}
 function block(k,c,w,h,d,u=X,v=Y,t=Z){
  const p=(a,b,e)=>c.clone().addScaledVector(u,a*w/2).addScaledVector(v,b*h/2).addScaledVector(t,e*d/2);
  loft(k,[-1,1].map(e=>[p(-1,-1,e),p(1,-1,e),p(1,1,e),p(-1,1,e)]),true,false);
 }
 function box(k,x,y,z,w,h,d){block(k,V(x,y,z),w,h,d)}
 function beam(k,a,b,w,h=w,ref=X){
  const t=b.clone().sub(a),l=t.length();t.normalize();
  let u=ref.clone().addScaledVector(t,-ref.dot(t));
  if(u.lengthSq()<1e-8)u=basis(t)[0];else u.normalize();
  block(k,a.clone().lerp(b,.5),w,h,l,u,t.clone().cross(u),t);
 }
 function pad(k,a,b,w,h,r=.025){
  const t=b.clone().sub(a).normalize(),u=X,v=t.clone().cross(u).normalize();
  const ring=(p,inset)=>{
   const out=[];
   for(let j=0;j<4;j++){
    const sx=j===0||j===3?1:-1,sy=j<2?1:-1;
    for(let i=0;i<3;i++){
     const angle=(j+i/2)*Math.PI/2;
     out.push(p.clone().addScaledVector(u,sx*(w/2-r)+(r-inset)*Math.cos(angle)).addScaledVector(v,sy*(h/2-r)+(r-inset)*Math.sin(angle)));
    }
   }
   return out;
  };
  const f=r*.45;
  loft(k,[ring(a,f),ring(a.clone().addScaledVector(t,f),0),ring(b.clone().addScaledVector(t,-f),0),ring(b,f)]);
 }
 function finish(){
  const result={};
  for(const [k,d] of Object.entries(data)){
   const g=new BufferGeometry();
   g.setAttribute("position",new Float32BufferAttribute(d.p,3));
   g.setAttribute("normal",new Float32BufferAttribute(d.n,3));
   g.setAttribute("uv",new Float32BufferAttribute(d.u,2));
   result[k]=g;
  }
  return result;
 }
 return {tri,q,loft,tube,rod,box,block,beam,pad,finish};
}

export function ombrellone(aperto=true){
 const {q,rod,tube,finish}=kit(["telo","legno","acciaio"]);
 const L="legno",A="acciaio",T="telo";
 rod(L,V(0,0,0),V(0,2.38,0),.023,12);
 rod(A,V(0,.01,0),V(0,.23,0),.028,10);
 rod(A,V(0,1.08,0),V(0,1.18,0),.027,10);
 const hub=aperto?1.87:1.26;
 rod(A,V(0,hub-.045,0),V(0,hub+.045,0),.044,10);
 tube(L,[V(0,2.37,0),V(0,2.42,0),V(0,2.455,0)],[.045,.047,.016],10);
 const N=10;
 for(let i=0;i<N;i++){
  const a=TAU*i/N,b=TAU*(i+1)/N;
  if(aperto){
   const point=(angle,j,mid=false)=>{
    const r=[.035,.49,.92,1.25][j];
    return polar(r*(mid?.966:1),angle,[2.39,2.305,2.15,1.99][j]-(mid?[0,.012,.024,.035][j]:0));
   };
   const rows=[0,1,2,3].map(j=>[point(a,j),point((a+b)/2,j,true),point(b,j)]);
   for(let j=0;j<3;j++)for(let h=0;h<2;h++)
    q(T,rows[j][h],rows[j][h+1],rows[j+1][h+1],rows[j+1][h]);
   const edge=rows[3],hem=edge.map((p,j)=>p.clone().add(V(0,j===1?-.144:-.105,0)));
   for(let h=0;h<2;h++)q(T,edge[h],edge[h+1],hem[h+1],hem[h]);
   const rib=rows.map(row=>row[0].clone().add(V(0,-.013,0)));
   tube(A,rib,.008,4,false);
   rod(A,polar(.033,a,hub),rib[1],.007,4,false);
  }else{
   const rows=[[.035,2.39],[.105,2.04],[.145,1.53],[.19,1.13]].map(([r,y],j)=>[
    polar(r,a,y),polar(r*(j?.57:.95),(a+b)/2,y-(j===3?.055:0)),polar(r,b,y)
   ]);
   for(let j=0;j<3;j++)for(let h=0;h<2;h++)
    q(T,rows[j][h],rows[j][h+1],rows[j+1][h+1],rows[j+1][h]);
   tube(A,rows.map(row=>row[0]),.006,5,false);
   rod(A,polar(.025,a,hub),polar(.115,a,1.66),.006,4,false);
  }
 }
 if(!aperto)rod(T,V(0,1.64,0),V(0,1.705,0),.143,16);
 return finish();
}

export function lettino(){
 const {box,beam,rod,pad,finish}=kit(["legno","tessuto","acciaio"]);
 const L="legno",T="tessuto",A="acciaio";
 for(const s of [-1,1]){
  const x=s*.322;
  box(L,x,.283,.015,.048,.075,1.97);
  for(const z of [-.745,.745]){
   beam(L,V(x,0,z+Math.sign(z)*.072),V(x,.29,z),.052,.065);
   rod(A,V(x-s*.025,.263,z),V(x+s*.031,.263,z),.014,8);
  }
  beam(L,V(x,.326,-.25),V(x,.735,-.89),.044,.05);
  beam(A,V(x,.312,-.78),V(x,.568,-.63),.018,.024);
  rod(A,V(x-s*.026,.327,-.25),V(x+s*.031,.327,-.25),.018,8);
 }
 for(let i=0;i<11;i++)box(L,0,.331,-.19+i*.109,.608,.025,.096);
 for(let i=0;i<6;i++){
  const t=(i+.5)/6;
  const c=V(0,.341+.409*t,-.25-.64*t),v=V(0,.409,-.64).normalize();
  beam(L,c.clone().addScaledVector(v,-.056),c.clone().addScaledVector(v,.056),.61,.024);
 }
 for(const z of [-.77,.76])box(L,0,.223,z,.605,.04,.055);
 pad(T,V(0,.38,-.235),V(0,.38,.982),.624,.078,.028);
 pad(T,V(0,.792,-.865),V(0,.391,-.238),.622,.078,.028);
 pad(T,V(0,.812,-.765),V(0,.716,-.615),.45,.094,.035);
 return finish();
}

export function cabinaMare(){
 const {box,beam,rod,tri,q,finish}=kit(["legno","bianco","telo","ferro"]);
 const L="legno",B="bianco",T="telo",F="ferro";
 box(L,0,.105,0,1.53,.125,1.54);
 for(const x of [-.65,.65])for(const z of [-.65,.65]){
  box(L,x,.055,z,.115,.11,.115);
  box(B,x,1.224,z,.103,2.13,.103);
 }
 for(let i=0;i<13;i++){
  const p=(i-6)*.1,k=i%2?T:B;
  box(k,p,1.201,-.656,.096,2.064,.038);
  for(const s of [-1,1])box(k,s*.656,1.201,p,.038,2.064,.096);
 }
 for(const s of [-1,1]){
  for(let i=0;i<2;i++)box(i?B:T,s*(.493+.092*i),1.2,.654,.089,2.06,.04);
  box(B,s*.442,1.213,.689,.068,2.09,.07);
  box(B,s*.676,.225,0,.052,.11,1.39);
  box(B,s*.676,2.195,0,.052,.112,1.4);
 }
 for(let i=0;i<9;i++)box(i%2?T:B,(i-4)*.088,1.153,.688,.085,1.941,.044);
 for(const y of [.271,1.994])box(B,0,y,.722,.795,.095,.032);
 for(const x of [-.367,.367])box(B,x,1.134,.722,.06,1.65,.032);
 box(B,0,2.18,.682,1.37,.11,.08);
 box(B,0,.161,.711,.9,.044,.16);
 for(const y of [.39,1.83]){
  box(F,-.382,y,.747,.142,.037,.012);
  rod(F,V(-.41,y-.037,.749),V(-.41,y+.037,.749),.012,8);
 }
 box(F,.305,1.115,.72,.045,.147,.015);
 rod(F,V(.305,1.136,.724),V(.305,1.136,.779),.015,8);
 rod(F,V(.305,1.136,.779),V(.201,1.136,.779),.012,8);
 for(const s of [-1,1]){
  const z=s*.665;
  const a=V(-.697,2.22,z),b=V(.697,2.22,z),c=V(0,2.64,z);
  if(s>0)tri(B,a,b,c);else tri(B,b,a,c);
  box(B,0,2.24,z,1.458,.082,.092);
  for(const h of [-1,1])beam(B,V(0,2.665,s*.774),V(h*.798,2.204,s*.774),.065,.085,Z);
 }
 for(const s of [-1,1]){
  beam(T,V(0,2.651,0),V(s*.793,2.194,0),1.54,.063,Z);
  for(let i=0;i<6;i++){
   const z=(i-2.5)*.24;
   beam(B,V(0,2.688,z),V(s*.787,2.235,z),.018,.017,Z);
  }
 }
 rod(B,V(0,2.679,-.797),V(0,2.679,.797),.046,10);
 for(let i=0;i<4;i++)box(F,0,2.315+i*.048,.684,.32-i*.052,.018,.032);
 return finish();
}

export function torretta(){
 const {box,beam,rod,tube,finish}=kit(["legno","rosso","bianco","acciaio"]);
 const L="legno",R="rosso",B="bianco",A="acciaio";
 for(const s of [-1,1])for(const t of [-1,1]){
  beam(L,V(s*.882,.018,t*.795),V(s*.674,2.289,t*.604),.112,.112);
  box(A,s*.882,.035,t*.795,.15,.07,.15);
  box(B,s*.705,2.744,t*.645,.079,1.022,.079);
  for(const y of [.51,2.09]){
   const x=s*(.882-.208*y/2.29),z=t*(.795-.191*y/2.29);
   rod(A,V(x-s*.061,y,z),V(x+s*.069,y,z),.016,8);
  }
 }
 for(const s of [-1,1]){
  beam(L,V(s*.831,.435,-.755),V(s*.698,2.095,.622),.066,.084);
  beam(L,V(s*.831,.435,.755),V(s*.698,2.095,-.622),.066,.084);
  box(L,s*.703,2.141,0,.111,.163,1.65);
  box(L,0,2.141,s*.685,1.622,.163,.095);
  box(L,s*.835,.459,0,.086,.093,1.535);
  box(L,0,.459,s*.755,1.662,.093,.086);
  box(R,s*.705,3.223,0,.103,.086,1.39);
  box(B,s*.705,2.78,0,.055,.061,1.29);
  for(let i=0;i<5;i++)box(B,s*.705,2.746,(i-2)*.214,.039,.885,.039);
 }
 for(let i=0;i<15;i++)box(L,(i-7)*.105,2.255,0,.099,.063,1.59);
 box(R,0,3.223,-.645,1.462,.086,.103);
 box(B,0,2.78,-.645,1.395,.061,.055);
 for(let i=0;i<6;i++)box(B,(i-2.5)*.212,2.746,-.645,.039,.885,.039);
 for(const s of [-1,1]){
  box(B,s*.359,2.752,.645,.069,.936,.069);
  box(R,s*.533,3.223,.645,.35,.086,.099);
  box(B,s*.533,2.78,.645,.35,.061,.055);
  beam(L,V(s*.303,.019,1.557),V(s*.303,2.283,.706),.074,.095);
  tube(A,[V(s*.303,2.006,.818),V(s*.303,2.56,.613),V(s*.303,2.658,.561),V(s*.303,2.694,.484),V(s*.303,2.694,.368),V(s*.303,2.654,.304),V(s*.303,2.291,.304)],.023,10);
 }
 for(let i=0;i<9;i++){
  const y=.215+i*.244,z=1.557-(y-.019)*.851/2.264;
  box(L,0,y,z,.585,.052,.112);
  for(const s of [-1,1])rod(A,V(s*.331,y,z),V(s*.347,y,z),.014,8);
 }
 for(const s of [-1,1]){
  box(R,s*.815,2.153,0,.046,.202,1.669);
  box(R,0,2.153,s*.813,1.676,.202,.046);
 }
 for(const x of [-.251,.251])for(const z of [-.421,.043])box(L,x,2.525,z,.052,.482,.052);
 for(let i=0;i<5;i++)box(B,0,2.78,-.421+i*.108,.583,.047,.099);
 for(const s of [-1,1])beam(L,V(s*.251,2.756,-.42),V(s*.251,3.265,-.526),.049,.049);
 for(let i=0;i<4;i++)box(R,0,2.879+.106*i,-.445-.022*i,.552,.089,.033);
 for(const s of [-1,1]){
  box(B,s*.705,3.65,-.645,.066,.865,.066);
  box(B,s*.705,3.65,.645,.066,.865,.066);
  beam(B,V(s*.705,3.735,-.645),V(s*.705,4.037,-.343),.046,.046);
  beam(B,V(s*.705,3.735,.645),V(s*.705,4.037,.343),.046,.046);
 }
 for(let i=0;i<12;i++){
  const x=(i-5.5)*.156;
  beam(i%2?B:R,V(x,4.116,-.955),V(x,4.015,.955),.156,.045);
  box(i%2?B:R,x,3.949,.95,.156,.141,.027);
 }
 for(const s of [-1,1])beam(B,V(s*.932,4.111,-.96),V(s*.932,4.011,.96),.045,.086);
 const center=V(.866,2.818,.021),major=.285,minor=.063;
 const ring=(a,b)=>center.clone().add(V(minor*Math.sin(b),(major+minor*Math.cos(b))*Math.cos(a),(major+minor*Math.cos(b))*Math.sin(a)));
 const normal=(a,b)=>V(Math.sin(b),Math.cos(b)*Math.cos(a),Math.cos(b)*Math.sin(a));
 const {q}=Object.assign({},kit);
 const buoy=kit([R,B]);
 for(let i=0;i<40;i++)for(let j=0;j<10;j++){
  const a=TAU*i/40,b=TAU*(i+1)/40,c=TAU*j/10,d=TAU*(j+1)/10;
  buoy.q(i%10<3?B:R,ring(a,c),ring(b,c),ring(b,d),ring(a,d),normal(a,c),normal(b,c),normal(b,d),normal(a,d));
 }
 for(const s of [-1,1]){
  tube(A,[V(.707,2.787,s*.185),V(.844,2.687,s*.185),V(.944,2.687,s*.185),V(.958,2.748,s*.185)],.012,8);
 }
 const rope=[];
 for(let i=0;i<=48;i++){
  const a=TAU*i/48,r=.362+.018*Math.sin(4*a)**2;
  rope.push(V(.879,2.818+r*Math.cos(a),.021+r*Math.sin(a)));
 }
 tube(B,rope,.008,6,false);
 const result=finish(),extra=buoy.finish();
 for(const k of [R,B])for(const attr of ["position","normal","uv"]){
  const a=result[k].getAttribute(attr),b=extra[k].getAttribute(attr),arr=new Float32Array(a.array.length+b.array.length);
  arr.set(a.array);arr.set(b.array,a.array.length);
  result[k].setAttribute(attr,new Float32BufferAttribute(arr,a.itemSize));
 }
 return result;
}

export function pedalo(){
 const {box,beam,rod,tube,loft,pad,q,finish}=kit(["bianco","blu","nero","acciaio"]);
 const B="bianco",U="blu",N="nero",A="acciaio";
 const sections=[
  [-1.76,.115,.21,.407],[-1.69,.216,.11,.445],[-1.49,.304,.035,.465],
  [-1.16,.342,.008,.472],[-.65,.35,0,.468],[.12,.35,0,.47],
  [.76,.336,.014,.488],[1.17,.303,.052,.521],[1.47,.242,.123,.564],
  [1.672,.148,.247,.594],[1.742,.044,.397,.61]
 ];
 for(const s of [-1,1]){
  const x=s*.719;
  const rings=sections.map(([z,w,low,top])=>{
   const profile=[[1,.69],[.993,.84],[.92,.963],[.73,1],[-.73,1],[-.92,.963],[-.993,.84],[-1,.69],[-.95,.42],[-.785,.18],[-.48,.036],[-.2,0],[.2,0],[.48,.036],[.785,.18],[.95,.42]];
   return profile.map(([a,b])=>V(x+a*w,low+b*(top-low),z));
  });
  loft(B,rings);
  for(const h of [-1,1]){
   const path=sections.map(([z,w,low,top])=>V(x+h*w,low+.735*(top-low),z));
   tube(U,path,.021,7);
  }
  const ridge=sections.slice(1,-1).map(([z,w,low,top])=>V(x+s*w*.72,top+.011,z));
  tube(B,ridge,.025,8);
 }
 box(B,0,.344,-.055,1.251,.149,2.739);
 box(U,0,.425,-.066,1.162,.037,2.57);
 for(let i=0;i<13;i++)box(B,0,.447,-1.225+i*.192,1.055,.019,.016);
 for(const s of [-1,1]){
  const x=s*.348;
  pad(B,V(x,.565,-.965),V(x,.565,-.281),.592,.238,.092);
  pad(U,V(x,.715,-.902),V(x,.715,-.268),.57,.087,.038);
  pad(B,V(x,1.093,-1.009),V(x,.68,-.828),.593,.145,.061);
  pad(U,V(x,1.064,-.921),V(x,.745,-.782),.551,.077,.034);
  for(const h of [-1,1]){
   const p=x+h*.15;
   rod(A,V(p,.497,.163),V(p,.647,.163),.013,8);
   box(N,p,.655,.163,.147,.046,.113);
   for(let i=0;i<3;i++)box(N,p,.681,.13+i*.033,.132,.009,.009);
  }
  rod(A,V(x-.183,.496,.163),V(x+.183,.496,.163),.02,10);
  rod(N,V(x-.052,.496,.163),V(x+.052,.496,.163),.061,12);
  for(const z of [-1.128,.88]){
   tube(A,[V(s*.796,.475,z-.172),V(s*.796,.58,z-.172),V(s*.796,.622,z-.125),V(s*.796,.622,z+.125),V(s*.796,.58,z+.172),V(s*.796,.475,z+.172)],.018,8);
  }
 }
 pad(B,V(0,.597,-1.37),V(0,.597,-1.059),1.38,.29,.086);
 box(U,0,.766,-1.221,1.275,.05,.277);
 rod(A,V(0,.458,-.101),V(0,.911,.018),.024,10);
 rod(N,V(-.163,.907,.017),V(.163,.907,.017),.024,10);
 for(const s of [-1,1])rod(N,V(s*.107,.907,.017),V(s*.188,.907,.017),.032,10);
 const wheel=[];
 for(let i=0;i<=24;i++){
  const a=TAU*i/24;
  wheel.push(V(0,.281+.244*Math.cos(a),1.062+.244*Math.sin(a)));
 }
 tube(N,wheel,.024,6,false);
 rod(A,V(-.343,.281,1.062),V(.343,.281,1.062),.034,10);
 for(let i=0;i<8;i++){
  const a=TAU*i/8,dir=V(0,Math.cos(a),Math.sin(a)),c=V(0,.281,1.062);
  beam(U,c.clone().addScaledVector(dir,.061),c.clone().addScaledVector(dir,.252),.472,.029);
 }
 pad(B,V(0,.575,.72),V(0,.575,1.395),.682,.247,.096);
 for(const s of [-1,1]){
  const x=.598+s*.219;
  beam(A,V(x,.474,-1.252),V(x,1.79,-.696),.035,.04);
  beam(A,V(x,.475,-.269),V(x,1.758,-.696),.035,.04);
  tube(A,[V(x,.49,-1.252),V(x,1.776,-.696),V(x,1.936,-.623),V(x,1.993,-.544),V(x,1.993,-.422),V(x,1.91,-.355),V(x,1.742,-.319)],.022,9);
 }
 for(let i=0;i<6;i++){
  const t=(i+1)/7;
  box(U,.598,.474+1.316*t,-1.252+.556*t,.447,.041,.108);
 }
 const path=[[-.751,1.782],[-.587,1.782],[-.432,1.774],[-.296,1.735],[-.152,1.642],[.035,1.478],[.263,1.259],[.532,1.024],[.825,.821],[1.083,.706],[1.326,.663],[1.552,.651],[1.769,.654],[1.91,.677]];
 const profile=[[-.264,.129],[-.259,.155],[-.241,.166],[-.222,.155],[-.212,.127],[-.202,.061],[-.184,.028],[-.154,.013],[-.101,.006],[0,0],[.101,.006],[.154,.013],[.184,.028],[.202,.061],[.212,.127],[.222,.155],[.241,.166],[.259,.155],[.264,.129],[.249,.027],[.218,-.018],[.17,-.036],[0,-.048],[-.17,-.036],[-.218,-.018],[-.249,.027]].reverse();
 const slide=path.map(([z,y],i)=>{
  const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)];
  const n=V(0,b[0]-a[0],a[1]-b[1]).normalize();
  return profile.map(([x,h])=>V(.598+x,y,z).addScaledVector(n,h));
 });
 loft(U,slide);
 for(const s of [-1,1]){
  const edge=path.map(([z,y],i)=>{
   const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)];
   return V(.598+s*.241,y,z).addScaledVector(V(0,b[0]-a[0],a[1]-b[1]).normalize(),.166);
  });
  tube(B,edge,.012,6);
  rod(A,V(.598+s*.17,.476,.548),V(.598+s*.17,.98,.538),.022,8);
 }
 return finish();
}