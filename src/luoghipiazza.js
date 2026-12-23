// Montaggio grafico della Piazza Grande e del Palazzo del Consiglio Comunale: esterni, interni rialzati, botteghe, fontane con l'acqua. Misure in piazza.js e comune.js.
import {luogo,qui,Y,H} from './luogo.js'
import {pietre,spenta} from './palazzi.js'
import {foto} from './superfici.js'
import {std,bx,pl,cy} from './cantiere.js'
import * as O from './ornati.js'
import * as A from './arredoandrone.js'
import * as V from './arredovesper.js'
import * as F from './fontanoni.js'
import {giochi} from './giochidacqua.js'
import {portici} from './portici.js'
import {corredo} from './corredi.js'
import * as PF from './piazzafuori.js'
import * as PD from './piazzadentro.js'
import * as CF from './comunefuori.js'
import * as CD from './comunedentro.js'
import * as BD from './caffedentro.js'
import {PIAZZA,TERRAZZA,FONTANA,ALA,APERTE,zeta} from './piazza.js'
import {COMUNE,PODIO,CAVALLI} from './comune.js'
import d1 from './assets/astra/dipinto1.jpg'
import d2 from './assets/astra/dipinto2.jpg'
import d3 from './assets/astra/dipinto3.jpg'
import d4 from './assets/astra/dipinto4.jpg'
import d6 from './assets/astra/dipinto6.jpg'
import d7 from './assets/astra/dipinto7.jpg'
import d8 from './assets/astra/dipinto8.jpg'
import d9 from './assets/astra/dipinto9.jpg'
const tela=u=>std(0xffffff,.62,0,{map:foto(u)}),studio=u=>std(0xf0ddbb,.8,0,{map:spenta(u,.85)})
/** interno rialzato di h metri (sopra il podio o la terrazza) */
const alzato=(K,h)=>({...K,i:K.zona('interno',Y+h),pavimento:(g,m)=>{const u=K.pavimento(g,m);u.position.y+=h;return u}})
/** sale di un luogo: marmi, ornati e arredi separati da quelli di fuori, perché dentro la luce è diversa */
const sale=(K,o)=>({M:pietre(K,o),O:corredo(K,O),A:corredo(K,A),V:corredo(K,V,.8,1.1)})

function piazza(K){
 const M=pietre(K,{conci:0xdccdb0,pietra:0xd6c6a6,intonaco:0xe3d3b2,infisso:0xece4d2}),OM=corredo(K,O,.15,1),B=portici(K,M),S=sale(K,{pietra:0xe0d2b8})
 for(const m of Object.values(OM).flat())if(m?.isMaterial&&![OM.pietra,OM.marmo].includes(m))m.userData.fine=1
 PF.fuori(K,M,{...O,M:OM},{...A,M:S.A},B)
 K.t(M.marmo,cy(FONTANA[1]+.7,FONTANA[1]+.7,.05,64),0,.02,FONTANA[0]);{const f=F.materiali();giochi(K,0,FONTANA[0],F.grande(qui(K.e,0,0,FONTANA[0]),f))}
 // galleria
 Object.assign(S.M,Object.fromEntries([d1,d2,d7,d6,d3,d9,d4,d8].flatMap((u,i)=>[['dipinto'+(i+1),tela(u)],['dipinto'+(i+1)+'b',studio(u)]])))
 PD.dentro(alzato(K,TERRAZZA),S.M,S.O,S.A,S.V)
 K.porta({x:0,y:TERRAZZA,z:-24.22,w:3.3,h:3.5,m:S.M.portone,oro:S.M.ottone,raggio:3.4});for(const z of [-24.1])K.i(S.M.glass,pl(3.4,1.4),0,TERRAZZA+4.28,z);K.i(S.M.ottone,bx(3.4,.1,.12),0,TERRAZZA+3.56,-24.15);for(const x of [-.85,0,.85])K.i(S.M.ottone,bx(.05,1.4,.07),x,TERRAZZA+4.28,-24.13)
 // botteghe aperte sotto i portici
 const muro=std(0xe6d7b8,.85),legno=std(0x2b1a10,.45,.05)
 for(const [n,[s,i]] of Object.entries(APERTE)){const z=zeta(s,i),a=-s*H,P=qui(K.i,s*ALA,0,z,a)
  BD[n]({...K,i:P,pavimento:(g,m)=>{const u=K.pavimento(g,m);u.position.set(s*ALA,Y+.004,z);u.rotation.y=a;return u}},S.M,S.O,S.A,S.V)
  for(const q of [-1,1])P(muro,bx(2.7,5,.06),q*3.66,2.5,-.46);P(muro,bx(4.7,.9,.06),0,4.55,-.46);for(const q of [-1,1])P(legno,bx(.08,4.1,.5),q*2.33,2.05,-.2)
  K.porta({x:s*(ALA-.22),z,w:1.9,h:3.05,a,m:legno,oro:S.M.ottone,raggio:2.5})}
}
export const piazzaIn=luogo(PIAZZA,piazza,{dentro:150,fuori:1300,cielo:.24,buio:[[0,TERRAZZA+2.6,-24.7,4,5.4],...Object.values(APERTE).map(([s,i])=>[s*(ALA+.5),2.1,zeta(s,i),4.8,4.3,-s*H])]})

function comune(K){
 const M=pietre(K,{conci:0xd9c9aa,pietra:0xd9caac}),OM=corredo(K,O,.15,1),S=sale(K,{pietra:0xded0b4})
 for(const m of Object.values(OM).flat())if(m?.isMaterial&&![OM.pietra,OM.marmo].includes(m))m.userData.fine=1
 CF.fuori(K,M,{...O,M:OM},{...A,M:S.A})
 {const f=F.materiali();giochi(K,0,CAVALLI[0],F.cavalli(qui(K.e,0,0,CAVALLI[0]),f))}
 Object.assign(S.M,{dipinto1:tela(d1),dipinto2:tela(d7),dipinto3:tela(d2),dipinto4:tela(d8)})
 CD.dentro(alzato(K,PODIO),S.M,S.O,S.A,S.V)
 K.porta({x:0,y:PODIO,z:3.24,w:3.3,h:3.1,m:S.M.portone,oro:S.M.ottone,raggio:3.4});K.i(S.M.glass,pl(3.4,1.35),0,PODIO+3.82,3.3);K.i(S.M.ottone,bx(3.4,.1,.12),0,PODIO+3.16,3.28);for(const x of [-.85,0,.85])K.i(S.M.ottone,bx(.05,1.3,.07),x,PODIO+3.82,3.3)
}
export const comuneIn=luogo(COMUNE,comune,{dentro:150,fuori:1300,cielo:.24,buio:[[0,PODIO+2.3,2.8,4,4.8]]})
