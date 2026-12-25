import { useState } from 'react'
import type { Rating } from '@/shared/domain/rating'
import type { Taste } from '@/shared/domain/taste'
import { vibrate } from '@/shared/feedback/vibrations'
import type { CollectedBeer } from './collectedBeer'
import type { Opinion } from './collectionCache'
import { useChangeCollection } from './collectionChanges'

type OpinionOptions = { readonly isKept?: boolean }

export function useOpinion(beer: CollectedBeer, { isKept = true }: OpinionOptions = {}) {
  const changeCollection = useChangeCollection()
  const [changed, setChanged] = useState<Partial<Opinion>>({})
  const { rating, liked, taste } = {
    rating: beer.rating,
    liked: beer.liked,
    taste: beer.taste,
    ...changed,
  }
  const change = { beer, isRepeated: false }
  const keep: typeof changeCollection = (kept) => {
    if (isKept) changeCollection(kept)
  }

  return {
    rating,
    liked,
    taste,
    rate: (value: Rating | null) => {
      setChanged((last) => ({ ...last, rating: value }))
      keep({ ...change, part: 'rating', value })
    },
    describe: (value: Taste) => {
      setChanged((last) => ({ ...last, taste: value }))
      keep({ ...change, part: 'taste', value })
    },
    toggleLike: () => {
      if (!liked) vibrate('like')
      setChanged((last) => ({ ...last, liked: !liked }))
      keep({ ...change, part: 'liked', value: !liked })
    },
  }
}
