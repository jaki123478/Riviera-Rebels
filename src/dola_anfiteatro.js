// anfiteatro · modello 3D di ChatGPT Astra
// astra
import * as THREE from "three";

export function teatroRomano() {
  const names = ["marmo","pietra","mattoni","erba","legno","ferro"];
  const G = Object.fromEntries(names.map(k=>[k,{p:[],n:[],u:[]}]));
  const solidi = [];
  const PI = Math.PI, TAU = 2*PI, sin = Math.sin, cos = Math.cos;
  let seed = 17391;
  const rand = () => (seed = Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const V = (x,y,z)=>[x,y,z];
  const sub = (a,b)=>a.map((v,i)=>v-b[i]);
  const cross = (a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const unit = a=>{
    const l = Math.hypot(...a)||1;
    return a.map(v=>v/l);
  };
  const polar = (r,a,y)=>[r*sin(a),y,-r*cos(a)];
  function tri(m,a,b,c,ns,uv) {
    const g=G[m], n=unit(cross(sub(b,a),sub(c,a)));
    const axis=Math.abs(n[1])>.65?1:Math.abs(n[0])>Math.abs(n[2])?0:2;
    [a,b,c].forEach((v,i)=>{
      g.p.push(...v);
      g.n.push(...(ns?ns[i]:n));
      g.u.push(...(uv?uv[i]:axis===1?[v[0],v[2]]:axis===0?[v[2],v[1]]:[v[0],v[1]]));
    });
  }
  function quad(m,a,b,c,d,ns,uv) {
    tri(m,a,b,c,ns&&[ns[0],ns[1],ns[2]],uv&&[uv[0],uv[1],uv[2]]);
    tri(m,a,c,d,ns&&[ns[0],ns[2],ns[3]],uv&&[uv[0],uv[2],uv[3]]);
  }
  function box(m,x,y,z,w,h,d,angle=0) {
    const P=(i,j,k)=>[x+i*w*.5*cos(angle)+k*d*.5*sin(angle),y+j*h*.5,z-i*w*.5*sin(angle)+k*d*.5*cos(angle)];
    const a=P(-1,-1,-1),b=P(1,-1,-1),c=P(1,-1,1),e=P(-1,-1,1);
    const f=P(-1,1,-1),g=P(1,1,-1),i=P(1,1,1),j=P(-1,1,1);
    quad(m,a,b,c,e); quad(m,f,j,i,g);
    quad(m,a,f,g,b); quad(m,b,g,i,c);
    quad(m,c,i,j,e); quad(m,e,j,f,a);
  }
  function lathe(m,x,y,z,profile,N=24,phase=0,flute=0,transform=null) {
    const P=(r,h,a,i)=>{
      const s=r*(1-flute*(i&1));
      const p=[s*cos(a),h,s*sin(a)];
      return transform?transform(p):[x+p[0],y+h,z+p[2]];
    };
    for(let j=0;j<profile.length-1;j++){
      const [r,h]=profile[j],[R,H]=profile[j+1];
      const dr=R-r,dh=H-h;
      for(let i=0;i<N;i++){
        const a=phase+TAU*i/N,b=phase+TAU*(i+1)/N;
        const A=P(r,h,a,i),B=P(R,H,a,i),C=P(R,H,b,i+1),D=P(r,h,b,i+1);
        const normal=t=>{
          const v=unit([dh*cos(t),-dr,dh*sin(t)]);
          return transform?unit(sub(transform(v),transform([0,0,0]))):v;
        };
        const na=normal(a),nb=normal(b),u=TAU*Math.max(r,R)/N;
        const uv=[[i*u,h],[i*u,H],[(i+1)*u,H],[(i+1)*u,h]];
        if(!r) tri(m,A,B,C,[na,na,nb],[uv[0],uv[1],uv[2]]);
        else if(!R) tri(m,A,B,D,[na,na,nb],[uv[0],uv[1],uv[3]]);
        else quad(m,A,B,C,D,flute?null:[na,na,nb,nb],uv);
      }
    }
  }
  function rod(m,a,b,r,N=8) {
    const v=sub(b,a),L=Math.hypot(...v),t=unit(v);
    const u=unit(cross(t,Math.abs(t[1])>.9?[1,0,0]:[0,1,0])),w=cross(u,t);
    lathe(m,0,0,0,[[0,0],[r,0],[r,L],[0,L]],N,0,0,
      p=>a.map((q,i)=>q+u[i]*p[0]+t[i]*p[1]+w[i]*p[2]));
  }
  function wedge(m,r,R,a,b,h,H,bevel=.025) {
    const e=Math.min(bevel,(R-r)*.2,(H-h)*.25);
    const A=polar(r,a,h),B=polar(r,b,h),C=polar(R,b,h),D=polar(R,a,h);
    const E=polar(r,a,H-e),F=polar(r,b,H-e),I=polar(R,b,H),J=polar(R,a,H);
    const K=polar(r+e,a,H),L=polar(r+e,b,H);
    quad(m,A,B,F,E);
    quad(m,E,F,L,K);
    quad(m,K,L,I,J);
    quad(m,D,J,I,C);
    quad(m,A,E,K,D); tri(m,K,J,D);
    quad(m,B,C,I,L); tri(m,B,L,F);
    quad(m,A,D,C,B);
  }

  // Cavea e scale radiali
  const ri=8,dr=16/12,rise=.43;
  const aisles=[-1.22,-.61,0,.61,1.22];
  const cuts=[-PI/2];
  for(const a of aisles) cuts.push(a-.046,a+.046);
  cuts.push(PI/2);
  for(let j=0;j<12;j++){
    const r=ri+j*dr,R=r+dr,h=j*rise,H=h+rise;
    for(let k=0;k<cuts.length-1;k++){
      const a=cuts[k],b=cuts[k+1],stairs=k%2===1;
      const n=stairs?1:Math.ceil((b-a)*(r+.65)/1.32);
      for(let i=0;i<n;i++){
        const s=a+(b-a)*i/n,t=a+(b-a)*(i+1)/n;
        const gap=.006/r;
        if(stairs){
          for(let l=0;l<3;l++)
            wedge("pietra",r+l*dr/3,r+(l+1)*dr/3-.004,s+gap,t-gap,
              Math.max(-.04,h-.08),h+(l+1)*rise/3,.018);
        } else {
          const wear=rand()*.013;
          wedge(rand()<.18?"marmo":"pietra",r,R-.006,s+gap,t-gap,
            Math.max(-.04,h-.09),H-wear,.035+rand()*.018);
        }
      }
    }
  }
  for(let i=0;i<96;i++){
    const a=-PI/2+PI*i/96,b=a+PI/96;
    quad("pietra",polar(8,a,-.08),polar(24,a,4.73),polar(24,b,4.73),polar(8,b,-.08));
    const radii=[24,25.2,27.5,30.5,34];
    const heights=[5.12,5.08,4.12,2.1,0];
    const hill=(j,t)=>polar(radii[j]+(j>1?.33*sin(9*t):0),t,
      heights[j]+(j>0&&j<4?.11*sin(7*t)+.06*cos(17*t):0));
    for(let j=0;j<4;j++) quad("erba",hill(j,a),hill(j,b),hill(j+1,b),hill(j+1,a));
    quad("pietra",polar(24,a,4.7),polar(24,a,5.13),polar(24,b,5.13),polar(24,b,4.7));
  }
  for(const side of [-1,1]){
    const a=side*PI/2;
    for(let j=0;j<12;j++){
      const r=8+j*dr,R=r+dr,H=(j+1)*rise;
      const p=[polar(r,a,0),polar(R,a,0),polar(R,a,H-.04),polar(r,a,H-.04)];
      quad("pietra",...(side>0?p.reverse():p));
    }
    const rr=[24,25.2,27.5,30.5,34],hh=[5.12,5.08,4.12,2.1,0];
    for(let j=0;j<4;j++){
      const p=[polar(rr[j],a,0),polar(rr[j+1],a,0),polar(rr[j+1],a,hh[j+1]),polar(rr[j],a,hh[j])];
      quad("erba",...(side>0?p.reverse():p));
    }
  }

  // Orchestra lastricata
  for(let j=0;j<6;j++){
    const r=j*1.325,R=r+1.325,n=8+j*7;
    for(let i=0;i<n;i++){
      const a=TAU*i/n+j*.2,b=a+TAU/n;
      if(j===0) tri("marmo",[0,.035,0],polar(R,b,.035),polar(R,a,.035));
      else wedge(j===5?"pietra":"marmo",r+.006,R-.006,a+.0007,b-.0007,-.045,.035,.008);
    }
  }

  // Pulpitum e nicchie
  for(let i=0;i<24;i++){
    const x=-11.5+i;
    box("pietra",x,.35,9.1,.994,.7,4.2);
    box("marmo",x,.765,9.1,.992,.13,4.23);
  }
  for(let i=0;i<4;i++)
    box("pietra",0,.10375*(i+1),5.6+i*.4,3.8,.2075*(i+1),.398);
  for(let i=0;i<36;i++){
    const x=-11.9+i*.68;
    const H=1.35+.24*sin(i*.7)+rand()*.25;
    box("mattoni",x,.83+H/2,11.45,.676,H,.54);
    box("pietra",x,.89+H,11.45,.678,.12,.62);
    solidi.push({x,z:11.45,w:.68,d:.55});
  }
  for(let i=0;i<8;i++){
    const x=-10.5+3*i;
    for(const s of [-1,1]){
      box("mattoni",x+s*.91,1.48,10.96,.38,1.3,.55);
      box("marmo",x+s*.91,2.16,10.96,.46,.12,.62);
    }
    for(let j=0;j<9;j++){
      const a=PI*j/9+.008,b=PI*(j+1)/9-.008;
      const p=(r,t,z)=>[x+r*cos(t),1.69+r*sin(t),z];
      const A=p(.65,a,10.67),B=p(.98,a,10.67),C=p(.98,b,10.67),D=p(.65,b,10.67);
      const E=p(.65,a,11.2),F=p(.98,a,11.2),G=p(.98,b,11.2),H=p(.65,b,11.2);
      quad("mattoni",A,D,C,B);quad("mattoni",E,F,G,H);
      quad("mattoni",A,B,F,E);quad("mattoni",D,H,G,C);
      quad("mattoni",A,E,H,D);quad("mattoni",B,C,G,F);
    }
  }

  // Colonne corinzie
  function capital(x,y,z,scale=1) {
    const S=scale;
    lathe("marmo",x,y,z,[[.37,0],[.44,.04],[.45,.1],[.39,.14],[.43,.37],[.54,.59],[.59,.63],[.59,.69],[0,.69]].map(([r,h])=>[r*S,h*S]),20);
    for(let j=0;j<2;j++) for(let i=0;i<10;i++){
      const a=TAU*(i+j*.5)/10;
      const p=(r,h,t)=>[x+S*(r*cos(a)-t*sin(a)),y+S*h,z+S*(r*sin(a)+t*cos(a))];
      const h=.08+j*.19,r=.39+j*.045;
      const A=p(r,h,0),B=p(r+.07,h+.13,-.105),C=p(r+.07,h+.13,.105);
      const D=p(r+.15,h+.27,0),E=p(r+.18,h+.225,0),F=p(r+.115,h+.15,0);
      tri("marmo",A,F,B);tri("marmo",A,C,F);
      tri("marmo",B,F,D);tri("marmo",F,C,D);
      tri("marmo",B,D,E);tri("marmo",D,C,E);
    }
    box("marmo",x,y+.74*S,z,1.18*S,.12*S,1.18*S);
    box("marmo",x,y+.825*S,z,1.24*S,.055*S,1.24*S);
    for(const sx of [-1,1]) for(const sz of [-1,1])
      rod("marmo",[x+sx*.48*S,y+.57*S,z+sz*.42*S],[x+sx*.48*S,y+.57*S,z+sz*.57*S],.115*S,10);
  }
  const heights=[4.95,2.2,5.65,3.45,5.3,1.25,4.1,5.85];
  for(let i=0;i<8;i++){
    const x=-10.5+i*3,z=8.5,H=heights[i];
    box("marmo",x,.94,z,1.24,.22,1.24);
    lathe("marmo",x,1.05,z,[[0,0],[.56,0],[.58,.045],[.58,.12],[.5,.17],[.455,.2],[.49,.245],[.49,.3],[.435,.36]],28);
    const n=Math.ceil(H/1.18);
    for(let j=0;j<n;j++){
      const y=1.41+j*H/n,h=H/n-.008;
      const r=.435-.078*j/n,R=.435-.078*(j+1)/n;
      lathe("marmo",x,y,z,[[r,0],[r,.025],[R,h-.025],[R-.008,h],[0,h]],32,0,.042);
    }
    if(i===0||i===2||i===4||i===7) capital(x,1.41+H,z);
    solidi.push({x,z,r:.64});
  }

  // Rocchi e capitelli caduti
  for(const [x,z,a,L,r] of [[-13,3,.32,1.6,.47],[12.8,4,-.54,1.9,.45],[-10,2.8,1.1,1.3,.41],[15,1.4,.15,1.5,.43]]){
    const T=([u,h,v])=>[x+(h-L/2)*cos(a)-v*sin(a),r+u,z+(h-L/2)*sin(a)+v*cos(a)];
    lathe("marmo",0,0,0,[[0,0],[r-.025,0],[r,.035],[r,L-.035],[r-.025,L],[0,L]],28,0,.025,T);
    for(let i=-1;i<=1;i++) solidi.push({x:x+i*L*.32*cos(a),z:z+i*L*.32*sin(a),r});
  }
  for(const [x,z] of [[-15.2,2.2],[11.3,2]]){
    capital(x,0,z,.92);
    solidi.push({x,z,r:.64});
  }

  // Passerella e parapetti
  for(let i=0;i<52;i++){
    const z=2.1+i*.245;
    box("legno",18,.145,z,2.12,.09,.237);
  }
  for(const s of [-1,1]){
    const x=18+s*.91;
    box("legno",x,.055,8.35,.13,.11,12.76);
    for(let i=0;i<=8;i++){
      const z=2+i*1.59;
      box("ferro",x,.72,z,.055,1.1,.055);
      box("ferro",x,.207,z,.16,.034,.16);
      solidi.push({x,z,r:.07});
    }
    for(const h of [.59,.91,1.27]) rod("ferro",[x,h,2],[x,h,14.72],h>1?.038:.017,10);
    solidi.push({x,z:8.36,w:.06,d:12.72});
  }

  function quota(x,z) {
    if(Math.abs(x-18)<=1.06&&z>=1.98&&z<=14.72) return .19;
    if(Math.abs(x)<=12&&z>=7&&z<=11.22) return .83;
    if(Math.abs(x)<=1.9&&z>=5.4&&z<7) return .2075*(1+Math.floor((z-5.4)/.4));
    const r=Math.hypot(x,z);
    if(z<=0&&r>=8&&r<24){
      const a=Math.atan2(x,-z),q=(r-8)/dr,j=Math.floor(q);
      if(aisles.some(t=>Math.abs(a-t)<.046))
        return rise*(j+(Math.floor((q-j)*3)+1)/3);
      return (j+1)*rise;
    }
    if(z<=0&&r>=24&&r<=34){
      const a=Math.atan2(x,-z);
      const rr=[24,25.2,27.5+.33*sin(9*a),30.5+.33*sin(9*a),34+.33*sin(9*a)];
      const e=.11*sin(7*a)+.06*cos(17*a),hh=[5.12,5.08+e,4.12+e,2.1+e,0];
      for(let i=0;i<4;i++) if(r<=rr[i+1])
        return hh[i]+(hh[i+1]-hh[i])*(r-rr[i])/(rr[i+1]-rr[i]);
    }
    if(r<=7.95) return .035;
    return null;
  }

  const result={quota,solidi};
  let triangles=0;
  for(const name of names){
    const {p,n,u}=G[name],geometry=new THREE.BufferGeometry();
    geometry.setAttribute("position",new THREE.Float32BufferAttribute(p,3));
    geometry.setAttribute("normal",new THREE.Float32BufferAttribute(n,3));
    geometry.setAttribute("uv",new THREE.Float32BufferAttribute(u,2));
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    triangles+=p.length/9;
    result[name]=geometry;
  }
  if(triangles>42000) throw new RangeError(`Triangle limit exceeded: ${triangles}`);
  return result;
}