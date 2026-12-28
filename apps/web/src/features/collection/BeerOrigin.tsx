import { Factory } from 'lucide-react'
import type { BeerInfo, BreweryOfBeer } from '@/shared/api/client'
import { countryName } from '@/shared/i18n/countryName'
import { useTexts } from '@/shared/i18n/useTexts'
import { breweryPath } from '@/shared/paths'
import { PanelLink } from './PanelLink'
import { PanelSection } from './PanelSection'
import { StoryCard } from './StoryCard'

function BrewedBy({ brewery: { id, name, country } }: { readonly brewery: BreweryOfBeer }) {
  const texts = useTexts()
  return (
    <PanelSection title={texts.brewery.title}>
      <PanelLink
        to={breweryPath(id)}
        icon={Factory}
        title={name}
        detail={countryName(country, texts)}
      />
    </PanelSection>
  )
}

export function BeerOrigin({ info }: { readonly info: BeerInfo | null }) {
  const story = info?.story ?? null
  const brewery = info?.brewery ?? null
  return (
    <>
      {story !== null && <StoryCard story={story} />}
      {brewery !== null && <BrewedBy brewery={brewery} />}
    </>
  )
}
