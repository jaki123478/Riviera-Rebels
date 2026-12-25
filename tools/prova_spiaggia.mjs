// Prova senza grafica della spiaggia attrezzata: pedalò (noleggio, velocità, riva, scogli, discesa), venditore, bagnino, ombrelloni.
import {Drive} from '../src/free.js'
import {riva,BAIA,suBaia,LIDOA} from '../src/baia.js'
import {PEDALO,NOLEGGIO,giroVenditore,postoVenditore,VENDE,cielo,aperta,chiudi,posaBagnino,TORRE} from '../src/spiaggia.js'
import {interact} from '../src/town.js'
import {near} from '../src/solid.js'
let errori=0;const ok=(c,t)=>{if(!c){errori++;console.log('NO',t)}},dt=1/60
const nuovo=(soldi=100)=>{const s=new Drive();s.fx=()=>{};s.soldi=soldi;s.spendi=n=>{if(s.soldi<n)return false;s.soldi-=n;return true};s.parked={x:10.9,z:-640,a:0,v:0,turn:0,vx:0,boost:false,drift:false};s.step(dt,{});return s}
const va=(s,n,i)=>{for(let k=0;k<n/dt;k++)s.step(dt,typeof i==='function'?i(k*dt):i)}
const sali=s=>{const p=PEDALO[1];s.x=p.x-2.4;s.z=p.z;interact(s)}
// senza soldi non si parte, con i soldi si paga una volta
{const s=nuovo(5);sali(s);ok(s.parked,'senza soldi non si noleggia');const q=nuovo();sali(q);ok(!q.parked&&q.ride?.kind==='pedalo','si sale sul pedalò '+q.ride?.kind);ok(q.soldi===100-NOLEGGIO,'costa '+NOLEGGIO+': '+q.soldi)
 va(q,14,{gas:1});ok(q.v>2&&q.v<3.5,'velocità da pedalò '+q.v.toFixed(2)+' m/s');const f=q.fuel;va(q,5,{gas:1,boost:true});ok(q.fuel===f&&!q.boost,'niente benzina né nitro')
 const a=q.a;va(q,5,{gas:1,steer:1});const giro=Math.abs(q.a-a);ok(giro>.8&&giro<5,'virata '+giro.toFixed(2))
 va(q,20,{brake:1});ok(q.v<0&&q.v>-1.5,'all’indietro piano '+q.v.toFixed(2))
}
// verso terra si ferma sulla battigia, poi si scende a piedi nell'acqua bassa
{const s=nuovo();sali(s);va(s,12,{gas:1});s.a=-Math.PI/2;let min=99;va(s,26,()=>{min=Math.min(min,s.x-riva(s.z));return {gas:1}});ok(min>1,'non sale sulla sabbia '+min.toFixed(2));s.v=0;interact(s);ok(!!s.parked&&!s.nuoto,'si scende coi piedi sul fondo');ok(suBaia(s.x,s.z)||s.x<riva(s.z)+9.5,'punto di discesa');const prima=s.soldi;s.step(dt,{});interact(s);ok(!s.parked&&s.soldi===prima,'si risale senza pagare di nuovo '+[s.notice,s.soldi,prima,!!s.nuoto])}
// i moli di scogli lo fermano da ogni parte
{let fuori=0;for(let k=0;k<16;k++){const s=nuovo();sali(s);s.x=95;s.z=BAIA.z;s.a=k/16*Math.PI*2;va(s,60,{gas:1});for(const o of near(s.x,s.z,2.5,'car'))if(o.mat==='muro'&&Math.abs(s.x-o.x)<o.hw&&Math.abs(s.z-o.z)<o.hl)fuori++;if(s.z<-733.5)fuori++}ok(!fuori,'dentro gli scogli '+fuori)}
// venditore sulla sabbia, mai dentro un ostacolo, col bel tempo si compra
{let dentro=0,secco=0;for(let t=0;t<200;t+=.5){const q=giroVenditore(t);if(!suBaia(q.x,q.z)||q.x>riva(q.z))secco++;for(const o of near(q.x,q.z,.4,'foot'))if(Math.abs(q.x-o.x)<o.hw+.25&&Math.abs(q.z-o.z)<o.hl+.25)dentro++}ok(!secco,'venditore sulla riva '+secco);ok(!dentro,'venditore negli ostacoli '+dentro)
 VENDE.on=true;VENDE.x=giroVenditore(0).x;VENDE.z=giroVenditore(0).z;ok(postoVenditore({x:VENDE.x-1,z:VENDE.z})?.desk==='cocco','si compra il cocco')}
{ok(aperta()&&!chiudi(),'di giorno è aperta');cielo.sera=1;ok(!aperta()&&chiudi(),'di notte è chiusa');cielo.sera=0;cielo.inverno=1;ok(chiudi()&&!aperta(),'d’inverno è chiusa');cielo.inverno=0
 const n=LIDOA.people.length;ok(!LIDOA.salta(n-1,{})&&!LIDOA.salta(0,{}),'persone al lavoro');cielo.sera=1;ok(LIDOA.salta(n-1,{})&&LIDOA.salta(n-2,{})&&!LIDOA.salta(0,{}),'la sera vanno via');cielo.sera=0
 const h={h:{style:{}},a:0};let b=0,r=0;for(let t=0;t<24;t+=.1){posaBagnino(h,t);const g=h.h.style.gesto;if(g?.tipo==='binocolo')b++;if(g?.tipo==='richiama')r++}ok(b>40&&r>20,'bagnino al lavoro '+b+' '+r)}
console.log(errori?errori+' ERRORI':'Spiaggia: tutto a posto');process.exit(errori?1:0)
