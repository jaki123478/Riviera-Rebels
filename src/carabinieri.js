// Carabinieri: la Giulia del Radiomobile fa posti di controllo con la paletta e, quando salgono le stelle, insegue insieme alla polizia. Solo logica.
import {clamp,mix,delta} from './race.js'
import {near as solids} from './solid.js'
import {verifica} from './patente.js'
const D=124,XL=-7*D,N=-6*D,S=5*D
/** quali delle otto volanti sono dei Carabinieri: due che inseguono e una dei posti di blocco */
export const CC=new Set([2,4,7])
/** la volante che fa i posti di controllo e i suoi due militari (paletta e copertura) */
export const UNITA=2,PALETTA=UNITA*2,COPERTURA=UNITA*2+1
/** valori del posto di controllo: attese in secondi, distanze in metri, multa in crediti */
export const VALORI={prima:75,pausa:[170,300],riprova:14,lontano:[138,300],vede:74,altri:[60,90],ferma:[-32,8],oltre:13,chiude:150,bordo:10.7,uomo:9.75,multa:90,denuncia:60,guasta:45}
const FRASI={
 ciao:['Carabinieri. Patente e libretto, prego.','controllo di routine. Documenti, per favore.','spenga il motore e mi dia patente e libretto.','posso vedere patente e assicurazione?'],
 ok:['Tutto in regola. Buon viaggio e prudenza.','A posto così, può andare. Allacci la cintura.','Nessun problema. Vada piano, c’è gente in giro.','Documenti in ordine, può procedere.'],
 guasta:'Con l’auto ridotta così non può circolare. Le faccio il verbale, e poi dritto in officina.',
 rubata:'Un momento… questo mezzo risulta rubato. Scenda con le mani bene in vista!',
 roba:'E questa borsa? Aspetti… Collega, vieni a vedere. Lei non si muova!'}
const dist=(a,x,z)=>Math.hypot(a.x-x,a.z-z)
/** si può fermare chi gioca adesso? */
const libero=s=>!s.stars&&!s.report&&!s.story&&!s.parked&&!s.act&&!s.presa&&!s.jail&&s.vtype!=='boat'&&s.vtype!=='plane'&&!s.share?.race&&!(s.dead>0)
/** posto a bordo strada sul lato di marcia, più avanti sulla via che stai percorrendo; null se qui non va bene */
export function piano(s,ostacoli=solids){
 if(s.x<XL-4||s.x>4||Math.abs(s.v)<6)return null
 const v=Math.sign(s.v),sn=Math.sin(s.a)*v,cs=-Math.cos(s.a)*v,ax=Math.abs(sn)>Math.abs(cs),gx=Math.round(s.x/D)*D,gz=Math.round(s.z/D)*D
 if(ax?Math.abs(s.z-gz)>12||Math.abs(sn)<.9:Math.abs(s.x-gx)>12||Math.abs(cs)<.9)return null
 const dir=Math.sign(ax?sn:cs),p=ax?s.x:s.z,a=ax?dir*Math.PI/2:dir>0?Math.PI:0,f=[Math.sin(a),-Math.cos(a)],r=[Math.cos(a),Math.sin(a)]
 // a metà isolato, abbastanza lontano da non vederli comparire
 let at=dir>0?Math.ceil((p+VALORI.lontano[0]-D/2)/D)*D+D/2:Math.floor((p-VALORI.lontano[0]-D/2)/D)*D+D/2
 if(at<(ax?XL:N)+20||at>(ax?0:S)-20)return null
 for(const u of [0,14,-14,24,-24]){
  const c=ax?[at+u*dir,gz]:[gx,at+u*dir],q=(l,w)=>({x:c[0]+f[0]*l+r[0]*w,z:c[1]+f[1]*l+r[1]*w})
  const auto=q(0,VALORI.bordo),uomo=q(-7,VALORI.uomo),guardia=q(-1.2,VALORI.bordo+1.75)
  if(ostacoli(auto.x,auto.z,2.5,'car').length||ostacoli(uomo.x,uomo.z,.5,'foot').length||ostacoli(guardia.x,guardia.z,.4,'foot').length)continue
  if([...(s.fleet||[]),...(s.traffic||[]).filter(t=>t.free||t.gone>0)].some(o=>dist(o,auto.x,auto.z)<7))continue
  return {a,f,r,auto,uomo,guardia}
 }
 return null
}
/** dove sei rispetto al militare con la paletta: u lungo la via (negativo = devi ancora arrivare), w dal centro della carreggiata */
export const dove=(s,p)=>({u:(s.x-p.uomo.x)*p.f[0]+(s.z-p.uomo.z)*p.f[1],w:(s.x-p.uomo.x)*p.r[0]+(s.z-p.uomo.z)*p.r[1]+VALORI.uomo})
/** online: lì c'è già il posto di un amico, oppure un altro giocatore se lo vedrebbe comparire davanti */
export function occupato(s,p){
 const q=s.share;if(!q)return false
 for(const g of q.guests.values())if([...g.cops,...g.officers].some(o=>dist(o,p.auto.x,p.auto.z)<VALORI.altri[0]))return true
 return q.players.some(o=>dist({x:o.px,z:o.pz},p.auto.x,p.auto.z)<VALORI.altri[1])
}
/** due amici affiancati possono aprirlo nello stesso istante nello stesso posto: resta quello di chi ha il numero più basso */
const doppione=(s,p)=>!!s.share&&[...s.share.guests.values()].some(g=>g.n<s.share.me()&&g.officers.some(o=>o.segno&&dist(o,p.uomo.x,p.uomo.z)<VALORI.altri[0]))
/** apre il posto di controllo nel punto p */
export function apri(s,p){
 const c=s.cops[UNITA],a=s.officers[PALETTA],b=s.officers[COPERTURA],uomo={active:true,down:0,hp:3,lame:0,bleed:0,hitT:0,wound:null,fire:0,walk:0,home:false,lost:false,daAltri:false}
 Object.assign(c,{x:p.auto.x,z:p.auto.z,a:p.a,v:0,yaw:0,turn:0,active:true,leave:false,hp:null,broken:false,burnt:false,burn:0,flat:false,ko:false,empty:false,kx:0,kz:0,kw:0,stuck:0,back:0,caccia:false,ferma:true})
 Object.assign(a,uomo,p.uomo,{a:p.a+Math.PI,paletta:1});Object.assign(b,uomo,p.guardia,{a:p.a+Math.PI,paletta:0,guardia:true})
 return s.controllo={...p,t:0,fase:'attesa',visto:false}
}
/** chiude: se c'è una ricerca in corso salgono in macchina e partono, altrimenti se ne vanno con calma */
export function chiudi(s,caccia=false){
 const c=s.cops[UNITA];s.controllo=null;s.attesaControllo=mix(...VALORI.pausa,Math.random());c.ferma=false;c.caccia=caccia
 for(const o of [s.officers[PALETTA],s.officers[COPERTURA]]){o.paletta=0;o.guardia=false;o.home=caccia&&!s.parked;o.reload=1.4}
}
/** il militare cammina verso (x,z) senza entrarti in macchina */
function va(s,o,x,z,dt,v=1.7){
 const dx=x-o.x,dz=z-o.z,d=Math.hypot(dx,dz);o.walk=mix(o.walk,d>.12?Math.min(v,d*3):0,1-Math.exp(-dt*7));if(o.walk<.05)o.walk=0
 if(d>.05){o.x+=dx/d*Math.min(d,o.walk*dt);o.z+=dz/d*Math.min(d,o.walk*dt);if(d>.4)o.a+=delta(Math.atan2(dx,-dz),o.a)*(1-Math.exp(-dt*8))}
 return d
}
const guarda=(o,x,z,dt)=>{o.a+=delta(Math.atan2(x-o.x,o.z-z),o.a)*(1-Math.exp(-dt*6))}
const dice=(s,text,t)=>s.lines.push({who:'Carabiniere',text,t:t||1.8+text.length*.05})
const scegli=l=>l[Math.floor(Math.random()*l.length)]
/** chi scappa all'alt: parte la Giulia e arrivano anche le volanti */
function forzato(s,perche,stelle=1){chiudi(s,true);s.escalate(stelle,perche,true)}
/** un passo del posto di controllo */
export function controllo(s,dt){
 const p=s.controllo
 if(!p){
  s.attesaControllo=(s.attesaControllo??VALORI.prima)-(libero(s)&&Math.abs(s.v)>4?dt:0)
  if(s.attesaControllo>0||!libero(s)||s.cops.some(c=>c.active))return
  const q=piano(s);if(q&&!occupato(s,q))apri(s,q);else s.attesaControllo=VALORI.riprova*Math.random();return
 }
 p.t+=dt
 const c=s.cops[UNITA],o=s.officers[PALETTA],b=s.officers[COPERTURA],lontano=dist(s,p.uomo.x,p.uomo.z)
 // un reato, un militare colpito o l'auto urtata forte: il controllo finisce lì
 if(s.stars||s.presa)return chiudi(s,lontano<170)
 if(p.fase==='attesa'&&!p.visto&&doppione(s,p)){for(const m of [c,o,b])m.active=false;chiudi(s);s.attesaControllo=VALORI.riprova;return}
 // se l'ha colpito un altro giocatore la ricerca è sua: il tuo controllo si chiude e basta
 if(o.down>0||b.down>0)return (o.down>0?o:b).daAltri?chiudi(s):forzato(s,'AGENTE FERITO',2)
 if(lontano>VALORI.chiude&&(p.visto||p.t>70)||lontano>VALORI.lontano[1]+60||s.story)return chiudi(s)
 // l'auto ferma si sposta solo se la urti
 const k=Math.exp(-dt*3);c.v*=Math.exp(-dt*4);c.x+=(c.kx||0)*dt+Math.sin(c.a)*c.v*dt;c.z+=(c.kz||0)*dt-Math.cos(c.a)*c.v*dt;c.a+=(c.kw||0)*dt;c.kx=(c.kx||0)*k;c.kz=(c.kz||0)*k;c.kw=clamp((c.kw||0)*k,-3,3)
 const {u,w}=dove(s,p),verso=Math.sin(s.a)*p.f[0]-Math.cos(s.a)*p.f[1],v=Math.abs(s.v)
 b.walk=0;guarda(b,p.fase==='attesa'?p.guardia.x-p.f[0]*9:s.x,p.fase==='attesa'?p.guardia.z-p.f[1]*9:s.z,dt)
 if(p.fase==='attesa'){
  va(s,o,p.uomo.x,p.uomo.z,dt);if(o.walk<.2)guarda(o,o.x-p.f[0]*9-p.r[0]*1.5,o.z-p.f[1]*9-p.r[1]*1.5,dt);o.paletta=1
  if(!p.visto&&!s.parked&&verso>.7&&w>-1&&w<13&&u<-9&&u>-VALORI.vede-v*.6){p.fase='alt';p.visto=true;p.kmh=v*3.6;s.fx('fischietto');s.tell('ALT! CARABINIERI · ACCOSTA E FERMATI',3.2)}
 }else if(p.fase==='alt'){
  p.kmh=Math.max(p.kmh||0,v*3.6)
  o.paletta=2;va(s,o,p.uomo.x-p.r[0]*.35,p.uomo.z-p.r[1]*.35,dt);guarda(o,s.x,s.z,dt)
  if(s.parked||verso<.2&&lontano>45||w<-3)p.fase='via'
  else if(u>VALORI.oltre)forzato(s,'ALT NON RISPETTATO')
  else if(v<1.2&&u>VALORI.ferma[0]&&u<VALORI.ferma[1]){p.fase='controllo';p.passo=0;p.att=0;p.da=[s.x,s.z]}
  else if(v<1.2&&!(p.dillo>s.time)){p.dillo=s.time+4;s.tell('VIENI AVANTI FINO ALLA PALETTA',2)}
 }else if(p.fase==='controllo'){
  o.paletta=1
  if(!s.parked&&dist(s,...p.da)>7&&v>4)return forzato(s,'FUGA DAL POSTO DI CONTROLLO')
  const hw=(s.body?.hw||.9)+.62,ca=Math.cos(s.a),sa=Math.sin(s.a),x=s.parked?s.x+(o.x-s.x)/(dist(o,s.x,s.z)||1)*1.1:s.x+ca*hw-sa*.1,z=s.parked?s.z+(o.z-s.z)/(dist(o,s.x,s.z)||1)*1.1:s.z+sa*hw+ca*.1
  const d=va(s,o,x,z,dt,2);if(d<.5)guarda(o,s.x,s.z,dt)
  p.att-=dt
  if(p.passo===0&&(d<.7||(p.lento=(p.lento||0)+dt)>14)){p.passo=1;dice(s,(s.ora>.21&&s.ora<.71?'Buongiorno, ':'Buonasera, ')+scegli(FRASI.ciao),3.2);p.att=3.6}
  else if(p.passo===1&&p.att<=0){
   const rubata=s.ride?.rubata>0&&s.time-s.ride.rubata>VALORI.denuncia,roba=(s.dirty||0)>0,guasta=(s.carHp??100)<VALORI.guasta
   if(rubata||roba){dice(s,rubata?FRASI.rubata:FRASI.roba,3.6);p.passo=2;p.att=2.6;p.reato=rubata?'VEICOLO RUBATO':'REFURTIVA A BORDO'}
   else{
    const doc=verifica(s.doc,{aPiedi:!!s.parked,kmh:p.kmh||0})
    if(doc?.testo){dice(s,doc.testo,4.2);if(doc.multa)s.verbale={n:doc.multa,perche:doc.perche||'Verbale dei Carabinieri'};if(doc.dove)s.pinDove=doc.dove}
    else if(guasta){dice(s,FRASI.guasta,4);s.verbale={n:VALORI.multa,perche:'Verbale dei Carabinieri'}}
    else dice(s,scegli(FRASI.ok),3.2)
    p.passo=3;p.att=2.4
   }
  }else if(p.passo===2&&p.att<=0)return forzato(s,p.reato,2)
  else if(p.passo===3&&p.att<=0){p.fase='via';s.tell('PUOI RIPARTIRE',1.8)}
 }else{
  // ti fa cenno di andare e torna al suo posto
  const d=va(s,o,p.uomo.x,p.uomo.z,dt);o.paletta=lontano<32&&d<1?3:1;if(d<.4)guarda(o,o.x-p.f[0]*9-p.r[0]*3,o.z-p.f[1]*9-p.r[1]*3,dt)
  if(lontano>60)p.fase='attesa'
 }
}
