// Trasporto pesante: tre motrici, quattro rimorchi, l'autoporto e i viaggi. Solo misure e regole; il 3D è in camion3d.js e salaautoporto.js.
// Coordinate dei mezzi: x destra, y su, z dietro. L'origine di un rimorchio è il perno (il punto che entra nella ralla).
import {traino} from './movimenti/traino.js'
import {ribalta} from './movimenti/ribalta.js'
import {near,mobili} from './solid.js'
import {contact} from './crash.js'
import {mondo,locale} from './furgone.js'
const PI=Math.PI,D=124,cl=(v,a,b)=>Math.min(b,Math.max(a,v)),giro=v=>Math.atan2(Math.sin(v),Math.cos(v))
/** piazzale recintato accanto alla strada dell'aeroporto, e la via che ci porta [z0,z1] */
export const AUTOPORTO={x0:-650,x1:-536,z0:643,z1:770,via:[643,656],ufficio:[-541,700],fari:[[-590,660],[-638,680],[-590,762],[-545,762]]}
/** container impilati in fondo al piazzale: [x, z, piano, colore] */
export const containers=()=>[[-637,766,0,0x9c3a22],[-637,766,1,0x1f5d8f],[-637,763.2,0,0x2f6f4a],[-623.6,766,0,0xc9a227],[-623.6,766,1,0x8a8f94],[-623.6,766,2,0x9c3a22],[-610.2,766,0,0x1f5d8f],[-610.2,763.2,0,0xb8541c],[-610.2,766,1,0x2f6f4a],[-572,766,0,0x8a8f94],[-572,766,1,0xb8541c],[-558.6,766,0,0x1f5d8f]]
/** motrici: mezza larghezza, mezza lunghezza, massa, assi (z; g = gemellate), ralla (z), posto di guida, altezza del tetto */
export const MOTRICI={
 scaniar:{nome:'Scania R 580 V8',hw:1.27,hl:3.42,m:9200,assi:[{z:-2.02},{z:1.18,g:1},{z:2.55,g:1}],ralla:1.62,colore:0xa8141c,prezzo:96000,accel:.52,max:26,turn:.6,cab:-1.2,passo:3.9},
 volvofh:{nome:'Volvo FH16 750 8x4',hw:1.27,hl:3.95,m:11800,assi:[{z:-2.55},{z:-.42},{z:1.72,g:1},{z:3.09,g:1}],ralla:2.2,colore:0x16305e,prezzo:128000,accel:.55,max:25,turn:.55,cab:-1.7,passo:4.6},
 sway:{nome:'Iveco S-Way 570',hw:1.27,hl:3.02,m:7600,assi:[{z:-1.6},{z:2.02,g:1}],ralla:1.5,colore:0xe9ebee,prezzo:82000,accel:.5,max:26,turn:.64,cab:-.78,passo:3.6}
}
/** rimorchi: davanti al perno, dietro al perno, dal perno al centro degli assi, assi, massa a vuoto e a pieno, piega massima */
export const RIMORCHI={
 cisterna:{nome:'Cisterna carburante',davanti:1.25,dietro:10.9,L:7.9,assi:[6.6,7.9,9.2],R:.5,m:7000,carico:24000,piega:1.35,merce:'36.000 litri di benzina',piedi:2.45},
 ribaltabile:{nome:'Ribaltabile',davanti:.95,dietro:8.5,L:6.1,assi:[4.8,6.1,7.4],R:.5,m:6500,carico:26000,piega:1.35,merce:'26 tonnellate di ghiaia',piedi:2.1},
 carrellone:{nome:'Carrellone ribassato',davanti:.95,dietro:12.9,L:9.75,assi:[7.7,9.05,10.4,11.75],R:.42,m:9800,carico:22000,piega:1.3,merce:'un escavatore da 22 tonnellate',piedi:2.6},
 furgonato:{nome:'Furgonato rigido chiuso',davanti:1.6,dietro:12,L:7.7,assi:[6.39,7.7,9.01],R:.5,m:7600,carico:21000,piega:1.3,merce:'33 bancali di alimentari',piedi:2.55,scarica:12.5}
}
/** dove si comincia: motrici col muso verso l'uscita, rimorchi coi piedini giù. [tipo, x, z, giro] */
const P=PI/2,FERME=[['scaniar',-560,690,P],['volvofh',-560,712,P],['sway',-560,734,P]],STALLI=[['cisterna',-617,690,P],['ribaltabile',-617,712,P],['carrellone',-617,734,P],['furgonato',-617,756,P]]
/** le tre corsie del piazzale */
export const FERMI_Z=FERME.map(f=>f[2]),STALLI_Z=STALLI.map(f=>f[2])
/** viaggi: dove si porta il carico, quanto si guadagna all'andata e al ritorno */
export const VIAGGI={cisterna:{x:-2*D-7,z:44,nome:'Distributore · scarica la benzina',andata:1400,ritorno:500},ribaltabile:{x:-6*D-6,z:-250,nome:'Cantiere stradale · ribalta la ghiaia',andata:1600,ritorno:500},carrellone:{x:6,z:74,nome:'Porto · consegna l’escavatore',andata:2200,ritorno:700},furgonato:{x:-3*D-6,z:186,nome:'Supermercato Riva · scarica i bancali',andata:1500,ritorno:500}}
const CASA={x:-590,z:712,nome:'Autoporto · riporta il rimorchio',r:52}
/** una motrice da guidare; id la distingue da un'altra uguale */
export function motrice(kind,colore,id){
 const q=MOTRICI[kind];if(!q)return null
 return {kind,look:kind+'@'+((colore??q.colore)|0).toString(16)+'#'+id,name:q.nome,camion:true,colore:(colore??q.colore)|0,fleet:true,size:{hw:q.hw,hl:q.hl,m:q.m},spec:{accel:q.accel,max:q.max,turn:q.turn,brake:.42,grip:.78}}
}
export const camionFermi=()=>FERME.map(([k,x,z,a],i)=>({ride:motrice(k,null,'t'+i),x,z,a,hp:100}))
export const rimorchiFermi=()=>STALLI.map(([tipo,x,z,a],id)=>({id,tipo,x,z,a,asse:mondo({x,z,a},0,RIMORCHI[tipo].L),agg:null,piedini:1,pieno:true,meta:0,t:-1,rotola:0,v:0}))
/** la scatola che occupa un rimorchio; davanti = quanto si accorcia per lasciar entrare la motrice sotto */
export function ingombro(r,corto=false){const q=RIMORCHI[r.tipo],f=corto?-2.7:q.davanti,hl=(q.dietro+f)/2,[x,z]=mondo(r,0,(q.dietro-f)/2);return {x,z,a:r.a,hw:1.27,hl,m:q.m+(r.pieno?q.carico:0),vx:0,vz:0,w:0,mat:'veicolo',rimorchio:r}}
/** dov'è adesso la motrice con questa sigla: {x,z,a,guida} o null */
export function motriceDi(s,look){
 if(s.ride?.look===look)return s.parked?{x:s.parked.x,z:s.parked.z,a:s.parked.a}:{x:s.x,z:s.z,a:s.a,guida:true}
 if(s.spare?.ride?.look===look)return s.spare;return (s.fleet||[]).find(q=>q.ride.look===look)||null
}
/** il rimorchio attaccato a quello che si guida */
export const attaccato=s=>s.ride?.camion?(s.rimorchi||[]).find(r=>r.agg===s.ride.look)||null:null
const box=o=>{const s=Math.abs(Math.sin(o.a)),c=Math.abs(Math.cos(o.a));o.ex=o.hw*c+o.hl*s;o.ez=o.hw*s+o.hl*c;return o}
/** i rimorchi sono ostacoli per tutti: auto, passanti, chi va a piedi */
function posa(s){
 const guida=!s.parked&&s.ride?.camion,mio=attaccato(s)
 for(let i=mobili.length-1;i>=0;i--)if(mobili[i].rimorchio)mobili.splice(i,1)
 for(const r of s.rimorchi)if(r.lascio)mobili.push(box({hw:1.25,hl:1.85,...r.lascio,m:2e4,vx:0,vz:0,w:0,mat:'veicolo',rimorchio:r.lascio}))
 for(const r of s.rimorchi)if(!(guida&&r===mio))mobili.push(box(ingombro(r,!!guida&&!mio&&!r.agg)))
}
/** quota, frazione del carico, sponda del ribaltabile adesso */
export const cassone=r=>r.t>=0?ribalta(r.t):{su:0,sponda:0,carico:r.pieno?1:0,mucchio:0,scorre:0,fine:1}
function aggancia(s,r){
 r.agg=s.ride.look;r.asse=mondo(r,0,RIMORCHI[r.tipo].L);s.v*=.2;s.fx('dooropen');s.fx('step');s.fatica=.5
 s.tell('AGGANCIATO · '+RIMORCHI[r.tipo].nome.toUpperCase()+(r.pieno?' · '+RIMORCHI[r.tipo].merce.toUpperCase():' · VUOTO'),3.6)
}
/** toglie i piedini dal suolo o li rimette: si sgancia a piedi, di fianco al perno */
export function sgancia(s,r){if(!r.agg)return false;r.agg=null;r.libero=false;s.fx('doorshut');s.tell('RIMORCHIO SGANCIATO · PIEDINI A TERRA',2.6);if(s.goal?.camion)s.goal=null;return true}
/** cosa si può fare a piedi vicino a un rimorchio */
export function postoCamion(s){
 if(!s.parked||s.inside>=0||s.nuoto||s.jail||s.act||!s.rimorchi)return null
 for(const r of s.rimorchi){if(Math.abs(r.x-s.x)+Math.abs(r.z-s.z)>16)continue;const q=RIMORCHI[r.tipo],[x,z]=locale(r,s.x,s.z);if(Math.abs(x)>3.1)continue
  if(r.agg&&z>-1.2&&z<q.piedi+1.2)return {act:'camion',fai:'sgancia',r,label:'Abbassa i piedini e sgancia il rimorchio'}
  if(r.tipo==='ribaltabile'&&r.pieno&&r.t<0&&z>q.piedi+1.2&&z<q.dietro+1)return {act:'camion',fai:'ribalta',r,label:'Ribalta la ghiaia'}
  if(r.tipo!=='ribaltabile'&&r.pieno&&z>q.piedi+1.2&&z<q.dietro+1.4&&arrivato(r))return {act:'camion',fai:'scarica',r,label:{cisterna:'Collega il tubo e scarica la benzina',carrellone:'Fai scendere l’escavatore',furgonato:'Apri le porte e scarica i bancali'}[r.tipo]}
  if(r.tipo==='furgonato'&&!r.scarico&&Math.abs(x)<1.9&&z>q.dietro-.4&&z<q.dietro+2.4)return {act:'camion',fai:'porte',r,label:r.porta?'Chiudi le porte del rimorchio':'Apri le porte del rimorchio'}}
 return null
}
const arrivato=r=>{const m=VIAGGI[r.tipo];return r.meta===0&&Math.hypot(r.x-m.x,r.z-m.z)<24}
/** mucchi di ghiaia lasciati per strada: spariscono da soli */
export const mucchi=[]
export function fai(s,q){
 const r=q.r;if(q.fai==='sgancia')return sgancia(s,r)
 if(q.fai==='porte'){r.porta=!r.porta;s.fx(r.porta?'dooropen':'doorshut');return true}
 if(q.fai==='ribalta'){r.t=0;const [x,z]=mondo(r,0,RIMORCHI.ribaltabile.dietro+1);r.mucchio={x,z,a:r.a,k:0,via:0};mucchi.push(r.mucchio);s.fx('doorshut');s.tell('STAI LONTANO DAL RETRO · IL CASSONE SALE',3);return true}
 if(q.fai==='scarica'){r.scarico=.001;s.fx('dooropen');s.tell(r.tipo==='cisterna'?'POMPA ACCESA · SCARICO IN CORSO':r.tipo==='furgonato'?'PORTE APERTE · LA SPONDA SCENDE COI BANCALI':'RAMPE GIÙ · L’ESCAVATORE SCENDE',3);return true}
}
function consegna(s,r){
 if(r.tipo==='carrellone'){const [x,z]=mondo(r,0,RIMORCHI.carrellone.dietro+4.3);r.lascio={x,z,a:r.a+PI}}
 if(r.tipo==='furgonato'){const [x,z]=mondo(r,0,RIMORCHI.furgonato.dietro+3.65);r.lascio={x,z,a:r.a,bancali:1,hw:1.05,hl:1.85};s.fx('doorshut')}
 const m=VIAGGI[r.tipo],qui=arrivato(r);if(qui){r.meta=1;r.pagato=(r.pagato||0)+1;s.paga?.(m.andata,'Trasporto · '+RIMORCHI[r.tipo].nome);s.tell('CONSEGNATO · +'+m.andata+' CR · ORA RIPORTA IL RIMORCHIO',4)}else s.tell('SCARICATO, MA NON ERA QUI LA CONSEGNA',3)
}
/** un passo: rimorchi che seguono, si agganciano, sbattono, scaricano */
export function stepCamion(s,dt){
 if(!s.rimorchi)return
 for(const m of [...mucchi]){m.via+=dt;if(m.via>150&&Math.hypot(m.x-s.x,m.z-s.z)>40)mucchi.splice(mucchi.indexOf(m),1)}
 const guida=!s.parked&&s.ride?.camion,mio=attaccato(s)
 for(const r of s.rimorchi){
  const q=RIMORCHI[r.tipo];r.piedini+=((r.agg?0:1)-r.piedini)*Math.min(1,dt*2.2);const x0=r.x,z0=r.z
  if(r.t>=0){r.t+=dt;const c=ribalta(r.t);if(r.mucchio)r.mucchio.k=Math.max(r.mucchio.k,c.mucchio);if(c.fine){r.t=-1;r.pieno=false;consegna(s,r)}}
  if(r.scarico){r.scarico+=dt;if(r.scarico>(q.scarica||9)){r.scarico=0;r.pieno=false;consegna(s,r)}}
  if(r.tipo==='furgonato'){if(r.porta&&Math.abs(r.v)>1.4)r.porta=false;const w=r.porta||r.scarico>0&&r.scarico<11.2?1:0;r.anta=(r.anta||0)+cl(w-(r.anta||0),-dt/1.3,dt/1.3)}
  if(r.lascio&&(r.pieno||Math.hypot(r.lascio.x-s.x,r.lascio.z-s.z)>90))r.lascio=null
  if(r.agg){const t=motriceDi(s,r.agg);if(!t){r.agg=null;continue}segui(s,r,t,dt)}
  const c=Math.cos(r.a),n=Math.sin(r.a),d=(r.x-x0)*n-(r.z-z0)*c;r.v=dt>0?d/dt:0;r.rotola=(r.rotola+d/q.R)%(PI*2)
 }
 if(guida){
  const M=MOTRICI[s.ride.kind],[gx,gz]=mondo(s,0,M.ralla)
  if(!mio){let vicino=null
   for(const r of s.rimorchi){const d=Math.hypot(r.x-gx,r.z-gz);if(r.agg)continue;if(d>3)r.libero=true;if(d<16)vicino=r
    if(d<.8&&r.libero!==false&&Math.abs(giro(r.a-s.a))<.62){aggancia(s,r);break}}
   if(vicino&&s.time>(s.dillo||0)&&!attaccato(s)){s.dillo=s.time+22;s.tell('RETROMARCIA PIANO SOTTO IL RIMORCHIO · SI AGGANCIA DA SOLO',3.4)}
  }else if(!s.story&&!s.errand&&!s.race){
   const m=mio.meta===0?VIAGGI[mio.tipo]:CASA;if(!s.goal||s.goal.camion)s.goal={x:m.x,z:m.z,name:m.nome,camion:true}
   const d=Math.hypot(mio.x-m.x,mio.z-m.z);if(d<(m.r||24)&&Math.abs(s.v)<.6&&s.time>(s.dillo||0)){
    if(mio.meta===0&&mio.pieno){s.dillo=s.time+14;s.tell('SEI ARRIVATO · SCENDI E '+(mio.tipo==='ribaltabile'?'RIBALTA IL CARICO':'SCARICA'),3)}
    else if(mio.meta===1){mio.meta=0;mio.pieno=true;const p=VIAGGI[mio.tipo].ritorno;s.paga?.(p,'Rientro in autoporto');s.tell('RIMORCHIO RIENTRATO · +'+p+' CR · C’È GIÀ UN ALTRO CARICO',4);s.dillo=s.time+20}}
  }
 }
 if(s.goal?.camion&&!mio)s.goal=null
 posa(s)
}
/** il rimorchio va dietro alla sua motrice; se tocca qualcosa la frena e la sposta */
function segui(s,r,t,dt){
 const q=RIMORCHI[r.tipo],M=MOTRICI[r.agg.split('@')[0]];let G=mondo(t,0,M.ralla)
 if(Math.hypot(G[0]-r.x,G[1]-r.z)>8){r.agg=null;return} // la motrice è stata portata via (garage, soccorso stradale)
 const v0=t.guida?s.v:0
 const metti=()=>{const w=traino(G,r.a,r.asse,q.L,q.piega,t.a);r.asse=w.A;r.a=giro(w.b);r.x=G[0];r.z=G[1];return w}
 const w=metti();r.piega=w.piega
 if(w.tocca&&t.guida&&s.v<0)s.v*=Math.exp(-dt*9)
 if(!t.guida||Math.abs(v0)<.02&&!s.spin)return
 let urto=0,n0=null
 for(let k=0;k<3;k++){
  const b=ingombro(r);let c=null,o=null;for(const e of near(b.x,b.z,b.hl+.4,'car')){if(e.rimorchio===r||e.gradino)continue;const g=contact(b,e);if(g&&(!c||g.depth>c.depth)){c=g;o=e}}
  if(!c)break
  // prima si sposta la coda, poi, se non basta, si ferma tutto il convoglio
  r.asse=[r.asse[0]-c.nx*c.depth*1.15,r.asse[1]-c.nz*c.depth*1.15];metti();const g=contact(ingombro(r),o)
  if(g){s.x-=g.nx*(g.depth+.004);s.z-=g.nz*(g.depth+.004);G=mondo(s,0,M.ralla);metti()}
  const v=(Math.sin(r.a)*c.nx-Math.cos(r.a)*c.nz)*s.v;if(v>0){urto=Math.max(urto,v);s.v*=1-Math.min(.96,v/Math.abs(s.v))}else s.v*=Math.exp(-dt*3);n0=o
 }
 if(urto>1.6&&s.time>(r.botto||0)){r.botto=s.time+.5;s.shock=cl(urto/40,.08,.5);s.fx('crash');s.carHp=Math.max(1,(s.carHp??100)-urto*.35);r.colpi=(r.colpi||0)+1}
 // auto e persone che la coda del rimorchio incontra
 const b={...ingombro(r)},vx=Math.sin(r.a)*s.v,vz=-Math.cos(r.a)*s.v
 for(const e of s.traffic){if(e.free||e.gone>0||Math.abs(e.x-b.x)+Math.abs(e.z-b.z)>16)continue;const z=e.size||{hw:.95,hl:2.3},c=contact(b,{x:e.x,z:e.z,a:e.a,...z});if(!c)continue;e.free={vx:vx*.8+c.nx*1.4,vz:vz*.8+c.nz*1.4,w:.4,rest:0};e.panic=4;if(Math.abs(s.v)>3){s.fx('crash');s.v*=.93}}
 if(Math.abs(s.v)>.6)for(const p of s.peds)if(!p.down&&Math.abs(p.x-b.x)+Math.abs(p.z-b.z)<16)s.strike?.(p,b,vx,vz,true)
}
/** recinto, uffici, container e torri come ostacoli: agg(materiale, scatola), R(x0,x1,z0,z1,materiale) */
export function autoportoSolids(box,agg){
 const Q=AUTOPORTO,R=(x0,x1,z0,z1,mat='ringhiera')=>agg(mat,box((x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2))
 R(Q.x0-.1,Q.x0+.1,Q.z0,Q.z1);R(Q.x0,Q.x1,Q.z1-.1,Q.z1+.1);R(Q.x1-.1,Q.x1+.1,657.5,Q.z1);R(Q.x0,Q.x1,Q.z0-.1,Q.z0+.1)
 for(const z of [642.2,657.4])agg('muro',box(Q.x1,z,.28,.28));{const [x,z]=Q.ufficio;R(x-1.55,x+1.55,z-6.05,z+6.05,'muro');R(x-2.6,x-1.5,z+2.6,z+6.3,'metallo')}
 R(-643.3,-640,661,667,'metallo');for(const [x,z] of Q.fari)agg('palo',box(x,z,.3,.3));for(const [x,z,p] of containers())if(!p)R(x-6.1,x+6.1,z-1.24,z+1.24,'metallo')
 R(-644.7,-642,751.3,754.3,'gomma');R(-545.7,-542.6,743.4,746.6,'legno')
}
/** il camion con un rimorchio pieno è pesante: accelera e frena meno */
export const fatica=s=>{const r=attaccato(s);return r?r.pieno?.62:.84:1}
