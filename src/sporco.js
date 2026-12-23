// Lo sporco dell'auto di chi guida: polvere in città, fango in campagna e con la pioggia; l'autolavaggio lo toglie. Qui i conti e lo shader, che vale solo dentro l'ingombro di quell'auto.
/** quanto si sporca in un secondo: v m/s, fuori = fuori strada, umido = strada bagnata 0-1 */
export const RITMO={citta:1/9000,sterrato:1/900,bagnato:1.6,massimo:.92}
export function sporca(s,v,fuori,umido,dt){return Math.min(RITMO.massimo,(s||0)+Math.abs(v)*dt*(fuori?RITMO.sterrato:RITMO.citta)*(1+umido*RITMO.bagnato))}
const uni={rrAuto:{value:[0,-99,0,0]},rrBox:{value:[0,0,0,0]}}
/** a ogni immagine: posizione dell'auto, verso, mezze misure, sporco 0-1 */
export function autoSporca(p,a,w,l,k){const A=uni.rrAuto.value,B=uni.rrBox.value;A[0]=p.x;A[1]=p.y;A[2]=p.z;A[3]=k;B[0]=Math.sin(a);B[1]=Math.cos(a);B[2]=w+.12;B[3]=l+.15}
/** aggiunge lo sporco al disegno di una vernice già pronta */
export function conSporco(m,prima,chiave){
 m.customProgramCacheKey=()=>chiave()+':sporco'
 m.onBeforeCompile=function(s,r){
  prima.call(m,s,r);Object.assign(s.uniforms,uni)
  s.vertexShader='varying vec3 rrMondo;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nrrMondo=(modelMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader=`varying vec3 rrMondo;uniform vec4 rrAuto,rrBox;
float rrH(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float rrN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(rrH(i),rrH(i+vec3(1,0,0)),f.x),mix(rrH(i+vec3(0,1,0)),rrH(i+vec3(1,1,0)),f.x),f.y),mix(mix(rrH(i+vec3(0,0,1)),rrH(i+vec3(1,0,1)),f.x),mix(rrH(i+vec3(0,1,1)),rrH(i+vec3(1,1,1)),f.x),f.y),f.z);}
`+s.fragmentShader.replace('#include <lights_physical_fragment>',`
   float rrFango=0.;
   if(rrAuto.w>.01){vec3 d=rrMondo-rrAuto.xyz;vec3 q=vec3(d.x*rrBox.y+d.z*rrBox.x,d.y,d.x*rrBox.x-d.z*rrBox.y);
    if(abs(q.x)<rrBox.z&&abs(q.z)<rrBox.w&&q.y>-.3&&q.y<2.6){
     float c=rrN(q*vec3(4.,7.,4.)),g=rrN(q*120.),t=rrN(q*vec3(17.,5.,17.)),coda=smoothstep(.2,-1.,q.z/rrBox.w);
     float alto=.34+.62*rrAuto.w+.25*coda*rrAuto.w;
     rrFango=clamp(rrAuto.w*(1.25*(1.-smoothstep(.12,alto,q.y+.3*(c-.5)))*(.45+.4*c+.3*g*t*2.)+.2*(.5+.5*c)*g),0.,.93);
     vec3 terra=mix(vec3(.085,.061,.038),vec3(.30,.245,.175),g*.6+t*.4);
     diffuseColor.rgb=mix(diffuseColor.rgb,terra,rrFango);roughnessFactor=mix(roughnessFactor,.92,rrFango);metalnessFactor*=1.-rrFango;
    }}
   #include <lights_physical_fragment>
   #ifdef USE_CLEARCOAT
    material.clearcoat*=1.-rrFango;material.clearcoatRoughness=mix(material.clearcoatRoughness,.8,rrFango);
   #endif`)
 }
 return m
}
