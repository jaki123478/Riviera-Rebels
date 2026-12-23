// Conto del giocatore sul server: numero virtuale, accesso Google facoltativo, progressi salvati. La chiave resta su questo computer.
const K='mr-conto'
const book=()=>{try{return JSON.parse(localStorage.getItem(K)||'{}')}catch{return {}}}
export const conto={
 url:'',me:null,google:null,lobby:[],
 async api(path,o={}){
  const r=await fetch(this.url+'/api/'+path,{method:o.method||'GET',headers:{...o.body&&{'Content-Type':'application/json'},...this.me?.chiave&&{Authorization:'Bearer '+this.me.chiave}},body:o.body&&JSON.stringify(o.body),signal:AbortSignal.timeout(9000)})
  const j=await r.json().catch(()=>({}));if(!r.ok){const e=Error(j.errore||'Il server non risponde.');e.code=r.status;throw e}return j
 },
 keep(m){this.me={...this.me,...m};const b=book();b[this.url]={chiave:this.me.chiave};try{localStorage.setItem(K,JSON.stringify(b))}catch{}},
 /** si collega al server, legge le lobby aperte e prende (o ritrova) il tuo numero */
 async open(url,nick){
  if(url!==this.url){this.url=url;this.me=null}
  await this.refresh()
  if(!this.me){
   const c=book()[url];if(c?.chiave){this.me=c;try{this.keep(await this.api('io'))}catch(e){if(e.code!==401)throw e;this.me=null}}
   if(!this.me)this.keep(await this.api('ospite',{method:'POST',body:{nick}}))
  }
  return this.me
 },
 /** ritrova l'accesso già fatto su questo server, senza crearne uno nuovo; null se è scaduto */
 async riprendi(url){this.url=url;const c=book()[url];if(!c?.chiave)return null;this.me=c;try{this.keep(await this.api('io'));return this.me}catch(e){this.me=null;if(e.code===401)return null;throw e}},
 async refresh(){const s=await this.api('stato');this.google=s.google;this.lobby=Array.isArray(s.lobby)?s.lobby:[];return this.lobby},
 async signIn(credential,nick){const r=await this.api('google',{method:'POST',body:{credential,nick}});this.keep(r);return r},
 upload(progressi){return this.api('io',{method:'PUT',body:{progressi}}).then(r=>{this.me.quando=r.quando;return r})},
 async download(){return (await this.api('io')).progressi},
 /** disegna il pulsante di Google dentro el; done(risposta) dopo l'accesso */
 async button(el,nick,done,fail){
  if(!this.google)return
  if(!/^https?:$/.test(location.protocol)){el.textContent='Per entrare con Google apri il gioco dall’indirizzo del server, non dal file.';return}
  try{
   if(!window.google?.accounts?.id)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.onload=ok;s.onerror=()=>no(Error('Google non raggiungibile.'));document.head.append(s)})
   window.google.accounts.id.initialize({client_id:this.google,callback:r=>this.signIn(r.credential,nick()).then(done,fail)})
   window.google.accounts.id.renderButton(el,{theme:'filled_black',size:'large',locale:'it',text:'continue_with'})
  }catch(e){fail(e)}
 }
}
