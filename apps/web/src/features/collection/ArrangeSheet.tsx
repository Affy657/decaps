import { clsx } from 'clsx'
import { Check, LayoutGrid, List } from 'lucide-react'
import { Cap } from '@/shared/components/Cap/Cap'
import { CoveringRadio } from '@/shared/components/CoveringRadio/CoveringRadio'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './ArrangeSheet.module.css'
import type { CollectionOrder } from './collectionOrder'
import { COLLECTION_LAYOUTS, type Arrangement } from './collectionView'

const LAYOUT_ICONS = { cards: LayoutGrid, list: List }

type ArrangeSheetProps = {
  readonly open: boolean
  readonly orders: readonly CollectionOrder[]
  readonly view: Arrangement
  readonly onChange: (change: Partial<Arrangement>) => void
  readonly onClose: () => void
}

export function ArrangeSheet({ open, orders, view, onChange, onClose }: ArrangeSheetProps) {
  const texts = useTexts()
  return (
    <Sheet
      open={open}
      title={texts.collection.arrange}
      closeLabel={texts.common.close}
      onClose={onClose}
    >
      <fieldset className={styles.layouts} aria-label={texts.collection.layout}>
        {COLLECTION_LAYOUTS.map((layout) => {
          const Icon = LAYOUT_ICONS[layout]
          return (
            <label
              key={layout}
              className={clsx(styles.layout, layout === view.layout && styles.chosenLayout)}
            >
              <CoveringRadio
                name="layout"
                checked={layout === view.layout}
                onChange={() => onChange({ layout })}
              />
              <Icon aria-hidden="true" />
              {texts.collection.layouts[layout]}
            </label>
          )
        })}
      </fieldset>
      <fieldset className={styles.orders}>
        <legend className={styles.legend}>{texts.collection.order}</legend>
        {orders.map((order) => (
          <label key={order} className={styles.order}>
            <CoveringRadio
              name="order"
              checked={order === view.order}
              onChange={() => onChange({ order })}
            />
            <Cap tone={order === view.order ? 'brown' : 'open'}>
              {order === view.order && <Check className={styles.check} aria-hidden="true" />}
            </Cap>
            {texts.collection.orders[order]}
          </label>
        ))}
      </fieldset>
    </Sheet>
  )
}
