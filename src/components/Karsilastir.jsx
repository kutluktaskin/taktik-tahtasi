import { useState } from 'react'
import Saha from './Saha.jsx'
import { olcutler, yerDegistirme } from '../veri.js'

// [anahtar, ad, ölçek üst sınırı (m)]
const SATIRLAR = [
  ['savunma', 'Savunma hattı', 105],
  ['ortaSaha', 'Orta saha hattı', 105],
  ['forvet', 'Hücum hattı', 105],
  ['boy', 'Takım boyu', 105],
  ['en', 'Takım eni', 68],
  ['kompakt', 'Kompaktlık', 40],
]

const m = (v) => (v == null ? '—' : v.toFixed(1) + ' m')
function Ozet({ t, renk }) {
  const ok = (t.oklar ?? []).length
  return (
    <figcaption className="mt-2 text-sm">
      <span className="flex items-center gap-2 font-semibold">
        <i className="inline-block size-3 rounded-full ring-1 ring-kahve" style={{ background: renk }} />
        <span className="truncate">{t.ad || 'Adsız'}</span>
      </span>
      <span className="block text-xs text-soluk">
        {t.formasyon} · {ok} ok
      </span>
      {t.not && <span className="mt-1 block text-xs leading-snug text-soluk">{t.not}</span>}
    </figcaption>
  )
}

function Secici({ etiket, deger, onChange, secenekler, renk }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 flex items-center gap-2 font-medium">
        <span className="inline-block size-3 rounded-full ring-1 ring-kahve" style={{ background: renk }} />
        {etiket}
      </span>
      <select
        value={deger}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-cizgi bg-panel px-3 py-2"
      >
        {secenekler.map((s) => (
          <option key={s.id} value={s.id}>
            {s.ad || 'Adsız'} ({s.formasyon})
          </option>
        ))}
      </select>
    </label>
  )
}

export default function Karsilastir({ secenekler }) {
  const [aId, setAId] = useState(secenekler[1]?.id ?? secenekler[0].id)
  const [bId, setBId] = useState(secenekler[2]?.id ?? secenekler[0].id)
  const [mod, setMod] = useState('ustuste')

  const bul = (id) => secenekler.find((s) => s.id === id) ?? secenekler[0]
  const A = bul(aId)
  const B = bul(bId)
  const oa = olcutler(A.oyuncular)
  const ob = olcutler(B.oyuncular)
  const yer = yerDegistirme(A.oyuncular, B.oyuncular)
  const enCok = yer.reduce((x, y) => (y.mesafe > x.mesafe ? y : x), { mesafe: -1 })
  const ortYer = yer.reduce((t, y) => t + y.mesafe, 0) / yer.length
  const ayni = A.id === B.id
  const esles = A.formasyon === B.formasyon

  return (
    <div className="space-y-6">
      <div className="grid gap-4 border-y border-cizgi py-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <Secici etiket="Birinci taktik" deger={A.id} onChange={setAId} secenekler={secenekler} renk="#f3d36b" />
        <Secici etiket="İkinci taktik" deger={B.id} onChange={setBId} secenekler={secenekler} renk="#86b8ff" />
        <fieldset className="text-sm">
          <legend className="mb-1 font-medium">Görünüm</legend>
          <div className="flex overflow-hidden rounded-md border border-cizgi">
            {[
              ['ustuste', 'Üst üste'],
              ['yanyana', 'Yan yana'],
            ].map(([k, ad]) => (
              <button
                key={k}
                type="button"
                aria-pressed={mod === k}
                onClick={() => setMod(k)}
                className={'px-3 py-2 ' + (mod === k ? 'bg-kahve text-white' : 'bg-panel hover:bg-cizgi/40')}
              >
                {ad}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,460px)_1fr]">
        <div>
          {mod === 'ustuste' ? (
            <Saha oyuncular={A.oyuncular} ikinci={B.oyuncular} bagla={esles} />
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <figure>
                <Saha oyuncular={A.oyuncular} oklar={A.oklar ?? []} />
                <Ozet t={A} renk="#f3d36b" />
              </figure>
              <figure>
                <Saha oyuncular={B.oyuncular} oklar={B.oklar ?? []} />
                <Ozet t={B} renk="#86b8ff" />
              </figure>
            </div>
          )}
          {mod === 'ustuste' && (
            <p className="mt-2 text-sm text-soluk">
              Sarı daire birinci, mavi daire ikinci taktiktir.
              {esles ? ' Kesikli çizgi aynı oyuncunun iki taktikteki yerini bağlar.' : ' Formasyonlar farklı olduğundan oyuncular çizgiyle bağlanmaz.'}
            </p>
          )}
        </div>

        <div className="space-y-4">
          <div>
            <h2 className="mb-1 font-baslik text-lg">Ölçütler</h2>
            <p className="mb-3 flex items-center gap-4 text-sm text-soluk">
              <span className="flex items-center gap-1.5"><i className="inline-block size-3 rounded-full bg-sari ring-1 ring-kahve" />Birinci</span>
              <span className="flex items-center gap-1.5"><i className="inline-block size-3 rounded-full bg-mavi ring-1 ring-kahve" />İkinci</span>
            </p>
            <ul className="divide-y divide-cizgi border-y border-cizgi">
              {SATIRLAR.map(([k, ad, ust]) => {
                const w = (v) => Math.min(100, Math.max(0, ((v ?? 0) / ust) * 100)) + '%'
                const d = oa[k] != null && ob[k] != null ? ob[k] - oa[k] : null
                return (
                  <li key={k} className="py-3">
                    <div className="mb-2 flex items-baseline justify-between gap-3">
                      <span className="text-sm font-semibold">{ad}</span>
                      <span className="text-xs text-soluk">
                        {d == null ? '—' : Math.abs(d) < 0.05 ? 'aynı' : `ikinci ${Math.abs(d).toFixed(1)} m ${d > 0 ? 'fazla' : 'az'}`}
                      </span>
                    </div>
                    {[
                      [oa[k], 'bg-sari', 'Birinci'],
                      [ob[k], 'bg-mavi', 'İkinci'],
                    ].map(([v, renk, et]) => (
                      <div key={et} className="mb-1 flex items-center gap-3 last:mb-0">
                        <div className="h-3 flex-1 overflow-hidden rounded-full bg-cizgi/60" aria-hidden="true">
                          <div className={'h-full rounded-full ring-1 ring-inset ring-kahve/60 ' + renk} style={{ width: w(v) }} />
                        </div>
                        <span className="w-16 text-right text-sm tabular-nums">
                          <span className="sr-only">{et}: </span>
                          {m(v)}
                        </span>
                      </div>
                    ))}
                  </li>
                )
              })}
            </ul>
            <p className="mt-1 text-xs text-soluk">Çubuklar 0 m'den başlar; tam uzunluk 105 m, eni için 68 m, kompaktlık için 40 m.</p>
          </div>

          <div className="border-l-4 border-kahve-acik bg-panel py-1 pl-4 text-sm leading-relaxed">
            {ayni ? (
              <p>İki taraf da aynı taktik. Farkı görmek için farklı bir kayıt seç.</p>
            ) : esles ? (
              <p>
                Oyuncuların ortalama yer değiştirmesi <b>{ortYer.toFixed(1)} m</b>. En çok yer değiştiren oyuncu{' '}
                <b>
                  {enCok.oyuncu.no}
                  {enCok.oyuncu.ad ? ' ' + enCok.oyuncu.ad : ''}
                </b>{' '}
                ({enCok.mesafe.toFixed(1)} m).
              </p>
            ) : (
              <p>
                Formasyonlar farklı ({A.formasyon} ve {B.formasyon}); oyuncu bazlı yer değiştirme yalnızca aynı formasyondaki
                taktikler için hesaplanır. Yukarıdaki hat ölçüleri her durumda karşılaştırılabilir.
              </p>
            )}
          </div>

          <p className="text-xs leading-relaxed text-soluk">
            Ölçüler 68 x 105 m saha üzerinden hesaplanır, kaleci dışarıda tutulur. Hat uzaklığı o roldeki oyuncuların kendi
            kale çizgisine ortalama uzaklığıdır. Takım boyu en önde ve en arkadaki saha oyuncusu arasındaki, eni ise en
            soldaki ve en sağdaki oyuncu arasındaki mesafedir.
          </p>
        </div>
      </div>
    </div>
  )
}
