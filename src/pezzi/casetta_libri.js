// casetta_libri · codice scritto da Qwen (qwen2.5-coder) in locale su misure di Claude, una parte alla volta
export function casetta_libri(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {r('legno',0.12,0.98,0.12,0.008,0,0.49,0)}
 {r('legno',0.56,0.045,0.36,0.006,0,0.99,0)}
 {for(const x of [-0.265,0.265])r('legno',0.03,0.51,0.36,0.004,x,1.26,0)}
 {r('legno',0.5,0.51,0.025,0.003,0,1.26,-0.1675)}
 {r('legno',0.56,0.03,0.36,0.004,0,1.5,0)}
 {for(const z of [-0.2, -0.15, -0.1, -0.05, 0, 0.05, 0.1, 0.15, 0.2]) 
    asta('rosso', 0.025, [-0.3, 1.505, z], [0, 1.725, z]);}
 {for(const z of [-0.2, -0.15, -0.1, -0.05, 0, 0.05, 0.1, 0.15, 0.2]) 
    asta('rosso', 0.025, [0, 1.725, z], [0.3, 1.505, z]);}
 {r('vetro',0.51,0.47,0.012,0.003,0,1.25,0.18)}
 {for(const x of [-0.245,0.245])r('legno',0.025,0.48,0.025,0.003,x,1.25,0.183)}
 {for(const y of [1.025,1.475])r('legno',0.49,0.025,0.025,0.003,0,y,0.183)}
 {for(const x of [0.215])sfera('ottone',0.018,x,1.25,0.202)}
 {for(const x of [-0.21, -0.14, -0.07, 0, 0.07, 0.14]) r('blu', 0.034, 0.26, 0.19, 0.003, x, 1.1425, 0.045)}
 {for(const x of [-0.175, -0.105, -0.035, 0.035, 0.105, 0.175])r('rosso',0.034,0.22,0.18,0.003,x,1.1225,0.05)}
 {r('legno',0.44,0.09,0.105,0.008,0,0.94,0.1725)}
 {for(const x of [-0.18,-0.12,-0.06,0,0.06,0.12,0.18])sfera('foglia',0.035,x,0.993,0.185)}
}
