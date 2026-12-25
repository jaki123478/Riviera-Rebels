import {suoloIn} from './incarichi.js'
import {mossa,sposta} from './lussi.js'
import {brandCar,gt3Car,carsReady} from './brandcar.js'
import {FLEET} from './crash.js'
import {bilico} from './dola_bilico.js'
import {tram} from './dola_tram.js'
import {autobus} from './dola_autobus.js'

let partiAutobus,materialiAutobus
function montaAutobus(){
 if(!partiAutobus){
  partiAutobus=autobus()
  materialiAutobus={}
  const colori={carrozzeria:0xeee9da,fascia:0x087d82,vetro:0x294653,nero:0x181b1e,grigio:0x81898d,sedili:0x28698a,corrimano:0xffbb27,fariBianchi:0xfff4d8,fariRossi:0xd52219,frecce:0xff8a12,display:0x171b18,ruota:0x252629}
  for(const [k,color] of Object.entries(colori)){
   const mat=new T.MeshStandardMaterial({color,roughness:k==='vetro'?.18:k==='ruota'?.86:.52,metalness:k==='grigio'?.55:.07,side:T.DoubleSide})
   if(k==='vetro'){mat.transparent=true;mat.opacity=.68;mat.depthWrite=false}
   if(k==='fariBianchi'||k==='fariRossi'||k==='frecce'){mat.emissive.setHex(color);mat.emissiveIntensity=.32}
   materialiAutobus[k]=mat
  }
 }
 const root=new T.Group(),corpo=new T.Group(),ruote=[]
 corpo.rotation.y=Math.PI
 root.add(corpo)
 for(const [k,geo] of Object.entries(partiAutobus)){
  if(k==='assi'||k==='ruota'||!geo.attributes.position.count)continue
  const mesh=new T.Mesh(geo,materialiAutobus[k])
  mesh.castShadow=k==='carrozzeria'
  mesh.receiveShadow=true
  corpo.add(mesh)
 }
 for(const {x,z} of partiAutobus.assi){
  const perno=new T.Group(),gomma=new T.Mesh(partiAutobus.ruota,materialiAutobus.ruota)
  perno.position.set(x,.48,z)
  if(x<0)gomma.rotation.y=Math.PI
  perno.add(gomma)
  corpo.add(perno)
  ruote.push(perno)
 }
 root.userData.roll=(v,dt)=>{
  for(const r of ruote)r.rotation.x+=v*dt/.48
 }
 const posto=new T.Group()
 posto.userData.fill=()=>{}
 root.userData.seat=posto
 root.userData.lamps={set(){}}
 return root
}
import * as TramThree from 'three'

let prototipoTram
function montaTram(){
 if(!prototipoTram){
  const T=TramThree,parti=tram(),g=new T.Group()
  const colori={carrozzeria:0xf0b521,fascia:0x22584c,vetro:0x294653,nero:0x202426,grigio:0x737b80,sedili:0x884331,corrimano:0xffc645,luci:0xfff3cf}
  const materiali={}
  for(const [nome,colore] of Object.entries(colori)){
   materiali[nome]=new T.MeshStandardMaterial({color:colore,roughness:nome==='vetro'?.2:.57,metalness:nome==='grigio'?.55:.08,side:T.DoubleSide})
   if(nome==='luci')materiali[nome].emissive.setHex(0x887044)
  }
  const aggiungi=(parte,y,z)=>{
   for(const [nome,geo] of Object.entries(parte)){
    if(!geo.attributes.position.count)continue
    const mesh=new T.Mesh(geo,materiali[nome])
    mesh.position.set(0,y,z)
    mesh.castShadow=parte===parti.testa&&nome==='carrozzeria'
    mesh.receiveShadow=true
    g.add(mesh)
   }
  }
  aggiungi(parti.testa,0,0)
  aggiungi(parti.carrello,0,-2.25)
  aggiungi(parti.carrello,0,2.25)
  aggiungi(parti.pantografo,3.35,-1.15)
  g.rotation.y=Math.PI
  prototipoTram=g
 }
 const root=new TramThree.Group()
 root.add(prototipoTram.clone(true))
 root.userData.roll=()=>{}
 root.userData.seat=new TramThree.Group();root.userData.seat.userData.fill=()=>{}
 root.userData.lamps={set(){}}
 return root
}
import {STRADA} from './strada.js'
import * as T from 'three'
import {RoundedBoxGeometry} from './scatolatonda.js'
import {V,clearGroup,glowMap,texture} from './geo.js'
import {human,resident,peopleReady} from './human.js'
import {tubo} from './handheld.js'
import {bocchettone} from './serbatoio.js'
import {servizio} from './servizio.js'
import {STREET,SQUAD,heroKind} from './people.js'
import {shopCar,patrol} from './shopcar.js'
import {coupe} from './car.js'
import {city,course} from './world.js'
import {realCar} from './realcar.js'
import {Drive} from './free.js'
import {CC} from './carabinieri.js'
import {soccorsi3d} from './soccorsi3d.js'
import {ray,ground} from './solid.js'
import {autoSporca} from './sporco.js'
import {atmosphere,weather,cityGlow,soaked,dayClock} from './light.js'
import {cabin} from './abitacolo.js'
import {saddle} from './sella.js'
import {inSella,daSella} from './lunapark.js'
import {sea,waterUniforms} from './water.js'
import {skyUniforms} from './light.js'
const waterTime=skyUniforms.time
mareVivo.onda=(x,z)=>swellAt(x,z,waterTime.value)
/** posa del nuoto passata al personaggio (sempre lo stesso oggetto) e quota morbida della visuale quando si entra o si esce dall'acqua */
const NUO={};let qAcqua=null,qTempo=0
const quotaAcqua=(q,dentro,dt)=>{qTempo=dentro?1.2:Math.max(0,qTempo-(dt||0));if(qTempo<=0||qAcqua==null||Math.abs(q-qAcqua)>6){qAcqua=q;return q}qAcqua+=(q-qAcqua)*(1-Math.exp(-(dt||.016)*(dentro?5:7)));return qAcqua}
import {LAKE} from './hills.js'
import {guestWorld} from './guests.js'
import {passeggero} from './funivia.js'
import {passeggeroTreno} from './ottovolante.js'
import {inViaggio} from './trenino.js'
import {season,dress} from './season.js'
import {effects,flashMap} from './effects.js'
import {marks} from './segni.js'
import {lamps} from './fari.js'
import {dissolveAll} from './dissolve.js'
import {posto} from './posto.js'
import {rideMesh,float,wake,policeHeli,barriers} from './rideshop.js'
import {dent,mend} from './dents.js'
import {cassone} from './cassone.js'
import {mucchio} from './pacco.js'
import {FURGONI,furgoni,PACCHI} from './furgone.js'
import {headPool} from './fascio.js'
import {RIDES as VEHICLES,siede} from './rides.js'
import {flotta} from './flotta.js'
import {finish} from './finish.js'
import {ARMS} from './arms.js'
import {occupant,DRIVERS,PATROL,marinaio} from './guidatori.js'
/** presa di riserva quando le due mani hanno punti diversi */
const PRESA=[.3,.9,0]
import {pilot} from './pilot.js'
import {heroOf} from './online.js'
import {clerkAt} from './crime.js'
import {interior} from './cockpit.js'
import {buildRooms} from './interiors.js'
import {stationsIn,wayside} from './stazione.js'
import {monacoIn} from './monaco.js'
import {rivieraIn} from './riviera.js'
import {chiesaIn} from './navata.js'
import {bancaIn} from './palazzo.js'
import {kfcIn} from './kfc.js'
import {grigliaIn} from './roadhouse.js'
import {nuoviIn} from './nuovi.js'
import {partita as inPedana} from './assalti.js'
import {posaSkate} from './arena.js'
import {camion3d} from './camion3d.js'
import {autoporto} from './salaautoporto.js'
import {attaccato} from './camion.js'
import {entraCamion,esceCamion,ai,TC} from './salitacamion.js'
import {entra,esce,sella,specchio as gira,giro,cammino,davanti,TEMPI} from './salita.js'
import {sedile} from './guidatori.js'
import {fianco as misuraFianco,sportello} from './sportello.js'
import {apri as apriPorta} from './portiere.js'
import {misurePorta,seduta} from './cabine/sportelli.js'
import {sanremoIn} from './sanremo.js'
import {giocata,rialzo} from './casino.js'
import {specchio,sopra,specchi,taglia} from './cantiere.js'
import {fitnessIn} from './fitcenter.js'
import {mercatoIn} from './rivamarket.js'
import {ospedaleIn} from './sannicola.js'
import {residenzaIn} from './residenza.js'
import {speedworksIn} from './speedworks.js'
import {scaloIn} from './piazzale.js'
import {vesti} from './vestito.js'
import {montaggio} from './elabora.js'
import {palestra} from './esercizi.js'
import {posaBallo} from './ballo.js'
import {tetto,sottoscala,piede,scala} from './livelli.js'
import {pellicola} from './pellicola.js'
import {scegli} from './movimenti.js'
import {flusso,spezza,regola,risparmia,sorveglia} from './flusso.js'
import {OUTFITS,at} from './rooms.js'
import {smooth} from './lan.js'
import {mareVivo,acquaAltrui} from './nuoto.js'
import {RITMO} from './bracciate.js'
import {bagno} from './bagno.js'
import {misura as altezzaCancelli} from './scavalco.js'
import {misuratore} from './misura.js'
import {swellAt} from './water.js'
import {places,models,navpoint,tinta,stations,insideShop} from './town.js'
import {PC} from './qualita.js'
import {paints,clamp,mix,delta} from './race.js'

function buildInteriors(group){
 const glassMat=new T.MeshPhysicalMaterial({color:0x8ec8ff,roughness:.08,metalness:.1,transparent:true,opacity:.24,side:T.DoubleSide})
 const frameMat=new T.MeshStandardMaterial({color:0x2a2d30,roughness:.35,metalness:.55})
 const wallMat=new T.MeshStandardMaterial({color:0xa39a8a,roughness:.9})
 const ceilingMat=new T.MeshStandardMaterial({color:0x8d877c,roughness:.9})
 const clerks=[],turntables=[]

 for(const [idx,p] of places.entries()){
  if(p.room)continue
  const room=new T.Group()
  const wX=p.x1-p.x0,wZ=p.z1-p.z0,midX=(p.x0+p.x1)*.5,midZ=p.z,h=4.2
  const floorMat=new T.MeshStandardMaterial({color:0x6b6256,roughness:.7})
  const neonMat=new T.MeshBasicMaterial({color:0xfff1da})
  const propMat=new T.MeshStandardMaterial({color:0x8a6540,roughness:.6})

  // Floor, ceiling, back wall & side glass walls
  const floor=new T.Mesh(new T.BoxGeometry(wX,0.14,wZ),floorMat)
  floor.position.set(midX,.05,midZ);floor.receiveShadow=true;room.add(floor)
  const ceil=new T.Mesh(new T.BoxGeometry(wX+.3,.18,wZ+.3),ceilingMat)
  ceil.position.set(midX,h,midZ);room.add(ceil)
  const backX=p.dir>0?p.x1:p.x0,frontX=p.dir>0?p.x0:p.x1
  const backWall=new T.Mesh(new T.BoxGeometry(.22,h,wZ),wallMat)
  backWall.position.set(backX,h*.5,midZ);room.add(backWall)

  // Glowing ceiling LED strips
  for(const zOff of [-3.4,0,3.4]){
   const led=new T.Mesh(new T.BoxGeometry(wX*.76,.05,.18),neonMat)
   led.position.set(midX,h-.11,midZ+zOff);room.add(led)
  }
  // Side glass walls & front doorway frame (4.4m wide central walk-in opening!)
  for(const s of [-1,1]){
   const sideGlass=new T.Mesh(new T.PlaneGeometry(wX,h-.2),glassMat)
   sideGlass.position.set(midX,h*.5,midZ+s*(wZ*.5));room.add(sideGlass)
   const post=new T.Mesh(new T.BoxGeometry(.22,h,.22),frameMat)
   post.position.set(frontX,h*.5,midZ+s*(wZ*.5));room.add(post)
   const doorPost=new T.Mesh(new T.BoxGeometry(.2,h,.2),frameMat)
   doorPost.position.set(frontX,h*.5,midZ+s*2.25);room.add(doorPost)
   const frontPane=new T.Mesh(new T.PlaneGeometry((wZ*.5)-2.35,h-.3),glassMat)
   frontPane.rotation.y=Math.PI/2;frontPane.position.set(frontX,h*.5,midZ+s*(2.25+((wZ*.5)-2.25)*.5));room.add(frontPane)
  }
  const lintel=new T.Mesh(new T.BoxGeometry(.28,.32,wZ+.24),frameMat)
  lintel.position.set(frontX,h-.12,midZ);room.add(lintel)
  const trim=new T.Mesh(new T.BoxGeometry(.6,.12,wZ+.5),ceilingMat)
  trim.position.set(frontX,h+.04,midZ);room.add(trim)

  // Service counter & live 3D Shopkeeper NPC inside
  const counterX=backX-p.dir*1.45,counterZ=idx===0?midZ+3.4:midZ
  const counter=new T.Mesh(new RoundedBoxGeometry(1.1,1.08,idx===0?3.4:4.4,3,.08),frameMat)
  counter.position.set(counterX,.58,counterZ);room.add(counter)
  const counterTop=new T.Mesh(new RoundedBoxGeometry(1.18,.08,idx===0?3.48:4.48,2,.03),propMat)
  counterTop.position.set(counterX,1.14,counterZ);room.add(counterTop)

  // dietro al banco c'è una persona vera, diversa in ogni negozio
  const at=clerkAt(idx),clerk=resident('male_adult_12')
  group.add(clerk.root)
  clerks.push({clerk,x:at.x,z:at.z,yaw:at.a,shop:idx})

  // Distinct themed 3D interior props per business
  {
   // Corrieri Nova: stacked express cargo parcels
   for(let k=0;k<4;k++){
    const crate=new T.Mesh(new RoundedBoxGeometry(.85,.72,.85,2,.05),k%2?propMat:wallMat)
    crate.position.set(midX,.44+(k>2?.72:0),midZ-3.4+(k%3)*1.05);room.add(crate)
   }
  }

  // Exterior illuminated sign & entry ring
  const tex=texture(512,128,c=>{
   c.fillStyle='#20262c';c.fillRect(0,0,512,128);c.fillStyle='#f3e6cc';c.font='italic 900 78px Cond';c.textAlign='center'
   c.fillText(p.sign,256,88,480);c.fillRect(0,118,512,10)
  })
  const sign=new T.Mesh(new T.PlaneGeometry(5.6,1.1),new T.MeshBasicMaterial({map:tex}));sign.rotation.y=-p.dir*Math.PI/2;sign.position.set(frontX-p.dir*.36,4.85,p.z)
  const back=new T.Mesh(new T.BoxGeometry(.2,1.2,5.8),frameMat);back.position.set(frontX-p.dir*.22,4.85,p.z);room.add(back,sign)

  group.add(room)
 }
 return {clerks,turntables}
}

export function engine(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05
 let fluida=false,fluidaA=0,calmi=0,ultimoR=0
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.08,2300)
 const ocean=sea();scene.add(ocean)
 const reflected=new T.PerspectiveCamera(),buffer=new T.WebGLRenderTarget(440,248)
 let road
 const scenery=new T.Group(),others=new T.Group()
 scene.add(scenery,others)
 const updateSky=atmosphere(scene,renderer,ground)
 // immagine finale: scena, ombre di contatto, bagliori, colore e bordi in pochi passaggi leggeri (pellicola.js)
 const lastra=pellicola(renderer,scene,camera),flow=flusso(renderer,scene,camera,()=>lastra.bersaglio)
 risparmia()
 const autoQ=regola(null,s=>{autoScala=s;misura()},d=>{flow.cfg.dettaglio=d*PC.lontano});flow.cfg.dettaglio=PC.lontano
 let autoScala=1
 const draw=()=>{lastra.disegna();if(window.__grab){const cb=window.__grab;window.__grab=null;const o=document.createElement('canvas');o.width=320;o.height=180;o.getContext('2d').drawImage(renderer.domElement,0,0,320,180);cb(o.toDataURL('image/jpeg',.6))}}

 // Cache hero car meshes by (bodyKind, paintIndex) so all 18 models have distinct smooth 3D carrozzerie
 const heroCache=new Map()
 function getHero(model,paintIdx){
  const bodyKind=model?.body??0,key=(model?.kind||bodyKind)+'/'+paintIdx
  if(!heroCache.has(key))heroCache.set(key,model?.type?rideMesh(model.kind):model?.kind?shopCar(model.kind,paints[paintIdx%paints.length]):bodyKind===6?gt3Car(paints[paintIdx%paints.length]):realCar(paints[paintIdx%paints.length],coupe(paints[paintIdx%paints.length],true,bodyKind)))
  return heroCache.get(key)
 }
 // garage dell'attico: i mezzi che possiedi, in fila sulle pedane
 const loft=places.find(p=>p.type==='loft'),shown=[null,null,null]
 const garageTick=sim=>{
  const near=loft&&Math.hypot(sim.x-loft.cx,sim.z-loft.z)<70
  for(let i=0;i<3;i++){
   const want=near?sim.bays?.[i]:null,s=shown[i];if(s&&s.id===want)continue
   if(s){scene.remove(s.root);shown[i]=null}
   if(want==null)continue
   const m=models[want],root=m.type?rideMesh(m.kind).root:m.kind?shopCar(m.kind,paints[tinta(want)]).root:m.body===6?gt3Car(paints[2]).root:realCar(paints[tinta(want)],coupe(paints[tinta(want)],true,m.body??0)).root,[x,z]=at(loft,8.6,[-7.7,-5,-2.3][i])
   root.position.set(x,.4,z);root.rotation.y=-loft.dir*Math.PI/2+Math.PI;scene.add(root);shown[i]={id:want,root}
  }
 }
 // avversari: sei auto diverse tra loro e diverse dalla tua
 const foes=['porsche','mustang','audir8','e36','dodge','m3e30'].map((k,i)=>brandCar(k,k==='audir8'||k==='dodge'?null:[0xf2c230,0x9c1420,0,0x1c4fa8,0,0xe8eaee][i]))
 // colori di carrozzeria comuni per strada
 const street=[0xe9ebee,0x15171b,0x9aa0a8,0x1d3a6e,0x8f1a1f,0x4d545c,0xc9c2b0,0x24503c,0x2f7fb8,0xd8a51e]
 const trafficCars=new Map()
 let partiBilico,materialiBilico
 function montaBilico(){
  if(!partiBilico){
   partiBilico=bilico()
   materialiBilico=Object.fromEntries(Object.entries({
    carrozzeria:0xb72822,vetro:0x233d50,nero:0x181b20,cromo:0xbac3c9,
    grigio:0x636b73,luci:0xffe6b0,interno:0x303238,telo:0xd9dfe4,ruota:0x242528
   }).map(([k,color])=>[k,new T.MeshStandardMaterial({color,roughness:k==='vetro'?.2:k==='cromo'?.29:.74,metalness:k==='cromo'?.78:.12})]))
  }
  const root=new T.Group(),corpo=new T.Group(),ruote=[]
  const {motrice,rimorchio,ruota,assiMotrice,assiRimorchio,ralla}=partiBilico
  corpo.rotation.y=Math.PI
  root.add(corpo)
  function sezione(geometrie,assi,z){
   const gruppo=new T.Group()
   gruppo.position.z=z
   corpo.add(gruppo)
   for(const [nome,geo] of Object.entries(geometrie)){
    const mesh=new T.Mesh(geo,materialiBilico[nome])
    mesh.castShadow=false
    mesh.receiveShadow=true
    gruppo.add(mesh)
   }
   for(const asse of assi){
    for(let i=0;i<(asse.gemella?2:1);i++){
     const g=new T.Mesh(ruota,materialiBilico.ruota)
     g.position.set(asse.x-Math.sign(asse.x)*i*.335,.5,asse.z)
     if(asse.x<0)g.rotation.y=Math.PI
     g.castShadow=false
     gruppo.add(g)
     ruote.push(g)
    }
   }
  }
  sezione(motrice,assiMotrice,5.38)
  sezione(rimorchio,assiRimorchio,5.38+ralla.zMotrice-ralla.zRimorchio)
  root.userData.roll=(v,dt)=>{for(const g of ruote)g.rotation.x+=v*dt*2}
  root.userData.seat=new T.Group()
  root.userData.seat.userData.fill=()=>{}
  root.userData.lamps={set(){}}
  return root
 }
 const autobusTraffico=new Map()
 for(const id of [126,143]){
  const root=montaBilico()
  root.visible=false
  others.add(root)
  autobusTraffico.set(id,root)
  trafficCars.set(id,root)
 }
 for(const id of [29,69,109]){
  const m=montaAutobus()
  m.visible=false
  others.add(m)
  autobusTraffico.set(id,m)
  trafficCars.set(id,m)
 }
 for(const id of [17,77]){
  const m=montaTram()
  m.visible=false
  others.add(m)
  autobusTraffico.set(id,m)
  trafficCars.set(id,m)
 }
 function trafficCar(t){
  if((t.autobus||t.bilico||t.tram)&&autobusTraffico.has(t.id)){
   const m=autobusTraffico.get(t.id)
   if(m.parent!==others)others.add(m)
   trafficCars.set(t.id,m)
   return m
  }
  if(!trafficCars.has(t.id)){
   const [kind]=FLEET[t.kind],m=brandCar(kind,/audir8|evoque|dodge/.test(kind)?null:street[(t.id*7+t.kind*3)%street.length]).root
   m.userData.seat=occupant(m,kind,t.hw,DRIVERS[t.id*7%DRIVERS.length]);m.userData.lamps=lamps(m,kind);m.visible=false;others.add(m);trafficCars.set(t.id,m)
  }
  return trafficCars.get(t.id)
 }

 const parade=new Drive(()=>{})
 let cabinT=0;renderer.localClippingEnabled=true
 const polsoCam=new T.PerspectiveCamera();let polsoK=0
 const cab=interior();const hoseA=new T.Vector3(),hoseB=new T.Vector3();let hose=null,avatar=human(),pilotIn=human(),worn='business_male_01/0',lit=null;const network=new T.Group(),business=new T.Group(),peers=[]
 scene.add(avatar.root,network,business)

 const {clerks,turntables}=buildInteriors(business),roomsTick=buildRooms(business,clerks,renderer)
 const serviti=servizio(scene)
 const beacon=new T.Mesh(new T.TorusGeometry(4,.22,12,36),new T.MeshBasicMaterial({color:0x42ffdb}))
 business.add(beacon)

 // 16 distinct civilian pedestrians + 6 police cruisers/interceptors + 2 police helicopters
 // un corpo per ogni volto: chi esce di scena torna con un'altra persona, mai due uguali insieme
 const bodies={},walker=k=>bodies[k]??=(()=>{const p=human(null,.97+(k*7%5)*.015,STREET[k]);p.root.visible=false;business.add(p.root);return p})()
 // Volanti: Alfa Romeo Giulietta Polizia di Stato con sportello che si apre quando l'agente scende
 const copMeshes=Array.from({length:8},(_,i)=>{const g=patrol(CC.has(i));g.root.visible=false;business.add(g.root);g.crew=[-1,1].map((s,j)=>occupant(g.root,g.kind,.93,SQUAD[i*2+j]?.[0]||PATROL[j],s));return g})
 // Agenti a piedi (12) e traccianti dei colpi con lampo di volata
 const navy=new T.MeshStandardMaterial({color:0x14203a,roughness:.7})
 // due agenti diversi per volante; con 5 o più stelle arrivano anche le squadre speciali
 const officerMeshes=Array.from({length:16},(_,i)=>{const [k,c=null,o=1]=SQUAD[i],p=human(c,[1,.98,1.02,.99,1.01,.97][i%6],k,o);p.style.gun='nove';p.root.visible=false;business.add(p.root);return p})
 const cast={},castUsed=[]
 // reazione al colpo, zoppia, mano sulla ferita e verso della caduta
 const harm=(st,o)=>{st.hit=o.hitT||0;st.hitZ=o.hitZ;st.hitA=o.hitA||0;st.lame=o.lame||0;st.hold=o.bleed>0&&!(o.down>0)?1:0;st.fallDir=o.fallDir||1}
 // lettera colorata sopra chi ti dà lavoro, casse da prendere e borsa di chi scappa
 const letters={},letterOf=(l,color)=>{const k=l+color;if(!letters[k]){const map=texture(128,128,c=>{c.beginPath();c.arc(64,64,56,0,7);c.fillStyle=color;c.fill();c.lineWidth=8;c.strokeStyle='#14141f';c.stroke();c.fillStyle='#14141f';c.font='900 84px "Barlow Condensed",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(l,64,70)}),s=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,toneMapped:false}));s.userData.noAO=true;s.scale.setScalar(.62);business.add(s);letters[k]=s}return letters[k]}
 const cargo=[],cargoOf=i=>{if(!cargo[i]){const g=new T.Group(),box=(w,h,d,y,mat)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.y=y;m.castShadow=m.receiveShadow=true;g.add(m);return m},card=new T.MeshStandardMaterial({color:0x9a7146,roughness:.92}),tape=new T.MeshStandardMaterial({color:0xcbb387,roughness:.5});box(.62,.46,.5,.23,card);box(.1,.464,.504,.232,tape);box(.624,.03,.504,.44,card);business.add(g);cargo[i]=g}return cargo[i]}
 const brief=new T.Group();{const skin=new T.MeshStandardMaterial({color:0x2a1c14,roughness:.45}),brass=new T.MeshStandardMaterial({color:0xc9a24b,metalness:1,roughness:.3}),b=new T.Mesh(new T.BoxGeometry(.12,.32,.46),skin);b.castShadow=true;brief.add(b);const h=new T.Mesh(new T.TorusGeometry(.065,.013,6,12,Math.PI),skin);h.rotation.y=Math.PI/2;h.position.y=.16;brief.add(h);for(const z of [-.13,.13]){const c=new T.Mesh(new T.BoxGeometry(.125,.05,.04),brass);c.position.set(0,.11,z);brief.add(c)}business.add(brief)}
 // fumo e fiamme dell'auto rovinata, palla di fuoco delle esplosioni
 const fx=effects(scene,ground),signs=marks(scene,ground)
 // carrozzeria bruciata: un solo materiale nero opaco al posto di tutti gli altri
 const coal=new T.MeshStandardMaterial({color:0x2b2623,roughness:.94,metalness:.1})
 function char(root,on){if(!root||!!root.userData.coal===!!on)return;root.userData.coal=on;root.traverse(o=>{if(!o.isMesh||o.isSprite)return;if(on){o.userData.skin=o.material;o.material=coal}else if(o.userData.skin){o.material=o.userData.skin;delete o.userData.skin}})}
 let shotT=0,fumeT=0,wheelT=0,idleT=0
 function wrecks(sim,dt){
  const c=sim.parked||sim,hp=sim.carHp??100;fumeT-=dt
  if(hp<38&&fumeT<=0&&!sim.spenta&&!sim.parked?.nascosta){
   fumeT=sim.burn>0?.05:hp<=0?.09:hp<25?.1:.3
   const x=c.x+Math.sin(c.a)*1.5+(Math.random()-.5)*.8,z=c.z-Math.cos(c.a)*1.5+(Math.random()-.5)*.8,y=ground(x,z)
   if(sim.burn>0&&Math.random()<.65)fx.puff('fire',x,y+.85,z);else fx.puff(hp<25?'black':'engine',x,y+.95,z,0,.8,0,hp<=0?.85:hp<25?.6:1)
   if((sim.burn>0||hp<=0)&&Math.random()<.3)fx.spark(x,y+1,z,(Math.random()-.5)*2,2+Math.random()*2,(Math.random()-.5)*2,.9,0,2)
  }
  // fumo e fiamme delle auto colpite dagli spari
  if((shotT-=dt)<=0){shotT=.09
   for(const t of [...sim.traffic||[],...sim.cops||[]]){
    const life=t.hp??100;if(!(life<45||t.burn>0||t.burnt)||t.spento||t.active===false||Math.hypot(t.x-sim.x,t.z-sim.z)>120)continue
    const h=(t.hl||2.13)*.66,x=t.x+Math.sin(t.a)*h+(Math.random()-.5)*.8,z=t.z-Math.cos(t.a)*h+(Math.random()-.5)*.8,y=ground(x,z)
    if(t.burn>0){fx.puff('fire',x,y+.85,z,0,.6,0,.9);if(Math.random()<.5)fx.puff('black',x,y+1.2,z,0,1,0,.7)}else if(Math.random()<(t.burnt?.35:life<15?.9:.5))fx.puff(life<15?'black':'engine',x,y+.95,z,0,.8,0,.7)
   }
  }
  for(const m of sim.marks||[]){
   if(m.t==='foro')signs.hole(m.x,m.y,m.z,m.nx,m.nz)
   else if(m.t==='sangue'){for(let i=0;i<3;i++)fx.puff('blood',m.x-m.fx*.1,m.y,m.z-m.fz*.1,m.fx*(1.5-i*1.4)+(Math.random()-.5),.5+Math.random(),m.fz*(1.5-i*1.4)+(Math.random()-.5),.8+m.k*.2);signs.spot(m.x+m.fx*(.5+Math.random()*.9),m.z+m.fz*(.5+Math.random()*.9),.22+Math.random()*.25)}
   else if(m.t==='goccia')signs.spot(m.x+(Math.random()-.5)*.2,m.z+(Math.random()-.5)*.2,.08+Math.random()*.1)
   else if(m.t==='pozza')signs.spot(m.x,m.z,1.15,7)
   else if(m.t==='vetro')for(let i=0;i<9;i++)fx.spark(m.x,m.y,m.z,(Math.random()-.5)*4,1+Math.random()*2.5,(Math.random()-.5)*4,.5,1)
  }
  if(sim.marks)sim.marks.length=0;signs.step(dt)
  for(const b of sim.booms||[])if(!b.lit){b.lit=true;fx.blast(b.x,b.z)}
  // dove arrivano le pallottole: polvere e schegge su muri, asfalto e lamiere
  for(const s of sim.shots||[]){
   if(s.seen)continue;s.seen=true
   const dx=s.tx-s.x,dz=s.tz-s.z,l=Math.hypot(dx,dz)||1,me=Math.hypot(s.tx-sim.x,s.tz-sim.z)
   if(s.cop){if(me<.05){if(!sim.parked)fx.impact(s.tx-dx/l*1.1,ground(s.tx,s.tz)+.85,s.tz-dz/l*1.1,dx/l,dz/l)}else fx.impact(s.tx,ground(s.tx,s.tz)+.05,s.tz,dx/l,dz/l);continue}
   if(!s.what||s.what==='corpo')continue
   fx.impact(s.tx-dx/l*.12,ground(s.tx,s.tz)+Math.max(.03,s.ty??1.15),s.tz-dz/l*.12,dx/l,dz/l)
  }
 }
 const tracerGeo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(new Float32Array(48*6),3))
 const tracers=new T.LineSegments(tracerGeo,new T.LineBasicMaterial({color:0xffd27a,transparent:true,opacity:.9,blending:T.AdditiveBlending,depthWrite:false}))
 tracers.frustumCulled=false;business.add(tracers)
 const flashTex=flashMap(),flashes=Array.from({length:27},()=>{const s=new T.Sprite(new T.SpriteMaterial({map:flashTex,color:new T.Color(2.6,2,1.3),blending:T.AdditiveBlending,depthWrite:false,transparent:true}));s.scale.setScalar(.8);s.visible=false;business.add(s);return s})
 const heliMeshes=Array.from({length:2},()=>{
  const h=policeHeli();h.root.visible=false;business.add(h.root);return h
 })

 const blockade=barriers(business)
 const guestTick=guestWorld(network,ground,(m,x,z,a,v)=>seat(m,x,z,a,v))
 // faro dell'elicottero: illumina davvero la strada attorno a te, di notte
 const search=new T.SpotLight(0xe6f2ff,0,70,.19,.5,1.1);scene.add(search,search.target)

 // Stazioni di servizio (stazione.js): qui la parte al coperto, dove non nevica
 const fuelGroup=new T.Group();scene.add(fuelGroup)
 let fuelTick=null
 let convoglio=0,fianco=0,camY=NaN,camP=0,stringe=1,pronta=null,attesa0=null,giri=0,lustro=0,stretto=0,agio=3.05,dressT=0,warm=false,ride=0,nose=0,lean=0,aimCam=0,zoomIn=0,pull=0
 // altezza e beccheggio di un'auto con le ruote sul marciapiede
 const slope=(x,z,a,fine)=>{const s=Math.sin(a)*1.35,k=-Math.cos(a)*1.35;
  // in città chi guida ha quattro ruote vere: sale con quelle che toccano il marciapiede, di muso o di fianco
  if(fine&&x>-886){const c=Math.cos(a)*.76,n=Math.sin(a)*.76,g=(i,j)=>ground(x+s*i+c*j,z+k*i+n*j),A=g(1,-1),B=g(1,1),C=g(-1,-1),E=g(-1,1);return [(A+B+C+E)/4,Math.atan2(A+B-C-E,5.4),Math.atan2(B+E-A-C,3.04)]}
  const f=ground(x+s,z+k),b=ground(x-s,z-k);if(x>-886)return [(f+b)/2,Math.atan2(f-b,2.7),0]
  // in campagna l'auto si inclina anche di lato
  const c=Math.cos(a)*.8,n=Math.sin(a)*.8;return [(f+b)/2,Math.atan2(f-b,2.7),Math.atan2(ground(x+c,z+n)-ground(x-c,z-n),1.6)]}
 const seat=(root,x,z,a)=>{const [y,p,r]=slope(x,z,a);root.position.set(x,.012+y,z);root.rotation.set(p,-a,r,'YXZ')}
 const soccorsiVivi=soccorsi3d(business,{seat,fx}),piazzaleCamion=autoporto(business,business)
 // il controllo errori degli shader ferma il gioco ad ogni nuovo materiale
 renderer.debug.checkShaderErrors=false
 const mates={}
 const passaggio={t:9,da:null,vista:false,cam:new T.Vector3(),aim:new T.Vector3(),a:new T.Vector3(),m:new T.Vector3()}
 const vedo=new T.Frustum(),vedoM=new T.Matrix4(),sN=new T.Vector3(),sP=new T.Vector3(),sA=new T.Vector3(),sB=new T.Vector3()
 let player,playerKey=-1,change,area,orbit=0,orbitY=0,eraVista=false,lastCamera,quality=1,cfgShadows=true,cfgReflect=true
 /** la scena si disegna alla scala scelta dalla qualità e da quella automatica; lo schermo resta alla risoluzione piena */
 function misura(){lastra.cfg.scala=Math.max(.5,Math.min(1.1,quality)*autoScala);lastra.misura(renderer.domElement.width,renderer.domElement.height)}
 function resize(q=quality,shadows=cfgShadows,reflect=cfgReflect){
  quality=q;cfgShadows=shadows;cfgReflect=reflect
  camera.aspect=innerWidth/innerHeight
  // nitidezza: mai sotto la risoluzione nativa dello schermo
  const px=Math.max(1,Math.min(devicePixelRatio,1.25))
  renderer.setPixelRatio(px);renderer.setSize(innerWidth,innerHeight,false)
  lastra.cfg.campioni=q>1.1?4:q>.75?2:0;lastra.cfg.ombre=q>.75;misura()
  renderer.shadowMap.enabled=shadows&&q>.7
  camera.updateProjectionMatrix()
 }
 resize()
 window.addEventListener('resize',()=>resize())

 // luce calda del negozio in cui ti trovi (una sola, sempre presente: niente ricompilazioni)
 const shopLight=new T.PointLight(0xffe2c0,0,17,1.3);scene.add(shopLight)
 const pool=headPool(scene,ground)
 const beams=[-1,1].map(s=>{const sp=new T.SpotLight(0xfff4e0,0,85,.34,1,1.25);sp.position.set(s*.62,.72,-2.05);sp.target.position.set(s*.4,0,-14);return sp})
 // auto rubate: stesso modello e colore che avevano nel traffico
 const rides=new Map(),tinta=(kind,id)=>/audir8|evoque|dodge/.test(kind)?null:street[(id*7+FLEET.findIndex(f=>f[0]===kind)*3)%street.length],look=(kind,id,own)=>brandCar(kind,tinta(kind,id),own)
 const pesanteCar=k=>({root:k==='autobus'?montaAutobus():k==='tram'?montaTram():montaBilico(),type:k,kind:k,drive(v,t,d,b,n,dt){this.root.userData.roll?.(v,dt)}})
 function rideCar(r){
  const pes=r.kind==='autobus'||r.kind==='tram'||r.kind==='bilico'
  if(!rides.has(r.look))rides.set(r.look,pes?pesanteCar(r.kind):r.camion?Object.assign(camion3d(r.kind,r.colore),{lampade:1}):r.type?rideMesh(r.kind):r.famosa&&!STRADA[r.kind]?shopCar(r.kind,r.colore):r.famosa?Object.assign(brandCar(r.kind,r.colore,true),{kind:'street',seat:null,door:null}):Object.assign(look(r.kind,r.look,true),{kind:'street',seat:null,door:null}))
  const c=rides.get(r.look);if(c.door===null&&!r.type&&!pes)c.door=c.root.getObjectByName('door_l')||null;return c
 }
 // moto parcheggiate e barche ormeggiate; quella coricata resta per terra
 const golfo=flotta(scene,k=>STREET[k*5%STREET.length]),wakes=wake(scene),cancelli=altezzaCancelli.fn=misuratore(scene),schizzi=bagno(scene),clock0=()=>waterTime.value
 const settle=(c,x,z,a,down)=>{if(c.type==='boat')float(c,x,z,a,clock0());else seat(c.root,x,z,a);c.rest?.(down)}
 let fleetSeen=[]
 function fleetCars(s){
  for(const c of fleetSeen)if(c!==player)c.root.visible=false
  fleetSeen=[];if(!s?.fleet)return
  for(const q of s.fleet){if(Math.hypot(q.x-s.x,q.z-s.z)>(q.ride.famosa?125:190))continue;if(q.posa&&!mossa(q.posa)){if(q.free||Math.hypot(q.x-q.x0,q.z-q.z0)>.02)sposta(q.posa);else continue}const c=rideCar(q.ride);if(c===player)continue;if(!c.root.parent)scene.add(c.root);c.root.visible=true;settle(c,q.x,q.z,q.a);if(c.dettagli)c.dettagli.visible=Math.hypot(q.x-s.x,q.z-s.z)<45;fleetSeen.push(c)}
 }
 // cassoni dei furgoni aperti e pacchi per strada: il vano si prepara la prima volta che si apre
 const cassoni=new WeakMap(),IN_BRACCIO=PACCHI.map((_,i)=>({tipo:'portapacco',cosa:'pacco'+i,t:1,dur:1}));let scatole=null,scatoleKey=''
 function corrieri(s){
  const notte=cityGlow.value||0
  if(s?.fleet){const L=furgoni(s).map(v=>v.ride);if(!s.parked&&FURGONI[s.ride?.kind])L.push(s.ride)
   for(const r of L){const q=r.cassone;if(!q)continue;const c=rideCar(r);let k=cassoni.get(c);if(!k&&(q.vd||q.vs||q.dx||q.sx)&&(k=cassone(c.root,r.kind)))cassoni.set(c,k);k?.mostra(q,notte)}}
  const P=s?.pacchi?.filter(p=>Math.abs(p.x-s.x)<90&&Math.abs(p.z-s.z)<90)||[],key=P.map(p=>p.t+','+p.x.toFixed(2)+','+p.z.toFixed(2)+','+p.y.toFixed(2)).join(';')
  if(key!==scatoleKey){scatoleKey=key;if(!scatole&&P.length)scene.add((scatole=mucchio(40)).g);scatole?.metti(P.map(p=>({...p,y:p.y+ground(p.x,p.z)})))}
 }
 // l'auto lasciata in giro resta dov'è
 let spareRoot=null
 function spareCar(s,settings){
  const q=s?.spare,own=q?(q.ride?rideCar(q.ride):getHero(models[settings.model??0],(settings.paint??0)%paints.length)):null,want=own?.root||null
  if(spareRoot&&spareRoot!==want&&spareRoot!==player?.root)scene.remove(spareRoot)
  spareRoot=want;if(!want||want===player?.root)return
  if(!want.parent)scene.add(want)
  want.visible=true;settle(own,q.x,q.z,q.a,q.down)
 }
 /** l'auto lasciata torna intera: carrozzeria, vetri e sportelli, senza l'abitacolo */
 const intera=(c,sim)=>{if(c?.cabin?.dentro){c.cabin.dentro=false;c.cabin.tick({on:false,steer:0,dt:0,sim:sim||{v:0,turn:0},info:{}})}}
 function ensurePlayer(paint=0,modelIdx=0,ride=null){
  const model=models[modelIdx],nextKey=ride?'r'+ride.look:(model?.kind||model?.body||0)+'/'+(paint%paints.length)
  if(player&&playerKey===nextKey){if(!ride&&!player.type)vesti(player,model?.kind,montaggio(modelIdx));return}
  if(player){intera(player);scene.remove(player.root)}
  player=ride?rideCar(ride):getHero(model,paint%paints.length)
  // Fari veri: due proiettori + luci emissive anteriori, accesi/spenti con H o freccia destra del pad
  for(const [i,sp] of beams.entries()){const s=i?1:-1,one=!!player.type;player.root.add(sp,sp.target);sp.position.set(one?s*.05:s*.62,one?1:.72,one?-.9:-2.05);sp.target.position.set(s*.4,.75,-14)}
  if(!player.lights){
   const car=player;if(!car.type)car.glow=car.fari||lamps(car.root,ride?ride.kind:model?.kind||(model?.body===6?'gt3':'458'))
   player.lights=on=>{beams.forEach(b=>b.intensity=on?60:0);player.on=on;if(player.lamps)player.lamps.emissiveIntensity=on?4:0}}
  playerKey=nextKey
  scene.add(player.root)
 }

 function load(track,paint=0,modelIdx=0){
  ensurePlayer(paint,modelIdx)
  if(area!==track){
   clearGroup(scenery);others.clear()
   area=track;fuelGroup.visible=!track
   change=track?course(scenery,track):city(scenery,renderer)
   if(!track){fuelGroup.clear();const pumps=stationsIn(scenery,fuelGroup),monaco=monacoIn(scenery,fuelGroup,renderer),casino=sanremoIn(scenery,fuelGroup,renderer),moto=rivieraIn(scenery,fuelGroup,renderer),chiesa=chiesaIn(scenery,fuelGroup,renderer),banca=bancaIn(scenery,fuelGroup,renderer),kfc=kfcIn(scenery,fuelGroup,renderer),grill=grigliaIn(scenery,fuelGroup,renderer),fitness=fitnessIn(scenery,fuelGroup,renderer),mercato=mercatoIn(scenery,fuelGroup,renderer),ospedale=ospedaleIn(scenery,fuelGroup,renderer),casa=residenzaIn(scenery,fuelGroup,renderer),speed=speedworksIn(scenery,fuelGroup,renderer),scalo=scaloIn(scenery,fuelGroup,renderer),nuovi=nuoviIn(scenery,fuelGroup,renderer);fuelTick=(s,t,d)=>{scalo(s,t,d,camera);pumps(s,t,d);monaco(s,t,d,camera);casino(s,t,d,camera);moto(s,t,d,camera);chiesa(s,t,d,camera);banca(s,t,d,camera);kfc(s,t,d,camera);grill(s,t,d,camera);fitness(s,t,d,camera);mercato(s,t,d,camera);ospedale(s,t,d,camera);casa(s,t,d,camera);nuovi(s,t,d,camera);speed(s,t,d)};for(const s of stations)if(!s.plaza)wayside(scenery,fuelGroup,s.sx+s.dir*8.6,ground(s.x,s.z),s.z,s.dir)}
   spezza(scenery);if(!track)spezza(fuelGroup);dress(scenery);road=scenery.children.find(o=>o.material?.userData?.mirror)
   road.material.userData.mirror.value=waterUniforms.mirror.value=buffer.texture
   trafficCars.clear()
  }
  for(const f of foes)others.remove(f.root)
  if(track)for(let i=1;i<foes.length;i++)others.add(foes[(paint+i)%6].root)
  orbit=0;orbitY=0;lastCamera=null
 }

 // Segni di frenata/derapata: 1800 impronte di gomma scure sull'asfalto, le più vecchie lasciano posto alle nuove
 // Texture gomma: bordi sfumati e battistrada leggero, ripetuta lungo la striscia (niente quadretti)
 const tread=(()=>{const cv=document.createElement('canvas');cv.width=64;cv.height=64;const g=cv.getContext('2d');const gr=g.createLinearGradient(0,0,64,0);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.25,'rgba(255,255,255,.85)');gr.addColorStop(.75,'rgba(255,255,255,.85)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);g.globalCompositeOperation='destination-out';g.fillStyle='rgba(0,0,0,.25)';for(let y=0;y<64;y+=8)g.fillRect(0,y,64,3);const t=new T.CanvasTexture(cv);return t})()
 const MARKS=4000,markMesh=new T.InstancedMesh(new T.PlaneGeometry(.26,1).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x0b0b0c,roughness:.95,alphaMap:tread,transparent:true,opacity:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),MARKS)
 markMesh.count=0;markMesh.frustumCulled=false;markMesh.receiveShadow=true;scene.add(markMesh)
 let markIdx=0;const markM=new T.Matrix4(),markQ=new T.Quaternion(),markS=V(1,1,1),lastMark=[null,null]
 function skid(on){
  if(!on||!player||area){lastMark[0]=lastMark[1]=null;return}
  ;[-1,1].forEach((side,k)=>{
   const w=V(player.type?0:side*.8,.018,player.type?.6:1.3).applyQuaternion(player.root.quaternion).add(player.root.position);w.y=ground(w.x,w.z)+.03
   const prev=lastMark[k];if(prev&&prev.distanceTo(w)<.12)return
   const dir=prev?Math.atan2(w.x-prev.x,w.z-prev.z):-player.root.rotation.y
   if(prev&&prev.distanceTo(w)>2){lastMark[k]=w;return}
   const len=prev?prev.distanceTo(w):.12
   markQ.setFromAxisAngle(V(0,1,0),dir);markS.set(1,1,len)
   markM.compose(prev?w.clone().lerp(prev,.5):w,markQ,markS)
   markMesh.setMatrixAt(markIdx,markM);markIdx=(markIdx+1)%MARKS;markMesh.count=Math.max(markMesh.count,markIdx||MARKS)
   markMesh.instanceMatrix.needsUpdate=true;lastMark[k]=w
  })
 }
 // fumo delle gomme, acqua, neve o terra alzate dalle ruote, scintille degli urti, vapore dello scarico
 function particles(p,dt,active,crash,sim,v){
  // sulla neve niente strisce nere delle gomme: sembrano ombre
  skid(active&&season.cover<.35)
  const land=player&&player.type!=='boat'&&!(sim&&sim.parked),bike=player?.type==='moto',a=player?-player.root.rotation.y:0,sx=Math.sin(a),sz=-Math.cos(a),cx=Math.cos(a),cz=Math.sin(a)
  if(crash&&player)fx.crash(p.x+sx*2.05+cx*(Math.random()-.5)*1.4,p.y+.5,p.z+sz*2.05+cz*(Math.random()-.5)*1.4,sx,sz)
  if(sim&&dt>0&&!area){
   const s=sim.smash;if(s){sim.smash=null;const y=ground(s.x,s.z),n=Math.min(1,s.k/12)
    if(s.mat==='albero')for(let i=0;i<5+n*9;i++){const q=Math.random()*6.283,r=.4+Math.random()*1.9;fx.puff(season.cover>.35?'powder':'dust',s.x+Math.cos(q)*r,y+(season.cover>.35?3.4:.6)+Math.random()*2.4,s.z+Math.sin(q)*r,Math.cos(q)*.5,-.6,Math.sin(q)*.5,.9,.8)}
    else if(s.mat==='muro'||s.mat==='ringhiera')for(let i=0;i<2+n*6;i++)fx.puff('chip',s.x,y+.3+Math.random()*.7,s.z,(Math.random()-.5)*3,.6+Math.random(),(Math.random()-.5)*3,1.4+n,.8)
    if(s.mat!=='legno'&&s.mat!=='albero'&&s.k>3)fx.crash(s.x,y+.55,s.z,-sx,-sz,.5+n*1.4)}
   if(sim.grind>0)for(let i=0;i<3;i++)fx.spark(sim.grindAt.x,ground(sim.grindAt.x,sim.grindAt.z)+.4+Math.random()*.35,sim.grindAt.z,sx*v*.5+(Math.random()-.5)*4,.6+Math.random()*2.6,sz*v*.5+(Math.random()-.5)*4,.22+Math.random()*.3)
  }
  if(!land||!sim||dt<=0)return
  const fast=Math.abs(v),wet=area?0:soaked.value,snow=area?0:season.cover,dirt=sim.offroad&&!area&&p.x<-880
  const kind=active?(snow>.35?'powder':wet>.4?'spray':dirt?'dust':'tyre'):fast>7?(dirt&&snow<.35?'dust':snow>.35?null:wet>.35?'spray':null):null
  if(kind){
   wheelT-=dt
   if(wheelT<=0){
    const gap=wheelT=active?.026:Math.max(.028,.42/fast)
    for(const side of bike?[0]:[-1,1]){
     const back=(bike?.75:1.35)+Math.random()*fast*gap,x=p.x-sx*back+cx*side*.78,z=p.z-sz*back+cz*side*.78,y=ground(x,z)+.12,k=active?1:.55+Math.min(.7,fast*.02)
     fx.puff(kind,x,y,z,sx*v*.32+cx*side*.7+(Math.random()-.5)*1.2,.5+Math.random()*.8,sz*v*.32+cz*side*.7+(Math.random()-.5)*1.2,k,active?1:.45+Math.min(.55,fast*.02))
     if(kind==='spray')for(let i=0;i<2;i++)fx.spark(x,y,z,sx*v*.35+cx*side*(1+Math.random()*2),1.2+Math.random()*2.4,sz*v*.35+cz*side*(1+Math.random()*2),.4,1,9)
    }
   }
  }else wheelT=0
  // al minimo, col freddo, dallo scarico esce vapore
  if(fast<4&&!area&&(season.now===3||cityGlow.value>.9)&&(idleT-=dt)<0){idleT=bike?.34:.2;const x=p.x-sx*(bike?1:2.25)+cx*.3,z=p.z-sz*(bike?1:2.25)+cz*.3;fx.puff('vapor',x,ground(x,z)+.32,z,-sx*.8,.1,-sz*.8,.7,.45)}
 }

 function render(view,sim,settings,time,dt,camMode,back,brake,film){
  // vista interna: finché il personaggio sta salendo si guarda da fuori, poi si passa dentro (mai la telecamera nella sua testa)
  if(camMode===2&&sim?.doorAnim?.in&&!sim.doorAnim.done&&!sim.parked)camMode=0
  const inizio=performance.now()
  ensurePlayer(settings.paint??0,settings.model??0,!area&&sim?.traffic?sim.ride:null);fleetCars(!area&&sim?.traffic?sim:null);golfo(!area&&sim?.golfo?sim:null,dt||.016,clock0(),camera.position);spareCar(!area&&sim?.traffic?sim:null,settings);corrieri(!area&&sim?.traffic?sim:null)
  const show=view==='title'||view==='garage'||view==='film',intro=view==='film'
  const ratio=camera.aspect,wide=Math.min(1,ratio/1.6)
  const driver=show?parade:sim
  if(show)parade.step(dt,{steer:0})
  change(driver.time,driver.collected,camera)
  let {v,turn,drift,boost,shock}=driver
  let pos,angle,pitch=0,fov=54,aim,cam
  if(show){
   const garage=view==='garage'
   const f=intro?film:time
   const sweep=Math.sin(f*.26)
   angle=garage?0:1.14+sweep*.065
   pos=V(5,.01,33)
   let a=garage?-time*.38+orbit:.48+sweep*.073
   let dist=(garage?6.55:5.94)/Math.max(.61,wide)
   let rise=garage?1.92+orbitY:1.38+Math.sin(f*.31)*.126
   let shift=ratio<1?0:garage?1.69:1.55
   let lift=ratio<1?1.5:.94
   fov=garage?43:43+Math.max(0,(1.6-ratio)*21)
   if(intro){
    shift=0;angle=0
    // Intro lunga: 5 riprese da 12 s che si ripetono con angoli diversi
    const fm=film%12,shot=Math.floor(film/12)%5
    pos.z=91-fm*13.8;v=13.8
    a=fm<4?-1.03+.16*fm:fm<8?.81-(fm-4)*.21:0
    rise=fm<4?1.32:fm<8?1.7:2.55
    dist=fm<4?5.8:fm<8?7:7.45
    lift=fm<8?.83:1.32;fov=fm<8?45:50
    if(shot%2)a=-a;if(shot===2){rise*=1.8;dist*=1.5;fov+=8}if(shot===3){rise=.7;dist=4.4;fov=58}if(shot===4){a+=Math.sin(fm*.5)*1.2}
   }
   cam=pos.clone().add(V(-Math.sin(a)*dist,rise,Math.cos(a)*dist))
   aim=pos.clone().add(V(-Math.cos(a)*shift,lift,-Math.sin(a)*shift))
  }else{
   const p=area?area.sample(sim.s,sim.x):{x:sim.x,z:sim.z,a:sim.a,y:0,pitch:0}
   pos=V(p.x,p.y+.008,p.z);pitch=p.pitch
   const sailing=!area&&player.type==='boat'
   if(sailing&&!sim.parked){ride=float(player,p.x,p.z,p.a,clock0());pos.y=ride;pitch=0;nose=player.root.rotation.x;lean=player.root.rotation.z}
   else if(!area&&!sim.parked){const s=slope(p.x,p.z,p.a,player.type!=='moto');ride+=(s[0]-ride)*Math.min(1,dt*16);nose+=(s[1]-nose)*Math.min(1,dt*14);lean+=(s[2]-lean)*Math.min(1,dt*12);if(Math.abs(s[0]-ride)>2)ride=s[0];pos.y+=ride;pitch=nose}
   angle=p.a+(area?turn*(drift?.31:.067):0)
   const fixed=settings.calm
   // la telecamera segue dove va l'auto, non solo dove punta il muso: in derapata si vede il fianco
   const slide=!area&&Math.abs(v)>5?Math.atan2(sim.vx||0,Math.abs(v))*.6:0
   // visuale stabile: sterzate, dossi e piega arrivano alla telecamera già smussati (in moto ancora di più)
   const moto=player.type==='moto';fianco+=((area?0:slide)*(moto?.3:1)-fianco)*Math.min(1,dt*3.2)
   let target=p.a+(area?delta(area.sample(sim.s+9).a,p.a)*.37:fianco)
   lastCamera=lastCamera==null?target:lastCamera+delta(target,lastCamera)*(1-Math.exp(-dt*(area?12:moto?5.6:7.5)))
   if(!(Math.abs(pos.y-camY)<1.2)||!dt){camY=pos.y;camP=pitch}camY+=(pos.y-camY)*(area?1:Math.min(1,dt*7));camP+=(pitch-camP)*(area?1:Math.min(1,dt*3))
   const base=pos.clone().setY(camY)
   pull+=((area||fixed?0:clamp((sim.ax||0)*.045,-.42,.5))-pull)*Math.min(1,dt*4)
   const a=lastCamera+orbit+(back?Math.PI:0)
   const hood=camMode===2&&!back
   {const w=player.camion&&sim?.ride?.camion?attaccato(sim)?2.35:1.75:0;convoglio=w&&dt?convoglio?convoglio+(w-convoglio)*Math.min(1,dt*1.6):w:w}
   const far=convoglio?convoglio:player.kind==='motoscafo'?1.65:player.kind==='classico'?1.3:player.type==='boat'?.85:player.type?.68:1
   const dist=hood?-1.26:((camMode===1?10:8.37)+pull)*far
   const h=hood?1.22:(camMode===1?4.18:2.22)*(convoglio?.6+convoglio*.98:far>1?1.5:1)+(sailing?.6:0)
   const shake=fixed?0:shock*.12
   const focus=hood?21:camMode===1?9.5:7
   cam=base.clone().add(V(-Math.sin(a)*dist,h+orbitY-camP*dist*Math.cos(a-p.a),Math.cos(a)*dist))
   aim=base.clone().add(V(Math.sin(a)*focus,(hood?.66:camMode===1?.79:1.46)+camP*focus*Math.cos(a-p.a),-Math.cos(a)*focus))
   if(!area&&!hood){
    const lx=cam.x-pos.x,lz=cam.z-pos.z,l=Math.hypot(lx,lz)||1,free=ray(pos.x,pos.z,lx/l,lz/l,l+.5,false,'car')-.5
    // un muro o un palo dietro avvicina la telecamera in fretta, poi torna indietro piano: niente salti
    const vuole=free<l?Math.max(.12,free/l):1;stringe=dt?stringe+(vuole-stringe)*Math.min(1,dt*(vuole<stringe?15:2.4)):vuole
    if(stringe<.995){cam.lerpVectors(base.clone().setY(camY+1.2),cam,stringe);cam.y=Math.max(cam.y,camY+Math.min(1.9,h))}
    if(cam.x<-880)cam.y=Math.max(cam.y,ground(cam.x,cam.z)+.9)
   }
   cam.x+=(Math.random()-.5)*shake;cam.y+=(Math.random()-.5)*shake
   fov=(hood?66:49)+(fixed?0:Math.abs(v)*.095+(boost?5:0))+Math.max(0,1.2-ratio)*30
  }

  const foot=!show&&!!sim.parked
  const inside=!show&&!foot&&camMode===2&&!back
  // uscendo dalla vista interna l'auto torna intera subito, prima che lo sportello venga misurato e aperto
  if(!inside)intera(player,sim)
  // Visuale interna: restiamo dentro l'abitacolo vero della Ferrari (volante, cruscotto, montanti)
  player.root.visible=!sim?.parked?.nascosta
  avatar.root.visible=foot
  business.visible=!area&&!show

  // completo comprato da Moda Levante
  const kind=heroKind(settings),wear=kind+'/'+(settings.outfit||0)
  if(wear!==worn){worn=wear;const c=OUTFITS[settings.outfit||0]?.[1]??null,dress=o=>{inPedana.look=kind;const h=human(c,1,kind);h.root.userData.persona=1;o.root.parent.add(h.root);o.root.removeFromParent();return h};if(!pilotIn.root.parent)player.root.add(pilotIn.root);avatar=dress(avatar);pilotIn=dress(pilotIn);avatar.root.visible=foot}
  lit=null
  if(business.visible){
   giocata.giro=orbit;giocata.su=orbitY;fuelTick?.(sim,time,dt);lit=roomsTick(sim,time,dt,foot?camera.position:null);garageTick(sim)
   turntables.forEach(t=>{t.rotation.y=time*.55})
   clerks.forEach(c=>{
    c.clerk.root.visible=Math.abs(c.x-sim.x)+Math.abs(c.z-sim.z)<90
    if(!c.clerk.root.visible)return
    const h=sim.heist?.shop===c.shop?sim.heist:null,st=c.clerk.style
    // sotto tiro: mani in alto, poi riempie il borsone; appena si sente libero preme l'allarme e chiama
    st.hands=h&&(h.t<1.6||h.off>.3&&h.off<1.6)?1:0;st.talk=h?.held&&h.t>=1.6||sim.inside===c.shop&&!h&&!sim.robbed?.[c.shop]?1:0
    st.phone=!h&&sim.robbed?.[c.shop]>270?2:0
    if(h||!serviti.commesso(c,sim.act,dt)){st.gesto=null;c.qa=null;c.clerk.pose(c.x,c.z,c.yaw,0,0,dt)}
   })
   if(sim.peds){
    for(const k in bodies)bodies[k].root.visible=false
    sim.peds.forEach((p,i)=>{
     const w=walker(p.look)
     w.style.fall=p.down>1?1:0;w.style.composto=p.composto||0;harm(w.style,p)
     // chi finisce tra la telecamera e te non copre la vista
     w.root.visible=!foot||Math.hypot(p.x-camera.position.x,p.z-camera.position.z)>1.5
     // chi è fermo ogni tanto guarda il telefono; spaventato chiama la polizia
     w.style.hands=p.hands>0&&!p.down?1:0;w.style.talk=sim.talk===p.id?1:0;w.style.punch=p.punch>0?Math.min(1,p.punch/.5):0;w.style.punchHand=1
     w.style.phone=p.down>0||p.hands>0?0:p.film>0?1:sim.report&&i===sim.report.by?2:p.pause>1&&!p.scared&&i%3===0?1:0
     // quando piove chi ce l'ha apre l'ombrello, gli altri affrettano il passo
     w.style.ombrello=!area&&weather.rain>.12&&p.ombrello&&!p.scared&&!p.down?p.ombrello:0
     w.style.mosse=p.mosse??=scegli(((p.look*.618+i*.377)%1),'strada');w.style.seme=(p.look*.37+i*.113)%1
     w.pose(p.x,p.z,p.a,sim?.fermo?0:p.curSpeed??p.speed,p.down>0?Math.max(.001,p.y||0):0,dt,p.wave)
    })
   }
   if(sim.cops){
    copMeshes.forEach((m,i)=>{
     const c=sim.cops[i]
     m.root.visible=!!c?.active
     if(!m.root.visible)return
     seat(m.root,c.x,c.z,c.a,c.v)
     m.flash(time+i*.3,c.v,c.turn,dt,!c.ferma&&(sim.officers||[]).some(o=>o.car===i&&o.active))
     char(m.root,c.burnt);(m.glow??=lamps(m.root,m.kind)).set({head:c.burnt||c.broken?0:cityGlow.value>.35?.9:.35,tail:!c.burnt&&!c.broken&&cityGlow.value>.35?1:0,brake:!c.burnt&&!c.broken&&(c.v<(m.lastV??0)-.03||Math.abs(c.v)<.3)});m.lastV=mix(m.lastV??c.v,c.v,Math.min(1,dt*8))
     // a bordo si vede chi non è ancora sceso
     m.crew.forEach((p,j)=>{const o=sim.officers?.[i*2+j];p.visible=!!o&&!o.active&&!o.lost;if(p.visible)p.userData.fill()})
    })
   }
   if(sim.officers){
    sim.officers.forEach((o,i)=>{
     const m=officerMeshes[i];m.root.visible=o.active
     if(!o.active){flashes[i<12?i:i+11].visible=false;return}
     m.style.gun=sim.stars>3?(i%2?'mp5':'pompa'):'nove';m.style.fall=o.down>0?1:0;const calmo=!!(o.paletta||o.guardia);m.style.paletta=o.paletta||0;m.style.armed=calmo?0:1;m.style.aim=calmo||o.down>0||o.home||o.walk>3.4?0:1;m.style.recoil=Math.max(0,o.fire/.07);harm(m.style,o)
     m.pose(o.x,o.z,o.a,o.down>0?0:o.walk,0,dt,0)
     const f=flashes[i<12?i:i+11];f.visible=o.fire>0;f.material.rotation=Math.random()*6.28
     if(f.visible&&!m.muzzle(f.position))f.position.set(o.x+Math.sin(o.a)*.7,ground(o.x,o.z)+1.35,o.z-Math.cos(o.a)*.7)
    })
    // personaggi della storia: chi ti dà il lavoro e gli uomini di Conti
    for(const m of castUsed)m.root.visible=false
    for(const k in letters)letters[k].visible=false
    brief.visible=false;for(let i=0;i<Math.max(cargo.length,sim.items?.length||0);i++){const it=sim.items?.[i],g=cargoOf(i);g.visible=!!it;if(it){g.position.set(it.x,(it.y??=suoloIn(it.x,it.z)??ground(it.x,it.z))+.02,it.z);g.rotation.y=it.x*3}}
    castUsed.length=0;for(let i=13;i<23;i++)flashes[i].visible=false
    ;[...(sim.actors||[]),...(sim.mate&&!sim.mate.riding?[sim.mate]:[])].forEach((o,i)=>{
     const list=cast[o.skin]??=[];let m=list.find(m=>!castUsed.includes(m));if(!m){m=human(null,1,o.skin);business.add(m.root);list.push(m)}
     castUsed.push(m);m.root.visible=true;harm(m.style,o);m.style.gun=o.gun||'nove';m.style.fall=o.down>0?1:0;m.style.hands=o.hands&&!(o.down>0)?1:0
     m.style.sit=o.sit?1:0;m.style.seat=.47;m.style.eat=o.glass?2:0;const gunner=o.foe||o.armed;m.style.armed=gunner?1:0;m.style.aim=gunner&&!(o.down>0)&&!o.walk?1:0;m.style.recoil=Math.max(0,o.fire/.07);m.style.talk=o.contact&&sim.lines?.length&&Math.hypot(o.x-sim.x,o.z-sim.z)<8?1:0
     m.style.mosse=o.mosse??=scegli((i*.377+.2)%1,'strada');m.style.seme=(i*.31+.15)%1
     const piano=suoloIn(o.x,o.z);m.style.suolo=piano??undefined
     m.pose(o.x,o.z,o.a,o.down>0?0:o.walk,0,dt,0)
     if(o.letter&&o.contact&&!sim.story){const s=letterOf(o.letter,o.color);s.visible=true;if(o.letter==='!')s.scale.set(.3,.3,1);s.position.set(o.x,(piano??ground(o.x,o.z))+(o.letter==='!'?2.04:2.3)+Math.sin(time*2.4)*.05,o.z)}
     if(o.bag){const y=ground(o.x,o.z),fall=o.down>0||o.hands;brief.visible=true;brief.position.set(o.x+Math.cos(o.a)*(fall?.6:.3),y+(fall?.18:.66),o.z+Math.sin(o.a)*(fall?.6:.3));brief.rotation.y=-o.a}
     const f=flashes[13+i];if(f&&o.fire>0){f.visible=true;f.material.rotation=Math.random()*6.28;if(!m.muzzle(f.position))f.position.set(o.x,ground(o.x,o.z)+1.35,o.z)}
    })
    wrecks(sim,dt);soccorsiVivi(sim,time,dt)
  if(!area&&!show)piazzaleCamion(sim?.traffic?sim:null,time,dt||0,camera)
    const arr=tracerGeo.attributes.position.array;let k=0
    for(const s of (sim.shots||[]).slice(-48)){arr.set([s.x,ground(s.x,s.z)+s.y,s.z,s.tx,ground(s.tx,s.tz)+(s.ty??1.1),s.tz],k);k+=6}
    arr.fill(0,k);tracerGeo.attributes.position.needsUpdate=true;tracerGeo.setDrawRange(0,k/3)
   }
   if(sim.helis){
    heliMeshes.forEach((m,i)=>{
     const h=sim.helis[i]
     m.root.visible=!!h?.active
     if(m.root.visible)m.update(time+i,h.x,h.y+ground(sim.x,sim.z),h.z,-h.a,h.tx,ground(sim.x,sim.z),h.tz,cityGlow.value)
    })
    const h=sim.helis[0];search.intensity=h.active&&cityGlow.value>.3?Math.min(620,((h.x-h.tx)**2+h.y**2+(h.z-h.tz)**2)**.55*2.4):0; // stesso chiarore a ogni quota: da vicino non sbianca l'asfalto
    if(h.active){search.position.set(h.x,h.y,h.z);search.target.position.set(h.tx,0,h.tz)}
    blockade(sim.roadblock,ground)
   }
  }

  const room=business.visible&&sim?.inside>=0?places[sim.inside]:lit
  shopLight.intensity=room?room.room?15+34*cityGlow.value:17:0;shopLight.color.setHex(0xffe2c0);shopLight.distance=room?.room?24:17
  const big=room?.room?.hall;if(big){shopLight.distance=60;shopLight.intensity=(sim?.inside>=0?44:26)+14*cityGlow.value;shopLight.color.setHex(room.room.luce||0xffe2c0)}
  {const b=sim?.booms?.[0];if(b&&b.t<.7){shopLight.intensity=260*(1-b.t/.7);shopLight.distance=45;shopLight.color.setHex(0xff8a3a);shopLight.position.set(b.x,ground(b.x,b.z)+2.5,b.z)}}
  if(room)shopLight.position.set((room.x0+room.x1)/2,big?room.room.lampada||7.4:3.5,room.z+1.2)
  // casa su più piani: la luce segue il piano dove si è
  if(room?.room?.luci){shopLight.intensity=room.room.forza+3*cityGlow.value;const [X,Z,h]=room.room.luci[sim?.inside>=0?piede.lv:0],[lx,lz]=at(room,room.room.fronte-Z,room.dir*X);shopLight.position.set(lx,h,lz)}
  const target=business.visible&&navpoint(sim)
  beacon.visible=!!target&&!(sim.goal&&sim.parked&&target.dist<30)
  if(target){beacon.position.set(target.x,ground(target.x,target.z)+3,target.z);beacon.lookAt(cam)}

  // aloni sui fanali veri e proiettori davanti al paraurti: la luce non finisce più sul cofano
  if(player?.glow){player.glow.set({head:player.on?1:0,tail:player.on?1:0,brake:!foot&&!show&&!!brake});const f=player.glow.at?.f;if(f&&beams[0].userData.on!==player){beams[0].userData.on=player;beams.forEach((b,i)=>{b.position.set((i?1:-1)*f[0],f[1],f[2]-.12);b.target.position.set((i?1:-1)*1.2,.95,f[2]-12)})}}else beams[0].userData.on=null
  player?.lights?.(!!settings.lights||!!sim&&sim.x<-880&&cityGlow.value>.55) // fuori città, col buio, si accendono da soli
  // posto di guida misurato sul tetto vero dell'auto: vale per chi guida, per il passeggero e per la salita e la discesa
  if(player&&!player.type&&!player.fit&&!(player.prova>0)){player.prova=15;player.fit=posto(player.root,'io-'+(sim?.ride?.kind||player.kind||playerKey.split('/')[0]),...(seduta(sim?.ride?.kind||player.kind)||sim?.ride&&!sim.ride.famosa&&sedile(sim.ride.kind,sim.ride.size?.hw||.9)||[.37,.22,.96]))}
  if(player?.prova>0)player.prova--
  const fit=player?.fit||{x:.37,z:.25,y:.4,k:1,tetto:1.4},basso=clamp((1.52-fit.tetto)/.36,0,1),siedi=(h,x,k=1)=>{h.root.scale.setScalar(k);h.style.seat=fit.y/k}
  // Entrata e uscita: sportello, gesto di sedersi o alzarsi, chiusura
  const da=sim?.doorAnim,tr=v=>T.MathUtils.smoothstep(v,0,1);let doorOn=false,open=0
  const still=()=>Object.assign(avatar.style,{armed:0,aim:0,phone:0,talk:0,eat:0,lift:0,fall:0,sit:0,rise:0,swing:0,reach:0,punch:0,astride:0})
  if(da&&!da.done){
   // salita.js: strada fino al veicolo, poi mani, piedi, busto e bacino uno per uno
   const car=sim.parked||sim,put=(x,z)=>V(x,0,z).applyAxisAngle(V(0,1,0),-car.a).add(V(car.x,0,car.z)),st=avatar.style
   if(!da.q){
    const p=V(da.fx-car.x,0,da.fz-car.z).applyAxisAngle(V(0,1,0),car.a)
    if(player.camion){const k=player.scala;da.lato=-1;da.q={camion:1,hw:k.W,hl:k.hl,sx:-fit.x,sz:fit.z,y0:k.y0,seat:fit.y,k:1};da.mossa=da.in?TC.entra:TC.esce}
    else if(da.bike){const [,ry,rz]=player.rider||[0,.85,.2],hw=.42;da.q={ry,rz,hw,hl:1.05,seat:ry,k:1,lean:player.lean||0,grip:player.grip||[.33,1.02,rz-.5],peg:player.peg||[.22,.4,rz+.12]};da.lato=da.in?(p.x>.05?1:-1):da.lato||-1;da.mossa=da.in?TEMPI.sale:TEMPI.scende}
    else{
     const hw=player.larga??=misuraFianco(player.root,fit.z),k=fit.k||1,modello=sim.ride?.kind||player.kind,scheda=!!player.cabin?.riveste;da.lato=da.lato||-1
     if(!player.door||da.lato>0||scheda){const q={kind:modello,hw,sz:fit.z,tetto:Math.min(2.2,fit.tetto>3?1.25:fit.tetto),cintura:fit.y+.5,dietro:player.dietro,...(scheda?misurePorta(modello):{})};if(!player.door||scheda)player.door=sportello(player.root,q,-1)||player.door;if(da.lato>0)player.doorR||=sportello(player.root,q,1)}
     const D=da.lato>0?player.doorR:player.door,h=D?.userData.fatto?V(-hw+.04,0,D.userData.z0):player.door?.parent?player.door.getWorldPosition(V(0,0,0)).sub(player.root.position).applyAxisAngle(V(0,1,0),car.a):V(-hw+.04,0,fit.z-.84),cz=Math.abs(h.x)>.4&&h.z<fit.z-.3?h.z:fit.z-.84
     da.q={hw,hl:sim.ride?.size?.hl||2.2,sx:-fit.x,sz:fit.z,sy:fit.y,seat:fit.y,k,basso,soglia:clamp(fit.y-.02,.3,.52),cx:-hw+.04,cz,ap:D?.userData.moto,L:clamp(fit.z+.36-cz,.95,1.3),my:clamp(fit.y+.36,.62,1.02),by:clamp(fit.y+.56,.8,1.25)}
     da.mossa=(da.in?TEMPI.entra:TEMPI.esce)+(da.lato>0?TEMPI.scorre:0)
    }
    const A=da.q.camion?{x:ai(da.q)[0],z:ai(da.q)[1]}:da.bike?sella(0,da.q):{x:davanti(da.q)[0],z:davanti(da.q)[1]};da.via=da.in?cammino(giro([p.x,p.z],[-da.lato*A.x,A.z],da.q.hw,da.q.hl),da.fretta):{T:0};da.walk=da.via.T;da.dur=da.walk+da.mossa;da.lock=true;da.dir=da.fa??car.a;da.x0=da.fx;da.z0=da.fz
   }
   da.t+=dt;const q=da.q,t=da.t-da.walk;let P=null,a=0,v=0
   if(t<0){const c=da.via.at(da.t);P={x:c.x,z:c.z};a=car.a+c.a;v=c.v;st.auto=null}
   else{
    const sc=da.lato>0&&!da.bike?TEMPI.scorre:0
    if(q.camion)P=da.in?entraCamion(Math.min(t,TC.entra),q):esceCamion(t,q)
    else if(da.bike)P=sella(da.in?t:TEMPI.sale*(1-t/TEMPI.scende),q)
    else if(da.in)P=entra(Math.min(t,TEMPI.entra),q);else P=esce(Math.max(0,t-sc),q)
    if(da.lato>0)P=gira(P)
    // dal lato del passeggero si scivola da un sedile all'altro
    if(sc){const u=da.in?tr((t-TEMPI.entra+.25)/(sc+.2)):tr(1-t/sc);if(u>0){const m=2*q.sx*u;P.x+=m;P.piedi=P.piedi.map(([x,y,z])=>[x+m,y,z]);P.f=Math.max(P.f,.5*Math.sin(Math.PI*u));P.giu-=.12*Math.sin(Math.PI*u)}}
    a=car.a+P.a;open=P.apri
    if(!da.bike){if(!da.s1&&open>.06){da.s1=1;sim.fx?.('dooropen')}if(da.s1&&!da.s2&&open<.04&&t>1){da.s2=1;sim.fx?.('doorshut')}}
   }
   da.dir+=delta(a,da.dir)*(da.fermo?1:1-Math.exp(-dt*(t<.35?11:26)));doorOn=true;const w=put(P.x,P.z),gy=ground(w.x,w.z)
   if(!da.in&&da.lock){const libero=q.camion?t>TC.libero:da.bike?t>.98:t>TEMPI.libero+(da.lato>0?TEMPI.scorre:0);if(t>=da.mossa-.06||da.go&&libero){da.lock=false;sim.x=w.x;sim.z=w.z;sim.a=da.dir}else{const k=tr((t-.55)/(q.camion?2:.95));sim.x=mix(da.x0,w.x,k);sim.z=mix(da.z0,w.z,k)}}
   if(da.in&&da.go&&t>(q.camion?TC.pronto:da.bike?1.08:TEMPI.pronto+(da.lato>0?TEMPI.scorre:0)))da.t=Math.max(da.t,da.dur)
   if(!da.in&&!da.lock)doorOn=false
   if(doorOn){
    still();avatar.root.visible=true;st.casco=da.bike&&(t>=0||da.casco)?1:0
    if(t>=0){const mondo=p=>{const g=put(p[0],p[2]);return [g.x,gy+p[1]-(P.y||0),g.z]};st.auto={giu:P.giu,seat:q.seat+.012,f:P.f,r:P.r,piedi:P.piedi.map(mondo),mani:P.mani.map(mondo),km:P.km,piano:P.piano,polo:P.polo}}
    avatar.root.scale.setScalar(t<0?1:mix(1,q.k,clamp(P.giu,0,1)));avatar.pose(w.x,w.z,da.dir,v,0,dt);if(P.y)avatar.root.position.y+=P.y
   }
   if(da.t>=da.dur){da.done=true;da.lock=false;doorOn=false;if(da.bike)sim.fx?.('step')}
  }
  if(!doorOn){avatar.style.auto=null;avatar.style.casco=0;avatar.style.sit=0;avatar.style.reach=avatar.style.rise=avatar.style.swing=avatar.style.punch=0;avatar.root.scale.setScalar(1)}
  if(da&&!da.done&&da.lato>0&&!da.bike){if(player.doorR)apriPorta(player.doorR,open,1);open=0}else if(player.doorR)apriPorta(player.doorR,0,1)
  if(player.camion)player.apri(da&&!da.done?open:0)
  if(player.door)apriPorta(player.door,open,-1)
  // il rivestimento un lato alla volta, mentre ci si avvicina
  if(da&&!da.done&&!da.bike&&player.cabin?.riveste){const D=[[player.door,-1],[player.doorR,1]].find(([o])=>o?.userData.fatto&&!o.userData.rivestito);if(D)player.cabin.riveste(...D)}
  // il pilota si vede seduto al volante quando guidi
  const nest=player.bank||player.root;if(pilotIn.root.parent!==nest)nest.add(pilotIn.root)
  pilotIn.root.visible=!foot&&!doorOn&&!inside&&!show&&(!!player.fit||!!player.rider)
  pilotIn.style.astride=player.rider&&(!siede(player.kind)||player.pegs)?1:0;pilotIn.style.lean=(player.lean||0)+Math.max(0,sim?.wheelie||0)*.6;pilotIn.style.casco=pilotIn.style.astride&&(player.type==='moto'||player.type==='kart')?1:0;pilotIn.style.tuta=pilotIn.style.astride&&/^(m1000|panigale|gsxr|r3|desmo|h2r|supersport)$/.test(player.kind)?1:player.kind==='kart'?0xb3261f:0;pilotIn.style.grip=player.grip;pilotIn.style.grips=player.grips||null;pilotIn.style.peg=player.peg;pilotIn.style.pegs=player.pegs||null;if(player.pegs)pilotIn.style.grip=PRESA;
  if(pilotIn.root.visible&&player.rider){const [x,y,z]=player.rider;pilotIn.style.sit=1;pilotIn.style.tuck=0;pilotIn.style.wheel=!pilotIn.style.astride;pilotIn.style.clacson=sim?.clacson>0?1:0;pilotIn.style.seat=y;pilotIn.root.scale.setScalar(1);pilotIn.pose(x,z,0,0,0,dt)}
  else if(pilotIn.root.visible){pilotIn.style.sit=1;pilotIn.style.tuck=1;pilotIn.style.wheel=true;pilotIn.style.clacson=sim?.clacson>0?1:0;siedi(pilotIn,0,fit.k);pilotIn.pose(-fit.x,fit.z,0,0,0,dt)}
  // il partner seduto accanto a te, o dietro in moto
  {const m=sim?.mate,on=!!m?.riding&&pilotIn.root.visible;let k=on?m.skin:null
   for(const n in mates)mates[n].root.visible=n===k
   if(on){const h=mates[k]??=human(null,1,k),st=h.style;h.root.userData.persona=1;if(h.root.parent!==nest)nest.add(h.root);h.root.visible=true;st.sit=1;st.casco=player.rider&&player.type==='moto'?1:0;st.grips=player.gripsAmico||null;st.pegs=player.pegsAmico||null
    if(player.rider&&!siede(player.kind)){const [x,y,z]=player.rider;st.astride=1;st.lean=(player.lean||0)*.7+.12;st.seat=y+.07;st.grip=[.17,y+.2,z-.02];st.peg=[.2,y-.4,z+.3];h.pose(x,z+.36,0,0,0,dt)}
    else{st.astride=player.pegs?1:0;st.lean=0;if(player.pegs)st.grip=PRESA;if(player.rider){h.root.scale.setScalar(1);st.seat=player.rider[1]}else siedi(h,0,fit.k);{const q=VEHICLES[player.kind]?.amico;h.pose(player.rider?q[0]:fit.x,player.rider?q[2]:fit.z,0,0,0,dt)}}}}
  // muscoli del protagonista: crescono con l'allenamento
  {const b=settings.town?.body||sim?.bodyData,m=b?[b.petto/100,b.braccia/100,b.gambe/100]:[0,0,0];if(m.some(v=>v>.001)||avatar.big){avatar.big=pilotIn.big=true;avatar.muscle(...m);pilotIn.muscle(...m)}}
  const act=foot?sim.act:null;avatar.style.suolo=act?.quota??undefined;avatar.style.sit=act?.kind==='relax'&&act.siede==null?1:act?.siede||0;avatar.style.seat=act?.kind==='bench'?.5:act?.alto||.47;avatar.style.sedia=act?.siede?1:0;serviti(act,ground);const inPalestra=foot&&!doorOn?act?.ballo?posaBallo(act):act?.skate?posaSkate(act.p,time,0):palestra.posa?palestra.posa(act,sim,dt):null:null;avatar.style.lift=act&&!inPalestra?.A&&act.kind!=='relax'&&act.kind!=='toast'&&act.kind!=='gesto'?act.posa||act.kind:null;avatar.style.gesto=act?.gesto||(foot&&sim.pacco!=null&&!act?.ballo?IN_BRACCIO[sim.pacco]:null);avatar.style.cesto=foot&&sim.cesto?.length?1:0;avatar.style.k=act?.k||0;if(avatar.style.lift)avatar.style.k=act.k
  if(inPalestra){const q=inPalestra;Object.assign(avatar.style,{armed:0,aim:0,fall:0,phone:0,bag:0,talk:0,eat:0,seat:act?.tappeto!=null?.13:.5});avatar.style.auto=q.A||null;avatar.pose(q.x,q.z,q.a,q.walk||0,q.alza||0,dt)}
  else if(act?.giostra&&!doorOn&&inSella(avatar,dt)){}
  else if(act&&!doorOn){avatar.style.eat=act.kind==='toast'&&act.t>.6?2:0;Object.assign(avatar.style,{armed:0,aim:0,fall:0,phone:0,bag:0,talk:0});avatar.pose(act.x,act.z,act.a,act.kind==='gesto'?act.v:act.kind==='tapis'?2.4+Math.min(3.6,act.reps*.5+act.push*.6):0,act.kind==='tapis'?.17:0,dt)}
  if(!act?.giostra)daSella(avatar,scene)
  // sportellino del serbatoio: si apre e si chiude con i gesti di chi fa benzina; se smette a metà si richiude da solo
  {const b=act?.bocca?.pezzo;if(b){if(serba&&serba.b!==b)serba.b.gruppo.visible=false;serba={b,k:act.sport[0],t:act.sport[1]}}else if(serba){serba.t=Math.max(0,serba.t-(dt||0)*3);if(!serba.t)serba.k=Math.max(0,serba.k-(dt||0)*2.5)}
   if(serba){serba.b.gruppo.visible=true;serba.b.apri(serba.k,serba.t);if(!b&&!serba.k){serba.b.gruppo.visible=false;serba=null}}}
  // il tubo della pompa segue la mano
  {const da=act?.tubo?.da,h=da&&avatar.stretta(hoseA);if(h){if(!hose)scene.add(hose=tubo());const g=ground(act.x,act.z);hose.visible=true;hose.aggiorna(hoseB.set(da[0],da[1]+.27,da[2]),h,g)}else if(hose)hose.visible=false}
  if(foot){
   if(!doorOn&&!act&&!inPalestra)
   {avatar.style.watch=settings.watch??null;avatar.style.look=sim.polso&&!sim.armed&&!sim.dead&&sim.pacco==null?1:0;avatar.style.gun=sim.arms?.gun||'beretta';avatar.style.fall=sim.dead>0||sim.tumble>.7?1:0;avatar.style.eat=sim.eating>0?1:0;avatar.style.armed=sim.armed>0&&!sim.dead?1:0;avatar.style.aim=sim.armed>0?sim.raise||0:0;avatar.style.pitch=-(orbitY+(sim.tilt||0))*.32;avatar.style.reload=sim.reloading>0?1-sim.reloading/(ARMS[sim.arms.gun].reload||1):0;{const r=sim.strafe||0,b=Math.abs(r)>1.75;avatar.style.back=b?1:0;avatar.style.twist=clamp(b?delta(r,Math.PI):r,-1.05,1.05)*(sim.armed>0?1:0)}avatar.style.recoil=sim.recoil||0;avatar.style.phone=sim.pacco!=null?0:sim.phone||0;avatar.style.bag=sim.dirty>250?1:0;avatar.style.talk=sim.talk!=null&&!sim.armed?1:0
    {const n=foot?sim.nuoto:null;avatar.style.nuoto=n?Object.assign(NUO,{y:n.y,h:n.h,becco:n.becco,stile:n.stile,t:n.t,e:n.e,fondo:n.w.tipo==='mare'&&n.w.fondo(sim.x,sim.z)<-4?null:n.w.fondo(sim.x,sim.z),esce:n.fase==='esce'?n.k:null,bordo:n.bordo}):null;sim.quotaPiedi=n?n.y-.95:ground(sim.x,sim.z)}
    avatar.style.scavalca=foot?sim.scavalca:null;avatar.style.scala=sim.jump||sim.nuoto||sim.scavalca?null:scala(sim.x,sim.z,piede.y??ground(sim.x,sim.z))
    avatar.style.punch=sim.punch>0?Math.min(1,sim.punch/.45):0;avatar.style.punchHand=sim.punchHand||1
    avatar.pose(sim.x,sim.z,sim.a,sim.walk,sim.jump,dt,!!settings.helmet,sim.punch>0?2:0)}
   // l'angolo girato in auto (o al tavolo da gioco) passa allo sguardo: la visuale resta dov'era e si cammina dove si guarda
   if(!giocata.vista||giocata.occhio){if(eraVista&&!giocata.occhio)orbit=orbitY=0;else if(orbit||orbitY){sim.look=delta((sim.look??sim.a)+orbit,0);sim.tilt=clamp((sim.tilt||0)+orbitY,-.61,1.3);orbit=orbitY=0}}eraVista=!!giocata.vista
   const a=(sim.look??sim.a)+orbit+(back?Math.PI:0),nuo=sim.nuoto,pelo=nuo?nuo.w.sup(sim.x,sim.z):-99,gy=quotaAcqua(nuo?Math.max(nuo.y-.95,pelo-1.02):sim.scavalca?sim.scavalca.y0+(sim.scavalca.y-sim.scavalca.y0)*.8:ground(sim.x,sim.z),!!nuo||!!sim.scavalca,dt)
   if(!back)sim.aimA=a
   aimCam+=((sim.armed>0?.3+.7*(sim.raise||0):sim.talk!=null?.6:0)-aimCam)*Math.min(1,dt*9);zoomIn+=((sim.aiming?1:0)*(sim.raise||0)-zoomIn)*Math.min(1,dt*10)
   {const f=flashes[12];f.visible=sim.flash>0&&!!avatar.muzzle(f.position);f.scale.setScalar(sim.arms?.gun==='pompa'?.8:.5);f.material.rotation=Math.random()*6.28;if(f.visible&&dt>0)fx.puff('gun',f.position.x,f.position.y,f.position.z,Math.sin(sim.a)*1.6,.3,-Math.cos(sim.a)*1.6)}
   const inRoom=sim.inside>=0?places[sim.inside]:null
   stretto+=((inRoom&&!inRoom.room?.hall?1:0)-stretto)*(1-Math.exp(-(dt||.016)*2.6));const d=mix(3.05,1.98,stretto)-aimCam*mix(1,.3,stretto)-zoomIn*mix(.45,.1,stretto),maxH=mix(5,2.85,stretto)
   let cx=sim.x-Math.sin(a)*d,cz=sim.z+Math.cos(a)*d
   // spalla destra quando miri; la telecamera non entra mai nei muri
   cx+=Math.cos(a)*.8*aimCam;cz+=Math.sin(a)*.8*aimCam
   {const lx=cx-sim.x,lz=cz-sim.z,l=Math.hypot(lx,lz)||1,free=sim.scavalca?l:Math.min(l,Math.max(.5,ray(sim.x,sim.z,lx/l,lz/l,l+.3,false,'foot',!!sim.act&&(avatar.style.sit>.2||!!sim.act.tavola))-.3));agio=Math.abs(agio-free)>6?free:agio+(free-agio)*(1-Math.exp(-(dt||.016)*(free<agio?15:4.5)));const q=Math.min(l,agio);cx=sim.x+lx/l*q;cz=sim.z+lz/l*q}
   const cg=cx<-880||rialzo(cx,cz)!=null?ground(cx,cz)+.45:-9
   cam.set(cx,Math.max(cg,gy+clamp(mix(1.66,1.52,stretto)+orbitY+(sim.tilt||0),.52,maxH)),cz)
   if(nuo)cam.y=Math.max(cam.y,pelo+.34)
   aim.set(sim.x,gy+1.15+sim.jump*.5,sim.z)
   if(inRoom){const q=sottoscala(cx,cz);cam.y=q?Math.max(cam.y,q+.75):Math.min(cam.y,tetto(cx,cz,gy)-.3)}
   if(giocata.vista){cam.set(...giocata.vista.cam);aim.set(...giocata.vista.aim);if(giocata.occhio&&giocata.vista.mira);else if(giocata.occhio){const l=sim.look??sim.a,t=clamp(sim.tilt||0,-.9,.9);aim.set(cam.x+Math.sin(l),cam.y-t,cam.z-Math.cos(l))}else if(!giocata.volo&&(orbit||orbitY)){const x=cam.x-aim.x,z=cam.z-aim.z,r=Math.hypot(x,z),g=Math.atan2(-x,z)+clamp(orbit,-1.3,1.3);cam.set(aim.x-Math.sin(g)*r,aim.y+clamp(cam.y-aim.y+orbitY*r*.4,-.25,r*1.4+.6),aim.z+Math.cos(g)*r)}avatar.root.visible=!!giocata.vista.io}
   // in mira guarda lontano davanti alla canna, con un piccolo colpo a ogni sparo
   if(aimCam>.01&&!giocata.vista)aim.lerp(V(sim.x+Math.sin(a)*22+Math.cos(a)*.55,gy+1.45-(orbitY+(sim.tilt||0))*7+(sim.recoil||0)*.35,sim.z-Math.cos(a)*22+Math.sin(a)*.55),aimCam)
   if(player.type==='boat'){ride=float(player,sim.parked.x,sim.parked.z,sim.parked.a,clock0())-.01;pitch=nose=player.root.rotation.x;lean=player.root.rotation.z}
   else{const s=slope(sim.parked.x,sim.parked.z,sim.parked.a,player.type!=='moto');ride=s[0];pitch=nose=s[1];lean=s[2]}
   pos=V(sim.parked.x,.01+ride,sim.parked.z);angle=sim.parked.a;turn=0;v=0;fov=56+4*stretto-zoomIn*17
  }

  player.root.position.copy(pos);player.root.rotation.set(!show&&player.type==='boat'?nose:pitch,-angle,show||area?0:lean,'YXZ')
  autoSporca(pos,angle,sim?.body?.hw||1,sim?.body?.hl||2.3,show||area?0:sim?.sporco||0)
  if(inside){
   player.root.updateMatrixWorld(true)
   const eye=player.eye||[-.37,1.06,.18];cam=V(...eye).applyMatrix4((player.bank||player.root).matrixWorld)
   // dall'interno la levetta gira la testa, a 360 gradi, e lo sguardo resta dove lo lasci
   {const l=8+eye[2],g=Math.max(-3.2,Math.min(3.2,orbitY*1.6));aim=V(eye[0]+Math.sin(orbit)*l,eye[1]-(player.type?player.down||1:.06)*Math.max(.15,Math.cos(orbit))-g,eye[2]-Math.cos(orbit)*l).applyMatrix4((player.bank||player.root).matrixWorld)}
   fov=70+Math.abs(v)*.06
  }

  const online=!show&&!area&&sim.people
  network.visible=!!online
  if(online){
   let n=0
   for(const peer of online.values()){
    smooth(peer,dt)
    if(Math.hypot(peer.x-sim.x,peer.z-sim.z)>270&&Math.hypot(peer.px-sim.x,peer.pz-sim.z)>130)continue
    if(!peers[n])peers.push({actor:null,car:null})
    const o=peers[n++],who=peer.look==null?'pilota':heroOf(peer.look),g=sim.share?.guests.get(peer.n),ride=(g?.rk||(peer.model??'')+'/'+peer.paint)+'|'+who
    if(o.who!==who){if(o.actor)network.remove(o.actor.root);o.who=who;o.actor=who==='pilota'?pilot(true):human(null,1,who);network.add(o.actor.root)}
    if(o.ride!==ride){
     if(o.car){network.add(o.actor.root);network.remove(o.car)}
     o.ride=ride;o.mesh=null;o.glow=null;o.lampi=null;const two=k=>(o.mesh=rideMesh(k)).root,strada=(k,c)=>{const m=brandCar(k,c);o.lampi=m.lampeggia;return m};o.paint=peer.paint;const mine=models[peer.model];o.kind=g?.ride?.kind||mine?.kind||['porsche','mustang','e36','m3e30','classeg','mercedes_e'][o.paint%6];const pesante=()=>{const m=camion3d(g.ride.kind,g.ride.colore),a=marinaio(who);o.glow=m.fari;a.position.set(-m.fit.x,0,m.fit.z);m.bank.add(a);o.posto=a;return m.root};o.car=g?.ride?g.ride.kind==='autobus'?montaAutobus():g.ride.kind==='tram'?montaTram():g.ride.kind==='bilico'?montaBilico():g.ride.camion?pesante():g.ride.famosa?(STRADA[g.ride.kind]?strada:shopCar)(g.ride.kind,g.ride.colore).root:g.ride.type?two(g.ride.kind):strada(g.ride.kind,tinta(g.ride.kind,g.ride.look)).root:mine?.type?two(mine.kind):mine?.kind?shopCar(mine.kind,paints[o.paint%paints.length]).root:brandCar(['porsche','mustang','e36','m3e30','classeg','mercedes_e'][o.paint%6],paints[o.paint%paints.length]).root;network.add(o.car)
     // al volante si vede l'amico, col suo aspetto
     if(!g?.ride?.camion)o.posto=o.mesh||who==='pilota'?null:occupant(o.car,o.kind,g?.ride?.size?.hw||.93,who)
    }
    o.car.visible=true;if(o.mesh){settle(o.mesh,peer.X,peer.Z,peer.A,!!peer.foot);if(!peer.foot)o.mesh.drive?.(peer.v,peer.turn,false,false,false,dt)}else{
     seat(o.car,peer.X,peer.Z,peer.A);o.car.userData.roll?.(peer.foot?0:peer.v,dt)
     // di notte si vedono i fari e gli stop degli amici, e la sirena della Giulia presa ai Carabinieri
     const buio=cityGlow.value>.35,v=peer.foot?0:peer.v;(o.glow??=lamps(o.car,o.kind)).set({head:!peer.foot&&buio?.9:0,tail:!peer.foot&&buio?1:0,brake:!peer.foot&&v<(o.prima??0)-.05});o.prima=mix(o.prima??v,v,Math.min(1,dt*8));o.lampi?.(!!g?.sirena)
     if(o.posto){o.posto.visible=!peer.foot&&Math.hypot(peer.X-camera.position.x,peer.Z-camera.position.z)<60;if(o.posto.visible)o.posto.userData.fill()}
    }
    // chi guida una moto o una barca si vede in sella
    const open=o.mesh?.rider
    o.actor.root.visible=!!peer.foot||!!open;Object.assign(o.actor.style,{sit:0,astride:0,casco:0,armed:g?.gun&&peer.foot?1:0,aim:g?.gun&&peer.foot?1:0,gun:g?.gun||'beretta',fall:g?.dead?1:0})
    const home=!peer.foot&&open?o.mesh.bank||o.car:network;if(o.actor.root.parent!==home)home.add(o.actor.root)
    if(!peer.foot&&open){const st=o.actor.style;st.sit=1;st.astride=siede(o.mesh.kind)&&!o.mesh.pegs?0:1;st.casco=st.astride&&(o.mesh.type==='moto'||o.mesh.type==='kart')?1:0;st.grips=o.mesh.grips||null;st.pegs=o.mesh.pegs||null;st.lean=o.mesh.lean||0;st.grip=o.mesh.grip||(o.mesh.pegs?PRESA:null);st.peg=o.mesh.peg;st.wheel=!st.astride;st.seat=open[1];o.actor.pose(open[0],open[2],0,0,0,dt)}else o.actor.style.wheel=false
    {const w=peer.foot&&peer.jump<0?acquaAltrui(peer.px,peer.pz):null;if(w){const st=o.actor.style,n=st.nuoto||(st.nuoto={h:0,t:0,becco:0,e:.8,esce:null,fondo:null}),k=-Math.round(peer.jump);n.stile=['rana','crawl','galla','rana'][k-1]||'galla';n.t+=(dt||0)*RITMO[n.stile];n.h+=((k===3?0:1)-n.h)*Math.min(1,(dt||0)*3);n.y=w.sup(peer.px,peer.pz)-.5+.39*n.h}else o.actor.style.nuoto=null}
    if(peer.foot){const q=passeggero(peer.px,peer.pz,peer.n,peer.walk)||passeggeroTreno(peer.px,peer.pz,peer.n)||inViaggio(peer.px,peer.pz,peer.n);o.actor.pose(q?q.x:peer.px,q?q.z:peer.pz,peer.pa,q?0:peer.walk,q?0:Math.max(0,peer.jump),dt,false);if(q)o.actor.root.position.y=q.y}
   }
   while(n<peers.length){const o=peers[n++];o.car.visible=o.actor.root.visible=false}
   guestTick(sim,time,dt,camera.position,cityGlow.value)
  }

  if(!show&&!area&&sim.dents){
   // ammaccature: una per fotogramma, così anche una carambola resta fluida
   const d=sim.dents.shift(),m=d&&(d.who==='me'?player.root:typeof d.who==='string'?copMeshes[+d.who.slice(1)]?.root:trafficCars.get(d.who));if(m&&!m.userData.fresh)dent(m,d)
   if((sim.carHp??100)>=100)mend(player.root)
   char(player.root,!show&&!area&&(sim.carHp??100)<=0)
   for(const [i,c] of sim.cops.entries())if(!c.active&&copMeshes[i])mend(copMeshes[i].root)
  }
  if(foot&&player.rest)player.rest(sim.parked.down);else player.drive(v,turn,drift,brake,boost,dt,!area&&!show&&sim?.ay!=null?sim:null)
  {const on=!show&&!area&&!foot&&player.type==='boat',q=VEHICLES[player.kind]?.size;schizzi(!show&&!area&&foot?sim:null,dt||0,cityGlow.value);wakes(on,driver.x,driver.z,driver.a,v,q?.hw||1,q?.hl||1,clock0(),dt)}
  // abitacolo: volante e mani, strumenti e specchietti (solo le auto con il volante separato)
  if(player.ready&&player.here===undefined){const c=player;c.here=false;c.ready.then(()=>c.here=true)}
  if(player.cabin===undefined&&player.type!=='boat'&&player.type!=='autobus'&&player.type!=='tram'&&player.type!=='bilico'&&player.here!==false&&(cabinT-=dt||.016)<0){cabinT=.25;let full=false;player.root.traverse(o=>full||=o.isMesh&&!o.userData.noAO&&o.geometry.attributes.position.count>200);if(full)player.cabin=player.type==='moto'?saddle(player):cabin(player,player.gt3?'gt3':!area&&!show&&sim.ride&&!sim.ride.type?sim.ride.kind:player.kind)}
  if(sim)sim.cabin=inside&&!!player.cabin?.arms
  // da vicino l'abitacolo si vede anche da fuori
  player.cabin?.fuori?.(!inside&&(!!(da&&!da.done)||camera.position.distanceTo(player.root.position)<(quality>.6?11:5)))
  if(player.cabin&&!foot){const c=player.cabin,k=wear+'/'+(settings.sex||'m');if(c.worn!==k&&c.arms){c.worn=k;const f=settings.sex==='f';c.arms.dress(f?0xd09a78:0xc08763,OUTFITS[settings.outfit||0]?.[1]??0x17181c,f)};c.arms?.wear?.(settings.watch??null,dayClock.t*24)
   const go=!show&&!area?navpoint(sim):null;c.dentro=inside;c.tick({on:inside,steer:player.drive.steer??turn*.42/(1+Math.abs(v)/25),dt,sim:show?parade:sim,info:{gas:!show&&!!sim.gas,night:cityGlow.value,nav:go,bad:(sim?.carHp??100)<45,odo:12458,crash:shock>.5,near:!foot,lights:!!player.on,brake:!!brake,hand:!!drift}})}
  if(area){
   const paint=settings.paint??0
   for(let i=1;i<foes.length;i++){
    const f=sim.foes[i-1],model=foes[(paint+i)%6]
    model.root.visible=!!f&&!f.finish
    if(!model.root.visible)continue
    const p=area.sample(f.s,f.x)
    model.root.position.set(p.x,p.y+.01,p.z);model.root.rotation.set(p.pitch,-p.a,0,'YXZ')
    model.drive(f.v,0,false,false,false,dt)
   }
  }else{
   // Spawn stabile: le auto più vicine tengono sempre lo stesso modello (niente cambi di colore o scatti)
   const near=driver.traffic.map(t=>[t,Math.hypot(t.x-pos.x,t.z-pos.z)])
    .filter(([t,d])=>d<300&&!(show&&Math.abs(t.x-pos.x)<5&&Math.abs(t.z-pos.z)<14))
    .sort((a,b)=>a[1]-b[1]).slice(0,40).map(e=>e[0])
   for(const m of trafficCars.values()){if(!m.visible&&m.userData.dented)mend(m);m.visible=false}
   // una sola auto nuova per fotogramma: niente scatti quando si entra in città
   let made=0
   for(const t of near){if(!trafficCars.has(t.id)&&made++)continue;const m=trafficCar(t);dissolveAll(m,298,46);m.visible=true;seat(m,t.x,t.z,t.a);m.userData.roll(sim?.fermo?0:t.free?t.free.vx*Math.sin(t.a)-t.free.vz*Math.cos(t.a):t.ko?0:t.v*t.throttle,dt);const who=m.userData.seat;who.rotation.x=t.ko?-.5:0;char(m,t.burnt);who.visible=!t.burnt&&Math.hypot(t.x-camera.position.x,t.z-camera.position.z)<60;if(who.visible)who.userData.fill()
    const dark=(cityGlow.value>.35||weather.rain>.2||weather.nebbia>.3||weather.nubi>.9)&&!t.ko&&!t.burnt?1:0;m.userData.lamps.set({head:dark*.85,tail:dark,brake:!t.burnt&&!t.ko&&(t.throttle<.92||!!t.free)})}
  }

  // Appena i modelli sono pronti (di solito nel menu) prepara gli shader della città in sottofondo,
  // così entrando in guida il gioco non si blocca
  if(!area&&!warm&&peopleReady()&&carsReady()&&player.root){
   warm=true
   for(let k=0;k<FLEET.length;k++){if(STRADA[FLEET[k][0]])continue;const t=driver.traffic.find(t=>t.kind===k);if(t)trafficCar(t)}
   const was=business.visible;business.visible=true
   business.visible=was
  }
  particles(pos,dt,player.type!=='boat'&&(drift||brake&&v>23),shock>.34,show?null:sim,v)
  if(giocata.vista&&!foot){cam.set(...giocata.vista.cam);aim.set(...giocata.vista.aim)}
  // salendo e scendendo la telecamera non salta: scivola dalla vista di prima a quella nuova
  if(sim?.doorAnim&&sim.doorAnim!==passaggio.da){passaggio.da=sim.doorAnim;if(passaggio.vista&&passaggio.cam.distanceTo(cam)<16){passaggio.a.copy(passaggio.cam);passaggio.m.copy(passaggio.aim);passaggio.t=passaggio.dentro?9:0}}
  const stacco=inside!==!!passaggio.dentro;passaggio.dentro=inside;if(stacco)passaggio.t=9
  passaggio.t+=dt;{const T0=sim?.doorAnim?.in?1.5:1,k=T.MathUtils.smootherstep(passaggio.t,0,T0);if(k<1&&!giocata.vista){cam=cam.clone().lerp(passaggio.a,1-k);aim=aim.clone().lerp(passaggio.m,1-k)}}
  passaggio.cam.copy(cam);passaggio.aim.copy(aim);passaggio.vista=true
  camera.up.set(0,1,0);if(giocata.vista?.su)camera.up.applyQuaternion(giocata.vista.su.quaternion);camera.position.copy(cam);camera.lookAt(aim)
  // guarda l'orologio: gli occhi scendono sul polso
  polsoK+=((sim?.polso&&!show&&!area&&(foot||inside)?1:0)-polsoK)*Math.min(1,(dt||.016)*6);if(polsoK<.003)polsoK=0
  if(player.cabin?.arms)player.cabin.arms.look=foot?0:polsoK
  if(polsoK){let q=null;(foot?avatar.root:player.root).traverse(o=>{if(o.name==='quadrante')q=o})
   if(q){q.updateWorldMatrix(true,false);const m=q.matrixWorld,P=V(0,0,0).setFromMatrixPosition(m),Y=V(0,0,0).setFromMatrixColumn(m,1).normalize(),U=V(0,0,0).setFromMatrixColumn(m,0).normalize().negate(),k=polsoK*polsoK*(3-2*polsoK),eye=foot?Y.clone().multiplyScalar(.42).add(V(0,1,0)).normalize():Y,to=P.clone().addScaledVector(eye,foot?.27:.2).addScaledVector(U,-.05),c=polsoCam;c.position.copy(to);c.up.copy(U);c.lookAt(P);camera.position.lerp(to,k);camera.quaternion.slerp(c.quaternion,k)}
   fov=mix(fov,34,polsoK)}
  // linea del mirino: la pallottola va dove guardi, anche in alto e in basso
  if(foot&&sim){const g=sim.gaze??={};g.x=cam.x;g.y=cam.y;g.z=cam.z;const l=cam.distanceTo(aim)||1;g.dx=(aim.x-cam.x)/l;g.dy=(aim.y-cam.y)/l;g.dz=(aim.z-cam.z)/l}
  // piano vicino il più lontano possibile: in fondo alla strada i colori non sfarfallano più uno sull'altro
  camera.near=inside||polsoK>.2?.05:(sim?.inside??-1)>=0||show?.08:foot?.16:.35
  camera.fov=mix(camera.fov,fov,show||dt===0||stacco?1:1-Math.exp(-dt*8));camera.updateProjectionMatrix()
  updateSky(camera,time,pos,view==='drive'?dt:0,!area,!show&&insideShop(cam.x,cam.z)>=0);if(sim)sim.rain=area?0:Math.max(season.now===3?0:weather.rain,season.cover*.62)
  fx.step(dt,camera,atmosphere.key)
  flow.cfg.arrivo??=a=>{for(let p=a;p;p=p.parent)if(p===scenery){dress(a);return}}
  // i pezzi del paesaggio che arrivano dopo prendono anche loro la neve
  if((dressT-=dt||.016)<0){dressT=1.2;dress(scenery)}
  // fuori città non ci sono lampioni: i fari illuminano davvero la strada
 for(const l of beams)l.intensity=player.on?(pos.x<-880?150:70):0
  {const night=cityGlow.value,c=sim?.parked||pos;pool.own(c.x,c.z,c.a??driver.a,(sim?.body?.hl||2.2)-.1,!area&&!show&&player.on&&player.type!=='boat'?.4+night*(pos.x<-880?7:3.4):0)
   const list=[];if(night>.35&&!area&&!show&&sim)for(const t of [...sim.cops.filter(c=>c.active&&!c.burnt&&!c.broken).map(c=>({x:c.x,z:c.z,a:c.a,l:2.1})),...driver.traffic.filter(t=>!t.ko&&!t.burnt&&t.x>-880&&Math.hypot(t.x-pos.x,t.z-pos.z)<130).sort((p,q)=>Math.hypot(p.x-pos.x,p.z-pos.z)-Math.hypot(q.x-pos.x,q.z-pos.z)).slice(0,12).map(t=>({x:t.x,z:t.z,a:t.a,l:t.hl-.1}))])list.push(t)
   pool.traffic(list,night>.35?3.4*night:0)}
 scenery.userData.cull(camera,inside&&!!player.cabin);if(!area)scenery.userData.land?.(camera,time,sim,driver,dt)
  scenery.userData.boats?.userData.float(time);ocean.position.x=cam.x;ocean.position.z=cam.z;const hall=!area&&sim?.inside>=0&&places[sim.inside].room?.hall;ocean.visible=(sim?.inside??-1)<0||!!hall||insideShop(cam.x,cam.z)<0
  waterUniforms.keyColor.value.copy(atmosphere.key.color).multiplyScalar(atmosphere.key.intensity)
  // primo disegno: tutti gli shader si compilano insieme in parallelo, poi si disegna
  if(!pronta){
   attesa0??=performance.now();if(flow.primo(performance.now()/1e3)||performance.now()-attesa0>flow.pazienza){pronta=true;sorveglia();fluidaA=performance.now()}
   return
  }
  // dove i programmi si preparano uno per volta (Firefox) la schermata di caricamento resta finché il disegno scorre
  if(!fluida){const n=performance.now();calmi=n-ultimoR<170?calmi+1:0;ultimoR=n;fluida=flow.parallelo||calmi>5||n-fluidaA>25000;flow.cfg.forte=!fluida}
  // le posizioni si calcolano una volta sola, poi valgono per specchi, riflessi e immagine finale
  scene.matrixWorldAutoUpdate=false;scene.updateMatrixWorld();camera.updateMatrixWorld();giri++
  flow.giro(performance.now()/1e3)
  // lo specchio serve alla strada bagnata in città e al lago in campagna
  const lake=!area&&scenery.userData.lake,byLake=!!lake&&cfgReflect&&quality>.75&&Math.hypot(cam.x-LAKE.x,cam.z-LAKE.z)<430&&pos.x<-890,level=byLake?LAKE.y:0
  waterUniforms.mirrorOn.value=byLake?1:0
  if(inside&&player.cabin?.glass){road.material.userData.strength.value=0;player.cabin.glass.draw(renderer,scene,camera,[player.cabin.hub,player.cabin.dash.root])}
  const reflect=!area&&cfgReflect&&(pos.x>-890&&soaked.value>.02||byLake)&&quality>.75&&(sim?.inside??-1)<0
  road.material.userData.strength.value=reflect&&!byLake?.88:0
  // il riflesso è sfocato e mosso dall'acqua: basta aggiornarlo un fotogramma sì e uno no, con quello che sta vicino
  if(reflect&&(giri%2||byLake)){
   road.visible=ocean.visible=false;if(lake)lake.visible=false
   reflected.copy(camera);if(!byLake)reflected.far=190
   reflected.position.y=2*level-cam.y;reflected.updateProjectionMatrix()
   reflected.lookAt(aim.x,2*level-aim.y,aim.z);reflected.updateMatrixWorld()
   renderer.setRenderTarget(buffer)
   renderer.shadowMap.autoUpdate=false
   renderer.render(scene,reflected)
   renderer.setRenderTarget(null)
   renderer.shadowMap.autoUpdate=true
   road.visible=ocean.visible=true;if(lake)lake.visible=true
  }
  /** specchi da parete: la sala vista dall'altra parte del vetro, solo se sono vicini e davanti; con due pareti in vista se ne aggiorna una per volta */
  function specchiera(){
   for(const s of specchi)s.vivo=0
   const stanza=!hall&&!area&&sim?.inside>=0&&places[sim.inside].room?.specchi
   if(!hall&&!stanza||!cfgReflect||!specchi.length)return
   vedo.setFromProjectionMatrix(vedoM.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   const via=[...specchio.via,...stanza?[]:scenery.children.filter(o=>!o.name.endsWith('esterno'))].filter(o=>o.visible),L=specchi.filter(s=>{const o=s.mesh[0];if(!o?.parent?.visible)return false;o.getWorldPosition(sP);o.getWorldDirection(sN);s.n=sN.toArray();s.p=sP.toArray();const d=(cam.x-sP.x)*sN.x+(cam.z-sP.z)*sN.z;return d>.05&&d<38&&s.mesh.some(m=>vedo.intersectsObject(m))})
   for(const s of specchi)if(!L.includes(s)){s.on.value=0;s.pronto=false}
   L.forEach((s,i)=>{
    if(s.pronto&&(giri+i)%((L.length>1?2:1)*autoQ.peso))return
    s.rt??=new T.WebGLRenderTarget(720,405,{type:T.HalfFloatType});sN.fromArray(s.n);sP.fromArray(s.p)
    const gira=(v,o)=>o.copy(v).addScaledVector(sN,-2*sA.copy(v).sub(sP).dot(sN));reflected.copy(camera);gira(cam,reflected.position);reflected.lookAt(gira(aim,sB));reflected.far=90;reflected.updateProjectionMatrix();taglia(reflected,sN,sP)
    for(const o of via)o.visible=false;for(const q of specchi)for(const o of q.mesh)o.visible=false
    const cielo=scene.background;if(!cielo&&scene.fog)scene.background=scene.fog.color
    renderer.setRenderTarget(s.rt);renderer.shadowMap.autoUpdate=false;renderer.render(scene,reflected);renderer.setRenderTarget(null);renderer.shadowMap.autoUpdate=true
    for(const o of via)o.visible=true;for(const q of specchi)for(const o of q.mesh)o.visible=true
    scene.background=cielo;s.map.value=s.rt.texture;s.on.value=1;s.pronto=true
   })
  }
  // pavimento lucido dei saloni: la sala vista da sotto il pavimento
  const quiVicino=o=>o.parent.visible&&Math.hypot(o.parent.position.x-cam.x,o.parent.position.z-cam.z)<75,lucido=hall&&cfgReflect&&specchio.floors.some(quiVicino);specchio.on.value=lucido?1:0
  if(!lucido)lustro=0
  else if(lustro&&(giri+1)%autoQ.peso)specchio.on.value=1
  else{
   lustro=1
   for(const f of specchio.floors)f.visible=false
   const via=[...specchio.via,...scenery.children.filter(o=>!o.name.endsWith('esterno')||Math.hypot(o.position.x-cam.x,o.position.z-cam.z)>95)].filter(o=>o.visible);for(const o of via)o.visible=false
   const fy=(specchio.floors.find(f=>f.parent.visible&&f.userData.dentro)?.userData.quota??.28)+.004
   reflected.copy(camera);reflected.far=autoQ.peso>1?45:85;reflected.updateProjectionMatrix();reflected.position.y=2*fy-cam.y;reflected.lookAt(aim.x,2*fy-aim.y,aim.z);sopra(reflected,fy+.006)
   const cielo=scene.background;if(!cielo&&scene.fog)scene.background=scene.fog.color
   specchio.on.value=0;renderer.setRenderTarget(buffer);renderer.shadowMap.autoUpdate=false;renderer.render(scene,reflected);renderer.setRenderTarget(null);renderer.shadowMap.autoUpdate=true
   for(const f of specchio.floors)f.visible=true
   for(const o of via)o.visible=true
   scene.background=cielo
   specchio.map.value=buffer.texture;specchio.on.value=1
  }
  // da dentro una sala i palazzi degli isolati lontani sono coperti dai muri: non si disegnano
  const coperti=hall&&cam.y<12?scenery.children.filter(o=>o.visible&&/-(esterno|campo|terra|fini)$/.test(o.name)&&Math.hypot(o.position.x-cam.x,o.position.z-cam.z)>330):[];for(const o of coperti)o.visible=false
  specchiera();renderer.shadowMap.autoUpdate=!(autoQ.fatica&&giri%2);draw();for(const o of coperti)o.visible=true;renderer.shadowMap.autoUpdate=true;autoQ.passo(performance.now()-inizio,view==='drive')
  // (il vecchio cruscotto disegnato a parte non serve più)
 }
 pilotIn.root.userData.persona=avatar.root.userData.persona=1
 /** il bocchettone del veicolo del giocatore dal lato del punto (x,z): su = centro sulla carrozzeria, p = foro, d = verso del tubo, f = verso orizzontale di chi ci sta davanti, pende = quanto inclinare la pistola */
 const bocca=(x,z,fit={})=>{
  const r=player?.root;if(!r||player.type==='boat')return null;r.updateMatrixWorld(true);const moto=player.type==='moto',lato=r.worldToLocal(V(x,0,z)).x<0?-1:1,b=bocchettone(r,{hw:fit.hw||.95,hl:fit.hl||2.2,moto,lato,tinta:typeof player.paint==='number'?player.paint:undefined}),g=b.gruppo
  g.updateMatrixWorld(true);const su=g.getWorldPosition(new T.Vector3()),foro=g.localToWorld(g.userData.bocca.clone()),n=moto?new T.Vector3(lato,0,0).transformDirection(r.matrixWorld):b.n.clone().transformDirection(r.matrixWorld),l=Math.hypot(n.x,n.z)||1,f=[-n.x/l,-n.z/l],giu=moto?1.02:Math.max(.1,Math.asin(Math.min(.95,-g.userData.asse.clone().normalize().applyQuaternion(g.getWorldQuaternion(new T.Quaternion())).y)))
  return {pezzo:b,su:su.toArray(),p:foro.toArray(),f,d:[f[0]*Math.cos(giu),-Math.sin(giu),f[1]*Math.cos(giu)],pende:giu-.4337,fondo:.085}
 }
 let serba=null
 return {bocca,get pronta(){return !!pronta&&fluida},
  /** Firefox: a inizio partita prepara la scena nuova dietro la schermata di caricamento; vero se serve aspettare */
  riscalda(){if(flow.parallelo||!pronta)return false;pronta=null;attesa0=null;fluida=false;calmi=0;return true},flow,lastra,autoQ,get mezzo(){return player},get io(){return avatar},get pilota(){return pilotIn},renderer,scene,camera,load,render,resize,rotate:(dx,dy)=>{orbit=delta(orbit+dx*.007,0);orbitY=clamp(orbitY+dy*.01,-.64,4)},center:()=>{orbit=0;orbitY=0}}
}
