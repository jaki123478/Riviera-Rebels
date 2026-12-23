// vaso_bouganville · codice scritto da Qwen (qwen2.5-coder) in locale su misure di Claude, una parte alla volta
export function vaso_bouganville(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {tornito('blu',[[0.18,0],[0.19,0.025],[0.19,0.07],[0.215,0.18],[0.26,0.48],[0.27,0.58],[0.25,0.62],[0.225,0.62],[0.222,0.56],[0.001,0.56]],0,0,0)}
 {for(const x of [0])anello('blu',0.263,0.018,x,0.6,0,PI/2)}
 {for(const x of [0])anello('bianco',0.256,0.006,x,0.46,0,PI/2)}
 {c('terra', 0.223, 0.026, 0, 0.57, 0)}
 {for(const x of [-1,0,1])asta('legno',0.012,[x*0.13,0.55,0],[x*0.29,2.01,0])}
 {for(const y of [0.83, 1.18, 1.53, 1.88]) asta('legno', 0.008, [-0.31, y, 0.014], [0.31, y, 0.014]);}
 {tubo('legno', 0.019, [[0,0.57,0],[0.08,0.82,0.02],[-0.06,1.12,0.01],[0.05,1.49,0.02],[-0.04,1.82,0.01],[0,2.02,0]])}
 {for(const x of [-0.16, 0, 0.16]) {
  for(const y of [0.85, 1.07, 1.29, 1.51]) {
    sfera('foglia', 0.135, x, y, 0.045);
  }
}}
 {for(const x of [-0.25,0,0.25])for(const y of [1.7,1.9])sfera('foglia',0.15,x,y,0)}
 {for(const x of [-0.23, 0, 0.23]) {
  for(const y of [1.03, 1.34, 1.65, 1.88]) {
    sfera('rosso', 0.085, x, y, 0.16);
  }
}}
 {for(const x of [-0.19, 0.04, 0.27]) {
  for(const y of [1.07, 1.38, 1.69, 1.92]) {
    sfera('rosso', 0.054, x, y, 0.218);
  }
}}
 {for(const x of [-0.19, 0.04, 0.27]) {
  for(const y of [1.07, 1.38, 1.69, 1.92]) {
    sfera('bianco', 0.009, x, y, 0.271);
  }
}}
 {for(const x of [-0.24,0,0.24])sfera('rosso',0.085,x,2.015,0.035)}
 {for(const x of [-0.24, 0, 0.24]) {
  for(const y of [1.68, 1.9]) {
    sfera('foglia', 0.15, x, y, -0.15);
  }
}}
 {for(const x of [0])sfera('rosso',0.075,x,1.55,0.225)}
}
