// Voci dei personaggi: sintesi vocale del computer, solo voci installate (niente testo inviato in rete).
let last=''
/** legge una battuta con voce italiana maschile o femminile; vol 0 = muto */
export function speakLine(who,text,vol){
 const S=window.speechSynthesis;if(!S||!vol||!text||last===text)return
 last=text
 const it=S.getVoices().filter(v=>v.localService&&/^it/i.test(v.lang));if(!it.length)return
 const woman=/^(Vera|Giulia|Sara|Elena|Marta|Chiara|Rosa|Irene|Bianca|Mamma|Radio|Banca|Lei)$/.test(who),f=it.find(v=>/elsa|isabella|female/i.test(v.name)),m=it.find(v=>/cosimo|diego|male/i.test(v.name)&&v!==f)
 const u=new SpeechSynthesisUtterance(text.replace(/[«»…]/g,' '));u.voice=(woman?f:m)||it[0];u.lang='it-IT';u.volume=vol
 u.pitch=woman?1.05:u.voice===f?.55:who==='Nico'?1.1:who==='Tu'?.9:.75;u.rate=1.08;S.cancel();S.speak(u)
}
export function hush(){last='';window.speechSynthesis?.cancel()}
