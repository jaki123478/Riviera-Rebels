// Scritte degli oggetti da strada (orari, mappa, insegne, schermi): un foglio solo con tutti i disegni e poche facce piatte per oggetto.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {tex,std} from '../cantiere.js'
import {seeded} from '../rnd.js'
const L=1024,F='Arial, Helvetica, sans-serif'
/** riquadri sul foglio: [x, y, larghezza, altezza] in punti */
const Q={bus:[0,0,250,250],orari:[0,256,300,500],mappa:[310,256,700,520],lettere:[260,0,240,160],altre:[510,0,240,160],tel:[260,170,480,80],schermo:[760,0,260,168],edicola:[0,784,700,100],gelati:[0,890,700,100],sosta:[760,174,180,76],p:[710,784,200,200]}
let foglio=null
function disegna(c){
 const r=seeded(41),q=(n,f)=>{const [x,y,w,h]=Q[n];c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);f(w,h);c.restore()},t=(s,x,y,px,col,al='center',peso='bold')=>{c.font=peso+' '+px+'px '+F;c.textAlign=al;c.textBaseline='middle';c.fillStyle=col;c.fillText(s,x,y)},b=(col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 b('#eeeade',0,0,L,L)
 q('bus',(w,h)=>{b('#f2f0ea',0,0,w,h);c.fillStyle='#1c4f9c';c.beginPath();c.roundRect(58,38,134,112,16);c.fill();b('#f2f0ea',72,56,106,44);b('#1c4f9c',122,56,6,44);for(const x of [82,168]){c.fillStyle='#f2f0ea';c.beginPath();c.arc(x,124,9,0,7);c.fill();b('#1c4f9c',x-9,146,18,18)}t('BUS',125,200,52,'#1c4f9c')})
 q('orari',(w,h)=>{b('#f6f3ea',0,0,w,h);b('#1c4f9c',0,0,w,64);t('ORARI',w/2,34,38,'#fff');[['1','LUNGOMARE · PORTO'],['4','CENTRO · STAZIONE'],['7','OSPEDALE · AEROPORTO']].forEach(([n,s],i)=>{const y=78+i*138;b(['#a3211c','#1f4a35','#b5762a'][i],12,y,38,38);t(n,31,y+20,28,'#fff');t(s,60,y+20,17,'#222','left');for(let k=0;k<4;k++)for(let j=0;j<6;j++){t(String(6+k*4+(j>>1)).padStart(2,'0')+':'+String(j%2*30+Math.floor(r()*28)).padStart(2,'0'),36+j*46,y+56+k*19,14,'#333','center','normal')}})})
 q('mappa',(w,h)=>{b('#efe9d8',0,0,w,h);b('#79b4cc',w*.8,0,w*.2,h);b('#ecd9a4',w*.775,0,w*.03,h);const X=i=>18+i*74,Y=j=>14+j*45;for(let i=0;i<7;i++)for(let j=0;j<10;j++){b(r()<.13?'#8fb878':r()<.12?'#e2b48f':'#dccfb4',X(i)+9,Y(j)+8,56,29)}for(let i=0;i<8;i++)b('#fff',X(i)-1,8,i===7?12:6,456);for(let j=0;j<11;j++)b('#fff',12,Y(j)-1,530,5);b('#a3211c',X(5)-6,Y(6)-8,16,16);t('SEI QUI',X(5)+48,Y(6),18,'#a3211c');t('MAR LIGURE',w*.9,h*.42,17,'#22586e');b('#1f4a35',0,h-50,w,50);t('RIVIERA · MAPPA DELLA CITTÀ',w/2,h-24,28,'#f3ecd6')})
 for(const [n,a,d] of [['lettere','PER LA','CITTÀ'],['altre','ALTRE','DESTINAZIONI']])q(n,(w,h)=>{b('#f4f1e8',0,0,w,h);t(a,w/2,54,30,'#a3211c');t(d,w/2,100,n==='altre'?28:38,'#a3211c')})
 q('tel',(w,h)=>{b('#f7f2e2',0,0,w,h);t('TELEFONO',w/2,h/2+2,58,'#a3211c')})
 q('schermo',(w,h)=>{b('#0f2f57',0,0,w,h);t('RICARICA',w/2,30,26,'#cfe4ff');c.fillStyle='#5fd08a';c.beginPath();c.moveTo(140,52);c.lineTo(106,104);c.lineTo(128,104);c.lineTo(116,142);c.lineTo(156,88);c.lineTo(133,88);c.closePath();c.fill();t('22 kW',216,150,20,'#cfe4ff')})
 q('edicola',(w,h)=>{b('#f3efe2',0,0,w,h);t('GIORNALI  ·  RIVISTE',w/2,h/2+3,56,'#1f4a35')})
 q('gelati',(w,h)=>{b('#f7efe4',0,0,w,h);t('GELATI ARTIGIANALI',w/2,h/2+3,58,'#a3211c')})
 q('sosta',(w,h)=>{b('#0f2f57',0,0,w,h);t('SOSTA 2 CR/h',w/2,h/2,24,'#cfe4ff')})
 q('p',(w,h)=>{b('#1c4f9c',0,0,w,h);t('P',w/2,h/2+8,170,'#fff')})
}
/** faccia col disegno n, larga w e alta h, rivolta a +z (o girata di ry); tonda = disco */
function faccia(n,w,h,x,y,z,ry=0,tonda){
 const g=(tonda?new T.CircleGeometry(w/2,24):new T.PlaneGeometry(w,h)).toNonIndexed(),u=g.attributes.uv,[a,b,c,d]=Q[n];for(let i=0;i<u.count;i++)u.setXY(i,(a+2+u.getX(i)*(c-4))/L,1-(b+2+(1-u.getY(i))*(d-4))/L)
 g.rotateY(ry);g.translate(x,y,z);return g
}
const PI=Math.PI,DOVE={
 fermata_bus:()=>[faccia('bus',.31,.31,2.25,2.5,.558,0,1),faccia('bus',.31,.31,2.25,2.5,.526,PI,1),faccia('orari',.26,.38,2.25,1.5,.5615),faccia('mappa',.52,.386,1.2,1.52,-.5135),faccia('orari',.27,.42,1.2,1.08,-.5135)],
 colonnina_ricarica:()=>[faccia('schermo',.268,.17,0,1.3,.1685)],
 pannello_mappa:()=>[faccia('mappa',1.07,.79,0,1.42,.0435),faccia('mappa',1.07,.79,0,1.42,-.0435,PI)],
 cassetta_posta:()=>[faccia('lettere',.148,.098,-.105,1.2,.1565),faccia('altre',.148,.098,.105,1.2,.1565)],
 cabina_telefono:()=>[faccia('tel',.7,.12,0,2.36,.538),faccia('tel',.7,.12,0,2.36,-.538,PI)],
 edicola:()=>[faccia('edicola',1.66,.22,0,2.2,1.1525)],
 chiosco_gelati:()=>[faccia('gelati',1.4,.2,0,.88,.4025),faccia('gelati',1.4,.2,0,.88,-.4025,PI)],
 parchimetro:()=>[faccia('sosta',.19,.1,0,1.38,.1465),faccia('p',.2,.2,0,1.74,.0115,0,1),faccia('p',.2,.2,0,1.74,-.0115,PI,1)]
}
/** [geometria, materiale] con le scritte dell'oggetto n, oppure null se non ne ha */
export function scritte(n){
 if(!DOVE[n])return null
 foglio??=std(0xd8d5cc,.55,0,{map:tex(L,L,disegna),polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});return [mergeGeometries(DOVE[n]()),foglio]
}
