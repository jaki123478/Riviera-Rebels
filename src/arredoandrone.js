import * as T from "three";
import {rb,bx,cy,pl,tex,std} from "./cantiere.js";

const PI=Math.PI,Q=PI/2;
export const LUCI=["luceVetro","luceDisplay","lucePulsante","luceLampada"];

// Materiali e scritte condivise
function stampa(w,h,f,col=0xffffff){
  return std(col,.72,0,{map:tex(w,h,f)});
}
function etichetta(s,bg="#eee5cc",fg="#29241c",size=38){
  return stampa(256,64,c=>{
    c.fillStyle=bg;c.fillRect(0,0,256,64);
    c.fillStyle=fg;c.font=`bold ${size}px Georgia`;
    c.textAlign="center";c.textBaseline="middle";
    c.fillText(s,128,33,246);
  });
}
const cognomi=["Rossi","Bianchi","Ferrari","Esposito","Romano","Colombo","Ricci","Marino","Greco","Bruno","Gallo","Conti","Costa","Fontana","Moretti","Villa","Riva","Barbieri","Serra","Ferri"];
export function materiali(){
  const M={
    legno:std(0x653a21,.42,.04),
    noce:std(0x392016,.4,.03),
    rovere:std(0x98603b,.48,.02),
    ottone:std(0xc29a51,.27,.83),
    oro:std(0xd5ae56,.24,.87),
    ferro:std(0x25282a,.43,.72),
    acciaio:std(0xa6abad,.32,.82),
    inox:std(0x747c80,.39,.78),
    nero:std(0x15191b,.55,.12),
    vetro:std(0x9ab8b7,.14,.12,{transparent:true,opacity:.32,side:T.DoubleSide,depthWrite:false}),
    specchio:std(0xb9cdd0,.095,.69),
    avorio:std(0xeee7d7,.68,.02),
    marmo:std(0xe4ddca,.35,.05,{map:tex(512,512,c=>{
      c.fillStyle="#faf8f3";c.fillRect(0,0,512,512);
      for(let i=0;i<42;i++){
        c.strokeStyle=`rgba(109,102,90,${.025+(i%5)*.014})`;
        c.lineWidth=1+i%4;c.beginPath();
        let y=(i*89)%720-130;c.moveTo(0,y);
        for(let x=0;x<=544;x+=32)c.lineTo(x,y+=8+Math.sin(i*7+x*.07)*13);
        c.stroke();
      }
    })}),
    pietra:std(0xaaa79c,.56,.05),
    carta:std(0xf4f0dc,.85,0),
    sughero:std(0xa5794b,.92,0),
    rosso:std(0xb4201c,.36,.25),
    verde:std(0x28583a,.65,0,{side:T.DoubleSide}),
    foglia:std(0x487346,.64,0,{side:T.DoubleSide}),
    terra:std(0x392b21,.95,0),
    cotto:std(0xa65737,.78,0),
    gomma:std(0x202124,.89,0),
    tessuto:std(0x79242a,.95,0),
    luceVetro:std(0xffefd0,.28,.05,{emissive:0xffd69a,emissiveIntensity:.75}),
    luceLampada:std(0xffedbe,.36,0,{emissive:0xffc475,emissiveIntensity:1.2}),
    lucePulsante:std(0x9eeacf,.32,.1,{emissive:0x50e8b3,emissiveIntensity:.8}),
    luceDisplay:std(0x182122,.32,.1,{emissive:0x183635,emissiveIntensity:.5}),
    nomi:cognomi.map(s=>etichetta(s)),
    piano:etichetta("↑  3","#101a1d","#ff693e",50),
    numeri:{},
    avvisi:["ASSEMBLEA","AVVISO","PULIZIE SCALE","CONDOMINIO","RACCOLTA RIFIUTI"].map((s,i)=>stampa(256,352,c=>{
      c.fillStyle=["#fffef7","#f4efce","#edf5fd","#faf7eb","#f8e6d3"][i];
      c.fillRect(0,0,256,352);c.fillStyle="#32383b";
      c.font="bold 20px Arial";c.textAlign="center";c.fillText(s,128,42,234);
      c.fillRect(20,54,216,2);
      for(let j=0;j<15;j++){
        c.fillStyle=j%5===0?"#565a59":"#92928b";
        c.fillRect(24,78+j*14,145+(j*37+i*13)%64,3);
      }
      c.font="italic 14px Georgia";c.fillText("L’amministratore",163,320);
    })),
    estintore:etichetta("ESTINTORE","#fff8e6","#bc2018",34),
    schermo:stampa(512,288,c=>{
      c.fillStyle="#203643";c.fillRect(0,0,512,288);
      for(let i=0;i<4;i++){
        let x=8+i%2*252,y=8+Math.floor(i/2)*140;
        c.fillStyle=["#536971","#657673","#43565f","#637075"][i];
        c.fillRect(x,y,244,132);c.fillStyle="#ccd8d4";
        c.font="14px monospace";c.fillText("CAM 0"+(i+1),x+10,y+20);
        c.fillStyle="#35484c";c.fillRect(x+84,y+32,70,100);
      }
    })
  };
  return M;
}

// Primitive locali, origine sul pavimento
function B(P,m,w,h,d,x,y,z,ry=0,rx=0,rz=0){
  P(m,bx(w,h,d),x,y,z,ry,rx,rz);
}
function C(P,m,r,h,x,y,z,n=12,rx=0,rz=0){
  P(m,cy(r,r,h,n),x,y,z,0,rx,rz);
}
function F(P,m,w,h,x,y,z,rz=0){
  P(m,pl(w,h),x,y,z,0,0,rz);
}
function E(P,m,a,b,c,x,y,z,ry=0,rx=0,rz=0,n=10){
  const g=new T.SphereGeometry(1,n,Math.max(4,Math.floor(n*.6)));
  g.scale(a,b,c);P(m,g,x,y,z,ry,rx,rz);
}
function asta(P,m,r,a,b,n=8){
  const u=new T.Vector3(...a),v=new T.Vector3(...b),d=v.clone().sub(u);
  const g=cy(r,r,d.length(),n);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));
  u.lerp(v,.5);P(m,g,u.x,u.y,u.z,0,0,0);
}
function anello(P,m,r,t,x,y,z,rx=0,ry=0,n=20){
  P(m,new T.TorusGeometry(r,t,5,n),x,y,z,ry,rx,0);
}
function cornice(P,m,w,h,t,d,x,y,z){
  for(const s of [-1,1]){
    B(P,m,t,h,d,x+s*(w-t)/2,y,z);
    B(P,m,w-2*t,t,d,x,y+s*(h-t)/2,z);
  }
}
function tornio(P,m,profilo,x,y,z,n=16){
  P(m,new T.LatheGeometry(profilo.map(([r,h])=>new T.Vector2(r,h)),n),x,y,z,0,0,0);
}

export function portone(P,M,w=2.4,h=3.25){
  // Solo telaio fisso e sopraluce, vano libero per le ante
  const t=.115,a=h*.77;
  for(const s of [-1,1]){
    let x=s*(w-t)/2;
    B(P,M.noce,t,h,.2,x,h/2,0);
    B(P,M.legno,.065,h-.16,.045,x,h/2,.12);
    B(P,M.ottone,.012,h-.28,.012,x,h/2,.147);
    B(P,M.noce,.17,.24,.235,x,.12,0);
    B(P,M.legno,.18,.1,.24,x,a-.05,0);
  }
  for(const y of [a,h-.065]){
    B(P,M.noce,w,.13,.2,0,y,0);
    B(P,M.legno,w+.075,.048,.045,0,y,.12);
    B(P,M.ottone,w-.12,.009,.014,0,y,.146);
  }
  const H=h-a-.195;
  B(P,M.vetro,w-2*t,H,.018,0,a+.065+H/2,0);
  for(let i=-2;i<=2;i++)B(P,M.legno,.036,H,.065,i*(w-2*t)/6,a+.065+H/2,.02);
  B(P,M.ottone,w-2*t,.018,.062,0,a+.065+H*.47,.025);
  B(P,M.noce,w+.14,.07,.27,0,h-.035,0);
  B(P,M.ottone,w-2*t,.012,.19,0,.006,0);
}

export function citofono(P,M){
  const y=1.43;
  B(P,M.ferro,.3,.5,.035,0,y,.018);
  B(P,M.ottone,.292,.492,.014,0,y,.042);
  C(P,M.nero,.036,.012,0,y+.178,.055,20,Q);
  C(P,M.specchio,.021,.014,0,y+.178,.063,16,Q);
  for(let i=0;i<5;i++)B(P,M.nero,.065,.003,.004,-.092,y+.158+i*.011,.051);
  for(let i=0;i<20;i++){
    let x=(i%2-.5)*.138,Y=y+.102-Math.floor(i/2)*.034;
    F(P,M.nomi[i],.096,.024,x-.014,Y,.051);
    C(P,M.inox,.011,.009,x+.048,Y,.055,10,Q);
  }
  for(let s of [-1,1])for(let t of [-1,1])C(P,M.inox,.005,.004,s*.134,y+t*.232,.051,8,Q);
}

export function cassette(P,M,n=18){
  const w=.265,h=.185;
  B(P,M.noce,1.64,.602,.16,0,1.32,.08);
  for(let i=0;i<18;i++){
    let x=(i%6-2.5)*w,y=1.32+(1-Math.floor(i/6))*h;
    B(P,M.ottone,w-.006,h-.006,.018,x,y,.169);
    B(P,M.nero,.204,.018,.006,x,y+.051,.18);
    B(P,M.oro,.218,.012,.02,x,y+.065,.185);
    if(i<n)F(P,M.nomi[i],.132,.033,x-.021,y-.028,.18);
    C(P,M.inox,.014,.013,x+.089,y-.032,.184,10,Q);
    B(P,M.nero,.003,.012,.003,x+.089,y-.032,.192);
  }
}

export function ascensore(P,M){
  B(P,M.nero,1.1,2.2,.025,0,1.1,.013);
  for(let s of [-1,1]){
    B(P,M.acciaio,.466,2.035,.035,s*.235,1.024,.042);
    B(P,M.inox,.075,2.2,.095,s*.5125,1.1,.048);
    B(P,M.acciaio,.018,2.12,.01,s*.484,1.06,.1);
  }
  B(P,M.inox,.95,.15,.095,0,2.125,.048);
  B(P,M.nero,.24,.094,.014,0,2.125,.103);
  F(P,M.piano,.214,.078,0,2.125,.111);
  B(P,M.acciaio,.95,.014,.15,0,.007,.075);
  B(P,M.acciaio,.09,.21,.03,.64,1.15,.016);
  C(P,M.nero,.029,.012,.64,1.15,.035,16,Q);
  C(P,M.lucePulsante,.022,.014,.64,1.15,.04,16,Q);
}

export function ascensore_antico(P,M){
  for(let y of [.045,2.36,3.355]){
    for(let s of [-1,1]){
      B(P,M.ferro,1.5,.09,.065,0,y,s*.7175);
      B(P,M.ferro,.065,.09,1.37,s*.7175,y,0);
    }
  }
  for(let s of [-1,1])for(let t of [-1,1])
    B(P,M.ferro,.065,3.4,.065,s*.7175,1.7,t*.7175);
  for(let i=-7;i<=7;i++){
    const a=i*.091;
    for(let s of [-1,1]){
      B(P,M.ferro,.014,3.26,.014,s*.719,1.7,a);
      B(P,M.ferro,.014,3.26,.014,a,1.7,s*.719);
    }
  }
  for(let s of [-1,1]){
    B(P,M.ferro,.035,2.28,.05,s*.026,1.19,.727);
    B(P,M.ottone,.022,.35,.035,s*.075,1.14,.763);
    for(let j=0;j<6;j++){
      let x=s*(.084+j*.107);
      for(let k=0;k<4;k++){
        let y=.1+k*.55;
        asta(P,M.ferro,.008,[x-.052,y,.736],[x+.052,y+.55,.736],5);
        asta(P,M.ferro,.008,[x+.052,y,.737],[x-.052,y+.55,.737],5);
      }
    }
  }
  for(let y of [.13,2.3])B(P,M.noce,1.29,.1,1.28,0,y,0);
  B(P,M.legno,1.27,2.1,.065,0,1.21,-.605);
  for(let s of [-1,1]){
    B(P,M.legno,.065,2.1,1.16,s*.604,1.21,0);
    B(P,M.ottone,.035,.035,1.03,s*.55,1.04,0);
    B(P,M.noce,.07,2.12,.07,s*.6,1.21,.595);
  }
  cornice(P,M.rovere,1.1,1.84,.045,.025,0,1.23,-.556);
  B(P,M.specchio,.76,1.12,.02,0,1.5,-.534);
  C(P,M.luceVetro,.185,.045,0,2.226,0,16);
  for(let i=-1;i<=1;i++)C(P,M.ferro,.018,1.02,i*.15,2.85,0,8);
}

export function scala(P,M,w=1.35,h=1.65,L=2.8){
  const n=Math.max(2,Math.min(32,Math.round(h/.165))),a=h/n,b=L/n;
  for(let i=0;i<n;i++){
    const y=(i+1)*a,z=-(i+.5)*b;
    B(P,M.pietra,w,a+.12,b,0,y-(a+.12)/2-.025,z);
    B(P,M.marmo,w+.025,.035,b+.025,0,y-.0175,z+.0125);
    B(P,M.marmo,w,a-.035,.022,0,y-(a+.035)/2,z+b/2);
    for(let s of [-1,1]){
      const x=s*(w/2-.055);
      C(P,M.ferro,.014,.88,x,y+.44,z,8);
      C(P,M.ferro,.032,.055,x,y+.028,z,8);
      C(P,M.ottone,.024,.052,x,y+.68,z,8);
    }
  }
  for(let s of [-1,1]){
    const x=s*(w/2-.055);
    asta(P,M.noce,.042,[x,.88+a/2,0],[x,h+.88+a/2,-L],12);
    asta(P,M.ferro,.014,[x,.24+a/2,0],[x,h+.24+a/2,-L],8);
  }
}
export function pianerottolo(P,M,w=2.8,L=1.5){
  B(P,M.pietra,w,.17,L,0,-.12,-L/2);
  B(P,M.marmo,w,.035,L,0,-.0175,-L/2);
  for(let s of [-1,1]){
    B(P,M.inox,.025,.002,L-.12,s*(w/2-.07),.001,-L/2);
    B(P,M.inox,w-.12,.002,.025,0,.001,-L/2+s*(L/2-.07));
  }
}

export function bacheca(P,M){
  B(P,M.sughero,1.04,.76,.045,0,1.47,.026);
  cornice(P,M.noce,1.1,.82,.042,.085,0,1.47,.045);
  for(let i=0;i<5;i++){
    let x=(i%3-1)*.307+(i>2?.09:0),y=i<3?1.635:1.312;
    F(P,M.avvisi[i],.215,.287,x,y,.052+i*.001,(i%3-1)*.045);
    C(P,M.rosso,.009,.01,x,y+.126,.062,8,Q);
  }
  B(P,M.vetro,1.01,.73,.006,0,1.47,.086);
}

export function portiere(P,M){
  B(P,M.legno,1.74,.81,.65,0,.405,0);
  B(P,M.noce,1.8,.065,.73,0,.842,0);
  B(P,M.noce,1.78,.09,.685,0,.045,0);
  for(let i=-1;i<=1;i++)cornice(P,M.rovere,.53,.62,.028,.028,i*.56,.444,.338);
  B(P,M.ottone,1.78,.018,.025,0,.78,.342);
  // Casellario delle chiavi sul retro
  B(P,M.noce,.74,.62,.065,-.46,1.19,-.29);
  B(P,M.sughero,.67,.55,.015,-.46,1.19,-.249);
  for(let i=0;i<15;i++){
    let x=-.72+i%5*.13,y=1.385-Math.floor(i/5)*.17;
    C(P,M.ottone,.009,.042,x,y,-.224,8,Q);
    anello(P,M.ottone,.021,.004,x,y-.018,-.202,0,0,10);
    B(P,M.acciaio,.012,.068,.008,x,y-.07,-.202);
    B(P,M.acciaio,.024,.013,.008,x+.006,y-.098,-.202);
  }
  B(P,M.nero,.26,.022,.17,.265,.887,0);
  B(P,M.inox,.045,.17,.045,.265,.968,0);
  B(P,M.nero,.48,.29,.045,.265,1.155,0);
  F(P,M.schermo,.45,.255,.265,1.155,.024);
  B(P,M.nero,.4,.02,.13,.265,.885,.22);
  C(P,M.ottone,.105,.025,.69,.888,-.08);
  C(P,M.ottone,.014,.36,.69,1.07,-.08);
  P(M.verde,cy(.094,.16,.145,16),.69,1.266,-.08,0,0,0);
  C(P,M.luceLampada,.145,.012,.69,1.194,-.08,16);
}

export function panca(P,M,w=1.5){
  for(let i=0;i<4;i++)B(P,M.rovere,w,.045,.096,0,.444,-.159+i*.106);
  for(let s of [-1,1]){
    let x=s*(w/2-.135);
    for(let t of [-1,1])B(P,M.ferro,.045,.425,.045,x,.2125,t*.16);
    B(P,M.ferro,.055,.05,.43,x,.395,0);
    B(P,M.ferro,.04,.48,.04,x,.65,-.196,0,-.12);
  }
  for(let i=0;i<3;i++)B(P,M.rovere,w,.105,.035,0,.584+i*.122,-.18-i*.015,0,-.12);
}
export function specchio(P,M,w=.92,h=1.65){
  B(P,M.specchio,w-.08,h-.08,.025,0,1.32,.033);
  cornice(P,M.oro,w,h,.066,.075,0,1.32,.04);
  cornice(P,M.ottone,w-.103,h-.103,.015,.09,0,1.32,.047);
  for(let s of [-1,1])for(let t of [-1,1])
    E(P,M.oro,.045,.045,.022,s*(w/2-.035),1.32+t*(h/2-.035),.086);
}
export function applique(P,M){
  C(P,M.ottone,.095,.035,0,1.97,.022,20,Q);
  C(P,M.ottone,.015,.17,0,1.95,.11,10,Q);
  C(P,M.ottone,.034,.105,0,1.993,.19);
  tornio(P,M.luceVetro,[[.025,0],[.077,.025],[.108,.15],[.095,.2],[0,.205]],0,2.035,.19);
  C(P,M.ottone,.1,.012,0,2.235,.19,16);
}
export function lampadario(P,M,h=3.4){
  C(P,M.ottone,.115,.045,0,h-.023,0,16);
  C(P,M.ferro,.009,.35,0,h-.215,0,8);
  const y=h-.88;
  for(let i=0;i<6;i++){
    let a=i*PI/3;
    B(P,M.ottone,.018,.43,.018,.19*Math.sin(a),y+.215,.19*Math.cos(a));
    Faccetta(P,M.vetro,a+PI/6,y+.215);
    asta(P,M.ottone,.01,[.19*Math.sin(a),y+.43,.19*Math.cos(a)],[0,y+.52,0]);
  }
  for(let Y of [y,y+.43])C(P,M.ottone,.202,.024,0,Y,0,6);
  E(P,M.luceLampada,.073,.135,.073,0,y+.215,0);
  C(P,M.ottone,.026,.13,0,y+.37,0);
}
function Faccetta(P,m,a,y){
  P(m,pl(.19,.41),.1645*Math.sin(a),y,.1645*Math.cos(a),a,0,0);
}

export function pianta(P,M,h=1.65){
  const k=h/1.65;
  tornio(P,M.cotto,[[0,0],[.145,0],[.202,.32],[.218,.326],[.218,.37],[.184,.37],[.18,.32]],0,0,0,20);
  C(P,M.terra,.184,.03,0,.327,0,18);
  // Foglie piegate lungo la nervatura centrale
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute([
    0,0,0,-.042,.018,.075,0,.041,.086,.042,.018,.075,
    -.032,.005,.148,0,.022,.15,.032,.005,.148,0,-.032,.212
  ],3));
  g.setIndex([0,1,2,0,2,3,1,4,2,2,4,5,2,5,3,3,5,6,4,7,5,5,7,6]);
  g.computeVertexNormals();g.scale(k,k,k);
  for(let i=0;i<5;i++){
    let a=i*2.4,X=Math.sin(a)*.17*k,Z=Math.cos(a)*.17*k,Y=.35+(h-.35)*(.73+i*.055);
    asta(P,M.noce,.014,[0,.33,0],[X,Y,Z]);
    for(let j=0;j<12;j++){
      const b=j*2.4+a,t=.38+j*.052,x=X*t,z=Z*t,y=.35+(Y-.35)*t;
      let u=x+Math.sin(b)*.135*k,v=z+Math.cos(b)*.135*k;
      asta(P,M.legno,.004,[x,y,z],[u,y+.055*k,v],5);
      P((i+j)%3?M.verde:M.foglia,g,u,y+.055*k,v,b,-.32+.12*(j%5),.08*Math.sin(j));
    }
  }
}

export function portaombrelli(P,M){
  C(P,M.ottone,.166,.032,0,.016,0,18);
  for(let y of [.075,.46])anello(P,M.ottone,.153,.012,0,y,0,Q);
  for(let i=0;i<12;i++){
    let a=i*PI/6;
    C(P,M.ferro,.006,.44,.153*Math.sin(a),.25,.153*Math.cos(a),6);
  }
  for(let i=0;i<3;i++){
    let x=(i-1)*.064,z=i===1?.06:-.04;
    P([M.nero,M.tessuto,M.verde][i],cy(.052,.009,.56,10),x,.35,z,0,0,0);
    C(P,M.noce,.012,.24,x,.73,z,8);
    P(M.noce,new T.TorusGeometry(.045,.012,6,12,PI),x+.045,.85,z,0,0,0);
  }
}

export function bici(P,M){
  const r=.335;
  for(let x of [-.54,.54]){
    anello(P,M.gomma,r-.019,.02,x,r,0,0,0,32);
    anello(P,M.acciaio,r-.045,.009,x,r,0,0,0,28);
    C(P,M.inox,.034,.085,x,r,0,12,Q);
    for(let j=0;j<12;j++){
      let a=j*PI/6;
      asta(P,M.acciaio,.0025,[x,r,0],[x+.29*Math.cos(a),r+.29*Math.sin(a),0],4);
    }
  }
  const a=[-.54,r,0],b=[-.08,.315,0],c=[-.21,.79,0],d=[.343,.756,0],e=[.39,.62,0],f=[.54,r,0];
  for(let [u,v] of [[a,b],[a,c],[b,c],[c,d],[b,e],[d,e],[e,f]])asta(P,M.verde,.019,u,v);
  asta(P,M.acciaio,.015,c,[-.235,.92,0]);
  E(P,M.noce,.135,.037,.075,-.25,.93,0);
  asta(P,M.acciaio,.014,d,[.31,1,0]);
  asta(P,M.acciaio,.014,[.31,1,-.28],[.31,1,.28]);
  for(let s of [-1,1]){
    C(P,M.gomma,.021,.115,.31,1,s*.23,10,Q);
    asta(P,M.inox,.009,[-.08,.315,s*.06],[-.08+s*.12,.315,s*.06]);
    B(P,M.nero,.08,.019,.09,-.08+s*.12,.315,s*.095);
  }
  anello(P,M.inox,.092,.009,-.08,.315,.046);
  for(let y of [.254,.382])asta(P,M.nero,.004,[-.54,y,.044],[-.08,y,.046]);
  B(P,M.ferro,.42,.025,.15,-.54,.72,0);
}

export function tappeto(P,M,w=1.2,L=5){
  B(P,M.tessuto,w,.012,L,0,.006,0);
  for(let s of [-1,1])for(let d of [.045,.078]){
    B(P,M.ottone,.009,.002,L-2*d,s*(w/2-d),.013,0);
    B(P,M.ottone,w-2*d,.002,.009,0,.013,s*(L/2-d));
  }
  for(let i=0;i<9;i++){
    let z=(i-4)*L/10;
    for(let s of [-1,1])for(let t of [-1,1])
      B(P,M.rovere,.018,.002,.23,s*.08,.013,z+t*.08,s*t*PI/4);
  }
}

export function boiserie(P,M,L=3,h=1.12){
  B(P,M.legno,L,h,.042,0,h/2,.021);
  B(P,M.noce,L,.135,.08,0,.0675,.04);
  B(P,M.noce,L,.068,.088,0,h-.034,.044);
  B(P,M.rovere,L,.027,.1,0,h-.0135,.05);
  const n=Math.max(1,Math.min(40,Math.round(L/.62))),w=L/n;
  for(let i=0;i<n;i++){
    let x=(i-(n-1)/2)*w;
    cornice(P,M.rovere,w-.065,h-.29,.028,.024,x,h/2+.033,.054);
    B(P,M.noce,w-.145,h-.37,.014,x,h/2+.033,.048);
  }
}

export function porta_interna(P,M,n=1){
  B(P,M.noce,1.04,2.17,.085,0,1.085,.043);
  B(P,M.legno,.9,2.09,.045,0,1.045,.105);
  for(let s of [-1,1])B(P,M.rovere,.078,2.2,.055,s*.494,1.1,.117);
  B(P,M.rovere,1.066,.085,.055,0,2.1575,.117);
  for(let y of [.49,1.56]){
    cornice(P,M.noce,.735,.79,.035,.028,0,y,.139);
    cornice(P,M.rovere,.655,.71,.014,.022,0,y,.138);
  }
  C(P,M.ottone,.019,.022,0,1.49,.148,12,Q);
  C(P,M.nero,.009,.024,0,1.49,.15,10,Q);
  B(P,M.ottone,.185,.075,.016,0,1.78,.15);
  M.numeri[n]??=etichetta(String(n),"#c9a55b","#2c2114",48);
  F(P,M.numeri[n],.169,.059,0,1.78,.159);
  B(P,M.ottone,.052,.21,.014,.352,1.01,.139);
  C(P,M.ottone,.024,.075,.352,1.056,.18,12,Q);
  B(P,M.ottone,.14,.027,.025,.295,1.056,.215);
  C(P,M.nero,.012,.009,.352,.958,.15,10,Q);
  B(P,M.ottone,.076,.124,.026,.615,1.28,.016);
  C(P,M.avorio,.022,.015,.615,1.28,.035,12,Q);
}

export function estintore(P,M){
  tornio(P,M.rosso,[[0,.03],[.083,.03],[.094,.055],[.094,.46],[.087,.49],[.055,.518],[.027,.525],[.027,.55],[0,.55]],0,0,.12,20);
  C(P,M.nero,.094,.035,0,.021,.12,18);
  B(P,M.nero,.17,.025,.036,.035,.58,.12);
  B(P,M.rosso,.145,.018,.034,.046,.612,.12,0,0,.11);
  C(P,M.ottone,.029,.055,0,.555,.12);
  C(P,M.avorio,.03,.022,0,.556,.157,16,Q);
  F(P,M.estintore,.143,.044,0,.343,.216);
  B(P,M.carta,.125,.135,.006,0,.242,.214);
  for(let i=0;i<6;i++)B(P,M.nero,.093,.003,.002,0,.285-i*.016,.218);
  asta(P,M.gomma,.013,[-.025,.56,.12],[-.131,.49,.12]);
  asta(P,M.gomma,.013,[-.131,.49,.12],[-.139,.211,.12]);
  C(P,M.nero,.024,.105,-.139,.173,.12);
}

export function statua_busto(P,M){
  const m=M.marmo;
  B(P,M.pietra,.49,.09,.49,0,.045,0);
  B(P,m,.43,.065,.43,0,.1225,0);
  tornio(P,m,[[0,.155],[.2,.155],[.2,.195],[.17,.22],[.145,.25],[.13,.3],[.118,.85],[.14,.89],[.17,.92],[.17,.965],[0,.965]],0,0,0,24);
  B(P,m,.4,.065,.4,0,.995,0);
  tornio(P,m,[[0,0],[.145,0],[.145,.035],[.115,.063],[.11,.105],[.15,.14],[0,.14]],0,1.027,0,18);
  // Spalle, panneggio e collo
  E(P,m,.292,.155,.145,0,1.266,0,0,0,0,16);
  E(P,m,.205,.174,.132,0,1.31,.015,0,0,0,14);
  E(P,m,.086,.154,.086,0,1.464,0,0,-.08,0,12);
  for(let i=0;i<4;i++)
    E(P,m,.205-i*.019,.022,.034,-.025,1.23+i*.039,.119,0,0,-.33,10);
  E(P,m,.13,.177,.14,0,1.656,0,0,0,0,18);
  E(P,m,.108,.122,.106,0,1.593,.049,0,0,0,14);
  E(P,m,.061,.041,.049,0,1.515,.102);
  E(P,m,.022,.062,.032,0,1.64,.146,0,-.21);
  E(P,m,.027,.019,.024,0,1.596,.17);
  for(let s of [-1,1]){
    E(P,m,.023,.046,.025,s*.124,1.626,.005);
    E(P,m,.046,.039,.028,s*.056,1.613,.112);
    E(P,m,.034,.013,.016,s*.048,1.662,.132);
    E(P,m,.046,.013,.02,s*.05,1.684,.125,0,0,s*.12);
    E(P,m,.026,.008,.012,s*.017,1.565,.151,0,0,s*.1);
  }
  E(P,m,.034,.009,.012,0,1.553,.15);
  E(P,m,.143,.118,.145,0,1.739,-.019,0,0,0,14);
  for(let i=0;i<16;i++){
    let a=i*PI/8;
    E(P,m,.035,.047,.034,.119*Math.sin(a),1.746+.023*Math.cos(a*3),.119*Math.cos(a)-.012,a,0,.28,8);
  }
}
