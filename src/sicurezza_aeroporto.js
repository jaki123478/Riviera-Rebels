// Sicurezza aeroporto Riva Nova: metal detector, allarme sonoro e deposito armi.
export class MetalDetector {
  constructor() {
    this.alarm = false
    this.deposit = []
  }

  scan(sim) {
    const hasWeapon = !!(sim?.armed || sim?.arms?.own?.length > 1)
    if (hasWeapon) {
      this.alarm = true
      if (sim.armed) sim.armed = 0
      sim.tell?.('ALLARME METAL DETECTOR · DEPOSITA LE ARMI PRIMA DEI GATE', 3.5)
      sim.fx?.('alarm')
      return false
    }
    this.alarm = false
    return true
  }

  deposita(arms) {
    if (!arms?.own?.length) return 0
    const count = arms.own.length
    this.deposit.push(...arms.own)
    arms.own = []
    return count
  }

  ritira(arms) {
    if (!this.deposit.length || !arms) return 0
    const count = this.deposit.length
    arms.own = [...(arms.own || []), ...this.deposit]
    this.deposit = []
    return count
  }
}
