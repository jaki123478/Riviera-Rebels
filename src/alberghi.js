// Alberghi della riviera: camere, prezzi e soggiorni. La camera pagata vale finché non ci si dorme una notte. Solo dati e conti.
/** albergo -> [nome, camera, prezzo per notte, cosa comprende] */
export const HOTEL={
 vesper:{nome:'Maison Vesper',camere:[['The Vesper Penthouse',900,'Attico con piscina privata, ascensore dalla hall']],spa:80},
 croisette:{nome:'Hotel de la Croisette',camere:[['Suite Belle Époque',620,'Vista mare, salotto e bagno in marmo']],spa:0},
 principe:{nome:'Grand Hotel Principe di Piemonte',camere:[['Suite Liberty',560,'Balcone sulla baia e scrittoio']],spa:0}}
/** vero se il giocatore ha una camera pagata in quell'albergo */
export const ospite=(data,k)=>!!data.camera?.[k]
/** paga la camera; restituisce un messaggio, o null se i crediti non bastano */
export function prenota(data,k,n=0){
 const c=HOTEL[k]?.camere[n];if(!c)return null;if(ospite(data,k))return 'CAMERA GIÀ PRENOTATA';if(data.credits<c[1])return null
 data.credits-=c[1];(data.camera??={})[k]=1;return c[0].toUpperCase()+' PRENOTATA'
}
/** dopo la notte la chiave torna alla reception */
export function lascia(data,k){if(data.camera)delete data.camera[k]}
