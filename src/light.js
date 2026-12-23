import {NOTTE} from './cielonotte.js'
import * as T from 'three'
import {V,texture,seeded} from './geo.js'
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js'
import skyUrl from './assets/sky.hdr'
import asphaltUrl from './textures/asphalt_color.jpg'
import asphaltN from './textures/asphalt_normal.jpg'
import asphaltR from './textures/asphalt_roughness.jpg'
import {fallbackTexture} from './pbr.js'
import {season,flakes,advance} from './season.js'
import {weather,soffia,forza,verso,aria,cieloVivo} from './meteo.js'
// Texture PBR locali: ripetizione + anisotropia massima della scheda video (impostata in atmosphere)
let maxAniso=8;const photos=[]
const photo=(u,srgb,kind)=>{const t=new T.TextureLoader().load(u,undefined,undefined,()=>{const f=fallbackTexture(kind);t.image=f.image;t.needsUpdate=true});t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=maxAniso;if(srgb)t.colorSpace=T.SRGBColorSpace;photos.push(t);return t}

export const sun=V(.51,.135,-.85).normalize()
// Ciclo giorno/notte: t=0 mezzanotte, .25 alba, .5 mezzogiorno, .735 tramonto (l'ora di partenza). Un giorno = len secondi.
export const dayClock={t:.735,len:480}
// finestre illuminate dei palazzi (forti di notte) e riflessi arancioni del tramonto sull'asfalto
export const cityGlow={value:.55},duskGlow={value:1}
/** tempo atmosferico: vedi meteo.js */
export {weather}
/** acqua rimasta sull'asfalto: sale con la pioggia e si asciuga in circa un minuto e mezzo */
export const soaked={value:0}
const rainy={value:0},FOSCHIA_G=new T.Color(0xccd6e0),FOSCHIA_T=new T.Color(0xc7ad9e),FOSCHIA_N=new T.Color(0x2b303c),GREY=new T.Color(0x59626e),DARK=new T.Color(0x0a0c12)
const smooth=(a,b,x)=>{const k=Math.min(1,Math.max(0,(x-a)/(b-a)));return k*k*(3-2*k)}
const C=h=>new T.Color(h),SUNSET=C(0xffbf89),NOON=C(0xfff3e2),MOON=C(0x8ea6ff),HEMI_DUSK=C(0xfff1e0),HEMI_DAY=C(0xe8f1ff),HEMI_NIGHT=C(0x6a7cc4),FOG_DUSK=C(0xc8a08a),FOG_DAY=C(0xb8c9dc),FOG_NIGHT=C(0x0b0e1a)
/** stato del cielo, condiviso con l'acqua che lo riflette */
export const skyUniforms={time:{value:0},sun:{value:sun},day:{value:0},night:{value:0},rain:rainy,nubi:{value:.45},fili:{value:.2},nuv:{value:new T.Vector2()},foschia:{value:0},lampo:{value:0},arco:{value:0},mosso:{value:1}}
/** GLSL: colore lineare del cielo nella direzione r; fine=1 aggiunge le stelle */
export const SKY=`uniform float time;uniform vec3 sun;uniform float day,night,rain,nubi,fili,foschia,lampo,arco;uniform vec2 nuv;
  float hash(vec2 p){vec3 u=fract(vec3(p.xyx)*.1031);u+=dot(u,u.yzx+33.33);return fract((u.x+u.y)*u.z);}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
  float fbm(vec2 p){return noise(p)*.51+noise(p*2.15)*.27+noise(p*4.3)*.14+noise(p*9.4)*.08;}
  ${NOTTE}
  vec3 skyAt(vec3 r,float fine){
    float h=max(r.y,0.);
    float d=distance(sun,r);
    float side=distance(normalize(r.xz+1e-5),normalize(sun.xz));
    // tramonto: arancio dalla parte del sole, rosa e malva dall'altra; quando fa buio i colori si spengono nel blu
    float opp=smoothstep(.25,1.45,side);
    vec3 c=mix(mix(vec3(1.,.45,.2),vec3(.66,.42,.47),opp),mix(vec3(.84,.3,.3),vec3(.46,.33,.46),opp),smoothstep(.0,.2,h));
    c=mix(c,vec3(.20,.197,.405),smoothstep(.065,.38,h));
    c=mix(c,vec3(.018,.056,.186),smoothstep(.28,.65,h));
    vec2 uv=r.xz/(h+.09)*1.25;
    float n=fbm(uv+nuv)*(.76-.36*fili)+fbm(uv*vec2(4.,12.)+nuv*1.5)*(.24+.36*fili);
    float layer=smoothstep(.72-.5*nubi,.87-.45*nubi,n)*smoothstep(.01,.22,h);
    vec3 cloud=mix(mix(vec3(1.,.45,.27),vec3(.68,.4,.44),opp),vec3(.135,.115,.27),smoothstep(.28,.81,n*.73+h*.69));
    c=mix(c,cloud,layer*.81);
    c+=vec3(.36,.12,.05)*(1.-opp*.7)*smoothstep(.14,.28,h)*(1.-smoothstep(.30,.48,h))*smoothstep(.47,.54,n);
    c+=vec3(.51,.26,.013)*exp(-d*3.35)+vec3(.37,.24,.048)*exp(-d*8.);
    c=mix(c,vec3(1.,.74+.68*h,.37+h),1.-smoothstep(.093,.095,d));
    // giorno: cielo azzurro con nuvole bianche; notte: blu scuro, stelle e luna
    vec3 dc=mix(vec3(.72,.83,.95),vec3(.2,.43,.84),smoothstep(0.,.55,h));
    dc=mix(dc,mix(vec3(.96,.96,.98),vec3(.66,.7,.76),smoothstep(.4,1.,nubi)*smoothstep(.42,.72,n)),layer*.8)+vec3(1.,.92,.75)*exp(-d*7.)*.55;
    dc=mix(dc,vec3(1.,.98,.9),1.-smoothstep(.05,.055,d));
    c=mix(c,dc,day);
    // stelle, via lattea e chiarore della città: cielonotte.js, colori lineari
    vec3 nc=vec3(.05);if(night>.001){nc=bagliore(r);if(fine>.5)nc+=stelle(r,time)*(1.-layer);nc=mix(pow(nc,vec3(.4545)),vec3(.13,.14,.18),layer*.5);}
    vec3 moon=normalize(vec3(-sun.x,max(.35,-sun.y),-sun.z));
    nc=mix(nc,vec3(.92,.93,1.),1.-smoothstep(.028,.031,distance(r,moon)));nc+=vec3(.12,.14,.22)*exp(-distance(r,moon)*9.);
    c=mix(c,dot(c,vec3(.3,.5,.2))*vec3(.72,.86,1.3),night*.8*(.45+.55*opp));
    c=mix(c,nc,night);
    // temporale: coperta di nuvole grigie in movimento
    float chiusa=smoothstep(.72,1.,nubi)*.84;
    c=mix(c,mix(vec3(.6,.63,.68),vec3(.33,.36,.41),smoothstep(0.,.6,rain))*mix(vec3(1.),vec3(1.05,.86,.82),(1.-day)*(1.-rain))*(1.-night*.86)*(.7+.6*fbm(uv*.7+nuv*2.))*(1.-.25*day*h),max(rain*.93,chiusa));
    c+=vec3(.5,.55,.76)*lampo*(.3+.7*fbm(uv*.9+nuv*2.))*(.5+.5*h);
    // arcobaleno: a 42 gradi dal punto opposto al sole
    if(arco>.01){float t=(acos(clamp(-dot(r,sun),-1.,1.))*57.296-40.2)/2.5;c+=max(vec3(smoothstep(.4,.8,t),1.-abs(t-.5)*2.6,1.-smoothstep(.1,.5,t)),0.)*smoothstep(-.12,.12,t)*smoothstep(1.15,.9,t)*arco*.3*smoothstep(0.,.06,h);}
    float ridge=(fbm(r.xz*9.)*.095+.019)*smoothstep(.05,.46,side);
    c=mix(c,mix(mix(vec3(.37,.19,.32)+vec3(.4,.13,.06)*exp(-side*3.),vec3(.33,.4,.47),day),vec3(.025,.028,.05),night),1.-smoothstep(ridge-.002,ridge,h));
    c=mix(c,mix(mix(vec3(.78,.68,.62),vec3(.8,.84,.88),day),vec3(.165,.185,.235),night)*(1.-rain*.35),max(foschia,rain*.5)*(1.-.6*smoothstep(.08,.8,h)));
    return pow(max(c,vec3(0.)),vec3(2.2));
  }
`
export function atmosphere(scene,renderer,suolo){
 maxAniso=renderer.capabilities.getMaxAnisotropy();for(const t of photos){t.anisotropy=maxAniso;t.needsUpdate=true}
 const sky=new T.Mesh(new T.SphereGeometry(1600,48,24),new T.ShaderMaterial({
  uniforms:skyUniforms,side:T.BackSide,depthWrite:false,
  vertexShader:`varying vec3 ray;
  void main(){ray=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:SKY+`varying vec3 ray;
  void main(){
    vec3 r=normalize(ray);r.y=max(r.y,.004);
    gl_FragColor=vec4(skyAt(normalize(r),1.),1.);
    #include <colorspace_fragment>
  }`
 }))
 sky.renderOrder=-10;sky.frustumCulled=false
 const box=new T.Scene();box.add(sky)
 const target=new T.WebGLCubeRenderTarget(256,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const camera=new T.CubeCamera(.1,2500,target);camera.update(renderer,box)
 scene.environment=target.texture;scene.environmentIntensity=1
 new RGBELoader().load(skyUrl,hdr=>{
  hdr.mapping=T.EquirectangularReflectionMapping
  const pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromEquirectangular(hdr).texture;pm.dispose()
 })
 scene.add(sky)
 const key=new T.DirectionalLight(0xffbf89,3.55)
 key.position.set(6,7,-4);key.castShadow=true
 key.shadow.mapSize.set(4096,4096);key.shadow.radius=3;key.shadow.normalBias=.023;key.shadow.bias=-.0005
 Object.assign(key.shadow.camera,{left:-45,right:45,bottom:-45,top:45,near:.5,far:160})
 const hemi=new T.HemisphereLight(0xfff1e0,0x6b5a50,.55);scene.add(key,key.target,hemi)
 const fill=new T.DirectionalLight(0xffb48a,.35);fill.position.set(-5,3,7);scene.add(fill)
 scene.fog=new T.FogExp2(0xc8a08a,.00035)
 // gocce: strisce verticali che seguono la telecamera
 const N=2600,p=new Float32Array(N*6),rr=seeded(41)
 for(let i=0;i<N;i++){const x=rr()*36,y=rr()*16,z=rr()*36;p.set([x,y,z,x,y,z],i*6)}
 const e=new Float32Array(N*2);for(let i=0;i<N;i++)e[i*2+1]=1
 const geo=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(p,3)).setAttribute('e',new T.BufferAttribute(e,1))
 const drops=new T.LineSegments(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:{value:0},cam:{value:new T.Vector3()},k:rainy,lum:{value:1},off:{value:aria},vel:{value:new T.Vector2()}},
  vertexShader:'attribute float e;uniform float time,k;uniform vec3 cam;uniform vec2 off,vel;varying float f;void main(){vec3 q=position;q.y-=time*19.;q.xz+=off;vec3 c=cam-vec3(18.,7.,18.);q=c+mod(q-c,vec3(36.,16.,36.));q+=vec3(-vel.x,19.,-vel.y)*e*(.017+.014*k);f=(1.-e*.8)*smoothstep(18.,6.,distance(q.xz,cam.xz))*step(fract(position.x*7.13+position.z*3.7),k*1.05+.06);gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}',
  fragmentShader:'uniform float k,lum;varying float f;void main(){gl_FragColor=vec4(vec3(.72,.78,.86)*lum,f*(.2+.24*k)*smoothstep(0.,.12,k));}'}))
 drops.frustumCulled=false;scene.add(drops);const snowing=flakes(scene),vivo=cieloVivo(scene,suolo),U=skyUniforms
 return (cam,time,pos,dt,town=true,indoor=false)=>{
   const passa=soffia(dt||0,time,town)
   U.nubi.value=town?weather.nubi:.35;U.fili.value=weather.fili;U.foschia.value=town?weather.nebbia:0;U.nuv.value.addScaledVector(verso.value,passa*(.004+.022*forza.value));U.mosso.value=.72+.85*(town?weather.vento:.2)
   const wet=rainy.value=town?weather.rain:0;advance(dt||0,wet,town);const cold=season.now===3
   snowing(cam,time,cold&&!indoor?wet:0,1-Math.max(0,Math.min(1,-sun.y*4))*.6,renderer.domElement.height/560,aria)
   soaked.value=town?Math.max(cold?0:wet,soaked.value-(dt||0)/90):0;drops.visible=!cold&&wet>.02&&!indoor
   if(drops.visible){const u=drops.material.uniforms;u.vel.value.copy(verso.value).multiplyScalar(.5+11*forza.value);u.time.value=time%1000;u.cam.value.copy(cam.position)}
   sky.position.copy(cam.position);sky.material.uniforms.time.value=time
   // avanza l'ora e muove il sole: sorge dalla parte della città, tramonta sul mare
   dayClock.t=(dayClock.t+(dt||0)/dayClock.len)%1
   const ang=dayClock.t*Math.PI*2-Math.PI/2,el=Math.sin(ang)
   sun.set(-Math.cos(ang)*.51+.2*el,el,Math.cos(ang)*.85+.12*el).normalize()
   const day=smooth(.12,.45,sun.y),night=smooth(.02,-.2,sun.y),dusk=1-Math.max(day,night)
   const u=sky.material.uniforms;u.day.value=day;u.night.value=night
   // di notte la luce principale è la luna (dal lato opposto, fredda e debole)
   const moonUp=sun.y<-.02,ld=moonUp?V(-sun.x,Math.max(.35,-sun.y),-sun.z).normalize():sun
   key.intensity=moonUp?.5*night:3.55*Math.min(1,Math.max(0,sun.y*7+.25))*(1-day*.1)
   key.color.copy(moonUp?MOON:SUNSET.clone().lerp(NOON,day))
   atmosphere.key=key;key.target.position.copy(pos);key.position.copy(pos).addScaledVector(ld,70)
   hemi.intensity=.55*dusk+.95*day+.5*night;hemi.color.copy(HEMI_DUSK.clone().lerp(HEMI_DAY,day).lerp(HEMI_NIGHT,night))
   fill.intensity=.35*dusk+.3*day+.12*night
   scene.fog.color.copy(FOG_DUSK.clone().lerp(FOG_DAY,day).lerp(FOG_NIGHT,night))
   scene.environmentIntensity=1-night*.7
   drops.material.uniforms.lum.value=1-night*.55
   // cielo coperto: ombre morbide e luce grigia; con le nuvole sparse il sole va e viene
   const neb=town?weather.nebbia:0,grigio=Math.max(wet,(town?smooth(.7,1,weather.nubi):0)*.78,neb*.8),passano=town?smooth(.15,.4,weather.nubi)*(1-smooth(.6,.85,weather.nubi)):0
   if(passano)key.intensity*=1-.5*passano*smooth(.1,.75,.5*Math.sin(time*.061)+.32*Math.sin(time*.147+2)+.18*Math.sin(time*.29))
   if(grigio){key.intensity*=1-grigio*.86;fill.intensity*=1-grigio*.6;hemi.intensity*=1+grigio*(.35-night*.3);hemi.color.lerp(GREY,grigio*.4);scene.environmentIntensity*=1-grigio*.4;scene.fog.color.lerp(GREY.clone().lerp(DARK,night),wet*.9)}
   if(neb)scene.fog.color.lerp(FOSCHIA_T.clone().lerp(FOSCHIA_G,day).lerp(FOSCHIA_N,night),neb*(1-wet*.6))
   scene.fog.density=.00035+wet*.0036+neb*.0022+neb*neb*.0105
   vivo(cam,time,dt||0,{piove:cold?0:wet,fuori:town&&!indoor,town,lum:1-night*.7-grigio*.15,px:renderer.domElement.height/560,y:suolo&&town?suolo(cam.position.x,cam.position.z):pos.y})
   U.lampo.value=weather.lampo;if(weather.lampo){hemi.intensity+=weather.lampo*(1.1+night);hemi.color.lerp(NOON,weather.lampo*.5)}
   U.arco.value+=((soaked.value>.25&&wet<.4&&!cold&&day>.02&&town?1-wet*2:0)-U.arco.value)*Math.min(1,(dt||0)*.25)
   cityGlow.value=(.55*dusk+.06*day+1.7*night)*(1+wet*.4);duskGlow.value=dusk*(1-wet)
 }
}

export function roadMaterial(){
 const rand=seeded(88)
 const tex=texture(512,512,c=>{
   const d=c.createImageData(512,512)
   for(let j=0;j<d.data.length;j+=4){
     const n=rand()**3*95-32
     d.data.set([132+n,127+n,145+n,255],j)
   }
   c.putImageData(d,0,0)
   for(let i=0;i<1300;i++){
     c.fillStyle=rand()<.5?'#11122a20':'#aaa1a212'
     c.fillRect(rand()*512,rand()*512,rand()*3,rand()*72)
   }
 })
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4
 // Asfalto fotoscansionato Poly Haven (CC0): colore, normal map e ruvidità reali
 const mat=new T.MeshStandardMaterial({color:0xb8b4b0,roughness:1,metalness:0,map:photo(asphaltUrl,true,'color'),normalMap:photo(asphaltN,false,'normal'),roughnessMap:photo(asphaltR,false,'roughness'),normalScale:new T.Vector2(1.4,1.4),side:T.DoubleSide})
 mat.userData.noise=tex
 mat.userData.mirror={value:null}
 mat.userData.strength={value:0}
 mat.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 wp;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nwp=(modelMatrix*vec4(transformed,1.)).xyz;')
   shader.uniforms.mirror=mat.userData.mirror
   shader.uniforms.strength=mat.userData.strength;shader.uniforms.dusk=duskGlow;shader.uniforms.rainy=soaked
   const wetFn='float hsh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hsh(i),hsh(i+vec2(1,0)),f.x),mix(hsh(i+vec2(0,1)),hsh(i+vec2(1,1)),f.x),f.y);}float wetAt(vec2 p){float n=vn(p*.045)*.6+vn(p*.13)*.3+vn(p*.5)*.1;return smoothstep(.52,.62,n);}\n'
   shader.fragmentShader='varying vec3 wp; uniform mat4 projectionMatrix; uniform sampler2D mirror; uniform float strength; uniform float dusk; uniform float rainy;\n'+wetFn+shader.fragmentShader
    // la stessa foto due volte, girata e a un'altra misura: le crepe restano solo a tratti e non si ripetono; rappezzi e scie delle ruote
    .replace('#include <map_fragment>',`float crepe=smoothstep(.52,.68,vn(wp.xz*.021+3.));
#ifdef USE_MAP
{vec2 q=mat2(.6,.8,-.8,.6)*vMapUv*.83+.37;vec3 A=texture2D(map,vMapUv).rgb,B=texture2D(map,q).rgb,s=mix(max(A,B)*.9,A,crepe);
 s*=.88+.22*vn(wp.xz*.11)+.06*vn(wp.xz*.9);
 vec2 k=wp.xz/vec2(7.3,11.9),c=floor(k),f=(k-c-.5)*vec2(7.3,11.9);float h=hsh(c+7.),w=1.2+h*1.4;vec2 o=abs(f+vec2(hsh(c)-.5,hsh(c+3.)-.5)*2.);
 if(h>.9){float d=max(o.x-w,o.y-w*1.5);s=mix(s,vec3(dot(s,vec3(.33)))*mix(.66,.8,h*10.-9.),smoothstep(.03,-.03,d));s*=1.-.35*smoothstep(.07,.0,abs(d));}
 if(wp.x>-881.&&wp.x<12.){vec2 g=abs(mod(wp.xz+62.,124.)-62.);float e=min(g.x,g.y),l=max(g.x,g.y);if(e<11.8&&l>13.){float t=abs(e-5.45);s*=1.-.13*smoothstep(.5,.1,abs(abs(t-2.35)-.76))-.07*smoothstep(.5,.0,abs(t-2.35));}}
 diffuseColor.rgb*=s;}
#endif`)
    .replace('#include <normal_fragment_maps>',T.ShaderChunk.normal_fragment_maps.replace('mapN.xy *= normalScale;','mapN.xy *= normalScale*(.3+.7*crepe);'))
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nfloat wet=max(wetAt(wp.xz)*smoothstep(0.,.45,rainy),rainy*(.55+.45*wetAt(wp.xz*1.7+9.)));roughnessFactor=mix(roughnessFactor,.08,wet);diffuseColor.rgb*=mix(1.,.55,wet);')
    .replace('#include <opaque_fragment>',`
     vec3 rd=normalize(wp-cameraPosition);
     float n=texture2D(map,wp.xz*.08).g;
     float shine=pow(max(0.,dot(normalize(rd.xz),normalize(vec2(.51,-.85)))),20.);
     float trail=pow(max(0.,1.-abs(rd.x)),6.);
     outgoingLight+=vec3(1.,.55,.3)*(.01+.08*n)*shine*smoothstep(0.,.9,1.+rd.y)*dusk;
     outgoingLight+=vec3(1.,.5,.3)*(.004+.01*n)*trail*dusk;
     outgoingLight*=.9+n*.2;
     vec4 clip=projectionMatrix*viewMatrix*vec4(wp,1.);
     vec2 suv=vec2(.5)+vec2(.5,-.5)*clip.xy/clip.w;
     vec2 ripple=(texture2D(map,wp.xz*vec2(.12,.027)).rg-.2);
     suv+=vec2(.006,.17)*ripple;
     vec3 reflectCol=texture2D(mirror,suv).rgb*.42+texture2D(mirror,suv+vec2(.002,.05)).rgb*.33+texture2D(mirror,suv-vec2(.001,.043)).rgb*.25;
     outgoingLight+=reflectCol*strength*wet*(.9+n*.4)*smoothstep(.0,.5,-rd.y);
     #include <opaque_fragment>`)
 }
 return mat
}
