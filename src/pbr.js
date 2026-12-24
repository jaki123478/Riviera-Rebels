// Fallback PBR procedurale: se una texture di src/textures manca o non si carica
// (per esempio un asset Higgsfield non ancora generato), il gioco disegna una versione
// procedurale dello stesso tipo invece di restare senza materiale.
import * as T from 'three'
import {conSporco} from './sporco.js'

const cache={}
function rng(seed){let s=seed>>>0;return()=>((s=Math.imul(s^s>>>15,1|s)+0x6d2b79f5|0)>>>0)/4294967296}

// kind: 'color' | 'normal' | 'roughness'
export function fallbackTexture(kind='color',size=512){
 if(cache[kind])return cache[kind]
 const c=document.createElement('canvas');c.width=c.height=size
 const g=c.getContext('2d'),d=g.createImageData(size,size),r=rng(77)
 // granulosità dell'asfalto: rumore a più scale, uguale per i tre canali così combaciano
 const h=new Float32Array(size*size)
 for(let i=0;i<h.length;i++)h[i]=r()
 for(let pass=0;pass<2;pass++)for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=y*size+x,l=y*size+(x+size-1)%size,u=((y+size-1)%size)*size+x;h[i]=(h[i]*2+h[l]+h[u])/4
 }
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=y*size+x,v=h[i],o=i*4
  if(kind==='normal'){
   const dx=h[y*size+(x+1)%size]-v,dy=h[((y+1)%size)*size+x]-v
   d.data.set([128+dx*900,128+dy*900,255,255],o)
  }else if(kind==='roughness'){const k=170+v*80;d.data.set([k,k,k,255],o)}
  else{const k=58+v*52;d.data.set([k,k*.98,k*.96,255],o)}
 }
 g.putImageData(d,0,0)
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping
 if(kind==='color')t.colorSpace=T.SRGBColorSpace
 return cache[kind]=t
}

// Mappe lineari condivise. Differenze centrali periodiche per non vedere i bordi dei tasselli.
const details=new Map()
function detail(key){
 if(details.has(key))return details.get(key)
 const N=key==='tyre'||key==='disc'?256:128,c=document.createElement('canvas')
 c.width=c.height=N
 const g=c.getContext('2d'),d=g.createImageData(N,N),h=new Float32Array(N*N),rand=rng(391)
 const wave=x=>Math.sin(2*Math.PI*x),line=(x,w)=>Math.max(0,1-Math.abs(x)/w)
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const i=y*N+x,u=(x+.5)/N-.5,v=(y+.5)/N,a=Math.abs(u),r=rand()-.5
  let z=r
  if(key==='tyre'){
   // Canali longitudinali, intagli obliqui e due nervature sul fianco
   const cut=v*7+a*3.6+(u<0?.35:0),rib=line(a-.365,.009)+line(a-.45,.007)
   z=r*.13+(a<.32?-2.4*(line(a-.065,.014)+line(a-.188,.015))-1.8*line(cut-Math.round(cut),.105)*Math.min(1,a*18):rib+.13*wave(v*38)*line(a-.404,.029))
  }else if(key==='disc'){
   const radius=Math.hypot(u,v-.5)
   z=.45*wave(radius*69)+.18*wave(radius*94)+r*.12
  }else if(key==='brush')z=.5*wave(31*v)+.25*wave(47*v)+r*.18
  else if(key==='cloth')z=.52*wave(u*26)*wave(v*32)+.2*wave(16*(v+u))+r*.2
  else if(key==='leather')z=r*.48+.26*wave(9*u+wave(5*v))+.15*wave(15*v+wave(7*u))
  else if(key==='lens')z=.42*wave(u*22)+.16*wave(v*12)
  else if(key==='dust')z=.45+r*.65+.1*wave(3*u+wave(v))+.09*wave(5*v+wave(6*u))
  else if(key==='flake')z=r*(rand()<.16?2.3:.36)
  h[i]=z
 }
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const i=y*N+x,j=i*4
  if(key==='dust'){d.data[j]=d.data[j+1]=d.data[j+2]=h[i]*255}
  else{
   const dx=h[y*N+(x+N-1)%N]-h[y*N+(x+1)%N],dy=h[((y+N-1)%N)*N+x]-h[((y+1)%N)*N+x],s=127/Math.sqrt(1+dx*dx+dy*dy)
   d.data[j]=127.5+s*dx;d.data[j+1]=127.5+s*dy;d.data[j+2]=127.5+s
  }
  d.data[j+3]=255
 }
 g.putImageData(d,0,0)
 const t=new T.CanvasTexture(c);t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=2
 details.set(key,t);return t
}

// Finitura della base e dello strato trasparente. Il garage passa il solo colore.
const solid=[0,.34,.92,.11,.016],metallic=[.46,.3,1,.095,.15],matte=[.05,.68,.18,.52,.045]
function enamel(m,f){
 const [metal,rough,coat,blur,grain]=f
 m.metalness=metal;m.roughness=rough;m.clearcoat=coat;m.clearcoatRoughness=blur
 if(m.normalMap&&m.normalMap===details.get('flake'))m.normalScale.setScalar(grain)
}
function physical(src){
 if(src.isMeshPhysicalMaterial)return src.clone()
 const m=T.MeshStandardMaterial.prototype.copy.call(new T.MeshPhysicalMaterial(),src)
 m.defines.PHYSICAL='';return m
}
const paints=new WeakMap()
export function vehiclePaint(src,color){
 const hex=new T.Color(color).getHex()
 let row=paints.get(src);if(!row)paints.set(src,row=new Map())
 if(row.has(hex))return row.get(hex)
 const m=physical(src)
 // Three non copia gli agganci dello shader con Material.clone().
 conSporco(m,src.onBeforeCompile,()=>src.customProgramCacheKey())
 m.color.set(color)
 enamel(m,[0x8861ef,0x4d545c,0x15171c].includes(hex)?matte:[0xfff5da,0xfe3f32,0xff7a18,0xe9ebee,0x8f1a1f,0xf2c230].includes(hex)?solid:metallic)
 row.set(hex,m);return m
}

// Proiezione in metri nella posa di riposo. Anche i pezzi senza UV seguono lo sportello.
// La ruota usa invece la propria sezione normalizzata e l'angolo attorno all'asse X.
function projection(m,frame,mode,scale,road){
 const dust=road?detail('dust'):null
 m.customProgramCacheKey=()=> 'veicolo:'+mode+(road?':polvere':'')
 m.onBeforeCompile=s=>{
  s.uniforms.rrFrame={value:frame};s.uniforms.rrTile={value:scale}
  const wheel=mode==='tyre'||mode==='side',coord=mode==='disc'?'rrPart.yz*.5+.5':'(rrPart.xy+rrPart.z*vec2(.79,.63))*rrTile'
  const extra=road?'varying vec3 rrPanel;':wheel?'varying vec3 rrAxle;':''
  s.vertexShader='uniform mat4 rrFrame;uniform float rrTile;'+extra+'\n'+s.vertexShader.replace('#include <uv_vertex>',
   '#include <uv_vertex>\nvec3 rrPart=(rrFrame*vec4(position,1.)).xyz;'+
   (road?'rrPanel=rrPart;':'')+(wheel?'rrAxle=rrPart;':mode==='mapped'?'':'vNormalMapUv='+coord+';'))
  s.fragmentShader=extra+'\n'+s.fragmentShader
  if(wheel){
   const u=mode==='side'?'sign(rrAxle.x)*(.33+.69*rrInset)':'.285*rrAxle.x+.68*rrInset*clamp(4.*rrAxle.x,-1.,1.)'
   s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`
    float rrInset=max(0.,1.-length(rrAxle.yz));
    vec2 rrRubber=vec2(.5+clamp(${u},-.49,.49),atan(rrAxle.y,rrAxle.z)*8.*RECIPROCAL_PI2);
    #define vNormalMapUv rrRubber
    #include <normal_fragment_begin>
   `).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n#undef vNormalMapUv')
  }
  if(road){
   s.uniforms.rrDust={value:dust}
   s.fragmentShader='uniform sampler2D rrDust;\n'+s.fragmentShader.replace('#include <metalnessmap_fragment>',`
    #include <metalnessmap_fragment>
    float rrGrain=texture2D(rrDust,vec2(rrPanel.z+.83*rrPanel.x,rrPanel.y*1.6)*1.45).r;
    float rrDirt=(1.-smoothstep(.10,.59,rrPanel.y))*(.022+.16*rrGrain);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.155,.119,.084),rrDirt);
    roughnessFactor=mix(max(roughnessFactor,roughness*.7),.83,rrDirt);
    metalnessFactor=mix(metalnessFactor,metalness,.55)*(1.-rrDirt);
   `).replace('#include <lights_physical_fragment>',`
    #include <lights_physical_fragment>
    #ifdef USE_CLEARCOAT
     material.clearcoatRoughness=mix(material.clearcoatRoughness,.72,rrDirt);
     material.clearcoat*=1.-rrDirt;
    #endif
   `)
  }
 }
}

function windowGlass(m,k,n){
 const ride=/^(mt09|m1000|nc|motoscafo)$/.test(k)||n.startsWith('ruolo_')
 const alpha=k==='458'?.36:k==='gt3rs'?.45:k==='eli'?.6:ride?(n==='glass_scuro'?.8:.38):null
 if(m.isMeshPhysicalMaterial){m.transmission=0;m.clearcoat=0;m.ior=1.52}
 m.metalness=0;m.roughness=m.roughnessMap?.15:.085
 if(!m.map)m.color.set(0x1a2833)
 else m.color.multiply(new T.Color(0x9eb3c2))
 if(alpha!==null||m.transparent){
  m.transparent=true;m.depthWrite=false
  m.opacity=alpha??(m.map?m.opacity:T.MathUtils.clamp(m.opacity,.26,.88))
  // La lastra riflette di più agli angoli radenti, senza passaggio di rifrazione.
  m.customProgramCacheKey=()=> 'veicolo:vetro'
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   float rrEdge=1.-saturate(abs(dot(normal,normalize(vViewPosition))));
   diffuseColor.a=mix(diffuseColor.a,1.,saturate(1.65*diffuseColor.a)*pow4(rrEdge));
   #include <opaque_fragment>
  `)}
 }
}

// Nei GLB convertiti i nomi numerici sono locali al singolo modello.
const parts={
 miata:{'014':'tyre','015':'rim','010':'glass','004':'glass','008':'lens'},
 p930:{'010':'lens','005':'rim','008':'tyre','014':'glass','006':'lens','011':'lens','012':'lens','013':'lens'},
 r34:{material:'lens','010':'tyre','012':'rim','006':'glass','009':'lens'},
 rx7:{'003':'glass','011':'tyre','014':'rim','002':'lens','008':'lens','016':'lens'},
 nsx:{'011':'tyre','023':'rim','004':'glass','007':'lens','009':'lens','014':'lens'},
 sc300:{'004':'glass','008':'glass','005':'glass','013':'tyre','012':'rim','011':'rim','006':'lens','007':'lens'},
 s14:{'021':'tyre','022':'rim','006':'glass','007':'lens','010':'lens','011':'lens'},
 testarossa:{'027':'tyre','026':'rim','018':'glass','007':'lens','008':'lens'},
 m3gtr:{'006':'tyre','008':'rim','016':'paint'},
 m3e30:{'003':'glass','016':'rubber','017':'rim','009':'lens','013':'lens','004':'lens'},
 classeg:{'004':'glass','007':'rubber','006':'rim','013':'lens','005':'lens'},
 cinquecento:{acmat_17:'glass',acmat_13:'rubber',acmat_14:'rubber',acmat_15:'rim',acmat_10:'lens'},
 dodge:{'01___default':'paint',material__288:'glass',material__304:'lens',material__301:'rubber'},
 motoscafo:{'02___default':'gel','04___default':'gel'},acqua:{stingraypbs1sg:'gel'},
 pol_giulietta:{vernice:'paint',cerchio:'rim',cromo:'chrome',nero:'plastic',disco:'disc',fanale:'lens',faro:'lens'},
 pol_carabinieri:{vernice:'paint',cerchio:'rim',cromo:'chrome',nero:'plastic',disco:'disc',fanale:'lens',faro:'lens'},
 eli:{blu:'gel',bianco:'gel'},nc:{main:'paint',main2:'paint'},
 laferrari:{'carpaint.001':'gloss',black:'plastic','chrome.001':'gloss',carbonfiber:'gloss',badgewheel:'metal',metalglossy:'metal',glass:'lens',grill:'plastic',clearglass:'glass','clearglass.001':'glass',blackglossy:'gloss',silverglossy:'metal',led_taillight:'lens',redglasstaillight:'lens','orangeglass.001':'lens','tire_thread.005':'tyre','tire_sidewall.005':'tyre',rims:'rim','standard_3.001':'disc',blackwheel:'plastic',mirrorglossy:'mirror','red.001':'paintedRim'},
 huayra:{window:'glass',back:'metal',main_body1:'paint',backlight:'lens',rearviewmirror:'gloss',pagani:'metal',huayra:'metal'},
 jesko:{tyre:'tyre',chromeblurred:'rim',rimschrome:'metal',glasspaint:'glass',blackmetal:'gloss',car_carbonfieber:'gloss',frameblack:'gloss',lightglassfront:'lens',lightsfrontled:'lens',lightsbackled:'lens',breaksredpaint:'paintedRim',blackplastic:'plastic'},
 f812:{carbon:'gloss',glass:'glass',taillight:'lens',headlight:'lens',rubber:'plastic','aluminium_-_brushed':'rim',metal:'metal'},
 pista:{redglass:'lens',clearglass:'glass',orangeglass:'lens',black:'plastic',carpaint_2:'gloss',carpaint_3:'gloss',ferrari_488pista_2019_modified__csblights:'lens',carbonfiber:'gloss',headlight:'lens',taillight:'lens',glass:'glass',rims1:'rim','material.003':'disc',grill:'plastic'},
 chiron:{'2017bugattichiron4mtl':'paint','2017bugattichiron8mtl':'paint','2017bugattichiron1mtl':'gloss','2017bugattichiron7mtl':'rim','2017bugattichiron84mtl':'tyre','2017bugattichiron83mtl':'disc','2017bugattichiron25mtl':'lens','2017bugattichiron53mtl':'lens','2017bugattichiron60mtl':'lens','2017bugattichiron81mtl':'paintedRim'},
 p1:{lightglass:'lens',carbon:'gloss',carbon3_black3:'plastic',siny:'metal',metal:'metal',glass:'glass',bklights:'lens',lights:'lens',lolo:'lens',light_reflect:'lens',material_38:'rim',disk:'disc',wheel:'tyre',inner_mirror:'plastic',mirror:'mirror',a_001dd8e00:'paintedRim',doohole:'plastic'}
}
// colori da correggere: pezzi rimasti bianchi o trasparenti perché la loro texture non c'è nel modello
const TINTE={laferrari:{grill:0x09090a,glass:0x24272b,silverglossy:0x70757a,badgewheel:0xd8b21e,black:0x0d0e10},jesko:{chromeblurred:0x1b1c1f,glasspaint:0x101820},pista:{'material.003':0x3a3c40,rims1:0x26282b},p1:{lightglass:0x2a2e33,a_001dd8e0:0x1a1b1d,a_001dd8e00:0xc9a400}}
function surface(o,k,paint,wheel){
 // moto della concessionaria: il convertitore scrive il ruolo nel nome del materiale
 if(o.material.name.startsWith('ruolo_')){const r=o.material.name.split('_')[1].replace(/\.\d+$/,'');return r==='lens'?'lens':/^(paint|metal|chrome|plastic|gloss|tyre|rim|disc|glass|mirror|leather)$/.test(r)?r:undefined}
 const name=o.material.name,n=name.toLowerCase(),node=o.name.toLowerCase()
 if(k==='458'){
  if(/^tire/.test(node))return 'tyre'
  if(/^brake_?\d*$/.test(node))return 'disc'
  if(/^(rim_|trim$|trim_door|wheel_?\d*$)/.test(node))return 'rim'
  if(n==='tires')return 'rubber'
 }
 if(wheel){
  if(n==='gomma'||/^auto_[23]$/.test(n)&&k==='gtr')return 'tyre'
  if(k==='mt09'&&n==='acciaio')return 'disc'
  if(n==='cerchi_blu'||n==='rim_alloy_black'||k==='gt500'&&/^(lambert1|glossblack)$/.test(n))return 'paintedRim'
  if(k==='aventador'&&n==='material'||k==='gt3rs'&&n==='black_shiny')return 'rim'
 }
 const part=parts[k]?.[n.replace(/^material\./,'')]
 if(part)return part
 if(name===paint||/^(body_paint_primary|body_paint_accent|car_body|body1|main_frame|fordmustang_mtl|paint_sec|vernice_blu|mta_pintura_metalica|carena_dx|carena_sx|carena_muso)$/.test(n))return 'paint'
 if(k==='agera'&&/^mat_(hood|roof|door|frontbumper|backbumper|backhalf|backmiddle|rearwings|spoiler)$/.test(n))return 'paint'
 if(k==='vespa'&&!wheel&&n.endsWith('lambert2sg'))return 'paint'
 if(/^(mirror(_glass|_left|_right)?|specchio)$/.test(n))return 'mirror'
 if(/headlight|taillight|brakelight|rearlight|brake_light|tail_light|projector_glass|glass_(faro|red|yellow|lens)|lights_glass|^r_lights$|lightbump|red_glasses|light_rear|rain_light_lens|front_lamps|^r_glass|^lente|^(lamps|lights|light|ligths|phare|head|tail|tlgl|hlgl|faro|freccia|stop|mta_luces|tail_lig|head_lig|headligh)$/.test(n)&&!/housing|reflector|ring/.test(n))return 'lens'
 if(/^(glass|glass1|glass_gray|glass_engine|glass_scuro|glass_fume|glass_window_tint|tinted_glass|gl_basic_glass|d_glass|dark_glass(es)?|gt_windows|windows?|windshield|vitre|vetro|transluc|fordmustangwindow_mtl)$/.test(n))return 'glass'
 if(/tire|tyre|mta_llanta/.test(n))return 'tyre'
 if(/^(rubber|rubber_t|wheel_rubber|gomma|bfgoodri)$/.test(n))return 'rubber'
 if(/brake_(disc|disk|rotor)|rotor_face|^(disk|disco|brakes2|frenos|mta_freno)$/.test(n))return 'disc'
 if(/^(rim|rims|rim_2|rim_outter|gt_rim|mat_frontrim|mat_backrim|barrel|face1)$/.test(n))return 'rim'
 if(/chrome|^mta_metales$/.test(n))return 'chrome'
 if(/^(metal|metal_gray|metal_dark|silver|silver_d|alluminio|argento|acciaio|scarico|exhaust|titanio|exhaust_titanium|grille_mesh_steel)$/.test(n))return 'metal'
 if(/leather|^sella$|^mta_asiento$|^steer_grip/.test(n))return 'leather'
 if(/fabric|carpet|seat_belt|^seat$|^moket$/.test(n))return 'cloth'
 if(/plastic|^interior_(dark|light|black)$|^interior$|^trim$|^trim_black_satin$|^door_inner$|^nero_opaco$|^black_matt$/.test(n))return 'plastic'
 if(/^(carbon_fiber|carbonio|carbon_fibre|nero_lucido|glosstrim|glossblack|black_shiny)$/.test(n))return 'gloss'
}

// Metallo, rugosità, rilievo, intensità e ripetizioni per metro.
// Non sostituire le normali, le decalcomanie o le maschere PBR già disegnate nel modello.
const spec={
 tyre:[0,.8,'tyre',.66,1],rubber:[0,.8,'leather',.14,4],
 rim:[.88,.27,'brush',.07,5],paintedRim:[.26,.3,'brush',.045,5],disc:[.85,.38,'disc',.16,1],
 chrome:[.99,.105],mirror:[1,.055],metal:[.86,.34,'brush',.085,4],
 plastic:[0,.56,'leather',.055,4],gloss:[.06,.22],leather:[0,.62,'leather',.24,5],
 cloth:[0,.91,'cloth',.34,6],lens:[0,.115,'lens',.045,4]
}
function dress(o,k,role,wheel){
 const fix=TINTE[k]?.[o.material.name.toLowerCase()];if(fix!=null&&!o.material.userData.tinto){o.material.color.set(fix);o.material.userData.tinto=1;if(k==='jesko'||k==='p1'){if(o.material.opacity<.1){o.material.opacity=.62;o.material.transparent=true;o.material.alphaTest=0}}}
 const src=o.material,paint=role==='paint'||role==='gel',m=paint?physical(src):src.clone(),n=m.name.toLowerCase()
 if(role==='glass'){windowGlass(m,k,n);return m}
 const frame=o.matrixWorld.clone()
 if(paint){
  const mapped=!!m.normalMap
  m.transmission=0
  if(!mapped)m.normalMap=detail('flake')
  enamel(m,role==='gel'||k==='m1000'||k.startsWith('pol_')?solid:n==='body_paint_accent'?matte:metallic)
  if(!mapped||role==='paint')projection(m,frame,mapped?'mapped':'grain',3.6,role==='paint'&&!wheel)
  return m
 }
 let [metal,rough,key,strength,scale]=spec[role]
 m.metalness=metal;m.roughness=m.roughnessMap?Math.min(1,rough*1.35):rough
 if(m.isMeshPhysicalMaterial){
  m.clearcoat=role==='paintedRim'?.85:role==='gloss'?.65:0
  m.clearcoatRoughness=.14
  if(role==='lens')m.transmission=0
 }
 if(role==='lens'&&m.transparent)m.depthWrite=false
 if(!m.map){
  if(role==='tyre'||role==='rubber')m.color.set(0x232426)
  if(role==='mirror')m.color.set(0xdce5eb)
  if(k==='458'&&role==='rim')m.color.set(0xd0d2d5)
  if(k==='458'&&n==='carbon_fiber')m.color.set(0x282b30)
  if(k==='458'&&n==='carpet')m.color.set(0x303036)
 }
 if(!key||m.normalMap||m.bumpMap||n==='lc_headlight_lens')return m
 if(!wheel&&(key==='tyre'&&k!=='bmw'||key==='disc')){
  key=role==='tyre'?'leather':'brush';strength=.13;scale=4
 }
 let mode='grain'
 if(key==='tyre'||key==='disc'){
  // Asse locale Y sulla BMW del traffico, X sulle ruote animate.
  const g=o.geometry,b=g.boundingBox||new T.Box3().setFromBufferAttribute(g.attributes.position)
  const c=b.getCenter(new T.Vector3()),d=b.getSize(new T.Vector3())
  frame.makeScale(2/Math.max(.001,d.x),2/Math.max(.001,d.y),2/Math.max(.001,d.z)).multiply(new T.Matrix4().makeTranslation(-c.x,-c.y,-c.z))
  if(k==='bmw')frame.premultiply(new T.Matrix4().makeRotationZ(Math.PI/2))
  mode=n==='tire_sidewall'?'side':key
 }
 m.normalMap=detail(key);m.normalScale.setScalar(strength)
 projection(m,frame,mode,scale,false)
 return m
}

// Alcuni modelli dichiarano trasparente tutta la carrozzeria o le ruote: si vedevano attraverso.
// Solo vetri e fanali restano trasparenti; griglie e scritte diventano ritagli netti.
function solidify(m,role,wheel){
 if(!m.transparent||m.userData.solido||role==='glass'||role==='lens')return
 const n=m.name.toLowerCase();if(!role&&!wheel&&/glass|glas|vetro|window|light|lamp|acqua|led/.test(n))return
 m.transparent=false;m.depthWrite=true;m.opacity=1;m.userData.solido=true
 if(/grid|grill|mask|alpha|logo|decal|badge|button|text/.test(n))m.alphaTest=.45
}

// Una passata sul prototipo prima dei cloni. I materiali con più usi restano distinti.
export function vehicleFinish(root,k,paint){
 const seen=new Map()
 root.updateMatrixWorld(true)
 root.traverse(o=>{
  if(!o.isMesh||!o.material?.isMeshStandardMaterial||o.name==='livrea')return
  const wheel=/^wheel_/i.test(o.parent?.name)||/^wheel_/i.test(o.name)
  const role=surface(o,k,paint,wheel)
  if(!role){solidify(o.material,'',wheel);return}
  const local=role==='paint'||role==='gel'||(spec[role]?.[2]&&!o.material.normalMap)
  const id=o.material.id+':'+role+':'+(!local?'':wheel?o.geometry.id:o.matrixWorld.elements.join(','))
  if(!seen.has(id)){const m=dress(o,k,role,wheel);m.userData.role=role;solidify(m,role);seen.set(id,m)}
  o.material=seen.get(id)
 })
}
