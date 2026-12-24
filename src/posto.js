// Posto di guida su misura: misura il tetto vero sopra il sedile e calcola altezza, avanzamento e statura di chi guida,
// così la testa resta sempre dentro all'abitacolo, dalla supersportiva al furgone.
import * as T from 'three'
/** testa sopra al sedile per una persona alta 1, aria fra testa e tetto, seduta più bassa possibile */
export const TESTA=.87,ARIA=.075,SUOLO=.15
/** altezza della lamiera (o del vetro) più alta sopra i punti [x,z] dell'auto, in metri dal suolo; 0 dove non c'è niente */
export function tetto(root,P){
 const top=P.map(()=>0),inv=new T.Matrix4(),M=new T.Matrix4(),v=[new T.Vector3(),new T.Vector3(),new T.Vector3()];root.updateMatrixWorld(true);inv.copy(root.matrixWorld).invert()
 let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const [x,z] of P){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
 root.traverse(o=>{
  if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||o.userData.persona||o.userData.noTetto||!o.geometry?.attributes?.position||o.material?.blending===T.AdditiveBlending)return
  for(let q=o;q&&q!==root;q=q.parent)if(q.userData.persona||!q.visible)return
  M.multiplyMatrices(inv,o.matrixWorld);const p=o.geometry.attributes.position,I=o.geometry.index,n=I?I.count:p.count
  for(let i=0;i<n;i+=3){
   for(let k=0;k<3;k++)v[k].fromBufferAttribute(p,I?I.getX(i+k):i+k).applyMatrix4(M)
   const [a,b,c]=v;if(Math.max(a.x,b.x,c.x)<x0||Math.min(a.x,b.x,c.x)>x1||Math.max(a.z,b.z,c.z)<z0||Math.min(a.z,b.z,c.z)>z1)continue
   const d=(b.z-c.z)*(a.x-c.x)+(c.x-b.x)*(a.z-c.z);if(Math.abs(d)<1e-9)continue
   for(let j=0;j<P.length;j++){const [x,z]=P[j],s=((b.z-c.z)*(x-c.x)+(c.x-b.x)*(z-c.z))/d,t=((c.z-a.z)*(x-c.x)+(a.x-c.x)*(z-c.z))/d,w=1-s-t;if(s<-.001||t<-.001||w<-.001)continue;const y=s*a.y+t*b.y+w*c.y;if(y>top[j])top[j]=y}
  }
 })
 return top
}
const noti={}
/** posto di guida di un'auto: {x,z,y (sedile),k (statura),tetto,aperta}. kind serve solo a non rifare la misura; x e z sono il punto di partenza */
export function posto(root,kind,x=.37,z=.2,k=.96,max=9){
 if(noti[kind])return noti[kind]
 const zs=[];for(let q=-.36;q<=.361;q+=.09)zs.push(z+q)
 const P=zs.flatMap(q=>[[-x,q-.12],[-x-.1,q],[-x+.1,q],[-x,q+.12],[-x,q]]),h=tetto(root,P),at=i=>{const r=h.slice(i*5,i*5+5);return Math.min(...r)}
 if(!Math.max(...h))return null
 let best=0,score=-9;zs.forEach((q,i)=>{const r=at(i),s=r-Math.abs(q-z)*.42;if(s>score){score=s;best=i}})
 const top=Math.min(max,at(best)),dietro=zs.map((q,i)=>[q,at(i)]).filter(([q])=>q>z-.05).map(q=>q[1]).sort((a,b)=>a-b),aperta=top<.98||dietro[dietro.length>>1]<.98
 if(aperta)return noti[kind]={x,z,y:.34,k:.94,tetto:9,aperta}
 const aria=ARIA+Math.min(.1,Math.max(0,(top-1.25)*.22));let y=top-aria-TESTA*k;if(y<SUOLO){y=SUOLO;k=Math.max(.8,(top-aria-y)/TESTA)}
 return noti[kind]={x,z:zs[best],y,k,tetto:top,aperta}
}
