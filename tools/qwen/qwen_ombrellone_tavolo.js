// ombrellone_tavolo · codice scritto da Qwen (qwen2.5-coder) in locale su misure di Claude, una parte alla volta
export function ombrellone_tavolo(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {r('cemento',0.44,0.075,0.44,0.018,0,0.0375,-0.33)}
 {c('inox', 0.023, 2.285, 0, 1.2175, -0.33)}
 {tornito('tela',[[0.025,0],[0.115,0.035],[0.145,0.12],[0.095,0.46],[0.055,0.88],[0.025,1.04],[0.001,1.06]],0,1.28,-0.33)}
 {for(const y of [1.45,1.73])anello('rosso',0.12,0.012,0,y,-0.33,PI/2)}
 {for(const x of [0])sfera('ottone',0.04,x,2.36,-0.33)}
 {tornito('ghisa',[[0.001,0],[0.26,0],[0.26,0.025],[0.2,0.045],[0.09,0.075],[0.055,0.14],[0.035,0.19],[0.035,0.62],[0.12,0.69],[0.001,0.69]],0,0,0.15)}
 {tornito('pietra',[[0.001,0],[0.385,0],[0.4,0.01],[0.4,0.035],[0.39,0.045],[0.001,0.045]],0,0.69,0.15)}
 {for(const x of [-0.72, 0.72]) c('tela', 0.215, 0.045, x, 0.455, 0.08)}
 {for(const x of [-0.72,0.72])anello('legno',0.215,0.015,x,0.45,0.08,PI/2)}
 {for(const x of [-0.87,-0.57,0.57,0.87])for(const z of [-0.07,0.23])c('legno',0.016,0.45,x,0.225,z)}
 {for(const x of [-0.87, -0.57, 0.57, 0.87]) asta('legno', 0.016, [x, 0.43, -0.07], [x, 0.87, -0.14]);}
 {for(const x of [-0.72,0.72])r('tela',0.32,0.16,0.035,0.015,x,0.785,-0.125)}
 {for(const x of [-0.72, 0.72]) c('legno', 0.019, 0.34, x, 0.87, -0.14, 0.019, 0, PI/2)}
 {for(const x of [-0.72, 0.72]) for(const z of [-0.06, -0.02, 0.02, 0.06, 0.1, 0.14, 0.18, 0.22]) c('legno', 0.004, 0.3, x, 0.477, z, 0.004, 0, PI/2)}
}
