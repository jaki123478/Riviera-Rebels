// Centro massaggi cinese al pian terreno di un palazzo milanese: attesa, poltrone per i piedi, corridoio con cinque cabine e saletta del tè. Solo misure, ostacoli, persone e azioni.
// Disegno: luoghimassaggi.js (massaggifuori.js, arredomassaggi.js). X lungo la strada, Z verso la strada; dentro si conta dalla facciata (Z=12) e poi si sposta tutto di PASSO.
import {lotto,metro,H} from './stanze.js'
/** quanto la facciata sta più avanti rispetto al disegno; semilarghezza della sala e delle cabine; altezza dei soffitti */
export const PASSO=22,SALA=8.4,CAB=6.05,ALTO=3.1
export const MASSAGGI=lotto('massaggi',-3,-1,-310,{lamps:[[-24,40],[-8,40],[8,40],[24,40]]})
/** centro in Z delle cabine (mezza profondità 1,75) e centro della loro porta */
export const FILE=[2.55,-1.05,-4.65],PORTA=.95
/** cabine: [lato, fila]; l'ultima a destra è la saletta del tè */
export const CABINE=[[-1,0],[-1,1],[-1,2],[1,0],[1,1]],TE=[1,2]
/** poltrone per la riflessologia: Z di ognuna */
export const POLTRONE=[5.65,7.55,9.45]
export const TRATTAMENTI=[['Massaggio Tuina',70,'pressioni e allungamenti della tradizione cinese'],['Schiena e cervicale',55,'scioglie spalle, collo e zona lombare'],['Coppettazione',65,'coppe di vetro sulla schiena, per la circolazione'],['Pietre calde',80,'pietre laviche tiepide lungo la schiena'],['Riflessologia plantare',40,'pressione sui punti del piede, dopo il pediluvio']]
export const LISTINO_MASSAGGI=[['Tè al gelsomino',6,8],['Tè oolong',7,10],['Infuso di zenzero e miele',7,12],['Biscotti alle mandorle',6,14],['Acqua minerale',3,6,1]]
const n=metro(MASSAGGI,12+PASSO),k=(X,Z,o={})=>n.k(X,Z+PASSO,{...o,...(o.on?{on:[o.on[0],o.on[1]+PASSO,o.on[2]]}:{})}),q=(X,Z,...r)=>n.q(X,Z+PASSO,...r),giro=(m,v,...t)=>n.giro(m,v,...t.map(([X,Z,...r])=>[X,Z+PASSO,...r]))
/** piedi e verso di chi è sdraiato nella cabina: la testa è verso il muro di fondo */
const steso=([s,f])=>[s*3.27,FILE[f],s>0?'-':'+']
const lettino=(i,t)=>{const [s,f]=CABINE[i];return k(s*3.9,FILE[f]+.95,{act:'massaggio',nome:TRATTAMENTI[t][0],costo:TRATTAMENTI[t][1],on:steso(CABINE[i]),label:TRATTAMENTI[t][0]+' · '+TRATTAMENTI[t][1]+' CR'})}
const terapista=(i,m)=>{const [s,f]=CABINE[i];return q(s*4.35,FILE[f]-.8,'P',m)}
export const SALAM=n.stanza({depth:18.7,half:8.5,porta:0,sosta:8,lampada:2.7,luce:0xffd3a0,forza:15,luci:[[-3,PASSO+8,2.7],[0,PASSO-1,2.6],[5,PASSO+8,2.6]],
 counter:n.banco(-3.9,6.2+PASSO,2.4),cassiere:q(-3.9,5.5,'P').slice(0,3),clerk:'business_female_01',
 // prima i terapisti (0-6: cabine, poltrone), poi i clienti: l'ordine serve a vita()
 people:[terapista(0,'female_adult_14'),terapista(1,'male_adult_11'),terapista(2,'female_adult_12'),terapista(3,'male_adult_13'),terapista(4,'female_adult_08'),q(6,POLTRONE[0],'+','female_adult_13',.47),q(6,POLTRONE[1],'+','male_adult_10',.47),
  q(...steso(CABINE[2]),'male_adult_19',3,.06),q(...steso(CABINE[3]),'female_adult_15',3,.06),q(7.45,POLTRONE[0],'-','male_adult_04',.47),q(-7.85,9.9,'+','female_adult_05',.45),q(5.3*TE[0],FILE[TE[1]]-.62,'-','business_male_05',.45)],
 giri:[giro('female_adult_02',1,[-1.9,5.2,3,'P'],[-1.9,7.6],[0,7.4],[0,3],[0,-5.4,3,'F'],[0,3],[0,7.4],[-1.9,7.6])],
 spots:[...[-4.5,-3.3].map(x=>k(x,7.15,{act:'store',desk:'massaggi',label:'Tè e infusi'})),k(-1.9,9.6,{act:'parla',label:'Leggi il listino',chi:'Listino dei trattamenti',testi:TRATTAMENTI.map(([a,b,c])=>a+' · '+b+' CR: '+c+'.')}),
  lettino(0,0),lettino(1,1),lettino(4,3),
  k(6.7,POLTRONE[1]+.95,{act:'massaggio',seduto:1,nome:TRATTAMENTI[4][0],costo:TRATTAMENTI[4][1],alto:.47,on:[7.45,POLTRONE[1],'-'],label:TRATTAMENTI[4][0]+' · '+TRATTAMENTI[4][1]+' CR'}),k(6.7,POLTRONE[2]+.95,{act:'relax',alto:.47,on:[7.45,POLTRONE[2],'-'],label:'Siediti'}),
  k(-7,8.75,{act:'relax',alto:.45,on:[-7.85,8.75,'+'],label:'Siediti'}),k(4.5,FILE[2]+.62,{act:'relax',alto:.45,on:[5.3,FILE[2]+.62,'-'],label:'Siediti'}),k(3.1,FILE[2]-.2,{act:'fonte',label:'Bevi un tè caldo',dice:'TÈ AL GELSOMINO · SALUTE +5'})]})
/** chi lavora muove le mani solo se davanti ha un cliente */
SALAM.vita=(P,t,s)=>{const io=s?.act&&(s.act.kind==='letto'||s.act.siede===1)?s:null;for(let i=0;i<7;i++){const h=P[i];if(!h)continue;const fa=[2,3,5].includes(i)||io&&Math.hypot(io.x-h.x,io.z-h.z)<2.1;h.h.style.gesto=fa?{tipo:'prepara',t:(t*.8+i*.5)%1.25,dur:1.25}:null;if(fa)h.h.style.talk=0}}
/** muri e mobili: [X, Z, mezza larghezza, mezza profondità], Z contato dalla facciata a 12 */
export const INGOMBRI=[[-4.95,11.75,4.05,.26],[4.95,11.75,4.05,.26],...[-1,1].flatMap(s=>[[s*8.7,8,.3,4],[s*4.65,4.36,3.85,.07],[s*(CAB+.3),-1.2,.3,5.5]]),[0,-6.65,CAB+.3,.25],
 ...[-1,1].flatMap(s=>FILE.flatMap(c=>[[s*1.02,c+(.42-1.8)/2,.06,(1.8+.42)/2],[s*1.02,c+1.635,.06,.17],[s*3.55,c-1.8,2.55,.05]])),
 ...CABINE.flatMap(([s,f])=>{const c=FILE[f];return [[s*4.1,c,.96,.4],[s*3.55,c-1.5,.75,.26],[s*5.75,c-1.5,.26,.25],[s*5.72,c+1.38,.24,.24],[s*1.95,c-.8,.16,.78],[s*2.72,c-.35,.23,.23]]}),
 [TE[0]*5.45,FILE[2],.4,1.02],[TE[0]*4,FILE[2],.34,.5],[TE[0]*3.1,FILE[2]-1.42,.76,.27],[TE[0]*5.6,FILE[2]+1.4,.26,.26],
 [-3.9,6.2,1.2,.42],[-3.9,4.68,.74,.3],...POLTRONE.map(z=>[7.45,z,1.05,.5]),[7.95,10.9,.3,.3],[6,POLTRONE[0],.24,.24],[6,POLTRONE[1],.24,.24],[-7.95,9.3,.4,1.02],[-6.55,9.3,.34,.55],[-8.05,7.1,.26,.5],[-7.9,5.1,.26,.26],[-7.9,10.95,.26,.26],[0,-6.1,.28,.28]]
/** auto e biciclette davanti: modello, colore, X, Z, giro */
export const SOSTEM=[['golf',0x5b6670,-20,46.4,90],['giulietta',0x7a1d20,20.5,46.4,-90]]
export function massaggiSolids(add){
 for(const [a,b,w] of [[-30,-9,21],[9,30,21]])add((a+b)/2,PASSO-9,w/2,21);add(0,PASSO-9-9.4,9,11.6);add(0,PASSO-9,30,21,'car')
 for(const [X,Z,w,d] of INGOMBRI)add(X,Z+PASSO,w,d,'foot')
 for(const s of [-1,1])add(s*1.75,12.55+PASSO,.24,.24);for(const x of [-26,26])for(const z of [38.2])add(x,z,.95,.3);for(const [,,x,z] of SOSTEM)add(x,z,2.3,.98);for(const [x,z] of MASSAGGI.lamps)add(x,z,.2,.2)
 for(const x of [-14,-4,6,16])add(x,-26,.95,.32)
}
