// Facciate dei negozi in cui si entra: lesene, fascia con scritta in rilievo, tenda, luci e insegna a bandiera. Un disegno diverso per ogni attività.
import * as T from 'three'
import {cityGlow,skyUniforms} from './light.js'
import {insegna as tremolio} from './movimenti/insegna.js'
import {places} from './town.js'
import {FACE} from './rooms.js'
import {yard,rb,bx,cy,pl,std,tex,lettering} from './cantiere.js'
import {materiali,righe,mantovana} from './fronti.js'

/** ronzio del trasformatore al neon più vicino: main.js ci mette il suono */
export const neon={suono:null}
const H=Math.PI/2,SERIF='Georgia, serif',SANS='"Arial Narrow", Arial, sans-serif'
/** fascia, scritta, muro ('pietra'|'marmo'|'noce'|'ferro'), finiture, tenda, insegna a bandiera, neon, carattere */
const STILI={
 hospital:{f:0xf2f5f5,s:0x1c6fa8,m:'marmo',r:'cromo',b:['PRONTO','SOCCORSO'],bc:'#c3261f',k:SANS},
 market:{f:0x1f6b3a,s:0xffffff,m:'marmo',r:'cromo',t:0x2c8a4b,b:['24 h'],bc:'#1f6b3a',k:SANS},
 fashion:{f:0x1d1b1e,s:0xe9c98d,m:'marmo',r:'ottone',t:0x2a2228,b:['MODA'],bc:'#1d1b1e',k:SERIF},
 pizza:{f:0x7c1f1a,s:0xf6e3bd,m:'noce',r:'ottone',t:0xa62b22,b:['PIZZA'],bc:'#7c1f1a',k:SERIF,lampade:1},
 casino:{f:0x3a0d16,s:0xffd98a,m:'marmo',r:'ottone',b:['CASINÒ'],bc:'#5a0f1c',k:SERIF,neon:0xffc04a},
 police:{f:0x17355e,s:0xf4f7fa,m:'pietra',r:'cromo',b:['POLIZIA'],bc:'#17355e',k:SANS},
 gym:{f:0x17181a,s:0xf4f1ec,m:'ferro',r:'cromo',b:['GYM'],bc:'#b3261a',k:SANS,neon:0xff4030},
 showroom:{f:0x121417,s:0xf2f4f6,m:'ferro',r:'cromo',b:['AUTO'],bc:'#121417',k:SANS,neon:0xcfe8ff},
 'Bar Corallo':{f:0x1f4a4c,s:0xf5dfb4,m:'noce',r:'ottone',t:0xb4483a,b:['BAR'],bc:'#b4483a',k:SERIF,lampade:1},
 'Garage 73':{f:0x2a2d30,s:0xffb03a,m:'ferro',r:'cromo',b:['73'],bc:'#c97a10',k:SANS,lampade:1},
 'Club Aurora':{f:0x120d1c,s:0xffffff,m:'ferro',r:'cromo',b:['CLUB'],bc:'#7a1c66',k:SANS,neon:0xff4fc8},
 gear:{f:0x33402a,s:0xf0e4c4,m:'noce',r:'ottone',b:['ARMI'],bc:'#33402a',k:SERIF,lampade:1},
 burger:{f:0xb3281e,s:0xfff1cf,m:'marmo',r:'cromo',t:0xd2442f,b:['BURGER'],bc:'#b3281e',k:SANS},
 gelato:{f:0x2f86a8,s:0xffffff,m:'marmo',r:'cromo',t:0x57b2cf,b:['GELATO'],bc:'#e2708a',k:SERIF},
 snack:{f:0x1f4f9a,s:0xffffff,m:'pietra',r:'cromo',t:0x2f62ad,b:['T'],bc:'#123a86',k:SANS},
 loft:{f:0x23312c,s:0xe4c88c,m:'marmo',r:'ottone',b:['ATTICI'],bc:'#23312c',k:SERIF},
 watches:{f:0x2a1c12,s:0xf0d49a,m:'marmo',r:'ottone',b:['OROLOGI'],bc:'#2a1c12',k:SERIF},
 bank:{f:0x1c2b3a,s:0xe8c98a,m:'marmo',r:'ottone',k:SERIF}
}
const cerchio=(x,y,r,n=14)=>Array.from({length:n+1},(_,i)=>[x+r*Math.sin(i/n*2*Math.PI),y+r*Math.cos(i/n*2*Math.PI)]),stella=(r,q)=>Array.from({length:11},(_,i)=>{const a=i*Math.PI/5,l=i%2?q:r;return [l*Math.sin(a),l*Math.cos(a)]})
/** insegne di tubi: colore e linee [x,y] in metri dal centro del pannello */
const NEON={
 'Club Aurora':[[0xff3fa8,[[-.32,.4],[.32,.4],[0,-.02],[-.32,.4]],[[0,-.02],[0,-.4]],[[-.18,-.42],[.18,-.42]]],[0x35d6ff,[[-.22,.27],[-.12,.3],[-.02,.26],[.1,.3],[.22,.27]],[[.04,.12],[.28,.5]]],[0x7dff5a,cerchio(.03,.17,.055)]],
 'Casinò Stella':[[0xffb52e,stella(.42,.17)],[0xff3b2a,stella(.27,.11)]],
 'Palestra Ferro':[[0xff4030,[[-.2,0],[.2,0]],[[-.21,-.24],[-.21,.24],[-.28,.24],[-.28,-.24],[-.21,-.24]],[[.21,-.24],[.21,.24],[.28,.24],[.28,-.24],[.21,-.24]]],[0xf4f1ec,[[-.36,-.13],[-.36,.13]],[[.36,-.13],[.36,.13]]]]
}
/** Costruisce le facciate; restituisce la funzione che accende le luci di sera */
export function insegne(group){
 const B=yard(),M=materiali(),luci=[],tubi=[],vetro=(c,p,guasta=0)=>{const m=std(0xffffff,.3,0,{color:c,emissive:c});tubi.push([m,tubi.length*2.7,guasta,p.sx+p.dir*FACE,p.z]);return m},acceso=(c,a,b)=>{const m=std(0xffffff,.4,0,{color:c,emissive:c});luci.push([m,a,b]);return m},bulbo=acceso(0xffdca6,.3,2.4)
 places.forEach((p,z)=>{
  const R=p.room;if(!R||R.hall||R.facade==='cafe')return
  const S=STILI[p.name]||STILI[R.type]||STILI.loft,ry=-p.dir*H,x0=p.sx+p.dir*(FACE+.06),Y=.265,muro=M[S.m],rif=M[S.r],P=(m,g,X,y,F=0,r=0,rx=0,rz=0)=>B.put(z,m,g,x0-p.dir*F,Y+y,p.z+p.dir*X,ry+r,rx,rz)
  const fascia=std(S.f,.36,.16),W=18.7
  // lesene ai lati con base e capitello
  for(const s of [-1,1]){P(muro,bx(.52,3.5,.36),s*9.08,1.75,.05);P(M.basamento,bx(.6,.34,.46),s*9.08,.17,.06);P(rif,bx(.58,.05,.44),s*9.08,.37,.06);P(muro,bx(.6,.13,.46),s*9.08,3.4,.06)
   P(M.ferro,bx(.13,.34,.1),s*9.08,2.35,.27);P(bulbo,bx(.09,.26,.03),s*9.08,2.35,.33)}
  // fascia, cornici e filetti
  P(fascia,bx(W,.86,.32),0,3.92,.1);P(muro,bx(W+.12,.11,.5),0,4.39,.14);P(rif,bx(W+.04,.05,.44),0,3.47,.12);for(const y of [3.6,4.24])P(rif,bx(W-.5,.016,.012),0,y,.265);for(const s of [-1,1])P(rif,bx(.016,.65,.012),s*(W/2-.25),3.92,.265)
  // scritta in rilievo, accesa di sera
  const nome=(p.sign||p.name).replace(/^T\s+/,'').toUpperCase(),t=lettering([nome],2048,150,'bold '+(S.k===SERIF?104:110)+'px '+S.k,S.k===SERIF?7:5,S.k===SERIF?1:2),faccia=std(S.s,.4,.05,{map:t,alphaTest:.4,emissive:S.s,emissiveMap:t}),costa=std(S.r==='ottone'?0x8a6630:0x6d7478,.4,.7,{map:t,alphaTest:.4});luci.push([faccia,.06,.95])
  B.relief(z,faccia,costa,11.4,.835,x0-p.dir*.27,Y+3.915,p.z,ry,.07,5)
  if(S.neon){const n=vetro(S.neon,p);P(n,bx(W-.3,.035,.03),0,3.425,.3);P(n,bx(W-.3,.03,.03),0,4.31,.29)}
  // insegna di tubi di vetro a bandiera, due facce; quella vecchia del Club Aurora ogni tanto si spegne
  if(NEON[p.name]){P(M.ferro,rb(.1,1.12,.92,.03),8.3,2.72,.9);for(const y of [3.16,2.28])P(rif,cy(.016,.016,1.2,8),8.3,y,.72,0,H);NEON[p.name].forEach(([c,...linee])=>{const n=vetro(c,p,p.name==='Club Aurora'?1:0);for(const l of linee)for(const s of [-1,1]){const g=new T.TubeGeometry(new T.CatmullRomCurve3(l.map(([x,y])=>new T.Vector3(x,y,0)),false,'catmullrom',0),l.length*7,.0115,8);P(n,g,8.3+s*.085,2.72,.9,s*H)}})}
  if(S.lampade)for(const X of [-7,-3.6,0,3.6,7]){P(rif,cy(.014,.014,.62,8),X,4.3,.5,0,H-.35);P(M.ferro,cy(.05,.13,.14,14),X,4.16,.82,0,.5);P(bulbo,cy(.045,.045,.03,10),X,4.105,.8,0,.5)}
  if(S.t){ // tenda in due campate con i bracci, aperta sopra la porta
   for(const s of [-1,1]){const w=7.1,X=s*5.25,n=17,dz=1.15,dy=.42,l=Math.hypot(dz,dy);P(righe(S.t,n),pl(w,l),X,3.17,.3+dz/2,0,-Math.atan2(dz,dy));P(mantovana(S.t,n),pl(w,.2),X,2.86,.305+dz);P(M.cromo,cy(.028,.028,w,10),X,2.96,.3+dz,0,0,H);P(rif,bx(w+.06,.1,.14),X,3.38,.32)
    for(const e of [-1,1]){P(M.ferro,cy(.014,.014,1.2,6),X+e*(w/2-.08),2.93,.84,0,H+.12)}}
  }
  if(S.b){ // insegna a bandiera a due facce
   const i=tex(256,256,c=>{c.fillStyle=S.bc;c.fillRect(0,0,256,256);c.strokeStyle='#ffffffd0';c.lineWidth=6;c.strokeRect(12,12,232,232);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';const n=S.b.length,q=Math.max(...S.b.map(s=>s.length));const px=Math.min(q<2?190:150,330/q);S.b.forEach((s,k)=>{c.font='bold '+px+'px '+S.k;c.fillText(s,128,134+(k-(n-1)/2)*px*1.15,214)})}),m=std(0xffffff,.35,.05,{map:i,emissive:0xffffff,emissiveMap:i});luci.push([m,.05,.8])
   P(M.ferro,rb(.14,.86,.86,.04),-8.3,2.86,.86);P(m,pl(.78,.78),-8.224,2.86,.86,H);P(m,pl(.78,.78),-8.376,2.86,.86,-H);for(const y of [3.36,2.36])P(rif,cy(.016,.016,1.2,8),-8.3,y,.72,0,H)
  }
 })
 for(const [,o] of B.close()){o.material.emissiveMap&&(o.castShadow=false);group.add(o)}
 let prima=0
 return cam=>{const n=Math.min(1,cityGlow.value),t=skyUniforms.time.value,c=cam?.position;for(const [m,a,b] of luci)m.emissiveIntensity=a+(b-a)*n
  // i tubi al neon tremano appena; il ronzio si sente solo da vicino
  let r=0;for(const [m,s,g,x,z] of tubi){const q=tremolio(t+s,g);m.emissiveIntensity=(.5+2.1*n)*(n>.05?q.luce:1);if(c&&n>.3)r=Math.max(r,q.ronzio*n*(1-Math.hypot(c.x-x,c.y-3,c.z-z)/12))}
  if(r!==prima)neon.suono?.(prima=r)}
}
