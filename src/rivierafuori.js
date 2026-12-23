import * as THREE from 'three';
import {bx,cy,pl,tex,std,tiled} from './cantiere.js';
import * as L from './arredolido.js';

export const INGOMBRI=[],SEDUTE=[],GENTE=[];

const PI=Math.PI,H=PI/2;
const tavoli=[];
for(const x of [-8,-4,4,8]){
  for(const z of [-8,-2,5]){
    tavoli.push([x,z]);
    INGOMBRI.push([x,z,.68,.68]);
    for(const [dx,dz,r] of [[0,.94,180],[0,-.94,0],[.94,0,-90],[-.94,0,90]])
      SEDUTE.push([x+dx,z+dz,r,.86]);
  }
}
for(let x=-14;x<=14;x+=4){
  for(const z of [-12,8]) INGOMBRI.push([x,z,.18,.18]);
}
for(const x of [-14,14])
  for(const z of [-8,-4,0,4]) INGOMBRI.push([x,z,.18,.18]);

INGOMBRI.push([-13.3,-1,.3,5],[-11.5,-1,.5,5],[0,13,1.05,.38]);
for(const x of [-2.4,2.4,-12.7,12.7])
  INGOMBRI.push([x,Math.abs(x)<3?12.8:9,.42,.42]);

GENTE.push(
  [0,12.15,0,'hostess'],
  [-12.48,-2,90,'barista'],
  [-12.48,2,90,'barista'],
  [1.55,3.2,165,'cameriere'],
  [-5.8,-5.3,30,'cameriere'],
  [9.8,1.6,-80,'cameriere']
);

const salotti=[];
for(const x of [-9,-3,3,9]){
  for(const z of [-7,3]){
    for(const s of [-1,1]){
      const zz=z+s*1.65;
      salotti.push([x,zz,s===1?PI:0]);
      for(const dx of [-.68,0,.68])
        SEDUTE.push([x+dx,zz,s===1?180:0,4.84]);
    }
  }
}

export function fuori(K,M,O,A){
  const E=K.e;
  const B=(m,w,h,d,x,y,z,r=0,rx=0,rz=0)=>
    E(m,bx(w,h,d),x,y,z,r,rx,rz);
  const C=(m,rt,rb,h,x,y,z,n=12)=>
    E(m,cy(rt,rb,h,n),x,y,z);
  const ar=(f,x,y,z,r=0,...a)=>K.arreda(E,f,A,x,y,z,r,...a);
  const vaso=(x,y,z)=>K.arreda(E,O.vaso_fiori,O.M,x,y,z,0);
  const bianco=std(0xf8f5eb,.67,0);
  const avorio=std(0xece7da,.78,0);
  const ombra=std(0xc9c3b6,.85,0);
  const lino=std(0xfffcf2,.94,0,{side:THREE.DoubleSide});
  const sabbia=std(0xdac6a6,.88,0);
  const blu=std(0x123e68,.48,.12);
  const teak=std(0xa67d50,.65,0);
  const noce=std(0x745139,.62,0);
  const foglia=std(0x486541,.89,0,{side:THREE.DoubleSide});
  const foglia2=std(0x79854c,.9,0,{side:THREE.DoubleSide});
  const vetro=M.glass;
  const oro=M.ottone;
  const luce=K.lit(std(0xffe6b1,.38,0,{
    emissive:0xffc478,emissiveIntensity:.3
  }),.25,2.7);

  // Tavolato in legno sbiancato con giunti sfalsati.
  function doghe(base,righe,verticale=false){
    const map=tex(1024,1024,c=>{
      c.fillStyle=base;
      c.fillRect(0,0,1024,1024);
      let seed=137;
      const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      if(verticale){c.translate(1024,0);c.rotate(H);}
      const h=1024/righe;
      for(let j=0;j<righe;j++){
        const y=j*h;
        c.fillStyle=`rgba(103,73,43,${rand()*.07})`;
        c.fillRect(0,y,1024,h);
        for(let i=0;i<38;i++){
          const a=rand()*1024,b=y+rand()*h;
          c.strokeStyle=`rgba(107,83,56,${.015+rand()*.055})`;
          c.lineWidth=.4+rand()*1.3;
          c.beginPath();
          c.moveTo(a,b);
          c.bezierCurveTo(a+60,b-2,a+130,b+3,a+240,b);
          c.stroke();
        }
        c.fillStyle='rgba(87,69,51,.34)';
        c.fillRect(0,y,1024,2);
        c.fillRect((j*373)%1024,y,1.6,h);
        c.fillStyle='rgba(255,255,255,.55)';
        c.fillRect(0,y+2,1024,1.5);
      }
    });
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.anisotropy=8;
    return std(0xffffff,.79,0,{map});
  }
  const pav=doghe('#ddcbb1',20);
  const riv=doghe('#faf7ed',12);
  const banco=doghe('#dfcfb6',18,true);
  const T=(m,w,h,d,x,y,z,u=4,v=4,r=0)=>
    E(m,tiled(w,h,d,[u,v]),x,y,z,r);

  // Pedana e gradini continui sul fronte.
  T(pav,40,.4,28,0,.2,0);
  T(pav,39.96,.133,1,0,.0665,14.5);
  T(pav,39.96,.266,.5,0,.133,14.25);
  for(const [y,z] of [[.135,14.97],[.268,14.47],[.402,13.97]])
    B(avorio,40,.027,.065,0,y,z);

  // Pilastri perimetrali e travi del padiglione.
  function palo(x,z){
    B(bianco,.25,3.8,.25,x,2.3,z);
    B(avorio,.32,.13,.32,x,.465,z);
    B(bianco,.33,.15,.33,x,3.94,z);
    B(avorio,.39,.075,.39,x,4.055,z);
    for(const d of [-1,1])
      B(avorio,.032,3.31,.026,x+d*.099,2.21,z+.131);
  }
  for(let x=-14;x<=14;x+=4){
    palo(x,-12);
    palo(x,8);
    B(bianco,.2,.26,20,x,4.03,-2);
  }
  for(let z=-8;z<=4;z+=4){
    palo(-14,z);palo(14,z);
  }
  for(let z=-12;z<=8;z+=4)
    B(bianco,28.2,.25,.2,0,4.025,z);

  // Intradosso a listelli e soletta della terrazza.
  B(ombra,28.2,.09,20.2,0,4.155,-2);
  for(let i=0;i<100;i++)
    B(i%5===0?avorio:bianco,27.96,.073,.146,0,4.084,-11.9+i*.2);
  T(pav,28.4,.2,20.4,0,4.3,-2);
  for(const z of [-12.22,8.22]){
    T(riv,28.56,.86,.21,0,4.01,z,4,2.4);
    B(bianco,28.62,.085,.26,0,4.425,z);
    B(avorio,28.58,.055,.24,0,3.585,z);
  }
  for(const x of [-14.18,14.18]){
    T(riv,.22,.86,20.4,x,4.01,-2,4,2.4);
    B(bianco,.27,.085,20.48,x,4.425,-2);
    B(avorio,.25,.055,20.44,x,3.585,-2);
  }

  // Teli arricciati, raccolti con una fascia di corda.
  function telo(lato){
    const pos=[],uv=[],idx=[];
    const nx=16,ny=12;
    for(let j=0;j<=ny;j++){
      const t=j/ny,y=.43+3.19*t;
      const a=Math.abs(t-.34);
      const w=.145+.54*Math.pow(a/.66,1.22);
      const centro=.17+w*.5+.05*Math.sin(t*PI);
      for(let i=0;i<=nx;i++){
        const u=i/nx;
        const x=lato*(centro+(u-.5)*w);
        const z=.042*Math.sin(u*PI*8+.4*t)
          +.018*Math.cos(u*PI*16)+.063*Math.sin(t*PI);
        pos.push(x,y+.017*Math.cos(u*PI*8)*(1-t),z);
        uv.push(u,t);
        if(i<nx&&j<ny){
          const k=j*(nx+1)+i;
          idx.push(k,k+1,k+nx+1,k+1,k+nx+2,k+nx+1);
        }
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();
    return g;
  }
  const tele=[telo(-1),telo(1)];
  for(const z of [-12,8]){
    const s=z===8?1:-1;
    for(let x=-14;x<=14;x+=4){
      for(const d of [-1,1]){
        if(x+d*.5>14||x+d*.5< -14)continue;
        E(lino,tele[d===1?1:0],x,0,z+s*.145);
        B(sabbia,.205,.075,.158,x+d*.292,1.515,z+s*.145+.055);
        B(oro,.043,.082,.026,x+d*.292,1.515,z+s*.145+.14);
      }
    }
  }

  // Lampade sospese in vimini e piccoli punti luce.
  for(const x of [-8,-4,4,8]){
    for(const z of [-8,-2,5]){
      C(M.ferro,.009,.009,.72,x,3.68,z,6);
      ar(L.lampada_vimini,x,3.3,z);
      C(luce,.072,.085,.145,x,3.095,z,10);
    }
  }
  for(const x of [-12,-6,0,6,12]){
    for(const z of [-10,-5,1,6]){
      C(oro,.063,.063,.065,x,4.015,z,8);
      C(luce,.046,.054,.084,x,3.946,z,8);
    }
  }
  for(const x of [-14,-10,-6,6,10,14]){
    B(noce,.15,.35,.08,x,2.62,8.18);
    B(luce,.105,.25,.105,x,2.62,8.25);
    for(const y of [2.47,2.77])
      B(oro,.18,.035,.18,x,y,8.25);
  }

  // Parete attrezzata del bar, mensole, bottiglie e bancone.
  T(riv,.6,3.64,10,-13.3,2.22,-1,3,2.4);
  B(noce,.09,2.22,9.7,-12.955,2.44,-1);
  for(let i=0;i<5;i++){
    const z=-5+i*2;
    B(M.vetro,.025,1.99,1.87,-12.897,2.45,z);
    B(teak,.35,2.28,.055,-12.79,2.45,z-.97);
  }
  const bottiglie=[
    std(0x36563d,.25,.06),std(0x80502c,.3,.04),
    std(0x567c78,.22,.05),std(0xb19454,.29,.04),
    std(0x273c35,.22,.05)
  ];
  for(let j=0;j<3;j++){
    const y=1.55+j*.61;
    B(teak,.43,.055,9.72,-12.76,y,-1);
    B(luce,.035,.022,9.54,-12.55,y-.027,-1);
    for(let i=0;i<38;i++){
      if((i+j*3)%11===0)continue;
      const z=-5.62+i*.247,h=.19+((i*7+j)%5)*.021;
      const m=bottiglie[(i*3+j)%5];
      C(m,.046,.049,h,-12.735,y+.028+h/2,z,8);
      C(m,.018,.036,.092,-12.735,y+.028+h+.046,z,8);
      C(i%3===0?oro:avorio,.05,.05,.077,-12.735,y+.12,z,8);
    }
  }
  T(banco,.82,1.03,10,-11.5,.915,-1,2.8,2.8);
  B(M.marmo,1.04,.095,10.15,-11.5,1.4775,-1);
  B(teak,.085,.15,9.98,-11.07,.5,-1);
  B(oro,.045,.045,9.96,-11.04,1.36,-1);
  for(let i=0;i<=10;i++)
    B(avorio,.045,.84,.042,-11.07,.956,-6+i);
  B(M.zinco,.55,.42,.88,-11.55,1.735,-4.8);
  B(M.nero,.055,.18,.69,-11.253,1.73,-4.8);
  for(const z of [-5.03,-4.57])
    C(M.zinco,.025,.025,.15,-11.21,1.65,z,8);

  // Dodici tavoli, corridoio centrale e mise en place.
  for(const [x,z] of tavoli){
    ar(L.tavolo_bianco,x,.4,z);
    for(const [dx,dz,r] of [[0,.94,PI],[0,-.94,0],[.94,0,-H],[-.94,0,H]])
      ar(L.sedia_vimini,x+dx,.4,z+dz,r);
    C(avorio,.063,.082,.16,x,1.25,z,10);
    for(let i=0;i<3;i++){
      const a=i*2.094;
      C(foglia,.009,.009,.14,x+.028*Math.cos(a),1.37,z+.028*Math.sin(a),5);
      C(lino,.047,.03,.05,x+.028*Math.cos(a),1.455,z+.028*Math.sin(a),7);
    }
  }

  // Parapetti trasparenti con corrimano laccato.
  function parapetto(x,z,len,r=0){
    const n=Math.ceil(len/2),p=len/n;
    const dx=Math.cos(r),dz=-Math.sin(r);
    const punto=t=>[x+dx*t,z+dz*t];
    B(bianco,len+.05,.065,.068,x,5.46,z,r);
    B(avorio,len,.075,.065,x,4.47,z,r);
    for(let i=0;i<n;i++){
      const [a,b]=punto(-len/2+(i+.5)*p);
      B(vetro,p-.035,.94,.018,a,4.962,b,r);
    }
    for(let i=0;i<=n;i++){
      const [a,b]=punto(-len/2+i*p);
      B(bianco,.044,1.06,.044,a,4.93,b,r);
    }
  }
  parapetto(0,8.08,28.08);
  parapetto(0,-12.08,28.08);
  parapetto(-14.04,-2,20.16,H);
  parapetto(14.04,-8.84,6.48,H);
  parapetto(14.04,2.04,12.08,H);

  // Scala laterale, pianerottolo e ringhiere inclinate.
  const passo=10/24,alzata=4/24;
  for(let i=0;i<24;i++){
    const z=6-(i+.5)*passo,y=.4+(i+1)*alzata;
    B(bianco,1.6,.096,passo+.018,15.2,y-.048,z);
    B(avorio,1.58,alzata,.047,15.2,y-alzata/2,z+passo/2-.022);
    B(sabbia,1.55,.012,.045,15.2,y+.006,z+passo/2-.03);
  }
  const ang=Math.atan2(4,10),lung=Math.hypot(4,10);
  for(const x of [14.44,15.96]){
    B(bianco,.12,.23,lung,x,2.29,1,0,ang);
    B(bianco,.072,.078,lung,x,3.47,1,0,ang);
    B(avorio,.037,.04,lung,x,2.99,1,0,ang);
    for(let i=0;i<=24;i+=3){
      const z=6-i*passo;
      B(bianco,.057,1.09,.057,x,.94+i*alzata,z);
    }
  }
  B(bianco,1.98,.2,1.6,15.02,4.3,-4.8);
  for(const x of [14.45,15.96])
    B(bianco,.13,3.8,.13,x,2.3,-5.52);
  parapetto(15.02,-5.6,1.98);
  parapetto(15.99,-4.8,1.6,H);

  // Divani in teak con cuscini color lino e bordino blu.
  function divano(x,z,r){
    const s=Math.cos(r);
    B(teak,2.43,.17,.87,x,4.63,z);
    for(const a of [-1,1]){
      for(const b of [-1,1])
        B(noce,.085,.17,.085,x+a*1.06,4.485,z+b*.31);
      B(bianco,.115,.47,.86,x+a*1.16,4.87,z);
      B(teak,.14,.045,.89,x+a*1.16,5.115,z);
    }
    B(teak,2.24,.58,.085,x,4.948,z-s*.4);
    for(const a of [-.73,0,.73]){
      B(lino,.71,.17,.7,x+a,4.79,z+s*.045);
      B(avorio,.705,.45,.17,x+a,5.03,z-s*.29,0,-s*.13);
    }
    B(blu,.34,.32,.16,x+.84,5.015,z-s*.12,0,-s*.16,.12);
  }
  for(const [x,z,r] of salotti)divano(x,z,r);
  for(const x of [-9,-3,3,9]){
    for(const z of [-7,3]){
      ar(L.ombrellone,x,4.4,z,0,0);
      for(const d of [-1,1]){
        const xx=x+d*.69;
        C(teak,.39,.39,.065,xx,4.81,z,20);
        C(bianco,.045,.065,.36,xx,4.6,z,10);
        C(bianco,.245,.245,.04,xx,4.42,z,14);
      }
    }
  }

  // Fioriere della terrazza con foglie a ventaglio.
  const lamina=new THREE.BufferGeometry();
  lamina.setAttribute('position',new THREE.Float32BufferAttribute([
    0,0,0,-.08,.32,.035,0,.73,.19,.08,.32,.035,0,.35,.085
  ],3));
  lamina.setIndex([0,1,4,1,2,4,2,3,4,3,0,4]);
  lamina.computeVertexNormals();
  function fioriera(x,z){
    B(avorio,1.25,.48,.54,x,4.64,z);
    B(bianco,1.31,.07,.6,x,4.88,z);
    B(noce,1.18,.025,.48,x,4.921,z);
    for(let i=0;i<17;i++){
      const a=i*2.39996;
      E(i%3?foglia:foglia2,lamina,x+.43*Math.sin(a),4.93,
        z+.14*Math.cos(a),a,.18+(i%5)*.14);
    }
  }
  for(const x of [-12,-6,0,6,12]){
    fioriera(x,7.36);
    fioriera(x,-11.32);
  }

  // Insegna a lettere blu, con spessore e bordo luminoso.
  function scritta(testo,w,h,y,font){
    const map=tex(2048,256,c=>{
      c.clearRect(0,0,2048,256);
      c.fillStyle='#ffffff';
      c.font=font;
      c.textBaseline='middle';
      c.textAlign='center';
      const mis=c.measureText(testo);
      const altezza=mis.actualBoundingBoxAscent+mis.actualBoundingBoxDescent;
      c.translate(1024,128);
      c.scale(1980/mis.width,224/(altezza||180));
      c.fillText(testo,0,(mis.actualBoundingBoxAscent-mis.actualBoundingBoxDescent)/2);
    });
    const lato=std(0x102e4c,.42,.35,{map,alphaTest:.42});
    const fronte=K.lit(std(0x1767ad,.32,.18,{
      map,alphaTest:.42,emissive:0x287eff,emissiveMap:map
    }),.32,2.3);
    const g=pl(w,h);
    for(let i=0;i<6;i++)E(lato,g,0,y,8.332+i*.009);
    E(fronte,g,0,y,8.39);
  }
  scritta('R I V I E R A',6.15,.55,4.126,'500 210px Georgia, serif');
  scritta('FORTE DEI MARMI',3.24,.176,3.731,'600 190px Arial, sans-serif');

  // Accoglienza, cordoni e vasi sulla pedana.
  T(banco,2.04,.99,.67,0,.895,13,2.2,2.2);
  B(teak,2.17,.085,.78,0,1.4275,13);
  B(oro,2.05,.036,.036,0,1.315,13.35);
  B(blu,1.11,.36,.038,0,1.008,13.35);
  const logo=tex(512,128,c=>{
    c.clearRect(0,0,512,128);
    c.fillStyle='#fff7dd';
    c.font='52px Georgia, serif';
    c.textAlign='center';c.textBaseline='middle';
    c.fillText('R I V I E R A',256,64);
  });
  E(std(0xffffff,.65,0,{map:logo,alphaTest:.35}),pl(.99,.25),0,1.008,13.373);
  ar(L.leggio,1.5,.4,12.85,-.25);
  for(const s of [-1,1]){
    vaso(s*2.4,.4,12.8);
    vaso(s*12.7,.4,9);
    const x=s*3.35;
    for(const z of [10.35,12.05,13.75]){
      C(oro,.145,.18,.05,x,.425,z,16);
      C(oro,.027,.036,.92,x,.91,z,10);
      C(oro,.069,.069,.105,x,1.38,z,12);
    }
    for(const z of [10.35,12.05]){
      const curva=new THREE.CatmullRomCurve3([
        new THREE.Vector3(x,1.35,z),
        new THREE.Vector3(x,1.13,z+.85),
        new THREE.Vector3(x,1.35,z+1.7)
      ]);
      E(blu,new THREE.TubeGeometry(curva,12,.028,6,false),0,0,0);
    }
  }
}
