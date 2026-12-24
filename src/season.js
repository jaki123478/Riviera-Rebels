// Stagioni: neve che si posa su tutto ciò che guarda in alto (con le tracce delle ruote sulla strada), foglie d'autunno, erba secca d'estate.
import * as T from 'three'
import {seeded} from './rnd.js'
import {cambia} from './gemelli.js'
const neve=m=>{m.defines={...m.defines,SNOW:1};m.needsUpdate=true}
export const SEASONS=['Primavera','Estate','Autunno','Inverno']
/** choice: 'auto' = come il calendario, oppure 0..3; cover = neve a terra 0..1 */
export const season={choice:'auto',now:0,cover:0,ready:false}
export const calendar=(d=new Date())=>[3,3,0,0,0,1,1,1,2,2,2,3][d.getMonth()]
// un solo vettore condiviso da tutti i materiali: neve, autunno, estate
const K=new Float32Array(3)
const HEAD=`
#ifdef SNOW
uniform float snowK[3];
float sh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4375.5);}
float sn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(sh(i),sh(i+vec2(1.,0.)),f.x),mix(sh(i+vec2(0.,1.)),sh(i+vec2(1.,1.)),f.x),f.y);}
#endif
`,BODY=`
#ifdef SNOW
{
 vec3 sp=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz,su=inverseTransformDirection(normal,viewMatrix);
 // foglie ed erba cambiano colore solo in campagna: le palme restano verdi
 float leaf=clamp((diffuseColor.g-max(diffuseColor.r*.96,diffuseColor.b))*14.,0.,1.)*step(sp.x,-884.);
 if(leaf>0.){float l=dot(diffuseColor.rgb,vec3(.3,.6,.1)),v=sn(sp.xz*.06)*.7+sn(sp.xz*.9)*.3;
  diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(1.9,.72,.12),vec3(1.75,1.15,.2),v)*l*1.15,leaf*snowK[1]*(.35+.65*v));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.45,1.2,.55)*l,leaf*snowK[2]*.45*v);}
 if(snowK[0]>.01){
  float n=sn(sp.xz*.55)*.5+sn(sp.xz*2.3)*.3+sn(sp.xz*9.)*.2,c=smoothstep(.3,.72,su.y+(n-.5)*.35)*smoothstep(1.02-snowK[0]*1.15,1.22-snowK[0]*1.15,n+.18);
  c*=1.-leaf*.45;
  // sulla strada resta meno neve, e le ruote la schiacciano in due strisce per corsia
  if(sp.y<.07&&sp.x>-881.&&sp.x<12.){vec2 g=abs(mod(sp.xz+62.,124.)-62.);float e=min(g.x,g.y);if(e<11.8){float o=abs(abs(e-5.45)-2.35),t=1.-smoothstep(.16,.46,abs(o-.76)+(n-.5)*.22);t=max(t,1.-smoothstep(10.,14.,max(g.x,g.y)));c*=mix(.82,.12,t);diffuseColor.rgb*=1.-.35*snowK[0]*t;}}
  vec3 w=vec3(.5,.54,.61)*(.78+.3*n);
  diffuseColor.rgb=mix(diffuseColor.rgb,w,c);roughnessFactor=mix(roughnessFactor,.82,c);metalnessFactor*=1.-c;
 }
}
#endif
`
T.ShaderChunk.normal_pars_fragment+=HEAD
T.ShaderChunk.normal_fragment_maps+=BODY
for(const k of ['standard','physical'])T.ShaderLib[k].uniforms.snowK={value:K}
/** prepara i materiali del paesaggio (anche quelli che arrivano dopo): da qui in poi prendono neve e colori di stagione; userData.asciutto = al coperto, niente neve */
export function dress(group){
 group.traverse(o=>{if(!o.isMesh)return;for(const m of Array.isArray(o.material)?o.material:[o.material])if(m.isMeshStandardMaterial&&!m.defines?.SNOW&&!m.userData.asciutto)cambia(m,o,'neve',neve)})
}
/** fiocchi: seguono la telecamera e scendono ondeggiando */
export function flakes(scene){
 const N=5200,p=new Float32Array(N*3),r=seeded(77);for(let i=0;i<N*3;i++)p[i]=r()*(i%3===1?18:34)
 const m=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(p,3)),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:{value:0},cam:{value:new T.Vector3()},k:{value:0},lum:{value:1},px:{value:1},off:{value:new T.Vector2()}},
  vertexShader:'uniform float time,px,k;uniform vec2 off;uniform vec3 cam;varying float f;void main(){vec3 q=position;float i=fract(position.x*7.13+position.z*3.7);q.y-=time*(1.1+i*.9);q.x+=off.x+sin(time*1.1+i*40.)*.35;q.z+=off.y+cos(time*.9+i*31.)*.35;vec3 b=vec3(34.,18.,34.),c=cam-b*.5;q=c+mod(q-c,b);float d=distance(q,cam);f=smoothstep(17.,9.,d)*smoothstep(.5,1.6,d)*step(i,k);vec4 v=viewMatrix*vec4(q,1.);gl_PointSize=px*(16.+i*20.)/max(1.,-v.z);gl_Position=projectionMatrix*v;}',
  fragmentShader:'uniform float lum;varying float f;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.||f<=0.)discard;gl_FragColor=vec4(vec3(.93,.96,1.)*lum,(1.-r*r)*f*.85);}'}))
 m.frustumCulled=false;m.userData.noAO=true;m.visible=false;scene.add(m)
 return (cam,time,k,lum,px,off)=>{m.visible=k>.02;if(!m.visible)return;const u=m.material.uniforms;if(off)u.off.value.copy(off);u.time.value=time%2000;u.cam.value.copy(cam.position);u.k.value=k;u.lum.value=lum;u.px.value=px}
}
/** avanza la stagione: fall = quanto sta nevicando (0..1) */
export function advance(dt,fall,city){
 const s=season.now=season.choice==='auto'?calendar():season.choice,winter=s===3
 if(!season.ready){season.ready=true;season.cover=winter?.72:0}
 // si accumula mentre nevica, poi si scioglie piano fino a un velo
 const goal=!winter?0:fall>.05?1:.5,rate=goal>season.cover?fall/70:winter?1/420:1/6
 season.cover+=Math.sign(goal-season.cover)*Math.min(Math.abs(goal-season.cover),rate*(dt||0))
 K[0]=city?season.cover:0;K[1]=s===2?1:0;K[2]=s===1?1:0
}
