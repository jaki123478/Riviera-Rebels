// alberi_mediterranei · modello 3D di ChatGPT Astra
// astra
import { BufferGeometry, Float32BufferAttribute, Vector3 } from "three";

const V = (x=0,y=0,z=0) => new Vector3(x,y,z);
const TAU = Math.PI*2;
const species = [
  [13,.32,5.25,.68,.22],
  [11,.19,1.05,.19,.07],
  [5,.34,3.15,.34,.48],
  [9,.36,4.35,.39,.20],
  [12,.43,5.15,.40,.25]
];

function batch(){
  const p=[],n=[],u=[],c=[];
  function vertex(a,b,s,t,k){
    p.push(a.x,a.y,a.z);
    n.push(b.x,b.y,b.z);
    u.push(s,t);
    c.push(k,k,k);
  }
  function finish(){
    const g=new BufferGeometry();
    for(const [name,data,size] of [
      ["position",p,3],["normal",n,3],["uv",u,2],["color",c,3]
    ]) g.setAttribute(name,new Float32BufferAttribute(data,size));
    g.computeBoundingSphere();
    return g;
  }
  return {vertex,finish};
}

function tube(out,path,radii,sides){
  let last,axis,U,length=0;
  for(let i=0;i<path.length;i++){
    const a=path[i],r=radii[i];
    const lo=Math.max(0,i-1),hi=Math.min(path.length-1,i+1);
    axis=path[hi].clone().sub(path[lo]).normalize();
    if(!U) U=Math.abs(axis.x)<.85?V(1):V(0,0,1);
    U.addScaledVector(axis,-U.dot(axis)).normalize();
    const W=V().crossVectors(axis,U);
    const slope=(radii[lo]-radii[hi])/path[hi].distanceTo(path[lo]);
    if(i) length+=a.distanceTo(path[i-1]);
    const ring=[];
    for(let j=0;j<=sides;j++){
      const angle=TAU*j/sides;
      const d=U.clone().multiplyScalar(Math.cos(angle))
        .addScaledVector(W,Math.sin(angle));
      const q=a.clone().addScaledVector(d,r);
      const normal=d.clone().addScaledVector(axis,slope).normalize();
      ring.push([q,normal,angle*radii[0],length,.87+.11*i/path.length]);
    }
    if(last) for(let j=0;j<sides;j++){
      for(const v of [last[j],last[j+1],ring[j+1],last[j],ring[j+1],ring[j]])
        out.vertex(...v);
    }
    last=ring;
  }
  const end=path[path.length-1];
  for(let j=1;j<sides-1;j++){
    for(const k of [0,j,j+1]){
      const q=last[k][0];
      out.vertex(q,axis,q.x-end.x,q.z-end.z,.86);
    }
  }
}

function card(out,center,right,up,origin,scale,shade,top=1){
  const corners=[[-1,-1,0,0],[1,-1,1,0],[top,1,1,1],[-top,1,0,1]];
  const verts=corners.map(([x,y,s,t])=>{
    const p=center.clone().addScaledVector(right,x).addScaledVector(up,y);
    const d=p.clone().sub(origin);
    d.set(d.x/scale.x,d.y/scale.y,d.z/scale.z);
    const depth=Math.min(1,d.length());
    const normal=d.clone();
    normal.y+=.32;
    if(normal.lengthSq()<1e-8) normal.y=1;
    normal.normalize();
    return [p,normal,s,t,shade*(.58+.29*depth+.13*t)];
  });
  for(const i of [0,1,2,0,2,3]) out.vertex(...verts[i]);
}

export function albero(tipo,livello){
  tipo=Math.max(0,Math.min(4,tipo|0));
  livello=Math.max(0,Math.min(2,livello|0));
  const [H,R,B,F,bend]=species[tipo];
  const wood=batch(),leaf=batch();
  let seed=(0x9e3779b9^Math.imul(tipo+1,0x85ebca6b))>>>0;
  function rand(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  const pine=tipo===0,cy=tipo===1,olive=tipo===2;
  const trunkHeight=H*[.88,.97,.74,.82,.86][tipo];
  function stem(t){
    return V(
      bend*(Math.sin(t*4.3)*.65+t*.55),
      trunkHeight*t,
      bend*(Math.sin(t*5.7+.3)-Math.sin(.3))*.67
    );
  }
  const polar=(a,r,y=0)=>V(Math.cos(a)*r,y,Math.sin(a)*r);
  const crownBase=H*(cy?.075:pine?.69:olive?.29:tipo===3?.34:.32);
  const crownRise=H-crownBase;

  if(livello===2){
    const h=cy?H*.37:crownBase+crownRise*.39;
    const a=stem(h/trunkHeight);
    const ring=[];
    for(let j=0;j<3;j++){
      const d=polar(TAU*j/3,1);
      ring.push([d.clone().multiplyScalar(R*1.25),a.clone().addScaledVector(d,R*.48),d]);
    }
    for(let j=0;j<3;j++){
      const k=(j+1)%3;
      for(const [i,t] of [[j,0],[k,0],[k,1],[j,0],[k,1],[j,1]])
        wood.vertex(ring[i][t],ring[i][2],(i===0&&j===2?3:i)*R*2,t*h,.9);
    }
    const profiles=[
      [[.02,.47,.74,1.26],[.32,.82,1,.88],[.69,1,.76,.34]],
      [[0,.45,.77,1.22],[.36,.79,.96,.58],[.70,1,.63,.055]],
      [[0,.48,.76,1.26],[.29,.82,1,.85],[.67,1,.70,.28]],
      [[0,.49,.79,1.24],[.31,.81,1,.88],[.67,1,.75,.32]],
      [[0,.46,.70,1.37],[.30,.80,1,.84],[.65,1,.72,.24]]
    ][tipo];
    const origin=stem((crownBase+crownRise*.5)/trunkHeight);
    const scale=V(B,crownRise*.5,B);
    for(let i=0;i<3;i++){
      const [bottom,upper,width,taper]=profiles[i];
      for(let j=0;j<3;j++){
        const angle=j*Math.PI/3+i*.37+tipo*.21;
        const center=origin.clone().add(polar(angle+.8,B*.055*Math.sin(j*4+i)));
        center.y=crownBase+crownRise*(bottom+upper)*.5;
        const up=V(0,crownRise*(upper-bottom)*.5,0);
        up.add(polar(angle+1.57,B*(cy?.018:.065)*Math.sin(i+j)));
        card(leaf,center,polar(angle,B*width*(.96+.04*rand())),up,
          origin,scale,.91+.08*rand(),taper);
      }
    }
    return {legno:wood.finish(),foglie:leaf.finish()};
  }

  const near=livello===0;
  const steps=near?6:4;
  const path=[],radii=[];
  for(let i=0;i<=steps;i++){
    const t=i/steps;
    path.push(stem(t));
    radii.push(R*(1-.82*t)*(i===0?1.39:1));
  }
  tube(wood,path,radii,near?10:6);

  const lobes=[];
  for(let i=0;i<8;i++){
    const angle=i*2.39996323+tipo*.83+(rand()-.5)*.33;
    const t=i/7;
    let radius,y,rx,ry;
    if(cy){
      y=crownBase+crownRise*(.115+.77*t);
      radius=B*(.35-.25*t);
      rx=B*(.77-.48*t*t);
      ry=crownRise*(.148-.026*t);
    }else if(pine){
      radius=B*(i===7?.085:.56+.14*rand());
      y=H*(i===7?.907:.797+.059*rand());
      rx=B*(i===7?.49:.39+.075*rand());
      ry=H*(i===7?.093:.088+.026*rand());
    }else{
      const tier=i<5?0:i<7?1:2;
      radius=B*([.58,.35,.075][tier]+.07*rand());
      y=crownBase+crownRise*([.35,.58,.76][tier]+.055*(rand()-.5));
      rx=B*(.405+.092*rand());
      ry=crownRise*([.32,.31,.24][tier]+.035*(rand()-.5));
    }
    const baseT=cy?Math.max(.06,(y-ry*.68)/trunkHeight):
      Math.min(.84,(F+(pine?.115:.23)*t)*H/trunkHeight);
    const start=stem(baseT);
    const center=stem(Math.min(1,y/trunkHeight)).add(polar(angle,radius));
    center.y=y;
    const end=center.clone().add(polar(angle,-rx*.13,-ry*.13));
    const delta=end.clone().sub(start);
    const side=polar(angle+Math.PI*.5,(rand()-.5)*B*(cy?.07:.19));
    const joint=start.clone().addScaledVector(delta,.36)
      .addScaledVector(side,.86);
    joint.y-=Math.min(B*.12,Math.abs(delta.y)*.18);
    const elbow=start.clone().addScaledVector(delta,.73).add(side);
    elbow.y+=B*(olive?.086:.035);
    const rootRadius=R*(1-.82*baseT)*(cy?.48:olive?.83:.72);
    const inset=delta.clone().normalize().multiplyScalar(-rootRadius*.44);
    const root=start.clone().add(inset);
    tube(wood,near?[root,joint,elbow,end]:[root,joint,end],
      near?[rootRadius,rootRadius*.77,rootRadius*.43,rootRadius*.15]:
        [rootRadius,rootRadius*.65,rootRadius*.14],near?6:4);
    lobes.push({center,rx,ry,rz:rx*(.79+.2*rand()),angle});
  }

  const count=near?56:10;
  for(const {center,rx,ry,rz,angle} of lobes){
    const scale=V(rx,ry,rz);
    const phase=rand()*TAU;
    for(let j=0;j<count;j++){
      const v=1-2*(j+.5)/count;
      const a=j*2.39996323+phase;
      const s=Math.sqrt(1-v*v);
      const depth=(near?.61:.44)+rand()*(near?.29:.30);
      const irregular=1+.095*Math.sin(3*a+angle)+.056*Math.cos(5*a-v);
      const offset=V(rx*s*Math.cos(a),ry*v,rz*s*Math.sin(a))
        .multiplyScalar(depth*irregular);
      const p=center.clone().add(offset);
      const yaw=a+(rand()-.5)*1.32;
      const tilt=(rand()-.5)*1.05-v*.68;
      const size=(near?.30:.58)*(.79+.37*rand());
      const right=polar(yaw+Math.PI*.5,rx*size);
      const up=polar(yaw,Math.sin(tilt)*Math.min(rx,ry)*size,
        Math.cos(tilt)*ry*size*(cy?1.25:1.04));
      right.y=ry*size*(rand()-.5)*.39;
      const limit=Math.max(.001,H-p.y);
      const extent=Math.abs(right.y)+Math.abs(up.y);
      if(extent>limit){
        right.y*=limit/extent;
        up.y*=limit/extent;
      }
      card(leaf,p,right,up,center,scale,.87+.13*rand(),.72+.35*rand());
    }
  }
  return {legno:wood.finish(),foglie:leaf.finish()};
}