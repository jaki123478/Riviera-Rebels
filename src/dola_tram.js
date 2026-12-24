// tram · modello 3D di ChatGPT Astra
// astra
import * as THREE from 'three';

export function tram() {
  const { PI, sin, cos, abs, sqrt, min, max } = Math;
  const V = THREE.Vector3;
  const names = ['carrozzeria','fascia','vetro','nero','grigio','sedili','corrimano','luci'];
  let G, triangles = 0;

  function begin(keys = names) {
    G = Object.fromEntries(keys.map(k => [k, { p: [], n: [], u: [] }]));
  }

  function finish() {
    const result = {};
    for (const [k, a] of Object.entries(G)) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(a.p, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(a.n, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(a.u, 2));
      result[k] = g;
      triangles += a.p.length / 9;
    }
    return result;
  }

  function grid(k, nx, ny, fn, flip = false) {
    const a = G[k], p = [], n = [], uv = [], faces = [];
    const w = nx + 1;
    for (let j = 0; j <= ny; j++) {
      for (let i = 0; i <= nx; i++) {
        const q = new V(...fn(i / nx, j / ny, i, j));
        const h = p.length;
        p.push(q);
        n.push(new V());
        uv.push([
          i ? uv[h - 1][0] + q.distanceTo(p[h - 1]) : 0,
          j ? uv[h - w][1] + q.distanceTo(p[h - w]) : 0
        ]);
      }
    }
    function face(i, j, l) {
      if (flip) [j, l] = [l, j];
      const normal = new V().subVectors(p[j], p[i])
        .cross(new V().subVectors(p[l], p[i]));
      if (normal.lengthSq() < 1e-18) return;
      faces.push(i, j, l);
      n[i].add(normal);
      n[j].add(normal);
      n[l].add(normal);
    }
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const h = j * w + i;
        face(h, h + 1, h + w + 1);
        face(h, h + w + 1, h + w);
      }
    }
    for (const q of n) q.normalize();
    for (const i of faces) {
      a.p.push(p[i].x, p[i].y, p[i].z);
      a.n.push(n[i].x, n[i].y, n[i].z);
      a.u.push(...uv[i]);
    }
  }

  function box(k, x, y, z, dx, dy, dz, angle = 0) {
    const c = cos(angle), s = sin(angle);
    const point = (a,b,d) => [x + a*c + d*s, y+b, z + d*c - a*s];
    const X = dx/2, Y = dy/2, Z = dz/2;
    for (const t of [-1,1]) {
      grid(k,1,1,(u,v) => point(t*X,(2*v-1)*Y,(2*u-1)*Z),t>0);
      grid(k,1,1,(u,v) => point((2*u-1)*X,t*Y,(2*v-1)*Z),t>0);
      grid(k,1,1,(u,v) => point((2*u-1)*X,(2*v-1)*Y,t*Z),t<0);
    }
  }

  function rod(k, a, b, r, count = 8, caps = true) {
    const A = new V(...a), B = new V(...b);
    const d = B.clone().sub(A).normalize();
    const e = new V().crossVectors(d, abs(d.y) < .9 ? new V(0,1,0) : new V(1,0,0)).normalize();
    const f = new V().crossVectors(d,e);
    function at(u,v,R) {
      const t = 2*PI*u;
      return A.clone().lerp(B,v).addScaledVector(e,R*cos(t))
        .addScaledVector(f,R*sin(t)).toArray();
    }
    grid(k,count,1,(u,v) => at(u,v,r));
    if (caps) for (const t of [0,1])
      grid(k,count,1,(u,v) => at(u,t,v*r),t===1);
  }

  function line(k, points, r, count = 6) {
    for (let i=1;i<points.length;i++)
      rod(k,points[i-1],points[i],r,count,false);
  }

  function rounded(k,x,y,z,w,h,d,r,segments=3) {
    r = min(r,w/2,h/2);
    const path = [];
    for (let j=0;j<4;j++) {
      const a = j*PI/2;
      for (let i=0;i<=segments;i++) {
        const t = a + i*PI/(2*segments);
        path.push([
          x + (j===0 || j===3 ? 1 : -1)*(w/2-r) + r*cos(t),
          y + (j<2 ? 1 : -1)*(h/2-r) + r*sin(t)
        ]);
      }
    }
    path.push(path[0]);
    grid(k,path.length-1,1,(u,v,i) => [...path[i],z+(v-.5)*d]);
    for (const t of [-1,1])
      grid(k,path.length-1,1,(u,v,i) => [
        x+(path[i][0]-x)*v,y+(path[i][1]-y)*v,z+t*d/2
      ],t>0);
  }

  const profile = [
    [.22,1.035],[.25,1.09],[.32,1.135],[.48,1.171],
    [.76,1.191],[1.04,1.2],[1.17,1.2],[2.46,1.2],
    [2.59,1.193],[2.75,1.172],[2.88,1.128],[2.98,1.051],
    [3.045,.935],[3.075,.77],[3.085,0]
  ];

  function width(y) {
    for (let i=1;i<profile.length;i++) {
      const [a,b] = profile[i-1], [c,d] = profile[i];
      if (y<=c) return b+(d-b)*(y-a)/(c-a);
    }
    return 0;
  }

  function sideBand(k,s,a,b,y0,y1,offset=0) {
    const ys = [y0,...profile.map(p=>p[0]).filter(y=>y>y0 && y<y1),y1];
    grid(k,1,ys.length-1,(u,v,i,j) => [
      s*(width(ys[j])+offset),ys[j],a+(b-a)*u
    ],s>0);
  }

  function sidePane(k,s,z,y,w,h,r,offset) {
    const p = [];
    for (let j=0;j<4;j++) {
      for (let i=0;i<=3;i++) {
        const t = (j+i/3)*PI/2;
        p.push([
          z+(j===0 || j===3 ? 1 : -1)*(w/2-r)+r*cos(t),
          y+(j<2 ? 1 : -1)*(h/2-r)+r*sin(t)
        ]);
      }
    }
    p.push(p[0]);
    grid(k,p.length-1,1,(u,v,i) => {
      const Y = y+(p[i][1]-y)*v;
      return [s*(width(Y)+offset),Y,z+(p[i][0]-z)*v];
    },s<0);
  }

  function door(s,z) {
    sideBand('nero',s,z-.735,z+.735,.355,2.59,-.009);
    for (const t of [-1,1]) {
      const Z = z+t*.357;
      sideBand('carrozzeria',s,Z-.345,Z+.345,.39,2.55,-.003);
      sidePane('nero',s,Z,1.66,.606,1.604,.095,.001);
      sidePane('vetro',s,Z,1.66,.55,1.538,.075,.004);
      box('nero',s*1.194,1.464,z+t*.012,.013,2.13,.022);
      box('grigio',s*1.177,.45,Z,.025,.054,.662);
      box('fascia',s*1.185,.715,Z,.014,.112,.68);
      for (const Y of [.58,2.39])
        box('grigio',s*1.199,Y,z+t*.677,.016,.085,.029);
    }
    box('nero',s*1.19,2.598,z,.022,.045,1.47);
    box('luci',s*1.198,2.6,z,.014,.019,.34);
    box('grigio',s*1.131,.348,z,.137,.035,1.45);
    rod('nero',[s*1.183,1.087,z+.637],[s*1.205,1.087,z+.637],.052,10);
    rod('corrimano',[s*1.205,1.087,z+.637],[s*1.211,1.087,z+.637],.034,10);
    for (const t of [-1,1])
      rod('corrimano',[s*1.086,.452,z+t*.592],[s*1.086,2.475,z+t*.592],.014,6,false);
  }

  function windows(s,a,b) {
    const l = b-a;
    if (l<.06) return;
    sideBand('carrozzeria',s,a,b,.22,.78);
    sideBand('fascia',s,a,b,.78,1.055);
    sideBand('nero',s,a,b,1.055,1.145);
    sideBand('nero',s,a,b,2.475,2.61);
    sideBand('carrozzeria',s,a,b,2.61,3.085);
    sideBand('grigio',s,a,b,.32,.355,.002);
    const count = max(1,Math.round(l/1.53));
    const pitch = l/count;
    for (let i=0;i<count;i++) {
      const z = a+pitch*(i+.5);
      if (pitch<.35) {
        sideBand('nero',s,z-pitch/2,z+pitch/2,1.145,2.475);
        continue;
      }
      sideBand('vetro',s,z-pitch/2,z+pitch/2,1.145,2.475,-.012);
      for (const t of [-1,1]) {
        const Z = z+t*(pitch/2-.025);
        box('nero',s*1.185,1.81,Z,.03,1.35,.05);
      }
      for (const Y of [1.145,2.475])
        box('nero',s*1.184,Y,z,.03,.046,pitch);
      box('nero',s*1.19,2.238,z,.015,.022,pitch-.085);
      box('grigio',s*1.16,1.115,z,.047,.034,pitch-.02);
      box('nero',s*1.176,.515,z-pitch/2+.015,.008,.308,.011);
      box('grigio',s*1.181,.633,z-.22*pitch,.012,.023,.105);
    }
  }

  function seat(s,z,t) {
    const x = s*.855;
    box('grigio',x,.55,z,.057,.345,.148);
    box('grigio',x,.692,z,.436,.059,.414);
    box('sedili',x,.747,z,.446,.09,.423);
    box('grigio',x,1.015,z-t*.205,.441,.575,.059);
    box('sedili',x,1.028,z-t*.166,.409,.496,.061);
    box('corrimano',x,1.314,z-t*.204,.332,.033,.044);
  }

  function interior(a,b,doors,end) {
    const mid = (a+b)/2, L = b-a;
    box('grigio',0,.315,mid,2.216,.123,L);
    box('nero',0,.233,mid,2.058,.047,L);
    box('grigio',0,2.789,mid,2.152,.073,L);
    for (const s of [-1,1]) {
      box('luci',s*.69,2.744,mid,.096,.018,L-.12);
      box('grigio',s*1.086,2.632,mid,.108,.216,L);
      rod('corrimano',[s*.548,2.295,a+.12],[s*.548,2.295,b-.12],.016,6,false);
      for (const z of doors) {
        for (const t of [-1,1]) {
          const Z = z+t*.801;
          if (Z<a || Z>b) continue;
          rod('corrimano',[s*.548,.377,Z],[s*.548,2.748,Z],.018,7,false);
          rod('corrimano',[s*.548,1.148,Z],[s*1.134,1.148,Z],.014,6,false);
          box('vetro',s*.846,1.043,Z,.53,1.246,.014);
        }
      }
      for (let z=a+.39;z<b-.26;z+=.745) {
        if (doors.some(d=>abs(z-d)<1.07)) continue;
        if (end && z>b-.56) continue;
        seat(s,z,z<mid?-1:1);
      }
      for (let z=a+.45;z<b-.25;z+=1.36) {
        rod('grigio',[s*.548,2.295,z],[s*.548,2.754,z],.011,6,false);
        line('corrimano',[
          [s*.548,2.295,z-.068],[s*.548,2.103,z-.084],
          [s*.548,2.103,z+.084],[s*.548,2.295,z+.068]
        ],.011,5);
      }
    }
  }

  function roof(a,b) {
    const z=(a+b)/2, L=b-a;
    box('nero',0,3.098,z,1.57,.045,L-.22);
    for (const s of [-1,1]) {
      box('carrozzeria',s*.88,3.149,z,.106,.227,L-.18);
      box('grigio',s*.875,3.276,z,.114,.03,L-.25);
    }
    const count = max(1,Math.floor(L/2.5));
    for (let i=0;i<count;i++) {
      const Z = a+(i+.5)*L/count, len=L/count-.25;
      box('grigio',0,3.245,Z,1.456,.246,len);
      box('carrozzeria',0,3.384,Z,1.483,.032,len+.025);
      for (const s of [-1,1]) {
        box('nero',s*.732,3.251,Z,.012,.151,len-.19);
        for (let j=0;j<4;j++)
          box('grigio',s*.743,3.196+j*.035,Z,.018,.012,len-.21);
      }
      for (let j=0;j<7;j++)
        box('nero',0,3.399,Z+(j-3)*.092,.913,.002,.029);
    }
  }

  function jointEnd(z,t) {
    for (const s of [-1,1]) {
      box('carrozzeria',s*.984,1.526,z-t*.034,.354,2.535,.068);
      box('nero',s*.811,1.558,z-t*.012,.054,2.393,.042);
      box('grigio',s*.805,1.558,z-t*.051,.019,2.369,.03);
    }
    box('carrozzeria',0,2.848,z-t*.04,2.087,.396,.08);
    box('nero',0,2.638,z-t*.016,1.647,.061,.041);
    box('grigio',0,.356,z-t*.048,1.652,.041,.096);
  }

  const noseStart = 2.53;
  function reach(y) {
    const p = [
      [.22,1.18],[.32,1.32],[.55,1.428],[.84,1.47],
      [1.12,1.454],[1.34,1.416],[2.49,.933],[2.69,.815],
      [2.88,.665],[3.045,.406],[3.085,.15]
    ];
    for (let i=1;i<p.length;i++) {
      if (y<=p[i][0]) {
        const [a,b]=p[i-1], [c,d]=p[i];
        return b+(d-b)*(y-a)/(c-a);
      }
    }
    return .15;
  }

  function nosePoint(t,y,o=0) {
    return [(width(y)+o)*sin(t),y,noseStart+(reach(y)+o)*cos(t)];
  }

  function noseBand(k,a,b,ys,offset=0,n=24) {
    grid(k,n,ys.length-1,(u,v,i,j) =>
      nosePoint(a+(b-a)*u,ys[j],offset));
  }

  function nose(rear) {
    const H=PI/2;
    noseBand('nero',-H,H,[.22,.25,.32]);
    noseBand('carrozzeria',-H,H,[.32,.42,.55,.69,.78]);
    noseBand('fascia',-H,H,[.78,.84,.96,1.055]);
    noseBand('nero',-H,H,[1.055,1.12,1.17,1.25]);
    const ys=[1.25,1.34,1.55,1.82,2.08,2.32,2.46,2.49,2.57];
    noseBand('vetro',-1.305,1.305,ys);
    for (const s of [-1,1]) {
      const a=s<0?-H:1.305, b=s<0?-1.305:H;
      noseBand('nero',a,b,ys,0,4);
      noseBand('nero',s*1.281-.026,s*1.281+.026,ys,.007,2);
      noseBand('nero',s*.964-.019,s*.964+.019,ys,.008,2);
    }
    noseBand('nero',-H,H,[2.57,2.59,2.69,2.75]);
    noseBand('carrozzeria',-H,H,[2.75,2.82,2.88,2.98,3.045,3.075,3.085]);
    noseBand('nero',-.55,.55,[2.395,2.49,2.565],.011,12);
    noseBand('grigio',-.455,.455,[2.419,2.432],.014,10);
    for (const s of [-1,1]) {
      const a=s<0?-.99:.38, b=s<0?-.38:.99;
      noseBand('nero',a,b,[.61,.69,.78,.85],.012,8);
      noseBand('luci',a+.035,b-.035,[.706,.745,.774],.023,8);
      noseBand(rear?'fascia':'luci',a+.059,b-.059,[.642,.665],.021,8);
      noseBand('luci',s*.89-.04,s*.89+.04,[.82,.848],.016,3);
      const points=[];
      for(let j=0;j<=5;j++)
        points.push(nosePoint(s*(.055+.112*j),1.292+.023*j,.024));
      line('nero',points,.013,6);
      line('nero',[nosePoint(s*.095,1.152,.025),points[2]],.014,6);
      box('grigio',s*.975,.59,2.594,.174,.412,.197);
    }
    noseBand('nero',-.46,.46,[.333,.402,.46],.012,12);
    for(let i=0;i<3;i++)
      noseBand('grigio',-.414,.414,[.354+i*.036,.364+i*.036],.019,10);
    box('nero',0,.352,3.82,.399,.139,.117);
    box('grigio',0,.377,3.883,.211,.075,.032);
    box('grigio',0,.323,2.927,1.802,.108,.79);
    box('grigio',0,.756,2.973,1.728,.747,.69);
    box('nero',0,1.149,3.096,1.692,.112,.527);
    box('grigio',0,1.224,3.012,.72,.066,.247);
    box('nero',0,1.266,2.986,.55,.026,.148);
    box('grigio',0,.635,2.432,.158,.516,.166);
    box('sedili',0,.914,2.432,.501,.115,.488);
    box('sedili',0,1.235,2.224,.49,.617,.104);
    box('nero',0,1.603,2.214,.31,.173,.108);
    for(const s of [-1,1]) {
      box('nero',s*.951,1.548,1.968,.039,2.347,.044);
      box('vetro',s*.697,1.658,1.968,.469,1.948,.019);
    }
    box('nero',0,2.69,1.968,1.953,.088,.061);
    grid('nero',20,1,(u,v) => {
      const t=(u-.5)*PI;
      return [width(.22)*sin(t)*v,.22,noseStart+reach(.22)*cos(t)*v];
    });
  }

  function section(end,rear=false) {
    begin();
    const a=end?-4:-3.4, b=end?noseStart:3.4;
    const doors=end?[-1.475]:[-1.69,1.69];
    for (const s of [-1,1]) {
      let start=a;
      for(const z of doors) {
        windows(s,start,z-.735);
        door(s,z);
        sideBand('carrozzeria',s,z-.735,z+.735,.22,.355);
        sideBand('carrozzeria',s,z-.735,z+.735,2.59,3.085);
        start=z+.735;
      }
      windows(s,start,b);
    }
    interior(a,b,doors,end);
    roof(a+.05,b-.055);
    jointEnd(a,-1);
    if(end) nose(rear);
    else jointEnd(b,1);
    const result=finish();
    if(rear) for(const g of Object.values(result)) g.rotateY(PI);
    return result;
  }

  const testa=section(true);
  const centro=section(false);
  const coda=section(true,true);

  // Bellows
  begin(['nero']);
  const ring=[];
  for(let j=0;j<4;j++) {
    for(let i=0;i<=5;i++) {
      const t=(j+i/5)*PI/2;
      ring.push([
        (j===0 || j===3?1:-1)*.92+.19*cos(t),
        1.638+(j<2?1:-1)*1.157+.19*sin(t)
      ]);
    }
  }
  ring.push(ring[0]);
  grid('nero',ring.length-1,24,(u,v,i,j)=>{
    const [x,y]=ring[i], d=j%2?.054:0;
    return [x*(1-d),1.638+(y-1.638)*(1-d),-.3+.6*v];
  });
  box('nero',0,.346,0,1.638,.059,.6);
  for(const s of [-1,1])
    box('nero',s*.824,1.493,0,.033,2.278,.6);
  box('nero',0,2.642,0,1.672,.039,.6);
  const soffietto=finish();

  // Pantograph
  begin(['grigio','nero']);
  for(const s of [-1,1]) {
    box('grigio',s*.47,.035,0,.075,.07,1.46);
    for(const t of [-1,1]) {
      rod('nero',[s*.47,.065,t*.531],[s*.47,.221,t*.531],.061,10);
      for(let i=0;i<3;i++)
        rod('nero',[s*.47,.086+i*.043,t*.531],[s*.47,.101+i*.043,t*.531],.089,10);
    }
    box('grigio',s*.47,.243,0,.071,.061,1.228);
    rod('grigio',[s*.354,.266,-.494],[s*.228,1.138,.704],.036,8);
    rod('grigio',[s*.228,1.138,.704],[s*.331,1.968,-.309],.028,8);
    rod('nero',[s*.384,.279,-.273],[s*.264,1.135,.793],.015,6);
    rod('grigio',[s*.264,1.135,.793],[s*.361,1.918,-.195],.014,6);
    rod('nero',[s*.416,.256,.43],[s*.349,.614,-.015],.033,8);
    rod('grigio',[s*.349,.614,-.015],[s*.294,.899,.374],.015,6);
    box('grigio',s*.331,1.981,-.307,.054,.063,.428);
  }
  for(const [y,z,r] of [[.262,-.494,.052],[1.138,.704,.046],[1.968,-.309,.034]])
    rod('grigio',[-.497,y,z],[.497,y,z],r,10);
  for(const t of [-1,1]) {
    const z=-.307+t*.164;
    box('grigio',0,2.022,z,1.424,.038,.058);
    box('nero',0,2.052,z,1.304,.027,.049);
    for(const s of [-1,1])
      line('grigio',[[s*.692,2.025,z],[s*.808,2.001,z],[s*.925,1.892,z]],.022,8);
  }
  const pantografo=finish();

  // Bogie
  begin(['grigio','nero']);
  box('nero',0,.345,0,1.74,.211,1.735);
  box('grigio',0,.467,0,1.335,.108,.574);
  for(const s of [-1,1]) {
    box('grigio',s*.884,.336,0,.131,.173,1.852);
    box('nero',s*.878,.457,0,.176,.09,1.562);
    for(const t of [-1,1]) {
      const z=t*.827;
      rod('nero',[s*.645,.293,z],[s*.793,.293,z],.293,24);
      rod('grigio',[s*.791,.293,z],[s*.809,.293,z],.253,20);
      rod('nero',[s*.808,.293,z],[s*.824,.293,z],.184,16);
      rod('grigio',[s*.822,.293,z],[s*.931,.293,z],.108,14);
      rod('nero',[s*.932,.293,z],[s*.962,.293,z],.064,12);
      for(let j=0;j<5;j++) {
        const a=j*2*PI/5;
        const Y=.293+.081*cos(a), Z=z+.081*sin(a);
        rod('grigio',[s*.929,Y,Z],[s*.947,Y,Z],.012,5);
      }
      box('grigio',s*.894,.312,z-t*.263,.12,.17,.117);
      for(let j=0;j<4;j++)
        rod('nero',[s*.831,.402+j*.031,t*.434],[s*.831,.422+j*.031,t*.434],.099,8);
    }
  }
  for(const t of [-1,1]) {
    rod('grigio',[-.745,.293,t*.827],[.745,.293,t*.827],.078,10);
    box('grigio',0,.302,t*.61,.719,.231,.394);
  }
  const carrello=finish();

  if(triangles>40000) throw new RangeError(`Tram triangle budget exceeded: ${triangles}`);
  return {testa,centro,coda,soffietto,pantografo,carrello,passi:[8,0,-8]};
}