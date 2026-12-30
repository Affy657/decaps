import { clsx } from 'clsx'
import { ChevronLeft } from 'lucide-react'
import { FoamEdge } from '@/shared/components/Foam/FoamEdge'
import { GhostButton } from '@/shared/components/Ghosts/GhostButton'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { Bubbles } from '@/shared/components/Rays/Bubbles'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { amberAtTop } from '@/shared/topOfScreen'
import panel from './BeerPanel.module.css'
import stage from './BeerStage.module.css'
import title from './BeerTitle.module.css'
import { FillingBottle } from './FillingBottle'
import styles from './LoadingBeer.module.css'

const BLOCKS = ['heading', 'rating', 'about'] as const

type LoadingBeerProps = { readonly backTo?: string }

export function LoadingBeer({ backTo = PATHS.collection }: LoadingBeerProps) {
  const { common } = useTexts()
  const goBack = useGoBack(backTo)
  return (
    <main className={panel.page}>
      <div ref={amberAtTop} className={stage.stage}>
        <Bubbles moving />
        <div className={stage.toolbar}>
          <IconButton
            icon={ChevronLeft}
            ariaLabel={common.back}
            variant="raised"
            onClick={goBack}
          />
        </div>
        <Ghosts>
          <div className={stage.beer}>
            <div className={stage.picture}>
              <div className={styles.bottle}>
                <FillingBottle />
              </div>
            </div>
            <div className={clsx(title.words, styles.words)}>
              <span className={styles.name}>
                <GhostLine length="full" />
              </span>
              <GhostLine length="long" />
              <GhostLine length="long" />
            </div>
          </div>
          <div className={clsx(stage.formats, styles.format)}>
            <GhostLine length="full" />
          </div>
        </Ghosts>
        <div className={stage.foam}>
          <FoamEdge />
        </div>
      </div>
      <div className={panel.panel} data-surface="light">
        <div className={styles.lines} aria-hidden="true">
          {BLOCKS.map((block) => (
            <span key={block} className={styles[block]}>
              <GhostButton />
            </span>
          ))}
        </div>
      </div>
    </main>
  )
}
