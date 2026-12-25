// La baia sul lungomare nord: spiaggia vera con la riva curva, due stabilimenti, ristorante Riviera su un terrapieno. Solo misure, quote, ostacoli, persone e azioni.
// Disegno: luoghibaia.js (baiafuori.js, rivierafuori.js, arredolido.js). x verso il largo, z lungo la costa.
import {IMBARCHI} from './porti.js'
import {metro,quote,arredata,girato} from './stanze.js'
import {baia as B,ristorante as R} from './piante.js'
const D=124,H=Math.PI/2,GR=Math.PI/180
/** centro della baia; dir 0 = stessi assi della città */
export const BAIA={kind:'baia',u:0,z:-590,dir:0,gates:[],lamps:[],palms:[]}
/** estremi in z della spiaggia, del terrapieno del ristorante (con il bordo x verso il mare) e livello del mare */
export const Z0=-736,ZT=-451.5,Z1=-397.5,XT=62,MARE=-1.55,PASSEGGIO=21
/** x della riva: la spiaggia si allarga verso i due moli */
export const riva=z=>66+10*Math.abs((z-BAIA.z)/140)**3
/** vero sulla spiaggia, sul terrapieno e sulla passeggiata davanti; m = margine */
export const suBaia=(x,z,m=0)=>x>14&&z>Z0+m&&z<Z1-m&&x<(z>ZT?XT-m:riva(z)+1.4-m)
/** quota del suolo nella baia */
export function quotaBaia(x,z){
 const a=Math.min(1,Math.max(0,(x-17.6)/.8))*.065+.215
 if(z>ZT||x<PASSEGGIO)return a
 const d=x-PASSEGGIO,t=d/(riva(z)-PASSEGGIO);return .28-.3*Math.min(1,d/2)-(1.55-.02)*t**1.35
}
/** fondo del mare davanti alla spiaggia: oltre la riva scende di un metro ogni otto */
export const fondale=(x,z)=>{const d=x-riva(z);return d<0?quotaBaia(x,z):Math.max(-9,MARE-.02-d*.125)}
/** acqua bassa dove si cammina ancora */
export const guado=(x,z)=>x>18&&z>Z0+1&&z<ZT-1&&x>riva(z)-.5&&x<riva(z)+9.5
/** varchi nella balaustra (tra due pilastrini, passo 6 m): ristorante e quattro passerelle */
export const VARCHI=[[-673,-667],[-613,-607],[-553,-547],[-499,-493],[-433,-409],...IMBARCHI]
/** tratti [z0,z1] tagliati dai varchi */
export function tagliati(a,b){const o=[];for(const [p,q] of VARCHI)if(q>a&&p<b){if(p>a)o.push([a,p]);a=q}if(b>a)o.push([a,b]);return o}
/** palme della passeggiata e barche all'ancora nella baia [x,z,scala] */
export const PALMEB=[-730,-718,-706,-694,-682,-660,-648,-636,-624,-598,-586,-574,-562,-538,-526,-514,-484,-472,-460].map((z,i)=>[20.6,z,.92+.09*(i*7%3)]).concat([[-20.6,0],[20.6,0]].map(([w])=>[24,-420+w,.95]),[[59.6,-437,.9],[59.6,-403,.95]])
/** lo yacht grande alla fonda: centro, mezza lunghezza (lungo z) e mezza larghezza */
export const PANFILO={x:212,z:-600,hl:24,hw:5}
export const YACHT=[[132,-690,1.25],[158,-655,1.1],[140,-612,1.35],[176,-590,1.2],[149,-548,1.05],[143,-506,1.3],[170,-478,1.1],[193,-640,.8],[164,-524,.75]]

// ---- ristorante Riviera ----
export const FR=13.7,PEDANA=.4,ALTANA=4.4,SCALAR=[14.4,16,-4,6]
export const RISTORO={kind:'ristoro',u:42.5,z:-420,dir:1,sx:42.5-D/2,road:(42.5-D/2)/D,gates:[],lamps:[],palms:[]}
/** auto davanti: modello, colore, X, Z, giro */
export const SOSTER=[['pista',0xc4121c,-16.2,20.6,184],['gt3rs',0xe9e9e6,-9.4,20.5,176],['urus',0x14161a,9.2,20.6,181],['p930',0x1d3557,15.6,20.5,186]]
const r=metro(RISTORO,FR),giu={INGOMBRI:R.INGOMBRI.filter(q=>q[1]<12),SEDUTE:R.SEDUTE.slice(0,48).map(([x,z,a])=>[x,z,a+180,.46]),GENTE:R.GENTE.slice(1).map(([x,z,a,k])=>[x,z,a+180,k])}
const ACCANTO=[[0,'female_adult_12'],[1,'male_adult_10'],[10,'female_adult_08'],[11,'business_male_06'],[14,'male_adult_17'],[17,'female_adult_14'],[16,'male_adult_02'],[25,'female_adult_05'],[24,'male_adult_19'],[36,'business_female_04'],[37,'male_adult_13'],[46,'female_adult_09'],[47,'male_adult_20']]
const SALA=arredata(r,giu,{y:PEDANA,lv:0,via:[0,11],ruoli:{barista:['male_adult_12','female_adult_02'],cameriere:['male_adult_01','female_adult_01','male_adult_15']},seduti:ACCANTO})
/** divani della terrazza: [X, Z, gradi φ] tre posti l'uno */
const DIVANI=[-9,-3,3,9].flatMap(x=>[-7,3].flatMap(z=>[-1,1].map(s=>[x,z+s*1.65,s>0?0:180])))
export const LISTINO_RISTORO=[['Spaghettone allo scoglio',28,36],['Fritto misto di paranza',24,34],['Tagliata di tonno',30,38],['Focaccia calda',9,20],['Tiramisù',10,18],['Limonata fresca',6,12],['Acqua minerale',3,6,1]]
export const LISTINO_LIDO=[['Granita al limone',5,12],['Gelato artigianale',4,12],['Panino prosciutto e melone',9,26],['Insalata di mare',16,30],['Spremuta d’arancia',6,14],['Bibita fresca',4,10,1]]
export const SALAR=r.stanza({depth:27.4,half:16.3,porta:0,sosta:6-RISTORO.sx,lampada:3.6,luce:0xffe0b0,forza:26,luci:[[0,0,3.6],[0,-2,ALTANA+3]],
 counter:r.banco(0,13,2),cassiere:r.q(0,12.1,180).slice(0,3),clerk:'business_female_02',
 people:[...SALA.people,...[[0,-.68,'female_party_01'],[3,.02,'male_adult_03'],[9,.68,'female_adult_15'],[9,-.02,'male_adult_14'],[14,0,'female_adult_06']].map(([i,dx,m])=>{const [x,z,a]=DIVANI[i];return r.q(x+dx,z,a,m,.44,ALTANA)}),r.q(12.9,-1.4,-90,'male_adult_18',0,ALTANA)],
 giri:[{...r.giro('female_adult_11',1.05,[-10.2,5.6,2,'-'],[-6,2],[-1,1.6],[5.9,1.4,3,'+'],[5.9,-5],[-1,-5.2],[-6,-5,3,'F']),y:PEDANA}],
 spots:[r.k(-.6,13.85,{act:'store',desk:'ristoro',label:'Chiedi un tavolo',lv:0}),r.k(-10.5,-2,{act:'store',desk:'ristoro',label:'Ordina al banco',lv:0}),r.k(-10.5,1.6,{act:'store',desk:'ristoro',label:'Ordina al banco',lv:0}),...SALA.posti,
  ...DIVANI.flatMap(([x,z,a],i)=>[1,5,6,10,11,13].includes(i)?[r.k(x,z+(a?.95:-.95),{act:'relax',label:'Siediti in terrazza',on:[x,z,a],alto:.44,lv:1})]:[])]})
quote(RISTORO,{box:[-20.3,20.3,-14.4,15.3],soglia:2.5,piani:[[-20,20,-14,14,PEDANA],[-14.2,14.2,-12.2,8.2,ALTANA],[13.9,16.1,-5.6,-4,ALTANA]],rampe:[[SCALAR[0],SCALAR[1],SCALAR[2],SCALAR[3],ALTANA,PEDANA,'z',24],[-20,20,14,15,PEDANA,0,'z',3]]})
export function ristoroSolids(add){
 const F='foot',b=(x0,x1,z0,z1,lv,c=F)=>add((x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2,c,lv)
 SALA.ostacoli(add);add(0,13,1.05,.38,F,0);for(const x of [-2.4,2.4])add(x,12.8,.42,.42,F,0);for(const s of [-1,1])for(const z of [10.35,12.05])add(s*3.35,z+.85,.08,.95,F,0)
 // scala di fianco: ringhiere, retro chiuso; terrazza: parapetti, divani, tavolini, fioriere, ombrelloni
 b(14.36,14.5,-3.9,5.7);b(15.9,16.04,-5.6,5.7);b(14.1,16,-5.75,-5.5);b(14.1,16,-5.5,-1.2,0)
 b(-14.3,14.3,-12.35,-12,1);b(-14.3,14.3,8,8.35,1);b(-14.3,-13.9,-12.2,8.2,1);b(13.9,14.3,-12.2,-5.5,1);b(13.9,14.3,-4.05,8.2,1)
 for(const [x,z] of DIVANI)add(x,z,1.24,.44,F,1);for(const x of [-9,-3,3,9])for(const z of [-7,3])add(x,z,1.08,.39,F,1);for(const x of [-12,-6,0,6,12]){add(x,7.36,.66,.32,F,1);add(x,-11.32,.66,.32,F,1)}
}

// ---- stabilimenti ----
/** pallavolo: chi tocca la palla e quando; posizione della palla in metri di città */
export const CAMPO=[[42.5,98,1],[48.6,102.2,-1],[43.7,102,1],[49.5,98.5,-1]].map(([x,z,v])=>[x,BAIA.z+z,v]),VOLO=1.35
export function palla(t){const n=Math.floor(t/VOLO),k=t/VOLO-n,[a,b]=CAMPO[n%4],[c,d]=CAMPO[(n+1)%4],o=.35*(1-2*k),x=a+(c-a)*k+(c>a?o:-o),z=b+(d-b)*k;return [x,quotaBaia(x,z)+1.95+5.4*k*(1-k),z]}
const su=(x,z)=>quotaBaia(x,z)-.28
/** stanza di uno stabilimento: il chiosco è chiuso, tutto si fa all'aperto intorno. c = z del chiosco nella baia */
function lido(c,people,giri,extra=[]){
 const zc=BAIA.z+c,face=55.2,sx=38-D/2,d=x=>x-sx-face,w=z=>BAIA.z+z-zc,q=(x,z,f,m,sit=0,s)=>[d(x),w(z),f,m,sit,null,null,s??su(x,BAIA.z+z)],k=(x,z,o)=>({d:d(x),w:w(z),...o,...(o.on?{on:[d(o.on[0]),w(o.on[1]),o.on[2]]}:{})})
 return {road:sx/D,dir:1,face,z:zc,depth:3.6,half:3,sosta:6-sx,hall:1,items:[],vasto:1,spots:[],quotaGiri:su,
  people:people(q,c),giri:giri.map(([m,v,...t])=>({m,v,cosa:null,p:t.map(([x,z,a,f])=>[d(x),w(z),a,f])})),
  aperto:[...[-.57,.57].map(o=>k(38.1,c+o,{act:'store',desk:'lidobar',label:'Ordina al bar'})),...[-2,0,2].map(i=>k(37.95,c+i*1.15+.2,{act:'relax',label:'Siediti al banco',on:[37,c+i*1.15,-H],alto:.76})),...extra.map(f=>f(k))].flat()}
}
const LIBERI=B.SEDUTE.slice(0,18)
/** lettini liberi: ci si arriva dal fianco lontano dall'ombrellone */
const lettini=(a,b)=>k=>LIBERI.filter(q=>q[1]>a&&q[1]<b).map(([x,z,g])=>{const v=[1,-1].map(n=>[n,Math.min(...B.INGOMBRI.filter(q=>q[0]!==x||q[1]!==z).map(q=>Math.max(Math.abs(q[0]-x-.2)-q[2],Math.abs(q[1]-z-n*.92)-q[3])))]).sort((p,q)=>q[1]-p[1])[0][0];return k(x+.2,z+v*.92,{act:'lettino',label:'Sdraiati al sole',on:[x+.85,z,H],alto:.44})})
const docce=(a,b)=>k=>[-83,-17,43,92].filter(z=>z>a&&z<b).map(z=>k(29,z,{act:'doccia',label:'Doccia'}))
const letti=(a,b)=>k=>[-68,-55,-42,-29,-10,3,16,29,49,62].filter((z,i)=>i%2&&z>a&&z<b).map(z=>k(33.35,z,{act:'relax',label:'Siediti nel gazebo',on:[31.9,z,H],alto:.49}))
const pergola=k=>[-121,-117,-114].flatMap(z=>[k(25.6,z+(z===-117?.95:1),{act:'relax',label:'Siediti sotto la pergola',on:[26,z,H],alto:.46})])
const bagnante=(q,i,m)=>{const [x,z]=B.GENTE[i];return q(x+.85,z,H,m,3.46,quotaBaia(x,BAIA.z+z)-.28)}
export const LIDOA=lido(80,(q,c)=>[...CAMPO.map(([x,z,v],i)=>q(x,z-BAIA.z,v>0?H:-H,['male_adult_06','female_adult_13','male_adult_08','sports_male_03'][i])),q(33.5,c,H,'male_adult_12',0,su(33,BAIA.z+c)+.12),q(37,c-1.15,-H,'female_adult_03',.76),q(39.6,c+3.6,H,'male_adult_04',.46,su(41,BAIA.z+c)),q(42.2,c-3.6,-H,'female_party_02',.46,su(41,BAIA.z+c)),bagnante(q,4,'female_party_01'),bagnante(q,5,'male_adult_10'),q(60.88,12,H,'sports_male_03',.545,su(61,BAIA.z+12)+2.287),q(63.5,24,H,'male_adult_05')],
 [['female_adult_17',1.15,[60.5,18],[60.5,70],[52.5,74],[52.5,22]],['male_adult_11',1.3,[23,20,4,H],[23,46],[23,72,3,H]]],[lettini(-4,150),docce(0,150),letti(0,150)])
/** le mani dei quattro giocatori vanno in alto quando tocca a loro */
LIDOA.vita=(people,t)=>{const n=Math.floor(t/VOLO+.12),k=t/VOLO+.12-n;for(let i=0;i<4;i++)if(people[i]){people[i].h.style.hands=n%4===i&&k<.24?1:0;people[i].h.style.talk=0}}
export const LIDOB=lido(-95,(q,c)=>[q(33.5,c,H,'female_adult_02',0,su(33,BAIA.z+c)+.12),q(37,c+1.15,-H,'male_adult_05',.76),q(42.2,c+3.6,-H,'female_adult_11',.46,su(41,BAIA.z+c)),q(28,-117,-H,'business_female_04',.46,su(27,BAIA.z-117)),q(28,-114,-H,'male_adult_19',.46,su(27,BAIA.z-114)),...[0,1,2,3].map(i=>bagnante(q,i,['male_adult_14','female_adult_15','male_adult_02','female_adult_09'][i]))],
 [['female_adult_06',1.2,[60.5,-20],[60.5,-60],[62.5,-92],[53,-88],[53,-24]],['male_adult_16',1.25,[23,-24],[23,-70,5,H],[23,-104],[23,-70]]],[lettini(-150,-4),docce(-150,0),letti(-150,0),pergola])
/** ostacoli della baia in metri di città: b(x,z,mezzo x,mezzo z) per chi va a piedi */
export function baiaSolids(b){
 const z0=BAIA.z,L=[...B.INGOMBRI,[65,17,2.1,.95],...[0,1,2].map(i=>[64,111+i*4.5,2.35,1.15]),...[-121,-117,-114].map(z=>[27,z,1.4,.62]),...[-95,80].flatMap(z=>[35.2,43.2].flatMap(x=>[-5.8,5.8].map(s=>[x,z+s,.1,.1])))]
 for(const [x,z,w,d] of L)b(x,z0+z,w,d)
 for(const [x,z] of PALMEB)b(x,z,.24,.24)
 // il terrapieno ha un parapetto basso verso il mare e verso la spiaggia si scende dal gradino
 b(XT-.2,(ZT+Z1)/2,.2,(Z1-ZT)/2);b((18+XT)/2,Z1+.2,(XT-18)/2,.2)
}
/** disegno sulla mappa: sabbia, terrapieno, moli */
export function spiaggia(c,sabbia='#d9c79a',molo='#b9b1a2'){
 c.fillStyle=sabbia;c.beginPath();c.moveTo(15,Z0);for(let z=Z0;z<=ZT;z+=8)c.lineTo(riva(z),z);c.lineTo(riva(ZT),ZT);c.lineTo(15,ZT);c.fill()
 c.fillStyle=molo;c.fillRect(15,ZT,XT-15,Z1-ZT);c.fillStyle='#efe9dc';c.fillRect(RISTORO.u-14,RISTORO.z-20,28,40)
 c.strokeStyle='#8d8577';c.lineWidth=6;for(const s of [-1,1]){c.beginPath();for(let i=0;i<=16;i++){const t=i/16,x=62+56*Math.sin(t*1.37)/Math.sin(1.37),z=BAIA.z+s*(140-44*(1-Math.cos(t*1.37))/(1-Math.cos(1.37)));i?c.lineTo(x,z):c.moveTo(x,z)}c.stroke()}
}
