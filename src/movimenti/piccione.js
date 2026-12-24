// piccione · beccata e camminata, misure prese dai colombi veri: passo di 9 cm, testa ferma nell'aria e poi lanciata avanti, becco a terra in meno di due decimi
/** a = metri percorsi, v = velocità: gamba -1..1 (sinistra; la destra è opposta), testa = metri avanti (+) o indietro rispetto al corpo */
export function andatura(a,v){
 const P=.09,u=((a/P)%1+1)%1,A=.024*Math.min(1,v/.2)
 const e=(u-.72)/.28,s=e<=0?0:e*e*(3-2*e)
 return {gamba:Math.sin(a/P*Math.PI)*Math.min(1,v/.12),testa:u<.72?A*(1-2*u/.72):A*(2*s-1)}
}
/** t = secondi da quando ha cominciato, dur = durata, ritmo = secondi tra una beccata e l'altra: angoli in radianti di corpo, collo e capo (+ = in giù) */
export function beccata(t,dur,ritmo){
 const L=q=>{q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)},dentro=L(t/.28)*L((dur-t)/.3)
 const n=t/ritmo,u=n%1,salta=Math.floor(n)%4===3
 const giu=salta?0:L(u/.3)*(1-L((u-.42)/.34)),k=dentro*(.5+.5*giu)
 return {corpo:.61*k,collo:.86*k,capo:.16*k}
}
