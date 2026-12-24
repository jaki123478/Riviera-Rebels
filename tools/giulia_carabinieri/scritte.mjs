// Livrea dell'Alfa Romeo Giulia dei Carabinieri: fianchi, scritta del cofano, targa. node scritte.mjs <cartella>
// Il fianco è disegnato con il muso a sinistra: 2,2735 mm per unità, terra a y=736, muso a x=16.
import {chromium} from 'playwright-core';import fs from 'node:fs'
const ROSSO='#e2371f',W=2120,H=760
/** curva morbida per i punti dati */
const via=p=>{let s='';for(let i=0;i<p.length-1;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)];s+=`C${b[0]+(c[0]-a[0])/6} ${b[1]+(c[1]-a[1])/6} ${c[0]-(d[0]-b[0])/6} ${c[1]-(d[1]-b[1])/6} ${c[0]} ${c[1]}`}return s}
const su=[[262,384],[450,364],[640,341],[864,321.5],[1155,297.5],[1330,280],[1591,264],[1700,262]],sotto=[[1694,274],[1591,279],[1330,292],[1155,309.5],[864,331],[640,348.5],[450,368],[262,385]]
const su2=[[262,386],[450,371],[640,352],[864,336],[1155,314],[1330,297.5],[1591,284.5],[1677,280]],sotto2=[[1628,306.5],[1591,307.5],[1330,315],[1155,324.5],[864,344],[640,361],[450,377],[262,387]]
const fasce=`<path fill="${ROSSO}" d="M${su[0]}${via(su)}L1784 264L1714 301L1836 309.5L1629 314L${sotto[0]}${via(sotto)}Z"/><path fill="${ROSSO}" d="M${su2[0]}${via(su2)}L${sotto2[0]}${via(sotto2)}Z"/>`
/** fiamma dell'Arma: granata con le lingue piegate dal vento */
const fiamma=(x,y,k,c)=>`<g transform="translate(${x} ${y}) scale(${k})" fill="${c}"><circle cx="0" cy="9" r="6.2"/><path d="M-4.6 4.6C-10 1-12-5-9.5-11C-9-7-7-5.6-5.6-5.4C-8.4-11-6-17-1.6-20.5C-2.6-16-1.6-13.6 0-12.4C.4-17 3.4-20.4 7.4-21.6C5.4-18 5.8-15 7-13C9-14.6 11-15 13-14.6C9.6-11.6 10.4-8 9.6-4.6C8.8-.8 6.8 2.4 4.6 4.6Z"/></g>`
const scudo=`<g transform="translate(707 470)"><path d="M-33-31Q-20-28-14-36Q-6-32 0-38Q6-32 14-36Q20-28 33-31Q31-4 28 8Q22 28 0 39Q-22 28-28 8Q-31-4-33-31Z" fill="#e9dfc2"/><path d="M-29.5-27Q-18-25-13-32Q-6-28.500 0-34Q6-28.500 13-32Q18-25 29.500-27Q28-4 25 7Q19 25 0 35Q-19 25-25 7Q-28-4-29.500-27Z" fill="#c3161f"/>${fiamma(-1,3,1.12,'#e7c25a')}</g>`
const parola=(t,x,y,w,h,extra='')=>`<text x="${x}" y="${y}" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="${h/.716}" textLength="${w}" lengthAdjust="spacingAndGlyphs" fill="#eef0f1" ${extra}>${t}</text>`
const fianco=dx=>{
 const nome=`<g transform="translate(778 500) rotate(-2.6) skewX(-9)">${parola('CARABINIERI',0,0,652,72)}</g>`,n112=`<g transform="translate(1630 236) skewX(-6)">${parola('112',0,0,86,39)}</g>${parola('Pronto Intervento',1629,249,90,7.5)}`
 // a destra le parole si leggono dalla coda verso il muso: si girano sul posto, lo scudo resta davanti
 const gira=(g,c)=>dx?`<g transform="translate(${2*c} 0) scale(-1 1)">${g}</g>`:g
 const destra=`<g transform="translate(778 470) rotate(2.6) skewX(-9)">${parola('CARABINIERI',0,0,652,72)}</g>`
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${W*2}" height="${H*2}" viewBox="0 0 ${W} ${H}">${fasce}${gira(scudo,707)}${dx?gira(destra,1107):nome}${gira(n112,1673)}</svg>`}
const cofano=`<svg xmlns="http://www.w3.org/2000/svg" width="1300" height="260" viewBox="0 0 650 130"><defs><path id="a" d="M22 112Q325 78 628 112"/></defs><text font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="110" fill="#fff"><textPath href="#a" textLength="600" lengthAdjust="spacingAndGlyphs">CARABINIERI</textPath></text></svg>`
const targa=`<svg xmlns="http://www.w3.org/2000/svg" width="1040" height="312" viewBox="0 0 520 156"><rect width="520" height="156" rx="10" fill="#d8d8d4"/><rect x="5" y="5" width="510" height="146" rx="7" fill="#f1f1ed"/><g font-family="Arial Narrow,Arial,sans-serif" font-weight="700" font-size="124"><text x="22" y="122" fill="#c01822" textLength="118" lengthAdjust="spacingAndGlyphs">CC</text><text x="196" y="122" fill="#17181b" textLength="300" lengthAdjust="spacingAndGlyphs">DN 112</text></g>${fiamma(167,82,1.05,'#c01822')}</svg>`
const b=await chromium.launch({channel:'chrome'}).catch(()=>chromium.launch({channel:'msedge'})),out=process.argv[2]||'.';fs.mkdirSync(out,{recursive:true})
for(const [n,s] of [['fianco_l',fianco(0)],['fianco_r',fianco(1)],['cofano',cofano],['targa',targa]]){const [w,h]=/width="(\d+)" height="(\d+)"/.exec(s).slice(1).map(Number),p=await b.newPage({viewport:{width:w,height:h}});await p.setContent('<body style="margin:0">'+s);await p.screenshot({path:out+'/'+n+'.png',omitBackground:true});await p.close()}
await b.close()
