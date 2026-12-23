// Coordinate locali in metri, tempo in battiti.
const P=Math.PI,T=2*P,S=Math.sin,C=Math.cos,
mod=(x,n)=>x-n*Math.floor(x/n),
mix=(a,b,k)=>a+(b-a)*k,
ease=t=>t*t*(3-2*t),
vec=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k)),
pair=fn=>[-1,1].map(fn),
rot=([x,y,z],a)=>[x*C(a)+z*S(a),y,z*C(a)-x*S(a)];

// Interpolazione ciclica con velocità nulla agli estremi.
export function ciclo(b,v){
 const i=Math.floor(b);
 return mix(v[mod(i,v.length)],v[mod(i+1,v.length)],ease(b-i))
}
export function passo(b,v,h=.055){
 const i=Math.floor(b),t=b-i,p=v[mod(i,v.length)],
 q=v[mod(i+1,v.length)],k=ease(t);
 return [mix(p[0],q[0],k),.1+(p[0]!==q[0]||p[1]!==q[1]?h*S(P*t)**2:0),mix(p[1],q[1],k)]
}
export function miscela(p,q,k){
 const a=p.A,d=q.A,m=(x,y)=>mix(x,y,k),
 arti=n=>a[n].map((v,i)=>vec(v,d[n][i],k));
 return {x:m(p.x,q.x),z:m(p.z,q.z),a:m(p.a??0,q.a??0),
 A:{giu:1,seat:m(a.seat,d.seat),f:m(a.f,d.f),r:m(a.r,d.r),
 mani:arti('mani'),piedi:arti('piedi'),km:vec(a.km,d.km,k),
 piano:vec(a.piano,d.piano,k)}}
}

const fermi=()=>pair(d=>[d*.13,.1,0]);
function base(b,s,x,z,piedi,altezza=.935,f=.065,r=0){
 const g=.82+.18*s;
 return {x,z,A:{giu:1,seat:altezza-(.032+.012*s)*(.5+.5*C(T*b)),
 f:f+.018*g*C(T*b-.4),r,mani:[],piedi,km:[1,1],piano:[1,1]}}
}
// Bersagli relativi alle spalle, con margine per i gomiti.
function braccia(p,fn){
 const {seat,f,r}=p.A;
 p.A.mani=pair(d=>{
  const [u,v,w]=fn(d),k=Math.min(1,.518/Math.hypot(u,v,w)),
  [x,y,z]=rot([d*.19+u*k,v*k,w*k],r);
  return [p.x+x,seat+.52*C(f)+y,p.z-.52*S(f)+z]
 });
 return p
}
function ritmo(b,s){
 const g=.79+.21*s,t=b-.115-.095*s,
 a=P*t+T*s*.14,j=s<.5?-1:1;
 return {g,t,a,j,h:S(a),c:C(a),l:S(a/2),o:T*s}
}
function lati(b,s){
 const w=.155+.065*s,L=[-.13,0],R=[.13,0],
 l=[-.13-w,0],r=[.13-w,.025],
 piedi=[passo(b,[L,l,l,l]),passo(b,[R,R,r,R])],
 x=ciclo(b,[.072,-w-.065,-w-.065,.072]);
 return base(b,s,x,.012*C(P*b),piedi,.94,.055,.1*S(P*b/2))
}
function disco(b,s){
 const {g,a,h,l}=ritmo(b,s),p=lati(b,s),
 k=(.5-.5*C(P*(b-.055)))**3;
 return braccia(p,d=>[
  d*mix(.115*g+.035*l,-.175,k),
  mix(-.235+.065*h,-.075,k),
  mix(-.22-.045*d*h,-.345,k)])
}
function dito(b,s){
 const {g,t,j,h}=ritmo(b,s),k=.5-.5*C(P*t),
 p=base(b,s,.1*S(P*b/2),0,fermi(),.94,.04,.19*(k-.5)*2);
 return braccia(p,d=>d===1?
 [mix(-.38,.165*g,k),mix(-.29,.465,k),mix(-.235,-.095,k)]:
 [-.085-.04*g*h,-.345+.045*h,-.145-.035*j*h])
}
function rullo(b,s){
 const {g,t,a,l}=ritmo(b,s),k=ciclo(t,[0,0,0,1,1,0,0,0]),
 p=base(b,s,.075*S(P*b/2),.012*l,fermi(),.925,.085,.105*l);
 return braccia(p,d=>{
  const u=T*t+P*(d+1)/2;
  return [d*mix(-.125,.285*g,k),
   mix(-.105+.094*g*S(u),-.055+.055*S(a),k),
   mix(-.305+.085*g*C(u),-.19,k)]
 })
}
function spalle(b,s){
 const {g,a,j,h,c,l}=ritmo(b,s),
 p=base(b,s,.095*S(P*b),.024*C(P*b/2),fermi(),.925,
 .095+.03*l,.19*g*S(P*b+.25*j));
 return braccia(p,d=>[
  d*(.09+.04*C(a/2+d)), -.355+.075*d*g*h,
  -.16-.095*d*g*c-.03*l])
}
function salto(b,s){
 const {g,t,j,h,l}=ritmo(b,s),u=mod(b,1),
 volo=u<.3?0:S(P*(u-.3)/.7)**2,
 piedi=pair(d=>[d*.135,.1+.052*volo,0]),
 p=base(b,s,.035*S(P*b/2),0,piedi,.929,.045,.075*l);
 p.A.seat+=.02*volo;
 return braccia(p,d=>d===j?
 [d*(.105+.045*l),.39+.074*g*S(T*t-P/2),-.115]:
 [d*.135,-.19+.105*g*h,-.23-.05*l])
}
function onda(b,s){
 const {g,t,o}=ritmo(b,s),a=P*t/2+.24*S(o),
 p=base(b,s,.105*S(P*b/2),.012*C(P*b),fermi(),.94,.025,.115*S(a));
 return braccia(p,d=>{
  const u=a-.34*d;
  return [.16*g*S(u)+d*.088,.385+.065*C(u),-.12-.055*S(u)]
 })
}
// Il piede di appoggio resta fermo nello spazio durante la rotazione.
function giro(b,s){
 const {g,t,j,h,l}=ritmo(b,s),ang=i=>j*T*ciclo(i,[0,1/3,2/3,1,1,2/3,1/3,0]),
 a=ang(b),i=Math.floor(b),u=b-i,
 fermo=n=>[1,-1,1,1,-1,1,-1,-1][mod(n,8)]*j,
 punto=(d,n)=>{
  let m=n;
  while(fermo(m-1)===d&&m>n-3)m--;
  return rot([d*.125,.1,0],ang(m))
 },
 piedi=pair(d=>{
  const v=punto(d,i),w=punto(d,i+1),q=vec(v,w,ease(u));
  if(Math.hypot(v[0]-w[0],v[2]-w[2])>.001)q[1]+=.067*S(P*u)**2;
  return rot(q,-a)
 }),
 peso=n=>punto(fermo(n),n),
 [x,,z]=rot(vec(peso(i),peso(i+1),ease(u)),-a),
 p=base(b,s,x*.64,z*.64,piedi,.929,.065,.09*h);
 p.a=a;
 return braccia(p,d=>[d*(.19+.065*g*l),-.16+.065*d*h,-.205-.07*d*l])
}
function twist(b,s){
 const {g,t,j,h,c}=ritmo(b,s),w=.17+.025*s,
 piedi=pair(d=>{
  const v=passo(b,[[d*w,-.05],[d*w,.055],[d*w,-.05],[d*w,.055]],.032);
  return v
 }),
 p=base(b,s,.079*S(P*b),.015*c,piedi,.862,.135,-.255*g*S(P*b+.18));
 return braccia(p,d=>[d*(.155+.045*c),-.21+.075*d*h,-.23+.105*d*g*c])
}
function charleston(b,s){
 const {g,t,j,h,l}=ritmo(b,s),w=.125,
 pieds=pair(d=>{
  const v=[d*w,0],av=[d*w,-.235*g],ar=[d*w,.19*g];
  return passo(b+(d===j?0:2),[v,av,v,v,v,ar,v,v],.082)
 }),
 p=base(b,s,ciclo(b,[-1,-1,1,1,-1,-1,1,1])*.085*j,
 .026*C(P*b/2),pieds,.925,.115,.145*S(P*b/2));
 return braccia(p,d=>{
  const u=d*j*S(P*t/2);
  return [d*(.09+.035*l),-.275+.105*g*u,-.145-.245*g*u]
 })
}
function consoleDJ(b,s){
 const {g,t,a,h,l}=ritmo(b,s),k=ciclo(t,[0,0,0,1,1,1,0,0]),
 p=base(b,s,.033*S(P*b/2),-.035,fermi(),.912,.195,.055*l);
 braccia(p,d=>d<0?
 [mix(.005,-.135,k),mix(.155,.415+.045*h,k),mix(-.065,-.145,k)]:
 [.045,-.31,-.27]);
 p.A.mani[1]=[.19+.075*g*S(a/2)+.025*h,1.05,-.42+.018*C(a)];
 return p
}

export const BALLI={
 passo:{nome:'Passo e battimani',f:disco},
 dito:{nome:'Disco anni Settanta',f:dito},
 rullo:{nome:'Rullo di braccia',f:rullo},
 spalle:{nome:'Gioco di spalle',f:spalle},
 salto:{nome:'Pugno in alto',f:salto},
 onda:{nome:'Onda',f:onda},
 giro:{nome:'Giro in tre passi',f:giro},
 twist:{nome:'Twist',f:twist},
 charleston:{nome:'Charleston',f:charleston},
 console:{nome:'Alla console',f:consoleDJ}
}
