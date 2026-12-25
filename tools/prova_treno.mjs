// Linea del Lago: orario, stazioni, scale a piedi, porte, viaggio completo e strade libere sotto il viadotto
import {Drive} from '../src/free.js'
import {near,ground} from '../src/solid.js'
import {hill,plants} from '../src/hills.js'
import {piede,livello,segui} from '../src/livelli.js'
import {LINEA,TRENO,FERMATE,BANCHINA,SCALA,SOSTA,VEL,PILASTRI,scale,stato,treno,muovi,arrivo,postoMetro,sali,sulla,porta} from '../src/trenino.js'
let n=0,no=0;const ok=(t,v,i='')=>{n++;if(!v){no++;if(no<30)console.log('NO ',t,i)}}
// orario: niente salti, velocità giusta, si ferma in tutte le stazioni
let pr=null,vm=0,F=new Set();for(let t=0;t<600;t+=.1){const o=stato(t);if(pr){ok('niente salti',Math.abs(o.z-pr.z)<=VEL*.1+.02,t);ok('velocità e spostamento uguali',Math.abs((o.z-pr.z)/.1-(o.v+pr.v)/2)<.12,t)}vm=Math.max(vm,Math.abs(o.v));if(o.ferma>=0){F.add(o.ferma);ok('fermo in stazione',Math.abs(o.z-FERMATE[o.ferma].z)<.05,t)}ok('dentro la linea',Math.abs(o.z)+TRENO.mezzo<LINEA.z1-1);pr={...o}}
ok('velocità massima',vm>18&&vm<=VEL+.01,vm);ok('tre fermate',F.size===3)
// pilastri lontani dalle strade, strade libere sotto
for(const p of PILASTRI)for(const e of [-372,0,372])ok('pilastro fuori strada',Math.abs(p.z-e)>8,p.z)
const s=new Drive();s.fx=()=>{};s.tell=()=>{};s.peds.length=0;s.traffic&&(s.traffic.length=0)
for(const e of [-372,0,372])for(let x=-917;x<-896;x+=1)for(const l of [-3,3])ok('strada libera',!near(x,e+l,1.1,'car').filter(q=>q.lv==null||q.lv===0).length,x+' '+(e+l))
ok('niente alberi nel viadotto',!plants.some(p=>p.x>-913&&p.x<-897&&Math.abs(p.z)<480))
// a piedi: dal suolo alla banchina per le scale, in ogni stazione
s.parked={x:9000,z:9000,a:0,v:0,turn:0,vx:0,boost:false,drift:false}
const libera=(x,z)=>!near(x,z,.3,'foot').filter(o=>o.lv==null||o.lv===piede.lv).length
scale.forEach((c,i)=>{
 const v=c.f.v;s.x=c.xm;s.z=c.zf+v*3;Object.assign(piede,{x:s.x,z:s.z,y:null,lv:0});segui(s.x,s.z);s.step(1/60,{});ok('si parte da terra',Math.abs(ground(s.x,s.z)-hill(s.x,s.z))<.02,i)
 let y=ground(s.x,s.z),max=0;const vai=(x,z)=>{const d=Math.hypot(x-s.x,z-s.z),k=Math.ceil(d/.08),x0=s.x,z0=s.z;for(let j=1;j<=k;j++){s.x=x0+(x-x0)*j/k;s.z=z0+(z-z0)*j/k;s.step(1/120,{});segui(s.x,s.z);const q=ground(s.x,s.z);max=Math.max(max,Math.abs(q-y));y=q;if(!libera(s.x,s.z)){ok('strada a piedi libera',false,c.f.nome+' '+s.x.toFixed(1)+' '+s.z.toFixed(1)+' '+y.toFixed(2)+' '+JSON.stringify(near(s.x,s.z,.3,'foot')[0]).slice(0,120));return}}}
 vai(c.xm+.45,c.zf+v*1);vai(c.xm+.45,c.z2-v*1.2);ok('in cima',Math.abs(y-LINEA.banchina)<.02,y);vai(BANCHINA.x0+2.4,c.z2-v*1.2);vai(BANCHINA.x0+1.2,c.f.z+TRENO.porte[2]);ok('gradini regolari',max<.3,max);ok('sulla banchina',sulla(s)===i,sulla(s)+' lv '+piede.lv+' y '+piede.y);ok('davanti a una porta',!!porta(s,i))
 // il bordo è chiuso: non si cade sui binari
 ok('bordo chiuso',near(BANCHINA.x0,c.f.z,.3,'foot').some(o=>o.lv===1));ok('sotto la banchina si passa',Math.abs(hill(BANCHINA.x0+1,c.f.z+30*v)-livello(BANCHINA.x0+1,c.f.z+30*v))<.02)
 // attesa e viaggio fino alla fermata dopo
 let t=0;while(postoMetro(s)?.aspetta&&t<200){muovi(.1,s);t+=.1}ok('il treno arriva',t<75,t);const q=postoMetro(s);ok('si sale',q?.act==='metro'&&!q.aspetta&&q.costo===5,JSON.stringify(q))
 let fine=null;const a=sali(s,i,{dopo:k=>fine=k});ok('a bordo',a&&s.act===a);const meta=treno.prossima;let salto=0,ex=s.z,u=0;for(;u<120&&!(treno.ferma===meta&&treno.porte>.5);u+=1/60){muovi(1/60,s);s.step(1/60,{});a.passo(1/60);salto=Math.max(salto,Math.abs(s.z-ex));ex=s.z}
 ok('arrivo in tempo',u<60,u);ok('viaggio senza scatti',salto<.45,salto);a.ferma();ok('si scende alla fermata giusta',fine===meta&&!s.act&&sulla(s)===meta,fine+' '+meta+' '+sulla(s));segui(s.x,s.z);s.step(1/60,{});ok('in piedi sulla banchina',Math.abs(ground(s.x,s.z)-LINEA.banchina)<.02&&libera(s.x,s.z),ground(s.x,s.z)+' '+JSON.stringify(near(s.x,s.z,.3,'foot').filter(o=>o.lv==null||o.lv===piede.lv)[0]||0).slice(0,140))
 console.log(c.f.nome,'attesa',t.toFixed(0)+' s','viaggio',u.toFixed(0)+' s','gradini',c.n1+'+'+c.n2)
})
console.log(no?'FALLITI '+no+' su '+n:'treno ok '+n)
process.exit(no?1:0)
