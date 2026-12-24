// fontana · modello 3D di ChatGPT Astra
// astra
import * as THREE from "three";

export function fontanaMonumentale() {
  const {sin,cos,PI,pow,abs,sqrt}=Math,T=2*PI;
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const pietra=[],bronzo=[],acqua=[],luci=[],getti=[],solidi=[];
  let triangles=0;

  function grid(dst,n,m,fn,wrap=false,flip=false){
    const p=[],q=[],uv=[],normal=[];
    for(let j=0;j<=m;j++){
      p[j]=[];uv[j]=[];normal[j]=[];
      for(let i=0;i<=n;i++){
        const a=fn(i/n,j/m);
        p[j][i]=a;
        uv[j][i]=[
          i?uv[j][i-1][0]+a.distanceTo(p[j][i-1]):0,
          j?uv[j-1][i][1]+a.distanceTo(p[j-1][i]):0
        ];
        normal[j][i]=V();
      }
    }
    function face(i,j,k,l,r,s){
      const a=p[j][i],b=p[l][k],c=p[s][r];
      const d=V().subVectors(b,a).cross(V().subVectors(c,a));
      if(d.lengthSq()<1e-18)return;
      if(flip)d.negate();
      normal[j][i].add(d);normal[l][k].add(d);normal[s][r].add(d);
      q.push(flip?[i,j,r,s,k,l]:[i,j,k,l,r,s]);
    }
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      face(i,j,i,j+1,i+1,j);
      face(i+1,j,i,j+1,i+1,j+1);
    }
    for(let j=0;j<=m;j++){
      if(wrap){
        const a=normal[j][0].clone().add(normal[j][n]);
        normal[j][0]=a;normal[j][n]=a;
      }
      if(p[j].every(a=>a.distanceToSquared(p[j][0])<1e-16)){
        const a=V();
        for(const b of normal[j])a.add(b);
        for(let i=0;i<=n;i++)normal[j][i]=a;
      }
      for(const a of normal[j])a.normalize();
    }
    for(const f of q){
      for(let k=0;k<6;k+=2){
        const i=f[k],j=f[k+1],a=p[j][i],b=normal[j][i];
        dst.push(a.x,a.y,a.z,b.x,b.y,b.z,...uv[j][i]);
      }
    }
    triangles+=q.length;
  }

  function finish(data){
    const g=new THREE.BufferGeometry(),n=data.length/8;
    const p=new Float32Array(n*3),a=new Float32Array(n*3),u=new Float32Array(n*2);
    for(let i=0;i<n;i++){
      for(let j=0;j<3;j++){
        p[3*i+j]=data[8*i+j];
        a[3*i+j]=data[8*i+j+3];
      }
      u[2*i]=data[8*i+6];u[2*i+1]=data[8*i+7];
    }
    g.setAttribute("position",new THREE.BufferAttribute(p,3));
    g.setAttribute("normal",new THREE.BufferAttribute(a,3));
    g.setAttribute("uv",new THREE.BufferAttribute(u,2));
    g.computeBoundingBox();g.computeBoundingSphere();
    return g;
  }

  function local(t,x,y,z){
    return V(x*cos(t)+z*sin(t),y,z*cos(t)-x*sin(t));
  }

  function lathe(dst,profile,n=48,shape=null){
    grid(dst,n,profile.length-1,(u,v)=>{
      const t=T*u,[r,y]=profile[Math.round(v*(profile.length-1))];
      const R=shape?shape(t,r,y):r;
      return V(R*cos(t),y,R*sin(t));
    },true);
  }

  function ellipse(dst,c,rx,ry,rz,t=0,n=12,m=8){
    grid(dst,n,m,(u,v)=>{
      const a=T*u,b=PI*(v-.5);
      return local(t,rx*cos(a)*cos(b),ry*sin(b),rz*sin(a)*cos(b)).add(c);
    },true);
  }

  function tube(dst,points,radii,n=8){
    const curve=new THREE.CatmullRomCurve3(points);
    const m=(points.length-1)*3,frames=curve.computeFrenetFrames(m,false);
    grid(dst,n,m,(u,v)=>{
      const j=Math.round(v*m),a=T*u,k=v*(radii.length-1);
      const h=Math.min(radii.length-2,Math.floor(k)),f=k-h;
      const r=radii[h]*(1-f)+radii[h+1]*f;
      return curve.getPointAt(v)
        .addScaledVector(frames.normals[j],r*cos(a))
        .addScaledVector(frames.binormals[j],r*sin(a));
    },true,true);
  }

  function jet(da,a,h){
    getti.push({da:da.toArray(),a:a.toArray(),h});
  }

  // Mixtilinear travertine stairs and cistern
  const outline=t=>6.48+.38*cos(4*t)+.14*cos(8*t)-.045*(1-cos(12*t));
  const plan=(t,r)=>r*outline(t)/7;
  lathe(pietra,[
    [0,0],[6.94,0],[6.985,.018],[7,.045],[7,.125],
    [6.985,.15],[6.95,.165],[6.65,.165],[6.62,.185],
    [6.62,.305],[6.60,.33],[6.57,.34],[6.28,.34],
    [6.25,.36],[6.25,.48],[6.23,.505],[6.19,.52],
    [0,.52]
  ],96,plan);

  lathe(pietra,[
    [5.66,.515],[6.12,.515],[6.15,.54],[6.15,.59],
    [6.12,.625],[6.03,.65],[5.99,.70],[5.985,.86],
    [6.015,.91],[6.08,.94],[6.095,.975],[6.075,1.005],
    [6.135,1.035],[6.16,1.075],[6.15,1.13],
    [6.115,1.165],[6.06,1.18],[5.76,1.18],
    [5.715,1.16],[5.69,1.12],[5.69,1.06],[5.72,1.035],
    [5.745,1.02],[5.745,.98],[5.69,.955],[5.66,.89],
    [5.66,.515]
  ],96,plan);

  lathe(acqua,[[5.675,1.008],[5.63,1.018],[0,1.018]],96,plan);
  lathe(acqua,[[5.717,1.041],[5.699,1.067],[5.7,1.106]],96,plan);

  // Radial paving joints
  for(let i=0;i<32;i++){
    const t=T*i/32;
    for(const [a,b,y] of [[6.66,6.94,.1655],[6.29,6.57,.3405],[6.16,6.19,.5205],[5.78,6.05,1.1805]]){
      grid(bronzo,1,1,(u,v)=>{
        const w=t+(u-.5)*.0011,r=plan(w,a+(b-a)*v);
        return V(r*cos(w),y,r*sin(w));
      },false,true);
    }
  }

  // Central carved plinth and shaft
  lathe(pietra,[
    [0,.51],[2.12,.51],[2.17,.57],[2.17,.91],[2.13,1.04],
    [2.05,1.11],[1.92,1.13],[1.87,1.18],[1.87,1.27],
    [1.81,1.32],[1.65,1.35],[1.54,1.43],[1.49,1.57],
    [1.46,1.85],[1.42,2.01],[1.32,2.13],[1.17,2.21],
    [1.13,2.27],[1.16,2.33],[1.22,2.37],[1.22,2.45],
    [1.16,2.50],[.98,2.54],[.91,2.65],[.87,2.86],
    [.91,3.01],[1.04,3.13],[1.10,3.17],[1.1,3.26],[0,3.26]
  ],48,(t,r,y)=>r*(1+(y>1.34&&y<2.22?.055:.018)*cos(8*t)));

  lathe(pietra,[
    [0,3.18],[.79,3.18],[.79,3.75],[.75,3.84],
    [.67,3.91],[.63,4.03],[.60,4.29],[.57,4.53],
    [.59,4.66],[.66,4.75],[.73,4.80],[.74,4.87],
    [.69,4.92],[.61,4.96],[.58,5.08],[.63,5.15],
    [.71,5.21],[.72,5.29],[0,5.29]
  ],48,(t,r,y)=>r*(1+(y>3.9&&y<4.7?.025:0)*cos(16*t)));

  lathe(pietra,[
    [0,5.2],[.49,5.2],[.49,5.7],[.44,5.82],[.36,5.91],
    [.33,6.06],[.30,6.43],[.33,6.58],[.40,6.67],
    [.45,6.70],[.45,6.77],[.41,6.81],[0,6.81]
  ],40);

  // Raised scalloped bowls with undercut drip mouldings
  function bowl(y,R,n,flutes){
    const profile=[
      [.15,-.54],[.33,-.54],[.38,-.50],[.41,-.43],
      [.48,-.38],[.61,-.32],[.74,-.24],[.85,-.13],
      [.91,-.045],[.94,.005],[.962,.022],[.966,-.008],
      [.978,-.024],[.992,-.008],[1,.035],[.998,.082],
      [.984,.119],[.955,.137],[.929,.124],[.919,.092],
      [.915,.052],[.876,-.013],[.81,-.085],[.72,-.15],
      [.59,-.215],[.45,-.26],[.30,-.28],[.15,-.28],
      [.15,-.54]
    ];
    const shape=(t,r)=>r*(1+.026*cos(flutes*t)*pow(r/R,2));
    lathe(pietra,profile.map(([r,h])=>[r*R,y+h]),n,shape);
    lathe(acqua,[[.922*R,y+.085],[.90*R,y+.091],[.14*R,y+.091]],n,shape);
    lathe(acqua,[[.985*R,y+.118],[.996*R,y+.087],[1.002*R,y+.048]],n,shape);
    for(let i=0;i<flutes;i++){
      const t=T*i/flutes,r=R*1.026;
      const end=R>2?4.65:2.08;
      jet(local(t,0,y+.105,r*.978),local(t,0,R>2?1.02:3.721,end),.13);
    }
  }
  bowl(3.63,2.65,64,16);
  bowl(5.62,1.58,48,12);

  // Bronze acanthus capitals
  function leaf(t,y,r,h,w,reach){
    grid(bronzo,8,10,(u,v)=>{
      const b=2*u-1;
      const taper=pow(Math.max(0,sin(PI*v)),.62);
      const edge=1+.17*sin(7*PI*v);
      const x=w*b*taper*edge;
      const z=r+reach*(v*v+.18*sin(PI*v))+.055*(1-abs(b))*taper
        +.025*cos(4*PI*b)*taper;
      return local(t,x,y+h*v-.13*reach*pow(v,5)-.065*b*b*taper,z);
    },false,true);
    tube(bronzo,[
      local(t,0,y,r),local(t,0,y+h*.35,r+reach*.28+.05),
      local(t,0,y+h*.72,r+reach*.66+.04),
      local(t,0,y+h-.13*reach,r+reach)
    ],[.026,.03,.021,.004],5);
  }
  for(let i=0;i<8;i++){
    leaf(T*i/8,2.42,.88,.72,.34,.47);
    leaf(T*(i+.5)/8,4.36,.56,.67,.205,.29);
    leaf(T*i/8,6.04,.295,.62,.135,.24);
  }

  // Four sculpted dolphins
  for(let k=0;k<4;k++){
    const t=T*k/4,P=(x,y,z)=>local(t,x,y,z);
    const spine=[
      [0,2.41,1.19,.045,.055],
      [0,2.34,1.46,.115,.12],
      [0,2.18,1.72,.19,.19],
      [0,2.11,1.97,.28,.28],
      [0,2.19,2.22,.365,.36],
      [0,2.36,2.47,.405,.41],
      [0,2.48,2.72,.39,.39],
      [0,2.47,2.95,.34,.34],
      [0,2.37,3.15,.27,.25],
      [0,2.27,3.27,.17,.13],
      [0,2.23,3.48,.125,.095],
      [0,2.20,3.62,.085,.065],
      [0,2.20,3.65,0,0]
    ];
    const curve=new THREE.CatmullRomCurve3(spine.map(a=>P(a[0],a[1],a[2])));
    grid(bronzo,16,24,(u,v)=>{
      const a=T*u,s=v*(spine.length-1),i=Math.min(spine.length-2,Math.floor(s)),f=s-i;
      const rx=spine[i][3]*(1-f)+spine[i+1][3]*f;
      const ry=spine[i][4]*(1-f)+spine[i+1][4]*f;
      const tangent=curve.getTangent(v);
      const side=P(1,0,0),up=V().crossVectors(tangent,side).normalize();
      return curve.getPoint(v).addScaledVector(side,rx*cos(a)).addScaledVector(up,ry*sin(a));
    },true,true);

    for(const sign of [-1,1]){
      ellipse(bronzo,P(sign*.245,2.48,3.115),.075,.069,.083,t,10,6);
      ellipse(bronzo,P(sign*.282,2.49,3.151),.041,.039,.043,t,8,5);
      tube(bronzo,[
        P(sign*.18,2.56,3.01),P(sign*.25,2.57,3.105),P(sign*.24,2.53,3.19)
      ],[.015,.027,.009],5);

      grid(bronzo,8,8,(u,v)=>{
        const a=T*u,b=sin(PI*v);
        return P(sign*(.27+.54*v+.11*b*cos(a)),
          2.32-.35*v+.065*b*sin(a),
          2.73-.42*v+.18*b*cos(a));
      },true,sign<0);

      grid(bronzo,8,8,(u,v)=>{
        const a=T*u,b=sin(PI*v);
        return P(sign*(.035+.59*v),
          2.38+.23*v+.09*b*sin(a),
          1.28-.20*v+.235*b*cos(a));
      },true,sign>0);
    }

    grid(bronzo,8,8,(u,v)=>{
      const a=T*u,b=sin(PI*v);
      return P(.075*b*cos(a),2.68+.46*v,
        2.48-.39*v+.30*b*sin(a));
    },true);

    tube(bronzo,[P(0,2.155,3.27),P(0,2.135,3.43),P(0,2.15,3.59)],
      [.085,.081,.035],8);
    jet(P(0,2.19,3.63),P(0,1.02,5.08),.48);

    // Fluted conch shells
    const s=t+PI/4,Q=(x,y,z)=>local(s,x,y,z);
    function shell(u,v,back){
      const a=(u-.5)*2.46,b=sin(PI*v);
      const rib=cos(22*PI*u),scallop=.055*cos(22*PI*u)*v*v;
      const radius=.12+1.23*v+scallop;
      return Q(radius*sin(a)*.89,
        1.16+.42*v*v+.13*pow(abs(a)/1.23,2)*v
        +.065*pow(v,1.4)*rib+.055*b-(back?.085:0),
        1.99+radius*cos(a));
    }
    grid(pietra,32,8,(u,v)=>shell(u,v,false),false,true);
    grid(pietra,32,8,(u,v)=>shell(u,v,true));
    grid(pietra,32,2,(u,v)=>shell(u,1,false).lerp(shell(u,1,true),v));
    for(const edge of [0,1]){
      grid(pietra,8,1,(u,v)=>shell(edge,u,false).lerp(shell(edge,u,true),v),false,edge===0);
    }
    ellipse(pietra,Q(0,1.09,2.20),.52,.32,.55,s,16,8);
    ellipse(bronzo,Q(0,1.31,2.19),.17,.18,.17,s,12,6);
    jet(Q(0,1.47,2.19),Q(0,1.02,4.38),1.05);
    ellipse(luci,Q(0,1.027,3.86),.155,.024,.155,s,12,4);
    latheLight(s,3.86);
  }

  function latheLight(t,r){
    grid(bronzo,12,4,(u,v)=>{
      const a=T*u,[rad,y]=[[.18,.92],[.19,.96],[.19,1.025],[.17,1.04],[.15,1.04]][Math.round(v*4)];
      return local(t,rad*cos(a),y,r+rad*sin(a));
    },true);
  }

  // Finial and globe
  lathe(bronzo,[
    [0,6.77],[.40,6.77],[.43,6.80],[.43,6.86],
    [.39,6.90],[.28,6.93],[.23,7.01],[.23,7.09],[0,7.09]
  ],32);
  ellipse(bronzo,V(0,7.49,0),.53,.53,.53,0,32,18);
  for(let k=0;k<2;k++){
    grid(bronzo,32,6,(u,v)=>{
      const a=T*u,b=T*v,r=.537+.017*cos(b);
      return k?V(r*cos(a),r*sin(a),.017*sin(b)):V(r*cos(a),.017*sin(b),r*sin(a));
    },true,k===1);
  }
  lathe(bronzo,[[0,7.98],[.085,7.98],[.09,8.04],[.064,8.09],[.038,8.10],[0,8.10]],20);
  jet([0,8.10,0].reduce((p,x,i)=>p.setComponent(i,x),V()),V(0,8.10,0),.62);

  solidi.push({x:0,z:0,r:5.86});
  for(let i=0;i<24;i++){
    const t=T*i/24,r=outline(t)-.56;
    solidi.push({x:r*cos(t),z:r*sin(t),r:.56});
  }

  return {
    pietra:finish(pietra),
    bronzo:finish(bronzo),
    acqua:finish(acqua),
    getti,
    luci:finish(luci),
    solidi
  };
}