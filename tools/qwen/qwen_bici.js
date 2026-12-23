// bici · codice scritto da Qwen (qwen2.5-coder) in locale su misure di Claude, una parte alla volta; 1 parti mancanti
export function bici(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {for(const x of [-0.52,0.52])anello('gomma',0.33,0.02,x,0.35,0)}
 {for(const x of [-0.52,0.52])anello('inox',0.305,0.011,x,0.35,0)}
 {for(const x of [-0.52, 0.52]) {
  for(let i=0; i<=11; i++) {
    asta('inox', 0.002, [x, 0.35, 0], [x + 0.3 * Math.cos(i * Math.PI / 6), 0.35 + 0.3 * Math.sin(i * Math.PI / 6), 0]);
  }
}}
 {for(const x of [-0.52,0.52])c('acciaio',0.026,0.1,x,0.35,0,0.026,PI/2)}
 {tubo('verde',0.015,[[0.35,0.88,0],[0.39,0.68,0],[0.45,0.5,0],[0.52,0.35,0]])
asta('inox',0.013,[0.35,0.88,0],[0.33,1,0])}
 {tubo('inox',0.011,[[0.16,1.0,-0.29],[0.3,1.02,-0.2],[0.33,1,0],[0.3,1.02,0.2],[0.16,1.0,0.29]])}
 {r('nero',0.26,0.06,0.15,0.025,-0.23,0.95,0);
asta('inox',0.013,[-0.21,0.84,0],[-0.22,0.93,0]);}
 {c('acciaio',0.085,0.01,-0.12,0.31,0.045,0.085,PI/2);
asta('acciaio',0.01,[-0.12,0.31,0.06],[0.02,0.22,0.06]);
r('gomma',0.09,0.022,0.07,0.008,0.02,0.22,0.1);}
 {r('nero',0.36,0.014,0.13,0.006,-0.52,0.75,0);
asta('nero',0.007,[-0.52,0.36,0.06],[-0.56,0.75,0.06]);
asta('acciaio',0.008,[-0.3,0.33,0.04],[-0.36,0.01,0.17]);}
}
