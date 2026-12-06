import { useEffect, useState } from 'react'
import { useLocalStorage } from './useLocalStorage.js'
import { BASLANGIC_KAYITLARI, BOS_TASLAK, FORMASYONLAR, FORMA_RENKLERI, ROL_ADI, diz, pozlar } from './veri.js'
import Saha from './components/Saha.jsx'
import Karsilastir from './components/Karsilastir.jsx'

const tarihYaz = (iso) => new Date(iso).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })
const alan = 'w-full rounded-md border border-cizgi bg-panel px-3 py-2 text-sm'
const dugme = 'rounded-md px-3 py-2 text-sm font-medium'
const ana = dugme + ' bg-kahve text-white hover:bg-kahve-koyu'
const ikincil = dugme + ' border border-cizgi bg-panel hover:bg-cizgi/40'

const SISTEM_KOYU = typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches
const VARSAYILAN_GORUNUM = { tema: SISTEM_KOYU ? 'koyu' : 'acik', sekil: 'forma', renk: FORMA_RENKLERI[0].renk, rol: true }

function Secenek({ baslik, children }) {
  return (
    <div>
      <p className="mb-1 text-sm font-medium">{baslik}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  )
}

function Kart({ baslik, children }) {
  return (
    <section className="border-t-2 border-kahve pt-3">
      <h2 className="mb-3 font-baslik text-lg">{baslik}</h2>
      {children}
    </section>
  )
}

function KayitSatiri({ k, aktif, onAc, onSil }) {
  const [emin, setEmin] = useState(false)
  return (
    <li className={'flex items-center gap-2 rounded-md border px-3 py-2 ' + (aktif ? 'border-kahve bg-sari/25' : 'border-cizgi bg-panel')}>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{k.ad}</p>
        <p className="text-xs text-soluk">
          {k.formasyon} · {tarihYaz(k.tarih)}
        </p>
      </div>
      <button type="button" onClick={onAc} className={ikincil}>
        Aç
      </button>
      {emin ? (
        <>
          <button type="button" onClick={onSil} className={dugme + ' bg-red-700 text-white'}>
            Sil
          </button>
          <button type="button" onClick={() => setEmin(false)} className={dugme + ' hover:bg-cizgi/40'}>
            Vazgeç
          </button>
        </>
      ) : (
        <button type="button" onClick={() => setEmin(true)} className={dugme + ' text-tehlike hover:bg-cizgi/40'}>
          Sil
        </button>
      )}
    </li>
  )
}

export default function App() {
  const [taslak, setTaslak] = useLocalStorage('taktik-tahtasi.taslak', BOS_TASLAK)
  const [kayitlar, setKayitlar] = useLocalStorage('taktik-tahtasi.kayitlar', BASLANGIC_KAYITLARI)
  const [sekme, setSekme] = useState('tahta')
  const [secili, setSecili] = useState(null)
  const [mesaj, setMesaj] = useState('')
  const [cizim, setCizim] = useState(false)
  const [gorunum, setGorunum] = useLocalStorage('taktik-tahtasi.gorunum', VARSAYILAN_GORUNUM)
  const g = { ...VARSAYILAN_GORUNUM, ...gorunum }
  const gYama = (yama) => setGorunum({ ...g, ...yama })

  useEffect(() => {
    document.documentElement.dataset.tema = g.tema
  }, [g.tema])

  const etiketler = Object.fromEntries(pozlar(taslak.formasyon).map((e, i) => [`p${i + 1}`, e]))

  const seciliOyuncu = taslak.oyuncular.find((p) => p.id === secili)
  const duzenlenen = kayitlar.find((k) => k.id === taslak.kayitId)

  const tasi = (id, x, y) =>
    setTaslak((t) => ({
      ...t,
      oyuncular: t.oyuncular.map((p) => (p.id === id ? { ...p, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 } : p)),
    }))

  const oyuncuGuncelle = (id, yama) =>
    setTaslak((t) => ({ ...t, oyuncular: t.oyuncular.map((p) => (p.id === id ? { ...p, ...yama } : p)) }))

  const formasyonDegistir = (f) => setTaslak((t) => ({ ...t, formasyon: f, oyuncular: diz(f, t.oyuncular) }))
  const okEkle = (o) => setTaslak((t) => ({ ...t, oklar: [...(t.oklar ?? []), o] }))
  const sonOkuSil = () => setTaslak((t) => ({ ...t, oklar: (t.oklar ?? []).slice(0, -1) }))
  const oklariTemizle = () => setTaslak((t) => ({ ...t, oklar: [] }))
  const sifirla = () => setTaslak((t) => ({ ...t, oyuncular: diz(t.formasyon, t.oyuncular) }))

  const kaydet = (yeni) => {
    if (!taslak.ad.trim()) {
      setMesaj('Kaydetmeden önce taktiğe bir ad ver.')
      return
    }
    const kayit = {
      id: !yeni && duzenlenen ? duzenlenen.id : Date.now().toString(36),
      ad: taslak.ad.trim(),
      formasyon: taslak.formasyon,
      not: taslak.not,
      oyuncular: taslak.oyuncular,
      oklar: taslak.oklar ?? [],
      tarih: new Date().toISOString(),
    }
    setKayitlar((liste) => (liste.some((k) => k.id === kayit.id) ? liste.map((k) => (k.id === kayit.id ? kayit : k)) : [kayit, ...liste]))
    setTaslak((t) => ({ ...t, ad: kayit.ad, kayitId: kayit.id }))
    setMesaj(`"${kayit.ad}" kaydedildi.`)
  }

  const ac = (k) => {
    setTaslak({ ad: k.ad, formasyon: k.formasyon, not: k.not ?? '', kayitId: k.id, oyuncular: k.oyuncular, oklar: k.oklar ?? [] })
    setSecili(null)
    setMesaj(`"${k.ad}" tahtaya açıldı.`)
  }

  const sil = (k) => {
    setKayitlar((liste) => liste.filter((x) => x.id !== k.id))
    if (taslak.kayitId === k.id) setTaslak((t) => ({ ...t, kayitId: null }))
    setMesaj(`"${k.ad}" silindi.`)
  }

  const yeniTahta = () => {
    setTaslak({ ...BOS_TASLAK, oyuncular: diz(BOS_TASLAK.formasyon) })
    setSecili(null)
    setMesaj('Boş tahta açıldı.')
  }

  const secenekler = [
    { id: 'taslak', ad: 'Çalışma tahtası' + (taslak.ad ? ': ' + taslak.ad : ''), formasyon: taslak.formasyon, oyuncular: taslak.oyuncular, oklar: taslak.oklar ?? [], not: taslak.not },
    ...kayitlar,
  ]

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 border-b-2 border-kahve pb-4">
        <div className="flex flex-wrap items-end gap-x-5 gap-y-2">
          {sekme === 'tahta' && (
            <div
              key={taslak.formasyon}
              className="flex shrink-0 overflow-hidden font-baslik text-5xl leading-none tracking-tight whitespace-nowrap text-kahve sm:text-7xl"
              aria-label={`Formasyon ${taslak.formasyon}`}
            >
              {taslak.formasyon.split('').map((c, i) => (
                <span key={i} className="gel" style={{ animationDelay: `${i * 45}ms` }} aria-hidden="true">
                  {c}
                </span>
              ))}
            </div>
          )}
          <div className="pb-1">
            <h1 className="font-baslik text-2xl leading-tight">Taktik Tahtası</h1>
            <p className="max-w-xs text-sm text-soluk">Oyuncuları sürükle, dizilimi kaydet, iki taktiği karşılaştır.</p>
          </div>
        </div>
        <div role="tablist" aria-label="Görünüm" className="flex gap-6">
          {[
            ['tahta', 'Tahta'],
            ['karsilastir', 'Karşılaştır'],
          ].map(([k, ad]) => (
            <button
              key={k}
              role="tab"
              type="button"
              aria-selected={sekme === k}
              onClick={() => {
                setSekme(k)
                setMesaj('')
              }}
              className={'border-b-4 pb-1 font-baslik text-lg ' + (sekme === k ? 'border-kahve text-murekkep' : 'border-transparent text-soluk hover:text-murekkep')}
            >
              {ad}
            </button>
          ))}
        </div>
      </header>

      <p role="status" className="mb-4 min-h-5 text-sm text-kahve">
        {mesaj}
      </p>

      {sekme === 'karsilastir' ? (
        <Karsilastir secenekler={secenekler} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)]">
          <div>
            <Saha oyuncular={taslak.oyuncular} secili={secili} onSec={setSecili} onTasi={tasi} duzenle oklar={taslak.oklar ?? []} cizim={cizim} onOk={okEkle} sekil={g.sekil} renk={g.renk} etiketler={g.rol ? etiketler : null} />
            <p className="mt-3 text-sm text-soluk">
              {cizim
                ? 'Ok çizmek için boş bir yerden sürükle. Oyuncular yine taşınabilir.'
                : 'Oyuncuyu sürükle. Klavyede oyuncuya odaklan, ok tuşlarıyla 1 birim, Shift ile 5 birim oynat.'}
            </p>
          </div>

          <div className="space-y-5">
            <Kart baslik="Taktik">
              <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
                <label className="block text-sm">
                  <span className="mb-1 block font-medium">Taktik adı</span>
                  <input
                    className={alan}
                    value={taslak.ad}
                    maxLength={40}
                    placeholder="Örn. Kontrataka"
                    onChange={(e) => setTaslak((t) => ({ ...t, ad: e.target.value }))}
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block font-medium">Formasyon</span>
                  <select className={alan} value={taslak.formasyon} onChange={(e) => formasyonDegistir(e.target.value)}>
                    {Object.keys(FORMASYONLAR).map((f) => (
                      <option key={f}>{f}</option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="mt-3 block text-sm">
                <span className="mb-1 block font-medium">Not</span>
                <textarea
                  className={alan}
                  rows={2}
                  maxLength={200}
                  value={taslak.not}
                  placeholder="Taktiğin kısa açıklaması"
                  onChange={(e) => setTaslak((t) => ({ ...t, not: e.target.value }))}
                />
              </label>
              <p className="mt-2 text-xs text-soluk">Formasyonu değiştirmek oyuncuları yeniden dizer; numara ve adlar korunur.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={() => kaydet(false)} className={ana}>
                  {duzenlenen ? 'Kaydı güncelle' : 'Kaydet'}
                </button>
                {duzenlenen && (
                  <button type="button" onClick={() => kaydet(true)} className={ikincil}>
                    Yeni kayıt olarak kaydet
                  </button>
                )}
                <button type="button" aria-pressed={cizim} onClick={() => setCizim((c) => !c)} className={cizim ? ana : ikincil}>
                  {cizim ? 'Ok çizimi açık' : 'Ok çiz'}
                </button>
                {(taslak.oklar ?? []).length > 0 && (
                  <>
                    <button type="button" onClick={sonOkuSil} className={ikincil}>
                      Son oku sil
                    </button>
                    <button type="button" onClick={oklariTemizle} className={ikincil}>
                      Okları temizle
                    </button>
                  </>
                )}
                <button type="button" onClick={sifirla} className={ikincil}>
                  Dizilimi sıfırla
                </button>
                <button type="button" onClick={yeniTahta} className={ikincil}>
                  Boş tahta
                </button>
              </div>
            </Kart>

            <Kart baslik="Seçili oyuncu">
              {seciliOyuncu ? (
                <div className="grid gap-3 sm:grid-cols-[6rem_1fr]">
                  <label className="block text-sm">
                    <span className="mb-1 block font-medium">Numara</span>
                    <input
                      className={alan}
                      type="number"
                      min={1}
                      max={99}
                      value={seciliOyuncu.no}
                      onChange={(e) => oyuncuGuncelle(seciliOyuncu.id, { no: Math.min(99, Math.max(1, Number(e.target.value) || 1)) })}
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="mb-1 block font-medium">Ad ({ROL_ADI[seciliOyuncu.rol]})</span>
                    <input
                      className={alan}
                      maxLength={14}
                      value={seciliOyuncu.ad}
                      placeholder="Boş bırakılabilir"
                      onChange={(e) => oyuncuGuncelle(seciliOyuncu.id, { ad: e.target.value })}
                    />
                  </label>
                </div>
              ) : (
                <p className="text-sm text-soluk">Numara ve ad vermek için sahada bir oyuncuya dokun.</p>
              )}
            </Kart>

            <Kart baslik="Görünüm">
              <div className="space-y-4">
                <Secenek baslik="Tema">
                  {[['acik', 'Gündüz'], ['koyu', 'Gece']].map(([k, ad]) => (
                    <button key={k} type="button" aria-pressed={g.tema === k} onClick={() => gYama({ tema: k })} className={g.tema === k ? ana : ikincil}>
                      {ad}
                    </button>
                  ))}
                </Secenek>
                <Secenek baslik="Oyuncu şekli">
                  {[['forma', 'Forma'], ['daire', 'Daire']].map(([k, ad]) => (
                    <button key={k} type="button" aria-pressed={g.sekil === k} onClick={() => gYama({ sekil: k })} className={g.sekil === k ? ana : ikincil}>
                      {ad}
                    </button>
                  ))}
                </Secenek>
                <Secenek baslik="Forma rengi">
                  {FORMA_RENKLERI.map((f) => (
                    <button
                      key={f.renk}
                      type="button"
                      aria-label={f.ad}
                      aria-pressed={g.renk === f.renk}
                      onClick={() => gYama({ renk: f.renk })}
                      className={'size-9 rounded-full border-2 ' + (g.renk === f.renk ? 'border-kahve ring-2 ring-kahve/40' : 'border-cizgi')}
                      style={{ background: f.renk }}
                    />
                  ))}
                </Secenek>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={g.rol} onChange={(e) => gYama({ rol: e.target.checked })} className="size-4 accent-kahve" />
                  Pozisyon etiketlerini göster (KL, STP, OS, FV)
                </label>
              </div>
            </Kart>

            <Kart baslik={`Kayıtlı taktikler (${kayitlar.length})`}>
              {kayitlar.length === 0 ? (
                <p className="text-sm text-soluk">Henüz kayıt yok. Bir ad yazıp Kaydet'e bas.</p>
              ) : (
                <ul className="space-y-2">
                  {kayitlar.map((k) => (
                    <KayitSatiri key={k.id} k={k} aktif={taslak.kayitId === k.id} onAc={() => ac(k)} onSil={() => sil(k)} />
                  ))}
                </ul>
              )}
            </Kart>
          </div>
        </div>
      )}
    </div>
  )
}
