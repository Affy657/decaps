import { Beer, ChevronRight, Factory, Hop } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import type { DescribedBeer } from '@/features/beers/beerFacts'
import { TasteBars } from '@/features/beers/TasteBars'
import type { BeerInfo, TasteProfile } from '@/shared/api/client'
import { capitalized } from '@/shared/capitalized'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { InfoBubble } from '@/shared/components/InfoBubble/InfoBubble'
import { alcoholUnitsIn } from '@/shared/domain/alcohol'
import type { BeerFormat } from '@/shared/domain/format'
import { countryName } from '@/shared/i18n/countryName'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { breweryPath } from '@/shared/paths'
import styles from './AboutBeer.module.css'
import type { CollectionFilter } from './collectionFilters'
import { filteredCollectionPath } from './collectionView'
import { DoneMark } from './DoneMark'
import type { FormatPlace } from './formatPlaces'
import { GuideSheet } from './GuideSheet'
import { SeparatedCard } from './SeparatedCard'

function AlcoholUnits({ units }: { readonly units: number }) {
  const { beer, common } = useTexts()
  return (
    <InfoBubble
      ariaLabel={common.about(beer.alcoholUnitName)}
      icon={Beer}
      text={beer.alcoholUnitRule}
    >
      <span>{beer.alcoholUnits(units)}</span>
    </InfoBubble>
  )
}

function FormatsFound({ places }: { readonly places: readonly FormatPlace[] }) {
  const { beerPage } = useTexts()
  const found = places.filter(({ isOwned }) => isOwned).length
  const isComplete = found === places.length
  return (
    <p className={styles.formats}>
      {isComplete ? beerPage.everyFormat : beerPage.formatsFound(found, places.length)}
      {isComplete && <DoneMark />}
    </p>
  )
}

type PartLinkProps = {
  readonly to: string
  readonly icon: ReactNode
  readonly children: ReactNode
}

function PartLink({ to, icon, children }: PartLinkProps) {
  return (
    <Link className={styles.link} to={to}>
      {icon}
      <span className={styles.words}>{children}</span>
      <ChevronRight className={styles.icon} aria-hidden="true" />
    </Link>
  )
}

const NO_PLACE: readonly FormatPlace[] = []

type Reader = 'owner' | 'member' | 'visitor'

type GuidedFactProps = {
  readonly fact: CollectionFilter
  readonly name: string
  readonly icon: ReactNode
  readonly guide: { readonly what: string; readonly origin: string }
  readonly isOwned: boolean
}

function GuidedFact({ fact, name, icon, guide, isOwned }: GuidedFactProps) {
  const words = usePageTexts().guide
  const [isOpen, setIsOpen] = useState(false)
  return (
    <li>
      <button type="button" className={styles.link} onClick={() => setIsOpen(true)}>
        {icon}
        <span className={styles.words}>{name}</span>
        <ChevronRight className={styles.icon} aria-hidden="true" />
      </button>
      <GuideSheet open={isOpen} title={name} onClose={() => setIsOpen(false)}>
        <p>{guide.what}</p>
        <h3>{words.origin}</h3>
        <p>{guide.origin}</p>
        {isOwned && (
          <ButtonLink variant="secondary" to={filteredCollectionPath(fact)}>
            {words.seeInCollection}
          </ButtonLink>
        )}
      </GuideSheet>
    </li>
  )
}

type GuidesProps = Pick<DescribedBeer, 'color' | 'style'> & { readonly isOwned: boolean }

function Guides({ color, style, isOwned }: GuidesProps) {
  const { beer, beerPage } = useTexts()
  const { guide } = usePageTexts()
  if (color === null && style === null) return null
  return (
    <ul className={styles.guides} aria-label={beerPage.colorAndStyle}>
      {color !== null && (
        <GuidedFact
          fact={color}
          name={beer.colors[color]}
          icon={<i className={styles.color} style={{ '--beer-color': `var(--beer-${color})` }} />}
          guide={guide.colors[color]}
          isOwned={isOwned}
        />
      )}
      {style !== null && (
        <GuidedFact
          fact={style}
          name={capitalized(beer.styles[style])}
          icon={<Hop className={styles.icon} aria-hidden="true" />}
          guide={guide.styles[style]}
          isOwned={isOwned}
        />
      )}
    </ul>
  )
}

type OriginProps = { readonly info: BeerInfo | null }

function Origin({ info }: OriginProps) {
  const texts = useTexts()
  if (info === null) return null
  const { story, brewery } = info
  return (
    <>
      {story !== null && <p className={styles.story}>{texts.story.tell(story)}</p>}
      {brewery !== null && (
        <PartLink
          to={breweryPath(brewery.id)}
          icon={<Factory className={styles.icon} aria-hidden="true" />}
        >
          <span className={styles.name}>{brewery.name}</span>{' '}
          <span className={styles.country}>{countryName(brewery.country, texts)}</span>
        </PartLink>
      )}
    </>
  )
}

type AboutBeerProps = {
  readonly beer: DescribedBeer
  readonly reader: Reader
  readonly format: BeerFormat | undefined
  readonly places?: readonly FormatPlace[]
  readonly tasteProfile: TasteProfile | null
  readonly info?: BeerInfo | null
}

function Figures({
  beer,
  format,
  places = NO_PLACE,
}: Pick<AboutBeerProps, 'beer' | 'format' | 'places'>) {
  const units = format === undefined ? null : alcoholUnitsIn(format, beer.alcoholByVolume)
  const hasOtherFormats = places.length > 1
  if (units === null && !hasOtherFormats) return null
  return (
    <div className={styles.figures}>
      {units !== null && <AlcoholUnits units={units} />}
      {hasOtherFormats && <FormatsFound places={places} />}
    </div>
  )
}

export function AboutBeer({
  beer,
  reader,
  format,
  places,
  tasteProfile,
  info = null,
}: AboutBeerProps) {
  const id = useId()
  const { beerPage } = useTexts()
  return (
    <section className={styles.section} aria-labelledby={id}>
      <h2 id={id} className={styles.title}>
        {beerPage.about}
      </h2>
      <SeparatedCard>
        {tasteProfile !== null && <TasteBars profile={tasteProfile} />}
        <Figures beer={beer} format={format} {...(places !== undefined && { places })} />
        {reader !== 'visitor' && (
          <Guides color={beer.color} style={beer.style} isOwned={reader === 'owner'} />
        )}
        <Origin info={info} />
      </SeparatedCard>
    </section>
  )
}
