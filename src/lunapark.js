// Forme della giostra e della fontana monumentale (modelli di Astra), mosse dalle funzioni di Qwen: cavalli che salgono e scendono, persone in sella, getti veri a parabola, luci la sera.
import * as T from 'three'
import {giostra} from './dola_giostra.js'
import {fontanaMonumentale} from './dola_fontana.js'
import {goccia} from './movimenti/fontana.js'
import {GIOSTRA,FONTANA,pista,gira,salto} from './giostra.js'
import {cavaliere} from './guidatori.js'
import {cityGlow} from './light.js'
import {giocata} from './casino.js'
import {STREET} from './people.js'
const Y=.34,std=(color,roughness,metalness,extra)=>new T.MeshStandardMaterial({color,roughness,metalness,...extra})
/** posizione in sella: bacino, mani sulla colonna d'ottone, piedi sulle staffe (il muso guarda verso -z) */
export const SELLA={z:.27,seat:1.8,grips:[[-.035,2.2,.02],[.035,2.36,.02]],peg:[.25,1.18,.1]}
/** i posti dei cavalli, per chi sale */
export let posti=[]
/** cavalli già occupati dalla gente */
const GENTE=[1,4,6,12,17];export const libero=i=>!GENTE.includes(i)
let sellaMia=null,montato=false,vicina=false
/** mette il giocatore in sella; vero se ci è riuscito */
export function inSella(uomo,dt){
 if(!sellaMia)return false;if(uomo.root.parent!==sellaMia)sellaMia.add(uomo.root);montato=true
 Object.assign(uomo.style,{sit:1,astride:1,sedia:0,seat:SELLA.seat,lean:.06,grip:[.03,2.2,0],grips:SELLA.grips,peg:SELLA.peg,armed:0,aim:0,fall:0,phone:0,bag:0,talk:0,eat:0,auto:null});uomo.pose(0,SELLA.z,0,0,0,dt);return true
}
/** torna a terra: il corpo rientra nella scena */
export function daSella(uomo,scena){if(!montato)return;montato=false;scena.add(uomo.root);Object.assign(uomo.style,{astride:0,lean:0,grip:null,grips:null,peg:null})}
/** monta i due pezzi nel gruppo; restituisce l'aggiornamento per fotogramma (tempo, telecamera) */
export function lunapark(group){
 const G=giostra(),luci=std(0xfff1d2,.4,0,{emissive:0xffcf86,emissiveIntensity:.05}),pelle={legno:std(0x8a5a35,.62,0),oro:std(0xd9a441,.3,.85),bianco:std(0xf4efe4,.42,.02),rosso:std(0xa5232b,.45,.03),specchio:std(0xcfdde4,.06,1),nero:std(0x2a211d,.6,.02),luci},accesi=['legno','oro','bianco','rosso'].map(k=>pelle[k])
 // la sera le lampadine scaldano cavalli e baldacchino: luce finta nel colore dei pezzi, senza lampade vere
 for(const m of accesi){m.emissive.copy(m.color).multiply(new T.Color(0xffd9a0));m.emissiveIntensity=0}
 const posa=(g,k,padre)=>{const m=new T.Mesh(g,pelle[k]);m.receiveShadow=k!=='luci';m.castShadow=k==='legno'||k==='rosso';padre.add(m);return m}
 const base=new T.Group();base.position.set(GIOSTRA.x,Y,GIOSTRA.z);group.add(base)
 const giro=new T.Group();base.add(giro);for(const k in G.base)posa(G.base[k],k,base);for(const k in G.gira)posa(G.gira[k],k,giro);for(const k in G.pilastro)posa(G.pilastro[k],k,giro)
 posti=G.posti;const n=posti.length,O=new T.Object3D(),C=new T.Color(),manti=[0xffffff,0xf3e6cf,0xd8c3a4,0xe9e9ee,0xb98a62]
 const cavalli=Object.entries(G.cavallo).map(([k,g])=>{const m=new T.InstancedMesh(g,pelle[k],n);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.castShadow=k==='bianco';m.receiveShadow=true;m.boundingSphere=new T.Sphere(new T.Vector3(0,2.6,0),6.5);if(k==='bianco')for(let i=0;i<n;i++)m.setColorAt(i,C.set(manti[i*7%manti.length]));giro.add(m);return m})
 const selle=posti.map(q=>{const s=new T.Group();s.position.set(q.r*Math.sin(q.a),0,q.r*Math.cos(q.a));s.rotation.y=q.a-Math.PI/2;return s})
 const gente=GENTE.map((i,j)=>{const c=cavaliere(STREET[(j*5+2)%STREET.length],SELLA);selle[i].add(c);giro.add(selle[i]);return c})
 const fermi=()=>{posti.forEach((q,i)=>{const y=salto(q);O.position.set(q.r*Math.sin(q.a),y,q.r*Math.cos(q.a));O.rotation.set(0,q.a+Math.PI/2,0);O.updateMatrix();for(const m of cavalli)m.setMatrixAt(i,O.matrix);selle[i].position.y=y});for(const m of cavalli)m.instanceMatrix.needsUpdate=true}
 fermi()
 // ---- fontana ----
 const F=fontanaMonumentale(),vasca=new T.Group();vasca.position.set(FONTANA.x,Y,FONTANA.z);group.add(vasca)
 const faretti=std(0xffe9c4,.4,0,{emissive:0xffc987,emissiveIntensity:.05}),acqua=std(0x3f7f8c,.06,.1,{transparent:true,opacity:.82,envMapIntensity:1.5})
 for(const [k,m,ombra] of [['pietra',std(0xd9cfbd,.8,0),1],['bronzo',std(0x5f5a3f,.42,.75),1],['acqua',acqua,0],['luci',faretti,0]]){const o=new T.Mesh(F[k],m);o.castShadow=!!ombra;o.receiveShadow=true;vasca.add(o)}
 const NG=30,tot=F.getti.length*NG,pos=new Float32Array(tot*3),lato=new Float32Array(tot),nuvola=new T.BufferGeometry()
 nuvola.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));nuvola.setAttribute('lato',new T.BufferAttribute(lato,1).setUsage(T.DynamicDrawUsage));nuvola.boundingSphere=new T.Sphere(new T.Vector3(0,4,0),8)
 const gocce=new T.Points(nuvola,new T.ShaderMaterial({uniforms:{alto:{value:1080},luce:{value:new T.Color(1,1,1)}},transparent:true,depthWrite:false,
  vertexShader:'attribute float lato;uniform float alto;varying float grana;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;grana=fract(sin(dot(position.xy+position.zz,vec2(12.9898,78.233)))*43758.5453);gl_PointSize=clamp(alto*lato*(.75+.8*grana)/-p.z,1.5,40.);}',
  fragmentShader:'uniform vec3 luce;varying float grana;void main(){float d=length(gl_PointCoord-.5)*2.;float a=(1.-smoothstep(.1,1.,d))*(.16+.34*grana);if(a<.01)discard;gl_FragColor=vec4(luce,a);}'}))
 gocce.userData.noAO=true;gocce.renderOrder=3;vasca.add(gocce)
 let prima=null
 return (time,camera)=>{
  const dt=prima==null?0:Math.min(.1,Math.max(0,time-prima));prima=time;const era=pista.giro;gira(dt)
  const cx=camera?.position.x??0,cz=camera?.position.z??0,dg=Math.hypot(cx-GIOSTRA.x,cz-GIOSTRA.z),df=Math.hypot(cx-FONTANA.x,cz-FONTANA.z),notte=Math.max(0,cityGlow.value-.4)
  base.visible=dg<420;vasca.visible=df<420;luci.emissiveIntensity=.08+notte*2.2;for(const m of accesi)m.emissiveIntensity=notte*.42;faretti.emissiveIntensity=.05+notte*3
  sellaMia=pista.k>=0?selle[pista.k]:null;if(sellaMia&&sellaMia.parent!==giro)giro.add(sellaMia)
  if(base.visible){
   giro.rotation.y=pista.giro%(Math.PI*2);const ora=dg<130&&(pista.v>0||vicina);vicina=pista.v>0;if(ora)fermi()
   for(const c of gente){c.visible=dg<70;if(c.visible)c.userData.fill()}
  }
  // telecamera libera a 360 gradi attorno a chi è in sella, che gira insieme alla giostra
  const s=giocata.chi
  if(pista.k>=0&&s?.act?.giostra){
   s.look=(s.look??s.a)-(pista.giro-era);const q=posti[pista.k],l=s.look,t=Math.min(.9,Math.max(-.35,s.tilt||0)),A=q.a+pista.giro,x=GIOSTRA.x+q.r*Math.sin(A),z=GIOSTRA.z+q.r*Math.cos(A),y=Y+2.35+salto(q)
   let d=3.7;for(;d>1.2;d-=.25){const X=x-Math.sin(l)*d-GIOSTRA.x,Z=z+Math.cos(l)*d-GIOSTRA.z;if(Math.hypot(X,Z)>1.9)break}
   giocata.occhio=[x-Math.sin(l)*d,Math.max(Y+.7,y+t*d),z+Math.cos(l)*d];giocata.vista={cam:giocata.occhio,aim:[x,y,z],io:1};mia=true
  }else if(mia){mia=false;giocata.occhio=giocata.vista=null}
  if(df<95){
   let i=0;for(const g of F.getti)for(let k=0;k<NG;k++,i++){const p=goccia(g,k/NG,time);pos[i*3]=p[0];pos[i*3+1]=p[1];pos[i*3+2]=p[2];lato[i]=p[3]}
   nuvola.attributes.position.needsUpdate=nuvola.attributes.lato.needsUpdate=true;gocce.material.uniforms.alto.value=innerHeight*Math.min(2,devicePixelRatio);const g=.34+Math.min(1,cityGlow.value)*.1;gocce.material.uniforms.luce.value.setRGB(g+notte*.42,g+.06+notte*.34,g+.1+notte*.26)
  }
  gocce.visible=df<95
 }
}
let mia=false
