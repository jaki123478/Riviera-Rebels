// skatepark · modello 3D di ChatGPT Astra
// astra
import * as T from "three";

export function skatepark(){
  const V=T.Vector3, pi=Math.PI, tau=2*pi;
  const cemento=[],acciaio=[],legno=[],vernice=[],solidi=[];
  const grid=new Map(),cell=.5;
  const key=(x,z)=>Math.floor(x/cell)*256+Math.floor(z/cell);
  const v=(x,y,z)=>new V(x,y,z);
  function tri(g,a,b,c,ride=false,na,nb,nc){
    const n=b.clone().sub(a).cross(c.clone().sub(a));
    if(n.lengthSq()<1e-18)return;
    n.normalize();
    if(ride&&n.y<0){[b,c]=[c,b];[nb,nc]=[nc,nb];n.negate()}
    const axis=Math.abs(n.y)>.55?1:Math.abs(n.x)>Math.abs(n.z)?0:2;
    for(const [p,q] of [[a,na],[b,nb],[c,nc]]){
      const s=q||n;
      g.push(p.x,p.y,p.z,s.x,s.y,s.z,axis===0?p.z:p.x,axis===1?p.z:p.y);
    }
    if(!ride||n.y<1e-9)return;
    const t=[a.x,a.z,b.x-a.x,b.z-a.z,c.x-a.x,c.z-a.z,a.y,b.y-a.y,c.y-a.y];
    t.push(1/(t[2]*t[5]-t[3]*t[4]));
    for(let i=Math.floor(Math.min(a.x,b.x,c.x)/cell);i<=Math.floor(Math.max(a.x,b.x,c.x)/cell);i++)
      for(let j=Math.floor(Math.min(a.z,b.z,c.z)/cell);j<=Math.floor(Math.max(a.z,b.z,c.z)/cell);j++){
        const k=i*256+j;
        if(!grid.has(k))grid.set(k,[]);
        grid.get(k).push(t);
      }
  }
  function quad(g,a,b,c,d,ride=false,A,B,C,D){
    tri(g,a,b,c,ride,A,B,C);
    tri(g,a,c,d,ride,A,C,D);
  }
  function quota(x,z){
    let h=-Infinity;
    for(const t of grid.get(key(x,z))||[]){
      const X=x-t[0],Z=z-t[1],u=(X*t[5]-Z*t[4])*t[9],w=(Z*t[2]-X*t[3])*t[9];
      if(u>=-1e-8&&w>=-1e-8&&u+w<=1.00000001)
        h=Math.max(h,t[6]+u*t[7]+w*t[8]);
    }
    return h===-Infinity?0:h;
  }
  function box(g,x,y,z,w,h,d,ride=false){
    const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2,l=y-h/2,r=y+h/2;
    const p=[v(a,l,c),v(b,l,c),v(b,l,e),v(a,l,e)],q=p.map(s=>v(s.x,r,s.z));
    quad(g,q[0],q[3],q[2],q[1],ride);
    quad(g,...p);
    for(let i=0;i<4;i++){const j=(i+1)%4;quad(g,p[i],q[i],q[j],p[j])}
  }
  function tube(g,path,r,N=10,closed=false){
    let prev,first,last;
    const m=path.length;
    for(let i=0;i<m;i++){
      const p=path[i],a=path[closed?(i+m-1)%m:Math.max(0,i-1)],b=path[closed?(i+1)%m:Math.min(m-1,i+1)];
      const t=b.clone().sub(a).normalize();
      let u=last?last.clone().addScaledVector(t,-last.dot(t)):new V().crossVectors(t,Math.abs(t.y)<.9?v(0,1,0):v(1,0,0));
      if(u.lengthSq()<1e-10)u.crossVectors(t,v(0,0,1));
      u.normalize();last=u;
      const w=new V().crossVectors(t,u),ring=[];
      for(let j=0;j<N;j++){
        const f=tau*j/N,n=u.clone().multiplyScalar(Math.cos(f)).addScaledVector(w,Math.sin(f));
        ring.push([p.clone().addScaledVector(n,r),n]);
      }
      if(!i)first=ring;
      if(prev)join(prev,ring);
      prev=ring;
    }
    function join(a,b){
      for(let j=0;j<N;j++){
        const k=(j+1)%N;
        quad(g,a[j][0],a[k][0],b[k][0],b[j][0],false,a[j][1],a[k][1],b[k][1],b[j][1]);
      }
    }
    if(closed)join(prev,first);
    else for(let j=0;j<N;j++){
      const k=(j+1)%N;
      tri(g,path[0],first[k][0],first[j][0]);
      tri(g,path[m-1],prev[j][0],prev[k][0]);
    }
  }
  const rod=(a,b,r=.028,n=10)=>tube(acciaio,[a,b],r,n);
  function solid(x,z,w,d,h){solidi.push({x,z,w,d,h})}
  function floor(x0,x1,z0,z1){
    quad(cemento,v(x0,0,z0),v(x0,0,z1),v(x1,0,z1),v(x1,0,z0),true);
  }

  // Slab and kidney bowl
  const cx=-7.8,cz=-3.6,rx=5.8,rz=5.1;
  floor(-15,cx-rx,-10,10);
  floor(cx+rx,15,-10,10);
  floor(cx-rx,cx+rx,-10,cz-rz);
  floor(cx-rx,cx+rx,cz+rz,10);
  const N=128,outline=[],outer=[],rings=[],normals=[];
  for(let i=0;i<N;i++){
    const side=Math.floor(i/32),s=(i%32)/16-1;
    const [X,Z]=[[1,s],[-s,1],[-1,-s],[s,-1]][side];
    const a=Math.atan2(Z,X),c=Math.cos(a),q=Math.sin(a);
    const f=1-.23*Math.exp(-Math.pow((c+.12)/.37,2))*Math.max(0,-q)+.065*Math.cos(3*a);
    outline.push(v(cx+4.65*c*f,0,cz+3.72*q*f+.38*c*c));
    outer.push(v(cx+rx*X,0,cz+rz*Z));
  }
  for(let j=0;j<=32;j++){
    const a=j*pi/64,k=1-.54*(1-Math.cos(a)),y=-1.8*Math.sin(a);
    rings.push(outline.map(p=>v(cx+(p.x-cx)*k,y,cz+(p.z-cz)*k)));
  }
  for(let j=0;j<=32;j++){
    normals[j]=[];
    for(let i=0;i<N;i++){
      const t=rings[j][(i+1)%N].clone().sub(rings[j][(i+N-1)%N]);
      const a=j*pi/64,p=outline[i];
      const d=v(-.54*(p.x-cx)*Math.sin(a),-1.8*Math.cos(a),-.54*(p.z-cz)*Math.sin(a));
      const n=d.cross(t).normalize();
      if(n.y<0)n.negate();
      if(j===0)n.set(-t.z,0,t.x).normalize();
      normals[j].push(n);
    }
  }
  for(let i=0;i<N;i++){
    const k=(i+1)%N;
    quad(cemento,outer[i],outer[k],outline[k],outline[i],true);
    for(let j=0;j<32;j++){
      const a=rings[j],b=rings[j+1],A=normals[j],B=normals[j+1];
      quad(cemento,a[i],a[k],b[k],b[i],true,A[i],A[k],B[k],B[i]);
    }
    tri(cemento,rings[32][i],rings[32][k],v(cx,-1.8,cz),true);
  }
  tube(acciaio,outline.map(p=>v(p.x,.012,p.z)),.032,10,true);

  // Quarter pipes and bank ramps
  function ramp(x,z,dx,dz,width,H,R,deck,curve){
    const P=(u,y,s)=>v(x+dx*u-dz*s,y,z+dz*u+dx*s);
    const profile=[],W=width/2;
    if(curve){
      for(let i=0;i<=36;i++){
        const a=i*pi/72;
        profile.push([R*Math.sin(a),H*(1-Math.cos(a)),v(-dx*H*Math.sin(a),R*Math.cos(a),-dz*H*Math.sin(a)).normalize()]);
      }
    }else{
      const n=v(-dx*H,R,-dz*H).normalize();
      profile.push([0,0,n],[R,H,n]);
    }
    for(let i=1;i<profile.length;i++){
      const [a,b,n]=profile[i-1],[c,d,m]=profile[i];
      quad(cemento,P(a,b,-W),P(a,b,W),P(c,d,W),P(c,d,-W),true,n,n,m,m);
      for(const s of [-W,W]){
        const A=P(a,0,s),B=P(a,b,s),C=P(c,d,s),D=P(c,0,s);
        if(s>0)quad(cemento,D,C,B,A);else quad(cemento,A,B,C,D);
      }
    }
    const E=R+deck;
    quad(cemento,P(R,H,-W),P(R,H,W),P(E,H,W),P(E,H,-W),true);
    quad(cemento,P(E,0,-W),P(E,H,-W),P(E,H,W),P(E,0,W));
    for(const s of [-W,W]){
      const A=P(R,0,s),B=P(R,H,s),C=P(E,H,s),D=P(E,0,s);
      if(s>0)quad(cemento,D,C,B,A);else quad(cemento,A,B,C,D);
    }
    if(curve)rod(P(R-.012,H+.012,-W),P(R-.012,H+.012,W),.031,14);
    for(let s=-W+.12;s<W;s+=1.35){
      const a=P(E-.11,H,s),b=P(E-.11,H+1.05,s);
      rod(a,b,.024);
    }
    for(const h of [.55,1.05])rod(P(E-.11,H+h,-W),P(E-.11,H+h,W),.025);
    solid(x+dx*(R+deck/2),z+dz*(R+deck/2),Math.abs(dx)*deck+Math.abs(dz)*width,Math.abs(dz)*deck+Math.abs(dx)*width,H);
  }
  ramp(-10,5.75,0,1,6.6,2.1,2.35,1.35,true);
  ramp(10.85,5.9,1,0,5.6,1.65,2.05,1.5,true);
  ramp(6.7,-5.7,0,-1,6.8,1.15,2.55,1.25,false);
  ramp(-3.2,6.25,0,1,4.2,.9,2.05,1.1,false);

  // Pyramid, ledge and grind rail
  function rect(x,z,w,d,y){
    return [v(x-w/2,y,z-d/2),v(x+w/2,y,z-d/2),v(x+w/2,y,z+d/2),v(x-w/2,y,z+d/2)];
  }
  const low=rect(4.4,.15,8.2,5.7,0),high=rect(4.4,.15,4,2.1,.78);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    quad(cemento,low[i],low[j],high[j],high[i],true);
  }
  quad(cemento,...high,true);
  function ledge(x,z,w,d,y,h){
    const a=rect(x,z,w,d,y),b=rect(x,z,w,d,y+h-.025),c=rect(x,z,w-.05,d-.05,y+h);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      quad(cemento,a[i],b[i],b[j],a[j]);
      quad(cemento,b[i],c[i],c[j],b[j],true);
    }
    quad(cemento,...c,true);
    for(const s of [-1,1])box(acciaio,x,y+h-.024,z+s*(d/2-.012),w-.025,.05,.025);
    solid(x,z,w,d,y+h);
  }
  ledge(4.4,-.48,3.55,.55,.78,.34);
  rod(v(1.05,.82,.83),v(2.4,1.32,.83),.032,12);
  rod(v(2.4,1.32,.83),v(6.4,1.32,.83),.032,12);
  rod(v(6.4,1.32,.83),v(7.75,.82,.83),.032,12);
  for(const x of [1.35,2.55,4.4,6.25,7.45]){
    const y=quota(x,.83),h=1.32-Math.max(0,Math.abs(x-4.4)-2)*.5/1.35;
    rod(v(x,y,.83),v(x,h,.83),.024);
    box(acciaio,x,y+.009,.83,.14,.018,.12);
    solid(x,.83,.08,.08,h);
  }

  // Five stairs with approach bank and handrail
  const sx=12.35,sw=3.45;
  for(let i=0;i<5;i++){
    const h=(i+1)*.16,z=-1.55-i*.38;
    box(cemento,sx,h/2,z,sw,h,.38,true);
    box(vernice,sx,h+.001,z+.15,sw-.08,.002,.035);
  }
  box(cemento,sx,.4,-4.06,sw,.8,1.6,true);
  const L=sx-sw/2,R=sx+sw/2;
  quad(cemento,v(L,.8,-4.86),v(R,.8,-4.86),v(R,0,-7.36),v(L,0,-7.36),true);
  tri(cemento,v(L,0,-7.36),v(L,0,-4.86),v(L,.8,-4.86));
  tri(cemento,v(R,0,-7.36),v(R,.8,-4.86),v(R,0,-4.86));
  const railX=sx+.06;
  tube(acciaio,[v(railX,.72,-1.04),v(railX,.72,-1.36),v(railX,1.52,-3.26),v(railX,1.52,-3.85)],.032,12);
  for(const [z,h] of [[-1.2,.72],[-2.31,1.12],[-3.65,1.52]]){
    const y=quota(railX,z);
    rod(v(railX,y,z),v(railX,h,z),.026);
    box(acciaio,railX,y+.009,z,.15,.018,.15);
    solid(railX,z,.1,.1,h);
  }

  // Manual pad and timber bench
  ledge(4.4,6.05,5.3,1.9,0,.26);
  for(const x of [-13.95,-11.95]){
    box(acciaio,x,.205,3.52,.085,.41,.5);
    box(acciaio,x,.405,3.52,.13,.055,.61);
  }
  for(let i=0;i<4;i++){
    const z=3.29+i*.15;
    box(legno,-12.95,.46,z,2.55,.065,.137,true);
    for(const x of [-13.95,-11.95])rod(v(x,.4925,z),v(x,.496,z),.008,6);
  }
  solid(-12.95,3.52,2.55,.6,.493);

  // Perimeter fence and gate
  function fence(x,z,X,Z,count){
    const dx=X-x,dz=Z-z;
    for(let i=0;i<=count;i++){
      const a=x+dx*i/count,b=z+dz*i/count;
      box(acciaio,a,.68,b,.055,1.36,.055);
      box(acciaio,a,.018,b,.145,.036,.145);
      box(acciaio,a,1.372,b,.065,.024,.065);
      if(i<count){
        for(let j=1;j<10;j++){
          const t=(i+j/10)/count;
          box(acciaio,x+dx*t,.69,z+dz*t,.016,1.15,.016);
        }
      }
    }
    for(const y of [.12,1.27])box(acciaio,(x+X)/2,y,(z+Z)/2,Math.abs(dx)+.035,.04,Math.abs(dz)+.035);
    solid((x+X)/2,(z+Z)/2,Math.abs(dx)+.06,Math.abs(dz)+.06,1.38);
  }
  fence(-14.86,-9.86,14.86,-9.86,15);
  fence(-14.86,-9.86,-14.86,9.86,10);
  fence(14.86,-9.86,14.86,9.86,10);
  fence(-14.86,9.86,.2,9.86,8);
  fence(3.2,9.86,14.86,9.86,6);
  for(const y of [.28,1.12])rod(v(.245,y-.06,9.86),v(.245,y+.06,9.86),.024,8);

  // Expansion joints
  for(const [x,z,w,d] of [[-7.8,1.55,11.6,.012],[-1.95,-5.9,.012,7.6],[0,4.1,18,.012],[9.55,-4,.012,10],[-5.7,3.65,.012,4.1],[7.9,8.6,12,.012]]){
    box(vernice,x,.0005,z,w,.001,d);
  }
  function geometry(data){
    const g=new T.BufferGeometry(),p=[],n=[],u=[];
    for(let i=0;i<data.length;i+=8){
      p.push(data[i],data[i+1],data[i+2]);
      n.push(data[i+3],data[i+4],data[i+5]);
      u.push(data[i+6],data[i+7]);
    }
    g.setAttribute("position",new T.Float32BufferAttribute(p,3));
    g.setAttribute("normal",new T.Float32BufferAttribute(n,3));
    g.setAttribute("uv",new T.Float32BufferAttribute(u,2));
    return g;
  }
  const total=(cemento.length+acciaio.length+legno.length+vernice.length)/24;
  if(total>30000)throw new RangeError("Triangle budget exceeded: "+total);
  return {cemento:geometry(cemento),acciaio:geometry(acciaio),legno:geometry(legno),vernice:geometry(vernice),quota,solidi};
}