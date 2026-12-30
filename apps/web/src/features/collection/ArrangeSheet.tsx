import { clsx } from 'clsx'
import { LayoutGrid, List } from 'lucide-react'
import type { ReactNode } from 'react'
import { CoveringRadio } from '@/shared/components/CoveringRadio/CoveringRadio'
import { SelectField } from '@/shared/components/SelectField/SelectField'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './ArrangeSheet.module.css'
import type { CollectionOrder } from './collectionOrder'
import { COLLECTION_LAYOUTS, type Arrangement } from './collectionView'

const LAYOUT_ICONS = { cards: LayoutGrid, list: List }

type ArrangeSheetProps = {
  readonly open: boolean
  readonly title: string
  readonly orders: readonly CollectionOrder[]
  readonly view: Arrangement
  readonly onChange: (change: Partial<Arrangement>) => void
  readonly onClose: () => void
  readonly footer?: ReactNode
  readonly children?: ReactNode
}

export function ArrangeSheet({
  open,
  title,
  orders,
  view,
  onChange,
  onClose,
  footer,
  children,
}: ArrangeSheetProps) {
  const texts = useTexts()
  return (
    <Sheet
      open={open}
      title={title}
      closeLabel={texts.common.close}
      onClose={onClose}
      footer={footer}
    >
      <div className={styles.groups}>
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
        <SelectField
          label={texts.collection.order}
          choices={orders}
          value={view.order}
          nameOf={(order) => texts.collection.orders[order]}
          onChange={(order) => order && onChange({ order })}
        />
        {children}
      </div>
    </Sheet>
  )
}
