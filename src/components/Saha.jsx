import { useRef, useState } from 'react'

// Çizim birimi: 1 metre = 10 birim. Saha 68 x 105 m.
const W = 680
const H = 1050
const PAY = 30
const px = (x) => (x * W) / 100
const py = (y) => (y * H) / 100
const sinirla = (v, a, b) => Math.min(b, Math.max(a, v))

const TEBESIR = '#ece8dc'
const SARI = '#f3d36b'
const MAVI = '#86b8ff'
const KALECI = '#e9966a'
const TAHTA = '#1e2a26'
const FORMA = 'M -22 -24 L -10 -28 Q 0 -19 10 -28 L 22 -24 L 36 -8 L 26 2 L 20 -4 L 20 26 L -20 26 L -20 -4 L -26 2 L -36 -8 Z'

function Cizgiler() {
  const c = { fill: 'none', stroke: TEBESIR, strokeWidth: 3, strokeLinecap: 'round', opacity: 0.85 }
  return (
    <g>
      <defs>
        <filter id="tebesir" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" />
        </filter>
        <radialGradient id="isik" cx="50%" cy="45%" r="75%">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.07" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.22" />
        </radialGradient>
      </defs>
      <rect x={-PAY} y={-PAY} width={W + 2 * PAY} height={H + 2 * PAY} fill={TAHTA} />
      {[...Array(10)].map((_, i) => (
        <rect key={i} x="0" y={i * 105} width={W} height="105" fill="#ffffff" opacity={i % 2 ? 0 : 0.035} />
      ))}
      <rect x={-PAY} y={-PAY} width={W + 2 * PAY} height={H + 2 * PAY} fill="url(#isik)" />
      <g {...c} filter="url(#tebesir)">
        <rect x="0" y="0" width={W} height={H} />
        <line x1="0" y1={H / 2} x2={W} y2={H / 2} />
        <circle cx={W / 2} cy={H / 2} r="91.5" />
        <rect x="303.4" y="-20" width="73.2" height="20" />
        <rect x="303.4" y={H} width="73.2" height="20" />
        <rect x="138.5" y="0" width="403" height="165" />
        <rect x="248.5" y="0" width="183" height="55" />
        <rect x="138.5" y={H - 165} width="403" height="165" />
        <rect x="248.5" y={H - 55} width="183" height="55" />
        <path d="M 266.9 165 A 91.5 91.5 0 0 0 413.1 165" />
        <path d="M 266.9 885 A 91.5 91.5 0 0 1 413.1 885" />
      </g>
      <g fill={TEBESIR} opacity="0.85">
        <circle cx={W / 2} cy={H / 2} r="4" />
        <circle cx={W / 2} cy="110" r="4" />
        <circle cx={W / 2} cy={H - 110} r="4" />
      </g>
    </g>
  )
}

function Oyuncu({ p, renk, yazi, r, secili, duzenle, onDown, onKey, sekil = 'daire', etiket }) {
  const o = r / 28
  return (
    <g
      className={'oyuncu' + (secili ? ' secili' : '')}
      transform={`translate(${px(p.x)} ${py(p.y)})`}
      tabIndex={duzenle ? 0 : -1}
      role="button"
      aria-label={`${p.no} numara${p.ad ? ', ' + p.ad : ''}`}
      onPointerDown={(e) => onDown(e, p)}
      onKeyDown={(e) => onKey(e, p)}
      style={duzenle ? undefined : { cursor: 'default' }}
    >
      <circle className="halka" r={r + 10} fill="none" stroke={TEBESIR} strokeWidth="3" strokeDasharray="6 7" />
      {sekil === 'forma' ? (
        <g transform={`scale(${o})`}>
          <path d={FORMA} fill="#000" opacity="0.35" transform="translate(0 5)" />
          <path d={FORMA} fill={renk} stroke={TEBESIR} strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </g>
      ) : (
        <>
          <circle r={r + 2} fill="#000" opacity="0.35" cy="5" />
          <circle r={r} fill={renk} stroke={TEBESIR} strokeWidth="2.5" />
        </>
      )}
      {etiket && (
        <text
          y={-(r + 16)}
          textAnchor="middle"
          fontSize="21"
          fontWeight="700"
          fill={TEBESIR}
          stroke={TAHTA}
          strokeWidth="6"
          paintOrder="stroke"
          style={{ pointerEvents: 'none' }}
        >
          {etiket}
        </text>
      )}
      <text textAnchor="middle" dy={sekil === 'forma' ? '0.5em' : '0.36em'} fontSize={r * 0.95} fontWeight="800" fill={yazi} style={{ pointerEvents: 'none' }}>
        {p.no}
      </text>
      {p.ad && (
        <text
          y={r + 28}
          textAnchor="middle"
          fontSize="25"
          fontWeight="600"
          fill={TEBESIR}
          stroke={TAHTA}
          strokeWidth="6"
          paintOrder="stroke"
          style={{ pointerEvents: 'none' }}
        >
          {p.ad}
        </text>
      )}
    </g>
  )
}

// duzenle=true iken oyuncular sürüklenir (fare, dokunmatik) ve ok tuşlarıyla oynatılır.
// ikinci verilirse ilk taktik sarı, ikinci taktik mavi çizilir; bagla=true iken aynı oyuncular oklarla bağlanır.
export default function Saha({ oyuncular, ikinci = null, secili = null, onSec, onTasi, duzenle = false, bagla = true, oklar = [], cizim = false, onOk, sekil = 'daire', renk = SARI, etiketler = null }) {
  const svg = useRef(null)
  const tutulan = useRef(null)
  const okBasi = useRef(null)
  const [onizleme, setOnizleme] = useState(null)

  const nokta = (e) => {
    const r = svg.current.getBoundingClientRect()
    const vx = -PAY + ((e.clientX - r.left) / r.width) * (W + 2 * PAY)
    const vy = -PAY + ((e.clientY - r.top) / r.height) * (H + 2 * PAY)
    return { x: (vx / W) * 100, y: (vy / H) * 100 }
  }

  const bas = (e, p) => {
    e.stopPropagation()
    onSec?.(p.id)
    if (!duzenle) return
    const n = nokta(e)
    tutulan.current = { id: p.id, dx: p.x - n.x, dy: p.y - n.y }
    svg.current.classList.add('surukleme')
    svg.current.setPointerCapture(e.pointerId)
  }

  const zeminBas = (e) => {
    if (cizim && duzenle) {
      okBasi.current = nokta(e)
      svg.current.setPointerCapture(e.pointerId)
      return
    }
    onSec?.(null)
  }

  const hareket = (e) => {
    if (okBasi.current) {
      const n = nokta(e)
      setOnizleme({ x1: okBasi.current.x, y1: okBasi.current.y, x2: n.x, y2: n.y })
      return
    }
    const t = tutulan.current
    if (!t) return
    const n = nokta(e)
    onTasi(t.id, sinirla(n.x + t.dx, 3, 97), sinirla(n.y + t.dy, 2, 98))
  }

  const birak = () => {
    if (okBasi.current) {
      const o = onizleme
      okBasi.current = null
      setOnizleme(null)
      if (o && Math.hypot(((o.x2 - o.x1) * 68) / 100, ((o.y2 - o.y1) * 105) / 100) > 3) {
        const r = (v) => Math.round(sinirla(v, 0, 100) * 10) / 10
        onOk?.({ id: 'o' + Date.now().toString(36), x1: r(o.x1), y1: r(o.y1), x2: r(o.x2), y2: r(o.y2) })
      }
      return
    }
    tutulan.current = null
    svg.current?.classList.remove('surukleme')
  }

  const tus = (e, p) => {
    if (!duzenle) return
    const adim = e.shiftKey ? 5 : 1
    const yon = { ArrowLeft: [-adim, 0], ArrowRight: [adim, 0], ArrowUp: [0, -adim], ArrowDown: [0, adim] }[e.key]
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onSec?.(p.id)
    }
    if (!yon) return
    e.preventDefault()
    onSec?.(p.id)
    onTasi(p.id, sinirla(p.x + yon[0], 3, 97), sinirla(p.y + yon[1], 2, 98))
  }

  return (
    <div className="rounded-xl p-3 shadow-[0_12px_28px_-12px_rgba(0,0,0,0.55),inset_0_0_0_1px_rgba(255,255,255,0.12)] bg-[linear-gradient(135deg,#4a525a,#2b3136_45%,#3a4249)]">
      <svg
        ref={svg}
        viewBox={`${-PAY} ${-PAY} ${W + 2 * PAY} ${H + 2 * PAY}`}
        className="block w-full rounded-md select-none shadow-[inset_0_2px_10px_rgba(0,0,0,0.6)]"
        style={{ aspectRatio: `${W + 2 * PAY} / ${H + 2 * PAY}`, touchAction: duzenle ? 'none' : 'auto', cursor: cizim ? 'crosshair' : undefined }}
        role="group"
        aria-label="Taktik tahtası"
        onPointerDown={zeminBas}
        onPointerMove={hareket}
        onPointerUp={birak}
        onPointerCancel={birak}
      >
        <defs>
          <marker id="ok" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill={TEBESIR} />
          </marker>
        </defs>
        <Cizgiler />
        {[...oklar, ...(onizleme ? [{ id: 'on', ...onizleme }] : [])].map((o) => (
          <line
            key={o.id}
            x1={px(o.x1)}
            y1={py(o.y1)}
            x2={px(o.x2)}
            y2={py(o.y2)}
            stroke={TEBESIR}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={o.id === 'on' ? '12 10' : undefined}
            opacity={o.id === 'on' ? 0.6 : 0.9}
            markerEnd="url(#ok)"
          />
        ))}
        {ikinci &&
          bagla &&
          oyuncular.map((p) => {
            const q = ikinci.find((o) => o.id === p.id)
            if (!q) return null
            const dx = px(q.x) - px(p.x)
            const dy = py(q.y) - py(p.y)
            const d = Math.hypot(dx, dy)
            if (d < 40) return null
            const k = (d - 26) / d
            return (
              <line
                key={'c' + p.id}
                x1={px(p.x)}
                y1={py(p.y)}
                x2={px(p.x) + dx * k}
                y2={py(p.y) + dy * k}
                stroke={TEBESIR}
                strokeWidth="3.5"
                strokeDasharray="10 8"
                opacity="0.8"
                markerEnd="url(#ok)"
              />
            )
          })}
        {ikinci &&
          ikinci.map((p) => (
            <Oyuncu key={'b' + p.id} p={{ ...p, ad: '' }} renk={MAVI} yazi={TAHTA} r={22} duzenle={false} onDown={() => {}} onKey={() => {}} />
          ))}
        {oyuncular.map((p) => (
          <Oyuncu
            key={p.id}
            p={ikinci ? { ...p, ad: '' } : p}
            renk={p.rol === 'K' && !ikinci ? KALECI : renk}
            yazi={TAHTA}
            sekil={ikinci ? 'daire' : sekil}
            etiket={etiketler && !ikinci ? etiketler[p.id] : null}
            r={ikinci ? 22 : 28}
            secili={secili === p.id}
            duzenle={duzenle}
            onDown={bas}
            onKey={tus}
          />
        ))}
      </svg>
    </div>
  )
}
