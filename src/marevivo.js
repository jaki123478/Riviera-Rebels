// Vita sul mare: gabbiani sopra il porto e la spiaggia, delfini lungo la costa, fuochi d'artificio ogni sera alle 22. I movimenti sono di Qwen (movimenti/), forme, luci e montaggio di Claude.
import * as T from 'three'
import {gabbiano} from './movimenti/stormo.js'
import {delfino} from './movimenti/delfini.js'
import {scintilla} from './movimenti/fuochi.js'
import {VITA,RAZZI,spettacolo,feste,immergi,quotaDelfino} from './vita.js'
import {SEA,swellAt} from './water.js'
import {YACHT,PANFILO} from './baia.js'
import {spiaggiamare} from './spiaggiamare.js'
import {cityGlow,dayClock,skyUniforms} from './light.js'
const TINTE=[[2.6,1.7,.55],[2.6,.42,.36],[.5,2.3,.7],[.45,.9,2.8],[1.9,.55,2.6],[2.3,2.3,2.4]]

/** corpo liscio fatto di anelli [z, alto, largo, y]: guarda verso -z; tinta(v,j) = colore del punto, v da -1 pancia a 1 schiena */
function corpo(anelli,lati,tinta){
 const p=[],c=[],i=[],C=new T.Color()
 anelli.forEach(([z,h,w,y],j)=>{for(let k=0;k<lati;k++){const g=k/lati*Math.PI*2;p.push(w*Math.sin(g),y+h*Math.cos(g),z);C.set(tinta(Math.cos(g),j));c.push(C.r,C.g,C.b)}})
 for(let j=0;j<anelli.length-1;j++)for(let k=0;k<lati;k++){const a=j*lati+k,b=j*lati+(k+1)%lati;i.push(a,b,a+lati,b,b+lati,a+lati)}
 return {p,c,i}
}
const lama=(o,punti,facce,tinta)=>{const b=o.p.length/3,C=new T.Color(tinta);for(const q of punti){o.p.push(...q);C.toArray(o.c,o.c.length)}for(const f of facce)o.i.push(...f.map(q=>q+b))}
const forma=o=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(o.p,3));g.setAttribute('color',new T.Float32BufferAttribute(o.c,3));g.setIndex(o.i);g.computeVertexNormals();return g}
/** gabbiano reale, apertura 1,35 m, ali piatte: le muove la scheda video */
export function formaGabbiano(){
 const o=corpo([[-.315,.006,.005,.012],[-.262,.016,.012,.018],[-.255,.034,.03,.022],[-.21,.05,.043,.026],[-.15,.05,.047,.018],[-.06,.074,.07,0],[.05,.073,.07,-.004],[.15,.048,.05,.002],[.24,.018,.03,.008]],10,(v,j)=>j<2?0xe3a521:0xf3f4f2)
 lama(o,[[-.026,.008,.2],[.026,.008,.2],[.085,.01,.36],[0,.012,.345],[-.085,.01,.36]],[[0,1,2],[0,2,3],[0,3,4]],0xf3f4f2)
 for(const s of [-1,1]){
  const S=[[.045,-.105,.105,.03],[.17,-.155,.085,.062],[.31,-.165,.05,.078],[.44,-.105,.045,.07],[.56,-.02,.07,.055],[.675,.095,.112,.04]],b=o.p.length/3,C=new T.Color()
  S.forEach(([x,a,d,y],j)=>{for(const [k,h] of [[0,0],[.35,.014],[.78,.008],[1,-.004]]){o.p.push(s*x,y+h,a+(d-a)*k);C.set(j>4?0x17191c:j>3&&k<.9?0x2a2e33:k>.9?0xf3f4f2:0x9ba6b0);o.c.push(C.r,C.g,C.b)}})
  for(let j=0;j<S.length-1;j++)for(let k=0;k<3;k++){const a=b+j*4+k;s>0?o.i.push(a,a+1,a+4,a+1,a+5,a+4):o.i.push(a,a+4,a+1,a+1,a+4,a+5)}
 }
 return forma(o)
}
/** tursiope di 2,7 m: la coda si piega con il salto */
export function formaDelfino(){
 const o=corpo([[-1.3,.018,.022,-.05],[-1.2,.042,.055,-.045],[-1.03,.062,.078,-.03],[-.96,.12,.115,.012],[-.86,.18,.165,.03],[-.66,.235,.215,.02],[-.36,.275,.25,0],[0,.28,.25,-.005],[.36,.235,.2,.005],[.7,.155,.12,.02],[.98,.088,.055,.025],[1.18,.05,.026,.025],[1.25,.018,.02,.025]],14,v=>v>.45?0x46535e:v>-.35?0x77858f:0xd3d8d8)
 lama(o,[[.018,.25,-.12],[-.018,.25,-.12],[0,.4,.1],[0,.5,.27],[0,.36,.24],[0,.24,.3]],[[0,2,4],[0,4,5],[1,4,2],[1,5,4],[2,3,4]],0x3f4b55)
 lama(o,[[0,.045,1.08],[.2,.03,1.2],[.36,.025,1.42],[.14,.025,1.34],[0,.03,1.29],[-.14,.025,1.34],[-.36,.025,1.42],[-.2,.03,1.2]],[[0,1,4],[1,3,4],[1,2,3],[0,4,7],[7,4,5],[7,5,6]],0x3f4b55)
 for(const s of [-1,1])lama(o,[[s*.17,-.13,-.56],[s*.2,-.12,-.3],[s*.4,-.25,-.18],[s*.48,-.31,-.1]],[[0,1,2],[0,2,3]],0x46535e)
 return forma(o)
}
/** punti luminosi o gocce: la grandezza è in metri */
function grani(n,somma){
 const g=new T.BufferGeometry(),A=(k,q)=>{const a=new T.BufferAttribute(new Float32Array(n*q),q).setUsage(T.DynamicDrawUsage);g.setAttribute(k,a);return a}
 const pos=A('position',3),tinta=A('tinta',4),lato=A('lato',1)
 const m=new T.Points(g,new T.ShaderMaterial({uniforms:{alto:{value:1080}},transparent:true,depthWrite:false,blending:somma?T.AdditiveBlending:T.NormalBlending,
  vertexShader:'attribute vec4 tinta;attribute float lato;uniform float alto;varying vec4 c;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;c=tinta;gl_PointSize=clamp(alto*lato/-p.z,1.4,46.);}',
  fragmentShader:somma?'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-d);gl_FragColor=vec4(c.rgb*(a*a*1.3+smoothstep(.45,.0,d)),c.a*a);}':'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=(1.-smoothstep(.2,1.,d))*c.a;if(a<.01)discard;gl_FragColor=vec4(c.rgb,a);}'}))
 m.frustumCulled=false;m.userData.noAO=true;m.renderOrder=4;m.visible=false
 let k=0
 return {m,apri(){k=0},metti(x,y,z,r,v,b,a,l){if(k>=n)return;pos.setXYZ(k,x,y,z);tinta.setXYZW(k,r,v,b,a);lato.setX(k++,l)},chiudi(){m.visible=k>0;g.setDrawRange(0,k);if(k)for(const q of [pos,tinta,lato]){q.clearUpdateRanges();q.addUpdateRange(0,k*q.itemSize);q.needsUpdate=true}}}
}
// anche sotto i velieri all'ancora i delfini passano in profondità
const FERME=YACHT.map(([x,z,k])=>({x,z,v:0,hl:5.75*k})).concat({...PANFILO,v:0})
/** monta tutto nel gruppo del paesaggio; restituisce l'aggiornamento per fotogramma (tempo, telecamera) */
export function marevivo(group){
 const pelle=(r,extra)=>{const m=new T.MeshStandardMaterial({vertexColors:true,roughness:r,metalness:0,side:T.DoubleSide,...extra});m.userData.asciutto=true;return m}
 const O=new T.Object3D();O.rotation.order='YXZ'
 // ---- gabbiani: ali che battono da sole nella scheda video ----
 const nu=VITA.uccelli*VITA.stormi.length,ali=new T.InstancedBufferAttribute(new Float32Array(nu),1).setUsage(T.DynamicDrawUsage),gG=formaGabbiano(),mG=pelle(.75);gG.setAttribute('ala',ali)
 mG.onBeforeCompile=q=>{q.vertexShader='attribute float ala;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{float d=abs(position.x)-.04;if(d>.01){float o=max(d-.27,0.);transformed.y+=sin(ala)*d+sin(ala*.8)*o;transformed.x=sign(position.x)*(.04+d*cos(ala)-o*.35*ala*ala);}}')}
 const uccelli=new T.InstancedMesh(gG,mG,nu);uccelli.frustumCulled=false;uccelli.instanceMatrix.setUsage(T.DynamicDrawUsage);uccelli.userData.noAO=true;group.add(uccelli)
 // ---- delfini ----
 const nd=VITA.delfini,coda=new T.InstancedBufferAttribute(new Float32Array(nd),1).setUsage(T.DynamicDrawUsage),gD=formaDelfino(),mD=pelle(.22,{envMapIntensity:1.3});gD.setAttribute('coda',coda)
 mD.onBeforeCompile=q=>{q.vertexShader='attribute float coda;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{float d=max(position.z+.1,0.),e=max(-position.z-.3,0.);transformed.y+=coda*(d*d*.34+e*e*.16);}')}
 const branco=new T.InstancedMesh(gD,mD,nd);branco.frustumCulled=false;branco.instanceMatrix.setUsage(T.DynamicDrawUsage);branco.castShadow=false;group.add(branco)
 const GOCCE=40,sotto=new Float32Array(nd),schizzi=grani(nd*2*GOCCE,false),stelle=grani(4*3*120+40,true),spiaggia=spiaggiamare(group);group.add(schizzi.m,stelle.m)
 let vivi=1,prima=null,sentiti=-1
 return (time,cam)=>{
  const dt=prima==null?0:Math.min(.1,Math.max(0,time-prima));prima=time
  const c=cam?.position,cx=c?.x??0,cy=c?.y??0,cz=c?.z??0,notte=cityGlow.value
  // gli uccelli dormono di notte: spariscono alti e piccoli, non di colpo
  vivi=Math.max(0,Math.min(1,vivi+(notte>.6?-dt:dt)*.2));const vicini=VITA.stormi.map(([x,z])=>Math.hypot(x-cx,z-cz)<VITA.vista.uccelli)
  uccelli.visible=vivi>0&&vicini.some(Boolean)
  if(uccelli.visible){
   VITA.stormi.forEach(([x,z],s)=>{for(let i=0;i<VITA.uccelli;i++){const k=s*VITA.uccelli+i,q=gabbiano(i,time+s*47);O.position.set(x+q.x,q.y+(1-vivi)*26,z+q.z);O.rotation.set(0,-q.a,-q.bank);O.scale.setScalar(vicini[s]?1.15*vivi:0);O.updateMatrix();uccelli.setMatrixAt(k,O.matrix);ali.setX(k,q.ala)}})
   uccelli.instanceMatrix.needsUpdate=true;ali.needsUpdate=true
  }
  // delfini: posizione di Qwen, pelo dell'acqua vero, spruzzi quando escono e quando rientrano
  const d0=delfino(0,time);branco.visible=Math.hypot(d0.x-cx,d0.z-cz)<VITA.vista.delfini;schizzi.apri()
  if(branco.visible){
   const barche=[...(feste.natanti?.()||[]),...FERME]
   for(let i=0;i<nd;i++){
    const q=delfino(i,time),h=swellAt(q.x,q.z,skyUniforms.time.value),giu=sotto[i]=immergi(sotto[i],q.x,q.z,barche,dt);O.position.set(q.x,SEA+h+quotaDelfino(q.y,giu),q.z);O.rotation.set(q.pitch*(1-giu),-q.a,0);O.scale.setScalar(1);O.updateMatrix();branco.setMatrixAt(i,O.matrix)
    const s=(time+i*1.1)%9;coda.setX(i,s<1.6?-.55*Math.sin(s/1.6*Math.PI):.4*Math.sin(time*5+i))
    for(const nasce of [.26,1.34]){
     const e=s-nasce;if(e<0||e>1||giu>.05)continue;const u=delfino(i,time-e),y=SEA+swellAt(u.x,u.z,skyUniforms.time.value),forte=nasce>1?1:.7
     for(let j=0;j<GOCCE;j++){const g=j*2.4,a=(j*.618034)%1,v=(1.9+3.1*((j*.414214)%1))*forte,r=.18+(.5+1.1*a)*e,k=y+v*e-4.9*e*e;if(k>y-.05)schizzi.metti(u.x+Math.cos(g)*r,k,u.z+Math.sin(g)*r,.93,.97,1,.62*(1-e)*(1-notte*.7),.09+.15*a+.16*e)}
    }
   }
   branco.instanceMatrix.needsUpdate=true;coda.needsUpdate=true
  }
  schizzi.chiudi()
  // fuochi: li comanda l'orologio del gioco, così tutti gli amici collegati vedono gli stessi
  const t=spettacolo(dayClock.t);stelle.apri();spiaggia(time,dt,cam,notte,stelle)
  if(t>0&&t<RAZZI*VITA.razzo+4.3){
   const [fx,fz]=VITA.fuochi
   for(let n=Math.max(0,Math.ceil((t-4.2)/VITA.razzo));n<RAZZI&&n*VITA.razzo<=t;n++){
    const q=t-n*VITA.razzo,sale=q<1.6
    if(sale)for(let j=0;j<3;j++){const u=scintilla(n,0,t-j*.05);if(u)stelle.metti(fx+u.p[2],SEA+u.p[1]*VITA.basso,fz+u.p[0],2.4,1.5,.6,1-j*.3,1.5)}
    else{
     // ogni scintilla lascia una scia; un quarto forma un cuore più stretto di un altro colore
     const o=scintilla(n,0,n*VITA.razzo+1.5999).p,grande=VITA.largo*(.8+.4*((n*.618034)%1)),altro=TINTE[(n+2)%6]
     for(let k=0;k<120;k++){const cuore=k%4===0,g=grande*(cuore?.45:1),[r,v,b]=cuore?altro:TINTE[n%6]
      for(let j=0;j<4;j++){if(q-j*.055<1.6)break;const u=scintilla(n,k,t-j*.055);if(!u)continue;const l=u.luce*(1-j*.24)*(q>3?.5+.5*Math.sin(k*7+time*40):1);stelle.metti(fx+o[2]+(u.p[2]-o[2])*g,SEA+o[1]*VITA.basso+(u.p[1]-o[1])*g,fz+o[0]+(u.p[0]-o[0])*g,r*l,v*l,b*l,1,(cuore?1.7:2.2)*(1-j*.2))}}
    }
    if(!sale&&n>sentiti){sentiti=n;if(q<2.4)feste.botto?.(Math.hypot(fx-cx,60-cy,fz-cz))}
   }
  }else sentiti=-1
  stelle.chiudi()
 }
}
