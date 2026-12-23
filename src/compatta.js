// Forme leggere: i vertici uguali si tengono una volta sola e le normali passano da 12 a 8 byte. Stessa immagine, un terzo della memoria.
import {BufferGeometry,BufferAttribute} from 'three'
let tav=new Int32Array(0),butta=0
/** g: forma senza indice con position, normal e uv a 32 bit; torna una forma nuova con l'indice (o la stessa se non è di quel tipo) */
export function compatta(g){
 const p=g?.attributes?.position,n=g?.attributes?.normal,u=g?.attributes?.uv
 if(!p||!n||!u||g.index||g.groups.length||Object.keys(g.attributes).length!==3||!(p.array instanceof Float32Array&&n.array instanceof Float32Array&&u.array instanceof Float32Array)||p.count<60)return g
 const c=p.count,P=new Int32Array(p.array.buffer,p.array.byteOffset,c*3),N=new Int16Array(c*3),U=new Int32Array(u.array.buffer,u.array.byteOffset,c*2),na=n.array
 for(let i=0;i<c*3;i++){const v=na[i];N[i]=v>=1?32767:v<=-1?-32767:Math.round(v*32767)}
 clearTimeout(butta);butta=setTimeout(()=>{tav=new Int32Array(0)},3000) // finita la costruzione la tabella non serve più
 let m=1;while(m<c*2)m<<=1;if(tav.length<m)tav=new Int32Array(m);else tav.fill(0,0,m);const T=tav,mask=m-1,I=new Uint32Array(c),V=new Uint32Array(c);let k=0
 for(let i=0;i<c;i++){
  const a=i*3,b=i*2,x=P[a],y=P[a+1],z=P[a+2],l=N[a],o=N[a+1],q=N[a+2],s=U[b],t=U[b+1]
  let h=Math.imul(x,0x9e3779b1)^Math.imul(y,0x85ebca6b)^Math.imul(z,0xc2b2ae35)^Math.imul(l<<16^o,0x27d4eb2f)^Math.imul(q,0x165667b1)^Math.imul(s,0x9e3779b9)^Math.imul(t,0x7f4a7c15);h=Math.imul(h^h>>>15,0x2c1b3c6d);h=(h^h>>>13)&mask
  for(;;){const e=T[h];if(!e){T[h]=++k;V[k-1]=i;I[i]=k-1;break}const j=V[e-1],d=j*3,f=j*2;if(P[d]===x&&P[d+1]===y&&P[d+2]===z&&N[d]===l&&N[d+1]===o&&N[d+2]===q&&U[f]===s&&U[f+1]===t){I[i]=e-1;break}h=h+1&mask}
 }
 const pp=new Float32Array(k*3),nn=new Int16Array(k*4),uu=new Float32Array(k*2),pa=p.array,ua=u.array
 for(let i=0;i<k;i++){const j=V[i];pp[i*3]=pa[j*3];pp[i*3+1]=pa[j*3+1];pp[i*3+2]=pa[j*3+2];nn[i*4]=N[j*3];nn[i*4+1]=N[j*3+1];nn[i*4+2]=N[j*3+2];uu[i*2]=ua[j*2];uu[i*2+1]=ua[j*2+1]}
 const r=new BufferGeometry();r.setAttribute('position',new BufferAttribute(pp,3));r.setAttribute('normal',new BufferAttribute(nn,4,true));r.setAttribute('uv',new BufferAttribute(uu,2));r.setIndex(new BufferAttribute(k<65536?new Uint16Array(I):I,1));r.name=g.name;return r
}
/** il contrario: senza indice e con le normali a 32 bit, per poterla unire ad altre; k = scala */
export function sciolta(g,k=1){
 const q=g.index?g.toNonIndexed():g.clone(),n=q.attributes.normal
 if(!(n.array instanceof Float32Array)||n.itemSize!==3){const F=new Float32Array(n.count*3);for(let i=0;i<n.count;i++){F[i*3]=n.getX(i);F[i*3+1]=n.getY(i);F[i*3+2]=n.getZ(i)}q.setAttribute('normal',new BufferAttribute(F,3))}
 return k===1?q:q.scale(k,k,k)
}
