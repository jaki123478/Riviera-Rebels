// Il turno degli aiutanti: Qwen (secondo PC), DeepSeek e GLM (Dell) lavorano da soli e non si fermano. Per ogni oggetto: disegno a parti misurate → controllo della forma → nel gioco → costruzione e prove →
// se qualcosa si rompe torna tutto com'era, se va bene si carica su GitHub. Quando nessuno gioca prova anche l'avvio vero e prepara la versione completa. Si ferma solo chiudendo la finestra.
import fs from 'fs';import os from 'os';import net from 'net';import {spawn,execFile} from 'child_process'
import {OGGETTI,parte} from './parti.mjs';import {kit} from './qwen_coda.mjs';import {IDEE} from './idee_turno.mjs'
const CARS='C:/Users/Jaki1/Desktop/cars/',OFF=CARS+'production/officina/',A=OFF+'attrezzi/',U=OFF+'uscite/',G=CARS+'Tarza/',P=G+'src/pezzi/',NODE=process.execPath,GIT='C:/Program Files/Git/cmd/git.exe'
const T=await import('../../../Tarza/node_modules/three/build/three.module.js'),{RoundedBoxGeometry:R}=await import('../../../Tarza/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js')
await new Promise((ok,no)=>net.createServer().once('error',()=>{console.log('Il turno è già aperto in un\'altra finestra.');process.exit(3)}).listen(47113,'127.0.0.1',ok))
try{os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL)}catch{}
const pausa=s=>new Promise(o=>setTimeout(o,s*1000)),ora=()=>new Date().toTimeString().slice(0,5),COL={Qwen:36,DeepSeek:33,GLM:35,Controllo:32,Attenzione:31},dico=(chi,t)=>{console.log(`\x1b[90m${ora()}\x1b[0m \x1b[${COL[chi]||37}m${chi}\x1b[0m ${t}`);fs.appendFileSync(U+'turno.log',`${ora()} ${chi} ${t}\n`)}
const FS_=U+'turno.json',st=fs.existsSync(FS_)?JSON.parse(fs.readFileSync(FS_,'utf8')):{};for(const [k,v] of Object.entries({fatti:{},prove:{},note:{},buoni:[],inventati:0,versioni:0}))st[k]??=v
const FI=U+'idee.json',idee=fs.existsSync(FI)?JSON.parse(fs.readFileSync(FI,'utf8')):{},FD=U+'idee_dati.json',dati=fs.existsSync(FD)?JSON.parse(fs.readFileSync(FD,'utf8')):{}
const salva=()=>{fs.writeFileSync(FS_,JSON.stringify(st,null,1));fs.writeFileSync(FI,JSON.stringify(idee,null,1));fs.writeFileSync(FD,JSON.stringify(dati,null,1));tabella()}
const run=(cmd,arg,o={})=>new Promise(ok=>execFile(cmd,arg,{maxBuffer:2e7,timeout:o.t||600000,cwd:o.cwd||G,env:{...process.env,PATH:'C:/Users/Jaki1/tools/node-v24.19.0-win-x64;C:/Program Files/Git/cmd;'+process.env.PATH,GIT_TERMINAL_PROMPT:'0',...o.env},windowsHide:true},(e,s,r)=>ok({e:e?e.code||1:0,s:(s||'')+(r||'')})))
// ---------- chi lavora ----------
const CHI={Qwen:{ask:'qwen_ask.mjs',env:{LAVORATORE:'qwen'},aut:'qwen'},DeepSeek:{ask:'deepseek_ask.mjs',env:{LAVORATORE:'deepseek'},aut:'deepseek'},GLM:{ask:'deepseek_ask.mjs',env:{LAVORATORE:'deepseek',DELL_MODEL:'glm4:9b'},aut:'glm'}}
const chiedi=async(n,t,max=900,file=[])=>(await run(NODE,[CARS+CHI[n].ask,t,...file],{t:1500000,env:{...CHI[n].env,MAX:String(max),DELL_MAX:String(max)}})).s
const sveglio=async n=>/ok/i.test(await chiedi(n,'Answer with the single word: ok',6))
const presi=new Set(),trovato=n=>['qwen','deepseek','glm'].map(a=>a+'_'+n).find(f=>fs.existsSync(U+f+'.js'))
const mancano=f=>{const m=fs.readFileSync(U+f+'.js','utf8').slice(0,400).match(/; (\d+) parti mancanti/);return m?+m[1]:0}
/** prossimo oggetto da disegnare o da finire */
function prossimo(chi){for(const n of Object.keys({...OGGETTI,...idee})){if(presi.has(n)||st.fatti[n]||fs.existsSync(P+n+'.js'))continue;const f=trovato(n);if(f&&!mancano(f)){st.fatti[n]={f,stato:'disegnato'};continue}if(f&&f.startsWith('qwen_')!==(chi==='Qwen'))continue;if((st.prove[n]||0)<3)return n;st.fatti[n]={f:f||null,stato:'da rifare con Claude o Astra'}}return null}
async function disegna(chi,n){
 presi.add(n);st.prove[n]=(st.prove[n]||0)+1;const f=trovato(n),aut=f?f.split('_')[0]:CHI[chi].aut,env={qwen:CHI.Qwen,deepseek:CHI.DeepSeek,glm:CHI.GLM}[aut].env,mio=chi==='Qwen'?aut!=='qwen':aut==='qwen';if(f&&mio){presi.delete(n);st.prove[n]--;return false}
 dico(chi,(f?'finisce ':'disegna ')+n.replace(/_/g,' '));await new Promise(ok=>{const p=spawn(NODE,['parti.mjs',n],{cwd:A,env:{...process.env,...env},windowsHide:true});let r='';p.stdout.on('data',d=>{r+=d;const L=r.split('\n');r=L.pop();for(const l of L){const q=l.match(/parte (\d+)\/(\d+) giro (\d) \w+ \d+ pezzi (\d+)s (.*)/);if(q)dico(chi,`  parte ${q[1]} di ${q[2]}: ${/^a posto/.test(q[5])?'giusta':'sbagliata, la rifà'} (${q[4]} s)`)}});p.on('close',ok);p.on('error',ok)})
 const g=trovato(n);presi.delete(n);if(g&&!mancano(g)){st.fatti[n]={f:g,stato:'disegnato'};dico(chi,'ha finito '+n.replace(/_/g,' ')+': bel lavoro')}else dico(chi,`${n.replace(/_/g,' ')}: ${g?mancano(g):'tutte le'} parti da rifare`);salva();return true}
// ---------- inventare oggetti nuovi ----------
const LAVORO=['ghisa','acciaio','inox','ottone','verde','blu','rosso','bianco','grigio','nero','gomma','legno','pietra','cemento','vetro','plastica','luce','carta','terra','foglia','tela']
const SCHEMA=(w,h,d,che)=>`You design street objects for a realistic 3D game. Split the object into 5 to 8 simple parts and give exact measures. Units are meters. y is up, the ground is y=0, x is left-right, z is front (positive) and back. The object is centred on x=0, z=0.
Object: ${che}. Total size: width ${w} (x from ${-w/2} to ${w/2}), height ${h} (y from 0 to ${h}), depth ${d} (z from ${-d/2} to ${d/2}).

Answer ONLY with JSON: a list where each part is [sentence, count, [xmin,xmax,ymin,ymax,zmin,zmax]].
Allowed sentences, copy this style exactly:
"one rounded box of verde, width 0.6, height 0.9, depth 0.4, radius 0.03, at x 0, y 0.5, z 0"
"for x of -0.2, 0.2: one vertical cylinder of acciaio, radius 0.02, height 0.8, at x, y 0.4, z 0"
"for x of -0.2, 0.2, and for z of -0.1, 0.1: one sphere of ottone, radius 0.02, at x, y 0.9, z"
"one asta of inox radius 0.015 from [-0.3,0.8,0.2] to [0.3,0.8,0.2]"
"one flat anello of ghisa, radius 0.25, thickness 0.012, at x 0, y 0.6, z 0"
"tornito of pietra with profile [[0.2,0],[0.15,0.3],[0.001,0.5]] at 0, 0, 0"
Rules: at x, y, z is the CENTRE of the part, so a box of height 0.9 standing on the ground has y 0.45. count is how many pieces the sentence makes. The box is where the pieces are, computed from the numbers. Every part must touch another part: nothing floats. The first part stands on the ground. Materials: ${LAVORO.join(', ')}.`
export function buona(L,w,h,d){if(!Array.isArray(L)||L.length<4||L.length>9)return 'servono da 4 a 9 parti';for(const p of L){if(!Array.isArray(p)||typeof p[0]!=='string'||!Number.isInteger(p[1])||p[1]<1||p[1]>16||!Array.isArray(p[2])||p[2].length!==6||!p[2].every(Number.isFinite))return 'una parte è scritta male';if(!LAVORO.some(m=>p[0].includes(m)))return 'manca il materiale';if(!/rounded box|vertical cylinder|sphere|asta|tubo|flat anello|standing anello|tornito|lying along/.test(p[0]))return 'forma sconosciuta';const q=p[2],m=.06;if(q[0]<-w/2-m||q[1]>w/2+m||q[2]<-m||q[3]>h+m||q[4]<-d/2-m||q[5]>d/2+m||q[0]>q[1]||q[2]>q[3]||q[4]>q[5])return 'una parte esce dalle misure'}return L.some(p=>p[2][2]<.04)?'':'non tocca terra'}
const lista=t=>{const i=t.indexOf('['),j=t.lastIndexOf(']');try{return JSON.parse(t.slice(i,j+1).replace(/,\s*\]/g,']'))}catch{return null}}
async function inventa(){
 let q=[...IDEE,...(st.extra||[])].find(i=>!OGGETTI[i[0]]&&!idee[i[0]]&&(st.note[i[0]]||0)<3)
 if(!q){dico('Qwen','pensa a oggetti nuovi per la città');const t=lista(await chiedi('Qwen',`Suggest 8 new realistic objects for the sidewalks of an Italian seaside town in a 3D game. Do not repeat these: ${[...IDEE.map(i=>i[0]),...Object.keys(OGGETTI),...Object.keys(idee)].join(', ')}. Answer ONLY with JSON: a list of [name_in_italian_with_underscores, short English description with colours and parts, width, height, depth, 1 if it stands near the road or 0 if near the wall]. Sizes in meters, width up to 2, height up to 3, depth up to 1.2.`,900))||[]
  st.extra=(st.extra||[]).concat(t.filter(i=>Array.isArray(i)&&/^[a-z]+(_[a-z]+)*$/.test(i[0])&&typeof i[1]==='string'&&[2,3,4].every(k=>i[k]>.1&&i[k]<=3)&&!OGGETTI[i[0]]&&!idee[i[0]]).map(i=>[...i.slice(0,5),i[5]?1:0,5]));salva();return}
 const [n,che,w,h,d]=q;dico('Qwen','studia le misure di '+n.replace(/_/g,' '));let note='';for(let k=0;k<2;k++){const L=lista(await chiedi('Qwen',SCHEMA(w,h,d,che)+(note?'\nYour last answer was refused: '+note+'. Write it again, correct.':''),1500));note=buona(L,w,h,d);if(!note){idee[n]=L;dati[n]={bordo:q[5],ogni:q[6]||5};st.inventati++;dico('Qwen',`${L.length} parti misurate per ${n.replace(/_/g,' ')}`);salva();return}}
 st.note[n]=(st.note[n]||0)+1;dico('Attenzione',n+': misure non valide ('+note+')');salva()}
// ---------- controllo della forma ----------
function forma(f){
 const cod=fs.readFileSync(U+f+'.js','utf8');if(/\b(import|require|process|fetch|globalThis|eval|Function|constructor|window|document|XMLHttpRequest|WebSocket|localStorage|while)\b/.test(cod.replace(/^\/\/.*$/m,'')))return {no:'parole vietate'}
 const B=[];let tri=0;const K=kit((m,g,x=0,y=0,z=0,ry=0,rx=0,rz=0)=>{g=g.clone();g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(1,1,1)));g.computeBoundingBox();tri+=(g.index?.count||g.attributes.position.count)/3;B.push(g.boundingBox.clone())},Object.fromEntries(LAVORO.map(m=>[m,m])),T,R)
 const corpo=cod.replace(/^[\s\S]*?export function \w+\(K\)\{/,'').replace(/\}\s*$/,''),q=parteLibera(corpo,K);if(q)return {no:q};const tot=new T.Box3();B.forEach(b=>tot.union(b));if(![...tot.min,...tot.max].every(Number.isFinite))return {no:'numeri non validi'}
 if(tot.min.y>.03)return {no:'non tocca terra'};if(tri>26000)return {no:'troppo pesante: '+tri};const visti=new Set(B.map((b,i)=>b.min.y<.05?i:-1).filter(i=>i>=0)),coda=[...visti];while(coda.length){const b=B[coda.pop()].clone().expandByScalar(.03);B.forEach((c,i)=>{if(!visti.has(i)&&b.intersectsBox(c)){visti.add(i);coda.push(i)}})}
 return visti.size<B.length?{no:`${B.length-visti.size} pezzi restano per aria`}:{hw:(tot.max.x-tot.min.x)/2,hl:(tot.max.z-tot.min.z)/2,h:tot.max.y,tri:Math.round(tri)}}
import vm from 'vm'
const parteLibera=(c,K)=>{try{vm.runInNewContext('(()=>{'+c+'})()',{K,Math},{timeout:3000});return ''}catch(e){return 'errore: '+e.message}}
// ---------- nel gioco, con ritorno indietro ----------
const BL=U+'git.blocco',prendi=async()=>{for(let i=0;;i++)try{fs.mkdirSync(BL);return}catch{try{if(Date.now()-fs.statSync(BL).mtimeMs>900000)fs.rmdirSync(BL)}catch{}if(i===0)dico('Controllo','aspetta: sta caricando Claude');await pausa(10)}},lascia=()=>{try{fs.rmdirSync(BL)}catch{}}
const foto=()=>Object.fromEntries(fs.readdirSync(P).map(f=>[f,fs.readFileSync(P+f)])),rimetti=F=>{for(const f of fs.readdirSync(P))if(!F[f])fs.unlinkSync(P+f);for(const [f,b] of Object.entries(F))fs.writeFileSync(P+f,b)}
/** costruzione e prove senza finestra: '' se è tutto a posto */
const firma=()=>['src/','src/pezzi/'].flatMap(d=>fs.readdirSync(G+d).filter(f=>f.endsWith('.js')).map(f=>f+fs.statSync(G+d+f).mtimeMs)).join('|')
let sana=''
async function prove(){if(sana&&sana===firma())return '';const inizio=firma(),no=await provaTutto();if(!no&&inizio===firma())sana=inizio;return no}
async function provaTutto(){let r=await run(NODE,['build.mjs'],{env:{NOMIN:'1',USCITA:'no'}});if(r.e||!/si compila/.test(r.s))return 'non si compila: '+r.s.trim().split('\n').slice(-2).join(' ').slice(0,200)
 r=await run(NODE,[A+'indefiniti.mjs']);if(r.e)return 'nomi non dichiarati';for(const p of ['nuoto','scavalco','sterzo','urti']){r=await run(NODE,['tools/prova_'+p+'.mjs']);if(r.e||/^NO/m.test(r.s))return `prova ${p} non passata: `+(r.s.split('\n').find(l=>/^NO/.test(l))||r.s.trim().split('\n').pop()||'').slice(0,160)}return ''}
async function posto(n,q){const r=await run(NODE,['--input-type=module','-e',`const {street,fila,PEZZI}=await import('./src/street.js');const o=street(),n=${JSON.stringify(n)};if(o.some(p=>p.m===n)){console.log('GIA')}else{const d=${JSON.stringify(dati[n]||null)};let b=null;if(d)for(let k=22;k<=101;k+=1.5)for(let s=0;s<d.ogni;s++){const p=[k,d.bordo,d.ogni,s,${q.hl.toFixed(2)},${q.hw.toFixed(2)}],t=fila(o,n,p).length;if(!b||t>b.t)b={t,p}}console.log('POSTO'+JSON.stringify(b))}`]);if(/GIA/.test(r.s))return 'gia';const m=r.s.match(/POSTO(.*)/);try{const b=JSON.parse(m[1]);return b&&b.t>=4?b.p:null}catch{return null}}
const scriviPosti=o=>fs.writeFileSync(P+'posti.js',`// Posti degli oggetti aggiunti dal turno degli aiutanti: nome:[posto lungo z, bordo strada, ogni quanti, scarto, ingombro x, ingombro z]. Lo scrive attrezzi/turno.mjs\nexport const POSTI={${Object.entries(o).map(([k,v])=>k+':'+JSON.stringify(v)).join(',')}}\n`)
const leggiPosti=()=>{const m=fs.readFileSync(P+'posti.js','utf8').match(/POSTI=(\{.*\})/);return Object.fromEntries([...(m?.[1]||'').matchAll(/(\w+):(\[[^\]]*\])/g)].map(q=>[q[1],JSON.parse(q[2])]))}
async function carica(titolo){const c=['src/pezzi','tools/qwen','tools/glm','tools/deepseek'];for(const f of fs.readdirSync(U)){const m=f.match(/^(qwen|glm|deepseek)_(\w+)\.js$/);if(m&&st.fatti[m[2]]){const t=fs.readFileSync(U+f,'utf8');if(/192\.168\.|10\.\d+\.\d+\.\d+/.test(t))return 'indirizzo di casa in '+f;fs.mkdirSync(G+'tools/'+m[1],{recursive:true});fs.writeFileSync(G+'tools/'+m[1]+'/'+f,t)}}
 const mio=c.filter(p=>fs.existsSync(G+p));await run(GIT,['-c','core.safecrlf=false','add','--',...mio]);const g=await run(GIT,['-c','user.name=Pilota 07','-c','user.email=noreply@example.com','commit','-q','-m',titolo,'-m','Disegnato dagli aiutanti in locale; costruzione e prove passate da sole.','--',...mio]);if(g.e)return /nothing to commit|no changes/.test(g.s)?'':g.s.slice(0,160);const p=await run(GIT,['push','-q','origin','main','main:amico']);return p.e?'il caricamento riproverà al prossimo giro':''}
async function monta(){
 const n=Object.keys(st.fatti).find(k=>st.fatti[k].stato==='disegnato'&&!fs.existsSync(P+k+'.js'));if(!n)return false
 const v=st.fatti[n],nome=n.replace(/_/g,' '),q=forma(v.f);if(q.no){v.stato='scartato: '+q.no;dico('Attenzione',`${nome} non entra nel gioco: ${q.no}`);if((st.prove[n]||0)<3&&idee[n]&&/aria|terra/.test(q.no)){delete idee[n];st.note[n]=(st.note[n]||0)+1;delete st.fatti[n];st.prove[n]=0;for(const a of ['qwen','deepseek','glm'])if(fs.existsSync(U+a+'_'+n+'.js'))fs.renameSync(U+a+'_'+n+'.js',U+'scarto_'+a+'_'+n+'.txt')}salva();return true}
 await prendi();try{
  const prima=foto(),guasto=await prove();if(guasto){dico('Attenzione','il gioco ha già un errore, non degli aiutanti: '+guasto+' · riprovo tra 5 minuti');lascia();await pausa(300);return true}
  await run(NODE,['monta_pezzi.mjs',v.f],{cwd:A});let p=await posto(n,q);if(p&&p!=='gia'){scriviPosti({...leggiPosti(),[n]:p})}
  if(!p){rimetti(prima);v.stato='pronto, aspetta un posto';dico('Controllo',`${nome} è bello e pronto: il posto lo sceglie Claude`);const e=await carica(`feat: ${nome} disegnato (${v.f.split('_')[0]})`);if(e)dico('Attenzione',e);salva();return true}
  dico('Controllo',`${nome} è nel gioco: costruisco e provo`);const no=await prove();if(no){rimetti(prima);v.stato='scartato: '+no;dico('Attenzione',`${nome} faceva danni (${no}): tolto, tutto come prima`);salva();return true}
  v.stato='nel gioco';st.buoni.push(n);const e=await carica(`feat: ${nome} nelle strade (${v.f.split('_')[0]})`);dico('Controllo',`${nome}: prove passate${e?', '+e:' e caricato su GitHub'}`);salva();return true
 }finally{lascia()}}
// ---------- versione completa, solo quando nessuno gioca ----------
const giocano=async()=>/SI/.test((await run('powershell',['-NoProfile','-Command',"if(Get-CimInstance Win32_Process -Filter \"Name='chrome.exe' or Name='msedge.exe' or Name='firefox.exe'\" | Where-Object {$_.CommandLine -match 'Midnight'}){'SI'}else{'NO'}"])).s)
let avviso=0
async function versione(){
 const nuovi=st.buoni.length-(st.versione||0);if(nuovi<3)return;if(await giocano()){if(Date.now()-avviso>3600000){avviso=Date.now();dico('Controllo','il gioco è aperto: la versione completa la preparo quando lo chiudi')}return}
 await prendi();try{dico('Controllo','nessuno gioca: preparo e avvio la versione completa');const F=OFF+'turno.html',b=await run(NODE,['build.mjs'],{env:{USCITA:F}});if(b.e){dico('Attenzione','versione completa non riuscita');return}await pausa(100)
  let r;for(let k=0;k<2;k++){r=await run(NODE,['avvio.mjs',F],{cwd:A,t:240000});if(/errori 0/.test(r.s))break;await pausa(40)}
  if(/errori 0/.test(r.s)&&!await giocano()){fs.copyFileSync(F,G+'Midnight Rebels.html');const d=(await run('powershell',['-NoProfile','-Command',"[Environment]::GetFolderPath('Desktop')"])).s.trim();fs.copyFileSync(F,d+'/Midnight Rebels.html');st.versione=st.buoni.length;st.versioni++;dico('Controllo','versione completa provata: parte bene, è pronta sul Desktop')}
  else if(!/errori 0/.test(r.s)){const via=st.buoni.splice(st.versione||0),prima=foto(),pp=leggiPosti();for(const n of via){try{fs.unlinkSync(P+n+'.js')}catch{}delete pp[n];st.fatti[n].stato='scartato: il gioco non partiva bene'}scriviPosti(pp);await run(NODE,['monta_pezzi.mjs'],{cwd:A});const no=await prove();if(no)rimetti(prima);else await carica('fix: tolti gli ultimi oggetti, il gioco non partiva bene');dico('Attenzione','il gioco non partiva bene: tolti gli ultimi '+via.length+' oggetti')}
  salva()}finally{lascia()}}
// ---------- ricerca di errori nel codice: solo proposte, non toccano i file ----------
async function rilegge(chi){
 const F=fs.readdirSync(G+'src').filter(f=>f.endsWith('.js')).map(f=>[f,fs.statSync(G+'src/'+f).size]).filter(([f,s])=>s<14000&&s>1500);const da=F.filter(([f,s])=>st.note['letto_'+f]!==s);if(!da.length)return false
 const [f,s]=da[Math.random()*da.length|0];dico(chi,'rilegge '+f+' e cerca errori');const t=await chiedi(chi,'Review this file of a Three.js game. Find at most 2 REAL bugs that break the game for the player (wrong sign, missing null check that crashes, division by zero, listener never removed). For each write: the exact line, why it breaks, the corrected line. If you find nothing certain answer only: NOTHING. Be strict, no style advice.',500,[G+'src/'+f]);st.note['letto_'+f]=s
 if(t.trim()&&!/^\s*NOTHING/i.test(t)){const g=chi==='Qwen'?'GLM':'Qwen',v=await chiedi(g,`Another reviewer says this about ${f}. Is it a real bug? Answer TRUE or FALSE and one short reason.\n${t.slice(0,2500)}`,80,[G+'src/'+f]);if(/TRUE/i.test(v)){fs.appendFileSync(U+'note_turno.md',`\n## ${f} · ${chi}, confermato da ${g}\n${t.trim().slice(0,1800)}\n`);dico(chi,'ha una proposta per '+f+': la lascio a Claude')}else dico(g,'non è d\'accordo: niente da correggere in '+f)}else dico(chi,f+': niente errori');salva();return true}
function tabella(){const V=Object.entries(st.fatti),c=r=>V.filter(([,v])=>r.test(v.stato)).map(([n,v])=>`${n} (${(v.f||'').split('_')[0]})`);fs.writeFileSync(U+'turno.md',`# Turno degli aiutanti\n\nNel gioco: ${c(/nel gioco/).join(', ')||'-'}\n\nPronti, manca il posto: ${c(/aspetta/).join(', ')||'-'}\n\nScartati o da rifare: ${V.filter(([,v])=>/scartato|rifare/.test(v.stato)).map(([n,v])=>n+' · '+v.stato).join('; ')||'-'}\n\nOggetti inventati da Qwen: ${st.inventati}. Versioni complete provate: ${st.versioni}. Proposte sul codice: note_turno.md\n`)}
// ---------- i tre cicli ----------
const sempre=async(nome,fa)=>{for(;;)try{await fa()}catch(e){dico('Attenzione',nome+': '+String(e.message).slice(0,200));await pausa(30)}}
async function lavora(chi){let dorme=0;while(!await sveglio(chi)){if(!dorme++)dico('Attenzione',chi+' non risponde: PC spento? Riprovo ogni 2 minuti');await pausa(120)}if(dorme)dico(chi,'è tornato')
 const n=prossimo(chi);if(n&&await disegna(chi,n))return;if(chi==='Qwen'){if(Object.values(st.fatti).filter(v=>v.stato==='disegnato').length<6)await inventa();else if(!await rilegge(chi))await pausa(60)}else if(!await rilegge(chi))await pausa(60)}
if(process.env.PROVA){const L=Object.keys(OGGETTI).filter(trovato).map(n=>[n,trovato(n),mancano(trovato(n)),JSON.stringify(forma(trovato(n)))].join(' '));console.log(L.join('\n'));process.exit(0)}
process.on('unhandledRejection',e=>dico('Attenzione',String(e).slice(0,200)));lascia();dico('Controllo','Turno aperto: Qwen sul secondo PC, DeepSeek e GLM sul Dell. Non si fermano mai; chiudi la finestra per fermarli.');salva()
let giro=0;sempre('Qwen',()=>lavora('Qwen'));sempre('Dell',()=>lavora(giro++%2?'GLM':'DeepSeek'));sempre('Controllo',async()=>{if(!await monta()){await versione();await pausa(45)}})
