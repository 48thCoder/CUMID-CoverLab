export const colors = [
  { name: 'Sunshine Yellow', hex: '#ffce38' },
  { name: 'Blush Pink', hex: '#ffa9bc' },
  { name: 'Lilac', hex: '#c2acf5' },
  { name: 'Sky Blue', hex: '#92c9f0' },
  { name: 'Mint Green', hex: '#9dd5af' },
  { name: 'Tangerine', hex: '#ff8b57' },
  { name: 'Oat Milk', hex: '#f1e6cc' },
]
export const arts = ['Happy Daisy', 'Cool Cat', 'Cloud Nine', 'Love Bug', 'No artwork']
export const fonts = [
  { name: 'Handwritten', family: 'Caveat', weight: 700, coverSize: 106 },
  { name: 'Classic', family: 'Fraunces', weight: 600, coverSize: 76 },
  { name: 'Bold', family: 'Bricolage', weight: 800, coverSize: 78 },
  { name: 'Script', family: 'Pacifico', weight: 400, coverSize: 80 },
]
export const papers = ['Ruled', 'Dotted', 'Plain'] as const
export const price = 499
export const maxName = 16
export type Design = {
  color: number
  art: number
  name: string
  font: number
  paper: (typeof papers)[number]
}
export const defaultDesign: Design = { color: 0, art: 0, name: 'Aanya', font: 0, paper: 'Ruled' }
export const presets: Design[] = arts
  .slice(0, 4)
  .map((_, art) => ({ ...defaultDesign, art, color: [0, 2, 3, 1][art] }))
export type View = 'Front' | 'Inside' | 'Back'
export const money = (n: number) => '₹' + n.toLocaleString('en-IN')
export const same = (a: Design, b: Design) =>
  a.art === b.art && a.color === b.color && a.name === b.name && a.font === b.font && a.paper === b.paper
