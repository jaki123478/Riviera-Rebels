import {rb,bx,cy,pl,tex,std,tiled} from './cantiere.js';
import {piano,qui} from './luogo.js';
import * as Ar from './arredoandrone.js';

// Quattro androni, dalla casa genovese al condominio contemporaneo.
const stili=[
  [0xeadcc1,0x446156,0xeee4cd,0x373f39,0x855536,0xb99859],
  [0xe8dfce,0xbca98a,0xd7c9ae,0x746550,0x725039,0xb79859],
  [0xe7d9be,0x795237,0xb9a58b,0x593f34,0x70442c,0xa7814d],
  [0xd6d2c8,0x96948d,0xb5b3aa,0x484b48,0xb18759,0x414643]
];

const portineria=n=>n===0||n===2;

export const INGOMBRI=stili.map((_,n)=>[
  [-3.46,-5.5,.06,5.5],[3.46,-5.5,.06,5.5],
  [-2.35,.06,1.05,.06],[2.35,.06,1.05,.06],
  [0,-11.06,3.4,.06],
  [-1.68,-9.82,1.72,1.18],[1.72,-9.82,1.68,1.18],
  [-3.19,-1.25,.21,.87],[3.25,-1.05,.15,.45],
  [-2.99,-3.23,.41,1.05],[3.05,-2.86,.35,1.06],
  [3.25,-4.78,.15,.66],[-2.99,-.35,.32,.32],
  [2.91,-5.87,.42,.42],[-2.98,-8.13,.37,.37],
  [2.98,-8.13,.37,.37],
  ...(portineria(n)?[[-2.58,-5.68,.78,1.12]]:[[-3.08,-5.65,.32,.89]])
]);

export const SEDUTE=stili.map(()=>[
  [-2.91,-3.69,270,.46],[-2.91,-2.77,270,.46]
]);

export const GENTE=stili.map((_,n)=>portineria(n)?
  [[-2.94,-5.68,270,'portiere'],[1.46,-4.65,270,'residente']]:
  [[-2.02,-1.45,90,'residente']]);

function finitura(n,tipo,col){
  const map=tex(512,512,c=>{
    let s=171+n*391+tipo*77;
    const r=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
    c.fillStyle='#'+col.toString(16).padStart(6,'0');
    c.fillRect(0,0,512,512);
    const segno=(a,b,d,e,color,w)=>{
      c.strokeStyle=color;c.lineWidth=w;c.beginPath();
      c.moveTo(a,b);c.lineTo(d,e);c.stroke();
    };
    if(tipo===2){
      // Impiallacciatura con venatura verticale.
      for(let i=0;i<650;i++){
        const x=r()*512;
        c.strokeStyle=r()<.5?'rgba(42,19,6,.12)':'rgba(255,218,162,.09)';
        c.lineWidth=.2+r()*1.8;c.beginPath();c.moveTo(x,0);
        c.bezierCurveTo(x+15*r(),150,x-12*r(),380,x,512);c.stroke();
      }
      for(let x=0;x<512;x+=128)segno(x,0,x,512,'#38231355',2);
    }else if(n===2&&tipo===0){
      // Graniglia alla milanese.
      const colori=['#f2e7d2','#705c49','#94816a','#52473d','#d5c3a9','#b38769'];
      for(let i=0;i<6400;i++){
        const x=r()*512,y=r()*512,a=r()*4+.45;
        c.fillStyle=colori[Math.floor(r()*colori.length)];
        c.beginPath();
        for(let j=0;j<5;j++){
          const t=j*1.257,b=a*(.6+r()*.65);
          c.lineTo(x+Math.cos(t)*b,y+Math.sin(t)*b);
        }
        c.closePath();c.fill();
      }
    }else if(n===0){
      for(let i=0;i<32;i++){
        let x=r()*850-170;
        c.strokeStyle=i%3?'rgba(91,83,68,.10)':'rgba(255,255,255,.25)';
        c.lineWidth=.4+r()*2;c.beginPath();c.moveTo(x,0);
        for(let y=0;y<=530;y+=8){
          x+=r()*13-4;c.lineTo(x,y);
        }
        c.stroke();
      }
    }else if(n===1){
      for(let i=0;i<3000;i++){
        const x=r()*512,y=r()*512;
        segno(x,y,x+r()*35,y+r()*1.4,'rgba(88,63,38,.10)',r()*1.6);
      }
    }
    for(let i=0;i<22000;i++){
      c.fillStyle=r()<.5?'rgba(0,0,0,.045)':'rgba(255,255,255,.065)';
      c.fillRect(r()*512,r()*512,r()*2+.3,r()*2+.3);
    }
    if(tipo===0&&n!==2){
      const passo=n===0?128:256;
      for(let a=0;a<512;a+=passo){
        segno(a,0,a,512,'rgba(55,45,34,.32)',1.5);
        segno(0,a,512,a,512,'rgba(55,45,34,.32)',1.5);
      }
    }
  });
  map.wrapS=map.wrapT=1000;
  return std(0xffffff,tipo===0?(n===3?.48:.23):.57,0,{map});
}

function affresco(){
  const map=tex(1024,1024,c=>{
    const g=c.createRadialGradient(512,512,45,512,512,690);
    g.addColorStop(0,'#a9c5c6');g.addColorStop(.64,'#c9d4c7');
    g.addColorStop(1,'#e1c99f');c.fillStyle=g;c.fillRect(0,0,1024,1024);
    let s=47;
    const r=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
    for(let k=0;k<23;k++){
      const x=r()*1024,y=r()*1024;
      for(let j=0;j<13;j++){
        c.fillStyle='rgba(255,245,219,.13)';c.beginPath();
        c.ellipse(x+r()*130-65,y+r()*48-24,20+r()*75,8+r()*32,0,0,Math.PI*2);c.fill();
      }
    }
    c.translate(512,512);
    for(const [a,b,w,col] of [[462,448,18,'#b49764'],[445,431,6,'#f1deb3'],
      [419,405,3,'#93794d'],[130,130,13,'#c29d60'],[107,107,5,'#f5e1b4']]){
      c.strokeStyle=col;c.lineWidth=w;c.beginPath();
      c.ellipse(0,0,a,b,0,0,Math.PI*2);c.stroke();
    }
    for(let i=0;i<48;i++){
      c.rotate(Math.PI/24);
      c.fillStyle=i%2?'#9a8159':'#d7ba82';c.beginPath();
      c.ellipse(0,380,8,24,.52,0,Math.PI*2);c.fill();
      c.beginPath();c.ellipse(0,79,6,24,.3,0,Math.PI*2);c.fill();
    }
    for(let i=0;i<4;i++){
      c.rotate(Math.PI/2);c.save();c.translate(377,377);
      for(let j=0;j<9;j++){
        c.rotate(Math.PI*2/9);c.fillStyle='#b59461';c.beginPath();
        c.ellipse(0,34,11,30,.27,0,Math.PI*2);c.fill();
      }
      c.restore();
    }
  });
  return std(0xffffff,.86,0,{map});
}

function targa(testo,col='#f4e3bc',fondo='#514133'){
  const map=tex(512,128,c=>{
    c.fillStyle=fondo;c.fillRect(0,0,512,128);
    c.strokeStyle=col;c.lineWidth=3;c.strokeRect(7,7,498,114);
    c.fillStyle=col;c.font='500 50px Georgia';c.textAlign='center';
    c.textBaseline='middle';c.fillText(testo,256,66,472);
  });
  return std(0xffffff,.44,.12,{map});
}

export function androne(K,M,O,A,V,n,h=3.9){
  n=((n%4)+4)%4;
  const [intonaco,zoccolo,pav,fascia,legno,metallo]=stili[n];
  const I=K.i,pi=Math.PI,q=pi/2;
  const muro=std(intonaco,.84,0),base=finitura(n,1,zoccolo);
  const suolo=finitura(n,0,pav),noce=finitura(n,2,legno);
  const bordo=std(fascia,.31,.05),profilo=std(metallo,.26,.68);
  const crema=std(0xf1e8d5,.72,0),gomma=std(0x282925,.77,0);
  const acciaio=std(0x999c99,.32,.75),scuro=std(0x343936,.38,.48);
  const vetro=std(0xb3c9c4,.12,.08,{transparent:true,opacity:.27,depthWrite:false});
  const opale=K.lit(std(0xffefd0,.31,0,{emissive:0xffdc9e}),.35,1.65);
  const og=(fn,x,y,z,ry=0,...a)=>K.arreda(I,fn,A,x,y,z,ry,...a);
  const cub=(m,w,a,d,x,y,z,ry=0)=>I(m,bx(w,a,d),x,y,z,ry);
  const lastra=(m,w,a,d,x,y,z,ry=0)=>I(m,tiled(w,a,d,[1.6,1.6]),x,y,z,ry);
  const scritta=(testo,w,x,y,z,ry=0)=>I(targa(testo),pl(w,w/4),x,y,z,ry);

  // Pavimento lucidato e doppia bordura a filo.
  K.pavimento(piano([[-3.4,3.4,-11,0]],0,[2.4,2.4]),suolo);
  for(const s of [-1,1]){
    cub(bordo,.15,.006,10.96,s*2.99,.003,-5.5);
    cub(profilo,.018,.008,10.96,s*2.86,.004,-5.5);
    cub(bordo,1.55,.006,.15,s*2.17,.003,-.39);
  }
  for(const z of [-8.39,-10.65])cub(bordo,5.96,.006,.15,0,.003,z);
  if(n===0){
    for(let j=0;j<6;j++)for(const s of [-1,1]){
      const z=-1.24-j*1.27;
      cub(bordo,.22,.009,.22,s*1.99,.005,z,pi/4);
      cub(crema,.105,.011,.105,s*1.99,.006,z,pi/4);
    }
  }
  og(Ar.tappeto,0,.012,-.88,0,2.25,1.28);

  // Pareti perimetrali. Luce netta del portone 2,60 x 3,40.
  for(const s of [-1,1]){
    cub(muro,.16,h,11,s*3.48,h/2,-5.5);
    cub(muro,2.1,h,.16,s*2.35,h/2,.08);
    cub(base,2.1,1.06,.045,s*2.35,.53,-.0225);
    cub(bordo,2.1,.15,.078,s*2.35,.075,-.039);
    cub(profilo,2.1,.033,.074,s*2.35,1.075,-.037);
    cub(n===3?noce:base,.12,3.4,.105,s*1.36,1.7,-.0525);
  }
  if(h>3.4)cub(muro,2.6,h-3.4,.16,0,3.4+(h-3.4)/2,.08);
  cub(base,2.84,.12,.105,0,3.46,-.0525);
  cub(muro,6.8,h,.16,0,h/2,-11.08);

  const alto=n===2?1.32:n===3?1.15:1.08;
  for(const s of [-1,1]){
    const ry=-s*q;
    for(const [z,L] of [[-3.18,6.36],[-8.12,1.04],[-9.82,2.36]]){
      const P=qui(I,s*3.4,0,z,ry);
      P(n>=2?noce:base,tiled(L,alto,.054,[1.5,1.5]),0,alto/2,.027);
      P(bordo,bx(L,.15,.089),0,.075,.0445);
      P(profilo,bx(L,.032,.09),0,alto+.012,.045);
      if(n===2){
        og(Ar.boiserie,s*3.33,0,z,ry,L,alto);
      }else if(n===3){
        const N=Math.floor(L/.105);
        for(let j=0;j<N;j++)
          P(noce,bx(.034,alto-.18,.026),-L/2+(j+.5)*L/N,alto/2+.065,.065);
      }else{
        const N=Math.max(1,Math.round(L/.88));
        for(let j=1;j<N;j++)P(bordo,bx(.009,alto-.16,.006),-L/2+j*L/N,alto/2+.075,.057);
      }
    }
    // Portoncini degli appartamenti con mostrine e numero.
    og(Ar.porta_interna,s*3.34,0,-6.98,ry,n);
    const P=qui(I,s*3.4,0,-6.98,ry);
    for(const a of [-1,1])P(n===1?base:noce,bx(.085,2.42,.12),a*.585,1.21,.06);
    P(n===1?base:noce,bx(1.255,.095,.12),0,2.445,.06);
    P(targa(s<0?'INT. 1':'INT. 2'),pl(.36,.09),0,2.62,.023);
    P(profilo,rb(.075,.135,.028,.009),.74,1.28,.092);
    P(crema,cy(.022,.022,.015,12),.74,1.28,.114,0,q);
    for(const [y,w,a] of [[h-.095,.18,.19],[h-.215,.115,.065],[h-.276,.07,.032]])
      cub(n===3?noce:crema,w,a,11,s*(3.4-w/2),y,-5.5);
    if(n===1||n===0){
      for(const z of [-.24,-4.46,-8.51]){
        lastra(base,.12,h-.28,.24,s*3.34,(h-.28)/2,z);
        cub(bordo,.17,.22,.33,s*3.315,.11,z);
        cub(crema,.19,.115,.36,s*3.305,h-.33,z);
      }
    }
  }

  // Intradosso, volta dipinta e apparecchi di illuminazione.
  cub(n===3?base:crema,6.8,.14,11,0,h+.07,-5.5);
  if(n===0){
    const dipinto=affresco();
    for(let j=0;j<2;j++){
      const z=-2.2-j*4.25;
      I(dipinto,pl(5.33,3.94),0,h-.014,z,0,q);
      for(const s of [-1,1]){
        cub(profilo,.032,.035,3.99,s*2.68,h-.025,z);
        cub(profilo,5.38,.035,.032,0,h-.025,z+s*1.985);
      }
    }
    // Raccordo curvo della volta alle pareti.
    for(const s of [-1,1])for(let j=0;j<10;j++){
      const a=(j+.5)*q/10;
      I(crema,bx(.115,.055,8.65),s*(2.68+.72*Math.sin(a)),
        h-.72+.72*Math.cos(a)-.035,-4.325,0,0,-s*a);
    }
    for(const z of [-.12,-4.32,-8.55])cub(crema,5.58,.095,.14,0,h-.055,z);
  }else if(n===3){
    for(let i=0;i<27;i++)cub(noce,.054,.105,8.54,(i-13)*.215,h-.055,-4.32);
    for(const s of [-1,1])cub(opale,.035,.025,8.36,s*2.55,h-.119,-4.32);
  }else{
    for(const x of [-2.8,-1.4,0,1.4,2.8])cub(n===2?noce:crema,.086,.092,8.54,x,h-.046,-4.32);
    for(let j=0;j<5;j++)cub(n===2?noce:crema,5.68,.105,.09,0,h-.052,-.08-j*2.12);
  }
  for(const z of [-2.15,-6.36]){
    if(n===0||n===2)og(Ar.lampadario,0,h-.105,z,0,.72);
    else{
      I(profilo,cy(.36,.36,.078,40),0,h-.15,z);
      I(opale,cy(.318,.318,.105,40),0,h-.22,z);
      I(profilo,cy(.054,.054,.018,20),0,h-.279,z);
    }
  }
  for(const s of [-1,1])for(const z of [-1.33,-5.25,-8.04]){
    if(n!==3)og(Ar.applique,s*3.28,2.27,z,-s*q);
    else{
      cub(scuro,.075,.46,.115,s*3.34,2.25,z);
      cub(opale,.044,.39,.082,s*3.28,2.25,z);
    }
  }

  // Posta, citofono e avvisi condominiali.
  og(Ar.cassette,-3.28,.83,-1.31,q,18);
  og(Ar.citofono,3.3,1.29,-.94,-q);
  og(Ar.bacheca,3.29,1.02,-4.78,-q);
  og(Ar.specchio,-3.28,1.05,-3.23,q,1.53,1.12);
  og(Ar.panca,-2.99,0,-3.23,q,1.92);
  if(portineria(n)){
    og(Ar.portiere,-2.56,0,-5.58,q);
    scritta('PORTINERIA',1.04,-3.29,2.57,-5.58,q);
  }else{
    og(Ar.pianta,-3.01,0,-5.7,0,1.62);
    scritta('CONDOMINIO',1.12,-3.31,2.14,-5.67,q);
  }
  for(const [x,z,a] of [[2.93,-5.83,1.55],[-2.96,-8.08,1.26],[2.96,-8.08,1.35]])
    og(Ar.pianta,x,0,z,0,a);

  // Fondo: vano ascensore e scala protetta dalla porta vetrata.
  const riv=n===2?noce:base;
  lastra(riv,3.38,h,.16,1.71,h/2,-8.76);
  cub(muro,.15,h,2.3,.02,h/2,-9.85);
  og(n===0?Ar.ascensore_antico:Ar.ascensore,1.64,0,-8.62,0);
  scritta('ASCENSORE',.91,1.64,2.85,-8.664);
  for(const x of [.21,3.18]){
    cub(bordo,.12,h-.22,.13,x,(h-.22)/2,-8.62);
    cub(profilo,.022,h-.26,.018,x,(h-.26)/2,-8.547);
  }
  cub(bordo,3.36,.16,.12,1.71,h-.17,-8.62);
  const cx=-1.69;
  for(const x of [-3.11,-.27])lastra(riv,.56,h,.16,x,h/2,-8.76);
  if(h>2.86)lastra(riv,2.28,h-2.86,.16,cx,2.86+(h-2.86)/2,-8.76);
  const telaio=n===0?profilo:scuro;
  for(const x of [-2.82,cx,-.56])cub(telaio,.065,2.86,.09,x,1.43,-8.655);
  for(const y of [.055,.98,2.31,2.825])cub(telaio,2.32,.065,.09,cx,y,-8.655);
  for(const x of [-2.255,-1.125]){
    cub(vetro,1.06,2.21,.018,x,1.155,-8.655);
    cub(vetro,1.06,.45,.018,x,2.565,-8.655);
    cub(telaio,1.06,.13,.048,x,.145,-8.625);
    const man=x<cx?cx-.14:cx+.14;
    cub(profilo,.034,.42,.045,man,1.14,-8.55);
    for(const y of [.96,1.32])cub(profilo,.034,.034,.105,man,y,-8.595);
  }
  scritta('SCALE',.65,cx,2.57,-8.635);
  for(let j=0;j<8;j++){
    const a=(j+1)*.171,z=-8.88-j*.265;
    lastra(base,2.31,a,.265,cx,a/2,z);
    cub(bordo,2.33,.031,.286,cx,a+.015,z);
    cub(profilo,2.3,.011,.02,cx,a+.032,z+.116);
  }
  for(const x of [-2.91,-.47]){
    for(let j=0;j<8;j++)I(telaio,cy(.016,.016,.9,10),x,(j+1)*.171+.47,-8.88-j*.265);
    I(noce,rb(.064,.065,2.48,.022),x,1.68,-9.81,0,.573);
  }
  cub(opale,.75,.055,.22,cx,h-.08,-9.91);
  cub(base,3.22,.96,.045,cx,.48,-10.975);

  // Due biciclette appoggiate alla parete, ruote a raggi.
  function bici(x,z,vernice,verso){
    const P=qui(I,x,0,z,verso*q);
    const tubo=(m,x1,y1,x2,y2,r=.016,d=0)=>{
      const dx=x2-x1,dy=y2-y1;
      P(m,cy(r,r,Math.hypot(dx,dy),10),(x1+x2)/2,(y1+y2)/2,d,0,0,-Math.atan2(dx,dy));
    };
    for(const u of [-.55,.55]){
      for(let j=0;j<32;j++){
        const a=j*pi/16,b=(j+1)*pi/16;
        tubo(gomma,u+.322*Math.cos(a),.345+.322*Math.sin(a),u+.322*Math.cos(b),.345+.322*Math.sin(b),.023);
        tubo(acciaio,u+.296*Math.cos(a),.345+.296*Math.sin(a),u+.296*Math.cos(b),.345+.296*Math.sin(b),.009);
        if(j%2===0)tubo(acciaio,u,.345,u+.296*Math.cos(a),.345+.296*Math.sin(a),.0025);
      }
      P(acciaio,cy(.031,.031,.105,12),u,.345,0,0,q);
    }
    for(const [a,b,c,d] of [[-.55,.345,-.15,.78],[-.55,.345,.015,.305],
      [-.15,.78,.015,.305],[-.15,.78,.365,.775],[.015,.305,.365,.775],
      [.365,.775,.55,.345]])tubo(vernice,a,b,c,d,.019);
    tubo(acciaio,-.15,.78,-.19,.905,.014);
    P(gomma,rb(.246,.055,.148,.025),-.2,.92,0);
    tubo(acciaio,.365,.775,.327,1.006,.015);
    P(acciaio,cy(.014,.014,.48,10),.327,1.006,0,0,q);
    for(const s of [-1,1])P(gomma,cy(.022,.022,.103,10),.327,1.006,s*.195,0,q);
    P(scuro,cy(.094,.094,.024,20),.015,.305,.045,0,q);
    tubo(scuro,-.55,.345,.015,.39,.006,.052);
    tubo(scuro,-.55,.345,.015,.22,.006,.052);
    tubo(acciaio,-.06,.19,.09,.42,.012,.08);
    for(const s of [-1,1])P(gomma,bx(.085,.021,.075),.015+s*.075,.305+s*.115,.105*s);
    P(profilo,cy(.039,.039,.05,12),.435,.773,0,0,0,-q);
    P(crema,cy(.032,.032,.012,12),.466,.773,0,0,0,-q);
  }
  bici(3.13,-2.78,std(0x456053,.36,.44),1);
  bici(2.82,-2.97,std(0x803e32,.37,.42),-1);

  // Portaombrelli in metallo traforato e manici ricurvi.
  const ux=-2.94,uz=-.4;
  I(profilo,cy(.195,.18,.045,24),ux,.024,uz);
  for(let j=0;j<16;j++){
    const a=j*pi/8;
    I(profilo,cy(.007,.007,.47,8),ux+.177*Math.cos(a),.255,uz+.177*Math.sin(a));
    I(profilo,bx(.073,.029,.017),ux+.177*Math.cos(a),.49,uz+.177*Math.sin(a),q-a);
  }
  for(let j=0;j<3;j++){
    const x=ux+(j-1)*.089,z=uz+(j===1?.069:-.04),a=.78+j*.058;
    const tela=[scuro,std(0x633333,.73,0),std(0x344653,.72,0)][j];
    I(tela,cy(.053,.012,.57,9),x,.355,z);
    I(noce,cy(.011,.011,a-.56,9),x,(a+.56)/2,z);
    for(let k=0;k<10;k++){
      const t=(k+.5)*pi/10;
      I(noce,cy(.012,.012,.017,8),x+.046*(1-Math.cos(t)),a+.046*Math.sin(t),z,0,0,-t);
    }
  }
}
