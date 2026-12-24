// le modifiche ai materiali già in uso passano dal gemello: mai sul materiale vero prima che il programma sia pronto
import * as T from 'three'
import {registro,cambia,officina,gemello} from '../src/gemelli.js'
import {dress} from '../src/season.js'
import {dissolveAll} from '../src/dissolve.js'
let n=0;const ok=(v,...q)=>{n++;if(!v){console.log('NO gemelli',...q);process.exitCode=1}}
const usati=new Set(),pronti=new Set(),chiesti=[],fatti=[]
const R=registro({usato:m=>usati.has(m),firma:o=>o.geometry.type,chiedi:l=>chiesti.push(...l),pronto:g=>pronti.has(g),fatto:(m,f)=>fatti.push([m,f])},2,8);officina.prendi=R.prendi
const auto=(m,g=new T.BoxGeometry())=>{const r=new T.Group(),b=new T.Mesh(g,m);r.add(b);return r}
// materiale nuovo: subito
const a=new T.MeshStandardMaterial();dress(auto(a));ok(a.defines.SNOW===1&&a.version===1,'il nuovo prende la neve subito');ok(R.M.size===0,'niente in attesa')
// materiale in uso: resta com'è finché il gemello non è pronto
const b=new T.MeshPhysicalMaterial({color:0x336699,clearcoat:1});b.userData.giro=b;const v0=b.version;b.customProgramCacheKey=()=>'mio';b.onBeforeCompile=()=>{};usati.add(b)
const A=auto(b);dress(A);dress(A);dress(auto(b,new T.SphereGeometry()));dissolveAll(auto(b),298,46)
ok(!b.defines.SNOW&&b.version===v0,'il materiale in uso non si tocca');ok(R.M.size===1,'una sola attesa')
R.giro(1);ok(chiesti.length===2,'due forme diverse, due richieste',chiesti.length);const g=chiesti[0].material
ok(g!==b&&g.defines.SNOW===1&&g.userData.dissolve,'il gemello ha neve e puntini');ok(g.customProgramCacheKey().startsWith('dissolve/')&&g.customProgramCacheKey().endsWith('mio'),'stessa chiave del vero');ok(chiesti[0].geometry===A.children[0].geometry&&A.children[0].material===b,'la forma è quella vera, il pezzo vero non cambia')
R.giro(2);ok(!b.defines.SNOW,'non ancora pronto: si aspetta');pronti.add(g);R.giro(3)
ok(b.defines.SNOW===1&&b.userData.dissolve&&b.version>v0,'pronto: si applica');ok(b.customProgramCacheKey()===g.customProgramCacheKey(),'chiave uguale al gemello');ok(b.userData.giro===b,'i dati del materiale restano');ok(fatti.length===1&&fatti[0][1].length===2,'le forme pronte sono segnate');ok(R.M.size===0,'coda vuota')
dress(A);ok(R.M.size===0,'non si rifà')
// se il programma non arriva mai si va avanti lo stesso
const c=new T.MeshStandardMaterial();usati.add(c);dress(auto(c));R.giro(10);R.giro(17);ok(!c.defines.SNOW,'aspetta');R.giro(18.5);ok(c.defines.SNOW===1,'dopo la pazienza si applica comunque')
// pochi per volta
const L=Array.from({length:5},()=>{const m=new T.MeshStandardMaterial();usati.add(m);dress(auto(m));return m});const p0=chiesti.length;R.giro(20);ok(chiesti.length-p0===2,'due per volta');for(let t=21;t<60;t++){for(const q of chiesti)pronti.add(q.material);R.giro(t)}ok(L.every(m=>m.defines.SNOW)&&!R.M.size,'alla fine tutti')
officina.prendi=null;const d=new T.MeshStandardMaterial();cambia(d,null,'x',m=>{m.roughness=.1});ok(d.roughness===.1,'senza grafica si applica subito');ok(gemello(b).defines.SNOW===1,'gemello con le definizioni')
if(!process.exitCode)console.log('ok gemelli:',n)
