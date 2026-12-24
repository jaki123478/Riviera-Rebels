// bilico · modello 3D di ChatGPT Astra
// astra
import * as T from "three";

export function bilico(){
  const PI=Math.PI,TAU=2*PI,S=[-1,1];
  const group=names=>Object.fromEntries(names.split(" ").map(k=>[k,{p:[],n:[],u:[]}]));
  const M=group("carrozzeria vetro nero cromo grigio luci interno");
  const R=group("telo grigio nero luci"),W=group("ruota");
  const V=(x,y,z)=>new T.Vector3(x,y,z);
  function tri(g,a,b,c,na,nb,nc,uv){
    const n=na||b.clone().sub(a).cross(c.clone().sub(a)).normalize();
    for(const [i,p] of [a,b,c].entries()){
      g.p.push(p.x,p.y,p.z);
      const q=[n,nb||n,nc||n][i];
      g.n.push(q.x,q.y,q.z);
      if(uv)g.u.push(...uv[i]);
      else{
        const x=Math.abs(n.x),y=Math.abs(n.y),z=Math.abs(n.z);
        g.u.push(x>y&&x>z?p.z:p.x,y>x&&y>z?p.z:p.y);
      }
    }
  }
  function quad(g,a,b,c,d,ns){
    tri(g,a,b,c,ns?.[0],ns?.[1],ns?.[2]);
    tri(g,a,c,d,ns?.[0],ns?.[2],ns?.[3]);
  }
  function box(g,x,y,z,w,h,d){
    const p=[];
    for(let i=0;i<8;i++)p.push(V(x+(i&1?1:-1)*w/2,y+(i&2?1:-1)*h/2,z+(i&4?1:-1)*d/2));
    for(const f of [[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[0,1,5,4],[2,6,7,3]])
      quad(g,...f.map(i=>p[i]));
  }
  function rod(g,a,b,r,N=8,caps=true){
    a=V(...a);b=V(...b);
    const t=b.clone().sub(a).normalize(),u=t.clone().cross(Math.abs(t.y)<.9?V(0,1,0):V(1,0,0)).normalize(),v=t.clone().cross(u);
    const normal=i=>u.clone().multiplyScalar(Math.cos(i*TAU/N)).addScaledVector(v,Math.sin(i*TAU/N));
    for(let i=0;i<N;i++){
      const n=normal(i),m=normal(i+1),A=a.clone().addScaledVector(n,r),B=a.clone().addScaledVector(m,r),C=b.clone().addScaledVector(m,r),D=b.clone().addScaledVector(n,r);
      quad(g,A,B,C,D,[n,m,m,n]);
      if(caps){tri(g,a,B,A);tri(g,b,D,C)}
    }
  }
  function pipe(g,points,r,n=8){
    for(let i=1;i<points.length;i++)rod(g,points[i-1],points[i],r,n);
  }
  function loft(g,rows,N=4){
    const rings=rows.map(([y,w,z0,z1,r,x=0])=>{
      const a=[];
      for(let j=0;j<4;j++){
        const sx=j===0||j===3?1:-1,sz=j<2?1:-1;
        for(let i=0;i<=N;i++){
          const t=(j+i/N)*PI/2;
          a.push(V(x+sx*(w/2-r)+r*Math.cos(t),y,(sz>0?z1-r:z0+r)+r*Math.sin(t)));
        }
      }
      return a;
    });
    const L=rings[0].length;
    const normals=rings.map((ring,j)=>ring.map((p,i)=>{
      const tangent=ring[(i+1)%L].clone().sub(ring[(i+L-1)%L]);
      const vertical=rings[Math.min(j+1,rings.length-1)][i].clone().sub(rings[Math.max(0,j-1)][i]);
      return vertical.cross(tangent).normalize();
    }));
    for(let j=1;j<rings.length;j++)for(let i=0;i<L;i++){
      const k=(i+1)%L,a=rings[j-1],b=rings[j],n=normals[j-1],m=normals[j];
      quad(g,a[i],b[i],b[k],a[k],[n[i],m[i],m[k],n[k]]);
    }
    for(const j of [0,rings.length-1]){
      const a=rings[j],c=a.reduce((s,p)=>s.add(p),V(0,0,0)).multiplyScalar(1/L);
      for(let i=0;i<L;i++){
        const k=(i+1)%L;
        if(j===0)tri(g,c,a[i],a[k]);else tri(g,c,a[k],a[i]);
      }
    }
  }
  function round(g,x,y,z,w,h,d,r=.04,n=3){
    r=Math.min(r,w*.45,h*.45,d*.45);
    const a=z-d/2,b=z+d/2,l=y-h/2,t=y+h/2;
    loft(g,[[l,w-r,a+r/2,b-r/2,r/2,x],[l+r*.55,w,a,b,r,x],[t-r*.55,w,a,b,r,x],[t,w-r,a+r/2,b-r/2,r/2,x]],n);
  }
  function panel(g,points,thick){
    const a=points.map(p=>V(...p)),b=a.map(p=>p.clone().add(V(...thick)));
    quad(g,...a);quad(g,b[3],b[2],b[1],b[0]);
    for(let i=0;i<4;i++){const j=(i+1)%4;quad(g,a[i],b[i],b[j],a[j])}
  }
  function arch(g,x,z,width,r0,r1,start,end,N=18){
    const p=(a,r,s)=>V(x+s*width/2,.5+r*Math.cos(a),z+r*Math.sin(a));
    for(let i=0;i<N;i++){
      const a=start+(end-start)*i/N,b=start+(end-start)*(i+1)/N;
      for(const s of S){
        const A=p(a,r1,s),B=p(b,r1,s),C=p(b,r0,s),D=p(a,r0,s);
        if(s>0)quad(g,A,B,C,D);else quad(g,D,C,B,A);
      }
      const n=V(0,Math.cos(a),Math.sin(a)),m=V(0,Math.cos(b),Math.sin(b));
      quad(g,p(a,r1,-1),p(b,r1,-1),p(b,r1,1),p(a,r1,1),[n,m,m,n]);
      quad(g,p(a,r0,1),p(b,r0,1),p(b,r0,-1),p(a,r0,-1));
    }
    for(const a of [start,end]){
      const q=[p(a,r0,-1),p(a,r1,-1),p(a,r1,1),p(a,r0,1)];
      if(a===start)q.reverse();
      quad(g,...q);
    }
  }
  function lathe(g,profile,N=48){
    const p=(i,j)=>{const [x,r]=profile[j],a=i*TAU/N;return V(x,r*Math.cos(a),r*Math.sin(a))};
    const normal=(i,j)=>{
      const a=profile[Math.max(0,j-1)],b=profile[Math.min(profile.length-1,j+1)],t=i*TAU/N;
      return V(a[1]-b[1],(b[0]-a[0])*Math.cos(t),(b[0]-a[0])*Math.sin(t)).normalize();
    };
    for(let j=0;j<profile.length-1;j++)for(let i=0;i<N;i++){
      const a=p(i,j),b=p(i+1,j),c=p(i+1,j+1),d=p(i,j+1);
      quad(g,a,b,c,d,[normal(i,j),normal(i+1,j),normal(i+1,j+1),normal(i,j+1)]);
    }
  }
  const {carrozzeria:C,vetro:G,nero:B,cromo:K,grigio:A,luci:L,interno:I}=M;
  const {telo:F,grigio:H,nero:D,luci:E}=R;
  const assiMotrice=[],assiRimorchio=[];
  const ralla={y:1.16,zMotrice:-1.55,zRimorchio:5.2};

  // Ruota
  const Q=W.ruota;
  lathe(Q,[[-.142,.285],[-.158,.315],[-.163,.39],[-.157,.445],[-.142,.48],[-.12,.496],[-.098,.5],[-.077,.5],[-.073,.491],[-.065,.491],[-.061,.5],[-.022,.5],[-.018,.49],[-.01,.49],[-.006,.5],[.025,.5],[.029,.49],[.037,.49],[.041,.5],[.076,.5],[.08,.491],[.088,.491],[.092,.5],[.113,.498],[.137,.485],[.154,.455],[.163,.395],[.158,.325],[.142,.285]],48);
  lathe(Q,[[-.142,.285],[-.14,.271],[-.12,.263],[-.112,.24],[-.105,.18],[-.103,.1],[-.104,0]],40);
  lathe(Q,[[.104,0],[.104,.105],[.087,.16],[.084,.225],[.105,.253],[.142,.266],[.151,.279],[.142,.285]],40);
  rod(Q,[.094,0,0],[.153,0,0],.103,32);
  rod(Q,[.151,0,0],[.162,0,0],.072,24);
  for(let i=0;i<10;i++){
    const a=i*TAU/10,y=.132*Math.cos(a),z=.132*Math.sin(a);
    rod(Q,[.087,y,z],[.117,y,z],.014,6);
    const b=a+PI/10;
    rod(Q,[.083,.207*Math.cos(b),.207*Math.sin(b)],[.093,.207*Math.cos(b),.207*Math.sin(b)],.028,10);
  }

  // Telaio motrice
  for(const s of S){
    assiMotrice.push({x:s*1.065,z:1.65,gemella:false},{x:s*1.075,z:-1.65,gemella:true});
    box(B,s*.425,.775,-.04,.105,.27,5.62);
    box(A,s*.425,.914,-.25,.14,.026,5.18);
    for(const z of [-2.46,-1.65,-.84,.25,1.65,2.38])box(B,s*.46,.68,z,.14,.22,.115);
    arch(B,s*.955,-1.65,.59,.535,.59,-1.56,1.56,22);
    arch(A,s*.955,-1.65,.60,.59,.608,-1.3,1.3,18);
    box(B,s*.962,.355,-2.235,.58,.35,.035);
    for(const z of [-2.08,-1.22])rod(A,[s*.43,.86,z],[s*1.19,.86,z],.032);
    for(const z of [-1.92,-1.38])rod(B,[s*.55,.53,z],[s*.55,.83,z],.115,12);
    box(A,s*.83,.655,-.34,.66,.55,1.23);
    round(A,s*.86,.66,-.34,.65,.56,1.24,.105,4);
    for(const z of [-.79,.075]){
      box(B,s*1.19,.655,z,.025,.46,.045);
      box(B,s*.86,.945,z,.65,.025,.045);
      box(B,s*.86,.369,z,.65,.024,.045);
    }
    rod(K,[s*1.08,.915,.13],[s*1.08,.99,.13],.068,12);
    box(B,s*.86,.49,-2.58,.48,.28,.52);
    box(A,s*.86,.64,-2.58,.5,.035,.54);
    box(L,s*.92,.525,-2.858,.38,.13,.045);
    box(B,s*.92,.44,-2.859,.4,.032,.05);
    box(B,s*.78,.54,1.65,.19,.15,1.21);
    rod(A,[s*.53,.51,1.65],[s*.66,.9,1.41],.045);
  }
  for(const z of [-2.78,-2.18,-1.1,-.28,.6,1.65,2.49])box(B,0,.785,z,.88,.18,.1);
  for(const z of [-1.65,1.65])rod(B,[-1.09,.5,z],[1.09,.5,z],.095,12);
  rod(B,[0,.555,-1.65],[0,.66,1.27],.058,10);
  rod(B,[0,.5,-1.8],[0,.5,-1.49],.19,16);
  box(A,0,.96,-1.55,.91,.08,1.04);
  for(const s of S){
    box(B,s*.28,1.035,-1.55,.16,.13,.67);
    rod(A,[s*.15,1.065,-1.55],[s*.4,1.065,-1.55],.065,10);
  }
  rod(B,[0,1.08,-1.49],[0,1.155,-1.49],.435,32);
  for(const s of S)panel(B,[[s*.12,1.155,-1.57],[s*.39,1.155,-1.57],[s*.36,1.155,-2.02],[s*.235,1.155,-2.04]],[0,-.065,0]);
  box(A,0,.998,-.56,.86,.06,.65);
  for(let i=0;i<8;i++)box(B,0,1.032,-.83+i*.077,.79,.008,.015);

  // Cabina
  loft(C,[[1.015,2.31,.43,2.84,.13],[1.09,2.46,.38,2.935,.16],[1.39,2.49,.37,2.97,.17],[1.78,2.49,.37,2.97,.17],[2.13,2.48,.38,2.95,.16],[2.87,2.43,.41,2.785,.16],[3.025,2.425,.42,2.74,.17],[3.115,2.39,.45,2.70,.19]],6);
  loft(C,[[3.06,2.38,.46,2.7,.18],[3.17,2.41,.4,2.68,.19],[3.43,2.39,.24,2.48,.21],[3.59,2.34,.16,2.25,.23],[3.675,2.25,.15,2.03,.24],[3.7,2.1,.19,1.9,.26]],6);
  round(C,0,.625,2.682,2.49,.66,.636,.105,4);
  round(B,0,.335,2.665,2.43,.115,.59,.045);
  round(C,0,1.005,2.748,2.475,.22,.425,.065);
  round(B,0,1.395,2.956,1.91,.735,.074,.035);
  for(let i=0;i<8;i++){
    const y=1.095+i*.085;
    box(A,0,y,2.999,1.77,.021,.022);
    box(B,0,y+.024,3.001,1.76,.022,.018);
  }
  for(const x of [-.78,-.52,-.26,0,.26,.52,.78])box(B,x,1.4,2.997,.018,.65,.015);
  box(K,0,1.776,2.986,1.99,.034,.027);
  box(C,0,1.879,2.956,2.12,.16,.04);
  round(B,0,.665,2.994,1.45,.31,.033,.015,2);
  for(let i=0;i<4;i++)box(A,0,.56+i*.07,3.012,1.37,.018,.014);
  box(B,0,.413,2.992,1.69,.105,.04);
  box(A,0,.425,3.016,.53,.105,.014);
  panel(B,[[-1.137,2.015,2.974],[1.137,2.015,2.974],[1.096,2.941,2.771],[-1.096,2.941,2.771]],[0,0,-.035]);
  panel(G,[[-1.084,2.066,2.973],[1.084,2.066,2.973],[1.048,2.888,2.793],[-1.048,2.888,2.793]],[0,0,-.018]);
  box(B,0,1.996,2.972,2.15,.048,.045);
  for(const s of S){
    pipe(B,[[s*.78,2.006,3.001],[s*.57,2.17,2.982],[s*.32,2.236,2.966]],.013,6);
    rod(B,[s*.08,2.199,2.979],[s*.79,2.278,2.962],.014,6);
    round(B,s*.973,.69,2.969,.444,.344,.078,.035);
    round(L,s*.973,.729,3.006,.377,.183,.035,.016);
    box(K,s*.973,.628,3.015,.377,.021,.019);
    box(L,s*1.085,.565,3.003,.146,.069,.032);
    box(L,s*.87,.565,3.003,.18,.069,.032);
    box(B,s*1.105,1.392,2.934,.102,.557,.045);
    for(let j=0;j<5;j++)box(A,s*1.106,1.175+j*.103,2.96,.086,.018,.022);
    round(C,s*1.066,.79,2.277,.344,.56,.365,.055);
    arch(C,s*1.066,1.65,.369,.53,.637,-1.52,1.52,24);
    arch(B,s*1.068,1.65,.373,.523,.547,-1.52,1.52,22);
    round(C,s*1.055,.79,.741,.363,.55,.666,.06);
    box(B,s*1.196,.653,.745,.125,.51,.562);
    for(let j=0;j<3;j++){
      const y=.43+j*.205;
      box(A,s*1.185,y,.744,.212,.041,.526);
      for(let k=0;k<5;k++)box(B,s*1.225,y+.023,.535+k*.104,.122,.009,.023);
    }
    const side=(g,x,pts,t=.016)=>{
      const p=pts.map(([y,z])=>[s*x,y,z]);
      if(s<0)p.reverse();
      panel(g,p,[-s*t,0,0]);
    };
    side(B,1.248,[[1.985,1.11],[1.985,2.735],[2.91,2.57],[2.91,1.11]]);
    side(G,1.259,[[2.04,1.171],[2.04,2.669],[2.852,2.524],[2.852,1.171]]);
    box(B,s*1.264,2.445,1.472,.018,.845,.037);
    box(B,s*1.248,1.57,1.075,.012,.931,.016);
    box(B,s*1.248,1.565,2.748,.014,.85,.017);
    box(B,s*1.249,1.114,1.912,.014,.018,1.69);
    box(B,s*1.248,1.952,1.901,.018,.024,1.681);
    round(B,s*1.251,1.801,1.26,.04,.113,.256,.018,2);
    box(K,s*1.275,1.817,1.26,.019,.027,.175);
    box(L,s*1.246,1.259,2.582,.032,.069,.172);
    box(B,s*1.23,2.385,.766,.028,.581,.401);
    box(G,s*1.247,2.39,.768,.012,.509,.337);
    pipe(B,[[s*1.19,2.829,2.525],[s*1.405,2.85,2.63],[s*1.468,2.773,2.655],[s*1.468,2.18,2.655],[s*1.236,2.112,2.561]],.029,8);
    round(B,s*1.468,2.589,2.633,.239,.414,.149,.055);
    round(G,s*1.468,2.589,2.554,.195,.357,.021,.009,2);
    round(B,s*1.468,2.279,2.634,.237,.181,.143,.044);
    box(G,s*1.468,2.279,2.559,.19,.135,.014);
    box(B,s*1.191,3.102,1.49,.045,.055,2.032);
    box(L,s*.98,3.13,2.663,.202,.065,.044);
    side(C,1.192,[[1.106,-.035],[1.106,.446],[3.46,.466],[3.531,.067]],.075);
    box(B,s*1.158,2.076,.387,.058,1.936,.069);
    box(A,s*.752,1.58,.359,.072,1.06,.105);
    round(I,s*.613,1.676,1.614,.607,.195,.663,.081);
    round(I,s*.613,2.051,1.316,.585,.787,.154,.064);
    round(I,s*.613,2.474,1.316,.335,.203,.144,.045);
    box(I,s*.613,1.395,1.614,.389,.39,.395);
  }
  round(I,0,1.956,2.524,2.172,.237,.511,.075);
  rod(I,[.585,1.9,2.463],[.585,2.109,2.177],.037,10);
  for(let i=0;i<16;i++){
    const p=a=>[.585+.196*Math.cos(a),2.109+.144*Math.sin(a),2.177+.133*Math.sin(a)];
    rod(I,p(i*TAU/16),p((i+1)*TAU/16),.017,6,false);
  }
  box(B,0,3.076,2.741,2.166,.074,.134);
  for(const x of [-.7,0,.7])box(L,x,3.127,2.694,.109,.045,.042);
  rod(A,[-.82,1.025,.205],[-.82,2.936,.205],.075,12);
  rod(K,[-.82,2.93,.205],[-.82,3.142,.205],.063,12);
  for(const x of [-.22,0,.22])pipe(B,[[x,1.599,.349],[x,1.592,.076],[x,1.089,-.087],[x,1.061,-.399]],.022,6);

  // Semirimorchio
  box(H,0,1.235,0,2.55,.15,13.6);
  box(D,0,1.152,5.2,1.025,.016,1.13);
  rod(D,[0,1.035,5.2],[0,1.155,5.2],.043,12);
  for(const s of S){
    box(H,s*.481,.978,-1.19,.103,.362,10.965);
    box(H,s*.481,.796,-1.19,.154,.032,10.965);
    box(H,s*.481,1.123,4.997,.112,.078,3.432);
    box(H,s*1.248,1.217,0,.054,.178,13.598);
    box(D,s*1.269,1.303,0,.014,.028,13.514);
  }
  for(let i=0;i<19;i++)box(H,0,1.123,-6.54+i*.721,2.43,.078,.069);
  box(H,0,3.932,0,2.55,.093,13.6);
  box(F,0,3.986,0,2.485,.028,13.498);
  box(H,0,2.6,6.759,2.54,2.628,.082);
  for(let i=0;i<13;i++)box(H,0,1.419+i*.194,6.806,2.413,.027,.016);
  for(const s of S){
    box(H,s*1.221,2.597,6.733,.105,2.69,.134);
    box(H,s*1.222,2.592,-6.731,.106,2.692,.137);
    box(H,s*1.247,3.871,0,.056,.104,13.56);
    box(D,s*1.246,3.803,0,.041,.033,13.452);
    const rows=[1.323,1.356,1.415,1.55,2.12,2.92,3.555,3.747,3.821];
    const cols=108;
    const curtain=(i,j)=>{
      const z=-6.66+13.32*i/cols,y=rows[j],t=(y-1.323)/2.498;
      const a=i*TAU/6;
      const bulge=.017*Math.sin(PI*t)+.009*Math.sin(a+.27*Math.sin(i*.873))+.004*Math.sin(2*a+.33)+.008*Math.cos(a)*Math.pow(1-t,4);
      return V(s*(1.231+bulge),y+.008*Math.sin(a*.5)*Math.pow(1-t,5),z);
    };
    const grid=rows.map((_,j)=>Array.from({length:cols+1},(_,i)=>curtain(i,j)));
    const ns=grid.map((row,j)=>row.map((p,i)=>{
      const dz=row[Math.min(cols,i+1)].clone().sub(row[Math.max(0,i-1)]);
      const dy=grid[Math.min(rows.length-1,j+1)][i].clone().sub(grid[Math.max(0,j-1)][i]);
      return dy.cross(dz).normalize().multiplyScalar(s);
    }));
    for(let j=0;j<rows.length-1;j++)for(let i=0;i<cols;i++){
      const p=[grid[j][i],grid[j+1][i],grid[j+1][i+1],grid[j][i+1]];
      const n=[ns[j][i],ns[j+1][i],ns[j+1][i+1],ns[j][i+1]];
      if(s<0){p.reverse();n.reverse()}
      quad(F,...p,n);
    }
    box(F,s*1.218,2.568,0,.015,2.492,13.335);
    for(let i=0;i<19;i++){
      const z=-6.48+i*.72;
      box(D,s*1.259,1.436,z,.021,.255,.047);
      box(H,s*1.273,1.361,z,.027,.117,.077);
      box(D,s*1.289,1.36,z,.009,.072,.045);
      box(H,s*1.298,1.352,z,.012,.022,.063);
      box(H,s*1.273,1.258,z,.026,.097,.034);
      box(F,s*1.251,2.669,z,.015,2.221,.023);
    }
    for(let i=0;i<8;i++){
      const z=-6.31+i*1.804;
      box(D,s*1.279,1.205,z,.027,.093,.198);
      box(E,s*1.296,1.205,z,.015,.059,.148);
    }
    for(const z of [-6.62,6.62]){
      box(E,s*1.277,3.884,z,.028,.061,.123);
      box(E,s*1.281,1.208,z,.028,.079,.12);
    }
  }

  // Assali e protezioni
  for(const z of [-5.32,-4.01,-2.7]){
    rod(D,[-1.084,.5,z],[1.084,.5,z],.092,12);
    for(const s of S){
      assiRimorchio.push({x:s*1.073,z});
      box(D,s*.644,.62,z+.127,.152,.135,.712);
      rod(D,[s*.662,.62,z-.227],[s*.662,.93,z-.227],.121,12);
      rod(H,[s*.644,.51,z],[s*.644,.916,z+.342],.036,8);
      arch(D,s*1.065,z,.396,.533,.571,-1.27,1.27,16);
      for(const a of [-1,1])rod(H,[s*.505,1.001,z+a*.391],[s*1.165,.907,z+a*.389],.023,6);
    }
  }
  for(const s of S){
    box(D,s*1.062,.381,-5.899,.411,.421,.036);
    box(H,s*1.06,.609,-5.891,.431,.046,.054);
    for(const z of [-1.805,-.175,1.455,2.817]){
      box(H,s*1.079,.801,z,.074,.68,.069);
      box(H,s*.795,1.081,z,.62,.066,.071);
      rod(H,[s*.541,.933,z],[s*1.064,.565,z],.024,6);
    }
    for(const y of [.512,.784]){
      box(H,s*1.146,y,.493,.091,.124,4.944);
      box(D,s*1.195,y-.038,.493,.008,.013,4.863);
    }
    box(H,s*.786,.889,3.379,.173,.562,.182);
    box(D,s*.786,.553,3.379,.13,.302,.138);
    box(H,s*.786,.393,3.379,.295,.052,.286);
    rod(H,[s*.785,.616,3.379],[s*.48,1.096,2.779],.031,8);
    rod(H,[s*.785,.616,3.379],[s*.48,1.096,3.979],.031,8);
    box(D,s*.798,1.089,3.379,.249,.119,.322);
    box(H,s*.90,.918,3.379,.084,.144,.174);
    box(D,s*.832,.813,-6.291,.609,.45,.523);
    box(H,s*.832,.821,-6.564,.584,.414,.033);
    box(D,s*.832,.821,-6.588,.512,.329,.022);
    box(H,s*.832,.821,-6.603,.469,.29,.017);
    box(D,s*.832,.85,-6.618,.121,.043,.023);
  }
  rod(H,[-.944,.918,3.379],[.944,.918,3.379],.027,8);
  pipe(H,[[.938,.918,3.379],[1.025,.918,3.379],[1.025,.774,3.379],[1.154,.774,3.379]],.017,6);
  box(D,0,.826,.581,.77,.537,1.055);
  box(H,0,.547,.581,.81,.039,1.092);
  box(H,0,.407,-6.637,2.397,.151,.142);
  for(const s of S){
    box(H,s*.527,.728,-6.55,.109,.616,.127);
    box(E,s*.967,.407,-6.714,.361,.076,.018);
  }

  // Porte posteriori
  box(D,0,2.578,-6.744,2.441,2.592,.082);
  for(const s of S){
    box(H,s*.598,2.578,-6.794,1.166,2.518,.045);
    box(D,s*.592,2.578,-6.821,1.112,2.453,.017);
    box(H,s*.592,2.578,-6.835,1.067,2.415,.019);
    for(const y of [1.525,2.175,2.887,3.593]){
      box(H,s*1.158,y,-6.857,.197,.082,.043);
      rod(H,[s*1.231,y-.078,-6.881],[s*1.231,y+.078,-6.881],.029,8);
      for(const x of [1.088,1.157])rod(D,[s*x,y,-6.877],[s*x,y,-6.893],.011,6);
    }
    for(const x of [.207,.933]){
      rod(H,[s*x,1.346,-6.895],[s*x,3.81,-6.895],.026,10);
      for(const y of [1.395,1.963,2.857,3.755]){
        box(D,s*x,y,-6.865,.109,.079,.043);
        box(H,s*x,y,-6.903,.084,.048,.039);
      }
      box(D,s*x,1.766,-6.898,.123,.164,.058);
      box(H,s*(x+.088),1.789,-6.944,.238,.043,.039);
      box(D,s*(x+.174),1.789,-6.968,.081,.033,.015);
    }
    box(E,s*.631,1.385,-6.864,.928,.053,.024);
    box(E,s*1.118,2.586,-6.867,.043,2.267,.019);
    box(E,s*.631,3.776,-6.864,.928,.043,.024);
    box(D,s*.914,1.078,-6.752,.613,.203,.133);
    for(let j=0;j<3;j++)box(E,s*(.725+j*.189),1.079,-6.826,.164,.134,.025);
    box(E,s*1.181,3.902,-6.808,.13,.074,.04);
  }
  box(H,0,1.073,-6.755,.698,.215,.105);
  box(D,0,1.079,-6.816,.552,.14,.022);

  function finish(g){
    const geometry=new T.BufferGeometry();
    geometry.setAttribute("position",new T.Float32BufferAttribute(g.p,3));
    geometry.setAttribute("normal",new T.Float32BufferAttribute(g.n,3));
    geometry.setAttribute("uv",new T.Float32BufferAttribute(g.u,2));
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    return geometry;
  }
  const merge=g=>Object.fromEntries(Object.entries(g).map(([k,v])=>[k,finish(v)]));
  const motrice=merge(M),rimorchio=merge(R),ruota=finish(Q);
  const triangles=[...Object.values(motrice),...Object.values(rimorchio),ruota].reduce((n,g)=>n+g.attributes.position.count/3,0);
  ruota.userData.totalTriangles=triangles;
  return {motrice,rimorchio,ruota,assiMotrice,assiRimorchio,ralla};
}