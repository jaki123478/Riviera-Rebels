// gru_porto · modello 3D di ChatGPT Astra
// astra
import * as THREE from "three";

const V=(x,y,z)=>new THREE.Vector3(x,y,z);

function builder(names){
  const groups=Object.fromEntries(names.map(k=>[k,{p:[],n:[],u:[]}]));
  const up=V(0,1,0);

  function add(k,g,pos,q,scale){
    const a=groups[k],p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;
    const idx=g.index,v=V(0,0,0),w=V(0,0,0);
    for(let i=0,l=idx?idx.count:p.count;i<l;i++){
      const j=idx?idx.getX(i):i;
      v.fromBufferAttribute(p,j).applyQuaternion(q).add(pos);
      w.fromBufferAttribute(n,j).applyQuaternion(q);
      a.p.push(v.x,v.y,v.z);
      a.n.push(w.x,w.y,w.z);
      if(scale)a.u.push(u.getX(j)*scale[0],u.getY(j)*scale[1]);
      else{
        const x=Math.abs(w.x),y=Math.abs(w.y),z=Math.abs(w.z);
        if(y>=x&&y>=z)a.u.push(v.x,v.z);
        else if(x>=z)a.u.push(v.z,v.y);
        else a.u.push(v.x,v.y);
      }
    }
    g.dispose();
  }

  function box(k,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    add(k,new THREE.BoxGeometry(w,h,d),V(x,y,z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)));
  }

  function beam(k,a,b,w,d=w){
    const p=V(...a),v=V(...b).sub(p),l=v.length();
    if(l<1e-6)return;
    const q=new THREE.Quaternion().setFromUnitVectors(up,v.normalize());
    add(k,new THREE.BoxGeometry(w,l,d),p.addScaledVector(v,l/2),q);
  }

  function rod(k,a,b,r,s=8,r2=r,open=false){
    const p=V(...a),v=V(...b).sub(p),l=v.length();
    if(l<1e-6)return;
    const q=new THREE.Quaternion().setFromUnitVectors(up,v.normalize());
    add(k,new THREE.CylinderGeometry(r2,r,l,s,1,open),
      p.addScaledVector(v,l/2),q,[Math.PI*(r+r2),l]);
  }

  function quad(k,a,b,c,d,flip=false){
    const g=groups[k],p=V(...a),v=V(...b).sub(p),w=V(...d).sub(p);
    const n=v.clone().cross(w).normalize();
    if(flip)n.negate();
    const l=v.length(),h=w.length();
    const pts=[a,b,c,d],uv=[[0,0],[l,0],[l,h],[0,h]];
    for(const i of flip?[0,2,1,0,3,2]:[0,1,2,0,2,3]){
      g.p.push(...pts[i]);g.n.push(n.x,n.y,n.z);g.u.push(...uv[i]);
    }
  }

  function finish(){
    const out={};
    for(const [k,a] of Object.entries(groups)){
      const g=new THREE.BufferGeometry();
      g.setAttribute("position",new THREE.Float32BufferAttribute(a.p,3));
      g.setAttribute("normal",new THREE.Float32BufferAttribute(a.n,3));
      g.setAttribute("uv",new THREE.Float32BufferAttribute(a.u,2));
      g.computeBoundingBox();
      g.computeBoundingSphere();
      out[k]=g;
    }
    return out;
  }
  return {box,beam,rod,quad,finish};
}

export function container(){
  const {box:B,rod:R,quad:Q,finish}=builder(["lamiera","telaio","acciaio"]);
  const L="lamiera",T="telaio",A="acciaio";
  const X=3.03,Z=1.22,H=2.59;

  // Perimeter frame and corner fittings
  for(const s of [-1,1]){
    for(const y of [.105,2.515])
      B(T,0,y,s*1.155,5.84,y<1?.18:.13,.13);
    for(const y of [.105,2.515])
      B(T,s*2.965,y,0,.13,y<1?.18:.13,2.18);
    for(const t of [-1,1]){
      B(T,s*2.947,1.295,t*1.137,.15,2.35,.15);
      for(const y of [.06,2.53]){
        B(A,s*2.941,y,t*1.139,.178,.12,.162);
        B(T,s*2.941,y<1?.001:2.589,t*1.139,.085,.002,.048);
        B(T,s*3.029,y,t*1.139,.002,.045,.072);
        B(T,s*2.941,y,t*1.219,.075,.045,.002);
      }
    }
  }
  B(T,0,.145,0,5.82,.095,2.25);
  for(let i=0;i<9;i++)B(T,-2.64+i*.66,.073,0,.075,.116,2.25);

  // Pressed steel side walls
  function corrugate(k,n,start,end,point,flip){
    const pitch=(end-start)/n;
    for(let i=0;i<n;i++){
      const a=start+i*pitch;
      const shape=[[0,0],[.18,0],[.31,1],[.69,1],[.82,0],[1,0]];
      for(let j=0;j<5;j++){
        const [u,h]=shape[j],[v,g]=shape[j+1];
        const p=a+u*pitch,q=a+v*pitch;
        Q(k,point(p,h,0),point(q,g,0),point(q,g,1),point(p,h,1),flip);
      }
    }
  }
  for(const s of [-1,1]){
    corrugate(L,27,-2.88,2.88,
      (x,h,t)=>[x,.185+t*2.275,s*(1.151+.043*h)],s<0);
    for(const y of [.19,2.455])
      B(L,0,y,s*1.17,5.77,.028,.052);
  }
  corrugate(L,11,-1.075,1.075,
    (z,h,t)=>[-2.951-.045*h,.185+t*2.275,z],false);
  corrugate(L,24,-2.91,2.91,
    (x,h,t)=>[x,2.538+.027*h,-1.1+t*2.2],true);

  // Twin doors, seals, hinges and locking gear
  for(const s of [-1,1]){
    B(L,2.946,1.315,s*.541,.054,2.24,1.055);
    B(T,2.976,1.315,s*.022,.028,2.265,.032);
    for(const z of [s*.075,s*1.025])
      B(T,2.977,1.315,z,.042,2.22,.045);
    for(const y of [.245,.78,1.32,1.86,2.39])
      B(L,2.979,y,s*.54,.043,.095,.945);
    for(const y of [.39,1.08,1.8,2.27]){
      B(A,2.995,y,s*1.02,.035,.065,.185);
      R(A,[3.006,y-.055,s*1.096],[3.006,y+.055,s*1.096],.019,6);
    }
    for(const z of [s*.29,s*.81]){
      R(A,[3.007,.17,z],[3.007,2.459,z],.016,8);
      for(const y of [.205,.68,1.78,2.424])
        B(A,3.003,y,z,.049,.051,.07);
      B(A,3.009,1.005,z-s*.088,.035,.033,.195);
      B(T,2.99,1.005,z-s*.165,.035,.105,.052);
    }
  }
  return finish();
}

export function gruPorto(){
  const f=builder(["rosso","grigio","nero","cemento"]);
  const c=builder(["grigio","vetro","rosso"]);
  const sp=builder(["giallo","nero"]);
  const {box:B,beam:D,rod:R}=f;
  const r="rosso",g="grigio",n="nero",m="cemento";
  const quota=23.65,corsa=[-9.5,26.5];

  // Rails and travelling bogies
  for(const z of [-6.5,6.5]){
    B(m,0,.075,z,23,.15,1.22);
    B(g,0,.175,z,23,.055,.26);
    B(g,0,.235,z,23,.1,.085);
    B(g,0,.303,z,23,.048,.155);
    for(let i=-10;i<=10;i+=2){
      for(const t of [-1,1])
        B(n,i,.216,z+t*.15,.15,.075,.09);
    }
    for(const s of [-1,1]){
      const x=s*7;
      for(const dx of [-1.17,-.39,.39,1.17]){
        const a=x+dx;
        R(n,[a,.682,z-.185],[a,.682,z+.185],.355,16);
        for(const t of [-1,1]){
          R(g,[a,.682,z+t*.176],[a,.682,z+t*.224],.302,12);
          R(n,[a,.682,z+t*.224],[a,.682,z+t*.249],.115,8);
        }
      }
      for(const t of [-1,1]){
        B(r,x,1.023,z+t*.315,3.45,.48,.155);
        for(const dx of [-1.17,-.39,.39,1.17])
          B(g,x+dx,.765,z+t*.315,.29,.32,.18);
      }
      B(r,x,1.34,z,3.61,.27,.87);
      B(g,x,1.57,z,1.48,.21,.97);
      R(n,[x,1.665,z],[x,1.79,z],.495,12);
      B(r,x,1.94,z,1.38,.33,1.19);
      for(const t of [-1,1]){
        B(n,x+t*1.87,1.16,z,.18,.27,.47);
        R(g,[x+t*1.94,1.16,z],[x+t*2.08,1.16,z],.115,8);
      }
    }
  }

  // Portal legs and cross bracing
  for(const s of [-1,1]){
    const x=s*7;
    B(r,x,2.27,0,.84,.71,13.85);
    for(const t of [-1,1]){
      const z=t*6.5;
      const a=[x,2.03,z],b=[s*3.35,22.26,t*5.45];
      D(r,a,b,1.02,1.08);
      for(const h of [.035,.31,.64,.965]){
        const p=a.map((v,i)=>v+(b[i]-v)*h);
        const q=a.map((v,i)=>v+(b[i]-v)*(h+.009));
        D(r,p,q,1.18,1.24);
      }
      D(r,[x,2.55,t*5.9],[s*5.4,10.7,t*.12],.41,.43);
      D(r,[s*5.38,10.6,t*.12],[s*3.46,21.8,t*5.36],.37,.39);
      D(r,[x,2.63,z],[s*5.2,2.63,z],.29,.34);
    }
    B(r,s*5.43,10.65,0,.66,.72,12.55);
    B(r,s*3.37,21.87,0,1.05,1.09,12.65);
    B(g,s*5.43,11.06,0,.91,.105,12.55);
  }
  for(const t of [-1,1]){
    B(r,0,21.89,t*5.45,7.85,1.22,1.24);
    for(const s of [-1,1]){
      D(r,[s*4.52,15.8,t*5.78],[s*.75,21.75,t*5.45],.55,.59);
      B(r,s*3.35,22.35,t*5.45,1.53,.39,1.64);
    }
  }

  // Main twin box girders and transverse diaphragms
  for(const s of [-1,1]){
    const x=s*2.85;
    B(r,x,22.91,8.35,.66,1.24,41.9);
    for(const y of [22.29,23.53])
      B(r,x,y,8.35,.87,.13,41.9);
    B(g,x,23.625,8.35,.17,.05,41.65);
    for(let i=0;i<=20;i++){
      const z=-12.42+i*2.08;
      B(r,x+s*.354,22.91,z,.075,1.19,.114);
    }
    for(const z of [-12.28,28.98]){
      B(g,x,23.86,z,.47,.46,.32);
      B(n,x,23.88,z+(z<0?.21:-.21),.34,.3,.16);
    }
  }
  for(let i=0;i<=14;i++){
    const z=-12.4+i*2.96;
    B(r,0,22.48,z,5.73,.38,.32);
    if(i<14){
      const s=i%2?1:-1;
      D(r,[-s*2.64,22.39,z],[s*2.64,22.39,z+2.96],.155,.155);
    }
  }
  for(const z of [-12.5,29.2])
    B(r,0,22.98,z,6.53,1.29,.23);

  // Pylons, head beams and tension stays
  for(const s of [-1,1]){
    const x=s*3.35;
    for(const t of [-1,1]){
      D(r,[x,22.33,t*5.45],[x,33.38,.45],.71,.76);
      D(r,[x,26.02,t*3.61],[x,29.65,-t*1.42],.24,.24);
    }
    B(r,x,26.04,.16,.53,.44,7.41);
    B(r,x,33.43,.45,.91,.72,1.36);
    for(const z of [-11.9,15.6,28.3]){
      const a=[x,33.54,.45],b=[s*2.95,23.36,z];
      R(g,a,b,z>20?.105:.084,10);
      for(const h of [.015,.94]){
        const p=a.map((v,i)=>v+(b[i]-v)*h);
        const q=a.map((v,i)=>v+(b[i]-v)*(h+.043));
        R(n,p,q,.145,8);
      }
      B(r,s*2.95,23.45,z,.56,.58,.67);
    }
    R(g,[x-.47,33.51,.45],[x+.47,33.51,.45],.31,12);
  }
  B(r,0,33.47,.45,7.58,.74,1.01);
  B(g,0,33.91,.45,7.7,.18,1.19);
  B(r,0,28.51,.25,6.81,.48,.53);
  for(const s of [-1,1])
    D(r,[s*3.35,28.52,.25],[-s*3.35,33.42,.45],.22,.24);

  // Service walkways and handrails
  function rail(a,b,step=2){
    const p=V(...a),v=V(...b).sub(p),len=v.length();
    const count=Math.ceil(len/step);
    for(let i=0;i<=count;i++){
      const q=p.clone().addScaledVector(v,i/count);
      B(g,q.x,q.y+.52,q.z,.052,1.04,.052);
    }
    for(const h of [.52,1.04])
      D(g,[a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],.047,.047);
  }
  for(const s of [-1,1]){
    B(g,s*3.68,22.38,8.35,.97,.125,41.9);
    B(g,s*4.13,22.51,8.35,.065,.21,41.9);
    rail([s*4.13,22.44,-12.55],[s*4.13,22.44,29.24],2.65);
    for(let i=0;i<14;i++){
      const z=-12.22+i*3.15;
      D(g,[s*3.13,21.88,z],[s*4.07,22.34,z],.085,.085);
    }
  }
  for(const z of [-12.56,29.24]){
    B(g,0,22.39,z,8.32,.11,.73);
    rail([-4.13,22.45,z],[4.13,22.45,z],2.1);
  }

  // Switchback access staircase
  const sx=-7.98,sz=-5.85;
  for(const x of [sx-.92,sx+.92]){
    for(const z of [sz-2.28,sz+2.28])
      B(r,x,11.45,z,.16,22.02,.16);
    for(let i=0;i<7;i++){
      const y=.44+i*3.14;
      D(g,[x,y,sz-2.28],[x,y+3.14,sz+2.28],.085,.085);
    }
  }
  for(let i=0;i<=7;i++){
    const y=.46+i*3.14,t=i%2?1:-1;
    B(g,sx,y,sz+t*1.94,2.01,.12,.92);
    rail([sx-.96,y+.06,sz+t*2.36],[sx+.96,y+.06,sz+t*2.36]);
    if(i===7)break;
    const x=sx+(i%2?.46:-.46);
    const z0=sz+t*1.59,z1=sz-t*1.59;
    for(const dx of [-.395,.395]){
      D(g,[x+dx,y-.04,z0],[x+dx,y+3.1,z1],.085,.12);
      D(g,[x+dx,y+1.02,z0],[x+dx,y+4.16,z1],.044,.044);
      for(const h of [0,.5,1])
        B(g,x+dx,y+.5+3.14*h,z0+(z1-z0)*h,.042,1.04,.042);
    }
    for(let j=0;j<16;j++){
      const h=(j+.5)/16;
      B(g,x,y+(j+1)*3.14/16,z0+(z1-z0)*h,.82,.055,.227);
    }
  }
  B(g,-6.02,22.43,sz+1.94,4.12,.14,.94);
  for(const t of [-1,1])
    rail([-7.14,22.5,sz+1.94+t*.45],[-4.12,22.5,sz+1.94+t*.45]);
  for(const y of [3.6,9.88,16.16,22.44]){
    const x=-7+(y-2)*.18;
    D(r,[sx+.92,y,sz-2.28],[x,y,-6.05],.17,.17);
  }

  // Machinery house and rear platform
  B(r,0,24.03,-8.46,5.58,.46,6.68);
  B(g,0,25.77,-8.69,5.17,3.1,5.91);
  B(r,0,27.39,-8.69,5.55,.19,6.22);
  B(g,0,27.52,-8.69,5.43,.09,6.12);
  for(const s of [-1,1]){
    for(const z of [-11.56,-8.72,-5.82])
      B(r,s*2.59,25.78,z,.12,3.09,.135);
    for(let j=0;j<8;j++)
      B(n,s*2.598,25.14+j*.142,-9.64,.045,.064,1.92);
    B(r,s*2.61,26.88,-8.69,.13,.12,5.88);
    B(g,s*1.47,27.78,-9.38,1.22,.43,1.49);
    for(let j=0;j<5;j++)
      B(n,s*1.47,28.004,-9.87+j*.245,.99,.028,.084);
  }
  B(n,-1.39,25.36,-5.72,1.03,2.19,.063);
  B(g,-1.39,25.35,-5.676,.92,2.09,.055);
  B(n,-1.07,25.31,-5.631,.065,.21,.053);
  for(const x of [.02,.94,1.86]){
    B(n,x,26.13,-5.716,.79,.87,.066);
    B(g,x,26.13,-5.672,.71,.785,.037);
  }
  for(const s of [-1,1]){
    B(g,s*1.34,23.87,-11.91,2.46,.65,.76);
    for(let j=0;j<3;j++)
      B(m,s*1.34,24.46+j*.4,-12.01,2.34,.36,.83);
  }

  // Electrical festoon and suspended cable loops
  B(g,3.67,24.55,7.56,.116,.176,37.28);
  for(let i=0;i<=9;i++){
    const z=-10.89+i*4.1;
    B(g,3.66,23.47,z,.108,2.15,.108);
    D(g,[3.15,23.13,z],[3.67,24.46,z],.076,.076);
  }
  for(let i=0;i<14;i++){
    const z=-10.74+i*.75;
    B(n,3.67,24.43,z,.25,.18,.21);
    for(const dx of [-.065,.065]){
      let a=[3.67+dx,24.37,z];
      for(let j=1;j<=6;j++){
        const t=j/6,b=[3.67+dx,24.37-1.42*Math.sin(Math.PI*t),z+.75*t];
        R(n,a,b,.027,6,.027,true);
        a=b;
      }
    }
  }

  // Trolley, hoist drums and operator cabin
  {
    const {box:B,rod:R,beam:D}=c;
    for(const s of [-1,1]){
      B(r,s*2.85,.56,0,.49,.5,4.39);
      for(const z of [-1.57,1.57]){
        R(g,[s*2.85-.17,.25,z],[s*2.85+.17,.25,z],.25,14);
        B(r,s*2.85,.34,z,.46,.31,.68);
      }
      B(r,0,.72,s*1.89,6.13,.37,.38);
      B(g,s*1.78,.91,0,.18,.28,3.79);
      B(g,s*2.34,.846,0,.81,.085,3.73);
      for(const z of [-1.72,0,1.72])
        B(g,s*2.66,1.39,z,.053,1.09,.053);
      for(const y of [1.4,1.92])
        B(g,s*2.66,y,0,.052,.052,3.52);
    }
    B(g,0,.863,0,3.85,.135,3.61);
    for(const z of [-.79,.79]){
      R(g,[-1.28,1.36,z],[1.28,1.36,z],.395,20);
      for(const x of [-1.28,1.28]){
        R(r,[x-.055,1.36,z],[x+.055,1.36,z],.47,16);
        B(g,x,1.147,z,.18,.44,.74);
      }
      for(let j=0;j<8;j++){
        const x=-.98+j*.28;
        R(g,[x,1.36,z],[x+.035,1.36,z],.414,12);
      }
      R(r,[1.34,1.36,z],[2.12,1.36,z],.266,12);
    }
    B(r,0,1.94,0,4.58,.139,3.18);
    for(const x of [-2.18,2.18])
      for(const z of [-1.45,1.45])
        B(g,x,1.43,z,.088,1.02,.088);

    const x=-3.75,z=.48;
    B(r,-3.35,.65,z,1.94,.27,2.66);
    B(g,x,.34,z,1.91,.2,2.39);
    B(r,x,-2.14,z,1.91,.23,2.39);
    B(g,x,-1.85,z,1.81,.42,2.29);
    B("vetro",x,-.71,z,1.733,1.84,2.207);
    for(const s of [-1,1]){
      for(const t of [-1,1])
        B(g,x+s*.88,-.75,z+t*1.12,.085,2.27,.085);
      B(g,x+s*.88,-.71,z,.072,1.94,.076);
      B(g,x,-.71,z+s*1.12,.073,1.94,.076);
      B(g,x+s*.88,-1.34,z,.076,.073,2.26);
      B(g,x,-1.34,z+s*1.12,1.81,.073,.076);
      D(r,[-2.85,.62,z+s*1.03],[x+.8,-1.97,z+s*1.03],.124,.124);
    }
    B(g,x,-1.53,z+.57,1.43,.13,.46);
    B(g,x,-1.38,z-.34,.54,.15,.56);
    B(g,x,-1.01,z-.6,.54,.68,.12,-.14);
    for(const s of [-1,1])
      for(const t of [-1,1]){
        const a=s*1.42,b=t*1.12;
        B(r,a,.39,b,.36,.49,.46);
        R(g,[a-.18,.17,b],[a+.18,.17,b],.21,12);
      }
  }

  // ISO spreader, twistlocks and sheave housings
  {
    const {box:B,rod:R,beam:D}=sp;
    const y="giallo";
    for(const s of [-1,1]){
      B(y,0,.32,s*.78,5.91,.39,.29);
      B(y,s*2.925,.305,0,.29,.43,2.43);
      B(n,s*1.72,.329,0,.37,.29,1.65);
      for(const t of [-1,1]){
        const x=s*2.925,z=t*1.128;
        B(y,x,.188,z,.32,.284,.27);
        B(n,x,.052,z,.196,.104,.154);
        B(n,x,-.024,z,.118,.074,.072);
        B(y,s*1.42,.6,t*.78,.47,.34,.34);
        R(n,[s*1.42-.13,.752,t*.78],[s*1.42+.13,.752,t*.78],.19,12);
        D(y,[s*.69,.51,t*.35],[s*2.73,.51,t*.78],.13,.14);
        B(n,s*2.56,.539,t*.78,.245,.052,.302);
      }
    }
    B(y,0,.399,0,2.82,.41,1.28);
    B(n,0,.641,0,1.71,.094,.86);
    B(y,0,.744,0,1.39,.15,.69);
    for(const z of [-.45,.45]){
      R(n,[-1.32,.623,z],[1.32,.623,z],.075,8);
      for(const x of [-1.19,1.19])
        B(y,x,.637,z,.145,.22,.21);
    }
  }

  return {
    fissa:f.finish(),
    carrello:c.finish(),
    spreader:sp.finish(),
    corsa,
    quota
  };
}