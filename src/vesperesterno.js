import * as T from 'three';
import {masso,cespuglio} from './fiori.js';
import {rb,bx,cy,pl,tex,std,tiled} from './cantiere.js';
import {piano,qui} from './luogo.js';
import {insegna} from './palazzi.js';
import {acqua as acquaviva} from './vesperdentro.js';

export function fuori(K,M,O,A){
  const E=K.e,PI=Math.PI,H=PI/2;
  let seed=87341;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const B=(m,w,h,d,x,y,z,r=0)=>E(m,bx(w,h,d),x,y,z,r);
  const C=(m,a,b,h,n,x,y,z)=>E(m,cy(a,b,h,n),x,y,z);
  const lamp=(c,g,n)=>K.lit(std(c,.32,.08,{emissive:c}),g,n);
  const led=lamp(0xffd49a,.48,3.8);
  const oro=lamp(0xffdf9f,.32,2.1);
  const acqua=lamp(0x56b9bc,.12,.65);
  const bronzo=std(0x493b31,.35,.72);
  const met=std(0x262625,.34,.72);
  const vet=std(0x243338,.19,.38);
  const ombra=std(0x151b1c,.76,0);
  const cemento=std(0xb9b3a7,.83,.03);
  const bordo=std(0xd7d0c0,.67,.06);
  const terra=std(0x352d23,.98,0);
  const verde=[0x354628,0x485b32,0x53683a,0x293d25,0x64734b].map(c=>std(c,.94,0));
  const vetro=std(0xbad5d4,.13,.06,{
    transparent:true,opacity:.27,depthWrite:false,side:T.DoubleSide
  });
  const piscina=std(0x318e99,.14,.12,{
    transparent:true,opacity:.76,emissive:0x10484c,emissiveIntensity:.42,
    side:T.DoubleSide
  });

  // Campioni procedurali con fughe e variazioni di cava.
  function superficie(tipo){
    const map=tex(1024,1024,c=>{
      const r=(a,b)=>a+(b-a)*rnd();
      const col=(v,a=1)=>`rgba(${v[0]|0},${v[1]|0},${v[2]|0},${a})`;
      const base=tipo===0?[195,181,158]:tipo===1?[111,74,45]:
        tipo===2?[74,74,71]:tipo===3?[92,87,78]:[77,94,55];
      c.fillStyle=col(base);c.fillRect(0,0,1024,1024);
      if(tipo===4){
        for(let i=0;i<62000;i++){
          const x=r(0,1024),y=r(0,1024),v=r(-22,22);
          c.fillStyle=col(base.map(k=>k+v),.52);
          c.fillRect(x,y,r(1,4),r(1,7));
        }
        return;
      }
      const rows=[4,24,8,12][tipo],hh=1024/rows;
      for(let j=0;j<rows;j++){
        let x=-(j%2)*143;
        while(x<1024){
          const w=tipo===1?1400:tipo===3?r(115,330):tipo===2?256:512;
          const y=j*hh,v=r(-12,12);
          c.fillStyle=col(base.map(k=>k+v));
          c.fillRect(x,y,w,hh);
          for(let k=0;k<(tipo===1?100:180);k++){
            const xx=x+r(0,w),yy=y+r(0,hh);
            c.fillStyle=rnd()<.5?'rgba(255,244,218,.11)':'rgba(34,22,13,.12)';
            c.fillRect(xx,yy,Math.min(x+w-xx,r(2,tipo===0?95:tipo===1?175:11)),r(.4,2.4));
          }
          c.strokeStyle=tipo===1?'rgba(28,16,10,.78)':'rgba(34,32,28,.48)';
          c.lineWidth=tipo===3?5:tipo===1?4:2;
          c.strokeRect(x,y,w,hh);
          x+=w;
        }
      }
      for(let i=0;i<35000;i++){
        c.fillStyle=rnd()<.5?'rgba(255,255,255,.075)':'rgba(0,0,0,.09)';
        c.fillRect(r(0,1024),r(0,1024),r(1,3),r(1,3));
      }
    });
    map.wrapS=map.wrapT=T.RepeatWrapping;
    map.colorSpace=T.SRGBColorSpace;
    return std(0xffffff,tipo===1?.59:.88,.01,{map});
  }
  const trav=superficie(0),legno=superficie(1),basalto=superficie(2);
  const muro=superficie(3),prato=superficie(4);
  const TBox=(m,w,h,d,x,y,z,u=3,v=3,r=0)=>
    E(m,tiled(w,h,d,[u,v]),x,y,z,r);

  // Profilo continuo dei solai, raccordi anche sui nastri luminosi.
  function anello(w,d,r){
    let p=[];
    for(const [x,z,a] of [[w/2-r,d/2-r,0],[-w/2+r,d/2-r,H],
      [-w/2+r,-d/2+r,PI],[w/2-r,-d/2+r,3*H]]){
      for(let k=0;k<=6;k++){
        let t=a+k*H/6;
        p.push([x+r*Math.cos(t),z+r*Math.sin(t)]);
      }
    }
    return p;
  }
  function profilo(w,d,r,h,chiuso=true){
    const p=anello(w,d,r),v=[],uv=[],ix=[];
    let s=0;
    for(let i=0;i<p.length;i++){
      const [x,z]=p[i],[X,Z]=p[(i+1)%p.length];
      const l=Math.hypot(X-x,Z-z),a=v.length/3;
      v.push(x,0,z,x,h,z,X,h,Z,X,0,Z);
      uv.push(s/3,0,s/3,h/2,(s+l)/3,h/2,(s+l)/3,0);
      ix.push(a,a+1,a+2,a,a+2,a+3);
      s+=l;
    }
    if(chiuso)for(const y of [0,h]){
      const a=v.length/3;
      v.push(0,y,0);uv.push(0,0);
      for(const [x,z] of p){v.push(x,y,z);uv.push(x/3,z/3)}
      for(let i=0;i<p.length;i++){
        const b=a+1+i,c=a+1+(i+1)%p.length;
        if(y===0)ix.push(a,b,c);else ix.push(a,c,b);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(v,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(ix);g.computeVertexNormals();
    return g;
  }
  function lastra(x,z,w,d,y,r=1.28){
    E(trav,profilo(w,d,r,.44),x,y-.44,z);
    E(bordo,profilo(w+.025,d+.025,r,.055),x,y-.055,z);
    E(legno,profilo(w-.38,d-.38,r-.19,.065),x,y-.505,z);
    E(led,profilo(w-.19,d-.19,r-.095,.038,false),x,y-.48,z);
    E(bronzo,profilo(w-.29,d-.29,r-.145,.035,false),x,y-.51,z);
  }
  function parapetto(x,z,w,d,y,r=1.28){
    E(met,profilo(w-.36,d-.36,r-.18,.095,false),x,y+.025,z);
    E(vetro,profilo(w-.4,d-.4,r-.2,1.08,false),x,y+.08,z);
    E(bronzo,profilo(w-.4,d-.4,r-.2,.031,false),x,y+1.16,z);
    for(const s of [-1,1]){
      const n=Math.ceil((w-2*r)/2.5),q=Math.ceil((d-2*r)/2.5);
      for(let i=0;i<=n;i++)
        B(M.ferro,.025,1.05,.032,x+(i/n-.5)*(w-2*r),y+.63,z+s*(d/2-.2));
      for(let i=0;i<=q;i++)
        B(M.ferro,.032,1.05,.025,x+s*(w/2-.2),y+.63,z+(i/q-.5)*(d-2*r));
    }
  }

  // Quinte interne delle camere e tendaggi a pieghe.
  const tende=[0xb8a894,0x877967,0xd1c2a8,0x9b8b76].map(c=>std(c,.92,0));
  const stanze=[0xffcf91,0xf6bb78,0xffdfad].map(c=>lamp(c,.14,1.03));
  const riflesso=std(0x526265,.15,.23,{
    transparent:true,opacity:.27,depthWrite:false,side:T.DoubleSide
  });
  function camere(P,L,y,h,passo=5.2){
    const n=Math.max(1,Math.round(L/passo)),u=L/n;
    P(met,bx(L,.14,.28),0,y+.07,0);
    P(met,bx(L,.13,.28),0,y+h-.065,0);
    for(let i=0;i<n;i++){
      const x=-L/2+(i+.5)*u,accesa=rnd()<.47;
      const m=accesa?stanze[(rnd()*3)|0]:vet;
      P(m,bx(u-.06,h-.2,.07),x,y+h/2,-.44);
      P(ombra,bx(.1,h,.48),x-u/2,y+h/2,-.21);
      P(riflesso,pl(u-.06,h-.18),x,y+h/2,.016);
      for(const s of [-1,1]){
        const w=u*(.09+.13*rnd()),t=tende[(rnd()*4)|0];
        P(t,bx(w,h-.24,.075),x+s*(u/2-w/2-.065),y+h/2,-.19);
        for(let j=1;j<=3;j++)
          P(t,bx(.055,h-.24,.085),x+s*(u/2-.065-j*w/4),y+h/2,-.13);
      }
      if(accesa){
        P(legno,bx(u*.41,.48,.13),x,y+.53,-.32);
        P(oro,bx(.31,.22,.11),x+u*.21,y+1.16,-.28);
        P(bronzo,bx(.035,.38,.04),x+u*.21,y+.88,-.28);
      }
      for(let j=0;j<3;j++)
        P(met,bx(j===0?.1:.052,h,.14),x-u/2+j*u/3,y+h/2,.04);
      if(i%3===0){
        P(trav,tiled(.46,h,.51,[2.6,2.6]),x-u/2,y+h/2,.15);
        for(let j=0;j<4;j++)
          P(legno,bx(.047,h-.1,.13),x-u/2-.15+j*.1,y+h/2,.445);
      }
    }
    P(met,bx(.1,h,.16),L/2,y+h/2,.04);
  }
  function pareti(x,z,w,d,fn){
    fn(qui(E,x,0,z+d/2,0),w,0);
    fn(qui(E,x+w/2,0,z,H),d,1);
    fn(qui(E,x,0,z-d/2,PI),w,2);
    fn(qui(E,x-w/2,0,z,-H),d,3);
  }

  // Atrio a doppia altezza. Il vano centrale resta al chiamante.
  function atrio(P,L){
    const n=Math.ceil(L/1.82),u=L/n;
    for(let i=0;i<n;i++){
      const x=-L/2+(i+.5)*u;
      P(M.glass,pl(u-.055,7.06),x,3.58,0);
      P(met,bx(.072,7.1,.18),x-u/2,3.55,.025);
      if(i%4===0)P(trav,tiled(.54,7.1,.72,[3,2.6]),x-u/2,3.55,-.24);
    }
    P(met,bx(.072,7.1,.18),L/2,3.55,.025);
    for(const y of [.1,3.78,6.99])P(met,bx(L,.09,.19),0,y,.025);
  }
  atrio(qui(E,-35,0,4,0),10);
  atrio(qui(E,10,0,4,0),8);
  atrio(qui(E,-40,0,-19,-H),46);
  atrio(qui(E,-13,0,-42,PI),54);
  // lato della terrazza: vetrata e porte le mette vesperdentro.js; qui solo il muro della spa, con il vano della porta
  TBox(trav,.36,7.1,23,14.2,3.55,-30.45);TBox(trav,.36,7.1,3.05,14.2,3.55,-15.52);TBox(trav,.36,4.4,1.9,14.2,4.9,-18);
  for(const x of [-39.55,-30.4,6.4,13.55]){
    TBox(trav,.75,7.1,1.05,x,3.55,3.45);
    B(led,.035,6.48,.035,x+.26,3.48,3.99);
  }

  // Vegetazione a masse irregolari, con ricadute oltre il bordo.
  function ciuffo(P,x,y,z,w,h,d){
    cespuglio(P,x,y-h,z,(w+d)/2,h*2,rnd()*99|0);
  }
  function fioriera(P,x,y,L,pendente=true){
    P(cemento,bx(L,.38,.65),x,y+.19,-.76);
    P(terra,bx(L-.1,.055,.55),x,y+.39,-.76);
    const n=Math.ceil(L/.56);
    for(let i=0;i<n;i++){
      const xx=x+L*((i+.5)/n-.5);
      ciuffo(P,xx,y+.52,-.72,.38,.18+rnd()*.29,.37);
      if(pendente&&rnd()<.7){
        const h=.19+rnd()*.57;
        ciuffo(P,xx,y+.32,-.31,.27,.25,.42);
        ciuffo(P,xx,y+.22-h*.52,.015,.15,h*.66,.17);
        if(rnd()<.45)ciuffo(P,xx+.13,y+.11-h,.035,.085,.23,.09);
      }
    }
  }

  // Gradoni sfalsati e attico arretrato.
  const piani=[
    [-40,14,-42,4],[-39.8,12.4,-41,1.6],
    [-37.2,13.3,-40,-.8],[-38,10.8,-39,-3.2],
    [-35.6,10.1,-38,-5.6]
  ];
  for(let i=0;i<5;i++){
    const [a,b,c,f]=piani[i],x=(a+b)/2,z=(c+f)/2,w=b-a,d=f-c,y=7.6+i*3.6;
    lastra(x,z,w,d,y-(i===3?.07:0)); // all’attico il parquet della suite sta sopra la lastra
    parapetto(x,z,w,d,y);
    if(i===4)break;
    const [aa,bb,cc,ff]=piani[i+1];
    const l=Math.max(a,aa)+1.2,r=Math.min(b,bb)-1.2;
    const retro=Math.max(c,cc)+1.2,fronte=ff-(i===3?2.45:1.04);
    // all'attico la facciata davanti alla suite resta aperta: la vetrata è quella vera della stanza
    pareti((l+r)/2,(retro+fronte)/2,r-l,fronte-retro,
      (P,L,s)=>s===0&&i===3?0:camere(P,L,y,3.1));
    if(i===3){camere(qui(E,(l-26.2)/2,0,fronte,0),-26.2-l,y,3.1,4);camere(qui(E,(r-1.8)/2,0,fronte,0),r+1.8,y,3.1,5);for(const xx of [-26.1,-1.9])TBox(trav,.25,3.1,.9,xx,y+1.55,fronte-.4)}
    const F=qui(E,x,0,f,0);
    for(let j=0;j<6;j++){
      const xx=(j-2.5)*(w-3)/6;
      if(i===3&&x+xx>-12)continue;
      fioriera(F,xx,y,3.3+rnd()*2.2);
    }
    for(const s of [-1,1]){
      const P=qui(E,x+s*w/2,0,z,s*H);
      for(let j=0;j<4;j++)fioriera(P,(j-1.5)*(d-4)/4,y,3.1+rnd()*2);
    }
    for(let j=0;j<10;j++){
      const xx=a+2.6+j*(w-5.2)/9;
      C(led,.075,.075,.024,8,xx,y-.518,f-1.05);
    }
  }

  // Vasca privata, vetro strutturale e sfioro.
  TBox(trav,15.2,.23,3.68,-2.4,18.515,-5.44);
  // vasca vera: fondo e pareti di mosaico, acqua trasparente
  B(piscina,14.82,.03,3.31,-2.4,18.635,-5.44);B(piscina,14.82,.8,.03,-2.4,19.03,-7.05);for(const x of [-9.79,4.99])B(piscina,.03,.8,3.28,x,19.03,-5.44);
  B(vetro,14.94,1.04,.085,-2.4,19.13,-3.755);
  B(acqua,14.85,.042,.065,-2.4,19.435,-3.79);
  E(acquaviva(K,0x35c4d2,.44),pl(14.82,3.28).rotateX(-H),-2.4,19.431,-5.44);
  for(const x of [-9.9,5.1])B(vetro,.075,1.04,3.4,x,19.13,-5.44);
  B(trav,15.1,.88,.18,-2.4,19.06,-7.16);
  B(led,14.7,.035,.055,-2.4,18.69,-3.7);

  // Locale tecnico schermato da doghe verticali.
  TBox(cemento,18,2.45,10,-13,23.225,-25);
  pareti(-13,-25,19.2,11.2,(P,L)=>{
    const n=Math.ceil(L/.29);
    for(let i=0;i<n;i++)
      P(legno,bx(.125,2.68,.22),-L/2+(i+.5)*L/n,23.34,0,.22);
    P(met,bx(L,.11,.26),0,24.68,0);
  });
  B(met,19.3,.15,11.3,-13,24.52,-25);
  for(const x of [-30,-24,-4,3]){
    fioriera(qui(E,x,0,-5.6,0),0,22,4.2);
  }

  // Corpo basso della spa.
  lastra(27,-28,26,28,3.8,.82);
  lastra(27,-28,26,28,7.6,.82);
  parapetto(27,-28,26,28,7.6,.82);
  for(const y of [0,3.8]){
    pareti(27,-28,24.8,26.8,(P,L,s)=>{
      if(y===0&&(s===0||s===3))return
      const h=3.3;
      P(ombra,bx(L,h,.28),0,y+h/2,-.16);
      const n=Math.floor(L/4);
      for(let i=0;i<n;i++){
        const x=-L/2+(i+.5)*L/n;
        P(vet,bx(L/n-.14,1.05,.12),x,y+1.78,.045);
        P(bronzo,bx(L/n-.12,.072,.16),x,y+1.23,.08);
        P(oro,bx(L/n-.3,.026,.05),x,y+2.27,.12);
      }
      for(let j=0;j<L/.23;j++){
        const x=-L/2+j*.23;
        if(Math.abs((x+L/2)%4-2)<.55){
          P(legno,bx(.105,1.17,.23),x,y+.585,.22,.16);
          P(legno,bx(.105,.95,.23),x,y+2.825,.22,.16);
        }else P(legno,bx(.105,h,.23),x,y+h/2,.22,.16);
      }
      if(s===0||s===1)for(const x of [-L/2+.24,L/2-.24])
        P(trav,tiled(.47,h,.68,[2.6,2.6]),x,y+h/2,.1);
    });
  }
  for(const x of [18,25,32,37])fioriera(qui(E,x,0,-14,0),0,7.6,3.2);

  // Giardino e piazzale. La terrazza della piscina resta libera.
  function suolo(m,rett,y,u){
    const g=piano(rett,0,[u,u]);
    g.translate(0,y,0);K.t(m,g);
  }
  suolo(prato,[[-44,-40,-44,4],[-40,14,-44,-42],[14,44,-44,-42],
    [40,44,-42,-14],[14,44,-14,-12],[42,44,-12,22],
    [-44,14,4,43],[14,44,22,43],[-44,44,43,44]],.004,4);
  suolo(basalto,[[-16,-6,16,44],[-30,6,4,9]],.008,3.6);

  function disco(m,x,z,rx,rz,y){
    const g=new T.CircleGeometry(1,64);
    g.rotateX(-H);g.scale(rx,1,rz);g.translate(x,y,z);
    const p=g.attributes.position,u=g.attributes.uv;
    for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/3.6,p.getZ(i)/3.6);
    K.t(m,g);
  }
  disco(bordo,-12,15,19.1,11.45,.009);
  disco(basalto,-12,15,18.83,11.18,.012);
  suolo(basalto,[[-16,-6,21,28]],.016,3.6);
  for(const x of [-16.13,-5.87])
    TBox(trav,.23,.095,17.05,x,.0475,34.47);
  for(const x of [-25.5,1.5]){
    for(let i=0;i<5;i++)
      TBox(trav,1.5,.078,.66,x,.042,6+i*.81);
  }
  // Joint de drainage à l'entrée.
  B(met,9.94,.035,.19,-11,.027,41.45);
  for(let j=0;j<64;j++)
    B(M.ferro,.034,.018,.17,-15.86+j*.154,.05,41.45);

  function siepe(x,z,w,d,h){
    B(verde[3],w,h*.76,d,x,h*.38,z);
    const n=Math.ceil(Math.max(w,d)/.74);
    for(let i=0;i<n;i++){
      const t=(i+.5)/n-.5;
      ciuffo(E,x+(w>d?w*t:0),h*.76,z+(d>=w?d*t:0),
        w>d?.55:w*.65,h*(.27+rnd()*.13),d>=w?.55:d*.65);
    }
  }
  siepe(-42,22,1.25,34,1.15);
  siepe(-30,39.4,18,1.15,.85);
  siepe(22,39.6,36,1.4,1.05);
  siepe(42.8,32,.95,17,1.17);
  siepe(-18.2,33.3,.83,10.5,.56);
  siepe(-3.8,31.6,.83,9,.56);
  siepe(10.9,13,1.05,15,.71);
  siepe(-35.6,12,1.2,12,.72);
  const rocce=[std(0x827d70,.96,0),std(0xa6a090,.94,0),std(0x69685f,.96,0)];
  for(const [x,z] of [[-36,24],[-27,31],[5,30],[31,32],[10,7],[-38,35]]){
    for(let i=0;i<5;i++){
      const s=.26+rnd()*.62;
      E(rocce[i%3],masso(s*1.2,i),
        x+rnd()*2,0,z+rnd()*1.8,rnd()*PI,.15,rnd()*.35);
    }
    for(let i=0;i<13;i++)
      ciuffo(E,x+rnd()*3-.5,.22,z+rnd()*3-.6,.36,.19+rnd()*.37,.38);
  }
  function paletto(x,z){
    B(met,.16,.63,.16,x,.315,z);
    B(led,.145,.105,.145,x,.64,z);
    B(bronzo,.19,.045,.19,x,.715,z);
    B(met,.28,.05,.28,x,.032,z);
  }
  for(const x of [-16.75,-5.25])
    for(const z of [27.2,31.5,35.8,40.1])paletto(x,z);
  for(const a of [.18,.52,.86,2.28,2.62,2.96])
    paletto(-12+19.65*Math.cos(a),15+11.95*Math.sin(a));

  // Recinzione in pietra a spacco.
  for(const [a,b] of [[-44,-16.65],[-5.35,44]]){
    const w=b-a,x=(a+b)/2;
    TBox(muro,w,2.4,.69,x,1.2,42.95,3.2,2.4);
    TBox(trav,w,.13,.8,x,2.43,42.95);
    B(met,w,.075,.755,x,.11,42.95);
  }
  for(const x of [-16.48,-5.52]){
    TBox(trav,.96,3,.98,x,1.5,42.91,2.6,2.6);
    B(bronzo,1.025,.105,1.04,x,3.025,42.91);
    B(met,.14,2.23,.045,x,1.55,43.416);
    B(led,.048,2.11,.025,x,1.55,43.448);
    B(led,.6,.035,.055,x,.18,43.425);
    B(met,.22,.42,.09,x,1.32,42.37);
    B(oro,.08,.026,.025,x,1.38,42.315);
  }

  // Cancello scorrevole raccolto dietro al muro di sinistra.
  const gx=-21.64;
  for(const y of [.18,1.12,2.35])B(met,10.05,.13,.14,gx,y,42.12);
  for(let i=0;i<=57;i++)
    B(met,.068,2.25,.115,gx-4.97+i*9.94/57,1.26,42.12);
  for(const x of [gx-4.97,gx+4.97])B(bronzo,.16,2.43,.17,x,1.23,42.12);
  B(met,20.2,.022,.07,-16.55,.026,42.12);

  // Targa in bronzo retroilluminata, lettere in rilievo.
  TBox(muro,15,2.66,.83,-26.5,1.33,42.94,3.5,2.3);
  B(oro,12.91,1.77,.048,-26.5,1.36,43.39);
  B(bronzo,12.82,1.68,.11,-26.5,1.36,43.44);
  B(met,12.68,1.56,.035,-26.5,1.36,43.51);
  insegna(K,'esterno',['MAISON VESPER'],10.8,.7,-26.5,1.59,43.55,0,
    {giorno:.45,notte:2.4});
  insegna(K,'esterno',['HOTEL & PRIVATE CLUB'],6.65,.27,-26.5,.95,43.55,0,
    {giorno:.4,notte:2});
  for(const x of [-32.2,-20.8])
    B(oro,.027,1.19,.035,x,1.36,43.55);

  // Lama d'acqua nella nicchia accanto alla targa.
  TBox(muro,5.5,2.52,.83,-37.15,1.26,42.94);
  B(met,4.73,1.98,.11,-37.15,1.32,43.4);
  B(bronzo,4.49,.12,.33,-37.15,2.21,43.51);
  B(led,4.29,.033,.055,-37.15,2.14,43.65);
  B(piscina,4.24,1.85,.035,-37.15,1.205,43.66);
  for(let j=0;j<32;j++)
    B(vetro,.012+rnd()*.025,1.82,.018,-39.2+j*.132,1.21,43.687);
  B(met,5.08,.27,.57,-37.15,.135,43.66);
  B(acqua,4.86,.027,.41,-37.15,.28,43.66);
  for(const x of [-41,-33.5,-29,-24,-19,-2,5,12,19,26,33,40]){
    B(met,.46,.085,.25,x,.047,43.66);
    B(led,.36,.022,.13,x,.099,43.65);
  }

  // Guardiola vetrata con copertura aggettante.
  TBox(trav,3.8,.19,3.95,-3.6,.095,39.95);
  TBox(trav,3.55,.73,3.65,-3.6,.53,39.95);
  B(ombra,3.36,.1,3.46,-3.6,2.81,39.95);
  pareti(-3.6,39.95,3.48,3.58,(P,L,s)=>{
    P(M.glass,pl(L,1.91),0,1.84,0);
    for(const x of [-L/2,0,L/2])P(met,bx(.083,2.02,.105),x,1.84,.01);
    for(const y of [.88,2.78])P(met,bx(L,.095,.135),0,y,0);
    if(s===1)for(let j=0;j<9;j++)
      P(legno,bx(.08,1.86,.13),-1.4+j*.19,1.83,.12,.32);
  });
  B(legno,2.7,.12,.72,-3.6,1.07,40.91);
  B(met,.68,.39,.09,-3.73,1.36,40.8);
  B(bronzo,.08,.23,.08,-3.73,1.16,40.8);
  B(led,1.85,.045,.27,-3.6,2.73,39.95);
  E(trav,profilo(4.34,4.48,.32,.31),-3.6,2.84,39.95);
  E(led,profilo(4.12,4.26,.21,.038,false),-3.6,2.8,39.95);
  E(met,profilo(4.38,4.52,.34,.076),-3.6,3.15,39.95);
}
