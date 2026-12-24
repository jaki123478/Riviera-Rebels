// funivia · modello 3D di ChatGPT Astra
// astra
import * as T from "three";

const PI=Math.PI,TAU=2*PI,V=T.Vector3;

function kit(names,limit){
  const groups={},up=new V(0,1,0);
  let count=0;
  for(const name of names.split(" "))groups[name]={p:[],n:[],u:[]};

  function add(k,g,x=0,y=0,z=0,q=null){
    if(g.index)g=g.toNonIndexed();
    if(q)g.applyQuaternion(q);
    g.translate(x,y,z);
    const a=groups[k],p=g.attributes.position,n=g.attributes.normal;
    count+=p.count/3;
    for(let i=0;i<p.count;i++){
      const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i);
      const A=n.getX(i),B=n.getY(i),C=n.getZ(i);
      a.p.push(X,Y,Z);
      a.n.push(A,B,C);
      const ax=Math.abs(A),ay=Math.abs(B),az=Math.abs(C);
      if(ay>=ax&&ay>=az)a.u.push(X,Z);
      else if(ax>=az)a.u.push(Z,Y);
      else a.u.push(X,Y);
    }
  }

  function box(k,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    const g=new T.BoxGeometry(w,h,d);
    if(rx||ry||rz)g.rotateX(rx).rotateY(ry).rotateZ(rz);
    add(k,g,x,y,z);
  }

  function rod(k,a,b,r,s=8,r2=r){
    const A=new V(...a),B=new V(...b),v=B.clone().sub(A);
    const l=v.length();
    if(l<1e-6)return;
    const c=A.add(B).multiplyScalar(.5);
    add(k,new T.CylinderGeometry(r2,r,l,s,1,false),c.x,c.y,c.z,
      new T.Quaternion().setFromUnitVectors(up,v.normalize()));
  }

  function beam(k,a,b,w,d=w){
    const A=new V(...a),B=new V(...b),v=B.clone().sub(A);
    const l=v.length();
    if(l<1e-6)return;
    const c=A.add(B).multiplyScalar(.5);
    add(k,new T.BoxGeometry(w,l,d),c.x,c.y,c.z,
      new T.Quaternion().setFromUnitVectors(up,v.normalize()));
  }

  function wheel(k,x,y,z,R,r,axis="y",s=32,t=6){
    const g=new T.TorusGeometry(R,r,t,s);
    if(axis==="y")g.rotateX(PI/2);
    if(axis==="x")g.rotateY(PI/2);
    add(k,g,x,y,z);
  }

  function ring(w,d,r,s){
    const a=[];
    r=Math.min(r,w/2,d/2);
    for(let j=0;j<4;j++){
      const cx=(j===0||j===3?1:-1)*(w/2-r);
      const cz=(j<2?1:-1)*(d/2-r);
      for(let i=0;i<=s;i++){
        const f=(j+i/s)*PI/2;
        a.push([cx+r*Math.cos(f),cz+r*Math.sin(f),Math.cos(f),Math.sin(f)]);
      }
    }
    return a;
  }

  function loft(k,levels,s=5,caps=true,x=0,z=0,salta=-1){
    const rings=levels.map(([y,w,d,r])=>ring(w,d,r,s));
    const a=groups[k],N=rings[0].length;
    const verts=[],norms=[],uvs=[];
    for(let j=0;j<levels.length;j++){
      const R=rings[j],lo=Math.max(0,j-1),hi=Math.min(levels.length-1,j+1);
      const v=[],n=[],u=[];
      let length=0;
      for(let i=0;i<=N;i++){
        const m=i%N,[X,Z,nx,nz]=R[m];
        if(i)length+=Math.hypot(X-R[i-1][0],Z-R[i-1][1]);
        const dy=levels[hi][0]-levels[lo][0];
        const slope=((rings[hi][m][0]-rings[lo][m][0])*nx+
          (rings[hi][m][1]-rings[lo][m][1])*nz)/dy;
        const L=Math.hypot(1,slope);
        v.push([x+X,levels[j][0],z+Z]);
        n.push([nx/L,-slope/L,nz/L]);
        u.push([length,levels[j][0]]);
      }
      verts.push(v);norms.push(n);uvs.push(u);
    }
    function put(j,i){
      a.p.push(...verts[j][i]);a.n.push(...norms[j][i]);a.u.push(...uvs[j][i]);
    }
    for(let j=0;j<levels.length-1;j++)for(let i=0;i<N;i++){
      if(i===salta)continue;
      put(j,i);put(j+1,i);put(j+1,i+1);
      put(j,i);put(j+1,i+1);put(j,i+1);
      count+=2;
    }
    if(caps)for(const j of caps==='sotto'?[0]:[0,levels.length-1]){
      const sign=j===0?-1:1;
      for(let i=0;i<N;i++){
        const A=verts[j][i],B=verts[j][i+1];
        for(const v of [[x,levels[j][0],z],...(sign>0?[B,A]:[A,B])]){
          a.p.push(...v);a.n.push(0,sign,0);a.u.push(v[0],v[2]);
        }
        count++;
      }
    }
  }

  function rounded(k,x,y,z,w,h,d,r=.04,s=3){
    const e=Math.min(r,h*.45,w*.22,d*.22);
    loft(k,[
      [y-h/2,w-2*e,d-2*e,Math.max(.001,r-e)],
      [y-h/2+e*.3,w-.6*e,d-.6*e,Math.max(.001,r-.3*e)],
      [y-h/2+e,w,d,r],
      [y+h/2-e,w,d,r],
      [y+h/2-e*.3,w-.6*e,d-.6*e,Math.max(.001,r-.3*e)],
      [y+h/2,w-2*e,d-2*e,Math.max(.001,r-e)]
    ],s,true,x,z);
  }

  /** striscia di fianco verso -x: segue il profilo dei livelli tra due z (null = fin dove comincia la curva) */
  function fianco(k,levels,zA,zB,fuori=0){
    const a=groups[k],q=([y,w,d,r],z)=>[-w/2-fuori,y,z??0];
    for(let j=0;j<levels.length-1;j++){
      const L=levels[j],H=levels[j+1],za=l=>zA??-(l[2]/2-l[3]),zb=l=>zB??l[2]/2-l[3];
      const A=q(L,za(L)),B=q(L,zb(L)),C=q(H,zb(H)),D=q(H,za(H));
      const s=(H[1]-L[1])/2/(H[0]-L[0]),m=Math.hypot(1,s),n=[-1/m,-s/m,0];
      for(const p of [A,B,C,A,C,D]){a.p.push(...p);a.n.push(...n);a.u.push(p[2],p[1])}
      count+=2;
    }
  }

  function finish(){
    if(count>limit)throw new RangeError(`Triangle budget ${count}/${limit}`);
    const out={};
    for(const [k,a] of Object.entries(groups)){
      const g=new T.BufferGeometry();
      g.setAttribute("position",new T.Float32BufferAttribute(a.p,3));
      g.setAttribute("normal",new T.Float32BufferAttribute(a.n,3));
      g.setAttribute("uv",new T.Float32BufferAttribute(a.u,2));
      if(a.p.length){g.computeBoundingBox();g.computeBoundingSphere()}
      out[k]=g;
    }
    return out;
  }

  return {box,rod,beam,wheel,loft,rounded,fianco,finish};
}

// Cabina panoramica
const SOTTO=[
    [0,2.00,2.78,.40],[.035,2.12,2.90,.43],
    [.13,2.26,3.06,.49],[.27,2.36,3.16,.52],
    [.52,2.40,3.20,.54],[.73,2.40,3.20,.54],
    [.78,2.38,3.18,.53]
  ],SOPRA=[
    [.81,2.378,3.178,.53],[1.12,2.396,3.196,.54],
    [1.73,2.382,3.182,.54],[2.04,2.33,3.13,.52],
    [2.19,2.26,3.06,.49]
  ],PORTA=.56;
/** anta scorrevole della porta: metà verso +z, chiusa da 0 a ${PORTA}; l'altra è la stessa specchiata */
export function anta(){
  const {box,rod,beam,fianco,finish}=kit("scocca vetro nero acciaio",900),f=.022;
  fianco("scocca",[[.30,2.3636,3.16,.52],...SOTTO.slice(4)],.02,PORTA-.01,f);
  fianco("vetro",SOPRA,.035,PORTA-.03,f);
  const X=y=>-1.2-f+(y>1.73?(y-1.73)*.13:0);
  for(const z of [.018,PORTA-.018]){
    beam("nero",[X(.3),.30,z],[X(1.7),1.72,z],.05,.036);
    beam("nero",[X(1.7),1.72,z],[X(2.17),2.17,z],.05,.036);
  }
  for(const y of [.31,.795,2.165])box("nero",X(y),y,PORTA/2,.05,.036,PORTA);
  rod("acciaio",[X(1.1)-.035,.98,.085],[X(1.1)-.035,1.30,.085],.013,8);
  for(const y of [.98,1.30])rod("acciaio",[X(1.1),y,.085],[X(1.1)-.035,y,.085],.012,6);
  return finish();
}
export function cabina(){
  const {box,rod,beam,wheel,loft,rounded,fianco,finish}=kit("scocca vetro nero acciaio sedili luci",9000);
  const S="scocca",G="vetro",N="nero",A="acciaio",D="sedili",L="luci";
  // fianco della porta: soglia, montanti pieni ai lati e finestrini fissi
  fianco(S,[...SOTTO.slice(0,3),[.26,2.353,3.153,.519]],null,null);
  for(const [a,b] of [[null,-PORTA],[PORTA,null]]){
    fianco(S,[[.26,2.353,3.153,.519],...SOTTO.slice(3)],a,b);
    fianco(G,SOPRA,a,b);
  }
  box(N,-1.15,.272,0,.12,.03,2*PORTA);

  loft(S,[
    [0,2.00,2.78,.40],[.035,2.12,2.90,.43],
    [.13,2.26,3.06,.49],[.27,2.36,3.16,.52],
    [.52,2.40,3.20,.54],[.73,2.40,3.20,.54],
    [.78,2.38,3.18,.53]
  ],7,'sotto',0,0,15);
  loft(N,[[.745,2.406,3.206,.543],[.815,2.406,3.206,.543]],7,false,0,0,15);
  for(const e of [-1,1])box(N,-1.203,.78,e*(PORTA+1.06)/2,.012,.07,1.06-PORTA);
  loft(G,[
    [.81,2.378,3.178,.53],[1.12,2.396,3.196,.54],
    [1.73,2.382,3.182,.54],[2.04,2.33,3.13,.52],
    [2.19,2.26,3.06,.49]
  ],9,false,0,0,19);
  loft(N,[[2.15,2.292,3.092,.50],[2.22,2.282,3.082,.50]],7,false);
  loft(S,[
    [2.205,2.30,3.10,.51],[2.25,2.34,3.14,.52],
    [2.32,2.31,3.11,.51],[2.395,2.18,2.98,.49],
    [2.445,1.96,2.76,.44],[2.46,1.84,2.64,.42]
  ],7);
  loft(N,[[.12,2.275,3.075,.49],[.18,2.31,3.11,.50]],6,false);
  box(N,0,.285,0,2.14,.075,2.92);
  box(A,0,.33,0,2.10,.018,2.88);

  for(const side of [-1,1]){
    for(const z of side<0?[-1.04,-PORTA-.02,PORTA+.02,1.04]:[-1.04,-.48,.48,1.04]){
      beam(N,[side*1.193,.79,z],[side*1.139,2.20,z*.97],.052,.065);
      beam(A,[side*1.204,.81,z],[side*1.15,2.18,z*.97],.016,.031);
    }
    for(const x of [-.65,0,.65]){
      beam(N,[x,.79,side*1.594],[x*.96,2.2,side*1.533],.055,.052);
    }
    for(const sign of [-1,1]){
      const x=side*1.035,z=sign*1.435;
      beam(N,[x,.79,z],[x*.95,2.2,z*.96],.064,.065);
    }
    if(side>0){
    box(N,side*1.202,.505,0,.018,.49,.022);
    box(N,side*1.202,.505,-.48,.018,.49,.021);
    box(N,side*1.202,.505,.48,.018,.49,.021);
    beam(N,[side*1.205,.79,0],[side*1.15,2.2,0],.035,.035);
    }
    if(side>0)for(const z of [-.075,.075]){
      rod(A,[side*1.222,.96,z],[side*1.222,1.26,z],.014,8);
      for(const y of [.96,1.26])rod(A,[side*1.181,y,z],[side*1.222,y,z],.014,6);
    }
    for(const z of [-1.02,1.02]){
      box(N,side*.88,.475,z,.09,.30,.13);
      box(A,side*.88,.615,z,.38,.045,.71);
      box(D,side*.86,.675,z,.43,.09,.74);
      box(D,side*1.055,.925,z,.082,.48,.74,0,0,-side*.095);
    }
    for(const x of [-.44,.44]){
      box(A,x,.475,side*1.29,.08,.30,.10);
      box(D,x,.675,side*1.25,.84,.095,.43);
      box(D,x,.92,side*1.435,.84,.47,.085,side*.105);
    }
    rod(A,[side*.80,2.06,-1.12],[side*.80,2.06,1.12],.017,8);
    for(const z of [-1.12,0,1.12]){
      rod(A,[side*.80,2.06,z],[side*.80,2.22,z],.014,6);
    }
    box(L,side*.48,2.195,0,.075,.025,1.66);
    box(L,side*.62,.55,side*1.592,.22,.065,.028);
    box(A,side*.44,2.49,0,.12,.08,1.15);
    for(const z of [-.49,.49])rod(N,[side*.44,2.53,z],[side*.44,2.56,z],.045,8);
  }

  rounded(A,0,2.565,0,1.06,.18,.78,.08,3);
  for(const e of [-1,1]){
    beam(A,[e*.39,2.61,0],[e*.12,2.91,0],.12,.20);
    rod(N,[e*.135,2.91,0],[e*.19,2.91,0],.105,12);
  }
  rod(A,[-.20,2.91,0],[.20,2.91,0],.066,12);
  // braccio a gomito: sta tutto verso l’esterno, così sui piloni passa accanto ai rulli
  beam(A,[0,2.91,0],[.47,3.12,0],.14,.19);
  beam(A,[.47,3.07,0],[.47,4.17,0],.12,.19);
  beam(A,[.50,4.15,0],[.03,4.15,0],.10,.20);
  rounded(N,.02,4.135,0,.17,.12,.72,.04,2);
  for(const z of [-.27,.27]){
    rod(A,[0,4.045,z-.12],[0,4.045,z+.12],.062,12);
    box(A,.085,4.09,z,.07,.10,.14);
    rod(A,[.085,4.05,z],[.085,4.21,z],.02,6);
  }
  return {...finish(),morsa:[0,4.045,0]};
}

// Pilone con scala e batterie di rulli
export function pilone(h=22){
  const {box,rod,beam,wheel,loft,finish}=kit("acciaio grigio cemento rulli",9000);
  const A="acciaio",G="grigio",C="cemento",R="rulli";
  h=Math.max(5,h);
  loft(C,[[-2.4,3.15,3.15,.17],[.48,3.15,3.15,.17],[.65,2.85,2.85,.13]],3);
  box(C,0,.80,0,2.13,.30,2.13);
  rod(G,[0,.95,0],[0,1.065,0],1.02,24);
  rod(G,[0,1.065,0],[0,h-.84,0],.80,24,.39);
  for(let i=0;i<12;i++){
    const f=i*TAU/12,x=.90*Math.cos(f),z=.90*Math.sin(f);
    rod(A,[x,.95,z],[x,1.15,z],.041,6);
    rod(A,[x,1.065,z],[x,1.125,z],.067,6);
    beam(G,[x*.96,1.07,z*.96],[x*.78,1.48,z*.78],.065,.095);
  }
  const radius=y=>.80-.41*(y-1.065)/(h-1.905);
  for(let y=5.8;y<h-1.5;y+=5.5){
    rod(G,[0,y-.045,0],[0,y+.045,0],radius(y)+.045,24);
    for(let i=0;i<8;i++){
      const f=i*PI/4,r=radius(y)+.022;
      rod(A,[r*Math.cos(f),y-.07,r*Math.sin(f)],
        [r*Math.cos(f),y+.07,r*Math.sin(f)],.019,6);
    }
  }
  const ladderZ=y=>radius(y)+.19;
  for(const x of [-.235,.235]){
    beam(A,[x,1,ladderZ(1)],[x,h-.45,ladderZ(h-.45)],.047,.047);
    for(let y=1.3;y<h-.8;y+=2.1){
      beam(G,[x,y,radius(y)-.06],[x,y,ladderZ(y)],.038,.042);
    }
  }
  const step=Math.max(.29,(h-1.6)/75);
  for(let y=1.20;y<h-.55;y+=step){
    box(A,0,y,ladderZ(y),.51,.032,.039);
  }
  for(let y=3.1;y<h-1.25;y+=2.2){
    const z=ladderZ(y);
    let prev=[-.235,y,z];
    for(let j=1;j<=7;j++){
      const f=PI-j*PI/7;
      const next=[.235*Math.cos(f),y,z+.48*Math.sin(f)];
      beam(A,prev,next,.025,.025);prev=next;
    }
  }
  for(const x of [-.17,0,.17]){
    const dz=.48*Math.sqrt(1-(x/.235)**2);
    if(h>4.5)beam(A,[x,3.1,ladderZ(3.1)+dz],[x,h-1.15,ladderZ(h-1.15)+dz],.023,.023);
  }

  box(G,0,h-.88,0,5.36,.40,.56);
  box(A,0,h-.655,0,5.46,.055,.65);
  box(A,0,h-1.105,0,5.46,.055,.65);
  box(G,0,h-1.25,0,.96,.46,.91);
  for(const side of [-1,1]){
    beam(G,[side*.31,h-2.85,0],[side*2.40,h-1.07,0],.24,.26);
    for(const z of [-.24,.24]){
      beam(A,[side*.40,h-2.55,z],[side*2.05,h-1.075,z],.065,.075);
    }
    const x=side*3;
    box(G,side*2.60,h-.50,0,.24,.46,.50);
    rod(A,[side*2.50,h-.38,0],[side*3.20,h-.38,0],.085,12);
    for(const e of [-1,1]){
      const X=x+e*.175;
      beam(G,[X,h-.38,-1.32],[X,h-.38,1.32],.092,.13);
      for(const z of [-.87,.87]){
        rod(A,[X-.055,h-.38,z],[X+.055,h-.38,z],.078,8);
        beam(A,[X,h-.25,z-.47],[X,h-.25,z+.47],.068,.085);
        beam(G,[X,h-.38,z],[X,h-.25,z],.075,.075);
      }
    }
    for(const z of [-1.305,-.435,.435,1.305]){
      const y=h-.19;
      rod(A,[x-.245,y,z],[x+.245,y,z],.048,8);
      rod(R,[x-.115,y,z],[x+.115,y,z],.185,16);
      for(const e of [-1,1]){
        rod(G,[x+e*.098,y,z],[x+e*.132,y,z],.207,16);
        rod(A,[x+e*.132,y,z],[x+e*.152,y,z],.078,8);
      }
    }
    box(A,side*1.95,h-1.19,.71,1.16,.075,.82);
    for(const X of [side*1.42,side*2.48]){
      rod(A,[X,h-1.15,1.08],[X,h-.17,1.08],.024,6);
    }
    for(const y of [h-.65,h-.17]){
      beam(A,[side*1.42,y,1.08],[side*2.48,y,1.08],.035,.035);
    }
    beam(G,[side*1.62,h-1.15,.9],[side*1.62,h-.93,.12],.065,.065);
    beam(G,[side*2.44,h-1.15,.9],[side*2.44,h-.93,.12],.065,.065);
  }
  return finish();
}

// Stazione terminale
export function stazioneFunivia(){
  const {box,rod,beam,wheel,loft,rounded,finish}=kit(
    "bianco vetro acciaio cemento pavimento legno luci pa pn",34000);
  const B="bianco",V="vetro",A="acciaio",C="cemento",P="pavimento",L="legno",F="luci";
  const solidi=[];
  function solid(x,z,w,d){solidi.push({x,z,w,d})}
  function post(x,z,y0,y1,r=.027){rod(A,[x,y0,z],[x,y1,z],r,8)}
  function rail(x1,z1,x2,z2,y=.68,n=3){
    for(let i=0;i<=n;i++){
      const t=i/n;
      post(x1+(x2-x1)*t,z1+(z2-z1)*t,y,y+1.05);
    }
    for(const Y of [y+.54,y+1.05])rod(A,[x1,Y,z1],[x2,Y,z2],.026,8);
  }

  box(C,0,.21,-.85,11.72,.42,19.50);
  box(C,0,.505,-.85,11.87,.17,19.60);
  box(P,0,.6275,-.85,11.88,.075,19.62);
  for(let i=-5;i<=5;i++)box(C,i,.666,-.85,.009,.003,19.58);
  for(let i=-10;i<=8;i++)box(C,0,.666,i,11.85,.003,.009);
  for(const side of [-1,1]){
    box(C,side*5.87,.33,-.85,.15,.66,19.61);
    if(side>0)for(let i=0;i<4;i++){
      const H=(i+1)*.16625,z=10.65-i*.49;
      box(C,0,H/2,z,3.50,H,.50);
      box(P,0,H-.014,z+.012,3.51,.028,.51);
      box(A,0,H+.002,z+.237,3.48,.014,.025);
    }
    for(const x of [side*1.70]){
      for(let i=0;i<4;i++){
        const z=10.65-i*.49,y=(i+1)*.16625;
        post(x,z,y,y+.94);
      }
      rod(A,[x,1.106,10.65],[x,1.605,9.18],.035,10);
      rod(A,[x,1.605,9.18],[x,1.605,8.65],.035,10);
      post(x,8.65,.665,1.605);
    }
    rail(side*4.45,8.91,side*5.84,8.91,.665,2);
    rail(side*5.83,8.91,side*5.83,6.12,.665,3);
    // aiuola recintata sotto le cabine che escono: nessuno ci passa sotto finché sono basse
    for(const x of [side*1.78,side*4.62]){for(let i=0;i<=4;i++)post(x,9.0+i,0,.95);for(const Y of [.5,.95])rod(A,[x,Y,9.0],[x,Y,13.0],.026,8)}
    for(const Y of [.5])rod(A,[side*1.78,Y,13.0],[side*4.62,Y,13.0],.026,8);
    box(C,side*3.2,.06,11.0,2.9,.24,4.1);
  }

  for(const side of [-1,1]){
    for(const z of [-9.35,-4.25,.85,5.95,8.25]){
      const x=side*5.12;
      rounded(B,x,3.30,z,.43,5.27,.43,.055,2);
      box(A,x,.735,z,.60,.14,.60);
      box(A,x,5.855,z,.61,.12,.61);
      for(const dx of [-.22,.22])for(const dz of [-.22,.22])
        rod(A,[x+dx,.80,z+dz],[x+dx,.84,z+dz],.028,6);
      beam(B,[x,5.02,z],[x-side*.86,5.92,z],.18,.22);
      solid(x,z,.51,.51);
    }
    box(B,side*5.12,5.96,-.63,.32,.38,19.77);
    box(A,side*5.74,5.94,-.60,.14,.21,20.23);
  }

  for(const z of [-9.35,-4.25,.85,5.95,8.25]){
    box(B,0,5.97,z,10.55,.31,.26);
    box(A,0,5.785,z,10.40,.065,.32);
  }
  loft(B,[
    [6.08,11.93,21.88,.46],[6.15,12,22,.50],
    [6.38,12,22,.50],[6.45,11.87,21.87,.45]
  ],6,true);
  loft(A,[[6.445,11.69,21.69,.40],[6.49,11.69,21.69,.40]],5,true);
  for(const side of [-1,1]){
    box(B,side*5.82,6.52,0,.12,.14,21.20);
    box(A,side*5.87,6.60,0,.16,.035,21.22);
    box(B,0,6.52,side*10.67,11.64,.14,.12);
    box(A,0,6.60,side*10.67,11.65,.035,.16);
    for(const z of [-9.15,8.05]){
      rod(A,[side*5.40,.68,z],[side*5.40,6.12,z],.065,10);
      for(const y of [1.0,3.1,5.4])box(A,side*5.27,y,z,.27,.055,.055);
    }
    for(let i=0;i<9;i++){
      const z=-9.2+i*2.25;
      box(A,side*4.45,5.755,z,.20,.09,1.60);
      box(F,side*4.45,5.70,z,.135,.035,1.49);
    }
    for(let i=0;i<11;i++)box(L,side*(3.74+i*.165),6.035,-.55,.127,.072,19.97);
  }

  for(const side of [-1,1]){
    const x=side*5.31;
    for(let i=0;i<10;i++){
      const z=-9.85+i*1.54;
      box(V,x,3.15,z+.77,.036,4.78,1.495);
      box(A,x,3.15,z,.085,4.94,.054);
    }
    box(A,x,3.15,5.55,.085,4.94,.054);
    for(const y of [.735,1.69,4.48,5.58])box(A,x,y,-2.15,.099,.063,15.46);
    box(B,x,.83,-2.15,.18,.32,15.47);
    solid(x,-2.15,.18,15.47);
    for(let i=0;i<3;i++){
      const X=side*(.88+i*1.76);
      box(V,X,3.13,-9.87,1.71,4.77,.035);
      box(A,side*(i+1)*1.76,3.13,-9.87,.063,4.95,.09);
    }
  }
  box(A,0,3.13,-9.87,.07,4.95,.09);
  for(const y of [.735,1.69,4.48,5.58])box(A,0,y,-9.87,10.65,.065,.1);
  box(B,0,.82,-9.87,10.68,.30,.18);
  solid(0,-9.87,10.68,.18);

  for(const side of [-1,1]){
    const x=side*3;
    box(P,x,.677,3.35,1.68,.025,10.18);
    for(const e of [-1,1]){
      box(A,x+e*.835,.695,3.35,.052,.025,10.18);
      for(let j=0;j<25;j++){
        box(C,x+e*.735,.699,-1.43+j*.40,.095,.012,.22);
      }
    }
    rail(side*4.36,-1.7,side*4.36,8.6,.665,9);
    rail(side*1.68,-1.70,side*1.68,1.78,.665,3);
    rail(side*1.68,3.42,side*1.68,8.65,.665,5);
  }
  rail(-1.68,-1.70,1.68,-1.70,.665,3);

  for(let i=1;i<4;i++){
    const x=-2.56+i*1.28,z=6.38;
    rounded(A,x,1.17,z,.32,1.01,1.24,.09,3);
    box(B,x,1.45,z,.335,.30,1.09);
    box(A,x,1.665,z,.34,.075,1.15);
    box(V,x,1.710,z+.34,.23,.024,.30,.13);
    box(F,x,1.709,z-.30,.15,.019,.086);
    box(A,x,.72,z,.41,.11,1.34);
    solid(x,z,.39,1.31);
    if(i<3){
      const X=x+.20;
      rod(A,[x+.14,1.23,z],[X+.13,1.23,z],.105,12);
      for(let j=0;j<3;j++){
        const f=TAU*j/3+.26;
        rod(A,[X+.08,1.23,z],
          [X+.70,1.23+.40*Math.cos(f),z+.40*Math.sin(f)],.027,8);
      }
    }
  }

  function bench(x,z,sign){
    for(const dz of [-.79,.79]){
      box(A,x,.88,z+dz,.47,.43,.065);
      box(A,x,.704,z+dz,.58,.075,.16);
      beam(A,[x+sign*.19,.98,z+dz],[x+sign*.29,1.56,z+dz],.055,.055);
      box(A,x,1.09,z+dz,.56,.052,.080);
    }
    for(let i=0;i<5;i++)box(L,x+sign*(i-2)*.108,1.147,z,.095,.065,2.00);
    for(let i=0;i<4;i++)box(L,x+sign*(.234+i*.018),1.25+i*.098,z,.057,.082,2.00,0,0,-sign*.17);
    for(const dz of [-.84,.84]){
      post(x-sign*.16,z+dz,1.16,1.37,.018);
      rod(A,[x-sign*.16,1.37,z+dz],[x+sign*.245,1.37,z+dz],.022,8);
    }
    solid(x,z,.61,2.02);
  }
  for(const side of [-1,1])bench(side*.36,-.42,side*-1);

  const cx=0,cy=4.78,cz=-4.85;
  box(C,0,.925,cz,2.08,.52,2.08);
  box(A,0,1.235,cz,1.78,.10,1.78);
  rod(B,[0,1.285,cz],[0,4.14,cz],.66,32,.51);
  rod(A,[0,4.14,cz],[0,4.31,cz],.69,32);
  rod(A,[0,4.31,cz],[0,5.67,cz],.22,24);
  rod(A,[0,5.57,cz],[0,5.81,cz],.48,24);
  box(B,0,5.89,cz,2.23,.25,1.6);
  solid(0,cz,2.08,2.08);
  for(let i=0;i<12;i++){
    const f=i*TAU/12,x=.77*Math.cos(f),z=cz+.77*Math.sin(f);
    rod(A,[x,1.27,z],[x,1.36,z],.036,6);
  }
  for(const side of [-1,1]){
    beam(A,[side*.46,4.08,cz],[side*1.40,5.76,cz],.14,.18);
    box(A,side*1.40,5.79,cz,.30,.16,.54);
  }

  wheel("pn",0,0,0,3,.105,"y",72,8);
  for(const y of [-.135,.135])wheel("pa",0,y,0,2.995,.060,"y",72,6);
  wheel("pa",0,0,0,2.79,.082,"y",64,6);
  rod("pa",[0,-.29,0],[0,.29,0],.48,32);
  rod("pn",[0,-.305,0],[0,.305,0],.285,24);
  for(let i=0;i<12;i++){
    const f=i*TAU/12,c=Math.cos(f),s=Math.sin(f);
    beam("pa",[.39*c,0,.39*s],[2.96*c,0,2.96*s],.145,.19);
    for(const e of [-1,1]){
      const g=f+e*.19;
      beam("pa",[1.37*c,0,1.37*s],[2.79*Math.cos(g),0,2.79*Math.sin(g)],.075,.11);
    }
    rod("pa",[.385*c,-.335,.385*s],[.385*c,.335,.385*s],.033,6);
  }

  for(const side of [-1,1]){
    const x=side*3;
    for(const z of [-1.3,1.3,3.9,6.5,8.65]){
      box(B,x,5.53,z,.36,.53,.26);
      box(A,x,5.245,z,.52,.085,.38);
      for(const e of [-1,1]){
        box(A,x+e*.18,5.065,z,.055,.36,.16);
      }
      rod(A,[x-.245,4.955,z],[x+.245,4.955,z],.045,8);
      rod(A,[x-.126,4.955,z],[x+.126,4.955,z],.167,16);
      for(const e of [-1,1])
        rod(A,[x+e*.106,4.955,z],[x+e*.141,4.955,z],.19,16);
    }
    box(A,x,5.32,2.25,.23,.105,14.20);
    for(const z of [-8.35,-6.35]){
      box(A,side*2.15,5.63,z,.14,.54,.24);
      box(B,side*2.15,5.33,z,.56,.12,.42);
    }
  }

  const out=finish(),puleggia={acciaio:out.pa,nero:out.pn};
  delete out.pa;delete out.pn;
  return {...out,puleggia,asse:[cx,cy,cz],solidi};
}