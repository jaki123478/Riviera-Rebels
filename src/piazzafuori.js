import {RingGeometry} from 'three';
import * as V from './fiori.js';
import {bx,cy,pl,tex,std,tiled} from './cantiere.js';
import {piano,qui} from './luogo.js';
import {lati,facciata,passo,cornicione,fascia,zoccolo,angolo,falde} from './palazzi.js';

/** BT: {fronte(P,s,i,x,w), aperta(s,i), insegne(P,s,i,x)} facciate delle botteghe (botteghe.js) */
export function fuori(K,M,O,A,BT){
  const E=K.e,PI=Math.PI,T=2*PI,H=PI/2;
  const orn=(nome,x,y,z,r=0,...args)=>K.arreda(E,O[nome],O.M,x,y,z,r,...args);
  const box=(P,m,x,y,z,w,h,d)=>P(m,bx(w,h,d),x,y,z);
  const pietra=M.minuta||M.pietra;
  const crema=std(0xe5d6b7,.63,0);
  const rosa=std(0xb77e70,.59,0);
  const grigio=std(0x5c6061,.56,0);
  const bosso=std(0x294425,.94,0);
  const foglia=std(0x486039,.9,0);
  const terra=std(0x49382d,.98,0);
  const rosso=std(0x922d30,.85,0);
  const tela=std(0xf4e4cc,.89,0);
  const legno=std(0x503225,.6,0);
  const luce=K.lit(std(0xeeb977,.32,.05,{
    emissive:0xffb35d,emissiveIntensity:.35
  }),.28,1.8);
  const fiori=[0xf1dfc1,0xc84849,0xe68c88,0xf3c977].map(c=>std(c,.83,0));
  let seed=8127;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const polar=(r,a)=>[r*Math.sin(a),10+r*Math.cos(a)];

  // Lastre in travertino, venature e fughe sottili.
  const lastre=tex(1024,1024,c=>{
    c.fillStyle='#86796b';c.fillRect(0,0,1024,1024);
    for(let j=0;j<8;j++)for(let i=-1;i<5;i++){
      const x=i*256+(j%2)*128,y=j*128;
      const v=163+Math.floor(rnd()*22);
      c.fillStyle=`rgb(${v+9},${v+1},${v-11})`;
      c.fillRect(x+1,y+1,254,126);
      c.strokeStyle='rgba(255,244,218,.35)';
      c.strokeRect(x+2,y+2,252,124);
      for(let k=0;k<8;k++){
        c.beginPath();c.moveTo(x+rnd()*220,y+rnd()*100);
        c.lineTo(x+rnd()*240,y+rnd()*120);
        c.strokeStyle='rgba(98,81,69,.055)';c.stroke();
      }
    }
    for(let i=0;i<28000;i++){
      c.fillStyle=rnd()>.5?'rgba(255,248,225,.09)':'rgba(68,55,49,.06)';
      c.fillRect(rnd()*1024,rnd()*1024,1+rnd()*3,1+rnd()*2);
    }
  });
  const pav=std(0xffffff,.72,0,{map:lastre});
  K.t(pav,piano([[-44,44,-44,44]],0,[8,8]));

  // Intarsio policromo: fasce concentriche, raggi e rosoni.
  const mosaico=tex(2048,2048,c=>{
    const s=2048/40;
    c.translate(1024,1024);c.scale(s,s);
    const arco=(a,b,r,R,col)=>{
      c.beginPath();c.arc(0,0,R,a,b);c.arc(0,0,r,b,a,true);
      c.closePath();c.fillStyle=col;c.fill();
      c.strokeStyle='#827367';c.lineWidth=.014;c.stroke();
    };
    const fasciaCircolare=(r,R,col,n=96)=>{
      for(let i=0;i<n;i++)arco(i*T/n,(i+1)*T/n,r,R,col);
    };
    const avorio='#e2d3b9',antracite='#55585a',cipria='#b88275',oro='#b59a65';
    for(let i=0;i<48;i++){
      const a=i*T/48,b=(i+1)*T/48;
      arco(a,b,7.44,19.5,i%2?'#b7a593':'#c3b19d');
      arco(a+.011,b-.011,10.36,12.58,i%2?'#a77b70':'#b58779');
      arco(a+.012,b-.012,13.43,18.55,i%2?'#b4a08d':'#bcaa96');
    }
    for(let i=0;i<24;i++){
      const a=i*T/24;
      arco(a-.013,a+.013,7.45,19.46,antracite);
      arco(a-.007,a+.007,7.45,19.46,avorio);
    }
    for(const [r,w,col] of [
      [7.6,.24,antracite],[7.89,.25,avorio],[8.18,.13,cipria],
      [9.56,.16,antracite],[9.86,.42,avorio],[10.19,.18,antracite],
      [12.69,.2,avorio],[12.96,.32,antracite],[13.27,.26,avorio],
      [13.55,.18,cipria],[18.48,.19,cipria],[18.74,.26,avorio],
      [19.03,.31,antracite],[19.35,.28,avorio]
    ])fasciaCircolare(r-w/2,r+w/2,col);
    for(let i=0;i<8;i++){
      const a=i*T/8+PI/8;
      c.save();c.translate(11.49*Math.cos(a),11.49*Math.sin(a));
      for(const [r,col] of [[1.12,antracite],[1.02,avorio],[.89,cipria],[.77,antracite],[.67,oro],[.61,'#937768']]){
        c.beginPath();c.arc(0,0,r,0,T);c.fillStyle=col;c.fill();
      }
      for(let j=0;j<8;j++){
        c.rotate(PI/4);c.beginPath();c.moveTo(0,0);
        c.lineTo(.13,.25);c.lineTo(0,.64);c.lineTo(-.13,.25);
        c.closePath();c.fillStyle=avorio;c.fill();
      }
      c.restore();
    }
    for(let i=0;i<55000;i++){
      const a=rnd()*T,r=7.5+rnd()*11.95;
      c.fillStyle=rnd()>.5?'rgba(255,244,218,.12)':'rgba(49,38,31,.08)';
      c.fillRect(r*Math.cos(a),r*Math.sin(a),.018+rnd()*.055,.022);
    }
  });
  const intarsio=std(0xffffff,.49,.035,{map:mosaico,transparent:true});
  E(intarsio,pl(40,40),0,.008,10,0,-H);

  // Balaustre modulari con pilastrini terminali.
  function bala(P,x,y,z,L){
    const n=Math.max(1,Math.ceil(L/4.5)),d=L/n;
    box(P,pietra,x,y+.095,z,L,.19,.38);
    box(P,pietra,x,y+.91,z,L,.15,.4);
    for(let i=0;i<=n;i++){
      const u=x-L/2+i*d;
      box(P,pietra,u,y+.49,z,.36,.95,.36);
      box(P,pietra,u,y+1,z,.46,.12,.46);
    }
    const count=Math.floor(L/.46);
    for(let i=0;i<count;i++){
      const u=x-L/2+(i+.5)*L/count;
      if(Math.abs((u-x+L/2)/d-Math.round((u-x+L/2)/d))*d<.22)continue;
      P(pietra,cy(.072,.115,.39,6),u,y+.39,z);
      P(pietra,cy(.12,.068,.27,6),u,y+.715,z);
    }
  }

  // Botteghe e portici delle due ali.
  function tenda(P,x,w){
    const n=15,d=w/n;
    for(let j=0;j<n;j++){
      const u=x-w/2+(j+.5)*d,m=j%2?tela:rosso;
      P(m,bx(d+.005,.047,2.13),u,3.54,1.18,0,.29);
      box(P,m,u,3.116,2.19,d+.005,.23,.055);
    }
    for(const k of [-1,1]){
      P(M.ferro,bx(.045,.045,2.36),x+k*(w/2-.08),3.02,1.15,0,-.2);
    }
  }
  function tavolino(P,x,z){
    P(crema,cy(.47,.47,.075,18),x,.76,z);
    P(M.ferro,cy(.055,.075,.68,8),x,.38,z);
    P(M.ferro,cy(.22,.26,.055,10),x,.05,z);
    P(M.marmo,cy(.055,.043,.1,8),x+.12,.85,z);
    for(const k of [-1,1]){
      const u=x+k*.8;
      P(legno,cy(.235,.235,.065,12),u,.45,z);
      for(const a of [-1,1])for(const b of [-1,1])
        box(P,M.ferro,u+a*.145,.235,z+b*.145,.035,.43,.035);
      for(const b of [-1,1])
        box(P,M.ferro,u+k*.18,.675,z+b*.15,.035,.46,.035);
      box(P,legno,u+k*.18,.82,z,.065,.17,.38);
    }
  }
  function piani(a,b,n,negozi=false,s=0){
    return [
      {y0:0,y1:6,m:M.conci,per:[2.6,2.6],
        vani:negozi?Array.from({length:13},(_,i)=>i).filter(i=>BT.aperta(s,i)).map(i=>({x:-34.8+i*5.8,y:0,w:4.62,h:4.1,f:0,serr:null,mostra:0})):passo(a,b,n,x=>({
          x,y:.72,w:1.75,h:3.72,f:.88,ghiera:11,chiave:1,
          mostra:.18,serr:{tipo:'ferro',mont:2,trav:[.7]}
        }))},
      {y0:6,y1:11.4,m:M.intonaco,per:[3.4,3.4],
        vani:passo(a,b,n,(x,i)=>({
          x,y:6.42,w:1.76,h:3.42,f:0,mostra:.23,
          cima:'timpano',balcone:i%3===1?2.54:undefined,
          serr:{tipo:'casa',mont:2,trav:[.72]}
        }))},
      {y0:11.4,y1:15.6,m:M.intonaco,per:[3.4,3.4],
        vani:passo(a,b,n,(x,i)=>({
          x,y:11.93,w:1.54,h:2.48,f:0,mostra:.18,
          cima:i%2?'piatto':'timpano',ringhiera:.55,
          serr:{tipo:'casa',mont:2,trav:[.68]}
        }))}
    ];
  }
  function finitura(P,a,b){
    fascia(P,M,a,b,6);fascia(P,M,a,b,11.4);
    cornicione(P,M,a,b,15.6);
    for(const [x,k] of [[a,1],[b,-1]])angolo(P,M,x,k,0,15.6);
  }
  for(const s of [-1,1]){
    const x0=s<0?-44:33,x1=s<0?-33:44;
    const ry=-s*H,P=qui(E,s*33,0,-5,ry);
    const mondo=(u,v)=>[s*(33-v),-5+s*u];
    facciata(P,M,-39,39,piani(-39,39,13,true,s));
    finitura(P,-39,39);
    const latiAla=lati(E,x0,x1,-44,34);
    for(const key of ['F','D',s<0?'L':'R']){
      const [Q,a,b]=latiAla[key];
      const n=key==='F'||key==='D'?2:13;
      facciata(Q,M,a,b,piani(a,b,n));
      finitura(Q,a,b);
      zoccolo(Q,M,a,b,[1,1],.54);
    }
    E(M.coppi,falde(x0,x1,-44,34,16.78,1.8,.18,M.coppi),0,0,0);
    // Trabeazione continua, soffitto a cassettoni e terrazza.
    box(P,M.pietra,0,5.29,3.2,78,.58,.9);
    box(P,M.marmo,0,5.65,3.2,78,.16,1.08);
    box(P,M.pietra,0,5.85,1.78,78,.3,3.82);
    box(P,pietra,0,5.05,3.2,78,.13,1.04);
    box(P,pietra,0,5.95,3.62,78,.12,.34);
    for(let i=0;i<14;i++){
      const u=-37.7+i*75.4/13;
      const [x,z]=mondo(u,3.2);
      orn('colonna',x,0,z,ry,5,.36,'ionico');
      box(P,pietra,u,5.55,1.54,.23,.24,3.08);
      box(P,M.pietra,u,8.73,.1,.56,5.33,.2);
      box(P,pietra,u,6.32,.19,.76,.34,.38);
      box(P,pietra,u,11.04,.2,.79,.27,.39);
      if(i%2===0||i===13){
        const [ux,uz]=mondo(u,.3);
        orn('urna',ux,17.87,uz,ry);
      }
    }
    bala(P,0,6,3.49,77.7);
    bala(P,0,16.85,.25,77.7);
    for(let i=0;i<13;i++){
      const u=-34.8+i*5.8;
      BT.fronte(P,s,i,u,4.73);
      if([1,2,5,7,10,11].includes(i))tenda(P,u,4.62);
      if(i%2===0){
        const [x,z]=mondo(u+2.6,.36);
        orn('lanterna',x,3.47,z,ry);
      }
      if(s<0&&[1,2,3,7,8,10,11].includes(i)){
        if(!BT.aperta(s,i))tavolino(P,u,1.65);
        tavolino(P,u-1.23,4.94);
        tavolino(P,u+1.23,4.94);
      }
    }
  }

  // Basamento del palazzo civico e scalinata d'onore.
  E(M.conci,tiled(64,1.8,27,[2.6,2.6]),0,.9,-30.5);
  box(E,M.marmo,0,1.75,-30.5,64,.1,27);
  for(let i=0;i<11;i++){
    const h=1.8*(i+1)/11,d=6/11;
    box(E,M.pietra,0,h/2,-11-(i+.5)*d,20,h,d+.008);
    box(E,M.marmo,0,h-.035,-11-i*d-.045,20.05,.07,.15);
  }
  for(const s of [-1,1]){
    const x=s*21;
    bala(E,x,1.8,-17.28,21.6);
    for(const u of [10.55,17.5,24.5,31.5]){
      box(E,M.pietra,s*u,2.34,-17.28,.72,1.08,.72);
      box(E,M.marmo,s*u,2.93,-17.28,.86,.13,.86);
      orn('urna',s*u,3,-17.28);
    }
    for(let i=0;i<11;i++){
      const h=1.8*(i+1)/11,z=-11-(i+.5)*6/11;
      box(E,M.pietra,s*10.34,(h+.45)/2,z,.68,h+.45,6/11+.012);
      box(E,pietra,s*10.34,h+.5,z,.78,.11,6/11+.035);
    }
    for(const u of [15.7,25.9]){
      const X=s*u;
      box(E,M.pietra,X,2,-20.3,8.5,.4,3.65);
      box(E,terra,X,2.22,-20.3,8.12,.08,3.28);
      for(const k of [-1,1]){
        V.siepe(E,X,2.22,-20.3+k*1.42,8.1,.52,.45);
        V.siepe(E,X+k*3.84,2.22,-20.3,2.5,.52,.45,Math.PI/2);
      }
      for(let i=0;i<25;i++){
        const xx=X+(rnd()-.5)*7,zz=-20.3+(rnd()-.5)*2;
        E(foglia,cy(.19,.28,.4,7),xx,2.42,zz);
        E(fiori[i%4],cy(.17,.14,.12,7),xx,2.66,zz);
      }
    }
  }

  // Corps central à six colonnes et ailes à hautes baies.
  const B=qui(E,0,0,-24,0);
  const baie=(x,y,w,h)=>({
    x,y,w,h,f:w*.49,ghiera:11,mostra:.21,chiave:1,
    serr:{tipo:'ferro',mont:2,trav:[.38,.75]}
  });
  const ailes=(y,h)=>[-1,1].flatMap(s=>
    [13.4,18.4,23.4,28.4].map(x=>baie(s*x,y,2.42,h))
  );
  facciata(B,M,-32,32,[
    {y0:1.8,y1:7.65,m:M.conci,per:[2.6,2.6],vani:[
      ...ailes(2.35,4.43),
      ...[-8,-4.5,4.5,8].map(x=>baie(x,2.48,1.73,3.85)),
      {x:0,y:1.8,w:3.4,h:5,f:0,mostra:.37,cima:'piatto',serr:null}
    ]},
    {y0:7.65,y1:14.8,m:M.intonaco,per:[3.4,3.4],vani:[
      ...ailes(8.13,5.23),
      ...[-8,-4,0,4,8].map(x=>baie(x,8.12,1.77,3.1))
    ]}
  ]);
  fascia(B,M,-32,32,7.65);
  cornicione(B,M,-32,32,14.8);
  for(const s of [-1,1]){
    angolo(B,M,s*32,-s,1.8,14.8);
    bala(B,s*21.4,16.05,.14,20.75);
    for(const x of [11.5,21.5,31.4])orn('urna',s*x,17.07,-23.86);
    for(const x of [10.9,15.9,20.9,25.9,30.9]){
      orn('lesena',s*x,7.84,-23.94,0,6.73,.71,'corinzio');
    }
  }
  const fondo=lati(E,-32,32,-44,-24);
  for(const key of ['L','R','D']){
    const [P,a,b]=fondo[key],n=key==='D'?11:4;
    facciata(P,M,a,b,[
      {y0:1.8,y1:7.65,m:M.conci,per:[2.6,2.6],
        vani:passo(a,b,n,x=>baie(x,2.48,2.13,4.18))},
      {y0:7.65,y1:14.8,m:M.intonaco,per:[3.4,3.4],
        vani:passo(a,b,n,x=>baie(x,8.22,2.21,5.03))}
    ]);
    fascia(P,M,a,b,7.65);cornicione(P,M,a,b,14.8);
  }
  E(M.coppi,falde(-32,32,-44,-24,15.93,2.36,.2,M.coppi),0,0,0);
  for(let i=0;i<6;i++)orn('colonna',-9.5+i*3.8,1.8,-21,0,10,.63,'corinzio');
  box(E,M.pietra,0,12.19,-21.95,21.85,.78,4.1);
  box(E,M.marmo,0,12.68,-21.92,22.26,.23,4.38);
  box(E,pietra,0,12.94,-21.87,22.66,.29,4.55);
  for(let i=0;i<43;i++)box(E,pietra,-10.5+i*.5,12.47,-19.82,.22,.22,.28);
  orn('timpano',0,13.08,-19.62,0,22.7,4.79);
  E(luce,cy(1.37,1.37,.13,48),0,14.78,-19.26,0,H);
  orn('orologio',0,14.78,-19.14,0,1.29);
  for(const s of [-1,1]){
    orn('urna',s*10.88,13.29,-19.72);
    orn('bandiera',s*7.6,7.25,-20.2,0,s<0?0:1);
    orn('lanterna',s*2.35,4.82,-23.58);
  }

  // Tamburo finestrato e cupola sulla crociera.
  const tamburo=(m,rt,rb,h,y)=>E(m,cy(rt,rb,h,48),0,y,-34);
  tamburo(M.pietra,8.45,8.67,.66,18.14);
  tamburo(M.intonaco,7.77,7.77,6.45,21.38);
  tamburo(M.pietra,8.05,8.23,.47,18.69);
  tamburo(M.marmo,8.21,8.04,.34,24.39);
  tamburo(M.pietra,8.38,8.23,.39,24.74);
  tamburo(M.zinco,7.71,8.35,.32,25.09);
  for(let i=0;i<16;i++){
    const a=i*T/16,b=a+PI/16;
    orn('colonna',8*Math.sin(a),18.92,-34+8*Math.cos(a),a,5.29,.235,'corinzio');
    const P=qui(E,7.78*Math.sin(b),0,-34+7.78*Math.cos(b),b);
    box(P,M.pietra,0,21.56,.025,1.94,3.97,.18);
    box(P,M.vetro,0,21.53,.135,1.54,3.53,.07);
    for(const x of [-.77,0,.77])box(P,M.infisso,x,21.53,.19,.065,3.56,.08);
    for(const y of [19.77,20.97,22.17,23.29])box(P,M.infisso,0,y,.19,1.58,.067,.08);
    box(P,pietra,0,19.61,.12,2.08,.17,.39);
    box(P,pietra,0,23.52,.12,2.12,.2,.41);
  }
  orn('cupola',0,25.24,-34,0,7.5);

  // Quattro parterre curvi con bordure di bosso.
  function settore(m,r,R,a,b,y){
    E(m,new RingGeometry(r,R,32,1,a,b-a),0,y,10,0,-H);
  }
  function siepe(r,a,b,n,w,h){
    const d=(b-a)/n;
    for(let j=0;j<n;j++){
      const t=a+(j+.5)*d,[x,z]=polar(r,t);
      V.siepe(E,x,.1,z,2*r*Math.tan(d/2)+.05,h,w,t,j);
    }
  }
  for(let q=0;q<4;q++){
    const a=q*H+.205,b=(q+1)*H-.205;
    settore(M.pietra,14,18,a-H,b-H,.018);
    settore(terra,14.18,17.82,a-H,b-H,.027);
    siepe(14.25,a,b,20,.43,.48);
    siepe(17.75,a,b,24,.43,.57);
    for(const t of [a,b]){
      const [x,z]=polar(16,t);
      V.siepe(E,x,.1,z,3.9,.58,.43,t+Math.PI/2);
    }
    const letto=[];
    for(let j=0;j<5;j++){
      const r=14.72+j*.64;
      for(let i=0;i<48;i++){
        const t=a+.04+(b-a-.08)*(i+rnd()*.7)/48;
        const [x,z]=polar(r+(rnd()-.5)*.51,t);
        letto.push([x,z,[V.GERANIO,V.BIANCHI,V.ROSA][(Math.floor(i/6)+j+q)%3],.95+rnd()*.3]);
      }
    }
    E(V.ciuffi,V.prato(letto,.05,q+3),0,0,0);
  }

  // Panche in marmo rivolte verso la fontana.
  for(let i=0;i<8;i++){
    const a=i*T/8+PI/8,[x,z]=polar(20.45,a);
    const P=qui(E,x,0,z,a+PI);
    box(P,M.marmo,0,.51,0,2.75,.17,.66);
    box(P,pietra,0,.4,0,2.53,.09,.51);
    for(const k of [-1,1]){
      box(P,M.pietra,k*.93,.24,0,.31,.43,.49);
      box(P,M.marmo,k*.93,.075,0,.51,.15,.67);
      box(P,pietra,k*.93,.39,0,.48,.12,.58);
    }
    const t=i*T/8,[lx,lz]=polar(22.52,t);
    if(i!==4)orn('lampione',lx,0,lz,t+PI);
  }

  // Dissuasori sul lato aperto verso la strada.
  for(let i=-10;i<=10;i++){
    if(Math.abs(i)<2)continue;
    const x=i*4;
    E(M.ferro,cy(.14,.19,.16,12),x,.08,43);
    E(M.ferro,cy(.088,.13,.63,12),x,.455,43);
    E(M.ottone,cy(.122,.122,.066,12),x,.756,43);
    E(M.ferro,cy(.08,.14,.13,12),x,.854,43);
  }
}
