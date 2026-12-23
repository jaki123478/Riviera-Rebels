// banco_frutta · codice scritto da Qwen (qwen2.5-coder) in locale su misure di Claude, una parte alla volta
export function banco_frutta(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {r('legno',1.8,0.62,0.9,0.012,0,0.31,0)}
 {r('legno',1.8,0.22,0.44,0.008,0,0.73,-0.23)}
 {for(const x of [-0.44,0.44])r('legno',0.86,0.075,0.41,0.006,x,0.6575,0.23)}
 {for(const x of [-0.44,0.44])r('legno',0.86,0.075,0.41,0.006,x,0.8775,-0.23)}
 {for(const x of [-0.44, 0.44]) for(const y of [0.71, 0.77]) r('legno', 0.86, 0.045, 0.018, 0.003, x, y, 0.43)}
 {for(const x of [-0.44, 0.44]) for(const y of [0.93, 0.99]) r('legno', 0.86, 0.045, 0.018, 0.003, x, y, -0.03)}
 {for(const x of [-0.73, -0.54, -0.35, -0.16]) for(const z of [0.09, 0.18, 0.27, 0.36]) sfera('ottone', 0.046, x, 0.74, z)}
 {for(const x of [0.16,0.35,0.54,0.73])for(const z of [0.09,0.18,0.27,0.36])sfera('rosso',0.045,x,0.74,z)}
 {for(const x of [-0.73, -0.54, -0.35, -0.16]) for(const z of [-0.36, -0.27, -0.18, -0.09]) sfera('verde', 0.046, x, 0.96, z);}
 {for(const x of [0.16,0.35,0.54,0.73])for(const z of [-0.36,-0.27,-0.18,-0.09])r('ottone',0.115,0.075,0.075,0.037,x,0.9525,z)}
 {for(const x of [-0.87, 0.87]) c('legno', 0.03, 1.4, x, 1.32, -0.4)}
 {r('verde',1.9,0.12,1,0.025,0,2.04,0)}
 {c('inox', 0.009, 0.44, 0.62, 1.76, 0.23)}
 {c('bianco',0.115,0.075,0.62,1.61,0.23,0.115,PI/2)}
 {tornito('inox',[[0.001,0],[0.085,0],[0.16,0.055],[0.17,0.07],[0.16,0.075],[0.075,0.015],[0.001,0.015]],0.62,1.49,0.23)}
}
