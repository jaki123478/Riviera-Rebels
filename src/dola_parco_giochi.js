// parco_giochi · modello 3D di ChatGPT Astra
// astra
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export function parcoGiochi() {
  const V = (x,y,z) => new T.Vector3(x,y,z);
  const pi = Math.PI, tau = pi*2, up = V(0,1,0);
  const groups = {}, swing = {};
  const L="legno", A="acciaio", G="giallo", R="rosso", B="blu", C="corda", F="gomma", N="nero";
  let target=groups, triangles=0;

  function add(k,g,p,q) {
    if(q) g.applyQuaternion(q);
    if(p) g.translate(p.x,p.y,p.z);
    const a=target[k]??={p:[],n:[],u:[]};
    const pos=g.attributes.position, nor=g.attributes.normal, idx=g.index;
    const count=idx?idx.count:pos.count;
    triangles+=count/3;
    for(let i=0;i<count;i++){
      const j=idx?idx.getX(i):i;
      const x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j);
      const nx=nor.getX(j),ny=nor.getY(j),nz=nor.getZ(j);
      a.p.push(x,y,z); a.n.push(nx,ny,nz);
      if(Math.abs(ny)>.707) a.u.push(x,z);
      else if(Math.abs(nx)>Math.abs(nz)) a.u.push(z,y);
      else a.u.push(x,y);
    }
    g.dispose();
  }
  function box(k,x,y,z,w,h,d,r=0,rot=null){
    add(k,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),V(x,y,z),rot);
  }
  function rod(k,a,b,r,s=8,t=r,open=false){
    const v=b.clone().sub(a);
    add(k,new T.CylinderGeometry(t,r,v.length(),s,1,open),
      a.clone().lerp(b,.5),new T.Quaternion().setFromUnitVectors(up,v.normalize()));
  }
  function beam(k,a,b,w,d=w){
    const v=b.clone().sub(a);
    add(k,new T.BoxGeometry(w,v.length(),d),a.clone().lerp(b,.5),
      new T.Quaternion().setFromUnitVectors(up,v.normalize()));
  }
  function ball(k,x,y,z,r,s=8,h=5){
    add(k,new T.SphereGeometry(r,s,h),V(x,y,z));
  }
  function tube(k,points,r,n=12,s=6,closed=false){
    add(k,new T.TubeGeometry(new T.CatmullRomCurve3(points,closed,"centripetal"),n,r,s,closed));
  }
  function bolt(x,y,z,r=.026){
    rod(A,V(x,y,z-.012),V(x,y,z+.012),r,6);
  }
  function grid(k,rows,flip=false){
    const g=new T.BufferGeometry(),p=[],ix=[],m=rows[0].length;
    for(let i=0;i<rows.length;i++){
      for(let j=0;j<m;j++){
        const v=rows[i][j]; p.push(v.x,v.y,v.z);
        if(i&&j){
          const a=(i-1)*m+j-1,b=a+1,c=a+m,d=c+1;
          if(flip) ix.push(a,c,b,b,c,d);
          else ix.push(a,b,c,b,d,c);
        }
      }
    }
    g.setAttribute("position",new T.Float32BufferAttribute(p,3));
    g.setIndex(ix); g.computeVertexNormals(); add(k,g);
  }
  function finish(set){
    const out={};
    for(const [k,a] of Object.entries(set)){
      const g=new T.BufferGeometry();
      g.setAttribute("position",new T.Float32BufferAttribute(a.p,3));
      g.setAttribute("normal",new T.Float32BufferAttribute(a.n,3));
      g.setAttribute("uv",new T.Float32BufferAttribute(a.u,2));
      out[k]=g;
    }
    return out;
  }

  // Bevelled safety surface
  function outline(w,d,r,y){
    const a=[];
    for(let i=0;i<4;i++){
      const x=[1,-1,-1,1][i]*(w/2-r),z=[1,1,-1,-1][i]*(d/2-r);
      for(let j=0;j<=5;j++){
        const t=i*pi/2+j*pi/10;
        a.push(V(x+r*Math.cos(t),y,z+r*Math.sin(t)));
      }
    }
    a.push(a[0].clone()); return a;
  }
  const rings=[
    outline(17.78,13.78,.74,0),
    outline(17.74,13.74,.72,.035),
    outline(17.58,13.58,.64,.078),
    outline(17.50,13.50,.60,.085)
  ];
  grid(F,rings,true);
  grid(F,[rings[3],rings[3].map(()=>V(0,.085,0))],true);
  grid(F,[rings[0],rings[0].map(()=>V(0,0,0))]);

  // Timber tower
  const tx=-3.6,tz=-2.65,H=1.65;
  for(const x of [tx-.86,tx+.86]) for(const z of [tz-.86,tz+.86]){
    box(L,x,1.79,z,.145,3.41,.145,.014);
    box(A,x,.20,z,.165,.23,.165);
    box(A,x,.105,z,.24,.04,.24);
    bolt(x,1.49,z+.079,.034);
    bolt(x,2.52,z+.079);
  }
  for(const z of [tz-.82,tz+.82]) box(L,tx,1.50,z,1.9,.20,.12);
  for(const x of [tx-.82,tx+.82]) box(L,x,1.50,tz,.12,.20,1.66);
  for(let i=0;i<11;i++) box(L,tx,H-.045,tz-.8+i*.16,1.77,.09,.151);
  for(const z of [tz-.86,tz+.86]){
    const spans=z<tz?[[-.78,.78]]:[[-.78,-.42],[.42,.78]];
    for(const [a,b] of spans){
      box(G,tx+(a+b)/2,2.48,z,b-a,.095,.105,.018);
      const n=Math.floor((b-a)/.15);
      for(let i=1;i<=n;i++){
        const x=tx+a+i*(b-a)/(n+1);
        rod(B,V(x,H,z),V(x,2.46,z),.023,8);
      }
    }
  }
  for(const x of [tx-.86,tx+.86]){
    for(const sign of [-1,1]){
      const z=tz+sign*.62;
      box(G,x,2.48,z,.105,.095,.39,.015);
      rod(B,V(x,H,z),V(x,2.45,z),.024);
    }
    box(L,x,3.27,tz,.12,.15,1.91);
  }
  for(const z of [tz-.86,tz+.86]) box(L,tx,3.27,z,1.92,.15,.12);
  const roof=new T.CylinderGeometry(.065,1.65,.83,4,1,false,pi/4);
  add(R,roof,V(tx,3.79,tz));
  const eave=new T.CylinderGeometry(1.65,1.65,.095,4,1,false,pi/4);
  add(R,eave,V(tx,3.345,tz));
  ball(G,tx,4.23,tz,.105,10,6);

  // Stair and handrails
  for(let i=0;i<7;i++){
    const x=tx+.99+(6-i)*.266,y=.085+(i+1)*(H-.085)/7;
    box(L,x,y-.045,tz,.275,.09,.84,.012);
  }
  for(const s of [-1,1]){
    const z=tz+s*.43;
    beam(L,V(tx+.88,1.50,z),V(tx+2.78,.14,z),.125,.105);
    const a=V(tx+.88,2.47,z),b=V(tx+2.72,1.065,z);
    rod(G,a,b,.043,10);
    for(let i=0;i<=4;i++){
      const p=a.clone().lerp(b,i/4);
      rod(A,V(p.x,p.y-.91,z),p,.029);
    }
  }

  // Inclined climbing net
  const net=(u,v)=>V(tx-.86-1.92*(1-v),.15+1.50*v,tz+u*.72);
  for(const s of [-1,1]){
    beam(L,net(s,0),net(s,1),.115);
    rod(A,V(net(s,0).x,.085,net(s,0).z),net(s,0),.078);
  }
  for(let i=0;i<=5;i++){
    const u=-1+i*.4;
    rod(C,net(u,0),net(u,1),.019,7);
  }
  for(let i=0;i<=7;i++){
    const v=i/7;
    rod(C,net(-1,v),net(1,v),.019,7);
    for(let j=1;j<5;j++){
      const p=net(-1+j*.4,v);
      ball(B,p.x,p.y,p.z,.033,6,3);
    }
  }

  // Curved double-skinned slide
  const slide=[
    [0,.001],[.28,0],[.57,-.055],[.94,-.29],[1.45,-.72],
    [1.98,-1.13],[2.35,-1.30],[2.72,-1.355],[3.12,-1.355]
  ].map(([z,y])=>V(tx,H+y,tz+.79+z));
  const curve=new T.CatmullRomCurve3(slide,false,"centripetal");
  const section=[
    [-.438,.235],[-.44,.15],[-.433,.062],[-.408,.005],
    [-.365,-.025],[-.30,-.036],[.30,-.036],[.365,-.025],
    [.408,.005],[.433,.062],[.44,.15],[.438,.235],
    [.396,.235],[.393,.15],[.382,.085],[.35,.037],
    [.30,.012],[-.30,.012],[-.35,.037],[-.382,.085],
    [-.393,.15],[-.396,.235],[-.438,.235]
  ];
  const chute=[],edges=[[],[]];
  for(let i=0;i<=32;i++){
    const t=i/32,p=curve.getPointAt(t),v=curve.getTangentAt(t);
    const normal=V(0,v.z,-v.y);
    const f=1-.58*Math.max(0,(t-.77)/.23);
    const row=section.map(([x,y])=>p.clone().add(V(x,0,0)).addScaledVector(normal,y>0?y*f:y));
    chute.push(row);
    for(let j=0;j<2;j++) edges[j].push(p.clone().add(V(j?.417:-.417,0,0)).addScaledVector(normal,.235*f));
  }
  grid(B,chute);
  for(const edge of edges) tube(G,edge,.028,32,8);
  for(const i of [0,32]){
    const row=chute[i],inner=[];
    for(let j=0;j<12;j++) inner.push(row[21-j]);
    grid(B,[row.slice(0,12),inner],i===0);
  }
  for(const z of [.63,1.12]){
    for(const s of [-1,1]) rod(A,V(tx+s*.31,.085,z),V(tx+s*.31,.263,z),.035);
    rod(A,V(tx-.34,.255,z),V(tx+.34,.255,z),.033);
  }
  for(const s of [-1,1]){
    const x=tx+s*.46;
    tube(G,[V(x,H,tz+.49),V(x,2.17,tz+.55),V(x,2.26,tz+.77),
      V(x,2.18,tz+.98),V(x,1.82,tz+1.16)],.032,12,8);
  }

  // Swing frame and pivot hardware
  const sx=4.05,sz=-3.67,sy=2.69;
  for(const x of [sx-2.03,sx+2.03]){
    for(const s of [-1,1]){
      const a=V(x,.095,sz+s*1.25),b=V(x,sy,sz);
      beam(L,a,b,.15,.15);
      rod(A,a,a.clone().lerp(b,.095),.105,8);
      box(A,x,.11,a.z,.24,.05,.25);
    }
    box(L,x,1.03,sz,.115,.115,1.66);
    box(B,x,2.60,sz,.215,.265,.32,.025);
    for(const s of [-1,1]) bolt(x,2.58,sz+s*.17,.037);
  }
  box(L,sx,sy+.06,sz,4.54,.18,.18,.018);
  const perni=[[sx-1,sy-.085,sz],[sx+1,sy-.085,sz]];
  for(const [x,y,z] of perni) for(const s of [-1,1]){
    const xx=x+s*.265;
    box(A,xx,sy+.054,z,.085,.202,.202);
    rod(A,V(xx,y,z-.069),V(xx,y,z+.069),.043,10);
    bolt(xx,y,z+.077,.029);
  }

  // Articulated swing seat
  target=swing;
  box(F,0,-2.085,0,.54,.065,.205,.029);
  box(L,0,-2.099,0,.455,.025,.165,.01);
  for(const s of [-1,1]){
    const x=s*.265;
    box(A,s*.241,-2.075,0,.045,.065,.206,.009);
    for(const t of [-1,1]){
      rod(A,V(s*.242,-2.055,t*.076),V(x,-1.80,0),.009,6);
    }
    for(let i=0;i<30;i++){
      const g=new T.TorusGeometry(.020,.0045,4,8);
      g.scale(1,1.80,1);
      add(A,g,V(x,-.032-i*.0605,0),new T.Quaternion().setFromAxisAngle(up,i%2?pi/2:0));
    }
    rod(A,V(x,-1.78,0),V(x,-1.83,0),.018,8);
  }
  target=groups;

  // Seesaw
  const cx=3.54,cz=2.22,cy=.69,angle=.095;
  const q=new T.Quaternion().setFromAxisAngle(V(0,0,1),angle);
  const local=(x,y,z)=>V(x,y,z).applyQuaternion(q).add(V(cx,cy,cz));
  for(const s of [-1,1]){
    box(B,cx,.395,cz+s*.19,.28,.62,.105,.025);
    box(A,cx,.115,cz+s*.19,.42,.06,.24);
    bolt(cx,cy,cz+s*.26,.059);
  }
  rod(A,V(cx,cy,cz-.26),V(cx,cy,cz+.26),.068,12);
  box(L,cx,cy,cz,3.72,.155,.20,.018,q);
  for(const s of [-1,1]){
    const p=local(s*1.55,.105,0);
    box(s>0?R:G,p.x,p.y,p.z,.51,.078,.35,.035,q);
    const a=local(s*1.15,.06,0),b=local(s*1.15,.43,0);
    rod(A,a,b,.032,10);
    rod(B,local(s*1.15,.43,-.23),local(s*1.15,.43,.23),.034,10);
    for(const side of [-1,1]){
      rod(N,local(s*1.15,.43,side*.12),local(s*1.15,.43,side*.24),.041,8);
    }
    const foot=local(s*1.66,-.075,0);
    rod(N,foot,local(s*1.66,-.225,0),.089,10,.072);
    box(N,cx+s*1.66,.14,cz,.38,.11,.41,.035);
  }

  // Spring rocker
  const rx=.15,rz=3.77;
  rod(A,V(rx,.085,rz),V(rx,.15,rz),.19,12);
  const coil=[];
  for(let i=0;i<=64;i++){
    const t=i/64;
    coil.push(V(rx+.105*Math.cos(t*tau*5),.155+t*.43,rz+.105*Math.sin(t*tau*5)));
  }
  tube(R,coil,.025,64,6);
  rod(A,V(rx,.565,rz),V(rx,.62,rz),.16,12);
  box(B,rx,.655,rz,.82,.115,.30,.042);
  box(G,rx-.11,.735,rz,.39,.065,.315,.03);
  const profile=[
    [-.42,.60],[-.51,.80],[-.44,.89],[-.31,.80],[-.22,.71],
    [.12,.71],[.19,1.02],[.29,1.17],[.36,1.10],[.49,1.09],
    [.57,.98],[.55,.89],[.40,.86],[.34,.62],[.20,.56],[-.28,.56]
  ];
  const shape=new T.Shape(profile.map(([x,y])=>new T.Vector2(x,y)));
  for(const s of [-1,1]){
    const g=new T.ExtrudeGeometry(shape,{depth:.035,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.012,bevelThickness:.008});
    add(G,g,V(rx,0,rz+s*.17-.0175));
    const z=rz+s*.201;
    rod(N,V(rx+.393,1.025,z-.008),V(rx+.393,1.025,z+.008),.024,10);
    for(const x of [-.26,.23]) bolt(rx+x,.65,z,.022);
  }
  for(const [x,y] of [[.25,.93],[.20,.49]]){
    rod(A,V(rx+x,y,rz-.32),V(rx+x,y,rz+.32),.025,8);
    for(const s of [-1,1]) rod(B,V(rx+x,y,rz+s*.21),V(rx+x,y,rz+s*.335),.034,8);
  }

  // Geodesic rope dome
  const dx=-5.10,dz=3.83,dr=1.76,dh=1.59;
  const dome=[];
  const levels=[0,.37,.70,1.03,1.30];
  const sizes=[12,12,12,6,6];
  for(let j=0;j<levels.length;j++){
    const a=levels[j],n=sizes[j],row=[];
    for(let i=0;i<n;i++){
      const t=tau*(i+(j%2)*.5)/n;
      const p=V(dx+dr*Math.cos(a)*Math.cos(t),.13+dh*Math.sin(a),dz+dr*Math.cos(a)*Math.sin(t));
      row.push(p);
      if(!j) rod(A,V(p.x,.085,p.z),V(p.x,.19,p.z),.067,8);
      ball(j%2?G:B,p.x,p.y,p.z,.054,7,4);
    }
    dome.push(row);
    for(let i=0;i<n;i++) rod(j?C:A,row[i],row[(i+1)%n],j?.021:.033,6);
  }
  for(let j=1;j<dome.length;j++){
    const lo=dome[j-1],hi=dome[j];
    for(let i=0;i<lo.length;i++){
      const u=(i+((j-1)%2)*.5)*hi.length/lo.length-(j%2)*.5;
      const a=Math.floor(u);
      for(const m of [a,a+1]){
        rod(C,lo[i],hi[(m+hi.length)%hi.length],.021,6);
      }
    }
  }
  const apex=V(dx,.13+dh,dz);
  for(const p of dome[4]) rod(C,p,apex,.022,6);
  ball(R,apex.x,apex.y,apex.z,.075,8,5);

  // Benches
  function bench(x,z,sign){
    for(const side of [-1,1]){
      const xx=x+side*.71;
      for(const t of [-1,1]){
        const zz=z+t*.20;
        box(A,xx,.305,zz,.065,.44,.065);
        box(A,xx,.105,zz,.15,.04,.13);
      }
      box(A,xx,.488,z,.075,.065,.56);
      beam(A,V(xx,.42,z-sign*.21),V(xx,1.01,z-sign*.34),.062);
      tube(A,[V(xx,.51,z+sign*.18),V(xx,.70,z+sign*.17),
        V(xx,.74,z),V(xx,.74,z-sign*.27)],.024,8,6);
    }
    for(let i=0;i<4;i++) box(L,x,.542,z+(i-1.5)*.13,1.86,.055,.119,.009);
    const rot=new T.Quaternion().setFromAxisAngle(V(1,0,0),-sign*.22);
    for(let i=0;i<3;i++){
      const y=.70+i*.127,zz=z-sign*(.235+i*.028);
      box(L,x,y,zz,1.86,.113,.048,.009,rot);
      for(const s of [-1,1]) bolt(x+s*.71,y,zz+sign*.03,.014);
    }
  }
  bench(-7.04,-5.85,1);
  bench(6.43,5.83,-1);

  // Perimeter fence and gate
  function fence(x1,z1,x2,z2,n){
    const p=(t,y)=>V(x1+(x2-x1)*t,y,z1+(z2-z1)*t);
    for(let i=0;i<=n;i++){
      const a=p(i/n,.49);
      box(L,a.x,a.y,a.z,.105,.81,.105);
      box(B,a.x,.915,a.z,.12,.055,.12);
    }
    for(const y of [.29,.72]) beam(L,p(0,y),p(1,y),.072,.075);
    const m=Math.round(Math.hypot(x2-x1,z2-z1)/.32);
    for(let i=0;i<m;i++){
      const a=p((i+.5)/m,.505);
      box(L,a.x,a.y,a.z,x1===x2?.045:.069,.72,x1===x2?.069:.045);
    }
  }
  fence(-8.57,-6.57,8.57,-6.57,10);
  fence(-8.57,-6.57,-8.57,6.57,8);
  fence(8.57,-6.57,8.57,6.57,8);
  fence(-8.57,6.57,-.94,6.57,5);
  fence(.94,6.57,8.57,6.57,5);
  const hinge=V(-.88,0,6.52),gateAngle=1.37;
  const gate=(u,y)=>V(hinge.x+u*Math.cos(gateAngle),y,hinge.z-u*Math.sin(gateAngle));
  for(const y of [.26,.79]){
    rod(A,gate(0,y),gate(1.71,y),.034,8);
    rod(A,V(-.94,y,6.57),gate(.05,y),.045,8);
  }
  for(let i=0;i<=10;i++) rod(G,gate(i*.171,.26),gate(i*.171,.79),.021,6);
  rod(A,gate(0,.18),gate(0,.88),.036,8);
  rod(A,gate(1.71,.19),gate(1.71,.88),.036,8);
  const latch=gate(1.71,.78);
  box(A,latch.x,latch.y,latch.z,.09,.13,.09);
  box(A,.94,.78,6.51,.105,.12,.045);

  const solidi=[
    {x:tx,z:tz,w:1.93,d:1.93},
    {x:tx-1.83,z:tz,w:2.05,d:1.62},
    {x:tx+1.82,z:tz,w:2.02,d:1.03},
    {x:tx,z:-.28,w:1.04,d:3.26},
    {x:sx,z:sz,w:4.48,d:3.46},
    {x:cx,z:cz,w:3.86,d:.62},
    {x:rx,z:rz,w:1.16,d:.73},
    {x:dx,z:dz,w:3.63,d:3.63},
    {x:-7.04,z:-5.85,w:1.92,d:.75},
    {x:6.43,z:5.83,w:1.92,d:.75},
    {x:0,z:-6.57,w:17.24,d:.14},
    {x:-8.57,z:0,w:.14,d:13.14},
    {x:8.57,z:0,w:.14,d:13.14},
    {x:-4.755,z:6.57,w:7.63,d:.14},
    {x:4.755,z:6.57,w:7.63,d:.14},
    {x:-.71,z:5.68,w:.45,d:1.77}
  ];
  return {...finish(groups),altalena:finish(swing),perni,solidi};
}