// Aiutante in secondo piano: riceve le forme pesanti e ne calcola le versioni leggere da lontano (meshoptimizer, licenza MIT). build.mjs lo trasforma in testo per il Worker.
import {MeshoptSimplifier as S} from 'meshoptimizer/simplifier'
export default ''
self.onmessage=async e=>{
 const {n,P,I,errori}=e.data,r=[]
 try{await S.ready;let base=I;for(const [q,resta] of errori){base=S.simplify(base,P,3,Math.ceil(I.length*resta/3)*3,q,['ErrorAbsolute','Permissive','Prune'])[0];r.push(base.slice())}}catch{}
 postMessage({n,r},r.map(q=>q.buffer))
}
