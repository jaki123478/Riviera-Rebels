// Palazzi d'epoca: pietra bugnata, archi con i conci, finestre con timpani, balconi di ferro battuto, cornicioni, tetti d'ardesia, zinco e coppi.
import * as T from 'three'
import {foto,sopra} from './superfici.js'
import {vetri} from './palazzo.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {std,tex,bx,cy,pl,tiled,geo,pane,dice,grit,walnut,lettering} from './cantiere.js'
import {H,qui,parete,mostra,lastra} from './locali.js'
import blocchiUrl from './assets/astra/blocchi.jpg'
import intonacoUrl from './assets/astra/intonaco.jpg'
import coppiUrl from './assets/astra/coppi.jpg'
import conciUrl from './assets/astra/conci.jpg'
import scaglieUrl from './assets/astra/scaglie.jpg'
export const PB=[2.6,2.6],PI=[3.4,3.4]
/** scatola smussata leggera */
const rb=(w,h,d,r=.03)=>new RoundedBoxGeometry(w,h,d,1,Math.min(r,w/2.1,h/2.1,d/2.1))
const memo={},una=(k,f)=>memo[k]??=f()
/** disposizione dei conci: n corsi per m blocchi sfalsati, chiama fai(x,y,w,h,k) in pixel, anche a cavallo del bordo */
const corsi=(W,Q,n,m,fai)=>{const h=Q/n,w=W/m;for(let j=0;j<n;j++)for(let i=0;i<=m;i++){const x=(i-(j%2)*.5)*w;if(j%2||i<m)fai(x,j*h,w,h,(i%m)*7+j*13)}}
/** pietra a conci: colore e rilievo dello smusso sulla stessa griglia */
export const bugne=(n=5,m=2,s=15)=>una('bugne'+n+m+s,()=>{
 const map=sopra(tex(1024,1024,(c,W,Q)=>{c.fillStyle='#b9ad98';c.fillRect(0,0,W,Q)},1),blocchiUrl,(c,im,W,Q)=>{const r=dice(33);corsi(W,Q,n,m,(x,y,w,h)=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();const u=r()*im.width*.45,v=r()*im.height*.6;c.drawImage(im,u,v,im.width*.5,im.height*.36,x,y,w,h);c.fillStyle=r()<.5?'rgba(255,240,214,'+r()*.16+')':'rgba(70,52,34,'+r()*.2+')';c.fillRect(x,y,w,h);const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'rgba(255,248,232,.12)');g.addColorStop(.8,'rgba(60,46,32,0)');g.addColorStop(1,'rgba(50,36,24,.3)');c.fillStyle=g;c.fillRect(x,y,w,h);c.restore();c.strokeStyle='rgba(46,35,25,.62)';c.lineWidth=5;c.strokeRect(x,y,w,h)});grit(c,W,Q,42000,.09,9)})
 const nor=tex(512,512,(c,W,Q)=>{c.fillStyle='rgb(128,128,255)';c.fillRect(0,0,W,Q);const b=s/2+3,t=(k,P)=>{c.fillStyle=k;c.beginPath();P.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.fill()};corsi(W,Q,n,m,(x,y,w,h)=>{t('rgb(38,128,200)',[[x,y],[x+b,y+b],[x+b,y+h-b],[x,y+h]]);t('rgb(218,128,200)',[[x+w,y],[x+w-b,y+b],[x+w-b,y+h-b],[x+w,y+h]]);t('rgb(128,218,200)',[[x,y],[x+w,y],[x+w-b,y+b],[x+b,y+b]]);t('rgb(128,38,200)',[[x,y+h],[x+w,y+h],[x+w-b,y+h-b],[x+b,y+h-b]])})},1);nor.colorSpace=T.NoColorSpace
 return {map,normalMap:nor,normalScale:new T.Vector2(.9,.9)}
})
/** una foto con meno colore: q = quanto si spegne (0..1), velo = tinta stesa sopra */
export const spenta=(url,q=.5,velo)=>una('sp'+url.length+url.slice(-60)+q+velo,()=>sopra(tex(1024,1024,(c,W,Q)=>{c.fillStyle='#777';c.fillRect(0,0,W,Q)},1),url,(c,im,W,Q)=>{c.drawImage(im,0,0,W,Q);c.globalCompositeOperation='saturation';c.fillStyle='rgba(128,128,128,'+q+')';c.fillRect(0,0,W,Q);c.globalCompositeOperation='source-over';if(velo){c.fillStyle=velo;c.fillRect(0,0,W,Q)}}))
/** squame d'ardesia o di zinco, file orizzontali: 2 x 2 m */
export const squame=(base=[72,76,82],k='')=>una('squame'+base+k,()=>tex(512,512,(c,W,Q)=>{const r=dice(5);c.fillStyle='rgb('+base.map(v=>v*.45|0)+')';c.fillRect(0,0,W,Q);for(let j=10;j>=-1;j--)for(let i=-1;i<9;i++){const w=W/8,h=Q/10,x=(i+(j%2?.5:0))*w,y=j*h,q=.78+r()*.4;c.fillStyle='rgb('+base.map(v=>v*q|0)+')';c.beginPath();c.moveTo(x+1.5,y);c.lineTo(x+w-1.5,y);c.lineTo(x+w-1.5,y+h*.75);c.arc(x+w/2,y+h*.75,w/2-1.5,0,Math.PI);c.closePath();c.fill();c.strokeStyle='rgba(10,12,14,.7)';c.lineWidth=2;c.stroke()}grit(c,W,Q,9000,.1,3)},1))
/** materiali di un palazzo: o = {pietra, conci, intonaco, infisso, persiana} colori */
export function pietre(B,o={}){
 const {lit}=B,liscia=foto(intonacoUrl),f=m=>{m.userData.fine=1;return m}
 return {minuta:f(std(o.pietra??0xc9b898,.84,0,{map:liscia})),conci:std(o.conci??0xd9c8a8,.88,0,bugne()),concio:std(o.conci??0xd9c8a8,.86,0,{map:o.liscio?spenta(conciUrl,.35):foto(blocchiUrl)}),pietra:std(o.pietra??0xc9b898,.84,0,{map:liscia}),intonaco:std(o.intonaco??0xd8c6a4,.92,0,{map:liscia}),marmo:std(o.marmo??0xeee9df,.45),
  vetro:lit(std(0xffffff,.08,.25,{map:una('v0',()=>vetri(0)),emissive:0xffffff,emissiveMap:una('v1',()=>vetri(1))}),.05,.9),infisso:std(o.infisso??0xe6e0d2,.55),persiana:std(o.persiana??0x39503f,.7),ferro:f(std(0x17181a,.5,.5)),nero:std(0x1c1c1d,.48,.45),portone:std(0xffffff,.5,0,{map:walnut(1.2)}),
  ardesia:std(o.tetto??0xd4dae2,.62,.1,{map:foto(scaglieUrl)}),zinco:std(0x8d969b,.5,.45),coppi:std(0xffffff,.88,0,{map:foto(coppiUrl)}),pluviale:f(std(0x5d5a52,.5,.45)),ottone:f(std(0xc59a4f,.32,.9)),luce:lit(std(0xffffff,.4,0,{emissive:0xffdca6}),.25,2.6),glass:pane(0xb9c6c6,.09)}
}
/** sagoma [[sporgenza,altezza]…] tirata da x0 a x1, con gli spigoli a 45 gradi: mi = [sinistra,destra] 1 angolo che sporge, 0 dritto, -1 angolo che rientra */
export function sagoma(x0,x1,prof,per=PI,mi=[1,1]){
 const s=new T.Shape();prof.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));s.closePath();const g=new T.ExtrudeGeometry(s,{depth:x1-x0,bevelEnabled:false});g.rotateY(-H);g.translate(x1,0,0);const p=g.attributes.position,u=g.attributes.uv,n=g.attributes.normal
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);if(x>x1-1e-4)p.setX(i,x+z*mi[1]);else if(x<x0+1e-4)p.setX(i,x-z*mi[0]);u.setXY(i,(Math.abs(n.getX(i))>.6?z:p.getX(i))/per[0],(p.getY(i)+(Math.abs(n.getY(i))>.6?z:0))/per[1])}
 return g
}
const FA=[[0,0],[.06,0],[.08,.08],[.16,.1],[.16,.22],[.2,.24],[.2,.3],[0,.3]],ZO=[[0,0],[.16,0],[.16,.7],[.1,.78],[.08,.86],[0,.86]]
/** fascia marcapiano alta circa 30 cm */
export const fascia=(P,M,x0,x1,y,mi,k=1)=>P(M.pietra,sagoma(x0,x1,FA.map(([a,b])=>[a*k,b*k]),PI,mi),0,y,0)
export const zoccolo=(P,M,x0,x1,mi,h=.86)=>P(M.pietra,sagoma(x0,x1,ZO.map(([a,b])=>[a,b*h/.86]),PI,mi),0,0,0)
/** cornicione con dentelli e mensole: y = attacco, alto 1,25 */
export function cornicione(P,M,x0,x1,y,mi=[1,1],k=1){
 P(M.pietra,sagoma(x0,x1,[[0,0],[.08,0],[.1,.12],[.18,.16],[.18,.3],[.06,.32],[.06,.62],[.2,.64],[.2,.72],[.82,.74],[.84,.92],[.92,.98],[1,1.12],[1,1.25],[0,1.25]].map(([a,b])=>[a*k,b*k]),PI,mi),0,y,0)
 for(let x=x0+.2;x<x1-.1;x+=.3*k)P(M.minuta,bx(.15*k,.15*k,.12*k),x,y+.4*k,.11*k);const n=Math.max(1,Math.round((x1-x0)/(.85*k)));for(let i=0;i<n;i++){const x=x0+(x1-x0)*(i+.5)/n;P(M.minuta,bx(.24*k,.24*k,.62*k),x,y+.61*k,.46*k);P(M.minuta,cy(.1*k,.1*k,.24*k,8).rotateZ(H),x,y+.52*k,.18*k)}
}
/** ghiera di conci attorno a un arco, con la chiave */
export function ghiera(P,M,[x,y,w,h,f],n=11,b=.52,sp=.1,chiave=1){
 const cyv=y+h-f,E=(u,e)=>[Math.cos(u)*(w/2+e),Math.sin(u)*(f+e)],g=.014
 for(let i=0;i<n;i++){const a=Math.PI*i/n+g,c=Math.PI*(i+1)/n-g,k=chiave&&i===(n-1)/2,B=b+(k?.14:i%2?0:.1),s=new T.Shape(),L=[...[0,.5,1].map(t=>E(a+(c-a)*t,.005)),...[1,.5,0].map(t=>E(a+(c-a)*t,B))];L.forEach(([u,v],j)=>j?s.lineTo(u,v):s.moveTo(u,v));s.closePath();const q=new T.ExtrudeGeometry(s,{depth:sp+(k?.12:0),bevelEnabled:false}),t=q.attributes.uv;for(let j=0;j<t.count;j++)t.setXY(j,t.getX(j)/3.1+i*.37,t.getY(j)/3.1);P(M.pietra,q,x,cyv,-.02)}
 if(chiave){P(M.pietra,rb(.34,.3,.2,.07),x,y+h+.56,.16);P(M.pietra,cy(.1,.1,.34,12).rotateZ(H),x,y+h+.18,.16)}
}
/** serramento dietro il vano: tipo 'casa' (due ante bianche), 'ferro' (telaio nero a riquadri), vetro dipinto o trasparente */
export function serramento(P,M,v,{n=0,tipo='casa',z=-.28,mont=2,trav=[.72],m,vetro,sp=.07}={}){
 const [x,y,w,h,f=0]=v,q=m||(tipo==='casa'?M.infisso:M.nero),top=h-f;P(vetro||M.vetro,lastra(v,vetro?null:n%16),0,0,z)
 for(let i=0;i<=mont;i++){const u=-w/2+sp/2+(w-sp)*i/mont,a=Math.abs(u)/(w/2),hh=f?top+f*Math.sqrt(Math.max(0,1-a*a)):h;P(q,bx(sp,hh,.09),x+u,y+hh/2,z+.045)}
 for(const t of [0,...trav,1])P(q,bx(w,t===0||t===1?sp*1.2:sp,.1),x,y+(t===1&&f?top:Math.max(sp*.6,Math.min(h-sp*.6,h*t))),z+.05)
 if(f){const L=[];for(let i=0;i<=18;i++){const a=i/18*Math.PI;L.push(new T.Vector3(Math.cos(a)*(w/2-sp/2),Math.sin(a)*(f-sp/2),0))}P(q,new T.TubeGeometry(new T.CatmullRomCurve3(L),22,sp*.62,6),x,y+top,z+.05)}
 if(tipo==='casa'&&w<2.6)for(const s of [-1,1])P(M.ottone,bx(.02,.1,.03),x+s*.06,y+h*.36,z+.11)
}
/** ringhiera di ferro battuto da x0 a x1 */
export function griglia(P,M,x0,x1,y,h,z){const L=x1-x0,n=Math.max(2,Math.round(L/.125)),tondi=n<60;for(let i=0;i<=n;i++){const u=x0+L*i/n;P(M.ferro,bx(.016,h,.016),u,y+h/2,z);if(i<n){if(tondi)P(M.ferro,new T.TorusGeometry(.045,.007,4,10),u+L/n/2,y+h*.84,z);if(i%2===0)P(M.ferro,new T.TorusGeometry(.055,.007,4,8,Math.PI*1.5),u+L/n/2,y+h*.32,z,0,0,i%4?0:Math.PI)}}for(const [k,a] of [[.03,.02],[h*.74,.018],[h,.045]])P(M.ferro,bx(L+.02,a,.03),(x0+x1)/2,y+k,z)}
export function mensola(P,M,x,y,d){P(M.minuta,rb(.26,.5,d*.42,.08),x,y-.27,d*.2);P(M.minuta,rb(.24,.3,d*.9,.1),x,y-.16,d*.45);P(M.minuta,cy(.11,.11,.27,10).rotateZ(H),x,y-.3,d*.72);P(M.minuta,cy(.15,.15,.27,10).rotateZ(H),x,y-.5,d*.16)}
/** balcone di pietra su mensole con la ringhiera; o.pietra = parapetto a colonnine */
export function balcone(P,M,x,y,w,d=1.05){
 P(M.pietra,sagoma(-w/2+.1,w/2-.1,[[0,0],[d-.12,0],[d-.06,.06],[d,.08],[d,.18],[0,.18]],PI,[0,0]),x,y-.16,0);P(M.pietra,tiled(w,.1,d-.1,PI),x,y-.03,d/2-.04);const n=Math.max(2,Math.round(w/1.9)+1);for(let i=0;i<n;i++)mensola(P,M,x-w/2+.3+(w-.6)*i/(n-1),y-.16,d)
 griglia(P,M,x-w/2+.05,x+w/2-.05,y+.02,1,d-.06);for(const s of [-1,1]){const m=Math.round(d/.13);for(let i=0;i<m;i++)P(M.ferro,bx(.016,1,.016),x+s*(w/2-.05),y+.52,.05+i*(d-.1)/m);for(const k of [.05,.76,1.02])P(M.ferro,bx(.03,.03,d-.05),x+s*(w/2-.05),y+k,d/2)}
}
/** cimasa sopra una finestra: 'timpano' a triangolo, 'arco' curva, 'piatto' */
export function cimasa(P,M,[x,y,w,h],tipo){
 const t=y+h+.36,W=w+.95;for(const s of [-1,1])P(M.minuta,rb(.2,.52,.28,.07),x+s*(w/2+.26),t-.16,.13);P(M.pietra,bx(w+.5,.22,.1),x,t-.06,.05);P(M.pietra,sagoma(-W/2,W/2,[[0,0],[.22,0],[.26,.06],[.36,.09],[.36,.16],[0,.16]],PI,[0,0]),x,t+.1,0)
 if(tipo==='timpano'){const a=W/2,q=.52;for(const s of [-1,1]){const l=Math.hypot(a,q);P(M.pietra,bx(l+.06,.13,.38),x+s*a/2,t+.26+q/2,.19,0,0,-s*Math.atan2(q,a))}const S=new T.Shape();S.moveTo(-a+.1,0);S.lineTo(a-.1,0);S.lineTo(0,q-.04);P(M.pietra,new T.ExtrudeGeometry(S,{depth:.14,bevelEnabled:false}),x,t+.26,0)}
 else if(tipo==='arco'){const S=new T.Shape(),a=W/2,q=.5;S.moveTo(-a,0);for(let i=0;i<=16;i++){const u=Math.PI*(1-i/16);S.lineTo(Math.cos(u)*a,Math.sin(u)*q)}S.lineTo(a-.16,0);for(let i=1;i<16;i++){const u=Math.PI*i/16;S.lineTo(Math.cos(u)*(a-.16),Math.sin(u)*(q-.13))}S.lineTo(-a+.16,0);P(M.pietra,new T.ExtrudeGeometry(S,{depth:.36,bevelEnabled:false}),x,t+.26,0);const R=new T.Shape();R.moveTo(-a+.1,0);for(let i=0;i<=14;i++){const u=Math.PI*(1-i/14);R.lineTo(Math.cos(u)*(a-.1),Math.sin(u)*(q-.08))}P(M.pietra,new T.ExtrudeGeometry(R,{depth:.12,bevelEnabled:false}),x,t+.26,0);P(M.pietra,new T.SphereGeometry(.14,12,8),x,t+.42,.14)}
}
export function persiane(P,M,[x,y,w,h,f=0],aperte=1){const H1=h-f*.6,a=w/2;for(const s of [-1,1]){const c=x+s*(aperte?w/2+a/2+.03:a/2);P(M.persiana,rb(a,H1,.05,.01),c,y+H1/2,.05);const n=Math.floor(H1/.09);for(let k=1;k<n;k++)if(Math.abs(k*.09-H1/2)>.06)P(M.persiana,bx(a-.14,.05,.02),c,y+k*.09,.08,0,.6);P(M.persiana,bx(a,.08,.03),c,y+H1/2,.085)}}
/** spigolo di conci alternati */
export function angolo(P,M,x,s,y0,y1,m=M.concio){const h=.5;for(let i=0;i*h<y1-y0-.05;i++){const w=i%2?.62:.98,q=Math.min(h,y1-y0-i*h);P(m,tiled(w,q-.03,.1,PB),x+s*w/2,y0+i*h+q/2,.04)}}
/**
 * Facciata a piani. piani = [{y0,y1,m,per,vani:[{x,y,w,h,f,...}],fascia}]. In ogni vano: serr = opzioni del serramento (null = vuoto, lo fa chi chiama),
 * ghiera, mostra, cima 'timpano'|'arco'|'piatto', balcone larghezza, davanzale, persiane, chiave
 */
export function facciata(P,M,x0,x1,piani,mi=[1,1],seme=3){
 let n=seme
 for(const p of piani){
  const V=p.vani.map(v=>[v.x,v.y,v.w,v.h,v.f||0]);P(p.m||M.concio,parete(x0,x1,p.y0,p.y1,V,p.sp||.42,p.per||PB),0,0,0)
  p.vani.forEach((v,i)=>{const q=V[i];n=(n*5+3)%16;if(v.serr!==null)serramento(P,M,q,{n,...v.serr});if(v.ghiera)ghiera(P,M,q,v.ghiera,v.b);else if(v.mostra!==0)P(M.pietra,mostra(q,v.mostra||.2,.1,PI),0,0,0)
   if(v.cima)cimasa(P,M,q,v.cima);if(v.chiave)P(M.pietra,rb(.28,.42,.24,.05),v.x,v.y+v.h+.08,.1);if(v.balcone)balcone(P,M,v.x,v.y,v.balcone,v.sporge);else if(v.davanzale!==0&&v.y>p.y0+.3){P(M.pietra,bx(v.w+.44,.12,.26),v.x,v.y-.06,.08);for(const s of [-1,1])P(M.minuta,bx(.14,.2,.16),v.x+s*(v.w/2+.08),v.y-.2,.06);if(v.ringhiera)griglia(P,M,v.x-v.w/2+.02,v.x+v.w/2-.02,v.y+.02,v.ringhiera,.06)}
   if(v.persiane)persiane(P,M,q)})
  if(p.fascia)fascia(P,M,x0,x1,p.y1-(p.fascia===1?0:0),mi,p.fascia)
 }
}
/** finestre a passo regolare tra x0 e x1: n vani uguali */
export const passo=(x0,x1,n,v)=>Array.from({length:n},(_,i)=>{const x=x0+(x1-x0)*(i+.5)/n;return {...(typeof v==='function'?v(i,n):v),x}})
/** falde da un rettangolo a quello più alto e più stretto di i metri: k = metri per ogni ripetizione della trama */
export function falde(X0,X1,Z0,Z1,y0,h,i,k=2){
 const P=[],U=[],a=[X0,X1,Z0,Z1],b=[X0+i,X1-i,Z0+i,Z1-i],l=Math.hypot(i,h)/k,y1=y0+h,q=(p,r,s,t,w0,w1)=>{for(const [v,m,n] of [[p,0,0],[r,w0/k,0],[s,(w0+w1)/2/k,l],[p,0,0],[s,(w0+w1)/2/k,l],[t,(w0-w1)/2/k,l]]){P.push(...v);U.push(m,n)}}
 q([a[0],y0,a[3]],[a[1],y0,a[3]],[b[1],y1,b[3]],[b[0],y1,b[3]],a[1]-a[0],b[1]-b[0]);q([a[1],y0,a[2]],[a[0],y0,a[2]],[b[0],y1,b[2]],[b[1],y1,b[2]],a[1]-a[0],b[1]-b[0]);q([a[1],y0,a[3]],[a[1],y0,a[2]],[b[1],y1,b[2]],[b[1],y1,b[3]],a[3]-a[2],b[3]-b[2]);q([a[0],y0,a[2]],[a[0],y0,a[3]],[b[0],y1,b[3]],[b[0],y1,b[2]],a[3]-a[2],b[3]-b[2]);return geo(P,null,U)
}
/** abbaino su una falda ripida: P guarda in fuori, y = base della finestra */
export function abbaino(P,M,x,y,z,n=1,w=1.15,h=1.7){P(M.pietra,bx(w+.5,h+.3,1.5),x,y+h/2,z-.75);const v=[x,y,w,h,.3];P(M.pietra,mostra(v,.17,.12,PI),0,0,z);serramento(P,M,v,{n,z:z+.02,trav:[.68]});const S=new T.Shape(),a=w/2+.42;S.moveTo(-a,0);for(let i=0;i<=12;i++){const u=Math.PI*(1-i/12);S.lineTo(Math.cos(u)*a,Math.sin(u)*.42)}S.closePath();P(M.pietra,new T.ExtrudeGeometry(S,{depth:.24,bevelEnabled:false}),x,y+h+.14,z-.02);P(M.zinco,new T.ExtrudeGeometry(S,{depth:1.7,bevelEnabled:false}),x,y+h+.17,z-1.74)}
/** comignolo con i vasi di terracotta */
export function comignolo(P,M,x,y,z,h=2.2){P(M.intonaco,tiled(1.3,h,.8,PI),x,y+h/2,z);P(M.pietra,bx(1.5,.16,1),x,y+h,z);for(const s of [-.4,0,.4])P(M.coppi,cy(.11,.14,.5,10),x+s,y+h+.32,z)}
export function pluviale(P,M,x,h){P(M.pluviale,cy(.06,.06,h,10),x,h/2,.14);for(let y=1;y<h;y+=2.6)P(M.pluviale,cy(.08,.08,.06,10),x,y,.14)}
/** i quattro lati di un palazzo rettangolare: F fronte (X), L sinistra (Z), R destra (−Z), D retro (−X) */
export const lati=(e,X0,X1,Z0,Z1)=>({F:[qui(e,0,0,Z1),X0,X1],L:[qui(e,X0,0,0,-H),Z0,Z1],R:[qui(e,X1,0,0,H),-Z1,-Z0],D:[qui(e,0,0,Z0,Math.PI),-X1,-X0]})
/** scritta in rilievo accesa: testo, altezza lettere h, larghezza w */
export function insegna(K,zona,righe,w,h,x,y,z,a=0,{font='700 180px Georgia,"Times New Roman",serif',col=0xffe2b0,lato=0x6a5230,sp=6,giorno=.35,notte=1.9,spesso=.08,quota=.28,base=0xf6e7c6}={}){
 if(K.scritte)return K.scritte(K,zona,righe[0],w,h,x,quota+y,z,a,spesso)
 const W=2048,Q=Math.round(W*h/w),t=lettering(righe,W,Q,font.replace(/(\d+)px/,(_,n)=>Math.round(Q*.74/righe.length)+'px'),sp,2),m=K.lit(std(base,.45,0,{map:t,alphaTest:.45,emissive:col,emissiveMap:t}),giorno,notte);const l=std(lato,.4,.6,{map:t,alphaTest:.45});K.B.relief(zona,m,l,w,h,x,quota+y,z,a,spesso,6);return m
}
let foglio=null
/** tutte le scritte di `nomi` in una sola immagine: torna la funzione che ne posa una */
export function scritte(K,nomi){
 const COL=2,RIGHE=Math.ceil(nomi.length/COL),W=2048,R=128,font='700 92px Georgia,"Times New Roman",serif'
 if(!foglio){const larghe=[],t=tex(W,RIGHE*R,c=>{c.font=font;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.letterSpacing='5px';nomi.forEach((n,i)=>{const l=Math.min(1000,c.measureText(n).width||900);larghe[i]=l;c.fillText(n,W/COL*(i%COL+.5),R*(Math.floor(i/COL)+.53),1000)})})
  foglio={larghe,m:std(0xf6e7c6,.45,0,{map:t,alphaTest:.45,emissive:0xffe2b0,emissiveMap:t}),l:std(0x6a5230,.4,.6,{map:t,alphaTest:.45})}}
 K.lit(foglio.m,.4,2)
 return (K,zona,nome,w,h,x,y,z,a,spesso)=>{const i=nomi.indexOf(nome),l=(foglio.larghe[i]||900)+28,k=Math.min(h,w*R/l),ww=k*l/R,u=(i%COL+.5)/COL,v=1-Math.floor(i/COL)/RIGHE,du=l/W/2,s=Math.sin(a),c=Math.cos(a)
  for(let n=0;n<3;n++){const g=pl(ww,k),U=g.attributes.uv,d=spesso*n/2;for(let j=0;j<4;j++)U.setXY(j,u+(U.getX(j)-.5)*2*du,v-(1-U.getY(j))/RIGHE);K.B.put(zona,n===2?foglio.m:foglio.l,g,x+s*d,y,z+c*d,a)}return foglio.m}
}
