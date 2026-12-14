import { lazy, Suspense, useEffect, useRef, useState, useLayoutEffect, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Check,
  ChevronDown,
  Heart,
  Menu,
  Pencil,
  ShoppingBag,
  X,
  Plus,
  BookOpen,
  Truck,
  Minus,
  ArrowRight,
} from 'lucide-react'
import {
  arts,
  colors,
  fonts,
  defaultDesign,
  papers,
  presets,
  price,
  same,
  money,
  maxName,
  type Design,
  type View,
} from './data'
import { Artwork, Cover } from './Cover'
import { Viewer } from './Viewer'
import './style.css'

const Collection = lazy(() => import('./Collection'))

// A small repeatable texture is shared by the cover and its surroundings.
function grain() {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 150
  const c = tile.getContext('2d')!
  const pixels = c.createImageData(150, 150)
  for (let i = 0; i < pixels.data.length; i += 4) {
    pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = Math.random() * 255
    pixels.data[i + 3] = 124
  }
  c.putImageData(pixels, 0, 0)
  document.documentElement.style.setProperty('--grain', 'url(' + tile.toDataURL() + ')')
}
grain()

function Brand() {
  return (
    <span className="brand">
      <svg viewBox="0 0 50 50" fill="currentColor" aria-hidden>
        <g transform="rotate(-12 25 25)">
          <path
            fill="#ffce31"
            stroke="currentColor"
            strokeWidth="2.3"
            d="M25 8C32-4 43 4 40 14C52 14 51 28 43 30C50 40 38 48 31 42C27 53 14 49 15 39C3 44-2 31 7 25C-3 17 7 6 15 12C14 2 23 0 25 8Z"
          />
          <ellipse cx="20" cy="21" rx="1.9" ry="4.2" />
          <ellipse cx="29.5" cy="21" rx="1.9" ry="4.2" />
          <path
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="2.4"
            d="M16 28Q24 40 34 28"
          />
        </g>
      </svg>
      <span>CUMID CoverLab</span>
    </span>
  )
}
function Rays() {
  return (
    <svg className="rays" viewBox="0 0 42 42" aria-hidden>
      <path
        fill="currentColor"
        d="M4 25Q2 25 3 21L9 4Q11-1 15 2Q18 4 14 9L7 23Q6 25 4 25 M14 29Q12 28 15 25L31 11Q36 7 39 12Q40 15 35 18L18 28Q15 30 14 29 M18 37Q17 34 21 34L37 32Q43 32 41 37Q40 40 36 39L21 38Z"
      />
    </svg>
  )
}
function Modal({ close, title, children }: { close: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const el = ref.current!
    el.showModal()
    const old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      el.close()
      document.body.style.overflow = old
    }
  }, [])
  return (
    <dialog
      className="popup"
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="popup-heading">
        <h2>{title}</h2>
        <button className="dismiss" aria-label="Close" onClick={close}>
          <X />
        </button>
      </div>
      <div className="popup-content">{children}</div>
    </dialog>
  )
}
type Item = { design: Design; quantity: number }
function useList(key: string) {
  const [list, setList] = useState<Item[]>(() => {
    try {
      const data = JSON.parse(localStorage.getItem(key) || '[]')
      return Array.isArray(data)
        ? data.filter(
            (i) =>
              i?.design &&
              colors[i.design.color] &&
              arts[i.design.art] &&
              fonts[i.design.font] &&
              typeof i.design.name === 'string' &&
              papers.includes(i.design.paper) &&
              Number.isInteger(i.quantity) &&
              i.quantity > 0 &&
              i.quantity <= 99,
          )
        : []
    } catch {
      return []
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(list))
    } catch {
      /* Session state still works without storage. */
    }
  }, [list, key])
  return [list, setList] as const
}
type Panel = 'shop' | 'story' | 'menu' | 'bag' | 'saved' | null
function App() {
  const [design, change] = useState(defaultDesign)
  const [view, setView] = useState<View>('Front')
  const [panel, show] = useState<Panel>(null)
  const [bag, setBag] = useList('cumid.bag.1')
  const [saved, setSaved] = useList('cumid.saved.1')
  const [toast, notify] = useState('')
  const count = bag.reduce((n, item) => n + item.quantity, 0)
  const liked = saved.some((i) => same(i.design, design))
  const close = () => show(null)
  const edit = (patch: Partial<Design>) => {
    change({ ...design, ...patch })
    setView(patch.paper ? 'Inside' : 'Front')
  }
  const load = (d: Design) => {
    close()
    edit(d)
    setView('Front')
    window.scrollTo({ top: 0 })
  }
  const save = () => {
    setSaved(liked ? saved.filter((i) => !same(i.design, design)) : [{ design, quantity: 1 }, ...saved])
    notify(liked ? 'Removed from saved designs' : 'Design saved')
  }
  useEffect(() => {
    if (toast) {
      const id = setTimeout(() => notify(''), 2500)
      return () => clearTimeout(id)
    }
  }, [toast])
  function add(d: Design) {
    setBag((old) =>
      old.some((i) => same(i.design, d))
        ? old.map((i) => (same(i.design, d) ? { ...i, quantity: Math.min(i.quantity + 1, 99) } : i))
        : [{ design: d, quantity: 1 }, ...old],
    )
    notify('')
    show('bag')
  }
  function update(index: number, quantity: number) {
    const setter = panel === 'saved' ? setSaved : setBag
    setter((items) =>
      quantity === 0
        ? items.filter((_, i) => i !== index)
        : items.map((it, i) => (i === index ? { ...it, quantity } : it)),
    )
  }
  const links = (
    <>
      <button onClick={() => show('shop')}>
        Shop <ChevronDown size={15} />
      </button>
      <button
        className="current"
        aria-current="page"
        onClick={() => {
          close()
          window.scrollTo({ top: 0 })
        }}
      >
        Customize
        <svg aria-hidden viewBox="0 0 100 10" preserveAspectRatio="none">
          <path
            d="M3 8Q35 0 96 5Q100 8 92 8Q51 5 3 10Z"
            fill="#ffca20"
            stroke="#ffca20"
            strokeWidth="2"
          />
        </svg>
      </button>
      <button onClick={() => show('story')}>Our Story</button>
    </>
  )
  return (
    <>
      <header id="top">
        <div className="wrap bar">
          <button
            className="hamburger"
            aria-label="Menu"
            aria-haspopup="dialog"
            onClick={() => show('menu')}
          >
            <Menu />
          </button>
          <a href="#top" aria-label="CUMID CoverLab home">
            <Brand />
          </a>
          <nav aria-label="Main">{links}</nav>
          <div className="actions">
            <button
              aria-label={'Saved designs, ' + saved.length}
              title="Saved designs"
              onClick={() => show('saved')}
            >
              <Heart fill={saved.length ? '#ffabae' : 'none'} />
              {saved.length > 0 && <span className="dot" />}
            </button>
            <button
              className="bag"
              onClick={() => show('bag')}
              aria-label={'Shopping bag, ' + count + (count === 1 ? ' item' : ' items')}
            >
              <ShoppingBag />
              <span>Bag</span>
              <strong key={count}>{count}</strong>
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        <Viewer design={design} view={view} setView={setView} />
        <div className="editor">
          <div className="intro">
            <h1>
              The Pocket Diary
              <Rays />
            </h1>
            <div className="meta">
              <strong>{money(price)}</strong>
              <span>A6</span>
              <i />
              160 pages
              <i />
              100 GSM
            </div>
          </div>
          <div className="option" role="group" aria-label="Cover color">
            <h2>
              Cover color <span>{colors[design.color].name}</span>
            </h2>
            <div className="colors">
              {colors.map(({ name, hex }, color) => (
                <button
                  key={name}
                  aria-label={name}
                  title={name}
                  aria-pressed={design.color === color}
                  onClick={() => edit({ color })}
                >
                  <span style={{ backgroundColor: hex }}>
                    {design.color === color && <Check size={18} strokeWidth={2.5} />}
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div className="option" role="group" aria-label="Cover design">
            <h2>
              Cover design <span>{arts[design.art]}</span>
            </h2>
            <div className="motifs">
              {arts.map((name, art) => (
                <button
                  key={name}
                  title={name}
                  aria-label={name}
                  aria-pressed={design.art === art}
                  onClick={() => edit({ art })}
                >
                  <Artwork index={art} />
                </button>
              ))}
            </div>
          </div>
          <div className="option">
            <h2>
              <label htmlFor="name">Personalize it</label>
            </h2>
            <div className="typing">
              <div className="input">
                <Pencil size={17} />
                <input
                  id="name"
                  aria-label="Personalize it with a name"
                  aria-describedby="character-count"
                  placeholder="Your name"
                  autoComplete="off"
                  spellCheck={false}
                  value={design.name}
                  onFocus={(e) => {
                    e.target.select()
                    setView('Front')
                  }}
                  onChange={(e) => edit({ name: Array.from(e.target.value).slice(0, maxName).join('') })}
                />
                <small id="character-count">
                  {Array.from(design.name).length}/{maxName}
                </small>
              </div>
              <div className="typeface">
                <span
                  aria-hidden
                  className={fonts[design.font].family === 'Caveat' ? 'handwritten' : undefined}
                  style={{
                    fontFamily: fonts[design.font].family,
                    fontWeight: fonts[design.font].weight,
                  }}
                >
                  {fonts[design.font].name}
                </span>
                <ChevronDown size={16} />
                <select
                  aria-label="Name font"
                  value={design.font}
                  onChange={(e) => edit({ font: Number(e.target.value) })}
                >
                  {fonts.map((f, i) => (
                    <option key={i} value={i}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          <div className="option" role="group" aria-label="Paper type">
            <h2>Paper type</h2>
            <div className="papers">
              {papers.map((paper) => (
                <button
                  key={paper}
                  aria-pressed={design.paper === paper}
                  onClick={() => edit({ paper })}
                >
                  <i className={paper} />
                  {paper}
                </button>
              ))}
            </div>
          </div>
          <div className="purchase">
            <button className="add" onClick={() => add(design)}>
              <ShoppingBag size={20} />
              Add to bag <span>—</span> {money(price)}
            </button>
            <button
              className="like"
              title={liked ? 'Unsave design' : 'Save design'}
              aria-label={liked ? 'Unsave design' : 'Save design'}
              aria-pressed={liked}
              onClick={save}
            >
              <Heart key={String(liked)} fill={liked ? '#ff8c99' : 'none'} />
            </button>
          </div>
          <div className="details">
            <details>
              <summary>
                <BookOpen size={19} />
                Product details
                <Plus />
                <Minus />
              </summary>
              <p>
                A pocket-sized A6 hardcover with 160 ivory pages of 100 GSM paper, a ribbon bookmark and
                an elastic closure. Choose ruled, dotted or plain pages and add up to 16 characters to
                the cover.
              </p>
            </details>
            <details>
              <summary>
                <Truck size={20} />
                Shipping &amp; returns
                <Plus />
                <Minus />
              </summary>
              <p>
                This is a storefront preview. Adding a diary to your bag saves your choices on this
                device. No payment, shipping or returns are processed here.
              </p>
            </details>
          </div>
        </div>
      </main>
      <div role="status">
        {toast && (
          <div className="toast" key={toast}>
            <Check size={17} />
            {toast}
          </div>
        )}
      </div>
      {(panel === 'bag' || panel === 'saved') && (
        <Suspense fallback={<div role="status" className="toast">Loading…</div>}>
          <Collection
            kind={panel}
            onClose={close}
            onChange={update}
            items={panel === 'bag' ? bag : saved}
            onAdd={add}
            onEdit={load}
          />
        </Suspense>
      )}
      {panel === 'menu' && (
        <Modal title="Menu" close={close}>
          <nav>{links}</nav>
        </Modal>
      )}
      {panel === 'shop' && (
        <Modal title="Pocket Diaries" close={close}>
          <div className="shop">
            {presets.map((d) => (
              <button
                key={d.art}
                onClick={() => load({ ...d, name: design.name, font: design.font, paper: design.paper })}
              >
                <div style={{ background: colors[d.color].hex + '50' }}>
                  <div>
                    <Cover design={{ ...d, name: design.name, font: design.font }} />
                  </div>
                </div>
                <b>{arts[d.art]}</b> {money(price)}
              </button>
            ))}
          </div>
        </Modal>
      )}
      {panel === 'story' && (
        <Modal title="Our Story" close={close}>
          <div className="story">
            <div>
              <Artwork index={0} />
            </div>
            <p>
              Some thoughts start as a list on the bus. Others begin with a doodle in the margin. We
              built CUMID CoverLab to help you design a diary that keeps both close at hand.
            </p>
            <p>
              Choose a character for the cover, add your name and pick the pages you love to write on.
              What goes inside is up to you.
            </p>
            <button className="add" onClick={close}>
              Customize a diary <ArrowRight size={18} />
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
