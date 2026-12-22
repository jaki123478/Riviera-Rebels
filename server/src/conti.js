// Conti dei giocatori: numero di telefono virtuale, nome, amici e progressi salvati sul server.
// Si entra come ospite oppure con Google. Di Google si conserva solo un'impronta del codice utente: mai email, nome o foto.
import {createHash,createPublicKey,randomBytes,randomInt,verify} from 'node:crypto'
import {mkdirSync,readFileSync,renameSync,writeFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
const hash=s=>createHash('sha256').update(String(s)).digest('hex')
/** testo pulito per nomi e messaggi */
export const clean=(s,n)=>String(s??'').replace(/[\u0000-\u001f<>&"]/g,'').trim().slice(0,n)
export const isTel=t=>typeof t==='string'&&/^07\d{5}$/.test(t)
const SAVE=300*1024,DAY=864e5

/** chiavi pubbliche di Google, tenute in memoria finché valgono */
let keys=null,until=0
async function googleKeys(){
 if(keys&&Date.now()<until)return keys
 const r=await fetch('https://www.googleapis.com/oauth2/v3/certs');if(!r.ok)throw Error('chiavi Google non disponibili')
 keys=(await r.json()).keys;until=Date.now()+(Number(/max-age=(\d+)/.exec(r.headers.get('cache-control')||'')?.[1])||3600)*1000;return keys
}
/** Controlla firma, destinatario e scadenza del biglietto di Google; restituisce il codice utente */
export async function googleUser(ticket,client,getKeys=googleKeys,now=Date.now()){
 const [h,p,s]=String(ticket).split('.');if(!h||!p||!s||ticket.length>8000)throw Error('biglietto non valido')
 const part=x=>JSON.parse(Buffer.from(x,'base64url').toString()),head=part(h),body=part(p)
 if(head.alg!=='RS256')throw Error('firma non valida')
 const jwk=(await getKeys()).find(k=>k.kid===head.kid);if(!jwk)throw Error('chiave sconosciuta')
 if(!verify('RSA-SHA256',Buffer.from(h+'.'+p),createPublicKey({key:jwk,format:'jwk'}),Buffer.from(s,'base64url')))throw Error('firma non valida')
 if(!client||body.aud!==client||!['accounts.google.com','https://accounts.google.com'].includes(body.iss)||!(body.exp*1000>now)||!body.sub)throw Error('biglietto non valido')
 return String(body.sub)
}

export class Conti{
 constructor(dir){
  this.file=join(dir,'giocatori.json');this.dir=dir
  this.db=existsSync(this.file)?JSON.parse(readFileSync(this.file,'utf8')):{sale:randomBytes(16).toString('hex'),conti:{}}
  this.keys=new Map();this.tels=new Map();this.users=new Map()
  for(const [id,c] of Object.entries(this.db.conti)){for(const k of c.chiavi)this.keys.set(k,id);this.tels.set(c.tel,id);if(c.google)this.users.set(c.google,id)}
 }
 // scrive su un file provvisorio e poi lo scambia: un arresto a metà non rovina i dati
 save(){clearTimeout(this.t);this.t=setTimeout(()=>this.flush(),1500);this.t.unref?.()}
 flush(){clearTimeout(this.t);mkdirSync(this.dir,{recursive:true});writeFileSync(this.file+'.nuovo',JSON.stringify(this.db));renameSync(this.file+'.nuovo',this.file)}
 key(id){const k=randomBytes(32).toString('base64url'),c=this.db.conti[id],h=hash(k);c.chiavi.push(h);this.keys.set(h,id);while(c.chiavi.length>6)this.keys.delete(c.chiavi.shift());this.save();return k}
 make(nick){
  let tel;do tel='07'+String(randomInt(1e5)).padStart(5,'0');while(this.tels.has(tel))
  const id=randomBytes(9).toString('hex');this.db.conti[id]={tel,nick:clean(nick,16)||'Pilota',chiavi:[],google:null,progressi:null,quando:0,visto:Date.now()};this.tels.set(tel,id);return id
 }
 /** Nuovo ospite: numero e chiave personale, nessun dato richiesto */
 guest(nick){if(this.tels.size>9e4)throw Error('server pieno');const id=this.make(nick);return {chiave:this.key(id),...this.view(id)}}
 /** Accesso con Google: ritrova il conto, o collega quello dell'ospite che sta giocando */
 google(sub,current,nick){
  const g=hash(this.db.sale+sub);let id=this.users.get(g);const known=!!id
  if(!id){id=current&&!this.db.conti[current].google?current:this.make(nick);this.db.conti[id].google=g;this.users.set(g,id)}
  return {chiave:this.key(id),ritrovato:known&&id!==current,...this.view(id)}
 }
 who(k){const id=typeof k==='string'&&k.length<100?this.keys.get(hash(k)):null;if(id)this.db.conti[id].visto=Date.now();return id||null}
 view(id){const c=this.db.conti[id];return {tel:c.tel,nick:c.nick,google:!!c.google,quando:c.quando}}
 rename(id,nick){const c=this.db.conti[id];c.nick=clean(nick,16)||c.nick;this.save()}
 store(id,data){const s=JSON.stringify(data);if(!data||typeof data!=='object'||Array.isArray(data)||s.length>SAVE)throw Error('progressi non validi');const c=this.db.conti[id];c.progressi=data;c.quando=Date.now();this.save();return c.quando}
 load(id){return this.db.conti[id].progressi}
 byTel(t){const id=isTel(t)?this.tels.get(t):null;return id?{tel:t,nick:this.db.conti[id].nick}:null}
 /** gli ospiti mai più visti da tre mesi liberano il numero */
 prune(now=Date.now()){for(const [id,c] of Object.entries(this.db.conti))if(!c.google&&now-c.visto>90*DAY){for(const k of c.chiavi)this.keys.delete(k);this.tels.delete(c.tel);delete this.db.conti[id];this.save()}}
}
