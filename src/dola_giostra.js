// giostra · modello 3D di ChatGPT Astra
// astra
import {BufferGeometry,Float32BufferAttribute,Vector3} from "three";

export function giostra(){
  const PI=Math.PI,T=2*PI,V=(x,y,z)=>new Vector3(x,y,z);
  const group=s=>Object.fromEntries(s.split(" ").map(k=>[k,{p:[],n:[],u:[]}]));
  const base=group("legno oro bianco rosso"),gira=group("legno oro bianco rosso specchio luci"),cavallo=group("bianco rosso oro nero"),pilastro=group("oro specchio");
  const polar=(a,r,y)=>V(r*Math.sin(a),y,r*Math.cos(a));
  const local=(a,x,y,z)=>V(x*Math.cos(a)+z*Math.sin(a),y,z*Math.cos(a)-x*Math.sin(a));
  function tri(g,a,b,c,na,nb,nc){
    const n=b.clone().sub(a).cross(c.clone().sub(a));
    if(n.lengthSq()<1e-16)return;
    n.normalize();
    const d=Math.abs(n.y)>.65?1:Math.abs(n.x)>Math.abs(n.z)?0:2;
    for(const [p,m] of [[a,na],[b,nb],[c,nc]]){
      g.p.push(p.x,p.y,p.z);
      g.n.push(...(m||n).toArray());
      g.u.push(d===0?p.z:p.x,d===1?p.z:p.y);
    }
  }
  function quad(g,a,b,c,d,na,nb,nc,nd){
    tri(g,a,b,c,na,nb,nc);tri(g,a,c,d,na,nc,nd);
  }
  function lathe(g,profile,N=80,start=0,end=T){
    for(let j=1;j<profile.length;j++){
      const [r,y]=profile[j-1],[s,h]=profile[j];
      for(let i=0;i<N;i++){
        const a=start+(end-start)*i/N,b=start+(end-start)*(i+1)/N;
        const normal=t=>polar(t,h-y,y-s*0+y*0).setY(r-s).normalize();
        const A=normal(a),B=normal(b);
        quad(g,polar(a,r,y),polar(b,r,y),polar(b,s,h),polar(a,s,h),A,B,B,A);
      }
    }
  }
  function band(g,r,y,h,w=.035,N=80){
    lathe(g,[[r-w,y],[r,y],[r,y+h],[r-w,y+h]],N);
  }
  function box(g,a,x,y,z,w,h,d){
    const p=[];
    for(let i=0;i<8;i++)p.push(local(a,x+(i&1?1:-1)*w/2,y+(i&2?1:-1)*h/2,z+(i&4?1:-1)*d/2));
    for(const f of [[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[0,1,5,4],[2,6,7,3]])quad(g,...f.map(i=>p[i]));
  }
  function tube(g,points,radii,N=6,cap=true){
    let U;
    const rings=points.map((p,i)=>{
      const t=points[Math.min(i+1,points.length-1)].clone().sub(points[Math.max(0,i-1)]).normalize();
      if(!U)U=Math.abs(t.x)<.85?V(1,0,0):V(0,0,1);
      U=U.clone().addScaledVector(t,-U.dot(t)).normalize();
      const W=t.clone().cross(U),r=typeof radii==="number"?radii:radii[i];
      return Array.from({length:N},(_,k)=>{
        const a=T*k/N,n=U.clone().multiplyScalar(Math.cos(a)).addScaledVector(W,Math.sin(a));
        return [p.clone().addScaledVector(n,r),n];
      });
    });
    for(let j=1;j<rings.length;j++)for(let i=0;i<N;i++){
      const k=(i+1)%N,A=rings[j-1][i],B=rings[j-1][k],C=rings[j][k],D=rings[j][i];
      quad(g,A[0],B[0],C[0],D[0],A[1],B[1],C[1],D[1]);
    }
    if(cap)for(let i=0;i<N;i++){
      const k=(i+1)%N,last=rings.length-1;
      tri(g,points[0],rings[0][k][0],rings[0][i][0]);
      tri(g,points[last],rings[last][i][0],rings[last][k][0]);
    }
  }
  function oval(g,c,rx,ry,rz,N=8,M=4,a=0){
    const ring=(i,j)=>{
      const t=T*i/N,b=PI*(j/M-.5),x=Math.sin(t)*Math.cos(b),y=Math.sin(b),z=Math.cos(t)*Math.cos(b);
      return [local(a,x*rx,y*ry,z*rz).add(c),local(a,x/rx,y/ry,z/rz).normalize()];
    };
    for(let j=0;j<M;j++)for(let i=0;i<N;i++){
      const A=ring(i,j),B=ring(i+1,j),C=ring(i+1,j+1),D=ring(i,j+1);
      quad(g,A[0],B[0],C[0],D[0],A[1],B[1],C[1],D[1]);
    }
  }
  function frame(g,a,r,y,w,h,t,d,N=16){
    const p=[];
    for(let i=0;i<=N;i++){
      const b=T*i/N;
      p.push(local(a,w*Math.sin(b),y+h*Math.cos(b),r));
    }
    tube(g,p,t,d,false);
  }

  // Fixed steps and revolving timber deck
  lathe(base.legno,[[0,0],[5.16,0],[5.21,.035],[5.21,.145],[5.18,.175],[4.99,.175],[4.99,.31],[4.96,.34],[0,.34]],100);
  band(base.oro,5.218,.108,.028,.022,100);
  band(base.rosso,5.003,.19,.105,.025,100);
  band(base.oro,5.012,.29,.025,.02,100);
  for(let i=0;i<60;i++){
    const a=T*i/60;
    box(base.bianco,a,0,.238,5.008,.026,.072,.012);
  }
  lathe(gira.legno,[[0,.345],[4.91,.345],[4.96,.38],[4.96,.51],[4.93,.55],[0,.55]],100);
  band(gira.rosso,4.968,.386,.103,.022,100);
  band(gira.oro,4.978,.49,.032,.025,100);
  for(let i=0;i<50;i++){
    const x0=-4.9+i*.196+.003,x1=x0+.19;
    const z0=Math.sqrt(Math.max(0,4.91**2-x0*x0)),z1=Math.sqrt(Math.max(0,4.91**2-x1*x1));
    const a=V(x0,.566,-z0),b=V(x0,.566,z0),c=V(x1,.566,z1),d=V(x1,.566,-z1);
    quad(gira.legno,a,b,c,d);
    for(const [u,v] of [[a,d],[d,c],[c,b],[b,a]])quad(gira.legno,u,v,v.clone().setY(.55),u.clone().setY(.55));
  }

  // Mirrored drum and gilded pilasters
  lathe(gira.rosso,[[0,.565],[1.43,.565],[1.48,.63],[1.48,.78],[1.34,.9],[1.26,1.05],[1.26,4.59],[1.4,4.76],[1.48,4.88],[1.48,5.04],[0,5.04]],60);
  for(const [r,y,h] of [[1.49,.65,.065],[1.4,.84,.05],[1.31,1,.065],[1.31,4.54,.065],[1.44,4.74,.06],[1.5,4.9,.075]])band(gira.oro,r,y,h,.075,60);
  for(let i=0;i<10;i++){
    const a=T*i/10,b=a+PI/10;
    box(gira.bianco,a,0,2.805,1.257,.755,3.43,.075);
    box(gira.rosso,a,0,2.805,1.304,.68,3.28,.035);
    oval(gira.specchio,polar(a,1.332,2.805),.293,1.285,.026,16,6,a);
    frame(gira.oro,a,1.354,2.805,.304,1.305,.034,5,20);
    for(const y of [1.32,4.29]){
      oval(gira.oro,polar(a,1.35,y),.133,.118,.043,8,3,a);
      oval(gira.rosso,polar(a,1.39,y),.063,.059,.022,6,3,a);
    }
    tube(pilastro.oro,[polar(b,1.345,.91),polar(b,1.345,1.12),polar(b,1.345,1.22),polar(b,1.345,4.39),polar(b,1.345,4.52),polar(b,1.345,4.73)],[.095,.108,.065,.065,.108,.095],8);
    box(pilastro.specchio,b,0,2.805,1.413,.054,3.08,.015);
  }

  // Radial ceiling, striped crown and scalloped fascia
  const sectors=20,S=6;
  for(let i=0;i<sectors;i++){
    const a=T*i/sectors,b=T*(i+1)/sectors,g=i%2?gira.rosso:gira.bianco;
    lathe(g,[[5.43,5.18],[5.46,5.32],[5.31,5.48],[4.8,5.72],[3.75,6.08],[2.5,6.43],[1.3,6.76],[.53,7.035],[.16,7.17]],S,a,b);
    lathe(i%2?gira.bianco:gira.legno,[[.15,5.25],[1.4,5.15],[5.43,5.18]],S,a,b);
    tube(gira.oro,[[5.445,5.29],[5.33,5.49],[4.8,5.74],[3.75,6.1],[2.5,6.45],[1.3,6.78],[.53,7.055],[.16,7.19]].map(([r,y])=>polar(a,r,y)),.027,5,false);
    tube(gira.oro,[polar(a,1.38,5.1),polar(a,5.39,5.125)],.045,6);
    const edge=[];
    for(let j=0;j<=S;j++){
      const t=a+(b-a)*j/S,y=4.83-.32*Math.sin(PI*j/S);
      edge.push(polar(t,5.465,y));
      if(j===0)continue;
      const u=a+(b-a)*(j-1)/S,v=4.83-.32*Math.sin(PI*(j-1)/S);
      quad(g,polar(u,5.44,v),polar(t,5.44,y),polar(t,5.44,5.23),polar(u,5.44,5.23));
      quad(gira.bianco,polar(t,5.36,y),polar(u,5.36,v),polar(u,5.36,5.18),polar(t,5.36,5.18));
      quad(gira.oro,polar(u,5.36,v),polar(t,5.36,y),polar(t,5.44,y),polar(u,5.44,v));
    }
    tube(gira.oro,edge,.035,5,false);
    const m=(a+b)/2;
    oval(gira.oro,polar(m,5.452,4.91),.257,.188,.052,10,4,m);
    oval(i%2?gira.bianco:gira.rosso,polar(m,5.493,4.91),.193,.134,.034,10,4,m);
    for(let j=0;j<5;j++){
      const t=a+(b-a)*(j+.5)/5;
      oval(gira.luci,polar(t,5.468,5.265),.048,.048,.045,5,3,t);
    }
    for(let j=1;j<=3;j++){
      const t=a+(b-a)*j/4;
      oval(gira.luci,polar(t,5.485,4.91-.32*Math.sin(PI*j/4)),.041,.041,.045,5,3,t);
    }
  }
  band(gira.oro,5.47,5.19,.041,.085,120);
  band(gira.oro,5.465,5.316,.035,.075,120);
  lathe(gira.oro,[[0,7.08],[.26,7.08],[.28,7.15],[.19,7.22],[.105,7.26],[.105,7.32],[0,7.32]],32);
  oval(gira.oro,V(0,7.375,0),.125,.125,.125,12,6);

  // Jumping horse, facing +Z
  const H=cavallo;
  function loft(g,rows,N=10){
    const rings=rows.map(([z,y,w,h],j)=>Array.from({length:N},(_,i)=>{
      const a=T*i/N,x=Math.cos(a),q=Math.sin(a);
      const prev=rows[Math.max(0,j-1)],next=rows[Math.min(rows.length-1,j+1)];
      const dz=next[0]-prev[0],dy=next[1]-prev[1],dw=next[2]-prev[2],dh=next[3]-prev[3];
      const n=V(x*h*dz,q*w*dz,-x*x*h*dw-q*w*(dy+q*dh)).normalize();
      return [V(x*w,y+q*h,z),n];
    }));
    for(let j=1;j<rings.length;j++)for(let i=0;i<N;i++){
      const k=(i+1)%N,A=rings[j-1][i],B=rings[j-1][k],C=rings[j][k],D=rings[j][i];
      quad(g,A[0],B[0],C[0],D[0],A[1],B[1],C[1],D[1]);
    }
    for(const j of [0,rows.length-1]){
      const [z,y]=rows[j];
      for(let i=0;i<N;i++){
        const a=rings[j][i][0],b=rings[j][(i+1)%N][0];
        tri(g,V(0,y,z),j?a:b,j?b:a);
      }
    }
  }
  loft(H.bianco,[[-.72,1.49,.07,.095],[-.63,1.51,.205,.226],[-.45,1.52,.265,.29],[-.19,1.49,.248,.278],[.08,1.48,.234,.266],[.31,1.52,.254,.303],[.49,1.57,.196,.243],[.56,1.6,.096,.135]],10);
  tube(H.bianco,[V(0,1.51,.31),V(0,1.72,.4),V(0,1.94,.48),V(0,2.09,.61)],[.224,.216,.162,.13],9);
  loft(H.bianco,[[.48,2.086,.092,.116],[.59,2.09,.156,.176],[.716,2.045,.144,.158],[.84,1.964,.111,.117],[.967,1.905,.108,.092],[1.012,1.9,.069,.061]],8);
  for(const s of [-1,1]){
    tube(H.bianco,[V(s*.077,2.18,.575),V(s*.091,2.285,.552),V(s*.105,2.36,.573)],[.053,.038,.006],5);
    oval(H.nero,V(s*.14,2.086,.704),.021,.031,.034,5,3);
    oval(H.nero,V(s*.083,1.927,.978),.016,.019,.023,5,3);
    const fore=s===1?[V(.155,1.52,.335),V(.174,1.235,.47),V(.18,1.125,.66),V(.18,.93,.557),V(.18,.871,.55)]:[V(-.155,1.53,.34),V(-.17,1.29,.49),V(-.18,1.22,.713),V(-.18,1.06,.821),V(-.18,1.018,.857)];
    const hind=s===1?[V(.15,1.54,-.46),V(.178,1.26,-.35),V(.18,1.04,-.62),V(.18,.79,-.755),V(.18,.736,-.733)]:[V(-.15,1.54,-.48),V(-.173,1.26,-.407),V(-.18,1.08,-.713),V(-.18,.996,-.924),V(-.18,.953,-.946)];
    for(const [p,r] of [[fore,[.112,.082,.067,.043,.052]],[hind,[.14,.11,.064,.043,.054]]]){
      tube(H.bianco,p,r,6,false);
      const q=p[4];
      tube(H.nero,[q,q.clone().add(V(0,-.074,.022))],[.054,.067],6);
    }
    tube(H.rosso,[V(s*.126,2.176,.58),V(s*.151,2.06,.653),V(s*.121,1.946,.855),V(s*.103,1.89,.925)],.015,4,false);
    tube(H.nero,[V(s*.114,1.92,.887),V(s*.19,1.775,.56),V(s*.213,1.714,.19)],.012,4,false);
    oval(H.oro,V(s*.124,1.923,.872),.024,.033,.033,5,3);
  }
  tube(H.nero,[V(0,1.625,-.6),V(0,1.63,-.795),V(.024,1.48,-.956),V(.048,1.25,-1.035),V(.072,1.105,-1.145),V(.083,1.08,-1.225)],[.073,.093,.092,.07,.045,.009],6);
  tube(H.nero,[V(0,1.718,.192),V(0,1.884,.247),V(0,2.081,.34),V(0,2.222,.472),V(0,2.247,.622),V(0,2.189,.722)],[.059,.08,.08,.077,.055,.013],6);
  tube(H.rosso,[V(-.11,1.886,.908),V(-.102,1.975,.916),V(0,2.007,.92),V(.102,1.975,.916),V(.11,1.886,.908)],.017,4,false);
  oval(H.rosso,V(0,1.706,-.094),.285,.123,.336,10,4);
  oval(H.nero,V(0,1.792,-.107),.229,.089,.265,8,4);
  for(const s of [-1,1]){
    tube(H.oro,[V(s*.214,1.735,-.337),V(s*.267,1.612,-.245),V(s*.27,1.536,-.074),V(s*.259,1.635,.143)],.018,4,false);
    tube(H.nero,[V(s*.226,1.754,-.024),V(s*.286,1.41,.006)],.018,4,false);
    tube(H.oro,[V(s*.286,1.429,.006),V(s*.292,1.32,-.059),V(s*.292,1.303,.079),V(s*.286,1.429,.006)],.013,4,false);
  }
  tube(H.oro,[V(0,.35,0),V(0,5.36,0)],.034,8);
  for(const y of [1.145,1.91])tube(H.oro,[V(0,y-.045,0),V(0,y,0),V(0,y+.045,0)],[.036,.061,.036],6,false);

  const posti=Array.from({length:20},(_,i)=>({a:T*(i%10)/10+(i>=10?PI/10:0),r:i<10?4.035:2.545,fase:T*(i%10)/5+(i>=10?PI:0)}));
  let triangles=0;
  for(const collection of [base,gira,cavallo,pilastro])for(const key of Object.keys(collection)){
    const {p,n,u}=collection[key],geometry=new BufferGeometry();
    geometry.setAttribute("position",new Float32BufferAttribute(p,3));
    geometry.setAttribute("normal",new Float32BufferAttribute(n,3));
    geometry.setAttribute("uv",new Float32BufferAttribute(u,2));
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    triangles+=p.length/9;
    collection[key]=geometry;
  }
  if(triangles>38000)throw new RangeError(`giostra: ${triangles} triangles`);
  return {base,gira,cavallo,posti,pilastro,raggio:5.5};
}