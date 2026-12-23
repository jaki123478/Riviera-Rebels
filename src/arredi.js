// Arredi disegnati pezzo per pezzo per le stanze semplici di rooms.js: {pz:'cucina.piastra',d,w,f,y,ing:[largo,fondo,basso]}.
// Ogni stanza li monta quando ci si avvicina, fusi per materiale, così all'avvio non costano nulla.
import * as T from 'three'
import {yard,rb,cy,bx,tex,std,tiled,dice,riflesso,specchi} from './cantiere.js'
import * as cucina from './cucina.js'
import * as nino from './arredonino.js'
import * as gelato from './arredogelato.js'
import * as moda from './arredomoda.js'
import * as tabacchi from './arredotabacchi.js'
import * as questura from './arredoquestura.js'
import {forno,catasta,materiali as fuoco} from './arredobud.js'
/** piastrelle diamantate da cucina, 60 x 60 cm per foglio */
const metro=(base,luce,ombra)=>tex(512,512,(c,W,H)=>{const r=dice(17);c.fillStyle='#a9a498';c.fillRect(0,0,W,H);for(let j=0;j<8;j++)for(let i=-1;i<4;i++){const x=(i+(j%2)*.5)*128+2,y=j*64+2,k=r()*.07;c.fillStyle=base;c.fillRect(x,y,124,60);c.fillStyle='rgba(0,0,0,'+k+')';c.fillRect(x,y,124,60);c.fillStyle=luce;c.fillRect(x,y,124,6);c.fillRect(x,y,6,60);c.fillStyle=ombra;c.fillRect(x,y+54,124,6);c.fillRect(x+118,y,6,60)}},1)
const LIBRI={cucina,nino,gelato,moda,tabacchi,questura,forno:{materiali:fuoco,forno,catasta},sala:{materiali:()=>({...cucina.materiali(),metro:std(0xffffff,.16,0,{map:metro('#efece2','rgba(255,255,255,.75)','rgba(90,84,70,.28)')}),doghe:std(0x7d4c2b,.5)}),
 /** parete rivestita: piastrelle fino ad alta h, bordo rosso e cromo in cima, zoccolo */
 parete(P,M,l,h=1.2){P(M.metro,tiled(l,h,.024,[.6,.6]),0,h/2,.012);P(M.rosso,rb(l,.09,.034,.01),0,h+.045,.017);P(M.cromo,bx(l,.012,.04),0,h+.096,.02);P(M.scuro,bx(l,.1,.036),0,.05,.018)},
 /** fronte del banco: doghe di legno, fascia rossa in alto, zoccolo e bordo cromati */
 fronte(P,M,l){const n=Math.round(l/.1);for(let i=0;i<n;i++)P(M.doghe,rb(l/n-.012,.74,.03,.008),-l/2+(i+.5)*l/n,.52,.015);P(M.nero,bx(l,.9,.01),0,.5,.004);P(M.rosso,rb(l,.13,.045,.012),0,.965,.022);for(const y of [.895,1.036])P(M.cromo,bx(l,.012,.05),0,y,.026);P(M.cromo,rb(l,.1,.04,.01),0,.09,.02)},
 /** tavolo da fast food: piano chiaro col bordo cromato, gamba centrale e due tovagliette */
 tavolo(P,M){P(M.panna,rb(1.3,.03,.78,.012),0,.748,0);P(M.cromo,rb(1.324,.024,.804,.011),0,.735,0);P(M.cromo,cy(.045,.045,.66,20),0,.39,0);P(M.scuro,cy(.09,.05,.06,20),0,.7,0);P(M.ferro,rb(.72,.035,.5,.016),0,.0325,0);P(M.cromo,cy(.06,.09,.05,20),0,.07,0)
  P(M.scuro,rb(.13,.12,.08,.012),-.5,.822,0);P(M.carta,bx(.105,.1,.05),-.5,.838,0);for(const [x,m] of [[-.4,M.rosso],[-.34,M.formaggio]]){P(m,cy(.021,.024,.13,14),x,.828,.05);P(m,cy(.004,.018,.045,12),x,.914,.05)}}}}
const pronti={}
/** i materiali di un libro, creati una volta sola; al chiuso i bianchi vanno abbassati come per il resto della stanza */
const materia=n=>pronti[n]??=(()=>{const M=LIBRI[n].materiali();for(const m of new Set(Object.values(M).flat()))if(m?.isMaterial&&!m.metalness&&!(m.emissiveIntensity>1&&m.emissive?.getHex()))m.color.multiplyScalar(.6);return M})()
/** gruppo con tutti i pezzi L=[{i,x,z,a}] di una stanza; y0 = quota del pavimento */
export function monta(L,y0){
 const B=yard(),g=new T.Group(),lastre=[]
 for(const {i,x,z,a} of L){
  const [n,k]=i.pz.split('.'),s=Math.sin(a),c=Math.cos(a),k0=i.k||1,P=(m,o,u=0,v=0,w=0,ry=0,rx=0,rz=0)=>{if(i.riflette&&m===M.specchio){o.computeBoundingBox();const q=o.boundingBox.max,t=new T.Mesh(new T.PlaneGeometry(q.x*2,q.y*2));w+=q.z+.002;t.position.set(x+u*c+w*s,y0+(i.y||0)+v,z-u*s+w*c);t.rotation.set(rx,ry+a,rz,'YXZ');lastre.push(t);return}if(k0!==1){o=o.clone().scale(k0,k0,k0);u*=k0;v*=k0;w*=k0}B.put('sala',m,o,x+u*c+w*s,y0+(i.y||0)+v,z-u*s+w*c,ry+a,rx,rz)},M=materia(n),r=LIBRI[n][k](P,M,...i.cosa||[])
  if(r&&typeof r==='object'&&!r.isObject3D)for(const q of Object.values(r))for(const v of [].concat(q))for(const e of v?.pieces||[])P(...e)
 }
 for(const [,o] of B.close(true)){o.name='arredo';g.add(o)}
 // le lastre sullo stesso piano fanno un solo specchio vero (lo disegna render.js)
 if(lastre.length){const S=riflesso();for(const t of lastre){t.material=S.m;t.name='lastra';S.mesh.push(t)}specchi.push(S);g.userData.lastre=lastre}
 return g
}
