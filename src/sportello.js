// Sportello per le auto che nel modello non ce l'hanno: la fiancata viene tagliata di netto lungo la porta e il pezzo
// passa a un gruppo sui cardini. Da chiuso l'auto è identica a prima. Si fa una volta sola, quando qualcuno sale.
import * as T from 'three'
const v=new T.Vector3()
/** false se l'oggetto o un gruppo sopra di lui è nascosto (l'abitacolo si vede solo da dentro) o è una persona */
const visto=(o,root)=>{for(let q=o;q&&q!==root;q=q.parent)if(!q.visible||q.userData.persona)return false;return true}
/** ingombro della fiancata davanti al sedile: {hw, basso (soglia), alto} misurati sulla carrozzeria */
export function fianco(root,zs){
 const inv=new T.Matrix4(),M=new T.Matrix4();root.updateMatrixWorld(true);inv.copy(root.matrixWorld).invert();let hw=0;const conta=new Map()
 root.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||o.material?.blending===T.AdditiveBlending||!visto(o,root))return
  const P=o.geometry?.attributes?.position;if(!P)return;M.multiplyMatrices(inv,o.matrixWorld);for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(M);if(v.x<-.5&&v.x>-1.25&&v.y>.42&&v.y<.72&&v.z>zs-.35&&v.z<zs+.35){hw=Math.max(hw,-v.x);const k=Math.round(v.x*50);conta.set(k,(conta.get(k)||0)+1)}}})
 return hw||.92
}
/** taglia i triangoli con un piano (asse, segno, valore nelle coordinate dell'auto): tiene la parte dentro, mette il resto in fuori */
function taglia(tri,d,fuori){
 const dentro=[];for(const t of tri){
  const s=t.map(d),n=s.filter(x=>x>=0).length;if(n===3){dentro.push(t);continue}if(!n){fuori.push(t);continue}
  const A=[],B=[];for(let i=0;i<3;i++){const j=(i+1)%3,a=t[i],b=t[j],x=s[i],y=s[j];(x>=0?A:B).push(a);if((x>=0)!==(y>=0)){const k=x/(x-y),m=a.map((q,c)=>q+(b[c]-q)*k);A.push(m);B.push(m)}}
  for(const [P,out] of [[A,dentro],[B,fuori]])for(let i=2;i<P.length;i++)out.push([P[0],P[i-1],P[i]])
 }return dentro
}
/** stacca lo sportello: q={hw,sz (sedile),tetto,dietro (lunghezza dietro al sedile)}; lato -1 guida, 1 passeggero */
export function sportello(root,q,lato=-1){
 const nome=lato<0?'door_l':'door_r';let g=root.getObjectByName(nome);if(g)return g
 const z0=q.sz-.84,z1=q.sz+(q.dietro??.34),y0=.27,y1=q.tetto-.1,cardine=new T.Vector3(lato*(q.hw-.04),0,z0)
 g=new T.Group();g.name=nome;g.position.copy(cardine);g.userData.fatto=1
 root.updateMatrixWorld(true);const inv=new T.Matrix4().copy(root.matrixWorld).invert(),M=new T.Matrix4(),lista=[],buio=new T.MeshStandardMaterial({color:0x17181a,roughness:.85,side:T.BackSide})
 root.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||o.material?.blending===T.AdditiveBlending||!o.geometry?.attributes?.position||!visto(o,root))return;for(let p=o;p&&p!==root;p=p.parent)if(p.name.startsWith('door_'))return;lista.push(o)})
 if(!lista.length)return null
 for(const o of lista){
  M.multiplyMatrices(inv,o.matrixWorld);const geo=o.geometry;geo.computeBoundingBox();const b=geo.boundingBox.clone().applyMatrix4(M);if(lato<0?b.min.x>-q.hw+.2:b.max.x<q.hw-.2)continue;if(b.max.z<z0||b.min.z>z1||b.max.y<y0)continue
  const nomi=Object.keys(geo.attributes).filter(n=>!/^(skin|morph)/.test(n)),A=nomi.map(n=>geo.attributes[n]),off=[];let W=3;for(const a of A){off.push(W);W+=a.itemSize}
  const I=geo.index,n=I?I.count:geo.attributes.position.count,leggi=i=>{const r=new Array(W);v.fromBufferAttribute(geo.attributes.position,i).applyMatrix4(M);r[0]=v.x*lato;r[1]=v.y;r[2]=v.z;A.forEach((a,k)=>{for(let c=0;c<a.itemSize;c++)r[off[k]+c]=a.getComponent(i,c)});return r}
  const gruppi=geo.groups.length&&Array.isArray(o.material)?geo.groups:[{start:0,count:n,materialIndex:0}],resto=[],pezzi=[]
  // limite interno: fiancata sotto la cintura, montante del vetro sopra
  const limite=r=>r[0]-(r[1]<q.cintura?q.hw-.2:q.hw-.2-(r[1]-q.cintura)*.75)
  for(const gr of gruppi){const fuori=[],tri=[];for(let i=gr.start;i<gr.start+gr.count&&i<n;i+=3){const t=[0,1,2].map(k=>leggi(I?I.getX(i+k):i+k)),z=t.map(r=>r[2]),x=Math.max(t[0][0],t[1][0],t[2][0]);if(x<q.hw-.75||Math.max(...z)<z0||Math.min(...z)>z1)fuori.push(t);else tri.push(t)}
   let D=taglia(tri,r=>r[2]-z0,fuori);D=taglia(D,r=>z1-r[2],fuori);D=taglia(D,r=>r[1]-y0,fuori);D=taglia(D,r=>y1-r[1],fuori);D=D.filter(t=>(limite(t[0])+limite(t[1])+limite(t[2]))/3>-.03||(fuori.push(t),false));resto.push(fuori);pezzi.push(D)}
  if(!pezzi.some(D=>D.length))continue
  const crea=L=>{const G=new T.BufferGeometry(),tot=L.reduce((s,l)=>s+l.length*3,0),arr=A.map(a=>new Float32Array(tot*a.itemSize));let p=0;L.forEach((l,m)=>{if(L.length>1)G.addGroup(p,l.length*3,gruppi[m].materialIndex);for(const t of l)for(const r of t){A.forEach((a,k)=>{for(let c=0;c<a.itemSize;c++)arr[k][p*a.itemSize+c]=r[off[k]+c]});p++}});nomi.forEach((n,k)=>G.setAttribute(n,new T.BufferAttribute(arr[k],A[k].itemSize)));return G}
  const m=new T.Mesh(crea(pezzi),o.material);m.name=o.name+'_porta';m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;m.renderOrder=o.renderOrder;m.applyMatrix4(new T.Matrix4().makeTranslation(-cardine.x,0,-cardine.z).multiply(M));g.add(m)
  if([].concat(o.material).every(x=>!x.transparent&&x.side===T.FrontSide)){const d=new T.Mesh(m.geometry,buio);d.matrix.copy(m.matrix);d.matrix.decompose(d.position,d.quaternion,d.scale);g.add(d)}
  o.geometry=crea(resto)
 }
 root.add(g);return g
}
