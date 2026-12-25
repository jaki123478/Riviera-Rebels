// Circo di Riva Nova: tendone a strisce rosse e bianche, pista centrale, tribune, luci e animali in movimento.
import * as T from 'three'

export const CIRCO_POS = { x: -372, z: 360 }

export const FRASI_CIRCO = [
  'Signore e signori, benvenuti al Gran Circo di Riva Nova!',
  'Che lo spettacolo abbia inizio: applausi per gli artisti in pista!',
  'In arrivo la sfilata degli elefanti e dei cavalli ammaestrati!',
  'Sguardo verso l’alto per i trapezisti volanti!',
  'Ricordiamo che alla cassa trovate popcorn e zucchero filato.',
  'Grazie a tutti per essere stati con noi, buona serata!'
]

export function creaCirco() {
  const g = new T.Group()
  g.name = 'circo_riva_nova'
  g.position.set(CIRCO_POS.x, 0, CIRCO_POS.z)

  const mRosso = new T.MeshStandardMaterial({ color: 0xb71c1c, roughness: 0.72, side: T.DoubleSide })
  const mBianco = new T.MeshStandardMaterial({ color: 0xf5f0e6, roughness: 0.75, side: T.DoubleSide })
  const mSabbia = new T.MeshStandardMaterial({ color: 0xd8be8c, roughness: 0.95 })
  const mLegno = new T.MeshStandardMaterial({ color: 0x5d4037, roughness: 0.85 })
  const mOro = new T.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.35, metalness: 0.7 })

  // Pista centrale circolare
  const pista = new T.Mesh(new T.CylinderGeometry(8.5, 8.5, 0.08, 32), mSabbia)
  pista.position.y = 0.04
  g.add(pista)

  // Bordo pista
  const bordo = new T.Mesh(new T.TorusGeometry(8.5, 0.25, 8, 36), mRosso)
  bordo.rotation.x = Math.PI / 2
  bordo.position.y = 0.25
  g.add(bordo)

  // Parete cilindrica del tendone a spicchi alternati rossi/bianchi
  const spicchi = 16
  for (let i = 0; i < spicchi; i++) {
    const a0 = (i / spicchi) * Math.PI * 2
    const aLen = (1 / spicchi) * Math.PI * 2
    const mat = i % 2 === 0 ? mRosso : mBianco
    // Salta l'ingresso a sud
    if (i !== 4) {
      const muro = new T.Mesh(new T.CylinderGeometry(16, 16, 5, 1, 1, true, a0, aLen), mat)
      muro.position.y = 2.5
      g.add(muro)
    }
    // Cupola conica a spicchi
    const tetto = new T.Mesh(new T.ConeGeometry(16.8, 8, 1, 1, true, a0, aLen), mat)
    tetto.position.y = 9
    g.add(tetto)
  }

  // Pennone centrale con punta dorata
  const palo = new T.Mesh(new T.CylinderGeometry(0.18, 0.22, 14.5, 10), mOro)
  palo.position.y = 7.25
  g.add(palo)

  // Tribune ad anello (due gradoni)
  for (const [r, y] of [[11.5, 0.5], [13.5, 1.2]]) {
    const tribuna = new T.Mesh(new T.TorusGeometry(r, 0.55, 6, 32, Math.PI * 1.6), mLegno)
    tribuna.rotation.x = Math.PI / 2
    tribuna.rotation.z = -Math.PI * 0.3
    tribuna.position.y = y
    g.add(tribuna)
  }

  // Animali stilizzati in pista (cavalli / elefanti) che girano in cerchio
  const carosello = new T.Group()
  const colori = [0x8d6e63, 0x78909c, 0xd7ccc8, 0x546e7a]
  colori.forEach((col, i) => {
    const a = (i / colori.length) * Math.PI * 2
    const mAn = new T.MeshStandardMaterial({ color: col, roughness: 0.8 })
    const animale = new T.Group()
    const corpo = new T.Mesh(new T.BoxGeometry(0.9, 0.8, 1.8), mAn)
    corpo.position.y = 0.9
    const testa = new T.Mesh(new T.BoxGeometry(0.65, 0.65, 0.65), mAn)
    testa.position.set(0, 1.25, -1.05)
    animale.add(corpo, testa)
    animale.position.set(Math.cos(a) * 5.2, 0, Math.sin(a) * 5.2)
    animale.rotation.y = -a
    carosello.add(animale)
  })
  g.add(carosello)

  return {
    g,
    step(t) {
      carosello.rotation.y = t * 0.45
    }
  }
}
