// Gli isolati comuni: sei palazzi attorno a un cortile, con botteghe, androne dove si entra, ascensore e terrazza sul tetto. Tre disegni ripetuti in città. Solo misure, persone e azioni.
// Disegno: luoghiisolati.js (palazzicitta.js, androni.js). X lungo la strada, Z verso la strada.
import {lotto,metro,quote,arredata} from './stanze.js'
import {androni} from './piante.js'
import {A as SCUOLA,autoscuolaSolids} from './autoscuola.js'
const {INGOMBRI,SEDUTE,GENTE}=androni
/** palazzi di un disegno: [stile, altezza, X, Z, lunghezza, profondità, quarti di giro]; il primo ha l'androne aperto e il tetto a terrazza */
const giro=(a,b,c,d,e,f)=>[[...a,-22.1,34.2,43.8,20,0],[...b,22.1,34.2,43.8,20,0],[...c,22.1,-34.2,43.8,20,2],[...d,-22.1,-34.2,43.8,20,2],[...e,35.2,0,48,18,1],[...f,-35.2,0,48,18,3]]
const DISEGNI0=[
 {palazzi:giro([1,21.6],[0,18.2],[4,17.4],[2,24.8],[3,21.6],[0,15]),androne:1},
 {palazzi:giro([5,28.4],[2,21.6],[0,18.2],[1,21.6],[4,17.4],[3,24.8]),androne:3},
 {palazzi:giro([3,25],[4,18.2],[2,21.6],[5,31.6],[0,15],[1,18.2]),androne:2}
]
/** il quarto disegno è il primo con l'Autoscuola Etruria al piano terra del secondo palazzo (scuola = suo indice) */
export const DISEGNI=[...DISEGNI0,{...DISEGNI0[0],scuola:1}]
/** dove comincia e finisce il vuoto dell'autoscuola nelle sagome lontane */
export const VUOTO={x0:SCUOLA.x0-.2,z0:SCUOLA.z0-.1}
/** facciata del primo palazzo, centro del suo portone, fondo dell'androne; la stanza comincia dietro il muro */
export const FACCIA=44.2,PORTONE=-22.1,DIETRO=FACCIA-.6
const VIE=['Aurelia','Doria','Spinola','Balbi','Serra','Grimaldi','Pallavicini','Durazzo','Cambiaso','Lercari','Brignole','Imperiale','Centurione','Giustiniani','Saluzzo','Cattaneo','Fieschi','Negrone','Sauli','Lomellini','Embriaco','Senarega','Carrega','Raggio','Zoagli','Squarciafico','Marchesa','Belimbau','Croce','Rosazza','Orseolo','Ravenna','Miramare','Astoria','Tamerici']
/** isolati: [colonna 0-6 da ponente, riga 0-10 da nord, verso, disegno] */
const POSTI=[[0,0,1,0],[1,0,-1,1],[2,0,1,2],[3,0,-1,0],[5,0,-1,1],
 [0,1,1,1],[1,1,1,2],[2,1,-1,0],[3,1,1,1],
 [0,2,-1,2],[1,2,1,0],[2,2,1,1],[3,2,-1,2],[4,2,1,0],
 [0,3,1,0],[1,3,-1,1],[2,3,1,2],[1,4,1,2],[3,4,-1,3],[0,5,1,1],[1,5,-1,2],[0,6,1,0],[1,6,1,1],[1,7,-1,0],
 [0,8,1,2],[2,8,-1,1],[0,9,-1,1],[1,9,1,0],[2,9,1,2],[0,10,1,0],[1,10,-1,2],[2,10,1,1],[3,10,-1,0]]
export {PARCHI} from './villadati.js'
const TARGHE=['Colombo','Perego','Carraro','Bertolazzi','Dellaquila','Borgonovo','Cavallini','Maioli','Giacomelli','Santoro']
const VOCI=['Sì? … Se è il corriere, lasci pure in portineria, scendo dopo.','Chi è? Guardi che la festa è al terzo piano, qui si dorme.','Pronto? No, ha sbagliato interno: il dottore riceve al secondo.','Apro, apro… spinga forte, il portone si blocca con l’umidità.','Se è per la macchina in doppia fila: la sposto subito, promesso!','Non compriamo niente, grazie. Però bella voce.']
const AVVISI=['Assemblea di condominio giovedì alle 19 nell’androne. Si parla dell’ascensore, di nuovo.','Si prega di non lasciare le biciclette davanti alle cassette della posta.','Smarrito gatto grigio di nome Turbo. Risponde solo se sente aprire il frigorifero.','Pulizia delle scale il lunedì e il venerdì mattina: attenzione, pavimento bagnato.','La terrazza sul tetto è di tutti: chi stende il bucato lo ritiri prima di sera.']
const CUSTODE=['Buongiorno! L’ascensore funziona, la terrazza è aperta: da lassù si vede il mare.','La posta la metto io nelle cassette, prima delle undici.','Il portone resta aperto fino a sera. Dopo, suonate.','Hanno chiesto di lei? No, no. E se anche fosse, io non ho visto nessuno.']
const H0=q=>q.palazzi[0][1]
export const ISOLATI=POSTI.map(([i,j,dir,n],k)=>{const u=-806+i*124,p=lotto('isolato',(u-dir*62)/124,dir,-682+j*124);return {...p,n,nome:'Palazzo '+VIE[k],k}}).filter(p=>!(p.u===-558&&p.z===434||p.u===-682&&p.z===-186)) // lì ci sono la Sala d'Armi e l'arena
export const SALEI=ISOLATI.map(p=>{
 const D=DISEGNI[p.n],a=D.androne,h=H0(D),[,,cx,cz]=D.palazzi[0],n=metro(p,DIETRO,PORTONE),T=(X,Z)=>[PORTONE+X,DIETRO+Z],k=(X,Z,o={})=>n.k(...T(X,Z),{lv:0,...o,...(o.on?{on:[...T(o.on[0],o.on[1]),o.on[2]]}:{})}),su=(X,Z,o={})=>n.k(cx+X,cz+Z,{lv:1,...o,...(o.on?{on:[cx+o.on[0],cz+o.on[1],o.on[2]]}:{})})
 const con=(p.k%2===0)&&GENTE[a].some(g=>g[3]==='portiere'),S=arredata(n,{INGOMBRI:INGOMBRI[a],SEDUTE:SEDUTE[a],GENTE:con?GENTE[a].filter(g=>g[3]==='portiere'):[]},{ruoli:{portiere:p.k%4?'male_adult_08':'business_male_06'},da:[PORTONE,DIETRO,0],lv:0,via:[0,-1]})
 // dall'androne si sale con l'ascensore: arrivi in metri di città rispetto alla stanza
 const giu=n.k(...T(1.64,-7.7)),alto=n.k(cx-2,cz+3.1)
 return {S,con,stanza:n.stanza({depth:8.4,half:3.3,porta:0,sosta:FACCIA>40?6:8,lampada:3.2,luce:0xffe2b8,forza:14,luci:[[PORTONE,DIETRO-2.2,3.2],[PORTONE,DIETRO-6.4,3.2]],people:S.people,
  spots:[k(-2.35,-1.31,{act:'posta',label:'Guarda nella cassetta'}),k(2.5,-1.05,{act:'parla',label:'Suona al citofono',chi:TARGHE[p.k%10]+', interno '+(p.k*7%18+1),testi:VOCI.map((_,i)=>VOCI[(i+p.k)%VOCI.length])}),k(2.5,-4.8,{act:'parla',label:'Leggi gli avvisi',chi:'Bacheca del condominio',testi:AVVISI.map((_,i)=>AVVISI[(i+p.k)%AVVISI.length])}),
   ...(con?[k(-1.45,-5.7,{act:'parla',label:'Parla con il portiere',chi:'Portiere',testi:CUSTODE})]:[]),...S.posti,
   k(1.64,-7.8,{act:'ascensore',quota:h,arrivo:[alto.d,alto.w],nome:'TERRAZZA SUL TETTO',label:'Ascensore · terrazza sul tetto'}),su(-2,2.9,{act:'ascensore',quota:0,arrivo:[giu.d,giu.w],nome:p.nome.toUpperCase(),label:'Ascensore · piano terra'}),
   ...[-9,9].map(x=>su(x,6.6,{act:'relax',label:'Guarda il panorama',on:[x,7.4,'P'],alto:.47}))]})}
})
for(const [i,p] of ISOLATI.entries()){const [,h,cx,cz,w,d]=DISEGNI[p.n].palazzi[0];quote(p,{box:[cx-w/2,cx+w/2,cz-d/2,cz+d/2],soglia:3,piani:[[cx-w/2,cx+w/2,cz-d/2,cz+d/2,h,.4]]});SALEI[i].h=h}
export const STANZE_ISOLATI=ISOLATI.map((p,i)=>({name:p.nome,type:'androne',sign:p.nome.toUpperCase(),hue:'#c8b48c',...SALEI[i].stanza}))
/** ostacoli di un isolato: palazzi pieni, androne vuoto, terrazza sul tetto */
export function isolatoSolids(add,p){
 const D=DISEGNI[p.n],S=SALEI[ISOLATI.findIndex(o=>o.k===p.k)].S,F='foot',b=(x0,x1,z0,z1,lv)=>add((x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2,F,lv),[,,cx,cz,w,d]=D.palazzi[0],x0=cx-w/2,x1=cx+w/2,z0=cz-d/2,z1=cz+d/2
 add(0,0,44.3,44.3,'car');for(const [i,[,,X,Z,W,P,g]] of D.palazzi.entries())if(i&&i!==D.scuola)add(X,Z,(g%2?P:W)/2+.05,(g%2?W:P)/2+.05,F)
 if(D.scuola)autoscuolaSolids(add)
 b(x0,PORTONE-3.4,z0,z1,0);b(PORTONE+3.4,x1,z0,z1,0);b(PORTONE-3.5,PORTONE+3.5,z0,DIETRO-8.5,0);for(const s of [-1,1])b(...[PORTONE+s*1.3,PORTONE+s*3.5].sort((a,c)=>a-c),DIETRO,z1,0)
 S.ostacoli(add)
 for(const s of [-1,1]){b(x0,x1,...[cz+s*(d/2-.45),cz+s*(d/2+.4)].sort((a,c)=>a-c),1);b(...[cx+s*(w/2-.45),cx+s*(w/2+.4)].sort((a,c)=>a-c),z0,z1,1)}
 for(const [X,Z,a,c] of [[-2,0,2.5,2.12],[3.63,.8,2.25,1.15],[4.15,-4.2,2.4,.78],[.28*w,-.19*d,.8,.55],[-.29*w,-.19*d,.8,.55],[-9,7.4,.95,.3],[9,7.4,.95,.3],[-13,7.4,.35,.35],[13,7.4,.35,.35]])add(cx+X,cz+Z,a,c,F,1)
}
