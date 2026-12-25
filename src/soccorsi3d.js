// Ambulanza del 118 e autopompa dei Vigili del Fuoco come si vedono: mezzi, lampeggianti, barella, manichetta e getto d'acqua.
// Si montano alla prima chiamata, così chi non ne ha bisogno non li carica.
import * as T from 'three'
import {ambulanza} from './dola_ambulanza.js'
import {autopompa} from './dola_autopompa.js'
import {lampeggio} from './movimenti/emergenza.js'
import {getto} from './movimenti/getto.js'
import {lungo} from './soccorsi.js'
import {human} from './human.js'
import {ground} from './solid.js'
import {cityGlow} from './light.js'
import {glowMap,texture} from './geo.js'
const PI=Math.PI,m=(color,roughness=.5,metalness=0,o)=>new T.MeshStandardMaterial({color,roughness,metalness,...o})
/** divide una forma in due secondo dove sta il centro di ogni triangolo */
function dividi(g,dove){
 const q=g.index?g.toNonIndexed():g,n=q.attributes.position.count,P=q.attributes.position,A=[],B=[]
 for(let i=0;i<n;i+=3){const c=[0,1,2].map(k=>(P.array[i*3+k]+P.array[i*3+3+k]+P.array[i*3+6+k])/3);(dove(...c)?A:B).push(i,i+1,i+2)}
 return [A,B].map(L=>{const r=new T.BufferGeometry();for(const [k,a] of Object.entries(q.attributes)){const o=new Float32Array(L.length*a.itemSize);L.forEach((v,i)=>{for(let j=0;j<a.itemSize;j++)o[i*a.itemSize+j]=a.array[v*a.itemSize+j]});r.setAttribute(k,new T.BufferAttribute(o,a.itemSize))}return r})
}
const scritta=(testo,w,h,font,colore,bordo)=>{const t=texture(w,h,c=>{c.clearRect(0,0,w,h);c.font=font;c.textAlign='center';c.textBaseline='middle';if(bordo){c.lineWidth=h*.07;c.strokeStyle=bordo;c.strokeText(testo,w/2,h*.54)}c.fillStyle=colore;c.fillText(testo,w/2,h*.54)});t.anisotropy=8;return new T.MeshStandardMaterial({map:t,transparent:true,roughness:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})}
let G=null
function comuni(){
 return G??={vetro:m(0x16242e,.12,.45),nero:m(0x17191c,.78),grigio:m(0x868d93,.42,.55),cromo:m(0xc4cbd0,.2,.9),allum:m(0xaab1b6,.36,.75),interno:m(0xd9dcd8,.7),scuro:m(0x2b2e33,.85),gomma:m(0x202226,.82),
  acciaio:m(0xb7bec4,.28,.85),materasso:m(0x2f4f78,.85),alone:glowMap(),
  stella:c=>new T.SpriteMaterial({map:glowMap(),color:c,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:0})}
}
/** monta un mezzo: parti fisse, ruote, luci. Il muso guarda verso -z come tutte le auto del gioco */
function mezzo(tipo){
 const C=comuni()
 if(tipo==='carro'){
  const root=new T.Group(),corpo=new T.Group(),ruote=[],stelle=[],pezzi={}
  corpo.rotation.y=PI;root.add(corpo)
  const luce=c=>m(0x20242a,.3,0,{emissive:c,emissiveIntensity:0,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
  const L={sx:luce(0xff9900),dx:luce(0xff9900),fari:luce(0xfff1d6),stop:luce(0xff1408)}
  const giallo=m(0xf2b705,.32,.14),telaio=m(0x1b1e23,.72,.28),pianaleM=m(0x3a4048,.58,.62),banda=m(0xd96e08,.45,.1)
  const put=(g,mat,x,y,z,su=corpo,cast=false)=>{const o=new T.Mesh(g,mat);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;su.add(o);return o}
  // telaio e cabina gialla ACI
  put(new T.BoxGeometry(2.1,.28,7.9),telaio,0,.64,0,corpo,true)
  put(new T.BoxGeometry(2.26,1.15,2.25),giallo,0,1.35,2.82,corpo,true)
  put(new T.BoxGeometry(2.2,1.02,1.45),giallo,0,2.25,2.52,corpo,true)
  put(new T.BoxGeometry(2.04,.74,.08),C.vetro,0,2.28,3.26,corpo)
  for(const s of [-1,1]){put(new T.BoxGeometry(.06,.68,.95),C.vetro,s*1.11,2.28,2.62,corpo);put(new T.BoxGeometry(.12,.38,.18),C.nero,s*1.22,2.16,3.02,corpo)}
  put(new T.BoxGeometry(2.3,.34,.28),C.nero,0,.78,3.96,corpo)
  put(new T.BoxGeometry(1.18,.48,.08),C.nero,0,1.22,3.95,corpo)
  for(const s of [-1,1]){put(new T.BoxGeometry(.42,.2,.08),L.fari,s*.78,1.12,3.96,corpo);put(new T.BoxGeometry(.34,.18,.08),L.stop,s*.9,.84,-3.96,corpo)}
  // barra lampeggianti gialli sul tetto
  put(new T.BoxGeometry(1.48,.1,.32),C.nero,0,2.81,2.65,corpo)
  for(const s of [-1,1]){
   put(new T.BoxGeometry(.48,.16,.26),s<0?L.sx:L.dx,s*.46,2.92,2.65,corpo)
   const sp=new T.Sprite(C.stella(0xff9900));sp.position.set(s*.52,2.96,2.65);sp.scale.setScalar(2.4);sp.userData.noAO=true;sp.visible=false;corpo.add(sp);stelle.push([sp,s<0?'sx':'dx'])
   const fh=new T.Sprite(C.stella(0xfff0d0));fh.position.set(s*.82,1.12,4.05);fh.scale.setScalar(.95);fh.userData.noAO=true;fh.visible=false;corpo.add(fh);stelle.push([fh,'fari'])
   const st=new T.Sprite(C.stella(0xff2a18));st.position.set(s*.9,.84,-4.05);st.scale.setScalar(.55);st.userData.noAO=true;st.visible=false;corpo.add(st);stelle.push([st,'stop'])
  }
  const chiazza=new T.Mesh(new T.PlaneGeometry(17,17).rotateX(-PI/2),new T.MeshBasicMaterial({map:C.alone,color:0xff8c1a,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:0,polygonOffset:true,polygonOffsetFactor:-3}));chiazza.position.y=.07;chiazza.userData.noAO=true;chiazza.visible=false;root.add(chiazza)
  const scrittaM=scritta('SOCCORSO STRADALE',1024,140,'900 84px Arial,sans-serif','#1b1e23')
  for(const s of [-1,1]){const o=new T.Mesh(new T.PlaneGeometry(1.7,.24),scrittaM);o.position.set(s*1.14,1.52,2.8);o.rotation.y=s*PI/2;corpo.add(o)}
  // pianale ribaltabile con verricello e auto caricata
  const pianale=new T.Group();pianale.position.set(0,.88,-2.2);corpo.add(pianale);pezzi.pianale=pianale
  put(new T.BoxGeometry(2.38,.14,5.4),pianaleM,0,.07,.82,pianale,true)
  for(const s of [-1,1]){put(new T.BoxGeometry(.09,.22,5.4),giallo,s*1.16,.18,.82,pianale);put(new T.BoxGeometry(.12,.06,5.4),banda,s*1.18,.08,.82,pianale)}
  put(new T.BoxGeometry(2.32,1.1,.12),telaio,0,.64,3.46,pianale)
  put(new T.CylinderGeometry(.11,.11,.56,12).rotateZ(PI/2),C.acciaio,0,.38,3.26,pianale)
  put(new T.BoxGeometry(.04,.04,1.6),C.cromo,0,.36,2.42,pianale)
  // sagoma veicolo caricato sul pianale
  const carico=new T.Group();carico.visible=false;carico.position.set(0,.14,-2.6);pianale.add(carico);pezzi.carico=carico
  const scocca=m(0x3b4048,.78,.18)
  put(new T.BoxGeometry(1.78,.56,4.15),scocca,0,.62,0,carico,true)
  put(new T.BoxGeometry(1.52,.44,2.05),scocca,0,1.08,-.15,carico,true)
  put(new T.BoxGeometry(1.54,.36,1.88),C.vetro,0,1.08,-.15,carico)
  for(const s of [-1,1])for(const z of [-1.25,1.25]){const w=new T.Mesh(new T.CylinderGeometry(.33,.33,.24,14).rotateZ(PI/2),C.gomma);w.position.set(s*.84,.33,z);carico.add(w)}
  // 6 ruote (anteriore sterzante + posteriore gemellato)
  const R=.46,gomma=new T.CylinderGeometry(R,R,.3,18).rotateZ(PI/2),cerchio=new T.CylinderGeometry(.26,.26,.32,12).rotateZ(PI/2)
  for(const [x,z,gem] of [[-1.08,2.72,0],[1.08,2.72,0],[-1.08,-2.15,1],[1.08,-2.15,1]]){
   for(let i=0;i<(gem?2:1);i++){
    const p=new T.Group();p.position.set(x-Math.sign(x)*i*.33,R,z);corpo.add(p)
    const o=new T.Mesh(gomma,C.gomma);const h=new T.Mesh(cerchio,C.allum);o.add(h);p.add(o);ruote.push({o,p,sterza:z>0})
   }
  }
  return {root,corpo,ruote,L,stelle,chiazza,pezzi,R}
 }
 const A=tipo==='ambulanza',F=A?ambulanza():autopompa(),root=new T.Group(),corpo=new T.Group(),ruote=[],SOPRA={polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2},luce=c=>m(0x20242a,.3,0,{emissive:c,emissiveIntensity:0,...SOPRA})
 const L={sx:luce(0x1c49ff),dx:luce(0x1c49ff),fari:luce(0xfff1d6),stop:luce(0xff1408)},stelle=[]
 const bianco=m(0xeef0f0,.28,.05),mat=A?{bianco,fascia:m(0xe2560e,.4,0,SOPRA),vetro:C.vetro,nero:C.nero,grigio:C.grigio,interno:C.interno}:{rosso:m(0xb40f14,.26,.1),bianco,vetro:C.vetro,nero:C.nero,cromo:C.cromo,alluminio:C.allum,interno:C.scuro}
 corpo.rotation.y=PI;root.add(corpo);const metti=(g,k,su=corpo)=>{const o=new T.Mesh(g,k);o.castShadow=k===mat.bianco||k===mat.rosso;o.receiveShadow=true;su.add(o);return o}
 for(const [k,g] of Object.entries(F))if(mat[k]&&g.isBufferGeometry)metti(g,mat[k])
 const [b1,b2]=dividi(F.blu,x=>x<0);metti(b1,L.sx);metti(b2,L.dx);const [l1,l2]=dividi(F.luci,(x,y,z)=>z>0);metti(l1,L.fari);metti(l2,L.stop)
 const R=A?.35:.5
 for(const a of F.assi)for(let i=0;i<(a.gemella?2:1);i++){const p=new T.Group();p.position.set(a.x-Math.sign(a.x)*i*.335,R,a.z);corpo.add(p);const o=metti(F.ruota,C.gomma,p);if(a.x<0)o.rotation.y=PI;o.castShadow=false;ruote.push({o,p,sterza:a.z>0})}
 // aloni dei lampeggianti e dei fari
 const alone=(c,x,y,z,k,che)=>{const s=new T.Sprite(C.stella(c));s.position.set(x,y,z);s.scale.setScalar(k);s.userData.noAO=true;s.visible=false;corpo.add(s);stelle.push([s,che])}
 const H=A?2.78:3.26,Z=A?1.1:2.9;for(const l of [-1,1]){const che=l<0?'sx':'dx';alone(0x2a5cff,l*(A?.62:.8),H,Z,2.3,che);alone(0x2a5cff,l*(A?.7:.9),H-.12,A?-2.9:-4.05,1.5,che);alone(0xfff0d0,l*(A?.78:1),A?.92:1.05,A?3.02:4.16,.9,'fari');alone(0xff2a18,l*(A?.88:1.1),A?1.1:1.1,A?-3:-4.2,.5,'stop')}
 const chiazza=new T.Mesh(new T.PlaneGeometry(17,17).rotateX(-PI/2),new T.MeshBasicMaterial({map:C.alone,color:0x2450ff,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:0,polygonOffset:true,polygonOffsetFactor:-3}));chiazza.position.y=.07;chiazza.userData.noAO=true;chiazza.visible=false;root.add(chiazza)
 // scritte: sui fianchi e, per l'ambulanza, a specchio sul davanti
 const testo=A?scritta('AMBULANZA',1024,160,'900 128px Arial,sans-serif','#e0480b'):scritta('VIGILI DEL FUOCO',1024,128,'900 96px Arial,sans-serif','#f6f6f2'),num=A?scritta('118',256,160,'900 138px Arial,sans-serif','#1c4f9c'):scritta('115',256,128,'900 108px Arial,sans-serif','#f6f6f2')
 for(const l of [-1,1]){const p=(k,w,h,z,y)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),k);o.position.set(l*(A?1.03:1.285),y,z);o.rotation.y=l*PI/2;corpo.add(o);return o};if(A){p(testo,2.3,.36,-1.25,1.72);p(num,.5,.31,.52,.99)}else{p(testo,2.7,.34,-1.6,2.82);p(num,.7,.35,2.1,1.35)}}
 const pezzi={}
 if(A){
  for(const [k,i] of [['portaSx',0],['portaDx',1]]){const p=new T.Group();p.position.set(...F.cerniere[i]);corpo.add(p);for(const [n,g] of Object.entries(F[k]))metti(g,mat[n],p);pezzi[k]=p}
  // la barella: una dentro e una che esce davvero
  const B=k=>{const g=new T.Group();for(const [n,q] of Object.entries(F.barella)){const o=metti(q,n==='acciaio'?C.acciaio:n==='materasso'?C.materasso:C.nero,g);o.position.set(-.035,-.61,1.29)}return g}
  pezzi.dentro=B();pezzi.dentro.position.set(.035,.61,-1.29);corpo.add(pezzi.dentro)
  const fuori=pezzi.fuori=new T.Group(),letto=B(),zampe=new T.Group(),asta=new T.CylinderGeometry(.016,.016,1,8).translate(0,.5,0),rota=new T.CylinderGeometry(.06,.06,.035,14).rotateZ(PI/2)
  for(const x of [-.24,.24])for(const z of [-.72,.72]){const a=metti(asta,C.acciaio,zampe);a.position.set(x,0,z);const r=metti(rota,C.nero,fuori);r.position.set(x,.06,z);r.castShadow=false}
  fuori.add(letto,zampe);Object.assign(pezzi,{letto,zampe})
 }else{const s=new T.Group();s.position.set(...F.scala.perno);for(const [n,g] of Object.entries(F.scala))if(g.isBufferGeometry)metti(g,mat[n]||C.allum,s);corpo.add(s);pezzi.scala=s}
 return {root,corpo,ruote,L,stelle,chiazza,pezzi,R}
}
/** manichetta: un tubo che segue la strada di chi la porta */
function manichetta(){
 const N=36,K=6,g=new T.BufferGeometry(),P=new Float32Array((N+1)*K*3),Q=new Float32Array((N+1)*K*3),I=[];for(let i=0;i<N;i++)for(let j=0;j<K;j++){const a=i*K+j,b=i*K+(j+1)%K;I.push(a,b,a+K,b,b+K,a+K)}
 g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(Q,3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array((N+1)*K*2),2));g.setIndex(I)
 const o=new T.Mesh(g,m(0xc9b489,.85));o.frustumCulled=false;o.castShadow=false;o.visible=false
 return {o,stendi(u,mano){
  const v=u.via,tot=v.tutto*u.tubo,linea=[]
  for(let i=0;i<=N;i++){const k=i/N,[x,z]=lungo(v,u.tubo*k),d=k*tot,e=(1-k)*tot,su=Math.max(0,1-d/.7)**2*.85,giu=Math.max(0,1-e/1.5)**2*(mano.y-ground(x,z)-.05),w=Math.sin(k*9+1)*.22*Math.min(1,d/1.5)*Math.min(1,e/1.5);linea.push([x+w,ground(x,z)+.04+Math.max(su,giu),z+w])}
  linea[N]=[mano.x,mano.y,mano.z]
  for(let i=0;i<=N;i++){const a=linea[Math.max(0,i-1)],b=linea[Math.min(N,i+1)],dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1,rx=-dz/l,rz=dx/l;for(let j=0;j<K;j++){const t=j/K*PI*2,c=Math.cos(t),s=Math.sin(t),q=(i*K+j)*3;Q[q]=rx*c;Q[q+1]=s;Q[q+2]=rz*c;P[q]=linea[i][0]+rx*c*.038;P[q+1]=linea[i][1]+s*.038;P[q+2]=linea[i][2]+rz*c*.038}}
  g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true
 }}
}
const GENTE={ambulanza:['medical_male_01','medical_female_01'],pompieri:['construction_male_01','construction_male_03'],carro:['construction_male_01']}
/** restituisce la funzione da chiamare a ogni immagine */
export function soccorsi3d(padre,{seat,fx}){
 const mezzi={},gente={},gocce=90,M4=new T.Matrix4(),V=new T.Vector3(),S=new T.Vector3(),Q=new T.Quaternion(),SU=new T.Vector3(0,1,0),mano=new T.Vector3();let acqua=null,tubo=null,vapore=0
 return (sim,time,dt)=>{
  for(const u of sim?.soccorsi||[]){
   let o=mezzi[u.tipo]
   if(!u.active){if(o){o.root.visible=false;if(o.pezzi.fuori)o.pezzi.fuori.visible=false}for(const p of gente[u.tipo]||[])p.root.visible=false;if(u.tipo==='pompieri'&&tubo)tubo.o.visible=acqua.visible=false;continue}
   if(!o){o=mezzi[u.tipo]=mezzo(u.tipo);o.root.name='Soccorsi '+u.tipo;padre.add(o.root);if(o.pezzi.fuori)padre.add(o.pezzi.fuori);gente[u.tipo]=GENTE[u.tipo].map(k=>{const h=human(u.tipo==='pompieri'?0x24272d:null,1,k);padre.add(h.root);return h})}
   o.root.visible=true;seat(o.root,u.x,u.z,u.a)
   const giro=(u.v||0)*(dt||0)/o.R;for(const w of o.ruote){w.o.rotation.x+=giro;if(w.sterza)w.p.rotation.y+=((u.v>.3?-(u.turn||0)*.42:0)-w.p.rotation.y)*Math.min(1,dt*6)}
   const buio=cityGlow.value,k=lampeggio(time,u.tipo==='carro'?'ambulanza':u.tipo),acceso=u.tipo==='carro'?u.fase!=='via'||!!u.caricato:u.fase!=='via'||u.sirena,frena=u.v<(o.era??0)-.04||u.v<.3;o.era=u.v
   const val={sx:acceso?k.sx:0,dx:acceso?k.dx:0,fari:.35+buio*.65,stop:frena?1:buio*.4}
   o.L.sx.emissiveIntensity=val.sx*7;o.L.dx.emissiveIntensity=val.dx*7;o.L.fari.emissiveIntensity=val.fari*2.4;o.L.stop.emissiveIntensity=val.stop*2
   for(const [s,che] of o.stelle){const q=val[che]*(che==='sx'||che==='dx'?.35+buio*.6:buio*.75);s.visible=q>.03;s.material.opacity=q}
   const lampo=Math.max(val.sx,val.dx)*(u.tipo==='carro'?.18+.22*buio:buio*.34);o.chiazza.visible=lampo>.02;o.chiazza.material.opacity=lampo
   const p=o.pezzi
   if(u.tipo==='carro'){
    p.pianale.rotation.x=-(u.rampa||0)*.24
    const showCarico=!!(u.caricato||(u.fase==='opera'&&(u.carica||0)>.35))
    p.carico.visible=showCarico
    if(showCarico){const f=u.caricato?1:Math.min(1,Math.max(0,((u.carica||0)-.35)/.65));p.carico.position.z=-2.8+3.65*f}
   }else if(u.tipo==='ambulanza'){
    const a=(u.fase==='opera'?u.porte||0:0)*1.85;p.portaSx.rotation.y=a;p.portaDx.rotation.y=-a
    const b=u.fase==='opera'?u.barella:null,fuori=b&&b.fuori>.001;p.dentro.visible=!fuori;p.fuori.visible=!!fuori
    if(fuori){const x=u.x-Math.sin(u.a)*1.29,z=u.z+Math.cos(u.a)*1.29,X=x+(b.x-x)*b.fuori,Z=z+(b.z-z)*b.fuori,y=ground(b.x,b.z),alto=.61*(1-Math.min(1,Math.max(0,(b.fuori-.55)/.45)))+.32*b.gambe;p.fuori.position.set(X,y,Z);p.fuori.rotation.y=-b.a;p.letto.position.y=alto;p.zampe.scale.y=Math.max(.02,alto+.02);p.zampe.position.y=.03}
   }
   gente[u.tipo].forEach((h,i)=>{
    const g=u.fase==='opera'?u.gente[i]:null;h.root.visible=!!g?.fuori;if(!g?.fuori)return
    const st=h.style;st.gesto=g.posa==='spinge'?{tipo:'spinge',t:0}:g.posa==='cura'?{tipo:'cura',t:(time*.5+i*.4)%1,dur:1}:g.posa==='getto'?{tipo:'lancia',t:0}:g.posa==='leva'?{tipo:'tocca',t:.5+.2*Math.sin(time),dur:1}:null
    h.pose(g.x,g.z,g.a,g.v,0,dt)
   })
   if(u.tipo==='pompieri'){
    if(!tubo){tubo=manichetta();padre.add(tubo.o);acqua=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:0xd8ecf6,roughness:.15,transparent:true,opacity:.5,depthWrite:false}),gocce);acqua.frustumCulled=false;acqua.userData.noAO=true;padre.add(acqua)}
    const A=u.fase==='opera'&&u.gente[0],on=A&&A.fuori&&u.tubo>.02,t=u.bersaglio;tubo.o.visible=!!on;acqua.visible=!!(on&&u.acqua>.05&&t)
    if(on){const sn=Math.sin(A.a),cs=Math.cos(A.a);mano.set(A.x+sn*.5+cs*.08,ground(A.x,A.z)+1.02,A.z-cs*.5+sn*.08);tubo.stendi(u,mano)}
    if(acqua.visible){
     const da=[mano.x,mano.y+.02,mano.z],a=[t.x+Math.sin(time*1.7)*.7,ground(t.x,t.z)+.75,t.z+Math.cos(time*1.3)*.6]
     for(let i=0;i<gocce;i++){const g=getto(i,gocce,time,da,a,.62),h=getto(i,gocce,time+.02,da,a,.62);V.set(h.x-g.x,h.y-g.y,h.z-g.z);if(h.q<g.q)V.set(0,1,0);Q.setFromUnitVectors(SU,V.normalize());const w=g.k*.42*u.acqua;S.set(w,w*4.2,w);M4.compose(V.set(g.x,g.y,g.z),Q,S);acqua.setMatrixAt(i,M4)}
     acqua.instanceMatrix.needsUpdate=true
     if((vapore-=dt)<=0){vapore=.07;fx.puff(Math.random()<.5?'spray':'engine',a[0]+(Math.random()-.5)*1.6,a[1]+.2,a[2]+(Math.random()-.5)*1.6,0,1.2,0,1.1,.55);for(let i=0;i<4;i++)fx.spark(a[0],a[1]+.2,a[2],(Math.random()-.5)*4,1.5+Math.random()*2,(Math.random()-.5)*4,.5,1)}
    }
   }
  }
 }
}
