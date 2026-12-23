// versioni leggere da lontano: distanze senza sfarfallio, vertici usati, forme semplificate davvero e ancora chiuse nello scarto. node tools/prova_lontano.mjs
import * as T from 'three'
import {MeshoptSimplifier as S} from 'meshoptimizer/simplifier'
globalThis.self??=globalThis
const {livello,compatta,LIVELLI}=await import('../src/lontano.js')
let male=0;const ok=(n,v,x='')=>{if(!v)male++;console.log(v?'ok ':'NO ',n,x)}
ok('vicino pieno',livello(10)===0);ok('medio',livello(LIVELLI[0][0]+1)===1);ok('lontano',livello(LIVELLI[1][0]+1)===2)
ok('sul confine non cambia di continuo',livello(LIVELLI[0][0]-2,1)===1&&livello(LIVELLI[0][0]-2,0)===0&&livello(LIVELLI[1][0]-2,2)===2)
await S.ready;const g=new T.TorusGeometry(5,.6,48,160),q=compatta(g.attributes.position,g.index.array,2);ok('compatta: stessi vertici',q.P.length/3===new Set(g.index.array).size&&Math.abs(q.P[0]-g.attributes.position.getX(q.torna[0])*2)<1e-5)
const n=q.I.length/3;let prima=n,I=q.I;for(const [,e] of LIVELLI){const [r]=S.simplify(I,q.P,3,0,e,['ErrorAbsolute','Permissive','Prune']);let peggio=0;for(const i of r){const x=q.P[i*3],y=q.P[i*3+1],z=q.P[i*3+2];peggio=Math.max(peggio,Math.abs(Math.hypot(Math.hypot(x,y)-10,z)-1.2))}ok('scarto '+e+' m: '+n+' → '+r.length/3,r.length/3<prima*.6&&r.length>30&&peggio<e+.01,peggio.toFixed(3));prima=r.length/3;I=r}
const senza=compatta(g.toNonIndexed().attributes.position,null);ok('forma senza elenco',senza.I.length===g.index.count)
console.log(male?'FALLITI '+male:'TUTTO OK');process.exit(male?1:0)
