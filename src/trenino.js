// Linea del Lago: treno sopraelevato fra la città e la campagna. Orario di Qwen (movimenti/marcia.js), porte e viaggiatori di DeepSeek R1, treno di Astra. Qui percorso, stazioni, ingombri e viaggio.
import {marcia} from './movimenti/marcia.js'
import {hill} from './hills.js'
import {edificio,piede} from './livelli.js'
import {giocata} from './casino.js'
/** asse del binario, piano del ferro, piano della banchina */
export const LINEA={x:-908,ferro:6.17,banchina:7.47,z0:-482,z1:482,w:2.3}
/** mezzo treno, posizione delle porte di ogni carrozza sul lato della banchina (metri dal centro del treno) */
export const TRENO={mezzo:37.2,passo:24.5,porte:[-31.05,-17.05,-7.45,7.45,17.05,31.05],pavimento:1.335}
/** stazioni da nord a sud; v = verso della strada più vicina, da dove salgono le scale */
export const FERMATE=[{nome:'Porta Nord',z:-424,v:1},{nome:'Porta Lago',z:52,v:-1},{nome:'Porta Sud',z:424,v:-1}]
export const BIGLIETTO=5,SOSTA=20,VEL=20,ACC=.95
const D=FERMATE.at(-1).z-FERMATE[0].z,GIRO=2*D,TAPPE=[...FERMATE.map(f=>f.z-FERMATE[0].z),...FERMATE.slice(1,-1).reverse().map(f=>GIRO-(f.z-FERMATE[0].z))]
const X=LINEA.x,Q=LINEA.banchina
/** banchina: dal binario verso la città; scala sul lato esterno, larga due metri */
export const BANCHINA={x0:X+1.56,x1:X+5.4,l:39},SCALA={x0:X+5.4,x1:X+7.6,su:24,pari:1.6,passo:.3}
const metà=4.02
/** misure della scala di una stazione, in metri di città: due rampe con un pianerottolo, sbarco in alto */
export const scale=FERMATE.map(f=>{
 const xm=(SCALA.x0+SCALA.x1)/2,z2=f.z+f.v*SCALA.su,n2=Math.round((Q-metà)/.168),z1=z2+f.v*n2*SCALA.passo,z0=z1+f.v*SCALA.pari
 let n1=20,zf=z0,g=0;for(let i=0;i<4;i++){zf=z0+f.v*n1*SCALA.passo;g=hill(xm,zf+f.v*.2);n1=Math.round((metà-g)/.168)}
 zf=z0+f.v*n1*SCALA.passo;return {f,xm,z2,z1,z0,zf,n1,n2,terra:g,metà}
})
const ord=(a,b)=>a<b?[a,b]:[b,a]
scale.forEach(s=>{
 const {f,z2,z1,z0,zf,n1,n2,terra}=s,[a,b]=ord(f.z-f.v*BANCHINA.l,Math.abs(zf-f.z)>BANCHINA.l?zf:f.z+f.v*BANCHINA.l),sb=ord(z2,z2-f.v*2.4),p1=ord(z1,z0)
 const rampa=(da,a,ya,yb,n)=>{const [p,q]=ord(da,a);return [SCALA.x0,SCALA.x1,p,q,da<a?ya:yb,da<a?yb:ya,'z',n]}
 s.e=edificio({x0:BANCHINA.x0-.6,x1:SCALA.x1+.05,z0:a-.05,z1:b+.05,terra:hill,soglia:3.2,
  piani:[[BANCHINA.x0-.6,BANCHINA.x1+.02,f.z-BANCHINA.l,f.z+BANCHINA.l,Q,.5],[SCALA.x0-.02,SCALA.x1,...sb,Q,.3],[SCALA.x0,SCALA.x1,...p1,metà,.3]],
  rampe:[rampa(zf,z0,terra,metà,n1),rampa(z1,z2,metà,Q,n2)]})
})
/** dov'è il treno: z del centro, velocità con segno, porte 0..1, stazione dove è fermo (−1 in viaggio), prossima stazione, secondi che mancano */
export const treno={t:9,z:FERMATE[0].z,v:0,porte:0,ferma:0,prossima:1,manca:0,verso:1,scatto:0,chi:null}
const staz=k=>k<FERMATE.length?k:2*(FERMATE.length-1)-k
export function stato(t,o={}){
 const m=marcia(t,GIRO,TAPPE,SOSTA,VEL,ACC),giu=m.s>D;o.z=FERMATE[0].z+(giu?GIRO-m.s:m.s);o.v=giu?-m.v:m.v;o.ferma=m.ferma<0?-1:staz(m.ferma);o.prossima=staz(m.prossima);o.manca=m.manca;o.porte=m.porte;o.dentro=m.ferma<0?-1:SOSTA-m.manca;o.verso=FERMATE[o.prossima].z>o.z?1:-1;return o
}
/** quanto manca perché il treno si fermi alla stazione i */
export function arrivo(i,t=treno.t){const o=stato(t);if(o.ferma===i&&o.manca>4)return 0;let q=t+o.manca;for(let k=0;k<8;k++){const p=stato(q+.05);if(p.ferma>=0){if(p.ferma===i)return q-t;q+=SOSTA}q+=stato(q+.05).manca+.05}return q-t}
const inX=x=>x>BANCHINA.x0-.7&&x<SCALA.x1+.3
/** stazione dove si trova chi gioca (sopra o sulle scale), −1 fuori */
export const qui=(x,z)=>inX(x)?FERMATE.findIndex(f=>Math.abs(z-f.z)<BANCHINA.l+4):-1
export const sulla=s=>{const i=qui(s.x,s.z);return i>=0&&piede.lv>0&&piede.y>Q-.4&&s.x<BANCHINA.x1+.4?i:-1}
/** avanza l'orologio: in rete è quello di tutti; da soli, se il treno è lontano da chi aspetta, si accorcia l'attesa */
export function muovi(dt,s,condiviso){
 if(condiviso!=null)treno.t=condiviso
 else{let k=1;if(s&&!treno.chi&&s.parked){const i=sulla(s);if(i>=0){const m=arrivo(i);k=m>26?1+3*Math.min(1,(m-26)/8):1}}treno.t+=dt*k}
 treno.condivisa=condiviso!=null;return stato(treno.t,treno)
}
/** la porta più vicina, o null: davanti alle porte della banchina */
export const porta=(s,i)=>{let m=null;for(const p of TRENO.porte){const z=FERMATE[i].z+p,d=Math.abs(s.z-z);if(d<1.5&&s.x<BANCHINA.x0+2&&(!m||d<m.d))m={z,d,p}}return m}
/** punto d'azione sulla banchina, o null */
export function postoMetro(s){
 const i=sulla(s);if(i<0)return null;const d=porta(s,i);if(!d)return null
 if(treno.ferma===i&&treno.porte>.6)return {act:'metro',costo:BIGLIETTO,i,label:'Sali sul treno per '+FERMATE[treno.prossima].nome+' · '+BIGLIETTO+' CR',x:s.x,z:s.z}
 const m=Math.ceil(arrivo(i));return {act:'metro',aspetta:1,label:m<1?'Il treno sta ripartendo':'Il treno arriva tra '+(m>59?Math.floor(m/60)+' min '+m%60:m)+' s',x:s.x,z:s.z}
}
/** posti dei viaggiatori nella carrozza di mezzo: [x, z dal centro, verso]; il primo è quello di chi gioca, al finestrino verso il lago */
export const POSTI=[[-1.043,-1.88,1],[-1.043,4.49,-1],[1.043,-2.79,1],[1.043,1.76,-1],[-.57,.85,-1],[.57,-9.16,1],[-1.043,9.95,-1],[1.043,10.86,-1]]
/** si sale: ci si siede al finestrino, si guarda dove si vuole; alle fermate si può scendere muovendosi, al capolinea si riparte nell'altro verso */
export function sali(s,i,{nap=()=>{},dopo=()=>{},dillo=()=>{},insieme=false}={}){
 if(treno.ferma!==i)return null
 let fine=false,visto=i,detto=0;giocata.chi=s;s.armed=0;nap();const [px,pz]=POSTI[0]
 // da soli si parte quasi subito
 if(!insieme&&treno.manca>6)treno.t+=treno.manca-6
 const giu=k=>{if(fine)return;fine=true;nap();if(s.act===act)s.act=null;treno.chi=null;const z=FERMATE[k].z+TRENO.porte[3];s.x=BANCHINA.x0+1.3;s.z=z;s.a=s.look=Math.PI/2;s.tilt=0;Object.assign(piede,{x:s.x,z:s.z,y:Q,lv:1});dopo(k,i)}
 const segui=()=>{act.x=s.x=X+px;act.z=s.z=treno.z+pz}
 const act=s.act=treno.chi={kind:'relax',treno:1,x:s.x,z:s.z,a:Math.PI,y:0,siede:0,t:0,v:0,gesto:null,libero:true,
  ferma(){if(act.t<1.2)return;if(treno.ferma>=0&&treno.porte>.3)giu(treno.ferma);else if(act.t>detto){detto=act.t+4;dillo('PROSSIMA FERMATA · '+FERMATE[treno.ferma>=0?treno.ferma:treno.prossima].nome.toUpperCase())}},
  passo(dt){act.t+=dt;segui();act.corsa=Math.abs(treno.v);if(treno.ferma>=0&&treno.ferma!==visto&&treno.porte>.5){visto=treno.ferma;dillo(FERMATE[visto].nome.toUpperCase()+' · MUOVITI PER SCENDERE',3.4)}else if(treno.ferma<0)visto=-1}}
 segui();s.look=-Math.PI/2;s.a=Math.PI;s.tilt=.04;return act
}
/** un altro giocatore che sta sul treno: dove va disegnato (x, y dei piedi, z), altrimenti null */
export function inViaggio(x,z,n=0){if(Math.abs(x-(X+POSTI[0][0]))>.12||Math.abs(z-treno.z)>TRENO.mezzo)return null;const [a,b]=POSTI[1+n%4];return {x:X+a,z:treno.z+b,y:LINEA.ferro+TRENO.pavimento}}
/** pilastri del viadotto, mai sulle strade che escono dalla città */
export const PILASTRI=(()=>{const L=[];for(let z=LINEA.z0+6;z<=LINEA.z1-5;z+=17.2){let q=z;for(const e of [-372,0,372])if(Math.abs(q-e)<8)q=e+(q<e?-8.4:8.4);L.push({x:X,z:q,y:hill(X,q)})}return L})()
/** pilastri delle banchine (lato città) */
export const COLONNE=FERMATE.flatMap(f=>[-33,-20,-7,7,20,33].map(d=>({x:X+3.9,z:f.z+d,y:hill(X+3.9,f.z+d)})))
/** dove non devono crescere alberi */
export const libero=(x,z,m=0)=>!(z>LINEA.z0-3-m&&z<LINEA.z1+3+m&&Math.abs(x-X)<LINEA.w+1.6+m)&&!FERMATE.some(f=>x>X&&x<SCALA.x1+2.5+m&&Math.abs(z-f.z)<BANCHINA.l+8+m)
/** ostacoli solidi nel formato di solid.js */
export function trenoSolids(box){
 const o=[],m=(x,z,w,l,e)=>o.push({...box(x,z,w,l),mat:'muro',...e})
 for(const p of PILASTRI)m(p.x,p.z,.95,.95,{lv:0});for(const p of COLONNE)m(p.x,p.z,.38,.38,{lv:0})
 for(const {f,z2,z1,zf} of scale){
  const c=f.z,l=BANCHINA.l,p=(a,b,x,w,e)=>m(x,(a+b)/2,w,Math.abs(b-a)/2,{mat:'ringhiera',...e})
  // banchina: porte di vetro sul binario, testate, parapetto dietro (aperto allo sbarco della scala)
  p(c-l,c+l,BANCHINA.x0-.02,.1,{lv:1});for(const e of [-1,1])m((BANCHINA.x0+BANCHINA.x1)/2,c+e*l,(BANCHINA.x1-BANCHINA.x0)/2,.1,{lv:1,mat:'ringhiera'})
  const s0=z2-f.v*2.4;p(c-f.v*l,s0,BANCHINA.x1,.09,{lv:1});p(z2,c+f.v*l,BANCHINA.x1,.09,{lv:1})
  // scala: fianchi pieni, pianerottolo in alto, sotto le rampe non si passa
  p(z2-f.v*2.4,zf,SCALA.x1+.04,.09);p(z2,zf,SCALA.x0-.04,.09,{lv:0});p(z1,zf,SCALA.x0-.04,.09,{lv:1})
  m((SCALA.x0+SCALA.x1)/2,s0,(SCALA.x1-SCALA.x0)/2,.09,{lv:1,mat:'ringhiera'});m((SCALA.x0+SCALA.x1)/2,(z1+s0)/2,(SCALA.x1-SCALA.x0)/2,Math.abs(z1-s0)/2,{lv:0})
  m((SCALA.x0+SCALA.x1)/2,zf+f.v*.5,.14,.14,{lv:0,only:'car'})
 }
 return o
}
