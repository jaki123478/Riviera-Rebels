// Verde vero per aiuole, siepi e vasi: ciuffi fioriti fotografati (immagini di ChatGPT) su piani incrociati, siepi di bosso con la trama di foglie, il profilo mosso e i rametti che sporgono.
import * as T from 'three'
import ciuffiUrl from './assets/astra/fiori.webp'
import siepeUrl from './assets/astra/bosso.jpg'
import {geo,dice} from './cantiere.js'
export const GERANIO=0,BIANCHI=1,ROSA=2,LAVANDA=3,BOSSO=4
const foto=(u,rip)=>{const t=new T.TextureLoader().load(u);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rip)t.wrapS=t.wrapT=T.RepeatWrapping;return t}
/** materiali comuni: una sola copia per tutta la città */
export const ciuffi=new T.MeshStandardMaterial({map:foto(ciuffiUrl),alphaTest:.42,roughness:.88}),bosso=new T.MeshStandardMaterial({map:foto(siepeUrl,1),color:0xc4ccb6,roughness:.95})
ciuffi.userData.fine=1
const onda=(x,y,z)=>Math.sin(x*5.1+z*3.3)*Math.cos(y*6.7-x*2.1)*.5+Math.sin(z*11.3+y*7.9+x*8.7)*.3+Math.sin(x*23+y*19+z*17)*.2
/** un ciuffo = due piani incrociati, un po' piegati, disegnati da entrambi i lati; le normali guardano in su così la luce è morbida */
function carta(P,N,U,x,y,z,w,h,a,tipo,piega=0){
 const u0=(tipo+.012)/5,u1=(tipo+.988)/5,s=Math.sin(a),c=Math.cos(a),dx=c*w/2,dz=s*w/2,px=-s*piega*h,pz=c*piega*h
 const v=[[x-dx,y,z-dz,u0,.012],[x+dx,y,z+dz,u1,.012],[x+dx+px,y+h,z+dz+pz,u1,.99],[x-dx+px,y+h,z-dz+pz,u0,.99]];for(const i of [0,1,2,0,2,3,0,2,1,0,3,2]){const q=v[i];P.push(q[0],q[1],q[2]);N.push(-s*.25,.94,c*.25);U.push(q[3],q[4])}
}
/** aiuola da punti [x,z,tipo,scala]: torna una sola forma, da posare con il materiale `ciuffi` */
export function prato(punti,y=0,seme=5,h=.44){
 const P=[],N=[],U=[],r=dice(seme);for(const [x,z,t,k=1] of punti){const a=r()*3.14,s=k*(.86+r()*.3);for(const g of [0,1.571])carta(P,N,U,x,y,z,h*1.16*s,h*s,a+g+(r()-.5)*.3,t,(r()-.5)*.25)}
 return geo(P,N,U)
}
/** punti di un'aiuola rettangolare a macchie di colore; tipi = colori da usare */
export function macchie(x,z,w,d,tipi=[GERANIO,BIANCHI,ROSA],passo=.33,seme=3){
 const r=dice(seme),L=[],nx=Math.max(1,Math.round(w/passo)),nz=Math.max(1,Math.round(d/passo))
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const X=x+((i+.5)/nx-.5)*w+(r()-.5)*passo*.7,Z=z+((j+.5)/nz-.5)*d+(r()-.5)*passo*.7,k=Math.sin(X*1.15+seme)+Math.cos(Z*1.5+X*.6);L.push([X,Z,tipi[Math.floor((k+2)/4*tipi.length*.999)%tipi.length]])}
 return L
}
/** massa di foglie di misure L×h×d (centro in basso): scatola arrotondata col profilo mosso e la trama a metri */
export function massa(L,h,d,r=.09,mosso=.035){
 const passo=.24,g=new T.BoxGeometry(L,h,d,Math.min(60,Math.ceil(L/passo)),Math.max(2,Math.ceil(h/passo)),Math.max(2,Math.ceil(d/passo))),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,v=new T.Vector3(),q=new T.Vector3(),k=Math.min(r,L/2,h/2,d/2)
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const nx=n.getX(i),ny=n.getY(i);q.set(T.MathUtils.clamp(v.x,k-L/2,L/2-k),T.MathUtils.clamp(v.y,k-h/2,h/2-k),T.MathUtils.clamp(v.z,k-d/2,d/2-k));v.sub(q).normalize();const e=k+onda(q.x+v.x*k,q.y+v.y*k,q.z+v.z*k)*mosso;q.addScaledVector(v,e)
  p.setXYZ(i,q.x,Math.max(-h/2,q.y)+h/2,q.z);n.setXYZ(i,v.x,v.y,v.z);if(Math.abs(ny)>.5)u.setXY(i,q.x/1.1,q.z/1.1);else if(Math.abs(nx)>.5)u.setXY(i,q.z/1.1,q.y/1.1);else u.setXY(i,q.x/1.1,q.y/1.1)}
 return g.toNonIndexed()
}
/** rametti che rompono il bordo della siepe */
function rametti(L,h,d,seme){const P=[],N=[],U=[],r=dice(seme),n=Math.ceil(L/.2);for(let i=0;i<n;i++)for(const s of d>.3?[-1,0,1]:[0]){const x=((i+r())/n-.5)*(L-.12),k=.15+r()*.12;carta(P,N,U,x,h-.055,s*(d/2-.07)+(r()-.5)*.06,k*1.25,k,r()*3.14,BOSSO,(r()-.5)*.5+s*.2)}return geo(P,N,U)}
/** siepe di bosso lunga L (lungo x), alta h, spessa d */
export function siepe(P,x,y,z,L,h,d,a=0,seme=7){P(bosso,massa(L,h,d),x,y,z,a);P(ciuffi,rametti(L,h,d,seme+Math.round(L*7)),x,y,z,a)}
/** cespuglio tondo di raggio r e altezza h */
export function cespuglio(P,x,y,z,r,h=r*1.7,seme=2){
 const g=new T.SphereGeometry(1,22,16),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,v=new T.Vector3(),A=[],N=[],U=[],d=dice(seme+Math.round(x*3+z*5))
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const e=1+onda(v.x*r*2,v.y*r*2,v.z*r*2)*.07;p.setXYZ(i,v.x*r*e,(v.y*e+1)*h/2,v.z*r*e);u.setXY(i,u.getX(i)*Math.max(2,Math.round(r*5.7)),u.getY(i)*Math.max(1,h/1.1));n.setXYZ(i,v.x,v.y,v.z)}
 P(bosso,g.toNonIndexed(),x,y,z)
 for(let i=0;i<Math.min(90,r*r*160);i++){const t=d()*6.283,f=Math.acos(1-d()*1.5),k=.16+d()*.1;carta(A,N,U,Math.sin(f)*Math.cos(t)*r*.94,(Math.cos(f)*.94+1)*h/2-k*.4,Math.sin(f)*Math.sin(t)*r*.94,k*1.3,k,t+1.57+(d()-.5),BOSSO,(d()-.3)*.6)}
 P(ciuffi,geo(A,N,U),x,y,z)
}
/** mazzo di fiori in un vaso: base larga r */
export const mazzo=(P,x,y,z,r,tipi=[GERANIO,BIANCHI],seme=4)=>{const L=[[x,z,tipi[0],1.15]];for(let i=0;i<6;i++)L.push([x+Math.cos(i*1.047)*r*.6,z+Math.sin(i*1.047)*r*.6,tipi[i%tipi.length],.9]);P(ciuffi,prato(L,y,seme,r*1.35),0,0,0)}
/** sasso vero: superficie liscia con facce rotte e bordi consumati, misure circa 2s×1.3s×1.7s, appoggiato a y=0 */
export function masso(s=1,n=0,dett=9){
 const g=new T.SphereGeometry(1,dett*2,dett),p=g.attributes.position,u=g.attributes.uv,v=new T.Vector3(),r=dice(n*31+7),K=[...Array(9)].map(()=>[new T.Vector3(r()*2-1,r()*2-1,r()*2-1).normalize(),.55+r()*.28]);let min=9
 const f=(w,q)=>{let d=1;for(const [k,e] of K){const h=w.dot(k);if(h>e)d=Math.min(d,e/h)}const c=d*(1+.05*onda(w.x*1.7+n,w.y*1.7,w.z*1.7));return q.set(w.x*c*s,w.y*c*s*.66,w.z*c*s*.85)}
 const N=g.attributes.normal,a=new T.Vector3(),b=new T.Vector3(),o=new T.Vector3(),t1=new T.Vector3(),t2=new T.Vector3(),e=.09
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();t1.set(-v.z,0,v.x);if(t1.lengthSq()<1e-4)t1.set(1,0,0);t1.normalize();t2.crossVectors(v,t1);f(v,o);f(a.copy(v).addScaledVector(t1,e).normalize(),a);f(b.copy(v).addScaledVector(t2,e).normalize(),b);p.setXYZ(i,o.x,o.y,o.z);a.sub(o);b.sub(o);a.cross(b).normalize();if(a.dot(v)<0)a.negate();N.setXYZ(i,a.x,a.y,a.z);u.setXY(i,(o.x+o.y*.4)*.7,(o.z+o.y*.5)*.7);min=Math.min(min,o.y)}
 g.translate(0,-min-.05*s,0);return g.toNonIndexed()
}
