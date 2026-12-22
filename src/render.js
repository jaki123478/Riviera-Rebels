import {brandCar,gt3Car,carsReady} from './brandcar.js'
import {FLEET} from './crash.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {V,clearGroup,glowMap,texture} from './geo.js'
import {human,resident,peopleReady} from './human.js'
import {STREET,SQUAD,heroKind} from './people.js'
import {shopCar,patrol} from './shopcar.js'
import {coupe} from './car.js'
import {city,course} from './world.js'
import {realCar} from './realcar.js'
import {Drive} from './free.js'
import {ray,ground} from './solid.js'
import {atmosphere,weather,cityGlow,soaked} from './light.js'
import {sea,waterUniforms} from './water.js'
import {skyUniforms} from './light.js'
const waterTime=skyUniforms.time
import {LAKE} from './hills.js'
import {guestWorld} from './guests.js'
import {season,dress} from './season.js'
import {rideMesh,float,wake,policeHeli,barriers} from './rideshop.js'
import {dent,mend} from './dents.js'
import {RIDES as VEHICLES} from './rides.js'
import {finish} from './finish.js'
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js'
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js'
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js'
import {SMAAPass} from 'three/addons/postprocessing/SMAAPass.js'
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js'
import {pilot} from './pilot.js'
import {heroOf} from './online.js'
import {clerkAt} from './crime.js'
import {interior} from './cockpit.js'
import {buildRooms} from './interiors.js'
import {OUTFITS,at} from './rooms.js'
import {smooth} from './lan.js'
import {places,models,navpoint,stations} from './town.js'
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
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.08,2300)
 const ocean=sea();scene.add(ocean)
 const reflected=new T.PerspectiveCamera(),buffer=new T.WebGLRenderTarget(440,248)
 let road
 const scenery=new T.Group(),others=new T.Group()
 scene.add(scenery,others)
 const updateSky=atmosphere(scene,renderer)
 // Pipeline cinematografica: occlusione ambientale, bloom, antialiasing SMAA, tonemapping ACES
 const composer=new EffectComposer(renderer,new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:4}))
 const ao=new GTAOPass(scene,camera,1,1);ao.output=GTAOPass.OUTPUT.Default;ao.updateGtaoMaterial({radius:.6,distanceFallOff:1,thickness:1});ao.blendIntensity=.85
 // fumo, spruzzi e bagliori non devono fare ombra: altrimenti compaiono come rettangoli neri
 const aoHide=ao._overrideVisibility.bind(ao)
 ao._overrideVisibility=()=>{aoHide();scene.traverse(o=>{if(o.visible&&(o.isSprite||o.userData.noAO||(o.isMesh&&o.material.transparent&&o.material.depthWrite===false&&!o.children.length))){o.visible=false;ao._visibilityCache.push(o)}})}
 const bloom=new UnrealBloomPass(new T.Vector2(1,1),.35,.4,1.0) // solo fari, lampeggianti e stop
 composer.addPass(new RenderPass(scene,camera));composer.addPass(ao);composer.addPass(bloom);composer.addPass(new OutputPass());composer.addPass(new SMAAPass())
 const draw=(world,view)=>{composer.render();if(window.__grab){const cb=window.__grab;window.__grab=null;const o=document.createElement('canvas');o.width=320;o.height=180;o.getContext('2d').drawImage(renderer.domElement,0,0,320,180);cb(o.toDataURL('image/jpeg',.6))}}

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
   const m=models[want],root=m.type?rideMesh(m.kind).root:m.kind?shopCar(m.kind,paints[[0,5,1,3,4,2][want%6]]).root:m.body===6?gt3Car(paints[2]).root:realCar(paints[[0,5,1,3,4,2][want%6]],coupe(paints[[0,5,1,3,4,2][want%6]],true,m.body??0)).root,[x,z]=at(loft,8.6,[-7.7,-5,-2.3][i])
   root.position.set(x,.4,z);root.rotation.y=-loft.dir*Math.PI/2+Math.PI;scene.add(root);shown[i]={id:want,root}
  }
 }
 // avversari: sei auto diverse tra loro e diverse dalla tua
 const foes=['porsche','mustang','audir8','e36','dodge','m3e30'].map((k,i)=>brandCar(k,k==='audir8'||k==='dodge'?null:[0xf2c230,0x9c1420,0,0x1c4fa8,0,0xe8eaee][i]))
 // colori di carrozzeria comuni per strada
 const street=[0xe9ebee,0x15171b,0x9aa0a8,0x1d3a6e,0x8f1a1f,0x4d545c,0xc9c2b0,0x24503c,0x2f7fb8,0xd8a51e]
 const trafficCars=new Map()
 function trafficCar(t){
  if(!trafficCars.has(t.id)){
   const [kind]=FLEET[t.kind],m=brandCar(kind,/audir8|evoque|dodge/.test(kind)?null:street[(t.id*7+t.kind*3)%street.length]).root
   const stop=new T.MeshStandardMaterial({color:0x400000,emissive:0xff1a10,emissiveIntensity:.45})
   for(const s of [-1,1]){const l=new T.Mesh(new T.PlaneGeometry(.26,.07),stop);l.position.set(s*(t.hw-.3),kind==='sprinter'?1:.78,t.hl-.02);m.add(l)}
   m.userData.stop=stop;m.visible=false;others.add(m);trafficCars.set(t.id,m)
  }
  return trafficCars.get(t.id)
 }

 const parade=new Drive(()=>{})
 const cab=interior();let avatar=human(),pilotIn=human(),worn='business_male_01/0',lit=null;const network=new T.Group(),business=new T.Group(),peers=[]
 scene.add(avatar.root,network,business)

 const {clerks,turntables}=buildInteriors(business),roomsTick=buildRooms(business,clerks)
 const beacon=new T.Mesh(new T.TorusGeometry(4,.22,12,36),new T.MeshBasicMaterial({color:0x42ffdb}))
 business.add(beacon)

 // 16 distinct civilian pedestrians + 6 police cruisers/interceptors + 2 police helicopters
 // un corpo per ogni volto: chi esce di scena torna con un'altra persona, mai due uguali insieme
 const bodies={},walker=k=>bodies[k]??=(()=>{const p=human(null,.97+(k*7%5)*.015,STREET[k]);p.root.visible=false;business.add(p.root);return p})()
 // Volanti: Alfa Romeo Giulietta Polizia di Stato con sportello che si apre quando l'agente scende
 const copMeshes=Array.from({length:8},(_,i)=>{const g=patrol(i%3===2?'pol_charger2':'pol_crown');g.root.visible=false;business.add(g.root);return g})
 // Agenti a piedi (12) e traccianti dei colpi con lampo di volata
 const navy=new T.MeshStandardMaterial({color:0x14203a,roughness:.7})
 // due agenti diversi per volante; con 5 o più stelle arrivano anche le squadre speciali
 const officerMeshes=Array.from({length:16},(_,i)=>{const [k,c=null,o=1]=SQUAD[i],p=human(c,[1,.98,1.02,.99,1.01,.97][i%6],k,o);p.style.gun='nove';p.root.visible=false;business.add(p.root);return p})
 const cast={},castUsed=[]
 // lettera colorata sopra chi ti dà lavoro, casse da prendere e borsa di chi scappa
 const letters={},letterOf=(l,color)=>{const k=l+color;if(!letters[k]){const map=texture(128,128,c=>{c.beginPath();c.arc(64,64,56,0,7);c.fillStyle=color;c.fill();c.lineWidth=8;c.strokeStyle='#14141f';c.stroke();c.fillStyle='#14141f';c.font='900 84px "Barlow Condensed",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(l,64,70)}),s=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,toneMapped:false}));s.userData.noAO=true;s.scale.setScalar(.62);business.add(s);letters[k]=s}return letters[k]}
 const cargo=[],cargoOf=i=>{if(!cargo[i]){const g=new T.Group(),box=(w,h,d,y,mat)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.y=y;m.castShadow=m.receiveShadow=true;g.add(m);return m},card=new T.MeshStandardMaterial({color:0x9a7146,roughness:.92}),tape=new T.MeshStandardMaterial({color:0xcbb387,roughness:.5});box(.62,.46,.5,.23,card);box(.1,.464,.504,.232,tape);box(.624,.03,.504,.44,card);business.add(g);cargo[i]=g}return cargo[i]}
 const brief=new T.Group();{const skin=new T.MeshStandardMaterial({color:0x2a1c14,roughness:.45}),brass=new T.MeshStandardMaterial({color:0xc9a24b,metalness:1,roughness:.3}),b=new T.Mesh(new T.BoxGeometry(.12,.32,.46),skin);b.castShadow=true;brief.add(b);const h=new T.Mesh(new T.TorusGeometry(.065,.013,6,12,Math.PI),skin);h.rotation.y=Math.PI/2;h.position.y=.16;brief.add(h);for(const z of [-.13,.13]){const c=new T.Mesh(new T.BoxGeometry(.125,.05,.04),brass);c.position.set(0,.11,z);brief.add(c)}business.add(brief)}
 // fumo e fiamme dell'auto rovinata, palla di fuoco delle esplosioni
 const fumes=Array.from({length:44},()=>{const s=new T.Sprite(new T.SpriteMaterial({map:glowMap(),transparent:true,depthWrite:false,opacity:0}));s.visible=false;business.add(s);return {s,life:0,max:1,v:V(0,0,0),size:1,o:1}})
 let fumeT=0
 function fume(x,y,z,color,fire,size,life,vx=0,vy=1.4,vz=0,o=.5){
  const f=fumes.find(f=>f.life<=0);if(!f)return
  f.life=f.max=life;f.size=size;f.o=o;f.v.set(vx,vy,vz);f.s.position.set(x,y+ground(x,z),z);f.s.material.color.setHex(color);f.s.material.blending=fire?T.AdditiveBlending:T.NormalBlending;f.s.visible=true
 }
 function wrecks(sim,dt){
  const c=sim.parked||sim,hp=sim.carHp??100;fumeT-=dt
  if(hp<45&&fumeT<=0){
   fumeT=sim.burn>0?.05:hp<25?.1:.2
   const x=c.x+Math.sin(c.a)*1.5+(Math.random()-.5)*.8,z=c.z-Math.cos(c.a)*1.5+(Math.random()-.5)*.8
   if(sim.burn>0&&Math.random()<.7)fume(x,.9,z,0xff7a1c,true,.9,.5,0,2.2,0,.9);else fume(x,1,z,hp<25?0x15161a:0x9a9da3,false,1,1.7,.4,1.5,0,hp<25?.6:.3)
  }
  for(const b of sim.booms||[]){
   if(!b.lit){b.lit=true;for(let i=0;i<30;i++){const a=Math.random()*6.28,r=1+Math.random()*5,f=i<18;fume(b.x+Math.cos(a)*.6,.8+Math.random(),b.z+Math.sin(a)*.6,f?(i%2?0xff6a1a:0xffb050):0x141416,f,f?3.8:6,f?.6+Math.random()*.6:2.2+Math.random()*1.4,Math.cos(a)*r,1+Math.random()*3,Math.sin(a)*r*.7,f?1:1)}}
  }
  for(const f of fumes){
   if(f.life<=0){f.s.visible=false;continue}
   f.life-=dt;f.s.position.addScaledVector(f.v,dt);const k=Math.max(0,f.life/f.max);f.s.scale.setScalar(f.size*(1.6-k*.9));f.s.material.opacity=k*f.o
  }
 }
 const tracerGeo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(new Float32Array(48*6),3))
 const tracers=new T.LineSegments(tracerGeo,new T.LineBasicMaterial({color:0xffd27a,transparent:true,opacity:.9,blending:T.AdditiveBlending,depthWrite:false}))
 tracers.frustumCulled=false;business.add(tracers)
 const flashes=Array.from({length:27},()=>{const s=new T.Sprite(new T.SpriteMaterial({map:glowMap(),color:0xffc060,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));s.scale.setScalar(.9);s.visible=false;business.add(s);return s})
 const heliMeshes=Array.from({length:2},()=>{
  const h=policeHeli();h.root.visible=false;business.add(h.root);return h
 })

 const blockade=barriers(business)
 const guestTick=guestWorld(network,ground,(m,x,z,a,v)=>seat(m,x,z,a,v))
 // faro dell'elicottero: illumina davvero la strada attorno a te, di notte
 const search=new T.SpotLight(0xe6f2ff,0,70,.19,.5,1.1);scene.add(search,search.target)

 // Benzinai: pensilina con luci, colonne, due pompe e insegna BENZINA (solo in città)
 const fuelGroup=new T.Group();scene.add(fuelGroup)
 {const white=new T.MeshStandardMaterial({color:0xf2f4f7,roughness:.45}),red=new T.MeshStandardMaterial({color:0xd8282f,roughness:.35,metalness:.2})
  const dark=new T.MeshStandardMaterial({color:0x15171c,roughness:.3,emissive:0x2aff9a,emissiveIntensity:.35}),glow=new T.MeshStandardMaterial({color:0xffffff,emissive:0xfff6e8,emissiveIntensity:2.2})
  const tex=texture(512,128,c=>{c.fillStyle='#d8282f';c.fillRect(0,0,512,128);c.fillStyle='#fff';c.font='900 76px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('BENZINA',256,68)});tex.colorSpace=T.SRGBColorSpace
  const signMat=new T.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:.9,side:T.DoubleSide})
  for(const s of stations){
   const g=new T.Group();g.position.set(s.sx+s.dir*8.6,ground(s.x,s.z),s.z);g.rotation.y=s.dir>0?0:Math.PI;fuelGroup.add(g)
   const add=(geo,mat,x,y,z,shadow=true)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;g.add(m);return m}
   add(new T.BoxGeometry(7,.5,13),white,0,5.4,0);add(new T.BoxGeometry(6.6,.04,12.4),glow,0,5.13,0,false)
   for(const z of [-5,5])add(new T.BoxGeometry(.4,5.2,.4),white,2.2,2.6,z)
   for(const z of [-2.4,2.4]){add(new T.BoxGeometry(.8,1.7,1),red,1.2,.85,z);add(new T.BoxGeometry(.04,.36,.6),dark,.79,1.3,z,false)}
   add(new T.BoxGeometry(.22,5.6,.22),white,2.6,2.8,8.4);add(new T.PlaneGeometry(3,.75),signMat,2.6,5.9,8.4,false)
  }}
 let dressT=0,warm=false,ride=0,nose=0,lean=0,aimCam=0
 // altezza e beccheggio di un'auto con le ruote sul marciapiede
 const slope=(x,z,a)=>{const s=Math.sin(a)*1.35,k=-Math.cos(a)*1.35,f=ground(x+s,z+k),b=ground(x-s,z-k);if(x>-886)return [(f+b)/2,Math.atan2(f-b,2.7),0]
  // in campagna l'auto si inclina anche di lato
  const c=Math.cos(a)*.8,n=Math.sin(a)*.8;return [(f+b)/2,Math.atan2(f-b,2.7),Math.atan2(ground(x+c,z+n)-ground(x-c,z-n),1.6)]}
 const seat=(root,x,z,a)=>{const [y,p,r]=slope(x,z,a);root.position.set(x,.012+y,z);root.rotation.set(p,-a,r,'YXZ')}
 // il controllo errori degli shader ferma il gioco ad ogni nuovo materiale
 renderer.debug.checkShaderErrors=false
 let player,playerKey=-1,change,area,orbit=0,orbitY=0,lastCamera,quality=1,cfgShadows=true,cfgReflect=true
 const puffs=[],smokeTex=glowMap()
 // scintille negli urti: schegge luminose con gravità (colore oltre 1 → le prende il bloom)
 const sparkMat=new T.MeshBasicMaterial({color:new T.Color().setRGB(5,3,.9)}),sparkGeo=new T.BoxGeometry(.035,.035,.24)
 const sparks=Array.from({length:60},()=>{const m=new T.Mesh(sparkGeo,sparkMat);m.visible=false;scene.add(m);return {m,vel:V(0,0,0),life:0}})
 for(let n=0;n<40;n++){
  const spray=new T.Sprite(new T.SpriteMaterial({map:smokeTex,transparent:true,opacity:0,depthWrite:false}))
  scene.add(spray);puffs.push({spray,life:0})
 }
 function resize(q=quality,shadows=cfgShadows,reflect=cfgReflect){
  quality=q;cfgShadows=shadows;cfgReflect=reflect
  camera.aspect=innerWidth/innerHeight
  // nitidezza: mai sotto la risoluzione nativa dello schermo
  const px=Math.max(1,Math.min(devicePixelRatio,2))*Math.max(1,q)
  renderer.setPixelRatio(px);renderer.setSize(innerWidth,innerHeight,false)
  composer.setPixelRatio(px);composer.setSize(innerWidth,innerHeight)
  renderer.shadowMap.enabled=shadows&&q>.75
  camera.updateProjectionMatrix()
 }
 resize()
 window.addEventListener('resize',()=>resize())

 // luce calda del negozio in cui ti trovi (una sola, sempre presente: niente ricompilazioni)
 const shopLight=new T.PointLight(0xffe2c0,0,17,1.3);scene.add(shopLight)
 const beams=[-1,1].map(s=>{const sp=new T.SpotLight(0xfff4e0,0,85,.46,.6,1.4);sp.position.set(s*.62,.72,-2.05);sp.target.position.set(s*.4,0,-14);return sp})
 // auto rubate: stesso modello e colore che avevano nel traffico
 const rides=new Map(),look=(kind,id,k)=>brandCar(kind,/audir8|evoque|dodge/.test(kind)?null:street[(id*7+k*3)%street.length]).root
 function rideCar(r){
  if(!rides.has(r.look))rides.set(r.look,r.type?rideMesh(r.kind):{root:look(r.kind,r.look,FLEET.findIndex(f=>f[0]===r.kind)),kind:'street',seat:null,door:null,drive(){}})
  return rides.get(r.look)
 }
 // moto parcheggiate e barche ormeggiate; quella coricata resta per terra
 const wakes=wake(scene),clock0=()=>waterTime.value
 const settle=(c,x,z,a,down)=>{if(c.type==='boat')float(c,x,z,a,clock0());else seat(c.root,x,z,a);c.rest?.(down)}
 let fleetSeen=[]
 function fleetCars(s){
  for(const c of fleetSeen)if(c!==player)c.root.visible=false
  fleetSeen=[];if(!s?.fleet)return
  for(const q of s.fleet){if(Math.hypot(q.x-s.x,q.z-s.z)>190)continue;const c=rideCar(q.ride);if(c===player)continue;if(!c.root.parent)scene.add(c.root);c.root.visible=true;settle(c,q.x,q.z,q.a);fleetSeen.push(c)}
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
 function ensurePlayer(paint=0,modelIdx=0,ride=null){
  const model=models[modelIdx],nextKey=ride?'r'+ride.look:(model?.kind||model?.body||0)+'/'+(paint%paints.length)
  if(player&&playerKey===nextKey)return
  if(player)scene.remove(player.root)
  player=ride?rideCar(ride):getHero(model,paint%paints.length)
  // Fari veri: due proiettori + luci emissive anteriori, accesi/spenti con H o freccia destra del pad
  for(const [i,sp] of beams.entries()){const s=i?1:-1,one=!!player.type;player.root.add(sp,sp.target);sp.position.set(one?s*.05:s*.62,one?1:.72,one?-.9:-2.05);sp.target.position.set(s*.4,0,-14)}
  if(!player.lights){
   const lamp=new T.MeshStandardMaterial({color:0xffffff,emissive:0xfff2d6,emissiveIntensity:0});if(!player.gt3&&!player.kind&&!player.type)for(const s of [-1,1]){const m=new T.Mesh(new T.CircleGeometry(.11,16),lamp);m.position.set(s*.62,.72,-2.12);m.rotation.y=Math.PI;player.root.add(m)}
   player.lights=on=>{beams.forEach(b=>b.intensity=on?60:0);lamp.emissiveIntensity=on?4:0;player.on=on;if(player.lamps)player.lamps.emissiveIntensity=on?4:0}}
  playerKey=nextKey
  scene.add(player.root)
 }

 function load(track,paint=0,modelIdx=0){
  ensurePlayer(paint,modelIdx)
  if(area!==track){
   clearGroup(scenery);others.clear()
   area=track;fuelGroup.visible=!track
   change=track?course(scenery,track):city(scenery,renderer)
   dress(scenery);road=scenery.children.find(o=>o.material?.userData?.mirror)
   road.material.userData.mirror.value=waterUniforms.mirror.value=buffer.texture
   trafficCars.clear()
  }
  for(const f of foes)others.remove(f.root)
  if(track)for(let i=1;i<foes.length;i++)others.add(foes[(paint+i)%6].root)
  orbit=0;orbitY=0;lastCamera=null
  puffs.forEach(f=>{f.spray.visible=false;f.life=0})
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
 function particles(p,dt,active,crash){
  skid(active)
  for(const s of sparks){
   if(s.life<=0)continue
   s.life-=dt;s.vel.y-=18*dt;s.m.position.addScaledVector(s.vel,dt)
   if(s.m.position.y<.03){s.m.position.y=.03;s.vel.y*=-.3;s.vel.x*=.6;s.vel.z*=.6}
   s.m.lookAt(s.m.position.clone().add(s.vel));s.m.scale.setScalar(Math.max(.15,s.life/.5));s.m.visible=s.life>0
  }
  if(crash&&player)for(let k=0;k<4;k++){
   const s=sparks.find(o=>o.life<=0);if(!s)break
   s.life=.3+Math.random()*.3;s.m.visible=true
   s.m.position.copy(V((Math.random()-.5)*1.6,.45,-2.1).applyQuaternion(player.root.quaternion).add(p))
   s.vel.set((Math.random()-.5)*12,2+Math.random()*5,(Math.random()-.5)*12)
  }
  for(const m of puffs){
   if(m.life<=0){m.spray.visible=false;continue}
   m.life-=dt;m.spray.position.addScaledVector(m.dir,dt)
   const size=(1.03-m.life)*m.size
   m.spray.scale.set(size,size*.73,1)
   m.spray.material.opacity=Math.max(0,m.life)*.58
  }
  if(active||crash)for(const side of [-1,1]){
   const m=puffs.find(o=>o.life<=0)
   if(!m)break
   m.spray.visible=true;m.life=.86
   m.spray.material.color.set(crash?0xff9634:0xd9bfd1)
   m.spray.position.copy(V(side,.3,1.6).applyQuaternion(player.root.quaternion).add(p))
   m.size=crash?.55:3.5
   m.dir=V((Math.random()-.5)*4,crash?Math.random()*5:1.04,(Math.random()-.5)*3)
  }
 }

 function render(view,sim,settings,time,dt,camMode,back,brake,film){
  ensurePlayer(settings.paint??0,settings.model??0,!area&&sim?.traffic?sim.ride:null);fleetCars(!area&&sim?.traffic?sim:null);spareCar(!area&&sim?.traffic?sim:null,settings)
  const show=view==='title'||view==='garage'||view==='film',intro=view==='film'
  const ratio=camera.aspect,wide=Math.min(1,ratio/1.6)
  const driver=show?parade:sim
  if(show)parade.step(dt,{steer:0})
  change(driver.time,driver.collected)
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
   else if(!area&&!sim.parked){const s=slope(p.x,p.z,p.a);ride+=(s[0]-ride)*Math.min(1,dt*16);nose+=(s[1]-nose)*Math.min(1,dt*14);lean+=(s[2]-lean)*Math.min(1,dt*12);if(Math.abs(s[0]-ride)>2)ride=s[0];pos.y+=ride;pitch=nose}
   angle=p.a+(area?turn*(drift?.31:.067):0)
   const fixed=settings.calm
   let target=p.a+(area?delta(area.sample(sim.s+9).a,p.a)*.37:0)
   lastCamera=lastCamera==null?target:lastCamera+delta(target,lastCamera)*(1-Math.exp(-dt*12))
   const a=lastCamera+orbit+(back?Math.PI:0)
   const hood=camMode===2&&!back&&!orbit
   const far=player.kind==='motoscafo'?1.65:player.type==='boat'?.85:player.type?.68:1
   const dist=hood?-1.26:(camMode===1?10:8.37)*far
   const h=hood?1.22:(camMode===1?4.18:2.22)*(far>1?1.5:1)+(sailing?.6:0)
   const shake=fixed?0:shock*.12
   const focus=hood?21:camMode===1?9.5:7
   cam=pos.clone().add(V(-Math.sin(a)*dist,h+orbitY-pitch*dist*Math.cos(a-p.a),Math.cos(a)*dist))
   aim=pos.clone().add(V(Math.sin(a)*focus,(hood?.66:camMode===1?.79:1.46)+pitch*focus*Math.cos(a-p.a),-Math.cos(a)*focus))
   if(!area&&!hood){
    const lx=cam.x-pos.x,lz=cam.z-pos.z,l=Math.hypot(lx,lz)||1,free=ray(pos.x,pos.z,lx/l,lz/l,l+.5,false,'car')-.5
    if(free<l){cam.lerpVectors(pos.clone().setY(pos.y+1.2),cam,Math.max(.12,free/l));cam.y=Math.max(cam.y,pos.y+1.9)}
    if(cam.x<-880)cam.y=Math.max(cam.y,ground(cam.x,cam.z)+.9)
   }
   cam.x+=(Math.random()-.5)*shake;cam.y+=(Math.random()-.5)*shake
   fov=(hood?66:49)+(fixed?0:Math.abs(v)*.095+(boost?5:0))+Math.max(0,1.2-ratio)*30
  }

  const foot=!show&&!!sim.parked
  const inside=!show&&!foot&&camMode===2&&!back&&!orbit
  // Visuale interna: restiamo dentro l'abitacolo vero della Ferrari (volante, cruscotto, montanti)
  player.root.visible=true
  avatar.root.visible=foot
  business.visible=!area&&!show

  // completo comprato da Moda Levante
  const kind=heroKind(settings),wear=kind+'/'+(settings.outfit||0)
  if(wear!==worn){worn=wear;const c=OUTFITS[settings.outfit||0]?.[1]??null,dress=o=>{const h=human(c,1,kind);o.root.parent.add(h.root);o.root.removeFromParent();return h};if(!pilotIn.root.parent)player.root.add(pilotIn.root);avatar=dress(avatar);pilotIn=dress(pilotIn);avatar.root.visible=foot}
  lit=null
  if(business.visible){
   lit=roomsTick(sim,time,dt,foot?camera.position:null);garageTick(sim)
   turntables.forEach(t=>{t.rotation.y=time*.55})
   clerks.forEach(c=>{
    c.clerk.root.visible=Math.abs(c.x-sim.x)+Math.abs(c.z-sim.z)<90
    if(!c.clerk.root.visible)return
    const h=sim.heist?.shop===c.shop?sim.heist:null,st=c.clerk.style
    // sotto tiro: mani in alto, poi riempie il borsone; appena si sente libero preme l'allarme e chiama
    st.hands=h&&(h.t<1.6||h.off>.3&&h.off<1.6)?1:0;st.talk=h?.held&&h.t>=1.6||sim.inside===c.shop&&!h&&!sim.robbed?.[c.shop]?1:0
    st.phone=!h&&sim.robbed?.[c.shop]>270?2:0
    c.clerk.pose(c.x,c.z,c.yaw,0,0,dt)
   })
   if(sim.peds){
    for(const k in bodies)bodies[k].root.visible=false
    sim.peds.forEach((p,i)=>{
     const w=walker(p.look)
     w.style.fall=p.down>1?1:0
     // chi finisce tra la telecamera e te non copre la vista
     w.root.visible=!foot||Math.hypot(p.x-camera.position.x,p.z-camera.position.z)>1.5
     // chi è fermo ogni tanto guarda il telefono; spaventato chiama la polizia
     w.style.hands=p.hands>0&&!p.down?1:0;w.style.talk=sim.talk===p.id?1:0
     w.style.phone=p.down>0||p.hands>0?0:p.film>0?1:sim.report&&i===sim.report.by?2:p.pause>1&&!p.scared&&i%3===0?1:0
     w.pose(p.x,p.z,p.a,p.curSpeed??p.speed,p.down>0?Math.max(.001,p.y||0):0,dt,p.wave)
    })
   }
   if(sim.cops){
    copMeshes.forEach((m,i)=>{
     const c=sim.cops[i]
     m.root.visible=!!c?.active
     if(!m.root.visible)return
     seat(m.root,c.x,c.z,c.a,c.v)
     m.flash(time+i*.3,c.v,c.turn,dt,(sim.officers||[]).some(o=>o.car===i&&o.active))
    })
   }
   if(sim.officers){
    sim.officers.forEach((o,i)=>{
     const m=officerMeshes[i];m.root.visible=o.active
     if(!o.active){flashes[i<12?i:i+11].visible=false;return}
     m.style.gun=sim.stars>3?(i%2?'mp5':'pompa'):'nove';m.style.fall=o.down>0?1:0;m.style.armed=1;m.style.aim=o.down>0||o.walk?0:1;m.style.recoil=Math.max(0,o.fire/.07)
     m.pose(o.x,o.z,o.a,o.down>0?0:o.walk,0,dt,0)
     const f=flashes[i<12?i:i+11];f.visible=o.fire>0
     if(f.visible&&!m.muzzle(f.position))f.position.set(o.x+Math.sin(o.a)*.7,ground(o.x,o.z)+1.35,o.z-Math.cos(o.a)*.7)
    })
    // personaggi della storia: chi ti dà il lavoro e gli uomini di Conti
    for(const m of castUsed)m.root.visible=false
    for(const k in letters)letters[k].visible=false
    brief.visible=false;for(let i=0;i<Math.max(cargo.length,sim.items?.length||0);i++){const it=sim.items?.[i],g=cargoOf(i);g.visible=!!it;if(it){g.position.set(it.x,ground(it.x,it.z)+.02,it.z);g.rotation.y=it.x*3}}
    castUsed.length=0;for(let i=13;i<23;i++)flashes[i].visible=false
    ;(sim.actors||[]).forEach((o,i)=>{
     const list=cast[o.skin]??=[];let m=list.find(m=>!castUsed.includes(m));if(!m){m=human(null,1,o.skin);business.add(m.root);list.push(m)}
     castUsed.push(m);m.root.visible=true;m.style.gun=o.gun||'nove';m.style.fall=o.down>0?1:0;m.style.hands=o.hands&&!(o.down>0)?1:0
     m.style.sit=o.sit?1:0;m.style.seat=.47;m.style.eat=o.glass?2:0;m.style.armed=o.foe?1:0;m.style.aim=o.foe&&!(o.down>0)&&!o.walk?1:0;m.style.recoil=Math.max(0,o.fire/.07);m.style.talk=o.contact&&sim.lines?.length&&Math.hypot(o.x-sim.x,o.z-sim.z)<8?1:0
     m.pose(o.x,o.z,o.a,o.down>0?0:o.walk,0,dt,0)
     if(o.letter&&o.contact&&!sim.story){const s=letterOf(o.letter,o.color);s.visible=true;s.position.set(o.x,ground(o.x,o.z)+2.3+Math.sin(time*2.4)*.05,o.z)}
     if(o.bag){const y=ground(o.x,o.z),fall=o.down>0||o.hands;brief.visible=true;brief.position.set(o.x+Math.cos(o.a)*(fall?.6:.3),y+(fall?.18:.66),o.z+Math.sin(o.a)*(fall?.6:.3));brief.rotation.y=-o.a}
     const f=flashes[13+i];if(f&&o.fire>0){f.visible=true;if(!m.muzzle(f.position))f.position.set(o.x,ground(o.x,o.z)+1.35,o.z)}
    })
    wrecks(sim,dt)
    const arr=tracerGeo.attributes.position.array;let k=0
    for(const s of (sim.shots||[]).slice(-48)){arr.set([s.x,ground(s.x,s.z)+s.y,s.z,s.tx,ground(s.tx,s.tz)+1.1,s.tz],k);k+=6}
    arr.fill(0,k);tracerGeo.attributes.position.needsUpdate=true;tracerGeo.setDrawRange(0,k/3)
   }
   if(sim.helis){
    heliMeshes.forEach((m,i)=>{
     const h=sim.helis[i]
     m.root.visible=!!h?.active
     if(m.root.visible)m.update(time+i,h.x,h.y+ground(sim.x,sim.z),h.z,-h.a,h.tx,ground(sim.x,sim.z),h.tz,cityGlow.value)
    })
    const h=sim.helis[0];search.intensity=h.active&&cityGlow.value>.3?900:0;if(h.active){search.position.set(h.x,h.y,h.z);search.target.position.set(h.tx,0,h.tz)}
    blockade(sim.roadblock,ground)
   }
  }

  const room=business.visible&&sim?.inside>=0?places[sim.inside]:lit
  shopLight.intensity=room?room.room?15+34*cityGlow.value:17:0;shopLight.color.setHex(0xffe2c0);shopLight.distance=room?.room?24:17
  {const b=sim?.booms?.[0];if(b&&b.t<.7){shopLight.intensity=260*(1-b.t/.7);shopLight.distance=45;shopLight.color.setHex(0xff8a3a);shopLight.position.set(b.x,ground(b.x,b.z)+2.5,b.z)}}
  if(room)shopLight.position.set((room.x0+room.x1)/2,3.5,room.z+1.2)
  const target=business.visible&&navpoint(sim)
  beacon.visible=!!target&&!(sim.goal&&sim.parked&&target.dist<30)
  if(target){beacon.position.set(target.x,ground(target.x,target.z)+3,target.z);beacon.lookAt(cam)}

  player?.lights?.(!!settings.lights||!!sim&&sim.x<-880&&cityGlow.value>.55) // fuori città, col buio, si accendono da soli
  // Entrata e uscita: sportello, gesto di sedersi o alzarsi, chiusura
  const da=sim?.doorAnim,tr=v=>T.MathUtils.smoothstep(v,0,1);let doorOn=false,open=0
  if(da&&!da.done){
   const car=sim.parked||sim,put=(x,z)=>V(x,0,z).applyAxisAngle(V(0,1,0),-car.a).add(V(car.x,0,car.z)),SX=-.37,SZ=.25,OX=-1.42,OZ=.3
   if(!da.path){
    // dal punto in cui sei fino allo sportello, girando dietro l'auto se arrivi dal lato passeggero
    const p=V(da.fx-car.x,0,da.fz-car.z).applyAxisAngle(V(0,1,0),car.a)
    da.path=[[p.x,p.z]];if(da.in){if(p.x>-.9){if(p.z<2.7)da.path.push([Math.max(p.x,1.5),2.8]);da.path.push([-1.5,2.8])}da.path.push([OX,OZ])}
    da.len=da.path.slice(1).map((q,i)=>Math.hypot(q[0]-da.path[i][0],q[1]-da.path[i][1]));da.walk=da.len.reduce((a,b)=>a+b,0)/2.9
    da.dur=da.in?da.walk+2:2.25;da.lock=true
   }
   da.t+=dt;const t=da.t-(da.in?da.walk:0)
   let x=OX,z=OZ,a=car.a+Math.PI/2,sit=0,walk=0,reach=0
   if(da.in){
    open=tr((t+.25)/.5)*(1-tr((t-1.35)/.5));doorOn=true
    if(t<0){
     let d=da.t*2.9,i=0;while(i<da.len.length-1&&d>da.len[i])d-=da.len[i++]
     const [p,q]=[da.path[i],da.path[i+1]],k=Math.min(1,d/(da.len[i]||1));x=p[0]+(q[0]-p[0])*k;z=p[1]+(q[1]-p[1])*k
     a=car.a+Math.atan2(q[0]-p[0],p[1]-q[1]);walk=2.9
    }else{reach=tr(t/.2)*(1-tr((t-.3)/.25));sit=tr((t-.45)/.75);x=OX+(SX-OX)*sit;z=OZ+(SZ-OZ)*sit;a=car.a+Math.PI/2*(1-tr((t-.35)/.5))}
    avatar.style.wheel=true
   }else{
    open=tr(t/.45)*(1-tr((t-1.6)/.5));doorOn=t<1.75
    const k=tr((t-.4)/.8);sit=1-k;x=SX+(OX-SX)*k;z=SZ+(OZ-SZ)*k
    a=car.a-Math.PI/2*tr((t-.3)/.5)+Math.PI*tr((t-1.15)/.35);reach=tr((t-1.35)/.2)*(1-tr((t-1.65)/.1));avatar.style.wheel=false
    // da qui in poi comandi tu, dal punto in cui il personaggio si trova davvero
    if(!doorOn&&da.lock){da.lock=false;const p=put(OX,OZ);sim.x=p.x;sim.z=p.z;sim.a=a}
   }
   if(doorOn){
    const p=put(x,z);avatar.root.visible=true;avatar.style.armed=avatar.style.aim=avatar.style.phone=avatar.style.talk=avatar.style.eat=0;avatar.style.sit=sit;avatar.style.reach=reach
    avatar.pose(p.x,p.z,a,walk,0,dt)
   }
   if(da.t>=da.dur){da.done=true;da.lock=false;doorOn=false}
  }
  if(!doorOn){avatar.style.sit=0;avatar.style.reach=0}
  if(player.door)player.door.rotation.y=-1.12*open
  // il pilota si vede seduto al volante quando guidi
  const nest=player.bank||player.root;if(pilotIn.root.parent!==nest)nest.add(pilotIn.root)
  pilotIn.root.visible=!foot&&!doorOn&&!inside&&!show&&(!player.kind||!!player.seat||!!player.rider)
  pilotIn.style.astride=player.rider&&player.kind!=='motoscafo'?1:0
  if(pilotIn.root.visible&&player.rider){const [x,y,z]=player.rider;pilotIn.style.sit=1;pilotIn.style.wheel=!pilotIn.style.astride;pilotIn.style.seat=y;pilotIn.root.scale.setScalar(1);pilotIn.pose(x,z,0,0,0,dt)}
  else if(pilotIn.root.visible){pilotIn.style.sit=1;pilotIn.style.wheel=true;pilotIn.style.seat=player.seat?.[0]??(player.gt3?.36:.4);pilotIn.root.scale.setScalar(player.seat?.[1]??1);pilotIn.pose(-.37,.25,0,0,0,dt)}
  // muscoli del protagonista: crescono con l'allenamento
  {const b=settings.town?.body||sim?.bodyData,m=b?[b.petto/100,b.braccia/100,b.gambe/100]:[0,0,0];if(m.some(v=>v>.001)||avatar.big){avatar.big=pilotIn.big=true;avatar.muscle(...m);pilotIn.muscle(...m)}}
  const act=foot?sim.act:null;avatar.style.sit=act?.kind==='relax'?1:0;avatar.style.seat=act?.kind==='bench'?.5:.47;avatar.style.lift=act&&act.kind!=='relax'&&act.kind!=='toast'?act.kind:null;avatar.style.k=act?.k||0;if(avatar.style.lift)avatar.style.k=act.k
  if(act&&!doorOn){avatar.style.eat=act.kind==='toast'&&act.t>.6?2:0;Object.assign(avatar.style,{armed:0,aim:0,fall:0,phone:0,bag:0,talk:0});avatar.pose(act.x,act.z,act.a,act.kind==='tapis'?2.4+Math.min(3.6,act.reps*.5+act.push*.6):0,act.kind==='tapis'?.17:0,dt)}
  if(foot){
   if(!doorOn&&!act)
   {avatar.style.gun=sim.arms?.gun||'beretta';avatar.style.fall=sim.dead>0||sim.tumble>.7?1:0;avatar.style.eat=sim.eating>0?1:0;avatar.style.armed=sim.armed>0&&!sim.dead?1:0;avatar.style.aim=sim.armed>0&&(sim.walk<3||sim.recoil>0)?1:0;avatar.style.recoil=sim.recoil||0;avatar.style.phone=sim.phone||0;avatar.style.bag=sim.dirty>250?1:0;avatar.style.talk=sim.talk!=null&&!sim.armed?1:0
    avatar.pose(sim.x,sim.z,sim.a,sim.walk,sim.jump,dt,!!settings.helmet,sim.punch>0?2:0)}
   const a=(sim.look??sim.a)+orbit+(back?Math.PI:0),gy=ground(sim.x,sim.z)
   if(!back)sim.aimA=a
   aimCam+=((sim.armed>0?1:sim.talk!=null?.6:0)-aimCam)*Math.min(1,dt*8)
   {const f=flashes[12];f.visible=sim.flash>0&&!!avatar.muzzle(f.position);f.scale.setScalar(sim.arms?.gun==='pompa'?.75:.45)}
   const inRoom=sim.inside>=0?places[sim.inside]:null
   const d=(inRoom?1.88:3.05)-aimCam*(inRoom?.3:1)
   const maxH=inRoom?2.85:5
   let cx=sim.x-Math.sin(a)*d,cz=sim.z+Math.cos(a)*d
   // spalla destra quando miri; la telecamera non entra mai nei muri
   cx+=Math.cos(a)*.8*aimCam;cz+=Math.sin(a)*.8*aimCam
   if(!inRoom||inRoom.room){const lx=cx-sim.x,lz=cz-sim.z,l=Math.hypot(lx,lz)||1,free=Math.max(.5,ray(sim.x,sim.z,lx/l,lz/l,l+.3,false)-.3);if(free<l){cx=sim.x+lx/l*free;cz=sim.z+lz/l*free}}
   if(inRoom){
    cx=clamp(cx,inRoom.x0+.32,inRoom.x1-.32)
    cz=clamp(cz,inRoom.z0+.35,inRoom.z1-.35)
   }
   const cg=cx<-880?ground(cx,cz)+.45:-9
   cam.set(cx,Math.max(cg,gy+clamp((inRoom?1.52:1.66)+orbitY+(sim.tilt||0),.52,maxH)),cz)
   aim.set(sim.x,gy+1.15+sim.jump*.5,sim.z)
   // in mira guarda lontano davanti alla canna, con un piccolo colpo a ogni sparo
   if(aimCam>.01)aim.lerp(V(sim.x+Math.sin(a)*22+Math.cos(a)*.55,gy+1.45-(orbitY+(sim.tilt||0))*7+(sim.recoil||0)*.35,sim.z-Math.cos(a)*22+Math.sin(a)*.55),aimCam)
   if(player.type==='boat'){ride=float(player,sim.parked.x,sim.parked.z,sim.parked.a,clock0())-.01;pitch=nose=player.root.rotation.x;lean=player.root.rotation.z}
   else{const s=slope(sim.parked.x,sim.parked.z,sim.parked.a);ride=s[0];pitch=nose=s[1];lean=s[2]}
   pos=V(sim.parked.x,.01+ride,sim.parked.z);angle=sim.parked.a;turn=0;v=0;fov=inRoom?60:56
  }

  player.root.position.copy(pos);player.root.rotation.set(!show&&player.type==='boat'?nose:pitch,-angle,show||area?0:lean,'YXZ')
  if(inside){
   player.root.updateMatrixWorld(true)
   const eye=player.eye||[-.37,1.06,.18];cam=V(...eye).applyMatrix4((player.bank||player.root).matrixWorld)
   aim=V(eye[0],eye[1]-(player.type?1:.06),-8).applyMatrix4((player.bank||player.root).matrixWorld)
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
    const o=peers[n++],who=peer.look==null?'pilota':heroOf(peer.look),g=sim.share?.guests.get(peer.n),ride=g?.rk||(peer.model??'')+'/'+peer.paint
    if(o.who!==who){if(o.actor)network.remove(o.actor.root);o.who=who;o.actor=who==='pilota'?pilot(true):human(null,1,who);network.add(o.actor.root)}
    if(o.ride!==ride){
     if(o.car){network.add(o.actor.root);network.remove(o.car)}
     o.ride=ride;o.mesh=null;const two=k=>(o.mesh=rideMesh(k)).root;o.paint=peer.paint;const mine=models[peer.model];o.car=g?.ride?g.ride.fleet?two(g.ride.kind):brandCar(g.ride.kind,/audir8|evoque|dodge/.test(g.ride.kind)?null:street[g.ride.id*7%street.length]).root:mine?.type?two(mine.kind):mine?.kind?shopCar(mine.kind,paints[o.paint%paints.length]).root:brandCar(['porsche','mustang','e36','m3e30','classeg','mercedes_e'][o.paint%6],paints[o.paint%paints.length]).root;network.add(o.car)
    }
    o.car.visible=true;if(o.mesh){settle(o.mesh,peer.X,peer.Z,peer.A,!!peer.foot);if(!peer.foot)o.mesh.drive?.(peer.v,peer.turn,false,false,false,dt)}else seat(o.car,peer.X,peer.Z,peer.A)
    // chi guida una moto o una barca si vede in sella
    const open=o.mesh?.rider
    o.actor.root.visible=!!peer.foot||!!open;Object.assign(o.actor.style,{sit:0,astride:0,armed:g?.gun&&peer.foot?1:0,aim:g?.gun&&peer.foot?1:0,gun:g?.gun||'beretta',fall:g?.dead?1:0})
    const home=!peer.foot&&open?o.mesh.bank||o.car:network;if(o.actor.root.parent!==home)home.add(o.actor.root)
    if(!peer.foot&&open){const st=o.actor.style;st.sit=1;st.astride=o.mesh.kind==='motoscafo'?0:1;st.wheel=!st.astride;st.seat=open[1];o.actor.pose(open[0],open[2],0,0,0,dt)}else o.actor.style.wheel=false
    if(peer.foot)o.actor.pose(peer.px,peer.pz,peer.pa,peer.walk,peer.jump,dt,false)
   }
   while(n<peers.length){const o=peers[n++];o.car.visible=o.actor.root.visible=false}
   guestTick(sim,time,dt,camera.position,cityGlow.value)
  }

  if(!show&&!area&&sim.dents){
   // ammaccature: una per fotogramma, così anche una carambola resta fluida
   const d=sim.dents.shift(),m=d&&(d.who==='me'?player.root:typeof d.who==='string'?copMeshes[+d.who.slice(1)]?.root:trafficCars.get(d.who));if(m&&!m.userData.fresh)dent(m,d)
   if((sim.carHp??100)>=100)mend(player.root)
   for(const [i,c] of sim.cops.entries())if(!c.active&&copMeshes[i])mend(copMeshes[i].root)
  }
  if(foot&&player.rest)player.rest(sim.parked.down);else player.drive(v,turn,drift,brake,boost,dt)
  {const on=!show&&!area&&!foot&&player.type==='boat',q=VEHICLES[player.kind]?.size;wakes(on,driver.x,driver.z,driver.a,v,q?.hw||1,q?.hl||1,clock0(),dt)}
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
    .filter(([t,d])=>d<246&&!(show&&Math.abs(t.x-pos.x)<5&&Math.abs(t.z-pos.z)<14))
    .sort((a,b)=>a[1]-b[1]).slice(0,32).map(e=>e[0])
   for(const m of trafficCars.values()){if(!m.visible&&m.userData.dented)mend(m);m.visible=false}
   // una sola auto nuova per fotogramma: niente scatti quando si entra in città
   let made=0
   for(const t of near){if(!trafficCars.has(t.id)&&made++)continue;const m=trafficCar(t);m.visible=true;seat(m,t.x,t.z,t.a)
    m.userData.stop.emissiveIntensity=t.throttle<.92||t.free?3.2:.45}
  }

  // Appena i modelli sono pronti (di solito nel menu) prepara gli shader della città in sottofondo,
  // così entrando in guida il gioco non si blocca
  if(!area&&!warm&&peopleReady()&&carsReady()&&player.root){
   warm=true
   for(let k=0;k<FLEET.length;k++){const t=driver.traffic.find(t=>t.kind===k);if(t)trafficCar(t)}
   const was=business.visible,rt=renderer.getRenderTarget();business.visible=true
   renderer.setRenderTarget(composer.renderTarget1);renderer.compileAsync(scene,camera).catch(()=>{})
   renderer.setRenderTarget(rt);business.visible=was
  }
  particles(pos,dt,player.type!=='boat'&&(drift||brake&&v>23),shock>.34)
  camera.position.copy(cam);camera.lookAt(aim)
  camera.fov=mix(camera.fov,fov,show||dt===0?1:1-Math.exp(-dt*8));camera.updateProjectionMatrix()
  updateSky(camera,time,pos,view==='drive'?dt:0,!area,(sim?.inside??-1)>=0);if(sim)sim.rain=area?0:Math.max(season.now===3?0:weather.rain,season.cover*.62)
  // i pezzi del paesaggio che arrivano dopo prendono anche loro la neve
  if((dressT-=dt||.016)<0){dressT=1.2;dress(scenery)}
  // fuori città non ci sono lampioni: i fari illuminano davvero la strada
 for(const l of beams)l.intensity=player.on?(pos.x<-880?420:60):0
 scenery.userData.cull(camera);if(!area)scenery.userData.land?.(camera,time)
  scenery.userData.boats?.userData.float(time);ocean.position.x=cam.x;ocean.position.z=cam.z;ocean.visible=(sim?.inside??-1)<0
  waterUniforms.keyColor.value.copy(atmosphere.key.color).multiplyScalar(atmosphere.key.intensity)
  // lo specchio serve alla strada bagnata in città e al lago in campagna
  const lake=!area&&scenery.userData.lake,byLake=!!lake&&cfgReflect&&quality>.75&&Math.hypot(cam.x-LAKE.x,cam.z-LAKE.z)<430&&pos.x<-890,level=byLake?LAKE.y:0
  waterUniforms.mirrorOn.value=byLake?1:0
  const reflect=!area&&cfgReflect&&(pos.x>-890&&soaked.value>.02||byLake)&&quality>.75&&(sim?.inside??-1)<0
  road.material.userData.strength.value=reflect&&!byLake?.88:0
  if(reflect){
   road.visible=ocean.visible=false;if(lake)lake.visible=false
   reflected.copy(camera)
   reflected.position.y=2*level-cam.y
   reflected.lookAt(aim.x,2*level-aim.y,aim.z)
   renderer.setRenderTarget(buffer)
   renderer.shadowMap.autoUpdate=false
   renderer.render(scene,reflected)
   renderer.setRenderTarget(null)
   renderer.shadowMap.autoUpdate=true
   road.visible=ocean.visible=true;if(lake)lake.visible=true
  }
  if(quality>.75)draw(scene,camera,boost&&!settings.calm,time)
  else renderer.render(scene,camera)
  // (il vecchio cruscotto disegnato a parte non serve più)
 }
 return {renderer,scene,load,render,resize,rotate:(dx,dy)=>{orbit+=dx*.007;orbitY=clamp(orbitY+dy*.01,-.64,4)},center:()=>{orbit=0;orbitY=0}}
}
