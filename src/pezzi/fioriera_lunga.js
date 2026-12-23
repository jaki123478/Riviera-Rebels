// fioriera_lunga · codice scritto da GLM (glm4) in locale su misure di Claude, una parte alla volta; 1 parti rifatte da Qwen
export function fioriera_lunga(K){const {b,r,c,s,asta,tubo,anello,tornito,PI,sin,cos}=K,{round}=Math,sfera=s
 {for(const x of [-0.62,0.62])for(const z of [-0.145,0.145])r('terra',0.18,0.065,0.095,0.012,x,0.0325,z)}
 {r('terra',1.48,0.075,0.39,0.022,0,0.095,0)}
 {r('terra',1.52,0.29,0.42,0.032,0,0.265,0)}
 {r('terra',1.56,0.035,0.45,0.015,0,0.365,0)}
 {for(const z of [-0.2175,0.2175])r('terra',1.6,0.065,0.045,0.015,0,0.42,z)}
 {for(const x of [-0.7775,0.7775])r('terra',0.045,0.065,0.41,0.015,x,0.42,0)}
 {r('terra',1.515,0.033,0.395,0.009,0,0.4215,0)}
 {for(const x of [-0.63,-0.42,-0.21,0,0.21,0.42,0.63])for(const z of [-0.075,0.075])sfera('foglia',0.126,x,0.51,z)}
 {for(const x of [-0.66,-0.59,-0.48,-0.41,0.41,0.48,0.59,0.66])for(const z of [-0.06,0.06])asta('verde',0.005,[x,0.52,z],[x*1.04,0.79,z*1.5])}
 {for(const x of [-0.66,-0.59,-0.48,-0.41,0.41,0.48,0.59,0.66])for(const z of [-0.06,0.06])asta('blu',0.018,[x*1.04,0.75,z*1.5],[x*1.04,0.832,z*1.5])}
 {for(const x of [-0.27,-0.14,0,0.14,0.27])for(const z of [-0.08,0.08])sfera('foglia',0.095,x,0.595,z)}
 {for(const x of [-0.27,-0.14,0,0.14,0.27])for(const z of [-0.08,0.08])sfera('rosso',0.054,x,0.702,z)}
 {for(const x of [-0.27,-0.14,0,0.14,0.27])for(const z of [-0.08,0.08])sfera('rosso',0.034,x+0.036,0.73,z+0.025)}
}
