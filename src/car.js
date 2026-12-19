import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {TAU,texture,glowMap} from './geo.js'

function lacquer(mat,window){
 mat.customProgramCacheKey=()=>window?'window2':'lacquer2'
 mat.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
  vec3 refl=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
  float gleam=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
  float horizon=exp(-abs(refl.y-.11)*10.);
  float band=sin(refl.x*26.+refl.z*14.)*.03+sin(refl.x*37.-refl.z*44.)*.02;
  float line=exp(-abs(refl.y-.74+refl.x*.22+band)*28.);
  vec3 sunset=vec3(1.,.33,.08);
  ${window?`
   float lum=smoothstep(.15,.83,refl.y+band);
   outgoingLight=vec3(.01,.015,.05)+sunset*(line*.55+horizon*.28);
   outgoingLight+=mix(vec3(.016,.008,.024),vec3(.14,.03,.07),lum)+gleam*.16;
   outgoingLight+=vec3(.14,.08,.09)*smoothstep(.72,.93,refl.y+band*.28);
  `:`
   outgoingLight*=mix(.54,1.04,smoothstep(-.4,.52,refl.y));
   outgoingLight+=sunset*(horizon*.16+gleam*.62+line*.32);
  `}
  #include <opaque_fragment>`)
 }
 return mat
}

// Evaluate Catmull-Rom spline smoothly across control stations to produce non-faceted indexed curved car bodies
function sampleStations(stations,stepsZ=34){
 const curves=[]
 const cols=stations[0].length
 for(let c=0;c<cols;c++){
  curves.push(new T.CatmullRomCurve3(stations.map(row=>new T.Vector3(...row[c])),false,'centripetal',.45))
 }
 const grid=[]
 for(let i=0;i<=stepsZ;i++){
  const u=i/stepsZ
  const pts=curves.map(cv=>cv.getPoint(u))
  // Subdivide cross-section smoothly with another Catmull-Rom curve from centerline (x=0) around side to underbody
  const cross=new T.CatmullRomCurve3(pts,false,'centripetal',.45)
  const ring=[]
  const half=14
  for(let j=0;j<=half;j++)ring.push(cross.getPoint(j/half))
  grid.push(ring)
 }
 // Mirror right (+X) and left (-X) into one continuous welded indexed mesh
 const verts=[],idx=[]
 const rows=grid.length,half=grid[0].length-1,ringLen=half*2+1
 for(let i=0;i<rows;i++){
  const r=grid[i]
  // From left underbody (-X, j=half) up to top centerline (j=0) and down to right underbody (+X, j=half)
  for(let j=half;j>=1;j--)verts.push(-r[j].x,r[j].y,r[j].z)
  verts.push(0,r[0].y,r[0].z)
  for(let j=1;j<=half;j++)verts.push(r[j].x,r[j].y,r[j].z)
  if(i){
   for(let k=1;k<ringLen;k++){
    const a=i*ringLen+k,b=a-ringLen
    idx.push(b-1,a-1,b,b,a-1,a)
   }
  }
 }
 // Smooth front & rear caps welded to perimeter
 for(const end of [0,rows-1]){
  const centerIdx=verts.length/3
  const r=grid[end]
  const cy=(r[0].y+r[half].y)*.5,cz=r[Math.floor(half*.5)].z+(end?0.03:-0.03)
  verts.push(0,cy,cz)
  const base=end*ringLen
  for(let k=1;k<ringLen;k++){
   if(end)idx.push(base+k-1,centerIdx,base+k)
   else idx.push(base+k-1,base+k,centerIdx)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}

// Profiles for 6 distinct automotive body architectures: each station defines [x,y,z] from centerline top -> shoulder -> beltline -> fender -> sill
function bodySpec(kind){
 // 0: Classic GT Coupe, 1: Hypercar 07 Riviera, 2: Berlinetta Fastback V12, 3: Spider Roadster, 4: Rally Widebody Hatch, 5: Sport SUV Crossover
 if(kind===1){
  // Hypercar 07: ultra-low aero nose, teardrop canopy, wide sculpted rear haunches, swan-neck GT wing
  return {
   yOff:0,wheelZ:[-1.38,1.38],wheelR:1.02,open:false,wing:'swan',stripes:'07',
   hull:[
    [[0,.44,-2.34],[.52,.42,-2.31],[.88,.39,-2.22],[.96,.24,-2.20],[.82,.13,-2.16]],
    [[0,.62,-1.92],[.64,.60,-1.90],[1.03,.55,-1.88],[1.08,.32,-1.88],[.94,.13,-1.88]],
    [[0,.79,-1.36],[.72,.80,-1.36],[1.11,.72,-1.36],[1.14,.38,-1.36],[.98,.13,-1.36]],
    [[0,.92,-.88],[.74,.90,-.88],[1.05,.79,-.88],[1.09,.36,-.88],[.96,.13,-.88]],
    [[0,.94,0],[.72,.92,0],[1.02,.78,0],[1.10,.35,0],[.98,.13,0]],
    [[0,.98,.92],[.78,.97,.92],[1.12,.84,.92],[1.16,.39,.92],[1.00,.14,.92]],
    [[0,.95,1.54],[.80,.94,1.54],[1.14,.82,1.54],[1.16,.40,1.54],[.98,.15,1.54]],
    [[0,.84,2.18],[.72,.83,2.16],[1.04,.72,2.12],[1.05,.34,2.14],[.86,.18,2.15]]
   ],
   canopy:[
    [[0,.82,-1.18],[.54,.80,-1.14],[.78,.76,-1.05]],
    [[0,1.24,-.42],[.52,1.21,-.42],[.74,.90,-.42]],
    [[0,1.26,.28],[.50,1.22,.28],[.73,.92,.28]],
    [[0,1.06,1.12],[.46,1.03,1.12],[.70,.93,1.12]],
    [[0,.92,1.68],[.36,.91,1.66],[.56,.88,1.62]]
   ]
  }
 }
 if(kind===2){
  // Berlinetta V12: long sensual front hood, set-back cabin, swept muscular fastback tail
  return {
   yOff:0,wheelZ:[-1.44,1.36],wheelR:1.0,open:false,wing:'duck',stripes:'gt',
   hull:[
    [[0,.52,-2.32],[.56,.50,-2.29],[.92,.45,-2.22],[.96,.25,-2.20],[.84,.14,-2.18]],
    [[0,.72,-1.84],[.68,.70,-1.84],[1.03,.63,-1.84],[1.07,.35,-1.84],[.94,.14,-1.84]],
    [[0,.86,-1.18],[.74,.85,-1.18],[1.06,.76,-1.18],[1.09,.37,-1.18],[.96,.14,-1.18]],
    [[0,.93,-.48],[.76,.91,-.48],[1.02,.81,-.48],[1.06,.36,-.48],[.95,.14,-.48]],
    [[0,.98,.44],[.78,.96,.44],[1.06,.85,.44],[1.10,.38,.44],[.97,.14,.44]],
    [[0,1.02,1.36],[.82,1.00,1.36],[1.12,.89,1.36],[1.14,.40,1.36],[.98,.15,1.36]],
    [[0,1.05,2.14],[.76,1.02,2.12],[1.03,.86,2.10],[1.03,.38,2.10],[.88,.19,2.08]]
   ],
   canopy:[
    [[0,.88,-.78],[.60,.86,-.75],[.82,.82,-.68]],
    [[0,1.34,-.08],[.58,1.31,-.08],[.78,.94,-.08]],
    [[0,1.33,.66],[.56,1.30,.66],[.77,.97,.66]],
    [[0,1.06,1.76],[.50,1.04,1.75],[.70,1.00,1.72]]
   ]
  }
 }
 if(kind===3){
  // Barchetta / Spider Aperta: open cockpit roadster with speedster glass & twin aero humps
  return {
   yOff:0,wheelZ:[-1.36,1.36],wheelR:.99,open:true,wing:'none',stripes:'spider',
   hull:[
    [[0,.49,-2.24],[.55,.47,-2.21],[.92,.43,-2.15],[.96,.24,-2.13],[.82,.14,-2.10]],
    [[0,.72,-1.68],[.68,.70,-1.68],[1.04,.64,-1.68],[1.08,.36,-1.68],[.94,.14,-1.68]],
    [[0,.89,-.96],[.74,.88,-.96],[1.05,.79,-.96],[1.08,.37,-.96],[.95,.14,-.96]],
    [[0,.88,0],[.78,.90,0],[1.03,.81,0],[1.07,.36,0],[.95,.14,0]],
    [[0,.96,.95],[.78,.97,.95],[1.09,.86,.95],[1.12,.38,.95],[.97,.15,.95]],
    [[0,.95,1.56],[.78,.94,1.56],[1.09,.84,1.56],[1.11,.38,1.56],[.95,.16,1.56]],
    [[0,.86,2.14],[.70,.84,2.12],[.99,.74,2.09],[1.00,.35,2.09],[.84,.19,2.06]]
   ],
   canopy:null
  }
 }
 if(kind===4){
  // Rally Widebody Turbo Hatch: shorter agile wheelbase, flared box-curve fenders, full hatchback cabin & roof wing
  return {
   yOff:0,wheelZ:[-1.26,1.24],wheelR:.98,open:false,wing:'roof',stripes:'rally',
   hull:[
    [[0,.62,-2.02],[.62,.60,-2.00],[.96,.55,-1.94],[.99,.27,-1.93],[.86,.15,-1.90]],
    [[0,.83,-1.48],[.74,.81,-1.48],[1.08,.74,-1.48],[1.12,.38,-1.48],[.96,.15,-1.48]],
    [[0,.94,-.92],[.78,.92,-.92],[1.05,.83,-.92],[1.08,.38,-.92],[.95,.15,-.92]],
    [[0,.97,.10],[.80,.95,.10],[1.04,.85,.10],[1.07,.38,.10],[.95,.15,.10]],
    [[0,.99,1.22],[.80,.97,1.22],[1.09,.87,1.22],[1.12,.39,1.22],[.96,.16,1.22]],
    [[0,.96,1.88],[.76,.94,1.86],[1.01,.82,1.84],[1.02,.36,1.84],[.88,.18,1.82]]
   ],
   canopy:[
    [[0,.93,-.96],[.66,.91,-.94],[.86,.87,-.88]],
    [[0,1.46,-.32],[.64,1.44,-.32],[.82,.96,-.32]],
    [[0,1.47,.78],[.63,1.45,.78],[.82,.98,.78]],
    [[0,1.44,1.48],[.60,1.42,1.48],[.79,1.02,1.48]],
    [[0,.97,1.84],[.58,.96,1.83],[.76,.94,1.81]]
   ]
  }
 }
 if(kind===5){
  // Sport Crossover / Performance SUV GT: tall athletic body, commanding hood, fast SUV D-pillar
  return {
   yOff:.08,wheelZ:[-1.40,1.40],wheelR:1.12,open:false,wing:'roof',stripes:'suv',
   hull:[
    [[0,.78,-2.22],[.68,.76,-2.20],[1.02,.68,-2.12],[1.05,.32,-2.10],[.90,.19,-2.08]],
    [[0,.98,-1.56],[.80,.96,-1.56],[1.12,.86,-1.56],[1.15,.44,-1.56],[.98,.19,-1.56]],
    [[0,1.08,-.88],[.84,1.06,-.88],[1.10,.94,-.88],[1.12,.44,-.88],[.98,.19,-.88]],
    [[0,1.10,.20],[.84,1.08,.20],[1.10,.96,.20],[1.12,.44,.20],[.98,.19,.20]],
    [[0,1.12,1.38],[.84,1.10,1.38],[1.13,.98,1.38],[1.15,.45,1.38],[.99,.20,1.38]],
    [[0,1.06,2.14],[.78,1.04,2.12],[1.04,.90,2.08],[1.05,.40,2.08],[.90,.23,2.05]]
   ],
   canopy:[
    [[0,1.06,-.94],[.70,1.04,-.92],[.90,1.00,-.86]],
    [[0,1.64,-.24],[.68,1.61,-.24],[.88,1.10,-.24]],
    [[0,1.64,.96],[.67,1.61,.96],[.88,1.12,.96]],
    [[0,1.52,1.64],[.63,1.49,1.64],[.84,1.14,1.64]],
    [[0,1.07,2.08],[.58,1.06,2.07],[.78,1.04,2.04]]
   ]
  }
 }
 // Default 0: Riviera GT Coupe (smooth evolution of Veloce R/89)
 return {
  yOff:0,wheelZ:[-1.4,1.4],wheelR:1.0,open:false,wing:'gt',stripes:'riva',
  hull:[
   [[0,.56,-2.25],[.58,.54,-2.23],[.95,.49,-2.16],[.98,.26,-2.14],[.85,.14,-2.10]],
   [[0,.78,-1.76],[.70,.76,-1.76],[1.05,.68,-1.76],[1.09,.37,-1.76],[.95,.14,-1.76]],
   [[0,.91,-1.10],[.76,.89,-1.10],[1.06,.79,-1.10],[1.09,.37,-1.10],[.96,.14,-1.10]],
   [[0,.95,0],[.76,.93,0],[1.03,.82,0],[1.07,.36,0],[.96,.14,0]],
   [[0,.99,1.15],[.78,.97,1.15],[1.10,.86,1.15],[1.13,.38,1.15],[.97,.15,1.15]],
   [[0,.96,1.76],[.76,.94,1.76],[1.09,.84,1.76],[1.11,.38,1.76],[.95,.16,1.76]],
   [[0,.89,2.21],[.72,.87,2.19],[1.02,.76,2.16],[1.03,.35,2.16],[.86,.18,2.14]]
  ],
  canopy:[
   [[0,.90,-1.08],[.64,.88,-1.05],[.88,.84,-.98]],
   [[0,1.41,-.34],[.60,1.38,-.34],[.78,.95,-.34]],
   [[0,1.42,.62],[.59,1.39,.62],[.78,.97,.62]],
   [[0,.98,1.56],[.54,.96,1.55],[.76,.94,1.52]]
  ]
 }
}

const geoCache=new Map()
function getHullGeo(key,stations,steps=34){
 if(!geoCache.has(key))geoCache.set(key,sampleStations(stations,steps))
 return geoCache.get(key)
}

function buildSmoothWheel(scale=1,caliperColor=0xff5a1f,hero=true){
 const g=new T.Group()
 const seg=hero?36:22
 const tireMat=new T.MeshStandardMaterial({color:0x14151f,roughness:.76,metalness:.08})
 const alloyMat=new T.MeshStandardMaterial({color:0xd2d6e0,roughness:.2,metalness:.82})
 const darkAlloy=new T.MeshStandardMaterial({color:0x222534,roughness:.32,metalness:.65})
 const r=.365*scale,w=.285*scale
 // Smooth curved tire tread + rounded shoulders via LatheGeometry
 const profile=[
  new T.Vector2(r*.64,-w*.5),new T.Vector2(r*.92,-w*.5),new T.Vector2(r,-w*.38),
  new T.Vector2(r,w*.38),new T.Vector2(r*.92,w*.5),new T.Vector2(r*.64,w*.5)
 ]
 const tire=new T.Mesh(new T.LatheGeometry(profile,seg),tireMat)
 tire.rotation.z=Math.PI/2;g.add(tire)
 // Deep-dish smooth rim barrel & center hub
 const rim=new T.Mesh(new T.CylinderGeometry(r*.72,r*.72,w*.92,seg,1,true),alloyMat)
 rim.rotation.z=Math.PI/2;g.add(rim)
 const disc=new T.Mesh(new T.CylinderGeometry(r*.54,r*.54,w*.3,24),darkAlloy)
 disc.rotation.z=Math.PI/2;disc.position.x=.03*scale;g.add(disc)
 const caliper=new T.Mesh(new RoundedBoxGeometry(w*.38,r*.36,r*.22,2,.015),new T.MeshStandardMaterial({color:caliperColor,roughness:.3,metalness:.3}))
 caliper.position.set(.045*scale,r*.34,-.12*scale);g.add(caliper)
 const hub=new T.Mesh(new T.CylinderGeometry(r*.16,r*.18,w*.24,18),alloyMat)
 hub.rotation.z=Math.PI/2;hub.position.x=w*.38;g.add(hub)
 // 10 smooth twin-spokes
 const spokeGeo=new T.CylinderGeometry(.014*scale,.019*scale,r*.56,10)
 for(let i=0;i<10;i++){
  const a=i*TAU/10+(i%2?.12:-.12)
  const sp=new T.Mesh(spokeGeo,hero&&scale>1?darkAlloy:alloyMat)
  sp.position.set(w*.40,Math.cos(a)*r*.38,Math.sin(a)*r*.38)
  sp.rotation.x=a;sp.rotation.z=-.08
  g.add(sp)
 }
 return g
}

export function coupe(paint,hero=false,kind=0){
 const spec=bodySpec(kind%6)
 const root=new T.Group(),body=new T.Group()
 body.position.y=spec.yOff
 root.add(body)
 const inkMat=new T.MeshStandardMaterial({color:0x131424,roughness:.38,metalness:.32})
 const carbonMat=new T.MeshStandardMaterial({color:0x191b28,roughness:.32,metalness:.48})
 const chromeMat=new T.MeshStandardMaterial({color:0xd8dce6,roughness:.16,metalness:.88})
 const accentOrange=new T.MeshStandardMaterial({color:0xff6418,roughness:.24,metalness:.2})
 const paintMat=lacquer(new T.MeshPhysicalMaterial({color:paint,roughness:.19,metalness:.32,clearcoat:1,clearcoatRoughness:.055}),false)
 const glassMat=lacquer(new T.MeshPhysicalMaterial({color:0x181c32,roughness:.08,metalness:.25,clearcoat:1,clearcoatRoughness:.03}),true)
 const headLampMat=new T.MeshBasicMaterial({color:0xfff4cf})
 const drlMat=new T.MeshBasicMaterial({color:0xff7f2a})
 const tailGlowMat=new T.MeshBasicMaterial({color:0xff1e32})

 // Smooth continuous spline-lofted body shell (zero flat facets!)
 const hull=new T.Mesh(getHullGeo('hull-'+kind,spec.hull,hero?38:24),paintMat)
 hull.castShadow=hero;hull.receiveShadow=hero
 body.add(hull)

 // Smooth glass greenhouse / canopy or open roadster cockpit
 if(spec.canopy){
  const dome=new T.Mesh(getHullGeo('dome-'+kind,spec.canopy,hero?28:18),glassMat)
  body.add(dome)
  // Smooth roof panel cap painted in body color (or carbon on hypercar)
  const topY=spec.canopy[1][0][1]+.012
  const roofCap=new T.Mesh(new RoundedBoxGeometry(spec.canopy[1][1][0]*1.82,.045,kind===4||kind===5?1.55:.92,4,.02),kind===1?carbonMat:paintMat)
  roofCap.position.set(0,topY,kind===4||kind===5?.34:.16)
  body.add(roofCap)
 }else{
  // Open Spider / Barchetta: wraparound curved windshield + sculpted sport seats + twin aero roll-humped cowls
  const ws=new T.Mesh(new T.CylinderGeometry(.88,.98,.46,28,1,true,-Math.PI*.36,Math.PI*.72),glassMat)
  ws.rotation.y=Math.PI;ws.rotation.x=-.48;ws.position.set(0,1.05,-.76);body.add(ws)
  const pit=new T.Mesh(new RoundedBoxGeometry(1.42,.32,1.34,3,.08),inkMat)
  pit.position.set(0,.78,.05);body.add(pit)
  for(const s of [-1,1]){
   const seat=new T.Mesh(new RoundedBoxGeometry(.52,.58,.46,4,.11),accentOrange)
   seat.position.set(s*.39,.94,.36);seat.rotation.x=-.18;body.add(seat)
   const hoop=new T.Mesh(new T.TorusGeometry(.19,.035,14,24,Math.PI),chromeMat)
   hoop.position.set(s*.39,1.16,.58);body.add(hoop)
   const hump=new T.Mesh(new T.SphereGeometry(.26,22,16),paintMat)
   hump.scale.set(1,.72,2.4);hump.position.set(s*.39,.95,1.05);body.add(hump)
  }
 }

 // Sculpted Wheel Arch Flares & Dark Wheel Wells
 const zF=spec.wheelZ[0],zR=spec.wheelZ[1]
 for(const s of [-1,1]){
  for(const z of [zF,zR]){
   const well=new T.Mesh(new T.CylinderGeometry(.42*spec.wheelR,.42*spec.wheelR,.36,24),inkMat)
   well.rotation.z=Math.PI/2;well.position.set(s*.92,.37*spec.wheelR-spec.yOff,z);body.add(well)
  }
  // Aerodynamic side mirrors on sculpted stalks
  const mirror=new T.Mesh(new T.SphereGeometry(.11,18,14),kind===1?carbonMat:paintMat)
  mirror.scale.set(1.25,.62,.85);mirror.position.set(s*1.12,.98,-.68);body.add(mirror)
  // Side aero skirts / Hypercar 07 side air intakes
  const skirt=new T.Mesh(new RoundedBoxGeometry(.14,.08,1.88,3,.03),carbonMat)
  skirt.position.set(s*1.06,.16,0);body.add(skirt)
  if(kind===1||kind===2){
   const scoop=new T.Mesh(new RoundedBoxGeometry(.16,.34,.68,3,.06),carbonMat)
   scoop.position.set(s*1.06,.56,.52);body.add(scoop)
  }
 }

 // Distinct Front Splitters, Grilles, Headlights & Rear Diffusers / Spoilers per car class
 const noseZ=spec.hull[0][0][2],tailZ=spec.hull[spec.hull.length-1][0][2]
 const splitter=new T.Mesh(new RoundedBoxGeometry(1.98,.07,.42,3,.03),carbonMat)
 splitter.position.set(0,.15,noseZ+.16);body.add(splitter)
 const grille=new T.Mesh(new RoundedBoxGeometry(kind===5?1.24:1.46,kind===5?.34:.22,.14,3,.05),inkMat)
 grille.position.set(0,kind===5?.56:.34,noseZ+.04);body.add(grille)

 for(const s of [-1,1]){
  // Sleek sculpted LED headlights
  const hl=new T.Mesh(new RoundedBoxGeometry(.44,kind===1?.075:.12,.14,3,.03),headLampMat)
  hl.position.set(s*.68,kind===5?.74:kind===1?.52:.58,noseZ+.08)
  hl.rotation.y=s*-.18;hl.rotation.z=s*(kind===1?.12:.05);body.add(hl)
  if(kind===1){
   const blade=new T.Mesh(new RoundedBoxGeometry(.48,.028,.12,2,.01),drlMat)
   blade.position.set(s*.66,.46,noseZ+.07);blade.rotation.y=s*-.18;body.add(blade)
  }
  if(kind===4){
   // Rally twin circular fog lamps on nose
   for(const f of [.22,.42]){
    const pod=new T.Mesh(new T.CylinderGeometry(.075,.075,.08,18),headLampMat)
    pod.rotation.x=Math.PI/2;pod.position.set(s*f,.52,noseZ+.03);body.add(pod)
   }
  }
 }

 // Distinct Spoilers / Wings
 if(spec.wing==='swan'||spec.wing==='gt'){
  const wy=kind===1?1.18:1.22,wz=tailZ-.18
  const blade=new T.Mesh(new RoundedBoxGeometry(kind===1?2.16:2.04,.048,.34,4,.02),carbonMat)
  blade.position.set(0,wy,wz);blade.rotation.x=.08;body.add(blade)
  for(const s of [-1,1]){
   const pylon=new T.Mesh(new RoundedBoxGeometry(.045,.34,.18,2,.02),carbonMat)
   pylon.position.set(s*(kind===1?.44:.56),wy-.16,wz+.02);body.add(pylon)
   const endplate=new T.Mesh(new RoundedBoxGeometry(.035,.22,.42,3,.015),kind===1?accentOrange:carbonMat)
   endplate.position.set(s*(kind===1?1.08:1.02),wy-.02,wz);body.add(endplate)
  }
 }else if(spec.wing==='duck'){
  const duck=new T.Mesh(new RoundedBoxGeometry(1.86,.12,.22,4,.05),paintMat)
  duck.position.set(0,1.08,tailZ-.06);duck.rotation.x=.38;body.add(duck)
 }else if(spec.wing==='roof'){
  const rw=new T.Mesh(new RoundedBoxGeometry(1.52,.06,.28,3,.025),paintMat)
  rw.position.set(0,kind===5?1.58:1.46,tailZ-.22);body.add(rw)
 }

 // Signature 07 Racing Stripes & Number Badges on Hypercar 07 (matching art/07.png!)
 if(kind===1){
  for(const s of [-.11,.11]){
   const hoodStripe=new T.Mesh(new RoundedBoxGeometry(.12,.015,1.22,2,.005),accentOrange)
   hoodStripe.position.set(s,.74,-1.52);hoodStripe.rotation.x=.27;body.add(hoodStripe)
  }
  const numTex=texture(128,128,c=>{
   c.clearRect(0,0,128,128)
   c.fillStyle='#fff6e5';c.font='italic 900 92px Cond,Arial';c.textAlign='center';c.fillText('07',64,96)
  })
  const numMat=new T.MeshBasicMaterial({map:numTex,transparent:true,depthWrite:false})
  const hoodNum=new T.Mesh(new T.PlaneGeometry(.42,.34),numMat)
  hoodNum.rotation.x=-Math.PI/2+.28;hoodNum.position.set(0,.72,-1.68);body.add(hoodNum)
  for(const s of [-1,1]){
   const doorNum=new T.Mesh(new T.PlaneGeometry(.48,.42),numMat)
   doorNum.rotation.y=s*Math.PI/2;doorNum.position.set(s*1.085,.60,-.05);body.add(doorNum)
   const sideSlash=new T.Mesh(new RoundedBoxGeometry(.03,.11,1.35,2,.01),accentOrange)
   sideSlash.position.set(s*1.08,.33,.15);sideSlash.rotation.x=-.08;body.add(sideSlash)
  }
 }

 // Rear Diffuser, License Plate, Exhausts & Nitro Flames
 const diffuser=new T.Mesh(new RoundedBoxGeometry(1.68,.19,.24,3,.04),carbonMat)
 diffuser.position.set(0,.22,tailZ-.04);body.add(diffuser)
 const rearPanel=new T.Mesh(new RoundedBoxGeometry(1.96,.24,.09,3,.035),inkMat)
 rearPanel.position.set(0,kind===5?.86:.72,tailZ-.01);body.add(rearPanel)

 const plate=new T.Mesh(new T.PlaneGeometry(.50,.165),new T.MeshBasicMaterial({map:texture(320,108,c=>{
  c.fillStyle='#141526';c.fillRect(0,0,320,108);c.fillStyle='#0057b8';c.fillRect(0,0,34,108)
  c.fillStyle='#f6d99e';c.textAlign='center';c.font='italic 900 70px Cond,Arial';c.fillText(kind===1?'RN  007':'MR  089',174,81,250)
 })}))
 plate.position.set(0,.41,tailZ+.052);body.add(plate)

 const boost=new T.Group();body.add(boost)
 const pipes=kind===1?[-.18,.18]:kind===2||kind===5?[-.76,-.60,.60,.76]:[-.78,-.61]
 for(const x of pipes){
  const pipe=new T.Mesh(new T.CylinderGeometry(.072,.078,.28,20),chromeMat)
  pipe.rotation.x=Math.PI/2;pipe.position.set(x,.22,tailZ+.02);body.add(pipe)
  const jet=new T.Mesh(new T.ConeGeometry(.085,.98,14),new T.MeshBasicMaterial({color:0x68faff,transparent:true,opacity:.9}))
  jet.rotation.x=Math.PI/2;jet.position.set(x,.22,tailZ+.56);boost.add(jet)
 }
 boost.visible=false

 // Taillights (LED lightbar on Hypercar 07 & SUV; twin/quad glowing rings on Coupe/Berlinetta/Spider/Rally)
 const tex=glowMap(),lampMat=new T.SpriteMaterial({map:tex,color:0xff2808,depthWrite:false,blending:T.AdditiveBlending})
 const lamps=new T.Group();body.add(lamps)
 const ty=kind===5?.86:.72
 if(kind===1||kind===5){
  const bar=new T.Mesh(new RoundedBoxGeometry(1.82,.048,.06,3,.02),tailGlowMat)
  bar.position.set(0,ty,tailZ+.035);lamps.add(bar)
  for(const x of [-.72,-.28,.28,.72]){
   const l=new T.Sprite(lampMat);l.position.set(x,ty,tailZ+.07);l.scale.set(.85,.55,1);body.add(l)
  }
 }else{
  const ringGeo=new T.TorusGeometry(.095,.026,14,26)
  for(const x of [-.80,-.56,.56,.80]){
   const rg=new T.Mesh(ringGeo,tailGlowMat);rg.position.set(x,ty,tailZ+.038);lamps.add(rg)
   const l=new T.Sprite(lampMat);l.position.set(x,ty,tailZ+.065);l.scale.set(.78,.68,1);body.add(l)
  }
 }

 // 4 Smooth Multi-Spoke Wheels
 const wheels=[]
 const wh=buildSmoothWheel(spec.wheelR,kind===1?0xff6214:0xd82920,hero)
 for(const x of [-.95,.95])for(const z of [zF,zR]){
  const hub=new T.Group(),tire=wh.clone()
  hub.position.set(x,.365*spec.wheelR,z);hub.scale.x=Math.sign(x)
  hub.add(tire);root.add(hub);wheels.push({hub,tire})
 }

 const shadow=new T.Mesh(new T.PlaneGeometry(3.5,6.3),new T.MeshBasicMaterial({transparent:true,map:texture(128,128,c=>{
  c.filter='blur(8px)';c.fillRect(22,16,84,96)
 }),opacity:.88,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.042;root.add(shadow)
 const trail=new T.Mesh(new T.PlaneGeometry(2.4,3.7),new T.MeshBasicMaterial({map:tex,transparent:true,color:0xff2411,opacity:.3,blending:T.AdditiveBlending,depthWrite:false}))
 trail.rotation.x=-Math.PI/2;trail.position.set(0,.052,tailZ+.26);root.add(trail)

 function drive(v,turn,drift,brake,nitro,dt){
  for(const {hub,tire} of wheels){
   tire.rotation.x-=v*dt/(.365*spec.wheelR)
   if(hub.position.z<0)hub.rotation.y=-turn*.28
  }
  boost.visible=!!nitro
  if(nitro){boost.scale.z=.9+Math.random()*.24;boost.position.z=tailZ*(1-boost.scale.z)*.15}
  body.rotation.z=turn*Math.min(.048,Math.abs(v)/1180)
  body.rotation.x=brake?.022:nitro?-.014:0
  lampMat.opacity=brake?1:.82
  tailGlowMat.color.setHex(brake?0xff5544:0xff1a2e)
  trail.material.opacity=brake?.58:.22
  trail.material.color.set(nitro?0x49ccff:0xff2311)
 }
 return {root,drive}
}

// Smooth curved civilian traffic vehicles (sedan, fastback, compact SUV - zero flat polygon facets!)
export function smoothTraffic(color,variant=0){
 const kind=[0,4,5,2][variant%4]
 const car=coupe(color,false,kind)
 return car.root
}

// Dedicated 3D Police Patrol Cruiser & High-Speed GT Interceptor with animated flashing red/blue LED roof bar
export function policeCar(interceptor=false){
 const base=coupe(interceptor?0x0d2754:0x164b96,false,interceptor?2:0)
 const root=base.root,body=root.children[0]
 const whiteMat=new T.MeshPhysicalMaterial({color:0xf3f7ff,roughness:.22,metalness:.15,clearcoat:.9})
 const darkMat=new T.MeshStandardMaterial({color:0x111522,roughness:.4,metalness:.5})
 // White police doors & roof flash graphic
 const doorBand=new T.Mesh(new RoundedBoxGeometry(2.15,.44,1.62,3,.06),whiteMat)
 doorBand.position.set(0,.52,.05);body.add(doorBand)
 // Front reinforcement push-bar
 const ram=new T.Mesh(new RoundedBoxGeometry(1.12,.34,.18,2,.04),darkMat)
 ram.position.set(0,.38,-2.28);body.add(ram)
 // Aerodynamic roof LED lightbar
 const barY=interceptor?1.37:1.45
 const mount=new T.Mesh(new RoundedBoxGeometry(1.16,.05,.24,2,.02),darkMat)
 mount.position.set(0,barY,.08);body.add(mount)
 const blueMat=new T.MeshBasicMaterial({color:0x2288ff}),redMat=new T.MeshBasicMaterial({color:0xff2233})
 const leftPod=new T.Mesh(new RoundedBoxGeometry(.48,.075,.20,2,.03),blueMat)
 leftPod.position.set(-.31,barY+.05,.08);body.add(leftPod)
 const rightPod=new T.Mesh(new RoundedBoxGeometry(.48,.075,.20,2,.03),redMat)
 rightPod.position.set(.31,barY+.05,.08);body.add(rightPod)
 const glow=glowMap()
 const bGlow=new T.Sprite(new T.SpriteMaterial({map:glow,color:0x2288ff,blending:T.AdditiveBlending,depthWrite:false}))
 const rGlow=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xff2233,blending:T.AdditiveBlending,depthWrite:false}))
 bGlow.position.set(-.34,barY+.08,.08);bGlow.scale.set(1.9,1.2,1);body.add(bGlow)
 rGlow.position.set(.34,barY+.08,.08);rGlow.scale.set(1.9,1.2,1);body.add(rGlow)
 function flash(time,v,turn,dt){
  base.drive(v,turn,false,false,false,dt)
  const s=Math.sin(time*22)>0
  bGlow.visible=s;rGlow.visible=!s
  blueMat.color.setHex(s?0x33aaff:0x0b2548)
  redMat.color.setHex(!s?0xff2a3a:0x440b14)
 }
 return {root,flash}
}

// Smooth sculpted 3D Police Helicopter with glass cockpit, rotor disc, tail rotor & volumetric ground searchlight cone
export function policeHeli(){
 const heli=new T.Group()
 const bodyMat=new T.MeshPhysicalMaterial({color:0x14376e,roughness:.24,metalness:.35,clearcoat:.9})
 const stripeMat=new T.MeshStandardMaterial({color:0xf4f7fc,roughness:.3})
 const accentMat=new T.MeshStandardMaterial({color:0xff6218,roughness:.3})
 const darkMat=new T.MeshStandardMaterial({color:0x121522,roughness:.4,metalness:.5})
 const canopyMat=lacquer(new T.MeshPhysicalMaterial({color:0x1d3554,roughness:.08,metalness:.3,clearcoat:1}),true)

 // Smooth aerodynamic teardrop fuselage
 const cab=new T.Mesh(new T.SphereGeometry(1,28,22),bodyMat)
 cab.scale.set(1.22,1.12,2.45);heli.add(cab)
 const glass=new T.Mesh(new T.SphereGeometry(1,26,20),canopyMat)
 glass.scale.set(1.10,.92,1.52);glass.position.set(0,.10,-1.05);heli.add(glass)
 const band=new T.Mesh(new T.CylinderGeometry(.92,1.08,1.5,24),stripeMat)
 band.rotation.x=Math.PI/2;band.scale.set(1.16,.42,1);band.position.set(0,-.05,.3);heli.add(band)

 // Smooth tapered tail boom & swept vertical/horizontal stabilizers
 const boom=new T.Mesh(new T.CylinderGeometry(.18,.42,4.4,20),bodyMat)
 boom.rotation.x=Math.PI/2;boom.position.set(0,.22,3.6);heli.add(boom)
 const fin=new T.Mesh(new RoundedBoxGeometry(.14,1.45,.82,3,.06),accentMat)
 fin.position.set(0,.76,5.55);fin.rotation.x=-.28;heli.add(fin)
 const tailRotor=new T.Mesh(new RoundedBoxGeometry(.05,1.35,.14,2,.02),darkMat)
 tailRotor.position.set(.16,.88,5.68);heli.add(tailRotor)

 // Tubular landing skids & struts
 for(const s of [-1,1]){
  const skid=new T.Mesh(new T.CylinderGeometry(.06,.06,3.7,14),darkMat)
  skid.rotation.x=Math.PI/2;skid.position.set(s*.98,-1.18,-.15);heli.add(skid)
  for(const z of [-.9,.8]){
   const strut=new T.Mesh(new T.CylinderGeometry(.045,.045,.75,10),darkMat)
   strut.position.set(s*.76,-.84,z);strut.rotation.z=s*-.36;heli.add(strut)
  }
 }

 // Main rotor mast, 4 blades + translucent motion-blur rotor disc
 const mast=new T.Mesh(new T.CylinderGeometry(.11,.14,.55,16),darkMat)
 mast.position.set(0,1.25,0);heli.add(mast)
 const rotor=new T.Group();rotor.position.set(0,1.52,0);heli.add(rotor)
 for(let i=0;i<2;i++){
  const blade=new T.Mesh(new RoundedBoxGeometry(10.6,.04,.28,2,.015),darkMat)
  blade.rotation.y=i*Math.PI/2;rotor.add(blade)
 }
 const blurDisc=new T.Mesh(new T.CircleGeometry(5.3,36),new T.MeshBasicMaterial({color:0x9ab0d0,transparent:true,opacity:.14,side:T.DoubleSide,depthWrite:false}))
 blurDisc.rotation.x=-Math.PI/2;rotor.add(blurDisc)

 // Belly strobe & volumetric ground searchlight cone
 const strobeMat=new T.MeshBasicMaterial({color:0xff2233})
 const strobe=new T.Mesh(new T.SphereGeometry(.2,16,12),strobeMat)
 strobe.position.set(0,-1.05,.5);heli.add(strobe)
 const beamGroup=new T.Group();beamGroup.position.set(0,-.95,-1.35);heli.add(beamGroup)
 const cone=new T.Mesh(new T.ConeGeometry(4.8,16,28,1,true),new T.MeshBasicMaterial({color:0xd8f0ff,transparent:true,opacity:.14,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false}))
 cone.position.y=-8;beamGroup.add(cone)

 function update(time,x,y,z,yaw,targetX,targetZ){
  heli.position.set(x,y,z)
  heli.rotation.set(.09,yaw,Math.sin(time*1.7)*.06,'YXZ')
  rotor.rotation.y=time*38
  tailRotor.rotation.x=time*46
  strobeMat.color.setHex(Math.sin(time*16)>0?0xff1e32:0x2288ff)
  beamGroup.lookAt(targetX,0,targetZ)
  beamGroup.rotateX(Math.PI/2)
 }
 return {root:heli,update}
}
