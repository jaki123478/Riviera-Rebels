// Traghetto: orario, rotta libera, moli raggiungibili a piedi e in auto, viaggio completo a piedi e con l'auto.
import {Drive} from '../src/free.js'
import {near} from '../src/solid.js'
import {footAllowed} from '../src/town.js'
import {PORTI,ROTTA,corsia,piega,NAVE} from '../src/porti.js'
import {nave,stato,muovi,postoNave,sali,libero,arrivo} from '../src/traghetto.js'
let rotti=0,n=0;const ok=(cosa,v,x='')=>{n++;if(!v){rotti++;console.log('NO ',cosa,x)}}
// lo scafo in navigazione non tocca niente di fermo
let urti=[];for(let z=ROTTA.n;z<=ROTTA.s;z+=4){const x=corsia(z),a=piega(z),c=Math.cos(a),s=Math.sin(a);for(let l=-26;l<=26;l+=4)for(const w of [-7,0,7]){const X=x+w*c+l*s,Z=z-w*s+l*c;if(near(X,Z,1,'car').length)urti.push(X.toFixed(0)+','+Z.toFixed(0))}}
ok('rotta libera',!urti.length,[...new Set(urti)].slice(0,8).join(' '))
for(const [i,p] of PORTI.entries()){
 for(const F of ['foot','car']){const r=F==='foot'?.36:1.15,visti=new Set(),q=[[9,p.asse]];let arrivato=false;while(q.length){const [x,z]=q.pop(),k=Math.round(x*2)+','+Math.round(z*2);if(visti.has(k)||x<8||x>90||Math.abs(z-p.asse)>26||near(x,z,r,F).length||F==='foot'&&!footAllowed(x,z))continue;visti.add(k);const v=postoNave({x,z,parked:F==='foot'?{}:null});if(v?.i===i)arrivato=true;q.push([x+.5,z],[x-.5,z],[x,z+.5],[x,z-.5])}
  ok('molo '+p.nome+' '+F,arrivato,visti.size);ok('non si cade in acqua '+p.nome+' '+F,F==='car'||![...visti].some(k=>+k.split(',')[0]/2>87.2))}
}
// viaggio
for(const auto of [false,true]){
 const s=new Drive();s.fx=()=>{};nave.t=14;stato(nave.t,nave);if(!auto)s.parked={x:4,z:-300,a:0,v:0,turn:0,vx:0,boost:false,drift:false};else s.parked=null;s.x=74;s.z=PORTI[0].bordo-3;s.a=s.look=0;s.v=0
 const q=postoNave(s);ok('imbarco pronto',q&&!q.aspetta,q?.label);let arrivi=0;sali(s,0,{auto,dopo:()=>arrivi++});ok('a bordo',!!s.act?.nave)
 let t=0,muro=0;for(;t<400&&!arrivi;t+=.05){s.act.cmd={forward:t%20<10?1:0,side:t%7<2?1:0};s.look+=.012;s.step(.05,{});s.act?.passo(.05);if(s.act&&!libero(s.act.px,s.act.pz,.2))muro++;if(nave.ferma===1&&nave.rampa>.9)s.act?.ferma()}
 ok('si arriva',arrivi===1,t);ok('non si attraversa niente sul ponte',!muro,muro);ok('sul molo giusto',Math.abs(s.z-PORTI[1].asse)<16&&s.x>61&&s.x<87,s.x+' '+s.z);ok('auto con noi',auto?!s.parked&&!near(s.x,s.z,1.2,'car').length:!!s.parked)
 if(!auto)console.log('viaggio',t.toFixed(0),'s')
}
{let m=0;for(let t=0;t<330;t+=3)for(const i of [0,1])m=Math.max(m,arrivo(i,t));ok('attesa massima',m<330&&m>200,m)}
console.log(rotti?'FALLITI '+rotti:'traghetto ok '+n);process.exit(rotti?1:0)
