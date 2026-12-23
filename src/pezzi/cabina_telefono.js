// cabina_telefono · codice scritto da Qwen (qwen2.5-coder) in locale su misure di Claude, una parte alla volta
export function cabina_telefono(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {for(const x of [-0.45,0.45])for(const z of [-0.45,0.45])r('rosso',0.07,2.3,0.07,0.012,x,1.18,z)}
 {r('ghisa',1.02,0.06,1.02,0.015,0,0.03,0);
r('rosso',1.04,0.22,1.04,0.03,0,2.36,0);
r('nero',0.94,0.06,0.94,0.025,0,2.5,0);}
 {for(const x of [-0.45,0.45])r('vetro',0.01,1.96,0.83,0.003,x,1.24,0);r('vetro',0.83,1.96,0.01,0.003,0,1.24,-0.45)}
 {for(const x of [-0.45, 0.45]) for(const y of [0.22, 0.75, 1.24, 1.73]) r('rosso', 0.03, 0.035, 0.84, 0.006, x, y, 0)}
 {for(const y of [0.22,0.75,1.24,1.73])r('rosso',0.84,0.035,0.03,0.006,0,y,-0.45)}
 {for(const z of [-0.53,0.53])r('luce',0.72,0.13,0.012,0.004,0,2.36,z)}
 {r('acciaio',0.3,0.46,0.14,0.02,0.05,1.36,-0.36);
r('nero',0.13,0.09,0.01,0.003,0.09,1.5,-0.285);
r('plastica',0.42,0.03,0.24,0.01,0.02,1.02,-0.31);}
 {for(let i=0;i<=2;i++){
  for(let j=0;j<=3;j++){
    r('inox',0.024,0.02,0.012,0.004,0.05+i*0.036,1.39-j*0.032,-0.284);
  }
}}
 {r('nero',0.045,0.22,0.05,0.018,-0.05,1.44,-0.265);
tubo('inox',0.006,[[-0.05,1.33,-0.26],[-0.06,1.12,-0.2],[0.02,1.08,-0.2],[0.03,1.2,-0.29]]);}
}
