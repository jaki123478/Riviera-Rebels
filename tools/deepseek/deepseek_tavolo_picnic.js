// tavolo_picnic · codice scritto da DeepSeek (deepseek-coder) in locale su misure di Claude, una parte alla volta
export function tavolo_picnic(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {for(const z of [-0.3,-0.15,0,0.15,0.3])r('legno',1.8,0.04,0.135,0.012,0,0.75,z)}
 {for(const z of [-0.78, -0.64, 0.64, 0.78])r('legno',1.8,0.04,0.13,0.012,0,0.45,z)}
 {for(const x of [-0.65,0.65])asta('legno',0.035,[x,0,-0.72],[x,0.72,-0.2]);for(const x of [-0.65,0.65])asta('legno',0.035,[x,0,0.72],[x,0.72,0.2]);}
 {for(const x of [-0.65, 0.65]) {
  asta('legno', 0.032, [x, 0.41, -0.82], [x, 0.41, 0.82]);
}}
}
