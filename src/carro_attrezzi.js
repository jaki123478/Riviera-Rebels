// Carro attrezzi reale: quando un'auto personale è distrutta, la recupera e la riporta in garage.
export class CarroAttrezzi {
  constructor() {
    this.attivo = false
    this.tempo = 0
    this.garage = []
  }

  chiama(sim) {
    if (this.attivo) return false
    if ((sim?.carHp ?? 100) > 10 && !sim?.burn) return false
    this.attivo = true
    this.tempo = 8
    sim.tell?.('CARRO ATTREZZI IN ARRIVO · RECUPERO VEICOLO...', 3.2)
    return true
  }

  step(sim, dt) {
    if (!this.attivo) return null
    this.tempo -= dt
    if (this.tempo <= 0) {
      this.attivo = false
      sim.carHp = 100
      sim.burn = 0
      if (sim.parked) sim.parked.nascosta = true
      sim.tell?.('VEICOLO RECUPERATO · RIPORTATO IN GARAGE', 3.5)
      return 'recuperato'
    }
    return null
  }
}
