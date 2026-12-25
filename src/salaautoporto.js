// L'autoporto accanto all'aeroporto e i rimorchi in giro per la città: recinto, container, uffici, torri faro, stalli dipinti, mucchi di ghiaia lasciati per strada.
// Misure e regole in camion.js, forme dei rimorchi in rimorchi3d.js.
import * as T from 'three'
import {AUTOPORTO as AP,RIMORCHI,FERMI_Z,STALLI_Z,mucchi,cassone,containers} from './camion.js'
import {rimorchio3d,escavatore,bancali} from './rimorchi3d.js'
import {banco,materiali,cartello} from './camion3d.js'
import {ground} from './solid.js'
import {cityGlow} from './light.js'
import {QUOTA} from './aeroporto.js'
const PI=Math.PI,std=(color,roughness=.6,metalness=0,o)=>new T.MeshStandardMaterial({color,roughness,metalness,...o}),Y=QUOTA
/** lamiera grecata di un container da 12,2 m: un solo pezzo, usato per tutti */
function container(){
 const B=banco(),v=std(0xffffff,.55,.25),A=materiali(),L=12.19,W=2.44,H=2.59
 const greca=(l,h)=>{const P=[],n=Math.round(l/.28),u=l/n;for(let i=0;i<n;i++){const x=-l/2+i*u;P.push([x,0],[x+u*.32,0],[x+u*.5,-.036],[x+u*.82,-.036])}P.push([l/2,0]);const V=[],I=[];for(const [x,z] of P)V.push(x,0,z,x,h,z);for(let i=0;i<P.length-1;i++){const a=i*2;I.push(a,a+2,a+3,a,a+3,a+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.setIndex(I);const q=g.toNonIndexed();q.computeVertexNormals();return q}
 for(const s of [-1,1])B.add(v,greca(L-.3,H-.3),0,.17,s*(W/2-.02),0,s<0?PI:0);B.add(v,greca(W-.24,H-.3),L/2-.02,.17,0,0,PI/2);B.box(v,-L/2+.03,H/2,0,.05,H-.3,W-.2,0)
 for(const s of [-1,1]){B.box(v,0,.08,s*(W/2-.06),L,.16,.12,.01);B.box(v,0,H-.05,s*(W/2-.05),L,.1,.1,.01);for(const e of [-1,1])B.box(v,e*(L/2-.06),H/2,s*(W/2-.06),.12,H,.12,.01)}
 B.box(v,0,H-.03,0,L-.1,.03,W-.1,0);for(const e of [-1,1])for(const y of [.08,H-.06])B.box(v,e*(L/2-.06),y,0,.12,.14,W,.01)
 for(const z of [-.85,-.3,.3,.85]){B.cil(A.acciaio,-L/2-.025,H/2,z,.018,H-.3,'y',8);B.box(A.acciaio,-L/2-.045,1.05,z+.12,.02,.04,.3,0)}
 return B
}
/** mette in scena l'autoporto e i rimorchi: open prende la neve, dry no. Restituisce il passo di ogni immagine */
export function autoporto(open,dry){
 const A=materiali(),campo=new T.Group(),mobili=new T.Group(),vicini=new T.Group();campo.name='autoporto';mobili.name='rimorchi';open.add(campo);campo.add(vicini);dry.add(mobili)
 const B=banco(),V=banco(),bianca=std(0xe8e8e2,.85,0,{polygonOffset:true,polygonOffsetFactor:-3}),gialla=std(0xe2ae1c,.85,0,{polygonOffset:true,polygonOffsetFactor:-3}),luce=std(0xfff6e0,.3,0,{emissive:0xffe9c0,emissiveIntensity:.05}),finestre=std(0x223038,.12,.3,{emissive:0xffd79a,emissiveIntensity:0}),muro=std(0xdfe2e4,.7),blu=std(0x1c4f86,.5,.1)
 const striscia=(m,x0,x1,z0,z1)=>{const g=new T.PlaneGeometry(x1-x0,z1-z0);g.rotateX(-PI/2);B.add(m,g,(x0+x1)/2,Y+.012,(z0+z1)/2)}
 // stalli: davanti le motrici, dietro i rimorchi; una linea gialla porta dritti sotto ogni ralla
 for(const z of FERMI_Z){for(const d of [-2.6,2.6])striscia(bianca,-566,-554,z+d-.07,z+d+.07);striscia(bianca,-566.1,-565.9,z-2.6,z+2.6)}
 for(const z of STALLI_Z){for(const d of [-2.6,2.6])striscia(bianca,-632,-613,z+d-.07,z+d+.07);striscia(bianca,-632.1,-631.9,z-2.6,z+2.6);for(let x=-611;x<-568;x+=4)striscia(gialla,x,x+2.2,z-.06,z+.06)}
 for(let x=AP.x1+3;x<-386;x+=9)striscia(bianca,x,x+3.4,649.43,649.57);for(const z of [643.5,655.5])striscia(bianca,AP.x1,-386,z-.06,z+.06)
 // recinzione: pali e rete a maglie
 const tratti=[[AP.x0,AP.z0,AP.x0,AP.z1],[AP.x0,AP.z1,AP.x1,AP.z1],[AP.x1,AP.z1,AP.x1,657.5],[AP.x0,AP.z0,AP.x1,AP.z0]],pali=[]
 const rete=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.strokeStyle='#c9ced2';x.lineWidth=4;x.beginPath();x.moveTo(0,0);x.lineTo(64,64);x.moveTo(64,0);x.lineTo(0,64);x.stroke();const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return new T.MeshStandardMaterial({map:t,alphaTest:.32,side:T.DoubleSide,roughness:.5,metalness:.6})})()
 for(const [x0,z0,x1,z1] of tratti){const l=Math.hypot(x1-x0,z1-z0),n=Math.round(l/3),a=Math.atan2(-(z1-z0),x1-x0),g=new T.PlaneGeometry(l,2.2);g.attributes.uv.array.forEach((v,i,q)=>q[i]=v*(i%2?18:l*8));V.add(rete,g,(x0+x1)/2,Y+1.15,(z0+z1)/2,0,a);for(let i=0;i<=n;i++)pali.push([x0+(x1-x0)*i/n,z0+(z1-z0)*i/n]);B.asta(A.acciaio,[x0,Y+2.26,z0],[x1,Y+2.26,z1],.024,6)}
 {const o=new T.InstancedMesh(new T.CylinderGeometry(.032,.032,2.4,8),A.acciaio,pali.length),m=new T.Matrix4();pali.forEach(([x,z],i)=>o.setMatrixAt(i,m.makeTranslation(x,Y+1.2,z)));o.castShadow=true;o.computeBoundingSphere();campo.add(o)}
 // portale d'ingresso con l'insegna sulle due facce
 for(const z of [642.2,657.4]){B.box(blu,AP.x1,Y+3.1,z,.5,6.2,.5,.04);B.box(A.giallo,AP.x1,Y+.6,z,.56,1.2,.56,.02)}B.box(blu,AP.x1,Y+6.1,649.8,.55,1.3,15.7,.05)
 for(const s of [-1,1]){const t=cartello('AUTOPORTO RIVIERA',10,1,{W:1024,H:102,font:'800 100px "Barlow Condensed",Arial'});t.position.set(AP.x1+s*.29,Y+6.1,649.8);t.rotation.y=s*PI/2;campo.add(t)}
 // uffici: due moduli sovrapposti, scala, finestre, condizionatori
 {const [ox,oz]=AP.ufficio;for(const f of [0,1]){B.box(muro,ox,Y+1.5+f*2.85,oz,3,2.75,12,.05);B.box(blu,ox,Y+2.8+f*2.85,oz,3.08,.16,12.08,.02);for(const z of [-4.4,-1.9,1.9,4.4])for(const s of [-1,1]){B.box(A.nero,ox+s*1.505,Y+1.7+f*2.85,oz+z,.03,1.15,1.6,.01);B.box(finestre,ox+s*1.515,Y+1.7+f*2.85,oz+z,.03,1.02,1.47,0)}B.box(blu,ox-1.51,Y+1.15+f*2.85,oz,.05,2.05,.95,.01)}
  B.box(A.alluminio,ox-2.05,Y+2.92,oz+.6,1.1,.06,4,.01);for(let i=0;i<12;i++)B.box(A.alluminio,ox-2.05,Y+.24*(i+1),oz+6.1-i*.3,1,.04,.28,0);for(const x of [-2.58]){B.asta(A.acciaio,[ox+x,Y+1.1,oz+6.2],[ox+x,Y+3.95,oz+2.6],.022);B.asta(A.acciaio,[ox+x,Y+3.95,oz+2.6],[ox+x,Y+3.95,oz-1.4],.022);for(let i=0;i<5;i++)B.asta(A.acciaio,[ox+x,Y+2.95,oz-1.4+i],[ox+x,Y+3.95,oz-1.4+i],.016)}
  for(const z of [-3.2,3.2]){B.box(A.bianco,ox+.3,Y+6.05,oz+z,.9,.62,.9,.05);B.cil(A.nero,ox+.3,Y+6.38,oz+z,.33,.03,'y',24)}
  const t=cartello('UFFICIO SPEDIZIONI',4.6,.5,{W:1000,H:108,colore:'#1c4f86'});t.position.set(ox-1.56,Y+5.55,oz);t.rotation.y=-PI/2;campo.add(t)}
 // distributore di gasolio del piazzale, gomme, bancali, coni
 {const x=-642,z=664;B.box(A.telaio,x,Y+.35,z,2.2,.12,5.4,.02);for(const s of [-1,1])B.box(A.telaio,x,Y+.18,z+s*1.8,2,.36,.3,.02);B.cil(A.bianco,x,Y+1.55,z,1.12,5,'z',36);for(const s of [-1,1])B.add(A.bianco,new T.SphereGeometry(1.12,30,14).scale(1,1,.32),x,Y+1.55,z+s*2.5);B.box(A.rosso,x+1.7,Y+.95,z,.6,1.7,.9,.05);B.box(A.nero,x+2.005,Y+1.3,z,.02,.5,.6,.01);B.tubo(A.nero,[[x+1.7,Y+1.6,z+.46],[x+1.9,Y+.3,z+.75],[x+1.95,Y+.5,z+.95],[x+1.8,Y+1.15,z+.5]],.028,30,8)
  const t=cartello('GASOLIO',2.4,.6,{W:512,H:128,colore:'#b3161b'});t.position.set(x+1.13,Y+1.6,z);t.rotation.y=PI/2;campo.add(t)}
 for(const [x,z,n] of [[-644,752,5],[-642.7,752.4,4],[-643.4,753.7,3]])for(let i=0;i<n;i++)V.add(A.gomma,new T.TorusGeometry(.38,.145,10,26),x,Y+.15+i*.29,z,PI/2)
 for(const [x,z,n] of [[-545,744,6],[-545,746,3],[-543.4,745,8]])for(let i=0;i<n;i++)for(const k of [-.4,0,.4]){V.box(A.legno,x,Y+.07+i*.145,z+k,1.2,.09,.1,0);V.box(A.legno,x+k*1.2,Y+.13+i*.145,z,.14,.022,.8+.2,0)}
 for(const z of [652,656,660])V.add(A.arancio,new T.ConeGeometry(.17,.55,20),-534.5,Y+.3,z+6),V.box(A.arancio,-534.5,Y+.02,z+6,.42,.04,.42,.01)
 // torri faro
 for(const [x,z] of AP.fari){B.cil(A.acciaio,x,Y+6.5,z,.16,13,'y',16,.09);B.cil(A.telaio,x,Y+.3,z,.32,.6,'y',18);B.box(A.telaio,x,Y+13,z,1.9,.12,.4,.02);for(const k of [-.65,0,.65]){const s=z<700?1:-1;B.box(A.telaio,x+k,Y+13.22,z+s*.1,.5,.36,.16,.03,s*.7);B.box(luce,x+k,Y+13.19,z+s*.19,.44,.3,.02,0,s*.7)}}
 // container a pile, ognuno col suo colore
 {const C=container(),L=containers(),g=new T.Group(),q=new T.Matrix4(),c=new T.Color();C.in(g);for(const o of g.children){const I=new T.InstancedMesh(o.geometry,o.material,L.length);L.forEach(([x,z,p,k],i)=>{I.setMatrixAt(i,q.makeTranslation(x,Y+p*2.6,z));if(o.material.color.getHex()===0xffffff)I.setColorAt(i,c.set(k))});I.castShadow=I.receiveShadow=true;I.computeBoundingSphere();campo.add(I)}}
 B.in(campo);V.in(vicini);for(const o of campo.children)if(o.material===bianca||o.material===gialla)o.castShadow=false
 // chiazze di luce sotto le torri: una sola luce vera, la più vicina
 // chiarore dei fari dipinto a terra: una luce vera in più cambierebbe tutti i programmi grafici della scena (secondi di blocco)
 const tondo=new T.CanvasTexture(Object.assign(document.createElement('canvas'),{width:128,height:128}));{const g=tondo.image.getContext('2d'),r=g.createRadialGradient(64,64,2,64,64,64);r.addColorStop(0,'rgba(255,226,176,1)');r.addColorStop(.45,'rgba(255,214,150,.42)');r.addColorStop(1,'rgba(255,200,130,0)');g.fillStyle=r;g.fillRect(0,0,128,128)}
 const chiarore=new T.InstancedMesh(new T.CircleGeometry(19,28).rotateX(-PI/2),new T.MeshBasicMaterial({map:tondo,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}),AP.fari.length);chiarore.userData.noAO=true;chiarore.frustumCulled=false;chiarore.visible=false;campo.add(chiarore);{const m=new T.Matrix4();AP.fari.forEach((f,i)=>chiarore.setMatrixAt(i,m.makeTranslation(f[0],Y+.03,f[1]+(f[1]<700?7:-7))))}
 // ---- rimorchi ----
 const pezzi=new Map(),altri=new Map(),scavo=[],mucchiM=[]
 const prendi=(M,k,tipo)=>{let o=M.get(k);if(!o||o.tipo!==tipo){if(o)mobili.remove(o.root);M.set(k,o=rimorchio3d(tipo));mobili.add(o.root)}return o}
 const appoggia=(o,r)=>{const L=RIMORCHI[r.tipo].L,s=Math.sin(r.a),c=Math.cos(r.a),y=ground(r.x,r.z),b=ground(r.x-s*L,r.z+c*L);o.root.rotation.x=Math.atan2(y-b,L);return y}
 const heap=(()=>{const g=new T.ConeGeometry(1,1,34,9,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i)+.5,z=p.getZ(i),a=Math.atan2(z,x),r=Math.hypot(x,z)*(1+.07*Math.sin(3*a+y*5)+.05*Math.sin(7*a+y*9));p.setXYZ(i,Math.cos(a)*r,Math.pow(y,1.12)*(1+.06*Math.sin(5*a+y*7)),Math.sin(a)*r)}g.computeVertexNormals();return g})()
 let notte=-1
 return (sim,time,dt,eye)=>{
  const c=eye?.position,x=c?.x??sim?.x??1e4,z=c?.z??sim?.z??0,d=Math.hypot(Math.max(AP.x0-x,0,x-AP.x1),Math.max(AP.z0-z,0,z-AP.z1)),n=Math.min(1,Math.max(0,cityGlow.value))
  campo.visible=d<620;vicini.visible=d<90
  if(Math.abs(n-notte)>.004){notte=n;luce.emissiveIntensity=.05+n*4;finestre.emissiveIntensity=n*1.3}
  if(campo.visible){chiarore.visible=n>.02;chiarore.material.opacity=Math.min(.42,n*.42)}
  if(!sim?.rimorchi)return
  const luci={tail:n>.25?1:0,brake:false},guida=!sim.parked&&sim.ride?.camion
  for(const r of sim.rimorchi){
   const vicino=Math.hypot(r.x-x,r.z-z)<360;let o=pezzi.get(r.id);if(!vicino){if(o)o.root.visible=false;continue}
   o=prendi(pezzi,r.id,r.tipo);o.root.visible=true;const mio=guida&&r.agg===sim.ride.look;o.aggiorna(r,cassone(r),{tail:luci.tail,brake:mio&&!!sim.braking},0);o.root.position.y=appoggia(o,r)
   if(r.lascio?.bancali){const m=scavo[1]??=(()=>{const g=bancali();mobili.add(g);return g})();m.visible=true;m.position.set(r.lascio.x,ground(r.lascio.x,r.lascio.z),r.lascio.z);m.rotation.y=-r.lascio.a}
   else if(r.lascio){const m=scavo[0]??=(()=>{const e=escavatore();mobili.add(e.root);e.posa(0,-.02,-.35,.9);return e})();m.root.visible=true;m.root.position.set(r.lascio.x,ground(r.lascio.x,r.lascio.z),r.lascio.z);m.root.rotation.y=-r.lascio.a}
  }
  if(scavo[0]&&!sim.rimorchi.some(r=>r.lascio&&!r.lascio.bancali))scavo[0].root.visible=false;if(scavo[1]&&!sim.rimorchi.some(r=>r.lascio?.bancali))scavo[1].visible=false
  // rimorchi degli amici collegati
  const G=sim.share?.guests,vivi=new Set();if(G)for(const [k,g] of G)if(g.rim&&RIMORCHI[g.rim.tipo]&&Math.hypot(g.rim.x-x,g.rim.z-z)<300){vivi.add(k);const o=prendi(altri,k,g.rim.tipo);o.root.visible=true;const r=g.rim;r.rotola=(r.rotola||0)+(r.v||0)*dt/RIMORCHI[r.tipo].R;o.aggiorna(r,cassone(r),luci,0);o.root.position.y=appoggia(o,r)}
  for(const [k,o] of altri)if(!vivi.has(k))o.root.visible=false
  mucchi.forEach((m,i)=>{const o=mucchiM[i]??=(()=>{const o=new T.Mesh(heap,A.ghiaia);o.receiveShadow=o.castShadow=true;mobili.add(o);return o})(),k=Math.max(.05,m.k);o.visible=m.k>.01;o.position.set(m.x,ground(m.x,m.z)-.03,m.z);o.scale.set(2.5*Math.cbrt(k),1.5*Math.cbrt(k),2.5*Math.cbrt(k))});for(let i=mucchi.length;i<mucchiM.length;i++)mucchiM[i].visible=false
 }
}
