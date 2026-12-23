// porta_ombrelli · codice scritto da Qwen (qwen2.5-coder) in locale su misure di Claude, una parte alla volta
export function porta_ombrelli(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {r('ghisa',0.5,0.045,0.35,0.02,0,0.0225,0)}
 {r('acciaio',0.45,0.018,0.3,0.008,0,0.054,0)}
 {for(const x of [-0.225,0.225])for(const z of [-0.145,0.145])c('ghisa',0.013,0.51,x,0.3,z)}
 {for(const z of [-0.145, 0.145]) {
  for(const y of [0.095, 0.53]) {
    c('ghisa', 0.013, 0.47, 0, y, z, 0.013, 0, PI/2);
  }
}}
 {for(const x of [-0.225,0.225])c('ghisa',0.013,0.31,x,0.53,0,0.013,PI/2)}
 {for(const x of [-0.225,0.225])for(const z of [-0.145,0.145])sfera('ottone',0.02,x,0.555,z)}
 {for(const x of [-0.11,0.11])anello('ghisa',0.105,0.009,x,0.32,0.145)}
 {for(const x of [-0.11,0.11])tubo('ghisa',0.009,[[x,0.095,0.145],[x,0.23,0.145],[x+0.06,0.3,0.145],[x+0.05,0.35,0.145],[x,0.36,0.145],[x-0.02,0.33,0.145]])}
 {for(const x of [-0.11,0.11])asta('ghisa',0.009,[x,0.425,0.145],[x,0.53,0.145])}
 {for(const x of [-0.145, 0, 0.145]) c('inox', 0.007, 0.83, x, 0.478, 0)}
 {tornito('nero',[[0.007,0],[0.025,0.18],[0.065,0.58],[0.052,0.68],[0.007,0.7]],-0.145,0.08,0)}
 {tornito('rosso',[[0.007,0],[0.025,0.18],[0.065,0.58],[0.052,0.68],[0.007,0.7]],0,0.08,0)}
 {tornito('blu',[[0.007,0],[0.025,0.18],[0.065,0.58],[0.052,0.68],[0.007,0.7]],0.145,0.08,0)}
 {for(const x of [-0.145, 0, 0.145]) tubo('legno', 0.012, [[x,0.86,0],[x,0.95,0],[x+0.015,0.978,0],[x+0.045,0.988,0],[x+0.075,0.975,0],[x+0.085,0.94,0],[x+0.075,0.91,0]])}
 {for(const x of [-0.145,0,0.145])anello('ottone',0.06,0.005,x,0.62,0,PI/2)}
}
