// traccia · linea chiusa e liscia da pochi punti guida (Catmull-Rom), con punti a distanza uguale. Scritta da Claude dopo quattro tentativi di Qwen
export function traccia(C,passo){
 const m=C.length,F=[],M=40;for(let j=0;j<m;j++){const [a,b,c,d]=[-1,0,1,2].map(i=>C[(j+i+m)%m]);for(let h=0;h<M;h++){const u=h/M;F.push([0,1,2].map(i=>.5*(2*b[i]+(c[i]-a[i])*u+(2*a[i]-5*b[i]+4*c[i]-d[i])*u*u+(3*b[i]-a[i]-3*c[i]+d[i])*u*u*u)))}}
 const N=F.length,D=F.map((p,i)=>{const q=F[(i+1)%N];return Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])}),tot=D.reduce((a,b)=>a+b,0),n=Math.round(tot/passo),P=[];let i=0,s=0
 for(let k=0;k<n;k++){const v=k*tot/n;while(s+D[i]<v&&i<N-1)s+=D[i++];const q=(v-s)/D[i],a=F[i],b=F[(i+1)%N];P.push([0,1,2].map(c=>a[c]+(b[c]-a[c])*q))}
 return P
}
