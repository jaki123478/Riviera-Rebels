// rastrelliera_bici · codice scritto da DeepSeek (deepseek-coder) in locale su misure di Claude, una parte alla volta
export function rastrelliera_bici(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {r('acciaio',3,0.05,0.16,0.015,0,0.025,0)}
 {for(let i=0;i<=5;i++){const x=-1.1+i*0.44;tubo('inox',0.022,[[x,0.05,-0.25],[x,0.6,-0.24],[x,0.8,0],[x,0.6,0.24],[x,0.05,0.25]])}}
 {for(let i=0;i<=5;i++){const x=-1.1+i*0.44;for(const z of [-0.25,0.25])c('acciaio',0.05,0.05,x,0.025,z)}}
 {for(const x of [-1.42,1.42]) {
  r('plastica',0.12,1.05,0.14,0.03,x,0.525,0);
  r('blu',0.08,0.3,0.01,0.01,x,0.85,0.073);
}}
}
