// Banca Nazionale: isolato, pianta, ostacoli, punti d'azione e conto corrente. Solo misure e conti: la grafica è in palazzo.js.
// Coordinate locali come i distributori: X lungo la strada (destra guardando la facciata), Z verso la strada, origine al centro dell'isolato.
// Soldi, conto e carta esistono solo nel gioco: qui non si chiedono e non si salvano mai dati veri.
const D=124
/** facciata interna a Z 37,7; la sala è profonda 26 e larga 42 */
export const FRONTE=37.7,FONDO=11.7,MEZZA=21.3,PASSO=5.4,CAMPATE=8
export const campata=i=>(i-3.5)*PASSO
/** porta girevole (terza campata) e porta a due ante (seconda) */
export const GIREVOLE={x:campata(2),r:1.62},ANTE={x:campata(1)+1,w:1.9}
/** sportelli automatici: [X,Z,verso di chi li usa (dove guarda la macchina), da incasso] */
export const BANCOMAT=[[-5.22,33.5,-Math.PI/2],[-5.22,35.5,-Math.PI/2],[campata(7),38.5,0,1]]
export const BANCA={kind:'banca',road:-1,dir:-1,z:-310,sx:-D,u:-D-D/2,gates:[],lamps:[[-31,43.4],[-14.5,43.4],[12,43.4],[31,43.4]],palms:[],plants:[]}
const COLONNE=[[-15.4,25.6],[5.05,25.6],[14.8,25.6]]
export {COLONNE}
/** stanza: d = 37,7 − Z, w = −X */
const r=(X,Z,o)=>({d:FRONTE-Z,w:-X,...o}),q=(X,Z,f,m,s)=>[FRONTE-Z,-X,f,m,s]
export const SALA={face:62-FRONTE,sosta:8,depth:FRONTE-FONDO,half:MEZZA,z:BANCA.z,uscita:[GIREVOLE.x,41],counter:[22.3,-3,6],clerk:'business_male_02',
 // '+' guarda verso −X, '-' verso +X, 'P' verso la strada, 'F' verso il fondo
 people:[q(2.35,24.9,'+','business_female_01',0),q(8.2,15,'P','female_adult_05',0),q(10.6,33.2,'+','female_adult_17',1),q(14.4,33.2,'+','business_male_02',1),q(-11.2,19.4,'P','business_female_01',1),
  q(-11.2,21.7,'F','female_adult_03',1),q(-3.4,21.2,'F','male_adult_14',0),q(6.05,33.9,'+','male_adult_04',1),q(8.3,28.6,'+','male_adult_08',0),q(6.1,17.4,'F','female_adult_08',0)],
 spots:[...BANCOMAT.slice(0,2).map(([X,Z])=>r(X-1.02,Z,{act:'atm',label:'Usa il bancomat'})),r(-.55,25.6,{act:'legacy',label:'Accoglienza · conto e carta'}),r(3,17.5,{act:'legacy',label:'Sportello · versa, preleva'}),r(8.2,17.5,{act:'legacy',label:'Sportello · versa, preleva'}),
  r(-17.2,22,{act:'caveau',label:'Caveau'})]}
/** ostacoli: add(X,Z,mezza larghezza,mezza profondità,'car'|'foot') */
export function bancaSolids(add){
 // facciata: pilastri e vetrate, con i due ingressi liberi
 const buchi=[[ANTE.x-ANTE.w/2,ANTE.x+ANTE.w/2],[GIREVOLE.x-1.15,GIREVOLE.x+1.15]];let x=-44.4;for(const [a,b] of [...buchi,[44.4,44.4]]){add((x+a)/2,38,(a-x)/2,.42);x=b}
 for(const [a,b] of buchi)add((a+b)/2,38,(b-a)/2,.42,'car')
 for(let i=0;i<=CAMPATE;i++)add((i-4)*PASSO,38.35,.62,.5)
 // muri: dietro, ai lati, ali del palazzo (dentro la sala si va solo a piedi)
 add(0,-16.4,44.4,28);for(const s of [-1,1])add(s*32.9,25,11.5,13.4)
 add(18.9,35.4,2.7,2.6,'foot');for(const [X,Z] of COLONNE)add(X,Z,.66,.66,'foot')
 // area bancomat, accoglienza, totem, salotto
 add(-4.3,34.5,1,2.35,'foot');add(1.05,25.6,.95,2.8,'foot');add(3.55,25.6,.34,3.15,'foot');add(-1.3,28.9,.22,.22,'foot')
 add(2.9,33.6,.75,.45,'foot');for(const [X,Z] of [[1,31.6],[2.9,31.1]])add(X,Z,.42,.42,'foot');add(5.9,33.9,.48,1.1,'foot');add(2.6,36.1,1.1,.45,'foot');add(-2.6,36.6,.35,.35,'foot')
 // scrivanie con divisorio, banco cassa, pilastro in noce, angolo consulenza
 for(const X of [9.6,13.4]){add(X,33.2,.5,1,'foot');add(X+1.9,33.2,.06,1.3,'foot')}add(7.7,16.1,6.2,.5,'foot');add(-2.3,13.6,3.4,.2,'foot');add(-5.6,17.4,1.1,1.6,'foot');add(-11.2,20.5,1,.45,'foot');add(-9.3,20.9,.06,1.5,'foot')
 add(-20.3,22,.9,2.2,'foot');add(-13.6,17,4.5,.2,'foot');add(-9.1,14.4,.1,2.7,'foot');add(-18,14.4,.1,2.7,'foot');for(const s of [-1,1])add(GIREVOLE.x+s*1.42,38,.2,1,'foot')
 // marciapiede: dissuasori, vasi, lampioni, cestino e rastrelliera
 for(const X of [-17.2,-11.4,-4.8,.6,6,11.4])add(X,42.6,.1,.1);for(const X of [-20.6,-18.2])add(X,40.4,.95,.5);add(-14.4,42.4,.3,.3);for(const [X,Z] of BANCA.lamps)add(X,Z,.14,.14)
}
// ---- conto corrente ----
const OGGI=t=>{const m=Math.floor(t*1440);return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
/** numero di fantasia della carta: comincia con 0000, che nessuna carta vera usa */
export const numeroCarta=d=>d.carta??=('0000 '+[0,1,2].map(()=>String(1000+Math.floor(Math.random()*9000))).join(' '))
/** scrive un movimento sull'estratto conto (gli ultimi 14) */
export function movimento(d,voce,n,t=0){(d.estratto??=[]).unshift([voce,Math.round(n),OGGI(t)]);d.estratto.length=Math.min(14,d.estratto.length)}
/** versa (n>0) o preleva (n<0) contanti: {ok,text,n} */
export function sposta(d,n,t){
 if(n>0){n=Math.min(n,Math.floor(d.credits));if(n<1)return {ok:false,text:'NON HAI CONTANTI DA VERSARE'};d.credits-=n;d.bank=(d.bank||0)+n;movimento(d,'Versamento contanti',n,t);return {ok:true,n,text:'VERSATI '+n.toLocaleString('it-IT')+' CR'}}
 n=-n;if((d.bank||0)<n||n<1)return {ok:false,text:'SALDO INSUFFICIENTE'};d.bank-=n;d.credits+=n;movimento(d,'Prelievo bancomat',-n,t);return {ok:true,n:-n,text:'PRELEVATI '+n.toLocaleString('it-IT')+' CR'}
}
/**
 * Pagare con la carta: mentre gira fn il denaro del conto si somma ai contanti, poi la spesa si scala dal conto.
 * Gli incassi restano contanti. Restituisce quanto è uscito dal conto.
 */
export function conCarta(d,fn,voce,t){
 const conto=Math.floor(d.bank||0),cassa=d.credits,prima=cassa+conto;d.credits=prima;d.bank=0;let out
 try{out=fn()}finally{
  const versato=d.bank;let speso=prima-d.credits-versato
  if(speso>=0){const daConto=Math.min(conto,speso);d.bank=conto-daConto+versato;d.credits=cassa-(speso-daConto);if(daConto>0&&voce)movimento(d,typeof voce==='function'?voce():voce,-daConto,t);speso=daConto}
  else{d.bank=conto+versato;d.credits=cassa-speso;speso=0}
  conCarta.speso=speso
 }
 return out
}
/** schermo degli sportelli: palazzo.js lo disegna, il menu lo aggiorna */
export const sportello={testi:null,versione:0,uso:-1,mostra(t){this.testi=t;this.versione++}}
export const TAGLI=[50,100,200,500,1000,2500,5000]
