// mercatino · modello 3D di ChatGPT Astra
// astra
import * as T from "three";

export function bancarella(tipo=0){
  tipo=Math.max(0,Math.min(5,tipo|0));
  const names=["legno","telo","acciaio","cassette","merce1","merce2","merce3","nero","luci"];
  const data=names.map(()=>({p:[],n:[],u:[]}));
  const V=(x,y,z)=>new T.Vector3(x,y,z),PI=Math.PI,TAU=2*PI;
  let seed=8731+tipo*331;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function tri(m,a,b,c,na,nb,nc){
    const d=data[m],ab=b.clone().sub(a),ac=c.clone().sub(a);
    const n=ab.clone().cross(ac);
    if(n.lengthSq()<1e-18)return;
    n.normalize();
    const e=ab.clone().normalize(),f=n.clone().cross(e);
    d.p.push(...a.toArray(),...b.toArray(),...c.toArray());
    for(const k of [na||n,nb||n,nc||n])d.n.push(k.x,k.y,k.z);
    d.u.push(0,0,ab.length(),0,ac.dot(e),ac.dot(f));
  }
  function quad(m,a,b,c,d,na,nb,nc,nd){
    tri(m,a,b,c,na,nb,nc);tri(m,a,c,d,na,nc,nd);
  }
  function box(m,x,y,z,w,h,l,rz=0,ry=0,rx=0){
    const q=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,"YXZ"));
    const p=[];
    for(let i=0;i<8;i++)p.push(V((i&1?1:-1)*w/2,(i&2?1:-1)*h/2,(i&4?1:-1)*l/2).applyQuaternion(q).add(V(x,y,z)));
    for(const [a,b,c,d] of [[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[0,1,5,4],[2,6,7,3]])quad(m,p[a],p[b],p[c],p[d]);
  }
  function rod(m,a,b,r,s=8,t=r,cap=true){
    const axis=b.clone().sub(a).normalize();
    const u=axis.clone().cross(Math.abs(axis.y)<.9?V(0,1,0):V(1,0,0)).normalize();
    const v=axis.clone().cross(u),slope=(r-t)/a.distanceTo(b);
    const ring=i=>u.clone().multiplyScalar(Math.cos(TAU*i/s)).addScaledVector(v,Math.sin(TAU*i/s));
    for(let i=0;i<s;i++){
      const e=ring(i),f=ring(i+1);
      const A=a.clone().addScaledVector(e,r),B=a.clone().addScaledVector(f,r);
      const C=b.clone().addScaledVector(f,t),D=b.clone().addScaledVector(e,t);
      const n=e.clone().addScaledVector(axis,slope).normalize(),k=f.clone().addScaledVector(axis,slope).normalize();
      quad(m,A,B,C,D,n,k,k,n);
      if(cap){tri(m,a,B,A);tri(m,b,D,C);}
    }
  }
  function ball(m,x,y,z,w,h,l,s=7,k=4,rz=0,ry=0){
    const q=new T.Quaternion().setFromEuler(new T.Euler(0,ry,rz,"YXZ"));
    const point=(i,j)=>{
      const a=TAU*i/s,b=PI*(j/k-.5),X=Math.cos(a)*Math.cos(b),Y=Math.sin(b),Z=Math.sin(a)*Math.cos(b);
      return [V(w*X,h*Y,l*Z).applyQuaternion(q).add(V(x,y,z)),V(X/w,Y/h,Z/l).normalize().applyQuaternion(q)];
    };
    for(let j=0;j<k;j++)for(let i=0;i<s;i++){
      const [a,A]=point(i,j),[b,B]=point(i,j+1),[c,C]=point(i+1,j+1),[d,D]=point(i+1,j);
      quad(m,a,b,c,d,A,B,C,D);
    }
  }
  function beam(m,a,b,w,d){
    const v=b.clone().sub(a),p=a.clone().lerp(b,.5);
    const q=new T.Quaternion().setFromUnitVectors(V(0,1,0),v.clone().normalize());
    const e=new T.Euler().setFromQuaternion(q,"YXZ");
    box(m,p.x,p.y,p.z,w,v.length(),d,e.z,e.y,e.x);
  }
  // Folding frame
  for(const x of [-1.34,1.34])for(const z of [-.79,.79]){
    box(7,x,.018,z,.105,.036,.105);
    box(2,x,1.105,z,.042,2.17,.042);
    box(2,x,1.83,z,.052,.125,.052);
    box(7,x,2.135,z,.065,.09,.065);
    rod(2,V(x-.036,1.84,z),V(x+.036,1.84,z),.015,6);
    beam(2,V(x,1.86,z),V(x*.76,2.19,z),.025,.018);
    beam(2,V(x,1.86,z),V(x,2.19,z*.47),.019,.025);
  }
  for(const z of [-.79,.79]){
    box(2,0,2.185,z,2.76,.036,.035);
    for(let i=0;i<4;i++){
      const x=-1.34+i*.67;
      for(const a of [-1,1])beam(2,V(x,2.045+a*.12,z+a*.012),V(x+.67,2.045-a*.12,z+a*.012),.019,.012);
      rod(7,V(x+.335,2.045,z-.024),V(x+.335,2.045,z+.024),.014,6);
    }
  }
  for(const x of [-1.34,0,1.34]){
    for(const a of [-1,1])beam(2,V(x,2.19,a*.96),V(x,2.65,0),.028,.028);
    if(x)box(2,x,2.19,0,.03,.03,1.88);
  }
  box(2,0,2.647,0,2.94,.035,.035);
  // Fabric canopy and scalloped valance
  const roof=(i,j,dy=0)=>{
    const x=-1.5+3*i/36,z=-1+j/4;
    const sag=.044*(1-Math.pow(2*(i%18)/18-1,2));
    return V(x,2.695-.47*Math.abs(z)-sag-.018*Math.sin(PI*i/3)**2+dy,z);
  };
  for(let i=0;i<36;i++){
    for(let j=0;j<8;j++){
      const a=roof(i,j),b=roof(i,j+1),c=roof(i+1,j+1),d=roof(i+1,j);
      quad(1,a,b,c,d);
      quad(1,roof(i,j,-.008),roof(i+1,j,-.008),roof(i+1,j+1,-.008),roof(i,j+1,-.008));
    }
    for(const j of [0,8]){
      const a=roof(i,j),b=roof(i+1,j);
      const low=k=>roof(k,j,-.115-.056*Math.sin(PI*(k%6)/6));
      const c=low(i+1),d=low(i);
      if(j){quad(1,a,d,c,b);quad(1,b,c,d,a);}
      else{quad(1,a,b,c,d);quad(1,d,c,b,a);}
    }
  }
  for(const i of [0,36])for(let j=0;j<8;j++){
    const a=roof(i,j),b=roof(i,j+1),c=roof(i,j+1,-.085),d=roof(i,j,-.085);
    quad(1,a,b,c,d);quad(1,d,c,b,a);
  }
  // Counter and rear stock
  for(const x of [-1.18,0,1.18])for(const z of [.12,.76]){
    box(0,x,.405,z,.058,.81,.058);
    box(7,x,.026,z,.069,.052,.069);
  }
  for(const z of [.12,.76])box(0,0,.725,z,2.51,.115,.045);
  for(let i=0;i<5;i++)box(0,0,.824,.074+i*.18,2.63,.048,.177);
  for(let i=0;i<11;i++)box(0,-1.19+i*.238,.445,.806,.231,.58,.019);
  for(const y of [.161,.73])box(0,0,y,.826,2.62,.046,.026);
  for(const x of [-1.13,0,1.13])for(const y of [.16,.73])
    rod(2,V(x,y,.837),V(x,y,.845),.009,6);
  function stock(x,y,z,w,h,d){
    box(3,x,y+h/2,z,w,h,d);
    box(0,x,y+h-.018,z,w+.012,.036,d+.012);
    box(0,x,y+.019,z,w+.012,.038,d+.012);
    for(const a of [-1,1])box(0,x+a*(w/2-.022),y+h/2,z+d/2+.006,.04,h,.015);
    box(7,x,y+h*.75,z+d/2+.009,.135,.026,.008);
  }
  stock(-.91,0,-.49,.62,.34,.49);
  stock(-.91,.34,-.49,.58,.29,.45);
  stock(.86,0,-.49,.68,.39,.48);
  stock(.13,0,-.56,.54,.32,.4);
  // Hanging lamp
  rod(7,V(.57,2.63,0),V(.57,2.225,0),.007,6);
  rod(7,V(.57,2.18,0),V(.57,2.245,0),.031,8);
  rod(2,V(.57,2.098,0),V(.57,2.19,0),.124,12,.033,false);
  rod(2,V(.57,2.093,0),V(.57,2.104,0),.125,12,.125,false);
  ball(8,.57,2.091,0,.044,.058,.044,10,5);
  // Scale
  box(2,1.071,.876,.31,.348,.056,.305);
  box(7,1.071,.922,.31,.27,.044,.235);
  rod(2,V(1.071,.943,.31),V(1.071,1.005,.31),.067,10,.143);
  rod(2,V(1.071,1.005,.31),V(1.071,1.022,.31),.157,12);
  box(2,1.071,.929,.448,.228,.088,.028);
  box(7,1.071,.932,.464,.185,.054,.007);
  for(let i=0;i<3;i++)box(8,1.014+i*.056,.933,.469,.036,.018,.004);
  function tag(x,y,z){
    rod(2,V(x,y,z),V(x,y+.155,z),.004,5);
    box(7,x,y+.155,z,.142,.088,.009,0,0,-.16);
    box(8,x,y+.156,z+.006,.125,.071,.004,0,0,-.16);
  }
  function crate(x,z,w,d,h=.155){
    box(3,x,.866,z,w,.036,d);
    for(const a of [-1,1]){
      for(let j=0;j<2;j++){
        const y=.891+j*(h-.052);
        box(3,x,y,z+a*(d-.017)/2,w,.044,.017);
        box(3,x+a*(w-.018)/2,y,z,.018,.044,d-.034);
      }
      for(const b of [-1,1])box(3,x+a*(w/2-.027),.85+h/2,z+b*(d/2-.026),.035,h,.035);
    }
  }
  const centers=[-.902,-.19,.522];
  if(tipo===0){
    // Apples, citrus and aubergines
    for(let k=0;k<3;k++){
      const x=centers[k];crate(x,.465,.68,.714);
      for(let j=0;j<4;j++)for(let i=0;i<4;i++){
        const X=x+(i-1.5)*.148+(rnd()-.5)*.018,Z=.465+(j-1.5)*.153+(rnd()-.5)*.014;
        const r=.061+rnd()*.009;
        if(k===2){
          ball(6,X,.945,Z,.053,.055,.086,7,4,.1,(rnd()-.5)*.46);
          ball(4,X,.956,Z-.068,.033,.031,.028,5,3);
        }else{
          ball(4+k,X,.884+r,Z,r,r*.96,r,7,4);
          if(k===0)rod(0,V(X,.884+1.86*r,Z),V(X+.009,.884+2.18*r,Z),.004,4);
        }
      }
      for(let i=0;i<3;i++){
        const X=x+(i-1)*.142;
        ball(4+k,X,1.043,.416,.065,.061,k===2?.083:.064,7,4);
      }
      tag(x,.99,.765);
    }
  }else if(tipo===1){
    // Ice trays and whole fish
    for(let k=0;k<2;k++){
      const x=-.72+k*1.065;
      box(2,x,.89,.465,1.035,.083,.714);
      box(8,x,.938,.465,1.005,.038,.684);
      for(const a of [-1,1]){
        box(2,x,.955,.465+a*.348,1.035,.072,.018);
        box(2,x+a*.509,.955,.465,.017,.072,.68);
      }
      for(let i=0;i<39;i++)box(8,x+(rnd()-.5)*.937,.963+rnd()*.017,.465+(rnd()-.5)*.61,.045+rnd()*.035,.029,.045,rnd()*.5,rnd()*PI);
      for(let i=0;i<5;i++){
        const X=x+(i-2)*.19,Z=.465+(rnd()-.5)*.045;
        ball(4+k,X,1.008,Z,.078,.057,.206,10,5);
        ball(6,X,1.041,Z-.012,.046,.029,.178,8,4);
        for(const a of [-1,1]){
          ball(4+k,X+a*.035,1.008,Z-.214,.032,.018,.076,6,3,0,-a*.55);
          ball(4+k,X+a*.068,1.012,Z+.01,.025,.014,.063,5,3,0,a*.48);
          ball(7,X+a*.045,1.042,Z+.143,.009,.009,.009,6,3);
        }
        rod(2,V(X-.026,1.009,Z+.198),V(X+.026,1.009,Z+.198),.004,5);
      }
      tag(x,.976,.78);
    }
  }else if(tipo===2){
    // Flower buckets and bouquets
    for(let k=0;k<6;k++){
      const x=centers[k%3],z=k<3?.265:.652;
      rod(2,V(x,.848,z),V(x,1.105,z),.109,10,.151);
      rod(2,V(x,1.093,z),V(x,1.113,z),.158,10,.158,false);
      rod(7,V(x,1.109,z),V(x,1.115,z),.143,10);
      for(let i=0;i<6;i++){
        const a=i*TAU/5+.6*k,r=i===5?0:.123;
        const X=x+r*Math.cos(a),Z=z+r*Math.sin(a),Y=1.32+rnd()*.159+(k<3?.15:0);
        const base=V(x+.35*(X-x),1.11,z+.35*(Z-z)),top=V(X,Y,Z);
        rod(4,base,top,.005,4,.004,false);
        const p=base.clone().lerp(top,.54);
        ball(4,p.x+.027,p.y,p.z,.019,.066,.012,5,3,-.56,a);
        for(let j=0;j<5;j++){
          const b=j*TAU/5;
          ball(5+k%2,X+.029*Math.cos(b),Y+.006,Z+.029*Math.sin(b),.028,.022,.021,5,2,0,-b);
        }
        ball(8,X,Y+.021,Z,.023,.019,.023,5,3);
      }
      if(k>=3)tag(x,1.085,z+.126);
    }
  }else if(tipo===3){
    // Cheese wheels, cut wedges and salami
    for(const x of centers)box(3,x,.872,.47,.676,.048,.696);
    for(let i=0;i<4;i++){
      const x=-1.065+(i%2)*.325,z=.285+Math.floor(i/2)*.342;
      rod(4,V(x,.896,z),V(x,1.005,z),.147,18);
      rod(5,V(x,1.005,z),V(x,1.011,z),.135,18);
      if(i===0)rod(4,V(x,1.011,z),V(x,1.108,z),.13,16);
    }
    function wedge(x,z,a){
      const p=(r,b,y)=>V(x+r*Math.cos(a+b),y,z+r*Math.sin(a+b));
      const A=p(0,0,.896),B=p(0,0,1.004);
      for(let i=0;i<6;i++){
        const b=-.49+i*.98/6,c=b+.98/6;
        const C=p(.22,b,.896),D=p(.22,c,.896),E=p(.22,b,1.004),F=p(.22,c,1.004);
        tri(5,A,C,D);tri(5,B,F,E);quad(4,C,E,F,D);
        if(!i)quad(5,A,B,E,C);
        if(i===5)quad(5,A,D,F,B);
      }
    }
    for(let i=0;i<6;i++)wedge(-.48+(i%3)*.204,.21+Math.floor(i/3)*.312,PI/2);
    for(let i=0;i<5;i++){
      const x=.285+i*.119;
      rod(6,V(x,.956,.213),V(x,.956,.69),.052,10);
      for(const z of [.214,.69])ball(6,x,.956,z,.052,.052,.035,8,3);
      for(const z of [.245,.414,.583,.668])rod(8,V(x,.956,z),V(x,.956,z+.007),.053,9,.053,false);
    }
    for(let i=0;i<4;i++){
      const x=-1.09+i*.204;
      rod(0,V(x,2.184,-.79),V(x,1.985,-.79),.005,5);
      rod(6,V(x,1.632,-.79),V(x,1.987,-.79),.052,10,.044);
      ball(6,x,1.634,-.79,.052,.066,.052,8,4);
      for(let j=0;j<4;j++)rod(8,V(x,1.676+j*.083,-.79),V(x,1.683+j*.083,-.79),.053-j*.002,9,.053-j*.002,false);
    }
    for(const x of centers)tag(x,.904,.78);
  }else if(tipo===4){
    // Bound books and mounted prints
    for(let k=0;k<3;k++){
      const x=centers[k];crate(x,.274,.68,.345,.115);
      for(let i=0;i<10;i++){
        const X=x+(i-4.5)*.059,h=.206+rnd()*.09,m=4+(i+k)%3;
        box(8,X,.884+h/2,.271,.047,h,.218);
        for(const a of [-1,1])box(m,X+a*.025,.884+h/2,.271,.005,h+.01,.232);
        box(m,X,.884+h/2,.386,.055,h+.01,.012);
        box(0,X,.928,.393,.048,.008,.003);
      }
      for(let j=0;j<2;j++){
        const X=x+(j-.5)*.313;
        let y=.848;
        for(let i=0;i<4;i++){
          const h=.025+rnd()*.022,a=(rnd()-.5)*.13,m=4+(i+j+k)%3;
          box(8,X,y+h/2,.65,.25,h,.284,0,a);
          for(const b of [0,h])box(m,X,y+b,.65,.263,.005,.298,0,a);
          box(m,X+.145*Math.sin(a),y+h/2,.65+.145*Math.cos(a),.262,h,.009,0,a);
          y+=h+.005;
        }
      }
      tag(x,.996,.791);
    }
    for(let i=0;i<4;i++){
      const x=-1.017+i*.671;
      for(const a of [-1,1])rod(0,V(x+a*.196,2.18,-.79),V(x+a*.196,1.937,-.79),.004,4);
      box(0,x,1.657,-.79,.476,.569,.024);
      box(8,x,1.657,-.775,.445,.535,.007);
      box(4+i%3,x,1.67,-.769,.363,.399,.005);
      box(8,x,1.592,-.764,.178,.134,.004,.23);
      ball(5,x+.073,1.76,-.763,.054,.054,.004,10,4);
    }
  }else{
    // Garment rail and folded textiles
    rod(2,V(-1.34,1.983,-.59),V(1.34,1.983,-.59),.018,10);
    for(const x of [-1.34,1.34])beam(2,V(x,1.983,-.79),V(x,1.983,-.59),.028,.028);
    for(let i=0;i<6;i++){
      const x=-1.075+i*.43,z=-.59+(i%2)*.055,m=4+i%3;
      const hook=[V(x-.024,1.977,-.59),V(x-.021,2.004,-.59),V(x,2.014,-.59),V(x+.022,2.001,-.59),V(x+.021,1.972,-.59),V(x,1.938,z),V(x,1.897,z)];
      for(let j=1;j<hook.length;j++)rod(2,hook[j-1],hook[j],.004,5,.004,false);
      for(const a of [-1,1])beam(0,V(x,1.897,z),V(x+a*.184,1.816,z),.019,.023);
      const rows=[[1.889,.065],[1.82,.178],[1.682,.151],[1.46,.158],[1.272,.174]];
      const pt=(j,k,a)=>{
        const [y,w]=rows[j],u=k/8*2-1;
        return V(x+u*w,y+.009*Math.cos(k*2.7+j*.4),z+a*(.032+.01*Math.sin(k*2.6+j*.4)+.012*j/4));
      };
      for(let j=0;j<4;j++){
        for(let k=0;k<8;k++){
          quad(m,pt(j,k,1),pt(j+1,k,1),pt(j+1,k+1,1),pt(j,k+1,1));
          quad(m,pt(j,k,-1),pt(j,k+1,-1),pt(j+1,k+1,-1),pt(j+1,k,-1));
        }
        for(const k of [0,8])quad(m,pt(j,k,-1),pt(j+1,k,-1),pt(j+1,k,1),pt(j,k,1));
      }
      for(let k=0;k<8;k++)for(const j of [0,4])quad(m,pt(j,k,-1),pt(j,k,1),pt(j,k+1,1),pt(j,k+1,-1));
      for(const a of [-1,1]){
        box(m,x+a*.174,1.727,z,.117,.198,.087,a*.38);
        beam(8,V(x+a*.023,1.849,z+.046),V(x+a*.065,1.887,z+.036),.015,.009);
      }
    }
    for(let k=0;k<3;k++){
      const x=centers[k];
      for(let j=0;j<2;j++)for(let i=0;i<5;i++){
        const X=x+(j-.5)*.316+(rnd()-.5)*.016,y=.87+i*.044,z=.459+(rnd()-.5)*.017;
        box(4+(k+j+i)%3,X,y,z,.292,.043,.456);
        rod(4+(k+j+i)%3,V(X-.145,y,z+.227),V(X+.145,y,z+.227),.0215,8);
      }
      tag(x,.848,.77);
    }
  }
  const result={};
  let triangles=0;
  for(let i=0;i<names.length;i++){
    const d=data[i],g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(d.p,3));
    g.setAttribute("normal",new T.Float32BufferAttribute(d.n,3));
    g.setAttribute("uv",new T.Float32BufferAttribute(d.u,2));
    triangles+=d.p.length/9;
    result[names[i]]=g;
  }
  if(triangles>9000)throw new RangeError(`bancarella(${tipo}): ${triangles} triangles`);
  return result;
}