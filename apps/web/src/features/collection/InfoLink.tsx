import { BookOpen } from 'lucide-react'
import type { CatalogBeer } from '@/shared/api/client'
import { countryName } from '@/shared/i18n/countryName'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerInfoPath } from '@/shared/paths'
import { PanelLink } from './PanelLink'

export function InfoLink({ beer: { id, info } }: { readonly beer: CatalogBeer }) {
  const texts = useTexts()
  if (info === null) return null
  const { brewery } = info
  const detail =
    brewery === null
      ? texts.story.title
      : texts.brewery.place(brewery.name, countryName(brewery.country, texts))
  return (
    <PanelLink to={beerInfoPath(id)} icon={BookOpen} title={texts.beerInfo.title} detail={detail} />
  )
}
