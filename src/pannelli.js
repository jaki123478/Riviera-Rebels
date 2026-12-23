const VERDE='#006b3f', BLU='#0a4a9b', BIANCO='#ffffff', NERO='#101010', MARRONE='#6b3a1e';
const FONT="'Barlow Condensed',Cond,'Arial Narrow',Arial";
const COLORI={autostrada:VERDE,extraurbana:BLU,citta:BIANCO,turistico:MARRONE};

function inizio(c,x,y,w,h){
  if(!(w>0&&h>0))return false;
  c.save();
  c.translate(x,y);
  c.beginPath();
  c.rect(0,0,w,h);
  c.clip();
  c.shadowBlur=0;
  c.shadowOffsetX=0;
  c.shadowOffsetY=0;
  c.shadowColor='transparent';
  c.globalAlpha=1;
  c.globalCompositeOperation='source-over';
  c.filter='none';
  c.setLineDash([]);
  c.lineJoin='round';
  c.lineCap='round';
  c.textAlign='left';
  c.textBaseline='alphabetic';
  c.direction='ltr';
  if('letterSpacing' in c)c.letterSpacing='0px';
  return true;
}

function rett(c,x,y,w,h,r){
  r=Math.max(0,Math.min(r,w/2,h/2));
  c.beginPath();
  c.moveTo(x+r,y);
  c.lineTo(x+w-r,y);
  c.arcTo(x+w,y,x+w,y+r,r);
  c.lineTo(x+w,y+h-r);
  c.arcTo(x+w,y+h,x+w-r,y+h,r);
  c.lineTo(x+r,y+h);
  c.arcTo(x,y+h,x,y+h-r,r);
  c.lineTo(x,y+r);
  c.arcTo(x,y,x+r,y,r);
  c.closePath();
}

function fondo(c,w,h,tipo){
  const u=Math.min(w,h), urbano=tipo==='citta';
  const fg=urbano?NERO:BIANCO;
  const r=u*.055, b=u*(urbano?.012:.018), i=u*(urbano?.012:.035);
  rett(c,0,0,w,h,r);
  c.fillStyle=COLORI[tipo]||BLU;
  c.fill();
  rett(c,i,i,w-2*i,h-2*i,Math.max(0,r-i*.65));
  c.strokeStyle=fg;
  c.lineWidth=b;
  c.stroke();
  return fg;
}

function maiuscolo(t){
  return String(t??'').trim().toUpperCase();
}

function carattere(c,s){
  c.font=`600 ${s}px ${FONT}`;
}

function misura(c,t,s){
  carattere(c,s);
  const m=c.measureText(maiuscolo(t));
  return Math.max(m.width,(m.actualBoundingBoxLeft||0)+(m.actualBoundingBoxRight||0));
}

// Adatta il corpo alla larghezza e all'altezza effettiva dei glifi.
function testo(c,t,x,y,w,h,colore,allinea='left',massimo=h*1.12){
  t=maiuscolo(t);
  if(!t||!(w>0&&h>0&&massimo>0))return;
  carattere(c,100);
  const m=c.measureText(t);
  const a=m.actualBoundingBoxAscent||74;
  const d=m.actualBoundingBoxDescent||0;
  const l=m.actualBoundingBoxLeft||0;
  const r=m.actualBoundingBoxRight||m.width;
  const larg=Math.max(m.width,l+r,1);
  const s=Math.min(massimo,100*w/larg,100*h/Math.max(1,a+d))*.985;
  if(!(s>0))return;
  carattere(c,s);
  const q=c.measureText(t);
  const asc=q.actualBoundingBoxAscent||s*.74;
  const desc=q.actualBoundingBoxDescent||0;
  const sx=q.actualBoundingBoxLeft||0;
  const dx=q.actualBoundingBoxRight||q.width;
  let px=x+Math.max(0,sx);
  if(allinea==='center')px=x+(w-dx+sx)/2;
  else if(allinea==='right')px=x+w-dx;
  c.save();
  c.beginPath();
  c.rect(x,y,w,h);
  c.clip();
  c.fillStyle=colore;
  c.fillText(t,px,y+(h+asc-desc)/2,w);
  c.restore();
}

// Sagoma della freccia con asta uniforme e punta a spalle nette.
function freccia(c,x,y,s,verso,colore){
  if(!(s>0))return;
  const ang=verso==='sinistra'?-Math.PI/2:
    verso==='destra'?Math.PI/2:verso==='obliqua'?Math.PI/4:0;
  c.save();
  c.translate(x,y);
  c.rotate(ang);
  const k=verso==='obliqua'?s*1.08:s;
  c.scale(k,k);
  c.beginPath();
  c.moveTo(0,-.5);
  c.lineTo(.365,-.105);
  c.lineTo(.245,.015);
  c.lineTo(.105,-.145);
  c.lineTo(.105,.5);
  c.lineTo(-.105,.5);
  c.lineTo(-.105,-.145);
  c.lineTo(-.245,.015);
  c.lineTo(-.365,-.105);
  c.closePath();
  c.fillStyle=colore;
  c.fill();
  c.restore();
}

function scudo(c,t,x,y,w,h,europeo=false){
  if(!(w>0&&h>0))return;
  const u=Math.min(w,h),b=u*.055,i=b*.65;
  c.save();
  if(europeo){
    rett(c,x+i,y+i,w-2*i,h-2*i,u*.055);
  }else{
    const a=Math.min(w*.2,h*.245);
    c.beginPath();
    c.moveTo(x+a,y+i);
    c.lineTo(x+w-a,y+i);
    c.lineTo(x+w-i,y+a);
    c.lineTo(x+w-i,y+h-a);
    c.lineTo(x+w-a,y+h-i);
    c.lineTo(x+a,y+h-i);
    c.lineTo(x+i,y+h-a);
    c.lineTo(x+i,y+a);
    c.closePath();
  }
  c.fillStyle=VERDE;
  c.fill();
  c.strokeStyle=BIANCO;
  c.lineWidth=b;
  c.lineJoin='round';
  c.stroke();
  testo(c,t,x+w*.12,y+h*.14,w*.76,h*.72,BIANCO,'center',h*.86);
  c.restore();
}

export function pannello(c,x,y,w,h,d={}){
  if(!inizio(c,x,y,w,h))return;
  try{
    d=d||{};
    const tipo=d.tipo||'extraurbana';
    const fg=fondo(c,w,h,tipo);
    const u=Math.min(w,h),p=u*.079;
    const sx=p,dx=w-p,larg=dx-sx;
    const righe=Array.isArray(d.righe)?d.righe:[];
    const n=righe.length;
    const banda=!!(d.testata||d.distanza);
    const targhe=!!(d.sigla||d.europa);
    let alto=p;
    const basso=h-p;

    // Fascia superiore e sigle stradali.
    if(banda||targhe){
      const utile=basso-alto;
      const bh=n?Math.min(utile*.34,utile/(n+.78)*.84):utile;
      const cy=alto+bh/2;
      const gap=Math.min(bh*.16,larg*.028);
      let a=sx,z=dx;
      const nt=Number(!!d.sigla)+Number(!!d.europa);
      if(nt){
        const limite=larg*(banda?.38:1);
        const rapporto=(d.sigla?1.38:0)+(d.europa?1.65:0);
        const th=Math.min(bh*.88,(limite-gap*(nt-1))/rapporto);
        const tw=th*rapporto+gap*(nt-1);
        if(!banda)a=sx+(larg-tw)/2;
        if(d.sigla){
          scudo(c,d.sigla,a,cy-th/2,th*1.38,th);
          a+=th*1.38+gap;
        }
        if(d.europa){
          scudo(c,d.europa,a,cy-th/2,th*1.65,th,true);
          a+=th*1.65+gap;
        }
      }
      if(banda){
        const spazio=Math.max(0,z-a);
        if(d.distanza){
          const dw=d.testata?
            Math.min(spazio*.46,misura(c,d.distanza,bh*.88)+gap):spazio;
          testo(c,d.distanza,z-dw,alto+bh*.1,dw,bh*.8,fg,'right',bh*.91);
          z-=dw+gap;
        }
        if(d.testata){
          testo(c,d.testata,a,alto+bh*.1,z-a,bh*.8,fg,'left',bh*.91);
        }
      }
      alto+=bh;
      if(n){
        const sp=Math.min(u*.036,(basso-alto)*.085);
        if(banda){
          c.beginPath();
          c.moveTo(sx,alto+sp*.5);
          c.lineTo(dx,alto+sp*.5);
          c.strokeStyle=fg;
          c.lineWidth=Math.min(u*.014,bh*.065);
          c.stroke();
        }
        alto+=sp;
      }
    }
    if(!n)return;

    const rh=(basso-alto)/n;
    const arr=Math.min(rh*.72,larg*.19);
    const gap=Math.min(rh*.15,larg*.027);
    let sin=false,des=false,km=0;
    for(const r of righe){
      const v=(typeof r==='object'&&r?r.freccia:null)||d.freccia;
      if(v==='sinistra')sin=true;
      else if(v)des=true;
      if(r&&typeof r==='object'&&r.km!=null&&String(r.km).trim()){
        km=Math.max(km,misura(c,r.km,rh*.65));
      }
    }
    // Colonne comuni per mantenere allineate destinazioni e distanze.
    const tx=sx+(sin?arr+gap:0);
    const fine=dx-(des?arr+gap:0);
    km=Math.min(km,(fine-tx)*.31);
    const tw=fine-tx-(km?km+gap:0);
    for(let i=0;i<n;i++){
      const r=righe[i];
      const obj=r&&typeof r==='object';
      const t=obj?r.t:r;
      const v=(obj?r.freccia:null)||d.freccia;
      const cy=alto+(i+.5)*rh;
      if(v){
        freccia(c,v==='sinistra'?sx+arr/2:dx-arr/2,cy,arr,v,fg);
      }
      testo(c,t,tx,cy-rh*.365,tw,rh*.73,fg,'left',rh*.84);
      if(obj&&r.km!=null&&km){
        testo(c,r.km,fine-km,cy-rh*.31,km,rh*.62,fg,'right',rh*.65);
      }
    }
  }finally{
    c.restore();
  }
}

// Braccio radiale con punta piena raccordata all'asta.
function braccio(c,cx,cy,ang,r,len,b,colore){
  c.save();
  c.translate(cx,cy);
  c.rotate(ang);
  const punta=Math.min(b*2.35,(len-r)*.58);
  const spalla=Math.min(b*1.28,punta*.72);
  const base=len-punta;
  c.beginPath();
  c.moveTo(-b/2,-r+b*.35);
  c.lineTo(-b/2,-base);
  c.lineTo(-spalla,-base);
  c.lineTo(0,-len);
  c.lineTo(spalla,-base);
  c.lineTo(b/2,-base);
  c.lineTo(b/2,-r+b*.35);
  c.closePath();
  c.fillStyle=colore;
  c.fill();
  c.restore();
}

export function rotatoriaPreavviso(c,x,y,w,h,d={}){
  if(!inizio(c,x,y,w,h))return;
  try{
    d=d||{};
    const tipo=d.fondo==='citta'?'citta':'extraurbana';
    const fg=fondo(c,w,h,tipo);
    const u=Math.min(w,h),p=u*.08;
    const cx=w*.5,cy=h*.555;
    const r=u*.135,b=u*.046;
    const verticale=Math.min(h*.305,u*.36);
    const orizz=Math.min(w*.32,u*.39);
    const fs=Math.min(h*.113,w*.086);
    const topH=Math.min(h*.145,fs*1.22);

    testo(c,d.su,p,p,w-2*p,topH,fg,'center',fs);

    // L'anello è tracciato per ultimo per evitare giunti visibili.
    braccio(c,cx,cy,0,r,verticale,b,fg);
    braccio(c,cx,cy,Math.PI/2,r,orizz,b,fg);
    braccio(c,cx,cy,Math.PI,r,Math.min(h*.335,u*.38),b,fg);
    braccio(c,cx,cy,-Math.PI/2,r,orizz,b,fg);
    c.beginPath();
    c.arc(cx,cy,r,0,Math.PI*2);
    c.strokeStyle=fg;
    c.lineWidth=b;
    c.stroke();

    const margine=r+b*.95;
    const spazio=cx-margine-p;
    const lh=Math.min(fs*1.08,h*.115);
    const ly=cy-b*1.65-lh;
    testo(c,d.sinistra,p,ly,spazio,lh,fg,'center',fs*.92);
    testo(c,d.destra,cx+margine,ly,spazio,lh,fg,'center',fs*.92);
  }finally{
    c.restore();
  }
}

export function chilometro(c,x,y,w,h,n,strada){
  if(!inizio(c,x,y,w,h))return;
  try{
    const u=Math.min(w,h),r=u*.085,b=u*.022;
    const sigla=maiuscolo(strada);
    const autostrada=/^A\s*\d/.test(sigla);
    const europeo=/^E\s*\d/.test(sigla);
    const colore=autostrada||europeo?VERDE:BLU;
    rett(c,b/2,b/2,w-b,h-b,r);
    c.fillStyle=BIANCO;
    c.fill();
    c.strokeStyle=NERO;
    c.lineWidth=b;
    c.stroke();

    const p=u*.055;
    const fascia=sigla?h*.35:0;
    if(sigla){
      rett(c,p,p,w-2*p,fascia-p,u*.038);
      c.fillStyle=colore;
      c.fill();
      if(autostrada||europeo){
        const th=Math.min((fascia-p)*.88,(w-2*p)*.58);
        const tw=Math.min(w-2*p,th*(europeo?1.65:1.42));
        scudo(c,sigla,(w-tw)/2,p+(fascia-p-th)/2,tw,th,europeo);
      }else{
        testo(c,sigla,p*1.5,p,w-3*p,fascia-p,BIANCO,'center',(fascia-p)*.84);
      }
    }
    const y0=fascia+p;
    const disponibile=h-y0-p;
    testo(c,'KM',p,y0,w-2*p,disponibile*.235,NERO,'center',disponibile*.235);
    testo(c,n,p,y0+disponibile*.255,w-2*p,disponibile*.705,NERO,'center',disponibile*.86);
  }finally{
    c.restore();
  }
}
