// Frasi dei luoghi: ogni posto ha le sue quattro, ogni voce ne ha una, chi incontri le dice una volta sola e poi passa alle voci della città.
import '../src/free.js'
import {ZONE,localeDi,tocca,battute,zonaDi} from '../src/frasiluoghi.js'
import {speak} from '../src/crime.js'
import {places} from '../src/town.js'
let n=0,ko=0;const ok=(c,t)=>{n++;if(!c){ko++;console.log('KO',t)}},voci=['f','m'].flatMap(s=>[0,1,2,3,4,5].map(i=>s+i))
for(const [k,x0,x1,z0,z1,L] of ZONE){ok(x0<x1&&z0<z1&&L.length===4,k+' riquadro');for(const t of L){ok(/[.!?…]$/.test(t)&&t.length<=95&&!/\d|"/.test(t),k+': '+t);ok(new Set(voci.filter(v=>L[tocca(v)]===t)).size===3,k+' tre voci per frase')}}
ok(new Set(ZONE.flatMap(q=>q[5])).size===(ZONE.length-1)*4,'frasi tutte diverse');ok(battute().length===12*(new Set(ZONE.map(q=>q[0])).size+2),'battute da registrare')
for(const [nome,zona] of [['Banca Nazionale','banca'],['Casinò Sanremo','casino'],['Pizzeria Da Bud','bud'],['San Nicola al Mare','chiesa'],['Palazzo del Consiglio','comune'],['Hotel de la Croisette','croisette'],['Principe di Piemonte','principe'],['Supermercato Riva','mercato'],['Ospedale San Nicola','ospedale'],['Fitness Center','fitness'],['Monaco Prestige Motors','monaco'],['Riviera Moto','moto'],['Speedworks Performance','officina'],['Hop & Grain','pub'],['Maison Vesper','vesper'],['Commissariato','questura'],['Aeroporto Riva Nova','aeroporto'],['Bagno Riviera','spiaggia']]){const p=places.find(q=>q.name===nome);ok(p&&zonaDi(p.x,p.z)?.[0]===zona,nome+' → '+(p&&zonaDi(p.x,p.z)?.[0]))}
const s={x:-682,z:-186,rain:1,ora:.95,stars:0,armed:0},p={id:3},dette=[0,1,2,3].map(()=>speak(s,p,'voci',0,'m3').line);ok(dette.slice(0,3).join('|')===localeDi(s.x,s.z,'m3',{pioggia:1,ora:.95}).join('|')&&!ZONE.some(q=>q[5].includes(dette[3])),'prima il posto, la pioggia e la notte, poi il resto')
ok(speak({x:-900,z:900,stars:0,armed:0},{id:4},'voci',0,'f1').line.length>5,'fuori dalle zone parla lo stesso')
console.log(ko?'FALLITI '+ko:'frasi ok '+n);process.exit(ko?1:0)
