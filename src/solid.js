// Tutto ciò che in città è solido: palazzi, negozi, lampioni, palme, semafori, benzinai, ringhiere.
// Sono rettangoli allineati alla strada {x,z,hw,hl}: `only` limita un ostacolo alle auto o a chi va a piedi.
import {D,XL,N,S} from './free.js'
import {places,stations} from './town.js'
import {street} from './street.js'
import {OSTACOLI} from './villadati.js'
import {villaModernaSolids} from './montavilla.js'
import {officinaSolids} from './officine.js'
import {monacoSolids} from './concessionario.js'
import {rivieraSolids} from './motosalone.js'
import {chiesaSolids} from './chiesa.js'
import {bancaSolids} from './banca.js'
import {kfcSolids} from './pollo.js'
import {grigliaSolids} from './griglia.js'
import {fitnessSolids} from './fitness.js'
import {mercatoSolids} from './mercato.js'
import {ospedaleSolids} from './ospedale.js'
import {casaSolids} from './casa.js'
import {SCALO,VIA,QUOTA,suScalo,scaloSolids,campoSolids} from './aeroporto.js'
import {autoportoSolids} from './camion.js'
import {piede,livello} from './livelli.js'
import {PANFILO,suBaia,quotaBaia,guado,fondale,tagliati,baiaSolids,ristoroSolids,RISTORO,VARCHI,Z0 as BZ0,Z1 as BZ1} from './baia.js'
import {SOLIDI} from './luoghinuovi.js'
import {casinoSolids,rialzo} from './casino.js'
import {plazaAt,plazaSolids,gateway,place,LAMPS} from './distributori.js'
import {JETTY} from './rides.js'
import {prati,terriccio} from './prati.js'
import {TERRAZZA,terrazzaSolids} from './lungomare.js'
import {MOLO,moloSolids} from './ottovolante.js'
import {quotaArena} from './arena.js'
import {moliSolids} from './porti.js'
import {kartSolids} from './kartodromo.js'
import {trenoSolids} from './trenino.js'
import {portoSolids} from './porto.js'
import {roomSolids,FACE,DEPTH,HALF} from './rooms.js'
import {paliCartelli} from './cartelli.js'
import {ingombriFunivia,piano as pianoFunivia} from './funivia.js'
import {countrySolids,hill,sulPonte,sotto,PORTA,EXITS,GAP} from './hills.js'
import {dentro,oltre,quarto,SPIGOLI,SPIGOLO,ROTONDE} from './incroci.js'
import {PESI,spinti} from './urti.js'
const parks=new Map(),CELL=16
let grid=null
const box=(x,z,hw,hl,only)=>({x,z,hw,hl,a:0,m:1e9,vx:0,vz:0,w:0,only,thin:Math.min(hw,hl)<.3&&Math.max(hw,hl)<.6})
/** vero se nel punto c'è già un negozio o un benzinaio: lì niente palme o lampioni */
export const taken=(x,z)=>places.some(p=>x>p.x0-1&&x<p.x1+1&&z>p.z0-1&&z<p.z1+1||p.room&&Math.abs(z-p.z)<3&&(x-p.sx)*p.dir>11&&(x-p.sx)*p.dir<FACE)||gateway(x,z)||stations.some(s=>!s.plaza&&Math.abs(x-s.sx-s.dir*8.6)<4.2&&Math.abs(z-s.z)<9)
/** l'isolato al centro (u,v) è un parco: niente palazzo, solo gli alberi [x,z,raggio] */
/** stanze scavate nell'isolato di centro (u,v) */
export const roomsIn=(u,v)=>places.filter(p=>p.room&&Math.abs((p.x0+p.x1)/2-u)<45&&Math.abs(p.z-v)<45)
/** il palazzo pieno di centro (u,v) e semilato h tolte le stanze: rettangoli [x,z,semix,semiz] */
export function carve(u,v,h){
 const R=roomsIn(u,v);if(!R.length)return [[u,v,h,h]]
 const dep=s=>R.some(p=>p.dir===-s)?FACE+DEPTH+.1-(D/2-h):0,l=dep(-1),r=dep(1),o=[[u+(l-r)/2,v,h-(l+r)/2,h]]
 for(const [s,w] of [[-1,l],[1,r]])if(w){
  let z=v-h;for(const p of [...R.filter(p=>p.dir===-s).sort((a,b)=>a.z-b.z),null]){const e=p?p.z-HALF-.15:v+h;if(e>z)o.push([u+s*(h-w/2),(z+e)/2,w/2,(e-z)/2]);if(p)z=p.z+HALF+.15}
 }
 return o
}
const anchored=[]
/** cose grandi che si muovono e contro cui si sbatte (aerei che rullano): stessa forma degli ostacoli, le aggiorna chi le muove */
export const mobili=[]
/** lampioni abbattuti: chiave → {x,z,dx,dz,t}; quelli caduti non fermano più nessuno */
/** piazzale delle auto del ristorante sulla spiaggia, tra queste due z */
const PIAZZALE=[-441.5,-398.5]
export const felled=new Map()
/** barche a vela all'ancora [x,z,grandezza]: chi naviga ci sbatte */
export function moor(spots){anchored.length=0;for(const [x,z,k] of spots)anchored.push(box(x,z,2.2*k,2.2*k,'car'));grid=null}
export function park(u,v,trees,giochi=[]){parks.set(u+','+v,Object.assign(trees.slice(),{giochi}));grid=null}
function list(){
 const o=[],as=(mat,b)=>Object.assign(b,{mat}),palme=p=>{for(const [X,Z,s=1] of p.palms||[]){const [a,c]=place(p,X,Z);if(!o.some(q=>Math.abs(q.x-a)<.05&&Math.abs(q.z-c)<.05))o.push(as('albero',box(a,c,.3*s,.3*s)))}},pole=(x,z,r)=>{if(!taken(x,z))o.push(as(r>.2?'albero':'palo',box(x,z,r,r)))}
 for(let x=XL;x<=0;x+=D)for(let z=N;z<=S;z+=D){
  if(x<0&&z<S){
   const u=x+D/2,v=z+D/2,p=parks.get(u+','+v),fuel=plazaAt(u,v)
   if(fuel){({officina:officinaSolids,monaco:monacoSolids,casino:casinoSolids,riviera:rivieraSolids,chiesa:chiesaSolids,banca:bancaSolids,pollo:kfcSolids,griglia:grigliaSolids,fitness:fitnessSolids,mercato:mercatoSolids,ospedale:ospedaleSolids,casa:casaSolids,...SOLIDI}[fuel.kind]||plazaSolids)((X,Z,hx,hz,only,lv,giro)=>{const b=box(...place(fuel,X,Z),hz,hx,only);b.lv=lv;if(giro){b.a=-giro;const s=Math.abs(Math.sin(giro)),c=Math.abs(Math.cos(giro));b.ex=b.hw*c+b.hl*s;b.ez=b.hw*s+b.hl*c}o.push(b)},fuel);for(const [X,Z] of fuel.lamps||LAMPS){const [a,c]=place(fuel,X,Z);for(const q of o)if(q.x===a&&q.z===c)q.lamp=Math.round(a*10)+','+Math.round(c*10)}palme(fuel)}
   else if(p){for(const {x,z,w,d} of p.giochi)o.push(as('ringhiera',box(u+15+x,v+9+z,w/2,d/2)));for(const [tx,tz,r] of p)o.push(as('albero',box(tx,tz,r,r)));for(const [X,Z,a,b] of OSTACOLI)o.push(box(u+X,v+Z,a,b))}else if(roomsIn(u,v).length){o.push(box(u,v,44.9,44.9,'car'));for(const q of carve(u,v,44.9))o.push(box(...q,'foot'))}else o.push(box(u,v,44.9,44.9))
  }
  for(let axis=0;axis<2;axis++){
   if(axis?x===0:z===S)continue
   for(const s of [-1,1]){
    for(let n=0;n<4;n++){const a=24+n*25;pole(axis?x+a:x+13.8*s,axis?z+13.8*s:z+a,.24)}
    {const a=axis?x+42:x+12.6*s,c=axis?z+12.6*s:z+42;if(!taken(a,c))o.push({...box(a,c,.13,.13),mat:'palo',lamp:Math.round(a*10)+','+Math.round(c*10)})}
    pole(axis?x+(s>0?D-15.3:15.3):x+13.1*s,axis?z+13.1*s:z+(s>0?15.3:D-15.3),.12)
   }
  }
 }
 // Faro sull'isolotto al largo
 for(const [x,z,w,d,mat] of [
  [0,0,6.68,6.68,'muro'],
  [-9,-1,10.24,7.24,'muro'],
  [-9,3.45,3.54,1.96,'muro'],
  [-15.53,.1,.38,12.3,'metallo'],
  [-9.57,-6.05,12.3,.38,'metallo'],
  [-13.02,6.15,5.4,.38,'metallo'],
  [-5.47,6.15,4.52,.38,'metallo'],
  [-3.39,4.85,.38,2.94,'metallo']
 ])o.push({...box(114+x,310+z,w/2,d/2),mat})
 // ringhiere tutto intorno
 // sul lungomare c'è un varco: di lì si va a piedi sul pontile
 for(const [a,b] of [[N-24,BZ0],...tagliati(BZ1,TERRAZZA.z0),[TERRAZZA.z1,MOLO.z0],[MOLO.z1,JETTY.z-JETTY.hw],...tagliati(JETTY.z+JETTY.hw,S+24)])o.push(as('ringhiera',box(17.74,(a+b)/2,3,(b-a)/2)))
 // davanti alla baia le auto si fermano alla balaustra, a piedi si passa dai varchi
 // davanti al ristorante della spiaggia la barriera delle auto si apre sul varco e gira attorno al piazzale
 for(const [a,b] of [[BZ0,PIAZZALE[0]],[PIAZZALE[1],BZ1]])o.push(as('ringhiera',box(17.74,(a+b)/2,3,(b-a)/2,'car')));for(const z of PIAZZALE)o.push(as('ringhiera',box(22,z,4.6,.3,'car')));for(const [a,b] of [[PIAZZALE[0],-433],[-409,PIAZZALE[1]]])o.push(as('ringhiera',box(15,(a+b)/2,.3,(b-a)/2,'car')));o.push(as('ringhiera',box(26.4,(PIAZZALE[0]+PIAZZALE[1])/2,.3,(PIAZZALE[1]-PIAZZALE[0])/2,'car')));for(const [a,b] of tagliati(BZ0-3,BZ1+3))o.push(box(15,(a+b)/2,.28,(b-a)/2,'foot'));for(const [a,b] of VARCHI)for(const z of [a,b])o.push(box(15,z,.32,.32,'foot'))
 baiaSolids((x,z,w,d)=>o.push(w>2.3&&w===d?{...box(x,z,w,d),mat:'muro'}:box(x,z,w,d,'foot')));ristoroSolids((X,Z,hx,hz,only,lv)=>{const b=box(...place(RISTORO,X,Z),hz,hx,only);b.lv=lv;o.push(b)})
 o.push(box(17.74,JETTY.z,3,JETTY.hw,'car'),box((JETTY.x0+JETTY.x1)/2,JETTY.z,(JETTY.x1-JETTY.x0)/2,JETTY.hw,'car'),...anchored,{...box(PANFILO.x,PANFILO.z,4.35,21),mat:'metallo'})
 terrazzaSolids((x,z,w,d,only)=>o.push(as('ringhiera',box(x,z,w,d,only))));moliSolids((x,z,w,d,only)=>o.push(as('ringhiera',box(x,z,w,d,only))));moloSolids((x,z,w,d,only)=>o.push(as('ringhiera',box(x,z,w,d,only))))
 o.push(as('muro',box(31,-350,13,14.5)))
 kartSolids((x,z,w,d,a,only,mat,ex,ez)=>o.push({...box(x,z,w,d,only),a,mat,...(ex&&{ex,ez})}))
 for(const s of [-1,1])for(const t of [-1,1])o.push(as('metallo',box(33+s*6.5,-350+t*7,.65,1.8)))
 portoSolids((x,z,w,d,only)=>o.push(box(x,z,w,d,only)))
 o.push({...box(-582,850,1.22,2.95),mat:'metallo'},
        {...box(-582,845.75,.39,1.55),mat:'metallo'},
        {...box(-582,843.82,.48,.85),mat:'metallo'})
 o.push({...box(43,111.865,2.25,7.155),mat:'metallo'},{...box(48,114.8,1.47,3.71),mat:'metallo'})
 // aiuole basse: cordolo solo per le auto (tronchi e cespugli li mette hills.js)
 for(const c of prati())for(const q of c.letti)o.push(box(q.x,q.z,q.hw,q.hl,'car'))
 villaModernaSolids((x,z,hw,hl)=>o.push(as('muro',box(x,z,hw,hl))))
 // a ovest il muretto ha tre varchi verso la campagna: segnati in hills.js con alberi, case e guardrail
 for(const [x,z,r] of paliCartelli())o.push({...box(x,z,r,r),mat:'palo'})
 for(const q of [...countrySolids(box),...ingombriFunivia(box),...trenoSolids(box)]){if(q.a){const s=Math.abs(Math.sin(q.a)),c=Math.abs(Math.cos(q.a));q.ex=q.hw*c+q.hl*s;q.ez=q.hw*s+q.hl*c}o.push(q)}
 // a nord il parapetto si apre dove parte il ponte
 for(const [a,b] of [[XL-24,PORTA.x-PORTA.w],[PORTA.x+PORTA.w,24]])o.push(as('ringhiera',box((a+b)/2,N-17.74,(b-a)/2,3)))
 // spigoli tondi della città e pietre in mezzo alle rotatorie
 for(const [x,z,a0] of SPIGOLI)for(const q of quarto(x,z,a0,SPIGOLO.parapetto-.26,3,1,5))o.push(as('ringhiera',{...box(q.x,q.z,q.hw,q.hl),...q}))
 for(const q of ROTONDE)for(const a of [0,Math.PI/4])o.push(as('muro',{...box(q.x,q.z,3.1,3.1),a,ex:4.4,ez:4.4}))
 // a sud la ringhiera si apre sulla strada dell'aeroporto
 for(const [a,b] of [[XL-24,VIA.x-VIA.w],[VIA.x+VIA.w,24]])o.push(as('ringhiera',box((a+b)/2,S+17.74,(b-a)/2,3)))
 scaloSolids((X,Z,hx,hz,only,lv)=>{const b=box(...place(SCALO,X,Z),hz,hx,only);b.lv=lv;o.push(b)});palme(SCALO);campoSolids(box,(mat,b)=>o.push(as(mat,b)));autoportoSolids(box,(mat,b)=>o.push(as(mat,b)))
 for(const [i,p] of places.entries()){
  if(p.room){for(const q of roomSolids(p)){const b=box(q.x,q.z,q.hw,q.hl,'foot');b.thin=!!q.low;o.push(b)}continue}
  const mx=(p.x0+p.x1)/2,w=(p.x1-p.x0)/2,front=p.dir>0?p.x0:p.x1,back=p.dir>0?p.x1:p.x0
  o.push(box(mx,p.z,w,6.2,'car'),box(back,p.z,.15,6.2,'foot'),box(back-p.dir*1.45,i?p.z:p.z+3.4,.58,i?2.2:1.7,'foot'))
  for(const s of [-1,1])o.push(box(mx,p.z+s*6.2,w,.08,'foot'),box(front,p.z+s*4.25,.1,2,'foot'))
 }
 o.push({...box(15.65,51,1,1.5),mat:'legno'})
 for(const q of street())if(q.hw){const b=box(q.x,q.z,q.hw,q.hl);if(PESI[q.m])b.prop=q;else b.mat='palo';o.push(b)}
 for(const s of stations){
  if(s.plaza)continue
  const x=s.sx+s.dir*8.6,at=(dx,dz,hw,hl)=>o.push(box(x+s.dir*dx,s.z+s.dir*dz,hw,hl))
  for(const z of [-5,5])at(2.2,z,.2,.2)
  for(const z of [-2.4,2.4])at(1.2,z,.4,.5)
  at(2.6,8.4,.11,.11)
 }
 return o
}
function build(){
 grid=new Map()
 for(const o of list())for(let w=o.ex??o.hw,l=o.ez??o.hl,i=Math.floor((o.x-w)/CELL);i<=Math.floor((o.x+w)/CELL);i++)for(let j=Math.floor((o.z-l)/CELL);j<=Math.floor((o.z+l)/CELL);j++){
  const k=i*4096+j;grid.get(k)?.push(o)??grid.set(k,[o])
 }
}
/** ostacoli entro r metri da (x,z) per un'auto ('car') o per chi va a piedi ('foot') */
export function near(x,z,r,who){
 if(!grid)build()
 const out=[]
 for(let i=Math.floor((x-r)/CELL);i<=Math.floor((x+r)/CELL);i++)for(let j=Math.floor((z-r)/CELL);j<=Math.floor((z+r)/CELL);j++)
  for(const o of grid.get(i*4096+j)||[])if((!o.only||o.only===who)&&(o.lv==null||o.lv===piede.lv)&&!(o.sopra&&sotto.v)&&!(o.lamp&&felled.has(o.lamp))&&!(o.prop&&spinti.has(o.prop))&&Math.abs(o.x-x)<(o.ex??o.hw)+r&&Math.abs(o.z-z)<(o.ez??o.hl)+r&&!out.includes(o))out.push(o)
 for(const o of mobili)if((!o.only||o.only===who)&&Math.abs(o.x-x)<(o.ex??o.hw)+r&&Math.abs(o.z-z)<(o.ez??o.hl)+r)out.push(o)
 return out
}
/** distanza libera da (x,z) nella direzione (fx,fz), al massimo max; thin=false ignora i pali e i cancelli che si scavalcano (basso, segnato da scavalco.js); seduto=true ignora il tavolo e la sedia che si stanno usando */
export function ray(x,z,fx,fz,max,thin=true,who='foot',seduto=false){
 let best=max
 for(const o of near(x+fx*max/2,z+fz*max/2,max/2+1,who)){
  if(o.a||!thin&&(o.thin||o.basso))continue
  if(seduto&&Math.max(o.hw,o.hl)<=1.7&&Math.min(o.hw,o.hl)<=.8&&Math.abs(o.x-x)<o.hw+1.1&&Math.abs(o.z-z)<o.hl+1.1)continue
  let a=0,b=best,ok=true
  for(const [p,d,c,h] of [[x,fx,o.x,o.hw],[z,fz,o.z,o.hl]]){
   if(Math.abs(d)<1e-6){if(Math.abs(p-c)>h)ok=false;continue}
   const t=(c-h-p)/d,u=(c+h-p)/d;a=Math.max(a,Math.min(t,u));b=Math.min(b,Math.max(t,u))
  }
  if(ok&&a<b&&a<best)best=a
 }
 return best
}
/** vero nei parchi della città */
export const prato=(x,z)=>grass(x,z)
const grass=(x,z)=>parks.has((Math.floor(x/D)*D+D/2)+','+(Math.floor(z/D)*D+D/2))
/** altezza del suolo: strada 0, marciapiede, parco; il cordolo è una piccola rampa */
export function ground(x,z){
 if(x<XL-11.8&&(x<XL-18||EXITS.some(e=>Math.abs(z-e)<GAP)))return livello(x,z)??pianoFunivia(x,z)??hill(x,z)
 if(z>S+11.8&&suScalo(x,z)){
  const q=livello(x,z);if(q!=null)return q
  // la strada d'accesso è bassa come le altre, con il suo cordolo; in fondo sale sul piazzale
  return Math.min(1,Math.max((Math.abs(x-VIA.x)-VIA.w)/.4,(z-VIA.z1)/4,0))*QUOTA
 }
 if(z<N-11.8){const p=sulPonte(x,z);if(p)return p.y}
 if(x>17.6&&guado(x,z))return fondale(x,z)
 if(x>17.6&&suBaia(x,z))return livello(x,z)??quotaBaia(x,z)
 {const f=oltre(x,z)+.2;if(f>0)return Math.min(1,f/.4)*.215}
 {const q=rialzo(x,z)??quotaArena(x,z)??livello(x,z);if(q!=null)return q}
 const h=grass(x,z);if(places.some(p=>p.room&&x>=p.x0&&x<=p.x1&&z>=p.z0&&z<=p.z1))return .28
 const e=12+dentro(x,z)
 if(e<11.8){for(const o of ROTONDE){const d=Math.hypot(x-o.x,z-o.z);if(d<o.r)return Math.min(1,(o.r-d)/.35)*.14}return 0}
 return terriccio(x,z)+Math.min(1,(e-11.8)/.4)*.23+(e>12.5?.035:0)+(h&&e>16?Math.min(1,(e-16)/.3)*.105:0)
}
