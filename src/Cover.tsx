import { useLayoutEffect, useRef, type CSSProperties } from 'react'
import { Ban } from 'lucide-react'
import { colors, fonts, type Design } from './data'
import image from './assets/art.webp'
import './cover.css'

const sheet = new Image()
sheet.fetchPriority = 'high'
sheet.src = image
const ready = sheet.decode()

export function Artwork({ index }: { index: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const node = ref.current
    if (!node) return
    // Resample the sprite at the display resolution, including small thumbnails.
    const paint = () => {
      const size = Math.round(node.clientWidth * Math.max(window.devicePixelRatio, 1.45))
      if (!size) return
      const ctx = node.getContext('2d')!
      node.width = node.height = size
      ctx.imageSmoothingQuality = 'high'
      const w = sheet.width / 2,
        h = sheet.height / 2
      ctx.drawImage(sheet, (index % 2) * w, Math.floor(index / 2) * h, w, h, 0, 0, size, size)
    }
    const observer = new ResizeObserver(() => {
      if (sheet.naturalWidth) paint()
    })
    observer.observe(node)
    ready.then(paint)
    return () => observer.disconnect()
  }, [index])
  return index === 4 ? (
    <Ban aria-hidden size={27} strokeWidth={1.4} />
  ) : (
    <canvas ref={ref} aria-hidden className="artwork" />
  )
}

function Name({ name, font }: { name: string; font: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const { weight, coverSize, family } = fonts[font]
    const face = `${weight} ${coverSize}px ${family}`
    let live = true
    function draw() {
      if (!live) return
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.font = face
      ctx.fillStyle = '#151311'
      ctx.textAlign = 'center'
      const text = name.trim()
      const width = ctx.measureText(text).width
      const scale = Math.min(1, 600 / Math.max(1, width))
      ctx.save()
      ctx.translate(330, 83)
      ctx.scale(scale, scale)
      ctx.fillText(text, 0, 27)
      ctx.restore()
    }
    draw()
    document.fonts.load(face).then(draw)
    return () => {
      live = false
    }
  }, [font, name])
  return <canvas className="inscription" ref={ref} width={660} height={178} />
}

export function Cover({
  design,
  back = false,
  opened = false,
}: {
  design: Design
  back?: boolean
  opened?: boolean
}) {
  const { color, art, font, name } = design
  return (
    <div
      aria-hidden
      className={'diary-cover' + (back ? ' rear' : '') + (opened ? ' unfastened' : '')}
      style={{ '--cloth': colors[color].hex } as CSSProperties}
    >
      {back ? (
        <div className="rear-logo">
          CUMID CoverLab
        </div>
      ) : (
        <div className={'cover-print' + (art === 4 ? ' bare' : '') + (name.trim() ? '' : ' untitled')}>
          {art !== 4 && (
            <div className="cover-motif" key={art}>
              <Artwork index={art} />
            </div>
          )}
          <Name name={name} font={font} />
        </div>
      )}
      <div className="cloth-shading" />
      <div className="elastic" />
    </div>
  )
}
