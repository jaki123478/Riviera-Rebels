// Facciate dei palazzi: finestre incassate con stanze dietro il vetro, persiane, balconi, vetrine dei negozi.
// La profondità è calcolata nello shader (niente immagini finte): spostandosi si vedono stipiti e interni.
import * as T from 'three'
import {cityGlow} from './light.js'
import {Batch,texture} from './geo.js'
import {sparisce} from './botteghe.js'
const url=n=>{const m=require('./assets/city/'+n+'.jpg');return m.default||m}
const maps={}
/** texture ripetuta della cartella assets/city */
export function cityMap(n,color=true){
 if(maps[n])return maps[n]
 const t=new T.TextureLoader().load(url(n));t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(color)t.colorSpace=T.SRGBColorSpace
 return maps[n]=t
}
/** Materiale con texture appoggiata alle coordinate del mondo (metri), tinta coi colori dei vertici */
export function grounded(name,size,mean,o={}){
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.86,...o}),map={value:cityMap(name)}
 m.onBeforeCompile=s=>{
  s.uniforms.wmap=map;s.uniforms.wk={value:new T.Vector2(1/size,1/mean)}
  s.vertexShader='varying vec3 gP,gN;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ngP=(modelMatrix*vec4(transformed,1.)).xyz;gN=mat3(modelMatrix)*objectNormal;')
  s.fragmentShader='varying vec3 gP,gN;uniform sampler2D wmap;uniform vec2 wk;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 an=abs(gN);vec2 gu=an.y>.6?gP.xz:an.x>an.z?gP.zy:gP.xy;
   diffuseColor.rgb*=texture2D(wmap,gu*wk.x).rgb*wk.y;`)
 }
 m.customProgramCacheKey=()=>'grounded'
 return m
}

// tipi di facciata
export const VILLA=0,BRICK=1,OFFICE=2,GLASS=3,HOTEL=4,SHOP=5,BLIND=6
const BAY=[3.1,2.7,3.6,1.6,3.3],FLOOR=[3.3,3.2,3.6,3.7,3.3]

/** Raccoglie muri verticali con uv in metri e il tipo di facciata */
export class Shell{
 constructor(){this.p=[];this.n=[];this.c=[];this.u=[];this.s=[];this.i=[]}
 /** muro centrato in (x,z), base y, rivolto verso (nx,nz): larghezza e altezza in metri */
 wall(x,y,z,nx,nz,w,h,kind,color,seed,bay,floor){
  const tx=nz,tz=-nx,k=this.p.length/3,c=new T.Color(color),cols=Math.max(1,Math.round(w/bay)),rows=Math.max(1,Math.round(h/floor))
  for(const [a,b] of [[-.5,0],[.5,0],[.5,1],[-.5,1]]){
   this.p.push(x+tx*a*w,y+b*h,z+tz*a*w);this.n.push(nx,0,nz);this.c.push(c.r,c.g,c.b)
   this.u.push((a+.5)*cols,b*rows,w/cols,h/rows);this.s.push(kind,seed,rows,cols)
  }
  this.i.push(k,k+1,k+2,k,k+2,k+3)
  return {cols,rows,bw:w/cols,fh:h/rows,at:(col,row,out)=>[x+tx*((col+.5)/cols-.5)*w+nx*out,y+row*h/rows,z+tz*((col+.5)/cols-.5)*w+nz*out]}
 }
 /** cen = centro di ogni parete [x,z,…]: spariscono dove la bottega vera è vicina */
 make(cen){
  const g=new T.BufferGeometry(),f=(n,a,k)=>g.setAttribute(n,new T.Float32BufferAttribute(a,k));if(cen)f('cen',cen.flatMap(c=>[...c,...c,...c,...c]),2)
  f('position',this.p,3);f('normal',this.n,3);f('color',this.c,3);f('fuv',this.u,4);f('fst',this.s,4);g.setIndex(this.i)
  const m=new T.Mesh(g,facade(cen));m.castShadow=true;m.receiveShadow=true;return m
 }
}
function facade(vicine){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,metalness:0,envMapIntensity:1.1})
 const plaster={value:cityMap('muro_d')},brick={value:cityMap('mattoni_d')}
 m.onBeforeCompile=s=>{
  s.uniforms.cityGlow=cityGlow;s.uniforms.tPl=plaster;s.uniforms.tBr=brick
  s.vertexShader='attribute vec4 fuv;attribute vec4 fst;varying vec4 fU,fS;varying vec3 fP,fN;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nfU=fuv;fS=fst;fP=(modelMatrix*vec4(transformed,1.)).xyz;fN=mat3(modelMatrix)*objectNormal;')
  s.fragmentShader=`uniform float cityGlow;uniform sampler2D tPl,tBr;varying vec4 fU,fS;varying vec3 fP,fN;
  float fr(vec2 p){vec3 u=fract(vec3(mod(p,997.).xyx)*.1031);u+=dot(u,u.yzx+33.33);return fract((u.x+u.y)*u.z);}
  `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float kind=floor(fS.x+.5),seed=fS.y,rough=.92,metal=0.;vec3 glow=vec3(0.);
   vec2 size=fU.zw,cell=floor(fU.xy),p=(fract(fU.xy)-vec2(.5,0.))*size,m0=fU.xy*size;
   vec3 nn=normalize(fN),V=normalize(cameraPosition-fP),tt=vec3(nn.z,0.,-nn.x);
   vec3 v=vec3(dot(V,tt),V.y,max(dot(V,nn),.12));vec2 sh=-v.xy/v.z;
   float r1=fr(cell+seed*17.3),r2=fr(cell.yx+seed*5.1+3.),px=max(fwidth(m0.x),fwidth(m0.y));
   vec3 pl=texture2D(tPl,m0*.31+seed).rgb/.27,pl2=texture2D(tPl,m0*.043+seed*.7).rgb/.24;
   vec3 wall=diffuseColor.rgb*pl*mix(vec3(1.),pl2,.7);
   if(kind==1.)wall=mix(vec3(dot(diffuseColor.rgb,vec3(.33))),diffuseColor.rgb,1.1)*texture2D(tBr,m0*.42).rgb/vec3(.153,.096,.078);
   if(kind==2.){vec2 j=abs(fract(m0/vec2(size.x,size.y*.5))-.5);wall*=1.-.35*smoothstep(.485,.495,max(j.x,j.y));}
   float ww=.62,y0=.95,y1=2.45,R=.24;vec3 trim=vec3(.72,.68,.60)*pl;
   bool door=kind<.5&&mod(cell.x+floor(seed*7.),3.)<.5&&cell.y>.5||kind==4.&&cell.y>.5;
   if(kind==1.){ww=.6;y0=.8;y1=2.5;}
   if(kind==2.){ww=size.x*.5-.22;y0=.95;y1=size.y-.42;R=.3;}
   if(kind==3.){ww=size.x*.5-.035;y0=.0;y1=size.y-.06;R=.07;}
   if(kind==4.){ww=.95;y0=.7;y1=2.6;}
   if(door)y0=.06;
   if(kind==5.){ww=size.x*.5-.42;y0=.42;y1=3.05;R=.32;}
   vec2 wp=vec2(abs(p.x)-ww,max(y0-p.y,p.y-y1));float out1=max(wp.x,wp.y);vec3 col=wall;
   if(kind<5.5&&out1<0.){
    vec2 q=p+sh*R;
    float dg=min(ww-abs(q.x),min(q.y-y0,y1-q.y));
    bool shut=kind<.5&&r2<.2||kind==5.&&r2<.13;
    if(shut&&kind==5.){ // serranda abbassata
     float w=.5+.5*sin(p.y*42.);col=vec3(.42,.43,.44)*(.6+.4*w)*pl;rough=.5;metal=.4;
    }else if(shut){
     col=mix(vec3(.09,.20,.15),vec3(.30,.17,.09),step(.5,fract(seed*3.7)))*(.55+.45*step(.35,fract(p.y*15.)));rough=.6;if(abs(p.x)<.012)col*=.3;
    }else if(dg<0.){ // stipite: la parte del muro nello spessore
     col=(kind==3.?vec3(.10,.11,.12):wall)*(sh.y<0.&&q.y<y0?.85:.48);
    }else{
     float fw=kind==3.?.035:.065,mul=1e3;
     if(kind<2.||kind==4.)mul=abs(q.x);else if(kind==2.)mul=abs(abs(q.x)-ww*.36);
     else if(kind==5.)mul=min(abs(abs(q.x)-.62),abs(abs(q.x)-ww*.62));
     if(kind==1.)mul=min(mul+1.,abs(q.y-(y0+y1)*.5));
     bool frame=dg<fw||mul<fw*.55||kind==5.&&abs(q.y-2.5)<.03;
     if(frame){col=kind<1.5||kind==4.?vec3(.62,.60,.55):vec3(.13,.135,.14);rough=.5;metal=kind<1.5?0.:.5;}
     else{
      // la stanza dietro il vetro: si segue lo sguardo fino a pareti, soffitto o fondo
      float dep=kind==5.?6.:4.,hx=size.x*.5,tz=dep;vec2 lim=vec2(sh.x>0.?hx:-hx,sh.y>0.?size.y-.15:0.);
      vec2 th=(lim-q)/(abs(sh)+1e-4)*sign(sh);float tm=min(tz,min(abs(th.x),abs(th.y)));vec2 h=q+sh*tm;
      vec3 wc=mix(vec3(.72,.66,.56),vec3(.50,.58,.62),r2),room;
      if(tm>=tz-1e-3){room=wc*.8;
       if(kind==5.){vec2 g=vec2(h.x*3.3,h.y*2.4);float it=fr(floor(g)+seed*9.);room=h.y<2.3&&fract(g.y)>.13?mix(vec3(.75,.2,.12),vec3(.15,.42,.6),it)*(.45+.8*fr(floor(g)+7.)):vec3(.6,.56,.5);}
       else if(kind>1.5&&kind<4.)room*=.7+.3*step(.12,abs(h.y-1.));
       else if(abs(h.x+r1-.5)<.45&&abs(h.y-1.6)<.34)room=vec3(.25,.2,.16)+r2*vec3(.3,.2,.1);}
      else if(abs(th.y)<abs(th.x))room=sh.y>0.?vec3(.85):kind==5.?vec3(.42,.38,.33):vec3(.30,.20,.13);
      else room=wc*.62;
      room*=1.-.1*tm;
      float cur=kind<2.||kind==4.?step(ww*(.35+.5*r1),abs(q.x)):kind<4.?step(y1-(y1-y0)*r1*.6*step(.45,r2),q.y):0.;
      room=mix(room,vec3(.80,.76,.68)*(.75+.25*sin(q.x*38.)),cur*.9);
      float on=kind==5.?1.:step(kind==3.?.72:.66,fr(cell*1.7+seed*31.));
      glow=room*(kind==5.?.16+.62*min(1.,cityGlow):on*.62*cityGlow+.015)*mix(vec3(1.,.80,.56),vec3(.95,.97,1.),kind>1.5&&kind!=4.?.8:r1*.3);
      if(kind==3.&&p.y<.95){glow*=.1;col=diffuseColor.rgb*.55;}else col=kind==3.?diffuseColor.rgb*1.25:vec3(.20,.24,.27);
      rough=.06+.05*r1;metal=kind==3.?.92:.62;
      if(kind==5.){metal=.4;col*=.6;}
     }
    }
   }else if(kind<5.5){
    if(kind<.5&&!door&&wp.y<0.&&wp.x<.56&&wp.x>.02&&r2>=.2){ // persiane aperte
     vec3 sc=mix(vec3(.09,.20,.15),vec3(.30,.17,.09),step(.5,fract(seed*3.7)));float e=min(wp.x-.02,.56-wp.x);
     col=sc*(e<.05?1.:.5+.5*step(.35,fract(p.y*15.)));rough=.6;
    }else if((kind<2.||kind==4.)&&out1<.13)col=trim;
    else if((kind<2.||kind==4.)&&p.y<y0-.1&&p.y>y0-.5&&wp.x<.1)col*=.72+.28*smoothstep(0.,.4,y0-.1-p.y);
    if(kind==5.){col=p.y>3.12&&abs(p.x)<size.x*.5-.3?mix(vec3(.10,.10,.11),diffuseColor.rgb*.5,step(.4,r1)):vec3(.58,.54,.48)*pl;
     if(p.y<.42)col=vec3(.30,.29,.28)*pl;}
    if(kind<2.&&p.y<.09||kind==4.&&p.y<.16)col=trim*.95; // marcapiano
   }
   // sporco vicino a terra e sotto il tetto, e meno contrasto da lontano
   col*=mix(.74,1.,smoothstep(0.,1.6,m0.y))*mix(.8,1.,smoothstep(0.,1.1,(fS.z-fU.y)*size.y));
   float far=smoothstep(.35,1.5,px);if(kind<5.5){col=mix(col,kind==3.?diffuseColor.rgb:wall*.72,far*.75);rough=mix(rough,.5,far*.6);metal=mix(metal,kind==3.?.8:.15,far*.7);}
   diffuseColor.rgb=col;`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=rough;')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=metal;')
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=glow;')
 }
 if(vicine){const f=m.onBeforeCompile;m.onBeforeCompile=s=>{f(s);sparisce(s)}}
 m.customProgramCacheKey=()=>'facciata'+(vicine?1:0)
 return m
}

/** sagoma semplice di un palazzo per chi è lontano: quattro muri con le finestre dipinte dalla luce e il tetto; stile 0-5 di palazzicitta.js */
export function sagomaPalazzo(f,b,x,z,w,d,y,h,stile,seme){
 const kind=[HOTEL,OFFICE,BRICK,HOTEL,VILLA,OFFICE][stile],c=[0xd8ab70,0xd8cfb9,0xb98a6c,0xe3ded3,0xe1c79f,0xbab9af][stile]
 for(const [nx,nz] of [[1,0],[-1,0],[0,1],[0,-1]])f.wall(x+nx*w/2,y,z+nz*d/2,nx,nz,nx?d:w,h,kind,c,seme,BAY[kind]||3,FLOOR[kind]||3.3)
 b.quad([x-w/2,y+h,z+d/2],[x+w/2,y+h,z+d/2],[x+w/2,y+h,z-d/2],[x-w/2,y+h,z-d/2],stile%2?0x9a5a42:0xa8674a)
}


