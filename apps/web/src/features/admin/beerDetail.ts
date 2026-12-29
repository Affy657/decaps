import type { Texts } from '@/shared/i18n/texts'

type Strong = { readonly alcoholByVolume: number | null }

export const beerDetail = ({ alcoholByVolume }: Strong, { beer }: Texts, facts?: string) =>
  [alcoholByVolume === null ? undefined : beer.alcohol(alcoholByVolume), facts]
    .filter((fact) => fact !== undefined)
    .join(', ')
