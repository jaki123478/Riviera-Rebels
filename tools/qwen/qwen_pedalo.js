// pedalo · codice scritto da Qwen (qwen2.5-coder) in locale su misure di Claude, una parte alla volta
export function pedalo(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {for(const x of [-0.62,0.62])r('bianco',0.5,0.38,3.4,0.16,x,0.1,0)}
 {for(const x of [-0.62, 0.62]) {
  r('blu', 0.51, 0.06, 3.3, 0.02, x, 0.16, 0);
  r('bianco', 1.5, 0.07, 1.7, 0.025, 0, 0.33, -0.1);
}}
 {for(const x of [-0.34,0.34])r('blu',0.5,0.09,0.5,0.035,x,0.52,0.35)
for(const x of [-0.34,0.34])r('blu',0.5,0.5,0.08,0.03,x,0.78,0.62)}
 {for(const x of [-0.34,0.34])asta('inox',0.018,[x-0.16,0.62,-0.5],[x+0.16,0.62,-0.5])
for(const x of [-0.34,0.34])r('nero',0.1,0.03,0.12,0.01,x-0.12,0.68,-0.5)
for(const x of [-0.34,0.34])r('nero',0.1,0.03,0.12,0.01,x+0.12,0.56,-0.5)}
 {asta('inox', 0.018, [0, 0.36, -0.3], [0, 0.86, -0.1]);
asta('nero', 0.02, [-0.1, 0.86, -0.1], [0.1, 0.86, -0.1]);}
 {tubo('inox',0.02,[[-0.75,0.36,0.75],[-0.75,1.5,0.7],[-0.7,1.85,0.4],[-0.7,1.85,-0.8]])
tubo('inox',0.02,[[0.75,0.36,0.75],[0.75,1.5,0.7],[0.7,1.85,0.4],[0.7,1.85,-0.8]])
r('tela',1.5,0.03,1.4,0.012,0,1.88,-0.15)}
}
