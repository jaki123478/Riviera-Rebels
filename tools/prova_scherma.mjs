// Palestra di scherma: assalti che finiscono, posti liberi e raggiungibili, parate e affondi.
import '../src/free.js'
import {nuovoAssalto,passoAssalto,SALASC,SCHERMA,PEDANE,S} from '../src/scherma.js'
import {ground} from '../src/solid.js'
let no=0,n=0;const ok=(v,t)=>{n++;if(!v){no++;console.log('NO',t)}}
for(const arma of [0,1,2])for(const liv of [0,2,4]){let v=0;for(let s=1;s<=12;s++){const K=nuovoAssalto({arma,liv,seme:s*977,io:true,st:5});while(K.vince==null&&K.t<900){passoAssalto(K,1/60);if(Math.abs(K.A.p)>9.5||Math.abs(K.B.p)>9.5){ok(0,'fuori pedana');break}}ok(K.vince!=null,'assalto senza fine');v+=K.vince===1}ok(v>0,'vince sempre lo stesso '+arma+liv)}
for(const q of SALASC.spots||[])ok(q.act,'posto senza azione')
ok(PEDANE.length===10&&S.x1-S.x0===45&&S.z1-S.z0===24,'misure del disegno');ok(Number.isFinite(ground(SCHERMA.u,SCHERMA.z)),'terreno')
console.log(no?'FALLITI '+no+' su '+n:'scherma ok '+n);process.exit(no?1:0)
