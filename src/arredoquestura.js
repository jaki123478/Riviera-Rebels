import * as T from 'three';
import {bx,cy,pl,tex,std,tiled,dice} from './cantiere.js';
import {foto} from './superfici.js';
import woodUrl from './assets/city/legno_d.jpg';
import marbleUrl from './assets/astra/calacatta.jpg';

const cache=new Map(),pi=Math.PI;
function geo(k,f){if(!cache.has(k))cache.set(k,f());return cache.get(k)}
const B=(a,b,c)=>geo(`b${a},${b},${c}`,()=>bx(a,b,c)),
 C=(a,b,h,n=12)=>geo(`c${a},${b},${h},${n}`,()=>cy(a,b,h,n)),
 L=(a,b)=>geo(`l${a},${b}`,()=>pl(a,b));
function kit(P){
 return [
 (m,w,h,d,x,y,z,r=0,a=0,b=0)=>P(m,B(w,h,d),x,y,z,r,a,b),
 (m,r,h,x,y,z,a=0,b=0,n=12)=>P(m,C(r,r,h,n),x,y,z,0,a,b),
 (m,w,h,x,y,z,r=0,a=0)=>P(m,L(w,h),x,y,z,r,a)
 ];
}

// Stampe e superfici microforate
function stampa(tipo){
 return tex(512,512,(c,w,h)=>{
 let R=dice(721+tipo),map=tipo===0||tipo===3;
 c.fillStyle=tipo<2?'#203448':'#f3f1e9';c.fillRect(0,0,w,h);
 if(map){
 for(let i=0;i<95;i++){
 c.fillStyle=tipo===0?'#344e5b':'#d5d9cd';
 c.fillRect(R()*512,R()*512,12+R()*72,8+R()*48)
 }
 for(let i=0;i<34;i++){
 c.beginPath();c.moveTo(R()*512,R()*512);
 c.lineTo(R()*512,R()*512);c.lineTo(R()*512,R()*512);
 c.lineWidth=i%5?2:6;c.strokeStyle=i%5?(tipo?'#aab4af':'#67818b'):'#d6ae6e';c.stroke()
 }
 for(let i=0;i<9;i++){
 c.fillStyle=i%2?'#d85e46':'#589cb6';c.beginPath();
 c.arc(R()*460+26,R()*460+26,6,0,2*pi);c.fill()
 }
 }else{
 c.fillStyle=tipo===1?'#42749a':'#566879';c.fillRect(32,32,448,35);
 for(let i=0;i<17;i++){
 let y=87+i*23;
 c.fillStyle=tipo===1?'#9eb8c9':'#a8abad';
 c.fillRect(34,y,8,8);c.fillRect(54,y,80+R()*196,5);
 c.fillRect(360,y,38+R()*74,5)
 }
 if(tipo===4){
 c.fillStyle='#d5d7d4';c.fillRect(110,90,292,300);
 c.fillStyle='#535b61';c.beginPath();c.arc(256,191,65,0,pi*2);c.fill();
 c.beginPath();c.ellipse(256,363,127,100,0,pi,2*pi);c.fill()
 }
 }
 },false)
}
let mats;
export function materiali(){
 if(mats)return mats;
 let M={},s=(k,c,r=.56,m=.08,o={})=>M[k]=std(c,r,m,o);
 s('white',0xe8eae8);s('grey',0xb7bec1,.43,.38);
 s('dark',0x30383e,.46,.38);s('black',0x161b20,.58);
 s('navy',0x173b60,.41,.26);s('blue',0x30557c);
 s('steel',0x929da2,.29,.82);s('inox',0xb2babc,.23,.87);
 s('paper',0xf3f1e7,.83,0);s('red',0x9e3935);
 s('green',0x45675b);s('sand',0xb4a68a,.85,0);
 s('cloth',0x78858b,.96,0);s('bed',0xd1d4cb,.92,0);
 s('olive',0x414c44,.9,0);s('gold',0xc6a45e,.3,.67);
 s('oak',0xe0c49d,.53,0,{map:foto(woodUrl)});
 s('marble',0xffffff,.32,.08,{map:foto(marbleUrl)});
 s('glass',0xa2d5da,.12,.08,{transparent:true,opacity:.23,depthWrite:false,side:T.DoubleSide});
 for(let [i,k] of ['map','list','form','plan','face'].entries()){
 let t=stampa(i);s(k,0xffffff,.72,0,{map:t,...(i<2?{emissive:0xffffff,emissiveMap:t,emissiveIntensity:.42}:{})})
 }
 let cork=tex(512,256,(c,w,h)=>{
 let R=dice(82);c.fillStyle='#b88c60';c.fillRect(0,0,w,h);
 for(let i=0;i<14000;i++){
 c.fillStyle=R()>.5?'#77523355':'#f1cc9855';c.fillRect(R()*w,R()*h,R()*4,2)
 }
 },true);
 s('cork',0xffffff,.96,0,{map:cork});
 for(let k of ['holes','mesh','grill']){
 let t=tex(256,256,(c,w,h)=>{
 c.fillStyle='white';c.fillRect(0,0,w,h);c.fillStyle='black';
 let n=k==='mesh'?16:k==='holes'?20:12,d=w/n;
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
 let x=i*d,y=j*d;
 if(k==='mesh')c.fillRect(x+1.6,y+1.6,d-3.2,d-3.2);
 else{c.beginPath();c.arc(x+d/2,y+d/2,d*.31,0,2*pi);c.fill()}
 }
 },true);
 if(k==='mesh')t.repeat.set(2,4);
 s(k,k==='holes'?0x74818a:0x606d74,.38,.68,{alphaMap:t,alphaTest:.5,side:T.DoubleSide})
 }
 for(let eu of [0,1]){
 let t=tex(384,576,(c,w,h)=>{
 if(!eu){['#00834d','#f4f3eb','#c72d40'].forEach((v,i)=>{c.fillStyle=v;c.fillRect(i*w/3,0,w/3,h)})}
 else{
 c.fillStyle='#163980';c.fillRect(0,0,w,h);c.fillStyle='#ffcf31';
 for(let i=0;i<12;i++){
 let a=i*pi/6,x=w/2+112*Math.sin(a),y=h/2-112*Math.cos(a);
 c.beginPath();for(let j=0;j<10;j++){
 let b=j*pi/5,r=j%2?7:17;c.lineTo(x+r*Math.sin(b),y-r*Math.cos(b))
 }c.closePath();c.fill()
 }
 }
 },false);
 s(eu?'eu':'it',0xffffff,.88,0,{map:t,side:T.DoubleSide})
 }
 return mats=M
}

function monitor(P,M,x,y,z,screen,r=0){
 let [b,c,l]=kit(P);
 b(M.dark,.22,.018,.15,x,y+.009,z);
 b(M.dark,.045,.19,.04,x,y+.11,z);
 b(M.black,.465,.285,.032,x,y+.257,z,r);
 l(screen,.439,.256,x+.017*Math.sin(r),y+.257,z+.017*Math.cos(r),r);
 b(M.grey,.026,.004,.004,x,y+.121,z+.017)
}
function carte(P,M,x,y,z,r=0){
 let [b,c,l]=kit(P);
 b(M.paper,.185,.022,.247,x,y+.011,z,r);
 l(M.form,.177,.237,x,y+.023,z,r,-pi/2)
}
function telefono(P,M,x,y,z){
 let [b]=kit(P);
 b(M.dark,.17,.041,.19,x,y+.024,z,0,-.12);
 b(M.black,.043,.038,.19,x-.058,y+.061,z);
 for(let i of [-1,1])b(M.black,.057,.032,.046,x-.058,y+.053,z+i*.07);
 b(M.cloth,.083,.012,.038,x+.027,y+.06,z-.055);
 for(let i=0;i<3;i++)for(let j=0;j<4;j++)
 b(M.grey,.018,.009,.014,x+.006+i*.025,y+.054-j*.002,z-.013+j*.022)
}

export function banco(P,M){
 let [b,c,l]=kit(P);
 b(M.dark,3.88,.085,.69,0,.043,0);
 b(M.navy,3.98,1.005,.126,0,.581,.325);
 for(let i of [-1,1])b(M.grey,.055,1,.69,i*1.961,.58,-.04);
 b(M.white,3.98,.125,.012,0,.794,.393);
 for(let x of [-1,0,1])b(M.dark,.004,.565,.006,x,.377,.39);
 P(M.oak,tiled(4,.05,.8,[1.5,.65]),0,1.095,0);
 // Vetri stratificati e passadocumenti
 for(let x of [-1.94,-.65,.65,1.94]){
 b(M.steel,.036,.78,.044,x,1.51,.237);
 b(M.inox,.084,.013,.087,x,1.127,.237)
 }
 for(let i of [-1,0,1]){
 b(M.glass,1.25,i?.752:.64,.019,i*1.295,i?1.505:1.561,.237);
 b(M.steel,1.28,.018,.026,i*1.295,1.89,.237)
 }
 b(M.inox,.51,.015,.29,0,1.129,.242);
 b(M.dark,.453,.004,.239,0,1.138,.242);
 for(let i of [-1,1])b(M.steel,.012,.034,.29,i*.247,1.144,.242);
 c(M.inox,.101,.034,0,1.549,.239,pi/2,0,24);
 c(M.dark,.084,.006,0,1.549,.26,pi/2,0,24);
 l(M.grill,.132,.132,0,1.549,.264);
 monitor(P,M,-.77,1.12,-.17,M.list,pi);
 telefono(P,M,-1.31,1.12,-.13);
 carte(P,M,.76,1.12,-.15,.09);
 b(M.red,.068,.025,.048,.49,1.133,-.15);
 c(M.black,.017,.05,.49,1.166,-.15);
 c(M.red,.027,.018,.49,1.197,-.15);
 for(let i=0;i<3;i++)b(i===1?M.blue:M.sand,.246,.027,.298,1.39,1.134+i*.028,-.1,i*.043)
}

export function scrivania(P,M,v=0){
 let [b,c,l]=kit(P),R=dice(531+v),side=v%2?-1:1;
 P(M.oak,tiled(1.5,.035,.75,[1.25,.7]),0,.7325,0);
 for(let x of [-.694,.694]){
 for(let z of [-.31,.31])b(M.grey,.041,.7,.041,x,.357,z);
 b(M.dark,.053,.019,.68,x,.012,0)
 }
 b(M.grey,1.39,.31,.024,0,.532,.286);
 let x=.473*side;
 b(M.grey,.355,.625,.562,x,.349,-.036);
 for(let i=0;i<3;i++){
 let y=.15+i*.202;
 b(M.white,.342,.193,.018,x,y,-.325);
 b(M.steel,.113,.015,.022,x,y+.053,-.343)
 }
 monitor(P,M,-.246,.75,.181,M.map,pi-.11);
 monitor(P,M,.246,.75,.181,M.list,pi+.11);
 b(M.dark,.435,.017,.145,-.046,.76,-.117);
 for(let i=0;i<5;i++)for(let j=0;j<14;j++)
 b(M.black,.025,.006,.02,-.242+j*.03,.772,-.17+i*.026);
 b(M.black,.06,.029,.099,.248,.767,-.122);
 b(M.dark,.006,.006,.026,.248,.784,-.102);
 x=-.625*side;
 c(M.dark,.076,.018,x,.76,.25);
 c(M.steel,.009,.315,x,.925,.25);
 b(M.steel,.02,.018,.2,x,1.075,.163);
 P(M.dark,C(.039,.076,.082,16),x,1.042,.065);
 c(M.white,.061,.006,x,.999,.065);
 for(let i=0;i<2+Math.abs(v%3);i++)
 b([M.blue,M.sand,M.green][i%3],.24,.021,.28,.553*side,.761+i*.022,-.164,R()*.15);
 x=-.493*side;
 c(M.white,.041,.095,x,.798,-.203);
 c(M.dark,.035,.003,x,.846,-.203);
 b(M.white,.024,.052,.012,x+.047,.801,-.203);
 b(M.black,.103,.035,.108,.62*side,.768,.237);
 b(M.dark,.059,.128,.043,.62*side,.839,.237);
 c(M.black,.005,.087,.64*side,.944,.237);
 b(M.green,.025,.015,.003,.62*side,.864,.214);
 // Sedia girevole
 c(M.dark,.029,.365,0,.238,-.75);
 for(let i=0;i<5;i++){
 let a=i*2*pi/5,u=Math.sin(a),w=Math.cos(a);
 b(M.dark,.039,.034,.29,u*.145,.085,-.75+w*.145,a);
 c(M.black,.032,.035,u*.278,.037,-.75+w*.278,pi/2)
 }
 b(M.dark,.474,.068,.46,0,.445,-.75);
 b(M.navy,.46,.052,.446,0,.485,-.75);
 b(M.dark,.083,.376,.032,0,.613,-.976);
 b(M.navy,.444,.442,.065,0,.786,-.984,0,-.11);
 for(let i of [-1,1]){
 b(M.dark,.024,.198,.036,i*.247,.55,-.77);
 b(M.black,.052,.023,.264,i*.247,.651,-.765)
 }
}

export function archivio(P,M){
 let [b,c,l]=kit(P);
 for(let i=0;i<4;i++){
 let x=-.75+i*.5;
 b(M.dark,.478,.071,.554,x,.036,0);
 b(M.grey,.495,1.28,.57,x,.71,-.014);
 for(let j=0;j<4;j++){
 let y=.233+j*.315;
 b(M.white,.476,.302,.024,x,y,.283);
 b(M.steel,.139,.058,.008,x,y+.069,.297);
 b(M.paper,.123,.043,.003,x,y+.069,.302);
 b(M.dark,.153,.022,.03,x,y-.016,.305)
 }
 }
 for(let i=0;i<13;i++){
 let x=-.92+i*.071,h=.292+(i%3)*.008;
 b([M.navy,M.grey,M.blue,M.green][i%4],.067,h,.25,x,1.35+h/2,-.026);
 b(M.paper,.048,.115,.003,x,1.548,.101);
 c(M.black,.012,.005,x,1.404,.103,pi/2)
 }
 b(M.white,.502,.207,.396,.565,1.454,0);
 b(M.dark,.432,.061,.026,.565,1.463,.193);
 b(M.grey,.446,.024,.184,.565,1.421,.225);
 b(M.paper,.281,.011,.158,.565,1.441,.225);
 b(M.dark,.477,.02,.376,.565,1.567,0);
 b(M.white,.494,.04,.387,.565,1.597,0);
 b(M.blue,.089,.036,.009,.718,1.528,.2)
}

export function grata(P,M){
 let [b,c]=kit(P);
 for(let i=0;i<29;i++){
 let x=-1.68+i*.12;
 if(x>.001&&x<1.079)continue;
 c(M.dark,.016,4.1,x,2.05,-.027,0,0,8)
 }
 for(let y of [.041,1.05,2.17,3.19,4.056]){
 if(y<2.17){
 b(M.dark,1.7,.065,.044,-.85,y,-.027);
 b(M.dark,.62,.065,.044,1.39,y,-.027)
 }else b(M.dark,3.4,.069,.044,0,y,-.027)
 }
 for(let i=1;i<9;i++)c(M.dark,.016,1.88,i*.12,3.15,-.027,0,0,8);
 for(let x of [0,1.08])b(M.dark,.043,4.1,.059,x,2.05,-.026);
 // Anta scorrevole con sportello
 for(let i=0;i<=9;i++){
 let x=i*.12;
 if(i>=3&&i<=6){
 c(M.steel,.015,.828,x,.432,.026,0,0,8);
 c(M.steel,.015,1.085,x,1.589,.026,0,0,8)
 }else c(M.steel,.015,2.12,x,1.077,.026,0,0,8)
 }
 for(let y of [.046,.845,1.046,2.119])b(M.dark,1.106,.048,.038,.54,y,.026);
 for(let x of [0,1.08,.24,.84])b(M.dark,.034,2.12,.038,x,1.077,.026);
 b(M.steel,.566,.124,.026,.54,.91,.043);
 b(M.dark,.224,.269,.048,.112,1.206,.031);
 b(M.steel,.092,.146,.006,.112,1.206,.057);
 c(M.black,.017,.004,.112,1.226,.06,pi/2);
 b(M.black,.012,.037,.004,.112,1.201,.06)
}

export function branda(P,M){
 let [b,c]=kit(P);
 for(let x of [-.974,.974])for(let z of [-.37,.37])
 c(M.steel,.023,1.62,x,.81,z);
 for(let y of [.45,1.35]){
 for(let z of [-.367,.367])b(M.grey,1.96,.079,.047,0,y-.078,z);
 for(let x of [-.965,.965])b(M.grey,.044,.079,.75,x,y-.078,0);
 b(M.dark,1.91,.029,.694,0,y-.06,0);
 b(M.bed,1.9,.091,.707,0,y,0);
 b(M.white,.373,.087,.568,-.706,y+.086,0,0,0,.035);
 for(let i=0;i<3;i++)b(M.cloth,.455,.027,.657,.647,y+.059+i*.027,0);
 for(let x of [.49,.53])b(M.bed,.019,.003,.657,x,y+.129,0)
 }
 for(let z of [-.37,.37])c(M.steel,.015,.755,-.974,1.594,0,pi/2)
}

export function sanitari(P,M){
 let [b,c]=kit(P);
 b(M.inox,.475,1.015,.204,0,.5075,-.194);
 b(M.steel,.445,.069,.231,0,.035,-.171);
 // Vasque emboutie et cuvette
 P(M.inox,C(.195,.126,.343,24),0,.193,.09);
 c(M.inox,.21,.062,0,.372,.09,0,0,28);
 c(M.dark,.159,.005,0,.405,.09,0,0,28);
 c(M.steel,.132,.006,0,.408,.09,0,0,24);
 c(M.dark,.089,.004,0,.412,.09);
 b(M.inox,.5,.097,.361,0,.894,-.117);
 c(M.dark,.142,.006,0,.945,-.092,0,0,24);
 c(M.steel,.129,.006,0,.949,-.092,0,0,24);
 c(M.dark,.016,.004,0,.953,-.092);
 c(M.inox,.017,.104,0,1.045,-.225);
 b(M.inox,.034,.028,.132,0,1.086,-.17);
 c(M.steel,.014,.038,0,1.058,-.111);
 for(let x of [-.16,.16])c(M.steel,.023,.021,x,.957,-.232);
 c(M.steel,.031,.013,0,.721,-.085,pi/2)
}

export function panca(P,M){
 let [b,c,l]=kit(P);
 b(M.dark,2.21,.077,.081,0,.337,0);
 for(let x of [-.86,.86]){
 b(M.steel,.068,.327,.082,x,.179,0);
 b(M.steel,.075,.039,.534,x,.03,0);
 for(let z of [-.236,.236])b(M.black,.082,.021,.073,x,.011,z)
 }
 for(let i=0;i<4;i++){
 let x=(i-1.5)*.568;
 l(M.holes,.513,.453,x,.45,.026,0,-pi/2);
 l(M.holes,.513,.426,x,.665,-.235,0,-.17);
 for(let d of [-1,1]){
 b(M.steel,.019,.033,.464,x+d*.257,.436,.025);
 b(M.steel,.019,.435,.028,x+d*.257,.663,-.237,0,-.17);
 b(M.dark,.032,.094,.049,x+d*.202,.391,0)
 }
 b(M.steel,.52,.029,.028,x,.436,.253);
 b(M.steel,.52,.027,.028,x,.875,-.272)
 }
 for(let x of [-1.134,0,1.134]){
 b(M.steel,.025,.236,.029,x,.496,.09);
 b(M.dark,.032,.028,.338,x,.621,-.021)
 }
}

export function bacheca(P,M){
 let [b,c,l]=kit(P),R=dice(291);
 b(M.cork,1.766,1.065,.024,0,0,-.007);
 for(let x of [-.885,.885])b(M.steel,.03,1.1,.04,x,0,0);
 for(let y of [-.535,.535])b(M.steel,1.76,.03,.04,0,y,0);
 for(let i=0;i<12;i++){
 let x=-.715+i%6*.284,y=i<6?.24:-.226;
 if(i===2||i===3)continue;
 let a=(R()-.5)*.13;
 P(i===1||i===4?M.face:M.form,L(.238,.337),x,y,.009+i*.0002,0,0,a);
 c(i%2?M.red:M.blue,.009,.006,x,y+.145,.015,pi/2,0,8)
 }
 l(M.plan,.528,.375,0,.232,.011);
 for(let x of [-.247,.247])c(M.red,.009,.006,x,.402,.015,pi/2)
}

export function armadio(P,M){
 let [b,c,l]=kit(P);
 b(M.dark,1.2,1.95,.033,0,.975,-.208);
 for(let x of [-.58,.58])b(M.grey,.04,1.95,.45,x,.975,0);
 for(let y of [.042,1.905,1.405])b(M.grey,1.16,.074,.432,0,y,0);
 b(M.dark,1.12,.065,.104,0,.963,-.095);
 for(let i=0;i<5;i++){
 let x=-.451+i*.219;
 b(M.black,.073,.291,.092,x,.237,-.013,0,0,-.047);
 b(M.dark,.061,.352,.075,x,.553,-.023);
 b(M.black,.068,.219,.087,x,.796,-.023);
 c(M.black,.017,.382,x,1.095,-.023);
 b(M.black,.052,.125,.045,x+.046,.485,-.023,0,0,.25);
 b(M.dark,.044,.118,.053,x+.037,.636,-.023,0,0,-.13)
 }
 for(let i of [-1,1]){
 let x=i*.263;
 b(M.olive,.39,.306,.14,x,1.604,-.015);
 for(let d of [-1,1])b(M.olive,.076,.129,.12,x+d*.127,1.777,-.015);
 for(let j=-1;j<2;j++)b(M.green,.099,.113,.046,x+j*.114,1.56,.078);
 b(M.dark,.21,.058,.009,x,1.695,.06)
 }
 for(let x of [-.284,.284]){
 l(M.mesh,.53,1.794,x,.974,.203);
 for(let d of [-1,1])b(M.grey,.028,1.824,.036,x+d*.267,.975,.204);
 for(let y of [.083,1.869])b(M.grey,.54,.034,.036,x,y,.204)
 }
 b(M.steel,.085,.157,.022,0,.99,.216);
 c(M.black,.014,.009,0,1.019,.23,pi/2);
 b(M.dark,.019,.074,.021,0,.955,.235)
}

export function bandiere(P,M){
 let [b,c]=kit(P);
 P(M.marble,tiled(.6,.073,.354,[.6,.35]),0,.037,0);
 for(let i of [-1,1]){
 let x=i*.158;
 c(M.gold,.067,.039,x,.092,0);
 c(M.steel,.012,2.139,x,1.17,0);
 c(M.gold,.024,.057,x,2.264,0);
 P(M.gold,C(.002,.022,.019),x,2.29,0);
 // Pieghe morbide lungo la caduta del tessuto
 let g=geo('bandiera'+i,()=>{
 let g=new T.PlaneGeometry(1,1,18,16),p=g.attributes.position;
 for(let n=0;n<p.count;n++){
 let u=p.getX(n)+.5,v=.5-p.getY(n);
 let q=u*(.46-.11*v),a=u*4.8*pi+v*.85;
 p.setXYZ(n,i*(q+.016*Math.sin(a)*u),-v*1.32-.095*u+.025*Math.sin(a)*v,
 .059*Math.sin(a)*u+.028*Math.sin(v*4+u*3)*u)
 }
 g.computeVertexNormals();return g
 });
 P(i<0?M.it:M.eu,g,x,2.207,0);
 for(let y of [.89,1.54,2.2])c(M.gold,.017,.025,x,y,0)
 }
}
