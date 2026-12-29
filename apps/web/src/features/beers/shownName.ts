import type { Texts } from '@/shared/i18n/texts'

export const shownName = (name: string | null, { beer }: Texts): string => name ?? beer.unchecked

export const withShownName = <TBeer extends { readonly name: string | null }>(
  beer: TBeer,
  texts: Texts,
) => ({ ...beer, name: shownName(beer.name, texts) })
