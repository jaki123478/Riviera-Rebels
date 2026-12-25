import * as T from 'three'
import {Batch,TAU,texture,seeded,V} from './geo.js'
import {roadMaterial,cityGlow} from './light.js'
import {D,N,S,XL,stops} from './free.js'
import {clamp} from './race.js'
import {DISEGNI,PARCHI,DIETRO,PORTONE,VUOTO} from './isolati.js'
import {ALBERI} from './villadati.js'
import {villa,bocce} from './villa.js'
import {parcoGiochi} from './dola_parco_giochi.js'
import {Shell,sagomaPalazzo,grounded,SHOP} from './facades.js'
import {botteghe,dividi} from './botteghe.js'
import {tetti,PALME} from './tetti.js'
import {HALF} from './rooms.js'
import {tagliati,VARCHI,PALMEB,YACHT,quotaBaia,suBaia} from './baia.js'
import {ANGOLO,ROTONDE,SPIGOLO,tonda,strisce,semaforo,cedente} from './incroci.js'
import {lastra,spicchio,asfalto,spigoli} from './bordi.js'
import {rotonde} from './rotonde.js'
import {gruPorto,container} from './dola_gru_porto.js'
import {bancarella} from './dola_mercatino.js'
import {faro} from './dola_faro.js'
import {montaVillaModerna} from './montavilla.js'
import {scogliera} from './scogliera.js'
import {segnali as posaSegnali} from './segnali.js'
import {affissioni} from './affissioni.js'
import {insegne} from './insegne.js'
import {altalene} from './altalene.js'
import {aquiloni} from './aquiloni.js'
import {piccioni} from './piccioni.js'
import {palms,strewn} from './palms.js'
import {furnish} from './furniture.js'
import {country} from './country.js'
import {fleet} from './boats.js'
import {barcaVela,gommone} from './dola_barca_vela.js'
import {mergeGeometries as unisciBarche} from 'three/addons/utils/BufferGeometryUtils.js'
import {SEA as livelloOrmeggio} from './water.js'
import {jetty} from './rideshop.js'
import {JETTY} from './rides.js'
import {TERRAZZA,RUOTA} from './lungomare.js'
import {terrazza,lungomare} from './salalungomare.js'
import {MOLO} from './ottovolante.js'
import {montagneRusse} from './salaottovolante.js'
import {kartodromo} from './salakart.js'
import {lineaTreno} from './salatrenino.js'
import {traghettoVivo} from './salatraghetto.js'
import {sullaRotta} from './porti.js'
import {lunapark} from './lunapark.js'
import {marevivo} from './marevivo.js'
import {spiaggiaviva} from './spiaggiaviva.js'
import {ingombri,pratoPieno} from './giostra.js'
import {EXITS,GAP,PORTA} from './hills.js'
import {plazaAt,GATES,LAMPS,place} from './distributori.js'
import {SCALO,VIA,QUOTA} from './aeroporto.js'
import {elicottero} from './dola_elicottero.js'
import {felled,park as openPark,ground,taken,carve,roomsIn} from './solid.js'

const black=0x25272a,cream=0xffe6bc
/** palme con la funzione che ogni fotogramma tiene solo quelle in vista */
function placeTrees(group,trees,more=[]){const tick=[palms(group,trees),...more];group.userData.cull=(cam,all)=>tick.forEach(f=>f(cam,all))}
/** lampione stradale: palo rastremato, braccio curvo, armatura a LED (led raccoglie i vetri accesi di notte) */
// chiarore dei lampioni a terra: un alone morbido sotto ogni lampada, acceso di notte
const pools=[]
function glowPools(group){
 const m=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{k:{value:0}},vertexShader:'varying vec2 u;varying float d;void main(){u=uv*2.-1.;vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);d=-p.z;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 u;varying float d;uniform float k;void main(){float r=length(u);if(r>1.)discard;float a=pow(1.-r,1.7)*k*exp(-d*.004);gl_FragColor=vec4(vec3(1.,.8,.58)*a,1.);}'})
 // due fasce: una sulla strada, l'altra più alta sul marciapiede dietro al palo
 const g=new T.BufferGeometry(),P=[],U=[],H=10.5,E=-2.8;for(const [a,b,y] of [[-H,E,.29],[E,H,.03]])for(const [x,z] of [[-H,a],[-H,b],[H,b],[-H,a],[H,b],[H,a]]){P.push(x,y,z);U.push(x/H/2+.5,z/H/2+.5)}
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));const q=new T.InstancedMesh(g,m,pools.length),o=new T.Matrix4()
 pools.forEach(([x,y,z,a],i)=>q.setMatrixAt(i,o.makeRotationY(a).setPosition(x,y,z)));pools.length=0;q.computeBoundingSphere();q.renderOrder=2
 q.onBeforeRender=()=>{m.uniforms.k.value=Math.max(0,cityGlow.value-.5)*.24};group.add(q);return q
}
function lamp(b,x,y,z,dx,dz,led=b){
 pools.push([x+dx*3.4,Math.max(0,y-.2),z+dz*3.4,Math.atan2(dx,dz)])
 const c=0x33383a
 b.tube([x,y,z],[x,y+.9,z],.13,.11,c,8);b.tube([x,y+.9,z],[x,y+5.9,z],.075,.055,c,8);b.box(x,y+.03,z,.36,.06,.36,c)
 let p=[x,y+5.9,z];for(let i=1;i<=5;i++){const a=i/5*Math.PI/2,q=[x+dx*(1-Math.cos(a))*1.3,y+5.9+Math.sin(a)*1.05,z+dz*(1-Math.cos(a))*1.3];b.tube(p,q,.05,.045,c,6);p=q}
 b.tube(p,[x+dx*1.75,y+6.97,z+dz*1.75],.045,.04,c,6)
 b.box(x+dx*2.05,y+6.97,z+dz*2.05,Math.abs(dx)>.5?.86:.3,.1,Math.abs(dx)>.5?.3:.86,0x4b5052)
 led.box(x+dx*2.08,y+6.905,z+dz*2.08,Math.abs(dx)>.5?.62:.2,.03,Math.abs(dx)>.5?.2:.62,0xfff0d2)
}
/** lampioni della città: uno per posto, si possono abbattere. Restituisce la funzione che li fa cadere */
function posts(group,list,bulb,pool){
 const b=new Batch(),l=new Batch();lamp(b,0,0,0,0,1,l);pools.length=0
 const A=new T.InstancedMesh(b.make().geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.55,side:T.DoubleSide}),list.length),B=new T.InstancedMesh(l.make().geometry,bulb,list.length)
 const o=new T.Matrix4(),q=new T.Quaternion(),y=new T.Quaternion(),v=V(0,0,0),one=V(1,1,1),up=V(0,1,0),down=new Map()
 const put=(i,th,dx=0,dz=1)=>{const p=list[i];y.setFromAxisAngle(up,p.a);q.setFromAxisAngle(v.set(dz,0,-dx),th).multiply(y);o.compose(v.set(p.x,.2+(th>.1?.06:0),p.z),q,one);A.setMatrixAt(i,o);B.setMatrixAt(i,th>.3?o.makeScale(0,0,0):o)}
 list.forEach((p,i)=>put(i,0));for(const m of [A,B]){m.frustumCulled=false;group.add(m)}A.castShadow=A.receiveShadow=true
 const index=new Map(list.map((p,i)=>[Math.round(p.x*10)+','+Math.round(p.z*10),i])),keep=[]
 return ()=>{
  let any=false
  for(const [k,f] of felled){const i=index.get(k);if(i==null||f.t>3&&down.has(k))continue
   if(!down.has(k)){pool.getMatrixAt(i,keep[i]=new T.Matrix4());pool.setMatrixAt(i,new T.Matrix4().makeScale(0,0,0));pool.instanceMatrix.needsUpdate=true;down.set(k,i)}
   // cade accelerando, rimbalza una volta e resta a terra piegato
   const t=f.t*(1.05+Math.min(1,f.k/25)),E=1.5,th=t<1?E*t*t:E-.16*Math.abs(Math.sin((t-1)*7))*Math.exp(-(t-1)*4);put(i,th,f.dx,f.dz);any=true}
  for(const [k,i] of down)if(!felled.has(k)){put(i,0);pool.setMatrixAt(i,keep[i]);pool.instanceMatrix.needsUpdate=true;down.delete(k);any=true}
  if(any)A.instanceMatrix.needsUpdate=B.instanceMatrix.needsUpdate=true
 }
}
function asphalt(group,vertices,uv){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.computeVertexNormals()
 const mesh=new T.Mesh(g,roadMaterial())
 mesh.receiveShadow=true;group.add(mesh)
}
export function city(group,renderer){
 const boats=[],poles=[],segnali=[];let j0=0
 const r=seeded(1327),b=new Batch(),f=new Shell(),muri=new Shell(),negozi=[],centri=[],angoli=[],giardini=[],pave=new Batch(),led=new Batch(),trees=[],lights=[new Batch(),new Batch()]
 const mark=(x,z,w,d,c=0xffebce,y=.024)=>b.quad([x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],c)
 const road=new T.Mesh(asfalto(),roadMaterial())
 road.position.set(XL/2,0,(S+N)/2);road.rotation.x=-Math.PI/2;road.receiveShadow=true;group.add(road)
 for(let x=XL;x<=0;x+=D)for(let z=N;z<=S;z+=D){
   if(x<0&&z<S){
     const u=x+D/2,v=z+D/2,gap=D-24
     lastra(b,u,v,gap/2,ANGOLO,-.001,.229,0xa5a29b)
     const fuel=plazaAt(u,v)
     if(fuel){ // stazione di servizio: solo il marciapiede attorno, con i passi carrabili sul davanti
      const h=(gap-.7)/2,k=44.4,w=(X0,X1,Z0,Z1)=>{const [a,c]=place(fuel,(X0+X1)/2,(Z0+Z1)/2);pave.box(a,.24,c,Z1-Z0,.05,X1-X0,0xb9b1a6)};const o=h-ANGOLO+.35;w(-o,o,-h,-k);w(-h,-k,-k,k);w(k,h,-k,k);let X=-o;for(const [a,c] of [...(fuel.gates||GATES),[o,o]]){w(X,a,k,h);X=c}for(const [i,[p,q]] of [[1,1],[-1,1],[-1,-1],[1,-1]].entries())spicchio(pave,u+p*o,v+q*o,h-o,i*Math.PI/2,.265,0xb9b1a6)
      for(const [X,Z] of fuel.lamps||LAMPS){const [a,c]=place(fuel,X,Z),[e,g]=place(fuel,X,Z+(Z>0?-1:1));const p={x:a,z:c,dx:e-a,dz:g-c};p.a=Math.atan2(p.dx,p.dz);poles.push(p)}
      for(const [X,Z,s,y=.3] of fuel.palms||[]){const [a,c]=place(fuel,X,Z);trees.push([a,y,c,s,X*3.1+Z])}
      if(fuel.kind==='isolato'){ // sagome lontane dei sei palazzi
       const s=fuel.dir,B=(X,Z,w,d,y,h,st)=>sagomaPalazzo(f,b,u-s*Z,v+s*X,d,w,y,h,st,(fuel.k*7+st*3)%13),G=(x0,x1,z0,z1)=>b.box(u-s*(z0+z1)/2,2.5,v+s*(x0+x1)/2,z1-z0,4.4,x1-x0,0x8f8574)
       DISEGNI[fuel.n].palazzi.forEach(([st,h,X,Z,W,P,g],i)=>{const w=(g%2?P:W)-1.5,d=(g%2?W:P)-1.5;B(X,Z,w,d,4.9,h-5.9,st);if(i&&i===DISEGNI[fuel.n].scuola){G(X-w/2,VUOTO.x0,Z-d/2,Z+d/2);G(VUOTO.x0,X+w/2,Z-d/2,VUOTO.z0)}else if(i)G(X-w/2,X+w/2,Z-d/2,Z+d/2);else{G(X-w/2,PORTONE-3.7,Z-d/2,Z+d/2);G(PORTONE+3.7,X+w/2,Z-d/2,Z+d/2);G(PORTONE-3.7,PORTONE+3.7,Z-d/2,DIETRO-11.4)}})
      }
      r()}else{
     lastra(pave,u,v,gap/2-.35,ANGOLO-.35,.215,.265,0xb9b1a6)
     r();const park=PARCHI.some(([a,c])=>a===u&&c===v)
     if(park){
       // giardino pubblico di Astra (villa.js); sotto resta un prato semplice per chi guarda da lontano; i 64 numeri a caso tengono uguale il resto della città
       b.box(u,.24,v,92,.14,92,0x3b4a26)
       const own=[]
       for(const [x,z,k,s] of ALBERI)if(!k){trees.push([u+x,.34,v+z,s,x+z*2]);own.push([u+x,v+z,.25*s])}for(let j=0;j<64;j++)r()
       if(u===-310&&v===-682){
         const {altalena,perni,solidi,...parti}=parcoGiochi()
         const colori={gomma:0x438e78,legno:0xb97942,acciaio:0xb8c3cc,giallo:0xffc329,blu:0x2679ce,rosso:0xe54736,corda:0xdfba81,nero:0x292d32}
         const materiali={},giochi=new T.Group()
         giochi.position.set(u+15,.37,v+9)
         for(const [k,color] of Object.entries(colori))materiali[k]=new T.MeshStandardMaterial({color,roughness:k==='acciaio'?.35:.78,metalness:k==='acciaio'?.65:0})
         for(const [k,g] of Object.entries(parti)){
           const mesh=new T.Mesh(g,materiali[k])
           mesh.receiveShadow=true
           mesh.castShadow=k==='legno'
           giochi.add(mesh)
         }
         // i sedili dell'altalena li muove altalene.js
         group.userData.dondolo={perni,base:giochi.position.toArray(),mesh:Object.entries(altalena).map(([k,g])=>{const mesh=new T.InstancedMesh(g,materiali[k],perni.length);mesh.receiveShadow=true;giochi.add(mesh);return mesh})}
         group.add(giochi)
         openPark(u,v,own,solidi)
       }else openPark(u,v,own,ingombri(u,v))
     }else{
       const halls=roomsIn(u,v),free=(side,z,m)=>!halls.some(p=>p.dir===-side&&Math.abs(z-p.z)<9.4+m),seme=Math.abs(Math.round(u*3+v*5))
       for(const [cx,cz,hx,hz] of carve(u,v,43.5)){b.box(cx,2.58,cz,hx*2,4.7,hz*2,0x8f897f)}
       for(const p of halls)b.box((p.x0+p.x1)/2,4.72,p.z,12.2,.42,19,0x8f897f)
       // piano terra: botteghe vere una accanto all'altra (botteghe.js), pilastri d'angolo in pietra e cornicione
       for(const side of [-1,1]){
         for(let j=-4;j<=4;j++)for(const axis of [0,1])if(axis||free(side,v+j*9.67,0)){r();r();r()}
         for(const axis of [0,1]){
          let z0=(axis?u:v)-43.5;const tagli=axis?[]:halls.filter(p=>p.dir===-side).map(p=>p.z).sort((a,b)=>a-b)
          for(const e of [...tagli,null]){const z1=e==null?(axis?u:v)+43.5:e-HALF-.05
           for(const [c,w,k] of dividi(z0,z1,seme+side*11+axis*29+Math.round(z0))){const nx=axis?0:side,nz=axis?side:0,X=axis?c:u+side*44.62,Z=axis?v+side*44.62:c;negozi.push([X,Z,nx,nz,w,k]);muri.wall(X,.24,Z,nx,nz,w,4.48,SHOP,0xb7a68c,k*3.1+j0++%7,w,4.48);centri.push([X,Z])}
           z0=e==null?0:e+HALF+.05}
         }
         for(const s of [-1,1])b.box(u+side*44.2,2.5,v+s*44.2,1.5,4.6,1.5,0xc9bfae)
         for(const [o,h,y] of [[.62,.2,4.86],[.36,.22,4.66]]){b.box(u+side*44.55,y,v,o*2,h,89.1+o*2,0xd9cfbe);b.box(u,y,v+side*44.55,89.1+o*2,h,o*2,0xd9cfbe)}
       }
       pave.box(u,4.97,v,88.6,.06,88.6,0x8d877d)
       // un cartellone ogni tre isolati, di sbieco verso l'incrocio
       const ia=Math.round((u-XL)/D),ib=Math.round((v-N)/D);if((ia*7+ib*5+ia*ib)%5<2){const [e,q]=[[1,1],[-1,1],[1,-1],[-1,-1]][(ia+ib*3)%4];angoli.push([u+e*42.2,5,v+q*42.2,Math.atan2(e,q)])}
       // giardino pensile di Astra (tetti.js); i 24 numeri a caso tengono uguale il resto della città
       giardini.push([u,v]);for(const [x,z,s] of PALME)trees.push([u+x,5.2,v+z,s+(x*7+z*3+u)%11*.012,u+x*3.1+z]);for(let i=0;i<24;i++)r()
     }}
   }

   for(let axis=0;axis<2;axis++){
     if(axis?x===0:z===S)continue
     const line=(u,v,w,d,c)=>axis?mark(x+v,z+u,d,w,c):mark(x+u,z+v,w,d,c)
     // le righe cominciano dopo le strisce, più indietro davanti alle rotatorie
     const fine=[tonda(x,z)?23:17.4,axis?tonda(x+D,z)?23:17.4:tonda(x,z+D)?23:17.4]
     for(const s of [-1,1]){
       line(s*.181,(fine[0]+D-fine[1])/2,.137,D-fine[0]-fine[1],0xe9e4d6)
       line(s*11.54,D/2,.146,D-36)
       for(let n=0;n<10;n++){const q=19+n*9.5;if(q-2.3>=fine[0]-.8&&q+2.3<=D-fine[1]+.8)line(s*5.94,q,.161,4.55)}
       const st=s>0?strisce(x,z):D-(axis?strisce(x+D,z):strisce(x,z+D));for(let n=-11;n<=11;n++)line(n*1.204,st,.61,2.4)
       for(let n=0;n<4;n++){
         const a=24+n*25
         const t=[axis?x+a:x+13.8*s,.21,axis?z+13.8*s:z+a,.8+r()*.54,r()*6]
         if(!taken(t[0],t[2]))trees.push(t)
       }
       if(taken(axis?x+42:x+12.6*s,axis?z+12.6*s:z+42));
       else{const p=axis?{x:x+42,z:z+12.6*s,dx:0,dz:-s}:{x:x+12.6*s,z:z+42,dx:-s,dz:0};p.a=Math.atan2(p.dx,p.dz);poles.push(p)}
       const t=axis?x+(s>0?D-15.3:15.3):x+13.1*s,u=axis?z+13.1*s:z+(s>0?15.3:D-15.3)
       // incrocio a cui serve questo palo: semaforo dove c'è, altrimenti il cartello della precedenza
       const ix=axis&&s>0?x+D:x,iz=!axis&&s<0?z+D:z,chi=cedente(ix,iz)
       if(!semaforo(ix,iz)){segnali.push({x:t,z:u,a:axis?(s>0?Math.PI/2:-Math.PI/2):s>0?0:Math.PI,tipi:chi===2?['precedenza','rotatoria']:chi===axis?['precedenza']:chi<0?[]:['diritto']});continue}
       b.box(t,3.55,u,.17,7.1,.17,black)
       b.box(t-(axis?0:s*4),7,u-(axis?s*4:0),axis?.17:8.2,.17,axis?8.2:.17,black)
       const lx=t-(axis?0:s*7.6),lz=u-(axis?s*7.6:0)
       b.box(lx,6.53,lz,.63,1.52,.63,black)
       for(let i=0;i<2;i++)lights[i].box(lx,6.53+(i===axis?-.45:.45),lz,axis?.68:.38,.39,axis?.38:.68,i===axis?0x37ffd6:0xff3120)
     }
   }
 }
 // lungomare: muro in pietra, balaustra di colonnine tornite tra pilastri, corrimano in travertino
 const stone=0xd8cdb9,iron=0x3a3f42,wall=new Batch()
 // agli spigoli la città gira in tondo (bordi.js): i tratti dritti si fermano dove comincia la curva
 const NC=N+SPIGOLO.dentro,SC=S-SPIGOLO.dentro,turned=[]
 wall.box(15,-1.62,(SC+NC)/2,6,3.67,SC-NC,0xb5ab9b)
 pave.box(14.9,.225,(SC+NC)/2,5.9,.03,SC-NC,0xc2b8a6);spigoli(b,pave,turned,{stone,iron,terra:0x7d7670})
 // la balaustra si apre davanti al pontile delle barche
 for(const [z0,z1] of [...tagliati(NC,TERRAZZA.varco[0]),...tagliati(TERRAZZA.varco[1],MOLO.varco[0]),...tagliati(MOLO.varco[1],JETTY.z-3),...tagliati(JETTY.z+3,SC)]){const z=(z0+z1)/2,l=z1-z0;b.box(15,.33,z,.42,.2,l,stone);b.box(15,1.16,z,.44,.12,l,stone);b.box(15,1.07,z,.32,.07,l,stone)}
 jetty(b,iron);terrazza(b,pave,wall,turned,{stone,iron});terrazza(b,pave,wall,turned,{stone,iron},MOLO,true)
 {
  const x=33,z=-350,y=.24
  wall.box(31,-1.88,z,26,4.2,29,0x787e80)
  pave.box(31,.23,z,26,.02,29,0x999d9c)
  const gru=gruPorto(),pezzi=[]
  const colori={rosso:0xc7472d,grigio:0x89949c,nero:0x252c32,cemento:0x96948c,vetro:0x387585,giallo:0xf5b52b,lamiera:0x236b89,telaio:0x174863,acciaio:0xb8bec1}
  function aggiungi(parti,h=0,d=0){
   for(const [k,g] of Object.entries(parti)){
    const c=new T.Color(colori[k]),a=new Float32Array(g.attributes.position.count*3)
    for(let i=0;i<a.length;i+=3)c.toArray(a,i)
    g.setAttribute('color',new T.BufferAttribute(a,3))
    g.translate(0,h,d)
    pezzi.push(g)
   }
  }
  aggiungi(gru.fissa)
  aggiungi(gru.carrello,gru.quota,4)
  aggiungi(gru.spreader,9.59,4)
  aggiungi(container(),7,4)
  for(const s of [-1,1])for(const t of [-1,1]){
   const g=new T.BoxGeometry(.045,gru.quota-10.34,.045)
   g.translate(s*1.42,(gru.quota+10.34)/2,t*.78)
   aggiungi({nero:g.toNonIndexed()},0,4)
   g.dispose()
  }
  const modello=new T.Mesh(unisciBarche(pezzi,false),new T.MeshStandardMaterial({vertexColors:true,roughness:.76,metalness:.18}))
  modello.position.set(x,y,z)
  modello.rotation.y=Math.PI/2
  modello.receiveShadow=true
  modello.castShadow=false
  group.add(modello)
  for(const g of pezzi)g.dispose()
 }
 // lato ovest: muretto interrotto dalle tre strade che escono dalla città
 const gate=z=>EXITS.some(e=>Math.abs(z-e)<GAP)
 {let z=NC;for(const e of [...EXITS,null]){const q=e==null?SC:e-GAP,l=q-z,m=(z+q)/2;b.box(XL-15,-1.62,m,6,3.67,l,0x7d7670);b.box(XL-15,1,m,.28,.16,l,iron);if(e!=null){b.box(XL-15,.6,e-GAP,.6,1.2,.6,stone);b.box(XL-15,.6,e+GAP,.6,1.2,.6,stone)}z=e+GAP}}
 // parapetti anche sugli altri tre lati: la città finisce contro qualcosa di vero
 for(const [z,a,c] of [[N-15,XL+8,PORTA.x-PORTA.w],[N-15,PORTA.x+PORTA.w,-8],[S+15,XL+8,VIA.x-VIA.w-.6],[S+15,VIA.x+VIA.w+.6,-8]]){b.box((a+c)/2,1,z,c-a,.16,.28,iron);for(let x=a;x<=c;x+=3)b.box(x,.66,z,.2,.9,.2,stone)}for(const s of [-1,1]){b.box(VIA.x+s*(VIA.w+.6),.75,S+15,.6,1.5,.6,stone);b.box(PORTA.x+s*PORTA.w,.75,N-15,.6,1.5,.6,stone)}
 for(let z=NC;z<=SC;z+=3)if(!gate(z))b.box(XL-15,.66,z,.2,.9,.2,stone)
 for(const [z,a,c] of [[N-15,XL+8,PORTA.x-PORTA.w+.6],[N-15,PORTA.x+PORTA.w-.6,-8],[S+15,XL+8,VIA.x-VIA.w],[S+15,VIA.x+VIA.w,-8]])b.box((a+c)/2,-1.4,z,c-a,3.23,6,0x7d7670)
 for(const [X,Z,s,y=.3] of SCALO.palms){const [a,c]=place(SCALO,X,Z);trees.push([a,y,c,s,X*3.1+Z])}
 // davanti alla baia si apre sulle passerelle e sul ristorante
 const varco=(z,m)=>[...VARCHI,TERRAZZA.varco,MOLO.varco].some(([p,q])=>z>p+m&&z<q-m)
 for(let z=N-13;z<S+16;z+=6){
   const retta=z>NC+1&&z<SC-1
   if(retta&&!varco(z,1)){b.box(15,.72,z,.56,1.02,.56,stone);b.box(15,1.27,z,.68,.1,.68,stone);b.box(15,1.36,z,.5,.1,.5,stone)}
   if(retta&&z+6<SC+1&&Math.abs(z+3-JETTY.z)>1&&!varco(z+3,0))for(let j=1;j<14;j++)turned.push([15,.43,z+j*6/14,0,1])
   if(r()<.14){const q=[32+r()*55,z,.75+r()*.5];if(Math.abs(z-JETTY.z)>30&&Math.abs(z-RUOTA.z)>34&&!(z>-186&&z<-34)&&!(z<-380)&&(Math.abs(z+350)>18||q[0]>48)&&!sullaRotta(q[0],q[1],14))boats.push(q)}
 }
 for(const q of YACHT)boats.push(q)
 {
  const colori={bianco:0xf2f1e9,teak:0xad7545,vetro:0x284959,acciaio:0xb6c1ca,vela:0xfff8df,corda:0xc9ae82,nero:0x20262c,rosso:0xb52c27,tubolari:0x87969c,sedile:0xd9cbb5}
  const materiale=new T.MeshStandardMaterial({vertexColors:true,roughness:.58,metalness:.08,side:T.DoubleSide})
  for(const [forme,x,z] of [[barcaVela(),43,112],[gommone(),48,115]]){
   const parti=Object.entries(forme).map(([nome,geo])=>{
    const c=new T.Color(colori[nome]),n=geo.attributes.position.count,rgb=new Float32Array(n*3)
    for(let i=0;i<n;i++)c.toArray(rgb,i*3)
    geo.setAttribute('color',new T.BufferAttribute(rgb,3))
    return geo
   })
   const barca=new T.Mesh(unisciBarche(parti,false),materiale)
   barca.position.set(x,livelloOrmeggio,z)
   barca.castShadow=true
   barca.receiveShadow=true
   group.add(barca)
   for(const geo of parti)geo.dispose()
  }
 }
 for(const [x,z,s] of PALMEB)trees.push([x,quotaBaia(x,z),z,s,x*3.1+z])
 const solidMat=()=>grounded('muro_d',3,.27),bulbs=led.make(new T.MeshStandardMaterial({vertexColors:true,emissive:0xffd9a0,emissiveIntensity:0}))
 const body=b.make(solidMat()),floor=pave.make(grounded('marciapiede_d',4.6,.2)),quay=wall.make(grounded('lastre_d',2.4,.24));floor.receiveShadow=body.receiveShadow=body.castShadow=true
 group.add(f.make(),muri.make(centri),body,floor,quay,bulbs)
 const pillar=new T.LatheGeometry([[.075,0],[.075,.05],[.05,.08],[.045,.13],[.085,.24],[.09,.31],[.06,.44],[.042,.53],[.05,.56],[.07,.6],[.07,.64]].map(p=>new T.Vector2(...p)),12)
 placeTrees(group,trees,[strewn(group,pillar,new T.MeshStandardMaterial({color:0xcfc4b0,roughness:.85}),turned,170),botteghe(group,negozi),tetti(group,giardini,5.05),tetti(group,PARCHI,.37,villa),tetti(group,PARCHI.filter(([u,v])=>!pratoPieno(u,v)),.37,bocce),affissioni(group,angoli),insegne(group),...furnish(group)])
 const signals=lights.map(a=>a.make());group.add(...signals)
 const coins=[]
 for(const [x,z] of stops){
   const coin=new T.Group()
   const ring=new T.Mesh(new T.TorusGeometry(1.45,.113,8,36),new T.MeshBasicMaterial({color:0xffba39}))
   coin.add(ring)
   const stamp=new Batch()
   for(let i=-1;i<=1;i++)stamp.quad([i*.47-.36,-.66,0],[i*.47-.05,-.66,0],[i*.47+.37,.66,0],[i*.47+.05,.66,0],cream)
   coin.add(stamp.make())
   const beam=new T.Mesh(new T.CylinderGeometry(.13,.5,34,8),new T.MeshBasicMaterial({color:0xffb347,transparent:true,opacity:.23,depthWrite:false}))
   beam.position.y=19;coin.add(beam)
   coin.userData.y=ground(x,z);coin.position.set(x,2,z);group.add(coin);coins.push(coin)
 }
 scogliera(group)
 rotonde(group,ROTONDE,false,()=>[0,Math.PI/2,Math.PI,Math.PI*1.5])
 {
  const e=elicottero(),parti=[]
  const colori={scafo:0x174c83,fascia:0xf1f3ed,vetro:0x173344,nero:0x161b22,grigio:0x87939b,interno:0x39434b,luci:0xffe6a1}
  function pezzo(g,k,p){
   if(p)g.translate(...p)
   const c=new T.Color(colori[k]),n=g.attributes.position.count,v=new Float32Array(n*3)
   for(let i=0;i<n;i++)c.toArray(v,i*3)
   g.setAttribute('color',new T.BufferAttribute(v,3))
   parti.push(g)
  }
  for(const k of Object.keys(colori))pezzo(e[k],k)
  for(const k of ['nero','grigio']){
   pezzo(e.rotore[k],k,e.posRotore)
   pezzo(e.rotoreCoda[k],k,e.posCoda)
  }
  const mezzo=new T.Mesh(unisciBarche(parti),new T.MeshStandardMaterial({vertexColors:true,roughness:.43,metalness:.24,side:T.DoubleSide}))
  mezzo.name='Elicottero della polizia'
  mezzo.position.set(-582,QUOTA+.45,848)
  mezzo.castShadow=true
  mezzo.receiveShadow=true
  group.add(mezzo)
  for(const g of parti)g.dispose()
 }
 {
  const parti=bancarella(0)
  const colori={legno:0x986039,telo:0xc74732,acciaio:0x899397,cassette:0xc18a4d,merce1:0xe7462d,merce2:0xf4b629,merce3:0x71a439,nero:0x272528,luci:0xffe6a4}
  const pos=[],norm=[],col=[]
  for(const [nome,g] of Object.entries(parti)){
   const p=g.attributes.position,n=g.attributes.normal,c=new T.Color(colori[nome])
   for(let i=0;i<p.count;i++){
    pos.push(p.getX(i),p.getY(i),p.getZ(i))
    norm.push(n.getX(i),n.getY(i),n.getZ(i))
    col.push(c.r,c.g,c.b)
   }
   g.dispose()
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
  const banco=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.78,side:T.DoubleSide}))
  banco.position.set(15.65,.24,51)
  banco.rotation.y=-Math.PI/2
  banco.castShadow=true
  banco.receiveShadow=true
  group.add(banco)
 }
 {
  const f=faro(),isola=new T.Group()
  isola.position.set(114,0,310)
  const materiali={
   bianco:0xf1ead7,rosso:0xb72d24,pietra:0xa69b87,vetro:0x79afbe,
   ferro:0x343d40,legno:0x805034,tegole:0xa34930,roccia:0x746e63,
   ottone:0xc79542,lampada:0xffe6a0
  }
  for(const [k,color] of Object.entries(materiali)){
   const lente=k==='ottone'||k==='lampada'
   const g=lente?f.lente[k==='lampada'?'vetro':k]:f[k]
   const m=new T.MeshStandardMaterial({color,roughness:k==='vetro'?.16:.78,metalness:k==='ferro'||k==='ottone'?.65:0})
   if(k==='vetro'){m.transparent=true;m.opacity=.32;m.depthWrite=false}
   if(k==='lampada'){m.emissive.setHex(0xffcb65);m.emissiveIntensity=3}
   const mesh=new T.Mesh(g,m)
   if(lente)mesh.position.set(...f.posLente)
   mesh.receiveShadow=true
   mesh.castShadow=k==='bianco'
   isola.add(mesh)
  }
  group.add(isola)
 }
 montaVillaModerna(group)
 group.userData.land=country(group,renderer);const notte=posaSegnali(group,segnali)
 for(const p of poles)pools.push([p.x+p.dx*3.4,0,p.z+p.dz*3.4,p.a])
 const glow=glowPools(group),fall=posts(group,poles,bulbs.material,glow),mare=lungomare(group,glow.material),luna=lunapark(group),vita=marevivo(group),spiaggia=spiaggiaviva(group),dondola=altalene(group),volano=aquiloni(group),beccano=piccioni(group),russe=montagneRusse(group),kart=kartodromo(group),metro=lineaTreno(group),nave=traghettoVivo(group);group.add(group.userData.boats=fleet(boats,true))
 return (time,collected,camera)=>{
   fall();notte();mare(time,camera);luna(time,camera);vita(time,camera);spiaggia(time,camera);dondola(time,camera);volano(time,camera);beccano(time,camera);russe(time,camera);kart(time,camera);metro(time,camera);nave(time,camera)
   bulbs.material.emissiveIntensity=Math.max(0,cityGlow.value-.4)*2.6
   signals[0].visible=Math.floor(time/9)%2===0;signals[1].visible=!signals[0].visible
   coins.forEach((c,i)=>{c.visible=!collected?.has(i);c.rotation.y=time*1.75;c.position.y=c.userData.y+2+Math.sin(time*3+i)*.18})
 }
}

export function course(group,t){
 const boats=[]
 const b=new Batch(),trees=[],r=seeded(191+t.id),p=t.sample,L=t.L
 const v=[],uv=[]
 const pos=(s,x,y)=>{const a=p(s,x);return [a.x,a.y+y,a.z]}
 function band(s,e,x,X,y,Y,c){
   b.quad(pos(s,x,y),pos(e,x,y),pos(e,X,Y),pos(s,X,Y),c)
 }
 for(let s=0;s<L;s+=4){
   const e=Math.min(s+4,L),a=p(s)
   for(const [u,x] of [[s,-7.55],[s,7.55],[e,7.55],[e,7.55],[e,-7.55],[s,-7.55]]){
     v.push(...pos(u,x,0));uv.push(x/9,u/10)
   }
   for(const k of [-1,1]){
     band(s,e,k*7.33,k*7.56,0,.24,0x9a9a98)
     band(s,e,k*7.54,k*7.54,.22,.66,0xb4b2ac)
     band(s,e,k*7.54,k*7.8,.66,.68,0xd8d5cc)
     band(s,e,k*6.86,k*7.34,.011,.014,s%8?0xfe4834:cream)
     band(s,e,k*6.58,k*6.72,.016,.016,0xffe6c6)
     if(s%8)band(s,e,k*2.35,k*2.48,.014,.014,0xffefd8)
     band(s,e,k*7.55,k*7.58,.1,-57,0x77736c)
     const urban=t.id===2||s/L>.65&&s/L<.79
     if(k<0||urban||t.id===1&&s>L*.35&&s<L*.56){
       band(s,e,k*7.5,k*25,0,-.8,0x8a8172)
       if(urban&&s%20===0)trees.push([...pos(s,k*(14+r()*8),-.5),.9+r()*.6,r()*TAU])
       if(!urban){
         const high=u=>5+(t.id===1?10:1)+(1+Math.cos(u*.035))*7+Math.sin(u*.39)*1.5
         const cliff=0x6b6256
         b.quad(pos(s,k*13,-2),pos(e,k*13,-2),pos(e,k*18,high(e)),pos(s,k*18,high(s)),cliff,.7+r()*.55)
         b.quad(pos(s,k*18,high(s)),pos(e,k*18,high(e)),pos(e,k*31,-4),pos(s,k*31,-4),0x5d6a44)
       }
     }
     if(s%20===0)b.box(...pos(s,k*7.57,.52),.22,.91,.21,black)
     if((s+12*k)%48===0)lamp(b,...pos(s,k*8,0),-k*Math.cos(a.a),-k*Math.sin(a.a))
     if(s%28===0&&(t.id!==1||r()>.43)){
        trees.push([...pos(s,k*9.63,-.52),.77+r()*.5,r()*TAU])
        b.box(...pos(s,k*9.63,-1.15),3.7,2.1,3.8,black)
     }
     if(a.k*k<-.006&&s%12===0){
       const arrow=(u,y)=>pos(s+u,k*7.21,y)
       b.quad(arrow(-1,.74),arrow(1,.74),arrow(1,2.24),arrow(-1,2.24),black)
       const pivot=(u,y)=>pos(s+u,k*7.17,y)
       for(const y of [.91,2.07])b.quad(pivot(-k*.66,y),pivot(-k*.08,y),pivot(k*.68,1.49),pivot(0,1.49),0xffad27)
     }
   }
   if(s%104===0){const q=p(s,48);boats.push([q.x,q.z,1])}
 }
 for(let i=0;i<24;i++)for(let row=0;row<3;row++)
   band(row*.58,row*.58+.58,(i-12)*.58,(i-11)*.58,.026,.026,(i+row)%2?cream:black)
 for(const s of [0,L*.33,L*.67]){
   for(const k of [-1,1])b.box(...pos(s,k*7.18,3.43),.44,6.86,.52,black)
   const arc=texture(1024,128,(c,w,h)=>{
      c.fillStyle='#161527';c.fillRect(0,0,w,h);c.fillStyle='#ff4932';c.fillRect(0,0,w,8);c.fillRect(0,119,w,9)
      c.font='italic 900 88px Cond';c.fillStyle='#ffeaca';c.textAlign='center'
      c.fillText(!s?'MIDNIGHT  REBELS':'///   '+t.name.toUpperCase()+'   ///',512,94)
   })
   const billboard=new T.Mesh(new T.PlaneGeometry(14.8,1.85),new T.MeshBasicMaterial({map:arc,side:T.DoubleSide}))
   billboard.position.set(...pos(s,0,6.61));billboard.rotation.y=-p(s).a;group.add(billboard)
 }
 asphalt(group,v,uv);group.add(b.make(grounded('muro_d',3,.27)));placeTrees(group,trees)
 if(boats.length)group.add(group.userData.boats=fleet(boats))
 return ()=>{}
}

export function trafficModel(color){
 const b=new Batch()
 const roof=color===0x141629?1.57:1.42
 b.box(0,.56,0,1.96,.663,4.24,color,0,true)
 const q=(side,z,h=roof)=>[side*(h<1?.925:.765),h,z]
 b.quad(q(-1,-1.23,.89),q(1,-1.23,.89),q(1,-.48),q(-1,-.48),0x55435b)
 b.quad(q(-1,1.67,.89),q(1,1.67,.89),q(1,.93),q(-1,.93),0x37283d)
 b.box(0,roof,.219,1.58,.075,1.46,color)
 b.box(0,.68,2.124,1.86,.24,.062,black)
 b.box(0,.42,2.128,.48,.19,.09,black)
 b.box(0,.346,-2.131,1.07,.172,.12,black)
 for(const k of [-1,1]){
   b.quad(q(k,-1.23,.89),q(k,1.67,.89),q(k,.93),q(k,-.48),0x19182d)
   b.tube(q(k,-1.23,.89),q(k,-.48),.045,.056,color,4)
   b.tube(q(k,1.67,.89),q(k,.93),.079,.054,color,4)
   b.box(k*.65,.694,2.17,.54,.128,.04,0xff2515)
   b.box(k*.65,.694,2.2,.43,.042,.04,0xff9671)
   b.box(k*.657,.694,-2.13,.53,.154,.04,0xffefa4)
   for(const z of [-1.4,1.4]){
     b.tube([k*.84,.339,z],[k*1.03,.339,z],.342,.342,0x080917,12)
     b.tube([k*1.03,.339,z],[k*1.04,.339,z],.342,.226,0x121323,12)
     b.tube([k*1.04,.339,z],[k*1.05,.339,z],.226,.002,0xb6b0bd,12)
   }
 }
 b.box(0,.02,0,2.17,.03,4.51,0x151321)
 return b.make()
}
