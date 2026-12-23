// Elaborazione dei veicoli (Speedworks): listino, effetti sulla guida, clacson. Solo dati e conti; l'aspetto lo cambia vestito.js.
import {models} from './town.js'
/** vernici in più rispetto alla livrea di serie: nome, colore */
export const TINTE=[['Bianco perla',0xf1efe8],['Argento',0xb9bec3],['Grigio Nardo',0x7f868a],['Antracite',0x34383d],['Nero lucido',0x08090b],['Rosso corsa',0xc4100f],['Rosso granata',0x5d0d16],['Arancio lava',0xe8500c],['Giallo Modena',0xf2c011],['Verde lime',0x86c516],['Verde inglese',0x0d3b26],['Verde menta',0x7fc9ad],['Azzurro cielo',0x6db4e0],['Blu Francia',0x1257c4],['Blu notte',0x0b1a3f],['Turchese',0x0b9aa0],['Viola',0x4a1d8a],['Lilla',0xa58bd1],['Rosa',0xe58aa6],['Magenta',0xb3124f],['Bronzo',0x7a4d25],['Oro',0xb98a2c],['Sabbia',0xc7b08a],['Marrone',0x3d2517]]
export const FINITURE=[['Di serie'],['Lucida',0,.3,1,.05],['Metallizzata',.55,.28,1,.08],['Perlata',.35,.26,1,.06,.55],['Satinata',.55,.48,.25,.4],['Opaca',.05,.72,.05,.6],['Cangiante',.85,.22,1,.05,1],['Cromata',1,.07,1,.03]]
export const CERCHI=[['Di serie'],['Neri',0x0c0d0f],['Antracite',0x3b3f44],['Argento',0xd5d9dc],['Bianchi',0xf2f2ee],['Oro',0xc79a3a],['Bronzo',0x8a5a2e],['Rossi',0xb5151a],['Blu',0x1c4fb0],['Verdi',0x2f9a4a]]
export const VETRI=[['Di serie'],['Fumé leggero',.62],['Fumé scuro',.82],['Limousine',.97]]
export const NEON=[['Nessuno'],['Bianco',0xe8f0ff],['Blu',0x2060ff],['Azzurro',0x20c8ff],['Viola',0x9a30ff],['Rosa',0xff3aa8],['Rosso',0xff2020],['Arancio',0xff7a10],['Verde',0x30ff50]]
/** clacson: [nome, onda, volume, note [midi, inizio, durata, midi finale]] — solo suoni inventati o melodie tradizionali e di pubblico dominio */
const melodia=(t,...L)=>{let q=0;return L.map(([n,d=1])=>{const r=[n,q*t,d*t*.92];q+=d;return r})}
export const CLACSON=[
 ['Di serie','sawtooth',.15,[[67,0,.28],[71,0,.28]]],['Sportivo a tre toni','sawtooth',.12,[[69,0,.42],[73,0,.42],[76,0,.42]]],['Camion','sawtooth',.2,[[45,0,1],[49,0,1],[52,0,1]]],['Treno','sawtooth',.12,[[63,0,1.5],[66,0,1.5],[68,0,1.5],[71,0,1.5]]],['Nave','sawtooth',.24,[[35,0,2.3],[42,0,2.3]]],
 ['Auto d’epoca','square',.12,[[57,0,.16,69],[69,.16,.34,55]]],['Clown','square',.12,[[62,0,.13,50],[60,.2,.13,48]]],['Scooter','square',.09,[[72,0,.18],[72,.24,.18]]],
 ['La Cucaracha','sawtooth',.13,melodia(.13,[60],[60],[60],[65,2],[69,1.5],[60],[60],[60],[65,2],[69,2.5],[65,2],[65],[64],[64],[62],[62],[60,3])],
 ['Per Elisa','triangle',.26,melodia(.17,[76],[75],[76],[75],[76],[71],[74],[72],[69,3])],
 ['Inno alla gioia','sawtooth',.13,melodia(.2,[64],[64],[65],[67],[67],[65],[64],[62],[60],[60],[62],[64],[64,1.5],[62,.5],[62,2])],
 ['Guglielmo Tell','sawtooth',.13,melodia(.085,[64],[64],[64,2],[64],[64],[64,2],[64],[64],[69,2],[71,2],[73,2],[64],[64],[64,2],[64],[64],[69,2],[73],[73],[71,2],[68,2],[64,2])],
 ['La donna è mobile','sawtooth',.13,melodia(.21,[76],[76],[76],[79,1.5],[77,.5],[74],[74],[74],[74],[77,1.5],[76,.5],[72,2])],
 ['Marcia alla turca','triangle',.26,melodia(.105,[71],[69],[68],[69],[72,3],[74],[72],[71],[72],[76,3],[77],[76],[75],[76],[83],[81],[80],[81],[83],[81],[80],[81],[84,4])],
 ['Toreador','sawtooth',.13,melodia(.2,[67,1.5],[69,.5],[67],[64],[64,1.5],[62,.5],[64],[65],[64,2])],
 ['Jingle Bells','triangle',.26,melodia(.17,[64],[64],[64,2],[64],[64],[64,2],[64],[67],[60,1.5],[62,.5],[64,3])]]
/** reparti: chiave salvata, nome, scelte, prezzo di ogni scelta; moto:1 = vale anche per le moto; ass = solo potenza */
export const REPARTI=[
 {k:'v',n:'Vernice',s:[['Di serie'],...TINTE],p:()=>450},{k:'f',n:'Finitura',s:FINITURE,p:i=>[0,250,350,700,500,450,1400,1800][i]},{k:'r',n:'Cerchi',s:CERCHI,p:()=>600},{k:'vt',n:'Vetri',s:VETRI,p:i=>[0,250,400,600][i]},{k:'ne',n:'Neon',s:NEON,p:()=>900},
 {k:'cl',n:'Clacson',s:CLACSON,p:i=>[0,180,260,320,400,300,150,120][i]??500,moto:1},
 {k:'m',n:'Motore',s:[['Di serie'],['Stage 1'],['Stage 2'],['Stage 3'],['Stage 4 da gara']],p:i=>[0,900,1900,3400,5600][i],moto:1},{k:'t',n:'Turbo',s:[['Aspirato'],['Turbo'],['Biturbo']],p:i=>[0,2200,4800][i],moto:1},
 {k:'fr',n:'Freni',s:[['Di serie'],['Sportivi'],['Da pista'],['Carboceramici']],p:i=>[0,500,1200,2600][i],moto:1},{k:'a',n:'Assetto',s:[['Di serie'],['Sportivo'],['Ribassato'],['Da gara']],p:i=>[0,450,1000,2100][i],moto:1},{k:'g',n:'Gomme',s:[['Stradali'],['Sportive'],['Semi-slick']],p:i=>[0,600,1500][i],moto:1},
 {k:'ni',n:'Nitro',s:[['Bombola di serie'],['Doppia bombola'],['Kit da gara']],p:i=>[0,1100,2600][i],moto:1},{k:'c',n:'Corazza',s:[['Nessuna'],['Leggera'],['Pesante'],['Blindata']],p:i=>[0,900,2300,5200][i],moto:1}]
/** quello che monta ogni modello (indice in models) e l'anteprima aperta in officina; lo leggono render e audio */
export const garage={tune:{},prova:null}
export const montaggio=i=>garage.prova?.i===i?garage.prova.tune:garage.tune[i]||VUOTO
const VUOTO={}
/** carrozzerie con la livrea stampata nella foto del modello: non si possono riverniciare */
const LIVREA=new Set(['agera','m3gtr','fastback'])
export const repartiDi=i=>REPARTI.filter(r=>models[i]?.type==='moto'?r.moto:!(/^[vf]$/.test(r.k)&&LIVREA.has(models[i]?.kind)))
/** prezzo sul modello: le auto costose costano di più anche dal meccanico */
export const prezzo=(r,n,i)=>n?Math.round(r.p(n)*(1+(models[i]?.price||0)/20000)/10)*10:0
/** caratteristiche di guida del modello i con quello che monta */
export function specOf(i,t=garage.tune[i]||VUOTO){
 const m=models[i],e=1+[0,.08,.16,.25,.35][t.m||0]+[0,.08,.16][t.t||0]
 return {...m,accel:m.accel*e,max:m.max+[0,2,4,6.5,9][t.m||0]+[0,1.5,3][t.t||0],turn:m.turn*(1+[0,.03,.06,.1][t.a||0]),grip:(m.grip||1)*(1+[0,.03,.05,.08][t.a||0]+[0,.07,.15][t.g||0]),brake:(m.brake||1)*[1,1.15,1.3,1.5][t.fr||0],armour:(m.armour||1)*[1,1.4,1.9,2.8][t.c||0],nitro:[1,1.5,2.1][t.ni||0]}
}
/** barre da 0 a 100 per il pannello: [nome, valore con quello che monta, valore con la prova] */
export function barre(i,ora,poi){
 const f=s=>[s.accel/2.7,s.max/115,s.brake/1.6,(s.grip-.8)/.55,s.armour/2.8].map(v=>Math.round(Math.min(1,Math.max(.04,v))*100)),a=f(specOf(i,ora)),b=f(specOf(i,poi))
 return ['Accelerazione','Velocità','Frenata','Tenuta','Corazza'].map((n,k)=>[n,a[k],b[k]])
}
/** riparare carrozzeria e gomme insieme */
export const contoRiparazione=(hp,gomme)=>Math.round((100-hp)*3+(100-gomme)*1.4)
