// San Nicola al Mare: la chiesa in centro. Solo misure, posti, quote e ostacoli (la grafica sta in navata.js).
import {gradinata} from './livelli.js'
// Coordinate locali come i distributori: X lungo la strada, Z verso la strada, origine al centro dell'isolato.
const D=124
/** muri: navata X -23..4, navatella 4..12, Z da -18 a 22; il pavimento sta su un podio alto RIALZO */
export const NAVE={x0:-23,xc:4,x1:12,z0:-18,z1:22},RIALZO=.6,PALCO=.45,COLMO=[-4.4,-1.6]
/** porte aperte: [X, Z, luce, ante] */
export const PORTE=[[-7.9,25.4,3.6,4],[5.8,22,1.9,2]]
export const ALTARE=[-15.4,17.7],LEGGIO=[-11.9,16.1],FONTE=[1.3,12.5],CERI=[-20.9,-14.4],FUNE=[-5.2,20.6]
/** passo delle campate e posizione dei telai di cemento */
export const TELAI=[1,2,3,4,5].map(k=>22-6.667*k)
/** banchi: [X centro, larghezza], file lungo Z */
export const BANCHI=[[-19.7,5],[-9.8,7.8],[-.9,6.2]],FILE=Array.from({length:13},(_,k)=>10.2-1.5*k)
/** quota del pavimento */
export const quotaTetto=(x,front)=>x<-3?15.6+(x+4.4)*.344:front||x<=4.2?13-(x+1.6)*.42:7.7-(x-4.2)*.29
export const GIARDINO=[[16,43.4,-43.4,30],[-43.4,-24.5,-43.4,-19],[-24.5,16,-43.4,-20.5]]
/** alberi [X,Z,altezza,tipo]: 0 betulla, 1 acero */
export const ALBERI=[[-29.6,17.4,8.2,0],[-31.6,8.6,7.4,0],[-28.8,-1.6,8.8,0],[-41.6,-24,9.2,1],[-33,-30,10,1],[-22,-27,9.4,1],[-10,-36,10.4,1],[2,-28,9,1],[14,-37,10,1],[25,-30,9.6,1],[37,-38,10.2,1],[38,-22,9.4,1],[24,-12,8.8,0],[35,-6,9.8,1],[22.5,4,8.2,0],[37.5,8,9.4,1],[25,16,8.4,0],[38,22,9.8,1],[29.5,27,7.8,0]]
const LUNGO=[-34,-22,-10,2,14]
const LOTTO={kind:'chiesa',road:-2,dir:-1,z:186,sx:-2*D,u:-2*D-D/2,gates:[],palms:[],plants:[],lamps:[[-41.4,41.6],[-17,42.4],[12,42.4],[40.6,41.6],[21,-2],[31,14]]}
export const CHIESA=LOTTO
const dw=(X,Z)=>({d:22-Z,w:-X-5.5})
const posto=(i,k,u,f='P')=>{const [x,w]=BANCHI[i];return [22-(FILE[k]-.02),-(x+u*w/2)-5.5,f]}
/** stato condiviso con grafica e suoni: candele accese, organo e campane in funzione */
export const rito={candele:3,organo:0,brano:-1,campane:0}
export const BRANI=['Inno alla gioia · Beethoven','Canone in Re · Pachelbel','Gesù resta la mia gioia · Bach','Adeste fideles · Wade']
/** la stanza: persone, posti d'azione */
export const SANNICOLA={z:LOTTO.z+5.5,face:40,depth:40,half:17.5,porta:7.9-5.5,sosta:9.6,
 people:[[...Object.values(dw(ALTARE[0],19.45)),'F','male_adult_17',0,'prete'],[...Object.values(dw(-.4,15.35)),'P','male_adult_12',.54],
  [...posto(0,1,-.5),'female_adult_08',.46],[...posto(0,1,-.18),'male_adult_10',.46],[...posto(0,4,.4),'female_adult_17',.46],[...posto(1,0,.62),'male_adult_18',.46],[...posto(1,2,-.55),'female_adult_03',.46],[...posto(1,2,-.3),'male_adult_04',.46],[...posto(1,5,.2),'female_adult_14',.46],[...posto(2,1,-.4),'male_adult_06',.46],[...posto(2,3,.3),'female_adult_09',.46],
  [...Object.values(dw(CERI[0]+1.1,CERI[1]-1.3)),'+','female_adult_05',0]],
 spots:[...BANCHI.flatMap(([x,w],i)=>FILE.flatMap((z,k)=>[-1,1].map(s=>({...dw(x+s*(w/2+.35),z+.35),act:'relax',label:'Siediti e prega',on:posto(i,k,s*.78)})))),
  {...dw(CERI[0]+1.05,CERI[1]),act:'candela',label:'Accendi una candela · 5 CR'},{...dw(CERI[0]+1.05,CERI[1]-.9),act:'candela',label:'Accendi una candela · 5 CR'},
  {...dw(FUNE[0]-.7,FUNE[1]-.3),act:'campane',label:'Suona le campane'},{...dw(FONTE[0]-1.2,FONTE[1]-.4),act:'fonte',label:'Bagnati le dita nell’acqua santa'},
  {...dw(-3,13.2),act:'organo',label:'Chiedi un brano all’organista'},...[-1.3,0,1.3].map(u=>({...dw(ALTARE[0]+u,16.2),act:'prete',label:'Parla con don Luca'}))]}
/** quota del suolo dentro l'isolato, o null dove è quella normale */
gradinata([LOTTO.u+30.8,LOTTO.u+32.8,LOTTO.z-7.8,LOTTO.z+13.6,.28+RIALZO,.28,'x',5])
export function quotaChiesa(x,z){
 const X=LOTTO.z-z,Z=x-LOTTO.u;if(X<-44||X>44||Z<-19||Z>33.2)return null
 const b=.28+RIALZO
 if(Z>22){if(X<-13.6||X>7.8)return null;return Z<=31.2?b:Math.max(.28,b-.12*Math.ceil((Z-31.2)/.4-1e-6))}
 if(X<NAVE.x0||X>NAVE.x1||Z<NAVE.z0)return null
 // cantoria dell'organo, chiusa
 if(X>-4.6&&X<4&&Z>14)return b+4.6
 // presbiterio con tre gradini davanti e di lato
 const p=X<-10.2&&Z>13.4?Math.min(3,Math.floor((Z-13.4)/.36)+1,Math.floor((-10.2-X)/.32)+1):0
 return b+p*.15
}
/** ostacoli: add(X,Z,mezza larghezza, mezza profondità, solo per 'car' o 'foot') */
export function chiesaSolids(add){
 const wall=(x0,x1,z0,z1,w)=>add((x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2,w),{x0,xc,x1,z0,z1}=NAVE
 // muri, con le due porte
 wall(x0-.4,x0+.1,z0,z1+.3);wall(x1-.1,x1+.4,z0,z1+.3);wall(x0-.4,x1+.4,z0-.4,z0+.1)
 wall(x0,-10.9,z1-.1,z1+.3);wall(-4.9,4.85,z1-.1,z1+.3);wall(6.75,x1,z1-.1,z1+.3)
 // bussola a vetri davanti all'ingresso
 for(const x of [-10.9,-4.9])wall(x-.08,x+.08,22,25.4,'foot');wall(-10.9,-9.7,25.3,25.5,'foot');wall(-6.1,-4.9,25.3,25.5,'foot');wall(-7.95,-7.85,25.3,25.5,'foot')
 // torre, blocco basso, fioriere, vasca, gradinata (solo per le auto)
 wall(-4.9,-3.7,21.8,25.4);wall(-2.3,-1.1,21.8,25.4);wall(7.6,13.6,22,24.8);wall(7.9,19.4,24.8,33);wall(-24,-13.7,22,26.4);wall(-37,-13.7,26.4,36.2);wall(-13.7,7.9,25.6,33.2,'car')
 wall(-25.6,-23.3,-8,22);wall(-36,-23.3,-18.4,-8)
 for(const x of [-13.5,7.7])wall(x-.05,x+.05,30.8,33.4,'foot')
 // interno: telai, cantoria, altare, leggio, fonte, banchi, confessionale, candele
 for(const z of TELAI){add(-22.6,z,.45,.42);add(xc,z,.42,.42)}
 wall(-4.6,4.05,14,22);add(ALTARE[0],ALTARE[1],1.9,.6);add(LEGGIO[0],LEGGIO[1],.42,.36);add(FONTE[0],FONTE[1],.55,.55)
 for(const [x,w] of BANCHI)for(const z of FILE)add(x,z-.1,w/2,.27)
 add(-9.4,-16.9,1.75,.75);add(CERI[0]-.1,CERI[1]-.45,.45,1.15);for(let i=0;i<6;i++)add(-5.05,14.9+i*.72,.27,.26,'foot');for(const z of [15.2,19.4])add(-21.6,z,.42,1.2,'foot')
 for(const u of [-3.1,3.1])add(ALTARE[0]+u,18.4,.16,.16,'foot')
 // sagrato e giardino
 for(const [x,z] of LOTTO.lamps)add(x,z,.14,.14);for(const [x,z] of ALBERI)add(x,z,.24,.24)
 for(const x of [-7,2.5])add(x,40.6,1.35,.36);for(const x of [-1.9,9.4])add(x,40.8,1.35,.6);add(-13,40.6,.3,.3);add(-30.6,40.6,1.35,.36)
 for(let i=0;i<5;i++)add(18+i*1.15,40.4,.28,.86);for(const z of LUNGO)add(-39.6,z+6,.36,1.35)
}
/** dissuasori lungo la via laterale, rastrelliera, panchine */
export const DISSUASORI=Array.from({length:12},(_,i)=>[-43.7,-28+i*5.6]),PANCHE=[[-11,40.6,0],[2.5,40.6,0],[-30.6,40.6,0],...LUNGO.map(z=>[-39.6,z+6,Math.PI/2])]
