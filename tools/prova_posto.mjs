// Posto di controllo dei Carabinieri senza finestra: si apre sul lato giusto, controlla chi si ferma, insegue chi forza, lascia andare chi è in regola.
import {CC,UNITA,PALETTA,VALORI,piano,apri,controllo,dove,occupato} from '../src/carabinieri.js'
let bene=0;const D=124,vero=(k,t)=>{if(!k)throw Error('NO: '+t);bene++}
const sim=(q={})=>{const s={x:-D+3.1,z:10,a:0,v:18,time:100,stars:0,lines:[],detti:[],fleet:[],traffic:[],carHp:100,dirty:0,ride:null,parked:null,inside:-1,body:{hw:.9},dead:0,ora:.5,
 cops:Array.from({length:8},(_,id)=>({id,active:false})),officers:Array.from({length:16},(_,i)=>({id:i,car:i>>1,active:false,down:0})),tell(t){this.detti.push(t)},fx(){},escalate(n,p){this.stars+=n;this.perche=p},...q};return s}
const libero=()=>[]
// 1. la strada: nelle quattro direzioni il posto sta sul lato destro di chi arriva, davanti a lui e lontano dalla vista
for(const [a,x,z] of [[0,-D+3,10],[Math.PI,-D-3,10],[Math.PI/2,-400,3],[-Math.PI/2,-400,-3]]){
 const s=sim({a,x,z}),p=piano(s,libero);vero(p,'nessun posto per a='+a);const q=dove(s,p);vero(q.u<-120&&q.u>-320,'troppo vicino o lontano '+q.u);vero(q.w>0&&q.w<8,'lato sbagliato '+q.w)
 const l=(p.auto.x-p.uomo.x)*p.f[0]+(p.auto.z-p.uomo.z)*p.f[1];vero(l>5,'l’auto deve stare dietro al militare')
}
vero(!piano(sim({x:300}),libero),'fuori città niente posto');vero(!piano(sim({v:1}),libero),'da fermi niente posto');vero(!piano(sim(),()=>[1]),'bordo occupato')
// 2. arrivo, alt, sosta, documenti
const arriva=(q,ferma=true)=>{const s=sim(q),p=piano(s,libero);apri(s,p);let t=0
 for(;t<90&&s.controllo;t+=.05){const {u}=dove(s,p),freno=ferma&&s.controllo.visto&&!s.controllo.via;s.time+=.05
  if(s.controllo.fase==='controllo')s.v=0;else if(s.controllo.fase==='via'){s.controllo.via=1;s.v=14}else s.v=freno?Math.max(0,Math.min(18,Math.sqrt(Math.max(0,2*7*(-4-u))))):18
  s.x+=Math.sin(s.a)*s.v*.05;s.z-=Math.cos(s.a)*s.v*.05;controllo(s,.05);if(s.stars)break}
 return {s,p,t}}
{const {s}=arriva({});vero(s.detti[0]?.startsWith('ALT'),'niente alt');vero(s.lines.length===2,'dialogo '+s.lines.length);vero(!s.stars,'in regola e stelle');vero(s.detti.includes('PUOI RIPARTIRE'),'non lascia andare');vero(!s.controllo&&!s.verbale,'non si chiude')}
{const {s}=arriva({carHp:20});vero(s.verbale?.n===VALORI.multa,'niente verbale');vero(!s.stars,'verbale con stelle')}
{const {s}=arriva({ride:{rubata:10}});vero(s.stars===2&&s.perche==='VEICOLO RUBATO','auto rubata: '+s.perche);controllo(s,.05);vero(!s.controllo&&s.cops[UNITA].caccia,'non insegue')}
{const {s}=arriva({ride:{rubata:99}});vero(!s.stars,'furto appena fatto: non è ancora denunciato')}
{const {s}=arriva({dirty:500});vero(s.stars===2&&s.perche==='REFURTIVA A BORDO','borsa col bottino')}
{const {s}=arriva({},false);vero(s.stars===1&&s.perche==='ALT NON RISPETTATO','forzato: '+s.perche);vero(s.officers[PALETTA].home,'non risale in macchina')}
// 3. in giro con le stelle o in missione non se ne apre nessuno, e quello aperto si chiude
{const s=sim({attesaControllo:0,stars:2});controllo(s,.05);vero(!s.controllo,'aperto con le stelle')}
{const s=sim({attesaControllo:0,story:{}});controllo(s,.05);vero(!s.controllo,'aperto in missione')}
{const s=sim(),p=piano(s,libero);apri(s,p);s.stars=1;controllo(s,.05);vero(!s.controllo&&!s.cops[UNITA].ferma,'resta aperto con le stelle')}
// 4. online: niente doppioni con gli amici, e un militare colpito da un altro non è colpa tua
const rete=(me,guests=[],players=[])=>({me:()=>me,guests:new Map(guests.map(g=>[g.n,{cops:[],officers:[],...g}])),players})
{const s=sim(),p=piano(s,libero),q={x:p.uomo.x+4,z:p.uomo.z+3}
 vero(!occupato(s,p),'da soli il posto è libero');s.share=rete(1);vero(!occupato(s,p),'nessun amico vicino')
 s.share=rete(1,[{n:0,officers:[{...q,segno:1}]}]);vero(occupato(s,p),'c’è già il posto di un amico')
 s.share=rete(1,[{n:0,cops:[{x:q.x+400,z:q.z}]}],[{px:q.x+300,pz:q.z}]);vero(!occupato(s,p),'amico lontano')
 s.share=rete(1,[],[{px:q.x+30,pz:q.z}]);vero(occupato(s,p),'comparirebbe davanti a un amico')
 for(const [me,resta] of [[0,true],[2,false]]){const t=sim({share:rete(me,[{n:1,officers:[{...q,segno:1}]}])});apri(t,p);controllo(t,.05);vero(!!t.controllo===resta,'doppione con numero '+me);vero(t.cops[UNITA].active===resta,'la Giulia del doppione')}
}
for(const [daAltri,stelle] of [[true,0],[false,2]]){const s=sim(),p=piano(s,libero);apri(s,p);Object.assign(s.officers[PALETTA],{down:6,daAltri});controllo(s,.05);vero(s.stars===stelle&&!s.controllo,'militare a terra, da altri: '+daAltri)}
vero(CC.has(UNITA)&&CC.size===3,'volanti dei Carabinieri');console.log('posto di controllo ok',bene)
