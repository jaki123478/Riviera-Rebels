import * as T from 'three';
import {rb,bx,cy,pl,tex,std,tiled} from './cantiere.js';
import {piano,qui} from './luogo.js';
import * as Or from './ornati.js';
import * as Ar from './arredoandrone.js';
import * as Ve from './arredovesper.js';

const PI=Math.PI,TAU=2*PI,s=Math.sin,c=Math.cos;
const R=8.6,Z=-34;
export const INGOMBRI=[],SEDUTE=[],GENTE=[
  [-5.7,-25.72,180,'bigliettaio'],
  [23.9,-28.3,35,'custode'],
  [-23.8,-39.6,155,'custode'],
  [-3.8,-31.2,125,'visitatore'],
  [4.1,-36.8,310,'visitatore'],
  [-15.6,-39.9,0,'visitatore'],
  [19.9,-28.1,180,'visitatore'],
  [12.4,-36.2,90,'visitatore']
];
const ost=(x,z,w,d)=>INGOMBRI.push([x,z,w/2,d/2]);
const sed=(x,z,a,h=.46)=>SEDUTE.push([x,z,(a+360)%360,h]);

// Pianta della rotonda, con tre varchi e raccordi alle sale.
const N=48,da=TAU/N,passaggi=[0,12,36];
const scarto=(i,j)=>Math.min(Math.abs(i-j),N-Math.abs(i-j));
const aperto=i=>passaggi.some(j=>scarto(i+.5,j)<1.01);
for(let i=0;i<N;i++){
  if(aperto(i))continue;
  const a=(i+.5)*da,l=2*R*Math.tan(da/2);
  ost(R*s(a),Z+R*c(a),Math.abs(c(a))*l+.22,Math.abs(s(a))*l+.22);
}
for(let j=0;j<12;j++){
  const a=(j+.5)*TAU/12;
  ost(8.27*s(a),Z+8.27*c(a),.78,.78);
}
for(const q of [-1,1]){
  ost(q*5.35,-24.4,7.3,.24);
  ost(q*9,-25.2,.22,1.6);
  ost(q*17.5,-42,17.2,.24);
  ost(q*17.5,-26,17.2,.24);
  ost(q*26,-34,.24,16);
  for(const k of [-1,1]){
    ost(q*9,Z+k*4.6,.24,6.8);
    ost(q*8.75,Z+k*1.2,.55,.18);
  }
  for(const z of [-36.5,-31.5]){
    ost(q*17.5,z,3.2,.7);
    for(const dx of [-.95,0,.95])sed(q*17.5+dx,z,z<-34?0:180);
  }
  for(const z of [-39.3,-28.7])ost(q*11.1,z,.9,.9);
  for(const z of [-37.6,-30.4])ost(q*22.2,z,1.65,.85);
  ost(q*24.45,-27.5,.75,.8);
  sed(q*24.45,-27.5,q>0?45:315,.47);
  for(const z of [-40.75,-27.25])ost(q*17.5,z,9.3,.12);
}
ost(-5.65,-25.05,3.15,.66);
ost(5.85,-25.2,1.15,.7);
for(let i=0;i<16;i++){
  const a=i*TAU/16;
  ost(1.38*s(a),Z+1.38*c(a),.82,.82);
  sed(1.42*s(a),Z+1.42*c(a),180-a*180/PI,.47);
}
ost(0,Z,2.1,2.1);

export function dentro(K,M,O,A,V){
  const I=K.i;
  const oro=M.ottone,bianco=M.marmo,pietra=M.pietra;
  const legno=std(0x482519,.33,.06);
  const noce=std(0x75452b,.36,.04);
  const avorio=std(0xe4d5b9,.65,0);
  const gesso=std(0xf2e5ce,.72,0);
  const ombra=std(0x967351,.64,0);
  const bronzo=std(0x62452c,.32,.64);
  const verde=std(0x183e37,.38,.08);
  const nero=std(0x242827,.31,.12);
  const rosso=std(0x74232a,.86,0);
  const velluto=std(0x8e3035,.78,0);
  const statua=std(0xeee6d6,.43,.015);
  const cielo=K.lit(std(0xfff2d8,.29,0,{emissive:0xffe6bc}),1.05,1.65);
  const lamp=K.lit(std(0xffe4ae,.25,.05,{emissive:0xffc478}),.55,2.1);
  const vetro=std(0xb4dae0,.12,.08,{transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide});
  const B=(P,m,x,y,z,w,h,d)=>P(m,bx(w,h,d),x,y,z);
  const C=(P,m,x,y,z,rt,rb,h,n=24)=>P(m,cy(rt,rb,h,n),x,y,z);
  const og=(fn,L,x,y,z,a=0,...args)=>K.arreda(I,fn,L,x,y,z,a,...args);
  const ell=(P,m,x,y,z,w,h,d,ry=0,rx=0,rz=0,n=16)=>{
    const g=new T.SphereGeometry(1,n,Math.max(6,n/2));
    g.scale(w,h,d);
    P(m,g,x,y,z,ry,rx,rz);
  };
  const tornio=(P,m,x,y,z,profilo,n=32)=>{
    const g=new T.LatheGeometry(profilo.map(([r,h])=>new T.Vector2(r,h)),n);
    P(m,g,x,y,z);
  };
  const anello=(m,r1,r2,y,n=96)=>{
    I(m,new T.RingGeometry(r1,r2,n),0,y,Z,0,-PI/2);
  };
  const toro=(P,m,x,y,z,r,t,n=48)=>{
    P(m,new T.TorusGeometry(r,t,6,n),x,y,z,0,PI/2);
  };
  const cornice=(P,m,x,y,z,w,h,b,d)=>{
    B(P,m,x,y+h/2-b/2,z,w,b,d);
    B(P,m,x,y-h/2+b/2,z,w,b,d);
    B(P,m,x-w/2+b/2,y,z,b,h-2*b,d);
    B(P,m,x+w/2-b/2,y,z,b,h-2*b,d);
  };

  // Damasco a palmette, stampato su fondo di seta.
  function damasco(fondo,filo){
    const map=tex(512,512,g=>{
      g.fillStyle=fondo;g.fillRect(0,0,512,512);
      g.strokeStyle=filo;g.fillStyle=filo;g.lineWidth=2;
      for(let j=-1;j<4;j++)for(let i=-1;i<4;i++){
        g.save();g.translate(i*256+(j%2)*128,j*128);
        g.globalAlpha=.32;
        for(const q of [-1,1]){
          g.save();g.scale(q,1);
          g.beginPath();g.moveTo(0,54);
          g.bezierCurveTo(8,19,68,31,45,-8);
          g.bezierCurveTo(33,-26,10,-7,26,6);
          g.bezierCurveTo(38,13,39,-6,32,-4);
          g.stroke();
          for(let k=0;k<4;k++){
            g.beginPath();g.ellipse(9+k*9,28-k*4,4,11,.3+k*.25,0,TAU);g.fill();
          }
          g.beginPath();g.moveTo(0,13);g.quadraticCurveTo(40,-29,0,-56);
          g.quadraticCurveTo(14,-22,0,13);g.fill();
          g.restore();
        }
        g.beginPath();g.arc(0,34,4,0,TAU);g.fill();g.restore();
      }
      g.globalAlpha=.045;
      for(let x=0;x<512;x+=2){g.fillStyle='#fff';g.fillRect(x,0,1,512);}
    });
    map.wrapS=map.wrapT=T.RepeatWrapping;
    map.colorSpace=T.SRGBColorSpace;
    return std(0xffffff,.84,0,{map});
  }
  const pareti=[damasco('#782d32','#d88d68'),damasco('#254a40','#a3ac77')];

  // Pavimento continuo e intarsio policromo della sala centrale.
  K.pavimento(piano([[-26,-9,-42,-26],[9,26,-42,-26],[-9,9,-42.65,-24.4]],0,[2,2]),bianco);
  for(const q of [-1,1]){
    for(const z of [-41.32,-26.68]){
      B(I,verde,q*17.5,.006,z,15.7,.012,.16);
      B(I,oro,q*17.5,.013,z+.12,.01+15.7,.006,.018);
    }
    for(const x of [9.65,25.35])B(I,verde,q*x,.006,Z,.16,.012,14.7);
    for(let i=0;i<7;i++)for(let j=0;j<6;j++){
      I(nero,bx(.16,.012,.16),q*(11.5+i*2),.008,-39+j*2,PI/4);
    }
  }
  for(const [a,b,m] of [[.1,2.05,verde],[2.05,2.14,oro],[2.14,2.36,nero],
    [2.4,2.45,oro],[5.65,5.72,oro],[5.72,5.94,verde],[6,6.05,nero],
    [7.4,7.48,oro],[7.48,7.78,verde],[7.78,7.84,nero],[8.1,8.48,pietra]])
    anello(m,a,b,.018);
  const petali=(m,offset,r0,r1,amp)=>{
    const v=[];
    for(let j=0;j<24;j++){
      const a=j*TAU/24+offset;
      const p=(r,t)=>[r*s(t),.019,Z+r*c(t)];
      const a0=p(r0,a),a1=p((r0+r1)*.5,a-amp),a2=p(r1,a),a3=p((r0+r1)*.5,a+amp);
      v.push(...a0,...a1,...a2,...a0,...a2,...a3);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(v,3));
    g.computeVertexNormals();
    const mat=m.clone();mat.side=T.DoubleSide;
    I(mat,g,0,0,0);
  };
  petali(verde,0,2.48,5.58,.075);
  petali(ombra,PI/24,3.15,5.5,.043);

  // Tamburo, paraste, zoccolo e trabeazione.
  const largo=2*R*Math.tan(da/2)+.018;
  for(let i=0;i<N;i++){
    const a=(i+.5)*da;
    const P=qui(I,R*s(a),0,Z+R*c(a),a+PI);
    const foro=aperto(i),h=i<2||i>N-3?5:3.65;
    if(foro)B(P,avorio,0,(7+h)/2,0,largo,7-h,.26);
    else{
      B(P,avorio,0,3.5,0,largo,7,.26);
      B(P,pietra,0,.54,.15,largo,1.08,.09);
      for(const [y,b,d,m] of [[.11,.22,.21,nero],[.29,.08,.2,bianco],
        [1.08,.12,.21,bianco],[1.18,.035,.23,oro]])
        B(P,m,0,y,.1,largo,b,d);
    }
    for(const [y,h,d,m] of [[5.87,.12,.28,ombra],[6.02,.16,.34,bianco],
      [6.19,.07,.38,oro],[6.42,.37,.31,gesso],[6.66,.08,.42,oro],
      [6.79,.15,.48,bianco],[6.94,.13,.56,gesso]])
      B(P,m,0,y,.09,largo+.035,h,d);
    if(i%2===0)B(P,oro,0,6.42,.27,.15,.16,.045);
  }
  for(let j=0;j<12;j++){
    const a=(j+.5)*TAU/12;
    og(Or.colonna,O,8.27*s(a),0,Z+8.27*c(a),a+PI,5.94,.32,'corinzio');
    const b=j*TAU/12;
    if(j===0||j===3||j===9)continue;
    const P=qui(I,8.29*s(b),0,Z+8.29*c(b),b+PI);
    B(P,ombra,0,3.47,0,2.45,3.77,.075);
    B(P,gesso,0,3.47,.05,2.3,3.62,.08);
    cornice(P,oro,0,3.47,.105,2.17,3.48,.036,.035);
    B(P,avorio,0,3.47,.103,2.03,3.32,.022);
    P(oro,new T.TorusGeometry(.51,.037,6,40),0,3.99,.15);
    ell(P,bianco,0,3.99,.15,.46,.46,.11);
    for(let k=0;k<8;k++){
      const t=k*PI/4;
      ell(P,oro,.23*s(t),3.99+.23*c(t),.255,.065,.17,.04,0,0,-t,8);
    }
    og(Ar.applique,A,8.01*s(b),2.37,Z+8.01*c(b),b+PI);
  }

  // Intradosso emisferico e cassettoni radiali in cinque ordini.
  const prof=[];
  const rr=8.43,hh=8.1,lim=Math.acos(1.28/rr);
  for(let i=32;i>=0;i--){
    const t=lim*i/32;
    prof.push([rr*c(t),7+hh*s(t)]);
  }
  const calotta=std(0xd9c7a6,.79,0,{side:T.DoubleSide});
  tornio(I,calotta,0,0,Z,prof,96);
  const punto=(a,t,d)=>new T.Vector3((rr-d)*c(t)*s(a),7+(hh-d)*s(t),Z+(rr-d)*c(t)*c(a));
  const fondi=[],bordi=[],filetti=[];
  function faccia(v,a,b,c0,d){
    for(const p of [a,b,c0,a,c0,d])v.push(p.x,p.y,p.z);
  }
  function quadro(a,b,u,v,d){
    return [punto(a,u,d),punto(b,u,d),punto(b,v,d),punto(a,v,d)];
  }
  function fascia(buf,p,q){
    for(let i=0;i<4;i++)faccia(buf,p[i],p[(i+1)%4],q[(i+1)%4],q[i]);
  }
  for(let k=0;k<5;k++){
    const n=[36,32,28,24,20][k],dt=(lim-.065)/5;
    for(let j=0;j<n;j++){
      const h=TAU/n,a=j*h+.013,b=(j+1)*h-.013;
      const u=.025+k*dt,v=u+dt-.025;
      const f=quadro(a,b,u,v,.095);
      const e=quadro(a+.01,b-.01,u+.012,v-.012,.15);
      const p=quadro(a+.018,b-.018,u+.021,v-.021,.075);
      fascia(bordi,f,e);fascia(filetti,e,p);
      faccia(fondi,...p);
    }
  }
  for(const [v,col] of [[fondi,0xbca987],[bordi,0xf2e2c3],[filetti,0xb18a4b]]){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();
    I(std(col,.62,.08,{side:T.DoubleSide}),g,0,0,0);
  }
  const yo=7+hh*s(lim);
  for(const [r,y,t,m] of [[8.24,7,.13,bianco],[8.1,7.15,.052,oro],
    [1.39,yo-.08,.13,bianco],[1.27,yo-.12,.056,oro],[1.16,yo,.05,oro]])
    toro(I,m,0,y,Z,r,t,80);
  C(I,cielo,0,yo+.015,Z,1.28,1.28,.045,64);
  for(let j=0;j<12;j++){
    const a=j*PI/6;
    I(oro,bx(.027,.035,1.22),.61*s(a),yo-.025,Z+.61*c(a),a);
  }
  C(I,oro,0,yo-.04,Z,.135,.135,.08);

  // Divano circolare capitonné e basamento della figura.
  C(I,legno,0,.13,Z,1.77,1.72,.24,64);
  C(I,oro,0,.245,Z,1.775,1.775,.035,64);
  C(I,rosso,0,.34,Z,1.8,1.77,.17,64);
  tornio(I,velluto,0,0,Z,[[.92,.34],[1.69,.34],[1.78,.39],[1.8,.46],
    [1.76,.51],[1.64,.535],[1.15,.535],[1.09,.5],[.92,.48]],64);
  tornio(I,rosso,0,0,Z,[[.82,.41],[1.17,.43],[1.19,.57],[1.12,.86],
    [1.04,.98],[.92,1.01],[.82,.96]],64);
  toro(I,oro,0,.985,Z,1.01,.018,64);
  for(let j=0;j<32;j++){
    const a=j*TAU/32;
    ell(I,bronzo,1.15*s(a),.73,Z+1.15*c(a),.023,.023,.023,0,0,0,8);
    I(rosso,bx(.011,.013,.59),1.46*s(a),.535,Z+1.46*c(a),a);
  }
  tornio(I,bianco,0,0,Z,[[0,.5],[.9,.5],[.9,1.04],[.82,1.1],[.76,1.15],
    [.72,1.22],[.72,1.75],[.79,1.79],[.81,1.86],[.73,1.94],[0,1.94]],48);
  for(const y of [1.16,1.76])toro(I,oro,0,y,Z,.755,.021);
  const S=qui(I,0,1.94,Z,-.23);
  C(S,statua,0,.065,0,.58,.61,.13,40);
  // Panneggio scolpito, con pieghe irregolari e leggero contrapposto.
  const livelli=[[.12,.48,0,0],[.22,.47,.01,0],[.52,.403,.025,0],
    [.87,.34,.055,-.02],[1.13,.345,.065,0],[1.33,.296,.033,0],
    [1.48,.265,0,0],[1.68,.315,-.015,0],[1.88,.355,-.03,0],
    [1.99,.29,-.035,0],[2.05,.14,-.035,0]];
  const vv=[],ix=[],nn=64;
  for(let k=0;k<livelli.length;k++){
    const [y,r,x,z]=livelli[k];
    for(let j=0;j<nn;j++){
      const a=j*TAU/nn;
      const dr=(.032*s(a*12+y*1.8)+.014*c(19*a-y))*(1-y*.26);
      vv.push(x+(r+dr)*s(a),y+.025*c(a*3+y)*Math.min(1,y*3),z+(r+dr)*.79*c(a));
      if(k){
        const l=(k-1)*nn+j,m=(k-1)*nn+(j+1)%nn;
        ix.push(l,m,l+nn,m,m+nn,l+nn);
      }
    }
  }
  const drappo=new T.BufferGeometry();
  drappo.setAttribute('position',new T.Float32BufferAttribute(vv,3));
  drappo.setIndex(ix);drappo.computeVertexNormals();S(statua,drappo,0,0,0);
  ell(S,statua,-.04,2.075,0,.112,.2,.11);
  ell(S,statua,-.065,2.32,.015,.176,.235,.185,-.15,.06,.09,24);
  ell(S,statua,-.067,2.395,-.045,.187,.192,.173,0,0,0,20);
  ell(S,statua,-.073,2.41,-.184,.121,.126,.112);
  ell(S,statua,-.09,2.308,.187,.033,.059,.042,-.13);
  for(const q of [-1,1]){
    ell(S,statua,-.085+q*.067,2.348,.17,.051,.014,.017,0,0,q*.08,10);
    ell(S,statua,q*.328-.03,1.784,0,.115,.267,.119,0,q*.18,q*.18);
    ell(S,statua,q*.33-.03,1.49,.104,.09,.235,.094,0,-.52,-q*.28);
    ell(S,statua,q*.255-.03,1.322,.217,.078,.115,.066,0,-.4,-q*.23);
    ell(S,statua,q*.18,.17,.29,.12,.068,.19);
  }
  for(let k=0;k<5;k++)
    ell(S,statua,-.01,1.79-k*.065,.239,.35,.037,.055,0,0,-.34,16);

  // Vestibolo, portale di ingresso e banco biglietteria.
  for(const q of [-1,1]){
    B(I,avorio,q*5.35,2.8,-24.4,7.3,5.6,.24);
    B(I,avorio,q*9,2.8,-25.2,.23,5.6,1.6);
    B(I,pietra,q*5.35,.42,-24.55,7.3,.84,.12);
    B(I,oro,q*5.35,.89,-24.61,7.3,.045,.045);
    B(I,bianco,q*1.81,2.5,-24.53,.22,5,.24);
    B(I,oro,q*1.74,2.5,-24.66,.04,5,.04);
  }
  B(I,avorio,0,5.3,-24.4,3.4,.6,.24);
  B(I,bianco,0,5.07,-24.56,3.96,.17,.3);
  B(I,gesso,0,5.64,-25.2,18,.16,1.6);
  B(I,oro,0,5.51,-25.22,17.7,.045,.09);
  function targa(P,x,y,z,w,h,testo){
    const map=tex(1024,192,g=>{
      g.fillStyle='#25332e';g.fillRect(0,0,1024,192);
      g.strokeStyle='#cfae69';g.lineWidth=5;g.strokeRect(9,9,1006,174);
      g.fillStyle='#f0da9c';g.textAlign='center';g.textBaseline='middle';
      g.font='64px Georgia';g.fillText(testo,512,100,960);
    });
    map.colorSpace=T.SRGBColorSpace;
    P(std(0xffffff,.5,.04,{map}),pl(w,h),x,y,z);
  }
  const ingresso=qui(I,0,0,-24.69,PI);
  targa(ingresso,0,5.32,0,3.24,.39,'GALLERIA CIVICA');
  const banco=qui(I,-5.65,0,-25.05,PI);
  B(banco,legno,0,.52,0,3.05,1.04,.58);
  B(banco,nero,0,.08,0,3.14,.16,.65);
  B(banco,bianco,0,1.08,0,3.2,.1,.7);
  for(let j=-1;j<=1;j++){
    B(banco,noce,j,.57,.298,.88,.72,.035);
    cornice(banco,oro,j,.57,.324,.84,.68,.025,.02);
  }
  targa(banco,0,.58,.35,1.38,.26,'BIGLIETTERIA');
  B(banco,nero,.83,1.23,0,.38,.22,.26);
  B(banco,oro,-.83,1.15,0,.32,.045,.23);
  C(banco,oro,-.83,1.36,0,.025,.03,.4,12);
  ell(banco,verde,-.83,1.57,0,.24,.1,.145);
  og(Ar.bacheca,A,5.85,0,-25.2,PI);

  // Sale laterali: porte, soffitti, parquet di cornici e lucernari.
  function parete(P,L,mat,h=5.6){
    P(mat,tiled(L,h,.22,[1.22,1.22]),0,h/2,0);
    B(P,legno,0,.55,.135,L,1.1,.09);
    const n=Math.max(1,Math.round(L/1.35));
    for(let j=0;j<n;j++){
      const x=-L/2+(j+.5)*L/n;
      cornice(P,noce,x,.58,.2,L/n-.14,.75,.048,.045);
    }
    for(const [y,b,d,m] of [[.1,.2,.24,nero],[.24,.055,.23,noce],
      [1.07,.1,.24,noce],[1.15,.035,.25,oro],[4.69,.045,.16,oro],
      [5.02,.12,.22,avorio],[5.2,.16,.3,gesso],[5.36,.08,.37,oro],
      [5.48,.16,.46,bianco]])
      B(P,m,0,y,.095,L,b,d);
  }
  function dipinto(P,x,n){
    const k=parseInt(n),verticale=k>=5&&k<=7,w=verticale?1.2:2.4,h=verticale?1.8:1.6,y=2.83;
    B(P,legno,x,y,.164,w+.32,h+.32,.105);
    cornice(P,bronzo,x,y,.225,w+.34,h+.34,.15,.07);
    cornice(P,oro,x,y,.275,w+.29,h+.29,.095,.075);
    cornice(P,ombra,x,y,.315,w+.15,h+.15,.04,.035);
    cornice(P,oro,x,y,.335,w+.085,h+.085,.045,.035);
    P(M['dipinto'+n],pl(w,h),x,y,.34);
    for(const a of [-1,1])for(const b of [-1,1])
      ell(P,oro,x+a*(w/2+.1),y+b*(h/2+.1),.316,.088,.088,.045,0,0,0,8);
    B(P,oro,x,y-h/2-.32,.185,.39,.115,.038);
    B(P,nero,x,y-h/2-.32,.207,.33,.073,.012);
    const ly=y+h/2+.43;
    for(const q of [-1,1]){
      B(P,bronzo,x+q*w*.23,ly,.37,.035,.04,.5);
      B(P,oro,x+q*w*.23,ly-.055,.6,.046,.15,.05);
    }
    P(oro,cy(.071,.071,w*.76,12),x,ly-.13,.61,0,0,PI/2);
    B(P,lamp,x,ly-.186,.59,w*.71,.035,.075);
  }
  function vetrina(x,z,a){
    const P=qui(I,x,0,z,a);
    B(P,legno,0,.42,0,1.58,.84,.78);
    B(P,nero,0,.085,0,1.65,.17,.85);
    for(const q of [-1,1])cornice(P,noce,q*.38,.46,.4,.69,.52,.042,.035);
    B(P,oro,0,.86,0,1.65,.055,.85);
    B(P,verde,0,.9,0,1.59,.055,.79);
    for(const q of [-1,1]){
      B(P,vetro,0,1.34,q*.39,1.58,.86,.012);
      B(P,vetro,q*.79,1.34,0,.012,.86,.78);
      for(const k of [-1,1])B(P,oro,q*.79,1.34,k*.39,.024,.88,.024);
    }
    B(P,vetro,0,1.78,0,1.6,.018,.8);
    B(P,oro,0,1.79,-.39,1.6,.028,.028);
    B(P,lamp,0,1.75,-.36,1.48,.025,.028);
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      const u=-.62+i*.17,v=-.18+j*.18;
      C(P,(i+j)%3?oro:bronzo,u,.941,v,.058,.058,.022,16);
      C(P,ombra,u,.954,v,.033,.033,.005,12);
    }
    for(const q of [0,1]){
      const x0=.19+q*.36,h=q?.48:.63;
      const mat=q?verde:std(0x995333,.48,.12);
      tornio(P,mat,x0,.93,0,[[0,0],[.105,0],[.105,.035],[.058,.09],
        [.13,h*.42],[.14,h*.61],[.07,h*.78],[.054,h*.92],[.09,h],
        [.065,h],[.044,h*.94]],20);
      toro(P,oro,x0,.93+h*.6,0,.14,.012,20);
      toro(P,oro,x0,.93+h,0,.08,.009,20);
    }
  }
  function cordone(x,z){
    for(let i=-2;i<=2;i++){
      const u=x+i*2.28;
      C(I,bronzo,u,.045,z,.13,.17,.09,16);
      C(I,oro,u,.46,z,.024,.035,.8,12);
      ell(I,oro,u,.89,z,.066,.066,.066,0,0,0,10);
      if(i===2)continue;
      const path=new T.CatmullRomCurve3([
        new T.Vector3(u,.84,z),new T.Vector3(u+1.14,.61,z),new T.Vector3(u+2.28,.84,z)
      ]);
      I(rosso,new T.TubeGeometry(path,12,.028,6,false),0,0,0);
    }
  }
  for(const q of [-1,1]){
    const x=q*17.5,mat=pareti[q>0?1:0];
    const fondo=qui(I,x,0,-42,0),fronte=qui(I,x,0,-26,PI);
    const est=qui(I,q*26,0,Z,-q*PI/2);
    parete(fondo,17,mat);parete(fronte,17,mat);parete(est,16,mat);
    for(const k of [-1,1]){
      const P=qui(I,q*9,0,Z+k*4.6,q*PI/2);
      parete(P,6.8,mat);
      B(I,bianco,q*8.75,1.85,Z+k*1.23,.57,3.7,.17);
      B(I,oro,q*9.15,1.85,Z+k*1.32,.055,3.7,.07);
      og(Ar.applique,A,q*9.29,2.78,Z+k*3.1,q*PI/2);
      og(Ar.specchio,A,q*9.27,1.43,Z+k*5.7,q*PI/2,1.45,2.46);
    }
    B(I,avorio,q*8.79,4.63,Z,.65,1.94,2.5);
    B(I,bianco,q*9.08,3.73,Z,.33,.22,2.96);
    B(I,oro,q*9.21,3.88,Z,.075,.05,3.04);
    const portale=qui(I,q*9.26,0,Z,q*PI/2);
    targa(portale,0,4.24,0,1.85,.34,q>0?'SALA VERDE':'SALA ROSSA');
    for(let j=0;j<3;j++){
      dipinto(fondo,(j-1)*4.65,[1,5,2][j]+(q>0?'b':''));
      dipinto(fronte,(j-1)*4.65,[3,6,4][j]+(q>0?'b':''));
    }
    dipinto(est,-3.15,'7'+(q>0?'b':''));dipinto(est,3.15,'8'+(q>0?'b':''));
    // Soffitto a fasce, vetro opalino e griglia in ottone.
    B(I,gesso,x,5.65,Z,17,.14,16);
    for(const k of [-1,1]){
      B(I,avorio,x,5.5,Z+k*4.28,12,.15,.38);
      B(I,oro,x,5.41,Z+k*4.08,11.8,.045,.065);
      B(I,avorio,x+k*5.86,5.5,Z,.38,.15,8.3);
      B(I,oro,x+k*5.66,5.41,Z,.065,.045,8.2);
    }
    B(I,cielo,x,5.545,Z,11.25,.04,7.98);
    for(let i=-4;i<=4;i++)B(I,bronzo,x+i*1.4,5.49,Z,.052,.09,8);
    for(let i=-3;i<=3;i++)B(I,bronzo,x,5.48,Z+i*1.325,11.25,.09,.052);
    for(const k of [-1,1]){
      const z=Z+k*2.5;
      const P=qui(I,x,0,z,k>0?0:PI);
      for(const a of [-1,1])for(const b of [-1,1]){
        C(P,legno,a*1.33,.205,b*.235,.057,.075,.41,12);
        C(P,oro,a*1.33,.075,b*.235,.077,.077,.055,12);
      }
      B(P,noce,0,.36,0,3.16,.14,.66);
      P(q>0?verde:rosso,rb(3.2,.15,.7,.065),0,.465,0);
      B(P,oro,0,.366,.336,3.05,.023,.018);
      const u=q*11.1,v=Z+k*5.3;
      C(I,nero,u,.085,v,.46,.46,.17,24);
      C(I,bianco,u,.205,v,.4,.43,.1,24);
      C(I,bianco,u,.8,v,.265,.31,1.12,24);
      C(I,oro,u,1.34,v,.33,.33,.06,24);
      C(I,bianco,u,1.43,v,.405,.38,.13,24);
      og(Ar.statua_busto,A,u,1.5,v,-q*PI/2+k*.28);
      vetrina(q*22.2,Z+k*3.6,k>0?PI:0);
      cordone(x,Z+k*6.75);
    }
    const guardia=qui(I,q*24.45,0,-27.5,-q*3*PI/4);
    for(const a of [-1,1])for(const b of [-1,1])
      B(guardia,legno,a*.255,.23,b*.25,.055,.46,.055);
    guardia(verde,rb(.65,.13,.63,.055),0,.45,0);
    for(const a of [-1,1])B(guardia,legno,a*.27,.76,-.27,.055,.73,.055);
    guardia(legno,rb(.61,.46,.08,.035),0,.91,-.28);
    guardia(verde,rb(.49,.34,.085,.035),0,.91,-.235);
  }
}
