// Immagine finale in pochi passaggi leggeri: scena (con profondità), ombre di contatto a mezza risoluzione, bagliori, e un'ultima passata
// che fa colore, bordi puliti e nitidezza. La scena si disegna una volta sola: niente seconda passata per le normali.
// La scala della scena si adatta da sola alla scheda video, mentre scritte e bordo dello schermo restano alla risoluzione piena.
import * as T from 'three'
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}'
const pass=(uniforms,fragmentShader,o)=>new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms,vertexShader:VS,fragmentShader,toneMapped:false,...o})
const target=(o)=>new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,...o})
/** ombre di contatto: posizione e normale ricavate dalla profondità, otto campioni a spirale */
const OMBRE=`varying vec2 u;uniform highp sampler2D z;uniform mat4 P,I;uniform vec2 px;uniform float raggio;
vec3 posa(vec2 q){float d=textureLod(z,q,0.).r;vec4 p=I*vec4(vec3(q,d)*2.-1.,1.);return p.xyz/p.w;}
void main(){
 float d=textureLod(z,u,0.).r;if(d>=1.){gl_FragColor=vec4(1.);return;}
 vec3 p=posa(u);float far=-p.z;if(far>70.){gl_FragColor=vec4(1.,far,0.,1.);return;}
 vec3 l=p-posa(u-vec2(px.x,0.)),r=posa(u+vec2(px.x,0.))-p,b=p-posa(u-vec2(0.,px.y)),t=posa(u+vec2(0.,px.y))-p;
 vec3 n=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(b.z)<abs(t.z)?b:t));
 float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,s=0.,R=raggio*P[1][1]/far*.5;R=min(R,.16);
 for(int i=0;i<8;i++){
  float k=(float(i)+.6)/8.,w=a+float(i)*2.39996;vec2 q=u+vec2(cos(w)*px.x/px.y,sin(w))*R*k;
  vec3 v=posa(q)-p;float m=dot(v,v),c=max(0.,dot(v,n)-.018-far*.0011)/sqrt(m+1e-5);s+=c*max(0.,1.-m/(raggio*raggio*1.6));
 }
 gl_FragColor=vec4(clamp(1.-s*.235*(1.-smoothstep(45.,70.,far)),0.,1.),far,0.,1.);}`
const SFUMA=`varying vec2 u;uniform sampler2D m;uniform vec2 px;
void main(){vec2 c=textureLod(m,u,0.).rg;float s=c.r,w=1.;for(int i=0;i<8;i++){vec2 o=i<4?vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.)*.75:(i==4?vec2(1.9,0.):i==5?vec2(-1.9,0.):i==6?vec2(0.,1.9):vec2(0.,-1.9));vec2 q=textureLod(m,u+o*px,0.).rg;float k=max(0.,1.-abs(q.g-c.g)*3./(1.+c.g*.12));s+=q.r*k;w+=k;}gl_FragColor=vec4(s/w,c.g,0.,1.);}`
const GIU=`varying vec2 u;uniform sampler2D m;uniform vec2 px;uniform float soglia;
vec3 g(vec2 o){vec3 c=min(textureLod(m,u+o*px,0.).rgb,vec3(24.));if(soglia>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(soglia,soglia+.01,l)/(1.+l*.04);}return c;}
void main(){gl_FragColor=vec4((g(vec2(0.))*4.+g(vec2(-1.))+g(vec2(1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.)))/8.,1.);}`
const SU=`varying vec2 u;uniform sampler2D m,n;uniform vec2 px;uniform float k;
vec3 g(vec2 o){return textureLod(m,u+o*px,0.).rgb;}
void main(){gl_FragColor=vec4(textureLod(n,u,0.).rgb+k*(g(vec2(-2.,0.))+g(vec2(2.,0.))+g(vec2(0.,2.))+g(vec2(0.,-2.))+2.*(g(vec2(-1.))+g(vec2(1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))))/12.,1.);}`
const FINALE=`varying vec2 u;uniform sampler2D m,o,b;uniform vec2 px;uniform float ombra,luce,nitido;
#include <tonemapping_pars_fragment>
float L(vec3 c){float l=dot(c,vec3(.299,.587,.114));return l/(1.+l);}
vec3 S(vec2 q){return textureLod(m,q,0.).rgb;}
void main(){
 vec3 c=S(u),n=S(u+vec2(0.,px.y)),s=S(u-vec2(0.,px.y)),e=S(u+vec2(px.x,0.)),w=S(u-vec2(px.x,0.));
 float lc=L(c),ln=L(n),ls=L(s),le=L(e),lw=L(w),hi=max(lc,max(max(ln,ls),max(le,lw))),lo=min(lc,min(min(ln,ls),min(le,lw))),k=hi-lo;
 // bordi: dove il contrasto è netto si mescola lungo il bordo; altrove si affila un poco
 if(k>max(.035,hi*.14)){
  float nw=L(S(u+vec2(-px.x,px.y))),ne=L(S(u+px)),sw=L(S(u-px)),se=L(S(u+vec2(px.x,-px.y)));
  vec2 d=vec2(-((nw+ne)-(sw+se)),(nw+sw)-(ne+se));float r=1./(min(abs(d.x),abs(d.y))+max((nw+ne+sw+se)*.03125,.0078));d=clamp(d*r,-6.,6.)*px;
  vec3 A=.5*(S(u-d/6.)+S(u+d/6.)),B=A*.5+.25*(S(u-d*.5)+S(u+d*.5));float lb=L(B);c=lb<lo||lb>hi?A:B;
 }else{vec3 v=(n+s+e+w)*.25;c=clamp(c+(c-v)*nitido,min(c,min(min(n,s),min(e,w))),max(c,max(max(n,s),max(e,w))));}
 c*=mix(1.,textureLod(o,u,0.).r,ombra);c+=textureLod(b,u,0.).rgb*luce;
 c=ACESFilmicToneMapping(c);
 vec3 g=mix(pow(c,vec3(.41666))*1.055-.055,c*12.92,vec3(lessThanEqual(c,vec3(.0031308))));
 gl_FragColor=vec4(g+(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.,1.);}`
/** crea la catena; misura(larghezza,altezza,scala) la dimensiona, disegna() produce l'immagine sul foglio */
export function pellicola(renderer,scene,camera){
 const lens=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(new T.PlaneGeometry(2,2)),stage=new T.Scene();quad.frustumCulled=false;stage.add(quad)
 let rt=null,campioni=-1,w=1,h=1;const A=target({type:T.HalfFloatType}),A2=target({}),G=[0,1,2,3,4].map(()=>target({})),U=[0,1,2,3].map(()=>target({})),bianco=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1),nero=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);bianco.needsUpdate=nero.needsUpdate=true
 const v2=()=>({value:new T.Vector2()}),ombre=pass({z:{value:null},P:{value:camera.projectionMatrix},I:{value:camera.projectionMatrixInverse},px:v2(),raggio:{value:.62}},OMBRE),sfuma=pass({m:{value:null},px:v2()},SFUMA),giu=pass({m:{value:null},px:v2(),soglia:{value:0}},GIU),su=pass({m:{value:null},n:{value:null},px:v2(),k:{value:.8}},SU),fine=pass({m:{value:null},o:{value:bianco},b:{value:nero},px:v2(),ombra:{value:.85},luce:{value:.16},nitido:{value:.22},toneMappingExposure:{value:1}},FINALE)
 const cfg={ombre:true,luci:true,campioni:4,scala:1},go=(m,t)=>{quad.material=m;renderer.setRenderTarget(t);renderer.render(stage,lens)}
 function misura(W,Hh){
  w=Math.max(2,Math.round(W*cfg.scala));h=Math.max(2,Math.round(Hh*cfg.scala))
  if(!rt||campioni!==cfg.campioni){rt?.depthTexture?.dispose();rt?.dispose();campioni=cfg.campioni;rt=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:campioni,minFilter:T.LinearFilter,magFilter:T.LinearFilter});rt.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType)}
  rt.setSize(w,h);A.setSize(Math.ceil(w/2),Math.ceil(h/2));A2.setSize(Math.ceil(w/2),Math.ceil(h/2));G.forEach((g,i)=>g.setSize(Math.max(2,w>>i+1),Math.max(2,h>>i+1)));U.forEach((g,i)=>g.setSize(Math.max(2,w>>i+1),Math.max(2,h>>i+1)))
 }
 return {cfg,misura,get bersaglio(){return rt},
  disegna(){
   const auto=renderer.autoClear;renderer.setRenderTarget(rt);renderer.render(scene,camera);const ombraAuto=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false
   if(cfg.ombre){ombre.uniforms.z.value=rt.depthTexture;ombre.uniforms.px.value.set(2/w,2/h);go(ombre,A);sfuma.uniforms.m.value=A.texture;sfuma.uniforms.px.value.set(2/w,2/h);go(sfuma,A2)}
   if(cfg.luci){
    let t=rt.texture,a=w,b=h;G.forEach((g,i)=>{giu.uniforms.m.value=t;giu.uniforms.px.value.set(1/a,1/b);giu.uniforms.soglia.value=i?0:1;go(giu,g);t=g.texture;a=g.width;b=g.height})
    for(let i=3;i>=0;i--){su.uniforms.m.value=i===3?G[4].texture:U[i+1].texture;su.uniforms.n.value=G[i].texture;const q=G[i+1];su.uniforms.px.value.set(.5/q.width,.5/q.height);go(su,U[i])}
   }
   const f=fine.uniforms;f.m.value=rt.texture;f.o.value=cfg.ombre?A2.texture:bianco;f.b.value=cfg.luci?U[0].texture:nero;f.px.value.set(1/w,1/h);f.toneMappingExposure.value=renderer.toneMappingExposure;f.nitido.value=cfg.scala<1?.3+(1-cfg.scala)*.9:.16
   go(fine,null);renderer.shadowMap.autoUpdate=ombraAuto;renderer.autoClear=auto
  }}
}
