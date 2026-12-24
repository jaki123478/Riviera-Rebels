// Vita sul mare senza finestra: i delfini restano in acqua alta, gli stormi volano sopra le case, i fuochi partono all'ora giusta e scoppiano in alto.
import '../src/free.js' // ordine dei moduli come nel gioco
import {VITA,RAZZI,spettacolo,immergi,quotaDelfino} from '../src/vita.js'
import {gabbiano} from '../src/movimenti/stormo.js'
import {delfino} from '../src/movimenti/delfini.js'
import {scintilla} from '../src/movimenti/fuochi.js'
import {acque} from '../src/nuoto.js'
import {SURF,surfista} from '../src/vita.js'
import {BOE} from '../src/altrove.js'
import {YACHT,PANFILO,suBaia} from '../src/baia.js'
import {boa} from '../src/movimenti/boa.js'
let bene=0;const vero=(k,t)=>{if(!k)throw Error('NO: '+t);bene++}
const mare=acque().find(w=>w.tipo==='mare')
// 1. delfini: sempre in mare, lontani dalla riva e dai moli, musi nel verso giusto
{let male='',riva=99;for(let t=0;t<1100;t+=.5)for(let i=0;i<VITA.delfini;i++){const q=delfino(i,t);for(const [a,b] of [[0,0],[-9,0],[9,0],[0,-9],[0,9]])if(!mare.dentro(q.x+a,q.z+b))male=`${q.x.toFixed(0)},${q.z.toFixed(0)}`;const r=delfino(i,t+.4),dz=r.z-q.z;if(Math.abs(dz)>.5&&-Math.cos(q.a)*dz<0)male='muso al contrario a t='+t}vero(!male,'delfino fuori posto: '+male)}
{let su=-9,spruzzi=0;for(let t=0;t<9;t+=.01){const q=delfino(0,t);su=Math.max(su,q.y);spruzzi+=q.spruzzo}vero(su>2.1&&su<2.3,'salto alto '+su);vero(spruzzi>45&&spruzzi<75,'spruzzi '+spruzzi)}
// sotto le barche: giù prima che arrivino, mai fuori dall'acqua, poi tornano a saltare
{let g=0;for(let d=60;d>0;d-=3.5*.05)g=immergi(g,150,-200,[{x:150,z:-200+d,hl:5.7,v:3.5}],.05);vero(g===1&&quotaDelfino(2.2,1)<-3,'non si immerge '+g);for(let i=0;i<60;i++)g=immergi(g,150,-200,[],.05);vero(g===0&&quotaDelfino(2.2,0)===2.2,'non risale');let p=2.2;for(let k=0;k<=1.001;k+=.02){const y=quotaDelfino(2.2,k);vero(p-y<.25,'scatta giù');p=y}}
// 2. gabbiani: mai sotto i 14 metri, vicini al loro stormo
for(let i=0;i<VITA.uccelli;i++){let g=0,b=99;for(let t=0;t<400;t+=.5){const q=gabbiano(i,t);b=Math.min(b,q.y);g=Math.max(g,Math.hypot(q.x,q.z))}vero(b>14&&g<70,`gabbiano ${i}: ${b.toFixed(1)} m, raggio ${g.toFixed(0)}`)}
// 3. fuochi: orario, numero, altezza
vero(spettacolo(.5)<0&&Math.abs(spettacolo(22/24))<1e-9&&Math.abs(spettacolo(23.999/24)-39.98)<.01&&spettacolo(.01)>40&&spettacolo(.3)<0,'orario')
vero(RAZZI>=20&&RAZZI*VITA.razzo<=40.01,'razzi '+RAZZI)
{let alto=0,basso=999;for(let n=0;n<RAZZI;n++)for(let k=0;k<120;k+=7)for(let q=1.7;q<4.1;q+=.3){const u=scintilla(n,k,n*VITA.razzo+q);if(u){alto=Math.max(alto,u.p[1]);basso=Math.min(basso,u.p[1])}}vero(alto<105&&basso>15,`scintille fra ${basso.toFixed(0)} e ${alto.toFixed(0)} m`)}
// 4. windsurf: sempre in mare, lontani fra loro, dalle boe e dai delfini; muso nel verso giusto, vela senza scatti
{let fuori='',yacht=99,fra=99,boe=99,pesci=99,scatto=0,muso=1;for(let t=0;t<900;t+=.25){const P=Array.from({length:SURF.quanti},(_,k)=>{const q=surfista(k,t),r=surfista(k,t+.1),dx=r.x-q.x,dz=r.z-q.z;scatto=Math.max(scatto,Math.abs(r.vela-q.vela),Math.abs(r.piega-q.piega));muso=Math.min(muso,(Math.sin(q.a)*dx-Math.cos(q.a)*dz)/Math.hypot(dx,dz));return [SURF.x+q.x,SURF.z+q.z]});P.forEach(([x,z],k)=>{for(const d of [-3,3])if(!mare.dentro(x+d,z)||!mare.dentro(x,z+d))fuori=`${x.toFixed(0)},${z.toFixed(0)}`;for(let j=0;j<k;j++)fra=Math.min(fra,Math.hypot(x-P[j][0],z-P[j][1]));for(const [X,Z,s] of YACHT)yacht=Math.min(yacht,Math.hypot(x-X,z-Z)-5.75*s);for(const b of BOE)boe=Math.min(boe,Math.hypot(x-b.x,z-b.z));for(let i=0;i<VITA.delfini;i++){const q=delfino(i,t);pesci=Math.min(pesci,Math.hypot(x-q.x,z-q.z))}})}
 vero(!fuori,'windsurf fuori dal mare '+fuori);vero(fra>13,'windsurf vicini '+fra);vero(yacht>4,'windsurf sui velieri '+yacht);vero(boe>3.2,'windsurf sulle boe '+boe);vero(pesci>12,'windsurf sui delfini '+pesci);vero(scatto<.12,'vela a scatti '+scatto);vero(muso>.98,'windsurf di traverso '+muso)}
for(const [i,[x,z,s]] of YACHT.entries()){vero(mare.dentro(x,z)&&!suBaia(x-9,z)&&x>120,'veliero vicino a riva '+x+','+z);YACHT.slice(0,i).forEach(([X,Z,k])=>vero(Math.hypot(x-X,z-Z)>5.75*(s+k)+2,`velieri addosso ${x},${z} ${X},${Z}`))}
// lo yacht grande non tocca boe, velieri, rotta dei windsurf
{const da=(x,z)=>Math.hypot(Math.max(0,Math.abs(x-PANFILO.x)-PANFILO.hw),Math.max(0,Math.abs(z-PANFILO.z)-PANFILO.hl));for(const b of BOE)vero(da(b.x,b.z)>20,'yacht sulle boe');for(const [x,z,s] of YACHT)vero(da(x,z)>5.75*s+2,`yacht sul veliero ${x},${z}`);vero(PANFILO.x-PANFILO.hw>SURF.x+30,'yacht sui windsurf')}
// 5. boe: tutte in acqua alta, dondolano poco e la luce lampeggia
{for(const b of BOE)vero(mare.dentro(b.x,b.z)&&mare.dentro(b.x-6,b.z),'boa a riva '+b.x+','+b.z);let su=0,giu=0,acc=0;for(let t=0;t<200;t+=.05){const m=boa(t,3);su=Math.max(su,Math.abs(m.su));giu=Math.max(giu,Math.abs(m.rollio),Math.abs(m.beccheggio));acc+=m.luce}vero(su<.18&&giu<.17,'boa troppo mossa');vero(acc>350&&acc<450,'lampeggio '+acc)}
console.log('ok marevivo:',bene)
