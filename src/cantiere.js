// Cantiere: gli attrezzi per costruire edifici veri (concessionario, casinò…). Tutto è geometria unita per materiale: pochi disegni, molto dettaglio.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {compatta} from './compatta.js'
import {gruppi,unisci} from './tinte.js'
import {RoundedBoxGeometry} from './scatolatonda.js'
import {texture} from './geo.js'
import {outline,ribbon,loop,slab,geo,curve,dice,grit} from './stazione.js'
export {outline,ribbon,loop,slab,geo,curve,dice,grit}
export const std=(color,roughness=.5,metalness=0,o)=>new T.MeshStandardMaterial({color,roughness,metalness,...o})
export const tex=(w,h,f,rep)=>{const t=texture(w,h,f);t.anisotropy=8;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;return t}
export const rb=(w,h,d,r=.03)=>new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.1,h/2.1,d/2.1)),bx=(w,h,d)=>new T.BoxGeometry(w,h,d),cy=(r,R,h,n=20)=>new T.CylinderGeometry(r,R,h,n),pl=(w,h)=>new T.PlaneGeometry(w,h)
export const stretch=(g,u,v)=>{g.attributes.uv.array.forEach((n,i,a)=>a[i]=n*(i%2?v:u));return g}
/** scatola con la trama a grandezza vera: per = metri coperti dalla trama [largo, alto] */
export function tiled(w,h,d,per){const g=bx(w,h,d),n=g.attributes.normal,p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<u.count;i++){const X=Math.abs(n.getX(i))>.5,y=Math.abs(n.getY(i))>.5;u.setXY(i,(X?p.getZ(i):p.getX(i))/per[0],(y?p.getZ(i):p.getY(i))/per[1])}return g}
/** gira una superficie dall'altra parte */
export function flip(g){const q=g.index?g.toNonIndexed():g.clone();for(const k of Object.keys(q.attributes)){const a=q.attributes[k],s=a.itemSize;for(let i=0;i<a.count;i+=3)for(let j=0;j<s;j++){const A=a.array,x=A[(i+1)*s+j];A[(i+1)*s+j]=A[(i+2)*s+j];A[(i+2)*s+j]=x}}const n=q.attributes.normal.array;for(let i=0;i<n.length;i++)n[i]*=-1;return q}
/** anello piano fra due distanze dal contorno; up=1 guarda in alto */
export function ring(w,d,r,a,b,up,per=1,skip){
 const o=outline(w,d,r),pos=[],nor=[],uv=[]
 for(let i=1;i<o.length;i++){const p=o[i-1],q=o[i];if(skip?.((p[0]+q[0])/2,(p[1]+q[1])/2))continue;const V=[p,p,q,q].map((k,j)=>{const e=j===1||j===2?b:a;return [k[0]+k[2]*e,k[1]+k[3]*e]});for(const j of up?[0,2,1,0,3,2]:[0,1,2,0,2,3]){pos.push(V[j][0],0,V[j][1]);nor.push(0,up?1:-1,0);uv.push(V[j][0]/per,V[j][1]/per)}}
 return geo(pos,nor,uv)
}
/** punti a passo costante lungo il contorno: {x,z,nx,nz,a} con a = giro per guardare in fuori */
export function along(w,d,r,step,from=0){
 const o=outline(w,d,r,24),P=[];let l=0,next=from
 for(let i=1;i<o.length;i++){const p=o[i-1],q=o[i],s=Math.hypot(q[0]-p[0],q[1]-p[1]);while(next<=l+s&&s>1e-6){const t=(next-l)/s,m=j=>p[j]+(q[j]-p[j])*t,k=Math.hypot(m(2),m(3))||1;P.push({x:m(0),z:m(1),nx:m(2)/k,nz:m(3)/k,a:Math.atan2(m(2),m(3))});next+=step}l+=s}
 return P
}
/** parete lungo una linea qualsiasi [[x,z]…]; le quote possono variare: y0,y1 numeri o funzioni di t (0..1) */
export function fence(L,y0,y1,per=1){
 const f=y=>typeof y==='function'?y:()=>y,a=f(y0),b=f(y1),pos=[],uv=[];let all=0,l=0;for(let i=1;i<L.length;i++)all+=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1])
 for(let i=1;i<L.length;i++){const p=L[i-1],q=L[i],s=Math.hypot(q[0]-p[0],q[1]-p[1]),t=l/all,u=(l+s)/all;for(const [k,y,m,v] of [[p,a(t),l,0],[q,a(u),l+s,0],[q,b(u),l+s,1],[p,a(t),l,0],[q,b(u),l+s,1],[p,b(t),l,1]]){pos.push(k[0],y,k[1]);uv.push(m/per,v)}l+=s}
 return geo(pos,null,uv)
}
/** curva morbida per i punti [[x,z]…] */
export const smoothLine=(P,n=40)=>new T.CatmullRomCurve3(P.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal').getSpacedPoints(n).map(v=>[v.x,v.z])
/** vetro vero: quasi invisibile di fronte, specchiante di taglio */
export function pane(color=0xc9d8dc,min=.1,o){
 const m=new T.MeshPhysicalMaterial({color,roughness:.03,metalness:0,transparent:true,opacity:min,side:T.DoubleSide,depthWrite:false,envMapIntensity:1.25,...o})
 m.customProgramCacheKey=()=>'lastra';m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','float rrE=1.-abs(dot(normal,normalize(vViewPosition)));diffuseColor.a=mix(diffuseColor.a,.82,pow(clamp(rrE,0.,1.),3.2));\n#include <opaque_fragment>')};return m
}
/** pavimento lucido: mappa dello specchio (la disegna render.js), quanto è acceso, superfici da nascondere mentre si disegna */
export const specchio={map:{value:null},on:{value:0},floors:[],/* cose lontane che nel riflesso non si notano */via:[]}
export function polished(m,k=.6){
 const old=m.onBeforeCompile;m.customProgramCacheKey=()=>'lucido'+k
 m.onBeforeCompile=(s,r)=>{old?.call(m,s,r);s.uniforms.rrMir=specchio.map;s.uniforms.rrOn=specchio.on
  s.vertexShader='varying vec4 rrClip;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nrrClip=gl_Position;')
  s.fragmentShader='varying vec4 rrClip;uniform sampler2D rrMir;uniform float rrOn;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   if(rrOn>.01){vec2 q=vec2(.5)+vec2(.5,-.5)*rrClip.xy/rrClip.w;float e=1.-abs(dot(normal,normalize(vViewPosition)));
    vec3 c=texture2D(rrMir,q).rgb*.4+texture2D(rrMir,q+vec2(.0016,.006)).rgb*.2+texture2D(rrMir,q-vec2(.0016,.006)).rgb*.2+texture2D(rrMir,q+vec2(-.002,.013)).rgb*.2;
    outgoingLight=mix(outgoingLight,c,rrOn*${k.toFixed(2)}*(.22+.78*pow(clamp(e,0.,1.),2.2)));}
   #include <opaque_fragment>`)}
 return m
}
/** specchi veri da parete: ognuno {m materiale, mesh lastre sullo stesso piano, rt immagine riflessa}; li disegna render.js quando sono vicini e in vista */
export const specchi=[]
export function riflesso(){
 const s={mesh:[],rt:null,map:{value:null},on:{value:0}},m=s.m=new T.MeshBasicMaterial({color:0xffffff});m.customProgramCacheKey=()=>'specchio-parete'
 m.onBeforeCompile=q=>{q.uniforms.rrMir=s.map;q.uniforms.rrOn=s.on;q.vertexShader='varying vec4 rrClip;\n'+q.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nrrClip=gl_Position;')
  q.fragmentShader='varying vec4 rrClip;uniform sampler2D rrMir;uniform float rrOn;\n'+q.fragmentShader.replace('#include <opaque_fragment>','vec2 rrQ=vec2(.5)+vec2(-.5,.5)*rrClip.xy/rrClip.w;outgoingLight=mix(vec3(.17,.175,.18),texture2D(rrMir,rrQ).rgb*vec3(.9,.93,.92),rrOn);\n#include <opaque_fragment>')}
 return s
}
const mP=new T.Plane(),mV=new T.Vector3(),mU=new T.Vector3(),mC=new T.Vector4(),mQ=new T.Vector4()
/** telecamera specchiata: taglia tutto quello che sta sotto la quota y (terreno e solette coprirebbero la vista) */
export const sopra=(cam,y)=>taglia(cam,mU.set(0,1,0),mV.set(0,y,0))
/** telecamera specchiata su un piano qualsiasi: resta solo quello che sta dalla parte della normale */
export function taglia(cam,normale,punto){
 cam.updateMatrixWorld();mP.setFromNormalAndCoplanarPoint(normale,punto).applyMatrix4(cam.matrixWorldInverse);mC.set(mP.normal.x,mP.normal.y,mP.normal.z,mP.constant)
 const e=cam.projectionMatrix.elements;mQ.set((Math.sign(mC.x)+e[8])/e[0],(Math.sign(mC.y)+e[9])/e[5],-1,(1+e[10])/e[14]);mC.multiplyScalar(2/mC.dot(mQ));e[2]=mC.x;e[6]=mC.y;e[10]=mC.z+1;e[14]=mC.w
}
/** un cantiere: put(zona, materiale, geometria, x,y,z, giri…) e alla fine close() dà le mesh già unite */
export function yard(){
 const L={},lights=[],E=new T.Euler(),Q=new T.Quaternion(),one=new T.Vector3(1,1,1)
 const Y={
  lit:(m,day,night)=>{lights.push([m,day,night]);return m},
  put(zone,m,g,x=0,y=0,z=0,ry=0,rx=0,rz=0){const q=g.index?g.toNonIndexed():g.clone();for(const n of Object.keys(q.attributes))if(!['position','normal','uv'].includes(n))q.deleteAttribute(n);if(!q.attributes.uv)q.setAttribute('uv',new T.BufferAttribute(new Float32Array(q.attributes.position.count*2),2));if(!q.attributes.normal)q.computeVertexNormals();q.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),Q.setFromEuler(E.set(rx,ry,rz,'YXZ')),one));((L[zone]??={})[m.uuid]??={m,g:[]}).g.push(q)},
  /** scritta o disegno in rilievo: spessore vero fatto di sagome sovrapposte, faccia accesa */
  relief(zone,face,side,w,h,x,y,z,ry=0,thick=.1,n=7){const s=Math.sin(ry),c=Math.cos(ry);for(let i=0;i<n;i++){const k=thick*i/(n-1);Y.put(zone,i===n-1?face:side,pl(w,h),x+s*k,y,z+c*k,ry)}},
  /** tinte: i materiali lisci della stessa zona diventano un disegno solo */
  close(tinte){const out=[];for(const zone of Object.keys(L)){const tutti=Object.values(L[zone]).map(q=>[q.m,q.g]);delete L[zone];const {uniti,resto}=tinte?gruppi(tutti,m=>!lights.some(l=>l[0]===m)):{uniti:[],resto:tutti};for(const l of uniti){const [m,g]=unisci(l.map(q=>[q[0],mergeGeometries(q[1])])),o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;out.push([zone,o])}for(const [m,g] of resto){const o=new T.Mesh(compatta(mergeGeometries(g)),m),glow=lights.some(l=>l[0]===m);o.castShadow=!m.transparent&&!glow;o.receiveShadow=!glow;out.push([zone,o])}}return out},
  glow(n){for(const [m,a,b] of lights)m.emissiveIntensity=a+(b-a)*n}
 }
 return Y
}
/** testo su fondo trasparente per le scritte in rilievo */
export const lettering=(text,w,h,font,space=0,fat=0)=>tex(w,h,c=>{c.font=font;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';if(space)c.letterSpacing=space+'px';c.strokeStyle='#fff';c.lineWidth=fat;c.lineJoin='round';text.forEach((t,i)=>{if(fat)c.strokeText(t,w/2+space/2,h*(i+.5)/text.length+h*.02,w*.98)});text.forEach((t,i)=>c.fillText(t,w/2+space/2,h*(i+.5)/text.length+h*.02,w*.98))})
// ---- pietre, legni e metalli ----
const memo={},once=(k,f)=>memo[k]??=f()
/** travertino a corsi: 6 x 3 m */
export const travertine=(base='#cbbb9f')=>once('trav'+base,()=>tex(1024,512,(c,W,H)=>{
 const r=dice(11);c.fillStyle=base;c.fillRect(0,0,W,H);for(let j=0;j<4;j++)for(let i=-1;i<5;i++){const x=(i+(j%2)*.5)*W/4,y=j*H/4;c.fillStyle=r()<.5?'rgba(255,240,214,'+r()*.13+')':'rgba(96,72,44,'+r()*.12+')';c.fillRect(x,y,W/4,H/4)}
 for(let i=0;i<520;i++){const y=r()*H,x=r()*W,l=40+r()*260;c.strokeStyle=r()<.5?'rgba(120,94,62,'+(.05+r()*.13)+')':'rgba(255,244,222,'+(.06+r()*.14)+')';c.lineWidth=.6+r()*2.6;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+l*.3,y+r()*5-2.5,x+l*.6,y+r()*5-2.5,x+l,y+r()*4-2);c.stroke()}
 for(let i=0;i<1500;i++){c.fillStyle='rgba(74,55,34,'+(.12+r()*.3)+')';c.beginPath();c.ellipse(r()*W,r()*H,.8+r()*4.5,.5+r()*1.1,0,0,7);c.fill()}
 c.fillStyle='rgba(66,50,32,.62)';for(let j=0;j<=4;j++)c.fillRect(0,j*H/4-1,W,2);for(let j=0;j<4;j++)for(let i=0;i<5;i++)c.fillRect((i+(j%2)*.5)*W/4-1,j*H/4,2,H/4)
},1))
const veins=(c,W,H,r,n,col,wide)=>{for(let i=0;i<n;i++){let x=r()*W,y=r()*H,a=r()*6.28;c.strokeStyle=col+(.05+r()*.3)+')';c.lineWidth=.5+r()**3*wide;c.beginPath();c.moveTo(x,y);for(let k=0;k<26;k++){a+=(r()-.5)*.9;x+=Math.cos(a)*(8+r()*22);y+=Math.sin(a)*(5+r()*15);c.lineTo(x,y)}c.stroke()}}
/** marmo a lastre: base, colore delle vene e della fuga; quattro lastre per trama */
export const marble=(key,base,vein,wide=7,n=70,joint='rgba(120,112,104,.55)')=>once('marmo'+key,()=>tex(1024,1024,(c,W,H)=>{
 const r=dice(29+key.length);for(let j=0;j<2;j++)for(let i=0;i<2;i++){c.save();c.beginPath();c.rect(i*W/2,j*H/2,W/2,H/2);c.clip();c.fillStyle=base;c.fillRect(0,0,W,H)
  for(let k=0;k<26;k++){const X=r()*W,Y=r()*H,R=60+r()*220,g=c.createRadialGradient(X,Y,0,X,Y,R);g.addColorStop(0,vein+(.03+r()*.07)+')');g.addColorStop(1,vein+'0)');c.fillStyle=g;c.fillRect(X-R,Y-R,2*R,2*R)}veins(c,W,H,r,n,vein,wide);c.restore()}
 if(joint){c.fillStyle=joint;c.fillRect(0,0,W,1.6);c.fillRect(0,H/2,W,1.6);c.fillRect(0,0,1.6,H);c.fillRect(W/2,0,1.6,H)}
},1))
/** ardesia a opera romana: 4,8 x 4,8 m */
export const slate=()=>once('ardesia',()=>tex(1024,1024,(c,W,H)=>{
 const r=dice(41);c.fillStyle='#1d1e20';c.fillRect(0,0,W,H);const rows=[128,96,160,128,192,128,192];let y=0
 for(const h of rows){let x=-r()*120;while(x<W){const w=120+r()*190,k=46+r()*34,b=k+(r()-.4)*8;c.fillStyle='rgb('+Math.round(k)+','+Math.round(k+1)+','+Math.round(b+3)+')';c.fillRect(x+2,y+2,w-3,h-3);if(x<0){c.fillRect(x+W+2,y+2,w-3,h-3)}c.save();c.beginPath();c.rect(x+2,y+2,w-3,h-3);c.clip();for(let i=0;i<16;i++){c.strokeStyle=r()<.5?'rgba(0,0,0,.22)':'rgba(190,188,182,.10)';c.lineWidth=1+r()*5;c.beginPath();const X=x+r()*w,Yy=y+r()*h;c.moveTo(X,Yy);c.bezierCurveTo(X+40,Yy+r()*40-20,X+80,Yy+r()*40-20,X+150,Yy+r()*50-25);c.stroke()}c.restore();x+=w}y+=h}
 grit(c,W,H,26000,.1,7)
},1))
/** mattoncini rossi da marciapiede: 2 x 2 m */
export const pavers=()=>once('cotto',()=>tex(512,512,(c,W,H)=>{const r=dice(53);c.fillStyle='#4b2a22';c.fillRect(0,0,W,H);for(let j=0;j<16;j++)for(let i=-1;i<9;i++){const k=.78+r()*.42;c.fillStyle='rgb('+Math.round(142*k)+','+Math.round(66*k)+','+Math.round(48*k)+')';c.fillRect((i+(j%2)*.5)*64+1.5,j*32+1.5,61,29)}grit(c,W,H,15000,.12,5)},1))
/** noce a doghe verticali: 2,4 x 2,4 m */
export const walnut=(dark=1)=>once('noce'+dark,()=>tex(512,512,(c,W,H)=>{const r=dice(67);for(let i=0;i<8;i++){const k=dark*(.8+r()*.42);c.fillStyle='rgb('+Math.round(86*k)+','+Math.round(52*k)+','+Math.round(31*k)+')';c.fillRect(i*64,0,64,H);for(let n=0;n<34;n++){const x=i*64+r()*64;c.strokeStyle=r()<.6?'rgba(24,11,4,'+(.1+r()*.3)+')':'rgba(196,132,82,'+(.06+r()*.16)+')';c.lineWidth=.5+r()*2;c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+r()*9-4,H*.3,x+r()*9-4,H*.7,x+r()*6-3,H);c.stroke()}c.fillStyle='rgba(8,4,2,.8)';c.fillRect(i*64,0,1.6,H)}},1))
/** metallo spazzolato: righe sottili */
export const brushed=()=>once('spazzolato',()=>tex(512,256,(c,W,H)=>{c.fillStyle='#b9b9b9';c.fillRect(0,0,W,H);const r=dice(71);for(let i=0;i<1400;i++){c.fillStyle='rgba('+(r()<.5?'0,0,0,':'255,255,255,')+r()*.05+')';c.fillRect(r()*W-60,r()*H,60+r()*400,1)}},1))
/** una carrozzeria ferma: tutti i pezzi con lo stesso materiale diventano una mesh sola */
/** numeri di un attributo in una fila nuova, copiati in blocco quando si può */
const copia=(s,n)=>{const z=s.itemSize,F=new Float32Array(n*z);if(!s.isInterleavedBufferAttribute&&!s.normalized){F.set(s.array.subarray(0,n*z));return F}for(let i=0;i<n;i++)for(let j=0;j<z;j++)F[i*z+j]=s.getComponent(i,j);return F}
const fila=(g,n)=>{const F=new Uint32Array(g.index?g.index.count:n);if(g.index)F.set(g.index.array.subarray(0,F.length));else for(let i=0;i<n;i++)F[i]=i;return new T.BufferAttribute(F,1)}
export function still(car,shade){
 const root=car.root;root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),by=new Map();let sagoma=null
 root.traverseVisible(o=>{if(!o.isMesh||Array.isArray(o.material))return;if(o.userData.sagoma){sagoma=o;return}const g=new T.BufferGeometry(),a=o.geometry.attributes,n=a.position.count;for(const k of ['position','normal','uv','color']){const s=a[k];if(!s||k==='color'&&!o.material.vertexColors)continue;g.setAttribute(k,new T.BufferAttribute(copia(s,n),s.itemSize))}
  if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2));g.setIndex(fila(o.geometry,n));g.applyMatrix4(inv.clone().multiply(o.matrixWorld));(by.get(o.material)||by.set(o.material,[]).get(o.material)).push(g)})
 if(sagoma)inv.clone().multiply(sagoma.matrixWorld).decompose(sagoma.position,sagoma.quaternion,sagoma.scale)
 root.clear();if(sagoma&&shade)root.add(sagoma)
 for(const [m,l] of by){const g=mergeGeometries(l);if(!g)continue;const o=new T.Mesh(g,m);o.castShadow=shade&&!m.transparent&&!sagoma;o.receiveShadow=true;if(m.transparent)o.userData.noAO=true;root.add(o)}
}
/** vernici, metalli e plastiche senza disegno in un materiale solo: colore, ruvidità, metallo e lucido stanno nei vertici */
let unico=null
function smalto(){
 if(unico)return unico
 unico=new T.MeshPhysicalMaterial({color:0xffffff,vertexColors:true,clearcoat:1,clearcoatRoughness:.06});unico.customProgramCacheKey=()=>'smalto'
 unico.onBeforeCompile=s=>{s.vertexShader='attribute vec3 rm;varying vec3 vRm;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRm=rm;');s.fragmentShader='varying vec3 vRm;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=vRm.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vRm.y;').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat*=vRm.z;')}
 return unico
}
/** unisce i vertici vicini (passo in metri): la stessa forma con molti meno triangoli, per quando è lontana */
function sfoltita(g,passo){
 const P=g.attributes.position,N=g.attributes.normal,m=new Map(),to=new Uint32Array(P.count),I=g.index.array,out=[],q=x=>Math.round(x/passo)+512,s=x=>x>.35?1:x<-.35?2:0
 for(let i=0;i<P.count;i++){const k=((q(P.getX(i))*1024+q(P.getY(i)))*1024+q(P.getZ(i)))*27+s(N.getX(i))*9+s(N.getY(i))*3+s(N.getZ(i));let v=m.get(k);if(v===undefined)m.set(k,v=i);to[i]=v}
 for(let i=0;i<I.length;i+=3){const a=to[I[i]],b=to[I[i+1]],c=to[I[i+2]];if(a!==b&&b!==c&&a!==c)out.push(a,b,c)}
 const used=new Map(),idx=out.map(v=>used.get(v)??(used.set(v,used.size),used.size-1)),r=new T.BufferGeometry();for(const n of Object.keys(g.attributes)){const a=g.attributes[n],z=a.itemSize,F=new Float32Array(used.size*z);let w=0;for(const v of used.keys()){for(let j=0;j<z;j++)F[w*z+j]=a.array[v*z+j];w++}r.setAttribute(n,new T.BufferAttribute(F,z))}
 r.setIndex(idx);return r
}
const fusi=new Map()
/** mezzo fermo in pochissimi disegni: {vicino, lontano} = due gruppi, il secondo sfoltito */
export function fuso(car,shade,passo=.016){
 const pronti=car.kind&&fusi.get(car.kind);if(pronti)return pronti.map((l,j)=>{const g=new T.Group();for(const [q,m] of l){const o=new T.Mesh(q,m);o.castShadow=shade&&!m.transparent;o.receiveShadow=true;if(m.transparent)o.userData.noAO=true;o.matrixAutoUpdate=false;g.add(o)}g.visible=!j;return g}).reduce((v,g,j)=>(v[j?'lontano':'vicino']=g,v),{})
 const root=car.root;root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),by=new Map(),W=new T.Color(1,1,1)
 root.traverseVisible(o=>{if(!o.isMesh||Array.isArray(o.material))return
  const m=o.material,a=o.geometry.attributes,n=a.position.count,solo=!m.map&&!m.transparent&&!m.normalMap&&m.isMeshStandardMaterial&&!(m.emissiveIntensity>0&&m.emissive&&m.emissive.r+m.emissive.g+m.emissive.b>.01),g=new T.BufferGeometry()
  const put=(k,z,f)=>{const F=new Float32Array(n*z);for(let i=0;i<n;i++)for(let j=0;j<z;j++)F[i*z+j]=f(i,j);g.setAttribute(k,new T.BufferAttribute(F,z))}
  for(const k of ['position','normal'])g.setAttribute(k,new T.BufferAttribute(copia(a[k],n),3))
  if(solo){const c=m.color||W,r=[m.roughness,m.metalness,m.clearcoat||0],k=['r','g','b'];put('color',3,(i,j)=>c[k[j]]*(a.color&&m.vertexColors?a.color.getComponent(i,j):1));put('rm',3,(i,j)=>r[j])}
  else{put('uv',2,(i,j)=>a.uv?a.uv.getComponent(i,j):0);if(a.color&&m.vertexColors)put('color',3,(i,j)=>a.color.getComponent(i,j))}
  g.setIndex(fila(o.geometry,n));g.applyMatrix4(inv.clone().multiply(o.matrixWorld));const M=solo?smalto():m;(by.get(M)||by.set(M,[]).get(M)).push(g)})
 const vicino=new T.Group(),lontano=new T.Group();for(const [m,l] of by){const g=mergeGeometries(l);if(!g)continue;for(const [to,q] of [[vicino,g],[lontano,sfoltita(g,passo)]]){const o=new T.Mesh(q,m);o.castShadow=shade&&!m.transparent;o.receiveShadow=true;if(m.transparent)o.userData.noAO=true;o.matrixAutoUpdate=false;to.add(o)}}
 if(car.kind)fusi.set(car.kind,[vicino,lontano].map(g=>g.children.map(o=>[o.geometry,o.material])))
 lontano.visible=false;return {vicino,lontano}
}
