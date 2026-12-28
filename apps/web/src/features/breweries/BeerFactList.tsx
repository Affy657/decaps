import { ChevronRight, Droplet, Factory, MapPin, Percent, Tag, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { factsOf } from '@/features/beers/beerFacts'
import type { BreweryOfBeer, CatalogBeer } from '@/shared/api/client'
import { capitalized } from '@/shared/capitalized'
import { Card } from '@/shared/components/Card/Card'
import { countryName } from '@/shared/i18n/countryName'
import { useTexts } from '@/shared/i18n/useTexts'
import { breweryPath } from '@/shared/paths'
import styles from './BeerFactList.module.css'
import { IconLabel } from './IconLabel'

type FactProps = {
  readonly icon: LucideIcon
  readonly name: string
  readonly children: ReactNode
}

function Fact({ icon, name, children }: FactProps) {
  return (
    <div className={styles.fact}>
      <dt className={styles.name}>
        <IconLabel icon={icon}>{name}</IconLabel>
      </dt>
      <dd className={styles.value}>{children}</dd>
    </div>
  )
}

function BreweryFacts({ brewery }: { readonly brewery: BreweryOfBeer }) {
  const texts = useTexts()
  return (
    <>
      <Fact icon={Factory} name={texts.beerInfo.brewery}>
        <Link className={styles.brewery} to={breweryPath(brewery.id)}>
          {brewery.name}
          <ChevronRight className={styles.chevron} aria-hidden="true" />
        </Link>
      </Fact>
      <Fact icon={MapPin} name={texts.beerInfo.country}>
        {countryName(brewery.country, texts)}
      </Fact>
    </>
  )
}

export function BeerFactList({ beer }: { readonly beer: CatalogBeer }) {
  const texts = useTexts()
  const { color, style, alcoholByVolume, info } = beer
  const brewery = info?.brewery ?? null
  if (brewery === null && factsOf(beer, texts) === '') return null
  return (
    <Card>
      <dl className={styles.facts}>
        {brewery !== null && <BreweryFacts brewery={brewery} />}
        {color !== null && (
          <Fact icon={Droplet} name={texts.beerInfo.color}>
            {texts.beer.colors[color]}
          </Fact>
        )}
        {style !== null && (
          <Fact icon={Tag} name={texts.beerInfo.style}>
            {capitalized(texts.beer.styles[style])}
          </Fact>
        )}
        {alcoholByVolume !== null && (
          <Fact icon={Percent} name={texts.beerInfo.alcohol}>
            {texts.beer.alcohol(alcoholByVolume)}
          </Fact>
        )}
      </dl>
    </Card>
  )
}
