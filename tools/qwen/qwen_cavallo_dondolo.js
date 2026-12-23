// cavallo_dondolo · codice scritto da Qwen (qwen2.5-coder) in locale su misure di Claude, una parte alla volta; 1 parti mancanti
export function cavallo_dondolo(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {tornito('blu',[[0.001,0],[0.32,0],[0.35,0.035],[0.35,0.105],[0.32,0.14],[0.001,0.14]],0,0,0)}
 {c('acciaio', 0.055, 0.33, 0, 0.295, 0)}
 {for(const y of [0.16,0.2,0.24,0.28,0.32,0.36,0.4,0.44])anello('nero',0.073,0.02,0,y,0,PI/2)}
 {r('blu',1.05,0.22,0.52,0.095,0.075,0.55,0)}
 {r('bianco',0.41,0.22,0.5,0.085,0.385,0.72,0)}
 {r('bianco',0.2,0.24,0.5,0.075,-0.34,0.73,0)}
 {for(const x of [-0.285,0.405])for(const z of [-0.255,0.255])c('gomma',0.13,0.075,x,0.49,z,0.13,PI/2)}
 {for(const x of [-0.285,0.405])for(const z of [-0.295,0.295])c('inox',0.062,0.016,x,0.49,z,0.062,PI/2)}
 {r('nero',0.39,0.08,0.38,0.035,-0.065,0.69,0)}
 {r('nero',0.085,0.34,0.38,0.04,-0.24,0.85,0)}
 {asta('acciaio', 0.018, [0.28, 0.76, 0], [0.135, 0.93, 0]);}
 {for(const x of [0.135])anello('nero',0.11,0.014,x,0.93,0,PI/2)}
 {asta('nero',0.012,[0.135,0.93,-0.11],[0.135,0.93,0.11])}
 {r('rosso',0.14,0.22,0.16,0.018,-0.53,1.19,0)}
}
