// fontanella · codice scritto da GLM (glm4) in locale su misure di Claude, una parte alla volta
export function fontanella(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {r('pietra',0.5,0.1,0.66,0.02,0,0.05,0.06)}
 {tornito('verde',[[0.17,0.1],[0.17,0.16],[0.12,0.22],[0.1,0.3],[0.095,0.9],[0.12,0.94],[0.12,1],[0.15,1.03],[0.15,1.08],[0.09,1.14],[0.03,1.2]],0,0,-0.08)}
 {tornito('ottone',[[0.02,1.19],[0.045,1.22],[0.05,1.25],[0.035,1.29],[0.001,1.33]],0,0,-0.08)}
 {tubo('ottone',0.013,[[0,0.8,0],[0,0.83,0.08],[0,0.81,0.14],[0,0.76,0.15]])}
 {tornito('verde',[[0.03,0.1],[0.05,0.2],[0.05,0.34],[0.14,0.42],[0.15,0.46],[0.13,0.46],[0.02,0.4]],0,0,0.18)}
 {for(let i=0;i<=7;i++){const x1=0.1*cos(i*PI/4);const y1=0.32;const z1=-0.08+0.1*sin(i*PI/4);const x2=0.097*cos(i*PI/4);const y2=0.88;const z2=-0.08+0.097*sin(i*PI/4);asta('verde',0.008,[[x1,y1,z1],[x2,y2,z2]])}}
 {for(const z of [0.1,0.14,0.18,0.22,0.26])r('ghisa',0.24,0.012,0.02,0.004,0,0.105,z)}
}
