// quadro_elettrico · codice scritto da Qwen (qwen2.5-coder) in locale su misure di Claude, una parte alla volta
export function quadro_elettrico(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {r('grigio',0.7,0.1,0.35,0.03,0,0.05,0)}
 {c('acciaio', 0.02, 1.1, 0, 0.55, 0)}
 {asta('inox', 0.015, [-0.3, 0.8, 0.2], [0.3, 0.8, 0.2])}
 {for(const x of [0])sfera('ottone',0.02,x,0.9,0)}
 {for(const x of [-0.2,0.2])c('acciaio',0.02,0.8,x,0.4,0)}
 {for(const x of [-0.2,0.2])for(const z of [-0.1,0.1])sfera('ottone',0.02,x,0.9,z)}
}
