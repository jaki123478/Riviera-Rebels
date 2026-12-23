// Tempo atmosferico: tipi di tempo diversi per stagione, vento a raffiche che muove alberi, mare e pioggia, fulmini, foglie nell'aria, schizzi.
import * as T from 'three'
import {season} from './season.js'
import {clock} from './landkit.js'
import {seeded} from './rnd.js'
/** valori d'arrivo di ogni tempo, da 0 a 1; fili = nuvole alte e sfilacciate invece che a batuffoli */
export const TIPI={
 sereno:{nome:'Sereno',icona:'☀️',pioggia:0,nubi:.1,nebbia:0,vento:.15,fili:.6},
 variabile:{nome:'Poco nuvoloso',icona:'⛅',pioggia:0,nubi:.48,nebbia:0,vento:.34,fili:.1},
 coperto:{nome:'Coperto',icona:'☁️',pioggia:0,nubi:.95,nebbia:.08,vento:.28,fili:0},
 foschia:{nome:'Foschia',icona:'🌫️',pioggia:0,nubi:.3,nebbia:.4,vento:.05,fili:.8},
 nebbia:{nome:'Nebbia',icona:'🌫️',pioggia:0,nubi:.6,nebbia:1,vento:.03,fili:.3},
 pioviggine:{nome:'Pioviggine',icona:'🌦️',pioggia:.26,nubi:.96,nebbia:.22,vento:.14,fili:0,neve:'Nevischio'},
 pioggia:{nome:'Pioggia',icona:'🌧️',pioggia:.66,nubi:1,nebbia:.1,vento:.42,fili:0,neve:'Neve'},
 temporale:{nome:'Temporale',icona:'⛈️',pioggia:1,nubi:1,nebbia:0,vento:.86,fili:0,lampi:true,neve:'Bufera di neve'},
 maestrale:{nome:'Vento forte',icona:'🌬️',pioggia:0,nubi:.26,nebbia:0,vento:1,fili:.9}
}
// quanto spesso capita ogni tempo: primavera, estate, autunno, inverno
const SPESSO={sereno:[3,6,2,3],variabile:[4,3,2,2],coperto:[1,.3,2,2],foschia:[1,1,1,.6],nebbia:[.2,0,1.5,1],pioviggine:[2,.3,2,2],pioggia:[2,.4,3,2],temporale:[1,1.2,1.5,1],maestrale:[1,1,1.4,1]}
/** tempo di adesso: rain, nubi, nebbia, vento, fili vanno da 0 a 1; left = secondi al prossimo cambio, poi = che cosa arriva */
export const weather={rain:0,nubi:.45,nebbia:0,vento:.3,fili:.2,lampo:0,left:110,tipo:'variabile',poi:'coperto',calmo:false,tuono:null,
 get want(){return TIPI[this.tipo].pioggia},
 set want(v){if(Math.abs(v-this.want)>.02)this.tipo=v>.8?'temporale':v>.45?'pioggia':v>.05?'pioviggine':'sereno'},
 /** nome da mostrare, con la neve al posto della pioggia d'inverno */
 nome(k=this.tipo){const q=TIPI[k];return season.now===3&&q.neve||q.nome},
 icona(k=this.tipo){const q=TIPI[k];return season.now===3&&q.neve?'🌨️':q.icona}}
/** prossimo tempo: la pioggia arriva sempre da un cielo coperto e se ne va schiarendo */
export function prossimo(da,s=season.now,r=Math.random){
 if(da==='coperto'&&r()<.6)return r()<.5?'pioggia':r()<.5?'temporale':'pioviggine'
 if(da==='temporale')return r()<.6?'variabile':'pioviggine'
 const L=Object.keys(SPESSO).filter(k=>k!==da&&!(TIPI[k].pioggia>.5&&TIPI[da].nubi<.9)&&!(k==='nebbia'&&TIPI[da].vento>.5));let n=r()*L.reduce((a,k)=>a+SPESSO[k][s],0)
 return L.find(k=>(n-=SPESSO[k][s])<0)||L[0]
}
/** durata in secondi: i passaggi sono brevi, il bel tempo dura di più */
const durata=k=>({coperto:45,temporale:80,maestrale:85,nebbia:90,foschia:80}[k]||110)*(.75+Math.random()*.6)
// ---- vento: velocità, forza e direzione condivise da tutte le piante ----
export const forza={value:.3},verso={value:new T.Vector2(.8,.6)}
/** spostamento accumulato dell'aria in metri: pioggia, neve, foglie e nuvole lo seguono senza salti */
export const aria=new T.Vector2()
let vecchio=0,dir=.65
/** avanza il tempo; dt = secondi di gioco (0 in pausa), time = orologio delle animazioni */
export function soffia(dt,time,town){
 const q=TIPI[weather.tipo],d=Math.min(.1,Math.max(0,time-vecchio));vecchio=time
 if(dt&&town){
  weather.left-=dt;if(weather.left<=0){weather.tipo=weather.poi;weather.left=durata(weather.tipo);weather.poi=prossimo(weather.tipo)}
  const verso=(n,v,s)=>{weather[n]+=Math.sign(v-weather[n])*Math.min(Math.abs(v-weather[n]),dt/s)}
  verso('nubi',q.nubi,16);verso('nebbia',q.nebbia,22);verso('vento',q.vento,12);verso('fili',q.fili,30)
  verso('rain',weather.nubi>.7?q.pioggia:Math.min(weather.rain,q.pioggia),9)
 }
 // raffiche irregolari: onde lente di durata diversa sommate
 const w=town?weather.vento:.2,g=.5*Math.sin(time*.31)+.3*Math.sin(time*.83+1.3)+.2*Math.sin(time*1.9+.4)
 forza.value+=(Math.max(.02,w*(1+.42*g))-forza.value)*Math.min(1,d*2.2)
 dir+=Math.sin(time*.043)*d*.012;verso.value.set(Math.cos(dir),Math.sin(dir))
 clock.value+=d*(.5+1.5*forza.value);aria.addScaledVector(verso.value,d*(.5+11*forza.value))
 return d
}
const TESTA=`uniform float vT,vF;uniform vec2 vD;
float raffica(vec2 p){float a=dot(p,vD)*.045-vT*.9;return vF*(.62+.26*sin(a)+.2*sin(a*2.3+dot(p,vec2(-vD.y,vD.x))*.06+1.7));}
vec3 inLocale(vec3 w,mat4 m){return (vec4(w,0.)*m).xyz/max(1e-4,dot(m[0].xyz,m[0].xyz));}
`
/** fa muovere un materiale istanziato: corpo = GLSL che sposta 'transformed'; altri = uniform in più */
export function alVento(mat,corpo,altri={}){
 const era=mat.onBeforeCompile,nomi=Object.entries(altri).map(([k,u])=>'uniform '+(u.value.isVector4?'vec4 ':'float ')+k+';\n').join('')
 mat.onBeforeCompile=function(q,r){era?.call(this,q,r);Object.assign(q.uniforms,{vT:clock,vF:forza,vD:verso},altri);q.vertexShader=TESTA+nomi+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{'+corpo+'}')}
 mat.customProgramCacheKey=()=>'vento/'+corpo.length+corpo.slice(-90)+(era?era.toString().length:0);mat.needsUpdate=true;return mat
}
// vK = metri di cui si piega la cima, metri di tremolio delle foglie, velocità, altezza della pianta
const FUSTO='vec2 vp=instanceMatrix[3].xz;float vt=position.y/vK.w;vec2 vw=vD*raffica(vp)*vK.x*vt*vt*(1.+.4*sin(vT*vK.z*.55+vp.x*.4+vp.y*.3));transformed+=inLocale(vec3(vw.x,0.,vw.y),instanceMatrix);'
/** alberi: ogni specie ha la sua elasticità; foglie=false per tronco e rami */
export const chioma=(mat,K,foglie)=>alVento(mat,FUSTO+(foglie?'vec4 vo=instanceMatrix*vec4(position,1.);float vf=(.22+raffica(vo.xz)*2.5)*vK.y;transformed+=inLocale(vec3(sin(vT*vK.z+vo.x*1.3+vo.y*2.),sin(vT*vK.z*1.2+vo.z*1.7+vo.x)*.6,cos(vT*vK.z*.9+vo.z*1.3+vo.y*1.6))*vf,instanceMatrix);':''),{vK:{value:new T.Vector4(...K)}})

/** foglie e cartacce portate dal vento, in un riquadro attorno a chi guarda */
function foglie(scene){
 const N=150,r=seeded(812),g=new T.InstancedBufferGeometry(),s=new Float32Array(N*4),c=new Float32Array(N*3)
 g.setAttribute('position',new T.Float32BufferAttribute([0,0,-.055, .03,.006,-.012, 0,0,.05, -.03,.006,-.012, 0,0,.05, 0,-.004,-.055],3));g.setIndex([0,1,2,0,2,3])
 const TINTE=[[.55,.27,.06],[.6,.42,.1],[.35,.17,.05],[.3,.36,.1],[.72,.7,.64]]
 for(let i=0;i<N;i++){s.set([r(),r(),r(),r()],i*4);const k=TINTE[Math.floor(r()*4.4)],l=.7+r()*.5;c.set(k.map(v=>v*l),i*3)}
 g.setAttribute('s',new T.InstancedBufferAttribute(s,4));g.setAttribute('tinta',new T.InstancedBufferAttribute(c,3));g.instanceCount=N
 const u={cam:{value:new T.Vector3()},off:{value:aria},time:{value:0},k:{value:0},lum:{value:1},suolo:{value:0}}
 const m=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:u,vertexShader:`attribute vec4 s;attribute vec3 tinta;uniform vec3 cam;uniform vec2 off;uniform float time,k,suolo;varying vec3 vC;varying float vL;
 mat2 giro(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
 void main(){vec2 c=cam.xz-18.,q=s.xz*36.+off*(.35+.4*s.w)+vec2(sin(time*1.3+s.w*40.),cos(time*1.1+s.w*31.))*.7;q=c+mod(q-c,36.);
 float y=suolo+.05+s.y*s.y*4.6*(.35+.65*abs(sin(time*(.35+.5*s.w)+s.x*20.))),d=distance(q,cam.xz);
 vec3 p=position*(1.1+s.x)*step(fract(s.w*7.7+s.x),k)*smoothstep(18.,13.,d);float a=time*(1.5+4.*s.w)+s.y*30.;p.yz=giro(a)*p.yz;p.xz=giro(a*.6+s.z*6.)*p.xz;vC=tinta;vL=.65+.35*abs(sin(a));
 gl_Position=projectionMatrix*viewMatrix*vec4(vec3(q.x,y,q.y)+p,1.);}`,fragmentShader:'uniform float lum;varying vec3 vC;varying float vL;void main(){gl_FragColor=vec4(vC*vL*lum*1.3,1.);}'}))
 m.frustumCulled=false;m.userData.noAO=true;m.visible=false;scene.add(m)
 return (cam,time,k,lum,y)=>{m.visible=k>.03;if(!m.visible)return;u.cam.value.copy(cam.position);u.time.value=time%2000;u.k.value=Math.min(1,k);u.lum.value=lum;u.suolo.value=y}
}
/** schizzi delle gocce a terra, all'altezza vera del suolo */
function schizzi(scene,suolo){
 const N=300,p=new Float32Array(N*3).fill(-99),a=new Float32Array(N),g=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(p,3)).setAttribute('a',new T.BufferAttribute(a,1)),u={px:{value:1},lum:{value:1}},v=new T.Vector3()
 for(let i=0;i<N;i++)a[i]=Math.random()
 const m=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:u,vertexShader:'attribute float a;uniform float px;varying float t;void main(){t=a;vec4 v=viewMatrix*vec4(position+vec3(0.,.045,0.),1.);gl_PointSize=px*68./max(1.,-v.z);gl_Position=projectionMatrix*v;}',
  fragmentShader:'uniform float lum;varying float t;void main(){vec2 q=gl_PointCoord*2.-1.;float r=.18+.62*t,e=length(vec2(q.x,(q.y-.55)*2.6)),anello=smoothstep(.13,.0,abs(e-r));float alto=.55-1.5*t*(1.-t)*2.2,g=0.;for(int i=0;i<3;i++){float x=(float(i)-1.)*r*.8;g=max(g,smoothstep(.13,.02,length(q-vec2(x,alto+abs(x)*.5))));}float k=max(anello*.7,g)*(1.-t);if(k<.02)discard;gl_FragColor=vec4(vec3(.8,.85,.92)*lum,k*.6);}'}))
 m.frustumCulled=false;m.userData.noAO=true;m.visible=false;scene.add(m)
 return (cam,dt,k,lum,px)=>{
  m.visible=k>.04;if(!m.visible||!dt)return;cam.getWorldDirection(v);u.px.value=px;u.lum.value=lum
  for(let i=0;i<N;i++){a[i]+=dt/.3;if(a[i]<1)continue
   a[i]=Math.random()*.15;if(Math.random()>k*1.2){p[i*3+1]=-99;continue}
   const q=Math.random()*6.283,r=1+15*Math.sqrt(Math.random()),x=cam.position.x+v.x*8+Math.cos(q)*r,z=cam.position.z+v.z*8+Math.sin(q)*r;p[i*3]=x;p[i*3+1]=suolo(x,z);p[i*3+2]=z}
  g.attributes.position.needsUpdate=g.attributes.a.needsUpdate=true}
}
/** fulmini: una saetta ramificata lontana, il chiarore nelle nuvole e, dopo il tempo giusto, il tuono */
function fulmini(scene){
 const m=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({color:new T.Color(3.2,3.4,4.4),transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false,toneMapped:false}))
 m.frustumCulled=false;m.userData.noAO=true;m.visible=false;scene.add(m);let fra=4,t=9,forte=0
 const saetta=cam=>{
  const a=Math.random()*6.283,d=420+Math.random()*900,X=cam.position.x+Math.cos(a)*d,Z=cam.position.z+Math.sin(a)*d,lx=-Math.sin(a),lz=Math.cos(a),P=[],I=[],alta=480
  const ramo=(u,y,w,fino,n)=>{const passo=(y-fino)/n;let x=u;for(let i=0;i<n;i++){const nx=x+(Math.random()-.5)*passo*1.5,ny=y-passo,b=P.length/3,k=w*(1-i/n*.55),j=w*(1-(i+1)/n*.55);for(const [q,h,s] of [[x,y,-k],[x,y,k],[nx,ny,-j],[nx,ny,j]])P.push(X+lx*(q+s),h,Z+lz*(q+s));I.push(b,b+1,b+2,b+1,b+3,b+2);if(w>.5*d/800&&i>2&&Math.random()<.2)ramo(nx,ny,w*.42,ny*(.35+Math.random()*.4),7);x=nx;y=ny}}
  ramo(0,alta,1.25*d/800,0,22);m.geometry.dispose();m.geometry=new T.BufferGeometry();m.geometry.setAttribute('position',new T.Float32BufferAttribute(P,3));m.geometry.setIndex(I);return d
 }
 return (cam,dt,on)=>{
  t+=dt;const f=forte*(Math.exp(-t*8)+(t>.13?.55*Math.exp(-(t-.13)*7):0));weather.lampo=f<.01?0:f*(weather.calmo?.3:1);m.visible=t<.2;m.material.opacity=Math.max(0,1-t/.2)
  if(!on||!dt||(fra-=dt)>0)return
  fra=4+Math.random()*Math.random()*22;t=0;const d=saetta(cam);forte=.45+.55*(1-Math.min(1,(d-420)/900));weather.tuono?.(d,forte)
 }
}
/** Mette in scena foglie, schizzi e fulmini; suolo(x,z) = altezza della terra */
export function cieloVivo(scene,suolo){
 const F=foglie(scene),S=schizzi(scene,suolo||(()=>0)),L=fulmini(scene)
 return (cam,time,dt,{piove,fuori,lum,px,y,town})=>{
  F(cam,time,fuori?Math.max(0,forza.value-.42)*1.5+(season.now===2?.3:0):0,lum,y);S(cam,dt,fuori?piove:0,lum,px);L(cam,dt,town&&TIPI[weather.tipo].lampi&&season.now!==3&&weather.rain>.5)
 }
}
