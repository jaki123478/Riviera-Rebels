import * as T from 'three'
import {rb,bx,cy,pl,tex,std} from './cantiere.js'

const PI=Math.PI,TAU=2*PI,{sin,cos}=Math
const giro=(n,f,off=0)=>{for(let i=0;i<n;i++)f(TAU*i/n+off,i)}
const punto=(r,y,a)=>[r*sin(a),y,r*cos(a)]
const posti=(n,r,y,off=0,inverso=false)=>Array.from({length:n},(_,i)=>{
 const a=TAU*i/n+off
 return [...punto(r,y,a),a+(inverso?PI:0)]
})
function seme(s){
 return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
}
function ripeti(t,u=1,v=1){
 t.wrapS=t.wrapT=T.RepeatWrapping
 t.repeat.set(u,v)
 return t
}
function rilievo(t){
 t.colorSpace=T.NoColorSpace
 return t
}

// Profili dal basso verso l'alto, asse verticale Y.
function tornio(p,n=32){
 return new T.LatheGeometry(p.map(([r,y])=>new T.Vector2(r,y)),n)
}
function disco(r,n=64){
 return new T.CircleGeometry(r,n).rotateX(-PI/2)
}
function fascia(r0,r1,n=64){
 return new T.RingGeometry(r0,r1,n).rotateX(-PI/2)
}
function anello(P,m,r,y,h,s,n=48){
 P(m,tornio([[r-s,0],[r,0],[r,h],[r-s,h]],n),0,y,0)
}
function grana(c,w,h,rnd,n){
 for(let i=0;i<n;i++){
  const v=rnd()>.5?255:12
  c.fillStyle=`rgba(${v},${v},${v},${.02+rnd()*.12})`
  c.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd()*2)
 }
}
function pietra(){
 return ripeti(tex(512,512,c=>{
  const rnd=seme(41)
  c.fillStyle='#e3d4bd';c.fillRect(0,0,512,512)
  for(let i=0;i<38;i++){
   let y=rnd()*640-64
   c.beginPath();c.moveTo(0,y)
   for(let x=0;x<=520;x+=8){
    y+=(rnd()-.52)*10
    c.lineTo(x,y+18*sin(x*.016+i))
   }
   c.strokeStyle=`rgba(110,91,74,${.025+rnd()*.075})`
   c.lineWidth=.4+rnd()*2;c.stroke()
  }
  grana(c,512,512,rnd,30000)
 }),2,2)
}
function patina(){
 return ripeti(tex(256,256,c=>{
  const rnd=seme(89)
  c.fillStyle='#384c43';c.fillRect(0,0,256,256)
  for(let i=0;i<1800;i++){
   c.fillStyle=['#86ab8920','#14352d30','#ad864e1c','#0c221e26'][i%4]
   c.beginPath()
   c.ellipse(rnd()*256,rnd()*256,1+rnd()*8,1+rnd()*14,rnd()*PI,0,TAU)
   c.fill()
  }
  grana(c,256,256,rnd,9500)
 }),3,2)
}
function increspature(){
 return rilievo(ripeti(tex(512,512,c=>{
  const rnd=seme(117)
  c.fillStyle='#808080';c.fillRect(0,0,512,512)
  for(let i=0;i<2300;i++){
   const x=rnd()*512,y=rnd()*512,r=3+rnd()*22
   c.strokeStyle=i%2?'#ffffff45':'#11111145'
   c.lineWidth=.5+rnd()*1.3
   c.beginPath();c.ellipse(x,y,r,r*.44,rnd()*.5,0,PI*1.35);c.stroke()
  }
 }),5,5))
}

// Pannello a doppia cornice con rosetta scolpita.
function formella(){
 return rilievo(tex(256,128,c=>{
  c.fillStyle='#888';c.fillRect(0,0,256,128)
  const cornice=(x,y,w,h,a,b)=>{
   c.fillStyle=a;c.fillRect(x,y,w,h)
   c.fillStyle=b;c.fillRect(x+4,y+4,w-8,h-8)
  }
  cornice(2,2,252,124,'#444','#aaa')
  cornice(9,9,238,110,'#ddd','#777')
  cornice(16,16,224,96,'#555','#999')
  c.translate(128,64)
  for(let i=0;i<8;i++){
   c.rotate(PI/4)
   c.fillStyle='#bbb';c.beginPath()
   c.ellipse(0,19,7,17,0,0,TAU);c.fill()
   c.strokeStyle='#666';c.lineWidth=2;c.stroke()
  }
  c.fillStyle='#eee';c.beginPath();c.arc(0,0,10,0,TAU);c.fill()
 }))
}
function foglie(){
 return ripeti(tex(256,256,c=>{
  const rnd=seme(213)
  c.fillStyle='#17331b';c.fillRect(0,0,256,256)
  const colori=['#304c20','#486327','#56752e','#233f1b','#647c33','#344f21']
  for(let i=0;i<5800;i++){
   c.fillStyle=colori[Math.floor(rnd()*colori.length)]
   c.beginPath()
   c.ellipse(rnd()*256,rnd()*256,1+rnd()*3,1+rnd()*1.7,rnd()*PI,0,TAU)
   c.fill()
  }
 }))
}
function mosaico(){
 return tex(1024,1024,c=>{
  const rnd=seme(761)
  c.translate(512,512)
  c.fillStyle='#b9a58b';c.fillRect(-512,-512,1024,1024)
  const colori=['#d6c6ab','#b09a80','#6d6960','#a77a61','#ddd1b9','#4f5c55']
  for(let j=0;j<52;j++){
   const r=j*10,n=Math.max(8,Math.round(TAU*(r+5)/12))
   for(let i=0;i<n;i++){
    const a=TAU*i/n,b=TAU*(i+1)/n
    const k=j===50||j===39||j===43?5:j===49||j===40?3:
     j>43&&j<49?(sin(16*a+(j-44)*.85)>0?0:2):
     (i+j)%3===0?1:4
    c.fillStyle=colori[k]
    c.beginPath();c.arc(0,0,r+9.4,a,b)
    c.arc(0,0,r+.5,b,a,true);c.closePath();c.fill()
    c.strokeStyle='#796e5c';c.lineWidth=.6;c.stroke()
   }
  }
  giro(16,a=>{
   c.save();c.rotate(a);c.translate(0,461)
   c.fillStyle='#cbb68f';c.strokeStyle='#544d40';c.lineWidth=2
   c.beginPath();c.arc(0,0,23,0,TAU);c.fill();c.stroke()
   for(let i=0;i<8;i++){
    c.rotate(PI/4);c.fillStyle=i%2?'#a16d53':'#56635a'
    c.beginPath();c.ellipse(0,10,3.8,9,0,0,TAU);c.fill()
   }
   c.restore()
  })
  c.translate(-512,-512);grana(c,1024,1024,rnd,55000)
 })
}
function righe(){
 return ripeti(tex(256,512,c=>{
  const rnd=seme(125)
  c.clearRect(0,0,256,512)
  for(let i=0;i<220;i++){
   const x=rnd()*256,y=rnd()*500-160,l=70+rnd()*390
   const g=c.createLinearGradient(0,y,0,y+l)
   g.addColorStop(0,'rgba(255,255,255,0)')
   g.addColorStop(.4,`rgba(230,250,255,${.15+rnd()*.6})`)
   g.addColorStop(1,'rgba(255,255,255,0)')
   c.fillStyle=g;c.fillRect(x,y,.4+rnd()*2,l)
  }
  for(let i=0;i<1300;i++){
   c.fillStyle='#ffffff60';c.fillRect(rnd()*256,rnd()*512,1,1+rnd()*4)
  }
 }),12,1)
}

export const LUCI=['luceVasca']

export function materiali(){
 const mar=pietra(),br=patina(),onda=increspature(),verde=foglie()
 return {
  marmo:std(0xffffff,.53,.04,{map:mar}),
  marmoScuro:std(0xb3a38c,.63,.03,{map:mar}),
  pannello:std(0xe0cfb5,.57,.03,{bumpMap:formella(),bumpScale:.036}),
  bronzo:std(0xffffff,.39,.69,{map:br}),
  oro:std(0xc69b50,.28,.84),
  ombra:std(0x30291d,.65,.25),
  acqua:std(0x68b6c8,.05,.12,{
   transparent:true,opacity:.67,depthWrite:false,
   bumpMap:onda,bumpScale:.055,side:T.DoubleSide
  }),
  getto:new T.MeshBasicMaterial({
   color:0xf0fbff,transparent:true,opacity:.64,
   blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide
  }),
  velo:std(0xd8f6ff,.12,.02,{
   map:righe(),transparent:true,opacity:.63,depthWrite:false,
   side:T.DoubleSide
  }),
  fondo:std(0x427b75,.58,.08,{map:mar}),
  mosaico:std(0xffffff,.66,.03,{map:mosaico()}),
  roccia:std(0x81796a,.87,.02,{map:mar,flatShading:true}),
  rocciaScura:std(0x595d50,.83,.03,{map:mar,flatShading:true}),
  siepe:std(0xffffff,.93,0,{map:verde}),
  terra:std(0x443425,1,0),
  stelo:std(0x416027,.9,0,{side:T.DoubleSide}),
  petali:[0xb93440,0xffe6c6,0xdf8aa2,0xf2bd47].map(
   v=>std(v,.72,0,{side:T.DoubleSide})
  ),
  cuore:std(0xe6a638,.72,0,{side:T.DoubleSide}),
  luceVasca:std(0xffedbc,.25,.1,{emissive:0xffd88d,emissiveIntensity:2.4})
 }
}

export const POSTI={
 statue:posti(4,1.18,.88,PI/4),
 tritoni:posti(8,5.08,.64,PI/8,true),
 cima:[0,6.4,0]
}
export const POSTI_CAVALLI=posti(4,2.38,.83,PI/4)
const coppe=[[3.2,1.9],[2,3.4],[1.1,4.7]]

// Specchio d'acqua, zoccolo, gola e copertina sporgente.
function vasca(P,M,R,grande){
 const n=grande?64:56
 const h=grande?.75:.68
 const g=tornio([
  [R-.06,0],[R,.065],[R,.14],[R-.09,.19],
  [R-.09,h-.14],[R-.015,h-.10],[R,h-.035],
  [R-.04,h],[R-.39,h],[R-.42,h-.065],[R-.42,.08]
 ],n)
 P(M.marmo,g,0,0,0)
 P(M.fondo,disco(R-.4,n),0,.085,0)
 P(M.acqua,disco(R-.415,n),0,grande?.595:.535,0)
 const N=grande?64:48
 const panel=pl(2*(R-.087)*Math.tan(PI/N)*.965,h-.365)
 giro(N,a=>P(M.pannello,panel,...punto(R-.083,.2+(h-.365)/2,a),a))
 const pil=bx(.53,h-.08,.49),cap=bx(.64,.095,.59)
 const sfera=new T.SphereGeometry(.115,8,5)
 const base=cy(.15,.19,.09,8)
 const lamp=disco(.105,10)
 giro(8,a=>{
  P(M.marmoScuro,pil,...punto(R-.14,(h-.08)/2,a),a)
  P(M.marmo,cap,...punto(R-.14,h-.015,a),a)
  if(grande){
   P(M.bronzo,base,...punto(R-.14,h+.075,a))
   P(M.bronzo,sfera,...punto(R-.14,h+.22,a))
  }
  P(M.luceVasca,lamp,...punto(R-.83,grande?.599:.539,a+PI/8))
 })
}

// La scanalatura varia lungo il profilo e si chiude sul bordo.
function baccellata(r,y,n,lobi){
 const h=.24+r*.115
 const prof=[
  [.17,-1,0],[.46,-.91,.045],[.73,-.64,.055],
  [.91,-.32,.033],[1,-.12,.013],[1,0,.013],
  [.94,-.035,.012],[.64,-.42,.015],[.16,-.7,0]
 ]
 const g=tornio(prof.map(([q,v])=>[q*r,y+v*h]),n)
 const p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const j=i%prof.length,a=TAU*Math.floor(i/prof.length)/n
  const k=1+prof[j][2]*cos(lobi*a)
  p.setXYZ(i,p.getX(i)*k,p.getY(i),p.getZ(i)*k)
 }
 g.computeVertexNormals()
 return g
}
function coppa(P,M,r,y,n=40){
 P(M.bronzo,baccellata(r,y,n,n/4),0,0,0)
 const bordo=tornio([[r*.985,y-.063],[r*1.012,y-.038],[r*1.012,y+.006],[r*.958,y+.006]],n)
 const p=bordo.attributes.position
 for(let i=0;i<p.count;i++){
  const k=1+.013*cos(PI*.5*Math.floor(i/4))
  p.setXYZ(i,p.getX(i)*k,p.getY(i),p.getZ(i)*k)
 }
 bordo.computeVertexNormals()
 P(M.oro,bordo,0,0,0)
 P(M.acqua,disco(.955*r,n),0,y-.035,0)
}
function balaustro(P,M,y0,y1,r){
 const h=y1-y0
 const g=tornio([
  [r*1.2,0],[r*1.23,h*.09],[r*.77,h*.15],
  [r*.62,h*.32],[r,h*.52],[r*.96,h*.65],
  [r*.55,h*.81],[r*.57,h*.9],[r*1.16,h]
 ],16)
 P(M.bronzo,g,0,y0,0)
 P(M.oro,cy(r*.8,r*.8,.045,16),0,y0+h*.15,0)
}
function volute(P,M,y,r,h){
 const v=[
  [.37,.05],[.67,.08],[.85,.32],[.96,.68],
  [1,.84],[.92,.98],[.81,.94],[.8,.82],[.86,.8]
 ].map(([z,k])=>new T.Vector3(0,k*h,z*r))
 const g=new T.TubeGeometry(new T.CatmullRomCurve3(v),9,.055*r,5,false)
 giro(4,a=>P(M.bronzo,g,0,y,0,a))
}

// Mascheroni dorati con arcata sopraccigliare e bocca scura.
function maschere(P,M,r,y,s){
 const faccia=new T.SphereGeometry(1,8,5).scale(.135*s,.18*s,.078*s)
 const bocca=pl(.067*s,.041*s)
 const naso=new T.ConeGeometry(.04*s,.095*s,5).rotateX(PI/2)
 const arco=new T.TorusGeometry(.117*s,.023*s,3,7,PI)
 giro(4,a=>{
  P(M.oro,faccia,...punto(r,y,a),a)
  P(M.oro,arco,...punto(r+.043*s,y+.035*s,a),a)
  P(M.oro,naso,...punto(r+.089*s,y+.015*s,a),a)
  P(M.ombra,bocca,...punto(r+.077*s,y-.06*s,a),a)
 },PI/4)
}

export function grande(P,M,statua,tritone){
 vasca(P,M,7.5,true)
 // Corona interna e basamento per i quattro gruppi scultorei.
 P(M.marmoScuro,tornio([
  [2.36,.1],[2.36,.61],[2.29,.69],[2.09,.69],[2.05,.59],[2.05,.1]
 ],40),0,0,0)
 P(M.bronzo,tornio([
  [1.71,.12],[1.71,.71],[1.59,.78],[1.62,.88],[.46,.88]
 ],32),0,0,0)
 anello(P,M.oro,1.64,.8,.046,.09,32)
 const piede=cy(.39,.46,.13,12)
 for(const [x,y,z,ry] of POSTI.tritoni)
  P(M.bronzo,piede,x,y-.065,z,ry)
 balaustro(P,M,.86,1.49,.62)
 balaustro(P,M,1.84,3.04,.38)
 balaustro(P,M,3.34,4.43,.27)
 volute(P,M,.79,1.99,.64)
 volute(P,M,1.93,.89,.97)
 volute(P,M,3.43,.61,.86)
 coppa(P,M,3.2,1.9,48)
 coppa(P,M,2,3.4,40)
 coppa(P,M,1.1,4.7,32)
 maschere(P,M,2.85,1.73,1)
 // Pinnacolo a foglia e bocchello sommitale.
 P(M.bronzo,tornio([
  [.36,4.64],[.38,4.78],[.24,4.87],[.15,5.12],
  [.29,5.39],[.27,5.55],[.13,5.7],[.12,5.93],
  [.22,6.03],[.1,6.18],[.055,6.4]
 ],16),0,0,0)
 P(M.oro,cy(.156,.18,.072,16),0,5.73,0)
 P(M.oro,cy(.073,.092,.09,12),0,6.355,0)
 // Le figure sono collocate dal chiamante tramite POSTI.
 return {}
}

// Massi sfaccettati: deformazione continua, senza fessure sulle cuciture.
function masso(sx,sy,sz,rnd){
 const g=new T.IcosahedronGeometry(1,1)
 const p=g.attributes.position,k=rnd()*TAU
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const f=1+.14*sin(x*5+y*3+k)*cos(z*4-k)+.085*sin(z*7+x*3+k)
  p.setXYZ(i,(x*f+.15*y)*sx,(y*f+.075*x*z)*sy,(z*f-.13*x*y)*sz)
 }
 g.computeVertexNormals()
 return g
}
export function cavalli(P,M){
 const rnd=seme(975)
 P(M.mosaico,disco(7.35,80),0,.012,0)
 P(M.marmoScuro,fascia(7.32,7.43,80),0,.015,0)
 vasca(P,M,5.5,false)
 giro(12,(a,i)=>{
  const r=1.38+rnd()*.38
  P(i%3?M.roccia:M.rocciaScura,
   masso(.56+rnd()*.42,.47+rnd()*.38,.59+rnd()*.31,rnd),
   ...punto(r,.53+rnd()*.19,a),a,rnd()*.36,rnd()*.28)
 })
 giro(7,(a,i)=>{
  P(i%2?M.roccia:M.rocciaScura,
   masso(.53+rnd()*.28,.66+rnd()*.42,.56+rnd()*.28,rnd),
   ...punto(.77,1.05+rnd()*.2,a),a,rnd()*.27,rnd()*.24)
 },.19)
 for(const [x,y,z,ry] of POSTI_CAVALLI){
  const g=masso(.73,.41,.83,rnd)
  const p=g.attributes.position
  for(let i=0;i<p.count;i++)p.setY(i,Math.min(.32,p.getY(i)))
  g.computeVertexNormals()
  P(M.rocciaScura,g,x,y-.32,z,ry)
 }
 balaustro(P,M,1.28,2.29,.52)
 volute(P,M,1.48,1.12,.79)
 coppa(P,M,1.95,2.62,40)
 balaustro(P,M,2.56,3.83,.29)
 coppa(P,M,1.01,4.1,32)
 P(M.bronzo,tornio([
  [.23,4.06],[.24,4.18],[.13,4.29],[.19,4.46],[.07,4.74]
 ],16),0,0,0)
 P(M.oro,cy(.084,.105,.07,12),0,4.725,0)
 return {}
}

// Alto indica la freccia aggiuntiva rispetto alla corda del getto.
export function getti(tipo){
 const list=[]
 const arco=(da,a,alto,r)=>list.push({da,a,alto,r})
 function caduta(r,y,R,Y,n,off=0){
  giro(n,a=>arco(punto(r,y,a),punto(R,Y,a),.105,.022),off)
 }
 if(tipo==='grande'){
  for(const [x,y,z,ry] of POSTI.tritoni){
   const a=ry-PI
   arco([x+.17*sin(ry),y+1.01,z+.17*cos(ry)],punto(2.84,1.875,a),1.22,.033)
  }
  caduta(3.21,1.9,3.73,.595,16)
  caduta(2.01,3.4,2.42,1.875,16,PI/16)
  caduta(1.11,4.7,1.44,3.375,16)
  arco([0,6.4,0],[0,6.4,0],.89,.058)
 }else if(tipo==='cavalli'){
  giro(4,a=>arco(punto(1.53,1.17,a),punto(3.95,.535,a),.98,.034))
  caduta(1.96,2.62,2.98,.535,16,PI/16)
  caduta(1.02,4.1,1.46,2.59,12)
  arco([0,4.76,0],[0,4.76,0],1.13,.061)
 }
 return list
}

export function velo(P,M,r0,y0,r1,y1){
 const p=[]
 for(let i=0;i<=6;i++){
  const t=i/6
  p.push([r0+(r1-r0)*t,y0+(y1-y0)*t*t])
 }
 const g=tornio(p,48),uv=g.attributes.uv
 for(let i=0;i<uv.count;i++){
  const t=(i%7)/6
  uv.setY(i,1-t*t)
 }
 P(M.velo,g,0,0,0)
 return {}
}

// Tessitura in scala metrica anche sulle siepi molto lunghe.
function bosso(w,h,d){
 const g=rb(w,h,d,Math.min(.065,w*.16,h*.16,d*.16))
 const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv
 if(uv)for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i))
  uv.setXY(i,(ax>az&&ax>ay?z:x)*1.65,(ay>ax&&ay>az?z:y)*1.65)
 }
 return g
}
export function siepe(P,M,L,h){
 P(M.siepe,bosso(L,h,.58),0,h/2,0)
 return {}
}

// Un'unica geometria per colore, con petali inclinati e foglie incrociate.
function fioritura(P,M,w,d,tonda){
 const rnd=seme(5881)
 const gruppi=Array.from({length:6},()=>[])
 function piano(dst,x,y,z,a,l,b,incl){
  const ux=cos(a)*b,uz=-sin(a)*b
  const vx=sin(a)*l*cos(incl),vz=cos(a)*l*cos(incl),vy=l*sin(incl)
  const A=[x-ux,y,z-uz],B=[x+ux,y,z+uz]
  const C=[x+vx+ux*.62,y+vy,z+vz+uz*.62]
  const D=[x+vx-ux*.62,y+vy,z+vz-uz*.62]
  dst.push(...A,...D,...C,...A,...C,...B)
 }
 for(let i=0;i<60;i++){
  let x,z
  if(tonda){
   const a=i*2.39996323,r=Math.sqrt((i+rnd())/60)*w*.5
   x=sin(a)*r;z=cos(a)*r
  }else{
   x=((i%10+.15+.7*rnd())/10-.5)*w
   z=((Math.floor(i/10)+.15+.7*rnd())/6-.5)*d
  }
  const y=.26+rnd()*.19,s=.042+rnd()*.03,a=rnd()*TAU
  const col=Math.floor(rnd()*4)
  piano(gruppi[4],x,.09,z,a,y-.09,.007,PI/2)
  piano(gruppi[4],x,.09,z,a+PI/2,y-.09,.007,PI/2)
  for(let j=0;j<3;j++)
   piano(gruppi[4],x,.135+j*.035,z,a+j*2.1,.105,.029,.42+rnd()*.48)
  for(let j=0;j<5;j++)
   piano(gruppi[col],x,y,z,a+j*TAU/5,s,s*.49,.22+rnd()*.46)
  piano(gruppi[5],x,y+.009,z-.014,0,.03,.017,.05)
 }
 gruppi.forEach((v,i)=>{
  if(!v.length)return
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(v,3))
  g.computeVertexNormals()
  P(i===4?M.stelo:i===5?M.cuore:M.petali[i],g,0,0,0)
 })
}
export function aiuola(P,M,w,d){
 const b=Math.min(.21,w*.17,d*.17),h=.235
 P(M.terra,bx(w-.08,.12,d-.08),0,.06,0)
 const lungo=bosso(w,h,b),corto=bosso(b,h,d-2*b)
 for(const k of [-1,1]){
  P(M.siepe,lungo,0,h/2,k*(d-b)/2)
  P(M.siepe,corto,k*(w-b)/2,h/2,0)
 }
 fioritura(P,M,Math.max(.05,w-2*b-.1),Math.max(.05,d-2*b-.1),false)
 return {}
}
export function aiuola_tonda(P,M,r){
 const b=Math.min(.24,r*.26)
 P(M.terra,cy(r-.05,r-.05,.12,48),0,.06,0)
 const g=tornio([
  [r-.025,0],[r,.04],[r,.19],[r-.035,.235],
  [r-b+.035,.235],[r-b,.19],[r-b,.08]
 ],48)
 const uv=g.attributes.uv
 for(let i=0;i<uv.count;i++)
  uv.setXY(i,uv.getX(i)*Math.max(1,Math.round(TAU*r*1.65)),uv.getY(i))
 P(M.siepe,g,0,0,0)
 fioritura(P,M,Math.max(.05,2*(r-b-.06)),0,true)
 return {}
}
