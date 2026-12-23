import {bx,cy,pl,tex,std,tiled} from './cantiere.js';
import {piano} from './luogo.js';
import {lati,facciata,passo,cornicione,fascia,angolo,comignolo} from './palazzi.js';

export function fuori(K,M,O,A){
  const E=K.e,PI=Math.PI;
  const {F,L,R,D}=lati(E,-30,30,-30,12);
  const H=24.2;
  let seed=87341;
  function rnd(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  function box(P,m,x,y,z,w,h,d){
    P(m,bx(w,h,d),x,y,z);
  }
  function quadro(P,m,x,y,z,w,h){
    P(m,pl(w,h),x,y,z);
  }
  function dipinto(w,h,draw,day,night){
    const map=tex(w,h,draw);
    const m=std(0xffffff,.53,0,{
      map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:day
    });
    return K.lit(m,day,night);
  }
  function rumore(c,w,h,n){
    for(let i=0;i<n;i++){
      c.fillStyle=rnd()<.5?'rgba(45,28,12,.055)':'rgba(255,255,245,.085)';
      c.fillRect(rnd()*w,rnd()*h,1+rnd()*3,1+rnd()*2);
    }
  }

  // Intonaco a calce leggermente dilavato.
  const calce=tex(1024,1024,c=>{
    c.fillStyle='#d5b78e';
    c.fillRect(0,0,1024,1024);
    for(let i=0;i<320;i++){
      const x=rnd()*1024,y=rnd()*1024,r=12+rnd()*95;
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,rnd()<.5?'rgba(112,75,43,.07)':'rgba(255,248,220,.12)');
      g.addColorStop(1,'rgba(200,165,123,0)');
      c.fillStyle=g;
      c.fillRect(x-r,y-r,2*r,2*r);
    }
    rumore(c,1024,1024,56000);
  });
  const ocra=std(0xffffff,.94,0,{map:calce});
  const legno=std(0x482c20,.5,.04);
  const noce=std(0x70442d,.54,.02);
  const bronzo=std(0x584b3b,.39,.62);
  const crema=std(0xd8d1bd,.73,.08);
  const ombra=std(0x353430,.82,.08);
  const verde=std(0x345348,.83,0);
  const bordeaux=std(0x793d35,.84,0);
  const tela=std(0xe1cfaa,.89,0);
  const tubi=std(0x716b60,.46,.54);

  // Lastre in pietra chiara, fughe sfalsate.
  const lastra=tex(1024,1024,c=>{
    c.fillStyle='#98958c';
    c.fillRect(0,0,1024,1024);
    for(let j=0;j<8;j++){
      for(let i=-1;i<5;i++){
        const x=i*256+(j%2)*128,y=j*128;
        const v=189+Math.floor(rnd()*17);
        c.fillStyle=`rgb(${v+6},${v+3},${v-7})`;
        c.fillRect(x+1.5,y+1.5,253,125);
        c.fillStyle='rgba(255,255,255,.25)';
        c.fillRect(x+2,y+2,252,1.5);
        c.fillRect(x+2,y+2,1.5,124);
        c.fillStyle='rgba(60,55,48,.09)';
        c.fillRect(x+2,y+125,252,1);
      }
    }
    rumore(c,1024,1024,85000);
  });
  const pav=std(0xffffff,.91,0,{map:lastra});
  K.t(pav,piano([
    [-44,44,12,44],[-44,-30,-30,12],
    [30,44,-30,12],[-44,44,-44,-30]
  ],.004,[5.6,5.6]));

  // Vani al piano terreno.
  const negozi=[
    {x:-24.5,w:8.1,n:'FARMACIA',col:'#185b43',tipo:0},
    {x:-14.8,w:8.1,n:'FERRAMENTA',col:'#723b2a',tipo:1},
    {x:17.2,w:7.1,n:'LAVANDERIA',col:'#28566b',tipo:2},
    {x:25.2,w:7.0,n:'EDICOLA LIBRI',col:'#6c302e',tipo:3}
  ];
  const centro=[
    {x:-5.4,y:.5,w:4.6,h:2.5,f:0,serr:null,mostra:.16},
    {x:0,y:0,w:1.8,h:2.7,f:0,serr:null,mostra:.16},
    {x:5.4,y:.5,w:4.6,h:2.5,f:0,serr:null,mostra:.16}
  ];
  const vetrine=negozi.map(s=>({
    x:s.x,y:0,w:s.w,h:3.12,f:0,
    serr:{tipo:'ferro',mont:4,trav:[.81]},mostra:.13
  }));
  const ingresso={
    x:11.5,y:0,w:2.14,h:3.25,f:0,
    serr:{tipo:'casa',mont:2,trav:[.81]},mostra:.19
  };
  const fronte=[...centro,...vetrine,ingresso].sort((a,b)=>a.x-b.x);

  // Condensatori esterni e staffe.
  function clima(P,x,y){
    box(P,crema,x,y,.245,.83,.55,.37);
    box(P,M.ferro,x,y-.22,.44,.78,.024,.016);
    box(P,ombra,x-.105,y,.436,.455,.45,.012);
    P(M.ferro,cy(.201,.201,.019,20),x-.105,y,.45,0,PI/2);
    P(crema,cy(.057,.057,.024,12),x-.105,y,.469,0,PI/2);
    for(let i=-4;i<=4;i++){
      const dy=i*.042;
      box(P,crema,x-.105,y+dy,.475,2*Math.sqrt(.04-dy*dy),.012,.013);
    }
    for(let i=0;i<6;i++)
      box(P,M.ferro,x+.29,y-.108+i*.038,.436,.14,.012,.014);
    for(const s of [-1,1]){
      box(P,M.ferro,x+s*.3,y-.306,.234,.046,.045,.45);
      box(P,M.ferro,x+s*.3,y-.39,.055,.046,.21,.046);
    }
    box(P,tubi,x+.45,y-.12,.078,.035,.43,.045);
  }

  // Tende da sole a righe con bordo verticale.
  function tenda(P,x,y,w,m){
    const d=1.21,ang=.34,n=9;
    box(P,M.ferro,x,y,.13,w+.15,.11,.14);
    for(let i=0;i<n;i++){
      const xx=x-w/2+(i+.5)*w/n;
      const mat=i%2?tela:m;
      P(mat,bx(w/n+.002,.034,d),xx,y-Math.sin(ang)*d/2,
        .15+Math.cos(ang)*d/2,0,ang);
      box(P,mat,xx,y-Math.sin(ang)*d-.082,
        .15+Math.cos(ang)*d,w/n+.002,.17,.035);
    }
    for(const s of [-1,1]){
      P(M.ferro,bx(.034,.034,1.22),x+s*(w/2-.07),
        y-.39,.7,0,.03);
    }
  }

  function parete(lato,n,id){
    const [P,a,b]=lato;
    const front=id===0;
    const terra=front?fronte:passo(a,b,n,(i)=>{
      const porta=id===3&&(i===2||i===n-3);
      return {
        x:a+(i+.5)*(b-a)/n,
        y:porta?0:1.04,w:porta?2:1.52,h:porta?3.1:1.91,
        f:0,serr:{tipo:'ferro',mont:2,trav:[.72]},mostra:.13
      };
    });
    const floors=[{y0:0,y1:4.4,m:M.conci,per:[2.6,2.6],vani:terra}];
    const accessori=[];
    for(let k=0;k<6;k++){
      const y=4.4+k*3.3;
      const vani=passo(a,b,n,(i)=>{
        const x=a+(i+.5)*(b-a)/n;
        const bal=front?
          [1,4,7,10,13].includes(i):
          id===3?i%4===1:i%5===2;
        const v={
          x,y:y+(bal?.12:.84),w:bal?1.54:1.31,h:bal?2.45:1.73,
          f:0,serr:{tipo:'casa',mont:2,trav:[.74]},
          mostra:.115,persiane:1
        };
        if(bal)v.balcone=2.85;
        if(k===0||k===4)v.cima='piatto';
        if(bal&&(i*7+k*3+id)%11<3)
          accessori.push(()=>tenda(P,x,y+2.84,2.87,(i+k)%2?verde:bordeaux));
        if(!bal&&(i*17+k*13+id*7)%23===2)
          accessori.push(()=>clima(P,x+1.54,y+1.08));
        return v;
      });
      floors.push({y0:y,y1:4.4+(k+1)*3.3,m:ocra,per:[3.4,3.4],vani});
    }
    facciata(P,M,a,b,floors);

    // Basamento interrotto in corrispondenza delle aperture.
    let prev=a;
    for(const v of [...terra].sort((u,v)=>u.x-v.x)){
      if(v.y>.52)continue;
      const l=v.x-v.w/2-.02,r=v.x+v.w/2+.02;
      if(l>prev)box(P,M.pietra,(prev+l)/2,.245,.057,l-prev,.49,.114);
      prev=r;
    }
    if(prev<b)box(P,M.pietra,(prev+b)/2,.245,.057,b-prev,.49,.114);
    fascia(P,M,a,b,4.4);
    for(let k=1;k<6;k++){
      const y=4.4+k*3.3;
      if(k===3)fascia(P,M,a,b,y);
      else box(P,M.pietra,(a+b)/2,y-.035,.045,b-a,.095,.09);
    }
    angolo(P,M,a,1,4.4,H);
    angolo(P,M,b,-1,4.4,H);
    cornicione(P,M,a,b,H);
    for(const fn of accessori)fn();

    // Pluviali in zinco, collari e raccordi al cornicione.
    const scarichi=front?[a+.48,-9.6,9.55,b-.48]:[a+.48,b-.48];
    for(const x of scarichi){
      P(tubi,cy(.069,.069,H+.24,10),x,(H+.24)/2,.23);
      P(ombra,cy(.087,.087,1.36,10),x,.68,.23);
      for(let j=0;j<8;j++){
        P(M.ferro,cy(.085,.085,.055,10),x,.58+3.3*j,.23);
        box(P,M.ferro,x,.58+3.3*j,.115,.06,.044,.23);
      }
      P(tubi,cy(.07,.07,.53,10),x,H+.41,.39,0,.76);
    }
  }
  parete(F,15,0);
  parete(L,10,1);
  parete(R,10,2);
  parete(D,15,3);

  // Copertura piana in piastrelle di cotto e parapetto.
  const cotto=tex(512,512,c=>{
    c.fillStyle='#806f61';
    c.fillRect(0,0,512,512);
    for(let j=0;j<8;j++)for(let i=0;i<8;i++){
      const v=Math.floor(rnd()*18);
      c.fillStyle=`rgb(${159+v},${108+v},${79+v})`;
      c.fillRect(i*64+1,j*64+1,62,62);
    }
    rumore(c,512,512,15000);
  });
  const tetto=std(0xffffff,.94,0,{map:cotto});
  E(tetto,tiled(60,.24,42,[3.2,3.2]),0,H+.77,-9);
  for(const z of [-29.83,11.83]){
    box(E,M.pietra,0,H+1.15,z,60,.58,.34);
    box(E,M.zinco,0,H+1.47,z,60.12,.075,.45);
  }
  for(const x of [-29.83,29.83]){
    box(E,M.pietra,x,H+1.15,-9,.34,.58,41.32);
    box(E,M.zinco,x,H+1.47,-9,.45,.075,41.65);
  }
  for(const x of [-24,-13,-2,10,22]){
    comignolo(E,M,x,H+.89,-22,1.8);
    comignolo(E,M,x+2,H+.89,3,1.55);
  }
  for(const x of [-17,16]){
    box(E,ocra,x,H+2.08,-10,5.2,2.38,4.1);
    box(E,M.zinco,x,H+3.32,-10,5.54,.15,4.44);
    box(E,ombra,x,H+1.95,-7.93,1.12,2.1,.08);
    for(let i=0;i<7;i++)
      box(E,M.ferro,x,H+2.3+i*.068,-7.875,.87,.024,.035);
  }

  const P=F[0];

  // Cornici in legno del centro, senza chiudere i tre vani.
  function telaio(v){
    const {x,y,w,h}=v;
    for(const s of [-1,1]){
      box(P,legno,x+s*(w/2+.067),y+h/2,.132,.134,h,.16);
      box(P,noce,x+s*(w/2+.021),y+h/2,.221,.042,h,.023);
    }
    box(P,legno,x,y+h+.072,.132,w+.268,.144,.16);
    box(P,noce,x,y+h+.023,.221,w+.09,.046,.023);
    if(y>0){
      box(P,legno,x,y-.057,.126,w+.26,.114,.15);
      box(P,M.pietra,x,y-.131,.153,w+.4,.092,.32);
    }
  }
  centro.forEach(telaio);

  // Cassonetto luminoso avorio, come nell'insegna di riferimento.
  const massaggi=dipinto(2048,384,c=>{
    const g=c.createLinearGradient(0,0,0,384);
    g.addColorStop(0,'#e6d6ad');
    g.addColorStop(.24,'#fff2cf');
    g.addColorStop(.72,'#fff6dc');
    g.addColorStop(1,'#e6d4ac');
    c.fillStyle=g;c.fillRect(0,0,2048,384);
    c.strokeStyle='#ad8a57';c.lineWidth=5;
    c.strokeRect(12,12,2024,360);
    c.textAlign='center';c.textBaseline='middle';
    c.fillStyle='#a92c20';
    c.font='bold 143px "Arial Narrow",Arial,sans-serif';
    c.fillText('CENTRO MASSAGGI CINESE',1024,98,1950);
    c.fillStyle='#4b3427';
    c.font='65px Arial,sans-serif';
    c.fillText('Massaggi Tradizionali • Tuina • Riflessologia',1024,218,1910);
    c.font='65px "Microsoft YaHei","Noto Sans CJK SC",serif';
    c.fillText('中国传统推拿  ·  中医养生',1024,309,1780);
    rumore(c,2048,384,6000);
  },.48,1.8);
  box(P,legno,0,3.58,.22,6.12,1.17,.38);
  box(P,bronzo,0,3.58,.426,6.04,1.115,.046);
  quadro(P,massaggi,0,3.58,.453,5.96,1.055);
  for(const x of [-2.91,2.91])
    for(const y of [3.1,4.06])
      P(M.ottone,cy(.018,.018,.018,8),x,y,.466,0,PI/2);

  // Impianto elettrico, cassetta e faretti della bottega.
  box(P,tubi,0,4.205,.132,18.3,.032,.036);
  for(const x of [-3.34,3.34]){
    box(P,tubi,x,3.93,.132,.034,.55,.036);
    box(P,crema,x,3.61,.156,.29,.32,.19);
    box(P,bronzo,x,3.61,.256,.19,.075,.012);
  }
  for(const x of [-6.65,-4.25,4.25,6.65]){
    box(P,M.ferro,x,3.49,.22,.05,.06,.44);
    P(ombra,bx(.39,.12,.23),x,3.44,.415,0,.45);
    P(M.luce,bx(.31,.018,.16),x,3.375,.39,0,.45);
  }

  // Fondali delle vetrine: prospettiva, arredi e riflessi urbani.
  function interno(s){
    return dipinto(1536,640,c=>{
      const W=1536,H=640;
      function rect(x,y,w,h,col){
        c.fillStyle=col;c.fillRect(x,y,w,h);
      }
      function poly(p,col){
        c.fillStyle=col;c.beginPath();c.moveTo(...p[0]);
        for(let i=1;i<p.length;i++)c.lineTo(...p[i]);
        c.closePath();c.fill();
      }
      function cerchio(x,y,r,col){
        c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill();
      }
      const fondo=['#cad5bc','#b49a74','#c9dde0','#cdbb95'][s.tipo];
      rect(0,0,W,H,fondo);
      poly([[0,0],[W,0],[1310,115],[226,115]],'#b6ac98');
      poly([[0,0],[226,115],[226,474],[0,640]],'#8b806d');
      poly([[W,0],[1310,115],[1310,474],[W,640]],'#9c9280');
      poly([[0,640],[226,474],[1310,474],[W,640]],'#a59c88');
      for(let i=0;i<11;i++){
        c.strokeStyle='rgba(65,59,48,.28)';c.lineWidth=2;
        c.beginPath();c.moveTo(i*160,640);
        c.lineTo(226+i*108.4,474);c.stroke();
      }
      for(const y of [492,520,561,614])rect(0,y,W,2,'#817865');
      for(let i=0;i<5;i++){
        const x=150+i*285;
        c.shadowBlur=22;c.shadowColor='#fffbd8';
        rect(x,48,180,13,'#fffde6');
        rect(x+37,87,126,8,'#fffde6');
        c.shadowBlur=0;
      }
      if(s.tipo===2){
        rect(164,132,1208,341,'#657c80');
        for(let j=0;j<2;j++)for(let i=0;i<7;i++){
          const x=179+i*170,y=143+j*162;
          rect(x,y,157,154,'#e0e1dc');
          rect(x+7,y+6,143,23,'#9bafb4');
          rect(x+18,y+11,42,13,'#324745');
          cerchio(x+78,y+91,57,'#778387');
          cerchio(x+78,y+91,49,'#273b45');
          cerchio(x+78,y+91,39,'#415966');
          cerchio(x+62,y+76,14,'rgba(209,231,236,.26)');
          cerchio(x+128,y+17,6,'#354346');
        }
        rect(70,419,245,114,'#a8c8d0');
        rect(62,412,263,16,'#f1e8d6');
      }else{
        const colori=[
          ['#f3f1df','#d4e5e0','#84afa1','#eeeadc','#8ab7ce','#d3c59d'],
          ['#bf6d30','#574331','#ac9b72','#6c7676','#ab4030','#d3aa48'],
          [],
          ['#943b32','#ddc48a','#547584','#b59148','#e4dfc8','#4b5541']
        ][s.tipo];
        for(let k=0;k<5;k++){
          const x=136+k*258;
          rect(x,125,244,361,'#514c3f');
          rect(x+5,130,234,345,s.tipo===0?'#99ac9e':'#73614a');
          for(let j=0;j<6;j++){
            const y=184+j*55;
            let xx=x+9;
            while(xx<x+224){
              const w=8+rnd()*(s.tipo===3?14:27);
              const h=21+rnd()*29;
              const col=colori[Math.floor(rnd()*colori.length)];
              rect(xx,y-h,w,h,col);
              rect(xx+2,y-h+5,w-4,3,'rgba(255,255,241,.55)');
              rect(xx+2,y-9,w-4,2,'rgba(35,38,27,.37)');
              xx+=w+2;
            }
            rect(x,y,244,6,'#d7cdb5');
          }
        }
        if(s.tipo===1){
          rect(542,139,407,262,'#94795a');
          for(let j=0;j<3;j++)for(let i=0;i<9;i++){
            const x=565+i*43,y=162+j*79;
            rect(x,y,7,52,'#343638');
            rect(x-4,y+29,15,29,i%2?'#b84224':'#d7a338');
            rect(x-10,y,28,9,'#a1a5a0');
          }
        }
        const col=s.tipo===0?'#789886':s.tipo===1?'#795638':'#856046';
        rect(268,410,890,140,col);
        rect(250,401,928,19,'#ded1b6');
        rect(278,431,866,5,'rgba(255,255,255,.22)');
        rect(882,338,107,63,'#302f2b');
        rect(888,344,95,49,'#526760');
        rect(927,397,15,10,'#343330');
        for(let i=0;i<8;i++)
          rect(330+i*56,371-rnd()*19,43,29,'#e5dbc6');
        if(s.tipo===3){
          for(let i=0;i<5;i++)for(let j=0;j<3;j++){
            const x=1170+i*62,y=301+j*77;
            rect(x,y,58,79,colori[(i+j)%6]);
            rect(x+4,y+6,50,12,'#eae2ca');
            rect(x+7,y+25,44,34,'rgba(44,40,31,.32)');
          }
        }
      }
      const grad=c.createLinearGradient(0,0,0,H);
      grad.addColorStop(0,'rgba(34,40,41,.37)');
      grad.addColorStop(.25,'rgba(64,77,79,.09)');
      grad.addColorStop(1,'rgba(24,32,34,.34)');
      c.fillStyle=grad;c.fillRect(0,0,W,H);
      for(let i=0;i<5;i++){
        const x=i*350-200;
        poly([[x,0],[x+99,0],[x-161,H],[x-260,H]],'rgba(202,223,227,.09)');
      }
      for(let i=0;i<14;i++){
        const x=i*118;
        rect(x,110,66,95,'rgba(206,221,222,.055)');
        rect(x,237,66,95,'rgba(206,221,222,.045)');
      }
      rumore(c,W,H,17000);
    },.16,.85);
  }

  function bottega(s){
    const {x,w,n,col}=s;
    const back=interno(s);
    box(P,ombra,x,1.56,.027,w,3.12,.047);
    quadro(P,back,x,1.56,.055,w-.055,3.065);
    const frame=s.tipo===0||s.tipo===2?M.zinco:bronzo;
    const dx=w/5;
    for(let i=0;i<=5;i++)
      box(P,frame,x-w/2+i*dx,1.56,.113,.068,3.12,.115);
    for(const y of [.055,2.55,3.075])
      box(P,frame,x,y,.118,w,.088,.12);
    const door=x+(s.tipo%2?dx:-dx);
    for(const side of [-1,1]){
      box(P,frame,door+side*dx/2,1.3,.137,.055,2.5,.1);
      box(P,M.ottone,door+side*.095,1.23,.231,.03,.54,.05);
      for(const y of [.99,1.47])
        box(P,M.ottone,door+side*.095,y,.192,.03,.028,.09);
    }
    box(P,frame,door,1.3,.139,.048,2.5,.104);
    box(P,M.pietra,x,.038,.16,w+.15,.076,.31);
    const insegna=dipinto(1536,192,c=>{
      c.fillStyle=col;c.fillRect(0,0,1536,192);
      c.strokeStyle='#d3c59e';c.lineWidth=3;
      c.strokeRect(9,9,1518,174);
      c.fillStyle='#fff5db';
      c.textBaseline='middle';c.textAlign='center';
      c.font=s.tipo===3?'bold 121px Georgia,serif':'bold 119px Arial,sans-serif';
      c.fillText(n,768,101,1420);
      rumore(c,1536,192,5000);
    },.36,1.35);
    box(P,bronzo,x,3.66,.168,w+.14,.97,.29);
    quadro(P,insegna,x,3.66,.318,w+.035,.876);
    if(s.tipo===3||s.tipo===1)
      tenda(P,x,3.16,w+.08,s.tipo===3?bordeaux:verde);
  }
  negozi.forEach(bottega);

  // Croce bifacciale a bandiera della farmacia.
  const neon=K.lit(std(0x35df72,.28,.05,{
    emissive:0x13ff53,emissiveIntensity:.8
  }),.8,2.6);
  box(P,M.ferro,-28.86,3.85,.88,.09,.09,1.76);
  box(P,M.ferro,-28.86,3.57,1.5,.07,.58,.07);
  for(const [h,d] of [[1.21,.43],[.43,1.21]]){
    box(P,verde,-28.86,3.03,1.5,.23,h,d);
    for(const s of [-1,1])
      box(P,neon,-28.86+s*.121,3.03,1.5,.019,h-.075,d-.075);
  }

  // Portone condominiale a specchiature e citofono in ottone.
  const xp=11.5;
  box(P,legno,xp,1.625,.064,2.14,3.25,.12);
  for(const s of [-1,1]){
    const x=xp+s*.505;
    box(P,noce,x,1.33,.142,.965,2.61,.055);
    for(const [y,h] of [[.5,.65],[1.45,1.02],[2.28,.44]]){
      box(P,legno,x,y,.178,.75,h,.042);
      box(P,noce,x,y,.206,.63,h-.105,.035);
    }
    box(P,M.ottone,x,.085,.194,.955,.15,.035);
    box(P,M.ottone,xp+s*.109,1.32,.259,.041,.32,.065);
    for(const y of [1.18,1.46])
      box(P,M.ottone,xp+s*.109,y,.225,.046,.044,.095);
  }
  box(P,legno,xp,1.35,.206,.065,2.7,.068);
  box(P,M.vetro,xp,2.95,.147,1.92,.414,.048);
  for(let i=-3;i<=3;i++)
    box(P,M.ferro,xp+i*.242,2.95,.192,.024,.42,.032);
  box(P,M.pietra,xp,.046,.195,2.25,.092,.39);
  const cit=12.92;
  box(P,bronzo,cit,1.47,.125,.296,.73,.105);
  box(P,M.ottone,cit,1.47,.183,.263,.69,.027);
  for(let i=0;i<6;i++)
    box(P,ombra,cit,1.69+i*.014,.201,.186,.006,.009);
  for(let i=0;i<8;i++){
    const y=1.2+i*.055;
    box(P,crema,cit-.023,y,.204,.149,.034,.013);
    P(ombra,cy(.015,.015,.018,8),cit+.085,y,.212,0,PI/2);
  }
  const civico=std(0xffffff,.67,0,{map:tex(192,224,c=>{
    c.fillStyle='#f1eddb';c.fillRect(0,0,192,224);
    c.strokeStyle='#44423d';c.lineWidth=6;c.strokeRect(7,7,178,210);
    c.textAlign='center';c.textBaseline='middle';
    c.fillStyle='#343332';c.font='bold 135px Georgia,serif';
    c.fillText('4',96,116);
  })});
  box(P,M.marmo,cit,2.48,.105,.23,.27,.078);
  quadro(P,civico,cit,2.48,.147,.219,.257);
}
