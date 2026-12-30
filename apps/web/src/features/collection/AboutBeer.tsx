import { Beer, ChevronRight, Factory, Hop } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { Link } from 'react-router'
import type { DescribedBeer } from '@/features/beers/beerFacts'
import { TasteBars } from '@/features/beers/TasteBars'
import type { BeerInfo, TasteProfile } from '@/shared/api/client'
import { capitalized } from '@/shared/capitalized'
import { InfoBubble } from '@/shared/components/InfoBubble/InfoBubble'
import { alcoholUnitsIn } from '@/shared/domain/alcohol'
import type { BeerFormat } from '@/shared/domain/format'
import { countryName } from '@/shared/i18n/countryName'
import { useTexts } from '@/shared/i18n/useTexts'
import { breweryPath, stylePath } from '@/shared/paths'
import styles from './AboutBeer.module.css'
import { filteredCollectionPath } from './collectionView'
import { DoneMark } from './DoneMark'
import type { FormatPlace } from './formatPlaces'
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

type GuidesProps = Pick<DescribedBeer, 'color' | 'style'> & { readonly reader: Reader }

function Guides({ color, style, reader }: GuidesProps) {
  const { beer, beerPage } = useTexts()
  const leadsToColor = color !== null && reader === 'owner'
  const leadsToStyle = style !== null && reader !== 'visitor'
  if (!leadsToColor && !leadsToStyle) return null
  return (
    <ul className={styles.guides} aria-label={beerPage.colorAndStyle}>
      {leadsToColor && (
        <li>
          <PartLink
            to={filteredCollectionPath(color)}
            icon={<i className={styles.color} style={{ '--beer-color': `var(--beer-${color})` }} />}
          >
            {beer.colors[color]}
          </PartLink>
        </li>
      )}
      {leadsToStyle && (
        <li>
          <PartLink to={stylePath(style)} icon={<Hop className={styles.icon} aria-hidden="true" />}>
            {capitalized(beer.styles[style])}
          </PartLink>
        </li>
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
        <Guides color={beer.color} style={beer.style} reader={reader} />
        <Origin info={info} />
      </SeparatedCard>
    </section>
  )
}
