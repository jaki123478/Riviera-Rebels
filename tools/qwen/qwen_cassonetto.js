// cassonetto · codice scritto da Qwen (qwen2.5-coder) in locale su misure di Claude, una parte alla volta
export function cassonetto(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {for(const y of [0,1,2,3,4,5,6,7])r('verde',1.08+y*0.024,0.125,0.84+y*0.025,0.035,0,0.2525+y*0.12,0)}
 {for(const x of [-0.48, -0.24, 0, 0.24, 0.48]) asta('verde', 0.018, [x, 0.22, 0.418], [x, 1.14, 0.506]);}
 {for(const x of [-0.48, -0.24, 0, 0.24, 0.48]) asta('verde', 0.018, [x, 0.22, -0.418], [x, 1.14, -0.506]);}
 {r('verde',1.3,0.075,1.05,0.025,0,1.165,0)}
 {r('verde',1.29,0.09,1.03,0.044,0,1.24,0)}
 {r('verde',1.27,0.09,0.81,0.044,0,1.275,-0.015)}
 {r('verde',1.24,0.065,0.52,0.032,0,1.3175,-0.035)}
 {c('nero',0.035,1.26,0,1.215,-0.49,0.035,0,PI/2)}
 {for(const x of [-0.65, 0.65]) c('acciaio', 0.065, 0.1, x, 1.065, 0, 0.065, 0, PI/2)}
 {for(const x of [-0.48,0.48])for(const z of [-0.345,0.345])c('acciaio',0.045,0.12,x,0.15,z)}
 {for(const x of [-0.48,0.48])for(const z of [-0.345,0.345])c('gomma',0.09,0.065,x,0.09,z,0.09,0,PI/2)}
 {for(const x of [-0.48,0.48])for(const z of [-0.345,0.345])c('acciaio',0.034,0.075,x,0.09,z,0.034,0,PI/2)}
 {for(const x of [-0.36,0.36])r('bianco',0.18,0.075,0.008,0.003,x,1.055,0.51)}
 {for(const x of [-0.24,0.24])asta('nero',0.016,[x,1.26,0.39],[x,1.32,0.475])}
 {c('nero',0.018,0.51,0,1.32,0.475,0.018,0,PI/2)}
}
