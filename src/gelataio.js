// Chiosco gelati e granite sul lungomare di Riva Nova.
export const MENU_GELATAIO = [
  { id: 'cono_pistacchio', nome: 'Cono Pistacchio', prezzo: 6, salute: 12, energia: 15 },
  { id: 'cono_cioccolato', nome: 'Cono Cioccolato', prezzo: 5, salute: 10, energia: 14 },
  { id: 'granita_limone', nome: 'Granita al Limone', prezzo: 5, salute: 8, energia: 20 },
  { id: 'granita_fragola', nome: 'Granita alla Fragola', prezzo: 5, salute: 8, energia: 18 },
  { id: 'coppa_riviera', nome: 'Coppa Riviera', prezzo: 9, salute: 20, energia: 25 }
]

export function compraGelato(sim, id, pay) {
  const g = MENU_GELATAIO.find(x => x.id === id)
  if (!g || !pay || !pay(g.prezzo)) return null
  sim.hp = Math.min(100, (sim.hp ?? 100) + g.salute)
  return g
}
