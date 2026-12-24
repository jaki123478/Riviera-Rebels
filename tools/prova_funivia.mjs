// Prove della funivia: cabine sempre alte dal suolo e senza scatti, corse complete nei due sensi, scale e corridoio liberi, niente alberi o case sulla linea. Uso: node tools/prova_funivia.mjs
import {STAZIONI,PILONI,CORSA,TRATTA,LUNGA,funivia,muovi,cabina,fune,linea,punto,dentro,inStazione,postoFunivia,sali,piano,passeggero} from '../src/funivia.js'
import {hill,plants,houses,roadAt} from '../src/hills.js'
import {ground,near} from '../src/solid.js'
let bene=0;const vero=(c,t)=>{if(!c)throw Error('NO: '+t);bene++}
const fermo=(x,z,chi)=>near(x,z,.33,chi).some(o=>{const c=Math.cos(o.a),s=Math.sin(o.a),X=x-o.x,Z=z-o.z,u=X*c+Z*s,v=-X*s+Z*c;return Math.hypot(Math.max(0,Math.abs(u)-o.hw),Math.max(0,Math.abs(v)-o.hl))<.33})
const locale=(i,x,z)=>{const q=STAZIONI[i],s=Math.sin(q.a),c=Math.cos(q.a);return [q.x+x*c+z*s,q.z-x*s+z*c]}
// altezza dal suolo e dalla strada, continuità
{let p=[cabina(0,0),cabina(1,0)],min=99,strada=99;for(let s=.5;s<=TRATTA;s+=.5)for(const i of [0,1]){const q=cabina(i,s),d=Math.hypot(q.x-p[i].x,q.y-p[i].y,q.z-p[i].z);if(d>.62)throw Error('NO: scatto a '+s+' m: '+d);p[i]=q
 if(q.u>30&&q.u<LUNGA-34){const h=Math.max(...[-1.2,1.2].map(k=>hill(q.x+k,q.z+k)));min=Math.min(min,q.y-h);if(roadAt(q.x,q.z)?.d<7)strada=Math.min(strada,q.y-h)}}
 vero(min>5.5,'cabina troppo bassa '+min);vero(strada>6.5,'strada troppo vicina '+strada)}
vero(PILONI.every(p=>(roadAt(p.x,p.z)?.d??99)>9),'pilone sulla strada')
vero(!plants.some(p=>{if(p.k===4)return false;const q=linea(p.x,p.z);return q.u>0&&q.u<LUNGA&&Math.abs(q.v)<7.5}),'alberi sulla linea');vero(!houses.some(h=>{const q=linea(h[0],h[1]);return q.u>-14&&q.u<LUNGA&&Math.abs(q.v)<16}),'case sulla linea')
// stazioni: gradini, corridoio, cancelletti, posto d'azione
for(const i of [0,1]){
 for(let z=13;z>1;z-=.2){const x=z<7.6&&z>5.2?.64:z<5.2?1.05:0,[a,b]=locale(i,x,z);if(fermo(a,b,'foot'))throw Error('NO: passaggio chiuso in '+STAZIONI[i].nome+' a z='+z.toFixed(1))}bene++
 {const [a,b]=locale(i,0,3);vero(Math.abs(ground(a,b)-STAZIONI[i].y-CORSA.piano)<1e-6,'pavimento');const [c,d]=locale(i,3,3);vero(fermo(c,d,'foot'),'si cammina sulla corsia');const [e,f]=locale(i,0,10);vero(fermo(e,f,'car'),'le auto salgono le scale')}
 {let p=null;for(let z=12.5;z>7;z-=.1){const [a,b]=locale(i,0,z),h=ground(a,b);if(p!=null&&Math.abs(h-p)>.36)throw Error('NO: gradino alto '+(h-p));p=h}bene++}
}
// corsa intera nei due sensi
const uomo=i=>{const [x,z]=locale(i,1.05,2.6);return {x,z,a:0,look:0,tilt:0,stars:0,act:null,armed:1}}
for(const i of [0,1]){
 let nap=0,fine=null;const s=uomo(i);for(let t=0;t<200&&!(inStazione(i)>=0&&funivia.porte>.9);t+=.05)muovi(.05,s)
 const q=postoFunivia(s);vero(q?.costo===CORSA.costo&&q.i===i,'non si sale a '+STAZIONI[i].nome)
 for(let t=0;t<30;t+=.05)muovi(.05,s);vero(funivia.porte===1&&funivia.v===0,'la cabina non aspetta');const act=sali(s,i,{nap:()=>nap++,dopo:(k,ok)=>fine=[k,ok]});vero(act,'non sale')
 let t=0,vmax=0,px=s.x,pz=s.z;for(;t<120&&s.act;t+=.05){muovi(.05,s);act.passo(.05);if(!s.act)break;const v=Math.hypot(s.x-px,s.z-pz)/.05;px=s.x;pz=s.z;vmax=Math.max(vmax,v);if(t>5&&t<20)act.ferma()}
 vero(fine?.[0]===1-i&&fine[1],'non arriva');vero(t>35&&t<62,'viaggio di '+t+' s');vero(vmax<11,'troppo veloce '+vmax);vero(nap===2&&funivia.k===-1,'cabina rimasta occupata')
 const p=dentro(1-i,s.x,s.z);vero(Math.abs(p.x)<1.4&&!fermo(s.x,s.z,'foot'),'scende dentro un ostacolo');vero(Math.abs(ground(s.x,s.z)-STAZIONI[1-i].y-CORSA.piano)<1e-6,'scende fuori quota')
}
// in compagnia l'orologio è uno solo e chi viaggia si vede in quota
{muovi(.05,null,1000);const a=funivia.s;muovi(.05,null,1000);vero(funivia.s===a,'orologio comune');const p=cabina(0),q=passeggero(p.x,p.z,1),r=passeggero(p.x,p.z,2);vero(Math.abs(q.y-p.y-.34)<1e-6&&Math.hypot(q.x-p.x,q.z-p.z)<.85,'quota di chi viaggia');vero(Math.hypot(q.x-r.x,q.z-r.z)>.6,'due passeggeri nello stesso posto');vero(!passeggero(STAZIONI[0].x,STAZIONI[0].z)&&!passeggero(-600,0)&&!passeggero(p.x,p.z,1,1.4),'passeggero fuori linea')}
vero(postoFunivia({x:0,z:0})==null&&piano(0,0)==null&&fune(0)>STAZIONI[0].y+4,'lontano dalla funivia')
console.log('ok funivia:',bene,'· tratta',TRATTA.toFixed(0),'m')
