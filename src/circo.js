// Circo di Riva Nova: lotto dedicato con spianata sterrata, recinzione, biglietteria, ingresso ad arco, tendone a spicchi, pista, tribune, luci calde e animali in movimento.
import * as T from 'three'

export const CIRCO_POS = { x: -558, z: 434 }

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
  const mTerra = new T.MeshStandardMaterial({ color: 0x8f7a5a, roughness: 0.96 })
  const mLegno = new T.MeshStandardMaterial({ color: 0x5d4037, roughness: 0.85 })
  const mOro = new T.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.35, metalness: 0.7 })
  const mLuce = new T.MeshStandardMaterial({ color: 0xffe082, emissive: 0xffb300, emissiveIntensity: 1.5, roughness: 0.25 })

  // Spianata sterrata dedicata
  const spianata = new T.Mesh(new T.BoxGeometry(44, 0.06, 44), mTerra)
  spianata.position.y = 0.03
  g.add(spianata)

  // Recinzione perimetrale in legno (lascia libero l'ingresso a sud)
  const paloGeo = new T.BoxGeometry(0.28, 1.35, 0.28)
  const traveGeo = new T.BoxGeometry(4.4, 0.14, 0.14)
  for (let i = -20; i <= 20; i += 4) {
    for (const [x, z, rot] of [[i, -21, 0], [i, 21, 0], [-21, i, Math.PI / 2], [21, i, Math.PI / 2]]) {
      if (z === 21 && Math.abs(x) < 5) continue
      const p = new T.Mesh(paloGeo, mLegno)
      p.position.set(x, 0.68, z)
      g.add(p)
      if (i < 20) {
        if (z === 21 && Math.abs(i + 2) < 5) continue
        const t1 = new T.Mesh(traveGeo, mLegno)
        t1.position.set(rot ? x : i + 2, 0.95, rot ? i + 2 : z)
        t1.rotation.y = rot
        const t2 = t1.clone()
        t2.position.y = 0.5
        g.add(t1, t2)
      }
    }
  }

  // Biglietteria accanto all'ingresso sud
  const cassa = new T.Group()
  cassa.position.set(6.5, 0, 17.2)
  const cCorpo = new T.Mesh(new T.BoxGeometry(3.2, 2.4, 2.2), mRosso)
  cCorpo.position.y = 1.2
  const cTetto = new T.Mesh(new T.BoxGeometry(3.6, 0.25, 2.6), mOro)
  cTetto.position.y = 2.52
  const cVetro = new T.Mesh(new T.BoxGeometry(1.8, 0.9, 0.08), new T.MeshStandardMaterial({ color: 0xffe8a3, emissive: 0xffc107, emissiveIntensity: 0.45 }))
  cVetro.position.set(0, 1.45, 1.12)
  cassa.add(cCorpo, cTetto, cVetro)
  g.add(cassa)

  // Ingresso ad arco con luci calde
  const arco = new T.Group()
  arco.position.set(0, 0, 16)
  for (const s of [-2.8, 2.8]) {
    const pil = new T.Mesh(new T.CylinderGeometry(0.28, 0.32, 4.4, 10), mOro)
    pil.position.set(s, 2.2, 0)
    arco.add(pil)
  }
  const archiTop = new T.Mesh(new T.TorusGeometry(2.8, 0.28, 10, 24, Math.PI), mRosso)
  archiTop.position.y = 4.4
  arco.add(archiTop)
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * Math.PI
    const lamp = new T.Mesh(new T.SphereGeometry(0.14, 8, 8), mLuce)
    lamp.position.set(Math.cos(a) * 2.8, 4.4 + Math.sin(a) * 2.8, 0.26)
    arco.add(lamp)
  }
  g.add(arco)

  // Pista centrale circolare
  const pista = new T.Mesh(new T.CylinderGeometry(8.5, 8.5, 0.08, 32), mSabbia)
  pista.position.y = 0.07
  g.add(pista)

  // Bordo pista
  const bordo = new T.Mesh(new T.TorusGeometry(8.5, 0.25, 8, 36), mRosso)
  bordo.rotation.x = Math.PI / 2
  bordo.position.y = 0.28
  g.add(bordo)

  // Parete cilindrica del tendone a spicchi alternati rossi/bianchi
  const spicchi = 16
  for (let i = 0; i < spicchi; i++) {
    const a0 = (i / spicchi) * Math.PI * 2
    const aLen = (1 / spicchi) * Math.PI * 2
    const mat = i % 2 === 0 ? mRosso : mBianco
    if (i !== 4) {
      const muro = new T.Mesh(new T.CylinderGeometry(16, 16, 5, 1, 1, true, a0, aLen), mat)
      muro.position.y = 2.5
      g.add(muro)
    }
    const tetto = new T.Mesh(new T.ConeGeometry(16.8, 8, 1, 1, true, a0, aLen), mat)
    tetto.position.y = 9
    g.add(tetto)
  }

  // Pennone centrale con punta dorata e luce calda interna
  const palo = new T.Mesh(new T.CylinderGeometry(0.18, 0.22, 14.5, 10), mOro)
  palo.position.y = 7.25
  const punta = new T.Mesh(new T.SphereGeometry(0.45, 10, 10), mLuce)
  punta.position.y = 14.7
  const luceInterna = new T.PointLight(0xffd27d, 45, 34, 1.4)
  luceInterna.position.y = 8.5
  g.add(palo, punta, luceInterna)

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
