// Le tele su cui il gioco dipinge scritte, quadri e insegne restano nella memoria normale: di suo il browser (Edge e Chrome) ne terrebbe una copia ciascuna sulla scheda video,
// oltre a quella che serve al gioco. Quelle mostrate sulla pagina (mappa, schermi del menu) restano come sono. Va importato per primo.
const apri=HTMLCanvasElement.prototype.getContext
HTMLCanvasElement.prototype.getContext=function(tipo,o){return tipo==='2d'&&!o&&!this.isConnected?apri.call(this,tipo,{willReadFrequently:true}):apri.call(this,tipo,o)}
