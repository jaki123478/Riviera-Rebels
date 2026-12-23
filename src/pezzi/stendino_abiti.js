// stendino_abiti · codice scritto da DeepSeek (deepseek-coder) in locale su misure di Claude, una parte alla volta; 1 parti rifatte da Qwen
export function stendino_abiti(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {for(const x of [-0.67,0.67])for(const z of [-0.21,0.21])c('gomma',0.045,0.035,x,0.045,z,0.045,0,Math.PI/2)}
 {for(const x of [-0.67,0.67])for(const z of [-0.21,0.21])c('inox',0.012,0.07,x,0.09,z)}
 {for(const x of [-0.67,0.67])c('inox',0.02,0.55,x,0.125,0,0.02,PI/2)}
 {for(const x of [-0.67,0.67])c('inox',0.022,1.505,x,0.8775,0)}
 {c('inox',0.02,1.5,0,1.63,0,0.02,0,PI/2)}
 {r('legno',1.38,0.035,0.49,0.008,0,0.16,0)}
 {for(const x of [-0.54, -0.42, -0.3, -0.18, -0.06, 0.06, 0.18, 0.3, 0.42, 0.54]) {
  tubo('inox', 0.005, [[x,1.49,0],[x,1.59,0],[x,1.62,0.025],[x,1.645,0],[x,1.62,-0.025]]);
}}
 {for(const x of [-0.54, -0.42, -0.3, -0.18, -0.06, 0.06, 0.18, 0.3, 0.42, 0.54]) {
  tubo('legno', 0.012, [[x,1.4,-0.21],[x,1.5,0],[x,1.4,0.21]]);
}}
 {for(const x of [-0.54,0.06])r('bianco',0.075,0.68,0.43,0.035,x,1.095,0)}
 {for(const x of [-0.42,0.18])r('blu',0.105,0.8,0.47,0.05,x,1.035,0)}
 {for(const x of [-0.3,0.3])r('rosso',0.075,0.68,0.43,0.035,x,1.095,0)}
 {for(const x of [-0.18,0.42])r('nero',0.105,0.81,0.48,0.05,x,1.03,0)}
 {for(const x of [-0.06,0.54])r('verde',0.08,0.7,0.44,0.038,x,1.085,0)}
 {for(const x of [-0.32,0.32])r('tela',0.42,0.285,0.2,0.035,x,0.32,0)}
 {for(const x of [-0.32,0.32])for(const z of [-0.07,0.07])tubo('nero',0.012,[[x-0.1,0.45,z],[x-0.09,0.54,z],[x,0.585,z],[x+0.09,0.54,z],[x+0.1,0.45,z]])}
}
