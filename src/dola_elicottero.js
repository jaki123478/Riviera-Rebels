// elicottero · modello 3D di ChatGPT Astra
// astra
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export function elicottero() {
  const PI = Math.PI, TAU = 2 * PI;
  const V = (x,y,z) => new T.Vector3(x,y,z);
  const Y = V(0,1,0);
  const names = ["scafo","fascia","vetro","nero","grigio","interno","luci","rn","rg","cn","cg"];
  const groups = Object.fromEntries(names.map(k => [k,{p:[],n:[],u:[]}]));
  const posRotore = [0,3.32,1.52], posCoda = [0,2.14,-4.18];

  function add(k,g,p,q) {
    if (q) g.applyQuaternion(q);
    if (p) g.translate(p.x,p.y,p.z);
    const a = g.attributes.position, b = g.attributes.normal;
    const d = groups[k], ix = g.index;
    for (let i=0;i<(ix?ix.count:a.count);i++) {
      const j = ix ? ix.getX(i) : i;
      const x=a.getX(j), y=a.getY(j), z=a.getZ(j);
      const nx=b.getX(j), ny=b.getY(j), nz=b.getZ(j);
      d.p.push(x,y,z);
      d.n.push(nx,ny,nz);
      const ax=Math.abs(nx), ay=Math.abs(ny), az=Math.abs(nz);
      if (ax>=ay && ax>=az) d.u.push(z,y);
      else if (ay>=az) d.u.push(x,z);
      else d.u.push(x,y);
    }
    g.dispose();
  }

  function box(k,x,y,z,w,h,l,r=0,rx=0,ry=0,rz=0) {
    const g = r ? new RoundedBoxGeometry(w,h,l,1,Math.min(r,w/2,h/2,l/2))
                : new T.BoxGeometry(w,h,l);
    add(k,g,V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)));
  }

  function ball(k,x,y,z,w,h,l,n=12,m=8) {
    const g = new T.SphereGeometry(1,n,m);
    g.scale(w,h,l);
    add(k,g,V(x,y,z));
  }

  function rod(k,a,b,r,s=r,n=10,open=false) {
    const u=V(...a), v=V(...b), d=v.clone().sub(u);
    if (d.lengthSq()<1e-10) return;
    const g=new T.CylinderGeometry(s,r,d.length(),n,1,open);
    add(k,g,u.add(v).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(Y,d.normalize()));
  }

  function pipe(k,points,r,n=6,steps=0) {
    const path=new T.CatmullRomCurve3(points.map(p=>V(...p)),false,"centripetal");
    add(k,new T.TubeGeometry(path,steps||Math.max(4,points.length*2),r,n,false));
  }

  function ring(k,x,y,z,R,r,axis="x",n=32,m=8) {
    const g=new T.TorusGeometry(R,r,m,n);
    if(axis==="x") g.rotateY(PI/2);
    if(axis==="y") g.rotateX(PI/2);
    add(k,g,V(x,y,z));
  }

  function grid(k,rows,flip=false,closed=false) {
    const g=new T.BufferGeometry(), p=[], ix=[];
    const N=rows[0].length;
    for(const row of rows) for(const v of row) p.push(...v);
    for(let i=0;i<rows.length-1;i++) {
      for(let j=0;j<(closed?N:N-1);j++) {
        const a=i*N+j,b=i*N+(j+1)%N,c=a+N,d=b+N;
        if(flip) ix.push(a,c,b,b,c,d);
        else ix.push(a,b,c,b,d,c);
      }
    }
    g.setAttribute("position",new T.Float32BufferAttribute(p,3));
    g.setIndex(ix);
    g.computeVertexNormals();
    add(k,g);
  }

  function loft(k,sections,n=20,power=1) {
    const sp=t=>Math.sign(t)*Math.pow(Math.abs(t),power);
    const rows=sections.map(([z,y,w,h,x=0])=>
      Array.from({length:n},(_,i)=>{
        const a=TAU*i/n;
        return [x+w*sp(Math.cos(a)),y+h*sp(Math.sin(a)),z];
      }));
    grid(k,rows,false,true);
    for(const j of [0,rows.length-1]) {
      const [z,y,,,x=0]=sections[j];
      const p=[], row=rows[j];
      for(let i=0;i<n;i++) {
        const a=row[i], b=row[(i+1)%n];
        p.push(x,y,z,...(j? a:b),...(j? b:a));
      }
      const g=new T.BufferGeometry();
      g.setAttribute("position",new T.Float32BufferAttribute(p,3));
      g.computeVertexNormals();
      add(k,g);
    }
  }

  function prism(k,outline,thickness,x=0) {
    const shape=new T.Shape();
    outline.forEach(([z,y],i)=>i?shape.lineTo(-z,y):shape.moveTo(-z,y));
    shape.closePath();
    const g=new T.ExtrudeGeometry(shape,{
      depth:thickness,bevelEnabled:true,bevelSegments:1,
      bevelSize:.012,bevelThickness:.012,curveSegments:2
    });
    g.translate(0,0,-thickness/2);
    g.rotateY(PI/2);
    add(k,g,V(x,0,0));
  }

  // Cabin shell and glazed cockpit
  const body=[
    [-1.10,1.70,.29,.31],[-.83,1.62,.49,.48],
    [-.50,1.54,.72,.68],[-.12,1.49,.91,.85],
    [.32,1.47,1.025,.965],[.86,1.47,1.085,1.025],
    [1.50,1.47,1.105,1.045],[2.20,1.47,1.10,1.04],
    [2.83,1.465,1.075,1.015],[3.32,1.445,1.025,.965],
    [3.76,1.405,.945,.885],[4.12,1.345,.825,.765],
    [4.43,1.265,.685,.635],[4.68,1.18,.505,.465],
    [4.86,1.12,.315,.295],[4.965,1.09,.135,.13],
    [5,1.085,.025,.025]
  ];

  function section(z) {
    let i=0;
    while(i<body.length-2 && body[i+1][0]<z) i++;
    const a=body[i], b=body[i+1];
    const t=Math.max(0,Math.min(1,(z-a[0])/(b[0]-a[0])));
    return a.map((v,j)=>v+(b[j]-v)*t);
  }

  const signed=t=>Math.sign(t)*Math.pow(Math.abs(t),.84);
  function skin(z,a,offset=0) {
    const [,y,w,h]=section(z);
    return [(w+offset)*signed(Math.cos(a)),y+(h+offset)*signed(Math.sin(a)),z];
  }

  function patch(k,zs,lo,hi,n,offset=0) {
    grid(k,zs.map(z=>Array.from({length:n+1},(_,i)=>{
      const a=typeof lo==="function"?lo(z):lo;
      const b=typeof hi==="function"?hi(z):hi;
      return skin(z,a+(b-a)*i/n,offset);
    })));
  }

  const rear=body.filter(s=>s[0]<=2.83).map(s=>s[0]);
  const nose=body.filter(s=>s[0]>=2.83).map(s=>s[0]);
  patch("scafo",rear,-PI/2,1.5*PI,32);
  patch("scafo",nose,-PI+.18,-.18,16);
  patch("vetro",nose,-.18,PI+.18,24);
  loft("scafo",[[-1.115,1.7,.265,.29],body[0]],20,.84);
  ball("scafo",0,1.085,4.987,.045,.045,.018,10,6);

  const roofZ=[2.83,3.05,3.32,3.55,3.76,3.9];
  patch("scafo",roofZ,z=>.83+(z-2.83)*.52,z=>PI-.83-(z-2.83)*.52,10,.012);
  for(const s of [-1,1]) {
    const angle=a=>s===1?a:PI-a;
    const contour=(z,a,o=.022)=>skin(z,angle(a),o);
    pipe("scafo",nose.slice(0,-1).map(z=>contour(z,-.18)),.036,7,17);
    pipe("scafo",roofZ.map(z=>contour(z,.83+(z-2.83)*.52)),.043,7,12);
    pipe("scafo",Array.from({length:10},(_,i)=>contour(2.84,-.19+i*.116)),.041,7,10);
    pipe("scafo",[contour(3.49,-.18),contour(3.48,.08),contour(3.40,.41),contour(3.25,.78),contour(3.18,1.02)],.038,7,10);
    pipe("nero",[contour(3.51,-.14,.033),contour(3.50,.12,.033),contour(3.42,.43,.033),contour(3.27,.77,.033)],.012,5,8);
    pipe("nero",[contour(4.62,.05,.035),contour(4.49,.36,.04),contour(4.28,.72,.04)],.012,5,6);
    rod("nero",contour(4.49,.36,.04),contour(4.24,1.02,.04),.009,.009,5);
  }
  pipe("scafo",[3.75,3.9,4.12,4.43,4.68,4.86,4.965,5].map(z=>skin(z,PI/2,.016)),.032,8,16);

  // Side glazing, sliding doors and livery
  function sidePoint(s,z,y,o=0) {
    const [,cy,w,h]=section(z);
    const t=Math.min(.999,Math.abs((y-cy)/h));
    const x=w*Math.pow(1-Math.pow(t,2/.84),.84/2);
    return [s*(x+o),y,z];
  }

  function sidePanel(k,s,z0,z1,y0,y1,o,rad=.08) {
    const rows=[];
    for(let i=0;i<=10;i++) {
      const z=z0+(z1-z0)*i/10;
      const e=Math.min(z-z0,z1-z);
      const d=e<rad?rad-Math.sqrt(Math.max(0,rad*rad-(rad-e)**2)):0;
      rows.push(Array.from({length:7},(_,j)=>sidePoint(s,z,y0+d+(y1-y0-2*d)*j/6,o)));
    }
    grid(k,rows,s<0);
  }

  for(const s of [-1,1]) {
    const sp=(z,y,o=.022)=>sidePoint(s,z,y,o);
    const stripeZ=[-.42,-.12,.32,.86,1.5,2.2,2.83,3.32,3.76,4.12,4.43,4.68];
    const stripe=stripeZ.map(z=>{
      const [,cy,,h]=section(z);
      const y=cy-.31*h;
      return [sp(z,y-.095*h,.015),sp(z,y+.095*h,.015)];
    });
    grid("fascia",stripe,s<0);

    for(const [a,b] of [[.28,1.42],[1.56,2.72]]) {
      sidePanel("nero",s,a,b,1.36,2.165,.024,.12);
      sidePanel("vetro",s,a+.036,b-.036,1.405,2.123,.039,.105);
    }
    sidePanel("nero",s,-.26,.19,1.42,1.98,.023,.09);
    sidePanel("vetro",s,-.226,.156,1.46,1.94,.035,.075);

    for(const [a,b] of [[.18,1.5],[1.5,2.81]]) {
      const outline=[
        sp(a+.08,.79),sp(a,.9),sp(a,1.34),sp(a,1.85),
        sp(a+.04,2.17),sp(a+.14,2.235),sp((a+b)/2,2.25),
        sp(b-.1,2.23),sp(b,2.12),sp(b,1.65),sp(b,1.15),
        sp(b-.02,.85),sp(b-.12,.79),sp((a+b)/2,.77),sp(a+.08,.79)
      ];
      pipe("nero",outline,.009,5,28);
      const [x,y,z]=sp(b-.2,1.265,.048);
      box("nero",x,y,z,.044,.061,.205,.018);
      box("grigio",x+s*.021,y+.009,z,.025,.027,.154,.009);
    }
    for(const y of [.91,2.23]) {
      pipe("grigio",[-.22,.12,.5,.9,1.3,1.55].map(z=>sp(z,y,.047)),.018,6,10);
    }
    for(const y of [1.02,1.96]) {
      const [x,,z]=sp(2.79,y,.037);
      box("grigio",x,y,z,.045,.092,.057,.011);
    }
    for(const z of [.3,.64,.98,1.32,1.66,2,2.34,2.68]) {
      const p=sp(z,.9,.03);
      rod("grigio",p,[p[0]+s*.012,p[1],p[2]],.012,.012,6);
    }
    for(const z of [1.47,2.8]) {
      pipe("scafo",[1.32,1.55,1.8,2.02,2.19].map(y=>sp(z,y,.031)),.028,6,8);
    }
  }

  // Tail boom, stabilizer and fin
  loft("scafo",[
    [-4.56,1.83,.105,.13],[-4.22,1.79,.15,.18],
    [-3.76,1.755,.17,.205],[-3.1,1.72,.202,.232],
    [-2.4,1.69,.244,.269],[-1.78,1.67,.285,.307],
    [-1.12,1.64,.35,.37],[-.62,1.6,.47,.47],
    [-.25,1.54,.61,.59]
  ],20,.93);
  for(const s of [-1,1]) {
    grid("fascia",[
      [-4.25,1.79,.15],[-3.76,1.755,.17],[-3.1,1.72,.202],
      [-2.4,1.69,.244],[-1.78,1.67,.285],[-1.12,1.64,.35],
      [-.62,1.6,.47]
    ].map(([z,y,w])=>[[s*(w+.006),y-.04,z],[s*(w+.006),y+.04,z]]),s<0);
  }

  function wing(k,sections) {
    const rows=sections.map(([x,y,z,ch,t])=>
      Array.from({length:14},(_,i)=>{
        const a=TAU*i/14;
        return [x,y+t*Math.sin(a),z+ch*.5*Math.cos(a)];
      }));
    grid(k,rows,true,true);
    for(const i of [0,rows.length-1]) {
      const [x,y,z]=sections[i], p=[];
      for(let j=0;j<14;j++) {
        const a=rows[i][j],b=rows[i][(j+1)%14];
        p.push(x,y,z,...(i?b:a),...(i?a:b));
      }
      const g=new T.BufferGeometry();
      g.setAttribute("position",new T.Float32BufferAttribute(p,3));
      g.computeVertexNormals();
      add(k,g);
    }
  }
  wing("scafo",[
    [-1.28,1.79,-2.97,.27,.024],[-1.21,1.78,-2.96,.34,.041],
    [-.3,1.72,-2.78,.53,.065],[.3,1.72,-2.78,.53,.065],
    [1.21,1.78,-2.96,.34,.041],[1.28,1.79,-2.97,.27,.024]
  ]);
  for(const s of [-1,1]) {
    prism("fascia",[[-3.14,1.77],[-3.12,2.06],[-2.99,2.04],[-2.8,1.76]],.035,s*1.24);
    ball("luci",s*1.258,1.81,-2.83,.032,.035,.055,8,5);
  }
  prism("scafo",[
    [-4.98,1.57],[-4.91,2.19],[-4.69,2.63],[-4.56,3.31],
    [-4.27,3.31],[-4.16,2.76],[-3.78,2.62],[-3.48,2.31],
    [-3.42,1.88],[-3.65,1.59],[-4.17,1.37],[-4.71,1.35]
  ],.18);
  prism("fascia",[[-4.61,3.06],[-4.56,3.31],[-4.27,3.31],[-4.22,3.06]],.192);
  prism("scafo",[[-4.75,1.56],[-4.74,.94],[-4.54,.92],[-4.13,1.51]],.12);
  rod("nero",[0,.94,-4.7],[0,.79,-4.87],.026,.018,8);
  ball("luci",0,3.34,-4.43,.052,.044,.071,10,6);

  // Fenestron duct and rotating fan
  for(const s of [-1,1]) {
    rod("nero",[s*.105,2.14,-4.18],[s*.121,2.14,-4.18],.503,.503,40);
    ring("scafo",s*.119,2.14,-4.18,.518,.064,"x",40,8);
    ring("grigio",s*.15,2.14,-4.18,.464,.014,"x",36,6);
    for(let i=0;i<3;i++) {
      const a=i*TAU/3+.28;
      rod("grigio",[s*.158,2.14,-4.18],
        [s*.154,2.14+.462*Math.cos(a),-4.18+.462*Math.sin(a)],.019,.014,6);
    }
  }
  rod("cg",[-.198,0,0],[.198,0,0],.094,.094,20);
  for(const s of [-1,1]) {
    ball("cg",s*.196,0,0,.034,.083,.083,12,7);
    for(let i=0;i<10;i++) {
      const a=i*TAU/10+.035*Math.sin(i*2.7);
      const blade=new T.BoxGeometry(.022,.365,.071);
      blade.rotateY(.37);
      blade.translate(s*.135,.268,0);
      blade.rotateX(a);
      add("cn",blade);
    }
  }

  // Twin turboshaft nacelles
  for(const s of [-1,1]) {
    const x=s*.48;
    loft("scafo",[
      [-.40,2.20,.17,.15,x],[-.27,2.32,.28,.24,x],
      [.03,2.43,.355,.32,x],[.46,2.5,.38,.35,x],
      [1.02,2.53,.39,.365,x],[1.53,2.53,.37,.345,x],
      [1.88,2.51,.34,.31,x],[2.12,2.48,.29,.255,x],
      [2.26,2.45,.205,.19,x]
    ],20,.87);
    rod("grigio",[x,2.51,2.17],[x,2.51,2.302],.242,.224,20);
    rod("nero",[x,2.51,2.303],[x,2.51,2.314],.19,.19,20);
    ring("grigio",x,2.51,2.316,.198,.018,"z",20,6);
    for(let i=-2;i<=2;i++) {
      const xx=i*.059, h=Math.sqrt(.18**2-xx*xx);
      rod("grigio",[x+xx,2.51-h,2.319],[x+xx,2.51+h,2.319],.006,.006,5);
    }
    const a=[x,2.48,.02], b=[x+s*.084,2.57,-.46];
    rod("grigio",a,b,.202,.177,20,true);
    rod("nero",[x+s*.064,2.55,-.37],b,.151,.151,20);
    rod("grigio",[x+s*.078,2.565,-.429],b,.185,.185,20,true);
    for(let i=0;i<5;i++) {
      const z=.31+i*.113;
      box("nero",x+s*.368,2.53,z,.021,.157,.052,.009,-.15,0,-s*.13);
    }
    for(const z of [.19,1.37,1.83]) {
      const q=Array.from({length:11},(_,i)=>{
        const a=.1+i*(PI-.2)/10;
        return [x+.374*Math.cos(a),2.51+.349*Math.sin(a),z];
      });
      pipe("grigio",q,.008,5,12);
    }
  }
  loft("scafo",[
    [.28,2.46,.22,.21],[.72,2.56,.36,.285],
    [1.35,2.64,.43,.32],[1.8,2.63,.405,.306],
    [2.14,2.54,.3,.22],[2.44,2.4,.15,.12]
  ],18);
  rod("grigio",[0,2.81,1.52],[0,3.04,1.52],.279,.202,20);
  rod("nero",[0,3.02,1.52],[0,3.13,1.52],.201,.196,20);
  rod("grigio",[0,3.08,1.52],[0,3.32,1.52],.077,.077,16);
  ring("grigio",0,3.15,1.52,.157,.033,"y",20,6);
  for(let i=0;i<4;i++) {
    const a=i*PI/2+.4;
    rod("grigio",[.23*Math.cos(a),2.93,1.52+.23*Math.sin(a)],
      [.15*Math.cos(a),3.16,1.52+.15*Math.sin(a)],.021,.021,7);
  }

  // Main rotor in shaft coordinates
  rod("rg",[0,-.071,0],[0,.044,0],.189,.17,24);
  ball("rg",0,.036,0,.158,.044,.158,16,6);
  for(let i=0;i<4;i++) {
    const a=i*PI/2+.21;
    const P=(r,y,t=0)=>[r*Math.cos(a)+t*Math.sin(a),y,-r*Math.sin(a)+t*Math.cos(a)];
    rod("rg",P(.1,-.005),P(.55,-.005),.06,.044,10);
    rod("rn",P(.23,-.005),P(.38,-.005),.076,.069,12);
    rod("rg",P(.16,-.167,.055),P(.43,-.025,.082),.014,.014,6);
    rod("rg",P(.33,-.058),P(.33,.05),.026,.026,8);
    const sections=[
      [.44,-.006,0,.112,.026],[.63,-.007,0,.225,.032],
      [.94,-.008,0,.29,.032],[2.6,-.015,.016,.295,.026],
      [4.37,-.048,.043,.275,.023],[4.92,-.079,.089,.242,.019],
      [5.08,-.096,.15,.173,.013]
    ];
    const rows=sections.map(([r,y,t,ch,h])=>Array.from({length:10},(_,j)=>{
      const u=TAU*j/10, v=ch*.5*Math.cos(u);
      return P(r,y+h*Math.sin(u)+v*.072,t+v);
    }));
    grid("rn",rows,true,true);
    rod("rg",P(.48,-.004,-.074),P(.48,-.004,.074),.018,.018,6);
    const tip=new T.BoxGeometry(.105,.024,.176);
    tip.translate(5.03,-.092,.131);
    tip.rotateY(a);
    add("rg",tip);
  }

  // Landing gear
  for(const s of [-1,1]) {
    const x=s*1.024;
    pipe("grigio",[
      [x,.112,-.67],[x,.073,-.51],[x,.057,-.22],
      [x,.057,1.05],[x,.057,2.41],[x,.062,3.27],
      [x,.113,3.59],[x,.235,3.86],[x,.32,3.96]
    ],.055,10,24);
    ball("nero",x,.319,3.96,.055,.055,.055,8,5);
    ball("nero",x,.112,-.67,.055,.055,.055,8,5);
    for(const z of [.29,2.76]) {
      pipe("scafo",[
        [s*.47,.675,z],[s*.675,.568,z],
        [s*.851,.315,z],[s*.962,.149,z],[x,.095,z]
      ],.064,9,10);
      rod("grigio",[x,.075,z-.098],[x,.075,z+.098],.075,.075,10);
      for(const dz of [-.074,.074])
        ring("nero",x,.075,z+dz,.074,.009,"z",10,5);
      box("grigio",s*.6,.604,z,.239,.116,.19,.035,0,0,-s*.43);
    }
    pipe("grigio",[
      [s*.82,.42,.55],[s*1.105,.368,.62],
      [s*1.156,.359,.8],[s*1.156,.359,2.22],
      [s*1.115,.373,2.4],[s*.82,.43,2.48]
    ],.026,7,12);
    box("nero",s*1.139,.381,1.51,.136,.038,1.19,.015);
  }

  // Cockpit and cabin fittings
  box("interno",0,.659,1.78,1.71,.105,3.73,.049);
  box("interno",0,1.401,.125,1.65,1.45,.089,.043);
  for(const s of [-1,1]) {
    for(const z of [1.00,2.57]) {
      const x=s*.455;
      box("nero",x,.838,z,.424,.274,.427,.043);
      box("interno",x,1.02,z,.588,.164,.583,.074);
      box("interno",x,1.363,z-.242,.563,.727,.166,.074,-.135);
      box("nero",x,1.754,z-.298,.348,.206,.151,.065,-.135);
      for(const dx of [-.202,.202]) {
        rod("grigio",[x+dx,.704,z-.176],[x+dx,.956,z-.176],.024,.024,7);
        pipe("nero",[
          [x+dx,1.66,z-.148],[x+dx*.84,1.406,z-.132],
          [x+dx*.58,1.129,z-.068],[x+dx*.31,1.106,z+.139]
        ],.021,5,6);
      }
      box("grigio",x,1.122,z+.119,.088,.035,.055,.01);
    }
    rod("nero",[s*.453,.721,2.91],[s*.453,1.198,2.956],.022,.025,8);
    rod("nero",[s*.453,1.19,2.956],[s*.453,1.28,2.89],.036,.032,8);
    for(const dx of [-.105,.105]) {
      rod("grigio",[s*.453+dx,.73,3.243],[s*.453+dx,.911,3.303],.016,.016,6);
      box("nero",s*.453+dx,.922,3.302,.153,.045,.083,.014);
    }
  }
  box("interno",0,1.29,3.526,1.548,.566,.459,.093,-.126);
  box("nero",0,1.548,3.493,1.625,.106,.573,.046,-.06);
  for(const s of [-1,1]) {
    box("nero",s*.393,1.355,3.275,.654,.353,.054,.024,-.126);
    for(const dx of [-.147,.147]) {
      box("grigio",s*.393+dx,1.374,3.24,.255,.226,.025,.009,-.126);
      box("vetro",s*.393+dx,1.377,3.222,.222,.193,.012,0,-.126);
    }
    for(let i=0;i<5;i++) {
      const x=s*.393+(i-2)*.111;
      rod("grigio",[x,1.23,3.244],[x,1.23,3.212],.013,.013,6);
    }
  }
  box("interno",0,.997,2.735,.256,.474,1.125,.043);
  box("nero",0,1.238,2.735,.224,.029,.976,.012);
  for(let i=0;i<6;i++) {
    for(const x of [-.062,.062])
      box("grigio",x,1.265,2.498+i*.107,.036,.027,.046);
  }

  // Police camera turret and searchlight
  rod("grigio",[-.253,.725,3.94],[-.253,.487,3.94],.128,.104,16);
  ring("nero",-.253,.521,3.94,.114,.021,"y",16,6);
  ball("scafo",-.253,.344,3.94,.208,.204,.208,20,12);
  for(const s of [-1,1]) {
    box("grigio",-.253+s*.19,.407,3.94,.042,.212,.088,.02);
    rod("nero",[-.253+s*.18,.348,3.94],[-.253+s*.218,.348,3.94],.045,.045,10);
  }
  rod("nero",[-.253,.32,4.089],[-.253,.312,4.145],.111,.099,18);
  rod("vetro",[-.253,.312,4.144],[-.253,.311,4.154],.077,.077,18);
  ring("grigio",-.253,.311,4.152,.087,.009,"z",18,5);
  rod("grigio",[.319,.735,3.78],[.319,.451,3.78],.065,.062,12);
  for(const s of [-1,1]) {
    rod("grigio",[.319,.499,3.78],[.319+s*.145,.383,3.82],.024,.024,7);
    rod("grigio",[.319+s*.145,.383,3.82],[.319+s*.145,.407,3.968],.023,.023,7);
  }
  rod("nero",[.319,.449,3.749],[.319,.37,4.019],.103,.157,20);
  rod("grigio",[.319,.373,4.009],[.319,.36,4.052],.163,.162,20);
  rod("luci",[.319,.36,4.052],[.319,.357,4.062],.137,.137,20);
  for(const s of [-1,1]) {
    const p=sidePoint(s,1.963,1.18,.017);
    ball("nero",p[0],p[1],p[2],.062,.048,.095,10,6);
    ball("luci",p[0]+s*.038,p[1],p[2],.04,.035,.07,10,6);
  }
  rod("nero",[0,2.388,2.637],[0,2.78,2.559],.017,.006,7);
  rod("nero",[0,1.972,-2.055],[0,2.31,-2.245],.015,.005,7);
  ball("luci",0,2.885,.641,.077,.058,.081,10,6);

  const out={};
  let triangles=0;
  for(const k of names) {
    const {p,n,u}=groups[k];
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(p,3));
    g.setAttribute("normal",new T.Float32BufferAttribute(n,3));
    g.setAttribute("uv",new T.Float32BufferAttribute(u,2));
    g.computeBoundingBox();
    g.computeBoundingSphere();
    triangles+=p.length/9;
    out[k]=g;
  }
  if(triangles>32000) throw new RangeError(`elicottero: ${triangles} triangles`);
  const {scafo,fascia,vetro,nero,grigio,interno,luci,rn,rg,cn,cg}=out;
  return {
    scafo,fascia,vetro,nero,grigio,interno,luci,
    rotore:{nero:rn,grigio:rg},
    rotoreCoda:{nero:cn,grigio:cg},
    posRotore,posCoda
  };
}