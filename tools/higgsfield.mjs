// Higgsfield: generatore OPZIONALE di reference visive, texture di supporto e clip/trailer.
// Non fa parte del gameplay né della fisica: gira a parte (npm run assets), mai durante il gioco.
//
// - Legge higgsfield.json (elenco degli asset da generare).
// - Ogni asset già presente e con lo stesso prompt viene saltato: cache in media/higgsfield/.cache.json,
//   così non si rigenera niente a ogni build.
// - Senza chiavi API non genera nulla: il gioco usa le texture PBR locali di src/textures
//   e, se mancano, il fallback procedurale di src/pbr.js.
//
// Chiavi (mai nel codice né su GitHub): variabili d'ambiente HF_API_KEY_ID e HF_API_KEY_SECRET.
// API: https://docs.higgsfield.ai — POST https://api.higgsfield.ai/<modello>, poi polling di status_url.
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs'
import {dirname} from 'node:path'
import {createHash,randomUUID} from 'node:crypto'

const API='https://api.higgsfield.ai'
const CACHE='media/higgsfield/.cache.json'
const manifest=JSON.parse(readFileSync('higgsfield.json','utf8'))
const cache=existsSync(CACHE)?JSON.parse(readFileSync(CACHE,'utf8')):{}
const id=process.env.HF_API_KEY_ID,secret=process.env.HF_API_KEY_SECRET
const auth={Authorization:`Key ${id}:${secret}`}
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
const hash=a=>createHash('sha1').update(JSON.stringify([a.model,a.prompt,a.params||{}])).digest('hex')

// Il primo URL di file nella risposta (le immagini sono in images[].url; per i video il campo
// dipende dal modello, quindi cerco qualunque "url" che non sia status/cancel)
function firstUrl(o){
 if(!o||typeof o!=='object')return null
 for(const [k,v] of Object.entries(o)){
  if(k==='url'&&typeof v==='string')return v
  if(k==='status_url'||k==='cancel_url')continue
  const u=firstUrl(v);if(u)return u
 }
 return null
}

async function generate(a){
 const res=await fetch(`${API}/${a.model}`,{method:'POST',headers:{...auth,'Content-Type':'application/json','Idempotency-Key':randomUUID()},body:JSON.stringify({prompt:a.prompt,...(a.params||{})})})
 if(!res.ok)throw Error(`${res.status} ${await res.text()}`)
 let job=await res.json()
 for(let wait=2000;!['completed','failed','nsfw','canceled'].includes(job.status);wait=Math.min(wait*1.5,15000)){
  await sleep(wait)
  job=await (await fetch(job.status_url,{headers:auth})).json()
  process.stdout.write(`  ${a.name}: ${job.status}\r`)
 }
 if(job.status!=='completed')throw Error(`stato finale ${job.status}`)
 const url=firstUrl(job);if(!url)throw Error('nessun file nella risposta: '+JSON.stringify(job).slice(0,300))
 const file=Buffer.from(await (await fetch(url)).arrayBuffer())
 mkdirSync(dirname(a.out),{recursive:true});writeFileSync(a.out,file)
 return url
}

let made=0,skipped=0,failed=0
for(const a of manifest.assets){
 const h=hash(a)
 if(existsSync(a.out)&&cache[a.out]===h){skipped++;continue}
 if(!id||!secret){console.log(`- ${a.name}: API non configurata, uso il fallback PBR/procedurale`);continue}
 try{console.log(`+ ${a.name} (${a.kind}) → ${a.out}`);await generate(a);cache[a.out]=h;made++}
 catch(e){failed++;console.log(`! ${a.name}: ${e.message}`)}
}
mkdirSync(dirname(CACHE),{recursive:true});writeFileSync(CACHE,JSON.stringify(cache,null,1))
console.log(`Higgsfield: ${made} generati, ${skipped} già in cache, ${failed} falliti`)
