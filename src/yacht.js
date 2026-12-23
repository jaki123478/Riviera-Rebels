import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export function yacht(){
const M=['scafo','bianco','vetro','teak','acciaio','cuscini','grigio','antivegetativa','acqua','luci'].map(()=>[])
const V=(x,y,z)=>new T.Vector3(x,y,z),pi=Math.PI,tau=2*pi,S=Math.sin,C=Math.cos
const rep=(n,f)=>{for(let i=0;i<n;i++)f(i)}
const sides=f=>[-1,1].forEach(f)
function put(m,g,x=0,y=0,z=0,a=0){
 if(g.index)g=g.toNonIndexed()
 for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k)
 if(a)g.rotateY(a)
 g.translate(x,y,z)
 M[m].push(g)
}
function grid(m,n,k,fn,flip=false){
 let p=[],u=[],ix=[],rows=[]
 rep(k+1,j=>{
  let row=[],d=0
  rep(n+1,i=>{
   let q=fn(i/n,j/k,i,j)
   if(i)d+=q.distanceTo(row[i-1])
   row.push(q)
   p.push(...q.toArray())
   u.push(d,j?u[2*((j-1)*(n+1)+i)+1]+q.distanceTo(rows[j-1][i]):0)
   if(i&&j){
    let a=j*(n+1)+i,b=a-1,c=b-n-1,e=a-n-1
    ix.push(...(flip?[c,b,e,b,a,e]:[c,e,b,b,e,a]))
   }
  })
  rows.push(row)
 })
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(u,2))
 g.setIndex(ix);g.computeVertexNormals()
 put(m,g)
}
function box(m,x,y,z,w,h,d,a=0){
 let g=new T.BoxGeometry(w,h,d),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv
 rep(p.count,i=>u.setXY(i,Math.abs(n.getX(i))>.5?p.getZ(i):p.getX(i),Math.abs(n.getY(i))>.5?p.getZ(i):p.getY(i)))
 put(m,g,x,y,z,a)
}
function rod(m,A,B,r=.023,N=6,r2=r){
 let a=V(...A),b=V(...B),v=b.clone().sub(a),l=v.length()
 if(l<.0001)return
 let g=new T.CylinderGeometry(r2,r,l,N,1,true),u=g.attributes.uv
 rep(u.count,i=>u.setXY(i,u.getX(i)*tau*r,u.getY(i)*l))
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()))
 a.lerp(b,.5);put(m,g,a.x,a.y,a.z)
}
function tube(m,pts,r=.03,n=pts.length*2,k=6){
 let c=new T.CatmullRomCurve3(pts.map(p=>V(...p))),g=new T.TubeGeometry(c,n,r,k,false),u=g.attributes.uv,l=c.getLength()
 rep(u.count,i=>u.setXY(i,u.getX(i)*l,u.getY(i)*tau*r))
 put(m,g)
}
function lathe(m,x,y,z,profile,n=16,sx=1,sz=1){
 let g=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n),u=g.attributes.uv
 let d=0
 profile.forEach(([r,h],j)=>{
  if(j)d+=Math.hypot(r-profile[j-1][0],h-profile[j-1][1])
  rep(n+1,i=>u.setXY(i*profile.length+j,tau*r*i/n,d))
 })
 g.scale(sx,1,sz);put(m,g,x,y,z)
}
function drum(m,x,y,z,r,h,n=12){
 lathe(m,x,y,z,[[0,0],[r,0],[r,h],[0,h]],n)
}
function rounded(m,x,y,z,w,h,d,r=.12,a=0,N=3){
 r=Math.min(r,w*.49,d*.49)
 let b=Math.min(h*.28,r*.55),L=4*(N+1)
 function point(i,t,H){
  i%=L
  let j=Math.floor(i/(N+1)),q=j*pi/2+(i%(N+1))*pi/(2*N)
  let X=(j===0||j===3?1:-1)*(w/2-r)+(r-t)*C(q)
  let Z=(j<2?1:-1)*(d/2-r)+(r-t)*S(q)
  return V(x+X*C(a)+Z*S(a),H,z+Z*C(a)-X*S(a))
 }
 let P=[[b,y-h/2],[0,y-h/2+b],[0,y+h/2-b],[b,y+h/2]]
 grid(m,L,3,(u,v,i,j)=>point(i,...P[j]),true)
 for(let s of [-1,1]){
  let H=y+s*h/2
  grid(m,L,1,(u,v,i,j)=>j?V(x,H,z):point(i,b,H),s>0)
 }
}
// Ordinata, semilarghezza, quota della falchetta
const stations=[
 [-19.65,3.55,2.52],[-19.1,3.83,2.55],[-17,4.02,2.59],[-14,4.13,2.63],
 [-11,4.21,2.67],[-8,4.26,2.7],[-5,4.29,2.72],[-2,4.3,2.76],
 [1,4.29,2.81],[4,4.24,2.9],[7,4.12,3.04],[10,3.91,3.22],
 [12.5,3.57,3.43],[15,3.02,3.69],[17,2.32,3.95],[18.6,1.51,4.17],
 [19.8,.81,4.35],[20.6,.31,4.48],[21,.035,4.55]]
function sample(A,t){
 let q=Math.min(A.length-1.000001,Math.max(0,t)*(A.length-1)),i=Math.floor(q),f=q-i
 return A[i].map((b,j)=>{
  let a=A[Math.max(0,i-1)][j],c=A[i+1][j],d=A[Math.min(A.length-1,i+2)][j]
  return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))
 })
}
function hull(t,s,j){
 let [z,w,h]=sample(stations,t),f=Math.max(0,(z-9)/12),a=Math.max(0,(-z-16)/3.65)
 let P=[[0,-1.6],[.26,-1.53],[.52,-1.34],[.72,-1.04],[.84,-.64],[.9,-.22],[.916,-.05],[.925,.075],[.931,.18],[.956,.62],[.984,1.24],[.994,1.39],[.983,1.46],[.991,1.56],[1,h-.22],[.995,h],[.953,h+.035],[.95,h-.16]]
 let [r,y]=P[j],k=Math.max(0,(h-y)/(h+1.6))
 return V(s*w*r*(1-.38*f*f*k),y+.51*a*k+.72*f*f*k,z-2.85*f*f*k+.52*a*k)
}
sides(s=>{
 for(let [m,a,b] of [[7,0,6],[1,6,7],[6,7,8],[0,8,11],[1,11,12],[0,12,15],[1,15,17]])
  grid(m,54,b-a,(t,v,i,j)=>hull(t,s,a+j),s<0)
 grid(0,17,1,(u,v,i,j)=>{
  let p=hull(0,s,i);if(j)p.x=0;return p
 },s<0)
 grid(0,17,1,(u,v,i,j)=>{
  let p=hull(1,s,i);if(j)p.x=0;return p
 },s>0)
 tube(4,stations.map((_,i)=>hull(i/18,s,15).toArray()),.034,44)
 // Oblò incassati nella murata
 for(let [a,b] of [[2.3,4.3],[4.55,6.6],[6.85,8.85],[9.1,10.5],[10.75,11.8]]){
  grid(2,8,1,(t,v)=>{
   let [z,w,h]=sample(stations,(a+(b-a)*t)/18)
   return V(s*(w*.993+.026),1.69+.45*v+.075*Math.max(0,z-4),z)
  },s<0)
 }
})
// Ponti con assi longitudinali
function deck(A,y,h,m=1,wood=true){
 let n=(A.length-1)*3
 const pt=(t,s,H,inset=0)=>{
  let [z,w,r=0]=sample(A,t)
  return V(s*Math.max(.015,w-inset),y+H+r,z)
 }
 sides(s=>{
  grid(m,n,1,(t,v)=>pt(t,s,-h+v*h),s>0)
  grid(m,n,1,(t,v)=>pt(t,s*v,0),s<0)
  grid(m,n,1,(t,v)=>pt(t,s*v,-h),s>0)
  if(wood)grid(3,n,1,(t,v)=>pt(t,s*v,.012,.14),s<0)
 })
 for(let t of [0,1])grid(m,1,1,(u,v)=>pt(t,2*u-1,-h+h*v),t===0)
}
let main=stations.map(([z,w,h])=>[z,w*.95,Math.max(0,h-2.82)*.84])
deck(main,2.42,.25)
let upper=[[-16.9,2.45],[-16.55,3.38],[-15,3.83],[-11,3.97],[-6,3.96],[0,3.84],[5,3.68],[8,3.33],[9.25,2.85],[9.65,1.8]]
let sun=[[-12.6,2.21],[-12.1,3.15],[-10,3.48],[-6,3.53],[-2,3.46],[2,3.21],[4.7,2.91],[5.3,2.38]]
deck(upper,5.48,.31)
deck(sun,8.37,.28)
function rail(A,H,s,n){
 let pts=[]
 rep(n+1,i=>{
  let [z,w,r=0]=sample(A,i/n),x=s*(w-.09),y=H+r
  pts.push([x,y+.91,z])
  rod(4,[x,y,z],[x,y+.91,z],.021,5)
 })
 tube(4,pts,.035,n*2)
 tube(4,pts.map(([x,y,z])=>[x,y-.39,z]),.015,n*2,4)
}
sides(s=>{
 rail(main.slice(0,13),2.44,s,21)
 rail(main.slice(12),2.44,s,9)
 rail(upper,5.5,s,17)
 rail(sun,8.39,s,12)
})
function crossrail(z,w,y){
 rep(7,i=>rod(4,[-w+i*w/3,y,z],[-w+i*w/3,y+.91,z],.02,5))
 for(let h of [.52,.91])rod(4,[-w,y+h,z],[w,y+h,z],h>.7?.035:.016)
}
crossrail(-16.9,2.35,5.5);crossrail(-12.6,2.12,8.39)
// Tuga e vetratura continua
function cabin(A,Y,H){
 let n=(A.length-1)*3
 function p(t,s,v,inset=0){
  let [z,w]=sample(A,t)
  return V(s*(w-.25*v-inset),Y+H*v,z-v*(.32+1.14*t*t))
 }
 sides(s=>{
  for(let [m,a,b,r] of [[1,0,.24,0],[6,.24,.28,.025],[2,.28,.87,.085],[1,.87,1,0]])
   grid(m,n,1,(t,v)=>p(t,s,a+(b-a)*v,r),s>0)
  for(let h of [.28,.87])grid(1,n,1,(t,v)=>p(t,s,h,v*.09),s<0)
  rep(12,i=>{
   let t=i/11
   rod(6,p(t,s,.26,.055).toArray(),p(t,s,.89,.055).toArray(),.044,5)
  })
  for(let t of [0,.12,.87,1]){
   let a=Math.max(0,t-.021),b=Math.min(1,t+.021)
   grid(1,3,1,(u,v)=>p(a+(b-a)*u,s,v,-.015),s>0)
  }
 })
 for(let t of [0,1]){
  for(let [m,a,b] of [[1,0,.25],[2,.25,.89],[1,.89,1]])
   grid(m,12,1,(u,v)=>{
    let q=p(t,2*u-1,a+(b-a)*v)
    q.z+=(t?1:-1)*.34*S(pi*u);return q
   },!t)
  rep(7,i=>{
   let f=v=>{let q=p(t,i/3-1,v);q.z+=(t?1:-1)*.34*S(pi*i/6);return q.toArray()}
   rod(6,f(.24),f(.9),.039,6)
  })
 }
}
cabin([[-11.8,2.81],[-11.15,3.34],[-7,3.48],[-2,3.51],[4,3.43],[8,3.19],[10.7,2.81],[11.4,2.19]],2.42,2.77)
cabin([[-7.6,2.52],[-7,3.01],[-3,3.14],[1,3.12],[4.5,2.98],[6.55,2.58],[7.35,1.92]],5.48,2.62)
sides(s=>{
 grid(1,12,1,(t,v)=>V(s*(3.74-.14*v),2.44+2.75*v,-15.9+5.1*t+2.7*v-.65*S(pi*v)),s>0)
 rounded(1,s*3.48,5.73,5.56,1.19,.54,2.21,.32)
 rounded(6,s*3.53,6.17,5.83,.64,.41,.88,.14)
 box(2,s*3.53,6.39,5.83,.51,.035,.61)
 drum(9,s*3.97,6.02,5.75,.085,.12)
})
// Spiaggetta, portellone e scale
deck([[-21,2.94],[-20.8,3.55],[-20,3.69],[-19.1,3.67]],.48,.28)
box(6,0,1.44,-19.67,4.95,1.84,.12)
box(0,0,1.44,-19.75,4.81,1.69,.09)
box(4,0,2.15,-19.81,1.24,.048,.045)
sides(s=>{
 let path=[]
 rep(10,i=>{
  let t=i/9,x=s*(3.04+.23*S(pi*t)),z=-20.54+2.91*t,y=.49+.194*(i+1)
  box(1,x,y-.107,z,1.05,.212,.39,-s*.2*C(pi*t))
  box(3,x,y+.007,z,.97,.026,.354,-s*.2*C(pi*t))
  path.push([x+s*.48,y+.79,z])
  if(i%3===0)rod(4,[x+s*.48,y,z],path[i])
 })
 tube(4,path,.032,17)
})
box(4,1.43,.58,-21.86,.87,.15,3.85)
box(3,1.43,.67,-21.86,.78,.045,3.78)
rep(4,i=>rod(4,[1.81,.68,-20.1-i*1.17],[1.81,1.44,-20.1-i*1.17]))
rod(4,[1.81,1.44,-20.1],[1.81,1.44,-23.61])
function pad(x,y,z,w,d,a=0){
 rounded(5,x,y,z,w,.21,d,.135,a,2)
}
function chair(x,y,z,a){
 let f=(X,H,Z)=>[x+X*C(a)+Z*S(a),y+H,z+Z*C(a)-X*S(a)]
 for(let s of [-1,1])for(let t of [-1,1])rod(4,f(s*.225,0,t*.225),f(s*.19,.45,t*.19),.021,5)
 rounded(5,x,y+.47,z,.57,.13,.55,.09,a,1)
 let p=f(0,.76,-.24)
 rounded(5,...p,.57,.52,.11,.05,a,1)
}
rounded(3,0,3.21,-14.55,2.09,.12,3.36,.41)
for(let z of [-15.52,-13.58])drum(4,0,2.44,z,.15,.72)
sides(s=>{
 rep(3,i=>chair(s*1.43,2.44,-15.59+i*1.04,-s*pi/2))
 chair(0,2.44,-14.55+s*2.08,s>0?pi:0)
 rounded(1,s*2.55,5.78,-11.43,1.12,.59,4.26,.28)
 rep(3,i=>pad(s*2.48,6.16,-12.8+i*1.37,.98,1.31))
 rounded(5,s*2.98,6.44,-11.43,.23,.69,4.06,.1)
})
rounded(3,0,6.12,-11.45,1.56,.095,2.73,.27)
drum(4,0,5.49,-11.45,.19,.59)
// Prendisole di prua
rounded(1,0,3.32,13.42,5.12,.73,3.57,.49)
rep(5,i=>{
 pad((i-2)*.97,3.79,13.47,.93,3.12)
 rounded(5,(i-2)*.97,3.99,12.25,.9,.29,.59,.13,0,2)
})
rounded(4,0,3.64,16.66,1.54,.12,1.21,.15)
rounded(2,0,3.71,16.66,1.36,.045,1.04,.12)
sides(s=>{
 drum(4,s*.71,3.78,18.05,.26,.23)
 drum(6,s*.71,4.01,18.05,.19,.14)
 drum(4,s*.71,4.15,18.05,.24,.075)
 rod(4,[s*.71,4.05,18.24],[s*.31,4.19,19.75],.047)
})
rod(4,[0,4.04,20.18],[0,5.92,20.49],.036,8,.018)
// Bar e vasca
rounded(1,-1.81,8.93,-2.16,1.23,1.1,4.45,.32)
rounded(3,-1.81,9.52,-2.16,1.52,.11,4.72,.36)
rep(4,i=>{
 let z=-3.78+i*1.08
 drum(4,-.54,8.39,z,.075,.73,8)
 drum(5,-.54,9.12,z,.31,.14)
})
lathe(1,0,8.39,-9.41,[[0,0],[1.51,0],[1.69,.68],[1.64,.82],[1.38,.82],[1.31,.27],[0,.27]],32,1.28,1)
drum(8,0,9.04,-9.41,1.34,.035,32)
M[8].at(-1).scale(1.28,1,1)
sides(s=>{
 rounded(1,s*2.53,8.68,-9.36,.94,.58,3.42,.33)
 pad(s*2.53,9.08,-9.36,.91,3.31)
})
// Albero, radar e fanali
sides(s=>{
 rod(1,[s*2.66,8.39,.12],[s*1.82,11.31,-1.51],.26,10,.19)
 rod(1,[s*2.66,8.39,-2.41],[s*1.82,11.31,-1.51],.18,8,.14)
})
rounded(1,0,11.32,-1.51,4.37,.34,1.11,.36)
sides(s=>{
 lathe(1,s*1.39,11.49,-1.51,[[0,0],[.5,0],[.55,.14],[.54,.43],[.47,.65],[.31,.81],[0,.89]],18)
 rod(4,[s*1.97,11.46,-1.51],[s*2.11,13.46,-1.68],.029,6,.009)
})
rod(1,[0,11.48,-1.51],[0,13.51,-1.96],.18,10,.074)
box(6,0,12.52,-1.76,2.17,.13,.25)
rod(4,[0,13.47,-1.96],[0,14.61,-2.04],.029)
drum(9,0,13.51,-1.96,.098,.14)
drum(4,0,8.38,4.21,.14,.31)
rod(1,[0,8.81,3.94],[0,8.81,4.51],.21,14,.26)
rod(9,[0,8.81,4.51],[0,8.81,4.55],.23,14)
box(9,0,8.81,4.55,.33,.32,.018)
// Gruetta e parabordi
drum(1,2.32,8.38,2.02,.29,.92)
rod(1,[2.32,9.24,2.02],[2.46,9.75,-1.23],.16,8,.095)
rod(4,[2.32,8.89,2.02],[2.41,9.51,.36],.055)
rod(4,[2.46,9.75,-1.23],[2.46,9.12,-1.23],.015)
rep(7,i=>{
 let z=-15+i*4.55,w=sample(stations,(i+2)/18)[1]
 let j=stations.findIndex(p=>p[0]>=z),a=stations[j-1],b=stations[j]
 w=a[1]+(b[1]-a[1])*(z-a[0])/(b[0]-a[0])
 lathe(6,w+.24,.29,z,[[0,0],[.15,.04],[.23,.19],[.23,1.23],[.16,1.39],[0,1.45]],12)
 rod(4,[w+.24,1.73,z],[w-.23,3.35+Math.max(0,z-4)*.073,z],.018,5)
})
return Object.fromEntries(['scafo','bianco','vetro','teak','acciaio','cuscini','grigio','antivegetativa','acqua','luci'].map((k,i)=>[k,mergeGeometries(M[i],false)]))
}
