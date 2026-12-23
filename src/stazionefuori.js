import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export function stazione(){
 const nomi='intonaco pietra persiane legno vetro ferro tegole zinco luci giallo'.split(' ')
 const G=Object.fromEntries(nomi.map(k=>[k,[]]))
 const [I,P,S,L,V,F,R,Z,A,Y]=nomi
 const pi=Math.PI,sin=Math.sin,cos=Math.cos
 const rep=(n,f)=>{for(let i=0;i<n;i++)f(i)}
 const vec=(x,y,z)=>new T.Vector3(x,y,z)
 function geo(k,p,u){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2))
  g.computeVertexNormals()
  G[k].push(g)
 }
 function quad(k,a,b,c,d){
  const w=Math.hypot(...a.map((v,i)=>v-b[i])),h=Math.hypot(...a.map((v,i)=>v-d[i]))
  geo(k,[...a,...b,...c,...a,...c,...d],[0,0,w,0,w,h,0,0,w,h,0,h])
 }
 function sol(k,g,x,y,z,rx=0,ry=0,rz=0){
  if(g.index)g=g.toNonIndexed()
  g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z)
  const p=g.attributes.position,n=g.attributes.normal,u=[]
  for(let i=0;i<p.count;i++){
   const a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i)),c=Math.abs(n.getZ(i))
   u.push(a>c?p.getZ(i):p.getX(i),b>Math.max(a,c)?p.getZ(i):p.getY(i))
  }
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2))
  G[k].push(g)
 }
 function box(k,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  sol(k,new T.BoxGeometry(w,h,d),x,y,z,rx,ry,rz)
 }
 function asta(k,a,b,r,n=5,r2=r){
  const v=vec(...b).sub(vec(...a)),m=vec(...a).addScaledVector(v,.5)
  const g=new T.CylinderGeometry(r2,r,v.length(),n,1,true)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(vec(0,1,0),v.normalize()))
  sol(k,g,m.x,m.y,m.z)
 }
 function tornio(k,x,y,z,profilo,n=8){
  sol(k,new T.LatheGeometry(profilo.map(([r,h])=>new T.Vector2(r,h)),n),x,y,z)
 }
 function tubo(k,pts,r,n=5){
  const path=new T.CatmullRomCurve3(pts.map(p=>vec(...p)))
  sol(k,new T.TubeGeometry(path,pts.length*2,r,n,false),0,0,0)
 }
 function arco(k,x,y,z,r,s,d,n=12){
  const pt=(i,t,b)=>[x+t*cos(pi*i/n),y+t*sin(pi*i/n),z-b]
  rep(n,i=>{
   const a=pt(i,r,0),b=pt(i,s,0),c=pt(i+1,s,0),e=pt(i+1,r,0)
   quad(k,a,b,c,e)
   quad(k,e,pt(i+1,r,d),pt(i,r,d),a)
   if(d<.24)quad(k,b,pt(i,s,d),pt(i+1,s,d),c)
  })
 }
 function lastra(k,x,y,z,w,h){
  quad(k,[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z])
 }
 function cornice(x,y,z,w,h){
  for(const s of [-1,1]){
   box(P,x+s*(w/2+.095),y+h/2,z+.065,.19,h,.19)
   box(P,x+s*(w/2+.095),y+h-.08,z+.1,.27,.18,.24)
  }
  box(P,x,y-.055,z+.12,w+.54,.14,.38)
  box(P,x,y+h+.09,z+.09,w+.45,.18,.25)
  box(P,x,y+h+.23,z+.15,w+.65,.1,.38)
 }
 // Muratura continua con imbotti e lunette traforate
 function campata(x,w,y,h,z,r,imposta,porta=false){
  const t=y+h,b=porta?y:y+.88,q=y+imposta,u=z-.34
  for(const s of [-1,1]){
   box(I,x+s*(w/2+r)/2,y+h/2,z-.34,(w/2-r),h,.68)
   box(P,x+s*(r+.09),(b+q)/2,z+.065,.18,q-b,.23)
   box(P,x+s*(r+.09),q-.045,z+.11,.29,.17,.31)
   box(P,x+s*(r+.09),b+.14,z+.09,.26,.28,.27)
   box(L,x+s*(r-.055),(b+q)/2,u+.035,.11,q-b,.12)
  }
  if(b>y){
   box(I,x,(b+y)/2,z-.34,2*r,b-y,.68)
   box(P,x,b-.06,z+.1,2*r+.55,.15,.4)
  }
  const pt=(i,d=0)=>[x+r*cos(pi*i/12),q+r*sin(pi*i/12),z-d]
  rep(12,i=>{
   const a=pt(i),c=pt(i+1)
   quad(I,c,a,[a[0],t,z],[c[0],t,z])
   quad(I,a,c,pt(i+1,.34),pt(i,.34))
   const e=pt(i,.36),f=pt(i+1,.36)
   geo(V,[x,q,u-.02,...e,...f],[0,0,e[0]-x,e[1]-q,f[0]-x,f[1]-q])
  })
  arco(P,x,q,z+.14,r,r+.19,.18)
  arco(L,x,q,u+.08,r-.09,r,.1)
  box(P,x,q+r+.095,z+.19,.25,.35,.27)
  box(L,x,q,u+.055,2*r,.13,.15)
  lastra(V,x,b,u-.025,2*r,q-b)
  box(L,x,(b+q)/2,u+.06,.105,q-b,.14)
  rep(5,i=>{
   const a=(i+1)*pi/6
   asta(L,[x,q,u+.065],[x+(r-.06)*cos(a),q+(r-.06)*sin(a),u+.065],.025,4)
  })
  arco(L,x,q,u+.075,.23,.275,.04,8)
  for(const s of [-1,1]){
   const X=x+s*r/2
   if(porta){
    box(L,X,b+.46,u+.025,r-.1,.92,.13)
    box(L,X,b+.46,u+.105,r-.27,.65,.065)
    box(L,X,b+.46,u+.145,r-.39,.52,.035)
    box(F,x+s*.125,b+1.12,u+.17,.045,.29,.065)
   }
   box(L,X,(porta?b+.92:b+.05),u+.08,r,.105,.13)
   box(L,X,q-.68,u+.055,r,.055,.085)
   box(L,X,(q+(porta?b+.92:b))/2,u+.045,.045,q-(porta?b+.92:b),.075)
  }
 }
 const porte=[]
 rep(5,i=>{
  const x=(i-2)*3.6
  campata(x,3.6,0,5.25,8,1.08,3.25,true)
  porte.push({x,w:2.16,h:4.33})
 })
 // Ali laterali
 for(const s of [-1,1]){
  const X=s*15.5
  rep(4,i=>campata(s*(10.625+i*3.25),3.25,0,4.95,7,.87,3.05))
  box(I,X,2.475,-.62,13,4.95,13.88)
  box(I,X,2.475,6.17,13,4.95,.3)
  box(P,X,.28,7.065,13,.56,.18)
  box(P,X,4.65,7.075,13,.14,.19)
  box(P,X,4.98,-.5,13.3,.24,15.4)
  box(P,X,5.15,-.5,13.55,.12,15.65)
  box(Z,X,5.23,-.5,13.1,.07,15.1)
  for(const x of [s*9.15,s*21.78]){
   box(P,x,2.48,7.105,.4,4.9,.26)
   rep(8,j=>box(P,x,.33+j*.55,7.16,.5,.49,.25))
  }
  // Facciate di testata
  rep(3,i=>{
   const z=-5+i*4.55
   box(P,s*22.08,2.52,z,.2,3.35,2.05)
   box(V,s*22.195,2.49,z,.045,2.92,1.66)
   for(const t of [-1,1])box(S,s*22.24,2.49,z+t*1.25,.12,2.96,.72)
   box(L,s*22.25,2.49,z,.1,2.96,.085)
   box(L,s*22.25,2.83,z,.1,.085,1.72)
   box(P,s*22.18,4.24,z,.38,.16,2.36)
   box(P,s*22.18,.92,z,.38,.16,2.24)
  })
 }
 box(I,0,2.625,-.3,18,5.25,14.9)
 box(I,0,2.625,7.23,18,5.25,.18)
 // Bugnato a corsi sfalsati
 rep(6,i=>{
  const x=-9+i*3.6
  const w=i===0||i===5?.68:1.36
  const X=x+(i===0?.34:i===5?-.34:0)
  rep(8,j=>box(P,X,.245+j*.51,8.045,w-.035,.47,.115))
  box(P,X,.16,8.11,w,.32,.28)
 })
 for(const [y,h,d] of [[4.64,.12,.19],[4.92,.28,.28],[5.16,.13,.48],[5.36,.16,.34]]){
  box(P,0,y,0,18+d,h,16+d)
 }
 // Piano nobile
 box(I,0,7.45,-.29,18,4.3,15.42)
 function finestra(x,bal){
  const y=5.96,h=2.52,w=1.48,z=8
  for(const s of [-1,1]){
   box(I,x+s*1.27,7.45,7.71,1.06,4.3,.58)
   box(L,x+s*.69,y+h/2,7.71,.1,h,.13)
   box(S,x+s*1.13,y+h/2,8.115,.65,h,.13,0,s*.14)
   for(const t of [-1,1])box(S,x+s*1.13+t*.28,y+h/2,8.2,.075,h,.075)
   rep(10,j=>box(S,x+s*1.13,y+.16+j*.242,8.205,.5,.145,.075,.28))
  }
  box(I,x,5.63,7.71,w,.66,.58)
  box(I,x,9.04,7.71,w,1.12,.58)
  lastra(V,x,y,7.64,w,h)
  box(L,x,y+h/2,7.74,.085,h,.13)
  for(const t of [.08,.87,1.72,2.46])box(L,x,y+t,7.74,w,.075,.12)
  cornice(x,y,z,w,h)
  if(bal){
   box(P,x,5.84,8.41,2.54,.18,1.08)
   box(P,x,5.725,8.39,2.36,.075,.95)
   for(const s of [-1,1]){
    box(P,x+s*.82,5.55,8.28,.22,.28,.64)
    asta(F,[x+s*1.12,6.84,8.05],[x+s*1.12,6.84,8.89],.04)
    rep(4,i=>asta(F,[x+s*1.12,5.92,8.15+i*.235],[x+s*1.12,6.84,8.15+i*.235],.022))
   }
   for(const h of [6.02,6.73,6.86])box(F,x,h,8.89,2.32,.055,.065)
   rep(13,i=>{
    const X=x-1.11+i*.185
    asta(F,[X,5.93,8.89],[X,6.85,8.89],.022,5)
    if(i%2)tubo(F,[[X-.14,6.36,8.89],[X,6.65,8.89],[X+.14,6.36,8.89],[X,6.09,8.89],[X-.14,6.36,8.89]],.016,4)
   })
  }
 }
 rep(5,i=>finestra((i-2)*3.6,i%2===0))
 rep(6,i=>{
  const x=(i-2.5)*3.51
  box(P,x,7.4,8.1,.29,3.95,.23)
  for(const [y,w,h] of [[5.56,.46,.24],[5.76,.39,.1],[9.12,.4,.14],[9.28,.54,.16]])box(P,x,y,8.15,w,h,.32)
 })
 for(const [y,w,h] of [[9.45,18.42,.19],[9.65,18.75,.22],[9.83,19.05,.14]])box(P,0,y,0,w,h,w-2)
 rep(29,i=>box(P,-8.82+i*.63,9.43,8.29,.19,.27,.37))
 // Balaustre
 function bala(x,z,dx,dz,y,n){
  const len=Math.hypot(dx,dz),a=Math.atan2(-dz,dx)
  for(const h of [.075,.84])box(P,x+dx/2,y+h,z+dz/2,len+.15,.15,.32,0,a)
  rep(n+1,i=>{
   const X=x+dx*i/n,D=z+dz*i/n
   if(i%6===0||i===n){
    box(P,X,y+.46,D,.39,.93,.39)
    box(P,X,y+.96,D,.49,.12,.49)
   }else tornio(P,X,y,D,[[.104,.14],[.105,.23],[.065,.31],[.096,.48],[.055,.66],[.1,.77]],5)
  })
 }
 for(const s of [-1,1]){
  bala(s*9.25,7.05,s*12.55,0,5.25,24)
  bala(s*21.8,7.05,0,-14.85,5.25,24)
  bala(s*2.15,8.05,s*6.8,0,9.9,12)
 }
 // Padiglione in coppi, colmo e displuvi
 const e=9.48,d=8.48,H=9.98,K=12.9
 for(const s of [-1,1]){
  const a=[-e,H,s*d],b=[e,H,s*d],c=[1,K,0],f=[-1,K,0]
  if(s>0)quad(R,a,b,c,f)
  else quad(R,b,a,f,c)
  const p=[s*e,H,-d],q=[s*e,H,d],r=[s,K,0]
  geo(R,s>0?[...q,...p,...r]:[...p,...q,...r],[0,0,16.96,0,8.48,8.97])
  for(const t of [-1,1])asta(R,[t*e,H,s*d],[t,K,0],.115,7)
  box(Z,0,H,s*d,19.1,.15,.19)
  box(Z,s*e,H,0,.19,.15,17)
  rep(17,i=>{
   const t=(i+1)/18,w=e-(e-1)*t,y=H+(K-H)*t,z=d*(1-t)
   asta(R,[-w,y,s*z],[w,y,s*z],.034,4)
   asta(R,[s*w,y,-z],[s*w,y,z],.034,4)
  })
 }
 asta(R,[-1,K,0],[1,K,0],.14,8)
 for(const x of [-5.25,5.25]){
  box(I,x,10.94,5.46,1.83,1.55,2.6)
  box(P,x,11.02,6.8,1.55,1.33,.16)
  box(V,x,11.02,6.9,1.25,1.06,.07)
  box(L,x,11.02,6.97,.075,1.12,.08)
  box(L,x,11.02,6.97,1.28,.075,.08)
  for(const s of [-1,1])box(R,x+s*.54,11.97,5.6,1.24,.15,3.1,0,0,-s*.43)
  geo(I,[x-1,11.69,6.79,x+1,11.69,6.79,x,12.19,6.79],[0,0,2,0,1,.5])
 }
 // Attico e quadrante
 box(I,0,10.78,7.74,4.16,2.07,1.05)
 box(P,0,11.78,7.81,4.5,.19,1.22)
 for(const s of [-1,1]){
  box(P,s*1.9,10.9,8.33,.29,1.73,.24)
  box(P,s*1.12,12.13,7.8,2.42,.18,1.24,0,0,-s*.288)
 }
 geo(I,[-2.2,11.84,8.32,2.2,11.84,8.32,0,12.5,8.32],[0,0,4.4,0,2.2,.66])
 const orologio={x:0,y:10.91,z:8.52,r:.81}
 sol(P,new T.CylinderGeometry(.99,.99,.22,32),0,10.91,8.36,pi/2)
 sol(A,new T.CylinderGeometry(.815,.815,.055,32),0,10.91,8.485,pi/2)
 sol(F,new T.TorusGeometry(.85,.055,6,32),0,10.91,8.51)
 rep(12,i=>{
  const a=i*pi/6
  box(F,.685*sin(a),10.91+.685*cos(a),8.529,.041,.14,.025,0,0,-a)
 })
 // Pensilina della banchina
 box(P,0,.275,-11,44,.55,6)
 box(Y,0,.559,-13.44,43.9,.018,.14)
 box(P,0,.45,-13.98,44,.18,.1)
 box(I,0,2.55,-7.77,44,4.8,.46)
 rep(13,i=>{
  const x=(i-6)*3.35
  box(P,x,2.35,-8.035,2.08,3.65,.18)
  box(L,x,2.35,-8.14,1.82,3.39,.12)
  box(V,x,2.67,-8.215,1.59,2.47,.05)
  box(L,x,2.67,-8.26,.085,2.51,.075)
  box(L,x,3.17,-8.26,1.62,.085,.075)
 })
 const prof=[[.23,0],[.23,.13],[.18,.19],[.16,.48],[.12,.58],[.095,3.15],[.14,3.26],[.14,3.37],[.23,3.52],[.23,3.61]]
 rep(9,i=>{
  const x=-21+i*5.25,z=-12.63
  tornio(F,x,.55,z,prof,10)
  rep(6,j=>{
   const a=j*pi/3
   asta(F,[x+.115*cos(a),1.14,z+.115*sin(a)],[x+.094*cos(a),3.68,z+.094*sin(a)],.016,4)
  })
  for(const s of [-1,1]){
   tubo(F,[[x,3.25,z],[x+s*.21,3.55,z],[x+s*.55,3.88,z],[x+s*1.12,4.09,z]],.055,5)
   tubo(F,[[x+s*.15,3.64,z],[x+s*.42,3.61,z],[x+s*.54,3.79,z],[x+s*.42,3.87,z]],.034,4)
   box(F,x+s*.68,3.98,z,.31,.095,.105,0,0,s*.47)
  }
  asta(F,[x,3.38,z],[x,4.39,-10.85],.057)
  box(F,x,4.29,-11,.11,.17,6.15,.095)
 })
 box(F,0,4.12,-12.63,44,.19,.18)
 box(Z,0,4.01,-14,44,.17,.23)
 box(F,0,4.55,-8.06,44,.18,.19)
 rep(32,i=>{
  const x=-22+(i+.5)*1.375
  box(V,x,4.36,-11,1.34,.045,6.03,.095)
  box(Z,x-.6875,4.4,-11,.052,.09,6.08,.095)
 })
 for(const z of [-9.55,-11.05,-12.55])box(F,0,4.36+.095*(z+11),z,44,.085,.075)
 // Lanterne, sedute e fioriere
 for(const x of [-9.42,-5.4,5.4,9.42]){
  const z=Math.abs(x)>9?7.2:8.2
  box(F,x,3.27,z,.2,.53,.15)
  tubo(F,[[x,3.15,z],[x,3.45,z+.3],[x,3.55,z+.57],[x,3.38,z+.68]],.035)
  tornio(F,x,2.66,z+.68,[[.04,0],[.19,.13],[.21,.17]],6)
  tornio(A,x,2.66,z+.68,[[.16,.17],[.225,.57]],6)
  tornio(F,x,2.66,z+.68,[[.25,.57],[.25,.61],[.06,.74],[.035,.81]],6)
  rep(6,j=>{
   const a=j*pi/3
   asta(F,[x+.16*sin(a),2.83,z+.68+.16*cos(a)],[x+.225*sin(a),3.23,z+.68+.225*cos(a)],.015,4)
  })
 }
 for(const s of [-1,1]){
  for(const X of [12.25,18.75]){
   const x=s*X
   rep(4,i=>box(L,x,.48,7.83+i*.135,2.36,.075,.11))
   rep(3,i=>box(L,x,.67+i*.17,7.77-i*.035,2.36,.13,.065,-.19))
   for(const a of [-.9,.9]){
    box(F,x+a,.27,8.03,.085,.45,.43)
    box(F,x+a,.74,7.77,.065,.69,.085,-.19)
   }
  }
  for(const X of [9.4,15.5,21.4]){
   const x=s*X
   tornio(P,x,0,8.24,[[.32,0],[.34,.1],[.26,.16],[.29,.28],[.48,.63],[.5,.72],[.41,.74],[.4,.62]],10)
   sol(S,new T.IcosahedronGeometry(.46,0),x,.92,8.24)
   rep(5,i=>{
    const a=2*pi*i/5
    sol(S,new T.IcosahedronGeometry(.29,0),x+.28*cos(a),.84,8.24+.28*sin(a))
   })
  }
 }
 const out={orologio,porte}
 for(const k of nomi){
  out[k]=mergeGeometries(G[k],false)
  for(const g of G[k])g.dispose()
 }
 return out
}
