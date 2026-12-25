// Il numero di luci vere della scena non deve cambiare mai: ogni luce accesa o spenta obbliga a rifare tutti i programmi grafici (decine di secondi a scatti).
// Le luci vere nascono solo in render.js e in light.js (cockpit.js e woods.js le usano in una scena loro, a parte); tutto il resto usa materiali luminosi e chiarori dipinti.
import fs from 'fs'
const D=new URL('../src/',import.meta.url),fuori=[];for(const f of fs.readdirSync(D,{recursive:true}))if(/\.js$/.test(f)&&!/^(render|light|cockpit|woods)\.js$/.test(f)){const s=fs.readFileSync(new URL(String(f).replaceAll('\\','/'),D),'utf8');for(const m of s.matchAll(/new\s+(?:T\.|THREE\.)?(PointLight|SpotLight|DirectionalLight|HemisphereLight|RectAreaLight|AmbientLight)\b/g))fuori.push(f+': '+m[1])}
const r=fs.readFileSync(new URL('render.js',D),'utf8'),spente=[...r.matchAll(/\b(search|shopLight|beams)\b[^;\n]{0,40}\.visible\s*=/g)].map(m=>m[0])
console.log(fuori.length||spente.length?'FALLITI luci fuori posto '+fuori.concat(spente).join(', '):'luci ok');process.exit(fuori.length||spente.length?1:0)
