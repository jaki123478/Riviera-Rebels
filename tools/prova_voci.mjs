// Pacchetto delle voci: ogni battuta è un file Ogg intero, al suo posto, con la durata giusta; nessuna battuta della storia è rimasta senza voce.
import fs from 'node:fs'
const D=new URL('../src/assets/voci/',import.meta.url),B=fs.readFileSync(new URL('voci.bin',D)),I=JSON.parse(fs.readFileSync(new URL('indice.json',D),'utf8'))
let n=0,ko=0,o=0;const ok=(c,t)=>{n++;if(!c&&++ko<9)console.log('KO',t)}
/** durata vera, dal numero di campioni scritto nell'ultima pagina (sempre 48 kHz per Opus) */
const durata=b=>{const i=b.lastIndexOf('OggS');return i<0?0:Number(b.readBigInt64LE(i+6))/48e3}
for(const [k,[a,l,s]] of Object.entries(I)){const b=B.subarray(a,a+l);ok(a===o&&l>400,k+' fuori posto');o=a+l;ok(b.toString('latin1',0,4)==='OggS',k+' non è Ogg');ok(s>.2&&s<16&&Math.abs(durata(b)-s)<.12+s*.03,k+' dura '+durata(b).toFixed(2)+' e non '+s)}
ok(o===B.length,'byte avanzati in fondo al pacchetto')
const R=JSON.parse(fs.readFileSync(new URL('voci/copione.json',import.meta.url),'utf8')),c=(w,t)=>I[w+'|'+t]||I[w+'|'+t.replace(/\d[\d.]*/g,'#')],muti=R.filter(r=>r.who==='Passante'?!c(r.sex+'0',r.text)&&!/\?\s/.test(r.text):!c(r.who,r.text)&&!c(r.who+' '+r.sex,r.text)&&!c(r.sex==='f'?'Lei':'Tu',r.text));ok(!muti.length,muti.length+' battute senza voce: '+muti.slice(0,3).map(r=>r.who+'|'+r.text.slice(0,40)).join(' ; '))
console.log(ko?'FALLITI '+ko:'voci ok '+n);process.exit(ko?1:0)
