// orologio_strada · codice scritto da Qwen (qwen2.5-coder) in locale su misure di Claude, una parte alla volta
export function orologio_strada(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {tornito('ghisa',[[0.24,0],[0.24,0.06],[0.2,0.1],[0.17,0.16],[0.17,0.42],[0.13,0.5],[0.15,0.55],[0.09,0.66],[0.001,0.67]],0,0,0)}
 {c('ghisa', 0.055, 2.6, 0, 1.95, 0)}
 {for(let i=0;i<=7;i++){asta('ghisa',0.011,[0.055*Math.cos(i*Math.PI/4),0.7,0.055*Math.sin(i*Math.PI/4)],[0.055*Math.cos(i*Math.PI/4),3.1,0.055*Math.sin(i*Math.PI/4)])}}
 {for(const y of [1.2,2.2,3.15])anello('ottone',0.068,0.014,0,y,0,PI/2)}
 {for(const s of [-1,1]) tubo('ghisa',0.014,[[s*0.06,2.85,0],[s*0.22,2.95,0],[s*0.26,3.12,0],[s*0.16,3.22,0]])}
 {c('nero',0.36,0.2,0,3.6,0,0.36,PI/2)}
 {for(const s of [-1,1])c('bianco',0.32,0.012,0,3.6,s*0.103,0.32,PI/2)}
 {for(const s of [-1,1]) anello('ottone',0.335,0.02,0,3.6,s*0.105)}
 {for(const s of [-1, 1]) for(let i=0; i<=11; i++) sfera('nero', 0.014, 0.27 * Math.sin(i * Math.PI / 6), 3.6 + 0.27 * Math.cos(i * Math.PI / 6), s * 0.112);}
 {for(const s of [-1,1]) {
  asta('nero', 0.009, [0, 3.6, s * 0.118], [s * 0.13, 3.69, s * 0.118]);
  asta('nero', 0.006, [0, 3.6, s * 0.122], [s * -0.05, 3.83, s * 0.122]);
}}
 {tornito('ghisa',[[0.1,3.94],[0.1,3.99],[0.05,4.03],[0.06,4.08],[0.001,4.16]],0,0,0)}
}
