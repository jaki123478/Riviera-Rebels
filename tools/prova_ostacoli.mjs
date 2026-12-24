// Collisioni con gli oggetti del verde: aiuole basse calpestabili a piedi e chiuse alle auto; siepi, sassi, paletti e letti di fiori fermano davvero
import '../src/free.js'
import {near,ground,park} from '../src/solid.js'
import {prati,ALTO} from '../src/prati.js'
import {LOTS,place,LAMPS} from '../src/distributori.js'
import {SCALO,RAMPA,PORTE} from '../src/aeroporto.js'
import {SIEPI,SASSI,PALETTI} from '../src/vesper.js'
import {PARCHI} from '../src/villadati.js'
for(const [u,v] of PARCHI)park(u,v,[])
let n=0;const vero=(c,t,...a)=>{n++;if(!c){console.log('NO:',t,...a);process.exitCode=1}}
const dentro=(x,z,chi)=>near(x,z,.3,chi).some(o=>{const c=Math.cos(o.a||0),s=Math.sin(o.a||0),dx=x-o.x,dz=z-o.z;return Math.abs(dx*c+dz*s)<o.hw&&Math.abs(dz*c-dx*s)<o.hl})
let passi=0,liberi=0
for(const c of prati())for(const q of c.letti){
 vero(dentro(q.x,q.z,'car'),'cordolo per le auto',q.x,q.z)
 vero(Math.abs(Math.max(...[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>ground(q.x,q.z)-ground(q.x+a*(q.hw+.4),q.z+b*(q.hl+.4))))-ALTO)<.08||q.hw<.9||q.hl<.9,'altezza della terra',q.x,q.z,ground(q.x,q.z),ground(q.x+q.hw+.4,q.z))
 for(let a=-q.hw+.3;a<=q.hw-.3;a+=.5)for(let b=-q.hl+.3;b<=q.hl-.3;b+=.5){passi++;if(!dentro(q.x+a,q.z+b,'foot'))liberi++}
}
vero(prati().length===5,'lotti con le aiuole',prati().length)
vero(liberi/passi>.9,'prati calpestabili',liberi,passi)
const V=LOTS.find(p=>p.kind==='vesper')
for(const [X,Z,w,d] of SIEPI)for(const k of [-.4,0,.4]){const [x,z]=place(V,X+(w>d?w*k:0),Z+(d>=w?d*k:0));for(const chi of ['foot','car'])vero(dentro(x,z,chi),'siepe del Vesper',chi,X,Z)}
for(const [X,Z] of SASSI){const [x,z]=place(V,X+1,Z+.9);vero(dentro(x,z,'foot'),'sassi',X,Z)}
for(const [X,Z] of PALETTI){const [x,z]=place(V,X,Z);vero(dentro(x,z,'foot'),'paletto',X,Z)}
// il vialetto resta libero, dal cancello alla porta
for(let Z=25;Z<41;Z++){const [x,z]=place(V,-11,Z);vero(!dentro(x,z,'car'),'vialetto del Vesper',Z)}
for(const [u,v] of PARCHI){for(const x of [-21,-13])for(const z of [11,18])vero(dentro(u+x,v+z,'foot'),'letto di fiori',u,v,x,z);for(const z of [9.4,12.2,16.8,19.6])vero(!dentro(u-17,v+z,'foot'),'passaggio fra i fiori',u,v,z)}
// ogni palma e ogni lampione dei piazzali ferma sia a piedi sia in auto
for(const p of [...LOTS,SCALO])for(const [t,L] of [['palma',p.palms||[]],['lampione',p.lamps||LAMPS]])for(const [X,Z,,y] of L){if((y??0)>1)continue;const [x,z]=place(p,X,Z);for(const chi of ['foot','car'])vero(dentro(x,z,chi),t+' '+p.kind,chi,X,Z)}
// aeroporto: mezzi di rampa, pilastri a V, porte libere
for(const [x,z] of RAMPA)vero(dentro(x,z,'foot'),'mezzo di rampa',x,z)
for(let X=-36;X<=36;X+=12)vero(dentro(...place(SCALO,X,29.9),'foot'),'pilastro',X)
for(const X of PORTE)for(let Z=24;Z<29;Z+=.5)vero(!dentro(...place(SCALO,X+.6,Z),'foot'),'porta dell\'aerostazione',X,Z)
// la vasca della Piazza Grande è chiusa tutt'intorno, senza spigoli scoperti
{const P=LOTS.find(p=>p.kind==='piazza');for(let i=0;i<64;i++){const t=i*Math.PI/32;vero(dentro(...place(P,Math.cos(t)*7.6,10+Math.sin(t)*7.6),'foot'),'vasca',i);vero(!dentro(...place(P,Math.cos(t)*8.4,10+Math.sin(t)*8.4),'foot'),'giro della vasca',i)}}
{const C=LOTS.find(p=>p.kind==='casino');for(const s of [-1,1])vero(dentro(...place(C,s*25,21.4),'foot'),'fioriera del casinò',s)}
if(!process.exitCode)console.log('ok ostacoli:',n,'prati liberi',(100*liberi/passi).toFixed(0)+'%')
