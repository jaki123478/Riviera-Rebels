import * as T from "three";

// Dimensioni in metri, asse di rotazione Z, faccia esterna verso +Z.
const PI=Math.PI, TAU=2*PI;
const geometrie=new Map(), texture=new Map(), materiali=new Map();

function cache(map,key,fn){
  if(!map.has(key)) map.set(key,fn());
  return map.get(key);
}
function geo(key,fn){return cache(geometrie,key,fn)}
function mat(key,params){
  return cache(materiali,key,()=>new T.MeshStandardMaterial(params));
}
function gruppo(nome){
  const g=new T.Group();
  g.name=nome;
  return g;
}
function pezzo(g,geometry,material,x=0,y=0,z=0){
  const m=new T.Mesh(geometry,material);
  m.position.set(x,y,z);
  m.castShadow=m.receiveShadow=true;
  g.add(m);
  return m;
}
function canvas(w,h,draw){
  const c=document.createElement("canvas");
  c.width=w;c.height=h;
  const ctx=c.getContext("2d",{willReadFrequently:true});
  draw(ctx,w,h);
  return c;
}
function mappa(key,fn,srgb=false,repeat=false){
  return cache(texture,key,()=>{
    const t=new T.CanvasTexture(fn());
    if(srgb)t.colorSpace=T.SRGBColorSpace;
    if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;
    t.anisotropy=4;
    return t;
  });
}
function casuale(seed){
  return ()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  };
}

// Derivate della mappa di altezza nello spazio tangente.
function normale(key,w,h,draw,forza=2,periodica=true){
  return mappa("N:"+key,()=>{
    const c=canvas(w,h,draw),ctx=c.getContext("2d");
    const a=ctx.getImageData(0,0,w,h).data;
    const out=ctx.createImageData(w,h),b=out.data;
    function valore(x,y){
      if(periodica){
        x=(x+w)%w;y=(y+h)%h;
      }else{
        x=Math.max(0,Math.min(w-1,x));
        y=Math.max(0,Math.min(h-1,y));
      }
      return a[(y*w+x)*4]/255;
    }
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const dx=(valore(x-1,y)-valore(x+1,y))*forza;
      const dy=(valore(x,y+1)-valore(x,y-1))*forza;
      const s=127.5/Math.hypot(dx,dy,1),i=(y*w+x)*4;
      b[i]=128+dx*s;b[i+1]=128+dy*s;
      b[i+2]=128+s;b[i+3]=255;
    }
    ctx.putImageData(out,0,0);
    return c;
  },false,periodica);
}
function cilindro(r,h,n=48){
  return geo(`c:${r}:${h}:${n}`,()=>
    new T.CylinderGeometry(r,r,h,n).rotateX(PI/2));
}
function anello(a,b,n=64){
  return geo(`a:${a}:${b}:${n}`,()=>new T.RingGeometry(a,b,n));
}
function toro(r,t,n=48,s=6){
  return geo(`t:${r}:${t}:${n}:${s}`,()=>new T.TorusGeometry(r,t,s,n));
}
function tornitura(key,profilo,n=64){
  return geo("l:"+key,()=>{
    const p=profilo.map(([r,z])=>new T.Vector2(r,z));
    return new T.LatheGeometry(p,n).rotateX(PI/2);
  });
}
function estruso(key,punti,depth,bevel,segments=1){
  return geo("e:"+key,()=>{
    const s=new T.Shape();
    punti.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));
    s.closePath();
    const g=new T.ExtrudeGeometry(s,{
      depth,steps:1,bevelEnabled:bevel>0,
      bevelSize:bevel,bevelThickness:bevel,
      bevelSegments:segments,curveSegments:4
    });
    return g.translate(0,0,-depth/2);
  });
}

function battistrada(){
  return normale("battistrada",1024,512,(c,w,h)=>{
    c.fillStyle="#eee";c.fillRect(0,0,w,h);
    c.lineCap="round";c.lineJoin="round";
    function linea(p,spessore,colore){
      c.strokeStyle=colore;c.lineWidth=spessore;
      c.beginPath();
      p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
      c.stroke();
    }
    for(const y of [86,193,319,426]){
      linea([[0,y],[w,y]],22,"#888");
      linea([[0,y],[w,y]],15,"#151515");
    }
    for(let i=-1;i<=16;i++){
      const x=i*64;
      for(const lato of [0,1]){
        const Y=y=>lato?h-y:y;
        const d=lato?32:0;
        linea([[x+d-14,Y(0)],[x+d,Y(53)],[x+d+24,Y(86)]],12,"#222");
        linea([[x+d+24,Y(86)],[x+d+39,Y(133)],[x+d+38,Y(193)]],7,"#333");
        linea([[x+d+5,Y(110)],[x+d+15,Y(157)]],3,"#777");
        linea([[x+d+10,Y(193)],[x+d+32,Y(238)]],6,"#444");
        linea([[x+d+34,Y(6)],[x+d+45,Y(52)]],3,"#777");
      }
    }
  },3);
}
function fianco(r,w){
  const key=`fianco:${r}:${w}`;
  return mappa(key,()=>canvas(1024,1024,(c,W,H)=>{
    c.translate(W/2,H/2);
    c.fillStyle="#28292b";c.fillRect(-512,-512,1024,1024);
    for(const rr of [367,374,393,465,473,480,490]){
      c.strokeStyle=rr%2?"#38393b":"#1c1d1f";
      c.lineWidth=2;
      c.beginPath();c.arc(0,0,rr,0,TAU);c.stroke();
    }
    for(let i=0;i<320;i++){
      c.rotate(TAU/320);
      c.fillStyle="#343537";c.fillRect(-.7,-485,1.4,10);
    }
    function testo(str,ang,rad,size,passo){
      c.save();c.rotate(ang-(str.length-1)*passo/2);
      c.font=`bold ${size}px Arial,sans-serif`;
      c.textAlign="center";c.textBaseline="middle";
      for(const ch of str){
        c.fillStyle="#17181a";c.fillText(ch,1,-rad+2);
        c.fillStyle="#494a4d";c.fillText(ch,0,-rad);
        c.rotate(passo);
      }
      c.restore();
    }
    const mm=Math.round(w*1000/5)*5;
    const pollici=Math.round(2*r*.72/.0254);
    const rapporto=Math.round((r-pollici*.0127)/w*20)*5;
    testo("STRADA  SPORT",0,430,45,.082);
    testo(`${mm}/${rapporto} R${pollici}  98Y`,PI,430,32,.059);
    testo("RADIAL TUBELESS",PI/2,437,17,.034);
    testo("ROTATION  >>>",-PI/2,437,17,.034);
  }),true);
}

export function pneumatico(r=.335,w=.235){
  const g=gruppo("Pneumatico"),a=r*.72,b=w/2;
  const gomma=mat("gomma",{color:0x202124,roughness:.86,metalness:0});
  const tread=mat("gomma:battistrada",{
    color:0x242527,roughness:.89,normalMap:battistrada(),
    normalScale:new T.Vector2(1.15,1.15)
  });
  const fascia=geo(`fascia:${r}:${w}`,()=>{
    const p=[
      [r*.951,-b*.96],[r*.976,-b*.90],[r*.994,-b*.79],
      [r,-b*.62],[r,0],[r,b*.62],[r*.994,b*.79],
      [r*.976,b*.90],[r*.951,b*.96]
    ];
    const q=new T.LatheGeometry(p.map(v=>new T.Vector2(...v)),96);
    const uv=q.attributes.uv;
    for(let i=0;i<uv.count;i++){
      uv.setXY(i,uv.getX(i)*5,(p[i%p.length][1]/(b*.96)+1)/2);
    }
    return q.rotateX(PI/2);
  });
  pezzo(g,fascia,tread);
  const side=mat(`gomma:fianco:${r}:${w}`,{
    map:fianco(r,w),roughness:.81,side:T.DoubleSide
  });
  for(const s of [-1,1]){
    const q=geo(`spalla:${r}:${w}:${s}`,()=>{
      const p=[
        [a*.985,b*.79],[a,b*.90],[r*.755,b*.97],
        [r*.818,b*1.012],[r*.88,b*1.018],
        [r*.929,b*.993],[r*.951,b*.96]
      ];
      if(s>0)p.reverse();
      const f=new T.LatheGeometry(p.map(([x,z])=>new T.Vector2(x,z*s)),96);
      f.rotateX(PI/2);
      const pos=f.attributes.position,uv=f.attributes.uv;
      for(let i=0;i<pos.count;i++){
        uv.setXY(i,.5+s*pos.getX(i)/(2*r),.5+pos.getY(i)/(2*r));
      }
      return f;
    });
    pezzo(g,q,side);
  }
  pezzo(g,tornitura(`interno:${r}:${w}`,[
    [a*.985,b*.79],[a*.985,-b*.79]
  ]),gomma);
  return g;
}

export function cerchio(n=0,r=.24,w=.21,color=0xb9bec5){
  n=((Math.trunc(n)%6)+6)%6;
  const g=gruppo("Cerchio "+n);
  const tinta=new T.Color(color);
  const lega=mat("lega:"+tinta.getHexString(),{
    color:tinta,metalness:.91,roughness:.25
  });
  const lucido=mat("lega:lucida",{
    color:0xd9dce0,metalness:.96,roughness:.17
  });
  const scuro=mat("lega:scura",{
    color:0x24262b,metalness:.78,roughness:.36
  });
  const z=w*.43,faccia=n===4?w*.19:z-r*.055;
  // Profilo del canale e labbro esterno.
  pezzo(g,tornitura(`canale:${r}:${w}`,[
    [r*.91,-w*.49],[r*.98,-w*.49],[r,-w*.46],
    [r,w*.46],[r*.988,w*.49],[r*.93,w*.49],
    [r*.913,w*.455],[r*.913,-w*.49]
  ],48),lega);
  pezzo(g,toro(r*.965,r*.018,48,5),lucido,0,0,w*.49);
  function razza(id,punti,ang,prof=.075,smusso=.009,offset=0){
    const p=punti.map(([x,y])=>[x*r,y*r]);
    const q=estruso(`razza:${n}:${id}:${r}`,p,r*prof,r*smusso);
    const m=pezzo(g,q,lega,0,0,faccia+offset*r);
    m.rotation.z=ang;
    return m;
  }
  for(let i=0;i<(n===1||n===2||n===3?10:5);i++){
    const a=i*TAU/(n===1||n===2||n===3?10:5);
    switch(n){
      case 0:
        for(const s of [-1,1])razza("d"+s,[
          [.16,.012*s],[.44,.032*s],[.94,.127*s],
          [.94,.208*s],[.49,.117*s],[.16,.088*s]
        ],a);
        break;
      case 1:
        razza("s",[[.15,-.037],[.94,-.044],[.94,.044],[.15,.037]],a,.08,.008);
        break;
      case 2:
        for(const s of [-1,1])razza("m"+s,[
          [.17,-.03],[.52,.055*s-.027],[.88,.29*s-.028],
          [.91,.29*s+.028],[.53,.055*s+.027],[.17,.03]
        ],a,.043,.005,s*.019);
        break;
      case 3:
        razza("t",[
          [.14,-.046],[.50,-.067],[.94,.025],[.91,.222],
          [.70,.127],[.41,.054],[.14,.043]
        ],a,.078,.01);
        break;
      case 4:
        razza("c",[
          [.12,-.125],[.63,-.135],[.94,-.19],
          [.94,.19],[.63,.135],[.12,.125]
        ],a,.105,.017);
        break;
      case 5:
        razza("st",[
          [.10,-.14],[.42,-.104],[.94,-.065],
          [.94,.065],[.42,.104],[.10,.14]
        ],a,.105,.012);
        break;
    }
  }
  if(n===4){
    pezzo(g,tornitura(`piatto:${r}:${w}`,[
      [r*.81,faccia],[r*.86,faccia+r*.03],
      [r*.91,z],[r*.945,w*.48]
    ],48),lucido);
  }
  const hub=n===5?.205:.235;
  pezzo(g,cilindro(r*hub,r*.14,32),lega,0,0,faccia);
  if(n===5){
    pezzo(g,cilindro(r*.158,r*.07,24),scuro,0,0,faccia+r*.085);
    pezzo(g,cilindro(r*.125,r*.09,6),lucido,0,0,faccia+r*.12);
    pezzo(g,cilindro(r*.076,r*.012,24),scuro,0,0,faccia+r*.17);
  }else{
    pezzo(g,cilindro(r*.102,r*.026,24),scuro,0,0,faccia+r*.079);
    for(let i=0;i<5;i++){
      const a=i*TAU/5+PI/5,x=Math.cos(a)*r*.165,y=Math.sin(a)*r*.165;
      pezzo(g,cilindro(r*.039,r*.012,10),scuro,x,y,faccia+r*.071);
      pezzo(g,cilindro(r*.028,r*.026,6),lucido,x,y,faccia+r*.082);
    }
  }
  return g;
}

function discoMap(){
  return mappa("disco:fori",()=>canvas(1024,1024,(c,w,h)=>{
    c.fillStyle="#c7c7c7";c.fillRect(0,0,w,h);
    c.translate(512,512);
    const rnd=casuale(842);
    for(let i=230;i<512;i++){
      c.strokeStyle=`rgba(50,49,47,${rnd()*.22})`;
      c.lineWidth=.8;c.beginPath();c.arc(0,0,i,0,TAU);c.stroke();
    }
    for(let i=0;i<36;i++){
      c.save();c.rotate(i*TAU/36);
      for(let j=0;j<4;j++){
        c.rotate(.028);
        const x=308+j*51;
        c.fillStyle="#5b5c5b";c.beginPath();c.arc(x,0,8,0,TAU);c.fill();
        c.clearRect(x-1,-1,2,2);
        c.globalCompositeOperation="destination-out";
        c.beginPath();c.arc(x,0,6.1,0,TAU);c.fill();
        c.globalCompositeOperation="source-over";
      }
      c.restore();
    }
  }),true);
}

export function freno(r=.17,color=0xb51b15){
  const g=gruppo("Freno"),disco=gruppo("Disco"),pinza=gruppo("Pinza");
  g.add(disco,pinza);
  // Animare solo disco.rotation.z, lasciando la pinza sul portamozzo.
  g.disco=disco;g.pinza=pinza;
  const acciaio=mat("disco:acciaio",{
    map:discoMap(),metalness:.84,roughness:.37,
    alphaTest:.5,side:T.DoubleSide
  });
  const ferro=mat("disco:ferro",{
    color:0x505155,metalness:.77,roughness:.51,side:T.DoubleSide
  });
  const scuro=mat("disco:interno",{
    color:0x292a2b,metalness:.68,roughness:.58,side:T.DoubleSide
  });
  const tinta=new T.Color(color);
  const smalto=mat("pinza:"+tinta.getHexString(),{
    color:tinta,metalness:.36,roughness:.29
  });
  for(const s of [-1,1]){
    pezzo(disco,anello(r*.49,r,80),acciaio,0,0,s*r*.075);
    pezzo(disco,tornitura(`bordofreno:${r}:${s}`,[
      [r,s*r*.075],[r,s*r*.039]
    ],80),ferro);
  }
  const aletta=geo("aletta:"+r,()=>new T.BoxGeometry(r*.39,r*.024,r*.082));
  for(let i=0;i<40;i++){
    const a=i*TAU/40;
    const m=pezzo(disco,aletta,scuro,r*.753*Math.cos(a),r*.753*Math.sin(a));
    m.rotation.z=a+.18;
  }
  pezzo(disco,cilindro(r*.53,r*.165,48),ferro);
  pezzo(disco,cilindro(r*.36,r*.20,40),scuro);
  const profilo=[
    [.69,-.39],[.83,-.44],[1.015,-.31],[1.063,-.11],
    [1.063,.17],[.985,.36],[.81,.437],[.69,.34],[.65,.12],[.65,-.18]
  ].map(([x,y])=>[x*r,y*r]);
  const guscio=estruso("pinza:"+r,profilo,r*.095,r*.026,2);
  for(const s of [-1,1])pezzo(pinza,guscio,smalto,0,0,s*r*.14);
  const ponte=geo("ponte:"+r,()=>new T.BoxGeometry(r*.10,r*.47,r*.28));
  pezzo(pinza,ponte,smalto,r*1.025,0,0);
  for(const y of [-.21,.21]){
    pezzo(pinza,cilindro(r*.079,r*.035,16),smalto,r*.826,r*y,r*.202);
  }
  return g;
}

export function targa(testo="AB 123 CD"){
  const str=String(testo).toUpperCase().trim();
  const g=gruppo("Targa "+str),key="targa:"+str;
  function disegna(c,w,h,rilievo){
    c.fillStyle=rilievo?"#555":"#f2f3ed";c.fillRect(0,0,w,h);
    if(!rilievo){
      c.fillStyle="#07388e";c.fillRect(0,0,106,h);c.fillRect(w-106,0,106,h);
      c.fillStyle="#ffda32";
      for(let i=0;i<12;i++){
        const a=i*TAU/12;
        c.beginPath();c.arc(53+29*Math.cos(a),60+29*Math.sin(a),3.7,0,TAU);c.fill();
      }
      c.fillStyle="#fff";c.textAlign="center";c.font="bold 66px Arial";
      c.fillText("I",53,190);
      c.strokeStyle="#f1ca26";c.lineWidth=4;
      c.beginPath();c.arc(w-53,55,26,0,TAU);c.stroke();
      c.strokeStyle="#989a9a";c.lineWidth=4;c.strokeRect(2,2,w-4,h-4);
    }
    c.textAlign="center";c.textBaseline="middle";
    c.font="bold 162px Arial,sans-serif";
    c.fillStyle=rilievo?"#eee":"#15191c";
    c.fillText(str,w/2,h*.54,w-248);
  }
  const map=mappa(key,()=>canvas(1040,220,(...v)=>disegna(...v,false)),true);
  const normalMap=normale(key,1040,220,(...v)=>disegna(...v,true),1.6,false);
  const front=mat(key,{
    map,normalMap,normalScale:new T.Vector2(.65,.65),
    metalness:.16,roughness:.32
  });
  const base=mat("targa:base",{color:0xbbbdbb,metalness:.52,roughness:.4});
  pezzo(g,geo("targa:corpo",()=>new T.BoxGeometry(.52,.11,.002)),base);
  pezzo(g,geo("targa:fronte",()=>new T.PlaneGeometry(.52,.11)),front,0,0,.0011);
  return g;
}

function scaglie(){
  return normale("scaglie",512,512,(c,w,h)=>{
    const rnd=casuale(8192),p=c.createImageData(w,h);
    for(let i=0;i<p.data.length;i+=4){
      const v=90+rnd()*76;
      p.data[i]=p.data[i+1]=p.data[i+2]=v;p.data[i+3]=255;
    }
    c.putImageData(p,0,0);
  },1.3);
}

export function vernice(color=0x9b101c,tipo="metallizzata"){
  const p={
    color,metalness:.38,roughness:.24,
    clearcoat:1,clearcoatRoughness:.085,ior:1.52
  };
  switch(tipo){
    case "perlata":
      Object.assign(p,{
        metalness:.32,roughness:.24,iridescence:.58,
        iridescenceIOR:1.34,iridescenceThicknessRange:[180,440]
      });
      break;
    case "opaca":
      Object.assign(p,{
        metalness:.12,roughness:.71,clearcoat:.15,clearcoatRoughness:.61
      });
      break;
    case "pastello":
      Object.assign(p,{metalness:.045,roughness:.29,clearcoatRoughness:.12});
      break;
    default:{
      const t=scaglie();
      t.repeat.set(18,18);
      Object.assign(p,{
        metalness:.69,roughness:.28,normalMap:t,
        normalScale:new T.Vector2(.105,.105)
      });
    }
  }
  const m=new T.MeshPhysicalMaterial(p);
  m.name="Vernice "+tipo;
  return m;
}

export function vetro(tinta=.35){
  const k=T.MathUtils.clamp(Number(tinta)||0,0,1);
  return new T.MeshPhysicalMaterial({
    name:"Vetro",color:new T.Color(0xe5f4fa).lerp(new T.Color(0x273940),k),
    roughness:.045,metalness:0,ior:1.51,transmission:.96-.53*k,
    thickness:.005,attenuationColor:0x92b2b7,
    attenuationDistance:.15-.14*k,
    transparent:true,opacity:.8+.18*k,
    depthWrite:false,side:T.DoubleSide,
    clearcoat:.65,clearcoatRoughness:.04
  });
}

export function fanale(color=0xffffff){
  const t=normale("prismi",512,512,(c,w,h)=>{
    const p=c.createImageData(w,h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const a=Math.abs((x%16)-8)/8,b=Math.abs((y%24)-12)/12;
      const v=235-135*a-55*b;
      const i=(y*w+x)*4;
      p.data[i]=p.data[i+1]=p.data[i+2]=v;p.data[i+3]=255;
    }
    c.putImageData(p,0,0);
  },2.8);
  return new T.MeshPhysicalMaterial({
    name:"Lente fanale",color,emissive:color,emissiveIntensity:.18,
    normalMap:t,normalScale:new T.Vector2(.6,.6),
    roughness:.16,metalness:.04,transmission:.46,
    thickness:.012,ior:1.49,clearcoat:1,clearcoatRoughness:.065,
    transparent:true,opacity:.94,depthWrite:false,side:T.DoubleSide
  });
}

// Effetti cumulabili. Coordinate locali GLB in metri, asse Y verticale.
const effetti=new WeakMap();
const rumore=`
float faHash(vec3 p){
  p=fract(p*vec3(.1031,.1030,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float faNoise(vec3 p){
  vec3 i=floor(p),f=fract(p);
  f=f*f*(3.0-2.0*f);
  return mix(
    mix(mix(faHash(i),faHash(i+vec3(1,0,0)),f.x),
        mix(faHash(i+vec3(0,1,0)),faHash(i+vec3(1,1,0)),f.x),f.y),
    mix(mix(faHash(i+vec3(0,0,1)),faHash(i+vec3(1,0,1)),f.x),
        mix(faHash(i+vec3(0,1,1)),faHash(i+vec3(1,1,1)),f.x),f.y),f.z);
}
`;
function effetto(m,nome,k){
  if(!m||!m.isMaterial)throw new TypeError("Materiale Three.js richiesto");
  let e=effetti.get(m);
  if(!e){
    e={};effetti.set(m,e);
    const prima=m.onBeforeCompile;
    const chiave=m.customProgramCacheKey.bind(m);
    const base=chiave();
    m.customProgramCacheKey=()=>base+"|finituraauto:"+Number(!!e.polvere)+Number(!!e.graffi);
    m.onBeforeCompile=function(shader,renderer){
      prima.call(this,shader,renderer);
      let vd="varying vec3 faPos;\n";
      let vs="faPos = transformed;\n";
      let fd="varying vec3 faPos;\n"+rumore;
      let colore="",rugosita="",metallo="",finitura="";
      if(e.polvere){
        shader.uniforms.faPolvere=e.polvere;
        fd+="uniform float faPolvere;\n";
        colore+=`
          float faGranelli=faNoise(faPos*145.0);
          float faChiazze=faNoise(faPos*vec3(4.0,8.0,4.0));
          float faBasso=1.0-smoothstep(.08,.94,faPos.y+.25*(faChiazze-.5));
          float faSporco=clamp(faPolvere,0.0,1.0)*faBasso*
            (.34+.43*faChiazze+.23*faGranelli);
          vec3 faTerra=mix(vec3(.085,.061,.038),vec3(.35,.29,.215),faGranelli);
          diffuseColor.rgb=mix(diffuseColor.rgb,faTerra,faSporco);
        `;
        rugosita+="roughnessFactor=mix(roughnessFactor,.91,faSporco);\n";
        metallo+="metalnessFactor*=1.0-faSporco;\n";
        finitura+="material.clearcoat*=1.0-faSporco;\n";
      }
      if(e.graffi){
        shader.uniforms.faGraffi=e.graffi;
        vd+="attribute float urto;\nvarying float faUrto;\n";
        vs+="faUrto=urto;\n";
        fd+="uniform float faGraffi;\nvarying float faUrto;\n";
        colore+=`
          float faDanno=clamp(faUrto*faGraffi,0.0,1.0);
          vec3 faP=faPos;
          faP.y+=.13*faP.x+.085*faP.z+.007*faNoise(faP*16.0);
          float faRighe=faNoise(faP*vec3(9.0,1050.0,11.0));
          float faRottura=faNoise(faPos*86.0);
          float faSegno=smoothstep(.61,.79,faRighe)*smoothstep(.05,.46,faDanno);
          float faScaglia=smoothstep(.69,.94,faDanno*.71+faRottura*.46);
          float faNudo=clamp(max(faSegno,faScaglia)*min(1.0,faDanno*2.0),0.0,1.0);
          float faAbrasione=faDanno*(.16+.31*faRottura);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.38,.37,.35),faAbrasione);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46,.48,.50)*(.66+.34*faRottura),faNudo);
        `;
        rugosita+=`
          roughnessFactor=mix(roughnessFactor,.72,faAbrasione);
          roughnessFactor=mix(roughnessFactor,.38,faNudo);
        `;
        metallo+="metalnessFactor=mix(metalnessFactor,.93,faNudo);\n";
        finitura+="material.clearcoat*=1.0-max(faAbrasione,faNudo);\n";
      }
      shader.vertexShader=shader.vertexShader
        .replace("#include <common>","#include <common>\n"+vd)
        .replace("#include <project_vertex>",vs+"\n#include <project_vertex>");
      shader.fragmentShader=shader.fragmentShader
        .replace("#include <common>","#include <common>\n"+fd)
        .replace("#include <color_fragment>","#include <color_fragment>\n"+colore)
        .replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\n"+rugosita)
        .replace("#include <metalnessmap_fragment>","#include <metalnessmap_fragment>\n"+metallo)
        .replace("#include <lights_physical_fragment>",
          "#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\n"+finitura+"\n#endif\n");
    };
  }
  const valore=T.MathUtils.clamp(Number(k)||0,0,1);
  if(e[nome])e[nome].value=valore;
  else{
    e[nome]={value:valore};
    m.needsUpdate=true;
  }
  // Il riferimento restituito consente aggiornamenti senza ricompilazione.
  return e[nome];
}

export function polvere(m,k=0){
  return effetto(m,"polvere",k);
}

export function graffi(m,k=0){
  return effetto(m,"graffi",k);
}
