import { Star } from 'lucide-react'
import { useState } from 'react'
import { BeerPicture } from '@/features/beers/BeerPicture'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { sortedCollectionPath } from '@/features/collection/collectionView'
import { onShelf, type CollectedExtra } from '@/features/extras/collectedExtra'
import { useExtras } from '@/features/extras/useExtras'
import { Cap } from '@/shared/components/Cap/Cap'
import { FormatIcon } from '@/shared/components/FormatIcon/FormatIcon'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { averageRatingOf, countFormats } from './collectionStatistics'
import { FigureTile } from './FigureTile'
import styles from './MyFigures.module.css'
import { MyFormats } from './MyFormats'

const SHOWN_CANS = 3

function FormatsFigure({ beers }: { readonly beers: readonly CollectedBeer[] }) {
  const { collection, common, profile } = useTexts()
  const [open, setOpen] = useState(false)
  const count = beers.flatMap(({ formats }) => formats).length
  const title = collection.formats(count)
  return (
    <>
      <FigureTile
        onOpen={() => setOpen(true)}
        value={common.number(count)}
        noun={profile.figures.formats(count)}
        picture={
          <span className={styles.formats}>
            <FormatIcon format="bottle33" />
            <FormatIcon format="can33" />
          </span>
        }
      />
      <Sheet open={open} title={title} closeLabel={common.close} onClose={() => setOpen(false)}>
        <MyFormats title={title} formats={countFormats(beers)} />
      </Sheet>
    </>
  )
}

function BeerFigures({ beers }: { readonly beers: readonly CollectedBeer[] }) {
  const { beer, common, profile } = useTexts()
  const average = averageRatingOf(beers)
  return (
    <>
      <li>
        <FigureTile
          to={PATHS.collection}
          value={common.number(beers.length)}
          noun={profile.figures.beers(beers.length)}
          picture={
            <span className={styles.cap}>
              <Cap>{null}</Cap>
            </span>
          }
        />
      </li>
      <li>
        <FormatsFigure beers={beers} />
      </li>
      {average !== null && (
        <li>
          <FigureTile
            to={sortedCollectionPath('bestRated')}
            value={beer.ratingNumber(average)}
            noun={profile.figures.average}
            picture={<Star className={styles.star} />}
          />
        </li>
      )}
    </>
  )
}

function ExtrasFigure({ extras }: { readonly extras: readonly CollectedExtra[] }) {
  const texts = useTexts()
  return (
    <FigureTile
      to={PATHS.extras}
      value={texts.common.number(extras.length)}
      noun={texts.extras.noun}
      picture={
        <span className={styles.cans}>
          {extras.slice(0, SHOWN_CANS).map((owned) => (
            <span key={owned.extra.id} className={styles.can}>
              <BeerPicture beer={onShelf(owned)} format={owned.extra.format} />
            </span>
          ))}
        </span>
      }
    />
  )
}

export function MyFigures({ beers }: { readonly beers: readonly CollectedBeer[] }) {
  const { data: extras = [] } = useExtras()
  if (beers.length === 0 && extras.length === 0) return null
  return (
    <div className={styles.card} data-surface="light">
      <ul className={styles.figures}>
        {beers.length > 0 && <BeerFigures beers={beers} />}
        {extras.length > 0 && (
          <li>
            <ExtrasFigure extras={extras} />
          </li>
        )}
      </ul>
    </div>
  )
}
