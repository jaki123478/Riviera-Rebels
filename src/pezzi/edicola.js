// edicola · codice scritto da Qwen (qwen2.5-coder) in locale su misure di Claude, una parte alla volta
export function edicola(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {r('pietra',2.7,0.14,2.1,0.02,0,0.07,0)}
 {for(const x of [-1.2,1.2])for(const z of [-0.9,0.9])r('verde',0.1,2.2,0.1,0.015,x,1.24,z)}
 {r('verde',2.4,2.1,0.05,0.01,0,1.2,-0.9)
for(const x of [-1.2,1.2])r('verde',0.05,2.1,1.8,0.01,x,1.2,0)}
 {r('verde',2.4,0.8,0.05,0.01,0,0.54,0.9);
r('legno',2.44,0.05,0.5,0.012,0,0.97,0.95);}
 {for(const x of [-0.8,0,0.8])r('ottone',0.68,0.03,0.012,0.005,x,0.85,0.93),r('ottone',0.68,0.03,0.012,0.005,x,0.25,0.93)}
 {for(let i=0;i<10;i++){const x=-1.03+i*0.23;r(['rosso','blu','carta','bianco','verde'][i%5],0.19,0.012,0.27,0.003,x,1.0,1.02)}}
 {for(const y of [1.3, 1.62, 1.94]) {
  for(let i=0; i<=9; i++) {
    const material = ['carta','rosso','bianco','blu','ottone'][(i*2+Math.round(y*10))%5];
    const x = -1.03 + i * 0.23;
    const z = -0.85;
    r(material, 0.19, 0.26, 0.012, 0.003, x, y, z);
  }
}}
 {r('verde',2.9,0.12,2.3,0.03,0,2.38,0);
r('ottone',2.94,0.03,2.34,0.01,0,2.31,0);}
 {r('verde',2.3,0.16,1.7,0.07,0,2.51,0);
r('verde',1.5,0.16,1.0,0.07,0,2.65,0);}
 {tornito('ottone',[[0.07,2.7],[0.05,2.76],[0.09,2.84],[0.04,2.92],[0.001,3.02]],0,0,0)}
 {r('luce',2.1,0.02,0.06,0.008,0,2.29,0.8)}
 {r('bianco',1.7,0.24,0.04,0.012,0,2.2,1.13);
for(const x of [-0.8,0.8])asta('ottone',0.01,[x,2.36,1.13],[x,2.3,1.13]);}
}
