import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Raccolta delle geometrie per materiale, in coordinate locali.
function officina(nomi){
  const parti=Object.fromEntries(nomi.map(n=>[n,[]]));
  function aggiungi(m,g,x,y,z,rx=0,ry=0,rz=0){
    if(g.index){
      const a=g.toNonIndexed();
      g.dispose();
      g=a;
    }
    for(const k of Object.keys(g.attributes))
      if(k!=='position'&&k!=='normal') g.deleteAttribute(k);
    if(rx) g.rotateX(rx);
    if(ry) g.rotateY(ry);
    if(rz) g.rotateZ(rz);
    g.translate(x,y,z);
    parti[m].push(g);
  }
  function box(m,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    aggiungi(m,new T.BoxGeometry(w,h,d),x,y,z,rx,ry,rz);
  }
  function tubo(m,x,y,z,r,h,n=12,rx=0,rz=0){
    aggiungi(m,new T.CylinderGeometry(r,r,h,n),x,y,z,rx,0,rz);
  }
  function finisci(){
    const risultato={};
    for(const [m,lista] of Object.entries(parti)){
      const g=mergeGeometries(lista,false);
      g.computeBoundingBox();
      g.computeBoundingSphere();
      risultato[m]=g;
      for(const p of lista) p.dispose();
    }
    return risultato;
  }
  return {aggiungi,box,tubo,finisci};
}

export function casello(ridotto=false){
  const {aggiungi,box,tubo,finisci}=officina([
    'bianco','cemento','acciaio','verde','giallo','nero','vetro','luci'
  ]);
  const sbarre=[],cartelli=[];
  const isole=[-4.08,0,4.08];
  const corsie=[-6.1,-2.05,2.05,6.1];
  const lati=[-1,1];
  const PI=Math.PI;

  // Testate semicircolari con cordolo a settori alternati.
  function naso(x,s){
    const z=s*5.975;
    const ang=s>0?-PI/2:PI/2;
    aggiungi('cemento',
      new T.CylinderGeometry(.525,.525,.16,12,1,false,ang,PI),
      x,.08,z);
    for(let i=0;i<6;i++){
      const a=ang+i*PI/6;
      aggiungi(i%2?'nero':'giallo',
        new T.CylinderGeometry(.528,.528,.135,2,1,true,a,PI/6),
        x,.088,z);
    }
    // Fascia superiore arretrata rispetto al bordo esterno.
    aggiungi('giallo',
      new T.RingGeometry(.405,.525,12,1,0,PI),
      x,.162,z,-PI/2,s>0?PI:0);
    for(const t of lati){
      for(let i=0;i<3;i++)
        box(i%2?'nero':'giallo',x+t*.524,.088,
          s*(5.975-.19-i*.38),.009,.135,.38);
    }
    // Dissuasore con base imbullonata e anelli rifrangenti.
    const bz=s*5.77;
    tubo('acciaio',x,.185,bz,.155,.05,12);
    tubo('acciaio',x,.67,bz,.088,.94,12);
    tubo('nero',x,.28,bz,.093,.105,12);
    tubo('giallo',x,.945,bz,.091,.115,12);
    tubo('nero',x,1.055,bz,.092,.105,12);
    tubo('acciaio',x,1.151,bz,.09,.028,12);
  }

  function cabina(x){
    // Zoccolo, pannellatura inferiore e vetratura continua.
    box('acciaio',x,.225,0,.85,.13,2.3);
    box('bianco',x,.675,0,.81,.77,2.26);
    box('vetro',x,1.825,0,.794,1.45,2.244);
    box('acciaio',x,1.075,0,.85,.07,2.3);
    box('acciaio',x,2.555,0,.85,.075,2.3);
    for(const t of lati){
      for(const s of lati)
        box('acciaio',x+t*.399,1.815,s*1.124,.052,1.49,.052);
      // Montanti, davanzale e giunti dei pannelli laterali.
      box('acciaio',x+t*.399,1.82,.29,.05,1.46,.045);
      box('acciaio',x+t*.399,2.265,0,.045,.038,2.25);
      box('bianco',x+t*.434,1.035,-.39,.105,.045,1.31);
      box('acciaio',x+t*.406,.668,.29,.014,.74,.018);
      box('acciaio',x+t*.407,.37,0,.014,.025,2.23);
      box('nero',x+t*.413,.79,.78,.018,.115,.28);
      for(let j=0;j<3;j++)
        box('acciaio',x+t*.425,.755+j*.035,.78,.012,.009,.25);
    }
    for(const s of lati){
      box('acciaio',x,2.265,s*1.124,.8,.038,.045);
      box('acciaio',x,.69,s*1.133,.73,.02,.012);
    }
    // Cornice e copertura leggermente sporgente.
    box('bianco',x,2.64,0,.94,.13,2.44);
    box('acciaio',x,2.724,0,.96,.038,2.46);
    box('verde',x,2.589,0,.947,.026,2.447);
    box('bianco',x,2.752,0,.9,.016,2.4);
  }

  function pagamento(x,t,s){
    // Colonnina inox a lato del finestrino.
    const px=x+t*.29,pz=s*1.77;
    box('acciaio',px,.195,pz,.37,.07,.51);
    box('acciaio',px,.62,pz,.245,.8,.34);
    box('nero',px,.297,pz,.253,.055,.35);
    box('acciaio',px,1.06,pz,.32,.49,.43);
    box('nero',px+t*.163,1.065,pz,.013,.393,.366);
    // Fessura biglietto, bordo giallo e vaschetta.
    box('giallo',px+t*.176,1.145,pz,.022,.075,.29);
    box('nero',px+t*.19,1.145,pz,.012,.027,.238);
    box('acciaio',px+t*.205,1.092,pz,.076,.018,.29);
    // Lettore carte e spia.
    box('acciaio',px+t*.183,.975,pz-s*.064,.04,.144,.174);
    box('vetro',px+t*.206,.99,pz-s*.064,.009,.086,.128);
    box('verde',px+t*.212,.934,pz-s*.064,.008,.013,.073);
    // Citofono con griglia e pulsante.
    box('acciaio',px+t*.178,.981,pz+s*.112,.026,.153,.102);
    for(let j=0;j<3;j++)
      box('nero',px+t*.193,1.013+j*.014,pz+s*.112,.008,.006,.071);
    tubo('giallo',px+t*.197,.95,pz+s*.112,.024,.016,10,0,PI/2);
    box('bianco',px,1.324,pz,.364,.044,.48);
  }

  for(const x of isole){
    box('cemento',x,.08,0,1.05,.16,11.95);
    for(const s of lati){
      naso(x,s);
      // Appoggi della pensilina con piastra e collare.
      const z=s*3.4;
      box('acciaio',x,.19,z,.48,.06,.48);
      tubo('acciaio',x,.305,z,.195,.18,12);
      tubo('acciaio',x,2.85,z,.135,5.1,16);
      tubo('acciaio',x,5.29,z,.19,.22,12);
      box('acciaio',x,5.36,z,.54,.08,.54);
    }
    cabina(x);
  }

  // Due corsie per senso. Il verso indica il segno dell'asse X
  // lungo cui si estende il braccio chiuso.
  for(let i=0;i<corsie.length;i++){
    if(ridotto&&(i===0||i===3))continue;
    const c=corsie[i];
    const verso=i%2===0?-1:1;
    const x=i<2?-4.08:4.08;
    const s=i<2?1:-1;
    pagamento(x,verso,s);
    const px=c-verso*1.30;
    const pz=-s*4.54;
    const bx=x+verso*.285;
    box('acciaio',bx,.2,pz,.39,.08,.46);
    box('bianco',bx,.655,pz,.305,.88,.365);
    box('nero',bx,.32,pz,.313,.075,.374);
    box('giallo',bx,1.036,pz,.323,.126,.38);
    box('acciaio',bx,1.125,pz,.335,.052,.39);
    box('nero',bx,.785,pz+s*.186,.208,.27,.013);
    box('verde',bx,.846,pz+s*.196,.105,.035,.01);
    // Supporto del perno sul fianco della macchina.
    const dx=Math.abs(px-bx);
    box('acciaio',(bx+px)/2,.91,pz,dx,.16,.17);
    tubo('acciaio',px,.91,pz,.108,.19,12,PI/2);
    sbarre.push({x:px,z:pz,y:.91,verso});
  }

  // Pensilina scatolare, quota inferiore 5,40 m.
  box('bianco',0,5.69,0,18.86,.44,8.86);
  box('bianco',0,5.93,0,19,.04,9);
  for(const s of lati){
    box('bianco',0,5.665,s*4.46,19,.53,.08);
    box('verde',0,5.78,s*4.504,19,.075,.012);
    box('acciaio',0,5.423,s*4.504,19,.028,.012);
    box('bianco',s*9.46,5.665,0,.08,.53,8.84);
    box('verde',s*9.504,5.78,0,.012,.075,9);
    box('acciaio',s*9.504,5.423,0,.012,.028,9);
  }

  // Controsoffitto a doghe con fughe longitudinali.
  box('acciaio',0,5.459,0,18.84,.022,8.84);
  const passo=18.8/44;
  for(let j=0;j<44;j++)
    box('bianco',-9.4+(j+.5)*passo,5.43,0,passo-.016,.06,8.8);
  for(const s of lati){
    box('acciaio',0,5.405,s*3.4,18.8,.01,.065);
    for(const c of corsie){
      if(ridotto&&Math.abs(c)>4)continue;
      // Plafoniere incassate e cornice sottile.
      box('acciaio',c,5.397,s*2.15,1.42,.022,.47);
      box('nero',c,5.384,s*2.15,1.345,.012,.397);
      box('luci',c,5.375,s*2.15,1.29,.014,.35);
      // Superficie libera per la segnaletica sulle due facce.
      box('acciaio',c,5.665,s*4.535,2.65,.49,.055);
      box('nero',c,5.665,s*4.567,2.57,.425,.014);
      cartelli.push({x:c,y:5.665,z:s*4.577,w:2.55,h:.405,verso:s});
    }
  }
  return {...finisci(),sbarre,cartelli};
}

export function sbarra(){
  const {box,tubo,finisci}=officina(['bianca','rossa']);
  // Perno all'origine, asse di rotazione Z, braccio verso +X.
  const passo=.20;
  for(let i=0;i<13;i++)
    box(i%2?'rossa':'bianca',(i+.5)*passo,0,0,passo,.11,.065);
  // Mozzo, guance e contrappeso posteriore.
  box('bianca',-.135,0,0,.27,.115,.083);
  box('rossa',-.235,-.014,0,.15,.17,.105);
  tubo('bianca',0,0,0,.126,.128,16,Math.PI/2);
  for(const s of [-1,1]){
    tubo('rossa',0,0,s*.07,.078,.016,12,Math.PI/2);
    tubo('bianca',0,0,s*.083,.034,.012,10,Math.PI/2);
  }
  return finisci();
}
