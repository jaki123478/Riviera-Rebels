// Lungomare: si entra sulla terrazza solo dal varco, le auto no, la ruota non si attraversa e il giro torna al punto di partenza.
await import('../src/free.js')
const {TERRAZZA,RUOTA,lampioni,sali,corsa,gira,postoRuota}=await import('../src/lungomare.js'),{near,ground}=await import('../src/solid.js'),{footAllowed}=await import('../src/town.js')
let male=0;const ok=(c,t)=>{if(!c)male++;console.log(c?'ok':'NO',t)}
const fermo=(x,z,chi)=>near(x,z,.3,chi).some(o=>Math.abs(o.x-x)<o.hw+.3&&Math.abs(o.z-z)<o.hl+.3)
const [a,b]=TERRAZZA.varco,m=(a+b)/2
for(let x=12.5;x<24.7;x+=.5)if(fermo(x,m,'foot')||!footAllowed(x,m))ok(false,'varco chiuso a piedi a x '+x)
ok(!fermo(24.6,-183,'foot'),'davanti ai gradini si sta in piedi');ok(postoRuota({x:24.6,z:-183}),'si può salire');ok(!postoRuota({x:14,z:-183}),'non dal marciapiede')
ok(fermo(15,-192,'foot'),'la balaustra ferma chi è a piedi');ok(fermo(16,m,'car'),'le auto non entrano');ok(fermo(32,-184,'foot'),'la ruota è piena');ok(fermo(39,-184,'foot'),'parapetto sul mare')
ok(Math.abs(ground(25,-190)-ground(14,-190))<.05,'terrazza alla quota del marciapiede')
const L=lampioni();ok(L.length>45,'lampioni '+L.length);ok(!L.some(z=>z>a+1&&z<b-1),'nessun lampione nel varco')
const s={x:24.6,z:-183,stars:0};let fine=null;sali(s,{dopo:i=>fine=i});let t=0;for(;s.act&&t<400;t+=.05){gira(.05);s.act.passo(.05)}
ok(fine===true&&t>60&&t<110,'giro intero in '+t.toFixed(0)+' s');ok(corsa.k===-1,'cabina libera')
console.log(male?'MALE':'TUTTO OK');process.exit(male?1:0)
