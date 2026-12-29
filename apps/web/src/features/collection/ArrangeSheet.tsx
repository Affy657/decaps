import { clsx } from 'clsx'
import { LayoutGrid, List } from 'lucide-react'
import { CoveringRadio } from '@/shared/components/CoveringRadio/CoveringRadio'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './ArrangeSheet.module.css'
import type { CollectionOrder } from './collectionOrder'
import { COLLECTION_LAYOUTS, type Arrangement } from './collectionView'
import { OrderChoice } from './OrderChoice'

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
        <OrderChoice
          orders={orders}
          names={texts.collection.orders}
          chosen={view.order}
          onChoose={(order) => onChange({ order })}
        />
      </fieldset>
    </Sheet>
  )
}
