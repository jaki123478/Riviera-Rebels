// Rivestimenti degli abitacoli: pelli, tessuti, legni, metalli. Le trame disegnate sono in grigio chiaro e prendono il colore del modello.
import * as T from 'three'
import {texture} from '../geo.js'
import pelle from '../assets/interni/pelle.jpg'
import alcantara from '../assets/interni/alcantara.jpg'
import alluminio from '../assets/interni/alluminio.jpg'
import fibra from '../assets/astra/cruscotto5.jpg'
const maps={}
/** foto ripetuta a specchio, larga size metri; rough = usata come rilievo */
export function map(url,size,rough){const k=url.slice(-40)+size+(rough?'r':'');return maps[k]??=(()=>{const t=new T.TextureLoader().load(url);t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.repeat.setScalar(1/size);t.anisotropy=8;if(!rough)t.colorSpace=T.SRGBColorSpace;return t})()}
const caso=s=>()=>(s=s*16807%2147483647)/2147483647
const trama=(k,size,draw,w=512,h=512,specchio=false)=>maps['t:'+k]??=(()=>{const t=texture(w,h,c=>draw(c,w,h));t.wrapS=t.wrapT=specchio?T.MirroredRepeatWrapping:T.RepeatWrapping;t.repeat.set(1/size,h===w?1/size:w/h/size);t.anisotropy=8;return t})()
// ---- legni: tinta di fondo, venature scure, venature chiare, fittezza, onda
export const LEGNI={noce:['#5a3018',[30,12,4],[160,92,42],260,9],radica:['#6b3a17',[40,16,4],[196,120,52],0,0],zebrano:['#8a6236',[52,30,14],[190,146,92],150,5],frassino:['#2b2b2c',[12,12,13],[96,96,98],340,6],quercia:['#a88a64',[92,68,42],[206,178,138],300,7],mogano:['#5e2413',[34,10,5],[150,66,34],280,6],piano:['#4a4038',[24,20,17],[120,108,96],320,5]}
function legno(q){const [f,s,l,n,o]=LEGNI[q]||LEGNI.noce;return trama('legno'+q,.34,(c,w,h)=>{const r=caso(q.length*97+5);c.fillStyle=f;c.fillRect(0,0,w,h)
 if(q==='radica'){for(let i=0;i<900;i++){const x=r()*w,y=r()*h,R=3+r()*r()*34,k=r();c.strokeStyle=k>.45?`rgba(${s},${.1+r()*.35})`:`rgba(${l},${.08+r()*.3})`;c.lineWidth=.6+r()*2.4;c.beginPath();c.ellipse(x,y,R,R*(.4+r()*.6),r()*3,0,4+r()*2.3);c.stroke()}for(let i=0;i<160;i++){c.fillStyle=`rgba(28,10,3,${.3+r()*.5})`;c.beginPath();c.arc(r()*w,r()*h,.8+r()*2.6,0,7);c.fill()}return}
 for(let i=0;i<n;i++){const y=r()*h,k=r();c.strokeStyle=k>.5?`rgba(${s},${.12+r()*(q==='zebrano'?.6:.34)})`:`rgba(${l},${.06+r()*.24})`;c.lineWidth=.6+r()*(q==='zebrano'?5:3);c.beginPath();for(let x=0;x<=w;x+=16)c.lineTo(x,y+Math.sin(x*.012+i*.3)*o+Math.sin(x*.037+i)*o*.3);c.stroke()}},512,512,true)}
// ---- stoffe e lavorazioni: [grandezza in metri, disegno]
const grigio=(c,w,h,v)=>{c.fillStyle='rgb('+v+','+v+','+v+')';c.fillRect(0,0,w,h)}
export const TRAME={
 rombi:[.24,(c,w,h)=>{grigio(c,w,h,235);const n=4,s=w/n;for(let i=-1;i<=n;i++)for(let j=-1;j<=n*2;j++){const x=i*s+(j%2?s/2:0)+s/2,y=j*s/2,g=c.createRadialGradient(x,y,2,x,y,s*.52);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.7,'rgba(205,205,205,.7)');g.addColorStop(1,'rgba(90,90,90,.9)');c.fillStyle=g;c.beginPath();c.moveTo(x,y-s/2);c.lineTo(x+s/2,y);c.lineTo(x,y+s/2);c.lineTo(x-s/2,y);c.fill()}c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=2;c.setLineDash([7,5]);for(let i=-n;i<=n*2;i++){c.beginPath();c.moveTo(i*s-2,0);c.lineTo(i*s+h-2,h);c.moveTo(i*s+2,h);c.lineTo(i*s+h+2,0);c.stroke()}}],
 costine:[.16,(c,w,h)=>{for(let i=0;i<4;i++){const g=c.createLinearGradient(i*w/4,0,(i+1)*w/4,0);g.addColorStop(0,'#5c5c5c');g.addColorStop(.12,'#c4c4c4');g.addColorStop(.5,'#fff');g.addColorStop(.88,'#c4c4c4');g.addColorStop(1,'#5c5c5c');c.fillStyle=g;c.fillRect(i*w/4,0,w/4+1,h)}}],
 fori:[.06,(c,w,h)=>{grigio(c,w,h,238);c.fillStyle='#2e2e2e';for(let i=0;i<8;i++)for(let j=0;j<8;j++){c.beginPath();c.arc((i+(j%2?.75:.25))*w/8,(j+.5)*h/8,w*.017,0,7);c.fill()}}],
 stoffa:[.05,(c,w,h)=>{const r=caso(77);for(let y=0;y<64;y++)for(let x=0;x<64;x++){const v=150+((x+y)%2?70:0)+r()*34;c.fillStyle='rgb('+[v,v,v].map(Math.round)+')';c.fillRect(x*w/64,y*h/64,w/64+1,h/64+1)}}],
 cesto:[.06,(c,w,h)=>{grigio(c,w,h,150);const s=w/8;for(let i=0;i<8;i++)for(let j=0;j<8;j++){const o=(i+j)%2;c.fillStyle='#e9e9e9';for(let k=0;k<3;k++)o?c.fillRect(i*s+2,j*s+3+k*s/3,s-4,s/3-5):c.fillRect(i*s+3+k*s/3,j*s+2,s/3-5,s-4)}}],
 tartan:[.17,(c,w,h)=>{c.fillStyle='#b9bbbd';c.fillRect(0,0,w,h);const B=[[0,.16,'rgba(16,16,18,.62)'],[.5,.16,'rgba(16,16,18,.62)'],[.2,.06,'rgba(16,16,18,.5)'],[.4,.06,'rgba(16,16,18,.5)'],[.7,.06,'rgba(16,16,18,.5)'],[.9,.06,'rgba(16,16,18,.5)'],[.325,.022,'rgba(196,20,28,.95)'],[.825,.022,'rgba(196,20,28,.95)']];for(const [a,d,k] of B){c.fillStyle=k;c.fillRect(a*w,0,d*w,h);c.fillRect(0,a*h,w,d*h)}c.globalAlpha=.16;c.strokeStyle='#000';for(let i=-h;i<w;i+=5){c.beginPath();c.moveTo(i,0);c.lineTo(i+h,h);c.stroke()}c.globalAlpha=1}],
 scozzese:[.11,(c,w,h)=>{c.fillStyle='#8f1d20';c.fillRect(0,0,w,h);for(const [a,d,k] of [[0,.3,'rgba(20,28,40,.55)'],[.42,.05,'rgba(232,220,190,.7)'],[.6,.14,'rgba(20,28,40,.5)'],[.86,.04,'rgba(232,220,190,.7)']]){c.fillStyle=k;c.fillRect(a*w,0,d*w,h);c.fillRect(0,a*h,w,d*h)}}],
 missoni:[.3,(c,w,h)=>{const K=['#3c3f45','#6e7278','#2c2e33','#8d3b32','#4a5a6b','#2c2e33','#7a7f86','#a8653a'];for(let i=0;i<32;i++){c.strokeStyle=K[i%8];c.lineWidth=h/32+2;c.beginPath();for(let x=0;x<=w;x+=w/16)c.lineTo(x,(i+.5)*h/32+((x/(w/16))%2?9:-9));c.stroke()}}],
 righe:[.07,(c,w,h)=>{grigio(c,w,h,200);for(let i=0;i<16;i++){c.fillStyle=i%2?'#ffffff':'#8c8c8c';c.fillRect(i*w/16,0,w/32,h)}}],
 satinato:[.12,(c,w,h)=>{const r=caso(31);grigio(c,w,h,214);for(let i=0;i<900;i++){const v=150+r()*105;c.fillStyle='rgba('+[v,v,v].map(Math.round)+',.35)';c.fillRect(0,r()*h,w,.6+r()*1.6)}}],
 guilloche:[.05,(c,w,h)=>{grigio(c,w,h,150);const n=4,s=w/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=(i+.5)*s,y=(j+.5)*s;for(let k=0;k<24;k++){c.fillStyle=k%2?'#f4f4f4':'#8b8b8b';c.beginPath();c.moveTo(x,y);c.arc(x,y,s*.72,k*Math.PI/12,(k+1)*Math.PI/12);c.fill()}}}],
 grana:[.05,(c,w,h)=>{const r=caso(9);grigio(c,w,h,205);for(let i=0;i<5200;i++){const v=150+r()*105|0;c.fillStyle='rgba('+v+','+v+','+v+',.5)';c.beginPath();c.arc(r()*w,r()*h,1.5+r()*4,0,7);c.fill()}}]
}
const dis=k=>trama(k,TRAME[k][0],TRAME[k][1])
const std=o=>new T.MeshStandardMaterial({side:T.DoubleSide,...o})
// le trame tolgono luce: il colore della scheda si rialza di altrettanto
const su=(c,k)=>{const q=new T.Color(c??0xffffff).multiplyScalar(k),m=Math.max(q.r,q.g,q.b);return m>1.1?q.multiplyScalar(1.1/m):q}
const FAI={
 pelle:c=>std({color:su(c,2.3),map:map(pelle,.15),bumpMap:map(pelle,.15,1),bumpScale:.55,roughness:.56}),
 vinile:c=>std({color:su(c,1.8),map:dis('grana'),bumpMap:dis('grana'),bumpScale:.35,roughness:.5}),
 plastica:c=>std({color:su(c,1.8),map:dis('grana'),bumpMap:dis('grana'),bumpScale:.25,roughness:.72}),
 liscia:c=>std({color:su(c,1.35),roughness:.42}),
 lucido:c=>std({color:c,roughness:.1,metalness:.15}),
 opaco:c=>std({color:c,roughness:.9}),
 alcantara:c=>std({color:su(c,2.4),map:map(alcantara,.2),bumpMap:map(alcantara,.2,1),bumpScale:.4,roughness:.95}),
 carbonio:c=>std({color:su(c??0x8a8d92,1),map:map(fibra,.13),roughness:.3,metalness:.12,envMapIntensity:.4}),
 forgiato:()=>std({color:0x3a3c40,map:map(alcantara,.05),roughness:.2,metalness:.45}),
 alluminio:c=>std({color:c??0xb4b8bd,map:dis('satinato'),bumpMap:dis('satinato'),bumpScale:.1,metalness:.9,roughness:.34}),
 punzonato:c=>std({color:c??0xb4b8bd,map:dis('guilloche'),bumpMap:dis('guilloche'),bumpScale:.4,metalness:.92,roughness:.3}),
 fuso:c=>std({color:c??0x9a9ea4,map:map(alluminio,.3),bumpMap:map(alluminio,.3,1),bumpScale:.12,metalness:.9,roughness:.32}),
 cromo:c=>std({color:c??0xd8dce0,metalness:1,roughness:.08}),
 satin:c=>std({color:c??0xaeb2b7,metalness:.95,roughness:.3}),
 legno:(c,q='noce')=>std({color:c??0xffffff,map:legno(q),roughness:.17,metalness:.04}),
 poro:(c,q='frassino')=>std({color:c??0xffffff,map:legno(q),bumpMap:legno(q),bumpScale:.4,roughness:.5}),
 vernice:c=>std({color:c,roughness:.24,metalness:.35}),
 stoffa:(c,q='stoffa')=>std({color:su(c,q==='tartan'||q==='scozzese'||q==='missoni'?1.1:1.9),map:dis(q),bumpMap:dis(q),bumpScale:q==='rombi'||q==='costine'?1.6:.6,roughness:q==='rombi'||q==='costine'||q==='fori'?.56:.92}),
 luce:c=>{const m=std({color:0x050505,emissive:new T.Color(c),emissiveIntensity:1.1,roughness:.5});m.userData.luce=1;return m}
}
/** rivestimenti che ci sono sempre, salvo che la scheda dica altro */
export const BASE={sopra:['pelle',0x26272b],sotto:['pelle',0x26272b],inserto:['alluminio'],ins2:['satin'],plast:['plastica',0x1c1d20],liscio:['liscia',0x141518],nero:['lucido',0x08090a],vetro:['lucido',0x030405],buio:['opaco',0x050506],gomma:['opaco',0x111113],
 cromo:['cromo'],satin:['satin'],moq:['alcantara',0x1c1d20],cielo:['alcantara',0x1d1e22],mont:null,filo:['opaco',0x55585f],sedA:['pelle',0x26272b],sedB:['stoffa',0x26272b,'fori'],porta:null,rosso:['lucido',0xb5121b],arancio:['lucido',0xd8601a],bianco:['liscia',0xe8e8e6],giallo:['lucido',0xe8b41a],luce:['luce',0x66b8ff],corona:['pelle',0x17181b],corona2:null,razza:['satin',0x8f9398],mozzo:['pelle',0x1b1c1f],gabbia:['vernice',0x1a1b1e]}
export const EREDI={mont:'cielo',porta:'sotto',corona2:'corona'}
/** S = {nome:[tipo, colore, disegno]}, vernice = colore della carrozzeria. Torna mat(nome) e la lista dei materiali che la sera prendono la luce del quadro */
export function materiali(S={},vernice=0x8a8d92,tavola){
 const M={},notte=[]
 const mat=n=>{if(M[n])return M[n];if(n==='tav'||n==='tavT')return M[n]=tavola.materiale(n==='tavT');if(n==='vern')return M[n]=FAI.vernice(vernice);let d=S[n]??BASE[n];if(!d&&EREDI[n])return M[n]=mat(EREDI[n]);if(!d)d=BASE.plast;const m=M[n]=d[0]==='vern'?FAI.vernice(vernice):FAI[d[0]](d[1]??undefined,d[2]);m.name=n
  if(/^(sopra|sotto|plast|inserto|liscio)$/.test(n)&&!m.metalness){m.emissive.copy(m.color);m.emissiveMap=m.map;m.emissiveIntensity=0;notte.push(m)}return m}
 return {mat,M,notte}
}
/** un solo foglio con tutti i disegni di un abitacolo: tasti, radio, targhette, stemmi */
export function foglio(W=1024,H=1024,D=2000){
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');let x=2,y=2,riga=0,pieno=false;const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const L=[]
 return {
  /** piano largo w e alto h metri col disegno draw(c, larghezza, altezza) in pixel; tondo = disco */
  tela(w,h,draw,{k=1,tondo=false,r=0}={}){let pw=Math.ceil(w*D*k),ph=Math.ceil(h*D*k);const lim=Math.min(1,(W-6)/pw,320/ph);pw=Math.max(8,Math.floor(pw*lim));ph=Math.max(8,Math.floor(ph*lim));if(x+pw+3>W){x=2;y+=riga+3;riga=0}if(y+ph+3>H){if(!pieno)console.warn('foglio pieno');pieno=true;x=2;y=2}
   c.save();c.beginPath();c.rect(x,y,pw,ph);c.clip();c.translate(x,y);c.textAlign='center';c.textBaseline='middle';draw(c,pw,ph);c.restore()
   const g=tondo?new T.CircleGeometry(w/2,40):r?new T.ShapeGeometry(quadro(w,h,r),6):new T.PlaneGeometry(w,h),P=g.attributes.position,U=g.attributes.uv;for(let i=0;i<P.count;i++)U.setXY(i,(x+(P.getX(i)/w+.5)*pw)/W,1-(y+(.5-P.getY(i)/h)*ph)/H);g.userData.uv=true;x+=pw+3;riga=Math.max(riga,ph);t.needsUpdate=true;return g},
  materiale(trasp){const m=std({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.04,roughness:.42,metalness:.05,transparent:trasp,depthWrite:!trasp,alphaTest:trasp?.02:0});if(trasp){m.polygonOffset=true;m.polygonOffsetFactor=-2}L.push(m);return m},
  /** sera: i tasti si illuminano */
  sera(n){for(const m of L)m.emissiveIntensity=.04+n*.5},t}
}
function quadro(w,h,r){const s=new T.Shape(),a=w/2,b=h/2;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);return s}
