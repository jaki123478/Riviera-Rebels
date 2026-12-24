// villa_moderna · modello 3D di ChatGPT Astra
// astra
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export function villaModerna(){
  const names=["intonaco","pietra","legno","vetro","alluminio","pavimento","acqua","verde","tessuto","luci"];
  const groups={},solidi=[];
  for(const k of [...names,"doorWood","doorMetal"]) groups[k]={p:[],n:[],u:[]};
  const I="intonaco",S="pietra",L="legno",V="vetro",A="alluminio",P="pavimento",W="acqua",G="verde",F="tessuto",H="luci";
  const v=new T.Vector3(),n=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler();
  let triangles=0;
  function add(k,g,x,y,z,rx=0,ry=0,rz=0){
    const b=groups[k],p=g.attributes.position,a=g.attributes.normal,ix=g.index;
    const count=ix?ix.count:p.count;
    triangles+=count/3;
    q.setFromEuler(e.set(rx,ry,rz,"YXZ"));
    for(let i=0;i<count;i++){
      const j=ix?ix.getX(i):i;
      v.fromBufferAttribute(p,j).applyQuaternion(q);
      n.fromBufferAttribute(a,j).applyQuaternion(q).normalize();
      const X=v.x+x,Y=v.y+y,Z=v.z+z;
      b.p.push(X,Y,Z);
      b.n.push(n.x,n.y,n.z);
      const ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z);
      if(ay>=ax&&ay>=az)b.u.push(X,Z);
      else if(ax>=az)b.u.push(Z,Y);
      else b.u.push(X,Y);
    }
    g.dispose();
  }
  function box(k,x,y,z,w,h,d,r=0,ry=0,rx=0,rz=0){
    add(k,r?new RoundedBoxGeometry(w,h,d,1,Math.min(r,w*.45,h*.45,d*.45)):new T.BoxGeometry(w,h,d),x,y,z,rx,ry,rz);
  }
  function cyl(k,x,y,z,rt,rb,h,s=12,rx=0,rz=0){
    add(k,new T.CylinderGeometry(rt,rb,h,s),x,y,z,rx,0,rz);
  }
  function rod(k,x1,y1,z1,x2,y2,z2,r,s=8){
    const d=new T.Vector3(x2-x1,y2-y1,z2-z1),len=d.length();
    const g=new T.CylinderGeometry(r,r,len,s);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));
    add(k,g,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2);
  }
  function solid(x,z,w,d,h){solidi.push({x,z,w,d,h});}
  function wall(k,x,z,w,d,h,y=0){
    box(k,x,y+h/2,z,w,h,d);
    solid(x,z,w,d,y+h);
  }
  function glass(x,z,w,y,h,num,side=false){
    const put=(k,u,v,t,a,b,c)=>side?box(k,x+t,v,z+u,c,b,a):box(k,x+u,v,z+t,a,b,c);
    for(const dy of [.045,h-.045])put(A,0,y+dy,0,w,.09,.135);
    for(let i=0;i<=num;i++){
      const u=-w/2+i*w/num;
      put(A,u,y+h/2,0,.052,h,.12);
    }
    for(let i=0;i<num;i++){
      const u=-w/2+(i+.5)*w/num,t=i%2?.025:-.025;
      put(V,u,y+h/2,t,w/num-.065,h-.18,.018);
      put(A,u+w/num/2-.055,y+h/2,t,.028,h-.16,.045);
      if(i%2===0)put(A,u+w/num/2-.105,y+1.15,t+.055,.025,.32,.035);
    }
  }
  function stone(x,z,w,h,y=0,side=false){
    const rows=Math.ceil(h/.39),hh=h/rows;
    for(let j=0;j<rows;j++){
      let a=-w/2,i=0;
      while(a<w/2-.001){
        const len=Math.min(w/2-a,i===0&&j%2?.64:1.13+((i*7+j*3)%5)*.085);
        const t=.045+((i+j*3)%4)*.006;
        if(side)box(S,x+t/2,y+(j+.5)*hh,z+a+len/2,t,hh-.009,len-.011);
        else box(S,x+a+len/2,y+(j+.5)*hh,z+t/2,len-.011,hh-.009,t);
        a+=len;i++;
      }
    }
  }
  function rail(x,z,w,y,side=false){
    const m=Math.ceil(w/1.48);
    for(let i=0;i<m;i++){
      const u=-w/2+(i+.5)*w/m;
      if(side)box(V,x,y+.55,z+u,.022,1.04,w/m-.018);
      else box(V,x+u,y+.55,z,w/m-.018,1.04,.022);
    }
    for(const [dy,h,d] of [[.055,.11,.08],[1.08,.032,.04]]){
      if(side)box(A,x,y+dy,z,d,h,w);
      else box(A,x,y+dy,z,w,h,d);
    }
  }
  function down(x,y,z){
    cyl(A,x,y,z,.095,.095,.025,12);
    cyl(H,x,y-.016,z,.074,.074,.009,12);
  }

  // Site and paving
  box(G,0,-.17,0,34,.32,28);
  box(P,-1,.035,-2,25,.09,15);
  box(P,-8,.035,9.5,8,.085,9);
  for(let i=0;i<8;i++)box(P,-2.15,.065,5.15+i*1.14,2.1,.13,1.01,.018);
  for(let i=0;i<5;i++)box(P,-8,.085,5.7+i*1.8,7.92,.025,1.78);
  wall(I,-16.78,0,.35,28,1.75);
  wall(I,16.78,0,.35,28,1.75);
  wall(I,0,-13.8,33.3,.35,1.8);
  wall(I,-14.5,13.78,4.2,.35,1.25);
  wall(I,8.05,13.78,17.1,.35,1.25);
  wall(S,-4.05,13.78,1.45,.38,1.45);
  for(const x of [-16.78,16.78])box(S,x,1.79,0,.42,.08,28);
  box(S,0,1.84,-13.8,33.5,.08,.42);
  for(const [x,w] of [[-14.5,4.2],[8.05,17.1]])box(S,x,1.29,13.78,w,.08,.42);
  for(let i=0;i<5;i++){
    const z=5.8+i*1.77;
    for(const x of [-3.48,-.82]){
      box(A,x,.335,z,.115,.56,.115);
      box(H,x,.625,z,.105,.065,.105);
      box(A,x,.675,z,.145,.035,.145);
    }
  }

  // Ground floor
  box(I,-1,.155,-2.3,22.4,.31,12.6,.035);
  box(P,-1,.322,-2.3,22.2,.035,12.4);
  wall(I,-1,-8.4,22.4,.28,3.55,.31);
  wall(I,-12.06,-2.25,.28,12.3,3.55,.31);
  wall(I,-4.16,-2.32,.24,12.1,3.55,.31);
  wall(I,9.98,-6.47,.26,3.75,3.55,.31);
  wall(I,-8.1,-3.4,7.7,.2,3.55,.31);
  wall(I,1.35,-5.55,.18,5.5,3.55,.31);
  wall(I,5.65,-4.7,8.7,.18,3.55,.31);
  wall(I,-3.57,3.76,.94,.33,3.55,.31);
  wall(S,-.3,3.74,2.2,.38,3.55,.31);
  stone(-.3,3.93,2.2,3.55,.31);
  box(I,-2.24,3.49,3.76,1.72,.74,.33);
  for(const x of [-3.095,-1.385])box(A,x,1.725,3.795,.07,2.79,.16);
  box(A,-2.24,3.105,3.795,1.77,.07,.16);
  box(S,-2.24,.185,4.23,2.45,.22,.85,.025);
  box(P,-2.24,.105,4.77,2.7,.15,.45,.018);
  glass(5.35,3.74,9.1,.34,3.4,6);
  glass(9.92,-.48,8.44,.34,3.4,5,true);
  solid(5.35,3.74,9.1,.12,3.74);
  solid(9.92,-.48,.12,8.44,3.74);
  box(A,9.93,2.05,3.74,.17,3.42,.17);
  for(const x of [.85,5.4,9.92])box(A,x,2.04,3.68,.105,3.42,.16);

  // Pivot entrance
  const posPorta=[-3.055,.345,3.79];
  box("doorWood",.8125,1.35,0,1.625,2.7,.092,.012);
  for(let i=0;i<13;i++)box("doorWood",.0625+i*.125,1.35,.052,.118,2.675,.019);
  for(const y of [.22,1.35,2.48]){
    cyl("doorMetal",.012,y,-.061,.026,.026,.15,12);
    box("doorMetal",.056,y,-.053,.105,.11,.018);
  }
  for(const z of [-.115,.115]){
    rod("doorMetal",1.43,.78,z,1.43,1.83,z,.017,12);
    for(const y of [.84,1.77])rod("doorMetal",1.43,y,0,1.43,y,z,.014);
  }
  cyl("doorMetal",1.43,.64,.065,.032,.032,.025,12,Math.PI/2);

  // Garage
  wall(I,-11.63,3.76,.85,.3,3.55,.31);
  wall(I,-4.7,3.76,.92,.3,3.55,.31);
  box(I,-8.17,3.425,3.76,6.1,.87,.3);
  box(A,-8.17,1.65,3.73,6.1,2.68,.13);
  solid(-8.17,3.73,6.1,.15,3);
  for(let i=0;i<18;i++)box(L,-8.17,.413+i*.146,3.811,6.01,.135,.047);
  for(const x of [-11.2,-5.14])box(A,x,1.65,3.85,.065,2.68,.075);
  box(A,-8.17,2.99,3.84,6.12,.075,.09);
  box(A,-8.17,.352,3.85,6.05,.045,.055);
  for(let i=0;i<12;i++)box(L,-11.98+i*.068,2.03,3.96,.044,3.42,.105);

  // Cantilever and upper floor
  box(I,-.6,3.94,-1.55,24.5,.4,14.4,.055);
  box(P,-.6,4.155,-1.55,24.32,.045,14.22);
  box(A,-.6,3.77,5.63,24.28,.045,.045);
  box(A,11.63,3.77,-1.55,.045,.045,14.26);
  for(let i=0;i<10;i++)down(-11.45+i*2.47,3.725,4.74);
  for(let i=0;i<4;i++)down(10.82,3.725,-5.8+i*2.55);
  box(I,-.65,5.82,-7.76,22.9,3.34,.27);
  box(I,-11.96,5.82,-2.15,.28,3.34,11.45);
  box(I,10.66,5.82,-4.85,.28,3.34,5.8);
  box(I,-5.12,5.82,-2,.2,3.34,11.5);
  box(I,2.14,5.82,-2,.2,3.34,11.5);
  box(I,4.1,5.82,-5.6,12.9,3.34,.18);
  box(I,-9.6,5.82,3.57,4.98,3.34,.26);
  stone(-9.6,3.7,4.98,3.34,4.15);
  glass(-6.12,3.57,1.99,4.18,3.25,2);
  glass(-1.5,3.57,7.08,4.18,3.25,5);
  glass(6.43,3.57,8.36,4.18,3.25,5);
  glass(10.62,.8,5.54,4.18,3.25,4,true);
  for(const x of [-5.12,2.14,10.62])box(I,x,5.81,3.57,.23,3.33,.27);
  box(I,-.6,7.62,-1.55,24.5,.4,14.4,.055);
  box(A,-.6,7.84,-1.55,24.35,.055,14.25);
  for(const z of [-8.61,5.51])box(I,-.6,7.955,z,24.46,.24,.18);
  for(const x of [-12.74,11.54])box(I,x,7.955,-1.55,.18,.24,14.3);
  for(const z of [-8.61,5.51])box(A,-.6,8.087,z,24.5,.035,.21);
  for(const x of [-12.74,11.54])box(A,x,8.087,-1.55,.21,.035,14.3);
  for(let i=0;i<27;i++)box(L,-7.08+i*.186,5.8,4.04,.074,3.25,.29,0,-.29);
  for(const y of [4.23,7.36])box(A,-4.66,y,4.03,5.07,.06,.22);
  for(let i=0;i<16;i++)box(L,10.98,5.8,-1.76+i*.21,.28,3.25,.075,0,.26);
  for(const y of [4.23,7.36])box(A,10.98,y,-.18,.23,.06,3.48);
  rail(.12,5.48,22.6,4.18);
  rail(11.45,1.84,7.28,4.18,true);
  rail(-11.18,4.54,1.88,4.18,true);
  for(let i=0;i<8;i++)down(-10.2+i*2.92,7.406,4.78);

  // External staircase
  const rise=4.16/23,run=.315;
  for(let i=0;i<23;i++){
    const z=4.57-i*run,y=(i+1)*rise;
    box(P,-13.78,y-.055,z,1.72,.11,.345,.015);
    box(I,-13.78,y-rise/2-.055,z-.14,1.65,rise,.055);
  }
  for(const x of [-14.45,-13.11]){
    rod(A,x,.055,4.67,x,4.025,-2.49,.085,10);
    for(let i=0;i<23;i+=2){
      const z=4.57-i*run,y=(i+1)*rise;
      rod(A,x,y-.06,z,x,y+1,z,.023);
    }
    rod(A,x,rise+1,4.57,x,4.16+1,-2.36,.034,12);
  }
  box(I,-13.32,4.035,-3.27,2.62,.25,1.55);
  box(P,-13.32,4.17,-3.27,2.62,.03,1.55);
  box(I,-13.76,2.02,-3.86,.24,4.04,.24);
  rail(-14.55,-3.27,1.52,4.18,true);
  rail(-13.32,-3.99,2.48,4.18);
  solid(-13.78,1.1,1.72,7.3,4.16);

  // Living room
  box(P,4.8,.354,-.14,7.1,.025,4.3);
  function sofa(x,z,w){
    box(L,x,.48,z,w,.21,1.08,.055);
    box(F,x,.68,z,w-.08,.26,1.02,.08);
    box(F,x,1.005,z-.43,w,.69,.25,.085);
    for(const s of [-1,1]){
      box(F,x+s*(w/2-.115),.82,z,.23,.6,1.06,.07);
      for(const t of [-1,1])cyl(A,x+s*(w/2-.2),.405,z+t*.39,.027,.035,.14,8);
    }
    for(let i=0;i<3;i++){
      const xx=x-w/2+.24+(i+.5)*(w-.48)/3;
      box(F,xx,.84,z+.08,(w-.51)/3,.17,.77,.055);
      box(F,xx,1.105,z-.255,(w-.52)/3,.57,.19,.055,0,-.14);
    }
  }
  sofa(5.15,-1.13,3.65);
  box(S,5.15,.735,.66,2.04,.105,.89,.045);
  for(const x of [4.45,5.85])box(A,x,.535,.66,.055,.35,.68);
  box(L,5.15,.415,.66,1.63,.045,.65);
  cyl(S,5.45,.88,.68,.155,.105,.2,20);
  box(L,5.9,.61,-4.42,5.5,.47,.45,.025);
  box(A,5.9,1.78,-4.575,2.5,1.41,.075,.025);
  box(V,5.9,1.78,-4.528,2.43,1.34,.014);
  box(S,1.65,1.35,-2.95,.36,2.02,2.7);
  stone(1.65,-1.6,.36,2.02,.34);
  box(L,-1.44,.78,-6.65,4.96,.88,.72);
  box(S,-1.44,1.252,-6.65,5.04,.065,.78,.015);
  for(let i=0;i<8;i++)box(L,-3.61+i*.62,.8,-6.275,.605,.79,.035);
  box(L,-1.42,.78,-4.09,3.73,.88,1.02,.02);
  box(S,-1.42,1.255,-4.09,3.91,.075,1.15,.022);
  for(let i=0;i<3;i++){
    const x=-2.62+i*1.18;
    cyl(A,x,.69,-3.18,.035,.035,.7);
    cyl(A,x,.365,-3.18,.22,.22,.045,16);
    cyl(F,x,1.055,-3.18,.225,.225,.095,20);
    rod(A,x,3.73,-4.05,x,2.48,-4.05,.009);
    cyl(A,x,2.39,-4.05,.085,.205,.2,16);
    cyl(H,x,2.283,-4.05,.18,.18,.015,16);
  }
  box(L,-1.4,1.085,.57,2.75,.095,1.05,.03);
  for(const s of [-1,1])for(const t of [-1,1])
    box(A,-1.4+s*1.12,.715,.57+t*.37,.065,.75,.065);
  for(let i=0;i<3;i++)for(const s of [-1,1]){
    const x=-2.4+i,z=.57+s*.87;
    box(F,x,.805,z,.53,.105,.52,.035);
    box(L,x,1.055,z+s*.24,.53,.5,.055,.02);
    for(const a of [-1,1])for(const b of [-1,1])
      box(A,x+a*.21,.545,z+b*.2,.032,.41,.032);
  }

  // Deck and infinity pool
  box(S,7.8,.085,8.4,15.2,.17,9.75);
  for(let i=0;i<46;i++){
    const z=3.67+i*.207;
    if(z<6.12||z>11.8)box(L,7.8,.202,z,15.15,.064,.198);
    else{
      box(L,1.43,.202,z,2.41,.064,.198);
      box(L,14.22,.202,z,2.29,.064,.198);
    }
  }
  const px=7.85,pz=8.97;
  box(P,px,-1.21,pz,10.45,.18,5.83);
  for(const x of [2.67,13.03]){
    box(P,x,-.485,pz,.17,1.49,5.8);
    box(S,x,.235,pz,.28,.09,5.98,.018);
  }
  box(P,px,-.485,6.14,10.5,1.49,.17);
  box(S,px,.235,6.14,10.6,.09,.29,.018);
  box(P,px,-.54,11.77,10.36,1.36,.13);
  box(S,px,.147,11.77,10.34,.055,.14,.012);
  box(W,px,.166,8.971,10.18,.021,5.58);
  box(W,px,.079,11.853,10.16,.19,.018);
  box(A,px,.045,11.97,10.34,.075,.22);
  box(W,px,.089,11.967,10.16,.012,.17);
  for(let i=0;i<5;i++){
    const top=.075-i*.245;
    box(P,3.01+i*.39,(top-1.11)/2,7.84,.405,top+1.11,3.13,.018);
  }
  for(const z of [6.68,8.97]){
    rod(A,2.49,.23,z,2.49,.91,z,.026,12);
    rod(A,2.49,.91,z,3.08,.91,z,.026,12);
    rod(A,3.08,.91,z,4.42,.035,z,.026,12);
    rod(A,4.42,.035,z,4.42,-.95,z,.026,12);
  }
  solid(px,pz,10.4,5.8,.18);

  // Sun loungers
  function lounger(x,z){
    box(L,x,.44,z,.84,.105,2.15,.025);
    for(const s of [-1,1]){
      box(A,x+s*.365,.335,z,.035,.18,1.91);
      for(const t of [-1,1])box(A,x+s*.365,.326,z+t*.83,.055,.2,.055);
    }
    box(F,x,.556,z+.36,.79,.13,1.38,.045);
    box(F,x,.756,z-.65,.79,.135,.84,.045,0,.54);
    box(F,x,.953,z-.88,.65,.13,.28,.045,0,.54);
    for(const s of [-1,1])rod(A,x+s*.33,.49,z-.95,x+s*.33,.815,z-.78,.018);
  }
  for(const x of [4.2,5.42,8.85,10.07])lounger(x,4.92);
  for(const x of [4.81,9.46]){
    cyl(A,x,.405,5.23,.025,.025,.35);
    cyl(A,x,.249,5.23,.16,.16,.027,16);
    cyl(S,x,.59,5.23,.22,.22,.045,20);
  }

  // Outdoor kitchen
  box(S,14.34,.69,8.86,1.03,.91,4.48,.025);
  box(S,14.34,1.18,8.86,1.17,.09,4.64,.025);
  for(let i=0;i<6;i++){
    const z=7.02+i*.735;
    box(L,13.808,.7,z,.045,.81,.714);
    box(A,13.767,.985,z,.045,.025,.29);
  }
  box(A,14.31,1.24,7.68,.78,.045,1.28,.018);
  for(let i=0;i<12;i++)box(A,14.31,1.277,7.17+i*.093,.72,.027,.022);
  box(A,14.72,1.45,7.68,.065,.42,1.32,.025);
  for(let i=0;i<4;i++)cyl(A,13.765,1.103,7.25+i*.27,.043,.043,.065,12,0,Math.PI/2);
  box(A,14.32,1.232,9.93,.65,.035,.82,.018);
  box(V,14.32,1.253,9.93,.53,.014,.7);
  rod(A,14.69,1.22,9.93,14.69,1.64,9.93,.022,12);
  rod(A,14.69,1.64,9.93,14.35,1.64,9.93,.022,12);
  rod(A,14.35,1.64,9.93,14.35,1.55,9.93,.022,12);
  solid(14.34,8.86,1.17,4.64,1.23);

  // Planting
  let seed=9271;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  function shrub(x,y,z,w,h,d){
    const g=new T.SphereGeometry(1,8,5);
    g.scale(w,h,d);
    add(G,g,x,y,z,0,random()*3,0);
  }
  for(const x of [-15.78,15.83]){
    box(S,x,.21,-2.2,1.25,.42,20.2);
    box(G,x,.435,-2.2,1.12,.05,20.05);
    for(let i=0;i<16;i++){
      const z=-11.6+i*1.23;
      shrub(x,.77,z,.54,.48+random()*.32,.75);
    }
  }
  for(let i=0;i<12;i++)shrub(-13.6+i*2.45,.52,-12.53,1.39,.65+random()*.5,.76);
  function olive(x,z,s){
    cyl(L,x,1.15*s,z,.09*s,.17*s,2.3*s,12);
    for(let i=0;i<5;i++){
      const a=i*2.4,r=(.62+random()*.38)*s;
      const xx=x+Math.cos(a)*r,zz=z+Math.sin(a)*r,yy=(2.35+random()*.75)*s;
      rod(L,x,1.18*s,z,xx,yy,zz,.057*s,8);
      shrub(xx,yy,zz,.86*s,.69*s,.84*s);
    }
    shrub(x,3.1*s,z,.95*s,.72*s,.91*s);
    solid(x,z,.32*s,.32*s,2.3*s);
  }
  olive(-14.55,10.33,1.13);
  olive(13.71,-8.7,1.22);
  olive(5.4,-10.65,.91);
  olive(-6.7,-10.8,.84);
  for(const [x,z] of [[-.06,4.67],[11.52,4.51],[-11.65,5.12]]){
    cyl(S,x,.49,z,.345,.255,.71,20);
    cyl(G,x,.85,z,.302,.302,.025,20);
    for(let i=0;i<11;i++){
      const a=i*2.4,r=.14+random()*.17;
      const g=new T.SphereGeometry(1,6,4);
      g.scale(.068,.34+random()*.23,.045);
      add(G,g,x+Math.sin(a)*r,1.125,z+Math.cos(a)*r,.45+random()*.45,a,0);
    }
  }

  function finish(k){
    const b=groups[k],g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(b.p,3));
    g.setAttribute("normal",new T.Float32BufferAttribute(b.n,3));
    g.setAttribute("uv",new T.Float32BufferAttribute(b.u,2));
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return g;
  }
  if(triangles>44000)throw new RangeError(`villaModerna: ${triangles} triangles`);
  const result={};
  for(const k of names)result[k]=finish(k);
  result.porta={legno:finish("doorWood"),alluminio:finish("doorMetal")};
  result.posPorta=posPorta;
  result.solidi=solidi;
  result.ingresso={x:-2.24,z:4.85,a:Math.PI};
  return result;
}