// campana_vetro · codice scritto da Qwen (qwen2.5-coder) in locale su misure di Claude, una parte alla volta
export function campana_vetro(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {r('verde',1.3,0.9,1.3,0.03,0,0.45,0)}
 {for(const x of [-0.2,0.2])c('acciaio',0.02,0.8,x,0.4,0)}
 {for(const x of [-0.2,0.2])for(const z of [-0.1,0.1])sfera('ottone',0.02,x,0.9,z)}
 {asta('inox', 0.015, [-0.3, 0.8, 0.2], [0.3, 0.8, 0.2])}
 {for(const x of [0])anello('ghisa',0.25,0.012,x,0.6,0,PI/2)}
}
