// Animali domestici a Riva Nova: cane e gatto (acquisto al supermercato, fame, felicità, comandi).
export const ANIMALI_CATALOGO = [
  { tipo: 'cane', nome: 'Cane', prezzo: 250, cibo: 15 },
  { tipo: 'gatto', nome: 'Gatto', prezzo: 180, cibo: 12 }
]

export function nuovoAnimale(tipo, nome) {
  return { tipo, nome: nome || (tipo === 'cane' ? 'Rex' : 'Micio'), fame: 80, felicita: 90, modo: 'seguimi' }
}

export function nutri(a) {
  if (!a) return false
  a.fame = Math.min(100, a.fame + 35)
  a.felicita = Math.min(100, a.felicita + 15)
  return true
}

export function comando(a, modo) {
  if (!a) return ''
  a.modo = modo === 'seduto' ? 'seduto' : 'seguimi'
  return a.modo
}

export function passoAnimale(a, dt) {
  if (!a) return
  a.fame = Math.max(0, a.fame - dt * 0.08)
  if (a.fame < 25) a.felicita = Math.max(0, a.felicita - dt * 0.1)
}
