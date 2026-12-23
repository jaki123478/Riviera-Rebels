// panchina · codice scritto da DeepSeek (deepseek-coder) in locale su misure di Claude, una parte alla volta; 1 parti rifatte da Qwen
export function panchina(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {for(const x of [-0.85, 0.85]) {
  tubo('ghisa', 0.022, [[x,0,0.24],[x,0.22,0.17],[x,0.43,0.2],[x,0.43,-0.2],[x,0.65,-0.26],[x,0.92,-0.32]]);
  tubo('ghisa', 0.022, [[x,0,-0.3],[x,0.2,-0.2],[x,0.43,-0.12]]);
}}
 {tubo('ghisa',0.02, [[-0.85,0.43,0.2],[-0.85,0.6,0.24],[-0.85,0.66,0.1],[-0.85,0.65,-0.26]]);
tubo('ghisa',0.02, [[0.85,0.43,0.2],[0.85,0.6,0.24],[0.85,0.66,0.1],[0.85,0.65,-0.26]]);}
 {for(const z of [0.16,0.06,-0.04,-0.14])r('legno',1.8,0.03,0.085,0.01,0,0.465,z)}
 {for(const [y,z] of [[0.62,-0.225],[0.74,-0.255],[0.86,-0.285]])r('legno',1.8,0.085,0.03,0.01,0,y,z)}
 {for(const x of [-0.85,0.85])for(const z of [0.16,0.06,-0.04,-0.14])sfera('ottone',0.01,x,0.482,z)}
 {asta('ghisa',0.016,[-0.85,0.2,-0.2],[0.85,0.2,-0.2])}
 {for(const x of [-0.85,0.85])for(const z of [0.24,-0.3])c('ghisa',0.045,0.02,x,0.01,z)}
}
