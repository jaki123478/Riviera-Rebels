// faro · modello 3D di ChatGPT Astra
// astra
import * as T from "three";

export function faro(){
  const V=T.Vector3,pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos;
  const names=["bianco","rosso","pietra","vetro","ferro","legno","tegole","roccia","lv","lo"];
  const data=Object.fromEntries(names.map(k=>[k,{p:[],n:[],u:[]}]));
  const v=(x,y,z)=>new V(x,y,z),up=v(0,1,0);
  function tri(k,a,b,c,na,nb,nc,A,B,C){
    const g=data[k];
    if(!na){
      na=b.clone().sub(a).cross(c.clone().sub(a)).normalize();
      nb=nc=na;
    }
    if(!A){
      const e=b.clone().sub(a).normalize(),f=na.clone().cross(e);
      A=[0,0];B=[a.distanceTo(b),0];
      const d=c.clone().sub(a);
      C=[d.dot(e),d.dot(f)];
    }
    for(const [p,n,u] of [[a,na,A],[b,nb,B],[c,nc,C]]){
      g.p.push(p.x,p.y,p.z);g.n.push(n.x,n.y,n.z);g.u.push(...u);
    }
  }
  function quad(k,a,b,c,d){
    const n=b.clone().sub(a).cross(d.clone().sub(a)).normalize();
    const e=b.clone().sub(a).normalize(),f=n.clone().cross(e);
    const uv=p=>{const q=p.clone().sub(a);return [q.dot(e),q.dot(f)]};
    const A=uv(a),B=uv(b),C=uv(c),D=uv(d);
    tri(k,a,b,c,n,n,n,A,B,C);tri(k,a,c,d,n,n,n,A,C,D);
  }
  function block(k,o,X,Y,Z){
    const p=(a,b,c)=>o.clone().addScaledVector(X,a/2).addScaledVector(Y,b/2).addScaledVector(Z,c/2);
    const a=p(-1,-1,-1),b=p(1,-1,-1),c=p(1,1,-1),d=p(-1,1,-1);
    const e=p(-1,-1,1),f=p(1,-1,1),g=p(1,1,1),h=p(-1,1,1);
    quad(k,e,f,g,h);quad(k,b,a,d,c);quad(k,a,e,h,d);
    quad(k,f,b,c,g);quad(k,h,g,c,d);quad(k,a,b,f,e);
  }
  function box(k,x,y,z,w,h,d,r=0){
    block(k,v(x,y,z),v(w*cos(r),0,-w*sin(r)),v(0,h,0),v(d*sin(r),0,d*cos(r)));
  }
  function beam(k,a,b,w,d=w){
    const Y=b.clone().sub(a),X=(Math.abs(Y.y)>.99*Y.length()?v(0,0,1):up).clone().cross(Y).normalize();
    const Z=X.clone().cross(Y).normalize();
    block(k,a.clone().lerp(b,.5),X.multiplyScalar(w),Y,Z.multiplyScalar(d));
  }
  function spin(k,o,profile,N=40,axis=up,start=0,arc=tau){
    const Y=axis.clone().normalize(),X=(Math.abs(Y.y)>.98?v(0,0,1):up).clone().cross(Y).normalize();
    const Z=X.clone().cross(Y);
    const radial=t=>X.clone().multiplyScalar(sin(t)).addScaledVector(Z,cos(t));
    let length=0;
    for(let j=1;j<profile.length;j++){
      const [r0,h0]=profile[j-1],[r1,h1]=profile[j],dr=r1-r0,dh=h1-h0,L=Math.hypot(dr,dh);
      if(!L)continue;
      const point=(R,r,h)=>o.clone().addScaledVector(R,r).addScaledVector(Y,h);
      const normal=R=>R.clone().multiplyScalar(dh/L).addScaledVector(Y,-dr/L);
      for(let i=0;i<N;i++){
        const t=start+arc*i/N,s=start+arc*(i+1)/N,R=radial(t),S=radial(s);
        const a=point(R,r0,h0),b=point(S,r0,h0),c=point(S,r1,h1),d=point(R,r1,h1);
        const n=normal(R),m=normal(S),u=arc*i/N*Math.max(r0,r1),w=arc*(i+1)/N*Math.max(r0,r1);
        const A=[u,length],B=[w,length],C=[w,length+L],D=[u,length+L];
        if(r0)tri(k,a,b,c,n,m,m,A,B,C);
        if(r1)tri(k,a,c,d,n,m,n,A,C,D);
      }
      length+=L;
    }
  }
  const lathe=(k,p,n=48)=>spin(k,v(0,0,0),p,n);
  function rod(k,a,b,r,n=8){
    const q=b.clone().sub(a);
    spin(k,a,[[0,0],[r,0],[r,q.length()],[0,q.length()]],n,q);
  }
  const polar=(r,y,t)=>v(r*sin(t),y,r*cos(t));
  function ring(k,r,y,s,n=48){
    lathe(k,[[r-s,y-s*.55],[r,y-s],[r+s,y-s*.55],[r+s,y+s*.55],[r,y+s],[r-s,y+s*.55],[r-s,y-s*.55]],n);
  }
  function radialBox(k,t,r,y,w,h,d){
    box(k,r*sin(t),y,r*cos(t),w,h,d,t);
  }

  // Masonry tower and projecting stone courses
  lathe("pietra",[[0,0],[3.58,0],[3.58,.22],[3.53,.29],[3.43,.29],[3.43,.85],[3.32,1.08],[3.19,1.12],[3.16,1.26],[0,1.26]]);
  const radius=y=>3.16-(y-1.24)*.049;
  for(const [a,b,k] of [[1.24,7.5,"bianco"],[7.5,10.55,"rosso"],[10.55,15.2,"bianco"],[15.2,18.3,"rosso"],[18.3,19.65,"bianco"]])
    lathe(k,[[radius(a),a],[radius(b),b]],64);
  lathe("pietra",[[2.28,19.35],[2.38,19.42],[2.38,19.55],[2.52,19.62],[2.52,19.78],[2.76,19.9],[2.76,20.03],[3.13,20.03],[3.18,20.1],[3.18,20.28],[3.12,20.34],[0,20.34]]);
  for(let i=0;i<24;i++){
    const t=tau*i/24;
    beam("pietra",polar(2.23,18.95,t),polar(2.96,20.04,t),.19,.22);
    radialBox("pietra",t,2.52,19.93,.23,.18,.91);
  }

  // Recessed-looking tower lights, lintels and entrance
  function towerWindow(t,y){
    const r=radius(y),w=.72,h=1.28;
    radialBox("pietra",t,r+.015,y,w+.28,h+.28,.19);
    radialBox("ferro",t,r+.119,y,w+.045,h+.045,.055);
    radialBox("vetro",t,r+.151,y,w-.09,h-.09,.028);
    for(const s of [-1,1]){
      const x=s*w/2;
      box("bianco",r*sin(t)+x*cos(t)+.18*sin(t),y,r*cos(t)-x*sin(t)+.18*cos(t),.075,h+.08,.105,t);
      radialBox("bianco",t,r+.18,y+s*h/2,w+.075,.075,.105);
    }
    radialBox("bianco",t,r+.192,y,.045,h,.064);
    radialBox("bianco",t,r+.192,y+.09,w,.045,.064);
    radialBox("pietra",t,r+.15,y-h/2-.095,w+.36,.13,.42);
    radialBox("pietra",t,r+.105,y+h/2+.11,w+.28,.15,.29);
  }
  for(const [t,y] of [[0,5.1],[pi,5.1],[pi/2,8.85],[-pi/2,8.85],[0,12.7],[pi,12.7],[pi/2,16.75],[-pi/2,16.75],[0,18.45]])
    towerWindow(t,y);
  box("pietra",0,1.54,3.19,1.8,3.08,.46);
  box("ferro",0,1.47,3.44,1.42,2.85,.075);
  box("legno",0,1.45,3.49,1.27,2.72,.085);
  for(let i=0;i<7;i++)box("legno",(i-3)*.177,1.45,3.54,.166,2.66,.038);
  for(const x of [-.745,.745])box("bianco",x,1.5,3.48,.15,2.97,.23);
  box("pietra",0,3.04,3.43,1.94,.2,.51);
  for(const y of [.48,2.38]){
    box("ferro",-.39,y,3.572,.53,.065,.035);
    rod("ferro",v(-.64,y-.09,3.59),v(-.64,y+.09,3.59),.032);
  }
  rod("ferro",v(.43,1.31,3.56),v(.43,1.31,3.69),.056);
  for(let i=0;i<3;i++)box("pietra",0,.075*(3-i),3.7+i*.32,1.94,.15*(3-i),.34);

  // Gallery railing and lantern pedestal
  for(let i=0;i<32;i++){
    const t=tau*i/32;
    rod("ferro",polar(3.045,20.32,t),polar(3.045,21.43,t),.035,8);
    radialBox("ferro",t,3.045,20.365,.14,.065,.14);
    for(const y of [20.58,20.98,21.42])
      rod("ferro",polar(3.045,y,t),polar(3.045,y,t+tau/32),y>21?.045:.024,6);
  }
  lathe("rosso",[[0,20.32],[1.99,20.32],[1.99,20.48],[1.88,20.56],[1.88,21.04],[1.98,21.09],[1.98,21.2],[0,21.2]]);
  lathe("ferro",[[1.81,21.16],[1.98,21.16],[1.98,21.26],[1.81,21.26],[1.81,21.16]],32);
  const N=16,R=1.86,low=21.24,high=23.23;
  for(let i=0;i<N;i++){
    const a=tau*i/N,b=tau*(i+1)/N;
    const A=polar(R,low,a),B=polar(R,low,b),C=polar(R,high,b),D=polar(R,high,a);
    quad("vetro",A,B,C,D);
    rod("ferro",A,D,.046,8);
    rod("ferro",i%2?B:A,i%2?D:C,.024,6);
    beam("ferro",A,B,.085,.09);beam("ferro",D,C,.085,.09);
  }
  lathe("ferro",[[1.79,23.18],[2.02,23.18],[2.08,23.24],[2.08,23.31],[1.96,23.35],[1.79,23.35],[1.79,23.18]],40);
  lathe("rosso",[[1.99,23.31],[1.93,23.42],[1.73,23.57],[1.45,23.71],[1.1,23.83],[.67,23.93],[.27,23.98],[0,24]],48);
  for(let i=0;i<16;i++){
    const t=tau*i/16;
    const p=[[1.99,23.33],[1.72,23.59],[1.1,23.85],[.26,24]];
    for(let j=1;j<p.length;j++)beam("rosso",polar(...p[j-1],t),polar(...p[j],t),.035,.035);
  }
  lathe("ferro",[[0,23.93],[.32,23.93],[.32,24.02],[.23,24.06],[.23,24.29],[.36,24.29],[.36,24.34],[.12,24.45],[0,24.48]],24);
  for(let i=0;i<8;i++)radialBox("ferro",tau*i/8,.236,24.17,.085,.15,.027);
  rod("ferro",v(0,24.44,0),v(0,24.82,0),.026);

  // Rotating Fresnel assembly in local coordinates
  const posLente=[0,22.21,0];
  spin("lo",v(0,0,0),[[0,-1.02],[.51,-1.02],[.51,-.93],[.22,-.86],[.22,-.76],[.71,-.76],[.71,-.69],[0,-.69]],32);
  spin("lo",v(0,0,0),[[0,.69],[.71,.69],[.71,.76],[.27,.79],[.13,.87],[0,.87]],32);
  for(let i=-6;i<=6;i++){
    const y=i*.103,r=.69-.13*Math.pow(Math.abs(i)/6,1.6);
    spin("lv",v(0,0,0),[[r-.075,y-.051],[r-.012,y-.051],[r+.024,y-.012],[r+.024,y+.014],[r-.018,y+.051],[r-.075,y+.051],[r-.075,y-.051]],32);
  }
  for(let i=0;i<6;i++){
    const t=tau*i/6;
    rod("lo",polar(.715,-.72,t),polar(.715,.72,t),.021,6);
  }
  spin("lv",v(0,0,0),[[0,-.36],[.12,-.33],[.19,-.19],[.2,.15],[.14,.29],[0,.35]],24);

  // Keeper's house and gable ends
  const hx=-9,hz=-1;
  box("pietra",hx,.24,hz,10.24,.48,7.24);
  box("bianco",hx,1.94,hz,10,3.12,7);
  for(const s of [-1,1]){
    const x=hx+s*5;
    const a=v(x,3.5,hz-3.5),b=v(x,3.5,hz+3.5),c=v(x,5.64,hz);
    if(s>0)tri("bianco",b,a,c);else tri("bianco",a,b,c);
    for(const z of [hz-3.47,hz+3.47])box("pietra",x,1.95,z,.19,3.14,.23);
  }
  for(const s of [-1,1]){
    const a=v(hx,5.72,hz),b=v(hx,3.32,hz+s*3.94);
    const slope=b.clone().sub(a),L=slope.length(),dir=slope.clone().normalize();
    const normal=v(0,Math.abs(dir.z),-dir.y*s);
    block("legno",a.clone().lerp(b,.5).addScaledVector(normal,-.09),v(10.82,0,0),normal.clone().multiplyScalar(.16),dir.clone().multiplyScalar(L*s));
    for(let j=0;j<15;j++){
      const center=a.clone().addScaledVector(dir,(j+.5)*L/15).addScaledVector(normal,.025);
      block("tegole",center,v(10.84,0,0),normal.clone().multiplyScalar(.075),dir.clone().multiplyScalar((L/15+.035)*s));
      const lip=a.clone().addScaledVector(dir,(j+1)*L/15).addScaledVector(normal,.066);
      block("tegole",lip,v(10.85,0,0),normal.clone().multiplyScalar(.047),dir.clone().multiplyScalar(.065*s));
    }
    for(let i=0;i<=40;i++){
      const x=hx-5.38+i*10.76/40;
      const A=a.clone().addScaledVector(normal,.087),B=b.clone().addScaledVector(normal,.087);
      A.x=B.x=x;
      rod("tegole",A,B,.043,6);
    }
    box("legno",hx,3.23,hz+s*3.91,10.91,.2,.14);
    rod("ferro",v(hx-5.42,3.19,hz+s*4.02),v(hx+5.42,3.19,hz+s*4.02),.073,8);
    rod("ferro",v(hx-4.86,.1,hz+s*3.62),v(hx-4.86,3.2,hz+s*3.62),.057,8);
    rod("ferro",v(hx-4.86,3.2,hz+s*3.62),v(hx-4.86,3.2,hz+s*4.02),.057,8);
  }
  rod("tegole",v(hx-5.49,5.81,hz),v(hx+5.49,5.81,hz),.135,12);
  box("pietra",hx-3.1,5.34,hz-.83,.77,2.22,.72);
  box("pietra",hx-3.1,6.42,hz-.83,.94,.16,.89);
  box("ferro",hx-3.1,6.515,hz-.83,.56,.035,.49);

  // Wooden shutters, glazing and hardware
  function houseWindow(x,z,t){
    const part=(k,u,y,q,w,h,d)=>box(k,x+u*cos(t)+q*sin(t),y,z-u*sin(t)+q*cos(t),w,h,d,t);
    part("pietra",0,1.97,.045,1.45,1.78,.16);
    part("vetro",0,1.97,.143,1.17,1.5,.04);
    for(const s of [-1,1]){
      part("legno",s*.605,1.97,.19,.085,1.62,.105);
      part("legno",0,1.97+s*.78,.19,1.29,.085,.105);
      part("legno",s*.99,1.97,.105,.59,1.59,.105);
      for(let j=0;j<7;j++)part("legno",s*.99,1.33+j*.211,.174,.51,.15,.052);
      for(const y of [1.43,2.51]){
        part("ferro",s*.79,y,.215,.29,.047,.034);
        part("ferro",s*.683,y,.222,.045,.15,.05);
      }
    }
    part("legno",0,1.97,.202,.048,1.51,.06);
    part("legno",0,1.97,.202,1.2,.052,.06);
    part("pietra",0,1.095,.13,1.58,.13,.39);
    part("pietra",0,2.86,.09,1.54,.14,.27);
  }
  for(const x of [hx-3.13,hx+3.13])houseWindow(x,hz+3.5,0);
  for(const x of [hx-3.15,hx,hx+3.15])houseWindow(x,hz-3.5,pi);
  for(const s of [-1,1])for(const z of [hz-1.69,hz+1.69])houseWindow(hx+s*5,z,s*pi/2);

  // Porch and entry
  const front=hz+3.5;
  box("legno",hx,1.51,front+.075,1.28,2.48,.15);
  for(let i=0;i<7;i++)box("legno",hx+(i-3)*.166,1.5,front+.16,.156,2.34,.045);
  for(const s of [-1,1]){
    box("pietra",hx+s*.72,1.55,front+.1,.17,2.68,.26);
    for(const y of [.83,2.02])box("legno",hx+s*.29,y,front+.2,.47,.77,.055);
  }
  box("pietra",hx,2.93,front+.1,1.62,.18,.3);
  rod("ferro",v(hx+.43,1.42,front+.2),v(hx+.43,1.42,front+.33),.052);
  box("pietra",hx,.23,front+.95,3.54,.46,1.96);
  for(let i=0;i<3;i++)box("pietra",hx,.075*(3-i),front+2.09+i*.33,2.66,.15*(3-i),.35);
  for(const s of [-1,1]){
    const x=hx+s*1.48;
    box("pietra",x,.61,front+1.6,.32,.32,.32);
    box("legno",x,1.75,front+1.6,.18,2.25,.18);
    beam("legno",v(x,2.29,front+1.6),v(x,2.91,front+.95),.12);
    beam("legno",v(x,2.29,front+1.6),v(x-s*.56,2.84,front+1.6),.12);
  }
  box("legno",hx,2.83,front+1.6,3.48,.18,.18);
  const roofA=v(hx,3.28,front-.05),roofB=v(hx,2.95,front+1.97);
  const roofDir=roofB.clone().sub(roofA),roofNormal=v(0,2.02,.33).normalize();
  block("tegole",roofA.clone().lerp(roofB,.5),v(3.74,0,0),roofNormal.clone().multiplyScalar(.135),roofDir);
  for(let i=0;i<15;i++){
    const x=hx-1.78+i*.254;
    rod("tegole",v(x,3.37,front-.05),v(x,3.04,front+1.97),.042,6);
  }

  // Garden enclosure
  function wall(x,z,w,d){
    box("pietra",x,.42,z,w,.84,d);
    box("pietra",x,.89,z,w+.09,.12,d+.09);
    const n=Math.max(1,Math.floor(Math.max(w,d)/1.15));
    for(let i=1;i<n;i++){
      const q=i/n-.5;
      box("pietra",x+(w>d?w*q:0),.89,z+(d>w?d*q:0),w>d?.025:w+.105,.13,d>w?.025:d+.105);
    }
  }
  wall(-15.53,.1,.38,12.3);wall(-9.57,-6.05,12.3,.38);
  wall(-13.02,6.15,5.4,.38);wall(-5.47,6.15,4.52,.38);
  wall(-3.39,4.85,.38,2.94);
  for(const x of [-10.36,-7.7]){
    box("pietra",x,.65,6.15,.55,1.3,.55);
    box("pietra",x,1.35,6.15,.68,.14,.68);
  }

  // Stratified rocky headland
  const outline=[[-17,-5.8],[-15,-8.2],[-9,-8.8],[-4,-7.9],[1,-7.4],[5,-5.1],[6.4,-1.5],[5.7,2.9],[3.4,5.7],[-.9,6.8],[-4.7,7.4],[-7.6,7.7],[-10.5,7.7],[-14.2,7.3],[-17.1,5.1],[-18,1.4]];
  const layers=[[0,0],[-.46,.33],[-1.42,.64],[-2.08,.52],[-3.4,1.09],[-4.6,1.5]];
  const cliff=layers.map(([y,s],j)=>outline.map(([x,z],i)=>{
    const a=Math.atan2(z,x+5.5),q=s*(1+.28*sin(i*8.21+j*3.4));
    return v(x+q*cos(a),y+(j?.15*sin(i*6.71+j):0),z+q*sin(a));
  }));
  for(let i=0;i<outline.length;i++){
    const m=(i+1)%outline.length;
    tri("roccia",v(-5.5,0,0),cliff[0][m],cliff[0][i]);
    for(let j=1;j<layers.length;j++){
      const a=cliff[j-1][i],b=cliff[j-1][m],c=cliff[j][m],d=cliff[j][i];
      tri("roccia",a,b,c);tri("roccia",a,c,d);
    }
    tri("roccia",v(-5.5,-4.65,0),cliff[5][i],cliff[5][m]);
  }
  function rock(x,y,z,w,h,d,seed){
    const rows=[];
    for(let j=0;j<3;j++){
      const row=[];
      for(let i=0;i<8;i++){
        const t=tau*i/8+.15*j,q=(.83+.18*sin(seed+i*4.75+j*2.7))*[1,.89,.53][j];
        row.push(v(x+w*q*sin(t),y+h*([0,.57,.91][j]+.09*sin(seed+i*3.31+j)),z+d*q*cos(t)));
      }
      rows.push(row);
    }
    for(let i=0;i<8;i++){
      const m=(i+1)%8;
      for(let j=0;j<2;j++){
        const a=rows[j][i],b=rows[j][m],c=rows[j+1][m],e=rows[j+1][i];
        tri("roccia",a,b,c);tri("roccia",a,c,e);
      }
      tri("roccia",rows[2][i],rows[2][m],v(x,y+h,z));
      tri("roccia",rows[0][m],rows[0][i],v(x,y-.07,z));
    }
  }
  for(let i=0;i<outline.length;i++){
    if(i===11)continue;
    const a=outline[i],b=outline[(i+1)%outline.length];
    for(let j=0;j<3;j++){
      const t=(j+.28)/3,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
      const q=.5+.5*sin(i*19.4+j*5.2);
      rock(x,-1.18,z,.72+q*.7,1.28+q*.62,.66+q*.67,i*7+j);
    }
  }

  // Cut stone stairs descending the cliff
  for(let i=0;i<20;i++){
    const y=-i*.19,z=7.65+i*.34;
    box("roccia",-9,y-.42,z,2.12,.84,.38);
    box("pietra",-9,y-.055,z,1.8,.11,.355);
    for(const s of [-1,1]){
      const x=-9+s*1.19;
      rock(x,y-1.27,z,.43,.98+.21*sin(i*2.8),.49,i+s*41);
      if(i%4===0)rod("ferro",v(x,y-.29,z),v(x,y+.91,z),.038,6);
    }
  }
  for(const s of [-1,1]){
    const x=-9+s*1.19;
    rod("ferro",v(x,.91,7.65),v(x,-2.7,14.11),.045,8);
    rod("ferro",v(x,-3.9,14.11),v(x,-2.7,14.11),.038,6);
  }

  const out={};
  let triangles=0;
  for(const k of names){
    const a=data[k],g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(a.p,3));
    g.setAttribute("normal",new T.Float32BufferAttribute(a.n,3));
    g.setAttribute("uv",new T.Float32BufferAttribute(a.u,2));
    triangles+=a.p.length/9;
    out[k]=g;
  }
  if(triangles>32000)throw new RangeError(`faro: ${triangles} triangles`);
  const lente={vetro:out.lv,ottone:out.lo};
  delete out.lv;delete out.lo;
  return {...out,lente,posLente,solidi:[
    {x:0,z:0,w:6.68,d:6.68},
    {x:hx,z:hz,w:10.24,d:7.24},
    {x:hx,z:front+.95,w:3.54,d:1.96},
    {x:-15.53,z:.1,w:.38,d:12.3},
    {x:-9.57,z:-6.05,w:12.3,d:.38},
    {x:-13.02,z:6.15,w:5.4,d:.38},
    {x:-5.47,z:6.15,w:4.52,d:.38},
    {x:-3.39,z:4.85,w:.38,d:2.94}
  ]};
}