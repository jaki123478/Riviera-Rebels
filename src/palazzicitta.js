import * as T from 'three';
import {bx,cy,pl,tex,std,tiled} from './cantiere.js';
import {qui} from './luogo.js';
import {lati,facciata,falde,comignolo,insegna,angolo} from './palazzi.js';

// Materiali condivisi fra edifici dello stesso quartiere.
const cache=new WeakMap();
function materiali(K,M){
 if(cache.has(M))return cache.get(M);
 const colori=new Map(),finestre=new Map();
 function tinta(c){
  if(!colori.has(c)){
   const m=M.intonaco.clone();
   m.color.set(c);
   colori.set(c,m);
  }
  return colori.get(c);
 }
 const legno=std(0x916345,.78,0),
 verde=std(0x294e3d,.76,0),
 foglia=std(0x42633a,.91,0),
 cotto=std(0xa65336,.86,0),
 crema=std(0xe4d6b8,.84,0),
 ombra=std(0x292c2c,.91,0),
 pannello=std(0x243b51,.25,.35),
 tela=[0x963c32,0x355949,0xc39954,0x435b71].map(c=>std(c,.92,0)),
 bucato=[0xe8e4d8,0x789aae,0xb66056,0xd1bb93].map(c=>std(c,.95,0));
 const acceso=K.lit(std(0xaaa18a,.32,.12,{emissive:0xffd69a}),.06,1.15);
 const mattoni=std(0xffffff,.91,0,{map:tex(512,512,c=>{
  c.fillStyle='#aa9580';c.fillRect(0,0,512,512);
  for(let j=0;j<20;j++)for(let i=-1;i<10;i++){
   let x=(i+(j%2)*.5)*51.2,y=j*25.6;
   c.fillStyle=`hsl(${13+(i*7+j*3+80)%10},36%,${38+(i*17+j*11+60)%14}%)`;
   c.fillRect(x+1,y+1,49.2,23.6);
   c.fillStyle='rgba(255,215,175,.12)';
   c.fillRect(x+2,y+2,46,2);
  }
 })});
 mattoni.map.wrapS=mattoni.map.wrapT=T.RepeatWrapping;
 // Decorazioni dipinte, con ombre e lumeggiature sullo stucco.
 function decoro(n){
  if(finestre.has(n))return finestre.get(n);
  const map=tex(512,512,c=>{
   c.clearRect(0,0,512,512);
   if(n===0){
    for(const [a,b,col] of [[7,15,'#875a36'],[4,10,'#efd59c'],[2,5,'#fff0c8']]){
     c.strokeStyle=col;c.lineWidth=b;c.strokeRect(45+a,75+a,422,403);
    }
    for(let i=0;i<5;i++){
     c.fillStyle=i%2?'#c29861':'#f3d9a1';
     c.fillRect(20+i*6,59-i*7,472-i*12,8);
    }
    c.fillStyle='#8c603b';c.beginPath();
    c.moveTo(225,45);c.lineTo(287,45);c.lineTo(275,103);c.lineTo(237,103);c.fill();
    c.fillStyle='#f9e3af';c.fillRect(239,49,34,41);
    for(let s of [1,-1]){
     c.save();c.translate(s===1?52:460,0);c.scale(s,1);
     c.strokeStyle='#e7c68c';c.lineWidth=7;
     c.beginPath();c.moveTo(0,105);c.bezierCurveTo(-55,120,-32,177,1,145);c.stroke();
     c.restore();
    }
   }else{
    c.strokeStyle='#668078';c.lineWidth=8;
    for(let s of [-1,1]){
     c.save();c.translate(256,0);c.scale(s,1);
     c.beginPath();c.moveTo(0,240);c.bezierCurveTo(100,40,130,440,256,225);c.stroke();
     for(let i=0;i<4;i++){
      c.save();c.translate(47+i*50,200+Math.sin(i*1.6)*55);
      c.rotate(i*.8);
      c.fillStyle=i%2?'#728d78':'#95a78c';
      c.beginPath();c.ellipse(0,0,17,51,.7,0,Math.PI*2);c.fill();c.restore();
     }
     c.restore();
    }
    for(let i=0;i<8;i++){
     c.save();c.translate(256,220);c.rotate(i*Math.PI/4);
     c.fillStyle='#c48b68';c.beginPath();c.ellipse(0,48,20,43,0,0,Math.PI*2);c.fill();
     c.restore();
    }
    c.fillStyle='#d9bb71';c.beginPath();c.arc(256,220,25,0,Math.PI*2);c.fill();
   }
  });
  const m=std(0xffffff,.9,0,{map,transparent:true,depthWrite:false,alphaTest:.08});
  finestre.set(n,m);return m;
 }
 const r={tinta,legno,verde,foglia,cotto,crema,ombra,pannello,tela,bucato,acceso,mattoni,decoro};
 cache.set(M,r);return r;
}

export function edificio(K,M,n,x,z,w,d,h,o={}){
 const A=materiali(K,M),E=K.e;
 const X=x-w/2,U=x+w/2,Z=z-d/2,V=z+d/2;
 const muri=lati(E,X,U,Z,V);
 const int=A.tinta(o.tinta??[0xd29b58,0xd8cfb9,0xc19776,0xe3ded3,0xe1c79f,0xbab9af][n]);
 const muro=n===2?A.mattoni:n===1?M.concio:n===5?M.pietra:int;
 const piani=Math.max(3,Math.round((h-5.3)/3.35)),quota=h-.65,passo=(quota-4.6)/piani;
 const nomi=o.nomi?.length?o.nomi:['CAFFÈ AURORA','BOTTEGA LUNA','FIORI DI VIA','CASA ROSA','FORNO NOVE','OTTICA IRIS'];
 const minuto=M.minuta||M.pietra;
 const pi=Math.PI;
 function B(P,m,x,y,z,w,h,d,ry=0,rx=0,rz=0){
  P(m,bx(w,h,d),x,y,z,ry,rx,rz);
 }
 function vaso(P,u,y,v,i){
  P(A.cotto,cy(.21,.15,.3,7),u,y+.15,v);
  P(A.foglia,cy(.17,.27,.39,7),u,y+.46,v);
  B(P,A.bucato[(i+2)%4],u+.06,y+.67,v,.23,.09,.19);
 }
 function stendino(P,u,y,v,i){
  B(P,M.ferro,u,y+1.55,v,2.1,.025,.025);
  for(let j=0;j<3;j++)
   B(P,A.bucato[(i+j)%4],u+(j-1)*.63,y+1.2+j*.035,v+.025,.51,.69-j*.07,.035,0,.07,(j-1)*.04);
 }
 function ringhiera(P,u,y,v,l,prof){
  for(let t of [.12,.99])B(P,M.ferro,u,y+t,v,l,.045,.045);
  const q=Math.ceil(l/.29);
  for(let j=0;j<=q;j++)B(P,M.ferro,u-l/2+l*j/q,y+.55,v,.029,.9,.029);
  for(let s of [-1,1]){
   B(P,M.ferro,u+s*l/2,y+.99,v-prof/2,.045,.045,prof);
   B(P,M.ferro,u+s*l/2,y+.5,v-prof/2,.03,.96,.03);
  }
 }
 let conta=n*7;
 function finestra(P,u,y,l,al,v,lit,div=2){
  B(P,A.ombra,u,y,v,l+.14,al+.15,.095);
  // ogni finestra ha il suo riquadro dei sedici disegnati: tende, riflessi e luci diverse
  const k=conta=(conta*5+3+Math.round(Math.abs(u*7+y*3)))%64,g=pl(l,al),U=g.attributes.uv;
  for(let i=0;i<4;i++)U.setXY(i,(k%4+.02+.96*U.getX(i))/4,((k>>2)%4+.02+.96*U.getY(i))/4);
  P(lit&&k%3===0?A.acceso:M.vetro,g,u,y,v+.052);
  for(let s of [-1,1]){
   B(P,M.infisso,u+s*l/2,y,v+.076,.062,al+.07,.077);
   B(P,M.infisso,u,y+s*al/2,v+.076,l,.062,.077);
  }
  for(let j=1;j<div;j++)B(P,M.infisso,u-l/2+j*l/div,y,v+.08,.055,al,.065);
  if(n!==1&&n!==5)B(P,M.infisso,u,y+al*.27,v+.083,l,.046,.06);
 }
 function terrazzo(P,u,y,l,i){
  B(P,M.pietra,u,y-.09,.61,l,.18,1.32);
  ringhiera(P,u,y,1.22,l-.12,1.19);
  if(i%3===0)vaso(P,u+l*.29,y,1,i);
  if(i%5===1)stendino(P,u,y,.83,i);
 }
 // Soletta semicircolare e parapetto continuo del razionalismo.
 function curva(P,u,y,l){
  const r=l/2;
  for(let [m,Y,al,R] of [[M.pietra,y-.1,.2,r],[int,y+.46,.91,r-.055],[M.zinco,y+.94,.07,r]]){
   const g=new T.CylinderGeometry(R,R,al,12,1,false,-pi/2,pi);
   P(m,g,u,Y,.05);
  }
 }
 function bow(P,u,y,l,al,lit){
  const a=l*.64,b=l*.18,t=.68,q=Math.hypot(b,t);
  for(let s of [-1,1]){
   const Q=qui(P,u+s*(a+b)/2,0,t/2,-s*0+s*Math.atan2(t,b));
   B(Q,M.pietra,0,y,0,q,al,.12);
   finestra(Q,0,y,q-.16,al*.64,.075,lit,1);
  }
  B(P,M.pietra,u,y,t,a,al,.14);
  finestra(P,u,y,a-.2,al*.67,t+.085,lit);
  for(let s of [-1,1])B(P,M.pietra,u,y+s*(al/2-.08),t/2,l,.16,t+.22);
 }
 function negozio(P,a,b,k,retro){
  const l=b-a;
  if(l<1.1)return;
  const count=Math.max(1,Math.round(l/4.15)),mod=l/count;
  for(let i=0;i<count;i++){
   const u=a+(i+.5)*mod,j=k+i+(retro?3:0),L=mod-.32;
   B(P,M.nero,u,1.86,.035,L,3.54,.12);
   const v=Math.min(3.2,L-.12);
   const scelta=nomi[j%nomi.length],[nomeq,quale]=Array.isArray(scelta)?scelta:[scelta,j];P(M.vetrina[quale%8],pl(v,2.4),u,1.62,.105);
   P(M.glass,pl(L-.09,2.93),u,1.65,.155);
   for(let s of [-1,1])B(P,M.ferro,u+s*(L/2-.04),1.75,.185,.085,3.4,.11);
   B(P,M.ferro,u+L*.23,1.63,.19,.055,3,.09);
   for(let Y of [.18,3.08])B(P,M.zinco,u,Y,.18,L,.09,.1);
   B(P,M.ottone,u+L*.29,1.25,.25,.032,.48,.06);
   B(P,A.verde,u,3.79,.16,L,.72,.24);
   const nome=String(nomeq);
   const pos=Punto(P,u,3.79,.31);
   if(pos&&L>1.45)insegna(K,'esterno',[nome],L-.25,.43,...pos,{giorno:.4,notte:2});
   if(j%3!==2&&L>1.8){
    const t=A.tela[j%4];
    B(P,t,u,3.17,.72,L,.07,1.27,0,.29);
    B(P,t,u,2.9,1.32,L,.24,.055);
    for(let s of [-1,1])B(P,M.ferro,u+s*(L/2-.1),2.95,.72,.033,.035,1.28,0,.12);
   }
  }
 }
 // Coordinate globali delle insegne nei due riferimenti stradali.
 function Punto(P,u,y,v){
  if(P===muri.F[0])return [x+u-(muri.F[1]+muri.F[2])/2,y,V+v,0];
  if(P===muri.D[0])return [x-u+(muri.D[1]+muri.D[2])/2,y,Z-v,pi];
 }
 for(const [indice,key] of ['F','R','D','L'].entries()){
  const [P,a,b]=muri[key],l=b-a,c=(a+b)/2;
  const front=key==='F',retro=key==='D',strada=front||retro;
  const porta=c+(o.porta||0);
  const vani=front?[{x:porta,y:0,w:2.6,h:3.4,f:0,serr:null,mostra:0}]:[];
  // un locale vero al piano terra (o.scuola): la pietra si ferma a `da`, poi intonaco con le aperture; per:[…] come i piani di sopra
  const S=front&&o.scuola,pietra=n===2||n===4?M.conci:M.pietra
  if(S)facciata(P,M,S.da,b,[{y0:0,y1:4.6,m:int,per:[3.4,3.4],vani:S.vani.map(([x,y,w,h])=>({x,y,w,h,f:0,serr:null,mostra:0,davanzale:0}))}])
  facciata(P,M,a,S?S.da:b,[{y0:0,y1:4.6,m:pietra,per:[2.6,2.6],vani}])
  facciata(P,M,a,b,[
   {y0:4.6,y1:quota,m:muro,per:n===2?[2.8,2.8]:[3.4,3.4],vani:[]},
   {y0:quota,y1:h,m:int,per:[3.4,3.4],vani:[]}
  ]);
  if(front){
   negozio(P,a+.2,porta-1.52,0,false);
   negozio(P,porta+1.52,S?S.da-.1:b-.2,4,false);
   for(let s of [-1,1])B(P,M.pietra,porta+s*1.4,1.76,.11,.2,3.52,.3);
   B(P,M.pietra,porta,3.55,.14,3,.3,.36);
   B(P,M.ottone,porta+1.43,1.4,.3,.16,.35,.035);
   B(P,M.luce,porta,3.39,.38,1.35,.055,.17);
  }else if(retro)negozio(P,a+.25,b-.25,0,true);
  else{
   const q=Math.floor(l/4.2);
   for(let i=0;i<q;i++){
    const u=a+(i+.5)*l/q;
    finestra(P,u,2.28,2.15,2.03,.055,false,3);
    B(P,M.pietra,u,1.18,.15,2.45,.15,.31);
   }
  }
  B(P,M.pietra,c,4.48,.13,l+.12,.24,.36);
  B(P,M.zinco,c,4.63,.2,l+.18,.055,.44);
  const colonne=Math.max(3,Math.round((l-1.25)/[3.65,5.6,4.55,5.35,4.25,4.3][n]));
  const campata=(l-1.25)/colonne;
  for(let r=0;r<piani;r++){
   const y=4.6+r*passo,Y=y+passo*.5;
   if(n===1||n===5){
    B(P,n===1?M.pietra:M.concio,c,y+.14,.12,l,.28,.32);
    if(n===1)B(P,A.ombra,c,Y,.055,l-1.15,passo*.59,.1);
   }
   if(n===2&&r%2===0)B(P,M.pietra,c,y+.05,.095,l,.14,.23);
   if(n===4){
    B(P,A.crema,c,y+.08,.09,l,.16,.23);
    for(let j=0;j<colonne;j++)
     P(A.decoro(4),pl(campata,.66),a+.625+(j+.5)*campata,y+passo-.34,.075);
   }
   for(let i=0;i<colonne;i++){
    const u=a+.625+(i+.5)*campata,j=i+11*r+17*indice;
    const lit=n===5?(j*13+7)%17<6:(j*7+3)%23<3;
    const bal=(i+indice)%3===1&&r<piani-1;
    if(n===0){
     const L=Math.min(1.48,campata*.44),al=bal?passo*.78:passo*.61;
     const yy=bal?y+.23+al/2:Y;
     P(A.decoro(0),pl(L+.68,al+.65),u,yy+.08,.025);
     finestra(P,u,yy,L,al,.075,lit);
     for(let s of [-1,1]){
      const t=L*.45;
      B(P,A.verde,u+s*(L/2+t/2+.11),yy,.13,t,al,.085);
      for(let f of [-1,1])B(P,A.legno,u+s*(L/2+t/2+.11),yy+f*al*.38,.18,t-.06,.04,.025);
     }
     B(P,M.pietra,u,yy-al/2-.07,.19,L+.34,.13,.39);
     if(bal&&r%2===0)terrazzo(P,u,y+.21,Math.min(2.7,campata-.3),j);
    }else if(n===1){
     finestra(P,u,Y,campata-.24,passo*.54,.13,lit,4);
     if((i===0||i===colonne-1)&&r%2===0)curva(P,u,y+.18,Math.min(3.55,campata-.35));
    }else if(n===2){
     if(i%3===1)bow(P,u,Y,campata-.55,passo,lit);
     else{
      finestra(P,u,Y,1.86,passo*.65,.07,lit);
      for(let s of [-1,1])B(P,M.pietra,u,Y+s*passo*.35,.14,2.22,.16,.33);
      if(bal||((i+r)%5===0))terrazzo(P,u,y+.21,2.78,j);
     }
    }else if(n===3){
     const L=campata-.16;
     B(P,A.ombra,u,Y,.055,L,passo-.22,.1);
     finestra(P,u,Y,L-.36,passo-.56,.14,lit,3);
     B(P,int,u,y+.03,.87,campata+.04,.25,1.86);
     B(P,int,u-L/2,Y,.89,.19,passo,1.78);
     B(P,M.glass,u,y+.68,1.69,L-.14,1.02,.04);
     B(P,M.zinco,u,y+1.2,1.7,L-.12,.06,.07);
     const s=j%2?1:-1;
     for(let f=0;f<6;f++)B(P,A.legno,u+s*(L/2-.22-f*.19),Y,1.61,.09,passo-.24,.19,.26);
     if(j%2===0)vaso(P,u-s*(L/2-.56),y+.16,1.32,j);
     if(j%7===0)stendino(P,u,y+.16,1.17,j);
    }else if(n===4){
     const al=passo*.68;
     finestra(P,u,Y-.07,1.75,al,.075,lit);
     for(let s of [-1,1]){
      B(P,A.crema,u+s*.98,Y-.07,.12,.17,al+.25,.24);
      B(P,minuto,u+s*.98,Y+al*.5,.17,.31,.2,.29);
     }
     B(P,A.crema,u,Y+al*.5+.09,.15,2.25,.15,.33);
     B(P,M.pietra,u,Y-al*.5-.16,.16,2.2,.15,.36);
     if((i+r)%3===0)terrazzo(P,u,y+.2,2.85,j);
    }else{
     finestra(P,u,Y,campata-.4,passo-.53,.085,lit,3);
     B(P,M.pietra,u-campata/2,Y,.21,.31,passo,.5);
     B(P,M.zinco,u,y+.28,.24,campata-.3,.07,.45);
    }
   }
  }
  if(n===3)B(P,int,c,quota,.83,l,.26,1.95);
  if(n===5)B(P,M.pietra,b-.625,(quota+4.6)/2,.21,.31,quota-4.6,.5);
  for(let [Y,H,D] of [[quota+.07,.16,.32],[h-.27,.24,.5],[h-.055,.11,.66]])
   B(P,n===3?int:M.pietra,c,Y,D/2-.04,l+.3,H,D);
  if(S)angolo(P,M,b,-1,.06,quota-.05,M.pietra);
  if(n===0||n===4){
   for(let s of S?[-1]:[-1,1]){
    const u=c+s*(l/2-.22);
    B(P,A.crema,u,(quota+4.6)/2,.06,.4,quota-4.6,.16);
    for(let j=0;j<piani;j++)B(P,minuto,u,4.8+j*passo,.13,.47,.21,.24);
   }
  }
  // Pluviali, collari e unità esterne sui prospetti secondari.
  const u=a+.31;
  P(M.zinco,cy(.067,.067,h-.25,8),u,h/2,.31);
  for(let j=0;j<piani;j++)B(P,M.ferro,u,5+j*passo,.29,.19,.075,.19);
  if(!front&&n!==5)for(let j=0;j<Math.min(3,piani);j++){
   const u=b-.77,y=5.28+j*passo;
   B(P,A.crema,u,y,.39,.86,.54,.42);
   P(M.ferro,cy(.192,.192,.035,10),u-.13,y,.62,0,pi/2);
   B(P,M.zinco,u+.25,y,.62,.18,.38,.04);
  }
 }
 // Copertura e volumi tecnici.
 E(M.ardesia,tiled(w,.22,d,[2,2]),x,h-.11,z);
 const tetto=n===0||n===2||n===4;
 const rialzo=tetto?Math.min(3.2,Math.min(w,d)*.13):0;
 if(tetto)E(M.coppi,falde(X-.32,U+.32,Z-.32,V+.32,h,rialzo,.15,M.coppi),0,0,0);
 else{
  for(let s of [-1,1]){
   B(E,M.pietra,x,h+.34,z+s*(d/2-.15),w,.68,.26);
   B(E,M.pietra,x+s*(w/2-.15),h+.34,z,.26,.68,d);
  }
 }
 const y=h+rialzo;
 B(E,int,x-2,y+.93,z,4.8,2.28,4.1);
 B(E,M.zinco,x-2,y+2.16,z,5.05,.17,4.35);
 B(E,M.ferro,x-2,y+.96,z+2.07,1.06,1.92,.08);
 for(let i=0;i<3;i++)B(E,M.zinco,x-3.65+i*.23,y+1.57,z+2.1,.12,.39,.07);
 for(let i=0;i<2;i++){
  const u=x+w*(i?-.29:.28),v=z-d*.19;
  comignolo(E,M,u,h+rialzo*.5,v,1.7+rialzo*.55);
 }
 const ax=x-2.7,az=z-.65;
 E(M.zinco,cy(.038,.052,3.7,7),ax,y+3.94,az);
 for(let i=0;i<2;i++){
  const Y=y+4.63+i*.87;
  B(E,M.zinco,ax,Y,az,1.85,.04,.04);
  for(let j=0;j<5;j++)B(E,M.zinco,ax-.74+j*.37,Y,az,.027,.027,.84-j*.08);
 }
 for(let i=0;i<3;i++){
  const u=x+2.2+i*1.43,v=z+.8;
  B(E,M.zinco,u,y+.34,v,1.35,.1,2.25,0,.24);
  B(E,A.pannello,u,y+.405,v,1.27,.045,2.17,0,.24);
  for(let j=-1;j<=1;j++)B(E,M.zinco,u,y+.44-j*.125,v+j*.51,1.28,.018,.024,0,.24);
 }
 if(!tetto){
  for(let i=0;i<3;i++){
   const u=x+2.5+i*1.65,v=z-4.2;
   B(E,M.zinco,u,h+.55,v,1.34,1.1,1.46);
   E(M.ferro,cy(.46,.46,.07,12),u,h+1.13,v);
   for(let j=0;j<4;j++)B(E,M.ferro,u,h+.3+j*.16,v+.74,1.1,.055,.045);
  }
 }
 // Torretta liberty con tamburo finestrato e cuspide in rame.
 if(n===4){
  const u=U-2.65,v=V-2.65,r=2.42;
  E(int,cy(r,r,4.8,12),u,h+1.88,v);
  for(let i=0;i<12;i++){
   const a=i*pi/6,Q=qui(E,u+Math.sin(a)*r,0,v+Math.cos(a)*r,a);
   finestra(Q,0,h+2.84,.77,1.93,.035,false,1);
  }
  for(let Y of [h+.42,h+4.16])E(M.pietra,cy(2.65,2.65,.24,12),u,Y,v);
  E(A.verde,cy(.51,2.68,2.71,12),u,h+5.61,v);
  E(M.ottone,cy(.055,.54,1.35,12),u,h+7.61,v);
 }
}
