// Scatola con gli spigoli arrotondati: stessa forma e stesse coordinate di RoundedBoxGeometry di three (licenza MIT), ma normali e angoli si calcolano una volta sola per numero di segmenti.
// All'avvio se ne costruiscono migliaia: così costano un decimo.
import {BoxGeometry,BufferAttribute,BufferGeometry} from 'three'
const stampi=new Map()
// facce nell'ordine di BoxGeometry: asse della faccia e, per u e v, [asse, asse da ignorare, 1 se la coordinata va rovesciata]
const FACCE=[[0,1,[2,1,0],[1,2,1]],[0,-1,[2,1,1],[1,2,1]],[1,1,[0,2,1],[2,0,0]],[1,-1,[0,2,1],[2,0,1]],[2,1,[0,1,1],[1,0,1]],[2,-1,[0,1,0],[1,0,1]]]
/** normali, segni e angoli di una scatola unitaria con s segmenti per spigolo */
function stampo(s){
 let q=stampi.get(s);if(q)return q
 const L=s*2+1,b=new BoxGeometry(1,1,1,L,L,L),g=b.toNonIndexed(),P=g.attributes.position.array,n=P.length/3,N=new Float32Array(n*3),D=new Int8Array(n*3),A=new Float64Array(n*2),V=new Uint8Array(n*2),F=n/6,m=.5/L,v=[0,0,0]
 for(let i=0;i<n;i++){
  for(let k=0;k<3;k++){const a=P[i*3+k];D[i*3+k]=Math.sign(a);v[k]=a-Math.sign(a)*m}
  const l=Math.hypot(...v)||1;for(let k=0;k<3;k++)N[i*3+k]=v[k]/=l
  const [asse,verso,...C]=FACCE[Math.floor(i/F)]
  C.forEach(([u,via],j)=>{const t=[...v];t[via]=0;const h=Math.hypot(...t)||1;A[i*2+j]=1-Math.acos(Math.max(-1,Math.min(1,t[asse]*verso/h)))/(Math.PI/4);V[i*2+j]=Math.sign(t[u])===1?1:0})
 }
 stampi.set(s,q={n,N,D,A,V,F,groups:b.groups});return q
}
export class RoundedBoxGeometry extends BufferGeometry{
 constructor(width=1,height=1,depth=1,segments=2,radius=.1){
  super();radius=Math.min(width/2,height/2,depth/2,radius);this.type='RoundedBoxGeometry';this.parameters={width,height,depth,segments,radius}
  if(!segments){const b=new BoxGeometry(1,1,1);this.setIndex(b.index);for(const k in b.attributes)this.setAttribute(k,b.attributes[k]);this.groups=b.groups;return}
  const {n,N,D,A,V,F,groups}=stampo(segments),S=[width,height,depth],B=S.map(v=>v/2-radius),P=new Float32Array(n*3),U=new Float32Array(n*2),arco=Math.PI*radius/2
  for(let i=0;i<n*3;i+=3){P[i]=B[0]*D[i]+N[i]*radius;P[i+1]=B[1]*D[i+1]+N[i+1]*radius;P[i+2]=B[2]*D[i+2]+N[i+2]*radius}
  for(let f=0;f<6;f++)for(let j=0;j<2;j++){
   const [asse,,giro]=FACCE[f][j+2],c=Math.max(S[asse]-2*radius,0),q=.5*arco/(arco+c),l=c/(arco+c)
   for(let i=f*F*2+j,z=(f+1)*F*2;i<z;i+=2){const t=V[i]?A[i]*q:l+q+q*(1-A[i]);U[i]=giro?1-t:t}
  }
  this.setAttribute('position',new BufferAttribute(P,3));this.setAttribute('normal',new BufferAttribute(N.slice(),3));this.setAttribute('uv',new BufferAttribute(U,2));for(const g of groups)this.addGroup(g.start,g.count,g.materialIndex)
 }
 /** la copia non ricostruisce una scatola da buttare, come farebbe quella di three */
 clone(){return new BufferGeometry().copy(this)}
}
