import * as T from 'three';
import {rb,bx,cy,pl,tex,std,tiled,dice} from './cantiere.js';
import {foto} from './superfici.js';
import woodUrl from './assets/city/legno_d.jpg';
import marbleUrl from './assets/astra/calacatta.jpg';

const pi=Math.PI, H=pi/2;
const cache=new Map();
function geo(f,...a){
  const k=f.name+':'+a.join(',');
  if(!cache.has(k))cache.set(k,f(...a));
  return cache.get(k);
}
const B=(...a)=>geo(bx,...a), C=(...a)=>geo(cy,...a),
      R=(...a)=>geo(rb,...a), L=(...a)=>geo(pl,...a);
const palette=[0xb32c25,0xe8a72e,0x236e83,0x378254,0xece1c4,0x59372c,0x823f69,0x243b62];

function grafica(i,tipo){
  const rnd=dice(81+i*37+tipo*251);
  return tex(256,384,(c,w,h)=>{
    const col=n=>'#'+palette[(i+n)%8].toString(16).padStart(6,'0');
    const rect=(x,y,a,b,k)=>{c.fillStyle=k;c.fillRect(x,y,a,b);};
    rect(0,0,w,h,col(0));
    if(tipo===0){
      rect(0,0,w,92,'#eee9dc');
      rect(0,94,w,9,'#b79551');
      rect(0,287,w,70,'#e1ded3');
      rect(0,355,w,5,'#aa955f');
      return;
    }
    if(tipo===1){
      rect(0,0,w,15,col(2));rect(0,h-15,w,15,col(2));
      c.fillStyle='#f4dd93';c.beginPath();
      c.ellipse(128,165,101,64,-.22,0,2*pi);c.fill();
      for(let j=0;j<7;j++){
        c.fillStyle=j%2?'#e4a041':'#f3c667';c.beginPath();
        c.ellipse(45+rnd()*166,218+rnd()*105,32,17,rnd()*pi,0,2*pi);c.fill();
      }
      rect(24,62,208,8,'#fff5dc');return;
    }
    rect(12,13,232,57,col(3));
    rect(19,22,150,35,'#f4ecda');
    for(let j=0;j<9;j++){
      c.save();c.translate(rnd()*w,83+rnd()*260);c.rotate(rnd()*2);
      c.fillStyle=col(1+j%6);c.beginPath();
      c.ellipse(0,0,20+rnd()*75,15+rnd()*50,0,0,2*pi);c.fill();c.restore();
    }
    for(let j=0;j<4;j++)rect(15,295+j*14,40+rnd()*123,7,'#f6efe2');
    rect(205,344,39,26,'#eee8d7');
    for(let j=0;j<10;j++)rect(208+j*3,348,1+rnd(),18,'#252526');
  },false);
}

let materialiUnici;
export function materiali(){
  if(materialiUnici)return materialiUnici;
  const m=(c,r=.55,k=0,o={})=>std(c,r,k,o);
  const stampa=t=>palette.map((_,i)=>m(0xffffff,.48,0,{map:grafica(i,t)}));
  return materialiUnici={
    rovere:m(0xc69b71,.52,0,{map:foto(woodUrl)}),
    pietra:m(0xf4f0e9,.28,0,{map:foto(marbleUrl)}),
    verde:m(0x153e34,.39),ombra:m(0x10251f,.7),
    oro:m(0xc39c56,.29,.78),acciaio:m(0xc4cbca,.25,.82),
    nero:m(0x202426,.4,.18),gomma:m(0x171918,.79),
    bianco:m(0xf3f0e7,.25),interno:m(0xdce3df,.46),
    vetro:m(0xbde2e4,.12,.08,{transparent:true,opacity:.15,depthWrite:false,side:T.DoubleSide}),
    acqua:m(0x97cbd4,.22,.15),caffe:m(0x49271a,.75),
    pane:m(0xd58b38,.78),crosta:m(0xae5824,.72),
    crema:m(0xf2d89d,.72),rosa:m(0xd88b8b,.46),insalata:m(0x65943e,.68),
    luce:m(0xfff6df,.3,0,{emissive:0xffefd0,emissiveIntensity:2.1}),
    schermo:m(0x153b42,.18,.1,{emissive:0x12434c,emissiveIntensity:.65}),
    colori:palette.map(c=>m(c,.45)),pacchi:stampa(0),buste:stampa(1),riviste:stampa(2)
  };
}

// Profili a sezione ottagonale per bottiglie e confezioni.
function profilo(anelli,n=8){
  const p=[],uv=[],idx=[];
  anelli.forEach(([y,x,z],j)=>{
    for(let i=0;i<=n;i++){
      const a=i*2*pi/n;
      p.push(x*Math.sin(a),y,z*Math.cos(a));uv.push(i/n,j/(anelli.length-1));
      if(i<n&&j){
        const b=(j-1)*(n+1)+i;
        idx.push(b,b+1,b+n+1,b+1,b+n+2,b+n+1);
      }
    }
  });
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();return g;
}
const bottiglia=profilo([[0,.033,.033],[.145,.033,.033],[.18,.014,.014],[.207,.014,.014]],6);
function bott(P,M,x,y,z,i){
  P(M.acqua,bottiglia,x,y,z);
  P(M.colori[i%8],C(.015,.015,.021,6),x,y+.211,z);
  P(M.colori[i%8],B(.055,.058,.004),x,y+.091,z+.031);
}

// Sacchetto termosaldato con facce gonfie e bordi stretti.
function cuscino(){
  const p=[],uv=[],idx=[];
  for(const s of [1,-1]){
    const off=p.length/3;
    for(let j=0;j<5;j++)for(let i=0;i<4;i++){
      const u=i/3,v=j/4,b=Math.sin(pi*v);
      p.push((u-.5)*(.151+.022*b),v*.247,s*(.004+.047*b*Math.sin(pi*u)));
      uv.push(s>0?u:1-u,v);
      if(i<3&&j<4){
        const a=off+j*4+i;
        idx.push(...(s>0?[a,a+1,a+4,a+1,a+5,a+4]:[a,a+4,a+1,a+1,a+4,a+5]));
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();return g;
}
const sacchetto=cuscino();

export function banco(P,M){
  P(M.ombra,B(4.91,.105,.62),0,.0525,0);
  P(M.verde,B(4.96,.955,.65),0,.572,0);
  P(M.rovere,B(1.71,.89,.025),-1.605,.57,.331);
  for(let i=0;i<29;i++)P(M.rovere,B(.037,.89,.03),-2.437+i*.059,.57,.345);
  for(const y of [.123,1.016])P(M.oro,B(4.97,.012,.014),0,y,.344);
  for(const x of [-.705,.35,1.405,2.447])P(M.oro,B(.009,.868,.012),x,.57,.334);
  P(M.pietra,tiled(5,.07,.7,[1.5,1.5]),0,1.085,0);
  // Vetrina da appoggio.
  const X=-1.62;
  P(M.acciaio,B(1.61,.045,.58),X,1.143,0);
  P(M.vetro,B(1.6,.47,.008),X,1.4,.285);
  P(M.vetro,B(1.6,.009,.58),X,1.635,0);
  for(const s of [-1,1]){
    P(M.vetro,B(.008,.47,.58),X+s*.8,1.4,0);
    for(const z of [-.28,.28])P(M.oro,B(.015,.48,.015),X+s*.8,1.4,z);
  }
  P(M.oro,B(1.62,.022,.025),X,1.632,.28);
  P(M.luce,B(1.56,.009,.012),X,1.614,.255);
  const corno=new T.TorusGeometry(.056,.026,5,10,pi*1.35);
  const ciambella=new T.TorusGeometry(.044,.02,6,12);
  for(let k=0;k<3;k++){
    const x=X+(k-1)*.52;
    P(M.bianco,B(.49,.019,.485),x,1.176,0);
    for(const z of [-.235,.235])P(M.bianco,B(.49,.018,.012),x,1.19,z);
    for(let j=0;j<6;j++){
      const a=x+(j%3-1)*.153,z=(j<3?-.104:.104);
      if(!k){
        P(M.pane,corno,a,1.212,z,.53,H);
        P(M.crosta,C(.022,.028,.052,6),a,1.218,z-.047,0,0,H);
      }else if(k===1){
        P(j%2?M.rosa:M.crosta,ciambella,a,1.207,z,0,H);
      }else{
        P(M.pane,B(.131,.032,.136),a,1.202,z);
        P(M.insalata,B(.138,.009,.14),a,1.223,z,.08);
        P(M.rosa,B(.126,.012,.135),a,1.233,z);
        P(M.crema,B(.131,.032,.136),a,1.255,z);
      }
    }
  }
  // Espositore dolci, terminale e lettore.
  P(M.verde,B(.72,.36,.04),-.281,1.31,-.116);
  for(let j=0;j<3;j++){
    const y=1.137+j*.117,z=.146-j*.092;
    P(M.oro,B(.724,.014,.158),-.281,y,z);
    for(let i=0;i<8;i++)P(M.colori[(i+j*3)%8],B(.081,.098,.102),-.588+i*.088,y+.057,z);
  }
  P(M.nero,B(.47,.055,.34),1.976,1.148,-.032);
  P(M.nero,B(.085,.225,.083),1.976,1.267,-.074);
  P(M.nero,B(.437,.295,.052),1.976,1.453,-.04,0,-.18);
  P(M.schermo,L(.397,.25),1.976,1.458,-.012,0,-.18);
  P(M.bianco,B(.16,.109,.177),1.602,1.175,-.051);
  P(M.nero,B(.128,.009,.013),1.602,1.232,-.014);
  P(M.nero,B(.112,.055,.184),1.303,1.16,.206,0,.19);
  P(M.schermo,B(.087,.009,.06),1.303,1.197,.168,0,.19);
  for(let i=0;i<12;i++)P(i===11?M.verde:M.interno,B(.021,.007,.013),1.274+i%3*.029,1.189-Math.floor(i/3)*.004,.213+Math.floor(i/3)*.02,0,.19);
  P(M.oro,C(.133,.118,.023,20),.737,1.132,.145);
  P(M.ombra,C(.118,.118,.004,20),.737,1.145,.145);
  for(let i=0;i<4;i++)P(i%2?M.oro:M.acciaio,C(.013,.013,.003,10),.69+i*.027,1.149,.14+Math.sin(i)*.026);
}

export function tabacchi(P,M){
  P(M.ombra,B(4.8,2.4,.085),0,1.2,-.157);
  P(M.verde,B(4.77,.68,.38),0,.34,0);
  for(let i=0;i<8;i++)for(let j=0;j<3;j++){
    const x=(i-3.5)*.59,y=.145+j*.208;
    P(M.rovere,B(.579,.197,.024),x,y,.185);
    P(M.oro,B(.141,.015,.021),x,y+.026,.205);
  }
  const pack=B(.073,.151,.067);
  for(let j=0;j<7;j++){
    const y=.711+j*.226;
    P(M.verde,B(4.72,.026,.29),0,y,.031);
    P(M.oro,B(4.72,.019,.012),0,y+.016,.177);
    for(let i=0;i<56;i++){
      const x=(i-27.5)*.083;
      P(M.pacchi[(Math.floor(i/4)+j*3)%8],pack,x,y+.095,.103,0,-.19);
    }
  }
  for(const x of [-2.377,-1.188,0,1.188,2.377])P(M.oro,B(.024,2.4,.029),x,1.2,.181);
  P(M.verde,B(4.8,.133,.4),0,2.333,0);
  P(M.oro,B(4.8,.015,.014),0,2.393,.193);
  P(M.luce,B(4.71,.018,.023),0,2.259,.163);
}

export function gondola(P,M,v=0){
  const rnd=dice(142+v);
  P(M.ombra,B(2.15,1.43,.045),0,.715,0);
  P(M.verde,B(2.2,.115,.8),0,.0575,0);
  for(const x of [-1.079,1.079])P(M.rovere,B(.042,1.49,.785),x,.745,0);
  P(M.rovere,B(2.2,.032,.156),0,1.484,0);
  for(const s of [-1,1]){
    const a=s>0?0:pi;
    for(let j=0;j<4;j++){
      const y=.137+j*.338;
      P(M.interno,B(2.12,.025,.366),0,y,s*.205);
      P(M.verde,B(2.13,.052,.021),0,y-.006,s*.388);
      P(M.oro,B(2.13,.006,.023),0,y+.02,s*.388);
      for(let i=0;i<6;i++)P(M.bianco,B(.097,.024,.003),(i-2.5)*.34,y-.006,s*.4);
      if(j===3){
        for(let i=0;i<11;i++)P(M.buste[(Math.floor(i/2)+v+8)%8],sacchetto,(i-5)*.186,y+.014,s*.282,a,-.12,rnd()*.08-.04);
      }else if(j===0){
        for(let i=0;i<18;i++){
          const x=(i-8.5)*.113;
          P(M.acqua,bottiglia,x,y+.013,s*.305);
          P(M.colori[(v+2+Math.floor(i/6))%8],C(.015,.015,.022,6),x,y+.228,s*.305);
          P(M.colori[(v+2+Math.floor(i/6))%8],L(.057,.062),x,y+.111,s*.339,a);
        }
      }else{
        const n=j===1?15:19;
        for(let i=0;i<n;i++){
          const x=(i-(n-1)/2)*(2.06/n),k=(Math.floor(i/3)+v+j*2)%8;
          P(j===1?M.buste[k]:M.colori[k],j===1?B(.128,.236,.156):B(.096,.178,.064),x,y+(j===1?.132:.103),s*.285,a);
          if(j===2)P(M.crema,L(.082,.031),x,y+.13,s*.318,a);
        }
      }
    }
  }
}

export function frigo(P,M,v=0){
  P(M.nero,B(.7,2,.075),0,1,-.3125);
  P(M.interno,B(.61,1.69,.024),0,1.013,-.269);
  for(const s of [-1,1]){
    P(M.verde,B(.045,2,.7),s*.3275,1,0);
    P(M.luce,B(.012,1.64,.018),s*.295,1.014,.246);
    P(M.acciaio,B(.027,1.723,.036),s*.296,1.012,.326);
  }
  P(M.verde,B(.65,.15,.69),0,.075,0);
  P(M.verde,B(.65,.134,.69),0,1.933,0);
  for(let j=0;j<5;j++)P(M.nero,B(.51,.008,.009),0,.036+j*.018,.346);
  for(const y of [.165,1.86])P(M.acciaio,B(.606,.029,.035),0,y,.326);
  P(M.vetro,B(.57,1.67,.008),0,1.012,.325);
  P(M.acciaio,C(.012,.012,.49,8),.252,1.014,.39);
  for(const y of [.798,1.23])P(M.acciaio,B(.023,.026,.068),.252,y,.361);
  for(let j=0;j<5;j++){
    const y=.206+j*.326;
    P(M.interno,B(.601,.018,.533),0,y,.015);
    P(M.acciaio,B(.6,.026,.012),0,y,.28);
    for(let i=0;i<7;i++){
      const x=(i-3)*.081,k=(j+v+Math.floor(i/4))%8;
      if(j%2===0)bott(P,M,x,y+.01,.203,k);
      else{
        P(M.colori[k],C(.033,.033,.151,10),x,y+.085,.203);
        P(M.acciaio,C(.032,.032,.008,10),x,y+.164,.203);
        P(M.bianco,L(.046,.025),x,y+.095,.237);
      }
    }
  }
}

export function macchina(P,M){
  P(M.nero,B(.795,.065,.49),0,.038,0);
  P(M.acciaio,B(.78,.32,.196),0,.221,-.146);
  P(M.verde,B(.8,.139,.454),0,.382,-.019);
  P(M.acciaio,B(.794,.021,.465),0,.459,-.017);
  P(M.oro,B(.78,.009,.011),0,.332,.211);
  P(M.acciaio,B(.747,.026,.241),0,.078,.115);
  for(let i=0;i<24;i++)P(M.nero,B(.009,.003,.195),(i-11.5)*.03,.092,.116);
  for(const s of [-1,1]){
    const x=s*.168;
    P(M.acciaio,C(.065,.055,.068,16),x,.283,.106);
    P(M.nero,C(.057,.057,.015,16),x,.245,.106);
    P(M.acciaio,C(.052,.037,.036,12),x,.222,.106);
    P(M.gomma,C(.015,.019,.159,10),x,.238,.222,0,H);
    for(const d of [-1,1])P(M.acciaio,C(.006,.006,.031,8),x+d*.018,.193,.106);
    for(let i=0;i<5;i++)P(i===2?M.luce:M.nero,C(.012,.012,.012,8),x+(i-2)*.036,.39,.214,0,H);
    P(M.nero,C(.03,.03,.046,12),s*.345,.372,.226,0,H);
    P(M.acciaio,C(.007,.007,.176,8),s*.342,.226,.122,0,-.25,s*.17);
    P(M.nero,C(.011,.011,.036,8),s*.356,.14,.145);
    for(let i=0;i<2;i++){
      const a=s*(.066+i*.121);
      P(M.bianco,C(.03,.043,.065,12),a,.502,-.055);
      P(M.bianco,new T.TorusGeometry(.019,.005,5,10),a+.038,.5,-.055);
    }
  }
  // Macinacaffè affiancato.
  const x=.535;
  P(M.nero,B(.213,.038,.314),x,.02,0);
  P(M.verde,C(.088,.098,.238,16),x,.151,-.053);
  P(M.acciaio,C(.102,.102,.049,16),x,.289,-.053);
  P(M.caffe,C(.091,.054,.112,16),x,.369,-.053);
  P(M.vetro,C(.105,.058,.153,16),x,.392,-.053);
  P(M.nero,C(.108,.108,.018,16),x,.477,-.053);
  P(M.acciaio,B(.066,.077,.105),x,.235,.073);
  P(M.nero,B(.049,.035,.045),x,.187,.103);
}

export function giornali(P,M){
  P(M.verde,B(1.4,1.8,.065),0,.9,-.167);
  for(const s of [-1,1])P(M.rovere,B(.036,1.8,.4),s*.682,.9,0);
  for(let j=0;j<5;j++){
    const y=.045+j*.345;
    P(M.rovere,B(1.33,.023,.34),0,y,.009);
    for(let i=0;i<6;i++){
      const x=(i-2.5)*.216;
      P(M.crema,B(.205,.303,.034),x,y+.166,.077,0,-.22);
      P(M.riviste[(i+j*3)%8],L(.204,.301),x,y+.17,.095,0,-.22);
    }
    P(M.oro,B(1.35,.018,.016),0,y+.085,.151);
    P(M.verde,B(1.35,.041,.025),0,y+.021,.17);
  }
}

const anello=new T.TorusGeometry(.171,.009,6,24);
export function sgabello(P,M){
  P(M.verde,C(.199,.193,.072,28),0,.714,0);
  P(M.oro,C(.193,.193,.012,28),0,.675,0);
  P(M.rovere,C(.183,.174,.035,24),0,.652,0);
  for(let i=0;i<4;i++){
    const a=i*H+pi/4,x=Math.sin(a),z=Math.cos(a);
    P(M.rovere,C(.019,.014,.651,8),x*.163,.324,z*.163,a,-.148);
    P(M.oro,C(.016,.016,.037,8),x*.208,.02,z*.208,a,-.148);
  }
  P(M.oro,anello,0,.271,0,0,H);
}
