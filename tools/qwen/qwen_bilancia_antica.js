// bilancia_antica · codice scritto da Qwen (qwen2.5-coder) in locale su misure di Claude, una parte alla volta
export function bilancia_antica(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {r('bianco',0.5,0.115,0.65,0.045,0,0.0575,0)}
 {r('gomma',0.43,0.025,0.405,0.011,0,0.1275,0.09)}
 {tornito('bianco',[[0.125,0],[0.125,0.045],[0.09,0.085],[0.062,0.16],[0.055,1.16],[0.085,1.23],[0.085,1.3],[0.001,1.3]],0,0.115,-0.19)}
 {for(const y of [0.2,1.34])anello('ottone',0.087,0.009,0,y,-0.19,PI/2)}
 {c('bianco',0.245,0.18,0,1.62,-0.19,0.245,PI/2)}
 {c('carta',0.218,0.012,0,1.62,-0.095,0.218,PI/2)}
 {for(const x of [0])anello('ottone',0.225,0.014,x,1.62,-0.09)}
 {c('vetro',0.215,0.008,0,1.62,-0.078,0.215,PI/2)}
 {asta('rosso',0.004,[0,1.62,-0.086],[-0.075,1.79,-0.086])}
 {c('ottone',0.017,0.014,0,1.62,-0.085,0.017,PI/2)}
 {for(const x of [-0.16, -0.12, -0.08, -0.04, 0, 0.04, 0.08, 0.12, 0.16]) 
    asta('nero', 0.002, [x, 1.81 - x * x * 3, -0.089], [x * 0.93, 1.795 - x * x * 2.8, -0.089]);}
 {r('ottone',0.115,0.15,0.075,0.014,0,1.18,-0.115)}
 {r('nero',0.045,0.006,0.004,0.002,0,1.21,-0.076)}
 {c('inox',0.055,0.025,0,1.845,-0.115,0.055,PI/2)}
 {for(const x of [0])anello('ottone',0.05,0.005,x,1.845,-0.101)}
}
