import * as T from 'three'
import {Batch,TAU,texture,seeded,V} from './geo.js'
import {roadMaterial,cityGlow} from './light.js'
import {D,N,S,XL,stops} from './free.js'
import {clamp} from './race.js'
import {DISEGNI,PARCHI,DIETRO,PORTONE} from './isolati.js'
import {Shell,sagomaPalazzo,building,railing,grounded,SHOP} from './facades.js'
import {botteghe,dividi} from './botteghe.js'
import {HALF} from './rooms.js'
import {tagliati,VARCHI,PALMEB,YACHT,quotaBaia,suBaia} from './baia.js'
import {affissioni} from './affissioni.js'
import {insegne} from './insegne.js'
import {palms,strewn} from './palms.js'
import {furnish} from './furniture.js'
import {country} from './country.js'
import {fleet} from './boats.js'
import {jetty} from './rideshop.js'
import {JETTY} from './rides.js'
import {EXITS,GAP} from './hills.js'
import {plazaAt,GATES,LAMPS,place} from './distributori.js'
import {SCALO,VIA} from './aeroporto.js'
import {felled,park as openPark,ground,taken,carve,roomsIn} from './solid.js'

const black=0x25272a,cream=0xffe6bc
/** palme con la funzione che ogni fotogramma tiene solo quelle in vista */
function placeTrees(group,trees,more=[]){const tick=[palms(group,trees),...more];group.userData.cull=(cam,all)=>tick.forEach(f=>f(cam,all))}
/** lampione stradale: palo rastremato, braccio curvo, armatura a LED (led raccoglie i vetri accesi di notte) */
// chiarore dei lampioni a terra: un alone morbido sotto ogni lampada, acceso di notte
const pools=[]
function glowPools(group){
 const m=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{k:{value:0}},vertexShader:'varying vec2 u;varying float d;void main(){u=uv*2.-1.;vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);d=-p.z;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 u;varying float d;uniform float k;void main(){float r=length(u);if(r>1.)discard;float a=pow(1.-r,1.7)*k*exp(-d*.004);gl_FragColor=vec4(vec3(1.,.8,.58)*a,1.);}'})
 // due fasce: una sulla strada, l'altra più alta sul marciapiede dietro al palo
 const g=new T.BufferGeometry(),P=[],U=[],H=10.5,E=-2.8;for(const [a,b,y] of [[-H,E,.29],[E,H,.03]])for(const [x,z] of [[-H,a],[-H,b],[H,b],[-H,a],[H,b],[H,a]]){P.push(x,y,z);U.push(x/H/2+.5,z/H/2+.5)}
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));const q=new T.InstancedMesh(g,m,pools.length),o=new T.Matrix4()
 pools.forEach(([x,y,z,a],i)=>q.setMatrixAt(i,o.makeRotationY(a).setPosition(x,y,z)));pools.length=0;q.computeBoundingSphere();q.renderOrder=2
 q.onBeforeRender=()=>{m.uniforms.k.value=Math.max(0,cityGlow.value-.5)*.24};group.add(q);return q
}
function lamp(b,x,y,z,dx,dz,led=b){
 pools.push([x+dx*3.4,Math.max(0,y-.2),z+dz*3.4,Math.atan2(dx,dz)])
 const c=0x33383a
 b.tube([x,y,z],[x,y+.9,z],.13,.11,c,8);b.tube([x,y+.9,z],[x,y+5.9,z],.075,.055,c,8);b.box(x,y+.03,z,.36,.06,.36,c)
 let p=[x,y+5.9,z];for(let i=1;i<=5;i++){const a=i/5*Math.PI/2,q=[x+dx*(1-Math.cos(a))*1.3,y+5.9+Math.sin(a)*1.05,z+dz*(1-Math.cos(a))*1.3];b.tube(p,q,.05,.045,c,6);p=q}
 b.tube(p,[x+dx*1.75,y+6.97,z+dz*1.75],.045,.04,c,6)
 b.box(x+dx*2.05,y+6.97,z+dz*2.05,Math.abs(dx)>.5?.86:.3,.1,Math.abs(dx)>.5?.3:.86,0x4b5052)
 led.box(x+dx*2.08,y+6.905,z+dz*2.08,Math.abs(dx)>.5?.62:.2,.03,Math.abs(dx)>.5?.2:.62,0xfff0d2)
}
/** lampioni della città: uno per posto, si possono abbattere. Restituisce la funzione che li fa cadere */
function posts(group,list,bulb,pool){
 const b=new Batch(),l=new Batch();lamp(b,0,0,0,0,1,l);pools.length=0
 const A=new T.InstancedMesh(b.make().geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.55,side:T.DoubleSide}),list.length),B=new T.InstancedMesh(l.make().geometry,bulb,list.length)
 const o=new T.Matrix4(),q=new T.Quaternion(),y=new T.Quaternion(),v=V(0,0,0),one=V(1,1,1),up=V(0,1,0),down=new Map()
 const put=(i,th,dx=0,dz=1)=>{const p=list[i];y.setFromAxisAngle(up,p.a);q.setFromAxisAngle(v.set(dz,0,-dx),th).multiply(y);o.compose(v.set(p.x,.2+(th>.1?.06:0),p.z),q,one);A.setMatrixAt(i,o);B.setMatrixAt(i,th>.3?o.makeScale(0,0,0):o)}
 list.forEach((p,i)=>put(i,0));for(const m of [A,B]){m.frustumCulled=false;group.add(m)}A.castShadow=A.receiveShadow=true
 const index=new Map(list.map((p,i)=>[Math.round(p.x*10)+','+Math.round(p.z*10),i])),keep=[]
 return ()=>{
  let any=false
  for(const [k,f] of felled){const i=index.get(k);if(i==null||f.t>3&&down.has(k))continue
   if(!down.has(k)){pool.getMatrixAt(i,keep[i]=new T.Matrix4());pool.setMatrixAt(i,new T.Matrix4().makeScale(0,0,0));pool.instanceMatrix.needsUpdate=true;down.set(k,i)}
   // cade accelerando, rimbalza una volta e resta a terra piegato
   const t=f.t*(1.05+Math.min(1,f.k/25)),E=1.5,th=t<1?E*t*t:E-.16*Math.abs(Math.sin((t-1)*7))*Math.exp(-(t-1)*4);put(i,th,f.dx,f.dz);any=true}
  for(const [k,i] of down)if(!felled.has(k)){put(i,0);pool.setMatrixAt(i,keep[i]);pool.instanceMatrix.needsUpdate=true;down.delete(k);any=true}
  if(any)A.instanceMatrix.needsUpdate=B.instanceMatrix.needsUpdate=true
 }
}
function asphalt(group,vertices,uv){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.computeVertexNormals()
 const mesh=new T.Mesh(g,roadMaterial())
 mesh.receiveShadow=true;group.add(mesh)
}
function skyline(group,r){
 const side=new Batch()
 for(let n=0;n<128;n++){
   const a=n/128*TAU
   if(a>.16&&a<1.6)continue
   const x=Math.sin(a)*970-350,z=-Math.cos(a)*970
   const h=65+Math.sin(a*7)*22+r()*55
   side.box(x,h*.5-5,z,72,h,53,0x8f979c,a,true)
 }
 group.add(side.make())
}
export function city(group,renderer){
 const boats=[],poles=[];let j0=0
 const r=seeded(1327),b=new Batch(),f=new Shell(),muri=new Shell(),negozi=[],centri=[],angoli=[],pave=new Batch(),led=new Batch(),rails=[],trees=[],lights=[new Batch(),new Batch()]
 const mark=(x,z,w,d,c=0xffebce,y=.015)=>b.quad([x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],c)
 const road=new T.Mesh(new T.PlaneGeometry(-XL+26,S-N+26),roadMaterial())
 road.geometry.attributes.uv.array.forEach((v,i,a)=>a[i]=v*(i%2?(S-N+26):(-XL+26))/10)
 road.position.set(XL/2,0,(S+N)/2);road.rotation.x=-Math.PI/2;road.receiveShadow=true;group.add(road)
 for(let x=XL;x<=0;x+=D)for(let z=N;z<=S;z+=D){
   if(x<0&&z<S){
     const u=x+D/2,v=z+D/2,gap=D-24
     b.box(u,.114,v,gap,.23,gap,0xa5a29b)
     const fuel=plazaAt(u,v)
     if(fuel){ // stazione di servizio: solo il marciapiede attorno, con i passi carrabili sul davanti
      const h=(gap-.7)/2,k=44.4,w=(X0,X1,Z0,Z1)=>{const [a,c]=place(fuel,(X0+X1)/2,(Z0+Z1)/2);pave.box(a,.24,c,Z1-Z0,.05,X1-X0,0xb9b1a6)};w(-h,h,-h,-k);w(-h,-k,-k,k);w(k,h,-k,k);let X=-h;for(const [a,c] of [...(fuel.gates||GATES),[h,h]]){w(X,a,k,h);X=c}
      for(const [X,Z] of fuel.lamps||LAMPS){const [a,c]=place(fuel,X,Z),[e,g]=place(fuel,X,Z+(Z>0?-1:1));const p={x:a,z:c,dx:e-a,dz:g-c};p.a=Math.atan2(p.dx,p.dz);poles.push(p)}
      for(const [X,Z,s,y=.3] of fuel.palms||[]){const [a,c]=place(fuel,X,Z);trees.push([a,y,c,s,X*3.1+Z])}
      if(fuel.kind==='isolato'){ // sagome lontane dei sei palazzi, torre nel cortile
       const s=fuel.dir,rt=seeded(900+fuel.k*37),B=(X,Z,w,d,y,h,st)=>sagomaPalazzo(f,b,u-s*Z,v+s*X,d,w,y,h,st,(fuel.k*7+st*3)%13),G=(x0,x1,z0,z1)=>b.box(u-s*(z0+z1)/2,2.5,v+s*(x0+x1)/2,z1-z0,4.4,x1-x0,0x8f8574)
       DISEGNI[fuel.n].palazzi.forEach(([st,h,X,Z,W,P,g],i)=>{const w=(g%2?P:W)-1.5,d=(g%2?W:P)-1.5;B(X,Z,w,d,4.9,h-5.9,st);if(i)G(X-w/2,X+w/2,Z-d/2,Z+d/2);else{G(X-w/2,PORTONE-3.7,Z-d/2,Z+d/2);G(PORTONE+3.7,X+w/2,Z-d/2,Z+d/2);G(PORTONE-3.7,PORTONE+3.7,Z-d/2,DIETRO-11.4)}})
       if(fuel.torre)building(f,b,rt,u,.3,v,30+rt()*6,30+rt()*8,fuel.torre)
      }
      r();continue}
     pave.box(u,.24,v,gap-.7,.05,gap-.7,0xb9b1a6)
     r();const park=PARCHI.some(([a,c])=>a===u&&c===v)
     if(park){
       b.box(u,.3,v,92,.14,92,0x2f4a2a)
       const own=[]
       for(let j=0;j<16;j++){const t=[u+(r()-.5)*82,.32,v+(r()-.5)*84,.66+r()*.6,r()*6];trees.push(t);own.push([t[0],t[2],.25*t[3]])}
       openPark(u,v,own)
     }else{
       const halls=roomsIn(u,v),free=(side,z,m)=>!halls.some(p=>p.dir===-side&&Math.abs(z-p.z)<9.4+m),seme=Math.abs(Math.round(u*3+v*5))
       for(const [cx,cz,hx,hz] of carve(u,v,43.5)){b.box(cx,2.58,cz,hx*2,4.7,hz*2,0x8f897f)}
       for(const p of halls)b.box((p.x0+p.x1)/2,4.72,p.z,12.2,.42,19,0x8f897f)
       // piano terra: botteghe vere una accanto all'altra (botteghe.js), pilastri d'angolo in pietra e cornicione
       for(const side of [-1,1]){
         for(let j=-4;j<=4;j++)for(const axis of [0,1])if(axis||free(side,v+j*9.67,0)){r();r();r()}
         for(const axis of [0,1]){
          let z0=(axis?u:v)-43.5;const tagli=axis?[]:halls.filter(p=>p.dir===-side).map(p=>p.z).sort((a,b)=>a-b)
          for(const e of [...tagli,null]){const z1=e==null?(axis?u:v)+43.5:e-HALF-.05
           for(const [c,w,k] of dividi(z0,z1,seme+side*11+axis*29+Math.round(z0))){const nx=axis?0:side,nz=axis?side:0,X=axis?c:u+side*44.62,Z=axis?v+side*44.62:c;negozi.push([X,Z,nx,nz,w,k]);muri.wall(X,.24,Z,nx,nz,w,4.48,SHOP,0xb7a68c,k*3.1+j0++%7,w,4.48);centri.push([X,Z])}
           z0=e==null?0:e+HALF+.05}
         }
         for(const s of [-1,1])b.box(u+side*44.2,2.5,v+s*44.2,1.5,4.6,1.5,0xc9bfae)
         for(const [o,h,y] of [[.62,.2,4.86],[.36,.22,4.66]]){b.box(u+side*44.55,y,v,o*2,h,89.1+o*2,0xd9cfbe);b.box(u,y,v+side*44.55,89.1+o*2,h,o*2,0xd9cfbe)}
       }
       pave.box(u,4.97,v,88.6,.06,88.6,0x8d877d)
       // un cartellone ogni tre isolati, di sbieco verso l'incrocio
       const ia=Math.round((u-XL)/D),ib=Math.round((v-N)/D);if((ia*7+ib*5+ia*ib)%5<2){const [e,q]=[[1,1],[-1,1],[1,-1],[-1,-1]][(ia+ib*3)%4];angoli.push([u+e*42.2,5,v+q*42.2,Math.atan2(e,q)])}
       if(x===-D&&z===-2*D){
         for(const j of [-1,1])building(f,b,r,u+j*24,4.98,v,27,42,85,rails,3)
         f.wall(u,60,v+8,0,1,23,9,3,0x4a5a60,2,1.6,3);f.wall(u,60,v-8,0,-1,23,9,3,0x4a5a60,3,1.6,3);b.box(u,59.8,v,24,.6,16.6,0xb9b6ae);b.box(u,69.2,v,24,.6,16.6,0xb9b6ae)
       }else for(const i of [-1,1])for(const j of [-1,1]){
          const h= x===-D&&z>=-D&&z<=D?9+14*r():12+Math.pow(r(),1.4)*125
          building(f,b,r,u+i*22,4.98,v+j*22,24+r()*14,26+r()*12,h,rails)
       }
     }
   }

   for(let axis=0;axis<2;axis++){
     if(axis?x===0:z===S)continue
     const line=(u,v,w,d,c)=>axis?mark(x+v,z+u,d,w,c):mark(x+u,z+v,w,d,c)
     for(const s of [-1,1]){
       line(s*.181,D/2,.137,D-31,0xe9e4d6)
       line(s*11.54,D/2,.146,D-28)
       for(let n=0;n<10;n++)line(s*5.94,19+n*9.5,.161,4.55)
       for(let n=-9;n<=9;n++)line(n*1.204,s>0?13.5:D-13.5,.61,2.4)
       for(let n=0;n<4;n++){
         const a=24+n*25
         const t=[axis?x+a:x+13.8*s,.21,axis?z+13.8*s:z+a,.8+r()*.54,r()*6]
         if(!taken(t[0],t[2]))trees.push(t)
       }
       if(taken(axis?x+42:x+12.6*s,axis?z+12.6*s:z+42));
       else{const p=axis?{x:x+42,z:z+12.6*s,dx:0,dz:-s}:{x:x+12.6*s,z:z+42,dx:-s,dz:0};p.a=Math.atan2(p.dx,p.dz);poles.push(p)}
       const t=axis?x+(s>0?D-13:13):x+12.42*s,u=axis?z+12.42*s:z+(s>0?13:D-13)
       b.box(t,3.55,u,.17,7.1,.17,black)
       b.box(t-(axis?0:s*4),7,u-(axis?s*4:0),axis?.17:8.2,.17,axis?8.2:.17,black)
       const lx=t-(axis?0:s*7.6),lz=u-(axis?s*7.6:0)
       b.box(lx,6.53,lz,.63,1.52,.63,black)
       for(let i=0;i<2;i++)lights[i].box(lx,6.53+(i===axis?-.45:.45),lz,axis?.68:.38,.39,axis?.38:.68,i===axis?0x37ffd6:0xff3120)
     }
   }
 }
 // lungomare: muro in pietra, balaustra di colonnine tornite tra pilastri, corrimano in travertino
 const stone=0xd8cdb9,iron=0x3a3f42,wall=new Batch()
 wall.box(15,-1.62,(S+N)/2,6,3.67,S-N+36,0xb5ab9b)
 pave.box(14.9,.225,(S+N)/2,5.9,.03,S-N+36,0xc2b8a6)
 // la balaustra si apre davanti al pontile delle barche
 for(const [z0,z1] of [...tagliati(N-18,JETTY.z-3),[JETTY.z+3,S+18]]){const z=(z0+z1)/2,l=z1-z0;b.box(15,.33,z,.42,.2,l,stone);b.box(15,1.16,z,.44,.12,l,stone);b.box(15,1.07,z,.32,.07,l,stone)}
 jetty(b,iron)
 // lato ovest: muretto interrotto dalle tre strade che escono dalla città
 const gate=z=>EXITS.some(e=>Math.abs(z-e)<GAP)
 {let z=N-18;for(const e of [...EXITS,null]){const q=e==null?S+18:e-GAP,l=q-z,m=(z+q)/2;b.box(XL-15,-1.62,m,6,3.67,l,0x7d7670);b.box(XL-15,1,m,.28,.16,l,iron);if(e!=null){b.box(XL-15,.6,e-GAP,.6,1.2,.6,stone);b.box(XL-15,.6,e+GAP,.6,1.2,.6,stone)}z=e+GAP}}
 // parapetti anche sugli altri tre lati: la città finisce contro qualcosa di vero
 for(const [z,a,c] of [[N-15,XL-15,15],[S+15,XL-15,VIA.x-VIA.w-.6],[S+15,VIA.x+VIA.w+.6,15]]){b.box((a+c)/2,1,z,c-a,.16,.28,iron);for(let x=a;x<=c;x+=3)b.box(x,.66,z,.2,.9,.2,stone)}for(const s of [-1,1])b.box(VIA.x+s*(VIA.w+.6),.75,S+15,.6,1.5,.6,stone)
 for(let z=N-15;z<=S+15;z+=3)if(!gate(z))b.box(XL-15,.66,z,.2,.9,.2,stone)
 for(const [z,a,c] of [[N-15,XL-13,13],[S+15,XL-13,VIA.x-VIA.w],[S+15,VIA.x+VIA.w,13]])b.box((a+c)/2,-1.4,z,c-a,3.23,6,0x7d7670)
 for(const [X,Z,s,y=.3] of SCALO.palms){const [a,c]=place(SCALO,X,Z);trees.push([a,y,c,s,X*3.1+Z])}
 const turned=[]
 // davanti alla baia si apre sulle passerelle e sul ristorante
 const varco=(z,m)=>VARCHI.some(([p,q])=>z>p+m&&z<q-m)
 for(let z=N-13;z<S+16;z+=6){
   if(!varco(z,1)){b.box(15,.72,z,.56,1.02,.56,stone);b.box(15,1.27,z,.68,.1,.68,stone);b.box(15,1.36,z,.5,.1,.5,stone)}
   if(Math.abs(z+3-JETTY.z)>1&&!varco(z+3,0))for(let j=1;j<14;j++)turned.push([15,.43,z+j*6/14,0,1])
   if(r()<.14){const q=[32+r()*55,z,.75+r()*.5];if(Math.abs(z-JETTY.z)>30&&!(z<-380))boats.push(q)}
 }
 for(const q of YACHT)boats.push(q)
 for(const [x,z,s] of PALMEB)trees.push([x,quotaBaia(x,z),z,s,x*3.1+z])
 for(let i=0;i<32;i++){
   const x=36+r()*162,z=-868-r()*220
   building(f,b,r,x,-2,z,19+r()*32,28,12+r()*100)
 }
 const solidMat=()=>grounded('muro_d',3,.27),bulbs=led.make(new T.MeshStandardMaterial({vertexColors:true,emissive:0xffd9a0,emissiveIntensity:0}))
 const body=b.make(solidMat()),floor=pave.make(grounded('marciapiede_d',4.6,.2)),quay=wall.make(grounded('lastre_d',2.4,.24));floor.receiveShadow=body.receiveShadow=body.castShadow=true
 group.add(f.make(),muri.make(centri),body,floor,quay,bulbs)
 const pillar=new T.LatheGeometry([[.075,0],[.075,.05],[.05,.08],[.045,.13],[.085,.24],[.09,.31],[.06,.44],[.042,.53],[.05,.56],[.07,.6],[.07,.64]].map(p=>new T.Vector2(...p)),12)
 placeTrees(group,trees,[strewn(group,pillar,new T.MeshStandardMaterial({color:0xcfc4b0,roughness:.85}),turned,170),strewn(group,railing().geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.5}),rails,220),botteghe(group,negozi),affissioni(group,angoli),insegne(group),...furnish(group)])
 const signals=lights.map(a=>a.make());group.add(...signals)
 const coins=[]
 for(const [x,z] of stops){
   const coin=new T.Group()
   const ring=new T.Mesh(new T.TorusGeometry(1.45,.113,8,36),new T.MeshBasicMaterial({color:0xffba39}))
   coin.add(ring)
   const stamp=new Batch()
   for(let i=-1;i<=1;i++)stamp.quad([i*.47-.36,-.66,0],[i*.47-.05,-.66,0],[i*.47+.37,.66,0],[i*.47+.05,.66,0],cream)
   coin.add(stamp.make())
   const beam=new T.Mesh(new T.CylinderGeometry(.13,.5,34,8),new T.MeshBasicMaterial({color:0xffb347,transparent:true,opacity:.23,depthWrite:false}))
   beam.position.y=19;coin.add(beam)
   coin.userData.y=ground(x,z);coin.position.set(x,2,z);group.add(coin);coins.push(coin)
 }
 group.userData.land=country(group,renderer)
 for(const p of poles)pools.push([p.x+p.dx*3.4,0,p.z+p.dz*3.4,p.a])
 const glow=glowPools(group),fall=posts(group,poles,bulbs.material,glow);group.add(group.userData.boats=fleet(boats,true))
 return (time,collected)=>{
   fall()
   bulbs.material.emissiveIntensity=Math.max(0,cityGlow.value-.4)*2.6
   signals[0].visible=Math.floor(time/9)%2===0;signals[1].visible=!signals[0].visible
   coins.forEach((c,i)=>{c.visible=!collected?.has(i);c.rotation.y=time*1.75;c.position.y=c.userData.y+2+Math.sin(time*3+i)*.18})
 }
}

export function course(group,t){
 const boats=[]
 const b=new Batch(),f=new Shell(),trees=[],r=seeded(191+t.id),p=t.sample,L=t.L
 const v=[],uv=[]
 const pos=(s,x,y)=>{const a=p(s,x);return [a.x,a.y+y,a.z]}
 function band(s,e,x,X,y,Y,c){
   b.quad(pos(s,x,y),pos(e,x,y),pos(e,X,Y),pos(s,X,Y),c)
 }
 for(let s=0;s<L;s+=4){
   const e=Math.min(s+4,L),a=p(s)
   for(const [u,x] of [[s,-7.55],[s,7.55],[e,7.55],[e,7.55],[e,-7.55],[s,-7.55]]){
     v.push(...pos(u,x,0));uv.push(x/9,u/10)
   }
   for(const k of [-1,1]){
     band(s,e,k*7.33,k*7.56,0,.24,0x9a9a98)
     band(s,e,k*7.54,k*7.54,.22,.66,0xb4b2ac)
     band(s,e,k*7.54,k*7.8,.66,.68,0xd8d5cc)
     band(s,e,k*6.86,k*7.34,.011,.014,s%8?0xfe4834:cream)
     band(s,e,k*6.58,k*6.72,.016,.016,0xffe6c6)
     if(s%8)band(s,e,k*2.35,k*2.48,.014,.014,0xffefd8)
     band(s,e,k*7.55,k*7.58,.1,-57,0x77736c)
     const urban=t.id===2||s/L>.65&&s/L<.79
     if(k<0||urban||t.id===1&&s>L*.35&&s<L*.56){
       band(s,e,k*7.5,k*25,0,-.8,0x8a8172)
       if(urban&&s%40===0){
         const q=p(s,k*(33+r()*6))
         building(f,b,r,q.x,q.y-13,q.z,26,26,26+r()*83)
       }
       if(!urban){
         const high=u=>5+(t.id===1?10:1)+(1+Math.cos(u*.035))*7+Math.sin(u*.39)*1.5
         const cliff=0x6b6256
         b.quad(pos(s,k*13,-2),pos(e,k*13,-2),pos(e,k*18,high(e)),pos(s,k*18,high(s)),cliff,.7+r()*.55)
         b.quad(pos(s,k*18,high(s)),pos(e,k*18,high(e)),pos(e,k*31,-4),pos(s,k*31,-4),0x5d6a44)
       }
     }
     if(s%20===0)b.box(...pos(s,k*7.57,.52),.22,.91,.21,black)
     if((s+12*k)%48===0)lamp(b,...pos(s,k*8,0),-k*Math.cos(a.a),-k*Math.sin(a.a))
     if(s%28===0&&(t.id!==1||r()>.43)){
        trees.push([...pos(s,k*9.63,-.52),.77+r()*.5,r()*TAU])
        b.box(...pos(s,k*9.63,-1.15),3.7,2.1,3.8,black)
     }
     if(a.k*k<-.006&&s%12===0){
       const arrow=(u,y)=>pos(s+u,k*7.21,y)
       b.quad(arrow(-1,.74),arrow(1,.74),arrow(1,2.24),arrow(-1,2.24),black)
       const pivot=(u,y)=>pos(s+u,k*7.17,y)
       for(const y of [.91,2.07])b.quad(pivot(-k*.66,y),pivot(-k*.08,y),pivot(k*.68,1.49),pivot(0,1.49),0xffad27)
     }
   }
   if(s%104===0){const q=p(s,48);boats.push([q.x,q.z,1])}
 }
 for(let i=0;i<24;i++)for(let row=0;row<3;row++)
   band(row*.58,row*.58+.58,(i-12)*.58,(i-11)*.58,.026,.026,(i+row)%2?cream:black)
 for(const s of [0,L*.33,L*.67]){
   for(const k of [-1,1])b.box(...pos(s,k*7.18,3.43),.44,6.86,.52,black)
   const arc=texture(1024,128,(c,w,h)=>{
      c.fillStyle='#161527';c.fillRect(0,0,w,h);c.fillStyle='#ff4932';c.fillRect(0,0,w,8);c.fillRect(0,119,w,9)
      c.font='italic 900 88px Cond';c.fillStyle='#ffeaca';c.textAlign='center'
      c.fillText(!s?'MIDNIGHT  REBELS':'///   '+t.name.toUpperCase()+'   ///',512,94)
   })
   const billboard=new T.Mesh(new T.PlaneGeometry(14.8,1.85),new T.MeshBasicMaterial({map:arc,side:T.DoubleSide}))
   billboard.position.set(...pos(s,0,6.61));billboard.rotation.y=-p(s).a;group.add(billboard)
 }
 asphalt(group,v,uv);group.add(b.make(grounded('muro_d',3,.27)),f.make());placeTrees(group,trees)
 if(boats.length)group.add(group.userData.boats=fleet(boats))
 skyline(group,r)
 return ()=>{}
}

export function trafficModel(color){
 const b=new Batch()
 const roof=color===0x141629?1.57:1.42
 b.box(0,.56,0,1.96,.663,4.24,color,0,true)
 const q=(side,z,h=roof)=>[side*(h<1?.925:.765),h,z]
 b.quad(q(-1,-1.23,.89),q(1,-1.23,.89),q(1,-.48),q(-1,-.48),0x55435b)
 b.quad(q(-1,1.67,.89),q(1,1.67,.89),q(1,.93),q(-1,.93),0x37283d)
 b.box(0,roof,.219,1.58,.075,1.46,color)
 b.box(0,.68,2.124,1.86,.24,.062,black)
 b.box(0,.42,2.128,.48,.19,.09,black)
 b.box(0,.346,-2.131,1.07,.172,.12,black)
 for(const k of [-1,1]){
   b.quad(q(k,-1.23,.89),q(k,1.67,.89),q(k,.93),q(k,-.48),0x19182d)
   b.tube(q(k,-1.23,.89),q(k,-.48),.045,.056,color,4)
   b.tube(q(k,1.67,.89),q(k,.93),.079,.054,color,4)
   b.box(k*.65,.694,2.17,.54,.128,.04,0xff2515)
   b.box(k*.65,.694,2.2,.43,.042,.04,0xff9671)
   b.box(k*.657,.694,-2.13,.53,.154,.04,0xffefa4)
   for(const z of [-1.4,1.4]){
     b.tube([k*.84,.339,z],[k*1.03,.339,z],.342,.342,0x080917,12)
     b.tube([k*1.03,.339,z],[k*1.04,.339,z],.342,.226,0x121323,12)
     b.tube([k*1.04,.339,z],[k*1.05,.339,z],.226,.002,0xb6b0bd,12)
   }
 }
 b.box(0,.02,0,2.17,.03,4.51,0x151321)
 return b.make()
}
