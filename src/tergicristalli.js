// Pioggia sul parabrezza vista da dentro: gocce che si posano e due spazzole che le portano via. Il ritmo delle spazzole è di Qwen (movimenti/tergicristalli.js).
import * as T from 'three'
import {tergi} from './movimenti/tergicristalli.js'
/** misure delle spazzole: riposo = angolo da ferme, fette = memoria dell'ultima passata, asciuga = secondi che ci mette il vetro ad asciugarsi */
export const TERGI={riposo:.05,corsa:1.62,fette:24,lunghe:[.76,.62],perni:[-.66,.06],interno:.2,asciuga:5}
/** parabrezza della 458, misurato sul modello: gli altri abitacoli hanno le misure della loro scheda */
export const VETRO458={cinta:.82,zb0:-1.117,hy:1.195,hz:-.29,zT:-.3,W:.73,Wt:.575,zA:-.8,cala:.06,bombe:.017}
/** parabrezza curvo sulle misure dell'abitacolo (cabine/guscio.js): P(x,q) = punto a x metri dal centro e q metri dalla base */
export function parabrezza(d){
 const z0=d.zb0??-1.1+d.a,y0=d.cinta+.02,H=Math.hypot(d.hy-y0,d.hz-z0),mix=(a,b,t)=>a+(b-a)*t,zT=d.zT??d.hz+.13
 const largo=q=>mix(d.W,d.Wt,q/H),P=(x,q)=>{const s=q/H,u=Math.min(1,Math.abs(x)/largo(q))**2;return [x,mix(y0,d.hy,s)-(d.cala||0)*s*u+(d.bombe||0)*4*s*(1-s),mix(mix(z0,d.zA,u),mix(d.hz,zT,u),s)]}
 return {H,largo,P,n:[0,(d.hz-z0)/H,-(d.hy-y0)/H]}
}
/** quanto tempo è passato dall'ultima spazzolata in ogni fetta dell'arco */
export function memoria(n=TERGI.fette){
 const eta=new Float32Array(n).fill(99);let prima=0
 return {eta,passa(angolo,dt){const f=v=>Math.min(n-1,Math.max(0,Math.floor(v/TERGI.corsa*n))),a=f(Math.min(prima,angolo)),b=f(Math.max(prima,angolo)),mosso=Math.abs(angolo-prima)>1e-5;for(let i=0;i<n;i++)eta[i]=mosso&&i>=a&&i<=b?0:Math.min(99,eta[i]+dt);prima=angolo}}
}
const VERT=`attribute vec2 q;varying vec2 p;void main(){p=q;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
const FRAG=`uniform float eta[${TERGI.fette}];uniform float acqua,time,lum;uniform vec4 perni;uniform vec2 lunghe;varying vec2 p;
vec3 caso(vec2 g){vec3 h=fract(vec3(g.xyx)*vec3(.1031,.1030,.0973));h+=dot(h,h.yzx+33.33);return fract((h.xxy+h.yzz)*h.zyx);}
float passata(vec2 c,float l){vec2 r=p-c;float d=length(r),a=atan(r.y,r.x)-${TERGI.riposo.toFixed(3)};if(d<l*${TERGI.interno.toFixed(2)}||d>l||a<0.||a>${TERGI.corsa.toFixed(3)})return 99.;float k=a/${TERGI.corsa.toFixed(3)}*${TERGI.fette}.;return eta[int(min(k,${TERGI.fette-1}.))];}
// una goccia per casella: il bordo in alto è scuro e quello in basso chiaro, perché l'acqua capovolge quello che c'è dietro
vec2 gocce(float lato,float seme,float bagnato){vec2 P=p*vec2(1.,.58),g=P/lato,c=floor(g);vec3 h=caso(c+seme);vec3 k=caso(c*1.7+seme+9.);if(k.x>bagnato)return vec2(0.);float vita=fract(time*(.08+.12*h.x)+h.y),r=(.12+.24*h.z*h.z)*min(1.,vita*7.)*(1.-smoothstep(.93,1.,vita));vec2 f=(fract(g)-.5-(h.xy-.5)*.5)*vec2(1.,.84);r=max(r,.001);float d=length(f)/r,m=min(1.,length(fwidth(P))/(lato*r));return vec2((1.-smoothstep(.8-m*.6,1.+m*.4,d))*(1.-.75*m),clamp(.5-f.y/r*.62,0.,1.));}
void main(){float e=min(passata(perni.xy,lunghe.x),passata(perni.zw,lunghe.y)),b=acqua*smoothstep(0.,1.7,e+.02);
 vec2 A=gocce(.052,3.,b*.6),B=gocce(.027,17.,b*.7),C=gocce(.0145,41.,b*.6);vec2 G=A.x>.02?A:B.x>.02?B:C;
 float velo=.05*b,a=G.x*.46+velo*(1.-G.x);if(a<.004)discard;
 vec3 col=mix(vec3(.12,.14,.17),vec3(.66,.71,.79),smoothstep(.12,.95,G.y))*lum;col+=vec3(1.)*lum*.5*smoothstep(.9,1.,G.y)*G.x;
 gl_FragColor=vec4(mix(vec3(.6,.65,.72)*lum,col,G.x),a);}`
/** Monta vetro bagnato e spazzole in un abitacolo. tick(si vede, dt, pioggia 0..1, notte 0..1) */
export function tergicristalli(corpo,d){
 const V=parabrezza(d),L=TERGI.lunghe.map(l=>Math.min(l,V.H*.88)),K=TERGI.perni.map(x=>[x*d.W,.012]),M=memoria(),U={eta:{value:M.eta},acqua:{value:0},time:{value:0},lum:{value:1},perni:{value:new T.Vector4(...K[0],...K[1])},lunghe:{value:new T.Vector2(...L)}}
 const nx=22,ny=12,p=[],q=[],I=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const h=V.H*(.985*j/ny+.005),x=(i/nx*2-1)*V.largo(h)*.985;p.push(...V.P(x,h));q.push(x,h);if(i<nx&&j<ny){const a=j*(nx+1)+i,b=a+nx+1;I.push(a,a+1,b,a+1,b+1,b)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('q',new T.Float32BufferAttribute(q,2));g.setIndex(I)
 const vetro=new T.Mesh(g,new T.ShaderMaterial({name:'gocce',uniforms:U,vertexShader:VERT,fragmentShader:FRAG,transparent:true,depthWrite:false,side:T.DoubleSide}));vetro.renderOrder=6
 // spazzole: per ognuna un braccio e una gomma, strisce a sezione quadrata che seguono la curva del vetro
 const pezzi=[],N=9,pos=new Float32Array(2*2*N*4*3),J=[];for(let k=0;k<4;k++)for(let i=0;i<N-1;i++)for(let e=0;e<4;e++){const a=(k*N+i)*4+e,b=(k*N+i)*4+(e+1)%4;J.push(a,b,a+4,b,b+4,a+4)}
 for(let s=0;s<2;s++)pezzi.push([s,0,.62,.0075,.004,.022],[s,TERGI.interno,1,.0045,.007,.007])
 const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));G.setIndex(J)
 const lame=new T.Mesh(G,new T.MeshBasicMaterial({name:'spazzole',color:0x0b0c0e,side:T.DoubleSide}));vetro.frustumCulled=lame.frustumCulled=false
 for(const m of [vetro,lame]){m.userData.noAO=true;m.castShadow=m.receiveShadow=false;m.visible=false;corpo.add(m)}
 const [,ny1,nz1]=V.n,posa=ang=>{let o=0;for(const [s,r0,r1,w,h,su] of pezzi){const A=TERGI.riposo+ang,c=Math.cos(A),n=Math.sin(A);for(let i=0;i<N;i++){const r=(r0+(r1-r0)*i/(N-1))*L[s],z=su*(r1<1?1-.7*i/(N-1):1);for(const [a,b] of [[-1,0],[1,0],[1,1],[-1,1]]){const Q=V.P(K[s][0]+c*r-n*w*a,K[s][1]+n*r+c*w*a),f=z+b*h;pos[o++]=Q[0];pos[o++]=Q[1]+ny1*f;pos[o++]=Q[2]+nz1*f}}}G.attributes.position.needsUpdate=true}
 let t=0,bagnato=0,ang=0;posa(0)
 return {vetro,lame,eta:M.eta,get angolo(){return ang},tick(on,dt,pioggia,notte=0){
  dt=Math.min(.1,dt||0);t+=dt;bagnato=pioggia>bagnato?Math.min(pioggia,bagnato+dt*.5):Math.max(pioggia,bagnato-dt/TERGI.asciuga);const si=on&&bagnato>.02;vetro.visible=lame.visible=si;if(!si){ang=0;return}
  const a=tergi(t,bagnato).angolo/1.75*TERGI.corsa;M.passa(a,dt);if(a!==ang)posa(ang=a);U.acqua.value=Math.min(1,.25+bagnato*.75);U.time.value=t;U.lum.value=.95-.78*notte
 }}
}
