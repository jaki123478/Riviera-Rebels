// Casco integrale da strada: calotta in carbonio, visiera iridium, mentoniera, prese d'aria, guarnizione. Misure in metri, viso verso -z.
import * as T from 'three'
const D=Math.PI/180,step=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
// punto della calotta: az = angolo dal davanti, el = altezza angolare, k = ingrandimento
function shell(az,el,k=1,out=new T.Vector3()){
 const f=step(-.1,1,Math.cos(az)),low=step(.05,-.75,el),c=Math.cos(el)
 let x=.13*c*Math.sin(az),y=.142*Math.sin(el),z=-.157*c*Math.cos(az)
 x*=1-.2*f*low;z-=.026*f*low;y-=.006*f*low;z+=.012*step(-.2,-1,Math.cos(az))*step(.1,.6,el)*step(1.25,.7,el)
 y=Math.max(y,-.112-.012*f)
 return out.set(x*k,y*k,z*k)
}
function patch(a0,a1,e0,e1,na,ne,k){
 const p=[],uv=[],ix=[],v=new T.Vector3()
 for(let j=0;j<=ne;j++)for(let i=0;i<=na;i++){const a=a0+(a1-a0)*i/na,e=e0+(e1-e0)*j/ne;shell(a,e,typeof k==='function'?k(a,e):k,v);p.push(v.x,v.y,v.z);uv.push(a*3,e*3)}
 for(let j=0;j<ne;j++)for(let i=0;i<na;i++){const q=j*(na+1)+i;ix.push(q,q+na+1,q+1,q+1,q+na+1,q+na+2)}
 const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(p,3)).setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g
}
let proto
function carbon(){
 const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d')
 for(let y=0;y<4;y++)for(let x=0;x<4;x++){const up=(x+y)%4<2,r=up?g.createLinearGradient(x*8,0,x*8+8,0):g.createLinearGradient(0,y*8,0,y*8+8);r.addColorStop(0,'#0c0d0f');r.addColorStop(.5,'#26282c');r.addColorStop(1,'#0c0d0f');g.fillStyle=r;g.fillRect(x*8,y*8,8,8)}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(7,7);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
function build(){
 const g=new T.Group(),add=(geo,mat)=>{const m=new T.Mesh(geo,mat);m.castShadow=true;m.receiveShadow=true;g.add(m);return m}
 const skin=new T.MeshPhysicalMaterial({map:carbon(),roughness:.42,metalness:.2,clearcoat:1,clearcoatRoughness:.05,side:T.DoubleSide})
 const glass=new T.MeshPhysicalMaterial({color:0x0b1a34,roughness:.05,metalness:.92,clearcoat:1,clearcoatRoughness:.02,iridescence:.6,iridescenceIOR:1.7,side:T.DoubleSide})
 const matte=new T.MeshStandardMaterial({color:0x111214,roughness:.72}),rubber=new T.MeshStandardMaterial({color:0x08080a,roughness:.95,side:T.DoubleSide}),steel=new T.MeshStandardMaterial({color:0x7c8088,roughness:.3,metalness:1})
 // dove si apre la visiera la calotta rientra e resta il bordo scuro
 const eye=(a,e)=>step(1.36,1.28,Math.abs(a))*step(-.3,-.24,e)*step(.55,.49,e)
 add(patch(-Math.PI,Math.PI,Math.PI/2,-.98,84,56,(a,e)=>1-.075*eye(a,e)),skin)
 add(patch(-1.42,1.42,.53,-.29,46,16,(a,e)=>1.006+.012*Math.cos(a)*step(-.34,-.1,e)*step(.6,.3,e)),glass)
 const p=new T.Vector3()
 for(const s of [-1,1]){
  shell(s*1.46,.12,1.02,p);const b=add(new T.CylinderGeometry(.017,.019,.012,24).rotateZ(Math.PI/2),matte);b.position.copy(p);const v=add(new T.CylinderGeometry(.006,.006,.015,12).rotateZ(Math.PI/2),steel);v.position.copy(p)
  // prese d'aria sulla fronte e uscite dietro
  shell(s*.34,.86,1.012,p);const t=add(new T.CapsuleGeometry(.008,.034,4,10),matte);t.position.copy(p);t.lookAt(0,0,-.02);t.rotateX(.2);t.scale.set(1.3,1,.55)
  shell(Math.PI-s*.42,.42,1.012,p);const u=add(new T.CapsuleGeometry(.008,.04,4,10).rotateZ(Math.PI/2),matte);u.position.copy(p);u.lookAt(0,p.y,0);u.scale.z=.5
 }
 shell(0,-.62,1.012,p);const chin=add(new T.CapsuleGeometry(.011,.045,4,12).rotateZ(Math.PI/2),matte);chin.position.copy(p);chin.scale.z=.6
 // guarnizione del collo e fondo scuro
 const N=48,ring=[];for(let i=0;i<=N;i++){shell(-Math.PI+i/N*Math.PI*2,-.98,1,p);ring.push(p.clone())}
 add(new T.TubeGeometry(new T.CatmullRomCurve3(ring.slice(0,-1),true),N,.0065,8,true),rubber)
 return g
}
/** Un casco nuovo: stesse geometrie e stessi materiali per tutti */
export const helmet=()=>(proto??=build()).clone()
