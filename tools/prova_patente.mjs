// Prova: documenti, punti, controlli, percorso dell'esame di guida fatto da un guidatore finto (bravo, veloce, contromano, col rosso).
import {near} from '../src/solid.js'
import {nuovi,faiCarta,faiPatente,verifica,prossimo,inRegola,togliPunti,recupera,REGOLE,TAPPE,STALLO,parti,guida,finisci,davanti} from '../src/patente.js'
import {semaforo,tonda} from '../src/incroci.js'
let n=0;const vero=(c,t)=>{n++;if(!c)throw Error(t)}
{const D=nuovi();vero(prossimo(D).dove==='comune','primo passo');const a=verifica(D);vero(!a.multa&&a.dove==='comune','la prima volta è un richiamo');const b=verifica(D);vero(b.multa===REGOLE.senzaPatente[1],'poi multa');faiCarta(D,5);vero(prossimo(D).k==='corso','poi corso');D.corso=1;vero(prossimo(D).k==='teoria','poi teoria');D.teoria=1;vero(verifica(D).perche==='Guida senza istruttore','foglio rosa');faiPatente(D,9);vero(inRegola(D)&&!prossimo(D),'in regola');vero(verifica(D).multa===0&&!verifica(D).testo,'niente da dire')
 const v=verifica(D,{kmh:110});vero(v.multa&&D.patente.punti===17,'punti');vero(recupera(D)&&D.patente.punti===20&&!recupera(D),'recupero');togliPunti(D,50);vero(!inRegola(D)&&verifica(D).perche==='Patente sospesa'&&!recupera(D),'sospesa')}
{const D=nuovi();vero(!verifica(D,{aPiedi:true}).multa&&verifica(D,{aPiedi:true}).multa===REGOLE.senzaCarta,'a piedi');faiCarta(D,1);vero(!verifica(D,{aPiedi:true}).multa,'a piedi in regola');vero(/ 0000 /.test(D.ci.n),'numero finto');vero(verifica(null)===null,'senza dati')}
vero(semaforo(-372,-124)&&!semaforo(-248,-124)&&tonda(-248,-248),'incroci del giro')
for(const t of TAPPE)vero(!near(t.x,t.z,.9,'car').length,'ostacolo sulla tappa '+t.x+','+t.z)
/** guidatore finto: segue una linea di punti alla velocità data */
function prova({kmh=36,esame=true,rosso=false,lato=1,max=400}={}){
 const s={x:STALLO[0],z:STALLO[1],a:STALLO[2],v:0,carHp:100,ride:{kind:'scuola500'},lines:[],stars:0,cycle:0,mate:null,fx(){},time:0};parti(s,esame)
 const L=4.6*lato,V=[[-376.6,-205],[-372-L,-150],[-372-L,-131],[-366,-124+L*.7],[-340,-124+L],[-262,-124+L],[-248+L,-131],[-248+L,-170],[-248+L,-219],[-235,-234],[-233.5,-248],[-240,-261],[-248,-262.5],[-260,-259],[-272,-248-L],[-340,-248-L],[-364,-248-L],[-372-L,-241],[-380.5,-231],[-382.9,-224.5],[-382.9,-220.5]]
 let j=0,r=null
 for(let t=0;t<max&&!r;t+=.05){
  s.time=t;s.cycle=Math.floor(t/9)%2;const [x,z]=V[j],d=Math.hypot(x-s.x,z-s.z),ult=j===V.length-1;if(d<(ult?.05:3)&&!ult){j++;continue}
  let v=Math.min(kmh/3.6,ult?d*1.2:99);const q=davanti(s);if(!rosso&&q&&semaforo(q.x,q.z)&&s.cycle!==q.asse&&q.resta>16&&q.resta<16+v*v/8+1)v=0;s.v+=Math.max(-9*.05,Math.min(4*.05,v-s.v))
  const p=ult?STALLO[2]:Math.atan2(x-s.x,-(z-s.z));s.a=p;s.x+=(d?(x-s.x)/d:0)*s.v*.05;s.z+=(d?(z-s.z)/d:0)*s.v*.05;r=guida(s,.05)
 }
 const g=finisci(s);return {r,g,s}
}
{const {r,g,s}=prova();vero(r?.fatto==='promosso','bravo: '+JSON.stringify(r)+' tappa '+g.i+' '+g.note);vero(!g.errori,'errori al bravo: '+g.note);vero(!s.goal&&!s.mate,'non rimette a posto')}
{const {r,g}=prova({kmh:75});vero(r?.fatto==='bocciato'&&g.note.includes('velocità'),'veloce: '+JSON.stringify(r)+g.note)}
{let k=0;for(const kmh of [30,36,42,46]){const {g}=prova({rosso:true,kmh});if(g.note.includes('semaforo rosso'))k++}vero(k>0,'il rosso non si vede')}
{const {g}=prova({lato:-1,max:40});vero(g.note.includes('contromano'),'contromano: '+g.note)}
{const {r}=prova({kmh:75,esame:false});vero(r?.fatto==='finita','la prova non boccia: '+JSON.stringify(r))}
console.log('patente ok',n)
