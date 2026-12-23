import * as L from './arredolido.js'
import {bx,cy,std} from './cantiere.js'

const P=Math.PI,H=P/2
const file=[-70,-60,-50,-40,-30,-24,-14,-4,6,16,26,34,48,60]
const colonne=[38,44,50,56]
const gazebo=[-68,-55,-42,-29,-10,3,16,29,49,62]
const bar=[-95,80]
const ponti=[-80,-20,40,95]
const cabine=Array.from({length:14},(_,i)=>-65+i*3.1)
const docce=[-83,-17,43,92]
const posti=[]
const scogli=[]

export const INGOMBRI=[]
export const SEDUTE=[]
export const GENTE=[]

// Coordinate condivise fra arredi, collisioni e animazioni.
for(let j=0;j<file.length;j++){
  const z=file[j]
  for(let i=0;i<4;i++){
    const x=colonne[i]
    INGOMBRI.push([x,z,.14,.14])
    for(const s of [-1,1]){
      const a=H+s*.055
      const u=x+.65,v=z+s*1.12
      posti.push([u,v,a])
      INGOMBRI.push([u,v,1.04,.39])
    }
  }
}

for(const i of [1,6,11,16,23,28,35,40,47,52,59,64,71,76,83,88,99,110]){
  const [x,z,a]=posti[i]
  SEDUTE.push([x,z,a*180/P,.38])
}

for(const z of gazebo) INGOMBRI.push([31,z,1.95,1.95])
for(const z of cabine) INGOMBRI.push([25,z,1.05,1.12])
for(const z of docce) INGOMBRI.push([28,z,.42,.42])

for(const z of bar){
  INGOMBRI.push([33,z,2.1,3.2],[36,z,.38,3.1])
  for(let i=-2;i<=2;i++){
    const v=z+i*1.15
    INGOMBRI.push([37,v,.24,.24])
    if(i%2===0) SEDUTE.push([37,v,270,.76])
  }
  for(const s of [-1,1]){
    INGOMBRI.push([41,z+s*3.6,.68,.68])
    for(const t of [-1,1]) INGOMBRI.push([41+t*1.12,z+s*3.6,.35,.35])
  }
}

INGOMBRI.push([61,12,1.25,1.25],[46,95.5,.12,.12],[46,104.5,.12,.12])
for(const x of [25,29]) for(const z of [-123,-113])
  INGOMBRI.push([x,z,.13,.13])

// Moli arcuati con massi sfalsati sui due fianchi.
for(const s of [-1,1]){
  let last
  for(let i=0;i<=32;i++){
    const t=i/32
    const x=62+56*Math.sin(t*1.37)/Math.sin(1.37)
    const z=s*(140-44*(1-Math.cos(t*1.37))/(1-Math.cos(1.37)))
    const dx=56*Math.cos(t*1.37)/Math.sin(1.37)
    const dz=-s*44*Math.sin(t*1.37)/(1-Math.cos(1.37))
    const d=Math.hypot(dx,dz)
    const nx=-dz/d,nz=dx/d
    const w=2.15+.42*Math.sin(i*1.7)
    for(let k=-1;k<=1;k++){
      const r=1.65+.54*(.5+.5*Math.sin(i*12.23+k*6.8+s))
      const q=k*w+.21*Math.sin(i*8+k)
      scogli.push([x+nx*q,z+nz*q,r,(i+k+6)%4,i*2.39+k,
        k===0?-.12:-.52+.16*Math.cos(i*1.2)])
    }
    if(!last||Math.hypot(x-last[0],z-last[1])>2.7){
      INGOMBRI.push([x,z,2.35,2.35])
      last=[x,z]
    }
  }
  INGOMBRI.push([118,s*96,2.4,2.4])
}

for(const i of [3,20,37,54,73,94]){
  const [x,z,a]=posti[i]
  GENTE.push([x,z,a*180/P,'sunbathing'])
}
GENTE.push(
  [42.5,98,90,'playing'],[43.7,102,105,'playing'],
  [49.5,98.5,270,'playing'],[48.6,102.2,255,'playing'],
  [23,-101,0,'walking'],[23,19,180,'walking'],
  [47,-80,90,'walking'],[53,40,270,'walking'],
  [65,-51,8,'walking'],[66,-49,12,'walking'],
  [64,32,175,'walking'],[63,86,190,'walking']
)

export function fuori(K,M,O,A){
  const E=K.e
  const Q=(x,z)=>K.quota(x,z)
  const metti=(f,x,z,a=0,...args)=>K.arreda(E,f,A,x,Q(x,z),z,a,...args)
  const legno=std(0xb78b5c,.78,.02)
  const teak=std(0x92633e,.72,.01)
  const panna=std(0xf4ead5,.86,0)
  const verde=std(0x456234,.92,0)
  const foglia=std(0x647d3f,.9,0)
  const fucsia=std(0xc32967,.82,0)
  const rosa=std(0xe95488,.85,0)
  const pietra=std(0xb9ae99,.93,0)

  // Ombrelloni a righe e lettini rivolti al mare.
  for(const z of file) for(const x of colonne)
    metti(L.ombrellone,x,z,0,0)
  for(const [x,z,a] of posti) metti(L.lettino,x,z,a)
  for(const z of gazebo) metti(L.gazebo,31,z,H)

  // Percorsi in legno a moduli corti per seguire la sabbia.
  for(const z of ponti){
    for(let i=0;i<10;i++){
      const x=22+4*i
      K.arreda(E,L.passerella,A,x,Q(x,z)+.035,z,H,4.01)
    }
  }

  for(let i=0;i<cabine.length;i++)
    metti(L.cabina,25,cabine[i],H,i%5)
  for(const z of docce) metti(L.doccia,28,z,H)

  // Chioschi, bancone in teak, sgabelli e vele incrociate.
  const gamba=cy(.036,.046,.68,8)
  const sedile=cy(.235,.225,.075,16)
  const palo=cy(.062,.075,3.65,10)
  const piano=bx(.85,.105,6.3)
  const base=bx(.57,1.02,6.05)
  for(const z of bar){
    metti(L.chiosco,33,z,H)
    const y=Q(36,z)
    E(teak,base,36,y+.51,z)
    E(legno,piano,36,y+1.065,z)
    for(let i=-2;i<=2;i++){
      const v=z+i*1.15,b=Q(37,v)
      E(teak,sedile,37,b+.7225,v)
      for(const a of [-1,1]) for(const c of [-1,1])
        E(legno,gamba,37+a*.12,b+.34,v+c*.12)
      E(legno,bx(.31,.035,.035),37.12,b+.25,v,H)
    }
    for(const s of [-1,1]){
      const v=z+s*3.6
      metti(L.tavolo_bianco,41,v)
      for(const t of [-1,1])
        metti(L.sedia_vimini,41+t*1.12,v,-t*H)
    }
    const b=Q(39,z)
    for(const x of [35.2,43.2]) for(const v of [z-5.8,z+5.8]){
      E(legno,palo,x,Q(x,v)+1.825,v)
      INGOMBRI.push([x,v,.09,.09])
    }
    K.arreda(E,L.vela,A,39.2,b,z,0,
      [-4,3.55,-5.8],[4,3.12,-5.8],[-4,3.12,5.8])
    K.arreda(E,L.vela,A,39.2,b,z,0,
      [4,3.55,5.8],[-3.85,3.18,5.8],[4,3.18,-5.55])
  }

  // Campo, servizio di salvataggio e attrezzatura nautica.
  metti(L.pallavolo,46,100,H)
  metti(L.bagnino,61,12,H)
  metti(L.pattino,65,17,H-.12)
  INGOMBRI.push([65,17,2.1,.95])
  for(let i=0;i<4;i++){
    const x=65+.45*Math.sin(i*2),z=-113+i*4.3
    metti(L.pedalo,x,z,H+.09*Math.sin(i*3))
    INGOMBRI.push([x,z,1.7,1.1])
  }
  for(let i=0;i<3;i++){
    const z=111+i*4.5
    metti(L.canoe,64,z,H-.17+i*.12)
    INGOMBRI.push([64,z,2.35,1.15])
  }
  for(let i=0;i<6;i++){
    const x=62+.38*Math.cos(i),z=-36+i*1.55
    metti(L.surf,x,z,H+.18*Math.sin(i*2),i%4)
  }
  for(let i=0;i<9;i++){
    const z=-67+i*14.8
    if(Math.abs(z-12)<5||Math.abs(z-40)<3) continue
    metti(L.asciugamano,61+.7*Math.sin(i*3),z,H+.25*Math.cos(i),i%5)
  }

  // Pergola fiorita sul margine della passeggiata.
  metti(L.pergola,27,-118,0,10)
  const y=Q(27,-118)
  const ramo=cy(.035,.055,2.85,7)
  const ciuffo=cy(.27,.34,.25,7)
  const fiore=cy(.115,.145,.16,6)
  for(const s of [-1,1]){
    const x=27+s*2
    for(const t of [-1,1]){
      const z=-118+t*5
      E(teak,ramo,x,y+1.425,z)
      for(let i=0;i<10;i++){
        const a=i*1.8
        const u=x+.16*Math.sin(a),v=z+.16*Math.cos(a)
        E(i%2?verde:foglia,ciuffo,u,y+.36+i*.265,v,a,.25)
        if(i>2) E(i%3?fucsia:rosa,fiore,u+s*.21,y+.42+i*.265,v,a,.4)
      }
    }
    for(let i=0;i<29;i++){
      const z=-123+i*10/28
      const h=y+2.87+.09*Math.sin(i*1.7)
      const u=x+.16*Math.cos(i*2.1)
      E(i%3?verde:foglia,ciuffo,u,h,z,i*.7,.2)
      E(i%4?fucsia:rosa,fiore,u+s*.22,h-.13,z,i,.35)
      if(i%3===0) E(rosa,fiore,u+s*.12,h-.31,z+.1,i,.5)
    }
  }
  for(const z of [-121,-117,-114]){
    metti(L.tavolo_bianco,27,z)
    metti(L.sedia_vimini,26,z,H)
    metti(L.sedia_vimini,28,z,-H)
    INGOMBRI.push([27,z,1.4,.62])
  }

  // Scogliere a quota marina e basamenti dei fanali.
  for(const [x,z,r,n,a,h] of scogli)
    K.arreda(E,L.scoglio,A,x,h,z,a,r,n)
  const fondazione=cy(2.35,2.85,1.8,24)
  const bordo=cy(2.48,2.48,.2,24)
  for(const s of [-1,1]){
    const z=s*96
    E(pietra,fondazione,118,.45,z)
    E(panna,bordo,118,1.45,z)
    K.arreda(E,L.faro,A,118,1.55,z,s*H,5.8)
  }
}
