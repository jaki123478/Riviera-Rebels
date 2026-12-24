// ambulanza · modello 3D di ChatGPT Astra
// astra
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export function ambulanza() {
  const P = Math.PI, V = T.Vector3;
  const group = (...keys) => Object.fromEntries(keys.map(k => [k, []]));
  const a = group("bianco","fascia","vetro","nero","grigio","interno","blu","luci","ruota");
  const sx = group("bianco","vetro","nero"), dx = group("bianco","vetro","nero");
  const b = group("acciaio","materasso","nero");
  const assi = [], cerniere = [];
  let triangles = 0;

  function add(dst,g,x=0,y=0,z=0,rx=0,ry=0,rz=0) {
    if(g.index) g=g.toNonIndexed();
    if(rx||ry||rz) g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)));
    g.translate(x,y,z);
    if(!g.attributes.normal) g.computeVertexNormals();
    const p=g.attributes.position,n=g.attributes.normal;
    const uv=new Float32Array(p.count*2);
    for(let i=0;i<p.count;i+=3) {
      let X=0,Y=0,Z=0;
      for(let j=i;j<i+3;j++) {
        X+=n.getX(j); Y+=n.getY(j); Z+=n.getZ(j);
      }
      X=Math.abs(X); Y=Math.abs(Y); Z=Math.abs(Z);
      for(let j=i;j<i+3;j++) {
        uv[2*j]=X>Y&&X>Z?p.getZ(j):p.getX(j);
        uv[2*j+1]=Y>X&&Y>Z?p.getZ(j):p.getY(j);
      }
    }
    g.setAttribute("uv",new T.BufferAttribute(uv,2));
    dst.push(g);
    triangles+=p.count/3;
  }

  function box(d,x,y,z,w,h,l,r=0,rx=0,ry=0,rz=0) {
    add(d,r?new RoundedBoxGeometry(w,h,l,1,Math.min(r,w*.49,h*.49,l*.49)):new T.BoxGeometry(w,h,l),x,y,z,rx,ry,rz);
  }

  function cyl(d,x,y,z,r,h,axis="y",N=12,r2=r) {
    add(d,new T.CylinderGeometry(r,r2,h,N),x,y,z,axis==="z"?P/2:0,0,axis==="x"?-P/2:0);
  }

  function rod(d,A,B,r,N=8) {
    const u=new V(...A),v=new V(...B),q=v.clone().sub(u),m=u.clone().lerp(v,.5);
    const g=new T.CylinderGeometry(r,r,q.length(),N);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),q.normalize()));
    add(d,g,m.x,m.y,m.z);
  }

  function panel(d,points,delta) {
    const pos=[],n=points.length;
    const f=points.map(p=>new V(...p)),t=new V(...delta);
    if(f[1].clone().sub(f[0]).cross(f[2].clone().sub(f[0])).dot(t)<0) f.reverse();
    const g=f.map(p=>p.clone().add(t));
    const tri=(A,B,C)=>pos.push(...A.toArray(),...B.toArray(),...C.toArray());
    for(let i=1;i<n-1;i++) {
      tri(f[0],f[i+1],f[i]); tri(g[0],g[i],g[i+1]);
    }
    for(let i=0;i<n;i++) {
      const j=(i+1)%n;
      tri(f[i],f[j],g[j]); tri(f[i],g[j],g[i]);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));
    add(d,geo);
  }

  function loft(d,sections,N=4) {
    const pos=[],idx=[],M=4*(N+1);
    for(const [z,w,lo,hi,r] of sections) {
      for(let k=0;k<4;k++) {
        const cx=(k===0||k===3?1:-1)*(w-r),cy=k<2?hi-r:lo+r;
        for(let i=0;i<=N;i++) {
          const t=(k+i/N)*P/2;
          pos.push(cx+r*Math.cos(t),cy+r*Math.sin(t),z);
        }
      }
    }
    for(let k=0;k<sections.length-1;k++) for(let i=0;i<M;i++) {
      const A=k*M+i,B=k*M+(i+1)%M;
      idx.push(A,B,B+M,A,B+M,A+M);
    }
    for(const k of [0,sections.length-1]) {
      const o=pos.length/3,h=k*M;
      for(let i=0;i<M;i++) pos.push(...pos.slice((h+i)*3,(h+i)*3+3));
      for(let i=1;i<M-1;i++) {
        if(k) idx.push(o,o+i,o+i+1);
        else idx.push(o,o+i+1,o+i);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(pos,3));
    g.setIndex(idx); g.computeVertexNormals(); add(d,g);
  }

  function finish(obj) {
    const out={};
    for(const [key,list] of Object.entries(obj)) {
      const g=new T.BufferGeometry();
      for(const [name,size] of [["position",3],["normal",3],["uv",2]]) {
        const arr=new Float32Array(list.reduce((s,v)=>s+v.attributes[name].array.length,0));
        let offset=0;
        for(const v of list) {
          arr.set(v.attributes[name].array,offset);
          offset+=v.attributes[name].array.length;
        }
        g.setAttribute(name,new T.BufferAttribute(arr,size));
      }
      g.computeBoundingBox(); g.computeBoundingSphere();
      out[key]=g;
    }
    return out;
  }

  // Chassis and patient compartment
  box(a.nero,0,.365,-.05,1.51,.19,5.28,.045);
  box(a.grigio,0,.523,-.95,1.94,.115,3.94,.025);
  box(a.interno,0,.59,-.98,1.86,.035,3.86);
  for(const s of [-1,1]) {
    box(a.nero,s*.58,.257,-.12,.105,.115,4.76);
    box(a.bianco,s*.966,1.505,-.955,.118,1.884,3.89,.045);
    box(a.interno,s*.897,1.53,-.966,.025,1.82,3.8);
    box(a.grigio,s*.884,.707,-.96,.025,.165,3.8);
    box(a.fascia,s*1.024,1.275,-.955,.002,.215,3.79);
    box(a.fascia,s*1.024,1.452,-.955,.002,.034,3.79);
    box(a.nero,s*1.015,.808,-.962,.018,.064,3.8);
    for(const [z,l] of [[-2.67,.43],[-.345,2.52]]) {
      box(a.bianco,s*.949,.469,z,.137,.215,l,.025);
      box(a.nero,s*.972,.357,z,.092,.055,l);
    }
    for(const z of [-2.76,-.8,.78]) box(a.luci,s*1.019,.69,z,.012,.055,.121,.005);
    for(const z of [-2.69,-.98,.71]) {
      box(a.nero,s*1.015,2.286,z,.018,.143,.298,.008);
      box(a.blu,s*1.024,2.286,z,.002,.111,.267);
    }
    for(const z of [-2.39,-1.62]) {
      box(a.grigio,s*.87,.81,z,.055,.42,.045);
    }
    box(a.interno,s*.797,.751,-2.005,.218,.292,.92,.035);
  }
  loft(a.bianco,[[-2.92,.963,2.386,2.495,.047],[-2.855,1.021,2.386,2.554,.075],[.82,1.021,2.386,2.554,.075],[1.08,.987,2.362,2.503,.065],[1.32,.948,2.342,2.415,.032]]);
  box(a.interno,0,2.388,-.96,1.802,.035,3.83);
  box(a.bianco,0,1.5,.963,1.884,1.85,.092,.032);
  box(a.interno,0,1.49,.905,1.78,1.78,.027);
  box(a.nero,0,1.802,.883,.74,.529,.035,.016);
  box(a.vetro,0,1.802,.86,.665,.453,.017);
  box(a.grigio,0,1.802,.847,.027,.455,.015);

  // Cab and bonnet
  loft(a.bianco,[[.93,.996,.543,2.413,.094],[1.1,1.007,.52,2.427,.105],[1.36,.988,.52,2.361,.115],[1.54,.973,.51,2.242,.105],[2.16,.963,.505,1.503,.095],[2.3,.958,.5,1.423,.105],[2.74,.94,.498,1.354,.12],[2.9,.893,.495,1.277,.105],[2.954,.855,.521,1.186,.082]],5);
  for(const s of [-1,1]) {
    const side=(d,x,pts,h)=>panel(d,pts.map(([y,z])=>[s*x,y,z]),[s*h,0,0]);
    side(a.nero,.98,[[1.478,1.056],[2.294,1.056],[2.286,1.338],[2.185,1.495],[1.491,2.111]],.019);
    side(a.vetro,.999,[[1.526,1.105],[2.239,1.105],[2.229,1.326],[2.127,1.469],[1.537,2.022]],.008);
    side(a.nero,1.007,[[1.523,1.731],[1.873,1.731],[1.836,1.766],[1.523,1.766]],.006);
    box(a.nero,s*1.012,1.014,1.056,.012,.876,.014);
    box(a.nero,s*.983,1.071,2.132,.014,.664,.013);
    box(a.nero,s*1.014,1.371,1.224,.02,.061,.214,.009);
    box(a.grigio,s*1.021,1.381,1.228,.008,.022,.159);
    box(a.fascia,s*1.009,1.268,1.527,.012,.197,.956);
    box(a.nero,s*.987,.812,1.337,.045,.069,.635);
    box(a.nero,s*.915,.411,1.284,.157,.162,.596,.023);
    box(a.grigio,s*.935,.345,1.276,.176,.045,.59);
    rod(a.nero,[s*.926,1.568,1.951],[s*.981,1.66,1.879],.032);
    box(a.nero,s*.971,1.731,1.878,.102,.265,.17,.045);
    box(a.vetro,s*.972,1.732,1.789,.087,.223,.014,.006);
    box(a.luci,s*.963,1.705,1.965,.083,.034,.012);
  }
  const screen=(d,w,z0,y0,z1,y1,t)=>{
    panel(d,[[-w,y0,z0],[w,y0,z0],[w*.964,y1,z1],[-w*.964,y1,z1]],[0,t*.65,t*.76]);
  };
  screen(a.nero,.892,2.193,1.494,1.493,2.284,.025);
  screen(a.vetro,.848,2.167,1.554,1.534,2.245,.029);
  for(const s of [-1,1]) {
    rod(a.nero,[s*.33,1.542,2.207],[s*.592,1.619,2.138],.012);
    rod(a.nero,[s*.135,1.624,2.136],[s*.769,1.624,2.136],.014);
    rod(a.grigio,[s*.694,1.421,2.332],[s*.661,1.359,2.74],.009);
  }
  box(a.nero,0,.54,2.888,1.867,.244,.224,.069);
  box(a.grigio,0,.414,2.893,1.546,.067,.153,.025);
  box(a.nero,0,.973,2.951,1.156,.446,.069,.032);
  for(let i=0;i<5;i++) box(a.grigio,0,.812+i*.078,2.987,1.083,.022,.023);
  box(a.bianco,0,.678,2.961,.508,.137,.035,.013);
  for(const s of [-1,1]) {
    box(a.nero,s*.728,1.074,2.888,.34,.256,.124,.048,0,s*.188);
    box(a.luci,s*.728,1.084,2.941,.303,.196,.059,.026,0,s*.188);
    box(a.blu,s*.429,.901,2.992,.159,.05,.016);
    cyl(a.luci,s*.737,.543,2.999,.059,.002,"z",16);
    box(a.fascia,s*.727,1.284,2.761,.215,.024,.169,.01,.16);
  }

  // Wheel arches and reusable wheel
  for(const z of [-2.005,2.016]) {
    cyl(a.nero,0,.35,z,.062,1.78,"x");
    for(const s of [-1,1]) {
      assi.push({x:s*.887,z});
      const X=s*.999;
      for(let i=0;i<16;i++) {
        const u=i*P/16,v=(i+1)*P/16;
        const arc=(r,t)=>[X,.35+r*Math.sin(t),z+r*Math.cos(t)];
        panel(a.nero,[arc(.365,u),arc(.419,u),arc(.419,v),arc(.365,v)],[s*.022,0,0]);
      }
    }
  }
  {
    const profile=[[.191,-.103],[.238,-.111],[.303,-.11],[.334,-.09],[.35,-.058],[.35,.058],[.334,.09],[.303,.11],[.238,.111],[.191,.103],[.191,-.103]];
    const g=new T.LatheGeometry(profile.map(([r,x])=>new T.Vector2(r,x)),40);
    add(a.ruota,g,0,0,0,0,0,-P/2);
    cyl(a.ruota,0,0,0,.198,.205,"x",32);
    for(const s of [-1,1]) {
      cyl(a.ruota,s*.106,0,0,.169,.012,"x",28);
      cyl(a.ruota,s*.119,0,0,.079,.023,"x",20);
      for(let i=0;i<6;i++) {
        const t=i*P/3;
        cyl(a.ruota,s*.124,.107*Math.cos(t),.107*Math.sin(t),.014,.02,"x",6);
      }
    }
  }

  // Rear frame and independently hinged doors
  box(a.nero,0,.424,-2.877,1.962,.187,.246,.042);
  box(a.grigio,0,.517,-2.919,1.535,.039,.159,.012);
  box(a.bianco,0,2.361,-2.897,1.939,.113,.113,.032);
  box(a.nero,0,2.292,-2.898,1.758,.025,.067);
  box(a.luci,0,2.39,-2.958,.4,.041,.018);
  for(const s of [-1,1]) {
    box(a.bianco,s*.932,1.438,-2.892,.151,1.82,.129,.034);
    box(a.nero,s*.857,1.429,-2.916,.024,1.706,.055);
    box(a.nero,s*.943,1.123,-2.957,.115,.604,.04,.019);
    for(let i=0;i<3;i++) box(a.luci,s*.943,.941+i*.182,-2.98,.088,.148,.029,.012);
    box(a.blu,s*.94,2.194,-2.957,.111,.144,.038,.016);
    cerniere.push([s*.847,.579,-2.949]);
    const d=s<0?sx:dx, q=-s;
    box(d.bianco,q*.418,.468,.025,.829,.936,.078,.024);
    box(d.bianco,q*.418,1.603,.025,.829,.157,.078,.024);
    for(const x of [.059,.777]) box(d.bianco,q*x,1.229,.025,.111,.608,.078,.018);
    box(d.nero,q*.418,1.227,.023,.639,.614,.066,.031);
    box(d.vetro,q*.418,1.227,-.013,.573,.545,.018,.008);
    box(d.vetro,q*.418,1.227,.059,.573,.545,.01);
    box(d.nero,q*.831,.839,.024,.012,1.657,.074);
    box(d.nero,q*.42,.044,.067,.755,.028,.012);
    box(d.nero,q*.707,.659,-.024,.067,.191,.036,.016);
    box(d.nero,q*.708,.664,.079,.041,.158,.036,.012);
    for(const y of [.23,1.442]) {
      cyl(d.nero,0,y,0,.025,.137,"y",12);
      box(d.bianco,q*.052,y,-.021,.104,.074,.031,.011);
      for(const h of [-.023,.023]) cyl(d.nero,q*.077,y+h,-.039,.007,.008,"z",8);
    }
    box(d.bianco,q*.419,.29,.071,.657,.33,.017,.007);
  }

  // Roof fittings and emergency lighting
  box(a.grigio,0,2.564,.576,1.573,.054,.308,.024);
  box(a.nero,0,2.607,.576,1.637,.059,.29,.027);
  for(const s of [-1,1]) {
    box(a.blu,s*.568,2.685,.576,.478,.13,.275,.052);
    box(a.luci,s*.26,2.668,.576,.123,.094,.244,.031);
    box(a.blu,s*.773,2.585,-2.595,.282,.112,.287,.04);
    box(a.grigio,s*.773,2.548,-2.595,.308,.036,.312,.014);
  }
  box(a.bianco,0,2.651,.576,.392,.089,.242,.029);
  box(a.grigio,0,2.565,-1.17,.71,.041,.791,.017);
  box(a.bianco,0,2.61,-1.17,.637,.079,.72,.035);
  for(let i=0;i<6;i++) box(a.grigio,0,2.65,-1.389+i*.087,.483,.009,.023);
  cyl(a.nero,-.498,2.584,-.184,.037,.066);
  rod(a.nero,[-.498,2.611,-.184],[-.498,2.742,-.226],.007);

  // Medical cabinetry, equipment and attendant seat
  box(a.interno,-.706,1.019,-.64,.345,.817,2.502,.033);
  box(a.grigio,-.698,1.441,-.64,.381,.043,2.539,.018);
  for(let i=0;i<4;i++) {
    const z=-1.569+i*.615;
    for(let j=0;j<3;j++) {
      const y=.758+j*.255;
      box(a.bianco,-.525,y,z,.026,.232,.588);
      box(a.grigio,-.502,y+.064,z,.024,.022,.192);
    }
    box(a.interno,-.741,2.112,z,.273,.412,.608,.018);
    box(a.bianco,-.594,2.112,z,.024,.379,.577);
    box(a.grigio,-.575,1.982,z,.021,.022,.162);
  }
  box(a.nero,-.717,1.654,-.453,.218,.369,.463,.028);
  box(a.grigio,-.598,1.654,-.453,.025,.32,.418);
  box(a.vetro,-.582,1.683,-.495,.012,.222,.264);
  for(let i=0;i<3;i++) cyl(a.nero,-.569,1.585+i*.069,-.287,.019,.018,"x",10);
  box(a.bianco,-.719,1.574,.181,.235,.213,.308,.024);
  for(let i=0;i<3;i++) cyl(a.grigio,-.586,1.58,.101+i*.079,.021,.035,"x",10);
  box(a.interno,.716,.866,-1.259,.354,.501,1.581,.038);
  box(a.blu,.696,1.147,-1.259,.387,.11,1.547,.045);
  box(a.blu,.849,1.44,-1.259,.093,.533,1.547,.041);
  for(const z of [-1.739,-.792]) {
    box(a.nero,.698,1.208,z,.374,.013,.043);
    box(a.nero,.794,1.46,z,.015,.498,.043);
    box(a.grigio,.52,1.185,z,.037,.055,.059);
  }
  box(a.grigio,.543,.849,.356,.277,.475,.29,.026);
  box(a.blu,.543,1.115,.328,.452,.117,.448,.049);
  box(a.blu,.543,1.429,.543,.456,.571,.116,.048,-.092);
  box(a.blu,.543,1.775,.577,.294,.164,.113,.043);
  for(const s of [-1,1]) {
    rod(a.grigio,[.543+s*.235,1.104,.452],[.543+s*.235,1.311,.452],.017);
    box(a.nero,.543+s*.235,1.316,.337,.058,.052,.283,.021);
  }
  for(const x of [-.278,-.023]) {
    cyl(a.grigio,x,1.051,.706,.102,.819,"y",16);
    cyl(a.bianco,x,1.48,.706,.071,.069,"y",16);
    cyl(a.grigio,x,1.542,.706,.022,.068);
    box(a.nero,x,1.564,.706,.091,.022,.027);
    for(const y of [.788,1.298]) box(a.nero,x,y,.593,.207,.04,.034);
  }
  for(const x of [-.42,.42]) {
    box(a.grigio,x,2.36,-1.061,.177,.034,2.763,.014);
    for(const z of [-1.969,-1.061,-.153]) box(a.luci,x,2.337,z,.133,.019,.823,.008);
  }
  for(const z of [-2.17,.379]) rod(a.grigio,[.113,2.37,z],[.113,2.26,z],.017);
  rod(a.grigio,[.113,2.26,-2.17],[.113,2.26,.379],.021);
  for(const z of [-1.79,-.56]) {
    rod(a.grigio,[.113,2.26,z],[.113,2.174,z],.008);
    rod(a.grigio,[.113,2.174,z],[.163,2.174,z],.008);
  }

  // Stretcher in vehicle coordinates
  const X=.034,Z=-1.29;
  for(const s of [-1,1]) {
    const x=X+s*.266;
    rod(b.acciaio,[x,.791,Z-.902],[x,.791,Z+.902],.021);
    rod(b.acciaio,[x,1.084,Z-.962],[x,1.084,Z+.962],.023);
    rod(b.acciaio,[x,.799,Z-.711],[x,1.084,Z+.584],.019);
    rod(b.acciaio,[x,.799,Z+.711],[x,1.084,Z-.584],.019);
    cyl(b.nero,x,.943,Z,.034,.052,"x",12);
    for(const t of [-1,1]) {
      const z=Z+t*.79;
      cyl(b.nero,x,.672,z,.064,.043,"x",16);
      cyl(b.acciaio,x,.672,z,.026,.054,"x",10);
      rod(b.acciaio,[x,.679,z],[x,.791,z],.015);
      rod(b.acciaio,[x,1.079,Z+t*.526],[x,1.287,Z+t*.526],.015);
      box(b.nero,x,1.086,Z+t*.943,.053,.055,.152,.021);
    }
    rod(b.acciaio,[x,1.287,Z-.526],[x,1.287,Z+.526],.017);
    rod(b.acciaio,[x,1.197,Z-.526],[x,1.197,Z+.526],.011);
  }
  for(const t of [-1,1]) {
    rod(b.acciaio,[X-.266,.791,Z+t*.794],[X+.266,.791,Z+t*.794],.02);
    rod(b.acciaio,[X-.266,1.084,Z+t*.899],[X+.266,1.084,Z+t*.899],.02);
  }
  box(b.acciaio,X,1.096,Z,.506,.039,1.847,.017);
  box(b.materasso,X,1.169,Z-.223,.492,.112,1.361,.044);
  box(b.materasso,X,1.238,Z+.679,.492,.112,.476,.044,-.291);
  box(b.materasso,X,1.33,Z+.759,.393,.092,.258,.04,-.291);
  for(const z of [Z-.591,Z+.113]) {
    box(b.nero,X,1.231,z,.494,.015,.064,.006);
    for(const s of [-1,1]) box(b.nero,X+s*.246,1.162,z,.015,.134,.064);
    box(b.acciaio,X+.047,1.245,z,.079,.019,.076,.008);
  }

  const result={...finish(a),assi,portaSx:finish(sx),portaDx:finish(dx),cerniere,barella:finish(b)};
  const total=triangles+3*result.ruota.attributes.position.count/3;
  if(total>30000) throw new RangeError(`ambulanza: ${total} triangles`);
  return result;
}