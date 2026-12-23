import * as T from 'three';
import {bx,cy,pl,tex,std,tiled} from './cantiere.js';
import {piano,qui} from './luogo.js';
import {lati,facciata,cornicione,fascia,zoccolo,angolo,balcone,griglia,falde,abbaino,comignolo,insegna} from './palazzi.js';

export function fuori(K,M,O,A){
  const E=K.e, PI=Math.PI, TAU=2*PI;
  const orn=(fn,x,y,z,r=0,...args)=>K.arreda(E,fn,O.M,x,y,z,r,...args);
  const box=(m,w,h,d,x,y,z,r=0)=>E(m,bx(w,h,d),x,y,z,r);
  const cil=(m,a,b,h,x,y,z,n=24)=>E(m,cy(a,b,h,n),x,y,z);
  const fine=M.minuta||M.pietra;
  const oro=M.ottone, ferro=M.ferro;
  const bianco=std(0xf4eee2,.82,0);
  const crema=std(0xe4d9c6,.82,0);
  const verde=std(0x244d27,.94,0);
  const foglia=std(0x45672e,.92,0);
  const terra=std(0x48372b,1,0);
  const acqua=std(0x569b9c,.18,.22,{transparent:true,opacity:.88});
  const getto=std(0xc5edeb,.2,.08,{transparent:true,opacity:.65});
  const rosso=std(0x981929,.88,0);
  const lamp=K.lit(std(0xffedc4,.34,.08,{emissive:0xffcc83}),.18,2.6);
  const fiori=[0xb32e47,0xe68c88,0xffeee0,0xc55877].map(c=>std(c,.9,0));
  const sfera=new T.SphereGeometry(1,10,7);
  const ovale=(m,x,y,z,a,b,c,r=0)=>{
    const g=sfera.clone();
    g.scale(a,b,c);
    E(m,g,x,y,z,r);
  };
  const tubo=(m,pts,r,n=12,s=5)=>{
    const curva=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
    E(m,new T.TubeGeometry(curva,n,r,s,false),0,0,0);
  };
  const anello=(m,x,y,z,r,t,n=32)=>{
    E(m,new T.TorusGeometry(r,t,6,n),x,y,z,0,PI/2);
  };

  // Pavimentazione calcarea con giunti sfalsati.
  function lastricato(base,righe,colonne){
    const map=tex(512,512,c=>{
      c.fillStyle=base;
      c.fillRect(0,0,512,512);
      const w=512/colonne,h=512/righe;
      let seed=127;
      const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
      for(let j=0;j<righe;j++)for(let i=-1;i<=colonne;i++){
        const x=(i+(j%2)*.5)*w,y=j*h;
        c.fillStyle=`rgba(92,73,55,${rnd()*.085})`;
        c.fillRect(x,y,w,h);
        c.strokeStyle='rgba(92,78,59,.32)';
        c.lineWidth=1.5;
        c.strokeRect(x,y,w,h);
      }
      for(let i=0;i<14000;i++){
        c.fillStyle=`rgba(88,78,66,${rnd()*.09})`;
        c.fillRect(rnd()*512,rnd()*512,1.4,1.4);
      }
    });
    map.wrapS=map.wrapT=T.RepeatWrapping;
    return std(0xffffff,.91,0,{map});
  }
  const lastre=lastricato('#e4dac7',6,4);
  const strada=lastricato('#a39b90',12,10);
  K.t(lastre,piano([[-44,44,14,44],[-44,-40,-44,14],
    [40,44,-44,14],[-40,40,-44,-40]],0,[4.8,4.8]));

  // Corpo principale e avancorpi laterali.
  const quota=[0,5.8,9.8,13.6,17.2,20.4];
  const centro=[-25,-20.4,-15.9,-11.4,-6.4,0,6.4,11.4,15.9,20.4,25];
  const speciali=[-11.4,-6.4,6.4,11.4];
  const distribuisci=(a,b,n)=>Array.from({length:n},(_,i)=>a+(i+.5)*(b-a)/n);
  const serr=(tipo='casa')=>({tipo,mont:2,trav:[.72]});

  function parete(frame,xs,fronte=false,pad=false){
    const [P,a,b]=frame;
    const piani=quota.slice(0,-1).map((y0,k)=>{
      const y1=quota[k+1];
      const vani=xs.map((x,i)=>{
        if(k===0){
          if(fronte&&!pad&&x===0)
            return {x,y:0,w:3.8,h:4.1,f:0,serr:null,mostra:.28,cima:'piatto'};
          const vuoto=fronte&&!pad&&speciali.includes(x);
          return {x,y:.5,w:vuoto?3.2:pad?2.75:fronte?2.85:2.45,
            h:4.6,f:1.2,serr:vuoto?null:serr('ferro'),
            ghiera:11,mostra:.19,chiave:1};
        }
        const alto=k===4;
        const arco=k===3&&fronte;
        const v={x,y:y0+(alto?.32:.12),w:pad?1.98:fronte?2.04:1.78,
          h:alto?2.32:k===1?3.02:k===2?2.91:2.77,
          f:arco?.84:0,serr:serr(),mostra:fronte?.18:.13};
        if(arco){v.ghiera=9;v.chiave=1;}
        else if(fronte)v.cima=k===1&&i%2===0?'timpano':'piatto';
        if(k===3&&fronte)v.balcone=pad?2.65:2.8;
        if(!fronte&&k===2)v.ringhiera=.55;
        return v;
      });
      return {y0,y1,m:k===0?M.conci:bianco,per:k===0?[2.6,2.6]:[3.4,3.4],vani};
    });
    facciata(P,M,a,b,piani);
    zoccolo(P,M,a,b,[1,1],.42);
    for(const y of [5.8,9.8,13.6,17.2])fascia(P,M,a,b,y);
    cornicione(P,M,a,b,20.4);
    for(const [x,s] of [[a,1],[b,-1]])angolo(P,M,x,s,.45,20.4);
    if(fronte){
      const w=b-a;
      for(const y of [5.8,9.8]){
        balcone(P,M,(a+b)/2,y,w-.65,1.12);
        P(fine,bx(w-.48,.12,1.29),(a+b)/2,y-.13,.56);
        for(const x of xs){
          for(const d of [-.78,.78]){
            P(fine,bx(.19,.42,.55),x+d,y-.37,.32);
            P(fine,bx(.25,.13,.71),x+d,y-.21,.38);
          }
        }
      }
      P(M.pietra,bx(w,.18,.38),(a+b)/2,16.98,.14);
      P(fine,bx(w,.09,.46),(a+b)/2,17.21,.19);
    }
  }

  const corpo=lati(E,-40,40,-40,14);
  const F=qui(E,0,0,14,0);
  parete([F,-28,28],centro,true);
  for(const frame of [corpo.L,corpo.R,corpo.D]){
    const [,a,b]=frame;
    parete(frame,distribuisci(a,b,Math.round((b-a)/5.5)));
  }
  for(const s of [-1,1]){
    const x=34*s;
    const P=qui(E,x,0,16.4,0);
    parete([P,-6,6],[-3.65,0,3.65],true,true);
    // Risvolti degli avancorpi.
    for(const d of [-1,1]){
      const Q=qui(E,x+6*d,0,15.2,d*PI/2);
      Q(M.conci,tiled(2.4,5.8,.24,[2.6,2.6]),0,2.9,-.12);
      Q(bianco,bx(2.4,14.6,.24),0,13.1,-.12);
      for(const y of [5.8,9.8,13.6,17.2])fascia(Q,M,-1.2,1.2,y);
      cornicione(Q,M,-1.2,1.2,20.4);
    }
  }

  // Lesene corinzie e festoni in stucco.
  function festone(x,y,z,w){
    const pts=[];
    for(let i=0;i<=8;i++){
      const u=i/8;
      pts.push([x+(u-.5)*w,y-.33*Math.sin(PI*u),z]);
    }
    tubo(fine,pts,.067,10,5);
    for(let i=0;i<=6;i++){
      const u=i/6;
      ovale(fine,x+(u-.5)*w,y-.33*Math.sin(PI*u),z,.105,.115,.072);
    }
  }
  function decora(xs,z){
    for(let i=1;i<xs.length;i++){
      const x=(xs[i-1]+xs[i])/2;
      orn(O.lesena,x,5.87,z+.025,0,7.53,.54,'corinzio');
      orn(O.lesena,x,13.68,z+.02,0,3.32,.42,'ionico');
      festone(x,16.48,z+.24,1.34);
    }
    for(const x of xs){
      box(fine,2.52,.11,.27,x,19.99,z+.14);
      box(fine,2.32,.1,.24,x,17.43,z+.12);
      festone(x,13.34,z+.23,1.77);
    }
  }
  decora(centro,14);
  for(const s of [-1,1])decora([34*s-3.65,34*s,34*s+3.65],16.4);

  // Mansarda in ardesia e copertura piana in zinco.
  E(M.ardesia,falde(-40,40,-40,14,21.6,4.4,1.8,1.4),0,0,0);
  box(M.zinco,76.45,.16,50.45,0,26.01,-13);
  box(M.zinco,76.6,.12,.19,0,26.1,12.21);
  const tettoF=qui(E,0,0,14,0);
  for(const x of [-25,-20,-15,-10,10,15,20,25])
    abbaino(tettoF,M,x,21.68,-.52,1);
  for(const frame of [corpo.L,corpo.R,corpo.D]){
    const [P,a,b]=frame;
    for(const x of distribuisci(a+2,b-2,Math.round((b-a)/7)))
      abbaino(P,M,x,21.68,-.55,1);
  }
  for(const x of [-28,-12,12,28])
    for(const z of [-30,-5])comignolo(E,M,x,25.9,z,1.85);

  // Cupole nervate, oculi ovali e pinnacoli dorati.
  function cupola(x,z){
    box(M.zinco,12.12,.2,12.15,x,21.62,z);
    cil(bianco,5.38,5.58,1.13,x,22.17,z,40);
    for(const [y,r,h] of [[21.75,5.73,.19],[22.48,5.51,.13],[22.76,5.61,.22]])
      cil(M.pietra,r,r,h,x,y,z,40);
    const profilo=[[5.4,22.84],[5.36,23.5],[5.25,24.3],[5.02,25.3],
      [4.67,26.25],[4.15,27.15],[3.48,28],[2.65,28.7],
      [1.73,29.22],[.88,29.52],[.56,29.73],[.45,30]];
    const g=new T.LatheGeometry(profilo.map(([r,y])=>new T.Vector2(r,y)),40);
    E(M.ardesia,g,x,0,z);
    for(let i=0;i<12;i++){
      const a=i*TAU/12,dx=Math.sin(a),dz=Math.cos(a);
      tubo(M.zinco,profilo.map(([r,y])=>[x+(r+.035)*dx,y,z+(r+.035)*dz]),.055,15,5);
      if(i%2===0){
        const P=qui(E,x+5.25*dx,23.67,z+5.25*dz,a);
        const cadre=new T.TorusGeometry(.56,.105,6,20);
        cadre.scale(1,1.23,1);
        P(fine,cadre,0,0,.14,0,-.18);
        const vitre=new T.CircleGeometry(.51,20);
        vitre.scale(1,1.23,1);
        P(M.vetro,vitre,0,0,.115,0,-.18);
        P(M.infisso,bx(.055,1.15,.06),0,0,.16,0,-.18);
        P(M.infisso,bx(.93,.05,.06),0,0,.17);
        P(fine,bx(1.37,.14,.42),0,-.69,.13);
        P(fine,cy(.15,.23,.29,8),0,.74,.1);
      }
    }
    for(const [y,r,h] of [[29.75,.71,.18],[30.02,.52,.34],[30.26,.62,.14]])
      cil(M.zinco,r,r,h,x,y,z,20);
    cil(oro,.12,.38,.72,x,30.68,z,16);
    ovale(oro,x,31.12,z,.245,.31,.245);
    cil(oro,.012,.09,1.53,x,32.01,z,12);
    for(let i=0;i<12;i++){
      const a=(i+.5)*TAU/12;
      const xx=x+5.46*Math.sin(a),zz=z+5.46*Math.cos(a);
      ovale(fine,xx,22.83,zz,.21,.33,.21);
    }
  }
  for(const s of [-1,1])cupola(34*s,10.4);

  // Cartigli e insegne luminose.
  box(crema,16.6,1.15,.32,0,9.07,14.38);
  for(const y of [8.52,9.62])box(fine,16.94,.11,.43,0,y,14.43);
  for(const x of [-8.23,8.23])box(fine,.2,1.19,.44,x,9.07,14.44);
  insegna(K,'esterno',['HOTEL DE LA CROISETTE'],15.52,.78,0,9.06,14.65,0,
    {giorno:.4,notte:2});
  box(bianco,17.6,2.35,.61,0,22.72,14.16);
  for(const y of [21.54,23.86])box(M.pietra,18,.21,.82,0,y,14.22);
  for(const x of [-8.56,8.56]){
    box(M.pietra,.5,2.54,.8,x,22.75,14.25);
    orn(O.urna,x,24,14.24);
  }
  insegna(K,'esterno',['HOTEL DE LA CROISETTE'],16.3,1.32,0,22.69,14.5,0,
    {giorno:.48,notte:2.35});
  const arco=[];
  for(let i=0;i<=20;i++){
    const a=PI*i/20;
    arco.push([3.15*Math.cos(a),23.94+2.18*Math.sin(a),14.36]);
  }
  tubo(M.pietra,arco,.23,24,8);
  const lunetta=new T.CircleGeometry(1,32,0,PI);
  lunetta.scale(3.1,2.14,1);
  E(bianco,lunetta,0,23.93,14.26);
  orn(O.stemma,0,24.08,14.48);
  for(const s of [-1,1]){
    orn(O.balaustra,s*18.4,21.59,14.12,0,18.3);
    orn(O.urna,s*27.3,21.65,14.12);
  }

  // Ingresso, pensilina vetrata e tappeto.
  orn(O.pensilina,0,4.7,14,0,11,5);
  for(const s of [-1,1]){
    const x=5.18*s;
    cil(ferro,.074,.105,4.49,x,2.25,18.66,12);
    for(const y of [.23,4.35])cil(oro,.16,.17,.22,x,y,18.66,12);
    tubo(ferro,[[x,3.38,18.66],[x,4.03,18.44],[x,4.48,17.81],
      [x,4.64,16.96]],.066,10);
    orn(O.lanterna,s*2.52,2.66,14.46);
    orn(O.vaso_fiori,s*4.11,.02,17.48);
    orn(O.lanterna,s*5.18,3.26,18.78);
  }
  for(const [i,x] of [-4.6,-1.65,1.65,4.6].entries())
    orn(O.bandiera,x,4.86,18.65,0,[0,1,2,0][i]);
  box(rosso,3.65,.026,11,0,.035,19.5);
  for(const x of [-1.72,1.72])box(oro,.043,.012,10.96,x,.052,19.5);

  // Allée ellittica fra i due cancelli.
  function fasciaCurva(m,r0,r1,y){
    const pos=[],uv=[],idx=[];
    const N=72;
    for(let i=0;i<=N;i++){
      const a=PI*i/N;
      for(const r of [r0,r1]){
        const x=(30+r)*Math.cos(a),z=44-(22+r)*Math.sin(a);
        pos.push(x,y,z);
        uv.push(x/4,z/4);
      }
      if(i<N){
        const j=2*i;
        idx.push(j,j+1,j+2,j+1,j+3,j+2);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(idx);
    g.computeVertexNormals();
    K.t(m,g);
  }
  fasciaCurva(strada,-3.15,3.15,.008);
  for(const r of [-3.32,3.15])fasciaCurva(crema,r,r+.17,.012);
  K.t(lastre,piano([[-4,4,25.3,44]],.004,[3.2,3.2]));

  // Fontane in pietra con vasca, coppa e zampilli.
  function fontana(x,z){
    cil(crema,2.69,2.82,.17,x,.105,z,40);
    cil(M.pietra,2.59,2.63,.32,x,.325,z,40);
    cil(acqua,2.43,2.43,.04,x,.505,z,40);
    anello(M.marmo,x,.52,z,2.55,.14,40);
    cil(M.marmo,.31,.56,.67,x,.84,z);
    cil(M.pietra,.46,.39,.17,x,1.22,z);
    cil(M.marmo,1.04,.35,.37,x,1.47,z,32);
    anello(M.marmo,x,1.66,z,1.01,.073);
    cil(acqua,.97,.97,.025,x,1.665,z,32);
    cil(oro,.075,.15,.31,x,1.8,z,12);
    for(let i=0;i<8;i++){
      const a=i*TAU/8,dx=Math.sin(a),dz=Math.cos(a);
      const pts=[];
      for(let j=0;j<=8;j++){
        const t=j/8,r=.09+1.66*t;
        pts.push([x+r*dx,1.91+2.72*t-4.1*t*t,z+r*dz]);
      }
      tubo(getto,pts,.027,10,5);
      anello(getto,x+1.75*dx,.534,z+1.75*dz,.17,.014,12);
    }
    cil(getto,.035,.075,.78,x,2.32,z,8);
    ovale(getto,x,2.73,z,.087,.13,.087);
  }
  for(const s of [-1,1])fontana(19*s,30);

  // Parterre di bosso e aiuole fiorite.
  function aiuola(x,z,w,d){
    box(crema,w+.24,.15,d+.24,x,.084,z);
    box(terra,w,.13,d,x,.19,z);
    for(const s of [-1,1]){
      box(verde,w,.52,.43,x,.39,z+s*(d-.43)/2);
      box(verde,.43,.52,d-.52,x+s*(w-.43)/2,.39,z);
    }
    const n=Math.max(2,Math.floor(w/.56));
    const k=Math.max(1,Math.floor((d-1)/.54));
    for(let i=0;i<n;i++)for(let j=0;j<k;j++){
      const xx=x+(i+.5-n/2)*(w-.9)/n;
      const zz=z+(j+.5-k/2)*(d-.94)/k;
      const h=.55+.085*Math.sin(7*i+11*j);
      ovale(foglia,xx,h-.13,zz,.31,.23,.3);
      ovale(fiori[(i*7+j*3)%4],xx,h+.045,zz,.22,.145,.2);
    }
  }
  for(const s of [-1,1]){
    aiuola(12.5*s,37.85,13.5,3.05);
    aiuola(36.8*s,26.7,4.3,8.5);
    aiuola(9.3*s,30.55,5.6,2.1);
    for(const z of [34.3,40.8]){
      cil(crema,.76,.9,.42,22*s,.23,z,16);
      cil(verde,.68,.77,.71,22*s,.73,z,16);
      ovale(verde,22*s,1.14,z,.72,.58,.72);
    }
  }

  // Recinzione con varchi carrabili e passaggio pedonale.
  for(const [a,b] of [[-44,-34],[-26,-4],[4,26],[34,44]]){
    const n=Math.ceil((b-a)/5.6);
    for(let i=0;i<n;i++){
      const w=(b-a)/n;
      orn(O.balaustra,a+(i+.5)*w,.015,43.5,0,w);
    }
    for(const x of [a,b]){
      const gate=Math.abs(x)===26||Math.abs(x)===34;
      const h=gate?1.7:1.21;
      box(M.pietra,.67,h,.73,x,h/2,43.5);
      box(crema,.83,.15,.85,x,h+.065,43.5);
      if(gate)orn(O.urna,x,h+.15,43.5);
    }
  }
  for(const s of [-1,1]){
    for(const [x,z] of [[5.3,41.9],[25,40.9],[35.3,32.4]])
      orn(O.lampione,s*x,.016,z);
  }

  // Faretti incassati ai piedi della facciata.
  for(const x of [-38.4,-34,-29.4,-24,-18.2,-13.6,-4.05,4.05,13.6,18.2,24,29.4,34,38.4]){
    const z=Math.abs(x)>28?17.05:14.66;
    cil(ferro,.17,.19,.075,x,.058,z,12);
    cil(lamp,.132,.132,.018,x,.105,z,12);
  }
}
