import * as T from 'three';
import {rb,bx,cy,pl,tex,std,tiled,dice} from './cantiere.js';
import {foto} from './superfici.js';
import woodUrl from './assets/city/legno_d.jpg';
import marbleUrl from './assets/astra/calacatta.jpg';

const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos,cache=new Map();
function geo(k,f){if(!cache.has(k))cache.set(k,f());return cache.get(k)}
const B=(a,b,c)=>geo(`b${a},${b},${c}`,()=>bx(a,b,c)),
C=(a,b,h,n=12)=>geo(`c${a},${b},${h},${n}`,()=>cy(a,b,h,n)),
R=(a,b,c,r)=>geo(`r${a},${b},${c},${r}`,()=>new T.BoxGeometry(a,b,c,2,2,2).applyMatrix4(new T.Matrix4()));
function box(P,m,a,b,c,x,y,z,q=0){P(m,B(a,b,c),x,y,z,q)}
function cyl(P,m,r,h,x,y,z,n=12){P(m,C(r,r,h,n),x,y,z)}
function ring(P,m,r,d,x,y,z,n=24,rx=pi/2){
 P(m,geo(`o${r},${d},${n}`,()=>new T.TorusGeometry(r,d,5,n)),x,y,z,0,rx)
}
// Cuscini con spigoli morbidi a basso numero di facce
function pad(a,b,c,r){
 return geo(`p${a},${b},${c},${r}`,()=>{
  let g=new T.BoxGeometry(a,b,c,3,3,3),v=g.attributes.position,u=new T.Vector3(),w=u.clone();
  for(let i=0;i<v.count;i++){
   u.fromBufferAttribute(v,i);
   for(let [k,d] of [['x',a],['y',b],['z',c]]){
    let t=Math.abs(u[k]);u[k]=Math.sign(u[k])*(t<d*.4?d/2-r:d/2)
   }
   w.set(...['x','y','z'].map((k,j)=>T.MathUtils.clamp(u[k],-([a,b,c][j]/2-r),[a,b,c][j]/2-r)));
   u.sub(w).normalize().multiplyScalar(r).add(w);v.setXYZ(i,u.x,u.y,u.z)
  }
  g.computeVertexNormals();return g
 })
}
// Fascio di aste in una sola geometria
function aste(P,m,key,build,n=6){
 let g=geo('a'+key,()=>{
  let p=[],id=[],V=T.Vector3;
  build((x,y,z,X,Y,Z,r)=>{
   let a=new V(x,y,z),b=new V(X,Y,Z),d=b.clone().sub(a).normalize(),
   u=new V().crossVectors(d,Math.abs(d.y)>.95?new V(1,0,0):new V(0,1,0)).normalize(),
   v=new V().crossVectors(d,u),j=p.length/3;
   for(let i=0;i<n;i++){
    let t=tau*i/n,h=u.clone().multiplyScalar(r*cos(t)).addScaledVector(v,r*sin(t));
    for(let o of [a,b])p.push(o.x+h.x,o.y+h.y,o.z+h.z);
    let k=j+2*i,l=j+2*((i+1)%n);id.push(k,l,k+1,l,l+1,k+1)
   }
  });
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(id);g.computeVertexNormals();return g
 });P(m,g,0,0,0)
}
export function materiali(){
 let rnd=dice(731),vell=tex(256,256,(c,w,h)=>{
  c.fillStyle='#eee4e6';c.fillRect(0,0,w,h);
  for(let i=0;i<22000;i++){
   c.fillStyle=rnd()>.5?'#ffffff38':'#39162620';c.fillRect(rnd()*w,rnd()*h,1,2)
  }
 },true);
 let luce=(c,i)=>std(c,.25,.1,{emissive:c,emissiveIntensity:i});
 return {
  noce:std(0x70412c,.36,.04,{map:foto(woodUrl)}),
  marmo:std(0x28252c,.19,.12,{map:foto(marbleUrl)}),
  oro:std(0xd6a653,.23,.88),ottone:std(0xa97938,.34,.82),
  acciaio:std(0xb7bdc8,.19,.9),alu:std(0x92979e,.33,.78),
  nero:std(0x121118,.35,.32),gomma:std(0x17161a,.78,.03),
  velluto:std(0x71142f,.83,.01,{map:vell,side:T.DoubleSide}),
  bordo:std(0x400c20,.72,.01),specchio:std(0xd6ddea,.075,.98,{side:T.DoubleSide}),
  vetro:std(0xbcd8dd,.12,.17,{transparent:true,opacity:.38,side:T.DoubleSide,depthWrite:false}),
  cristallo:std(0xffeed9,.12,.43,{transparent:true,opacity:.72}),
  bottiglie:[0x183f2b,0x542a13,0x29445e,0x80372b,0x67855c,0xaab5b8].map(c=>std(c,.17,.22)),
  carta:std(0xe4cf9d,.65,.03),striscia:luce(0xffb45c,2.1),
  viola:luce(0x9a32ff,2),lente:luce(0xb781ff,2.8),bulbo:luce(0xffd69a,3.2)
 }
}
export function divano(P,M,l=3.4){
 let a=l/2,w=.63;
 for(let [x,z,b,d] of [[0,-.435,l,.63],...[-1,1].map(s=>[s*(a-w/2),.315,w,.87])]){
  box(P,M.noce,b,.29,d,x,.165,z);box(P,M.oro,b+.006,.025,d+.006,x,.105,z);
  P(M.velluto,pad(b,.19,d,.075),x,.355,z)
 }
 let n=Math.max(4,Math.round((l-.44)/.21)),k=(l-.44)/n;
 for(let i=0;i<n;i++)P(M.velluto,pad(k-.005,.82,.22,.07),-a+.22+k*(i+.5),.74,-.64);
 for(let s of [-1,1]){
  for(let i=0;i<6;i++)P(M.velluto,pad(.22,.82,.205,.07),s*(a-.11),.74,-.415+i*.208);
  for(let i=0;i<2;i++){
   let t=(i+.5)*pi/4;
   P(M.velluto,pad(.16,.82,.21,.065),s*(a-.25+.15*sin(t)),.74,-.5-.15*cos(t),-s*t)
  }
  P(M.velluto,pad(.23,.82,.22,.08),s*(a-.115),.74,.64)
 }
}
export function tavolino(P,M,v=0){
 box(P,M.marmo,1.1,.055,.6,0,.4325,0);
 for(let y of [.065,.397]){
  for(let s of [-1,1]){
   box(P,M.oro,1.02,.024,.024,0,y,s*.255);
   box(P,M.oro,.024,.024,.51,s*.5,y,0)
  }
 }
 for(let x of [-.5,.5])for(let z of [-.255,.255])cyl(P,M.oro,.016,.41,x,.205,z);
 P(M.acciaio,C(.115,.078,.165,20),-.23,.543,0);
 ring(P,M.acciaio,.114,.007,-.23,.626,0);
 cyl(P,M.nero,.105,.004,-.23===0?0:-.23,.629,0);
 P(M.bottiglie[0],C(.038,.044,.14),-.235,.677,0,0,0,.16);
 P(M.bottiglie[0],C(.015,.038,.045),-.25,.765,0,0,0,.16);
 P(M.oro,C(.017,.019,.092),-.261,.831,0,0,0,.16);
 for(let [x,z] of [[.08,.12],[.19,-.085]]){
  cyl(P,M.vetro,.036,.006,x,.464,z);cyl(P,M.vetro,.004,.075,x,.503,z,8);
  P(M.vetro,geo('calice',()=>new T.CylinderGeometry(.033,.016,.09,14,1,true)),x,.585,z);
  ring(P,M.vetro,.033,.0018,x,.63,z,14)
 }
 if(v===1){
  cyl(P,M.oro,.065,.016,.39,.468,.09);cyl(P,M.oro,.009,.18,.39,.56,.09);
  P(M.bulbo,C(.054,.084,.093,16),.39,.676,.09);cyl(P,M.oro,.055,.008,.39,.727,.09)
 }
}
export function sgabello(P,M){
 P(M.velluto,pad(.43,.105,.405,.05),0,.7275,0);
 P(M.velluto,pad(.43,.25,.085,.04),0,.655,-.17);
 cyl(P,M.ottone,.197,.025,0,.663,0,20);
 aste(P,M.oro,'sg',f=>{
  for(let x of [-1,1])for(let z of [-1,1])f(x*.18,0,z*.18,x*.126,.66,z*.126,.014)
 },10);ring(P,M.oro,.225,.011,0,.245,0)
}
export function banco(P,M,l=9.6){
 box(P,M.noce,l-.08,1.02,.63,0,.51,-.04);
 let n=Math.floor(l/.073);
 for(let i=0;i<n;i++)box(P,M.noce,.046,.83,.046,(i+.5)*l/n-l/2,.545,.291);
 for(let y of [.095,.978])box(P,M.oro,l-.06,.032,.05,0,y,.292);
 box(P,M.striscia,l-.05,.018,.037,0,1.011,.32);
 box(P,M.marmo,l,.075,.75,0,1.0625,0);
 P(M.oro,C(.021,.021,l-.12,12),0,.18,.445,0,0,pi/2);
 for(let i=0;i<=Math.ceil(l/1.2);i++)P(M.ottone,C(.014,.014,.18),(.5-i/Math.ceil(l/1.2))*(l-.25),.18,.36,0,pi/2);
 for(let s of [-1,1]){
  let x=s*l*.245;
  cyl(P,M.oro,.042,.34,x,1.27,-.075);
  P(M.oro,C(.037,.037,.39),x,1.42,-.075,0,0,pi/2);
  for(let d of [-.13,0,.13]){
   P(M.acciaio,C(.014,.014,.12,8),x+d,1.42,-.15,0,pi/2);
   cyl(P,M.nero,.013,.105,x+d,1.485,-.189,8);
   cyl(P,M.acciaio,.009,.05,x+d,1.395,-.207,8)
  }
  P(M.acciaio,C(.043,.031,.15),x+.42,1.175,.06);
  P(M.acciaio,C(.022,.044,.044),x+.42,1.272,.06);
  cyl(P,M.acciaio,.023,.025,x+.42,1.306,.06)
 }
}
export function bottigliera(P,M,l=9.6){
 let w=l/3,r=w*.46,rand=dice(104);
 box(P,M.noce,l,2.7,.095,0,1.35,-.177);
 for(let j=0;j<4;j++)box(P,M.noce,.095,2.7,.45,(j-1.5)*w,1.35,0);
 for(let j=-1;j<=1;j++){
  let x=j*w;
  box(P,M.nero,w-.105,2.54,.02,x,1.33,-.12);
  for(let i=0;i<12;i++){
   let t=pi*(i+.5)/12,dx=-r*sin(t),dy=.56*cos(t);
   P(M.noce,B(Math.hypot(dx,dy)*pi/12+.018,.093,.13),x+r*cos(t),2.06+.56*sin(t),.13,0,0,Math.atan2(dy,dx))
  }
  for(let s of [-1,1])box(P,M.oro,.017,2,.021,x+s*r,1.055,.204);
  for(let h of [.46,1.12,1.78]){
   box(P,M.vetro,w-.11,.034,.34,x,h,.043);
   box(P,M.striscia,w-.12,.022,.024,x,h-.025,-.068);
   box(P,M.oro,w-.11,.019,.018,x,h,.211);
   for(let i=0;i<8;i++){
    let k=Math.floor(rand()*5),a=[.049,.057,.046,.061,.052][k],b=[.235,.19,.27,.205,.248][k],
    X=x+(i-3.5)*w*.108+(rand()-.5)*.045,Z=.02+rand()*.1,Y=h+.018;
    let g=geo('vino'+k,()=>new T.LatheGeometry([[a,0],[a,b],[.018,b+.04],[.018,b+.12]].map(p=>new T.Vector2(...p)),6));
    P(M.bottiglie[Math.floor(rand()*6)],g,X,Y,Z);
    box(P,i%3?M.carta:M.oro,a*1.35,.076,.003,X,Y+b*.52,Z+a*.91);
    cyl(P,M.oro,.019,.027,X,Y+b+.116,Z,5)
   }
  }
 }
}
export function consolle(P,M){
 box(P,M.nero,2.6,.98,.79,0,.49,0);box(P,M.marmo,2.6,.07,.8,0,1.015,0);
 for(let y of [.06,.94])box(P,M.oro,2.6,.022,.02,0,y,.401);
 aste(P,M.oro,'sole',f=>{
  for(let i=-12;i<=12;i++){
   let t=i*pi/26,d=Math.min(1.24/Math.max(.01,Math.abs(sin(t))),.84/cos(t));
   f(.12*sin(t),.08+.12*cos(t),.405,d*sin(t),.08+d*cos(t),.405,.009)
  }
 });P(M.oro,C(.13,.13,.025,24),0,.14,.409,0,pi/2);
 for(let s of [-1,1]){
  let x=s*.735;box(P,M.gomma,.66,.055,.55,x,1.078,0);
  cyl(P,M.acciaio,.19,.025,x,1.119,-.042,32);cyl(P,M.nero,.178,.018,x,1.14,-.042,32);
  ring(P,M.viola,.151,.004,x,1.151,-.042);cyl(P,M.alu,.042,.01,x,1.153,-.042);
  for(let i=0;i<6;i++)box(P,i%2?M.viola:M.striscia,.055,.012,.042,x+(i-2.5)*.075,1.112,.205)
 }
 box(P,M.nero,.66,.066,.57,0,1.083,0);
 for(let i=-3;i<=3;i++){
  let x=i*.078;
  for(let j=0;j<3;j++)cyl(P,j===0?M.alu:M.gomma,.019,.032,x,1.132,-.19+j*.072,8);
  box(P,M.alu,.006,.005,.16,x,1.118,.113);box(P,M.acciaio,.043,.023,.025,x,1.132,.12+.055*sin(i*4))
 }
 box(P,M.alu,.385,.017,.24,.31,1.17,-.22);
 P(M.alu,B(.385,.25,.018),.31,1.295,-.35,0,-.16);
 P(M.viola,B(.35,.213,.003),.31,1.295,-.339,0,-.16);
 ring(P,M.gomma,.105,.014,-1.14,1.078,.12,18);
 for(let x of [-1.23,-1.05])cyl(P,M.nero,.052,.059,x,1.092,.15)
}
export function cassa(P,M){
 for(let i=0;i<5;i++){
  let y=.22+i*.44;box(P,M.gomma,.7,.43,.48,0,y,0);
  for(let x of [-.164,.164]){
   P(M.nero,C(.146,.146,.019,20),x,y,.246,0,pi/2);
   ring(P,M.alu,.147,.006,x,y,.254,18,0);
   P(M.gomma,C(.048,.078,.034,14),x,y,.263,0,pi/2)
  }
  box(P,M.oro,.058,.018,.012,0,y-.178,.247)
 }
}
export function traliccio(P,M,l){
 aste(P,M.alu,'tr'+l,f=>{
  let n=Math.min(90,Math.ceil(l/.32)),d=l/n;
  for(let a of [-.13,.13])for(let b of [-.13,.13]){
   f(-l/2,a,b,l/2,a,b,.02);
   if(b>0)for(let i=0;i<n;i++){
    let x=i*d-l/2,t=i%2?.13:-.13;
    f(x,a,t,x+d,a,-t,.009);f(x,t,a,x+d,-t,a,.009)
   }
  }
 })
}
export function cerchio(P,M,r){
 aste(P,M.alu,'ce'+r,f=>{
  let n=Math.min(48,Math.max(16,Math.ceil(tau*r/.36)));
  for(let i=0;i<n;i++){
   let a=tau*i/n,b=tau*(i+1)/n,t=i%2?.13:-.13;
   for(let y of [-.13,.13]){
    for(let d of [r-.13,r+.13])f(d*cos(a),y,d*sin(a),d*cos(b),y,d*sin(b),.019);
    f((r+t)*cos(a),y,(r+t)*sin(a),(r-t)*cos(b),y,(r-t)*sin(b),.009);
    let d=r+y;f(d*cos(a),t,d*sin(a),d*cos(b),-t,d*sin(b),.009)
   }
  }
 },5)
}
export function testa(P,M){
 box(P,M.nero,.34,.085,.25,0,-.043,0);
 for(let s of [-1,1])box(P,M.gomma,.043,.265,.085,s*.145,-.194,0);
 P(M.nero,C(.115,.134,.245,20),0,-.345,0);
 cyl(P,M.alu,.121,.023,0,-.475,0,20);cyl(P,M.lente,.105,.014,0,-.493,0,24)
}
export function sfera(P,M,r=.55){
 let g=geo('sf'+r,()=>{
  let p=[],idx=[],N=28,d=pi/N;
  for(let i=0;i<N;i++){
   let a=(i+.5)*d-pi/2,n=Math.round(2*N*cos(a));
   for(let j=0;j<n;j++){
    let b=tau*j/n,k=p.length/3;
    for(let [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
     let x=u*.475*tau*cos(a)/n,y=v*.475*d;
     p.push(r*((cos(a)-y*sin(a))*sin(b)+x*cos(b)),r*(sin(a)+y*cos(a)),r*((cos(a)-y*sin(a))*cos(b)-x*sin(b)))
    }
    idx.push(k,k+1,k+2,k,k+2,k+3)
   }
  }
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();return g
 });P(M.specchio,g,0,0,0);
 P(M.nero,geo('anima'+r,()=>new T.SphereGeometry(r*.995,24,16)),0,0,0);
 for(let i=0;i<7;i++)P(M.acciaio,geo('maglia',()=>new T.TorusGeometry(.022,.004,4,10)),0,r+i*.033,0,i%2*pi/2)
}
export function palo(P,M,h){
 cyl(P,M.oro,.025,h,0,h/2,0,20);
 for(let y of [.014,h-.014])cyl(P,M.oro,.13,.028,0,y,0,28)
}
export function paletto(P,M){
 P(M.oro,C(.065,.16,.055,24),0,.0275,0);cyl(P,M.oro,.026,.87,0,.48,0,16);
 for(let y of [.095,.865,.91])cyl(P,M.oro,.044,.024,0,y,0);
 P(M.oro,geo('pomo',()=>new T.SphereGeometry(.055,16,10)),0,.945,0)
}
export function cordone(P,M,l){
 P(M.velluto,geo('corda'+l,()=>new T.TubeGeometry(new T.QuadraticBezierCurve3(
 new T.Vector3(-l/2,.9,0),new T.Vector3(0,.9-Math.min(.72,l*.44),0),new T.Vector3(l/2,.9,0)),24,.023,10,false)),0,0,0);
 for(let s of [-1,1])P(M.oro,C(.029,.029,.083),s*(l/2-.032),.878,0,0,0,-s*.98)
}
export function tenda(P,M,h,s=1){
 let y=h*.39,x=s*.385;
 P(M.velluto,geo(`tenda${h},${s}`,()=>{
  let g=new T.PlaneGeometry(1,1,64,24),v=g.attributes.position;
  for(let i=0;i<v.count;i++){
   let u=v.getX(i),t=v.getY(i)+.5,k=Math.pow(Math.max(0,1-Math.abs(t-.39)/.61),2);
   v.setXYZ(i,u*1.1*(1-.76*k)+x*k,t*h,.11*sin(u*tau*9)*(1-.56*k)+.035*cos(t*pi*3))
  }
  g.computeVertexNormals();return g
 }),0,0,0);
 ring(P,M.oro,.146,.012,x,y,0);
 cyl(P,M.oro,.009,.23,x-s*.09,y-.112,.124);
 P(M.oro,C(.021,.047,.12),x-s*.09,y-.28,.124)
}
export function lampadario(P,M){
 cyl(P,M.oro,.011,.57,0,-.285,0);
 for(let j=0;j<3;j++){
  let r=.37-j*.105,y=-.24-j*.19,n=24-j*5;
  ring(P,M.oro,r,.011,0,y,0,32);
  for(let i=0;i<n;i++){
   let t=tau*i/n,x=r*cos(t),z=r*sin(t);
   P(M.cristallo,C(.023,.016,.213,5),x,y-.112,z,t);
   P(M.cristallo,C(.016,.001,.056,5),x,y-.246,z,t);
   if(i%4===0)cyl(P,M.bulbo,.019,.069,x*.82,y+.025,z*.82,8)
  }
 }
}
export function applique(P,M){
 box(P,M.ottone,.16,.5,.026,0,0,.013);
 for(let i=-2;i<=2;i++){
  let h=.43-.048*Math.abs(i);
  cyl(P,M.bulbo,.014,h,i*.028,0,.055,10);
  for(let s of [-1,1])cyl(P,M.oro,.016,.023,i*.028,s*h/2,.055,10)
 }
 for(let y of [-.115,.115])box(P,M.oro,.16,.013,.017,0,y,.076)
}
