// carretto_popcorn · codice scritto da Qwen (qwen2.5-coder) in locale su misure di Claude, una parte alla volta
export function carretto_popcorn(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {r('rosso',1.08,0.48,0.58,0.025,0,0.58,0)}
 {for(const x of [-0.46,0.46])c('ghisa',0.025,0.34,x,0.17,-0.23)}
 {c('acciaio',0.035,0.76,0,0.36,0,0.035,PI/2)}
 {for(const z of [-0.36,0.36])anello('gomma',0.34,0.02,0,0.36,z)}
 {for(const z of [-0.36,0.36])for(const x of [-0.34,-0.24,0,0.24,0.34])asta('ottone',0.008,[x,0.36,z],[0,0.36,z])}
 {for(const z of [-0.36,0.36])for(const x of [-0.24,0,0.24])asta('ottone',0.008,[x,0.12,z],[-x,0.6,z])}
 {for(const z of [-0.36,0.36]) asta('ottone',0.008,[0,0.02,z],[0,0.7,z])}
 {r('vetro',1.02,0.84,0.54,0.006,0,1.24,0)}
 {for(const x of [-0.51,0.51])for(const z of [-0.27,0.27])c('ottone',0.022,1.12,x,1.38,z)}
 {for(const y of [0.83,1.66])for(const z of [-0.27,0.27])c('ottone',0.022,1.06,0,y,z,0.022,0,PI/2)}
 {tornito('inox',[[0.001,0],[0.14,0],[0.19,0.08],[0.19,0.22],[0.21,0.23],[0.19,0.25],[0.001,0.25]],0,1.41,0)}
 {tornito('bianco',[[0.001,0],[0.25,0],[0.23,0.06],[0.16,0.12],[0.06,0.17],[0.001,0.18]],0,0.82,0)}
 {for(const x of [-0.585, -0.325, -0.065, 0.195, 0.455]) r('rosso', 0.13, 0.18, 0.8, 0.025, x, 2.01, 0)}
 {for(const x of [-0.455, -0.195, 0.065, 0.325, 0.585]) r('bianco', 0.13, 0.18, 0.8, 0.025, x, 2.01, 0)}
 {for(const x of [-0.585,-0.455,-0.325,-0.195,-0.065,0.065,0.195,0.325,0.455,0.585])c('rosso',0.065,0.035,x,1.92,0.38,0.065,PI/2)}
}
