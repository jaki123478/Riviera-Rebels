// botte_fiori · codice scritto da Qwen (qwen2.5-coder) in locale su misure di Claude, una parte alla volta
export function botte_fiori(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {tornito('legno',[[0.001,0],[0.305,0],[0.33,0.055],[0.355,0.16],[0.375,0.32],[0.38,0.48],[0.375,0.53],[0.345,0.53],[0.345,0.47],[0.001,0.47]],0,0,0)}
 {for(const x of [0])anello('ghisa',0.349,0.014,x,0.13,0,PI/2)}
 {for(const x of [0])anello('ghisa',0.38,0.014,x,0.44,0,PI/2)}
 {for(const x of [0])anello('legno',0.36,0.016,x,0.525,0,PI/2)}
 {c('terra', 0.345, 0.04, 0, 0.49, 0)}
 {for(const x of [-0.24, -0.12, 0, 0.12, 0.24]) asta('legno', 0.006, [x, 0.05, 0.225], [x, 0.52, 0.29]);}
 {for(const x of [-0.18,0,0.18])for(const z of [-0.18,0,0.18])sfera('foglia',0.15,x,0.61,z)}
 {for(const x of [-0.28,0.28])for(const z of [-0.12,0,0.12])sfera('foglia',0.12,x,0.665,z)}
 {for(const x of [-0.12,0,0.12])for(const z of [-0.28,0.28])sfera('foglia',0.12,x,0.665,z)}
 {for(const x of [-0.15,0,0.15])for(const z of [-0.15,0,0.15])sfera('foglia',0.125,x,0.77,z)}
 {for(const x of [-0.21, -0.07, 0.07, 0.21]) for(const z of [-0.19, 0, 0.19]) sfera('rosso', 0.044, x, 0.878, z);}
 {for(const x of [-0.15, 0, 0.15]) for(const z of [-0.245, -0.095, 0.095, 0.245]) sfera('bianco', 0.038, x, 0.85, z);}
 {for(const x of [-0.29,0.29])for(const z of [-0.14,0,0.14])sfera('ottone',0.036,x,0.805,z)}
 {for(const x of [-0.09,0,0.09])asta('foglia',0.009,[x,0.8,0],[x,0.965,0])}
 {for(const x of [-0.09,0,0.09])sfera('ottone',0.035,x,0.965,0)}
}
