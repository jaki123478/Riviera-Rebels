import * as T from 'three'
// Segni che restano: fori sui muri e macchie a terra. Riserve fisse, le più vecchie lasciano il posto alle nuove.
const HOLES=70,SPOTS=60
function disc(draw){const c=document.createElement('canvas');c.width=c.height=64;draw(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
/** ground(x,z) = altezza del suolo. hole(): foro con la normale del muro; spot(): macchia che si allarga fino a size metri */
export function marks(scene,ground){
 const flat=(map,o)=>new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:o.r,metalness:0,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4})
 const pool=(n,geo,mat)=>{const m=new T.InstancedMesh(geo,mat,n);m.count=0;m.frustumCulled=false;m.receiveShadow=true;m.userData.noAO=true;m.renderOrder=2;scene.add(m);return m}
 const holes=pool(HOLES,new T.PlaneGeometry(1,1),flat(disc(g=>{const r=g.createRadialGradient(32,32,0,32,32,30);r.addColorStop(0,'rgba(8,8,9,1)');r.addColorStop(.26,'rgba(14,13,13,1)');r.addColorStop(.34,'rgba(150,140,128,.85)');r.addColorStop(.6,'rgba(120,112,104,.35)');r.addColorStop(1,'rgba(120,112,104,0)');g.fillStyle=r;g.fillRect(0,0,64,64)}),{r:.95}))
 const spots=pool(SPOTS,new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),flat(disc(g=>{let s=7;const R=()=>(s=s*16807%2147483647)/2147483647;g.fillStyle='rgba(112,5,8,.95)';for(let i=0;i<26;i++){const a=R()*6.283,d=R()*15,q=5+R()*9;g.beginPath();g.ellipse(32+Math.cos(a)*d,32+Math.sin(a)*d,q,q*(.6+R()*.4),a,0,7);g.fill()}for(let i=0;i<14;i++){const a=R()*6.283,d=20+R()*10;g.beginPath();g.arc(32+Math.cos(a)*d,32+Math.sin(a)*d,.8+R()*1.6,0,7);g.fill()}}),{r:.42}))
 const M=new T.Matrix4(),Q=new T.Quaternion(),P=new T.Vector3(),S=new T.Vector3(),Z=new T.Vector3(0,0,1),N=new T.Vector3(),grow=[];let h=0,k=0
 return {
  hole(x,y,z,nx,nz){P.set(x+nx*.012,y,z+nz*.012);Q.setFromUnitVectors(Z,N.set(nx,0,nz).normalize());S.setScalar(.085+Math.random()*.03);holes.setMatrixAt(h,M.compose(P,Q,S));h=(h+1)%HOLES;holes.count=Math.max(holes.count,h||HOLES);holes.instanceMatrix.needsUpdate=true},
  spot(x,z,size,time=.1){const i=k;k=(k+1)%SPOTS;spots.count=Math.max(spots.count,k||SPOTS);const o=grow.find(g=>g.i===i)||grow[grow.push({i})-1];Object.assign(o,{x,z,size,time,t:0,a:Math.random()*6.283})},
  step(dt){for(let j=grow.length-1;j>=0;j--){const o=grow[j];o.t+=dt;const q=Math.min(1,o.t/o.time),w=o.size*(.25+.75*Math.sqrt(q));Q.setFromAxisAngle(N.set(0,1,0),o.a);spots.setMatrixAt(o.i,M.compose(P.set(o.x,ground(o.x,o.z)+.02,o.z),Q,S.set(w,1,w)));spots.instanceMatrix.needsUpdate=true;if(q>=1)grow.splice(j,1)}}
 }
}
