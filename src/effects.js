// Effetti: fumo, polvere, fuoco, scintille, detriti e bruciature, tutti da riserve fisse (niente memoria nuova a ogni fotogramma).
// Il fumo ha un rilievo proprio e prende la luce del sole, della luna e del cielo; il fuoco è lo stesso fumo, incandescente.
import * as T from 'three'

const CAP=360,DARTS=170,BITS=44,BURNS=6
// size: larghezza iniziale in metri, grow: metri al secondo, life: secondi, o: densità, drag: freno dell'aria, rise: spinta verso l'alto, heat: incandescenza
export const KIND={
 tyre:{size:.95,grow:2.1,life:1.75,o:.29,drag:1.7,rise:.35,c:[.84,.84,.86]},
 powder:{size:.7,grow:1.9,life:1.05,o:.27,drag:2.1,rise:-.5,c:[1.2,1.22,1.26]},
 dust:{size:.9,grow:2.2,life:1.8,o:.26,drag:1.5,rise:.15,c:[.62,.5,.36]},
 spray:{size:.65,grow:2.6,life:.7,o:.3,drag:2.2,rise:-.5,c:[.95,.98,1]},
 vapor:{size:.12,grow:.55,life:1.2,o:.16,drag:1.4,rise:.35,c:[.9,.92,.95]},
 engine:{size:.45,grow:1.2,life:2,o:.36,drag:.6,rise:.9,c:[.66,.67,.69]},
 black:{size:.8,grow:1.55,life:2.9,o:.72,drag:.55,rise:1.5,c:[.055,.053,.05]},
 fire:{size:.6,grow:.3,life:.6,o:.9,drag:.9,rise:3.4,heat:1.35,c:[.1,.07,.05]},
 ball:{size:1.5,grow:4.6,life:.85,o:1,drag:3.4,rise:2.2,heat:2.3,c:[.07,.055,.045]},
 gun:{size:.07,grow:.75,life:.55,o:.24,drag:3,rise:.3,c:[.8,.8,.82]},
 blood:{size:.09,grow:.75,life:.42,o:.62,drag:4.5,rise:-.7,c:[.32,.012,.014]},
 chip:{size:.1,grow:.95,life:.6,o:.5,drag:3.2,rise:.1,c:[.6,.56,.5]}
}

// rumore a tasselli per il disegno del fumo
function noise(seed){
 const g=new Float32Array(4096);let s=seed;for(let i=0;i<4096;i++){s=(s*16807)%2147483647;g[i]=s/2147483647}
 return (x,y,p)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),h=(k,l)=>g[(((l%p+p)%p)*57+((k%p+p)%p)*13)&4095]
  return (h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b}
}
// quattro sbuffi diversi: R densità, G e B inclinazione della superficie, A grana fine per il fuoco
function puffAtlas(){
 const N=128,W=N*2,out=new Uint8Array(W*W*4),d=new Float32Array(N*N)
 for(let f=0;f<4;f++){
  const n=noise(911+f*377),fine=noise(53+f*91)
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   const u=x/N*2-1,v=y/N*2-1
   let a=0,w=.55,p=4;for(let o=0;o<5;o++){a+=w*(1-Math.abs(n(x/N*p+o*7,y/N*p+o*3,64)*2-1));w*=.52;p*=2}
   const r=Math.hypot(u,v)+(.62-a)*.55
   d[y*N+x]=Math.max(0,Math.min(1,(1-r)*1.75))*Math.max(0,1-Math.pow(Math.hypot(u,v),6))
  }
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   const q=(k,l)=>d[Math.max(0,Math.min(N-1,l))*N+Math.max(0,Math.min(N-1,k))],i=((y+(f>>1)*N)*W+x+(f&1)*N)*4
   out[i]=q(x,y)*255
   out[i+1]=Math.max(0,Math.min(255,127.5+(q(x-3,y)-q(x+3,y))*230+(x/N-.5)*70));out[i+2]=Math.max(0,Math.min(255,127.5+(q(x,y-3)-q(x,y+3))*230+(y/N-.5)*70))
   out[i+3]=(fine(x/7,y/7,64)*.6+fine(x/3,y/3,64)*.4)*255
  }
 }
 const t=new T.DataTexture(out,W,W);t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t
}
// vampata dello sparo: nucleo bianco e lingue irregolari
export function flashMap(){
 const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.translate(64,64);g.globalCompositeOperation='lighter'
 for(let i=0;i<11;i++){const a=i/11*6.283+Math.sin(i*5.1)*.3,l=26+34*Math.abs(Math.sin(i*2.7)),w=5+5*Math.abs(Math.cos(i*1.9)),r=g.createLinearGradient(0,0,l,0);r.addColorStop(0,'rgba(255,240,205,.8)');r.addColorStop(.45,'rgba(255,170,70,.42)');r.addColorStop(1,'rgba(255,90,20,0)');g.save();g.rotate(a);g.fillStyle=r;g.beginPath();g.moveTo(0,-w);g.quadraticCurveTo(l*.5,-w*.7,l,0);g.quadraticCurveTo(l*.5,w*.7,0,w);g.fill();g.restore()}
 const r=g.createRadialGradient(0,0,0,0,0,30);r.addColorStop(0,'rgba(255,255,250,1)');r.addColorStop(.4,'rgba(255,220,150,.6)');r.addColorStop(1,'rgba(255,150,50,0)');g.fillStyle=r;g.fillRect(-64,-64,128,128)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
function burnMap(){
 const N=128,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),d=g.createImageData(N,N),n=noise(77)
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const r=Math.hypot(x/N*2-1,y/N*2-1),a=n(x/9,y/9,64)*.55+n(x/4,y/4,64)*.3+n(x/2,y/2,64)*.15,i=(y*N+x)*4;d.data[i]=d.data[i+1]=d.data[i+2]=12+a*20;d.data[i+3]=Math.max(0,Math.min(1,(1-r)*1.9-(a-.45)*1.5))*235}
 g.putImageData(d,0,0);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}

/** Crea le riserve e le aggiunge alla scena. ground(x,z) = altezza del suolo. */
export function effects(scene,ground){
 const attr=(g,n,size,cap)=>{const a=new T.InstancedBufferAttribute(new Float32Array(cap*size),size);a.setUsage(T.DynamicDrawUsage);g.setAttribute(n,a);return a}
 const quad=()=>{const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3));g.setIndex([0,1,2,0,2,3]);g.instanceCount=0;return g}
 const add=(g,m)=>{const o=new T.Mesh(g,m);o.frustumCulled=false;o.visible=false;o.userData.noAO=true;scene.add(o);return o}

 // ---------- fumo e fuoco
 const G=quad(),aPos=attr(G,'aPos',4,CAP),aLook=attr(G,'aLook',4,CAP),aTint=attr(G,'aTint',4,CAP),aFloor=attr(G,'aFloor',1,CAP)
 const U={map:{value:puffAtlas()},toSun:{value:new T.Vector3(0,1,0)},sunC:{value:new T.Color()},skyC:{value:new T.Color()},fogC:{value:new T.Color()},fogD:{value:0}}
 const cloud=add(G,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,
  vertexShader:`attribute vec4 aPos,aLook,aTint;attribute float aFloor;varying vec2 vUv,vRot;varying vec4 vTint;varying vec3 vMix;varying float vDist;
  void main(){float c=cos(aLook.x),s=sin(aLook.x);vec2 q=mat2(c,s,-s,c)*position.xy;vec4 mv=viewMatrix*vec4(aPos.xyz,1.);mv.xy+=q*aPos.w*vec2(1.,1.+.4*min(aTint.w,1.3));
   float h=aPos.y+aPos.w*(q.x*viewMatrix[1][0]+q.y*viewMatrix[1][1])-aFloor;
   vUv=(position.xy+.5)*.484+.008+.5*vec2(mod(aLook.y,2.),floor(aLook.y*.5));vRot=vec2(c,s);vTint=aTint;vDist=-mv.z;
   vMix=vec3(aLook.z*smoothstep(.35,1.9,vDist),aLook.w,h/max(.2,aPos.w));gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform sampler2D map;uniform vec3 toSun,sunC,skyC,fogC;uniform float fogD;varying vec2 vUv,vRot;varying vec4 vTint;varying vec3 vMix;varying float vDist;
  void main(){vec4 t=texture2D(map,vUv);float age=vMix.y,d=smoothstep(age*.42-.04,age*.42+.86,t.r)*vMix.x*smoothstep(-.02,.24,vMix.z);if(d<.004)discard;
   vec2 k=t.gb*2.-1.;k=vec2(k.x*vRot.x-k.y*vRot.y,k.x*vRot.y+k.y*vRot.x);vec3 n=normalize(vec3(k,.75));
   float lit=dot(n,toSun)*.5+.5,through=pow(max(0.,-toSun.z),3.)*(1.-t.r)*.7;
   vec3 col=vTint.rgb*(skyC*(.72+.28*k.y*vRot.x)+sunC*(lit*lit*.85+.1+through));
   float f=vTint.a*max(0.,1.-age*1.25)*(.35+.95*t.r)*(.55+.9*t.a);f=max(0.,f-.12);
   f=f/(1.+.28*f);vec3 fire=vec3(2.5,.56,.045)*f*f+vec3(.55,.5,.22)*f*f*f*f;
   col=mix(col,fogC,1.-exp(-fogD*fogD*vDist*vDist));
   gl_FragColor=vec4((col*(1.-min(f,1.)*.8)+fire)*d,d*(1.-min(f,1.)*.22));
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`}));cloud.renderOrder=6
 const P={x:0,y:1,z:2,vx:3,vy:4,vz:5,size:6,grow:7,life:8,max:9,o:10,drag:11,rise:12,heat:13,r:14,g:15,b:16,rot:17,spin:18,floor:19,frame:20},S=21,data=new Float32Array(CAP*S),order=[],depth=new Float32Array(CAP)
 let next=0,live=0
 /** Uno sbuffo del tipo scelto; k moltiplica grandezza, o la densità */
 function puff(kind,x,y,z,vx=0,vy=0,vz=0,k=1,o=1){
  const t=KIND[kind];let i=-1
  for(let n=0;n<CAP;n++){const j=(next+n)%CAP;if(data[j*S+P.life]<=0){i=j;break}}
  if(i<0)return
  next=(i+1)%CAP;const b=i*S,r=.8+Math.random()*.45
  data[b]=x;data[b+1]=y;data[b+2]=z;data[b+3]=vx;data[b+4]=vy;data[b+5]=vz;data[b+6]=t.size*k*r;data[b+7]=t.grow*k*r;data[b+8]=data[b+9]=t.life*(.75+Math.random()*.5)
  data[b+10]=t.o*o;data[b+11]=t.drag;data[b+12]=t.rise;data[b+13]=t.heat||0;data[b+14]=t.c[0];data[b+15]=t.c[1];data[b+16]=t.c[2];data[b+17]=kind==='fire'?Math.random()-.5:Math.random()*6.283;data[b+18]=(Math.random()-.5)*1.1;data[b+19]=ground(x,z);data[b+20]=Math.floor(Math.random()*4)
 }
 const byDepth=(a,b)=>depth[b]-depth[a]
 function clouds(dt,cam){
  order.length=0;const e=cam.matrixWorldInverse.elements
  for(let i=0;i<CAP;i++){
   const b=i*S;if(data[b+8]<=0)continue
   data[b+8]-=dt;if(data[b+8]<=0)continue
   const s=Math.exp(-data[b+11]*dt);data[b+3]=data[b+3]*s+dt*.25;data[b+5]*=s;data[b+4]=data[b+4]*s+data[b+12]*dt*(data[b+12]<0?3:1.4)
   data[b]+=data[b+3]*dt;data[b+1]+=data[b+4]*dt;data[b+2]+=data[b+5]*dt;if(data[b+1]<data[b+19]+.04)data[b+1]=data[b+19]+.04
   data[b+6]+=data[b+7]*dt*(.35+data[b+8]/data[b+9]);data[b+17]+=data[b+18]*dt
   depth[i]=-(e[2]*data[b]+e[6]*data[b+1]+e[10]*data[b+2]+e[14]);if(depth[i]>-3)order.push(i)
  }
  live=order.length;cloud.visible=live>0;G.instanceCount=live;if(!live)return
  order.sort(byDepth)
  for(let n=0;n<live;n++){
   const b=order[n]*S,age=1-data[b+8]/data[b+9],q=n*4
   aPos.array[q]=data[b];aPos.array[q+1]=data[b+1];aPos.array[q+2]=data[b+2];aPos.array[q+3]=data[b+6]
   aLook.array[q]=data[b+17];aLook.array[q+1]=data[b+20];aLook.array[q+2]=data[b+10]*Math.min(1,age*14)*Math.min(1,(1-age)*2.6);aLook.array[q+3]=age
   aTint.array[q]=data[b+14];aTint.array[q+1]=data[b+15];aTint.array[q+2]=data[b+16];aTint.array[q+3]=data[b+13];aFloor.array[n]=data[b+19]
  }
  aPos.needsUpdate=aLook.needsUpdate=aTint.needsUpdate=aFloor.needsUpdate=true
 }

 // ---------- scintille, braci e gocce: scie sottili lungo il moto
 const D=quad(),dA=attr(D,'dA',4,DARTS),dB=attr(D,'dB',4,DARTS)
 const darts=add(D,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`attribute vec4 dA,dB;varying vec2 q;varying float k;varying float w;
  void main(){vec4 a=viewMatrix*vec4(dA.xyz,1.),b=viewMatrix*vec4(dB.xyz,1.);vec3 s=cross(b.xyz-a.xyz,a.xyz);float l=length(s);s=l>1e-5?s/l:vec3(1.,0.,0.);
   q=vec2(position.x*2.,position.y+.5);k=dA.w;w=dB.w;vec4 m=mix(b,a,q.y);m.xyz+=s*position.x*max(.022,-m.z*.0022);gl_Position=projectionMatrix*m;}`,
  fragmentShader:`varying vec2 q;varying float k,w;void main(){float a=(1.-q.x*q.x)*q.y*min(1.,k*1.6);vec3 hot=mix(vec3(1.6,.28,.03),vec3(5.,3.3,1.5),k*k);gl_FragColor=vec4(mix(hot,vec3(.55,.62,.7)*.5,w)*a,a);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`}));darts.renderOrder=7
 const dart=Array.from({length:DARTS},()=>({x:0,y:0,z:0,vx:0,vy:0,vz:0,life:0,max:1,water:0,g:16,f:0}));let nextDart=0
 /** Una scheggia luminosa (o una goccia, con water=1) */
 function spark(x,y,z,vx,vy,vz,life=.5,water=0,g=16){const d=dart[nextDart];nextDart=(nextDart+1)%DARTS;d.x=x;d.y=y;d.z=z;d.vx=vx;d.vy=vy;d.vz=vz;d.life=d.max=life;d.water=water;d.g=g;d.f=ground(x,z)+.02}
 function fly(dt){
  let n=0
  for(const d of dart){
   if(d.life<=0)continue;d.life-=dt;if(d.life<=0)continue
   d.vy-=d.g*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt
   if(d.y<d.f){if(d.water){d.life=0;continue}d.y=d.f;d.vy*=-.34;d.vx*=.62;d.vz*=.62}
   const q=n*4,l=d.water?.02:.028;dA.array[q]=d.x;dA.array[q+1]=d.y;dA.array[q+2]=d.z;dA.array[q+3]=d.life/d.max;dB.array[q]=d.x-d.vx*l;dB.array[q+1]=d.y-d.vy*l;dB.array[q+2]=d.z-d.vz*l+.001;dB.array[q+3]=d.water;n++
  }
  darts.visible=n>0;D.instanceCount=n;if(n)dA.needsUpdate=dB.needsUpdate=true
 }

 // ---------- pezzi di lamiera e di vetro
 const bits=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:0x1b1c1f,roughness:.48,metalness:.7}),BITS);bits.castShadow=true;bits.frustumCulled=false;bits.visible=false;scene.add(bits)
 const bit=Array.from({length:BITS},()=>({p:new T.Vector3(),v:new T.Vector3(),q:new T.Quaternion(),axis:new T.Vector3(1,0,0),w:0,s:new T.Vector3(),life:0,f:0})),mat4=new T.Matrix4(),turn=new T.Quaternion(),zero=new T.Vector3();let nextBit=0
 function scrap(x,y,z,power,size){
  const b=bit[nextBit];nextBit=(nextBit+1)%BITS;const a=Math.random()*6.283,r=power*(.35+Math.random()*.65)
  b.p.set(x,y,z);b.v.set(Math.cos(a)*r,power*(.45+Math.random()*.7),Math.sin(a)*r);b.axis.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize();b.w=6+Math.random()*12
  b.s.set(size*(.4+Math.random()),size*(.05+Math.random()*.18),size*(.3+Math.random()*.7));b.life=5+Math.random()*3;b.f=ground(x,z)+.02
 }
 function tumble(dt){
  let n=0
  for(let i=0;i<BITS;i++){const b=bit[i]
   if(b.life>0){b.life-=dt;n++
    if(b.w>0){b.v.y-=17*dt;b.p.addScaledVector(b.v,dt);b.q.premultiply(turn.setFromAxisAngle(b.axis,b.w*dt));if(b.p.y<b.f){b.p.y=b.f;b.v.y*=-.32;b.v.x*=.58;b.v.z*=.58;b.w*=.5;if(Math.abs(b.v.y)<.8){b.w=0;b.q.setFromAxisAngle(turn.set(0,1,0,0),i)}}}
    const k=Math.min(1,b.life);mat4.compose(b.p,b.q,zero.copy(b.s).multiplyScalar(k))
   }else mat4.makeScale(0,0,0)
   if(bits.visible||n)bits.setMatrixAt(i,mat4)
  }
  if(bits.visible||n)bits.instanceMatrix.needsUpdate=true
  bits.visible=n>0
 }

 // ---------- asfalto bruciato e roghi che restano accesi qualche secondo
 const burnTex=burnMap(),burns=Array.from({length:BURNS},()=>{const m=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:burnTex,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-3}));m.visible=false;m.receiveShadow=true;m.renderOrder=1;scene.add(m);return {m,t:0,due:0}});let nextBurn=0

 /** Esplosione: lampo, palla di fuoco, colonna nera, polvere bassa, braci, lamiere e bruciatura a terra */
 function blast(x,z){
  const y=ground(x,z),R=Math.random
  for(let i=0;i<20;i++){const a=R()*6.283,r=2+R()*7;puff('ball',x+Math.cos(a)*.6,y+.7+R()*1.2,z+Math.sin(a)*.6,Math.cos(a)*r,2+R()*6,Math.sin(a)*r,.8+R()*.6)}
  for(let i=0;i<13;i++){const a=R()*6.283,r=1+R()*3;puff('black',x+Math.cos(a)*.9,y+1+R()*2,z+Math.sin(a)*.9,Math.cos(a)*r,2.5+R()*3.5,Math.sin(a)*r,1.7+R()*.9)}
  for(let i=0;i<14;i++){const a=i/14*6.283+R()*.3;puff('dust',x+Math.cos(a)*1.2,y+.3,z+Math.sin(a)*1.2,Math.cos(a)*11,.4,Math.sin(a)*11,1.2,.75)}
  for(let i=0;i<64;i++){const a=R()*6.283,r=3+R()*13;spark(x,y+.8,z,Math.cos(a)*r,3+R()*11,Math.sin(a)*r,.6+R()*1.1,0,11)}
  for(let i=0;i<24;i++)scrap(x,y+.7,z,7+R()*5,.16+R()*.34)
  const b=burns[nextBurn];nextBurn=(nextBurn+1)%BURNS;b.t=45;b.due=0;b.m.position.set(x,y+.035,z);b.m.rotation.y=R()*6;b.m.scale.setScalar(5.5+R()*1.5);b.m.visible=true
 }
 function roast(dt){
  for(const b of burns){
   if(b.t<=0)continue;b.t-=dt;b.m.visible=b.t>0;b.m.material.opacity=Math.min(1,b.t/10)
   if(b.t>38){b.due-=dt;const p=b.m.position,k=(b.t-38)/7;if(b.due<=0){b.due=.055;const x=p.x+(Math.random()-.5)*2.2,z=p.z+(Math.random()-.5)*2.2;puff('fire',x,p.y+.12,z,0,.8,0,.45+k*.7);if(Math.random()<.5)puff('black',x,p.y+.9,z,.2,1.2,0,.7+k*.5,.8);if(Math.random()<.4)spark(x,p.y+.3,z,(Math.random()-.5)*2,2+Math.random()*3,(Math.random()-.5)*2,1,0,1.5)}}
  }
 }
 /** Urto della carrozzeria: scintille, vetri e un po' di polvere. dx,dz = direzione dell'auto */
 function crash(x,y,z,dx,dz,force=1){
  for(let i=0;i<11*force;i++)spark(x,y,z,dx*3+(Math.random()-.5)*12,1.5+Math.random()*5,dz*3+(Math.random()-.5)*12,.3+Math.random()*.45)
  if(Math.random()<.35*force)for(let i=0;i<3;i++)scrap(x,y,z,3.2,.09)
  puff('chip',x,y,z,dx,1,dz,2.4,.8)
 }
 /** Pallottola che arriva: scheggia, polvere del muro o dell'asfalto */
 function impact(x,y,z,dx,dz){
  for(let i=0;i<5;i++)spark(x,y,z,-dx*4+(Math.random()-.5)*6,1+Math.random()*4,-dz*4+(Math.random()-.5)*6,.16+Math.random()*.22)
  puff('chip',x,y,z,-dx*1.6,.9,-dz*1.6);puff('chip',x,y,z,-dx*.6,.5,-dz*.6,1.5,.6)
 }

 const hemi=scene.children.find(o=>o.isHemisphereLight),tmp=new T.Color()
 /** Avanza tutto e legge le luci del momento. Da chiamare dopo aver messo a posto la telecamera. */
 function step(dt,cam,key){
  cam.updateMatrixWorld();U.toSun.value.copy(key.position).sub(key.target.position).normalize().transformDirection(cam.matrixWorldInverse)
  const env=scene.environmentIntensity;U.sunC.value.copy(key.color).multiplyScalar(key.intensity*.3);U.skyC.value.copy(hemi.color).multiplyScalar(hemi.intensity*.3).add(tmp.setRGB(.3,.34,.4).multiplyScalar(env*env))
  U.fogC.value.copy(scene.fog.color);U.fogD.value=scene.fog.density
  roast(dt);clouds(dt,cam);fly(dt);tumble(dt)
 }
 return {puff,spark,scrap,blast,crash,impact,step,count:()=>live}
}
