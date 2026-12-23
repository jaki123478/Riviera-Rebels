// monopattino · codice scritto da Qwen (qwen2.5-coder) in locale su misure di Claude, una parte alla volta
export function monopattino(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {for(const x of [-0.46,0.46])c('gomma',0.11,0.045,x,0.11,0,0.11,PI/2)
for(const x of [-0.46,0.46])c('acciaio',0.06,0.055,x,0.11,0,0.06,PI/2)}
 {r('nero',0.62,0.05,0.17,0.02,-0.05,0.15,0)
r('gomma',0.5,0.01,0.14,0.004,-0.05,0.18,0)}
 {asta('nero',0.026,[0.24,0.16,0],[0.42,0.34,0]);
asta('nero',0.022,[0.46,0.2,0],[0.36,1.12,0]);}
 {asta('nero',0.014,[0.36,1.12,-0.25],[0.36,1.12,0.25]);
for(const z of [-0.21,0.21])c('gomma',0.019,0.11,0.36,1.12,z,0.019,PI/2);}
 {r('verde',0.012,0.36,0.07,0.004,0.38,0.72,0.03);
r('luce',0.04,0.05,0.05,0.012,0.41,1.02,0);}
 {r('nero',0.2,0.014,0.07,0.006,-0.46,0.24,0)
r('rosso',0.02,0.03,0.05,0.006,-0.57,0.24,0)
asta('acciaio',0.009,[-0.1,0.13,0.05],[-0.14,0.01,0.17])}
}
