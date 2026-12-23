// Al banco: il commesso prepara e serve davvero; al fast food e in pizzeria si porta il vassoio al tavolo, ci si siede, si mangia e si sparecchia.
// Qui tempi e percorsi, niente grafica (la mette servizio.js).
import {at,heading} from './rooms.js'
import {boccone,verso} from './gesti.js'
import {TAVOLI_NUOVI,BANCHI_NUOVI} from './luoghinuovi.js'
const sm=k=>{k=Math.min(1,Math.max(0,k));return k*k*(3-2*k)}
/** verso opposto */
const GIRO={P:'F',F:'P','+':'-','-':'+'}
/**
 * Un tavolo per te in ogni locale: via = strada dal banco [profondità, lato], sedia [d,w,verso], tavolo [d,w,altezza],
 * cestino [d,w,verso] e strada per arrivarci; porta = cosa si porta in mano
 */
export const TAVOLI={...TAVOLI_NUOVI,
 burger:{porta:'vassoio',via:[[7.2,-5.2],[6.35,-5.5]],sedia:[6.22,-6.1,'P'],alto:.46,tavolo:[5.6,-6.1,.765],cestino:[7.4,-7.75,'-'],fuori:[[7.3,-6.4]]},
 pollo:{porta:'vassoio',via:[[11.2,5.3],[14.7,4.7],[15.95,4.32]],sedia:[16.02,3.71,'F'],alto:.47,tavolo:[16.6,3.71,.755],cestino:[14.8,-1,'+'],fuori:[[15.2,4.3],[16.1,1.1],[16.1,-1]]},
 griglia:{porta:'tagliere',via:[[5.2,-1.75],[2.5,-2.1]],sedia:[1.75,-1.66,'-'],alto:.5,tavolo:[1.75,-2.28,.752]},
 pizza:{porta:'piatto',via:[[7.4,1.6],[6.9,2.2]],sedia:[6.2,2.86,'+'],alto:.49,tavolo:[6.2,3.5,.775]}
}
/** dietro al banco: dove lavora il commesso (distanza dal banco) e quanto ci mette */
const LAVORO={...BANCHI_NUOVI,pollo:[3.25,2.6],griglia:[2.2,3.2],burger:[2.15,3.1],pizza:[2.1,3.4],bar:[2.1,2.6],gelato:[2.2,2.4],market:[.95,.7],snack:[1.9,1],hospital:[1.2,.8],cage:[1.2,.8]}
/** quello che si vede sul banco e in mano al commesso */
export const portata=(tipo,nome)=>TAVOLI[tipo]?.scelta?.(nome)||TAVOLI[tipo]?.porta||(tipo==='gelato'?'cono':{caffe:'tazza',bibita:'lattina',boccale:'boccale',forchetta:'tagliere',panino:'panino'}[boccone(nome)]||'snack')
/** si porta con due mani e si mangia seduti */
export const GRANDE=/vassoio|piatto|tagliere|pizzone|padella/
/** Inizia il servizio: posto = lato del cliente. durata totale in t */
export function servi(p,shop,tipo,nome,w){
 // il banco può essere parallelo alla vetrina o messo di fianco (room.banco): posto(profondità dietro il banco, lato)
 const B=p.room.banco,[d,c,l]=B?[B.w,B.d,B.l]:p.room.counter,[fondo,lavoro]=LAVORO[tipo]||[1.6,1.2],lato=Math.max(c-l/2+.45,Math.min(c+l/2-.45,w)),posa=1.55+lavoro+1.35,K=B?.verso||'P',posto=(q,n=lato)=>B?[n,d+q]:[d+q,n],casa=p.room.cassiere
 return {shop,p,tipo,cosa:portata(tipo,nome),t:0,verso:K,contro:GIRO[K],posto,casa:casa?[casa[0],casa[1]]:posto(1,c),retro:posto(fondo,lato+(tipo==='pizza'?.4:0)),banco:posto(.92),appoggio:posto(-.12),lavoro,pronto:posa+.45,fine:posa+2,preso:false}
}
/** Commesso al tempo S.t: {x,z,a,v,gesto,mano} in città */
export function commesso(S){
 const p=S.p,T=S.t,P=S.verso,F=S.contro,vai=(a,b,k,vista)=>{const u=sm(k),q=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u],[x,z]=at(p,...q),[ax,az]=at(p,...a),[bx,bz]=at(p,...b);return {x,z,a:Math.hypot(bx-ax,bz-az)>.15&&k<.93?verso(ax,az,bx,bz):heading(p,vista),v:k>0&&k<1?1.5*Math.min(1,Math.hypot(bx-ax,bz-az)):0,gesto:null}}
 const due=GRANDE.test(S.cosa),fermo=(q,vista)=>{const [x,z]=at(p,...q);return {x,z,a:heading(p,vista),v:0,gesto:null}}
 if(T<.55)return {...fermo(S.casa,P),gesto:{tipo:'tocca',t:T,dur:.55}}
 if(T<1.55)return vai(S.casa,S.retro,(T-.55)/1,F)
 const l=T-1.55;if(l<S.lavoro)return {...fermo(S.retro,F),gesto:{tipo:'prepara',t:l%1.25,dur:1.25}}
 const r=l-S.lavoro;if(r<1.3)return {...vai(S.retro,S.banco,r/1.3,P),gesto:due?{tipo:S.cosa,t:1,dur:9}:{tipo:'porta',cosa:S.cosa,t:.5,dur:9}}
 const m=r-1.3;if(m<.6)return {...fermo(S.banco,P),gesto:due?{tipo:'posa',cosa:S.cosa,t:m,dur:.6,meta:[0,1.17,-.62]}:{tipo:'posa1',cosa:S.cosa,t:m,dur:.6,meta:[0,1.2,-.62]}}
 return vai(S.banco,S.casa,Math.min(1,(m-.6)/.9),P)
}
/** oggetto sul banco: visibile da quando è posato a quando lo prendi */
export const sulBanco=S=>S.t>=S.pronto&&!S.preso
/**
 * I passi del cliente dopo aver pagato. s = simulazione, w = lato a cui sta, suono(nome), dopoMorso(resto 0..1).
 * act.servizio e act.tavola li legge la grafica.
 */
export function pranzo(s,p,shop,tipo,nome,w,suono){
 const B=p.room.banco,d0=(s.x-p.sx)*p.dir-(p.room.face||17.3),S=servi(p,shop,tipo,nome,B?B.giro&&w<B.giro[2]?Math.max(d0,B.giro[4]):d0:w),T=TAVOLI[tipo],F=heading(p,S.contro),qui=at(p,...S.posto(B?-1.15:-1)),g=boccone(nome),passi=[],dorme=t=>({dur:t})
 // dal totem si gira intorno alla parete
 if(B?.giro&&w<B.giro[2])for(const q of B.giro[3])passi.push({cammina:at(p,...q),v:1.5})
 passi.push({cammina:qui,v:1.2,a:F,inizio(){s.act.servizio=S}},{dur:S.pronto,a:F,durante(){},inizio(){s.act.verso=F}})
 const beve=/caffe|bibita|boccale/.test(g),mangia=(tipo,cosa)=>({tipo,cosa,dur:/caffe|bibita|boccale/.test(tipo)?4.4:4.8,inizio(){if(!/caffe|bibita|boccale/.test(tipo))suono('eat')}})
 const V=portata(tipo,nome)
 if(!T||!GRANDE.test(V)||beve&&V!=='vassoio'){
  const cono=tipo==='gelato'&&!beve
  passi.push({tipo:'prende',dur:.9,meta:[.05,1.2,-.72],durante(dt,a){if(a.t>.45)S.preso=true}},cono?{tipo:'cono',dur:6.4,inizio(){suono('eat')}}:mangia(g));return passi
 }
 const sedia=at(p,T.sedia[0],T.sedia[1]),tav=at(p,T.tavolo[0],T.tavolo[1]),a=heading(p,T.sedia[2]),via=T.via.map(q=>at(p,...q)),ultima=via[via.length-1],davanti=[0,T.tavolo[2]+.02,-Math.hypot(tav[0]-sedia[0],tav[1]-sedia[1])]
 passi.push({tipo:'solleva',cosa:V,dur:.8,meta:[0,1.17,-.74],durante(dt,q){if(q.t>.12)S.preso=true}})
 for(const q of via)passi.push({tipo:V,cammina:q,v:1.25})
 // si siede e posa il vassoio
 passi.push({tipo:V,dur:.35,a:verso(...ultima,...tav)},
  {tipo:'posa',cosa:V,dur:.7,a:verso(...ultima,...tav),meta:[0,T.tavolo[2]+.03,-Math.min(.62,Math.hypot(tav[0]-ultima[0],tav[1]-ultima[1]))],fai(){s.act.tavola={x:tav[0],z:tav[1],y:T.tavolo[2],a,tipo:V,nome,resto:1}}},
  {siede:1,alto:T.alto,dur:1.15,sposta:sedia,a},dorme(.25))
 const via1=()=>{if(s.act?.tavola)s.act.tavola.resto-=.34}
 if(V==='vassoio')passi.push({...mangia('panino'),fai:via1},{tipo:'patatina',dur:2.6,inizio(){suono('eat')}},{tipo:'bicchiere',dur:3.4},{...mangia('panino'),fai:via1},{tipo:'patatina',dur:2.6,inizio(){suono('eat')},fai:via1})
 else if(V==='tagliere')passi.push({...mangia('forchetta'),fai:via1},{tipo:'patatina',dur:2.6,inizio(){suono('eat')}},{tipo:'boccale',dur:4.2},{...mangia('forchetta'),fai:via1},{tipo:'patatina',dur:2.6,inizio(){suono('eat')},fai:via1},{tipo:'boccale',dur:3.6})
 else if(V==='padella')passi.push({...mangia('forchetta'),fai:via1},{...mangia('forchetta'),fai:via1},{tipo:'boccale',dur:4.2},{...mangia('forchetta'),fai:via1})
 else if(V==='pizzone')passi.push({...mangia('trancio'),fai:via1},{tipo:'boccale',dur:4.2},{...mangia('trancio'),fai:via1},{...mangia('trancio'),fai:via1})
 else passi.push({...mangia('trancio'),fai:via1},{...mangia('trancio'),fai:via1},{...mangia('trancio'),fai:via1})
 // si alza; al fast food sparecchia
 passi.push({siede:0,alto:T.alto,dur:1,sposta:ultima,a})
 if(T.cestino){
  const c=at(p,T.cestino[0],T.cestino[1]),h=heading(p,T.cestino[2])
  passi.push({tipo:'solleva',cosa:V,vuoto:1,dur:.7,a:verso(...ultima,...tav),meta:[0,T.tavolo[2]+.03,-.6],durante(dt,q){if(q.t>.12)q.tavola=null}},...T.fuori.map(q=>({tipo:V,vuoto:1,cammina:at(p,...q),v:1.3})),{tipo:V,vuoto:1,cammina:c,v:1.3},{tipo:V,vuoto:1,dur:.4,a:h},{tipo:'posa',cosa:V,vuoto:1,dur:.6,a:h,meta:[0,1.12,-.6],fai(){suono('click')}},dorme(.3))
 }
 return passi
}
