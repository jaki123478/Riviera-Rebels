// Allenamento: esercizi con ripetizioni a tempo, stanchezza e muscoli che crescono. Solo logica, niente grafica.
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
/** Esercizi: quanto cresce ogni zona per ripetizione, d/w = dove sta il corpo rispetto all'attrezzo, f = verso (come in rooms.js) */
export const MOVES={
 bench:{name:'Panca piana',gain:{petto:.95,braccia:.4}},
 curl:{name:'Manubri',gain:{braccia:1.05}},
 squat:{name:'Squat',gain:{gambe:1.05,petto:.15}},
 tapis:{name:'Tapis roulant',gain:{fiato:1.05,gambe:.3}},
 scala:{name:'Scala mobile',gain:{gambe:.75,fiato:.75}},
 ellittica:{name:'Ellittica',gain:{fiato:.85,gambe:.25,braccia:.2}},
 bici:{name:'Spin bike',gain:{fiato:.95,gambe:.4}},
 pressa:{name:'Chest press',gain:{petto:1,braccia:.3}},
 legext:{name:'Leg extension',gain:{gambe:1.05}},
 lat:{name:'Lat machine',gain:{braccia:.95,petto:.2}},
 cavi:{name:'Croci ai cavi',gain:{petto:1.05,braccia:.2}},
 rack:{name:'Squat al rack',gain:{gambe:1.15,petto:.15}},
 spinte:{name:'Panca con manubri',gain:{petto:.95,braccia:.5}},
 slitta:{name:'Slitta',gain:{gambe:.9,fiato:.5}},
 swing:{name:'Slanci con la ghiria',gain:{gambe:.5,braccia:.5,fiato:.4}},
 trazioni:{name:'Trazioni',gain:{braccia:1.1,petto:.3}},
 crunch:{name:'Addominali',gain:{petto:.45,fiato:.4}}
}
export const ZONES=[['petto','Petto'],['braccia','Braccia'],['gambe','Gambe'],['fiato','Fiato']]
export const REPS=10,TIRING=12
/** Corpo del protagonista, 0..100 per zona; i vecchi salvataggi avevano solo la forma 0..5 */
export const bodyOf=data=>data.body??={petto:0,braccia:0,gambe:(data.fit||0)*14,fiato:(data.fit||0)*14,energia:100}
/** Effetti del fisico: corsa, resistenza ai colpi e forza dei pugni */
export function effects(data){const b=bodyOf(data);return {fit:1+(b.gambe*.6+b.fiato*.4)*.0024,tough:1-b.petto*.0032,power:b.braccia/100}}
/** Fa crescere una zona: più sei allenato, più è lento */
export function grow(b,gain,n=1){for(const k in gain)b[k]=clamp(b[k]+gain[k]*n*(1-b[k]/135),0,100)}
/** Comincia una serie. Restituisce il motivo se non si può */
export function start(s,data,kind,at){
 const b=bodyOf(data)
 if(s.stars)return 'NON ORA · TI STANNO CERCANDO'
 if(b.energia<TIRING)return 'SEI SFINITO · MANGIA O DORMI'
 s.act={kind,...at,t:0,reps:0,miss:0,cur:0,dir:1,flash:0,k:0};return null
}
export const zone=a=>{const w=.17-a.reps*.007;return [.5-w,.5+w]}
/** Colpo di tempo: nella zona verde vale una ripetizione, fuori è un errore; al terzo si posa il peso */
export function beat(s,data){
 const a=s.act;if(!a||!MOVES[a.kind]||a.t<.5||a.lock>0)return null
 const [l,h]=zone(a);a.lock=.28
 if(a.cur>=l&&a.cur<=h){a.reps++;a.flash=1;a.push=1;grow(bodyOf(data),MOVES[a.kind].gain);return a.reps>=REPS?end(s,data):'ok'}
 a.miss++;a.flash=-1;return a.miss>=3?end(s,data):'no'
}
/** Posa il peso: la fatica dipende da quanto hai fatto */
export function end(s,data){
 const a=s.act;s.act=null;if(!a||!MOVES[a.kind])return null
 const b=bodyOf(data);if(a.reps)b.energia=clamp(b.energia-3-a.reps*.9,0,100)
 s.did={act:'train',kind:a.kind,reps:a.reps};return a.reps?'fine':null
}
/** Passo del tempo: il cursore va avanti e indietro, sempre un po' più veloce. Riposando si recupera piano */
export function trainStep(s,data,dt){
 const b=bodyOf(data);b.energia=clamp(b.energia+dt*.12,0,100)
 const a=s.act;if(!a)return
 if(a.passo&&s.hp>0){a.passo(dt);return}
 a.t+=dt;a.lock=Math.max(0,(a.lock||0)-dt);a.flash*=Math.exp(-dt*3)
 if(s.stars||s.hp<=0){a.saldo?.();s.act=null;return}
 if(!MOVES[a.kind]){if(a.t>=a.dur){s.act=null;s.did={act:a.kind}}return}
 a.cur+=a.dir*dt*(.75+a.reps*.05);if(a.cur>1){a.cur=1;a.dir=-1}if(a.cur<0){a.cur=0;a.dir=1}
 // il movimento: spinta riuscita = peso su e giù, altrimenti resta basso e trema
 a.push=Math.max(0,(a.push||0)-dt*1.15);a.k=Math.sin(Math.PI*a.push)
}
