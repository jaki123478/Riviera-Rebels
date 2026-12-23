// totem_turistico · codice scritto da Qwen (qwen2.5-coder) in locale su misure di Claude, una parte alla volta
export function totem_turistico(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {r('acciaio',0.7,0.03,0.22,0.008,0,0.015,0)}
 {r('nero',0.66,2.07,0.13,0.022,0,1.065,0)}
 {for(const x of [-0.285,0.285])for(const z of [-0.087,0.087])c('inox',0.012,0.009,x,0.0345,z)}
 {r('blu',0.6,0.28,0.018,0.007,0,1.91,0.072)}
 {r('bianco',0.025,0.095,0.006,0.002,0,1.885,0.083)}
 {c('bianco',0.016,0.006,0,1.964,0.083,0.016,PI/2)}
 {r('carta',0.58,0.88,0.012,0.005,0,1.29,0.07)}
 {for(const x of [-0.22, -0.13, -0.04, 0.05, 0.14, 0.23]) asta('grigio', 0.004, [x, 0.88, 0.077], [x + 0.035, 1.7, 0.077]);}
 {for(const y of [0.94, 1.06, 1.18, 1.3, 1.42, 1.54, 1.66]) 
    asta('grigio', 0.004, [-0.27, y, 0.077], [0.27, y - 0.045, 0.077]);}
 {tubo('blu',0.009,[[-0.26,1.67,0.078],[-0.12,1.41,0.078],[0.12,1.26,0.078],[0.19,0.88,0.078]])}
 {c('rosso',0.018,0.01,0.05,1.18,0.082,0.018,PI/2)}
 {for(const y of [0.48,0.68]) asta('bianco',0.009,[-0.22,y,0.069],[0.22,y,0.069])}
 {for(const y of [0.48,0.68]) tubo('bianco',0.009,[[0.16,y+0.055,0.069],[0.22,y,0.069],[0.16,y-0.055,0.069]])}
 {for(const x of [-0.23,0,0.23])c('luce',0.012,0.025,x,2.073,0.075,0.012,PI/2)}
}
