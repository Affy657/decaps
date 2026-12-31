import { useMutation } from '@tanstack/react-query'
import type { BeerChange } from '@/features/collection/beerChange'
import { useSuggestChange } from '@/features/collection/useSuggestChange'
import type { BeerFormat } from '@/shared/domain/format'
import { useSendBeerPhoto } from './useSendBeerPhoto'

type Change = {
  readonly photo: Blob | undefined
  readonly corrections: BeerChange[]
}

export function useSendChange(beer: string, format: BeerFormat) {
  const { mutateAsync: sendPhoto } = useSendBeerPhoto(beer, format)
  const { mutateAsync: suggest } = useSuggestChange(beer)
  return useMutation({
    networkMode: 'always',
    mutationFn: async ({ photo, corrections }: Change) => {
      if (photo !== undefined) await sendPhoto(photo)
      if (corrections.length > 0) await suggest(corrections)
    },
  })
}
