// Prova dello scavalcamento senza grafica: node tools/prova_scavalco.mjs
import * as T from 'three'
import {Drive} from '../src/free.js'
import {segui,piede} from '../src/livelli.js'
import {near} from '../src/solid.js'
import {misura,davanti,scavalca,traccia,BACINO} from '../src/scavalco.js'
import {misuratore} from '../src/misura.js'
import {COMUNE} from '../src/comune.js'
import {CROISETTE,PRINCIPE} from '../src/grandihotel.js'
const mondo=(L,X,Z)=>[L.u-L.dir*Z,L.z+L.dir*X]
let male=0;const ok=(n,v,t='')=>{console.log((v?'ok   ':'NO   ')+n+(t!==''?' · '+t:''));if(!v)male++},dt=1/60
// 1. misura dell'altezza su un cancello finto: pezzi uniti, copie, ramo sopra la testa
{const s=new T.Scene(),m=new T.MeshBasicMaterial(),i=new T.InstancedMesh(new T.BoxGeometry(.03,1.9,.03),m,9),M=new T.Matrix4();for(let k=0;k<9;k++)i.setMatrixAt(k,M.makeTranslation(10+(k-4)*.13,.95,5));s.add(i);const b=new T.Mesh(new T.BoxGeometry(3,.05,.05),m);b.position.set(10,1.93,5);s.add(b);const r=new T.Mesh(new T.BoxGeometry(2,.4,2),m);r.position.set(10,5,5);s.add(r);s.updateMatrixWorld(true);const q=misuratore(s)(10,5,0,1,.3,.1,0);ok('misura: cancello di 1,95 m con un ramo a 4,8',Math.abs(q.h-1.955)<.01&&Math.abs(q.sopra-4.8)<.01,q.h.toFixed(3)+' '+q.sopra.toFixed(2));const w=misuratore(s)(20,5,0,1,.3,.1,0);ok('misura: niente davanti',w.h<.1&&w.sopra===99)}
// 2. la traccia è continua
for(const h of [.6,1.1,1.3,1.8,2.3,2.7]){const G={h,sp:.06,d0:.5,d1:.55,y0:0,y1:0};let p=null,salto=0,sotto=9;for(let k=0;k<=1.0001;k+=1/240){const t=traccia(Math.min(1,k),G),v=[t.s,t.y,...t.piedi.flatMap(q=>q.slice(0,3))];if(p)for(let i=0;i<v.length;i++)salto=Math.max(salto,Math.abs(v[i]-p[i]));for(const q of t.piedi)sotto=Math.min(sotto,q[1]);p=v}ok('traccia continua h '+h,salto*240/(h<1.25?1:1.75+.75*(h-1.25))<9&&sotto>.05,'velocità max '+(salto*240/(h<1.25?1:1.75+.75*(h-1.25))).toFixed(1)+' m/s'+' piede più basso '+sotto.toFixed(2))}
// 3. nella città vera, con un'altezza finta di 1,9 m
misura.fn=()=>({h:1.9,sopra:99});const s=new Drive(()=>{});s.fx=()=>{};s.parked={x:0,z:0,a:0,v:0,turn:0,vx:0};s.inside=-1
const cerca=(nome,L,X0,X1,Z0,Z1,min)=>{let n=0,fatti=0,brutti=0;for(let X=X0;X<=X1;X+=1.7)for(let Z=Z0;Z<=Z1;Z+=.55)for(const g of [0,90,180,270]){const [x,z]=L?mondo(L,X,Z):[X,Z];if(near(x,z,.3,'foot').length)continue;Object.assign(s,{x,z,a:g*Math.PI/180,look:0,walk:0,scavalca:null});piede.y=null;segui(x,z);if(!davanti(s))continue;n++;if(n%7)continue;scavalca(s);const q=s.scavalca;let px=s.x,pz=s.z,passo=0;for(let k=0;k<200&&s.scavalca;k++){s.step(dt,{});if(s.scavalca)passo=Math.max(passo,Math.hypot(s.x-px,s.z-pz));px=s.x;pz=s.z}fatti++;if(s.scavalca||Math.hypot(s.x-q.x1,s.z-q.z1)>.02||near(s.x,s.z,.28,'foot').length||passo>.16)brutti++}ok(nome,n>=min&&!brutti,n+' punti, '+fatti+' provati, '+brutti+' male')}
cerca('Comune: cancellata sulla strada',COMUNE,-42,42,41,46,8)
cerca('Croisette: recinzione con i cancelli',CROISETTE,-42,42,41,46,8)
cerca('Principe: davanti',PRINCIPE,-42,42,30,46,0)
console.log(male?male+' PROVE NON PASSATE':'TUTTO OK');process.exit(male?1:0)
