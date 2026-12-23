import {build} from 'esbuild'
import {chromium} from 'playwright-core'
const launch=o=>chromium.launch({channel:'chrome',...o}).catch(()=>chromium.launch({channel:'msedge',...o}))
const browser=await launch({headless:true})
const page=await browser.newPage()
const skin=await page.evaluate(async src=>{
 const img=new Image()
 img.src=src;await img.decode()
 const c=document.createElement('canvas');c.width=img.width;c.height=img.height
 c.getContext('2d').drawImage(img,0,0)
 return c.toDataURL('image/webp',.94)
},'data:image/png;base64,'+read('art/pilota.png').toString('base64'))
await browser.close()
import {readFileSync as read, writeFileSync,statSync} from 'node:fs'
// foto, modelli e suoni stanno fuori dal programma, uno per pezzo: la pagina li legge, li passa al browser come file e butta subito il testo.
// Dentro il programma ne resterebbero in memoria tre copie (pagina, sorgente, stringhe).
const TIPI={hdr:'application/octet-stream',bin:'application/octet-stream',jpg:'image/jpeg',png:'image/png',webp:'image/webp',glb:'model/gltf-binary'},pezzi=[]
const risorse={name:'risorse',setup(b){b.onLoad({filter:/\.(hdr|jpg|glb|png|webp|bin)$/},a=>{let n=pezzi.findIndex(p=>p.path===a.path);if(n<0)n=pezzi.push({path:a.path,tipo:TIPI[a.path.split('.').pop()]})-1;return {contents:'export default window.RISORSE['+n+']',loader:'js'}})}}
// l'aiutante delle forme lontane diventa un testo: parte come Worker anche aprendo il gioco da file
const aiutante={name:'aiutante',setup(b){b.onLoad({filter:/lontano_lavoro\.js$/},async a=>({contents:(await build({entryPoints:[a.path],bundle:true,minify:true,write:false,format:'iife',target:'es2021'})).outputFiles[0].text,loader:'text'}))}}
const script=(await build({entryPoints:['src/main.js'],bundle:true,minify:!process.env.NOMIN,write:false,target:'es2021',legalComments:'inline',define:{},plugins:[risorse,aiutante,{name:'draco',setup(b){b.onLoad({filter:/draco_(decoder|wasm_wrapper)\.js$/},a=>({contents:read(a.path,'utf8'),loader:'text'}));b.onLoad({filter:/draco_decoder\.wasm$/},a=>({contents:read(a.path),loader:'binary'}))}}]})).outputFiles[0].text
const font=(name,w,style,family)=>'@font-face{font-display:swap;font-family:'+family+';font-weight:'+w+';font-style:'+style+';src:url(data:font/woff2;base64,'+read('node_modules/@fontsource/'+name+'/files/'+name+'-latin-'+w+'-'+style+'.woff2').toString('base64')+') format("woff2")}'
const fonts=font('barlow-condensed',900,'italic','Cond')+font('barlow-condensed',700,'normal','Cond')+font('barlow',600,'normal','Base')
const copyright=['three','meshoptimizer','@fontsource/barlow','@fontsource/barlow-condensed'].map(m=>read('node_modules/'+m+(m==='meshoptimizer'?'/LICENSE.md':'/LICENSE'),'utf8')).join('\n')
const apre="<script>window.RISORSE=[];window.PEZZO=tipo=>{const s=document.currentScript,p=s.previousElementSibling,t=p.textContent;let b;if(Uint8Array.fromBase64)b=Uint8Array.fromBase64(t);else{const c=atob(t),n=c.length;b=new Uint8Array(n);for(let i=0;i<n;i++)b[i]=c.charCodeAt(i)}RISORSE.push(URL.createObjectURL(new Blob([b],{type:tipo})));p.remove();s.remove()}</script>\n"
const fuori=apre+pezzi.map(p=>'<script type="text/plain">'+read(p.path).toString('base64')+'</script><script>PEZZO("'+p.tipo+'")</script>').join('\n')+'\n'
const html=read('src/index.html','utf8').replace('/*STYLE*/',()=>fonts+read('src/style.css','utf8')).replace('<script>/*CODE*/',()=>fuori+'<script>'+script.replaceAll('</script','<\\/script'))
if(process.env.USCITA==='no'){console.log('si compila');process.exit()} // solo controllo, senza scrivere il file grande
writeFileSync(process.env.USCITA||'Midnight Rebels.html',html.replace('PILOT_SKIN_URL',skin)+'\n<!--\n'+copyright+'\n-->')
console.log(process.env.USCITA||'Midnight Rebels.html',statSync(process.env.USCITA||'Midnight Rebels.html').size,'bytes')

const coverB64=statSync('qa/pilot-0.jpg',{throwIfNoEntry:false})?read('qa/pilot-0.jpg').toString('base64'):''
const epicHtml=`<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>TARZA Launcher — Midnight Rebels (Edizione 07)</title>
<style>
*{box-sizing:border-box;margin:0;user-select:none}
body{background:#121216;color:#f5f6fa;font-family:'Segoe UI',system-ui,sans-serif;display:grid;grid-template-columns:230px 1fr;height:100vh;overflow:hidden}
aside{background:#0e0e12;border-right:1px solid #24252e;display:flex;flex-direction:column;padding:22px 14px;gap:6px}
.brand{display:flex;align-items:center;gap:11px;padding:4px 10px 20px}
.badge{background:#ff542a;color:#fff;font-weight:900;font-style:italic;padding:5px 10px;border-radius:5px;font-size:16px}
.brand b{display:block;font-size:17px;letter-spacing:.06em}.brand small{color:#8a8f9e;font-size:10px;letter-spacing:.14em}
.nav{background:transparent;border:0;color:#9da2b4;text-align:left;padding:12px 14px;border-radius:7px;font:600 14px 'Segoe UI',sans-serif;cursor:pointer;display:flex;align-items:center;gap:10px}
.nav:hover,.nav.on{background:#22232c;color:#fff}
.user{margin-top:auto;background:#191a22;border:1px solid #2a2c38;border-radius:8px;padding:12px;display:flex;align-items:center;gap:10px}
.dot{width:9px;height:9px;border-radius:50%;background:#4cf2c8}
main{background:#18181c;padding:26px 34px;overflow:auto;display:flex;flex-direction:column;gap:20px}
.top{display:flex;justify-content:space-between;align-items:center;color:#9da2b4;font-size:12px;letter-spacing:.1em;text-transform:uppercase}
.top span{color:#5ef2e2;font-weight:700}
.hero{position:relative;border-radius:12px;overflow:hidden;min-height:360px;background:#101222 url(data:image/jpeg;base64,${coverB64}) center/cover no-repeat;border:1px solid #2e303e;display:flex;align-items:flex-end;padding:34px}
.hero::before{content:'';position:absolute;inset:0;background:linear-gradient(90deg,rgba(14,14,20,.95) 0%,rgba(14,14,20,.72) 45%,rgba(14,14,20,.1) 100%),linear-gradient(0deg,rgba(18,18,24,.95) 0%,transparent 50%)}
.heroBox{position:relative;max-width:520px;display:flex;flex-direction:column;gap:12px}
.tags{display:flex;gap:8px;flex-wrap:wrap}
.tag{background:#ff542a;color:#fff;font-size:11px;font-weight:800;padding:4px 9px;border-radius:4px;letter-spacing:.08em}
.tag.alt{background:#252734;color:#6ef7e7}
h1{font-size:46px;line-height:.94;font-weight:900;font-style:italic;text-transform:uppercase}
h1 em{color:#ff542a;font-style:italic;display:block}
p{color:#cfd3e2;font-size:14px;line-height:1.45}
.bar{background:#202026;border:1px solid #2e303c;border-radius:10px;padding:16px 20px;display:flex;gap:12px;align-items:center;flex-wrap:wrap}
.play{background:#0078f2;color:#fff;border:0;padding:15px 34px;border-radius:7px;font:800 16px 'Segoe UI',sans-serif;cursor:pointer;letter-spacing:.04em}
.play:hover{background:#1b8aff}
.sec{background:#2b2c36;color:#fff;border:1px solid #3c3e4c;padding:13px 18px;border-radius:7px;font:600 13px 'Segoe UI',sans-serif;cursor:pointer}
.sec:hover{background:#373946}
select,input{background:#14151c;color:#fff;border:1px solid #383a48;padding:11px 13px;border-radius:6px;font:600 13px 'Segoe UI',sans-serif}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}
.card{background:#202026;border:1px solid #2d2f3b;border-radius:9px;padding:16px}
.card b{color:#5ef2e2;font-size:12px;letter-spacing:.09em;display:block;margin-bottom:6px;text-transform:uppercase}
.card span{color:#d7dbe8;font-size:13px;line-height:1.4;display:block}
</style></head><body>
<aside>
 <div class="brand"><span class="badge">07</span><div><b>TARZA</b><small>EPIC LAUNCHER</small></div></div>
 <button class="nav on" onclick="tab(0,this)">🏠 &nbsp; Libreria · Gioca</button>
 <button class="nav" onclick="tab(1,this)">👥 &nbsp; Gioca con Amici</button>
 <button class="nav" onclick="tab(2,this)">⚙ &nbsp; Grafica e Radio</button>
 <div class="user"><span class="dot"></span><div><b id="uNick" style="font-size:13px">Pilota 07</b><small style="color:#8d92a3;font-size:11px;display:block">Pronto · Nessun blocco Windows</small></div></div>
</aside>
<main>
 <div class="top"><div>MIDNIGHT REBELS / RIVA NOVA · EDIZIONE WINDOWS</div><span>● PRONTO A GIOCARE</span></div>
 <section id="t0">
  <div class="hero"><div class="heroBox">
   <div class="tags"><span class="tag">EDIZIONE 07</span><span class="tag alt">OPEN WORLD 3D</span><span class="tag alt">CONTROLLER & SPOTIFY</span></div>
   <h1>Midnight<em>Rebels</em></h1>
   <p>Riviera italiana al tramonto. 18 auto 3D levigate con vernice clearcoat, il tuo Pilota 07 con occhiali e casco opzionale, 7 negozi esplorabili a piedi, polizia a 7 stelle con elicotteri, radio FM/Spotify e multiplayer fino a 8 amici online.</p>
  </div></div>
  <div class="bar" style="margin-top:16px">
   <button class="play" onclick="launch(false)">▶ &nbsp; AVVIA IN FINESTRA DEDICATA</button>
   <button class="sec" onclick="launch(true)">⛶ &nbsp; AVVIA A SCHERMO INTERO</button>
   <label style="margin-left:auto;font-size:12px;color:#aeb3c4">Preset PC:
    <select id="qSel" onchange="saveCfg()">
     <option value="0.65">PC Fascia Bassa (60 FPS Leggera)</option>
     <option value="0.82">Media</option>
     <option value="1" selected>Alta (Consigliata)</option>
     <option value="1.25">Ultra</option>
    </select>
   </label>
  </div>
  <div class="grid" style="margin-top:16px">
   <div class="card"><b>Zero Blocchi Smart App Control</b><span>Si avvia direttamente col motore firmato Microsoft Edge o Chrome su qualsiasi Windows 10 e 11.</span></div>
   <div class="card"><b>Pilota 07 & Interni 3D</b><span>Premi E per scendere, K per mettere o togliere il Casco 07, F per entrare nei 7 negozi o parlare coi passanti.</span></div>
   <div class="card"><b>Radio FM & Spotify</b><span>Premi N in guida per cambiare stazione radio o collegare le tue playlist Spotify.</span></div>
  </div>
 </section>
 <section id="t1" hidden>
  <div class="card" style="padding:24px">
   <b>Multiplayer Online con Amici (Fino a 8 Piloti · Anche su reti diverse)</b>
   <span style="margin:10px 0 18px">1. Premi il pulsante qui sotto per aprire Midnight Rebels.<br>2. Scegli <b>Gioca con amici → Crea invito</b> e manda il codice <b>MR1</b> su WhatsApp o Discord al tuo amico.<br>3. Il tuo amico apre il suo Launcher, preme <b>Ho un invito</b>, incolla MR1 e ti rimanda <b>MR2</b>. Zero server e zero costi!</span>
   <button class="play" onclick="launch(false)">▶ &nbsp; APRI GIOCO E CREA STANZA AMICI</button>
  </div>
 </section>
 <section id="t2" hidden>
  <div class="card" style="padding:24px;display:grid;gap:14px;max-width:560px">
   <b>Profilo Pilota, Ottimizzazione GPU & Spotify</b>
   <label>Nickname Pilota:<br><input id="nickIn" maxlength="18" value="Pilota 07" oninput="saveCfg()" style="width:100%;margin-top:6px"></label>
   <label>Playlist / Brano Spotify (opzionale):<br><input id="spIn" placeholder="https://open.spotify.com/playlist/..." oninput="saveCfg()" style="width:100%;margin-top:6px"></label>
   <label><input type="checkbox" id="helmIn" onchange="saveCfg()"> Indossa Casco 07 all'avvio (disattiva per vedere volto e occhiali)</label>
   <button class="play" onclick="launch(false)">SALVA E AVVIA</button>
  </div>
 </section>
</main>
<script>
function loadCfg(){
 try{
  const p=JSON.parse(localStorage.getItem('riva-1')||'{}')
  if(p.nick){nickIn.value=p.nick;uNick.textContent=p.nick}
  if(p.quality)qSel.value=String(p.quality)
  if(p.spotifyUrl)spIn.value=p.spotifyUrl
  helmIn.checked=!!p.helmet
 }catch{}
}
function saveCfg(){
 try{
  const p=JSON.parse(localStorage.getItem('riva-1')||'{}')
  p.nick=nickIn.value.trim()||'Pilota 07'
  p.quality=Number(qSel.value)||1
  p.shadows=p.quality>0.75
  p.reflect=p.quality>0.75
  p.helmet=helmIn.checked
  if(spIn.value.includes('spotify'))p.spotifyUrl=spIn.value.trim()
  uNick.textContent=p.nick
  localStorage.setItem('riva-1',JSON.stringify(p))
 }catch{}
}
function tab(n,btn){
 document.querySelectorAll('.nav').forEach(b=>b.classList.remove('on'));btn.classList.add('on')
 for(let i=0;i<3;i++)document.getElementById('t'+i).hidden=i!==n
}
function launch(full){
 saveCfg()
 const w=screen.availWidth,h=screen.availHeight
 const win=window.open('Midnight Rebels.html','MidnightRebelsGame','popup=yes,width='+w+',height='+h+',left=0,top=0')
 if(!win)location.href='Midnight Rebels.html'
}
loadCfg()
</script></body></html>`
writeFileSync('Avvia Launcher Epic.html',epicHtml)
console.log('Avvia Launcher Epic.html',statSync('Avvia Launcher Epic.html').size,'bytes')
