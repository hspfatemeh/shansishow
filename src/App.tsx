
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Plus,
  Trash2,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  PartyPopper,
  Pencil,
  X
} from 'lucide-react'

type Entry = {
  id: number
  label: string
}

const COLORS = [
  '#FF6B8A',
  '#FFC857',
  '#7C6CF2',
  '#38C9B5',
  '#FF914D',
  '#5B9BFF',
  '#E879F9',
  '#A3D977',
  '#F06DAB',
  '#48A9A6',
  '#9B7EDE',
  '#E5A84B'
]

const STARTERS = [
  'پیتزا بخورم',
  'برم بیرون',
  'فیلم ببینم',
  'بخوابم',
  'به کراشم پیام بدم'
]

// جملات عمومی؛ مناسب برای هر موضوعی که کاربر وارد کند
const LINES = [
  'بالاخره یکی از گزینه‌ها از بلاتکلیفی نجات پیدا کرد!',
  'انتخاب نهایی اعلام شد؛ لطفاً با اعتمادبه‌نفس اجراش کن!',
  'شانس تصمیم گرفت؛ حالا نوبت توئه که باهاش کنار بیای!',
  'این انتخاب از این لحظه وارد تاریخچه تصمیم‌های تو شد.',
  'گردونه حرف آخر رو زد؛ بحث اضافه ممنوع!',
  'اگر عالی شد، کار شانس بود؛ اگر نه، تقصیر گردونه است!',
  'تو فقط چرخوندی؛ مسئولیت این ماجرا با کائناته!',
  'نتیجه مشخص شد؛ قیافه‌ات رو طوری نگیر که خبر نداشتی!',
  'این گزینه امروز برنده شد؛ بهش فرصت بده خودشو ثابت کنه!',
  'جلسه تصمیم‌گیری پایان یافت؛ مصوبه لازم‌الاجراست!',
  'شانس امروز با اعتمادبه‌نفس کامل نظر داد.',
  'ممکنه بهترین انتخاب نباشه، ولی قطعاً انتخاب امروزه!',
  'این نتیجه تصادفی بود؛ لطفاً دنبال منطق نگرد!',
  'بعضی تصمیم‌ها رو باید به شانس سپرد؛ مثل همین یکی!',
  'تبریک! از شر یکی از تصمیم‌های سختت خلاص شدی!',
  'امروز گردونه جای عقل و منطق تصمیم گرفت!',
  'لطفاً از نتیجه تعجب نکن؛ خودت دکمه چرخوندن رو زدی!',
  'سرنوشت انتخابش رو کرد؛ حالا ببین چه اتفاقی می‌افته!',
  'این انتخاب تأیید شد؛ امکان اعتراض وجود ندارد!',
  'شانس گفت همین! ما هم فعلاً حرفی نداریم.'
]

const pick = <T,>(items: T[]): T =>
  items[Math.floor(Math.random() * items.length)]

function jokeFor() {
  return pick(LINES)
}

export default function App() {
  const [items, setItems] = useState<Entry[]>(() => {
    try {
      const saved = localStorage.getItem('shansishow-items')
      return saved
        ? JSON.parse(saved) as Entry[]
        : STARTERS.map((label, i) => ({ id: i + 1, label }))
    } catch {
      return STARTERS.map((label, i) => ({ id: i + 1, label }))
    }
  })

  const [draft, setDraft] = useState('')
  const [spinning, setSpinning] = useState(false)
  const [rotation, setRotation] = useState(0)
  const [winner, setWinner] = useState<Entry | null>(null)
  const [joke, setJoke] = useState('')
  const [soundOn, setSoundOn] = useState(true)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editDraft, setEditDraft] = useState('')
  const [toast, setToast] = useState('')

  const audioRef = useRef<AudioContext | null>(null)
  const wheelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    localStorage.setItem('shansishow-items', JSON.stringify(items))
  }, [items])

  // محاسبه دقیق قطاع‌ها
  const segments = useMemo(() => {
    const count = Math.max(items.length, 1)

    return items.map((item, index) => ({
      ...item,
      color: COLORS[index % COLORS.length],
      start: index * 360 / count,
      angle: 360 / count
    }))
  }, [items])

  // رنگ هر قطاع و خط جداکننده
  // شروع گرادیان از صفر درجه یعنی اولین قطاع دقیقاً از بالای گردونه آغاز می‌شود
  const wheelBackground = useMemo(() => {
    if (!segments.length) return '#30264c'

    const stops = segments.map(segment => {
      const end = segment.start + segment.angle
      const separator = Math.max(segment.start, end - 0.8)

      return `
        ${segment.color} ${segment.start}deg ${separator}deg,
        rgba(255,255,255,0.95) ${separator}deg ${end}deg
      `
    }).join(',')

    return `conic-gradient(from 0deg, ${stops})`
  }, [segments])

  function beep(frequency = 520, duration = 0.045) {
    if (!soundOn) return

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as typeof window & {
          webkitAudioContext?: typeof AudioContext
        }).webkitAudioContext

      if (!AudioCtx) return

      audioRef.current ??= new AudioCtx()

      const ctx = audioRef.current

      if (ctx.state === 'suspended') {
        void ctx.resume()
      }

      const oscillator = ctx.createOscillator()
      const gain = ctx.createGain()

      oscillator.type = 'sine'
      oscillator.frequency.value = frequency

      gain.gain.setValueAtTime(0.0001, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(
        0.08,
        ctx.currentTime + 0.008
      )
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        ctx.currentTime + duration
      )

      oscillator.connect(gain)
      gain.connect(ctx.destination)

      oscillator.start()
      oscillator.stop(ctx.currentTime + duration)
    } catch {
      // صدا اختیاری است
    }
  }

  function addItem() {
    const label = draft.trim()

    if (!label) return

    if (items.length >= 12) {
      setToast('حداکثر ۱۲ گزینه می‌تونی داشته باشی.')
      return
    }

    if (
      items.some(
        item => item.label.toLowerCase() === label.toLowerCase()
      )
    ) {
      setToast('این گزینه از قبل وجود داره!')
      return
    }

    setItems(prev => [
      ...prev,
      { id: Date.now(), label }
    ])

    setDraft('')
    setWinner(null)
    setJoke('')
    setToast('گزینه اضافه شد.')
  }

  function removeItem(id: number) {
    setItems(prev => prev.filter(item => item.id !== id))

    if (winner?.id === id) {
      setWinner(null)
      setJoke('')
    }
  }

  function saveEdit(id: number) {
    const label = editDraft.trim()

    if (!label) return

    if (
      items.some(
        item =>
          item.id !== id &&
          item.label.toLowerCase() === label.toLowerCase()
      )
    ) {
      setToast('این گزینه از قبل وجود داره!')
      return
    }

    setItems(prev =>
      prev.map(item =>
        item.id === id ? { ...item, label } : item
      )
    )

    setEditingId(null)
    setWinner(null)
    setJoke('')
  }

  // انتخاب تصادفی و توقف دقیق وسط قطاع برنده
  function spin() {
    if (spinning || items.length < 2) {
      if (items.length < 2) {
        setToast('برای چرخاندن، حداقل دو گزینه اضافه کن.')
      }
      return
    }

    setWinner(null)
    setJoke('')

    const index = Math.floor(Math.random() * items.length)
    const selected = items[index]

    const segmentAngle = 360 / items.length

    // زاویه مرکز قطاع برنده نسبت به بالای گردونه
    const centerAngle = index * segmentAngle + segmentAngle / 2

    // نشانگر در بالای گردونه قرار دارد
    // بنابراین باید مرکز قطاع دقیقاً زیر نشانگر قرار بگیرد
    const targetMod = (360 - centerAngle + 360) % 360

    const currentMod = ((rotation % 360) + 360) % 360

    const delta = (targetMod - currentMod + 360) % 360

    const extraSpins = 5 + Math.floor(Math.random() * 3)

    const nextRotation =
      rotation + 360 * extraSpins + delta

    setSpinning(true)
    setRotation(nextRotation)

    beep(300, 0.08)

    window.setTimeout(() => {
      setSpinning(false)
      setWinner(selected)
      setJoke(jokeFor())
      beep(760, 0.18)
    }, 5200)
  }

  function resetItems() {
    setItems(
      STARTERS.map((label, i) => ({
        id: i + 1,
        label
      }))
    )

    setWinner(null)
    setJoke('')
    setEditingId(null)
    setToast('گزینه‌های اولیه برگشتند.')
  }

  async function shareResult() {
    if (!winner) return

    const text =
      `گردونه شانسی‌شو انتخاب کرد: ${winner.label}\n` +
      `${joke}\n` +
      'تو هم شانست رو امتحان کن!'

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'نتیجه شانسی‌شو',
          text
        })
      } catch {
        // کاربر ممکن است اشتراک‌گذاری را لغو کند
      }
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(text)
      setToast('نتیجه کپی شد؛ بفرست برای دوستات!')
    } else {
      setToast(text)
    }
  }

  useEffect(() => {
    if (!toast) return

    const timer = window.setTimeout(() => {
      setToast('')
    }, 2600)

    return () => window.clearTimeout(timer)
  }, [toast])

  const wheelSize = items.length

  return (
    <main className="app-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <header className="topbar">
        <div className="brand-mark">
          <Sparkles size={20} />
        </div>

        <div>
          <div className="brand-name">شانسی‌شو</div>
          <div className="brand-sub">
            SHANSI SHOW · SPIN YOUR FATE
          </div>
        </div>

        <button
          className="sound-button"
          onClick={() => setSoundOn(v => !v)}
          aria-label="تغییر صدا"
        >
          {soundOn ? <Volume2 size={19} /> : <VolumeX size={19} />}
        </button>
      </header>

      <section className="hero">
        <div className="eyebrow">
          <span className="live-dot" />
          تصمیم‌گیری با مسئولیت خودت
        </div>

        <h1>
          بسپارش به <span>شانس!</span>
        </h1>

        <p>
          گزینه‌هاتو بچین، گردونه رو بچرخون، با نتیجه کنار بیا!
        </p>
      </section>

      <section className="wheel-panel">
        <div className="wheel-stage">
          <div className="pointer" />

          <div
            className={`wheel ${spinning ? 'is-spinning' : ''}`}
            ref={wheelRef}
            style={{
              background: wheelBackground,
              transform: `rotate(${rotation}deg)`
            }}
          >
            {segments.map(segment => {
              const mid = segment.start + segment.angle / 2

              // زاویه مرکز هر قطاع
              // -90 درجه باعث می‌شود صفر درجه از بالای گردونه شروع شود
              const radians = (mid - 90) * Math.PI / 180

              // فاصله نوشته از مرکز گردونه
              const radius =
                wheelSize >= 10 ? 34 :
                wheelSize >= 7 ? 37 : 39

              const left = 50 + Math.cos(radians) * radius
              const top = 50 + Math.sin(radians) * radius

              return (
                <div
                  className="wheel-label"
                  key={segment.id}
                  style={{
                    position: 'absolute',
                    left: `${left}%`,
                    top: `${top}%`,
                    transform: 'translate(-50%, -50%)',
                    width: wheelSize >= 10 ? '58px' : '82px',
                    textAlign: 'center',
                    zIndex: 2,
                    pointerEvents: 'none',
                    color: '#ffffff',
                    textShadow: '0 1px 4px rgba(0,0,0,0.65)',
                    fontSize: wheelSize >= 10 ? '10px' : '12px',
                    lineHeight: 1.4,
                    fontWeight: 800,
                    overflowWrap: 'anywhere'
                  }}
                >
                  <span>
                    {segment.label.length > 13
                      ? `${segment.label.slice(0, 12)}…`
                      : segment.label}
                  </span>
                </div>
              )
            })}

            <div className="wheel-center">
              <span>بچرخون</span>
              <Sparkles size={19} />
            </div>
          </div>

          <div className="wheel-shadow" />
        </div>

        <button
          className="spin-button"
          onClick={spin}
          disabled={spinning || items.length < 2}
        >
          {spinning ? (
            <>
              <span className="button-loader" />
              داره سرنوشتتو تعیین می‌کنه...
            </>
          ) : (
            <>
              <Sparkles size={20} />
              بچرخون ببین چی میشه!
            </>
          )}
        </button>

        <div className="wheel-hint">
          هر گزینه شانس برابری برای انتخاب شدن داره
        </div>
      </section>

      {winner && (
        <section className="result-card" aria-live="polite">
          <div className="result-confetti">
            <PartyPopper size={22} />
          </div>

          <div className="result-caption">
            حکم نهایی گردونه
          </div>

          <div className="result-title">
            {winner.label}
          </div>

          <p className="result-joke">
            «{joke}»
          </p>

          <div className="result-actions">
            <button
              className="share-button"
              onClick={shareResult}
            >
              اشتراک نتیجه
            </button>

            <button
              className="again-button"
              onClick={spin}
            >
              <RotateCcw size={17} />
              دوباره
            </button>
          </div>
        </section>
      )}

      <section className="options-panel">
        <div className="section-heading">
          <div>
            <span className="section-kicker">
              YOUR OPTIONS
            </span>

            <h2>
              گزینه‌های من <span>{items.length}/12</span>
            </h2>
          </div>

          <button
            className="reset-button"
            onClick={resetItems}
          >
            <RotateCcw size={15} />
            پیش‌فرض
          </button>
        </div>

        <form
          className="add-form"
          onSubmit={e => {
            e.preventDefault()
            addItem()
          }}
        >
          <input
            value={draft}
            onChange={e => setDraft(e.target.value)}
            maxLength={32}
            placeholder="هر چیزی دوست داری بنویس..."
            aria-label="گزینه جدید"
          />

          <button
            type="submit"
            disabled={!draft.trim() || items.length >= 12}
          >
            <Plus size={20} />
            افزودن
          </button>
        </form>

        <div className="option-list">
          {items.map((item, index) => (
            <div className="option-row" key={item.id}>
              <span
                className="option-color"
                style={{
                  background: COLORS[index % COLORS.length]
                }}
              />

              {editingId === item.id ? (
                <form
                  className="edit-form"
                  onSubmit={e => {
                    e.preventDefault()
                    saveEdit(item.id)
                  }}
                >
                  <input
                    autoFocus
                    value={editDraft}
                    onChange={e => setEditDraft(e.target.value)}
                    maxLength={32}
                  />

                  <button
                    type="submit"
                    className="icon-action save-action"
                  >
                    ثبت
                  </button>

                  <button
                    type="button"
                    className="icon-action"
                    onClick={() => setEditingId(null)}
                  >
                    <X size={16} />
                  </button>
                </form>
              ) : (
                <>
                  <span className="option-label">
                    {item.label}
                  </span>

                  <button
                    className="icon-action"
                    aria-label="ویرایش گزینه"
                    onClick={() => {
                      setEditingId(item.id)
                      setEditDraft(item.label)
                    }}
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    className="icon-action delete-action"
                    aria-label="حذف گزینه"
                    onClick={() => removeItem(item.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </>
              )}
            </div>
          ))}

          {items.length === 0 && (
            <div className="empty-state">
              هنوز گزینه‌ای نداری. اولین گزینه رو اضافه کن!
            </div>
          )}
        </div>

        <div className="panel-footer">
          <span>{items.length} گزینه روی گردونه</span>
          <span>ذخیره خودکار روی همین گوشی</span>
        </div>
      </section>

      <footer>
        <span>
          ساخته شده برای تصمیم‌های سخت و انتخاب‌های مسخره
        </span>
        <strong>SHANSI SHOW ✦</strong>
      </footer>

      {toast && <div className="toast">{toast}</div>}
    </main>
  )
}
