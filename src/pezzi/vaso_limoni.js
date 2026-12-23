// vaso_limoni · codice scritto da Qwen (qwen2.5-coder) in locale su misure di Claude, una parte alla volta
export function vaso_limoni(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {r('terra',0.54,0.06,0.54,0.015,0,0.03,0)}
 {r('terra',0.56,0.45,0.56,0.025,0,0.275,0)}
 {r('terra',0.62,0.075,0.62,0.018,0,0.5,0)}
 {r('terra',0.59,0.025,0.59,0.008,0,0.43,0)}
 {r('terra',0.52,0.025,0.52,0.01,0,0.54,0)}
 {tubo('terra',0.014,[[-0.23,0.37,0.28],[-0.17,0.29,0.28],[-0.1,0.26,0.28],[0,0.37,0.28],[0.1,0.26,0.28],[0.17,0.29,0.28],[0.23,0.37,0.28]])}
 {for(const x of [-0.23,0,0.23])c('terra',0.032,0.024,x,0.37,0.287,0.032,PI/2)}
 {tornito('legno',[[0.052,0],[0.039,0.12],[0.03,0.55],[0.023,0.82]],0,0.53,0)}
 {for(const x of [-0.19, 0.19]) asta('legno', 0.018, [0, 1.04, 0], [x, 1.4, 0]);}
 {for(const x of [0])sfera('foglia',0.4,x,1.6,0)}
 {for(const x of [-0.21, 0, 0.21]) {
  for(const y of [1.46, 1.68]) {
    sfera('foglia', 0.105, x, y, 0.235);
  }
}}
 {for(const x of [-0.22, 0.22]) {
  for(const y of [1.45, 1.69]) {
    sfera('ottone', 0.043, x, y, 0.297);
  }
}}
 {for(const x of [-0.09,0.09])for(const y of [1.52,1.73])sfera('ottone',0.04,x,y,0.359)}
 {for(const x of [-0.16,0.16])for(const z of [-0.19,0.19])sfera('ottone',0.042,x,1.88,z)}
 {for(const x of [-0.35,0.35])for(const z of [-0.12,0.12])sfera('ottone',0.041,x,1.59,z)}
}
