// pannello_mappa · codice scritto da Qwen (qwen2.5-coder) in locale su misure di Claude, una parte alla volta
export function pannello_mappa(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {for(const x of [-0.62,0.62])c('ghisa',0.04,2.15,x,1.075,0)
for(const x of [-0.62,0.62])sfera('ottone',0.055,x,2.18,0)}
 {for(const x of [-0.62,0.62])tornito('ghisa',[[0.1,0],[0.1,0.05],[0.06,0.1],[0.055,0.3],[0.04,0.34]],x,0,0)}
 {r('verde',1.2,0.95,0.06,0.015,0,1.45,0);
for(const z of [-0.034,0.034])r('carta',1.08,0.8,0.008,0.003,0,1.42,z);}
 {for(const z of [-0.04,0.04])r('blu',0.42,0.5,0.004,0.001,0.28,1.34,z)
for(const z of [-0.04,0.04])r('verde',0.3,0.12,0.004,0.001,-0.3,1.5,z)
for(const z of [-0.041,0.041])r('rosso',0.05,0.05,0.004,0.001,-0.08,1.36,z)}
 {for(const y of [0.94,1.96])asta('ghisa',0.018,[-0.62,y,0],[0.62,y,0]);r('verde',0.7,0.14,0.05,0.02,0,2.06,0)}
}
