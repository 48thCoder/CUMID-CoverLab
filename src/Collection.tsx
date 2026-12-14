import { useLayoutEffect, useRef } from 'react'
import { Download, Heart, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { arts, colors, fonts, money, price, same, type Design } from './data'
import { Cover } from './Cover'
import './collection.css'

type Item = { design: Design; quantity: number }
type Props = {
  kind: 'bag' | 'saved'
  items: Item[]
  onClose: () => void
  onEdit: (design: Design) => void
  onChange: (index: number, quantity: number) => void
  onAdd: (design: Design) => void
}

const amount = (n: number) => money(n * price)
const finish = (d: Design) => [colors[d.color].name, arts[d.art], d.paper].join(' · ')
const inscription = (d: Design) =>
  d.name.trim() ? `“${d.name}” · ${fonts[d.font].name}` : 'No inscription'

function downloadSummary(items: Item[], total: number) {
  const lines = items.map(({ design, quantity }, i) =>
    [
      `${i + 1}. Pocket Diary × ${quantity}    ${amount(quantity)}`,
      finish(design),
      inscription(design),
    ].join('\n'),
  )
  const text = [
    'CUMID CoverLab  /  Bag summary',
    ...lines,
    `Subtotal    ${amount(total)}`,
    'Preview only. No order has been placed.',
  ].join('\n\n')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
  link.download = 'cumid-coverlab-bag.txt'
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1500)
}

export default function Collection({ kind, items, onClose, onEdit, onChange, onAdd }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const pendingFocus = useRef<Design | number | null>(null)
  const bag = kind === 'bag'
  const count = bag ? items.reduce((sum, item) => sum + item.quantity, 0) : items.length
  const Icon = bag ? ShoppingBag : Heart

  useLayoutEffect(() => {
    const el = dialog.current!
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    el.showModal()
    return () => {
      el.close()
      document.body.style.overflow = previous
    }
  }, [])

  // When an action removes its own button, keep focus on the related diary.
  useLayoutEffect(() => {
    const target = pendingFocus.current
    if (target === null) return
    pendingFocus.current = null
    const index =
      typeof target === 'number'
        ? Math.min(target, items.length - 1)
        : items.findIndex((item) => same(item.design, target))
    const row = dialog.current!.querySelectorAll('.collection-list li')[index]
    const button =
      row?.querySelector('button') ?? dialog.current!.querySelector<HTMLButtonElement>('.collection-cta')
    button?.focus({ preventScroll: true })
    const visibleTarget = row ?? button
    visibleTarget?.scrollIntoView({ block: 'nearest' })
  }, [items, kind])

  return (
    <dialog
      className="collection"
      ref={dialog}
      aria-labelledby="collection-title"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="collection-body">
        <div className="collection-heading">
          <h2 id="collection-title">{bag ? 'Your bag' : 'Saved designs'}</h2>
          <span aria-live="polite">{count}</span>
          <button className="collection-icon" aria-label="Close" onClick={onClose}>
            <X size={22} />
          </button>
        </div>
        {!count ? (
          <div className="collection-empty">
            <Icon size={44} strokeWidth={1.6} />
            <strong>{bag ? 'Your bag is empty' : 'No saved designs yet'}</strong>
            <p>
              {bag
                ? 'Choose a cover and add your diary to the bag.'
                : 'Tap the heart to save a design here.'}
            </p>
            <button className="collection-cta" onClick={onClose}>
              Customize a diary
            </button>
          </div>
        ) : (
          <>
            <ul className="collection-list" key={kind}>
              {items.map(({ design, quantity }, i) => (
                <li key={JSON.stringify(design)}>
                  <button
                    className="collection-thumbnail"
                    onClick={() => onEdit(design)}
                    aria-label={`Preview ${finish(design)}, ${inscription(design)}`}
                  >
                    <Cover design={design} />
                  </button>
                  <div className="collection-details">
                    <strong>Pocket Diary</strong>
                    <p>{finish(design)}</p>
                    <p>{inscription(design)}</p>
                    <div className="collection-actions">
                      {bag ? (
                        <div
                          className="collection-stepper"
                          role="group"
                          aria-label={`Quantity for ${finish(design)}, ${inscription(design)}`}
                        >
                          <button
                            aria-label="Decrease quantity"
                            disabled={quantity <= 1}
                            onClick={() => onChange(i, quantity - 1)}
                          >
                            <Minus size={15} />
                          </button>
                          <span>{quantity}</span>
                          <button
                            aria-label="Increase quantity"
                            disabled={quantity >= 99}
                            onClick={() => onChange(i, quantity + 1)}
                          >
                            <Plus size={15} />
                          </button>
                        </div>
                      ) : (
                        <button
                          className="collection-add"
                          onClick={() => {
                            pendingFocus.current = design
                            onAdd(design)
                          }}
                        >
                          <ShoppingBag size={15} /> Add to bag
                        </button>
                      )}
                      <b>{amount(bag ? quantity : 1)}</b>
                    </div>
                  </div>
                  <button
                    className="collection-icon"
                    aria-label={`Remove ${finish(design)}, ${inscription(design)}`}
                    onClick={() => {
                      pendingFocus.current = i
                      onChange(i, 0)
                    }}
                  >
                    <Trash2 size={17} />
                  </button>
                </li>
              ))}
            </ul>
            <div className="collection-footer">
              {bag && (
                <>
                  <div aria-live="polite">
                    <strong>Subtotal</strong>
                    <b>{amount(count)}</b>
                  </div>
                  <p>Preview only. Download a copy of your selections.</p>
                  <button className="collection-cta" onClick={() => downloadSummary(items, count)}>
                    <Download size={18} /> Download bag summary
                  </button>
                </>
              )}
              <button className="collection-continue" onClick={onClose}>
                Keep customizing
              </button>
            </div>
          </>
        )}
      </div>
    </dialog>
  )
}
