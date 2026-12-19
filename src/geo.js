import * as T from 'three'
export const V=(...p)=>new T.Vector3(...p)
export const TAU=Math.PI*2
export function seeded(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
const colors=new Map()
function rgb(c){
 if(c.isColor)return c
 if(!colors.has(c))colors.set(c,new T.Color(c))
 return colors.get(c)
}
export const flat=()=>new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.78,metalness:.05})
export class Batch {
 constructor(){this.xyz=[];this.colors=[]}
 tri(a,b,c,color,shade=1){
    const t=rgb(color)
    this.xyz.push(...a,...b,...c)
    for(let i=0;i<3;i++)this.colors.push(t.r*shade,t.g*shade,t.b*shade)
 }
 quad(a,b,c,d,color,shade=1){this.tri(a,b,d,color,shade);this.tri(b,c,d,color,shade)}
 box(x,y,z,w,h,d,c,ang=0,lit=false){
    const ca=Math.cos(ang),sa=Math.sin(ang)
    const v=(i,j,k)=>[x+(i*w*ca+k*d*sa)*.5,y+j*h*.5,z+(k*d*ca-i*w*sa)*.5]
    const a=v(-1,-1,1),b=v(1,-1,1),e=v(1,1,1),f=v(-1,1,1)
    const g=v(-1,-1,-1),l=v(1,-1,-1),m=v(1,1,-1),n=v(-1,1,-1)
    this.quad(a,b,e,f,c,lit?.75:1);this.quad(l,g,n,m,c,lit?.85:1)
    this.quad(b,l,m,e,c,lit?1.18:1);this.quad(g,a,f,n,c,lit?.54:1)
    this.quad(f,e,m,n,c,lit?1.35:1);this.quad(a,g,l,b,c,lit?.45:1)
 }
 tube(a,b,r,s,c,n=7,shade=false){
    const A=V(...a),B=V(...b),dir=B.clone().sub(A).normalize()
    const u=dir.clone().cross(Math.abs(dir.y)>.9?V(0,0,1):V(0,1,0)).normalize(),v=dir.clone().cross(u)
    let p,q
    for(let i=0;i<=n;i++){
      const d=u.clone().multiplyScalar(Math.cos(i*TAU/n)).addScaledVector(v,Math.sin(i*TAU/n))
      const x=A.clone().addScaledVector(d,r).toArray(),y=B.clone().addScaledVector(d,s).toArray()
      if(i)this.quad(p,x,y,q,c,shade?.8+.35*d.x:1)
      p=x;q=y
    }
 }
 make(mat=flat()){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(this.xyz,3))
   g.setAttribute('color',new T.Float32BufferAttribute(this.colors,3))
   if(!mat.isMeshBasicMaterial)g.computeVertexNormals()
   return new T.Mesh(g,mat)
 }
}
export function texture(w,h,draw){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 draw(canvas.getContext('2d'),w,h)
 const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace
 return t
}
export function glowMap(){
 return texture(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  for(const [x,a] of [[0,1],[.12,.7],[.32,.27],[.58,.073],[1,0]])g.addColorStop(x,'rgba(255,255,255,'+a+')')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })
}
export function clearGroup(group){
 const resources=new Set()
 group.traverse(o=>{
   if(o.geometry)resources.add(o.geometry)
   if(o.material){resources.add(o.material);if(o.material.map)resources.add(o.material.map)}
 })
 resources.forEach(o=>o.dispose())
 group.clear()
}
