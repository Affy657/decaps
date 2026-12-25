import { ChevronLeft } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Navigate } from 'react-router'
import { Problem } from '@/features/account/Problem'
import { BeerTile } from '@/features/beers/BeerTile'
import type { CollectedBeer, Collection } from '@/features/collection/collectedBeer'
import { LoadingCollection } from '@/features/collection/LoadingCollection'
import { useCollection } from '@/features/collection/useCollection'
import { OutageScreen } from '@/features/outage/OutageScreen'
import { Button } from '@/shared/components/Button/Button'
import { Cap } from '@/shared/components/Cap/Cap'
import { FoamEdge } from '@/shared/components/Foam/FoamEdge'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { PageHeader } from '@/shared/components/PageHeader/PageHeader'
import { Bubbles } from '@/shared/components/Rays/Bubbles'
import { vibrate } from '@/shared/feedback/vibrations'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { afterTap, favoriteBeersOf, favoritesFirst, isFull } from './favoriteChoice'
import styles from './FavoritesPage.module.css'
import { FAVORITE_PLACES } from './FavoriteTiles'
import { UnsavedChanges } from './UnsavedChanges'
import { useReplaceFavorites } from './useReplaceFavorites'
import { useUnsavedChanges } from './useUnsavedChanges'

const NOT_CHOSEN = -1

type FavoriteOptionProps = {
  readonly beer: CollectedBeer
  readonly position: number
  readonly onTap: () => void
}

function FavoriteOption({ beer, position, onTap }: FavoriteOptionProps) {
  const texts = useTexts()
  const { name, formats } = beer
  const isChosen = position !== NOT_CHOSEN
  const place = position + 1
  return (
    <button
      type="button"
      className={isChosen ? styles.chosen : styles.beer}
      aria-label={isChosen ? texts.favorites.chosen(name, place) : name}
      aria-pressed={isChosen}
      onClick={onTap}
    >
      {isChosen && (
        <span className={styles.place} aria-hidden="true">
          <Cap tone="accent">{place}</Cap>
        </span>
      )}
      <BeerTile beer={beer} format={formats[0].format} rating={null} />
    </button>
  )
}

type FavoritesScreenProps = {
  readonly count?: number
  readonly onBack: () => void
  readonly children: ReactNode
}

function FavoritesScreen({ count, onBack, children }: FavoritesScreenProps) {
  const texts = useTexts()
  return (
    <main className={styles.page}>
      <div className={styles.bubbles}>
        <Bubbles moving />
      </div>
      <PageHeader
        title={texts.favorites.title}
        start={
          <IconButton
            icon={ChevronLeft}
            ariaLabel={texts.common.back}
            variant="highlighted"
            onClick={onBack}
          />
        }
      >
        {count !== undefined && (
          <p className={styles.count}>{texts.favorites.count(count, FAVORITE_PLACES)}</p>
        )}
      </PageHeader>
      {children}
    </main>
  )
}

type FavoriteChoiceProps = {
  readonly collection: Collection
  readonly onBack: () => void
}

function FavoriteChoice({ collection, onBack }: FavoriteChoiceProps) {
  const texts = useTexts()
  const replacement = useReplaceFavorites()
  const saved = favoriteBeersOf(collection).map(({ id }) => id)
  const [chosen, setChosen] = useState<readonly string[]>(saved)
  const [refusals, setRefusals] = useState(0)
  const { blocker, markSaved } = useUnsavedChanges(chosen.join() !== saved.join())

  const tap = (beer: string) => {
    const isRefused = isFull(chosen) && !chosen.includes(beer)
    vibrate(isRefused ? 'refused' : 'tap')
    setRefusals(isRefused ? refusals + 1 : 0)
    setChosen(afterTap(chosen, beer))
  }

  const save = () =>
    replacement.mutate(chosen, {
      onSuccess: () => {
        markSaved()
        onBack()
      },
    })

  return (
    <FavoritesScreen count={chosen.length} onBack={onBack}>
      <ul className={styles.beers}>
        {favoritesFirst(collection).map((beer) => (
          <li key={beer.id}>
            <FavoriteOption
              beer={beer}
              position={chosen.indexOf(beer.id)}
              onTap={() => tap(beer.id)}
            />
          </li>
        ))}
      </ul>
      <div className={styles.footer} data-surface="light">
        <FoamEdge />
        <div className={styles.save}>
          <output className={styles.refusal}>
            {refusals > 0 && (
              <span key={refusals} className={styles.shaken}>
                {texts.favorites.full}
              </span>
            )}
          </output>
          <Problem error={replacement.error} />
          <Button fullWidth loading={replacement.isPending} onClick={save}>
            {texts.favorites.save}
          </Button>
        </div>
      </div>
      <UnsavedChanges blocker={blocker} />
    </FavoritesScreen>
  )
}

export function FavoritesPage() {
  const texts = useTexts()
  const goBack = useGoBack(PATHS.profile)
  const { collection, problem, retry } = useCollection()
  if (collection?.beers.length === 0) return <Navigate to={PATHS.profile} replace />
  if (collection !== undefined) return <FavoriteChoice collection={collection} onBack={goBack} />
  return (
    <FavoritesScreen onBack={goBack}>
      {problem === null ? (
        <LoadingCollection text={texts.collection.loadingText} />
      ) : (
        <OutageScreen problem={problem} onRetry={retry} />
      )}
    </FavoritesScreen>
  )
}
