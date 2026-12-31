import type { OwnedBeer } from '@/shared/api/client'
import { answering, onceSent } from '@/shared/simulation/simulation'
import { COLLECTION } from './sampleBeers'
import { PHOTO } from './sampleReviews'

export const collectionWith = (beer: OwnedBeer) => ({
  ...COLLECTION,
  beers: [beer, ...COLLECTION.beers.filter(({ id }) => id !== beer.id)],
})

const photographed = (beer: OwnedBeer): OwnedBeer => ({
  ...beer,
  ownPhotos: [
    ...beer.ownPhotos.filter(({ format }) => !beer.missingPhotos.includes(format)),
    ...beer.missingPhotos.map((format) => ({ format, address: PHOTO })),
  ],
  missingPhotos: [],
})

export const collectionUntilPhoto = (beer: OwnedBeer) =>
  onceSent(
    'PUT /me/collection/{beer}/formats/{format}/photo',
    answering(collectionWith(beer)),
    answering(collectionWith(photographed(beer))),
  )
