// Acqua vera: mare con onde in 3D e lago che riflette le rive.
// Il colore nasce da riflesso del cielo (Fresnel), luce diffusa nell'acqua, scintillio del sole o della luna e schiuma.
import * as T from 'three'
import {SKY,skyUniforms,sun} from './light.js'
import {seeded} from './rnd.js'
import {LAKE} from './hills.js'

/** livello medio del mare: il bordo del molo è a y 0.2 */
export const SEA=-1.55
// onde lunghe: direzione, lunghezza e ampiezza in metri
const SWELL=[[-.94,.34,34,.17],[-.80,-.60,21,.1],[-.99,-.12,13,.062],[-.55,.83,8.2,.034]]
/** altezza dell'onda in un punto (stesse onde dello shader) */
export const swellAt=(x,z,t)=>{let h=0;for(const [a,b,l,g] of SWELL){const k=6.28319/l,q=Math.hypot(a,b),p=(x*a+z*b)/q*k-t*Math.sqrt(9.81*k);h+=g*(Math.sin(p)+.22*Math.sin(2*p+1.57))}return h*skyUniforms.mosso.value}
const N=256

/** increspature piccole, ripetibili senza giunte: pendenza x, pendenza z, altezza */
function ripples(){
 const r=seeded(5),h=new Float32Array(N*N),w=[]
 for(let i=0;i<70;i++){const k=2+r()**1.6*30,a=(r()-.5)*2.6+Math.PI,x=Math.round(Math.cos(a)*k),y=Math.round(Math.sin(a)*k),l=Math.hypot(x,y)||1;w.push([x,y,l**-1.25,r()*6.283])}
 for(const [x,y,a,p] of w)for(let j=0;j<N;j++)for(let i=0;i<N;i++)h[j*N+i]+=Math.sin((x*i+y*j)/N*6.28319+p)*a
 let m=0;for(const v of h)m+=v*v;m=Math.sqrt(m/h.length)
 const d=new Uint8Array(N*N*4),at=(i,j)=>h[(j+N)%N*N+(i+N)%N]/m,c=v=>Math.max(0,Math.min(255,128+v))
 for(let j=0;j<N;j++)for(let i=0;i<N;i++)d.set([c((at(i+1,j)-at(i-1,j))*190),c((at(i,j+1)-at(i,j-1))*190),c(at(i,j)*42),255],(j*N+i)*4)
 const t=new T.DataTexture(d,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=8;t.needsUpdate=true
 return t
}
const f=v=>v.toFixed(4)
const swell=SWELL.map(([x,z,l,a])=>{const k=6.28319/l,q=Math.hypot(x,z),s=Math.sqrt(9.81*k);return `{float p=dot(q,vec2(${f(x/q)},${f(z/q)}))*${f(k)}-time*${f(s)},g=${f(a)}*(1.-smoothstep(${f(l*7)},${f(l*22)},dist));h+=g*(sin(p)+.22*sin(2.*p+1.57));s+=vec2(${f(x/q)},${f(z/q)})*${f(k)}*g*(cos(p)+.44*cos(2.*p+1.57));}`}).join('\n')
const WAVES='uniform float mosso;\nvec3 waves(vec2 q,float dist){float h=0.;vec2 s=vec2(0.);\n'+swell+'\nreturn vec3(h,s)*mosso;}\n'

const shared={bumps:{value:null},mirror:{value:null},mirrorOn:{value:0},keyColor:{value:new T.Color()},quay:{value:new T.Vector3(18,-800,700)}}
function material(lake){
 shared.bumps.value??=ripples()
 return new T.ShaderMaterial({
  transparent:lake,uniforms:{...skyUniforms,...shared},
  vertexShader:'uniform float time;varying vec3 wp;varying float up;varying vec4 clip;\n'+WAVES+`void main(){
   vec4 w=modelMatrix*vec4(position,1.);up=0.;
   ${lake?'':'up=waves(w.xz,distance(w.xz,cameraPosition.xz)).x;w.y+=up;'}
   wp=w.xyz;clip=projectionMatrix*viewMatrix*w;gl_Position=clip;}`,
  fragmentShader:SKY+WAVES+`
  uniform sampler2D bumps,mirror;uniform float mirrorOn;uniform vec3 keyColor,quay;
  varying vec3 wp;varying float up;varying vec4 clip;
  vec2 bump(vec2 p){return (texture2D(bumps,p).rg-.5)*2.;}
  void main(){
   vec3 toEye=cameraPosition-wp;float dist=length(toEye);vec3 V=toEye/dist;vec2 q=wp.xz;
   float gust=.65+.7*noise(q*.012+time*.03);
   // increspature a tre scale che scorrono in direzioni diverse
   vec2 small=bump(q*.31+vec2(.11,.035)*time)*.16+bump(q.yx*.113-vec2(.021,.05)*time)*.17+bump(q*.037+vec2(.012,-.009)*time)*.13;
   small+=rain*bump(q*1.7+time*vec2(.7,-.9))*.16;
   ${lake?'vec2 s=small*.34*gust;':'vec3 w=waves(q,dist);vec2 s=w.yz+small*gust;'}
   s/=1.+dist*.0035;
   vec3 n=normalize(vec3(-s.x,1.,-s.y));
   float nv=clamp(dot(n,V),.015,.999),rough=${lake?'.03':'.1'}+.08*smoothstep(20.,400.,dist);
   float fres=.02+.98*pow(1.-nv,5.*exp(-2.2*rough))/(1.+16.*pow(rough,1.5));
   vec3 R=reflect(-V,n);R.y=abs(R.y)+rough*.25;R=normalize(R);
   vec3 refl=skyAt(R,0.);
   ${lake?`{vec2 m=vec2(.5)+vec2(.5,-.5)*clip.xy/clip.w;m+=vec2(s.x,abs(s.y))*vec2(.32,.5)*smoothstep(0.,25.,dist);
    refl=mix(refl,texture2D(mirror,clamp(m,.004,.996)).rgb*.7+texture2D(mirror,clamp(m+vec2(.002,.012),.004,.996)).rgb*.3,mirrorOn);}`:''}
   // luce che entra nell'acqua e torna su, più verde sulle creste
   vec3 L=sun.y>-.02?sun:normalize(vec3(-sun.x,max(.35,-sun.y),-sun.z));
   float lum=mix(mix(.34,1.,day),.17,night)*(1.-rain*.5);
   vec3 body=${lake?'vec3(.012,.05,.045)':'vec3(.008,.052,.078)'}*lum;
   body+=vec3(.012,.115,.1)*lum*clamp(up*1.7+.16+small.x*.35,0.,.7)*(.35+pow(max(dot(-V,L),0.),3.));
   ${lake?'':`// baia: fondale basso e chiaro vicino alla riva curva (baia.js)
   float zl=min(1.12,abs(q.y+590.)/140.),baia=smoothstep(-752.,-734.,q.y)*(1.-smoothstep(-453.,-450.,q.y)),off=(q.y>quay.y&&q.y<quay.z)?q.x-(q.y<-734.||q.y>-397.5?quay.x:q.y>-451.5?62.:66.+10.*zl*zl*zl):99.,fondo=max(0.,off*.046+up);
   body=mix(body,mix(vec3(.40,.35,.25),mix(vec3(.05,.34,.33),vec3(.012,.13,.17),smoothstep(.7,3.6,fondo)),smoothstep(.02,.62,fondo))*lum,baia*(1.-smoothstep(3.,6.5,fondo)));fres*=mix(1.,smoothstep(-.1,.5,fondo),baia);`}
   vec3 c=mix(body,refl,fres);
   // scintillio: tante piccole facce che specchiano il sole
   vec3 H=normalize(V+L);float nh=max(dot(n,H),0.),p=mix(900.,170.,smoothstep(0.,350.,dist));
   c+=keyColor*pow(nh,p)*(p+8.)*.0042*(1.-rain*.93)*(.25+fres);
   ${lake?`float d=distance(q,vec2(${f(LAKE.x)},${f(LAKE.z)})),depth=max(0.,(124.-d)*.095+small.x*.05);
   float a=1.-exp(-depth*2.1);a=max(a,fres*smoothstep(0.,.12,depth));
   gl_FragColor=vec4(clamp(c,0.,40.),a);`:`
   // schiuma: sulle creste più alte e contro il molo
   float t1=texture2D(bumps,q*.09+time*.008).b,t2=texture2D(bumps,q.yx*.27-time*.013).b,lace=smoothstep(.46,.74,t1*.55+t2*.5);
   float crest=smoothstep(.2,.36,up+(t1-.5)*.12)*(1.-smoothstep(40.,260.,dist))*gust;
   // vento teso: le ochette bianche al largo
   crest=max(crest,smoothstep(1.12,1.5,mosso)*smoothstep(.1,.34,up+small.x*.9)*smoothstep(.48,.72,noise(q*.21+time*vec2(.35,.2)))*(1.-smoothstep(260.,900.,dist))*1.15);
   float wash=(1.-smoothstep(.1,3.4,off+sin(q.y*.35+time*.9)*.5+up*2.))*step(-1.,off);
   wash=mix(wash,max((1.-smoothstep(.02,.16,fondo+(t1-.5)*.1))*step(-12.,off),(1.-smoothstep(0.,.05,abs(fondo-.42-.1*sin(q.y*.07+time*.5))-(t1-.42)*.16))*.75),baia);
   float foam=clamp(crest*lace*.75+wash*(.25+.75*lace),0.,.92);
   c=mix(c,vec3(.62,.68,.7)*(lum*.9+.02)+refl*.12,foam);
   // all'orizzonte si perde nella foschia
   vec3 hz=skyAt(normalize(vec3(-V.x,.012,-V.z)),0.);
   c=mix(c,hz,smoothstep(500.,1480.,dist)*.85+.15*smoothstep(1300.,1490.,dist));
   c=mix(c,hz,rain*(1.-exp(-dist*.0045)));
   c=mix(c,hz,1.-exp(-foschia*(dist*.0022+dist*dist*.00011*foschia)));
   gl_FragColor=vec4(clamp(c,0.,40.),1.);`}
   #include <colorspace_fragment>
  }`})
}
/** Mare: disco che segue la telecamera, fitto vicino e largo fino all'orizzonte */
export function sea(){
 const R=124,A=220,p=[0,0,0],ix=[]
 for(let i=0;i<R;i++){const r=1.2*Math.pow(1500/1.2,i/(R-1));for(let j=0;j<A;j++){const a=j/A*Math.PI*2;p.push(Math.cos(a)*r,0,Math.sin(a)*r)}}
 const id=(i,j)=>1+i*A+j%A
 for(let j=0;j<A;j++){ix.push(0,id(0,j+1),id(0,j));for(let i=0;i<R-1;i++)ix.push(id(i,j),id(i,j+1),id(i+1,j),id(i,j+1),id(i+1,j+1),id(i+1,j))}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix)
 const m=new T.Mesh(g,material(false));m.frustumCulled=false;m.renderOrder=2;m.position.y=SEA;m.userData.noAO=true
 return m
}
/** Superficie del lago */
export function lakeWater(){
 const m=new T.Mesh(new T.CircleGeometry(LAKE.r+14,72).rotateX(-Math.PI/2),material(true));m.position.set(LAKE.x,LAKE.y,LAKE.z);m.userData.noAO=true
 return m
}
export const waterUniforms=shared
