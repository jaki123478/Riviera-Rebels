// Moto vere: misure dei modelli (tools/moto_prepara.py) e pezzi che si muovono. Sterzo inclinato come il canotto,
// forcella e retro che lavorano, motore che vibra, cavalletto che si chiude, fari, stop e frecce.
import * as T from 'three'
import {glowMap} from './geo.js'
import {engine} from './strumenti.js'
import {clamp} from './race.js'
// f, r = ruota davanti e dietro [z, raggio]; rake = inclinazione del canotto in gradi; st = sterzo massimo; posa = quanto pende sul cavalletto;
// vib = tremolio del motore in metri; sosp = corsa davanti; fissa = specchi e quadro sulla carena, non sul manubrio;
// faro e stop = scatole [mezza larghezza, y0, y1, z0, z1, centro x]; frecce = [davanti, dietro] in [x,y,z]; voce = suono [giro minimo Hz, salita Hz, zoppia]
export const MOTO={
 xdiavel:{f:[-.837,.293],r:[.778,.325],rake:30,st:.42,posa:.15,vib:.0009,faro:[.1,.75,.93,-.76,-.55],stop:[.14,.7,.83,.6,.8],frecce:[[.14,.607,-.68],[.12,.75,.76]],voce:[17,74,.35]},
 roadking:{f:[-.913,.331],r:[.723,.332],rake:26,st:.4,posa:.126,vib:.0022,stand:'y',faro:[.11,.81,1.03,-.86,-.66],stop:[.075,.49,.65,1.04,1.22],frecce:[[.21,.78,-.78],[.17,.515,1.13]],voce:[12,44,1]},
 hdfxt:{f:[-.868,.335],r:[.836,.331],rake:32,st:.42,posa:.13,vib:.0024,stand:'x',faro:[.1,.86,1.05,-.68,-.58,-.02],stop:[.08,.65,.76,1.09,1.22],frecce:[[.3,1.13,-.29],[.2,.67,1.17]],voce:[12,46,1]},
 fatboy:{f:[-.886,.309],r:[.749,.309],rake:32,st:.42,posa:.14,vib:.0022,sosp:.35,faro:[.09,.82,1.02,-.78,-.66],stop:[.075,.51,.63,1.03,1.18],frecce:[[.41,1.01,-.39],[.165,.63,1.06]],voce:[12,45,1]},
 cb750:{f:[-.779,.34],r:[.686,.35],rake:27,st:.5,posa:0,vib:.0008,stand:'x',faro:[.1,.87,1.11,-.72,-.58],stop:[.085,.75,.87,1.04,1.13],frecce:[[.255,.855,-.66],[.25,.727,.87]],voce:[25,108,.05]},
 supersport:{f:[-.757,.297],r:[.721,.318],rake:24,st:.38,posa:.16,vib:.0008,fissa:1,faro:[.17,.69,.87,-.94,-.68],stop:[.2,.9,1.02,.72,.99],frecce:[[.3,1.07,-.68],[.145,.86,.77]],voce:[18,82,.3]},
 gsxr:{f:[-.718,.291],r:[.697,.31],rake:23.8,st:.36,posa:.16,vib:.0005,fissa:1,faro:[.19,.73,.9,-.92,-.68],stop:[.11,.88,1.02,.78,.94],frecce:[[.3,.97,-.68],[.1,.93,.9]],voce:[29,150,0]},
 panigale:{f:[-.756,.285],r:[.712,.328],rake:24.5,st:.35,posa:.16,vib:.0006,fissa:1,faro:[.18,.69,.82,-.92,-.7],stop:[.12,.94,1.05,.62,.82],frecce:[[.31,1.08,-.65],[.135,.86,.93]],voce:[24,138,.15]},
 r3:{f:[-.748,.295],r:[.632,.313],rake:25,st:.38,posa:.16,vib:.0007,fissa:1,faro:[.21,.73,.87,-.94,-.68],stop:[.12,.88,1.02,.76,1.02],frecce:[[.31,1.08,-.66],[.135,.785,.97]],voce:[22,112,.12]},
 desmo:{f:[-.886,.284],r:[.563,.325],rake:23,st:.33,posa:.16,vib:.0007,fissa:1,voce:[25,146,.2]},
 monster:{f:[-.729,.29],r:[.72,.321],rake:24,st:.17,posa:.15,vib:.0009,sosp:.5,faro:[.09,.71,.92,-.75,-.54],stop:[.09,.89,.99,.74,.88],frecce:[[.2,.85,-.56],[.12,.87,.86]],voce:[17,78,.35]},
 africa:{f:[-.81,.349],r:[.765,.325],rake:27.5,st:.14,posa:.13,vib:.0008,sosp:.5,fissa:1,faro:[.15,.88,1.05,-.86,-.6],stop:[.07,.93,1.06,1.02,1.22],frecce:[[.2,1,-.66],[.14,.93,1.12]],voce:[17,70,.3]},
 h2r:{f:[-.824,.29],r:[.63,.339],rake:24.5,st:.34,posa:.16,vib:.0006,fissa:1,faro:[.06,.64,.78,-1.02,-.78],stop:[.1,.89,1,.6,.78],voce:[26,150,.08]}
}
/** motore da far sentire adesso: lo legge audio.js (t = quando è stato aggiornato) */
export const suono={t:-9999,rev:0,voce:null,vivo:false,banco:false}
const dillo=(voce,rev,vivo,banco)=>{suono.t=performance.now();suono.rev=rev;suono.voce=voce||[20,80,.1];suono.vivo=vivo;suono.banco=banco}
const V=(x,y,z)=>new T.Vector3(x,y,z),pelli={},halo=c=>new T.Sprite(new T.SpriteMaterial({map:glowMap(),color:c,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,fog:false}))
/** triangoli del faro o dello stop: la luce segue la forma vera del modello */
function pelle(kind,bank,parti){
 if(pelli[kind])return pelli[kind]
 const D=MOTO[kind],out=[],inv=bank.matrixWorld.clone().invert(),M=new T.Matrix4(),p=[V(),V(),V()],n=V(),e=V(),c=V()
 for(const [tipo,B,s] of [['faro',D.faro,-1],['stop',D.stop,1]])if(B){const [w,y0,y1,z0,z1,cx=0]=B
  for(const [dove,o] of parti)o.traverse(q=>{
   if(!q.isMesh)return;M.multiplyMatrices(inv,q.matrixWorld);const g=q.geometry,P=g.attributes.position,I=g.index,N=I?I.count:P.count,pos=[],col=[],lens=/lens|glass/.test(q.material.name)?1:/foto|scritta/.test(q.material.name)?.8:.4
   g.boundingBox||g.computeBoundingBox();const b=g.boundingBox.clone().applyMatrix4(M);if(b.min.z>z1||b.max.z<z0||b.max.y<y0||b.min.y>y1)return
   for(let i=0;i<N;i+=3){for(let k=0;k<3;k++)p[k].fromBufferAttribute(P,I?I.getX(i+k):i+k).applyMatrix4(M)
    c.copy(p[0]).add(p[1]).add(p[2]).divideScalar(3);if(Math.abs(c.x-cx)>w||c.y<y0||c.y>y1||c.z<z0||c.z>z1)continue
    n.copy(p[1]).sub(p[0]).cross(e.copy(p[2]).sub(p[0])).normalize();if(n.z*s<.2)continue
    for(const v of p){const k=lens*Math.max(0,1.15-Math.hypot((v.x-cx)/w,(v.y-(y0+y1)/2)/(y1-y0)*2)*.85);pos.push(v.x+n.x*.002,v.y+n.y*.002,v.z+n.z*.002);col.push(k,k,k)}}
   if(pos.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));out.push([dove,tipo,g])}})}
 return pelli[kind]=out
}
/** cavalletto laterale per i modelli che non ce l'hanno: tocca terra con la moto appoggiata */
function stampella(posa){
 const g=new T.Group(),mat=new T.MeshStandardMaterial({color:0x1a1b1d,roughness:.4,metalness:.75}),A=V(-.125,.235,.07),x=-.265,B=V(x,-x*Math.tan(posa)+.008,.02).sub(A)
 g.position.copy(A);const leg=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(0,0,0),B.clone().multiplyScalar(.5).add(V(-.006,0,.004)),B]),16,.0085,12),mat),foot=new T.Mesh(new T.CylinderGeometry(.021,.024,.008,24),mat),joint=new T.Mesh(new T.CylinderGeometry(.016,.016,.04,20).rotateZ(Math.PI/2),mat);foot.position.copy(B);foot.rotation.z=-posa;for(const q of [leg,foot,joint]){q.castShadow=true;g.add(q)}return g
}
/** monta i pezzi mobili dentro bank e ritorna come animarli; m = modello già girato verso il gioco */
export function pezzi(kind,bank,m,car){
 const D=MOTO[kind],rk=D.rake*Math.PI/180,axis=V(0,Math.cos(rk),Math.sin(rk)),P=V(0,D.f[1]-Math.sin(rk)*.045,D.f[0]+Math.cos(rk)*.045),front=new T.Group(),bars=new T.Group(),fork=new T.Group(),fisso=new T.Group(),get=n=>m.getObjectByName(n),wb=D.r[0]-D.f[0]
 bank.add(front,fisso);front.add(bars);bars.add(fork);front.position.copy(P);bars.position.copy(P).negate();bank.updateWorldMatrix(true,true)
 const parti=[['fisso',get('corpo')]];for(const [n,to,key] of [['sterzo',bars,'bars'],['forcella',fork,'fork']]){const o=get(n);if(o){to.attach(o);parti.push([key,o])}}
 const hub=(n,[z,y],to)=>{const h=new T.Group(),w=get(n);to.add(h);h.position.set(0,y,z);h.rotation.y=Math.PI;h.add(w);w.position.set(0,0,0);w.rotation.set(0,0,0);return [h,w]},[,wf]=hub('wheel_lf',D.f,fork),[rear,wr]=hub('wheel_lr',D.r,bank)
 const pol=get('polizia');if(pol)pol.visible=false
 let cav=get('cavalletto');const mio=!cav;if(mio&&D.posa){cav=stampella(D.posa);bank.add(cav)}
 // luci: pelle luminosa più un alone, che di giorno resta discreto
 const mat=c=>new T.MeshBasicMaterial({color:c,vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),luce={faro:mat(0),stop:mat(0)},sede={fisso,bars,fork},accese={}
 for(const [dove,tipo,g] of pelle(kind,bank,parti)){const q=new T.Mesh(g,luce[tipo]);(accese[tipo]??=[]).push(q);q.visible=false;q.userData.noAO=true;q.renderOrder=2;sede[dove].add(q)}
 const alone={};for(const [t,B,s] of [['faro',D.faro,-1],['stop',D.stop,1]])if(B){const h=halo(0),c=V(),q=V();let n=0;for(const [,tipo,g] of pelle(kind,bank,parti))if(tipo===t){const a=g.attributes.position;for(let i=0;i<a.count;i+=3){q.fromBufferAttribute(a,i);c.add(q);n++}}n?c.divideScalar(n):c.set(B[5]||0,(B[1]+B[2])/2,(B[3]+B[4])/2);h.position.set(c.x,c.y,c.z+s*.045);h.userData.noAO=true;h.visible=false;(t==='faro'&&!D.fissa?bars:fisso).add(h);alone[t]=h}
 const frecce=[];for(const [i,q] of (D.frecce||[]).entries())for(const o of [-1,1]){const h=halo(0xff9a1e);h.position.set(o*q[0],q[1],q[2]);h.scale.setScalar(.17);h.visible=false;h.userData.noAO=true;(i||D.fissa?fisso:bars).add(h);frecce.push([o,h])}
 let sp=0,steer=0,gomito=-1,cF=0,cR=0,uF=0,uR=0,acc=0,lastV=0,rev=0,kick=0,t=Math.random()*9,strada=0,giu=1,lampo=0,lato=0;const giri=engine(),q=V(),turnBy=a=>{front.quaternion.setFromAxisAngle(axis,-a)}
 const grips=()=>{if(!car.grip||Math.abs(steer-gomito)<.0004)return;gomito=steer;const [x,y,z]=car.grip;car.grips=[-1,1].map(o=>{q.set(o*x,y,z).sub(P).applyAxisAngle(axis,-steer).add(P);return [q.x,q.y,q.z]})}
 const luci=(faro,coda,dt)=>{for(const q of accese.faro||[])q.visible=faro>0;for(const q of accese.stop||[])q.visible=coda>0;luce.faro.color.setRGB(faro*1.05,faro*1.08,faro*1.15);luce.stop.color.setRGB(coda,coda*.035,coda*.03)
  if(alone.faro){alone.faro.visible=faro>1.2;alone.faro.material.color.setRGB(.5*faro,.52*faro,.58*faro);alone.faro.scale.setScalar(.16+faro*.07)}if(alone.stop){alone.stop.visible=coda>.8;alone.stop.material.color.setRGB(.42*coda,.02*coda,.02*coda);alone.stop.scale.setScalar(.12+coda*.06)}
  lampo=lato?(lampo+dt*1.45)%1:0;for(const [o,h] of frecce)h.visible=lato===o&&lampo<.55}
 const stampa=k=>{giu+=(k-giu);if(cav)if(mio)cav.rotation.x=-1.42*(1-giu);else cav.rotation[D.stand||'x']=1.4*(1-giu)}
 const trema=(dt,acceso)=>{t+=dt;const a=acceso?D.vib*(.45+.75*(1-rev)):0,f=52+rev*70;m.position.set(Math.sin(t*f*1.31)*a*.35,Math.sin(t*f)*a*.5,0);bars.position.set(-P.x+Math.sin(t*f*.93+1)*a*.55,-P.y+Math.sin(t*f*1.17)*a*.7,-P.z)}
 car.ign=0;car.bars=bars;car.fissa=!!D.fissa;car.sweep=0
 const avvio=dt=>{car.ign+=dt;const i=car.ign;car.sweep=i<1.3?Math.sin(Math.PI*i/1.3)**.7:0;return i>.55}
 return {
  /** in marcia: g = stato del gioco (gas, impennata), v in m/s, brake e turn dai comandi */
  corri(v,turn,drift,brake,boost,dt,g,lean){
   const vivo=avvio(dt),gas=g?.gas??(v>2&&!brake);rev=giri({v},dt,gas);if(!vivo)rev=.02+Math.max(0,Math.sin(car.ign*70))*.03;car.rev=rev;if(g)dillo(D.voce,rev,vivo,false)
   acc+=(clamp((v-lastV)/dt,-16,16)-acc)*(1-Math.exp(-dt*12));lastV=v;strada+=v*dt
   const want=clamp(turn,-1,1)*D.st/(1+Math.abs(v)/6.5)*(drift?-.8:1);steer+=(want-steer)*(1-Math.exp(-dt*(Math.abs(v)<4?6:9)));turnBy(steer);grips()
   sp=(sp+v*dt)%(200*Math.PI*D.f[1]*D.r[1]);wf.rotation.x=sp/D.f[1];wr.rotation.x=(boost&&g?.wheelie>.05?sp*1.04:sp)/D.r[1]
   // molle: davanti affonda in frenata, dietro si siede in accelerazione, più le irregolarità della strada
   const k=Math.min(1,Math.abs(v)/9),bump=(Math.sin(strada*1.9)+Math.sin(strada*4.3+1)*.6)*.0022*k,up=g?.wheelie||0,run=(D.sosp||1)*.09
   const tF=up>.05?-.028:.014-acc*.0036+bump+Math.abs(lean)*.012,tR=.01+acc*.0017+(up>.05?.02:0)+Math.sin(strada*1.9-wb*1.9)*.0016*k,h=Math.min(dt,.033);uF+=((clamp(tF,-.03,run)-cF)*260-uF*15)*h;uR+=((clamp(tR,-.012,.032)-cR)*300-uR*17)*h;cF=clamp(cF+uF*h,-.03,run);cR=clamp(cR+uR*h,-.014,.034)
   fork.position.copy(axis).multiplyScalar(cF*(D.sosp||1));rear.position.y=D.r[1]+cR
   if(Math.abs(v)<.4)kick+=((gas&&vivo?1:0)*.012*D.vib/.0024-kick)*Math.min(1,dt*14);else kick*=.9
   stampa(giu>.01?Math.max(0,giu-dt*2.6):0);trema(dt,vivo)
   if(Math.abs(turn)>.5&&Math.abs(v)<15&&Math.abs(v)>.5)lato=Math.sign(turn);else if(Math.abs(turn)<.12)lato=0
   const notte=g?.notte??0;luci(vivo?(car.on?2.6:.95):0,vivo?(brake?3.2:car.on?1.1:.45):0,dt)
   const dF=cF*(D.sosp||1)*Math.cos(rk),y=-(dF+(cR-dF)*(-D.f[0])/wb);return {y,pitch:-(dF-cR)/wb,roll:kick}
  },
  /** ferma sul cavalletto: motore spento, manubrio girato e luci spente; acceso = in mostra col motore acceso */
  ferma(dt=0,acceso=false,gas=false,steer1=-D.st*.62){
   if(acceso){const vivo=avvio(dt);rev=giri({v:0},dt,gas);if(!vivo)rev=.02+Math.max(0,Math.sin(car.ign*70))*.03;trema(dt,vivo);luci(vivo?2.6:0,vivo?gas?1.6:1.1:0,dt);dillo(D.voce,rev,vivo,true)}
   else{car.ign=0;car.sweep=0;rev=0;m.position.set(0,0,0);bars.position.copy(P).negate();lato=0;luci(0,0,0)}
   car.rev=rev;steer=dt?steer+(steer1-steer)*(1-Math.exp(-dt*5)):steer1;turnBy(steer);grips();cF=cR=uF=uR=0;lastV=acc=0;fork.position.set(0,0,0);rear.position.y=D.r[1];stampa(1);return D.posa
  }
 }
}
