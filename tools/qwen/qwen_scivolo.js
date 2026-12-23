// scivolo · codice scritto da Qwen (qwen2.5-coder) in locale su misure di Claude, una parte alla volta
export function scivolo(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {for(const x of [-0.28,0.28])asta('verde',0.03,[x,0,1.25],[x,2.3,0.65])
for(const x of [-0.28,0.28])asta('verde',0.03,[x,0,0.25],[x,1.5,0.25])}
 {for(const y of [0.3, 0.6, 0.9, 1.2]) asta('inox', 0.018, [-0.28, y, 1.25 - y * 0.26], [0.28, y, 1.25 - y * 0.26]);}
 {r('rosso',0.62,0.05,0.62,0.015,0,1.5,0.52)}
 {for(const x of [-0.27,0.27])asta('blu',0.03,[x,1.62,0.2],[x,0.42,-1.6])
for(const x of [-0.27,0.27])asta('blu',0.03,[x,0.42,-1.6],[x,0.36,-2.1])}
 {for(const k of [-0.2, -0.1, 0, 0.1, 0.2]) asta('inox', 0.052, [k, 1.5, 0.2], [k, 0.32, -1.6]);
for(const k of [-0.2, -0.1, 0, 0.1, 0.2]) asta('inox', 0.052, [k, 0.32, -1.6], [k, 0.28, -2.1]);}
}
