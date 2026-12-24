// treno · modello 3D di ChatGPT Astra
// astra
import * as T from "three";

export function treno(){
  const {sin,cos,PI,abs,hypot}=Math,H=PI/2;
  const V=(x,y,z)=>new T.Vector3(x,y,z);
  let G,total=0;
  function begin(names){
    G=Object.fromEntries(names.split(" ").map(k=>[k,{p:[],n:[],u:[]}]));
  }
  function finish(){
    const out={};
    for(const [k,d] of Object.entries(G)){
      const g=new T.BufferGeometry();
      for(const [a,b,s] of [["position",d.p,3],["normal",d.n,3],["uv",d.u,2]])
        g.setAttribute(a,new T.Float32BufferAttribute(b,s));
      g.computeBoundingBox();
      g.computeBoundingSphere();
      total+=d.p.length/9;
      out[k]=g;
    }
    return out;
  }
  function tri(k,a,b,c,A,B,C){
    const d=G[k],n=b.clone().sub(a).cross(c.clone().sub(a));
    if(n.lengthSq()<1e-16)return;
    n.normalize();
    const x=abs(n.x),y=abs(n.y),z=abs(n.z);
    for(const [p,q] of [[a,A],[b,B],[c,C]]){
      const m=q||n;
      d.p.push(p.x,p.y,p.z);
      d.n.push(m.x,m.y,m.z);
      if(y>=x&&y>=z)d.u.push(p.x,p.z);
      else if(x>=z)d.u.push(p.z,p.y);
      else d.u.push(p.x,p.y);
    }
  }
  function quad(k,a,b,c,d,A,B,C,D){
    tri(k,a,b,c,A,B,C);tri(k,a,c,d,A,C,D);
  }
  function box(k,x,y,z,w,h,l,r=0){
    const p=[],s=sin(r),c=cos(r);
    for(let i=0;i<8;i++){
      const X=(i&1?1:-1)*w/2,Y=(i&2?1:-1)*h/2,Z=(i&4?1:-1)*l/2;
      p.push(V(x+X,y+Y*c-Z*s,z+Y*s+Z*c));
    }
    for(const [a,b,c,d] of [[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[0,1,5,4],[2,6,7,3]])
      quad(k,p[a],p[b],p[c],p[d]);
  }
  function tube(k,a,b,r,N=8,R=r){
    const t=b.clone().sub(a).normalize(),u=t.clone().cross(abs(t.y)<.9?V(0,1,0):V(1,0,0)).normalize(),v=t.clone().cross(u);
    const dir=i=>u.clone().multiplyScalar(cos(i*2*PI/N)).addScaledVector(v,sin(i*2*PI/N));
    for(let i=0;i<N;i++){
      const m=dir(i),n=dir(i+1),p=a.clone().addScaledVector(m,r),q=a.clone().addScaledVector(n,r),s=b.clone().addScaledVector(n,R),t=b.clone().addScaledVector(m,R);
      quad(k,p,q,s,t,m,n,n,m);
      tri(k,a,q,p);tri(k,b,t,s);
    }
  }
  function rod(k,x,y,z,X,Y,Z,r,n=8){
    tube(k,V(x,y,z),V(X,Y,Z),r,n);
  }
  function round(k,x,y,z,w,h,l,r,N=3){
    r=Math.min(r,w/2,h/2);
    const a=[];
    for(let j=0;j<4;j++)for(let i=0;i<=N;i++){
      const t=(j+i/N)*H,s=cos(t),c=sin(t);
      a.push([x+(j===0||j===3?1:-1)*(w/2-r)+r*s,y+(j<2?1:-1)*(h/2-r)+r*c,V(s,c,0)]);
    }
    for(let i=0;i<a.length;i++){
      const [X,Y,m]=a[i],[U,W,n]=a[(i+1)%a.length];
      const p=V(X,Y,z-l/2),q=V(U,W,z-l/2),b=V(U,W,z+l/2),c=V(X,Y,z+l/2);
      quad(k,p,q,b,c,m,n,n,m);
      tri(k,V(x,y,z-l/2),q,p);tri(k,V(x,y,z+l/2),c,b);
    }
  }
  function panel(k,s,x,y,z,h,l,r=.08,depth=.015){
    const a=[];
    r=Math.min(r,h/2,l/2);
    for(let j=0;j<4;j++)for(let i=0;i<=3;i++){
      const t=(j+i/3)*H;
      a.push([y+(j===0||j===3?1:-1)*(h/2-r)+r*cos(t),z+(j<2?1:-1)*(l/2-r)+r*sin(t)]);
    }
    for(let i=0;i<a.length;i++){
      const [Y,Z]=a[i],[U,W]=a[(i+1)%a.length];
      const p=V(s*x,Y,Z),q=V(s*x,U,W),b=V(s*(x-depth),U,W),c=V(s*(x-depth),Y,Z);
      if(s>0){tri(k,V(s*x,y,z),p,q);quad(k,p,c,b,q)}
      else{tri(k,V(s*x,y,z),q,p);quad(k,q,b,c,p)}
    }
  }
  function car(motor){
    begin("carrozzeria fascia vetro nero grigio sedili luci");
    const L=motor?25:24,rear=-L/2+.24,end=motor?9.25:L/2-.24;
    const mid=(rear+end)/2,len=end-rear;
    const white="carrozzeria",blue="fascia",black="nero",gray="grigio",glass="vetro";
    // Scocca e imperiale
    round(white,0,1.235,mid,2.83,.77,len,.17,4);
    box(gray,0,1.075,mid,2.58,.13,len);
    box(white,0,3.045,mid,2.81,.27,len);
    const roof=[];
    for(let i=0;i<=20;i++){
      const t=PI*i/20;
      roof.push([1.405*cos(t),3.12+.55*sin(t),V(cos(t)/1.405,sin(t)/.55,0).normalize()]);
    }
    for(let i=0;i<20;i++){
      const [x,y,a]=roof[i],[X,Y,b]=roof[i+1];
      quad(white,V(x,y,rear),V(X,Y,rear),V(X,Y,end),V(x,y,end),a,b,b,a);
      tri(white,V(0,3.12,rear),V(X,Y,rear),V(x,y,rear));
      tri(white,V(0,3.12,end),V(x,y,end),V(X,Y,end));
    }
    box(white,0,3.115,mid,2.77,.035,len);
    const doors=[-7.45,motor?6.55:7.45];
    const intervals=[[rear,doors[0]-.84],[doors[0]+.84,doors[1]-.84],[doors[1]+.84,end]];
    for(const s of [-1,1]){
      box(blue,s*1.413,1.415,mid,.022,.265,len);
      box(gray,s*1.383,.945,mid,.038,.115,len);
      box(black,s*1.398,3.015,mid,.025,.065,len);
      box(blue,s*1.398,3.105,mid,.024,.065,len);
      for(const [a,b] of intervals){
        const N=Math.max(1,Math.round((b-a)/1.79)),step=(b-a)/N;
        for(let i=0;i<N;i++){
          const z=a+(i+.5)*step,w=step-.165;
          box(black,s*1.386,2.275,z,.047,.105+1.205,step);
          // Apertura passante
          const d=G[black];
          d.p.length-=108;d.n.length-=108;d.u.length-=72;
          box(black,s*1.387,1.705,z,.05,.19,step);
          box(black,s*1.387,2.85,z,.05,.15,step);
          for(const j of [-1,1])
            box(black,s*1.387,2.2875,z+j*(step-.165/2)/2,.05,.975,.0825);
          panel(glass,s,1.414,2.2875,z,1.015,w+.035,.105,.018);
          for(const j of [-1,1]){
            box(gray,s*1.415,2.2875,z+j*w/2,.012,.825,.021);
            box(gray,s*1.415,2.2875+j*.4875,z,.012,.018,w-.145);
          }
          box(white,s*1.331,1.68,z,.085,.15,step);
        }
      }
      // Porte a doppia anta
      for(const z of doors){
        box(black,s*1.354,2.055,z,.09,2.055,1.68);
        for(const j of [-1,1]){
          const Z=z+j*.397;
          box(blue,s*1.401,2.045,Z,.035,1.98,.775);
          panel(black,s,1.422,2.38,Z,1.095,.585,.105,.018);
          panel(glass,s,1.425,2.38,Z,.995,.495,.08,.008);
          box(gray,s*1.424,1.185,Z,.009,.025,.73);
          box(black,s*1.423,1.535,Z+j*.29,.012,.16,.07);
          panel("luci",s,1.425,1.55,Z+j*.29,.045,.045,.022,.006);
        }
        box(gray,s*1.376,1.026,z,.095,.07,1.69);
        box(black,s*1.412,2.045,z,.022,2.01,.026);
        box("luci",s*1.409,3.075,z,.028,.045,.29);
      }
      // Sedili e rivestimenti interni
      for(let z=rear+.78;z<end-.3;z+=.91){
        if(doors.some(d=>abs(z-d)<1.17))continue;
        const f=z<mid?1:-1;
        for(const x of [.57,1.043]){
          box("sedili",s*x,1.565,z,.437,.125,.455);
          box("sedili",s*x,1.92,z-f*.22,.438,.735,.105,-f*.115);
          box("sedili",s*x,2.27,z-f*.263,.34,.155,.13,-f*.115);
        }
        box(gray,s*.805,1.355,z,.11,.34,.22);
      }
      box(gray,s*.99,2.93,mid,.58,.055,len-.12);
      box("luci",s*.605,3.005,mid,.07,.037,len-.2);
    }
    // Intercomunicanti
    for(const f of motor?[-1]:[-1,1]){
      const z=f<0?rear:end;
      round(white,0,2.19,z-f*.045,2.79,2.69,.09,.28,4);
      round(black,0,2.12,z+f*.092,1.51,2.34,.19,.16,3);
      round(gray,0,2.12,z+f*.194,1.285,2.19,.035,.115,3);
      round(black,0,2.12,z+f*.218,1.15,2.095,.028,.105,3);
      box(gray,0,.81,z+f*.1,.38,.19,.25);
      for(const s of [-1,1]){
        box(black,s*.945,2.12,z+f*.012,.065,1.99,.04);
        box("luci",s*1.12,1.68,z+f*.025,.145,.12,.045);
      }
    }
    // Equipaggiamento sottocassa
    const equipment=[[-5.65,1.6,.47],[-3.63,2.18,.54],[-1.2,2.3,.52],[1.23,2.23,.57],[3.58,2.16,.47],[5.53,1.48,.5]];
    for(const [z,l,h] of equipment){
      round(gray,0,.865-h/2,z,2.26,h,l,.065,2);
      for(const s of [-1,1]){
        box(black,s*1.135,.66,z,.024,.28,l-.14);
        box(gray,s*1.15,.66,z,.022,.25,l-.19);
        for(let j=0;j<4;j++)
          box(black,s*1.166,.59+j*.045,z-.18,.016,.018,l*.48);
        box(gray,s*1.168,.665,z+l*.33,.018,.105,.042);
      }
    }
    for(const s of [-1,1]){
      rod(black,s*.88,.79,-6.45,s*.88,.79,6.45,.065,8);
      box(gray,s*1.22,.835,mid,.1,.12,len-.1);
    }
    // Climatizzazione e canaline
    for(const z of [-5.3,3.65]){
      round(gray,0,3.765,z,1.97,.335,3.35,.115,4);
      round(white,0,3.905,z,1.84,.105,3.23,.05,2);
      for(const s of [-1,1]){
        box(black,s*.986,3.78,z,.022,.135,2.94);
        for(let j=0;j<3;j++)
          box(gray,s*1.002,3.73+j*.05,z,.015,.017,2.96);
        const Z=z+s*.79;
        rod(black,0,3.947,Z,0,3.973,Z,.565,20);
        for(let j=-4;j<=4;j++)
          box(gray,j*.112,3.985,Z,.025,.022,2*Math.sqrt(.55*.55-(j*.112)**2));
      }
    }
    for(const s of [-1,1]){
      box(gray,s*.61,3.635,mid,.15,.13,len-.65);
      box(black,s*.61,3.705,mid,.065,.028,len-.68);
    }
    if(motor){
      // Cabina rastremata e parabrezza curvo
      const rows=[
        [.83,1.19,11.86, .23,gray],
        [1.01,1.325,12.19,.33,white],
        [1.32,1.39,12.43,.43,blue],
        [1.59,1.405,12.45,.46,white],
        [1.86,1.394,12.375,.49,black],
        [1.975,1.37,12.30,.52,glass],
        [2.91,1.302,11.595,.54,black],
        [3.045,1.277,11.46,.52,white],
        [3.32,1.17,11.08,.46,white],
        [3.535,.91,10.64,.35,white],
        [3.65,.53,10.16,.23,white],
        [3.67,.04,9.76,.04,white]
      ];
      const N=24;
      function nose(j,i){
        const [y,w,z,d]=rows[j],t=(i/N-.5)*PI;
        return V(w*sin(t),y,z-d*(1-cos(t)));
      }
      function normal(j,i){
        const a=nose(j,Math.min(N,i+1)).sub(nose(j,Math.max(0,i-1)));
        const b=nose(Math.min(rows.length-1,j+1),i).sub(nose(Math.max(0,j-1),i));
        return a.cross(b).normalize();
      }
      for(let j=0;j<rows.length-1;j++){
        for(let i=0;i<N;i++){
          const k=j===5&&(i<4||i>=N-4||i===11||i===12)?black:rows[j][4];
          quad(k,nose(j,i),nose(j,i+1),nose(j+1,i+1),nose(j+1,i),
            normal(j,i),normal(j,i+1),normal(j+1,i+1),normal(j+1,i));
        }
        for(const s of [-1,1]){
          const i=s<0?0:N,a=nose(j,i),b=nose(j+1,i);
          const side=(q)=>{
            const y=rows[q][0];
            return V(s*(y<=3.12?1.405:1.405*Math.sqrt(Math.max(0,1-((y-3.12)/.55)**2))),y,end);
          };
          const c=side(j+1),d=side(j);
          const k=j===5?glass:j===4||j===6?black:rows[j][4];
          if(s>0)quad(k,d,c,b,a);
          else quad(k,a,b,c,d);
          if(j===5){
            const A=a.clone().lerp(d,.57),B=b.clone().lerp(c,.57);
            rod(black,A.x,A.y,A.z,B.x,B.y,B.z,.042,8);
          }
        }
      }
      for(let i=0;i<N;i++){
        tri(gray,V(0,.83,end),nose(0,i+1),nose(0,i));
        tri(white,V(0,3.67,end),nose(11,i),nose(11,i+1));
      }
      for(const s of [-1,1]){
        tri(gray,V(0,.83,end),V(s*1.405,.83,end),nose(0,s<0?0:N));
        const X=s*.955;
        round(black,X,1.649,12.322,.59,.22,.115,.09,4);
        round("luci",X,1.659,12.389,.455,.12,.04,.055,4);
        round("luci",s*1.088,1.475,12.324,.135,.075,.075,.034,3);
        rod(black,s*.235,1.995,12.326,s*.81,2.594,11.789,.018,7);
        rod(black,s*.625,2.415,11.956,s*1.005,2.789,11.572,.022,7);
        box(gray,s*1.16,.93,11.23,.14,.24,1.15);
        box(black,s*.7,1.84,10.77,.5,.21,.65);
      }
      round(gray,0,1.085,12.285,1.07,.42,.29,.135,4);
      round(black,0,1.08,12.446,.895,.31,.095,.105,4);
      box(gray,0,1.08,12.496,.035,.255,.008);
      round(black,0,3.257,11.159,.48,.115,.09,.055,3);
      round("luci",0,3.26,11.211,.35,.075,.023,.032,3);
      round(gray,0,3.765,-.78,1.61,.205,2.43,.08,3);
      for(const s of [-1,1]){
        rod(gray,s*.48,3.835,-1.45,s*.48,4.055,-1.45,.085,10);
        rod(black,s*.48,4.055,-1.45,s*.48,4.095,-1.45,.112,10);
      }
    }
    return finish();
  }
  const motrice=car(true),carrozza=car(false);
  // Carrello
  begin("grigio nero");
  for(const z of [-1.25,1.25]){
    rod("grigio",-1.115,.43,z,1.115,.43,z,.095,12);
    for(const s of [-1,1]){
      rod("nero",s*.675,.43,z,s*.815,.43,z,.43,24);
      rod("grigio",s*.815,.43,z,s*.842,.43,z,.351,20);
      rod("nero",s*.842,.43,z,s*.856,.43,z,.285,16);
      rod("grigio",s*.856,.43,z,s*.925,.43,z,.15,12);
      round("grigio",s*1.02,.475,z,.245,.31,.38,.065,3);
      rod("nero",s*1.135,.46,z,s*1.185,.46,z,.127,12);
      rod("grigio",s*1.185,.46,z,s*1.204,.46,z,.084,10);
      for(const j of [-1,1]){
        const Z=z+j*.28;
        rod("nero",s*1.015,.48,Z,s*1.015,.735,Z,.095,8);
        for(let i=0;i<3;i++)
          rod("grigio",s*1.015,.5+i*.078,Z,s*1.015,.53+i*.078,Z,.114,8);
      }
    }
  }
  for(const s of [-1,1]){
    round("grigio",s*1.013,.747,0,.23,.19,3.22,.055,3);
    rod("nero",s*.935,.69,0,s*.935,.93,0,.295,16);
    rod("grigio",s*.935,.91,0,s*.935,.965,0,.32,16);
    rod("grigio",s*1.09,.4,-.79,s*1.09,.71,.67,.045,8);
    box("nero",s*.72,.41,0,.36,.33,.79);
  }
  box("grigio",0,.67,0,1.98,.245,.52);
  const carrello=finish();
  // Pantografo articolato
  begin("grigio nero");
  for(const s of [-1,1]){
    box("grigio",s*.455,.065,0,.105,.13,1.75);
    for(const j of [-1,1]){
      rod("nero",s*.455,0,j*.63,s*.455,.215,j*.63,.085,10);
      rod("grigio",s*.455,.205,j*.63,s*.455,.245,j*.63,.105,10);
    }
    rod("grigio",s*.365,.245,-.68,s*.365,.91,.72,.049,10);
    rod("grigio",s*.365,.91,.72,s*.285,1.63,-.31,.037,10);
    rod("nero",s*.365,.31,-.59,s*.365,.72,.26,.025,8);
    rod("grigio",s*.285,1.63,-.31,s*.285,1.725,-.31,.032,8);
    for(const j of [-1,1]){
      rod("grigio",s*.705,1.758,-.31+j*.125,s*.925,1.61,-.31+j*.125,.023,8);
      rod("grigio",s*.285,1.69,-.31,s*.48,1.735,-.31+j*.125,.022,8);
    }
  }
  rod("grigio",-.49,.245,-.68,.49,.245,-.68,.064,12);
  rod("nero",-.43,.91,.72,.43,.91,.72,.062,12);
  rod("grigio",-.36,1.63,-.31,.36,1.63,-.31,.043,10);
  for(const j of [-1,1]){
    box("grigio",0,1.733,-.31+j*.125,1.44,.046,.069);
    box("nero",0,1.77,-.31+j*.125,1.43,.035,.06);
  }
  const pantografo=finish();
  if(total>38000)throw new RangeError(`treno: ${total} triangles`);
  return {motrice,carrozza,carrello,pantografo,misure:{motriceL:25,carrozzaL:24,passoCarrelli:17}};
}