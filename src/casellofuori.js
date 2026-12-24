import * as T from 'three'
import {casello,sbarra} from './casellomodello.js'
import {posizioneCasello} from './hills.js'

export function caselloFuori(group){
 const p=posizioneCasello(),base=new T.Group()
 base.position.set(p.x,p.y+p.quota+.006,p.z)
 base.rotation.set(p.inclinazione,-p.a,0,'YXZ')
 group.add(base)
 const colori={
  bianco:0xe9ece8,cemento:0x999b98,acciaio:0x68747a,
  verde:0x08754e,giallo:0xffbc18,nero:0x202528,
  vetro:0x365966,luci:0xfff6d8,rossa:0xd92d25
 }
 const materiali={}
 for(const [nome,color] of Object.entries(colori)){
  materiali[nome]=new T.MeshStandardMaterial({
   color,roughness:nome==='vetro'?.2:.72,
   metalness:nome==='acciaio'?.45:.03,
   emissive:nome==='luci'?0xffedb5:0,
   emissiveIntensity:nome==='luci'?.85:0
  })
 }
 materiali.bianca=materiali.bianco
 function monta(parent,parti,ombra){
  for(const [nome,geo] of Object.entries(parti)){
   const mesh=new T.Mesh(geo,materiali[nome])
   mesh.castShadow=nome===ombra
   mesh.receiveShadow=true
   parent.add(mesh)
  }
 }
 const {sbarre,cartelli,...struttura}=casello(true)
 monta(base,struttura,'bianco')
 // pannelli luminosi: freccia verde e pagamenti sulla corsia di chi arriva, croce rossa su quella opposta
 const pannello=aperta=>{
  const c=document.createElement('canvas');c.width=1024;c.height=164;const g=c.getContext('2d');g.fillStyle='#07090a';g.fillRect(0,0,1024,164)
  if(aperta){g.fillStyle='#3dff7a';g.beginPath();g.moveTo(90,144);g.lineTo(30,80);g.lineTo(70,80);g.lineTo(70,20);g.lineTo(110,20);g.lineTo(110,80);g.lineTo(150,80);g.fill();g.fillStyle='#ffc53a';g.font='700 104px Arial,sans-serif';g.textBaseline='middle';g.textAlign='center';g.fillText('CARTE · CONTANTI',590,88,820)}
  else{g.strokeStyle='#ff3b30';g.lineWidth=26;g.lineCap='round';g.beginPath();g.moveTo(456,26);g.lineTo(568,138);g.moveTo(568,26);g.lineTo(456,138);g.stroke()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return new T.MeshStandardMaterial({color:0x111111,roughness:.6,emissive:0xffffff,emissiveMap:t,emissiveIntensity:1.1})
 }
 const segni=[pannello(false),pannello(true)]
 for(const q of cartelli){const m=new T.Mesh(new T.PlaneGeometry(q.w,q.h),segni[+(q.x*q.verso>0)]);m.position.set(q.x,q.y,q.z+q.verso*.02);if(q.verso<0)m.rotation.y=Math.PI;base.add(m)}
 const parti=sbarra(),aste=[]
 for(const q of sbarre){
  const perno=new T.Group()
  perno.position.set(q.x,q.y,q.z)
  perno.rotation.y=q.verso<0?Math.PI:0
  const asta=new T.Group()
  monta(asta,parti,null)
  perno.add(asta)
  base.add(perno)
  aste.push(asta)
 }
 const vicino=v=>v&&!v.gone&&(v.x-p.x)**2+(v.z-p.z)**2<196
 let apertura=0
 return function aggiorna(sim,driver,dt){
  const apri=vicino(sim?.parked||sim)||driver?.traffic?.some(vicino)||
   sim?.cops?.some(v=>v.active&&vicino(v))
  const passo=Math.min(.1,Math.max(0,dt??.016))
  apertura=apri?Math.min(1,apertura+passo*3.5):Math.max(0,apertura-passo*1.35)
  const angolo=apertura*apertura*(3-2*apertura)*1.51
  for(const asta of aste)asta.rotation.z=angolo
 }
}
