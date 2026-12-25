// Chi sta all'Autoscuola Etruria: l'istruttore spiega alla lavagna col pennarello, gli allievi scrivono, guardano e alzano la mano, sul marciapiede l'altro istruttore indica l'auto. Solo pose, niente grafica.
const soft=(t,a,b)=>{const k=Math.min(1,Math.max(0,(t-a)/(b-a)));return k*k*(3-2*k)},mix=(a,b,k)=>a+(b-a)*k,arco=(t,a,b,c,d)=>soft(t,a,b)*(1-soft(t,c,d))
export const GIRO=18
/** cose tenute in mano, lette dal disegno: punta e verso del pennarello, cartellina, diapositiva accesa */
export const AULA={penna:null,versoPenna:[0,0,1],cartella:null,giroCartella:0,dia:0,mostra:false}
/** p = lotto; per ogni persona della stanza scrive la posa. N: quanti in testa hanno una posa propria */
export function lezione(p){
 const Y=.29,W=(X,Z)=>[p.u-p.dir*Z,p.z+p.dir*X],verso=(X,Z)=>{const s=p.dir;return Math.atan2(-s*Z,-s*X)}
 const posto=(q,a)=>{const s=Math.sin(a),c=Math.cos(a);return (f,l,y)=>[q.x+s*f+c*l,Y+y,q.z-c*f+s*l]}
 const siede=(q,i,t)=>{
  q.regia=true;q.a0??=q.a;const T=(t+i*5.3)%23,L=posto(q,q.a0),u=t%GIRO,scrive=Math.max(arco(T,1,2,7,8),arco(T,14,15,20,21)),alza=i%6===2?arco(u,12.2,12.9,15.4,16.2):0,gira=i%5===3?arco(T,9,9.7,12.4,13.2):0,m=Math.sin(t*9+i)*scrive
  q.h.style.auto={giu:1,seat:.55,f:.05+.16*scrive+.015*Math.sin(t*1.3+i),r:.05*Math.sin(t*.3+i*2),su:.1*(1-scrive)*(1-gira),testa:(1-scrive)*(gira?.75*gira*(i%2?1:-1):.12*Math.sin(t*.23+i*1.7)),km:[1,1],piano:[1,1],polo:[[.25,.75,-1],[.25,.75,-1]],
   mani:[L(mix(.37,.42,scrive),-.17,.83),alza>.02?L(mix(.4,.12,alza),mix(.14,.24,alza),mix(.83,1.62,alza)):L(mix(.37,.43,scrive)+.008*m,mix(.17,.1,scrive)+.014*m,.83+.004*Math.abs(m))],piedi:[L(.36+.04*(i%3),-.12,.075),L(.3+.06*(i%2),.12,.075)]}
 }
 const parla=(L,t,f=.36,k=1)=>[L(f+.05*Math.sin(t*1.9)*k,-.22-.06*Math.sin(t*1.3)*k,1.06+.09*Math.sin(t*2.3)*k),L(f+.06*Math.sin(t*2.1+1)*k,.2+.07*Math.sin(t*1.7)*k,1.1+.1*Math.sin(t*2.6+2)*k)]
 return (P,t)=>{
  const u=t%GIRO,A=P[0],B=P[1],C=P[2];AULA.dia=Math.floor(t/GIRO)%4;AULA.mostra=true
  if(A){const k=arco(u,.6,1.6,8.4,9.6),a=verso(1,mix(.1,-.5,k)),L=posto(A,a),[bx,bz]=W(mix(28.98,29.02,.5+.5*Math.sin(t*.9)),40.86+.05*Math.sin(t*1.1)),M=parla(L,t),y=1.46+.13*Math.sin(t*.8);A.regia=true;A.a=a
   const punta=[bx,Y+y,bz],mano=M[0].map((v,i)=>mix(v,punta[i],k)),d=W(28.6,39.9);A.h.style.auto={giu:0,seat:.93,f:.03+.02*Math.sin(t*.7),r:-.05*k,su:.05,testa:mix(.1*Math.sin(t*.5),k>.5?-.35+.75*soft(u,4.4,5.2)*(1-soft(u,7,7.8)):0,k),km:[1,1],piano:[1,1],mani:[mano,M[1]],piedi:[L(.02,-.12,.075),L(-.03,.12,.075)]}
   const v=[d[0]-mano[0],0,d[1]-mano[2]],n=Math.hypot(v[0],v[2])||1;AULA.penna=mano;AULA.versoPenna=[v[0]/n,.25,v[2]/n]}
  if(B){const k=arco(u,1,2,6.4,7.4),a=verso(mix(-1,-.75,k),mix(-.1,.75,k)),L=posto(B,a),M=parla(L,t+3,.33,.7),[ax,az]=W(39.2,46.82);B.regia=true;B.a=a
   const mano=[ax,Y+1.38+.02*Math.sin(t*2),az],car=L(.26,-.1,1.08);B.h.style.auto={giu:0,seat:.93,f:.02,r:0,su:.03,testa:.12*Math.sin(t*.6)*(1-k)-.3*(1-k)*0,km:[1,1],piano:[1,1],mani:[car,M[1].map((v,i)=>mix(v,mano[i],k))],piedi:[L(0,-.13,.075),L(.04,.13,.075)]};AULA.cartella=L(.3,-.03,1.12);AULA.giroCartella=a}
  if(C){const a=verso(1,mix(.15,.45,arco(u,1.8,2.8,6.8,7.8))),L=posto(C,a),si=Math.sin(t*3.4)*arco(u,8,8.4,10,10.6);C.regia=true;C.a=a;C.h.style.auto={giu:0,seat:.93,f:.02+.03*Math.abs(si),r:0,su:.02-.1*si,testa:.05*Math.sin(t*.4),km:[1,1],piano:[1,1],mani:[L(.13,-.14,1.22),L(.13,.14,1.22)],piedi:[L(.03,-.1,.075),L(-.05,.11,.075)]}}
  for(let i=4;i<P.length;i++)if(P[i])siede(P[i],i,t)
 }
}
