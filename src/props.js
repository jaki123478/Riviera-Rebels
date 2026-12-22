// Oggetti particolari degli interni: vetrine, ponte dell'officina, caveau, pista da ballo, gelati, menu appesi...
import * as T from 'three'
import {MENU} from './rooms.js'
/** Costruisce l'arredo speciale i, se lo è. k = attrezzi della stanza (interiors.js). Vero se l'ha fatto */
export function prop(i,k){
 const {put,box,side,std,glow,glass,steel,wood,frame,texture,H}=k,y=i.y||0,f=i.f||'P'
 // pezzo spostato rispetto all'oggetto: s di lato, u in alto, e verso chi guarda
 const bit=(o,s=0,u=0,e=0)=>{const [d,w]=side({...i,f},s,e);return put(o,d,w,y+u,f)}
 const cyl=(r,R,h,m,n=24)=>{const o=new T.Mesh(new T.CylinderGeometry(r,R,h,n),m);o.castShadow=o.receiveShadow=true;return o}
 if(i.glass){
  const [w,h,d]=i.glass;if(d<.1){bit(new T.Mesh(new T.PlaneGeometry(w,h),glass),0,h/2);for(let s=-w/2;s<=w/2+.01;s+=w/4)bit(box(.05,h,.06,steel),s,h/2);bit(box(w,.05,.06,steel),0,h);return true}
  const o=new T.Mesh(new T.BoxGeometry(w,h,d),glass);bit(o,0,h/2);bit(box(w,.015,d,std(0xc8b190,.7)),0,.008)
  for(const s of [-1,1])for(const e of [-1,1])bit(box(.014,h,.014,steel),s*w/2,h/2,e*d/2);for(const e of [-1,1])bit(box(w,.014,.014,steel),0,h,e*d/2);return true
 }
 if(i.board){
  const [w,h]=i.board,m=texture(256,256,c=>{c.fillStyle='#8c7a60';c.fillRect(0,0,256,256);c.fillStyle='#3b3125';for(let a=8;a<256;a+=16)for(let b=8;b<256;b+=16){c.beginPath();c.arc(a,b,2,0,7);c.fill()}});m.wrapS=m.wrapT=T.RepeatWrapping;m.repeat.set(w/.6,h/.6)
  bit(new T.Mesh(new T.BoxGeometry(w,h,.03),std(0xffffff,.8,0,{map:m})));for(const s of [-1,1])bit(box(w+.12,.07,.06,wood),0,s*(h/2+.03));for(const s of [-1,1])bit(box(.07,h+.12,.06,wood),s*(w/2+.03));return true
 }
 if(i.steel){const [w,h,d]=i.steel;bit(box(w,h,d,steel),0,h/2);for(let a=-w/2+.5;a<w/2;a+=1)bit(box(.02,h*.7,.01,frame),a,h*.45,d/2);return true}
 if(i.espresso){
  bit(box(.86,.44,.5,steel,.05),0,.27);bit(box(.8,.06,.36,frame),0,.06,.12);for(const s of [-.22,.22]){bit(cyl(.035,.035,.07,frame,14),s,.3,.28);const h=cyl(.014,.014,.16,wood,8);bit(h,s,.27,.36).rotation.x=Math.PI/2}
  for(let a=0;a<8;a++)bit(cyl(.035,.026,.055,std(0xf6f3ec,.3),14),-.3+a%4*.18,.53,a>3?.1:-.08);return true}
 if(i.menu||i.poster){
  const [w,h]=i.s||[2.4,1.3],m=texture(1024,Math.round(1024*h/w),(c,W,Q)=>{
   if(i.menu){c.fillStyle='#1c1f1e';c.fillRect(0,0,W,Q);c.strokeStyle='#7c5b38';c.lineWidth=16;c.strokeRect(8,8,W-16,Q-16);c.fillStyle='#f4ead2';c.textAlign='center';c.font='700 74px Georgia,serif';c.fillText('Menu',W/2,92);const L=MENU[i.menu]||[],st=(Q-150)/L.length;c.font='600 46px Georgia,serif';L.forEach(([n,p],a)=>{const Y=150+st*(a+.55);c.textAlign='left';c.fillText(n,64,Y);c.textAlign='right';c.fillStyle='#ffc86b';c.fillText(p+' CR',W-64,Y);c.fillStyle='#f4ead2'})}
   else{const q=c.createLinearGradient(0,0,W,Q);q.addColorStop(0,'#20262c');q.addColorStop(1,'#3b2c25');c.fillStyle=q;c.fillRect(0,0,W,Q);c.textAlign='center';c.fillStyle='#f6efe0';let s=Math.min(150,Q*.42);do{c.font='900 '+s+'px Cond,sans-serif';s-=4}while(c.measureText(i.poster).width>W-90);c.fillText(i.poster,W/2,Q*.52);c.fillStyle='#e8b35e';c.font='600 '+Math.min(48,Q*.14)+'px Base,sans-serif';c.fillText(i.sub||'',W/2,Q*.8,W-90)}
  });m.anisotropy=8
  bit(box(w+.08,h+.08,.05,frame));const l=i.menu?.5:.1;bit(new T.Mesh(new T.PlaneGeometry(w,h),std(0xffffff,.6,0,{map:m,emissive:0xffffff,emissiveMap:m,emissiveIntensity:l})),0,0,.03);return true}
 if(i.tires){for(let a=0;a<4;a++){const o=new T.Mesh(new T.TorusGeometry(.25,.105,14,30),std(0x17181a,.9));o.castShadow=true;bit(o,0,.11+a*.21).rotation.x=Math.PI/2;const h=cyl(.17,.17,.12,steel,20);bit(h,0,.11+a*.21)}return true}
 if(i.lift){ // ponte a due colonne: la macchina la mette interiors.js
  const r=std(0xb3261e,.45);for(const s of [-1,1]){const P=(o,u,e=0,q=0)=>bit(o,s*(1.45-q),u-y,e);P(box(.34,3.3,.3,r),1.65);P(box(.5,.05,.7,r),.025);for(const e of [-.75,.75]){P(box(.7,.1,.13,frame),y+.04,e*.7,.3);P(cyl(.09,.09,.08,frame,12),y+.12,e*.7,.62)}}bit(box(3.2,.16,.24,r),0,3.32-y);return false}
 if(i.dance){
  const [w,d]=i.dance,m=new T.ShaderMaterial({uniforms:{t:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float t;void main(){vec2 g=u*6.,c=floor(g),q=abs(fract(g)-.5);float b=floor(t*2.1);float h=fract(sin(dot(c+b*.37,vec2(12.9,78.2)))*4375.5);vec3 k=.5+.5*cos(6.28*(h+vec3(0.,.33,.67)));float e=smoothstep(.5,.43,max(q.x,q.y));gl_FragColor=vec4(mix(vec3(.02),k*(.12+.55*step(.45,h)),e),1.);}'})
  const o=new T.Mesh(new T.PlaneGeometry(w,d),m);o.onBeforeRender=()=>{m.uniforms.t.value=performance.now()/1000};bit(o,0,.03).rotation.set(-Math.PI/2,0,0);bit(new T.Mesh(new T.BoxGeometry(w+.2,.03,d+.2),steel),0,.012);return true}
 if(i.ball){const o=new T.Mesh(new T.IcosahedronGeometry(.36,3),new T.MeshStandardMaterial({color:0xffffff,metalness:1,roughness:.12,flatShading:true}));o.onBeforeRender=()=>{o.rotation.y=performance.now()/2600};bit(o);bit(cyl(.01,.01,.6,steel,6),0,.6);for(const [s,c] of [[-1.6,0xff3fa4],[1.6,0x3fb6ff]]){bit(cyl(.1,.14,.26,frame,16),s,.3);bit(cyl(.095,.095,.02,glow(c),16),s,.16)}return true}
 if(i.dj){bit(box(2.6,1.05,.8,std(0x141519,.35)),0,.53);bit(box(2.3,.7,.03,glow(0x6b2fb0)),0,.5,.41);for(const s of [-.8,.8]){bit(cyl(.2,.2,.03,frame,28),s,1.07);bit(cyl(.17,.17,.02,std(0x0b0b0c,.2),28),s,1.09)}bit(box(.5,.08,.5,steel),0,1.09);for(const s of [-1.9,1.9])for(const u of [.55,1.6]){bit(box(.7,1,.6,std(0x0f1012,.6)),s,u);for(const v of [-.18,.24])bit(cyl(v<0?.24:.13,v<0?.24:.13,.04,std(0x2a2c30,.4),22),s,u+v,.31).rotation.x=Math.PI/2}return true}
 if(i.vault){
  bit(box(3.3,3.4,.12,std(0x8d9398,.35,.8),.05));const D=(o,s,u,e)=>bit(o,s,u,e).rotateX(Math.PI/2)
  D(cyl(1.35,1.4,.16,steel,48),0,0,.12);D(cyl(1.12,1.12,.12,std(0xa3a9ad,.25,.9),48),0,0,.22);for(let a=0;a<12;a++)D(cyl(.055,.055,.1,frame,12),Math.cos(a*Math.PI/6)*1.24,Math.sin(a*Math.PI/6)*1.24,.22)
  const w=new T.Mesh(new T.TorusGeometry(.36,.03,10,36),steel);bit(w,0,0,.42);D(cyl(.07,.07,.22,steel,16),0,0,.34);for(let a=0;a<3;a++){const b=bit(box(.04,.74,.04,steel),0,0,.42);b.rotateZ(a*Math.PI/3)}bit(box(.3,.4,.06,frame),.95,-1.2,.1);return true}
 if(i.vest){const m=std(i.c,.95),o=new T.Mesh(new T.CapsuleGeometry(.2,.3,8,20),m);o.scale.set(1.02,1,.72);o.castShadow=true;bit(o,0,1.27);for(const s of [-.11,.11]){bit(box(.1,.14,.05,m),s,1.12,.155);bit(box(.08,.3,.3,m),s*1.15,1.5,-.0)}bit(box(.26,.08,.03,std(0x111111,.9)),0,1.36,.155);return true}
 if(i.target){const m=texture(256,360,c=>{c.fillStyle='#e9e2d0';c.fillRect(0,0,256,360);c.fillStyle='#1b1b1b';c.beginPath();c.arc(128,74,38,0,7);c.fill();c.beginPath();c.roundRect(48,112,160,240,46);c.fill();c.strokeStyle='#e9e2d0';for(const r of [22,46,70]){c.lineWidth=2;c.beginPath();c.ellipse(128,214,r*.8,r*1.3,0,0,7);c.stroke()}c.fillStyle='#e9e2d0';for(const [a,b] of [[120,200],[136,221],[128,230],[111,214],[150,190]]){c.beginPath();c.arc(a,b,4,0,7);c.fill()}});bit(new T.Mesh(new T.PlaneGeometry(.9,1.26),std(0xffffff,.9,0,{map:m})),0,0,.01);return true}
 if(i.burgers){const bun=std(0xc98a43,.55),meat=std(0x4a2818,.9),leaf=std(0x5d8c34,.8),ch=std(0xf0b020,.6),n=i.burgers
  if(i.tray)bit(box(n*.2+.24,.02,.32,std(0x8c2f22,.5)),0,.01)
  for(let a=0;a<n;a++){const s=(a-(n-1)/2)*.2;bit(cyl(.06,.055,.025,bun),s,.035);bit(cyl(.066,.066,.022,meat),s,.058);bit(box(.105,.006,.105,ch,.002),s,.072);bit(cyl(.07,.07,.01,leaf,9),s,.08);const top=new T.Mesh(new T.SphereGeometry(.062,20,10,0,Math.PI*2,0,Math.PI/2),bun);top.scale.y=.75;bit(top,s,.085)}
  if(i.tray){const s=n*.1+.05;bit(box(.09,.09,.05,std(0xc22a1e,.7)),s,.06);for(let a=0;a<9;a++)bit(box(.012,.1,.012,std(0xf0c04c,.7),.002),s-.032+a%5*.016,.12,(a>4?.01:-.008)).rotateZ((a%3-1)*.14)}return true}
 if(i.fry){bit(box(.9,.12,.6,steel),0,.06);for(const s of [-.2,.2]){bit(box(.3,.02,.4,std(0x8a5a14,.2)),s,.125);bit(box(.26,.14,.34,frame),s,.18);bit(box(.03,.03,.34,frame),s,.26,.3)}bit(box(1,.5,.7,steel),0,1.45);return true}
 if(i.gelato){const [w,h,d]=i.gelato,C=[0xf4e3b8,0x5a3220,0xe8a6b4,0xbfd9a0,0xf3f0e6,0xc98d52,0xb9304a,0x9ed4e6,0xf0c24a,0x7a5c8e]
  bit(box(w,h*.72,d,std(0xf4f6f6,.25)),0,h*.36);bit(box(w-.1,.3,.02,glow(0x8fc9dc)),0,.32,d/2+.005);bit(box(w,.05,d,steel),0,h*.74)
  for(let a=0;a<10;a++)for(const e of [-.2,.2]){const s=(a+.5)/10*w-w/2,c=C[(a*3+(e>0?4:0))%10];bit(box(w/10-.05,.05,.36,steel),s,h*.78,e);const o=new T.Mesh(new T.SphereGeometry(.2,18,12),std(c,.75));o.scale.set(1,.55,.85);bit(o,s,h*.8,e);const o2=o.clone();o2.scale.set(.6,.4,.5);bit(o2,s+.04,h*.88,e-.02)}
  const g=new T.Mesh(new T.PlaneGeometry(w,.55),glass);bit(g,0,h*.74+.24,d/2-.06);g.rotateX(-.35);bit(new T.Mesh(new T.PlaneGeometry(w,d*.6),glass),0,h*.74+.5,-.1).rotateX(-Math.PI/2);return true}
 if(i.packs){ // scaffale dei tabacchi e delle caramelle: scatoline colorate
  const [w,h]=i.packs;bit(box(w,h,.05,wood),0,0,-.02);const C=[0xb3261e,0xf0efe8,0x1f4e8c,0x2f6b3a,0xe0b040,0x26282c],G=new T.BoxGeometry(.075,.13,.05),n=Math.floor(w/.1),r=6,L=new T.InstancedMesh(G,std(0xffffff,.6),n*r),o=new T.Object3D(),c=new T.Color()
  for(let a=0;a<r;a++){bit(box(w,.02,.12,wood,.004),0,(a-.5)*h/r-h/2+.24,.04)}
  for(let a=0;a<r;a++)for(let b=0;b<n;b++){o.position.set((b+.5)/n*w-w/2,(a-.5)*h/r-h/2+.32,.05);o.updateMatrix();L.setMatrixAt(a*n+b,o.matrix);L.setColorAt(a*n+b,c.setHex(C[(a*5+Math.floor(b/3))%6]))}
  L.computeBoundingSphere();bit(L);return true}
 return false
}
