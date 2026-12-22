// Facciate dei palazzi: finestre incassate con stanze dietro il vetro, persiane, balconi, vetrine dei negozi.
// La profondità è calcolata nello shader (niente immagini finte): spostandosi si vedono stipiti e interni.
import * as T from 'three'
import {cityGlow} from './light.js'
import {Batch,texture} from './geo.js'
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
const COLOR={
 [VILLA]:[0xe2c79b,0xd9a983,0xe8dcc4,0xcf9a78,0xe3b7a0,0xd8cfa6,0xe9e2d3],
 [BRICK]:[0xa8674f,0x9a5b47,0xb87c5f],
 [OFFICE]:[0xb5b1a8,0xc9c2b4,0x9fa1a0,0xa89f91],
 [GLASS]:[0x3c4c58,0x4a5a60,0x35454c,0x56616a],
 [HOTEL]:[0xeae5da,0xdcd3c2,0xe6dfd2]
}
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
 make(){
  const g=new T.BufferGeometry(),f=(n,a,k)=>g.setAttribute(n,new T.Float32BufferAttribute(a,k))
  f('position',this.p,3);f('normal',this.n,3);f('color',this.c,3);f('fuv',this.u,4);f('fst',this.s,4);g.setIndex(this.i)
  const m=new T.Mesh(g,facade());m.castShadow=true;m.receiveShadow=true;return m
 }
}
function facade(){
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
 m.customProgramCacheKey=()=>'facciata'
 return m
}

/** Palazzo intero: quattro facciate, tetto con parapetto e impianti, balconi. rails riceve le ringhiere [x,y,z,angolo,larghezza] */
export function building(f,b,r,x,y,z,w,d,h,rails,kind){
 kind??=h<24?r()<.72?VILLA:HOTEL:h<46?r()<.3?BRICK:r()<.55?HOTEL:OFFICE:r()<.5?GLASS:OFFICE
 const C=COLOR[kind],color=C[Math.floor(r()*C.length)],seed=Math.floor(r()*97)/7,stone=0xd6ccba,dark=0x8b867e
 h=Math.max(1,Math.round(h/FLOOR[kind]))*FLOOR[kind]
 const sides=(X,Y,Z,W,D,H,k=kind)=>{for(const [nx,nz] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const wide=nx?D:W,q=f.wall(X+nx*W/2,Y,Z+nz*D/2,nx,nz,wide,H,k,color,seed,BAY[k]||3,FLOOR[k]||3.3)
  if(k!==VILLA&&k!==HOTEL||!rails)continue
  for(let c=0;c<q.cols;c++){
   if(k===VILLA&&(c+Math.floor(seed*7))%3||k===HOTEL&&q.cols>3&&(c+1)%q.cols<2)continue
   for(let n=1;n<q.rows;n++){const [px,py,pz]=q.at(c,n,.55),l=k===HOTEL?q.bw*.94:2.2;b.box(px,py-.02,pz,nx?1.1:l,.15,nx?l:1.1,stone);rails.push([px,py+.05,pz,Math.atan2(nx,nz),l])}
  }
 }}
 const lid=(X,Y,Z,W,D,c=dark)=>b.quad([X-W/2,Y,Z+D/2],[X+W/2,Y,Z+D/2],[X+W/2,Y,Z-D/2],[X-W/2,Y,Z-D/2],c)
 sides(x,y,z,w,d,h);let top=y+h
 // i grattacieli si restringono in alto
 if(h>62){const hh=Math.round(h*.16/FLOOR[kind])*FLOOR[kind];lid(x,top,z,w,d);b.box(x,top+.25,z,w+.3,.5,d+.3,kind===GLASS?0x5b6266:stone);sides(x,top,z,w*.74,d*.74,hh);top+=hh;w*=.74;d*=.74}
 lid(x,top,z,w,d)
 const edge=kind===GLASS?0x4a5156:kind===OFFICE?0xa8a399:stone,o=kind===VILLA||kind===HOTEL||kind===BRICK?.55:.16
 // cornicione a gradini e parapetto
 for(const [ww,hh,yy] of [[o,.34,-.17],[o*.55,.3,-.46]])for(const s of [-1,1]){b.box(x,top+yy,z+s*d/2,w+ww*2,hh,ww*2,edge);b.box(x+s*w/2,top+yy,z,ww*2,hh,d+ww*2,edge)}
 for(const s of [-1,1]){b.box(x,top+.5,z+s*(d/2-.12),w,1,.24,edge);b.box(x+s*(w/2-.12),top+.5,z,.24,1,d,edge)}
 // vano scala, condizionatori, serbatoi, antenne
 const px=x+(r()-.5)*w*.4,pz=z+(r()-.5)*d*.4;b.box(px,top+1.4,pz,4.4,2.8,3.4,0xbdb6a8);b.box(px,top+2.86,pz,4.8,.16,3.8,dark);b.box(px,top+1.05,pz+1.72,.95,2.1,.06,0x5a5f62)
 for(let i=0,n=2+Math.floor(r()*4);i<n;i++){const ax=x+(r()-.5)*w*.75,az=z+(r()-.5)*d*.75;b.box(ax,top+.62,az,1.5,1.1,1,0xc4c6c4);b.box(ax,top+1.19,az,1.1,.05,.7,0x35393b)}
 if(r()<.55){const tx=x-w*.28,tz=z+d*.26;b.tube([tx,top+.4,tz],[tx,top+2.3,tz],.85,.85,0x9a9c98,12);b.tube([tx,top+2.3,tz],[tx,top+2.6,tz],.85,.1,0x8a8c88,12)}
 if(h>46){b.tube([px,top+2.8,pz],[px,top+11,pz],.16,.05,0x8d9295,6);b.box(px,top+11,pz,.3,.3,.3,0xc23020)}
 else for(let i=0;i<2;i++){const ax=px+i*1.4-.7;b.tube([ax,top+2.8,pz],[ax,top+5.2,pz],.03,.03,0x8d9295,4);for(let k=0;k<4;k++)b.box(ax,top+4.2+k*.28,pz,1.1-k*.18,.03,.03,0x8d9295)}
 return top
}

/** ringhiera di balcone larga 1 m in ferro battuto */
export function railing(){
 const b=new Batch(),c=0x23262a
 for(const y of [.1,.98])b.box(0,y,.5,1,.045,.045,c)
 for(let i=0;i<=16;i++)b.box(i/16-.5,.54,.5,.014/1.6,.9,.018,c)
 for(const s of [-1,1]){for(const y of [.1,.98])b.box(s*.5,y,0,.02,.045,1,c);for(let i=0;i<8;i++)b.box(s*.5,.54,i/8-.46,.012,.9,.018,c)}
 return b.make(new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.55}))
}

const NAMES=['BAR SPORT','FARMACIA','PANETTERIA','OTTICA VISTA','LIBRERIA','FERRAMENTA','PARRUCCHIERE','TABACCHI','GIOIELLERIA','FIORI','ELETTRONICA','ALIMENTARI','CALZATURE','IMMOBILIARE','LAVANDERIA','EDICOLA','PASTICCERIA','ABBIGLIAMENTO','PESCHERIA','ARREDAMENTI','ENOTECA','GIOCATTOLI','CARTOLERIA','PROFUMERIA']
const INK=['#f3efe4','#1f6b45','#e8c069','#e9e9ec','#caa36a','#f0c419','#eadff0','#f5f5f5','#d9b866','#f4a6b8','#cfe3f2','#e9dfc7']
/** insegne dei negozi: un solo oggetto per tutta la città */
export class Signs{
 constructor(){this.p=[];this.u=[];this.n=[];this.i=[]}
 add(x,y,z,nx,nz,k,w=5.4,h=.68){
  const a=this.p.length/3,c=k%2,q=Math.floor(k/2)%12
  for(const [s,t] of [[-.5,0],[.5,0],[.5,1],[-.5,1]]){this.p.push(x+nz*s*w,y+(t-.5)*h,z-nx*s*w);this.n.push(nx,0,nz);this.u.push((c+s+.5)/2,1-(q+1-t)/12)}
  this.i.push(a,a+1,a+2,a,a+2,a+3)
 }
 make(){
  const map=texture(1024,1536,g=>{NAMES.forEach((n,k)=>{const X=k%2*512,Y=Math.floor(k/2)*128,dark=k%3!==1;g.fillStyle=dark?['#1b1d20','#3a1d18','#17302b','#20283a'][k%4]:'#efeae0';g.fillRect(X,Y,512,128);g.fillStyle=dark?INK[k%12]:'#26364d';g.font=(k%4?'600 74px Georgia,serif':'700 76px Cond,sans-serif');g.textAlign='center';g.textBaseline='middle';g.fillText(n,X+256,Y+68,452);g.strokeStyle=g.fillStyle;g.globalAlpha=.5;g.lineWidth=3;g.strokeRect(X+9,Y+9,494,110);g.globalAlpha=1})})
  map.anisotropy=8
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setIndex(this.i)
  const m=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,roughness:.5}),o=new T.Mesh(g,m)
  o.onBeforeRender=()=>{m.emissiveIntensity=.04+Math.min(1,cityGlow.value)*.55}
  return o
 }
}
