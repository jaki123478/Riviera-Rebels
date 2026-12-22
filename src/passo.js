// Camminata e posa in piedi costruite sugli angoli veri di anca, ginocchio e caviglia durante il passo (dati di analisi del cammino).
// Si calcolano una volta per scheletro e diventano normali animazioni: 'Walk' (passo tranquillo), 'Stride' (passo svelto), 'Idle' (in piedi rilassato).
import * as T from 'three'
const D=Math.PI/180
// fase 0 = tallone a terra; angoli in gradi (anca in avanti +, ginocchio piegato +, punta del piede in su +)
const HIP=[[0,24],[.1,20],[.3,4],[.5,-11],[.6,-6],[.72,12],[.85,26],[.94,26]]
const KNEE=[[0,3],[.12,14],[.25,8],[.4,4],[.5,9],[.62,36],[.72,59],[.82,41],[.93,7]]
const ANKLE=[[0,0],[.07,-5],[.2,3],[.42,9],[.52,-2],[.62,-17],[.75,-3],[.88,1]]
const mod1=p=>((p%1)+1)%1
/** curva chiusa e morbida che passa per i punti dati */
function loop(K,p){
 p=mod1(p);const n=K.length;let i=n-1;while(i>=0&&K[i][0]>p)i--;if(i<0)i=n-1
 const at=j=>{const q=K[((j%n)+n)%n];return [q[0]+Math.floor(j/n),q[1]]},a=at(i-1),b=at(i),c=at(i+1),d=at(i+2)
 if(p<b[0])p+=1
 const h=c[0]-b[0],t=(p-b[0])/h,m1=(c[1]-a[1])/(c[0]-a[0])*h,m2=(d[1]-b[1])/(d[0]-b[0])*h,t2=t*t,t3=t2*t
 return b[1]*(2*t3-3*t2+1)+m1*(t3-2*t2+t)+c[1]*(3*t2-2*t3)+m2*(t3-t2)
}
const S={Left:-1,Right:1}
/**
 * Crea le animazioni per uno scheletro. bones: nome → osso (già in posa di riposo, matrici aggiornate); order: ossa dal bacino in giù;
 * face: +1 se il modello guarda verso +z. Restituisce {clips, speed} dove speed = metri al secondo con cui i piedi non scivolano a velocità 1.
 */
export function gait(bones,order,face,woman){
 const wp=b=>b.getWorldPosition(new T.Vector3()),wq=b=>b.getWorldQuaternion(new T.Quaternion()),base={},X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,1)
 // posa dritta: gambe a piombo, braccia lungo i fianchi. Destra del modello = −x se guarda verso +z
 const right=-face,lay={}
 for(const s in S){const o=S[s]*right;Object.assign(lay,{[s+'UpLeg']:[s+'Leg',[-o*.03,-1,0]],[s+'Leg']:[s+'Foot',[-o*.01,-1,0]],[s+'Arm']:[s+'ForeArm',[o*.15,-1,0]],[s+'ForeArm']:[s+'Hand',[o*.035,-1,face*.06]]})}
 for(const n of order){base[n]=wq(bones[n]);const l=lay[n];if(l&&bones[l[0]])base[n].premultiply(new T.Quaternion().setFromUnitVectors(wp(bones[l[0]]).sub(wp(bones[n])).normalize(),new T.Vector3(...l[1]).normalize()))}
 for(const s in S)if(base[s+'Hand']&&bones[s+'HandMiddle1'])base[s+'Hand'].premultiply(new T.Quaternion().setFromUnitVectors(wp(bones[s+'HandMiddle1']).sub(wp(bones[s+'Hand'])).normalize(),new T.Vector3(S[s]*right*-.05,-1,face*.16).normalize()))
 const q=new T.Quaternion(),e=new T.Quaternion()
 // avanti = piega in avanti di quell'angolo ciò che punta in basso; su = quanto si inclina in avanti ciò che punta in alto
 const swing=a=>q.setFromAxisAngle(X,-a*D*face).clone(),bow=a=>q.setFromAxisAngle(X,a*D*face).clone(),turn=a=>e.setFromAxisAngle(Y,a*D).clone(),tip=a=>e.setFromAxisAngle(Z,a*D*face).clone()
 function make(name,len,pose){
  const n=Math.round(len*30)+1,times=new Float32Array(n),val=Object.fromEntries(order.map(k=>[k,new Float32Array(n*4)])),prev={},feet=[]
  for(let i=0;i<n;i++){
   const p=i/(n-1),R=pose(p);times[i]=p*len
   for(const k of order){
    const b=bones[k],w=base[k].clone();if(R[k])w.premultiply(R[k])
    b.quaternion.copy(wq(b.parent).invert().multiply(w)).normalize()
    if(prev[k]&&prev[k].dot(b.quaternion)<0)b.quaternion.set(-b.quaternion.x,-b.quaternion.y,-b.quaternion.z,-b.quaternion.w)
    ;(prev[k]??=new T.Quaternion()).copy(b.quaternion);b.quaternion.toArray(val[k],i*4);b.updateMatrixWorld(true)
   }
   feet.push([p,(wp(bones.LeftToeBase).z-wp(bones.Hips).z)*face])
  }
  const clip=new T.AnimationClip(name,len,order.map(k=>new T.QuaternionKeyframeTrack(bones[k].name+'.quaternion',times,val[k])))
  // velocità del piede d'appoggio (dal piede piatto allo stacco): è quella a cui il corpo avanza davvero
  const near=x=>feet.reduce((a,b)=>Math.abs(b[0]-x)<Math.abs(a[0]-x)?b:a),a=near(.16),b=near(.46);clip.speed=Math.abs(a[1]-b[1])/((b[0]-a[0])*len)
  return clip
 }
 const walk=(k,arm,elbow,lean,sway)=>p=>{
  const R={},c=Math.cos(2*Math.PI*p),s2=Math.sin(2*Math.PI*p)
  // il bacino accompagna la gamba che avanza e scende un poco dal lato in aria; le spalle fanno il contrario
  const hipYaw=c*4.5*k*-1*face,list=-Math.sin(2*Math.PI*(p+.04))*sway*-1
  R.Hips=turn(hipYaw*-1*-1).multiply(tip(list));R.Spine=turn(hipYaw*.2).multiply(tip(list*.3)).multiply(bow(lean*.6));R.Spine1=turn(-hipYaw*.7).multiply(bow(lean));R.Spine2=turn(-hipYaw*1.05).multiply(bow(lean))
  R.Neck=bow(lean*.7);R.Head=turn(-hipYaw*.08).multiply(bow(lean*.15))
  for(const s in S){
   const q=mod1(p+(s==='Left'?0:.5)),h=loop(HIP,q)*k+(k-1)*4,kn=loop(KNEE,q)*(q<.4?1:.94+.06*k),an=loop(ANKLE,q),foot=h-kn+an,o=S[s]*right,out=turn(o*(woman?3:6)*1)
   R[s+'UpLeg']=swing(h);R[s+'Leg']=swing(h-kn);R[s+'Foot']=out.clone().multiply(swing(foot))
   R[s+'ToeBase']=out.multiply(swing(q<.66?foot+Math.min(34,Math.max(0,-foot)):foot+Math.max(0,34*(1-(q-.66)/.14))))
   const w=-Math.cos(2*Math.PI*(q-.03)),a=w*arm-3,el=elbow+Math.max(0,w)*arm*.4
   R[s+'Shoulder']=turn(-hipYaw*.9);R[s+'Arm']=swing(a);R[s+'ForeArm']=turn(-o*Math.max(0,w)*7).multiply(swing(a+el));R[s+'Hand']=turn(-o*Math.max(0,w)*7).multiply(swing(a+el*1.12))
  }
  return R
 }
 const idle=p=>{
  const R={},t=2*Math.PI*p,br=Math.sin(t*2),sh=Math.sin(t),lk=Math.sin(t+.8)*.6+Math.sin(t*2+2)*.4,l=sh*1.3
  R.Hips=tip(l);R.Spine=tip(l*.2).multiply(bow(.6));R.Spine1=tip(-l*.5).multiply(bow(.4-br*.7));R.Spine2=tip(-l*.4).multiply(bow(.6-br*.9));R.Neck=turn(lk*3).multiply(bow(1.2));R.Head=turn(lk*7).multiply(bow(.5+br*.3))
  for(const s in S){
   const o=S[s]*right,bend=2+Math.max(0,-sh*S[s])*7;R[s+'UpLeg']=swing(bend*.55);R[s+'Leg']=swing(-bend*.45);R[s+'Foot']=turn(o*9);R[s+'ToeBase']=turn(o*9)
   R[s+'Arm']=swing(1+br*.6);R[s+'ForeArm']=turn(-o*6).multiply(swing(13+br*.8));R[s+'Hand']=turn(-o*8).multiply(swing(15))
  }
  return R
 }
 return [make('Idle',8,idle),make('Walk',1.06,walk(woman?.93:.96,woman?14:15,14,1.5,woman?3.6:2.2)),make('Stride',.9,walk(1.2,23,26,3.5,woman?4:2.8))]
}
