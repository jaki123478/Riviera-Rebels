// Le due fontane monumentali (sculture di Astra): grande con cavalli marini e coppe dorate, cavalli con i quattro cavalli rampanti. L'acqua è in giochidacqua.js.
import * as T from 'three';
import {rb,bx,cy,std} from './cantiere.js';

const TAU=Math.PI*2;
const V=T.Vector3;
const sin=Math.sin,cos=Math.cos;

export function materiali(){
  function superficie(color,roughness,metalness){
    const m=std(color,roughness,metalness);
    m.color.set(color);
    m.roughness=roughness;
    m.metalness=metalness;
    return m;
  }
  const travertino=superficie(0xbda991,.39,.04);
  const marmo=superficie(0xe0ceb6,.32,.035);
  const bronzo=superficie(0x655138,.43,.78);
  const oro=superficie(0xd5a44c,.29,.88);
  const scuro=superficie(0x292d28,.48,.68);

  // Patina irregolare nelle zone ossidate del bronzo.
  bronzo.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 vFusione;\n'+s.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\nvFusione=(modelMatrix*vec4(position,1.0)).xyz;'
    );
    s.fragmentShader='varying vec3 vFusione;\n'+s.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
      vec3 pF=vFusione;
      float ossido=sin(pF.x*7.1+pF.y*3.6)*sin(pF.z*8.3-pF.y*5.2)
        +0.48*sin(dot(pF,vec3(19.2,15.7,23.1)))
        +0.19*sin(dot(pF,vec3(57.3,-43.1,37.8)));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.039,.108,.086),
        .66*smoothstep(.22,1.25,ossido));`
    );
  };
  bronzo.customProgramCacheKey=()=> 'fontane-bronzo-1';
  return {travertino,marmo,bronzo,oro,scuro};
}

// Sezioni ellittiche trasportate lungo la curva senza torsioni improvvise.
// Il primo semiasse segue la larghezza, il secondo lo spessore.
function tubo(points,radii,seg=9,passi=2){
  const curva=new T.CatmullRomCurve3(points.map(p=>new V(...p)),false,'centripetal');
  const n=(points.length-1)*passi;
  const pos=[],ind=[],uv=[];
  let asse=new V(1,0,0);
  for(let i=0;i<=n;i++){
    const t=i/n,c=curva.getPoint(t),d=curva.getTangent(t).normalize();
    asse.addScaledVector(d,-asse.dot(d));
    if(asse.lengthSq()<1e-6){
      asse.set(0,0,1);
      asse.addScaledVector(d,-asse.dot(d));
      if(asse.lengthSq()<1e-6) asse.set(0,1,0);
    }
    asse.normalize();
    const b=new V().crossVectors(d,asse).normalize();
    const u=t*(radii.length-1),k=Math.min(Math.floor(u),radii.length-2);
    const f=u-k;
    const r0=radii[k],r1=radii[k+1];
    const a0=typeof r0==='number'?[r0,r0]:r0;
    const a1=typeof r1==='number'?[r1,r1]:r1;
    const rx=T.MathUtils.lerp(a0[0],a1[0],f);
    const ry=T.MathUtils.lerp(a0[1],a1[1],f);
    for(let j=0;j<seg;j++){
      const a=TAU*j/seg;
      const p=c.clone().addScaledVector(asse,rx*cos(a)).addScaledVector(b,ry*sin(a));
      pos.push(p.x,p.y,p.z);
      uv.push(j/seg,t);
      if(i){
        const q=(i-1)*seg+j,h=(i-1)*seg+(j+1)%seg;
        ind.push(q,h,h+seg,q,h+seg,q+seg);
      }
    }
  }
  for(let j=1;j<seg-1;j++){
    ind.push(0,j+1,j,n*seg,n*seg+j,n*seg+j+1);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(ind);
  g.computeVertexNormals();
  return g;
}

function bottega(P,M){
  const {travertino:t,marmo:m,bronzo:b,oro:o,scuro:s}=M;
  const getti=[],specchi=[],veli=[];

  function lat(mat,profilo,seg=48){
    const g=new T.LatheGeometry(profilo.map(([r,y])=>new T.Vector2(r,y)),seg);
    P(mat,g,0,0,0,0,0,0);
  }

  // Coordinate locali radiali: +Z verso il bordo della vasca.
  function settore(a,r=0,h=0){
    const sn=sin(a),cs=cos(a);
    function pezzo(mat,g,x=0,y=0,z=0,rx=0,rz=0){
      if(rx)g.rotateX(rx);
      if(rz)g.rotateZ(rz);
      P(mat,g,x*cs+(r+z)*sn,h+y,(r+z)*cs-x*sn,a,0,0);
    }
    function ovo(mat,x,y,z,w,v,d,rx=0,rz=0,n=8){
      pezzo(mat,new T.SphereGeometry(1,n,Math.max(4,Math.floor(n*.65)))
        .scale(w,v,d),x,y,z,rx,rz);
    }
    function curva(mat,p,rad,n=8,k=2){
      pezzo(mat,tubo(p,rad,n,k));
    }
    function getto(x,y,z,vx,vy,vz){
      getti.push([x*cs+(r+z)*sn,h+y,(r+z)*cs-x*sn,
        vx*cs+vz*sn,vy,vz*cs-vx*sn]);
    }
    return {pezzo,ovo,curva,getto};
  }

  function vasca(R,I,H,Y,grande){
    lat(t,[
      [0,.025],[R-.13,.025],[R,.065],[R,.135],[R-.04,.17],
      [R-.15,.19],[R-.17,.235],[R-.15,.28],
      [R-.12,H-.23],[R-.09,H-.19],[R-.035,H-.16],
      [R-.015,H-.11],[R-.035,H-.065],[R-.085,H-.035],
      [I+.08,H-.035],[I+.025,H-.085],[I,H-.155],
      [I,.22],[I-.09,.145],[0,.145]
    ],80);
    lat(m,[
      [I+.01,H-.12],[I-.015,H-.087],[I,H-.04],
      [I+.045,H],[R-.075,H],[R-.015,H-.04],
      [R-.01,H-.085],[R-.045,H-.12],[I+.01,H-.12]
    ].reverse(),80);
    lat(m,[
      [R-.16,.19],[R-.095,.195],[R-.075,.225],
      [R-.085,.255],[R-.16,.27]
    ],80);

    const N=grande?12:8;
    for(let i=0;i<N;i++){
      const {pezzo,ovo}=settore(i*TAU/N,R-.235);
      const larg=grande?.57:.48;
      pezzo(t,new T.BoxGeometry(larg,H-.15,.51),0,H*.5,0);
      pezzo(m,new T.BoxGeometry(larg+.11,.09,.59),0,.155,0);
      pezzo(m,new T.BoxGeometry(larg+.09,.085,.58),0,H-.035,0);
      if(grande){
        pezzo(b,new T.BoxGeometry(.4,.055,.38),0,H+.035,0);
        ovo(b,0,H+.105,0,.19,.075,.18);
        ovo(b,0,H+.24,0,.135,.145,.135);
        ovo(o,0,H+.365,0,.047,.048,.047,0,0,6);
      }
    }
    if(grande){
      for(let i=0;i<60;i++){
        const {pezzo}=settore(TAU*(i+.5)/60,R-.144);
        pezzo(m,new T.BoxGeometry(.047,.326,.047),0,.445,0);
        pezzo(t,new T.BoxGeometry(.51,.265,.042),0,.445,-.004);
      }
    }
    specchi.push([grande?1.32:.78,I,Y]);
  }

  // Fusto rastremato con nervature verticali e collari dorati.
  function fusto(y0,y1,r,n=12){
    const h=y1-y0;
    lat(b,[
      [0,y0],[r*1.52,y0],[r*1.57,y0+h*.065],
      [r*1.45,y0+h*.12],[r*1.18,y0+h*.18],
      [r*.94,y0+h*.34],[r*.83,y0+h*.62],
      [r*.95,y0+h*.78],[r*1.28,y0+h*.88],
      [r*1.55,y0+h*.94],[r*1.55,y1],[0,y1]
    ],32);
    for(const f of [.12,.87]){
      const y=y0+h*f,R=r*(f<.5?1.45:1.29);
      lat(o,[[R*.89,y-.035],[R,y-.035],[R+.035,y],
        [R,y+.035],[R*.89,y+.035]],32);
    }
    for(let i=0;i<n;i++){
      const {curva}=settore(i*TAU/n,0,y0);
      curva(i%3===0?o:b,[
        [0,h*.15,r*1.27],[0,h*.35,r*.94],
        [0,h*.64,r*.84],[0,h*.85,r*1.17]
      ],[r*.075,r*.105,r*.085,r*.045],6,1);
    }
  }

  function foglie(y,r,h,n=12){
    for(let i=0;i<n;i++){
      const {curva}=settore(TAU*i/n,r,y);
      curva(i%2?b:o,[
        [0,0,0],[0,h*.3,h*.08],[0,h*.68,h*.23],
        [0,h*.91,h*.43],[0,h*.84,h*.58]
      ],[[.025,.018],[h*.16,h*.075],[h*.185,h*.085],
        [h*.105,h*.055],[.008,.008]],7,1);
    }
  }

  function coppa(R,Y,H,fondo,dorata=false){
    const q=R*.13;
    lat(dorata?o:b,[
      [0,Y-H],[R*.2,Y-H],[R*.27,Y-H*.89],
      [R*.34,Y-H*.73],[R*.56,Y-H*.62],
      [R*.75,Y-H*.48],[R*.91,Y-H*.27],
      [R*.98,Y-.095],[R,Y-.055],[R,Y-.03],
      [R-.055,Y],[R-.105,Y-.025],
      [R-.15,Y-.09],[R*.73,Y-H*.31],
      [R*.42,Y-H*.48],[0,Y-H*.49]
    ],56);
    lat(o,[
      [R-.11,Y-.114],[R-.025,Y-.105],[R+.012,Y-.073],
      [R+.012,Y-.035],[R-.018,Y-.008],[R-.07,Y+.002],
      [R-.105,Y-.022]
    ],56);
    lat(o,[
      [R*.24,Y-H*.95],[R*.33,Y-H*.85],
      [R*.34,Y-H*.79],[R*.305,Y-H*.745]
    ],40);
    const N=R>2.5?24:16;
    for(let i=0;i<N;i++){
      const {curva}=settore(i*TAU/N,0,Y);
      curva(dorata?b:o,[
        [0,-H*.88,R*.275],[0,-H*.695,R*.4],
        [0,-H*.57,R*.62],[0,-H*.365,R*.85],
        [0,-.093,R*.979]
      ],[[q*.09,.016],[q*.25,.032],[q*.29,.037],
        [q*.19,.027],[.012,.01]],6,1);
    }
    specchi.push([R*.18,R-.075,Y-.033]);
    veli.push([R,Y-.045,fondo]);
  }
  return {lat,settore,vasca,fusto,foglie,coppa,specchi,getti,veli};
}

export function grande(P,M){
  const {bronzo:b,oro:o,scuro:s}=M;
  const {lat,settore,vasca,fusto,foglie,coppa,specchi,getti,veli}=bottega(P,M);
  vasca(7.5,6.9,.85,.62,true);

  lat(b,[
    [0,.14],[1.55,.14],[1.64,.45],[1.64,.65],
    [1.53,.73],[1.46,.78],[1.43,1.03],[1.32,1.13],
    [1.15,1.22],[.92,1.36],[.81,1.63],[0,1.63]
  ],48);
  for(const [r,y] of [[1.63,.69],[1.46,.82],[1.4,1.08],[1.13,1.23]]){
    lat(o,[[r-.075,y-.055],[r,y-.045],[r+.035,y],
      [r,y+.045],[r-.075,y+.052]],40);
  }

  // Mascheroni leonini: criniera, arcate, guance e bocca aperta.
  for(let i=0;i<8;i++){
    const {ovo,curva,getto}=settore(TAU*i/8,1.34,.99);
    ovo(b,0,.11,.08,.42,.46,.31);
    ovo(o,0,.105,.27,.294,.31,.235);
    for(let k=0;k<9;k++){
      const a=TAU*k/9;
      const x=sin(a),y=cos(a);
      curva(k%3?b:o,[
        [x*.22,.105+y*.22,.235],
        [x*.34,.105+y*.33,.28],
        [x*.4,.055+y*.4,.16],
        [x*.36,.005+y*.39,.105]
      ],[.058,.106,.066,.01],6,1);
    }
    for(const d of [-1,1]){
      ovo(b,d*.23,.32,.175,.1,.132,.068,0,-d*.38,6);
      ovo(o,d*.129,.19,.456,.125,.043,.058,0,d*.22,6);
      ovo(s,d*.119,.14,.475,.041,.032,.029,0,0,6);
      ovo(o,d*.095,.008,.485,.127,.106,.105,0,0,7);
    }
    ovo(s,0,.062,.555,.102,.056,.055,0,0,7);
    ovo(b,0,-.117,.43,.163,.085,.12,0,0,7);
    ovo(s,0,-.069,.537,.094,.064,.043,0,0,7);
    getto(0,-.067,.566,0,3.55,4.35);
  }

  fusto(1.15,1.76,.63);
  foglie(1.18,.77,.57,16);
  coppa(3.4,2.2,.68,.62);

  fusto(2.06,3.53,.43);
  foglie(2.17,.54,.67,12);

  // Delfini dorati addossati al fusto con pinne e coda biforcuta.
  for(let i=0;i<4;i++){
    const {curva,ovo}=settore(TAU*(i+.5)/4,.53,2.23);
    curva(b,[
      [0,.01,.03],[0,.175,.19],[0,.44,.36],
      [0,.73,.41],[0,.95,.325],[0,1.04,.18],
      [0,.92,.075]
    ],[.047,[.11,.105],[.174,.158],[.204,.18],
      [.17,.158],[.126,.12],.049],9,2);
    ovo(o,0,.98,.207,.15,.143,.162,.26);
    ovo(o,0,.906,.066,.077,.061,.14,.35);
    for(const d of [-1,1]){
      ovo(s,d*.127,1.02,.16,.026,.025,.023,0,0,6);
      curva(o,[
        [d*.08,.69,.36],[d*.2,.57,.45],[d*.27,.42,.42]
      ],[.052,[.081,.039],.007],6,2);
      curva(o,[
        [0,.12,.15],[d*.115,.105,.225],[d*.235,.205,.28]
      ],[.045,[.088,.04],.006],6,2);
    }
    curva(o,[[0,.54,.48],[0,.65,.64],[0,.84,.59]],
      [.05,[.04,.085],.005],6,2);
  }

  coppa(2.1,4,.65,2.2);
  fusto(3.87,5.1,.265,10);
  foglie(4.08,.295,.58,10);
  coppa(1.1,5.5,.51,4);
  fusto(5.4,6.24,.155,8);
  foglie(5.64,.17,.4,8);

  lat(o,[
    [0,6.15],[.235,6.15],[.26,6.21],[.217,6.28],
    [.15,6.33],[.185,6.43],[.225,6.52],
    [.205,6.61],[.143,6.7],[.083,6.76],
    [.065,6.89],[0,7]
  ],32);
  lat(b,[[.13,6.3],[.185,6.31],[.188,6.345],[.14,6.36]],24);

  // Gli archi esterni terminano prima del bordo in travertino.
  for(let i=0;i<8;i++){
    const {ovo,getto}=settore(TAU*(i+.5)/8,3.32,2.16);
    ovo(o,0,0,0,.079,.063,.105,0,0,6);
    getto(0,.026,.073,0,3.3,2.85);
  }
  for(let i=0;i<4;i++){
    settore(TAU*i/4,.125,6.63).getto(0,0,0,0,2.2,.62);
  }
  return {specchi,getti,veli};
}

export function cavalli(P,M){
  const {bronzo:b,oro:o,scuro:s,travertino:t}=M;
  const {lat,settore,vasca,fusto,foglie,coppa,specchi,getti,veli}=bottega(P,M);
  vasca(6,5.45,.7,.5,false);

  lat(b,[
    [0,.14],[1.18,.14],[1.27,.55],[1.15,.82],
    [.91,1.02],[.68,1.12],[0,1.12]
  ],40);
  fusto(.73,2.04,.48,12);
  foglie(1.13,.5,.75,12);
  fusto(1.9,3.66,.35,12);
  foglie(2.52,.34,.86,12);
  coppa(1.68,4.2,.67,.5,true);

  // Rocce sfaccettate, con profilo diverso per ogni blocco.
  for(let i=0;i<24;i++){
    const a=i*2.39996323;
    const r=.68+(i%6)*.31;
    const h=.37+.13*sin(i*3.7)+.21*(1-r/2.5);
    const g=new T.DodecahedronGeometry(1,0);
    const p=g.attributes.position;
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
      const k=1+.14*sin(x*8+y*12+z*5+i*4);
      p.setXYZ(j,x*k*(.54+.12*cos(i)),y*k*h,z*k*.57);
    }
    g.computeVertexNormals();
    settore(a,r,.49).pezzo(i%5===0?t:s,g,0,0,0,.23*sin(i),.3*cos(i));
  }

  // Cavallo impennato. Le quote locali vanno dagli zoccoli alle orecchie.
  function cavallo(a,alternanza){
    const {curva,ovo,getto}=settore(a,2.08,.61);
    const d0=alternanza;

    // Groppa, ventre, garrese e petto.
    curva(b,[
      [0,.73,-.69],[0,.78,-.56],[0,.86,-.34],
      [0,.98,-.09],[0,1.12,.17],[0,1.31,.41],
      [0,1.44,.55],[0,1.5,.63]
    ],[
      [.105,.135],[.303,.324],[.377,.415],
      [.352,.407],[.32,.391],[.367,.424],
      [.29,.324],[.15,.18]
    ],13,3);

    // Collo arcuato, più stretto sotto la mandibola.
    curva(b,[
      [0,1.26,.33],[0,1.52,.39],[0,1.79,.425],
      [.025*d0,2.025,.49],[.054*d0,2.205,.61],
      [.075*d0,2.27,.765]
    ],[
      [.294,.355],[.279,.339],[.222,.313],
      [.177,.247],[.158,.205],[.146,.15]
    ],12,3);
    const X=.075*d0;

    // Fronte, canna nasale e muso.
    curva(b,[
      [X,2.245,.64],[X,2.27,.755],
      [X,2.217,.891],[X,2.115,1.005],
      [X,2.008,1.117],[X,1.946,1.195],
      [X,1.921,1.241]
    ],[
      [.125,.152],[.182,.19],[.165,.178],
      [.128,.145],[.102,.115],[.125,.103],[.071,.063]
    ],11,2);
    ovo(b,X,2.104,.832,.166,.188,.181,-.25,0,10);
    curva(b,[
      [X,2.11,.786],[X,2.017,.886],
      [X,1.918,1.062],[X,1.864,1.171]
    ],[[.12,.108],[.13,.116],[.087,.069],[.08,.046]],9,2);
    ovo(s,X,1.889,1.19,.105,.016,.071,.32,0,8);
    ovo(b,X,1.944,1.204,.125,.093,.092,.23,0,9);

    for(const d of [-1,1]){
      ovo(b,X+d*.115,2.133,.822,.073,.136,.128,-.24,0,8);
      ovo(s,X+d*.161,2.235,.882,.029,.03,.044,.32,0,7);
      ovo(o,X+d*.179,2.243,.897,.011,.012,.013,0,0,6);
      ovo(b,X+d*.144,2.273,.871,.041,.026,.076,.25,0,7);
      ovo(s,X+d*.083,1.976,1.256,.031,.023,.022,.4,d*.24,7);

      curva(b,[
        [X+d*.093,2.36,.693],[X+d*.119,2.433,.67],
        [X+d*.141,2.533,.676],[X+d*.154,2.602,.704]
      ],[[.045,.055],[.059,.064],[.037,.041],.005],8,2);
      curva(s,[
        [X+d*.114,2.422,.724],[X+d*.135,2.493,.72],
        [X+d*.15,2.564,.718]
      ],[[.022,.012],[.026,.012],.003],6,1);

      // Muscoli delle spalle e delle cosce.
      ovo(b,d*.221,1.27,.357,.167,.335,.245,-.34,d*.09,10);
      ovo(b,d*.208,.773,-.39,.212,.356,.294,.28,d*.07,10);

      // Posteriori: coscia, grassella, garretto e pastorale.
      const x=d*.257;
      const passo=d*d0*.105;
      curva(b,[
        [d*.19,.916,-.421],[x,.741,-.345],
        [x,.576,-.19+passo],[x,.475,-.283+passo],
        [x,.351,-.526+passo],[x,.286,-.54+passo],
        [x,.158,-.495+passo],[x,.093,-.438+passo]
      ],[
        [.162,.203],[.169,.197],[.121,.132],
        [.092,.101],[.073,.086],[.057,.059],
        [.049,.056],[.062,.062]
      ],9,2);
      ovo(b,x,.35,-.52+passo,.073,.077,.089,0,0,7);
      curva(s,[
        [x,.121,-.445+passo],[x,.067,-.418+passo],
        [x,.016,-.382+passo]
      ],[[.065,.077],[.084,.097],[.087,.11]],9,1);

      // Antérieurs repliés à deux hauteurs différentes.
      const haut=d*d0>0;
      const k=haut?1.24:1.045;
      const z=haut?1.027:.936;
      const xf=d*.253;
      curva(b,[
        [d*.205,1.43,.418],[xf,1.287,.532],
        [xf,1.13,.635],[xf,1.125,.782],
        [xf,k,z],[xf,k-.065,z+.065],
        [xf,k-.204,z+.042],[xf,k-.353,z-.015],
        [xf,k-.412,z+.003]
      ],[
        [.139,.164],[.135,.158],[.106,.12],
        [.082,.1],[.087,.092],[.072,.081],
        [.051,.056],[.047,.051],[.06,.062]
      ],9,2);
      ovo(b,xf,k,z,.084,.093,.099,0,0,7);
      curva(s,[
        [xf,k-.386,z-.005],[xf,k-.454,z+.015],
        [xf,k-.499,z+.074]
      ],[[.059,.065],[.076,.086],[.082,.098]],9,1);

      // Tendini in leggero rilievo.
      curva(b,[
        [xf+d*.049,k-.074,z+.047],
        [xf+d*.044,k-.228,z+.005],
        [xf+d*.038,k-.362,z-.036]
      ],[.018,.013,.008],5,1);
    }

    // Criniera a ciocche sovrapposte lungo la nuca.
    for(let i=0;i<10;i++){
      const u=i/9;
      const y=2.375-.938*u;
      const z=.662-.59*u+.076*sin(u*3.7);
      const x=X*(1-u);
      const d=i%3===0?-1:1;
      curva(i%4===0?b:s,[
        [x,y,z],[x+d*.041,y+.036,z-.092],
        [x+d*(.105+.035*u),y-.015,z-.183],
        [x+d*(.167+.046*u),y-.111,z-.231],
        [x+d*(.176+.054*u),y-.217,z-.187]
      ],[[.047,.038],[.068,.064],[.078,.071],
        [.056,.044],[.005,.005]],7,2);
    }
    for(let i=-1;i<=1;i++){
      curva(s,[
        [X+i*.037,2.389,.734],
        [X+i*.052,2.41,.84],
        [X+i*.065,2.344,.946],
        [X+i*.057,2.253,.983]
      ],[.032,.043,.031,.004],6,2);
    }

    // Coda sollevata con ciocche che ricadono sulle rocce.
    for(let i=-2;i<=2;i++){
      const x=i*.051;
      curva(i===0?b:s,[
        [x*.48,.942,-.598],
        [x,.924,-.803],
        [x+d0*.052,.793,-.969],
        [x*1.24+d0*.101,.582,-1.052],
        [x*1.5+d0*.161,.37,-1.023],
        [x*1.65+d0*.213,.207+.027*i,-.909],
        [x*1.83+d0*.235,.169+.021*i,-.764]
      ],[.044,.067,.077,.07,.057,.036,.005],7,2);
    }
    getto(X,1.887,1.259,0,1.25,2.18);
  }

  for(let i=0;i<4;i++){
    cavallo(TAU*i/4+Math.PI/4,i%2?1:-1);
  }

  // Bocche secondarie tra i cavalli e corona centrale.
  for(let i=0;i<8;i++){
    const a=TAU*i/8+Math.PI/8;
    const {ovo,getto}=settore(a,1.61,4.14);
    ovo(b,0,0,0,.062,.055,.085,0,0,7);
    getto(0,.037,.057,0,1.37,2.29);
  }
  lat(o,[
    [0,4.03],[.22,4.03],[.23,4.18],
    [.155,4.26],[.112,4.38],[.075,4.415],[0,4.415]
  ],28);
  for(let i=0;i<6;i++){
    settore(TAU*i/6,.081,4.407).getto(0,0,0,0,4.65,.72);
  }
  getti.push([0,4.415,0,0,5.52,0]);
  return {specchi,getti,veli};
}
