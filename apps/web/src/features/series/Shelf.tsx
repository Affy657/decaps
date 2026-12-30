import { Check, ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { WithInfo } from '@/shared/components/WithInfo/WithInfo'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './Shelf.module.css'

type ShelfProps = {
  readonly title: string
  readonly count?: number
  readonly achievement?: string
  readonly to: string
  readonly info?: string | undefined
  readonly children: ReactNode
}

export function Shelf({ title, count = 0, achievement, to, info, children }: ShelfProps) {
  const { common, series } = useTexts()
  const isAchieved = achievement !== undefined && count > 0
  return (
    <section className={styles.shelf}>
      <WithInfo info={info === undefined ? undefined : { title, text: info }}>
        <h2 className={styles.title}>
          <Link
            className={styles.heading}
            to={to}
            aria-label={isAchieved ? series.name(title, achievement) : undefined}
          >
            {title}
            {count > 0 && (
              <>
                {' '}
                <span className={styles.count}>
                  {isAchieved && <Check className={styles.check} aria-hidden="true" />}
                  {common.number(count)}
                </span>
              </>
            )}
            <ChevronRight className={styles.chevron} aria-hidden="true" />
          </Link>
        </h2>
      </WithInfo>
      {children}
    </section>
  )
}
