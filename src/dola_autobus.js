// autobus · modello 3D di ChatGPT Astra
// astra
import * as THREE from 'three';

export function autobus() {
  const names = ['carrozzeria','fascia','vetro','nero','grigio','sedili','corrimano','fariBianchi','fariRossi','frecce','display','ruota'];
  const buffers = Object.fromEntries(names.map(k => [k,{p:[],n:[],u:[]}]));
  const [C,F,V,N,G,S,H,W,R,A,D,T] = names;
  const PI = Math.PI, TAU = 2*PI;
  const v = (x,y,z) => new THREE.Vector3(x,y,z);
  const add = (a,b) => a.clone().add(b);
  const sub = (a,b) => a.clone().sub(b);
  const mul = (a,s) => a.clone().multiplyScalar(s);
  const X = v(1,0,0), Y = v(0,1,0), Z = v(0,0,1);

  function tri(k,a,b,c,na,nb,nc) {
    const q = buffers[k];
    const cross = sub(b,a).cross(sub(c,a));
    if(cross.lengthSq()<1e-16) return;
    if(na && cross.dot(na)<0) {
      [b,c]=[c,b];
      [nb,nc]=[nc,nb];
      cross.negate();
    }
    const normal = cross.normalize();
    const ax=Math.abs(normal.x), ay=Math.abs(normal.y), az=Math.abs(normal.z);
    const uv = ax>=ay && ax>=az ? p=>[p.z,p.y] : ay>=az ? p=>[p.x,p.z] : p=>[p.x,p.y];
    for(const [p,n] of [[a,na],[b,nb],[c,nc]]) {
      q.p.push(p.x,p.y,p.z);
      q.n.push(...(n || normal).toArray());
      q.u.push(...uv(p));
    }
  }

  function quad(k,a,b,c,d,na,nb=na,nc=na,nd=na) {
    tri(k,a,b,c,na,nb,nc);
    tri(k,a,c,d,na,nc,nd);
  }

  function box(k,x,y,z,w,h,l,rot=0) {
    const cs=Math.cos(rot), sn=Math.sin(rot);
    const p=(i,j,m)=>v(x+i*w/2,y+j*h/2*cs-m*l/2*sn,z+j*h/2*sn+m*l/2*cs);
    for(const s of [-1,1]) {
      quad(k,p(s,-1,-1),p(s,1,-1),p(s,1,1),p(s,-1,1),v(s,0,0));
      quad(k,p(-1,s,-1),p(1,s,-1),p(1,s,1),p(-1,s,1),v(0,s*cs,s*sn));
      quad(k,p(-1,-1,s),p(1,-1,s),p(1,1,s),p(-1,1,s),v(0,-s*sn,s*cs));
    }
  }

  function rod(k,a,b,r,n=8,caps=true,r2=r) {
    const axis=sub(b,a).normalize();
    const e=axis.clone().cross(Math.abs(axis.y)<.9?Y:X).normalize();
    const f=axis.clone().cross(e).normalize();
    const dir=t=>add(mul(e,Math.cos(t)),mul(f,Math.sin(t)));
    const slope=(r-r2)/Math.max(.00001,a.distanceTo(b));
    for(let i=0;i<n;i++) {
      const u=dir(TAU*i/n), w=dir(TAU*(i+1)/n);
      const p=add(a,mul(u,r)), q=add(a,mul(w,r));
      const m=add(b,mul(u,r2)), l=add(b,mul(w,r2));
      const nu=add(u,mul(axis,slope)).normalize(), nw=add(w,mul(axis,slope)).normalize();
      quad(k,p,q,l,m,nu,nw,nw,nu);
      if(caps) {
        tri(k,a,q,p,mul(axis,-1),mul(axis,-1),mul(axis,-1));
        tri(k,b,m,l,axis,axis,axis);
      }
    }
  }

  function pipe(k,points,r,n=8) {
    for(let i=1;i<points.length;i++) rod(k,points[i-1],points[i],r,n,false);
  }

  function rounded(k,x,y,z,w,h,l,r,n=3) {
    r=Math.min(r,w*.499,h*.499);
    const ring=[];
    for(let j=0;j<4;j++) {
      const a=j*PI/2;
      const cx=x+(j===0||j===3?1:-1)*(w/2-r);
      const cy=y+(j<2?1:-1)*(h/2-r);
      for(let i=0;i<=n;i++) {
        const t=a+PI*i/(2*n);
        ring.push([cx+r*Math.cos(t),cy+r*Math.sin(t),v(Math.cos(t),Math.sin(t),0)]);
      }
    }
    for(let i=0;i<ring.length;i++) {
      const a=ring[i], b=ring[(i+1)%ring.length];
      const p=v(a[0],a[1],z-l/2), q=v(b[0],b[1],z-l/2);
      const m=v(a[0],a[1],z+l/2), o=v(b[0],b[1],z+l/2);
      quad(k,p,q,o,m,a[2],b[2],b[2],a[2]);
      tri(k,v(x,y,z+l/2),m,o,Z,Z,Z);
      tri(k,v(x,y,z-l/2),q,p,mul(Z,-1),mul(Z,-1),mul(Z,-1));
    }
  }

  function side(k,s,x,y0,y1,z0,z1) {
    quad(k,v(s*x,y0,z0),v(s*x,y0,z1),v(s*x,y1,z1),v(s*x,y1,z0),v(s,0,0));
  }

  function panel(k,s,x,y,z,h,l,th=.018) {
    box(k,s*x,y,z,th,h,l);
  }

  function lathe(k,profile,n=40) {
    for(let j=1;j<profile.length;j++) {
      const [x0,r0]=profile[j-1], [x1,r1]=profile[j];
      const normal=t=>v(r1-r0,(x0-x1)*Math.cos(t),(x0-x1)*Math.sin(t)).normalize();
      const p=(x,r,t)=>v(x,r*Math.cos(t),r*Math.sin(t));
      for(let i=0;i<n;i++) {
        const a=TAU*i/n,b=TAU*(i+1)/n;
        quad(k,p(x0,r0,a),p(x0,r0,b),p(x1,r1,b),p(x1,r1,a),normal(a),normal(b),normal(b),normal(a));
      }
    }
  }

  const axles=[-2.72,3.22], doors=[-4.77,.27,4.87];
  const assi=axles.flatMap(z=>[-1,1].map(s=>({x:s*1.105,z})));

  // Underframe and low floor
  box(N,0,.255,0,2.25,.13,11.38);
  box(G,0,.347,0,2.49,.065,11.61);
  box(N,0,.202,-.1,1.64,.075,10.82);
  for(const z of axles) {
    rod(N,v(-1.11,.48,z),v(1.11,.48,z),.095,12);
    for(const s of [-1,1]) {
      box(N,s*.85,.55,z,.22,.33,.56);
      box(G,s*1.027,.69,z,.43,.62,1.18);
      box(G,s*1.027,1.015,z,.43,.055,1.19);
    }
  }
  box(G,0,.557,-5.43,2.37,.35,.72);
  box(G,0,.432,-4.01,1.34,.10,1.99);

  // Continuous roof and radiused shoulders
  const roof=[[-1.275,2.60],[-1.271,2.675],[-1.25,2.738],[-1.207,2.792],[-1.148,2.824],[-1.075,2.84],[-.65,2.854],[0,2.86],[.65,2.854],[1.075,2.84],[1.148,2.824],[1.207,2.792],[1.25,2.738],[1.271,2.675],[1.275,2.60]];
  const roofN=roof.map((p,i)=>{
    const a=roof[Math.max(0,i-1)], b=roof[Math.min(roof.length-1,i+1)];
    return v(a[1]-b[1],b[0]-a[0],0).normalize();
  });
  const ends=[[-5.985,.936,-.065],[-5.967,.967,-.025],[-5.915,.992,-.005],[-5.82,1,0],[5.74,1,0],[5.84,.993,-.008],[5.925,.971,-.035],[5.96,.944,-.074]];
  const rp=(i,j)=>v(roof[i][0]*ends[j][1],roof[i][1]+ends[j][2],ends[j][0]);
  for(let j=0;j<ends.length-1;j++) {
    for(let i=0;i<roof.length-1;i++) {
      const rn=(a,b)=>add(roofN[a],v(0,0,b===0?-.8:b===1?-.3:b===6?.35:b===7?.85:0)).normalize();
      quad(C,rp(i,j),rp(i+1,j),rp(i+1,j+1),rp(i,j+1),rn(i,j),rn(i+1,j),rn(i+1,j+1),rn(i,j+1));
    }
  }
  for(const j of [0,ends.length-1]) {
    const n=v(0,0,j===0?-1:1);
    for(let i=0;i<roof.length-1;i++) tri(C,v(0,2.49,ends[j][0]),rp(i,j),rp(i+1,j),n,n,n);
  }
  box(G,0,2.626,-.04,2.44,.048,11.58);
  for(const s of [-1,1]) {
    panel(C,s,1.252,2.539,-.04,.132,11.56,.046);
    panel(N,s,1.272,2.485,-.04,.025,11.56,.006);
    panel(F,s,1.271,2.595,-.04,.034,11.56,.008);
    box(G,s*1.044,2.523,-.04,.31,.15,11.43);
    box(W,s*.839,2.586,-.04,.045,.009,11.19);
  }

  // Side skins, open wheel arches and lips
  for(const s of [-1,1]) {
    const cuts=[-5.82,5.74];
    for(const z of axles) cuts.push(z-.615,z+.615);
    if(s===1) for(const z of doors) cuts.push(z-.642,z+.642);
    cuts.sort((a,b)=>a-b);
    for(let i=1;i<cuts.length;i++) {
      const a=cuts[i-1],b=cuts[i],z=(a+b)/2;
      if(s===1 && doors.some(d=>Math.abs(z-d)<.64)) continue;
      if(axles.some(d=>Math.abs(z-d)<.614)) continue;
      panel(C,s,1.247,.772,z,.696,b-a,.056);
      panel(F,s,1.251,.343,z,.164,b-a,.048);
      panel(N,s,1.246,.239,z,.046,b-a,.043);
      panel(N,s,1.273,.463,z,.019,b-a,.005);
      panel(G,s,1.215,.754,z,.736,b-a,.012);
      if(b-a>.65) {
        panel(N,s,1.275,.756,a+.015,.568,.009,.002);
        panel(G,s,1.277,.959,a+.083,.021,.088,.005);
      }
    }
    for(const z of axles) {
      const p=(r,t,x)=>v(s*x,.48+r*Math.sin(t),z+r*Math.cos(t));
      for(let i=0;i<24;i++) {
        const a=PI*i/24,b=PI*(i+1)/24;
        const u=p(.615,a,1.275),w=p(.615,b,1.275);
        quad(C,u,w,v(s*1.275,1.12,w.z),v(s*1.275,1.12,u.z),v(s,0,0));
        quad(N,p(.565,a,1.278),p(.565,b,1.278),p(.615,b,1.278),p(.615,a,1.278),v(s,0,0));
        const na=v(0,-Math.sin(a),-Math.cos(a)),nb=v(0,-Math.sin(b),-Math.cos(b));
        quad(N,p(.565,a,1.278),p(.565,b,1.278),p(.565,b,.809),p(.565,a,.809),na,nb,nb,na);
        quad(G,p(.616,a,1.215),p(.616,b,1.215),p(.616,b,.81),p(.616,a,.81),mul(na,-1),mul(nb,-1),mul(nb,-1),mul(na,-1));
      }
      for(const d of [-1,1]) {
        panel(N,s,1.254,.36,z+d*.59,.24,.05,.046);
        box(N,s*1.026,.361,z+d*.566,.445,.238,.012);
      }
    }
  }

  // Side glazing and structural mullions
  function windows(s,a,b,count) {
    const width=(b-a)/count;
    for(let i=0;i<count;i++) {
      const z=a+width*(i+.5);
      panel(V,s,1.247,1.796,z,1.274,width-.074,.012);
      panel(N,s,1.254,1.139,z,.056,width,.036);
      panel(N,s,1.254,2.458,z,.048,width,.036);
      for(const d of [-1,1]) {
        panel(N,s,1.248,1.799,z+d*(width/2-.022),1.348,.045,.05);
        panel(G,s,1.212,1.799,z+d*(width/2-.023),1.345,.036,.023);
      }
      if(width>1.1) {
        panel(N,s,1.26,2.173,z,.026,width-.074,.016);
        panel(N,s,1.259,2.307,z+.09,.254,.023,.014);
        panel(G,s,1.233,2.185,z-.11,.023,.131,.021);
      }
      panel(G,s,1.211,1.113,z,.055,width,.057);
    }
  }
  windows(-1,-5.82,-3.38,2);
  windows(-1,-3.38,2.83,4);
  windows(-1,2.83,4.15,1);
  windows(-1,4.15,5.74,1);
  windows(1,-5.82,-5.412,1);
  windows(1,-4.128,-.372,3);
  windows(1,.912,4.228,2);
  windows(1,5.512,5.74,1);

  // Three double-leaf entrance doors
  for(const z of doors) {
    box(N,1.231,.326,z,.086,.093,1.286);
    box(H,1.239,.382,z,.074,.014,1.24);
    for(const s of [-1,1]) {
      const d=z+s*.318;
      panel(N,1,1.246,1.423,d+s*.293,2.137,.052,.055);
      panel(N,1,1.25,1.423,d-s*.302,2.137,.032,.048);
      panel(V,1,1.247,1.518,d,1.734,.535,.012);
      panel(F,1,1.246,.493,d,.245,.565,.046);
      panel(N,1,1.251,.634,d,.046,.579,.043);
      panel(N,1,1.252,2.436,d,.099,.585,.04);
      panel(N,1,1.254,1.119,d,.043,.563,.034);
      panel(G,1,1.22,1.101,d,.026,.55,.022);
      for(const y of [.57,2.237]) {
        panel(G,1,1.269,y,d+s*.263,.108,.042,.016);
        rod(N,v(1.277,y-.046,d+s*.263),v(1.277,y+.046,d+s*.263),.012,6);
      }
      pipe(H,[v(1.218,.937,d+s*.178),v(1.165,.992,d+s*.178),v(1.165,1.548,d+s*.178),v(1.218,1.603,d+s*.178)],.015);
    }
    box(G,1.162,2.469,z,.18,.107,1.29);
    for(const d of [-.47,.47]) rod(G,v(1.137,2.415,z+d),v(1.217,2.344,z+d*.57),.017,6);
    rod(N,v(1.26,1.035,z-.5),v(1.281,1.035,z-.5),.05,12);
    rod(H,v(1.281,1.035,z-.5),v(1.286,1.035,z-.5),.033,12);
  }

  // End corner lofts
  for(const end of [-1,1]) for(const s of [-1,1]) {
    const z0=end>0?5.74:-5.82;
    const rx=.168,rz=end>0?.208:.158;
    const point=(t,y)=>v(s*(1.275-rx+rx*Math.cos(t)),y,z0+end*rz*Math.sin(t));
    const normal=t=>v(s*Math.cos(t)/rx,0,end*Math.sin(t)/rz).normalize();
    for(let i=0;i<8;i++) {
      const a=i*PI/16,b=(i+1)*PI/16;
      for(const [k,lo,hi] of [[N,.225,.286],[F,.286,.479],[C,.479,1.115],[N,1.115,2.49],[C,2.49,2.601]]) {
        quad(k,point(a,lo),point(b,lo),point(b,hi),point(a,hi),normal(a),normal(b),normal(b),normal(a));
      }
    }
  }

  // Compound curved windscreen
  const wind=(x,y,off=0)=>v(x,y,5.982-.056*(x/1.125)**2-.091*((y-1.024)/1.286)**2+off);
  function glassBand(k,x0,x1,y0,y1,nx,ny,off=0) {
    const norm=(x,y)=>v(.112*x/(1.125**2),.182*(y-1.024)/(1.286**2),1).normalize();
    for(let i=0;i<nx;i++) for(let j=0;j<ny;j++) {
      const a=x0+(x1-x0)*i/nx,b=x0+(x1-x0)*(i+1)/nx;
      const c=y0+(y1-y0)*j/ny,d=y0+(y1-y0)*(j+1)/ny;
      quad(k,wind(a,c,off),wind(b,c,off),wind(b,d,off),wind(a,d,off),norm(a,c),norm(b,c),norm(b,d),norm(a,d));
    }
  }
  glassBand(V,-1.114,1.114,1.035,2.312,20,7);
  glassBand(N,-1.144,1.144,.969,1.04,20,1,.003);
  glassBand(N,-1.144,1.144,2.305,2.379,20,1,.003);
  for(const s of [-1,1]) {
    glassBand(N,s*1.105,s*1.177,1.025,2.32,2,7,.004);
    box(N,s*1.114,1.71,5.859,.091,1.428,.109);
  }
  rounded(N,0,2.479,5.861,2.302,.344,.104,.074,4);
  rounded(D,0,2.485,5.92,2.086,.242,.018,.036,3);
  rounded(C,0,2.704,5.848,2.21,.154,.118,.069,4);
  box(N,1.257,2.289,3.215,.028,.314,1.627);
  box(D,1.274,2.289,3.215,.009,.247,1.518);
  box(G,1.221,2.289,3.215,.044,.296,1.593);

  // Front fairing, bumper and recessed optics
  rounded(C,0,.743,5.855,2.322,.512,.187,.105,4);
  rounded(F,0,.408,5.846,2.367,.233,.226,.083,4);
  rounded(N,0,.265,5.844,2.327,.095,.21,.038,3);
  rounded(N,0,.548,5.955,1.248,.186,.035,.057,3);
  for(let i=0;i<4;i++) box(G,0,.483+i*.041,5.976,1.114,.012,.014);
  rounded(G,0,.372,5.965,.514,.118,.019,.017,2);
  for(const s of [-1,1]) {
    rounded(N,s*.907,.724,5.953,.432,.281,.048,.077,4);
    rounded(G,s*.907,.731,5.978,.384,.219,.015,.062,3);
    rounded(N,s*.907,.728,5.987,.363,.199,.008,.055,3);
    for(const dx of [-.076,.076]) {
      rod(G,v(s*.907+dx,.701,5.988),v(s*.907+dx,.701,5.994),.067,16);
      rod(W,v(s*.907+dx,.701,5.994),v(s*.907+dx,.701,5.999),.052,16);
    }
    rounded(A,s*.907,.797,5.995,.294,.033,.009,.014,2);
    rounded(W,s*.906,.398,5.967,.201,.043,.016,.018,2);
    rounded(N,s*.904,.302,5.961,.257,.018,.012,.007,2);
  }

  // Wiper linkages and blades
  for(const s of [-1,1]) {
    const a=wind(s*.72,1.035,.012), b=wind(s*.398,1.457,.014);
    rod(N,add(a,v(0,0,-.025)),a,.031,10);
    rod(N,a,b,.012,7);
    rod(G,add(a,v(.034,0,0)),add(b,v(.032,0,0)),.006,6);
    const blade=[];
    for(let i=0;i<=5;i++) blade.push(wind(s*(.29+.222*i/5),1.126+.756*i/5,.013));
    pipe(N,blade,.012,6);
  }

  // Rear window, engine hatch and lamp towers
  rounded(C,0,1.385,-5.899,2.294,2.315,.153,.104,4);
  rounded(N,0,1.897,-5.978,2.133,1.091,.028,.115,4);
  rounded(V,0,1.907,-5.994,2.01,.966,.009,.083,4);
  rounded(N,0,2.298,-5.999,.948,.213,.002,.025,2);
  rounded(F,0,.389,-5.902,2.34,.218,.173,.073,3);
  rounded(N,0,.251,-5.898,2.307,.087,.164,.035,3);
  rounded(N,0,.896,-5.979,1.677,.795,.025,.048,3);
  rounded(C,0,.896,-5.994,1.643,.761,.005,.041,3);
  for(let i=0;i<9;i++) box(N,0,.85+.042*i,-5.998,1.421,.019,.004);
  rounded(G,0,.647,-5.998,.504,.124,.004,.012,2);
  for(const s of [-1,1]) {
    rounded(N,s*.975,.881,-5.982,.192,.763,.031,.072,4);
    for(const [k,y,h] of [[R,1.127,.17],[A,.951,.121],[R,.788,.156],[W,.632,.093]]) {
      rounded(k,s*.975,y,-5.999,.137,h,.002,.033,3);
    }
    rounded(R,s*.916,2.56,-5.974,.24,.038,.019,.015,2);
  }
  rounded(R,0,2.553,-5.977,.603,.042,.022,.018,2);

  // Exterior service panels and side marker lights
  for(const s of [-1,1]) {
    for(const z of [-5.62,-3.57,-1.63,1.85,3.98,5.63]) {
      if(s===1 && doors.some(d=>Math.abs(d-z)<.66)) continue;
      panel(N,s,1.277,.553,z,.065,.14,.006);
      panel(A,s,1.282,.553,z,.039,.112,.006);
    }
    for(const z of [-5.56,5.57]) panel(A,s,1.276,2.554,z,.047,.131,.008);
  }
  panel(N,-1,1.276,.817,-4.752,.42,1.361,.005);
  for(let i=0;i<10;i++) panel(C,-1,1.281,.636+i*.04,-4.752,.017,1.324,.009);
  for(const z of [-1.57,.013,1.584]) {
    panel(N,-1,1.277,.762,z,.566,.009,.004);
    panel(G,-1,1.28,.981,z+.103,.019,.095,.008);
  }

  // Roof air-conditioning enclosure and fans
  box(N,0,2.86,-.69,1.806,.044,3.746);
  rounded(C,0,2.947,-.69,1.866,.198,3.634,.088,4);
  for(const s of [-1,1]) {
    for(let i=0;i<19;i++) box(N,s*.929,2.945,-2.264+i*.171,.012,.073,.091);
    box(G,s*.789,3.047,-.69,.035,.006,3.324);
  }
  for(const z of [-1.627,.213]) {
    rod(N,v(0,3.045,z),v(0,3.048,z),.619,32);
    rod(G,v(0,3.048,z),v(0,3.05,z),.104,16);
    for(let i=0;i<12;i++) {
      const a=TAU*i/12;
      rod(G,v(.11*Math.cos(a),3.049,z+.11*Math.sin(a)),v(.604*Math.cos(a),3.049,z+.604*Math.sin(a)),.006,5,false);
    }
  }
  for(const z of [-4.166,3.072]) {
    rounded(N,0,2.868,z,.785,.058,.849,.023,2);
    rounded(C,0,2.907,z,.743,.058,.803,.024,3);
  }

  // Mirror brackets and housings
  for(const s of [-1,1]) {
    const x=s*1.452;
    pipe(N,[v(s*1.214,2.441,5.583),v(s*1.395,2.441,5.655),v(x,2.369,5.82),v(x,2.178,5.82)],.025,10);
    rod(G,v(s*1.207,2.409,5.544),v(s*1.287,2.409,5.581),.046,10);
    rounded(N,x,1.991,5.821,.207,.43,.09,.062,4);
    rounded(G,x,1.996,5.772,.17,.379,.014,.042,3);
    box(N,x,1.901,5.762,.172,.011,.008);
  }

  // Passenger seats
  function seat(x,z,base,dir=1,k=S) {
    const y=base+.437;
    box(G,x,base+.213,z,.072,.426,.081);
    box(G,x,base+.034,z,.302,.038,.183);
    rounded(G,x,y-.038,z,.433,.088,.416,.038,2);
    rounded(k,x,y+.012,z+.009*dir,.422,.095,.411,.043,3);
    const a=-dir*.123;
    const bz=z-dir*.198;
    box(G,x,y+.267,bz-dir*.034,.428,.575,.059,a);
    box(k,x,y+.274,bz+dir*.009,.395,.506,.063,a);
    rounded(k,x,y+.533,bz-dir*.062,.393,.104,.083,.045,3);
    pipe(H,[v(x-.13,y+.559,bz-dir*.064),v(x-.13,y+.627,bz-dir*.064),v(x+.13,y+.627,bz-dir*.064),v(x+.13,y+.559,bz-dir*.064)],.012,6);
  }
  for(const z of [-3.88,-3.17,-2.44,-1.67,-.925,-.18,.565,1.31,2.055,2.79,3.526]) {
    const raised=axles.some(a=>Math.abs(a-z)<.62);
    seat(-.946,z,raised?1.046:.38);
    if(z<1.5) seat(-.478,z,z<-3.5?.483:.38);
  }
  for(const z of [-3.713,-3.005,-2.295,-1.559,-.822,1.397,2.135]) {
    seat(.95,z,axles.some(a=>Math.abs(a-z)<.62)?1.046:.38);
  }

  // Driver cabin, console and steering wheel
  box(G,-.778,.475,4.753,.927,.19,1.668);
  seat(-.786,4.571,.57,1,N);
  for(const x of [-1.034,-.535]) box(N,x,1.123,4.645,.062,.063,.335);
  rounded(N,-.721,1.048,5.449,1.047,.324,.494,.083,3);
  box(G,-.727,1.216,5.387,.863,.041,.308,-.12);
  box(D,-.759,1.249,5.409,.424,.023,.184,-.12);
  for(let i=0;i<6;i++) box(G,-.449+.042*i,1.25,5.32,.025,.017,.041);
  const hub=v(-.788,1.286,5.049);
  rod(N,v(-.788,.839,5.343),hub,.04,10);
  const steering=t=>add(hub,v(.205*Math.cos(t),.11*Math.sin(t),.173*Math.sin(t)));
  for(let i=0;i<24;i++) rod(N,steering(TAU*i/24),steering(TAU*(i+1)/24),.014,6,false);
  for(let i=0;i<3;i++) rod(N,hub,steering(TAU*i/3),.015,6,false);
  rod(N,add(hub,v(0,-.02,.014)),add(hub,v(0,.02,-.014)),.055,12);
  box(G,-.245,.849,4.652,.055,.932,1.44);
  box(V,-.245,1.735,4.473,.012,.837,1.048);
  box(N,-.245,1.31,4.473,.043,.038,1.094);
  box(G,-.736,.891,3.979,.995,1.02,.052);
  box(V,-.736,1.884,3.979,.995,.963,.014);
  box(N,-.736,2.369,3.979,1.01,.037,.039);
  box(N,-.245,1.886,3.979,.038,.967,.039);
  box(G,.055,.811,5.453,.273,.861,.329);
  rounded(N,.055,1.298,5.421,.31,.179,.291,.045,3);
  rounded(D,.055,1.306,5.27,.231,.111,.018,.018,2);

  // Rails, stanchions and grab loops
  for(const s of [-1,1]) {
    const x=s*.48;
    rod(H,v(x,2.169,-5.521),v(x,2.169,3.917),.019,10);
    for(const z of [-5.266,-3.934,-2.102,-.493,1.075,2.462,3.884]) {
      rod(H,v(x,2.167,z),v(x,2.609,z),.015,7);
      rod(G,v(x,2.568,z),v(x,2.604,z),.036,8);
    }
    for(let i=0;i<12;i++) {
      const z=-4.957+i*.736;
      pipe(N,[v(x,2.175,z),v(x,2.03,z)],.013,6);
      pipe(H,[v(x,2.038,z),v(x,1.938,z-.075),v(x,1.938,z+.075),v(x,2.038,z)],.012,6);
    }
  }
  for(const [x,z] of [[-.25,-4.02],[-.25,-2.051],[-.25,-.54],[-.25,1.65],[-.42,3.88],[.561,-4.072],[.561,-.414],[.561,.956],[.561,4.176],[.561,5.506]]) {
    rod(H,v(x,.38,z),v(x,2.607,z),.019,9);
    for(const y of [.397,2.584]) rod(G,v(x,y-.017,z),v(x,y+.017,z),.037,8);
    rod(H,v(x,2.169,z),v(Math.sign(x)*.48,2.169,z),.016,7);
    if(x>0) {
      pipe(H,[v(x,1.025,z),v(.989,1.025,z),v(1.143,1.124,z)],.018,8);
      box(G,.843,.739,z,.557,.509,.034);
      box(V,.843,1.299,z,.557,.567,.012);
      box(H,.843,1.585,z,.569,.028,.028);
    }
  }

  // Single wheel, outer face toward positive X
  lathe(T,[[.073,.272],[.112,.276],[.132,.298],[.14,.344],[.139,.407],[.128,.448],[.107,.471],[.086,.48],[-.086,.48],[-.107,.471],[-.128,.448],[-.139,.407],[-.14,.344],[-.132,.298],[-.112,.276],[-.073,.272],[.073,.272]],48);
  lathe(T,[[.116,.272],[.129,.28],[.136,.281],[.14,.27],[.138,.254],[.125,.247],[.103,.242],[.084,.225],[.071,.188],[.072,.149],[.086,.122],[.101,.106],[.105,0]],40);
  lathe(T,[[-.105,0],[-.105,.111],[-.08,.165],[-.081,.225],[-.124,.251],[-.13,.273],[.116,.272]],32);
  lathe(T,[[.103,.103],[.119,.101],[.126,.091],[.132,.076],[.132,0]],32);
  for(let i=0;i<10;i++) {
    const a=TAU*i/10,y=.135*Math.cos(a),z=.135*Math.sin(a);
    rod(T,v(.08,y,z),v(.098,y,z),.019,10);
    rod(T,v(.098,y,z),v(.119,y,z),.015,6);
    const t=a+PI/10;
    const cy=.204*Math.cos(t),cz=.204*Math.sin(t);
    const hole=(angle,x,r)=>v(x,cy+r*Math.cos(angle)*Math.cos(t)-r*1.32*Math.sin(angle)*Math.sin(t),cz+r*Math.cos(angle)*Math.sin(t)+r*1.32*Math.sin(angle)*Math.cos(t));
    for(let j=0;j<12;j++) {
      const u=TAU*j/12,w=TAU*(j+1)/12;
      quad(T,hole(u,.084,.023),hole(w,.084,.023),hole(w,.087,.019),hole(u,.087,.019),X);
      quad(T,hole(u,.087,.019),hole(w,.087,.019),hole(w,.078,.017),hole(u,.078,.017));
    }
  }
  for(const x of [-.066,-.023,.023,.066]) {
    lathe(T,[[x-.003,.4798],[x-.002,.4804],[x+.002,.4804],[x+.003,.4798]],40);
  }

  const result={assi};
  let triangles=0;
  for(const k of names) {
    const b=buffers[k],g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));
    g.computeBoundingBox();
    g.computeBoundingSphere();
    triangles+=b.p.length/9;
    result[k]=g;
  }
  if(triangles>32000) throw new RangeError(`autobus: ${triangles} triangles`);
  return result;
}