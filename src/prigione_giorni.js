// Detenzione in cella al commissariato: giorni da scontare, pasti e timer fino al rilascio.
export const PASTI = ['Colazione', 'Pranzo', 'Cena']

export function iniziaPena(stelle = 1) {
  const giorni = Math.max(1, Math.min(5, Math.floor(stelle)))
  return { giorni, giorno: 1, pasto: 0, tempo: giorni * 30, attiva: true }
}

export function passoPena(pena, dt) {
  if (!pena?.attiva) return null
  pena.tempo -= dt
  if (pena.tempo <= 0) {
    pena.attiva = false
    return 'rilasciato'
  }
  const avanzato = Math.floor((1 - pena.tempo / (pena.giorni * 30)) * pena.giorni)
  pena.giorno = Math.min(pena.giorni, avanzato + 1)
  return null
}

export function mangiaPasto(pena, sim) {
  if (!pena?.attiva) return null
  const nome = PASTI[pena.pasto % PASTI.length]
  pena.pasto++
  if (sim) sim.hp = Math.min(100, (sim.hp ?? 100) + 15)
  return nome
}
