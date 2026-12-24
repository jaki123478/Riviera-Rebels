// traghetto · modello 3D di ChatGPT Astra
// astra
import * as THREE from "three";

export function traghetto() {
  const names = ["scafo","bianco","vetro","ponte","grigio","acciaio","arancio","nero","rosso","luci","pb","pg"];
  const groups = Object.fromEntries(names.map(k => [k,{p:[],n:[],u:[]}]));
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const pi = Math.PI, tau = 2*pi;
  const X = V(1,0,0), Y = V(0,1,0), Z = V(0,0,1);
  const perno = {y:2.05,z:26.15};
  let triangles = 0;

  function tri(k,a,b,c,na,nb,nc) {
    const d = groups[k];
    const ab = b.clone().sub(a), ac = c.clone().sub(a);
    const f = ab.clone().cross(ac);
    if (f.lengthSq()<1e-16) return;
    f.normalize();
    const ax = Math.abs(f.x), ay = Math.abs(f.y), az = Math.abs(f.z);
    for (const [v,n] of [[a,na],[b,nb],[c,nc]]) {
      d.p.push(v.x,v.y,v.z);
      const q = n || f;
      d.n.push(q.x,q.y,q.z);
      if (ay>=ax && ay>=az) d.u.push(v.x,v.z);
      else if (ax>=az) d.u.push(v.z,v.y);
      else d.u.push(v.x,v.y);
    }
    triangles++;
  }

  function quad(k,a,b,c,d,flip=false) {
    if (flip) {
      tri(k,a,d,c);
      tri(k,a,c,b);
    } else {
      tri(k,a,b,c);
      tri(k,a,c,d);
    }
  }

  function box(k,x,y,z,w,h,l,rx=0,ry=0,rz=0) {
    const m = new THREE.Euler(rx,ry,rz,"YXZ");
    const p = [];
    for (let i=0;i<8;i++)
      p.push(V(i&1?w/2:-w/2,i&2?h/2:-h/2,i&4?l/2:-l/2).applyEuler(m).add(V(x,y,z)));
    for (const [a,b,c,d] of [[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[0,1,5,4],[2,6,7,3]])
      quad(k,p[a],p[b],p[c],p[d]);
  }

  function rod(k,a,b,r,n=6,r2=r,caps=true) {
    const axis = b.clone().sub(a);
    const length = axis.length();
    if (length<1e-6) return;
    axis.normalize();
    const u = axis.clone().cross(Math.abs(axis.y)>.9?X:Y).normalize();
    const v = axis.clone().cross(u);
    const ring = i => u.clone().multiplyScalar(Math.cos(tau*i/n)).addScaledVector(v,Math.sin(tau*i/n));
    for (let i=0;i<n;i++) {
      const e = ring(i), f = ring(i+1);
      const p = a.clone().addScaledVector(e,r), q = a.clone().addScaledVector(f,r);
      const s = b.clone().addScaledVector(e,r2), t = b.clone().addScaledVector(f,r2);
      const ne = e.clone().addScaledVector(axis,(r-r2)/length).normalize();
      const nf = f.clone().addScaledVector(axis,(r-r2)/length).normalize();
      tri(k,p,q,t,ne,nf,nf);
      tri(k,p,t,s,ne,nf,ne);
      if (caps) {
        tri(k,a,q,p);
        tri(k,b,s,t);
      }
    }
  }

  function grid(k,rows,flip=false,closed=false) {
    const nr=rows.length, nc=rows[0].length;
    const normals=rows.map((row,i)=>row.map((p,j)=>{
      const a=rows[Math.max(0,i-1)][j], b=rows[Math.min(nr-1,i+1)][j];
      const c=row[closed?(j+nc-1)%nc:Math.max(0,j-1)];
      const d=row[closed?(j+1)%nc:Math.min(nc-1,j+1)];
      return b.clone().sub(a).cross(d.clone().sub(c)).normalize().multiplyScalar(flip?-1:1);
    }));
    for(let i=0;i<nr-1;i++) for(let j=0;j<(closed?nc:nc-1);j++) {
      const h=(j+1)%nc;
      const a=rows[i][j],b=rows[i+1][j],c=rows[i+1][h],d=rows[i][h];
      const A=normals[i][j],B=normals[i+1][j],C=normals[i+1][h],D=normals[i][h];
      if(flip) {
        tri(k,a,d,c,A,D,C);
        tri(k,a,c,b,A,C,B);
      } else {
        tri(k,a,b,c,A,B,C);
        tri(k,a,c,d,A,C,D);
      }
    }
  }

  function ellipse(k,x,y,z,levels,n=16) {
    const rows=levels.map(([dy,a,b,dz=0])=>Array.from({length:n},(_,i)=>{
      const t=tau*i/n;
      return V(x+a*Math.cos(t),y+dy,z+dz+b*Math.sin(t));
    }));
    grid(k,rows,false,true);
    for(let i=0;i<n;i++) {
      const j=(i+1)%n, last=rows.length-1;
      tri(k,V(x,y+levels[0][0],z+(levels[0][3]||0)),rows[0][i],rows[0][j]);
      tri(k,V(x,y+levels[last][0],z+(levels[last][3]||0)),rows[last][j],rows[last][i]);
    }
  }

  function rail(a,b,h=1.04,spacing=1.65,k="bianco") {
    const count=Math.ceil(a.distanceTo(b)/spacing);
    for(let i=0;i<=count;i++) {
      const p=a.clone().lerp(b,i/count);
      rod(k,p,p.clone().addScaledVector(Y,h),.024,5,.024,false);
    }
    for(const dy of [.49,h])
      rod(k,a.clone().addScaledVector(Y,dy),b.clone().addScaledVector(Y,dy),dy===h?.034:.019,6,dy===h?.034:.019,false);
  }

  function slab(k,y,h,outline) {
    const a=outline.map(([x,z])=>V(x,y-h,z));
    const b=outline.map(([x,z])=>V(x,y,z));
    const center=outline.reduce((v,[x,z])=>v.add(V(x,0,z)),V(0,0,0)).multiplyScalar(1/outline.length);
    for(let i=0;i<a.length;i++) {
      const j=(i+1)%a.length;
      quad(k,a[i],b[i],b[j],a[j]);
      tri(k,V(center.x,y,center.z),b[j],b[i]);
      tri(k,V(center.x,y-h,center.z),a[i],a[j]);
    }
  }

  function deck(y,w,back,front,cut=.8) {
    const outline=[[-w,back+cut],[-w+cut,back],[w-cut,back],[w,back+cut],
      [w,front-cut],[w-cut,front],[-w+cut,front],[-w,front-cut]];
    slab("bianco",y-.035,.235,outline);
    slab("ponte",y,.04,outline.map(([x,z])=>[x*.994,z]));
  }

  // Hull
  const stations=[
    [-29,4.35,.76],[-28.8,5.25,.84],[-28.1,5.95,.91],[-26.5,6.52,.96],
    [-24,6.84,.99],[-21,6.97,1],[-17,7,1],[-12,7,1],[-6,7,1],[0,7,1],
    [6,7,1],[12,7,1],[16,6.99,1],[19,6.9,.99],[21,6.72,.97],
    [23,6.38,.93],[24.5,6.01,.88],[26,5.44,.81],[27,4.89,.72],
    [28,4.08,.57],[28.65,3.21,.38],[29,2.52,.16]
  ];
  const section=[
    [-2.4,0],[-2.39,.38],[-2.32,.66],[-2.16,.79],[-1.88,.88],
    [-1.5,.925],[-1,.954],[-.48,.969],[0,.978],[.18,.981],
    [.8,.989],[1.55,.996],[2.05,1],[2.35,1]
  ];
  function hullPoint(i,j,s) {
    const [z,w,f]=stations[i], [y,q]=section[j];
    const deep=Math.max(0,-y/2.4);
    return V(s*w*q*(1-(1-f)*deep),y+(1-f)*deep*1.35,z);
  }
  for(const s of [-1,1]) {
    const rows=stations.map((_,i)=>section.map((_,j)=>hullPoint(i,j,s)));
    grid("rosso",rows.map(r=>r.slice(0,9)),s===1);
    grid("nero",rows.map(r=>r.slice(8,10)),s===1);
    grid("scafo",rows.map(r=>r.slice(9)),s===1);
    for(let i=0;i<stations.length-1;i++) {
      const [z,w]=stations[i], [zz,ww]=stations[i+1];
      const a=V(s*w,2.35,z), b=V(s*ww,2.35,zz);
      const c=V(s*ww,3.14,zz), d=V(s*w,3.14,z);
      quad("scafo",a,b,c,d,s===1);
      const e=V(s*(w-.12),3.14,z), f=V(s*(ww-.12),3.14,zz);
      quad("bianco",d,c,f,e,s===1);
      quad("bianco",e,f,V(f.x,2.05,zz),V(e.x,2.05,z),s===1);
      rod("acciaio",d,c,.055,6,.055,false);
      if(i<18) rod("nero",V(s*(w+.025),1.43,z),V(s*(ww+.025),1.43,zz),.11,8,.11,false);
    }
  }
  for(const i of [0,stations.length-1]) {
    for(let j=0;j<section.length-1;j++) {
      const a=hullPoint(i,j,-1), b=hullPoint(i,j,1);
      const c=hullPoint(i,j+1,1), d=hullPoint(i,j+1,-1);
      quad(j<8?"rosso":j===8?"nero":"scafo",a,b,c,d,i===0);
    }
  }
  const mainOutline=stations.map(([z,w])=>[w-.1,z]).concat(stations.slice().reverse().map(([z,w])=>[-w+.1,z]));
  slab("ponte",2.05,.17,mainOutline);
  box("grigio",0,2.075,-27.9,8,.055,2.1);
  for(const x of [-3.65,0,3.65]) {
    for(let z=-25;z<25;z+=4) box("bianco",x,2.058,z,.09,.014,2.15);
  }

  // Vehicle deck and side shell
  deck(5.58,6.87,-26.4,25.15,1.35);
  for(const s of [-1,1]) {
    box("bianco",s*6.67,4.98,-.7,.32,.72,49.1);
    box("scafo",s*6.72,3.04,-.7,.27,.54,49.1);
    for(const z of [-24.75,-19,-13,-7,-1,5,11,17,22.95]) {
      box("bianco",s*6.65,4.07,z,.37,2.72,.48);
      for(const q of [-1,1])
        box("bianco",s*6.65,4.54,z+q*.43,.36,.19,1.03,q*.68);
    }
    for(const z of [-22,-16,-10,-4,2,8,14,20]) {
      rod("acciaio",V(s*6.72,3.58,z-2.65),V(s*6.72,3.58,z+2.65),.034,6,.034,false);
      box("luci",s*5.7,5.21,z,.24,.085,.85);
    }
    for(const z of [-21,-13,-5,3,11,19])
      box("grigio",s*5.95,3.66,z,.22,3.22,.25);
    box("bianco",s*5.55,3.71,-25.1,1.65,3.31,1.4);
    box("bianco",s*5.33,3.71,23.55,1.65,3.31,1.48);
  }
  for(let z=-24;z<=24;z+=4)
    box("grigio",0,5.24,z,13.1,.19,.16);
  box("bianco",0,4.95,-26.05,11.2,.72,.24);
  box("bianco",0,4.95,24.5,10.5,.72,.24);

  // Passenger accommodation
  function cabin(y,w,back,front,count) {
    const h=2.76, mid=(back+front)/2, len=front-back;
    box("bianco",0,y+h/2,mid,2*w,h,len);
    for(const s of [-1,1]) {
      const x=s*(w+.025);
      box("grigio",x,y+.22,mid,.055,.12,len-.1);
      for(let i=0;i<count;i++) {
        const step=(len-1.6)/count, z=back+.8+step*(i+.5);
        const width=step-.22;
        if(i===2 || i===count-3) {
          box("grigio",x,y+1.1,z,.085,2.2,1.05);
          box("bianco",x+s*.046,y+1.1,z,.045,2.08,.94);
          box("vetro",x+s*.074,y+1.51,z,.025,.79,.69);
          box("acciaio",x+s*.1,y+.98,z+.31,.055,.055,.22);
        } else {
          box("acciaio",x,y+1.54,z,.095,1.39,width);
          box("nero",x+s*.052,y+1.54,z,.028,1.29,width-.105);
          box("vetro",x+s*.073,y+1.54,z,.026,1.19,width-.19);
          box("bianco",x+s*.09,y+.854,z,.12,.064,width+.035);
          if(i%3===0) box("acciaio",x+s*.09,y+1.54,z,.037,1.2,.045);
        }
      }
    }
    for(const q of [-1,1]) {
      const z=q>0?front:back;
      for(let i=-3;i<=3;i++) {
        const x=i*(2*w-1)/7;
        box("acciaio",x,y+1.53,z+q*.035,(2*w-1)/7-.13,1.38,.09);
        box("vetro",x,y+1.53,z+q*.09,(2*w-1)/7-.25,1.23,.035);
      }
    }
  }
  cabin(5.58,5.49,-21.6,20.7,21);
  deck(8.57,6.76,-24.95,23.65,1.25);
  cabin(8.57,5.12,-17.8,17.4,17);
  deck(11.56,6.38,-21.7,20.05,1.15);
  for(const [y,w,back,front] of [[5.58,6.68,-25,23.65],[8.57,6.58,-23.6,22.3],[11.56,6.21,-20.4,18.75]]) {
    for(const s of [-1,1]) {
      rail(V(s*w,y,back),V(s*w,y,front));
      for(const [z,q] of [[back,-1],[front,1]])
        rail(V(s*w,y,z),V(s*(w-1.18),y,z+q*1.18));
    }
    rail(V(-w+1.18,y,back-1.18),V(w-1.18,y,back-1.18));
    rail(V(-w+1.18,y,front+1.18),V(w-1.18,y,front+1.18));
  }

  // Wheelhouse and wings
  box("bianco",0,12.15,14.4,9.85,1.18,7.3);
  box("bianco",0,13.25,10.95,9.85,2.4,.4);
  for(const s of [-1,1]) {
    box("bianco",s*5.55,11.78,15.75,2.4,.36,4.3);
    box("bianco",s*6.63,12.22,15.75,.16,.85,4.3);
    box("bianco",s*5.8,12.22,17.82,1.75,.85,.16);
    rail(V(s*6.62,12.62,13.68),V(s*6.62,12.62,17.8),.43,1.25);
    box("grigio",s*5.65,12.44,16.9,.68,.94,.52);
    box("nero",s*5.65,12.94,16.9,.75,.1,.59);
    for(let i=0;i<4;i++) {
      const z=11.94+i*1.62;
      box("acciaio",s*4.97,13.47,z,.12,1.62,1.58,0,0,-s*.13);
      box("vetro",s*5.045,13.47,z,.045,1.48,1.45,0,0,-s*.13);
    }
  }
  for(let i=-3;i<=3;i++) {
    const x=i*1.405;
    box("acciaio",x,13.47,18.17,1.39,1.68,.125,.17);
    box("vetro",x,13.47,18.247,1.28,1.53,.036,.17);
    rod("nero",V(x-.42,12.84,18.18),V(x+.24,13.68,18.35),.022,5,.022,false);
  }
  box("bianco",0,14.39,14.66,10.83,.24,8.29);
  box("ponte",0,14.525,14.66,10.54,.035,8.02);
  for(const s of [-1,1]) {
    box("bianco",s*5.19,14.67,17.65,.32,.34,.58);
    box("luci",s*5.31,14.75,17.72,.19,.18,.35);
  }

  // Funnel and ventilators
  ellipse("bianco",0,11.56,-8.4,[[0,2.05,3.35],[.28,2.08,3.35],[.55,1.91,3.12]],24);
  ellipse("scafo",0,12.11,-8.4,[[0,1.75,2.78],[.3,1.78,2.79],[2.87,1.57,2.45,-.58],[3.1,1.53,2.41,-.64]],24);
  ellipse("nero",0,15.21,-9.04,[[0,1.55,2.43],[.38,1.55,2.43],[.47,1.49,2.36]],24);
  for(const s of [-1,1]) {
    for(let i=0;i<7;i++)
      box("nero",s*(1.758-i*.017),12.65+i*.237,-8.6-i*.047,.08,.105,2.55);
    rod("nero",V(s*.73,15.57,-9.25),V(s*.73,16.13,-9.35),.46,14,.43);
    rod("acciaio",V(s*.73,16.08,-9.34),V(s*.73,16.17,-9.36),.47,14,.47);
    for(const z of [-15.6,-13.6,5.3,7.5]) {
      box("bianco",s*2.35,12.12,z,1.44,1.12,1.39);
      box("grigio",s*2.35,12.71,z,1.56,.12,1.52);
      for(let j=0;j<4;j++) box("nero",s*3.08,11.85+j*.19,z,.035,.075,1.06);
    }
  }

  // Radar mast
  rod("bianco",V(0,14.54,13.35),V(0,19.65,12.9),.19,12,.081);
  for(const s of [-1,1]) {
    rod("bianco",V(s*1.23,14.54,12.4),V(0,17.3,13.1),.072,8,.052);
    rod("acciaio",V(s*1.9,14.54,15.6),V(0,18.5,13),.017,5,.017,false);
    rod("bianco",V(s*1.65,17.55,13.08),V(s*1.65,18.2,13.08),.035);
    rod("luci",V(s*1.65,18.2,13.08),V(s*1.65,18.37,13.08),.085,8);
  }
  box("bianco",0,17.54,13.08,3.57,.12,.17);
  box("bianco",0,16.27,13.89,2.65,.13,1.85);
  rod("grigio",V(0,16.33,14.29),V(0,16.77,14.29),.23,12);
  box("bianco",0,16.89,14.29,3.1,.24,.34,0,.24);
  rod("luci",V(0,19.65,12.9),V(0,19.88,12.9),.1,8);
  for(const x of [-3.45,3.45]) {
    rod("acciaio",V(x,14.53,11.76),V(x,17.65,11.76),.036,6,.012);
    ellipse("bianco",x,14.54,15.1,[[0,.44,.44],[.28,.45,.45],[.5,.39,.39],[.66,.25,.25],[.72,.06,.06]],12);
  }

  // Lifeboats and davits
  for(const s of [-1,1]) {
    const x=s*5.12, z=-2.7;
    for(const q of [-1,1]) {
      const zz=z+q*2.06;
      box("grigio",s*3.57,11.69,zz,.78,.26,.68);
      rod("bianco",V(s*3.57,11.8,zz),V(s*3.74,13.94,zz),.124,8,.105);
      rod("bianco",V(s*3.74,13.94,zz),V(s*5.24,14.37,zz),.105,8,.086);
      rod("acciaio",V(s*5.18,14.36,zz),V(s*5.18,13.19,zz),.026,5);
      rod("grigio",V(s*3.6,12.5,zz),V(s*4.7,14.19,zz),.054,6);
      box("grigio",x,11.83,zz,1.62,.5,.16);
    }
    ellipse("bianco",x,11.97,z,[[0,.32,2.15],[.17,.65,2.63],[.42,.94,2.98],[.73,1.06,3.18],[.84,1.08,3.19]],20);
    ellipse("nero",x,12.79,z,[[0,1.09,3.2],[.09,1.09,3.2]],20);
    ellipse("arancio",x,12.88,z,[[0,1.06,3.16],[.17,1.01,3.07],[.44,.81,2.73],[.62,.46,2.17],[.66,.15,1.7]],20);
    for(const q of [-1,1]) {
      rod("acciaio",V(x-.77,13.08,z+q*2.05),V(x+.77,13.08,z+q*2.05),.033,6);
      rod("acciaio",V(x,13.08,z+q*2.05),V(x,13.46,z+q*2.05),.032,6);
    }
    for(let i=0;i<5;i++) {
      const zz=-18.83+i*1.43, xx=s*5.08;
      box("acciaio",xx,11.76,zz,1.67,.17,.77);
      for(const q of [-1,1]) box("grigio",xx+q*.55,11.68,zz,.12,.24,.68);
      rod("arancio",V(xx-.72,12.19,zz),V(xx+.72,12.19,zz),.36,12);
      for(const q of [-1,1]) {
        rod("bianco",V(xx+q*.69,12.19,zz),V(xx+q*.81,12.19,zz),.36,12,.29);
        rod("acciaio",V(xx+q*.41-.036,12.19,zz),V(xx+q*.41+.036,12.19,zz),.371,12,.371,false);
      }
    }
  }

  // Exterior stairs
  function stairs(x,y,z,dir) {
    const n=15, rise=2.99/n, run=.265;
    for(let i=0;i<n;i++) {
      box("grigio",x,y+rise*(i+1)-.045,z+dir*(i+.5)*run,1.15,.09,.292);
      box("acciaio",x,y+rise*(i+1),z+dir*(i+.11)*run,1.15,.028,.045);
    }
    for(const s of [-1,1]) {
      const a=V(x+s*.56,y+.03,z), b=V(x+s*.56,y+2.99,z+dir*n*run);
      rod("bianco",a,b,.081,6);
      rail(a,b,.93,1.02);
    }
  }
  for(const s of [-1,1]) {
    stairs(s*4.51,5.58,-21.95,-1);
    stairs(s*4.34,8.57,-18.05,-1);
  }

  // Sun deck seating
  for(const s of [-1,1]) for(const z of [.98,3.02,5.06,7.1,9.14]) {
    const x=s*4.46;
    for(const q of [-1,1]) {
      box("acciaio",x+q*.68,11.79,z,.085,.46,.48);
      box("acciaio",x+q*.68,12.26,z-.23,.068,.62,.066,-.12);
    }
    for(let j=0;j<3;j++)
      box("grigio",x,12.04,z-.17+j*.17,1.89,.068,.14);
    for(let j=0;j<2;j++)
      box("grigio",x,12.27+j*.19,z-.265-j*.024,1.89,.15,.058,-.12);
  }

  // Mooring fittings
  for(const s of [-1,1]) for(const [z,x] of [[-27.08,4.65],[-24.4,5.79],[22.3,5.63],[25.16,4.79]]) {
    box("acciaio",s*x,2.13,z,.88,.15,1.45);
    for(const q of [-1,1]) {
      rod("nero",V(s*x,2.18,z+q*.37),V(s*x,2.65,z+q*.37),.165,10);
      rod("nero",V(s*x,2.61,z+q*.37),V(s*x,2.72,z+q*.37),.225,10);
    }
    const xx=s*(x+.47);
    box("grigio",xx,3.18,z,.39,.11,1.08);
    for(const q of [-1,1])
      rod("acciaio",V(xx,3.21,z+q*.36),V(xx,3.53,z+q*.36),.102,8);
    rod("acciaio",V(xx,3.53,z-.38),V(xx,3.53,z+.38),.09,8);
  }
  for(const s of [-1,1]) {
    for(const z of [-26,23.85]) {
      box("grigio",s*4.02,2.29,z,1.03,.47,.86);
      rod("nero",V(s*3.58,2.65,z),V(s*4.46,2.65,z),.31,12);
      for(const q of [-1,1])
        rod("acciaio",V(s*4.02+q*.35,2.65,z),V(s*4.02+q*.42,2.65,z),.39,12);
    }
  }

  // Hinged bow ramp, local coordinates
  box("pg",0,1.67,.24,8.32,3.34,.23,.135);
  box("pb",0,1.68,.407,8.55,3.36,.135,.135);
  for(let i=-4;i<=4;i++)
    box("pg",i*.95,1.68,.535,.115,3.33,.16,.135);
  for(let i=0;i<5;i++)
    box("pb",0,.28+i*.686,.375+i*.093,8.43,.105,.155,.135);
  for(const s of [-1,1]) {
    box("pb",s*4.19,1.68,.31,.2,3.41,.4,.135);
    rod("pg",V(s*3.96,0,0),V(s*4.44,0,0),.19,12);
    rod("acciaio",V(s*4.35,2.05,26.15),V(s*4.71,2.05,26.15),.215,12);
    box("bianco",s*4.54,2.29,25.99,.38,.52,.62);
    for(let j=0;j<4;j++)
      rod("pg",V(s*4.19,.47+j*.76,.49+j*.103),V(s*4.19,.47+j*.76,.56+j*.103),.047,6);
  }
  for(let i=-3;i<=3;i++)
    rod("pg",V(i*1.1-.36,0,0),V(i*1.1+.36,0,0),.143,10);

  if(triangles>40000) throw new RangeError(`traghetto: ${triangles} triangles`);
  function geometry(k) {
    const {p,n,u}=groups[k], g=new THREE.BufferGeometry();
    g.setAttribute("position",new THREE.Float32BufferAttribute(p,3));
    g.setAttribute("normal",new THREE.Float32BufferAttribute(n,3));
    g.setAttribute("uv",new THREE.Float32BufferAttribute(u,2));
    return g;
  }
  const result={};
  for(const k of names.slice(0,10)) result[k]=geometry(k);
  result.portello={bianco:geometry("pb"),grigio:geometry("pg")};
  result.perno=perno;
  return result;
}