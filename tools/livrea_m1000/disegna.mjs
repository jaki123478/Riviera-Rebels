// Livrea della BMW M 1000 RR. Fianchi e frontale sono disegnati nelle stesse coordinate (pixel) della tavola di riferimento;
// il modello li proietta con la stessa formula: vedi superbike() in ride_strada.py
import {createRequire} from 'module';import fs from 'fs'
const {chromium}=createRequire(import.meta.url)('playwright-core')
const LB='#1b78d2',DB='#1d2a63',RD='#d3202e',W='#e9edf2',BK='#141518'
const poly=(c,p)=>`<polygon fill="${c}" points="${p.map(q=>q.join(',')).join(' ')}"/>`,line=(p,w,c)=>`<polyline fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" points="${p.map(q=>q.join(',')).join(' ')}"/>`
const roundel=(x,y,r)=>`<g transform="translate(${x} ${y})"><circle r="${r}" fill="#d8dce1"/><circle r="${r*.94}" fill="#101113"/><circle r="${r*.6}" fill="#f2f4f6"/><path d="M0 0V${-r*.6}A${r*.6} ${r*.6} 0 0 1 ${r*.6} 0ZM0 0V${r*.6}A${r*.6} ${r*.6} 0 0 1 ${-r*.6} 0Z" fill="#1c69c4"/><circle r="${r*.6}" fill="none" stroke="#d8dce1" stroke-width="${r*.05}"/>${[...'BMW'].map((c,i)=>`<text transform="rotate(${(i-1)*42}) translate(0 ${-r*.68})" font-family="Arial" font-weight="700" font-size="${r*.3}" fill="#fff" text-anchor="middle">${c}</text>`).join('')}</g>`
// fianco: visto da destra, muso a destra. A sinistra si specchia e il rosso si scambia con l'azzurro
const side=R=>{
 const a=R?LB:RD,c=R?RD:LB,X=x=>R?x:1960-x,m=p=>p.map(([x,y])=>[X(x),y]),P=(k,p)=>poly(k,m(p)),L=(p,w,k)=>line(m(p),w,k)
 const seam=(...p)=>L(p,3.4,'#000')+L(p.map(([x,y])=>[x,y+2.6]),1.2,'#41464d'),bolt=(x,y)=>`<circle cx="${X(x)}" cy="${y}" r="6.5" fill="#050506"/><circle cx="${X(x)}" cy="${y}" r="4.4" fill="#80878f"/><circle cx="${X(x)}" cy="${y}" r="2" fill="#15171a"/>`
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1960 1200" width="1960" height="1200"><rect width="1960" height="1200" fill="${BK}"/>
 ${P(a,[[900,540],[1000,530],[1190,518],[1172,560],[1205,572],[1100,604],[985,590]])}${P(DB,[[1188,518],[1322,508],[1352,548],[1440,572],[1395,640],[1318,668],[1376,600],[1366,590],[1250,572],[1203,573],[1170,560]])}
 ${P(c,[[1310,508],[1500,505],[1660,480],[1660,560],[1600,600],[1500,660],[1262,790],[1250,712],[1320,664],[1392,640],[1440,574],[1350,549]])}
 ${P(BK,[[1500,512],[1660,460],[1670,566],[1586,554]])}${P(a,[[1535,618],[1612,562],[1618,572],[1545,630]])}
 ${P(a,[[800,505],[850,470],[925,456],[1000,480],[905,508],[880,540],[830,540]])}${P(DB,[[880,452],[960,424],[1170,452],[1104,500],[1000,482],[925,456]])}
 ${[[LB,[[868,296],[900,294],[878,352],[846,350]]],[DB,[[900,294],[932,297],[912,358],[878,352]]],[RD,[[932,297],[964,300],[946,364],[912,358]]],[W,[[948,366],[972,304],[996,306],[996,340],[1016,308],[1032,310],[1028,372],[1008,370],[1010,340],[990,370],[980,369],[982,334],[968,368]]]].map(([k,p])=>poly(k,p.map(([x,y])=>[x+(R?0:85),y]))).join('')}
 ${P(a,[[225,214],[420,228],[446,262],[330,262]])}${P(DB,[[205,206],[300,212],[345,262],[300,250]])}${P(DB,[[300,258],[396,276],[388,308],[318,284]])}${P(a,[[330,262],[400,272],[396,290],[345,276]])}
 ${seam([1130,526],[1310,516],[1480,515],[1600,503])}${seam([1000,226],[1130,238],[1270,300])}${seam([960,424],[1190,440],[1290,380])}${seam([1168,742],[1240,752],[1256,850],[1168,858])}${seam([1390,480],[1560,436],[1615,416])}
 ${[[1005,602],[1298,868],[1552,488],[1100,560],[1210,980]].map(b=>bolt(...b)).join('')}
 ${roundel(X(1498),552,31)}</svg>`}
// frontale: visto da davanti, la destra della moto sta a sinistra
const front=()=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1350" width="1000" height="1350"><rect width="1000" height="1350" fill="${BK}"/>
 ${poly(RD,[[306,236],[330,262],[352,298],[346,336],[384,392],[322,366],[284,300]])}${poly(DB,[[246,276],[286,296],[324,366],[384,392],[402,420],[318,372],[250,318]])}${poly(LB,[[238,240],[252,300],[318,370],[402,416],[410,494],[352,458],[276,350],[224,332]])}
 ${poly(LB,[[606,236],[586,262],[568,292],[582,322],[538,392],[596,364],[652,310],[628,286]])}${poly(DB,[[684,252],[650,312],[596,364],[538,392],[522,416],[604,372],[668,316]])}${poly(RD,[[678,240],[694,328],[628,360],[562,466],[508,494],[522,414],[602,370],[664,310]])}
 ${poly('#0d0e10',[[388,246],[532,246],[536,262],[506,362],[522,420],[504,520],[460,548],[414,520],[396,420],[410,362],[384,262]])}
 ${line([[384,262],[410,362],[396,420],[414,520]],2.4,'#000')}${line([[536,262],[506,362],[522,420],[504,520]],2.4,'#000')}</svg>`
const num=()=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 12" width="640" height="384"><rect width="20" height="12" fill="#101113"/><ellipse cx="10" cy="6" rx="9.4" ry="5.4" fill="#1c49c0"/><text x="10" y="9.3" font-family="Arial Black,Arial" font-weight="900" font-style="italic" font-size="9.4" fill="#fff" text-anchor="middle">2</text></svg>`
// cruscotto TFT
const tft=()=>{const arc=(a0,a1,r,w,c)=>{const q=[];for(let i=0;i<=24;i++){const a=a0+(a1-a0)*i/24;q.push([150+Math.cos(a)*r*1.05,205+Math.sin(a)*r])}return line(q,w,c)};return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240" width="800" height="480"><rect width="400" height="240" fill="#0b0f14"/>
 ${arc(-3,-1.75,128,16,'#5a6b78')}${line([[125,78],[300,62]],16,'#8fa3b1')}${line([[300,62],[384,60]],16,'#d3202e')}${[1,2,3,4,5,6,7,8].map((n,i)=>`<text x="${118+i*30}" y="${52-i*1.6}" font-family="Arial" font-size="12" fill="#dfe6ec">${n*2}</text>`).join('')}
 <text x="205" y="160" font-family="Arial" font-weight="700" font-size="74" fill="#fff" text-anchor="middle">N</text><text x="205" y="188" font-family="Arial" font-size="15" fill="#9fb0bd" text-anchor="middle">km/h</text>
 ${[['ENG',96],['DTC',124],['ABS',152]].map(([s,y])=>`<rect x="318" y="${y-14}" width="68" height="20" rx="3" fill="${s==='DTC'?'#d3202e':'#24303a'}"/><text x="352" y="${y+1}" font-family="Arial" font-weight="700" font-size="13" fill="#fff" text-anchor="middle">${s}</text>`).join('')}
 <text x="20" y="226" font-family="Arial" font-size="14" fill="#9fb0bd">00:07:07</text><text x="380" y="226" font-family="Arial" font-size="14" fill="#9fb0bd" text-anchor="end">RACE PRO</text></svg>`}
const b=await chromium.launch({channel:'chrome'}).catch(()=>chromium.launch({channel:'msedge'})),out=process.argv[2];fs.mkdirSync(out,{recursive:true})
for(const [n,s,w,h] of [['lato_dx',side(1),1960,1200],['lato_sx',side(0),1960,1200],['fronte',front(),1000,1350],['numero',num(),640,384],['tft',tft(),800,480]]){const p=await b.newPage({viewport:{width:w,height:h}});await p.setContent('<body style="margin:0">'+s);await p.screenshot({path:out+'/'+n+'.png'});await p.close()}
await b.close()
