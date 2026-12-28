import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import { BANK_BACK, BANK_FRONT, BANK_MIDDLE } from '@/shared/components/Foam/foamShapes'
import { StickerTitle } from '@/shared/components/StickerTitle/StickerTitle'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './FoamOverflow.module.css'
import { foamHeightOf, stretchOf } from './pull'
import { useOverflow } from './useOverflow'
import { usePull } from './usePull'

const LAYERS = [
  { name: 'back', shape: BANK_BACK },
  { name: 'middle', shape: BANK_MIDDLE },
  { name: 'front', shape: BANK_FRONT },
] as const

export function FoamOverflow({ children }: { readonly children: ReactNode }) {
  const { collection } = useTexts()
  const { isOverflowing, overflow } = useOverflow()
  const { pageRef, pull } = usePull(overflow)
  return (
    <>
      <div
        ref={pageRef}
        className={clsx(styles.page, pull > 0 && styles.pulled)}
        style={{ '--stretch': `${stretchOf(pull)}px` }}
        inert={isOverflowing}
      >
        {children}
      </div>
      <div
        className={clsx(styles.foam, pull > 0 && styles.held, isOverflowing && styles.overflowing)}
        style={{ '--pulled-foam': `${foamHeightOf(pull)}px` }}
      >
        {LAYERS.map(({ name, shape }) => (
          <div key={name} className={clsx(styles.layer, styles[name])}>
            <svg className={styles.bank} viewBox="0 406 390 112" aria-hidden="true">
              <path d={shape} />
            </svg>
          </div>
        ))}
        {isOverflowing && (
          <div className={styles.word} data-surface="light" role="status">
            <StickerTitle size="lg">{collection.overflow}</StickerTitle>
          </div>
        )}
      </div>
    </>
  )
}
