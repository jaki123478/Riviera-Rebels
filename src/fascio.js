// Luce dei fari sull'asfalto: schiarisce la strada vera davanti all'auto (moltiplica quello che c'è sotto),
// così la neve resta neve e l'asfalto resta asfalto, senza la macchia bianca bruciata davanti al paraurti.
import * as T from 'three'
const LEN=40,WID=17,NX=8,NZ=20
function pattern(){
 const c=document.createElement('canvas');c.width=128;c.height=256;const g=c.getContext('2d'),d=g.createImageData(128,256)
 for(let y=0;y<256;y++)for(let x=0;x<128;x++){
  // y=0 lontano, y=255 paraurti; due lobi che si allargano e si uniscono, bordo destro più lungo come negli anabbaglianti veri
  const z=(1-y/255)*LEN,u=(x/127-.5)*WID;let k=0
  for(const s of [-.65,.65]){const w=.75+z*.17,o=u-s-z*.012*(s<0?0:1);k+=Math.exp(-1.25*(o/w)**2)}
  const reach=34+(u>0?5:-3),near=Math.min(1,Math.max(0,(z-.4)/3.4)),far=1-Math.min(1,Math.max(0,(z-reach*.3)/(reach*.7)))
  k*=.62*near*near*(3-2*near)*far*far*(3-2*far)*(.82+.18*Math.cos(u*2.1)*Math.cos(z*.55))
  const i=(y*128+x)*4;d.data[i]=d.data[i+1]=d.data[i+2]=Math.min(255,k*255);d.data[i+3]=255
 }
 g.putImageData(d,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return t
}
const make=map=>new T.ShaderMaterial({uniforms:{map:{value:map},uK:{value:0}},transparent:true,depthWrite:false,fog:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,
 blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.DstColorFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
 vertexShader:'varying vec2 vU;void main(){vU=uv;vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\ngl_Position=projectionMatrix*modelViewMatrix*p;}',
 fragmentShader:'uniform sampler2D map;uniform float uK;varying vec2 vU;void main(){float k=texture2D(map,vU).r;gl_FragColor=vec4(vec3(1.,.95,.84)*k*uK,1.);}'})
/** own(x,z,a,front,k): la tua auto, adagiata sul terreno; traffic(lista di {x,z,a,l}): le altre, in piano */
export function headPool(scene,ground){
 const map=pattern(),mine=new T.Mesh(new T.PlaneGeometry(WID,LEN,NX,NZ),make(map)),P=mine.geometry.attributes.position
 mine.frustumCulled=false;mine.visible=false;mine.renderOrder=2;mine.userData.noAO=true
 const flat=new T.PlaneGeometry(WID,LEN);flat.rotateX(-Math.PI/2);flat.translate(0,0,-LEN/2)
 const others=new T.InstancedMesh(flat,make(map),14),M=new T.Matrix4(),Q=new T.Quaternion(),UP=new T.Vector3(0,1,0),V=new T.Vector3(),ONE=new T.Vector3(1,1,1)
 others.frustumCulled=false;others.count=0;others.renderOrder=2;others.userData.noAO=true;scene.add(mine,others)
 return {
  own(x,z,a,front,k){
   mine.visible=k>.02;if(!mine.visible)return;mine.material.uniforms.uK.value=k
   const s=Math.sin(a),c=Math.cos(a);let i=0
   for(let r=0;r<=NZ;r++)for(let q=0;q<=NX;q++,i++){const f=front+LEN*(1-r/NZ),u=(q/NX-.5)*WID,wx=x+s*f+c*u,wz=z-c*f+s*u;P.setXYZ(i,wx,ground(wx,wz)+.035,wz)}
   P.needsUpdate=true
  },
  traffic(list,k){
   let n=0;if(k>.02)for(const t of list){if(n>=14)break;others.setMatrixAt(n++,M.compose(V.set(t.x+Math.sin(t.a)*t.l,ground(t.x,t.z)+.04,t.z-Math.cos(t.a)*t.l),Q.setFromAxisAngle(UP,-t.a),ONE))}
   others.count=n;others.visible=n>0;others.material.uniforms.uK.value=k*.75;others.instanceMatrix.needsUpdate=true
  }
 }
}
