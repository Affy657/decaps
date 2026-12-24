import { clsx } from 'clsx'
import { ChevronLeft, Heart } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router'
import { BeerPicture } from '@/features/beers/BeerPicture'
import { FormatTag } from '@/features/beers/FormatTag'
import { FoamEdge } from '@/shared/components/Foam/FoamEdge'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { Bubbles } from '@/shared/components/Rays/Bubbles'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './BeerStage.module.css'
import type { CollectedBeer } from './collectedBeer'
import { stagedFormats } from './stagedFormats'

const FIRST_ENTRY = 'default'

type BeerStageProps = {
  readonly beer: CollectedBeer
  readonly onLike: () => void
}

export function BeerStage({ beer, onLike }: BeerStageProps) {
  const texts = useTexts()
  const navigate = useNavigate()
  const { key } = useLocation()
  const staged = stagedFormats(beer.formats)
  const goBack = () => (key === FIRST_ENTRY ? navigate('/collection') : navigate(-1))

  return (
    <div className={styles.stage}>
      <Bubbles moving />
      <div className={styles.toolbar}>
        <IconButton
          icon={ChevronLeft}
          ariaLabel={texts.beerPage.back}
          variant="raised"
          onClick={() => void goBack()}
        />
        <p className={styles.count}>{texts.collection.formats(beer.formats.length)}</p>
        <IconButton
          icon={Heart}
          ariaLabel={texts.beer.like}
          variant="raised"
          pressed={beer.liked}
          onClick={onLike}
        />
      </div>
      <ul className={clsx(styles.beers, staged.length === 1 && styles.alone)}>
        {staged.map(({ format, volumeCentiliters, scale }) => (
          <li key={format} className={styles.beer} style={{ '--scale': String(scale) }}>
            <BeerPicture name={beer.name} format={format} />
            <div className={styles.tag}>
              <FormatTag format={format} volumeCentiliters={volumeCentiliters} />
            </div>
          </li>
        ))}
      </ul>
      <div className={styles.foam}>
        <FoamEdge />
      </div>
    </div>
  )
}
