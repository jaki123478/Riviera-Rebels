// ventilatore_dehors · codice scritto da Qwen (qwen2.5-coder) in locale su misure di Claude, una parte alla volta
export function ventilatore_dehors(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {tornito('ghisa',[[0.225,0],[0.245,0.015],[0.245,0.045],[0.23,0.065],[0.16,0.085],[0.07,0.1],[0.055,0.135]],0,0,0)}
 {c('acciaio', 0.027, 0.85, 0, 0.545, 0)}
 {c('nero', 0.035, 0.065, 0, 0.955, 0)}
 {c('inox', 0.019, 0.66, 0, 1.3, 0)}
 {r('plastica',0.22,0.32,0.16,0.035,0,0.235,-0.1)}
 {c('blu', 0.035, 0.025, 0.055, 0.4025, -0.1)}
 {c('grigio',0.092,0.22,0,1.625,-0.085,0.092,PI/2)}
 {for(const z of [0.025,0.155])anello('acciaio',0.267,0.008,0,1.625,z)}
 {for(const y of [0.065,0.105,0.145,0.185,0.225])anello('inox',0.04+y,0.0025,0,1.625,0.155)}
 {for(const z of [0.025,0.155])asta('inox',0.004,[-0.267,1.625,z],[0.267,1.625,z])}
 {for(const z of [0.025,0.155])asta('inox',0.004,[0,1.358,z],[0,1.892,z])}
 {for(const x of [-0.267, 0.267]) asta('acciaio', 0.005, [x, 1.625, 0.025], [x, 1.625, 0.155])}
 {c('nero',0.057,0.155,0,1.625,0.0925,0.057,PI/2)}
 {for(const x of [-0.123,0.123])r('grigio',0.21,0.095,0.022,0.011,x,1.625,0.09)}
 {tubo('gomma',0.007,[[-0.055,0.39,-0.1],[-0.11,0.52,-0.12],[-0.04,0.94,-0.035],[-0.035,1.29,0.025],[0,1.358,0.155],[0,1.358,0.19]])}
}
