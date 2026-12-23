// Che PC è: dal nome della scheda video, dalla memoria e dal processore si ricava una fascia da 0 (datato) a 3 (potente). Prima stesura di Qwen, corretta sui nomi veri.
/** la prima riga che combacia decide; i nomi sono quelli che danno Chrome, Edge, Firefox e Safari */
const SCHEDE=[
 [/swiftshader|llvmpipe|softpipe|basic render|software/i,0],
 // Firefox nasconde il modello: dà solo il gruppo
 [/geforce gtx 980.*or similar|radeon r9 200.*or similar/i,2],[/geforce gtx 480.*or similar|radeon hd 5850.*or similar|hd graphics 400.*or similar/i,1],[/or similar/i,0],
 [/apple m\d|apple gpu/i,3],[/apple a\d/i,1],
 [/rtx|quadro rtx|titan/i,3],[/(gtx|geforce) ?1(06|07|08|66)\d/i,3],[/gtx ?9[78]\d(?!m)/i,3],
 [/(gtx|geforce) ?1(05|65|63)\d|gtx ?(780|770|970m|980m|960|950|750)|mx ?[3-5]\d0/i,2],
 [/gtx ?[4-7]\d\d|mx ?[12]\d0|gt ?1030|gt ?7[3-9]\d|geforce 9[1-4]0m|quadro [mp]/i,1],[/geforce|quadro|nvs/i,0],
 [/radeon.*(6[6-9]0m|7[4-9]0m|8[4-9]0m)/i,2],[/radeon.* rx ?(4[78]0|5[789]0|5[5-7]\d\d|6[6-9]\d\d|7\d{3}|9\d{3})/i,3],[/radeon.* rx ?\d|radeon.*r9|radeon pro/i,2],
 [/radeon.*vega (56|64)|radeon vii/i,3],[/radeon.*(vega|graphics)|radeon.*r7/i,1],[/radeon|firepro|amd/i,0],
 [/arc.*[ab] ?[5-7]\d0/i,3],[/arc.*[ab] ?[13]\d0|arc.*graphics/i,2],[/iris.*xe/i,1],
 [/intel.*(uhd|iris|hd graphics [56]\d\d|hd graphics p[56]\d\d)/i,1],[/intel|gma/i,0],
 [/adreno.*[7-9]\d\d|mali-g7[1-9]\d|immortalis|xclipse/i,1],[/adreno|mali|powervr|videocore/i,0]]
/** gpu: nome dato dal browser; info: {memoria GB, core, mobile}. Un nome sconosciuto vale 1 */
export function fascia(gpu,info={}){
 let f=(SCHEDE.find(([r])=>r.test(gpu||''))||[0,1])[1]
 if(info.mobile)f=Math.min(f,1)
 if(info.memoria&&info.memoria<=4||info.core&&info.core<=(/apple/i.test(gpu||'')?2:3))f--
 return Math.max(0,Math.min(3,f))
}
/** cosa cambia: nitidezza, ombre, riflessi, lato massimo delle foto (0 = intere), dettagli lontani (più alto = se ne tolgono di più), alberi veri vicini */
export const LIVELLI=[
 {nome:'PC datato',quality:.65,shadows:false,reflect:false,foto:512,lontano:1.9,verde:.5},
 {nome:'PC medio',quality:.82,shadows:true,reflect:false,foto:512,lontano:1.3,verde:.75},
 {nome:'PC buono',quality:1,shadows:true,reflect:true,foto:0,lontano:1,verde:1},
 {nome:'PC potente',quality:1.25,shadows:true,reflect:true,foto:0,lontano:1,verde:1}]
