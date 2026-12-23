// Gli attrezzi con cui Qwen e DeepSeek disegnano gli oggetti da strada, e la fusione di ogni oggetto in poche forme.
// Misure in metri, y in alto, terra a y=0, davanti = +z. Usato da furniture.js; i disegni stanno in src/pezzi/*.js.
import * as T from 'three'
import {RoundedBoxGeometry as R} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
/** colore e gruppo di ogni materiale: 0 opaco, 1 metallo, 2 vetro, 3 luce */
export const TINTE={ghisa:[0x23272a,0],acciaio:[0x8b9196,1],inox:[0xc9ccce,1],ottone:[0xb58a3c,1],verde:[0x1f4a35,0],blu:[0x1c4f9c,0],rosso:[0xa3211c,0],bianco:[0xe6e2d8,0],grigio:[0x767b7f,0],nero:[0x17181a,0],gomma:[0x1b1b1c,0],legno:[0x8a5a33,0],pietra:[0xbdb4a4,0],cemento:[0x9d9a94,0],vetro:[0xbcd6dc,2],plastica:[0x3c4246,0],luce:[0xfff1d0,3],carta:[0xf4f0e4,0],terra:[0x4b3829,0],foglia:[0x3f6a2c,0],tela:[0xe6dcc6,0]}
const GRUPPI=()=>[new T.MeshStandardMaterial({vertexColors:true,roughness:.62}),new T.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.9}),new T.MeshStandardMaterial({color:0xbcd6dc,roughness:.06,transparent:true,opacity:.32,depthWrite:false}),new T.MeshStandardMaterial({color:0xfff1d0,emissive:0xffe2a8,emissiveIntensity:.9,roughness:.5})]
/** gli attrezzi del disegno; P riceve (materiale, forma, x, y, z, ry, rx, rz) */
export function kit(P){const PI=Math.PI,cy=(a,q,h,n)=>new T.CylinderGeometry(a,q,h,n),V=a=>new T.Vector3(...a)
 const b=(m,w,h,d,x,y,z,ry=0,rx=0,rz=0)=>P(m,new T.BoxGeometry(w,h,d),x,y,z,ry,rx,rz),r=(m,w,h,d,k,x,y,z,ry=0,rx=0,rz=0)=>P(m,new R(w,h,d,2,Math.min(k,w/2.1,h/2.1,d/2.1)),x,y,z,ry,rx,rz)
 const c=(m,r1,h,x,y,z,r2=r1,rx=0,rz=0,n=18)=>P(m,cy(r1,r2,h,n),x,y,z,0,rx,rz),s=(m,a,x,y,z,ky=1)=>{const g=new T.SphereGeometry(a,16,11);g.scale(1,ky,1);P(m,g,x,y,z)}
 const punti=(q,n)=>typeof q[0]==='number'?q.reduce((L,v,i)=>(i%n?L.at(-1).push(v):L.push([v]),L),[]):q[0]?.[0]?.length?q[0]:q,asta=(m,a,...pp)=>{const [A,B]=punti(pp,3),p=V(A),q=V(B),v=q.clone().sub(p),g=cy(a,a,v.length(),9);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize()));p.lerp(q,.5);P(m,g,p.x,p.y,p.z)}
 const tubo=(m,a,...q)=>{const L=punti(q,3);P(m,new T.TubeGeometry(new T.CatmullRomCurve3(L.map(V)),L.length*6,a,8),0,0,0)},anello=(m,a,k,x,y,z,rx=0,ry=0)=>P(m,new T.TorusGeometry(a,k,8,26),x,y,z,ry,rx),tornito=(m,...q)=>{const L=q[0]?.[0]?.length?q[0]:q.filter(Array.isArray),[x=0,y=0,z=0]=q.filter(v=>typeof v==='number');P(m,new T.LatheGeometry(L.map(q=>new T.Vector2(q[0],q[1])),24),x,y,z)}
 return {b,r,c,s,asta,tubo,anello,tornito,PI,sin:Math.sin,cos:Math.cos}}
/** gli stessi attrezzi, ma i pezzi con quei numeri d'ordine non si disegnano */
export function senza(K,L){let i=0;const f=k=>(...a)=>{if(!L.includes(i++))K[k](...a)};return {...K,...Object.fromEntries(['b','r','c','s','asta','tubo','anello','tornito'].map(k=>[k,f(k)]))}}
/** disegna un oggetto e lo fonde: torna [[forma, materiale]…], uno per gruppo usato */
export function fondi(disegna){
 const L=[[],[],[],[]],M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),col=new T.Color()
 disegna(kit((m,g,x=0,y=0,z=0,ry=0,rx=0,rz=0)=>{const t=TINTE[m];if(!t)throw new Error('materiale '+m)
  g=g.index?g.toNonIndexed():g;g.applyMatrix4(M.compose(new T.Vector3(x,y,z),Q.setFromEuler(E.set(rx,ry,rz,'YXZ')),new T.Vector3(1,1,1)));g.deleteAttribute('uv')
  if(t[1]<2){col.set(t[0]);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)col.toArray(a,i*3);g.setAttribute('color',new T.BufferAttribute(a,3))}
  L[t[1]].push(g)}))
 const mat=GRUPPI();return L.flatMap((l,i)=>l.length?[[mergeGeometries(l),mat[i]]]:[])}
