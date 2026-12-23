// scaletta_piscina · codice scritto da Qwen (qwen2.5-coder) in locale su misure di Claude, una parte alla volta
export function scaletta_piscina(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {for(const x of [-0.25,0.25]) tubo('inox',0.021,[[x,0.02,-0.55],[x,0.62,-0.5],[x,0.82,-0.25],[x,0.62,0.02],[x,0,0.06],[x,-1.3,0.06]])}
 {for(const y of [-0.25, -0.55, -0.85, -1.15]) r('inox', 0.5, 0.03, 0.09, 0.01, 0, y, 0.06)}
 {for(const x of [-0.25,0.25])c('acciaio',0.045,0.02,x,0.01,-0.55);for(const x of [-0.25,0.25])for(const y of [-0.35,-1.05])r('gomma',0.05,0.05,0.06,0.012,x,y,0.005);}
}
