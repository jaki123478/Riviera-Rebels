// Immagini compresse dentro la scheda video (S3TC, come nei giochi per console): da 4 a 8 volte meno memoria.
// Un'immagine già a riposo (sonno.js) viene ridotta in blocchi 4x4 da aiutanti a parte e sostituita sulla scheda senza che Three se ne accorga.
// Se il browser non le conosce, o se l'immagine torna a cambiare, resta tutto come prima.

/** un livello RGBA in blocchi: 8 byte per blocco, 16 se c'è trasparenza. Funzione senza legami con l'esterno: gira anche negli aiutanti */
export function blocchi(d,w,h,alfa){
 const bw=Math.max(1,w+3>>2),bh=Math.max(1,h+3>>2),out=new Uint8Array(bw*bh*(alfa?16:8)),R=new Float32Array(16),G=new Float32Array(16),B=new Float32Array(16),A=new Uint8Array(16),I=new Uint8Array(16),MAP=[1,3,2,0];let o=0
 const q5=v=>v<=0?0:v>=255?31:v*31/255+.5|0,q6=v=>v<=0?0:v>=255?63:v*63/255+.5|0
 for(let by=0;by<bh;by++)for(let bx=0;bx<bw;bx++){
  let mr=0,mg=0,mb=0,a0=0,a1=255
  for(let j=0,n=0;j<4;j++){const y=Math.min(h-1,by*4+j)*w;for(let i=0;i<4;i++,n++){const k=(y+Math.min(w-1,bx*4+i))*4;mr+=R[n]=d[k];mg+=G[n]=d[k+1];mb+=B[n]=d[k+2];const a=A[n]=d[k+3];if(a>a0)a0=a;if(a<a1)a1=a}}
  if(alfa){
   out[o]=a0;out[o+1]=a1;let bits=0,nb=0,p=o+2;const s=a0>a1?7/(a0-a1):0
   for(let n=0;n<16;n++){let i=0;if(s){const t=(A[n]-a1)*s+.5|0;i=t===7?0:t===0?1:8-t}bits|=i<<nb;nb+=3;while(nb>=8){out[p++]=bits&255;bits>>>=8;nb-=8}}
   o+=8}
  mr/=16;mg/=16;mb/=16;let rr=0,rg=0,rb=0,gg=0,gb=0,bb=0
  for(let n=0;n<16;n++){const r=R[n]-mr,g=G[n]-mg,b=B[n]-mb;rr+=r*r;rg+=r*g;rb+=r*b;gg+=g*g;gb+=g*b;bb+=b*b}
  let c0,c1,tutti=0
  if(rr+gg+bb<8){c0=c1=q5(mr)<<11|q6(mg)<<5|q5(mb)}
  else{
   // direzione principale dei colori del blocco, estremi, poi una correzione ai minimi quadrati
   let x=rr>=gg&&rr>=bb?1:.4,y=gg>rr&&gg>=bb?1:.6,z=bb>rr&&bb>gg?1:.3;for(let k=0;k<5;k++){const X=rr*x+rg*y+rb*z,Y=rg*x+gg*y+gb*z,Z=rb*x+gb*y+bb*z,m=Math.max(Math.abs(X),Math.abs(Y),Math.abs(Z))||1;x=X/m;y=Y/m;z=Z/m}
   const l=x*x+y*y+z*z||1;let lo=1e9,hi=-1e9;for(let n=0;n<16;n++){const t=((R[n]-mr)*x+(G[n]-mg)*y+(B[n]-mb)*z)/l;if(t<lo)lo=t;if(t>hi)hi=t}
   const m=(hi-lo)/24;hi-=m;lo+=m;let r0=mr+x*hi,g0=mg+y*hi,b0=mb+z*hi,r1=mr+x*lo,g1=mg+y*lo,b1=mb+z*lo
   for(let giro=0;giro<2;giro++){
    c0=q5(r0)<<11|q6(g0)<<5|q5(b0);c1=q5(r1)<<11|q6(g1)<<5|q5(b1);if(c0===c1)break;if(c0<c1){const t=c0;c0=c1;c1=t}
    const pr=(c0>>11)*255/31,pg=(c0>>5&63)*255/63,pb=(c0&31)*255/31,sr=(c1>>11)*255/31,sg=(c1>>5&63)*255/63,sb=(c1&31)*255/31,dr=pr-sr,dg=pg-sg,db=pb-sb,L=3/(dr*dr+dg*dg+db*db)
    let aa=0,ab=0,b2=0,ar=0,ag=0,az=0,br=0,bg=0,bz=0
    for(let n=0;n<16;n++){let t=((R[n]-sr)*dr+(G[n]-sg)*dg+(B[n]-sb)*db)*L+.5|0;if(t<0)t=0;else if(t>3)t=3;I[n]=t;if(!giro){const u=t/3,v=1-u;aa+=u*u;ab+=u*v;b2+=v*v;ar+=u*R[n];ag+=u*G[n];az+=u*B[n];br+=v*R[n];bg+=v*G[n];bz+=v*B[n]}}
    tutti=1;if(giro)break;const D=aa*b2-ab*ab;if(Math.abs(D)<1e-3)break
    r0=(ar*b2-br*ab)/D;g0=(ag*b2-bg*ab)/D;b0=(az*b2-bz*ab)/D;r1=(br*aa-ar*ab)/D;g1=(bg*aa-ag*ab)/D;b1=(bz*aa-az*ab)/D}
   if(c0===c1)tutti=0}
  out[o]=c0&255;out[o+1]=c0>>8;out[o+2]=c1&255;out[o+3]=c1>>8
  if(tutti)for(let j=0;j<4;j++)out[o+4+j]=MAP[I[j*4]]|MAP[I[j*4+1]]<<2|MAP[I[j*4+2]]<<4|MAP[I[j*4+3]]<<6
  o+=8}
 return out
}
/** metà misura; i colori si mediano alla luce vera e quelli trasparenti non sporcano i bordi. Anche questa gira da sola */
export function meta(d,w,h,luce,alfa){
 const W=Math.max(1,w>>1),H=Math.max(1,h>>1),o=new Uint8ClampedArray(W*H*4)
 for(let y=0;y<H;y++){const y0=y*2*w,y1=Math.min(h-1,y*2+1)*w;for(let x=0;x<W;x++){const x0=x*2,x1=Math.min(w-1,x0+1),K=[(y0+x0)*4,(y0+x1)*4,(y1+x0)*4,(y1+x1)*4],q=(y*W+x)*4
  let r=0,g=0,b=0,a=0,p=0;for(let i=0;i<4;i++){const k=K[i],e=alfa?d[k+3]:255,R=d[k],G=d[k+1],B=d[k+2];a+=e;p+=e;if(luce){r+=R*R*e;g+=G*G*e;b+=B*B*e}else{r+=R*e;g+=G*e;b+=B*e}}
  if(p){r/=p;g/=p;b/=p;if(luce){r=Math.sqrt(r);g=Math.sqrt(g);b=Math.sqrt(b)}}o[q]=r;o[q+1]=g;o[q+2]=b;o[q+3]=alfa?a/4:255}}
 return o
}
function aiutante(blocchi,meta){onmessage=async e=>{const {n,blob,w,h,gira,luce,livelli}=e.data;try{
 const b=await createImageBitmap(blob,{imageOrientation:gira?'flipY':'none',premultiplyAlpha:'none',colorSpaceConversion:'none'}),c=new OffscreenCanvas(w,h),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(b,0,0,w,h);b.close();let d=x.getImageData(0,0,w,h).data;c.width=c.height=1
 let alfa=false;for(let i=3;i<d.length;i+=4)if(d[i]<250){alfa=true;break}
 const L=[[d,w,h]];for(let i=1;i<livelli;i++){const [p,a,k]=L[i-1];L.push([meta(p,a,k,luce,alfa),Math.max(1,a>>1),Math.max(1,k>>1)])}
 // dove è tutto trasparente il colore si prende dal livello più piccolo: niente aloni scuri attorno ai ritagli
 if(alfa)for(let i=L.length-2;i>=0;i--){const [p,a,k]=L[i],[q,A,K]=L[i+1];for(let y=0;y<k;y++)for(let X=0;X<a;X++){const j=(y*a+X)*4;if(p[j+3]<3){const m=(Math.min(K-1,y>>1)*A+Math.min(A-1,X>>1))*4;p[j]=q[m];p[j+1]=q[m+1];p[j+2]=q[m+2]}}}
 const dati=L.map(([p,a,k])=>blocchi(p,a,k,alfa));postMessage({n,alfa,dati},dati.map(q=>q.buffer))}catch(x){postMessage({n,male:String(x)})}}}

/** gli usi di un'immagine che sopportano la compressione: i rilievi (normalMap) no */
export const USI=['map','emissiveMap','roughnessMap','metalnessMap','aoMap','alphaMap']
/** chiedi(texture, uso) quando l'immagine è già sulla scheda e a riposo; giro() a ogni fotogramma; stretta(texture) = già compressa */
export function tessere(renderer){
 const gl=renderer.getContext(),A=gl.getExtension('WEBGL_compressed_texture_s3tc'),S=gl.getExtension('WEBGL_compressed_texture_s3tc_srgb'),niente={chiedi:()=>false,giro(){},stretta:()=>false,stato:()=>({fatte:0})}
 if(!A||!S||!gl.texStorage2D||typeof OffscreenCanvas==='undefined'||typeof Worker==='undefined')return niente
 const props=renderer.properties,D2=gl.TEXTURE_2D,T0=gl.TEXTURE0,unita=gl.getParameter(gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS),coda=[],pronte=[],inCorso=new Map(),squadra=[],conta={fatte:0,prima:0,dopo:0,allargate:0,scarti:0};let numero=0,spento=false,provata=false
 // Three continua a usare la sua texture: qui si aggancia quella compressa che ne ha preso il posto
 const lega=gl.bindTexture.bind(gl),butta=gl.deleteTexture.bind(gl),attiva=gl.activeTexture.bind(gl),scrive=gl.texSubImage2D.bind(gl),su=[];let u=0
 gl.activeTexture=k=>{u=k-T0;attiva(k)}
 gl.bindTexture=(t,x)=>{if(t===D2)su[u]=x;lega(t,x&&x.gemella||x)}
 gl.deleteTexture=x=>{if(x?.gemella){butta(x.gemella);x.gemella=null}butta(x)}
 gl.texSubImage2D=(...a)=>{const x=su[u];if(a[0]===D2&&x?.gemella?.info)allarga(x);scrive(...a)}
 const GIRO={1000:10497,1001:33071,1002:33648},FILTRO={1003:9728,1004:9984,1005:9986,1006:9729,1007:9985,1008:9987},aniso=gl.getExtension('EXT_texture_filter_anisotropic'),massimo=renderer.capabilities.getMaxAnisotropy()
 const regola=i=>{gl.texParameteri(D2,gl.TEXTURE_WRAP_S,i.s);gl.texParameteri(D2,gl.TEXTURE_WRAP_T,i.t);gl.texParameteri(D2,gl.TEXTURE_MAG_FILTER,i.mag);gl.texParameteri(D2,gl.TEXTURE_MIN_FILTER,i.min);if(aniso&&i.an>1)gl.texParameterf(D2,aniso.TEXTURE_MAX_ANISOTROPY_EXT,i.an)}
 /** l'immagine è cambiata: torna a misura piena, pronta a ricevere il nuovo disegno */
 function allarga(x){const i=x.gemella.info;butta(x.gemella);const n=gl.createTexture();lega(D2,n);gl.texStorage2D(D2,i.livelli,i.luce?gl.SRGB8_ALPHA8:gl.RGBA8,i.w,i.h);regola(i);x.gemella=n;x.basta=1;conta.allargate++}
 function applica({t,x,v,i,alfa,dati}){
  const q=props.get(t);if(q.__webglTexture!==x||q.__version!==v||x.gemella||t.version!==v){conta.scarti++;return}
  const f=i.luce?(alfa?S.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT:S.COMPRESSED_SRGB_S3TC_DXT1_EXT):(alfa?A.COMPRESSED_RGBA_S3TC_DXT5_EXT:A.COMPRESSED_RGB_S3TC_DXT1_EXT),n=gl.createTexture(),st=renderer.state
  if(!provata)gl.getError();st.activeTexture(T0+unita-1);lega(D2,n);gl.texStorage2D(D2,i.livelli,f,i.W,i.H);let w=i.W,h=i.H,peso=0;dati.forEach((b,l)=>{gl.compressedTexSubImage2D(D2,l,0,0,w,h,f,b);w=Math.max(1,w>>1);h=Math.max(1,h>>1);peso+=b.length});regola(i)
  if(!provata){provata=true;if(gl.getError()){butta(n);spento=true;coda.length=0;for(let k=0;k<unita;k++)st.bindTexture(D2,null,T0+k);return}}
  n.info=i;x.gemella=n;butta(x);for(let k=0;k<unita;k++)st.bindTexture(D2,null,T0+k)
  conta.fatte++;conta.prima+=i.w*i.h*(i.livelli>1?5.333:4)/1048576;conta.dopo+=peso/1048576
  for(const b of dati)b.buffer.transfer?.(0) // la copia in memoria non serve più: si libera subito
 }
 function assumi(){const f=URL.createObjectURL(new Blob([`(${aiutante})(${blocchi},${meta})`],{type:'text/javascript'}));for(let k=0;k<Math.max(1,Math.min(2,(navigator.hardwareConcurrency||4)>>2));k++){const w=new Worker(f);w.libero=true;w.onmessage=e=>{w.libero=true;const l=inCorso.get(e.data.n);inCorso.delete(e.data.n);if(l&&!e.data.male)pronte.push({...l,...e.data})};w.onerror=()=>{spento=true};squadra.push(w)}}
 return {
  chiedi(t,uso){
   if(spento||!USI.includes(uso)||t.isRenderTargetTexture||t.isDataTexture||t.isCompressedTexture||t.isVideoTexture||t.premultiplyAlpha||t.format!==1023||t.type!==1009)return false
   const s=t.source,blob=s.nanna?.blob||s.data instanceof ImageBitmap&&s.byte,q=props.get(t),x=q.__webglTexture;if(!blob||!x||x.gemella||x.chiesta||x.basta||q.__version!==t.version)return false
   const w=s.nanna?.w||s.data?.width,h=s.nanna?.h||s.data?.height;if(!(w*h>=16384)||w<8||h<8)return false
   x.chiesta=1;const mip=t.generateMipmaps&&t.minFilter!==1003&&t.minFilter!==1006,W=w+3&~3,H=h+3&~3,L=mip?Math.floor(Math.log2(Math.max(w,h)))+1:1
   coda.push({t,x,v:t.version,blob,i:{w,h,W,H,livelli:L,luce:t.colorSpace==='srgb',gira:t.flipY,s:GIRO[t.wrapS],t:GIRO[t.wrapT],mag:FILTRO[t.magFilter],min:mip?FILTRO[t.minFilter]:FILTRO[t.minFilter===1003?1003:1006],an:Math.min(t.anisotropy,massimo)}});return true},
  giro(){
   if(spento)return;const p=pronte.shift();if(p)applica(p);if(!coda.length||pronte.length>4)return;if(!squadra.length)assumi()
   for(const w of squadra)if(w.libero&&coda.length){const l=coda.shift();if(props.get(l.t).__webglTexture!==l.x)continue;w.libero=false;const n=++numero;inCorso.set(n,l);w.postMessage({n,blob:l.blob,w:l.i.W,h:l.i.H,gira:l.i.gira,luce:l.i.luce,livelli:l.i.livelli})}},
  stretta:t=>!!props.get(t).__webglTexture?.gemella?.info,
  stato:()=>({...conta,prima:Math.round(conta.prima),dopo:Math.round(conta.dopo),coda:coda.length+inCorso.size,spento})}
}
