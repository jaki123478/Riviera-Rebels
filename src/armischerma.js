// Attrezzi della scherma: fioretto, spada e sciabola con la lama che si piega (lamaflessa di Qwen), maschera, apparecchio segnapunti e rullo del cavo.
import * as T from 'three'
import {lamaflessa} from './movimenti/lamaflessa.js'
const H=Math.PI/2,S=(c,r,m,o)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o})
let M=null
export const metalli=()=>M??={lama:S(0x6f7880,.34,.55),coccia:S(0x9ea6ad,.28,.7,{side:T.DoubleSide}),pomo:S(0xaab0b4,.3,.85),blu:S(0x1f4f96,.7,.05),rosso:S(0xa3262a,.7,.05),nero:S(0x17191c,.6,.1),punta:S(0xb9322c,.5,.1),rete:S(0x1b1e21,.42,.55),bavaglio:S(0xf0efe9,.85,0,{side:T.DoubleSide}),bordo:S(0xdedcd4,.7,.05),grigio:S(0x5b6268,.5,.4)}
export const LAMA=.9,PEZZI=14
const giro=P=>new T.LatheGeometry(P.map(([y,r])=>new T.Vector2(r,y)),28)
/** arma impugnata all'origine, lama verso +y; piega(c): 0 diritta, .35 molto premuta */
export function arma(tipo=0){
 const m=metalli(),g=new T.Group(),add=(q,k,x=0,y=0,z=0)=>{const u=new T.Mesh(q,k);u.position.set(x,y,z);u.castShadow=true;g.add(u);return u}
 add(new T.CylinderGeometry(.0105,.0125,.13,10),[m.blu,m.rosso,m.nero][tipo],0,-.02,0);add(new T.SphereGeometry(.0145,12,10),m.pomo,0,-.095,0)
 if(tipo===2){const q=new T.SphereGeometry(.062,24,12,0,Math.PI*2,0,1.25);q.scale(1,.55,1.05);add(q,m.coccia,.012,.022,0);const c=new T.CatmullRomCurve3([[.062,.035,0],[.074,-.02,0],[.052,-.085,0],[.004,-.1,0]].map(p=>new T.Vector3(...p)));add(new T.TubeGeometry(c,14,.0065,8),m.coccia)}
 else add(giro(tipo?[[.006,.066],[.02,.0665],[.036,.058],[.05,.04],[.058,.012],[.058,.004]]:[[.034,.0575],[.043,.053],[.05,.036],[.053,.012],[.053,.004]]),m.coccia)
 const y0=.055,q=new T.CylinderGeometry(tipo===2?.0016:.0021,tipo===2?.0052:.0046,LAMA,6,PEZZI,false);if(tipo===2)q.scale(.6,1,1.5);const P=q.attributes.position,base=P.array.slice(),lama=add(q,m.lama);lama.frustumCulled=false;const punta=add(new T.CylinderGeometry(.0038,.0038,.016,8),m.punta,0,y0+LAMA,0);let era=-1
 const piega=c=>{c=Math.max(0,Math.min(.35,c));if(Math.abs(c-era)<.002)return;era=c;const L=lamaflessa(LAMA,c,PEZZI);for(let i=0;i<P.count;i++){const s=(base[i*3+1]+LAMA/2)/LAMA*PEZZI,j=Math.max(0,Math.min(PEZZI,Math.round(s))),a=L[Math.max(0,j-1)],b=L[Math.min(PEZZI,j+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,tx=(b[0]-a[0])/l,ty=(b[1]-a[1])/l,o=base[i*3];P.setXYZ(i,L[j][1]+o*tx,y0+L[j][0]-o*ty,base[i*3+2])}P.needsUpdate=true;q.computeVertexNormals();const e=L[PEZZI];punta.position.set(e[1],y0+e[0],0)}
 piega(0);return {g,piega}
}
/** maschera: rete scura davanti, calotta, bavaglio bianco; stessa posizione di un casco (il volto guarda −z) */
export function maschera(){
 const m=metalli(),g=new T.Group(),add=(q,k,s=true)=>{const u=new T.Mesh(q,k);u.castShadow=s;g.add(u);return u}
 const uovo=(da,a,r=1)=>{const q=new T.SphereGeometry(1,26,18,da,a-da,.12,2.45),p=q.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=Math.max(0,-z);p.setXYZ(i,x*.117*r,y*.156*r-.005,z*(.122+.03*f)*r+.012)}q.computeVertexNormals();return q}
 // sfera di three: phi 0 guarda −x, cresce verso +z; il davanti (−z) sta fra π e 2π
 add(uovo(Math.PI*.97,Math.PI*2.03),m.rete);add(uovo(-.05,Math.PI*1.02,1.015),m.bavaglio);
 {const q=new T.CylinderGeometry(.092,.118,.15,24,1,true,Math.PI*.52,Math.PI*.96),p=q.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)<0)p.setZ(i,p.getZ(i)*1.12);q.translate(0,-.17,.0);q.computeVertexNormals();add(q,m.bavaglio)}
 {const q=new T.TorusGeometry(.105,.012,8,26,Math.PI*1.1);q.rotateX(H);q.rotateY(-.16);q.translate(0,-.108,-.012);add(q,m.bordo)}
 return g
}
/** centralina: colonnina, cassa con lo schermo sulle due facce, lampade rossa e verde (e due bianche) che si accendono */
export function segnapunti(k=1){
 const m=metalli(),g=new T.Group(),c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const add=(q,mm,X,Y,Z,ry=0)=>{const u=new T.Mesh(q,mm);u.position.set(X,Y,Z);u.rotation.y=ry;u.castShadow=true;g.add(u);return u}
 const h=k>.9?1.02:.82;add(new T.BoxGeometry(.52*k,.05,.36*k),m.nero,0,.025,0);add(new T.BoxGeometry(.09,h,.09),m.grigio,0,h/2,0);add(new T.BoxGeometry(.62*k,.32*k,.12),m.nero,0,h+.16*k,0)
 const sc=new T.MeshStandardMaterial({color:0,emissive:0xffffff,emissiveMap:t,emissiveIntensity:1.15,roughness:.5});for(const s of [0,1])add(new T.PlaneGeometry(.57*k,.27*k),sc,0,h+.16*k,(s?-1:1)*.0615,s*Math.PI)
 const luce=col=>new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.08,roughness:.35,transparent:true,opacity:.92}),r=luce(0xff2a22),v=luce(0x22e05a);for(const [s,mm] of [[-1,r],[1,v]]){add(new T.CylinderGeometry(.042*k,.042*k,.26*k,16),mm,s*.24*k,h+.45*k,0);add(new T.CylinderGeometry(.05*k,.05*k,.035,16),m.bordo,s*.24*k,h+.335*k,0);add(new T.CylinderGeometry(.045*k,.045*k,.02,16),m.bordo,s*.24*k,h+.585*k,0)}
 let era='';return {g,mostra(a,b,tempo,titolo=''){const q=[a,b,tempo,titolo].join('|');if(q===era)return;era=q;x.fillStyle='#050607';x.fillRect(0,0,256,128);x.textBaseline='middle';x.textAlign='center';x.font='700 24px Arial';x.fillStyle='#cfd6da';x.fillText(titolo||'SALA D’ARMI',128,16,240);x.font='700 66px Consolas,monospace';x.fillStyle='#ff4a3c';x.fillText(String(a),52,72);x.fillStyle='#3cff78';x.fillText(String(b),204,72);x.font='700 34px Consolas,monospace';x.fillStyle='#ffd34d';x.fillText(tempo,128,72);t.needsUpdate=true},
  luci(a,b){r.emissiveIntensity=a?3.4:.08;v.emissiveIntensity=b?3.4:.08},texture:t}
}
/** rullo del cavo, appoggiato a terra */
export function rullo(){const m=metalli(),g=new T.Group(),add=(q,k,x,y,z)=>{const u=new T.Mesh(q,k);u.position.set(x,y,z);g.add(u)};add(new T.BoxGeometry(.3,.03,.34),m.nero,0,.015,0);for(const s of [-1,1]){add(new T.CylinderGeometry(.15,.15,.018,24).rotateX(H),m.grigio,0,.19,s*.09);add(new T.BoxGeometry(.05,.2,.02),m.nero,0,.1,s*.125)}add(new T.CylinderGeometry(.095,.095,.16,20).rotateX(H),m.nero,0,.19,0);add(new T.CylinderGeometry(.02,.02,.3,10).rotateX(H),m.pomo,0,.19,0);return g}
