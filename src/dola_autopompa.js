// autopompa · modello 3D di ChatGPT Astra
// astra
import * as T from "three";

export function autopompa(){
  const groups={},pi=Math.PI,tau=2*pi;
  let target=groups;
  const V=(x,y,z)=>new T.Vector3(x,y,z);
  function put(k,g,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    if(g.index)g=g.toNonIndexed();
    const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;
    for(let i=0;i<p.count;i++){
      const a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i)),c=Math.abs(n.getZ(i));
      u.setXY(i,a>b&&a>c?p.getZ(i):p.getX(i),b>a&&b>c?p.getZ(i):p.getY(i));
    }
    g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);
    (target[k]??=[]).push(g);
  }
  function box(k,x,y,z,w,h,d,r=0,rx=0,ry=0,rz=0){
    if(!r)return put(k,new T.BoxGeometry(w,h,d),x,y,z,rx,ry,rz);
    r=Math.min(r,w*.49,h*.49,d*.49);
    const s=new T.Shape(),a=w/2-r,b=h/2-r;
    s.moveTo(-a,-h/2);s.lineTo(a,-h/2);
    s.quadraticCurveTo(w/2,-h/2,w/2,-b);s.lineTo(w/2,b);
    s.quadraticCurveTo(w/2,h/2,a,h/2);s.lineTo(-a,h/2);
    s.quadraticCurveTo(-w/2,h/2,-w/2,b);s.lineTo(-w/2,-b);
    s.quadraticCurveTo(-w/2,-h/2,-a,-h/2);
    const e=Math.min(r*.32,d*.23);
    const g=new T.ExtrudeGeometry(s,{depth:d-2*e,bevelEnabled:true,bevelSegments:1,bevelThickness:e,bevelSize:e,curveSegments:2,steps:1});
    g.translate(0,0,-d/2+e);
    put(k,g,x,y,z,rx,ry,rz);
  }
  function rod(k,a,b,r,N=10,r2=r){
    const A=V(...a),B=V(...b),v=B.clone().sub(A),m=A.clone().lerp(B,.5);
    const g=new T.CylinderGeometry(r2,r,v.length(),N);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()));
    put(k,g,m.x,m.y,m.z);
  }
  function cyl(k,x,y,z,r,l,axis="x",N=16){
    const a=[x,y,z],b=[x,y,z],i="xyz".indexOf(axis);
    a[i]-=l/2;b[i]+=l/2;rod(k,a,b,r,N);
  }
  function ring(k,x,y,z,r,t,axis="x",N=24,S=6){
    put(k,new T.TorusGeometry(r,t,S,N),x,y,z,axis==="y"?pi/2:0,axis==="x"?pi/2:0);
  }
  function pipe(k,pts,r,N=6){
    for(let i=1;i<pts.length;i++)rod(k,pts[i-1],pts[i],r,N);
  }
  function merge(list){
    const g=new T.BufferGeometry();
    for(const key of ["position","normal","uv"]){
      const size=key==="uv"?2:3;
      const a=new Float32Array(list.reduce((s,e)=>s+e.attributes[key].array.length,0));
      let i=0;
      for(const e of list){a.set(e.attributes[key].array,i);i+=e.attributes[key].array.length;}
      g.setAttribute(key,new T.BufferAttribute(a,size));
    }
    return g;
  }
  const R="rosso",W="bianco",G="vetro",K="nero",C="cromo",A="alluminio",I="interno",B="blu",L="luci";
  const sides=[-1,1],assi=[];
  // Chassis and suspension
  for(const s of sides){
    box(K,s*.49,.69,-.08,.16,.29,7.48);
    for(const z of [2.54,-2.36]){
      assi.push({x:s*(z>0?1.035:1.04),z,gemella:z<0});
      box(K,s*.72,.52,z,.12,.105,1.42);
      box(K,s*.72,.57,z,.135,.06,1.08);
      rod(K,[s*.7,.42,z-.26],[s*.54,.89,z+.25],.055,8);
    }
  }
  for(const z of [2.54,-2.36]){
    cyl(K,0,.5,z,.115,2.1,"x",12);
    cyl(K,0,.5,z,.215,.44,"x",12);
  }
  box(K,0,.91,-.12,2.24,.22,7.5);
  box(K,0,.58,-.32,1.47,.45,1.82,.05);
  box(R,0,1.094,-1.62,2.47,.17,4.76,.035);
  // Crew cab
  box(R,0,1.48,2.345,2.43,.86,3.33,.115);
  box(R,0,2.085,2.3,2.39,.42,3.32,.075);
  box(I,0,2.425,2.28,2.235,.84,3.12,.08);
  box(R,0,2.93,2.31,2.43,.19,3.32,.08);
  box(R,0,2.48,.718,2.4,.91,.145,.045);
  box(K,0,2.465,3.945,2.295,.855,.075,.035,-.095);
  box(G,0,2.47,3.985,2.205,.774,.042,.019,-.095);
  box(K,0,2.47,4.009,.033,.78,.024,0,-.095);
  box(I,0,2.085,3.72,2.14,.135,.44,.035);
  for(const s of sides){
    box(R,s*1.155,2.46,3.88,.105,.89,.16,.035,-.095);
    box(R,s*1.15,2.45,.84,.105,.93,.2,.025);
    box(R,s*1.161,2.46,2.315,.105,.91,.155,.025);
    for(const [z,d] of [[1.565,1.32],[3.102,1.37]]){
      box(K,s*1.198,2.45,z,d,.79,.047,.021,0,pi/2);
      box(G,s*1.224,2.458,z,d-.085,.705,.025,.011,0,pi/2);
      box(K,s*1.237,2.45,z-.33,.021,.704,.034);
      box(K,s*1.217,1.592,z,.015,.862,d+.015);
      box(R,s*1.228,1.593,z,.018,.836,d-.012);
      box(W,s*1.24,1.732,z,.018,.145,d-.014);
      box(K,s*1.243,1.935,z-d*.33,.018,.098,.25);
      box(C,s*1.256,1.948,z-d*.33,.025,.028,.176);
      for(const y of [1.32,1.89])box(R,s*1.247,y,z+d*.485,.026,.092,.047);
    }
    box(R,s*1.154,1.011,1.263,.187,.275,1.04,.024);
    for(const [y,z,d] of [[.592,1.29,.98],[.825,1.3,1.04],[.626,3.56,.7],[.851,3.56,.74]]){
      box(K,s*1.077,y,z,.32,.115,d);
      box(A,s*1.102,y+.065,z,.29,.032,d);
      for(let j=-2;j<=2;j++)box(K,s*1.16,y+.083,z+j*d*.16,.135,.009,.023);
    }
    box(R,s*1.125,1.052,3.63,.24,.31,.74,.035);
    pipe(K,[[s*1.17,2.77,3.71],[s*1.29,2.78,3.78],[s*1.345,2.69,3.8],[s*1.345,2.19,3.8],[s*1.19,2.13,3.7]],.022,8);
    box(K,s*1.343,2.482,3.792,.155,.357,.113,.044,0,s*.14);
    box(C,s*1.343,2.49,3.732,.124,.31,.022,.01,0,s*.14);
    box(K,s*1.343,2.214,3.792,.151,.137,.106,.028);
    box(C,s*1.343,2.219,3.734,.125,.103,.015);
    rod(K,[s*.87,2.095,4.042],[s*.32,2.28,4.033],.014,6);
    rod(K,[s*.68,2.207,4.04],[s*.09,2.273,4.036],.02,6);
  }
  // Front fascia
  box(R,0,1.568,3.997,2.354,.858,.124,.055);
  box(W,0,.912,3.922,2.455,.388,.346,.065);
  box(K,0,.736,3.948,2.21,.105,.255,.03);
  box(K,0,1.461,4.064,1.395,.625,.045,.02);
  for(let i=0;i<7;i++)box(A,0,1.211+i*.082,4.091,1.308,.028,.016);
  box(W,0,1.864,4.064,2.295,.111,.038);
  box(K,0,.938,4.099,.875,.137,.022);
  for(const s of sides){
    box(K,s*.934,1.389,4.055,.399,.399,.067,.03);
    box(L,s*.934,1.437,4.094,.343,.215,.022,.01);
    box(L,s*.934,1.252,4.094,.333,.086,.02);
    box(K,s*.932,.925,4.095,.34,.155,.024);
    box(L,s*.932,.925,4.11,.272,.106,.017);
    box(B,s*.515,1.661,4.102,.196,.075,.021);
    box(C,s*.696,.762,4.069,.098,.086,.05);
    box(K,s*.755,3.053,3.185,.186,.078,.297);
  }
  box(K,0,3.094,3.185,2.092,.075,.317,.032);
  box(W,0,3.146,3.185,.868,.099,.302,.038);
  for(const s of sides){
    box(B,s*.742,3.146,3.185,.61,.112,.31,.047);
    for(let j=0;j<4;j++)box(C,s*(.485+j*.154),3.147,3.344,.013,.087,.009);
  }
  // Equipment body and roller shutters
  box(R,0,1.989,-1.664,2.422,1.755,4.629,.061);
  box(A,0,2.881,-1.664,2.415,.077,4.63,.025);
  for(const s of sides){
    box(R,s*1.219,2.812,-1.655,.055,.139,4.64);
    box(W,s*1.228,1.157,-1.65,.043,.115,4.63);
    for(const [z,d] of [[-.157,1.43],[-1.668,1.442],[-3.191,1.444]]){
      box(K,s*1.22,1.983,z,.032,1.525,d);
      box(A,s*1.238,1.983,z,.024,1.447,d-.087);
      for(let i=0;i<19;i++)box(K,s*1.253,1.305+i*.0755,z,.006,.007,d-.105);
      for(const q of sides){
        box(C,s*1.249,1.985,z+q*(d/2-.022),.025,1.515,.037);
        box(K,s*1.267,1.354,z+q*.196,.038,.071,.047);
      }
      box(K,s*1.254,1.269,z,.024,.051,d-.081);
      cyl(C,s*1.287,1.358,z,.019,.423,"z",8);
      box(W,s*1.257,1.723,z,.009,.106,d-.093);
    }
    for(const z of [.608,-.915,-2.425,-3.958])box(R,s*1.227,1.972,z,.057,1.655,.075);
    for(const [z,d] of [[-.493,2.163],[-3.501,.803]]){
      box(R,s*1.082,.785,z,.322,.52,d,.034);
      box(K,s*1.246,.796,z,.016,.421,d-.09);
      box(R,s*1.257,.796,z,.013,.393,d-.117);
      box(A,s*1.272,.914,z,.034,.045,.201);
      box(A,s*1.151,.509,z,.236,.055,d);
    }
    for(const z of [.444,-1.351,-3.813])box(L,s*1.27,.654,z,.029,.065,.132);
    box(B,s*1.175,2.897,-3.796,.135,.145,.27,.04);
    box(L,s*1.25,2.808,-1.675,.029,.057,1.37);
  }
  // Wheel arches
  for(const s of sides)for(const z of [2.54,-2.36]){
    const x=s*1.192;
    for(let j=0;j<14;j++){
      const a=j*pi/14,b=(j+1)*pi/14,m=(a+b)/2;
      box(K,x,.5+.607*Math.sin(m),z+.607*Math.cos(m),.176,.092,.152,0,pi/2-m);
      box(R,s*1.222,.5+.667*Math.sin(m),z+.667*Math.cos(m),.101,.075,.166,0,pi/2-m);
    }
    box(K,s*1.111,.385,z-.635,.277,.371,.045);
  }
  // Rear pump station
  box(K,0,1.866,-3.997,2.167,1.761,.068,.025);
  box(A,0,1.814,-4.034,1.964,1.574,.041);
  box(K,0,2.272,-4.062,1.783,.433,.026);
  for(let i=-2;i<=2;i++){
    const x=i*.337,r=i===0?.146:.111;
    cyl(C,x,2.293,-4.082,r,.043,"z",20);
    cyl(W,x,2.293,-4.108,r*.831,.016,"z",20);
    rod(K,[x,2.293,-4.119],[x+.059*Math.sin(i+1),2.293+.068*Math.cos(i+1),-4.119],.007,5);
    cyl(K,x,2.293,-4.124,.013,.011,"z",8);
    for(let j=-2;j<=2;j++){
      const a=j*.59;
      rod(K,[x+r*.62*Math.sin(a),2.293+r*.62*Math.cos(a),-4.119],[x+r*.77*Math.sin(a),2.293+r*.77*Math.cos(a),-4.119],.004,4);
    }
  }
  for(const s of sides){
    for(const x0 of [.229,.679]){
      const x=s*x0;
      cyl(K,x,1.396,-4.062,.162,.065,"z",16);
      cyl(C,x,1.396,-4.119,.133,.071,"z",16);
      cyl(K,x,1.396,-4.16,.101,.023,"z",16);
      for(const q of sides)box(C,x+q*.133,1.396,-4.127,.053,.065,.067);
      cyl(C,x,1.825,-4.074,.042,.091,"z",10);
      ring(R,x,1.825,-4.132,.119,.016,"z",16,5);
      for(let j=0;j<3;j++){
        const a=tau*j/3;
        rod(R,[x,1.825,-4.132],[x+.119*Math.cos(a),1.825+.119*Math.sin(a),-4.132],.012,5);
      }
    }
    box(R,s*1.136,1.817,-4.001,.188,1.779,.123,.032);
    for(let i=0;i<3;i++)box(i===1?W:L,s*1.136,1.141+i*.144,-4.07,.145,.117,.034,.015);
    box(B,s*1.137,2.535,-4.073,.139,.174,.035);
    pipe(C,[[s*1.021,1.671,-4.036],[s*1.021,1.671,-4.119],[s*1.021,2.423,-4.119],[s*1.021,2.423,-4.036]],.018,8);
  }
  box(W,0,.829,-3.988,2.439,.219,.217,.039);
  box(A,0,.705,-4.042,2.267,.057,.301);
  box(K,0,.843,-4.101,.719,.128,.018);
  // Roof rails, hose reels and monitor
  for(const s of sides){
    for(const z of [-3.807,-2.416,-1.018,.432])cyl(A,s*1.129,3.004,z,.019,.193,"y",8);
    cyl(A,s*1.129,3.099,-1.694,.022,4.285,"z",8);
    box(A,s*.808,2.952,-3.181,.463,.072,1.201);
    for(const q of sides){
      box(K,s*.808+q*.183,3.015,-3.387,.046,.202,.322);
      cyl(R,s*.808+q*.177,3.062,-3.387,.137,.025,"x",18);
    }
    cyl(K,s*.808,3.062,-3.387,.112,.333,"x",18);
    for(let j=-3;j<=3;j++)ring(R,s*.808+j*.044,3.062,-3.387,.104,.019,"x",16,5);
    cyl(C,s*.808,3.062,-3.387,.037,.427,"x",10);
  }
  cyl(K,.638,2.956,.044,.177,.081,"y",16);
  cyl(R,.638,3.028,.044,.092,.113,"y",14);
  rod(R,[.638,3.067,.044],[.638,3.115,.186],.071,12);
  rod(C,[.638,3.115,.186],[.638,3.123,.429],.066,12,.047);
  cyl(K,.638,3.123,.448,.063,.071,"z",12);
  pipe(C,[[.638,3.075,.061],[.638,3.115,-.143],[.638,3.069,-.261]],.017,7);
  // Ladder cradle and local ladder
  const perno=[-.36,3.025,-3.831];
  for(const z of [-3.831,-1.891,.297]){
    box(K,-.36,2.963,z,.718,.093,.092);
    for(const s of sides)box(A,-.36+s*.327,3.025,z,.041,.161,.096);
  }
  const ladder={};target=ladder;
  for(const s of sides){
    box(A,s*.264,0,2.073,.048,.095,4.246);
    box(A,s*.214,.084,2.103,.042,.071,3.972);
  }
  for(let i=0;i<15;i++)cyl(A,0,0,.092+i*.283,.019,.528,"x",8);
  for(let i=0;i<14;i++)cyl(A,0,.084,.221+i*.283,.017,.427,"x",8);
  cyl(A,0,0,0,.032,.682,"x",12);
  // Wheel, outward face along positive X
  const wheel={};target=wheel;
  function lathe(profile,N){
    const g=new T.LatheGeometry(profile.map(([r,x])=>new T.Vector2(r,x)),N);
    put("wheel",g,0,0,0,0,0,-pi/2);
  }
  lathe([[.279,-.148],[.367,-.153],[.434,-.145],[.475,-.119],[.496,-.086],[.5,-.05],[.5,.05],[.496,.086],[.475,.119],[.434,.145],[.367,.153],[.279,.148],[.279,-.148]],36);
  lathe([[.279,.14],[.302,.152],[.311,.132],[.309,-.137],[.294,-.153],[.258,-.145],[.244,-.1],[.242,.069],[.204,.094],[.128,.104],[.108,.136],[0,.136],[0,-.142],[.279,-.142],[.279,.14]],32);
  for(const x of [-.068,0,.068])ring("wheel",x,0,0,.496,.005,"x",32,4);
  for(let i=0;i<10;i++){
    const a=tau*i/10;
    cyl("wheel",.14,.157*Math.cos(a),.157*Math.sin(a),.019,.043,"x",6);
    cyl("wheel",.108,.221*Math.cos(a+.314),.221*Math.sin(a+.314),.025,.016,"x",8);
  }
  cyl("wheel",.148,0,0,.106,.054,"x",20);
  ring("wheel",.153,0,0,.288,.012,"x",32,5);
  const out={};
  for(const k of [R,W,G,K,C,A,I,B,L])out[k]=merge(groups[k]||[]);
  out.ruota=merge(wheel.wheel);
  out.assi=assi;
  out.scala={alluminio:merge(ladder[A]),perno};
  const triangles=Object.values(out).reduce((n,g)=>n+(g?.isBufferGeometry?g.attributes.position.count/3:0),0)+out.scala.alluminio.attributes.position.count/3;
  if(triangles>34000)throw new RangeError(`autopompa: ${triangles} triangles`);
  return out;
}