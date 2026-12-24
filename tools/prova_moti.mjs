// Aquiloni, altalene, insegne al neon e cancello automatico, senza finestra.
import '../src/free.js' // ordine dei moduli come nel gioco
import {insegna} from '../src/movimenti/insegna.js'
import {crea,passoCancello,aspetta,chiama,CANCELLO} from '../src/cancelloauto.js'
import {VESPER} from '../src/vesper.js'
import {near} from '../src/solid.js'
import {quotaBaia,riva} from '../src/baia.js'
import {AQUILONI,volo,seduta,FERRO} from '../src/moti.js'
let bene=0;const vero=(k,t)=>{if(!k)throw Error('NO: '+t);bene++},H=Math.hypot
// 1. aquiloni: posto libero sulla sabbia asciutta, mai bassi, filo attaccato alla mano e al telo, niente scatti
AQUILONI.forEach((A,k)=>{
 vero(!near(A.x,A.z,1.2,'foot').length,'posto occupato '+k);vero(A.x<riva(A.z)-3,'in acqua '+k)
 let basso=99,alto=0,scatto=0,filo=0,mano=0,m0=null
 for(let t=0;t<300;t+=.1)for(const v of [.1,.5,1]){const q=volo(k,t,v),r=volo(k,t+.1,v),gy=quotaBaia(A.x,A.z);basso=Math.min(basso,q.p[1]-gy);alto=Math.max(alto,q.p[1]-gy);scatto=Math.max(scatto,H(...q.p.map((n,i)=>n-r.p[i])))
  filo=Math.max(filo,H(...q.filo[8].map((n,i)=>n-q.p[i])),H(...q.filo[0].map((n,i)=>n-q.mano[i])));mano=Math.max(mano,H(q.mano[0]-A.x,q.mano[2]-A.z));if(q.p[0]>A.x-5)m0='vento al contrario'
  if(q.coda.some(c=>c[1]<gy+3))m0='coda bassa';if(q.filo.slice(2).some(c=>c[1]<gy+1.2))m0='filo a terra'}
 vero(basso>7&&alto<20,`quota ${basso.toFixed(1)}-${alto.toFixed(1)}`);vero(scatto<.7,'scatti '+scatto);vero(filo<1e-6,'filo staccato '+filo);vero(mano<.5,'mano lontana '+mano);vero(!m0,m0)})
// 2. altalene: piedi sopra il terreno, mani sulle corde, gambe e braccia della lunghezza giusta
for(const [P,l,c,s] of [[[0,2.975,0],2.085,.255,.37],[[0,FERRO.y+FERRO.perno,0],FERRO.lunga,FERRO.corde,FERRO.y]]){
 let piede=9,gamba=[9,0],braccio=[9,0],ampio=0,scatto=0,prima=null
 for(let t=0;t<200;t+=.03){const q=seduta(P,l,c,s,t,1),y=q.A.seat+s+.012;ampio=Math.max(ampio,Math.abs(q.o))
  for(const p of q.A.piedi){piede=Math.min(piede,p[1]-s);const d=H(p[1]-y,p[2]-q.z);gamba=[Math.min(gamba[0],d),Math.max(gamba[1],d)]}
  const f=q.A.f,n=H(f,1),sy=y+.5/n,sz=q.z-.5*f/n;for(const m of q.A.mani){const d=H(m[1]-sy,m[2]-sz);braccio=[Math.min(braccio[0],d),Math.max(braccio[1],d)]}
  if(prima)scatto=Math.max(scatto,H(q.x-prima.x,q.z-prima.z));prima=q}
 vero(piede>.08,'piedi nel prato '+piede);vero(gamba[0]>.3&&gamba[1]<.82,'gambe '+gamba);vero(braccio[1]<.52,'braccia '+braccio);vero(ampio>.4&&ampio<.7,'ampiezza '+ampio);vero(scatto<.12,'scatti '+scatto)}
// attorno alle altalene non c'è niente contro cui sbattere: tavoli, scivoli, panchine
{const {altrove}=await import('../src/altrove.js'),{PARCHI}=await import('../src/villadati.js');for(const [x,z] of [[-291.95,-676.67],[-289.95,-676.67],...PARCHI.map(([u,v])=>[u+FERRO.x,v+FERRO.z])])for(const o of altrove())if(o.m!=='altalena')vero(H(o.x-x,o.z-z)>3.4,`${o.m} addosso all'altalena ${x},${z}`)}
// 3. neon: quello buono non si spegne mai, quello vecchio ogni tanto
{let a=9,b=9,spento=0;for(let t=0;t<90;t+=.02){a=Math.min(a,insegna(t,0).luce);const q=insegna(t,1);b=Math.min(b,q.luce);if(q.luce<.3)spento+=.02}vero(a>.85,'neon buono '+a);vero(b<.2&&spento>3&&spento<12,'neon vecchio '+spento)}
// 4. cancello: chiuso di regola, si apre se arrivi, resta aperto finché sei nel varco, si richiude, riparte senza salti
{const s=crea(),dt=1/60;let t=0;const va=(sec,si)=>{let salto=0;for(let k=0;k<sec*60;k++){const p=s.aperto;passoCancello(s,dt,si);salto=Math.max(salto,Math.abs(s.aperto-p));t+=dt}return salto}
 va(5,false);vero(s.aperto===0,'non è chiuso');vero(va(4.2,true)<.02&&s.aperto===1,'non si apre '+s.aperto);va(60,true);vero(s.aperto===1,'si chiude addosso');va(3.5,false);vero(s.aperto===1,'si chiude subito');va(3.4,false);vero(s.aperto>.1&&s.aperto<.9,'a metà '+s.aperto)
 vero(va(.5,true)<.02,'salta quando riparte');va(4,true);vero(s.aperto===1,'non riapre');va(12,false);vero(s.aperto===0&&s.t===0,'non si richiude')
 const p=VESPER,q=(X,Z)=>[p.u-p.dir*Z,p.z+p.dir*X];vero(aspetta(p,...q(-11,46),false)&&aspetta(p,...q(-11,38),false),'a piedi non apre');vero(!aspetta(p,...q(6,46),false),'apre a chi passa');vero(aspetta(p,...q(-11,52),true)&&aspetta(p,...q(-11,28),true),'in auto non apre');vero(!aspetta(p,...q(-11,58),true,0,20),'apre alle auto sulla strada')
 // auto dalla strada verso il cancello: il lotto sta a ovest della strada
 const [x,z]=q(-11,70);vero(aspetta(p,x,z,true,-Math.PI/2,12),'non apre da lontano');vero(!chiama({x:900,z:900,a:0,v:0,cops:[]},p),'apre a nessuno');vero(chiama({x:900,z:900,a:0,v:0,cops:[{active:true,x:q(-11,50)[0],z:q(-11,50)[1],a:0,v:0}]},p),'la polizia resta fuori')
 // aperto lascia dieci metri liberi, chiuso li copre
 vero(CANCELLO.x+CANCELLO.mezza-CANCELLO.corsa<-16.4&&CANCELLO.x-CANCELLO.mezza<-15.9&&CANCELLO.x+CANCELLO.mezza>-6.1,'misure del cancello')}
console.log('ok moti:',bene)
