// Orologi: catalogo, quadranti disegnati, modello 3D (cassa, lunetta, corona, bracciale) e ritratto per le schede e i manifesti.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const F='"Barlow Condensed",Cond,Arial',S=0xc9cdd1,G=0xe0b14a,R=0xd99a78,B=0x1b1c1f,TI=0x8d9196
// b marca, n modello, p prezzo in crediti; s forma, c cassa, z lunetta, d quadrante, i indici, k tipo di indici, sub contatori, band [m acciaio | l pelle | r gomma, colore]
export const WATCHES=[
 {b:'Bulova',n:'Lunar Pilot',p:900,s:'round',c:S,z:B,d:'#101114',i:'#f2f2ec',k:'bar',sub:3,band:['m',S]},
 {b:'Bulova',n:'Marine Star',p:750,s:'round',c:S,z:0x1b3f7a,d:'#12356e',i:'#f4f6f8',k:'bar',sub:3,band:['l',0x14284a]},
 {b:'Casio',n:'G-Shock',p:180,s:'oct',c:B,z:0x26282c,d:'#0c0f0c',i:'#c9d6b0',k:'digit',sub:0,band:['r',0x17181a]},
 {b:'Swatch',n:'Big Bold',p:140,s:'round',c:0xd6382c,z:0xd6382c,d:'#f6f4ee',i:'#14161a',k:'arab',sub:0,band:['r',0xd6382c]},
 {b:'Seiko',n:'Prospex',p:520,s:'round',c:S,z:0x12402c,d:'#0f2c20',i:'#f0f3ea',k:'dot',sub:0,band:['m',S]},
 {b:'Tissot',n:'PRX',p:640,s:'cushion',c:S,z:S,d:'#15366b',i:'#eef2f6',k:'bar',sub:0,band:['m',S]},
 {b:'TAG Heuer',n:'Monaco',p:6800,s:'square',c:S,z:S,d:'#133a78',i:'#f3f3f0',k:'bar',sub:2,band:['l',0x101114]},
 {b:'Tudor',n:'Black Bay',p:4100,s:'round',c:S,z:0x6b1420,d:'#0d0d0f',i:'#f3e7c4',k:'dot',sub:0,band:['l',0x4a2c1c]},
 {b:'Panerai',n:'Luminor',p:8900,s:'cushion',c:S,z:S,d:'#0e0f10',i:'#e7d9a4',k:'arab',sub:0,band:['l',0x6b4124]},
 {b:'Breitling',n:'Navitimer',p:9200,s:'round',c:S,z:S,d:'#0c0d10',i:'#f2f2ee',k:'bar',sub:3,ring:1,band:['l',0x1a1310]},
 {b:'Omega',n:'Speedmaster',p:7400,s:'round',c:S,z:B,d:'#0b0c0e',i:'#f4f4ee',k:'bar',sub:3,band:['m',S]},
 {b:'Omega',n:'Seamaster',p:6200,s:'round',c:S,z:0x163c78,d:'#123768',i:'#f6f8fa',k:'dot',sub:0,band:['m',S]},
 {b:'Cartier',n:'Santos',p:8300,s:'square',c:S,z:G,d:'#f3efe4',i:'#16161a',k:'roman',sub:0,band:['m',S,G]},
 {b:'Hublot',n:'Big Bang',p:17500,s:'round',c:R,z:B,d:'#111214',i:'#e6b796',k:'bar',sub:3,band:['r',0x141416]},
 {b:'Rolex',n:'Submariner',p:12800,s:'round',c:S,z:0x101214,d:'#0a0b0c',i:'#f7f7f2',k:'dot',sub:0,band:['m',S]},
 {b:'Rolex',n:'Daytona',p:34000,s:'round',c:G,z:G,d:'#f1ead9',i:'#1a1712',k:'bar',sub:3,band:['m',G]},
 {b:'Audemars Piguet',n:'Royal Oak',p:46000,s:'oct',c:S,z:S,d:'#1b355e',i:'#f3f5f7',k:'bar',sub:0,band:['m',S]},
 {b:'Patek Philippe',n:'Nautilus',p:68000,s:'cushion',c:R,z:R,d:'#4a2e22',i:'#f3d7bf',k:'bar',sub:0,band:['m',R]}
]
// al quarzo: la lancetta dei secondi scatta una volta al secondo; gli automatici battono otto volte
for(const i of [0,1,2,3,5])WATCHES[i].q=1
/** l'ora mostrata: ore e minuti del gioco, secondi veri */
export const tempo={h:10.153,s:8}
/** cronografo: si avvia, si ferma e si azzera dalla scheda dell'orologio o dal telefono */
export const crono={on:false,t:0,flip(){this.on=!this.on},zero(){this.t=0}}
/** ha un cronografo da far partire */
export const hasCrono=w=>!!w.sub||w.k==='digit'
// giri delle lancette: 1 ore, 2 minuti, 3 secondi automatici, 4 secondi al quarzo, 5 cronografo, 6 contatore 30 minuti, 7 contatore 12 ore
const turns={value:new Float32Array(8)},TURN=6.283185
/** lancette di un modello [giro, x, y, lunghezza, mezza larghezza, colore] in raggi del quadrante (y in su) */
const HANDS=w=>{
 const H=w.d>'#d'&&w.k!=='bar'?0x1c3c78:w.c===G||w.c===R?0xe9c27e:0xeef1f3,sec=w.q?4:3,out=[[1,0,0,.5,.042,H],[2,0,0,.76,.032,H]]
 if(!w.sub)return [...out,[sec,0,0,.84,.01,w.k==='dot'?0xe8b23a:0xd8432c]]
 const s=w.d>'#d'?0xe9e2cf:0xf1f1ec,P=w.sub===3?[[-.4,0],[.4,0],[0,-.4]]:[[-.38,-.04],[.38,-.04]]
 return [...P.map(([x,y],n)=>[[sec,6,7][n],x,y,.165,.014,s]),...out,[5,0,0,.86,.01,0xd8432c]]
}
const digits=(w=tempo)=>{const t=n=>String(Math.floor(n)).padStart(2,'0');return crono.on||crono.t?[t(crono.t/60%60)+':'+t(crono.t%60),t(crono.t*100%100),'CRONO']:[t(w.h%24)+':'+t(w.h%1*60),t(w.s),['DOM','LUN','MAR','MER','GIO','VEN','SAB'][new Date().getDay()]+' '+new Date().getDate()]}
let clock=0,shown=''
/** fa camminare tutti gli orologi: h = ora del gioco */
export function run(h){
 const now=performance.now()/1000,dt=clock?Math.min(1,now-clock):0;clock=now;tempo.h=h;const D=new Date();tempo.s=D.getSeconds()+D.getMilliseconds()/1000;if(crono.on)crono.t+=dt
 const v=turns.value;v[1]=h%12/12*TURN;v[2]=h%1*TURN;v[3]=Math.floor(tempo.s*8)/480*TURN;v[4]=Math.floor(tempo.s)/60*TURN;v[5]=crono.t%60/60*TURN;v[6]=crono.t/60%30/30*TURN;v[7]=crono.t/3600%12/12*TURN
 if(lcd){const k=digits().join();if(k!==shown){shown=k;const c=lcd.image.getContext('2d');c.save();c.clearRect(0,0,256,256);c.translate(128,128);dial(c,256*.36,WATCHES[2],h);c.restore();lcd.needsUpdate=true}}
}
/** lancette disegnate sul quadrante di raggio r */
function draw(c,r,w,still){
 if(w.k==='digit')return
 for(const [k,x,y,l,b,col] of HANDS(w)){const a=still?[0,(still%12)/12,still%1,.61,.61,0,0,0][k]*TURN:turns.value[k];c.save();c.translate(x*r,-y*r);c.rotate(a);c.shadowColor='#0009';c.shadowBlur=r*.03;c.shadowOffsetY=r*.015;c.fillStyle=hex(col);c.beginPath();const t=l>.3?.1:.03;c.moveTo(-r*b*.8,r*t);c.lineTo(-r*b,-r*l*.86);c.lineTo(0,-r*l);c.lineTo(r*b,-r*l*.86);c.lineTo(r*b*.8,r*t);c.fill();if(k<3&&w.k==='dot'){c.shadowColor='transparent';c.fillStyle='#f4f6ea';c.fillRect(-r*b*.45,-r*l*.82,r*b*.9,r*l*.5)}c.beginPath();c.arc(0,0,r*(l>.3?.045:.022),0,7);c.fillStyle=hex(col);c.fill();c.restore()}
}
const hex=c=>'#'+c.toString(16).padStart(6,'0')
/** raggio della cassa nella direzione t (1 = tondo) */
const edge=(s,t)=>{const c=Math.abs(Math.cos(t)),n=Math.abs(Math.sin(t));if(s==='square')return .93/Math.pow(c**7+n**7,1/7);if(s==='cushion')return .97/Math.pow(c**3.2+n**3.2,1/3.2);if(s==='oct'){const q=Math.PI/4,a=((t%q)+q)%q-q/2;return .985*Math.cos(q/2)/Math.cos(a)*1.035}return 1}
const path=(c,s,r)=>{c.beginPath();for(let i=0;i<=120;i++){const t=i/120*Math.PI*2+(s==='oct'?Math.PI/8:0),q=edge(s,s==='oct'?t+Math.PI/8:t)*r;c.lineTo(Math.cos(t)*q,Math.sin(t)*q)}c.closePath()}
/** quadrante di diametro 2r centrato sull'origine; h = ora in ore (10.15 se manca), hands=false lo lascia senza lancette */
export function dial(c,r,w,h=10.153,hands=true){
 c.save();c.save();path(c,w.s,r);c.clip();const g=c.createRadialGradient(-r*.3,-r*.4,r*.1,0,0,r*1.15);g.addColorStop(0,w.d);g.addColorStop(.75,w.d);g.addColorStop(1,'#000');c.fillStyle=w.d;c.fillRect(-r*1.3,-r*1.3,r*2.6,r*2.6);c.globalAlpha=w.d>'#d'?.18:.6;c.fillStyle=g;c.fillRect(-r*1.3,-r*1.3,r*2.6,r*2.6);c.globalAlpha=1
 // sole che si apre dal centro sul metallo spazzolato
 for(let i=0;i<90;i++){const a=i/90*6.2832;c.globalAlpha=.035+.03*Math.sin(a*2);c.fillStyle='#fff';c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a)*r*1.4,Math.sin(a)*r*1.4);c.lineTo(Math.cos(a+.034)*r*1.4,Math.sin(a+.034)*r*1.4);c.fill()}c.globalAlpha=1;c.restore()
 c.fillStyle=c.strokeStyle=w.i;c.textAlign='center';c.textBaseline='middle'
 if(w.k==='digit'){const [A,sec,day]=digits();c.fillStyle='#9fae86';c.beginPath();c.roundRect(-r*.66,-r*.26,r*1.32,r*.7,r*.06);c.fill();c.fillStyle='#12160e';c.font='700 '+r*.46+'px '+F;c.fillText(A,-r*.14,r*.2);c.font='700 '+r*.24+'px '+F;c.fillText(sec,r*.5,r*.25);c.font='700 '+r*.16+'px '+F;c.fillText(day,0,-r*.14);c.fillStyle=w.i;c.font='700 '+r*.17+'px '+F;c.fillText('CASIO',0,-r*.55);c.font='600 '+r*.12+'px '+F;c.fillText('G-SHOCK · 200M',0,r*.62);c.restore();return}
 for(let i=0;i<60;i++){const a=i/60*6.2832,q=edge(w.s,a)*r;c.lineWidth=r*(i%5?.008:.02);c.globalAlpha=i%5?.7:1;c.beginPath();c.moveTo(Math.sin(a)*q*.96,-Math.cos(a)*q*.96);c.lineTo(Math.sin(a)*q*(i%5?.915:.9),-Math.cos(a)*q*(i%5?.915:.9));c.stroke()}c.globalAlpha=1
 if(w.ring){c.lineWidth=r*.01;for(const q of [.86,.78]){c.beginPath();c.arc(0,0,r*q,0,7);c.stroke()}for(let i=0;i<120;i++){const a=i/120*6.2832;c.lineWidth=r*.006;c.beginPath();c.moveTo(Math.sin(a)*r*.86,-Math.cos(a)*r*.86);c.lineTo(Math.sin(a)*r*.82,-Math.cos(a)*r*.82);c.stroke()}}
 const R1=w.ring?.7:.78,ROM=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']
 for(let i=0;i<12;i++){const a=i/12*6.2832,q=edge(w.s,a)*r*R1,x=Math.sin(a)*q,y=-Math.cos(a)*q;if(w.sub&&(i===3||i===9||i===6))continue
  if(w.k==='dot'){if(i%3===0&&i){c.save();c.translate(x,y);c.rotate(a);c.fillRect(-r*.03,-r*.09,r*.06,r*.18);c.restore()}else if(!i){c.beginPath();c.moveTo(x-r*.075,y-r*.07);c.lineTo(x+r*.075,y-r*.07);c.lineTo(x,y+r*.09);c.fill()}else{c.beginPath();c.arc(x,y,r*.058,0,7);c.fill()}}
  else if(w.k==='bar'){c.save();c.translate(x,y);c.rotate(a);c.fillRect(-r*(i?.022:.05),-r*.085,r*(i?.044:.1),r*.17);if(!i){c.fillStyle=w.d;c.fillRect(-r*.008,-r*.085,r*.016,r*.17)}c.restore()}
  else{c.save();c.translate(x*.97,y*.97);if(w.k==='roman')c.rotate(a>1.6&&a<4.7?a+Math.PI:a);c.font=(w.k==='roman'?'600 ':'800 ')+r*(w.k==='roman'?.2:.27)+'px '+(w.k==='roman'?'Georgia,serif':F);c.fillText(w.k==='roman'?ROM[i]:i||12,0,0);c.restore()}}
 // contatori del cronografo
 for(const [x,y] of (w.sub===3?[[-.4,0],[.4,0],[0,.4]]:w.sub?[[-.38,.04],[.38,.04]]:[])){c.save();c.translate(x*r,y*r);c.fillStyle=w.d>'#d'?'#1a1712':'#0006';c.beginPath();c.arc(0,0,r*.215,0,7);c.fill();c.strokeStyle=w.d>'#d'?'#e9e2cf':w.i;c.lineWidth=r*.012;c.stroke();for(let i=0;i<12;i++){const a=i/12*6.2832;c.lineWidth=r*.01;c.beginPath();c.moveTo(Math.sin(a)*r*.2,-Math.cos(a)*r*.2);c.lineTo(Math.sin(a)*r*.165,-Math.cos(a)*r*.165);c.stroke()}c.restore()}
 if(!w.sub){c.fillStyle='#f6f4ec';c.fillRect(r*.5,-r*.065,r*.16,r*.13);c.fillStyle='#111';c.font='700 '+r*.12+'px '+F;c.fillText(new Date().getDate(),r*.58,r*.005)}
 c.fillStyle=w.i;let fs=.135;c.font='700 '+r*fs+'px '+F;const W=c.measureText(w.b.toUpperCase()).width;if(W>r*.86)c.font='700 '+r*fs*r*.86/W+'px '+F;c.fillText(w.b.toUpperCase(),0,-r*.4);c.font='500 '+r*.075+'px '+F;c.fillText(w.n.toUpperCase(),0,-r*.29);c.font='500 '+r*.055+'px '+F;c.fillText('SWISS MADE'.slice(0,/Bulova|Casio|Seiko/.test(w.b)?0:10),0,r*.88)
 if(hands)draw(c,r,w,h);c.restore()
}
const metal=(c,x0,y0,x1,y1,k)=>{const g=c.createLinearGradient(x0,y0,x1,y1),q=new T.Color(k),f=v=>'#'+q.clone().multiplyScalar(v).getHexString();[[0,.42],[.16,1.3],[.3,.72],[.5,1.12],[.66,.55],[.84,1.36],[1,.4]].forEach(([p,v])=>g.addColorStop(p,f(Math.min(v,1.25))));return g}
/** ritratto frontale: cassa, lunetta, bracciale e quadrante. r = raggio della cassa */
export function portrait(c,x,y,r,w,h,hands=true){
 c.save();c.translate(x,y);const [type,col,mid]=w.band
 for(const s of [-1,1]){c.save();c.scale(1,s);const a=r*.62,b=r*.46,L=r*2.5;c.beginPath();c.moveTo(-a,r*.55);c.lineTo(-b,L);c.lineTo(b,L);c.lineTo(a,r*.55);c.closePath();c.save();c.clip()
  if(type==='m'){c.fillStyle='#0c0d0f';c.fillRect(-r,0,r*2,L);for(let v=r*.7,n=0;v<L;v+=r*.2,n++){const q=a+(b-a)*(v-r*.55)/(L-r*.55);for(const [p0,p1,k] of [[-1,-.4,col],[-.37,.37,mid||col],[.4,1,col]]){c.fillStyle=metal(c,p0*q,v,p1*q,v+r*.06,k);c.beginPath();c.roundRect(p0*q,v+(p0===-.37?-r*.07:0),(p1-p0)*q,r*.185,r*.03);c.fill()}}}
  else{const g=c.createLinearGradient(-a,0,a,0),q=new T.Color(col),f=v=>'#'+q.clone().multiplyScalar(v).getHexString();g.addColorStop(0,f(.45));g.addColorStop(.3,f(1.25));g.addColorStop(.7,f(1));g.addColorStop(1,f(.4));c.fillStyle=g;c.fillRect(-r,0,r*2,L);if(type==='l'){c.strokeStyle='#e8dcc4aa';c.lineWidth=r*.018;c.setLineDash([r*.07,r*.05]);for(const o of [-1,1]){c.beginPath();c.moveTo(o*a*.86,r*.6);c.lineTo(o*b*.84,L);c.stroke()}}else for(let v=r;v<L;v+=r*.24){c.fillStyle='#0004';c.fillRect(-r,v,r*2,r*.05)}}
  const sh=c.createLinearGradient(0,r*.6,0,L);sh.addColorStop(0,'#0000');sh.addColorStop(1,'#000c');c.fillStyle=sh;c.fillRect(-r,0,r*2,L);c.restore();c.restore()}
 c.fillStyle=metal(c,r*.9,-r*.12,r*1.16,r*.12,w.c);c.beginPath();c.roundRect(r*.94,-r*.11,r*.2,r*.22,r*.04);c.fill();if(w.sub)for(const s of [-1,1]){c.save();c.rotate(s*.5);c.fillRect(r*.94,-r*.06,r*.17,r*.12);c.restore()}
 c.shadowColor='#000b';c.shadowBlur=r*.2;c.shadowOffsetY=r*.08;c.fillStyle=metal(c,-r,-r,r,r,w.c);path(c,w.s,r*1.02);c.fill();c.shadowColor='transparent';c.fillStyle=metal(c,r,-r,-r,r,w.z);path(c,w.s,r*.965);c.fill();c.strokeStyle='#0008';c.lineWidth=r*.012;c.stroke()
 if([B,0x1b3f7a,0x163c78,0x101214,0x6b1420,0x12402c].includes(w.z)){c.fillStyle='#f2f2ee';c.font='700 '+r*.1+'px '+F;c.textAlign='center';c.textBaseline='middle';for(let i=0;i<12;i++){c.save();c.rotate(i/12*6.2832);if(i%2)c.fillRect(-r*.012,-r*.93,r*.024,r*.09);else if(i)c.fillText(i*5,0,-r*.88);else{c.beginPath();c.moveTo(-r*.06,-r*.93);c.lineTo(r*.06,-r*.93);c.lineTo(0,-r*.83);c.fill()}c.restore()}}
 dial(c,r*.8,w,h,hands);const g=c.createLinearGradient(-r,-r,r*.5,r);g.addColorStop(0,'#fff5');g.addColorStop(.38,'#fff0');g.addColorStop(1,'#fff1');c.fillStyle=g;path(c,w.s,r*.8);c.fill();c.restore()
}
// ---- modello 3D ----
const tint=(g,c)=>{const n=g.attributes.position.count,a=new Float32Array(n*3),k=new T.Color(c);for(let i=0;i<n;i++)k.toArray(a,i*3);g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');return g.index?g.toNonIndexed():g}
/** superficie di anelli [z, raggio] con la forma della cassa */
function rings(s,L,seg=44){const P=[],I=[];for(const [z,r] of L)for(let k=0;k<=seg;k++){const t=k/seg*Math.PI*2+Math.PI/8,q=edge(s,s==='oct'?t+Math.PI/8:t)*r;P.push(Math.cos(t)*q,Math.sin(t)*q,z)}for(let i=0;i+1<L.length;i++)for(let k=0;k<seg;k++){const o=i*(seg+1)+k,p=o+seg+1;I.push(o,o+1,p,o+1,p+1,p)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);const f=g.toNonIndexed();f.computeVertexNormals();if(s!=='oct'){g.computeVertexNormals();return g.toNonIndexed()}return f}
/** pezzi di un orologio in metri, quadrante verso +z, bracciale chiuso dietro: {metal, soft} con colori nei vertici; il quadrante è a parte (face) */
export function pieces(w,band=true){
 const r=.0205,hard=[],soft=[],[type,col,mid]=w.band
 hard.push(tint(rings(w.s,[[-.0052,r*.84],[-.0046,r*.95],[-.002,r*1.01],[.0018,r*1.01],[.0034,r*.96]]),w.c),tint(rings(w.s,[[.0034,r*.965],[.0048,r*.95],[.0058,r*.88],[.0058,r*.82],[.0046,r*.8]]),w.z))
 const cr=new T.CylinderGeometry(.0026,.0026,.0042,14).rotateZ(Math.PI/2).translate(r*1.1,0,0);hard.push(tint(cr,w.c));if(w.sub)for(const s of [-1,1])hard.push(tint(new T.CylinderGeometry(.0015,.0015,.0036,10).rotateZ(Math.PI/2+s*.5).translate(r*.96,s*r*.5,0),w.c))
 for(const x of [-1,1])for(const y of [-1,1])hard.push(tint(new T.BoxGeometry(.0034,.0085,.0055).rotateX(-y*.45).translate(x*.0112,y*r*1.0,-.002),w.c))
 if(band){const a=.0305,b=.0265,q=t=>[Math.sin(t)*a,-b+Math.cos(t)*b-.002],put=(g,t)=>{const [y,z]=q(t);return g.rotateX(-Math.atan2(Math.sin(t)*a,Math.cos(t)*b)*1).translate(0,y,z)}
  if(type==='m')for(let i=0;i<21;i++){const t=.72+i/20*(Math.PI*2-1.44),k=1-.22*Math.sin((t-.72)/(Math.PI*2-1.44)*Math.PI);for(const [x,l,c,o] of [[-.0072,.0052,col,0],[0,.0082,mid||col,.0004],[.0072,.0052,col,0]])hard.push(tint(put(new T.BoxGeometry(l*k,.0068,.0026+o).translate(x*k,0,0),t),c))}
  else{const P=[],I=[],N=44,pro=[[-1,-.0011],[-.9,.0011],[-.4,.0019],[.4,.0019],[.9,.0011],[1,-.0011]];for(let i=0;i<=N;i++){const t=.62+i/N*(Math.PI*2-1.24),k=.0102*(1-.2*Math.sin(i/N*Math.PI)),n=Math.atan2(Math.sin(t)*a,Math.cos(t)*b),[y,z]=q(t);for(const [x,h] of pro)P.push(x*k,y+Math.sin(n)*h,z+Math.cos(n)*h)}for(let i=0;i<N;i++)for(let j=0;j<5;j++){const o=i*6+j;I.push(o,o+1,o+6,o+1,o+7,o+6)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();soft.push(tint(g,col));hard.push(tint(put(new T.BoxGeometry(.021,.009,.003),Math.PI),w.c))}}
 return {metal:mergeGeometries(hard),soft:soft.length?mergeGeometries(soft):null}
}
/** quadrante: disco con la forma della cassa, uv dentro il riquadro [u0,v0,lato] dell'atlante */
export function face(w,[u0,v0,su,sv]=[0,0,1,1]){const r=.0205*.81,seg=44,P=[0,0,.0047],U=[u0+su/2,v0+sv/2],N=[0,0,1],I=[];for(let k=0;k<=seg;k++){const t=k/seg*Math.PI*2+Math.PI/8,q=edge(w.s,w.s==='oct'?t+Math.PI/8:t);P.push(Math.cos(t)*q*r,Math.sin(t)*q*r,.0047);N.push(0,0,1);U.push(u0+su*(.5+Math.cos(t)*q*.36),v0+sv*(.5+Math.sin(t)*q*.36));if(k)I.push(0,k,k+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);return g.toNonIndexed()}
export const steelMat=()=>new T.MeshStandardMaterial({vertexColors:true,metalness:1,roughness:.2}),strapMat=()=>new T.MeshStandardMaterial({vertexColors:true,roughness:.62,side:T.DoubleSide})
let atlasMap=null
let lcd=null
/** display digitale condiviso, aggiornato ogni secondo da run() */
function digital(){if(lcd)return lcd;const c=document.createElement('canvas');c.width=c.height=256;lcd=new T.CanvasTexture(c);lcd.colorSpace=T.SRGBColorSpace;lcd.anisotropy=8;shown='';return lcd}
/** lancette vere di un modello, in un'unica geometria: ago = [giro, perno x, perno y] */
function needles(w){
 const r=.0205*.81*(w.s==='round'?1:.97),P=[],N=[],C=[],A=[],k=new T.Color()
 HANDS(w).forEach(([t,x,y,l,b,col],n)=>{const z=.00485+n*.00016,L=r*l,B=r*b,q=l>.3?r*.12:r*.03,e=.00012,tri=(a,b2,c,nx)=>{for(const [px,py,pz] of [a,b2,c]){P.push(px+x*r,py+y*r,z+pz);N.push(nx,0,Math.sqrt(1-nx*nx));k.toArray(C,C.length);A.push(t,x*r,y*r)}}
  k.set(col);for(const s of [-1,1]){const E=[s*B*.8,-q,0],F2=[s*B,L*.86,0],G2=[0,L,0],M0=[0,-q,e],M1=[0,L*.86,e];const T3=s>0?[[M0,E,F2],[M0,F2,M1],[M1,F2,G2]]:[[M0,F2,E],[M0,M1,F2],[M1,G2,F2]];for(const f of T3)tri(...f,s*.45)}
  const R0=l>.3?r*.05:r*.025;for(let i=0;i<12;i++){const a=i/12*TURN,d=(i+1)/12*TURN;tri([0,0,e*2],[Math.cos(a)*R0,Math.sin(a)*R0,e*1.6],[Math.cos(d)*R0,Math.sin(d)*R0,e*1.6],0)}
  if(t<3&&w.k==='dot'){k.set(0xf4f6ea);const a=B*.45,y0=L*.32,y1=L*.82,h=e*1.5;tri([-a,y0,h],[a,y0,h],[a,y1,h],0);tri([-a,y0,h],[a,y1,h],[-a,y1,h],0)}
 })
 const g=new T.BufferGeometry();for(const [n,a,s] of [['position',P,3],['normal',N,3],['color',C,3],['ago',A,3]])g.setAttribute(n,new T.Float32BufferAttribute(a,s));return g
}
let needleMat=null
const needleM=()=>{if(needleMat)return needleMat;const m=needleMat=new T.MeshStandardMaterial({vertexColors:true,metalness:.55,roughness:.28});m.onBeforeCompile=s=>{s.uniforms.giri=turns;s.vertexShader='attribute vec3 ago;uniform float giri[8];\n'+s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nfloat gA=giri[int(ago.x+.5)],gc=cos(gA),gs=sin(gA);mat2 gM=mat2(gc,-gs,gs,gc);objectNormal.xy=gM*objectNormal.xy;').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.xy=ago.yz+gM*(transformed.xy-ago.yz);')};m.customProgramCacheKey=()=>'lancette';return m}
/** tutti i quadranti in una sola texture 6x3 */
export function atlas(){if(atlasMap)return atlasMap;const s=300,c=document.createElement('canvas');c.width=s*6;c.height=s*3;const x=c.getContext('2d');WATCHES.forEach((w,i)=>{x.save();x.translate((i%6+.5)*s,(Math.floor(i/6)+.5)*s);x.beginPath();x.rect(-s/2,-s/2,s,s);x.clip();dial(x,s*.36,w,undefined,false);x.restore()});atlasMap=new T.CanvasTexture(c);atlasMap.colorSpace=T.SRGBColorSpace;atlasMap.anisotropy=8;return atlasMap}
export const cell=i=>[(i%6)/6,1-(Math.floor(i/6)+1)/3,1/6,1/3]
/** tanti orologi: una InstancedMesh per modello e materiale. list = [[indice, Matrix4]…] */
export function display(list){
 const by={};for(const [i,m] of list)(by[i]??=[]).push(m)
 const g=new T.Group(),mats={metal:steelMat(),soft:strapMat(),dial:new T.MeshStandardMaterial({map:atlas(),roughness:.25,metalness:.1,emissive:0xffffff,emissiveMap:atlas(),emissiveIntensity:.08}),lcd:new T.MeshStandardMaterial({map:digital(),roughness:.25,metalness:.1}),hands:needleM()}
 for(const i in by){const w=WATCHES[i],q={...pieces(w),...(w.k==='digit'?{lcd:face(w)}:{dial:face(w,cell(+i)),hands:needles(w)})};for(const k in mats)if(q[k]){const o=new T.InstancedMesh(q[k],mats[k],by[i].length);by[i].forEach((m,n)=>o.setMatrixAt(n,m));o.computeBoundingSphere();g.add(o)}}return g
}
/** orologio al polso, con lancette (o display) che camminano: {root,band} */
export function worn(i){
 const w=WATCHES[i],root=new T.Group(),p=pieces(w);let map
 if(w.k==='digit')map=digital();else{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.translate(256,256);dial(x,512*.36,w,undefined,false);map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;root.add(new T.Mesh(needles(w),needleM()))}
 root.add(new T.Mesh(p.metal,steelMat()),new T.Mesh(face(w),new T.MeshStandardMaterial({map,roughness:.2,metalness:.1})));if(p.soft)root.add(new T.Mesh(p.soft,strapMat()));for(const o of root.children)o.castShadow=true;return {root,band:w.band}
}
const bases=new Map()
/** ritratto vivo: l'orologio i con le lancette in movimento, raggio r, centrato in (x,y) */
export function alive(c,x,y,r,i){
 const w=WATCHES[i],k=i+'/'+r+(w.k==='digit'?digits().join():'');let b=bases.get(k)
 if(!b){if(bases.size>8)bases.clear();b=document.createElement('canvas');b.width=r*2.6;b.height=r*5;portrait(b.getContext('2d'),r*1.3,r*2.5,r,w,undefined,false);bases.set(k,b)}
 c.drawImage(b,x-r*1.3,y-r*2.5);c.save();c.translate(x,y);draw(c,r*.8,w);c.restore()
}
