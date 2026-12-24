// Piazza Grande: palazzo della Galleria Civica sotto la cupola, due ali di portici con le botteghe (caffè, libreria e seteria aperte), fontana monumentale e aiuole. Solo misure, ostacoli, persone e azioni.
// La grafica è in luoghipiazza.js (esterno piazzafuori.js, galleria piazzadentro.js, botteghe caffedentro.js). X lungo la strada, Z verso la strada.
import {lotto,metro,quote,arredata,girato,tondo,H} from './stanze.js'
import {galleria,botteghe} from './piante.js'
/** terrazza del palazzo, scalinata, muro della galleria, fontana [z, raggio], facciate delle ali, portico */
export const TERRAZZA=1.8,SCALE=[-17,-11],MURO=-24.4,FONTANA=[10,7.5],ALA=33,PORTICO=29.8
export const PIAZZA=lotto('piazza',-2,1,-558,{gates:[[-7,7]],lamps:[0,1,2,3,5,6,7].map(i=>[22.52*Math.sin(i*Math.PI/4),10+22.52*Math.cos(i*Math.PI/4)])})
/** le tredici luci di ogni ala: u = posto lungo la facciata; aperte: [nome, lato, numero della luce] */
export const LUCE=i=>-34.8+i*5.8,APERTE={caffe:[-1,1],libreria:[-1,4],seteria:[-1,7]}
/** centro Z della bottega n sul lato s */
export const zeta=(s,i)=>-5+s*LUCE(i)
export const LISTINO_CAFFE=[['Caffè Imperiale',10,8],['Cappuccino e cornetto',18,16],['Cioccolata con panna',22,18],['Sacher della casa',34,28,1],['Bignè al pistacchio',16,12,1],['Tramezzino gamberi e rucola',28,24,1],['Granita di limone',14,12]]
const m=metro(PIAZZA,MURO+.1),{k}=m,LV={lv:1}
const G=arredata(m,girato({...galleria,GENTE:[[-4.9,-25.75,0,'bigliettaio'],...galleria.GENTE.slice(1)]},(a,i)=>i>13?-a:a,(a,i)=>[-90,a,205,305,125][i]??a),{y:TERRAZZA,lv:1,ruoli:{bigliettaio:'business_female_03',custode:['security_male_01','security_female_01'],visitatore:['female_adult_03','male_adult_08','female_adult_13','male_adult_20','female_adult_09']},seduti:[[14,'female_adult_17'],[20,'male_adult_04']]})
/** i quadri: posto da cui si guardano [X,Z], titolo, autore e anno; ala rossa le opere, ala verde gli studi */
const OPERE={1:['Tramonto sulla baia','Aurelio Marchesi, 1912'],2:['Il faro','Pietro Santacroce, 1897'],3:['La piazza a mezzogiorno','Elia Fontanarosa, 1874'],4:['Nero, avorio e oro','Livia Corsi, 1998'],5:['Dama in seta avorio','Clara Montenero, 1889'],6:['Il magistrato','Bottega dei Doria, 1762'],7:['Limoni','Irene Valdo, 1934'],8:['Burrasca','Pietro Santacroce, 1901']}
export const QUADRI=[-1,1].flatMap(q=>[[-4.65,-39.9,1],[0,-39.9,5],[4.65,-39.9,2],[4.65,-28.1,3],[0,-28.1,6],[-4.65,-28.1,4]].map(([x,z,n])=>[q*17.5+x,z,(q>0?'Studio per «'+OPERE[n][0]+'»':OPERE[n][0]),OPERE[n][1]]).concat([[7,-q],[8,q]].map(([n,v])=>[q*23.6,-34-v*-3.15*1,(q>0?'Studio per «'+OPERE[n][0]+'»':OPERE[n][0]),OPERE[n][1]])))
export const SALAG=m.stanza({suolo:TERRAZZA,depth:42.75+MURO,half:26,porta:0,sosta:8,lampada:7,luce:0xffedcf,forza:44,luci:[[0,-34,8],[0,-34,8]],clerk:'business_female_03',people:G.people,
 spots:[k(-.55,-26.2,{...LV,act:'compra',cosa:'Catalogo della galleria',costo:25,energia:5,label:'Catalogo della mostra · 25 CR'}),...QUADRI.map(([x,z,t,a])=>k(x,z,{...LV,act:'parla',label:'Guarda '+(t[0]==='S'&&t.includes('«')?'lo '+t[0].toLowerCase()+t.slice(1):'«'+t+'»'),chi:t,testi:[a+'. Olio su tela, collezione della città.']})),...G.posti]})
/** una bottega aperta sul portico: la sua stanza sta di fianco alla strada, l'ingresso è dal portico */
const bottega=(nome,spots,o={})=>{const [s,i]=APERTE[nome],zc=zeta(s,i),n=metro(PIAZZA,zc+5,s*(ALA+4.5)),capo=botteghe.GENTE[nome][0],d=arredata(n,girato({INGOMBRI:botteghe.INGOMBRI[nome],SEDUTE:botteghe.SEDUTE[nome],GENTE:botteghe.GENTE[nome].slice(1)},a=>-a),{ruoli:{cameriere:['male_adult_13','female_adult_02'],cliente:['female_adult_11','male_adult_05','female_adult_15','male_adult_11'],lettore:['female_adult_06','male_adult_03'],commessa:'female_adult_01',sarto:'business_male_03'},via:[0,-.8],da:[s*ALA,zc,-s*90],...o})
 return {...d,stanza:n.stanza({counter:n.banco(...d.T(3,-3.6),4),cassiere:n.q(...d.T(capo[0],capo[1]),-capo[2]-s*90).slice(0,3),clerk:{caffe:'business_male_07',libreria:'male_adult_18',seteria:'business_female_02'}[nome],depth:10,half:4.6,porta:0,sosta:8,lampada:3.4,luce:0xffd9a2,forza:22,luci:[[s*(ALA+4.5),zc,3.6]],interna:1,ingresso:n.k(0,0,{on:[s*(ALA-1.6),zc,s>0?'+':'-']}).on,people:d.people,spots:[...spots((x,z,q)=>n.k(...d.T(x,z),q)),...d.posti]})}}
const C=bottega('caffe',k=>[k(2,-3.4,{act:'store',desk:'caffeimp',label:'Ordina al banco'}),k(2,-5.4,{act:'store',desk:'caffeimp',label:'Ordina al banco'})],{seduti:[[1,'female_adult_01'],[4,'male_adult_12']]})
const L=bottega('libreria',k=>[k(2,-3.3,{act:'compra',cosa:'Romanzo di mare',costo:20,energia:10,label:'Compra un romanzo · 20 CR'}),k(2,-5.2,{act:'compra',cosa:'Atlante della Riviera del 1890',costo:380,energia:10,label:'Atlante antico · 380 CR'}),k(-1.9,-5.8,{act:'parla',label:'Sfoglia un libro',chi:'Un libro aperto',testi:['«Il mare non chiede dove vai: ti lascia passare e poi cancella la strada.»','«Chi corre di notte conosce la città meglio di chi la abita.»','«Ogni porto è una promessa scritta con la vernice.»']})])
const E=bottega('seteria',k=>[k(2,-3.3,{act:'compra',cosa:'Foulard di seta',costo:95,energia:5,label:'Foulard di seta · 95 CR'}),k(2,-5.2,{act:'compra',cosa:'Cravatta su misura',costo:140,energia:5,label:'Cravatta su misura · 140 CR'})])
export const STANZE_PIAZZA=[{name:'Galleria Civica',type:'museo',sign:'GALLERIA CIVICA',hue:'#e6c98a',...SALAG},{name:'Caffè Imperiale',type:'caffeimp',sign:'CAFFÈ IMPERIALE',hue:'#f0b26a',...C.stanza},{name:'Antica Libreria',type:'libreria',sign:'ANTICA LIBRERIA',hue:'#b98d5c',...L.stanza},{name:'Seterie Doria',type:'seteria',sign:'SETERIE DORIA',hue:'#d98a9a',...E.stanza}]
quote(PIAZZA,{box:[-32.6,32.6,-44.4,SCALE[1]+.4],soglia:.9,piani:[[-32.4,32.4,-44.2,SCALE[0],TERRAZZA]],rampe:[[-10,10,...SCALE,TERRAZZA,0,'z',11]]})
/** ostacoli: add(X,Z,mezza larghezza,mezza profondità,'car'|'foot',livello,giro) */
export function piazzaSolids(add){
 const F='foot',b=(x0,x1,z0,z1,c=F,lv)=>add((x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2,c,lv),due=(x0,x1,...a)=>{b(x0,x1,...a);b(-x1,-x0,...a)}
 const polo=(r,t)=>[r*Math.sin(t),10+r*Math.cos(t)]
 // palazzo della galleria
 b(-33,33,-44.4,SCALE[0],'car');b(-10.7,10.7,...SCALE,'car');b(-33,33,-44.4,SCALE[0],F,0);due(10,10.7,...SCALE);due(10.2,32,SCALE[0]-.55,SCALE[0]+.05,F,1);due(31.8,33.2,-44.4,SCALE[0],F)
 for(let i=0;i<6;i++)add(-9.5+i*3.8,-21,.72,.72,F,1);for(const s of [-1,1])for(const x of [15.7,25.9])add(s*x,-20.3,4.25,1.85,F,1)
 due(1.7,32,MURO-.1,MURO+.8,F,1);due(26,32,-44.4,MURO,F,1);b(-32,32,-44.4,-42.7,F,1);due(9,26,-44,-42,F,1);due(9,26,-26,MURO,F,1);G.ostacoli(add)
 // le due ali con i portici: muro continuo, tranne le botteghe aperte
 for(const s of [-1,1]){
  const X=(a,c,z0,z1,w=F,lv)=>b(Math.min(s*a,s*c),Math.max(s*a,s*c),z0,z1,w,lv),vuoti=Object.values(APERTE).filter(q=>q[0]===s).map(q=>zeta(...q)).sort((p,q)=>p-q)
  X(29.2,44,-44.4,34.4,'car');X(42.2,44,-44.4,34.4);let z=-44.4;for(const c of vuoti){X(ALA-.45,44,z,c-5);for(const q of [-1,1])b(Math.min(s*(ALA-.05),s*(ALA+.5)),Math.max(s*(ALA-.05),s*(ALA+.5)),q<0?c-5:c+1,q<0?c-1:c+5);z=c+5}X(ALA-.45,44,z,34.4)
  for(let i=0;i<14;i++)add(s*PORTICO,-5+s*(-37.7+i*75.4/13),.42,.42)
 }
 for(const q of [C,L,E])q.ostacoli(add)
 // tavolini del caffè sotto il portico e davanti
 for(const i of [1,2,3,7,8,10,11])for(const [du,v] of [[0,1.65],[-1.23,4.94],[1.23,4.94]]){const u=LUCE(i)+du,x=-ALA+v;if(v<2&&Object.values(APERTE).some(q=>q[1]===i))continue;add(x,-5-u,.42,.42);for(const q of [-1,1])add(x,-5-u-q*.8,.22,.22)}
 // fontana, aiuole curve, panchine, dissuasori
 tondo(add,0,FONTANA[0],FONTANA[1]+.35);for(let q=0;q<4;q++)for(let i=0;i<8;i++){const t=q*H+.205+(H-.41)*(i+.5)/8,[x,z]=polo(16,t);add(x,z,1.2,2.05,undefined,undefined,t)}
 for(let i=0;i<8;i++){const t=i*Math.PI/4+Math.PI/8,[x,z]=polo(20.45,t);add(x,z,1.4,.35,undefined,undefined,t)}
 for(let i=-10;i<=10;i++)if(Math.abs(i)>1)add(i*4,43,.17,.17);for(const [x,z] of PIAZZA.lamps)add(x,z,.25,.25)
}
