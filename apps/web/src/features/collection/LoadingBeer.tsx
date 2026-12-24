import { ChevronLeft } from 'lucide-react'
import { FoamEdge } from '@/shared/components/Foam/FoamEdge'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { Bubbles } from '@/shared/components/Rays/Bubbles'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import details from './BeerDetails.module.css'
import stage from './BeerStage.module.css'
import { FillingBottle } from './FillingBottle'
import styles from './LoadingBeer.module.css'

const LINES = ['name', 'secondLine', 'facts', 'heading', 'rating'] as const

export function LoadingBeer() {
  const { common } = useTexts()
  const goBack = useGoBack(PATHS.collection)
  return (
    <main className={details.page}>
      <div className={stage.stage}>
        <Bubbles moving />
        <div className={stage.toolbar}>
          <IconButton
            icon={ChevronLeft}
            ariaLabel={common.back}
            variant="raised"
            onClick={goBack}
          />
        </div>
        <output className={styles.bottle} aria-label={common.loading}>
          <FillingBottle />
        </output>
        <div className={styles.foam}>
          <FoamEdge />
        </div>
      </div>
      <div className={details.panel} data-surface="light">
        <div className={styles.lines} aria-hidden="true">
          {LINES.map((line) => (
            <span key={line} className={styles[line]} />
          ))}
        </div>
      </div>
    </main>
  )
}
