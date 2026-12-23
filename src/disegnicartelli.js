// Disegni dei cartelli stradali, 256×256. Ognuno porta il nome del modello che lo ha disegnato. File generato da monta_cartelli.mjs.
/** disegnato da yi-coder */
export function precedenza(c) {
    c.fillStyle = "white";
    c.strokeStyle = "#c8161d";
    c.lineWidth = 30;
    c.lineJoin = "round";
    c.beginPath();
    c.moveTo(18, 30);
    c.lineTo(238, 30);
    c.lineTo(128, 226);
    c.closePath();
    c.fill();
    c.stroke();
}
/** disegnato da Claude */
export function rotatoria(c){
 c.fillStyle='#fff';c.beginPath();c.arc(128,128,118,0,7);c.fill();c.fillStyle='#1257a6';c.beginPath();c.arc(128,128,110,0,7);c.fill();
 c.strokeStyle=c.fillStyle='#fff';c.lineWidth=20;
 for(let i=0;i<3;i++){const a=-Math.PI/2+i*Math.PI*2/3;c.beginPath();c.arc(128,128,56,a+.42,a+1.95);c.stroke();
  const x=128+Math.cos(a+.42)*56,y=128+Math.sin(a+.42)*56,t=a+.42-Math.PI/2;
  c.beginPath();c.moveTo(x+Math.cos(t)*32,y+Math.sin(t)*32);c.lineTo(x+Math.cos(a+.42)*24,y+Math.sin(a+.42)*24);c.lineTo(x-Math.cos(a+.42)*24,y-Math.sin(a+.42)*24);c.closePath();c.fill()}
}
/** disegnato da yi-coder */
export function diritto(c) {
    c.beginPath();
    c.fillStyle = "white";
    c.strokeStyle = "black";
    c.lineWidth = 5;
    c.moveTo(128, 8);
    c.lineTo(248, 128);
    c.lineTo(128, 248);
    c.lineTo(8, 128);
    c.closePath();
    c.fill();
    c.stroke();
    c.beginPath();
    c.fillStyle = "yellow";
    c.moveTo(128, 48);
    c.lineTo(208, 128);
    c.lineTo(128, 208);
    c.lineTo(48, 128);
    c.closePath();
    c.fill();
}
/** disegnato da Claude */
export function attraversamento(c){
 c.fillStyle='#1257a6';c.fillRect(8,8,240,240);c.strokeStyle='#fff';c.lineWidth=8;c.strokeRect(18,18,220,220);
 c.fillStyle='#fff';c.beginPath();c.moveTo(128,40);c.lineTo(222,214);c.lineTo(34,214);c.closePath();c.fill();
 c.fillStyle='#111';for(let i=0;i<5;i++)c.fillRect(56+i*31,196,19,12);
 c.beginPath();c.arc(130,86,10,0,7);c.fill();c.strokeStyle='#111';c.lineCap=c.lineJoin='round';
 c.lineWidth=15;c.beginPath();c.moveTo(128,106);c.lineTo(124,142);c.stroke();
 c.lineWidth=8;c.beginPath();c.moveTo(130,106);c.lineTo(148,126);c.lineTo(160,122);c.moveTo(126,106);c.lineTo(108,122);c.lineTo(104,138);c.stroke();
 c.lineWidth=10;c.beginPath();c.moveTo(126,142);c.lineTo(144,164);c.lineTo(150,188);c.moveTo(123,142);c.lineTo(114,166);c.lineTo(98,186);c.stroke();
}
/** disegnato da GLM */
export function limite50(c){
 c.beginPath();c.arc(128,128,116,0,Math.PI*2);c.fillStyle='#ffffff';c.fill();
 c.lineWidth=28;c.strokeStyle='#c8161d';c.stroke();
 c.save();c.font='bold 118px sans-serif';c.fillStyle='black';c.textAlign='center';c.textBaseline='middle';c.fillText('50',128,128);c.restore();
}
/** disegnato da yi-coder */
export function limite90(c) {
  c.beginPath();
  c.arc(128, 128, 116, 0, Math.PI * 2, false);
  c.fillStyle = 'white';
  c.fill();
  c.closePath();
  c.beginPath();
  c.arc(128, 128, 102, 0, Math.PI * 2, false);
  c.strokeStyle = 'red';
  c.lineWidth = 28;
  c.stroke();
  c.closePath();
  c.font = 'bold 118px sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = 'black';
  c.fillText('90', 128, 132);
}
/** disegnato da yi-coder */
export function ospedale(c) {
    c.fillStyle = "#1257a6";
    c.fillRect(8, 8, 240, 240);
    c.strokeStyle = "white";
    c.lineWidth = 8;
    c.beginPath();
    c.moveTo(18, 18);
    c.lineTo(238, 18);
    c.lineTo(238, 238);
    c.lineTo(18, 238);
    c.closePath();
    c.stroke();
    c.font = "bold 180px sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "white";
    c.fillText("H", 128, 134);
}
/** disegnato da Claude */
export function benzina(c){
 c.fillStyle='#1257a6';c.fillRect(8,8,240,240);c.strokeStyle='#fff';c.lineWidth=8;c.strokeRect(18,18,220,220);
 c.fillStyle='#fff';c.fillRect(50,44,156,168);c.fillStyle='#111';c.fillRect(78,66,66,118);c.fillRect(68,184,86,14);c.fillStyle='#fff';c.fillRect(90,80,42,30);
 c.strokeStyle='#111';c.lineWidth=9;c.lineJoin='round';c.beginPath();c.moveTo(144,128);c.lineTo(160,128);c.lineTo(160,166);c.quadraticCurveTo(170,184,180,166);c.lineTo(180,102);c.lineTo(160,80);c.stroke();
}
/** disegnato da Claude */
export function chevron(c){
 c.fillStyle='#111';c.fillRect(4,4,248,248);c.fillStyle='#fff';
 for(const x of [22,132]){c.beginPath();c.moveTo(x,24);c.lineTo(x+48,24);c.lineTo(x+104,128);c.lineTo(x+48,232);c.lineTo(x,232);c.lineTo(x+56,128);c.closePath();c.fill()}
}
/** disegnato da Claude */
export function curva_destra(c){
 c.lineJoin='round';c.beginPath();c.moveTo(128,20);c.lineTo(240,224);c.lineTo(16,224);c.closePath();c.fillStyle='#fff';c.fill();c.strokeStyle='#c8161d';c.lineWidth=26;c.stroke();
 c.strokeStyle='#111';c.lineWidth=17;c.lineCap='butt';c.beginPath();c.moveTo(110,198);c.lineTo(110,164);c.quadraticCurveTo(110,132,140,132);c.stroke();
 c.fillStyle='#111';c.beginPath();c.moveTo(138,108);c.lineTo(170,132);c.lineTo(138,156);c.closePath();c.fill();
}
