import * as T from 'three'
import {Batch,TAU,texture,seeded,V} from './geo.js'
import {roadMaterial,cityGlow} from './light.js'
import {D,N,S,XL,stops} from './free.js'
import {clamp} from './race.js'
import {country} from './country.js'
import {EXITS,GAP} from './hills.js'
import {park as openPark,ground,taken,carve,roomsIn} from './solid.js'

const amber=0xffac57,black=0x211c32,cream=0xffe6bc,teal=0x4ffffc
function palmGeometry(){
 const b=new Batch(),r=seeded(623)
 for(let i=0;i<11;i++){
   const trunk=t=>[t*t*.009,t,0]
   b.tube(trunk(i),trunk(i+1),.247-i*.009,.207-i*.009,i%2?0x362033:0x40263a,7,true)
 }
 for(let i=0;i<14;i++){
   const a=i*2.39,h=i%3*1.14+.27,l=4.2-r()*1.34
   const pt=(t,w=0,drop=0)=>[1.1+Math.cos(a)*t*l-Math.sin(a)*w,11+h*t+Math.sin(t*3.35)*1.3-1.6*t*t-drop,Math.sin(a)*t*l+Math.cos(a)*w]
   for(let j=0;j<9;j++){
      const t=j/9
      for(const s of [-1,1]){
        const w=s*(.5+.13*r())*(.5+.5*Math.sin(Math.PI*t))*(1-t*t)
        b.quad(pt(t),pt(t+.12),pt(t+.26,w*.8,.45),pt(t+.136,w,.28),s>0?0x222039:0x13182b,.77+i%4*.19)
        b.tri(pt(t),pt(t+.05),pt(t+.19,w*1.38,.54),0x241933)
      }
   }
 }
 return b.make()
}
function placeTrees(group,trees){
 const base=palmGeometry()
 const mesh=new T.InstancedMesh(base.geometry,base.material,trees.length)
 mesh.frustumCulled=false
 const tmp=new T.Object3D()
 const matrices=trees.map(([x,y,z,s,a],i)=>{
    tmp.position.set(x,y,z);tmp.rotation.y=a;tmp.scale.setScalar(s)
    tmp.updateMatrix();return tmp.matrix.clone()
 })
 group.add(mesh)
 const ahead=V()
 group.userData.cull=cam=>{
   let n=0
   cam.getWorldDirection(ahead)
   for(let i=0;i<trees.length;i++){
     const dx=trees[i][0]-cam.position.x,dz=trees[i][2]-cam.position.z
     if(dx*dx+dz*dz>57000||dx*ahead.x+dz*ahead.z< -12)continue
     mesh.setMatrixAt(n++,matrices[i])
   }
   mesh.count=n;mesh.instanceMatrix.needsUpdate=true
 }
}
function lamp(b,x,y,z,dx,dz){
 const c=0x2b2b2d
 b.box(x,y+3.26,z,.144,6.52,.144,c)
 b.box(x,y+.43,z,.33,.86,.33,c)
 b.tube([x,y+6.46,z],[x+dx*2.1,y+7.13,z+dz*2.1],.091,.082,c,5)
 b.box(x+dx*2.1,y+7.06,z+dz*2.1,.39+Math.abs(dx),.13,.39+Math.abs(dz),0xffcf82)
}
function facade(){
 // Facciata realistica: vetrate a specchio con telaio, illuminate dal sole e dall'HDRI
 const m=new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,roughness:.12,metalness:.0,clearcoat:.6,clearcoatRoughness:.08,envMapIntensity:1.2})
 m.onBeforeCompile=s=>{
  s.uniforms.cityGlow=cityGlow
  s.vertexShader='varying vec3 wpos;varying vec3 wnrm;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nwpos=(modelMatrix*vec4(transformed,1.)).xyz;wnrm=normalize(mat3(modelMatrix)*objectNormal);')
  s.fragmentShader='uniform float cityGlow;varying vec3 wpos;varying vec3 wnrm;\nfloat rnd(vec2 p){return fract(sin(dot(mod(p,1000.),vec2(12.9898,4.212)))*4375.5);}\n'+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
    float sd=abs(wnrm.x);vec2 g=vec2(mix(wpos.x,wpos.z,sd)*.51,wpos.y*.31);vec2 q=fract(g);
    float frame=step(.44,max(abs(q.x-.5),abs(q.y-.5)*1.2));
    float lit=step(.82,rnd(floor(g)+floor(wpos.xz*.01)));
    float roof=step(.6,abs(wnrm.y));
    vec3 glass=mix(vec3(.05,.07,.09),vec3(.11,.12,.13),rnd(floor(g.yx)));
    vec3 conc=vec3(.42,.40,.37)*(.85+.3*vColor.r);
    diffuseColor.rgb=mix(mix(glass,conc,frame),vec3(.32,.31,.30),roof);`)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor=mix(mix(.05,.75,frame),.9,roof);`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    totalEmissiveRadiance+=vec3(1.,.72,.45)*lit*(1.-frame)*(1.-roof)*cityGlow;`)
 }
 return m
}
function tower(f,b,r,x,y,z,w,d,h,feature=false){
 const neon=r()<.5?0x5cddec:0xff9a5c
 const wall=[0x302b50,0x283169,0x432744,0x5c3755,0x1b4051][Math.floor(r()*5)]
 f.box(x,y+h/2,z,w,h,d,wall)
 for(const i of [-1,1])for(const j of [-1,1]){
   b.box(x+i*w*.5,y+h/2,z+j*d*.5,.49,h,.49,0x292239)
   if(feature||r()<.21)b.box(x+i*w*.501,y+h*.63,z+j*d*.501,.52,h*.74,.52,neon)
 }
 b.box(x,y+h,z,w+.6,.63,d+.6,neon)
 b.box(x,y+h+1,z,w*.99,1.46,d*.99,black)
 for(let n=9;n<h-2;n+=feature?16:21)b.box(x,y+n,z,w+.4,.68,d+.4,0x332843)
 if(h>60){
   f.box(x,y+h+3.2,z,w*.64,6.4,d*.69,wall)
   b.box(x,y+h+6.4,z,w*.66,.32,d*.71,neon)
   b.box(x,y+h+10,z,.35,12,.35,black)
   b.box(x,y+h+16,z,.57,.67,.57,0xff4739)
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
function yacht(b,x,z,h){
 b.box(x,.25,z,2.7,.87,8.4,cream,0,true)
 b.box(x,.96,z,1.94,.76,4,0x483954)
 b.box(x,1.44,z,.14+h*.006,h*2,.14,cream)
 b.tri([x,1.42,z-.16],[x,1.42+h,z],[x,1.42,z-3.6],0xf3b599)
 b.tri([x,1.56,z+.23],[x,2+h*.83,z+.15],[x,1.56,z+3.4],0xe8a39b)
}
function skyline(group,r){
 const side=new Batch()
 for(let n=0;n<128;n++){
   const a=n/128*TAU
   if(a>.16&&a<1.6)continue
   const x=Math.sin(a)*970-350,z=-Math.cos(a)*970
   const h=65+Math.sin(a*7)*22+r()*55
   side.box(x,h*.5-5,z,72,h,53,0x493553,a,true)
 }
 group.add(side.make())
}
export function city(group,renderer){
 const r=seeded(1327),b=new Batch(),f=new Batch(),trees=[],lights=[new Batch(),new Batch()]
 const mark=(x,z,w,d,c=0xffebce,y=.015)=>b.quad([x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],c)
 const road=new T.Mesh(new T.PlaneGeometry(-XL+26,S-N+26),roadMaterial())
 road.geometry.attributes.uv.array.forEach((v,i,a)=>a[i]=v*(i%2?(S-N+26):(-XL+26))/10)
 road.position.set(XL/2,0,(S+N)/2);road.rotation.x=-Math.PI/2;road.receiveShadow=true;group.add(road)
 for(let x=XL;x<=0;x+=D)for(let z=N;z<=S;z+=D){
   if(x<0&&z<S){
     const u=x+D/2,v=z+D/2,gap=D-24
     b.box(u,.114,v,gap,.23,gap,0x8f8a84,0,true)
     b.box(u,.24,v,gap-1,.05,gap-1,0x6b6762)
     const park=r()<.1&&x< -D
     if(park){
       b.box(u,.3,v,92,.14,92,0x2f4a2a)
       const own=[]
       for(let j=0;j<16;j++){const t=[u+(r()-.5)*82,.32,v+(r()-.5)*84,.66+r()*.6,r()*6];trees.push(t);own.push([t[0],t[2],.25*t[3]])}
       openPark(u,v,own)
     }else{
       const halls=roomsIn(u,v),free=(side,z,m)=>!halls.some(p=>p.dir===-side&&Math.abs(z-p.z)<9.4+m)
       for(const [cx,cz,hx,hz] of carve(u,v,44.5))b.box(cx,2.58,cz,hx*2,4.7,hz*2,0x4a4642,0,true)
       for(const p of halls)b.box((p.x0+p.x1)/2,4.72,p.z,12.2,.42,19,0x4a4642)
       for(const side of [-1,1]){
         for(let j=-4;j<=4;j++){
          const color=r()>.4?0xff9659:0x2a3950
          const open=free(side,v+j*9.67,0)
          if(open)b.box(u+side*44.6,2.22,v+j*9.67,.24,3.55,7.5,color)
          b.box(u+j*9.67,2.22,v+side*44.6,7.5,3.55,.24,color)
          if(open)b.box(u+side*44.78,2.22,v+j*9.67,.14,3.58,.15,black)
          b.box(u+j*9.67,2.22,v+side*44.78,.15,3.58,.14,black)
          if(open)b.box(u+side*44.81,3.18,v+j*9.67,.15,.13,7.63,black)
          b.box(u+j*9.67,3.18,v+side*44.81,7.63,.13,.15,black)
         }
         b.box(u+side*44.6,4.5,v,1.44,.21,89,amber)
         b.box(u,4.5,v+side*44.6,89,.21,1.44,amber)
       }
       if(x===-D&&z===-2*D){
         for(const j of [-1,1])tower(f,b,r,u+j*24,4.8,v,27,42,85,true)
         f.box(u,68,v,46,8,16,amber)
         b.box(u,64,v,48,1,16.3,amber)
         b.box(u,72,v,48,1,16.3,amber)
       }else for(const i of [-1,1])for(const j of [-1,1]){
          const h= x===-D&&z>=-D&&z<=D?9+14*r():12+Math.pow(r(),1.4)*125
          tower(f,b,r,u+i*22,4.8,v+j*22,24+r()*16,26+r()*14,h)
       }
     }
   }

   for(let axis=0;axis<2;axis++){
     if(axis?x===0:z===S)continue
     const line=(u,v,w,d,c)=>axis?mark(x+v,z+u,d,w,c):mark(x+u,z+v,w,d,c)
     for(const s of [-1,1]){
       line(s*.181,D/2,.137,D-31,0xffaa44)
       line(s*11.54,D/2,.146,D-28)
       for(let n=0;n<10;n++)line(s*5.94,19+n*9.5,.161,4.55)
       for(let n=-9;n<=9;n++)line(n*1.204,s>0?13.5:D-13.5,.61,2.4)
       for(let n=0;n<4;n++){
         const a=24+n*25
         const t=[axis?x+a:x+13.8*s,.21,axis?z+13.8*s:z+a,.8+r()*.54,r()*6]
         if(!taken(t[0],t[2]))trees.push(t)
       }
       if(taken(axis?x+42:x+12.6*s,axis?z+12.6*s:z+42));
       else if(axis)lamp(b,x+42,0,z+12.6*s,0,-s)
       else lamp(b,x+12.6*s,0,z+42,-s,0)
       const t=axis?x+(s>0?D-13:13):x+12.42*s,u=axis?z+12.42*s:z+(s>0?13:D-13)
       b.box(t,3.55,u,.17,7.1,.17,black)
       b.box(t-(axis?0:s*4),7,u-(axis?s*4:0),axis?.17:8.2,.17,axis?8.2:.17,black)
       const lx=t-(axis?0:s*7.6),lz=u-(axis?s*7.6:0)
       b.box(lx,6.53,lz,.63,1.52,.63,black)
       for(let i=0;i<2;i++)lights[i].box(lx,6.53+(i===axis?-.45:.45),lz,axis?.68:.38,.39,axis?.38:.68,i===axis?0x37ffd6:0xff3120)
     }
   }
 }
 b.box(15,-1.62,(S+N)/2,6,3.67,S-N+36,0x7d7670);b.box(15,1,(S+N)/2,.28,.16,S-N+36,black)
 // lato ovest: muretto interrotto dalle tre strade che escono dalla città
 const gate=z=>EXITS.some(e=>Math.abs(z-e)<GAP)
 {let z=N-18;for(const e of [...EXITS,null]){const q=e==null?S+18:e-GAP,l=q-z,m=(z+q)/2;b.box(XL-15,-1.62,m,6,3.67,l,0x7d7670);b.box(XL-15,1,m,.28,.16,l,black);if(e!=null){b.box(XL-15,.6,e-GAP,.6,1.2,.6,0xc69387);b.box(XL-15,.6,e+GAP,.6,1.2,.6,0xc69387)}z=e+GAP}}
 // parapetti anche sugli altri tre lati: la città finisce contro qualcosa di vero
 for(const z of [N-15,S+15]){b.box(XL/2,1,z,-XL+30,.16,.28,black);for(let x=XL-15;x<=15;x+=3)b.box(x,.66,z,.2,.9,.2,0xc69387)}
 for(let z=N-15;z<=S+15;z+=3)if(!gate(z))b.box(XL-15,.66,z,.2,.9,.2,0xc69387)
 for(const z of [N-15,S+15])b.box(XL/2,-1.4,z,-XL+26,3.23,6,0x7d7670)
 for(let z=N-13;z<S+16;z+=6){
   b.box(15,.66,z,.52,1.12,.52,0xc69387)
   for(let j=1;j<12;j++)b.box(15,.6,z+j*.5,.062,.77,.062,black)
   b.box(15,1.29,z,.41,.26,.41,0xffb856)
   if(r()<.14)yacht(b,27+r()*45,z,7+r()*8)
 }
 for(let i=0;i<32;i++){
   const x=36+r()*162,z=-423-r()*220
   tower(f,b,r,x,-2,z,19+r()*32,28,12+r()*100)
 }
 const blocks=f.make(facade())
 group.add(blocks,b.make());placeTrees(group,trees)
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
 return (time,collected)=>{
   signals[0].visible=Math.floor(time/9)%2===0;signals[1].visible=!signals[0].visible
   coins.forEach((c,i)=>{c.visible=!collected?.has(i);c.rotation.y=time*1.75;c.position.y=c.userData.y+2+Math.sin(time*3+i)*.18})
 }
}

export function course(group,t){
 const b=new Batch(),f=new Batch(),trees=[],r=seeded(191+t.id),p=t.sample,L=t.L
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
     band(s,e,k*7.33,k*7.56,0,.24,0x89768c)
     band(s,e,k*7.54,k*7.54,.22,.66,0x463d58)
     band(s,e,k*7.54,k*7.8,.66,.68,0xffd691)
     band(s,e,k*6.86,k*7.34,.011,.014,s%8?0xfe4834:cream)
     band(s,e,k*6.58,k*6.72,.016,.016,0xffe6c6)
     if(s%8)band(s,e,k*2.35,k*2.48,.014,.014,0xffefd8)
     band(s,e,k*7.55,k*7.58,.1,-57,0x4c3a57)
     const urban=t.id===2||s/L>.65&&s/L<.79
     if(k<0||urban||t.id===1&&s>L*.35&&s<L*.56){
       band(s,e,k*7.5,k*25,0,-.8,0x694e5e)
       if(urban&&s%40===0){
         const q=p(s,k*(33+r()*6))
         tower(f,b,r,q.x,q.y-13,q.z,26,26,26+r()*83)
       }
       if(!urban){
         const high=u=>5+(t.id===1?10:1)+(1+Math.cos(u*.035))*7+Math.sin(u*.39)*1.5
         const cliff=0x39263d
         b.quad(pos(s,k*13,-2),pos(e,k*13,-2),pos(e,k*18,high(e)),pos(s,k*18,high(s)),cliff,.7+r()*.55)
         b.quad(pos(s,k*18,high(s)),pos(e,k*18,high(e)),pos(e,k*31,-4),pos(s,k*31,-4),0x6a364b)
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
   if(s%104===0){const q=p(s,48);yacht(b,q.x,q.z,11)}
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
 asphalt(group,v,uv);group.add(b.make(),f.make(facade()));placeTrees(group,trees)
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
