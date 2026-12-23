// Raccoglie tutte le battute parlate del gioco in tools/voci/copione.json: [{who,sex,text,tone}]. Uso: node tools/voci/copione.mjs
// Le battute vengono lette dai moduli veri del gioco, così il copione resta sempre allineato ai dialoghi.
import fs from 'node:fs'
import {STORY,contract} from '../../src/story.js'
import {GIVERS,job} from '../../src/givers.js'
import {CONTACTS} from '../../src/callers.js'
import * as callers from '../../src/callers.js'
import {cr} from '../../src/town.js'
const src=n=>fs.readFileSync(new URL('../../src/'+n,import.meta.url),'utf8')
const out=new Map(),FEM=/^(Vera|Alma|Lina|Sofia|Elena|Giulia|Mamma|Banca|Radio|Lei)$/
for(const g of GIVERS)if(/^(female|business_female|sports_female)/.test(g.skin))FEM.extra=[...(FEM.extra||[]),g.name]
const sexOf=w=>FEM.test(w)||FEM.extra?.includes(w)?'f':'m'
const tono=(w,t,urla)=>urla?'urla':/^(Uomo|Guardiano|Scorta|Picchiatore|Sconosciuto)/.test(w)?'minaccioso':/…/.test(t)&&!/!/.test(t)?'esitante, calmo':/!.*!/.test(t)?'agitato':/!/.test(t)?'allegro':'calmo'
function add(who,text,urla){if(!text||!who)return;const put=(w,s)=>out.set(w+'|'+s+'|'+text,{who:w,sex:s,text,tone:tono(w,text,urla)});if(who==='Tu'){put('Tu','m');put('Tu','f')}else put(who,sexOf(who))}
// tutte le storie possibili: chi hai risparmiato, come hai chiuso con Ferri
const DATA=[];for(const ending of ['perdono','vendetta'])for(const finale of ['giustizia','vendetta'])for(const work of [{},Object.fromEntries(GIVERS.map(g=>[g.id,9]))])DATA.push({ending,finale,work,met:GIVERS.map(g=>g.id),credits:1e6,bank:0})
const talk=(l,urla)=>{for(const d of DATA)for(const [w,t] of (typeof l==='function'?l(d):l)||[])add(w,t,urla)}
const mission=m=>{talk(m.intro);talk(m.end);for(const s of m.steps||[]){talk(s.say,!!s.foes);talk(s.yes);talk(s.no);if(s.snatch)add(s.who||'Uomo con la borsa','Ehi! Che vuoi?! Aiuto!',true);if(s.fuga)add(s.who||'Uomo al volante','Chi ti manda?! Non mi prendi!',true)}}
STORY.forEach(mission);for(const g of GIVERS)g.jobs.forEach(mission)
try{for(const d of DATA)for(let i=0;i<40;i++){const m=contract?.({...d,contracts:i,story:99,done:99+i});if(m)mission(m)}}catch(e){console.log('contratti:',e.message)}
add('Tu','Dovevi scegliere meglio, Nico.');add('Nico','…Grazie. Non mi rivedrai più, te lo giuro.')
// chi ti offre lavoro per strada, al telefono e quando lo richiami
const HAIL=['Ehi, tu! Vieni un attimo, ho un lavoro.','Guarda chi si vede! Ho qualcosa per te.','Ehi! Fermati, si guadagna bene oggi.']
for(const w of new Set([...GIVERS.map(g=>g.name),...STORY.map(m=>m.who)]))HAIL.forEach(t=>add(w,t))
const BUSY='Hai la polizia alle calcagna! Richiamami quando si calmano le acque.'
for(const g of GIVERS){add(g.name,g.call);add(g.name,BUSY);add(g.name,'Chi parla? Non ti conosco. Se mi servi, ti chiamo io.');add(g.name,'Prima finisci quello che stai facendo.');add(g.name,'C\'è di nuovo quel lavoro. Stesse regole, paga da amico.')
 for(let n=0;n<g.jobs.length*2;n++){const m=job(g,{work:{[g.id]:n}});add(g.name,'Ho questo per te: «'+m.title+'», '+cr(m.reward)+'. Vieni qui e ne parliamo.');add(g.name,'Ho un altro lavoro per te: «'+m.title+'». Passa da me.')}}
const first=id=>CONTACTS.find(c=>c.id===id).name.split(' ')[0]
for(let n=0;n<40;n++){const p=callers.nextCall(n);if(!p.giver)for(const t of p.lines)add(first(p.id),t)}
for(const id of ['vera','nico']){add(first(id),BUSY);add(first(id),'Finisci quello che stai facendo, poi ne parliamo.')}
for(const id of ['taxi','cibo','auto','banca'])add(first(id),BUSY)
for(const [id,n] of [['cibo',90],['auto',300],['auto',80],['polizia',200]])add(first(id),'Mi risulta che non hai abbastanza soldi. Servono '+cr(n)+'.')
// frasi fisse scritte in main.js dentro say('…') e line('…')
const M=src('main.js'),WHO={mamma:'Mamma',banca:'Banca',polizia:'Emergenze',cibo:'Pizza',auto:'Soccorso',taxi:'Radio'}
const strings=s=>[...s.matchAll(/'((?:[^'\\]|\\.)*)'/g)].map(m=>m[1].replace(/\\'/g,"'"))
const from=M.indexOf("else if(id==='taxi'){say("),to=M.indexOf('\n}',from);let cur='Radio'
for(const row of M.slice(from,to).split('\n')){const id=row.match(/id==='(\w+)'/)?.[1];if(WHO[id])cur=WHO[id];for(const s of row.split(/say\(/).slice(1)){const arg=s.split(/\);|\)else|\)\}/)[0];for(const t of strings(arg))if(/[.!?…]$/.test(t)&&t.length>9&&!/^ crediti/.test(t))add(cur,t)}}
add('Banca','Ecco il suo saldo protetto: # crediti.')
for(const [w,f] of [['Giulia',1],['Luca',0]])for(const t of ['Adesso no, sei in gara. Dopo ti raggiungo.','Sono ancora qui che ti aspetto. Che facciamo?','Sono qui con te! Dimmi.','Sento le sirene… dimmi dove sei e arrivo lo stesso.','Ti serve una mano? Dimmi una parola e arrivo.','Ehi! Ti raggiungo? Sono '+(f?'pronta':'pronto')+' in un attimo.','Arrivo, sono dietro l’angolo!','Va bene, ti aspetto qui.','Eccomi, andiamo.','Ok, ci sentiamo. Chiamami quando vuoi!'])add(w,t)
// passanti: ogni battuta con tutte le voci della folla
const C=src('crime.js'),folla=new Set(),T=C.slice(C.indexOf('const T={'),C.indexOf('const say='));for(const t of strings(T))if(/[.!?…]$/.test(t))folla.add(t)
for(const m of C.matchAll(/line:'((?:[^'\\]|\\.)*)'/g))folla.add(m[1].replace(/\\'/g,"'"))
for(const m of C.matchAll(/line:[^,}]*\?'((?:[^'\\]|\\.)*)':'((?:[^'\\]|\\.)*)'/g)){folla.add(m[1].replace(/\\'/g,"'"));folla.add(m[2].replace(/\\'/g,"'"))}
// il saluto quando ti fermi a parlare
for(const t of ['Ehi, di nuovo tu! Dimmi.','Ehi… metti via quella cosa.','Sì?'])folla.add(t)
const R=[...out.values()];for(const text of folla)for(const sex of 'mf')R.push({who:'Passante',sex,text,tone:/!/.test(text)?'agitato':'calmo'})
fs.writeFileSync(new URL('copione.json',import.meta.url),JSON.stringify(R,null,0).replace(/\},\{/g,'},\n{'))
const n={};for(const r of R)n[r.who+(r.who==='Tu'?' '+r.sex:'')]=(n[r.who+(r.who==='Tu'?' '+r.sex:'')]||0)+1;console.log(R.length,'battute,',folla.size,'da passanti;',R.reduce((a,r)=>a+r.text.length,0),'lettere');console.log(Object.entries(n).map(([k,v])=>k+' '+v).join(', '))
