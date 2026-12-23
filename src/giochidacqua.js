// Acqua delle fontane: specchi increspati, zampilli che seguono la caduta vera e veli che scendono dalle coppe. Le sculture sono in fontanoni.js.
import * as T from 'three'
import {std,tex,geo,dice} from './cantiere.js'
import {acqua} from './vesperdentro.js'
const G=9.81,H=Math.PI/2
/** strisce verticali d'acqua, senza giunta in alto e in basso */
const strisce=()=>{const t=tex(128,256,c=>{const r=dice(41);c.clearRect(0,0,128,256);for(let i=0;i<150;i++){const x=r()*128,y=r()*256,l=24+r()*110,w=.6+r()*2.2,a=.18+r()*.6;for(const k of [0,-256]){const g=c.createLinearGradient(0,y+k,0,y+k+l);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,'+a+')');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(x,y+k,w,l)}}});t.wrapS=t.wrapT=T.RepeatWrapping;return t}
/** schiuma dove l'acqua ricade: macchia chiara sfrangiata */
const macchia=()=>tex(128,128,c=>{const r=dice(9);for(let i=0;i<420;i++){const a=r()*6.283,q=Math.pow(r(),.7)*58,s=1+r()*4*(1-q/70);c.fillStyle='rgba(255,255,255,'+(.1+.5*(1-q/60)*r()).toFixed(2)+')';c.beginPath();c.arc(64+q*Math.cos(a),64+q*Math.sin(a),s,0,7);c.fill()}})
/** dove cade uno zampillo: lo specchio più alto che trova sotto di sé mentre scende */
function volo([x,y,z,vx,vy,vz],specchi){let prima=y;for(let t=.02;t<3;t+=.02){const r=Math.hypot(x+vx*t,z+vz*t),h=y+vy*t-G*t*t/2;if(vy-G*t<0)for(const [a,b,q] of specchi)if(r>=a&&r<=b&&h<=q&&prima>=q)return t;prima=h;if(h<0)return t}return 1}
/**
 * Mette l'acqua di una fontana con il centro in (cx,cz). d = {specchi:[[r1,r2,y]], getti:[[x,y,z,vx,vy,vz]], veli:[[r,y alto,y basso]]}
 */
export function giochi(K,cx,cz,{specchi,getti,veli}){
 const pelo=acqua(K,0x3fb0b8,.62),t1=strisce(),t2=strisce(),filo=K.lit(std(0xeaf7fb,.16,0,{map:t1,transparent:true,opacity:.95,side:T.DoubleSide,depthWrite:false,emissive:0xcfe8f2}),.1,.42),velo=K.lit(std(0xdff1f6,.12,0,{map:t2,transparent:true,opacity:.7,side:T.DoubleSide,depthWrite:false,emissive:0xcfe8f2}),.06,.34),spuma=K.lit(std(0xffffff,.8,0,{map:macchia(),transparent:true,opacity:.55,depthWrite:false,emissive:0xcfe8f2}),.08,.3)
 for(const m of [filo,velo,spuma])m.userData.fine=1
 for(const [a,b,y] of specchi){const g=new T.RingGeometry(Math.max(.01,a),b,72,1).rotateX(-H),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/2.6,p.getZ(i)/2.6);K.e(pelo,g,cx,y,cz)}
 // zampilli: due nastri incrociati lungo la traiettoria; la trama scorre con il tempo di volo, quindi alla velocità vera dell'acqua
 const P=[],N=[],U=[],S=[],SN=[],SU=[],chiazza=(x,y,z,r)=>{for(const [a,b] of [[-1,1],[1,1],[1,-1],[-1,1],[1,-1],[-1,-1]]){S.push(x+a*r,y,z+b*r);SN.push(0,1,0);SU.push(a/2+.5,b/2+.5)}}
 getti.forEach((q,n)=>{
  const [x,y,z,vx,vy,vz]=q,T0=volo(q,specchi),o=Math.hypot(vx,vz),dx=o>.05?vx/o:1,dz=o>.05?vz/o:0,k=14,L=[...Array(k+1)].map((_,i)=>{const t=T0*i/k;return [x+vx*t,y+vy*t-G*t*t/2,z+vz*t,t,.022+.075*Math.pow(i/k,1.3)]})
  const lati=o>.05?[(p,w)=>[-dz*w,0,dx*w],(p,w)=>{const v=vy-G*p[3],m=Math.hypot(o,v);return [-dx*v/m*w,o/m*w,-dz*v/m*w]}]:[(p,w)=>[w,0,0],(p,w)=>[0,0,w]]
  for(const f of lati)for(let i=0;i<k;i++){const a=L[i],b=L[i+1],s=f(a,a[4]),r=f(b,b[4]),V=[[a,s,-1],[a,s,1],[b,r,1],[a,s,-1],[b,r,1],[b,r,-1]];for(const [c,e,g] of V){P.push(c[0]+e[0]*g,c[1]+e[1]*g,c[2]+e[2]*g);N.push(0,1,0);U.push(g*.16+.5+n*.37,-c[3]*1.7)}}
  const e=L[k];if(o>.05)chiazza(e[0],e[1]+.012,e[2],.2+.04*(n%3))
 })
 if(P.length){K.e(filo,geo(P,N,U),cx,0,cz);K.e(spuma,geo(S,SN,SU),cx,0,cz)}
 // veli: cadono dall'orlo e si allargano appena
 for(const [r,a,b] of veli){const h=a-b,k=8,n=64,p=[],q=[],u=[],R=i=>r+.16*Math.sqrt(h*2/G)*Math.sqrt(i/k)*2,Y=i=>a-h*(i/k),V=i=>-Math.sqrt(2*h*(i/k)/G)*1.7;for(let i=0;i<k;i++)for(let j=0;j<n;j++){const A=j/n*2*Math.PI,B=(j+1)/n*2*Math.PI;for(const [c,d] of [[i,A],[i+1,A],[i+1,B],[i,A],[i+1,B],[i,B]]){p.push(R(c)*Math.sin(d),Y(c),R(c)*Math.cos(d));q.push(Math.sin(d),0,Math.cos(d));u.push(d/2/Math.PI*Math.max(4,Math.round(r*7)),V(c))}}K.e(velo,geo(p,q,u),cx,0,cz)
  const f=new T.RingGeometry(R(k)-.12,R(k)+.22,64,1).rotateX(-H);K.e(spuma,f,cx,b+.014,cz)}
 K.passo((s,dt,d)=>{if(d>240)return;t1.offset.y=s*1.7%1;t2.offset.y=(s*1.55+.3)%1;spuma.opacity=.5+.1*Math.sin(s*5.3)+.06*Math.sin(s*8.9)})
}
