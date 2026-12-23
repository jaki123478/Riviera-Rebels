// Accesso all'avvio: ogni persona ha il suo account, con nome e password, e la sua partita. Senza account si gioca lo stesso ma non si salva niente.
// Se il gioco è aperto dal server l'account sta sul server e vale su ogni computer; se è aperto dal file sta su questo PC. La password non si conserva mai: solo la sua impronta.
import {conto} from './conto.js'
const K='riva-conti',S='riva-conto-',A='riva-attivo',GIRI=210000
const b64=u=>btoa(String.fromCharCode(...u)),da64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),basso=n=>n.normalize('NFKC').trim().toLowerCase()
/** impronta della password: PBKDF2 con sale casuale, lenta apposta */
export async function impronta(parola,sale,giri=GIRI){
 if(!globalThis.crypto?.subtle)throw Error('Questo browser non permette account da questo indirizzo: apri il gioco dal file o dal server.')
 const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(parola.normalize('NFKC')),'PBKDF2',false,['deriveBits'])
 return b64(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:da64(sale),iterations:giri},k,256)))
}
/** torna il problema in parole semplici, o '' */
export const controlla=(nome,parola)=>!/^[\p{L}\p{N}][\p{L}\p{N} _.-]{1,14}[\p{L}\p{N}]$/u.test(nome.trim())?'Il nome deve avere da 3 a 16 lettere o numeri.':parola.length<6?'La password deve avere almeno 6 caratteri.':parola.length>100?'Password troppo lunga.':''
/** gli account di questo PC. mem e sess sono localStorage e sessionStorage, o finti nelle prove */
export class Registro{
 constructor(mem,sess,giri=GIRI){this.mem=mem;this.sess=sess;this.giri=giri}
 leggi(){try{const s=JSON.parse(this.mem.getItem(K)||'null');if(s&&typeof s.conti==='object'&&s.conti)return s}catch{}return {attivo:null,conti:{}}}
 scrivi(s){this.mem.setItem(K,JSON.stringify(s))}
 chiave(id){return S+id}
 get attivo(){try{const s=this.leggi(),id=this.sess.getItem(A)||s.attivo;return id&&Object.hasOwn(s.conti,id)?id:null}catch{return null}}
 conto(id){const s=this.leggi();return id&&Object.hasOwn(s.conti,id)?s.conti[id]:null}
 get elenco(){return Object.entries(this.leggi().conti).map(([id,c])=>({id,nome:c.nome,server:!!c.server})).sort((a,b)=>a.nome.localeCompare(b.nome))}
 /** la partita che c'era prima degli account passa al primo che se ne crea uno */
 eredita(id){return !!this.conto(id)?.eredita}
 collega(id,ricorda){const s=this.leggi();s.attivo=ricorda?id:null;this.scrivi(s);this.sess.setItem(A,id);return id}
 esci(){const s=this.leggi();s.attivo=null;this.scrivi(s);this.sess.removeItem(A)}
 trova(nome){const n=basso(nome);return Object.entries(this.leggi().conti).find(([,c])=>!c.server&&basso(c.nome)===n)?.[0]||null}
 async crea(nome,parola,ricorda=true){
  const no=controlla(nome,parola);if(no)throw Error(no);if(this.trova(nome))throw Error('Su questo PC c’è già un account con questo nome.')
  const sale=b64(crypto.getRandomValues(new Uint8Array(16))),prova=await impronta(parola,sale,this.giri),s=this.leggi(),id=b64(crypto.getRandomValues(new Uint8Array(9))).replace(/\W/g,'x')
  s.conti[id]={nome:nome.trim(),sale,giri:this.giri,prova,eredita:!Object.keys(s.conti).length};this.scrivi(s);return this.collega(id,ricorda)
 }
 async entra(nome,parola,ricorda=true){
  const id=this.trova(nome),c=this.conto(id),h=await impronta(parola,c?.sale||'AAAAAAAAAAAAAAAAAAAAAA==',c?.giri||this.giri)
  if(!c||h!==c.prova)throw Error('Nome o password non corretti.');return this.collega(id,ricorda)
 }
 /** account del server: qui resta solo il nome, la chiave la tiene conto.js */
 segna(nome,ricorda=true){const id='s-'+basso(nome).replace(/[^\p{L}\p{N}]/gu,'_'),s=this.leggi();s.conti[id]??={nome:nome.trim(),server:true,eredita:!Object.keys(s.conti).length};this.scrivi(s);return this.collega(id,ricorda)}
}
const E=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids.filter(k=>k!=null&&k!==false));return e}
let aperta=null
/** la finestra è aperta: il gioco sotto non deve ascoltare tasti e controller */
export const accessoAperto=()=>!!aperta
/** il gioco arriva da un server con gli account? */
export async function serverConti(){if(!/^https?:$/.test(location.protocol))return false;try{conto.url=location.origin;await Promise.race([conto.refresh(),new Promise((_,no)=>setTimeout(()=>no(Error('tempo')),3000))]);return true}catch{conto.url='';return false}}
/**
 * Apre la finestra e aspetta la scelta: {id,nuovo,online} con un account, {id:null} per chi gioca senza.
 * o = {registro, motivo, server: promessa di serverConti(), scarica(): progressi sul server, chiudibile}
 */
export function accedi(o){
 if(aperta)return aperta
 return aperta=new Promise(fine=>{
  const R=o.registro,L=R.elenco;let crea=!L.length,occupato=false,rete=false
  const nome=E('input',{type:'text',name:'username',maxLength:16,autocomplete:'username',spellcheck:false}),parola=E('input',{type:'password',name:'password',maxLength:100}),ancora=E('input',{type:'password',name:'password2',maxLength:100,autocomplete:'new-password'}),ricorda=E('input',{type:'checkbox',checked:true})
  const titolo=E('h2'),nota=E('p',{className:'nota'}),avviso=E('div',{className:'avviso'}),vai=E('button',{type:'submit',className:'hot'}),cambia=E('button',{type:'button'}),senza=E('button',{type:'button',className:'piano'}),rip=E('label',{},'Ripeti la password',ancora),nomi=E('div',{className:'nomi'}),google=E('div',{className:'gsi'})
  avviso.setAttribute('role','alert')
  const form=E('form',{method:'dialog'},E('div',{className:'kicker',textContent:'Midnight Rebels'}),titolo,nota,nomi,E('label',{},'Nome',nome),E('label',{},'Password',parola),rip,E('label',{className:'riga'},ricorda,'Resta collegato su questo PC'),avviso,E('div',{className:'tasti'},vai,cambia),google,senza)
  const d=E('dialog',{id:'accesso'},form);d.setAttribute('aria-label','Accesso')
  const chiudi=r=>{ferma=true;aperta=null;d.close();d.remove();fine(r)}
  const disegna=()=>{
   titolo.textContent=crea?'Crea il tuo account':'Entra nel tuo account'
   nota.textContent=(o.motivo?o.motivo+' ':'')+(crea?'Progressi, crediti e auto si salvano nel tuo account.'+(!L.length&&o.vecchia?' La partita già presente su questo PC passa a te.':'')+' Usa una password solo per il gioco: se la dimentichi non si recupera.':'Ogni persona ha la sua partita: scegli il nome e scrivi la password.')
   parola.autocomplete=crea?'new-password':'current-password';rip.hidden=!crea;vai.textContent=occupato?'Un momento…':crea?'Crea ed entra':'Entra';vai.disabled=occupato;cambia.textContent=crea?'Ho già un account':'Crea un account nuovo'
   senza.textContent=o.chiudibile?'Torna al gioco':'Gioca senza account · non salva niente'
   nomi.replaceChildren(...(crea?[]:L.filter(c=>c.server===rete).slice(0,8).map(c=>E('button',{type:'button',textContent:c.nome,className:basso(nome.value||' ')===basso(c.nome)?'on':'',onclick:()=>{nome.value=c.nome;disegna();parola.focus()}}))))
  }
  const dice=t=>{avviso.textContent=t||''}
  form.onsubmit=async e=>{
   e.preventDefault();if(occupato)return;const n=nome.value.trim(),p=parola.value,no=crea?controlla(n,p)||(p!==ancora.value?'Le due password sono diverse.':''):!n||!p?'Scrivi nome e password.':'';if(no)return dice(no)
   occupato=true;dice('');disegna()
   try{
    let id,online=null
    if(rete){const r=await conto.api(crea?'registra':'entra',{method:'POST',body:{nome:n,parola:p}});conto.keep(r);id=R.segna(r.nick||n,ricorda.checked);if(!crea)online=await o.scarica()}
    else id=crea?await R.crea(n,p,ricorda.checked):await R.entra(n,p,ricorda.checked)
    parola.value=ancora.value='';chiudi({id,nuovo:crea,online})
   }catch(x){occupato=false;disegna();dice(x.name==='TimeoutError'||x.message==='Failed to fetch'?'Il server non risponde, riprova.':x.message);parola.select()}
  }
  cambia.onclick=()=>{crea=!crea;dice('');disegna();nome.focus()}
  senza.onclick=()=>chiudi(o.chiudibile?null:{id:null})
  // Esc non chiude: bisogna scegliere. I tasti premuti qui non arrivano al gioco
  d.oncancel=e=>{e.preventDefault();if(o.chiudibile)chiudi(null)};for(const t of ['keydown','keyup','keypress','pointerdown','wheel'])d.addEventListener(t,e=>e.stopPropagation())
  document.body.append(d);disegna();d.showModal();(L.length?parola:nome).focus();if(L.length===1){nome.value=L[0].nome;disegna()}
  o.server?.then(si=>{if(!si||ferma)return;rete=true;disegna();conto.button(google,()=>nome.value||'Pilota',async r=>{try{const id=R.segna(r.nick,ricorda.checked);chiudi({id,nuovo:!r.ritrovato,online:r.ritrovato?await o.scarica():null})}catch(x){dice(x.message)}},x=>dice(x.message))})
  // controller: croce o levetta per spostarsi, A per premere; per scrivere serve la tastiera
  let ferma=false,giu=true,passo=0
  const giro=()=>{if(ferma)return;requestAnimationFrame(giro);const g=[...(navigator.getGamepads?.()||[])].find(g=>g?.connected);if(!g)return;const F=[...form.querySelectorAll('input,button')].filter(x=>!x.disabled&&x.offsetParent),v=(g.buttons[13]?.pressed||g.axes[1]>.6)-(g.buttons[12]?.pressed||g.axes[1]<-.6),t=performance.now()
   if(v&&t>passo){passo=t+220;F[(F.indexOf(document.activeElement)+v+F.length)%F.length]?.focus()}else if(!v)passo=0
   const a=!!g.buttons[0]?.pressed;if(a&&!giu){const x=document.activeElement;if(x?.matches('button,[type=checkbox]'))x.click();else if(x?.matches('input'))dice('Per scrivere nome e password usa la tastiera.')}giu=a}
  requestAnimationFrame(giro)
 })
}
