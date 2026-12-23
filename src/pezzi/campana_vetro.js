// campana_vetro · codice scritto da Qwen (qwen2.5-coder) in locale su misure di Claude, una parte alla volta
export function campana_vetro(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {tornito('grigio',[[0.001,0],[0.68,0],[0.725,0.035],[0.725,0.115],[0.69,0.15],[0.001,0.15]],0,0,0)}
 {tornito('verde',[[0.001,0.12],[0.69,0.12],[0.712,0.18],[0.705,0.48],[0.69,0.75],[0.65,0.98],[0.59,1.15],[0.49,1.31],[0.36,1.43],[0.2,1.51],[0.09,1.535],[0.001,1.54]],0,0,0)}
 {for(const x of [0])anello('verde',0.703,0.015,x,0.2,0,PI/2)}
 {for(const x of [0])anello('grigio',0.71,0.012,x,0.105,0,PI/2)}
 {for(const x of [-0.235,0.235])c('verde',0.17,0.27,x,1.01,0.495,0.17,PI/2)}
 {for(const x of [-0.235,0.235])c('gomma',0.147,0.035,x,1.01,0.635,0.147,PI/2)}
 {for(const x of [-0.235,0.235])anello('gomma',0.14,0.019,x,1.01,0.65)}
 {for(const x of [-0.235,0.235])c('nero',0.115,0.008,x,1.01,0.655,0.115,PI/2)}
 {r('bianco',0.39,0.19,0.025,0.012,0,0.605,0.697)}
 {r('verde',0.28,0.024,0.004,0.002,0,0.64,0.711)}
 {r('verde',0.2,0.012,0.004,0.002,0,0.585,0.711)}
 {c('acciaio', 0.09, 0.045, 0, 1.54, 0)}
 {c('acciaio', 0.026, 0.07, 0, 1.585, 0)}
 {for(const x of [0])anello('acciaio',0.06,0.012,x,1.628,0)}
}
