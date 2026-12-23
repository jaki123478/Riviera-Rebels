// cestini · codice scritto da GLM (glm4) in locale su misure di Claude, una parte alla volta; 1 parti rifatte da Qwen
export function cestini(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {for(const x of [-0.48, 0, 0.48])r('plastica',0.42,0.78,0.42,0.04,x,0.47,0)}
 {for(const [m,x] of [['blu',-0.48],['verde',0],['rosso',0.48]])r(m,0.44,0.06,0.44,0.02,x,0.89,0)}
 {for(const x of [-0.48,0,0.48])r('carta',0.2,0.14,0.01,0.004,x,0.6,0.213)}
 {for(const x of [-0.48, 0, 0.48])r('nero',0.26,0.09,0.012,0.02,x,0.78,0.213)}
 {for(const x of [-0.75,0.75])for(const z of [-0.2,0.2])c('acciaio',0.02,1.18,x,0.59,z)}
 {r('acciaio',1.6,0.04,0.52,0.015,0,1.2,0)}
 {for(const z of [-0.2, 0.2]) {
    asta('acciaio', 0.015, [-0.75, 0.07, z], [0.75, 0.07, z]);
}}
 {for(const x of [-0.58,-0.38,-0.1,0.1,0.38,0.58])c('inox',0.01,0.05,x,0.9,-0.22,0.01,0)}
}
