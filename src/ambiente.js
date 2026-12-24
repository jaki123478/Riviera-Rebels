// Paesaggio sonoro della Riviera. Tutti i tempi sono quelli di AudioContext.
export function ambiente(ctx,out,noise){
  const R=(a,b)=>a+Math.random()*(b-a), C=x=>Math.max(0,Math.min(1,+x||0))
  const G=(v=0)=>{let n=ctx.createGain();n.gain.value=v;return n}
  const F=(type,hz,q=.7)=>{
    let n=ctx.createBiquadFilter()
    n.type=type;n.frequency.value=hz;n.Q.value=q
    return n
  }
  const P=x=>{let n=ctx.createStereoPanner();n.pan.value=x;return n}
  const T=(p,v,t,d=.35)=>p.setTargetAtTime(v,t,d)
  const bus=G(1), lp=F('lowpass',20000), vol=G(1), limit=ctx.createWaveShaper()
  // Saturazione morbida di sicurezza, anche con più tuoni sovrapposti.
  const curve=new Float32Array(4097)
  for(let i=0;i<curve.length;i++)curve[i]=.235*Math.tanh((i/2048-1)/.235)
  limit.curve=curve
  bus.connect(lp).connect(vol).connect(limit).connect(out)
  const fissi=[],voci=new Set(),prossimo=Object.create(null)
  let spento=false,raffica=.5,ventoT=0,ondaT=0,ondaN=0
  let ora=12,stagione=0,mare=0,citta=0,verde=0,folla=0,pioggia=0,neve=0,vento=0
  function sorgente(tipo){
    if(tipo==='noise'){
      let s=ctx.createBufferSource()
      s.buffer=noise;s.loop=true
      return s
    }
    let s=ctx.createOscillator();s.type=tipo
    return s
  }
  // I letti continui hanno punti di partenza indipendenti.
  function letto(tipo,hz,q,pan,forma='noise'){
    let s=sorgente(forma),f=F(tipo,hz,q),g=G(),p=P(pan)
    s.connect(f).connect(g).connect(p).connect(bus)
    if(forma==='noise')s.start(ctx.currentTime,R(0,noise.duration))
    else{s.frequency.value=hz;s.start()}
    let b={s,f,g,p}
    fissi.push(b)
    return b
  }
  const aria=letto('bandpass',170,.65,-.32)
  const aria2=letto('bandpass',640,.8,.38)
  const sibilo=letto('bandpass',1120,23,.17)
  const fronde=letto('highpass',3500,.65,-.43)
  const acqua=letto('lowpass',5400,.55,.08)
  const tetto=letto('bandpass',380,.85,.03)
  const strada=letto('lowpass',245,.65,-.12)
  const piazza=letto('bandpass',520,1.3,.24)
  const risacca=letto('lowpass',430,.6,.05)
  const onde=[-1,1].map(k=>({
    corpo:letto('bandpass',240,.75,k*.31),
    schiuma:letto('highpass',1750,.6,k*.48)
  }))
  const cicale=letto('bandpass',6200,5,-.22)
  // Modulazione irregolare del frinire, senza scansione musicale.
  function pulsa(b,hz){
    let o=sorgente('sine'),a=G(.42),m=G(.56)
    b.f.disconnect();b.f.connect(m).connect(b.g)
    o.frequency.value=hz;o.connect(a).connect(m.gain);o.start()
    b.mod={o,a,m}
  }
  pulsa(cicale,71)
  function inv(p,t,pts){
    p.cancelScheduledValues(t)
    p.setValueAtTime(pts[0][1],t+pts[0][0])
    for(let i=1;i<pts.length;i++)p.linearRampToValueAtTime(pts[i][1],t+pts[i][0])
  }
  // Una voce occupa un solo posto anche se ha filtro e modulatore.
  function voce(tipo,t,d,hz,amp,pan,opt={}){
    if(spento||voci.size>=14||amp<.000015||d<=0)return
    let s=sorgente(tipo),g=G(),p=P(pan),n=s,nodi=[s,g,p],mod
    let a=Math.min(d*.34,opt.a??.025),r=Math.min(d*.56,opt.r??d*.35)
    if(tipo!=='noise'){
      if(Array.isArray(hz))inv(s.frequency,t,hz)
      else s.frequency.setValueAtTime(hz,t)
    }
    if(opt.f||tipo==='noise'){
      let f=F(opt.type||'bandpass',opt.f||hz,opt.q??1)
      n.connect(f);n=f;nodi.push(f)
      if(opt.endF)f.frequency.exponentialRampToValueAtTime(opt.endF,t+d)
    }
    if(opt.pulse){
      mod=sorgente('sine')
      let m=G(.52),u=G(.46)
      mod.frequency.value=opt.pulse
      mod.connect(u).connect(m.gain);n.connect(m);n=m
      nodi.push(mod,m,u);mod.start(t);mod.stop(t+d+.02)
    }
    n.connect(g).connect(p).connect(bus)
    if(opt.to!=null){
      p.pan.setValueAtTime(pan,t)
      p.pan.linearRampToValueAtTime(opt.to,t+d)
    }
    if(opt.env)inv(g.gain,t,opt.env.map(([x,y])=>[x,amp*y]))
    else inv(g.gain,t,[[0,0],[a,amp],[d-r,amp*.8],[d,0]])
    let v={s,mod,nodi}
    voci.add(v)
    s.onended=()=>{
      for(let x of nodi)x.disconnect()
      voci.delete(v)
    }
    if(tipo==='noise')s.start(t,R(0,noise.duration))
    else s.start(t)
    s.stop(t+d+.025)
  }
  function onda(t){
    let b=onde[ondaN++%2],d=R(5,11),k=mare*(.55+.8*vento)*R(.75,1.12)
    ondaT=t+d
    let u=R(1.7,3.2),l=R(4.5,6.6)
    // Due coppie alternate lasciano sfumare la coda della precedente.
    inv(b.corpo.g.gain,t,[[0,0],[u*.65,.042*k],[u,.135*k],
      [u+.55,.1*k],[l,.024*k],[l+1.6,0]])
    inv(b.schiuma.g.gain,t,[[0,0],[u*.83,.001*k],[u+.18,.021*k],
      [u+1,.012*k],[l,.003*k],[l+1.8,0]])
    T(b.corpo.f.frequency,R(175,330)+vento*90,t,.8)
    T(b.schiuma.f.frequency,R(1350,2900),t,.7)
  }
  function evento(id,t,min,max,prob,fn){
    if(prossimo[id]==null)prossimo[id]=t+R(.15,max*.55)
    if(t<prossimo[id])return
    prossimo[id]=t+R(min,max)
    if(Math.random()<prob&&voci.size<12)fn()
  }
  function gabbiano(t,k){
    let h=R(850,1220),p=R(-.88,.88),d=R(.42,.93),v=R(.009,.019)*k
    for(let i=0,n=Math.random()<.42?2:1;i<n;i++){
      let u=t+i*(d+.15),f=h*R(.92,1.08)
      voce('triangle',u,d,[[0,f*.68],[d*.16,f*1.12],[d*.37,f],
        [d*.6,f*.93],[d,f*.6]],v,p,{a:.075,r:d*.48,to:p*.8})
      voce('sine',u,d*.78,[[0,f*1.44],[d*.16,f*2.23],[d*.78,f*1.54]],
        v*.23,p,{a:.08})
    }
  }
  function passeri(t,k){
    let p=R(-.9,.9),h=R(3100,4400),u=t
    for(let i=0,n=Math.floor(R(2,6));i<n;i++){
      let d=R(.055,.15),f=h*R(.84,1.12)
      voce('sine',u,d,[[0,f*.82],[d*.38,f*1.12],[d,f*.86]],
        R(.003,.008)*k,p,{a:.009,r:.045})
      u+=d+R(.035,.22)
    }
  }
  function merlo(t,k){
    let p=R(-.85,.85),u=t,h=R(1600,2400)
    for(let i=0,n=Math.floor(R(3,6));i<n;i++){
      let d=R(.11,.31),f=h*R(.75,1.32)
      voce('sine',u,d,[[0,f*R(.72,1.1)],[d*.32,f],
        [d*.72,f*R(.82,1.22)],[d,f*R(.65,.94)]],
        R(.004,.012)*k,p,{a:.025,r:d*.4})
      u+=d+R(.02,.13)
    }
  }
  function aggiorna(q={}){
    if(spento||!q)return
    let t=ctx.currentTime
    mare=C(q.mare);citta=C(q.citta);verde=C(q.verde);folla=C(q.folla)
    pioggia=C(q.pioggia);neve=C(q.neve);vento=C(q.vento)
    ora=(+q.ora||0)%24;stagione=q.stagione|0
    let casa=!!q.dentro,auto=!!q.auto,chiuso=casa||auto
    let estate=stagione===1,caldo=estate||stagione===0
    let alba=estate?5.4:stagione===3?7.4:6.3
    let tramonto=estate?21:stagione===3?17:19.2
    let giorno=ora>=alba&&ora<tramonto
    let mattina=ora>=alba-.35&&ora<11
    let asciutto=C(1-pioggia*1.55)*(1-neve*.95)
    let uccelli=pioggia>=.65?0:asciutto
    T(lp.frequency,casa?700:auto?1100:20000,t,.13)
    T(vol.gain,casa?.35:auto?.45:1,t,.15)
    if(t>=ventoT){
      ventoT=t+R(1.2,5.3);raffica=R(.28,1)
      T(aria.f.frequency,R(105,265),t,1)
      T(aria2.f.frequency,R(440,940),t,1.3)
      T(sibilo.f.frequency,R(780,1480),t,1.8)
      T(cicale.mod.o.frequency,R(54,91),t,.6)
      T(cicale.f.frequency,R(5200,7400),t,1)
    }
    let w=vento*(.36+.84*raffica)
    T(aria.g.gain,.105*w,t,.85)
    T(aria2.g.gain,.037*w,t,.65)
    T(sibilo.g.gain,.065*C((vento-.6)*2.5)*raffica,t,.8)
    T(fronde.g.gain,verde*(.0008+.012*w)*(1-neve*.8),t,.52)
    T(acqua.g.gain,.037*pioggia,t,.4)
    T(tetto.g.gain,chiuso?.105*pioggia:0,t,.3)
    T(strada.g.gain,.09*citta*(giorno?1:.48)*(1-neve*.55),t,1.2)
    T(piazza.g.gain,.029*folla,t,.6)
    T(risacca.g.gain,.045*mare*(.6+vento),t,.7)
    T(cicale.g.gain,estate&&ora>=12&&ora<19?.036*verde*asciutto:0,t,1.8)
    if(t>=ondaT)onda(t)
    evento('gocce',t,.055,.26,pioggia,()=>{
      let h=chiuso?R(170,580):R(1400,5300)
      voce('noise',t,R(.035,.13),h,R(.012,.035)*pioggia,R(-.9,.9),
        {a:.003,q:chiuso?1.6:3,r:.07})
    })
    evento('clacson',t,23,85,citta*(giorno?.78:.2),()=>{
      let h=R(325,465),d=R(.16,.52),p=R(-.8,.8),a=R(.004,.011)*citta
      for(let f of [h,h*R(1.17,1.24)])
        voce('triangle',t,d,f,a,p,{a:.035,r:.09,f:1050,type:'lowpass'})
    })
    evento('vespa',t,9,38,citta*(giorno?.85:.3),()=>{
      let d=R(3.1,6),h=R(80,145),a=R(.006,.013)*citta
      let env=[[0,0],[d*.25,.28],[d*.55,1],[d*.8,.3],[d,0]]
      voce('sawtooth',t,d,[[0,h*.8],[d*.4,h*1.32],[d*.55,h*1.2],[d,h*.69]],
        a,-.92,{to:.92,f:R(480,850),type:'lowpass',env})
      voce('noise',t,d,520,a*2,-.92,{to:.92,env,q:.75})
    })
    evento('cane',t,31,104,Math.max(verde,citta)*.63,()=>{
      let p=R(-.9,.9),h=R(220,380)
      for(let i=0,n=Math.floor(R(1,4));i<n;i++){
        let d=R(.14,.27)
        voce('triangle',t+i*.39,d,[[0,h*.7],[.045,h*1.3],[d,h*.66]],
          R(.003,.007),p,{f:690,type:'lowpass',a:.018})
      }
    })
    evento('campana',t,95,260,giorno?Math.max(citta,verde)*.7:0,()=>{
      let h=R(315,460),p=R(-.75,.75),a=R(.003,.006)
      for(let [m,k,d] of [[1,1,5],[2.04,.46,3.5],[2.71,.23,2.1],[4.13,.14,1.3]])
        voce('sine',t,d,h*m,a*k,p,{env:[[0,0],[.025,1],[d*.18,.4],[d*.55,.1],[d,0]]})
    })
    evento('gabbiani',t,7,31,giorno?mare*uccelli:0,()=>gabbiano(t,mare*uccelli))
    evento('passeri',t,2.3,9,caldo&&mattina?verde*uccelli:0,()=>passeri(t,verde*uccelli))
    evento('merlo',t,6,22,caldo&&mattina?verde*uccelli:0,()=>merlo(t,verde*uccelli))
    evento('grilli',t,.55,2.6,!giorno&&caldo?verde*asciutto:0,()=>{
      let h=R(3700,5100)
      voce('sine',t,R(.22,.85),h,R(.002,.005)*verde*asciutto,
        R(-.95,.95),{pulse:R(18,34),a:.04,r:.09})
    })
    evento('gufo',t,35,110,!giorno?verde*uccelli*(1-citta):0,()=>{
      let p=R(-.85,.85),h=R(310,470),d=R(.55,1.1)
      voce('sine',t,d,[[0,h*.83],[.15,h],[d,h*.88]],.007*verde,p,{a:.12})
      voce('sine',t+d+.33,d*.66,h*.91,.004*verde,p,{a:.09})
    })
    evento('rondoni',t,4,16,estate&&Math.abs(ora-tramonto)<1.25?
      uccelli*Math.max(citta,mare,verde):0,()=>{
      let h=R(4100,5900),d=R(.36,.88),p=R(-.85,.85)
      voce('sine',t,d,[[0,h*.65],[d*.34,h],[d*.72,h*.91],[d,h*.52]],
        R(.004,.009)*uccelli,p,{to:-p,a:.06,pulse:R(28,48)})
    })
    evento('voci',t,.25,1.3,folla,()=>{
      let d=R(.32,1.3),p=R(-.9,.9),h=R(95,235)
      voce('sawtooth',t,d,[[0,h],[d*.4,h*R(.89,1.22)],[d,h*.83]],
        R(.004,.011)*folla,p,{f:R(350,850),q:1.7,pulse:R(2.7,6),a:.07})
      voce('noise',t,d,R(800,1750),.009*folla,p,{q:1.3,a:.08})
    })
  }
  function tuono(metres=0,strength=1){
    if(spento)return
    let m=Number.isFinite(+metres)?Math.max(0,+metres):0
    let t=ctx.currentTime+m/340,k=C(strength)/(1+m/2100)
    let p=R(-.78,.78),d=R(6,11),h=1/(1+m/620)
    voce('noise',t,R(.24,.62),350+6500*h,.125*k,p,
      {type:'lowpass',a:.004,r:.3,endF:180+480*h})
    let env=[[0,0],[.1,.85],[.47,.54],[1.1,1]]
    for(let x=1.6;x<d-.4;x+=R(.35,1.05))env.push([x,R(.32,1)*(1-x/d)])
    env.push([d,0])
    voce('noise',t+.035,d,100+260*h,.46*k,p,
      {type:'lowpass',q:1.1,endF:65,to:-p*.45,env})
    voce('noise',t+.28,d+1.5,65+65*h,.28*k,-p,
      {q:1.2,a:.65,r:d*.55,to:p*.4})
  }
  function spegni(){
    if(spento)return
    spento=true
    let t=ctx.currentTime,end=t+.12
    vol.gain.cancelScheduledValues(t)
    vol.gain.setTargetAtTime(0,t,.013)
    for(let v of voci){
      v.s.stop(end)
      if(v.mod)v.mod.stop(end)
    }
    let rimasti=fissi.length
    for(let b of fissi){
      b.s.onended=()=>{
        for(let n of [b.s,b.f,b.g,b.p])n.disconnect()
        if(b.mod)for(let n of Object.values(b.mod))n.disconnect()
        if(!--rimasti)for(let n of [bus,lp,vol,limit])n.disconnect()
      }
      b.s.stop(end)
      if(b.mod)b.mod.o.stop(end)
    }
  }
  /** scoppio di un fuoco d'artificio lontano: colpo cupo e crepitio, in ritardo come il suono vero */
  function botto(metres=0){
    if(spento)return
    let m=Math.max(0,+metres||0),t=ctx.currentTime+m/340,k=1/(1+m/140),p=R(-.5,.5)
    voce('noise',t,.75,260+2600*k,.16*k,p,{type:'lowpass',a:.004,r:.6,endF:120})
    voce('sine',t,.42,[[0,92],[.42,38]],.13*k,p,{a:.004,r:.3})
    for(let i=0;i<5;i++)voce('noise',t+.5+i*R(.07,.13),.05,R(2600,5200),.012*k,p+R(-.2,.2),{a:.003})
  }
  /** ronzio a 100 Hz del trasformatore di un'insegna al neon: k = quanto è forte, 0 = lontano */
  let trafo=null
  function ronzio(k=0){
    if(spento||!trafo&&k<=0)return
    if(!trafo){trafo=letto('lowpass',100,.7,.1,'sawtooth');trafo.f.frequency.value=720}
    T(trafo.g.gain,Math.max(0,k)*.7,ctx.currentTime,.05)
  }
  /** ali di uno stormo di piccioni che parte: raffica di battiti secchi, d = metri */
  let frullo0=0
  function frullo(d=0,tanti=true){
    let t=ctx.currentTime;if(spento||d>75||t<frullo0)return
    frullo0=t+(tanti?1.6:.35);let k=1/(1+d/9),p=R(-.5,.5)
    voce('noise',t,tanti?1.7:.5,R(900,1300),(tanti?.085:.03)*k,p,{q:.8,a:.03,r:tanti?1:.3,pulse:tanti?17:9.5,endF:620})
    for(let i=0;i<(tanti?7:3);i++)voce('noise',t+.05+i*R(.09,.13),.045,R(1500,2600),.05*k*(1-i*.1),p+R(-.25,.25),{q:1.1,a:.003})
  }
  /** il tubare di un piccione vicino: due note basse che gorgogliano */
  function tuba(d=0){
    if(spento||d>22)return
    let t=ctx.currentTime+.02,k=.02/(1+d/5),h=R(255,320),p=R(-.6,.6)
    for(let i=0;i<R(2,4);i++){voce('sine',t,.5,[[0,h*.86],[.16,h*1.12],[.34,h],[.5,h*.8]],k,p,{a:.06,r:.18,pulse:21});t+=R(.62,.8)}
  }
  return {aggiorna,tuono,botto,ronzio,frullo,tuba,spegni}
}
