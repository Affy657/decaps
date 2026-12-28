import { capitalized } from '@/shared/capitalized'
import { ChipLink } from '@/shared/components/Chip/ChipLink'
import type { BeerStyle } from '@/shared/domain/beer'
import { useTexts } from '@/shared/i18n/useTexts'
import { stylePath } from '@/shared/paths'

export function StyleLink({ style }: { readonly style: BeerStyle }) {
  const { beer } = useTexts()
  return <ChipLink to={stylePath(style)}>{capitalized(beer.styles[style])}</ChipLink>
}
