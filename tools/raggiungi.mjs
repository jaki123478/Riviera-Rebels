// dove si arriva a piedi in un luogo: node tools/raggiungi.mjs "Maison Vesper" – punti mancanti e pianta per livello (# raggiunto, spazio no, una lettera = punto d'azione)
import {Drive} from '../src/free.js'
import {places,footAllowed} from '../src/town.js'
import {at,spotNear} from '../src/rooms.js'
import {near} from '../src/solid.js'
import {piede,segui} from '../src/livelli.js'
const p=places.find(p=>p.name===process.argv[2]),tutti=[...p.room.spots,...p.room.aperto||[]],I=p.room.ingresso,q=[[...p.room.vasto?[8,p.z]:I?at(p,I[0],I[1]):at(p,-2,0),p.room.suolo?p.room.suolo+.28:null]],seen=new Map(),K=(x,z)=>Math.round(x*4)+','+Math.round(z*4)+'^'+piede.lv,hit=new Set(),R=p.room.vasto?92:p.room.hall?56:11
while(q.length){const [x,z,y=null]=q.pop();Object.assign(piede,{x,z,y});segui(x,z);const h=piede.y,k=K(x,z);if(seen.has(k)||Math.abs(z-p.z)>R||Math.abs(x-(p.x0+p.x1)/2)>R||near(x,z,.36,'foot').length||!footAllowed(x,z))continue;seen.set(k,h)
 if(p.room.aperto){const s=spotNear({...p,room:{...p.room,spots:p.room.aperto}},{x,z});if(s)hit.add(s)}if(x>p.x0&&x<p.x1){const s=spotNear(p,{x,z});if(s&&!hit.has(s)){hit.add(s);if(s.act==='ascensore'&&s.quota!=null)q.push([...at(p,...(s.arrivo||[s.d,s.w])),s.quota+.28])}}
 q.push([x+.25,z,h],[x-.25,z,h],[x,z+.25,h],[x,z-.25,h])}
for(const s of tutti)if(!hit.has(s))console.log('manca',s.label,'lv',s.lv,at(p,s.d,s.w).map(n=>n.toFixed(1)).join(' '))
const X=[...seen.keys()].map(k=>k.split('^')),lv=[...new Set(X.map(k=>k[1]))].sort()
for(const l of process.argv[3]?[process.argv[3]]:lv){const S=new Set(X.filter(k=>k[1]===l).map(k=>k[0])),A=[...S].map(k=>k.split(',').map(Number)),mm=i=>A.reduce(([p,q],v)=>[Math.min(p,v[i]),Math.max(q,v[i])],[1e9,-1e9]),[a,b]=mm(0),[c,d]=mm(1);console.log('livello',l,'x',a/4,b/4,'z',c/4,d/4,'celle',S.size)
 if(process.argv[3])for(let z=c;z<=d;z+=2){let r='';for(let x=a;x<=b;x++)r+=S.has(x+','+z)?'#':' ';console.log(String(z/4).padStart(7),r)}}
