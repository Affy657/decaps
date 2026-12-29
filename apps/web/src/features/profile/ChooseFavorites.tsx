import { useState } from 'react'
import { Problem } from '@/features/account/Problem'
import { ArrangedBeers } from '@/features/collection/ArrangedBeers'
import type { CollectedBeer, Collection } from '@/features/collection/collectedBeer'
import type { Favorite } from '@/features/collection/collectionCache'
import { Button } from '@/shared/components/Button/Button'
import { FoamEdge } from '@/shared/components/Foam/FoamEdge'
import { vibrate } from '@/shared/feedback/vibrations'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './ChooseFavorites.module.css'
import { ChosenFavorites, type ChosenFavorite } from './ChosenFavorites'
import {
  FAVORITE_PLACES,
  afterTap,
  favoriteBeersOf,
  favoriteOf,
  isFull,
  isSameChoice,
  placeOf,
  withFormat,
} from './favoriteChoice'
import { FavoriteOption } from './FavoriteOption'
import { FavoriteSheet } from './FavoriteSheet'
import { UnsavedChanges } from './UnsavedChanges'
import { useReplaceFavorites } from './useReplaceFavorites'
import { useUnsavedChanges } from './useUnsavedChanges'

type ChooseFavoritesProps = {
  readonly collection: Collection
  readonly onBack: () => void
}

export function ChooseFavorites({ collection, onBack }: ChooseFavoritesProps) {
  const texts = useTexts()
  const replacement = useReplaceFavorites()
  const { beers } = collection
  const saved = favoriteBeersOf(collection).map(favoriteOf)
  const [choice, setChoice] = useState<readonly Favorite[] | null>(null)
  const chosen = choice ?? saved
  const [refusals, setRefusals] = useState(0)
  const [opened, setOpened] = useState<string | null>(null)
  const { blocker, markSaved } = useUnsavedChanges(!isSameChoice(chosen, saved))
  const favorites = chosen.flatMap(({ beer: id, format }): readonly ChosenFavorite[] => {
    const beer = beers.find((known) => known.id === id)
    return beer === undefined ? [] : [{ beer, format }]
  })

  const tap = (beer: CollectedBeer) => {
    const isRefused = isFull(chosen) && placeOf(chosen, beer) < 0
    vibrate(isRefused ? 'refused' : 'tap')
    setRefusals(isRefused ? refusals + 1 : 0)
    setChoice(afterTap(chosen, beer))
  }

  const remove = (beer: CollectedBeer) => {
    tap(beer)
    setOpened(null)
  }

  const save = () =>
    replacement.mutate(chosen, {
      onSuccess: () => {
        markSaved()
        onBack()
      },
    })

  return (
    <>
      <ArrangedBeers
        beers={beers}
        owner="you"
        header={{
          title: texts.favorites.title,
          detail: texts.favorites.count(chosen.length, FAVORITE_PLACES),
          onBack,
        }}
        choice={{
          title: texts.favorites.yourBeers,
          first: saved.map(({ beer }) => beer),
          renderBeer: (beer, layout) => {
            const place = placeOf(chosen, beer)
            return (
              <FavoriteOption
                beer={beer}
                format={(chosen[place] ?? favoriteOf(beer)).format}
                layout={layout}
                place={place < 0 ? null : place + 1}
                onTap={() => tap(beer)}
              />
            )
          },
        }}
      />
      <div className={styles.footer} data-surface="light">
        <FoamEdge />
        <div className={styles.choice}>
          <output className={styles.refusal}>
            {refusals > 0 && (
              <span key={refusals} className={styles.shaken}>
                {texts.favorites.full}
              </span>
            )}
          </output>
          <ChosenFavorites favorites={favorites} onOpen={({ id }) => setOpened(id)} />
          <Problem error={replacement.error} />
          <Button fullWidth loading={replacement.isPending} onClick={save}>
            {texts.favorites.save}
          </Button>
        </div>
      </div>
      <FavoriteSheet
        favorite={favorites.find(({ beer }) => beer.id === opened)}
        onChoose={(beer, format) => setChoice(withFormat(chosen, beer, format))}
        onRemove={remove}
        onClose={() => setOpened(null)}
      />
      <UnsavedChanges blocker={blocker} />
    </>
  )
}
