// chiosco_gelati · codice scritto da Qwen (qwen2.5-coder) in locale su misure di Claude, una parte alla volta
export function chiosco_gelati(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {r('bianco',1.7,0.62,0.8,0.06,0,0.82,0);
r('rosso',1.72,0.1,0.82,0.03,0,0.58,0);}
 {r('inox',1.78,0.04,0.88,0.012,0,1.15,0)}
 {for(const x of [-0.6,-0.2,0.2,0.6])for(const z of [-0.18,0.18])c('inox',0.13,0.03,x,1.18,z),sfera('inox',0.035,x,1.22,z)}
 {for(const s of [-1,1])anello('nero',0.33,0.025,-0.4,0.355,s*0.46),c('ottone',0.05,0.06,-0.4,0.355,s*0.46,0.05,PI/2)}
 {for(const s of [-1, 1]) {
  for(let i=0; i<=7; i++) {
    asta('rosso', 0.009, [-0.4, 0.355, s*0.46], [-0.4 + 0.32 * Math.cos(i * Math.PI / 4), 0.355 + 0.32 * Math.sin(i * Math.PI / 4), s*0.46]);
  }
}}
 {asta('acciaio',0.018,[-0.4,0.355,-0.46],[-0.4,0.355,0.46])
for(const z of [-0.25,0.25])asta('acciaio',0.018,[-0.4,0.355,z],[-0.4,0.55,z])
asta('acciaio',0.025,[0.7,0,0],[0.7,0.55,0])}
 {for(const x of [-0.8,0.8])for(const z of [-0.38,0.38])c('ottone',0.014,1.0,x,1.65,z)}
 {for(let i=0;i<=8;i++){r(i%2?'bianco':'rosso',0.222,0.03,1.15,0.01,-0.888+i*0.222,2.16,0)}}
 {for(const s of [-1,1])for(let i=0;i<=8;i++)r(i%2?'bianco':'rosso',0.222,0.16,0.015,0.006,-0.888+i*0.222,2.08,s*0.575)}
 {tubo('ottone',0.016,[[0.85,0.95,-0.3],[1.05,1.02,-0.3],[1.08,1.02,0],[1.05,1.02,0.3],[0.85,0.95,0.3]])}
 {for(const x of [-0.75, 0, 0.75]) r('ottone', 0.02, 0.5, 0.012, 0.004, x, 0.85, 0.402);
for(const y of [0.68, 1.05]) r('ottone', 1.52, 0.016, 0.012, 0.004, 0, y, 0.402);}
 {for(let i=0;i<=4;i++){
    tornito('legno',[[0.004,0],[0.03,0.1]],0.3+i*0.075,1.17,0.36);
    sfera(['bianco','rosso','ottone','bianco','verde'][i],0.032,0.3+i*0.075,1.285,0.36);
}}
}
