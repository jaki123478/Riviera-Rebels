// Vita sul mare senza finestra: i delfini restano in acqua alta, gli stormi volano sopra le case, i fuochi partono all'ora giusta e scoppiano in alto.
import '../src/free.js' // ordine dei moduli come nel gioco
import {VITA,RAZZI,spettacolo,immergi,quotaDelfino} from '../src/vita.js'
import {gabbiano} from '../src/movimenti/stormo.js'
import {delfino} from '../src/movimenti/delfini.js'
import {scintilla} from '../src/movimenti/fuochi.js'
import {acque} from '../src/nuoto.js'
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
console.log('ok marevivo:',bene)
