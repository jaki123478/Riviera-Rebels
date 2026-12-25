// Ruota rapida a piedi: snack, acqua, giubbotto e armi al posto della radio quando si è fuori dal veicolo.
export function vociRuotaPiedi(data) {
  const voci = []
  if (data?.food?.length) {
    voci.push({ id: 'snack', label: `Snack (${data.food.length})` })
  } else {
    voci.push({ id: 'snack', label: 'Zaino vuoto' })
  }
  voci.push({ id: 'giubbotto', label: data?.armor ? 'Giubbotto attivo' : 'Giubbotto (no)' })
  const armi = data?.arms?.own || []
  for (const a of armi) voci.push({ id: 'arma:' + a, label: a.toUpperCase() })
  return voci
}
