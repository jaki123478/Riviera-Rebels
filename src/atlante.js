// Mappa grande: si ingrandisce, si trascina, si filtra per genere e scrive i nomi dei luoghi. Qui ci sono il disegno, la vista e le scelte; i tasti li passa main.js.
import {roads,LAKE,ROTATORIE,contorno,WEST,BOTTOM,VILLAGE} from './hills.js'
import {XL,N,S,D,stops} from './free.js'
import {places} from './town.js'
import {near} from './solid.js'
import {PARCHI,ALBERI} from './villadati.js'
import {ROTONDE} from './incroci.js'
import {PIATTA,VIA,PISTA,RACC,RACCORDI,SCALO,HANGAR} from './aeroporto.js'
import {PORTI,ROTTA,corsia} from './porti.js'
import {LINEA} from './trenino.js'
import {STAZIONI as FERMATE} from './funivia.js'
import {ASSE as KART} from './kartodromo.js'
import {spiaggia} from './baia.js'
import {luoghi,SEGNI} from './luoghi.js'
/** colori della carta: chiara, così strade, segni e percorso si leggono subito */
export const TINTE={mare:'#8cc4de',riva:'#a9d5e8',terra:'#c9dcae',citta:'#e2dfd4',isolato:'#f3f1ea',muro:'#cfc9ba',casa:'#dcd5c4',verde:'#b4d894',strada:'#ffffff',bordo:'#b9b5a8',sabbia:'#f3e2b3',lago:'#7fbcd9',scalo:'#d5d8df',pista:'#9aa1b0',testo:'#23263a',alone:'#ffffff',via:'#1769ff',meta:'#ff7a00'}
/** generi del filtro: [nome, tipi di segno] */
export const GENERI=[
 ['Tutti i luoghi',null],
 ['Mangiare e bere',['cibo','pizza','mare','caffe','pub']],
 ['Negozi',['mercato','vestiti','orologi','armi','auto','moto']],
 ['Svago e sport',['palestra','scherma','casino','locale','disco','circo','ruota','giostra','montagne','kart','skate','teatro','museo','fontana','spiaggia','pedalo','loto','chiesa']],
 ['Servizi',['banca','bancomat','ospedale','polizia','comune','autoscuola','albergo','casa']],
 ['Motori',['benzina','officina','garage','camion','auto','moto','kart']],
 ['Viaggi',['aereo','metro','nave','funivia','camion']],
 ['Lavori e missioni','lavori'],
 ['Quartieri e zone',['zona']]
]
/** chi si vede per primo quando i segni si toccano: numero basso = più importante */
const PESO={casa:0,aereo:1,banca:2,polizia:2,ospedale:2,comune:3,autoscuola:3,nave:3,metro:3,funivia:3,circo:3,kart:3,teatro:3,montagne:3,ruota:3,skate:4,casino:4,scherma:4,mercato:4,auto:4,moto:4,officina:4,garage:4,albergo:5,museo:5,palestra:5,camion:4,spiaggia:5,pedalo:5,pizza:5,mare:5,armi:5,orologi:5,vestiti:5,benzina:6,cibo:6,bancomat:9}
/** quartieri e zone: nomi grandi, sempre leggibili: [nome, x, z, da quale ingrandimento] */
export const ZONE=[['TORRI DEL SOLE',-124,-190],['CENTRO',-372,60],['BORGO ALTO',-744,190],['LUNGOMARE',88,-20],['PORTO',90,430],['AEROPORTO',-420,900],['LAGO SMERALDO',LAKE.x,LAKE.z],['BORGO PINETA',-1230,95],['PASSO DEL FALCO',-1590,-300],['SPIAGGIA',150,-600]]
/** punti d'arrivo di quartieri e zone fuori città: si vedono solo con il loro genere */
const QUARTIERI=[['Lungomare',5,48],['Torri del Sole',-D+5,-D-48],['Borgo Alto',-6*D+5,200],['Centro',-3*D+5,75],['Borgo Pineta',-1215,150],['Passo del Falco',-1590,-252],['Lago Smeraldo',-1560,82],['Provinciale Nord',-1400,-640]].map(([nome,x,z])=>({x,z,nome,t:'zona'})),mete=tipi=>tipi?.[0]==='zona'?QUARTIERI:luoghi()
/** confini del mondo sulla carta */
export const MONDO=(()=>{let o=WEST,e=190,n=N-60,s=S+26;for(const r of roads)for(const [x,z] of r.p){o=Math.min(o,x-12);n=Math.min(n,z-12);s=Math.max(s,z+12)}for(const [a,b,c,d] of PIATTA){o=Math.min(o,a);e=Math.max(e,Math.min(b,220));n=Math.min(n,c);s=Math.max(s,d)}return {o,e,n,s}})()
const lim=(v,a,b)=>a>b?(a+b)/2:Math.max(a,Math.min(b,v))
/** vista: centro in metri, k = punti dello schermo per metro */
export class Vista{
 constructor(w=1000,h=640){this.x=-500;this.z=100;this.k=0;this.misura(w,h)}
 /** ingrandimento a cui si vede tutto */
 get minimo(){return Math.min(this.w/(MONDO.e-MONDO.o),this.h/(MONDO.s-MONDO.n))}
 get massimo(){return 5}
 misura(w,h){this.w=w;this.h=h;this.k=lim(this.k||this.minimo,this.minimo,this.massimo);this.dentro();return this}
 /** il bordo del mondo non entra mai oltre il bordo della carta */
 dentro(){const a=this.w/2/this.k,b=this.h/2/this.k;this.x=lim(this.x,MONDO.o+a,MONDO.e-a);this.z=lim(this.z,MONDO.n+b,MONDO.s-b);return this}
 /** ingrandisce di f tenendo fermo il punto (px,py) dello schermo */
 zoom(f,px=this.w/2,py=this.h/2){const [x,z]=this.mondo(px,py);this.k=lim(this.k*f,this.minimo,this.massimo);this.x=x-(px-this.w/2)/this.k;this.z=z-(py-this.h/2)/this.k;return this.dentro()}
 sposta(dx,dy){this.x-=dx/this.k;this.z-=dy/this.k;return this.dentro()}
 /** porta un luogo al centro, abbastanza da vicino da leggerne il nome */
 vai(x,z,k=0){if(k)this.k=lim(k,this.minimo,this.massimo);this.x=x;this.z=z;return this.dentro()}
 tutto(){this.k=this.minimo;return this.dentro()}
 mondo(px,py){return [this.x+(px-this.w/2)/this.k,this.z+(py-this.h/2)/this.k]}
 schermo(x,z){return [(x-this.x)*this.k+this.w/2,(z-this.z)*this.k+this.h/2]}
}
/** i luoghi di un genere, dal più vicino a (x,z): {x,z,t,nome,d}; leads = chi dà lavoro e i palazzi con una missione */
export function elenco(genere,x,z,leads=[]){
 const [,tipi]=GENERI[genere]||GENERI[0],L=tipi==='lavori'?leads.map(l=>({x:l.x,z:l.z,nome:l.name,lavoro:l})):mete(tipi).filter(q=>!tipi||tipi.includes(q.t))
 return L.map(q=>({...q,d:Math.hypot(q.x-x,q.z-z)})).sort((a,b)=>a.d-b.d)
}
/** punto di strada più vicino a (x,z), con il verso della strada: per il segnalino e per chi arriva in auto */
export function strada(x,z){
 if(x<XL-18){let b=null;for(const r of roads)r.p.forEach((p,i)=>{const d=Math.hypot(p[0]-x,p[1]-z);if(!b||d<b.d){const q=r.p[i+1]||r.p[i-1],s=r.p[i+1]?1:-1;b={d,x:p[0],z:p[1],a:Math.atan2((q[0]-p[0])*s,-(q[1]-p[1])*s)}}});return b}
 const X=lim(x,XL,0),Z=lim(z,N,S),gx=Math.round(X/D)*D,gz=Math.round(Z/D)*D
 return Math.abs(X-gx)<Math.abs(Z-gz)?{x:gx+4,z:Z,a:0,d:Math.hypot(gx-x,Z-z)}:{x:X,z:gz+4,a:Math.PI/2,d:Math.hypot(X-x,gz-z)}
}
let forme=null
const geometria=()=>{
 if(forme)return forme
 const P=f=>{const p=new Path2D();f(p);return p},linea=(p,L,q=v=>v)=>L.forEach((v,i)=>{const [x,z]=q(v);i?p.lineTo(x,z):p.moveTo(x,z)})
 const isolati=P(p=>{for(let x=XL+D/2;x<0;x+=D)for(let z=N+D/2;z<S;z+=D)p.roundRect(x-48.5,z-48.5,97,97,6)}),parchi=P(p=>{for(const [x,z] of PARCHI)p.roundRect(x-48.5,z-48.5,97,97,6)})
 return forme={isolati,parchi,
  costa:P(p=>{linea(p,contorno(52,20));p.lineTo(XL-18,BOTTOM);p.lineTo(XL-18,contorno(52,20)[0][1]);p.closePath()}),
  campagna:P(p=>{for(const r of roads)linea(p,r.p)}),
  vie:P(p=>{for(let x=XL;x<=0;x+=D){p.moveTo(x,N);p.lineTo(x,S)}for(let z=N;z<=S;z+=D){p.moveTo(XL,z);p.lineTo(0,z)}}),
  kart:P(p=>{linea(p,KART,v=>[v.x,v.z]);p.closePath()}),
  rotta:P(p=>{for(let z=ROTTA.n;z<=ROTTA.s;z+=8)p[z===ROTTA.n?'moveTo':'lineTo'](corsia(z),z)}),
  binario:P(p=>{p.moveTo(LINEA.x,LINEA.z0);p.lineTo(LINEA.x,LINEA.z1)}),
  fune:P(p=>linea(p,FERMATE,v=>[v.x,v.z]))}
}
/** muri veri degli edifici di un isolato, letti dagli ostacoli del gioco: si vedono da vicino */
const muri=new Map(),parco=(x,z)=>PARCHI.some(([a,b])=>a===x&&b===z)
function piante(x,z){const k=x+','+z;let p=muri.get(k);if(p)return p;p=new Path2D();const visti=new Set();for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const o of near(x+i*34,z+j*34,26,'foot')){if(visti.has(o)||o.hw===undefined||Math.max(o.hw,o.hl)<1.6||Math.max(o.hw,o.hl)>60)continue;visti.add(o);const s=Math.sin(o.a||0),c=Math.cos(o.a||0);[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b],n)=>{const u=a*o.hw,v=b*o.hl,X=o.x+u*c-v*s,Z=o.z+u*s+v*c;n?p.lineTo(X,Z):p.moveTo(X,Z)});p.closePath()}muri.set(k,p);return p}
const linee={}
/** segno tondo di un tipo, centrato in pixel; vivo = scelto o sotto il puntatore */
function tondo(c,t,x,y,r,vivo){
 const [,col,d]=SEGNI[t],p=linee[t]??=new Path2D(d);c.save();c.translate(x,y)
 c.beginPath();c.arc(0,1.5,r+1.2,0,7);c.fillStyle='rgba(20,22,40,.28)';c.fill()
 c.beginPath();c.arc(0,0,r,0,7);c.fillStyle=vivo?'#ff5337':'#1b1e33';c.fill();c.lineWidth=vivo?2.6:1.8;c.strokeStyle=vivo?'#fff':col;c.stroke()
 c.scale(r/17.5,r/17.5);c.translate(-12,-12);c.fillStyle=vivo?'#fff':col;c.fill(p,'evenodd');c.restore()
}
/** disegna tutto. st = {me:{x,z,a}, meta, percorso, presi, leads, genere, scelto, sotto, mirino, fuori:[ingombri HTML]}; torna i segni disegnati, per sapere cosa si tocca */
export function disegna(c,v,st,dpr=1){
 const g=geometria(),T=TINTE,k=v.k,px=n=>n/k,w=(m,min)=>Math.max(m,px(min))
 c.setTransform(dpr,0,0,dpr,0,0);c.globalAlpha=1;c.setLineDash([]);c.lineCap=c.lineJoin='round';c.fillStyle=T.mare;c.fillRect(0,0,v.w,v.h)
 c.setTransform(dpr*k,0,0,dpr*k,dpr*(v.w/2-v.x*k),dpr*(v.h/2-v.z*k))
 // terra, città, spiaggia, aeroporto
 c.strokeStyle=T.riva;c.lineWidth=w(26,5);c.stroke(g.costa);c.beginPath();c.roundRect(XL-26,N-26,-XL+44,S-N+52,34);c.stroke()
 c.fillStyle=T.terra;c.fill(g.costa);for(const [a,b,e,f] of PIATTA){c.fillStyle=T.scalo;c.fillRect(a,e,b-a,f-e)}
 c.fillStyle=T.terra;c.fillRect(PIATTA[1][0]+8,918,PIATTA[1][1]-PIATTA[1][0]-16,54)
 c.fillStyle=T.citta;c.beginPath();c.roundRect(XL-26,N-26,-XL+41,S-N+52,34);c.fill();spiaggia(c,T.sabbia,'#d8d0bd')
 c.fillStyle=T.isolato;c.fill(g.isolati);c.fillStyle=T.verde;c.fill(g.parchi)
 c.fillStyle=T.lago;c.beginPath();c.arc(LAKE.x,LAKE.z,LAKE.r,0,7);c.fill();c.fillStyle=T.isolato;c.beginPath();c.roundRect(VILLAGE.x0,VILLAGE.z-26,VILLAGE.x1-VILLAGE.x0,52,8);c.fill()
 // edifici in cui si entra: sempre; i muri veri solo da vicino
 let ancora=false
 if(k>.85){let nuovi=0;c.fillStyle=T.muro;for(let x=XL+D/2;x<0;x+=D)for(let z=N+D/2;z<S;z+=D)if(Math.abs(x-v.x)<v.w/2/k+50&&Math.abs(z-v.z)<v.h/2/k+50&&!parco(x,z)){if(!muri.has(x+','+z)&&++nuovi>2){ancora=true;continue}c.fill(piante(x,z))}
  c.fillStyle='#8fbf6e';c.beginPath();for(const [x,z] of PARCHI)for(const [a,b,,m] of ALBERI){c.moveTo(x+a+4*m,z+b);c.arc(x+a,z+b,4*m,0,7)}c.fill()}
 c.fillStyle='rgba(255,166,77,.34)';c.strokeStyle='rgba(214,120,30,.75)';c.lineWidth=px(1);for(const p of places)if(p.x1>p.x0){c.beginPath();c.rect(p.x0,p.z0,p.x1-p.x0,p.z1-p.z0);c.fill();if(k>.6)c.stroke()}
 // aeroporto
 c.fillStyle='#bfc4cf';c.fillRect(-276,664,240,210);c.fillRect(-640,832,300,40);c.fillStyle=T.pista;c.fillRect(RACC.x0,RACC.z-RACC.w/2,RACC.x1-RACC.x0,RACC.w);for(const x of RACCORDI)c.fillRect(x-11,RACC.z,22,PISTA.z-RACC.z)
 c.fillStyle='#7d8596';c.fillRect(PISTA.x0,PISTA.z-PISTA.w/2,PISTA.x1-PISTA.x0,PISTA.w);c.fillStyle='#fff';for(let x=PISTA.x0+60;x<PISTA.x1-60;x+=60)c.fillRect(x,PISTA.z-1.2,30,2.4)
 c.fillStyle='#6fb8e6';c.fillRect(SCALO.u-26,SCALO.z-42,48,84);c.fillStyle='#8f97a8';c.fillRect(HANGAR.x-22,HANGAR.z-15,44,30)
 // strade: bordo e asfalto chiaro
 const vie=(l,m)=>{c.lineWidth=l;c.strokeStyle=m;c.stroke(g.vie);c.beginPath();c.moveTo(VIA.x,S);c.lineTo(VIA.x,VIA.z1);c.stroke()},cam=(l,m)=>{c.lineWidth=l;c.strokeStyle=m;c.stroke(g.campagna)}
 cam(w(18,3.4),T.bordo);vie(w(24,4.2),T.bordo);cam(w(14,2.2),T.strada);vie(w(20,2.8),T.strada)
 for(const [L,R,r] of [[ROTONDE,18,7.5],[ROTATORIE,20,7]])for(const o of L){c.beginPath();c.arc(o.x,o.z,R,0,7);c.fillStyle=T.strada;c.fill();c.beginPath();c.arc(o.x,o.z,r,0,7);c.fillStyle=T.verde;c.fill()}
 // kart, treno, funivia, traghetto
 c.strokeStyle='#d8432f';c.lineWidth=w(12,3);c.stroke(g.kart);c.strokeStyle='#5a6072';c.lineWidth=w(8,1.8);c.stroke(g.kart)
 c.strokeStyle='#3c4256';c.lineWidth=w(5,2.2);c.stroke(g.binario);c.strokeStyle='#fff';c.lineWidth=w(3,1.2);c.setLineDash([px(8),px(8)]);c.stroke(g.binario)
 c.strokeStyle='#c2452f';c.lineWidth=px(1.8);c.setLineDash([px(3),px(5)]);c.stroke(g.fune);c.strokeStyle='#fff';c.lineWidth=px(2);c.setLineDash([px(7),px(7)]);c.stroke(g.rotta);c.setLineDash([])
 for(const p of PORTI){c.strokeStyle='#aab0bd';c.lineWidth=w(11,2);c.beginPath();c.moveTo(15,p.asse);c.lineTo(66,p.asse);c.stroke();c.fillStyle='#aab0bd';c.fillRect(61,p.z0,26,p.z1-p.z0)}
 // percorso
 if(st.percorso?.length){c.beginPath();for(const q of st.percorso)c.lineTo(...q);c.strokeStyle='#fff';c.lineWidth=px(8);c.stroke();c.strokeStyle=st.meta?.missione?T.meta:T.via;c.lineWidth=px(5);c.stroke()}
 // da qui in poi si lavora in pixel: segni e scritte restano della stessa misura a ogni ingrandimento
 c.setTransform(dpr,0,0,dpr,0,0);const F=Math.max(.82,Math.min(1.25,v.h/760)),r=(11.5+Math.min(4,k*2))*F,out=[],box=[],libero=(a,b,l,h)=>!box.some(q=>a<q[0]+q[2]&&a+l>q[0]&&b<q[1]+q[3]&&b+h>q[1]),visto=(x,y,m=30)=>x>-m&&y>-m&&x<v.w+m&&y<v.h+m
 const scritta=(t,x,y,f,col,alone=T.alone,g=3.6)=>{c.font=f;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=g;c.strokeStyle=alone;c.strokeText(t,x,y);c.fillStyle=col;c.fillText(t,x,y)}
 for(const q of st.fuori||[])box.push(q)
 if(k<1.6)for(const [i,[x,z]] of stops.entries()){if(st.presi?.has(i))continue;const [X,Y]=v.schermo(x,z);if(!visto(X,Y))continue;c.beginPath();c.arc(X,Y,2.6*F,0,7);c.fillStyle='#f0a21c';c.fill();c.lineWidth=1;c.strokeStyle='#fff';c.stroke()}
 else for(const [i,[x,z]] of stops.entries()){if(st.presi?.has(i))continue;const [X,Y]=v.schermo(x,z);if(!visto(X,Y))continue;c.beginPath();c.arc(X,Y,6*F,0,7);c.fillStyle='#f0a21c';c.fill();c.lineWidth=2;c.strokeStyle='#fff';c.stroke()}
 // segni: prima lo scelto, poi per importanza; chi non ci sta diventa un puntino colorato
 const tipi=GENERI[st.genere||0][1],lav=tipi==='lavori',uguale=(a,b)=>a&&b&&a.x===b.x&&a.z===b.z&&a.nome===b.nome
 const L=(st.leads||[]).filter(l=>lav||!tipi&&(!l.edificio||k>.9)).map(l=>({x:l.x,z:l.z,nome:l.name,lavoro:l,p:l.edificio?7.5:.5}))
 if(!lav)for(const q of mete(tipi))if(!tipi||tipi.includes(q.t))L.push({...q,p:PESO[q.t]??5})
 for(const q of L){[q.X,q.Y]=v.schermo(q.x,q.z);q.s=uguale(q,st.scelto);q.h=uguale(q,st.sotto);if(q.s||q.h)q.p=-1}
 L.sort((a,b)=>a.p-b.p);const grandi=[]
 for(const q of L){if(!visto(q.X,q.Y))continue;const R=q.p<0?r*1.22:q.lavoro?.edificio?r*.8:r;q.r=R;if(q.p>=0&&grandi.some(o=>Math.hypot(o.X-q.X,o.Y-q.Y)<(o.r+R)*.86)){q.piccolo=true;q.r=4*F}else{grandi.push(q);box.push([q.X-R,q.Y-R,R*2,R*2])}out.push(q)}
 for(const q of out)if(q.piccolo){c.beginPath();c.arc(q.X,q.Y,q.r,0,7);c.fillStyle=q.lavoro?q.lavoro.color||'#ffd23e':SEGNI[q.t][1];c.fill();c.lineWidth=1.6;c.strokeStyle='#1b1e33';c.stroke()}
 for(const q of [...grandi].reverse()){if(!q.lavoro){tondo(c,q.t,q.X,q.Y,q.r,q.s||q.h);continue}const l=q.lavoro;c.beginPath();c.arc(q.X,q.Y,q.r,0,7);c.fillStyle=l.fatto?'#58b368':l.color||'#ffd23e';c.fill();c.lineWidth=2.4;c.strokeStyle=q.s||q.h?'#ff5337':'#1b1e33';c.stroke();c.fillStyle='#14141f';c.textAlign='center';c.textBaseline='middle';c.font='900 '+q.r*1.35+'px Cond,sans-serif';c.fillText(l.edificio?l.fatto?'✓':'!':l.letter,q.X,q.Y+1)}
 // nomi: sotto, sopra, a destra o a sinistra del segno, solo dove c'è posto
 const f=Math.round((12.5+Math.min(3,k*1.2))*F)
 for(const q of grandi){const forte=q.s||q.h;if(!forte&&!(tipi&&!lav)&&(k<.62&&q.p>3||k<1.05&&q.p>4||q.t==='bancomat'&&k<2.2||q.lavoro?.edificio&&k<1.5))continue
  const t=q.nome,F1=(forte?'800 ':'700 ')+(forte?f+2:f)+'px Base,sans-serif';c.font=F1;const l=c.measureText(t).width+8,h=f+6,A=[[q.X-l/2,q.Y+q.r+1],[q.X+q.r+2,q.Y-h/2],[q.X-l/2,q.Y-q.r-h-1],[q.X-q.r-l-2,q.Y-h/2]],s=A.find(([a,b])=>a>2&&b>2&&a+l<v.w-2&&b+h<v.h-2&&libero(a,b,l,h))||(forte&&A[0]);if(!s)continue
  if(forte){c.fillStyle='#1b1e33';c.beginPath();c.roundRect(s[0]-3,s[1]-1,l+6,h+3,5);c.fill();c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText(t,s[0]+l/2,s[1]+h/2+1)}else scritta(t,s[0]+l/2,s[1]+h/2,F1,T.testo)
  box.push([s[0],s[1],l,h])}
 // zone: nomi larghi e leggeri, dove non coprono niente
 if(k<2.4)for(const [t,x,z] of ZONE){const [X,Y]=v.schermo(x,z),m=Math.round((13+Math.min(9,k*9))*F),F1='800 '+m+'px Cond,sans-serif';if(!visto(X,Y,0))continue;c.font=F1;const s=t.split('').join('\u200a'),l=c.measureText(s).width;for(const dy of [0,-m*1.5,m*1.5,-m*3,m*3])if(X-l/2>4&&X+l/2<v.w-4&&Y+dy-m/2>4&&Y+dy+m/2<v.h-4&&libero(X-l/2,Y+dy-m/2,l,m)){c.globalAlpha=.86;scritta(s,X,Y+dy,F1,'#4b5170','#ffffffcc',4);c.globalAlpha=1;box.push([X-l/2,Y+dy-m/2,l,m]);break}}
 // meta, mirino, altri giocatori, tu
 if(st.meta){const [X,Y]=v.schermo(st.meta.x,st.meta.z),h=26*F;c.beginPath();c.moveTo(X,Y);c.bezierCurveTo(X-h*.18,Y-h*.45,X-h*.42,Y-h*.6,X-h*.42,Y-h*.95);c.arc(X,Y-h*.95,h*.42,Math.PI,0);c.bezierCurveTo(X+h*.42,Y-h*.6,X+h*.18,Y-h*.45,X,Y);c.fillStyle=st.meta.missione?T.meta:T.via;c.fill();c.lineWidth=2;c.strokeStyle='#fff';c.stroke();c.beginPath();c.arc(X,Y-h*.95,h*.15,0,7);c.fillStyle='#fff';c.fill()}
 for(const a of st.amici||[]){const [X,Y]=v.schermo(a.x,a.z);if(!visto(X,Y))continue;c.beginPath();c.arc(X,Y,7*F,0,7);c.fillStyle='#4a6cff';c.fill();c.lineWidth=2;c.strokeStyle='#fff';c.stroke();if(a.nome)scritta(a.nome,X,Y-15*F,'700 '+f+'px Base,sans-serif','#2b3fb8')}
 if(st.me){const [X,Y]=v.schermo(st.me.x,st.me.z),q=15*F;c.save();c.translate(X,Y);c.beginPath();c.arc(0,0,q*1.5,0,7);c.fillStyle='rgba(23,105,255,.2)';c.fill();c.rotate(st.me.a);c.beginPath();c.moveTo(0,-q);c.lineTo(-q*.78,q*.78);c.lineTo(0,q*.42);c.lineTo(q*.78,q*.78);c.closePath();c.lineWidth=4;c.strokeStyle='#fff';c.stroke();c.fillStyle='#1769ff';c.fill();c.restore()}
 if(st.mirino){const X=v.w/2,Y=v.h/2,q=11*F;for(const [l,m] of [[5,'#fff'],[2.4,'#ff5337']]){c.lineWidth=l;c.strokeStyle=m;c.beginPath();c.arc(X,Y,q,0,7);for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){c.moveTo(X+a*q*.55,Y+b*q*.55);c.lineTo(X+a*q*1.6,Y+b*q*1.6)}c.stroke()}}
 // scala in metri
 {const m=[50,100,200,500,1000].find(m=>m*k>70)||1000,l=m*k,X=16,Y=v.h-16;c.lineWidth=5;c.strokeStyle='#fff';c.beginPath();c.moveTo(X,Y-5);c.lineTo(X,Y);c.lineTo(X+l,Y);c.lineTo(X+l,Y-5);c.stroke();c.lineWidth=2;c.strokeStyle=T.testo;c.stroke();scritta(m>=1000?m/1000+' km':m+' m',X+l/2,Y-10,'700 '+Math.round(12*F)+'px Base,sans-serif',T.testo)}
 out.ancora=ancora;return out
}
/** segno sotto il punto (px,py) dello schermo, tra quelli appena disegnati */
export function tocca(segni,px,py,m=5){let b=null,bd=1e9;for(const q of segni){const d=Math.hypot(q.X-px,q.Y-py);if(d<Math.max(q.r,9)+m&&d<bd){b=q;bd=d}}return b}
