// espositore_cartoline · codice scritto da DeepSeek (deepseek-coder) in locale su misure di Claude, una parte alla volta; 2 parti mancanti
export function espositore_cartoline(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {tornito('ghisa',[[0.001,0],[0.265,0],[0.29,0.015],[0.3,0.035],[0.29,0.055],[0.19,0.075],[0.07,0.095],[0.001,0.095]],0,0,0)}
 {c('inox',0.022,1.6,0,0.88,0)}
 {for(const y of [0.36, 0.68, 1, 1.32])c('acciaio',0.045,0.065,0,y,0)}
 {for(const y of [0.36, 0.68, 1, 1.32])c('inox',0.009,0.44,0,y,0,0.009,0,PI/2)}
 {for(const y of [0.36,0.68,1,1.32])c('inox',0.009,0.44,0,y,0,0.009,PI/2)}
 {for(const y of [0.36,0.68,1,1.32])for(const z of [-0.22,0.22])r('carta',0.225,0.28,0.024,0.004,0,y+0.07,z)}
 {for(const y of [0.36, 0.68, 1, 1.32])for(const x of [-0.22, 0.22])r('carta',0.024,0.28,0.225,0.004,x,y+0.07,0)}
 {for(const y of [0.36, 0.68, 1, 1.32])r('blu',0.205,0.22,0.003,0.001,0,y+0.085,0.233)}
 {for(const y of [0.36, 0.68, 1, 1.32])r('rosso',0.205,0.22,0.003,0.001,0,y+0.085,-0.233)}
 {for(const y of [0.36, 0.68, 1, 1.32])for(const x of [-0.233, 0.233])r('verde',0.003,0.22,0.205,0.001,x,y+0.085,0)}
 {for(const y of [0.36,0.68,1,1.32])for(const z of [-0.238,0.238])asta('inox',0.005,[-0.112,y+0.055,z],[0.112,y+0.055,z])}
 {r('inox',0.32,0.16,0.025,0.012,0,1.72,0)}
 {r('bianco',0.295,0.135,0.004,0.002,0,1.72,0.014)}
}
