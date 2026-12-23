// Montaggio grafico dei due grandi hotel del lungomare: facciate, hall, suite rialzate, terrazza. Misure in grandihotel.js.
import {luogo,qui,Y,H} from './luogo.js'
import {pietre} from './palazzi.js'
import {std,bx,pl} from './cantiere.js'
import * as O from './ornati.js'
import * as A from './arredoandrone.js'
import * as V from './arredovesper.js'
import * as CF from './croisettefuori.js'
import * as CD from './croisettedentro.js'
import * as PF from './principefuori.js'
import * as PD from './principedentro.js'
import {CROISETTE,PRINCIPE,SUITEC,SUITEP,SOSTEC,SOSTEP} from './grandihotel.js'
import {corredo} from './corredi.js'
/** la suite (oltre Z=-17) sale al primo piano: stessi disegni, quota diversa */
const conSuite=(K,q)=>({...K,i:(m,g,x=0,y=0,z=0,...r)=>K.i(m,g,x,z<-17?y+q:y,z,...r),pavimento:(g,m)=>{g.computeBoundingBox();const u=K.pavimento(g,m);if(g.boundingBox.max.z<-17)u.position.y+=q;return u}})
const sale=K=>({M:pietre(K,{pietra:0xe4d8c0}),O:corredo(K,O),A:corredo(K,A),V:corredo(K,V,.8,1.1)})
/** ornati di fuori: solo pietra e marmo si vedono da lontano */
const fuori=(K,S,o)=>{const M=pietre(K,o),OM=corredo(K,O,.15,1);for(const m of Object.values(OM).flat())if(m?.isMaterial&&![OM.pietra,OM.marmo].includes(m))m.userData.fine=1;return [M,{...O,M:OM},{...A,M:S.A}]}
/** porta d'ingresso con il sopraluce */
function ingresso(K,S,z,w,h,alto){K.porta({x:0,z,w,h,m:S.M.portone,oro:S.M.ottone,raggio:3.4});K.i(S.M.ottone,bx(w+.1,.1,.12),0,h+.06,z);K.i(S.M.glass,pl(w+.1,alto-h-.1),0,(h+alto)/2+.05,z);for(const x of [-w/4,0,w/4])K.i(S.M.ottone,bx(.05,alto-h-.1,.07),x,(h+alto)/2+.05,z)}
/** vetri delle grandi finestre della hall, con il loro telaio */
function vetrate(K,S,L,z){for(const [x,y,w,h] of L){K.i(S.M.glass,pl(w,h),x,y+h/2,z);for(const k of [-.5,0,.5])K.i(S.M.ottone,bx(.05,h,.07),x+k*w,y+h/2,z);for(const v of [0,.55,1])K.i(S.M.ottone,bx(w,.05,.07),x,y+h*v,z)}}

function croisette(K){
 const S=sale(K);CF.fuori(K,...fuori(K,S,{conci:0xf1ebde,pietra:0xf6f1e6,intonaco:0xf3eee2,infisso:0xf7f4ec}))
 CD.dentro(conSuite(K,SUITEC),S.M,S.O,S.A,S.V);ingresso(K,S,13.75,3.7,3,4.1);vetrate(K,S,[-11.4,-6.4,6.4,11.4].map(x=>[x,.5,3.2,4.6]),13.7)
}
export const croisetteIn=luogo(CROISETTE,croisette,{dentro:150,fuori:1300,cielo:.26,auto:SOSTEC.map(([k,c,x,z,a])=>[k,c,x,z,a]),buio:[[0,2.8,13.2,30,5.6]]})

function principe(K){
 const S=sale(K);PF.fuori(K,...fuori(K,S,{conci:0xe9dcc0,pietra:0xf0e5cd,intonaco:0xecdfc4,infisso:0xf3ead6}))
 PD.dentro(conSuite(K,SUITEP),S.M,S.O,S.A,S.V);ingresso(K,S,14.2,3.5,2.9,3.9);vetrate(K,S,[-9.6,-5.2,5.2,9.6].map(x=>[x,.5,3,4.2]),14.15)
}
export const principeIn=luogo(PRINCIPE,principe,{dentro:150,fuori:1300,cielo:.26,auto:SOSTEP,buio:[[0,2.6,13.7,25,5.2]]})
