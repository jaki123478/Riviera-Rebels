// barca_vela · modello 3D di ChatGPT Astra
// astra
import * as T from "three";

const PI=Math.PI, TAU=2*PI;
const V=(x,y,z)=>new T.Vector3(x,y,z);
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=x=>Math.max(0,Math.min(1,x));

function builder(names){
  const groups=Object.fromEntries(names.map(k=>[k,{p:[],n:[],u:[]}]));

  function grid(k,n,m,fn,wrap=false,flip=false){
    const g=groups[k],P=[],N=[],U=[],W=n+1;
    for(let j=0;j<=m;j++){
      for(let i=0;i<=n;i++){
        const a=j*W+i,p=fn(i/n,j/m);
        P.push(p);
        N.push(V(0,0,0));
        U.push([
          i?U[a-1][0]+p.distanceTo(P[a-1]):0,
          j?U[a-W][1]+p.distanceTo(P[a-W]):0
        ]);
      }
    }
    const F=[];
    function face(a,b,c){
      if(flip)[b,c]=[c,b];
      const q=P[b].clone().sub(P[a]).cross(P[c].clone().sub(P[a]));
      if(q.lengthSq()<1e-20)return;
      N[a].add(q);N[b].add(q);N[c].add(q);
      F.push(a,b,c);
    }
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      const a=j*W+i;
      face(a,a+1,a+W);
      face(a+1,a+W+1,a+W);
    }
    if(wrap)for(let j=0;j<=m;j++){
      const a=j*W,b=a+n;
      N[a].add(N[b]);N[b].copy(N[a]);
    }
    N.forEach(v=>v.normalize());
    for(const a of F){
      const p=P[a],q=N[a];
      g.p.push(p.x,p.y,p.z);
      g.n.push(q.x,q.y,q.z);
      g.u.push(...U[a]);
    }
  }

  function tube(k,points,r,s=6,caps=true){
    const p=points.map(a=>a.isVector3?a:V(...a)),l=p.length-1;
    const A=[],B=[];
    let a;
    for(let i=0;i<=l;i++){
      const d=p[Math.min(l,i+1)].clone().sub(p[Math.max(0,i-1)]).normalize();
      if(!a)a=Math.abs(d.y)<.9?V(0,1,0):V(1,0,0);
      a=a.clone().addScaledVector(d,-a.dot(d)).normalize();
      if(a.lengthSq()<.5)a=V(0,0,1).cross(d).normalize();
      A.push(a);B.push(d.clone().cross(a));
    }
    const radius=i=>Array.isArray(r)?r[i]:r;
    function ring(i,t,f=1){
      return p[i].clone()
        .addScaledVector(A[i],Math.cos(TAU*t)*radius(i)*f)
        .addScaledVector(B[i],Math.sin(TAU*t)*radius(i)*f);
    }
    grid(k,s,l,(u,v)=>ring(Math.round(v*l),u),true);
    if(caps){
      grid(k,s,1,(u,v)=>ring(0,u,v),true);
      grid(k,s,1,(u,v)=>ring(l,u,v),true,true);
    }
  }

  function rod(k,a,b,r,s=6,caps=true){tube(k,[a,b],r,s,caps);}

  function box(k,x,y,z,w,h,d,r=.015,rot=0){
    r=Math.min(r,w*.45,h*.45,d*.45);
    const c=Math.cos(rot),s=Math.sin(rot);
    const tr=(a,b,e)=>V(x+a*c+e*s,y+b,z+e*c-a*s);
    const corners=[[1,1],[-1,1],[-1,-1],[1,-1]];
    function ring(i,b,inset){
      const j=Math.floor(i/3)%4,t=(i%3)*PI/4+j*PI/2;
      const [a,e]=corners[j];
      return tr(a*(w/2-r)+(r-inset)*Math.cos(t),b,
        e*(d/2-r)+(r-inset)*Math.sin(t));
    }
    const levels=[[-h/2,r*.65],[-h/2+r*.7,0],[h/2-r*.7,0],[h/2,r*.65]];
    grid(k,12,3,(u,v)=>{
      const [b,q]=levels[Math.round(v*3)];
      return ring(Math.round(u*12)%12,b,q);
    },true,true);
    for(const sign of [-1,1]){
      grid(k,12,1,(u,v)=>{
        const b=sign*h/2;
        return tr(0,b,0).lerp(ring(Math.round(u*12)%12,b,r*.65),v);
      },true,sign<0);
    }
  }

  function ell(k,x,y,z,a,b,c,n=12,m=6){
    grid(k,n,m,(u,v)=>{
      const t=TAU*u,q=PI*(v-.5);
      return V(x+a*Math.cos(t)*Math.cos(q),y+b*Math.sin(q),z+c*Math.sin(t)*Math.cos(q));
    },true,true);
  }

  function finish(){
    const out={};
    for(const [k,g] of Object.entries(groups)){
      const geo=new T.BufferGeometry();
      geo.setAttribute("position",new T.Float32BufferAttribute(g.p,3));
      geo.setAttribute("normal",new T.Float32BufferAttribute(g.n,3));
      geo.setAttribute("uv",new T.Float32BufferAttribute(g.u,2));
      geo.computeBoundingBox();
      geo.computeBoundingSphere();
      out[k]=geo;
    }
    return out;
  }
  return {grid,tube,rod,box,ell,finish};
}

function profile(rows,z){
  let i=0;
  while(i<rows.length-2&&z>rows[i+1][0])i++;
  const a=rows[i],b=rows[i+1],p=rows[Math.max(0,i-1)],q=rows[Math.min(rows.length-1,i+2)];
  const t=clamp((z-a[0])/(b[0]-a[0])),t2=t*t,t3=t2*t;
  return a.slice(1).map((v,j)=>{
    const k=j+1,h=b[0]-a[0];
    const m=(b[k]-p[k])*h/(b[0]-p[0]);
    const n=(q[k]-a[k])*h/(q[0]-a[0]);
    return (2*t3-3*t2+1)*v+(t3-2*t2+t)*m+
      (-2*t3+3*t2)*b[k]+(t3-t2)*n;
  });
}

export function barcaVela(){
  const {grid,tube,rod,box,ell,finish}=builder(
    ["bianco","teak","vetro","acciaio","vela","corda","nero","rosso"]
  );

  // Hull and sheer
  const stations=[
    [-7,1.53,1.04,-.04],[-6.3,1.83,1.08,-.32],
    [-4.7,2.09,1.12,-.66],[-2.2,2.22,1.15,-.88],
    [0,2.17,1.19,-.94],[2,1.89,1.24,-.81],
    [4,1.36,1.32,-.57],[5.6,.72,1.42,-.33],
    [6.65,.18,1.51,-.08],[7,.018,1.56,.12]
  ];
  const sec=z=>profile(stations,z);
  const deck=(x,z)=>{
    const [w,h]=sec(z);
    return h+.065*(1-Math.min(1,x*x/(w*w)));
  };
  function hull(z,t,side){
    const [w,h,b]=sec(z);
    const a=t*PI/2;
    return V(side*w*Math.pow(Math.sin(a),.77)*(1-.035*Math.sin(PI*t)),
      b+(h-b)*(1-Math.pow(Math.cos(a),1.16)),z);
  }
  for(const s of [-1,1]){
    grid("bianco",14,40,(u,v)=>hull(-7+14*v,u,s),false,s===1);
    grid("bianco",5,40,(u,v)=>{
      const z=-7+14*v,x=s*sec(z)[0]*u;
      return V(x,deck(x,z),z);
    },false,s===1);
    for(const [k,t,w] of [["nero",.57,.013],["rosso",.542,.009]]){
      grid(k,1,36,(u,v)=>{
        const p=hull(-7+14*v,t+w*u,s);
        p.x+=s*.005;
        return p;
      },false,s===1);
    }
    tube("acciaio",Array.from({length:29},(_,i)=>{
      const z=-7+i*.5,[w,h]=sec(z);
      return [s*w,h+.015,z];
    }),.024,6,false);
  }
  for(const z of [-7,7]){
    grid("bianco",16,1,(u,v)=>{
      const t=Math.abs(2*u-1),p=hull(z,t,u<.5?-1:1);
      return p.lerp(V(p.x,deck(p.x,z),z),v);
    },false,z<0);
  }

  // Keel, rudder and bathing platform
  grid("bianco",14,5,(u,v)=>{
    const a=TAU*u;
    return V((.12-.045*v)*Math.cos(a),-.72-1.42*v,
      -.3-.32*v+(1.13-.49*v)*Math.sin(a));
  },true);
  ell("nero",0,-2.14,-.65,.19,.15,1.04,16,6);
  grid("bianco",12,4,(u,v)=>V(.065*Math.cos(TAU*u),-.13-1.55*v,
    -5.75-.25*v+(.43-.13*v)*Math.sin(TAU*u)),true);
  rod("acciaio",[0,-.55,-5.75],[0,.4,-5.75],.055,8);
  box("bianco",0,.43,-6.91,2.85,.13,.61,.055);
  box("teak",0,.505,-6.94,2.71,.035,.52,.014);
  for(const s of [-1,1]){
    tube("acciaio",[[s*.34,.5,-7.12],[s*.34,.42,-7.27],
      [s*.34,-.38,-7.27]],.024,6);
  }
  for(let i=0;i<3;i++)rod("acciaio",[-.34,.31-i*.27,-7.27],
    [.34,.31-i*.27,-7.27],.022,6);

  // Cockpit
  box("teak",0,1.185,-4.47,2.74,.07,4.23,.03);
  for(const s of [-1,1]){
    box("bianco",s*1.35,1.39,-3.93,.55,.49,3.55,.09);
    box("teak",s*1.31,1.65,-3.93,.54,.055,3.46,.025);
    box("bianco",s*1.64,1.56,-3.91,.16,.66,3.62,.06);
    box("teak",s*1.64,1.9,-3.91,.17,.045,3.56,.02);
    box("bianco",s*1.36,1.38,-6.22,.55,.42,.8,.075);
    box("teak",s*1.36,1.61,-6.22,.56,.05,.79,.023);
    for(let i=0;i<4;i++){
      const x=s*(1.12+i*.125);
      rod("nero",[x,1.68,-5.59],[x,1.68,-2.28],.004,4,false);
    }
  }
  for(let i=-5;i<=5;i++){
    const x=i*.19;
    rod("nero",[x,1.222,-6.48],[x,1.222,-2.4],.004,4,false);
  }
  box("bianco",0,1.49,-3.8,.46,.59,1.27,.065);
  box("teak",0,1.81,-3.8,.79,.07,1.52,.033);
  for(const s of [-1,1]){
    rod("acciaio",[s*.26,1.85,-4.44],[s*.26,1.85,-3.16],.013,6);
  }

  // Twin steering stations
  for(const s of [-1,1]){
    const x=s*.86,y=1.94,z=-5.58;
    box("bianco",x,1.56,z+.15,.25,.68,.34,.075);
    box("nero",x,1.94,z+.15,.32,.13,.3,.04);
    box("vetro",x,2.015,z+.15,.23,.022,.21,.01);
    rod("acciaio",[x,y,z-.09],[x,y,z+.23],.067,10);
    const ring=Array.from({length:25},(_,i)=>{
      const a=TAU*i/24;
      return [x+.445*Math.cos(a),y+.445*Math.sin(a),z-.1];
    });
    tube("nero",ring,.022,6,false);
    for(let i=0;i<6;i++){
      const a=TAU*i/6;
      rod("acciaio",[x,y,z-.1],[x+.439*Math.cos(a),y+.439*Math.sin(a),z-.1],.012,5,false);
    }
    rod("acciaio",[x+s*.2,1.81,z+.15],[x+s*.26,2.04,z+.12],.014,6);
    ell("nero",x+s*.26,2.04,z+.12,.035,.045,.035,8,4);
  }

  // Coachroof
  const roofRows=[
    [-2.46,1.39,1.94],[-2.2,1.45,2.01],[-1.2,1.48,2.055],
    [.7,1.38,2.04],[2.25,1.16,1.96],[3.22,.86,1.8],[3.62,.66,1.55]
  ];
  const roof=z=>profile(roofRows,z);
  function cabin(z,t,s){
    const [w,h]=roof(z),a=t*PI/2;
    const x=s*w*(1-.16*Math.pow(Math.sin(a),2));
    return V(x,1.2+(h-1.2)*Math.sin(a),z);
  }
  for(const s of [-1,1]){
    grid("bianco",6,22,(u,v)=>cabin(-2.46+6.08*v,u,s),false,s<0);
    grid("bianco",4,22,(u,v)=>{
      const z=-2.46+6.08*v,[w,h]=roof(z);
      return V(s*.84*w*u,h+.074*(1-u*u),z);
    },false,s>0);
    for(const [a,b] of [[-2.12,-.86],[-.76,.57],[.67,1.82],[1.92,2.82]]){
      grid("vetro",3,6,(u,v)=>{
        const z=mix(a,b,v),p=cabin(z,.31+.29*u,s);
        p.x+=s*.014;
        return p;
      },false,s<0);
      for(const t of [.31,.60]){
        tube("acciaio",Array.from({length:5},(_,i)=>{
          const p=cabin(mix(a,b,i/4),t,s);
          p.x+=s*.019;
          return p;
        }),.012,5,false);
      }
    }
    tube("acciaio",Array.from({length:13},(_,i)=>{
      const z=-1.98+i*.38,[w,h]=roof(z);
      return [s*w*.7,h+.13,z];
    }),.019,6);
    for(const z of [-1.98,-.84,.3,1.44,2.58]){
      const [w,h]=roof(z);
      rod("acciaio",[s*w*.7,h+.015,z],[s*w*.7,h+.13,z],.017,5);
    }
  }
  for(const z of [-2.46,3.62]){
    grid("bianco",12,1,(u,v)=>{
      const p=cabin(z,Math.sin(PI*u),u<.5?-1:1);
      const x=(u*2-1)*roof(z)[0];
      return V(x,mix(1.19,roof(z)[1]+.065*(1-(2*u-1)**2),v),z);
    },false,z<0);
  }
  box("teak",0,1.639,-2.49,.89,.82,.075,.035);
  box("vetro",0,1.77,-2.535,.73,.44,.03,.014);
  box("bianco",0,2.103,-1.84,1.01,.095,1.25,.04);
  box("vetro",0,2.161,-1.84,.88,.032,1.08,.015);
  for(const z of [.08,1.8,4.28]){
    const h=z<3?roof(z)[1]+.085:deck(0,z);
    box("acciaio",0,h+.025,z,.79,.065,.69,.03);
    box("vetro",0,h+.068,z,.69,.035,.59,.016);
    for(const s of [-1,1])box("nero",s*.24,h+.096,z-.27,.1,.036,.055,.014);
  }

  // Deck fittings and winches
  function winch(x,y,z){
    const levels=[[0,.13],[.035,.13],[.06,.105],[.18,.093],[.22,.115],[.25,.115]];
    grid("acciaio",12,5,(u,v)=>{
      const [a,r]=levels[Math.round(v*5)];
      return V(x+r*Math.cos(TAU*u),y+a,z+r*Math.sin(TAU*u));
    },true,true);
    rod("nero",[x,y+.247,z],[x,y+.265,z],.107,12);
    rod("acciaio",[x,y+.264,z],[x,y+.278,z],.036,8);
    tube("corda",Array.from({length:25},(_,i)=>{
      const a=TAU*i/12;
      return [x+.107*Math.cos(a),y+.075+i*.004,z+.107*Math.sin(a)];
    }),.009,5,false);
  }
  for(const s of [-1,1]){
    winch(s*1.63,1.92,-3.12);
    winch(s*.86,2.08,-1.98);
    for(const z of [-6.26,-.8,5.05]){
      const x=s*(sec(z)[0]-.21),y=deck(x,z);
      box("acciaio",x,y+.03,z,.11,.06,.33,.025);
      for(const d of [-.085,.085])rod("acciaio",[x,y+.04,z+d],[x,y+.105,z+d],.022,6);
      rod("acciaio",[x,y+.105,z-.19],[x,y+.105,z+.19],.026,6);
    }
  }

  // Guardrails
  for(const s of [-1,1]){
    const posts=[];
    for(const z of [-6.73,-5.2,-3.6,-2,-.4,1.2,2.8,4.3,5.58,6.52]){
      const x=s*(sec(z)[0]-.075),y=deck(x,z);
      posts.push([x,y,z]);
      rod("acciaio",[x,y,z],[x,y+.63,z],.017,6);
      rod("acciaio",[x,y,z],[x,y+.045,z],.044,7);
    }
    for(const h of [.31,.63]){
      tube("acciaio",posts.map(([x,y,z])=>[x,y+h,z]),.007,5,false);
    }
    const [x,y,z]=posts[0];
    tube("acciaio",[[x,y,z],[x,y+.65,z],[s*1.25,y+.68,-6.88],
      [s*.55,y+.68,-6.88],[s*.55,y,-6.88]],.022,6);
    const p=posts[8],q=posts[9];
    tube("acciaio",[[p[0],p[1],p[2]],[p[0],p[1]+.68,p[2]],
      [q[0],q[1]+.69,q[2]],[0,2.23,6.96]],.022,6);
  }

  // Mast, boom and standing rigging
  const mz=.96,base=2.05,top=21.05;
  grid("acciaio",12,8,(u,v)=>V((.129-.059*v)*Math.cos(TAU*u),
    base+19*v,mz+(.19-.095*v)*Math.sin(TAU*u)),true,true);
  rod("acciaio",[0,top-.025,mz],[0,top+.035,mz],.101,10);
  rod("acciaio",[0,top,mz],[0,top+.48,mz],.012,6);
  box("nero",0,2.15,mz,.37,.18,.49,.05);
  box("acciaio",0,3.13,-1.71,.19,.23,5.18,.075);
  rod("acciaio",[0,2.28,.78],[0,3.05,-1.14],.052,8);
  for(const s of [-1,1]){
    const chain=[s*1.98,1.24,.45];
    const tips=[];
    for(const [y,w] of [[8.18,1.74],[13.31,1.23],[17.22,.77]]){
      const end=[s*w,y+.15,mz-.22];
      tips.push(end);
      rod("acciaio",[0,y,mz],end,.042,7);
      rod("nero",[s*(w-.065),y+.145,mz-.21],end,.058,7);
    }
    tube("acciaio",[chain,...tips,[0,top-.15,mz]],.009,5,false);
    for(let i=0;i<3;i++){
      const a=i?tips[i-1]:[s*1.98,1.24,1.03];
      rod("acciaio",a,[0,[8.22,13.35,17.26][i],mz],.008,5,false);
    }
    rod("acciaio",[s*1.36,1.12,-6.78],[0,top-.14,mz],.009,5);
    rod("acciaio",chain,[s*1.965,1.65,.47],.024,7);
    rod("corda",[s*.09,20.78,mz-.1],[s*.14,2.22,mz-.2],.009,5);
    tube("corda",[[s*.14,2.22,mz-.2],[s*.57,2.16,-.31],
      [s*.86,2.19,-1.98]],.012,5);
    tube("corda",[[0,3.07,-3.91],[s*.25,1.88,-3.43],
      [s*.29,1.88,-3.43],[0,3.07,-3.81]],.012,5);
  }
  rod("acciaio",[0,top-.22,mz],[0,1.58,6.88],.013,6);
  rod("corda",[0,top-.2,mz-.12],[0,3.21,-4.25],.009,5);

  // Folded mainsail
  grid("vela",16,42,(u,v)=>{
    const a=TAU*u,z=.73-4.97*v;
    const f=.66+.34*Math.sin(PI*v);
    const r=.155*f+.018*Math.sin(20*PI*v+3*a)+.012*Math.cos(5*a);
    return V(r*Math.cos(a),3.37+.04*Math.sin(PI*v)+
      (.19*f+.019*Math.cos(24*PI*v+2*a))*Math.sin(a),z);
  },true,true);
  for(let i=0;i<7;i++){
    const v=.055+i*.145,z=.73-4.97*v,f=.66+.34*Math.sin(PI*v);
    tube("corda",Array.from({length:13},(_,j)=>{
      const a=TAU*j/12;
      return [.18*f*Math.cos(a),3.32+.25*f*Math.sin(a),z];
    }),.012,5,false);
  }

  // Roller-furled headsail
  const foot=V(0,1.69,6.84),head=V(0,20.74,mz+.03);
  const axis=head.clone().sub(foot).normalize(),side=V(1,0,0),other=axis.clone().cross(side);
  grid("vela",10,48,(u,v)=>{
    const a=TAU*u,r=(.088-.035*v)*(1+.09*Math.sin(3*a+v*TAU*13));
    return foot.clone().lerp(head,v).addScaledVector(side,r*Math.cos(a))
      .addScaledVector(other,r*Math.sin(a));
  },true);
  tube("corda",Array.from({length:73},(_,i)=>{
    const t=i/72,a=t*TAU*9,r=.094-.035*t;
    return foot.clone().lerp(head,t).addScaledVector(side,r*Math.cos(a))
      .addScaledVector(other,r*Math.sin(a));
  }),.006,4,false);
  rod("nero",[0,1.53,6.89],[0,1.83,6.79],.112,10);
  rod("acciaio",[0,1.53,6.89],[0,1.59,6.87],.142,10);
  for(const s of [-1,1]){
    tube("corda",[[0,1.91,6.76],[s*.79,1.55,4.87],
      [s*1.65,1.33,2.23],[s*1.86,1.28,-.35],[s*1.63,2.02,-3.12]],.011,5);
  }

  return finish();
}

export function gommone(){
  const {grid,tube,rod,box,ell,finish}=builder(
    ["tubolari","bianco","nero","acciaio","sedile"]
  );

  // Deep-V hull
  const rows=[
    [-3.13,.91,.32,-.25],[-2.55,1.04,.35,-.35],
    [-1.2,1.09,.36,-.39],[.5,1.06,.39,-.35],
    [1.73,.91,.48,-.21],[2.55,.58,.67,.02],
    [3.15,.16,.82,.29],[3.32,.015,.87,.48]
  ];
  const sec=z=>profile(rows,z);
  for(const s of [-1,1]){
    grid("bianco",7,24,(u,v)=>{
      const z=-3.13+6.45*v,[w,h,b]=sec(z);
      return V(s*w*u,b+(h-b)*(.62*u+.38*u**3),z);
    },false,s>0);
    grid("bianco",3,24,(u,v)=>{
      const z=-3.13+6.45*v,[w,h]=sec(z);
      return V(s*w*u,h+.015*(1-u*u),z);
    },false,s>0);
    for(const t of [.45,.74]){
      tube("bianco",Array.from({length:14},(_,i)=>{
        const z=-3.05+i*.43,[w,h,b]=sec(z);
        return [s*w*t,b+(h-b)*(.62*t+.38*t**3)-.012,z];
      }),.028,5,false);
    }
  }
  grid("bianco",12,1,(u,v)=>{
    const t=Math.abs(2*u-1);
    return V((2*u-1)*.91,mix(-.25+.57*(.62*t+.38*t**3),.345,v),-3.13);
  },false,true);

  // Inflatable collar and tapered stern cones
  for(const s of [-1,1]){
    const path=[
      [s*1.015,.38,-3.47],[s*1.04,.36,-3.33],
      [s*1.07,.35,-3.13],[s*1.085,.35,-2.93],
      [s*1.09,.35,-2.48],[s*1.095,.35,-1.8],
      [s*1.1,.36,-1.1],[s*1.1,.37,-.3],
      [s*1.08,.39,.45],[s*1.04,.43,1.15],
      [s*.97,.49,1.72],[s*.86,.57,2.16],
      [s*.71,.65,2.55],[s*.51,.73,2.88],
      [s*.27,.79,3.11],[0,.82,3.2]
    ];
    const rr=[.035,.14,.245,.31,.325,.33,.33,.33,.33,.325,.32,.31,.3,.29,.28,.275];
    tube("tubolari",path,rr,16,false);
    rod("nero",[s*1.015,.38,-3.49],[s*1.023,.375,-3.43],.056,8);
    const rub=path.slice(2).map(([x,y,z],i)=>{
      const t=clamp((z-1.8)/1.4);
      return [x+s*rr[i+2]*Math.cos(t*PI/2),y+.015,z+rr[i+2]*Math.sin(t*PI/2)];
    });
    tube("nero",rub,.036,7);
    tube("nero",rub.map(([x,y,z])=>[x,y-.065,z]),.013,5,false);
    for(const j of [4,6,8,10,12]){
      const p=V(...path[j]),d=V(...path[j+1]).sub(V(...path[j-1])).normalize();
      tube("tubolari",[p.clone().addScaledVector(d,-.025),p.clone().addScaledVector(d,.025)],
        rr[j]+.007,14,false);
    }
    for(const j of [4,6,8,10]){
      const [x,y,z]=path[j];
      box("nero",x,y+rr[j]-.008,z,.135,.042,.25,.02);
      tube("nero",[[x,y+rr[j],z-.09],[x,y+rr[j]+.07,z-.065],
        [x,y+rr[j]+.07,z+.065],[x,y+rr[j],z+.09]],.017,5);
    }
    tube("nero",path.slice(4,13).map(([x,y,z],i)=>
      [x+s*.12,y+rr[i+4]-.012,z]),.013,5);
  }

  // Deck, lockers and bow cushion
  box("bianco",0,.405,-.67,1.58,.12,4.62,.05);
  box("bianco",0,.62,1.98,1.41,.4,1.09,.12);
  box("sedile",0,.855,1.98,1.39,.15,1.08,.07);
  box("bianco",0,.707,2.64,.85,.27,.54,.09);
  box("sedile",0,.903,2.6,.87,.13,.53,.06);
  box("nero",0,.635,1.422,.18,.055,.026,.012);
  for(const s of [-1,1]){
    box("acciaio",s*.44,.805,1.45,.105,.035,.07,.015);
    rod("acciaio",[s*.22,.98,2.89],[s*.22,1.055,2.89],.024,6);
  }
  rod("acciaio",[-.26,1.055,2.89],[.26,1.055,2.89],.024,6);

  // Helm console
  box("bianco",.12,.816,.18,.86,.75,.86,.105);
  box("bianco",.12,1.19,.18,.91,.145,.91,.065);
  box("nero",.12,1.17,-.282,.71,.24,.055,.025);
  box("nero",.22,1.275,.12,.43,.045,.28,.02);
  box("acciaio",.22,1.304,.12,.37,.019,.225,.009);
  for(const x of [-.135,.035]){
    rod("acciaio",[x,1.181,-.312],[x,1.181,-.337],.066,10);
    rod("nero",[x,1.181,-.337],[x,1.181,-.345],.052,10);
  }
  for(let i=0;i<4;i++){
    const x=.21+i*.085;
    rod("acciaio",[x,1.17,-.305],[x,1.17,-.342],.018,6);
  }
  grid("nero",12,3,(u,v)=>{
    const a=(u-.5)*PI*.94;
    return V(.12+(.43-.035*v)*Math.sin(a),1.23+.43*v,
      .26+.32*Math.cos(a)-.11*v);
  });
  for(const s of [-1,1]){
    tube("acciaio",[[.12+s*.43,1.21,.28],[.12+s*.41,1.66,.15],
      [.12+s*.29,1.68,.37],[.12,1.68,.48]],.017,6);
    tube("acciaio",[[.12+s*.44,.91,-.08],[.12+s*.49,1.1,-.08],
      [.12+s*.49,1.3,.19],[.12+s*.43,1.3,.33]],.018,6);
  }
  const wheel=V(.13,1.02,-.48);
  rod("acciaio",[.13,1.02,-.25],wheel,.045,8);
  tube("nero",Array.from({length:21},(_,i)=>{
    const a=TAU*i/20;
    return [.13+.173*Math.cos(a),1.02+.173*Math.sin(a),-.48];
  }),.016,6,false);
  for(let i=0;i<3;i++){
    const a=TAU*i/3;
    rod("acciaio",wheel,[.13+.17*Math.cos(a),1.02+.17*Math.sin(a),-.48],.012,5);
  }
  rod("acciaio",[.53,1.15,-.16],[.58,1.36,-.23],.018,6);
  ell("nero",.58,1.36,-.23,.04,.055,.04,8,4);

  // Double seat and aft bench
  for(const s of [-1,1]){
    tube("acciaio",[[s*.34,.46,-1.42],[s*.34,.84,-1.42],
      [s*.34,.84,-.93],[s*.34,.46,-.93]],.032,7);
  }
  box("sedile",0,.925,-1.18,1.04,.19,.61,.085);
  box("sedile",0,1.18,-1.47,1.04,.45,.17,.075);
  for(const s of [-1,1]){
    rod("acciaio",[s*.39,.79,-1.48],[s*.39,1.29,-1.48],.024,6);
  }
  box("bianco",0,.64,-2.4,1.55,.38,.72,.08);
  box("sedile",0,.884,-2.4,1.56,.16,.72,.07);
  box("sedile",0,1.105,-2.73,1.53,.39,.17,.075);
  for(const x of [-.48,0,.48]){
    box("nero",x,.68,-2.028,.105,.041,.025,.01);
  }

  // Transom and outboard
  box("bianco",0,.49,-3.05,1.67,.53,.16,.055);
  box("acciaio",0,.605,-3.17,.54,.39,.18,.045);
  for(const s of [-1,1]){
    rod("acciaio",[s*.17,.7,-3.13],[s*.17,.61,-3.39],.045,7);
    tube("nero",[[s*.16,.73,-3.12],[s*.27,.86,-3.23],
      [s*.26,.77,-3.43]],.026,6);
  }
  box("nero",0,.88,-3.45,.61,.76,.69,.145);
  box("nero",0,1.24,-3.45,.56,.14,.62,.065);
  box("acciaio",0,.675,-3.45,.615,.035,.695,.016);
  for(let i=0;i<4;i++){
    box("nero",0,1.05+i*.042,-3.802,.38,.018,.033,.008);
  }
  grid("nero",10,5,(u,v)=>{
    const a=TAU*u;
    return V((.15-.087*v)*Math.cos(a),.59-1.12*v,
      -3.48-.055*v+(.24-.075*v)*Math.sin(a));
  },true);
  box("nero",0,-.227,-3.52,.46,.045,.58,.02);
  ell("nero",0,-.48,-3.54,.094,.1,.29,10,5);
  rod("acciaio",[0,-.48,-3.65],[0,-.48,-3.91],.041,8);
  for(let i=0;i<3;i++){
    const a=TAU*i/3;
    grid("acciaio",4,4,(u,v)=>{
      const t=a+.46*v+(u-.5)*1.05,r=.035+.155*v;
      return V(r*Math.cos(t),-.48+r*Math.sin(t),-3.842+.066*(u-.5)+.018*v);
    });
  }
  box("nero",0,-.627,-3.51,.035,.27,.22,.015);

  return finish();
}