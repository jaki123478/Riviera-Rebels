// cesta_fiori_bici · codice scritto da Qwen (qwen2.5-coder) in locale su misure di Claude, una parte alla volta; 2 parti mancanti
export function cesta_fiori_bici(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {for(const x of [-0.55,0.55])anello('gomma',0.305,0.02,x,0.325,0)}
 {for(const x of [-0.55,0.55])anello('inox',0.285,0.009,x,0.325,0)}
 {for(const x of [-0.55, 0.55]) {
  for(const y of [-0.285, 0.285]) {
    asta('acciaio', 0.003, [x, 0.325, 0], [x, 0.325 + y, 0]);
  }
}}
 {for(const x of [-0.55,0.55])for(const z of [-0.285,0.285])asta('acciaio',0.003,[x,0.325,0],[x+z,0.325,0])}
 {tubo('verde',0.025,[[-0.08,0.295,0],[0.12,0.36,0],[0.39,0.74,0],[0.42,0.83,0]])}
 {tubo('verde',0.018,[[0.55,0.325,0],[0.48,0.4,0],[0.39,0.74,0],[0.35,0.91,0]])}
 {r('legno',0.255,0.065,0.17,0.03,-0.17,0.76,0)}
 {asta('acciaio',0.012,[-0.08,0.295,0],[-0.23,0.012,0.21])}
 {r('legno',0.36,0.205,0.36,0.018,0.59,0.7775,0)}
 {r('legno',0.43,0.19,0.38,0.012,-0.55,0.745,0)}
 {for(const x of [-0.55, 0.59]) for(const y of [0.7, 0.76, 0.82]) r('ottone', 0.36, 0.012, 0.014, 0.004, x, y, 0.18)}
 {for(const x of [-0.67, -0.55, -0.43, 0.47, 0.59, 0.71]) for(const z of [-0.075, 0.075]) sfera('foglia', 0.092, x, 0.92, z)}
 {for(const x of [-0.67, -0.55, -0.43, 0.47, 0.59, 0.71]) for(const z of [-0.075, 0.075]) sfera('rosso', 0.067, x, 1.033, z)}
}
