// Formasyon tanımları: her satır [rol, oyuncu sayısı]; kaleci ayrıca eklenir.
export const FORMASYONLAR = {
  '4-4-2': [['D', 4], ['O', 4], ['F', 2]],
  '4-3-3': [['D', 4], ['O', 3], ['F', 3]],
  '4-2-3-1': [['D', 4], ['O', 2], ['O', 3], ['F', 1]],
  '4-1-4-1': [['D', 4], ['O', 1], ['O', 4], ['F', 1]],
  '3-5-2': [['D', 3], ['O', 5], ['F', 2]],
  '3-4-3': [['D', 3], ['O', 4], ['F', 3]],
  '5-3-2': [['D', 5], ['O', 3], ['F', 2]],
}

export const FORMA_RENKLERI = [
  { ad: 'Sarı', renk: '#f3d36b' },
  { ad: 'Kırmızı', renk: '#e8736b' },
  { ad: 'Beyaz', renk: '#f4f1e8' },
  { ad: 'Yeşil', renk: '#8fd19e' },
  { ad: 'Mor', renk: '#b79cf0' },
]

export const ROL_ADI = { K: 'Kaleci', D: 'Defans', O: 'Orta saha', F: 'Forvet' }

// Saha ölçüsü (metre). Tahtada x ve y 0-100 arası yüzdedir; y=100 kendi kale çizgisidir.
export const SAHA_ENI = 68
export const SAHA_BOYU = 105

const SATIR_GENISLIGI = { 1: 0, 2: 34, 3: 56, 4: 72, 5: 80 }
const yuvarla = (n) => Math.round(n * 10) / 10

// Formasyonu sahaya dizer; varsa mevcut oyuncuların numara ve adını sırayla korur.
export function diz(formasyon, mevcut = []) {
  const satirlar = FORMASYONLAR[formasyon]
  const n = satirlar.length
  const yerler = [{ rol: 'K', x: 50, y: 92 }]
  satirlar.forEach(([rol, adet], s) => {
    const y = n === 1 ? 45 : 74 - s * (58 / (n - 1))
    const g = SATIR_GENISLIGI[adet]
    for (let i = 0; i < adet; i++) {
      const x = adet === 1 ? 50 : 50 - g / 2 + (i * g) / (adet - 1)
      yerler.push({ rol, x, y })
    }
  })
  return yerler.map((p, i) => ({
    id: 'p' + (i + 1),
    no: mevcut[i]?.no ?? i + 1,
    ad: mevcut[i]?.ad ?? '',
    rol: p.rol,
    x: yuvarla(p.x),
    y: yuvarla(p.y),
  }))
}

const ortalama = (liste) => (liste.length ? liste.reduce((a, b) => a + b, 0) / liste.length : null)

// Metre cinsinden taktik ölçütleri (kaleci hariç saha oyuncuları üzerinden).
export function olcutler(oyuncular) {
  const saha = oyuncular.filter((p) => p.rol !== 'K')
  const kaleMesafe = (p) => ((100 - p.y) * SAHA_BOYU) / 100
  const yanMesafe = (p) => (p.x * SAHA_ENI) / 100
  const hat = (rol) => ortalama(saha.filter((p) => p.rol === rol).map(kaleMesafe))
  const ys = saha.map(kaleMesafe)
  const xs = saha.map(yanMesafe)
  const mx = ortalama(xs)
  const my = ortalama(ys)
  return {
    savunma: hat('D'),
    ortaSaha: hat('O'),
    forvet: hat('F'),
    boy: Math.max(...ys) - Math.min(...ys),
    en: Math.max(...xs) - Math.min(...xs),
    kompakt: ortalama(saha.map((p) => Math.hypot(yanMesafe(p) - mx, kaleMesafe(p) - my))),
  }
}

// Aynı oyuncunun iki taktikteki yer değiştirmesi (metre).
export function yerDegistirme(a, b) {
  return a
    .map((p) => {
      const q = b.find((r) => r.id === p.id)
      if (!q) return null
      const d = Math.hypot(((p.x - q.x) * SAHA_ENI) / 100, ((p.y - q.y) * SAHA_BOYU) / 100)
      return { oyuncu: p, mesafe: d }
    })
    .filter(Boolean)
}

const sinirla = (v, a, b) => Math.min(b, Math.max(a, v))

// Hazır kayıtları üretmek için: kendi kaleden uzaklığı d' = d * boyOlcek + kayma (yüzde) yapar, genişliği ölçekler.
function bicimle(oyuncular, boyOlcek, enOlcek, kayma = 0) {
  return oyuncular.map((p) =>
    p.rol === 'K'
      ? p
      : {
          ...p,
          x: yuvarla(sinirla(50 + (p.x - 50) * enOlcek, 4, 96)),
          y: yuvarla(sinirla(100 - ((100 - p.y) * boyOlcek + kayma), 3, 97)),
        },
  )
}

export const BOS_TASLAK = {
  ad: '',
  formasyon: '4-3-3',
  not: '',
  kayitId: null,
  oklar: [],
  oyuncular: diz('4-3-3'),
}

export const BASLANGIC_KAYITLARI = [
  {
    id: 'hazir-1',
    ad: 'Alçak blok',
    formasyon: '4-4-2',
    not: 'İki hat dar ve kale önüne yakın; boş alanı kapatmaya odaklı.',
    tarih: '2026-01-01T00:00:00.000Z',
    oyuncular: bicimle(diz('4-4-2'), 0.78, 0.85),
  },
  {
    id: 'hazir-2',
    ad: 'Yüksek pres',
    formasyon: '4-3-3',
    not: 'Hatlar rakip yarı sahaya itilmiş; forvetler geniş açılıyor.',
    tarih: '2026-01-01T00:00:00.000Z',
    oyuncular: bicimle(diz('4-3-3'), 0.75, 1.05, 21),
  },
]

// Oyuncu sırasına (p1..p11) göre saha üzerindeki kısa pozisyon etiketleri. Ekranda soldan sağa dizilir.
export function pozlar(formasyon) {
  const satirlar = FORMASYONLAR[formasyon]
  const liste = ['KL']
  satirlar.forEach(([rol, adet], s) => {
    const sonraki = satirlar[s + 1]
    let e
    if (rol === 'D') {
      e = { 3: ['STP', 'STP', 'STP'], 4: ['SLB', 'STP', 'STP', 'SĞB'], 5: ['SLB', 'STP', 'STP', 'STP', 'SĞB'] }[adet]
    } else if (rol === 'O') {
      if (adet === 3) e = sonraki?.[0] === 'F' && sonraki[1] === 1 ? ['SLK', 'OOS', 'SĞK'] : ['OS', 'OS', 'OS']
      else e = { 1: ['DOS'], 2: ['DOS', 'DOS'], 4: ['SLK', 'OS', 'OS', 'SĞK'], 5: ['SLK', 'OS', 'OS', 'OS', 'SĞK'] }[adet]
    } else {
      e = { 1: ['FV'], 2: ['FV', 'FV'], 3: ['SLK', 'FV', 'SĞK'] }[adet]
    }
    liste.push(...e)
  })
  return liste
}
