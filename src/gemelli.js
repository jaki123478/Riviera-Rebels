// Cambiare un materiale già in uso (neve, comparsa graduale) obbliga la scheda video a rifare il programma, e il gioco si ferma ad aspettarla.
// Qui la modifica si prova prima su un gemello nascosto: quando il suo programma è pronto la si applica al materiale vero, che lo trova già fatto.
/** chi prepara i gemelli: lo imposta flusso.js. Torna vero se si è preso l'incarico */
export const officina={prendi:null}
/** applica `fn` al materiale `m` (portato da `o`): subito se nessuno lo sta usando, altrimenti appena il gemello è pronto. `nome` = una modifica sola per tipo */
export function cambia(m,o,nome,fn){if(!officina.prendi?.(m,o,nome,fn))fn(m)}
/** copia di un materiale, comprese le aggiunte al programma che clone() perde */
export function gemello(m){
 const u=m.userData;m.userData={};let g;try{g=m.clone()}finally{m.userData=u}
 g.userData={...u};for(const k of ['onBeforeCompile','customProgramCacheKey'])if(Object.hasOwn(m,k))g[k]=m[k]
 if(m.defines)g.defines={...m.defines};return g
}
/**
 * Registro delle modifiche in attesa. dep = {usato(m), firma(o), chiedi(oggetti finti), pronto(gemello), fatto(m, firme)}
 * giro(ora) si chiama a ogni fotogramma; al massimo `insieme` materiali per volta.
 */
export function registro(dep,insieme=6,pazienza=8){
 const M=new Map()
 return {M,
  prendi(m,o,nome,fn){
   let q=M.get(m);if(!q){if(!dep.usato(m))return false;M.set(m,q={fn:new Map(),oggetti:new Map(),g:null})}
   if(!q.in?.has(nome)&&!q.fn.has(nome))q.fn.set(nome,fn)
   const f=dep.firma(o);if(!q.oggetti.has(f)){q.oggetti.set(f,o);if(q.g)q.altri=true}
   return true
  },
  giro(ora){
   let n=0;for(const [m,q] of M){
    if(q.g){
     if(!dep.pronto(q.g)&&ora-q.da<pazienza){n++;continue}
     for(const fn of q.in.values())fn(m);dep.fatto(m,q.firme);q.g.dispose();q.g=null;q.in=null
     if(!q.fn.size){M.delete(m);continue}
    }
    if(n>=insieme)continue
    n++;q.in=q.fn;q.fn=new Map();q.da=ora;q.g=gemello(m);for(const fn of q.in.values())fn(q.g)
    q.firme=[...q.oggetti.keys()];dep.chiedi([...q.oggetti.values()].map(o=>Object.create(o,{material:{value:q.g}})))
   }
  }}
}
