import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const PI = Math.PI, mm = .001;

// Contorno antiorario con raccordi circolari e lati suddivisi per la curvatura.
function contorno(w,h,r,n=5,s=1){
  r=Math.max(0,Math.min(r,w/2,h/2));
  const a=[], x=w/2-r, y=h/2-r;
  for(let k=0;k<4;k++){
    const cx=k===0||k===3?x:-x, cy=k<2?y:-y;
    for(let i=0;i<=n;i++){
      const t=(k+i/n)*PI/2;
      a.push([cx+r*Math.cos(t),cy+r*Math.sin(t)]);
    }
    if(k===0||k===2){
      for(let j=1;j<s;j++) a.push([cx*(1-2*j/s),cy+(k===0?r:-r)]);
    }
  }
  return a;
}

function geometria(p){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.computeVertexNormals();
  return g;
}

// Profilo anulare. Ogni sezione contiene larghezza, altezza, raggio e quota.
function anello(sezioni,n=5,s=1){
  const p=[];
  let prev;
  for(const [w,h,r,z] of sezioni){
    const curr=contorno(w,h,r,n,s).map(([x,y])=>[x,y,z]);
    if(prev){
      for(let i=0;i<curr.length;i++){
        const j=(i+1)%curr.length;
        p.push(...prev[i],...prev[j],...curr[j],
               ...prev[i],...curr[j],...curr[i]);
      }
    }
    prev=curr;
  }
  return geometria(p);
}

function lastra(w,h,r,z0,z1,n=5,s=1){
  const a=contorno(w,h,r,n,s), p=[];
  for(let i=0;i<a.length;i++){
    const j=(i+1)%a.length;
    const A=[...a[i],z0], B=[...a[j],z0];
    const C=[...a[j],z1], D=[...a[i],z1];
    p.push(...A,...B,...C,...A,...C,...D);
    p.push(0,0,z1,...D,...C,0,0,z0,...B,...A);
  }
  return geometria(p);
}

function unisci(lista){
  if(!lista.length) return geometria([]);
  const parti=lista.map(g=>{
    const a=g.index?g.toNonIndexed():g;
    for(const k of Object.keys(a.attributes)){
      if(k!=='position'&&k!=='normal') a.deleteAttribute(k);
    }
    if(!a.attributes.normal) a.computeVertexNormals();
    return a;
  });
  const g=parti.length===1?parti[0]:mergeGeometries(parti,false);
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}

function scatola(w,h,d,r,x,y,z){
  return new RoundedBoxGeometry(w,h,d,1,Math.min(r,w/2,h/2,d/2))
    .translate(x,y,z);
}

// Arco concavo di 8°. Il punto più avanzato resta alla quota nominale.
export function piega(g,w){
  const a=g.attributes.position, t=4*PI/180, R=w/(2*Math.sin(t));
  const base=R*Math.cos(t);
  for(let i=0;i<a.count;i++){
    const x=a.getX(i);
    a.setZ(i,a.getZ(i)+base-Math.sqrt(Math.max(0,R*R-x*x)));
  }
  g.computeVertexNormals();
  return g;
}

function manopola(x,y,nero,metallo){
  const cilindro=(r,d,z,n=32)=>new T.CylinderGeometry(r,r,d,n)
    .rotateX(PI/2).translate(x,y,z);
  nero.push(cilindro(.0063,.0018,.0012));
  metallo.push(cilindro(.0054,.0048,.0041));
  nero.push(cilindro(.0047,.0007,.0067));
  // Zigrinatura ricavata direttamente nel profilo esterno.
  const p=[], N=48;
  for(let i=0;i<N;i++){
    const a=2*PI*i/N,b=2*PI*(i+1)/N;
    const r=i%2?.00542:.00578, q=i%2?.00578:.00542;
    const u=x+r*Math.cos(a),v=y+r*Math.sin(a);
    const U=x+q*Math.cos(b),V=y+q*Math.sin(b);
    p.push(u,v,.002,U,V,.002,U,V,.0062,
           u,v,.002,U,V,.0062,u,v,.0062);
  }
  metallo.push(geometria(p));
}

export function telaio(stile,w,h){
  const nero=[],metallo=[],vetro=[];
  const lama=stile==='lama', verticale=stile==='verticale';
  const inc=stile==='incassato', curva=stile==='curvo';
  const b=(lama?3.5:verticale?6:inc?8:5)*mm;
  const r=(lama?3:verticale?9:inc?7:curva?8:12)*mm;
  const d=(lama?7:inc?6:verticale?10:9)*mm;
  const W=w+2*b,H=h+2*b, ri=Math.max(.0015,r-b);
  const s=curva?16:1, n=lama?3:5;
  const aggiungi=(lista,g)=>lista.push(curva?piega(g,W):g);

  // Scocca arretrata e bordo frontale a 0,6 mm.
  aggiungi(nero,lastra(W-.0004,H-.0004,r-.0002,.0006-d,-.00045,n,s));
  aggiungi(nero,anello([
    [W-.0004,H-.0004,r-.0002,-.00045],
    [W,H,r,.00012],
    [W-.0008,H-.0008,r-.0004,.0006],
    [w,h,ri,.0006],
    [w,h,ri,-.00035]
  ],n,s));

  // Vetro sotto il piano immagine, senza sovrapposizioni complanari.
  aggiungi(vetro,lastra(w+.0002,h+.0002,ri+.0001,-.0004,-.00008,n,s));

  if(inc){
    aggiungi(nero,anello([
      [W+.006,H+.006,r+.003,-.002],
      [W+.006,H+.006,r+.003,.0014],
      [W+.0054,H+.0054,r+.0027,.0025],
      [W+.004,H+.004,r+.002,.003],
      [W+.002,H+.002,r+.001,.0028],
      [W,H,r,.0006]
    ],5));
    manopola(W/2-.0065,-H/2+.0065,nero,metallo);
  }else if(verticale){
    for(const k of [-1,1]){
      metallo.push(scatola(.0012,H-2*r,.006,.0005,
        k*(W/2-.0001),0,-.0046));
    }
  }else if(lama||curva){
    const L=W-2*r;
    if(curva){
      aggiungi(metallo,lastra(L,.0013,.00055,-.003,.00015,3,16)
        .translate(0,-H/2+.0001,0));
    }else{
      metallo.push(scatola(L,.0012,.003,.0005,0,-H/2,-.0017));
    }
  }else{
    // Supporto centrale nascosto dietro la tavoletta.
    nero.push(scatola(Math.min(.052,w*.32),h*.46,.018,.003,
      0,-h*.23,-d-.008));
    metallo.push(anello([
      [W-.0005,H-.0005,r-.00025,-d+.0008],
      [W,H,r,-d+.0012],
      [W,H,r,-d+.0019],
      [W-.0005,H-.0005,r-.00025,-d+.0022]
    ],4));
  }
  return {nero:unisci(nero),metallo:unisci(metallo),vetro:unisci(vetro)};
}

function rettangolo(c,x,y,w,h,r){
  r=Math.min(r,w/2,h/2);
  c.beginPath();
  c.moveTo(x+r,y);
  c.arcTo(x+w,y,x+w,y+h,r);
  c.arcTo(x+w,y+h,x,y+h,r);
  c.arcTo(x,y+h,x,y,r);
  c.arcTo(x,y,x+w,y,r);
  c.closePath();
}

function freccia(c,x,y,s,verso,colore){
  c.save();
  c.translate(x,y);
  if(verso==='sinistra') c.scale(-1,1);
  c.strokeStyle=colore;
  c.lineWidth=s*.105;
  c.lineCap='round';
  c.lineJoin='round';
  c.beginPath();
  if(verso){
    c.moveTo(-s*.27,s*.39);
    c.lineTo(-s*.27,s*.015);
    c.quadraticCurveTo(-s*.27,-s*.22,-s*.035,-s*.22);
    c.lineTo(s*.35,-s*.22);
    c.moveTo(s*.15,-s*.42);
    c.lineTo(s*.35,-s*.22);
    c.lineTo(s*.15,-s*.02);
  }else{
    c.moveTo(0,s*.39);
    c.lineTo(0,-s*.39);
    c.moveTo(-s*.23,-s*.15);
    c.lineTo(0,-s*.39);
    c.lineTo(s*.23,-s*.15);
  }
  c.stroke();
  c.restore();
}

function numero(v,decimali=1){
  return String(Number(Number(v).toFixed(decimali))).replace('.',',');
}

export function grafica(c,W,H,d){
  const u=d.u||Math.min(W,H), m=.047*u, notte=!!d.notte;
  const accento=d.accento||'#54bde7';
  const chiaro='#f8fafc', scuro='#15222d';
  const testo=notte?chiaro:scuro;
  const fondo=notte?'rgba(13,20,29,.86)':'rgba(250,252,253,.88)';
  const font=(s,p=400)=>`${p} ${s}px "Barlow Condensed",Cond,Arial, sans-serif`;
  c.save();
  c.globalAlpha=1;
  c.globalCompositeOperation='source-over';
  c.shadowBlur=0;
  c.shadowColor='transparent';
  c.textBaseline='middle';
  c.lineCap='round';
  c.lineJoin='round';

  // Vignettatura ellittica indipendente dal formato.
  c.save();
  c.translate(W/2,H/2);
  c.scale(W/2,H/2);
  const vignetta=c.createRadialGradient(0,0,.42,0,0,1.42);
  vignetta.addColorStop(0,'rgba(5,12,22,0)');
  vignetta.addColorStop(.58,notte?'rgba(5,12,22,.055)':'rgba(5,12,22,.025)');
  vignetta.addColorStop(1,notte?'rgba(5,12,22,.27)':'rgba(5,12,22,.16)');
  c.fillStyle=vignetta;
  c.fillRect(-1,-1,2,2);
  c.restore();

  if(!d.meta){
    const g=c.createLinearGradient(0,0,0,.19*u);
    g.addColorStop(0,notte?'rgba(8,15,24,.66)':'rgba(255,255,255,.68)');
    g.addColorStop(1,notte?'rgba(8,15,24,0)':'rgba(255,255,255,0)');
    c.fillStyle=g;
    c.fillRect(0,0,W,.19*u);
    c.font=font(.048*u,500);
    c.textAlign='right';
    c.fillStyle=testo;
    c.fillText(`${d.ora}   ${numero(d.gradi,0)}°`,W-m,m+.024*u);
    c.restore();
    return;
  }

  const metri=Math.max(0,Number(d.metri)||0);
  const distanza=metri>=1000?numero(metri/1000,metri>=10000?0:1):String(Math.round(metri));
  const unita=metri>=1000?'km':'m';
  const ph=.174*u, fs=.102*u, fu=.049*u;
  c.font=font(fs,300);
  const tw=c.measureText(distanza).width;
  c.font=font(fu,400);
  const uw=c.measureText(unita).width;
  const pw=.205*u+tw+uw;
  rettangolo(c,m,m,pw,ph,ph/2);
  c.fillStyle=fondo;
  c.fill();
  freccia(c,m+.082*u,m+ph*.5,.1*u,d.svolta,accento);
  c.fillStyle=testo;
  c.textAlign='left';
  c.font=font(fs,300);
  c.fillText(distanza,m+.15*u,m+ph*.515);
  c.font=font(fu,400);
  c.fillText(unita,m+.162*u+tw,m+ph*.60);

  // Fascia inferiore sfumata e filetto sottile.
  const grad=c.createLinearGradient(0,H-.21*u,0,H);
  grad.addColorStop(0,notte?'rgba(8,15,24,0)':'rgba(250,252,253,0)');
  grad.addColorStop(.6,notte?'rgba(8,15,24,.72)':'rgba(250,252,253,.75)');
  grad.addColorStop(1,notte?'rgba(8,15,24,.91)':'rgba(250,252,253,.93)');
  c.fillStyle=grad;
  c.fillRect(0,H-.21*u,W,.21*u);
  c.strokeStyle=notte?'rgba(255,255,255,.29)':'rgba(15,30,43,.24)';
  c.lineWidth=.002*u;
  c.beginPath();
  c.moveTo(m,H-.112*u);
  c.lineTo(W-m,H-.112*u);
  c.stroke();
  const y=H-.056*u;
  c.fillStyle=testo;
  c.font=font(.052*u,500);
  c.textAlign='left';
  c.fillText(d.ora,m,y);
  c.textAlign='right';
  c.font=font(.046*u,400);
  const km=`${numero(d.km)} km`;
  c.fillText(km,W-m,y);
  const dx=c.measureText(km).width+.042*u;
  c.font=font(.052*u,500);
  c.fillText(d.arrivo,W-m-dx,y);

  if(d.limite>0&&d.v>d.limite){
    const r=.055*u,x=W-m-r,cy=H-.153*u-r;
    c.beginPath();
    c.arc(x,cy,r,0,2*PI);
    c.fillStyle=fondo;
    c.fill();
    c.strokeStyle=accento;
    c.lineWidth=.007*u;
    c.stroke();
    c.fillStyle=testo;
    c.font=font((d.limite>=100?.041:.048)*u,600);
    c.textAlign='center';
    c.fillText(String(Math.round(d.limite)),x,cy+.001*u);
  }
  c.restore();
}
