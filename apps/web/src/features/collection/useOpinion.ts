import { useState } from 'react'
import type { Rating } from '@/shared/domain/rating'
import type { Taste } from '@/shared/domain/taste'
import { vibrate } from '@/shared/feedback/vibrations'
import type { CollectedBeer } from './collectedBeer'
import type { Opinion } from './collectionCache'
import { useChangeCollection } from './collectionChanges'

export function useOpinion(beer: CollectedBeer) {
  const changeCollection = useChangeCollection()
  const [changed, setChanged] = useState<Partial<Opinion>>({})
  const { rating, liked, taste } = {
    rating: beer.rating,
    liked: beer.liked,
    taste: beer.taste,
    ...changed,
  }
  const change = { beer, isRepeated: false }

  return {
    rating,
    liked,
    taste,
    rate: (value: Rating | null) => {
      setChanged((last) => ({ ...last, rating: value }))
      changeCollection({ ...change, part: 'rating', value })
    },
    describe: (value: Taste) => {
      setChanged((last) => ({ ...last, taste: value }))
      changeCollection({ ...change, part: 'taste', value })
    },
    toggleLike: () => {
      if (!liked) vibrate('like')
      setChanged((last) => ({ ...last, liked: !liked }))
      changeCollection({ ...change, part: 'liked', value: !liked })
    },
  }
}
