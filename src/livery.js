// Scritta POLIZIA proiettata sulla carrozzeria vera: segue curve e sportelli, niente cartelli appiccicati.
import {resta} from './sonno.js'
import * as T from 'three'
import {DecalGeometry} from 'three/addons/geometries/DecalGeometry.js'
import {texture} from './geo.js'
let side,flat
const paint=(w,h,draw)=>{const t=texture(w,h,draw);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return new T.MeshStandardMaterial({map:t,transparent:true,roughness:.35,metalness:.1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4})}
const word=(c,x,y,s,col)=>{c.font='italic 900 '+s+'px "Arial Black",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText('POLIZIA',x,y)}
const mats=()=>{side??=paint(2048,300,c=>{c.clearRect(0,0,2048,300);c.fillStyle='#1b5dab';c.fillRect(0,0,2048,300);c.fillStyle='#f4f6f8';c.fillRect(0,0,2048,20);c.fillRect(0,280,2048,20);word(c,1000,158,205,'#fff');c.font='900 120px Arial,sans-serif';c.fillText('113',1830,158)});flat??=paint(1024,256,c=>{c.clearRect(0,0,1024,256);word(c,512,132,200,'#1c5fae')});return [side,flat]}
/** la vernice nera delle volanti diventa l'azzurro della Polizia di Stato */
export function azure(mat){
 const img=resta(mat.map)?.image;if(!img)return
 const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0);const d=x.getImageData(0,0,c.width,c.height),a=d.data
 for(let i=0;i<a.length;i+=4){const hi=Math.max(a[i],a[i+1],a[i+2]),lo=Math.min(a[i],a[i+1],a[i+2]);if(hi>95||hi-lo>28)continue;const w=1-Math.max(0,hi-60)/35,k=.75+hi/160;a[i]=a[i]*(1-w)+26*k*w;a[i+1]=a[i+1]*(1-w)+88*k*w;a[i+2]=a[i+2]*(1-w)+168*k*w}
 x.putImageData(d,0,0);const t=new T.CanvasTexture(c),o=mat.map;t.flipY=o.flipY;t.colorSpace=o.colorSpace;t.wrapS=o.wrapS;t.wrapT=o.wrapT;t.channel=o.channel;t.anisotropy=8;mat.map=t
}
/** marks: [x,y,z, rotazione xyz, larghezza, altezza, profondità, quale] nelle coordinate del veicolo */
export function letter(root,marks,skip=/glass|vetro|window|wheel|interior/i){
 root.updateMatrixWorld(true);const list=[],inv=root.matrixWorld.clone().invert(),M=mats()
 root.traverse(o=>{if(o.isMesh&&!skip.test(o.material.name||'')&&!(o.material.transparent&&o.material.opacity<.9)&&!/^wheel/.test(o.parent.name))list.push(o)})
 for(const [x,y,z,rx,ry,rz,w,h,d,k] of marks){
  const p=new T.Vector3(x,y,z).applyMatrix4(root.matrixWorld),e=new T.Euler().setFromQuaternion(root.getWorldQuaternion(new T.Quaternion()).multiply(new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)))),size=new T.Vector3(w,h,d)
  for(const o of list){
   const b=new T.Box3().setFromObject(o);if(!b.intersectsSphere(new T.Sphere(p,Math.max(w,h)/2)))continue
   const g=new DecalGeometry(o,p,e,size);if(!g.attributes.position.count){g.dispose();continue}
   // tiene solo le facce rivolte verso chi guarda
   const n=new T.Vector3(0,0,1).applyEuler(e),P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,a=[[],[],[]];for(let i=0;i<P.count;i+=3)if(N.getX(i)*n.x+N.getY(i)*n.y+N.getZ(i)*n.z>.25)for(let j=i;j<i+3;j++){a[0].push(P.getX(j),P.getY(j),P.getZ(j));a[1].push(N.getX(j),N.getY(j),N.getZ(j));a[2].push(U.getX(j),U.getY(j))}
   if(!a[0].length)continue
   const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(a[0],3));q.setAttribute('normal',new T.Float32BufferAttribute(a[1],3));q.setAttribute('uv',new T.Float32BufferAttribute(a[2],2))
   q.applyMatrix4(o.parent.matrixWorld.clone().invert());const m=new T.Mesh(q,M[k]);m.receiveShadow=true;m.renderOrder=1;m.name='livrea';o.parent.add(m)
  }
 }
}
