// lanterna_ristorante · codice scritto da Qwen (qwen2.5-coder) in locale su misure di Claude, una parte alla volta
export function lanterna_ristorante(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {for(const x of [-0.7,0.7])r('ghisa',0.4,0.065,0.4,0.018,x,0.0325,0)}
 {for(const x of [-0.7,0.7])r('ghisa',0.355,0.085,0.355,0.012,x,0.1025,0)}
 {for(const x of [-0.85,-0.55,0.55,0.85])for(const z of [-0.15,0.15])c('ghisa',0.014,0.83,x,0.55,z)}
 {for(const x of [-0.7,0.7])r('vetro',0.295,0.81,0.295,0.004,x,0.55,0)}
 {for(const x of [-0.7,0.7])c('bianco',0.077,0.42,x,0.355,0)}
 {for(const x of [-0.7, 0.7]) tornito('luce', [[0.01,0],[0.023,0.025],[0.017,0.05],[0.001,0.088]], x, 0.565, 0);}
 {for(const x of [-0.7,0.7])r('ghisa',0.38,0.055,0.38,0.01,x,0.9775,0)}
 {for(const x of [-0.7, 0.7]) tornito('ghisa', [[0.19,0],[0.185,0.02],[0.1,0.12],[0.075,0.14],[0.075,0.19],[0.09,0.2],[0.09,0.215],[0.025,0.23]], x, 1, 0)}
 {for(const x of [-0.7,0.7])sfera('ottone',0.037,x,1.263,0)}
 {for(const x of [-0.7, 0.7]) {
  for(const y of [0.35, 0.75]) {
    asta('ghisa', 0.006, [x-0.15, y, 0.15], [x+0.15, y, 0.15]);
  }
}}
 {for(const x of [-0.4,0.4])tornito('ottone',[[0.12,0],[0.12,0.025],[0.085,0.045],[0.04,0.075],[0.025,0.12],[0.025,0.89],[0.043,0.91],[0.043,0.94],[0.027,0.96]],x,0,0)}
 {for(const x of [-0.4,0.4])sfera('ottone',0.052,x,0.997,0)}
 {tubo('rosso',0.025,[[-0.4,0.925,0],[-0.3,0.834,0],[-0.2,0.773,0],[-0.1,0.738,0],[0,0.727,0],[0.1,0.738,0],[0.2,0.773,0],[0.3,0.834,0],[0.4,0.925,0]])}
 {for(const x of [-0.373,0.373])sfera('ottone',0.032,x,0.903,0)}
}
