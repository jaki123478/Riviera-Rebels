// gelato_gigante · codice scritto da Qwen (qwen2.5-coder) in locale su misure di Claude, una parte alla volta
export function gelato_gigante(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {tornito('rosso',[[0.26,0],[0.28,0.015],[0.28,0.055],[0.26,0.075],[0.15,0.09],[0.1,0.13],[0.075,0.18]],0,0,0)}
 {for(const x of [0])anello('bianco',0.273,0.006,x,0.045,0,PI/2)}
 {tornito('legno',[[0.055,0],[0.065,0.08],[0.105,0.26],[0.145,0.44],[0.185,0.62],[0.225,0.8],[0.245,0.88],[0.245,0.92],[0.22,0.94]],0,0.15,0)}
 {for(const y of [0.41,0.5,0.59,0.68,0.77,0.86,0.95,1.04])anello('ottone',0.014+y*0.222,0.005,0,y,0,PI/2)}
 {for(const x of [-1,1])for(const z of [-1,1])asta('ottone',0.005,[x*0.074,0.41,z*0.074],[x*0.17,1.03,z*0.17])}
 {for(const x of [-1,1]) asta('ottone',0.005,[x*0.105,0.41,0],[x*0.245,1.03,0])}
 {for(const z of [-1,1]) asta('ottone',0.005,[0,0.41,z*0.105],[0,1.03,z*0.245])}
 {for(const x of [0])anello('legno',0.244,0.016,x,1.055,0,PI/2)}
 {sfera('bianco', 0.2, -0.1, 1.164, 0.035)}
 {sfera('rosso',0.2,0.1,1.185,-0.035)}
 {for(const x of [0])sfera('verde',0.19,x,1.411,0)}
 {for(const x of [-0.18, -0.105, -0.035]) 
  tornito('bianco', [[0.001,0],[0.019,0.012],[0.022,0.04],[0.018,0.09],[0.032,0.15]], x, 0.97, 0.194)}
 {for(const x of [0.09,0.17])tornito('rosso',[[0.001,0],[0.018,0.012],[0.02,0.045],[0.017,0.095],[0.03,0.15]],x,0.97,0.137)}
 {asta('legno', 0.033, [0.095, 1.31, -0.055], [0.235, 1.631, -0.075])}
 {for(const x of [0])sfera('rosso',0.056,x,1.644,0)}
}
