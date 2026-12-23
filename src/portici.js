// Botteghe sotto i portici della Piazza Grande: vetrine di legno con la merce, porte di vetro, insegne a lettere d'oro. Tre sono aperte e ci si entra (piazza.js).
import {std,tex,bx,cy,pl} from './cantiere.js'
import {foto} from './superfici.js'
import {APERTE,LUCE} from './piazza.js'
import v1 from './assets/astra/vetrina1.jpg'
import v2 from './assets/astra/vetrina2.jpg'
import v3 from './assets/astra/vetrina3.jpg'
import v4 from './assets/astra/vetrina4.jpg'
import v5 from './assets/astra/vetrina5.jpg'
import v6 from './assets/astra/vetrina6.jpg'
import v7 from './assets/astra/vetrina7.jpg'
import v8 from './assets/astra/vetrina8.jpg'
const FOTO=[v1,v2,v3,v4,v5,v6,v7,v8]
/** ogni ala: tredici botteghe [insegna, vetrina 1-8, legno 0-3] */
const NOMI={'-1':[['FIORI DEL PORTO',7,0],['CAFFÈ IMPERIALE',2,1],['SALUMERIA MORETTI',6,2],['CONFETTERIA RIVA',2,1],['ANTICA LIBRERIA',4,2],['GUANTI BELLINI',5,3],['CORNICI E STAMPE',8,2],['SETERIE DORIA',3,3],['ESSENZE DI MARE',1,0],['PANE E GRANO',2,2],['PASTICCERIA AURORA',2,1],['ENOTECA DEL DUOMO',6,1],['ERBORISTERIA VERDI',7,0]],
 '1':[['CAPPELLI FIORENZA',5,3],['GALLERIA D’ARTE',8,2],['TESSUTI ANGELINI',3,1],['BOUQUET',7,0],['PROFUMERIA CORALLO',1,3],['LIBRI RARI',4,2],['GASTRONOMIA LIGURE',6,0],['ATELIER BIANCA',3,3],['STUDIO D’ARTE',8,1],['DOLCI E MANDORLE',2,1],['CAPPELLERIA',5,3],['CARTE E MAPPE',4,2],['GIARDINO D’INVERNO',7,0]]}
export const aperta=(s,i)=>Object.values(APERTE).some(q=>q[0]===s&&q[1]===i)
/** prepara i materiali comuni e restituisce {aperta, fronte} per piazzafuori.js */
export function portici(K,M){
 const legni=[0x1f3a2c,0x5b1b22,0x3f2616,0x17283c].map(c=>std(c,.42,.02)),oro=std(0xc9a052,.3,.85),nero=std(0x17130f,.6,0),marmo=M.marmo,vetro=std(0xdfe9e6,.05,.1,{transparent:true,opacity:.14,depthWrite:false}),filo=K.lit(std(0xfff0d0,.4,0,{emissive:0xffd79a}),.5,2.2)
 for(const m of [oro,vetro,filo])m.userData.fine=1
 const merce=FOTO.map(u=>{const t=foto(u);return K.lit(std(0xffffff,.85,0,{map:t,emissive:0xffffff,emissiveMap:t}),.18,.8)})
 // insegne: una sola immagine per tutte e ventisei
 const R=13,W=2048,Q=1664,t=tex(W,Q,c=>{c.fillStyle='#000';c.fillRect(0,0,W,Q);for(const [k,s] of ['-1','1'].entries())NOMI[s].forEach(([n,,l],i)=>{const x=k*W/2,y=i*Q/R,h=Q/R,w=W/2;c.fillStyle=['#1c3527','#53181e','#38210f','#142337'][l];c.fillRect(x,y,w,h);c.strokeStyle='#c9a052';c.lineWidth=3;c.strokeRect(x+9,y+9,w-18,h-18);c.lineWidth=1;c.strokeRect(x+16,y+16,w-32,h-32);let z=66;c.textAlign='center';c.textBaseline='middle';do{c.font='700 '+z+'px Georgia,"Times New Roman",serif';c.letterSpacing='7px';z-=2}while(c.measureText(n).width>w-110);const g=c.createLinearGradient(0,y+30,0,y+h-30);g.addColorStop(0,'#fbe6a8');g.addColorStop(.5,'#d9ab55');g.addColorStop(1,'#f5dc98');c.fillStyle='rgba(0,0,0,.5)';c.fillText(n,x+w/2+3,y+h/2+5);c.fillStyle=g;c.fillText(n,x+w/2+3,y+h/2+2)})})
 const targa=K.lit(std(0xffffff,.45,.05,{map:t,emissive:0xffffff,emissiveMap:t}),.06,.62)
 const ins=(s,i,w,h)=>{const g=pl(w,h),u=g.attributes.uv,k=s>0?1:0;for(let j=0;j<u.count;j++)u.setXY(j,(k+u.getX(j))/2,1-(i+1-u.getY(j))/R);return g}
 /** quadro della merce visto dal vetro: taglia l'immagine sulla misura della vetrina */
 const quadro=(w,h,da=0,a=1)=>{const g=pl(w,h),u=g.attributes.uv,k=(a-da)*1.5*h/w;for(let j=0;j<u.count;j++)u.setXY(j,da+(a-da)*u.getX(j),k<=1?(1-k)*.35+k*u.getY(j):u.getY(j));return g}
 return {aperta,fronte(P,s,i,u,w){
  const [,foto,l]=NOMI[s][i],L=legni[l],ap=aperta(s,i),B=(m,x,y,z,a,b,c)=>P(m,bx(a,b,c),u+x,y,z),D=B
  const porta=ap?1.02:.62,cx=ap?0:w/2-.86   // la porta è al centro nelle botteghe aperte, di lato nelle altre
  // stipiti con cornice, architrave, insegna e cimasa
  for(const q of [-1,1]){D(L,q*(w/2-.13),2.05,.17,.3,4.1,.34);D(L,q*(w/2-.13),2.3,.35,.18,2.9,.05);D(marmo,q*(w/2-.13),.2,.2,.36,.4,.42);D(L,q*(w/2-.13),3.98,.24,.4,.2,.46);P(oro,cy(.045,.045,.03,14).rotateX(Math.PI/2),u+q*(w/2-.13),3.62,.36)}
  D(L,0,3.62,.17,w-.4,.62,.34);P(targa,ins(s,i,w-.72,.5),u,3.63,.352);D(L,0,4.1,.27,w+.1,.14,.54);B(oro,0,4.02,.45,w-.1,.025,.08);D(L,0,3.27,.2,w-.5,.1,.4);B(filo,0,3.2,.1,w-.8,.03,.05)
  const tratti=ap?[[-w/2+.28,-porta],[porta,w/2-.28]]:[[-w/2+.28,cx-porta]]
  for(const [a,b] of tratti){const x=(a+b)/2,q=b-a;D(L,x,.32,.2,q,.64,.4);for(let k=0,n=Math.max(1,Math.round(q/.85));k<n;k++){D(L,a+(k+.5)*q/n,.34,.41,q/n-.18,.36,.03);B(oro,a+(k+.5)*q/n,.34,.424,q/n-.3,.012,.012)}D(marmo,x,.665,.24,q+.02,.05,.5)
   if(ap){P(vetro,pl(q,2.5),u+x,1.95,.28)}else{P(merce[foto-1],quadro(q,2.5),u+x,1.95,.03);B(nero,a+.03,1.95,.15,.05,2.5,.24);B(nero,b-.03,1.95,.15,.05,2.5,.24);P(vetro,pl(q,2.5),u+x,1.95,.3)}
   for(const y of [.71,2.58,3.2])B(L,x,y,.31,q,.06,.07);for(const e of ap?[a+.03,b-.03]:[a+.03,(a+b)/2,b-.03])B(L,e,1.95,.31,.06,2.55,.07);if(!ap)for(let k=0;k<3;k++)P(oro,cy(.035,.05,.09,10),u+a+q*(k+.5)/3,3.13,.2)}
  if(!ap){ // porta chiusa: vetro con la bottega dietro, zoccolo di legno, maniglia d'ottone
   P(merce[foto-1],quadro(porta*2-.22,2.1,.36,.64),u+cx,1.95,.03);D(L,cx,.45,.1,porta*2-.1,.9,.12);D(L,cx,.47,.17,porta*2-.4,.5,.03);for(const q of [-1,1]){B(L,cx+q*(porta-.08),1.55,.12,.14,3.1,.16)}B(L,cx,3.05,.12,porta*2,.14,.16);B(L,cx,2.5,.12,porta*2,.07,.1);P(vetro,pl(porta*2-.26,2.1),u+cx,1.95,.13);P(oro,cy(.017,.017,.62,10),u+cx-porta+.24,1.28,.23);for(const y of [1.02,1.54])P(oro,cy(.012,.012,.08,8).rotateX(Math.PI/2),u+cx-porta+.24,y,.19);D(marmo,cx,.04,.24,porta*2+.1,.08,.5)}
 }}
}
