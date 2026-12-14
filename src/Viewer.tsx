import {
  useRef,
  useState,
  useEffect,
  useLayoutEffect,
  type CSSProperties,
  type PointerEvent,
} from 'react'
import {
  Book,
  BookOpen,
  BookText,
  Box,
  ChevronLeft,
  ChevronRight,
  Maximize,
  Minimize,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { arts, colors, type Design, type View } from './data'
import { Cover } from './Cover'
import { drawPage } from './pages'
import './viewer.css'

type Props = { design: Design; view: View; setView: (v: View) => void }
const views = { Front: BookText, Inside: BookOpen, Back: Book }
const initial = { x: 19, y: -19, z: -10 }
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max))
// Keep a reset within half a turn even after rotating the diary several times.
const nearestAngle = (current: number, target: number) =>
  target + 360 * Math.round((current - target) / 360)

function Page({
  side,
  paper,
  spread,
}: {
  side: 'left' | 'right'
  paper: Design['paper']
  spread: number
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    drawPage(ref.current!, side, paper, spread)
  }, [side, paper, spread])
  return <canvas ref={ref} width={840} height={1200} className={'leaf ' + side} />
}

export function Viewer({ design, view, setView }: Props) {
  const [full, expand] = useState(false)
  const [spread, setSpread] = useState(0)
  const [turn, setTurn] = useState(0)
  const [rotation, rotate] = useState(initial)
  const [dragging, drag] = useState(false)
  const [moved, move] = useState(false)
  const [zoomed, setZoomed] = useState(false)
  const pointer = useRef({ id: -1, x: 0, y: 0, angle: rotation })
  const stage = useRef<HTMLElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const expandButton = useRef<HTMLButtonElement>(null)
  const opened = view === 'Inside'
  // Shrink the pinned phone preview as the controls scroll into view.
  useLayoutEffect(() => {
    const el = stage.current!.parentElement!
    const media = matchMedia('(max-width:760px) and (min-height:480px)')
    function pin() {
      const inset = media.matches ? Math.max(0, -el.getBoundingClientRect().top) : 0
      el.style.setProperty('--collapse', inset + 'px')
    }
    pin()
    // A breakpoint change may finish layout after the window resize event.
    const observer = new ResizeObserver(pin)
    observer.observe(el)
    window.addEventListener('scroll', pin, { passive: true })
    window.addEventListener('resize', pin)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', pin)
      window.removeEventListener('resize', pin)
    }
  }, [])
  function reset(v: View) {
    const pose =
      v === 'Front' ? initial : v === 'Back' ? { x: 13, y: 164, z: 10 } : { x: 9, y: 0, z: -4 }
    move(false)
    rotate((r) => ({ ...pose, y: nearestAngle(r.y, pose.y) }))
    setZoomed(false)
    setTurn(0)
  }
  function toggleZoom() {
    if (!moved && zoomed) {
      reset(view)
      return
    }
    // Face the selected cover squarely for a closer look at the lettering.
    if (!moved) rotate((r) => ({ x: 0, y: nearestAngle(r.y, view === 'Back' ? 180 : 0), z: 0 }))
    setZoomed(!zoomed)
  }
  useLayoutEffect(() => {
    reset(view)
  }, [view])
  useLayoutEffect(() => {
    // Bring an inscription into view if the user was inspecting the spine or reverse.
    if (Math.cos((rotation.y * Math.PI) / 180) < 0.45 || Math.abs(rotation.x) > 58) reset(view)
  }, [design])
  useLayoutEffect(() => {
    if (!full) return
    const els = Array.from(document.querySelectorAll<HTMLElement>('header, .editor, footer'))
    els.forEach((el) => (el.inert = true))
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    viewport.current?.focus({ preventScroll: true })
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        expandButton.current?.focus({ preventScroll: true })
        expand(false)
      }
    }
    window.addEventListener('keydown', close)
    return () => {
      document.body.style.overflow = prev
      els.forEach((el) => (el.inert = false))
      window.removeEventListener('keydown', close)
    }
  }, [full])
  useEffect(() => {
    if (!turn) return
    const timer = setTimeout(() => setTurn(0), 500)
    return () => clearTimeout(timer)
  }, [turn])
  function pageBy(delta: number) {
    const next = spread + delta
    if (turn || next < 0 || next > 79) return
    setSpread(next)
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) setTurn(delta)
  }
  function start(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || !e.isPrimary) return
    e.currentTarget.setPointerCapture(e.pointerId)
    pointer.current = { id: e.pointerId, x: e.clientX, y: e.clientY, angle: rotation }
    drag(true)
  }
  function onMove(e: PointerEvent<HTMLDivElement>) {
    const p = pointer.current
    if (p.id !== e.pointerId) return
    const dx = e.clientX - p.x,
      dy = e.clientY - p.y
    if (e.pointerType === 'touch' && !full && Math.abs(dy) > Math.abs(dx)) return
    if (Math.abs(dx) + Math.abs(dy) < 3) return
    move(true)
    rotate({ x: clamp(p.angle.x - dy * 0.38, -72, 72), y: p.angle.y + dx * 0.66, z: p.angle.z })
  }
  const style = {
    '--cloth': colors[design.color].hex,
    '--rx': rotation.x + 'deg',
    '--ry': rotation.y + 'deg',
    '--rz': rotation.z + 'deg',
  } as CSSProperties
  return (
    <div className="viewer">
      <section
        ref={stage}
        className={'stage' + (full ? ' enlarged' : '')}
        aria-label="Diary preview"
        role={full ? 'dialog' : 'region'}
        aria-modal={full || undefined}
      >
        <div className="preview-tag">
          <Box size={17} />
          3D Preview
        </div>
        <button
          ref={expandButton}
          className="expand round"
          aria-label={full ? 'Close expanded preview' : 'Expand preview'}
          title={full ? 'Close' : 'Expand preview'}
          onClick={() => expand(!full)}
        >
          {full ? <Minimize /> : <Maximize />}
        </button>
        <div
          ref={viewport}
          className={'viewport' + (opened ? ' open' : '') + (dragging ? ' dragging' : '')}
          style={style}
          data-zoomed={zoomed}
          role="group"
          tabIndex={0}
          aria-label={`3D diary, ${colors[design.color].name}, ${arts[design.art]}, ${design.name || 'no name'}, ${design.paper} paper. Drag or use arrow keys to rotate. Home resets the view.`}
          onKeyDown={(e) => {
            if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return
            if (e.key === 'Home') {
              e.preventDefault()
              reset(view)
              return
            }
            const key = e.key
            if (!key.startsWith('Arrow')) return
            e.preventDefault()
            move(true)
            rotate((r) => ({
              x: clamp(r.x + (key === 'ArrowUp' ? 12 : key === 'ArrowDown' ? -12 : 0), -72, 72),
              y: r.y + (key === 'ArrowRight' ? 20 : key === 'ArrowLeft' ? -20 : 0),
              z: r.z,
            }))
          }}
          onPointerDown={start}
          onPointerMove={onMove}
          onLostPointerCapture={() => {
            pointer.current.id = -1
            drag(false)
          }}
          onDoubleClick={() => reset(view)}
        >
          <div className="zoom">
            <div className="pose">
              <div className="book-body">
                <div className="cast" />
                <div className="cast reverse-shadow" />
                <div className="ribbon" />
                <div className="board bottom-board">
                  <Cover design={design} back />
                </div>
                <div className="edge fore" />
                <div className="edge head" />
                <div className="edge tail" />
                <div className="spine" />
                <div className="sheets">
                  <Page side="right" paper={design.paper} spread={spread} />
                </div>
                <div className="lid">
                  <div className="board top-board">
                    <Cover design={design} opened={opened} />
                  </div>
                  <div className="lining">
                    <Page side="left" paper={design.paper} spread={spread} />
                  </div>
                </div>
                {opened && turn !== 0 && (
                  <div className={'turn ' + (turn > 0 ? 'forward' : 'reverse')}>
                    <Page side="right" paper={design.paper} spread={turn > 0 ? spread - 1 : spread} />
                    <Page side="left" paper={design.paper} spread={turn > 0 ? spread : spread + 1} />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="magnification">
          <button
            className="round"
            aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
            title={zoomed ? 'Zoom out' : 'Zoom in'}
            onClick={toggleZoom}
          >
            {zoomed ? <ZoomOut /> : <ZoomIn />}
          </button>
          {moved && (
            <button
              className="round"
              title="Reset view"
              aria-label="Reset view"
              onClick={() => {
                viewport.current?.focus({ preventScroll: true })
                reset(view)
              }}
            >
              <RotateCcw />
            </button>
          )}
        </div>
        {view === 'Front' && !moved && !zoomed && (
          <div className="drag-note" aria-hidden>
            <svg
              viewBox="0 0 95 70"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 62Q2 29 33 31C51 32 48 52 34 47C17 40 41 5 86 11" strokeDasharray="4 5" />
              <path d="M74 2L87 11L74 19" />
            </svg>
            Drag to rotate
          </div>
        )}
        {opened && (
          <div className="pagination">
            <button
              aria-label="Previous spread"
              aria-disabled={!spread || !!turn}
              onClick={() => pageBy(-1)}
            >
              <ChevronLeft size={17} />
            </button>
            <span aria-live="polite">
              {spread * 2 + 1} – {spread * 2 + 2}
            </span>
            <button
              aria-label="Next spread"
              aria-disabled={spread === 79 || !!turn}
              onClick={() => pageBy(1)}
            >
              <ChevronRight size={17} />
            </button>
          </div>
        )}
        <div className="view-tabs" role="group" aria-label="Diary view">
          {(Object.keys(views) as View[]).map((v) => {
            const Icon = views[v]
            return (
              <button
                aria-pressed={view === v}
                key={v}
                onClick={() => {
                  reset(v)
                  setView(v)
                }}
              >
                <Icon size={17} />
                {v}
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
