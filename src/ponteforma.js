import * as T from 'three';

export function ponte(camp,{largo=7.75,fondo,passo=8}={}){
  const n=camp.length, fine=n-1, pile=[], luci=[];
  passo=Math.max(1,Math.round(passo));
  const V=T.Vector3;
  const cemento=mesh(), acciaio=mesh(), giunti=mesh();

  // Facce indipendenti per spigoli netti e UV in scala metrica.
  function mesh(){
    const pos=[],nor=[],uv=[],col=[],idx=[];
    function faccia(a,b,c,d,k=1){
      const u=b.clone().sub(a),v=c.clone().sub(a);
      const m=new V().crossVectors(u,v);
      if(m.lengthSq()<1e-14)return;
      m.normalize();
      u.normalize();
      const w=new V().crossVectors(m,u),i=pos.length/3;
      for(const p of d?[a,b,c,d]:[a,b,c]){
        const q=p.clone().sub(a);
        pos.push(p.x,p.y,p.z);
        nor.push(m.x,m.y,m.z);
        uv.push(q.dot(u)*.25,q.dot(w)*.25);
        col.push(k,k,k);
      }
      idx.push(i,i+1,i+2);
      if(d)idx.push(i,i+2,i+3);
    }
    function geometria(){
      const g=new T.BufferGeometry();
      for(const [name,data,size] of [
        ['position',pos,3],['normal',nor,3],
        ['uv',uv,2],['color',col,3]
      ])g.setAttribute(name,new T.Float32BufferAttribute(data,size));
      g.setIndex(idx);
      if(pos.length){g.computeBoundingBox();g.computeBoundingSphere();}
      return g;
    }
    return {f:faccia,g:geometria};
  }
  function risultato(){
    return {cemento:cemento.g(),acciaio:acciaio.g(),
      giunti:giunti.g(),pile,luci};
  }
  if(n<2)return risultato();

  // Riferimento locale: trasversale, quota, avanzamento.
  function punto(s,r=0,h=0,t=0){
    const c=Math.cos(s.a),b=Math.sin(s.a);
    return new V(s.x+c*r+b*t,s.y+h,s.z+b*r-c*t);
  }
  function mezzo(a,b){
    const da=b.a-a.a;
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,z:(a.z+b.z)/2,
      a:a.a+.5*Math.atan2(Math.sin(da),Math.cos(da))};
  }
  const sostegni=[];
  for(let i=passo;i<fine;i+=passo)sostegni.push(i);
  const nodi=new Set(sostegni);
  // Campionamento comune a soletta, travi e correnti.
  const chiavi=[0];
  for(let i=1;i<fine;i++)
    if(i%2===0||nodi.has(i))chiavi.push(i);
  chiavi.push(fine);

  function macchia(i){
    const d=Math.min(i%passo,passo-i%passo);
    return (nodi.has(i)?.78:d<=1?.91:1)*
      (.985+.015*Math.cos(i*2.39));
  }
  function fondoTrave(i){
    const j=Math.round(i/passo)*passo;
    const d=nodi.has(j)?Math.abs(i-j):100;
    return -1.60-.38*Math.max(0,1-d/3);
  }

  // Profili antiorari nel piano trasversale.
  function sweep(m,profilo,tinta,chiuso=true){
    let prev;
    for(const i of chiavi){
      const p=profilo(i).map(([r,h])=>punto(camp[i],r,h));
      if(prev){
        const l=p.length;
        for(let j=0;j<(chiuso?l:l-1);j++){
          const k=(j+1)%l;
          m.f(prev[j],p[j],p[k],prev[k],tinta(j,i));
        }
      }
      prev=p;
    }
  }

  // Parapetti integrati nella sezione, smusso e gocciolatoio.
  const L=largo,K=L-.42;
  const sezione=[
    [-L,-.03],[-L,-.22],[-L+.08,-.35],
    [-L+.13,-.39],[-L+.18,-.35],
    [L-.18,-.35],[L-.13,-.39],[L-.08,-.35],
    [L,-.22],[L,-.03],[L,.36],[K,.36],
    [K,-.03],[-K,-.03],[-K,.36],[-L,.36]
  ];
  sweep(cemento,()=>sezione,(j,i)=>{
    if(j>=9&&j!==12)return 1.075;
    if(j===12)return .96;
    return (j===4?.76:j===2||j===5?.63:.94)*macchia(i);
  });

  // Chiusura delle testate anche per sezioni concave.
  function testa(m,s,profilo,t,verso,k){
    const pol=profilo.map(([x,y])=>new T.Vector2(x,y));
    const tris=T.ShapeUtils.triangulateShape(pol,[]);
    const p=profilo.map(([x,y])=>punto(s,x,y,t));
    for(const [a,b,c] of tris){
      const cross=(profilo[b][0]-profilo[a][0])*
        (profilo[c][1]-profilo[a][1])-
        (profilo[b][1]-profilo[a][1])*
        (profilo[c][0]-profilo[a][0]);
      const inv=cross*verso>0;
      m.f(p[a],p[inv?c:b],p[inv?b:c],null,k);
    }
  }
  testa(cemento,camp[0],sezione,0,-1,.88);
  testa(cemento,camp[fine],sezione,0,1,.88);

  // Prismi locali con eventuale rastremazione verticale.
  function prisma(m,s,base,cima,h0,h1,k,chiudi=3){
    const a=base.map(([r,t])=>punto(s,r,h0,t));
    const b=cima.map(([r,t])=>punto(s,r,h1,t));
    const l=a.length;
    for(let i=0;i<l;i++){
      const j=(i+1)%l;
      m.f(a[i],a[j],b[j],b[i],k*(i%3===1?.94:1));
    }
    for(let j=1;j<l-1;j++){
      if(chiudi&1)m.f(a[0],a[j+1],a[j],null,k*.79);
      if(chiudi&2)m.f(b[0],b[j],b[j+1],null,k*1.04);
    }
  }
  function rett(r,t,w,d){
    return [[r-w/2,t-d/2],[r+w/2,t-d/2],
      [r+w/2,t+d/2],[r-w/2,t+d/2]];
  }
  function box(m,s,r,t,w,d,h0,h1,k,chiudi=3){
    const p=rett(r,t,w,d);
    prisma(m,s,p,p,h0,h1,k,chiudi);
  }

  // Spalle e muri di risvolto.
  for(const [i,dir] of [[0,-1],[fine,1]]){
    const s=camp[i];
    box(cemento,s,0,dir*.6,2*L,1.2,-6.03,-.35,.86,2);
    for(const lato of [-1,1]){
      const r=lato*(L-.23);
      box(cemento,s,r,dir*2.65,.46,2.9,-6.03,-.10,.91,2);
    }
  }

  // Anime e ali sottili delle travi a doppio T.
  const G=Math.min(4.2,L-1);
  for(const lato of [-1,1]){
    const r=lato*G;
    const profilo=i=>{
      const b=fondoTrave(i);
      return [[r-.25,b],[r+.25,b],[r+.25,b+.05],
        [r+.035,b+.05],[r+.035,-.40],[r+.25,-.40],
        [r+.25,-.35],[r-.25,-.35],[r-.25,-.40],
        [r-.035,-.40],[r-.035,b+.05],[r-.25,b+.05]];
    };
    sweep(acciaio,profilo,(j,i)=>
      (j===0?.73:j===3||j===9?.91:j===6?.79:1)*macchia(i));
    testa(acciaio,camp[0],profilo(0),0,-1,.78);
    testa(acciaio,camp[fine],profilo(fine),0,1,.78);

    // Nervature verticali sul lato esterno dell'anima.
    for(let i=0;i<n;i++){
      const s=camp[i],b=fondoTrave(i)+.05;
      const a=r+lato*.035,c=r+lato*.23;
      const p=punto(s,a,b),q=punto(s,c,b);
      const u=punto(s,c,-.4),v=punto(s,a,-.4);
      if(lato>0)acciaio.f(p,q,u,v,.86);
      else acciaio.f(q,p,v,u,.86);
    }
  }

  // Controventi diagonali a croce.
  for(let i=0;i<n;i+=4){
    const s=camp[i],b=fondoTrave(i)+.12;
    for(const lato of [-1,1]){
      const a=-lato*(G-.035),c=-a;
      const p=punto(s,a,b),q=punto(s,c,-.55);
      const u=punto(s,c,-.43),v=punto(s,a,b+.12);
      if(lato>0)acciaio.f(p,q,u,v,.81);
      else acciaio.f(q,p,v,u,.81);
    }
  }

  // Correnti a sezione triangolare e montanti piegati a L.
  for(const lato of [-1,1]){
    const r=lato*(L-.18);
    for(const h of [.72,1.05]){
      sweep(acciaio,()=>[[r-.045,h-.065],
        [r+.045,h-.065],[r,h]],j=>j===0?.71:1.04);
    }
    function montante(s){
      const a=punto(s,r-.035,.36,-.035);
      const b=punto(s,r+.035,.36,-.035);
      const c=punto(s,r+.035,.36,.035);
      const A=punto(s,r-.035,1.025,-.035);
      const B=punto(s,r+.035,1.025,-.035);
      const C=punto(s,r+.035,1.025,.035);
      acciaio.f(a,b,B,A,.96);
      acciaio.f(b,c,C,B,.83);
    }
    for(let i=0;i<n;i++){
      montante(camp[i]);
      if(i<fine)montante(mezzo(camp[i],camp[i+1]));
    }
  }

  // Pile ottagonali con scanalatura sul prospetto.
  const colonna=[
    [-.82,-.75],[-.12,-.75],[-.12,-.685],
    [.12,-.685],[.12,-.75],[.82,-.75],
    [1.10,-.47],[1.10,.47],[.82,.75],
    [-.82,.75],[-1.10,.47],[-1.10,-.47]
  ];
  for(const i of sostegni){
    const s=camp[i],b=fondoTrave(i);
    const terreno=typeof fondo==='function'?fondo(s.x,s.z):s.y-12;
    const y0=Number.isFinite(terreno)?terreno:s.y-12;
    const h0=Math.min(y0-s.y,b-1.65),h1=b-.18;
    pile.push({x:s.x,z:s.z,y0:s.y+h0,y1:s.y+h1,a:s.a});

    box(cemento,s,0,0,4,3,h0-.75,h0+.45,.76,2);
    prisma(cemento,s,colonna,colonna,h0,h1-1.28,.91,0);
    prisma(cemento,s,rett(0,0,2.2,1.5),
      rett(0,0,9,1.85),h1-1.28,h1-.38,.88,0);
    box(cemento,s,0,0,9,1.85,h1-.38,h1,.97,2);
    for(const lato of [-1,1])
      box(acciaio,s,lato*G,0,.57,.72,h1,b,.48,0);

    // Pluviale a sezione quadrata sulla faccia della pila.
    const r=1.19;
    box(acciaio,s,r,0,.14,.14,h0+.48,-.35,.68,0);

    const a=punto(s,-K,.02,-.075),c=punto(s,K,.02,-.075);
    const d=punto(s,K,.02,.075),e=punto(s,-K,.02,.075);
    giunti.f(a,c,d,e,.16);
  }

  for(let i=0;i<n;i+=8){
    const s=camp[i],lato=(i/8)%2===0?1:-1;
    const p=punto(s,lato*(L-.21),.36);
    luci.push({x:p.x,y:p.y,z:p.z,a:s.a,lato});
  }
  return risultato();
}
