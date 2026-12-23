// Linguaggio del corpo di chi sta fermo: pose e gesti con ritmo, lato e ampiezza diversi per ognuno. Scritto con ChatGPT (Astra).
const {sin,cos,PI,min,max}=Math
const TAU=2*PI
const sat=x=>max(0,min(1,x))
const smooth=x=>(x=sat(x),x*x*(3-2*x))
const mix=(a,b,k)=>a+(b-a)*k
const frac=x=>x-Math.floor(x)
const rand=x=>frac(sin(x*127.1+311.7)*43758.5453)

function gesto(dur,pose){
  return {dur,f(t,s,P){
    s=frac(s)
    const side=s<.5?-1:1
    const a=.87+.23*rand(s+2)
    const r=.86+.28*rand(s+5)
    const ph=TAU*rand(s+7)
    const u=dur?frac(t/dur):0
    const e=dur?smooth(u/.15)*smooth((1-u)/.18):smooth(t/1.1)
    if(e<=0)return
    const x=dur?u*dur:t
    const q=x*r
    const wave=(hz,p=0)=>sin(TAU*hz*q+ph+p)
    const pulse=(start,end,fade=.08)=>
      smooth((u-start)/fade)*smooth((end-u)/fade)
    const breath=wave(.245)
    const sway=.65*wave(.105)+.35*wave(.17,1.3)
    const b=.012*breath
    let lean=.008+b,tilt=.017*sway,hip=.025*sway
    let nod=-.006*breath,look=.018*wave(.13),headTilt=0
    const arms={}
    for(const d of [-1,1]){
      arms[d]=[
        .045+.018*wave(.22,d),-1,.13+.016*breath,
        .12+.025*wave(.19,d),-.98,.035,
        .07,-1,.015
      ]
    }
    function arm(d,F,U,R,f,v,z,h=f,j=v,k=z,w=1){
      const target=[F,U,R,f,v,z,h,j,k]
      const old=arms[d]
      for(let i=0;i<9;i++)old[i]=mix(old[i],target[i],sat(w))
    }
    function both(fn){fn(side);fn(-side)}
    function body(f=0,z=0,h=0){
      lean+=f*a;tilt+=z*a;hip+=h*a
    }
    function head(f=0,z=0,h=0){
      nod+=f*a;look+=z*a;headTilt+=h*a
    }
    function leg(d,F,U,R,f,v,z,w=1){
      const n=d>0?'Right':'Left'
      P(n+'UpLeg',n+'Leg',[F,U,d*R],e*w)
      P(n+'Leg',n+'Foot',[f,v,d*z],e*w)
    }
    pose({u,x,q,s,d:side,a,r,wave,pulse,arm,both,body,head,leg})
    P('Hips','Spine',[lean*.35,1,hip],e)
    P('Spine','Spine1',[lean*.65,1,tilt*.65],e)
    P('Spine1','Spine2',[lean,1,tilt],e)
    P('Spine2','Neck',[lean+b,1,tilt*.8],e)
    P('Neck','Head',[nod+lean*.35,1,look+headTilt],e)
    for(const d of [-1,1]){
      const n=d>0?'Right':'Left'
      const A=arms[d]
      const point=(from,to,i)=>{
        const F=A[i],U=A[i+1],R=A[i+2]
        const len=Math.hypot(F,U,R)||1
        P(n+from,n+to,[F/len,U/len,d*R/len],e)
      }
      point('Arm','ForeArm',0)
      point('ForeArm','Hand',3)
      point('Hand','HandMiddle1',6)
    }
  }}
}

export const GESTI={
  attesa:gesto(0,({d,wave,body,head})=>{
    body(.004,.012*wave(.09),.025*wave(.07))
    head(.012*wave(.18),d*.055*wave(.085))
  }),

  contrapposto:gesto(9.4,({d,wave,body,head,leg})=>{
    body(-.024,-d*(.067+.012*wave(.16)),d*.112)
    head(.018,d*.035)
    leg(-d,.115,-1,.12,-.095,-1,.025,.72)
    leg(d,-.025,-1,.045,.02,-1,.02,.55)
  }),

  braccia_conserte:gesto(7.8,({d,both,arm,body,head,wave})=>{
    body(-.025,-d*.036,d*.065)
    both(i=>{
      const top=i===d
      arm(i,.51,-.82,.18,.38,top?.43:.27,-.88,
        .09,top?.28:.12,-.96)
    })
    head(.026+.018*wave(.24),d*.028)
  }),

  mani_fianchi:gesto(6.7,({d,both,arm,body,head,wave})=>{
    body(-.035,-d*.045,d*.08)
    both(i=>arm(i,-.16,-.76,.63,.36,-.65,-.67,
      .16,-.94,-.24))
    head(-.038,d*.042*wave(.19))
  }),

  mani_tasca:gesto(8.6,({d,both,arm,body,head,wave})=>{
    body(.042,-d*.036,d*.078)
    both(i=>arm(i,-.13,-.97,.24,.43,-.86,-.24,
      .15,-.98,-.08))
    head(.055+.025*wave(.18),d*.045)
  }),

  guarda_ora:gesto(3.55,({d,arm,body,head,pulse,wave})=>{
    const k=pulse(.12,.85,.19)
    arm(-d,.48,-.78,.27,.68,.44,-.58,
      .78,.12,-.48,k)
    arm(d,.32,-.87,.2,.77,.15,-.55,
      .47,-.18,-.8,pulse(.35,.68,.12)*.72)
    head(k*(.36+.015*wave(.65)),-d*.085*k)
    body(.075*k,-d*.03*k)
  }),

  saluta:gesto(3.8,({d,arm,head,body,q,a,pulse})=>{
    const k=pulse(.13,.84,.16)
    const z=sin(q*10.4)*k*a
    arm(d,.34,-.16,.91,.16,.96,.29*z,
      .12,.91,.53*z)
    body(-.02,-d*.035)
    head(-.045,d*.055+.015*z)
  }),

  spiega:gesto(6.4,({d,both,arm,q,a,body,head,wave})=>{
    both(i=>{
      const p=i===d?0:1.55
      const g=sin(q*4.6+p),h=sin(q*2.7+p)
      arm(i,.38+.13*g,-.84,.32+.1*h,
        .82,.26+.32*g*a,-.27+.25*h,
        .9,.08+.27*g,-.19+.23*h)
    })
    body(.048+.025*wave(.68),.035*wave(.36))
    head(.045+.044*wave(.73),d*.032*wave(.35))
  }),

  annuisce:gesto(2.85,({q,d,head,body,pulse,a})=>{
    const k=pulse(.12,.9,.13)
    const n=(.5-.5*cos(q*8.6))*k
    head((.27*n-.04*k)*a,d*.018)
    body(.035*n)
  }),

  scuote_testa:gesto(2.9,({q,head,body,pulse,a})=>{
    const z=sin(q*8.8)*pulse(.1,.91,.15)*a
    head(.034+.022*cos(q*17.6),.155*z)
    body(-.017,.025*z)
  }),

  ride:gesto(4.3,({d,q,arm,body,head,pulse})=>{
    const k=pulse(.1,.89,.16)
    const b=k*(.55+.45*sin(q*15.3))
    body(.095*k+.062*b,d*.035)
    head(-.12*k+.12*b,d*.05)
    arm(d,.36,-.87,.2,.49,.42,-.75,
      .12,.18,-.95,k)
    arm(-d,.22,-.94,.27,.55,-.67,-.29,
      .4,-.79,-.26,.7*k)
  }),

  indica:gesto(3.65,({d,arm,body,head,wave,pulse})=>{
    const k=pulse(.12,.86,.17)
    arm(d,.92,-.27,.28,.97,.13+.035*wave(.71),.18,
      1,.09,.13,k)
    body(.065*k,d*.035*k)
    head(-.028,d*.095*k)
  }),

  applaude:gesto(4.65,({both,arm,q,a,body,head})=>{
    const z=(.5-.5*cos(q*15.6))**.72
    both(i=>arm(i,.52,-.72,.23+.17*z*a,
      .62,.49,-.69+.51*z,
      .59,.61,-.48+.38*z))
    body(.028+.017*z)
    head(-.035+.026*z)
  }),

  si_stira:gesto(6.2,({d,both,arm,body,head,wave,pulse})=>{
    const k=pulse(.16,.83,.21)
    both(i=>arm(i,.12,.87,.48,.12,.96,-.24,
      .12,.91,-.35,k))
    body(-.13*k,d*.087*k*wave(.23))
    head(-.17*k,-d*.035*k)
  }),

  si_gratta:gesto(3.75,({d,arm,q,body,head,pulse})=>{
    const k=pulse(.16,.84,.16)
    const h=.085*sin(q*18)*k
    arm(d,.17,.13,.98,-.09,.84,-.54,
      -.29+h,.32+h,-.89,k)
    head(.105*k,-d*.13*k)
    body(.022,-d*.038*k)
  }),

  foto_telefono:gesto(5.4,({d,both,arm,body,head,pulse,wave})=>{
    const k=pulse(.1,.9,.2)
    both(i=>arm(i,.76,-.55,.18,.69,.64,-.34,
      .22,.93,-.2,k))
    body(-.045*k,d*.022*wave(.24))
    head(.045*k,d*.018*k)
  }),

  legge:gesto(8.2,({both,arm,body,head,wave})=>{
    both(i=>arm(i,.39,-.88,.18,.83,.39,-.36,
      .49,.68,-.36))
    body(.073)
    head(.32+.023*wave(.21),.035*wave(.46))
  }),

  beve:gesto(4.45,({d,arm,body,head,pulse})=>{
    const k=pulse(.12,.88,.22),h=pulse(.35,.72,.14)
    arm(d,.57+.14*h,-.65+.25*h,.32,
      -.13,.91,-.39,.24-.41*h,.89,-.27,k)
    body(-.056*h)
    head(.06*k-.26*h,d*.025*k)
  }),

  spazza:gesto(6.8,({d,both,arm,q,body,head})=>{
    const z=sin(q*3.65),h=cos(q*3.65)
    both(i=>{
      const high=i===d
      arm(i,.49+.16*h,-.79,.24,
        .75,high?.29:-.47,-.39+i*.32*z,
        .62,-.69,-.2+i*.28*z)
    })
    body(.23+.055*h,.095*z,.065*z)
    head(.22,.094*z)
  }),

  tosse:gesto(3.1,({d,arm,q,body,head,pulse})=>{
    const k=pulse(.1,.87,.15)
    const h=k*max(0,sin(q*10.8))**3
    arm(d,.58,-.54,.32,.045,.79,-.61,
      -.29,.65,-.56,k)
    body(.1*k+.13*h,-d*.046*k)
    head(.15*k+.16*h,-d*.055*k)
  }),

  freddo:gesto(7.2,({d,both,arm,q,body,head})=>{
    const h=sin(q*22)*.018
    both(i=>arm(i,.49,-.84,.14,.29,.55+h,-.8,
      .03,.42,-.9))
    body(.105+h,d*.022+h)
    head(.145+h,-d*.044)
  }),

  caldo:gesto(5.5,({d,arm,q,body,head,pulse})=>{
    const k=pulse(.12,.91,.15),h=sin(q*8.9)
    arm(d,.36,-.65,.57,.17+.28*h,.83,-.4,
      .28+.48*h,.74,-.31,k)
    body(-.045,-d*.041,d*.065)
    head(-.095,-d*.047)
  }),

  appoggiato:gesto(10.2,({d,arm,leg,body,head,wave})=>{
    body(-.06,d*.15,d*.11)
    arm(d,.13,-.66,.72,.58,-.72,.3,
      .18,-.96,.14)
    leg(-d,.21,-.96,.14,-.16,-.98,.045,.8)
    head(.066,-d*.08+.024*wave(.16))
  }),

  impaziente:gesto(5.9,({d,arm,leg,q,body,head,wave})=>{
    const h=max(0,sin(q*11.2))
    body(.052,-d*.05,d*.082+.022*wave(.55))
    arm(d,-.12,-.78,.58,.38,-.64,-.66,
      .17,-.91,-.27)
    leg(-d,.09+.07*h,-1,.08,-.08-.07*h,-1,.03,.7)
    head(.07+.055*wave(.43),d*.105*wave(.29))
  }),

  balla:gesto(8.4,({d,both,arm,leg,q,a,body,head})=>{
    const p=q*5.9,z=sin(p),h=cos(p),b=.5-.5*cos(2*p)
    body(.045+.065*b,.115*z*a,-.135*z)
    head(-.035+.084*b,-.095*z)
    both(i=>{
      const v=i*d
      arm(i,.33+.17*v*h,-.61+.26*v*z,.59,
        .51+.23*v*z,.64+.19*v*h,-.31+.22*v*h,
        .57,.48+.32*v*h,-.24)
      const k=.5+.5*v*z
      leg(i,.08+.24*k*b,-1,.14+.09*k,
        -.07-.26*k*b,-1,.05,.85)
    })
  })
}

const gruppi={
  strada:'attesa contrapposto mani_tasca guarda_ora saluta indica impaziente braccia_conserte mani_fianchi si_gratta',
  negozio:'attesa braccia_conserte spiega annuisce contrapposto mani_tasca mani_fianchi',
  lavoro:'attesa annuisce mani_fianchi braccia_conserte contrapposto si_stira guarda_ora',
  ospedale:'attesa tosse braccia_conserte guarda_ora freddo annuisce contrapposto',
  palestra:'si_stira beve mani_fianchi caldo contrapposto appoggiato balla saluta',
  spiaggia:'caldo beve foto_telefono balla ride saluta si_stira contrapposto'
}

export function scegli(seed,situazione){
  const pool=(gruppi[situazione]||gruppi.strada).split(' ')
  const out=[]
  for(let i=0;i<4;i++){
    const j=Math.floor(rand(seed*97.31+i*13.7)*pool.length)
    out.push(pool.splice(j,1)[0])
  }
  return out
}
