// gli account di questo PC: creazione, password giuste e sbagliate, partita ereditata. node tools/prova_accesso.mjs
import {Registro,controlla} from '../src/accesso.js'
const finta=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),m}},no=async f=>{try{await f();return ''}catch(e){return e.message}}
let male=0;const ok=(n,v,x='')=>{if(!v)male++;console.log(v?'ok ':'NO ',n,x)}
const M=finta(),R=new Registro(M,finta(),1000)
ok('nome corto',!!controlla('ab','segreta'));ok('nome con simboli',!!controlla('<b>Ada','segreta'));ok('password corta',!!controlla('Ada','12345'));ok('nome con accenti',!controlla('Niccolò 07','segreta'))
ok('nessuno all\'inizio',R.attivo===null)
const a=await R.crea('Ada','prima-parola');ok('Ada è dentro',R.attivo===a);ok('Ada eredita la partita',R.eredita(a))
ok('la password non è salvata',!JSON.stringify([...M.m]).includes('prima-parola'))
const b=await R.crea('Bruno','altra-parola',false);ok('Bruno è un altro account',a!==b&&R.attivo===b);ok('Bruno non eredita',!R.eredita(b));ok('chiavi separate',R.chiave(a)!==R.chiave(b))
ok('senza ricordare serve rientrare',new Registro(M,finta(),1000).attivo===null)
ok('nome doppio rifiutato',/già/.test(await no(()=>R.crea(' ada ','terza-parola'))))
ok('password sbagliata',/non corretti/.test(await no(()=>R.entra('Ada','altra-parola'))));ok('nome sbagliato, stesso messaggio',await no(()=>R.entra('Carla','altra-parola'))===await no(()=>R.entra('Ada','x')))
ok('dopo l\'errore resta Bruno',R.attivo===b);ok('Ada rientra',await R.entra('ADA','prima-parola')===a&&new Registro(M,finta(),1000).attivo===a)
R.esci();ok('uscita',R.attivo===null);M.setItem('riva-conti','{rotto');ok('dati rovinati: nessun account, nessun errore',R.attivo===null&&!R.elenco.length)
console.log(male?'FALLITI '+male:'TUTTO OK');process.exit(male?1:0)
