// Chioschetto cassa del Kartodromo del Lago: noleggio kart, tempi sul giro e classifica.
export const COSTO_KART = 30

export function noleggiaKart(data, pay) {
  if (!pay || !pay(COSTO_KART)) return false
  data.kart ??= { giro: null, vinte: [0, 0, 0] }
  return true
}

export function registraGiro(data, secondi) {
  data.kart ??= { giro: null, vinte: [0, 0, 0] }
  if (!data.kart.giro || secondi < data.kart.giro) {
    data.kart.giro = secondi
    return true
  }
  return false
}
