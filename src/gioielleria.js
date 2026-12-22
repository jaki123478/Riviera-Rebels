// Gioielleria degli orologi: boiserie in noce, vetrine a muro illuminate, banchi in vetro, gioielli, soffitto con luce nascosta e faretti.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {WATCHES,portrait} from './orologi.js'
let marmo=null
/** marmo di Carrara: fondo bianco, nuvole grigie e venature */
export function carrara(texture){
 if(marmo)return marmo
 marmo=texture(1024,1024,c=>{c.fillStyle='#e4e2de';c.fillRect(0,0,1024,1024);let s=5;const r=()=>(s=s*16807%2147483647)/2147483647
  for(let i=0;i<70;i++){const x=r()*1024,y=r()*1024,q=60+r()*190,g=c.createRadialGradient(x,y,0,x,y,q),a=r()<.6?'150,152,158':'246,244,240';g.addColorStop(0,'rgba('+a+',.16)');g.addColorStop(1,'rgba('+a+',0)');c.fillStyle=g;c.fillRect(0,0,1024,1024)}
  for(let i=0;i<34;i++){let x=r()*1024,y=r()*1024,a=.6+r()*.5;c.strokeStyle='rgba(112,114,122,'+(.12+r()*.3)+')';c.beginPath();c.moveTo(x,y);for(let k=0;k<26;k++){a+=(r()-.5)*.7;x+=Math.cos(a)*26;y+=Math.sin(a)*26;c.lineTo(x,y)}c.lineWidth=.6+r()*2.6;c.stroke()}
  c.strokeStyle='#8f8c86';c.lineWidth=3;for(const k of [0,512]){c.strokeRect(k,-9,512,1050);c.strokeRect(-9,k,1050,512)}});marmo.wrapS=marmo.wrapT=T.RepeatWrapping;marmo.anisotropy=8;return marmo
}
const WARM=0xffe0b0,F='"Barlow Condensed",Cond,Arial'
let kit=null
function mats(k){
 if(kit)return kit
 const {texture,std}=k,walnut=texture(1024,1024,c=>{c.fillStyle='#4a2c1c';c.fillRect(0,0,1024,1024);let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<620;i++){const x=r()*1024,w=1+r()*7,d=r();c.globalAlpha=.1+.2*r();c.strokeStyle=d<.6?'#1f100a':'#7d4e33';c.lineWidth=w;c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+r()*34-17,340,x+r()*34-17,680,x+r()*20-10,1024);c.stroke()}c.globalAlpha=1})
 walnut.wrapS=walnut.wrapT=T.RepeatWrapping;walnut.anisotropy=8
 return kit={walnut,wood:(u,v)=>{const m=walnut.clone();m.repeat.set(u,v);m.needsUpdate=true;return new T.MeshStandardMaterial({map:m,roughness:.36,metalness:.04,color:0x9c8c80})},
  brass:new T.MeshStandardMaterial({color:0xb08a4c,metalness:1,roughness:.3}),bronze:new T.MeshStandardMaterial({color:0x6f5632,metalness:.95,roughness:.38}),black:new T.MeshStandardMaterial({color:0x111214,roughness:.45,metalness:.5}),
  velvet:new T.MeshStandardMaterial({color:0x9c8f7c,roughness:.95,emissive:0xd8b888,emissiveIntensity:.07}),back:(()=>{const m=texture(64,256,c=>{for(let r=0;r<3;r++){const g=c.createLinearGradient(0,r*85.3,0,(r+1)*85.3);g.addColorStop(0,'#fff0cf');g.addColorStop(.12,'#e8c890');g.addColorStop(.5,'#b08c5c');g.addColorStop(1,'#7c5f3e');c.fillStyle=g;c.fillRect(0,r*85.3,64,86)}});return new T.MeshStandardMaterial({map:m,color:0x8c8071,roughness:.9,emissive:0xffffff,emissiveMap:m,emissiveIntensity:.34})})(),
  strip:new T.MeshBasicMaterial({color:new T.Color(1.12,.96,.7)}),pane:new T.MeshPhysicalMaterial({color:0xdff2ec,roughness:.03,transparent:true,opacity:.07,depthWrite:false,side:T.DoubleSide}),edge:new T.MeshStandardMaterial({color:0x4fae98,roughness:.15,transparent:true,opacity:.62}),
  gold:new T.MeshStandardMaterial({color:0xe6b450,metalness:1,roughness:.18}),silver:new T.MeshStandardMaterial({color:0xe2e6ea,metalness:1,roughness:.12}),gem:new T.MeshPhysicalMaterial({color:0xffffff,roughness:.02,metalness:0,ior:2.3,envMapIntensity:3,emissive:0xbfd8ff,emissiveIntensity:.25}),ruby:new T.MeshPhysicalMaterial({color:0xb0122a,roughness:.04,envMapIntensity:2.4,emissive:0x5a0010,emissiveIntensity:.4}),emerald:new T.MeshPhysicalMaterial({color:0x0b7a48,roughness:.04,envMapIntensity:2.4,emissive:0x003a20,emissiveIntensity:.4})}
}
/** busto per collane: profilo di collo e spalle */
function bust(){const g=new T.LatheGeometry([[.001,.0],[.085,.0],[.09,.02],[.075,.06],[.05,.1],[.036,.13],[.034,.17],[.038,.178],[.001,.18]].map(p=>new T.Vector2(...p)),36);g.scale(1,1,.62);return g}
const necklace=(r,drop)=>new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:28},(_,i)=>{const t=i/28*Math.PI*2,k=Math.max(0,Math.cos(t));return new T.Vector3(Math.sin(t)*r,-.055*k-(k>.9?drop*(k-.9)*10:0)+.012*(1-k),Math.cos(t)*r*.72)}),true),56,.0021,6,true)
/** gioielli: i pezzi si raccolgono in poche mesh, una per materiale */
function trove(K){const L={};return {add(mat,g,m){(L[mat]??=[]).push((g.index?g.toNonIndexed():g.clone()).applyMatrix4(m))},done(){const q=new T.Group();for(const k in L){for(const g of L[k])for(const n of Object.keys(g.attributes))if(n!=='position'&&n!=='normal')g.deleteAttribute(n);q.add(new T.Mesh(mergeGeometries(L[k]),K[k]))}return q}}}
const mtx=(x,y,z,s=1,rx=0,ry=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,0,'YXZ')),new T.Vector3(s,s,s))
/** insegna luminosa della marca, lettere in rilievo dorate */
function brandSign(texture,name,w){const m=texture(1024,256,c=>{c.clearRect(0,0,1024,256);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff3d8';let s=170;do{c.font='600 '+s+'px Georgia,serif';s-=6}while(c.measureText(name.toUpperCase()).width>960);c.shadowColor='#ffb85c';c.shadowBlur=14;c.fillText(name.toUpperCase(),512,134);c.shadowBlur=0;c.fillText(name.toUpperCase(),512,134)});return new T.Mesh(new T.PlaneGeometry(w,w/4),new T.MeshBasicMaterial({map:m,transparent:true,color:new T.Color(1.3,1.16,.9),depthWrite:false}))}
/** manifesto: due orologi su stoffa scura, come nelle pubblicità */
function advert(texture,ids,w,h){
 const W=1024,H=Math.round(1024*h/w),m=texture(W,H,c=>{const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#2a1d2c');g.addColorStop(.5,'#0f0c14');g.addColorStop(1,'#1c1420');c.fillStyle=g;c.fillRect(0,0,W,H);for(let i=0;i<9;i++){const q=c.createLinearGradient(i*150-200,0,i*150+60,H);q.addColorStop(0,'#fff0');q.addColorStop(.5,'#d9b8c814');q.addColorStop(1,'#fff0');c.fillStyle=q;c.beginPath();c.moveTo(i*150-260,0);c.bezierCurveTo(i*150+90,H*.35,i*150-160,H*.6,i*150+180,H);c.lineTo(i*150+320,H);c.bezierCurveTo(i*150-20,H*.6,i*150+200,H*.35,i*150-120,0);c.fill()}
  if(ids.length>1){c.save();c.translate(W*.67,H*.52);c.rotate(.1);portrait(c,0,0,W*.2,WATCHES[ids[1]]);c.restore();c.save();c.translate(W*.32,H*.49);c.rotate(-.1);portrait(c,0,0,W*.225,WATCHES[ids[0]]);c.restore()}else{c.save();c.translate(W*.5,H*.52);c.rotate(-.12);portrait(c,0,0,W*.3,WATCHES[ids[0]]);c.restore()}
  c.fillStyle='#f3e4c4';c.textAlign='center';c.font='600 66px Georgia,serif';c.fillText(WATCHES[ids[0]].b.toUpperCase(),W/2,H*.075);const v=c.createLinearGradient(0,H*.75,0,H);v.addColorStop(0,'#0000');v.addColorStop(1,'#000c');c.fillStyle=v;c.fillRect(0,H*.75,W,H*.25)});m.anisotropy=8
 return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:m,emissive:0xffffff,emissiveMap:m,emissiveIntensity:.3,color:0x9a9a9a,roughness:.55}))
}
/** i.muro = parete attrezzata lunga; i.banco = banco di vetro; i.soffitto = controsoffitto. Vero se l'ha fatto lui */
export function jewel(i,k){
 if(!i.muro&&!i.banco&&!i.soffitto&&!i.vaso&&!i.fascia&&!i.tablet)return false
 const {put,box,side,texture,H,photo}=k,K=mats(k),f=i.f||'P',grp=new T.Group(),B=(w,h,d,m,x,y,z,r=.01)=>{const o=box(w,h,d,m,r);o.position.set(x,y,z);o.castShadow=false;grp.add(o);return o},P=(w,h,m,x,y,z)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),m);o.position.set(x,y,z);grp.add(o);return o}
 put(grp,i.d,i.w,0,f)
 if(i.tablet){B(.3,.02,.2,K.black,0,1.2,0);B(.02,.16,.02,K.black,0,1.28,0);const o=B(.32,.22,.012,K.black,0,1.38,.01,.01);o.rotation.x=-.35;const m=texture(320,220,c=>{c.fillStyle='#10202a';c.fillRect(0,0,320,220);c.fillStyle='#ffd99a';c.font='600 34px Georgia,serif';c.textAlign='center';c.fillText('AURELIA',160,54);c.fillStyle='#d6e4ea';c.font='500 20px '+F;c.fillText('Totale',160,110);c.font='700 44px '+F;c.fillText('CR',160,160)}),s=P(.3,.2,new T.MeshBasicMaterial({map:m}),0,1.38,-.001);s.position.set(0,1.378,-.004);s.rotation.set(.35,Math.PI,0);return true}
 if(i.fascia){const [w,d]=i.fascia,m=new T.MeshStandardMaterial({map:carrara(texture).clone(),color:0xa9a7a3,roughness:.13});m.map.repeat.set(w/1.8,d/1.8);m.map.needsUpdate=true;const o=new T.Mesh(new T.PlaneGeometry(w,d),m);o.rotation.x=-Math.PI/2;o.position.y=.006;grp.rotation.y=Math.PI/2;grp.rotation.y=0;o.rotation.z=Math.PI/2;o.receiveShadow=true;grp.add(o);for(const s of [-1,1])B(d,.012,.03,K.brass,0,.004,s*w/2,.002);return true}
 if(i.soffitto){ // vasca con luce nascosta lungo il bordo e due binari di faretti
  const [L,W]=i.soffitto,y=H-.1,cream=new T.MeshStandardMaterial({color:0xb5aa98,roughness:.95,emissive:0xffdca8,emissiveIntensity:.1});for(const s of [-1,1]){B(L+1.1,.26,.55,cream,0,y-.13,s*(W/2+.27));B(.55,.26,W,cream,s*(L/2+.27),y-.13,0)}
  for(const s of [-1,1]){const a=P(L,.1,K.strip,0,y-.2,s*(W/2-.012));a.rotation.y=s>0?Math.PI:0;const b=P(W,.1,K.strip,s*(L/2-.012),y-.2,0);b.rotation.y=-s*Math.PI/2}
  const glowMap=texture(512,256,(c,w,h)=>{c.fillStyle='#8f8470';c.fillRect(0,0,w,h);const q=34;for(let n=q;n>0;n--){c.strokeStyle='rgba(255,224,170,'+(.032*(1-n/q)+.004)+')';c.lineWidth=n*3;c.strokeRect(0,0,w,h)}}),top=P(L,W,new T.MeshStandardMaterial({map:glowMap,emissive:0xffffff,emissiveMap:glowMap,emissiveIntensity:.42,color:0x999999,roughness:.95}),0,y,0);top.rotation.x=Math.PI/2
  for(const s of [-1,1]){B(L+2.4,.05,.06,K.black,0,y-.2,s*(W/2+1.05));for(let n=0;n<8;n++){const x=(n+.5)/8*(L+2)-(L+2)/2,o=new T.Mesh(new T.CylinderGeometry(.052,.06,.17,20),K.black);o.position.set(x,y-.33,s*(W/2+1.05));o.rotation.x=-s*.42;const e=new T.Mesh(new T.CircleGeometry(.05,20).rotateX(Math.PI/2),K.strip);e.position.y=-.086;o.add(e);grp.add(o)}}
  return true
 }
 if(i.vaso){B(1.7,.78,.55,K.wood(1,.6),0,.39,0);B(1.75,.05,.6,K.bronze,0,.8,0);const v=new T.Mesh(bust().scale(1.9,1.9,1.9),K.velvet);v.position.set(0,.83,0);grp.add(v);const n=new T.Mesh(necklace(.1,.05),K.gold);n.position.set(0,1.055,.012);grp.add(n);B(1.15,.75,.03,K.black,0,1.22,-.22);return true}
 const L=[],jew=trove(K),J=i.gioielli
 const watchAt=(x,y,z,n,s=1.5,ry=0)=>{L.push([n%18,mtx(x,y+.032*s,z,s,-.42,ry)]);B(.034*s,.012,.04*s,K.velvet,x,y+.004,z-.03*s)}
 // file di gioielli: collane sui busti, vassoi di anelli, orecchini
 const bustAt=(x,y,z,n,s=1)=>{const m=mtx(x,y,z,s);jew.add('velvet',bust(),m);jew.add(n%3?'gold':'silver',necklace(.056,n%2?.025:.01),mtx(x,y+.118*s,z+.004,s));if(n%2)jew.add(n%4===1?'ruby':'emerald',new T.OctahedronGeometry(.008*s,1),mtx(x,y+.037*s,z+.048*s,1))}
 const trayAt=(x,y,z,n)=>{jew.add('velvet',new T.BoxGeometry(.3,.022,.2),mtx(x,y+.011,z,1,.14));for(let a=0;a<12;a++){const X=x-.115+a%4*.077,Z=z-.06+Math.floor(a/4)*.06,Y=y+.03-(Z-z)*.14;jew.add((a+n)%3?'gold':'silver',new T.TorusGeometry(.011,.0022,6,16),mtx(X,Y+.008,Z,1,-.25));jew.add(['gem','ruby','gem','emerald'][(a+n)%4],new T.OctahedronGeometry(.0058,1),mtx(X,Y+.0225,Z,1))}}
 if(i.banco){ // banco: mobile in noce, zoccolo e bordo in ottone, teca di vetro con luce dentro
  const W=i.banco,D=.78,b=.86,t=1.18;B(W,b-.08,D-.06,K.wood(W/1.4,.6),0,b/2,0);B(W+.02,.08,D-.02,K.bronze,0,.04,0);B(W+.04,.07,D+.02,K.brass,0,b,0);B(W-.04,.012,D-.05,K.velvet,0,b+.042,0)
  for(const x of [-W/4,0,W/4])B(.008,b-.2,.004,K.black,x,b/2,(D-.06)/2+.002,.001)
  const h=t-b-.035;for(const s of [-1,1]){P(W,h,K.pane,0,b+.035+h/2,s*D/2);const q=P(D,h,K.pane,s*W/2,b+.035+h/2,0);q.rotation.y=Math.PI/2}const top=P(W,D,K.pane,0,t,0);top.rotation.x=-Math.PI/2
  for(const s of [-1,1]){B(W,.008,.008,K.edge,0,t,s*D/2,.002);B(.008,.008,D,K.edge,s*W/2,t,0,.002);for(const e of [-1,1])B(.008,h,.008,K.edge,s*W/2,b+.035+h/2,e*D/2,.002)}B(W-.1,.014,.018,K.strip,0,t-.016,D/2-.03,.003);B(W-.1,.014,.018,K.strip,0,t-.016,-D/2+.03,.003)
  const y=b+.05;if(J){let n=i.n||0;for(let x=-W/2+.24;x<W/2-.1;x+=.34,n++){bustAt(x,y,-.13,n,.92);trayAt(x,y,.17,n)}}
  else{let n=i.n||0;for(let x=-W/2+.16;x<W/2-.08;x+=.17,n++)for(const [z,u] of [[-.2,.07],[.02,.035],[.22,0]]){if((n+Math.round(z*10))%7===3)continue;if(z<.2)B(.15,u,.16,K.velvet,x,y+u/2,z-.03,.004);watchAt(x,y+u,z,n*3+(z>0?z>.1?2:1:0),1.5,(n%3-1)*.12)}}
 }
 if(i.muro){ // parete: moduli [tipo, marca o orologi]
  const W=i.muro,D=.42,mods=i.mods,mw=W/mods.length;B(W,.92,D,K.wood(W/1.6,.7),0,.46,D/2);B(W,.05,D+.03,K.brass,0,.93,D/2);B(W,.07,D+.01,K.bronze,0,.035,D/2)
  B(W,H-3.02,D-.06,K.wood(W/1.6,.8),0,(H+2.98)/2,D/2-.03);B(W,.09,D+.02,K.brass,0,3,D/2)
  for(let a=0;a<=mods.length;a++){const x=-W/2+a*mw;B(.13,H-.1,D+.05,K.walnutPost??=K.wood(.2,2.4),x,H/2,D/2);for(const s of [-1,1])B(.014,H-.1,D+.06,K.brass,x+s*.065,H/2,D/2)}
  mods.forEach(([t,id],a)=>{const x=-W/2+(a+.5)*mw,w=mw-.2;for(const s of [-.25,.25])B(.006,.8,.004,K.black,x+s*w,.48,D+.002,.001)
   if(t==='foto'){B(w,2.02,.05,K.bronze,x,1.96,D-.05);const o=advert(texture,id,w-.08,1.94);o.position.set(x,1.96,D-.02);grp.add(o)}
   else{P(w,2.04,K.back,x,1.97,.03);B(w,.03,D-.02,K.wood(1,.2),x,2.97,D/2);B(w-.06,.02,.03,K.strip,x,2.94,D-.06,.004)
    const g=P(w,2.02,K.pane,x,1.96,D-.015);g.renderOrder=1
    for(let r=0;r<3;r++){const y=.97+r*.67;if(r)B(w,.028,D-.08,K.velvet,x,y-.014,D/2-.02,.004);B(w-.08,.012,.016,K.strip,x,y+.63,.05,.003)
     if(J){const n=Math.floor(w/.26);for(let q=0;q<n;q++)bustAt(x+(q-(n-1)/2)*.26,y,D/2,q+r*3+a,1.05+(q%2)*.18)}
     else{const n=Math.floor(w/.17);for(let q=0;q<n;q++){if((q+r+a)%6===4)continue;const u=q%3===1?.05:.015;B(.075,u,.09,K.velvet,x+(q-(n-1)/2)*.17,y+u/2,D/2-.01,.003);watchAt(x+(q-(n-1)/2)*.17,y+u,D/2+.03,(id||0)+q+r*5,1.75,(q%3-1)*.1)}}}}
   if(i.brand&&i.brand[a]){const o=brandSign(texture,i.brand[a],Math.min(w,2.1));o.position.set(x,3.5,D-.02);grp.add(o)}})
 }
 grp.updateMatrixWorld(true);for(const [n,m] of L)k.showcase.push([n,m.premultiply(grp.matrixWorld)]);const j=jew.done();grp.updateWorldMatrix(true,false);j.applyMatrix4(grp.matrixWorld);k.near.add(j);return true
}
