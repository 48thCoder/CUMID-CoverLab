const width = 840
const height = 1200
let grain: HTMLCanvasElement | undefined

// Use a stable, reusable paper texture so it doesn't shimmer on page turns.
function paperGrain() {
  if (grain) return grain
  const tile = document.createElement('canvas')
  tile.width = tile.height = 384
  const ctx = tile.getContext('2d')!
  const pixels = ctx.createImageData(tile.width, tile.height)
  let seed = 736
  for (let i = 0; i < pixels.data.length; i += 4) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    pixels.data[i] = 72
    pixels.data[i + 1] = 54
    pixels.data[i + 2] = 31
    pixels.data[i + 3] = seed >>> 28
  }
  ctx.putImageData(pixels, 0, 0)
  grain = tile
  return tile
}

function sparkle(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(0.14)
  ctx.scale(size, size)
  ctx.beginPath()
  ctx.moveTo(0, -1)
  ctx.quadraticCurveTo(0.14, -0.16, 0.81, 0)
  ctx.quadraticCurveTo(0.12, 0.07, 0, 1)
  ctx.quadraticCurveTo(-0.14, 0.13, -0.82, 0)
  ctx.quadraticCurveTo(-0.07, -0.14, 0, -1)
  ctx.fill()
  ctx.restore()
}

export function drawPage(
  canvas: HTMLCanvasElement,
  side: 'left' | 'right',
  layout: 'Ruled' | 'Dotted' | 'Plain',
  spread: number,
): void {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const left = side === 'left'
  const start = left ? 68 : 100
  const end = start + 672
  ctx.save()
  ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0)
  const paper = ctx.createLinearGradient(0, 0, 0, height)
  paper.addColorStop(0, '#fffef7')
  paper.addColorStop(1, '#f9f5e9')
  ctx.fillStyle = paper
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = ctx.createPattern(paperGrain(), 'repeat')!
  ctx.fillRect(0, 0, width, height)

  ctx.fillStyle = '#615849'
  sparkle(ctx, start + 17, 87, 21)
  ctx.fillStyle = '#ca9335'
  sparkle(ctx, start + 42, 72, 11)
  ctx.fillStyle = '#80786b'
  ctx.font = '500 22px system-ui, sans-serif'
  ctx.textAlign = 'right'
  ctx.fillText('Date', end - 180, 95)
  ctx.fillStyle = '#b8b0a2'
  ctx.fillRect(end - 161, 96, 161, 2)

  if (layout === 'Ruled') {
    ctx.fillStyle = '#d3cfc4'
    for (let y = 172; y <= 1096; y += 42) ctx.fillRect(start, y, 672, 2)
  } else if (layout === 'Dotted') {
    ctx.fillStyle = '#aca69b'
    ctx.beginPath()
    for (let y = 172; y <= 1096; y += 42) {
      for (let x = start; x <= end; x += 42) {
        ctx.moveTo(x + 2.8, y)
        ctx.arc(x, y, 2.8, 0, Math.PI * 2)
      }
    }
    ctx.fill()
  }
  ctx.textAlign = 'center'
  ctx.fillStyle = '#918779'
  ctx.fillText(String(spread * 2 + (left ? 1 : 2)), (start + end) / 2, 1161)

  // A narrow binding shadow transitions to a highlight on the curve of the page.
  const fold = ctx.createLinearGradient(left ? width : 0, 0, left ? 0 : width, 0)
  fold.addColorStop(0, 'rgba(59, 38, 13, .44)')
  fold.addColorStop(0.014, 'rgba(74, 52, 29, .26)')
  fold.addColorStop(0.06, 'rgba(87, 66, 37, .105)')
  fold.addColorStop(0.17, 'rgba(93, 68, 39, 0)')
  fold.addColorStop(0.26, 'rgba(255, 255, 254, .18)')
  fold.addColorStop(0.52, 'rgba(255, 255, 254, 0)')
  fold.addColorStop(0.985, 'rgba(103, 77, 34, .024)')
  fold.addColorStop(1, 'rgba(95, 72, 39, .075)')
  ctx.fillStyle = fold
  ctx.fillRect(0, 0, width, height)
  ctx.restore()
}
