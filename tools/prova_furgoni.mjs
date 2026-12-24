// Furgoni: il portellone si apre e si chiude, i pacchi entrano ed escono, uguale per tutti i modelli. node tools/prova_furgoni.mjs
import {Drive} from '../src/free.js'
import {FURGONI,VANO,POSTI,PACCHI,PILE,mondo,locale,puntoFurgone,usaFurgone,daChiudere,dietro,posto,angolo} from '../src/furgone.js'
import {FURGONI_FERMI} from '../src/bottino.js'
import {interact,spotHere} from '../src/town.js'
import {trainStep} from '../src/train.js'
import {near} from '../src/solid.js'
const solids=near
let male=0;const ok=(n,c,t='')=>{if(!c)male++;console.log(c?'ok ':'NO ',n,t)},dt=1/60
const un=(s,i={})=>{s.step(dt,s.act?{}:i);if(s.act)trainStep(s,{},dt)},passi=(s,n,i={})=>{for(let k=0;k<n;k++)un(s,i)},finito=s=>{let k=0;while(s.act&&k<900){un(s);k++}return k/60}
const nuovo=()=>{const s=new Drive(()=>{});s.fx=n=>s.suoni.push(n);s.suoni=[];s.peds=[];s.traffic&&(s.traffic.length=0);s.stars=0;s.jump=s.up=0;return s}
/** a piedi dietro al furgone fermo */
const davanti=(kind,x=0,z=.9)=>{const s=nuovo(),q=s.fleet.find(q=>q.ride.kind===kind);s.fleet=[q];s.parked={x:q.x+40,z:q.z+40,a:0,v:0,turn:0,vx:0};[s.x,s.z]=mondo(q,x,FURGONI[kind].dietro+z);s.a=s.look=q.a;s.pacchi=[];passi(s,2);return {s,q}}
for(const k of Object.keys(FURGONI)){
 const {s,q}=davanti(k),r=q.ride;let p=puntoFurgone(s)
 ok(k+': dietro si può aprire',p?.fai==='apri'&&spotHere(s)?.fai==='apri',p?.label)
 usaFurgone(s,p);const t=finito(s);passi(s,90);ok(k+': le due ante si spalancano',r.cassone.dx===1&&r.cassone.sx===1&&t<7,t.toFixed(1)+' s')
 // carico completo e scarico
 let n=0;for(let i=0;i<POSTI+1;i++){[s.x,s.z]=mondo(q,.2,FURGONI[k].dietro+.8);s.pacco=i%3;s.act=null;p=puntoFurgone(s);if(p.fai!=='carica')break;usaFurgone(s,p);finito(s);n++}
 ok(k+': ci stanno '+POSTI+' pacchi',n===POSTI&&r.cassone.pacchi.length===POSTI&&p.fai==='posa',n+' · '+p.label);s.pacco=null;s.pacchi=[]
 passi(s,60);const alti=r.cassone.pacchi.map((q,i)=>{const [x,y,z]=posto(r.cassone.pacchi,i,2);return [Math.abs(x)+PACCHI[q.t][0]/2,y+PACCHI[q.t][1],2-z+PACCHI[q.t][2]/2,2-z-PACCHI[q.t][2]/2]})
 ok(k+': i pacchi restano dentro il vano',alti.every(([x,y,z,b])=>x<VANO.w-.05&&y<VANO.alto-.3&&z<VANO.lungo&&b>.05))
 const c=daChiudere(s);ok(k+': si chiude anche carico',!!c);interact(s);finito(s);passi(s,90);ok(k+': chiuso',r.cassone.dx===0&&r.cassone.sx===0&&s.suoni.includes('doorshut')&&s.parked)
 usaFurgone(s,puntoFurgone(s));finito(s);for(let i=0;i<3;i++){p=puntoFurgone(s);ok(k+': si riprende il pacco '+(i+1),p.fai==='scarica');usaFurgone(s,p);finito(s);ok('  è in braccio',s.pacco!=null);[s.x,s.z]=mondo(q,6,FURGONI[k].dietro+3);passi(s,1);const m=s.pacchi.length;usaFurgone(s,puntoFurgone(s));finito(s);ok('  posato a terra',s.pacco==null&&s.pacchi.length===m+1);[s.x,s.z]=mondo(q,0,FURGONI[k].dietro+.8)}
 ok(k+': dentro ne restano tre in meno',r.cassone.pacchi.length===POSTI-3)
 // si sale e si riparte con le ante aperte: si richiudono da sole e il carico resta
 s.act=null;const u=davanti(k);u.q.ride.cassone={dx:1,sx:1,vd:1,vs:1,pacchi:[{t:0,k:1}]};Object.assign(u.s,{ride:u.q.ride,parked:null,fleet:[],x:0,z:-60,a:0,v:9,vx:0,carHp:100,fuel:80});passi(u.s,90,{gas:.5});ok(k+': in marcia si richiude, il carico resta',u.s.ride.cassone.dx===0&&u.s.ride.cassone.pacchi.length===1)
}
// a piedi si arriva davvero al portellone, senza muri invisibili, e non si passa nella lamiera
for(const k of Object.keys(FURGONI)){const {s,q}=davanti(k,0,1.7);s.look=q.a;passi(s,120,{forward:1});const [,z]=locale(q,s.x,s.z);ok(k+': ci si ferma contro il portellone',z-FURGONI[k].dietro>.2&&z-FURGONI[k].dietro<.65,(z-FURGONI[k].dietro).toFixed(2)+' m')}
// i furgoni in giro non stanno dentro a niente e le loro pile sono libere e raggiungibili
{const s=nuovo();for(const [k,,x,z,a] of FURGONI_FERMI){const v=s.fleet.find(q=>q.x===x&&q.z===z);const altri=s.fleet.filter(q=>q!==v&&Math.hypot(q.x-x,q.z-z)<7).map(q=>q.ride.kind),su=near(x,z,3,'car').filter(o=>{const c=Math.abs(o.x-x)-(o.hw+1),d=Math.abs(o.z-z)-(o.hl+2.5);return c<0&&d<0});ok('posto libero per '+k+' '+x+','+z,v&&!altri.length&&!su.length,altri.join()+' '+su.map(o=>(o.mat||'?')+' '+o.x.toFixed(1)+','+o.z.toFixed(1)+' '+o.hw.toFixed(1)+'x'+o.hl.toFixed(1)).join(' · '))}
 for(const [x,z] of PILE){const su=solids(x,z,.35,'foot');ok('pila libera '+x.toFixed(1)+','+z.toFixed(1),!su.length,su.map(o=>o.mat).join())}
 passi(s,2);ok('pile al loro posto',s.pacchi.length===PILE.length*3)}
// un pacco preso dalla pila arriva nel cassone
{const s=nuovo(),q=s.fleet.find(q=>q.ride.kind==='ducato');s.parked={x:q.x+60,z:q.z,a:0,v:0,turn:0,vx:0};passi(s,1);const [px,pz]=PILE[0];s.x=px-.6;s.z=pz+.5;let p=puntoFurgone(s);ok('dalla pila si prende quello in cima',p?.fai==='prendi'&&p.p.y>.5,p?.label);usaFurgone(s,p);finito(s);ok('in braccio non si corre',s.pacco===p.p.t);const x0=s.x,z0=s.z;s.look=Math.PI/2*0;passi(s,60,{forward:1,boost:true});ok('  passo d’uomo',Math.hypot(s.x-x0,s.z-z0)<2.4);s.draw();passi(s,2);ok('con l’arma in mano il pacco cade',s.pacco==null)}
ok('apertura larga',angolo(1)>1.7);console.log(male?'FALLITI '+male:'TUTTO OK');process.exit(male?1:0)
