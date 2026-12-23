import * as T from 'three';
import {rb,bx,cy,pl,tex,std,tiled} from './cantiere.js';
import {piano,qui} from './luogo.js';
import {lati,facciata,passo,cornicione,fascia,angolo,balcone,griglia,falde,insegna} from './palazzi.js';

// Palazzo del Consiglio Comunale
export function fuori(K,M,O,A){
  const E=K.e,pi=Math.PI,q=pi/2;
  const orn=(fn,x,y,z,r=0,...a)=>K.arreda(E,O[fn],O.M,x,y,z,r,...a);
  const pietra=M.pietra,det=M.minuta||pietra,mar=M.marmo;
  const cal=M.concio.clone();
  cal.color.multiply(new T.Color(0xffebcc));
  const oro=std(0xc69a45,.32,.72);
  const bronzo=std(0x41382b,.42,.68);
  const luce=K.lit(std(0xffedbd,.34,.06,{emissive:0xffbd64}),.28,3.8);
  const vetro={tipo:'casa',mont:2,trav:[.33,.72]};
  const box=(m,x,y,z,w,h,d)=>E(m,bx(w,h,d),x,y,z);
  const lastra=(m,x,y,z,w,h,d)=>E(m,tiled(w,h,d,[2.6,2.6]),x,y,z);
  const disco=(m,x,y,z,r,h,n=64)=>E(m,cy(r,r,h,n),x,y,z);
  const asta=(m,a,b,r,n=8)=>{
    const u=new T.Vector3(...a),v=new T.Vector3(...b);
    const d=v.clone().sub(u),c=u.clone().lerp(v,.5);
    const g=cy(r,r,d.length(),n);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(
      new T.Vector3(0,1,0),d.normalize()));
    E(m,g,c.x,c.y,c.z);
  };
  const linea=(m,x0,x1,y,z,h,d)=>box(m,(x0+x1)/2,y,z,x1-x0,h,d);
  const lamp=(x,y,z,r=0)=>orn('lanterna',x,y,z,r);
  const vaso=(x,y,z)=>orn('vaso_fiori',x,y,z);
  const urna=(x,y,z)=>orn('urna',x,y,z);

  // Basamento bugnato, modanature e scalinata d'onore
  lastra(M.conci,0,.72,-11,80,1.44,46);
  lastra(pietra,0,1.49,-11,80,.22,46);
  for(const s of [-1,1]){
    for(const [y,h,d] of [[.13,.26,.18],[1.24,.12,.12],[1.43,.14,.23]]){
      box(pietra,s*24.5,y,12+d/2,31,h,d);
      box(pietra,s*(40+d/2),y,-11,d,h,46);
    }
    for(let i=0;i<6;i++){
      const x=s*(10.3+i*5.65);
      box(cal,x,.76,12.12,1.02,1.3,.28);
      box(pietra,x,1.4,12.16,1.16,.16,.37);
    }
    for(let i=0;i<5;i++)
      orn('balaustra',s*(13.125+i*5.65),1.6,11.72,0,5.65);
    for(const x of [10.3,21.6,32.9,38.55]){
      box(pietra,s*x,2.09,11.72,.72,.98,.72);
      box(mar,s*x,2.62,11.72,.86,.12,.86);
      if(x===10.3||x===38.55) urna(s*x,2.68,11.72);
      else lamp(s*x,2.68,11.72);
    }
  }
  for(let i=0;i<10;i++){
    const h=1.6-.16*i,z=12.25+i*.5;
    lastra(pietra,0,h/2,z,18,h,.5);
    box(mar,0,h-.028,z+.225,18,.056,.11);
    for(const s of [-1,1]){
      const x=s*9.39;
      lastra(M.conci,x,(h+.72)/2,z,.78,h+.72,.5);
    }
  }
  for(const s of [-1,1]){
    const x=s*9.39;
    E(pietra,rb(.94,.18,Math.hypot(5,1.6),.035,2),x,1.6,14.5,0,Math.atan2(1.6,5));
    for(const [z,y] of [[12.12,1.6],[16.82,0]]){
      lastra(M.conci,x,y+.55,z,1.12,1.1,1.12);
      box(pietra,x,y+.12,z,1.3,.24,1.3);
      box(pietra,x,y+1.12,z,1.36,.18,1.36);
      box(mar,x,y+1.255,z,1.17,.09,1.17);
      urna(x,y+1.3,z);
    }
    orn('lampione',s*11.18,0,16.9);
  }

  // Portico aperto e parete interna
  const {F,L,R,D}=lati(E,-38,38,-34,8);
  const front=qui(E,0,0,8,0),interno=qui(E,0,0,3.4,0);
  const xs=Array.from({length:13},(_,i)=>(i-6)*76/13);
  const arcate=passo(-38,38,13,()=>({
    y:1.6,w:3.6,h:5.2,f:1.8,serr:null,ghiera:11,mostra:.23,chiave:1
  }));
  facciata(front,M,-38,38,[{
    y0:1.6,y1:8,m:M.conci,per:[2.6,2.6],vani:arcate
  }]);
  const porte=passo(-38,38,13,i=>i===6?
    {y:1.6,w:3.4,h:4.4,f:1.2,serr:null,ghiera:11,mostra:.29,chiave:1}:
    {y:i%3===0?1.6:2.08,w:i%3===0?2.78:2.48,h:i%3===0?4.25:3.73,
      f:1.02,serr:{tipo:'casa',mont:2,trav:[.69]},ghiera:9,mostra:.2});
  facciata(interno,M,-38,38,[{
    y0:1.6,y1:7.6,m:cal,per:[2.6,2.6],vani:porte
  }]);
  for(let i=0;i<13;i++){
    const x=xs[i];
    if(i!==6&&i%3===0){
      for(const s of [-1,1]){
        const a=x+s*.67;
        box(M.portone,a,3.08,3.46,1.31,2.96,.105);
        for(const y of [2.28,3.68]){
          box(M.infisso,a,y,3.523,1.06,1.16,.055);
          box(M.portone,a,y,3.563,.91,1.01,.04);
        }
        box(oro,x+s*.125,2.98,3.61,.045,.36,.065);
      }
    }
    // Volte a botte, sottarchi e lampade sospese
    const r=76/26;
    const g=new T.CylinderGeometry(r,r,4.26,16,1,true,-q,pi);
    g.rotateX(q);
    g.rotateZ(pi);
    const volta=cal.clone();
    volta.side=T.DoubleSide;
    g.scale(1,.34,1);
    E(volta,g,x,6.6,5.69);
    asta(bronzo,[x,7.53,5.65],[x,6.75,5.65],.028);
    disco(bronzo,x,6.72,5.65,.23,.09,10);
    disco(luce,x,6.45,5.65,.18,.46,8);
    disco(bronzo,x,6.2,5.65,.22,.07,10);
    for(const s of [-1,1])box(bronzo,x+s*.17,6.46,5.65,.025,.5,.035);
  }
  lastra(cal,0,7.8,5.7,76,.4,4.6);
  for(let i=0;i<=13;i++){
    const x=-38+i*76/13;
    if(i>0&&i<13){
      box(pietra,x,1.84,8.15,1.48,.48,.39);
      box(pietra,x,4.96,8.16,1.6,.18,.42);
      box(pietra,x,5.11,8.18,1.76,.12,.48);
      if(i%2===1)lamp(x,4.12,8.38);
    }
  }
  fascia(front,M,-38,38,7.7);
  box(pietra,0,7.93,8.2,76.32,.2,.6);

  // Fianchi e prospetto posteriore
  const finestra=(i,y=8.55)=>({
    y,w:2.16,h:4.3,f:0,serr:vetro,mostra:.2,
    cima:i%2?'arco':'timpano'
  });
  const attico=()=>({y:15.15,w:1.78,h:2.18,f:0,serr:{tipo:'casa',mont:2,trav:[.66]},mostra:.16});
  for(const [P,a,b] of [L,R,D]){
    const n=b-a>60?13:7;
    facciata(P,M,a,b,[
      {y0:1.6,y1:8,m:M.conci,per:[2.6,2.6],
        vani:passo(a,b,n,()=>({y:2.46,w:2.18,h:3.62,f:.86,
          serr:{tipo:'ferro',mont:2,trav:[.65]},ghiera:9,mostra:.17}))},
      {y0:8,y1:14.6,m:cal,per:[2.6,2.6],vani:passo(a,b,n,i=>finestra(i))},
      {y0:14.6,y1:18.6,m:cal,per:[2.6,2.6],vani:passo(a,b,n,attico)}
    ]);
    for(const y of [1.94,7.8,14.48,18.05])fascia(P,M,a,b,y);
    for(const [x,s] of [[a,1],[b,-1]])angolo(P,M,x,s,1.6,18.55);
    cornicione(P,M,a,b,18.6);
  }

  // Piano nobile e risalto del corpo centrale
  const centro=qui(E,0,0,9.6,0);
  for(const [a,b] of [[-38,-9],[9,38]]){
    facciata(front,M,a,b,[
      {y0:8,y1:14.6,m:cal,per:[2.6,2.6],
        vani:passo(a,b,5,i=>({...finestra(i,8.38),balcone:3.08,ringhiera:.65}))},
      {y0:14.6,y1:18.6,m:cal,per:[2.6,2.6],vani:passo(a,b,5,attico)}
    ]);
    fascia(front,M,a,b,14.48);
    fascia(front,M,a,b,17.92);
    cornicione(front,M,a,b,18.6);
    for(let i=0;i<=5;i++){
      const x=a+.48+(b-a-.96)*i/5;
      orn('lesena',x,8.04,8.05,0,9.6,.82,'corinzio');
    }
    for(let i=0;i<5;i++){
      const x=a+(i+.5)*(b-a)/5;
      orn('balaustra',x,19.84,8.12,0,5.76);
    }
    for(let i=0;i<=5;i++){
      const x=a+i*(b-a)/5;
      box(pietra,x,20.33,8.12,.68,.98,.7);
      box(mar,x,20.86,8.12,.83,.14,.84);
      if(i===0||i===5||i===3)urna(x,20.93,8.12);
    }
  }
  for(const s of [-1,1]){
    lastra(cal,s*8.88,13.3,8.8,.24,10.6,1.6);
    box(pietra,s*9,18.79,8.8,.5,.38,1.66);
    box(pietra,s*9,19.61,8.8,.72,.33,1.78);
  }
  facciata(centro,M,-9,9,[
    {y0:8,y1:14.6,m:cal,per:[2.6,2.6],vani:passo(-8.7,8.7,3,i=>({
      y:8.28,w:i===1?3.16:2.22,h:5.36,f:i===1?1.52:1.08,
      serr:{tipo:'casa',mont:3,trav:[.34,.72]},ghiera:11,mostra:.2,chiave:1
    }))},
    {y0:14.6,y1:18.6,m:cal,per:[2.6,2.6],vani:passo(-8.7,8.7,3,attico)}
  ]);
  lastra(pietra,0,7.94,9.2,18.76,.32,2.4);
  fascia(centro,M,-9,9,14.48);
  for(const x of [-8.35,-5,-2.14,2.14,5,8.35]){
    box(pietra,x,8.23,10.16,1.24,.46,1.2);
    orn('colonna',x,8,10.18,0,9.6,.48,'corinzio');
  }
  balcone(centro,M,0,8.24,7.58,2.32);
  for(const x of [-3.34,-1.7,0,1.7,3.34]){
    box(pietra,x,7.7,10.65,.34,.59,1.85);
    box(det,x,7.46,10.42,.42,.23,1.48);
  }
  for(const [y,h,d] of [[17.68,.22,2.1],[17.9,.18,2.34],[18.53,1.08,2.1],
    [19.12,.18,2.38],[19.33,.24,2.62]]){
    lastra(y===18.53?cal:pietra,0,y,9.92,19,h,d);
  }
  for(let i=-22;i<=22;i++)box(det,i*.412,19.03,11.12,.23,.15,.25);
  insegna(K,'esterno',['PALAZZO DEL CONSIGLIO COMUNALE'],17.38,.73,
    0,18.53,11.012,0,{giorno:.4,notte:2});
  orn('timpano',0,19.45,10.98,0,19,3.4);
  orn('stemma',0,20.15,11.28);
  for(const s of [-1,1]){
    box(pietra,s*9.14,19.68,10.55,.76,.46,.86);
    urna(s*9.14,19.91,10.55);
  }

  // Bandiere e gonfaloni in tessuto
  for(const [x,n] of [[-2.85,1],[0,0],[2.85,2]])
    orn('bandiera',x,9.18,12.02,0,n);
  const drappo=tex(256,768,c=>{
    c.fillStyle='#eee6cc';c.fillRect(0,0,256,768);
    c.fillStyle='#216148';c.fillRect(0,0,82,768);
    c.fillStyle='#a32b2c';c.fillRect(174,0,82,768);
    c.strokeStyle='#d5ad59';c.lineWidth=7;c.strokeRect(5,5,246,758);
    c.fillStyle='#9f2926';c.beginPath();c.moveTo(81,246);
    c.lineTo(175,246);c.lineTo(175,329);c.quadraticCurveTo(170,373,128,397);
    c.quadraticCurveTo(86,373,81,329);c.closePath();c.fill();c.stroke();
    c.fillStyle='#fff0ce';c.fillRect(120,250,16,125);c.fillRect(86,293,84,16);
    c.fillStyle='#d5ad59';c.fillRect(79,222,98,17);
    for(let i=0;i<5;i++)c.fillRect(80+i*21,202,13,25);
  });
  const tela=std(0xffffff,.88,0,{map:drappo,side:T.DoubleSide});
  for(const x of [-6.68,-3.56,3.56,6.68]){
    const g=new T.PlaneGeometry(1.22,4.45,10,12),p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      const u=p.getX(i),v=p.getY(i);
      p.setZ(i,.065*Math.sin(u*14+v*.45)+.04*Math.sin(v*2));
      if(v< -2)p.setY(i,v-.39*(1-Math.abs(u)/.61));
    }
    g.computeVertexNormals();
    E(tela,g,x,13.27,10.98);
    asta(oro,[x-.78,15.55,10.98],[x+.78,15.55,10.98],.044);
    for(const s of [-1,1])asta(bronzo,[x+s*.52,15.55,9.62],[x+s*.52,15.55,11],.035);
  }

  // Copertura in coppi e torre civica
  E(M.coppi,falde(-38.2,38.2,-34.2,8.2,19.64,4.16,10,1.8),0,0,0);
  const torre=lati(E,-4,4,-14,-6);
  for(const [P,a,b] of Object.values(torre)){
    facciata(P,M,a,b,[
      {y0:18.6,y1:24.6,m:cal,per:[2.6,2.6],vani:[]},
      {y0:24.6,y1:27.9,m:M.conci,per:[2.6,2.6],
        vani:passo(a+.65,b-.65,2,()=>({y:24.96,w:1.12,h:2.24,f:.56,
          serr:{tipo:'ferro',mont:2,trav:[.62]},mostra:.14,ghiera:7}))},
      {y0:27.9,y1:34,m:cal,per:[2.6,2.6],vani:[]}
    ]);
    for(const y of [23.9,24.52,27.86,28.24,33.23,33.78])fascia(P,M,a,b,y);
    angolo(P,M,a,1,22.4,33.8);
    angolo(P,M,b,-1,22.4,33.8);
    for(const x of [a+1.03,b-1.03]){
      P(pietra,bx(.37,4.63,.18),x,30.73,.11);
      P(pietra,bx(.6,.22,.35),x,28.5,.18);
      P(pietra,bx(.6,.22,.35),x,32.98,.18);
    }
  }
  for(const [y,w,h] of [[24.3,8.46,.17],[28.01,8.68,.19],[33.65,8.55,.23],[33.91,8.94,.18]])
    box(pietra,0,y,-10,w,h,w);
  for(let i=0;i<4;i++){
    const r=i*q,dx=Math.sin(r),dz=Math.cos(r);
    const P=qui(E,dx*4,0,-10+dz*4,r);
    P(pietra,cy(2.06,2.06,.22,48),0,30.76,.15,0,q);
    P(oro,cy(1.87,1.87,.14,48),0,30.76,.31,0,q);
    P(luce,cy(1.73,1.73,.08,48),0,30.76,.41,0,q);
    orn('orologio',dx*4.46,30.76,-10+dz*4.46,r,1.7);
    P(oro,new T.TorusGeometry(1.77,.046,6,48),0,30.76,.51);
    for(const x of [-2.8,2.8])P(det,bx(.46,.19,.28),x,33.45,.2);
  }
  orn('campanile_cella',0,34,-10,0,8);

  // Piazza lastricata e fasce di marmo
  const pav=M.pietra.clone();
  pav.color.multiply(new T.Color(0xfff0d7));
  const scuro=std(0x766e64,.77,.04);
  const cotto=std(0xa67c64,.81,.02);
  K.t(pav,piano([[-44,44,17,44],[-44,-9.8,12,17],[9.8,44,12,17]],.004,[1.22,.81]));
  const fasce=[];
  for(const x of [-40,-31,-22,-12,12,22,31,40])
    fasce.push([x-.17,x+.17,17,44]);
  for(const z of [18.2,22,31,40,43.2])fasce.push([-44,44,z-.14,z+.14]);
  K.t(mar,piano(fasce,.008,[1.2,1.2]));
  const bordi=[];
  for(const x of [-12.33,12.33,-31.33,31.33])bordi.push([x-.052,x+.052,17,44]);
  for(const z of [21.72,40.28])bordi.push([-44,44,z-.055,z+.055]);
  K.t(scuro,piano(bordi,.012,[1,1]));

  // Rosone a tessere, meandro classico e stella centrale
  const mosaico=tex(1536,1536,c=>{
    c.translate(768,768);
    const tau=2*pi;
    const cerchio=(r,col,w)=>{
      c.beginPath();c.arc(0,0,r,0,tau);c.strokeStyle=col;c.lineWidth=w;c.stroke();
    };
    const anello=(r1,r2,n,palette)=>{
      for(let i=0;i<n;i++){
        const a=i*tau/n,b=(i+1)*tau/n;
        c.beginPath();c.arc(0,0,r2,a,b);c.arc(0,0,r1,b,a,true);c.closePath();
        c.fillStyle=palette[i%palette.length];c.fill();
        c.strokeStyle='#8c806c';c.lineWidth=1.3;c.stroke();
      }
    };
    c.fillStyle='#d8c6a9';c.fillRect(-768,-768,1536,1536);
    const chiari=['#d9c9b0','#e6d9bf','#c9b99e','#e0cfb0'];
    for(let j=0;j<47;j++){
      const a=15+j*16;
      anello(a,a+16,Math.max(12,Math.round(a*.36)),chiari);
    }
    for(const r of [135,169,352,385,533,559,656,695,733,755])
      cerchio(r,'#655c50',7);
    anello(142,162,48,['#985e46','#efe2c7']);
    anello(358,378,84,['#6d7569','#e9d4ad']);
    anello(538,553,112,['#ac7652','#f0dfc0']);
    anello(700,727,144,['#826049','#e5d7ba','#626b63','#eedfc4']);
    for(let i=0;i<32;i++){
      c.save();c.rotate(i*tau/32);
      c.beginPath();c.moveTo(0,174);c.lineTo(30,265);c.lineTo(0,345);
      c.lineTo(-30,265);c.closePath();c.fillStyle=i%2?'#9c644a':'#5f7068';c.fill();
      c.strokeStyle='#f3e5c7';c.lineWidth=4;c.stroke();
      c.beginPath();c.moveTo(0,392);c.quadraticCurveTo(82,455,0,526);
      c.quadraticCurveTo(-82,455,0,392);c.closePath();
      c.strokeStyle='#8f634e';c.lineWidth=9;c.stroke();
      c.beginPath();c.arc(0,458,15,0,tau);c.fillStyle='#586960';c.fill();
      c.restore();
    }
    for(let i=0;i<48;i++){
      c.save();c.rotate(i*tau/48);
      c.strokeStyle='#67574b';c.lineWidth=10;c.lineJoin='miter';
      c.beginPath();c.moveTo(-41,570);c.lineTo(31,570);c.lineTo(31,639);
      c.lineTo(-25,639);c.lineTo(-25,594);c.lineTo(9,594);
      c.lineTo(9,617);c.lineTo(-5,617);c.stroke();c.restore();
    }
    let seed=127;
    for(let i=0;i<47000;i++){
      seed=(seed*16807)%2147483647;
      const x=seed/2147483647*1536-768;
      seed=(seed*16807)%2147483647;
      const y=seed/2147483647*1536-768;
      c.fillStyle=i%2?'rgba(75,58,39,.09)':'rgba(255,251,226,.13)';
      c.fillRect(x,y,3,3);
    }
  });
  const rosone=std(0xffffff,.79,.02,{map:mosaico});
  E(rosone,new T.CircleGeometry(9,128),0,.021,31,0,-q);
  E(scuro,new T.RingGeometry(9,9.14,128),0,.019,31,0,-q);
  E(mar,new T.RingGeometry(9.14,9.43,128),0,.018,31,0,-q);
  E(cotto,new T.RingGeometry(9.43,9.51,128),0,.017,31,0,-q);

  // Cancellata in ferro battuto, ingresso centrale libero
  const cancello=qui(E,0,0,43.6,0);
  for(const s of [-1,1]){
    for(let i=0;i<=6;i++){
      const x=s*(7.5+i*5.96),h=i===0?3.34:2.65;
      lastra(M.conci,x,h/2,43.55,.78,h,.78);
      box(pietra,x,.17,43.55,.96,.34,.9);
      box(pietra,x,h-.18,43.55,.87,.15,.87);
      box(mar,x,h+.035,43.55,.96,.17,.9);
      if(i%2===0)lamp(x,h+.12,43.55);
      else disco(pietra,x,h+.25,43.55,.19,.28,10);
      if(i===6)continue;
      const x2=x+s*5.96,a=Math.min(x,x2)+.39,b=Math.max(x,x2)-.39;
      linea(pietra,a,b,.155,43.57,.31,.43);
      griglia(cancello,M,a,b,.31,1.79,0);
      for(const y of [.48,1.88,2.13])linea(M.ferro,a,b,y,43.6,.058,.075);
      for(let j=0;j<17;j++){
        const u=a+(j+.5)*(b-a)/17;
        E(M.ferro,cy(.004,.052,.17,4),u,2.22,43.6);
      }
      E(oro,new T.TorusGeometry(.23,.026,5,16),(a+b)/2,1.25,43.65);
    }
    // Arredi ai lati della prospettiva sulla fontana
    for(const [x,z] of [[14,21],[14,40.4],[32,20.4],[32,40.4],[40.6,30.8]])
      orn('lampione',s*x,0,z);
    for(const [x,z,r] of [[19,23.1,0],[27,23.1,0],[19,38.9,pi],
      [27,38.9,pi],[36.8,28,-s*q],[36.8,34,-s*q]])
      orn('panca',s*x,.015,z,r);
    for(const [x,z] of [[12.1,17.8],[16.5,23.1],[23,23.1],[29.5,23.1],
      [16.5,38.9],[23,38.9],[29.5,38.9],[36.8,31],[8.65,41.65]])
      vaso(s*x,.016,z);
    for(const x of [15.2,26.8,35.6])vaso(s*x,1.6,10.22);
  }
}
