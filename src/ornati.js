import * as T from 'three'
import {rb,bx,cy,pl,tex,std} from './cantiere.js'

const pi=Math.PI,tau=2*pi,S=Math.sin,C=Math.cos
export const LUCI=['luce','luceVetro','luceQuadrante']
export function materiali(){
 const m={
  pietra:std(0xdbc9aa,.83,0),marmo:std(0xf3eee2,.56,.03),
  bronzo:std(0x806039,.38,.77),ferro:std(0x222728,.43,.78),
  oro:std(0xd7a64b,.29,.84),ardesia:std(0x344452,.73,.11),
  zinco:std(0x819296,.43,.61),
  vetro:std(0xb9e2e5,.15,.13,{transparent:true,opacity:.43,side:T.DoubleSide,depthWrite:false}),
  luce:std(0xffedc4,.28,.05,{emissive:0xffbd66,emissiveIntensity:1.55}),
  luceVetro:std(0xfff1d7,.22,.07,{emissive:0xffd69a,emissiveIntensity:1.2}),
  rosso:std(0x8e1826,.86,0),verde:std(0x345b36,.85,0),
  rosa:std(0xd95468,.72,0),bianco:std(0xfff9ec,.76,0)
 }
 const dial=tex(512,512,c=>{
  c.fillStyle='#fff4d6';c.fillRect(0,0,512,512)
  c.translate(256,256);c.fillStyle=c.strokeStyle='#302b26'
  for(let r of [247,235,166]){
   c.lineWidth=r===235?3:2;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
  }
  for(let i=0;i<60;i++){
   c.save();c.rotate(i*tau/60)
   c.fillRect(i%5?-1:-3,-233,i%5?2:6,i%5?9:15);c.restore()
  }
  c.font='bold 39px Georgia,serif';c.textAlign='center';c.textBaseline='middle'
  ;['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].forEach((v,i)=>{
   c.fillText(v,193*S(i*pi/6),-193*C(i*pi/6),76)
  })
  c.font='italic 19px Georgia';c.fillText('TEMPO',0,-73)
  c.beginPath();c.arc(0,0,14,0,tau);c.fill()
 })
 m.luceQuadrante=std(0xffffff,.48,.04,{map:dial,emissive:0xffda9b,emissiveMap:dial,emissiveIntensity:.65})
 m.bandiere=[0,1,2].map(n=>std(0xffffff,.8,0,{side:T.DoubleSide,map:tex(384,256,c=>{
  c.fillStyle=['#ffffff','#163a87','#811c2b'][n];c.fillRect(0,0,384,256)
  if(!n){
   c.fillStyle='#009246';c.fillRect(0,0,128,256)
   c.fillStyle='#ce2b37';c.fillRect(256,0,128,256)
  }else if(n===1){
   c.fillStyle='#ffce25'
   for(let i=0;i<12;i++){
    c.beginPath()
    for(let j=0;j<10;j++){
     let a=j*pi/5,r=j%2?5:13
     c.lineTo(192+82*S(i*pi/6)+r*S(a),128-82*C(i*pi/6)-r*C(a))
    }
    c.closePath();c.fill()
   }
  }else{
   c.fillStyle='#efc363';c.fillRect(151,79,82,117);c.fillRect(140,67,104,22)
   for(let j=0;j<4;j++)c.fillRect(140+j*29,49,17,20)
   c.fillRect(139,191,106,13);c.fillStyle='#811c2b'
   c.fillRect(179,161,26,35);c.beginPath();c.arc(192,161,13,0,tau);c.fill()
   for(let x of [165,207])c.fillRect(x,104,12,25)
  }
 })}))
 return m
}

// Profili di tornitura, ferri curvati e sagome frontali.
function lat(p,n=24){
 return new T.LatheGeometry(p.map(([r,y])=>new T.Vector2(r,y)),n)
}
function torn(P,m,p,x=0,y=0,z=0,n=24){P(m,lat(p,n),x,y,z)}
function sfera(P,m,x,y,z,a,b=a,d=a,n=12){
 P(m,new T.SphereGeometry(1,n,Math.max(4,n/2|0)).scale(a,b,d),x,y,z)
}
function asta(P,m,a,b,r,n=8){
 let A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A)
 let g=cy(r,r,v.length(),n)
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
 A.lerp(B,.5);P(m,g,A.x,A.y,A.z)
}
function tubo(P,m,p,r,n=12,k=5){
 let q=new T.CatmullRomCurve3(p.map(v=>new T.Vector3(...v)))
 P(m,new T.TubeGeometry(q,n,r,k,false),0,0,0)
}
function sag(p,d,b=0){
 let q=new T.Shape()
 p.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.closePath()
 return new T.ExtrudeGeometry(q,{depth:d,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:8})
}
function fascia(P,m,x,y,z,w,h,d,r=.008){
 P(m,r?rb(w,h,d,Math.min(r,h*.24,d*.24,w*.24)):bx(w,h,d),x,y,z)
}
function arco(P,m,x,y,z,r,a,d,n=20){
 let p=[]
 for(let i=0;i<=n;i++)p.push([(r+a)*C(i*pi/n),(r+a)*S(i*pi/n)])
 for(let i=n;i>=0;i--)p.push([r*C(i*pi/n),r*S(i*pi/n)])
 P(m,sag(p,d),x,y,z)
}
function anello(P,m,x,y,z,r,t,n=32){
 P(m,new T.TorusGeometry(r,t,6,n),x,y,z)
}
function spirale(P,m,x,y,z,r,verso=1,t=.018){
 let p=[]
 for(let i=0;i<=20;i++){
  let a=i*.49,l=r*(1-.043*i)
  p.push([x+verso*l*S(a),y+l*C(a),z])
 }
 tubo(P,m,p,t,22,5)
}
function locale(P,x,y,z,a=0){
 return (m,g,u,v,w,ry=0,rx=0,rz=0)=>P(m,g,x+u*C(a)+w*S(a),y+v,z+w*C(a)-u*S(a),ry+a,rx,rz)
}

// Foglia con nervatura e apice ripiegato.
function foglia(P,m,r,y,a,k){
 let q=[[0,0],[.22,.16],[.14,.28],[.29,.43],[.16,.5],[.23,.66],[0,1],[-.23,.66],[-.16,.5],[-.29,.43],[-.14,.28],[-.22,.16]]
 let g=sag(q,.055),v=g.attributes.position
 for(let i=0;i<v.count;i++){
  let x=v.getX(i),u=v.getY(i),z=v.getZ(i)
  v.setXYZ(i,x*r*k,(u-.21*Math.pow(u,6))*r*k,(z+.13*u+.34*u**4-.28*Math.abs(x))*r*k)
 }
 g.computeVertexNormals()
 P(m,g,.89*r*S(a),y,.89*r*C(a),a)
}
function capitello(P,M,r,y,o){
 let m=M.marmo,Q=locale(P,0,y,0)
 if(o==='corinzio'){
  torn(Q,m,[[.87*r,0],[.9*r,.2*r],[1.02*r,1.08*r],[1.3*r,1.43*r],[1.3*r,1.55*r]],0,0,0,20)
  for(let j=0;j<2;j++)for(let i=0;i<8;i++)foglia(Q,m,r,j*.47*r,(i+j*.5)*pi/4,j?1.13:.96)
  for(let i=0;i<4;i++){
   let R=locale(Q,0,0,0,i*pi/2)
   for(let s of [-1,1])spirale(R,m,s*1.03*r,1.32*r,1.04*r,.28*r,s,.072*r)
  }
 }else if(o==='ionico'){
  torn(Q,m,[[.86*r,0],[.96*r,.12*r],[.96*r,.25*r],[1.16*r,.4*r],[1.19*r,.69*r]],0,0,0,24)
  for(let s of [-1,1]){
   P(m,cy(.43*r,.43*r,2.1*r,20),s*1.08*r,y+.55*r,0,0,pi/2)
   for(let f of [-1,1])spirale(Q,m,s*1.08*r,.55*r,f*1.08*r,.39*r,s,.065*r)
  }
  fascia(Q,m,0,.91*r,0,2.85*r,.15*r,2.2*r)
 }else{
  torn(Q,m,[[.85*r,0],[.98*r,.07*r],[.98*r,.16*r],[.9*r,.2*r],[.92*r,.36*r],[1.12*r,.49*r],[1.2*r,.65*r]],0,0,0,24)
 }
 let h=o==='corinzio'?1.55:o==='ionico'?.98:.65
 fascia(Q,m,0,(h+.1)*r,0,(o==='toscano'?2.54:3.05)*r,.2*r,(o==='toscano'?2.54:2.75)*r,.025*r)
}
export function colonna(P,M,h=5,r=.32,ordine='corinzio'){
 let m=M.marmo,b=.85*r,t=h-r*(ordine==='corinzio'?1.75:ordine==='ionico'?1.18:.85)
 fascia(P,m,0,.13*r,0,2.55*r,.26*r,2.55*r,.025*r)
 torn(P,m,[[1.22*r,.26*r],[1.25*r,.35*r],[1.22*r,.44*r],[1.05*r,.5*r],[1.01*r,.62*r],[1.13*r,.7*r],[1.12*r,.79*r],[r,b]])
 let s=new T.Shape(),n=ordine==='toscano'?32:80
 for(let i=0;i<n;i++){
  let a=i*tau/n,l=r*(n===32?1:[1,.952,.93,.952][i%4])
  if(i)s.lineTo(l*S(a),l*C(a));else s.moveTo(l*S(a),l*C(a))
 }
 s.closePath()
 let g=new T.ExtrudeGeometry(s,{depth:t-b,steps:3,bevelEnabled:false}).rotateX(-pi/2),v=g.attributes.position
 for(let i=0;i<v.count;i++){
  let u=v.getY(i)/(t-b),f=1-.14*u+.035*S(pi*u)
  v.setX(i,v.getX(i)*f);v.setZ(i,v.getZ(i)*f)
 }
 g.computeVertexNormals();P(M.pietra,g,0,b,0)
 P(m,cy(.93*r,.93*r,.1*r,24),0,t-.05*r,0)
 capitello(P,M,r,t,ordine)
}
export function lesena(P,M,h=5,w=.6,ordine='corinzio'){
 let m=M.marmo,r=w/2,t=h-(ordine==='corinzio'?.86:.55)*w
 fascia(P,M.pietra,0,h/2,.095*w,w,h,.19*w)
 for(let [y,a,b,d] of [[.09,1.35,.18,.37],[.23,1.22,.1,.31],[.34,1.13,.12,.27]])
  fascia(P,m,0,y*w,d*w/2,a*w,b*w,d*w)
 for(let i=-3;i<=3;i++)fascia(P,m,i*w*.135,(t+.39*w)/2,.195*w,.045*w,t-.39*w,.035*w,.006)
 fascia(P,m,0,(t+h)/2,.14*w,1.12*w,h-t,.28*w)
 if(ordine==='corinzio')for(let j=0;j<2;j++)for(let i=-1;i<=1;i++)
  foglia(locale(P,i*.31*w,t+j*.24*w,-.16*w),m,r,0,0,.8)
 if(ordine!=='toscano')for(let s of [-1,1])spirale(P,m,s*.49*w,h-.26*w,.32*w,.15*w,s,.026*w)
 for(let [y,a,b] of [[t,1.15,.09],[h-.13*w,1.29,.1],[h-.045*w,1.47,.09]])
  fascia(P,m,0,y,.19*w,a*w,b*w,.38*w)
}
export function stemma(P,M){
 let q=[[-.28,.32],[0,.39],[.28,.32],[.26,-.04],[.18,-.22],[0,-.36],[-.18,-.22],[-.26,-.04]]
 P(M.marmo,sag(q,.075,.014),0,.4,0)
 P(M.bronzo,sag(q,.03).scale(.82,.82,1),0,.4,.083)
 fascia(P,M.oro,0,.43,.126,.055,.49,.024)
 fascia(P,M.oro,0,.49,.127,.37,.056,.025)
 for(let s of [-1,1]){
  spirale(P,M.pietra,s*.36,.54,.055,.125,s,.027)
  tubo(P,M.pietra,[[s*.34,.57,.04],[s*.4,.31,.05],[s*.23,.13,.06],[0,.04,.05]],.035,9)
 }
 P(M.oro,sag([[-.21,0],[-.25,.14],[-.1,.06],[0,.18],[.1,.06],[.25,.14],[.21,0]],.06),0,.8,.025)
}
export function timpano(P,M,w=3,h=.85){
 let m=M.marmo,a=Math.atan2(h,w/2),l=Math.hypot(w/2,h)
 P(M.pietra,sag([[-w/2,0],[w/2,0],[0,h]],.14),0,0,0)
 fascia(P,m,0,.035,.15,w+.15,.1,.32)
 fascia(P,m,0,.12,.14,w,.065,.27)
 for(let s of [-1,1]){
  for(let [o,d,b] of [[0,.28,.09],[.077,.34,.06],[-.075,.22,.045]])
   P(m,bx(l+.09,b,d),s*w/4,h/2+o,d/2,0,0,-s*a)
  let n=Math.max(2,Math.floor(l/.145))
  for(let i=1;i<n;i++){
   let u=i/n
   P(m,bx(.067,.07,.09),s*u*w/2,h*(1-u)-.13,.19,0,0,-s*a)
  }
 }
 let k=Math.min(h*.61,w*.21)
 stemma((m,g,x,y,z,...a)=>P(m,g.clone().scale(k,k,k),x*k,.15+y*k,.15+z*k,...a),M)
}
export function cornicione(P,M,L=1){
 let p=[[0,0],[.12,0],[.12,.06],[.17,.085],[.17,.15],[.24,.17],[.24,.31],[.35,.36],[.35,.41],[.39,.45],[.43,.47],[.43,.54],[0,.54]]
 let g=sag(p,L).rotateY(-pi/2)
 P(M.pietra,g,L/2,0,0)
 for(let [y,d,h] of [[.07,.15,.035],[.19,.25,.04],[.39,.38,.04],[.54,.46,.045]])
  fascia(P,M.marmo,0,y,d/2,L,h,d,.005)
 let n=Math.max(1,Math.round(L/.115))
 for(let i=0;i<n;i++)P(M.marmo,bx(.065,.07,.075),(i+.5)*L/n-L/2,.13,.194)
 n=Math.max(1,Math.round(L/.37))
 for(let i=0;i<n;i++){
  let x=(i+.5)*L/n-L/2
  P(M.marmo,sag([[0,0],[.06,0],[.088,.057],[.16,.09],[.16,.14],[0,.14]],.115).rotateY(-pi/2),x+.0575,.215,.21)
 }
}
export function balaustra(P,M,L=3){
 for(let [y,h,d] of [[.07,.14,.33],[.17,.06,.29],[.86,.08,.28],[.95,.1,.36]])
  fascia(P,M.marmo,0,y,0,L,h,d)
 for(let s of [-1,1]){
  let x=s*(L/2-.16)
  fascia(P,M.pietra,x,.51,0,.28,.7,.28)
  for(let y of [.22,.8])fascia(P,M.marmo,x,y,0,.33,.09,.33)
 }
 let n=Math.min(17,Math.max(1,Math.round((L-.64)/.235)))
 let g=lat([[.088,0],[.088,.05],[.06,.08],[.045,.16],[.064,.23],[.086,.29],[.083,.34],[.045,.43],[.036,.49],[.054,.53],[.08,.56],[.08,.62]],14)
 for(let i=0;i<n;i++)P(M.marmo,g,(i+.5)*(L-.64)/n-(L-.64)/2,.2,0)
}
function mensola(P,M,x,y,d,h,w){
 let p=[[0,0],[d,0],[d,-.14*h],[.82*d,-.22*h],[.58*d,-.31*h],[.32*d,-.57*h],[.2*d,-.94*h],[0,-h]]
 P(M.pietra,sag(p,w,.006).rotateY(-pi/2),x+w/2,y,0)
 fascia(P,M.marmo,x,y-.05*h,d/2,w*1.17,h*.1,d)
}
export function finestrone(P,M,w=1.5,h=2.8,tipo='piatto'){
 let m=M.marmo,a=tipo==='arco',t=a?h-w/2:h
 for(let s of [-1,1]){
  let x=s*(w/2+.095)
  fascia(P,M.pietra,x,t/2,.075,.19,t,.15)
  fascia(P,m,s*(w/2+.025),t/2,.145,.05,t,.055)
  fascia(P,m,s*(w/2+.17),t/2,.15,.047,t,.065)
  fascia(P,m,x,t-.06,.1,.25,.12,.2)
  mensola(P,M,s*w*.39,-.13,.28,.32,.15)
 }
 fascia(P,m,0,-.065,.16,w+.55,.13,.34)
 fascia(P,M.pietra,0,-.17,.1,w+.36,.08,.2)
 if(a){
  arco(P,M.pietra,0,t,0,w/2,.19,.15,28)
  arco(P,m,0,t,.14,w/2,.045,.055)
  arco(P,m,0,t,.14,w/2+.155,.055,.06)
  P(m,sag([[-.07,0],[.07,0],[.12,.27],[-.12,.27]],.22,.005),0,h,.01)
 }else{
  fascia(P,M.pietra,0,h+.1,.085,w+.38,.2,.17)
  fascia(P,m,0,h+.025,.14,w+.1,.05,.08)
  fascia(P,m,0,h+.22,.15,w+.53,.085,.31)
  if(tipo==='timpano')timpano(locale(P,0,h+.26,0),M,w+.59,w*.32)
  else fascia(P,m,0,h+.29,.17,w+.62,.07,.35)
 }
}

// Ringhiere a riccioli, anche su pianta curva.
function ferri(P,M,L,f){
 let m=M.ferro,n=Math.min(12,Math.max(2,Math.round(L/.36))),dx=L/n
 for(let y of [.09,.19,.86,.98]){
  let p=Array.from({length:17},(_,i)=>{let x=L*(i/16-.5);return [x,y,f(x)]})
  tubo(P,m,p,y===.98?.029:.016,18,6)
 }
 for(let i=0;i<=n;i++){
  let x=i*dx-L/2,z=f(x)
  asta(P,m,[x,.04,z],[x,1,z],i===0||i===n?.032:.014,7)
  if(i===0||i===n)sfera(P,M.bronzo,x,1.025,z,.05,.066,.05,8)
  if(i===n)continue
  let u=x+dx/2
  for(let s of [-1,1]){
   let p=[]
   for(let j=0;j<=12;j++){
    let a=j*.54,r=1-j*.06,v=u+s*.39*dx*r*S(a)
    p.push([v,.52+s*(.17+.16*r*C(a)),f(v)])
   }
   tubo(P,m,p,.012,13,5)
  }
  asta(P,m,[u,.19,f(u)],[u,.86,f(u)],.011,6)
 }
}
export function parapetto(P,M,L=2){ferri(P,M,L,()=>0)}
export function balcone(P,M,L=3){
 let f=x=>.98-.3*(2*x/L)**2,p=[[-L/2,0],[L/2,0]]
 for(let i=0;i<=24;i++){let x=L*(.5-i/24);p.push([x,-f(x)-.055])}
 P(M.marmo,sag(p,.155,.012).rotateX(-pi/2),0,-.155,0)
 for(let x of [-.38*L,0,.38*L])mensola(P,M,x,-.16,f(x)*.9,.61,.2)
 ferri(P,M,L,f)
 for(let s of [-1,1]){
  let x=s*L/2
  for(let y of [.09,.86,.98])asta(P,M.ferro,[x,y,0],[x,y,.68],.022)
  for(let z of [.06,.26,.46])asta(P,M.ferro,[x,0,z],[x,.98,z],.015)
 }
}
export function cupola(P,M,r=2){
 let Q=(m,g,x,y,z,...a)=>P(m,g.clone().scale(r,r,r),x*r,y*r,z*r,...a)
 torn(Q,M.pietra,[[1,0],[1,.09],[.94,.13],[.94,.26],[1,.29],[1,.34]],0,0,0,32)
 let p=Array.from({length:13},(_,i)=>[.98*C(i*pi/26),.34+1.12*S(i*pi/26)])
 torn(Q,M.ardesia,p,0,0,0,40)
 for(let i=0;i<12;i++){
  let a=i*pi/6
  tubo(Q,M.zinco,p.map(([x,y])=>[x*S(a),y,x*C(a)]),.018,13,5)
 }
 for(let i=0;i<6;i++){
  let a=i*pi/3+pi/12,R=locale(Q,0,0,0,a)
  R(M.zinco,cy(.135,.15,.18,16),0,.68,.91,0,pi/2)
  R(M.luceVetro,new T.CircleGeometry(.107,18),0,.68,1.006)
  anello(R,M.zinco,0,.68,1.008,.12,.018,18)
  R(M.ferro,bx(.012,.205,.012),0,.68,1.016)
  R(M.ferro,bx(.205,.012,.012),0,.68,1.016)
 }
 torn(Q,M.zinco,[[.25,1.4],[.26,1.48],[.2,1.51],[.2,1.78],[.27,1.8],[.24,1.85],[.16,1.94],[.06,2.02],[0,2.05]],0,0,0,24)
 Q(M.luceVetro,cy(.205,.205,.25,20),0,1.65,0)
 for(let i=0;i<8;i++)Q(M.bronzo,cy(.017,.017,.32,7),.21*S(i*pi/4),1.65,.21*C(i*pi/4))
 Q(M.oro,cy(.009,.025,.27,12),0,2.1,0)
 sfera(Q,M.oro,0,2.08,0,.064)
}
export function orologio(P,M,r=.75){
 let y=r*1.16
 P(M.pietra,cy(1.16*r,1.16*r,.19*r,48),0,y,.095*r,0,pi/2)
 anello(P,M.marmo,0,y,.19*r,1.08*r,.085*r,48)
 anello(P,M.oro,0,y,.22*r,.985*r,.023*r,48)
 P(M.luceQuadrante,new T.CircleGeometry(r,64),0,y,.205*r)
 sfera(P,M.oro,0,y,.32*r,.055*r,.055*r,.035*r)
 function mano(l,w,z){
  let g=sag([[-w,-.14],[w,-.14],[w*.67,l*.72],[w*1.3,l*.78],[0,l],[-w*1.3,l*.78],[-w*.67,l*.72]],.018).scale(r,r,r)
  return {pivot:[0,y,z*r],pieces:[[M.ferro,g,0,0,0,0,0,0]]}
 }
 return {ore:mano(.57,.043,.245),minuti:mano(.88,.026,.284)}
}
export function campanile_cella(P,M,w=3){
 let Q=(m,g,x,y,z,...a)=>P(m,g.clone().scale(w,w,w),x*w,y*w,z*w,...a)
 for(let y of [.055,1.105])fascia(Q,M.marmo,0,y,0,1.1,.11,1.1)
 for(let s of [-1,1])for(let t of [-1,1]){
  fascia(Q,M.pietra,s*.4,.58,t*.4,.2,.96,.2)
  fascia(Q,M.marmo,s*.4,.735,t*.4,.24,.065,.24)
 }
 for(let i=0;i<4;i++){
  let R=locale(Q,0,0,0,i*pi/2)
  arco(R,M.marmo,0,.74,.34,.29,.105,.17,18)
 }
 Q(M.ferro,bx(.88,.065,.08),0,.91,0)
 torn(Q,M.bronzo,[[.235,.32],[.238,.35],[.19,.39],[.155,.48],[.134,.65],[.11,.7],[.056,.73],[.04,.8],[0,.8]],0,0,0,28)
 Q(M.ferro,cy(.016,.016,.25,8),0,.345,0);sfera(Q,M.bronzo,0,.24,0,.044)
 Q(M.ardesia,cy(0,.82,.92,4),0,1.62,0,pi/4)
 for(let s of [-1,1])for(let t of [-1,1])asta(Q,M.zinco,[s*.58,1.16,t*.58],[0,2.08,0],.014)
 Q(M.oro,cy(.009,.013,.29,10),0,2.17,0)
 Q(M.oro,bx(.14,.015,.015),0,2.23,0)
 sfera(Q,M.oro,0,2.08,0,.042)
}
export function urna(P,M){
 fascia(P,M.marmo,0,.045,0,.42,.09,.42)
 torn(P,M.marmo,[[.19,.09],[.19,.14],[.105,.18],[.08,.26],[.12,.31],[.21,.36],[.27,.46],[.28,.53],[.245,.63],[.21,.68],[.24,.72],[.29,.74],[.29,.79],[.235,.79],[.21,.71],[0,.69]],0,0,0,28)
 for(let s of [-1,1])tubo(P,M.pietra,[[s*.22,.66,0],[s*.36,.7,0],[s*.36,.56,0],[s*.26,.48,0]],.026,12,6)
}
export function vaso_fiori(P,M){
 urna(P,M)
 for(let i=0;i<17;i++){
  let a=i*2.4,r=.31*Math.sqrt(i/17),x=r*S(a),z=r*C(a),y=1.08-r*.6+.055*S(i*7)
  asta(P,M.verde,[0,.7,0],[x,y,z],.009,5)
  sfera(P,M.verde,x,.83+.05*C(i),z,.105,.095,.105,8)
  for(let j=0;j<5;j++)sfera(P,i%3?M.rosa:M.bianco,x+.035*S(j*tau/5),y+.015*C(j),z+.035*C(j*tau/5),.035,.028,.035,6)
  sfera(P,M.oro,x,y+.02,z,.022,.02,.022,6)
 }
}
export function lampione(P,M){
 let m=M.ferro
 torn(P,m,[[.24,0],[.24,.08],[.2,.12],[.19,.2],[.145,.25],[.13,.66],[.16,.71],[.15,.79],[.1,.85],[.073,1.05],[.055,3.32],[.1,3.38],[.1,3.47],[.058,3.55],[.045,4.03]],0,0,0,20)
 for(let y of [.19,.76,3.4])P(M.bronzo,cy(y<1?.165:.105,y<1?.165:.105,.032,20),0,y,0)
 for(let i=0;i<3;i++){
  let Q=locale(P,0,0,0,i*tau/3)
  tubo(Q,m,[[0,3.42,0],[.17,3.53,0],[.49,3.59,0],[.67,3.78,0],[.67,3.95,0]],.036,15,7)
  spirale(Q,m,.35,3.73,0,.15,1,.021)
  torn(Q,m,[[.06,3.87],[.13,3.95],[.16,3.99],[.16,4.04]],.67,0,0,16)
  sfera(Q,M.luceVetro,.67,4.23,0,.218,.26,.218,16)
  Q(m,cy(.035,.1,.07,12),.67,4.48,0)
  sfera(Q,M.oro,.67,4.55,0,.035,.05,.035,8)
 }
 sfera(P,M.bronzo,0,4.045,0,.085,.13,.085)
}
export function lanterna(P,M){
 let m=M.ferro
 fascia(P,m,0,.37,.035,.13,.5,.07,.018)
 tubo(P,m,[[0,.54,.05],[0,.69,.19],[0,.7,.39],[0,.58,.45]],.024,14)
 P(m,cy(.045,.235,.145,6),0,.53,.45)
 P(M.luceVetro,cy(.17,.115,.34,6),0,.285,.45)
 for(let i=0;i<6;i++){
  let a=i*pi/3
  asta(P,m,[.12*S(a),.11,.45+.12*C(a)],[.176*S(a),.46,.45+.176*C(a)],.012)
 }
 P(m,cy(.145,.055,.09,6),0,.075,.45)
 sfera(P,M.bronzo,0,.035,.45,.035)
}
export function panca(P,M){
 fascia(P,M.marmo,0,.435,0,1.86,.12,.55,.027)
 fascia(P,M.pietra,0,.355,0,1.72,.05,.46)
 for(let s of [-1,1]){
  let x=s*.64
  fascia(P,M.marmo,x,.055,0,.32,.11,.47,.018)
  fascia(P,M.pietra,x,.21,0,.19,.25,.36,.025)
  fascia(P,M.marmo,x,.31,0,.29,.075,.45,.013)
  for(let f of [-1,1])spirale(P,M.marmo,x,.21,f*.188,.074,s,.014)
 }
}
export function bandiera(P,M,n=0){
 P(M.bronzo,cy(.026,.045,3.7,16),0,1.85,0)
 torn(P,M.ferro,[[.135,0],[.135,.06],[.08,.1],[.06,.28],[.045,.32]])
 sfera(P,M.oro,0,3.74,0,.067,.095,.067)
 let g=pl(1,.8)
 g=new T.PlaneGeometry(1.5,1,28,12)
 let v=g.attributes.position
 for(let i=0;i<v.count;i++){
  let u=v.getX(i)+.75,y=v.getY(i)
  v.setXYZ(i,u,y-.105*u+.035*u*S(5*u+y),.095*u*S(7*u+1.5*y)+.045*u)
 }
 g.computeVertexNormals()
 P(M.bandiere[n]||M.bandiere[0],g,.04,3.07,0)
 for(let y of [2.57,3.57])P(M.oro,cy(.049,.049,.036,12),0,y,0)
}
export function pensilina(P,M,w=3,d=1.6){
 let m=M.ferro,n=Math.min(12,Math.max(3,Math.round(w/.56))),a=w/n
 let f=t=>.74+.28*S(t*pi*.82)-.23*t
 for(let i=0;i<=n;i++){
  let x=i*a-w/2,p=[]
  for(let j=0;j<=8;j++)p.push([x,f(j/8),d*j/8])
  tubo(P,m,p,.027,14,6)
  tubo(P,M.luce,p.map(([x,y,z])=>[x,y-.025,z]),.009,12,5)
  if(i===0||i===n){
   fascia(P,m,x,.39,.035,.1,.78,.07)
   tubo(P,m,[[x,.04,0],[x,.22,.26*d],[x,.37,.59*d],[x,f(1),d]],.034,14,7)
   let Q=locale(P,x,0,.45*d,-pi/2)
   spirale(Q,m,0,.53,0,.19,1,.017)
   for(let y of [.09,.69])sfera(P,M.bronzo,x,y,.078,.023)
  }
  if(i===n)continue
  let g=new T.PlaneGeometry(a,1,1,12),v=g.attributes.position
  for(let j=0;j<v.count;j++){
   let t=.5-v.getY(j)
   v.setXYZ(j,v.getX(j),f(t)+.008,d*t)
  }
  g.computeVertexNormals();P(M.vetro,g,x+a/2,0,0)
  arco(P,m,x+a/2,f(1)-a*.48,d-.018,a*.46,.025,.035,12)
 }
 for(let t of [0,.5,1])fascia(P,m,0,f(t),d*t,w+.08,.065,.058)
 fascia(P,M.bronzo,0,f(1)-.047,d,w+.1,.034,.075)
}
export function guida(P,M,L=5){
 fascia(P,M.rosso,0,.012,0,1.65,.024,L,.005)
 let n=Math.min(9,Math.max(1,Math.ceil(L/1.65)))
 let g=lat([[.14,0],[.14,.028],[.115,.055],[.06,.08],[.033,.14],[.023,.18],[.023,.79],[.046,.82],[.046,.86]],12)
 for(let s of [-1,1]){
  let x=s*.93
  P(M.oro,bx(.019,.004,L),s*.765,.026,0)
  for(let i=0;i<=n;i++){
   let z=L*(i/n-.5)
   P(M.bronzo,g,x,0,z)
   sfera(P,M.oro,x,.9,z,.064,.064,.064,8)
   if(i<n){
    let d=L/n
    tubo(P,M.rosso,[[x,.825,z],[x,.67,z+d*.25],[x,.615,z+d*.5],[x,.67,z+d*.75],[x,.825,z+d]],.025,10,6)
   }
  }
 }
}
