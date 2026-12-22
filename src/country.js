// Grafica della campagna (dati in hills.js): terreno, strade, guardrail, lago, borgo e belvedere.
// I boschi e l'erba sono in woods.js. Texture e massi Poly Haven (CC0): vedi CREDITI.md.
import * as T from 'three'
import {texture,seeded} from './geo.js'
import {roadMaterial,cityGlow} from './light.js'
import {glb} from './draco.js'
import {woods,grass} from './woods.js'
import {photo,std,model,clock} from './landkit.js'
import {heights,hill,roads,along,rails,houses,parapet,fbm,CHURCH,LAKE,VILLAGE,FLATS,CELL,GX,GZ,NX,NZ,EDGE,HALFROAD} from './hills.js'

// ---- superfici con texture a misura reale ----
class Skin{
 constructor(){this.p=[];this.u=[];this.n=[]}
 quad(a,b,c,d,s=1){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),D=new T.Vector3(...d),x=B.clone().sub(A),y=D.clone().sub(A),n=x.clone().cross(y).normalize(),w=x.length()/s,h=y.length()/s
  for(const [q,u,v] of [[a,0,0],[b,w,0],[c,w,h],[a,0,0],[c,w,h],[d,0,h]]){this.p.push(...q);this.u.push(u,v);this.n.push(n.x,n.y,n.z)}
 }
 box(x,y,z,w,h,d,s=1){
  const X=[x-w/2,x+w/2],Y=[y-h/2,y+h/2],Z=[z-d/2,z+d/2]
  this.quad([X[0],Y[0],Z[1]],[X[1],Y[0],Z[1]],[X[1],Y[1],Z[1]],[X[0],Y[1],Z[1]],s);this.quad([X[1],Y[0],Z[0]],[X[0],Y[0],Z[0]],[X[0],Y[1],Z[0]],[X[1],Y[1],Z[0]],s)
  this.quad([X[1],Y[0],Z[1]],[X[1],Y[0],Z[0]],[X[1],Y[1],Z[0]],[X[1],Y[1],Z[1]],s);this.quad([X[0],Y[0],Z[0]],[X[0],Y[0],Z[1]],[X[0],Y[1],Z[1]],[X[0],Y[1],Z[0]],s)
  this.quad([X[0],Y[1],Z[1]],[X[1],Y[1],Z[1]],[X[1],Y[1],Z[0]],[X[0],Y[1],Z[0]],s)
 }
 mesh(mat,shadow=true){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3))
  const m=new T.Mesh(g,mat);m.castShadow=shadow;m.receiveShadow=true;return m
 }
}

// ---- terreno ----
function land(group){
 const g=new T.BufferGeometry(),h=heights(),p=new Float32Array(NX*NZ*3),k=new Float32Array(NX*NZ),ix=[]
 for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){
  const n=j*NX+i,x=Math.min(EDGE,GX+i*CELL),z=GZ+j*CELL;p.set([x,h[n],z],n*3);k[n]=fbm(x*.011+3,z*.011+80)
  if(i<NX-1&&j<NZ-1)ix.push(n,n+NX,n+1,n+1,n+NX,n+NX+1)
 }
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(NX*NZ*2),2));g.setAttribute('wood',new T.BufferAttribute(k,1));g.setIndex(ix);g.computeVertexNormals()
 const mat=std({roughness:.95,map:photo('erba_d'),normalMap:photo('erba_n',false),normalScale:new T.Vector2(.8,.8)}),rock=photo('roccia_d')
 mat.onBeforeCompile=s=>{
  s.uniforms.rock={value:rock}
  s.vertexShader='attribute float wood;varying float vWood;varying vec3 lp;varying vec3 ln;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvWood=wood;lp=position;ln=normal;vMapUv=position.xz*.21;vNormalMapUv=position.xz*.21;')
  s.fragmentShader='uniform sampler2D rock;varying float vWood;varying vec3 lp;varying vec3 ln;\n'+s.fragmentShader
   .replace('#include <map_fragment>',`
    vec3 g1=texture2D(map,lp.xz*.21).rgb,g2=texture2D(map,lp.zx*.037).rgb,g3=texture2D(map,lp.xz*.0071+.3).rgb;
    float far=smoothstep(8.,90.,distance(lp,cameraPosition));
    vec3 grass=mix(g1,g2,.35+.45*far)*(.55+g3.g*1.15);
    // prato verde, sottobosco bruno, cime più secche
    grass=mix(grass*vec3(.66,.86,.42),grass*vec3(.62,.5,.36),smoothstep(.47,.62,vWood));
    grass=mix(grass,grass*vec3(1.25,1.12,.86),smoothstep(35.,95.,lp.y));
    vec3 nn=normalize(ln),an=abs(nn);an/=an.x+an.y+an.z;
    vec3 rk=texture2D(rock,lp.zy*.11).rgb*an.x+texture2D(rock,lp.xz*.11).rgb*an.y+texture2D(rock,lp.xy*.11).rgb*an.z;
    rk=mix(rk,texture2D(rock,lp.xz*.019).rgb,.35*far);rk=mix(rk,vec3(dot(rk,vec3(.33))),.5)*vec3(.98,.94,.88);
    float steep=smoothstep(.86,.70,nn.y+(g2.g-.3)*.22);
    float bank=1.-smoothstep(${(LAKE.y+.1).toFixed(2)},${(LAKE.y+1.1).toFixed(2)},lp.y);
    bank*=1.-step(${(LAKE.r+30).toFixed(1)},distance(lp.xz,vec2(${LAKE.x.toFixed(1)},${LAKE.z.toFixed(1)})));
    diffuseColor.rgb*=mix(mix(grass,rk,steep),vec3(.30,.25,.18)*(.6+g1.r),bank);`)
 }
 const m=new T.Mesh(g,mat);m.receiveShadow=true;group.add(m)
}

// ---- strade ----
function tarmac(group){
 const v=[],uv=[],ix=[],edge=new Skin(),paint=new Skin()
 roads.forEach((r,ri)=>{
  const base=v.length/3,n=(r.p.length-1)*3+1,st=r.step/3,lift=.012+ri*.004
  for(let i=0;i<n;i++){
   const c=along(r,i<n-1?i*st:r.len-1e-4),cs=Math.cos(c.a),sn=Math.sin(c.a)
   for(const k of [-HALFROAD,0,HALFROAD]){v.push(c.x+cs*k,c.y+lift,c.z+sn*k);uv.push(k/5,i*st/5)}
   if(i<n-1)for(const q of [0,1]){const a=base+i*3+q;ix.push(a,a+1,a+3,a+1,a+4,a+3)}
  }
  const at=(s,k,y=0)=>{const c=along(r,s);return [c.x+Math.cos(c.a)*k,c.y+lift+y,c.z+Math.sin(c.a)*k]}
  const other=s=>{const [x,,z]=at(s,0);return roads.some((o,oi)=>oi!==ri&&o.p.some(p=>Math.abs(p[0]-x)<11&&Math.abs(p[1]-z)<11))}
  for(let i=0;i<n-1;i++){
   const s=i*st,e=(i+1)*st-1e-4
   for(const k of [-1,1]){
    const [ax,,az]=at(s,8.3*k),[bx,,bz]=at(e,8.3*k),A=[ax,hill(ax,az)+.02,az],B=[bx,hill(bx,bz)+.02,bz]
    if(k<0)edge.quad(A,at(s,-HALFROAD),at(e,-HALFROAD),B,3);else edge.quad(at(s,HALFROAD),A,B,at(e,HALFROAD),3)
   }
   if(other(s+3))continue
   const line=(k,w,s,e)=>paint.quad(at(s,k-w,.012),at(s,k+w,.012),at(e,k+w,.012),at(e,k-w,.012))
   line(-5.62,.07,s,e);line(5.62,.07,s,e)
   // mezzeria: tratteggiata in rettilineo, continua in curva
   const d=along(r,e+6).a-along(r,s-6).a,bend=Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))>.2
   if(bend||i%6<2)line(0,.065,s,e)
  }
 })
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals()
 const m=new T.Mesh(g,roadMaterial(false));m.receiveShadow=true;group.add(m)
 group.add(edge.mesh(std({map:photo('roccia_d'),normalMap:photo('roccia_n',false),color:0x9c958a,side:T.DoubleSide,roughness:1}),false))
 group.add(paint.mesh(std({color:0xd9d6cc,roughness:.7,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}),false))
 // guardrail in lamiera a doppia onda
 const steel=std({color:0xa9afb3,metalness:.75,roughness:.42,side:T.DoubleSide}),wave=new T.Shape(),W=[[0,-.155],[.05,-.12],[.05,-.05],[0,-.02],[0,.02],[.05,.05],[.05,.12],[0,.155],[-.015,.155],[.032,.11],[.032,.06],[-.018,.03],[-.018,-.03],[.032,-.06],[.032,-.11],[-.015,-.155]]
 W.forEach(([x,y],i)=>i?wave.lineTo(x,y):wave.moveTo(x,y))
 const bar=new T.ExtrudeGeometry(wave,{depth:6.25,bevelEnabled:false,steps:1}).translate(0,.62,-3.12),post=new T.BoxGeometry(.09,1.1,.12).translate(-.09,.25,0)
 const d=new T.Object3D(),R=[bar,post].map(q=>{const i=new T.InstancedMesh(q,steel,rails.length);i.castShadow=true;i.frustumCulled=false;group.add(i);return i})
 // la faccia ondulata guarda verso la strada
 rails.forEach(([x,z,a,y,pitch,e],i)=>{d.position.set(x,y,z);d.rotation.set(e>0?-pitch:pitch,-a+(e>0?Math.PI:0),0,'YXZ');d.updateMatrix();for(const q of R)q.setMatrixAt(i,d.matrix)})
}

// ---- lago ----
function lake(group){
 const n=256,wave=texture(n,n,c=>{
  const im=c.createImageData(n,n),f=(x,y)=>{let h=0;for(const [a,b,k,p] of [[2,1,1,0],[-1,3,.8,1],[4,-2,.5,2],[3,5,.4,4],[-6,2,.3,1.5],[7,6,.22,3],[-5,9,.18,5]])h+=Math.sin((x*a+y*b)/n*6.2832+p)*k;return h}
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)im.data.set([128+(f(x+1,y)-f(x-1,y))*190,128+(f(x,y+1)-f(x,y-1))*190,255,255],(y*n+x)*4)
  c.putImageData(im,0,0)
 })
 wave.colorSpace=T.NoColorSpace;wave.wrapS=wave.wrapT=T.RepeatWrapping;wave.repeat.set(26,26)
 const m=new T.Mesh(new T.CircleGeometry(LAKE.r+14,72),new T.MeshPhysicalMaterial({color:0x123a40,roughness:.07,metalness:0,ior:1.33,normalMap:wave,normalScale:new T.Vector2(.22,.22),envMapIntensity:1.3}))
 m.rotation.x=-Math.PI/2;m.position.set(LAKE.x,LAKE.y,LAKE.z);m.receiveShadow=true;group.add(m)
 return t=>wave.offset.set(t*.012%1,t*.007%1)
}

// ---- borgo e belvedere ----
function borgo(group){
 const wall=[new Skin(),new Skin(),new Skin(),new Skin()],roof=new Skin(),glass=new Skin(),wood=new Skin(),stone=new Skin(),dark=new Skin(),r=seeded(9),Y=VILLAGE.y-.1
 const face=(W,a,b,c,n,h)=>{for(const q of [a,b,c]){W.p.push(...q);W.u.push(q[h]/3,q[1]/3);W.n.push(...n)}}
 const gable=(x,z,w,d,h,W)=>{
  const o=.55,rise=d*.27,Z=[z-d/2,z+d/2],X=[x-w/2,x+w/2],lo=Y+h-rise*o/(d/2),up=.14,hi=Y+h+rise
  face(W,[X[0],Y+h,Z[0]],[X[0],Y+h,Z[1]],[X[0],hi,z],[-1,0,0],2);face(W,[X[1],Y+h,Z[1]],[X[1],Y+h,Z[0]],[X[1],hi,z],[1,0,0],2)
  const l=X[0]-o,q=X[1]+o,f=Z[1]+o,b=Z[0]-o
  roof.quad([l,lo+up,f],[q,lo+up,f],[q,hi+up,z],[l,hi+up,z],2.4);roof.quad([q,lo+up,b],[l,lo+up,b],[l,hi+up,z],[q,hi+up,z],2.4)
  // sottotetto e gronde in legno
  wood.quad([q,lo,f],[l,lo,f],[l,hi,z],[q,hi,z]);wood.quad([l,lo,b],[q,lo,b],[q,hi,z],[l,hi,z])
  wood.quad([l,lo,f],[q,lo,f],[q,lo+up,f],[l,lo+up,f]);wood.quad([q,lo,b],[l,lo,b],[l,lo+up,b],[q,lo+up,b])
  for(const s of [l,q])for(const e of [f,b])wood.quad([s,lo,e],[s,hi,z],[s,hi+up,z],[s,lo+up,e])
 }
 for(const [x,z,w,d,h,k,side] of houses){
  const W=wall[k],f=-side
  W.box(x,Y+h/2,z,w,h,d,3);gable(x,z,w,d,h,W);stone.box(x,Y+.3,z,w+.14,.6,d+.14,2)
  const n=Math.max(2,Math.floor(w/3)),floors=Math.round((h-.4)/2.7),door=Math.floor(r()*n)
  for(let j=0;j<floors;j++)for(let i=0;i<n;i++){
   const u=x-w/2+(i+.5)*w/n,v=Y+1.55+j*2.7
   for(const b of [f,-f]){
    const q=z+b*(d/2+.02)
    if(!j&&i===door&&b===f){wood.box(u,Y+1.15,q,1.15,2.3,.1);stone.box(u,Y+2.38,q,1.6,.2,.16);stone.box(u,Y+.1,q+b*.3,1.7,.2,.7);continue}
    glass.box(u,v,q,.95,1.35,.05);wood.box(u,v,q+b*.03,.06,1.35,.05);wood.box(u,v,q+b*.03,.95,.06,.05);stone.box(u,v-.76,q+b*.08,1.25,.1,.26)
    for(const s of [-1,1])dark.box(u+s*.76,v,q+b*.06,.52,1.42,.06)
   }
  }
  const cy=Y+h+d*.27*.7;stone.box(x+w*.28,cy+.5,z+d*.15,.7,1.7,.7,2);roof.box(x+w*.28,cy+1.4,z+d*.15,.95,.12,.95,2)
 }
 {// chiesa col campanile
  const {x,z,w,d,h}=CHURCH,rise=3.4,Z=z+d/2,B=z-d/2,W=wall[2],l=x-w/2,q=x+w/2,hi=Y+h+rise+.12
  W.box(x,Y+h/2,z,w,h,d,3);face(W,[l,Y+h,Z],[q,Y+h,Z],[x,hi-.12,Z],[0,0,1],0);face(W,[q,Y+h,B],[l,Y+h,B],[x,hi-.12,B],[0,0,-1],0)
  roof.quad([q+.5,Y+h-.2,Z+.4],[q+.5,Y+h-.2,B-.4],[x,hi,B-.4],[x,hi,Z+.4],2.4);roof.quad([l-.5,Y+h-.2,B-.4],[l-.5,Y+h-.2,Z+.4],[x,hi,Z+.4],[x,hi,B-.4],2.4)
  wood.box(x,Y+1.7,Z+.04,2.2,3.4,.12);stone.box(x,Y+3.5,Z+.06,2.8,.26,.24)
  for(const s of [-1,1]){stone.box(x+s*1.25,Y+1.7,Z+.06,.28,3.4,.22);for(const e of [-5,0,5])glass.box(x+s*(w/2+.02),Y+5.4,z+e,.06,2.6,.9)}
  stone.box(x,Y+.12,Z+1,4,.24,2)
  const tx=x+8,tz=z+5;W.box(tx,Y+8,tz,4.6,16,4.6,3)
  for(const a of [-1,1])for(const b of [-1,1])W.box(tx+a*1.95,Y+17.4,tz+b*1.95,.7,2.8,.7,3)
  stone.box(tx,Y+16.05,tz,5,.25,5);stone.box(tx,Y+18.9,tz,5,.25,5);dark.box(tx,Y+17.6,tz,.9,1.1,.9)
  const t=[tx,Y+22.2,tz],c=[[-2.6,2.6],[2.6,2.6],[2.6,-2.6],[-2.6,-2.6]].map(([a,b])=>[tx+a,Y+19,tz+b]);for(let i=0;i<4;i++)roof.quad(c[i],c[(i+1)%4],t,t,2.4)
  dark.box(tx,Y+22.9,tz,.08,1.5,.08);dark.box(tx,Y+23.2,tz,.6,.08,.08)
  const rose=new T.Mesh(new T.CircleGeometry(1.15,32),new T.MeshStandardMaterial({color:0x24303c,roughness:.15,emissive:0xffb868,emissiveIntensity:.4}));rose.position.set(x,Y+7.3,Z+.03);group.add(rose)
  const rim=new T.Mesh(new T.TorusGeometry(1.2,.13,10,36),std({color:0xb3a894}));rim.position.set(x,Y+7.3,Z+.04);group.add(rim)
 }
 // selciato ai lati della via, sagrato e piazzale del belvedere
 const pave=new Skin(),slab=(x0,x1,z0,z1,y)=>pave.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],1.5),yv=VILLAGE.y+.005,V=FLATS[1]
 slab(VILLAGE.x0+5,VILLAGE.x1-5,VILLAGE.z-14.8,VILLAGE.z-6.3,yv);slab(VILLAGE.x0+5,VILLAGE.x1-5,VILLAGE.z+6.3,VILLAGE.z+14.8,yv)
 slab(CHURCH.x-9,CHURCH.x+13,CHURCH.z+CHURCH.d/2,VILLAGE.z-14.8,yv);slab(V[0]-V[2]+.5,V[0]+13,V[1]-14,V[1]+V[3],80);{const g=FLATS[2];slab(g[0]-6,g[0]+g[2]-1,g[1]-g[3]+1,g[1]+g[3]-1,g[4]+.03)}
 for(const [x,z,w,l] of parapet){stone.box(x,80.35,z,w*2,.9,l*2,2);stone.box(x,80.85,z,w*2+.14,.12,l*2+.14,2)}
 const N=n=>photo(n+'_n',false),rock=o=>std({map:photo('pietra_d'),normalMap:N('pietra'),...o})
 const tint=[0xd9a86a,0xc98a72,0xffffff,0xe6d6b4];wall.forEach((w,i)=>group.add(w.mesh(i===2?rock({}):std({map:photo('intonaco_d'),color:tint[i]}))))
 group.add(roof.mesh(std({map:photo('tegole_d'),normalMap:N('tegole'),color:0xb98f7c,side:T.DoubleSide})),wood.mesh(std({color:0x4b3422,side:T.DoubleSide})),dark.mesh(std({color:0x2f4a3a})),stone.mesh(rock({color:0xcfc8bc})),pave.mesh(rock({color:0xa7a096}),false))
 const pane=new T.MeshStandardMaterial({color:0x1b242c,roughness:.08,metalness:.1,emissive:0xffb060,emissiveIntensity:0});group.add(glass.mesh(pane))
 // lampioni in ferro
 const iron=std({color:0x1b1d1f,metalness:.6,roughness:.45}),bulb=new T.MeshStandardMaterial({color:0xfff0d0,emissive:0xffc070,emissiveIntensity:1}),spots=[[-1640,80,-219],[-1612,80,-219]],d=new T.Object3D()
 for(let x=VILLAGE.x0+16;x<VILLAGE.x1-14;x+=24)for(const s of [-1,1])spots.push([x+(s>0?12:0),VILLAGE.y,VILLAGE.z+s*7.6])
 for(const [g,m,y] of [[new T.CylinderGeometry(.05,.08,3.5,10),iron,1.75],[new T.CylinderGeometry(.13,.17,.5,10),iron,.25],[new T.CylinderGeometry(.2,.13,.42,6),bulb,3.7],[new T.ConeGeometry(.27,.2,6),iron,4.02]]){
  const i=new T.InstancedMesh(g,m,spots.length);i.castShadow=m===iron;spots.forEach(([x,b,z],k)=>{d.position.set(x,b+y,z);d.updateMatrix();i.setMatrixAt(k,d.matrix)});i.computeBoundingSphere();group.add(i)
 }
 // cartelli: a = direzione di marcia di chi legge
 const sign=(txt,x,z,a,color)=>{
  const tex=texture(1024,256,c=>{c.fillStyle='#fff';c.fillRect(0,0,1024,256);c.fillStyle=color;c.fillRect(12,12,1000,232);c.fillStyle='#fff';c.font='700 118px Base, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,512,134,940)})
  const g=new T.Group();g.position.set(x,hill(x,z),z);g.rotation.y=-a
  const f=new T.Mesh(new T.PlaneGeometry(3.4,.85),std({map:tex,roughness:.5}));f.position.set(0,2.35,.04);g.add(f)
  const back=new T.Mesh(new T.BoxGeometry(3.44,.89,.05),iron);back.position.y=2.35;g.add(back)
  for(const s of [-1.2,1.2]){const p=new T.Mesh(new T.CylinderGeometry(.045,.045,2.8,8),iron);p.position.set(s,1.4,0);p.castShadow=true;g.add(p)}
  group.add(g)
 }
 const W=-Math.PI/2,blue='#1f4f9c',grey='#2a2f36'
 sign('PASSO DEL FALCO ↑',-932,-9.6,W,blue);sign('← BORGO PINETA',-952,-9.6,W,blue);sign('LAGO SMERALDO →',-932,362,W,blue)
 sign('BORGO PINETA',-1119,140.2,W,grey);sign('BORGO PINETA',-1344,159,-W,grey);sign('BELVEDERE',-1586,-229,W+.6,'#6b4426');sign('RIVA NOVA →',-1009.8,34,0,blue)
 glb.load(model('painted_wooden_bench'),q=>{
  for(const [x,z,a] of [[-1642,-226,-1.57],[-1642,-240,-1.57],[-1632,-219.5,Math.PI],[-1622,-219.5,Math.PI],[-1212,140.6,Math.PI],[-1190,140.6,Math.PI],[-1260,159.4,0],[-1165,159.4,0]]){const o=q.scene.clone();o.position.set(x,hill(x,z)+.05,z);o.rotation.y=a;o.scale.setScalar(1.35);o.traverse(m=>{m.castShadow=m.receiveShadow=true});group.add(o)}
 })
 return ()=>{pane.emissiveIntensity=Math.max(0,cityGlow.value-.3)*.75;bulb.emissiveIntensity=.2+cityGlow.value*3}
}

/** Aggiunge la campagna alla scena; restituisce l'aggiornamento per fotogramma (telecamera, tempo) */
export function country(group,renderer){
 const all=new T.Group();group.add(all);land(all);tarmac(all)
 const a=lake(all),b=borgo(all),c=woods(all,renderer),e=grass(all)
 return (cam,t)=>{clock.value=t;a(t);b();const out=cam.position.x<EDGE+45;c(cam,out);e(cam,out)}
}
