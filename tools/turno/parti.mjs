// Oggetti da strada disegnati da DeepSeek una parte alla volta: node parti.mjs [nome…]. Ogni parte è misurata nel suo riquadro; se sbaglia torna indietro due volte. Esce in uscite/deepseek_<nome>.js
import fs from 'fs';import vm from 'vm';import {execFile} from 'child_process';import {createRequire} from 'module'
import {kit,MATERIALI} from './qwen_coda.mjs'
import {GRANDI} from './oggetti_qwen.mjs';import {SECONDI} from './oggetti2.mjs';import {TERZI} from './oggetti3.mjs';import {QUARTI} from './oggetti4.mjs'
const T=await import('../../../Tarza/node_modules/three/build/three.module.js'),{RoundedBoxGeometry:R}=await import('../../../Tarza/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js')
const CHI=process.env.LAVORATORE||'deepseek',AUT=/^glm/.test(process.env.DELL_MODEL||'')?'glm':CHI,U=new URL('../uscite/',import.meta.url),chiedi=(t,chi=CHI)=>new Promise(ok=>execFile(process.execPath,['C:/Users/Jaki1/Desktop/cars/'+chi+'_ask.mjs',t],{maxBuffer:4e6,timeout:900000,env:{...process.env,DELL_MAX:'420',MAX:'420'}},(e,o)=>ok(o||'')))
/** spiegazione passo per passo, con solo gli attrezzi e l'esempio che servono a questa parte */
const ATTREZZI={
 r:["r(material,width,height,depth,radius,x,y,z) makes ONE rounded box",/rounded box/],
 c:["c(material,radius,height,x,y,z) makes ONE vertical cylinder",/vertical cylinder/],
 cx:["c(material,radius,height,x,y,z,radius,0,PI/2) makes ONE cylinder lying along x (write the radius twice)",/lying along x/],
 cz:["c(material,radius,height,x,y,z,radius,PI/2) makes ONE cylinder lying along z (write the radius twice)",/lying along z/],
 s:["ball(material,radius,x,y,z) makes ONE ball",/sphere/],
 asta:["asta(material,radius,[x1,y1,z1],[x2,y2,z2]) makes ONE straight round bar between two points",/asta/],
 tubo:["tubo(material,radius,[[x,y,z],[x,y,z],[x,y,z]]) makes ONE curved pipe through a list of points",/tubo/],
 anello:["anello(material,radius,thickness,x,y,z,PI/2) makes ONE flat ring",/flat anello/],
 su:["anello(material,radius,thickness,x,y,z) makes ONE standing ring",/standing anello/],
 tornito:["tornito(material,[[radius,height],[radius,height]],x,y,z) makes ONE turned profile",/tornito/]}
const ESEMPI=[
 [/flat anello/,"for x of -0.4, 0.4: one flat anello of ottone, radius 0.1, thickness 0.01, at x, y 0.5, z 0","for(const x of [-0.4,0.4])anello('ottone',0.1,0.01,x,0.5,0,PI/2)"],
 [/standing anello/,"for x of -0.3, 0.3: one standing anello of gomma, radius 0.2, thickness 0.02, at x, y 0.2, z 0","for(const x of [-0.3,0.3])anello('gomma',0.2,0.02,x,0.2,0)"],
 [/lying along z/,"for x of -0.3, 0.3: one cylinder of ghisa lying along z, radius 0.05, height 0.2, at x, y 0.4, z 0.1","for(const x of [-0.3,0.3])c('ghisa',0.05,0.2,x,0.4,0.1,0.05,PI/2)"],
 [/lying along x/,"one cylinder of ghisa lying along x, radius 0.05, height 0.2, at x 0, y 0.4, z 0.1","c('ghisa',0.05,0.2,0,0.4,0.1,0.05,0,PI/2)"],
 [/sphere/,"for x of -0.3, 0.3: one sphere of ottone, radius 0.04, at x, y 0.9, z 0","for(const x of [-0.3,0.3])ball('ottone',0.04,x,0.9,0)"],
 [/for \[/,"for [m,x] of ['nero',-0.3], ['rosso',0.3]: one rounded box of material m, width 0.2, height 0.1, depth 0.4, radius 0.02, at x, y 0.5, z 0","for(const [m,x] of [['nero',-0.3],['rosso',0.3]])r(m,0.2,0.1,0.4,0.02,x,0.5,0)"],
 [/and for z of|and for x of/,"for x of -0.1, 0.1, and for z of -0.08, 0.08: one vertical cylinder of acciaio, radius 0.012, height 0.02, at x, y 0.03, z","for(const x of [-0.1,0.1])for(const z of [-0.08,0.08])c('acciaio',0.012,0.02,x,0.03,z)"],
 [/for x of [^:]*: a tubo|for i from/,"for i from 0 to 2, with x=-0.5+i*0.5, a tubo of inox radius 0.02 through [x,0,0],[x,0.4,0.1],[x,0.8,0]","for(let i=0;i<=2;i++){const x=-0.5+i*0.5;tubo('inox',0.02,[[x,0,0],[x,0.4,0.1],[x,0.8,0]])}"],
 [/tubo/,"a tubo of rosso radius 0.02 through [0,0,0],[0,0.4,0.1],[0,0.8,0]","tubo('rosso',0.02,[[0,0,0],[0,0.4,0.1],[0,0.8,0]])"],
 [/tornito/,"tornito of pietra with profile [[0.2,0],[0.1,0.5],[0.001,0.6]] at 0, 0, 0.1","tornito('pietra',[[0.2,0],[0.1,0.5],[0.001,0.6]],0,0,0.1)"],
 [/asta/,"asta of acciaio radius 0.02 from [-1,0.5,0] to [1,0.5,0]","asta('acciaio',0.02,[-1,0.5,0],[1,0.5,0])"],
 [/ of -?[\d.]+, /,"for z of 0.2, 0.1, 0: one rounded box of legno, width 1.2, height 0.02, depth 0.07, radius 0.005, at x 0, y 0.4, z","for(const z of [0.2,0.1,0])r('legno',1.2,0.02,0.07,0.005,0,0.4,z)"],
 [/./,"one rounded box of nero, width 0.5, height 0.2, depth 0.1, radius 0.02, at x 0, y 0.6, z 0.3","r('nero',0.5,0.2,0.1,0.02,0,0.6,0.3)"]]
const G=([t,n])=>{const A=Object.values(ATTREZZI).filter(([,re])=>re.test(t)).map(q=>'- '+q[0]),E=ESEMPI.filter(([re])=>re.test(t)).slice(0,3);return `You are doing an excellent job: the parts you drew before are now in the game and everybody likes them. Give your best again on this one: always professional work, exact measures, clean code, nothing missing. Never stop before the part is complete.

You place 3D parts with small JavaScript functions. Units are meters, y is up. The material is a word in quotes, for example 'legno' or 'ghisa'. Use exactly the word written in the task.

How to do it, step by step:
1. If the task says "for x of A, B" write for(const x of [A,B]) with exactly those numbers.
2. After it write the function, with the numbers in the same order as in the list of functions.
3. Copy every number from the task. Do not invent numbers and do not repeat parts.
4. Count the parts: they must be exactly the number asked.
Write ONLY the code, no words.

Functions you can use:
${A.join('\n')}

${E.map(([,q,r])=>'Example task: '+q+'\nExample answer:\n'+r).join('\n\n')}

Now do this one: exactly ${n} part${n>1?'s':''}, only code.
Task: `}
/** nome: [parti…]; ogni parte = [richiesta, numero di pezzi atteso, riquadro x0,x1,y0,y1,z0,z1] */
const IDEE=new URL('idee.json',U);export const OGGETTI={...GRANDI,...SECONDI,...TERZI,...QUARTI,...(fs.existsSync(IDEE)?JSON.parse(fs.readFileSync(IDEE,'utf8')):{}),
 panchina:[
  ['two side frames: for x of -0.85 and 0.85, a tubo of ghisa radius 0.022 through [x,0,0.24],[x,0.22,0.17],[x,0.43,0.2],[x,0.43,-0.2],[x,0.65,-0.26],[x,0.92,-0.32], and a tubo of ghisa radius 0.022 through [x,0,-0.3],[x,0.2,-0.2],[x,0.43,-0.12]',4,[-.9,.9,-.03,.96,-.36,.28]],
  ['two armrests: for x of -0.85 and 0.85, a tubo of ghisa radius 0.02 through [x,0.43,0.2],[x,0.6,0.24],[x,0.66,0.1],[x,0.65,-0.26]',2,[-.9,.9,.4,.7,-.3,.28]],
  ['for z of 0.16, 0.06, -0.04, -0.14: one rounded box of legno, width 1.8, height 0.03, depth 0.085, radius 0.01, at x 0, y 0.465, z',4,[-.92,.92,.44,.5,-.2,.22]],
  ['for [y,z] of [0.62,-0.225], [0.74,-0.255], [0.86,-0.285]: one rounded box of legno, width 1.8, height 0.085, depth 0.03, radius 0.01, at x 0, y, z',3,[-.92,.92,.56,.92,-.32,-.19]],
  ['for x of -0.85, 0.85, and for z of 0.16, 0.06, -0.04, -0.14: one sphere of ottone, radius 0.01, at x, y 0.482, z',8,[-.88,.88,.46,.5,-.17,.19]],
  ['a round steel bar asta of ghisa radius 0.016 from [-0.85,0.2,-0.2] to [0.85,0.2,-0.2]',1,[-.88,.88,.17,.23,-.23,-.17]],
  ['for x of -0.85, 0.85, and for z of 0.24, -0.3: one vertical cylinder of ghisa, radius 0.045, height 0.02, at x, y 0.01, z',4,[-.9,.9,-.01,.03,-.35,.29]]],
 cestini:[
  ['for x of -0.48, 0, 0.48: one rounded box of plastica, width 0.42, height 0.78, depth 0.42, radius 0.04, at x, y 0.47, z 0',3,[-.72,.72,.05,.88,-.23,.23]],
  ["for [m,x] of ['blu',-0.48], ['verde',0], ['rosso',0.48]: one rounded box of material m, width 0.44, height 0.06, depth 0.44, radius 0.02, at x, y 0.89, z 0",3,[-.72,.72,.84,.94,-.24,.24]],
  ['for x of -0.48, 0, 0.48: one rounded box of carta, width 0.2, height 0.14, depth 0.01, radius 0.004, at x, y 0.6, z 0.213',3,[-.6,.6,.5,.7,.2,.23]],
  ['for x of -0.48, 0, 0.48: one rounded box of nero, width 0.26, height 0.09, depth 0.012, radius 0.02, at x, y 0.78, z 0.213',3,[-.63,.63,.7,.86,.2,.23]],
  ['for x of -0.75, 0.75, and for z of -0.2, 0.2: one vertical cylinder of acciaio, radius 0.02, height 1.18, at x, y 0.59, z',4,[-.78,.78,-.01,1.2,-.23,.23]],
  ['one roof: rounded box of acciaio, width 1.6, height 0.04, depth 0.52, radius 0.015, at x 0, y 1.2, z 0',1,[-.82,.82,1.15,1.24,-.28,.28]],
  ['two rails along x: asta of acciaio radius 0.015 from [-0.75,0.07,z] to [0.75,0.07,z] for z -0.2 and 0.2',2,[-.78,.78,.04,.1,-.23,.23]],
  ['for x of -0.58, -0.38, -0.1, 0.1, 0.38, 0.58: one cylinder of inox lying along x, radius 0.01, height 0.05, at x, y 0.9, z -0.22',6,[-.63,.63,.87,.93,-.25,-.19]]],
 parchimetro:[
  ['a square base plate, rounded box of acciaio width 0.3, height 0.02, depth 0.3, radius 0.005 at y 0.01, and for x of -0.11, 0.11, and for z of -0.11, 0.11: one vertical cylinder of inox, radius 0.012, height 0.02, at x, y 0.03, z',5,[-.16,.16,-.01,.05,-.16,.16]],
  ['a pole: vertical cylinder of grigio, radius 0.05, height 0.9, at x 0, y 0.46, z 0',1,[-.06,.06,0,.92,-.06,.06]],
  ['a body: rounded box of grigio, width 0.36, height 0.66, depth 0.26, radius 0.05, at x 0, y 1.2, z 0, and a darker front panel, rounded box of nero, width 0.29, height 0.56, depth 0.02, radius 0.02, at x 0, y 1.2, z 0.128',2,[-.19,.19,.86,1.54,-.14,.15]],
  ['a screen: rounded box of blu, width 0.2, height 0.11, depth 0.01, radius 0.008, at x 0, y 1.38, z 0.14',1,[-.11,.11,1.3,1.45,.13,.15]],
  ['for y of 1.27, 1.24, 1.21, 1.18, and for x of -0.075, -0.04, -0.005: one rounded box of inox, width 0.026, height 0.02, depth 0.012, radius 0.004, at x, y, z 0.142',12,[-.1,.02,1.15,1.29,.13,.155]],
  ['a coin slot: rounded box of inox, width 0.05, height 0.05, depth 0.012, radius 0.006, at x 0.08, y 1.26, z 0.142, and a card slot: rounded box of ottone, width 0.08, height 0.016, depth 0.014, radius 0.004, at x 0.08, y 1.18, z 0.142',2,[.03,.13,1.16,1.3,.13,.155]],
  ['a ticket door: rounded box of acciaio, width 0.18, height 0.08, depth 0.02, radius 0.01, at x 0, y 1.02, z 0.142',1,[-.1,.1,.97,1.07,.125,.16]],
  ['a sign on top: vertical cylinder of acciaio radius 0.018 height 0.12 at x 0, y 1.58, z 0, and a round blue plate: cylinder lying along z of blu, radius 0.12, height 0.02, at x 0, y 1.74, z 0',2,[-.13,.13,1.51,1.87,-.03,.03]]],
 dissuasori_catena:[
  ['three stone bollards: for x of -1.6, 0 and 1.6, tornito of pietra with profile [[0.16,0],[0.16,0.08],[0.12,0.12],[0.105,0.7],[0.14,0.74],[0.14,0.8],[0.09,0.88],[0.001,0.93]] at x, 0, 0',3,[-1.78,1.78,-.01,.95,-.18,.18]],
  ['for x of -1.6, 0, 1.6: one flat anello of ghisa, radius 0.115, thickness 0.014, at x, y 0.66, z 0',3,[-1.75,1.75,.63,.69,-.14,.14]],
  ['two hanging chains, each a tubo of ghisa radius 0.013: through [-1.5,0.66,0],[-1.15,0.48,0],[-0.8,0.42,0],[-0.45,0.48,0],[-0.1,0.66,0] and through [0.1,0.66,0],[0.45,0.48,0],[0.8,0.42,0],[1.15,0.48,0],[1.5,0.66,0]',2,[-1.55,1.55,.38,.7,-.03,.03]]],
 fontanella:[
  ['a stone base: rounded box of pietra, width 0.5, height 0.1, depth 0.66, radius 0.02, at x 0, y 0.05, z 0.06',1,[-.26,.26,-.01,.11,-.28,.4]],
  ['a column: tornito of verde with profile [[0.17,0.1],[0.17,0.16],[0.12,0.22],[0.1,0.3],[0.095,0.9],[0.12,0.94],[0.12,1],[0.15,1.03],[0.15,1.08],[0.09,1.14],[0.03,1.2]] at 0, 0, -0.08',1,[-.18,.18,.09,1.22,-.26,.1]],
  ['a pine cone on top: tornito of ottone with profile [[0.02,1.19],[0.045,1.22],[0.05,1.25],[0.035,1.29],[0.001,1.33]] at 0, 0, -0.08',1,[-.06,.06,1.18,1.34,-.14,-.02]],
  ['a brass spout: tubo of ottone radius 0.013 through [0,0.8,0],[0,0.83,0.08],[0,0.81,0.14],[0,0.76,0.15]',1,[-.03,.03,.73,.86,-.03,.18]],
  ['a round basin: tornito of verde with profile [[0.03,0.1],[0.05,0.2],[0.05,0.34],[0.14,0.42],[0.15,0.46],[0.13,0.46],[0.02,0.4]] at 0, 0, 0.18',1,[-.17,.17,.09,.48,.02,.35]],
  ['eight vertical ribs on the column: for i from 0 to 7, asta of verde radius 0.008 from [0.1*cos(i*PI/4),0.32,-0.08+0.1*sin(i*PI/4)] to [0.097*cos(i*PI/4),0.88,-0.08+0.097*sin(i*PI/4)]',8,[-.12,.12,.3,.9,-.2,.04]],
  ['for z of 0.1, 0.14, 0.18, 0.22, 0.26: one rounded box of ghisa, width 0.24, height 0.012, depth 0.02, radius 0.004, at x 0, y 0.105, z',5,[-.13,.13,.09,.12,.08,.28]]],
 rastrelliera_bici:[
  ['a long rail on the ground: rounded box of acciaio, width 3, height 0.05, depth 0.16, radius 0.015, at x 0, y 0.025, z 0',1,[-1.52,1.52,-.01,.06,-.1,.1]],
  ['six bike stands: for i from 0 to 5, with x=-1.1+i*0.44, a tubo of inox radius 0.022 through [x,0.05,-0.25],[x,0.6,-0.24],[x,0.8,0],[x,0.6,0.24],[x,0.05,0.25]',6,[-1.15,1.15,.02,.86,-.3,.3]],
  ['for i from 0 to 5 with x=-1.1+i*0.44, and for z of -0.25, 0.25: one vertical cylinder of acciaio, radius 0.05, height 0.05, at x, y 0.025, z',12,[-1.16,1.16,-.01,.06,-.31,.31]],
  ['for x of -1.42, 1.42: one rounded box of plastica, width 0.12, height 1.05, depth 0.14, radius 0.03, at x, y 0.525, z 0, and one rounded box of blu, width 0.08, height 0.3, depth 0.01, radius 0.01, at x, y 0.85, z 0.073',4,[-1.5,1.5,-.01,1.07,-.08,.09]]]}
/** prova una parte: torna {n, note} */
export function parte(cod,[,n,q]){const L=[],K=kit((m,g,x=0,y=0,z=0,ry=0,rx=0,rz=0)=>{if(!MATERIALI.includes(m))throw new Error('unknown material '+m);g=g.clone();g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(1,1,1)));g.computeBoundingBox();L.push(g.boundingBox)},Object.fromEntries(MATERIALI.map(m=>[m,m])),T,R)
 const no=cod.match(/\b(import|require|process|fetch|globalThis|eval|Function|constructor|window|document|XMLHttpRequest|WebSocket|localStorage|THREE|while)\b/);if(no)return {n:0,note:'word not allowed: '+no[0]}
 try{vm.runInNewContext('const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s;'+cod,{K,Math},{timeout:2000})}catch(e){return {n:0,note:'error: '+e.message}}
 const unici=new Set(L.map(b=>[...b.min,...b.max].map(t=>t.toFixed(4)).join())).size;if(L.length!==n&&unici!==n)return {n:L.length,note:`you placed ${L.length} parts, they must be ${n}`};const B=new T.Box3();L.forEach(b=>B.union(b));const v=[B.min.x,B.max.x,B.min.y,B.max.y,B.min.z,B.max.z],f=v.map((t,i)=>i%2?t<=q[i]+.012:t>=q[i]-.012),spazi=[0,2,4].every(i=>q[i+1]-q[i]<.3||v[i+1]-v[i]>Math.min((q[i+1]-q[i])*.4,q[i+1]-q[i]-.06)-.02)
 if(!v.every(Number.isFinite))return {n,note:'some numbers are not valid'};return f.every(Boolean)&&spazi?{n,note:''}:{n,note:`the parts go from x ${v[0].toFixed(2)} to ${v[1].toFixed(2)}, y ${v[2].toFixed(2)} to ${v[3].toFixed(2)}, z ${v[4].toFixed(2)} to ${v[5].toFixed(2)}; they must stay in x ${q[0]} to ${q[1]}, y ${q[2]} to ${q[3]}, z ${q[4]} to ${q[5]} and fill that space`}}
/** toglie il testo attorno al codice e rimette le parentesi quadre dimenticate attorno ai punti */
/** un ciclo attaccato alla riga prima vuole il punto e virgola, ma solo se la parentesi prima non è quella di un altro for */
const staccati=c=>{let o='';for(let i=0;i<c.length;i++){if(c.startsWith('for(',i)&&/\)\s*$/.test(o)){let j=o.trimEnd().length-1,n=0;for(;j>=0;j--){if(o[j]===')')n++;if(o[j]==='('&&!--n)break}if(!/for\s*$/.test(o.slice(0,j)))o+=';'}o+=c[i]}return o}
export const netto=t=>staccati(aggiusta(sbuccia(t))),aggiusta=c=>c.replace(/\b(ball|sf|sphere|palla)\(/g,'sfera(').replace(/(^|[^\w.'])s\(/g,'$1sfera(').replace(/tubo\(([^,()]+),([^,()]+),\s*(\[(?!\s*\[)[\s\S]*?\])\s*\)/g,'tubo($1,$2,[$3])').replace(/tornito\(([^,()]+),((?:\s*\[[^\[\]]*\]\s*,)+)([^\[\]]*?)\)/g,(q,m,p,r)=>`tornito(${m},[${p.trim().replace(/,$/,'')}],${r})`)
const sbuccia=t=>{const m=t.match(/```(?:\w+)?\s*([\s\S]*?)```/);return (m?m[1]:t).split('\n').filter(l=>/^\s*(for|const|let|r\(|c\(|s\(|sfera|ball|sf|b\(|asta|tubo|anello|tornito|\}|\[|if)/.test(l)).join('\n').trim()}
if(process.argv[1]?.endsWith('parti.mjs'))for(const nome of process.argv.slice(2).length?process.argv.slice(2):Object.keys(OGGETTI)){const righe=[],t0=Date.now(),FC=new URL('parti_'+AUT+'.json',U),C=fs.existsSync(FC)?JSON.parse(fs.readFileSync(FC,'utf8')):{};let persi=0,altri=0
 for(const [i,p] of OGGETTI[nome].entries()){let note='',cod=C[p[0]]||'',ok=!!cod;for(let g=0;g<3&&!ok;g++){const t=Date.now(),chi=g===2&&CHI!=='qwen'?'qwen':CHI;cod=netto(await chiedi(G(p)+p[0]+(note?`\nYour last answer was:\n${cod}\nIt was wrong: ${note}. Write it again, correct.`:''),chi));const e=parte(cod,p);note=e.note;ok=!note;console.log(new Date().toTimeString().slice(0,8),nome,`parte ${i+1}/${OGGETTI[nome].length} giro ${g+1} ${chi}`,e.n+' pezzi',((Date.now()-t)/1000|0)+'s',note||'a posto',note?'· '+cod.replace(/\s+/g,' ').slice(0,160):'');if(ok){C[p[0]]=cod;fs.writeFileSync(FC,JSON.stringify(C,null,1));if(chi!==CHI)altri++}}
  if(ok)righe.push(` {${cod}}`);else persi++}
 fs.writeFileSync(new URL(AUT+'_'+nome+'.js',U),`// ${nome} · codice scritto da ${{glm:'GLM (glm4)',deepseek:'DeepSeek (deepseek-coder)',qwen:'Qwen (qwen2.5-coder)'}[AUT]} in locale su misure di Claude, una parte alla volta${altri?`; ${altri} parti rifatte da Qwen`:''}${persi?`; ${persi} parti mancanti`:''}\nexport function ${nome}(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s\n${righe.join('\n')}\n}\n`);console.log(nome,'FINITO in',((Date.now()-t0)/60000).toFixed(1)+' min','parti mancanti',persi)}
