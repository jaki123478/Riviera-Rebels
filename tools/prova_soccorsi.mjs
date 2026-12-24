// Soccorsi: il 118 raccoglie il ferito e lo porta via, i pompieri spengono l'auto; nessuno attraversa muri, passanti o carrozzerie.
import {Drive} from '../src/free.js'
import {near} from '../src/solid.js'
import {giro,lungo,spegne} from '../src/soccorsi.js'
import {park} from '../src/solid.js'
import {PARCHI} from '../src/villadati.js'
for(const [u,v] of PARCHI)park(u,v,[])
let n=0;const vero=(c,t,...a)=>{n++;if(!c){console.log('NO:',t,...a);process.exitCode=1}}
let seme=7;Math.random=()=>(seme=(seme*16807)%2147483647)/2147483647
const DT=1/30,tocca=u=>near(u.x,u.z,.9,'car').filter(o=>{const c=Math.cos(o.a||0),s=Math.sin(o.a||0),dx=u.x-o.x,dz=u.z-o.z;return Math.abs(dx*c+dz*s)<o.hw+.6&&Math.abs(dz*c-dx*s)<o.hl+.6}).length
function scena(nome,x,z,prepara,tipo,fine){
 const s=new Drive();s.fx=()=>{};s.x=x;s.z=z;s.parked={x:x+3,z:z+9,a:0,v:0,turn:0,vx:0,boost:false,drift:false};s.a=s.look=0
 for(let i=0;i<60;i++)s.step(DT,{})
 const o=prepara(s),u=s.soccorsi.find(q=>q.tipo===tipo);let fasi='',muri=0,arrivo=0,opera=0,vmax=0,vicini=9,parla='',strappo=0,quando=0,era=null
 for(let i=0;i<30*170;i++){
  s.x=x;s.z=z;s.stars=0;s.hp=Math.max(s.hp,20);s.step(DT,{});if(s.notice!==parla){parla=s.notice}
  if(!fasi.endsWith(u.fase))fasi+='>'+u.fase
  if(u.fase==='arriva'&&!arrivo)arrivo=i*DT
  if(u.fase==='opera'){if(!opera)opera=i*DT;for(const g of u.gente)if(g.fuori){if(era?.has(g)){const q=era.get(g);const w=Math.hypot(g.x-q[0],g.z-q[1])/DT;if(w>strappo){strappo=w;quando=u.t}}}era=new Map(u.gente.filter(g=>g.fuori).map(g=>[g,[g.x,g.z]]))}
  if(u.active&&u.fase==='arriva'){vmax=Math.max(vmax,u.v);if(tocca(u))muri++}
  if(u.fase==='libera'&&/via/.test(fasi))break
 }
 console.log(nome.padEnd(26),fasi,'| parte',arrivo.toFixed(0)+'s','opera',opera.toFixed(0)+'s','vmax',vmax.toFixed(0),'strappo',strappo.toFixed(1),'a',quando.toFixed(1))
 vero(/opera>via/.test(fasi),nome,'non ha finito',fasi,Math.hypot(u.x-x,u.z-z).toFixed(0));vero(muri<4,nome,'passa nei muri',muri);vero(strappo<4.6,nome,'qualcuno scatta',strappo.toFixed(1));fine(s,o,u)
}
const ferito=(dx,dz,morto=true)=>s=>{const p=s.peds[3];Object.assign(p,{placed:true,x:s.x+dx,z:s.z+dz,a:1.1,down:40,dead:morto,grave:!morto,y:0,up:0,kx:0,kz:0,fallDir:1,look:p.look});p.nome='F';return p}
const curato=(s,p,u)=>vero(!p.dead,'il ferito resta a terra')
scena('viale (−124,−310)',-124+9,-310,ferito(3,-6),'ambulanza',curato)
scena('incrocio (−372,−124)',-372+10,-124+10,ferito(-5,-4,false),'ambulanza',curato)
scena('lungomare (0,60)',9,60,ferito(-1,8),'ambulanza',curato)
scena('campagna',-1230,152,ferito(4,-3),'ambulanza',curato)
const brucia=s=>{const t=s.traffic.filter(t=>t.loop).sort((a,b)=>Math.hypot(a.x-s.x,a.z-s.z)-Math.hypot(b.x-s.x,b.z-s.z))[0];Object.assign(t,{burnt:true,ko:true,hp:0,free:{vx:0,vz:0,w:0,rest:0}});return t}
const spenta=(s,t)=>vero(t.spento||!t.burnt,'il fuoco non è spento')
scena('auto in fiamme (−248,62)',-248+9,62,brucia,'pompieri',spenta)
scena('auto in fiamme (−620,300)',-620+9,300,brucia,'pompieri',spenta)
// il giro a piedi non entra mai nella carrozzeria del mezzo
for(const a of [0,.7,2.2,-1.9])for(let q=0;q<24;q++){const u={x:0,z:0,a,corpo:{hw:1.02,hl:3}},r=5.5+q%3*3,X=Math.sin(q*.262)*r,Z=Math.cos(q*.262)*r,g=giro(u,X,Z);let dentro=0;for(let k=0;k<=60;k++){const [x,z]=lungo(g,k/60),f=x*Math.sin(a)-z*Math.cos(a),l=x*Math.cos(a)+z*Math.sin(a);if(Math.abs(f)<3.1&&Math.abs(l)<1.2)dentro++}vero(!dentro,'giro dentro al mezzo',a,q,dentro)}
{const f=spegne(12);vero(f.acqua===1&&f.va===1&&spegne(28).fine===1,'tempi dei pompieri')}
console.log(process.exitCode?'':'soccorsi ok '+n)
