// gru · modello 3D di ChatGPT Astra
// astra
import {BufferGeometry,Float32BufferAttribute,Vector3} from "three";

export function gru(h=38,braccio=42){
  const V=(x,y,z)=>new Vector3(x,y,z),PI=Math.PI,T=2*PI;
  const group=(...keys)=>Object.fromEntries(keys.map(k=>[k,{p:[],n:[],u:[]}]));
  const fissa=group("giallo","cemento","grigio"),gira=group("giallo","grigio","vetro","cemento"),carrello=group("grigio"),gancio=group("giallo","nero");
  const Y=fissa.giallo,C=fissa.cemento,F=fissa.grigio,A=gira.giallo,D=gira.grigio,G=gira.vetro,K=gira.cemento,R=carrello.grigio,B=gancio.giallo,N=gancio.nero;
  const H=Math.max(9,Number(h)||38),L=Math.max(12,Number(braccio)||42),Q=Math.min(15,Math.max(6,L*.29));
  const X=V(1,0,0),U=V(0,1,0),Z=V(0,0,1);
  function vertex(m,p,n,u,v){
    m.p.push(p.x,p.y,p.z);m.n.push(n.x,n.y,n.z);m.u.push(u,v);
  }
  function tri(m,a,b,c,na,nb,nc,uv){
    if(!na)na=nb=nc=b.clone().sub(a).cross(c.clone().sub(a)).normalize();
    if(!uv){
      const e=b.clone().sub(a),w=e.length(),d=c.clone().sub(a),s=d.dot(e.normalize());
      uv=[0,0,w,0,s,Math.sqrt(Math.max(0,d.lengthSq()-s*s))];
    }
    vertex(m,a,na,uv[0],uv[1]);vertex(m,b,nb,uv[2],uv[3]);vertex(m,c,nc,uv[4],uv[5]);
  }
  function quad(m,a,b,c,d,n0,n1){
    const w=a.distanceTo(b),l=a.distanceTo(d),r=b.distanceTo(c);
    tri(m,a,b,c,n0,n1,n1,[0,0,w,0,w,r]);
    tri(m,a,c,d,n0,n1,n0,[0,0,w,r,0,l]);
  }
  function frame(a,b,ref){
    const z=b.clone().sub(a).normalize(),x=(ref||((Math.abs(z.y)<.96)?U:Z)).clone().cross(z).normalize();
    return [x,z.clone().cross(x).normalize(),z];
  }
  function prism(m,a,b,poly,ref){
    const [x,y]=frame(a,b,ref);
    const ring=p=>poly.map(([i,j])=>p.clone().addScaledVector(x,i).addScaledVector(y,j));
    const s=ring(a),e=ring(b),n=s.length;
    for(let i=0;i<n;i++){
      const j=(i+1)%n;quad(m,s[i],s[j],e[j],e[i]);
    }
    for(let i=1;i<n-1;i++){
      tri(m,s[0],s[i+1],s[i]);tri(m,e[0],e[i],e[i+1]);
    }
  }
  function beam(m,a,b,w,d=w,ref){
    const x=w/2,y=d/2;
    prism(m,a,b,[[-x,-y],[x,-y],[x,y],[-x,y]],ref);
  }
  function box(m,x,y,z,w,d,l,r=0){
    const a=V(x,y,z-l/2),b=V(x,y,z+l/2);
    if(!r)return beam(m,a,b,w,d);
    const i=w/2,j=d/2,k=Math.min(r,i*.8,j*.8);
    prism(m,a,b,[[-i+k,-j],[i-k,-j],[i,-j+k],[i,j-k],[i-k,j],[-i+k,j],[-i,j-k],[-i,-j+k]]);
  }
  function rod(m,a,b,r,n=8,r2=r,caps=true){
    const [x,y,z]=frame(a,b),len=a.distanceTo(b),slope=(r-r2)/len;
    const ring=(p,r,i)=>p.clone().addScaledVector(x,r*Math.cos(T*i/n)).addScaledVector(y,r*Math.sin(T*i/n));
    const normal=i=>x.clone().multiplyScalar(Math.cos(T*i/n)).addScaledVector(y,Math.sin(T*i/n)).addScaledVector(z,slope).normalize();
    for(let i=0;i<n;i++){
      const j=i+1,p=ring(a,r,i),q=ring(a,r,j),s=ring(b,r2,i),t=ring(b,r2,j);
      quad(m,p,q,t,s,normal(i),normal(j));
      if(caps&&i>0&&i<n-1){
        tri(m,ring(a,r,0),q,p);tri(m,ring(b,r2,0),s,t);
      }
    }
  }
  function cyl(m,x,y,z,r,d,n=12){
    rod(m,V(x,y-d/2,z),V(x,y+d/2,z),r,n);
  }
  function pin(m,x,y,z,r,d,n=10){
    rod(m,V(x-d/2,y,z),V(x+d/2,y,z),r,n);
  }
  function tube(m,points,r,n=8){
    const rings=points.map((p,i)=>{
      const t=points[Math.min(i+1,points.length-1)].clone().sub(points[Math.max(0,i-1)]).normalize();
      const v=t.clone().cross(X).normalize(),rr=Array.isArray(r)?r[i]:r;
      return Array.from({length:n},(_,j)=>{
        const a=T*j/n,q=X.clone().multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a));
        return [p.clone().addScaledVector(q,rr),q];
      });
    });
    for(let i=1;i<rings.length;i++)for(let j=0;j<n;j++){
      const k=(j+1)%n,[a,na]=rings[i-1][j],[b,nb]=rings[i-1][k],[c,nc]=rings[i][k],[d,nd]=rings[i][j];
      const w=a.distanceTo(b),l=a.distanceTo(d);
      tri(m,a,b,c,na,nb,nc,[0,0,w,0,w,l]);tri(m,a,c,d,na,nc,nd,[0,0,w,l,0,l]);
    }
    for(let i of [0,rings.length-1])for(let j=1;j<n-1;j++){
      const q=rings[i];tri(m,q[0][0],q[i?j:j+1][0],q[i?j+1:j][0]);
    }
  }
  const sides=[-1,1];
  // Foundation and ballast
  box(C,0,.32,0,5.4,.64,5.4,.08);
  box(C,0,.71,0,3.8,.14,3.8,.035);
  for(const s of sides){
    box(F,s*.815,.93,0,.31,.3,4.7);
    box(F,0,1.14,s*.815,4.7,.22,.29);
    for(const t of sides){
      box(C,s*1.72,.99,t*1.72,1.35,.67,1.35,.045);
      box(C,s*1.72,1.55,t*1.72,1.28,.43,1.28,.035);
      box(Y,s*.815,1.29,t*.815,.42,.09,.42,.02);
      for(const i of sides)for(const j of sides)cyl(F,s*.815+i*.145,1.36,t*.815+j*.145,.03,.075,6);
      beam(Y,V(s*.815,1.32,t*2.15),V(s*.815,3.25,t*.815),.125);
      beam(Y,V(s*2.15,1.25,t*.815),V(s*.815,3.25,t*.815),.125);
    }
  }
  // Mast angles, splice plates and four-sided lattice
  const bottom=1.31,top=H-.43,bays=Math.min(40,Math.max(4,Math.round((top-bottom)/1.52))),step=(top-bottom)/bays;
  for(const s of sides)for(const t of sides){
    box(Y,s*.889,(bottom+top)/2,t*.815,.022,top-bottom,.17);
    box(Y,s*.804,(bottom+top)/2,t*.889,.148,top-bottom,.022);
    for(let i=0;i<=bays;i+=4){
      const y=bottom+i*step;
      box(Y,s*.815,y,t*.815,.194,.22,.194);
      for(const j of sides)pin(F,s*.92,y+j*.061,t*.815,.023,.025,6);
    }
  }
  for(let i=0;i<=bays;i++){
    const y=bottom+i*step,v=i%2?1:-1;
    for(const s of sides){
      box(Y,s*.828,y,0,.071,.074,1.66);
      box(Y,0,y,s*.828,1.66,.074,.071);
      if(i<bays){
        beam(Y,V(s*.837,y,v*.805),V(s*.837,y+step,-v*.805),.072,.063);
        beam(Y,V(-v*.805,y,s*.837),V(v*.805,y+step,s*.837),.072,.063);
      }
    }
  }
  // Access ladder and split landings
  for(const s of sides)box(F,s*.235,(top+bottom)/2,-.44,.038,top-bottom,.048);
  const nr=Math.min(180,Math.ceil((top-bottom)/.298));
  for(let i=0;i<nr;i++)box(F,0,bottom+i*(top-bottom)/nr,-.44,.5,.026,.032);
  for(let y=bottom+6;y<top-.5;y+=6){
    box(F,0,y,.31,1.59,.055,.98);
    for(const s of sides){
      box(F,s*.57,y,-.485,.45,.055,.61);
      box(Y,s*.35,y+.5,-.17,.032,1,.032);
      box(Y,s*.35,y+1,-.48,.032,.032,.65);
      box(Y,s*.35,y+.5,-.78,.032,1,.032);
      box(F,s*.235,y,-.62,.043,.045,.36);
    }
  }
  // Slewing bearing and fixed deck
  box(Y,0,H-.38,0,2.28,.2,2.28,.06);
  cyl(F,0,H-.215,0,1.12,.17,32);
  cyl(Y,0,H-.085,0,1.17,.09,32);
  cyl(F,0,H-.02,0,1.07,.04,32);
  for(let i=0;i<24;i++)cyl(F,1.115*Math.cos(T*i/24),H-.024,1.115*Math.sin(T*i/24),.029,.035,6);
  cyl(D,0,.065,0,1.09,.13,32);
  cyl(A,0,.19,0,1.18,.12,32);
  box(A,0,.38,0,2.65,.27,2.67,.055);
  for(const s of sides){
    box(A,s*.76,.87,0,.22,.77,2.62);
    beam(A,V(s*.76,.48,-1.15),V(s*.76,1.53,.85),.17);
    box(D,s*.76,1.23,0,.24,.055,2.65);
  }
  cyl(D,-.94,.81,-.55,.235,.59,16);
  cyl(A,-.94,1.16,-.55,.18,.13,16);
  // Operator cab
  const cx=1.62;
  box(A,1.38,.49,.5,1.66,.16,2.38,.04);
  for(const z of [-.47,1.45])beam(A,V(.86,.21,z),V(2.07,.48,z),.095);
  box(A,cx,.71,.53,1.17,.32,2.04,.065);
  box(D,cx,.895,.53,1.12,.075,1.97);
  box(A,cx,2.63,.53,1.26,.15,2.16,.045);
  box(A,cx,1.72,-.445,1.14,1.73,.085);
  for(const s of sides){
    const x=cx+s*.551;
    for(const z of [-.43,.34,1.49])box(A,x,1.735,z,.063,1.73,.067);
    box(G,x,1.745,-.045,.025,1.57,.685);
    box(G,x,1.745,.915,.025,1.57,1.065);
    box(A,x,1.21,.53,.056,.055,1.95);
    box(A,x,2.54,.53,.058,.06,2);
  }
  box(G,cx,1.735,1.49,1.035,1.58,.026);
  box(A,cx,1.22,1.5,1.13,.052,.054);
  box(D,cx,1.07,.22,.33,.31,.38,.04);
  box(D,cx,1.295,.28,.52,.16,.54,.055);
  beam(D,V(cx,1.29,.055),V(cx,1.99,-.045),.52,.115,X);
  box(D,cx,1.99,-.04,.36,.19,.15,.045);
  for(const s of sides){
    box(D,cx+s*.31,1.36,.41,.095,.24,.48,.025);
    rod(D,V(cx+s*.31,1.46,.56),V(cx+s*.31,1.64,.61),.018,8);
    cyl(D,cx+s*.31,1.65,.61,.038,.07,8);
  }
  box(D,cx,1.21,1.27,.83,.17,.22,.025);
  box(D,2.225,1.63,.19,.036,.035,.16);
  for(const y of [1.13,2.22])box(D,2.204,y,-.379,.035,.105,.055);
  beam(D,V(1.34,.94,1.52),V(1.89,2.13,1.52),.018);
  // Tower head
  const peak=Math.min(9.2,Math.max(5.1,L*.184)),base=1.33;
  const head=(s,t,u)=>V(s*(.75-.61*u),base+(peak-base)*u,t*(.9-.71*u)-.32*u);
  for(const s of sides)for(const t of sides)beam(A,head(s,t,0),head(s,t,1),.115);
  for(let i=0;i<5;i++){
    const u=i/5,v=(i+1)/5,k=i%2?1:-1;
    for(const s of sides){
      beam(A,head(s,-1,u),head(s,1,u),.062);
      beam(A,head(-1,s,u),head(1,s,u),.062);
      beam(A,head(s,k,u),head(s,-k,v),.055);
      beam(A,head(k,s,u),head(-k,s,v),.055);
    }
  }
  box(A,0,peak,-.32,.56,.27,.68,.045);
  pin(D,0,peak+.025,-.32,.095,.68,16);
  pin(A,0,peak+.09,-.22,.19,.2,16);
  // Triangular jib
  const root=1.02,nb=Math.min(32,Math.ceil((L-root)/1.85)),dz=(L-root)/nb;
  const width=z=>.745-.19*Math.pow(z/L,2);
  const high=z=>1.69-.62*Math.pow(z/L,2);
  const low=(s,z)=>V(s*width(z),base,z),ridge=z=>V(0,base+high(z),z);
  for(let i=0;i<nb;i++){
    const a=root+i*dz,b=a+dz,c=(a+b)/2;
    for(const s of sides){
      beam(A,low(s,a),low(s,b),.115,.125);
      beam(A,low(s,a),ridge(c),.059,.057);
      beam(A,ridge(c),low(s,b),.059,.057);
      beam(D,V(s*width(a),base-.074,a),V(s*width(b),base-.074,b),.135,.024);
    }
    beam(A,ridge(a),ridge(b),.105);
    beam(A,low(-1,a),low(1,a),.068);
    const v=i%2?1:-1;
    beam(A,low(v,a),low(-v,b),.052);
    box(D,-.277,base+.102,c,.42,.038,dz+.004);
    box(A,-.486,base+.16,c,.029,.12,dz);
    if(i%3===0){
      for(const s of sides){
        box(A,s*width(a),base,a,.153,.17,.17);
        pin(D,s*width(a),base,a,.033,.183,6);
      }
      box(A,0,base+high(a),a,.145,.145,.17);
    }
  }
  beam(A,low(-1,L),low(1,L),.115);
  for(const s of sides){
    beam(A,low(s,L),ridge(L),.075);
    beam(A,low(s,root),V(s*.75,base,.68),.15);
    beam(A,ridge(root),V(s*.64,base+.09,.15),.087);
    box(A,s*width(L),base-.09,L,.18,.29,.12);
  }
  pin(D,0,base+.15,L-.13,.155,.38,16);
  for(const s of sides)box(A,s*.21,base+.13,L-.13,.055,.38,.42,.035);
  // Counter jib and railing
  const back=V(0,base,-Q);
  for(const s of sides){
    box(A,s*.846,base,-Q/2,.18,.32,Q);
    box(D,s*.94,base+.185,-Q/2,.075,.05,Q);
    for(const y of [base+.71,base+1.23])box(A,s*.94,y,-Q/2,.032,.032,Q);
    const n=Math.ceil(Q/1.65);
    for(let i=0;i<=n;i++)box(A,s*.94,base+.708,-Q*i/n,.038,1.09,.038);
  }
  box(D,0,base+.137,-Q/2,1.68,.052,Q);
  const nc=Math.ceil(Q/1.7);
  for(let i=0;i<=nc;i++){
    const z=-Q*i/nc;
    box(A,0,base,z,1.89,.16,.12);
    if(i<nc)beam(A,V(-.82,base-.077,z),V(.82,base-.077,z-Q/nc),.074);
  }
  for(const y of [base+.71,base+1.23])box(A,0,y,-Q,1.88,.032,.032);
  const weights=Math.min(7,Math.max(3,Math.floor(Q*.46)));
  for(let i=0;i<weights;i++){
    const z=-Q+.33+i*.49;
    box(K,0,base+.54,z,1.57,1.73,.46,.045);
    for(const s of sides){
      box(A,s*.81,base+.45,z,.1,1.68,.083);
      box(D,s*.67,base+1.44,z,.12,.08,.14,.018);
    }
  }
  box(A,0,base+1.34,-Q+.12+weights*.245,1.77,.095,weights*.49);
  // Hoist drive, drum and gearbox
  const wz=-Q*.47,wy=base+.58;
  box(A,0,base+.245,wz,1.53,.15,1.35,.035);
  for(const s of sides){
    box(A,s*.48,wy-.1,wz,.085,.57,.79,.055);
    pin(D,s*.424,wy,wz,.35,.052,20);
  }
  pin(D,0,wy,wz,.265,.82,24);
  for(let i=0;i<11;i++)pin(D,-.36+i*.072,wy,wz,.279,.016,16);
  pin(A,.614,wy,wz,.248,.225,16);
  pin(D,-.61,wy,wz,.205,.2,16);
  box(D,0,base+.48,wz+.59,.96,.44,.32,.045);
  for(let i=0;i<6;i++)box(A,-.39+i*.156,base+.49,wz+.766,.035,.31,.035);
  // Suspension pendants
  for(const s of sides){
    const p=V(s*.235,peak,-.32);
    for(const z of [L*.496,L*.903]){
      const e=V(s*.074,base+high(z),z);
      rod(D,p,e,.028,8);
      const q=e.clone().lerp(p,.035);
      rod(A,e,q,.046,8);
      box(A,0,e.y,z,.23,.19,.275,.025);
      pin(D,0,e.y,z,.05,.29,8);
    }
    const e=V(s*.845,base+.12,-Q+.35);
    rod(D,p,e,.041,8);
    rod(A,e,e.clone().lerp(p,.065),.062,8);
    box(A,e.x,e.y,e.z,.18,.33,.33,.025);
    pin(D,e.x,e.y,e.z,.056,.24,8);
  }
  rod(D,V(0,wy+.263,wz),V(0,peak+.27,-.22),.014,6);
  rod(D,V(0,peak+.27,-.22),V(0,base+high(L)+.08,L),.014,6);
  // Trolley, local origin at slew-axis elevation
  const tw=.745,ty=base-.27;
  for(const s of sides){
    box(R,s*.61,ty,0,.105,.17,1.22,.018);
    for(const t of sides){
      box(R,s*.663,ty+.075,t*.405,.075,.29,.24,.022);
      pin(R,s*.73,base-.005,t*.405,.104,.135,16);
      pin(R,s*.73,base-.005,t*.405,.043,.185,10);
      pin(R,s*.29,ty-.088,t*.315,.151,.078,16);
      for(const k of sides)pin(R,s*.29+k*.049,ty-.088,t*.315,.17,.02,16);
    }
    box(R,0,ty,s*.5,1.33,.16,.109,.016);
    box(R,s*.29,ty-.237,0,.068,.066,.89);
    for(const t of sides)box(R,s*.29,ty-.123,t*.462,.068,.26,.065);
  }
  box(R,0,ty-.045,0,1.19,.1,.11);
  // Hook block, local origin at upper sheave axis
  for(const s of sides){
    pin(N,s*.18,0,0,.185,.092,20);
    for(const t of sides)pin(N,s*.18+t*.058,0,0,.205,.022,20);
    box(B,s*.272,-.082,0,.056,.49,.44,.025);
    box(B,s*.272,-.318,0,.056,.138,.26,.018);
    pin(N,s*.308,0,0,.054,.038,10);
    for(const t of sides)pin(N,s*.307,-.235,t*.125,.024,.035,6);
  }
  pin(N,0,0,0,.066,.648,14);
  box(B,0,-.353,0,.57,.145,.27,.032);
  cyl(N,0,-.47,0,.106,.145,16);
  cyl(B,0,-.54,0,.13,.074,16);
  cyl(N,0,-.625,0,.069,.13,14);
  const path=[
    V(0,-.65,0),V(0,-.719,-.012),V(0,-.775,-.066),
    V(0,-.82,-.125),V(0,-.89,-.157),V(0,-.963,-.15),
    V(0,-1.023,-.113),V(0,-1.064,-.048),V(0,-1.071,.029),
    V(0,-1.043,.098),V(0,-.99,.148),V(0,-.928,.17),V(0,-.855,.17)
  ];
  tube(N,path,[.065,.069,.072,.076,.078,.079,.077,.074,.066,.055,.044,.031,.013],12);
  beam(N,V(0,-.733,.033),V(0,-.882,.166),.035,.019);
  pin(B,0,-.734,.029,.026,.087,10);
  const sets=[fissa,gira,carrello,gancio];
  let triangles=0;
  for(const set of sets)for(const key of Object.keys(set)){
    const m=set[key],g=new BufferGeometry();
    g.setAttribute("position",new Float32BufferAttribute(m.p,3));
    g.setAttribute("normal",new Float32BufferAttribute(m.n,3));
    g.setAttribute("uv",new Float32BufferAttribute(m.u,2));
    triangles+=m.p.length/9;
    g.computeBoundingBox();g.computeBoundingSphere();
    set[key]=g;
  }
  if(triangles>36000)throw new RangeError("gru: "+triangles+" triangles");
  return {fissa,gira,carrello,gancio,altezza:H,corsa:[2.15,L-.85]};
}