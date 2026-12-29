import { useState } from 'react'
import type { Rating } from '@/shared/domain/rating'
import { UNKNOWN_TASTE, type Taste } from '@/shared/domain/taste'
import { vibrate } from '@/shared/feedback/vibrations'
import type { CollectedBeer } from './collectedBeer'
import type { Opinion } from './collectionCache'
import { useChangeCollection } from './collectionChanges'

const NO_OPINION: Opinion = { rating: null, liked: false, taste: UNKNOWN_TASTE }

export function useOpinion(beer: CollectedBeer | null, isDraft = beer === null) {
  const changeCollection = useChangeCollection()
  const [changed, setChanged] = useState<Partial<Opinion>>({})
  const known = beer ?? NO_OPINION
  const { rating, liked, taste } = {
    rating: known.rating,
    liked: known.liked,
    taste: known.taste,
    ...changed,
  }
  const saved = isDraft || beer === null ? null : { beer, isRepeated: false }

  return {
    rating,
    liked,
    taste,
    isChanged: Object.keys(changed).length > 0,
    rate: (value: Rating | null) => {
      setChanged((last) => ({ ...last, rating: value }))
      if (saved !== null) changeCollection({ ...saved, part: 'rating', value })
    },
    describe: (value: Taste) => {
      setChanged((last) => ({ ...last, taste: value }))
      if (saved !== null) changeCollection({ ...saved, part: 'taste', value })
    },
    toggleLike: () => {
      if (!liked) vibrate('like')
      setChanged((last) => ({ ...last, liked: !liked }))
      if (saved !== null) changeCollection({ ...saved, part: 'liked', value: !liked })
    },
  }
}
