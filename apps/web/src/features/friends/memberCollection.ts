import { withShownName } from '@/features/beers/shownName'
import { toCollectedBeer, type CollectedBeer } from '@/features/collection/collectedBeer'
import type { MemberBeer } from '@/shared/api/client'
import { UNKNOWN_TASTE } from '@/shared/domain/taste'
import type { Texts } from '@/shared/i18n/texts'

export const toMemberCollection = (
  beers: readonly MemberBeer[],
  texts: Texts,
): readonly CollectedBeer[] =>
  beers.map(({ formats, ...beer }) =>
    toCollectedBeer({
      ...withShownName(beer, texts),
      liked: false,
      taste: UNKNOWN_TASTE,
      ownPhotos: [],
      missingPhotos: [],
      knownFormats: formats.map(({ format }) => format),
      awaitedFields: [],
      favoriteFormat: null,
      formats: formats.map((format) => ({ ...format, correctableCode: null })),
    }),
  )
